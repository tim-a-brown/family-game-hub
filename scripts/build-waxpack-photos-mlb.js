// Adds MLB's and Baseball-Reference's photos of the players to games/waxpack/photos/index.json, beside the Wikimedia
// Commons photos scripts/build-waxpack-photos.js put there (photos.js says how the entries read and the order a card
// takes them in). Every step is resumable and keeps its results in <work>; run them in order:
//   node scripts/build-waxpack-photos-mlb.js <work> pool      the players the game deals (a season of 250 at-bats or
//                                                             240 outs pitched), as pool.json
//   node scripts/build-waxpack-photos-mlb.js <work> ids       each one's MLBAM and Baseball-Reference ids, from the
//                                                             Chadwick register (people-*.csv in <work>/chad, from
//                                                             raw.githubusercontent.com/chadwickbureau/register/master/data/)
//   node scripts/build-waxpack-photos-mlb.js <work> mlb       which have MLB's headshot (a HEAD each, one at a time)
//   node scripts/build-waxpack-photos-mlb.js <work> bbref     the photos on the Baseball-Reference page of each player
//                                                             still without one (one page every 3.5 s: Sports Reference
//                                                             allows 20 requests a minute)
//   node scripts/build-waxpack-photos-mlb.js <work> loc       the Library of Congress's Bain News Service photos (about
//                                                             1910 to 1925) of the players before 1936 still without one:
//                                                             a search each, a photo titled with his name alone
//   node scripts/build-waxpack-photos-mlb.js <work> search    a search of Wikimedia Commons for "<name>" baseball, for the
//                                                             players still without a photo: a file named for the man
//                                                             (his whole name, nobody else's), a photo of his playing years
//   node scripts/build-waxpack-photos-mlb.js <work> merge     writes the entries into index.json and counts
// Then scripts/build-waxpack-photos-tag.js says what each photo shows (its year, team, kind and face), which a card's
// choice of photo reads; a merge here writes the MLB and Library of Congress entries without that, so tag again after.
// (Baseball-Reference keeps one size of its photos, 120 by 180: the page's larger copy is cdn.ssref.net's resize of
// that same picture, and no larger file sits beside it on www.baseball-reference.com.)
// Node's fetch needs NODE_USE_ENV_PROXY=1 behind a proxy. The User-Agent says who is asking.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), IDX = path.join(ROOT, 'games/waxpack/photos/index.json');
const W = process.argv[2], STEP = process.argv[3];
if (!W || !STEP) { console.log('usage: build-waxpack-photos-mlb.js <work> pool|ids|mlb|bbref|loc|search|merge'); process.exit(1); }
const f = n => path.join(W, n), rd = (n, d) => fs.existsSync(f(n)) ? JSON.parse(fs.readFileSync(f(n))) : d, wr = (n, v) => fs.writeFileSync(f(n), JSON.stringify(v));
const UA = 'FamilyGameHub/1.0 (private family app)', sleep = ms => new Promise(r => setTimeout(r, ms));
const MLB = 'https://img.mlbstatic.com/mlb-photos/image/upload/';
function skey(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ''); }
function csv(line) { const o = []; let c = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"') { if (line[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { o.push(c); c = ''; } else c += ch; } o.push(c); return o; }
// one request, again after a 429 or a 5xx with a longer wait each time; null when it never answers
async function get(u, opt, tries) {
  for (let t = 0; t < (tries || 8); t++) {
    try {
      const r = await fetch(u, Object.assign({ headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) }, opt));
      if (r.status === 429 || r.status >= 500) { await sleep((opt && opt.wait429) || 3000 * (t + 1)); continue; }
      return r;
    } catch (e) { await sleep(3000 * (t + 1)); }
  }
  return null;
}
// the Commons entries the page would use for the player (photos.js's filter, without a season)
const NOTMAN = /([_\W]jersey|autograph|signed|plaque|statue|sculpture|[_\W]grave[_.(]|[_\W]tomb[_.(]|headstone|memorial|mural|bobblehead|cartoon|card[_\W]back|glove(\.|_\()|logo|baseball[_\W]bat[_.])/i;
function commonsOk(v) {
  if (!v) return false;
  let y0 = 0, y1 = 0; const m = /^(\d{4})-(\d{4})~/.exec(v); if (m) { y0 = +m[1]; y1 = +m[2]; v = v.slice(m[0].length); }
  return v.split(';').some(e => {
    if (/^[a-z]:/.test(e)) return false;
    if (NOTMAN.test(decodeURIComponent(e.split('|')[0].split('/').pop()))) return false;
    const y = +e.split('|')[2] || 0; return !y1 || (y ? y >= y0 - 3 && y <= y1 + 2 : (y1 < 1950 || y1 >= 2005));
  });
}
const commons = () => { const p = JSON.parse(fs.readFileSync(IDX)).p; const o = {}; for (const k in p) o[k] = p[k].split(';').filter(e => !/^(\d{4}-\d{4}~)?[a-z]:/.test(e)).join(';'); return o; };

(async () => {
  if (STEP === 'pool') {
    global.window = global; require(path.join(ROOT, 'games/waxpack/engine.js'));
    const DB = global.WaxEngine.load(require(path.join(ROOT, 'games/waxpack/mlb.json'))), out = [];
    DB.list.forEach(pl => {
      let ok = false;
      (pl.hs ? pl.hs.split(';') : []).forEach(s => { if (+s.split(',')[3] >= 250) ok = true; });
      (pl.ps ? pl.ps.split(';') : []).forEach(s => { if (+s.split(',')[4] >= 240) ok = true; });
      if (ok) out.push([pl.id, pl.f, pl.l, pl.born, pl.y0, pl.y1]);
    });
    wr('pool.json', out); console.log('pool', out.length, 'of', DB.list.length);
  }
  if (STEP === 'ids') {
    const rows = [];
    for (const n of fs.readdirSync(f('chad'))) {
      const L = fs.readFileSync(f('chad/' + n), 'utf8').split('\n'), H = csv(L[0]);
      for (let i = 1; i < L.length; i++) { if (!L[i]) continue; const a = csv(L[i]), r = {}; H.forEach((h, j) => r[h] = a[j]); if (r.mlb_played_first && (r.key_mlbam || r.key_bbref)) rows.push(r); }
    }
    const by = {}, add = (k, r) => (by[k] = by[k] || []).push(r);
    rows.forEach(r => { const l = skey(r.name_last), fn = skey(r.name_first), b = r.birth_year, y = r.mlb_played_first; add('A' + l + '|' + fn + '|' + b, r); add('B' + l + '|' + b + '|' + y, r); add('C' + l + '|' + fn + '|' + y, r); add('D' + l + '|' + y, r); });
    const one = (arr, test) => { if (!arr) return null; const a = arr.filter(test); return a.length === 1 ? a[0] : null; };
    const out = {}, miss = [];
    for (const [id, fn0, l0, born, y0] of rd('pool.json', [])) {
      const L = skey(l0), F = skey(fn0);
      const c = one(by['A' + L + '|' + F + '|' + born], r => Math.abs(+r.mlb_played_first - y0) <= 1)
        || one(by['C' + L + '|' + F + '|' + y0], r => !born || !r.birth_year || Math.abs(+r.birth_year - born) <= 1)
        || one(by['B' + L + '|' + born + '|' + y0], () => true)
        || one(by['D' + L + '|' + y0], r => born && +r.birth_year === born && skey(r.name_first)[0] === F[0])
        || one(by['A' + L + '|' + F + '|' + born], r => Math.abs(+r.mlb_played_first - y0) <= 12)   // Negro leagues: other first years
        || one(by['C' + L + '|' + F + '|' + y0], () => true);   // the same name and first year, the birth years apart (Rennie Stennett)
      if (c) out[id] = { m: c.key_mlbam, b: c.key_bbref }; else miss.push(id);
    }
    wr('ids.json', out); console.log('matched', Object.keys(out).length, 'not matched', miss.length, miss.join(' '));
  }
  if (STEP === 'mlb') {
    const ids = rd('ids.json', {}), R = rd('probe-h.json', {}); let n = 0;
    for (const pid in ids) {
      const m = ids[pid].m; if (!m || m in R) continue;
      const r = await get(MLB + 'w_60/v1/people/' + m + '/headshot/67/current', { method: 'HEAD' });
      if (r && r.status === 200) R[m] = 1; else if (r && r.status === 404) R[m] = 0;
      if (++n % 250 === 0) { wr('probe-h.json', R); console.log(n, new Date().toISOString()); }
    }
    wr('probe-h.json', R); const v = Object.values(R); console.log('mlb', v.length, 'with', v.filter(x => x).length);
  }
  if (STEP === 'bbref') {
    const ids = rd('ids.json', {}), H = rd('probe-h.json', {}), C = commons(), R = rd('bbref.json', {});
    let n = 0;
    for (const pid in ids) {
      const { m, b } = ids[pid]; if (pid in R || !b || (m && H[m]) || commonsOk(C[pid])) continue;
      const t0 = Date.now(), L = await bbPage(b); if (L) R[pid] = L;
      if (++n % 20 === 0) { wr('bbref.json', R); console.log(n, new Date().toISOString()); }
      const w = 3500 - (Date.now() - t0); if (w > 0) await sleep(w);
    }
    wr('bbref.json', R); const v = Object.values(R); console.log('bbref', v.length, 'with', v.filter(x => x.length).length);
  }
  if (STEP === 'loc') {
    const ids = rd('ids.json', {}), H = rd('probe-h.json', {}), B = rd('bbref.json', {}), C = commons(), R = rd('loc.json', {});
    const fold = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); let n = 0;
    for (const [pid, fn, ln, , y0, y1] of rd('pool.json', [])) {
      const m = (ids[pid] || {}).m;
      if (pid in R || y0 > 1935 || (m && H[m]) || (B[pid] && B[pid].length) || commonsOk(C[pid])) continue;
      // with curl: Node's fetch through the proxy never hears back from loc.gov, whose searches can take 30 s or more
      let j = null;
      for (let t = 0; t < 3 && !j; t++) {
        try { j = JSON.parse(require('child_process').execFileSync('curl', ['-s', '-f', '--max-time', '90', '-A', UA, 'https://www.loc.gov/photos/?q=' + encodeURIComponent('"' + fn + ' ' + ln + '" baseball') + '&fo=json&c=25&at=results'], { maxBuffer: 1e8 })); }
        catch (e) { await sleep(15000 * (t + 1)); }
      }
      if (!j) continue;
      const L = [], F1 = fold(fn).split(' ')[0], L1 = fold(ln);
      for (const x of j.results || []) {
        if (!(x.group || []).includes('ggbain')) continue;
        const ti = fold(x.title).replace(/^\[/, ''), head = ti.split(',')[0];
        // the man alone: his name before the first comma, nobody joined to it, a baseball photo of his playing years
        if (!head.includes(L1) || !head.includes(F1) || / (and|&) /.test(head) || !/baseball/.test(ti)) continue;
        const yr = +String(x.date || '').slice(0, 4) || 0; if (yr && (yr < y0 - 2 || yr > y1 + 2)) continue;
        const im = (x.image_url || []).filter(u => /[vr]\.jpg/.test(u)).pop(), mm = im && /service\/pnp\/(.+?)\.jpg#h=(\d+)&w=(\d+)/.exec(im);
        if (mm) L.push(mm[1] + '|' + yr + '|' + (+mm[2] >= +mm[3] ? 'p' : 'l'));
      }
      L.sort((a, b) => (a.endsWith('|p') ? 0 : 1) - (b.endsWith('|p') ? 0 : 1)); R[pid] = L.slice(0, 3);
      if (++n % 25 === 0) { wr('loc.json', R); console.log(n, new Date().toISOString()); }
      await sleep(1200);
    }
    wr('loc.json', R); const v = Object.values(R); console.log('loc', v.length, 'with', v.filter(x => x.length).length);
  }
  if (STEP === 'search') {
    const ids = rd('ids.json', {}), H = rd('probe-h.json', {}), B = rd('bbref.json', {}), LC = rd('loc.json', {}), C = commons(), R = rd('search.json', {});
    const fold = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); let n = 0;
    for (const [pid, fn, ln, , y0, y1] of rd('pool.json', [])) {
      const m = (ids[pid] || {}).m;
      if (pid in R || (m && H[m]) || (B[pid] && B[pid].some(e => !/_manager$/.test(e))) || (LC[pid] && LC[pid].length) || commonsOk(C[pid])) continue;
      const q = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url%7Csize&gsrsearch='
        + encodeURIComponent('"' + fn + ' ' + ln + '" baseball filetype:bitmap');
      let j = null;
      for (let t = 0; t < 6 && !j; t++) {
        const r = await fetch(q, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) }).catch(() => null);
        if (r && r.status === 429) { await sleep(1000 * (+r.headers.get('retry-after') || 30) + 2000); continue; }
        if (r && r.ok) j = await r.json(); else await sleep(10000);
      }
      if (!j) continue;
      const L = [], F1 = fold(fn), L1 = fold(ln);
      for (const pg of (j.query && j.query.pages) || []) {
        const ti = fold(pg.title.replace(/^File:/, '')), ii = (pg.imageinfo || [])[0]; if (!ii) continue;
        if (!ti.includes(L1) || !ti.includes(F1) || / (and|&) |team|club photo|group/.test(ti) || NOTMAN.test(ti)) continue;
        const ym = /(?:^|[^0-9])(18[6-9]\d|19\d\d|20[0-2]\d)(?:[^0-9]|$)/.exec(ti), yr = ym ? +ym[1] : 0;
        if (yr && (yr < y0 - 3 || yr > y1 + 2)) continue;
        if (!yr && !/baseball|base ball|league|loc\b|lccn|card/.test(ti)) continue;
        const mm = /\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2}\/[^/?]+)$/.exec(ii.url); if (!mm || !/\.(jpe?g|png|webp)$/i.test(mm[1])) continue;
        L.push({ e: mm[1] + '|' + ii.width + '|' + yr, card: /card/.test(ti) });
      }
      L.sort((a, b) => a.card - b.card); R[pid] = L.slice(0, 3).map(x => x.e);
      if (++n % 10 === 0) { wr('search.json', R); console.log(n, new Date().toISOString()); }
      await sleep(5000);
    }
    wr('search.json', R); const v = Object.values(R); console.log('search', v.length, 'with', v.filter(x => x.length).length);
  }
  if (STEP === 'merge') {
    const pool = rd('pool.json', []), ids = rd('ids.json', {}), H = rd('probe-h.json', {}), B = rd('bbref.json', {}), LC = rd('loc.json', {}), S = rd('search.json', {});
    const J = JSON.parse(fs.readFileSync(IDX)), C = commons(), out = {}, by = { commons: 0, mlb: 0, loc: 0, bbref: 0, 'commons search': 0 };
    let any = 0, anyBefore = 0; const none = [];
    const yrs = {}; pool.forEach(p => yrs[p[0]] = p[4] + '-' + p[5]);
    for (const k in C) if (C[k]) out[k] = C[k];
    for (const [pid] of pool) {
      // the Commons photos from the Wikipedia lookup, then those a search found (kept apart, so a second merge adds none twice)
      const found = S[pid] || [], c0 = (C[pid] || '').split(';').filter(e => e && !found.includes(e.replace(/^\d{4}-\d{4}~/, ''))).join(';');
      const c = found.length ? (c0 ? c0 + ';' : yrs[pid] + '~') + found.join(';') : c0, I = ids[pid] || {}, m = I.m, add = [];
      if (c) out[pid] = c; else delete out[pid];
      if (m && H[m]) add.push('m:' + m);
      for (const e of (LC[pid] || []).slice(0, 2)) add.push('l:' + e.split('|')[0]);
      // a manager's photo is the man years after his playing days; Seamheads' are cut from team photos, so last
      const bl = (B[pid] || []).filter(e => !/_manager$/.test(e)).sort((x, y) => /_seamheads$/.test(x) - /_seamheads$/.test(y));
      for (const e of bl.slice(0, 2)) add.push('b:' + e);
      if (add.length) out[pid] = c ? c + ';' + add.join(';') : (yrs[pid] ? yrs[pid] + '~' : '') + add.join(';');
      const ok = commonsOk(c0); if (ok) anyBefore++;
      // the kind a card with no season would show first
      const kind = ok ? 'commons' : add.length ? { m: 'mlb', l: 'loc', b: 'bbref' }[add[0][0]] : commonsOk(c) ? 'commons search' : null;
      if (kind) { any++; by[kind]++; } else none.push(pid);
    }
    J.v = new Date().toISOString().slice(0, 10); J.p = out;
    fs.writeFileSync(IDX, JSON.stringify(J)); wr('none-after.json', none);
    console.log('players', pool.length, 'with a photo before', anyBefore, 'after', any, by, 'without', none.length);
  }
})();

// a Baseball-Reference player page, read only as far as its photos (they come before the name)
async function bbPage(b) {
  const u = 'https://www.baseball-reference.com/players/' + b[0] + '/' + b + '.shtml';
  for (let t = 0; t < 6; t++) {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000);
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: ac.signal });
      if (r.status === 404) { clearTimeout(tm); return []; }
      if (r.status === 429) { clearTimeout(tm); console.log('429: waiting an hour'); await sleep(3700000); continue; }
      if (r.status >= 500) { clearTimeout(tm); await sleep(60000 * (t + 1)); continue; }
      if (!r.ok) { clearTimeout(tm); return null; }
      const rdr = r.body.getReader(), dec = new TextDecoder(); let s = '';
      for (;;) { const { done, value } = await rdr.read(); if (done) break; s += dec.decode(value, { stream: true }); const i = s.indexOf('id="meta"'); if ((i >= 0 && s.indexOf('<h1', i) > 0) || s.length > 400000) break; }
      ac.abort(); clearTimeout(tm);
      const L = [], re = /\/images\/headshots\/([0-9a-f]\/[0-9a-f]+_[a-z0-9]+)\.(?:jpg|png)/g; let m;
      while ((m = re.exec(s))) if (!L.includes(m[1])) L.push(m[1]);
      return L;
    } catch (e) { clearTimeout(tm); await sleep(10000); }
  }
  return null;
}
