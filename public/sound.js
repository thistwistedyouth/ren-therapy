/* Qrious Fruity: the sound (leg 4, brief 04; docs/PLAN.md section 11).
   Every sound is made here, in the browser (Web Audio): no sound files, nothing fetched. Reel ticks while the reels turn,
   a soft thunk as each reel stops, a coin dropping in as a credit is spent, a chime for the payout, a longer one for the jackpot.
   NOTHING IS MADE BEFORE THE FIRST PULL: the browser's sound engine is only started by a pull (a press of SPIN, the lever,
   Space or Enter). The mute key beside the ticker is always there, and the device remembers it (its own storage, not a cookie).
   A short buzz as each reel lands, on phones that allow a page to buzz (Android does; iPhones do not). Mute stops the buzz too.
   Everything is quiet while the page is hidden: the sound engine is suspended until the page is seen again. */
(function () {
'use strict';

var S = window.QF_SWITCHES || {};
function on(name) { return S[name] !== false; }
var key = document.getElementById('mute');
if (!on('sound')) { if (key) key.hidden = true; return; }

var KEY = 'rtm.sound', muted = false;
try { muted = localStorage.getItem(KEY) === 'off'; } catch (e) { muted = false; }
var ctx = null, master = null, noise = null, VOL = 0.22;

function drawKey() {
	if (!key) return;
	key.hidden = false;
	key.setAttribute('aria-pressed', muted ? 'true' : 'false');
	key.title = muted ? 'Sound is off. Press to turn it on.' : 'Sound is on. Press to turn it off.';
}
if (key) key.addEventListener('click', function () {
	muted = !muted;
	try { if (muted) localStorage.setItem(KEY, 'off'); else localStorage.removeItem(KEY); } catch (e) { /* remembered for this visit only */ }
	if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : VOL, ctx.currentTime, 0.05);
	if (ctx && !muted && ctx.state === 'suspended' && !document.hidden) ctx.resume();
	drawKey();
});
drawKey();

// Started by a pull only (qf:spin comes straight from the press, so the browser allows it).
function wake() {
	if (muted) return false;
	if (!ctx) {
		var AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return false;
		try { ctx = new AC(); } catch (e) { ctx = null; return false; }
		master = ctx.createGain();
		master.gain.value = VOL;
		master.connect(ctx.destination);
		var len = Math.round(ctx.sampleRate * 0.05), buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
		for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
		noise = buf;
	}
	if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
	return true;
}
function live() { return ctx && !muted && ctx.state !== 'closed'; }

// one note: a wave from f0 (gliding to f1), rising over `att` and dying away over `dec` seconds
function tone(type, f0, f1, at, att, dec, vol) {
	var o = ctx.createOscillator(), g = ctx.createGain();
	o.type = type;
	o.frequency.setValueAtTime(f0, at);
	if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + att + dec);
	g.gain.setValueAtTime(0.0001, at);
	g.gain.exponentialRampToValueAtTime(vol, at + att);
	g.gain.exponentialRampToValueAtTime(0.0001, at + att + dec);
	o.connect(g); g.connect(master);
	o.start(at); o.stop(at + att + dec + 0.05);
}
// a short burst of hiss through a filter: the click of a reel
function hiss(at, freq, q, dec, vol, kind) {
	var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
	s.buffer = noise;
	f.type = kind || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
	g.gain.setValueAtTime(vol, at);
	g.gain.exponentialRampToValueAtTime(0.0001, at + dec);
	s.connect(f); f.connect(g); g.connect(master);
	s.start(at); s.stop(at + dec + 0.02);
}

var SOUNDS = {
	tick: function () { hiss(ctx.currentTime, 3200, 2.5, 0.025, 0.12); },
	stop: function () {
		var t = ctx.currentTime;
		tone('sine', 190, 70, t, 0.005, 0.16, 0.55);
		hiss(t, 900, 0.8, 0.06, 0.25, 'lowpass');
	},
	coin: function () {
		var t = ctx.currentTime;
		tone('triangle', 2637, 0, t, 0.004, 0.22, 0.16);
		tone('triangle', 3520, 0, t + 0.075, 0.004, 0.32, 0.13);
		hiss(t + 0.2, 1200, 1.2, 0.05, 0.08);
	},
	chime: function () {
		var t = ctx.currentTime + 0.05;
		[1047, 1319, 1568, 2093].forEach(function (f, i) { tone('triangle', f, 0, t + i * 0.09, 0.008, 0.55, 0.13); });
	},
	jackpot: function () {
		var t = ctx.currentTime + 0.05;
		[523, 659, 784, 1047, 1319, 1568, 2093].forEach(function (f, i) { tone('triangle', f, 0, t + i * 0.075, 0.008, 0.5, 0.12); });
		[1047, 1319, 1568].forEach(function (f) { tone('sine', f, 0, t + 0.6, 0.06, 1.5, 0.08); });
	}
};
function play(name) { if (live()) { try { SOUNDS[name](); } catch (e) { /* a sound that fails is skipped */ } } }
// A phone lets a page buzz only after a finger has touched it, so the buzz waits for the first touch.
var touched = false;
window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || e.pointerType === 'pen') touched = true; }, { passive: true, capture: true });
function buzz() { if (touched && !muted && on('buzz') && navigator.vibrate) { try { navigator.vibrate(18); } catch (e) { /* not allowed here */ } } }

// THE REELS: ticks while any reel turns, a thunk and a buzz as each one lands
var turning = 0, ticker = 0, safety = 0;
function stopTicks() { clearInterval(ticker); clearTimeout(safety); ticker = 0; turning = 0; }
document.addEventListener('qf:spin', function (e) {
	var d = e.detail || {};
	wake();
	if (!d.free) play('coin');
	stopTicks();
	turning = 3 - (d.held || []).filter(Boolean).length;
	ticker = setInterval(function () { if (turning > 0) play('tick'); else stopTicks(); }, 70);
	safety = setTimeout(stopTicks, 4000);
});
document.addEventListener('qf:land', function () {
	turning = Math.max(0, turning - 1);
	play('stop');
	buzz();
	if (!turning) stopTicks();
});
document.addEventListener('qf:win', function (e) {
	var d = e.detail || {};
	play(d.out && d.out.kind === 'jackpot' ? 'jackpot' : 'chime');
});

// Quiet while the page is hidden.
document.addEventListener('visibilitychange', function () {
	if (!ctx) return;
	if (document.hidden) { stopTicks(); ctx.suspend(); }
	else if (!muted) ctx.resume();
});

window.QF = window.QF || {};
QF.sound = {
	started: function () { return !!ctx; },
	state: function () { return ctx ? ctx.state : 'not made'; },
	muted: function () { return muted; },
	level: function () { return master ? master.gain.value : 0; }
};
})();
