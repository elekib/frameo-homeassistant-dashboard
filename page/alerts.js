'use strict';
// frame-1: reminder and event alerts. HA's "Frame: reminders and event alerts" automation writes
// "title|due epoch|sent epoch" into input_text.frame_alert; the frame shows it full screen with a chime
// (wakes the backlight and the screensaver). Tap to dismiss; it closes itself after showMinutes (6).

function alertsCard(ctx) {
  var A = ctx.cfg.alerts;
  var $ = ctx.$;
  if (!A) return {};
  var seen;
  var timer = null;
  var ring = null;
  var chime = typeof Audio !== 'undefined' ? new Audio(A.chimeFile || 'chime.wav') : null;

  function play() { if (!chime) return; try { chime.currentTime = 0; var p = chime.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* no audio */ } }

  function close() { clearTimeout(timer); clearInterval(ring); $('alert-pop').style.display = 'none'; }

  function show(title, at) {
    if (window.Screensaver) window.Screensaver.wake();
    var b = window.HomeHQ;
    if (b && b.isBacklightOff && b.isBacklightOff()) b.setBacklight((ctx.cfg.night && ctx.cfg.night.onLevel) || 205);
    ctx.setText('alert-title', title);
    var d = new Date(at * 1000);
    var mins = Math.round((d - Date.now()) / 60000);
    ctx.setText('alert-when', formatTime(d) + (mins > 1 ? ' · in ' + (mins >= 120 ? Math.round(mins / 60) + ' hours' : mins + ' min') : mins >= -1 ? ' · now' : ''));
    $('alert-pop').style.display = '';
    play();
    var n = 0;
    clearInterval(ring);
    ring = setInterval(function () { if (++n >= 2) clearInterval(ring); play(); }, 4000); // three chimes in all
    clearTimeout(timer);
    timer = setTimeout(close, (A.showMinutes || 6) * 60000);
  }

  $('alert-pop').onclick = close;

  return {
    onConnecting: function () { seen = undefined; },
    onUpdate: function (u, changed) {
      if (u.kind !== 'entities' || !changed.has(A.text)) return;
      var e = ctx.store[A.text];
      var prev = seen;
      seen = e && e.s;
      if (prev === undefined || !e || prev === e.s) return; // the first value is an old alert
      var parts = String(e.s).split('|');
      var sent = +parts[2];
      if (parts.length < 3 || !sent || Math.abs(Date.now() / 1000 - sent) > 180) return;
      show(parts[0], +parts[1]);
    },
    closeSheet: function () {},
  };
}
