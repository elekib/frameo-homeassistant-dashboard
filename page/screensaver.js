'use strict';
// frame-1: daytime screensaver. After idleMinutes without a touch (and outside the night window), the
// backlight dims to dimLevel and a slideshow of mosques and shrines (SAVER_PHOTOS) shows with a Quranic
// dua or a hadith. A touch ends it and restores the backlight. The athan and doorbell popups call
// window.Screensaver.wake() so they are shown at full brightness.

var SAVER_HADITH = [
  { t: 'The reward of deeds depends upon the intentions, and every person will get the reward according to what he has intended.', r: 'Sahih al-Bukhari 1' },
  { t: 'None of you will have faith till he wishes for his brother what he likes for himself.', r: 'Sahih al-Bukhari 13' },
  { t: 'Facilitate things to people, and do not make it hard for them, and give them good tidings and do not make them run away.', r: 'Sahih al-Bukhari 69' },
  { t: 'The best among you are those who learn the Qur’an and teach it.', r: 'Sahih al-Bukhari 5027' },
  { t: 'Feed the hungry, visit the sick, and set free the captives.', r: 'Sahih al-Bukhari 5649' },
  { t: 'You see the believers, in their mercy, love and kindness among themselves, resembling one body: if any part of the body is not well, the whole body shares the sleeplessness and fever with it.', r: 'Sahih al-Bukhari 6011' },
  { t: 'Anybody who believes in Allah and the Last Day should talk what is good or keep quiet.', r: 'Sahih al-Bukhari 6018' },
  { t: 'The best among you are the best in character.', r: 'Sahih al-Bukhari 6035' },
  { t: 'The strong is not the one who overcomes the people by his strength, but the strong is the one who controls himself while in anger.', r: 'Sahih al-Bukhari 6114' },
  { t: 'The example of the one who remembers his Lord, compared to the one who does not, is that of the living compared to the dead.', r: 'Sahih al-Bukhari 6407' },
  { t: 'There are two blessings that many people are deceived into losing: health and free time.', r: 'Sahih al-Bukhari 6412' },
  { t: 'The most beloved deed to Allah is the most regular and constant, even if it were little.', r: 'Sahih al-Bukhari 6464' },
];

function screensaver(ctx) {
  var S = ctx.cfg.screensaver;
  var $ = ctx.$;
  var photos = typeof SAVER_PHOTOS !== 'undefined' ? SAVER_PHOTOS : [];
  if (!S || !photos.length || typeof document === 'undefined' || !document.addEventListener) return {};
  var bridge = typeof window !== 'undefined' && window.HomeHQ && window.HomeHQ.setBacklight ? window.HomeHQ : null;
  var on = false;
  var lastTouch = Date.now();
  var photoTimer = null;
  var textTimer = null;
  var clockTimer = null;
  var order = [];
  var layer = 0;
  var duaCache = {};
  var textTurn = 0;

  function shuffle() {
    order = photos.map(function (p, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
  }

  function nextPhoto() {
    if (!order.length) shuffle();
    var p = photos[order.shift()];
    var img = new Image();
    img.onload = function () {
      if (!on) return;
      layer = 1 - layer;
      var el = $('saver-img-' + layer);
      el.style.backgroundImage = 'url("' + p.src + '")';
      el.style.opacity = '1';
      $('saver-img-' + (1 - layer)).style.opacity = '0';
      ctx.setText('saver-place', p.name + ' · ' + p.place);
      ctx.setText('saver-credit', 'Photo: ' + p.credit + ' · Wikimedia Commons');
    };
    img.onerror = function () { if (on) setTimeout(nextPhoto, 2000); };
    img.src = p.src;
  }

  function showText(main, sub, ref, rtl) {
    ctx.setText('saver-ar', rtl || '');
    $('saver-ar').style.display = rtl ? '' : 'none';
    ctx.setText('saver-text', main);
    ctx.setText('saver-ref', ref);
    ctx.setText('saver-kind', sub);
  }

  function nextText() {
    textTurn++;
    var duas = S.duas || [];
    if (textTurn % 2 === 0 || !duas.length) {
      var h = SAVER_HADITH[Math.floor(Math.random() * SAVER_HADITH.length)];
      showText('“' + h.t + '”', 'HADITH', h.r);
      return;
    }
    var ref = duas[Math.floor(Math.random() * duas.length)];
    var cached = duaCache[ref];
    if (!cached) { try { cached = JSON.parse(localStorage.getItem('saver-dua-' + ref)); } catch (e) { cached = null; } }
    if (cached) { showText(cached.en, 'DUA', cached.surah + ' · ' + ref, cached.ar); return; }
    if (typeof XMLHttpRequest === 'undefined') return;
    var x = new XMLHttpRequest();
    x.open('GET', 'https://api.alquran.cloud/v1/ayah/' + ref + '/editions/quran-uthmani,en.sahih');
    x.timeout = 15000;
    x.onload = function () {
      var a = null;
      try { a = ayahFromApi(JSON.parse(x.responseText)); } catch (e) { /* offline */ }
      if (!a) { var h = SAVER_HADITH[0]; showText('“' + h.t + '”', 'HADITH', h.r); return; }
      duaCache[ref] = a;
      try { localStorage.setItem('saver-dua-' + ref, JSON.stringify(a)); } catch (e) { /* full */ }
      if (on) showText(a.en, 'DUA', a.surah + ' · ' + ref, a.ar);
    };
    x.send();
  }

  function tick() { ctx.setText('saver-clock', formatTime(new Date())); }

  function start() {
    if (on) return;
    on = true;
    if (bridge) bridge.setBacklight(S.dimLevel || 50);
    $('saver').style.display = '';
    tick();
    nextPhoto();
    nextText();
    photoTimer = setInterval(nextPhoto, (S.photoSeconds || 40) * 1000);
    clockTimer = setInterval(tick, 1000); // the clock follows the minute, not the photo
    textTimer = setInterval(nextText, (S.textSeconds || 80) * 1000);
  }

  function stop() {
    lastTouch = Date.now();
    if (!on) return;
    on = false;
    clearInterval(photoTimer);
    clearInterval(textTimer);
    clearInterval(clockTimer);
    $('saver').style.display = 'none';
    $('saver-img-0').style.backgroundImage = '';
    $('saver-img-1').style.backgroundImage = '';
    if (bridge && !(bridge.isBacklightOff && bridge.isBacklightOff())) bridge.setBacklight((ctx.cfg.night && ctx.cfg.night.onLevel) || 205);
  }

  function blocked() {
    var ids = ['door-pop', 'athan-slide', 'alert-pop', 'cam-full', 'vol-sheet', 'set-sheet', 'todo-sheet', 'sheet'];
    for (var i = 0; i < ids.length; i++) { var el = $(ids[i]); if (el && el.style.display !== 'none') return true; }
    if (bridge && bridge.isBacklightOff && bridge.isBacklightOff()) return true;
    var N = ctx.cfg.night;
    if (N && typeof nightWindow === 'function') {
      var off = ctx.store[N.off];
      var fajr = ctx.store[N.fajr];
      if (off && fajr && nightWindow(off.s, fajr.s, new Date())) return true;
    }
    return false;
  }

  // A touch on the screensaver only wakes the frame; it does not reach the page underneath.
  $('saver').addEventListener('touchstart', function (e) { e.preventDefault(); stop(); }, { passive: false });
  $('saver').addEventListener('mousedown', function (e) { e.preventDefault(); stop(); });
  document.addEventListener('touchstart', function () { lastTouch = Date.now(); }, { passive: true });
  document.addEventListener('mousedown', function () { lastTouch = Date.now(); });

  window.Screensaver = { wake: stop, start: start };

  var idleMs = S.idleSeconds ? S.idleSeconds * 1000 : (S.idleMinutes || 5) * 60000;
  // While a naat plays, the YouTube player must stay visible: only dim the backlight, no slideshow.
  var dimmedOnly = false;
  function naatPlaying() { return !!(window.NaatPlayer && window.NaatPlayer.playing()); }
  function undim() {
    if (!dimmedOnly) return;
    dimmedOnly = false;
    if (bridge && !(bridge.isBacklightOff && bridge.isBacklightOff())) bridge.setBacklight((ctx.cfg.night && ctx.cfg.night.onLevel) || 205);
  }
  document.addEventListener('touchstart', undim, { passive: true });
  document.addEventListener('mousedown', undim);
  setInterval(function () {
    if (on) { if (blocked() || naatPlaying()) stop(); return; }
    var idle = Date.now() - lastTouch > idleMs;
    if (idle && naatPlaying()) {
      if (!dimmedOnly && bridge && !blocked()) { bridge.setBacklight(S.dimLevel || 50); dimmedOnly = true; }
      return;
    }
    if (dimmedOnly && !naatPlaying()) undim();
    if (idle && !blocked()) start();
  }, 5000);
  return {};
}
