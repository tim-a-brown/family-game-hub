// Builds games/waxpack/photos/index.json from a run of the Wikipedia lookup (results.json: pid -> {img, w, ...}).
// node scripts/build-waxpack-photos.js <results.json> [<results2.json>: a second photo from each article]
// Keeps only pictures on Wikimedia Commons (freely licensed) in formats a browser draws, not logos or signatures.
const fs = require('fs');
const R = JSON.parse(fs.readFileSync(process.argv[2]));
const R2 = process.argv[3] && fs.existsSync(process.argv[3]) ? JSON.parse(fs.readFileSync(process.argv[3])) : {};
function pathOf(u) { const m = /\/wikipedia\/commons\/(?:thumb\/)?([0-9a-f]\/[0-9a-f]{2}\/[^/?]+)/.exec(u || ''); return m && m[1]; }
let alts = 0;
const out = {}; let n = 0, skip = 0;
for (const pid in R) {
  const r = R[pid]; if (!r || !r.img) continue;
  const u = r.img.split('?')[0];
  const m = /\/wikipedia\/commons\/(?:thumb\/)?([0-9a-f]\/[0-9a-f]{2}\/[^/]+)/.exec(u);
  if (!m) { skip++; continue; }
  const path = m[1], file = decodeURIComponent(path.split('/').pop());
  if (!/\.(jpe?g|png|webp|gif|tiff?)$/i.test(file) || /logo|signature|autograph|\.svg/i.test(file)) { skip++; continue; }
  out[pid] = path + '|' + (r.w || 0); n++;
  const a = R2[pid] && R2[pid].img && pathOf(R2[pid].img);
  if (a && a !== path && /\.(jpe?g|png|webp)$/i.test(a)) { out[pid] += '|' + a + '|0'; alts++; }
}
fs.writeFileSync(__dirname + '/../games/waxpack/photos/index.json', JSON.stringify({ v: new Date().toISOString().slice(0, 10), p: out }));
console.log('photos', n, 'with a second', alts, 'skipped', skip);
