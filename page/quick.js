'use strict';
// frame-1: Home shortcuts (living room light, garage door). A light toggles on one tap; the garage door
// needs a second tap within 4 seconds, so a brush against the panel can't open it.

var GARAGE_ICON = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20V9l9-5 9 5v11M6 20v-9h12v9M6 14h12M6 17h12"></path></svg>';

function quickView(item, e) {
  var dom = item.id.split('.')[0];
  if (!e) return { on: false, label: '…' };
  if (dom === 'cover') {
    var labels = { open: 'Open', closed: 'Closed', opening: 'Opening…', closing: 'Closing…' };
    return { on: e.s === 'open' || e.s === 'opening', label: labels[e.s] || e.s };
  }
  var on = e.s === 'on';
  var bri = on && e.a && e.a.brightness != null ? Math.round(e.a.brightness / 2.55) + '%' : '';
  return { on: on, label: on ? (bri || 'On') : (e.s === 'off' ? 'Off' : e.s) };
}

function quickCard(ctx) {
  var items = ctx.cfg.quick || [];
  var $ = ctx.$;
  var esc = ctx.esc;
  var state = null;
  var armed = null;
  var armTimer = null;
  if (!items.length) { $('quick').style.display = 'none'; return {}; }

  function render() {
    ctx.setHTML('quick', items.map(function (it, i) {
      var v = quickView(it, ctx.store[it.id]);
      var isArmed = armed === i;
      var cover = it.id.indexOf('cover.') === 0;
      return '<button class="q' + (isArmed ? ' warn' : v.on ? ' on' : '') + '" data-i="' + i + '"><span class="q-ic">' + (cover ? GARAGE_ICON : BULB) + '</span><span class="q-txt"><span class="q-n">' +
        esc(it.name) + '</span><span class="q-s">' +
        (isArmed ? 'Tap again to ' + (v.on ? 'close' : 'open') : esc(v.label)) + '</span></span></button>';
    }).join(''));
  }

  $('quick').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.q') : null;
    if (!b || !state || !state.subId) return;
    var i = +b.getAttribute('data-i');
    var it = items[i];
    var dom = it.id.split('.')[0];
    if (it.confirm && armed !== i) {
      armed = i;
      clearTimeout(armTimer);
      armTimer = setTimeout(function () { armed = null; render(); }, 4000);
      render();
      return;
    }
    armed = null;
    clearTimeout(armTimer);
    ctx.sendAll(serviceCall(state, dom, 'toggle', it.id, {}).send);
    render();
  };

  return {
    onConnecting: function (s) { state = s; },
    onUpdate: function (u, changed) {
      if (u.kind === 'entities' && items.some(function (it) { return changed.has(it.id); })) render();
    },
    onView: function () { render(); },
  };
}

// frame-1: one thermostat in the Today panel: current temperature, target, and -/+ by one degree.
function miniClimate(ctx) {
  var c = ctx.cfg.homeClimate;
  var $ = ctx.$;
  var state = null;
  if (!c) return {};
  function render() {
    var e = ctx.store[c.id];
    if (!e) return;
    var a = e.a || {};
    var cur = a.current_temperature != null ? Math.round(a.current_temperature) + '°' : '–';
    var single = a.temperature != null && (e.s === 'heat' || e.s === 'cool');
    var mode = e.s === 'off' ? 'off' : (a.hvac_action || e.s);
    ctx.setHTML('mini-cl', '<span class="mc-txt"><span class="mc-n">' + ctx.esc(c.name) + ' · ' + ctx.esc(mode) +
      '</span><span class="mc-v">' + cur + (single ? ' <small>→ ' + Math.round(a.temperature) + '°</small>' : '') + '</span></span>' +
      '<button class="mc-b" data-d="-1" aria-label="Lower"' + (single ? '' : ' disabled') + '>' + MINUS + '</button>' +
      '<button class="mc-b" data-d="1" aria-label="Raise"' + (single ? '' : ' disabled') + '>' + PLUS + '</button>');
  }
  $('mini-cl').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.mc-b') : null;
    var e = ctx.store[c.id];
    if (!b || b.disabled || !e || !state || !state.subId || e.a.temperature == null) return;
    var t = Math.round(e.a.temperature) + (+b.getAttribute('data-d'));
    ctx.sendAll(serviceCall(state, 'climate', 'set_temperature', c.id, { temperature: t }).send);
  };
  return {
    onConnecting: function (s) { state = s; },
    onUpdate: function (u, changed) { if (u.kind === 'entities' && changed.has(c.id)) render(); },
  };
}
