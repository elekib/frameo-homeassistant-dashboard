'use strict';
// frame-1: Home shortcuts (living room light, garage door). A light toggles on one tap. The garage door
// (confirm: true) moves on a press-and-hold of HOLD_MS, so a brush against the panel can't open it; it sends
// open_cover / close_cover from the door's state (toggle on the Meross opener can reverse mid-travel).
// A tap while the frame is not connected to HA says so instead of doing nothing.

var HOLD_MS = 900;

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
  if (!items.length) { $('quick').style.display = 'none'; return {}; }

  var holding = null;
  var holdTimer = null;

  function render() {
    ctx.setHTML('quick', items.map(function (it, i) {
      var v = quickView(it, ctx.store[it.id]);
      var cover = it.id.indexOf('cover.') === 0;
      var isHeld = holding === i;
      var hint = it.confirm ? (isHeld ? 'Keep holding to ' + (v.on ? 'close' : 'open') + '\u2026' : esc(v.label) + ' \u00b7 hold to ' + (v.on ? 'close' : 'open')) : esc(v.label);
      return '<button class="q' + (isHeld ? ' warn' : v.on ? ' on' : '') + '" data-i="' + i + '"><span class="q-ic">' + (cover ? GARAGE_ICON : BULB) + '</span><span class="q-txt"><span class="q-n">' +
        esc(it.name) + '</span><span class="q-s">' + hint + '</span></span>' + (it.confirm ? '<span class="q-hold"></span>' : '') + '</button>';
    }).join(''));
  }

  function connected() {
    if (state && state.subId) return true;
    ctx.toast('Not connected to Home Assistant yet \u2014 try again in a moment');
    return false;
  }

  function act(i) {
    var it = items[i];
    var dom = it.id.split('.')[0];
    if (!connected()) return;
    if (dom === 'cover') {
      var e = ctx.store[it.id];
      var s = e && e.s;
      var service = s === 'open' || s === 'opening' ? 'close_cover' : 'open_cover';
      ctx.sendAll(serviceCall(state, 'cover', service, it.id, {}).send);
      ctx.toast(it.name + ': ' + (service === 'close_cover' ? 'closing' : 'opening'));
    } else {
      ctx.sendAll(serviceCall(state, dom, 'toggle', it.id, {}).send);
    }
  }

  function itemAt(ev) {
    var b = ev.target.closest ? ev.target.closest('.q') : null;
    return b ? +b.getAttribute('data-i') : -1;
  }

  function endHold() {
    clearTimeout(holdTimer);
    if (holding !== null) { holding = null; render(); }
  }

  function startHold(ev) {
    var i = itemAt(ev);
    if (i < 0 || !items[i].confirm) return;
    if (!connected()) return;
    holding = i;
    render();
    // Start the fill bar on the next frame so its width transition runs.
    var go = function () { var b = document.querySelector('#quick .q[data-i="' + i + '"]'); if (b && holding === i) b.className += ' holding'; };
    if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(go); }); else setTimeout(go, 30);
    holdTimer = setTimeout(function () { holding = null; act(i); render(); }, HOLD_MS);
  }

  var q = $('quick');
  if (q.addEventListener) {
    q.addEventListener('touchstart', startHold, { passive: true });
    q.addEventListener('touchend', endHold);
    q.addEventListener('touchcancel', endHold);
    q.addEventListener('touchmove', function (ev) {
      var t = ev.touches && ev.touches[0];
      var el = t && document.elementFromPoint ? document.elementFromPoint(t.clientX, t.clientY) : null;
      if (holding !== null && (!el || !el.closest || el.closest('.q') === null || +el.closest('.q').getAttribute('data-i') !== holding)) endHold();
    }, { passive: true });
    q.addEventListener('mousedown', startHold);
    q.addEventListener('mouseup', endHold);
    q.addEventListener('mouseleave', endHold);
  }

  q.onclick = function (ev) {
    var i = itemAt(ev);
    if (i < 0 || items[i].confirm) return; // the garage door works on hold only
    act(i);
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
