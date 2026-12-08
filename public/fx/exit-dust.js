/* THE EXIT AND ENTRANCE PAIR DUST (relay run 15 leg 132, brief 348; docs/ideas/the-instant-front.md 3.9, contract 11.9).
   Copyright The Matlock Therapy Centre Ltd.
   THE EXIT: the song's picture (the decks, the pads, the archer and the name, as the engine finished it) crumbles into small grains from
   the left, and a breeze carries them off to the right and up, each grain shrinking and fading as it goes, until the screen is black.
   THE ENTRANCE: grains blow in on the same breeze from the left and settle into the next song's picture, the left first.
   A PURE FUNCTION OF k (0 whole, 1 gone; the page works k out from the song's time): the scatter is fixed by each grain's place, so the
   same moment of a song always draws the same picture. It reads no clock and rolls no dice of its own. THE LIMITS: the picture only
   darkens as it leaves (and only brightens as it arrives): the grains are pieces of the picture itself, never lit up, never red; the
   engine draws the plain fade instead under Less motion or when its one gate says not now. Loaded by the front page after
   lvm-instant.js (LVM.inPair). */
(function () {
  'use strict';
  var LVM = typeof window !== 'undefined' ? window.LVM : null;
  if (!LVM || typeof LVM.inPair !== 'function') return;
  var SPREAD = 0.5;                                      // how far apart in k the grains set off (the left first, as a breeze takes them)
  function h01(i, n) { var v = Math.sin(i * 91.7 + n * 271.3) * 43758.5453; return v - Math.floor(v); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp01(v); return v * v * (3 - 2 * v); }
  // dir 1: the exit (the left crumbles first, blown right); dir -1: the entrance (grains blow in from the left on the same breeze, the left settling first, the right last)
  function draw(x, w, h, k, src, dir) {
    k = clamp01(+k || 0);
    if (!(w > 0 && h > 0) || !src) return;
    var cols = w >= h ? 40 : 24, rows = Math.max(10, Math.round(cols * h / w)), cw = w / cols, ch = h / rows, u = Math.min(w, h) / 360;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0; x.globalAlpha = 1;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var i = r * cols + c, a = h01(i, 1), b = h01(i, 2), d = h01(i, 3);
        var along = dir > 0 ? c / (cols - 1) : 1 - c / (cols - 1);
        var p = clamp01((k - SPREAD * clamp01(0.75 * along + 0.25 * a)) / (1 - SPREAD));
        if (!(p > 0)) { x.globalAlpha = 1; x.drawImage(src, c * cw, r * ch, cw, ch, c * cw - 0.25, r * ch - 0.25, cw + 0.5, ch + 0.5); continue; }
        var e = smooth(p), fade = 1 - e;
        if (!(fade > 0.02)) continue;
        var go = e * e, s = 1 - 0.65 * e;
        var dx = go * (0.35 + 0.65 * d) * w * 0.55 + Math.sin(e * 5 + a * 6.28) * 6 * u * e;
        var dy = -go * (0.2 + 0.8 * b) * h * 0.28 + Math.cos(e * 4 + b * 6.28) * 4 * u * e;
        var px = c * cw + cw / 2 + dx * (dir > 0 ? 1 : -1), py = r * ch + ch / 2 + dy;
        x.globalAlpha = fade * (0.75 + 0.25 * a);
        x.drawImage(src, c * cw, r * ch, cw, ch, px - cw * s / 2, py - ch * s / 2, cw * s, ch * s);
      }
    }
    x.globalAlpha = 1;
  }
  LVM.inPair('dust', {
    name: 'Dust',
    exit: function (x, w, h, k, f, src) { draw(x, w, h, k, src, 1); },
    enter: function (x, w, h, k, f, src) { draw(x, w, h, k, src, -1); }
  });
})();
