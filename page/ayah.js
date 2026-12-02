'use strict';
// frame-1: a Quran ayah on Home, Arabic (Uthmani) with an English translation (Saheeh International),
// from the public api.alquran.cloud. A new random ayah every hour and on a tap; the last one is kept
// in localStorage so it still shows when the frame is offline. With cfg.list, only those ayat (surah:ayah)
// are shown; long ones get a smaller font.

var AYAH_COUNT = 6236;
var AYAH_KEY = 'ayah-last';

function ayahFromApi(json) {
  if (!json || json.code !== 200 || !json.data || json.data.length < 2) return null;
  var ar = json.data[0];
  var en = json.data[1];
  return { ar: ar.text, en: en.text, surah: ar.surah.englishName, s: ar.surah.number, n: ar.numberInSurah };
}

function ayahCard(ctx) {
  var $ = ctx.$;
  var cfg = ctx.cfg.ayah;
  if (!cfg) { $('ayah').style.display = 'none'; return {}; }
  var maxLen = cfg.maxEnglish || 230;

  function show(a) {
    if (!a) return;
    ctx.setText('ayah-ar', a.ar);
    ctx.setText('ayah-en', a.en);
    ctx.setText('ayah-ref', a.surah + ' · ' + a.s + ':' + a.n);
    $('ayah').className = a.en.length > 160 || a.ar.length > 100 ? 'long' : '';
  }

  var list = cfg.list || [];
  var lastRef = null;
  function pick() {
    if (!list.length) return 1 + Math.floor(Math.random() * AYAH_COUNT);
    var r;
    do { r = list[Math.floor(Math.random() * list.length)]; } while (list.length > 1 && r === lastRef);
    lastRef = r;
    return r;
  }

  function load(tries) {
    var n = pick();
    var x = new XMLHttpRequest();
    x.open('GET', 'https://api.alquran.cloud/v1/ayah/' + n + '/editions/quran-uthmani,' + (cfg.translation || 'en.sahih'));
    x.timeout = 15000;
    x.onload = function () {
      var a = null;
      try { a = ayahFromApi(JSON.parse(x.responseText)); } catch (e) { /* keep the last one */ }
      if (!a) return;
      if (!list.length && a.en.length > maxLen && tries < 6) { load(tries + 1); return; }
      try { localStorage.setItem(AYAH_KEY, JSON.stringify(a)); } catch (e) { /* storage full */ }
      show(a);
    };
    x.send();
  }

  try { show(JSON.parse(localStorage.getItem(AYAH_KEY))); } catch (e) { /* first run */ }
  load(0);
  setInterval(function () { load(0); }, (cfg.everyMinutes || 60) * 60000);
  $('ayah').onclick = function () { load(0); };
  return {};
}
