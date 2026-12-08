// Wax Pack: players' photos cut from the Spalding and Reach guides (the public domain base ball guides of 1877 to 1921
// that the Library of Congress scanned and archive.org keeps, with their text). A guide printed each spring has a page of
// photos for each club of the season before, numbered, with a caption naming each number ("1, Gessler; 2, Lumley; ...
// BROOKLYN NATIONAL LEAGUE BASE BALL TEAM, 1904. Photos by Horner, Boston."): each one a player in that club's uniform
// in that season, which is what a card of that season wants. The steps, each resumable, keep their work in <work>:
//   node scripts/build-waxpack-photos-guides.js <work> pages
//       every guide (archive.org's search), its text page by page (_hocr_searchtext and _hocr_pageindex), and its pages
//       of numbered photos: the club is the roster of the guide's season (the game's register) that holds the most of the
//       caption's surnames, and each number's player the one man of that surname on it, into <work>/pages.json
//   python3 scripts/waxpack-guides.py look <work> <yunet.onnx> <out.jpg> <id:n> ...
//       the faces on a page as lettered boxes; written down by eye as <work>/map.json {"id:n": "A1 B2 ..."}, with
//       <work>/skip.json (pages left out: a collage whose numbers lie apart from the photos, a bound volume's second guide
//       of uncertain season, a page already taken from another scan), <work>/reject.json {"id:n": [numbers]} (a face hidden,
//       a uniform of another club, a number that can't be read) and <work>/season.json {"id:n": year} where the page's
//       own caption or volume says another season than the guide's
//   python3 scripts/waxpack-guides.py cut <work> <out.jpg> <id:n> ...
//       the crops and a sheet of them, checked by eye: the number printed on each photo against its name
//   node scripts/build-waxpack-photos-guides.js <work> build
//       each crop kept, 300 px tall at most, as games/waxpack/photos/guides/<pid>-<season>.webp, and its entry in
//       games/waxpack/photos/index.json: s:<pid>-<season>|season|team|face|ia:<guide>/n<page> (photos.js reads it).
//       A build replaces every s: entry, so a run is repeatable.
// archive.org is asked with an honest User-Agent, a second and more between requests.
const fs = require('fs'), path = require('path'), cp = require('child_process'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..'), IDX = path.join(ROOT, 'games/waxpack/photos/index.json'), OUT = path.join(ROOT, 'games/waxpack/photos/guides');
const W = process.argv[2], STEP = process.argv[3];
if (!W || !STEP) { console.log('usage: build-waxpack-photos-guides.js <work> pages|build'); process.exit(1); }
const UA = 'FamilyGameHub/1.0 (private family app)', sleep = ms => new Promise(r => setTimeout(r, ms));
const rd = (n, d) => fs.existsSync(path.join(W, n)) ? JSON.parse(fs.readFileSync(path.join(W, n))) : d;
const get = (u, o) => { if (fs.existsSync(o)) return true; try { cp.execFileSync('curl', ['-s', '-f', '-L', '-m', '180', '-A', UA, '-o', o, u]); return true; } catch (e) { try { fs.unlinkSync(o); } catch (x) {} return false; } };
const E = require(path.join(ROOT, 'games/waxpack/engine.js')); E.load(require(path.join(ROOT, 'games/waxpack/mlb.json')));
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
// rosters: season -> club -> surname -> [pid]
const RO = {};
E.db().list.forEach(pl => ['h', 'p'].forEach(r => (E.seasons(pl, r) || []).forEach(s => {
  const t = ((RO[s.y] = RO[s.y] || {})[s.t] = RO[s.y][s.t] || {}), k = fold(pl.l); (t[k] = t[k] || []).includes(pl.id) || t[k].push(pl.id);
})));
// the club whose roster in a season holds most of a caption's surnames, and each number's one man of that surname
function resolve(caps, season) {
  let best = null;
  for (const tm in RO[season] || {}) { const hit = caps.filter(c => RO[season][tm][fold(c[1].split(/\s+/).pop())]).length; if (!best || hit > best.hit) best = { tm, hit }; }
  if (!best) return null;
  return { team: best.tm, hit: best.hit, who: caps.map(c => { const L = RO[season][best.tm][fold(c[1].split(/\s+/).pop())] || []; return [c[0], c[1], L.length === 1 ? L[0] : null]; }) };
}
// the season a guide's volume says (a guide printed in spring Y holds the photos of season Y - 1)
const yearOf = (id, m) => { const v = /(18|19)\d\d/.exec(m.volume || ''); if (v) return +v[0]; const y = /(18[7-9]\d|19[0-3]\d)/.exec(id); if (y) return +y[0]; const s = /(?:basebal|me)(\d\d)chic|me(\d\d)$/.exec(id); return s ? 1900 + +(s[1] || s[2]) : 0; };
const capYear = c => { const m = /(?:TEAM|CLUB|LEAGUE)[,.]?[^.]{0,30}?((?:18|19)\d\d)/i.exec(c || ''); return m ? +m[1] : 0; };

(async () => {
  if (STEP === 'pages') {
    fs.mkdirSync(path.join(W, 'ia'), { recursive: true });
    const q = '(title:(reach official) OR title:(spalding\'s base ball guide) OR title:(spalding\'s official base ball guide)) AND mediatype:texts';
    const sf = path.join(W, 'ia/search.json');
    get('https://archive.org/advancedsearch.php?' + new URLSearchParams({ q, 'fl[]': 'identifier', rows: '400', output: 'json' }), sf);
    const ids = JSON.parse(fs.readFileSync(sf)).response.docs.map(d => d.identifier).filter(i => /spalding|reach/i.test(i));
    const pages = [];
    for (const id of ids) {
      const mf = path.join(W, 'ia', id + '.md.json'); if (!fs.existsSync(mf)) { get('https://archive.org/metadata/' + id, mf); await sleep(1500); }
      let m = {}; try { m = JSON.parse(fs.readFileSync(mf)).metadata || {}; } catch (e) {}
      const Y = yearOf(id, m); if (!Y || Y < 1880 || Y > 1931) continue;
      const st = path.join(W, 'ia', id + '.st.gz'), pi = path.join(W, 'ia', id + '.pi.gz');
      if (!fs.existsSync(st)) { get('https://archive.org/download/' + id + '/' + id + '_hocr_searchtext.txt.gz', st); await sleep(1200); }
      if (!fs.existsSync(pi)) { get('https://archive.org/download/' + id + '/' + id + '_hocr_pageindex.json.gz', pi); await sleep(1200); }
      if (!fs.existsSync(st) || !fs.existsSync(pi)) continue;
      const txt = zlib.gunzipSync(fs.readFileSync(st)).toString('utf8'), idx = JSON.parse(zlib.gunzipSync(fs.readFileSync(pi)));
      idx.forEach((r, n) => {
        const t = txt.slice(r[0], r[1]);
        const caps = [...t.matchAll(/(?:^|[\s;.,])(\d{1,2})\s*[,.]\s*([A-Z][A-Za-z'’.\- ]{2,22}?)(?=\s*[;.:]|\s+\d{1,2}\s*[,.]|\s*$)/gm)].map(x => [+x[1], x[2].trim()]);
        const nums = new Set(caps.map(c => c[0])); if (caps.length < 3 || !nums.has(1) || !nums.has(2) || !nums.has(3)) return;
        const R = resolve(caps, Y - 1); if (!R || R.hit < 3 || R.hit < caps.length * 0.5) return;
        pages.push({ id, Y, season: Y - 1, n, team: R.team, hit: R.hit, of: caps.length, caps, who: R.who, cap: t.replace(/\s+/g, ' ').slice(-400) });
      });
      console.log(id, Y, 'pages', pages.length);
    }
    fs.writeFileSync(path.join(W, 'pages.json'), JSON.stringify(pages));
    console.log('pages', pages.length);
  }

  if (STEP === 'build') {
    const P = {}; rd('pages.json', []).forEach(p => P[p.id + ':' + p.n] = p);
    const MAP = rd('map.json', {}), SKIP = new Set(rd('skip.json', [])), REJ = rd('reject.json', {}), SEA = rd('season.json', {});
    fs.mkdirSync(OUT, { recursive: true });
    const add = {}, jobs = [], st = { pages: 0, crops: 0, nomatch: 0, rejected: 0, dup: 0 };
    for (const key in MAP) {
      if (SKIP.has(key) || !P[key]) continue; const p = P[key]; st.pages++;
      const season = SEA[key] || (Math.abs(capYear(p.cap) - p.season) <= 2 ? capYear(p.cap) : 0) || p.season;
      const caps = p.caps || p.who.map(w => [w[0], w[1]]);
      const R = season === p.season ? { team: p.team, who: p.who } : resolve(caps, season); if (!R) continue;
      const who = {}; R.who.forEach(w => who[w[0]] = w);
      for (const tok of MAP[key].split(/\s+/)) {
        const num = +tok.slice(1), w = who[num];
        if ((REJ[key] || []).includes(num)) { st.rejected++; continue; }
        if (!w || !w[2]) { st.nomatch++; continue; }
        const name = w[2] + '-' + season; if (add[name]) { st.dup++; continue; }
        const src = path.join(W, 'crop', key.replace(':', '-') + '-' + num), fc = JSON.parse(fs.readFileSync(src + '.json'));
        add[name] = { pid: w[2], e: ['s:' + name, season, R.team, [fc.x, fc.y, fc.h].join(','), 'ia:' + p.id + '/n' + (p.n - 1)].join('|') };
        jobs.push([src + '.png', path.join(OUT, name + '.webp')]); st.crops++;
      }
    }
    // the pictures: 300 px tall at most, shrunk by area (which softens the halftone's dots), webp at 72
    const jf = path.join(W, 'jobs.json'); fs.writeFileSync(jf, JSON.stringify(jobs));
    cp.execFileSync('python3', ['-I', '-c', `import cv2,json,sys
for a,b in json.load(open(sys.argv[1])):
    im=cv2.imread(a); h,w=im.shape[:2]; k=min(1,300/h)
    if k<1: im=cv2.resize(im,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA)
    cv2.imwrite(b,im,[cv2.IMWRITE_WEBP_QUALITY,72])`, jf]);
    const keep = new Set(Object.keys(add).map(n => n + '.webp')); fs.readdirSync(OUT).forEach(f => { if (/\.webp$/.test(f) && !keep.has(f)) fs.unlinkSync(path.join(OUT, f)); });
    // the index: every s: entry made again
    const J = JSON.parse(fs.readFileSync(IDX)), by = {};
    Object.values(add).forEach(a => (by[a.pid] = by[a.pid] || []).push(a.e));
    for (const pid in J.p) { const v = J.p[pid], m = /^\d{4}-\d{4}~/.exec(v), pre = m ? m[0] : '', L = v.slice(pre.length).split(';').filter(e => e && !/^s:/.test(e)); J.p[pid] = pre + L.join(';'); }
    for (const pid in by) {
      if (!J.p[pid]) { const pl = E.byId(pid); J.p[pid] = (pl && pl.y0 ? pl.y0 + '-' + pl.y1 + '~' : ''); }
      const v = J.p[pid], m = /^\d{4}-\d{4}~/.exec(v), pre = m ? m[0] : '', L = v.slice(pre.length).split(';').filter(Boolean).concat(by[pid]);
      J.p[pid] = pre + L.join(';');
    }
    for (const pid in J.p) if (!J.p[pid].replace(/^\d{4}-\d{4}~/, '')) delete J.p[pid];
    fs.writeFileSync(IDX, JSON.stringify(J));
    console.log(st, 'players', Object.keys(by).length);
  }
})();
