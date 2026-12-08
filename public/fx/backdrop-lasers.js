/* Backdrop: Laser threads (brief 134, the light show, slice 4; Clive chose it 2026-11-28). Thin glowing neon lines weaving across black,
   in the artist's own colours (one to four), swinging wider with the part of the sound the artist chooses.

   HOW IT IS DRAWN. Two to twelve threads run along the picture's longer side (left to right on a phone on its side, top to bottom on
   one held upright). Each is a sum of slow waves: its own two, and one it shares with the others, offset round them like the strands of
   a rope, so as Weave rises they gather in and twist round one another. The glow is drawn small (a quarter of the stage, on a hidden
   canvas) and laid on the stage, which softens it as a neon tube's glow is soft; the bright core of each thread is drawn sharp over it,
   part way to white as a neon tube's is. Where threads cross, their light adds.

   NOTHING FLASHES, AND THE SOUND NEVER CHANGES THE LIGHT. The sound swings the threads wider (where they lie), never brighter: Brightness
   and Glow are the artist's own settings. The music's numbers arrive smoothed (LVM.numbers), so a swing can only grow so fast.

   TRAILS are earlier moments of the same threads drawn fainter behind them, worked out from the song's time like the threads themselves:
   no frame is ever kept, so the same moment is the same picture and a seek or a pause cannot put it out. Speed is how far the waves
   travel in a second of the song; with recorded moves (brief 134, slice 2) the distance is worked out from the whole track (m.sum).
   Speed, Weave, Reacts, Glow and Brightness are LIVE sliders: read in draw only, and their moves can be recorded.

   Mirror: 2 folds the left half onto the right (top onto bottom when upright), 4 also draws each thread turned over, a little fainter.
   Less motion: one still picture (the threads as they stand at a moment chosen by the seed), and the sound moves nothing. */
(function () {
  var MAXN = 12, TAU = 6.2831853;
  function css(c, a) { return 'rgba(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ',' + LVM.util.round3(a) + ')'; }
  // a colour part way to white: the hot core of a neon tube
  function hot(c, k) { return [c[0] + (1 - c[0]) * k, c[1] + (1 - c[1]) * k, c[2] + (1 - c[2]) * k]; }
  // where thread i of n stands across the picture at u (0 to 1 along it) and moment T, in pixels from the middle line
  function across(th, i, n, u, T, wv, amp, S) {
    var base = ((i + 0.5) / n - 0.5) * S * 0.6 * (1 - 0.5 * wv);
    var braid = Math.sin(TAU * 1.15 * u - T * 1.3 + TAU * i / n);
    var wob = 0.6 * Math.sin(TAU * th.k1 * u + th.p1 + T * th.s1) + 0.4 * Math.sin(TAU * th.k2 * u + th.p2 - T * th.s2);
    return base + amp * (wv * braid + (1 - 0.5 * wv) * wob);
  }

  LVM.piece('backdrop', 'lasers', {
    name: 'Laser threads',
    order: 52,
    options: [
      { key: 'colours', label: 'Colours', type: 'palette', def: LVM.PALETTES[3].c },
      { key: 'threads', label: 'Threads', type: 'slider', min: 2, max: 12, step: 1, def: 6 },
      { key: 'speed', label: 'Speed', type: 'slider', min: 0.1, max: 2, step: 0.05, def: 0.6, live: true, std: 'speed' },
      { key: 'weave', label: 'Weave', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.6, live: true },
      { key: 'react', label: 'Reacts', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.6, live: true, std: 'react' },
      { key: 'drive', label: 'Moves with', type: 'choice', choices: ['Bass', 'Middle', 'Treble', 'All'], def: 'Bass' },
      { key: 'glow', label: 'Glow', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.5, live: true, std: 'glow' },
      { key: 'light', label: 'Brightness', type: 'slider', min: 0.3, max: 1, step: 0.05, def: 0.85, live: true, std: 'light' },
      { key: 'trails', label: 'Trails', type: 'choice', choices: ['Off', 'Short', 'Long'], def: 'Short' },
      { key: 'mirror', label: 'Mirror', type: 'choice', choices: ['Off', '2', '4'], def: 'Off' }
    ],
    setup: function (w, h, o, seed) {
      var rnd = LVM.util.rng(seed * 13 + 5), i;
      this.cols = LVM.util.rgb(o.colours);
      this.th = [];
      for (i = 0; i < MAXN; i++) this.th.push({ k1: 0.5 + rnd() * 0.9, p1: rnd() * TAU, s1: (0.6 + rnd() * 0.7) * (rnd() > 0.5 ? 1 : -1), k2: 1.4 + rnd() * 1.2, p2: rnd() * TAU, s2: 0.4 + rnd() * 0.6 });
    },
    // m.sum('speed') is how far the waves have travelled: the running total of Speed over the song, its recorded moves too (brief 134,
    // slice 2), so a change of speed moves the threads on faster or slower and never makes them jump
    draw: function (ctx, w, h, f, o, m) {
      var U = LVM.util, rest = !!f.reduce, lvl = rest ? 0.5 : U.clamp(+U.level(f, o.drive) || 0, 0, 1);
      var T = rest ? 20 + (f.seed % 17) * 3 : (m ? m.sum('speed') : f.t * o.speed);
      var land = w >= h, L = land ? w : h, S = land ? h : w, n = U.clamp(Math.round(o.threads), 2, MAXN), wv = o.weave;
      var amp = S * (0.06 + 0.14 * wv + 0.1 * o.react * lvl);
      var cnt = o.trails === 'Long' ? 6 : o.trails === 'Short' ? 3 : 0, gap = o.trails === 'Long' ? 0.12 : 0.1;
      // (brief 163) f.lite: the device cannot keep up even with the picture drawn small, so one trail at the most and no wide haze
      var lite = !!f.lite; if (lite && cnt > 1) cnt = 1;
      var mir = o.mirror === 'Off' ? 1 : +o.mirror, cols = this.cols, nc = cols.length, th = this.th;
      var lw = U.clamp(S / 200, 1, 3), gw = lw * (3 + 9 * o.glow), lt = o.light;
      var np = U.clamp(Math.round(L / 9), 24, 110), half = mir >= 2 ? Math.floor(np / 2) : np, row = np + 1, k, i, j, s, Tk, fk;
      // where each thread stands across the picture at np + 1 places along it, at each moment drawn, worked out ONCE a frame and used for
      // the glow, the core and a turned-over copy (Mirror 2 and 4 work out the left half and fold it): the heaviest settings on a slow
      // phone spent most of their time working the same waves out again
      var vs = this.vs || (this.vs = new Float64Array(7 * MAXN * 111));
      for (k = 0; k <= cnt; k++) {
        Tk = T - k * gap * o.speed;
        for (i = 0; i < n; i++) {
          var at = (k * MAXN + i) * row;
          for (j = 0; j <= half; j++) { var u = -0.02 + 1.04 * j / np; vs[at + j] = across(th[i], i, n, mir >= 2 ? 0.5 - Math.abs(u - 0.5) : u, Tk, wv, amp, S); }
          for (j = half + 1; j <= np; j++) vs[at + j] = vs[at + np - j];
        }
      }
      // thread i at moment k as a path on x (in the stage's own pixels), every step-th place, turned over across the middle line when flip is -1
      function path(x, k, i, flip, step) {
        var at = (k * MAXN + i) * row;
        x.beginPath();
        for (var j = 0; ; j += step) {
          if (j > np) j = np;
          var u = -0.02 + 1.04 * j / np, v = flip * vs[at + j];
          if (land) { if (j) x.lineTo(u * w, h / 2 + v); else x.moveTo(u * w, h / 2 + v); }
          else if (j) x.lineTo(w / 2 + v, u * h); else x.moveTo(w / 2 + v, u * h);
          if (j === np) break;
        }
      }
      var flips = mir === 4 ? [1, -1] : [1], fa = mir === 4 ? 0.7 : 1;       // a turned-over copy is a little fainter, so the picture never washes to white
      // THE GLOW, small: a hidden canvas a quarter of the stage, drawn in the stage's own pixels through a scale, laid on the stage
      if (typeof document !== 'undefined') {
        var c = this.small || (this.small = document.createElement('canvas')), cw = Math.max(16, Math.round(w / 4)), ch = Math.max(16, Math.round(h / 4));
        if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
        var x = c.getContext('2d');
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, cw, ch);
        x.setTransform(cw / w, 0, 0, ch / h, 0, 0); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
        for (k = cnt; k >= 0; k--) {
          fk = k ? 0.6 * Math.pow(1 - k / (cnt + 1), 1.3) : 1;
          for (i = 0; i < n; i++) for (s = 0; s < flips.length; s++) {
            var col = cols[i % nc], a = fk * lt * (s ? fa : 1);
            path(x, k, i, flips[s], 2);
            // the wide faint haze round the newest moment only: under the trails it could not be seen, and it is the dearest stroke
            if (!k && !lite) { x.strokeStyle = css(col, (0.05 + 0.1 * o.glow) * a); x.lineWidth = gw * 2.6; x.stroke(); }
            x.strokeStyle = css(col, (0.18 + 0.32 * o.glow) * a); x.lineWidth = gw; x.stroke();
          }
        }
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(c, 0, 0, cw, ch, 0, 0, w, h);
      }
      // THE CORES, sharp: the trails as thinner lines of the thread's own colour (every other place is enough), the newest part way to white
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (k = cnt; k >= 0; k--) {
        fk = k ? 0.45 * Math.pow(1 - k / (cnt + 1), 1.5) : 0.95;
        for (i = 0; i < n; i++) for (s = 0; s < flips.length; s++) {
          path(ctx, k, i, flips[s], k ? 2 : 1);
          ctx.strokeStyle = css(k ? cols[i % nc] : hot(cols[i % nc], 0.45), fk * lt * (s ? fa : 1)); ctx.lineWidth = k ? lw * 0.8 : lw; ctx.stroke();
        }
      }
    }
  });
})();
