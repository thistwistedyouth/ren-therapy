<?php
// A like on a song's card (leg 6). POST { song }.
// Only a count is kept: nothing about who pressed it. One like a day per song from one address (a salted
// hash, gone after 24 hours); a like on an approved card adds to its sender's likes reward.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('POST');
$in = qf_input();
$who = qf_who();
qf_rate($who, 'count', QF_COUNTS_A_DAY);
[$status, $answer] = qf_count($in, 'like', $who);
qf_out($answer, $status);
