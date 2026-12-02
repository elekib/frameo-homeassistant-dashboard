'use strict';
// frame-1: panel backlight fully off at night through the kiosk app (window.HomeHQ.setBacklight, which
// writes the backlight through the frame's su). Night runs from the "Frame screen off" helper time until
// 15 minutes before Fajr. The kiosk turns the backlight back on at the first touch; after wakeMinutes
// without a touch at night it goes off again.

function nightWindow(offState, fajrState, now) {
  if (!offState || !/^\d{1,2}:\d{2}/.test(offState)) return false;
  var hm = offState.split(':');
  var off = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +hm[0], +hm[1]);
  if (now >= off) return true;
  var f = fajrState ? new Date(fajrState) : null;
  if (!f || isNaN(f)) return false;
  var on = new Date(f.getTime() - 15 * 60000);
  // HA updates the Fajr sensor at midnight; until then it can still hold yesterday's time.
  while (startOfDay(on) < startOfDay(now)) on = new Date(on.getTime() + 86400000);
  return now < on;
}

function nightTab(ctx) {
  var N = ctx.cfg.night;
  var bridge = typeof window !== 'undefined' && window.HomeHQ && window.HomeHQ.setBacklight ? window.HomeHQ : null;
  if (!N || !bridge) return {};
  var dark = false;
  var lastTouch = Date.now();
  function touched() { lastTouch = Date.now(); dark = false; } // the kiosk restores the backlight itself
  document.addEventListener('touchstart', touched, { passive: true });
  document.addEventListener('mousedown', touched);

  function check() {
    var now = new Date();
    if (!clockTrusted(now)) return;
    var off = ctx.store[N.off];
    var fajr = ctx.store[N.fajr];
    if (!off || !fajr) return; // not connected yet: leave the backlight alone
    var night = nightWindow(off.s, fajr.s, now);
    if (bridge.isBacklightOff) dark = bridge.isBacklightOff(); // the kiosk knows, also after a page reload
    if (night && !dark && now - lastTouch > (N.wakeMinutes || 2) * 60000) {
      bridge.setBacklight(0);
      dark = true;
    } else if (!night && dark) {
      bridge.setBacklight(N.onLevel || 205);
      dark = false;
    }
  }
  setInterval(check, 20000);
  return {};
}
