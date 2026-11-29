// Says what each photo in games/waxpack/photos/index.json shows, so a card takes the right man in the right uniform at
// the right age (photos/photos.js says how the entries read and how a card weighs them). Run after the two builds before
// it (build-waxpack-photos.js, build-waxpack-photos-mlb.js); every step is resumable and keeps its results in <work>:
//   node scripts/build-waxpack-photos-tag.js <work> meta     each Commons photo's words: its description, title, date
//                                                            taken and categories (50 a request), as meta.json
//   node scripts/build-waxpack-photos-tag.js <work> images   a small copy of each photo for the face finder (Commons'
//                                                            330px copy, MLB's headshot), in <work>/img and <work>/mimg
//   python3 scripts/waxpack-faces.py <yunet.onnx> <work>/faces.json <work>/img <work>/mimg
//                                                            the faces in them
//   node scripts/build-waxpack-photos-tag.js <work> tag      writes the year, the team, what else the photo is and
//                                                            where the face is into index.json
// <work> also holds the photo builds' pool.json (each player's years) and loc.json (the Library of Congress's photos
// with their years). Node's fetch needs NODE_USE_ENV_PROXY=1 behind a proxy. The User-Agent says who is asking, and
// a 429's retry-after is waited out.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), IDX = path.join(ROOT, 'games/waxpack/photos/index.json');
const W = process.argv[2], STEP = process.argv[3];
const MAIN = require.main === module;
if (MAIN && (!W || !STEP)) { console.log('usage: build-waxpack-photos-tag.js <work> meta|images|tag'); process.exit(1); }
const f = n => path.join(W, n), rd = (n, d) => fs.existsSync(f(n)) ? JSON.parse(fs.readFileSync(f(n))) : d, wr = (n, v) => fs.writeFileSync(f(n), JSON.stringify(v));
const UA = 'FamilyGameHub/1.0 (private family app)', sleep = ms => new Promise(r => setTimeout(r, ms));
const E = require(path.join(ROOT, 'games/waxpack/engine.js')); E.load(require(path.join(ROOT, 'games/waxpack/mlb.json')));
const TEAMS = require(path.join(ROOT, 'games/waxpack/mlb.json')).teams;
const J = MAIN ? JSON.parse(fs.readFileSync(IDX)) : null;
const commonsPaths = () => { const s = new Set(); for (const k in J.p) for (const e of J.p[k].replace(/^\d{4}-\d{4}~/, '').split(';')) if (!/^[a-z]:/.test(e)) s.add(e.split('|')[0]); return [...s]; };
const imgName = p => crypto.createHash('md5').update(p).digest('hex').slice(0, 16) + '.jpg';

// ── What a photo's own words say ─────────────────────────────────────────────────────────────────────────────────
// names a team went by that the register's one name for it leaves out
const ALIAS = {
  BRO: ['robins', 'superbas', 'bridegrooms'], NYA: ['highlanders', 'yanks'], BSN: ['beaneaters', 'doves', 'rustlers', 'bees'],
  BOS: ['americans', 'pilgrims'], CLE: ['naps', 'guardians', 'indians'], HOU: ['colt 45s', 'colt .45s', 'astros'], TBA: ['devil rays', 'rays'],
  OAK: ["a's"], KC1: ["a's"], PHA: ["a's"], ARI: ['d-backs', 'dbacks', 'diamondbacks'], WS1: ['nats'], CIN: ['redlegs'],
};
const NICK = {}, CITY = {};
for (const k in TEAMS) {
  const n = TEAMS[k].toLowerCase(), w = n.split(' '), two = /(red|white|blue|gray|grey|black) (sox|stockings|legs|caps|crackers|yankees|senators)$|blue jays$|dark blues$|forest citys$|elm citys$/.test(n);
  NICK[k] = [two ? w.slice(-2).join(' ') : w[w.length - 1]].concat(ALIAS[k] || []);
  if (/red sox|white sox|blue jays/.test(n)) NICK[k].push(n.split(' ').slice(-2).join(''));
  CITY[k] = n.slice(0, n.length - NICK[k][0].length).trim();
}
const ABBR = { NY1: ['ny', 'new york'], SFN: ['sf', 'san francisco'], BRO: ['brooklyn'], LAN: ['la', 'los angeles'], PHA: ['philadelphia', 'philly'],
  KC1: ['kansas city', 'kc'], OAK: ['oakland'], BSN: ['boston'], ML1: ['milwaukee'], ATL: ['atlanta'], WS1: ['washington'], WS2: ['washington'], MIN: ['minnesota'], TEX: ['texas'],
  SLA: ['st. louis', 'st louis'], BAL: ['baltimore'], SE1: ['seattle'], MIL: ['milwaukee'] };
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/%27/g, "'").replace(/[_]+/g, ' ');
const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), has = (t, w) => new RegExp('(^|[^a-z])' + esc(w) + '([^a-z]|$)').test(t);
const ALLNICK = new Set(); for (const k in NICK) NICK[k].forEach(w => { if (w.length > 4 && !/^(stars|giants|reds|blues|grays|club|sox|caps|bears|eagles)$/.test(w)) ALLNICK.add(w); });
// a photo of more than the man, or of an occasion (read in the file's name and title, where it names who is in it)
const GROUP = /(^|[^a-z])(and|&|meets|meeting|visits?|visiting|greets?|greeting|president|white house|ceremony|ceremonial|parade|induction|inducted|hall of fame|funeral|award|awarded|presented|presents|presenting|honou?red|honou?ring|dinner|banquet|reception|celebrat\w*|day|reunion|team photo|team picture|teammates|core four|crowd|fans|signing|press conference|interview|announc\w*|broadcast\w*|pre-?game show|on fox|espn|commentator|anthem|throws? out|first pitch|obama|bush|trump|biden|clinton|reagan|nixon|kennedy|eisenhower|truman|roosevelt|coolidge|harding|hoover|mayor|governor|senator|congressman|wedding|wife|family|daughter|children|troops|uso|hospital|rally|retired number|retirement|old-?timers|alumni|museum)([^a-z]|$)/;
// a card, a magazine, a printed page or a drawing of him, not a photo
const CARD = /(^|[^a-z])(bowman|topps|goudey|t20\d|t21\d|play ?ball|leaf|fleer|donruss|upper deck|o-?pee-?chee|cracker ?jack|old judge|diamond stars|exhibits?|baseball card|trading card|card|cards|baseball guide|guide|magazine|cover|sporting news|baseball digest|yearbook|program|scorecard|advertis\w*|poster|illustration|drawing|painting|caricature|cartoon|sketch|lithograph|newspaper|clipping|cincinnatian|annual|stamp|comic|pennant|ticket|p\d+)([^a-z]|$)/;
// the man out of his major league days: college, the military, a coach or a broadcaster, later life
const NOTPLAY = /(^|[^a-z])(college|university|high school|varsity|freshman|basketball|football|track|ucla|usc|navy|naval|army|military|marines?|air force|active duty|soldier|sailor|coach|coaching|manager|managing|broadcaster|announcer|umpire|scout|executive|general manager|owner|minor league|winter league|little league|american legion|elderly|later years|retired)([^a-z]|$)/;
function yearsIn(t) { const o = [], re = /(?:^|[^0-9])(18[6-9]\d|19\d\d|20[0-2]\d)(?=[^0-9]|$)/g; let m; while ((m = re.exec(t))) o.push(+m[1]); return o; }
function teamsByYear(pid) { const pl = E.byId(pid), o = {}; if (!pl) return o; ['h', 'p'].forEach(r => E.seasons(pl, r).forEach(s => (o[s.y] = o[s.y] || new Set()).add(s.t))); return o; }
function classify(p, meta, pteams, y0, y1, faces) {
  const file = fold(decodeURIComponent(p.slice(p.lastIndexOf('/') + 1)).replace(/\.\w+$/, ''));
  const title = fold(meta && meta.o), desc = fold(meta && meta.d), cats = fold(meta && meta.c), all = file + ' | ' + title + ' | ' + desc;
  const mine = new Set(); Object.values(pteams).forEach(s => s.forEach(t => mine.add(t)));
  // the year: the file name's, then the title's and the description's, then the date taken, within his years
  const inC = y => y >= y0 - 3 && y <= y1 + 2;
  let y = yearsIn(file).filter(inC)[0] || yearsIn(title + ' ' + desc).filter(inC)[0] || 0;
  if (!y && meta && meta.t) { const ty = yearsIn(fold(meta.t))[0]; if (ty && inC(ty)) y = ty; }
  if (!y) { const cy = [...new Set(yearsIn(cats).filter(inC))]; if (cy.length === 1) y = cy[0]; }
  // the team: one of his own named in the file name, title or description, or in a category about the photo itself
  // ("Pedro Martinez with the New York Mets", "Boston Red Sox caps"; "Boston Red Sox players" is about the man)
  const named = new Set();
  const look = t => {
    for (const c of mine) {
      const ws = NICK[c] || []; if (!ws.some(w => has(t, w))) continue;
      // a nickname shared by two of his teams (the New York and San Francisco Giants): the city decides, then the year
      const twins = [...mine].filter(d => d !== c && (NICK[d] || [])[0] === ws[0]);
      if (twins.length) {
        const both = [c, ...twins], city = both.filter(d => [CITY[d], ...(ABBR[d] || [])].some(w => w && has(t, w)));
        if (city.length === 1) { named.add(city[0]); continue; }
        if (y) { const ty = both.filter(d => pteams[y] && pteams[y].has(d)); if (ty.length === 1) { named.add(ty[0]); continue; } }
        both.forEach(d => named.add(d)); continue;
      }
      named.add(c);
    }
  };
  look(all);
  if (!named.size) { const tc = cats.split('|').filter(c => / with the | (in|of) \d{4}|uniforms?$|caps$|in action/.test(c)).join(' | '); if (tc) look(tc); }
  // a team named that isn't one of his: a minor league, college or Negro league club he isn't on record with
  let other = false;
  if (!named.size) for (const w of ALLNICK) if (has(file + ' | ' + title, w) && ![...mine].some(c => (NICK[c] || []).includes(w))) { other = true; break; }
  const gtxt = file + ' | ' + title;
  let fl = '';
  const many = faces && faces.f && faces.f.length > 1 && faces.f.filter(b => b[4] >= 0.8 && b[2] * b[3] >= 0.3 * faces.f[0][2] * faces.f[0][3]).length > 1;
  if (GROUP.test(gtxt) || many || /(^|\|)(group photographs|team photographs|ceremonies|parades|presidents of the united states|white house|hall of fame inductions)/.test(cats)) fl += 'g';
  if (CARD.test(gtxt) || /baseball cards|trading cards|magazine covers|tobacco cards|illustrations|paintings|drawings/.test(cats)) fl += 'k';
  if (NOTPLAY.test(gtxt) || other) fl += 'x';
  return { y, team: [...named].join(','), fl };
}
// where the largest face is: x,y,h in hundredths of the picture
function faceStr(fc) {
  if (!fc || !fc.f || !fc.f.length) return '';
  const [x, y, w, h] = fc.f[0]; return [Math.round((x + w / 2) / fc.w * 100), Math.round((y + h / 2) / fc.h * 100), Math.round(h / fc.h * 100)].join(',');
}
// the team MLB's headshot most likely shows: the one he played for longest; his last too when he played on past 2008
function mlbTeams(pid) {
  const T = teamsByYear(pid), n = {}; let last = 0;
  for (const y in T) { T[y].forEach(t => n[t] = (n[t] || 0) + 1); if (+y > last) last = +y; }
  const top = Math.max(0, ...Object.values(n)), o = new Set(Object.keys(n).filter(t => n[t] === top));
  if (last >= 2009) T[last].forEach(t => o.add(t));
  return [...o].join(',');
}

module.exports = { classify, mlbTeams, faceStr, teamsByYear, imgName };
if (MAIN) (async () => {
  if (STEP === 'meta') {
    const R = rd('meta.json', {}), todo = commonsPaths().filter(p => !(p in R)); console.log('to read', todo.length);
    const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
    for (let i = 0; i < todo.length; i += 50) {
      const B = todo.slice(i, i + 50), byT = {};
      B.forEach(p => { byT['File:' + decodeURIComponent(p.split('/').pop()).replace(/_/g, ' ')] = p; });
      const body = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo', iiprop: 'size|extmetadata',
        iiextmetadatafilter: 'ImageDescription|DateTimeOriginal|ObjectName|Categories', titles: Object.keys(byT).join('|') });
      let j = null;
      for (let t = 0; t < 60 && !j; t++) {
        const r = await fetch('https://commons.wikimedia.org/w/api.php', { method: 'POST', body, headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }).catch(() => null);
        if (r && r.ok) j = await r.json(); else { const ra = r && +r.headers.get('retry-after'); await sleep(ra ? ra * 1000 + 3000 : 15000); }
      }
      if (!j) continue;
      const norm = {}; ((j.query && j.query.normalized) || []).forEach(n => norm[n.to] = n.from);
      for (const pg of (j.query && j.query.pages) || []) {
        const p = byT[pg.title] || byT[norm[pg.title]]; if (!p) continue;
        const ii = (pg.imageinfo || [])[0]; if (!ii) { R[p] = null; continue; }
        const em = ii.extmetadata || {}, g = k => strip(em[k] && em[k].value);
        R[p] = { w: ii.width, h: ii.height, d: g('ImageDescription'), o: g('ObjectName'), t: g('DateTimeOriginal'), c: g('Categories') };
      }
      B.forEach(p => { if (!(p in R)) R[p] = null; });
      if ((i / 50) % 10 === 0) { wr('meta.json', R); console.log(i, new Date().toISOString()); }
      await sleep(700);
    }
    wr('meta.json', R); console.log('read', Object.keys(R).length);
  }
  if (STEP === 'images') {
    for (const d of ['img', 'mimg']) if (!fs.existsSync(f(d))) fs.mkdirSync(f(d));
    const ids = new Set(); for (const k in J.p) { const m = /(?:^|;|~)m:(\d+)/.exec(J.p[k]); if (m) ids.add(m[1]); }
    const jobs = [...[...ids].map(id => [f('mimg/' + id + '.jpg'), ['https://img.mlbstatic.com/mlb-photos/image/upload/w_330,f_jpg/v1/people/' + id + '/headshot/67/current']]),
      ...commonsPaths().map(p => { const file = p.slice(p.lastIndexOf('/') + 1); return [f('img/' + imgName(p)), ['https://upload.wikimedia.org/wikipedia/commons/thumb/' + p + '/330px-' + file + (/\.(tiff?|pdf|webm)$/i.test(file) ? '.jpg' : ''), /\.(jpe?g|png|gif|webp)$/i.test(file) ? 'https://upload.wikimedia.org/wikipedia/commons/' + p : null].filter(Boolean)]; })];
    let n = 0;
    for (const [out, us] of jobs) {
      if (fs.existsSync(out) || fs.existsSync(out + '.bad')) continue;
      let ok = false;
      for (const u of us) {
        for (let t = 0; t < 8; t++) {
          const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }).catch(() => null);
          if (r && r.status === 429) { await sleep((+r.headers.get('retry-after') || 20) * 1000 + 1000); continue; }
          if (r && r.ok) { fs.writeFileSync(out, Buffer.from(await r.arrayBuffer())); ok = true; }
          break;
        }
        if (ok) break;
      }
      if (!ok) fs.writeFileSync(out + '.bad', '');
      if (++n % 200 === 0) console.log(n, new Date().toISOString());
      await sleep(150);
    }
    console.log('images', n);
  }
  if (STEP === 'tag') {
    const M = rd('meta.json', {}), FC = rd('faces.json', {}), LC = rd('loc.json', {}), pool = rd('pool.json', []), yrs = {};
    pool.forEach(p => yrs[p[0]] = [p[4], p[5]]);
    const st = { photos: 0, year: 0, team: 0, g: 0, k: 0, x: 0, face: 0, mface: 0 }, mf = [];
    for (const pid in J.p) {
      let v = J.p[pid], pre = ''; const m = /^(\d{4})-(\d{4})~/.exec(v); if (m) { pre = m[0]; v = v.slice(pre.length); }
      const [y0, y1] = m ? [+m[1], +m[2]] : yrs[pid] || [0, 9999], pt = teamsByYear(pid);
      J.p[pid] = pre + v.split(';').map(e => {
        const k = /^([mbl]):/.exec(e), parts = e.split('|');
        if (!k) {
          const p = parts[0], fc = FC[imgName(p)], c = classify(p, M[p], pt, y0, y1, fc), w = +parts[1] || (M[p] && M[p].w) || 0, fs_ = faceStr(fc);
          const y = c.y || +parts[2] || 0; st.photos++; if (y) st.year++; if (c.team) st.team++; if (fs_) st.face++; for (const ch of c.fl) st[ch]++;
          return [p, w, y, c.team, c.fl, fs_].join('|').replace(/\|+$/, '');
        }
        const id = parts[0].slice(2);
        if (k[1] === 'm') { const fc = FC[id + '.jpg'], s = faceStr(fc); if (s) { st.mface++; mf.push(s.split(',').map(Number)); } return ['m:' + id, mlbTeams(pid), s].join('|').replace(/\|+$/, ''); }
        if (k[1] === 'l') { const hit = (LC[pid] || []).find(x => x.split('|')[0] === id), yy = hit ? +hit.split('|')[1] || 0 : 0; return yy ? 'l:' + id + '|' + yy : 'l:' + id; }
        return parts[0];
      }).join(';');
    }
    // where the face is on a headshot whose own wasn't found: the middle of MLB's (Baseball-Reference's are cut the same way)
    const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
    if (mf.length) { const d = [0, 1, 2].map(i => med(mf.map(r => r[i]))).join(','); J.fd = { m: d, b: d }; }
    J.v = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(IDX, JSON.stringify(J)); console.log(st, J.fd);
  }
})();
