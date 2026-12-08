<?php
// Leg 8 (brief 08, card 12): a note typed for a sealed spin. POST { note, genre }. OFF unless the host sets
// QF_TYPED_NOTES=1 (until then it answers 404 "off" and reads nothing). When on, the safety gate reads the note
// again here: held notes wait in Clive's queue, marked, and are never shown; clear notes are not kept.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/lib.php';
qf_api_start();
qf_method('POST');
if (getenv('QF_TYPED_NOTES') !== '1') { qf_out(['ok' => false, 'error' => 'off'], 404); } // off: nothing is read or kept
[$status, $answer] = qf_note(qf_input(), qf_who());
qf_out($answer, $status);
