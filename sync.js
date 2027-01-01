// ==== Family Game Hub  sync.js ====
// Transparent localStorage + Firestore mirror for hi_* and gh_* keys.
// When a 4-digit PIN is active (localStorage.fgh_mode === 'pin'),
// writes mirror to Firestore pins/{pin}, and sign-in merges cloud → local.
//
// Public API on window.FGHSync:
//   mode()                     -> 'pin' | 'guest' | null
//   pin()                      -> '1234' | null
//   label()                    -> 'Brown Family' | null
//   signInWithPin(pin)         -> Promise<{isNew:bool}>
//   setLabel(str)              -> void  (saves label + schedules cloud push)
//   signOut()                  -> void
//   continueAsGuest()          -> void
//   onReady(cb)                -> called once sync completes
//   noteWrite(key)             -> call after any hi_/gh_/lorcana_ localStorage write
//   isPin()                    -> true when signed in with a PIN
//   db()                       -> Promise<firestore> (Lorcana online tables)
//
// Lorcana decks and bookmarks sync too (cloud field `lorcana`). Local keys:
//   lorcana_decks_v1 [{id,name,cards,at}]   lorcana_decks_del {id: deletedAt}
//   lorcana_marks_v1 {card: markedAt}        lorcana_marks_del {card: removedAt}
//   lorcana_art_v1 {card: [printingId, at]}  lorcana_fancy_v1 {on, at}   (card art choices)
// Player avatars sync too (cloud field `avatars`, local key fgh_avatars): {nameLowercase: {name, cur, photos, at}};
// each person goes by their own timestamp.
// Deleted game records leave tombstones (cloud `ghDel`, local fgh_gh_del {id: at}) so other devices drop them too.
// Player links (cloud `links`, local fgh_links): your profile's share code, and the people you've linked by theirs.
// A profile lives at links/{code} (name, avatar, ask, rejected) with an inbox of games other people recorded with
// you in them; your app files those under your history (or asks first) and clears the inbox.
// Each deck and each bookmark goes by its own timestamp, so edits, deletes and
// un-bookmarks on one device carry over to the others.
// Each PIN (and guest play) keeps its own space on a shared device (fgh_space, fgh_space_<id>): see switchSpace.
// ── A demo (games/<page>.html?demo=1, demo.js): a sandbox, set up before anything else reads or writes ─────────
// The game's own saves read as empty (so the demo deals a fresh table) while settings, names, scores and history read as
// they are; every write lands in memory for this page only and is gone when it closes; the cloud is never loaded (see
// loadFirebase, boot and noteWrite below), and the dice and shuffles come from a seeded generator, so a demo plays out
// the same every time. window.__KIT_DEMO keeps what it kept from the device: writes (keys) and blocked (cloud calls).
(function(){
  if(!/\/games\//.test(location.pathname) || !/[?&]demo=1(&|$)/.test(location.search)) return;
  var D = window.__KIT_DEMO = { writes: [], blocked: [] };
  var ls; try{ ls = window.localStorage; }catch(e){ return; }
  var SP = Storage.prototype, get = SP.getItem, set = SP.setItem, del = SP.removeItem, key = SP.key, clr = SP.clear;
  var lenD = Object.getOwnPropertyDescriptor(SP, 'length');
  var KEEP = /^(gn_|fgh_|hi_|gh_|lorcana_(?!play_state)|my_name$|frequent_players$|casino_bank$|rklists$|fav_games$)/;
  var mem = Object.create(null), GONE = {};
  function rd(k){ k = String(k); if(k in mem) return mem[k] === GONE ? null : mem[k]; return KEEP.test(k) ? get.call(ls, k) : null; }
  function keys(){
    var out = [], n = lenD && lenD.get ? lenD.get.call(ls) : 0;
    for(var i = 0; i < n; i++){ var k = key.call(ls, i); if(k != null && KEEP.test(k) && !(k in mem)) out.push(k); }
    for(var m in mem) if(mem[m] !== GONE) out.push(m);
    return out;
  }
  function note(k){ if(D.writes.indexOf(k) < 0) D.writes.push(k); }
  SP.getItem = function(k){ return this === ls ? rd(k) : get.apply(this, arguments); };
  SP.setItem = function(k, v){ if(this !== ls) return set.apply(this, arguments); note(String(k)); mem[String(k)] = String(v); };
  SP.removeItem = function(k){ if(this !== ls) return del.apply(this, arguments); note(String(k)); mem[String(k)] = GONE; };
  SP.key = function(i){ if(this !== ls) return key.apply(this, arguments); var a = keys(); return i >= 0 && i < a.length ? a[i] : null; };
  SP.clear = function(){ if(this !== ls) return clr.apply(this, arguments); keys().forEach(function(k){ note(k); mem[k] = GONE; }); };
  try{ Object.defineProperty(SP, 'length', { configurable: true, enumerable: true, get: function(){ return this === ls ? keys().length : lenD.get.call(this); } }); }catch(e){}
  // the deal and the dice: mulberry32 from a fixed seed (&seed=<n> tries another)
  var s = +((/[?&]seed=(\d+)/.exec(location.search) || [])[1]) || 20261116;
  Math.random = function(){ s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // nothing leaves for the cloud by any road: Firestore's REST address and anything sent (not fetched) to another site
  var f0 = window.fetch;
  if(f0) window.fetch = function(u, o){
    var url = String(u && u.url ? u.url : u), m = String((o && o.method) || (u && u.method) || 'GET').toUpperCase(), away = url.indexOf('http') === 0 && url.indexOf(location.origin) !== 0;
    if(/firestore\.googleapis\.com|identitytoolkit|securetoken/.test(url) || (away && m !== 'GET' && m !== 'HEAD')){ D.blocked.push('fetch ' + m + ' ' + url.split('?')[0]); return Promise.reject(new TypeError('Not during a demo')); }
    return f0.apply(this, arguments);
  };
  if(navigator.sendBeacon) navigator.sendBeacon = function(u){ D.blocked.push('beacon ' + String(u).split('?')[0]); return true; };
})();
// ── A picture for Keep playing (games/<page>.html?ksnap=<id>, opened by the home screen in a hidden frame): the page
// reads the device as it is, so it opens on the game in progress, but nothing it writes is kept except its picture
// (gn_snap_*), and it never reaches the cloud (it counts as a demo below: no boot, no cloud). Kit takes the picture.
(function(){
  if(window.__KIT_DEMO || !/\/games\//.test(location.pathname) || !/[?&]ksnap=[^&]/.test(location.search)) return;
  var D = window.__KIT_SNAP = { writes: [], blocked: [] };
  var ls; try{ ls = window.localStorage; }catch(e){ return; }
  var SP = Storage.prototype, get = SP.getItem, set = SP.setItem, del = SP.removeItem, key = SP.key, clr = SP.clear;
  var lenD = Object.getOwnPropertyDescriptor(SP, 'length');
  var mem = Object.create(null), GONE = {}, THRU = /^gn_snap_/;
  function keys(){
    var out = [], n = lenD && lenD.get ? lenD.get.call(ls) : 0;
    for(var i = 0; i < n; i++){ var k = key.call(ls, i); if(k != null && !(k in mem)) out.push(k); }
    for(var m in mem) if(mem[m] !== GONE) out.push(m);
    return out;
  }
  // (this tab's sessionStorage is the home screen's too: what the frame writes there stays in the frame)
  var ss; try{ ss = window.sessionStorage; }catch(e){}
  var smem = Object.create(null);
  SP.getItem = function(k){ k = String(k); if(this === ss) return k in smem ? (smem[k] === GONE ? null : smem[k]) : get.call(ss, k); if(this !== ls) return get.apply(this, arguments); return k in mem ? (mem[k] === GONE ? null : mem[k]) : get.call(ls, k); };
  SP.setItem = function(k, v){ k = String(k); if(this === ss){ smem[k] = String(v); return; } if(this !== ls) return set.apply(this, arguments); if(THRU.test(k)) return set.call(ls, k, v); D.writes.push(k); mem[k] = String(v); };
  SP.removeItem = function(k){ k = String(k); if(this === ss){ smem[k] = GONE; return; } if(this !== ls) return del.apply(this, arguments); if(THRU.test(k)){ delete mem[k]; return del.call(ls, k); } D.writes.push(k); mem[k] = GONE; };
  SP.key = function(i){ if(this !== ls) return key.apply(this, arguments); var a = keys(); return i >= 0 && i < a.length ? a[i] : null; };
  SP.clear = function(){ if(this !== ls) return clr.apply(this, arguments); keys().forEach(function(k){ mem[k] = GONE; }); };
  try{ Object.defineProperty(SP, 'length', { configurable: true, enumerable: true, get: function(){ return this === ls ? keys().length : lenD.get.call(this); } }); }catch(e){}
  var f0 = window.fetch;
  if(f0) window.fetch = function(u, o){
    var url = String(u && u.url ? u.url : u), m = String((o && o.method) || (u && u.method) || 'GET').toUpperCase(), away = url.indexOf('http') === 0 && url.indexOf(location.origin) !== 0;
    if(/firestore\.googleapis\.com|identitytoolkit|securetoken/.test(url) || (away && m !== 'GET' && m !== 'HEAD')){ D.blocked.push('fetch ' + m + ' ' + url.split('?')[0]); return Promise.reject(new TypeError('Not while taking a picture')); }
    return f0.apply(this, arguments);
  };
  if(navigator.sendBeacon) navigator.sendBeacon = function(u){ D.blocked.push('beacon ' + String(u).split('?')[0]); return true; };
})();
(function(){
  'use strict';
  var DEMO = !!(window.__KIT_DEMO || window.__KIT_SNAP), SBX = window.__KIT_DEMO || window.__KIT_SNAP;
  // This file reads and writes the device's storage directly; everything else goes through Storage.prototype, which
  // is wrapped below (stWatch) so saves made by games are noticed and sent to the PIN's cloud copy
  // A save that doesn't fit makes room (Tim, 2026-11-23: Safari keeps about 2.5 million characters for the whole site,
  // and once history, saves and Keep playing's pictures filled it a game's save failed without a word, so a game
  // reopened at an older move). Keep playing's pictures are the one thing that can be made again, so a write that
  // doesn't fit drops them on this device, oldest first, until it does; a picture that doesn't fit is let go.
  function roomy(s, st, rm, ky, g, k, v){
    try{ return st.call(s, k, v); }catch(e){
      if(/^gn_snap_/.test(String(k))) throw e;
      // Stock Market's and Sportsbook's downloaded caches go first (fetched again on their next visit), then pictures
      var pics = [], caches = [], i, kk, t;
      for(i = 0; i < s.length; i++){ kk = ky.call(s, i); if(!kk || kk === k) continue;
        if(/^(mk_\w*cache|sb_\w*cache)/.test(kk)) caches.push([-1, kk]);
        else if(kk.indexOf('gn_snap_') === 0){ t = 0; try{ t = JSON.parse(g.call(s, kk)).ts || 0; }catch(x){} pics.push([t, kk]); } }
      pics.sort(function(a, b){ return a[0] - b[0]; });
      for(i = 0; i < caches.length; i++){ try{ rm.call(s, caches[i][1]); }catch(x){} try{ st.call(s, k, v); roomyLog('Storage was full: ' + (i + 1) + ' download cache' + (i ? 's' : '') + ' let go for ' + k); return; }catch(x){} }
      for(i = 0; i < pics.length; i++){ try{ rm.call(s, pics[i][1]); }catch(x){} try{ st.call(s, k, v); roomyLog('Storage was full: ' + (i + 1) + ' picture' + (i ? 's' : '') + ' let go for ' + k); return; }catch(x){} }
      roomyLog('Storage is full: ' + k + ' (' + String(v).length + ' characters) could not be saved');
      throw e;
    }
  }
  var _roomyIn = false;
  function roomyLog(m){ if(_roomyIn) return; _roomyIn = true; try{ dlog('warn', m); }catch(e){} _roomyIn = false; }
  // how much of this site's storage is used: characters in all, and the largest keys (the activity log shows it)
  function storeUse(){
    var s = window.localStorage, P = Storage.prototype, n = 0, top = [], i, k, v;
    for(i = 0; i < s.length; i++){ k = P.key.call(s, i); if(k == null) continue; v = P.getItem.call(s, k) || ''; n += k.length + v.length; top.push([k, k.length + v.length]); }
    top.sort(function(a, b){ return b[1] - a[1]; });
    return { chars: n, keys: top.length, top: top.slice(0, 12) };
  }
  var LS = (function(){
    var s = window.localStorage, P = Storage.prototype, g = P.getItem, st = P.setItem, rm = P.removeItem, ky = P.key;
    var o = { getItem: function(k){ return g.call(s, k); }, setItem: function(k, v){ roomy(s, st, rm, ky, g, k, v); }, removeItem: function(k){ rm.call(s, k); }, key: function(i){ return ky.call(s, i); }, clear: function(){ s.clear(); } };
    Object.defineProperty(o, 'length', { get: function(){ return s.length; } });
    return o;
  })();
  var MODE_KEY  = 'fgh_mode';
  var PIN_KEY   = 'fgh_pin';
  var LABEL_KEY = 'fgh_label';
  var PIN_RE    = /^[0-9]{4}$/;
  // PINs too easy to guess: one digit four times, straight runs up or down (wrapping 9 to 0), ABAB, AABB,
  // the keypad's middle column, and a few other favourites. About 230 of the 10,000.
  var WEAK_PINS = ['2580','0852','1004','2000','2001','2468','8642','1357','7531','1379','9731','0007','1984','1999','2020','2021','2022','2023','2024','2025','2026'];
  function weakPin(p){
    if(!PIN_RE.test(p || '')) return true;
    var d = p.split('').map(Number), up = true, dn = true;
    if(d[0] === d[1] && d[1] === d[2] && d[2] === d[3]) return true;
    for(var i = 1; i < 4; i++){ if((d[i-1] + 1) % 10 !== d[i]) up = false; if((d[i-1] + 9) % 10 !== d[i]) dn = false; }
    if(up || dn) return true;
    if(d[0] === d[2] && d[1] === d[3]) return true;
    if(d[0] === d[1] && d[2] === d[3]) return true;
    return WEAK_PINS.indexOf(p) >= 0;
  }
  var MOVED_FLAG = 'fgh_pin_moved';

  // A random PIN nobody has: not on the too-easy list, and no account under it. Each try asks the cloud whether that
  // PIN's account exists, by name only (the mask leaves every field out, so nobody's games come back with the answer).
  function pinTaken(p){
    var url = 'https://firestore.googleapis.com/v1/projects/' + firebaseConfig.projectId + '/databases/(default)/documents/pins/' + p + '?mask.fieldPaths=nofield&key=' + firebaseConfig.apiKey;
    return fetch(url, { cache: 'no-store' }).then(function(r){ if(r.status === 404) return false; if(r.ok) return true; throw new Error('PIN check failed (' + r.status + ')'); });
  }
  function randomPin(){
    var tried = {};
    function pick(){
      var a = new Uint16Array(1), p;
      for(var i = 0; i < 500; i++){
        if(window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else a[0] = Math.floor(Math.random() * 65536);
        p = ('000' + (a[0] % 10000)).slice(-4);
        if(!weakPin(p) && !tried[p]) return p;
      }
      return null;
    }
    function next(n){
      var p = pick(); if(!p || n >= 12) return Promise.reject(new Error('Couldn’t find a free PIN. Try again.'));
      tried[p] = 1;
      return pinTaken(p).then(function(taken){ return taken ? next(n + 1) : p; });
    }
    return next(0);
  }

  var firebaseConfig = {
    apiKey: "AIzaSyDmZ4AXZz1MJLiQi1sygbvigrpR5JcWkrQ",
    authDomain: "familygames-da3e5.firebaseapp.com",
    projectId: "familygames-da3e5",
    storageBucket: "familygames-da3e5.firebasestorage.app",
    messagingSenderId: "926415998661",
    appId: "1:926415998661:web:f8e56856d36af6ab202aac"
  };

  var _fb = null;
  var _readyResolvers = [];
  var _ready = false;

  function mode()  { return LS.getItem(MODE_KEY); }
  function pin()   { return LS.getItem(PIN_KEY); }
  function label() { return LS.getItem(LABEL_KEY); }
  // Signed in with Google instead (mode 'google'): the account lives at users/{uid}, which only that Google sign-in
  // can read or write. Everything else works the same as a PIN account.
  var UID_KEY = 'fgh_uid', GMAIL_KEY = 'fgh_gmail', UID_RE = /^[A-Za-z0-9]{6,128}$/;
  function uid()   { return LS.getItem(UID_KEY); }
  function gmail() { return LS.getItem(GMAIL_KEY); }
  function isGoogle(){ return mode() === 'google' && UID_RE.test(uid() || ''); }
  function isPinAcct(){ return mode() === 'pin' && PIN_RE.test(pin() || ''); }
  // signed in to a cloud account of either kind (the name is older than Google sign-in; every page uses it that way)
  function isPin() { return isPinAcct() || isGoogle(); }
  // the account's name for itself: its PIN, or g:<uid> (its space on this device, its online-table tag)
  function acctKey(){ return isPinAcct() ? pin() : isGoogle() ? 'g:' + uid() : null; }
  function acctPath(){ return isPinAcct() ? 'pins/' + pin() : isGoogle() ? 'users/' + uid() : null; }

  function notifyReady(){
    _ready = true;
    _readyResolvers.forEach(function(r){ try{ r(); }catch(e){} });
    _readyResolvers = [];
  }
  function onReady(cb){ if(_ready) try{cb();}catch(e){} else _readyResolvers.push(cb); }

  // ── Activity log ──────────────────────────────────────────────────────
  // What this device did and how long it took: syncs (each step timed), sign-in, online tables, and any warning or
  // error. Kept on this device only (never synced, kept across accounts), last 400 lines. Profile menu > Activity log
  // shows it and shares it as text.
  var DLOG = 'fgh_diag_log', DLAST = 'fgh_sync_last', DMAX = 400;
  function pageName(){ try{ var m = /([^\/]+?)(?:\.html)?$/.exec(location.pathname); return (m && m[1] && m[1] !== 'index') ? m[1] : 'home'; }catch(e){ return '?'; } }
  function dlog(tag, msg){
    try{
      var a = JSON.parse(LS.getItem(DLOG) || '[]'); if(!Array.isArray(a)) a = [];
      a.push([Date.now(), pageName(), String(tag), String(msg).slice(0, 400)]);
      if(a.length > DMAX) a = a.slice(-DMAX);
      LS.setItem(DLOG, JSON.stringify(a));
    }catch(e){}
  }
  function secs(ms){ return (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s'; }
  function tnow(){ return (window.performance && performance.now) ? performance.now() : Date.now(); }
  // a sync from start to finish: each step's time goes in its one log line
  function runStart(what){ return { what: what, t0: tnow(), steps: [] }; }
  function timed(R, name, fn){
    var t = tnow();
    return Promise.resolve().then(fn).then(function(v){ var ms = tnow() - t; if(ms >= 50 || name !== 'cloud code') R.steps.push(name + ' ' + secs(ms)); return v; },
      function(e){ R.steps.push(name + ' failed after ' + secs(tnow() - t)); throw e; });
  }
  function runDone(R, err){
    R.done = true;
    var ms = tnow() - R.t0, em = err ? ((err && err.message) || String(err)) : '';
    dlog(err ? 'error' : 'sync', R.what + (err ? ': failed after ' : ': ') + secs(ms) + (R.steps.length ? ' (' + R.steps.join(', ') + ')' : '') + (em ? ' · ' + em : ''));
    try{ LS.setItem(DLAST, JSON.stringify({ at: Date.now(), ms: Math.round(ms), ok: !err, what: R.what, steps: R.steps, err: em || null })); }catch(e){}
  }
  // warnings and errors from any page land in the log too (ours start with a [tag])
  (function(){
    function fmt(args){ return [].slice.call(args).map(function(x){ if(x instanceof Error) return x.message || String(x); if(x && typeof x === 'object'){ try{ return (x.code ? x.code + ' ' : '') + (x.message || JSON.stringify(x)).slice(0, 160); }catch(e){ return '[object]'; } } return String(x); }).join(' '); }
    ['warn', 'error'].forEach(function(k){
      var orig = console[k]; if(!orig) return;
      console[k] = function(){ try{ dlog(k, fmt(arguments)); }catch(e){} return orig.apply(console, arguments); };
    });
    window.addEventListener('error', function(e){ dlog('error', (e.message || 'Script error') + (e.filename ? ' @ ' + String(e.filename).split('/').pop() + ':' + e.lineno : '')); });
    window.addEventListener('unhandledrejection', function(e){ var r = e.reason; dlog('error', 'Unhandled: ' + ((r && r.message) || String(r))); });
    window.addEventListener('online', function(){ dlog('net', 'Back online'); });
    window.addEventListener('offline', function(){ dlog('net', 'Went offline'); });
    var hidAt = 0;
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState === 'hidden'){ hidAt = Date.now(); return; }
      if(hidAt && Date.now() - hidAt > 60000) dlog('page', 'Back to the app after ' + Math.round((Date.now() - hidAt) / 60000) + ' min');
      hidAt = 0;
    });
    var ver = '';
    try{ if(window.caches && caches.keys) caches.keys().then(function(k){ ver = (k.filter(function(n){ return n.indexOf('game-night-') === 0; })[0] || '').replace('game-night-', ''); dlog('page', 'Opened ' + pageName() + (ver ? ' · ' + ver : '')); }, function(){ dlog('page', 'Opened ' + pageName()); }); else dlog('page', 'Opened ' + pageName()); }catch(e){}
  })();

  function loadScript(src){
    return new Promise(function(res, rej){
      var s = document.createElement('script');
      s.src = src; s.async = false;
      s.onload = res; s.onerror = function(){ rej(new Error('load '+src)); };
      document.head.appendChild(s);
    });
  }

  var _fbP = null;
  // The Firebase code, and on a Google account its sign-in too (restored from the device): nothing reads or writes the
  // account before that sign-in is back, or the cloud would turn it away
  function ensureFirebase(){
    return loadFirebase().then(function(fb){ return isGoogle() ? googleReady().then(function(){ return fb; }) : fb; });
  }
  function loadFirebase(){
    if(DEMO){ SBX.blocked.push('cloud'); return Promise.reject(new Error('Not during a demo')); }   // (a demo never reaches the cloud)
    if(_fb) return Promise.resolve(_fb);
    if(_fbP) return _fbP;   // one load at a time: a second caller waits for the first
    var V = '10.12.2';
    var t0 = tnow();
    // Google sign-in goes through this site's own address (Firebase Hosting serves its sign-in pages under /__/auth/
    // on every address it hosts), so Safari and the home-screen app keep the sign-in instead of losing it between sites
    var h = location.hostname;
    if(/^(games\.timbrown\.xyz|familygames-da3e5(--[a-z0-9-]+)?\.(web\.app|firebaseapp\.com))$/.test(h)) firebaseConfig.authDomain = h;
    return _fbP = loadScript('https://www.gstatic.com/firebasejs/'+V+'/firebase-app-compat.js')
      .then(function(){ return loadScript('https://www.gstatic.com/firebasejs/'+V+'/firebase-auth-compat.js'); })
      .then(function(){ return loadScript('https://www.gstatic.com/firebasejs/'+V+'/firebase-firestore-compat.js'); })
      .then(function(){
        var app = firebase.initializeApp(firebaseConfig);
        var auth = firebase.auth();
        var db  = firebase.firestore();
        // local testing only: talk to the Firestore and sign-in emulators
        try{ if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && LS.getItem('fgh_emu')){ db.useEmulator('localhost', 8080); auth.useEmulator('http://localhost:9099', { disableWarnings: true }); } }catch(e){}
        _fb = { app: app, db: db, auth: auth };
        dlog('sync', 'Cloud code ready in ' + secs(tnow() - t0));
        return _fb;
      }, function(e){ _fbP = null; dlog('error', 'Cloud code didn’t load after ' + secs(tnow() - t0) + ': ' + ((e && e.message) || e)); throw e; });
  }

  // ── Google sign-in ────────────────────────────────────────────────────
  // The Google account this device is signed in with, once its sign-in is back from the device's storage (null: none)
  function authUser(){
    return loadFirebase().then(function(fb){
      var a = fb.auth;
      if(a.currentUser) return a.currentUser;
      return new Promise(function(res, rej){
        var done = false, un = a.onAuthStateChanged(function(u){ if(done) return; done = true; setTimeout(function(){ try{ un(); }catch(e){} }, 0); res(u); }, function(e){ if(!done){ done = true; rej(e); } });
        setTimeout(function(){ if(!done){ done = true; try{ un(); }catch(e){} rej(new Error('Google sign-in didn’t come back in time')); } }, 15000);
      });
    });
  }
  var _gOk = null;
  function googleReady(){
    var id = uid();
    if(_gOk && _gOk.id === id) return _gOk.p;
    var pr = authUser().then(function(u){
      if(u && u.uid === id) return u;
      googleOut();   // this device isn't signed in to that Google account any more
      throw Object.assign(new Error('Signed out of Google'), { code: 'google-out' });
    });
    pr.catch(function(){ if(_gOk && _gOk.p === pr) _gOk = null; });
    _gOk = { id: id, p: pr };
    return pr;
  }
  // plain web requests to a Google account's cloud copy carry its sign-in
  function authHeaders(){
    if(!isGoogle()) return Promise.resolve({});
    return googleReady().then(function(u){ return u.getIdToken(); }).then(function(t){ return t ? { Authorization: 'Bearer ' + t } : {}; });
  }
  function googleOut(){
    console.warn('[sync] this device is no longer signed in to its Google account; signing out');
    signOut();   // (its games stay packed away on the device for when it signs in again)
    try{ LS.setItem(MOVED_FLAG, 'gout'); }catch(e){}
    setStatus('idle');
    try{ if(!/\/gate\.html$/.test(location.pathname)) location.replace('/gate.html'); }catch(e){}
  }
  // Google's own sign-in: a pop-up window in a browser. The home-screen app has no pop-ups, so there the page itself
  // goes to Google and comes back, and googleResume() carries on with what was being done (intent).
  var INTENT_KEY = 'fgh_g_intent';
  function standalone(){ try{ return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); }catch(e){ return false; } }
  function googleAuth(intent, extra){
    return loadFirebase().then(function(fb){
      var prov = new firebase.auth.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: 'select_account' });
      function viaPage(){
        try{ LS.setItem(INTENT_KEY, JSON.stringify(Object.assign({ go: intent, at: Date.now() }, extra || {}))); }catch(e){}
        return fb.auth.signInWithRedirect(prov).then(function(){ return new Promise(function(){}); });   // off to Google
      }
      // local testing only: the sign-in emulator takes a made-up Google account
      var fake = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && LS.getItem('fgh_emu') && LS.getItem('fgh_emu_google');
      if(fake) return fb.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(fake)).then(function(r){ return r.user; });
      if(standalone()) return viaPage();
      return fb.auth.signInWithPopup(prov).then(function(r){ return r.user; }, function(e){
        var c = e && e.code;
        if(c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') return viaPage();
        if(c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' || c === 'auth/user-cancelled') throw Object.assign(new Error('Google sign-in was canceled'), { code: 'cancelled' });
        throw e;
      });
    });
  }
  // Back from Google's page: what was being done when the app went there (null: nothing)
  function googlePending(){ var x = lsJSON(INTENT_KEY); return x && x.go && Date.now() - (Number(x.at) || 0) < 20 * 60000 ? x : null; }
  function googleResume(onStep){
    var x = googlePending();
    if(!x){ LS.removeItem(INTENT_KEY); return Promise.resolve(null); }
    return loadFirebase().then(function(fb){ return fb.auth.getRedirectResult(); }).then(function(r){
      LS.removeItem(INTENT_KEY);
      var u = r && r.user; if(!u) throw Object.assign(new Error('Google sign-in was canceled'), { code: 'cancelled' });
      if(x.go === 'move') return moveFinish(x.pin, u, onStep).then(function(res){ res.go = 'move'; return res; });
      return googleEnter(u).then(function(res){ res.go = 'signin'; return res; });
    }, function(e){ LS.removeItem(INTENT_KEY); throw e; });
  }
  function signInWithGoogle(){ return googleAuth('signin').then(googleEnter); }
  // Signed in with Google: this account's own things only (its space on this device), merged with its cloud copy
  function googleEnter(u){
    switchSpace(spaceOf('g:' + u.uid));
    LS.setItem(MODE_KEY, 'google'); LS.setItem(UID_KEY, u.uid); LS.removeItem(PIN_KEY);
    if(u.email) LS.setItem(GMAIL_KEY, u.email); else LS.removeItem(GMAIL_KEY);
    _gOk = null; ssSet(PULL_KEY, '0');
    var R = runStart('Sign-in with Google');
    return timed(R, 'cloud code', ensureFirebase)
      .then(function(){ return timed(R, 'download', pullCloud); })
      .then(function(remote){ return arrive(R, remote); })
      .then(function(result){ notifyReady(); return result; },
            function(err){ if(!R.done) runDone(R, err); if(isGoogle() && uid() === u.uid) signOut(); throw err; });
  }

  // ── Scan localStorage ─────────────────────────────────────────────────
  function scanLocal(){
    var out = scanLocalRaw();
    // Frequent players removed before roster edits synced: carry them over (oldest possible time, so any newer
    // change on another device wins)
    var hid = lsJSON('gn_hidden_names');
    if(Array.isArray(hid) && hid.length){
      var pl = out.players && typeof out.players === 'object' ? out.players : {};
      hid.forEach(function(n){ if(typeof n === 'string' && n.trim() && !pl[n.trim().toLowerCase()]) pl[n.trim().toLowerCase()] = { n: n.trim(), t: 1, h: 1 }; });
      if(Object.keys(pl).length) out.players = pl;
    }
    return out;
  }
  function scanLocalRaw(){
    var out = { hi: {}, gh: {}, bank: null, rklists: null, favs: null, favsAt: null, lorc: scanLorc(), avatars: null, ghDel: null, links: null, players: null, prefs: scanPrefs(), prog: scanProg() };
    for(var i = 0; i < LS.length; i++){
      var k = LS.key(i);
      if(!k) continue;
      if(k.indexOf('hi_') === 0){
        try{ out.hi[k.slice(3)] = JSON.parse(LS.getItem(k)) || []; }catch(e){}
      } else if(k.indexOf('gh_') === 0){
        try{ out.gh[k.slice(3)] = JSON.parse(LS.getItem(k)) || []; }catch(e){}
      } else if(k === 'casino_bank'){
        // a real $0 is a balance too (|| null used to turn it into 'no bankroll', which came back as $1,000)
        try{ var bn = parseInt(LS.getItem(k), 10); out.bank = isNaN(bn) ? null : Math.max(0, bn); }catch(e){}
      } else if(k === 'rklists'){
        // Per-PIN saved ranker lists: stored under one key, already scoped to
        // the current user since cloud docs are addressed by PIN.
        try{ out.rklists = JSON.parse(LS.getItem(k)) || null; }catch(e){}
      } else if(k === 'fav_games'){
        try{ out.favs = JSON.parse(LS.getItem(k)) || null; }catch(e){}
      } else if(k === 'fgh_gh_del'){
        try{ out.ghDel = JSON.parse(LS.getItem(k)) || null; }catch(e){}
      } else if(k === 'fgh_links'){
        try{ out.links = JSON.parse(LS.getItem(k)) || null; }catch(e){}
      } else if(k === 'fgh_avatars'){
        try{ out.avatars = JSON.parse(LS.getItem(k)) || null; }catch(e){}
      } else if(k === 'fgh_players_at'){
        try{ out.players = JSON.parse(LS.getItem(k)) || null; }catch(e){}
      } else if(k === 'fav_games_updated_at'){
        try{ out.favsAt = parseInt(LS.getItem(k)) || null; }catch(e){}
      }
    }
    return out;
  }

  // ── Preferences ───────────────────────────────────────────────────────
  // Theme, sound, music, home layout, per-game defaults and game options follow the PIN to every device (cloud
  // `prefs`). Each setting goes by when this device last saw it change (fgh_prefs_at {key: {v, at}}); settings
  // already on a device before they synced count as oldest, so the account's copy wins over them.
  var PREF_RE = /^(fgh_theme|gn_accent|gn_ini|gn_sound|gn_music|hs_attract|gn_cat_order|gn_cat_off|gn_daily_order|gn_timer|gn_timer_lock|gn_timer_custom|gn_kids|gn_parent_code|gn_pc_pin|gn_usage_[a-z0-9]+|gn_usegame_[a-z0-9]+|gn_setup_.+|gn_home_view|gn_spin|mazes_loupe|pinball_view|pinball_btns|pinball_quality|wordle_hard|sandlot_fast|invaders_auto|invaders_invx|invaders_invy|invaders_sticks|invaders_stick_right|jr_motion|jr_scan|jr_speed|lorc_fast|lorc_hints|lorc_sort|lorc_mat|lorc_dk_filter|fortune_mode|trivia_cats|trivia_levels|wyr_cats|hangman_cat|wordscramble_cat|wordsearch_cat|mahjong_dim|centi_opts|gn_spotify|randomtools_settings|diceroller_table|mysteries_book|gn_console_lib|gn_console_vis|gn_pad_map|casino_pb_[a-z0-9_]+|[a-z0-9]+_sort|[a-z0-9]+_music)$/;
  var PREFS_AT = 'fgh_prefs_at';
  function stampPrefs(){
    var had = LS.getItem(PREFS_AT) != null, rec = lsJSON(PREFS_AT) || {}, now = had ? Date.now() : 1, changed = !had, seen = {}, i, k, v;
    for(i = 0; i < LS.length; i++){
      k = LS.key(i); if(!k || !PREF_RE.test(k)) continue;
      seen[k] = 1; v = LS.getItem(k);
      if(!rec[k] || rec[k].v !== v){ rec[k] = { v: v, at: now }; changed = true; }
    }
    Object.keys(rec).forEach(function(k){ if(!seen[k] && rec[k] && rec[k].v !== null){ rec[k] = { v: null, at: now }; changed = true; } });
    if(changed) try{ LS.setItem(PREFS_AT, JSON.stringify(rec)); }catch(e){}
    return had && changed;
  }
  function scanPrefs(){ stampPrefs(); var r = lsJSON(PREFS_AT); return r && Object.keys(r).length ? r : null; }
  // newest wins per setting; on a tie the account's copy (remote, b) wins
  function mergePrefs(a, b){
    if(!a && !b) return null;
    var out = {};
    [a || {}, b || {}].forEach(function(src){ Object.keys(src).forEach(function(k){ var r = src[k]; if(!r || typeof r !== 'object' || !PREF_RE.test(k)) return; if(!out[k] || (Number(r.at) || 0) >= (Number(out[k].at) || 0)) out[k] = { v: typeof r.v === 'string' ? r.v : null, at: Number(r.at) || 0 }; }); });
    return out;
  }
  function applyPrefs(p){
    var rec = mergePrefs(lsJSON(PREFS_AT), p), theme = LS.getItem('fgh_theme'), acc = LS.getItem('gn_accent');
    Object.keys(rec).forEach(function(k){
      var v = rec[k].v;
      try{ if(v === null) LS.removeItem(k); else if(LS.getItem(k) !== v) LS.setItem(k, v); }catch(e){}
    });
    try{ LS.setItem(PREFS_AT, JSON.stringify(rec)); }catch(e){}
    if(LS.getItem('fgh_theme') !== theme || LS.getItem('gn_accent') !== acc) try{ if(window.Kit && Kit.theme) Kit.theme.set(LS.getItem('fgh_theme') || 'night'); }catch(e){}
  }

  // ── Lorcana decks + bookmarks ─────────────────────────────────────────
  var LORC_KEYS = { decks: 'lorcana_decks_v1', ddel: 'lorcana_decks_del', marks: 'lorcana_marks_v1', mdel: 'lorcana_marks_del', art: 'lorcana_art_v1', fancy: 'lorcana_fancy_v1' };
  function lsJSON(k){ try{ var v = LS.getItem(k); return v == null ? null : JSON.parse(v); }catch(e){ return null; } }
  function scanLorc(){
    var o = {}, any = false;
    Object.keys(LORC_KEYS).forEach(function(f){ var v = lsJSON(LORC_KEYS[f]); if(v != null) any = true; o[f] = v; });
    if(!any) return null;
    return { decks: asArray(o.decks), ddel: o.ddel || {}, marks: o.marks || {}, mdel: o.mdel || {}, art: o.art || {}, fancy: o.fancy || null };
  }
  function maxMap(a, b){
    var out = {};
    [a || {}, b || {}].forEach(function(m){ Object.keys(m).forEach(function(k){ var t = Number(m[k]) || 0; if(!(out[k] >= t)) out[k] = t; }); });
    return out;
  }
  function mergeLorc(a, b){
    if(!a && !b) return null;
    a = a || {}; b = b || {};
    var ddel = maxMap(a.ddel, b.ddel), byId = {};
    asArray(a.decks).concat(asArray(b.decks)).forEach(function(d){
      if(!d || !d.id || !d.cards) return;
      var ex = byId[d.id];
      if(!ex || (d.at || 0) > (ex.at || 0)) byId[d.id] = d;
    });
    var decks = Object.keys(byId).map(function(k){ return byId[k]; })
      .filter(function(d){ return !(ddel[d.id] >= (d.at || 0)); })
      .sort(function(x, y){ return (y.at || 0) - (x.at || 0); });
    var on = maxMap(a.marks, b.marks), off = maxMap(a.mdel, b.mdel), marks = {}, mdel = {};
    Object.keys(on).forEach(function(k){ if(!(off[k] >= on[k])) marks[k] = on[k]; });
    Object.keys(off).forEach(function(k){ if(!marks[k]) mdel[k] = off[k]; });
    // Card art choices {card: [printingId or '' for the standard art, at]} and the special-art setting {on, at}:
    // the latest change wins, card by card
    var art = {};
    [a.art || {}, b.art || {}].forEach(function(m){ Object.keys(m).forEach(function(k){ var v = m[k]; if(!Array.isArray(v)) return; if(!art[k] || (Number(v[1]) || 0) > (Number(art[k][1]) || 0)) art[k] = [String(v[0] || ''), Number(v[1]) || 0]; }); });
    var fa = a.fancy, fb = b.fancy, fancy = fa && fb ? ((fb.at || 0) > (fa.at || 0) ? fb : fa) : (fa || fb || null);
    return { decks: decks, ddel: ddel, marks: marks, mdel: mdel, art: art, fancy: fancy };
  }
  function writeLorc(l){
    if(!l) return;
    Object.keys(LORC_KEYS).forEach(function(f){ try{ LS.setItem(LORC_KEYS[f], JSON.stringify(l[f] || (f === 'decks' ? [] : f === 'fancy' ? null : {}))); }catch(e){} });
  }

  // ── Daily puzzle progress ─────────────────────────────────────────────
  // A daily puzzle played on more than one device (Spelling Bee) keeps today's progress in prog_<game>:
  // {<day>: {w: [words found], d: 1 when finished, r: 1 once recorded in history}}. Devices merge it by day:
  // every word found anywhere, finished or recorded anywhere. Only the latest few days are kept.
  var PROG_RE = /^prog_([a-z0-9]+)$/, PROG_DAYS = 3;
  function scanProg(){
    var o = null;
    for(var i = 0; i < LS.length; i++){ var k = LS.key(i), m = k && PROG_RE.exec(k); if(!m) continue; var v = lsJSON(k); if(v && typeof v === 'object'){ o = o || {}; o[m[1]] = v; } }
    return o;
  }
  function mergeProgGame(a, b){
    var out = {};
    [a || {}, b || {}].forEach(function(src){ Object.keys(src).forEach(function(day){
      var e = src[day]; if(!/^\d+$/.test(day) || !e || typeof e !== 'object') return;
      var o = out[day] || (out[day] = { w: [] });
      asArray(e.w).forEach(function(w){ if(typeof w === 'string' && o.w.indexOf(w) < 0) o.w.push(w); });
      Object.keys(e).forEach(function(f){ if(f !== 'w' && typeof e[f] === 'number' && !(o[f] >= e[f])) o[f] = e[f]; });
    }); });
    var keep = Object.keys(out).sort(function(x, y){ return y - x; }).slice(0, PROG_DAYS), res = {};
    keep.forEach(function(d){ res[d] = out[d]; });
    return res;
  }
  function mergeProg(a, b){
    if(!a && !b) return null;
    var out = {}; a = a || {}; b = b || {};
    Object.keys(a).concat(Object.keys(b)).forEach(function(g){ if(/^[a-z0-9]+$/.test(g) && !out[g]) out[g] = mergeProgGame(a[g], b[g]); });
    return out;
  }
  function writeProg(p){
    if(!p) return;
    var now = scanProg() || {};
    Object.keys(p).forEach(function(g){
      var m = mergeProgGame(p[g], now[g]), str = JSON.stringify(m);
      try{ if(LS.getItem('prog_' + g) !== str) LS.setItem('prog_' + g, str); }catch(e){}
    });
  }

  // ── Everything else follows the PIN too ───────────────────────────────
  // Saved games, puzzles in progress, levels, stats, already-seen lists: every key not synced another way above, not
  // tied to this device (DEVICE_RE, ST_DEVICE) and not a cache lives in the cloud as pins/{pin}/st/{key}
  // {v: the stored text (null once removed), at: when it last changed, ts: server time}. The newest change wins, key
  // by key (the cloud refuses an older one). This device keeps fgh_st {at: {key: when changed or taken}, sig: {key:
  // hash of that value}, sent: {key: at uploaded}, ts: newest server time read, last: last pull, done: 1 once synced}.
  // Keys this device already had before any of this count as oldest; where two devices both had one, each keeps its
  // own until either changes it. A game page whose own keys arrive newer from another device reloads to carry on.
  var ST = 'fgh_st', ST_MAX = 300000, ST_PULL = 'fgh_st_pull_at', ST_BATCH = 40;
  var ST_SKIP = /^(hi_|gh_|prog_|fgh_|firebase|lorcana_(decks|marks)_|lorcana_(art|fancy)_v1$|casino_bank$|rklists$|fav_games|my_name$|gn_hidden_names$)/;
  // on this device only: online seats, table codes and device ids, sign-ins, caches, emulator settings, one-time markers
  var ST_DEVICE = /^(online_.*|spotify_.*|tn_.*|.*_dev|.*_online|.*_net[a-z]*(_.*)?|lorc_lktag|lorc_newrel|console_local|lorcana_(cards|story).*|lorcana_slips|lorc_(art|fancy)|slots_thumbs.*|gn_console_(idx|house)|gn_con_ram|gn_offline.*|pinball_qauto|peggle_hi_mig|centi_2d|.*_cache(_.*)?)$/;
  // each game file's saved-game keys (the home screen's Keep playing deletes these; sync uses them to tell which device
  // played a game last: stTie)
  var ST_SAVES = {"2048":["2048_state"],"asteroids":["asteroids_state"],"baccarat":["baccarat_state"],"backgammon":["backgammon_state"],"boardwalk":["boardwalk_state"],"battleship":["battleship_state"],"bingo":["bingo_state"],"blackjack":["blackjack_state"],"boggle":["boggle_state"],"breakout":["breakout_state"],"checkers":["checkers_state"],"chess":["chess_state"],"chinesecheckers":["chinesecheckers_state"],"codebreaker":["codebreaker_state"],"connectfour":["c4_state"],"conversation":["conversation_state"],"craps":["cr_state"],"cribbage":["cribbage_state"],"crossword":["crossword_state"],"cubehopper":["cubehopper_state"],"dealornodeal":["dond_state"],"dice-roller":["diceroller_state"],"dotsboxes":["dotsboxes_state"],"euchre-ai":["euchre_state"],"farkle":["farkle_state"],"fivecrownss-ai":["fivecrowns_state"],"flip7-ai":["flip7_state"],"freecell":["freecell_state"],"gin-rummy-ai":["gin_state"],"hangman":["hangman_state"],"hearts-ai":["hearts_state"],"horserace":["horserace_state"],"hotdogstand":["hotdogstand_state"],"oregon":["oregon_state"],"drugwars":["drugwars_state"],"jokerrun":["jokerrun_state"],"lorcana":["lorcana_state"],"lrc":["lrc_state"],"madlibs":["madlibs_state"],"mahjong":["mahjong_state"],"mahjong4":["mj4_state"],"mancala":["mancala_state"],"marbles":["marbles_state"],"mathpuzzles":["mathpuzzles_state"],"memorymatch":["memorymatch_state"],"minesweeper":["minesweeper_state"],"minigolf":["mg_state"],"othello":["othello_state"],"lines-of-action":["loa_state"],"xiangqi":["xiangqi_state"],"shogi":["shogi_state"],"abalone":["abalone_state"],"twixt":["twixt_state"],"blokus":["blokus_state"],"entropy":["entropy_state"],"kamisado":["kamisado_state"],"pacru":["pacru_state"],"boku":["boku_state"],"pacman":["pacman_state"],"paddleball":["paddleball_state"],"paigow":["paigow_state"],"peggle":["peggle_state"],"phase10-ai":["phase10_state"],"plinko":["plinko_state"],"poker":["poker_vp","poker_he_cash","poker_he_tourn","poker_om_cash","poker_om_tourn","poker_circ","poker_circ_om","poker_circ_mx","poker_last"],"pokersquares":["pokersquares_state"],"pyramid":["pyramid_state"],"riddlestories":["riddlestories_state"],"rook-ai":["rook_state"],"roulette":["rl_state"],"scorecard":["scorecard_state"],"shellgame":["shellgame_state"],"slidepuzzle":["slidepuzzle_state"],"slots":["slots_state"],"snake":["snake_state"],"solitaire":["solitaire_state"],"spades-ai":["spades_state"],"spellingbee":["spellingbee_state"],"sudoku":["sdk_state","sudoku_state"],"tetris":["tetris_state"],"threecardpoker":["threecardpoker_state"],"tictactoe":["tictactoe_state"],"trivia":["trivia_state"],"wheeloffortune":["wof_state"],"wizard-ai":["wizard_state"],"wordle":["wordle_state"],"wordscramble":["wordscramble_state"],"wordsearch":["wordsearch_state"],"wouldyourather":["wyr_state"],"yahtzee":["yahtzee_state"],"yahtzee-score":["yahtzee_score"],"hearts":["pad_ht"],"flip7":["pad_f7"],"rook":["pad_rk"],"spades":["pad_sp"],"euchre":["pad_eu"],"five-crowns":["pad_fc"],"gin-rummy":["pad_rm"],"phase10":["pad_p10"],"wizard":["pad_wz","wizard_pad_bids"],"carmen":["carmen_case"],"ciphers":["ciphers_state"],"donkeykong":["dk_state"],"go":["go_state"],"invaders":["invaders_state"],"galaga":["galaga_state"],"goblindefenders":["goblin_run"],"junglehunt":["junglehunt_state"],"logicgrid":["logicgrid_state"],"lorcana-play":["lorcana_play_state"],"marblesolitaire":["marblesolitaire_state"],"mazes":["mazes_state"],"mysteries":["mysteries_state"],"pressyourluck":["pyl_state"],"riddles":["riddles_state"],"sandlot":["sandlot_state"],"waxpack":["waxpack_state"],"scrabble":["scrabble_state"],"truthlies":["truthlies_state"],"continuo":["continuo_state"]};
  var ST_NORELOAD = /^(gn_resume|arcade_tickets|couch_seen_.+|gn_name_counts|frequent_players|gn_hiscores_sel|gn_guests|gn_kept_.+|gn_keptd_.+|gn_snap_.+)$/;   // (gn_kept_, gn_keptd_: games put by for later; gn_snap_: Keep playing's picture of a game, which a page never reloads for)
  function stKey(k){ return !!k && k.length <= 120 && /^[A-Za-z0-9_]+$/.test(k) && !ST_SKIP.test(k) && !PREF_RE.test(k) && !DEVICE_RE.test(k) && !ST_DEVICE.test(k); }
  function stLoad(){
    var o = lsJSON(ST) || {}; o.at = o.at || {}; o.sig = o.sig || {}; o.sent = o.sent || {}; o.ts = Number(o.ts) || 0;
    if(o.v !== 2){ o.v = 2; o.ts = 0; }   // once: read everything again, to settle saves both devices had before syncing (stTie)
    return o;
  }
  // Keep playing (gn_resume) merges game by game: the newest entry for each game wins, and one taken off the list
  // ({ts, x: 1}) stays off. Gone entries are forgotten after 30 days.
  function resumeObj(str){ try{ var m = JSON.parse(str || '{}'); return m && typeof m === 'object' ? m : {}; }catch(e){ return {}; } }
  function mergeResume(a, b){
    var A = resumeObj(a), B = resumeObj(b), out = {}, old = Date.now() - 30 * 864e5;
    Object.keys(A).concat(Object.keys(B)).forEach(function(id){
      if(out[id]) return;
      var x = A[id], y = B[id], e = !x ? y : !y ? x : ((Number(y.ts) || 0) > (Number(x.ts) || 0) ? y : x);
      if(e && typeof e === 'object' && !(e.x && (Number(e.ts) || 0) < old)) out[id] = e;
    });
    var o2 = {}; Object.keys(out).sort().forEach(function(k){ o2[k] = out[k]; });
    return JSON.stringify(o2);
  }
  // Arcade tickets (arcade_tickets, kit.js "Arcade tickets") merge device by device: each device writes only its own
  // part {a: when it last changed, p, l}, so the newer copy of each part wins and tickets earned on two devices at once
  // both count.
  function mergeTickets(a, b){
    var A = resumeObj(a), B = resumeObj(b), da = A.d || {}, db = B.d || {}, d = {};
    Object.keys(da).concat(Object.keys(db)).forEach(function(k){
      if(d[k]) return;
      var x = da[k], y = db[k];
      d[k] = !x ? y : !y ? x : ((Number(y.a) || 0) > (Number(x.a) || 0) ? y : x);
    });
    var d2 = {}; Object.keys(d).sort().forEach(function(k){ if(d[k] && typeof d[k] === 'object') d2[k] = d[k]; });
    return JSON.stringify({ d: d2 });
  }
  // Prompts a TV party game has shown (couch_seen_<game> {day: 'id id …'}, games/couch/couch.js): both devices' days put
  // together, each prompt under the last day it was shown. Days more than 400 ago are forgotten.
  function mergeSeen(a, b){
    var last = {}, old = Date.now() / 864e5 - 400, out = {};
    [resumeObj(a), resumeObj(b)].forEach(function(o){ Object.keys(o).forEach(function(d){ if(+d > old) String(o[d]).split(' ').forEach(function(x){ if(x && !(last[x] >= +d)) last[x] = +d; }); }); });
    Object.keys(last).sort().forEach(function(x){ var d = last[x]; out[d] = (out[d] ? out[d] + ' ' : '') + x; });
    var o2 = {}; Object.keys(out).sort().forEach(function(d){ o2[d] = out[d]; });
    return JSON.stringify(o2);
  }
  // Saves both devices already had before they synced (both counted oldest): the device that played that game more
  // recently (by Keep playing) wins it. {key: 'r' (take the cloud's) | 'l' (send this device's)}
  function stTie(localStr, remoteStr){
    var L = resumeObj(localStr), R = resumeObj(remoteStr), out = {};
    Object.keys(R).forEach(function(id){
      var l = L[id], r = R[id]; if(!r || r.x) return;
      var lt = l && !l.x ? Number(l.ts) || 0 : 0, rt = Number(r.ts) || 0, file = r.file || (l && l.file) || id;
      (ST_SAVES[file] || []).concat(r.keys || [], (l && l.keys) || []).forEach(function(k){ out[k] = rt > lt ? 'r' : 'l'; });
    });
    Object.keys(L).forEach(function(id){
      var l = L[id]; if(!l || l.x || R[id]) return;
      (ST_SAVES[l.file || id] || []).concat(l.keys || []).forEach(function(k){ if(!out[k]) out[k] = 'l'; });
    });
    return out;
  }
  function stSave(o){ try{ LS.setItem(ST, JSON.stringify(o)); }catch(e){} }
  function strHash(str){
    var h1 = 0x811c9dc5, h2 = 0x2b2b2b2b;
    for(var i = 0; i < str.length; i++){ var ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 16777619); h2 = Math.imul(h2 ^ ch, 2246822519); }
    return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) + str.length.toString(36);
  }
  // What changed on this device since the last look. Only a change made once this page has synced and you've touched
  // it counts as new play; a game re-saving what it loaded (or tidying it) stays on this device and isn't sent.
  var _stPaged = false, _stInput = false, _stKeys = {}, _stFrozen = {}, _stDirty = {}, _stScans = 0;
  // full: look at every saved key. Otherwise only the keys games wrote since the last look (a game in play saves
  // often; going over everything the site holds after each pause made taps lag the longer it ran); every tenth
  // look is a full one anyway, for anything written some other way
  function stStamp(o, full){
    var first = !o.done, live = !first && _stPaged && _stInput, now = Date.now(), seen = {}, i, k, v, h;
    function mark(k){ var at = Number(o.at[k]) || 0; o.at[k] = first ? Math.max(1, at) : live ? Math.max(now, at + 1) : (at || 1); }
    if(!full && !first && _stScans++ % 10){
      var dk = Object.keys(_stDirty); _stDirty = {};
      dk.forEach(function(k){
        if(!stKey(k)) return;
        v = LS.getItem(k); h = v == null ? '-' : v.length > ST_MAX ? 'big' : strHash(v);
        if(o.sig[k] !== h && !(v == null && o.sig[k] == null)){ o.sig[k] = h; mark(k); }
      });
      return;
    }
    _stDirty = {};
    for(i = 0; i < LS.length; i++){
      k = LS.key(i); if(!stKey(k)) continue;
      v = LS.getItem(k); if(v == null) continue;
      seen[k] = 1; h = v.length > ST_MAX ? 'big' : strHash(v);
      if(o.sig[k] !== h){ o.sig[k] = h; mark(k); }
    }
    Object.keys(o.sig).forEach(function(k){ if(!seen[k] && o.sig[k] !== '-' && stKey(k)){ o.sig[k] = '-'; mark(k); } });
  }
  // Saved games travel as plain web requests (Firestore's REST API), never through the Firebase connection the rest
  // of sync uses: one slow or oversized save can't hold up anything else, and each request gives up after a while.
  function stBase(){
    var emu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && LS.getItem('fgh_emu');
    return (emu ? 'http://localhost:8080/v1/' : 'https://firestore.googleapis.com/v1/') + 'projects/' + firebaseConfig.projectId + '/databases/(default)/documents';
  }
  function stDocName(k, path){ return 'projects/' + firebaseConfig.projectId + '/databases/(default)/documents/' + (path || acctPath()) + '/st/' + k; }
  function stFetch(url, body, ms){
    var b = JSON.stringify(body);   // (a small save finishes even if the page is closed mid-way: keepalive)
    return authHeaders().then(function(h){
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, to = ctl ? setTimeout(function(){ ctl.abort(); }, ms || 20000) : 0;
      return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'key=' + firebaseConfig.apiKey, { method: 'POST', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: b, keepalive: b.length < 60000, signal: ctl ? ctl.signal : undefined })
        .then(function(r){ clearTimeout(to); return r; }, function(e){ clearTimeout(to); throw e; });
    });
  }
  // path: whose saved games (pins/1234 or users/<uid>; this account's by default). ordered: oldest change first
  function stQuery(since, path, ordered){
    var q = { structuredQuery: { from: [{ collectionId: 'st' }], where: { fieldFilter: { field: { fieldPath: 'ts' }, op: 'GREATER_THAN', value: { timestampValue: new Date(since || 0).toISOString() } } }, limit: 1000 } };
    if(ordered) q.structuredQuery.orderBy = [{ field: { fieldPath: 'ts' }, direction: 'ASCENDING' }];
    return stFetch(stBase() + '/' + (path || acctPath()) + ':runQuery', q, 25000).then(function(r){
      if(!r.ok) throw new Error('saved games read refused (' + r.status + ')');
      return r.json();
    }).then(function(rows){
      return (rows || []).filter(function(x){ return x && x.document; }).map(function(x){
        var f = x.document.fields || {}, ts = f.ts && f.ts.timestampValue ? Date.parse(f.ts.timestampValue) : 0;
        return { id: x.document.name.split('/').pop(), v: f.v && 'stringValue' in f.v ? f.v.stringValue : null, at: fromRest(f.at) || 0, ts: ts };
      });
    });
  }
  // one saved game up: 'ok', 'older' (the cloud has a newer copy) or an error
  function stWrite(k, v, at, path){
    return { update: { name: stDocName(k, path), fields: { v: v == null ? { nullValue: null } : { stringValue: v }, at: { integerValue: String(Math.round(at)) } } },
      updateTransforms: [{ fieldPath: 'ts', setToServerValue: 'REQUEST_TIME' }] };
  }
  function stPut(k, v, at){
    return stFetch(stBase() + ':commit', { writes: [stWrite(k, v, at)] }, 20000).then(function(r){
      if(r.ok) return 'ok';
      if(r.status === 403) return 'older';
      throw new Error('saved game ' + k + ' refused (' + r.status + ')');
    });
  }
  // every saved game an account holds, a thousand at a time
  function stAll(path){
    var all = [];
    function page(since){
      return stQuery(since, path, true).then(function(rows){
        all = all.concat(rows);
        var last = rows.length ? rows[rows.length - 1].ts : 0;
        return rows.length >= 1000 && last > since ? page(last) : all;
      });
    }
    return page(0);
  }
  // several writes in one request: true when the cloud took them all (it takes all or none)
  function stCommit(writes){
    return stFetch(stBase() + ':commit', { writes: writes }, 60000).then(function(r){ if(r.ok) return true; if(r.status === 403) return false; throw new Error('saved games refused (' + r.status + ')'); });
  }
  // an account's saved games copied to another account as they are (each keeps its own time)
  function stCopy(from, to){
    return stAll(from).then(function(rows){
      var groups = [], cur = [], size = 0, n = 0;
      rows.forEach(function(r){ var w = (r.v || '').length + 300; if(cur.length && (cur.length >= 100 || size + w > 3000000)){ groups.push(cur); cur = []; size = 0; } cur.push(r); size += w; });
      if(cur.length) groups.push(cur);
      return groups.reduce(function(chain, g){
        return chain.then(function(){
          return stCommit(g.map(function(r){ return stWrite(r.id, r.v, r.at, to); })).then(function(ok){
            if(ok){ n += g.length; return; }
            // one of them is older than what the other account has: the rest one by one
            return g.reduce(function(c2, r){ return c2.then(function(){ return stCommit([stWrite(r.id, r.v, r.at, to)]).then(function(ok1){ if(ok1) n++; }); }); }, Promise.resolve());
          });
        });
      }, Promise.resolve()).then(function(){ dlog('sync', 'Saved games copied: ' + n + ' of ' + rows.length); return n; });
    });
  }
  // an account's saved games removed from the cloud (a PIN given up)
  function stWipe(path){
    return stAll(path).then(function(rows){
      var names = rows.map(function(r){ return stDocName(r.id, path); }), groups = [];
      for(var i = 0; i < names.length; i += 200) groups.push(names.slice(i, i + 200));
      return groups.reduce(function(chain, g){ return chain.then(function(){ return stCommit(g.map(function(nm){ return { delete: nm }; })); }); }, Promise.resolve()).then(function(){ return rows.length; });
    });
  }
  // newer copies from the cloud into this device; the keys that changed here
  function stPull(o){
    if(!isPin()) return Promise.resolve([]);
    var started = Date.now();
    return stQuery(o.ts).then(function(rows){
      var took = [], game = /\/games\//.test(location.pathname), docs = [], tie = {};
      docs = rows.slice();
      docs.sort(function(a, b){ return (b.id === 'gn_resume') - (a.id === 'gn_resume'); });   // Keep playing first: it settles ties
      docs.forEach(function(d){
        var k = d.id, at = Number(d.at) || 0, v = typeof d.v === 'string' ? d.v : null;
        var ts = d.ts || 0; if(ts > o.ts) o.ts = ts;
        if(!stKey(k)) return;
        var mine = Number(o.at[k]) || 0, cur = LS.getItem(k);
        var seenK = k.indexOf('couch_seen_') === 0;
        if((k === 'arcade_tickets' || seenK) && v !== null && cur !== null){
          var mt = seenK ? mergeSeen(cur, v) : mergeTickets(cur, v);
          if(mt !== cur){ try{ LS.setItem(k, mt); took.push(k); }catch(e){ return; } }
          o.sig[k] = strHash(mt);
          if(mt === v){ o.at[k] = Math.max(at, mine); o.sent[k] = Math.max(Number(o.sent[k]) || 0, at); }
          else o.at[k] = Math.max(at, mine) + 1;   // the merged parts go back up
          return;
        }
        if(k === 'gn_resume' && v !== null && cur !== null){
          tie = stTie(cur, v);
          var m = mergeResume(cur, v);
          if(m !== cur){ try{ LS.setItem(k, m); took.push(k); }catch(e){ return; } }
          o.sig[k] = strHash(m);
          if(m === v){ o.at[k] = Math.max(at, mine); o.sent[k] = Math.max(Number(o.sent[k]) || 0, at); }
          else o.at[k] = Math.max(at, mine) + 1;   // the merged list goes back up
          return;
        }
        if(at === mine && at <= 1 && cur != null && v !== cur && tie[k]){
          if(tie[k] === 'l'){ o.at[k] = 2; return; }   // this device played it last: its save goes up and wins
          at = 2;   // the other device played it last: take its save
        }
        if(at < mine || (at === mine && (mine > 1 || cur != null))){ if(at === mine) o.sent[k] = Math.max(Number(o.sent[k]) || 0, at); return; }
        if(v === null ? cur !== null : cur !== v){
          // this page shows that game: hold its own saves from here on (it reloads with the newer copy)
          if(game && _stKeys[k] && !ST_NORELOAD.test(k)) _stFrozen[k] = 1;
          try{ if(v === null) LS.removeItem(k); else LS.setItem(k, v); }catch(e){ return; }
          took.push(k);
        }
        o.at[k] = at; o.sig[k] = v === null ? '-' : strHash(v); o.sent[k] = at;
      });
      o.last = started;
      if(took.length){ console.log('[sync] took ' + took.length + ' saved game' + (took.length === 1 ? '' : 's') + ' and progress from the cloud: ' + took.slice(0, 12).join(', ')); dlog('sync', 'Saved games in from the cloud: ' + took.slice(0, 20).join(', ') + (took.length > 20 ? ' and ' + (took.length - 20) + ' more' : '')); }
      return took;
    });
  }
  // this device's newer changes up to the cloud, one key at a time (the cloud turns down any older than its own), three
  // requests at once and at most ST_BATCH a round (a first upload of everything spreads over a few page opens)
  function stPush(o){
    if(!isPin()) return Promise.resolve(0);
    var keys = Object.keys(o.at).filter(function(k){ return stKey(k) && (Number(o.at[k]) || 0) > (Number(o.sent[k]) || 0); });
    keys.sort(function(a, b){ return (Number(o.at[b]) || 0) - (Number(o.at[a]) || 0); });   // newest first
    var todo = keys.slice(0, ST_BATCH), n = 0, fails = 0, sent = [];
    function next(){
      var k = todo.shift(); if(!k || fails >= 3) return Promise.resolve();
      var v = LS.getItem(k), at = Number(o.at[k]) || 0;
      if(v != null && (v.length > ST_MAX || (v.length > 100000 && new Blob([v]).size > ST_MAX))){ o.sent[k] = at; return next(); }   // too big to sync: stays on this device
      return stPut(k, v, at).then(function(res){ o.sent[k] = Math.max(Number(o.sent[k]) || 0, at); if(res === 'ok'){ n++; sent.push(k); } }, function(err){
        fails++; console.warn('[sync] could not save ' + k, (err && err.message) || err);
      }).then(next);
    }
    return Promise.all([next(), next(), next()]).then(function(){
      if(n){ console.log('[sync] saved ' + n + ' game state' + (n === 1 ? '' : 's') + ' to the cloud'); dlog('sync', 'Saved games out to the cloud: ' + sent.slice(0, 20).join(', ') + (sent.length > 20 ? ' and ' + (sent.length - 20) + ' more' : '') + (keys.length > todo.length + n ? ' (' + (keys.length - ST_BATCH) + ' more next time)' : '')); }
      if(fails) dlog('warn', 'Saved games: ' + fails + ' upload' + (fails === 1 ? '' : 's') + ' failed; trying again later');
      return n;
    });
  }
  // one at a time: look for changes, (pull,) push; then a game page whose own keys came in newer reloads
  var _stChain = Promise.resolve(), _stT = 0;
  function stSync(pull){
    if(!isPin()) return Promise.resolve([]);
    _stChain = _stChain.then(function(){
      if(!isPin()) return [];
      var o = stLoad(), took = [];
      stStamp(o, pull);
      return Promise.resolve()
        .then(function(){ return pull ? stPull(o) : []; })
        .then(function(t){ took = t || []; stStamp(o, pull || took.length > 0); return stPush(o); })
        .then(function(){
          if(pull){ o.done = 1; ssSet(ST_PULL, String(Date.now())); }
          stSave(o); _stPaged = true;
          if(took.length){
            try{ document.dispatchEvent(new CustomEvent('fghsync:updated', { detail: { keys: took } })); }catch(e){}
            if(took.some(function(k){ return _stFrozen[k]; })){ ssSet('fgh_st_back', '1'); location.reload(); }
          }
          return took;
        })
        .catch(function(err){ _stPaged = true; stSave(o); console.warn('[sync] saved games sync failed', err && (err.code || err.message)); return []; });
    });
    return _stChain;
  }
  // a game saved something: send it a few seconds after things settle (and straight away when the app is put away)
  function stSoon(){ if(!isPin() || !_stPaged) return; clearTimeout(_stT); _stT = setTimeout(function(){ stSync(false); }, 3000); }
  (function stWatch(){
    var P = Storage.prototype, g = P.getItem, st = P.setItem, rm = P.removeItem, ls = window.localStorage;
    P.getItem = function(k){ if(this === ls && stKey(k)) _stKeys[k] = 1; return g.apply(this, arguments); };
    P.setItem = function(k, v){
      if(this === ls && _stFrozen[k]) return;
      if(this === ls) roomy(ls, st, rm, Storage.prototype.key, g, k, v); else st.apply(this, arguments);
      if(this === ls && stKey(k)){ _stKeys[k] = 1; _stDirty[k] = 1; stSoon(); }
    };
    P.removeItem = function(k){
      if(this === ls && _stFrozen[k]) return;
      rm.apply(this, arguments);
      if(this === ls && stKey(k)){ _stKeys[k] = 1; _stDirty[k] = 1; stSoon(); }
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(function(t){ document.addEventListener(t, function(){ _stInput = true; }, { capture: true, passive: true }); });
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'hidden' && isPin() && _stPaged){ clearTimeout(_stT); stSync(false); } });
    window.addEventListener('pagehide', function(){ if(isPin() && _stPaged){ clearTimeout(_stT); stSync(false); } });
  })();
  function stPulledRecently(){ return Date.now() - (Number(ssGet(ST_PULL)) || 0) < RECENT_MS; }

  // ── Merge strategies ──────────────────────────────────────────────────
  function asArray(v){
    if(Array.isArray(v)) return v;
    if(v == null) return [];
    // Firestore can return array-like objects {0:..., 1:...} — recover those
    if(typeof v === 'object'){
      var keys = Object.keys(v);
      if(keys.length && keys.every(function(k){ return /^\d+$/.test(k); })){
        return keys.sort(function(a,b){return +a-+b;}).map(function(k){ return v[k]; });
      }
    }
    return [];
  }

  // High-score rows come in two shapes: [name, score, date] (older games,
  // Poker Squares) and {name, score, date} (arcade-hi.js). Keep both.
  function hiName(r){ return Array.isArray(r) ? r[0] : r.name; }
  function hiScore(r){ return Number(Array.isArray(r) ? r[1] : r.score) || 0; }
  function hiDate(r){ return Array.isArray(r) ? r[2] : r.date; }
  // Boards where lower is better (times, moves): listed in HI_BOARDS in games.js
  function hiIsLow(key){ try{ return typeof hiLow === 'function' && hiLow(key); }catch(e){ return false; } }
  // Boards started again after their score reader was fixed: rows filed before (no rv, or an older one) are dropped
  // everywhere, on every device and in the cloud (games/console-hi.js rev). console_ssf2: SSF2 read the wrong bytes
  // and filed mid-game until 2026-11-01; console_junglehunt: the low byte was read as the high one (scores of 10,000
  // and up wrong, in the console and in games/junglehunt.html, which files to the same board); console_ducktales: only
  // the land money was read, not the total; console_ikari: the high score was read, not player 1's;
  // console_superpunchout: one fight's points were read, not the circuit's total.
  // 2026-11-02: every console board started again (Tim), once all the readers were checked.
  var HI_RESET = { console_smb: 1, console_smb3: 1, console_ducktales: 3, console_ikari: 3, console_megaman: 1, console_punchout: 1, console_contra: 1, console_smw: 1, console_ssf2: 3, console_superpunchout: 3, console_wolf3d: 1, console_superbomberman: 1, console_superbomberman2: 1, console_sonic: 1, console_sonic2: 1, console_castleofillusion: 1, console_pitfall: 1, console_junglehunt: 3, console_poleposition: 1 };
  function hiKeep(key, row){ var v = HI_RESET[key]; if(!v) return true; return !!row && !Array.isArray(row) && typeof row === 'object' && (Number(row.rv) || 0) >= v; }
  function mergeHi(a, b, key){
    var all = asArray(a).concat(asArray(b)).filter(function(row){ return hiKeep(key, row); });
    var seen = {}, low = hiIsLow(key);
    // a row whose initials were changed (was: 'CAM' or 'CAM,CJB') replaces the copy still under the old ones
    all.forEach(function(row){
      if(!row || Array.isArray(row) || typeof row !== 'object' || !row.was) return;
      String(row.was).split(',').forEach(function(w){ w = w.trim(); if(w) seen[w + '|' + hiScore(row) + '|' + (hiDate(row) || '')] = 1; });
    });
    all = all.filter(function(row){
      if(Array.isArray(row)){ if(row.length < 2 || row[1] == null) return false; }
      else if(!row || typeof row !== 'object' || row.score == null) return false;
      var k = (hiName(row)||'')+'|'+hiScore(row)+'|'+(hiDate(row)||'');
      if(seen[k]) return false; seen[k] = 1; return true;
    });
    all.sort(function(x,y){ return low ? hiScore(x) - hiScore(y) : hiScore(y) - hiScore(x); });
    return all.slice(0, 50);   // top 50 per board
  }

  function mergeGh(a, b){
    var all = asArray(a).concat(asArray(b));
    var seen = {}, out = [];
    // the same game on both sides: the copy edited last (_ed) wins, otherwise this device's
    all.forEach(function(row){
      if(!row || typeof row !== 'object') return;
      // hist.js uses _date; legacy rows may use finishedAt/date/ts
      var t = row._date || row.finishedAt || row.date || row.ts || JSON.stringify(row).slice(0,80);
      if(seen[t] != null){ if((row._ed || 0) > (out[seen[t]]._ed || 0)) out[seen[t]] = row; return; }
      seen[t] = out.length; out.push(row);
    });
    all = out;
    all.sort(function(x,y){
      var tx = x._date || x.finishedAt || x.date || x.ts || 0;
      var ty = y._date || y.finishedAt || y.date || y.ts || 0;
      return (ty > tx ? 1 : ty < tx ? -1 : 0);
    });
    return all.slice(0, 300);
  }

  // Roster edits: per name, the newest change (hide or show) wins
  function mergePlayers(a, b){
    var out = {}, any = false;
    [a || {}, b || {}].forEach(function(m){
      if(!m || typeof m !== 'object') return;
      Object.keys(m).forEach(function(k){ var r = m[k]; if(!r || typeof r !== 'object' || !r.n) return; if(!out[k] || (Number(r.t) || 0) > (Number(out[k].t) || 0)){ out[k] = { n: String(r.n), t: Number(r.t) || 0, h: r.h ? 1 : 0 }; any = true; } });
    });
    return any ? out : null;
  }
  // Apply roster edits on this device: hidden names stay hidden, added names show in Frequent players
  function applyPlayers(pl){
    if(!pl) return;
    try{ LS.setItem('fgh_players_at', JSON.stringify(pl)); }catch(e){}
    var hid = lsJSON('gn_hidden_names'); if(!Array.isArray(hid)) hid = [];
    var fp = lsJSON('frequent_players'); if(!Array.isArray(fp)) fp = [];
    Object.keys(pl).forEach(function(k){
      var r = pl[k];
      hid = hid.filter(function(x){ return String(x).toLowerCase() !== k; });
      if(r.h){ hid.push(r.n); fp = fp.filter(function(x){ return String(x).toLowerCase() !== k; }); }
      else if(!fp.some(function(x){ return String(x).toLowerCase() === k; })) fp.push(r.n);
    });
    try{ LS.setItem('gn_hidden_names', JSON.stringify(hid)); LS.setItem('frequent_players', JSON.stringify(fp)); }catch(e){}
  }

  function mergeSnapshots(local, remote){
    var out = { hi: {}, gh: {}, rklists: null, favs: null, favsAt: null };
    var keys = {};
    Object.keys(local.hi||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(remote.hi||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(keys).forEach(function(k){ out.hi[k] = mergeHi(local.hi&&local.hi[k], remote.hi&&remote.hi[k], k); });
    keys = {};
    Object.keys(local.gh||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(remote.gh||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(keys).forEach(function(k){ out.gh[k] = mergeGh(local.gh&&local.gh[k], remote.gh&&remote.gh[k]); });
    out.rklists = mergeRkLists(local.rklists, remote.rklists);
    out.lorc = mergeLorc(local.lorc, remote.lorc);
    out.avatars = mergeAvatars(local.avatars, remote.avatars);
    out.ghDel = mergeDel(local.ghDel, remote.ghDel);
    out.links = mergeLinks(local.links, remote.links);
    out.players = mergePlayers(local.players, remote.players);
    out.prefs = mergePrefs(local.prefs, remote.prefs);
    out.prog = mergeProg(local.prog, remote.prog);
    if(out.ghDel) Object.keys(out.gh).forEach(function(k){ out.gh[k] = out.gh[k].filter(function(r){ return !out.ghDel[ghId(k, r)]; }); });
    // Favorites: newest favsAt timestamp wins the whole list. This lets
    // deletions propagate — unfavoriting bumps the local timestamp, and on
    // next sync that version supersedes any stale cloud copy. Prior behavior
    // was a union which meant "once favorited, can't unfavorite via sync".
    var localFavs  = asArray(local.favs);
    var remoteFavs = asArray(remote.favs);
    var lAt = local.favsAt  || 0;
    var rAt = remote.favsAt || 0;
    if(lAt || rAt){
      if(lAt >= rAt){ out.favs = localFavs;  out.favsAt = lAt; }
      else          { out.favs = remoteFavs; out.favsAt = rAt; }
    } else if(localFavs.length || remoteFavs.length){
      // No timestamps on either side — legacy data from before this fix.
      // Fall back to union one time (so nobody loses favorites on upgrade).
      // The next write to either side will stamp a timestamp and switch to
      // timestamp-based merging from then on.
      var seen = {};
      var union = [];
      localFavs.concat(remoteFavs).forEach(function(h){
        if(typeof h !== 'string' || seen[h]) return;
        seen[h] = 1; union.push(h);
      });
      out.favs = union;
    }
    return out;
  }

  // Ranker lists are a flat collection: each list has its own id and
  // _modifiedAt timestamp. Merge by id, keeping the newer version of each.
  function mergeRkLists(a, b){
    if(!a && !b) return null;
    var byId = {};
    asArray(a && a.lists).forEach(function(l){ if(l && l.id) byId[l.id] = l; });
    asArray(b && b.lists).forEach(function(l){
      if(!l || !l.id) return;
      var ex = byId[l.id];
      if(!ex || (l._modifiedAt||0) > (ex._modifiedAt||0)){ byId[l.id] = l; }
    });
    var lists = Object.keys(byId).map(function(k){ return byId[k]; });
    return { lists: lists };
  }

  function ghId(key, r){ return (r && r._id) || (key + ':' + ((r && (r._date || r.finishedAt || r.date || r.ts)) || '')); }
  function mergeDel(a, b){
    if(!a && !b) return null;
    var out = {};
    [a || {}, b || {}].forEach(function(src){ Object.keys(src).forEach(function(k){ out[k] = Math.max(out[k] || 0, Number(src[k]) || 0); }); });
    return out;
  }
  // Links: your own profile and each linked person go by their own timestamps (an unlink is a dated tombstone)
  var LINK_KEYS = ['name', 'code', 'them', 'at', 'hs', 'bf', 'hsAt', 'off', 'gone'];
  function mergeLinks(a, b){
    if(!a && !b) return null;
    a = a || {}; b = b || {};
    var own = (a.own && b.own) ? ((a.own.at || 0) >= (b.own.at || 0) ? a.own : b.own) : (a.own || b.own || null);
    var others = {};
    // the newer wins; at the same moment a link beats an unlink (an unlink always gets its own, later time, so a tie
    // is an old 'off' left behind on a link, which older versions could leave in the cloud)
    [a.others || {}, b.others || {}].forEach(function(src){ Object.keys(src).forEach(function(k){ var r = src[k], o = others[k]; if(r && (!o || (r.at || 0) > (o.at || 0) || ((r.at || 0) === (o.at || 0) && o.off && !r.off && r.code))) others[k] = r; }); });
    var ini = (a.ini && b.ini) ? ((a.ini.at || 0) >= (b.ini.at || 0) ? a.ini : b.ini) : (a.ini || b.ini || null);
    var out = { own: own, others: others }; if(ini) out.ini = ini;
    return out;
  }
  // Avatars: each person's newest version wins (their whole record: current choice and photos)
  function mergeAvatars(a, b){
    if(!a && !b) return null;
    var out = {};
    [a || {}, b || {}].forEach(function(src){
      Object.keys(src).forEach(function(k){ var r = src[k]; if(!r || typeof r !== 'object') return; if(!out[k] || (r.at || 0) > (out[k].at || 0)) out[k] = r; });
    });
    return out;
  }
  function writeSnapshotToLocal(snap){
    Object.keys(snap.hi||{}).forEach(function(k){
      try{ LS.setItem('hi_'+k, JSON.stringify(snap.hi[k])); }catch(e){}
    });
    Object.keys(snap.gh||{}).forEach(function(k){
      try{ LS.setItem('gh_'+k, JSON.stringify(snap.gh[k])); }catch(e){}
    });
    if(snap.bank !== null && snap.bank !== undefined){
      try{ LS.setItem('casino_bank', String(snap.bank)); }catch(e){}
    }
    if(snap.rklists){
      try{ LS.setItem('rklists', JSON.stringify(snap.rklists)); }catch(e){}
    }
    if(snap.favs && Array.isArray(snap.favs)){
      try{ LS.setItem('fav_games', JSON.stringify(snap.favs)); }catch(e){}
    }
    if(snap.favsAt){
      try{ LS.setItem('fav_games_updated_at', String(snap.favsAt)); }catch(e){}
    }
    // Merge again with what's on the device right now, so a deck or bookmark
    // changed while the cloud was being read isn't overwritten
    if(snap.lorc) writeLorc(mergeLorc(snap.lorc, scanLorc()));
    if(snap.ghDel){
      var gd = mergeDel(snap.ghDel, lsJSON('fgh_gh_del'));
      try{ LS.setItem('fgh_gh_del', JSON.stringify(gd)); }catch(e){}
      // drop deleted records from every game's history on this device
      for(var gi = 0; gi < LS.length; gi++){
        var gk = LS.key(gi); if(!gk || gk.indexOf('gh_') !== 0) continue;
        var gl = lsJSON(gk); if(!Array.isArray(gl)) continue;
        var gkey = gk.slice(3), kept = gl.filter(function(r){ return !gd[ghId(gkey, r)]; });
        if(kept.length !== gl.length) try{ LS.setItem(gk, JSON.stringify(kept)); }catch(e){}
      }
    }
    if(snap.links){
      try{ LS.setItem('fgh_links', JSON.stringify(mergeLinks(snap.links, lsJSON('fgh_links')))); }catch(e){}
    }
    if(snap.players) applyPlayers(mergePlayers(snap.players, lsJSON('fgh_players_at')));
    if(snap.prefs) applyPrefs(snap.prefs);
    if(snap.prog) writeProg(snap.prog);
    if(snap.avatars){
      var av = mergeAvatars(snap.avatars, lsJSON('fgh_avatars'));
      try{ LS.setItem('fgh_avatars', JSON.stringify(av)); }catch(e){}
      try{ window.dispatchEvent(new StorageEvent('storage', { key: 'fgh_avatars' })); }catch(e){}
    }
  }

  // ── Firestore sanitization ────────────────────────────────────────────────
  // Firestore:
  //   1. Does not support arrays-within-arrays (must convert inner arrays to objects)
  //   2. Rejects `undefined` values outright (replace with null or drop)
  //   3. Rejects NaN, Infinity (replace with null)
  //   4. Rejects functions / symbols (drop)
  // This recursive sanitizer handles all of the above.
  function sanitizeForFirestore(val) {
    if (val === undefined) return null;
    if (typeof val === 'number' && !isFinite(val)) return null;
    if (typeof val === 'function' || typeof val === 'symbol') return null;
    if (Array.isArray(val)) {
      return val.map(function(item) {
        if (Array.isArray(item)) {
          var obj = {};
          item.forEach(function(v, i) { obj['i'+i] = sanitizeForFirestore(v); });
          return obj;
        }
        return sanitizeForFirestore(item);
      });
    }
    if (val !== null && typeof val === 'object') {
      var out = {};
      Object.keys(val).forEach(function(k) {
        var v = sanitizeForFirestore(val[k]);
        // Skip undefined keys entirely rather than writing null —
        // Firestore tolerates both, but omitting keeps docs lean.
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    return val;
  }

  // ── Firestore hi serialization (no nested arrays) ─────────────────────────
  function hiToFirestore(hiMap){
    var out = {};
    Object.keys(hiMap).forEach(function(game){
      out[game] = (hiMap[game]||[]).map(function(row){
        return Array.isArray(row) ? {n:row[0], s:row[1], d:row[2]} : row;
      });
    });
    return out;
  }
  function hiFromFirestore(hiMap){
    var out = {};
    Object.keys(hiMap||{}).forEach(function(game){
      out[game] = asArray(hiMap[game]).map(function(row){
        // {name, score, date} rows (arcade-hi.js) are saved as they are; only [name, score, date] rows were packed
        if(Array.isArray(row) || !row || typeof row !== 'object') return row;
        return ('s' in row || 'n' in row) ? [row.n, row.s, row.d] : row;
      });
    });
    return out;
  }

  // ── Firestore IO ──────────────────────────────────────────────────────
  function cloudRef(){
    if(!isPin() || !_fb) return null;
    return _fb.db.doc(acctPath());
  }

  // Reading your account: one plain web request first. The Firebase library reads through a live connection that on
  // iPhone Safari sometimes stalls until its 30-second timeout (sign-in took half a minute); a plain request doesn't.
  // Anything wrong with it (offline, a refusal, 12 seconds without an answer) falls back to the library's read.
  function fromRest(v){
    if(!v || typeof v !== 'object') return null;
    if('stringValue' in v) return v.stringValue;
    if('integerValue' in v) return Number(v.integerValue);
    if('doubleValue' in v) return Number(v.doubleValue);
    if('booleanValue' in v) return !!v.booleanValue;
    if('nullValue' in v) return null;
    if('timestampValue' in v) return v.timestampValue;
    if('mapValue' in v){ var o = {}, f = (v.mapValue && v.mapValue.fields) || {}; Object.keys(f).forEach(function(k){ o[k] = fromRest(f[k]); }); return o; }
    if('arrayValue' in v) return ((v.arrayValue && v.arrayValue.values) || []).map(fromRest);
    return null;
  }
  function restGetAcct(path){
    return authHeaders().then(function(h){ return restGetDoc(path, h); });
  }
  function restGetDoc(path, h, only){
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, to = ctl ? setTimeout(function(){ ctl.abort(); }, 12000) : 0;
    var url = 'https://firestore.googleapis.com/v1/projects/' + firebaseConfig.projectId + '/databases/(default)/documents/' + path + '?key=' + firebaseConfig.apiKey + (only ? '&mask.fieldPaths=' + only : '');
    return fetch(url, { cache: 'no-store', headers: h || {}, signal: ctl ? ctl.signal : undefined }).then(function(r){
      if(r.status === 404) return { exists: false, data: function(){ return null; } };
      if(!r.ok) throw new Error('read refused (' + r.status + ')');
      return r.json().then(function(j){ var d = fromRest({ mapValue: { fields: j.fields || {} } }); return { exists: true, up: j.updateTime || null, data: function(){ return d; } }; });
    }).then(function(x){ clearTimeout(to); return x; }, function(e){ clearTimeout(to); throw e; });
  }
  // A query as one plain web request (see restGetPin): [{ id, data }]. Used where waiting on the live connection
  // would be slow, like friends' open tables on the home screen.
  function restQuery(col, field, values, limit){
    var url = 'https://firestore.googleapis.com/v1/projects/' + firebaseConfig.projectId + '/databases/(default)/documents:runQuery?key=' + firebaseConfig.apiKey;
    var body = { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: field }, op: 'IN', value: { arrayValue: { values: values.map(function(v){ return { stringValue: String(v) }; }) } } } }, limit: limit || 20 } };
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, to = ctl ? setTimeout(function(){ ctl.abort(); }, 8000) : 0;
    return fetch(url, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined }).then(function(r){
      if(!r.ok) throw new Error('query refused (' + r.status + ')');
      return r.json();
    }).then(function(rows){
      clearTimeout(to);
      return (rows || []).filter(function(x){ return x && x.document; }).map(function(x){ return { id: x.document.name.split('/').pop(), data: fromRest({ mapValue: { fields: x.document.fields || {} } }) }; });
    }, function(e){ clearTimeout(to); throw e; });
  }
  // Several conditions at once ([field, 'EQUAL' | 'IN' | 'ARRAY_CONTAINS', value]) and, with fields, only those parts of each
  // document (a table's saved game can be big, and a phone on a weak signal waits for every byte): [{ id, data }]. Rejects
  // with .status when the cloud refused it, without one when nothing came back.
  function restFind(col, where, limit, fields){
    var fs = where.map(function(w){ return { fieldFilter: { field: { fieldPath: w[0] }, op: w[1], value: Array.isArray(w[2]) ? { arrayValue: { values: w[2].map(function(v){ return { stringValue: String(v) }; }) } } : { stringValue: String(w[2]) } } }; });
    var q = { from: [{ collectionId: col }], where: fs.length > 1 ? { compositeFilter: { op: 'AND', filters: fs } } : fs[0], limit: limit || 20 };
    if(fields) q.select = { fields: fields.map(function(f){ return { fieldPath: f }; }) };
    return stFetch(stBase() + ':runQuery', { structuredQuery: q }, 8000).then(function(r){
      if(!r.ok) throw Object.assign(new Error('query refused (' + r.status + ')'), { status: r.status });
      return r.json();
    }).then(function(rows){ return (rows || []).filter(function(x){ return x && x.document; }).map(function(x){ return { id: x.document.name.split('/').pop(), data: fromRest({ mapValue: { fields: x.document.fields || {} } }) }; }); });
  }
  // When the account's cloud copy last changed, without downloading it. SEEN_KEY keeps the time of the copy this device last
  // took in: the same time again means there is nothing to fetch.
  var SEEN_KEY = 'fgh_sync_seen';
  function sawCloud(remote){ try{ if(remote && remote.up) LS.setItem(SEEN_KEY, JSON.stringify({ pin: acctKey(), t: remote.up })); else LS.removeItem(SEEN_KEY); }catch(e){} }
  function cloudSame(){
    var s = lsJSON(SEEN_KEY); if(!s || s.pin !== acctKey() || !s.t || dirtySinceLastPush() || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && LS.getItem('fgh_emu'))) return Promise.resolve(false);
    return authHeaders().then(function(h){ return restGetDoc(acctPath(), h, 'updatedAt'); }).then(function(x){ return !!x.up && x.up === s.t; });
  }
  function getPinDoc(ref){
    var emu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && LS.getItem('fgh_emu');
    if(emu) return ref.get();
    return restGetAcct(acctPath()).catch(function(e){
      dlog('warn', 'Quick read failed (' + ((e && e.name === 'AbortError') ? 'no answer in 12 s' : (e && e.message) || e) + '); reading through Firebase instead');
      return ref.get();
    });
  }

  function pullCloud(){
    var ref = cloudRef(); if(!ref) return Promise.resolve({hi:{}, gh:{}, label:null, bank:null, rklists:null, favs:null, favsAt:null, lorc:null, avatars:null, ghDel:null, links:null, isNew:false});
    return getPinDoc(ref).then(function(doc){
      if(!doc.exists){
        console.log('[sync] pull: cloud doc empty (first sync)');
        return {hi:{}, gh:{}, label:null, bank:null, rklists:null, favs:null, favsAt:null, lorc:null, avatars:null, ghDel:null, links:null, isNew:true};
      }
      var d = doc.data() || {};
      var result = { hi: hiFromFirestore(d.hi||{}), gh: d.gh||{}, label: d.label||null, labelAt: d.labelAt||null, bank: typeof d.bank === 'number' && isFinite(d.bank) ? d.bank : null, rklists: d.rklists||null, favs: d.favs||null, favsAt: d.favsAt||null, lorc: d.lorcana||null, avatars: d.avatars||null, ghDel: d.ghDel||null, links: d.links||null, players: d.players||null, prefs: d.prefs||null, prog: d.prog||null, pc: d.pc||null, isNew:false, moved: !!d.moved, kid: d.kid === true, to: d.to || null, movedAt: tsMs(d.updatedAt), reborn: tsMs(d.reborn), up: doc.up || null };
      console.log('[sync] pull', {
        rklists_count: result.rklists && result.rklists.lists ? asArray(result.rklists.lists).length : 0,
        favs_count: Array.isArray(result.favs) ? result.favs.length : 'absent',
        favsAt: result.favsAt,
        hi_keys: Object.keys(result.hi||{}).length,
        gh_keys: Object.keys(result.gh||{}).length
      });
      return result;
    });
  }

  var _pushTimer = null;
  var _pushPending = false;
  function schedulePush(){
    if(!isPin()) return;
    _pushPending = true;
    if(_pushTimer) return;
    _pushTimer = setTimeout(function(){
      _pushTimer = null;
      if(!_pushPending) return;
      _pushPending = false;
      if(typeof navigator !== 'undefined' && navigator.onLine === false){
        setStatus('offline');
        return;
      }
      setStatus('syncing');
      var R = runStart('Saving changes');
      timed(R, 'cloud code', ensureFirebase).then(function(){ return timed(R, 'upload', function(){ return pushNow(); }); })
        .then(function(r){ if(r !== 'same') runDone(R); setStatus('synced'); })
        .catch(function(err){
          runDone(R, err);
          console.warn('[sync] push failed', err);
          setStatus('error', { error: (err && err.message) || String(err) });
        });
    }, 1500);
  }

  // The cloud keeps one document per PIN (1 MB at most). If it grows near that, the oldest games lose their
  // detail view (dt) in the cloud copy first; every device keeps the full detail it already has.
  function fitDoc(doc){
    try{
      var LIMIT = 850000, size = JSON.stringify(doc).length;
      if(size <= LIMIT || !doc.gh) return;
      var all = [];
      Object.keys(doc.gh).forEach(function(k){ (doc.gh[k] || []).forEach(function(e){ if(e && e.dt) all.push(e); }); });
      all.sort(function(a, b){ return (a._date || 0) - (b._date || 0); });
      for(var i = 0; i < all.length && size > LIMIT; i++){ size -= JSON.stringify(all[i].dt).length + 6; delete all[i].dt; }
      console.warn('[sync] cloud copy near its size limit: left out the detail of ' + i + ' older games');
    }catch(e){}
  }
  // ── Fewer round trips (battery and data) ─────────────────────────────
  // A full sync downloads the whole account and uploads it back. Pages opened within a minute of the last
  // full sync in this app session skip it unless something was saved since (fgh_sync_w > fgh_sync_p).
  // Uploads are skipped when they would be identical to this device's last upload for this PIN.
  var RECENT_MS = 60000, SIG_KEY = 'fgh_sync_sig', W_KEY = 'fgh_sync_w', P_KEY = 'fgh_sync_p', PULL_KEY = 'fgh_sync_pull_at';
  var SS = (function(){ try{ return window.sessionStorage; }catch(e){ return null; } })();
  function ssGet(k){ try{ return SS ? SS.getItem(k) : null; }catch(e){ return null; } }
  function ssSet(k, v){ try{ if(SS) SS.setItem(k, v); }catch(e){} }
  function markWrite(){ try{ LS.setItem(W_KEY, String(Date.now())); }catch(e){} }
  function dirtySinceLastPush(){ return (Number(LS.getItem(W_KEY)) || 0) > (Number(LS.getItem(P_KEY)) || 0); }
  function pulledRecently(){ return Date.now() - (Number(ssGet(PULL_KEY)) || 0) < RECENT_MS; }
  function stableStr(v){
    if(v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
    if(Array.isArray(v)) return '[' + v.map(stableStr).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function(k){ return v[k] !== undefined; }).map(function(k){ return JSON.stringify(k) + ':' + stableStr(v[k]); }).join(',') + '}';
  }
  function docSig(doc){
    var c = {}; Object.keys(doc).forEach(function(k){ if(k !== 'updatedAt') c[k] = doc[k]; });
    var str = acctKey() + '|' + stableStr(c), h1 = 0x811c9dc5, h2 = 0x2b2b2b2b;
    for(var i = 0; i < str.length; i++){ var ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 16777619); h2 = Math.imul(h2 ^ ch, 2246822519); }
    return (h1 >>> 0).toString(36) + '.' + (h2 >>> 0).toString(36) + '.' + str.length;
  }

  // The account's cloud copy in parts: each game's history and scores on their own, every other field whole
  var PARTS_KEY = 'fgh_sync_parts';
  function docParts(doc){
    var o = {};
    Object.keys(doc).forEach(function(f){
      if(f === 'updatedAt') return;
      if((f === 'gh' || f === 'hi') && doc[f] && typeof doc[f] === 'object') Object.keys(doc[f]).forEach(function(k){ o[f + '.' + k] = doc[f][k]; });
      else o[f] = doc[f];
    });
    return o;
  }
  function partSig(n, v){
    var str = n + '|' + stableStr(v), h1 = 0x811c9dc5, h2 = 0x2b2b2b2b;
    for(var i = 0; i < str.length; i++){ var ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 16777619); h2 = Math.imul(h2 ^ ch, 2246822519); }
    return (h1 >>> 0).toString(36) + '.' + (h2 >>> 0).toString(36) + '.' + str.length;
  }
  // what this device last saved, part by part (for this PIN only; none yet means the next save sends everything)
  function partSigs(){ var r = lsJSON(PARTS_KEY); return r && r.pin === acctKey() && r.s ? r.s : null; }
  // ── A finished game's details travel on their own ───────────────────
  // The account's cloud copy is one document, and Firestore holds 1 MB at most in one (fitDoc, above, used to leave out
  // the oldest games' details once it came near). Each game's detail view (a history row's dt) is its own document,
  // pins/{pin}/gd/{id} {k: the game's history key, i: the row's id (ghId), d: the detail as text, ts: server time},
  // sent before the main document, and the main document carries the row without it once the cloud has it. A device
  // missing a row's detail takes it from gd (gdPull: only what arrived since its last look). This device keeps fgh_gd
  // {acct, sent: {doc id: hash of the detail sent or taken}, ts: newest server time read, pend: {doc id: first seen}
  // (a detail whose row hasn't come yet)}.
  var GD = 'fgh_gd', GD_MAX = 300000, _gdChain = Promise.resolve();
  function gdLoad(){
    var o = lsJSON(GD); if(!o || typeof o !== 'object' || o.acct !== acctKey()) o = { acct: acctKey(), sent: {}, ts: 0, pend: {} };
    o.sent = o.sent || {}; o.pend = o.pend || {}; o.ts = Number(o.ts) || 0; return o;
  }
  function gdSave(o){ try{ LS.setItem(GD, JSON.stringify(o)); }catch(e){} }
  function gdDoc(key, r){ return String(key).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 60) + '_' + strHash(ghId(key, r)); }
  function gdCol(){ var p = acctPath(); return p && _fb && _fb.db ? _fb.db.doc(p).collection('gd') : null; }
  function gdRun(fn){ var p = _gdChain.then(fn); _gdChain = p.catch(function(){}); return p; }
  // this device's details the cloud doesn't have yet, 200 a write
  function gdPush(gh){
    var col = gdCol(); if(!col) return Promise.resolve(0);
    var o = gdLoad(), todo = [], n = 0, FV = firebase.firestore.FieldValue;
    Object.keys(gh || {}).forEach(function(key){ (Array.isArray(gh[key]) ? gh[key] : []).forEach(function(r){
      if(!r || typeof r !== 'object' || r.dt == null) return;
      var d = JSON.stringify(r.dt); if(!d || d.length > GD_MAX) return;
      var id = gdDoc(key, r), h = strHash(d);
      if(o.sent[id] !== h) todo.push({ id: id, k: key, i: ghId(key, r), d: d, h: h });
    }); });
    function round(){
      var part = todo.splice(0, 200); if(!part.length) return Promise.resolve();
      var b = _fb.db.batch();
      part.forEach(function(t){ b.set(col.doc(t.id), { k: t.k, i: t.i, d: t.d, ts: FV.serverTimestamp() }); });
      return b.commit().then(function(){ part.forEach(function(t){ o.sent[t.id] = t.h; delete o.pend[t.id]; }); n += part.length; gdSave(o); return round(); });
    }
    return round().then(function(){ if(n){ console.log('[sync] sent ' + n + ' game detail' + (n === 1 ? '' : 's')); dlog('sync', 'Game details out to the cloud: ' + n); } return n; });
  }
  // rows whose detail the cloud has: the main document goes up without it
  function gdStrip(gh){
    var o = gdLoad();
    Object.keys(gh || {}).forEach(function(key){ (Array.isArray(gh[key]) ? gh[key] : []).forEach(function(r){
      if(r && typeof r === 'object' && r.dt != null && o.sent[gdDoc(key, r)] === strHash(JSON.stringify(r.dt))) delete r.dt;
    }); });
  }
  // details that arrived since the last look, into the rows that lack them
  function gdPull(){
    if(!gdCol()) return Promise.resolve(0);
    return gdRun(function(){
      var col = gdCol(); if(!col) return 0;
      var o = gdLoad(), TS = firebase.firestore.Timestamp;
      if(!o.ts){   // first look: only a device with rows missing their detail needs everything the cloud has
        var missing = false;
        for(var i = 0; i < LS.length && !missing; i++){
          var k = LS.key(i); if(!k || k.indexOf('gh_') !== 0) continue;
          var rows = lsJSON(k); if(Array.isArray(rows)) missing = rows.some(function(r){ return r && typeof r === 'object' && r.dt == null; });
        }
        if(!missing){ o.ts = Date.now() - 864e5; gdSave(o); return 0; }
      }
      var q = o.ts ? col.where('ts', '>=', TS.fromMillis(o.ts)) : col;
      var pend = Object.keys(o.pend).slice(0, 30);
      return Promise.all([q.get(), Promise.all(pend.map(function(id){ return col.doc(id).get().then(function(d){ return d.exists ? d : null; }, function(){ return null; }); }))]).then(function(res){
        var docs = res[0].docs.concat(res[1].filter(Boolean)), byK = {}, filled = 0, old = Date.now() - 7 * 864e5;
        docs.forEach(function(d){
          var x = d.data() || {}; if(!x.k || !x.i || typeof x.d !== 'string') return;
          var t = x.ts && x.ts.toMillis ? x.ts.toMillis() : 0; if(t > o.ts) o.ts = t;
          (byK[x.k] || (byK[x.k] = [])).push({ id: d.id, i: x.i, d: x.d });
        });
        Object.keys(byK).forEach(function(key){
          var rows = lsJSON('gh_' + key), at = {}, changed = false;
          if(Array.isArray(rows)) rows.forEach(function(r){ if(r && typeof r === 'object') at[ghId(key, r)] = r; });
          byK[key].forEach(function(x){
            var r = at[x.i];
            if(!r){ if(!o.pend[x.id]) o.pend[x.id] = Date.now(); return; }
            delete o.pend[x.id];
            if(r.dt == null){ try{ r.dt = JSON.parse(x.d); changed = true; filled++; o.sent[x.id] = strHash(x.d); }catch(e){} }
            else if(JSON.stringify(r.dt) === x.d) o.sent[x.id] = strHash(x.d);
          });
          if(changed) try{ LS.setItem('gh_' + key, JSON.stringify(rows)); }catch(e){}
        });
        Object.keys(o.pend).forEach(function(id){ if(o.pend[id] < old) delete o.pend[id]; });
        gdSave(o);
        if(filled){
          console.log('[sync] took ' + filled + ' game detail' + (filled === 1 ? '' : 's') + ' from the cloud');
          dlog('sync', 'Game details in from the cloud: ' + filled);
          try{ document.dispatchEvent(new CustomEvent('fghsync:updated', { detail: { keys: Object.keys(byK).map(function(k){ return 'gh_' + k; }) } })); }catch(e){}
        }
        return filled;
      });
    }).catch(function(err){ console.warn('[sync] game details: could not read', err && (err.code || err.message)); return 0; });
  }
  function pushNow(opts){
    opts = opts || {};
    if(!cloudRef()) return Promise.resolve();
    var pushAt = Date.now(), snap = scanLocal();
    return gdRun(function(){ return gdPush(snap.gh); })
      .catch(function(err){ console.warn('[sync] game details: could not send', err && (err.code || err.message)); })
      .then(function(){ gdStrip(snap.gh); return pushMain(opts, snap, pushAt); });
  }
  function pushMain(opts, snap, pushAt){
    var ref = cloudRef(); if(!ref) return Promise.resolve();
    var doc = {
      hi: sanitizeForFirestore(hiToFirestore(snap.hi || {})),
      gh: sanitizeForFirestore(snap.gh || {}),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    var lbl = label();
    if(lbl){ doc.label = lbl; var lat = Number(LS.getItem('fgh_label_at')) || 0; if(lat) doc.labelAt = lat; }
    if(snap.bank !== null && snap.bank !== undefined) doc.bank = snap.bank;
    // Include rklists when local has it (even empty {lists:[]} to propagate
    // "user deleted all lists"). Omit only when local never had it at all —
    // with merge:true that preserves the cloud version from other devices.
    if(snap.rklists) doc.rklists = sanitizeForFirestore(snap.rklists);
    // Same logic for favs — always include defined arrays (even empty) so
    // unfavoriting everything propagates across devices. Also include
    // favsAt timestamp so the merge layer can resolve cross-device conflicts
    // and let deletions win over stale remote copies.
    if(Array.isArray(snap.favs)){
      doc.favs = sanitizeForFirestore(snap.favs);
      doc.favsAt = snap.favsAt || Date.now();
    }
    // Lorcana decks + bookmarks: only when this device has any (merge:true keeps the cloud copy otherwise)
    if(snap.lorc) doc.lorcana = sanitizeForFirestore(snap.lorc);
    if(snap.avatars) doc.avatars = sanitizeForFirestore(snap.avatars);
    if(snap.ghDel) doc.ghDel = sanitizeForFirestore(snap.ghDel);
    if(snap.links) doc.links = sanitizeForFirestore(snap.links);
    if(snap.players) doc.players = sanitizeForFirestore(snap.players);
    if(snap.prefs) doc.prefs = sanitizeForFirestore(snap.prefs);
    if(snap.prog) doc.prog = sanitizeForFirestore(snap.prog);
    console.log('[sync] push', {
      rklists_count: snap.rklists && snap.rklists.lists ? (Array.isArray(snap.rklists.lists) ? snap.rklists.lists.length : Object.keys(snap.rklists.lists).length) : 0,
      favs_count: Array.isArray(snap.favs) ? snap.favs.length : 'absent',
      hi_keys: Object.keys(snap.hi||{}).length,
      gh_keys: Object.keys(snap.gh||{}).length
    });
    fitDoc(doc);
    var sig = docSig(doc);
    if(!opts.force && sig === LS.getItem(SIG_KEY)){
      console.log('[sync] push skipped: nothing changed since this device last saved');
      try{ LS.setItem(P_KEY, String(pushAt)); }catch(e){}
      return Promise.resolve('same');
    }
    // Only the parts that changed since this device's last save go up (one game's history, one game's scores, the
    // favourites...): the cloud keeps the rest as it is (merge:true merges maps field by field). Uploading the whole
    // account every time took seconds on a phone once the history had grown.
    var parts = docParts(doc), sent = partSigs(), now = {}, full = opts.force || !sent;
    Object.keys(parts).forEach(function(n){ now[n] = partSig(n, parts[n]); });
    if(!full){
      var up = { updatedAt: doc.updatedAt }, nUp = 0;
      Object.keys(parts).forEach(function(n){
        if(sent[n] === now[n]) return;
        nUp++;
        var dot = n.indexOf('.');
        if(dot < 0) up[n] = doc[n];
        else { var f = n.slice(0, dot), k = n.slice(dot + 1); (up[f] || (up[f] = {}))[k] = doc[f][k]; }
      });
      if(!nUp){ try{ LS.setItem(SIG_KEY, sig); LS.setItem(P_KEY, String(pushAt)); }catch(e){} return Promise.resolve('same'); }
      console.log('[sync] push: ' + nUp + ' changed part' + (nUp === 1 ? '' : 's') + ' of ' + Object.keys(parts).length);
      doc = up;
    }
    function saved(r){ try{ LS.setItem(SIG_KEY, sig); LS.setItem(P_KEY, String(pushAt)); LS.setItem(PARTS_KEY, JSON.stringify({ pin: acctKey(), s: now })); }catch(e){} return r; }
    // merge:true means fields not in `doc` are preserved on the cloud side.
    // This prevents the race where device A has empty local for some field
    // and pushes before device B's newly-saved data lands — merge:false
    // would wipe the cloud field entirely.
    // Each linked person's entry goes up as a whole: the save merges into the cloud copy field by field, so a field
    // this device no longer has (an unlink's 'off' after linking again, a 'gone' that cleared) is removed outright
    // instead of lingering and turning the link back off on every device that loads from the cloud
    if(doc.links && doc.links.others) Object.keys(doc.links.others).forEach(function(k){
      var r = doc.links.others[k]; if(!r || typeof r !== 'object') return;
      LINK_KEYS.forEach(function(f){ if(!(f in r)) r[f] = firebase.firestore.FieldValue.delete(); });
    });
    return ref.set(doc, { merge: true }).catch(function(err){
      // Rules that don't allow `prefs` yet: save everything else
      if((doc.prefs || doc.prog) && err && err.code === 'permission-denied'){ console.warn('[sync] cloud refused prefs/prog; saving the rest'); delete doc.prefs; delete doc.prog; return ref.set(doc, { merge: true }); }
      throw err;
    }).catch(function(err){
      // Rules that don't allow `lorcana` yet would refuse the whole save:
      // save everything else instead of losing it
      if((doc.avatars || doc.ghDel || doc.links || doc.labelAt || doc.players) && err && err.code === 'permission-denied'){
        console.warn('[sync] cloud refused avatars/ghDel/links/labelAt/players fields; saving the rest');
        delete doc.avatars; delete doc.ghDel; delete doc.links; delete doc.labelAt; delete doc.players;
        return ref.set(doc, { merge: true }).catch(function(err2){
          if(doc.lorcana && err2 && err2.code === 'permission-denied'){ delete doc.lorcana; return ref.set(doc, { merge: true }); }
          throw err2;
        });
      }
      if(doc.lorcana && err && err.code === 'permission-denied'){
        console.warn('[sync] cloud refused lorcana field; saving the rest');
        delete doc.lorcana;
        return ref.set(doc, { merge: true });
      }
      throw err;
    }).then(saved).catch(function(err){
      if(err && err.code === 'permission-denied'){
        ref.get().then(function(d){ var x = d.exists && d.data(); if(x && x.moved && isPinAcct() && ref.path === 'pins/' + pin()) movedOut(x.to === 'google' ? 'google' : 'pin'); }).catch(function(){});
      }
      // Log detailed error for diagnostics
      console.error('[sync] ref.set failed', err && err.code, err && err.message, err);
      throw err;
    });
  }

  // ── Label ─────────────────────────────────────────────────────────────
  function setLabel(str){
    var trimmed = (str||'').trim();
    if(trimmed) LS.setItem(LABEL_KEY, trimmed);
    else LS.removeItem(LABEL_KEY);
    LS.setItem('fgh_label_at', String(Date.now()));   // the newest name wins on every device
    if(isPin()){ markWrite(); schedulePush(); }
  }

  // A PIN is one person's account: its label is that person's name, the same as "my name" on each device they use.
  // A name typed on this device wins (it's how older family-named PINs become personal); a device without one
  // takes the account's.
  function reconcileName(){
    if(!isPin()) return;
    var ln = (label() || '').trim(), mn = (LS.getItem('my_name') || '').trim(), at = Number(LS.getItem('fgh_label_at')) || 0;
    if(!at){ if(mn && ln !== mn){ setLabel(mn); } else if(!mn && ln){ try{ LS.setItem('my_name', ln); }catch(e){} } return; }
    if(ln && mn !== ln){ try{ LS.setItem('my_name', ln); }catch(e){} }
  }
  // The account's name from the cloud when it's newer than this device's (or this device has none)
  function takeLabel(remote){
    if(!remote.label) return;
    var mine = Number(LS.getItem('fgh_label_at')) || 0, theirs = Number(remote.labelAt) || 0;
    if(!label() || theirs > mine){ LS.setItem(LABEL_KEY, remote.label); if(theirs) LS.setItem('fgh_label_at', String(theirs)); }
  }

  // ── Entry points ──────────────────────────────────────────────────────
  // A brand-new account (or a first visit as a guest) starts with Consoles, the Stock Market and the Sportsbook
  // switched off: they're for people who go looking for them (Home screen, Edit, switches them on). Only a profile
  // that has never set those switches gets this; anyone's existing choices stay as they are.
  var NEW_OFF = { gn_cat_off: ['console'], gn_games_off: ['stocks', 'sportsbook'] };
  function newDefaults(){
    Object.keys(NEW_OFF).forEach(function(k){
      try{ if(LS.getItem(k) == null){ LS.setItem(k, JSON.stringify(NEW_OFF[k])); noteWrite(k); } }catch(e){}
    });
  }
  function continueAsGuest(){
    switchSpace('g');
    // (a guest profile with nothing in it yet: this device's first visit)
    var empty = true;
    for(var i = 0; i < LS.length; i++){ var k = LS.key(i); if(k && !DEVICE_RE.test(k) && k !== MODE_KEY && k !== PIN_KEY && k !== SPACE_KEY && k.indexOf(STASH) !== 0){ empty = false; break; } }
    if(empty) newDefaults();
    LS.setItem(MODE_KEY, 'guest');
    LS.removeItem(PIN_KEY);
    notifyReady();
  }

  function signInWithPin(p){
    if(!PIN_RE.test(p||'')) return Promise.reject(new Error('PIN must be 4 digits'));
    if(weakPin(p)){ var we = new Error('That PIN is too easy to guess. Pick a less common one.'); we.code = 'weak'; return Promise.reject(we); }
    // this PIN's own things only: whatever else is on the device is packed away first
    switchSpace(spaceOf(p));
    LS.setItem(MODE_KEY, 'pin');
    LS.setItem(PIN_KEY, p);
    ssSet(PULL_KEY, '0');
    var R = runStart('Sign-in');
    return timed(R, 'cloud code', ensureFirebase)
      .then(function(){ return timed(R, 'download', pullCloud); })
      .then(function(remote){
        if(remote.moved){
          // given up for a Google sign-in over 30 days ago: the PIN is free, and this is a new account on it
          if(remote.to === 'google' && !remote.kid && remote.movedAt && Date.now() - remote.movedAt > HOLD_MS) return claimPin();
          signOut(); LS.removeItem(STASH + spaceOf(p));
          var me = remote.to === 'google' ? new Error('That PIN’s account moved to Google. Sign in with Google.') : new Error('That PIN was changed. Sign in with the new one.');
          me.code = remote.to === 'google' ? 'google' : 'moved'; throw me;
        }
        // a PIN someone new took after it was given up: what this device kept from before isn't theirs
        if(remote.reborn && LS.getItem(GEN_KEY) !== String(remote.reborn)){ clearLocal(); LS.setItem(GEN_KEY, String(remote.reborn)); }
        return remote;
      })
      .then(function(remote){ return arrive(R, remote); })
      .then(function(result){ notifyReady(); return result; },
            function(err){ if(!R.done) runDone(R, err); if(isPinAcct() && pin() === p) signOut(); throw err; });   // not signed in after all: pack it away again
  }

  // Signed in: the cloud copy merged into this device's. The upload of this device's copy carries on in the background
  // instead of holding the sign-in (a slow first write took sign-in to half a minute); if it doesn't finish before the
  // page changes, the next page's sync sends it (the pull mark is only set once it lands).
  function arrive(R, remote){
    try{ LS.removeItem(MOVED_FLAG); }catch(e){}
    takeLabel(remote); takePc(remote);
    if(remote.bank !== null && remote.bank !== undefined) try{ LS.setItem('casino_bank', String(remote.bank)); }catch(e){}
    var merged = mergeSnapshots(scanLocal(), remote);
    writeSnapshotToLocal(merged); reconcileName();
    if(remote.isNew) newDefaults();   // (a brand-new account; uploaded with everything else just below)
    runDone(R);
    var U = runStart('Upload after sign-in');
    timed(U, 'upload', function(){ return pushNow({ force: true }); }).then(function(){ runDone(U); ssSet(PULL_KEY, String(Date.now())); }, function(err){ runDone(U, err); console.warn('[sync] sign-in upload failed; the next page retries', err); });
    stSync(true);   // saved games and progress
    return { isNew: remote.isNew };
  }

  // ── A PIN given up ────────────────────────────────────────────────────
  // A PIN whose account moved to Google keeps only {moved, to: 'google'} for 30 days, so devices still on it are
  // signed out (and told to sign in with Google). After that anyone can take it: the new account starts with a
  // fresh `reborn` time, and any device whose copy dates from before (fgh_acct_gen, kept per account) is signed out
  // instead of mixing the two accounts.
  var GEN_KEY = 'fgh_acct_gen', HOLD_MS = 30 * 864e5;
  function tsMs(v){
    if(!v) return 0;
    if(typeof v === 'number') return v;
    if(typeof v === 'string') return Date.parse(v) || 0;
    if(typeof v.toMillis === 'function') return v.toMillis();
    if(v.seconds != null) return v.seconds * 1000 + Math.round((v.nanoseconds || 0) / 1e6);
    return 0;
  }
  // false (and this device signed out) when the cloud copy isn't this account's any more
  function stillMine(remote){
    if(remote.moved){ movedOut(remote.to === 'google' ? 'google' : 'pin'); return false; }
    if(remote.reborn && LS.getItem(GEN_KEY) !== String(remote.reborn)){ movedOut('gone'); return false; }
    return true;
  }
  // this account's things off the device (what it held belonged to someone else)
  function clearLocal(){
    var keys = [], i, k;
    for(i = 0; i < LS.length; i++){ k = LS.key(i); if(k && !DEVICE_RE.test(k)) keys.push(k); }
    keys.forEach(function(k){ LS.removeItem(k); });
    _pushPending = false;
  }
  // take a PIN that was given up: a fresh account on it (none of the old one's saved games)
  function claimPin(){
    clearLocal();
    var FV = firebase.firestore.FieldValue, path = acctPath();
    return cloudRef().set({ reborn: FV.serverTimestamp(), updatedAt: FV.serverTimestamp() })
      .then(function(){ return stWipe(path).catch(function(e){ console.warn('[sync] old saved games on the PIN stay', e && e.message); }); })
      .then(pullCloud)
      .then(function(remote){ LS.setItem(GEN_KEY, String(remote.reborn)); dlog('sync', 'Took a PIN that was given up: a new account'); remote.isNew = true; return remote; });
  }

  // Another device changed this account's PIN or moved it to Google (the PIN keeps only a moved mark), or the PIN now
  // belongs to someone new. Sign this device out and send it to the sign-in page, which explains what happened.
  function movedOut(why){
    why = why || 'pin';
    console.warn('[sync] this account is no longer on this PIN (' + why + '); signing out');
    var old = curSpace();
    signOut();
    LS.removeItem(STASH + old);   // nobody signs in with the old PIN again; its games live on in the moved account
    try{ LS.setItem(MOVED_FLAG, why === 'pin' ? '1' : why); }catch(e){}
    setStatus('idle');
    try{ if(!/\/gate\.html$/.test(location.pathname)) location.replace('/gate.html'); }catch(e){}
  }

  // Change this account's PIN: sync, copy everything to the new PIN, then wipe the old PIN and mark it moved
  // (the cloud refuses any more writes to a moved PIN, so stale devices can't refill it).
  function changePin(np){
    var op = pin();
    function fail(msg, code){ var e = new Error(msg); e.code = code; return Promise.reject(e); }
    if(!isPinAcct()) return fail('Sign in with a PIN first.', 'signin');
    if(!PIN_RE.test(np || '')) return fail('A PIN is 4 digits.', 'format');
    if(np === op) return fail('That is already your PIN.', 'same');
    if(weakPin(np)) return fail('That PIN is too easy to guess. Pick a less common one.', 'weak');
    if(typeof navigator !== 'undefined' && navigator.onLine === false) return fail('You are offline. Connect to change your PIN.', 'offline');
    setStatus('syncing');
    var oldRef;
    return ensureFirebase()
      .then(function(){ return _fb.db.collection('pins').doc(np).get(); })
      .then(function(doc){ if(doc.exists) throw Object.assign(new Error('That PIN is taken. Pick another.'), { code: 'taken' }); })
      .then(pullCloud)
      .then(function(remote){
        if(!stillMine(remote)) throw Object.assign(new Error('This PIN was already changed on another device.'), { code: 'moved' });
        takeLabel(remote); takePc(remote);
        writeSnapshotToLocal(mergeSnapshots(scanLocal(), remote)); reconcileName();
        oldRef = cloudRef();
        LS.setItem(PIN_KEY, np); LS.setItem(SPACE_KEY, spaceOf(np));
        try{ LS.removeItem(SIG_KEY); LS.removeItem(PARTS_KEY); }catch(e){}
        return pushNow({ force: true }).catch(function(err){ LS.setItem(PIN_KEY, op); LS.setItem(SPACE_KEY, spaceOf(op)); throw err; });
      })
      .then(function(){
        // Retire the old PIN. If the cloud rules don't allow it yet, the move still stands; the old copy stays.
        // parent controls aren't part of this device's save: carry them over to the new PIN as they are
        var pc = pcLocal();
        return (pc ? cloudRef().set({ pc: pc }, { merge: true }).catch(function(e){ console.warn('[sync] parent controls did not move', e); }) : Promise.resolve())
          .then(function(){ return oldRef.set({ moved: true, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }); }).then(function(){ return true; })
          .catch(function(err){ console.warn('[sync] could not retire the old PIN', err && err.code); return false; });
      })
      .then(function(retired){
        ssSet(PULL_KEY, String(Date.now()));
        setStatus('synced');
        try{ document.dispatchEvent(new CustomEvent('fghsync:updated')); }catch(e){}
        // saved games and progress: all of this device's copy goes up under the new PIN
        var so = stLoad(); so.sent = {}; so.ts = 0; stSave(so); stSync(true);
        return { ok: true, pin: np, retired: retired };
      })
      .catch(function(err){ setStatus(_syncStatus.state === 'syncing' ? 'synced' : _syncStatus.state); throw err; });
  }

  function signOut(){
    switchSpace('g');
    LS.removeItem(MODE_KEY);
    LS.removeItem(PIN_KEY);
    LS.removeItem(UID_KEY);
    LS.removeItem(GMAIL_KEY);
    LS.removeItem(LABEL_KEY);
    ssSet(PULL_KEY, '0');
    _gOk = null;
    try{ if(_fb && _fb.auth && _fb.auth.currentUser) _fb.auth.signOut().catch(function(){}); }catch(e){}
  }

  // ── One device, several accounts ──────────────────────────────────────
  // Each PIN (and guest play) has its own space on the device. Signing out packs everything of that account
  // (scores, history, names, avatars, links, favourites, decks, saved games, settings, look and layout, its
  // online-table identity) into one stash key and empties the device and this session's storage; signing in
  // unpacks only that PIN's own stash before syncing with its cloud copy. So nothing from one PIN is ever merged
  // into another. Only the phone's motion-permission answers and test flags stay with the device.
  var SPACE_KEY = 'fgh_space', STASH = 'fgh_space_';
  var DEVICE_RE = /^(fgh_(mode|pin|pin_moved|uid|gmail|g_intent|emu(_google)?|space(_.*)?|diag_log|sync_last|offline_at|usage_dev)|online_transport|eightball_motion|lorc_tilt(_asked)?|firebase.*)$/;
  function spaceOf(p){ var h = 5381; p = String(p || ''); for(var i = 0; i < p.length; i++) h = ((h << 5) + h + p.charCodeAt(i)) | 0; return 'p' + (h >>> 0).toString(36); }
  function curSpace(){ return LS.getItem(SPACE_KEY) || (isPin() ? spaceOf(acctKey()) : 'g'); }
  function switchSpace(to){
    var from = curSpace();
    if(from === to){ try{ LS.setItem(SPACE_KEY, to); }catch(e){} return; }
    var keys = [], packed = {}, i, k;
    for(i = 0; i < LS.length; i++){ k = LS.key(i); if(k && !DEVICE_RE.test(k)) keys.push(k); }
    keys.forEach(function(k){ packed[k] = LS.getItem(k); });
    keys.forEach(function(k){ LS.removeItem(k); });
    if(keys.length){
      try{ LS.setItem(STASH + from, JSON.stringify(packed)); }
      catch(e){ console.warn('[sync] could not keep ' + from + ' on this device (storage full); its cloud copy is safe', e); }
    }
    var raw = LS.getItem(STASH + to), back = null;
    try{ back = raw ? JSON.parse(raw) : null; }catch(e){}
    LS.removeItem(STASH + to);
    if(back) Object.keys(back).forEach(function(k){ if(!DEVICE_RE.test(k) && typeof back[k] === 'string') try{ LS.setItem(k, back[k]); }catch(e){} });
    try{ LS.setItem(SPACE_KEY, to); }catch(e){}
    // this browser session's leftovers (dice log, open scorecard, map view...) belonged to the last account too
    try{ if(SS) Object.keys(SS).forEach(function(k){ if(k !== 'online_dev_override') SS.removeItem(k); }); }catch(e){}
    _pushPending = false;
  }

  // ── Sync status tracking ──────────────────────────────────────────────
  var _syncStatus = { state: 'idle', lastSync: null, error: null };
  var _statusListeners = [];
  function setStatus(state, extra){
    _syncStatus.state = state;
    if(state === 'synced') _syncStatus.lastSync = Date.now();
    if(extra && extra.error !== undefined) _syncStatus.error = extra.error;
    _statusListeners.forEach(function(fn){ try{ fn(_syncStatus); }catch(e){} });
  }
  function onStatusChange(fn){
    _statusListeners.push(fn);
    try{ fn(_syncStatus); }catch(e){}
  }
  function syncStatus(){ return _syncStatus; }

  // Force a manual sync. Returns a Promise. {soft:true} (coming back to the app): nothing to do when this session
  // synced under a minute ago and nothing was saved since, and the push only goes when the merged data changed.
  function syncNow(opts){
    opts = opts || {};
    if(!isPin()){ setStatus('idle'); return Promise.resolve({ ok:true, reason:'guest' }); }
    if(opts.soft && pulledRecently() && !dirtySinceLastPush()){ if(!stPulledRecently()) stSync(true); return Promise.resolve({ ok:true, reason:'recent' }); }
    if(typeof navigator !== 'undefined' && navigator.onLine === false){
      setStatus('offline');
      return Promise.resolve({ ok:false, reason:'offline' });
    }
    setStatus('syncing');
    var R = runStart(opts.soft ? 'Sync on coming back' : 'Sync now');
    return timed(R, 'cloud code', ensureFirebase)
      .then(function(){ return timed(R, 'download', pullCloud); })
      .then(function(remote){
        if(!stillMine(remote)) throw Object.assign(new Error('PIN moved'), { code: 'moved' });
        takeLabel(remote); takePc(remote);
        if(remote.bank !== null && remote.bank !== undefined) try{ LS.setItem('casino_bank', String(remote.bank)); }catch(e){}
        var local  = scanLocal();
        var merged = mergeSnapshots(local, remote);
        writeSnapshotToLocal(merged); sawCloud(remote); reconcileName();
        return timed(R, 'upload', function(){ return pushNow({ force: !opts.soft }); }).then(function(r){ ssSet(PULL_KEY, String(Date.now())); return stSync(true).then(function(){ return r; }); });
      })
      .then(function(){
        runDone(R);
        setStatus('synced');
        try{ document.dispatchEvent(new CustomEvent('fghsync:updated')); }catch(e){}
        linkPoll(!opts.soft);
        gdPull();
        return { ok: true };
      })
      .catch(function(err){
        runDone(R, err);
        console.warn('[sync] syncNow failed', err);
        setStatus('error', { error: (err && err.message) || String(err) });
        return { ok: false, error: err };
      });
  }

  // A page pulled down (Kit.pull): is there anything new for this account? The saves and scores, the saved games and what
  // linked players sent are asked for side by side, and it resolves, {ok}, as soon as they are on this device. Nobody waits
  // for an upload (Tim, 2026-12-31: "It took 10 seconds to refresh": syncNow here sent the whole account back up first, one
  // step after another): what this device has to send goes up afterwards, only the parts that changed. The account itself
  // comes down only when the cloud's copy has changed since this device last took it in.
  var _freshP = null;
  function freshNow(){
    if(_freshP) return _freshP;
    if(!isPin()) return Promise.resolve({ ok: true, reason: 'guest' });
    if(typeof navigator !== 'undefined' && navigator.onLine === false){ setStatus('offline'); return Promise.resolve({ ok: false, reason: 'offline' }); }
    setStatus('syncing');
    var R = runStart('Pulled down'), took = false;
    var acct = timed(R, 'check', function(){ return cloudSame().catch(function(){ return false; }); }).then(function(same){
      if(same) return;
      return timed(R, 'cloud code', ensureFirebase).then(function(){ return timed(R, 'download', pullCloud); }).then(function(remote){
        if(!stillMine(remote)) throw Object.assign(new Error('PIN moved'), { code: 'moved' });
        takeLabel(remote); takePc(remote);
        if(remote.bank !== null && remote.bank !== undefined) try{ LS.setItem('casino_bank', String(remote.bank)); }catch(e){}
        writeSnapshotToLocal(mergeSnapshots(scanLocal(), remote)); sawCloud(remote); reconcileName(); took = true;
        try{ document.dispatchEvent(new CustomEvent('fghsync:updated')); }catch(e){}
      });
    });
    var all = Promise.all([acct, stSync(true), linkPoll(true)]);
    acct.then(function(){ return took ? timed(R, 'upload', function(){ return pushNow(); }) : null; }).then(function(){
      runDone(R); ssSet(PULL_KEY, String(Date.now())); setStatus('synced'); gdPull();
      if(took && linksGet().own && LS.getItem('fgh_link_pub') !== pubSig()) linkPublish();
    }, function(err){ runDone(R, err); console.warn('[sync] pulled down', err); setStatus('error', { error: (err && err.message) || String(err) }); });
    return _freshP = all.then(function(){ _freshP = null; return { ok: true }; }, function(err){ _freshP = null; return { ok: false, error: err }; });
  }

  function noteWrite(key){
    if(DEMO || (/\/games\//.test(location.pathname) && /[?&]defaults=1(&|$)/.test(location.search))) return;
    if(!key) return;
    if(key.indexOf('hi_') !== 0 && key.indexOf('gh_') !== 0 && key.indexOf('lorcana_decks') !== 0 && key.indexOf('lorcana_marks') !== 0 && key.indexOf('lorcana_art') !== 0 && key.indexOf('lorcana_fancy') !== 0 && key !== 'fgh_avatars' && key !== 'fgh_players_at' && key !== 'fgh_gh_del' && key !== 'fgh_links' && key !== 'casino_bank' && key !== 'rklists' && key !== 'fav_games' && !PROG_RE.test(key) && !(PREF_RE.test(key) && stampPrefs())) return;
    if(isPin()){ markWrite(); schedulePush(); }
    // the bankroll on your link profile follows casino_bank (a few seconds after it settles)
    if(key === 'casino_bank' && isPin()){ clearTimeout(_bankPubT); _bankPubT = setTimeout(function(){ var l = linksGet(); if(l.own && l.own.code && LS.getItem('fgh_link_pub') !== pubSig()) linkPublish(); }, 5000); }
  }
  var _bankPubT = null;

  // ── Diagnostic APIs ───────────────────────────────────────────────────
  // Returns the raw Firestore document for the current PIN without merging.
  function pullCloudRaw(){
    if(!isPin()) return Promise.resolve({error:'Not signed in with PIN'});
    return ensureFirebase().then(function(){
      var ref = cloudRef();
      if(!ref) return {error:'No cloud ref'};
      return ref.get().then(function(doc){
        if(!doc.exists) return {exists:false, data:null};
        return {exists:true, data:doc.data()};
      });
    }).catch(function(err){
      return {error:(err && err.message) || String(err)};
    });
  }

  // Pulls cloud data and writes it directly to local, overwriting
  // whatever was there (no merge). Useful for "reset local from cloud".
  function forceOverwriteLocal(){
    if(!isPin()) return Promise.resolve({ok:false, reason:'Not signed in'});
    setStatus('syncing');
    return ensureFirebase()
      .then(pullCloud)
      .then(function(remote){
        // Clear existing hi_/gh_/rklists/fav_games, then write fresh from cloud
        var keysToRemove = [];
        for(var i = 0; i < LS.length; i++){
          var k = LS.key(i);
          if(k && (k.indexOf('hi_') === 0 || k.indexOf('gh_') === 0 ||
                   k === 'rklists' || k === 'fav_games' || k === 'casino_bank')){
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach(function(k){ LS.removeItem(k); });
        if(remote.label) LS.setItem(LABEL_KEY, remote.label);
        writeSnapshotToLocal({
          hi: remote.hi || {},
          gh: remote.gh || {},
          bank: remote.bank,
          rklists: remote.rklists,
          favs: remote.favs,
          lorc: remote.lorc ? mergeLorc(remote.lorc, null) : null,
          avatars: remote.avatars,
          ghDel: remote.ghDel,
          links: remote.links
        });
        setStatus('synced');
        try{ document.dispatchEvent(new CustomEvent('fghsync:updated')); }catch(e){}
        return {ok:true};
      })
      .catch(function(err){
        console.warn('[sync] forceOverwriteLocal failed', err);
        setStatus('error', { error: (err && err.message) || String(err) });
        return {ok:false, error:err};
      });
  }

  // Pushes local state to cloud, overwriting whatever was there.
  function forceOverwriteCloud(){
    if(!isPin()) return Promise.resolve({ok:false, reason:'Not signed in'});
    setStatus('syncing');
    return ensureFirebase()
      .then(pushNow)
      .then(function(){
        setStatus('synced');
        return {ok:true};
      })
      .catch(function(err){
        console.warn('[sync] forceOverwriteCloud failed', err);
        setStatus('error', { error: (err && err.message) || String(err) });
        return {ok:false, error:err};
      });
  }

  // ── Bootstrap ─────────────────────────────────────────────────────────
  function boot(){
    // a page opened to edit a game's defaults (?defaults=1) changes nothing but that game's setup: no sync
    if(DEMO || (/\/games\//.test(location.pathname) && /[?&]defaults=1(&|$)/.test(location.search))){ notifyReady(); return; }
    var m = mode();
    if(isPin() && stampPrefs()) markWrite();   // settings changed since the last sync
    if(isPin()){
      if(ssGet('fgh_st_back')){ ssSet('fgh_st_back', ''); setTimeout(function(){ try{ if(window.Kit && Kit.toast) Kit.toast('Picked up from your other device'); }catch(e){} }, 700); }
      if(typeof navigator !== 'undefined' && navigator.onLine === false){
        setStatus('offline');
        _stPaged = true;
        notifyReady();
        return;
      }
      // saved games and progress: their own quick look on every page (only what changed since the last one comes down)
      if(stPulledRecently()) _stPaged = true; else stSync(true);
      if(pulledRecently() && !dirtySinceLastPush()){
        // Synced moments ago on another page of this session and nothing saved since: no round trip needed
        console.log('[sync] boot: synced under a minute ago, nothing new; skipping the round trip');
        setStatus('synced');
        try{ tagOldScores(); }catch(e){}
        notifyReady();
        linkPoll(true);   // games and link notes sent to you still get picked up on this page
        return;
      }
      setStatus('syncing');
      var R = runStart('Sync on opening ' + pageName());
      timed(R, 'cloud code', ensureFirebase)
        .then(function(){ return timed(R, 'download', pullCloud); })
        .then(function(remote){
          if(!stillMine(remote)) throw Object.assign(new Error('PIN moved'), { code: 'moved' });
          takeLabel(remote); takePc(remote);
          if(remote.bank !== null && remote.bank !== undefined) try{ LS.setItem('casino_bank', String(remote.bank)); }catch(e){}
          var local  = scanLocal();
          var merged = mergeSnapshots(local, remote);
          writeSnapshotToLocal(merged); sawCloud(remote); reconcileName();
          try{ tagOldScores(); }catch(e){}
          return timed(R, 'upload', function(){ return pushNow(); });
        })
        .then(function(){
          runDone(R);
          ssSet(PULL_KEY, String(Date.now()));   // only once the round trip finished; a failed one is retried on the next page
          setStatus('synced');
          try{ document.dispatchEvent(new CustomEvent('fghsync:updated')); }catch(e){}
          notifyReady();
          linkPoll(true);
          gdPull();
        })
        .catch(function(err){
          runDone(R, err);
          console.warn('[sync] boot failed; staying local', err);
          setStatus('error', { error: (err && err.message) || String(err) });
          notifyReady();
        });
    } else {
      try{ tagOldScores(); }catch(e){}   // guests too: their own boards
      setStatus('idle');
      notifyReady();
    }
  }

  // Listen for browser online/offline events — auto re-sync on reconnect
  if(typeof window !== 'undefined'){
    window.addEventListener('online', function(){
      if(_syncStatus.state === 'offline' || _syncStatus.state === 'error'){
        syncNow();
      }
    });
    window.addEventListener('offline', function(){
      setStatus('offline');
    });
    // coming back to a game (the home screen does its own): catch up with what other devices saved meanwhile,
    // like words found in today's puzzle on another device (games hear fghsync:updated)
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState === 'visible' && isPin() && /\/games\//.test(location.pathname) && !/[?&]defaults=1(&|$)/.test(location.search)) syncNow({ soft: true });
    });
    // settings a game saved straight to the device: send them when the app goes to the background
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState === 'hidden' && isPin() && !(/\/games\//.test(location.pathname) && /[?&]defaults=1(&|$)/.test(location.search)) && stampPrefs()){ markWrite(); schedulePush(); }
    });
  }


  // ── Player links ──────────────────────────────────────────────────────
  // Your profile: a share code (links/{code}) with your name and avatar. Someone who links you by that code sees your
  // avatar, and games they record with you in them land in its inbox; your app files them under your history
  // (or holds them for you to review when "Ask before adding" is on). "Not me" adds a game's id to the profile's
  // rejected list, which the sender's app reads to stop counting it as yours.
  var CODE_AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;
  var OUTBOX = 'fgh_link_outbox';   // games waiting to be sent (this device only)
  var _pending = [], _reqs = [], _linkBusy = false, _lastPoll = 0, _pollAgain = false;
  function genCode(){ var c = ''; for(var i = 0; i < 6; i++) c += CODE_AB.charAt(Math.floor(Math.random() * CODE_AB.length)); return c; }
  function linksGet(){ var l = lsJSON('fgh_links') || {}, o = { own: l.own || null, others: l.others || {} }; if(l.ini) o.ini = l.ini; return o; }
  function linksSet(l){ try{ LS.setItem('fgh_links', JSON.stringify(l)); }catch(e){} noteWrite('fgh_links'); linkEvent(); setTimeout(pendWatch, 0); }
  function linkEvent(linked, acc){ try{ window.dispatchEvent(new CustomEvent('fghlinks', { detail: { pending: _pending.length, linked: linked || [], accepted: acc || [], requests: _reqs.length } })); }catch(e){} }
  function myName(){ return (LS.getItem('my_name') || '').trim(); }
  // ── Notifications to look back at (the bell on the home screen): what came in on this device, newest first, a
  // month's worth. Each has an id, so the same news is kept once; a newer one with the same id (your turn again at
  // the same table) takes its place. t: when it arrived here (new until the list is opened), at: when it happened.
  var INBOX = 'gn_inbox_dev';
  function inboxList(){ var a = lsJSON(INBOX); return Array.isArray(a) ? a.filter(function(x){ return x && x.id; }) : []; }
  function inboxAdd(it){
    try{
      if(!it || !it.id) return;
      var a = inboxList(), now = Date.now(), at = Number(it.at) || now, old = a.filter(function(x){ return x.id === it.id; })[0];
      if(old && (Number(old.at) || 0) >= at) return;
      it.at = at; it.t = now;
      a = a.filter(function(x){ return x.id !== it.id && now - (Number(x.at) || 0) < 30 * 86400000; });
      a.push(it); a.sort(function(x, y){ return (y.at || 0) - (x.at || 0); });
      LS.setItem(INBOX, JSON.stringify(a.slice(0, 60)));
      window.dispatchEvent(new CustomEvent('fghinbox'));
    }catch(e){}
  }
  // marks notifications read without opening the list (read: 1): a turn you have since taken (kit.js netTurns). A newer
  // one with the same id (your turn again at that table) comes in unread, since inboxAdd puts a new item in its place.
  function inboxRead(ids){
    try{
      if(!ids || !ids.length) return;
      var a = inboxList(), hit = false;
      a.forEach(function(x){ if(!x.read && ids.indexOf(x.id) >= 0){ x.read = 1; hit = true; } });
      if(!hit) return;
      LS.setItem(INBOX, JSON.stringify(a));
      window.dispatchEvent(new CustomEvent('fghinbox'));
    }catch(e){}
  }
  function inboxDay(){ var d = new Date(); return d.getFullYear() + '' + (d.getMonth() + 1) + '' + d.getDate(); }
  function lk(n){ return String(n || '').trim().toLowerCase(); }
  function linkCol(){ return _fb.db.collection('links'); }
  function myAvatar(){
    var all = lsJSON('fgh_avatars') || {}, r = all[lk(myName())];
    if(!r || !r.cur) return null;
    var out = { cur: r.cur };
    if(r.cur.k === 'photo'){ var ph = (r.photos || []).filter(function(x){ return x.id === r.cur.id; })[0]; if(ph) out.d = ph.d; else return null; }
    return out;
  }
  // Your arcade initials (3 letters), kept with your links so they follow your PIN
  function myInitials(){ var l = linksGet(); return l.ini && /^[A-Z]{1,3}$/.test(l.ini.v || '') ? l.ini.v : ''; }
  function setInitials(v){
    v = String(v || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    var was = myInitials();
    var l = linksGet(); l.ini = { v: v, at: Date.now() }; linksSet(l);
    if(was && v && was !== v) renameIni(was, v, lk(myName()));
    try{ tagOldScores(); }catch(e){}
    linkPublishSoon();
    return v;
  }
  // Someone's initials changed: their scores on this device's leaderboards follow. A row tagged with who it
  // belongs to (p) moves only for that person; an older untagged row moves when nobody else uses those initials.
  // The row keeps the old initials in `was`, so a copy still under them (another device, the cloud) is dropped
  // when boards merge instead of coming back as a duplicate.
  function iniClean(v){ return String(v || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); }
  function iniTakenBy(ini, who){
    if(!ini) return false;
    var me = lk(myName());
    if(me && me !== who && myInitials() === ini) return true;
    var m = lsJSON('gn_ini') || {}, c = lsJSON(LHI) || {};
    return Object.keys(m).some(function(k){ return k !== who && iniClean(m[k]) === ini; }) ||
      Object.keys(c).some(function(k){ return k !== who && c[k] && iniClean(c[k].ini) === ini; });
  }
  // Old scores (saved before scores remembered their player): give each one its player when exactly one person
  // uses those initials (you, someone linked, or a frequent player with saved initials). Shared or unknown
  // initials stay as they are. Runs on every sync and whenever initials change, so more match as initials fill in.
  function tagOldScores(){
    var who = {}, me = lk(myName());
    function add(ini, k){ ini = iniClean(ini); if(ini.length < 2 || !k) return; (who[ini] = who[ini] || {})[k] = 1; }
    if(me) add(myInitials(), me);
    var m = lsJSON('gn_ini') || {}, c = lsJSON(LHI) || {}, L = linksGet().others || {};
    Object.keys(m).forEach(function(k){ add(m[k], k); });
    Object.keys(c).forEach(function(k){ var r = L[k]; if(r && !r.off && r.hs) add(c[k] && c[k].ini, k); });
    var n = 0;
    for(var i = 0; i < LS.length; i++){
      var key = LS.key(i); if(!key || key.indexOf('hi_') !== 0) continue;
      var list = lsJSON(key); if(!Array.isArray(list)) continue;
      var ch = false;
      list.forEach(function(row){
        if(!row || Array.isArray(row) || typeof row !== 'object' || row.p) return;
        var ks = who[iniClean(row.name)]; if(!ks) return;
        var only = Object.keys(ks); if(only.length !== 1) return;
        row.p = only[0]; ch = true; n++;
      });
      if(ch){ try{ LS.setItem(key, JSON.stringify(list)); }catch(e){} noteWrite(key); }
    }
    return n;
  }
  function renameIni(from, to, who){
    from = iniClean(from); to = iniClean(to); who = lk(who);
    if(!from || !to || from === to || to.length < 2) return 0;
    var shared = iniTakenBy(from, who), n = 0;
    for(var i = 0; i < LS.length; i++){
      var k = LS.key(i); if(!k || k.indexOf('hi_') !== 0) continue;
      var list = lsJSON(k); if(!Array.isArray(list)) continue;
      var ch = false;
      list.forEach(function(row){
        if(!row || Array.isArray(row) || typeof row !== 'object') return;
        if(String(row.name || '').trim().toUpperCase() !== from) return;
        if(row.p ? row.p !== who : (shared || !who)) return;
        row.was = row.was ? row.was + ',' + from : from;
        row.name = (to + '   ').slice(0, 3); if(who) row.p = who;
        ch = true; n++;
      });
      if(ch){ try{ LS.setItem(k, JSON.stringify(list)); }catch(e){} noteWrite(k); }
    }
    if(n) try{ window.dispatchEvent(new CustomEvent('fghinitials', { detail: { from: from, to: to, who: who, n: n } })); }catch(e){}
    return n;
  }
  // Your best arcade scores (entries under your initials), top 5 per game, for the people who link you.
  // Boards where lower is better (puzzle times and moves, HI_BOARDS in games.js) publish your lowest 5.
  function myHi(){
    var ini = myInitials(), me = lk(myName()), out = {}; if(!ini) return out;
    for(var i = 0; i < LS.length; i++){
      var k = LS.key(i); if(!k || k.indexOf('hi_') !== 0) continue;
      var list = lsJSON(k); if(!Array.isArray(list)) continue;
      var low = hiIsLow(k.slice(3));
      var hk = k.slice(3), mine = list.filter(function(e){ return e && hiKeep(hk, e) && (e.p ? e.p === me : String(e.name || '').trim().toUpperCase() === ini) && isFinite(Number(e.score)) && e.score !== null && e.score !== ''; })
        .map(function(e){ var o = { s: Number(e.score), d: String(e.date || '').slice(0, 24) }; if(e.rv) o.rv = Number(e.rv); return o; })
        .sort(function(a, b){ return low ? a.s - b.s : b.s - a.s; }).slice(0, 5);
      if(mine.length) out[k.slice(3)] = mine;
    }
    return out;
  }
  function hiSig(){ return myInitials() + '|' + JSON.stringify(myHi()); }
  // Your casino bankroll in whole dollars (a missing bank starts at $1,000, like casino.js), published so the
  // people who link you can bring it to their table
  function myBank(){ var v = LS.getItem('casino_bank'); if(v === null || v === '') return 1000; var n = parseInt(v, 10); return isNaN(n) ? 1000 : Math.max(0, n); }
  function pubSig(){ return hiSig() + '|' + myBank(); }
  // Linked people's initials, scores and casino bankroll, as last read from their profiles (this device only)
  var LHI = 'fgh_link_hi';
  // A linked person's casino bankroll: {bank, at, code, them}, or null (not linked, or never published).
  // It's what they last published, plus what they won or lost at this device's tables since then (their device
  // applies those when it files the game, then publishes again), so playing again right away starts where they left off.
  var LBP = 'fgh_link_bankpend';
  function linkBank(name){
    var r = linkOf(name); if(!r) return null;
    var x = (lsJSON(LHI) || {})[lk(name)];
    if(!x || x.code !== r.code || typeof x.bank !== 'number') return null;
    var at = x.bankAt || 0, add = 0;
    ((lsJSON(LBP) || {})[r.code] || []).forEach(function(p){ if(p && p.at > at) add += Number(p.d) || 0; });
    return { bank: Math.max(0, x.bank + add), at: at, code: r.code, them: r.them || r.name };
  }
  // A game sent with bankroll changes in it (bk, see tableDelta): remember them until that person publishes again
  function bankPending(e){
    if(!e || !e.bk || typeof e.bk !== 'object' || !Array.isArray(e.players)) return;
    var all = lsJSON(LBP) || {}, now = Date.now(), any = false;
    e.players.forEach(function(p, i){
      var b = e.bk[i]; if(!p || !p.link || !b || b.c !== p.link) return;
      var d = Math.round(Number(b.e) - Number(b.s)); if(!d || !isFinite(d)) return;
      var list = (all[p.link] || []).filter(function(x){ return x && x.id !== e._id && now - x.at < 30 * 864e5; });
      list.push({ id: e._id, d: d, at: now }); all[p.link] = list.slice(-50); any = true;
    });
    if(any) try{ LS.setItem(LBP, JSON.stringify(all)); }catch(err){}
  }
  function bankPendingDrop(code, at){
    var all = lsJSON(LBP); if(!all || !all[code]) return;
    var list = all[code].filter(function(x){ return x && x.at > at; });
    if(list.length === all[code].length) return;
    if(list.length) all[code] = list; else delete all[code];
    try{ LS.setItem(LBP, JSON.stringify(all)); }catch(err){}
  }
  function linkHi(key){
    var c = lsJSON(LHI) || {}, l = linksGet(), out = [];
    Object.keys(c).forEach(function(k){
      var r = l.others[k], x = c[k]; if(!r || r.off || !r.code || !r.hs || r.code !== x.code) return;
      // (a board started again: a linked person's scores from before it, published by an older copy of the app, are left out)
      ((x.hi || {})[key] || []).forEach(function(e){ if(HI_RESET[key] && (Number(e.rv) || 0) < HI_RESET[key]) return; out.push({ who: r.name, ini: x.ini || '', score: Number(e.s) || 0, date: e.d || '' }); });
    });
    return out;
  }
  function needPin(){ return isPin() ? ensureFirebase() : Promise.reject(new Error('Sign in with a PIN to link players')); }
  // Your profile's code (made the first time)
  function linkShare(){
    return needPin().then(function(){
      var l = linksGet();
      if(l.own && l.own.code) return linkPublish().then(function(){ return l.own; });
      if(!myName()) throw new Error('Set your name first');
      var tries = 0;
      function attempt(){
        var code = genCode();
        return linkCol().doc(code).get().then(function(d){
          if(d.exists){ if(++tries > 5) throw new Error('Try again'); return attempt(); }
          var own = { code: code, name: myName(), ask: false, at: Date.now() };
          return linkCol().doc(code).set({ name: own.name, avatar: myAvatar(), ask: false, rejected: [], at: own.at })
            .then(function(){ l.own = own; linksSet(l); if(_watchOn) watchApply(true); return linkPublish().then(function(){ return own; }); });
        });
      }
      return attempt();
    });
  }
  // Keep your profile's name and avatar current
  var _pubT = null;
  function linkPublish(){
    var l = linksGet(); if(!l.own || !isPin()) return Promise.resolve();
    return ensureFirebase().then(function(){
      var doc = { name: myName() || l.own.name, avatar: myAvatar(), ask: !!l.own.ask, at: Date.now(), ini: myInitials(), hi: myHi(), bank: myBank() }, sig = pubSig();
      function put(){ return linkCol().doc(l.own.code).set(doc, { merge: true }); }
      function denied(e){ if(!e || e.code !== 'permission-denied') throw e; }
      return put().then(function(){ try{ LS.setItem('fgh_link_pub', sig); }catch(e){} }).catch(function(e){
        denied(e); delete doc.bank;   // cloud rules not updated yet
        return put().catch(function(e2){ denied(e2); delete doc.ini; delete doc.hi; return put(); });
      });
    }).catch(function(e){ console.warn('[links] publish failed', e); });
  }
  function linkPublishSoon(){ clearTimeout(_pubT); _pubT = setTimeout(linkPublish, 800); }
  function linkSetAsk(on){
    var l = linksGet(); if(!l.own) return Promise.resolve();
    l.own.ask = !!on; l.own.at = Date.now(); linksSet(l);
    return linkPublish();
  }
  // A new code: the old one stops working (games waiting in its inbox move across)
  function linkNewCode(){
    return needPin().then(function(){
      var l = linksGet(), old = l.own && l.own.code;
      l.own = null; linksSet(l);
      return linkShare().then(function(own){
        if(!old) return own;
        var oldRef = linkCol().doc(old);
        return oldRef.collection('inbox').limit(100).get().then(function(q){
          return Promise.all(q.docs.map(function(d){ return linkCol().doc(own.code).collection('inbox').doc(d.id).set(d.data()).then(function(){ return d.ref.delete(); }); }));
        }).then(function(){ return oldRef.delete(); }).catch(function(e){ console.warn('[links] old code cleanup', e); }).then(function(){ return own; });
      });
    });
  }
  // Link a frequent player to someone's profile by their code
  function linkAdd(name, code){
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if(!CODE_RE.test(code)) return Promise.reject(new Error('Codes are 6 letters and numbers'));
    return needPin().then(function(){
      var l = linksGet();
      if(l.own && l.own.code === code) throw new Error('That’s your own code');
      return linkCol().doc(code).get().then(function(d){
        if(!d.exists) throw new Error('No profile has that code');
        var data = d.data() || {};
        l.others[lk(name)] = { name: String(name).trim(), code: code, them: data.name || '', at: Date.now() };
        linksSet(l); linkNotes();   // pending until they accept: their avatar and your past games wait for that
        return data;
      });
    });
  }
  function linkRemove(name){
    var l = linksGet(), k = lk(name), had = l.others[k];
    l.others[k] = { name: String(name).trim(), off: true, at: Date.now() }; linksSet(l);
    var all = lsJSON('fgh_avatars') || {};
    if(had && all[k] && all[k].linked){ all[k] = { name: all[k].name, cur: null, photos: [], at: Date.now() }; writeAvatars(all); }
  }
  // Take back a request they haven't answered: it leaves their inbox, and nothing is linked
  function linkCancel(name){
    var r = linkOf(name), own = linksGet().own;
    linkRemove(name);
    if(!r || r.hs || !own || !own.code) return Promise.resolve();
    return ensureFirebase().then(function(){ return linkCol().doc(r.code).collection('inbox').doc(noteId('ask', own.code)).delete(); })
      .catch(function(e){ console.warn('[links] cancel', e); });
  }
  function linkOf(name){ var r = linksGet().others[lk(name)]; return r && !r.off && r.code ? r : null; }
  // accepted by both sides: the only kind games are sent to and profiles read from
  function linkOk(name){ var r = linkOf(name); return r && r.hs ? r : null; }
  function setHs(code){
    var L = linksGet(), hit = [];
    Object.keys(L.others).forEach(function(k){ var r = L.others[k]; if(r && !r.off && r.code === code && !r.hs){ r.hs = 1; r.at = Date.now(); hit.push(r.name); } });
    if(hit.length) linksSet(L);
    return hit;
  }
  function writeAvatars(all){
    try{ LS.setItem('fgh_avatars', JSON.stringify(all)); }catch(e){}
    noteWrite('fgh_avatars');
    try{ window.dispatchEvent(new StorageEvent('storage', { key: 'fgh_avatars' })); }catch(e){}
  }
  // A linked person's avatar comes from their profile (read-only here)
  function applyAvatar(name, code, data){
    var all = lsJSON('fgh_avatars') || {}, k = lk(name), cur = all[k], av = data.avatar;
    var stamp = Number(data.at) || 0;
    // their profile's time moves with every score or bankroll change: rewrite (and sync) only when the avatar itself changed
    var sig = av && av.cur ? [av.cur.k, av.cur.i || '', av.cur.c || '', av.d ? av.d.length + ':' + av.d.slice(-48) : ''].join('|') : 'none';
    if(cur && cur.linked === code && (cur.sig === sig || cur.at === stamp)) return;
    if(!av || !av.cur){ if(cur && cur.linked){ all[k] = { name: name, cur: null, photos: [], linked: code, at: stamp, sig: sig }; writeAvatars(all); } return; }
    var rec = { name: String(name).trim(), linked: code, at: stamp, photos: [], sig: sig };
    if(av.cur.k === 'photo' && av.d){ rec.photos = [{ id: 'link', d: av.d, at: stamp }]; rec.cur = { k: 'photo', id: 'link' }; }
    else rec.cur = { k: av.cur.k, i: av.cur.i, c: av.cur.c };
    all[k] = rec; writeAvatars(all);
  }
  // Mark the players in a new record who are linked to someone's profile
  function linkMark(e){
    (e && Array.isArray(e.players) ? e.players : []).forEach(function(p){
      if(!p || typeof p !== 'object' || p.cpu) return;
      var r = linkOk(p.name); if(r) p.link = r.code;
    });
  }
  function outbox(){ var o = lsJSON(OUTBOX); return Array.isArray(o) ? o : []; }
  // Send a finished game to everyone linked in it
  // Outbox items: a whole game (sent as recorded), or for past games just where to find it ({ref:1, n: name}),
  // so a long backlog stays small on the device
  function saveOutbox(ob){
    var full = ob.filter(function(it){ return !it.ref; }).slice(-200), refs = ob.filter(function(it){ return it.ref; }).slice(-5000);
    try{ LS.setItem(OUTBOX, JSON.stringify(refs.concat(full))); }catch(e){}
  }
  function linkSend(key, e){
    var codes = {};
    (e.players || []).forEach(function(p){ if(p && p.link) codes[p.link] = 1; });
    var list = Object.keys(codes); if(!list.length) return;
    try{ bankPending(e); }catch(err){}
    var ob = outbox();
    list.forEach(function(code){ ob.push({ code: code, id: e._id, key: key, entry: JSON.stringify(e), from: label() || myName() || 'Someone', by: myName() || '', at: Date.now() }); });
    saveOutbox(ob);
    flushOutbox();
  }
  // Link someone after the fact: every past game with them in it goes to their history too (games they already
  // have, deleted, or said "Not me" to are skipped). opts.all sends ones marked before again.
  function linkBackfill(name, code, opts){
    opts = opts || {};
    var k = lk(name), n = 0, ob = outbox(), seen = {}, keys = [], rej = {};
    (opts.rejected || []).forEach(function(id){ rej[id] = 1; });
    ob.forEach(function(it){ seen[it.code + '|' + it.id] = 1; });
    try{ for(var i = 0; i < LS.length; i++){ var kk = LS.key(i); if(kk && kk.indexOf('gh_') === 0 && kk !== 'gh_dedup_v1') keys.push(kk); } }catch(e){}
    keys.forEach(function(kk){
      var list; try{ list = JSON.parse(LS.getItem(kk)); }catch(e){ return; }
      if(!Array.isArray(list)) return;
      var gk = kk.slice(3), changed = false;
      list.forEach(function(e){
        if(!e || typeof e !== 'object' || e._from || !Array.isArray(e.players)) return;
        var hit = false, had = false;
        e.players.forEach(function(p){
          if(typeof p === 'string'){ if(lk(p) === k) hit = true; return; }
          if(!p || typeof p !== 'object' || p.cpu || lk(p.name) !== k) return;
          hit = true; if(p.link === code) had = true; else { p.link = code; changed = true; }
        });
        if(!hit) return;
        // an older record without an id gets one now (the same on every device), so it can be sent and said "Not me" to
        if(!e._id){ e._id = legacyId(ghId(gk, e)); e._ed = Date.now(); changed = true; }
        var id = e._id;
        if((had && !opts.all) || rej[id] || seen[code + '|' + id]) return;
        seen[code + '|' + id] = 1;
        ob.push({ ref: 1, code: code, id: id, key: gk, n: k, from: label() || myName() || 'Someone', by: myName() || '', at: Date.now() }); n++;
      });
      if(changed){ try{ LS.setItem(kk, JSON.stringify(list)); noteWrite(kk); }catch(e){} }
    });
    if(n){ saveOutbox(ob); flushOutbox(); }
    return n;
  }
  function legacyId(s){
    var h1 = 0x811c9dc5, h2 = 5381;
    for(var i = 0; i < s.length; i++){ var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = ((h2 << 5) + h2 + c) | 0; }
    return 'l' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
  }
  // A past game as sent: players listed by name become {name}, the linked one marked, and an id if it never had one
  function refEntry(it){
    var list = lsJSON('gh_' + it.key), e = null;
    if(Array.isArray(list)) for(var i = 0; i < list.length; i++){ if(list[i] && ghId(it.key, list[i]) === it.id){ e = list[i]; break; } }
    if(!e) return null;
    e = JSON.parse(JSON.stringify(e));
    if(!e._id) e._id = it.id;
    e.players = (e.players || []).map(function(p){
      if(typeof p === 'string') p = { name: p };
      if(p && typeof p === 'object' && !p.cpu && lk(p.name) === it.n) p.link = it.code;
      return p;
    });
    return JSON.stringify(e);
  }
  var _flushing = null;
  function flushOutbox(){
    if(_flushing) return _flushing;
    var ob = outbox(); if(!ob.length || !isPin() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return Promise.resolve();
    var sent = {}, i = 0;
    function chunk(){
      var part = ob.slice(i, i + 40); i += 40;
      if(!part.length) return Promise.resolve();
      return Promise.all(part.map(function(it){
        var entry = it.ref ? refEntry(it) : it.entry;
        if(!entry){ sent[it.code + '|' + it.id] = 1; return null; }   // deleted since: nothing to send
        return linkCol().doc(it.code).collection('inbox').doc(it.id).set({ key: it.key, entry: entry, from: it.from, by: it.by, at: it.at })
          .then(function(){ sent[it.code + '|' + it.id] = 1; }).catch(function(e){ console.warn('[links] send failed', e); });
      })).then(chunk);
    }
    _flushing = ensureFirebase().then(chunk).then(function(){
      saveOutbox(outbox().filter(function(it){ return !sent[it.code + '|' + it.id]; }));
    }).then(function(){ _flushing = null; }, function(e){ _flushing = null; console.warn('[links] flush failed', e); });
    return _flushing;
  }
  // Already in this account's history (or deleted from it): a game sent again needs no review
  function haveGame(key, id){
    var del = lsJSON('fgh_gh_del'); if(del && del[id]) return true;
    var list = lsJSON('gh_' + key);
    return Array.isArray(list) && list.some(function(r){ return r && ghId(key, r) === id; });
  }
  function received(own, d){
    var x = d.data() || {}, e;
    try{ e = JSON.parse(x.entry); }catch(err){ return null; }
    if(!e || typeof e !== 'object') return null;
    var me = myName() || own.name;
    (e.players || []).forEach(function(p){
      if(!p || p.link !== own.code) return;
      if(p.name !== me){
        p.as = p.name;
        if(e.winner === p.name) e.winner = me;
        if(typeof e._summary === 'string') e._summary = e._summary.split(p.name).join(me);
      }
      p.name = me; p.me = true;
    });
    e._from = { by: x.by || '', from: x.from || '', code: own.code };
    return { id: d.id, key: x.key || 'misc', entry: e, from: x.by || x.from || 'Someone', at: x.at };
  }
  function fileGame(it){
    var GH = window.GameHistory; if(!GH || !GH.insert) return false;
    var ok = GH.insert(it.key, it.entry);   // false when it's already here (or was deleted): nothing changes twice
    if(ok){ try{ tableBank(it.entry, false); }catch(e){ console.warn('[links] bankroll', e); } }
    return ok;
  }
  // Casino games played at someone else's table from your own bankroll: the record carries bk = {seat: {s, e, c}}
  // (start and end of your bankroll there, and the profile code it was taken for). Filing the game changes your
  // casino bank by that much (never below $0) and adds a line to your bankroll history; "Not me" takes it back.
  var LEDGER = 'gh_casino_ledger';
  // (r: part of the change was a reset of your bankroll, done at their table when you ran out: logged as a reset)
  function tableDelta(e, withReset){
    var code = e && e._from && e._from.code;
    if(!code || !e.bk || typeof e.bk !== 'object' || !Array.isArray(e.players)) return null;
    for(var i = 0; i < e.players.length; i++){
      var p = e.players[i], b = e.bk[i];
      if(!p || p.link !== code || !b || b.c !== code) continue;
      var d = Math.round(Number(b.e) - Number(b.s)), r = Math.round(Number(b.r) || 0);
      if(!isFinite(d)) return null;
      return withReset ? { d: d, r: isFinite(r) && r > 0 ? r : 0 } : d;
    }
    return null;
  }
  function tableBank(e, rev){
    var x = tableDelta(e, true); if(!x || (!x.d && !x.r)) return false;
    var g = null; try{ if(typeof findGame === 'function') g = findGame(e.game); }catch(err){}
    var info = { gid: e._id || '', game: e.game || '', name: g ? g.name : String(e.game || 'Casino'), table: e._from.by || e._from.from || 'Someone', rev: !!rev };
    var play = x.d - x.r, ok = false;
    // casino.js (casino pages, home) also keeps its running session right; elsewhere the bank is written here
    if(play) ok = typeof Casino !== 'undefined' && Casino.applyRemote ? Casino.applyRemote(rev ? -play : play, info) : bankRemote(rev ? -play : play, info);
    if(x.r) ok = bankRemote(rev ? -x.r : x.r, { gid: info.gid ? info.gid + ':r' : '', game: info.game, name: info.name, table: info.table, rev: !!rev, reset: true }) || ok;
    return ok;
  }
  // Change casino_bank by delta and log it in the bankroll history (same formats as casino.js). Once per game:
  // a game id already in the history isn't applied again, and taking one back needs it to have been applied.
  function bankRemote(delta, info){
    info = info || {}; delta = Math.round(Number(delta) || 0); if(!delta) return false;
    var list = lsJSON(LEDGER); if(!Array.isArray(list)) list = [];
    if(info.gid){
      var has = function(rev){ return list.some(function(x){ return x && x.gid === info.gid && !!x.rev === rev; }); };
      if(has(!!info.rev) || (info.rev && !has(false))) return false;
    }
    var start = myBank(), end = Math.max(0, start + delta), now = Date.now();
    try{ LS.setItem('casino_bank', String(end)); }catch(e){ return false; }
    noteWrite('casino_bank');
    if(info.reset) list.push({ _date: now, kind: 'reset', from: start, end: end, game: info.game || '', table: String(info.table || 'Someone').slice(0, 40), gid: info.gid || '', rev: !!info.rev });
    else list.push({ _date: now, kind: 'session', game: info.game || '', name: info.name || 'Casino', start: start, end: end, net: end - start,
      wagered: 0, won: 0, bets: 0, best: 0, t0: now, table: String(info.table || 'Someone').slice(0, 40), gid: info.gid || '', rev: !!info.rev });
    list.sort(function(a, b){ return (b._date || 0) - (a._date || 0); });
    if(list.length > 300) list.length = 300;
    try{ LS.setItem(LEDGER, JSON.stringify(list)); }catch(e){}
    noteWrite(LEDGER);
    return true;
  }
  // Linking takes both sides. Linking someone (their code) drops a note in their inbox ("ask:" + your code, from
  // your name); until they accept, the link is pending (no hs): no games go across and nothing is read from their
  // profile. Their app shows the note as a request, always, even if they had entered your code too. Accepting
  // links you back under that name (or one they choose) and answers "ack:" + its code: both sides are on (hs),
  // and past games go across. Declining answers "deny:", which unlinks you from them. The note sits in their
  // inbox until they answer, so any of their devices can. Notes are plain strings (not JSON), so an older app
  // that can't read them just clears them, and the note goes again later (every 12 hours until it's answered).
  var LINK_NOTE_MS = 12 * 3600e3;
  function noteId(kind, code){ return 'z' + kind + String(code).toLowerCase(); }
  function sendNote(toCode, kind, own){
    return linkCol().doc(toCode).collection('inbox').doc(noteId(kind, own.code))
      .set({ key: '_' + kind, entry: kind + ':' + own.code, from: label() || myName() || own.name || 'Someone', by: myName() || own.name || '', at: Date.now() });
  }
  function linkNotes(){
    var l = linksGet(), now = Date.now();
    var due = Object.keys(l.others).filter(function(k){ var r = l.others[k]; return r && !r.off && r.code && !r.gone && !r.hs && (!r.hsAt || now - r.hsAt > LINK_NOTE_MS); });
    if(!due.length || !myName()) return Promise.resolve();
    return (l.own && l.own.code ? Promise.resolve(l.own) : linkShare()).then(function(own){
      return Promise.all(due.map(function(k){
        var code = l.others[k].code;
        return sendNote(code, 'ask', own).then(function(){
          var L = linksGet(); if(L.others[k] && L.others[k].code === code){ L.others[k].hsAt = Date.now(); try{ LS.setItem('fgh_links', JSON.stringify(L)); }catch(e){} }
        }).catch(function(e){ console.warn('[links] note failed', code, e); });
      }));
    }).catch(function(e){ console.warn('[links] notes', e); });
  }
  // Someone you play with, added on purpose so every device lists them
  function addPlayer(n){
    try{
      var k = lk(n), fp = lsJSON('frequent_players'); if(!Array.isArray(fp)) fp = [];
      if(!fp.some(function(x){ return lk(x) === k; })){ fp.push(n); LS.setItem('frequent_players', JSON.stringify(fp)); }
      var h = lsJSON('gn_hidden_names');
      if(Array.isArray(h)){ var h2 = h.filter(function(x){ return lk(x) !== k; }); if(h2.length !== h.length) LS.setItem('gn_hidden_names', JSON.stringify(h2)); }
      var m = lsJSON('fgh_players_at') || {};
      if(!m[k] || m[k].h){ m[k] = { n: n, t: Date.now(), h: 0 }; LS.setItem('fgh_players_at', JSON.stringify(m)); noteWrite('fgh_players_at'); }
    }catch(e){}
  }
  // A note in your inbox. Returns true when it's dealt with (delete it); a link request stays until answered.
  function readNote(own, x, id, reqs){
    var m = /^(ask|ack|deny|par|pc|pok|pno):([A-HJ-NP-Z2-9]{6})$/.exec(String(x.entry || '')); if(!m || m[2] === own.code) return true;
    var code = m[2], L = linksGet(), keys = Object.keys(L.others);
    // parents: a request or a change for you (fetch your controls now), or a child's answer
    if(m[1] === 'par' || m[1] === 'pc'){ pcPull(); return true; }
    if(m[1] === 'pok' || m[1] === 'pno'){ kidNews(code, m[1] === 'pok', x.by || x.from); return true; }
    if(m[1] === 'ack'){ accepted(code); return true; }
    if(m[1] === 'deny'){
      var gone = [];
      keys.forEach(function(k){ var r = L.others[k]; if(r && !r.off && r.code === code) gone.push(r.name); });
      gone.forEach(function(n){ linkRemove(n); });
      gone.forEach(function(n){ inboxAdd({ id: 'deny:' + code + ':' + inboxDay(), k: 'deny', name: n }); });
      if(gone.length){ var dl = lsJSON('fgh_link_denied'); dl = Array.isArray(dl) ? dl : []; gone.forEach(function(n){ if(dl.indexOf(n) < 0) dl.push(n); }); try{ LS.setItem('fgh_link_denied', JSON.stringify(dl)); }catch(e){} }
      return true;
    }
    // already on (accepted on another of your devices, or they asked again): just answer
    if(keys.some(function(k){ var r = L.others[k]; return r && !r.off && r.hs && r.code === code; })){ sendNote(code, 'ack', own).catch(function(e){ console.warn('[links] ack failed', e); }); return true; }
    var name = String(x.by || x.from || '').trim().slice(0, 40); if(!name || lk(name) === lk(myName())) return true;
    reqs.push({ id: id, code: code, name: name, at: Number(x.at) || 0 });
    inboxAdd({ id: 'req:' + id, k: 'req', name: name, rid: id, at: Number(x.at) || 0 });
    return false;
  }
  // They accepted (or you both had each other's code): the link is on, and every past game with them goes across
  function accepted(code){
    var names = setHs(code);
    names.forEach(function(n){ var L = linksGet(), r = L.others[lk(n)]; if(r){ r.bf = 1; try{ LS.setItem('fgh_links', JSON.stringify(L)); }catch(e){} } linkBackfill(n, code, { all: true }); });
    if(names.length){
      // the person who asked gets a banner, on whatever screen they're on (kept until a page shows it)
      var was = lsJSON('fgh_link_acc'); was = Array.isArray(was) ? was : [];
      names.forEach(function(n){ if(was.indexOf(n) < 0) was.push(n); inboxAdd({ id: 'acc:' + code + ':' + inboxDay(), k: 'acc', name: n }); });
      try{ LS.setItem('fgh_link_acc', JSON.stringify(was)); }catch(e){}
      setTimeout(function(){ linkEvent([], names); }, 0);
      setTimeout(function(){ linkPoll(true); }, 300);   // their avatar and scores
    }
    return names;
  }
  // Live: the home screen watches your inbox, so a link request or a game sent to you shows up within seconds
  // instead of at the next app open. Stops when the page is hidden; restarts if your code changes.
  // Any page also listens while a request you sent is waiting, so their answer can pop in mid-game.
  var _watch = null, _watchCode = null, _watchOn = false, _homeWant = false;
  // a request you sent in the last 15 minutes and still waiting (after that, the regular checks pick up the answer)
  function waitingOut(){ var o = linksGet().others, now = Date.now(); return Object.keys(o).some(function(k){ var r = o[k]; return r && !r.off && r.code && !r.gone && !r.hs && now - (Number(r.at) || 0) < 15 * 60000; }); }
  var _watchWait = 5000;
  function pendWatch(){
    var vis = typeof document === 'undefined' || document.visibilityState !== 'hidden';
    var on = _homeWant || (vis && isPin() && (waitingOut() || !!pcLocal()));   // (a child listens on every page, so a parent's change lands within seconds)
    if(on !== _watchOn || (on && !_watch)) watchApply(on);
  }
  function linkWatch(on){ _homeWant = !!on; pendWatch(); }
  function watchApply(on){
    _watchOn = !!on;
    if(!on){ if(_watch){ try{ _watch(); }catch(e){} _watch = null; _watchCode = null; } return; }
    if(!isPin()) return;
    var l = linksGet(), code = l.own && l.own.code; if(!code) return;
    if(_watch && _watchCode === code) return;
    if(_watch){ try{ _watch(); }catch(e){} _watch = null; }
    _watchCode = code;
    ensureFirebase().then(function(){
      if(!_watchOn || _watchCode !== code || _watch) return;
      _watch = linkCol().doc(code).collection('inbox').limit(100).onSnapshot(function(q){
        _watchWait = 5000;
        if(q && !q.empty) linkPoll(true);   // if a check is already running, it runs once more right after
      }, function(e){
        console.warn('[links] watch', e); _watch = null; _watchCode = null;
        if(e && e.code === 'permission-denied') return;   // won't fix itself: the regular checks carry on
        // dropped connection: listen again, waiting longer each time it fails (up to 5 minutes)
        setTimeout(function(){ if(_watchOn) watchApply(true); }, _watchWait); _watchWait = Math.min(_watchWait * 2, 300000);
      });
    }).catch(function(e){ console.warn('[links] watch', e); });
  }
  // A quick look at just your inbox (one small read): anything new runs the full check.
  // Used while your code is on screen, when a request is most likely to land, in case the live listener lags.
  function linkPeek(){
    if(!isPin() || _linkBusy || _watch) return Promise.resolve();   // the live listener already covers it
    var l = linksGet(), code = l.own && l.own.code; if(!code) return Promise.resolve();
    return ensureFirebase().then(function(){ return linkCol().doc(code).collection('inbox').limit(100).get(); }).then(function(q){
      var known = {}; _reqs.concat(_pending).forEach(function(r){ if(r && r.id) known[r.id] = 1; });
      if(q.docs.some(function(d){ return !known[d.id]; })) return linkPoll(true);
    }).catch(function(e){ console.warn('[links] peek', e); });
  }
  // Link requests waiting for your answer
  function linkReqs(){ return _reqs.slice(); }
  // Their profile (name, avatar) for the request screen
  function linkReqInfo(code){ return ensureFirebase().then(function(){ return linkCol().doc(code).get(); }).then(function(d){ return d.exists ? (d.data() || {}) : null; }); }
  function answerNote(r, kind){
    var l = linksGet();
    return ensureFirebase().then(function(){ return l.own && l.own.code ? sendNote(r.code, kind || 'ack', l.own) : null; })
      .then(function(){ return l.own && l.own.code ? linkCol().doc(l.own.code).collection('inbox').doc(r.id).delete() : null; });
  }
  // Accept: link them back under that name (yours for them), then tell the home screen
  function linkReqAccept(id, name){
    var r = _reqs.filter(function(x){ return x.id === id; })[0]; if(!r) return Promise.resolve();
    name = String(name || r.name).trim().slice(0, 40);
    if(!name || lk(name) === lk(myName())) return Promise.reject(new Error('That’s your own name'));
    var L = linksGet(), k = lk(name), cur = L.others[k];
    if(cur && !cur.off && cur.code && cur.code !== r.code) return Promise.reject(new Error(name + ' is already linked to someone else. Use another name.'));
    L.others[k] = { name: name, code: r.code, them: r.name, at: Date.now(), hs: 1, bf: 1 };
    linksSet(L); addPlayer(name); linkBackfill(name, r.code, { all: true });
    _reqs = _reqs.filter(function(x){ return x.id !== id; });
    return answerNote(r).catch(function(e){ console.warn('[links] accept', e); }).then(function(){
      return linkPoll(true);   // their avatar and scores, and the games you've had together go to them
    }).then(function(){
      var was = lsJSON('fgh_link_new'); was = Array.isArray(was) ? was : []; if(was.indexOf(name) < 0) was.push(name);
      try{ LS.setItem('fgh_link_new', JSON.stringify(was)); }catch(e){}
      linkEvent([name]);
    });
  }
  // Decline: nothing is linked, and their phone unlinks you too
  function linkReqDecline(id){
    var r = _reqs.filter(function(x){ return x.id === id; })[0]; if(!r) return Promise.resolve();
    _reqs = _reqs.filter(function(x){ return x.id !== id; }); linkEvent();
    return answerNote(r, 'deny').catch(function(e){ console.warn('[links] decline', e); });
  }
  // Check your inbox, your linked people's avatars and rejections, and send anything waiting
  var _linkP = Promise.resolve();   // the check under way, for whoever has to wait for its end
  function linkPoll(force){
    if(!isPin()) return Promise.resolve();
    if(_linkBusy){ if(force) _pollAgain = true; return _linkP; }   // something arrived mid-check: check again right after
    if(!force && Date.now() - _lastPoll < 20000) return Promise.resolve();
    _linkBusy = true; _lastPoll = Date.now();
    return _linkP = ensureFirebase().then(function(){
      var l = linksGet(), jobs = [];
      if(l.own && l.own.code){
        var own = l.own;
        jobs.push(linkCol().doc(own.code).collection('inbox').limit(100).get().then(function(q){
          var pend = [], reqs = [];
          return Promise.all(q.docs.map(function(d){
            var x0 = d.data() || {};
            if(/^_(ask|ack|deny|par|pc|pok|pno)$/.test(x0.key || '')){ return readNote(own, x0, d.id, reqs) ? d.ref.delete() : null; }
            var it = received(own, d); if(!it || haveGame(it.key, it.entry._id || it.id)) return d.ref.delete();
            if(own.ask){ pend.push(it); inboxAdd({ id: 'pend:' + it.id, k: 'pend', name: it.from, key: it.key, at: Number(it.at) || 0 }); return null; }
            if(!window.GameHistory) return null;   // filed by a page that keeps history
            fileGame(it); return d.ref.delete();
          })).then(function(){ _pending = pend.sort(function(a, b){ return (b.at || 0) - (a.at || 0); }); _reqs = reqs.sort(function(a, b){ return (b.at || 0) - (a.at || 0); }); });
        }));
      } else { _pending = []; _reqs = []; }
      Object.keys(l.others).forEach(function(k){
        var r = l.others[k]; if(!r || r.off || !r.code) return;
        jobs.push(linkCol().doc(r.code).get().then(function(d){
          // their code no longer works (they made a new one): say so on the link
          var L2 = linksGet(), cur = L2.others[k];
          if(cur && !!cur.gone !== !d.exists){ if(d.exists) delete cur.gone; else cur.gone = true; try{ LS.setItem('fgh_links', JSON.stringify(L2)); }catch(e){} }
          if(!d.exists || !r.hs) return;   // pending: wait for them to accept
          var data = d.data() || {};
          applyAvatar(r.name, r.code, data);
          var c = lsJSON(LHI) || {};
          var bk = typeof data.bank === 'number' && isFinite(data.bank) ? Math.max(0, Math.round(data.bank)) : null;
          if(data.ini || data.hi || bk !== null){
            var newIni = iniClean(data.ini), prevIni = (c[k] && iniClean(c[k].ini)) || iniClean((lsJSON('gn_ini') || {})[k]);
            c[k] = { code: r.code, ini: String(data.ini || '').slice(0, 3), hi: data.hi && typeof data.hi === 'object' ? data.hi : {} };
            if(newIni.length >= 2 && newIni !== prevIni) setTimeout(function(){ try{ tagOldScores(); }catch(e){} }, 0);
            if(newIni.length >= 2 && prevIni && prevIni !== newIni){
              try{ LS.setItem(LHI, JSON.stringify(c)); }catch(e){}
              renameIni(prevIni, newIni, k);
              var gm = lsJSON('gn_ini'); if(gm && gm[k] && gm[k] !== newIni){ gm[k] = newIni; try{ LS.setItem('gn_ini', JSON.stringify(gm)); }catch(e){} noteWrite('gn_ini'); }
            }
            if(bk !== null){ c[k].bank = bk; c[k].bankAt = Number(data.at) || Date.now(); bankPendingDrop(r.code, c[k].bankAt); }
          }
          else delete c[k];
          try{ LS.setItem(LHI, JSON.stringify(c)); }catch(e){}
          unmarkRejected(r.code, data.rejected || []);
          // links made before every past game went across (older records, long backlogs): send them once more
          if(!r.bf){ linkBackfill(r.name, r.code, { all: true, rejected: data.rejected || [] }); var L3 = linksGet(); if(L3.others[k]){ L3.others[k].bf = 1; try{ LS.setItem('fgh_links', JSON.stringify(L3)); }catch(e){} } }
        }).catch(function(e){ console.warn('[links] read failed', r.code, e); }));
      });
      jobs.push(flushOutbox());
      jobs.push(linkNotes());
      // scores that reached this device from your other devices: publish them too
      if(l.own && l.own.code && LS.getItem('fgh_link_pub') !== pubSig()) jobs.push(linkPublish());
      return Promise.all(jobs);
    }).catch(function(e){ console.warn('[links] poll failed', e); }).then(function(){
      _linkBusy = false; linkEvent(); pendWatch();
      if(_pollAgain){ _pollAgain = false; return linkPoll(true); }
    });
  }
  // Someone said "Not me" to a game you recorded: it stays in your history, just no longer linked to them
  function unmarkRejected(code, rejected){
    if(!rejected.length) return;
    for(var i = 0; i < LS.length; i++){
      var k = LS.key(i); if(!k || k.indexOf('gh_') !== 0) continue;
      var list = lsJSON(k); if(!Array.isArray(list)) continue;
      var changed = false;
      list.forEach(function(e){
        if(!e || rejected.indexOf(e._id) < 0) return;
        (e.players || []).forEach(function(p){ if(p && p.link === code){ delete p.link; p.unlinked = true; changed = true; } });
      });
      if(changed){ try{ LS.setItem(k, JSON.stringify(list)); }catch(e){} noteWrite(k); }
    }
  }
  function linkPending(){ return _pending.slice(); }
  function inboxRef(id){ var l = linksGet(); return l.own ? linkCol().doc(l.own.code).collection('inbox').doc(id) : null; }
  function linkAccept(id){
    var it = _pending.filter(function(x){ return x.id === id; })[0]; if(!it) return Promise.resolve();
    fileGame(it); _pending = _pending.filter(function(x){ return x.id !== id; }); linkEvent();
    return ensureFirebase().then(function(){ var r = inboxRef(id); return r && r.delete(); }).catch(function(){});
  }
  function rejectId(id){
    var l = linksGet(); if(!l.own) return Promise.resolve();
    return ensureFirebase().then(function(){ return linkCol().doc(l.own.code).update({ rejected: firebase.firestore.FieldValue.arrayUnion(id) }); });
  }
  function linkDecline(id){
    _pending = _pending.filter(function(x){ return x.id !== id; }); linkEvent();
    return rejectId(id).then(function(){ var r = inboxRef(id); return r && r.delete(); }).catch(function(e){ console.warn('[links] decline', e); });
  }
  // "Not me" on a game already in your history
  function linkNotMe(key, e){
    var GH = window.GameHistory; if(GH && GH.remove) GH.remove((function(){ var o = {}; o[key] = [GH.idOf(key, e)]; return o; })());
    try{ tableBank(e, true); }catch(err){ console.warn('[links] bankroll', err); }   // a bankroll change from it is taken back
    return e && e._id ? rejectId(e._id).catch(function(err){ console.warn('[links] not me', err); }) : Promise.resolve();
  }

  // ── Parents ───────────────────────────────────────────────────────────
  // A parent and child are linked players first. The parent types the child's PIN (they can sign in to the child's
  // account anyway), which proves it and lets the parent's devices reach the child's account; then the child accepts
  // on theirs. The child's account doc holds pc {parents: {code: {name, h, at}}, ask: {code: {name, h, at}}, cats,
  // games, timer, at}. Only parents write it (and the child, to answer a request, or with a parent's PIN typed on the
  // lock screen), always as a whole in a transaction, and the child's own saves never include it, so neither side
  // overwrites the other. h is a hash of the parent's code and PIN, so the child's devices can check a parent's PIN
  // offline. The child's devices keep a copy (fgh_pc) from every sync; a note in the child's inbox ("pc:") makes them
  // fetch it at once. The parent's side lists children in gn_kids {code: {pin, name, at}}, a setting that syncs.
  var PC_KEY = 'fgh_pc';
  function cleanPc(pc){
    if(!pc || typeof pc !== 'object') return null;
    var o = { parents: {}, ask: {}, cats: [], games: [], timer: null, at: Number(pc.at) || 0 };
    ['parents', 'ask'].forEach(function(f){ var m = pc[f]; if(m && typeof m === 'object') Object.keys(m).forEach(function(c){ var r = m[c]; if(CODE_RE.test(c) && r && typeof r === 'object') o[f][c] = { name: String(r.name || 'Parent').slice(0, 40), h: String(r.h || ''), at: Number(r.at) || 0 }; }); });
    if(Array.isArray(pc.cats)) o.cats = pc.cats.filter(function(x){ return typeof x === 'string'; });
    if(Array.isArray(pc.games)) o.games = pc.games.filter(function(x){ return typeof x === 'string'; });
    var t = pc.timer; if(t && typeof t === 'object' && Number(t.end)) o.timer = { end: Number(t.end), start: Number(t.start) || 0, mins: Number(t.mins) || 0, lock: !!t.lock, cut: !!t.cut, by: String(t.by || '').slice(0, 40) };
    return Object.keys(o.parents).length || Object.keys(o.ask).length ? o : null;
  }
  function pcLocal(){ return cleanPc(lsJSON(PC_KEY)); }
  function pcStore(pc){
    var was = LS.getItem(PC_KEY), now = pc ? JSON.stringify(pc) : null; if(was === now) return;
    try{ if(now) LS.setItem(PC_KEY, now); else LS.removeItem(PC_KEY); }catch(e){}
    try{ document.dispatchEvent(new CustomEvent('fghpc')); }catch(e){}
    setTimeout(pendWatch, 0);
  }
  function takePc(remote){
    // a child on Google: the controls live on the PIN kept for them (looked at once this sync's settings are on the device)
    if(isGoogle()){ setTimeout(function(){ if(pcPin()){ pcPull(); kidMirror(); } }, 0); return; }
    if(remote && !remote.moved) pcStore(cleanPc(remote.pc));
  }
  // A child's account that moved to Google sign-in keeps its PIN as the family's link to it: the PIN's doc holds
  // {moved, to: 'google', kid: true, pc, links: {own}, label, prefs (play time only)}, is never given up, and takes
  // writes to pc (from parents and the child, as before) and to label and prefs (the child's devices, so a parent still
  // sees their play time). The Google account knows that PIN by the synced setting gn_pc_pin.
  function kidDoc(x){ return !!x && (!x.moved || (x.to === 'google' && x.kid === true)); }
  function pcPin(){ if(isPinAcct()) return pin(); var p = LS.getItem('gn_pc_pin'); return isGoogle() && /^[0-9]{4}$/.test(p || '') ? p : null; }
  function playPrefs(){
    var r = lsJSON(PREFS_AT) || {}, o = {};
    Object.keys(r).forEach(function(k){ if(/^gn_(usage|usegame)_/.test(k) && r[k] && typeof r[k] === 'object') o[k] = { v: typeof r[k].v === 'string' ? r[k].v : null, at: Number(r[k].at) || 0 }; });
    return o;
  }
  var _kidMir = 0, _kidMirSig = '';
  function kidMirror(){
    var p = pcPin(); if(!p || !isGoogle() || Date.now() - _kidMir < 120000) return;
    stampPrefs();
    var body = { label: label() || null, prefs: playPrefs() }, sig = JSON.stringify(body); if(sig === _kidMirSig) return;
    _kidMir = Date.now();
    ensureFirebase().then(function(){
      return pinRef(p).update({ label: body.label, prefs: body.prefs, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
    }).then(function(){ _kidMirSig = sig; }, function(e){ console.warn('[parents] play time', e && (e.code || e.message)); });
  }
  function pcHash(code, p){
    try{
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode('fgh-parent|' + code + '|' + p)).then(function(h){
        return Array.prototype.map.call(new Uint8Array(h), function(x){ return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 32);
      }, function(){ return ''; });
    }catch(e){ return Promise.resolve(''); }
  }
  function pinRef(p){ return _fb.db.collection('pins').doc(p); }
  function ownCode(){ var l = linksGet(); return l.own && l.own.code || null; }
  function codeOfDoc(x){ return x && x.links && x.links.own && x.links.own.code || null; }
  // change an account's pc in one transaction: fn(pc) edits it (return false: nothing to save); resolves to the new pc
  function pcEdit(p, fn){
    return ensureFirebase().then(function(){
      var ref = pinRef(p);
      return _fb.db.runTransaction(function(t){
        return t.get(ref).then(function(d){
          var x = d.exists ? d.data() || {} : null;
          if(!kidDoc(x)) throw Object.assign(new Error('That account moved to a new PIN.'), { code: 'moved' });
          var pc = cleanPc(x.pc) || { parents: {}, ask: {}, cats: [], games: [], timer: null, at: 0 };
          if(fn(pc, x) === false) return cleanPc(pc);
          pc.at = Date.now();
          var keep = Object.keys(pc.parents).length || Object.keys(pc.ask).length;
          t.update(ref, { pc: keep ? pc : firebase.firestore.FieldValue.delete(), updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
          return keep ? pc : null;
        });
      });
    });
  }
  // the child's side: fetch your controls now (a parent changed them)
  var _pcPulling = null;
  function pcPull(){
    if(!isPin()) return Promise.resolve(null);
    if(_pcPulling) return _pcPulling;
    var p = pcPin(); if(isGoogle() && !p) return Promise.resolve(pcLocal());
    _pcPulling = ensureFirebase().then(function(){ return isGoogle() ? pinRef(p).get() : cloudRef().get(); }).then(function(d){
      var x = d.exists ? d.data() || {} : {}; if(kidDoc(x)) pcStore(cleanPc(x.pc)); return pcLocal();
    }).catch(function(e){ console.warn('[parents] pull', e); return pcLocal(); }).then(function(r){ _pcPulling = null; return r; });
    return _pcPulling;
  }
  // the child answers a parent's request (any of the child's devices)
  function parentAnswer(code, yes){
    var own = linksGet().own, p = pcPin();
    if(!p) return Promise.reject(new Error('Sign in first.'));
    return pcEdit(p, function(pc){
      var a = pc.ask[code]; if(!a) { if(yes) throw new Error('That request was taken back.'); return false; }
      delete pc.ask[code];
      if(yes) pc.parents[code] = { name: a.name, h: a.h, at: Date.now() };
    }).then(function(pc){
      pcStore(pc);
      if(!own || !own.code) return pc;
      return sendNote(code, yes ? 'pok' : 'pno', own).catch(function(){})
        .then(function(){ return linkCol().doc(own.code).collection('inbox').doc(noteId('par', code)).delete().catch(function(){}); })
        .then(function(){ return pc; });
    });
  }
  // a parent's PIN typed on the child's lock screen: right PIN, and the timer is off on every device
  function pcUnlock(p){
    var pc = pcLocal(); if(!pc || !/^[0-9]{4}$/.test(p || '')) return Promise.resolve(false);
    var codes = Object.keys(pc.parents);
    return Promise.all(codes.map(function(c){ return pc.parents[c].h ? pcHash(c, p).then(function(h){ return h === pc.parents[c].h ? c : null; }) : null; })).then(function(r){
      var hit = r.filter(Boolean)[0]; if(hit) return hit;
      if(typeof navigator !== 'undefined' && navigator.onLine === false) return null;
      // (a parent who changed their PIN since: the cloud knows)
      return ensureFirebase().then(function(){ return pinRef(p).get(); }).then(function(d){ var x = d.exists ? d.data() || {} : {}, c = codeOfDoc(x); return c && !x.moved && pc.parents[c] ? c : null; }).catch(function(){ return null; });
    }).then(function(code){
      if(!code) return false;
      var t = pc.timer; if(t) try{ LS.setItem('fgh_pc_ok', String(t.start || t.end)); }catch(e){}
      if(pcPin()) pcEdit(pcPin(), function(x){ if(!x.timer) return false; x.timer = null; }).then(function(n){ pcStore(n); }).catch(function(e){ console.warn('[parents] unlock', e); });
      return true;
    });
  }
  // The parent's side. A parent who moved to Google sign-in keeps their old PIN as the code that opens their
  // child's lock screen (gn_parent_code, a synced setting)
  function parentPin(){ return isPinAcct() ? pin() : LS.getItem('gn_parent_code') || null; }
  function kidsGet(){ var k = lsJSON('gn_kids'); return k && typeof k === 'object' && !Array.isArray(k) ? k : {}; }
  function kidsSet(k){ try{ if(Object.keys(k).length) LS.setItem('gn_kids', JSON.stringify(k)); else LS.removeItem('gn_kids'); }catch(e){} noteWrite('gn_kids'); }
  function kidNews(code, yes, who){
    inboxAdd({ id: 'kid:' + code + ':' + (yes ? 1 : 0) + ':' + inboxDay(), k: 'kid', yes: !!yes, name: (kidsGet()[code] || {}).name || who || '' });
    try{ window.dispatchEvent(new CustomEvent('fghkids', { detail: { code: code, yes: yes, name: (kidsGet()[code] || {}).name || who || '' } })); }catch(e){}
  }
  // ask to be this linked player's parent, with their PIN
  function kidAsk(code, p, name){
    var own = linksGet().own;
    if(!isPin()) return Promise.reject(new Error('Sign in with your PIN first.'));
    if(!/^[0-9]{4}$/.test(p || '')) return Promise.reject(new Error('A PIN is 4 digits.'));
    if(p === pin()) return Promise.reject(new Error('That’s your own PIN.'));
    if(!parentPin()) return Promise.reject(new Error('Parent controls need a PIN account for now.'));
    if(!own || !own.code) return Promise.reject(new Error('Share your profile once first (Share my profile).'));
    return ensureFirebase().then(function(){ return pinRef(p).get(); }).then(function(d){
      var x = d.exists ? d.data() || {} : null;
      if(!kidDoc(x) || codeOfDoc(x) !== code) throw new Error('That isn’t ' + name + '’s PIN.');
      return pcHash(own.code, parentPin());
    }).then(function(h){
      var me = myName() || label() || 'Parent';
      return pcEdit(p, function(pc){ if(pc.parents[own.code]) { pc.parents[own.code].h = h; return; } pc.ask[own.code] = { name: me, h: h, at: Date.now() }; });
    }).then(function(pc){
      var K = kidsGet(); K[code] = { pin: p, name: String(name).slice(0, 40), at: Date.now() }; kidsSet(K);
      return sendNote(code, pc && pc.parents[own.code] ? 'pc' : 'par', own).catch(function(){}).then(function(){ return pc && pc.parents[own.code] ? 'on' : 'ask'; });
    });
  }
  // a child's account as their parent sees it: where the request stands, their controls and settings (play time)
  function kidRead(code){
    var k = kidsGet()[code], me = ownCode(); if(!k) return Promise.reject(new Error('Not set up'));
    return ensureFirebase().then(function(){ return pinRef(k.pin).get(); }).then(function(d){
      var x = d.exists ? d.data() || {} : null;
      if(!kidDoc(x) || codeOfDoc(x) !== code) return { state: 'pin' };   // their PIN changed: ask for the new one
      var pc = cleanPc(x.pc);
      return { state: pc && pc.parents[me] ? 'on' : pc && pc.ask[me] ? 'ask' : 'off', pc: pc, prefs: x.prefs || {}, label: x.label || '' };
    });
  }
  // change a child's controls (as one of their parents), then nudge their devices
  function kidEdit(code, fn){
    var k = kidsGet()[code], own = linksGet().own; if(!k || !own || !own.code) return Promise.reject(new Error('Not set up'));
    return pcHash(own.code, parentPin()).then(function(h){
      return pcEdit(k.pin, function(pc){
        var me = pc.parents[own.code]; if(!me) throw Object.assign(new Error('You’re not ' + k.name + '’s parent here anymore.'), { code: 'off' });
        me.h = h; me.name = myName() || me.name; return fn(pc);
      });
    }).then(function(pc){ sendNote(code, 'pc', own).catch(function(){}); return pc; });
  }
  // stop being their parent (or take back a request): their controls go once no parent is left
  function kidEnd(code){
    var k = kidsGet()[code], own = linksGet().own;
    function forget(){ var K = kidsGet(); delete K[code]; kidsSet(K); }
    if(!k || !own || !own.code){ forget(); return Promise.resolve(); }
    return pcEdit(k.pin, function(pc){
      var had = pc.parents[own.code] || pc.ask[own.code]; if(!had) return false;
      delete pc.parents[own.code]; delete pc.ask[own.code];
      if(!Object.keys(pc.parents).length){ pc.cats = []; pc.games = []; pc.timer = null; }
    }).catch(function(e){ if(e && e.code !== 'moved') throw e; }).then(function(){
      forget();
      return sendNote(code, 'pc', own).catch(function(){});
    });
  }

  // ── Move a PIN account to Google sign-in ──────────────────────────────
  // Everything the PIN holds (scores, history, saved games, settings, links, decks) goes to the Google account and this
  // device switches to it; online tables follow (their seats carry the new account tag). Then the PIN is given up: it
  // keeps only a moved mark, so devices still on it are signed out and told to sign in with Google, and after 30 days
  // anyone can take it. A child's account (a parent looks after it) moves too, and keeps its PIN as the family's link
  // to it (kidDoc above): never given up, so the parent controls carry on. onStep(name) reports progress:
  // sync, google, copy, games, tables, free.
  function moveToGoogle(onStep){
    function fail(msg, code){ return Promise.reject(Object.assign(new Error(msg), { code: code })); }
    function step(n){ try{ if(onStep) onStep(n); }catch(e){} }
    if(!isPinAcct()) return fail('Sign in with your PIN first.', 'signin');
    if(typeof navigator !== 'undefined' && navigator.onLine === false) return fail('You’re offline. Connect to move your account.', 'offline');
    var p = pin();
    step('sync');
    return syncNow().then(function(r){
      if(!r || !r.ok) throw Object.assign(new Error('Couldn’t sync your account first. Check your connection and try again.'), { code: 'sync' });
      if(!isPinAcct() || pin() !== p) throw Object.assign(new Error('This device was signed out of that PIN.'), { code: 'signin' });
      return stSync(true);
    }).then(function(){ step('google'); return googleAuth('move', { pin: p }); })
      .then(function(u){ return moveFinish(p, u, onStep); });
  }
  function isKidAcct(){ var pc = pcLocal(); return !!(pc && (Object.keys(pc.parents).length || Object.keys(pc.ask).length)); }
  function moveFinish(p, u, onStep){
    function step(n){ try{ if(onStep) onStep(n); }catch(e){} }
    if(!isPinAcct() || pin() !== p) return Promise.reject(Object.assign(new Error('This device isn’t signed in with that PIN any more.'), { code: 'signin' }));
    var key = 'g:' + u.uid, oldSpace = curSpace(), FV, kid = false;
    function backToPin(){ LS.setItem(MODE_KEY, 'pin'); LS.setItem(PIN_KEY, p); LS.removeItem(UID_KEY); LS.removeItem(GMAIL_KEY); LS.setItem(SPACE_KEY, oldSpace); _gOk = null; }
    step('copy');
    return loadFirebase().then(function(){
      FV = firebase.firestore.FieldValue;
      return _fb.db.doc('users/' + u.uid).get();
    }).then(function(d){
      // a Google account that already holds things (signed in with it before): the two come together
      if(d.exists) writeSnapshotToLocal(mergeSnapshots(scanLocal(), remoteOf(d.data() || {})));
      // a parent: their child's lock screen still opens with this PIN
      if(Object.keys(kidsGet()).length && !LS.getItem('gn_parent_code')) LS.setItem('gn_parent_code', p);
      // a child: the Google account keeps their PIN as the link their parents reach (a setting that syncs)
      kid = isKidAcct(); if(kid) LS.setItem('gn_pc_pin', p);
      // this device switches to the Google account (its things become that account's space here)
      LS.removeItem(STASH + spaceOf(key));
      LS.setItem(MODE_KEY, 'google'); LS.setItem(UID_KEY, u.uid); LS.removeItem(PIN_KEY); LS.setItem(SPACE_KEY, spaceOf(key));
      if(u.email) LS.setItem(GMAIL_KEY, u.email); else LS.removeItem(GMAIL_KEY);
      LS.removeItem(GEN_KEY); LS.removeItem(SIG_KEY); LS.removeItem(PARTS_KEY);
      _gOk = null;
      stampPrefs();
      return pushNow({ force: true }).then(function(){ return _fb.db.doc('users/' + u.uid).get(); }).then(function(x){
        if(!x.exists) throw new Error('The Google account’s copy didn’t save');
      }).catch(function(err){ backToPin(); throw err; });
    }).then(function(){ step('games'); return stCopy('pins/' + p, 'users/' + u.uid); })
      .then(function(){ var so = stLoad(); so.sent = {}; so.ts = 0; stSave(so); return stSync(true); })
      .then(function(){ step('tables'); return Promise.all([tagOf(p), tagOf(key)]); })
      .then(function(t){
        try{ LS.setItem('fgh_acct_tag', JSON.stringify({ k: spaceOf(key), t: t[1] })); }catch(e){}
        return retag(t[0], t[1]);
      })
      .then(function(){
        step('free');
        var own = linksGet().own;
        var mark = kid ? { moved: true, to: 'google', kid: true, links: { own: own && own.code ? { code: own.code } : null }, label: label() || null, prefs: playPrefs(), updatedAt: FV.serverTimestamp() }
          : { moved: true, to: 'google', updatedAt: FV.serverTimestamp() };
        var ref = _fb.db.doc('pins/' + p);
        // a child: the parents' controls stay on the PIN as they are in the cloud right now
        return (kid ? _fb.db.runTransaction(function(t){
          return t.get(ref).then(function(d){ var pc = cleanPc(d.exists && (d.data() || {}).pc) || pcLocal(); if(pc) mark.pc = pc; t.set(ref, mark); });
        }) : ref.set(mark))
          .then(function(){ return stWipe('pins/' + p).catch(function(e){ console.warn('[sync] the old PIN’s saved games stay for now', e && e.message); }); })
          .then(function(){ return true; }, function(e){ console.warn('[sync] could not give up the old PIN', e && (e.code || e.message)); return false; });
      })
      .then(function(freed){
        ssSet(PULL_KEY, String(Date.now()));
        dlog('sync', 'Moved the account from its PIN to Google sign-in' + (freed ? '' : ' (the PIN is still held)'));
        setStatus('synced');
        try{ document.dispatchEvent(new CustomEvent('fghsync:updated')); }catch(e){}
        if(kid) setTimeout(pcPull, 0);
        return { ok: true, email: u.email || '', freed: freed, pin: p, kid: kid };
      });
  }
  // a cloud copy read straight from its document (the shape pullCloud gives)
  function remoteOf(d){
    return { hi: hiFromFirestore(d.hi||{}), gh: d.gh||{}, label: d.label||null, labelAt: d.labelAt||null, bank: typeof d.bank === 'number' && isFinite(d.bank) ? d.bank : null, rklists: d.rklists||null, favs: d.favs||null, favsAt: d.favsAt||null, lorc: d.lorcana||null, avatars: d.avatars||null, ghDel: d.ghDel||null, links: d.links||null, players: d.players||null, prefs: d.prefs||null, prog: d.prog||null, pc: d.pc||null, isNew: false };
  }
  // An account's tag on online tables: a slow one-way hash of its PIN (or g:<uid>), never the key itself. kit.js,
  // turnnet.js, Chess and Lorcana work out the same one.
  function tagOf(k){
    var c = window.crypto && window.crypto.subtle;
    if(!k || !c || typeof TextEncoder === 'undefined') return Promise.resolve(null);
    var enc = new TextEncoder();
    return c.importKey('raw', enc.encode(k), 'PBKDF2', false, ['deriveBits']).then(function(key){
      return c.deriveBits({ name: 'PBKDF2', salt: enc.encode('fgh-online-account'), iterations: 150000, hash: 'SHA-256' }, key, 64);
    }).then(function(b){ return Array.prototype.map.call(new Uint8Array(b), function(x){ return ('0' + x.toString(16)).slice(-2); }).join(''); }, function(){ return null; });
  }
  // the account's online tables carry its new tag (so "your turn" still finds them, and nobody who takes the old PIN does)
  function retag(from, to){
    if(!from || !to || from === to) return Promise.resolve(0);
    var db = _fb.db, n = 0, jobs = [];
    jobs.push(db.collection('turnRooms').where('accts', 'array-contains', from).limit(50).get().then(function(q){
      return Promise.all(q.docs.map(function(d){
        var x = d.data() || {};
        n++;
        return d.ref.update({
          accts: (x.accts || []).map(function(a){ return a === from ? to : a; }),
          seats: (x.seats || []).map(function(st){ return st && st.acct === from ? Object.assign({}, st, { acct: to }) : st; })
        });
      }));
    }));
    ['chessRooms', 'lorcanaRooms'].forEach(function(c){
      ['host', 'guest'].forEach(function(seat){
        jobs.push(db.collection(c).where(seat + '.acct', '==', from).limit(40).get().then(function(q){
          return Promise.all(q.docs.map(function(d){ var u = {}; u[seat + '.acct'] = to; n++; return d.ref.update(u); }));
        }));
      });
    });
    return Promise.all(jobs.map(function(j){ return j.catch(function(e){ console.warn('[sync] an online table kept the old tag', e && (e.code || e.message)); }); })).then(function(){ return n; });
  }

  if(typeof document !== 'undefined') document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') linkPoll(); pendWatch(); });

  window.FGHSync = {
    mode: mode, pin: pin, label: label, isPin: isPin,
    // Google sign-in: isGoogle, the Google address, the account's key (PIN or g:<uid>), signing in, moving a PIN account
    isGoogle: isGoogle, gmail: gmail, acctKey: acctKey, signInWithGoogle: signInWithGoogle,
    // a Google sign-in's ID token for our own server (the AI flashcard maker checks who is asking); null for a PIN
    idToken: function(force){ return isGoogle() ? googleReady().then(function(u){ return u.getIdToken(!!force); }) : Promise.resolve(null); },
    googlePending: googlePending, googleResume: googleResume, moveToGoogle: moveToGoogle,
    // Firestore handle for features beyond the PIN doc (Lorcana online tables)
    db: function(){ return ensureFirebase().then(function(f){ return f.db; }); },
    // activity log (this device only): add a line, read it, the last sync's timing, clear it
    log: dlog,
    storeUse: storeUse,
    logGet: function(){ try{ var a = JSON.parse(LS.getItem(DLOG) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } },
    lastSync: function(){ try{ return JSON.parse(LS.getItem(DLAST) || 'null'); }catch(e){ return null; } },
    logClear: function(){ try{ LS.removeItem(DLOG); }catch(e){} },
    restQuery: restQuery, restFind: restFind,
    warm: function(){ return ensureFirebase().then(function(){ return true; }, function(){ return false; }); },   // load the cloud code early (the sign-in page)
    signInWithPin: signInWithPin, changePin: changePin, weakPin: weakPin, randomPin: randomPin,
    setLabel: setLabel,
    signOut: signOut,
    continueAsGuest: continueAsGuest,
    onReady: onReady,
    noteWrite: noteWrite,
    stSynced: function(){ return _stChain; },
    saveKeys: ST_SAVES,   // resolves once saved games and progress are up to date (or couldn't be)
    // parents and children (see Parents above)
    parents: { mine: pcLocal, pull: pcPull, answer: parentAnswer, unlock: pcUnlock, isKid: isKidAcct },
    kids: { list: kidsGet, ask: kidAsk, read: kidRead, edit: kidEdit, end: kidEnd },
    syncNow: syncNow, freshNow: freshNow,
    syncStatus: syncStatus,
    onStatusChange: onStatusChange,
    pullCloudRaw: pullCloudRaw,
    forceOverwriteLocal: forceOverwriteLocal,
    forceOverwriteCloud: forceOverwriteCloud,
    // player links
    linkShare: linkShare, linkNewCode: linkNewCode, linkSetAsk: linkSetAsk, linkPublish: linkPublishSoon,
    linkAdd: linkAdd, linkRemove: linkRemove, linkCancel: linkCancel, linkOf: linkOf, links: linksGet,
    initials: myInitials, setInitials: setInitials, renameIni: renameIni, tagOldScores: tagOldScores, linkHi: linkHi, linkPublishSoon: linkPublishSoon,
    linkMark: linkMark, linkSend: linkSend, linkBackfill: linkBackfill, linkPoll: linkPoll,
    linkPending: linkPending, linkAccept: linkAccept, linkDecline: linkDecline, linkNotMe: linkNotMe,
    inboxList: inboxList, inboxAdd: inboxAdd, inboxRead: inboxRead, linkReqs: linkReqs, linkReqInfo: linkReqInfo, linkReqAccept: linkReqAccept, linkReqDecline: linkReqDecline, linkWatch: linkWatch, linkPeek: linkPeek,
    linkBank: linkBank, bankRemote: bankRemote, _fileGame: fileGame,
    hiReset: HI_RESET, hiKeep: hiKeep,
    _scanLocal: scanLocal, _myHi: myHi, _mergeHi: mergeHi, _hiFromFirestore: hiFromFirestore
  };
  // a demo: nothing goes to linked players, the inbox or the cloud (each call is noted for the demo's own check)
  if(DEMO) ['linkSend', 'linkMark', 'linkPublish', 'linkPublishSoon', 'linkPoll', 'linkBackfill', 'bankRemote', 'inboxAdd', 'inboxRead', 'syncNow', 'forceOverwriteCloud', 'forceOverwriteLocal', 'setLabel'].forEach(function(f){
    window.FGHSync[f] = function(){ SBX.blocked.push(f); return f === 'bankRemote' ? false : f === 'syncNow' ? Promise.resolve() : undefined; };
  });

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
