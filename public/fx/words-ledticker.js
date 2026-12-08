/* Words: LED ticker (relay run 16 leg 148e, brief 368; docs/ideas/the-artists-side.md 3.10, contract 10.9). A STRIP OF SMALL LIGHTS
   ACROSS THE SCREEN, THE WORDS PASSING THROUGH IT AT THE PACE OF THE SINGING. The letters are this piece's own: a five by seven grid of
   lights for each (A to Z, 0 to 9 and the common marks; a letter with an accent is shown without it, and any other as a small box), so
   no font is loaded and the ticker looks the same on every device. Each word reaches the reading point (a quarter of the way along the
   strip) at the moment it is sung, the words between moving at the pace from one sung word to the next, and after the last word the
   line runs on at that pace and out of the strip as the next line comes in. The text moves smoothly: a light between two columns is
   lit in part by each, so no light ever snaps from dark to full.
   Colour: Amber, Red, Green, Blue, White (a colour the strip hands the piece wins). Size: Slim, Big. Lights: Round, Square.
   Everything is worked out from the song's time only, so the same moment draws the same picture and a seek cannot put it out. Nothing
   flashes: every light eases, a line eases in over 0.35 s as the one before eases out, and a line left alone fades after six seconds.
   The lights are small and never a large red area. Under Less motion nothing moves: the strip shows as much of the line as it holds,
   the part with the word being sung, and changes part by easing out and in. Written new for this plugin. Copyright The Matlock Therapy
   Centre Ltd. */
(function () {
  'use strict';
  var U = LVM.util, E = U.ease;
  var FADE = 0.35, OUT = 0.5, READ = 0.25, MIN_PACE = 9, MIN_GAP = 0.12, ROWS = 9, SPACE = 3, BETWEEN = 6;
  var COLOURS = { Amber: '255,176,60', Red: '255,90,80', Green: '120,240,130', Blue: '120,180,255', White: '245,245,240' };
  // THE LETTERS: seven rows of five lights each, the leftmost light the 16s bit
  var G = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
    E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
    '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 2, 4, 8, 31], '3': [31, 2, 4, 2, 1, 17, 14],
    '4': [2, 6, 10, 18, 31, 2, 2], '5': [31, 16, 30, 1, 1, 17, 14], '6': [6, 8, 16, 30, 17, 17, 14], '7': [31, 1, 2, 4, 8, 8, 8],
    '8': [14, 17, 17, 14, 17, 17, 14], '9': [14, 17, 17, 15, 1, 2, 12],
    '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4],
    '\'': [12, 4, 8, 0, 0, 0, 0], '’': [12, 4, 8, 0, 0, 0, 0], '‘': [12, 4, 8, 0, 0, 0, 0], '"': [10, 10, 0, 0, 0, 0, 0],
    '“': [10, 10, 0, 0, 0, 0, 0], '”': [10, 10, 0, 0, 0, 0, 0], '-': [0, 0, 0, 31, 0, 0, 0], ':': [0, 12, 12, 0, 12, 12, 0],
    ';': [0, 12, 12, 0, 12, 4, 8], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8], '&': [12, 18, 20, 8, 21, 18, 13],
    '/': [0, 1, 2, 4, 8, 16, 0], '+': [0, 4, 4, 31, 4, 4, 0], '*': [0, 4, 21, 14, 21, 4, 0], '#': [10, 10, 31, 10, 31, 10, 10],
    '%': [24, 25, 2, 4, 8, 19, 3], '@': [14, 17, 23, 21, 23, 16, 15], '=': [0, 0, 31, 0, 31, 0, 0], '_': [0, 0, 0, 0, 0, 0, 31]
  };
  var BOX = [0, 0, 14, 10, 14, 0, 0];
  // the columns of one letter, each a 7-bit column (top light the 1s bit), with its empty columns at the sides trimmed
  var cache = {};
  function glyph(ch) {
    if (cache[ch]) return cache[ch];
    var c = ch;
    try { c = ch.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { c = ch; }
    c = c.toUpperCase();
    var rows = G[c] || G[ch] || BOX, cols = [], x, y, lo = 5, hi = -1;
    for (x = 0; x < 5; x++) {
      var v = 0;
      for (y = 0; y < 7; y++) if (rows[y] & (16 >> x)) v |= 1 << y;
      cols.push(v);
      if (v) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
    cache[ch] = hi < 0 ? [0, 0, 0] : cols.slice(lo, hi + 1);
    return cache[ch];
  }
  // A GROUP AS A ROW OF COLUMNS: { cols, words: [{ at, x }] }, x where each word's first column is; one blank column between letters
  function lay(g) {
    var cols = [], words = [], i, j, c;
    for (i = 0; i < g.texts.length; i++) {
      var ws = LVM.wordsOf(g.texts[i]), m = (g.marks && g.marks[i]) || [];
      if (i > 0) for (c = 0; c < BETWEEN; c++) cols.push(0);
      for (j = 0; j < ws.length; j++) {
        if (j > 0) for (c = 0; c < SPACE; c++) cols.push(0);
        words.push({ at: m[j] != null ? m[j] : g.start, x: cols.length, w: 0 });
        var chars = Array.from(ws[j]);
        for (c = 0; c < chars.length; c++) { if (c > 0) cols.push(0); cols = cols.concat(glyph(chars[c])); }
        words[words.length - 1].w = cols.length - words[words.length - 1].x;
      }
    }
    return { cols: cols, words: words };
  }
  // WHERE THE TEXT STANDS AT TIME t: the column at the reading point. Each word's first column is there when it is sung; between two
  // words it moves at their pace; before the first word it comes in at the pace of the first two; after the last it runs on.
  function readAt(L, t) {
    var ws = L.words, n = ws.length, i, ts = [];
    if (!n) return 0;
    for (i = 0; i < n; i++) ts.push(i ? Math.max(ws[i].at, ts[i - 1] + MIN_GAP) : ws[i].at);
    var pace = n > 1 ? Math.max(MIN_PACE, (ws[1].x - ws[0].x) / Math.max(MIN_GAP, ts[1] - ts[0])) : MIN_PACE * 1.5;
    if (t <= ts[0]) return ws[0].x - (ts[0] - t) * pace;
    for (i = 0; i + 1 < n; i++) if (t < ts[i + 1]) return ws[i].x + (ws[i + 1].x - ws[i].x) * (t - ts[i]) / (ts[i + 1] - ts[i]);
    if (n > 1) pace = Math.max(MIN_PACE, (ws[n - 1].x - ws[n - 2].x) / Math.max(MIN_GAP, ts[n - 1] - ts[n - 2]));
    return ws[n - 1].x + (t - ts[n - 1]) * pace;
  }
  // UNDER LESS MOTION: where the strip's still window starts, the part of the line holding the word being sung, and when that part began
  function pageAt(L, t, span) {
    var ws = L.words, start = 0, began = ws.length ? ws[0].at : 0;
    for (var i = 0; i < ws.length; i++) {
      if (ws[i].at > t && i > 0) break;
      if (ws[i].x + ws[i].w - start > span) { start = ws[i].x; began = ws[i].at; }
    }
    return { start: start, began: began };
  }
  // how lit column c of the text is in row y (0 to 1), the text moved by a part of a column
  function on(cols, c, y) { return c >= 0 && c < cols.length && (cols[c] & (1 << y)) ? 1 : 0; }

  // THE STRIP: its box, and every light in it lit by the groups handed (each { L, at, alpha })
  function strip(ctx, w, h, shows, rgb, big, round, band) {
    var sh = band ? h * 0.8 : U.clamp(h * (big ? 0.16 : 0.1), 36, big ? 200 : 120);
    var p = sh / ROWS, n = Math.max(12, Math.floor(w * 0.94 / p)), x0 = (w - n * p) / 2, y0 = h / 2 - sh / 2, r = p * 0.36, i, c, y;
    var any = 0;
    for (i = 0; i < shows.length; i++) any = Math.max(any, shows[i].alpha);
    if (any <= 0.002) return;
    ctx.save();
    ctx.fillStyle = 'rgba(8,8,10,' + (0.62 * any).toFixed(3) + ')';
    ctx.beginPath(); ctx.rect(x0 - p * 0.5, y0, n * p + p, sh); ctx.fill();
    // the lights of each column, summed over the groups on show
    var lit = [];
    for (c = 0; c < n; c++) {
      var col = [0, 0, 0, 0, 0, 0, 0];
      for (i = 0; i < shows.length; i++) {
        var s = shows[i], at = s.at + (c - Math.round(n * READ)), base = Math.floor(at), fr = at - base;
        for (y = 0; y < 7; y++) col[y] += s.alpha * ((1 - fr) * on(s.L.cols, base, y) + fr * on(s.L.cols, base + 1, y));
      }
      lit.push(col);
    }
    // the dark lights first, as one shape; then each lit light at its own strength
    ctx.fillStyle = 'rgba(' + rgb + ',' + (0.07 * any).toFixed(3) + ')';
    ctx.beginPath();
    for (c = 0; c < n; c++) for (y = 0; y < 7; y++) if (lit[c][y] < 0.98) dot(ctx, x0 + c * p + p / 2, y0 + (y + 1) * p + p / 2, r, round);
    ctx.fill();
    ctx.shadowColor = 'rgba(' + rgb + ',0.8)'; ctx.shadowBlur = p * 0.6;
    for (c = 0; c < n; c++) for (y = 0; y < 7; y++) {
      var k = Math.min(1, lit[c][y]);
      if (k <= 0.01) continue;
      ctx.fillStyle = 'rgba(' + rgb + ',' + (0.95 * k).toFixed(3) + ')';
      ctx.beginPath(); dot(ctx, x0 + c * p + p / 2, y0 + (y + 1) * p + p / 2, r * 1.08, round); ctx.fill();
    }
    ctx.restore();
  }
  function dot(ctx, x, y, r, round) {
    if (round) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); } else ctx.rect(x - r, y - r, r * 2, r * 2);
  }
  function hold(g, t) { return 1 - E((t - g.start - LVM.HOLD) / OUT); }
  function span(w, h, big, band) { var sh = band ? h * 0.8 : U.clamp(h * (big ? 0.16 : 0.1), 36, big ? 200 : 120); return Math.max(12, Math.floor(w * 0.94 / (sh / ROWS))); }

  LVM.piece('words', 'ledticker', {
    name: 'LED ticker',
    order: 67,
    options: [
      { key: 'colour', label: 'Colour', type: 'choice', choices: ['Amber', 'Red', 'Green', 'Blue', 'White'], def: 'Amber', std: 'colour' },
      { key: 'size', label: 'Size', type: 'choice', choices: ['Slim', 'Big'], def: 'Slim' },
      { key: 'lights', label: 'Lights', type: 'choice', choices: ['Round', 'Square'], def: 'Round' }
    ],
    // (for the suite) the letters' columns, and a group laid out as columns
    kit: { glyph: glyph, lay: lay, readAt: readAt },
    draw: function (ctx, w, h, f, o, m) {
      var g = f.group, cur = g && g.cur;
      if (!cur) return;
      var rgb = m && m.colour ? U.triple(m.colour) : (COLOURS[o.colour] || COLOURS.Amber), big = o.size === 'Big', round = o.lights !== 'Square';
      var t = f.t, still = !!f.reduce, inA = E((t - cur.start) / FADE), shows = [], n = span(w, h, big, f.band), lead = Math.round(n * READ);
      var add = function (grp, alpha) {
        if (alpha <= 0.002 || !grp.texts.length) return;
        var L = lay(grp);
        if (!still) { shows.push({ L: L, at: readAt(L, t), alpha: alpha }); return; }
        // Less motion: the part of the line that holds the word being sung stands still in the strip; a new part eases in over the last
        var pg = pageAt(L, t, n - 2), was = pageAt(L, pg.began - 0.001, n - 2), k = E((t - pg.began) / FADE);
        shows.push({ L: L, at: pg.start + lead - 1, alpha: alpha * (was.start === pg.start ? 1 : k) });
        if (was.start !== pg.start && k < 1) shows.push({ L: L, at: was.start + lead - 1, alpha: alpha * (1 - k) });
      };
      if (g.prev && inA < 1) add(g.prev, (1 - inA) * hold(g.prev, t));
      add(cur, inA * hold(cur, t));
      strip(ctx, w, h, shows, rgb, big, round, f.band);
    }
  });
})();
