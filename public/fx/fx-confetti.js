/* Effect: Slow confetti. A scatter of small pastel pieces bursts gently from the tap, then drifts down, turning slowly, and fades. Redrawn
   calm from the sky's confetti: slower, smaller and softer, and it never covers the screen. Every piece eases in over 0.6 s and out over its
   last two seconds. Everything is worked out from the song's time and the tap's own seed. Under Less motion the pieces do not fall or
   turn: they rest where they would have landed and only fade. */
(function () {
  var U = LVM.util, LIFE = 7, N = 26;
  var COLOURS = ['255,176,196', '255,214,138', '176,224,255', '196,238,176', '222,190,255', '255,236,176'];

  LVM.piece('fx', 'confetti', {
    name: 'Slow confetti',
    order: 30,
    life: LIFE,
    draw: function (ctx, w, h, f, o, e) {
      var rnd = U.rng(e.seed), unit = Math.min(w, h);
      for (var i = 0; i < N; i++) {
        // the same numbers in the same order for every piece, every frame: the picture depends only on the seed and the age
        var dx = (rnd() - 0.5) * unit * 0.5, up = unit * (0.02 + rnd() * 0.12), fall = h * (0.05 + rnd() * 0.04), delay = rnd() * 0.8;
        var sw = unit * (0.012 + rnd() * 0.014), sh = sw * (0.45 + rnd() * 0.25), spin = (rnd() - 0.5) * 1.6, ph = rnd() * 6.283, col = COLOURS[Math.floor(rnd() * COLOURS.length)];
        var age = e.age - delay, a = U.fade(age, LIFE - delay, 0.6, 2.0) * 0.9;
        if (a <= 0.003) continue;
        var out = f.reduce ? 1 : 1 - Math.exp(-Math.max(0, age) * 1.2), lift = f.reduce ? 1 : 1 - Math.exp(-Math.max(0, age) * 1.5);
        var x = e.x * w + dx * out + (f.reduce ? 0 : Math.sin(age * 0.9 + ph) * unit * 0.02);
        var y = e.y * h - up * lift + (f.reduce ? h * 0.1 * (i / (N - 1)) : age * fall);
        ctx.save();
        ctx.translate(x, y); ctx.rotate(ph + (f.reduce ? 0 : age * spin));
        ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
        ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
        ctx.restore();
      }
    }
  });
})();
