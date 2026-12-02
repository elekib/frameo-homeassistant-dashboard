'use strict';
// frame-1: doorbell popup. HA's "Frame doorbell: popup on ring" automation presses input_button.frame_doorbell;
// the page shows the doorbell camera full screen (Eufy P2P live view through HA, stills as a fallback) and
// plays a chime when input_boolean.frame_doorbell_chime is on. Tap to close; it closes itself after 3 minutes.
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

  var liveWait = null;
  var liveOn = false;
  function liveCall(service) {
    if (D.live && state && state.subId) ctx.sendAll(serviceCall(state, 'eufy_security', service, D.live, {}).send);
  }

  function snapshots() {                   // refresh the still image every 2 s
    var img = $('door-img');
    img.onerror = null;
    $('door-live').style.display = 'none';
    clearInterval(snapTimer);
    snapTimer = setInterval(function () { img.src = camUrl(false); }, 2000);
    img.src = camUrl(false);
  }

  function close() {
    clearTimeout(closeTimer);
    clearInterval(snapTimer);
    clearInterval(liveWait);
    snapTimer = null;
    if (liveOn) liveCall('stop_p2p_livestream');
    liveOn = false;
    $('door-img').onerror = null;
    $('door-img').src = '';
    $('door-live').style.display = 'none';
    $('door-pop').style.display = 'none';
  }

  // frame-1: start the doorbell's P2P livestream and switch to HA's MJPEG feed once it runs; stills until
  // then, and again if no frames come. The stream stops when the popup closes.
  function goLive() {
    if (!D.live || !state || !state.subId) return;
    liveOn = true;
    liveCall('start_p2p_livestream');
    var started = Date.now();
    clearInterval(liveWait);
    liveWait = setInterval(function () {
      if ($('door-pop').style.display === 'none') { clearInterval(liveWait); return; }
      var e = ctx.store[D.live];
      var pic = e && e.a && e.a.entity_picture;
      if (e && e.s === 'streaming' && pic) {
        clearInterval(liveWait);
        clearInterval(snapTimer);
        snapTimer = null;
        var img = $('door-img');
        img.onerror = snapshots;
        img.src = ctx.cfg.base + pic.replace('/api/camera_proxy/', '/api/camera_proxy_stream/');
        $('door-live').style.display = '';
        setTimeout(function () {
          if ($('door-pop').style.display !== 'none' && img.src.indexOf('camera_proxy_stream') >= 0 && !img.naturalWidth) snapshots();
        }, 12000);
      } else if (Date.now() - started > 30000) clearInterval(liveWait); // stay on stills
    }, 1000);
  }

  function open() {
    if (window.QuranPlayer) window.QuranPlayer.pause();
    if (window.NaatPlayer) window.NaatPlayer.pause();
    if (window.Screensaver) window.Screensaver.wake();
    ctx.setText('door-time', formatTime(new Date()));
    var already = $('door-pop').style.display !== 'none';
    if (!already) snapshots();
    $('door-pop').style.display = '';
    if (!already) goLive();
    var b = window.HomeHQ;
    if (b && b.isBacklightOff && b.isBacklightOff()) b.setBacklight((ctx.cfg.night && ctx.cfg.night.onLevel) || 205);
    if (chimeOn() && chime) { try { chime.currentTime = 0; var p = chime.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* no audio */ } }
    clearTimeout(closeTimer);
    closeTimer = setTimeout(close, (D.showSeconds || 180) * 1000);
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
