/* Qrious Fruity: the deck and the sealed spin's panel (leg 8, brief 08). Fetched by return.js only when #deck or #gift
   is opened (tools/late-load.txt).
   THE DECK: every card this device has won (the last 30), each with its ticket: the song, the card, the date and a
   number. See it again, Share it, or save the ticket as a picture (keepsake.js). Today's Daily Draw and a sealed spin
   waiting are offered here too. Kept on this device only (rtm.deck).
   SEND A SPIN TO A FRIEND: a card and one of the Department's notes (public/notes.js) make a sealed link. A friend
   sees no words a visitor typed. The typed note (switch spin_note_typed, OFF; card 12) goes through the page's gate
   and then the server's (api/note.php, also off unless the host turns it on), and a held note gets the gate's card. */
(function () {
'use strict';
var S = window.QF_SWITCHES || {};
function on(k) { return S[k] !== false; }
function $(id) { return document.getElementById(id); }
var QF = window.QF, B = QF && QF.back, G = window.QFGate;
if (!B) return;
var NAMES = B.names;
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function sym(face) {
	var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	s.setAttribute('class', 'ic'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
	var u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#s-' + face); s.appendChild(u);
	return s;
}
function key(text, fn, label) { var k = el('button', 'ck', text); k.type = 'button'; if (label) k.setAttribute('aria-label', label); k.addEventListener('click', fn); return k; }
function tell(node, text) { if (!node) return; node.textContent = ''; setTimeout(function () { node.textContent = text; }, 60); }
function nice(day) { var p = String(day).split('-'), m = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return p.length === 3 ? Number(p[2]) + ' ' + m[Number(p[1]) - 1] + ' ' + p[0] : day; }
function num(n) { return 'No. ' + ('000' + n).slice(-4); }
function toMachine(then) { window.location.hash = 'machine'; setTimeout(then, 120); }

// The styles for the deck and the sealed spin's panel come with this file, so they do not weigh on the first visit.
var css = document.createElement('style');
css.textContent = [
	'.decklist{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow:auto}',
	'.decklist .empty{font-size:13px;color:var(--dim)}',
	'.dk{display:grid;grid-template-columns:26px 1fr;gap:2px 8px;align-items:center;padding:6px 8px;border:1px solid var(--rule);border-radius:10px;background:#100c24}',
	'.dk .ic{width:22px;height:22px;color:var(--amber)}',
	'.dk.g-sun .ic{color:#ffb84d}.dk.g-star .ic{color:#7fd8ef}.dk.g-moon .ic{color:#b9c8ff}.dk.g-lovers .ic{color:#ff8fbf}.dk.g-strength .ic{color:#ff8a70}',
	'.dkw{display:flex;flex-direction:column;font-size:12px;line-height:1.3;min-width:0}',
	'.dkn{font:400 15px/1 var(--led);color:var(--amber)}',
	'.dkk{grid-column:2;display:flex;gap:6px;flex-wrap:wrap}',
	'.dkk .ck,.drawrow .ck{min-height:36px;padding:2px 10px;border-style:solid;background:#141a3d;color:#eef0ff;cursor:pointer;font-size:12px}',
	'.drawrow{display:flex;flex-direction:column;gap:6px}',
	'.drawrow[hidden],#gift-own-row[hidden]{display:none}',
	'.giftform select{width:100%;min-height:44px;border-radius:10px;border:1px solid var(--rule);background:#0b0820;color:var(--ink);font:inherit;padding:6px 8px}',
	'.giftform input{width:100%;min-height:44px;border-radius:10px;border:1px solid var(--rule);background:#0b0820;color:var(--ink);font:inherit;padding:6px 8px}'
].join('\n');
document.head.appendChild(css);

/* ---------------------------------------------------------------- the deck */
function drawDeck() {
	var list = $('deck-list'), status = $('deck-status'), row = $('draw-row');
	if (!list) return;
	if (row) {
		row.textContent = '';
		var gifts = [];
		if (B.drawWaiting()) gifts.push(key('Today\'s draw is ' + NAMES[B.draw()] + ': take its free spin', function () { toMachine(B.takeDraw); }));
		var s = B.sealed();
		if (s) gifts.push(key('A sealed spin on ' + NAMES[s.g] + ' is waiting: open it', function () { toMachine(B.openSealed); }));
		gifts.forEach(function (k) { row.appendChild(k); });
		row.hidden = !gifts.length;
	}
	var deck = B.deck();
	list.textContent = '';
	if (!deck.length) { list.appendChild(el('li', 'empty', 'The deck is empty. Your first win deals its first card, and its ticket lands here.')); return; }
	deck.forEach(function (t) {
		var song = B.findSong(t.i), li = el('li', 'dk g-' + t.g), words = el('p', 'dkw');
		li.appendChild(sym(t.k === 'jackpot' ? 'gold' : t.g));
		words.appendChild(el('span', 'dkn', num(t.n) + ', ' + nice(t.d)));
		words.appendChild(el('span', 'dks', NAMES[t.g] + (t.k === 'jackpot' ? ' (jackpot)' : '') + ': ' + (song ? song.title + ', by ' + song.artist : 'a song that has left the machine')));
		li.appendChild(words);
		var keys = el('p', 'dkk');
		if (song) {
			keys.appendChild(key('See it', function () { toMachine(function () { QF.player.deal(song, t.k, { again: true }); }); }, 'See the card: ' + song.title));
			if (QF.crowd && on('share')) keys.appendChild(key('Share', function () { QF.crowd.share(song, status); }, 'Share ' + song.title));
		}
		if (QF.crowd && on('share_picture')) keys.appendChild(key('Ticket', function () {
			QF.crowd.sharePicture(function (K) { return K.ticket({ win: true, ref: num(t.n), card: NAMES[t.g], song: song ? song.title + ', by ' + song.artist : 'A song that has left the machine', date: nice(t.d) }); },
				'qrious-fruity-ticket-' + t.n + '.jpg', status, 'Paid out at rentherapy.co.uk: ' + NAMES[t.g] + '.');
		}, 'Save the ticket for ' + num(t.n) + ' as a picture'));
		li.appendChild(keys);
		list.appendChild(li);
	});
}

/* ---------------------------------------------------------------- send a spin to a friend */
var built = false;
function buildGift() {
	var gbox = $('giftbox');
	if (gbox && !$('giftform')) gbox.innerHTML =
	'<form class="sendform giftform" id="giftform" action="#gift" novalidate>' +
	'<p class="sfrow"><label for="gift-card">The card it lands on</label>' +
	'<select id="gift-card"><option value="sun">The Sun (happy)</option><option value="star">The Star (truth)</option><option value="moon">The Moon (dark)</option><option value="lovers">The Lovers (love)</option><option value="strength">Strength (fight)</option></select></p>' +
	'<p class="sfrow"><label for="gift-note">The Department&#39;s note</label>' +
	'<select id="gift-note"></select></p>' +
	'<p class="sfrow" id="gift-own-row" hidden><label for="gift-own">Or your own words <span class="sfsub">(read by the safety gate first)</span></label>' +
	'<input id="gift-own" type="text" maxlength="80" autocomplete="off" aria-describedby="gift-own-note"></p>' +
	'<p class="sfhint" id="gift-own-note" aria-live="polite"></p>' +
	'<button type="submit" class="sfgo">Make the sealed link</button>' +
	'</form>';
	var form = $('giftform'), sel = $('gift-note'), card = $('gift-card'), own = $('gift-own'), ownRow = $('gift-own-row'), status = $('gift-status'), off = $('gift-off');
	if (!form || !sel || !card) return;
	if (QF.giftCard && NAMES[QF.giftCard]) card.value = QF.giftCard;
	QF.giftCard = null;
	if (built) return;
	built = true;
	(window.QF_NOTES || []).forEach(function (n, i) { var o = el('option', null, n); o.value = String(i); sel.appendChild(o); });
	if (off) off.hidden = true;
	form.hidden = false;
	var typed = on('spin_note_typed') && own && ownRow && G;
	if (typed) ownRow.hidden = false;
	var ownNote = $('gift-own-note'), out = $('gift-out');
	function reread() {
		if (!typed || !ownNote) return;
		ownNote.textContent = '';
		if (G.check(own.value) === 'crisis') {
			ownNote.appendChild(document.createTextNode('Samaritans: '));
			var a = el('a', null, 'call 116 123'); a.href = 'tel:116123'; ownNote.appendChild(a);
			ownNote.appendChild(document.createTextNode('. Free, any time, day or night (UK and Ireland).'));
		}
	}
	if (typed) own.addEventListener('input', reread);
	function link(extra) {
		var code = QF.crowd && QF.crowd.code(), home = QF.crowd ? QF.crowd.home() : window.location.origin + '/';
		return home + '?spin=' + card.value + '.' + sel.value + (extra ? '&t=' + encodeURIComponent(extra) : '') + (code ? '&f=' + code : '');
	}
	function send(url, note) {
		var text = 'A sealed spin for you at the Qrious Fruity machine: one free pull that lands on ' + NAMES[card.value] + '. "' + note + '"';
		if (QF.crowd) QF.crowd.send(url, text, status, 'The sealed link is copied. Paste it to your friend: it opens the machine with one free pull on ' + NAMES[card.value] + '.');
		else tell(status, 'Copy this link: ' + url);
	}
	function heldCard(kind) {
		if (!out) return;
		out.textContent = '';
		if (QF.gateCard) out.appendChild(QF.gateCard(kind));
		else out.appendChild(el('p', null, 'The machine will not send that note. Samaritans are there day or night on 116 123 (UK).'));
		out.hidden = false;
		var h = out.querySelector('h3');
		if (h) { h.tabIndex = -1; h.focus(); }
	}
	form.addEventListener('submit', function (e) {
		e.preventDefault();
		if (out) out.hidden = true;
		var words = typed ? own.value.trim() : '';
		if (!words) { send(link(''), (window.QF_NOTES || [])[Number(sel.value)] || ''); return; }
		// THE TYPED NOTE (off until Clive says): the page's gate first, then the server's. Held: the card, no link.
		var k = G.check(words);
		if (k !== 'clear') { heldCard(k); }
		if (!window.fetch) return;
		tell(status, 'The Department is reading your note...');
		window.fetch('api/note.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: words, genre: card.value }), cache: 'no-store', credentials: 'omit' })
			.then(function (r) { return r.json(); })
			.then(function (d) {
				if (d && d.held) { tell(status, ''); if (k === 'clear') heldCard(d.kind); return; }
				if (k !== 'clear') return;
				if (d && d.ok && d.kind === 'clear' && G.check(d.note) === 'clear') { send(link(d.note), d.note); return; }
				tell(status, d && d.error === 'off' ? 'Your own words are not switched on yet. Choose one of the Department\'s notes.' :
					d && d.error === 'rude' ? 'The Department will not send that word to a friend. Try other words, or choose one of its notes.' :
					'The Department could not read your note just now. Choose one of its notes, or try again later.');
			})
			.catch(function () { if (k === 'clear') tell(status, 'The Department could not read your note just now. Choose one of its notes, or try again later.'); });
	});
}

function focusHead(id) { var h = $(id); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
QF.deck = {
	open: function (which) {
		if (which === 'deck') { drawDeck(); focusHead('deck-h'); }
		if (which === 'gift') { buildGift(); focusHead('gift-h'); }
	}
};
document.addEventListener('keydown', function (e) {
	var h = window.location.hash.slice(1);
	if ((e.key === 'Escape' || e.key === 'Esc') && (h === 'deck' || h === 'gift')) { e.preventDefault(); window.location.hash = 'machine'; }
});
})();
