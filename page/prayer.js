'use strict';
// frame-1: prayer times from HA's Islamic Prayer Times integration, on Home (next prayer + the day's
// times) and on its own tab (countdown, times, athan switches).

var PRAYERS = [['Fajr', 'fajr_prayer'], ['Sunrise', 'sunrise_time'], ['Dhuhr', 'dhuhr_prayer'],
  ['Asr', 'asr_prayer'], ['Maghrib', 'maghrib_prayer'], ['Isha', 'isha_prayer']];

function prayerTimes(store, prefix) {
  return PRAYERS.map(function (p) {
    var e = store[prefix + p[1]];
    var t = e && e.s && e.s !== 'unknown' && e.s !== 'unavailable' ? new Date(e.s) : null;
    return { name: p[0], t: t && !isNaN(t) ? t : null, prayer: p[0] !== 'Sunrise' };
  });
}

// The next prayer after now; after Isha, tomorrow's Fajr (today's time + 1 day until HA updates at midnight).
function nextPrayer(times, now) {
  var list = times.filter(function (x) { return x.prayer && x.t; });
  for (var i = 0; i < list.length; i++) if (list[i].t > now) return list[i];
  var fajr = list[0];
  if (!fajr) return null;
  var t = new Date(fajr.t.getTime());
  while (t <= now) t = new Date(t.getTime() + 86400000);
  return { name: fajr.name, t: t, prayer: true, tomorrow: true };
}

function inLabel(ms) {
  var m = Math.max(0, Math.round(ms / 60000));
  if (m < 60) return 'in ' + m + ' min';
  return 'in ' + Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
}

function prayerTab(ctx) {
  var cfg = ctx.cfg;
  var P = cfg.prayer;
  var $ = ctx.$;
  var esc = ctx.esc;
  var state = null;
  if (!P) { $('nav-prayer').style.display = 'none'; $('pr-home').style.display = 'none'; return {}; }

  function render() {
    var now = new Date();
    var times = prayerTimes(ctx.store, P.prefix);
    var next = nextPrayer(times, now);
    if (next) {
      ctx.setHTML('pr-home-next', '<span class="pr-name">' + esc(next.name) + '</span> <span class="pr-at">' +
        formatTime(next.t) + '</span><span class="pr-in">' + inLabel(next.t - now) + '</span>');
      ctx.setText('pr-big-name', next.name + (next.tomorrow ? ' tomorrow' : ''));
      ctx.setText('pr-big-time', formatTime(next.t));
      ctx.setText('pr-big-in', inLabel(next.t - now));
    }
    var nextName = next && !next.tomorrow ? next.name : (next ? next.name : '');
    ctx.setHTML('pr-home-row', times.filter(function (x) { return x.name !== 'Sunrise'; }).map(function (x) {
      return '<span class="pr-cell' + (x.name === nextName ? ' on' : '') + '"><span class="pr-cn">' + esc(x.name) +
        '</span><span class="pr-ct">' + (x.t ? formatTime(x.t).replace(' ', '&nbsp;') : '–') + '</span></span>';
    }).join(''));
    ctx.setHTML('pr-list', times.map(function (x) {
      var on = x.name === nextName;
      return '<div class="pr-row' + (on ? ' on' : '') + (x.prayer ? '' : ' minor') + '"><span>' + esc(x.name) +
        '</span><span>' + (x.t ? formatTime(x.t) : '–') + '</span></div>';
    }).join(''));
    ctx.setHTML('pr-athan', (P.athan || []).map(function (a) {
      var e = ctx.store[a.id];
      var on = e && e.s === 'on';
      return '<button class="pr-sw' + (on ? ' on' : '') + '" data-id="' + esc(a.id) + '"><span class="pr-sw-n">' +
        esc(a.name) + '</span><span class="pr-sw-s">' + (e ? (on ? 'On' : 'Off') : '…') + '</span></button>';
    }).join(''));
  }

  function renderFrame() {
    if (typeof FRAME_ATHAN === 'undefined' || !ctx.cfg.athan) { $('pr-athan-frame').style.display = 'none'; return; }
    ctx.setHTML('pr-athan-frame', FRAME_ATHAN.map(function (a) {
      var on = frameAthanOn(a.key);
      return '<button class="pr-sw' + (on ? ' on' : '') + '" data-k="' + a.key + '"><span class="pr-sw-n">' +
        esc(a.name) + '</span><span class="pr-sw-s">' + (on ? 'On' : 'Off') + '</span></button>';
    }).join(''));
  }
  $('pr-athan-frame').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.pr-sw') : null;
    if (!b) return;
    var k = b.getAttribute('data-k');
    var id = frameAthanEntity(k);
    if (id) {
      if (!state || !state.subId) { ctx.toast('Not connected to Home Assistant yet'); return; }
      ctx.sendAll(serviceCall(state, 'input_boolean', frameAthanOn(k) ? 'turn_off' : 'turn_on', id, {}).send);
      return; // HA's state update redraws the switch
    }
    setFrameAthan(k, !frameAthanOn(k));
    renderFrame();
  };
  renderFrame();

  $('pr-athan').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.pr-sw') : null;
    if (!b || !state) return;
    var id = b.getAttribute('data-id');
    var on = ctx.store[id] && ctx.store[id].s === 'on';
    var dom = id.split('.')[0]; // automations, and input_boolean switches such as the Alexa dua
    ctx.sendAll(serviceCall(state, dom, on ? 'turn_off' : 'turn_on', id, {}).send);
  };
  $('pr-home').onclick = function () { ctx.showView('prayer'); };

  return {
    onConnecting: function (s) { state = s; },
    onUpdate: function (u, changed) { if (u.kind === 'entities') { render(); renderFrame(); } },
    onTick: function () { render(); },
  };
}
