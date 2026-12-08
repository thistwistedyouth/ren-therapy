/* Qrious Fruity: the keepsakes (leg 6, brief 06; docs/PLAN.md sections 11 and 19.1). Loaded only when someone asks
   for a picture, so it never weighs on the first load. Everything is drawn here, on the device, with the site's own
   fonts and symbols: nothing is sent anywhere to make it.
   QF.keepsake.card({ song, name, gold, jackpot }) -> a story-sized picture (1080 by 1920) of the prize card: the card
   with its symbol, name, message and signature, the song, and "Won at rentherapy.co.uk". The message is read by the
   safety gate once more first, and left off if the gate would hold it today.
   QF.keepsake.cert({ date, gold }) -> the Certificate of Curiosity, Grade One (1080 by 1350).
   QF.keepsake.ticket({ ref, card, from }) -> the send-in ticket (1080 by 1350), leg 7.
   QF.keepsake.ticket({ win: true, ref, card, song, date }) -> a ticket for a win, from the deck (leg 8). */
(function () {
'use strict';
var QF = window.QF = window.QF || {};
var NUM = { sun: 'XIX', star: 'XVII', moon: 'XVIII', lovers: 'VI', strength: 'VIII' };
var INK = { sun: '#e08a00', star: '#0b8fb0', moon: '#3b2a8f', lovers: '#c2185b', strength: '#c0392b' };
var GLOW = { sun: '#ffb84d', star: '#7fd8ef', moon: '#9fb0ff', lovers: '#ff8fbf', strength: '#ff8a70' };
var ORDER = ['sun', 'star', 'moon', 'lovers', 'strength'];
var NAMES = { sun: 'The Sun', star: 'The Star', moon: 'The Moon', lovers: 'The Lovers', strength: 'Strength' };

function fonts() {
	if (!document.fonts || !document.fonts.load) return Promise.resolve();
	return Promise.all(['400 60px Monoton', '700 60px Cinzel', '600 60px Cinzel', '400 60px VT323', '400 30px Inter'].map(function (f) { return document.fonts.load(f).catch(function () {}); }));
}
// A tarot symbol from the page's own sprite, as a picture in the given colour.
function symbol(face, colour) {
	return new Promise(function (ok) {
		var src = document.getElementById('s-' + face), img = new Image();
		if (!src) { ok(null); return; }
		var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="240" height="240"><g fill="none" stroke="' + colour + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + src.innerHTML + '</g></svg>';
		img.onload = function () { ok(img); };
		img.onerror = function () { ok(null); };
		img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
	});
}
function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function wrap(x, text, maxW) {
	var out = [], row = '';
	String(text || '').split(/\s+/).forEach(function (w) { var t = row ? row + ' ' + w : w; if (row && x.measureText(t).width > maxW) { out.push(row); row = w; } else row = t; });
	if (row) out.push(row);
	return out;
}
function lines(x, text, cx, y, maxW, lh) { wrap(x, text, maxW).forEach(function (l, i) { x.fillText(l, cx, y + i * lh); }); return wrap(x, text, maxW).length * lh; }
function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function neon(x, text, cx, y, size) {
	x.font = '400 ' + size + 'px Monoton, "Arial Black", sans-serif';
	x.fillStyle = '#ff6fb7'; x.shadowColor = '#ff2d87'; x.shadowBlur = size * 0.5;
	x.fillText(text, cx, y); x.shadowBlur = size * 0.2; x.fillText(text, cx, y);
	x.shadowBlur = 0;
}

function card(info) {
	var song = info.song || {}, g = NUM[song.genre] ? song.genre : 'sun', gold = info.gold ? '#e5b93c' : '#c9a24a';
	var said = String(song.card || ''), G = window.QFGate;
	if (!G || G.check(said) !== 'clear') said = ''; // the gate reads it once more; a held message is never drawn
	return Promise.all([fonts(), symbol(g, INK[g])]).then(function (r) {
		var img = r[1], W = 1080, H = 1920, c = canvas(W, H), x = c.getContext('2d');
		var bg = x.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.45, H * 0.75);
		bg.addColorStop(0, '#3a1d6a'); bg.addColorStop(0.55, '#140c30'); bg.addColorStop(1, '#05040f');
		x.fillStyle = bg; x.fillRect(0, 0, W, H);
		x.textAlign = 'center'; x.textBaseline = 'alphabetic';
		x.fillStyle = '#ffc857'; x.font = '400 30px Inter, sans-serif';
		x.fillText('THE DEPARTMENT OF QRIOUS THREADS PRESENTS', W / 2, 120);
		neon(x, 'QRIOUS FRUITY', W / 2, 235, 92);
		// the card
		var CW = 800, CH = 1180, X = (W - CW) / 2, Y = 330;
		x.save(); x.translate(W / 2, Y + CH / 2); x.rotate(-0.025); x.translate(-W / 2, -(Y + CH / 2));
		x.shadowColor = info.gold ? 'rgba(255,200,87,.7)' : 'rgba(143,168,255,.35)'; x.shadowBlur = 70;
		rr(x, X - 16, Y - 16, CW + 32, CH + 32, 40); x.fillStyle = info.gold ? '#3a2a08' : '#1a1640'; x.fill();
		x.shadowBlur = 0;
		rr(x, X - 16, Y - 16, CW + 32, CH + 32, 40); x.lineWidth = 6; x.strokeStyle = gold; x.stroke();
		var cream = x.createLinearGradient(0, Y, 0, Y + CH); cream.addColorStop(0, '#fbf3e2'); cream.addColorStop(1, '#efe1c4');
		rr(x, X, Y, CW, CH, 30); x.fillStyle = cream; x.fill(); x.lineWidth = 5; x.strokeStyle = gold; x.stroke();
		var cx = W / 2, y = Y + 100;
		x.fillStyle = '#8a6a1f'; x.font = '700 40px Cinzel, Georgia, serif'; x.fillText(NUM[g], cx, y);
		if (img) x.drawImage(img, cx - 120, y + 30, 240, 240);
		y += 360;
		x.fillStyle = '#2a2140'; x.font = '700 70px Cinzel, Georgia, serif'; x.fillText((info.name || NAMES[g]).toUpperCase(), cx, y);
		y += 70;
		if (info.jackpot) { x.fillStyle = '#8a5a00'; x.font = '400 54px VT323, monospace'; x.fillText('JACKPOT: A LIVE SESSION', cx, y); y += 60; }
		if (info.gold) { x.fillStyle = '#8a5a00'; x.font = '400 48px VT323, monospace'; x.fillText('A RARE GOLD CARD', cx, y); y += 56; }
		if (said) {
			x.fillStyle = '#3d3358'; x.font = '600 44px Cinzel, Georgia, serif';
			y += 30 + lines(x, '“' + said + '”', cx, y + 30, CW - 120, 62);
			x.fillStyle = '#5b4f78'; x.font = 'italic 400 34px Inter, sans-serif';
			x.fillText('Signed, ' + (song.by || 'Anonymous'), cx, y + 30); y += 60;
		}
		x.fillStyle = '#6b5f86'; x.font = '400 34px Inter, sans-serif';
		lines(x, 'The song: ' + (song.title || '') + ', by ' + (song.artist || ''), cx, Math.max(y + 50, Y + CH - 150), CW - 120, 46);
		x.restore();
		x.fillStyle = '#ffc857'; x.shadowColor = '#ff9d00'; x.shadowBlur = 16;
		x.font = '400 76px VT323, monospace'; x.fillText('WON AT RENTHERAPY.CO.UK', W / 2, 1700);
		x.shadowBlur = 0; x.fillStyle = '#c9a86a'; x.font = '400 30px Inter, sans-serif';
		x.fillText('A fruit machine that pays out in songs, never money. 18+.', W / 2, 1780);
		return c;
	});
}

function cert(info) {
	var golds = Array.isArray(info.gold) ? info.gold : [];
	return Promise.all([fonts()].concat(ORDER.map(function (g) { return symbol(g, golds.indexOf(g) > -1 ? '#b8860b' : INK[g]); }))).then(function (r) {
		var W = 1080, H = 1350, c = canvas(W, H), x = c.getContext('2d');
		x.fillStyle = '#05040f'; x.fillRect(0, 0, W, H);
		var p = x.createLinearGradient(0, 0, 0, H); p.addColorStop(0, '#fbf3e2'); p.addColorStop(1, '#ecdcb9');
		rr(x, 50, 50, W - 100, H - 100, 30); x.fillStyle = p; x.fill();
		x.lineWidth = 8; x.strokeStyle = '#c9a24a'; x.stroke();
		rr(x, 80, 80, W - 160, H - 160, 20); x.lineWidth = 3; x.stroke();
		x.textAlign = 'center';
		x.fillStyle = '#8a6a1f'; x.font = '600 30px Cinzel, Georgia, serif'; x.fillText('THE DEPARTMENT OF QRIOUS THREADS', W / 2, 200);
		x.fillStyle = '#2a2140'; x.font = '700 76px Cinzel, Georgia, serif'; x.fillText('Certificate', W / 2, 340); x.fillText('of Curiosity', W / 2, 430);
		x.fillStyle = '#c2185b'; x.font = '400 64px VT323, monospace'; x.fillText('GRADE ONE', W / 2, 520);
		x.fillStyle = '#3d3358'; x.font = '400 36px Inter, sans-serif';
		lines(x, 'This certifies that the holder has won all five cards: The Sun, The Star, The Moon, The Lovers and Strength.', W / 2, 620, W - 260, 52);
		ORDER.forEach(function (g, i) { var img = r[i + 1]; if (img) x.drawImage(img, W / 2 - 360 + i * 150, 790, 120, 120); });
		x.fillStyle = '#5b4f78'; x.font = 'italic 400 34px Inter, sans-serif';
		x.fillText('Awarded ' + (info.date || ''), W / 2, 1000);
		x.fillStyle = '#8a6a1f'; x.font = '400 28px Inter, sans-serif';
		x.fillText('Licence No. Q7-F21. Pays out in truth only.', W / 2, 1110);
		x.fillStyle = '#c2185b'; x.font = '400 52px VT323, monospace'; x.fillText('RENTHERAPY.CO.UK', W / 2, 1190);
		return c;
	});
}

// Leg 7: the send-in ticket (1080 by 1350): the Department's receipt for a song filed. Its reference, card, nickname and
// +2; never the message (Clive has not read it yet).
function ticket(info) {
	return fonts().then(function () {
		var W = 1080, H = 1350, c = canvas(W, H), x = c.getContext('2d');
		x.fillStyle = '#05040f'; x.fillRect(0, 0, W, H);
		var g = x.createRadialGradient(W / 2, 300, 50, W / 2, 400, 900); g.addColorStop(0, '#3a2a08'); g.addColorStop(1, '#05040f');
		x.fillStyle = g; x.fillRect(0, 0, W, H);
		// the paper, with a torn foot
		var L = 170, R = W - 170, T = 150, B = 1130;
		x.beginPath(); x.moveTo(L, T); x.lineTo(R, T); x.lineTo(R, B);
		for (var i = 0; i <= 12; i++) x.lineTo(R - (R - L) * i / 12, B + (i % 2 ? 28 : 0));
		x.closePath(); x.fillStyle = '#fffdf6'; x.fill();
		x.textAlign = 'center'; x.fillStyle = '#1b1b1b';
		x.font = '400 78px VT323, monospace'; x.fillText('QRIOUS FRUITY', W / 2, 270);
		x.font = '400 40px VT323, monospace'; x.fillText('THE DEPARTMENT OF QRIOUS THREADS', W / 2, 330);
		x.setLineDash([14, 10]); x.lineWidth = 4; x.beginPath(); x.moveTo(L + 40, 380); x.lineTo(R - 40, 380); x.stroke();
		x.textAlign = 'left'; x.font = '400 58px VT323, monospace';
		// Leg 8: a ticket for every win (info.win): the song, the card, the date and its number, from the deck.
		x.fillText(info.win ? 'PAID OUT: ONE SONG' : 'FILED: STIMULUS RECEIVED', L + 50, 460);
		var rows = info.win ? [['NO.', String(info.ref || '').replace(/^No\. /, '')], ['CARD', String(info.card || '').toUpperCase()], ['DATE', String(info.date || '').toUpperCase()], ['MONEY', 'NONE, EVER']]
			: [['REF', info.ref || ''], ['CARD', String(info.card || '').toUpperCase()], ['FROM', String(info.from || 'Anonymous').toUpperCase().slice(0, 24)], ['CREDITS', '+2']];
		rows.forEach(function (r, k) {
			var y = 560 + k * 90;
			x.textAlign = 'left'; x.fillText(r[0], L + 50, y);
			x.textAlign = 'right'; x.fillText(r[1], R - 50, y);
			var a = L + 60 + x.measureText(r[0]).width + 20, b = R - 60 - x.measureText(r[1]).width - 20;
			x.textAlign = 'left';
			for (var d = a; d < b; d += 22) x.fillRect(d, y - 6, 6, 6);
		});
		x.beginPath(); x.moveTo(L + 40, 900); x.lineTo(R - 40, 900); x.stroke(); x.setLineDash([]);
		x.textAlign = 'center'; x.font = '400 46px VT323, monospace';
		lines(x, info.win ? String(info.song || '').slice(0, 90) : 'The Department will review your stimulus. Approval pays +10.', W / 2, 980, R - L - 120, 54);
		x.fillStyle = '#ffc857'; x.font = '400 52px VT323, monospace'; x.fillText('RENTHERAPY.CO.UK', W / 2, 1240);
		x.fillStyle = '#c9b8ff'; x.font = '400 30px Inter, sans-serif'; x.fillText('A fruit machine that pays out in songs, never money. 18+.', W / 2, 1300);
		return c;
	});
}

QF.keepsake = { card: card, cert: cert, ticket: ticket };
})();
