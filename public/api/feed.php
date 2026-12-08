<?php
// The songs Clive has approved, ONLY those, each read by the gate again on the way out, and the songs
// taken off the machine. Never cached: GET, Cache-Control no-store.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('GET');
[$status, $answer] = qf_feed();
qf_out($answer, $status);
