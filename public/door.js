/* Qrious Fruity: the 18+ door, decided before the page paints, so a returning visitor never sees it pop up.
   The answer lives on this device only (its own storage, not a cookie, never sent anywhere).
   machine.js opens the door when the key is pressed. */
(function () {
	var open = false;
	try { open = window.localStorage.getItem('rtm.door') === 'yes'; } catch (e) { open = false; }
	var s = window.QF_SWITCHES || {};
	if (open || s.door === false) document.documentElement.classList.add('door-open');
})();
