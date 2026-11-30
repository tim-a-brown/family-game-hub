// More photos of the players for Wax Pack (games/waxpack/photos/index.json), so a card shows the man in the uniform of
// the team on the card: every photo in the Commons category named for him (not only the ones his Wikipedia article
// shows), and the Library of Congress's photos of players (the Bain News Service's, about 1909 to 1925, titled with the
// man, his city and his league). Run after build-waxpack-photos.js and build-waxpack-photos-mlb.js, then the tag step
// of build-waxpack-photos-tag.js, which merges what these steps found. Every step is resumable and keeps its results
// in <work> (the same folder the other builds use: pool.json, results.json, meta.json):
//   node scripts/build-waxpack-photos-more.js <work> cands     each player's likely Commons categories: his article's
//                                                              title, and the categories his photos already have that
//                                                              name him (cands.json)
//   node scripts/build-waxpack-photos-more.js <work> catinfo   which of them exist and how many files each holds, 50 a
//                                                              request (catinfo.json)
//   node scripts/build-waxpack-photos-more.js <work> subcats   the stars' subcategories for a year or a team of theirs
//                                                              ("Babe Ruth in 1927"; subs.json)
//   node scripts/build-waxpack-photos-more.js <work> search    the files in every category, many categories a search
//                                                              (incategory:A|B|..., search.json)
//   node scripts/build-waxpack-photos-more.js <work> names     for the men with no category of their own, a search of
//                                                              file names for their full names (several men a search,
//                                                              "A B" OR "C D"; names.json)
//   node scripts/build-waxpack-photos-more.js <work> choose    each player's files, and the ones whose names give a team
//                                                              or a year he still lacks a photo for (files.json, want.json)
//   node scripts/build-waxpack-photos-more.js <work> meta      their words (description, title, date taken, categories),
//                                                              50 a request, into meta.json
//   node scripts/build-waxpack-photos-more.js <work> add       the photos worth adding: of him alone in his playing days,
//                                                              in the uniform of a team he lacks a photo for, two a team
//                                                              at most, written to cats.json for the tag step
//   node scripts/build-waxpack-photos-more.js <work> loc       the Library of Congress's photos titled for a baseball
//                                                              player (a few searches of 500), matched to the register by
//                                                              surname, year and the team the title names (loc.json:
//                                                              "id|year|shape|team"), and their reduced copies in
//                                                              <work>/limg for the face finder
// Wikimedia answers a burst from one address with 429s: one request at a time, a steady gap between them, Retry-After
// waited out, maxlag on the API, and the User-Agent says who is asking. Node's fetch needs NODE_USE_ENV_PROXY=1 behind
// a proxy; loc.gov is read with curl (Node's fetch through a proxy never hears back from it).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), IDX = path.join(ROOT, 'games/waxpack/photos/index.json');
const W = process.argv[2], STEP = process.argv[3];
if (!W || !STEP) { console.log('usage: build-waxpack-photos-more.js <work> cands|catinfo|subcats|search|names|choose|meta|add|loc'); process.exit(1); }
const f = n => path.join(W, n), rd = (n, d) => fs.existsSync(f(n)) ? JSON.parse(fs.readFileSync(f(n))) : d;
const wr = (n, v) => { fs.writeFileSync(f(n) + '.tmp', JSON.stringify(v)); fs.renameSync(f(n) + '.tmp', f(n)); };
const UA = 'FamilyGameHub/1.0 (private family app)', sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const T = require('./build-waxpack-photos-tag.js');
const E = require(path.join(ROOT, 'games/waxpack/engine.js')); E.load(require(path.join(ROOT, 'games/waxpack/mlb.json')));
const J = JSON.parse(fs.readFileSync(IDX)), pool = rd('pool.json', []);
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const NOTMAN = /(retired_?flag|retiredflag|[_\W]flag[_.(]|[_\W]banner[_.(]|[_\W]jersey|autograph|signed|plaque|statue|sculpture|[_\W]grave[_.(]|[_\W]tomb[_.(]|headstone|memorial|mural|bobblehead|cartoon|card[_\W]back|glove(\.|_\()|logo|baseball[_\W]bat[_.])/i;
const photos = pid => (J.p[pid] || '').replace(/^\d{4}-\d{4}~/, '').split(';').filter(Boolean);
const star = pl => { const h = E.honors(pl); return !!(h.H || (h.A && h.A.length >= 3)); };

// ── A patient client for the Commons API ──────────────────────────────────────────────────────────────────────────
let last = 0;
async function api(q, post) {
  const p = Object.assign({ action: 'query', format: 'json', formatversion: '2', maxlag: '5' }, q);
  let back = 20000;
  for (let t = 0; t < 40; t++) {
    const wait = last + 2000 - Date.now(); if (wait > 0) await sleep(wait); last = Date.now();
    const u = 'https://commons.wikimedia.org/w/api.php';
    const r = await fetch(post ? u : u + '?' + new URLSearchParams(p), Object.assign({ headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(90000) },
      post ? { method: 'POST', body: new URLSearchParams(p) } : {})).catch(() => null);
    if (r && r.ok) {
      const j = await r.json().catch(() => null);
      if (j && j.error && j.error.code === 'maxlag') { await sleep((+r.headers.get('retry-after') || 5) * 1000 + 1000); continue; }
      return j;
    }
    if (r && [400, 403, 404].includes(r.status)) return null;
    const ra = r ? +(r.headers.get('retry-after') || 0) : 0;
    if (r && r.status === 429 && ra > 0) await sleep(ra * 1000 + 1500); else { await sleep(back); back = Math.min(back * 1.6, 900000); }
  }
  return null;
}
async function catinfo(cats, CI) {
  for (let i = 0; i < cats.length; i += 50) {
    const B = cats.slice(i, i + 50), j = await api({ prop: 'categoryinfo', titles: B.map(c => 'Category:' + c).join('|') }, true); if (!j) continue;
    const norm = {}; ((j.query && j.query.normalized) || []).forEach(n => norm[n.to] = n.from);
    for (const pg of (j.query && j.query.pages) || []) {
      const from = (norm[pg.title] || pg.title).replace(/^Category:/, '');
      CI[from] = pg.missing || !pg.categoryinfo ? null : { f: pg.categoryinfo.files, s: pg.categoryinfo.subcats, t: pg.title.replace(/^Category:/, '') };
    }
    B.forEach(c => { if (!(c in CI)) CI[c] = null; });
    if ((i / 50) % 4 === 0) { wr('catinfo.json', CI); log('categories', i, cats.length); }
  }
  wr('catinfo.json', CI);
}

(async () => {
  if (STEP === 'cands') {
    const R = rd('results.json', {}), M = rd('meta.json', {}), out = {};
    for (const [pid, fn, ln] of pool) {
      const s = new Set(), t = R[pid] && R[pid].t;
      // his article's title (a category named without its "(baseball)" can be another man of the name, so never that)
      if (t) { const n = decodeURIComponent(t).replace(/_/g, ' '); s.add(n); if (/\(/.test(n)) ['baseball', 'baseball player'].forEach(d => s.add(n.replace(/ \([^)]*\)$/, ' (' + d + ')'))); }
      const lf = fold(ln), ff = fold(fn);
      for (const e of photos(pid)) {
        if (/^[a-z]:/.test(e)) continue; const m = M[e.split('|')[0]]; if (!m || !m.c) continue;
        for (const c of m.c.split('|')) { const k = fold(c); if (k.includes(lf) && k.includes(ff) && c.split(' ').length <= 5 && !/ (with|in|at|of|and|players|photographs|portrait)/i.test(c)) s.add(c); }
      }
      out[pid] = [...s].filter(Boolean);
    }
    wr('cands.json', out); log('players', Object.keys(out).length);
  }
  if (STEP === 'catinfo') {
    const C = rd('cands.json', {}), CI = rd('catinfo.json', {});
    await catinfo([...new Set(Object.values(C).flat())].filter(c => !(c in CI)), CI);
    log('categories', Object.values(CI).filter(Boolean).length);
  }
  if (STEP === 'subcats') {
    const C = rd('cands.json', {}), CI = rd('catinfo.json', {}), SUBS = rd('subs.json', {}), tops = new Set();
    for (const pid in C) { const pl = E.byId(pid); if (pl && star(pl)) C[pid].map(c => CI[c]).filter(x => x && x.s > 0).forEach(x => tops.add(x.t)); }
    for (const c of tops) {
      if (SUBS[c]) continue;
      const j = await api({ list: 'categorymembers', cmtitle: 'Category:' + c, cmtype: 'subcat', cmlimit: '200' }); if (!j) continue;
      SUBS[c] = ((j.query && j.query.categorymembers) || []).map(m => m.title.replace(/^Category:/, ''))
        .filter(t => /(18|19|20)\d\d|with the| (in|playing for|as a) /i.test(t) && !/(family|grave|statue|house|museum|award|sign|card|caricature|draw|retire|funeral|honou?r|ceremon|coach|manag|broadcast)/i.test(t));
      wr('subs.json', SUBS);
    }
    await catinfo([...new Set(Object.values(SUBS).flat())].filter(c => !(c in CI)), CI);
    log('subcategories', Object.values(SUBS).flat().length);
  }
  if (STEP === 'search') {
    // a search's query is 300 characters at most and gives 500 files at most: categories packed to fit both
    const C = rd('cands.json', {}), CI = rd('catinfo.json', {}), SUBS = rd('subs.json', {}), SR = rd('search.json', {});
    const fOf = {}; for (const c in CI) if (CI[c]) fOf[CI[c].t] = CI[c].f;
    const cats = [...new Set(Object.values(C).flat().map(c => CI[c]).filter(x => x && x.f > 0).map(x => x.t).concat(Object.values(SUBS).flat().filter(c => CI[c] && CI[c].f > 0)))];
    const done = new Set(Object.keys(SR).flatMap(k => k.split('|'))), todo = cats.filter(c => !done.has(c)).sort((a, b) => fOf[a] - fOf[b]);
    const groups = []; let g = [], len = 11, sum = 0;
    for (const c of todo) {
      const l = c.length + 1;
      if (g.length && (len + l > 290 || sum + fOf[c] > 480)) { groups.push(g); g = []; len = 11; sum = 0; }
      g.push(c); len += l; sum += fOf[c];
    }
    if (g.length) groups.push(g);
    log('categories', todo.length, 'searches', groups.length);
    for (let i = 0; i < groups.length; i++) {
      const key = groups[i].join('|');
      const j = await api({ list: 'search', srnamespace: '6', srlimit: '500', srprop: '', srsearch: 'incategory:' + groups[i].map(c => c.replace(/ /g, '_')).join('|') });
      if (!j || !j.query) continue;
      SR[key] = j.query.search.map(x => x.title.replace(/^File:/, ''));
      if (i % 5 === 0) { wr('search.json', SR); log('search', i, groups.length); }
    }
    wr('search.json', SR);
  }
  if (STEP === 'names') {
    const C = rd('cands.json', {}), CI = rd('catinfo.json', {}), NR = rd('names.json', {}), ppl = [];
    for (const [pid, fn, ln] of pool) {
      if (!E.byId(pid) || !J.p[pid] || (C[pid] || []).some(c => CI[c] && CI[c].f > 0)) continue;
      const n = (fn + ' ' + ln).replace(/"/g, ''); if (n.length >= 6) ppl.push([/(^|;|~)[0-9a-f]\/[0-9a-f]{2}\//.test(J.p[pid]) ? 0 : 1, n]);
    }
    // the men with a photo already first (a man with none is seldom on Commons at all)
    const done = new Set(Object.keys(NR).flatMap(k => k.split('|'))), todo = [...new Set(ppl.sort((a, b) => a[0] - b[0]).map(x => x[1]))].filter(n => !done.has(n));
    const groups = []; let g = [], len = 0;
    for (const n of todo) { const l = n.length + 6; if (g.length && len + l > 290) { groups.push(g); g = []; len = 0; } g.push(n); len += l; }
    if (g.length) groups.push(g);
    log('names', todo.length, 'searches', groups.length);
    for (let i = 0; i < groups.length; i++) {
      const j = await api({ list: 'search', srnamespace: '6', srlimit: '500', srprop: '', srsearch: groups[i].map(n => '"' + n + '"').join(' OR ') });
      if (!j || !j.query) continue;
      NR[groups[i].join('|')] = j.query.search.map(x => x.title.replace(/^File:/, ''));
      if (i % 5 === 0) { wr('names.json', NR); log('names', i, groups.length); }
    }
    wr('names.json', NR);
  }
  if (STEP === 'choose') {
    const C = rd('cands.json', {}), CI = rd('catinfo.json', {}), SR = rd('search.json', {}), SUBS = rd('subs.json', {});
    const catP = {}, add = (c, pid) => (catP[c] = catP[c] || new Set()).add(pid);
    for (const pid in C) for (const c of C[pid]) { const x = CI[c]; if (!x) continue; add(x.t, pid); (SUBS[x.t] || []).forEach(sc => add(sc, pid)); }
    const files = {}, want = {};
    for (const key in SR) {
      const ps = [...new Set(key.split('|').flatMap(c => [...(catP[c] || [])]))];
      for (const t of SR[key]) {
        if (!/\.(jpe?g|png|webp|tiff?)$/i.test(t) || NOTMAN.test(t)) continue;
        // a file of a search over several men's categories is his when its name names him
        const ft = fold(t).replace(/[^a-z]/g, '');
        const who = ps.length === 1 ? ps : ps.filter(pid => { const l = fold(E.byId(pid).l).replace(/[^a-z]/g, ''); return l.length > 2 && ft.includes(l); });
        for (const pid of who) (files[pid] = files[pid] || []).push(t);
      }
    }
    // the searches by name: a file whose name holds his first and last names (two men of one name: the years in the
    // file name settle it, else neither)
    const NR = rd('names.json', {}), byName = {};
    for (const [pid, fn, ln] of pool) { const k = fold(fn + ' ' + ln).replace(/[^a-z ]/g, '').trim(); (byName[k] = byName[k] || []).push(pid); }
    for (const key in NR) for (const nm of key.split('|')) {
      const k = fold(nm).replace(/[^a-z ]/g, '').trim(), [f1, ...rest] = k.split(' '), l1 = rest.join(''), pids = byName[k] || [];
      for (const t of NR[key]) {
        const ft = ' ' + fold(t).replace(/[^a-z0-9]+/g, ' ') + ' ';
        if (!ft.includes(' ' + f1 + ' ') || !ft.replace(/ /g, '').includes(l1) || !/\.(jpe?g|png|webp|tiff?)$/i.test(t) || NOTMAN.test(t)) continue;
        let who = pids;
        if (who.length > 1) { const ys = (t.match(/(18|19|20)\d\d/g) || []).map(Number); who = who.filter(pid => { const pt = T.teamsByYear(pid); return ys.some(y => pt[y]); }); if (who.length !== 1) continue; }
        for (const pid of who) (files[pid] = files[pid] || []).push(t);
      }
    }
    for (const pid in files) {
      const pl = E.byId(pid); if (!pl || !J.p[pid]) continue;
      const v = J.p[pid], have = new Set(photos(pid).map(e => decodeURIComponent(e.split('|')[0].split('/').pop()).replace(/_/g, ' ')));
      const m0 = /^(\d{4})-(\d{4})~/.exec(v), y0 = m0 ? +m0[1] : 0, y1 = m0 ? +m0[2] : 9999, pt = T.teamsByYear(pid);
      const L = files[pid].filter(t => !have.has(t)).map(t => {
        const c = T.classify('x/xx/' + t.replace(/ /g, '_'), null, pt, y0, y1, null, pid);
        return { t, c, sc: (/[gkx]/.test(c.fl) ? 10 : 0) + (c.team ? 0 : 2) + (c.y ? 0 : 1.5) + (/n/.test(c.fl) ? 3 : 0) };
      }).filter(o => o.sc < 10).sort((a, b) => a.sc - b.sc);
      const covered = coveredOf(pid, pt), wt = weights(pl);
      const need = Object.keys(wt).filter(t => (covered[t] || 0) < 2 && wt[t] >= 2); if (!need.length) continue;
      const teamsOf = o => o.c.team ? o.c.team.split(',') : o.c.y && pt[o.c.y] ? [...pt[o.c.y]] : [];
      const take = [];
      for (const t of need) take.push(...L.filter(o => teamsOf(o).includes(t) && !take.includes(o)).slice(0, 3));
      // undated ones too, for the date taken to tell, where his file names give too few
      if (take.length < need.length) take.push(...L.filter(o => !o.c.team && !o.c.y).slice(0, 4));
      if (take.length) want[pid] = take.map(o => o.t);
    }
    wr('files.json', files); wr('want.json', want);
    log('players with files', Object.keys(files).length, 'to read', Object.values(want).flat().length);
  }
  if (STEP === 'meta') {
    const WANT = rd('want.json', {}), M = rd('meta.json', {}), T2P = rd('title2path.json', {});
    Object.keys(M).forEach(p => { T2P[decodeURIComponent(p.split('/').pop()).replace(/_/g, ' ')] = p; });
    const todo = [...new Set(Object.values(WANT).flat())].filter(t => !(t in T2P));
    const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
    log('files to read', todo.length);
    for (let i = 0; i < todo.length; i += 50) {
      const B = todo.slice(i, i + 50);
      const j = await api({ prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiextmetadatafilter: 'ImageDescription|DateTimeOriginal|ObjectName|Categories', titles: B.map(t => 'File:' + t).join('|') }, true);
      if (!j) continue;
      const norm = {}; ((j.query && j.query.normalized) || []).forEach(n => norm[n.to] = n.from);
      for (const pg of (j.query && j.query.pages) || []) {
        const t = (norm[pg.title] || pg.title).replace(/^File:/, ''), ii = (pg.imageinfo || [])[0];
        const m = ii && /\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2}\/[^/?]+)/.exec(ii.url);
        if (!m) { T2P[t] = null; continue; }
        const em = ii.extmetadata || {}, g = k => strip(em[k] && em[k].value);
        M[m[1]] = { w: ii.width, h: ii.height, d: g('ImageDescription'), o: g('ObjectName'), t: g('DateTimeOriginal'), c: g('Categories') };
        T2P[t] = m[1];
      }
      B.forEach(t => { if (!(t in T2P)) T2P[t] = null; });
      if ((i / 50) % 5 === 0) { wr('meta.json', M); wr('title2path.json', T2P); log('read', i, todo.length); }
    }
    wr('meta.json', M); wr('title2path.json', T2P);
  }
  if (STEP === 'add') {
    const M = rd('meta.json', {}), FL = rd('files.json', {}), WANT = rd('want.json', {}), T2P = rd('title2path.json', {}), CT = rd('cats.json', {});
    let players = 0, added = 0;
    for (const [pid] of pool) {
      const pl = E.byId(pid); if (!pl || !J.p[pid]) continue;
      const files = new Set((FL[pid] || []).concat(WANT[pid] || [])); if (!files.size) continue;
      const v = J.p[pid], have = new Set(photos(pid).map(e => e.split('|')[0]).concat(CT[pid] || []));
      const m0 = /^(\d{4})-(\d{4})~/.exec(v), y0 = m0 ? +m0[1] : 0, y1 = m0 ? +m0[2] : 9999, pt = T.teamsByYear(pid);
      const cand = [];
      for (const t of files) {
        const p = T2P[t]; if (!p || have.has(p) || !M[p] || NOTMAN.test(t) || !/\.(jpe?g|png|webp|tiff?)$/i.test(p)) continue;
        const c = T.classify(p, M[p], pt, y0, y1, null, pid);
        if (/[gkx]/.test(c.fl) || (!c.y && !c.team) || (c.y && (c.y < y0 - 1 || c.y > y1 + 1))) continue;
        const teams = c.team ? c.team.split(',') : c.y && pt[c.y] ? [...pt[c.y]] : []; if (!teams.length) continue;
        const w = M[p].w || 0, h = M[p].h || 0; if (w && w < 200) continue;   // a tiny one reads badly on a card
        cand.push({ p, teams, y: c.y, named: !!c.team, n: /n/.test(c.fl), w, port: h && w ? h / w : 1 });
      }
      if (!cand.length) continue;
      const covered = coveredOf(pid, pt), wt = weights(pl), got = [];
      // a photo that names the team, then one dated in his years with it; a portrait ahead of a wide picture
      const score = o => (o.named ? 0 : 1) + (o.n ? 1.5 : 0) + (o.y ? 0 : 0.7) + (o.w && o.w < 400 ? 0.5 : 0) + (o.port < 0.75 ? 0.6 : 0);
      for (const t of Object.keys(wt).sort((a, b) => wt[b] - wt[a])) {
        const need = 2 - (covered[t] || 0); if (need <= 0) continue;
        const L = cand.filter(o => o.teams.includes(t) && !got.includes(o)).sort((a, b) => score(a) - score(b)), mine = [];
        // the best, then the best from another year
        for (const o of L) { if (mine.length >= need) break; if (mine.some(g => g.y && o.y && Math.abs(g.y - o.y) < 2) && L.length > mine.length + 1) continue; mine.push(o); }
        got.push(...mine); if (got.length >= 10) break;
      }
      if (!got.length) continue;
      CT[pid] = [...new Set((CT[pid] || []).concat(got.map(o => o.p)))]; players++; added += got.length;
    }
    wr('cats.json', CT); log('players', players, 'photos', added);
  }
  if (STEP === 'loc') await loc();
})();

// what a player has already, team by team: photos the page trusts to show that team
function coveredOf(pid, pt) {
  const covered = {}, inc = t => covered[t] = (covered[t] || 0) + 1;
  for (const e of photos(pid)) {
    if (/^b:/.test(e)) continue;
    const q = e.split('|');
    if (/^m:/.test(e)) { if ((q[1] || '')[0] === '!') q[1].slice(1).split(',').forEach(inc); continue; }
    if (/^l:/.test(e)) { (q[2] ? q[2].split(',') : +q[1] && pt[+q[1]] ? [...pt[+q[1]]] : []).forEach(inc); continue; }
    if (/[gkx]/.test(q[4] || '')) continue;
    (q[3] ? q[3].split(',') : +q[2] && pt[+q[2]] ? [...pt[+q[2]]] : []).forEach(inc);
  }
  return covered;
}
// his teams by how much of his career each holds (a full season counts twice)
function weights(pl) {
  const wt = {};
  [...E.seasons(pl, 'h').map(s => [s.t, s.ab >= 250 ? 2 : 1]), ...E.seasons(pl, 'p').map(s => [s.t, s.ipo >= 240 ? 2 : 1])].forEach(([t, w]) => wt[t] = (wt[t] || 0) + w);
  return wt;
}

// ── The Library of Congress ──────────────────────────────────────────────────────────────────────────────────────
async function loc() {
  const dir = f('loc'); if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  const curl = u => { try { return JSON.parse(cp.execFileSync('curl', ['-s', '-f', '--max-time', '180', '-A', UA, u], { maxBuffer: 2e8 })); } catch (e) { return null; } };
  // every photo titled "(baseball)" (the Bain News Service's and others) and the National Photo Company's and Harris &
  // Ewing's baseball photos, 500 a page
  const Q = [['q', '%22(baseball)%22', ''], ['n', 'baseball', '&fa=partof:national+photo+company+collection'], ['h', 'baseball', '&fa=partof:harris+%26+ewing+collection']];
  for (const [k, q, fa] of Q) for (let sp = 1; sp <= 20; sp++) {
    const out = path.join(dir, k + sp + '.json'); if (fs.existsSync(out)) continue;
    let j = null; for (let t = 0; t < 3 && !j; t++) { j = curl('https://www.loc.gov/photos/?q=' + q + fa + '&c=500&sp=' + sp + '&fo=json&at=results,pagination'); if (!j) await sleep(20000 * (t + 1)); }
    if (!j) break;
    fs.writeFileSync(out, JSON.stringify({ results: j.results || [] })); await sleep(5000);
    if (!j.pagination || !j.pagination.next) break;
  }
  // matched to the register: his surname, a season within a year of the photo, and the team the title names
  const bySur = {}; for (const pl of E.db().list) { const k = fold(pl.l).replace(/[^a-z]/g, ''); (bySur[k] = bySur[k] || []).push(pl); }
  const NICK = { john: ['johnny', 'jack', 'jock'], william: ['bill', 'billy', 'willie', 'will'], robert: ['bob', 'bobby'], james: ['jim', 'jimmy'], joseph: ['joe'], charles: ['charlie', 'chuck', 'chick'], thomas: ['tom', 'tommy'], edward: ['ed', 'eddie', 'ted'], frederick: ['fred'], henry: ['harry', 'hank', 'heinie'], richard: ['dick'], walter: ['walt'], arthur: ['art'], albert: ['al'], lawrence: ['larry'], raymond: ['ray'], samuel: ['sam'], daniel: ['dan', 'danny'], michael: ['mike'], patrick: ['pat'], timothy: ['tim'], leonard: ['leon', 'len'] };
  const firstOk = (a, b) => { a = fold(a).replace(/[^a-z]/g, ''); b = fold(b).replace(/[^a-z]/g, ''); return !!a && !!b && (a.slice(0, 3) === b.slice(0, 3) || (NICK[a] || []).includes(b) || (NICK[b] || []).includes(a)); };
  const R = rd('loc.json', {}), seen = new Set(), ids = [];
  for (const file of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) for (const x of JSON.parse(fs.readFileSync(path.join(dir, file))).results) {
    if ((x.partof || []).some(g => /baseball cards/i.test(typeof g === 'string' ? g : g.title || ''))) continue;   // the tobacco cards
    const ti = String(x.title || '').replace(/^\[|\]$/g, ''); if (!/baseball/i.test(ti)) continue;
    const im = (x.image_url || []).filter(u => /[vr]\.jpg/.test(u)).pop(), mm = im && /service\/pnp\/(.+?)\.jpg#h=(\d+)&w=(\d+)/.exec(im); if (!mm) continue;
    const id = mm[1].replace(/r$/, 'v'); if (seen.has(id)) continue; seen.add(id);
    const head = ti.split(',')[0].replace(/\(baseball\)/i, '').replace(/"[^"]*"/g, ' ').replace(/\s+/g, ' ').trim();
    if (/ (and|&) /i.test(head) || /team|club|game|park|field|owners|players|playground|school|league|baseball|fans|crowd/i.test(head)) continue;
    const w = head.replace(/\b(jr|sr)\.?$/i, '').trim().split(/\s+/); if (w.length > 4) continue;
    const sur = fold(w[w.length - 1]).replace(/[^a-z]/g, ''), fn = w.length > 1 ? w[0] : '', yr = +String(x.date || '').slice(0, 4) || 0; if (!yr) continue;
    const hits = (bySur[sur] || []).filter(pl => { const ys = [...E.seasons(pl, 'h'), ...E.seasons(pl, 'p')].map(s => s.y); return ys.length && yr >= Math.min(...ys) - 1 && yr <= Math.max(...ys) + 1; });
    const sc = hits.map(pl => {
      const pt = T.teamsByYear(pl.id), c = T.classify('x/xx/' + head.replace(/ /g, '_') + '.jpg', { o: ti }, pt, 0, 9999, null, pl.id), tm = c.team ? c.team.split(',') : [];
      const near = new Set([...(pt[yr] || []), ...(pt[yr - 1] || []), ...(pt[yr + 1] || [])]);
      return { pid: pl.id, tm: tm.filter(t => near.has(t)), fOk: firstOk(fn, pl.f) };
    }).filter(o => o.tm.length);
    // one man only: the team settles it, his first name settles two of a surname on one team
    let pick = sc.filter(o => o.fOk); if (pick.length !== 1) pick = sc; if (pick.length !== 1) continue;
    const o = pick[0], e = id + '|' + yr + '|' + (+mm[2] >= +mm[3] ? 'p' : 'l') + '|' + o.tm.join(',');
    const L = (R[o.pid] = R[o.pid] || []); if (!L.some(x => x.split('|')[0] === id)) L.push(e); else R[o.pid] = L.map(x => x.split('|')[0] === id ? e : x);
    ids.push(id);
  }
  // a man standing (a portrait-shaped picture) ahead of a wide one
  for (const k in R) R[k].sort((a, b) => (a.split('|')[2] === 'p' ? 0 : 1) - (b.split('|')[2] === 'p' ? 0 : 1));
  wr('loc.json', R); log('library of congress photos', ids.length, 'players', Object.keys(R).filter(k => R[k].length).length);
  const idir = f('limg'); if (!fs.existsSync(idir)) fs.mkdirSync(idir);
  for (const id of ids) {
    const out = path.join(idir, id.replace(/\//g, '_').replace(/v$/, '') + '.jpg'); if (fs.existsSync(out)) continue;
    try { cp.execFileSync('curl', ['-s', '-f', '--max-time', '60', '-o', out, '-A', UA, 'https://tile.loc.gov/storage-services/service/pnp/' + id.replace(/v$/, 'r') + '.jpg']); } catch (e) { await sleep(20000); }
    await sleep(1000);
  }
}
