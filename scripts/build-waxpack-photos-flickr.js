// Wax Pack: Flickr photos of players under CC BY, CC BY-SA, CC0 or the public domain mark, found through Openverse
// (api.openverse.org, which keeps Flickr's license, author and tags), for the seasons the index has no photo of a man in
// that club's uniform. The steps, each resumable, keep their work in <work> (the photo builds' work folder, so the face
// finder's faces.json and img/ are shared):
//   node scripts/build-waxpack-photos-flickr.js <work> search [max]
//       Openverse's search for each man's full name, Flickr only, those four licenses only (no NC or ND), into
//       <work>/ov/<pid>.json. Openverse lets an anonymous client 100 requests a minute and 1,000 a day: one every 2 s,
//       and when it answers 429 with a long Retry-After (the day's share used) the step stops and says when to run again.
//   node scripts/build-waxpack-photos-flickr.js <work> images
//       for each photo the match keeps, Flickr's 320 px copy (live.staticflickr.com) into <work>/img, for the face finder
//   python3 scripts/waxpack-faces.py <yunet.onnx> <work>/faces.json <work>/img
//   node scripts/build-waxpack-photos-flickr.js <work> build
//       the photos that pass the match, with their faces, into games/waxpack/photos/index.json as
//       f:<server>/<id>_<secret>|year|teams|face|owner|license|author (photos.js reads it). A build replaces every f: entry.
// The match is the Commons photos' own (build-waxpack-photos-tag.js classify) on the photo's title and its own tags
// (Openverse's machine tags are left out), and stricter: his full name in the title or the tags, a year in his career,
// one of his clubs that year named (a game's opponent named too is fine: the club of his that year is the one), and
// nothing of a group, a card, his life outside the majors or another man's name; two faces of a size leave it out too.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), IDX = path.join(ROOT, 'games/waxpack/photos/index.json');
const W = process.argv[2], STEP = process.argv[3];
if (!W || !STEP) { console.log('usage: build-waxpack-photos-flickr.js <work> search [max]|list|images|build'); process.exit(1); }
const UA = 'FamilyGameHub/1.0 (private family app)', sleep = ms => new Promise(r => setTimeout(r, ms));
const T = require('./build-waxpack-photos-tag.js');
const E = require(path.join(ROOT, 'games/waxpack/engine.js')); E.load(require(path.join(ROOT, 'games/waxpack/mlb.json')));
const OV = path.join(W, 'ov'), IMG = path.join(W, 'img'); fs.mkdirSync(OV, { recursive: true }); fs.mkdirSync(IMG, { recursive: true });
const LIC = new Set(['by', 'by-sa', 'cc0', 'pdm']);
const nameOf = pl => T.fold(pl.f + ' ' + pl.l).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
const fid = r => { const m = /live\.staticflickr\.com\/(\d+)\/(\d+_[0-9a-f]+)/.exec(r.url || ''); return m ? m[1] + '/' + m[2] : null; };

// the men to look for: a season of his from 2004 on (Flickr's years) on a club none of his photos shows; the most such
// seasons first
function wanted() {
  const J = JSON.parse(fs.readFileSync(IDX)), out = [];
  for (const pl of E.db().list) {
    const S = [...E.seasons(pl, 'h').filter(s => s.ab >= 100), ...E.seasons(pl, 'p').filter(s => s.ipo >= 120)].filter(s => s.y >= 2004);
    if (!S.length) continue;
    const have = new Set(); for (const e of (J.p[pl.id] || '').replace(/^\d{4}-\d{4}~/, '').split(';').filter(Boolean)) {
      const k = (/^([a-z]):/.exec(e) || [])[1], q = e.split('|');
      if (!k) { if (q[3] && !/[gkx]/.test(q[4] || '')) q[3].split(',').forEach(t => have.add(t)); }
      else if (k === 'l' || k === 's' || k === 'f') (q[2] || '').split(',').filter(Boolean).forEach(t => have.add(t));
    }
    const miss = new Set(S.filter(s => !have.has(s.t)).map(s => s.t)); if (miss.size) out.push([pl.id, miss.size]);
  }
  return out.sort((a, b) => b[1] - a[1]).map(x => x[0]);
}

// a photo kept: [entry without its face, the image's name in img/]
function match(pid, r) {
  const pl = E.byId(pid); if (!pl || !LIC.has(r.license) || r.source !== 'flickr') return null;
  const id = fid(r); if (!id) return null;
  const tags = (r.tags || []).filter(t => t.accuracy == null).map(t => T.fold(t.name)), title = T.fold(r.title || '');
  const own = nameOf(pl), flatTags = tags.join(' ');
  if (!(title.replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').includes(own) || tags.includes(own) || tags.includes(own.replace(/ /g, '')) || (own.split(' ').every(w => tags.includes(w))))) return null;
  const pt = T.teamsByYear(pid), y0 = pl.y0 || 0, y1 = pl.y1 || 9999;
  // a date written as a tag or in the title ("april152009", "7.16.2010") gives the year the way Commons' date taken does
  const dm = /(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\d{0,2}((?:19|20)\d\d)(?!\d)|\d{1,2}[./-]\d{1,2}[./-]((?:19|20)\d\d)(?!\d)/.exec(title + ' ' + flatTags);
  const meta = { o: r.title || '', d: flatTags, c: '', t: dm ? dm[1] || dm[2] : '', w: r.width || 0, h: r.height || 0 };
  const c = T.classify('f/' + encodeURIComponent((r.title || id).replace(/\//g, ' ')) + '.jpg', meta, pt, y0, y1, null, pid);
  if (!c.y || /[gkxn]/.test(c.fl)) return null;
  const mine = c.team ? c.team.split(',').filter(t => pt[c.y] && pt[c.y].has(t)) : [];
  if (mine.length !== 1) return null;
  const lic = r.license + '-' + (r.license_version || '1.0'), owner = (/flickr\.com\/photos\/([^/]+)/.exec(r.foreign_landing_url || '') || [])[1] || '';
  return { e: ['f:' + id, c.y, mine[0], '', owner, lic, encodeURIComponent(r.creator || '')], img: T.imgName('f:' + id) };
}

(async () => {
  if (STEP === 'search') {
    const max = +process.argv[4] || 1000, L = wanted().filter(pid => !fs.existsSync(path.join(OV, pid + '.json')));
    console.log('men to look for', L.length, 'this run', Math.min(max, L.length));
    let n = 0;
    for (const pid of L.slice(0, max)) {
      const pl = E.byId(pid), q = new URLSearchParams({ q: '"' + pl.f + ' ' + pl.l + '"', source: 'flickr', license: 'by,by-sa,cc0,pdm', page_size: '20', mature: 'false' });
      const r = await fetch('https://api.openverse.org/v1/images/?' + q, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }).catch(e => ({ status: 0 }));
      if (r.status === 429) {
        const ra = +(r.headers.get('retry-after') || 60);
        if (ra > 600) { console.log('Openverse: the day\'s share is used; run again after', new Date(Date.now() + ra * 1000).toISOString()); break; }
        await sleep(ra * 1000 + 1000); continue;
      }
      if (r.status !== 200) { console.log('status', r.status, pid); await sleep(10000); continue; }
      fs.writeFileSync(path.join(OV, pid + '.json'), JSON.stringify((await r.json()).results || []));
      if (++n % 50 === 0) console.log('searched', n);
      await sleep(2000);
    }
    console.log('searched', n);
  }
  if (STEP === 'list') {
    // what the match keeps and leaves, to read by eye
    for (const f of fs.readdirSync(OV)) { const pid = f.replace(/\.json$/, ''); for (const r of JSON.parse(fs.readFileSync(path.join(OV, f)))) { const m = match(pid, r); console.log(m ? 'KEEP' : '    ', pid, '|', r.title, '|', m ? m.e.slice(1, 3).join(' ') : ''); } }
  }
  if (STEP === 'images') {
    let n = 0;
    for (const f of fs.readdirSync(OV)) {
      const pid = f.replace(/\.json$/, '');
      for (const r of JSON.parse(fs.readFileSync(path.join(OV, f)))) {
        const m = match(pid, r); if (!m) continue; const out = path.join(IMG, m.img);
        if (fs.existsSync(out) || fs.existsSync(out + '.bad')) continue;
        const u = 'https://live.staticflickr.com/' + m.e[0].slice(2) + '_n.jpg';
        const res = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }).catch(() => ({ status: 0 }));
        if (res.status === 429) { const ra = +(res.headers.get('retry-after') || 60); await sleep(ra * 1000 + 1000); continue; }
        if (res.status === 200) fs.writeFileSync(out, Buffer.from(await res.arrayBuffer())); else fs.writeFileSync(out + '.bad', '');
        n++; await sleep(1000);
      }
    }
    console.log('images', n);
  }
  if (STEP === 'build') {
    const FC = fs.existsSync(path.join(W, 'faces.json')) ? JSON.parse(fs.readFileSync(path.join(W, 'faces.json'))) : {};
    const by = {}, st = { photos: 0, face: 0, many: 0, men: 0 }, seen = new Set();
    for (const f of fs.readdirSync(OV)) {
      const pid = f.replace(/\.json$/, '');
      for (const r of JSON.parse(fs.readFileSync(path.join(OV, f)))) {
        const m = match(pid, r); if (!m || seen.has(m.e[0])) continue; seen.add(m.e[0]);
        const fc = FC[m.img]; if (T.manyFaces(fc)) { st.many++; continue; }
        m.e[3] = T.faceStr(fc); if (m.e[3] && m.e[3] !== '-') st.face++;
        (by[pid] = by[pid] || []).push(m.e.join('|')); st.photos++;
      }
    }
    const J = JSON.parse(fs.readFileSync(IDX));
    for (const pid in J.p) { const v = J.p[pid], mm = /^\d{4}-\d{4}~/.exec(v), pre = mm ? mm[0] : ''; J.p[pid] = pre + v.slice(pre.length).split(';').filter(e => e && !/^f:/.test(e)).join(';'); }
    for (const pid in by) {
      if (!J.p[pid]) { const pl = E.byId(pid); J.p[pid] = pl && pl.y0 ? pl.y0 + '-' + pl.y1 + '~' : ''; }
      const v = J.p[pid], mm = /^\d{4}-\d{4}~/.exec(v), pre = mm ? mm[0] : '';
      J.p[pid] = pre + v.slice(pre.length).split(';').filter(Boolean).concat(by[pid].slice(0, 6)).join(';'); st.men++;
    }
    for (const pid in J.p) if (!J.p[pid].replace(/^\d{4}-\d{4}~/, '')) delete J.p[pid];
    fs.writeFileSync(IDX, JSON.stringify(J));
    console.log(st);
  }
})();
