// Weigh In, the rules (plain JSON, no page). A giant scale runs between two ideas, with ten notches along it: one player
// knows the secret notch and gives a clue that belongs there. Everybody else hangs their weight on the notch they think it
// is; the closer they hang, the more it pays. Round 1 the clue is written, round 2 it is drawn, round 3 it is one drawing
// that has to land between two different things, for double points.
//   The amounts and the order they are paid in follow the game that inspired it, read off two clips Tim sent (2026-12-31:
//   "match the point scale and behavior"): 1,000 on the notch, 500 beside it, then 350, 200, 150, 100, 50 and 25 (the last two
//   never came up, so they are ours). Being confident doubles a guess on the notch or beside it, and costs 500 anywhere else,
//   where the guess still pays what it is worth. A clue pays its giver 500 for every guess on the notch or beside it. Three or
//   four players get a second written round before the last one. In the last round everything is double.
//   Notch 1 is at idea a and notch 10 at idea b. A secret notch or a guess is kept as the middle of its notch on a 0 to 100
//   line: 5, 15, ... 95. Scoring (Tim, 2026-12-30): right on it full points, one notch off less, and less again with every notch
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('../couch/core.js'), require('./data.js'), require('./reader.js')); else root.WeighCore = make(root.CouchCore, root.WEIGH_DATA, root.WeighRead); })(typeof self !== 'undefined' ? self : this, function (C, D, Read) {
  'use strict';
  var KINDS = ['', 'write', 'draw', 'mash'], SMALL = 5, MAXLEN = 80, BIG_LOSE = 500, CLUE = 500;
  // what a guess pays by how many notches off it is, less the farther it hangs (Tim, 2026-12-30: "it scales smaller the
  // farther you get from the right answer"). Change the numbers here and the show, the rules and the history follow
  var PAY = [1000, 500, 350, 200, 150, 100, 50, 25, 10, 5];
  function snap(v) { return Math.max(0, Math.min(9, Math.floor(v / 10))) * 10 + 5; }
  function band(d) { var n = Math.max(0, Math.min(9, Math.round(d / 10))); return { n: n, pay: PAY[n], tier: n ? n === 1 ? 'close' : 'far' : 'spot' }; }
  function secs(G, a, b) { var t = String(G.opts.timer); return t === '0' ? 0 : (t === 'slow' ? b : a) * 1000; }
  function mult(G) { return G.kind === 'mash' ? 2 : 1; }
  function plan(G) { return G.plan || KINDS.slice(1); }
  function begin(G) {
    G.round = 0; G.plan = C.dealt(G).length < SMALL ? ['write', 'draw', 'write', 'mash'] : ['write', 'draw', 'mash']; G.hadW = []; G.stat = {}; G.log = []; G.art = {};
    G.players.forEach(function (p, i) { p.score = 0; p.was = 0; p.from = 0; stat(G, i); });
    nextRound(G);
  }
  function stat(G, i) { return G.stat[i] || (G.stat[i] = { spot: 0, off: 0, n: 0, clue: 0, big: 0 }); }
  function nextRound(G) { G.round++; G.kind = plan(G)[G.round - 1]; C.go(G, 'ready', 26000); }
  // Every secret notch is its own draw, all ten as likely, out of the device's own cryptographic random numbers where it has
  // them (Tim, 2026-12-31: "confirm that the randomness of the scale values for players are truly random"; couch-sim.js checks)
  function die(n) { try { var c = (typeof self !== 'undefined' ? self : globalThis).crypto, a = new Uint32Array(1), top = Math.floor(4294967296 / n) * n; do { c.getRandomValues(a); } while (a[0] >= top); return a[0] % n; } catch (e) { return C.rnd(n); } }
  function aSpot() { return 5 + 10 * die(10); }
  // A computer player hands in one of the game's own clues, and its notch is where that clue lies. Most of those lie at the
  // ends, so they are picked by weights that make all ten notches come up alike over the whole list
  var weigh = null;
  function weights() {
    if (weigh) return weigh; var q = function (v) { return Math.min(9, Math.floor(v / 10)); }, L = D.write.map(function (s) { return s.slice(3).map(function (x) { return q(x[1]); }); }), w = C.range(10).map(function () { return 1; }), n, o;
    for (n = 0; n < 160; n++) { o = C.range(10).map(function () { return 0; }); L.forEach(function (l) { var t = 0; l.forEach(function (k) { t += w[k]; }); l.forEach(function (k) { o[k] += w[k] / t; }); }); w = w.map(function (x, k) { return o[k] ? x * Math.sqrt(L.length / 10 / o[k]) : x; }); }
    return weigh = w;
  }
  function aHint(l) { var w = weights(), k = l.map(function (x) { return w[Math.min(9, Math.floor(x[1] / 10))]; }), t = Math.random() * k.reduce(function (a, x) { return a + x; }, 0), i = 0; while (i < l.length - 1 && (t -= k[i]) > 0) i++; return l[i]; }
  // More than eight at the table (Tim, 2026-12-30: up to 12): every clue still gets its turn, a little quicker each
  function big(G) { return C.dealt(G).length > 8; }
  function deal(G) {
    var on = C.shuffle(C.dealt(G)), k = G.kind;
    G.c = []; G.at = -1; G.draft = {}; G.art = {};
    var grown = String(G.opts.family) === '0';
    var people = on.filter(function (i) { return !G.players[i].cpu; }), bots = on.filter(function (i) { return G.players[i].cpu; });
    if (k === 'write') {
      var w = C.fresh(on.length, D.write.length, (G.seenW || []).concat(G.hadW || []), D.nW, grown); G.newW = w; G.hadW = (G.hadW || []).concat(w);
      on.forEach(function (i, n) {
        var s = D.write[w[n]], c = { i: i, k: k, ask: s[0], a: s[1], b: s[2], spot: aSpot(), text: null };
        if (G.players[i].cpu) { var x = aHint(s.slice(3)); c.hint = x[0]; c.spot = snap(x[1]); }
        G.c.push(c);
      });
    } else if (k === 'draw') {
      var dr = C.fresh(people.length, D.draw.length, G.seenR, D.nR, grown), bd = C.shuffle(D.botDraw).slice(0, bots.length); G.newR = dr;
      people.forEach(function (i, n) { var s = D.draw[dr[n]]; G.c.push({ i: i, k: k, ask: s[0], a: s[1], b: s[2], spot: aSpot(), art: null }); });
      bots.forEach(function (i, n) { var s = bd[n % bd.length]; G.c.push({ i: i, k: k, ask: s[1], a: s[2], b: s[3], spot: aSpot(), art: null, bd: s[0] }); });
    } else {
      var ids = C.fresh(people.length * 2, D.things.length, G.seenT), bm = C.shuffle(D.botMash).slice(0, bots.length); G.newT = ids;
      people.forEach(function (i, n) {
        var a = D.things[ids[n * 2]], b = D.things[ids[n * 2 + 1]];
        G.c.push({ i: i, k: k, ask: '', a: a, b: b, spot: aSpot(), art: null });
      });
      bots.forEach(function (i, n) { var s = bm[n % bm.length]; G.c.push({ i: i, k: k, ask: '', a: s[1], b: s[2], spot: aSpot(), art: null, bd: s[0] }); });
    }
    G.c = C.shuffle(G.c); G.c.forEach(function (c) { c.g = {}; });
  }
  function mine(G, i) { return (G.c || []).filter(function (c) { return c.i === i; })[0]; }
  function made(c) { return c.k === 'write' ? c.text !== null : c.art !== null; }
  function nextClue(G) {
    G.at++;
    while (G.at < G.c.length && !(G.c[G.at].k === 'write' ? G.c[G.at].text : G.c[G.at].art)) G.at++;
    if (G.at >= G.c.length) { if (G.round >= plan(G).length) finish(G); else C.go(G, 'scores', 7500 + 350 * G.players.length); return; }
    var c = G.c[G.at];
    G.shown = !!G.first; G.first = 1; C.go(G, 'show', c.k === 'write' ? (big(G) ? 2900 : 4200) + Math.min(big(G) ? 1200 : 2400, c.text.length * 40) : big(G) ? 4300 : 5600);
  }
  function guessers(G) { var c = G.c[G.at]; return C.range(G.players.length).filter(function (i) { return !G.players[i].left && i !== c.i; }); }
  function reveal(G) {
    var c = G.c[G.at], x = mult(G), hit = 0, near = 0;
    guessers(G).forEach(function (i) { var d = (G.draft[i] || {}).g; if (!c.g[i] && d) c.g[i] = { v: d.v, big: d.big }; });
    Object.keys(c.g).forEach(function (i) {
      var g = c.g[i], d = Math.abs(g.v - c.spot), b = band(d);
      g.tier = b.tier; g.off = b.n; g.won = b.pay * x; g.bet = g.big ? b.n < 2 ? g.won : -BIG_LOSE * x : 0; g.pts = g.won + g.bet;
      if (d <= 4) hit++; if (d <= 14) near++;
      G.players[i].score = Math.max(0, G.players[i].score + g.pts);
      var s = stat(G, i); s.off += d; s.n++; if (d <= 4) s.spot++; if (g.big && d <= 14) s.big++;
    });
    // a good clue pays the one who gave it, for every guess that came within a notch
    c.pts = CLUE * near * x;
    G.players[c.i].score += c.pts; stat(G, c.i).clue += near;
    G.log.push({ r: KINDS.indexOf(G.kind), i: c.i, a: c.a, b: c.b, ask: c.ask, t: c.text || '', s: c.spot, g: Object.keys(c.g).map(function (i) { return i + ':' + Math.round(c.g[i].v); }).join(',') });
    C.go(G, 'reveal', when(c.g, big(G)).done + (big(G) ? 2300 : 3400));
  }
  // When each part of a reveal happens, in ms from its start, for the show, the phones and the clock alike: the weights swing up,
  // the slide hunts along the beam and stops on the notch, and then the guesses are paid nearest first (on it, beside it, the
  // rest), what being confident won or cost ahead of the points
  function when(g, fast) {
    var l = Object.keys(g).map(function (i) { return g[i]; }), t = { hop: fast ? 85 : 170, step: fast ? 620 : 900, groups: [] };
    t.slide = l.length * t.hop + (fast ? 900 : 1500); t.stop = t.slide + t.step * (fast ? 1 : 2); t.hit = t.stop + 560; var at = t.hit + (fast ? 900 : 1500);
    [[0, 0], [1, 1], [2, 9]].forEach(function (r) {
      var m = l.filter(function (q) { return q.off >= r[0] && q.off <= r[1]; }); if (!m.length) return;
      var bet = m.some(function (q) { return q.big; }), o = { lo: r[0], hi: r[1], at: at, pay: at + (bet ? fast ? 650 : 1150 : 160) }; t.groups.push(o); at = o.pay + m.length * (fast ? 45 : 80) + (fast ? 520 : 950);
    });
    t.done = at; return t;
  }
  function finish(G) { C.go(G, 'crown', 14000 + 600 * Math.min(8, G.players.length)); }
  function next(G) {
    switch (G.phase) {
      case 'ready': G.players.forEach(function (p) { p.was = p.score; }); deal(G); C.go(G, 'make', G.kind === 'write' ? secs(G, 75, 150) : secs(G, 200, 400)); break;
      case 'make': G.miss = G.c.filter(function (c) { var d = G.draft[c.i] || {}; return !made(c) && !d.text && !d.s; }).length; G.c.forEach(function (c) { if (!made(c)) { var d = G.draft[c.i] || {}; if (c.k === 'write') c.text = d.text || ''; else { if (d.s) { c.art = 'r' + G.round + 'p' + c.i; G.art[c.art] = d.s; } else c.art = ''; } } }); G.draft = {}; G.first = 0; nextClue(G); break;
      case 'show': C.go(G, 'guess', big(G) ? secs(G, 20, 40) : secs(G, 25, 50)); break;
      case 'guess': reveal(G); G.draft = {}; break;
      case 'reveal': nextClue(G); break;
      case 'scores': nextRound(G); break;
      case 'crown': C.go(G, 'over', 0); break;
    }
    return G;
  }
  function need(G, i) {
    var p = G.players[i]; if (!p || p.left) return null;
    if (G.phase === 'ready') return C.readyNeed(G, i);
    if (G.phase === 'make') { var c = mine(G, i); return c && !made(c) ? (c.k === 'write' ? 'write' : 'draw') : null; }
    if (G.phase === 'guess') return i !== G.c[G.at].i && !G.c[G.at].g[i] ? 'guess' : null;
    return null;
  }
  function num(v) { v = +v; return v >= 0 && v <= 100 ? snap(v) : null; }
  function act(G, i, a) {
    if (!a) return false;
    if (a.t === 'ready' && G.phase === 'ready') return C.readyAct(G, i);
    var n = need(G, i), c;
    if (n === 'write') {
      if (a.t === 'draft') { G.draft[i] = { text: C.clean(a.a, MAXLEN) }; return 'quiet'; }
      if (a.t === 'ans' && C.clean(a.a)) { mine(G, i).text = C.clean(a.a, MAXLEN); return true; }
    }
    var good = typeof a.s === 'string' && a.s.length > 3 && a.s.length < 60000;
    if (n === 'draw' && a.t === 'draft' && good) { G.draft[i] = { s: a.s }; return 'quiet'; }   // (what is drawn so far, so a phone that drops off or runs out of time loses nothing)
    if (n === 'draw' && a.t === 'art' && good) {
      c = mine(G, i); c.art = 'r' + G.round + 'p' + i; G.art[c.art] = a.s; return true;
    }
    if (n === 'draw' && a.t === 'bd') { c = mine(G, i); if (!c.bd) return false; c.art = 'r' + G.round + 'p' + i; G.art[c.art] = '*' + c.bd + ',' + c.spot + ',' + C.rnd(9999); return true; }
    if (n === 'guess' && num(a.v) !== null) {
      if (a.t === 'draft') { G.draft[i] = { g: { v: num(a.v), big: !!a.big } }; return 'quiet'; }
      if (a.t === 'guess') { G.c[G.at].g[i] = { v: num(a.v), big: !!a.big }; return true; }
    }
    return false;
  }
  // How a computer player guesses (Tim, 2026-12-31: it must not be tipped off to the real notch). It is handed only what
  // everybody at the table sees: what was asked, the two ends and the written clue, never the notch, not even for a clue by
  // another computer player. reader.js makes what it can of the words. It can't see a drawing, so there it guesses like
  // somebody with their eyes shut, and a better one stays nearer the middle, where a miss is never a long one.
  //   off: how far it strays from what it read, read: how much of its reading it trusts, bet: how sure of it it has to be to
  //   bet and how often it then does, wide: how far from the middle it goes for a drawing
  var SKILL = { easy: { off: 60, read: .45, bet: [0, .22], wide: 50 }, normal: { off: 26, read: .9, bet: [.55, .16], wide: 40 }, hard: { off: 13, read: 1, bet: [.8, .3], wide: 28 }, expert: { off: 5, read: 1, bet: [.9, .55], wide: 17 } };
  function hunch(o, k) {
    if (!o.text) return { v: snap(Math.max(1, Math.min(99, 50 + (Math.random() * 2 - 1) * k.wide))), sure: 0 };
    var r = Read.score(o.ask, o.a, o.b, o.text), v = 50 + (r[0] - 50) * k.read + (Math.random() + Math.random() - 1) * k.off, ends = Math.abs(r[0] - 50) > 26;
    return { v: snap(Math.max(8, Math.min(92, v))), sure: ends ? r[1] : r[1] * .5 };
  }
  function bot(G, i) {
    var n = need(G, i);
    if (n === 'write') return { t: 'ans', a: mine(G, i).hint };
    if (n === 'draw') return { t: 'bd' };
    if (n === 'guess') { var c = G.c[G.at], k = SKILL[G.players[i].lv] || SKILL.normal, h = hunch({ ask: c.ask, a: c.a, b: c.b, text: c.text }, k); return { t: 'guess', v: h.v, big: h.sure >= k.bet[0] && Math.random() < k.bet[1] }; }
    return null;
  }
  function botWait(G) { return G.phase === 'make' ? [3000, 14000] : [2000, 7500]; }
  function pub(G) {
    var P = { phase: G.phase, k: G.k, sk: G.phase + G.k, round: G.round, rounds: plan(G).length, kind: G.kind, rk: KINDS.indexOf(G.kind), x: mult(G), players: G.players.map(function (p, i) { return Object.assign(C.face(G, i), { was: p.was, left: !!p.left }); }) };
    if (G.phase === 'ready') P.ready = C.readyList(G);
    else if (G.phase === 'make') { P.todo = {}; G.c.forEach(function (c) { P.todo[c.i] = [made(c) ? 1 : 0, 1]; }); }
    else if (G.phase === 'show' || G.phase === 'guess' || G.phase === 'reveal') {
      var c = G.c[G.at]; P.sk = 'c' + G.round + '-' + G.at; P.n = [G.at + 1, G.c.length]; P.by = c.i; P.ask = c.ask; P.a = c.a; P.b = c.b; P.text = c.text; P.art = c.art || null;
      P.fast = big(G); P.miss = G.phase === 'show' && !G.shown ? G.miss || 0 : 0; P.guessers = guessers(G); P.locked = Object.keys(c.g).map(Number); P.big = P.locked.filter(function (i) { return c.g[i].big; });
      if (G.phase === 'reveal') { P.spot = c.spot; P.g = Object.keys(c.g).map(function (i) { return Object.assign({ i: +i }, c.g[i]); }); P.pts = c.pts; P.when = when(c.g, big(G)); P.out = P.guessers.filter(function (i) { return !c.g[i]; }); }
    } else if (G.phase === 'crown' || G.phase === 'over') { P.sk = 'crown'; var r = C.ranks(G); P.order = r.order; P.place = r.place; P.awards = awards(G); }
    return P;
  }
  function awards(G) {
    var out = [], best = function (f, id, min) { var t = -1, w = -1, tie = false; G.players.forEach(function (p, i) { var x = f(stat(G, i), i); if (x > t) { t = x; w = i; tie = false; } else if (x === t) tie = true; }); if (w >= 0 && t >= min && !tie) out.push({ id: id, i: w, n: t }); };
    best(function (s) { return s.spot; }, 'spot', 1);
    best(function (s) { return s.clue; }, 'clue', 2);
    best(function (s) { return s.big; }, 'big', 1);
    best(function (s) { return s.n ? s.off / s.n : 0; }, 'lost', 22);
    return out.slice(0, 3);
  }
  function you(G, i) {
    var n = need(G, i), y = { need: n, round: G.round, kind: G.kind, x: mult(G) };
    if (G.phase === 'make') { var m = mine(G, i); if (m) { y.ask = m.ask; y.a = m.a; y.b = m.b; y.spot = m.spot; y.max = MAXLEN; y.draft = (G.draft[i] || {}).text || ''; if (n) y.had = (G.draft[i] || {}).s; } }
    else if (G.phase === 'show' || G.phase === 'guess' || G.phase === 'reveal') {
      var c = G.c[G.at]; y.ask = c.ask; y.a = c.a; y.b = c.b; y.text = c.text; y.art = c.art || null; y.by = c.i; y.mine = c.i === i; y.byName = G.players[c.i].name;
      if (c.g[i]) y.g = { v: c.g[i].v, big: c.g[i].big };
      if (y.mine) y.spot = c.spot;
      if (G.phase === 'reveal') { y.spot = c.spot; y.pts = y.mine ? c.pts : c.g[i] ? c.g[i].pts : 0; y.tier = c.g[i] ? c.g[i].tier : null; var W = when(c.g, big(G)); y.ptsAt = 500 + (c.g[i] ? W.groups.filter(function (q) { return c.g[i].off >= q.lo && c.g[i].off <= q.hi; })[0].pay : W.done); }
    }
    return y;
  }
  return { MIN: 3, MAX: 12, MAXLEN: MAXLEN, PAY: PAY, LOSE: BIG_LOSE, CLUE: CLUE, band: band, snap: snap, begin: begin, next: next, need: need, act: act, bot: bot, botWait: botWait, pub: pub, you: you, awards: awards };
});
