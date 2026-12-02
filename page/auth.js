'use strict';
// Home Assistant sign-in without a long-lived token (frame-1 change).
// The first time, the frame shows HA's own login page; HA sends back a code that is swapped for a
// 30-minute access token and a refresh token. Both stay in this page's localStorage on the frame and
// the access token is renewed on its own. Revoke it in HA: kiosk user -> Profile -> Security -> Refresh tokens.
var Auth = (function () {
  var KEY = 'ha-auth';
  function clientId() { return location.origin + '/'; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save(t) { localStorage.setItem(KEY, JSON.stringify(t)); }
  function form(o) {
    return Object.keys(o).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&');
  }
  function post(base, body, cb) {
    var x = new XMLHttpRequest();
    x.open('POST', base + '/auth/token');
    x.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    x.timeout = 15000;
    x.onload = function () { var j = null; try { j = JSON.parse(x.responseText); } catch (e) { /* not JSON */ } cb(x.status, j); };
    x.onerror = x.ontimeout = function () { cb(0, null); };
    x.send(form(body));
  }
  function login(base) {
    location.href = base + '/auth/authorize?response_type=code&state=frame&client_id=' +
      encodeURIComponent(clientId()) + '&redirect_uri=' + encodeURIComponent(clientId());
  }
  function keep(j, t) {
    t = t || {};
    if (j.refresh_token) t.r = j.refresh_token;
    t.a = j.access_token;
    t.e = Date.now() + (j.expires_in || 1800) * 1000;
    save(t);
    return t.a;
  }
  // cb(accessToken) when there is one; cb(null, message) to retry later. May leave the page to log in.
  function token(base, cb) {
    var m = location.search.match(/[?&]code=([^&]+)/);
    if (m) {
      post(base, { grant_type: 'authorization_code', code: decodeURIComponent(m[1]), client_id: clientId() }, function (st, j) {
        history.replaceState(null, '', location.pathname);
        if (st === 200 && j && j.access_token) cb(keep(j));
        else cb(null, 'Sign-in failed, retrying');
      });
      return;
    }
    var t = load();
    if (!t || !t.r) { login(base); return; }
    if (t.a && t.e - Date.now() > 120000) { cb(t.a); return; }
    post(base, { grant_type: 'refresh_token', refresh_token: t.r, client_id: clientId() }, function (st, j) {
      if (st === 200 && j && j.access_token) cb(keep(j, t));
      else if (st === 400 || st === 403) { localStorage.removeItem(KEY); login(base); } // refresh token revoked
      else cb(null, 'Home Assistant unreachable');
    });
  }
  // The server refused the access token: forget it so the next connect renews it.
  function expire() { var t = load(); if (t) { t.e = 0; save(t); } }
  return { token: token, expire: expire };
})();
