<?php
// Free credits, collected once: POST { code } (the +2 from a send) and/or { tickets: [...] } (the +10
// when Clive approves a song this device sent, and +5 for every 10 likes on it after that), and/or { me }
// (the device's own share secret: +5 for each new player who came through its link and spun once).
// Answers { credits, approved, done, likes, friends }.
// Credits are free: nothing here can sell, price or exchange them.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('POST');
$in = qf_input();
$who = qf_who();
qf_rate($who, 'claim', QF_CLAIMS_A_DAY);
[$status, $answer] = qf_claim($in, $who);
qf_out($answer, $status);
