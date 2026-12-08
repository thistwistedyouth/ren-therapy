/* Qrious Fruity: coming back (leg 8, brief 08; PLAN sections 19 and 20; the why of each choice is in the brief).
   The Daily Draw, a sealed spin from a friend (Department notes only, notes.js), spin for someone, a ticket for
   every win (rtm.deck), my song is in the machine, the winter cabinet, the night shift, add to home screen.
   The deck and the sealed spin's panel are deck.js, fetched only when one of them is opened. */
(function () {
'use strict';
var S = window.QF_SWITCHES || {};
function on(k) { return S[k] !== false; }
function $(id) { return document.getElementById(id); }
var QF = window.QF, root = document.documentElement;
if (!QF || !QF.machine || !QF.player) return;
var NAMES = { sun: 'The Sun', star: 'The Star', moon: 'The Moon', lovers: 'The Lovers', strength: 'Strength' };
var CARDS = ['sun', 'star', 'moon', 'lovers', 'strength'];
function load(k, d) { try { var v = JSON.parse(window.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function keep(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* this visit only */ } }
function drop(k) { try { window.localStorage.removeItem(k); } catch (e) { /* nothing kept */ } }
function london(d) {
	try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date()); }
	catch (e) { return (d || new Date()).toISOString().slice(0, 10); }
}
function findSong(id, ref) {
	var l = window.QF_LIBRARY || [];
	for (var i = 0; i < l.length; i++) if ((id && l[i].id === id) || (ref && l[i].ref === ref)) return l[i];
	return null;
}

/* -- the season and the hour */
var now = new Date(), winter = on('winter') && (now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6));
root.classList.toggle('winter', winter);
function hour() { root.classList.toggle('nightshift', on('night_shift') && new Date().getHours() < 6); }
hour();
setInterval(hour, 60000);

/* -- the Daily Draw */
var today = london();
function drawCard(day) {
	if (day.slice(5) === '12-21') return 'sun'; // the solstice: the light comes back
	var h = 7;
	for (var i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) % 1000003;
	return CARDS[h % 5];
}
var draw = drawCard(today);
// rtm.draw: { s: the day its notice was shown, t: the day its free spin was taken }. Offered once a day, never again.
var drawn = load('rtm.draw', {});
if (!drawn || typeof drawn !== 'object') drawn = {};
function drawWaiting() { return on('daily_draw') && drawn.t !== today; }
var tile = $('odds-2');
if (tile && on('daily_draw')) { tile.textContent = NAMES[draw].toUpperCase(); tile.className = 'v v-silver'; }
function takeDraw() {
	if (!drawWaiting()) return false;
	if (QF.machine.spin({ free: true, genre: draw })) { drawn.t = today; keep('rtm.draw', drawn); QF.machine.say('The Daily Draw: a free spin on ' + NAMES[draw] + '.'); return true; }
	return false;
}

/* -- a sealed spin from a friend */
var sealed = null, params = null;
try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }
var sp = params && /^(sun|star|moon|lovers|strength)\.(\d{1,2})$/.exec(params.get('spin') || '');
if (sp && on('sealed_spin')) {
	sealed = { g: sp[1], n: Number(sp[2]) };
	// A typed note travels only while the typed path is switched on, and is read by the gate again here.
	var t = params.get('t');
	if (t && on('spin_note_typed') && window.QFGate && QFGate.check(t) === 'clear' && !QFGate.rude(t)) sealed.t = t.slice(0, 80);
	keep('rtm.sealed', sealed);
} else sealed = load('rtm.sealed', null);
if (sealed && !NAMES[sealed.g]) sealed = null;
function noteFor(s) {
	if (s.t) return s.t;
	var list = window.QF_NOTES || [];
	return list[s.n] || list[0] || '';
}
function openSealed() {
	if (!sealed) return false;
	if (QF.machine.spin({ free: true, genre: sealed.g })) { sealed = null; drop('rtm.sealed'); return true; }
	return false;
}

/* -- the notice in the screen */
var box = $('notice'), head = $('notice-h'), words = $('notice-words'), keys = $('notice-keys'), stampEl = $('notice-stamp');
function shut() { if (box) box.hidden = true; var k = $('spin'); if (k) k.focus(); }
function notice(title, text, buttons, stamp) {
	if (!box) return;
	head.textContent = title;
	words.textContent = text;
	keys.textContent = '';
	buttons.concat([['Later', shut]]).forEach(function (b) {
		var k = document.createElement('button');
		k.type = 'button';
		k.textContent = b[0];
		k.addEventListener('click', function () { if (!b[2] && b[1] !== shut) shut(); b[1](words); }); // b[2]: stay open
		keys.appendChild(k);
	});
	if (stampEl) { stampEl.hidden = !stamp; stampEl.textContent = stamp || ''; }
	box.hidden = false;
	box.classList.remove('in');
	setTimeout(function () { box.classList.add('in'); }, 40);
	head.tabIndex = -1;
	head.focus({ preventScroll: true });
}
document.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'Esc') && box && !box.hidden && box.contains(document.activeElement)) { e.preventDefault(); shut(); } });
function free() {
	return root.classList.contains('door-open') && !QF.machine.isBusy() && !QF.machine.isPaused() && box && box.hidden &&
		$('deal').hidden && $('rest').hidden && !document.querySelector('.panel:target');
}

/* -- my song is in the machine */
var mine = load('rtm.mine', []);
if (!Array.isArray(mine)) mine = [];
document.addEventListener('qf:approved', function (e) {
	((e.detail || {}).refs || []).forEach(function (r) { if (/^QF-\d+$/.test(r) && mine.indexOf(r) < 0) mine.push(r); });
	keep('rtm.mine', mine.slice(-10));
	setTimeout(offer, 600);
});
function mySong() {
	for (var i = 0; i < mine.length; i++) { var s = findSong('', mine[i]); if (s) return s; }
	return null;
}

/* -- one notice at a time, only when the machine is free */
function offer() {
	if (!free()) return;
	var song = mySong();
	if (song) {
		mine = mine.filter(function (r) { return r !== song.ref; });
		keep('rtm.mine', mine);
		notice('YOUR SONG IS IN THE MACHINE', song.ref + ': ' + song.title + ', by ' + song.artist + ', is filed under ' + NAMES[song.genre] + '. Any pull on that card can win it now.', [
			['Show it off', function (n) { if (QF.crowd) QF.crowd.share(song, n); }, true],
			['See its card', function () { QF.player.deal(song, 'genre', { again: true }); }]
		], 'FILED: IN THE MACHINE');
		return;
	}
	if (sealed) {
		notice('A SEALED SPIN FOR YOU', 'Someone sent you a spin on ' + NAMES[sealed.g] + '. ' + (sealed.t ? 'Their note' : 'The Department\'s note') + ': "' + noteFor(sealed) + '" One free pull, and it lands on ' + NAMES[sealed.g] + '.', [
			['Open it: a free pull', openSealed]
		]);
		return;
	}
	if (drawn.s !== today && drawWaiting() && QF.machine.canSpin()) {
		drawn.s = today;
		keep('rtm.draw', drawn);
		notice('THE DEPARTMENT\'S DAILY DRAW', 'Today\'s card, the same for everyone: ' + NAMES[draw] + '. One free spin on it is yours today, now or later from your deck.', [
			['Take the free spin', takeDraw]
		]);
	}
}
function opened() { setTimeout(offer, 1400); }
if (root.classList.contains('door-open')) opened(); else document.addEventListener('qf:door', opened, { once: true });
document.addEventListener('qf:feed', function () { setTimeout(offer, 300); });
document.addEventListener('qf:spin', function () { if (box) box.hidden = true; });

/* -- spin for someone */
var FOR = [
	{ k: 'ME', tilt: null, say: 'Spinning for you, every card as usual.', share: '' },
	{ k: 'A HARD DAY', tilt: ['star', 'strength', 'sun'], say: 'For a hard day: half the card wins come from The Star, Strength or The Sun.', share: 'Spun for a friend having a hard day.' },
	{ k: 'A PARTY', tilt: ['sun', 'lovers', 'strength'], say: 'For a party: half the card wins come from The Sun, The Lovers or Strength.', share: 'Spun for a party.' }
];
var forKey = $('for'), forAt = 0;
function drawFor() {
	var f = FOR[forAt];
	forKey.querySelector('b').textContent = f.k;
	forKey.setAttribute('aria-label', 'Spinning for: ' + f.k.toLowerCase() + '. Press to change.');
	QF.machine.tilt(f.tilt);
	QF.spinFor = f.share;
}
if (forKey && on('spin_for')) {
	forKey.hidden = false;
	forKey.addEventListener('click', function () { forAt = (forAt + 1) % FOR.length; drawFor(); QF.machine.say(FOR[forAt].say); });
	drawFor();
}

/* -- a ticket for every win, in the deck */
var deck = load('rtm.deck', []);
if (!Array.isArray(deck)) deck = [];
var deckKey = $('deckkey'), deckN = $('deck-n');
function drawDeck() { if (deckN) deckN.textContent = String(deck.length); if (deckKey) deckKey.setAttribute('aria-label', 'Your deck: ' + deck.length + ' tickets'); }
if (deckKey && on('deck')) { deckKey.hidden = false; drawDeck(); }
document.addEventListener('qf:card', function (e) {
	var d = e.detail || {}, song = d.song;
	if (!song || d.again) return;
	if (winter && song.genre === 'sun' && !d.gift) {
		var tarot = $('tarot'), tag = $('card-tag'), said = $('card-said');
		if (tarot) tarot.classList.add('solstice');
		if (tag) { tag.hidden = false; tag.textContent = 'A SOLSTICE CARD: THE LIGHT COMES BACK'; }
		if (said) said.textContent += ' A Solstice card: the light comes back.';
	}
	if (d.gift || !on('deck')) return;
	var n = (Number(load('rtm.deckn', 0)) || 0) + 1;
	keep('rtm.deckn', n);
	deck.unshift({ i: song.id, g: song.genre, k: d.kind === 'jackpot' ? 'jackpot' : 'genre', d: today, n: n });
	deck = deck.slice(0, 30);
	keep('rtm.deck', deck);
	drawDeck();
});

/* -- the deck and the sealed spin's panel: deck.js, on a press */
var later = null;
function loadDeck() {
	if (later) return later;
	later = new Promise(function (ok, no) {
		var s = document.createElement('script');
		s.src = 'deck.js?v=8';
		s.onload = function () { if (QF.deck) ok(QF.deck); else no(new Error('deck')); };
		s.onerror = function () { later = null; no(new Error('deck')); };
		document.head.appendChild(s);
	});
	return later;
}
function onHash() {
	var h = window.location.hash.slice(1);
	if (h !== 'deck' && h !== 'gift') return;
	loadDeck().then(function (D) { D.open(h); }).catch(function () {
		var st = $(h === 'deck' ? 'deck-status' : 'gift-status');
		if (st) st.textContent = 'The Department could not open this just now. Try again in a moment.';
	});
}
window.addEventListener('hashchange', onHash);
if (window.location.hash) onHash();
var giftKey = $('card-gift');
if (giftKey && on('sealed_spin')) {
	document.addEventListener('qf:card', function () { giftKey.hidden = false; });
	giftKey.addEventListener('click', function () {
		var s = QF.player.song();
		QF.giftCard = s && s.genre;
		var k = $('card-keep');
		if (k) k.click();
		var n = 0, w = setInterval(function () { if ($('deal').hidden || ++n > 40) { clearInterval(w); window.location.hash = 'gift'; } }, 100); // once the card has gone
	});
}

/* -- add the machine to the home screen */
var install = null, installKey = $('install');
window.addEventListener('beforeinstallprompt', function (e) {
	e.preventDefault();
	install = e;
	if (installKey) installKey.hidden = false;
});
if (installKey) installKey.addEventListener('click', function () {
	if (!install) return;
	install.prompt();
	install = null;
	installKey.hidden = true;
});

/* -- the plain panels: their heading takes the focus, Escape closes */
var PLAIN = ['how', 'privacy', 'help', 'terms'];
window.addEventListener('hashchange', function () {
	var h = window.location.hash.slice(1), p = PLAIN.indexOf(h) > -1 && document.querySelector('#' + h + ' h2');
	if (p) { p.tabIndex = -1; p.focus({ preventScroll: true }); }
});
document.addEventListener('keydown', function (e) {
	if ((e.key === 'Escape' || e.key === 'Esc') && PLAIN.indexOf(window.location.hash.slice(1)) > -1) { e.preventDefault(); window.location.hash = 'machine'; }
});

QF.back = { draw: function () { return draw; }, drawWaiting: drawWaiting, takeDraw: takeDraw, sealed: function () { return sealed; }, openSealed: openSealed, deck: function () { return deck; }, findSong: findSong, names: NAMES, today: today };
})();
