// Says what each photo in games/waxpack/photos/index.json shows, so a card takes the right man in the right uniform at
// the right age (photos/photos.js says how the entries read and how a card weighs them). Run after the two builds before
// it (build-waxpack-photos.js, build-waxpack-photos-mlb.js); every step is resumable and keeps its results in <work>:
//   node scripts/build-waxpack-photos-tag.js <work> meta     each Commons photo's words: its description, title, date
//                                                            taken and categories (50 a request), as meta.json
//   node scripts/build-waxpack-photos-tag.js <work> cats     more photos for the stars (the Hall of Fame, three All-Star
//                                                            games) with seasons on a team none of their photos shows:
//                                                            the Commons category named for the man (and its subcategories
//                                                            for a team or a year), the photos whose words name one of
//                                                            his teams or a year of his career, as cats.json (needs
//                                                            <work>/results.json, the Wikipedia lookup's article titles;
//                                                            player ids after the step look for those players alone)
//   node scripts/build-waxpack-photos-tag.js <work> mlbteam  the club each recent player (one who played past 2015) is
//                                                            with now, from MLB's statsapi (100 a request), as
//                                                            mlbteam.json: MLB's headshot of him is in that club's cap,
//                                                            which can be a club he joined after the register's last year
//   node scripts/build-waxpack-photos-tag.js <work> images   a small copy of each photo for the face finder (Commons'
//                                                            330px copy, MLB's headshot), in <work>/img and <work>/mimg
//   python3 scripts/waxpack-faces.py <yunet.onnx> <work>/faces.json <work>/img <work>/mimg <work>/limg [--again]
//                                                            the faces in them (limg: the Library of Congress's, from
//                                                            build-waxpack-photos-more.js loc; --again looks twice as
//                                                            large where none was found)
//   node scripts/build-waxpack-photos-tag.js <work> tag      writes the year, the team, what else the photo is and
//                                                            where the face is into index.json
// <work> also holds the photo builds' pool.json (each player's years), loc.json (the Library of Congress's photos:
// "id|year|shape|team") and cats.json (more Commons photos for each player, from build-waxpack-photos-more.js add). Node's fetch needs NODE_USE_ENV_PROXY=1 behind a proxy. The User-Agent says who is asking, and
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
// the leagues of the teams that shared a city with another (New York, Chicago, Boston, Philadelphia, St. Louis...)
const ALT = new Set(['NYA', 'CHA', 'BOS', 'PHA', 'SLA', 'WS1', 'WS2', 'BLA', 'ML4', 'KC1', 'KCA', 'DET', 'CLE']), NLT = new Set(['NY1', 'NYN', 'CHN', 'BSN', 'PHI', 'SLN', 'BRO', 'ML1', 'PIT', 'CIN', 'WAS']);
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/%27/g, "'").replace(/[_]+/g, ' ');
const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), has = (t, w) => new RegExp('(^|[^a-z])' + esc(w) + '([^a-z]|$)').test(t);
const ALLNICK = new Set(); for (const k in NICK) NICK[k].forEach(w => { if (w.length > 4 && !/^(stars|giants|reds|blues|grays|club|sox|caps|bears|eagles)$/.test(w)) ALLNICK.add(w); });
// a photo of more than the man, or of an occasion (read in the file's name and title, where it names who is in it)
const GROUP = /(^|[^a-z])(and|&|meets|meeting|visits?|visiting|greets?|greeting|president|white house|ceremony|ceremonial|parade|induction|inducted|hall of fame|funeral|award|awarded|honors?|receives?|receiving|manuscript|autobiography|presented|presents|presenting|honou?red|honou?ring|dinner|banquet|reception|celebrat\w*|day|reunion|returns?|etc|team photo|team picture|team members|members|photographing|teammates|core four|crowd|fans|signing|press conference|interview|announc\w*|broadcast\w*|pre-?game show|on fox|espn|commentator|anthem|throws? out|first pitch|mayor|governor|senator|congressman|wedding|wife|family|daughter|children|troops|uso|hospital|rally|retired number|retirement|old-?timers|alumni|museum)([^a-z]|$)/;
// a card, a magazine, a printed page or a drawing of him, or a thing of his (his birthplace, his signature), not a photo
const CARD = /(bowman|topps|goudey|playball|crackerjack|oldjudge|card(?![a-z]))|(^|[^a-z])(t20\d|t21\d|play ?ball|leaf|fleer|donruss|upper deck|o-?pee-?chee|cracker ?jack|old judge|diamond stars|exhibits?|baseball guide|guide|magazine|popular science|cover|sporting news|baseball digest|yearbook|program|scorecard|advertis\w*|poster|illustration|drawing|painting|caricature|karikatur\w*|karrikatur\w*|cartoon|sketch|lithograph|newspaper|news|clipping|flag|banner|cincinnatian|annual|stamp|comic|pennant|ticket|birthplace|boyhood|house|signature|sign|monument|marker|uniform|locker|cleats|shoes|cap|hat|trophy|ring|medal|jersey|autograph|signed|plaque|statue|sculpture|grave|tomb|headstone|memorial|mural|bobblehead|logo|glove|baseball bat|game used)([^a-z]|$)|sign$/;
// the man out of his major league days: college, the military, a coach or a broadcaster, later life
const NOTPLAY = /(^|[^a-z])(father|college|university|high school|school|class|dental|varsity|freshman|basketball|football|track|ucla|usc|navy|naval|army|military|marines?|air force|active duty|soldier|sailor|coach|coaching|manager|managing|broadcaster|announcer|umpire|scout|executive|general manager|owner|minor league|winter league|little league|american legion|elderly|later years|retired)([^a-z]|$)/;
// the names of every player in the register ("honus wagner"), to find a photo that names a second man
let NAMES = null;
function namesSet() { if (NAMES) return NAMES; NAMES = new Set(); E.db().list.forEach(pl => { const n = fold(pl.f + ' ' + pl.l).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (n.split(' ').length >= 2 && n.length >= 8) NAMES.add(n); }); return NAMES; }
function otherMan(t, own) {
  const w = t.replace(/[^a-z]+/g, ' ').trim().split(' '), N = namesSet();
  const mine = new Set(own.split(' '));
  for (let i = 0; i + 1 < w.length; i++) { const n = w[i] + ' ' + w[i + 1]; if (N.has(n) && !(mine.has(w[i]) && mine.has(w[i + 1]))) return true; }
  return false;
}
// the surnames of the Hall of Famers: two of them besides his own in a file name is a photo of several stars
let HOFS = null;
function hofSet() { if (HOFS) return HOFS; HOFS = new Set(); E.db().list.forEach(pl => { if (E.honors(pl).H) { const l = fold(pl.l).replace(/[^a-z]/g, ''); if (l.length > 3 && !/^(white|brown|black|young|rice|wells|ford|bell|banks|hill|stone|lyons|gibson|jackson|johnson|williams|robinson|davis|jones|smith|wilson|evans|thomas|thompson|morgan|ryan|walker)$/.test(l)) HOFS.add(l); } }); return HOFS; }
function stars(t, own) { const H = hofSet(), sur = own.split(' ').pop(); return new Set(t.replace(/[^a-z]+/g, ' ').trim().split(' ').filter(w => w !== sur && H.has(w))).size >= 2; }
// another man named ahead of him: "城島,Miguel Batista", "Tucker, Cullop, West" (a list of names, his not the first) in
// the file name, the title or the description; a team, a place or a year ahead of the comma doesn't count
function namedFirst(p, meta, pid) {
  const pl = E.byId(pid); if (!pl) return false;
  const sur = fold(pl.l).replace(/[^a-z]/g, '');
  const raw = [decodeURIComponent(p.slice(p.lastIndexOf('/') + 1)).replace(/\.\w+$/, '').replace(/_/g, ' '), meta && meta.o, meta && meta.d];
  for (const t of raw) {
    const m = /^\s*([^,，、|(]{1,40})[,，、]\s*([^,，、|]+)/.exec(String(t || '')); if (!m) continue;
    const a = m[1].trim(), b = fold(m[2]).replace(/[^a-z]/g, ''), af = fold(a);
    if (!b.includes(sur) || af.replace(/[^a-z]/g, '').includes(sur) || /\d/.test(a)) continue;
    // a team, a city, a league or a word about the photo ahead of the comma is no man
    if ([...ALLNICK].some(w => has(af, w)) || Object.values(CITY).some(c => c && c.length > 3 && has(af, c)) || /(baseball|league|stadium|park|field|photo|portrait|player|spring|training|game|series|team|club)/.test(af)) continue;
    // a man's name: two or three capitalized words, or a name in another script
    if (/[^\u0000-\u024f]/.test(a) || /^([A-Z][\w.'-]+\s){1,2}[A-Z][\w.'-]+$/.test(a)) return true;
  }
  return false;
}
// a category named for another man of the register (the photo is in Kenji Johjima's category too)
function otherCat(cats, own) {
  const N = namesSet();
  return String(cats || '').split('|').some(c => { const k = c.replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim(); return k !== own && N.has(k); });
}
function yearsIn(t) { const o = [], re = /(?:^|[^0-9])(18[6-9]\d|19\d\d|20[0-2]\d)(?=[^0-9]|$)/g; let m; while ((m = re.exec(t))) o.push(+m[1]); return o; }
function teamsByYear(pid) { const pl = E.byId(pid), o = {}; if (!pl) return o; ['h', 'p'].forEach(r => E.seasons(pl, r).forEach(s => (o[s.y] = o[s.y] || new Set()).add(s.t))); return o; }
function classify(p, meta, pteams, y0, y1, faces, pid) {
  const file = fold(decodeURIComponent(p.slice(p.lastIndexOf('/') + 1)).replace(/\.\w+$/, ''));
  const gtxt0 = file + ' | ' + fold(meta && meta.o);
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
  // the file name and title first; the description only where they name none, and never against the year (a
  // description often tells his whole career: "Mays, who later played for the San Francisco Giants")
  look(file + ' | ' + title);
  if (!named.size) { look(desc); if (y && pteams[y] && named.size && ![...named].some(c => pteams[y].has(c))) named.clear(); }
  // no nickname: the city alone, as the Library of Congress titles them ("Ty Cobb, Detroit AL"), where it is one of
  // his teams' cities, the league settling two teams of one city
  if (!named.size) {
    const byCity = [...mine].filter(c => CITY[c] && CITY[c].length > 3 && has(gtxt0, CITY[c]));
    const al = has(gtxt0, 'al') || has(gtxt0, 'american league'), nl = has(gtxt0, 'nl') || has(gtxt0, 'national league');
    const L = byCity.filter(c => !(al && NLT.has(c)) && !(nl && ALT.has(c)));
    if (L.length === 1 || (L.length > 1 && y && L.filter(c => pteams[y] && pteams[y].has(c)).length === 1)) named.add(L.length === 1 ? L[0] : L.find(c => pteams[y].has(c)));
  }
  if (!named.size) { const tc = cats.split('|').filter(c => / with the | (in|of) \d{4}|uniforms?$|caps$|in action/.test(c)).join(' | '); if (tc) look(tc); }
  // a team named that isn't one of his: a minor league, college or Negro league club he isn't on record with
  let other = false;
  if (!named.size) for (const w of ALLNICK) if (has(file + ' | ' + title, w) && ![...mine].some(c => (NICK[c] || []).includes(w))) { other = true; break; }
  const gtxt = file + ' | ' + title, pl = pid && E.byId(pid), own = pl ? fold(pl.f + ' ' + pl.l).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
  // "Cards" in a Cardinal's file name is his team, not a card
  const ctxt = [...mine].some(c => /cardinals/.test(fold(TEAMS[c]))) ? gtxt.replace(/cards/g, 'cardinals') : gtxt;
  let fl = '';
  const many = manyFaces(faces);
  if (GROUP.test(gtxt) || /(^|[^a-z])[a-z]+, [a-z]+(, | and | & |, and )[a-z]+(,|$| \d)/.test(file) || many || (pid && namedFirst(p, meta, pid)) || (own && otherCat(cats, own)) || (own && (otherMan(gtxt, own) || stars(file, own))) || /(^|\|)(group photographs|team photographs|ceremonies|parades|presidents of the united states|white house|hall of fame inductions)/.test(cats)) fl += 'g';
  if (CARD.test(ctxt) || /baseball cards|trading cards|magazine covers|tobacco cards|illustrations|paintings|drawings/.test(cats)) fl += 'k';
  // over a year after his last season (the register runs to 2025, so not for a man still playing): retired
  // "Sr." on a man with no son of his name in the register is his father (Babe Ruth's)
  const sr = /(^|[^a-z])sr([^a-z]|$)|[a-z]sr([^a-z]|$)/.test(gtxt) && own && E.db().list.filter(q => fold(q.f + ' ' + q.l).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim() === own).length < 2;
  if (NOTPLAY.test(gtxt) || other || sr || /(^|\|)[^|]*(air force base|military|united states navy|united states army|marine corps|uso tour|college baseball|university)/.test(cats) || (y && y > y1 + 1 && y1 < 2025)) fl += 'x';
  // a photo whose name and title don't name him (a team photo, a game, "Colorado Rockies (23777694373)")
  if (pl) { const sur = fold(pl.l).replace(/[^a-z]/g, ''), flat = gtxt.replace(/[^a-z]/g, ''); if (sur.length > 2 && !flat.includes(sur) && !flat.includes(sur.slice(0, 5))) fl += 'n'; }
  // a wide picture, a third wider than tall or more: an action photo from the stands, a group
  if (meta && meta.w && meta.h && meta.w > meta.h * 1.3) fl += 'w';
  return { y, team: [...named].join(','), fl };
}
// more than one man in the picture: a second face nearly as large as the largest (the face finder's score for a face
// half hidden by a hand is low, so .7 is enough)
function manyFaces(fc) { return !!(fc && fc.f && fc.f.length > 1 && fc.f.filter(b => b[4] >= 0.7 && b[2] * b[3] >= 0.3 * fc.f[0][2] * fc.f[0][3]).length > 1); }
// where the largest face is: x,y,h in hundredths of the picture ('-' when none was found; nothing when there are two
// faces of a size, since the largest needn't be his)
function faceStr(fc) {
  if (!fc || !fc.f) return '';
  if (!fc.f.length) return '-';   // looked for and none found: his back, or a figure too small to see
  if (manyFaces(fc)) return '';
  const [x, y, w, h] = fc.f[0]; return [Math.round((x + w / 2) / fc.w * 100), Math.round((y + h / 2) / fc.h * 100), Math.round(h / fc.h * 100)].join(',');
}
// the team MLB's headshot most likely shows: the one he played for longest; his last too when he played on past 2008
// (judged by eye on 60 of them: about four in five right)
// MLB's club ids and the register's codes for the club in the uniform it wears now
const MLBID = { 108: 'LAA,ANA', 109: 'ARI', 110: 'BAL', 111: 'BOS', 112: 'CHN', 113: 'CIN', 114: 'CLE', 115: 'COL', 116: 'DET', 117: 'HOU',
  118: 'KCA', 119: 'LAN', 120: 'WAS', 121: 'NYN', 133: 'OAK,ATH', 134: 'PIT', 135: 'SDN', 136: 'SEA', 137: 'SFN', 138: 'SLN', 139: 'TBA', 140: 'TEX',
  141: 'TOR', 142: 'MIN', 143: 'PHI', 144: 'ATL', 145: 'CHA', 146: 'MIA', 147: 'NYA', 158: 'MIL,ML4' };
let NOW = null;
function mlbTeams(pid, mid) {
  if (NOW === null) NOW = MAIN && W && fs.existsSync(f('mlbteam.json')) ? JSON.parse(fs.readFileSync(f('mlbteam.json'))) : {};
  if (mid && NOW[mid] && MLBID[NOW[mid]]) return '!' + MLBID[NOW[mid]];   // known, not guessed
  const T = teamsByYear(pid), n = {}; let last = 0;
  for (const y in T) { T[y].forEach(t => n[t] = (n[t] || 0) + 1); if (+y > last) last = +y; }
  const top = Math.max(0, ...Object.values(n)), o = new Set(Object.keys(n).filter(t => n[t] === top));
  // a man still playing in the last ten years wears his latest team (MLB changes it every spring, so a move after the
  // register's last season shows a team it doesn't have)
  if (last >= 2016) return [...T[last]].join(',');
  if (last >= 2009) T[last].forEach(t => o.add(t));
  return [...o].join(',');
}

module.exports = { classify, mlbTeams, faceStr, manyFaces, teamsByYear, imgName, fold };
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
        // through the English Wikipedia's API, which reads Commons' files and their categories too
        const r = await fetch('https://en.wikipedia.org/w/api.php', { method: 'POST', body, headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }).catch(() => null);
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
  if (STEP === 'cats') {
    const M = rd('meta.json', {}), R = rd('cats.json', {}), titles = rd('results.json', {}), strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);
    const api = async q => {
      for (let t = 0; t < 60; t++) {
        const r = await fetch('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams(Object.assign({ action: 'query', format: 'json', formatversion: '2' }, q)), { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }).catch(() => null);
        if (r && r.ok) return r.json();
        const ra = r && +r.headers.get('retry-after'); await sleep(ra ? ra * 1000 + 3000 : 15000);
      }
      return null;
    };
    const filesIn = async cat => {
      const j = await api({ generator: 'categorymembers', gcmtitle: cat, gcmtype: 'file|subcat', gcmlimit: '100', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiextmetadatafilter: 'ImageDescription|DateTimeOriginal|ObjectName|Categories' });
      const files = [], subs = [];
      for (const pg of (j && j.query && j.query.pages) || []) {
        if (pg.ns === 14) { subs.push(pg.title); continue; }
        const ii = (pg.imageinfo || [])[0], m = ii && /\/wikipedia\/commons\/([0-9a-f]\/[0-9a-f]{2}\/[^/?]+)/.exec(ii.url); if (!m || !/\.(jpe?g|png|webp)$/i.test(m[1])) continue;
        const em = ii.extmetadata || {}, g = k => strip(em[k] && em[k].value);
        M[m[1]] = { w: ii.width, h: ii.height, d: g('ImageDescription'), o: g('ObjectName'), t: g('DateTimeOriginal'), c: g('Categories') };
        files.push(m[1]);
      }
      await sleep(1000); return { files, subs };
    };
    const stars = [], only = process.argv.slice(4);   // the players named after the step, or every star
    for (const pid of only.length ? only : Object.keys(J.p)) {
      if (!J.p[pid]) continue;
      const pl = E.byId(pid), t = (titles[pid] && titles[pid].t) || (pl && E.name(pl, true)); if (!pl || !t || pid in R) continue;
      const h = E.honors(pl); if (!(h.H || (h.A && h.A.length >= 3))) continue;
      const S = [...E.seasons(pl, 'h').filter(x => x.ab >= 250), ...E.seasons(pl, 'p').filter(x => x.ipo >= 240)], pt = teamsByYear(pid), have = new Set();
      for (const e of J.p[pid].replace(/^\d{4}-\d{4}~/, '').split(';')) {
        if (e.startsWith('m:')) mlbTeams(pid).split(',').forEach(x => have.add(x));
        else if (/^[sf]:/.test(e)) (e.split('|')[2] || '').split(',').filter(Boolean).forEach(x => have.add(x));
        else if (!/^[bl]:/.test(e)) { const p = e.split('|')[0], y = +e.split('|')[2], c = classify(p, M[p], pt, 0, 9999, null, pid); if (!c.fl.replace(/[nw]/g, '')) (c.team ? c.team.split(',') : y && pt[y] ? [...pt[y]] : []).forEach(x => have.add(x)); }
      }
      if (S.filter(x => !have.has(x.t)).length >= 2) stars.push([pid, t]);
    }
    console.log('stars to look for', stars.length); let n = 0;
    for (const [pid, t] of stars) {
      const [y0, y1] = (/^(\d{4})-(\d{4})~/.exec(J.p[pid]) || [0, 0, 9999]).slice(1).map(Number), pt = teamsByYear(pid), mine = new Set(); Object.values(pt).forEach(x => x.forEach(c => mine.add(c)));
      const name = decodeURIComponent(t).replace(/_/g, ' '), top = await filesIn('Category:' + name.replace(/ \((baseball|baseball player|pitcher|outfielder|infielder|catcher)\)$/, ''));
      let all = top.files;
      // the subcategories for a team or a year of his ("Willie Mays with the San Francisco Giants", "Babe Ruth in 1927")
      const subs = top.subs.filter(c => { const k = fold(c); return /\b(18|19|20)\d\d\b/.test(k) || [...mine].some(x => (NICK[x] || []).some(w => has(k, w))); }).slice(0, 4);
      for (const c of subs) all = all.concat((await filesIn(c)).files);
      const have = new Set(J.p[pid].split(';').map(e => e.replace(/^\d{4}-\d{4}~/, '').split('|')[0]));
      R[pid] = [...new Set(all)].filter(p => !have.has(p)).map(p => [p, classify(p, M[p], pt, y0, y1, null, pid)]).filter(([p, c]) => !c.fl && (c.team || c.y)).slice(0, 8).map(x => x[0]);
      if (++n % 10 === 0) { wr('cats.json', R); wr('meta.json', M); console.log(n, new Date().toISOString()); }
    }
    wr('cats.json', R); wr('meta.json', M); console.log('stars', n, 'with more photos', Object.values(R).filter(x => x.length).length, 'photos', Object.values(R).reduce((a, x) => a + x.length, 0));
  }
  if (STEP === 'mlbteam') {
    const R = rd('mlbteam.json', {}), ids = [];
    for (const pid in J.p) {
      const m = /(?:^|;|~)m:(\d+)/.exec(J.p[pid]), T = teamsByYear(pid), last = Math.max(0, ...Object.keys(T).map(Number));
      if (m && last >= 2016 && !(m[1] in R)) ids.push(m[1]);
    }
    for (let i = 0; i < ids.length; i += 100) {
      const B = ids.slice(i, i + 100);
      const r = await fetch('https://statsapi.mlb.com/api/v1/people?hydrate=currentTeam&personIds=' + B.join(','), { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) }).catch(() => null);
      if (!r || !r.ok) { await sleep(10000); i -= 100; continue; }
      const j = await r.json(); B.forEach(id => R[id] = 0);
      for (const p of j.people || []) { const t = p.currentTeam; if (t) R[p.id] = t.parentOrgId || t.id; }
      await sleep(1000);
    }
    wr('mlbteam.json', R); console.log('recent players', Object.keys(R).length, 'with a club', Object.values(R).filter(x => MLBID[x]).length);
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
    const M = rd('meta.json', {}), FC = rd('faces.json', {}), LC = rd('loc.json', {}), CT = rd('cats.json', {}), pool = rd('pool.json', []), yrs = {};
    // the photos the stars' categories gave, after the ones the player has (a second tag adds none twice)
    for (const pid in CT) { const v = J.p[pid]; if (!v) continue; const L = CT[pid].filter(p => !v.includes(p + '|') && !v.endsWith(p)); if (L.length) J.p[pid] = v + ';' + L.map(p => p + '|' + ((M[p] && M[p].w) || 0) + '|0').join(';'); }
    // the Library of Congress's photos (loc.json: "id|year|shape|team", the team its title names), two a team at most
    for (const pid in LC) {
      const v = J.p[pid]; if (!v || !LC[pid].length) continue;
      const per = {}, add = [];
      for (const x of LC[pid]) {
        const [id, , , tm] = x.split('|'); if (manyFaces(FC[id.replace(/\//g, '_').replace(/v$/, '') + '.jpg'])) continue;
        if (v.includes('l:' + id)) { (tm || '?').split(',').forEach(t => per[t] = (per[t] || 0) + 1); continue; }
        const ts = (tm || '?').split(','); if (ts.every(t => (per[t] || 0) >= 2) || add.length >= 4) continue;
        ts.forEach(t => per[t] = (per[t] || 0) + 1); add.push('l:' + id);
      }
      if (add.length) J.p[pid] = v + ';' + add.join(';');
    }
    pool.forEach(p => yrs[p[0]] = [p[4], p[5]]);
    const st = { photos: 0, year: 0, team: 0, g: 0, k: 0, x: 0, n: 0, face: 0, mface: 0 }, mf = [];
    for (const pid in J.p) {
      let v = J.p[pid], pre = ''; const m = /^(\d{4})-(\d{4})~/.exec(v); if (m) { pre = m[0]; v = v.slice(pre.length); }
      const [y0, y1] = m ? [+m[1], +m[2]] : yrs[pid] || [0, 9999], pt = teamsByYear(pid);
      J.p[pid] = pre + v.split(';').map(e => {
        // a guide's photo (s:) or a Flickr photo (f:) keeps what its own build wrote (scripts/build-waxpack-photos-guides.js,
        // scripts/build-waxpack-photos-flickr.js)
        if (/^[sf]:/.test(e)) return e;
        const k = /^([mbl]):/.exec(e), parts = e.split('|');
        if (!k) {
          const p = parts[0], fc = FC[imgName(p)], c = classify(p, M[p], pt, y0, y1, fc, pid), w = +parts[1] || (M[p] && M[p].w) || 0, fs_ = faceStr(fc);
          const y = c.y || +parts[2] || 0; st.photos++; if (y) st.year++; if (c.team) st.team++; if (fs_ && fs_ !== '-') st.face++; for (const ch of c.fl) st[ch]++;
          return [p, w, y, c.team, c.fl, fs_].join('|').replace(/\|+$/, '');
        }
        const id = parts[0].slice(2);
        if (k[1] === 'm') { const fc = FC[id + '.jpg'], s = faceStr(fc).replace('-', ''); if (s) { st.mface++; mf.push(s.split(',').map(Number)); } return ['m:' + id, mlbTeams(pid, id), s].join('|').replace(/\|+$/, ''); }
        if (k[1] === 'l') {
          const hit = (LC[pid] || []).find(x => x.split('|')[0] === id), q = hit ? hit.split('|') : [], fc = FC[id.replace(/\//g, '_').replace(/v$/, '') + '.jpg'];
          if (manyFaces(fc)) return '';   // two men in it after all
          return ['l:' + id, +q[1] || +parts[1] || '', q[3] || '', faceStr(fc)].join('|').replace(/\|+$/, '');
        }
        return parts[0];
      }).filter(Boolean).join(';');
    }
    // where the face is on a headshot whose own wasn't found: the middle of MLB's, and Baseball-Reference's as measured on
    // 16 of them (cut closer: the face fills more of the picture)
    const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
    if (mf.length) J.fd = { m: [0, 1, 2].map(i => med(mf.map(r => r[i]))).join(','), b: '50,50,55' };
    J.v = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(IDX, JSON.stringify(J)); console.log(st, J.fd);
  }
})();
