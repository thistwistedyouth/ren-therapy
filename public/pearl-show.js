/* Qrious Fruity: where the pearls appear (leg 7, brief 07; PLAN section 17).
   The pearls (public/pearls.js, written by tools/pearls/build.py) are short opening lines from Clive's LineSwiper
   microbooks. Both files are fetched only after the first pull (life.js loads them; tools/late-load.txt).
   WHERE: written across the closed curtains before a song (player.js asks), under the message on the tarot card with
   "Read further" (player.js asks), drifting on the glass (the back panel on a computer; the reels' glass in attract mode on
   a phone), and now and then in the advisory display (life.js asks for ledLine()).
   NEVER ON TOP OF YOUTUBE'S PLAYER: the curtains are gone before the player shows; the glass on a phone lies under the
   stage (and shows only in attract mode, when no song can be up); the back panel on a computer is beside the screen.
   During a song the glass pearl rests unless the visitor turned on "Pearls during songs" (off to begin with).
   Every pearl credits its book: "From <title>, a LineSwiper microbook. Read the whole thing."
   Every pearl passed the safety gate when it was built, and passes again in every quick round (tools/gate/test.js);
   the page reads each again here too, and leaves out any the gate would hold. */
(function () {
'use strict';
var S = window.QF_SWITCHES || {};
function on(k) { return S[k] !== false; }
var QF = window.QF = window.QF || {};
var G = window.QFGate;
var ALL = (window.QF_PEARLS || []).filter(function (p) {
	return p && typeof p.t === 'string' && typeof p.b === 'string' && /^https:\/\/lineswiper\.com\//.test(p.u || '') &&
		(!G || (G.check(p.t) === 'clear' && !G.rude(p.t) && G.check(p.b) === 'clear' && !G.rude(p.b)));
});
if (!ALL.length || !on('pearls')) return;
function $(id) { return document.getElementById(id); }
function still() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function phone() { return !(window.matchMedia && matchMedia('(min-width: 900px)').matches); }

var recent = [];
function pick(genre) {
	var list = ALL.filter(function (p) { return (!genre || p.g === genre) && recent.indexOf(p) === -1; });
	if (!list.length) list = ALL.filter(function (p) { return !genre || p.g === genre; });
	if (!list.length) list = ALL;
	var p = list[Math.floor(Math.random() * list.length)];
	recent.push(p); if (recent.length > 24) recent.shift();
	return p;
}
function credit(p) { return 'From ' + p.b + ', a LineSwiper microbook. Read the whole thing.'; }
function writeOn(el) {
	if (!el.animate) return;
	if (still()) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease' });
	else el.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 0.6 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 1500, easing: 'linear' });
}

// THE CURTAINS: before a song, written across them under its name.
function curtain(song) {
	var box = $('c-pearl');
	if (!box) return;
	var p = pick(song && song.genre);
	box.querySelector('.cpt').textContent = '“' + p.t + '”';
	box.querySelector('.cpb').textContent = credit(p);
	box.hidden = false;
	writeOn(box.querySelector('.cpt'));
}
// THE CARD: under the sender's message, with Read further (the book's own page on lineswiper.com).
function card(song) {
	var box = $('card-pearl');
	if (!box) return;
	var p = pick(song && song.genre);
	box.querySelector('.cpt').textContent = '“' + p.t + '”';
	var by = box.querySelector('.cpb');
	by.textContent = 'From ' + p.b + ', a LineSwiper microbook. ';
	var a = document.createElement('a');
	a.href = p.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
	a.textContent = 'Read further';
	a.setAttribute('aria-label', 'Read further: ' + p.b + ', on LineSwiper (opens a new tab)');
	by.appendChild(a);
	box.hidden = false;
}
// THE ADVISORY: one line for the LED tape now and then.
function ledLine() { var p = pick(); return '“' + p.t.toUpperCase() + '” FROM ' + p.b.toUpperCase() + ', A LINESWIPER MICROBOOK'; }

// THE GLASS: a pearl drifts in, rests a while, and drifts out; then another.
var cabinet = $('machine'), glass = null, timer = 0, showing = false;
function makeGlass() {
	var where = phone() ? $('screen') : $('backglass');
	if (!where) return null;
	var g = document.createElement('div');
	g.className = 'glasspearl' + (phone() ? ' onreels' : '');
	g.setAttribute('aria-hidden', 'true');
	g.innerHTML = '<p class="gpt"></p><p class="gpb"></p>';
	where.appendChild(g);
	return g;
}
function songUp() { return cabinet && cabinet.classList.contains('songon'); }
function allowed() {
	if (document.hidden) return false;
	if (songUp() && !(QF.life && QF.life.pearlsInSongs && QF.life.pearlsInSongs())) return false;
	if (phone()) return !!(cabinet && cabinet.classList.contains('attract')) && !songUp();
	return true;
}
function next() {
	clearTimeout(timer);
	if (!glass) glass = makeGlass();
	if (!glass) return;
	if (!allowed()) { hide(); timer = setTimeout(next, 3000); return; }
	var mood = QF.life && QF.life.mood ? QF.life.mood() : '';
	var p = pick(/^(sun|star|moon|lovers|strength)$/.test(mood) ? mood : '');
	glass.querySelector('.gpt').textContent = '“' + p.t + '”';
	glass.querySelector('.gpb').textContent = credit(p);
	glass.classList.remove('drift');
	void glass.offsetWidth;
	glass.classList.add('in');
	if (!still()) glass.classList.add('drift');
	showing = true;
	timer = setTimeout(function () { hide(); timer = setTimeout(next, 5000); }, 14000);
}
function hide() { if (glass) glass.classList.remove('in'); showing = false; }
// Rest the glass pearl at once when a song comes up (unless allowed), or when attract mode ends on a phone.
function recheck() { if (showing && !allowed()) { hide(); clearTimeout(timer); timer = setTimeout(next, 3000); } }
['qf:song', 'qf:win', 'qf:spin', 'qf:card'].forEach(function (n) { document.addEventListener(n, recheck); });
if (window.MutationObserver && cabinet) new MutationObserver(recheck).observe(cabinet, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', recheck);
if (on('pearls_glass')) timer = setTimeout(next, 2500);

QF.pearls = { pick: pick, curtain: curtain, card: card, ledLine: ledLine, count: ALL.length };
})();
