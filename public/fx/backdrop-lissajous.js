/* Backdrop: Lissajous (brief 134, the light show, slice 4; Clive chose Maths patterns and, of the four, the Lissajous curve, 2026-11-28).
   The looping figure an old oscilloscope draws when two notes are played against each other, drawn in glowing light in the artist's
   own colours (one to four), turning slowly as the two notes slide against each other, and swelling with the part of the sound the
   artist chooses.

   THE MATHS. A point goes round as x = sin(a s + d), y = sin(b s) for s from 0 to a whole turn, where a:b is the Pattern (1:2 is a figure
   of eight on its side, 2:3 a pretzel, the higher ones finer meshes). d, the phase, travels on with the song, which is what makes the
   figure seem to turn in space. Figures 2 and 3 add smaller figures of the same pattern inside, their phase travelling the other way.
   On a wide picture the figure is drawn a little wider (and taller when upright). Turn, off to begin with, spins the whole figure slowly
   round the middle as one shape. The colours run across it as a soft gradient.

   HOW IT IS DRAWN. The glow is drawn small (a quarter of the stage, on a hidden canvas) and laid on the stage, which softens it; the
   bright core is drawn sharp over it, part way to white. TRAILS are earlier moments of the same figure drawn fainter behind it (the
   glowing ribbon an oscilloscope screen leaves), worked out from the song's time: no frame is ever kept, so the same moment is the same
   picture and a seek or a pause cannot put it out.

   NOTHING FLASHES, AND THE SOUND NEVER CHANGES THE LIGHT. The sound swells the figure (its size) and pushes it round a little (where it
   lies), never brighter: Brightness and Glow are the artist's own settings. The music's numbers arrive smoothed (LVM.numbers).
   Speed (how fast the phase travels: m.sum, brief 134, slice 2), Turn, Size, Reacts, Glow and Brightness are LIVE sliders: read in draw
   only, and their moves can be recorded. Less motion: one still picture (the figure as it stands at a moment chosen by the seed). */
(function () {
  var TAU = 6.2831853;
  function css(c, a) { return 'rgba(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ',' + (a === undefined ? 1 : LVM.util.round3(a)) + ')'; }
  function hot(c, k) { return [c[0] + (1 - c[0]) * k, c[1] + (1 - c[1]) * k, c[2] + (1 - c[2]) * k]; }
  // the palette as a gradient across the figure, at angle g, over a reach of r either side of its middle
  function grad(x, cols, cx, cy, r, g, white) {
    var dx = Math.cos(g) * r, dy = Math.sin(g) * r, gr = x.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy), n = cols.length;
    for (var i = 0; i < n; i++) gr.addColorStop(n > 1 ? i / (n - 1) : 0, css(white ? hot(cols[i], white) : cols[i]));
    if (n === 1) gr.addColorStop(1, css(white ? hot(cols[0], white) : cols[0]));
    return gr;
  }

  LVM.piece('backdrop', 'lissajous', {
    name: 'Lissajous',
    order: 54,
    options: [
      { key: 'colours', label: 'Colours', type: 'palette', def: LVM.PALETTES[0].c },
      { key: 'pattern', label: 'Pattern', type: 'choice', choices: ['1:2', '2:3', '3:4', '3:5', '4:5', '5:6'], def: '2:3' },
      { key: 'figures', label: 'Figures', type: 'choice', choices: ['1', '2', '3'], def: '2' },
      { key: 'speed', label: 'Speed', type: 'slider', min: 0.1, max: 2, step: 0.05, def: 0.5, live: true, std: 'speed' },
      { key: 'turn', label: 'Turn', type: 'slider', min: 0, max: 1, step: 0.05, def: 0, live: true },
      { key: 'size', label: 'Size', type: 'slider', min: 0.5, max: 1.2, step: 0.05, def: 0.9, live: true, std: 'size' },
      { key: 'react', label: 'Reacts', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.6, live: true, std: 'react' },
      { key: 'drive', label: 'Moves with', type: 'choice', choices: ['Bass', 'Middle', 'Treble', 'All'], def: 'Bass' },
      { key: 'glow', label: 'Glow', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.5, live: true, std: 'glow' },
      { key: 'light', label: 'Brightness', type: 'slider', min: 0.3, max: 1, step: 0.05, def: 0.85, live: true, std: 'light' },
      { key: 'trails', label: 'Trails', type: 'choice', choices: ['Off', 'Short', 'Long'], def: 'Long' }
    ],
    setup: function (w, h, o, seed) {
      this.cols = LVM.util.rgb(o.colours);
      var ab = String(o.pattern).split(':');
      this.a = +ab[0] || 2; this.b = +ab[1] || 3;
      // the seed chooses where the figure begins (its phase), never its angle: a figure on its side would be stretched the wrong way
      this.d0 = (seed % 997) * 0.0731;
    },
    // m.sum('speed') is how far the phase has travelled and m.sum('turn') how far it has spun: running totals over the song, their
    // recorded moves too, so a change of either moves it on faster or slower and never makes it jump
    draw: function (ctx, w, h, f, o, m) {
      var U = LVM.util, rest = !!f.reduce, lvl = rest ? 0.5 : U.clamp(+U.level(f, o.drive) || 0, 0, 1);
      var D = this.d0 + (rest ? 9 + (f.seed % 13) : (m ? m.sum('speed') : f.t * o.speed)) + o.react * lvl * 0.6;
      var G = rest ? 0 : 0.35 * (m ? m.sum('turn') : f.t * o.turn);
      var land = w >= h, L = land ? w : h, S = land ? h : w, cx = w / 2, cy = h / 2;
      var R = S * 0.42 * o.size * (0.9 + 0.2 * o.react * lvl), st = 1 + 0.35 * (Math.min(L / S, 2) - 1), sx = land ? st : 1, sy = land ? 1 : st;
      var nf = +o.figures || 1, cnt = o.trails === 'Long' ? 6 : o.trails === 'Short' ? 3 : 0, gap = 0.1, lt = o.light, cols = this.cols;
      // (brief 163) f.lite: the device cannot keep up even with the picture drawn small, so one trail at the most and no wide haze
      var lite = !!f.lite; if (lite && cnt > 1) cnt = 1;
      var lw = U.clamp(S / 220, 1, 2.6), gw = lw * (3 + 8 * o.glow);
      var a = this.a, b = this.b, steps = U.clamp(48 * Math.max(a, b), 96, 300);
      // figure k at phase d and spin g, as a closed path on x (in the stage's own pixels)
      function path(x, k, d, g, n) {
        var ka = a, kb = b, r = R * (1 - 0.3 * k), dd = k % 2 ? 1.7 * k - d : d + 1.7 * k, gg = k % 2 ? -g : g, cg = Math.cos(gg), sg = Math.sin(gg);
        x.beginPath();
        for (var j = 0; j <= n; j++) {
          var s = TAU * j / n, X = Math.sin(ka * s + dd) * sx, Y = Math.sin(kb * s) * sy, px = cx + (X * cg - Y * sg) * r, py = cy + (X * sg + Y * cg) * r;
          if (j) x.lineTo(px, py); else x.moveTo(px, py);
        }
        x.closePath();
      }
      var k, j, dk, gk, fk;
      // THE GLOW, small: a hidden canvas a quarter of the stage, drawn in the stage's own pixels through a scale, laid on the stage
      if (typeof document !== 'undefined') {
        var c = this.small || (this.small = document.createElement('canvas')), cw = Math.max(16, Math.round(w / 4)), ch = Math.max(16, Math.round(h / 4));
        if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
        var x = c.getContext('2d');
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, cw, ch);
        x.setTransform(cw / w, 0, 0, ch / h, 0, 0); x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round';
        for (k = 0; k < nf; k++) {
          var gl = grad(x, cols, cx, cy, R * Math.max(sx, sy), G * 0.5 + k * 0.9);
          x.strokeStyle = gl;
          for (j = cnt; j >= 0; j--) {
            dk = D - j * gap * o.speed; gk = G - j * gap * 0.35 * o.turn; fk = j ? 0.6 * Math.pow(1 - j / (cnt + 1), 1.3) : 1;
            path(x, k, dk, gk, Math.round(steps / 2));
            if (!lite) { x.globalAlpha = (0.05 + 0.1 * o.glow) * fk * lt; x.lineWidth = gw * 2.6; x.stroke(); }
            x.globalAlpha = (0.18 + 0.32 * o.glow) * fk * lt; x.lineWidth = gw; x.stroke();
          }
        }
        x.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(c, 0, 0, cw, ch, 0, 0, w, h);
      }
      // THE CORES, sharp: the trails thinner in the figure's own colours, the newest part way to white
      ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
      for (k = 0; k < nf; k++) {
        var cg2 = grad(ctx, cols, cx, cy, R * Math.max(sx, sy), G * 0.5 + k * 0.9), hg = grad(ctx, cols, cx, cy, R * Math.max(sx, sy), G * 0.5 + k * 0.9, 0.45);
        for (j = cnt; j >= 0; j--) {
          dk = D - j * gap * o.speed; gk = G - j * gap * 0.35 * o.turn; fk = j ? 0.45 * Math.pow(1 - j / (cnt + 1), 1.5) : 0.95;
          path(ctx, k, dk, gk, steps);
          ctx.strokeStyle = j ? cg2 : hg; ctx.globalAlpha = fk * lt; ctx.lineWidth = j ? lw * 0.8 : lw; ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
  });
})();
