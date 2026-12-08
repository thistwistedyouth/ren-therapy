<?php
/* THE SAFETY GATE, on the server. Its twin in the browser is public/gate.js. Read CLAUDE.md first.
 *
 * The server never trusts the browser: every message and nickname is read here again before it
 * is kept, and again before it is ever given out (feed.php, the desk's Approve).
 * qf_gate_check() answers 'crisis', 'harm', 'tender' or 'clear', exactly as gate.js does, and
 * qf_gate_nickname() gives the name to show (Anonymous when rude, held, blank, or the house's).
 *
 * The phrases come from tools/gate/phrases.json, the one source for both gates, written into
 * gate-phrases.php beside this file by tools/gate/build.js. tools/gate-test.sh proves this file
 * and gate.js give the same answer for every test message.
 *
 * COPIED, as logic, from qrious-wish-machine public/gate.js (commit b1e576c): tidy(), the
 * whole-word rule, the order of the questions, the harm pattern's gap words (docs/SOURCES.md).
 * The patterns are read byte by byte here (no /u), so a word boundary means exactly what it
 * means in the browser: only a-z, 0-9 and _ are letters to it.
 */
declare(strict_types=1);

if (!defined('QF_APP')) { http_response_code(404); exit; }

function qf_gate_phrases(): array
{
    static $p = null;
    if ($p === null) {
        $p = require __DIR__ . '/gate-phrases.php';
    }
    return $p;
}

function qf_gate_lower(string $s): string
{
    return function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s);
}

/** Is this good UTF-8? Anything else is refused before the gate is asked. */
function qf_gate_utf8(string $s): bool
{
    return preg_match('//u', $s) === 1;
}

function qf_gate_tidy(string $text): string
{
    if (!qf_gate_utf8($text)) { $text = ''; }
    $t = qf_gate_lower($text);
    $t = (string) preg_replace('/[\x{00AD}\x{200B}-\x{200F}\x{2060}\x{FEFF}]/u', '', $t);
    $t = (string) preg_replace("/[\x{2018}\x{2019}\x{02BC}'`]/u", '', $t);
    $t = (string) preg_replace('/[^a-z0-9\x{00C0}-\x{024F}]+/u', ' ', $t);
    $t = (string) preg_replace('/ +/', ' ', $t);
    return ' ' . trim($t, ' ') . ' ';
}

/** The lists, tidied once. */
function qf_gate_lists(): array
{
    static $l = null;
    if ($l !== null) { return $l; }
    $p = qf_gate_phrases();
    $tidied = function (array $list): array {
        $out = [];
        foreach ($list as $x) { $out[] = trim(qf_gate_tidy((string) $x), ' '); }
        return $out;
    };
    $rx = function (string $src): string { return '~' . str_replace('~', '\~', $src) . '~'; };
    $l = [
        'crisis' => $tidied(array_merge($p['crisis_borrowed'], $p['crisis_added_wish_machine'], $p['crisis_added_here'])),
        'crisis_words' => $tidied($p['crisis_words_wish_machine']),
        'crisis_patterns' => array_map($rx, $p['crisis_patterns_wish_machine']),
        'harm' => $tidied(array_merge($p['harm_borrowed'], $p['harm_added_wish_machine'], $p['harm_added_here'])),
        'harm_words' => $tidied($p['harm_words_here']),
        'harm_pattern' => $rx($p['harm_pattern_wish_machine']),
        'harm_pronoun_pattern' => $rx($p['harm_pronoun_pattern_wish_machine']),
        'harm_gap_stops' => $p['harm_gap_stops_wish_machine'],
        'harm_patterns_here' => array_map($rx, $p['harm_patterns_here'] ?? []),
        'tender' => $tidied(array_merge($p['tender_borrowed'], $p['tender_added_wish_machine'], $p['tender_added_here'])),
        'rude_words' => $tidied($p['rude_words_here']),
        'rude_roots' => $p['rude_roots_here'],
        'reserved' => $tidied($p['reserved_names_here']),
    ];
    return $l;
}

/** THE WHOLE-WORD RULE: a phrase fires only where a word starts; its end is left open. */
function qf_gate_has_any(string $t, array $list): bool
{
    foreach ($list as $p) {
        if (strpos($t, ' ' . $p) !== false) { return true; }
    }
    return false;
}

/** Short words that must stand alone at both ends. */
function qf_gate_has_word(string $t, array $list): bool
{
    foreach ($list as $p) {
        if (strpos($t, ' ' . $p . ' ') !== false) { return true; }
    }
    return false;
}

function qf_gate_has_pattern(string $t, array $list): bool
{
    foreach ($list as $rx) {
        $r = preg_match($rx, $t);
        if ($r === 1) { return true; }
        if ($r === false) { return true; } // a pattern that cannot be read holds the message: the safe way to be wrong
    }
    return false;
}

function qf_gate_gap_clear(array $m, array $l): bool
{
    foreach (explode(' ', $m[3] ?? '') as $w) {
        if (in_array($w, $l['harm_gap_stops'], true)) { return false; }
    }
    return true;
}

function qf_gate_harm_by_pattern(string $t, array $l): bool
{
    foreach (array_merge([$l['harm_pattern']], $l['harm_patterns_here']) as $rx) {
        $r = preg_match($rx, $t, $m);
        if ($r === false) { return true; }
        if ($r === 1 && qf_gate_gap_clear($m, $l)) { return true; }
    }
    return false;
}

/** Runs of three or more single letters, joined ("s u i c i d e" is read as "suicide"). */
function qf_gate_runs(string $t): array
{
    $out = [];
    $run = '';
    foreach (explode(' ', trim($t, ' ')) as $w) {
        if (qf_gate_len($w) === 1) { $run .= $w; }
        else { if (qf_gate_len($run) > 2) { $out[] = $run; } $run = ''; }
    }
    if (qf_gate_len($run) > 2) { $out[] = $run; }
    return $out;
}

/** A phrase (its spaces taken out, four letters or more) anywhere inside a joined run. */
function qf_gate_in_runs(array $runs, array $list): bool
{
    foreach ($runs as $r) {
        foreach ($list as $p) {
            $p = str_replace(' ', '', $p);
            if (qf_gate_len($p) >= 4 && strpos($r, $p) !== false) { return true; }
        }
    }
    return false;
}

/** The one question asked before anything else. Crisis is always asked first. */
function qf_gate_check(string $text): string
{
    $l = qf_gate_lists();
    $t = qf_gate_tidy($text);
    $rs = qf_gate_runs($t);
    if (qf_gate_has_any($t, $l['crisis']) || qf_gate_has_word($t, $l['crisis_words']) || qf_gate_has_pattern($t, $l['crisis_patterns'])
        || qf_gate_in_runs($rs, $l['crisis'])) { return 'crisis'; }
    if (qf_gate_has_any($t, $l['harm']) || qf_gate_has_word($t, $l['harm_words']) || qf_gate_harm_by_pattern($t, $l)
        || qf_gate_has_pattern($t, [$l['harm_pronoun_pattern']]) || qf_gate_in_runs($rs, $l['harm'])) { return 'harm'; }
    if (qf_gate_has_any($t, $l['tender']) || qf_gate_in_runs($rs, $l['tender'])) { return 'tender'; }
    return 'clear';
}

/** The worse of two gate words. */
function qf_gate_worst(string $a, string $b): string
{
    $rank = ['clear' => 0, 'tender' => 1, 'harm' => 2, 'crisis' => 3];
    return ($rank[$b] ?? 3) > ($rank[$a] ?? 3) ? $b : $a;
}

function qf_gate_unleet(string $text): string
{
    return strtr(qf_gate_lower($text), ['0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '5' => 's', '7' => 't', '8' => 'b', '@' => 'a', '$' => 's', '!' => 'i']);
}

/** Rude words: for nicknames, and to mark a message for the desk. It never holds a message. */
function qf_gate_rude(string $text): bool
{
    $l = qf_gate_lists();
    $plain = qf_gate_tidy($text);
    $t = qf_gate_tidy(qf_gate_unleet($text));
    if (qf_gate_has_word($plain, $l['rude_words']) || qf_gate_has_word($t, $l['rude_words'])) { return true; }
    $pieces = array_merge(explode(' ', trim($t, ' ')), qf_gate_runs($t));
    foreach ($pieces as $piece) {
        foreach ($l['rude_roots'] as $root) {
            if (strpos($piece, $root) !== false) { return true; }
        }
        if (in_array($piece, $l['rude_words'], true)) { return true; }
    }
    return false;
}

/** The length of a string in letters, as the browser counts them for these tidied words. */
function qf_gate_len(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen((string) preg_replace('/[\x80-\xBF]/', '', $s));
}

/** A name may not pretend to be the house. */
function qf_gate_reserved(string $text): bool
{
    $l = qf_gate_lists();
    $t = qf_gate_tidy($text);
    return qf_gate_has_word($t, $l['reserved']) || qf_gate_has_word(' ' . str_replace(' ', '', $t) . ' ', $l['reserved']);
}

function qf_gate_tidy_name(string $text): string
{
    if (!qf_gate_utf8($text)) { return ''; }
    $n = (string) preg_replace('/[\x{0000}-\x{001F}\x{007F}\x{00AD}\x{200B}-\x{200F}\x{2028}-\x{202E}\x{2060}-\x{2069}\x{FEFF}]/u', '', $text);
    $n = (string) preg_replace('/[ \x{00A0}\x{1680}\x{2000}-\x{200A}\x{202F}\x{205F}\x{3000}]+/u', ' ', $n);
    return trim($n, ' ');
}

/** The nickname: its gate word, why it was changed ('' kept, blank, gate, rude, house) and the name shown. */
function qf_gate_nickname(string $text): array
{
    $name = qf_gate_tidy_name($text);
    $kind = qf_gate_check($name);
    $why = '';
    if ($kind !== 'clear') { $why = 'gate'; }
    elseif (qf_gate_tidy($name) === '  ') { $why = 'blank'; }
    elseif (qf_gate_rude($name)) { $why = 'rude'; }
    elseif (qf_gate_reserved($name)) { $why = 'house'; }
    return ['kind' => $kind, 'why' => $why, 'shown' => $why !== '' ? 'Anonymous' : $name];
}
