// THE GATE'S BUILDER: writes the phrases from tools/gate/phrases.json (the ONE source) into
//   public/gate.js              between its PHRASES BEGIN and PHRASES END lines (the browser)
//   public/api/gate-phrases.php  the whole file (the server)
// and adds any new phrase to tools/gate/floor.txt, which only ever grows.
//
//   node tools/gate/build.js           write them
//   node tools/gate/build.js --check   change nothing; fail if either gate is not what the source says
//
// Phrases are only ever added, never taken away (CLAUDE.md). This builder refuses to run if a
// phrase in floor.txt has gone from the source.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(__dirname, 'phrases.json');
const FLOOR = path.join(__dirname, 'floor.txt');
const JS = path.join(ROOT, 'public', 'gate.js');
const PHP = path.join(ROOT, 'public', 'api', 'gate-phrases.php');
const check = process.argv.includes('--check');

const fail = (msg) => { console.log('FAIL  ' + msg); process.exit(1); };

const src = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const keys = Object.keys(src).filter((k) => k[0] !== '_');

// Every list is a list of non-empty strings; every pattern compiles.
for (const k of keys) {
  const v = src[k];
  const items = Array.isArray(v) ? v : [v];
  for (const s of items) {
    if (typeof s !== 'string' || !s.trim()) fail('tools/gate/phrases.json: an empty or broken entry in ' + k + '.');
    if (/[A-Z]/.test(s) && !/pattern/.test(k)) fail('tools/gate/phrases.json: write phrases in lower case (' + k + ': ' + s + ').');
    if (/pattern/.test(k)) { try { new RegExp(s); } catch (e) { fail('tools/gate/phrases.json: ' + k + ' does not compile: ' + e.message); } }
  }
}

// THE FLOOR: every phrase that was ever in the source must still be there.
const floorLines = fs.existsSync(FLOOR) ? fs.readFileSync(FLOOR, 'utf8').split('\n').filter((l) => l && l[0] !== '#') : [];
const have = new Set();
for (const k of keys) for (const s of [].concat(src[k])) have.add(k + '\t' + s);
const gone = floorLines.filter((l) => !have.has(l));
if (gone.length) fail('A phrase has been taken away from tools/gate/phrases.json. Phrases are only ever added. Missing: ' + gone.join(' | '));

// The browser's block.
const block = ['  /* PHRASES BEGIN: written by tools/gate/build.js from tools/gate/phrases.json. Do not edit by hand. */', '  var P = {'];
keys.forEach((k, i) => block.push('    ' + JSON.stringify(k) + ': ' + JSON.stringify(src[k]) + (i < keys.length - 1 ? ',' : '')));
block.push('  };', '  /* PHRASES END */');
const js = fs.readFileSync(JS, 'utf8');
const a = js.indexOf('  /* PHRASES BEGIN');
const b = js.indexOf('/* PHRASES END */');
if (a < 0 || b < 0) fail('public/gate.js has lost its PHRASES BEGIN and PHRASES END lines.');
const newJs = js.slice(0, a) + block.join('\n') + js.slice(b + '/* PHRASES END */'.length);

// The server's file.
const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const php = ['<?php',
  '// THE GATE\'S PHRASES, for the server. Written by tools/gate/build.js from tools/gate/phrases.json. Do not edit by hand.',
  '// The browser\'s copy is in public/gate.js, from the same source. Read by gate.php only.',
  "if (!defined('QF_APP')) { http_response_code(404); exit; }",
  'return ['];
keys.forEach((k) => {
  const v = src[k];
  php.push('    ' + q(k) + ' => ' + (Array.isArray(v) ? '[' + v.map(q).join(', ') + ']' : q(v)) + ',');
});
php.push('];', '');
const newPhp = php.join('\n');

// New phrases join the floor (it never shrinks).
const floorSet = new Set(floorLines);
const added = [];
for (const k of keys) for (const s of [].concat(src[k])) { const line = k + '\t' + s; if (!floorSet.has(line)) { added.push(line); floorSet.add(line); } }

if (check) {
  const oldPhp = fs.existsSync(PHP) ? fs.readFileSync(PHP, 'utf8') : '';
  if (newJs !== js) fail('public/gate.js is not what tools/gate/phrases.json says. Run: node tools/gate/build.js');
  if (newPhp !== oldPhp) fail('public/api/gate-phrases.php is not what tools/gate/phrases.json says. Run: node tools/gate/build.js');
  if (added.length) fail('tools/gate/floor.txt is missing ' + added.length + ' phrase(s). Run: node tools/gate/build.js');
  console.log('PASS  Both gates carry exactly the phrases in tools/gate/phrases.json (' + have.size + ' entries; the floor holds ' + floorLines.length + ').');
  process.exit(0);
}

fs.writeFileSync(JS, newJs);
fs.writeFileSync(PHP, newPhp);
if (added.length || !fs.existsSync(FLOOR)) {
  const head = '# THE FLOOR: every phrase ever in tools/gate/phrases.json, one per line (list, a tab, the phrase).\n' +
    '# Written by tools/gate/build.js, which only ever adds lines. Never take a line away: the gate only grows.\n';
  const body = floorLines.concat(added).join('\n') + '\n';
  fs.writeFileSync(FLOOR, head + body);
}
console.log('Written: public/gate.js, public/api/gate-phrases.php (' + have.size + ' entries). New in the floor: ' + added.length + '.');
