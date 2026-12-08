/* THE EXIT AND ENTRANCE PAIR STARS (relay run 15 leg 131, brief 347; docs/ideas/the-instant-front.md 3.9, contract 11.9).
   Copyright The Matlock Therapy Centre Ltd.
   Clive, 5 Dec 2026: "at the end of the song when the angel and words come back in I would also like an exit effect and an entrance
   effect for the next song, these could change also for a bit of variety eg explode into stars."
   THE EXIT: the song's picture (the decks, the pads, the archer and the name, as the engine finished it) breaks into small pieces
   that fly out from the middle, each shrinking into a star that glows and goes out, until the screen is black. THE ENTRANCE: the
   same, the other way: stars gather from the edges, grow into the pieces of the next song's picture and settle into it.
   A PURE FUNCTION OF k (0 whole, 1 gone; the page works k out from the song's time): the scatter is fixed by each piece's place, so
   the same moment of a song always draws the same picture. It reads no clock and rolls no dice of its own. THE LIMITS: the picture
   only darkens as it leaves (and only brightens as it arrives), the stars are small points in soft white, cream, gold and pale blue
   (never red, never a large bright area), and the engine draws the plain fade instead under Less motion or when its one gate says
   not now. Loaded by the front page after lvm-instant.js (LVM.inPair). */
(function () {
  'use strict';
  var LVM = typeof window !== 'undefined' ? window.LVM : null;
  if (!LVM || typeof LVM.inPair !== 'function') return;
  var SPREAD = 0.42;                                     // how far apart in k the pieces set off (the middle first, a burst from the archer)
  var UNDER = 0.55;                                      // the whole picture underneath is gone by this k
  var COLOURS = ['#f4d58d', '#fff4d6', '#ffffff', '#cfe6ff'];
  function h01(i, n) { var v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp01(v); return v * v * (3 - 2 * v); }
  function draw(x, w, h, k, src) {
    k = clamp01(+k || 0);
    if (!(w > 0 && h > 0) || !src) return;
    var cols = w >= h ? 32 : 18, rows = Math.max(8, Math.round(cols * h / w)), cw = w / cols, ch = h / rows;
    var u = Math.min(w, h) / 360, cx = w / 2, cy = h / 2, R = Math.sqrt(cx * cx + cy * cy) || 1;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0;
    var under = 1 - smooth(k / UNDER);
    if (under > 0.002) { x.globalAlpha = under; x.drawImage(src, 0, 0, w, h); }
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var i = r * cols + c, a = h01(i, 1), b = h01(i, 2), d = h01(i, 3);
        var px = (c + 0.5) * cw, py = (r + 0.5) * ch, dx = px - cx, dy = py - cy, dist = Math.sqrt(dx * dx + dy * dy) / R;
        var p = clamp01((k - SPREAD * clamp01(0.65 * dist + 0.35 * a)) / (1 - SPREAD));
        if (!(p > 0)) continue;
        var e = smooth(p), ang = Math.atan2(dy, dx) + (b - 0.5) * 0.9, far = e * e * (0.25 + 0.75 * d) * R * 1.1;
        var sx = px + Math.cos(ang) * far, sy = py + Math.sin(ang) * far, s = 1 - e;
        if (s > 0.02) {
          x.globalAlpha = s * 0.95;
          x.drawImage(src, c * cw, r * ch, cw, ch, sx - cw * s / 2, sy - ch * s / 2, cw * s, ch * s);
        }
        var glow = Math.sin(Math.PI * Math.min(1, e * 1.1));
        if (glow > 0.01) {
          var rad = (0.7 + 1.6 * b) * u * (0.6 + 0.4 * glow);
          x.fillStyle = COLOURS[(d * COLOURS.length) | 0];
          x.globalAlpha = glow * 0.16;                                             // a soft halo, then the star
          x.beginPath(); x.arc(sx, sy, rad * 3.2, 0, Math.PI * 2); x.fill();
          x.globalAlpha = glow * (0.5 + 0.4 * a);
          x.beginPath(); x.arc(sx, sy, rad, 0, Math.PI * 2); x.fill();
        }
      }
    }
    x.globalAlpha = 1;
  }
  LVM.inPair('stars', {
    name: 'Stars',
    exit: function (x, w, h, k, f, src) { draw(x, w, h, k, src); },
    enter: function (x, w, h, k, f, src) { draw(x, w, h, k, src); }
  });
})();
