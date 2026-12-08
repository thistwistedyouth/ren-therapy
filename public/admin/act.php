<?php
/* CLIVE'S DESK: what its keys do. POST only, from the desk's own page only (another site's page is
 * refused), then straight back to the desk with a plain word saying what happened.
 */
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/desk.php';

ini_set('display_errors', '0');
header('Cache-Control: no-store, max-age=0');
header('X-Robots-Tag: noindex, nofollow');

function back(string $done, string $anchor = '', array $more = []): void
{
    header('Location: index.php?' . http_build_query(['done' => $done] + $more) . ($anchor !== '' ? '#' . $anchor : ''), true, 303);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); http_response_code(405); exit; }
if (!qf_same_site(true)) { http_response_code(403); exit; }

$do = is_string($_POST['do'] ?? null) ? $_POST['do'] : '';
$id = (int) (is_string($_POST['id'] ?? null) ? $_POST['id'] : 0);
$opts = [
    'genre' => is_string($_POST['genre'] ?? null) ? $_POST['genre'] : '',
    'bpm' => is_string($_POST['bpm'] ?? null) ? (int) $_POST['bpm'] : 100,
    'start' => is_string($_POST['start'] ?? null) ? (int) $_POST['start'] : 0,
    'dark' => !empty($_POST['dark']),
];
$video = is_string($_POST['video'] ?? null) ? $_POST['video'] : '';

try {
    switch ($do) {
        case 'approve': back(qf_desk_approve($id, $opts), 'waiting');
        case 'reject': back(qf_desk_reject($id), $id ? 'waiting' : '');
        case 'song': back(qf_desk_song((int) ($_POST['song'] ?? 0), $opts), 'library');
        case 'hide': back(qf_desk_hide($video, 'hidden by Clive') === 'hidden' ? 'hidden' : 'bad', 'library');
        case 'show': back(qf_desk_show($video), 'library');
        case 'check':
            $r = qf_desk_check_library();
            back('checked', 'library', ['ok' => $r['ok'], 'off' => count($r['hidden']), 'unsure' => count($r['unsure'])]);
        default: back('bad');
    }
} catch (Throwable $e) {
    back('bad');
}
