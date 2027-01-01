// Wisecrackers, the rules (plain JSON, no page: the host's page, the simulation in scripts/ and the demo all run it).
// Rounds one and two: everybody writes punchlines in secret, two of them meet on the plates at a time, and everybody who
// didn't write one of them gives a slice of cheese to the one they like. Last, the Big Dip: one setup for everybody, and
// each person throws as many slices as they want, all at one answer or spread around. What anybody throws counts as one
// vote, cut up the way they threw it, so a quick thumb is worth no more than a slow one.
//   P_ALL: [[setup, four punchlines a computer player (or the store-bought box) may use], …]   {p} is somebody at the table
//   D_ALL: [[setup, punchlines…], …] for the Big Dip
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('../couch/core.js'), require('./data.js')); else root.WiseCore = make(root.CouchCore, root.WISE_DATA); })(typeof self !== 'undefined' ? self : this, function (C, D) {
  'use strict';
  var POT = 1000, WIN = 100, SWEEP = 250, DIP = 3000, MAXLEN = 90;
  // (what goes with anything, for a full table of computer players at the Big Dip)
  var SPARE = ['Geese', 'My mother, again', 'Somehow, soup', 'Two raccoons in a coat', 'Ask me after lunch', 'A very confident pigeon', 'Whatever Gary did', 'Forty feet of yarn', 'Just the lid', 'Not in front of the ham'];
  function reading(s) { return Math.min(5200, 900 + String(s || '').length * 48); }
  function secs(G, a, b) { var t = String(G.opts.timer); return t === '0' ? 0 : (t === 'slow' ? b : a) * 1000; }
  function grown(G) { return String(G.opts.family) === '0'; }
  function mult(G) { return G.round === 2 ? 2 : 1; }
  function begin(G) {
    G.rounds = +G.opts.rounds === 1 ? 1 : 2; G.round = 0; G.used = G.used || []; G.best = []; G.stat = {}; G.log = []; G.past = []; G.fin = []; G.sup = null;
    G.calls = null; G.players.forEach(function (p, i) { p.score = 0; p.was = 0; p.from = 0; G.stat[i] = { sweep: 0, swept: 0, v: 0, m: 0, store: 0 }; });
    nextRound(G);
  }
  function nextRound(G) {
    G.round++; G.dip = G.round > G.rounds; (G.past || (G.past = [])).push(G.players.map(function (p) { return p.score; }));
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
      G.pot = { q: d, text: fill(D.dips[d][0], someone(G, [])), ans: {}, store: {}, votes: {}, done: {}, order: null };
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
    if (text && !left(G, i).length) { var F = G.fin || (G.fin = []); (F[G.round] || (F[G.round] = [])).push(i); }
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
      left(G, i).forEach(function (j) { var k = G.jobs[i].indexOf(j), d = (G.draft[i] || {})[k]; if (!d) { G.miss++; stat(G, i).miss = (stat(G, i).miss || 0) + 1; } put(G, i, j, d || '', 0); });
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
    (G.log || (G.log = [])).push({ p: m.p, a: m.ans, v: v, store: m.store, jinx: m.jinx, walk: m.walk, pts: m.pts });
    C.go(G, 'tally', m.jinx ? 6500 : m.walk !== null ? 6000 : m.sweep !== null ? 9200 : 7800);
  }
  function openDip(G) {
    var P = G.pot;
    P.order = C.shuffle(Object.keys(P.ans).map(Number).filter(function (i) { return P.ans[i]; }));
    if (P.order.length < 2) { P.order.forEach(function (i) { G.players[i].score += POT; }); finish(G); return; }
    // each answer is up on its own for as long as it takes to read: [when it comes up, when it goes to its place], in ms
    var t = 900 + reading(P.text) * .8, quick = P.order.length > 8 ? .72 : 1; P.at = P.order.map(function (i) { var a = t; t += Math.round((1150 + reading(P.ans[i]) * .42) * quick); return [Math.round(a), Math.round(t - 260)]; });
    C.go(G, 'dip', Math.round(t + 900));
  }
  // What somebody threw: {who wrote it: how many slices}, only at what they may vote for
  function thrown(G, i, v) {
    var o = {}; if (Array.isArray(v)) { v.forEach(function (x) { o[x] = 1; }); v = o; o = {}; }
    if (v && typeof v === 'object') G.pot.order.forEach(function (x) { var n = Math.floor(+v[x]); if (x !== i && n > 0) o[x] = Math.min(99, n); });
    return o;
  }
  function count(o) { return Object.keys(o || {}).reduce(function (a, x) { return a + o[x]; }, 0); }
  function dipped(G) {
    var P = G.pot, V; P.pts = {}; P.got = {}; P.share = {};
    P.order.forEach(function (i) { P.share[i] = 0; P.got[i] = []; });
    Object.keys(P.votes).forEach(function (v) { P.votes[v] = thrown(G, +v, P.votes[v]); if (!count(P.votes[v])) delete P.votes[v]; });
    V = Object.keys(P.votes);
    V.forEach(function (v) { var o = P.votes[v], n = count(o); Object.keys(o).forEach(function (i) { P.got[i].push([+v, o[i], o[i] / n]); P.share[i] += o[i] / n / V.length; }); });
    P.order.forEach(function (i) { P.got[i].sort(function (a, b) { return b[1] - a[1]; }); P.pts[i] = Math.round(DIP * P.share[i] / 10) * 10;
      if (P.store[i]) P.pts[i] = Math.round(P.pts[i] / 20) * 10; G.players[i].score += P.pts[i]; stat(G, i).v += P.got[i].length;
      if (!P.store[i] && P.got[i].length) G.best.push({ q: P.text, a: P.ans[i], i: i, v: P.got[i].length, t: V.length, s: P.share[i] }); });
    P.rank = P.order.slice().sort(function (a, b) { return P.pts[a] - P.pts[b]; });   // (worst first: that is how they come out of the pot)
    var t = 900, n = P.rank.length; P.rankAt = P.rank.map(function (i, k) { var a = t; t += n - k > 3 ? (n > 8 ? 950 : 1250) : n - k > 1 ? 2300 : 0; return a; });
    C.go(G, 'dipped', t + 5600);
  }
  // (long enough for everybody's superlative to come past once)
  function supMs(G) { return G.players.length > 8 ? 2900 : 3400; }
  function finish(G) { C.go(G, 'crown', 10500 + supMs(G) * Math.max(1, G.players.filter(function (p) { return !p.left; }).length - 2)); }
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
    if (G.phase === 'dipvote') return !(G.pot.done || {})[i] && G.pot.order.some(function (x) { return x !== i; }) ? 'dip' : null;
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
    // (every slice is counted as it is thrown, so nothing is lost if the time runs out before somebody says they are done)
    if (a.t === 'dip' && need(G, i) === 'dip') {
      var o = thrown(G, i, a.v), n = count(o); G.pot.votes[i] = o; if (a.done && n) (G.pot.done || (G.pot.done = {}))[i] = 1;
      return a.done && n ? true : 'show';
    }
    return false;
  }
  function bot(G, i) {
    var n = need(G, i);
    if (n === 'write') { var j = left(G, i)[0], k = G.jobs[i].indexOf(j); return { t: 'ans', j: k, a: boxed(G, i, j, G.players[i].lv) }; }
    if (n === 'vote') return { t: 'vote', v: C.rnd(2) };
    if (n === 'dip') {   // a favorite gets about half of what it throws, and the rest goes anywhere
      var o = {}, may = G.pot.order.filter(function (x) { return x !== i; }), fav = C.pick(may), k = 2 + C.rnd(5);
      C.range(k).forEach(function (z) { var x = !z || C.rnd(2) ? fav : C.pick(may); o[x] = (o[x] || 0) + 1; }); return { t: 'dip', v: o, done: 1 };
    }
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
      var d = G.pot; P.sk = 'dip'; P.q = d.text; P.items = d.order.map(function (i) { return { i: i, a: d.ans[i], store: d.store[i] }; }); P.voted = Object.keys(d.done || {}).map(Number); P.threw = {}; Object.keys(d.votes).forEach(function (i) { P.threw[i] = count(d.votes[i]); }); P.at = d.at; P.miss = G.phase === 'dip' ? G.miss : 0;
      if (G.phase === 'dipped') { P.rank = d.rank; P.pts = d.pts; P.got = d.got; P.rankAt = d.rankAt; }
      else P.items.forEach(function (x, k) { x.i = k; });
    } else if (G.phase === 'crown' || G.phase === 'over') { P.sk = 'crown'; var r = C.ranks(G); P.order = r.order; P.place = r.place; P.sup = supers1(G); P.supMs = supMs(G); }
    return P;
  }
  function topLine(G) { var s = function (x) { return x.s != null ? x.s : x.v / x.t; }, b = G.best.slice().sort(function (a, c) { return s(c) - s(a) || c.v - a.v; })[0]; return b ? { q: b.q, a: b.a, i: b.i, v: b.v, t: b.t, s: b.s } : null; }
  function awards(G) {
    var out = [], best = function (f, id, min) { var t = -1, w = -1, tie = false; G.players.forEach(function (p, i) { var x = f(stat(G, i), i); if (x > t) { t = x; w = i; tie = false; } else if (x === t) tie = true; }); if (w >= 0 && t >= min && !tie) out.push({ id: id, i: w, n: t }); };
    best(function (s) { return s.sweep; }, 'sweep', 1);
    best(function (s) { return s.swept; }, 'swept', 2);
    best(function (s) { return s.store; }, 'store', 2);
    best(function (s) { return s.v; }, 'cheese', 3);
    return out.slice(0, 3);
  }
  // Everybody's superlative: {i: {id, t: the title, w: why}}. Each is true of what happened in this show, and no two people get the
  // same one. A claim to be the most of anything needs nobody level with them. The rarer the feat, the sooner it is given out;
  // whoever is left over gets their own best punchline.
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  function num(n) { return NUM[n] || n.toLocaleString('en-US'); }
  function times(n) { return n === 1 ? 'once' : n === 2 ? 'twice' : num(n) + ' times'; }
  function ordw(n) { return ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][n] || n + 'th'; }
  function supers1(G) { return G.sup || (G.sup = supers(G)); }   // (worked out once: ties are broken by chance)
  // On that player's own phone it speaks to them (never inside a punchline)
  function yours(G, i) {
    var s = supers1(G)[i]; if (!s) return null;
    return { t: s.t, w: s.w.split(/(“[^”]*”)/).map(function (p, k) { return k % 2 ? p : p.replace(/\b(They|Their|they|their|them)\b/g, function (w) { return { They: 'You', Their: 'Your', they: 'you', their: 'your', them: 'you' }[w]; }); }).join('') };
  }
  function supers(G) {
    var log = G.log || [], P = G.pot, ps = G.players, all = C.range(ps.length).filter(function (i) { return !ps[i].left; }), out = {}, used = {}, cand = [], r = C.ranks(G), R = {}, N = all.length;
    function short(a) { return a && a.length <= 28 && !/[“”]/.test(a); }
    function q(a) { return '“' + a.replace(/[.!?,]+$/, function (m) { return /[!?]/.test(m) ? m.replace(/[.,]/g, '').slice(0, 1) : ''; }) + '”'; }
    function add(i, w, id, t, why) { if (all.indexOf(i) >= 0) cand.push({ i: i, w: w + Math.random(), id: id, t: t, why: why }); }
    // the one with the most of something (nobody level with them), and at least min
    function most(f, min, then) { var v = all.map(function (i) { return [f(i), i]; }).sort(function (a, b) { return b[0] - a[0]; }); if (v.length && v[0][0] >= min && (v.length < 2 || v[1][0] < v[0][0])) then(v[0][1], v[0][0]); }
    function of(v, t) { return v === t ? (t === 1 ? 'the only vote' : t === 2 ? 'both votes' : 'every vote') : num(v) + ' of ' + num(t) + ' votes'; }
    all.forEach(function (i) { R[i] = { mine: [], fan: {}, may: {}, good: 0, bad: 0, n: 0, by: {}, text: [] }; });
    log.forEach(function (m) {
      var t = m.v[0].length + m.v[1].length, duel = !m.jinx && m.walk === null, w = m.v[0].length === m.v[1].length ? -1 : m.v[0].length > m.v[1].length ? 0 : 1;
      m.p.forEach(function (i, s) { if (!R[i]) return; R[i].mine.push({ a: m.a[s], v: m.v[s].length, t: t, duel: duel, won: w === s, tie: duel && t && w < 0, by: m.v[s].length - m.v[1 - s].length, them: m.p[1 - s], jinx: m.jinx, walk: m.walk === s, store: m.store[s], pts: m.pts[s] }); if (m.a[s] && !m.store[s]) R[i].text.push(m.a[s]); });
      if (duel) [0, 1].forEach(function (s) { m.v[s].forEach(function (i) {
        if (!R[i]) return; R[i].n++; if (w === s) R[i].good++; else if (w >= 0) R[i].bad++; if (m.v[s].length === 1 && t > 2) R[i].lone = m.a[s];
        m.p.forEach(function (x) { R[i].may[x] = (R[i].may[x] || 0) + 1; }); R[i].fan[m.p[s]] = (R[i].fan[m.p[s]] || 0) + 1;
      }); });
    });
    var dip = P && P.share ? P : null; if (dip) all.forEach(function (i) { if (dip.ans[i] && !dip.store[i]) R[i].text.push(dip.ans[i]); });
    var top = topLine(G);
    if (top) add(top.i, 200, 'best', 'Best Bite', top.s != null ? (short(top.a) ? q(top.a) : 'Their answer') + ' took ' + Math.round(top.s * 100) + '% of the Big Dip.' : (short(top.a) ? q(top.a) : 'Their best punchline') + ' got ' + of(top.v, top.t) + '.');
    most(function (i) { return stat(G, i).sweep; }, 1, function (i, n) { add(i, 95, 'sweep', 'Heavy Crumbler', n === 1 ? 'They left a rival without a single vote.' : 'They left ' + num(n) + ' rivals without a single vote.'); });
    most(function (i) { return stat(G, i).swept; }, 2, function (i, n) { add(i, 90, 'swept', 'Most Crumbled', num(n).replace(/^./, function (c) { return c.toUpperCase(); }) + ' of their crackers were smashed to bits.'); });
    most(function (i) { return stat(G, i).store; }, 1, function (i, n) { add(i, 60 + 8 * Math.min(4, n), 'store', 'Store Regular', n === 1 ? 'They got a punchline out of the box.' : 'They got ' + num(n) + ' punchlines out of the box.'); });
    if (dip) most(function (i) { return dip.pts[i] || 0; }, 10, function (i, n) { add(i, 78, 'dip', 'Dip Champion', 'Their Big Dip answer earned ' + n.toLocaleString('en-US') + ' points.'); });
    if (dip) most(function (i) { return count(dip.votes[i]); }, 8, function (i, n) { add(i, 84, 'cannon', 'Cheese Cannon', 'They threw ' + num(n) + ' slices in the Big Dip.'); });
    if (dip) all.forEach(function (i) { var o = dip.votes[i] || {}, k = Object.keys(o); if (k.length === 1 && o[k[0]] >= 3) add(i, 58, 'allin', 'All In', 'They threw all their cheese at one answer.'); if (k.length >= 3 && k.length === dip.order.filter(function (x) { return x !== i; }).length && k.every(function (x) { return o[x] === o[k[0]]; })) add(i, 74, 'fair', 'Fair Shares', 'They gave every answer the same amount of cheese.'); });
    // the climb and the fall: where they stood before the Big Dip, or after round one
    var past = (G.past || []).slice(1).filter(function (l) { return l.some(function (x) { return x; }); }), last = past[past.length - 1];
    if (last) { var o = all.slice().sort(function (a, b) { return (last[b] || 0) - (last[a] || 0); }), at = {}; all.forEach(function (i) { at[i] = 1 + o.filter(function (x) { return (last[x] || 0) > (last[i] || 0); }).length; });
      most(function (i) { return last[i] == null ? 0 : at[i] - r.place[i]; }, 2, function (i, n) { add(i, 70 + 5 * Math.min(4, n), 'rise', 'Late Riser', 'They went from ' + ordw(at[i]) + ' to ' + ordw(r.place[i]) + ' in the Big Dip.'); });
      most(function (i) { return last[i] == null ? 0 : r.place[i] - at[i]; }, 2, function (i) { add(i, 64, 'fall', 'Butter Side Down', 'They went from ' + ordw(at[i]) + ' to ' + ordw(r.place[i]) + ' in the Big Dip.'); }); }
    all.forEach(function (i) {
      var x = R[i], p = ps[i], F = G.fin || [], one = 0, end = 0, near = 0, far = 0;
      F.forEach(function (l) { if (!l) return; if (l[0] === i) one++; if (l.length > 2 && l[l.length - 1] === i) end++; });
      if (one) add(i, 40 + 9 * one, 'fast', 'Fast Food', one === 1 ? 'They finished writing before anybody else.' : 'They finished writing first ' + times(one) + '.');
      if (end) add(i, 40 + 9 * end, 'slow', 'Slow Cooker', end === 1 ? 'Everybody waited for their last punchline.' : 'Everybody waited for their punchlines ' + times(end) + '.');
      if (stat(G, i).miss) add(i, 50, 'miss', 'Silent Type', stat(G, i).miss === 1 ? 'The timer beat them to a punchline.' : 'The timer beat them ' + times(stat(G, i).miss) + '.');
      x.mine.forEach(function (m) {
        if (m.jinx && ps[m.them]) add(i, 88, 'jinx' + (all.indexOf(m.them) > all.indexOf(i) ? 'a' : 'b'), all.indexOf(m.them) > all.indexOf(i) ? 'Great Minds' : 'Joke Twin', 'They wrote the same joke as ' + ps[m.them].name + '.');
        if (m.walk) add(i, 45, 'walk', 'Table for One', 'They won because nobody else showed up.');
        if (m.tie) add(i, 48, 'tie', 'Half and Half', 'Their matchup with ' + ps[m.them].name + ' was a tie.');
        if (m.duel && m.by === 1 && m.t > 2) near++; if (m.duel && m.by === -1 && m.t > 2) far++;
      });
      if (near) add(i, 38 + 6 * near, 'near', 'Won by a Crumb', near === 1 ? 'They won a matchup by a single vote.' : 'They won ' + num(near) + ' matchups by a single vote.');
      if (far) add(i, 38 + 6 * far, 'far', 'So Close', far === 1 ? 'They lost a matchup by a single vote.' : 'They lost ' + num(far) + ' matchups by a single vote.');
      Object.keys(x.fan).forEach(function (o) { var n = x.fan[o]; if (n >= 2 && ps[o]) add(i, 44 + 8 * Math.min(4, n) + (n === x.may[o] ? 8 : 0), 'fan', 'Biggest Fan', n === x.may[o] ? 'They voted for ' + ps[o].name + ' every chance they got.' : 'They voted for ' + ps[o].name + ' ' + times(n) + '.'); });
      if (x.n >= 3 && x.good === x.n) add(i, 72, 'taste', 'Good Taste', 'Every punchline they voted for won.');
      if (x.lone) add(i, 46, 'lone', 'Lone Cheese', short(x.lone) ? 'They were the only one who liked ' + q(x.lone) + '.' : 'They voted for one nobody else liked.');
      if (x.mine.length >= 2 && x.mine.every(function (m) { return m.duel && m.won; })) add(i, 86, 'streak', 'Never Stale', 'They won every matchup they were in.');
      if (p.from > 1) add(i, 52, 'late', 'Fashionably Late', 'They joined in round ' + num(p.from) + ' and still scored ' + p.score.toLocaleString('en-US') + '.');
      var hot = Math.max.apply(0, [0].concat(x.mine.map(function (m) { return m.pts; }))); x.hot = hot;
    });
    most(function (i) { return R[i].bad; }, 2, function (i, n) { add(i, 55 + 4 * Math.min(4, n), 'dog', 'Underdog Lover', 'They voted for the losing side ' + times(n) + '.'); });
    most(function (i) { return R[i].good; }, 2, function (i, n) { add(i, 54, 'eye', 'Eye for Talent', 'They voted for the winning side ' + times(n) + '.'); });
    most(function (i) { return R[i].hot; }, 1000, function (i, n) { add(i, 56, 'haul', 'Biggest Haul', 'One punchline earned them ' + n.toLocaleString('en-US') + ' points.'); });
    var words = function (a) { return a.split(/\s+/).filter(function (w) { return /[a-z0-9\u00c0-\uffff]/i.test(w); }).length; };
    most(function (i) { return Math.max.apply(0, [0].concat(R[i].text.map(words))); }, 7, function (i, n) { add(i, 57, 'long', 'The Whole Loaf', 'One of their punchlines was ' + num(n) + ' words long.'); });
    most(function (i) { return R[i].text.length ? -Math.min.apply(0, R[i].text.map(function (a) { return a.length; })) : -999; }, -12, function (i, n) { var a = R[i].text.filter(function (x) { return x.length === -n; })[0]; add(i, 47, 'brief', 'Bite-Sized', q(a) + ' was the shortest punchline of the show.'); });
    most(function (i) { return R[i].text.join('').split('!').length - 1; }, 2, function (i, n) { add(i, 50, 'loud', 'Extra Loud', 'They used ' + num(n) + ' exclamation points.'); });
    if (r.order.length > 1 && r.place[r.order[1]] === 2) { var g = ps[r.order[0]].score - ps[r.order[1]].score; if (g >= 500) add(r.order[0], 62, 'lead', 'Runaway Cracker', 'They won by ' + g.toLocaleString('en-US') + ' points.'); else add(r.order[1], 68, 'second', 'Nearly Cheese', 'They were ' + g.toLocaleString('en-US') + ' points away from winning.'); }
    var bots = all.filter(function (i) { return ps[i].cpu; }); if (bots.length > 1 && bots.length < N) { bots.sort(function (a, b) { return ps[b].score - ps[a].score; }); if (ps[bots[0]].score > ps[bots[1]].score) add(bots[0], 42, 'robot', 'Head Robot', 'They outscored every other robot.'); }
    cand.sort(function (a, b) { return b.w - a.w; }).forEach(function (c) { if (out[c.i] || used[c.id]) return; out[c.i] = { id: c.id, t: c.t, w: c.why }; used[c.id] = 1; });
    // nobody goes without
    var OWN = ['House Special', 'Crowd Pleaser', 'Secret Recipe', 'Fresh Batch', 'Chef’s Choice', 'Local Favorite'], ODD = ['Acquired Taste', 'Hidden Gem', 'Before Their Time', 'Too Good for Us', 'Limited Edition', 'Cult Classic'], MUM = ['Food Critic', 'Quiet Crumb', 'Silent Partner', 'Listening Ear'];
    all.forEach(function (i) {
      if (out[i]) return; var b = R[i].mine.filter(function (m) { return m.a && !m.store && m.v; }).sort(function (a, b) { return b.v / b.t - a.v / a.t || b.v - a.v; })[0], a = R[i].text.filter(short)[0];
      if (b && OWN.length) out[i] = { id: 'own', t: OWN.shift(), w: (short(b.a) ? q(b.a) : 'Their best punchline') + ' got ' + of(b.v, b.t) + '.' };
      else if (R[i].text.length && ODD.length) out[i] = { id: 'odd', t: ODD.shift(), w: (a ? q(a) : 'Their best punchline') + ' deserved more cheese.' };
      else out[i] = { id: 'mum', t: MUM.shift() || 'Good Company', w: 'They let everybody else tell the jokes.' };
    });
    return out;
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
    } else if (G.phase === 'dipvote') { y.q = G.pot.text; y.items = G.pot.order.filter(function (x) { return x !== i; }).map(function (x) { return { i: x, a: G.pot.ans[x] }; }); y.threw = G.pot.votes[i] || {}; }
    else if (G.phase === 'dipped') { y.pts = G.pot.pts[i]; y.ptsAt = 500 + (G.pot.rankAt[G.pot.rank.indexOf(i)] || 0); }
    else if (G.phase === 'crown') y.sup = yours(G, i);
    return y;
  }
  return { MIN: 3, MAX: 12, MAXLEN: MAXLEN, begin: begin, next: next, need: need, act: act, bot: bot, botWait: botWait, pub: pub, you: you, awards: awards, supers: supers1, yours: yours, topLine: topLine };
});
