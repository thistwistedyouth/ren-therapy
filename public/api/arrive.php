<?php
// A new player came through a share link and spun once (leg 6). POST { from: the 16-letter share code }.
// Keeps a +5 note against the code for its owner to collect (claim.php { me }); nothing about the new player.
// One a day from one address, at most 3 a day to one code. Credits are free: nothing here sells them.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('POST');
$in = qf_input();
[$status, $answer] = qf_arrive($in, qf_who());
qf_out($answer, $status);
