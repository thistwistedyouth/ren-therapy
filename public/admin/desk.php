<?php
/* CLIVE'S DESK: the work behind it (PLAN section 9). Read by index.php and act.php in this folder,
 * and by the server's own test (tools/gate/server-test.php). Opened from the web by itself: 404.
 * The whole folder sits behind the lock Clive sets at the host. No login code is written here.
 */
declare(strict_types=1);

if (!defined('QF_APP')) { http_response_code(404); exit; }

require_once __DIR__ . '/../api/lib.php';

const QF_DESK_KINDS = [
    'crisis' => 'DANGER. The sender saw the safety card.',
    'harm' => 'HARM TO OTHERS. The sender saw the quiet card.',
    'tender' => 'ABUSE TOLD. The sender saw the gentle card.',
];

function qf_desk_submissions(string $state, int $limit = 200): array
{
    $q = qf_db()->prepare('SELECT * FROM submissions WHERE state = ? ORDER BY ' . ($state === 'held' ? "CASE gate WHEN 'crisis' THEN 0 WHEN 'harm' THEN 1 ELSE 2 END, id" : 'id') . ' LIMIT ?');
    $q->execute([$state, $limit]);
    return $q->fetchAll();
}

function qf_desk_tally(): array
{
    $out = ['waiting' => 0, 'held' => 0, 'approved' => 0, 'rejected' => 0];
    foreach (qf_db()->query('SELECT state, COUNT(*) AS n FROM submissions GROUP BY state') as $r) { $out[$r['state']] = (int) $r['n']; }
    return $out;
}

/** Approve: only a waiting, gate-clear submission, read by today's gate once more. It joins the library. */
function qf_desk_approve(int $id, array $o): string
{
    $db = qf_db();
    $q = $db->prepare("SELECT * FROM submissions WHERE id = ? AND state = 'waiting'");
    $q->execute([$id]);
    $s = $q->fetch();
    if (!$s) { return 'gone'; }
    if ($s['gate'] !== 'clear' || qf_gate_check((string) $s['message']) !== 'clear' || qf_gate_nickname((string) $s['nickname'])['kind'] !== 'clear') { return 'gate'; }
    if (!preg_match('/^[A-Za-z0-9_-]{11}$/', (string) $s['video'])) { return 'video'; }
    $genre = in_array($o['genre'] ?? '', QF_GENRES, true) ? $o['genre'] : $s['genre'];
    $bpm = max(40, min(220, (int) ($o['bpm'] ?? 100)));
    $start = max(0, min(600, (int) ($o['start'] ?? 0)));
    $dark = !empty($o['dark']) || $genre === 'moon' ? 1 : 0;
    $db->exec('BEGIN IMMEDIATE');
    $db->prepare('INSERT INTO songs (submission, video, title, artist, genre, bpm, start, dark, message, nickname, added) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$id, $s['video'], $s['title'] !== '' ? $s['title'] : 'A song sent in', $s['channel'] !== '' ? $s['channel'] : 'YouTube',
                   $genre, $bpm, $start, $dark, $s['message'], qf_gate_nickname((string) $s['nickname'])['shown'], time()]);
    $db->prepare("UPDATE submissions SET state = 'approved', genre = ?, decided = ? WHERE id = ?")->execute([$genre, time(), $id]);
    $db->exec('COMMIT');
    return 'approved';
}

/** Reject: a waiting one, or a held one once read. It is never shown either way. */
function qf_desk_reject(int $id): string
{
    $q = qf_db()->prepare("UPDATE submissions SET state = 'rejected', decided = ? WHERE id = ? AND state IN ('waiting', 'held')");
    $q->execute([time(), $id]);
    return $q->rowCount() === 1 ? 'rejected' : 'gone';
}

/** Change an approved song: its card, BPM, start time, Dark mark. */
function qf_desk_song(int $songId, array $o): string
{
    $genre = in_array($o['genre'] ?? '', QF_GENRES, true) ? $o['genre'] : null;
    if ($genre === null) { return 'genre'; }
    $q = qf_db()->prepare('UPDATE songs SET genre = ?, bpm = ?, start = ?, dark = ? WHERE id = ?');
    $q->execute([$genre, max(40, min(220, (int) ($o['bpm'] ?? 100))), max(0, min(600, (int) ($o['start'] ?? 0))), !empty($o['dark']) || $genre === 'moon' ? 1 : 0, $songId]);
    return $q->rowCount() === 1 ? 'saved' : 'gone';
}

function qf_desk_hide(string $video, string $why): string
{
    if (!preg_match('/^[A-Za-z0-9_-]{11}$/', $video)) { return 'video'; }
    qf_db()->prepare('INSERT OR REPLACE INTO hidden (video, why, made) VALUES (?, ?, ?)')->execute([$video, substr($why, 0, 60), time()]);
    return 'hidden';
}

function qf_desk_show(string $video): string
{
    qf_db()->prepare('DELETE FROM hidden WHERE video = ?')->execute([$video]);
    return 'shown';
}

/** The starter library as the page has it (public/library.js), for the desk's list. */
function qf_desk_starters(): array
{
    $lib = @file_get_contents(dirname(__DIR__) . '/library.js');
    $out = [];
    if (is_string($lib) && preg_match_all('/\{ id: "([A-Za-z0-9_-]{11})", title: "((?:[^"\\\\]|\\\\.)*)", artist: "((?:[^"\\\\]|\\\\.)*)", genre: "([a-z]+)"/', $lib, $m, PREG_SET_ORDER)) {
        foreach ($m as $x) { $out[] = ['video' => $x[1], 'title' => stripcslashes($x[2]), 'artist' => stripcslashes($x[3]), 'genre' => $x[4]]; }
    }
    return $out;
}

/** Check library: ask YouTube about every song; any that will not play embedded is hidden, never deleted. */
function qf_desk_check_library(): array
{
    @set_time_limit(180);
    $ids = [];
    foreach (qf_desk_starters() as $s) { $ids[$s['video']] = true; }
    foreach (qf_db()->query('SELECT DISTINCT video FROM songs') as $r) { $ids[$r['video']] = true; }
    $out = ['ok' => 0, 'hidden' => [], 'unsure' => []];
    foreach (array_keys($ids) as $id) {
        $yt = qf_oembed($id, false);
        if ($yt['state'] === 'ok') { $out['ok']++; }
        elseif ($yt['state'] === 'error') { $out['unsure'][] = $id; }
        else { qf_desk_hide($id, 'check library: ' . $yt['state']); $out['hidden'][] = $id; }
    }
    return $out;
}

function qf_desk_counts(int $limit = 15): array
{
    $q = qf_db()->prepare("SELECT song, SUM(CASE WHEN what = 'play' THEN n ELSE 0 END) AS plays, SUM(CASE WHEN what = 'like' THEN n ELSE 0 END) AS likes,
                           SUM(CASE WHEN what LIKE 'react:%' THEN n ELSE 0 END) AS reactions FROM counts GROUP BY song ORDER BY plays DESC, likes DESC LIMIT ?");
    $q->execute([$limit]);
    return $q->fetchAll();
}
