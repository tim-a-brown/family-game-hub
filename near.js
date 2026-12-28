// ═══════════════════════════════════════════════════════════════════════════
// near.js: Game Night between devices that are next to each other, with no internet (window.Nearby).
// Tim, 2026-12-27: "a Bluetooth-based online game mode or something like that we could play while on an airplane, even
// if we're not connected to the Wi-Fi on the airplane, between 2 or more devices".
//
// A web page can't link two iPhones by itself. The Game Night app for iPhone and iPad (ios/) can: it holds these same
// pages, finds the other devices over Apple's peer-to-peer Wi-Fi (Wi-Fi switched on, no network needed) and hands
// text between them. It puts window.NearLink in every page and loads this file right after. In a browser there is no
// NearLink, so window.Nearby doesn't exist and nothing here runs.
//
// THE LINK (window.NearLink), by the app or by a test:
//   NearLink.post(o)    to the link:   {t:'start', id, name} · {t:'send', to, s, u} (u: only the newest matters) ·
//                       {t:'scan', on} (look for more devices) · {t:'kick', id} (the link has gone quiet: make it again) ·
//                       {t:'awake', on} (at a table: the screen stays on, a locked phone can't be reached)
//   NearLink.on(o)      from the link: {t:'peers', l:[ids]} (after start) · {t:'up', id} · {t:'down', id} · {t:'m', f:id, s}
//
// THE TABLES. Every device keeps a copy of every table (the same documents Firestore holds online) and one device, the
// table's keeper (own), says what happens at it: the others send it their change, made on the copy they had, and it
// takes the change or answers with the newer table (compare and set). The keeper sends each new version to everybody.
//   - A keeper that goes away (screen locked, app closed, out of range for 4 s) loses the job to the first of the
//     people at the table who are still here (by device id), so any player can leave, the one who opened it too.
//   - Two copies that went separate ways: the one with more moves wins, then the newer keeper (cmp).
//   - Copies are kept on the device, so a table is still there after the app was closed.
//   - A device that two others can both reach passes messages on when they can't reach each other.
//
// API
//   Nearby.store         a TurnNet store (turnnet.js): every turn-based game
//   Nearby.transport     an online.js transport: live games (the messages go straight across, online.js RelayPeer)
//   Nearby.has(code)     is this a nearby table?
//   Nearby.tables(game)  tables with a seat free: [{id, code, at, live, playing, n, max, who, href}] as home lists them
//   Nearby.turns()       tables you sit at, as Kit.netTurns lists them
//   Nearby.people()      the devices here now: [{id, name}]
//   Nearby.watch(fn)     something of the above changed; returns off()
//   Nearby.ring(name)    who is here, drawn: your face, waves, the others around it
//   Nearby.offline()     true with no internet
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (window.Nearby) return;
  if (window.parent !== window) { try { if (parent.Nearby) window.Nearby = parent.Nearby; } catch (e) {} return; }   // (a setup in home's sheet)
  var L = window.NearLink; if (!L) return;
  var LS = window.localStorage, KEY = 'near_tables_dev', V = 1;
  var QUIET = 8000, PING = 2500, WAIT = 4000, ASK = 2500;   // a link silent this long is gone; a beat; the wait before the keeper is replaced; the wait for an answer
  function get(k, d) { try { var v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }

  // ── This device: online.js's id, so a seat is the same device either way ──
  var me = get('online_dev', null);
  if (!/^[a-z0-9]{8,12}$/.test(me || '')) { me = Math.random().toString(36).slice(2, 10).padEnd(8, '0'); try { LS.setItem('online_dev', JSON.stringify(me)); } catch (e) {} }
  function myName() { var n = ''; try { n = (LS.getItem('my_name') || '').trim(); } catch (e) {} return n || (get('tn_me', {}) || {}).name || ''; }

  // ── The devices here ──
  var P = {}, subs = [], T0 = Date.now(), lost = {};   // P[id] = {heard, name, peers, nap}
  function here(id) { var p = P[id]; return !!p && !p.nap && Date.now() - p.heard < QUIET; }
  function live() { return Object.keys(P).filter(here); }
  // a device that can reach the one asked for: itself, or one that hears it
  function way(id) { if (here(id)) return id; if (P[id] && P[id].nap) return null; return live().filter(function (x) { return (P[x].peers || []).indexOf(id) >= 0; })[0] || null; }
  function lostAt(id) { if (way(id)) { delete lost[id]; return 0; } return lost[id] || (lost[id] = P[id] ? Math.min(Date.now(), P[id].nap || P[id].heard) : T0); }
  function send(id, o, u) { try { L.post({ t: 'send', to: id, s: JSON.stringify(o), u: !!u }); } catch (e) {} }
  function all(o, but) { live().forEach(function (id) { if (id !== but) send(id, o); }); }
  var sigPeople = '';
  function changed() { subs.slice().forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }
  function people() { return live().map(function (id) { return { id: id, name: P[id].name || '' }; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }); }
  function peopleCheck() { var s = JSON.stringify(people()); if (s !== sigPeople) { sigPeople = s; all({ t: 'p', n: myName(), p: live() }); changed(); } }   // (the others hear at once who can be reached through here)

  // ── The tables: R[key] = {d: the document, ep, v, own, del, at}. key: 't:CODE' (turnnet.js), 'r:CODE' (online.js) ──
  var R = {}, saveT = 0;
  (function () {
    var o = get(KEY, {}), now = Date.now();
    Object.keys(o).forEach(function (k) { var r = o[k];
      if (r && k.charAt(0) === 'r' && r.own === me && !r.del) r = { d: null, del: true, own: me, ep: r.ep, v: (r.v || 0) + 1, at: now };   // (a live table lives in its page: this one has just opened)
      var age = now - (r && r.at || 0); if (!r || age > (r.del || r.d && r.d.status === 'closed' ? 36e5 : 7 * 864e5) || k.charAt(0) === 'r' && age > 6e5) return; R[k] = r; });
  })();
  function save() {
    clearTimeout(saveT); saveT = 0;
    var ks = Object.keys(R).sort(function (a, b) { return (R[b].at || 0) - (R[a].at || 0); }).slice(0, 24), o = {};
    ks.forEach(function (k) { o[k] = R[k]; });
    try { LS.setItem(KEY, JSON.stringify(o)); } catch (e) { try { ks.slice(6).forEach(function (k) { delete o[k]; }); LS.setItem(KEY, JSON.stringify(o)); } catch (e2) {} }
  }
  function saveSoon() { if (!saveT) saveT = setTimeout(save, 120); }
  window.addEventListener('pagehide', save);
  // (how far the game has got: TurnNet's g and seq; Chess's game and its list of moves)
  function rank(r) { var d = r.d || {}; return [r.del ? 1 : 0, d.g || d.game > 0 && d.game || 1, d.seq != null ? d.seq : (d.moves || []).length + (d.guest ? 1 : 0), r.ep || 1, r.v || 0]; }
  function seatsOf(d) { return !d ? [] : d.seats || [d.host, d.guest].filter(Boolean); }
  function cmp(a, b) { var x = rank(a), y = rank(b); for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return a.own === b.own ? 0 : a.own < b.own ? 1 : -1; }
  function stamp(r) { return r ? rank(r).join('.') + '.' + r.own : ''; }
  var W = {};   // the pages following one table: key -> [fn]
  function tell(k) { var d = R[k] && !R[k].del ? R[k].d : null; (W[k] || []).slice().forEach(function (f) { try { f(clone(d)); } catch (e) { console.error(e); } }); changed(); }
  function put(k, r, from) {
    R[k] = r; saveSoon();
    // everyone hears of it from here; a table passed on goes only to those the sender can't reach itself
    var known = from ? [from].concat(P[from] && P[from].peers || []) : [];
    live().forEach(function (id) { if (known.indexOf(id) < 0) send(id, { t: 'doc', k: k, r: r }); });
    tell(k);
  }
  function merge(k, r, from) { if (!r || !r.own || !/^[trc]:[A-Z]{4}$/.test(k)) return; if (!R[k] || cmp(r, R[k]) > 0) put(k, r, from); }
  function apply(k, p, take) {
    var r = R[k], d = r ? Object.assign({}, r.d) : {}; p = clone(p);
    Object.keys(p).forEach(function (f) {   // ('hb.g': a field inside a field, as Firestore's update has it)
      var i = f.indexOf('.'); if (i < 0) { d[f] = p[f]; return; }
      var a = f.slice(0, i); d[a] = Object.assign({}, d[a]); d[a][f.slice(i + 1)] = p[f];
    });
    put(k, { d: d, own: me, ep: r ? (r.ep || 1) + (take ? 1 : 0) : 1, v: r ? (r.v || 0) + 1 : 1, at: Date.now() });
  }

  // ── Asking another device, and its answer ──
  var Q = {}, qn = 0;
  function ask(id, o) {
    return new Promise(function (res) {
      var q = me + (++qn), t = setTimeout(function () { delete Q[q]; res(null); }, ASK);
      Q[q] = function (m) { clearTimeout(t); delete Q[q]; res(m); };
      o.q = q; send(id, o);
    });
  }
  // The people at the table who are here, first by device id: who keeps it when its keeper has gone
  function heir(r) {
    var c = seatsOf(r.d).filter(function (s) { return s && !s.bot && !s.left && s.dev && (s.dev === me || here(s.dev)); }).map(function (s) { return s.dev; }).sort();
    return c[0] || me;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // fn(document or null) -> the fields to change (a new table when there was none), null for nothing; may throw
  function tx(k, fn) {
    var t0 = Date.now();
    function step() {
      var r = R[k];
      if (!r || r.del) { var n = fn(null); if (n) { if (r) delete R[k]; apply(k, n); } return n || null; }
      if (r.own === me) { var p = fn(clone(r.d)); if (p) apply(k, p); return p || null; }
      var to = way(r.own), take = false;
      if (!to) {
        var left = WAIT - (Date.now() - lostAt(r.own));
        if (left > 0) return wait(Math.min(left, 300)).then(step);   // (a page loading, a screen waking: it may be back)
        to = heir(r); take = true;
        if (to === me) { var a = fn(clone(r.d)); if (a) apply(k, a, true); return a || null; }
      }
      if (Date.now() - t0 > 15000) throw new Error('Couldn’t reach the table. Try again.');
      var c = fn(clone(r.d)); if (!c) return null;
      return ask(to, { t: 'put', k: k, b: stamp(r), p: c, take: take }).then(function (m) {
        if (m && m.t === 'ok') { merge(k, m.r); return c; }
        var had = stamp(R[k]);
        if (m && m.r) merge(k, m.r); else if (m) send(to, { t: 'doc', k: k, r: R[k] });
        if (!m && P[to]) { P[to].heard = 0; peopleCheck(); }   // (no answer: as good as gone, until it's heard from)
        return wait(stamp(R[k]) !== had ? 30 + Math.random() * 60 : 350).then(step);   // (the same table and still no: who can reach whom is being sorted out)
      });
    }
    return Promise.resolve().then(step);
  }
  function putIn(id, m) {
    var r = R[m.k];
    function no() { send(id, { t: 'no', q: m.q, r: R[m.k] || null }); }
    if (!r || r.del) return no();
    if (r.own !== me) {
      var to = way(r.own);
      if (to && to !== id) { ask(to, { t: 'put', k: m.k, b: m.b, p: m.p }).then(function (a) { if (a && a.r) merge(m.k, a.r); send(id, a ? { t: a.t, q: m.q, r: a.r } : { t: 'no', q: m.q, r: R[m.k] }); }); return; }
      if (!m.take) return no();
    }
    if (stamp(r) !== m.b) return no();
    apply(m.k, m.p, r.own !== me);
    send(id, { t: 'ok', q: m.q, r: R[m.k] });
  }

  // ── Messages ──
  var inbox = {};   // online.js: code -> [{to, fn}]
  function have() { var o = {}; Object.keys(R).forEach(function (k) { o[k] = stamp(R[k]); }); return o; }
  function hello(id) { send(id, { t: 'hi', v: V, n: myName(), p: live(), have: have() }); }
  function heard(id) { var p = P[id] || (P[id] = { heard: 0, name: '', peers: [] }), was = here(id); p.heard = Date.now(); p.nap = 0; if (!was) { delete lost[id]; peopleCheck(); } return p; }
  function got(id, m) {
    var p = P[id] || (P[id] = { heard: 0, name: '', peers: [] });
    if (m.t === 'nap') { p.nap = Date.now(); peopleCheck(); return; }
    p = heard(id);
    if (m.t === 'hi' || m.t === 'p') {
      if (m.n != null) p.name = String(m.n).slice(0, 20); if (m.p) p.peers = m.p;
      if (m.t === 'p' && !p.hi) hello(id);   // (this page has just opened: the other end doesn't know it)
      if (m.have) {
        if (!m.re) { send(id, { t: 'hi', v: V, n: myName(), p: live(), have: have(), re: 1 }); }
        p.hi = 1;
        Object.keys(R).forEach(function (k) { if (m.have[k] !== stamp(R[k])) send(id, { t: 'doc', k: k, r: R[k] }); });   // (the newer one wins at the other end, cmp)
      }
      peopleCheck();
    } else if (m.t === 'doc') merge(m.k, m.r, id);
    else if (m.t === 'put') putIn(id, m);
    else if (m.t === 'ok' || m.t === 'no') { if (Q[m.q]) Q[m.q](m); }
    else if (m.t === 'sig') {
      if (m.m && m.m.to !== me) { if (here(m.m.to)) send(m.m.to, m, m.m.k === 'mu'); return; }   // (passed on)
      (inbox[m.c] || []).slice().forEach(function (x) { if (m.m && m.m.to === x.me) x.fn(m.m); });
    }
  }
  L.on = function (o) {
    if (!o) return;
    if (o.t === 'm') { var m; try { m = typeof o.s === 'string' ? JSON.parse(o.s) : o.s; } catch (e) { return; } if (m && o.f && o.f !== me) got(o.f, m); }
    else if (o.t === 'up') { heard(o.id).hi = 0; hello(o.id); }
    else if (o.t === 'down') { if (P[o.id]) { P[o.id].heard = 0; P[o.id].hi = 0; P[o.id].nap = P[o.id].nap || Date.now(); peopleCheck(); } }
    else if (o.t === 'peers') (o.l || []).forEach(function (id) { heard(id); hello(id); });
  };
  function beat() {
    if (document.hidden) return;
    var ids = Object.keys(P);
    ids.forEach(function (id) {
      send(id, { t: 'p', n: myName(), p: live() });
      if (!here(id) && !P[id].nap && Date.now() - (P[id].kicked || 0) > 10000 && Date.now() - P[id].heard > QUIET + 4000) { P[id].kicked = Date.now(); try { L.post({ t: 'kick', id: id }); } catch (e) {} }
    });
    peopleCheck(); scan(); stayOn();
  }
  // Looking for more devices slows the link down, so it stops while everyone at your table is here and playing
  var scanning = null;
  function scan() {
    var d = null, T = window.TurnNet && TurnNet._t; if (T && T.near && T.d && T.d.status === 'playing') d = T.d;
    var on = !(d && d.seats.length && d.seats.every(function (s) { return !s || s.bot || s.left || s.dev === me || here(s.dev); }));
    if (on !== scanning) { scanning = on; try { L.post({ t: 'scan', on: on }); } catch (e) {} }
  }
  var awake = false;
  function stayOn() {
    var T = window.TurnNet && TurnNet._t, on = !!(T && T.near && T.code || window.Online && Online.near && Online.near() && Online.current());
    if (on !== awake) { awake = on; try { L.post({ t: 'awake', on: on }); } catch (e) {} }
  }
  setInterval(beat, PING);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { save(); all({ t: 'nap' }); return; }
    T0 = Date.now(); lost = {};   // (back: nobody has been away from here yet)
    Object.keys(P).forEach(hello);
  });

  // ── For turnnet.js ──
  var store = {
    near: true,
    ready: function () { return true; }, pin: function () { return null; }, mine: function () { return Promise.resolve([]); },
    get: function (code) { var r = R['t:' + code]; return Promise.resolve(r && !r.del ? clone(r.d) : null); },
    del: function (code) { return tx('t:' + code, function (d) { return d ? { status: 'closed', at: Date.now() } : null; }); },
    tx: function (code, fn) { return tx('t:' + code, fn); },
    watch: function (code, cb) { return follow('t:' + code, cb); },
    open: function (game, cb) { return listing(function () { cb(open('t').filter(function (x) { return x.d.game === game; })); }); }
  };
  // Chess (games/chess.html) keeps its own tables: the same calls as its Firestore store
  var chess = {
    ready: store.ready, pin: store.pin, mine: store.mine,
    get: function (code) { var r = R['c:' + code]; return Promise.resolve(r && !r.del ? clone(r.d) : null); },
    set: function (code, d) { return tx('c:' + code, function () { return d; }); },
    update: function (code, p) { return tx('c:' + code, function (d) { return d ? p : null; }); },
    del: function (code) { return tx('c:' + code, function (d) { return d ? { status: 'closed', at: Date.now() } : null; }); },
    tx: function (code, fn) { return tx('c:' + code, fn); },
    watch: function (code, cb) { return follow('c:' + code, cb); },
    open: function (cb) { return listing(function () { cb(open('c')); }); }
  };
  function follow(k, cb) {
    var l = W[k] || (W[k] = []), dead = false, f = function (d) { if (!dead) cb(d); };
    l.push(f); setTimeout(function () { f(R[k] && !R[k].del ? clone(R[k].d) : null); }, 0);
    return function () { dead = true; var i = l.indexOf(f); if (i >= 0) l.splice(i, 1); };
  }
  function listing(fn) { var dead = false, sig = null, f = function () { if (dead) return; var s = JSON.stringify([Object.keys(R).map(function (k) { return k + stamp(R[k]); }), people()]); if (s !== sig) { sig = s; fn(); } }; subs.push(f); setTimeout(f, 0); return function () { dead = true; var i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; }
  // the tables whose people are here
  function open(kind) {
    return Object.keys(R).filter(function (k) { return k.charAt(0) === kind && !R[k].del && R[k].d; }).map(function (k) { return { code: k.slice(2), d: clone(R[k].d) }; }).filter(function (x) {
      var d = x.d; if (kind === 'r') return !!d.host && (d.host.dev === me || !!way(d.host.dev));
      return d.status === (kind === 'c' ? 'waiting' : 'open') && seatsOf(d).some(function (s) { return s && s.dev && (s.dev === me || !!way(s.dev)); });
    });
  }

  // ── For online.js ──
  var ok = Promise.resolve();
  var transport = {
    kind: 'near',
    rooms: function (game, cb) { return listing(function () { cb(open('r').filter(function (x) { return x.d.game === game; }).map(function (x) { return Object.assign({ code: x.code }, x.d); })); }); },
    create: function (code, data) { return Promise.resolve(data).then(function (d) { var r = R['r:' + code]; if (r && !r.del) throw new Error('taken'); delete R['r:' + code]; apply('r:' + code, d); }); },
    get: function (code) { var r = R['r:' + code]; return Promise.resolve(r && !r.del ? clone(r.d) : null); },
    update: function (code, p) { var r = R['r:' + code]; if (!r || r.del) return Promise.reject(new Error('No such table')); apply('r:' + code, p); return ok; },
    remove: function (code) { var k = 'r:' + code; if (R[k] && !R[k].del && R[k].own === me) put(k, { d: null, del: true, own: me, ep: R[k].ep, v: R[k].v + 1, at: Date.now() }); return ok; },
    watch: function (code, cb) { return follow('r:' + code, cb); },
    send: function (code, m) { var to = way(m.to); if (!to) return Promise.reject(new Error('That device isn’t nearby any more')); send(to, { t: 'sig', c: code, m: m }, m.k === 'mu'); return ok; },
    inbox: function (code, dev, fn) { var l = inbox[code] || (inbox[code] = []), x = { me: dev, fn: fn }; l.push(x); return function () { var i = l.indexOf(x); if (i >= 0) l.splice(i, 1); }; },
    ack: function () { return ok; }
  };

  // ── For the home screen and a game's setup ──
  function game(id) { var g = null; try { g = typeof findGame === 'function' ? findGame(id) : null; } catch (e) {} return g || { id: id, play: id }; }
  function tables(gid) {
    var out = [];
    open('t').forEach(function (x) {
      var d = x.d, h = d.seats[0] || {}, n = d.seats.filter(function (s) { return s && !s.bot; }).length;
      if (gid && d.game !== gid || d.seats.some(function (s) { return s && s.dev === me; }) || n >= (d.max || 2)) return;
      out.push({ id: d.game, code: x.code, at: d.at || 0, live: true, near: true, n: n, max: d.max || 2, who: h.name || 'Someone', href: file(d.game) + '?join=' + x.code });
    });
    if (!gid || gid === 'chess') open('c').forEach(function (x) {
      var h = x.d.host; if (!h || h.dev === me || x.d.guest) return;
      out.push({ id: 'chess', code: x.code, at: x.d.at || 0, live: true, near: true, n: 1, max: 2, who: h.name || 'Someone', href: 'chess.html?join=' + x.code });
    });
    open('r').forEach(function (x) {
      var d = x.d; if (gid && d.game !== gid || d.host.dev === me || d.status !== 'open' && d.status !== 'playing' || (d.n || 1) >= (d.max || 2) || Date.now() - (d.at || 0) > 90000) return;
      out.push({ id: d.game, code: x.code, at: d.at || 0, live: true, near: true, playing: d.status === 'playing', info: d.info || '', n: d.n || 1, max: d.max || 2, who: d.host.name || 'Someone', href: file(d.game) + '?online=1&join=' + x.code });
    });
    return out.sort(function (a, b) { return b.at - a.at; });
  }
  function file(id) { var g = game(id); return String(g.play || g.id || id).replace(/\.html.*$/, '') + '.html'; }
  function turns() {
    return Object.keys(R).filter(function (k) { return k.charAt(0) !== 'r' && !R[k].del && R[k].d && R[k].d.status === 'playing'; }).map(function (k) {
      if (k.charAt(0) === 'c') {
        var c = R[k].d, h = c.host.dev === me; if (!h && !(c.guest && c.guest.dev === me)) return null;
        var hw = (c.game || 1) % 2 === 1 ? !!c.hw : !c.hw, wt = (c.moves || []).length % 2 === 0;
        return { id: 'chess', code: k.slice(2), at: c.at || 0, mine: (hw === h) === wt, vs: (h ? c.guest : c.host).name, file: 'chess.html?online=1&room=' + k.slice(2), seat: h ? 'host' : 'guest', near: true };
      }
      var d = R[k].d, s = -1; d.seats.forEach(function (x, i) { if (x && x.dev === me && !x.bot && !x.left) s = i; });
      if (s < 0) return null;
      var turn = d.turn || [], mine = turn.indexOf(s) >= 0, up = turn.map(function (i) { return d.seats[i]; }).filter(function (x) { return x && !x.bot; })[0];
      return { id: d.game, code: k.slice(2), at: d.at || 0, mine: mine, vs: (mine || !up ? d.seats.filter(function (x, i) { return i !== s && x && !x.bot; }).map(function (x) { return x.name; }).join(', ') : up.name) || 'the computer', file: file(d.game) + '?online=1&room=' + k.slice(2), seat: s, tn: 1, near: true };
    }).filter(Boolean).sort(function (a, b) { return (b.mine - a.mine) || (b.at - a.at); });
  }

  function watch(fn) { subs.push(fn); return function () { var i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; }

  // Who is here, with no words: your face with waves going out from it, and the face of every device that hears you
  // around it (the lobby, Chess's table). It keeps itself up to date while it's on the page.
  var NCSS = '.nr{position:relative;width:min(230px,62vw);aspect-ratio:1;margin:20px auto 10px;}' +
    '.nr i{position:absolute;inset:0;border-radius:50%;border:2px solid var(--accent,#8b7cff);opacity:0;animation:nrw 3.6s cubic-bezier(.2,.6,.4,1) infinite;}.nr i:nth-child(2){animation-delay:1.2s}.nr i:nth-child(3){animation-delay:2.4s}' +
    '.nr.on i{border-color:var(--green,#3fb56b);}' +
    '@keyframes nrw{0%{transform:scale(.26);opacity:0}18%{opacity:.75}100%{transform:scale(1);opacity:0}}' +
    '.nr .avatar{position:absolute;left:50%;top:50%;width:26%;height:26%;margin:-13% 0 0 -13%;font-size:1.5rem;box-shadow:0 0 0 3px var(--bg,#14112a),0 0 0 6px var(--accent,#8b7cff);}' +
    '.nr .nr-p{position:absolute;left:50%;top:50%;width:0;height:0;transition:transform .6s cubic-bezier(.3,1.3,.5,1);}' +
    '.nr .nr-p .avatar{left:0;top:0;width:52px;height:52px;margin:-26px 0 0 -26px;font-size:1.2rem;box-shadow:0 0 0 3px var(--bg,#14112a),0 0 0 5px var(--green,#3fb56b);animation:nrp .5s cubic-bezier(.3,1.5,.5,1);}' +
    '@keyframes nrp{from{transform:scale(0)}}@media (prefers-reduced-motion:reduce){.nr i{animation:none;opacity:.35;}.nr i:nth-child(1){transform:scale(.45)}.nr i:nth-child(2){transform:scale(.72)}}';
  function ring(name) {
    if (!document.getElementById('nr-css')) { var s = document.createElement('style'); s.id = 'nr-css'; s.textContent = NCSS; document.head.appendChild(s); }
    var el = Kit.el('div', { class: 'nr', role: 'img' }, [Kit.el('i'), Kit.el('i'), Kit.el('i'), Kit.avatar.el(name || myName() || '?', null, Kit.color(0))]), at = {}, off = null, shown = false;
    function paint() {
      if (el.isConnected) shown = true; else if (shown) { if (off) off(); return; }
      var l = people(), keep = {}, R = el.clientWidth ? el.clientWidth * .41 : 92;
      el.classList.toggle('on', !!l.length);
      el.setAttribute('aria-label', l.length ? 'Nearby: ' + l.map(function (p) { return p.name || 'a device'; }).join(', ') : 'Looking for devices nearby');
      l.forEach(function (p, i) {
        var k = p.id + '|' + p.name, x = at[k]; keep[k] = 1;
        if (!x) { x = at[k] = Kit.el('div', { class: 'nr-p' }, [Kit.avatar.el(p.name || '?', null, Kit.color(i + 1))]); el.appendChild(x); }
        var a = -Math.PI / 2 + (l.length === 2 ? -Math.PI / 4 : 0) + i * 2 * Math.PI / l.length;
        x.style.transform = 'translate(' + (Math.cos(a) * R).toFixed(1) + 'px,' + (Math.sin(a) * R).toFixed(1) + 'px)';
      });
      Object.keys(at).forEach(function (k) { if (!keep[k]) { at[k].remove(); delete at[k]; } });
    }
    off = watch(paint);
    paint(); setTimeout(paint, 60);
    return el;
  }

  window.Nearby = {
    me: me, store: store, chess: chess, transport: transport, tables: tables, turns: turns, people: people,
    has: function (code) { code = String(code || '').toUpperCase(); return ['t:', 'r:', 'c:'].some(function (x) { var r = R[x + code]; return r && !r.del; }); },
    watch: watch, ring: ring,
    offline: function () { return navigator.onLine === false; },
    _r: R, _p: P
  };
  L.post({ t: 'awake', on: false }); L.post({ t: 'start', id: me, name: myName() });
})();
