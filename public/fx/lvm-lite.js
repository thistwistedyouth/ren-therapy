/* Qrious Fruity: lvm-lite, a small stand-in for the Fly By Words lyric maker's contract (leg 4, brief 04; docs/PLAN.md section 13).
   Written new for this site. The pieces copied from Fly By Words (the other files in this folder, docs/SOURCES.md) call
   LVM.piece(kind, id, { name, options, setup, draw }) and draw from a frame object f. This file gives them just enough to run:
     f.t       the time in seconds (this page's own clock, which stops while the page is hidden)
     f.seed    a fixed number, so the same look draws the same picture
     f.reduce  true under Less motion (each piece then draws one still picture)
     f.wave, f.bands   null: the page cannot listen to YouTube's player, so no sound is ever read
     f.bass, f.mid, f.high, f.drive   0 to 1, made from the song's BPM by life.js (a slow, smooth swell), never from sound
   The canvas and its size are handed to draw(ctx, w, h, f, o, m) in the canvas's own pixels. m is null, or { colour } for a words piece.
   What the real lyric maker has and this does not: WebGL (LVM.webgl answers null, so Paint swirl draws its plain canvas form),
   recorded moves (m.sum), the studio, the smoother and the stage. A line of words is held until the next one (LVM.HOLD is long). */
(function (G) {
	'use strict';
	var LVM = G.LVM = G.LVM || {};
	LVM.lite = true;
	LVM.pieces = LVM.pieces || { backdrop: {}, words: {}, fx: {}, mangle: {} };
	LVM.HOLD = 1e6;          // the real one fades a line after 6 seconds; here a line stays until the next is handed over
	LVM.MANGLE_DRAWS = 32;

	var U = LVM.util = {
		clamp: function (v, a, b) { return v < a ? a : v > b ? b : v; },
		lerp: function (a, b, k) { return a + (b - a) * k; },
		ease: function (k) { k = U.clamp(k, 0, 1); return k * k * (3 - 2 * k); },
		rng: function (seed) {
			var a = (seed | 0) || 1;
			return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
		},
		round3: function (v) { return Math.round(v * 1000) / 1000; },
		fade: function (age, life, inT, outT) { return U.ease(age / inT) * (1 - U.ease((age - (life - outT)) / outT)); },
		level: function (f, which) { return which === 'Middle' ? f.mid : which === 'Treble' ? f.high : which === 'All' ? f.drive : f.bass; },
		rgb: function (s) { return LVM.cleanPalette(s, '#ffffff').split(' ').map(function (c) { return [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255]; }); },
		hue: function (hex) { var c = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)], top = Math.max(c[0], c[1], c[2]); return top ? c.map(function (v) { return Math.round(v * 255 / top); }) : [255, 255, 255]; },
		triple: function (hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)].join(','); },
		// A made-up spectrum of 24 bands (no sound is read): each band sways slowly on its own, and stands still under Less motion.
		bands: function (f) {
			var out = [], t = (f && f.t) || 0, still = !!(f && f.reduce), lift = f && typeof f.bass === 'number' ? f.bass : 0.4;
			for (var k = 0; k < 24; k++) {
				var u = k / 23, h1 = frac(Math.sin(k * 12.9898) * 43758.5453), h2 = frac(Math.sin(k * 78.233) * 12345.678);
				var sway = still ? 0.7 + 0.3 * h1 : 0.72 + 0.28 * Math.sin(t * (0.5 + 1.1 * h2) + 6.2832 * h1);
				out.push(U.clamp((0.35 + 0.5 * lift) * (1.1 - 0.5 * u) * sway, 0, 1));
			}
			return out;
		}
	};
	function frac(v) { return v - Math.floor(v); }

	var HEX = /^#[0-9a-f]{6}$/;
	LVM.cleanPalette = function (v, def) {
		var out = (typeof v === 'string' ? v : '').toLowerCase().split(/[\s,]+/).filter(function (c) { return HEX.test(c); }).slice(0, 4);
		return out.length ? out.join(' ') : (def === undefined ? '' : def);
	};
	LVM.PALETTES = [
		{ name: 'Album', c: '#ff3e8a #ffb000 #00c2c7 #3b1c8c' },
		{ name: 'Ember', c: '#ff5a36 #ffb347 #ffe29a #6b1d3a' },
		{ name: 'Ocean', c: '#00e0ff #0077ff #7b5cff #06294a' },
		{ name: 'Neon', c: '#ff2bd6 #00f5ff #b4ff00 #7a00ff' }
	];

	// The registry: one call per piece. Kept as the piece gave it, with its options' defaults to hand.
	LVM.piece = function (kind, id, def) {
		if (!def || typeof def.draw !== 'function') throw new Error('LVM.piece(' + kind + ', ' + id + '): a piece needs a draw function');
		def.options = def.options || [];
		def.id = id; def.kind = kind;
		(LVM.pieces[kind] = LVM.pieces[kind] || {})[id] = def;
		return def;
	};
	// The exits and entrances (Stars, Dust): exit(ctx, w, h, k, f, src), k from 0 (whole) to 1 (gone).
	LVM.inPairs = LVM.inPairs || {};
	LVM.inPair = function (id, def) { LVM.inPairs[id] = { id: id, name: def.name || id, exit: def.exit, enter: def.enter }; return LVM.inPairs[id]; };

	// No WebGL here: a piece that asks draws its plain canvas form.
	LVM.webgl = function () { return null; };
	LVM.glProgram = function () { return null; };

	// Words: split a line into its words, and how lit a word is (it eases to lit over 0.4 s from its mark).
	LVM.wordsOf = function (text) { return String(text || '').split(/\s+/).filter(Boolean); };
	LVM.wordLit = function (marks, i, t) { var m = marks && marks[i]; return typeof m === 'number' ? U.ease((t - m) / 0.4) : 1; };

	// One piece, ready to draw: its options (the piece's defaults, then the ones given), and its own state for setup and draw
	// (a fresh object made from the piece itself, so a piece can call its own helpers, as Paint swirl calls this.plain).
	LVM.make = function (kind, id, given, seed) {
		var def = (LVM.pieces[kind] || {})[id];
		if (!def) return null;
		var o = {};
		def.options.forEach(function (d) { o[d.key] = d.def; });
		Object.keys(given || {}).forEach(function (k) { o[k] = given[k]; });
		var me = { def: def, o: o, seed: seed || 7, state: Object.create(def), w: 0, h: 0 };
		me.draw = function (ctx, w, h, f, m) {
			if ((w !== me.w || h !== me.h) && def.setup) { me.state = Object.create(def); def.setup.call(me.state, w, h, o, me.seed); }
			me.w = w; me.h = h;
			f.seed = me.seed;
			ctx.save();
			try { def.draw.call(me.state, ctx, w, h, f, o, m || null); } catch (e) { /* a piece that fails is skipped, never the page */ }
			ctx.restore();
		};
		return me;
	};
})(window);
