<?php
// The send-in look-up: GET ?link=<a YouTube link>. The server asks YouTube's oEmbed about the checked
// 11-letter ID (never the link as typed) and answers { ok, id, state, title, channel }.
// state: ok, notfound (no such video), noembed (it will not play outside YouTube), error (could not ask).
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('GET');
$link = $_GET['link'] ?? '';
if (!is_string($link) || strlen($link) > QF_LINK_MAX || !qf_gate_utf8($link)) { qf_fail('link'); }
$id = qf_video_id($link);
if ($id === null) { qf_fail('link'); }
qf_rate(qf_who(), 'lookup', QF_LOOKUPS_A_DAY);
$yt = qf_oembed($id);
qf_out(['ok' => $yt['state'] === 'ok', 'id' => $id, 'state' => $yt['state'], 'title' => $yt['title'], 'channel' => $yt['channel']]);
