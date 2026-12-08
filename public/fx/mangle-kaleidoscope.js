/* Mangle: Kaleidoscope (brief 170, the Mixer, leg 9). A Picture of the look seen through a kaleidoscope: twelve wedges round its
   middle, every other one a mirror of its neighbour, each showing the same slice of the picture. The picture turns and wanders
   slowly behind them with the song's time (e.t; the stage hands 0 under Less motion, so it is still there), so the pattern folds
   and unfolds. How much (e.k) is HOW CLOSE the picture is brought. Each wedge is one drawImage of the whole picture inside a
   clipped wedge (a hair wider than its share, so no seam shows): nothing is read dot by dot. */
(function () {
  var N = 6, A = Math.PI / N, HAIR = 0.006;
  LVM.piece('mangle', 'kaleidoscope', {
    name: 'Kaleidoscope',
    order: 40,
    draw: function (ctx, img, sw, sh, dw, dh, e) {
      var R = Math.max(dw, dh) / 2, z = 0.75 + 0.75 * e.k, ph = e.seed % 89, th = 0.12 * e.t + ph;
      // (the point of the picture that sits under the middle of the wedges: it goes slowly round the picture's own middle)
      var ox = 0.1 * dw * z * Math.cos(0.23 * e.t + ph), oy = 0.1 * dh * z * Math.sin(0.31 * e.t + 2 * ph);
      for (var i = 0; i < 2 * N; i++) {
        ctx.save();
        ctx.rotate((i % 2 ? i + 1 : i) * A);
        if (i % 2) ctx.scale(1, -1);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -HAIR, A + HAIR); ctx.closePath(); ctx.clip();
        ctx.rotate(th);
        ctx.drawImage(img, -ox - dw * z / 2, -oy - dh * z / 2, dw * z, dh * z);
        ctx.restore();
      }
    }
  });
})();
