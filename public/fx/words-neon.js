/* Words: Neon sign (relay run 11 leg 89, brief 297; docs/ideas/the-compact-front.md 3.7, contract 10.5). The lines being sung as tube
   lettering inside a rounded frame, in the middle of the picture: each letter a coloured tube with a pale core and a soft glow round it,
   the frame a tube of the same colour, a little dark behind them so the words read over a busy picture. THE GLOW IS STEADY AND BREATHES:
   it swells and settles on a slow wave of the song's time (one breath about every five seconds) and with the music's drive, which
   arrives already smoothed; it only ever changes how far the glow reaches and a little of its strength, slowly. Nothing here jumps in
   light: a line eases in over half a second as the one before eases out, and a line left alone fades after six seconds.
   The sign is one fixed size for a picture, so it does not jump as the lines change: the words are fitted inside it.
   Light up as sung (Off, Brighten): a word not yet sung is a dim tube and eases to lit over 0.4 s as the song reaches it (the group's
   marks, LVM.wordTimes: the words the artist tapped, the rest spread evenly), by LVM.wordLit.
   Everything is worked out from the song's time and the numbers in the frame only, so the same moment draws the same picture.
   Under Less motion the glow does not breathe, every word is lit, and the lines only fade.
   The face is the device's own rounded face (no font file is shipped with this piece). Written new for this plugin. */
(function () {
  'use strict';
  var U = LVM.util, E = U.ease, TAU = Math.PI * 2;
  var FADE = 0.5, OUT = 0.6, UNLIT = 0.3, BREATH = 5.2;
  var FACE = 'ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", Verdana, sans-serif';
  var TUBES = { Pink: '255,92,170', Blue: '90,200,255', Mint: '110,240,190', Gold: '255,205,110', White: '236,240,255' };

  // the pale core of a tube: its colour most of the way to white
  function core(rgb) { return rgb.split(',').map(function (v) { return Math.round(+v + (255 - +v) * 0.78); }).join(','); }
  function cut(ctx, text, maxW) {
    var words = text.split(' '), rows = [], row = '';
    for (var i = 0; i < words.length; i++) {
      var tryRow = row ? row + ' ' + words[i] : words[i];
      if (row && ctx.measureText(tryRow).width > maxW) { rows.push(row); row = words[i]; } else row = tryRow;
    }
    if (row) rows.push(row);
    return rows;
  }
  // the rows of a line: the fewest that fit, then made as level as they can be (never a last row of one small word)
  function wrap(ctx, text, maxW) {
    var rows = cut(ctx, text, maxW);
    if (rows.length < 2) return rows;
    var each = ctx.measureText(text).width / rows.length, tries = [1.08, 1.2, 1.35, 1.55];
    for (var i = 0; i < tries.length; i++) {
      var even = cut(ctx, text, Math.min(maxW, each * tries[i]));
      if (even.length === rows.length) return even;
    }
    return rows;
  }
  // the rows of a group fitted inside the sign (bw by bh): { fs, rows: [{ s, m }] }, m the marks of the words of that row (or null)
  function fit(ctx, texts, marks, bw, bh) {
    var fs = U.clamp(Math.min(bw * 0.17, bh * 0.44), 12, 150), rows, tries = 0;
    for (;;) {
      ctx.font = '700 ' + fs.toFixed(2) + 'px ' + FACE;
      rows = [];
      for (var i = 0; i < texts.length; i++) {
        var wr = wrap(ctx, texts[i], bw), c = 0;
        for (var r = 0; r < wr.length; r++) { var n = wr[r].split(' ').length; rows.push({ s: wr[r], m: marks && marks[i] ? marks[i].slice(c, c + n) : null }); c += n; }
      }
      if (rows.length * fs * 1.3 <= bh || fs <= 12 || ++tries > 10) break;
      fs = Math.max(12, fs * 0.86);
    }
    return { fs: fs, rows: rows };
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  // THE FRAME: a little dark behind the sign, then the tube (its glow, then its pale core)
  function frame(ctx, x, y, w, h, rgb, a, glow, dpr) {
    var lw = Math.max(2, Math.min(w, h) * 0.022), r = Math.min(w, h) * 0.2;
    ctx.save();
    rrect(ctx, x, y, w, h, r);
    ctx.fillStyle = 'rgba(8,6,18,' + (0.3 * a).toFixed(3) + ')'; ctx.fill();
    ctx.shadowColor = 'rgba(' + rgb + ',' + (a * (0.45 + 0.35 * glow)).toFixed(3) + ')'; ctx.shadowBlur = lw * (3 + 3 * glow) * dpr;
    ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(' + rgb + ',' + (a * 0.85).toFixed(3) + ')'; ctx.stroke();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    ctx.lineWidth = lw * 0.36; ctx.strokeStyle = 'rgba(' + core(rgb) + ',' + a.toFixed(3) + ')'; ctx.stroke();
    ctx.restore();
  }
  // ONE GROUP'S ROWS AS TUBES, word by word: the coloured tube with its glow, then the pale core. marks: light each word as it is sung.
  function tubes(ctx, cx, cy, bw, bh, g, alpha, rgb, glow, t, sing, dpr) {
    if (alpha <= 0.002 || !g.texts.length) return;
    var F = fit(ctx, g.texts, sing ? g.marks : null, bw, bh), fs = F.fs, gap = fs * 1.3, y0 = cy - (F.rows.length - 1) * gap / 2, hot = core(rgb);
    ctx.save();
    ctx.font = '700 ' + fs.toFixed(2) + 'px ' + FACE; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    var sp = ctx.measureText(' ').width;
    for (var r = 0; r < F.rows.length; r++) {
      var row = F.rows[r], words = row.s.split(' '), wd = [], total = sp * (words.length - 1), i;
      for (i = 0; i < words.length; i++) { wd.push(ctx.measureText(words[i]).width); total += wd[i]; }
      var x = cx - total / 2, y = y0 + r * gap;
      for (i = 0; i < words.length; i++) {
        var L = row.m ? LVM.wordLit(row.m, i, t) : 1, a = alpha * (UNLIT + (1 - UNLIT) * L);
        ctx.shadowColor = 'rgba(' + rgb + ',' + (a * (0.5 + 0.4 * glow)).toFixed(3) + ')'; ctx.shadowBlur = fs * (0.3 + 0.3 * glow) * dpr;
        ctx.lineWidth = fs * 0.11; ctx.strokeStyle = 'rgba(' + rgb + ',' + (a * 0.9).toFixed(3) + ')'; ctx.strokeText(words[i], x, y);
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(' + hot + ',' + a.toFixed(3) + ')'; ctx.fillText(words[i], x, y);
        x += wd[i] + sp;
      }
    }
    ctx.restore();
  }
  // how much of a group is still showing at time t, counting the slow fade after six seconds alone
  function hold(g, t) { return 1 - E((t - g.start - LVM.HOLD) / OUT); }

  LVM.piece('words', 'neon', {
    name: 'Neon sign',
    order: 40,
    options: [
      { key: 'colour', label: 'Colour', type: 'choice', choices: ['Pink', 'Blue', 'Mint', 'Gold', 'White'], def: 'Pink', std: 'colour' },
      { key: 'frame', label: 'Frame', type: 'choice', choices: ['Rounded', 'None'], def: 'Rounded' },
      { key: 'sing', label: 'Light up as sung', type: 'choice', choices: ['Off', 'Brighten'], def: 'Off' }
    ],
    draw: function (ctx, w, h, f, o, m) {
      var g = f.group, cur = g && g.cur;
      if (!cur) return;
      var rgb = m && m.colour ? U.triple(m.colour) : (TUBES[o.colour] || TUBES.Pink);
      var t = f.t, inA = E((t - cur.start) / FADE), sing = o.sing === 'Brighten' && !f.reduce;      // Less motion: every word lit
      var aCur = cur.texts.length ? inA * hold(cur, t) : 0, prev = g.prev && g.prev.texts.length && inA < 1 ? g.prev : null, aPrev = prev ? (1 - inA) * hold(prev, t) : 0;
      var fa = Math.min(1, aCur + aPrev);
      if (fa <= 0.002) return;
      // THE BREATH: a slow wave of the song's time and the music's drive (already smoothed); still under Less motion
      var glow = f.reduce ? 0.5 : U.clamp(0.5 + 0.3 * Math.sin(TAU * t / BREATH) + 0.6 * (f.drive - 0.5), 0, 1);
      // THE SIGN: one fixed size for a picture, in its middle (in the band under a square picture it fills the band)
      var band = !!f.band, ow = band ? w * 0.92 : Math.min(w * 0.88, h * 1.3), oh = band ? h * 0.84 : U.clamp(ow * 0.5, h * 0.2, h * 0.42);
      var cx = w / 2, cy = h * 0.5, pad = Math.min(ow, oh) * 0.14, dpr = f.dpr || 1;
      if (o.frame !== 'None') frame(ctx, cx - ow / 2, cy - oh / 2, ow, oh, rgb, fa, glow, dpr);
      if (prev) tubes(ctx, cx, cy, ow - 2 * pad, oh - 2 * pad, prev, aPrev, rgb, glow, t, sing, dpr);
      tubes(ctx, cx, cy, ow - 2 * pad, oh - 2 * pad, cur, aCur, rgb, glow, t, sing, dpr);
    }
  });
})();
