/* Qrious Fruity: the life (leg 4, brief 04; docs/PLAN.md sections 3, 5, 11 and 20).
   The back panel with its Fly By Words visual and the colour mood of each win, the glass and the depth, the neon and the
   bulbs breathing (to the song's BPM while it plays), the warm-up on the first visit, the ticker, the advisory display and the
   odds board, attract mode after 20 seconds idle, the stars burst on a win, the card's words in neon and its dust exit.

   NOTHING FLASHES: every change of light here takes 300 ms or more. The breath's pace changes slowly, so the light never
   jumps; at any BPM a breath takes at least 0.8 s (two beats, or four for a fast song). Under Less motion the visuals stand
   still, the neon holds a steady glow, and the card simply fades.
   NOTHING SITS OVER YOUTUBE'S PLAYER: the back panel is behind the cabinet, the burst canvas sits under the stage, and the
   card and its dust only exist when the stage has gone.
   ONE ANIMATION LOOP (requestAnimationFrame) runs everything here, and it stops while the page is hidden. Canvases are
   sized with the pixel ratio capped at 2 (the back panel lower still, as it is soft anyway). */
(function () {
'use strict';

var S = window.QF_SWITCHES || {};
function on(name) { return S[name] !== false; }
function $(id) { return document.getElementById(id); }
var LVM = window.LVM, QF = window.QF;
var root = document.documentElement;
var cabinet = $('machine');
if (!cabinet || !LVM || !QF || !QF.machine) return;
var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
function still() { return !!(mq && mq.matches); }
var deskMq = window.matchMedia ? matchMedia('(min-width: 900px)') : null;
function desk() { return !!(deskMq && deskMq.matches); }
var DPR = Math.min(2, window.devicePixelRatio || 1);
var U = LVM.util, ease = U.ease;
root.classList.add('life');
if (on('glass')) root.classList.add('glass');

/* ---------------------------------------------------------------- the one loop */
var jobs = [], raf = 0, lastNow = 0, T = 0;
function job(fn, fps) { var j = { fn: fn, gap: fps ? 1000 / fps - 3 : 0, last: -1e9 }; jobs.push(j); return j; }
function frame(now) {
	raf = 0;
	if (document.hidden) return;
	var dt = lastNow ? Math.min(0.25, (now - lastNow) / 1000) : 1 / 60;
	lastNow = now;
	T += dt;
	for (var i = 0; i < jobs.length; i++) {
		var j = jobs[i];
		if (j.dead) { jobs.splice(i--, 1); continue; }
		if (now - j.last >= j.gap) { var d = j.last < 0 ? dt : Math.min(0.25, (now - j.last) / 1000); j.last = now; j.fn(T, d); }
	}
	raf = requestAnimationFrame(frame);
}
function start() { if (!raf && !document.hidden) { lastNow = 0; raf = requestAnimationFrame(frame); } }
document.addEventListener('visibilitychange', function () {
	if (document.hidden) { cancelAnimationFrame(raf); raf = 0; root.classList.add('pageoff'); }
	else { root.classList.remove('pageoff'); start(); }
});

/* ---------------------------------------------------------------- the symbols as pictures (for canvases) */
var SYM_COLOURS = { sun: '#e08a00', star: '#0b8fb0', moon: '#3b2a8f', lovers: '#c2185b', strength: '#c0392b', wild: '#9b59b6', gold: '#b8860b', zero: '#138a72' };
var symCache = {};
function symbol(face, colour) {
	var key = face + colour;
	if (symCache[key]) return symCache[key];
	var src = document.getElementById('s-' + face), img = new Image();
	symCache[key] = img;
	if (!src) return img;
	img.onload = function () { img.ready = true; baseDirty = true; };
	img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="' + colour +
		'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + src.innerHTML + '</svg>');
	return img;
}
['sun', 'star', 'moon', 'lovers', 'strength', 'wild', 'gold', 'zero'].forEach(function (f) { symbol(f, SYM_COLOURS[f]); });

/* ---------------------------------------------------------------- the colour mood (PLAN section 4) */
var MOODS = {
	house: { sign: '#ff4fa3', hi: '#ff6fb7', deep: '#b0125f', glow: '#ffc857', b1: '#ffd98a', b2: '#ff9ccf' },
	sun: { sign: '#ff9f1a', hi: '#ffd27a', deep: '#b3470f', glow: '#ff8a5c', b1: '#ffd98a', b2: '#ff9a7a' },
	star: { sign: '#3ad8ff', hi: '#c8f6ff', deep: '#0b6f8f', glow: '#e8fbff', b1: '#e8fbff', b2: '#8be9ff' },
	moon: { sign: '#8fa8ff', hi: '#b9c8ff', deep: '#2a2f9e', glow: '#c9d1ff', b1: '#c9d1ff', b2: '#8fa8ff' },
	lovers: { sign: '#ff4f9a', hi: '#ff8fbf', deep: '#8e1d8c', glow: '#b46cff', b1: '#ff9ccf', b2: '#c99bff' },
	strength: { sign: '#ff4a3a', hi: '#ff8a70', deep: '#9a1a0f', glow: '#ffb347', b1: '#ffb347', b2: '#ff7a5a' },
	jackpot: { sign: '#e5b93c', hi: '#ffe08a', deep: '#8a5a00', glow: '#ffd98a', b1: '#ffe08a', b2: '#e5b93c' },
	wild: { sign: '#c46bff', hi: '#e2b8ff', deep: '#5a1d9a', glow: '#8be9ff', b1: '#ffd98a', b2: '#8be9ff' }
};
var RAINBOW = ['sun', 'star', 'moon', 'lovers', 'strength'];
var mood = 'house', rainbowAt = 0, rainbowI = 0;
function paintMood(name) {
	var m = MOODS[name] || MOODS.house;
	['sign', 'hi', 'deep', 'glow', 'b1', 'b2'].forEach(function (k) { root.style.setProperty('--m-' + k, m[k]); });
}
function setMood(name) {
	mood = name;
	rainbowAt = T;
	if (on('mood')) paintMood(name === 'wild' && !still() ? RAINBOW[rainbowI = 0] : name);
	setLook(name);
}
// A wildcard is the rainbow: the neon drifts from one card's colour to the next, each change a slow 1.6 s fade.
job(function (t) {
	if (mood !== 'wild' || still() || !on('mood') || t - rainbowAt < 6) return;
	rainbowAt = t;
	rainbowI = (rainbowI + 1) % RAINBOW.length;
	paintMood(RAINBOW[rainbowI]);
}, 2);

/* ---------------------------------------------------------------- the beat and the breath */
// The neon breathes slowly (one breath in 4 s, the bulbs in 2.4 s). While a song plays it breathes to the song's BPM:
// one breath for two beats, or four beats for a fast song, so a breath is never quicker than 0.8 s.
var beat = { on: false, bpm: 0 }, sign = document.querySelector('.marquee .sign');
var bulbs = Array.prototype.slice.call(document.querySelectorAll('.bulbs i'));
var glowEls = [document.querySelector('.window'), document.querySelector('.machine')];
var breath = { phase: 0, rate: 0.25, bphase: 0, brate: 1 / 2.4 };
function beatPeriod(bpm) {
	var b = 60 / U.clamp(bpm || 100, 50, 220);
	return b < 0.4 ? 4 * b : 2 * b;
}
function level(phase) { return 0.5 - 0.5 * Math.cos(6.2832 * phase); }
var calmSet = false;
job(function (t, dt) {
	if (still()) {
		if (!calmSet) {
			calmSet = true;
			if (sign) sign.style.setProperty('--g', '0.7');
			bulbs.forEach(function (b) { b.style.opacity = '0.85'; });
			glowEls.forEach(function (el) { if (el) el.style.setProperty('--w', '0.4'); });
		}
		return;
	}
	calmSet = false;
	var playing = beat.on && on('beat'), p = playing ? beatPeriod(beat.bpm) : 4, bp = playing ? p : 2.4;
	var k = Math.min(1, dt * 0.8);                 // the pace changes over a second or two, never in a jump
	breath.rate += (1 / p - breath.rate) * k;
	breath.brate += (1 / bp - breath.brate) * k;
	breath.phase = (breath.phase + breath.rate * dt) % 1;
	breath.bphase = (breath.bphase + breath.brate * dt) % 1;
	var g = level(breath.phase), deep = breath.depth = (breath.depth || 0) + ((playing ? 1 : 0) - (breath.depth || 0)) * k;
	if (sign) sign.style.setProperty('--g', (0.35 + 0.65 * g * (0.55 + 0.45 * deep)).toFixed(3));
	var b1 = level(breath.bphase), b2 = level(breath.bphase + 0.5);
	for (var i = 0; i < bulbs.length; i++) bulbs[i].style.opacity = (0.35 + 0.65 * (i % 2 ? b2 : b1)).toFixed(3);
	var w = (0.3 + 0.2 * g + 0.5 * deep * g).toFixed(3);
	glowEls.forEach(function (el) { if (el) el.style.setProperty('--w', w); });
	pulse = playing ? 0.3 + 0.5 * level(breath.phase) : 0.3;
}, 40);
var pulse = 0.3;
document.addEventListener('qf:song', function (e) {
	var d = e.detail || {};
	if (d.state === 'playing') { beat.on = true; beat.bpm = d.song && d.song.bpm; }
	else if (d.state !== 'ready') beat.on = false;
});

/* ---------------------------------------------------------------- the warm-up, the first visit only (PLAN section 20) */
// The tubes glow on one by one, each a smooth fade of 0.7 s, never a flicker. It runs as the 18+ door opens, so the
// cabinet is never seen lit and then dimmed. Under Less motion they all fade up together.
function warmUp() {
	var done = false;
	try { done = localStorage.getItem('rtm.warm') === 'yes'; localStorage.setItem('rtm.warm', 'yes'); } catch (e) { done = true; }
	if (done || !on('warmup') || !Element.prototype.animate) return;
	var list = ['.marquee .sign', '.tickrow', '#odds .tile:nth-child(1)', '#odds .tile:nth-child(2)', '#odds .tile:nth-child(3)',
		'.window .bulbs:first-child', '#advisory', '.window .bulbs:last-of-type', '#spin', '#lever .knob', '.backglass'];
	list.forEach(function (sel, i) {
		var el = document.querySelector(sel);
		if (!el) return;
		el.animate([{ opacity: 0.08 }, { opacity: 1 }], { duration: still() ? 500 : 700, delay: still() ? 0 : 200 + i * 210, easing: 'ease-in-out', fill: 'backwards' });
	});
}
document.addEventListener('qf:door', warmUp);
if (root.classList.contains('door-open')) { try { localStorage.setItem('rtm.warm', 'yes'); } catch (e) { /* nothing to remember */ } }

/* ---------------------------------------------------------------- the back panel (PLAN sections 3, 4, 20) */
var LOOKS = {
	house: { id: 'paint', o: { colours: '#ff4fa3 #ffc857 #8be9ff #2a0f4a', speed: 0.3, swirl: 0.5, light: 0.7 } },
	sun: { id: 'paint', o: { colours: '#ffb000 #ff7f50 #ffe29a #6b1d3a', speed: 0.4, light: 0.8 } },
	star: { id: 'lasers', o: { colours: '#8be9ff #ffffff #3ad8ff', threads: 5, speed: 0.4, glow: 0.6, light: 0.8, trails: 'Short' } },
	moon: { id: 'night', o: { tint: 'Blue', stars: 150 } },
	lovers: { id: 'glass', o: { colours: '#ff4f9a #b46cff #ff8fbf #5a1d7a', pattern: 'Rose', panes: 5, speed: 0.35, light: 0.75 } },
	strength: { id: 'lissajous', o: { colours: '#ff4a3a #ffb347 #ff7a5a', pattern: '2:3', figures: '2', speed: 0.35, light: 0.85, trails: 'Short' }, kaleido: true },
	jackpot: { id: 'paint', o: { colours: '#e5b93c #fff4d6 #b8860b #3a2a08', style: 'Marble', speed: 0.4, light: 0.8 } },
	wild: { id: 'paint', o: { colours: '#ff2bd6 #00f5ff #b4ff00 #7a00ff', speed: 0.45, light: 0.75 } }
};
var made = {};
function look(name) {
	if (made[name]) return made[name];
	var L = LOOKS[name] || LOOKS.house;
	made[name] = { p: LVM.make('backdrop', L.id, L.o, 7 + name.length), k: L.kaleido ? LVM.make('mangle', 'kaleidoscope', {}, 11) : null };
	return made[name];
}
var panel = $('backglass'), bgc = null, bgx = null, base = null, vis = null, kal = null, baseDirty = true;
var cur = 'house', prev = null, mix = 1, bgDirty = true, bgW = 0, bgH = 0, bgDesk = false;
var shift = { x: 0, y: 0, tx: 0, ty: 0 };
function setLook(name) {
	if (!LOOKS[name] || name === cur) return;
	prev = cur; cur = name; mix = 0; bgDirty = true;
}
function sizePanel() {
	if (!panel || !bgc) return;
	bgDesk = desk();
	var r = panel.getBoundingClientRect(), pad = 10, res = bgDesk ? Math.min(DPR, 1.25) : Math.min(DPR, 1) * 0.6;
	var w = Math.max(32, Math.round((r.width + 2 * pad) * res)), h = Math.max(32, Math.round((r.height + 2 * pad) * res));
	if (w === bgW && h === bgH) return;
	bgW = w; bgH = h;
	[bgc, base, vis, kal].forEach(function (c) { c.width = w; c.height = h; });
	baseDirty = true; bgDirty = true;
}
// Clive's painting stands under the visual once he sends it (the switch "painting"); until then a code-drawn back glass:
// a dark art deco panel with gold rays, a double gold border and the five emblems, faint.
var painting = null;
if (on('painting')) {
	painting = new Image();
	painting.onload = function () { painting.ready = true; baseDirty = true; };
	painting.src = desk() ? 'art/backglass-wide.webp' : 'art/backglass-tall.webp';
}
function drawBase() {
	var x = base.getContext('2d'), w = base.width, h = base.height, s = Math.min(w, h) / 300;
	x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
	if (painting && painting.ready) {
		var k = Math.max(w / painting.width, h / painting.height), pw = painting.width * k, ph = painting.height * k;
		x.drawImage(painting, (w - pw) / 2, (h - ph) / 2, pw, ph);
		return;
	}
	var cx = w / 2, cy = h * 0.42, g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(w, h) * 0.6);
	g.addColorStop(0, '#2a0f4a'); g.addColorStop(0.55, '#0b0820'); g.addColorStop(1, '#05040f');
	x.fillStyle = g; x.fillRect(0, 0, w, h);
	var R = Math.hypot(w, h), n = 28;
	for (var i = 0; i < n; i++) {
		var a0 = i / n * 6.2832, a1 = (i + 0.5) / n * 6.2832;
		x.fillStyle = 'rgba(201,162,74,' + (i % 2 ? 0.03 : 0.06) + ')';
		x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); x.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); x.closePath(); x.fill();
	}
	x.strokeStyle = 'rgba(201,162,74,.45)'; x.lineWidth = Math.max(1, 1.5 * s);
	x.strokeRect(12 * s, 12 * s, w - 24 * s, h - 24 * s);
	x.strokeStyle = 'rgba(201,162,74,.22)';
	x.strokeRect(18 * s, 18 * s, w - 36 * s, h - 36 * s);
	[[12, 12], [w / s - 12, 12], [12, h / s - 12], [w / s - 12, h / s - 12]].forEach(function (c) {
		for (var r = 10; r <= 30; r += 10) { x.beginPath(); x.arc(c[0] * s, c[1] * s, r * s, 0, 6.2832); x.strokeStyle = 'rgba(201,162,74,' + (0.3 - r / 150) + ')'; x.stroke(); }
	});
	var faces = ['sun', 'star', 'moon', 'lovers', 'strength'], rad = Math.min(w, h) * 0.34, size = Math.min(w, h) * 0.11;
	x.globalAlpha = 0.3;
	faces.forEach(function (f, i) {
		var img = symbol(f, '#c9a24a'), a = Math.PI * (1.15 + 0.7 * i / 4);
		if (img.ready) x.drawImage(img, cx + Math.cos(a) * rad - size / 2, cy + Math.sin(a) * rad - size / 2, size, size);
	});
	x.globalAlpha = 1;
}
// one look drawn onto the hidden canvas `vis` (Strength: the Lissajous figure seen through the kaleidoscope, onto `kal`)
function drawLook(name, f) {
	var L = look(name), x = vis.getContext('2d'), w = vis.width, h = vis.height;
	x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
	x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
	if (L.p) L.p.draw(x, w, h, f);
	if (!L.k) return vis;
	var y = kal.getContext('2d');
	y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; y.globalCompositeOperation = 'source-over';
	y.fillStyle = '#000'; y.fillRect(0, 0, w, h);
	// a mangle is handed the picture with the context already moved to its middle: draw(ctx, img, sw, sh, dw, dh, e)
	y.save(); y.translate(w / 2, h / 2);
	try { L.k.def.draw(y, vis, w, h, w, h, { k: 0.5, t: f.reduce ? 0 : f.t, seed: 11 }); } catch (e) { /* skipped */ }
	y.restore();
	return kal;
}
if (panel && on('fx')) {
	bgc = document.createElement('canvas');
	bgc.className = 'bgfx';
	bgc.setAttribute('aria-hidden', 'true');
	panel.appendChild(bgc);
	bgx = bgc.getContext('2d');
	base = document.createElement('canvas'); vis = document.createElement('canvas'); kal = document.createElement('canvas');
	sizePanel();
	if (window.ResizeObserver) new ResizeObserver(sizePanel).observe(panel);
	window.addEventListener('resize', sizePanel);
	job(function (t, dt) {
		var calm = still();
		if (mix < 1) { mix = Math.min(1, mix + dt / 1.6); bgDirty = true; }
		// the depth: on a computer the panel and its reflection move a little with the mouse
		var moved = false;
		if (bgDesk && on('depth') && !calm) {
			shift.x += (shift.tx - shift.x) * Math.min(1, dt * 4); shift.y += (shift.ty - shift.y) * Math.min(1, dt * 4);
			bgc.style.transform = 'translate(' + shift.x.toFixed(2) + 'px,' + shift.y.toFixed(2) + 'px)';
			moved = Math.abs(shift.tx - shift.x) > 0.05;
		}
		if (calm && !bgDirty && !baseDirty) return;           // Less motion: one still picture, redrawn only when it changes
		if (baseDirty) { baseDirty = false; drawBase(); }
		bgDirty = false;
		var f = { t: t, reduce: calm, bass: pulse, mid: 0.35, high: 0.3, drive: pulse, wave: null, bands: null, lite: !bgDesk };
		var w = bgc.width, h = bgc.height, x = bgx, a = bgDesk ? 0.85 : 0.5;
		x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
		x.drawImage(base, 0, 0);
		x.globalCompositeOperation = 'screen';
		if (prev && mix < 1) { x.globalAlpha = a * (1 - ease(mix)); x.drawImage(drawLook(prev, f), 0, 0); }
		x.globalAlpha = a * (prev && mix < 1 ? ease(mix) : 1); x.drawImage(drawLook(cur, f), 0, 0);
		x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
		if (!bgDesk) { x.fillStyle = 'rgba(5,4,15,.42)'; x.fillRect(0, 0, w, h); }   // on a phone the words sit over it: kept dim
		if (on('glass')) {
			// the glass: a faint diagonal reflection that drifts against the mouse
			var ox = -shift.x * 2 * (w / 300), gr = x.createLinearGradient(ox + w * 0.1, 0, ox + w * 0.9, h);
			gr.addColorStop(0.28, 'rgba(255,255,255,0)'); gr.addColorStop(0.36, 'rgba(255,255,255,.07)'); gr.addColorStop(0.44, 'rgba(255,255,255,0)');
			gr.addColorStop(0.6, 'rgba(255,255,255,0)'); gr.addColorStop(0.64, 'rgba(255,255,255,.035)'); gr.addColorStop(0.68, 'rgba(255,255,255,0)');
			x.fillStyle = gr; x.fillRect(0, 0, w, h);
		}
		if (prev && mix >= 1) prev = null;
		if (moved) bgDirty = true;
	}, 30);
	window.addEventListener('pointermove', function (e) {
		if (!bgDesk || e.pointerType === 'touch' || still() || !on('depth')) return;
		shift.tx = (e.clientX / window.innerWidth - 0.5) * -14;
		shift.ty = (e.clientY / window.innerHeight - 0.5) * -10;
		var reels = $('reels');
		if (reels && on('glass')) reels.style.setProperty('--mx', (-shift.tx * 1.5).toFixed(1));
	}, { passive: true });
}

/* ---------------------------------------------------------------- the LED displays: the ticker and the advisory */
var LED = LVM.pieces.words && LVM.pieces.words.ledticker, PACE = 24;
var LED_O = LED ? LED.options.reduce(function (o, d) { o[d.key] = d.def; return o; }, {}) : null;
function Board(box, colour, opts) {
	var b = { box: box, colour: colour, cur: null, prev: null, end: 0, list: [], i: 0, c: null, x: null, w: 0, h: 0, sr: null, words: '' };
	var O = LED_O;
	if (opts) { O = {}; Object.keys(LED_O).forEach(function (k) { O[k] = LED_O[k]; }); Object.keys(opts).forEach(function (k) { O[k] = opts[k]; }); }
	box.classList.add('lit');
	b.c = document.createElement('canvas');
	b.c.setAttribute('aria-hidden', 'true');
	b.sr = document.createElement('span');
	b.sr.className = 'sr';
	box.appendChild(b.sr);
	box.appendChild(b.c);
	b.x = b.c.getContext('2d');
	function size() {
		var w = Math.round(box.clientWidth * DPR), h = Math.round(box.clientHeight * DPR);
		if (w && h && (w !== b.w || h !== b.h)) { b.w = b.c.width = w; b.h = b.c.height = h; }
	}
	size();
	if (window.ResizeObserver) new ResizeObserver(size).observe(box);
	b.say = function (lines) {
		var words = lines.join(' ');
		if (words === b.words) return;
		b.words = words; b.list = lines.slice(); b.i = 0; b.R0 = null;
		b.sr.textContent = lines.join(' ');
		b.next(T);
	};
	// THE TAPE: each group is one line, a star, and the line after it. When the next line has reached the place the first
	// one started from, a new group starts with that line in the same place, so the words run on with no gap and no jump.
	// A new set of words (say) comes in from about two thirds along while the old set eases out.
	b.next = function (t) {
		var k = b.list.length;
		if (!k || !b.w) return;
		var a = b.list[b.i % k], c = b.list[(b.i + 1) % k];
		b.i++;
		var texts = [a, '*', c], g = { texts: texts, marks: null, start: t };
		var L = LED.kit.lay(g), sh = b.h * 0.8, n = Math.max(12, Math.floor(b.w * 0.94 / (sh / 9))), lead = Math.round(n * 0.25);
		if (b.R0 === null) b.R0 = -Math.round((n - lead) * 0.6);
		var t0 = t - b.R0 / PACE, at = 0;
		g.marks = texts.map(function (tx) { return LVM.wordsOf(tx).map(function () { return t0 + L.words[at++].x / PACE; }); });
		b.prev = b.cur; b.cur = g;
		b.end = t + L.words[LVM.wordsOf(a).length + 1].x / PACE;
	};
	b.draw = function (t) {
		if (!b.cur || !b.w) { if (b.list.length && b.w && !b.cur) b.next(t); return; }
		if (t >= b.end) b.next(t);
		var x = b.x;
		x.setTransform(1, 0, 0, 1, 0, 0);
		x.clearRect(0, 0, b.w, b.h);
		var f = { t: t, reduce: still(), band: true, group: { cur: b.cur, prev: b.prev } };
		try { LED.draw.call({}, x, b.w, b.h, f, O, { colour: b.colour }); } catch (e) { /* skipped */ }
	};
	return b;
}
var ticker = null, advisory = null;
var HOUSE_LINES = ['LIVE FROM THE DEPARTMENT: THE REELS ARE TURNING', 'IT PAYS OUT IN SONGS, NEVER MONEY', 'EVERY PULL WINS SOMETHING', 'THE SONG PLAYS RIGHT HERE, THEN A CARD POPS OUT'];
// THE NUGGETS, a stand-in set until leg 7: only the examples in PLAN section 16, and the Department's own plain advice.
// Never a promise of a real outcome, and nothing urges another pull when the credits are low or out.
var TICKER_LINES = HOUSE_LINES;
// Leg 6: approved card messages from the feed (crowd.js reads each through the gate again first). None: the house lines.
function setTicker(lines) {
	TICKER_LINES = lines && lines.length ? lines : HOUSE_LINES;
	if (ticker && !attract) ticker.say(TICKER_LINES);
	var run = !ticker && $('ticker') && $('ticker').querySelector('.run');
	if (run) {
		var words = TICKER_LINES.join(' ◆ ') + ' ◆ ';
		run.children[0].textContent = words;
		if (run.children[1]) run.children[1].textContent = words;
	}
}
// Leg 7: the nuggets come from public/nuggets.js (about 100, each tagged with its moment). This small set stands in
// only if that file did not load.
var NUGGETS = window.QF_NUGGETS || {
	idle: ['GAMBLE RESPONSIBLY. STAKE ONLY WHAT YOU CAN AFFORD TO FEEL.', 'JACKPOTS ARE PAID IN GOOSEBUMPS.', 'EVERY PULL WINS A SONG. SKIP IS FREE.'],
	pull: ['STIMULUS IN. RESPONSE PENDING.'],
	win: ['STIMULUS DELIVERED. PRESS PLAY ON THE SCREEN.', 'SKIP IS FREE. LISTENING IS FREER.'],
	many: ['SUNK COST FALLACY NOT ACCEPTED: EVERY SPIN FORGETS THE LAST.'],
	dark: ['EMOTIONAL WEATHER: OVERCAST. VISIBILITY: IMPROVING.'],
	low: ['GAMBLE RESPONSIBLY. STAKE ONLY WHAT YOU CAN AFFORD TO FEEL.'],
	rest: ['THE MACHINE IS RESTING. SO SHOULD YOU. GO AND LIVE IT.'],
	night: ['NIGHT SHIFT: THE DEPARTMENT IS ON DUTY, QUIETLY.']
};
// A few lines for the moment, in a fresh order, chosen once each time the moment changes (so the tape is not restarted
// by every small event). Now and then, when the machine is idle, a pearl from Clive's microbooks joins them (pearls.js).
var pickedFor = '', picked = [];
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function nuggetsFor(m) {
	if (m === pickedFor && picked.length) return picked;
	var list = NUGGETS[m] || NUGGETS.idle;
	picked = shuffle(list).slice(0, 4);
	if ((m === 'idle' || m === 'many' || m === 'night') && window.QF && QF.pearls && Math.random() < 0.5) {
		var p = QF.pearls.ledLine();
		if (p) picked.splice(1 + Math.floor(Math.random() * picked.length), 0, p);
	}
	pickedFor = m;
	return picked;
}
if (LED && on('led_ticker')) {
	var tb = $('ticker'), ab = $('advisory');
	if (tb) { ticker = Board(tb, '#8be9ff'); ticker.say(TICKER_LINES); }
	// Leg 7: the advisory is drawn a little brighter and in square lights, which read more clearly on a phone (brief 07).
	if (ab) { advisory = Board(ab, '#ffd98a', { lights: 'Square' }); advisory.say(nuggetsFor('idle')); }
	job(function (t) { if (ticker) ticker.draw(t); if (advisory) advisory.draw(t); }, 30);
}

/* ---------------------------------------------------------------- what is happening: the moment, the advisory, the odds board */
var spins = 0, won = false, songOn = false, spinning = false, afterDark = false;
function credits() { return QF.credits && on('credits') ? QF.credits.get() : 30; }
// Leg 7: the moments are the tags in public/nuggets.js. Resting and low credits come first, so nothing that asks for
// another pull can show when the credits are low or out. The night shift is midnight to 06:00 on the visitor's clock.
function night() { var h = new Date().getHours(); return h < 6; }
function moment() {
	if (credits() < 1) return 'rest';
	if (spinning) return 'pull';
	if (songOn || cabinet.classList.contains('songon')) return 'win';
	if (afterDark) return 'dark';
	if (credits() <= 2) return 'low';
	if (night()) return 'night';
	if (spins >= 4) return 'many';
	return 'idle';
}
var dealtNow = false; // a card was dealt since the last spin: the odds board shows the set's count
function setCount() {
	try { var s = JSON.parse(window.localStorage.getItem('rtm.set')) || {}, c = s.cards || {}; return ['sun', 'star', 'moon', 'lovers', 'strength'].filter(function (g) { return c[g] && c[g].n > 0; }).length; } catch (e) { return 0; }
}
var tiles = Array.prototype.slice.call(document.querySelectorAll('#odds .tile'));
function setTile(i, k, v, cls) {
	var tile = tiles[i];
	if (!tile) return;
	var ke = tile.querySelector('.k'), ve = tile.querySelector('.v');
	if (ke.textContent === k && ve.textContent === v) return;
	tile.classList.add('swap');
	setTimeout(function () {
		ke.textContent = k; ve.textContent = v; ve.className = 'v ' + cls;
		tile.classList.remove('swap');
	}, 380);
}
function update() {
	var m = moment();
	if (advisory && on('nuggets')) advisory.say(nuggetsFor(m));
	if (!on('odds_board')) return;
	// THE ODDS BOARD (PLAN section 16, leg 7): the first and third tiles change with what the player does. None of them
	// grows with the number of spins: nothing here says the next pull is more likely to give anything.
	var song = songOn || cabinet.classList.contains('songon');
	if (song) setTile(0, 'ODDS OF AN EPIPHANY', 'IMMINENT', 'v-green');
	else if (afterDark) setTile(0, 'EMOTIONAL WEATHER', 'OVERCAST', 'v-silver');
	else if (m === 'night') setTile(0, 'NIGHT SHIFT', 'ON DUTY', 'v-silver');
	else setTile(0, 'ODDS OF AN EPIPHANY', won ? 'LIKELY' : 'IMPROVING', 'v-green');
	var c = credits();
	if (c < 1) setTile(2, 'MACHINE STATUS', 'RESTING', 'v-amber');
	else if (c <= 2) setTile(2, 'RESERVES OF CURIOSITY', 'LOW', 'v-amber');
	else if (dealtNow && on('set_five')) setTile(2, 'STIMULUS RECEIVED', setCount() + ' OF 5', 'v-amber');
	else if (m === 'many') setTile(2, 'SUNK COST', 'NOT ACCEPTED', 'v-amber');
	else setTile(2, 'PAYOUT RATE', '100% TRUTH', 'v-amber');
}
document.addEventListener('qf:spin', function () { spins++; spinning = true; afterDark = false; songOn = false; dealtNow = false; leaveAttract(); update(); });
document.addEventListener('qf:win', function (e) {
	var d = e.detail || {}, out = d.out || {};
	spinning = false; won = true;
	setMood(out.kind === 'jackpot' ? 'jackpot' : out.kind === 'genre' ? out.genre : 'wild');
	// the symbols on the line finish growing first (machine.js settles them over 0.35 s), then they burst
	if (d.song) setTimeout(burst, 250);
	update();
});
document.addEventListener('qf:song', function (e) {
	var d = e.detail || {};
	songOn = d.state === 'ready' || d.state === 'playing' || d.state === 'paused';
	if (d.state === 'ended' || d.state === 'skipped') { songOn = false; afterDark = !!(d.song && d.song.dark); }
	update();
});
document.addEventListener('qf:credits', update);
document.addEventListener('qf:rest', update);
document.addEventListener('qf:card', function (e) {
	songOn = false; var d = e.detail || {};
	if (d.song && d.song.dark && !d.again) afterDark = true;
	if (!d.again && !d.gift) dealtNow = true;
	setTimeout(update, 0); // after crowd.js has stamped the set
	cardWords(d);
});

/* ---------------------------------------------------------------- attract mode (PLAN section 11) */
// After 20 seconds with nothing pressed, and only while the machine could play (never while it rests, nothing pushes):
// the back panel cycles the five cards' visuals, the reels drift a little, the ticker reads INSERT CURIOSITY, the lever glows.
var lastPoke = performance.now(), attract = false, attractLvl = 0, attractAt = 0, attractI = 0;
function poke() { lastPoke = performance.now(); if (attract) leaveAttract(); }
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (n) { window.addEventListener(n, poke, { passive: true, capture: true }); });
window.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') poke(); }, { passive: true });
function canAttract() {
	return on('attract') && root.classList.contains('door-open') && !QF.machine.isBusy() && !QF.machine.isPaused() && !songOn &&
		QF.machine.canSpin() && !document.querySelector('.panel:target') && $('deal') && $('deal').hidden;
}
function enterAttract() {
	attract = true; attractAt = T; attractI = 0;
	cabinet.classList.add('attract');
	if (ticker) ticker.say(['INSERT CURIOSITY']);
	if (!still()) setLook(RAINBOW[0]);
}
function leaveAttract() {
	if (!attract) return;
	attract = false;
	cabinet.classList.remove('attract');
	if (ticker) ticker.say(TICKER_LINES);
	setLook(mood === 'house' || !LOOKS[mood] ? 'house' : mood);
}
var knob = document.querySelector('#lever .knob'), reelEls = Array.prototype.slice.call(document.querySelectorAll('#reels .reel'));
job(function (t, dt) {
	if (!attract && performance.now() - lastPoke > 20000 && canAttract()) enterAttract();
	else if (attract && !canAttract()) leaveAttract();
	if (attract && !still() && t - attractAt > 7) { attractAt = t; attractI = (attractI + 1) % RAINBOW.length; setLook(RAINBOW[attractI]); }
	var target = attract && !still() ? 1 : 0;
	if (attractLvl === 0 && target === 0) return;
	attractLvl += (target - attractLvl) * Math.min(1, dt * 1.5);
	if (attractLvl < 0.002 && !target) attractLvl = 0;
	if (knob) knob.style.setProperty('--lv', (attractLvl * (0.5 + 0.5 * Math.sin(t * 2.1))).toFixed(3));
	reelEls.forEach(function (r, i) {
		var s = r.querySelector('.strip');
		if (s) s.style.translate = attractLvl ? '0 ' + (attractLvl * 3 * Math.sin(t * 0.55 + i * 2.1)).toFixed(2) + '%' : '';
	});
}, 30);
document.addEventListener('qf:spin', function () { attractLvl = 0; reelEls.forEach(function (r) { var s = r.querySelector('.strip'); if (s) s.style.translate = ''; }); if (knob) knob.style.setProperty('--lv', '0'); });

/* ---------------------------------------------------------------- the win show: the reels burst into stars (PLAN section 5) */
// exits/stars.js from Fly By Words: the three symbols on the line break into pieces that fly out and become small soft
// stars, over 1.3 s, before the curtains come down. Under Less motion it is left out. It sits UNDER the stage (z-index),
// and is gone before the player arrives.
var STARS = LVM.inPairs && LVM.inPairs.stars;
function burst() {
	if (!STARS || !on('win_stars') || still()) return;
	var screen = $('screen'), old = screen && screen.querySelector('.burst');
	if (!screen) return;
	if (old) old.remove();
	var r = screen.getBoundingClientRect(), w = Math.round(r.width * DPR), h = Math.round(r.height * DPR);
	if (!w || !h) return;
	var c = document.createElement('canvas'), src = document.createElement('canvas');
	c.className = 'burst'; c.setAttribute('aria-hidden', 'true');
	c.width = src.width = w; c.height = src.height = h;
	var sx = src.getContext('2d');
	Array.prototype.forEach.call(screen.querySelectorAll('.reel .strip .cell:nth-child(2) .sym'), function (el) {
		var face = (el.getAttribute('class').match(/c-([a-z]+)/) || [])[1], q = el.getBoundingClientRect(), img = symbol(face, SYM_COLOURS[face] || '#ffffff');
		if (img.ready) sx.drawImage(img, (q.left - r.left) * DPR, (q.top - r.top) * DPR, q.width * DPR, q.height * DPR);
	});
	screen.appendChild(c);
	var x = c.getContext('2d'), t0 = -1, LEN = 1.2;
	var j = job(function (t) {
		if (t0 < 0) t0 = t;
		var k = (t - t0) / LEN;
		if (k >= 1 || !c.isConnected) { j.dead = true; c.remove(); return; }
		x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
		try { STARS.exit(x, w, h, k, null, src); } catch (e) { j.dead = true; c.remove(); }
	});
}

/* ---------------------------------------------------------------- the card's words in neon (PLAN section 5) */
// words-neon.js from Fly By Words: the sender's message as tube lettering in a small neon sign set into the card, each word
// lighting up in turn as the card turns over ("Light up as sung"), in the card's own colour. The words stay in the page for
// screen readers; the sign is drawn over the same place. Under Less motion every word is lit at once. If the message would
// come out smaller than 10.5 px, the plain words stay instead.
var NEON = LVM.pieces.words && LVM.pieces.words.neon;
var CARD_COLOUR = { sun: '#ffb84d', star: '#7fd8ef', moon: '#c9d1ff', lovers: '#ff8fbf', strength: '#ff8a70', jackpot: '#e5b93c' };
var neon = { c: null, job: null, g: null, colour: '#ffffff' };
var FACE = 'ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", Verdana, sans-serif';
// the size the sign will give the words (the same fitting as words-neon.js), to keep them readable
function neonSize(x, text, bw, bh) {
	var fs = U.clamp(Math.min(bw * 0.17, bh * 0.44), 12, 150);
	for (var tries = 0; tries < 12; tries++) {
		x.font = '700 ' + fs.toFixed(2) + 'px ' + FACE;
		var words = text.split(' '), rows = 1, row = '';
		for (var i = 0; i < words.length; i++) {
			var tr = row ? row + ' ' + words[i] : words[i];
			if (row && x.measureText(tr).width > bw) { rows++; row = words[i]; } else row = tr;
		}
		if (rows * fs * 1.3 <= bh || fs <= 12) break;
		fs = Math.max(12, fs * 0.86);
	}
	return fs;
}
function stopNeon() {
	if (neon.job) neon.job.dead = true;
	neon.job = null;
	var w = $('card-words');
	if (w) w.classList.remove('neoned');
	if (neon.c) neon.c.hidden = true;
}
function cardWords(d) {
	stopNeon();
	var front = $('card-front'), words = $('card-words');
	if (!NEON || !on('card_words') || !front || !words || !d.song) return;
	var text = String(d.song.card || '').trim();
	if (!text) return;
	if (!neon.c) { neon.c = document.createElement('canvas'); neon.c.className = 'neonc'; neon.c.setAttribute('aria-hidden', 'true'); front.appendChild(neon.c); }
	var c = neon.c;
	words.classList.add('neoned');
	var W = words.offsetWidth, H = words.offsetHeight, cw = W / 0.92, ch = H / 0.84;
	c.style.width = cw + 'px'; c.style.height = ch + 'px';
	c.style.left = (words.offsetLeft - (cw - W) / 2) + 'px'; c.style.top = (words.offsetTop - (ch - H) / 2) + 'px';
	var w = c.width = Math.round(cw * DPR), h = c.height = Math.round(ch * DPR), x = c.getContext('2d');
	var ow = w * 0.92, oh = h * 0.84, pad = Math.min(ow, oh) * 0.14;
	if (neonSize(x, text, ow - 2 * pad, oh - 2 * pad) / DPR < 10.5) { words.classList.remove('neoned'); return; }
	c.hidden = false;
	var lag = still() || d.again ? 0.15 : 1.2, n = LVM.wordsOf(text).length, step = Math.min(0.16, 2.6 / Math.max(1, n)), t0 = T + lag;
	var g = { texts: [text], marks: [LVM.wordsOf(text).map(function (wd, i) { return t0 + 0.45 + i * step; })], start: t0 };
	var colour = CARD_COLOUR[d.kind === 'jackpot' ? 'jackpot' : d.song.genre] || '#ffffff';
	var o = { colour: 'Pink', frame: 'Rounded', sing: 'Brighten' };
	neon.job = job(function (t) {
		x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
		// the dark glass behind the sign (the same rounded shape as its frame), so the tubes read on the cream card
		var a = ease((t - t0) / 0.5), r = Math.min(ow, oh) * 0.2, X = (w - ow) / 2, Y = h / 2 - oh / 2;
		if (a <= 0) return;
		x.globalAlpha = a; x.fillStyle = '#140c2a';
		x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + ow, Y, X + ow, Y + oh, r); x.arcTo(X + ow, Y + oh, X, Y + oh, r); x.arcTo(X, Y + oh, X, Y, r); x.arcTo(X, Y, X + ow, Y, r); x.closePath(); x.fill();
		x.globalAlpha = 1;
		try { NEON.draw.call({}, x, w, h, { t: t, reduce: still(), band: true, drive: 0.5, dpr: 1, group: { cur: g, prev: null } }, o, { colour: colour }); } catch (e) { stopNeon(); }
	}, still() ? 4 : 30);
}

/* ---------------------------------------------------------------- the card's dust exit (PLAN section 5) */
// exits/dust.js from Fly By Words: the card crumbles into grains from the left and a breeze carries them off to the right
// and up. The grains are pieces of a picture of the card drawn here in code. player.js asks for it when the card is closed;
// under Less motion, or with the switch off, it answers null and the card fades as before.
var DUST = LVM.inPairs && LVM.inPairs.dust;
function wrapText(x, text, maxW) {
	var out = [], row = '';
	String(text || '').split(/\s+/).forEach(function (wd) { var tr = row ? row + ' ' + wd : wd; if (row && x.measureText(tr).width > maxW) { out.push(row); row = wd; } else row = tr; });
	if (row) out.push(row);
	return out;
}
function cardPicture(tarot, d) {
	var front = $('card-front'), W = tarot.offsetWidth, H = tarot.offsetHeight, R = 6, PW = W + 2 * R, PH = H + 2 * R;
	var SW = PW * 1.6, SH = PH * 1.35, top = SH - PH;
	var c = document.createElement('canvas');
	c.width = Math.round(SW * d); c.height = Math.round(SH * d);
	var x = c.getContext('2d'), gold = tarot.classList.contains('gold') ? '#e5b93c' : '#c9a24a';
	x.scale(d, d); x.translate(0, top);
	function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
	rr(0, 0, PW, PH, 18); x.fillStyle = gold; x.fill();
	rr(1, 1, PW - 2, PH - 2, 17); x.fillStyle = '#1a1640'; x.fill();
	var g = x.createLinearGradient(0, R, 0, R + H); g.addColorStop(0, '#fbf3e2'); g.addColorStop(1, '#efe1c4');
	rr(R, R, W, H, 14); x.fillStyle = g; x.fill(); x.lineWidth = 2; x.strokeStyle = gold; x.stroke();
	x.translate(R, R);
	x.textAlign = 'center'; x.textBaseline = 'top';
	var fr = front.getBoundingClientRect();
	Array.prototype.forEach.call(front.children, function (el) {
		if (el.tagName.toLowerCase() === 'svg') {
			// an SVG has no offset box: its place is read from the screen (the card's small tilt makes this a pixel or two out)
			var q = el.getBoundingClientRect(), face = ($('card-use').getAttribute('href') || '').replace('#s-', ''), img = symbol(face, SYM_COLOURS[face] || '#2a2140');
			if (img.ready) x.drawImage(img, q.left - fr.left, q.top - fr.top, q.width, q.height);
			return;
		}
		if (el.hidden || !el.offsetHeight) return;
		var L = el.offsetLeft, Tp = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight, cs = getComputedStyle(el);
		if (el === neon.c) { x.drawImage(el, L, Tp, w, h); return; }
		if (el.classList.contains('neoned')) return;
		x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
		x.fillStyle = cs.color;
		var lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
		wrapText(x, el.textContent, w + 2).forEach(function (line, i) { x.fillText(line, L + w / 2, Tp + i * lh + (lh - parseFloat(cs.fontSize)) / 2); });
	});
	return { c: c, PW: PW, PH: PH, SW: SW, SH: SH, top: top };
}
function dust(tarot) {
	if (!DUST || !on('card_dust') || still() || !tarot || !tarot.offsetWidth) return null;
	var d = Math.min(DPR, 2), pic;
	try { pic = cardPicture(tarot, d); } catch (e) { return null; }
	var r = tarot.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
	var c = document.createElement('canvas');
	c.className = 'dustc'; c.setAttribute('aria-hidden', 'true');
	c.width = pic.c.width; c.height = pic.c.height;
	c.style.width = pic.SW + 'px'; c.style.height = pic.SH + 'px';
	c.style.left = (cx - pic.PW / 2) + 'px'; c.style.top = (cy - pic.PH / 2 - pic.top) + 'px';
	c.style.transformOrigin = (pic.PW / 2) + 'px ' + (pic.top + pic.PH / 2) + 'px';
	document.body.appendChild(c);
	var x = c.getContext('2d'), w = c.width, h = c.height;
	DUST.exit(x, w, h, 0, null, pic.c);
	tarot.style.transition = 'opacity .3s ease';
	tarot.style.opacity = '0';
	return new Promise(function (done) {
		var t0 = -1, LEN = 0.95;
		var j = job(function (t) {
			if (t0 < 0) t0 = t;
			var k = (t - t0) / LEN;
			if (k >= 1) { j.dead = true; c.remove(); stopNeon(); done(); return; }
			x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
			try { DUST.exit(x, w, h, k, null, pic.c); } catch (e) { j.dead = true; c.remove(); done(); }
		});
		// if the page is hidden mid-way, the loop stops: the card still goes
		setTimeout(function () { if (!j.dead) { j.dead = true; c.remove(); stopNeon(); done(); } }, 2500);
	});
}

/* ---------------------------------------------------------------- switch it on */
QF.life = {
	dust: dust,
	mood: function () { return mood; },
	look: function () { return cur; },
	beat: function () { return { on: beat.on, bpm: beat.bpm, period: beat.on ? beatPeriod(beat.bpm) : 4 }; },
	attract: function () { return attract; },
	clock: function () { return T; },
	stopWords: stopNeon,
	ticker: setTicker,
	still: still,
	pearlsInSongs: pearlsInSongs
};
document.addEventListener('qf:spin', stopNeon);

/* ---------------------------------------------------------------- the pearls (leg 7, PLAN section 17) */
// The pearls and the script that shows them are fetched only after the first pull (tools/late-load.txt): they are first
// seen on the curtains, which come down after a pull. "Pearls during songs" (How it works) is off to begin with and is
// remembered on the device (rtm.pearlsongs).
function pearlsInSongs() { try { return window.localStorage.getItem('rtm.pearlsongs') === '1'; } catch (e) { return false; } }
var pearlKey = $('pearl-songs');
if (pearlKey && on('pearls')) {
	pearlKey.checked = pearlsInSongs();
	var row = pearlKey.closest('.pearlrow');
	if (row) row.hidden = false;
	pearlKey.addEventListener('change', function () {
		try { window.localStorage.setItem('rtm.pearlsongs', pearlKey.checked ? '1' : '0'); } catch (e) { /* kept for this visit only */ }
	});
}
var pearlsAsked = false;
function loadPearls() {
	if (pearlsAsked || !on('pearls')) return;
	pearlsAsked = true;
	var a = document.createElement('script');
	a.src = 'pearls.js?v=7';
	a.onload = function () { var b = document.createElement('script'); b.src = 'pearl-show.js?v=7'; document.head.appendChild(b); };
	document.head.appendChild(a);
}
document.addEventListener('qf:spin', loadPearls, { once: true });
update();
start();
})();
