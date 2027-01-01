// node scripts/couch-sim.js: plays whole games of Wisecrackers and Weigh In with computer players (3 to 12 of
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
  let wait = 0, chars = 0; for (const g in L.wait) for (const k in L.wait[g]) for (const t of L.wait[g][k]) if (!fs.existsSync(dir + id(t))) { wait++; chars += t.length; }
  console.log(wait + ' more lines wait to be recorded (lines.js WAIT), about ' + Math.ceil(chars / 2) + ' credits');
  console.log(want.size + ' lines', 'without a clip: ' + (miss.join(' / ') || 'none'), 'clips with no line: ' + (fs.readdirSync(dir).filter(f => !want.has(f)).join(' ') || 'none')); process.exit(miss.length ? 1 : 0);
}
let games = 0;
for (const core of [W, S]) for (let n = 3; n <= 12; n++) for (const how of [{}, { rounds: 1 }, { mute: 1 }, { mute: n }, { late: 1 }, { leave: 1 }, { late: 1, leave: 1, mute: 2 }, { lv: ['easy', 'hard', 'dry', 'silly', 'pun'] }]) for (let r = 0; r < 12; r++) { play(core, n, how); games++; }
console.log(games + ' games played through');
for (const [nm, core] of [['Wisecrackers', W], ["Weigh In", S]]) { const t = []; for (let i = 0; i < 300; i++) t.push(play(core, 6, {}).G.players.map(p => p.score).sort((a, b) => b - a)); const m = k => Math.round(t.reduce((a, x) => a + x[k], 0) / t.length); console.log(nm, 'scores with six:', [0, 1, 2, 3, 4, 5].map(m).join(' ')); }
// how the computer players play: Weigh In's levels by how far they land and what they score, Wisecrackers' senses of humor by
// how often a robot found a line of its own kind
{ const lv = ['easy', 'normal', 'hard', 'expert'], t = {}; for (let r = 0; r < 300; r++) play(S, 8, { lv, each: (G, ph) => { if (ph === 'reveal') Object.entries(G.c[G.at].g).forEach(([i, g]) => { const x = t[lv[i % 4]] = t[lv[i % 4]] || { n: 0, on: 0, one: 0, bet: 0, pts: 0 }; x.n++; x.on += Math.abs(g.v - G.c[G.at].spot) <= 4; x.one += Math.abs(g.v - G.c[G.at].spot) <= 14; x.bet += !!g.big; x.pts += g.pts; }); } });
  for (const k of lv) { const x = t[k], p = v => Math.round(v / x.n * 100) + '%'; console.log('Weigh In', k + ':', p(x.on), 'on the notch,', p(x.one), 'within one,', p(x.bet), 'bet,', Math.round(x.pts / x.n), 'points a guess'); } }
{ const D = require('../games/wisecrackers/data.js'), lv = ['dry', 'silly', 'pun'], t = {}, all = D.prompts.concat(D.dips), of = {}; all.forEach(q => q.slice(1).forEach((a, k) => { of[C.clean(a, 70)] = D.moods[q[0]][k]; }));
  for (let r = 0; r < 300; r++) play(W, 6, { lv, each: (G, ph) => { if (ph === 'tally') G.m[G.at].p.forEach((i, s) => { const x = t[lv[i % 3]] = t[lv[i % 3]] || { n: 0, own: 0 }; x.n++; x.own += of[G.m[G.at].ans[s]] === lv[i % 3]; }); } });
  console.log('Wisecrackers', lv.map(k => k + ' ' + Math.round(t[k].own / t[k].n * 100) + '% its own kind').join(', ')); }
// Weigh In is fair: the ten notches come up alike for people and for the robots' own clues, and a robot that guesses never so
// much as looks at the real notch (reading it, or a clue's rated hints, throws here)
{ const people = Array(10).fill(0), bots = Array(10).fill(0); let peeked = 0, asked = 0;
  for (let r = 0; r < 3000; r++) play(S, 8, { mute: 4, lv: ['easy', 'normal', 'hard', 'expert'], each: (G, ph) => {
    if (ph === 'make' ) G.c.forEach(c => (G.players[c.i].cpu ? G.kind === 'write' ? bots : [] : people)[(c.spot - 5) / 10]++);
    if (ph === 'guess') { const c = G.c[G.at], s = c.spot, g = c.g; c.g = {}; for (const k of ['spot', 'hint', 'bd']) { const v = c[k]; Object.defineProperty(c, k, { configurable: true, enumerable: true, get() { peeked++; return v; } }); }
      G.players.forEach((p, i) => { if (p.cpu && i !== c.i) { asked++; S.bot(G, i); } }); for (const k of ['spot', 'hint', 'bd']) { const was = peeked, v = c[k]; peeked = was; Object.defineProperty(c, k, { value: v, writable: true, configurable: true, enumerable: true }); } c.g = g; } } });
  const pc = a => { const t = a.reduce((x, y) => x + y); return a.map(x => (x / t * 100).toFixed(1)).join(' ') + ' % of ' + t; };
  console.log('Weigh In notches 1 to 10, people:', pc(people)); console.log('Weigh In notches 1 to 10, robots\' written clues:', pc(bots)); console.log('Weigh In robots asked to guess ' + asked + ' times, looked at the real notch ' + peeked + ' times'); if (peeked) process.exitCode = 1; }
module.exports = play;
