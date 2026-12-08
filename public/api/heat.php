<?php
// A song's counts, for anyone (hot moments and the counts on the card, leg 6). GET ?song=<11-letter ID>.
// Read only: each reaction's total, the likes, and the hottest 5 second slot. Kept 30 seconds by the browser.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('GET');
[$status, $answer] = qf_heat($_GET);
qf_out($answer, $status, 30);
