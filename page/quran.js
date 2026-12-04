'use strict';
// frame-1: Quran player tab. Pick a surah and a reciter; it plays ayah by ayah and shows the current
// ayah in Arabic with the Saheeh International translation. Text from api.alquran.cloud, audio from
// cdn.islamic.network. The surah list is cached in localStorage. The athan pauses it.

// Spoken translation after each Arabic ayah (verse-by-verse audio editions).
var TRANSLATION_AUDIO = { en: { id: 'en.walk', br: 192 }, ur: { id: 'ur.khan', br: 64 } };

var RECITERS = [
  { id: 'ar.alafasy', name: 'Alafasy', br: 128 },
  { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit', br: 192 },
  { id: 'ar.abdurrahmaansudais', name: 'Sudais', br: 192 },
  { id: 'ar.husary', name: 'Husary', br: 128 },
  { id: 'ar.minshawi', name: 'Minshawi', br: 128 },
];

function quranTab(ctx) {
  var $ = ctx.$;
  var esc = ctx.esc;
  var surahs = [];
  var cur = null;        // { n, name, en, ar: [...], tr: [...], nums: [...] }
  var idx = 0;           // ayah index in cur
  var playing = false;
  var audio = typeof Audio !== 'undefined' ? new Audio() : { play: function () {}, pause: function () {} }; // tests have no Audio
  var reciter = RECITERS[0];
  var lang = 'en'; // text: 'en' | 'ur' | 'both'
  var spoken = 'off'; // audio after each ayah: 'off' | 'en' | 'ur'
  var phase = 'ar';   // what is playing now: the Arabic ayah or its spoken translation
  var after = 'next'; // at the end of a surah: 'next' (go on to the next surah) | 'repeat' | 'stop'
  try { after = localStorage.getItem('quran-after') || 'next'; } catch (e) { /* none */ }
  try { spoken = localStorage.getItem('quran-spoken') || 'off'; } catch (e) { /* none */ }
  try { lang = localStorage.getItem('quran-lang') || 'en'; } catch (e) { /* none */ }
  try { var saved = localStorage.getItem('quran-reciter'); RECITERS.forEach(function (r) { if (r.id === saved) reciter = r; }); } catch (e) { /* none */ }

  function getJSON(url, cb) {
    if (typeof XMLHttpRequest === 'undefined') { cb(null); return; } // the tests
    var x = new XMLHttpRequest();
    x.open('GET', url);
    x.timeout = 20000;
    x.onload = function () { var j = null; try { j = JSON.parse(x.responseText); } catch (e) { /* bad */ } cb(j && j.code === 200 ? j.data : null); };
    x.onerror = x.ontimeout = function () { cb(null); };
    x.send();
  }

  function renderList() {
    ctx.setHTML('qr-list', surahs.map(function (s) {
      return '<button class="qr-s' + (cur && cur.n === s.number ? ' on' : '') + '" data-n="' + s.number + '"><span class="qr-num">' + s.number +
        '</span><span class="qr-en"><b>' + esc(s.englishName) + '</b><small>' + esc(s.englishNameTranslation) + ' · ' + s.numberOfAyahs +
        ' ayat</small></span><span class="qr-ar">' + esc(s.name.replace(/^سُورَةُ\s*/, '')) + '</span></button>';
    }).join(''));
  }

  function renderLang() {
    ctx.setHTML('qr-lang', [['en', 'English'], ['ur', 'اردو'], ['both', 'Both']].map(function (l) {
      return '<button class="seg' + (l[0] === lang ? ' on' : '') + '" data-l="' + l[0] + '">' + l[1] + '</button>';
    }).join(''));
  }

  function renderSpoken() {
    ctx.setHTML('qr-spoken', [['off', 'Arabic only'], ['en', '+ English'], ['ur', '+ اردو']].map(function (l) {
      return '<button class="seg' + (l[0] === spoken ? ' on' : '') + '" data-s="' + l[0] + '">' + l[1] + '</button>';
    }).join(''));
  }

  function renderAfter() {
    ctx.setHTML('qr-after', [['next', 'Next surah'], ['repeat', 'Repeat surah'], ['stop', 'Stop']].map(function (l) {
      return '<button class="seg' + (l[0] === after ? ' on' : '') + '" data-a="' + l[0] + '">' + l[1] + '</button>';
    }).join(''));
  }

  function renderReciters() {
    ctx.setHTML('qr-rec', RECITERS.map(function (r) {
      return '<button class="seg' + (r.id === reciter.id ? ' on' : '') + '" data-r="' + r.id + '">' + esc(r.name) + '</button>';
    }).join(''));
  }

  function renderNow() {
    var play = '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"></path></svg>';
    var pause = '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg>';
    $('qr-play').innerHTML = playing ? pause : play;
    if (!cur) {
      ctx.setText('qr-title', 'Choose a surah');
      ctx.setText('qr-sub', 'Recited ayah by ayah with the translation');
      ctx.setText('qr-ayah-ar', '');
      ctx.setText('qr-ayah-en', '');
      ctx.setText('qr-ayah-ur', '');
      ctx.setText('qr-pos', '');
      $('qr-fill').style.width = '0';
      return;
    }
    ctx.setText('qr-title', cur.n + '. ' + cur.en);
    ctx.setText('qr-sub', cur.name + ' · ' + reciter.name);
    ctx.setText('qr-ayah-ar', cur.ar[idx] || '');
    ctx.setText('qr-ayah-en', lang === 'ur' ? '' : cur.tr[idx] || '');
    ctx.setText('qr-ayah-ur', lang === 'en' ? '' : (cur.ur && cur.ur[idx]) || '');
    ctx.setText('qr-pos', 'Ayah ' + (idx + 1) + ' of ' + cur.ar.length + (phase === 'tr' && playing ? (spoken === 'ur' ? ' · Urdu' : ' · English') : ''));
    $('qr-fill').style.width = Math.round((idx + 1) * 100 / cur.ar.length) + '%';
    var len = (cur.ar[idx] || '').length + (lang === 'both' ? 200 : 0);
    $('qr-now').className = (len > 260 ? 'long' : '') + (lang === 'both' ? ' both' : '');
  }

  function src(i) {
    return 'https://cdn.islamic.network/quran/audio/' + reciter.br + '/' + reciter.id + '/' + cur.nums[i] + '.mp3';
  }

  function start(url) {
    audio.src = url;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { playing = false; renderNow(); });
  }

  function playTranslation() {
    var t = TRANSLATION_AUDIO[spoken];
    phase = 'tr';
    start('https://cdn.islamic.network/quran/audio/' + t.br + '/' + t.id + '/' + cur.nums[idx] + '.mp3');
    renderNow();
  }

  function playAt(i) {
    if (!cur) return;
    if (window.NaatPlayer) window.NaatPlayer.pause();
    idx = Math.max(0, Math.min(i, cur.ar.length - 1));
    phase = 'ar';
    audio.src = src(idx);
    var p = audio.play();
    if (p && p.catch) p.catch(function () { playing = false; renderNow(); });
    playing = true;
    renderNow();
  }

  function advance() {
    if (cur && phase === 'ar' && TRANSLATION_AUDIO[spoken]) { playTranslation(); return; }
    if (cur && idx < cur.ar.length - 1) playAt(idx + 1);
    else if (cur && after === 'repeat') playAt(0);
    else if (cur && after === 'next') loadSurah(cur.n % 114 + 1); // An-Nas goes on to Al-Fatihah
    else { playing = false; phase = 'ar'; renderNow(); }
  }
  audio.onended = advance;
  audio.onerror = function () { if (playing) advance(); };

  function loadSurah(n) {
    ctx.setText('qr-title', 'Loading…');
    getJSON('https://api.alquran.cloud/v1/surah/' + n + '/editions/quran-uthmani,en.sahih,ur.jalandhry', function (d) {
      if (!d || d.length < 3) { ctx.toast('Could not load the surah'); renderNow(); return; }
      cur = { n: n, en: d[0].englishName, name: d[0].name.replace(/^سُورَةُ\s*/, ''),
        ar: d[0].ayahs.map(function (a) { return a.text; }), tr: d[1].ayahs.map(function (a) { return a.text; }), ur: d[2].ayahs.map(function (a) { return a.text; }),
        nums: d[0].ayahs.map(function (a) { return a.number; }) };
      renderList();
      playAt(0);
    });
  }

  // A drag or fling of the list must not start a surah: ignore taps that moved, or that come
  // while the list is still scrolling.
  var touch = null;
  var lastScroll = 0;
  $('qr-list').addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY, moved: false, at: Date.now() };
  }, { passive: true });
  $('qr-list').addEventListener('touchmove', function (e) {
    var t = e.touches[0];
    if (touch && (Math.abs(t.clientY - touch.y) > 12 || Math.abs(t.clientX - touch.x) > 12)) touch.moved = true;
  }, { passive: true });
  $('qr-list').addEventListener('scroll', function () { lastScroll = Date.now(); }, { passive: true });
  $('qr-list').onclick = function (ev) {
    if ((touch && (touch.moved || Date.now() - touch.at > 700)) || Date.now() - lastScroll < 350) { touch = null; return; }
    touch = null;
    var b = ev.target.closest ? ev.target.closest('.qr-s') : null;
    if (b) loadSurah(+b.getAttribute('data-n'));
  };
  $('qr-rec').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.seg') : null;
    if (!b) return;
    RECITERS.forEach(function (r) { if (r.id === b.getAttribute('data-r')) reciter = r; });
    try { localStorage.setItem('quran-reciter', reciter.id); } catch (e) { /* full */ }
    renderReciters();
    if (cur && playing) playAt(idx); else renderNow();
  };
  $('qr-lang').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.seg') : null;
    if (!b) return;
    lang = b.getAttribute('data-l');
    try { localStorage.setItem('quran-lang', lang); } catch (e) { /* full */ }
    renderLang();
    renderNow();
  };
  $('qr-spoken').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.seg') : null;
    if (!b) return;
    spoken = b.getAttribute('data-s');
    try { localStorage.setItem('quran-spoken', spoken); } catch (e) { /* full */ }
    renderSpoken();
  };
  $('qr-after').onclick = function (ev) {
    var b = ev.target.closest ? ev.target.closest('.seg') : null;
    if (!b) return;
    after = b.getAttribute('data-a');
    try { localStorage.setItem('quran-after', after); } catch (e) { /* full */ }
    renderAfter();
  };
  $('qr-play').onclick = function () {
    if (!cur) { loadSurah(1); return; }
    if (playing) { audio.pause(); playing = false; renderNow(); }
    else if (phase === 'tr') { var q = audio.play(); playing = true; if (q && q.catch) q.catch(function () {}); renderNow(); }
    else playAt(idx);
  };
  $('qr-prev').onclick = function () { if (cur) playAt(idx - 1); };
  $('qr-next').onclick = function () { if (cur) playAt(idx + 1); };

  // The athan (athan.js) pauses the recitation.
  window.QuranPlayer = { pause: function () { if (playing) { audio.pause(); playing = false; renderNow(); } } };

  function loadList() {
    try { surahs = JSON.parse(localStorage.getItem('quran-surahs')) || []; } catch (e) { surahs = []; }
    if (surahs.length === 114) { renderList(); return; }
    getJSON('https://api.alquran.cloud/v1/surah', function (d) {
      if (!d) return;
      surahs = d;
      try { localStorage.setItem('quran-surahs', JSON.stringify(d)); } catch (e) { /* full */ }
      renderList();
    });
  }

  loadList();
  renderLang();
  renderSpoken();
  renderAfter();
  renderReciters();
  renderNow();
  return {
    // Open the list at the top, or at the surah that is playing.
    onView: function (v) {
      if (v !== 'quran') return;
      try {
        var on = document.querySelector('.qr-s.on');
        $('qr-list').scrollTop = on ? Math.max(0, on.offsetTop - $('qr-list').offsetTop - 80) : 0;
      } catch (e) { /* the tests' fake DOM */ }
    },
  };
}
