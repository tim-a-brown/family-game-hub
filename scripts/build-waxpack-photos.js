// Builds games/waxpack/photos/index.json from a run of the Wikipedia lookup (results.json: pid -> {img, w, ...}).
// node scripts/build-waxpack-photos.js <results.json> [<results2.json>: a second photo from each article]
// Keeps only pictures on Wikimedia Commons (freely licensed) in formats a browser draws, not logos or signatures.
const fs = require('fs');
const R = JSON.parse(fs.readFileSync(process.argv[2]));
// the player's playing years (from the lookup's pool: [pid, first, last, born, firstYear, lastYear])
const POOL = {}; try { JSON.parse(fs.readFileSync(require('path').join(require('path').dirname(process.argv[2]), 'pool.json'))).forEach(p => { POOL[p[0]] = [p[4], p[5]]; }); } catch (e) {}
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
  const yr = f => { const m = /(?:^|[^0-9])(18[6-9]\d|19\d\d|20[0-2]\d)(?:[^0-9]|$)/.exec(f); return m ? +m[1] : 0; };
  const L = [path + '|' + (r.w || 0) + '|' + yr(file)];
  for (const x of (R2[pid] && R2[pid].list) || []) {
    const a = pathOf(x.img); if (!a || a === path || !/\.(jpe?g|png|webp)$/i.test(a)) continue;
    L.push(a + '|0|' + (x.y || 0)); if (L.length >= 5) break;
  }
  if (L.length > 1) alts++;
  const yy = POOL[pid]; out[pid] = (yy ? yy[0] + '-' + yy[1] + '~' : '') + L.join(';'); n++;
}
fs.writeFileSync(__dirname + '/../games/waxpack/photos/index.json', JSON.stringify({ v: new Date().toISOString().slice(0, 10), p: out }));
console.log('photos', n, 'with a second', alts, 'skipped', skip);
