'use strict';
// frame-1: Android media volume from the page (rail speaker button). Uses the kiosk app's bridge
// (window.HomeHQ.getVolume / getMaxVolume / setVolume on STREAM_MUSIC); hidden outside the app.

function frameVolume() {
  var b = typeof window !== 'undefined' ? window.HomeHQ : null;
  if (!b || !b.setVolume) return null;
  return { get: function () { return b.getVolume(); }, max: function () { return b.getMaxVolume(); }, set: function (v) { b.setVolume(v); } };
}

function volumeSheet(ctx) {
  var $ = ctx.$;
  var vol = frameVolume();
  if (!vol) return {};
  var test = typeof Audio !== 'undefined' ? new Audio((ctx.cfg.doorbell && ctx.cfg.doorbell.chimeFile) || 'chime.wav') : null;

  function render() {
    var v = vol.get();
    var m = vol.max();
    var bars = '';
    for (var i = 1; i <= m; i++) bars += '<i class="' + (i <= v ? 'on' : '') + '" style="height:' + (30 + 70 * i / m) + '%"></i>';
    ctx.setHTML('vol-bar', bars);
    ctx.setText('vol-val', v === 0 ? 'Muted' : Math.round(v * 100 / m) + '%  (' + v + ' of ' + m + ')');
  }
  function step(d) { vol.set(Math.max(0, Math.min(vol.max(), vol.get() + d))); render(); }
  function open() { render(); $('scrim').style.display = ''; $('vol-sheet').style.display = ''; }
  function close() { $('scrim').style.display = 'none'; $('vol-sheet').style.display = 'none'; }

  $('nav-vol').style.display = '';
  $('nav-vol').onclick = open;
  $('vol-down').onclick = function () { step(-1); };
  $('vol-up').onclick = function () { step(1); };
  $('vol-close').onclick = close;
  $('vol-test').onclick = function () {
    if (!test) return;
    try { test.volume = 1; test.currentTime = 0; var p = test.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* no audio */ }
  };
  return { closeSheet: close };
}
