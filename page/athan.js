'use strict';
// frame-1: athan on the frame, triggered from Home Assistant. HA's athan automations press
// input_button.frame_athan (day prayers: full-screen slide, full volume) or input_button.frame_athan_fajr
// (audio only, quieter, screen left as it is). The page plays the athan and then the du'a itself,
// so no player window appears. Tap the slide to stop.

// frame-1: "Athan on this frame" switches (Prayer tab). They are HA input_booleans (cfg.athan.frameSwitches), so
// HA tracks them too; without that config they fall back to the frame's own storage. Default on.
var FRAME_ATHAN = [{ key: 'day', name: 'Athan' }, { key: 'fajr', name: 'Fajr athan' }, { key: 'dua', name: 'Dua after' }];
var FRAME_ATHAN_STORE = null; // set by athanCard: { ids: {...}, store: ctx.store }
function frameAthanEntity(key) {
  return FRAME_ATHAN_STORE && FRAME_ATHAN_STORE.ids && FRAME_ATHAN_STORE.ids[key];
}
function frameAthanOn(key) {
  var id = frameAthanEntity(key);
  if (id) { var e = FRAME_ATHAN_STORE.store[id]; return !e || e.s !== 'off'; }
  try { return localStorage.getItem('athan-frame-' + key) !== '0'; } catch (e) { return true; }
}
function setFrameAthan(key, on) {
  try { localStorage.setItem('athan-frame-' + key, on ? '1' : '0'); } catch (e) { /* storage full */ }
}

// The prayer whose time is closest to now (within 20 minutes), for the slide's title.
function currentPrayer(times, now) {
  var best = null;
  times.forEach(function (x) {
    if (!x.prayer || !x.t) return;
    var d = Math.abs(x.t - now);
    if (d <= 20 * 60000 && (!best || d < best.d)) best = { name: x.name, t: x.t, d: d };
  });
  return best;
}

function athanCard(ctx) {
  var A = ctx.cfg.athan;
  var $ = ctx.$;
  if (!A) return {};
  FRAME_ATHAN_STORE = { ids: A.frameSwitches || null, store: ctx.store };
  var seen = {};
  var audio = null;
  var slideOn = false;

  // Fajr's lower level is set on the Android media volume (through the kiosk bridge) and put back
  // afterwards; the audio element itself always plays at full level. Outside the app it falls back
  // to the element's volume.
  var restoreTo = null;
  function systemLevel(fraction) {
    var v = typeof frameVolume === 'function' ? frameVolume() : null;
    if (!v) return false;
    if (restoreTo === null) restoreTo = v.get();
    v.set(Math.max(1, Math.round(v.max() * fraction)));
    return true;
  }
  function restoreLevel() {
    var v = typeof frameVolume === 'function' ? frameVolume() : null;
    if (v && restoreTo !== null) v.set(restoreTo);
    restoreTo = null;
  }

  function stop() {
    if (audio) { audio.onended = null; audio.pause(); audio = null; }
    if (slideOn) { $('athan-slide').style.display = 'none'; slideOn = false; }
    restoreLevel();
  }

  function playList(files, volume, done) {
    var i = 0;
    var elementVolume = volume < 1 && systemLevel(volume) ? 1 : volume;
    function next() {
      if (i >= files.length) { audio = null; restoreLevel(); done(); return; }
      audio = new Audio(ctx.cfg.base + files[i++]);
      audio.volume = elementVolume;
      audio.onended = next;
      audio.onerror = next;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { next(); });
    }
    next();
  }

  function showSlide() {
    if (window.Screensaver) window.Screensaver.wake();
    var now = new Date();
    var cur = ctx.cfg.prayer ? currentPrayer(prayerTimes(ctx.store, ctx.cfg.prayer.prefix), now) : null;
    ctx.setText('as-name', cur ? cur.name : 'Athan');
    ctx.setText('as-time', formatTime(cur ? cur.t : now));
    ctx.setText('as-hijri', typeof hijriDate === 'function' ? hijriDate(now) : '');
    $('athan-slide').style.display = '';
    slideOn = true;
    // Wake the panel if the night backlight had it dark.
    var b = window.HomeHQ;
    if (b && b.isBacklightOff && b.isBacklightOff()) b.setBacklight((ctx.cfg.night && ctx.cfg.night.onLevel) || 205);
  }

  function start(kind) {
    stop();
    if (window.QuranPlayer) window.QuranPlayer.pause();
    if (window.NaatPlayer) window.NaatPlayer.pause();
    if (kind === 'fajr') {
      // No slide for Fajr; a touch anywhere stops it.
      var tapStop = function () { document.removeEventListener('touchstart', tapStop); stop(); };
      document.addEventListener('touchstart', tapStop, { passive: true });
      playList(frameAthanOn('dua') ? [A.files.fajr, A.files.dua] : [A.files.fajr], A.fajrVolume, function () { document.removeEventListener('touchstart', tapStop); });
    } else {
      showSlide();
      playList(frameAthanOn('dua') ? [A.files.day, A.files.dua] : [A.files.day], A.dayVolume, stop);
    }
  }

  $('athan-slide').onclick = stop;

  // A press sets the button's state to the press time; the first value seen after connecting is the
  // last press from before, so it only becomes the baseline.
  function check(id, kind) {
    var e = ctx.store[id];
    if (!e) return;
    var prev = seen[id];
    seen[id] = e.s;
    if (prev === undefined || prev === e.s) return;
    var t = new Date(e.s);
    if (isNaN(t) || Math.abs(Date.now() - t) > 120000) return;
    if (!frameAthanOn(kind)) return; // switched off on this frame
    start(kind);
  }

  return {
    onConnecting: function () { seen = {}; },
    onUpdate: function (u, changed) {
      if (u.kind !== 'entities') return;
      if (changed.has(A.button)) check(A.button, 'day');
      if (changed.has(A.fajrButton)) check(A.fajrButton, 'fajr');
    },
  };
}
