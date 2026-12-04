'use strict';
// frame-1: Naat tab. Plays a YouTube playlist (cfg.naat.playlist, or one video) with YouTube's own
// embedded player. Repeat (All / This naat / Off) and Shuffle are buttons on the tab. Mini mode keeps the player playing as a 200×200 floating window on every
// tab (YouTube's minimum player size; the video must stay visible). Leaving the tab while it plays
// switches to mini mode. The athan, the doorbell and the Quran player pause it.

function naatTab(ctx) {
  var N = ctx.cfg.naat;
  var $ = ctx.$;
  if (!N || (!N.playlist && !N.video) || typeof document === 'undefined' || !document.createElement) {
    if ($('nav-naat')) $('nav-naat').style.display = 'none';
    return {};
  }
  var player = null;
  var ready = false;
  var playing = false;
  var mini = false;
  var onTab = false;
  var shuffle = false;
  var repeat = 'all'; // 'all' (loop the playlist) | 'one' (replay the current naat) | 'off'
  try { shuffle = localStorage.getItem('naat-shuffle') === '1'; } catch (e) { /* none */ }
  try { repeat = localStorage.getItem('naat-repeat') || 'all'; } catch (e) { /* none */ }

  var FULL = { w: 800, h: 752 };
  var MINI = 200;

  function loadApi() {
    if (window.YT && window.YT.Player) { create(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); create(); };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = function () { ctx.setText('naat-title', 'Could not reach YouTube'); };
    document.head.appendChild(s);
  }

  function create() {
    if (player) return;
    var vars = { playsinline: 1, rel: 0, modestbranding: 1, loop: repeat === 'off' ? 0 : 1, iv_load_policy: 3 };
    var opts = { width: FULL.w, height: FULL.h, playerVars: vars, events: { onReady: onReady, onStateChange: onState, onError: onError } };
    if (N.playlist) { vars.listType = 'playlist'; vars.list = N.playlist; } else { opts.videoId = N.video; vars.playlist = N.video; }
    player = new YT.Player('naat-player', opts);
  }

  function onReady() {
    ready = true;
    try { player.setLoop(repeat !== 'off'); player.setShuffle(shuffle); } catch (e) { /* older API */ }
    render();
  }

  function onError(e) {
    ctx.setText('naat-title', 'This video can’t play here (YouTube error ' + (e && e.data) + ')');
    try { if (N.playlist) player.nextVideo(); } catch (x) { /* none */ }
  }

  function onState(e) {
    if (e.data === 0 && repeat === 'one') { // ended: play the same naat again
      try { player.seekTo(0, true); player.playVideo(); } catch (x) { /* none */ }
      return;
    }
    playing = e.data === 1 || e.data === 3; // playing or buffering
    if (playing && window.QuranPlayer) window.QuranPlayer.pause();
    render();
  }

  function title() {
    try { var d = player.getVideoData(); return (d && d.title) || ''; } catch (e) { return ''; }
  }

  function position() {
    try {
      var list = player.getPlaylist();
      var i = player.getPlaylistIndex();
      return list && list.length > 1 ? (i + 1) + ' of ' + list.length : '';
    } catch (e) { return ''; }
  }

  function render() {
    var playIcon = '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"></path></svg>';
    var pauseIcon = '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg>';
    $('naat-play').innerHTML = playing ? pauseIcon : playIcon;
    $('naat-mini-play').innerHTML = playing ? pauseIcon : playIcon;
    ctx.setText('naat-title', ready ? (title() || 'Naats') : 'Loading the player…');
    ctx.setText('naat-pos', ready ? position() : '');
    $('naat-shuffle').className = 'tonal' + (shuffle ? ' on' : '');
    ctx.setText('naat-shuffle-t', 'Shuffle: ' + (shuffle ? 'On' : 'Off'));
    $('naat-repeat').className = 'tonal' + (repeat !== 'off' ? ' on' : '');
    ctx.setText('naat-repeat-t', 'Repeat: ' + (repeat === 'all' ? 'All' : repeat === 'one' ? 'This naat' : 'Off'));
    ctx.setText('naat-mini-t', 'Mini player: ' + (mini ? 'On' : 'Off'));
    $('naat-mini').className = 'tonal' + (mini ? ' on' : '');
    layout();
  }

  // One player element that moves between the tab and the floating mini window (moving the iframe in
  // the DOM would reload it, so only its box changes).
  function layout() {
    var wrap = $('naat-wrap');
    if (onTab && !mini) {
      wrap.className = 'full';
      wrap.style.display = '';
      if (ready) player.setSize(FULL.w, FULL.h);
    } else if (mini) {
      wrap.className = 'mini';
      wrap.style.display = '';
      if (ready) player.setSize(MINI, MINI);
    } else {
      var st = ytState();
      if (st === 1 || st === 3) player.pauseVideo(); // never play hidden
      wrap.style.display = 'none';
    }
  }

  function toggle() {
    if (!ready) return;
    if (playing) player.pauseVideo(); else player.playVideo();
  }

  $('naat-play').onclick = toggle;
  $('naat-mini-play').onclick = toggle;
  $('naat-prev').onclick = function () { if (ready) player.previousVideo(); };
  $('naat-next').onclick = function () { if (ready) player.nextVideo(); };
  $('naat-shuffle').onclick = function () {
    shuffle = !shuffle;
    try { localStorage.setItem('naat-shuffle', shuffle ? '1' : '0'); } catch (e) { /* full */ }
    if (ready) { try { player.setShuffle(shuffle); } catch (e) { /* none */ } }
    render();
  };
  $('naat-repeat').onclick = function () {
    repeat = repeat === 'all' ? 'one' : repeat === 'one' ? 'off' : 'all';
    try { localStorage.setItem('naat-repeat', repeat); } catch (e) { /* full */ }
    if (ready) { try { player.setLoop(repeat !== 'off'); } catch (e) { /* none */ } }
    render();
  };
  $('naat-mini').onclick = function () { mini = !mini; render(); };
  $('naat-mini-open').onclick = function () { mini = false; ctx.showView('naat'); };
  $('naat-mini-close').onclick = function () { if (ready) player.pauseVideo(); mini = false; render(); };

  function ytState() { try { return ready ? player.getPlayerState() : -1; } catch (e) { return -1; } }

  // Buffering that never ends (seen on the frame's old WebView): after 10 s, seek to the same spot and play.
  var stallSince = 0;
  setInterval(function () {
    if (!ready) return;
    var st = ytState();
    playing = st === 1 || st === 3;
    if (st !== 3) { stallSince = 0; return; }
    if (!stallSince) { stallSince = Date.now(); return; }
    if (Date.now() - stallSince > 10000) {
      stallSince = 0;
      try { player.seekTo(player.getCurrentTime(), true); player.playVideo(); } catch (e) { /* none */ }
    }
  }, 2000);

  window.NaatPlayer = {
    pause: function () { if (ready && playing) player.pauseVideo(); },
    playing: function () { return playing; },
  };

  return {
    onView: function (v) {
      onTab = v === 'naat';
      if (onTab && !player) loadApi();
      var st = ytState();
      if (!onTab && (playing || st === 1 || st === 3)) mini = true; // keep it visible while it plays
      render();
    },
  };
}
