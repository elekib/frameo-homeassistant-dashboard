'use strict';
// frame-1: doorbell popup. HA's "Frame doorbell: popup on ring" automation presses input_button.frame_doorbell;
// the page shows the doorbell camera full screen (live MJPEG from HA, snapshots as a fallback) and plays a
// chime when input_boolean.frame_doorbell_chime is on. Tap to close; it closes itself after a minute.
// The chime switch is in HA and on the Cameras tab.

function doorbellCard(ctx) {
  var D = ctx.cfg.doorbell;
  var $ = ctx.$;
  if (!D) { $('cam-chime').style.display = 'none'; return {}; }
  var seen;
  var state = null;
  var closeTimer = null;
  var snapTimer = null;
  var chime = typeof Audio !== 'undefined' ? new Audio(D.chimeFile) : null;

  function chimeOn() { var e = ctx.store[D.chime]; return !!(e && e.s === 'on'); }

  function renderToggle() {
    var on = chimeOn();
    $('cam-chime').className = 'tonal' + (on ? ' on' : '');
    ctx.setText('cam-chime-t', 'Doorbell chime on frame: ' + (on ? 'On' : 'Off'));
  }

  function camUrl(stream) {
    var e = ctx.store[D.camera];
    var pic = e && e.a && e.a.entity_picture;
    if (!pic) return '';
    if (stream) return ctx.cfg.base + pic.replace('/api/camera_proxy/', '/api/camera_proxy_stream/');
    return ctx.cfg.base + pic + (pic.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now();
  }

  function close() {
    clearTimeout(closeTimer);
    clearInterval(snapTimer);
    snapTimer = null;
    $('door-img').src = '';
    $('door-pop').style.display = 'none';
  }

  function open() {
    if (window.QuranPlayer) window.QuranPlayer.pause();
    ctx.setText('door-time', formatTime(new Date()));
    var img = $('door-img');
    function snapshots() {               // refresh the still image every 2 s while the popup is open
      img.onerror = null;
      if (!snapTimer) snapTimer = setInterval(function () { img.src = camUrl(false); }, 2000);
      img.src = camUrl(false);
    }
    snapshots();                           // Eufy cameras have no always-on stream: refresh stills
    $('door-pop').style.display = '';
    var b = window.HomeHQ;
    if (b && b.isBacklightOff && b.isBacklightOff()) b.setBacklight((ctx.cfg.night && ctx.cfg.night.onLevel) || 205);
    if (chimeOn() && chime) { try { chime.currentTime = 0; var p = chime.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* no audio */ } }
    clearTimeout(closeTimer);
    closeTimer = setTimeout(close, (D.showSeconds || 60) * 1000);
  }

  $('door-pop').onclick = close;
  $('cam-chime').onclick = function () {
    if (state && state.subId) ctx.sendAll(serviceCall(state, 'input_boolean', 'toggle', D.chime, {}).send);
  };

  return {
    onConnecting: function (s) { state = s; seen = undefined; },
    onUpdate: function (u, changed) {
      if (u.kind !== 'entities') return;
      if (changed.has(D.chime)) renderToggle();
      if (!changed.has(D.button)) return;
      var e = ctx.store[D.button];
      var prev = seen;
      seen = e && e.s;
      if (prev === undefined || !e || prev === e.s) return; // first value is the old press
      var t = new Date(e.s);
      if (isNaN(t) || Math.abs(Date.now() - t) > 120000) return;
      open();
    },
  };
}
