/* Qrious Fruity: the player and the card (leg 3, brief 03; docs/PLAN.md section 5).
   A win's song plays in the cabinet's own screen, in YouTube's own player in privacy mode (youtube-nocookie.com).
   It never plays by itself: the visitor presses YouTube's play. Nothing is ever laid over the player, and the
   song is never cut short except by the visitor's own Skip, which is one tap and free, or by the visitor's own
   SPIN, which takes the song away and turns the reels again (brief 07b).

   THE ORDER: the reels settle, the curtains come down over the screen with the song's name, "WARMING THE
   VALVES..." while YouTube's player loads behind them, then the curtains open. A Dark song asks first:
   "This one sits with something heavy. Play it, or spin again for free." When the song ends, or is skipped,
   the tarot card pops out and flips over (a fade under Less motion), and is read out to screen readers.
   After a Dark song the Samaritans line sits under the card. The last card peeks at the foot of the machine
   and opens again with a tap.

   THE PLAYER TALKS TO THE PAGE by messages (the same ones YouTube's own iframe_api script sends), so no
   script is fetched from youtube.com: everything YouTube comes from youtube-nocookie.com.

   For later legs, events on document (detail in brackets):
     qf:song   the player changed (song, state: 'ready', 'playing', 'paused', 'ended', 'skipped', 'failed')
               leg 4: the neon breathes to song.bpm while state is 'playing'
     qf:card   a card popped out (song, kind, again: true when reopened from the foot)
   Leg 4 (life.js) draws the card's words in neon on qf:card, and closeCard() asks QF.life.dust(tarot) for the dust exit.
   Leg 6 (crowd.js) wires the reactions, Like and Share on the card, and reads the player's own clock:
     QF.player.song(), .phase(), .time() (seconds into the song, -1 when not known), .deal(song, kind, { gift })
   The time comes from the player's own messages (infoDelivery currentTime), never from a script of YouTube's. */
(function () {
'use strict';

var S = window.QF_SWITCHES || {};
function on(name) { return S[name] !== false; }
function $(id) { return document.getElementById(id); }
function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
function emit(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); }
var QF = window.QF;
if (!QF || !QF.machine) return;

var HOST = 'https://www.youtube-nocookie.com';
var CARDS = {
	sun: { name: 'The Sun', num: 'XIX', mood: 'happy' },
	star: { name: 'The Star', num: 'XVII', mood: 'truth' },
	moon: { name: 'The Moon', num: 'XVIII', mood: 'dark' },
	lovers: { name: 'The Lovers', num: 'VI', mood: 'love' },
	strength: { name: 'Strength', num: 'VIII', mood: 'fight' }
};
var DARK_WORDS = 'This one sits with something heavy. Play it, or spin again for free.';
var HELP_WORDS = 'If this stirred something, Samaritans are there day or night on 116 123 (UK). This machine is not a support service.';
var TILT = 'rotate(-1.5deg)'; // the card sits a little crooked, as in the mock (style.css .tarot)

var cabinet = $('machine'), reels = $('reels'), winline = $('winline'), rest = $('rest'), spinKey = $('spin'), nudgeKey = $('nudge');
var stage = $('stage'), tv = $('tv'), curtains = $('curtains');
var cMood = $('c-mood'), cSong = $('c-song'), cWait = $('c-wait'), cNote = $('c-note'), cNoteWords = $('c-note-words'), cOpen = $('c-open'), cRespin = $('c-respin');
var songbar = $('songbar'), songname = $('songname'), playit = $('playit'), skipKey = $('skip');
var deal = $('deal'), dealbox = $('dealbox'), tarot = $('tarot'), flip = $('flip'), lastKey = $('lastcard');
var againKey = $('card-again'), keepKey = $('card-keep'), help = $('card-help'), tag = $('card-tag');
if (!cabinet || !stage || !tv || !deal) return;

// A quiet voice for the player, so the win words stay on the machine's own line.
var voice = document.createElement('p');
voice.className = 'sr';
voice.setAttribute('role', 'status');
voice.setAttribute('aria-live', 'polite');
cabinet.appendChild(voice);
function speak(text) { voice.textContent = ''; setTimeout(function () { voice.textContent = text; }, 60); }

function credit(song) { return song.title + ', by ' + song.artist; }
function moodLine(song, kind) {
	if (kind === 'jackpot') return 'JACKPOT: A LIVE SESSION';
	var c = CARDS[song.genre] || CARDS.sun;
	return c.name.toUpperCase() + '. A ' + c.mood.toUpperCase() + ' SONG.';
}

/* ---------------------------------------------------------------- what is happening now */
// now = { song, kind, phase: 'waiting' | 'curtains' | 'playing' | 'card', failed }
var now = null, timer = 0, loadTimer = 0, listenTimer = 0, frame = null, heard = false, opened = false, playing = false;
// The player's own clock: { at: seconds, when: Date.now() } from its last message (leg 6, hot moments).
var clock = null;
function songTime() {
	if (!clock || !now || now.phase !== 'playing') return -1;
	return clock.at + (playing ? (Date.now() - clock.when) / 1000 : 0);
}

function clearTimers() { clearTimeout(timer); clearTimeout(loadTimer); clearInterval(listenTimer); }

// Take the player away entirely, so the song stops and nothing is left behind.
function tearDown() {
	clearTimers();
	if (frame) { try { frame.src = 'about:blank'; } catch (e) { /* already gone */ } frame.remove(); }
	frame = null; heard = false; opened = false; playing = false; clock = null;
	tv.textContent = '';
	stage.hidden = true;
	curtains.hidden = false;
	curtains.className = 'curtains';
	cabinet.classList.remove('staged', 'songon');
	songbar.hidden = true; playit.hidden = true; skipKey.hidden = true;
	reels.removeAttribute('aria-hidden');
}

/* ---------------------------------------------------------------- a win */
document.addEventListener('qf:win', function (e) {
	var d = e.detail || {};
	if (!d.song) return;
	if (now && now.phase === 'card') return; // never happens: the reels wait while a card is out
	tearDown();
	now = { song: d.song, kind: d.out ? d.out.kind : 'genre', phase: 'waiting', failed: false };
	QF.machine.pause(true);
	cabinet.classList.add('songon');
	songbar.hidden = false;
	songname.textContent = credit(d.song);
	// After a wildcard the NUDGE may be lit (free): the song waits for "Play it", so the gift is not snatched away.
	if (nudgeKey && !nudgeKey.disabled && nudgeKey.classList.contains('lit')) {
		playit.hidden = false;
		return;
	}
	if (!on('player')) { timer = setTimeout(finish, reduced() ? 900 : 1500); return; }
	timer = setTimeout(openStage, reduced() ? 900 : 1500);
});
// A free respin or any other spin clears whatever was on the screen.
document.addEventListener('qf:spin', function () { if (now && now.phase !== 'card') { tearDown(); now = null; } });

playit.addEventListener('click', function () {
	if (!now || now.phase !== 'waiting') return;
	if (!on('player')) { finish(); return; }
	openStage();
});

/* ---------------------------------------------------------------- the curtains */
function openStage() {
	clearTimeout(timer);
	if (!now) return;
	QF.machine.dim();
	now.phase = 'curtains';
	cabinet.classList.add('staged');
	if (winline) winline.classList.remove('show');
	if (rest) rest.hidden = true;
	reels.setAttribute('aria-hidden', 'true');
	cMood.textContent = moodLine(now.song, now.kind);
	cSong.textContent = credit(now.song);
	// Leg 7: a pearl from Clive's microbooks is written across the closed curtains (pearl-show.js, once loaded).
	var cp = $('c-pearl');
	if (cp) { cp.hidden = true; if (QF.pearls && on('pearls')) QF.pearls.curtain(now.song); }
	curtains.hidden = false;
	curtains.className = 'curtains';
	stage.hidden = false;
	playit.hidden = true;
	skipKey.hidden = false;
	songname.textContent = credit(now.song);
	if (now.song.dark && on('dark_note')) {
		note(DARK_WORDS, 'Open the curtains');
		speak(moodLine(now.song, now.kind) + ' ' + credit(now.song) + '. ' + DARK_WORDS);
		cOpen.focus();
		return;
	}
	load();
}

function note(words, openWords) {
	cWait.hidden = true;
	cNote.hidden = false;
	cNoteWords.textContent = words;
	cOpen.textContent = openWords;
	cRespin.textContent = 'Spin again, free';
}

cOpen.addEventListener('click', function () {
	if (!now || now.phase !== 'curtains') return;
	if (now.failed) finish();
	else load();
});
cRespin.addEventListener('click', function () {
	if (!now) return;
	tearDown();
	now = null;
	QF.machine.pause(false);
	spinKey.focus();
	QF.machine.spin({ free: true });
});

/* ---------------------------------------------------------------- the player */
function load() {
	var song = now.song;
	cNote.hidden = true;
	cWait.hidden = false;
	speak('Warming the valves. ' + credit(song) + '.');
	now.loadAt = Date.now();
	var q = ['enablejsapi=1', 'playsinline=1', 'rel=0', 'origin=' + encodeURIComponent(location.origin)];
	if (song.start > 0) q.push('start=' + Math.floor(song.start));
	var f = document.createElement('iframe');
	f.src = HOST + '/embed/' + encodeURIComponent(song.id) + '?' + q.join('&');
	f.title = 'YouTube player: ' + credit(song);
	f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
	f.setAttribute('allowfullscreen', '');
	f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); // YouTube will not play without knowing the site
	f.addEventListener('load', function () {
		if (frame !== f) return;
		hello();
		// If the player loads but never answers (a blocker, say), open anyway: Skip still brings the card.
		clearTimeout(loadTimer);
		loadTimer = setTimeout(function () { if (frame === f && !opened) openCurtains(); }, 6000);
	});
	tv.textContent = '';
	tv.appendChild(f);
	frame = f;
	clearTimeout(loadTimer);
	loadTimer = setTimeout(function () { if (frame === f && !opened) failed(0); }, 20000);
}

// Say hello until the player answers (YouTube's own script does the same).
function hello() {
	var n = 0;
	clearInterval(listenTimer);
	function post() {
		if (!frame || !frame.contentWindow || heard || ++n > 60) { clearInterval(listenTimer); return; }
		frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), HOST);
	}
	post();
	listenTimer = setInterval(post, 250);
}
function command(func, args) {
	if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [], id: 1, channel: 'widget' }), HOST);
}

window.addEventListener('message', function (e) {
	if (!frame || e.source !== frame.contentWindow || e.origin !== HOST) return;
	var d;
	try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
	if (!d || typeof d.event !== 'string') return;
	if (!heard) {
		heard = true;
		clearInterval(listenTimer);
		command('addEventListener', ['onReady']);
		command('addEventListener', ['onStateChange']);
		command('addEventListener', ['onError']);
	}
	if (d.event === 'onReady' || d.event === 'initialDelivery') { if (!opened) openSoon(); }
	else if (d.event === 'onStateChange') changed(d.info);
	else if (d.event === 'infoDelivery' && d.info && typeof d.info.playerState === 'number') changed(d.info.playerState);
	if (d.event === 'infoDelivery' && d.info && typeof d.info.currentTime === 'number' && isFinite(d.info.currentTime)) clock = { at: Math.max(0, d.info.currentTime), when: Date.now() };
	else if (d.event === 'onError') failed(d.info);
});

// YouTube's states: -1 not started, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued.
function changed(state) {
	if (!now || (now.phase !== 'playing' && now.phase !== 'curtains')) return;
	if (state === 1 && !playing) {
		playing = true;
		if (clock) clock.when = Date.now();
		if (!opened) openCurtains();
		emit('qf:song', { song: now.song, state: 'playing' });
	} else if (state === 2 && playing) {
		if (clock) clock = { at: songTime(), when: Date.now() };
		playing = false;
		emit('qf:song', { song: now.song, state: 'paused' });
	} else if (state === 0 && opened) {
		emit('qf:song', { song: now.song, state: 'ended' });
		finish();
	}
}

// The curtains stay closed for at least 1.2 seconds, so the valves are seen warming even when YouTube is quick.
function openSoon() {
	if (!now || opened) return;
	clearTimeout(loadTimer);
	loadTimer = setTimeout(openCurtains, Math.max(0, 1200 - (Date.now() - (now.loadAt || 0))));
}
function openCurtains() {
	if (!now || opened) return;
	opened = true;
	clearTimeout(loadTimer);
	now.phase = 'playing';
	cWait.hidden = true;
	cNote.hidden = true;
	var still = !on('curtains') || reduced();
	curtains.classList.add(still ? 'fade' : 'open');
	var hadFocus = document.activeElement;
	setTimeout(function () {
		if (!now || now.phase !== 'playing') return;
		curtains.hidden = true; // gone, so nothing sits over the player
		if (frame && (!hadFocus || hadFocus === document.body || stage.contains(hadFocus))) frame.focus();
	}, still ? 400 : 1100);
	speak('The curtains are open: ' + credit(now.song) + '. Press play on YouTube\'s player. Skip is free.');
	emit('qf:song', { song: now.song, state: 'ready' });
}

function failed(code) {
	if (!now || now.phase === 'card') return;
	emit('qf:song', { song: now.song, state: 'failed', code: code });
	if (frame) frame.remove();
	frame = null; heard = false; opened = false; playing = false;
	tv.textContent = '';
	clearTimers();
	now.phase = 'curtains';
	now.failed = true;
	curtains.hidden = false;
	curtains.className = 'curtains';
	note('The Department could not get this one to play here. Spin again for free, or see its card.', 'See the card');
	speak('The Department could not get this one to play here. Spin again for free, or see its card.');
	cRespin.focus();
}

skipKey.addEventListener('click', function () {
	if (!now || now.phase === 'card') return;
	emit('qf:song', { song: now.song, state: 'skipped' });
	finish();
});

// The song ended or was skipped: the stage goes, and the card pops out.
function finish() {
	if (!now) return;
	var song = now.song, kind = now.kind;
	tearDown();
	if (!on('card')) { now = null; QF.machine.pause(false); spinKey.focus(); return; }
	dealCard(song, kind, false);
}

/* ---------------------------------------------------------------- the card */
function dealCard(song, kind, again, gift) {
	var c = CARDS[song.genre] || CARDS.sun;
	now = { song: song, kind: kind, phase: 'card', gift: !!gift };
	QF.machine.pause(true);
	$('card-num').textContent = c.num;
	$('card-use').setAttribute('href', '#s-' + song.genre);
	$('card-back-use').setAttribute('href', kind === 'jackpot' ? '#s-gold' : '#s-' + song.genre);
	$('card-name').textContent = c.name.toUpperCase();
	$('card-jack').hidden = kind !== 'jackpot';
	$('card-words').textContent = '“' + song.card + '”';
	$('card-sig').textContent = 'Signed, ' + song.by;
	$('card-credit').textContent = 'The song: ' + credit(song);
	// Leg 7: a pearl under the sender's message, with Read further (pearl-show.js, once loaded).
	var kp = $('card-pearl');
	if (kp) { kp.hidden = true; if (QF.pearls && on('pearls')) QF.pearls.card(song); }
	tarot.className = 'tarot g-' + song.genre + (kind === 'jackpot' ? ' gold' : '');
	help.hidden = !song.dark;
	if (tag) { tag.hidden = !gift; tag.textContent = gift ? 'SOMEONE WON YOU THIS' : ''; }
	var canSpin = QF.machine.canSpin();
	againKey.hidden = !canSpin;
	keepKey.textContent = canSpin ? 'Keep the card' : 'Keep the card. The machine rests until 06:00 UK time.';
	$('card-said').textContent = (gift ? 'Someone won you this. ' : again ? 'Your last card. ' : 'A card pops out. ') + c.name + '.' + (kind === 'jackpot' ? ' Jackpot: a live session.' : '') +
		' ' + song.card + ' Signed, ' + song.by + '. The song: ' + credit(song) + '.' + (song.dark ? ' ' + HELP_WORDS : '');
	QF.machine.say((gift ? 'Someone won you this: ' : again ? 'Your last card: ' : 'A card pops out: ') + c.name + '.');

	deal.hidden = false;
	deal.classList.remove('in');
	requestAnimationFrame(function () { requestAnimationFrame(function () { deal.classList.add('in'); }); });
	flip.style.transform = '';
	if (reduced() || (again && !gift)) {
		tarot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced() ? 350 : 450, easing: 'ease' });
	} else {
		tarot.animate([
			{ transform: 'translateY(70px) scale(.5) rotate(-1.5deg)', opacity: 0 },
			{ transform: 'translateY(-6px) scale(1.02) rotate(-1.5deg)', opacity: 1, offset: 0.7 },
			{ transform: TILT, opacity: 1 }
		], { duration: 650, easing: 'cubic-bezier(.3,.9,.4,1)' });
		if (on('card_flip')) {
			flip.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)' }], { duration: 1100, delay: 600, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'backwards' });
		}
	}
	dealbox.focus();
	emit('qf:card', { song: song, kind: kind, again: !!again, gift: !!gift });
}

function closeCard(then) {
	if (!now || now.phase !== 'card' || deal.classList.contains('going')) return;
	deal.classList.add('going');
	deal.classList.remove('in');
	// Leg 4: the card turns to dust (life.js, from Fly By Words' exits/dust.js). Under Less motion, or if the dust is
	// switched off, there is none, and the card fades down to the foot as before.
	var gone = QF.life && QF.life.dust ? QF.life.dust(tarot) : null, a = null;
	if (!gone) {
		a = tarot.animate([{ opacity: 1, transform: TILT }, { opacity: 0, transform: reduced() ? TILT : 'translateY(60px) scale(.55) rotate(-1.5deg)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
		gone = a.finished;
	}
	gone.then(function () {
		if (a) a.cancel();
		deal.hidden = true;
		tarot.style.opacity = '';
		tarot.style.transition = '';
		deal.classList.remove('going');
		now = null;
		QF.machine.pause(false);
		if (then === 'spin') { spinKey.focus(); QF.machine.spin(); }
		else if (lastKey && !lastKey.disabled) lastKey.focus();
		else spinKey.focus();
	});
}

againKey.addEventListener('click', function () { closeCard('spin'); });
keepKey.addEventListener('click', function () { closeCard(); });
deal.querySelector('.dealshade').addEventListener('click', function () { closeCard(); });

// Escape closes the card; Tab stays inside it while it is out.
document.addEventListener('keydown', function (e) {
	if (deal.hidden) return;
	if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); closeCard(); return; }
	if (e.key !== 'Tab') return;
	var keys = Array.prototype.filter.call(dealbox.querySelectorAll('button, a[href]'), function (k) { return !k.hidden && k.offsetParent !== null; });
	if (!keys.length) return;
	var first = keys[0], last = keys[keys.length - 1], at = document.activeElement;
	if (e.shiftKey && (at === first || at === dealbox)) { e.preventDefault(); last.focus(); }
	else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
});

// The last card, peeking at the foot: a tap opens it again.
if (lastKey) lastKey.addEventListener('click', function () {
	if (now || QF.machine.isBusy() || !on('card')) return;
	var l = QF.machine.last();
	if (l && l.song) dealCard(l.song, l.kind, true);
});

// For leg 6 (crowd.js): what is on the screen, the player's clock, and a card dealt from a shared link.
QF.player = {
	song: function () { return now ? now.song : null; },
	phase: function () { return now ? now.phase : ''; },
	time: songTime,
	isGift: function () { return !!(now && now.gift); },
	// Brief 07b: SPIN while a song has the screen. The machine asks whether the curtains hold a note that offers a free
	// spin (a Dark song's note, or a song that would not play), then tells the song to leave. No card pops out.
	noteUp: function () { return !!(now && now.phase === 'curtains' && !cNote.hidden); },
	leave: function () {
		if (!now || now.phase === 'card') return false;
		emit('qf:song', { song: now.song, state: 'skipped' });
		tearDown();
		now = null;
		QF.machine.pause(false);
		return true;
	},
	deal: function (song, kind, o) {
		if (!song || now || QF.machine.isBusy() || !on('card')) return false;
		// leg 8: { again: true } opens a card from the deck as "your card", without stamping the set again
		dealCard(song, kind || 'genre', !!(o && (o.gift || o.again)), !!(o && o.gift));
		return true;
	}
};
})();
