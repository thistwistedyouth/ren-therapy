/* Effect: Hearts. A little bunch of hearts rises from the place the artist tapped, each swaying on its own slow path, and fades.
   Drawn calm from the sky's hearts (no white pop, no wash): each heart eases in over half a second and out over the last second and a half,
   and the whole of it is a function of the song's time and the tap's own seed, so every play is the same (rule 11).
   Under Less motion the hearts do not rise or sway: they stand where they would have been and only fade. */
(function () {
  var U = LVM.util, LIFE = 5, N = 5;

  function heart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.9, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.9, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
    ctx.closePath();
    ctx.fill();
  }

  LVM.piece('fx', 'hearts', {
    name: 'Hearts',
    order: 10,
    life: LIFE,
    draw: function (ctx, w, h, f, o, e) {
      var rnd = U.rng(e.seed), unit = Math.min(w, h);
      for (var i = 0; i < N; i++) {
        // every number a heart needs is drawn from the seed in the same order each time, so the picture never depends on what came before
        var dx = (rnd() - 0.5) * unit * 0.24, delay = rnd() * 0.9, speed = 0.10 + rnd() * 0.06, size = unit * (0.028 + rnd() * 0.022);
        var sway = unit * (0.012 + rnd() * 0.012), phase = rnd() * 6.283, hue = 336 + rnd() * 22;
        var age = e.age - delay, a = U.fade(age, LIFE - delay, 0.5, 1.5);
        if (a <= 0.003) continue;
        var rise = f.reduce ? h * 0.06 * (i / (N - 1)) : age * speed * h;
        var x = e.x * w + dx + (f.reduce ? 0 : Math.sin(age * 1.3 + phase) * sway), y = e.y * h - rise;
        var col = 'hsla(' + hue.toFixed(0) + ',85%,70%,' + (a * 0.85).toFixed(3) + ')';
        ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = size * 0.6;
        heart(ctx, x, y, size);
      }
    }
  });
})();
