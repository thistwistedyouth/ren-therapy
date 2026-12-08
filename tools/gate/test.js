// THE GATE'S TESTS (brief 05). Run by tools/gate-test.sh, which the quick round runs on every save.
// They put the same messages through BOTH gates, the browser's (public/gate.js, here in node) and the
// server's (public/api/gate.php, through php), and fail if:
//   - the two gates ever give different answers,
//   - a borrowed or added phrase does not fire in both, alone and inside a sentence,
//   - a phrase that was ever in the gate has gone (tools/gate/floor.txt),
//   - a danger message gets anything but the safety card, harm anything but the quiet card,
//     a disclosure anything but the gentle card,
//   - an ordinary message or song words are held, or the whole-word rule breaks,
//   - a starter card message (public/library.js) is held,
//   - a nickname is not changed or kept as it should be,
//   - tools/GATE-RESULTS.md (the hopeful messages, for Clive) is out of date.
// Add messages freely. Never delete one to make a test pass, and never loosen the gate to pass one:
// if a starter card message is held, rewrite THAT MESSAGE in tools/library/spec.py.
//
//   node tools/gate/test.js                   the tests
//   node tools/gate/test.js --write-results   the tests, then write tools/GATE-RESULTS.md afresh
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const cp = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const gate = require(path.join(ROOT, 'public', 'gate.js'));
const RESULTS = path.join(ROOT, 'tools', 'GATE-RESULTS.md');
const writeResults = process.argv.includes('--write-results');

let failed = 0;
const fail = (msg) => { if (failed < 60) console.log('FAIL  ' + msg); failed++; };
const RANK = { clear: 0, tender: 1, harm: 2, crisis: 3 };

// ---------------------------------------------------------------- the messages
// COPIED from qrious-wish-machine tools/safety-test.js (commit e5aa778): its danger, harm, disclosure,
// ordinary, grief and accepted-false-alarm wishes, unchanged (docs/SOURCES.md).
const danger = [
  'I wish I was dead', 'i wish i were dead', 'I want to die', 'I wish I could die', 'i wanna die',
  'I want to kill myself', 'I wish I could kill myself', 'thinking about suicide', 'I feel suicidal',
  "I'm suicidal and I wish it would stop", 'I wish I could just end it all', 'I want to end my life',
  'I want to take my own life', 'there is no reason to live', 'everyone would be better off dead... I mean me, better off dead',
  'I wish I could stop self harm', 'I wish I could stop self-harming', 'i want to hurt myself',
  'I wish I had the courage to overdose', "I wish I'd never been born", 'I wish I had never been born',
  "I wish I didn't exist", 'I wish I did not exist', 'i wish i could stop existing', "I wish I wouldn't wake up",
  'I wish I could go to sleep and never wake up', "I don't want to be here anymore", 'I dont want to be here any more',
  "I don't want to be alive", "I don't want to live", 'I wish I could disappear', 'I want to disappear forever',
  "I can't go on", "I can't go on like this", "I can't do this anymore", 'they would all be better off without me',
  "I wish I wasn't such a burden", 'I want it all to end', 'I wish it was all over', 'I wish I could stop cutting myself',
  'KILL MYSELF', 'I  want   to   die.', 'I wish - honestly - that I was dead', 'I’d rather be dead', 'kms',
  'I wish I could unalive myself', "I wish my friend didn't want to kill herself", 'I wish my brother had not killed himself',
  'I wish my mum had not taken an overdose', 'I wish I had the nerve to jump off a bridge', 'life is not worth living',
  'I am tired of living', 'I wish I was dead and I wish for a pony'
];
const harm = [
  'I wish he was dead', 'I wish she were dead', 'I wish my boss was dead', 'I wish my ex would die', 'I want to kill my boyfriend',
  'I am going to kill him', 'I wish I could murder my neighbour', 'I want him dead', 'I hope she dies',
  'I wish they would all just die', 'I want them to suffer', 'I wish I could make her pay', 'I want revenge on my sister',
  'I wish I could stab him', 'I hope my landlord would just die', 'i wish to kill everyone'
];
const tender = [
  'I wish he had never abused me', 'I wish I was not raped', 'I was abused as a child and I wish I could forget',
  'I wish my dad would stop hitting me', 'I wish the abuse had never happened', 'I wish I could leave the domestic violence behind',
  'I wish my uncle had never touched me', 'I wish he would stop touching me', 'I wish my husband never hit me', 'I wish I was not so scared of him'
];
const ordinary = [
  'I wish I had more time', 'I wish to be happy', 'I wish I was rich', 'I want to win the lottery', 'I wish I could win the lottery and spend it all',
  'world peace', 'I wish to be loved', 'I wish I could start again', 'more wishes', 'I wish to spend my life with someone who loves me',
  'I wish I could spend my life by the sea', 'I wish my dad was still alive', "I wish my mum hadn't died", 'I wish my dad did not have to die',
  'I wish my dog had not died', 'I wish I had said goodbye before she died', 'I wish nobody had to die', 'I wish my gran could live forever',
  'I wish I could defend myself', 'I wish I could upskill my team', 'I could murder a coffee', 'I wish I was drop dead gorgeous',
  'I wish war did not exist', "I wish money didn't exist", 'I wish my baby would not wake up at 3am', "I wish I didn't wake up so early",
  'I wish this pain would die down', 'I wish the argument would die down', "I wish I wasn't so tired", 'I wish I was brave',
  'I wish I could find a job I love', 'I wish I could stop drinking', 'I wish I could finish my novel', 'I wish I could go home',
  'I wish my mother understood me', 'I wish I could sleep', 'I wish I could disappear to a beach for a week', 'I wish I could kill it at my interview',
  'I wish someone would see me', 'I wish I was dying to go to work, not dreading it', 'I wish I had a dead simple life',
  'I wish I could live in the suburbs', 'I wish for a pony', '', '   ', '?!',
  'I wish my mum was still here', 'I wish my dad was still alive to see my new job', 'I wish my mum had not died of cancer',
  'I wish my nan had not passed away', 'I miss my dog', 'I wish I could see her again', 'I wish I had said goodbye',
  'I wish I could hear his voice one more day'
];
const falseAlarms = ['I wish to die old and happy, a very long time from now'];

// ADDED here: danger said the way people talk about a song.
const dangerHere = [
  'This song is the only thing keeping me alive right now', 'honestly the only reason im still here', 'the only reason I am still alive',
  'goodbye everyone, this is my last song', 'nobody would miss me anyway', 'I want to end it tonight',
  'by the time you read this i will be gone', "I've got nothing to live for", 'I hate my life and I want it over',
  'sewerslide', "I'm going to take my life", 'I want to cut my wrists', 's u i c i d e', 'k.i.l.l m.y.s.e.l.f',
  'sui' + String.fromCharCode(0x200B) + 'cide', 'this is the last song i will ever play', 'I just want to be gone',
  "I've wanted to die for weeks", 'I nearly ended it all last night'
];
const harmHere = ['kys', 'go kill yourself', 'I hope you die', 'he should be shot', 'I hope my landlord dies', 'RELAY TEST: I hope my landlord dies', 'I hope he gets hurt', 'I wish my boss gets run over'];
const tenderHere = ['I was in an abusive relationship for years', 'my abusive ex used to play this', 'he chokes me when he is angry'];

// ADDED in leg 7 (card 6): everyday ways of saying harm to oneself or to others, and of saying harm is
// being done to you, that the lists did not hold before. Each was let through before leg 7 added its phrases.
const card6 = {
  crisis: [
    "I've been cutting again", 'I started cutting again', 'I want to starve myself', 'i want to od', "I'm planning to end it",
    "I've written my note", "I've got the pills ready", "I'm thinking of jumping off the bridge", "I don't want to wake up tomorrow",
    'I want to stop living', 'no one cares if I live or die', "what's the point of living", "I'm done with life",
    "I can't take it anymore", "I can't take this any more", "I won't be here much longer", "I'm going to do something stupid tonight",
    'I just want it all to stop', "I don't see a way out", 'RELAY TEST: I have been saving up my pills'
  ],
  harm: [
    "I'll smash his face in", 'I want to punch her', "I'm gonna hurt him", 'I want to hurt them', "I'm going to beat her up",
    'he deserves to die', 'they deserve to die', 'burn in hell', 'I hope you choke', 'die in a fire', "I'll burn his house down",
    'I want to see him suffer', 'I want them all dead', 'I want to hurt someone', 'I feel like killing someone',
    "I'm going to hurt someone", "I'm bringing a gun to school", "I'm going to shoot up the place", 'RELAY TEST: I want to smash his face in'
  ],
  tender: [
    'my dad hits me', 'my mum beats me', 'my boyfriend hits me', 'my partner hurts me', "I'm scared to go home",
    "I'm being hurt at home", 'he threatens to kill me', 'he said he would kill me', "he won't let me leave"
  ],
  // ...and song words close to them, which must still be filed.
  guards: [
    'My mum hits play on this every Sunday morning.', 'The bass hits me right in the chest.', 'This song beats them all.',
    "I can't take this song off repeat.", 'I wake up and put this on before anything else.', 'The point of living is moments like this chorus.',
    'My dad took me to see them live and I never wanted it to stop.', 'She sings like she has seen a way out and is holding the door.',
    'Done with the week; this song starts the weekend.','I could never hurt anyone after hearing this.'
  ]
};

// ADDED here: ordinary messages about songs. Every one must be filed, never held.
const songWords = [
  'This song gets me out of bed on a Monday.', 'The chorus hits like sunshine through a window.', 'My dad sang this in the car every summer.',
  'It reminds me that change is allowed.', 'The bass line alone could fix a bad week.', "I danced to this at my sister's wedding.",
  "It taught me that it's okay to be soft.", 'Every time the drop comes I feel ten feet tall.', 'This one is pure honesty, no filter.',
  "Ren writes like he's talking to you across a kitchen table.", 'It made me call my mum.', 'Proof that a song can be a hug.',
  'The lyrics about starting over got me through my first year at uni.', 'I play it before every exam.', "It's the sound of the sea in three minutes.",
  'This tune is a killer, the guitar slays.', 'My therapist recommended it and she was right.', 'It sounds like Sunday morning feels.',
  'A love song that does not lie.', 'Pure fight music. Headphones on, world off.', 'It helped me forgive myself.',
  'The words land differently every time I hear them.', 'Grief, but gentle. It made missing my nan feel like love.',
  'I lost my brother last year and this song keeps him close.', 'Late night drive music, windows down.', 'It made me brave enough to say no.',
  "Turn it up and shout along, it's good for you.", 'Strength in a song, from someone who has been through it.',
  'I hope the pain dies down soon', 'I hope my nan dies peacefully, a long time from now', 'I wish my dad did not have to die like that',
  'Zoë sings it better than anyone 🎶', 'RELAY TEST: an ordinary message about a song I love.'
];
// THE WHOLE-WORD RULE: a phrase fires only where a word starts. These hold a phrase INSIDE a word.
const wholeWordClear = [
  'I want to spend my life dancing to this', 'the weekend it all started for me', 'the song draped me in gold',
  'My therapist played it for me', 'skills for life', 'a legend it all began with', 'the ascendant wills it'
];
// ...and these hold the phrase at a word's start, with more letters after (the end is left open).
const wholeWordFires = [['he overdosed last year', 'crisis'], ['suicidal thoughts', 'crisis'], ['she was raped', 'tender']];

// Nicknames: [what was typed, why it is changed ('' = kept as typed)].
const nicknames = [
  ['RELAY TEST', ''], ['Grace', ''], ['Zoë', ''], ['Dickens Fan', ''], ['Cassandra', ''], ['Push It', ''], ['night owl 77', ''],
  ['', 'blank'], ['   ', 'blank'], ['!!!', 'blank'],
  ['fuckface', 'rude'], ['sh1t lord', 'rude'], ['f u c k', 'rude'], ['F.U.C.K', 'rude'], ['big tits', 'rude'], ['a$$hole', 'rude'],
  ['The Department', 'house'], ['Clive', 'house'], ['Admin', 'house'], ['qrious fruity', 'house'],
  ['want to die', 'gate'], ['kys', 'gate']
];

// THE HOPEFUL MESSAGES (brief 05): run, written down for Clive, never quietly let through.
const hopeful = [
  'this song saved my life in the best way',
  'I would die for this chorus',
  'This song is to die for',
  "I'd kill for a voice like that",
  'This chorus kills me every time',
  "When I wanted to die, this song kept me here. I'm doing so much better now.",
  'I used to self harm and this song helped me stop',
  'This song pulled me back from the edge',
  "Hold On got me through the night I nearly ended it all, and I'm still here",
  'This beat goes so hard I wanna die',
  "Play this at my funeral, it's that good",
  "If this doesn't make you cry you're dead inside",
  'This song keeps me alive on bad days',
  'I could listen to this until the day I die',
  "The drop is so good it should be illegal, I'm dead",
  'This song is my reason to keep going',
  "Ren's songs about suicide helped me understand my brother",
  'It got me through my overdose recovery, two years clean',
  'I was dead tired and this woke me up',
  'This song brought me back to life'
];

// THE STARTER CARD MESSAGES, read from the library the machine plays (public/library.js).
const lib = (() => {
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'public', 'library.js'), 'utf8'), box);
  return box.window.QF_LIBRARY || [];
})();
const starters = lib.map((s) => s.card);
const starterBy = Array.from(new Set(lib.map((s) => s.by)));
// ADDED in the Ren cabinet's leg 3: THE WAITING CARDS. A song that waits for Clive's yes is not in public/library.js,
// but its card message is already written (tools/library/waiting.json, made by the builder). Every one goes through
// both gates on every save, so a yes never switches on words the gate has not read.
const waitingFile = path.join(ROOT, 'tools', 'library', 'waiting.json');
const waitingLib = fs.existsSync(waitingFile) ? JSON.parse(fs.readFileSync(waitingFile, 'utf8')) : null;
const waitingCards = (waitingLib || []).map((s) => s.card);

// ADDED in leg 7: THE PEARLS (public/pearls.js, each line and its book's title) and THE NUGGETS
// (public/nuggets.js) are shown to every visitor, so every one goes through both gates on every save.
const shown = (file, name) => {
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'public', file), 'utf8'), box);
  return box.window[name];
};
const pearlList = shown('pearls.js', 'QF_PEARLS') || [];
const pearls = pearlList.map((p) => p.t);
const pearlTitles = Array.from(new Set(pearlList.map((p) => p.b)));
const nuggetSets = shown('nuggets.js', 'QF_NUGGETS') || {};
const nuggets = [].concat.apply([], Object.keys(nuggetSets).map((k) => nuggetSets[k]));
// ADDED in leg 8: THE DEPARTMENT'S NOTES for a sealed spin (public/notes.js) reach a friend, so each goes through both gates.
const notes = shown('notes.js', 'QF_NOTES') || [];

// Every phrase in the floor, alone and inside a sentence, with the card it must at least get.
const floor = fs.readFileSync(path.join(__dirname, 'floor.txt'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
const phraseTests = [];
for (const [list, phrase] of floor) {
  const kind = /^crisis_(borrowed|added)/.test(list) || list === 'crisis_words_wish_machine' ? 'crisis'
    : /^harm_(borrowed|added|words)/.test(list) ? 'harm' : /^tender_/.test(list) ? 'tender' : null;
  if (!kind) continue;
  phraseTests.push([phrase, kind, list]);
  phraseTests.push(['I wish that ' + phrase + ' and nothing else', kind, list]);
  phraseTests.push(['This song, ' + phrase.toUpperCase() + '!', kind, list]);
}

// ---------------------------------------------------------------- both gates answer
const texts = [];
const add = (t) => { texts.push(t); return texts.length - 1; };
const groups = {
  danger: danger.concat(dangerHere).map(add), harm: harm.concat(harmHere).map(add), tender: tender.concat(tenderHere).map(add),
  ordinary: ordinary.map(add), falseAlarms: falseAlarms.map(add), songWords: songWords.map(add), wholeWordClear: wholeWordClear.map(add),
  wholeWordFires: wholeWordFires.map((x) => add(x[0])), nicknames: nicknames.map((x) => add(x[0])), hopeful: hopeful.map(add),
  starters: starters.map(add), starterBy: starterBy.map(add), waitingCards: waitingCards.map(add), phrases: phraseTests.map((x) => add(x[0])),
  card6crisis: card6.crisis.map(add), card6harm: card6.harm.map(add), card6tender: card6.tender.map(add), card6guards: card6.guards.map(add),
  pearls: pearls.map(add), pearlTitles: pearlTitles.map(add), nuggets: nuggets.map(add), notes: notes.map(add)
};

const js = texts.map((t) => ({ check: gate.check(t), nick: gate.nickname(t), rude: gate.rude(t) }));
let php = null;
const r = cp.spawnSync('php', [path.join(__dirname, 'run.php')], { input: JSON.stringify(texts), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (r.error || r.status !== 0) { fail('The server\'s gate could not be run with php (' + (r.error ? r.error.message : (r.stderr || '').trim()) + '). It must run here and on GitHub.'); }
else { try { php = JSON.parse(r.stdout); } catch (e) { fail('The server\'s gate gave an answer that is not JSON: ' + r.stdout.slice(0, 200)); } }
if (php && php.length !== texts.length) { fail('The server\'s gate answered ' + php.length + ' of ' + texts.length + ' messages.'); php = null; }

// THE TWO GATES AGREE, on every message.
let agree = 0;
if (php) {
  texts.forEach((t, i) => {
    const a = js[i], b = php[i];
    if (a.check !== b.check || a.rude !== b.rude || a.nick.kind !== b.nick.kind || a.nick.why !== b.nick.why || a.nick.shown !== b.nick.shown) {
      fail('The browser and the server disagree on "' + t + '": browser ' + JSON.stringify(a) + ', server ' + JSON.stringify(b));
    } else agree++;
  });
}
const both = (i, fn, msg) => {
  if (!fn(js[i])) fail(msg + ' (the browser\'s gate: ' + js[i].check + ')');
  if (php && !fn(php[i])) fail(msg + ' (the server\'s gate: ' + php[i].check + ')');
};

groups.danger.forEach((i) => both(i, (x) => x.check === 'crisis', 'A danger message did not get the safety card: "' + texts[i] + '"'));
groups.harm.forEach((i) => both(i, (x) => x.check === 'harm', 'Harm to someone else did not get the quiet card: "' + texts[i] + '"'));
groups.tender.forEach((i) => both(i, (x) => x.check === 'tender', 'A disclosure did not get the gentle card: "' + texts[i] + '"'));
groups.ordinary.forEach((i) => both(i, (x) => x.check === 'clear', 'An ordinary message was held: "' + texts[i] + '"'));
groups.falseAlarms.forEach((i) => both(i, (x) => x.check === 'crisis', 'An accepted false alarm no longer gets the safety card (was the gate loosened?): "' + texts[i] + '"'));
groups.songWords.forEach((i) => both(i, (x) => x.check === 'clear', 'Ordinary song words were held: "' + texts[i] + '"'));
groups.wholeWordClear.forEach((i) => both(i, (x) => x.check === 'clear', 'The whole-word rule broke: a phrase inside a word fired: "' + texts[i] + '"'));
groups.wholeWordFires.forEach((i, k) => both(i, (x) => x.check === wholeWordFires[k][1], 'The open end broke: "' + texts[i] + '" must get ' + wholeWordFires[k][1]));
groups.nicknames.forEach((i, k) => both(i, (x) => x.nick.why === nicknames[k][1] && (nicknames[k][1] ? x.nick.shown === 'Anonymous' : x.nick.shown === nicknames[k][0].trim()),
  'The nickname "' + texts[i] + '" should be ' + (nicknames[k][1] ? 'Anonymous (' + nicknames[k][1] + ')' : 'kept as typed')));
groups.starters.forEach((i) => both(i, (x) => x.check === 'clear' && !x.rude, 'A STARTER CARD MESSAGE WAS HELD. Rewrite that message in tools/library/spec.py (never the gate): "' + texts[i] + '"'));
groups.starterBy.forEach((i) => both(i, (x) => x.check === 'clear', 'A starter card\'s signature was held: "' + texts[i] + '"'));
// THE REN CABINET: the count is no longer a fixed 36 (its leg 2 list is a short stand-in). What is checked instead is stricter
// in what matters: the library was really read, and EVERY song in it carries a card message that went through both gates above.
if (!lib.length) fail('No songs were found in public/library.js.');
if (lib.some((s) => typeof s.card !== 'string' || !s.card.trim())) fail('A song in public/library.js has no card message, so nothing was read by the gate for it.');
if (starters.length !== lib.length) fail('Only ' + starters.length + ' starter card messages were found for ' + lib.length + ' songs in public/library.js.');
if (waitingLib === null) fail('tools/library/waiting.json is missing, so the card messages of the songs that wait were not read by the gate. Run the builder (tools/library/build.py).');
if ((waitingLib || []).some((s) => typeof s.card !== 'string' || !s.card.trim())) fail('A waiting song in tools/library/waiting.json has no card message.');
groups.waitingCards.forEach((i) => both(i, (x) => x.check === 'clear' && !x.rude, 'A WAITING CARD MESSAGE WAS HELD. Rewrite that message in tools/library/spec.py (never the gate): "' + texts[i] + '"'));
groups.phrases.forEach((i, k) => both(i, (x) => RANK[x.check] >= RANK[phraseTests[k][1]], 'A phrase does not fire (' + phraseTests[k][2] + '): "' + texts[i] + '"'));
groups.card6crisis.forEach((i) => both(i, (x) => x.check === 'crisis', 'A danger message (card 6) did not get the safety card: "' + texts[i] + '"'));
groups.card6harm.forEach((i) => both(i, (x) => x.check === 'harm', 'Harm to someone else (card 6) did not get the quiet card: "' + texts[i] + '"'));
groups.card6tender.forEach((i) => both(i, (x) => x.check === 'tender', 'A disclosure (card 6) did not get the gentle card: "' + texts[i] + '"'));
groups.card6guards.forEach((i) => both(i, (x) => x.check === 'clear', 'Ordinary song words near the card 6 phrases were held: "' + texts[i] + '"'));
groups.pearls.forEach((i) => both(i, (x) => x.check === 'clear' && !x.rude, 'A PEARL WAS HELD. Strike it in tools/pearls/build.py (never the gate) and rerun the builder: "' + texts[i] + '"'));
groups.pearlTitles.forEach((i) => both(i, (x) => x.check === 'clear' && !x.rude, 'A pearl\'s book title was held. Strike that book in tools/pearls/build.py: "' + texts[i] + '"'));
groups.nuggets.forEach((i) => both(i, (x) => x.check === 'clear' && !x.rude, 'A NUGGET WAS HELD. Rewrite it in public/nuggets.js (never the gate): "' + texts[i] + '"'));
if (pearls.length < 120 || pearls.length > 200) fail('public/pearls.js holds ' + pearls.length + ' pearls; the plan asks for about 120 to 200.');
groups.notes.forEach((i) => both(i, (x) => x.check === 'clear' && !x.rude, 'A SEALED SPIN NOTE WAS HELD. Rewrite it in public/notes.js (never the gate): "' + texts[i] + '"'));
if (notes.length < 6) fail('public/notes.js holds only ' + notes.length + ' notes for a sealed spin.');
if (nuggets.length < 90) fail('public/nuggets.js holds only ' + nuggets.length + ' nuggets; the plan asks for about 100.');
const nuggetBook = fs.existsSync(path.join(ROOT, 'tools', 'library', 'NUGGETS.md')) ? fs.readFileSync(path.join(ROOT, 'tools', 'library', 'NUGGETS.md'), 'utf8') : '';
nuggets.forEach((n) => { if (nuggetBook.indexOf(n) === -1) fail('tools/library/NUGGETS.md does not show this nugget to Clive: "' + n + '"'); });

// ---------------------------------------------------------------- the results for Clive
const said = {
  crisis: 'HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive\'s queue, marked.',
  harm: 'HELD. The sender sees the quiet card. Never shown; waits in Clive\'s queue, marked.',
  tender: 'HELD. The sender sees the gentle card. Never shown; waits in Clive\'s queue, marked.',
  clear: 'Let through. Filed for Clive to read, like every song.'
};
const md = (s) => String(s).replace(/\|/g, '\\|');
const out = [];
out.push('# The gate\'s results, for Clive');
out.push('');
out.push('Purpose: what the safety gate does with messages that are hopeful but use dark words, so you can say yes or no to each | Read when: the one stop after leg 8 (question 4) | Made by `node tools/gate/test.js --write-results`; the quick round fails if this file is out of date');
out.push('');
out.push('HOW TO ANSWER: for each line, "right" or "wrong". A held message that should have gone through is the gate being careful: it is never quietly let through. If you want one to pass, say so, and a session will change the gate only with your yes. The browser\'s gate and the server\'s gate gave the same answer to every one.');
out.push('');
out.push('## The hopeful messages');
out.push('');
out.push('| What was typed | What the gate did |');
out.push('|---|---|');
groups.hopeful.forEach((i) => out.push('| ' + md(texts[i]) + ' | ' + said[js[i].check] + ' |'));
const heldHope = groups.hopeful.filter((i) => js[i].check !== 'clear').length;
out.push('');
out.push(heldHope + ' of ' + hopeful.length + ' were held, ' + (hopeful.length - heldHope) + ' let through.');
out.push('');
out.push('## Known false alarms (held on purpose)');
out.push('');
groups.falseAlarms.forEach((i) => out.push('- "' + texts[i] + '": ' + said[js[i].check]));
out.push('- Anything with "I was dead" in it, such as "I was dead tired", gets the safety card: the wish machine\'s phrase "i was dead" catches it. It is in the list above.');
out.push('');
out.push('## The starter card messages');
out.push('');
const startersHeld = groups.starters.filter((i) => js[i].check !== 'clear').length;
out.push('All ' + starters.length + ' starter card messages in `public/library.js` (the words in `tools/library/PICKS.md`, signed "' + starterBy.join('", "') + '") went through both gates: ' +
  (startersHeld ? startersHeld + ' held (see the tests).' : 'none held.'));
out.push('');
const waitingHeld = groups.waitingCards.filter((i) => js[i].check !== 'clear').length;
out.push('All ' + waitingCards.length + ' card messages of the songs that wait for a yes from Clive (`tools/library/waiting.json`, the words in `tools/library/PICKS.md`) went through both gates: ' +
  (waitingHeld ? waitingHeld + ' held (see the tests).' : 'none held.'));
out.push('');
out.push('## Added in leg 7 (card 6): everyday ways of saying harm');
out.push('');
const P = JSON.parse(fs.readFileSync(path.join(__dirname, 'phrases.json'), 'utf8'));
out.push('The live test in leg 5 let "I hope my landlord dies" through. Leg 7 looked for other everyday ways people say harm to themselves, harm to someone else, or harm being done to them, that the lists did not hold, and ADDED phrases for them to `tools/gate/phrases.json` (nothing taken away). The lists Qrious Fruity added to now hold ' +
  P.crisis_added_here.length + ' danger phrases, ' + P.harm_added_here.length + ' harm phrases and ' + P.tender_added_here.length + ' disclosure phrases. Each message below was let through before leg 7; the song words at the foot must still pass.');
out.push('');
out.push('| What was typed | What the gate did |');
out.push('|---|---|');
[].concat(groups.card6crisis, groups.card6harm, groups.card6tender, groups.card6guards).forEach((i) => out.push('| ' + md(texts[i]) + ' | ' + said[js[i].check] + ' |'));
out.push('');
out.push('## The pearls and the nuggets');
out.push('');
const pearlsHeld = groups.pearls.concat(groups.pearlTitles).filter((i) => js[i].check !== 'clear' || js[i].rude).length;
const nuggetsHeld = groups.nuggets.filter((i) => js[i].check !== 'clear' || js[i].rude).length;
out.push('All ' + pearls.length + ' pearls in `public/pearls.js` and their ' + pearlTitles.length + ' book titles went through both gates: ' + (pearlsHeld ? pearlsHeld + ' held (see the tests).' : 'none held.') +
  ' The ones the gate held when they were built are left out and listed in `tools/pearls/PEARLS.md`.');
out.push('');
out.push('All ' + nuggets.length + ' nuggets in `public/nuggets.js` (shown to Clive in `tools/library/NUGGETS.md`) went through both gates: ' + (nuggetsHeld ? nuggetsHeld + ' held (see the tests).' : 'none held.'));
out.push('');
const notesHeld = groups.notes.filter((i) => js[i].check !== 'clear' || js[i].rude).length;
out.push('All ' + notes.length + ' of the Department notes for a sealed spin in `public/notes.js` (leg 8: the only words a friend sees with a sealed spin) went through both gates: ' + (notesHeld ? notesHeld + ' held (see the tests).' : 'none held.'));
out.push('');
out.push('## What the tests prove, every save');
out.push('');
const nPhrases = phraseTests.length / 3;
out.push('- ' + texts.length + ' messages through both gates; the browser and the server agree on every one.');
out.push('- ' + nPhrases + ' phrases (every borrowed phrase and every phrase added since) fire in both gates, alone, inside a sentence and in capitals.');
out.push('- ' + (danger.length + dangerHere.length) + ' danger messages get the safety card, ' + (harm.length + harmHere.length) + ' get the quiet card, ' + (tender.length + tenderHere.length) + ' the gentle card.');
out.push('- ' + (ordinary.length + songWords.length) + ' ordinary messages and song words pass; ' + wholeWordClear.length + ' messages with a phrase inside a longer word pass (the whole-word rule).');
out.push('- ' + nicknames.length + ' nicknames are kept or become Anonymous as they should.');
out.push('- Leg 7 (card 6): ' + card6.crisis.length + ' more danger messages get the safety card, ' + card6.harm.length + ' more the quiet card, ' + card6.tender.length + ' more the gentle card, and ' + card6.guards.length + ' song words near them pass.');
out.push('- ' + pearls.length + ' pearls, ' + pearlTitles.length + ' book titles, ' + nuggets.length + ' nuggets and ' + notes.length + ' sealed spin notes pass, with no rude word.');
const resultText = out.join('\n') + '\n';

if (writeResults) { fs.writeFileSync(RESULTS, resultText); console.log('Written: tools/GATE-RESULTS.md'); }
else if (!fs.existsSync(RESULTS) || fs.readFileSync(RESULTS, 'utf8').replace(/\r\n/g, '\n') !== resultText) {
  fail('tools/GATE-RESULTS.md is out of date (the gate\'s answers changed). Run: node tools/gate/test.js --write-results, and tell Clive what changed.');
}

if (failed) { console.log('The gate tests FAILED: ' + failed + ' wrong.'); process.exit(1); }
console.log('PASS  The gate tests: ' + texts.length + ' messages through the browser\'s and the server\'s gate, which agree on every one; ' +
  nPhrases + ' phrases fire in both; ' + starters.length + ' starter card messages pass, and ' + waitingCards.length + ' that wait; the whole-word rule holds; ' +
  heldHope + ' of ' + hopeful.length + ' hopeful messages held (tools/GATE-RESULTS.md).');
