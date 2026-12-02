'use strict';
// frame-1: camera snapshots. HA puts a short-lived access token in each camera's entity_picture, so
// the images load without the page's own token. Refreshed every 10 s, only while the tab is shown.

function camerasTab(ctx) {
  var cfg = ctx.cfg;
  var $ = ctx.$;
  var esc = ctx.esc;
  var cams = cfg.cameras || [];
  var timer = null;
  if (!cams.length) { $('nav-cams').style.display = 'none'; return {}; }

  ctx.setHTML('cam-grid', cams.map(function (c, i) {
    return '<div class="cam" data-i="' + i + '"><img id="cam-img-' + i + '" alt="" style="visibility:hidden" onload="this.style.visibility=\'\'" onerror="this.style.visibility=\'hidden\'"><span class="cam-n">' + esc(c.name) + '</span></div>';
  }).join(''));

  function url(c) {
    var e = ctx.store[c.id];
    var pic = e && e.a && e.a.entity_picture;
    return pic ? cfg.base + pic + (pic.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now() : '';
  }

  function refresh() {
    cams.forEach(function (c, i) { var u = url(c); if (u) $('cam-img-' + i).src = u; });
  }

  // frame-1: tap a tile for a full-screen view of that camera. With `live` (an Eufy camera.* entity)
  // the page asks HA to start the P2P livestream and shows HA's MJPEG feed; snapshots fill in until it
  // starts (or if it fails). Tap to go back; it closes itself after 2 minutes. Closing stops the stream.
  var full = null;
  var fullTimer = null;
  var fullClose = null;
  var liveWait = null;
  var state = null;
  function liveCall(c, service) {
    if (c && c.live && state && state.subId) ctx.sendAll(serviceCall(state, 'eufy_security', service, c.live, {}).send);
  }
  function snapshots() {
    clearInterval(fullTimer);
    var img = $('cam-full-img');
    img.onerror = null;
    var u = full && url(full);
    if (u) img.src = u;
    fullTimer = setInterval(function () { var v = full && url(full); if (v) img.src = v; }, 3000);
  }
  function noLive() {
    $('cam-full-live').style.display = 'none';
    ctx.setText('cam-full-tap', 'Live view unavailable · latest snapshot · Tap to go back');
    snapshots();
  }
  function closeFull() {
    clearInterval(fullTimer);
    clearInterval(liveWait);
    clearTimeout(fullClose);
    if (full) liveCall(full, 'stop_p2p_livestream');
    full = null;
    $('cam-full-img').onerror = null;
    $('cam-full-img').src = '';
    $('cam-full-live').style.display = 'none';
    $('cam-full').style.display = 'none';
  }
  function openFull(i) {
    full = cams[i];
    ctx.setText('cam-full-n', full.name);
    ctx.setText('cam-full-tap', 'Tap to go back');
    $('cam-full-live').style.display = 'none';
    $('cam-full').style.display = '';
    snapshots();
    clearInterval(liveWait);
    if (full.live && state && state.subId) {
      var c = full;
      var started = Date.now();
      liveCall(c, 'start_p2p_livestream');
      liveWait = setInterval(function () {        // switch to the live feed once HA says it is streaming
        if (full !== c) { clearInterval(liveWait); return; }
        var e = ctx.store[c.live];
        var pic = e && e.a && e.a.entity_picture;
        if (e && e.s === 'streaming' && pic) {
          clearInterval(liveWait);
          clearInterval(fullTimer);
          var img = $('cam-full-img');
          img.onerror = function () { $('cam-full-live').style.display = 'none'; snapshots(); };
          img.src = ctx.cfg.base + pic.replace('/api/camera_proxy/', '/api/camera_proxy_stream/');
          $('cam-full-live').style.display = '';
          // HA can say "streaming" while the add-on has no stream (no frames ever arrive): fall back.
          setTimeout(function () {
            if (full === c && img.src.indexOf('camera_proxy_stream') >= 0 && !img.naturalWidth) noLive();
          }, 12000);
        } else if (Date.now() - started > 30000) { clearInterval(liveWait); noLive(); } // stay on snapshots
      }, 1000);
    }
    clearTimeout(fullClose);
    fullClose = setTimeout(closeFull, 120000); // back to the grid after 2 minutes
  }
  $('cam-grid').onclick = function (ev) {
    var t = ev.target.closest ? ev.target.closest('.cam') : null;
    if (t) openFull(+t.getAttribute('data-i'));
  };
  $('cam-full').onclick = closeFull;

  return {
    onConnecting: function (s) { state = s; },
    onView: function (v) {
      clearInterval(timer);
      timer = null;
      if (v === 'cameras') { refresh(); timer = setInterval(refresh, 10000); } else closeFull();
    },
    closeSheet: function () { if (full) closeFull(); },
  };
}
