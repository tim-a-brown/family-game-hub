// node scripts/wobblyspoon-sim.js [games]: The Wobbly Spoon played by robots, every step checked against a plain reading of
// the rules written here: who may write and tip, 3 coins with at most 2 on a plate and none on your own, the kitchen's 2
// coins for the pantry word, the coin for a plate sent back, the totals, and that no device is ever sent whose plate is whose.
'use strict';
const C = require('../games/wobblyspoon-core.js'), D = require('../games/wobblyspoon/menu.js'), assert = require('assert');
C.setData(D);
const N = +process.argv[2] || 3000;
D.tickets.forEach(t => { assert(D.cust[t.c]); assert(t.q.length <= 100, t.q); assert.strictEqual(t.a.length, 5, t.q); t.a.forEach(a => assert(a.length <= C.MAXLEN, a)); });
[...D.sent, ...D.any].forEach(a => assert(a.length <= C.MAXLEN, a));
D.ings.forEach((g, k) => D.ingA.forEach(s => { const x = s.replace(/\{a\}/g, g.a).replace(/\{p\}/g, g.p).replace(/\{w\}/g, g.w); assert(x.length <= C.MAXLEN, x); assert(C.hasIng(x, k), x); }));
assert(!C.hasIng('I love my onions', D.ings.findIndex(g => g.w === 'Pickle'))); assert(!C.hasIng('unbeaned', D.ings.findIndex(g => g.w === 'Beans')));
let used = 0, lunch = 0, sweeps = 0, ties = 0, coins = 0, rows = 0, rep = 0;
for (let k = 0; k < N; k++) {
  const n = 3 + k % 10, len = k % 2 ? 'short' : 'full', G = { g: null };
  let g = C.newGame({ mode: 'cpu', len, seed: k * 7919 + 1, players: Array.from({ length: n }, (_, i) => ({ name: 'P' + i, color: '#fff', cpu: i > 0 })) });
  const want = g.players.map(() => 0); let steps = 0, joined = false, seen = new Set();
  while (g.ph !== 'over') {
    assert(++steps < 900); g = JSON.parse(JSON.stringify(g));   // (plain JSON all the way)
    if (g.ph === 'open') {
      const all = g.tabs.flatMap(t => t.who).sort((a, b) => a - b); assert.deepStrictEqual(all, C.here(g)); assert.strictEqual(g.tabs.length, all.length >= 7 ? 2 : 1);
      if (g.tabs.length === 2) assert(g.tabs[0].k !== g.tabs[1].k || g.tabs[0].back);
      g.tabs.forEach(t => { if (g.plan[g.r] !== 's') { if (seen.has(t.k)) rep++; seen.add(t.k); } else assert(t.back, 'sent back'); if (g.plan[g.r] === 'l') assert(t.ing != null); });
      if (n < 12 && k % 5 === 0 && !joined && g.r === 1) { joined = true; C.join(g, { name: 'Late', color: '#000' }); want.push(0); }
      if (k % 11 === 0 && g.r === 1) g.players[1].gone = true;
      C.apply(g, 0, { t: 'cook' }); continue;
    }
    if (g.ph === 'write') {
      const w = C.waiting(g); if (!w.length) { C.apply(g, 0, { t: 'serve' }); continue; }
      const i = w[Math.floor(Math.random() * w.length)], v = C.viewFor(g, i);
      assert(!JSON.stringify(v).includes('"ord"')); g.ans.forEach((a, j) => { if (a && j !== i && !D.ings.some(x => x.w === a)) assert(!JSON.stringify(v).includes(JSON.stringify(a)), 'leak'); });
      const skip = Math.random() < 0.04; assert(C.apply(g, i, { t: 'ans', a: skip ? '' : C.botCook(g, i) })); assert(!C.apply(g, i, { t: 'ans', a: 'again' })); continue;
    }
    if (g.ph === 'tip') {
      const w = C.waiting(g), tb = g.tabs[g.ti];
      if (!w.length) {
        const before = g.players.map(p => p.coins); C.apply(g, 0, { t: 'bill' });
        tb.ord.forEach((p, pi) => { let s = 0; tb.tips.forEach(c => { if (c) s += c[pi] || 0; }); if (tb.ing != null) { lunch++; if (new RegExp('\\b' + D.ings[tb.ing].s, 'i').test(g.ans[p])) { used++; if (s) s += 2; } } want[p] += s; coins += s; rows++; });
        if (tb.back) want[tb.back.p] += 1;
        assert.deepStrictEqual(g.players.map(p => p.coins), want); before.forEach((b, i) => assert(g.players[i].coins >= b));
        C.viewFor(g, 0).plates.forEach(x => { if (x.sweep) sweeps++; }); continue;
      }
      const i = w[0], v = C.viewFor(g, i); v.plates.forEach((x, pi) => { assert.deepStrictEqual(Object.keys(x).sort(), ['a', 'own']); assert.strictEqual(x.own, tb.ord[pi] === i); });
      const own = tb.ord.indexOf(i); if (own >= 0) assert(!C.apply(g, i, { t: 'tip', c: { [own]: 1 } })); assert(!C.apply(g, i, { t: 'tip', c: { 0: 3 } })); assert(!C.apply(g, i, { t: 'tip', c: { 0: -1 } })); assert(!C.apply(g, i, { t: 'tip', c: { 99: 1 } }));
      const c = C.botTip(g, i), s = Object.values(c).reduce((a, b) => a + b, 0); assert(s === C.canTip(g, i)); assert(C.apply(g, i, { t: 'tip', c })); continue;
    }
    if (g.ph === 'bill') C.apply(g, 0, { t: 'next' });
  }
  const s = C.summary(g); if (s.win.length > 1) ties++; assert(s.dish && s.dish.n > 0); assert(s.win.every(i => s.players[i].coins === Math.max(...s.players.map(p => p.coins))));
}
console.log(`${N} games, every step agreed. ${D.tickets.length} tickets. Coins a plate ${(coins / rows).toFixed(2)}; pantry word used ${(100 * used / lunch).toFixed(0)}%; ties ${(100 * ties / N).toFixed(0)}%; clean sweeps ${(sweeps / N).toFixed(2)} a game; tickets repeated in a game ${rep}.`);
