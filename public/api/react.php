<?php
// A reaction against a song in its 5 second slot (hot moments, leg 6). POST { song, kind, at }.
// Only a count is kept: nothing about who pressed it.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('POST');
$in = qf_input();
qf_rate(qf_who(), 'count', QF_COUNTS_A_DAY);
[$status, $answer] = qf_count($in, 'react');
qf_out($answer, $status);
