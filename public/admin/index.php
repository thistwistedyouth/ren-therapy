<?php
/* CLIVE'S DESK (PLAN section 9): the songs waiting for him, the messages the gate held, the library.
 * Behind the lock Clive sets at the host; until then this folder's .htaccess refuses everyone.
 * Every word a visitor wrote is escaped before it is shown here. No scripts run on this page.
 */
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/desk.php';

ini_set('display_errors', '0');
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");

function h($s): string { return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8'); }
function when(int $t): string { return gmdate('j M Y, H:i', $t) . ' UTC'; }
function yt(string $id): string { return 'https://www.youtube.com/watch?v=' . rawurlencode($id); }
$names = ['sun' => 'The Sun (Happy)', 'star' => 'The Star (Truth)', 'moon' => 'The Moon (Dark)', 'lovers' => 'The Lovers (Love)', 'strength' => 'Strength (Fight)'];
function genreSelect(string $name, string $now, array $names): string
{
    $o = '<select name="' . h($name) . '">';
    foreach ($names as $k => $v) { $o .= '<option value="' . h($k) . '"' . ($k === $now ? ' selected' : '') . '>' . h($v) . '</option>'; }
    return $o . '</select>';
}

$done = [
    'approved' => 'Approved. It joins the machine.', 'rejected' => 'Rejected. It will never be shown.', 'saved' => 'Saved.',
    'hidden' => 'Hidden from the machine.', 'shown' => 'Back on the machine.', 'checked' => 'The library was checked.',
    'gate' => 'Not approved: the gate holds those words today. It stays off the machine.', 'gone' => 'That one had already been dealt with.',
    'bad' => 'That did not work. Nothing changed.',
];
$note = $done[$_GET['done'] ?? ''] ?? '';
$checked = isset($_GET['ok']) ? ' ' . (int) $_GET['ok'] . ' play, ' . (int) ($_GET['off'] ?? 0) . ' hidden, ' . (int) ($_GET['unsure'] ?? 0) . ' could not be asked (try again later).' : '';

try {
    $tally = qf_desk_tally();
    $waiting = qf_desk_submissions('waiting');
    $held = qf_desk_submissions('held');
    $songs = qf_db()->query('SELECT s.*, (SELECT why FROM hidden h WHERE h.video = s.video) AS hid FROM songs s ORDER BY s.id DESC')->fetchAll();
    $hidden = [];
    foreach (qf_db()->query('SELECT video, why FROM hidden') as $r) { $hidden[$r['video']] = $r['why']; }
    $starters = qf_desk_starters();
    $counts = qf_desk_counts();
} catch (Throwable $e) {
    http_response_code(500);
    echo '<!doctype html><meta charset="utf-8"><title>The desk</title><p>The desk could not open the database. Nothing was changed.</p>';
    exit;
}
?><!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Clive's desk - Qrious Fruity</title>
<style>
body{margin:0;background:#120c26;color:#f4e9d8;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:980px;margin:0 auto;padding:20px 16px 60px}
h1{font-size:24px;margin:0 0 4px;color:#ffd98a}
h2{font-size:19px;margin:30px 0 8px;color:#ffd98a;border-bottom:1px solid #4a3d6e;padding-bottom:4px}
a{color:#8be9ff}
.note{background:#2b2210;border:1px solid #ffc857;padding:8px 12px;border-radius:8px}
.card{border:1px solid #4a3d6e;background:#1c1236;border-radius:10px;padding:12px 14px;margin:10px 0}
.card.crisis{border:2px solid #ff6b6b;background:#2a0f1a}
.card.harm{border:2px solid #ffb86b}
.card.tender{border:2px solid #c9a0ff}
.mark{font-weight:700;letter-spacing:.03em}
.crisis .mark{color:#ff8a8a}.harm .mark{color:#ffc58a}.tender .mark{color:#d9bfff}
.msg{font-size:17px;margin:6px 0;white-space:pre-wrap;word-break:break-word}
.meta{color:#b8b0d8;font-size:13px}
.flag{display:inline-block;background:#3a2a08;color:#ffd98a;border-radius:6px;padding:0 6px;font-size:12px;margin-right:4px}
form.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
input[type=number]{width:72px}
button{font:inherit;padding:6px 12px;border-radius:8px;border:1px solid #ffc857;background:#3a2a08;color:#ffd98a;cursor:pointer}
button.no{border-color:#9a93b8;background:#241a40;color:#e6dcff}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #2f2550;padding:6px 4px;text-align:left;vertical-align:top;font-size:14px}
.off{opacity:.55}
</style>
</head>
<body>
<main>
<h1>Clive's desk</h1>
<p class="meta">Waiting: <?= (int) $tally['waiting'] ?>. Held by the gate: <?= (int) $tally['held'] ?>. Approved: <?= (int) $tally['approved'] ?>. Rejected: <?= (int) $tally['rejected'] ?>.</p>
<?php if ($note !== ''): ?><p class="note" role="status"><?= h($note . $checked) ?></p><?php endif; ?>

<h2 id="held">Held by the gate (<?= count($held) ?>)</h2>
<p>These are never shown to anyone, and cannot be approved. The machine has no way to reach the sender, and nobody here can reply. Read each one, then Reject it to clear it from this list. Any marked DANGER came from someone who may be in danger: they were shown Samaritans (116 123), Shout (85258) and 999.</p>
<?php foreach ($held as $s): ?>
<div class="card <?= h($s['gate']) ?>">
<p class="mark"><?= h(QF_DESK_KINDS[$s['gate']] ?? 'HELD') ?></p>
<p class="msg"><?= h($s['message']) ?></p>
<p class="meta">Nickname as typed: <?= h($s['nickname']) ?><?= $s['gate_nick'] !== 'clear' ? ' (the gate held the nickname)' : '' ?>. Ref QF-<?= (int) $s['id'] ?>, <?= h(when((int) $s['made'])) ?>.
<?php if ($s['video'] !== ''): ?> Song: <a href="<?= h(yt($s['video'])) ?>" rel="noopener noreferrer"><?= h($s['video']) ?></a>.<?php endif; ?></p>
<form class="row" method="post" action="act.php"><input type="hidden" name="do" value="reject"><input type="hidden" name="id" value="<?= (int) $s['id'] ?>"><button type="submit" class="no">Read. Reject it</button></form>
</div>
<?php endforeach; ?>

<h2 id="waiting">Waiting for you (<?= count($waiting) ?>)</h2>
<p>Approve on the quality of what they wrote, not only the song. Approved, it joins the machine and its sender gets 10 free credits on their next visit.</p>
<?php foreach ($waiting as $s): ?>
<div class="card">
<p class="msg">&ldquo;<?= h($s['message']) ?>&rdquo;</p>
<p class="meta">Signed: <?= h($s['nickname']) ?><?= $s['nick_why'] === 'rude' ? ' (their nickname was rude, so it shows as Anonymous)' : ($s['nick_why'] === 'house' ? ' (their nickname pretended to be the house, so it shows as Anonymous)' : '') ?>.
Song: <a href="<?= h(yt($s['video'])) ?>" rel="noopener noreferrer"><?= h($s['title'] !== '' ? $s['title'] : $s['video']) ?></a><?= $s['channel'] !== '' ? ', ' . h($s['channel']) : '' ?>.
Ref QF-<?= (int) $s['id'] ?>, <?= h(when((int) $s['made'])) ?>.</p>
<p><?php if ((int) $s['rude']): ?><span class="flag">rude words in the message</span><?php endif; ?><?php if (preg_match('~https?://|www\.|@|\d{6,}~i', (string) $s['message'])): ?><span class="flag">a link, an email or a number in the message</span><?php endif; ?><?php if (str_starts_with((string) $s['nickname'], 'RELAY TEST') || stripos((string) $s['message'], 'relay test') !== false): ?><span class="flag">a relay test: reject it</span><?php endif; ?></p>
<form class="row" method="post" action="act.php">
<input type="hidden" name="id" value="<?= (int) $s['id'] ?>">
<label>Card <?= genreSelect('genre', (string) $s['genre'], $names) ?></label>
<label>BPM <input type="number" name="bpm" min="40" max="220" value="100"></label>
<label>Start (seconds) <input type="number" name="start" min="0" max="600" value="0"></label>
<label><input type="checkbox" name="dark" value="1"<?= $s['genre'] === 'moon' ? ' checked' : '' ?>> Dark (a content note first)</label>
<button type="submit" name="do" value="approve">Approve</button>
<button type="submit" name="do" value="reject" class="no">Reject</button>
</form>
</div>
<?php endforeach; ?>

<h2 id="library">The library</h2>
<form class="row" method="post" action="act.php"><input type="hidden" name="do" value="check"><button type="submit">Check library</button> <span class="meta">Asks YouTube about every song; any that will not play here is hidden, never deleted. Takes up to a minute.</span></form>
<h3>Sent in and approved (<?= count($songs) ?>)</h3>
<table>
<tr><th>Song</th><th>Card message</th><th>Change</th></tr>
<?php foreach ($songs as $s): ?>
<tr class="<?= $s['hid'] !== null ? 'off' : '' ?>">
<td><a href="<?= h(yt($s['video'])) ?>" rel="noopener noreferrer"><?= h($s['title']) ?></a>, <?= h($s['artist']) ?><?= $s['hid'] !== null ? '<br><span class="flag">hidden: ' . h($s['hid']) . '</span>' : '' ?></td>
<td>&ldquo;<?= h($s['message']) ?>&rdquo; <span class="meta">Signed <?= h($s['nickname']) ?></span></td>
<td>
<form class="row" method="post" action="act.php"><input type="hidden" name="do" value="song"><input type="hidden" name="song" value="<?= (int) $s['id'] ?>">
<?= genreSelect('genre', (string) $s['genre'], $names) ?>
<label>BPM <input type="number" name="bpm" min="40" max="220" value="<?= (int) $s['bpm'] ?>"></label>
<label>Start <input type="number" name="start" min="0" max="600" value="<?= (int) $s['start'] ?>"></label>
<label><input type="checkbox" name="dark" value="1"<?= (int) $s['dark'] ? ' checked' : '' ?>> Dark</label>
<button type="submit">Save</button></form>
<form class="row" method="post" action="act.php"><input type="hidden" name="video" value="<?= h($s['video']) ?>"><?php if ($s['hid'] !== null): ?><button type="submit" name="do" value="show" class="no">Show again</button><?php else: ?><button type="submit" name="do" value="hide" class="no">Hide</button><?php endif; ?></form>
</td></tr>
<?php endforeach; ?>
</table>
<h3>The starter library (<?= count($starters) ?>)</h3>
<p class="meta">To change one of these songs or its card message, a session edits tools/library/spec.py. Here you can hide one, and show it again.</p>
<table>
<?php foreach ($starters as $s): $off = isset($hidden[$s['video']]); ?>
<tr class="<?= $off ? 'off' : '' ?>"><td><a href="<?= h(yt($s['video'])) ?>" rel="noopener noreferrer"><?= h($s['title']) ?></a>, <?= h($s['artist']) ?> <span class="meta">(<?= h($names[$s['genre']] ?? $s['genre']) ?>)</span><?= $off ? ' <span class="flag">hidden: ' . h($hidden[$s['video']]) . '</span>' : '' ?></td>
<td><form class="row" method="post" action="act.php"><input type="hidden" name="video" value="<?= h($s['video']) ?>"><?php if ($off): ?><button type="submit" name="do" value="show" class="no">Show again</button><?php else: ?><button type="submit" name="do" value="hide" class="no">Hide</button><?php endif; ?></form></td></tr>
<?php endforeach; ?>
</table>

<h2 id="counts">The counts</h2>
<p class="meta">Plays, likes and reactions against each song. Only numbers: nothing about who.</p>
<table><tr><th>Song</th><th>Plays</th><th>Likes</th><th>Reactions</th></tr>
<?php foreach ($counts as $c): ?><tr><td><a href="<?= h(yt($c['song'])) ?>" rel="noopener noreferrer"><?= h($c['song']) ?></a></td><td><?= (int) $c['plays'] ?></td><td><?= (int) $c['likes'] ?></td><td><?= (int) $c['reactions'] ?></td></tr><?php endforeach; ?>
</table>
</main>
</body>
</html>
