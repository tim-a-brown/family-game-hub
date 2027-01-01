// Everything Tarquin has to record for Wisecrackers: every line the Big Cheese can say, by its moment, straight out of
// games/couch/lines.js (scripts/couch-voice.md). node scripts/wisecrackers-tarquin.js prints it with the count and the cost.
const L = require('../games/couch/lines.js'), S = {};
for (const g of [L.wisecrackers, L.all, L.wait.wisecrackers]) for (const k in g) S[k] = (S[k] || []).concat(g[k]);
module.exports = S;
if (require.main === module) { let n = 0, c = 0; for (const k in S) { console.log(k + ':'); for (const t of S[k]) { console.log('  ' + t); n++; c += t.length; } } console.log(n + ' lines, ' + c + ' characters, about ' + Math.ceil(c / 2) + ' credits'); }
