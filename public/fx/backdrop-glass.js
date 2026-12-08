/* Backdrop: Stained glass (brief 307, relay run 12 leg 99; the plan is docs/ideas/the-break-apart.md 3.5, its contract 11.6). Big
   panes of rich colour held in dark leading, like a church window with the light behind it, in the artist's own colours (one to
   four). EACH PANE GLOWS WITH ITS OWN PART OF THE SOUND: every pane listens to one band of the music (LVM.util.bands), so the low
   notes light some panes and the high notes others. Made of clear, hard-edged parts, so the break pads crack it well.

   THE PATTERNS (Pattern):
   - Shards: an uneven grid of four-sided and three-sided panes, as broken glass set in lead.
   - Diamonds: the tall diamond lattice of an old leaded window.
   - Rose: a round rose window, rings of petals turning slowly against each other, the rings carried on out to the corners.

   THE MOTION is a function of the song's time (or the page's own clock) and the numbers only: m.sum('speed') is how far it has
   moved, a running total (so a change of Speed never makes it jump). The corners of the panes drift a little, each on its own slow
   round; a patch of light (the sun behind the window) wanders across; each pane's colour leans slowly towards its neighbour in the
   palette and back (periods of a minute or so). No frame is kept, so the same moment is the same picture.

   NOTHING FLASHES. A pane's light rises and falls with its band, and the bands arrive through the one smoother (or the made-up
   spectrum, a pure function of the time), within a fixed share of the pane's light (0.28 at the most, at Reacts 1): a glow, never
   a jump. The lit middle of a pane swells with the same band. Less motion: one still window (a moment chosen by the seed), the
   still spectrum, and the sound moves nothing.

   HOW IT IS DRAWN: plain canvas fills only. Each pane is filled, then its lit middle is laid inside it (the pane drawn again,
   smaller, lighter), then all the leading is stroked in one path. No glow canvas, no filter, never 'lighter'. Speed, Reacts,
   Leading, Glow and Brightness are LIVE sliders, read in draw only. */
(function () {
  var TAU = 6.2831853;
  function css(c, k) { return 'rgb(' + Math.round(c[0] * k * 255) + ',' + Math.round(c[1] * k * 255) + ',' + Math.round(c[2] * k * 255) + ')'; }
  function hot(c, k) { return [c[0] + (1 - c[0]) * k, c[1] + (1 - c[1]) * k, c[2] + (1 - c[2]) * k]; }
  function lum(c) { return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; }
  // a colour made lighter in its own hue (so the lit middle of a pane stays rich), with a touch of white
  function lit(c, k) { return [Math.min(1, c[0] * (1 + k) + 0.06 * k), Math.min(1, c[1] * (1 + k) + 0.06 * k), Math.min(1, c[2] * (1 + k) + 0.06 * k)]; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // a pane's own numbers, thrown once from the seed: its place in the palette, how deep or light its glass is, the band it listens
  // to (leaning to the lower ones, where most of a song is), and the pace and start of its slow change of colour
  function pane(rnd, nc, n) {
    return { ci: Math.floor(rnd() * nc), sh: -0.35 + 0.6 * rnd(), bf: Math.pow(rnd(), 1.5) * 0.85, wq: 0.5 + 0.5 * rnd(), ph: rnd() * TAU, n: n, xy: new Float32Array(2 * n), v: null, ring: null, at: 0 };
  }

  LVM.piece('backdrop', 'glass', {
    name: 'Stained glass',
    order: 64,
    options: [
      { key: 'colours', label: 'Colours', type: 'palette', def: LVM.PALETTES[0].c },
      { key: 'pattern', label: 'Pattern', type: 'choice', choices: ['Shards', 'Diamonds', 'Rose'], def: 'Shards' },
      { key: 'panes', label: 'Panes', type: 'slider', min: 3, max: 9, step: 1, def: 5 },
      { key: 'speed', label: 'Speed', type: 'slider', min: 0, max: 2, step: 0.05, def: 0.5, live: true, std: 'speed' },
      { key: 'react', label: 'Reacts', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.7, live: true, std: 'react' },
      { key: 'lead', label: 'Leading', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.5, live: true },
      { key: 'glow', label: 'Glow', type: 'slider', min: 0, max: 1, step: 0.05, def: 0.6, live: true, std: 'glow' },
      { key: 'light', label: 'Brightness', type: 'slider', min: 0.3, max: 1, step: 0.05, def: 0.9, live: true, std: 'light' }
    ],
    setup: function (w, h, o, seed) {
      var U = LVM.util, rnd = U.rng(seed * 17 + 9), all = U.rgb(o.colours), S = Math.min(w, h), n = U.clamp(Math.round(+o.panes || 5), 3, 9), cell = S / n;
      var i, j, k, P = this.panes = [];
      // glass is never black: a very dark colour of the palette is lifted a little, and the leading is the darkest one, nearly black
      this.cols = all.map(function (c) { return lum(c) < 0.14 ? hot(c, 0.2) : c; });
      var dark = all.slice().sort(function (p, q) { return lum(p) - lum(q); })[0];
      this.lead = [0.03 + dark[0] * 0.1, 0.03 + dark[1] * 0.1, 0.04 + dark[2] * 0.1];
      this.a0 = (seed % 997) * 0.0731;                           // where the sun starts, and the rose's still angle
      this.pts = null; this.rings = null;
      var nc = this.cols.length;
      if (o.pattern === 'Rose') {
        // THE ROSE: rings from the middle out past the corners. Ring 0 is the round middle pane; each ring has its petals, turns its
        // own way at its own pace, and every other ring stands half a petal round
        var R = S * 0.49, far = Math.sqrt(w * w + h * h) / 2 + 4, k0 = n + 1, r0 = 0, r1 = 0.15, wd = 0.22, q = 0, rings = this.rings = [];
        while (r0 * R < far && q < 12) {
          var kk = q === 0 ? 1 : k0 * (q < 2 ? 1 : q < 4 ? 2 : 4), steps = q === 0 ? 20 : Math.max(1, Math.ceil(TAU / kk / 0.3));
          rings.push({ r0: r0 * R, r1: r1 * R, k: kk, steps: steps, spin: q === 0 ? 0 : (q % 2 ? 1 : -1) * (1.5 - Math.min(1, 0.14 * q)), off: (q % 2) * 0.5 });
          for (k = 0; k < kk; k++) { var pr = pane(rnd, nc, q === 0 ? steps : 2 * (steps + 1)); pr.ring = rings[q]; pr.at = k; P.push(pr); }
          r0 = r1; r1 += wd; wd *= 1.2; q++;
        }
        return;
      }
      // THE MESH: corners shared by the panes round them, so however the corners drift no gap opens between two panes
      var px = [], py = [], amp = [], pw1 = [], pp1 = [], pw2 = [], pp2 = [], cols, rows, cw, ch, PI;
      function point(x, y, a) { px.push(x); py.push(y); amp.push(a); pw1.push(0.5 + 0.6 * rnd()); pp1.push(rnd() * TAU); pw2.push(0.4 + 0.5 * rnd()); pp2.push(rnd() * TAU); }
      if (o.pattern === 'Diamonds') {
        // a lattice two steps to a diamond, the diamonds half as tall again as they are wide; one step past every edge, so the
        // half diamonds at the border are whole ones with a corner out of sight
        cols = 2 * Math.max(2, Math.round(w / cell)); rows = 2 * Math.max(2, Math.round(h / (cell * 1.5))); cw = w / cols; ch = h / rows; PI = cols + 3;
        for (j = -1; j <= rows + 1; j++) for (i = -1; i <= cols + 1; i++) point(i * cw + (rnd() - 0.5) * cw * 0.14, j * ch + (rnd() - 0.5) * ch * 0.14, Math.min(cw, ch) * 0.07);
        for (j = 0; j <= rows; j++) for (i = 0; i <= cols; i++) {
          if ((i + j) % 2) continue;
          var d = pane(rnd, nc, 4), at = (j + 1) * PI + (i + 1);
          d.v = [at - 1, at - PI, at + 1, at + PI]; P.push(d);
        }
      } else {
        // Shards: an uneven grid. The corners on the border stand just outside it and stay there; the others are thrown off their
        // places and drift. A cell is one four-sided pane or two three-sided ones, cut one way or the other
        cols = Math.max(2, Math.round(w / cell)); rows = Math.max(2, Math.round(h / cell)); cw = w / cols; ch = h / rows; PI = cols + 1;
        var pad = Math.max(4, S * 0.02);
        for (j = 0; j <= rows; j++) for (i = 0; i <= cols; i++) {
          var ex = i === 0 || i === cols, ey = j === 0 || j === rows;
          point(i === 0 ? -pad : i === cols ? w + pad : i * cw + (rnd() - 0.5) * cw * 0.6, j === 0 ? -pad : j === rows ? h + pad : j * ch + (rnd() - 0.5) * ch * 0.6, ex || ey ? 0 : Math.min(cw, ch) * 0.1);
        }
        for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
          var a = j * PI + i, b = a + 1, c = a + PI + 1, e = a + PI, r = rnd(), t1, t2;
          if (r < 0.3) { t1 = pane(rnd, nc, 4); t1.v = [a, b, c, e]; P.push(t1); continue; }
          t1 = pane(rnd, nc, 3); t2 = pane(rnd, nc, 3);
          if (r < 0.65) { t1.v = [a, b, c]; t2.v = [a, c, e]; } else { t1.v = [a, b, e]; t2.v = [b, c, e]; }
          P.push(t1); P.push(t2);
        }
      }
      this.pts = { n: px.length, x: px, y: py, amp: amp, w1: pw1, p1: pp1, w2: pw2, p2: pp2, nx: new Float32Array(px.length), ny: new Float32Array(px.length) };
    },
    draw: function (ctx, w, h, f, o, m) {
      var U = LVM.util, rest = !!f.reduce, lite = !!f.lite;
      var T = rest ? 20 + (f.seed % 17) * 3 : (m ? m.sum('speed') : f.t * o.speed);
      var bands = U.bands(f), nb = bands.length, S = Math.min(w, h), cx = w / 2, cy = h / 2, D = Math.max(w, h);
      var P = this.panes, cols = this.cols, nc = cols.length, pts = this.pts, lt = o.light, i, k, p, xy, n;
      // THE SUN behind the window: a patch of light that wanders slowly; a pane near it is a little lighter
      var sx = w * (0.5 + 0.38 * Math.sin(T * 0.21 + this.a0)), sy = h * (0.5 + 0.38 * Math.cos(T * 0.17 + this.a0 * 1.7)), sr = D * 0.45;
      // where every corner of the mesh stands now
      if (pts) for (i = 0; i < pts.n; i++) {
        pts.nx[i] = pts.x[i] + pts.amp[i] * Math.sin(T * pts.w1[i] + pts.p1[i]);
        pts.ny[i] = pts.y[i] + pts.amp[i] * Math.cos(T * pts.w2[i] + pts.p2[i]);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.fillStyle = css(this.lead, 1); ctx.fillRect(0, 0, w, h);
      var ga = 0.3 + 0.5 * o.glow, ga2 = 0.25 + 0.35 * o.glow;
      for (k = 0; k < P.length; k++) {
        p = P[k]; xy = p.xy; n = p.n;
        if (p.v) for (i = 0; i < n; i++) { xy[2 * i] = pts.nx[p.v[i]]; xy[2 * i + 1] = pts.ny[p.v[i]]; }
        else {
          // a petal of the rose: along its inner edge, then back along its outer one (the middle pane is its outer edge alone)
          var g = p.ring, a0 = this.a0 + 0.06 * T * g.spin + TAU * (p.at + g.off) / g.k, da = TAU / g.k, st = g.steps, at = 0, ang;
          if (g.r0 > 0) for (i = 0; i <= st; i++) { ang = a0 + da * i / st; xy[at++] = cx + Math.cos(ang) * g.r0; xy[at++] = cy + Math.sin(ang) * g.r0; }
          for (i = g.r0 > 0 ? st : st - 1; i >= 0; i--) { ang = a0 + da * i / st; xy[at++] = cx + Math.cos(ang) * g.r1; xy[at++] = cy + Math.sin(ang) * g.r1; }
        }
        var mx = 0, my = 0;
        for (i = 0; i < n; i++) { mx += xy[2 * i]; my += xy[2 * i + 1]; }
        mx /= n; my /= n;
        // its light: the sun, and its own band of the sound (at Reacts 0 it stands at the middle)
        var b = U.clamp(+bands[Math.min(nb - 1, Math.floor(p.bf * nb))] || 0, 0, 1), heard = o.react * b + (1 - o.react) * 0.5;
        var dx = (mx - sx) / sr, dy = (my - sy) / sr, e = lt * (0.52 + 0.2 / (1 + dx * dx + dy * dy) + 0.28 * heard);
        // its colour: its own place in the palette, leaning slowly towards the next colour and back; deeper or lighter glass
        var c = nc > 1 ? mix(cols[p.ci], cols[(p.ci + 1) % nc], 0.16 - 0.16 * Math.cos(T * 0.11 * p.wq + p.ph)) : cols[0];
        c = p.sh < 0 ? [c[0] * (1 + p.sh), c[1] * (1 + p.sh), c[2] * (1 + p.sh)] : lit(c, p.sh);
        ctx.fillStyle = css(c, e);
        ctx.beginPath(); ctx.moveTo(xy[0], xy[1]);
        for (i = 1; i < n; i++) ctx.lineTo(xy[2 * i], xy[2 * i + 1]);
        ctx.closePath(); ctx.fill();
        // THE LIT MIDDLE: the pane again, smaller and lighter, swelling with its band; and a smaller one still at its heart
        var s1 = 0.64 + 0.14 * heard, s2 = 0.32 + 0.12 * heard, pass, s;
        for (pass = 0; pass < (lite ? 1 : 2); pass++) {
          s = pass ? s2 : s1;
          ctx.globalAlpha = pass ? ga2 : ga; ctx.fillStyle = css(lit(c, pass ? 0.9 : 0.45), e);
          ctx.beginPath(); ctx.moveTo(mx + (xy[0] - mx) * s, my + (xy[1] - my) * s);
          for (i = 1; i < n; i++) ctx.lineTo(mx + (xy[2 * i] - mx) * s, my + (xy[2 * i + 1] - my) * s);
          ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      // THE LEADING: every pane's edge, in one path
      ctx.strokeStyle = css(this.lead, 1); ctx.lineWidth = Math.max(1, S * (0.004 + 0.012 * o.lead)); ctx.lineJoin = 'round';
      ctx.beginPath();
      for (k = 0; k < P.length; k++) {
        xy = P[k].xy; n = P[k].n;
        ctx.moveTo(xy[0], xy[1]);
        for (i = 1; i < n; i++) ctx.lineTo(xy[2 * i], xy[2 * i + 1]);
        ctx.closePath();
      }
      ctx.stroke();
    }
  });
})();
