<?php
// The weekly chart (leg 6): the five songs with the most Hit My Core since Monday. GET, read only.
// Only song IDs and numbers: the page names the songs from its own list. Kept 60 seconds by the browser.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('GET');
[$status, $answer] = qf_chart();
qf_out($answer, $status, 60);
