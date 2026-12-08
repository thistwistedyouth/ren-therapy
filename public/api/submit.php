<?php
// A song sent in (PLAN section 8). POST: link, genre, message, nickname, and the trap field "extra".
// The gate reads the message and the nickname here again, whatever the browser said.
// Answers: filed (with a one-time code for +2 and a ticket for +10 on approval), held (the gate's
// kind; never shown to anyone else), or a plain error word: link, genre, message, long, limit,
// notfound, noembed, full, field, method, origin, server.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('POST');
[$status, $answer] = qf_submit(qf_input(), qf_who());
qf_out($answer, $status);
