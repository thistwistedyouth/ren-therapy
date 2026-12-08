<?php
// For the tests only (tools/gate/test.js): reads a JSON list of texts on stdin and answers, for each,
// what the SERVER's gate says: { check, nick: { kind, why, shown }, rude }.
declare(strict_types=1);
define('QF_APP', true);
require __DIR__ . '/../../public/api/gate.php';
$texts = json_decode((string) stream_get_contents(STDIN), true);
if (!is_array($texts)) { fwrite(STDERR, "run.php: no list on stdin\n"); exit(2); }
$out = [];
foreach ($texts as $t) {
    $t = (string) $t;
    $out[] = ['check' => qf_gate_check($t), 'nick' => qf_gate_nickname($t), 'rude' => qf_gate_rude($t)];
}
echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
