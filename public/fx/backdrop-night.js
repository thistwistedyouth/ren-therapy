/* Backdrop: Night sky. A deep sky with stars that twinkle slowly (never faster than one breath every two seconds, and only by a
   quarter of their own light) and drift sideways by a few pixels a second. Under Less motion the stars stand still.
   The stars come from the video's seed, so every play of a video, and every video made on this look, is the same sky.
   THE MOON IS RETIRED (brief 172; Clive, 2026-12-01: "can we also get rid of the moon in the Night Sky"): its switch is kept, `gone`,
   so an old song is stored as before, but nothing offers it and nothing draws it; the drawing is kept below with a marker. */
(function () {
  var TINTS = {
    Blue:   ['#04060f', '#0a1230', '#1a2a58'],
    Violet: ['#080514', '#1a0f3a', '#3c2569'],
    Teal:   ['#030e0e', '#08242a', '#134549']
  };
  LVM.piece('backdrop', 'night', {
    name: 'Night sky',
    order: 20,
    options: [
      { key: 'tint',  label: 'Colour', type: 'choice', choices: ['Blue', 'Violet', 'Teal'], def: 'Blue', std: 'colour' },
      { key: 'stars', label: 'Stars',  type: 'slider', min: 40, max: 260, step: 10, def: 140 },
      { key: 'moon',  label: 'Moon',   type: 'switch', def: true, gone: true }       // (brief 172: retired, never drawn)
    ],
    setup: function (w, h, o, seed) {
      var rnd = LVM.util.rng(seed * 7919 + 17), n = Math.round(o.stars);
      this.stars = [];
      for (var i = 0; i < n; i++) {
        var depth = rnd();                                     // 0 far, 1 near
        this.stars.push({
          x: rnd() * w, y: rnd() * h * 0.92,
          r: 0.5 + depth * 1.3,
          a: 0.35 + depth * 0.55,
          ph: rnd() * 6.2832,
          sp: 0.5 + rnd() * 1.1,                               // radians a second: a breath every 6 to 13 seconds
          v: 1.2 + depth * 3.2                                 // pixels a second
        });
      }
    },
    draw: function (ctx, w, h, f, o, m) {
      var c = TINTS[o.tint] || TINTS.Blue, g = ctx.createLinearGradient(0, 0, 0, h);
      // (brief 163) one of the artist's three colours: the same deep sky, in that colour's hue (three shades, as dark as the sky's own)
      if (m && m.colour) { var hu = LVM.util.hue(m.colour); c = [0.06, 0.19, 0.35].map(function (k) { return 'rgb(' + Math.round(hu[0] * k) + ',' + Math.round(hu[1] * k) + ',' + Math.round(hu[2] * k) + ')'; }); }
      g.addColorStop(0, c[0]); g.addColorStop(0.6, c[1]); g.addColorStop(1, c[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // RETIRED (brief 172): the moon is never drawn. Kept for the record; `false &&` keeps it from running.
      if (false && o.moon) {
        var mx = w * 0.82, my = h * 0.2, mr = Math.min(w, h) * 0.07, m = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 4);
        m.addColorStop(0, 'rgba(235,240,255,0.30)'); m.addColorStop(1, 'rgba(235,240,255,0)');
        ctx.fillStyle = m; ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
        ctx.fillStyle = 'rgba(240,244,255,0.92)'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.2832); ctx.fill();
      }
      var stars = this.stars, t = f.t, still = f.reduce;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], x = still ? s.x : (((s.x + t * s.v) % w) + w) % w;
        var a = still ? s.a : s.a * (0.75 + 0.25 * Math.sin(t * s.sp + s.ph));
        ctx.fillStyle = 'rgba(225,232,255,' + a.toFixed(3) + ')';
        ctx.fillRect(x - s.r, s.y - s.r, s.r * 2, s.r * 2);
      }
    }
  });
})();
