'use strict';
// frame-1: Hijri date under the clock (Umm al-Qura, from the WebView's own calendar data) and the next
// holidays (US + Islamic calendars in HA) in a small card on Home. Holidays are fetched for 150 days
// once per connection and again each day.

var HIJRI_MONTHS = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah',
  'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah'];

function hijriDate(d) {
  try {
    // Numeric parts only: Android 6's WebView has the Islamic calendar but prints Gregorian month names.
    var parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d);
    var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
    var day = parseInt(get('day'), 10);
    var month = parseInt(get('month'), 10);
    var year = parseInt(get('year') || get('relatedYear'), 10);
    if (!day || !month || month > 12 || !year) return '';
    return day + ' ' + HIJRI_MONTHS[month - 1] + ' ' + year + ' AH';
  } catch (e) {
    return '';
  }
}

function daysUntil(d, now) {
  var n = dayDiff(d, now);
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'in ' + n + ' days';
}

function holidayCard(ctx) {
  var H = ctx.cfg.holidays || [];
  var $ = ctx.$;
  var esc = ctx.esc;
  var state = null;
  var events = [];

  function renderHijri() {
    var now = new Date();
    ctx.setText('hijri', clockTrusted(now) ? hijriDate(now) : '');
  }

  function render() {
    var now = new Date();
    var up = events.filter(function (e) { return e.end > now; }).slice(0, 2);
    ctx.setHTML('hol', '<span class="eyebrow">COMING UP</span>' + (up.length ? up.map(function (e) {
      return '<div class="hol-ev"><span class="hol-n">' + esc(e.summary.replace(/\s*\(tentative\)/i, '')) +
        '</span><span class="hol-d">' + esc(shortDate(e.start).replace(/^(\w+) (\d+) (\w+)$/, '$1, $3 $2')) + ' · ' + daysUntil(e.start, now) + '</span></div>';
    }).join('') : '<div class="hol-d" style="margin-top:8px">No holidays soon</div>'));
  }

  function request() {
    if (!H.length || !state || !state.subId) return;
    var now = new Date();
    ctx.sendAll(fetchRange(state, { calendars: H }, 'holidays', startOfDay(now), addDays(now, 150)).send);
  }

  if (!H.length) $('hol').style.display = 'none';
  renderHijri();

  return {
    onConnecting: function (s) { state = s; },
    onConnected: function () { request(); },
    onUpdate: function (u) {
      if (u.kind === 'range' && u.key === 'holidays') { events = u.events; render(); }
    },
    onTick: function (newDay) { renderHijri(); if (newDay) { request(); render(); } },
  };
}
