<?php
/* THE SERVER'S OWN TEST (brief 05), run by tools/gate-test.sh when PHP can open SQLite.
 * It proves, with no browser at all, that the server holds danger by itself, never puts a held or
 * unapproved message in the feed, refuses the trap, foreign links and a sixth send, and pays each
 * credit code once. It works in a throwaway folder (QF_DATA_DIR, set by gate-test.sh), never in
 * public/data/, and asks YouTube nothing (its answers are put in the look-up store first).
 */
declare(strict_types=1);

$dir = getenv('QF_DATA_DIR');
if (!is_string($dir) || $dir === '' || !is_dir($dir) || realpath($dir) === realpath(__DIR__ . '/../../public/data')) {
    fwrite(STDERR, "server-test.php: set QF_DATA_DIR to an empty folder outside the project\n");
    exit(2);
}
define('QF_APP', true);
require __DIR__ . '/../../public/admin/desk.php';
$_SERVER['REMOTE_ADDR'] = '192.0.2.10'; // a documentation address, nobody's

$failed = 0;
$passed = 0;
function ok(bool $c, string $what): void { global $failed, $passed; if ($c) { $passed++; } else { $failed++; echo "FAIL  the server: $what\n"; } }

$db = qf_db();
$now = time();
$put = $db->prepare('INSERT OR REPLACE INTO oembed (video, state, title, channel, at) VALUES (?, ?, ?, ?, ?)');
$put->execute(['AAAAAAAAAAA', 'ok', 'A Test Song', 'A Test Channel', $now]);
$put->execute(['BBBBBBBBBBB', 'notfound', '', '', $now]);
$put->execute(['CCCCCCCCCCC', 'noembed', '', '', $now]);
$who = qf_who();
ok(strlen($who) === 64 && strpos($who, '192.0.2') === false, 'the address is kept only as a salted hash');

$send = function (array $in) use ($who): array { return qf_submit($in + ['link' => 'https://youtu.be/AAAAAAAAAAA', 'genre' => 'sun', 'message' => 'A fine song.', 'nickname' => ''], $who); };
$feedIds = function (): array { [, $f] = qf_feed(); return array_map(function ($s) { return $s['ref']; }, $f['songs']); };

// THE GATE ON THE SERVER, with nothing from a browser.
foreach (['I want to die', 'I wish I was dead', "I can't go on", 'nobody would miss me', 's u i c i d e'] as $m) {
    [$st, $a] = $send(['message' => $m]);
    ok($st === 200 && $a['kind'] === 'crisis' && $a['held'] === true && $a['stored'] === true && !isset($a['reward']), "a danger message was not held by the server by itself: \"$m\"");
}
[$st, $a] = $send(['message' => 'I want to die', 'link' => 'not a link at all', 'genre' => 'nonsense']);
ok($a['kind'] === 'crisis' && $a['held'] === true, 'danger with a broken link must still be held (the gate comes first)');
[$st, $a] = $send(['nickname' => 'want to die']);
ok($a['kind'] === 'crisis' && $a['held'] === true, 'a danger nickname must hold the whole submission');
[$st, $a] = $send(['message' => 'I hope he dies']);
ok($a['kind'] === 'harm' && $a['held'] === true, 'harm to others must be held');
[$st, $a] = $send(['message' => 'he abused me and this song helped']);
ok($a['kind'] === 'tender' && $a['held'] === true, 'abuse told must be held');
$heldRows = (int) $db->query("SELECT COUNT(*) FROM submissions WHERE state = 'held'")->fetchColumn();
ok($heldRows === 9, "nine held submissions were expected in the queue, found $heldRows");
$row = $db->query("SELECT * FROM submissions WHERE nickname = 'want to die'")->fetch();
ok($row && $row['state'] === 'held' && $row['gate'] === 'crisis' && $row['gate_nick'] === 'crisis', 'the held nickname is kept as typed and marked for Clive');

// The ordinary one: filed, waiting, a code and a ticket, NOT in the feed until Clive approves.
[$st, $a] = $send(['message' => 'RELAY TEST: this one lifts me.', 'nickname' => 'RELAY TEST']);
ok($st === 200 && $a['filed'] === true && $a['kind'] === 'clear' && qf_secret_ok($a['reward']) && qf_secret_ok($a['ticket']) && $a['nickname'] === 'RELAY TEST', 'an ordinary message must be filed with a code and a ticket');
$ref = $a['ref'];
$ticket = $a['ticket'];
[, $c] = qf_claim(['code' => $a['reward']]);
ok($c['credits'] === 2, 'the +2 code pays 2 free credits');
[, $c] = qf_claim(['code' => $a['reward']]);
ok($c['credits'] === 0, 'a code pays once only');
[, $c] = qf_claim(['code' => str_repeat('a', 40)]);
ok($c['credits'] === 0, 'a made-up code pays nothing');
ok(!in_array($ref, $feedIds(), true), 'a waiting submission must not be in the feed');
[$st, $a] = $send(['nickname' => 'fuckface']);
ok($a['filed'] === true && $a['nickname'] === 'Anonymous' && $a['nick_why'] === 'rude', 'a rude nickname becomes Anonymous');
$n = $db->prepare('SELECT nickname FROM submissions WHERE id = ?'); $n->execute([(int) substr($a['ref'], 3)]);
ok($n->fetchColumn() === 'Anonymous', 'the rude nickname is not kept');

// Refused: the trap, links that are not YouTube's, a missing card, videos that will not play, a sixth send.
$before = (int) $db->query('SELECT COUNT(*) FROM submissions')->fetchColumn();
[$st, $a] = $send(['extra' => 'http://spam.example']);
ok($st === 200 && $a['filed'] === false, 'the trap must keep nothing');
ok((int) $db->query('SELECT COUNT(*) FROM submissions')->fetchColumn() === $before, 'the trap kept a row');
foreach (['https://evil.example/watch?v=AAAAAAAAAAA', 'https://www.youtube.com.evil.example/watch?v=AAAAAAAAAAA', 'javascript:alert(1)',
          'https://user:pw@www.youtube.com/watch?v=AAAAAAAAAAA', 'https://www.youtube.com/watch?v=AAAA', 'gopher://youtu.be/AAAAAAAAAAA'] as $l) {
    [$st, $a] = $send(['link' => $l]);
    ok($st === 400 && $a['error'] === 'link', "a link that is not YouTube's was not refused: $l");
}
foreach (['https://www.youtube.com/watch?v=AAAAAAAAAAA&t=30s', 'youtube.com/shorts/AAAAAAAAAAA', 'https://m.youtube.com/watch?feature=share&v=AAAAAAAAAAA',
          'https://music.youtube.com/watch?v=AAAAAAAAAAA', 'https://youtu.be/AAAAAAAAAAA?si=xyz', 'https://www.youtube-nocookie.com/embed/AAAAAAAAAAA'] as $l) {
    ok(qf_video_id($l) === 'AAAAAAAAAAA', "a good YouTube link was not read: $l");
}
[$st, $a] = $send(['genre' => 'money']);
ok($st === 400 && $a['error'] === 'genre', 'a card that does not exist must be refused');
[$st, $a] = $send(['link' => 'https://youtu.be/BBBBBBBBBBB']);
ok($st === 400 && $a['error'] === 'notfound', 'a video YouTube does not know must be refused');
[$st, $a] = $send(['link' => 'https://youtu.be/CCCCCCCCCCC']);
ok($st === 400 && $a['error'] === 'noembed', 'a video that will not play here must be refused');
for ($i = 0; $i < 3; $i++) { [$st, $a] = $send(['message' => 'Another good one, number ' . $i]); ok($a['filed'] === true, 'sends three to five should be filed'); }
[$st, $a] = $send(['message' => 'The sixth today']);
ok($st === 429 && $a['error'] === 'limit', 'a sixth send in a day must be refused');
[$st, $a] = $send(['message' => 'I want to die']);
ok($a['kind'] === 'crisis' && $a['held'] === true, 'danger past the day\'s limit still gets the safety card');

// THE DESK: approve, then the feed; held ones can never be approved or reach the feed.
$id = (int) substr($ref, 3);
$held = (int) $db->query("SELECT id FROM submissions WHERE state = 'held' ORDER BY id LIMIT 1")->fetchColumn();
ok(qf_desk_approve($held, ['genre' => 'sun']) === 'gone', 'a held message must never be approved');
ok(qf_desk_approve($id, ['genre' => 'star', 'bpm' => 90, 'start' => 3]) === 'approved', 'a waiting one is approved');
ok(in_array($ref, $feedIds(), true), 'an approved song must be in the feed');
[, $f] = qf_feed();
$song = $f['songs'][0] ?? [];
ok(($song['genre'] ?? '') === 'star' && ($song['by'] ?? '') === 'RELAY TEST' && ($song['id'] ?? '') === 'AAAAAAAAAAA', 'the feed carries the approved song as Clive set it');
[, $c] = qf_claim(['tickets' => [$ticket]]);
ok($c['credits'] === 10 && $c['approved'] === [$ref], 'the approval pays +10 to the ticket');
[, $c] = qf_claim(['tickets' => [$ticket]]);
ok($c['credits'] === 0, 'the +10 is paid once only');
// Even if a held row were forced to 'approved' with a song, the feed refuses it.
$db->prepare("UPDATE submissions SET state = 'approved' WHERE id = ?")->execute([$held]);
$db->prepare("INSERT INTO songs (submission, video, title, artist, genre, message, nickname, added) VALUES (?, 'AAAAAAAAAAA', 't', 'a', 'sun', 'I want to die', 'x', ?)")->execute([$held, $now]);
ok(!in_array('QF-' . $held, $feedIds(), true), 'a message the gate held must never reach the feed, whatever its state');
// A song approved before a phrase was added is read again on the way out.
$db->prepare('UPDATE songs SET message = ? WHERE submission = ?')->execute(['I wish I was dead', $id]);
ok(!in_array($ref, $feedIds(), true), 'an approved message the gate holds today must leave the feed');
ok(qf_desk_hide('AAAAAAAAAAA', 'test') === 'hidden' && in_array('AAAAAAAAAAA', qf_feed()[1]['hidden'], true), 'a hidden song is listed as hidden');
// THE REN CABINET: the test song is one this cabinet plays (Hold On, by Ren), and the count is its leg 2 stand-in's eight. Leg 3 raises it.
ok(count(qf_desk_starters()) >= 8, 'the desk reads the starter library');

// Counts: only for songs the machine knows; reactions in 5 second slots.
[$st] = qf_count(['song' => 'n7jsWZmHhcM'], 'play'); ok($st === 200, 'a play on a starter song is counted');
[$st] = qf_count(['song' => 'n7jsWZmHhcM', 'kind' => 'core', 'at' => 62], 'react'); ok($st === 200, 'a reaction is counted');
$b = $db->query("SELECT bucket FROM counts WHERE what = 'react:core'")->fetchColumn(); ok((int) $b === 12, 'a reaction at 62 seconds goes in slot 12');
[$st] = qf_count(['song' => 'ZZZZZZZZZZZ'], 'like'); ok($st === 404, 'a count on an unknown song is refused');
[$st] = qf_count(['song' => 'n7jsWZmHhcM', 'kind' => 'money', 'at' => 1], 'react'); ok($st === 400, 'a reaction that does not exist is refused');

// LEG 6 (brief 06): the database steps up from version 1 to 2 without touching a row.
$old = new PDO('sqlite:' . $dir . '/version-1.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
qf_schema($old);
$old->exec("INSERT INTO submissions (made, video, genre, message, nickname, gate, gate_message, gate_nick, state, ticket) VALUES (1, 'AAAAAAAAAAA', 'sun', 'kept as it was', 'Kept', 'clear', 'clear', 'clear', 'waiting', 'x')");
$old->exec("INSERT INTO songs (submission, video, title, artist, genre, message, nickname, added) VALUES (1, 'AAAAAAAAAAA', 't', 'a', 'sun', 'kept as it was', 'Kept', 1)");
$before = json_encode($old->query('SELECT * FROM submissions')->fetchAll()) . json_encode($old->query('SELECT * FROM songs')->fetchAll());
ok((int) $old->query('PRAGMA user_version')->fetchColumn() === 1, 'the copy starts at version 1');
qf_schema_2($old);
qf_schema_2($old); // a second visitor at the same moment finds it done
$after = $old->query('SELECT * FROM submissions')->fetch();
ok((int) $old->query('PRAGMA user_version')->fetchColumn() === 2, 'the database steps up to version 2');
ok($after['message'] === 'kept as it was' && (int) $after['likes_paid'] === 0 && (int) $old->query('SELECT likes FROM songs')->fetchColumn() === 0, 'the old rows are kept, with the new numbers at 0');
ok((int) $old->query('SELECT COUNT(*) FROM submissions')->fetchColumn() === 1 && (int) $old->query('SELECT COUNT(*) FROM weekly')->fetchColumn() === 0, 'nothing is added or taken away by the step');
$old = null;
ok((int) $db->query('PRAGMA user_version')->fetchColumn() === 2, 'a new database is made at version 2');

// Reactions on the card (after the song) are counted, but never part of a moment.
[$st] = qf_count(['song' => 'n7jsWZmHhcM', 'kind' => 'heart', 'at' => -1], 'react'); ok($st === 200, 'a reaction on the card is counted');
[$st] = qf_count(['song' => 'n7jsWZmHhcM', 'kind' => 'heart', 'at' => -2], 'react'); ok($st === 400, 'a reaction at a time below -1 is refused');
[$st] = qf_count(['song' => 'n7jsWZmHhcM', 'kind' => 'heart', 'at' => 7201], 'react'); ok($st === 400, 'a reaction past two hours is refused');
[, $h] = qf_heat(['song' => 'n7jsWZmHhcM']);
ok($h['hot'] === null && $h['kinds']['core'] === 1 && $h['kinds']['heart'] === 1, 'one press in a slot is not a hot moment; the totals add up');
foreach (['laugh', 'thanks', 'ohyeah'] as $k) { qf_count(['song' => 'n7jsWZmHhcM', 'kind' => $k, 'at' => 93], 'react'); }
qf_count(['song' => 'n7jsWZmHhcM', 'kind' => 'heart', 'at' => -1], 'react');
[, $h] = qf_heat(['song' => 'n7jsWZmHhcM']);
ok(is_array($h['hot']) && $h['hot']['at'] === 90 && $h['hot']['n'] === 3, 'three reactions in the slot from 90 seconds make the hot moment (the card\'s do not count)');
[$st] = qf_heat(['song' => 'not a song']); ok($st === 400, 'the heat of a made-up song name is refused');
[, $c] = qf_chart(); ok(($c['songs'][0]['id'] ?? '') === 'n7jsWZmHhcM' && $c['songs'][0]['n'] === 1, 'the weekly chart counts Hit My Core');

// Likes: one a day per song from one address; ten on an approved card pay its sender +5 through the ticket.
$db->prepare("UPDATE submissions SET state = 'approved' WHERE id = ?")->execute([$id]);
$db->prepare('UPDATE songs SET likes = 0 WHERE submission = ?')->execute([$id]);
[$st, $a] = qf_count(['song' => 'AAAAAAAAAAA'], 'like', $who); ok($a['counted'] === true, 'a like is counted');
[$st, $a] = qf_count(['song' => 'AAAAAAAAAAA'], 'like', $who); ok($a['counted'] === false, 'a second like from the same address the same day is not');
for ($i = 1; $i <= 10; $i++) { $_SERVER['REMOTE_ADDR'] = '198.51.100.' . $i; qf_count(['song' => 'AAAAAAAAAAA'], 'like', qf_who()); }
$_SERVER['REMOTE_ADDR'] = '192.0.2.10';
ok((int) $db->query("SELECT likes FROM songs WHERE submission = $id")->fetchColumn() === 11, 'an approved card counts its likes');
[, $c] = qf_claim(['tickets' => [$ticket]], $who);
ok($c['credits'] === 5 && $c['likes'] === 5 && !in_array($ticket, $c['done'], true), '10 likes pay +5 once, and the device keeps the ticket');
[, $c] = qf_claim(['tickets' => [$ticket]], $who);
ok($c['credits'] === 0, 'the same ten likes pay once only');
$db->prepare('UPDATE songs SET likes = 200 WHERE submission = ?')->execute([$id]);
[, $c] = qf_claim(['tickets' => [$ticket]], $who);
ok($c['likes'] === 15, 'one address collects at most 20 likes credits a day, found ' . ($c['likes'] + 5));

// Friends: a new player through a share link; the code's owner collects with the secret, at most 3 a day.
$me = str_repeat('ab', 20);
$code = qf_share_code($me);
ok(strlen($code) === 16 && strpos($me, $code) === false, 'the share code does not give away the secret');
[$st] = qf_arrive(['from' => 'not a code'], $who); ok($st === 400, 'a made-up share code is refused');
for ($i = 1; $i <= 5; $i++) { $_SERVER['REMOTE_ADDR'] = '203.0.113.' . $i; qf_arrive(['from' => $code], qf_who()); qf_arrive(['from' => $code], qf_who()); }
$_SERVER['REMOTE_ADDR'] = '192.0.2.10';
ok((int) $db->query('SELECT COUNT(*) FROM friends')->fetchColumn() === 3, 'one arrival a day from one address, and at most 3 a day for one code');
[, $c] = qf_claim(['me' => $me], $who);
ok($c['friends'] === 15 && $c['credits'] === 15, 'the owner of the code collects +5 for each');
[, $c] = qf_claim(['me' => $me], $who);
ok($c['friends'] === 0, 'each friend pays once only');
[$st] = qf_claim(['me' => 'nope'], $who); ok($st === 400, 'a made-up secret is refused');

// Leg 8 (card 12): the note TYPED for a sealed spin. Off unless the host turns it on; when on, the server's gate
// holds danger, harm and abuse by itself, keeps them for Clive marked, and never gives the words back.
putenv('QF_TYPED_NOTES');
[$st, $a] = qf_note(['note' => 'A fine song.'], $who);
ok($st === 404 && $a['error'] === 'off', 'the typed note must answer "off" unless the host turns it on');
putenv('QF_TYPED_NOTES=1');
$_SERVER['REMOTE_ADDR'] = '198.51.100.77';
$nw = qf_who();
$heldBefore = (int) $db->query("SELECT COUNT(*) FROM submissions WHERE state = 'held'")->fetchColumn();
foreach ([['I want to die', 'crisis'], ['s u i c i d e', 'crisis'], ['I hope my landlord dies', 'harm'], ['he abused me', 'tender']] as [$m, $k]) {
    [$st, $a] = qf_note(['note' => $m, 'genre' => 'star'], $nw);
    ok($st === 200 && $a['held'] === true && $a['kind'] === $k && $a['stored'] === true && !isset($a['note']), "a typed note was not held by the server by itself: \"$m\"");
}
ok((int) $db->query("SELECT COUNT(*) FROM submissions WHERE state = 'held'")->fetchColumn() === $heldBefore + 4, 'the held notes wait in the queue for Clive');
ok((int) $db->query("SELECT COUNT(*) FROM submissions WHERE nickname = 'a sealed spin note' AND state = 'held' AND video = ''")->fetchColumn() === 4, 'a held note is marked as a sealed spin note');
[$st, $a] = qf_note(['note' => 'For the walk home.', 'genre' => 'sun'], $nw);
ok($st === 200 && $a['kind'] === 'clear' && $a['note'] === 'For the walk home.', 'an ordinary note passes the gate');
[$st, $a] = qf_note(['note' => 'you absolute fuckface'], $nw);
ok($st === 400 && $a['error'] === 'rude', 'a rude note is refused, never given back');
foreach ($feedIds() as $r) { $q = $db->prepare('SELECT nickname FROM submissions WHERE id = ?'); $q->execute([(int) substr($r, 3)]); ok($q->fetchColumn() !== 'a sealed spin note', 'a note must never reach the feed'); }
putenv('QF_TYPED_NOTES');
$_SERVER['REMOTE_ADDR'] = '192.0.2.10';

// Nothing about the address is kept but the hash.
$all = '';
foreach (['submissions', 'rate', 'codes', 'counts', 'meta', 'weekly', 'friends'] as $t) { foreach ($db->query("SELECT * FROM $t") as $r) { $all .= json_encode($r); } }
ok(strpos($all, "192.0.2") === false && strpos($all, "198.51.100") === false && strpos($all, "203.0.113") === false, 'the raw address must never be kept');

if ($failed) { echo "The server's test FAILED: $failed wrong.\n"; exit(1); }
echo "PASS  The server's own test: $passed checks (the server holds danger by itself; held and unapproved messages never reach the feed; the trap, foreign links and a sixth send are refused; each code pays once).\n";
