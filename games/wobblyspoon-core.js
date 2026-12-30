// The Wobbly Spoon's rules, robots and what each device may see, in plain JSON: the page, the online host and Node all
// run this file (scripts/wobblyspoon-sim.js plays thousands of robot games with it). An original game (CLAUDE.md, The
// Wobbly Spoon): each customer's order ticket is a silly question, everyone cooks up a funny answer in secret, the
// answers come out as plates with no names on them, and everyone leaves coins on the plates that made them laugh.
//
// Game state g:
//   ph 'open' (the course's sign) | 'write' | 'tip' | 'bill' | 'over'
//   plan ['b','b','l','l','s']  the courses: breakfast, lunch rush (an ingredient to use), sent back
//   r    which course (from 0); tabs [{k ticket, who [cooks], ing, back, ord [cooks in plate order], tips [{plate: coins}|null by player]}]
//   ti   the table being tipped (seven or more cooks are split over two tables, and everyone tips at both)
//   ans  each player's answer this course (null: still cooking; '': nothing came out)
(function (root) {
  'use strict';
  var COINS = 3, MOST = 2, BONUS = 2, SORRY = 1, SPLIT = 7, MAXLEN = 70, MINP = 3, MAXP = 12;
  var PLANS = { short: ['b', 'l', 's'], full: ['b', 'b', 'l', 'l', 's'] };
  var D = { tickets: [], cust: {}, ings: [], ingA: [], sent: [] };
  function setData(d) { D = d; }

  // a seeded roll of the dice, kept in the state, so an undo or a second look comes out the same
  function rnd(g) { g.rs = (g.rs + 0x6D2B79F5) | 0; var t = Math.imul(g.rs ^ (g.rs >>> 15), 1 | g.rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function mix(g, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(g) * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clean(s) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAXLEN).trim(); }

  // cfg {mode, players [{name, color, cpu, pid, dev}], timer (seconds, 0 off), len 'short'|'full', seed, deck (ticket order)}
  function newGame(cfg) {
    var g = { v: 1, ws: 1, mode: cfg.mode, rs: cfg.seed == null ? Math.floor(Math.random() * 2147483647) : cfg.seed | 0, timer: +cfg.timer || 0,
      players: cfg.players.map(function (p) { return { name: p.name, color: p.color, cpu: !!p.cpu, pid: p.pid, dev: p.dev, gone: false, coins: 0 }; }),
      plan: (PLANS[cfg.len] || PLANS.full).slice(), r: -1, ti: 0, tabs: [], ans: [], ph: 'open', log: [], used: [], started: Date.now(), deadline: 0, botAt: [] };
    g.deck = (cfg.deck || mix(g, D.tickets.map(function (t, i) { return i; }))).slice();
    g.pantry = mix(g, D.ings.map(function (t, i) { return i; }));
    course(g);
    return g;
  }
  function here(g) { var o = []; g.players.forEach(function (p, i) { if (!p.gone) o.push(i); }); return o; }
  // the next ticket: not from a customer already at this course's other table, if that can be helped
  function drawTicket(g, not) {
    var k = -1;
    for (var i = 0; i < g.deck.length; i++) if (D.tickets[g.deck[i]] && not.indexOf(D.tickets[g.deck[i]].c) < 0) { k = i; break; }
    if (k < 0) k = 0;
    if (!g.deck.length) { g.deck = mix(g, g.used); g.used = []; }
    var t = g.deck.splice(k, 1)[0]; g.used.push(t); return t;
  }
  function course(g) {
    g.r++; g.ti = 0; g.ph = 'open'; g.deadline = 0;
    var cooks = mix(g, here(g)), n = cooks.length >= SPLIT ? 2 : 1, half = Math.ceil(cooks.length / 2);
    var kind = g.plan[g.r], seen = [], plates = [];
    if (kind === 's') {
      // the plates a customer sends back: ones that earned something first, people's before the computer's, and never two
      // by the same cook
      g.log.forEach(function (l, li) { l.pl.forEach(function (p, pi) { if (g.players[p.p] && !g.players[p.p].gone) plates.push({ l: li, i: pi, p: p.p, w: (p.n ? 2 : 0) + (g.players[p.p].cpu ? 0 : 3) + rnd(g) * 2 }); }); });
      plates.sort(function (a, b) { return b.w - a.w; });
    }
    g.tabs = [];
    for (var t = 0; t < n; t++) {
      var who = n === 1 ? cooks : t === 0 ? cooks.slice(0, half) : cooks.slice(half), tb = { who: who.slice().sort(function (a, b) { return a - b; }), ing: null, back: null, ord: null, tips: null, res: null };
      if (kind === 's' && plates.length) {
        var pk = plates.filter(function (x) { return !g.tabs.some(function (o) { return o.back && o.back.p === x.p; }); })[0];
        if (pk) { var L = g.log[pk.l]; tb.back = { p: pk.p, a: L.pl[pk.i].a }; tb.k = L.k; }
      }
      if (tb.k == null) { tb.k = drawTicket(g, seen); }
      seen.push(D.tickets[tb.k].c);
      if (kind === 'l') { if (!g.pantry.length) g.pantry = mix(g, D.ings.map(function (x, i) { return i; })); tb.ing = g.pantry.shift(); }
      g.tabs.push(tb);
    }
    g.ans = g.players.map(function () { return null; });
  }
  function tabOf(g, i) { for (var t = 0; t < g.tabs.length; t++) if (g.tabs[t].who.indexOf(i) >= 0) return t; return -1; }
  // the ingredient is in the answer: the word itself, or with an ending on it (pickles), never the middle of another word
  function hasIng(text, k) { var g = D.ings[k]; return !!g && new RegExp('(^|[^a-z])' + (g.s || g.w), 'i').test(String(text)); }

  function waiting(g) {   // whose move it is, by seat
    if (g.ph === 'write') return here(g).filter(function (i) { return tabOf(g, i) >= 0 && g.ans[i] == null; });
    if (g.ph === 'tip') return here(g).filter(function (i) { return !g.tabs[g.ti].tips[i] && canTip(g, i) > 0; });
    return [];
  }
  function allIn(g) { return !waiting(g).length; }
  // how many coins a player can leave at the table being tipped: 3, but only 2 on one plate and none on their own
  function canTip(g, i) { var tb = g.tabs[g.ti]; return Math.min(COINS, MOST * tb.ord.filter(function (p) { return p !== i; }).length); }

  function apply(g, who, a) {
    var me = g.players[who];
    if (a.t === 'cook' && g.ph === 'open') { g.ph = 'write'; if (allIn(g)) return serve(g); return true; }
    if (a.t === 'ans' && g.ph === 'write') {
      if (!me || me.gone || g.ans[who] != null || tabOf(g, who) < 0) return false;
      g.ans[who] = clean(a.a); return true;
    }
    if (a.t === 'serve' && g.ph === 'write') return serve(g);
    if (a.t === 'tip' && g.ph === 'tip') {
      var tb = g.tabs[g.ti]; if (!me || me.gone || tb.tips[who] || !a.c || typeof a.c !== 'object') return false;
      var c = {}, sum = 0, ok = true;
      Object.keys(a.c).forEach(function (k) { var n = a.c[k], p = tb.ord[k]; if (!n) return; if (n !== Math.floor(n) || n < 0 || n > MOST || p == null || p === who) ok = false; else { c[+k] = n; sum += n; } });
      if (!ok || sum > COINS) return false;
      tb.tips[who] = c; return true;
    }
    if (a.t === 'bill' && g.ph === 'tip') return bill(g);
    if (a.t === 'next' && g.ph === 'bill') {
      if (g.ti < g.tabs.length - 1) { g.ti++; toTable(g); return true; }
      if (g.r >= g.plan.length - 1 || here(g).length < 2) { g.ph = 'over'; return true; }
      course(g); return true;
    }
    return false;
  }
  function serve(g) {
    g.players.forEach(function (p, i) { if (g.ans[i] == null) g.ans[i] = ''; });
    g.tabs.forEach(function (tb) { tb.ord = mix(g, tb.who.filter(function (i) { return g.ans[i]; })); tb.tips = g.players.map(function () { return null; }); });
    g.ti = 0; toTable(g); return true;
  }
  function toTable(g) { g.ph = 'tip'; if (!g.tabs[g.ti].ord.length) bill(g); }
  function bill(g) {
    var tb = g.tabs[g.ti];
    tb.res = tb.ord.map(function (p, k) {
      var from = [], n = 0; tb.tips.forEach(function (c, i) { if (c && c[k]) { from.push([i, c[k]]); n += c[k]; } });
      var b = tb.ing != null && n > 0 && hasIng(g.ans[p], tb.ing) ? BONUS : 0;
      return { p: p, a: g.ans[p], n: n, b: b, from: from };
    });
    tb.res.forEach(function (x) { g.players[x.p].coins += x.n + x.b; });
    // a cook whose plate came back gets a coin for the trouble
    if (tb.back) { tb.sorry = SORRY; g.players[tb.back.p].coins += SORRY; }
    g.log.push({ r: g.r, m: g.plan[g.r], k: tb.k, ing: tb.ing, back: tb.back, pl: tb.res.map(function (x) { return { p: x.p, a: x.a, n: x.n, b: x.b, f: x.from.length }; }) });
    g.ph = 'bill'; return true;
  }
  // a clean sweep: everyone who could tip a plate did, and at least half of them left both coins
  function sweep(g, tb, x) { var n = here(g).filter(function (i) { return i !== x.p; }).length; return n >= 3 && x.from.length >= n && x.n >= Math.ceil(n * 1.5); }

  // ── The computer cooks ──
  function botCook(g, i) {
    var t = tabOf(g, i); if (t < 0) return '';
    var tb = g.tabs[t], T = D.tickets[tb.k], used = g.ans.filter(Boolean), pool;
    if (tb.back) pool = D.sent;
    else if (tb.ing != null && rnd(g) < 0.75) { var I = D.ings[tb.ing]; pool = D.ingA.map(function (s) { return cap(s.replace(/\{a\}/g, I.a).replace(/\{p\}/g, I.p).replace(/\{w\}/g, I.w)); }); }
    else pool = T.a;
    var free = pool.filter(function (s) { return used.indexOf(clean(s)) < 0 && g.log.every(function (l) { return l.pl.every(function (p) { return p.a !== clean(s); }); }); });
    if (!free.length) free = D.any.filter(function (s) { return used.indexOf(s) < 0; });
    if (!free.length) free = pool;
    return free[Math.floor(rnd(g) * free.length)];
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function botTip(g, i) {
    var tb = g.tabs[g.ti], c = {}, left = canTip(g, i);
    var w = tb.ord.map(function (p, k) { return { k: k, w: p === i ? 0 : 0.35 + rnd(g) + (g.players[p].cpu ? 0 : 0.25) + (tb.ing != null && hasIng(g.ans[p], tb.ing) ? 0.2 : 0) }; });
    while (left > 0) {
      var b = null; w.forEach(function (x) { if (x.w > 0 && (c[x.k] || 0) < MOST && (!b || x.w > b.w)) b = x; });
      if (!b) break; c[b.k] = (c[b.k] || 0) + 1; b.w *= 0.6; left--;
    }
    return c;
  }

  // ── Coming and going online ──
  function join(g, p) {
    g.players.push({ name: p.name, color: p.color, cpu: false, pid: p.pid, dev: p.dev, gone: false, coins: 0, late: 1 });
    g.ans.push(null); g.botAt.push(0); var i = g.players.length - 1;
    // someone who sits down while the others are still cooking cooks too; later, they start by tipping
    if (g.ph === 'open' || g.ph === 'write') g.tabs.slice().sort(function (a, b) { return a.who.length - b.who.length; })[0].who.push(i);
    else g.tabs.forEach(function (tb) { if (tb.tips) tb.tips.push(null); });
    return i;
  }

  // ── What one device may see (i: a seat; -1: the shared screen or the table between two people) ──
  // Nobody is sent whose plate is whose, or what anyone wrote but themselves, until the coins are counted.
  function viewFor(g, i) {
    var t = g.ph === 'write' || g.ph === 'open' ? (i >= 0 ? tabOf(g, i) : -1) : g.ti, wait = waiting(g);
    var V = { ws: 1, mode: g.mode, me: i, ph: g.ph, r: g.r, plan: g.plan, ti: g.ti, nt: g.tabs.length, timer: g.timer, mine: i >= 0 ? g.ans[i] : null, t: t,
      players: g.players.map(function (p, k) { return { name: p.name, color: p.color, cpu: p.cpu, gone: p.gone, coins: p.coins, wait: wait.indexOf(k) >= 0, tab: tabOf(g, k) }; }),
      tabs: g.tabs.map(function (tb) { var T = D.tickets[tb.k]; return { k: tb.k, c: T.c, q: T.q, ing: tb.ing == null ? null : D.ings[tb.ing], back: tb.back, who: tb.who }; }) };
    if (g.ph === 'tip' || g.ph === 'bill') {
      var tb = g.tabs[g.ti];
      if (g.ph === 'tip') { V.plates = tb.ord.map(function (p) { return { a: g.ans[p], own: p === i }; }); V.coins = i >= 0 ? canTip(g, i) : 0; V.gave = i >= 0 ? tb.tips[i] : null; }
      else V.plates = tb.res.map(function (x) { return { a: x.a, own: x.p === i, p: x.p, n: x.n, b: x.b, from: x.from, sweep: sweep(g, tb, x) }; });
      if (g.ph === 'bill') { V.sorry = tb.sorry || 0; V.lost = tb.who.filter(function (p) { return !g.ans[p] && !g.players[p].gone; }); V.last = g.ti === g.tabs.length - 1 && g.r === g.plan.length - 1; }
    }
    if (g.ph === 'over') V.done = summary(g);
    return V;
  }
  function summary(g) {
    var top = Math.max.apply(null, g.players.map(function (p) { return p.coins; })), dish = null;
    g.log.forEach(function (l) { l.pl.forEach(function (x) { if (x.n && (!dish || x.n > dish.n || (x.n === dish.n && x.f > dish.f))) dish = { p: x.p, a: x.a, n: x.n, f: x.f, k: l.k, c: D.tickets[l.k].c, q: D.tickets[l.k].q, back: l.back, m: l.m }; }); });
    return { mode: g.mode, started: g.started, players: g.players.map(function (p) { return { name: p.name, color: p.color, cpu: p.cpu, coins: p.coins, gone: p.gone }; }),
      win: g.players.map(function (p, i) { return i; }).filter(function (i) { return top > 0 && g.players[i].coins === top; }), dish: dish,
      log: g.log.map(function (l) { return { r: l.r, m: l.m, c: D.tickets[l.k].c, q: D.tickets[l.k].q, ing: l.ing == null ? null : D.ings[l.ing].w, back: l.back, pl: l.pl }; }) };
  }

  var api = { COINS: COINS, MOST: MOST, BONUS: BONUS, SORRY: SORRY, MAXLEN: MAXLEN, MINP: MINP, MAXP: MAXP, SPLIT: SPLIT, setData: setData, data: function () { return D; }, newGame: newGame, apply: apply,
    waiting: waiting, allIn: allIn, tabOf: tabOf, canTip: canTip, hasIng: hasIng, botCook: botCook, botTip: botTip, join: join, viewFor: viewFor, summary: summary, clean: clean, here: here };
  root.SpoonCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
