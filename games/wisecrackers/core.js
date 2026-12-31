// Wisecrackers, the rules (plain JSON, no page: the host's page, the simulation in scripts/ and the demo all run it).
// Rounds one and two: everybody writes punchlines in secret, two of them meet on the plates at a time, and everybody who
// didn't write one of them gives a slice of cheese to the one they like. Last, the Big Dip: one setup for everybody, and
// each person hands out a gold, a silver and a bronze slice.
//   P_ALL: [[setup, four punchlines a computer player (or the store-bought box) may use], …]   {p} is somebody at the table
//   D_ALL: [[setup, punchlines…], …] for the Big Dip
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('../couch/core.js'), require('./data.js')); else root.WiseCore = make(root.CouchCore, root.WISE_DATA); })(typeof self !== 'undefined' ? self : this, function (C, D) {
  'use strict';
  var POT = 1000, WIN = 100, SWEEP = 250, MEDAL = [300, 200, 100], MAXLEN = 70;
  // (what goes with anything, for a full table of computer players at the Big Dip)
  var SPARE = ['Geese', 'My mother, again', 'Somehow, soup', 'Two raccoons in a coat', 'Ask me after lunch', 'A very confident pigeon', 'Whatever Gary did', 'Forty feet of yarn', 'Just the lid', 'Not in front of the ham'];
  function reading(s) { return Math.min(5200, 900 + String(s || '').length * 48); }
  function secs(G, a, b) { var t = String(G.opts.timer); return t === '0' ? 0 : (t === 'slow' ? b : a) * 1000; }
  function grown(G) { return String(G.opts.family) === '0'; }
  function mult(G) { return G.round === 2 ? 2 : 1; }
  function begin(G) {
    G.rounds = +G.opts.rounds === 1 ? 1 : 2; G.round = 0; G.used = G.used || []; G.best = []; G.stat = {};
    G.calls = null; G.players.forEach(function (p, i) { p.score = 0; p.was = 0; p.from = 0; G.stat[i] = { sweep: 0, swept: 0, v: 0, m: 0, store: 0 }; });
    nextRound(G);
  }
  function nextRound(G) {
    G.round++; G.dip = G.round > G.rounds;
    C.go(G, 'ready', 26000);
  }
  function stat(G, i) { return G.stat[i] || (G.stat[i] = { sweep: 0, swept: 0, v: 0, m: 0, store: 0 }); }
  function someone(G, not) { var c = C.dealt(G).filter(function (i) { return not.indexOf(i) < 0; }); return c.length ? G.players[C.pick(c)].name : 'the neighbor'; }
  function fill(q, name) { return q.replace(/\{p\}/g, name); }
  function deal(G) {
    var on = C.shuffle(C.dealt(G)), n = on.length;
    G.jobs = {}; on.forEach(function (i) { G.jobs[i] = []; }); G.draft = {}; G.at = -1;
    if (G.dip) {
      var d = C.fresh(1, D.dips.length, G.seenD, D.nF, grown(G))[0]; G.newD = [d];
      G.pot = { q: d, text: fill(D.dips[d][0], someone(G, [])), ans: {}, store: {}, votes: {}, order: null };
      on.forEach(function (i) { G.jobs[i].push({ q: G.pot.text, d: 1 }); });
      return;
    }
    // Everybody writes twice (once each when there are more than eight), and never meets the same person twice in a round
    var pairs = [], step = G.round === 2 && n >= 5 ? 2 : 1;
    if (n > 8) { for (var a = 0; a + 1 < n; a += 2) pairs.push([on[a], on[a + 1]]); if (n % 2) pairs.push([on[n - 1], on[0]]); }
    else C.range(n).forEach(function (x) { pairs.push([on[x], on[(x + step) % n]]); });
    var qs = C.fresh(pairs.length, D.prompts.length, (G.seenP || []).concat(G.used), D.nP, grown(G));
    G.used = G.used.concat(qs); G.newP = qs;
    G.m = C.shuffle(pairs).map(function (p, k) {
      if (C.rnd(2)) p = [p[1], p[0]];
      return { q: qs[k], text: fill(D.prompts[qs[k]][0], someone(G, p)), p: p, ans: [null, null], store: [0, 0], votes: {} };
    });
    G.m.forEach(function (m, k) { m.p.forEach(function (i, s) { G.jobs[i].push({ q: m.text, m: k, s: s }); }); });
  }
  function answered(G, j, i) { return j.d ? G.pot.ans[i] !== undefined : G.m[j.m].ans[j.s] !== null; }
  function left(G, i) { return (G.jobs && G.jobs[i] || []).filter(function (j) { return !answered(G, j, i); }); }
  function put(G, i, j, text, store) {
    text = C.clean(text, MAXLEN);
    if (j.d) { G.pot.ans[i] = text; G.pot.store[i] = store ? 1 : 0; } else { G.m[j.m].ans[j.s] = text; G.m[j.m].store[j.s] = store ? 1 : 0; }
    if (store && text) stat(G, i).store++;
  }
  // A punchline from the box: one nobody at this plate has. A computer player looks for one in its own sense of humor first
  // (dry, silly or pun: the marks in data.js, where a line with none is as good for a dry one as for a silly one)
  function boxed(G, i, j, wit) {
    var row = j.d ? D.dips[G.pot.q] : D.prompts[G.m[j.m].q], pool = row.slice(1), mood = D.moods[row[0]];
    var taken = (j.d ? Object.keys(G.pot.ans).map(function (x) { return G.pot.ans[x]; }) : G.m[j.m].ans).map(C.norm);
    var ok = pool.filter(function (t) { return taken.indexOf(C.norm(t)) < 0; });
    if (wit) { var is = function (m) { return ok.filter(function (t) { return mood[pool.indexOf(t)] === m; }); }, own = is(wit); if (!own.length && wit !== 'pun') own = is(''); if (own.length) ok = own; }
    if (!ok.length) ok = SPARE.filter(function (t) { return taken.indexOf(C.norm(t)) < 0; });
    return C.pick(ok.length ? ok : pool);
  }
  function closeWriting(G) {
    G.miss = 0; G.shown = 0;
    Object.keys(G.jobs).forEach(function (i) {
      i = +i;
      left(G, i).forEach(function (j) { var k = G.jobs[i].indexOf(j), d = (G.draft[i] || {})[k]; if (!d) G.miss++; put(G, i, j, d || '', 0); });
    });
  }
  function voters(G) { var m = G.m[G.at]; return C.range(G.players.length).filter(function (i) { return !G.players[i].left && m.p.indexOf(i) < 0; }); }
  function nextMatch(G) {
    G.at++;
    while (G.at < G.m.length && !G.m[G.at].ans[0] && !G.m[G.at].ans[1]) G.at++;
    if (G.at >= G.m.length) { C.go(G, 'scores', 7500 + 350 * G.players.length); return; }
    var m = G.m[G.at];
    m.jinx = !!(m.ans[0] && C.norm(m.ans[0]) === C.norm(m.ans[1]));
    m.walk = !m.ans[0] ? 1 : !m.ans[1] ? 0 : null;   // (nobody at the other plate)
    m.told = !G.shown; G.shown = 1;
    C.go(G, 'match', 1500 + reading(m.text) + reading(m.ans[0]) * .75 + reading(m.ans[1]) * .75);
  }
  function tally(G) {
    var m = G.m[G.at], v = [[], []], x = mult(G);
    Object.keys(m.votes).forEach(function (i) { v[m.votes[i]].push(+i); });
    m.v = v; m.pts = [0, 0]; m.sweep = null;
    var t = v[0].length + v[1].length;
    if (m.jinx) {} else if (m.walk !== null) m.pts[m.walk] = POT * x;
    else if (t) [0, 1].forEach(function (s) {
      m.pts[s] = Math.round(POT * x * v[s].length / t / 10) * 10;
      if (v[s].length === t && t >= 2) { m.sweep = s; if (!G.calls || !G.calls.length) G.calls = C.shuffle(C.range(D.calls.length)); m.call = G.calls.pop(); m.pts[s] += SWEEP * x; stat(G, m.p[s]).sweep++; stat(G, m.p[1 - s]).swept++; }
      else if (v[s].length > v[1 - s].length) m.pts[s] += WIN * x;
    });
    [0, 1].forEach(function (s) {
      if (m.store[s]) m.pts[s] = Math.round(m.pts[s] / 20) * 10;
      G.players[m.p[s]].score += m.pts[s];
      stat(G, m.p[s]).v += v[s].length; stat(G, m.p[s]).m++;
      if (m.ans[s] && !m.store[s] && v[s].length) G.best.push({ q: m.text, a: m.ans[s], i: m.p[s], v: v[s].length, t: t });
    });
    C.go(G, 'tally', m.jinx ? 6500 : m.walk !== null ? 6000 : m.sweep !== null ? 9200 : 7800);
  }
  function openDip(G) {
    var P = G.pot;
    P.order = C.shuffle(Object.keys(P.ans).map(Number).filter(function (i) { return P.ans[i]; }));
    if (P.order.length < 2) { P.order.forEach(function (i) { G.players[i].score += MEDAL[0]; }); finish(G); return; }
    // each answer is up on its own for as long as it takes to read: [when it comes up, when it goes to its place], in ms
    var t = 900 + reading(P.text) * .8, quick = P.order.length > 8 ? .72 : 1; P.at = P.order.map(function (i) { var a = t; t += Math.round((1150 + reading(P.ans[i]) * .42) * quick); return [Math.round(a), Math.round(t - 260)]; });
    C.go(G, 'dip', Math.round(t + 900));
  }
  function picks(G, i) { var P = G.pot, others = P.order.filter(function (x) { return x !== i; }).length; return Math.max(1, Math.min(others >= 4 ? 3 : 2, others)); }
  function dipped(G) {
    var P = G.pot; P.pts = {}; P.got = {};
    P.order.forEach(function (i) { P.pts[i] = 0; P.got[i] = []; });
    Object.keys(P.votes).forEach(function (v) { P.votes[v].forEach(function (i, r) { if (P.got[i]) { P.got[i].push([+v, r]); P.pts[i] += MEDAL[r]; } }); });
    P.order.forEach(function (i) { if (P.store[i]) P.pts[i] = Math.round(P.pts[i] / 20) * 10; G.players[i].score += P.pts[i]; stat(G, i).v += P.got[i].length;
      if (!P.store[i] && P.got[i].length) G.best.push({ q: P.text, a: P.ans[i], i: i, v: P.got[i].length, t: Object.keys(P.votes).length }); });
    P.rank = P.order.slice().sort(function (a, b) { return P.pts[a] - P.pts[b]; });   // (worst first: that is how they come out of the pot)
    var t = 900, n = P.rank.length; P.rankAt = P.rank.map(function (i, k) { var a = t; t += n - k > 3 ? (n > 8 ? 950 : 1250) : n - k > 1 ? 2300 : 0; return a; });
    C.go(G, 'dipped', t + 5600);
  }
  function finish(G) { C.go(G, 'crown', 14000 + 600 * Math.min(8, G.players.length)); }
  function next(G) {
    switch (G.phase) {
      case 'ready': G.players.forEach(function (p) { p.was = p.score; }); deal(G); C.go(G, 'write', G.dip ? secs(G, 60, 120) : secs(G, C.dealt(G).length > 8 ? 60 : 90, 180)); break;
      case 'write': closeWriting(G); if (G.dip) openDip(G); else nextMatch(G); break;
      case 'match': if (G.m[G.at].jinx || G.m[G.at].walk !== null) tally(G); else C.go(G, 'vote', secs(G, 22, 45)); break;
      case 'vote': tally(G); break;
      case 'tally': nextMatch(G); break;
      case 'scores': nextRound(G); break;
      case 'dip': C.go(G, 'dipvote', secs(G, 40, 80)); break;
      case 'dipvote': dipped(G); break;
      case 'dipped': finish(G); break;
      case 'crown': C.go(G, 'over', 0); break;
    }
    return G;
  }
  function need(G, i) {
    var p = G.players[i]; if (!p || p.left) return null;
    if (G.phase === 'ready') return C.readyNeed(G, i);
    if (G.phase === 'write') return left(G, i).length ? 'write' : null;
    if (G.phase === 'vote') return voters(G).indexOf(i) >= 0 && G.m[G.at].votes[i] === undefined ? 'vote' : null;
    if (G.phase === 'dipvote') return !G.pot.votes[i] && G.pot.order.some(function (x) { return x !== i; }) ? 'dip' : null;
    return null;
  }
  function act(G, i, a) {
    if (!a) return false;
    if (a.t === 'ready' && G.phase === 'ready') return C.readyAct(G, i);
    if (G.phase === 'write' && (a.t === 'ans' || a.t === 'draft' || a.t === 'box')) {
      var J = G.jobs[i], j = J && J[a.j]; if (!j || answered(G, j, i)) return false;
      if (a.t === 'draft') { (G.draft[i] || (G.draft[i] = {}))[a.j] = C.clean(a.a, MAXLEN); return 'quiet'; }
      if (a.t === 'box') { put(G, i, j, boxed(G, i, j), 1); return true; }
      if (!C.clean(a.a)) return false;
      put(G, i, j, a.a, 0); return true;
    }
    if (a.t === 'vote' && need(G, i) === 'vote' && (a.v === 0 || a.v === 1)) { G.m[G.at].votes[i] = a.v; return true; }
    if (a.t === 'dip' && need(G, i) === 'dip' && Array.isArray(a.v)) {
      var ok = a.v.filter(function (x, k) { return x !== i && G.pot.order.indexOf(x) >= 0 && a.v.indexOf(x) === k; }).slice(0, picks(G, i));
      if (!ok.length) return false;
      G.pot.votes[i] = ok; return true;
    }
    return false;
  }
  function bot(G, i) {
    var n = need(G, i);
    if (n === 'write') { var j = left(G, i)[0], k = G.jobs[i].indexOf(j); return { t: 'ans', j: k, a: boxed(G, i, j, G.players[i].lv) }; }
    if (n === 'vote') return { t: 'vote', v: C.rnd(2) };
    if (n === 'dip') return { t: 'dip', v: C.shuffle(G.pot.order.filter(function (x) { return x !== i; })).slice(0, picks(G, i)) };
    return null;
  }
  function botWait(G) { return G.phase === 'write' ? [2500, 13000] : G.phase === 'vote' ? [1500, 5200] : [3000, 9000]; }

  // What the show draws. Who wrote what stays hidden until the slices are counted.
  function pub(G) {
    var P = { phase: G.phase, k: G.k, sk: G.phase + G.k, round: G.round, rounds: G.rounds, dip: !!G.dip, x: mult(G), players: G.players.map(function (p, i) { return Object.assign(C.face(G, i), { was: p.was, left: !!p.left }); }) };
    if (G.phase === 'ready') P.ready = C.readyList(G);
    else if (G.phase === 'write') { P.todo = {}; Object.keys(G.jobs).forEach(function (i) { P.todo[i] = [G.jobs[i].length - left(G, +i).length, G.jobs[i].length]; }); }
    else if (G.phase === 'match' || G.phase === 'vote' || G.phase === 'tally') {
      var m = G.m[G.at];
      P.sk = 'm' + G.round + '-' + G.at; P.q = m.text; P.a = m.ans; P.store = m.store; P.jinx = m.jinx; P.walk = m.walk; P.voters = voters(G); P.voted = Object.keys(m.votes).map(Number); P.n = [G.at + 1, G.m.length]; P.miss = m.told ? G.miss : 0;
      if (G.phase === 'tally') { P.by = m.p; P.v = m.v; P.pts = m.pts; P.sweep = m.sweep; P.call = m.call; }
    } else if (/^dip/.test(G.phase)) {
      var d = G.pot; P.sk = 'dip'; P.q = d.text; P.items = d.order.map(function (i) { return { i: i, a: d.ans[i], store: d.store[i] }; }); P.voted = Object.keys(d.votes).map(Number); P.at = d.at; P.miss = G.phase === 'dip' ? G.miss : 0;
      if (G.phase === 'dipped') { P.rank = d.rank; P.pts = d.pts; P.got = d.got; P.rankAt = d.rankAt; }
      else P.items.forEach(function (x, k) { x.i = k; });
    } else if (G.phase === 'crown' || G.phase === 'over') { P.sk = 'crown'; var r = C.ranks(G); P.order = r.order; P.place = r.place; P.awards = awards(G); P.top = topLine(G); }
    return P;
  }
  function topLine(G) { var b = G.best.slice().sort(function (a, c) { return c.v / c.t - a.v / a.t || c.v - a.v; })[0]; return b ? { q: b.q, a: b.a, i: b.i } : null; }
  function awards(G) {
    var out = [], best = function (f, id, min) { var t = -1, w = -1, tie = false; G.players.forEach(function (p, i) { var x = f(stat(G, i), i); if (x > t) { t = x; w = i; tie = false; } else if (x === t) tie = true; }); if (w >= 0 && t >= min && !tie) out.push({ id: id, i: w, n: t }); };
    best(function (s) { return s.sweep; }, 'sweep', 1);
    best(function (s) { return s.swept; }, 'swept', 2);
    best(function (s) { return s.store; }, 'store', 2);
    best(function (s) { return s.v; }, 'cheese', 3);
    return out.slice(0, 3);
  }
  // What player i's own screen needs
  function you(G, i) {
    var n = need(G, i), y = { need: n };
    if (G.phase === 'ready') { y.round = G.round; y.dip = !!G.dip; y.x = mult(G); }
    else if (G.phase === 'write' && G.jobs[i]) {
      var l = left(G, i), j = l[0], k = G.jobs[i].indexOf(j);
      y.of = G.jobs[i].length; y.at = l.length ? k : y.of; y.dip = !!G.dip;
      if (j) { y.j = k; y.q = j.q; y.max = MAXLEN; y.draft = (G.draft[i] || {})[k] || ''; }
    } else if (G.phase === 'match' || G.phase === 'vote' || G.phase === 'tally') {
      var m = G.m[G.at]; y.q = m.text; y.a = m.ans; y.mine = m.p.indexOf(i) >= 0; y.v = m.votes[i];
      if (G.phase === 'tally') { var s = m.p.indexOf(i); if (s >= 0) { y.pts = m.pts[s]; y.sweep = m.sweep === null ? 0 : m.sweep === s ? 1 : -1; y.jinx = m.jinx; y.ptsAt = m.jinx ? 2100 : m.walk !== null ? 900 : 1750 + Math.min(2300, 330 * (m.v[0].length + m.v[1].length)); } }
    } else if (G.phase === 'dipvote') { y.q = G.pot.text; y.items = G.pot.order.filter(function (x) { return x !== i; }).map(function (x) { return { i: x, a: G.pot.ans[x] }; }); y.picks = picks(G, i); }
    else if (G.phase === 'dipped') { y.pts = G.pot.pts[i]; y.ptsAt = 500 + (G.pot.rankAt[G.pot.rank.indexOf(i)] || 0); }
    return y;
  }
  return { MIN: 3, MAX: 12, MAXLEN: MAXLEN, begin: begin, next: next, need: need, act: act, bot: bot, botWait: botWait, pub: pub, you: you, awards: awards, topLine: topLine };
});
