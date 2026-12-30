// node scripts/couch-sim.js: plays whole games of Wisecrackers and That's the Spot! with computer players (3 to 12 of
// them), with people who never answer, leave, come back and join part way, and checks every scene can be reached and left.
const C = require('../games/couch/core.js'), W = require('../games/wisecrackers/core.js'), S = require('../games/thatsthespot/core.js');
function play(core, n, how) {
  const G = { v: 1, opts: { rounds: how.rounds || 2, timer: '1' }, players: [], phase: 'lobby', k: 0 };
  for (let i = 0; i < n; i++) G.players.push({ pid: i, name: 'P' + i, color: '#fff', look: i, cpu: i >= (how.mute || 0), score: 0 });
  core.begin(G); const seen = {}; let guard = 0;
  while (G.phase !== 'over') {
    if (++guard > 600) throw new Error('stuck at ' + G.phase);
    seen[G.phase] = (seen[G.phase] || 0) + 1;
    if (how.late && guard === 5) G.players.push({ pid: 99, name: 'Late', color: '#000', look: 1, cpu: true, score: 0, was: 0, from: (G.round || 0) + 1 });
    if (how.leave && guard === 9) G.players[1].left = true;
    G.players.forEach((p, i) => { let a, c = 0; while (p.cpu && (a = core.need(G, i)) && c++ < 4) { const b = a === 'ready' ? { t: 'ready' } : core.bot(G, i); if (!b || !core.act(G, i, b)) throw new Error('bot refused ' + G.phase + ' ' + a); } core.you(G, i); });
    JSON.stringify(core.pub(G)); core.next(G);
  }
  const P = core.pub(G); if (P.order.length !== G.players.length) throw new Error('order');
  return { seen, top: Math.max(...G.players.map(p => p.score)), G };
}
let games = 0;
for (const core of [W, S]) for (let n = 3; n <= 12; n++) for (const how of [{}, { rounds: 1 }, { mute: 1 }, { mute: n }, { late: 1 }, { leave: 1 }, { late: 1, leave: 1, mute: 2 }]) for (let r = 0; r < 12; r++) { play(core, n, how); games++; }
console.log(games + ' games played through');
for (const [nm, core] of [['Wisecrackers', W], ["That's the Spot!", S]]) { const t = []; for (let i = 0; i < 300; i++) t.push(play(core, 6, {}).G.players.map(p => p.score).sort((a, b) => b - a)); const m = k => Math.round(t.reduce((a, x) => a + x[k], 0) / t.length); console.log(nm, 'scores with six:', [0, 1, 2, 3, 4, 5].map(m).join(' ')); }
module.exports = play;
