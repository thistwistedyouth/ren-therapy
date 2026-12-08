/* Qrious Fruity: the crowd and the share (leg 6, brief 06; docs/PLAN.md sections 6, 7, 11, 12 and 19).
   THE REACTIONS: Hit My Core, Made Me Laugh, Touched My Heart, Thanks to the Creator, and the two spinning words
   Oh Yeah! and Let's Go!, under the screen while a song is up and on the card after it. COUNTED, NOT TRACKED: a press
   is a number against the song in its 5 second slot (on the card, against the song only), nothing about who pressed.
   One count of each kind per slot from this device; the words still spin on every press.
   HOT MOMENTS: api/heat.php gives a song's hottest slot; when the player's own clock reaches it, confetti and stars
   go off around the player, on a layer with a hole cut exactly where the player is. Nothing is ever over it.
   LIKES on the card (once a card from this device: rtm.likes). SHARE: the phone's share menu, or the link copied on a
   computer (only on a press). The link carries only the song's ID, its card and an anonymous code made from this
   device's own secret (rtm.me): a new player who comes through it and spins once leaves the sharer +5, collected on
   their next visit. The card and the certificate as pictures: keepsake.js, loaded only when asked for.
   THE TICKER reads approved card messages from the feed, each read by the safety gate again here; a held one is
   skipped. COLLECT THE FIVE (rtm.set), the certificate and its free jackpot spin; RARE GOLD CARDS; THE WEEKLY CHART. */
(function () {
'use strict';

var S = window.QF_SWITCHES || {};
function on(k) { return S[k] !== false; }
function $(id) { return document.getElementById(id); }
var QF = window.QF, G = window.QFGate, root = document.documentElement;
if (!QF || !QF.machine || !QF.player || !QF.credits) return;

var API = 'api/';
var ID = /^[A-Za-z0-9_-]{11}$/, CODE = /^[a-f0-9]{16}$/, SECRET = /^[a-f0-9]{40}$/;
var GENRES = ['sun', 'star', 'moon', 'lovers', 'strength'];
var NAMES = { sun: 'The Sun', star: 'The Star', moon: 'The Moon', lovers: 'The Lovers', strength: 'Strength' };
var WORDS = { core: 'Hit My Core', laugh: 'Made Me Laugh', heart: 'Touched My Heart', thanks: 'Thanks to the Creator', ohyeah: 'Oh Yeah!', letsgo: 'Let\'s Go!' };

function raw(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function load(k, d) { try { var v = JSON.parse(window.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function keep(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off: this visit only */ } }
function drop(k) { try { window.localStorage.removeItem(k); } catch (e) { /* nothing kept */ } }
function reduced() { return QF.life && QF.life.still ? QF.life.still() : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function rand() { if (window.crypto && crypto.getRandomValues) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } return Math.random(); }
function hex(bytes) { var a = new Uint8Array(bytes); if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < bytes; i++) a[i] = Math.floor(Math.random() * 256); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function server() { return on('server') && !!window.fetch; }
function get(file) { return window.fetch(API + file, { credentials: 'omit' }).then(function (r) { return r.json(); }); }
function post(file, body) {
	return window.fetch(API + file, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store', credentials: 'omit' })
		.then(function (r) { return r.json(); });
}
function quiet() { /* the server could not be reached: the machine plays on, nothing is lost but a count */ }
function library() { return window.QF_LIBRARY || []; }
function findSong(id) { var l = library(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
function credit(song) { return song.title + ', by ' + song.artist; }
function tell(node, text) { if (!node) return; node.textContent = ''; setTimeout(function () { node.textContent = text; }, 60); }

var cabinet = $('machine'), reacts = $('reacts'), cardkeys = $('cardkeys'), songbar = $('songbar'), stage = $('stage');
var deal = $('deal'), tarot = $('tarot'), tag = $('card-tag'), status = $('card-status');
var likeKey = $('card-like'), shareKey = $('card-share'), picKey = $('card-pic');
if (!cabinet || !reacts || !deal) return;

// What the machine knew before this visit: a device that has never opened the 18+ door is a new player.
var newPlayer = raw('rtm.door') !== 'yes';

// A quiet voice for the reactions during a song (the card has its own line).
var voice = document.createElement('p');
voice.className = 'sr';
voice.setAttribute('role', 'status');
voice.setAttribute('aria-live', 'polite');
cabinet.appendChild(voice);

/* ---------------------------------------------------------------- the counts for the song on the screen */
var heat = { song: '', kinds: {}, likes: 0, hot: null, at: 0 };
function readHeat(song) {
	if (!song || !ID.test(song.id)) return;
	if (heat.song === song.id && Date.now() - heat.at < 20000) { drawCounts(); return; }
	heat = { song: song.id, kinds: {}, likes: 0, hot: null, at: Date.now() };
	drawCounts();
	if (!server()) return;
	get('heat.php?song=' + encodeURIComponent(song.id)).then(function (d) {
		if (!d || !d.ok || heat.song !== song.id) return;
		heat.kinds = d.kinds || {};
		heat.likes = Number(d.likes) || 0;
		heat.hot = d.hot && typeof d.hot.at === 'number' ? d.hot : null;
		drawCounts();
	}).catch(quiet);
}
var keys = Array.prototype.slice.call(reacts.querySelectorAll('.rk'));
function drawCounts() {
	keys.forEach(function (b) {
		var k = b.getAttribute('data-k'), n = Number(heat.kinds[k]) || 0;
		b.querySelector('.rn').textContent = n ? String(n) : '';
		b.setAttribute('aria-label', WORDS[k] + (n ? ', ' + n + ' so far' : ''));
	});
	drawLike();
}

/* ---------------------------------------------------------------- the reactions */
var dealt = 0, sent = {};
// Where a press counts: a moment of the song while it plays, otherwise the song only (-1).
function context() {
	var song = QF.player.song(), phase = QF.player.phase();
	if (!song || !ID.test(song.id)) return null;
	if (phase === 'card') return { song: song, at: -1, slot: 'card' + dealt };
	var t = QF.player.time();
	if (t >= 0) return { song: song, at: Math.min(7200, Math.floor(t)), slot: 'm' + Math.floor(t / 5) + '.' + dealt };
	return { song: song, at: -1, slot: 'before' + dealt };
}
function press(b) {
	var k = b.getAttribute('data-k');
	if (!WORDS[k]) return;
	b.classList.remove('bump');
	void b.offsetWidth;
	b.classList.add('bump');
	if (k === 'ohyeah' || k === 'letsgo') spinWord(WORDS[k]);
	if (k === 'heart') { var r = b.getBoundingClientRect(); effect('hearts', r.left + r.width / 2, r.top); }
	var c = context();
	if (!c || !server()) return;
	var key = c.song.id + k + c.slot;
	if (sent[key]) return;
	sent[key] = true;
	post('react.php', { song: c.song.id, kind: k, at: c.at }).then(function (d) {
		if (!d || !d.ok) return;
		if (heat.song === c.song.id) { heat.kinds[k] = (Number(heat.kinds[k]) || 0) + 1; drawCounts(); }
		tell(QF.player.phase() === 'card' ? status : voice, WORDS[k] + ', counted.');
	}).catch(quiet);
}
keys.forEach(function (b) { b.addEventListener('click', function () { press(b); }); });

function showReacts(where) {
	if (!on('reactions')) { reacts.hidden = true; return; }
	if (where === 'card') { if (reacts.parentNode !== cardkeys) cardkeys.appendChild(reacts); }
	else if (songbar && reacts.previousElementSibling !== songbar) songbar.parentNode.insertBefore(reacts, songbar.nextSibling);
	reacts.hidden = false;
	cabinet.classList.toggle('reacting', where !== 'card');
}
function hideReacts() {
	reacts.hidden = true;
	cabinet.classList.remove('reacting');
	if (songbar && reacts.parentNode !== songbar.parentNode) songbar.parentNode.insertBefore(reacts, songbar.nextSibling);
}

/* ---------------------------------------------------------------- the song: plays, reactions, the hot moment */
var played = null, hotTimer = 0, hotDone = false;
document.addEventListener('qf:win', function () { played = null; hotDone = false; });
document.addEventListener('qf:song', function (e) {
	var d = e.detail || {}, song = d.song;
	if (!song) return;
	if (d.state === 'ready' || d.state === 'playing' || d.state === 'paused') { showReacts('song'); readHeat(song); }
	if (d.state === 'playing') {
		if (played !== song && server() && ID.test(song.id)) { played = song; post('play.php', { song: song.id }).catch(quiet); }
		watchHot(song);
	}
	if (d.state === 'ended' || d.state === 'skipped' || d.state === 'failed') { stopHot(); hideReacts(); }
});
document.addEventListener('qf:spin', function () { stopHot(); if (deal.hidden) hideReacts(); });

function watchHot(song) {
	stopHot();
	if (!on('hot_moments') || hotDone) return;
	hotTimer = setInterval(function () {
		if (QF.player.song() !== song || QF.player.phase() !== 'playing') { stopHot(); return; }
		if (!heat.hot || heat.song !== song.id) return;
		var t = QF.player.time();
		if (t >= heat.hot.at && t < heat.hot.at + 6) { hotDone = true; stopHot(); fanfare(); }
	}, 250);
}
function stopHot() { clearInterval(hotTimer); hotTimer = 0; }

/* ---------------------------------------------------------------- the effects layer: never over the player */
var DPR = Math.min(2, window.devicePixelRatio || 1);
var layer = null, lctx = null, fx = [], raf = 0, LVM = window.LVM;
function fxReady() { return LVM && LVM.pieces && LVM.pieces.fx; }
function holeFor(w, h) {
	// The layer covers the screen, with the player's own box cut out of it: what is drawn there is never seen.
	var r = stage && !stage.hidden ? stage.getBoundingClientRect() : null;
	if (!r || !r.width) return 'none';
	var x0 = Math.floor(r.left) - 2, y0 = Math.floor(r.top) - 2, x1 = Math.ceil(r.right) + 2, y1 = Math.ceil(r.bottom) + 2;
	return 'path(evenodd, "M0 0H' + w + 'V' + h + 'H0Z M' + x0 + ' ' + y0 + 'H' + x1 + 'V' + y1 + 'H' + x0 + 'Z")';
}
function sizeLayer() {
	if (!layer) {
		layer = document.createElement('canvas');
		layer.className = 'fxlayer';
		layer.setAttribute('aria-hidden', 'true');
		document.body.appendChild(layer);
		lctx = layer.getContext('2d');
	}
	var w = window.innerWidth, h = window.innerHeight;
	if (layer.width !== Math.round(w * DPR) || layer.height !== Math.round(h * DPR)) { layer.width = Math.round(w * DPR); layer.height = Math.round(h * DPR); }
	var hole = holeFor(w, h);
	if (layer.style.clipPath !== hole) layer.style.clipPath = hole === 'none' ? '' : hole;
	layer.hidden = false;
}
// One effect: a Fly By Words fx piece (confetti or hearts) from a point on the screen, or a burst of stars.
function effect(kind, x, y) {
	if (!fxReady()) return;
	var piece = LVM.pieces.fx[kind];
	if (!piece) return;
	sizeLayer();
	fx.push({ piece: piece, x: x / window.innerWidth, y: y / window.innerHeight, seed: Math.floor(rand() * 1e9), born: performance.now() });
	run();
}
function stars(points) {
	var STARS = LVM && LVM.inPairs && LVM.inPairs.stars;
	if (!STARS || reduced() || !on('win_stars')) return;
	sizeLayer();
	var src = document.createElement('canvas');
	src.width = layer.width; src.height = layer.height;
	var x = src.getContext('2d');
	x.fillStyle = '#ffd98a';
	points.forEach(function (p) {
		var cx = p[0] * DPR, cy = p[1] * DPR, R = 18 * DPR;
		x.beginPath();
		for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.42 : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
		x.closePath(); x.fill();
	});
	fx.push({ stars: STARS, src: src, born: performance.now(), life: 1.4 });
	run();
}
function run() { if (!raf) raf = requestAnimationFrame(frame); }
function frame(now) {
	raf = 0;
	if (!layer) return;
	sizeLayer();
	var w = layer.width, h = layer.height;
	lctx.setTransform(1, 0, 0, 1, 0, 0);
	lctx.clearRect(0, 0, w, h);
	var f = { t: now / 1000, reduce: reduced() };
	fx = fx.filter(function (e) {
		var age = (now - e.born) / 1000;
		try {
			if (e.stars) {
				if (age >= e.life) return false;
				e.stars.exit(lctx, w, h, age / e.life, null, e.src);
				lctx.setTransform(1, 0, 0, 1, 0, 0);
				return true;
			}
			if (age >= (e.piece.life || 6)) return false;
			lctx.save();
			e.piece.draw(lctx, w, h, f, {}, { seed: e.seed, age: age, x: e.x, y: e.y });
			lctx.restore();
			return true;
		} catch (x) { return false; }
	});
	if (fx.length && !document.hidden) raf = requestAnimationFrame(frame);
	else { fx = []; lctx.clearRect(0, 0, w, h); layer.hidden = true; }
}
// THE HOT MOMENT: confetti from three places around the player, and a ring of stars, all outside its box.
function fanfare() {
	if (!fxReady()) return;
	var W = window.innerWidth, H = window.innerHeight, r = stage && !stage.hidden ? stage.getBoundingClientRect() : { left: W * 0.2, right: W * 0.8, top: H * 0.3, bottom: H * 0.6 };
	var below = Math.min(H - 20, r.bottom + 40), above = Math.max(20, r.top - 30);
	effect('confetti', W * 0.3, below);
	effect('confetti', W * 0.7, below);
	effect('confetti', W * 0.5, above);
	stars([[W * 0.15, below], [W * 0.5, below + 10], [W * 0.85, below], [W * 0.25, above], [W * 0.75, above]]);
	tell(voice, 'The crowd\'s favourite moment of this song. Confetti.');
}

/* ---------------------------------------------------------------- Oh Yeah! and Let's Go! spin out */
// From the middle of the screen when the card is out; while a song is up, from the middle of the reactions, cut off at
// the player's lower edge so a word never crosses it. Under Less motion they fade in and out without turning.
var spinBox = $('spinwords');
function spinWord(text) {
	if (!spinBox) return;
	var r = stage && !stage.hidden ? stage.getBoundingClientRect() : null, cx, cy;
	if (r && r.width) {
		spinBox.style.top = Math.ceil(r.bottom + 2) + 'px';
		var k = reacts.getBoundingClientRect();
		cx = k.left + k.width / 2; cy = k.top + k.height / 2 - (r.bottom + 2);
	} else {
		spinBox.style.top = '0px';
		cx = window.innerWidth / 2; cy = window.innerHeight / 2;
	}
	var w = document.createElement('span');
	w.className = 'sw' + (reduced() ? ' still' : '');
	w.textContent = text;
	w.style.left = cx + 'px';
	w.style.top = cy + 'px';
	spinBox.appendChild(w);
	setTimeout(function () { w.remove(); }, 1700);
}

/* ---------------------------------------------------------------- the card: reactions, Like, Share, gold, the set */
var liked = load('rtm.likes', []);
if (!Array.isArray(liked)) liked = [];
function cardSong() { return QF.player.phase() === 'card' ? QF.player.song() : null; }
function drawLike() {
	var song = cardSong();
	if (!likeKey || !song) return;
	var mine = liked.indexOf(song.id) > -1, n = heat.song === song.id ? heat.likes : 0;
	likeKey.textContent = (mine ? 'Liked' : 'Like') + (n ? ' ' + n : '');
	likeKey.setAttribute('aria-pressed', mine ? 'true' : 'false');
	likeKey.setAttribute('aria-label', (mine ? 'Liked' : 'Like this card') + (n ? ', ' + n + ' likes' : ''));
}
if (likeKey) likeKey.addEventListener('click', function () {
	var song = cardSong();
	if (!song) return;
	if (liked.indexOf(song.id) > -1) { tell(status, 'This device liked this card already. One like each.'); return; }
	liked.push(song.id);
	liked = liked.slice(-300);
	keep('rtm.likes', liked);
	if (heat.song === song.id) heat.likes++;
	drawLike();
	tell(status, 'Liked. Counted against the song, never against you.');
	if (server() && ID.test(song.id)) post('like.php', { song: song.id }).catch(quiet);
});

var pendingCert = false;
document.addEventListener('qf:card', function (e) {
	var d = e.detail || {}, song = d.song;
	dealt++;
	if (status) status.textContent = '';
	showReacts('card');
	if (likeKey) likeKey.hidden = !on('likes');
	if (shareKey) shareKey.hidden = !on('share');
	if (picKey) picKey.hidden = !on('share_picture');
	readHeat(song);
	drawLike();
	if (!song || d.again || d.gift) return;
	// RARE GOLD CARDS: about 1 in 20, chosen fairly when the card is dealt. A gift, said plainly, never a tease.
	var gold = on('gold_cards') && rand() < 1 / 20;
	if (gold) {
		tarot.classList.add('rare');
		if (tag) { tag.hidden = false; tag.textContent = 'A RARE GOLD CARD'; }
		var said = $('card-said');
		if (said) said.textContent += ' A rare gold card: about 1 card in 20 comes gold.';
	}
	stamp(song.genre, gold);
});
// When the card goes away, the reactions go with it, and a new certificate is shown.
new MutationObserver(function () {
	if (!deal.hidden) return;
	hideReacts();
	if (pendingCert) { pendingCert = false; window.location.hash = 'cert'; }
}).observe(deal, { attributes: true, attributeFilter: ['hidden'] });

/* ---------------------------------------------------------------- share: the link, the picture */
var me = raw('rtm.me') && load('rtm.me', '');
if (!SECRET.test(me || '')) { me = hex(20); keep('rtm.me', me); }
var myCode = '';
if (window.crypto && crypto.subtle && window.TextEncoder) {
	crypto.subtle.digest('SHA-256', new TextEncoder().encode('qf-share|' + me)).then(function (b) {
		myCode = Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 16);
	}).catch(quiet);
}
function home() { return window.location.origin + window.location.pathname.replace(/[^\/]*$/, ''); }
function shareLink(song) {
	var f = on('referral') && CODE.test(myCode) ? myCode : '';
	if (song && ID.test(song.id) && NAMES[song.genre]) return home() + 'won/' + song.genre + '/?w=' + song.id + (f ? '&f=' + f : '');
	return home() + (f ? '?f=' + f : '');
}
function coarse() { return !!(window.matchMedia && matchMedia('(pointer: coarse)').matches); }
function copyLink(url, node, said) {
	var done = function () { tell(node, said); keep('rtm.shared', true); };
	if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { tell(node, 'Copy this link: ' + url); keep('rtm.shared', true); });
	else { tell(node, 'Copy this link: ' + url); keep('rtm.shared', true); }
}
function share(song, node) {
	var url = shareLink(song);
	// Only the card and the song: never a visitor's message.
	var text = song ? 'I won ' + NAMES[song.genre] + ' at the Qrious Fruity machine: ' + credit(song) + '.' : 'A fruit machine that pays out in songs, never money.';
	// Leg 8, spin for someone: the share words say who the spin was for.
	if (song && QF.spinFor) text = QF.spinFor + ' ' + text;
	send(url, text, node, song);
}
// Leg 8: the phone's share menu, or the link copied on a computer, for any link the machine makes (the sealed spin too).
function send(url, text, node, song) {
	if (coarse() && navigator.share) {
		navigator.share({ title: 'Qrious Fruity', text: text, url: url }).then(function () { keep('rtm.shared', true); tell(node, 'Shared.'); }, function (e) {
			if (!e || e.name !== 'AbortError') copyLink(url, node, 'The link is copied. Paste it anywhere.');
		});
		return;
	}
	copyLink(url, node, typeof song === 'string' ? song : song ? 'The link is copied. Paste it anywhere: it opens the machine with this card waiting.' : 'The link is copied. Paste it anywhere.');
}
if (shareKey) shareKey.addEventListener('click', function () { var s = cardSong(); if (s) share(s, status); });
var restShare = $('rest-share');
if (restShare && on('share')) {
	restShare.hidden = false;
	restShare.addEventListener('click', function () { var l = QF.machine.last(); share(l && l.song, voice); QF.machine.say('The link is ready to share. Credits are free, and never sold.'); });
}

// The card and the certificate as pictures: keepsake.js is loaded only when asked for.
var keepsake = null;
function loadKeepsake() {
	if (keepsake) return keepsake;
	keepsake = new Promise(function (ok, no) {
		var s = document.createElement('script');
		s.src = 'keepsake.js?v=8';
		s.onload = function () { if (QF.keepsake) ok(QF.keepsake); else no(new Error('keepsake')); };
		s.onerror = function () { keepsake = null; no(new Error('keepsake')); };
		document.head.appendChild(s);
	});
	return keepsake;
}
function sharePicture(make, name, node, text) {
	tell(node, 'The Department is drawing it...');
	loadKeepsake().then(make).then(function (canvas) {
		canvas.toBlob(function (blob) {
			if (!blob) { tell(node, 'The Department could not draw it here.'); return; }
			var file = window.File ? new File([blob], name, { type: 'image/jpeg' }) : null;
			if (file && coarse() && navigator.canShare && navigator.canShare({ files: [file] })) {
				navigator.share({ files: [file], title: 'Qrious Fruity', text: text }).then(function () { tell(node, 'Shared.'); }, function (e) {
					if (!e || e.name !== 'AbortError') save(blob, name, node);
					else tell(node, '');
				});
			} else save(blob, name, node);
		}, 'image/jpeg', 0.9);
	}).catch(function () { tell(node, 'The Department could not draw it here.'); });
}
function save(blob, name, node) {
	var a = document.createElement('a'), url = URL.createObjectURL(blob);
	a.href = url; a.download = name;
	document.body.appendChild(a); a.click(); a.remove();
	setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
	tell(node, 'The picture is saved to your downloads.');
}
// Leg 7: the send-in show's ticket uses these (Share: the machine's link, never a message; Save ticket: a picture).
QF.crowd = { share: share, sharePicture: sharePicture, send: send, code: function () { return on('referral') && CODE.test(myCode) ? myCode : ''; }, home: home };
if (picKey) picKey.addEventListener('click', function () {
	var song = cardSong();
	if (!song) return;
	var info = { song: song, name: NAMES[song.genre] || 'The Sun', gold: tarot.classList.contains('rare') || tarot.classList.contains('gold'), jackpot: tarot.classList.contains('gold') };
	sharePicture(function (K) { return K.card(info); }, 'qrious-fruity-' + song.genre + '.jpg', status, 'I won ' + info.name + ' at rentherapy.co.uk: ' + credit(song) + '.');
});

/* ---------------------------------------------------------------- a friend arrives through a link */
var params = null;
try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }
var giftId = params && params.get('w'), from = params && params.get('f');
if (params && (giftId || from || params.get('spin')) && window.history && history.replaceState) history.replaceState(null, '', window.location.pathname + window.location.hash);
if (from && CODE.test(from) && newPlayer && on('referral')) keep('rtm.from', from);
document.addEventListener('qf:spin', function () {
	var f = load('rtm.from', '');
	if (!f) return;
	drop('rtm.from');
	if (CODE.test(f) && f !== myCode && server()) post('arrive.php', { from: f }).catch(quiet);
});

var feedDone = false, giftWaiting = !!(giftId && ID.test(giftId) && on('share'));
function tryGift() {
	if (!giftWaiting || !root.classList.contains('door-open')) return;
	var song = findSong(giftId);
	if (!song && !feedDone) return; // the feed may still bring it
	giftWaiting = false;
	if (!song) { QF.machine.say('The Department could not find that song any more. Pull the lever for one of your own.'); return; }
	if (!QF.player.deal(song, 'genre', { gift: true })) setTimeout(function () { QF.player.deal(song, 'genre', { gift: true }); }, 900);
}
document.addEventListener('qf:feed', function (e) { feedDone = true; tryGift(); ticker((e.detail || {}).songs || []); });
setTimeout(function () { feedDone = true; tryGift(); }, 5000);

/* ---------------------------------------------------------------- the ticker: approved card messages, through the gate again */
function led(text) {
	var t = String(text || '');
	try { t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* as it is */ }
	return t.toUpperCase().replace(/[‘’]/g, '\'').replace(/[“”]/g, '"').replace(/[^A-Z0-9 .,!?'"\-:;()&\/+#%@=_]/g, ' ').replace(/\s+/g, ' ').trim();
}
function ticker(fresh) {
	if (!on('ticker_feed') || !G || !QF.life || !QF.life.ticker) return;
	var lines = [];
	library().forEach(function (s) {
		if (!s.ref) return; // only songs Clive approved, which came from the feed
		var nick = G.nickname(String(s.by || ''));
		if (G.check(String(s.card || '')) !== 'clear' || nick.kind !== 'clear') return; // held: skipped, silently
		var m = led(s.card), n = led(nick.shown);
		if (m) lines.push('"' + m + '" - ' + (n || 'ANONYMOUS'));
	});
	if (!lines.length) return; // none yet: the Department's own lines stay
	QF.life.ticker(['LIVE FROM THE DEPARTMENT: CARDS FROM PLAYERS'].concat(lines.slice(-12)));
}

/* ---------------------------------------------------------------- collect the five, and the certificate */
var set = load('rtm.set', {});
if (!set || typeof set !== 'object') set = {};
if (!set.cards || typeof set.cards !== 'object') set.cards = {};
function have() { return GENRES.filter(function (g) { return set.cards[g] && set.cards[g].n > 0; }).length; }
function drawSet() {
	var n = have();
	Array.prototype.forEach.call(document.querySelectorAll('.five li[data-card], .pips i[data-card]'), function (el) {
		var c = set.cards[el.getAttribute('data-card')];
		el.classList.toggle('won', !!(c && c.n > 0));
		el.classList.toggle('gold', !!(c && c.gold));
	});
	var count = $('set-count'), key = $('setkey-n'), cert = $('set-cert');
	if (count) count.textContent = String(n);
	if (key) key.textContent = 'SET ' + n + ' OF 5';
	if (cert) cert.hidden = !set.cert;
	var five = document.querySelector('.five');
	if (five) five.setAttribute('aria-label', n + ' of 5 cards won' + (n ? ': ' + GENRES.filter(function (g) { return set.cards[g] && set.cards[g].n > 0; }).map(function (g) { return NAMES[g] + (set.cards[g].gold ? ' (gold)' : ''); }).join(', ') : ''));
}
function stamp(genre, gold) {
	if (!on('set_five') || !NAMES[genre]) return;
	var c = set.cards[genre] || { n: 0, gold: false };
	c.n = Math.min(9999, (c.n || 0) + 1);
	c.gold = !!(c.gold || gold);
	set.cards[genre] = c;
	if (have() === 5 && !set.cert) { set.cert = today(); set.jack = 'ready'; pendingCert = true; }
	keep('rtm.set', set);
	drawSet();
}
var certJack = $('cert-jack'), certPic = $('cert-pic'), certStatus = $('cert-status');
function fillCert() {
	var words = $('cert-words');
	if (!set.cert) {
		if (words) words.textContent = 'Win all five cards (The Sun, The Star, The Moon, The Lovers and Strength) and the Department awards this certificate, with a free jackpot spin. You have ' + have() + ' of 5.';
		if (certJack) certJack.hidden = true;
		if (certPic) certPic.hidden = true;
		return;
	}
	if (words) words.textContent = 'This certifies that the holder of this device has won all five cards: The Sun, The Star, The Moon, The Lovers and Strength. Awarded ' + set.cert + '.';
	if (certJack) certJack.hidden = set.jack !== 'ready';
	if (certPic) certPic.hidden = !on('share_picture');
}
if (certJack) certJack.addEventListener('click', function () {
	if (set.jack !== 'ready') return;
	if (QF.machine.isBusy() || QF.machine.isPaused()) { tell(certStatus, 'Close your card first, then take the spin.'); return; }
	set.jack = 'used';
	keep('rtm.set', set);
	window.location.hash = 'machine';
	setTimeout(function () {
		if (!QF.machine.spin({ free: true, jackpot: true })) { set.jack = 'ready'; keep('rtm.set', set); }
		else { var k = $('spin'); if (k) k.focus(); }
	}, 80);
});
if (certPic) certPic.addEventListener('click', function () {
	sharePicture(function (K) { return K.cert({ date: set.cert, gold: GENRES.filter(function (g) { return set.cards[g] && set.cards[g].gold; }) }); }, 'qrious-fruity-certificate.jpg', certStatus, 'A Certificate of Curiosity, Grade One, from rentherapy.co.uk.');
});

/* ---------------------------------------------------------------- the weekly chart */
var chartAt = 0;
function readChart() {
	if (!on('chart') || !server() || Date.now() - chartAt < 30000) return;
	chartAt = Date.now();
	get('chart.php').then(function (d) {
		var list = $('chart-list');
		if (!d || !d.ok || !list) return;
		var rows = (Array.isArray(d.songs) ? d.songs : []).filter(function (r) { return r && ID.test(r.id) && findSong(r.id); });
		if (!rows.length) return;
		list.textContent = '';
		rows.forEach(function (r) {
			var s = findSong(r.id), li = document.createElement('li'), name = document.createElement('span'), n = document.createElement('span');
			name.className = 'cs'; name.textContent = credit(s);
			n.className = 'cn'; n.textContent = String(Number(r.n) || 0);
			n.setAttribute('aria-label', (Number(r.n) || 0) + ' Hit My Core');
			li.appendChild(name); li.appendChild(n);
			list.appendChild(li);
		});
	}).catch(quiet);
}
if (!on('chart')) { var ch = $('chart'), ok = document.querySelector('.oddskey'); if (ch) ch.hidden = true; if (ok) ok.hidden = true; }

/* ---------------------------------------------------------------- the panels this leg opens */
function onHash() {
	var h = window.location.hash.slice(1);
	if (h === 'cert') { fillCert(); var ch = $('cert-h'); if (ch) { ch.tabIndex = -1; ch.focus({ preventScroll: true }); } }
	if (h === 'chart') { readChart(); var c = $('chart-h'); if (c) { c.tabIndex = -1; c.focus({ preventScroll: true }); } }
	if (h === 'set') { var s = document.querySelector('#set .cap'); if (s) { s.tabIndex = -1; s.focus({ preventScroll: true }); } }
}
window.addEventListener('hashchange', onHash);
document.addEventListener('keydown', function (e) {
	var h = window.location.hash.slice(1);
	if ((e.key === 'Escape' || e.key === 'Esc') && (h === 'set' || h === 'chart' || h === 'cert')) { e.preventDefault(); window.location.hash = 'machine'; }
});

/* ---------------------------------------------------------------- start */
if (!on('set_five')) { var st = $('set'), sk = $('setkey'); if (st) st.hidden = true; if (sk) sk.hidden = true; }
drawSet();
fillCert();
function opened() {
	tryGift();
	readChart();
	// The +5 notes waiting for this device's share code, once it has shared something.
	if (on('referral') && server() && load('rtm.shared', false) && SECRET.test(me)) {
		post('claim.php', { me: me }).then(function (d) {
			var n = d && d.ok ? Number(d.friends) || 0 : 0;
			if (n > 0) { QF.credits.add(n, 'friend'); QF.machine.say('A friend came through your link and spun: ' + n + ' free credits added.'); }
		}).catch(quiet);
	}
}
if (root.classList.contains('door-open')) opened();
else document.addEventListener('qf:door', opened, { once: true });
if (window.location.hash) onHash();
window.addEventListener('resize', function () { if (layer && !layer.hidden) sizeLayer(); });
})();
