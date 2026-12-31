// node scripts/couch-sim.js: plays whole games of Wisecrackers and Weigh Off with computer players (3 to 12 of
// them), with people who never answer, leave, come back and join part way, and checks every scene can be reached and left.
const C = require('../games/couch/core.js'), W = require('../games/wisecrackers/core.js'), S = require('../games/weighoff/core.js');
function play(core, n, how) {
  const G = { v: 1, opts: { rounds: how.rounds || 2, timer: '1' }, players: [], phase: 'lobby', k: 0 };
  for (let i = 0; i < n; i++) G.players.push({ pid: i, name: 'P' + i, color: '#fff', look: i, cpu: i >= (how.mute || 0), lv: how.lv ? how.lv[i % how.lv.length] : undefined, score: 0 });
  core.begin(G); const seen = {}; let guard = 0;
  while (G.phase !== 'over') {
    if (++guard > 600) throw new Error('stuck at ' + G.phase);
    seen[G.phase] = (seen[G.phase] || 0) + 1;
    if (how.late && guard === 5) G.players.push({ pid: 99, name: 'Late', color: '#000', look: 1, cpu: true, score: 0, was: 0, from: (G.round || 0) + 1 });
    if (how.leave && guard === 9) G.players[1].left = true;
    G.players.forEach((p, i) => { let a, c = 0; while (p.cpu && (a = core.need(G, i)) && c++ < 4) { const b = a === 'ready' ? { t: 'ready' } : core.bot(G, i); if (!b || !core.act(G, i, b)) throw new Error('bot refused ' + G.phase + ' ' + a); } core.you(G, i); });
    JSON.stringify(core.pub(G)); if (how.each) how.each(G, G.phase); core.next(G);
  }
  const P = core.pub(G); if (P.order.length !== G.players.length) throw new Error('order');
  return { seen, top: Math.max(...G.players.map(p => p.score)), G };
}
if (process.argv[2] === 'voice') {   // every line the announcer can say has its clip, and no clip is left over
  const L = require('../games/couch/lines.js'), fs = require('fs'), dir = __dirname + '/../games/couch/voice/', id = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return ((h >>> 0) % 60466176).toString(36) + '.mp3'; };
  const want = new Set(), miss = []; for (const g in L) for (const k in L[g]) for (const t of L[g][k]) { want.add(id(t)); if (!fs.existsSync(dir + id(t))) miss.push(t); }
  console.log(want.size + ' lines', 'without a clip: ' + (miss.join(' / ') || 'none'), 'clips with no line: ' + (fs.readdirSync(dir).filter(f => !want.has(f)).join(' ') || 'none')); process.exit(miss.length ? 1 : 0);
}
let games = 0;
for (const core of [W, S]) for (let n = 3; n <= 12; n++) for (const how of [{}, { rounds: 1 }, { mute: 1 }, { mute: n }, { late: 1 }, { leave: 1 }, { late: 1, leave: 1, mute: 2 }, { lv: ['easy', 'hard', 'dry', 'silly', 'pun'] }]) for (let r = 0; r < 12; r++) { play(core, n, how); games++; }
console.log(games + ' games played through');
for (const [nm, core] of [['Wisecrackers', W], ["Weigh Off", S]]) { const t = []; for (let i = 0; i < 300; i++) t.push(play(core, 6, {}).G.players.map(p => p.score).sort((a, b) => b - a)); const m = k => Math.round(t.reduce((a, x) => a + x[k], 0) / t.length); console.log(nm, 'scores with six:', [0, 1, 2, 3, 4, 5].map(m).join(' ')); }
// how the computer players play: Weigh Off's levels by how far they land and what they score, Wisecrackers' senses of humor by
// how often a robot found a line of its own kind
{ const lv = ['easy', 'normal', 'hard', 'expert'], t = {}; for (let r = 0; r < 300; r++) play(S, 8, { lv, each: (G, ph) => { if (ph === 'reveal') Object.entries(G.c[G.at].g).forEach(([i, g]) => { const x = t[lv[i % 4]] = t[lv[i % 4]] || { n: 0, on: 0, one: 0, bet: 0, pts: 0 }; x.n++; x.on += Math.abs(g.v - G.c[G.at].spot) <= 4; x.one += Math.abs(g.v - G.c[G.at].spot) <= 14; x.bet += !!g.big; x.pts += g.pts; }); } });
  for (const k of lv) { const x = t[k], p = v => Math.round(v / x.n * 100) + '%'; console.log('Weigh Off', k + ':', p(x.on), 'on the notch,', p(x.one), 'within one,', p(x.bet), 'bet,', Math.round(x.pts / x.n), 'points a guess'); } }
{ const D = require('../games/wisecrackers/data.js'), lv = ['dry', 'silly', 'pun'], t = {}, all = D.prompts.concat(D.dips), of = {}; all.forEach(q => q.slice(1).forEach((a, k) => { of[C.clean(a, 70)] = D.moods[q[0]][k]; }));
  for (let r = 0; r < 300; r++) play(W, 6, { lv, each: (G, ph) => { if (ph === 'tally') G.m[G.at].p.forEach((i, s) => { const x = t[lv[i % 3]] = t[lv[i % 3]] || { n: 0, own: 0 }; x.n++; x.own += of[G.m[G.at].ans[s]] === lv[i % 3]; }); } });
  console.log('Wisecrackers', lv.map(k => k + ' ' + Math.round(t[k].own / t[k].n * 100) + '% its own kind').join(', ')); }
module.exports = play;
