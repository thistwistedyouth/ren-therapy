/* Qrious Fruity: the machine (leg 2, brief 02).
   The reels, the lever, the keys, credits on the device, the 18+ door, and the win said out loud.

   THE PROMISE (PLAN section 2): the result is chosen FIRST, fairly at random, and the reels only show it.
   Every spin wins a song. The gold record appears only in a jackpot, never just off the line, and a
   wildcard always shows three different symbols. Nothing is arranged to tease.
   Nothing flashes: every change takes 300 ms or more, and under Less motion the reels fade instead of spin.

   For later legs, events on document (detail in brackets):
     qf:door     the door opened
     qf:spin     the reels started (held: which reels were held, free: a free spin)
     qf:land     one reel landed (reel: 0, 1 or 2, face)
     qf:win      the reels settled, or a nudge changed the line (out, song, nudged)
     qf:credits  the credits changed (credits, change, why)
     qf:rest     the credits are out and someone tried to spin
   And window.QF: QF.machine.spin({ free: true }) (leg 6: { free: true, jackpot: true } is the set of five's gift), QF.machine.pause(on), QF.machine.last(), QF.credits.add(n, why),
   QF.pickSong(out) (leg 3: the real library, public/library.js). The player and the card are public/player.js. */
(function () {
'use strict';

var S = window.QF_SWITCHES || {};
function on(name) { return S[name] !== false; }
function $(id) { return document.getElementById(id); }
var root = document.documentElement;
function reduced() { return !on('reels_motion') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function emit(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

/* ---------------------------------------------------------------- the symbols */
var TAROT = ['sun', 'star', 'moon', 'lovers', 'strength'];
var FILLER = TAROT.concat(['wild']); // all that may show above and below the line
var NAMES = { sun: 'The Sun', star: 'The Star', moon: 'The Moon', lovers: 'The Lovers', strength: 'Strength', wild: 'Wild', gold: 'the gold record', zero: 'Qrious Zero' };
var GENRES = { sun: 'happy', star: 'truth', moon: 'dark', lovers: 'love', strength: 'fight' };

/* ---------------------------------------------------------------- fair random numbers */
function rand() {
	if (window.crypto && crypto.getRandomValues) {
		var a = new Uint32Array(1);
		crypto.getRandomValues(a);
		return a[0] / 4294967296;
	}
	return Math.random();
}
function pick(list) { return list[Math.floor(rand() * list.length)]; }
function shuffled(list) {
	var a = list.slice();
	for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
	return a;
}

/* ---------------------------------------------------------------- the odds, chosen first */
var ODDS = { jackpot: 1 / 40, genre: 0.70, zero: 1 / 150, lit: 1 / 4 };
var tilt = null; // leg 8: the cards that fit who the spin is for (return.js), or null

function choose(held) {
	var faces;
	if (held && held.some(Boolean)) {
		// A held reel keeps its symbol; the others draw fresh, each fairly from the six.
		faces = held.map(function (f) { return f || pick(FILLER); });
		return judge(faces);
	}
	var r = rand();
	if (r < ODDS.jackpot) {
		faces = ['gold', 'gold', 'gold'];
	} else if (r < ODDS.jackpot + ODDS.genre) {
		// Leg 8, spin for someone: half the card wins come from the cards that fit (said on the FOR key). Still chosen first, fairly.
		var g = tilt && tilt.length && rand() < 0.5 ? pick(tilt) : pick(TAROT), r2 = rand(), at = Math.floor(rand() * 3);
		if (r2 < 0.6) faces = [g, g, g];
		else if (r2 < 0.9) { faces = [g, g, g]; faces[at] = 'wild'; }
		else { faces = ['wild', 'wild', 'wild']; faces[at] = g; }
	} else {
		faces = shuffled(FILLER).slice(0, 3); // three different: a wildcard
		if (rand() < ODDS.zero / (1 - ODDS.jackpot - ODDS.genre)) faces[Math.floor(rand() * 3)] = 'zero';
	}
	return judge(faces);
}

// How a line pays (PLAN section 4). Every line pays something.
function judge(faces) {
	var out = { faces: faces.slice(), kind: 'wildcard', genre: null, three: false, zero: faces.indexOf('zero') > -1 };
	if (faces.every(function (f) { return f === 'gold'; })) { out.kind = 'jackpot'; return out; }
	if (faces.some(function (f) { return f === 'gold' || f === 'zero'; })) return out;
	var named = faces.filter(function (f) { return f !== 'wild'; });
	if (named.length && named.every(function (f) { return f === named[0]; })) {
		out.kind = 'genre';
		out.genre = named[0];
		out.three = named.length === 3;
	}
	return out;
}

// Which song a win pays, from the library (public/library.js): a jackpot from the live session pool,
// a genre win from that genre, a wildcard from any. Fair at random, but never one of the last few
// this visit, so the same song does not come round twice in a row.
var recent = [];
function pickSong(out) {
	var list = (on('library') && window.QF_LIBRARY) || [];
	if (!list.length) return null;
	var pool = null;
	if (out.kind === 'jackpot') pool = list.filter(function (s) { return s.jackpot; });
	else if (out.kind === 'genre') pool = list.filter(function (s) { return s.genre === out.genre; });
	if (!pool || !pool.length) pool = list;
	var fresh = pool.filter(function (s) { return recent.indexOf(s.id) < 0; });
	var song = pick(fresh.length ? fresh : pool);
	recent.unshift(song.id);
	recent = recent.slice(0, Math.min(12, Math.floor(list.length / 3)));
	return song;
}

// The words for a win, in plain sentence case (the screen shows them in capitals).
function winWords(out, song) {
	var head;
	if (out.kind === 'jackpot') head = 'Jackpot: a live session.';
	else if (out.kind === 'genre') {
		head = NAMES[out.genre] + (out.three ? ', three in a row' : ' with a wild') + ': a ' + GENRES[out.genre] + ' song.';
	} else if (out.zero) head = 'Qrious Zero sighted. The Department is curious about you. A wildcard song.';
	else head = 'A wildcard: a song from any card.';
	return song ? head + ' ' + song.title + ', by ' + song.artist + '.' : head;
}

/* ---------------------------------------------------------------- credits, on this device */
// 200 to start and 200 the most held (Clive, 7 Dec 2026: "increase credits to 200"; brief 07b). It was 10 and 30.
var START = 200, DAILY = 5, CAP = 200, KEY = 'rtm.machine';

function creditDay(now) {
	// The day turns at 06:00 UK time: take six hours off, then read the date in London.
	var d = new Date((now || Date.now()) - 6 * 3600 * 1000);
	try {
		return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
	} catch (e) {
		return d.toISOString().slice(0, 10);
	}
}
function daysBetween(a, b) {
	var n = Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
	return isFinite(n) ? n : 0;
}
function clampCredits(n) { n = Math.floor(Number(n)); return isFinite(n) ? Math.max(0, Math.min(CAP, n)) : START; }

var state = null;
try { state = JSON.parse(window.localStorage.getItem(KEY)); } catch (e) { state = null; }
var dawnGift = 0;
if (!state || typeof state !== 'object' || typeof state.credits !== 'number') {
	state = { credits: START, day: creditDay(), last: null };
} else {
	state.credits = clampCredits(state.credits);
	dawnGift = topUp();
}
// A device that played before the raise is brought up to 200 once, then runs down as usual.
if (state.raised !== START) {
	state.credits = Math.max(state.credits, START); state.raised = START; dawnGift = 0;
	try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage off: credits last for this visit */ }
}
function save() { try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage off: credits last for this visit */ } }

// 5 for each 06:00 UK that has passed since the last visit, up to 200 held. Returns what was added.
function topUp() {
	var today = creditDay();
	if (!state.day) { state.day = today; return 0; }
	if (state.day === today) return 0;
	var n = daysBetween(state.day, today);
	state.day = today;
	if (n <= 0) return 0;
	var before = state.credits;
	state.credits = clampCredits(before + DAILY * n);
	return state.credits - before;
}

function setCredits(n, why) {
	var before = state.credits;
	state.credits = clampCredits(n);
	save();
	drawCredits();
	emit('qf:credits', { credits: state.credits, change: state.credits - before, why: why });
}

/* ---------------------------------------------------------------- the page's parts */
var cabinet = $('machine'), door = $('door'), reelsBox = $('reels'), result = $('result');
var winline = $('winline'), rest = $('rest'), spinKey = $('spin'), nudgeKey = $('nudge');
var holdKeys = [$('hold-1'), $('hold-2'), $('hold-3')];
var lever = $('lever'), creditsEl = $('credits');
if (!cabinet || !reelsBox || !spinKey) return;

/* ---------------------------------------------------------------- the credits counter */
var odo = null;
function buildCounter() {
	creditsEl.textContent = '';
	var sr = document.createElement('span');
	sr.className = 'sr';
	creditsEl.appendChild(sr);
	odo = document.createElement('span');
	odo.className = 'odo';
	odo.setAttribute('aria-hidden', 'true');
	for (var c = 0; c < 3; c++) {
		var col = document.createElement('span');
		col.className = 'col';
		var inner = document.createElement('span');
		inner.className = 'digits';
		for (var d = 0; d < 10; d++) { var s = document.createElement('span'); s.textContent = String(d); inner.appendChild(s); }
		col.appendChild(inner);
		odo.appendChild(col);
	}
	creditsEl.appendChild(odo);
}
function drawCredits() {
	if (!odo) return;
	var n = on('credits') ? state.credits : CAP;
	creditsEl.firstChild.textContent = String(n);
	var digits = odo.querySelectorAll('.digits');
	var hundreds = Math.floor(n / 100) % 10, tens = Math.floor(n / 10) % 10, ones = n % 10;
	odo.classList.toggle('still', !on('counter_roll') || reduced());
	digits[0].style.transform = 'translateY(' + (-hundreds * 10) + '%)';
	digits[1].style.transform = 'translateY(' + (-tens * 10) + '%)';
	digits[2].style.transform = 'translateY(' + (-ones * 10) + '%)';
	var resting = on('credits') && state.credits < 1;
	spinKey.classList.toggle('resting', resting);
	if (resting) spinKey.setAttribute('aria-describedby', 'rest-words');
	else { spinKey.removeAttribute('aria-describedby'); if (rest) rest.hidden = true; }
}

/* ---------------------------------------------------------------- the reels */
// view[i] = [above, on the line, below] for reel i
var view = [['lovers', 'sun', 'strength'], ['wild', 'star', 'lovers'], ['strength', 'moon', 'sun']];
var reels = Array.prototype.slice.call(reelsBox.querySelectorAll('.reel'));

function cell(face, mid) {
	var c = document.createElement('div');
	c.className = 'cell' + (mid ? ' mid' : '');
	c.innerHTML = '<svg class="ic sym c-' + face + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#s-' + face + '"/></svg>';
	return c;
}
function strip(faces) {
	var s = document.createElement('div');
	s.className = 'strip';
	faces.forEach(function (f) { s.appendChild(cell(f, false)); });
	return s;
}
function rest3(i, settle) {
	var s = strip(view[i]);
	reels[i].textContent = '';
	reels[i].appendChild(s);
	var mid = s.children[1];
	if (settle) requestAnimationFrame(function () { requestAnimationFrame(function () { mid.classList.add('mid'); }); });
	else mid.classList.add('mid');
}
function describe() {
	reelsBox.setAttribute('aria-label', 'Three reels showing ' + NAMES[view[0][1]] + ', ' + NAMES[view[1][1]] + ' and ' + NAMES[view[2][1]]);
}
function ty(pct) { return 'translateY(' + pct + '%)'; }

// One reel turns from what it shows now to the three faces it must show, symbols travelling downwards.
function turn(i, target, ms) {
	var reel = reels[i];
	if (reduced()) {
		return fade(reel, ms * 0.25).then(function () { view[i] = target; rest3(i, false); return unfade(reel); });
	}
	var fill = Math.max(4, Math.round(8.8 * ms / 1000) - 3);
	var faces = target.slice();
	for (var k = 0; k < fill; k++) faces.push(pick(FILLER));
	faces = faces.concat(view[i]);
	var n = faces.length;
	var s = strip(faces);
	reel.textContent = '';
	reel.appendChild(s);
	var from = -(n - 3) / n * 100, over = 0.16 / n * 100;
	s.style.transform = ty(from);
	var anim = s.animate([
		{ transform: ty(from), filter: 'blur(0px)', opacity: 1, easing: 'cubic-bezier(.55,.085,.68,.53)' },
		{ transform: ty(from * 0.864), filter: 'blur(3.5px)', opacity: 0.6, offset: 0.2, easing: 'linear' },
		{ transform: ty(from * 0.116), filter: 'blur(3.5px)', opacity: 0.6, offset: 0.75, easing: 'cubic-bezier(.25,.46,.45,.94)' },
		{ transform: ty(over), filter: 'blur(0px)', opacity: 1, offset: 0.92, easing: 'ease-in-out' },
		{ transform: ty(0), filter: 'blur(0px)', opacity: 1 }
	], { duration: ms, fill: 'forwards' });
	return anim.finished.then(function () {
		anim.cancel();
		view[i] = target;
		rest3(i, true);
	});
}
function fade(el, ms) {
	el.style.transition = 'opacity ' + Math.max(300, ms) + 'ms ease';
	el.style.opacity = '0';
	return wait(Math.max(300, ms));
}
function unfade(el) {
	el.style.opacity = '1';
	return wait(300).then(function () { el.style.transition = ''; });
}

// A nudge: the reel drops one place, so the symbol above lands on the line.
function drop(i) {
	var reel = reels[i];
	var target = [pick(FILLER), view[i][0], view[i][1]];
	if (reduced()) {
		return fade(reel, 300).then(function () { view[i] = target; rest3(i, false); return unfade(reel); });
	}
	var s = strip([target[0]].concat(view[i]));
	reel.textContent = '';
	reel.appendChild(s);
	var anim = s.animate([
		{ transform: ty(-25), easing: 'cubic-bezier(.3,.1,.3,1)' },
		{ transform: ty(1.2), offset: 0.8, easing: 'ease-in-out' },
		{ transform: ty(0) }
	], { duration: 520, fill: 'forwards' });
	return anim.finished.then(function () { anim.cancel(); view[i] = target; rest3(i, true); });
}

/* ---------------------------------------------------------------- saying it */
function say(text, extra) {
	result.textContent = '';
	var shown = document.createElement('span');
	shown.textContent = text;
	result.appendChild(shown);
	if (extra) {
		var sr = document.createElement('span');
		sr.className = 'sr';
		sr.textContent = ' ' + extra;
		result.appendChild(sr);
	}
}
function showWin(text) {
	if (!winline || !on('phone_winline')) return;
	winline.textContent = text;
	winline.classList.add('show');
}
function hideWin() { if (winline) winline.classList.remove('show'); }
function creditWords() {
	if (!on('credits')) return '';
	var n = state.credits;
	if (n < 1) return 'That was your last credit for today. The machine rests until 06:00 UK time.';
	return n === 1 ? '1 credit left.' : n + ' credits left.';
}
function setLast(out, song) {
	var face = out.kind === 'jackpot' ? 'gold' : out.kind === 'genre' ? out.genre : 'wild';
	var label = out.kind === 'jackpot' ? 'the jackpot' : out.kind === 'genre' ? NAMES[out.genre] : 'a wildcard';
	var l = { face: face, label: label, title: song ? song.title : '', artist: song ? song.artist : '', id: song ? song.id : '', kind: out.kind };
	// Leg 7: "Last dealt" changes only when the card is dealt (after its song), not while the song is still to play.
	// Without the player or the card, nothing will be dealt, so it changes at once as before.
	if (song && on('card') && window.QF && QF.player) { pendingLast = l; return; }
	state.last = l;
	save();
	drawLast();
}
var pendingLast = null;
document.addEventListener('qf:card', function (e) {
	var d = e.detail || {};
	if (!pendingLast || d.again || d.gift || !d.song || d.song.id !== pendingLast.id) return;
	state.last = pendingLast;
	pendingLast = null;
	save();
	drawLast();
});
// The last card peeks at the foot of the machine. When its song is in the library, a tap opens the card again (player.js).
function lastSong() {
	var l = state.last, list = window.QF_LIBRARY || [];
	if (!l || !l.id) return null;
	for (var i = 0; i < list.length; i++) if (list[i].id === l.id) return list[i];
	return null;
}
function drawLast() {
	var l = state.last, line = $('lastline'), card = $('lastcard');
	if (!l || !line) return;
	var again = !!lastSong() && on('card');
	line.textContent = 'Last dealt: ' + l.label + (l.title ? '. ' + l.title + ', by ' + l.artist + '.' : '.') + (again ? ' Tap the card to see it again.' : '');
	var use = card && card.querySelector('use');
	if (use && /^[a-z]+$/.test(l.face)) use.setAttribute('href', '#s-' + l.face);
	if (card) {
		card.disabled = !again;
		card.className = 'lastcard f-' + l.face;
		card.setAttribute('aria-label', again ? 'See your last card again: ' + l.label + ', ' + l.title + '.' : 'No card to see yet.');
	}
}

/* ---------------------------------------------------------------- holds and the nudge */
var lit = null, held = [false, false, false], nudgeReel = -1, busy = false;
// While a song is on the screen or its card is out, the reels wait (player.js says when). Never a lost credit.
var paused = false;
function pause(flag) { paused = !!flag; cabinet.classList.toggle('paused', paused); }

function unlight() {
	lit = null;
	held = [false, false, false];
	holdKeys.forEach(function (k, i) {
		if (!k) return;
		k.disabled = true;
		k.classList.remove('lit', 'held');
		k.removeAttribute('aria-pressed');
		reels[i].classList.remove('held');
	});
	if (nudgeKey) { nudgeKey.disabled = true; nudgeKey.classList.remove('lit'); nudgeKey.removeAttribute('aria-label'); }
	reels.forEach(function (r) { r.classList.remove('nudge-me'); });
	nudgeReel = -1;
}

// About one spin in four, one small gift lights. Never when the credits are out (nothing pushes).
function maybeLight(out) {
	if (rand() >= ODDS.lit) return '';
	var odd = oddReel(out.faces);
	// The nudge lights only when it would change something: the symbol above differs from the one on the line.
	if (on('nudge') && nudgeKey && out.kind === 'wildcard' && !out.zero && view[odd][0] !== view[odd][1]) {
		nudgeReel = odd;
		lit = 'nudge';
		nudgeKey.disabled = false;
		nudgeKey.classList.add('lit');
		nudgeKey.setAttribute('aria-label', 'Nudge reel ' + (nudgeReel + 1) + ': drops ' + NAMES[view[nudgeReel][0]] + ' onto the line. Free.');
		reels[nudgeReel].classList.add('nudge-me');
		return 'A nudge is lit: it is free, and drops ' + NAMES[view[nudgeReel][0]] + ' onto reel ' + (nudgeReel + 1) + '.';
	}
	if (on('holds') && out.kind !== 'jackpot' && !out.zero && (!on('credits') || state.credits >= 1)) {
		lit = 'holds';
		holdKeys.forEach(function (k) { if (!k) return; k.disabled = false; k.classList.add('lit'); k.setAttribute('aria-pressed', 'false'); });
		return 'The holds are lit: hold up to two reels for your next spin.';
	}
	return '';
}
function agree(a, b) { return a === b || a === 'wild' || b === 'wild'; }
function oddReel(f) {
	for (var i = 2; i >= 0; i--) {
		var o = [0, 1, 2].filter(function (j) { return j !== i; });
		if (agree(f[o[0]], f[o[1]])) return i;
	}
	return 2;
}
function toggleHold(i) {
	if (lit !== 'holds' || busy) return;
	var count = held.filter(Boolean).length;
	if (!held[i] && count >= 2) { say('Two reels are held. At least one must turn.'); return; }
	held[i] = !held[i];
	holdKeys[i].classList.toggle('held', held[i]);
	holdKeys[i].setAttribute('aria-pressed', held[i] ? 'true' : 'false');
	reels[i].classList.toggle('held', held[i]);
}

function nudge() {
	if (lit !== 'nudge' || busy || nudgeReel < 0) return;
	if (paused && document.querySelector('.cabinet.staged')) return; // the song already has the screen
	var i = nudgeReel;
	busy = true;
	unlight();
	hideWin();
	drop(i).then(function () {
		var out = judge(view.map(function (v) { return v[1]; }));
		var song = QF.pickSong(out);
		busy = false;
		describe();
		var text = 'Nudged. ' + winWords(out, song);
		say(text, creditWords());
		showWin(winWords(out, song));
		setLast(out, song);
		spinKey.focus();
		emit('qf:win', { out: out, song: song, nudged: true });
	});
}

/* ---------------------------------------------------------------- a spin */
var DURATIONS = [1050, 1500, 1950];

function spin(opts) {
	opts = opts || {};
	if (busy || !doorOpen()) return false;
	var free = !!opts.free;
	if (paused) {
		// SPIN while a song has the screen brings the reels back (Clive, 7 Dec 2026; brief 07b). A card that is out
		// keeps its own keys. Nothing is taken away when the credits are out: the song stays.
		var P = QF.player, ph = P && P.phase ? P.phase() : '';
		if (!P || !P.leave || (ph !== 'waiting' && ph !== 'curtains' && ph !== 'playing')) { say('Your card is out. Keep it, or spin again from the card.'); return false; }
		if (P.noteUp && P.noteUp()) free = true; // the note on the curtains offers a free spin: SPIN is that spin
		if (!free && on('credits') && state.credits < 1) { say('Your song has the screen and the credits are out. The machine rests after this song.'); return false; }
		P.leave();
		spinKey.focus();
	}
	if (!free && on('credits')) {
		if (state.credits < 1) { showRest(); return false; }
		setCredits(state.credits - 1, 'spin');
	}
	busy = true;
	cabinet.classList.add('spinning');
	if (rest) rest.hidden = true;
	hideWin();
	pullLook();
	var holding = lit === 'holds' && held.some(Boolean) ? view.map(function (v, i) { return held[i] ? v[1] : null; }) : null;
	var keep = held.slice();
	unlight();
	if (holding) keep.forEach(function (h, i) { if (h) reels[i].classList.add('held'); });
	// The free jackpot spin of a full set of five (leg 6, crowd.js): a gift said out loud first, never a tease.
	// Leg 8: a sealed spin from a friend, or the Daily Draw's free spin, lands on its card (a gift, said out loud first).
	var out = opts.jackpot ? judge(['gold', 'gold', 'gold']) : GENRES[opts.genre] ? judge([opts.genre, opts.genre, opts.genre]) : choose(holding);
	var song = QF.pickSong(out);
	reelsBox.setAttribute('aria-label', 'Three reels turning');
	say('The reels are turning.');
	emit('qf:spin', { held: keep, free: free });

	var jobs = [0, 1, 2].map(function (i) {
		if (holding && holding[i]) return Promise.resolve();
		var target = [pick(FILLER), out.faces[i], pick(FILLER)];
		var ms = reduced() ? 300 + i * 350 : DURATIONS[i];
		var go = reduced() ? wait(i * 350).then(function () { return turn(i, target, 300); }) : turn(i, target, ms);
		return go.then(function () { emit('qf:land', { reel: i, face: out.faces[i] }); });
	});
	Promise.all(jobs).then(function () {
		reels.forEach(function (r) { r.classList.remove('held'); });
		cabinet.classList.remove('spinning');
		describe();
		setLast(out, song);
		var words = winWords(out, song);
		var gift = maybeLight(out);
		busy = false;
		say(words, [creditWords(), gift].filter(Boolean).join(' '));
		showWin(words);
		emit('qf:win', { out: out, song: song, nudged: false });
	});
	return true;
}

/* ---------------------------------------------------------------- resting */
function showRest() {
	if (rest) rest.hidden = false;
	hideWin();
	say('The machine is resting. It wakes at 06:00 UK time with 5 fresh credits. Credits are free, and never sold.');
	emit('qf:rest', {});
}
if ($('rest-close')) $('rest-close').addEventListener('click', function () { rest.hidden = true; spinKey.focus(); });

// If the page stays open past 06:00 UK, the machine wakes by itself.
function dawnCheck() {
	var add = topUp();
	if (add > 0) {
		save();
		drawCredits();
		emit('qf:credits', { credits: state.credits, change: add, why: 'dawn' });
		if (!busy) say('Good morning. The Department added ' + add + ' credits at dawn.');
	}
}
setInterval(dawnCheck, 60000);
document.addEventListener('visibilitychange', function () { if (!document.hidden) dawnCheck(); });

/* ---------------------------------------------------------------- the lever */
var PULL = 0.62; // how far down (of the full pull) counts as a pull
function setPull(p) { if (lever) lever.style.setProperty('--pull', String(Math.max(0, Math.min(1, p)))); }
function springBack() {
	if (!lever) return;
	lever.classList.add('spring');
	setPull(0);
	setTimeout(function () { lever.classList.remove('spring'); }, 520);
}
function pullLook() {
	// Skipped when the hand on the lever already pulled it (it is springing back).
	if (!lever || lever.classList.contains('spring') || lever.classList.contains('held-down')) return;
	lever.classList.add('spring');
	setPull(1);
	setTimeout(springBack, 320);
}
if (lever && on('lever')) {
	var drag = null;
	lever.addEventListener('pointerdown', function (e) {
		if (busy || !doorOpen()) return;
		e.preventDefault();
		lever.setPointerCapture(e.pointerId);
		lever.classList.remove('spring');
		lever.classList.add('held-down');
		drag = { y: e.clientY, p: 0, id: e.pointerId, travel: lever.clientHeight * 0.56 || 130 };
	});
	lever.addEventListener('pointermove', function (e) {
		if (!drag || e.pointerId !== drag.id) return;
		drag.p = Math.max(0, Math.min(1, (e.clientY - drag.y) / drag.travel));
		setPull(drag.p);
	});
	function letGo(e) {
		if (!drag || e.pointerId !== drag.id) return;
		var p = drag.p;
		drag = null;
		lever.classList.remove('held-down');
		if (e.type === 'pointerup' && p >= PULL) { springBack(); spin(); }
		else if (e.type === 'pointerup' && p < 0.04) { spin(); } // a tap pulls it all the way
		else springBack();
	}
	lever.addEventListener('pointerup', letGo);
	lever.addEventListener('pointercancel', letGo);
} else if (lever) {
	lever.hidden = true;
}

/* ---------------------------------------------------------------- the keys */
spinKey.addEventListener('click', function () { spin(); });
holdKeys.forEach(function (k, i) { if (k) k.addEventListener('click', function () { toggleHold(i); }); });
if (nudgeKey) nudgeKey.addEventListener('click', nudge);

// Space or Enter spins, but only when nothing else has the focus, so it never fights a key you are on.
document.addEventListener('keydown', function (e) {
	if (!on('keyboard')) return;
	if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'Spacebar') return;
	if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
	var t = e.target;
	if (t && t !== document.body && t !== document.documentElement && t !== cabinet && t.closest && t.closest('a,button,input,textarea,select,summary,[contenteditable],[tabindex]')) return;
	if (!doorOpen() || document.querySelector('.panel:target, .set:target, .chart:target') || document.querySelector('.deal:not([hidden])')) return;
	e.preventDefault();
	spin();
});

/* ---------------------------------------------------------------- the 18+ door */
function doorOpen() { return root.classList.contains('door-open'); }
function openDoor() {
	try { window.localStorage.setItem('rtm.door', 'yes'); } catch (e) { /* remembered for this visit only */ }
	root.classList.add('door-open');
	cabinet.inert = false;
	cabinet.removeAttribute('aria-hidden');
	spinKey.focus();
	say(greeting());
	emit('qf:door', {});
}
function greeting() {
	if (on('credits') && state.credits < 1) return 'Welcome. The machine is resting until 06:00 UK time.';
	var how = lever && lever.offsetParent !== null ? 'Pull the lever or press Spin.' : 'Press Spin.';
	// Leg 8: the machine remembers you (on this device only), and the night shift says so.
	var hi = state.last && state.last.label ? 'Welcome back. Last time it dealt you ' + state.last.label + '. ' : 'Welcome. ';
	if (new Date().getHours() < 6) hi += 'Night shift: the Department is on duty, quietly. ';
	return hi + (on('credits') ? 'You have ' + state.credits + ' credits. ' : '') + how + ' Every pull wins a song.';
}
if (door) {
	var yes = $('door-yes'), no = $('door-no'), doorLine = $('door-line');
	if (yes) yes.addEventListener('click', openDoor);
	if (no) no.addEventListener('click', function () {
		if (doorLine) doorLine.textContent = 'Then this machine is not for you yet. Thank you for being honest. It will be here when you are 18.';
	});
	if (!doorOpen()) {
		cabinet.inert = true;
		cabinet.setAttribute('aria-hidden', 'true');
		if (yes) setTimeout(function () { yes.focus(); }, 60);
	}
}

/* ---------------------------------------------------------------- switch it on */
window.QF = window.QF || {};
QF.pickSong = pickSong;
QF.machine = {
	spin: spin, judge: judge, draw: choose, odds: ODDS, pause: pause, say: say,
	tilt: function (list) { tilt = Array.isArray(list) ? list.filter(function (g) { return GENRES[g]; }) : null; },
	dim: function () { if (lit === 'nudge') unlight(); }, // the song took the screen: a lit nudge goes out (the holds stay lit for the next spin)
	isBusy: function () { return busy; },
	isPaused: function () { return paused; },
	view: function () { return view.map(function (v) { return v.slice(); }); },
	last: function () { return state.last ? { kind: state.last.kind || 'genre', song: lastSong() } : null; },
	canSpin: function () { return !on('credits') || state.credits >= 1; },
	creditWords: creditWords
};
QF.credits = {
	get: function () { return state.credits; },
	add: function (n, why) { setCredits(state.credits + Math.max(0, Math.floor(n) || 0), why || 'gift'); return state.credits; },
	cap: CAP
};

reels.forEach(function (r, i) { rest3(i, false); });
describe();
buildCounter();
drawCredits();
drawLast();
save();
spinKey.disabled = false;
cabinet.classList.add('ready');
if (doorOpen()) {
	if (dawnGift > 0) say('Good morning. The Department added ' + dawnGift + ' credits at dawn.', creditWords());
	else say(greeting());
	if (on('credits') && state.credits < 1) showRest();
}
})();
