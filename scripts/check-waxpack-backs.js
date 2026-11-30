// Checks games/waxpack/backs/ (scripts/build-waxpack-backs.py) three ways, and prints what differs:
//   1. against mlb.json, built separately from the same database: every season's stints added up are that season's
//      line, every player of one is in the other
//   2. the league leaders worked out again here from the rows (other code, the same rules), ties too
//   3. by hand: the real backs Tim showed (2026-11-29), line by line and the totals (HAND below). A number a card
//      printed that the record has since corrected is listed as such, not as a fault.
//   4. the team splits (sp) added up over every opponent against the season's lines (Retrosheet against Lahman)
//   5. coverage: of every card the game deals (each season in mlb.json, the card the next year), the share whose back
//      has each field a set of that year prints (backdesigns.js says which), all seasons and regulars from 1950 (300
//      at-bats, 100 innings or 15 saves: what a box deals), and that the sets with no checklist read are the ones
//      backdesigns.js's NOCL leaves the number off; a card whose set's checklist was read but doesn't have him prints
//      no number either (cardface.js), counted as 'number left off' and listed set by set for the regulars
//   node scripts/check-waxpack-backs.js [--quiet]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'games/waxpack/backs');
const E = require(path.join(ROOT, 'games/waxpack/engine.js'));
E.load(JSON.parse(fs.readFileSync(path.join(ROOT, 'games/waxpack/mlb.json'), 'utf8')));
const Q = process.argv.includes('--quiet');
const BK = ['G', 'AB', 'R', 'H', '2B', '3B', 'HR', 'RBI', 'SB', 'CS', 'BB', 'SO', 'IBB', 'HBP', 'SH', 'SF', 'GIDP'];
const PK = ['W', 'L', 'G', 'GS', 'CG', 'SHO', 'SV', 'IPO', 'H', 'R', 'ER', 'HR', 'BB', 'SO', 'HBP', 'WP', 'BK', 'GF', 'BFP'];
const A = {};
for (const f of fs.readdirSync(DIR)) if (f.endsWith('.json') && f[0] !== '_') Object.assign(A, JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
let bad = 0; const say = (...a) => { bad++; if (!Q || bad < 40) console.log('  ' + a.join(' ')); };
const obj = (r, K) => { const o = { y: r[0], t: r[1], lg: r[2] }; K.forEach((k, i) => o[k] = r[3 + i] || 0); return o; };

// 1. against mlb.json
console.log('1. The stints against mlb.json');
let nP = 0, nS = 0, dup = 0;
for (const pl of E.db().list) {
  if (E.byId(pl.id) !== pl) { dup++; continue; }   // two players with one id: the game finds the later one only
  const a = A[pl.id]; nP++;
  if (!a) { say('not in backs:', pl.id); continue; }
  for (const [role, K, pairs] of [['h', BK, [['g', 'G'], ['ab', 'AB'], ['h', 'H'], ['d', '2B'], ['tr', '3B'], ['hr', 'HR'], ['rbi', 'RBI'], ['sb', 'SB'], ['bb', 'BB'], ['so', 'SO']]],
    ['p', PK, [['g', 'G'], ['gs', 'GS'], ['ipo', 'IPO'], ['h', 'H'], ['er', 'ER'], ['hr', 'HR'], ['bb', 'BB'], ['so', 'SO'], ['w', 'W'], ['l', 'L'], ['sv', 'SV']]]]) {
    const R = (a[role === 'h' ? 'b' : 'p'] || []).map(r => obj(r, K));
    for (const s of E.seasons(pl, role)) {
      nS++;
      const st = R.filter(r => r.y === s.y);
      if (!st.length) { say(pl.id, s.y, role, 'no stints'); continue; }
      for (const [k, K2] of pairs) { const v = st.reduce((t, r) => t + r[K2], 0); if (v !== s[k]) say(pl.id, s.y, role, K2, 'stints add to', v, 'season', s[k]); }
      if (st[st.length - 1].t !== s.t) say(pl.id, s.y, role, 'last stint', st[st.length - 1].t, 'season team', s.t);
    }
  }
}
const extra = Object.keys(A).filter(k => !E.byId(k));
console.log('  ' + nP + ' players, ' + nS + ' seasons (' + dup + ' players share an id with a later one, as in the game); in backs but not mlb.json: ' + extra.length + (extra.length ? ' (' + extra.slice(0, 5).join(' ') + ')' : ''));

// 2. the leaders again
console.log('2. League leaders worked out again');
function lead(rowsKey, K, flagKey, rates) {
  const by = {};
  for (const pid in A) for (const r of A[pid][rowsKey] || []) {
    const o = obj(r, K), key = o.y + ' ' + o.lg; if (!o.lg) continue;
    const s = ((by[key] = by[key] || {})[pid] = by[key][pid] || {}); K.forEach(k => s[k] = (s[k] || 0) + o[k]);
  }
  let n = 0, diff = 0;
  for (const key in by) {
    const S = by[key], want = {};
    const skip = new Set(['IBB', 'HBP', 'SH', 'SF', 'GF', 'BFP', 'WP', 'BK']);
    const cols = K.filter(k => !skip.has(k)).map(k => [k === 'IPO' ? 'IP' : k, s => s[k], false, () => true]).concat(rates);
    for (const [name, fn, low, ok, dp] of cols) {
      let best = null, who = [];
      for (const pid in S) {
        const s = S[pid]; if (!ok(key, s)) continue; let v = fn(s); if (v == null) continue; if (dp != null) v = Math.floor(v * 10 ** dp + .5 + 1e-9) / 10 ** dp;
        if (best === null || (low ? v < best : v > best)) { best = v; who = [pid]; } else if (v === best) who.push(pid);
      }
      if (best === null || (!low && best <= 0)) continue;
      for (const p of who) (want[p] = want[p] || []).push(name + (who.length > 1 ? '*' : ''));
    }
    for (const pid in S) {
      const got = ((A[pid][flagKey] || {})[key] || '').split(' ').filter(Boolean).sort().join(' '), w = (want[pid] || []).sort().join(' ');
      n++; if (got !== w) { diff++; if (diff < 15) say(flagKey, pid, key, 'built "' + got + '" here "' + w + '"'); }
    }
  }
  console.log('  ' + flagKey + ': ' + n + ' player-seasons, ' + diff + ' differ');
}
const TEAMG = JSON.parse(fs.readFileSync(path.join(DIR, '_lg.json'), 'utf8')).g;   // each league's season in team games
function qB(key, s) {
  const y = +key.slice(0, 4), g = TEAMG[key] || 162, pa = s.AB + s.BB + s.HBP + s.SF + s.SH;
  return y >= 1957 ? pa >= 3.1 * g : y >= 1950 ? s.AB >= 2.6 * g : y >= 1920 ? s.G >= 100 : s.G >= .6 * g;
}
const qP = (key, s) => s.IPO >= 3 * (TEAMG[key] || 162);
lead('b', BK, 'lb', [['AVG', s => s.AB ? s.H / s.AB : null, false, qB, 3], ['SLG', s => s.AB ? (s.H + s['2B'] + 2 * s['3B'] + 3 * s.HR) / s.AB : null, false, qB, 3],
  ['OBP', s => { const d = s.AB + s.BB + s.HBP + s.SF; return d ? (s.H + s.BB + s.HBP) / d : null; }, false, qB, 3]]);
lead('p', PK, 'lp', [['ERA', s => s.IPO ? s.ER * 27 / s.IPO : null, true, qP, 2], ['WHIP', s => s.IPO ? (s.H + s.BB) * 3 / s.IPO : null, true, qP, 2],
  ['PCT', s => s.W + s.L ? s.W / (s.W + s.L) : null, false, (k, s) => s.W + s.L >= 15, 3]]);

// 3. by hand, against the real backs
console.log('3. The real backs');
const ip = o => Math.floor(o / 3) + (o % 3 ? '.' + o % 3 : '');
const f3 = x => x.toFixed(3).replace(/^0/, '');
function sum(rows, K) { const t = {}; K.forEach(k => t[k] = 0); rows.forEach(r => K.forEach(k => t[k] += r[k])); return t; }
function check(label, got, want) {
  const d = [];
  for (const k in want) if (String(got[k]) !== String(want[k])) d.push(k + ' ' + got[k] + ' (card ' + want[k] + ')');
  console.log('  ' + label + (d.length ? ': differs: ' + d.join(', ') : ': matches'));
  return d.length;
}
function rowsOf(pid, role, upto) { const a = A[pid]; if (!a) { say('missing', pid); return []; } return (a[role === 'p' ? 'p' : 'b'] || []).map(r => obj(r, role === 'p' ? PK : BK)).filter(r => r.y <= upto); }
function nickOf(t, y) { return E.nick(t); }
function pline(s) { return [s.y || 'Tot', s.t ? nickOf(s.t).toUpperCase() : '', s.G + ' G', ip(s.IPO) + ' IP', s.W + '-' + s.L, 'R' + s.R, 'ER' + s.ER, 'SO' + s.SO, 'BB' + s.BB, 'GS' + s.GS, 'CG' + s.CG, 'SHO' + s.SHO, 'SV' + s.SV, (s.ER * 27 / s.IPO).toFixed(2)].join(' '); }
function bline(s) { return [s.y || 'Tot', s.t ? nickOf(s.t).toUpperCase() : '', s.G + ' G', s.AB + ' AB', s.R + ' R', s.H + ' H', s['2B'] + ' 2B', s['3B'] + ' 3B', s.HR + ' HR', s.RBI + ' RBI', s.SB + ' SB', s.BB + ' BB', s.SO + ' SO', f3(s.H / s.AB)].join(' '); }
const T = { h: (pid, upto) => { const R = rowsOf(pid, 'h', upto); if (!Q) R.forEach(r => console.log('    ' + bline(r))); return sum(R, BK); },
  p: (pid, upto) => { const R = rowsOf(pid, 'p', upto); if (!Q) R.forEach(r => console.log('    ' + pline(r))); return sum(R, PK); } };
let hand = 0;
{ // Doug Bird, through 1983 (a 1984 Topps)
  console.log(' Doug Bird, 1984 Topps'); const t = T.p('bird-doug-1973', 1983), r73 = rowsOf('bird-doug-1973', 'p', 1973)[0];
  hand += check('1973 Royals', { G: r73.G, IP: ip(r73.IPO), W: r73.W, L: r73.L, R: r73.R, ER: r73.ER, SO: r73.SO, BB: r73.BB, GS: r73.GS, CG: r73.CG, SHO: r73.SHO, SV: r73.SV, ERA: (r73.ER * 27 / r73.IPO).toFixed(2) },
    { G: 54, IP: 102, W: 4, L: 4, R: 37, ER: 34, SO: 83, BB: 30, GS: 0, CG: 0, SHO: 0, SV: 20, ERA: '3.00' });
  hand += check('Major league totals', { G: t.G, IP: ip(t.IPO), W: t.W, L: t.L, R: t.R, ER: t.ER, SO: t.SO, BB: t.BB, GS: t.GS, CG: t.CG, SHO: t.SHO, SV: t.SV, ERA: (t.ER * 27 / t.IPO).toFixed(2) },
    { G: 432, IP: '1213.2', W: 73, L: 60, R: 590, ER: 538, SO: 680, BB: 296, GS: 100, CG: 8, SHO: 3, SV: 60, ERA: '3.99' });
  hand += check('The highlight on the back', { hl: ((A['bird-doug-1973'].hl || {})['1983'] || [])[0] }, { hl: 'Pitched 6 innings for Win vs. Twins, 5-19-83' });
  const w = Math.round(r73.IPO / 3);   // sets before 1982 printed innings whole (102.1 as 102) and the ERA from them
  hand += check('1973 Royals as the set printed it (whole innings)', { IP: w, ERA: (r73.ER * 9 / w).toFixed(2) }, { IP: 102, ERA: '3.00' });
  const s81 = rowsOf('bird-doug-1973', 'p', 1981).filter(r => r.y === 1981);
  hand += check('1981 in two rows', { rows: s81.map(r => r.t).join(' ') }, { rows: 'NYA CHN' });
}
{ // Willie Wilson, through 1988 (a 1989 Topps)
  console.log(' Willie Wilson, 1989 Topps'); const pid = Object.keys(A).find(k => k.startsWith('wilson-willie-1976')), tt = T.h(pid, 1988);
  hand += check('Major league totals', { G: tt.G, AB: tt.AB, R: tt.R, H: tt.H, '2B': tt['2B'], '3B': tt['3B'], HR: tt.HR, RBI: tt.RBI, SB: tt.SB, SLG: f3((tt.H + tt['2B'] + 2 * tt['3B'] + 3 * tt.HR) / tt.AB), BB: tt.BB, SO: tt.SO, AVG: f3(tt.H / tt.AB) },
    { G: 1560, AB: 6109, R: 953, H: 1782, '2B': 211, '3B': 123, HR: 35, RBI: 424, SB: 564, SLG: '.384', BB: 303, SO: 855, AVG: '.292' });
  hand += check('1980 leaders (italics)', { lead: (A[pid].lb || {})['1980 AL'] }, { lead: 'AB R H 3B* SB' });
}
{ // Mike Schmidt, through 1976 (a 1977 Topps)
  console.log(' Mike Schmidt, 1977 Topps'); const tt = T.h('schmidt-mike-1972', 1976);
  hand += check('Major league totals', { G: tt.G, AB: tt.AB, R: tt.R, H: tt.H, '2B': tt['2B'], '3B': tt['3B'], HR: tt.HR, RBI: tt.RBI, AVG: f3(tt.H / tt.AB) },
    { G: 625, AB: 2115, R: 358, H: 532, '2B': 104, '3B': 14, HR: 131, RBI: 373, AVG: '.252' });
}
{ // Kevin Millwood, through 2003 (a 2004 Topps)
  console.log(' Kevin Millwood, 2004 Topps'); const t = T.p('millwood-kevin-1997', 2003), r99 = rowsOf('millwood-kevin-1997', 'p', 1999).filter(r => r.y === 1999)[0];
  hand += check('Major league totals', { G: t.G, IP: ip(t.IPO), W: t.W, L: t.L, ERA: (t.ER * 27 / t.IPO).toFixed(2), WHIP: ((t.H + t.BB) * 3 / t.IPO).toFixed(2) }, { G: 203, IP: '1226.1', W: 89, L: 58, ERA: '3.78', WHIP: '1.22' });
  hand += check('1999 ERA', { ERA: (r99.ER * 27 / r99.IPO).toFixed(2) }, { ERA: '2.68' });
}
{ // Tim Flannery, through 1988 (a 1989 Score)
  console.log(' Tim Flannery, 1989 Score'); const tt = T.h('flannery-tim-1979', 1988);
  hand += check('Major league totals', { AVG: f3(tt.H / tt.AB), G: tt.G, AB: tt.AB, R: tt.R, H: tt.H, '2B': tt['2B'], '3B': tt['3B'], HR: tt.HR, RBI: tt.RBI, SB: tt.SB },
    { AVG: '.257', G: 899, AB: 2343, R: 246, H: 601, '2B': 72, '3B': 25, HR: 9, RBI: 201, SB: 20 });
}
{ // Sandy Koufax, 1959 and life (a 1960 Topps)
  console.log(' Sandy Koufax, 1960 Topps'); const R = rowsOf('koufax-sandy-1955', 'p', 1959), y = R.filter(r => r.y === 1959)[0], t = sum(R, PK);
  if (!Q) { console.log('    ' + pline(y)); console.log('    ' + pline(Object.assign({}, t, { y: 'Life' }))); }
  hand += check('1959', { G: y.G, IP: ip(y.IPO), W: y.W, L: y.L, PCT: f3(y.W / (y.W + y.L)), H: y.H, R: y.R, ER: y.ER, SO: y.SO, BB: y.BB, ERA: (y.ER * 27 / y.IPO).toFixed(2) },
    { G: 35, IP: 153, W: 8, L: 6, PCT: '.571', H: 136, R: 74, ER: 69, SO: 173, BB: 92, ERA: '4.06' });
  const w = Math.round(y.IPO / 3), wl = R.reduce((t, r) => t + Math.round(r.IPO / 3), 0);
  hand += check('1959 as the set printed it (whole innings)', { IP: w, ERA: (y.ER * 9 / w).toFixed(2) }, { IP: 153, ERA: '4.06' });
  hand += check('Life as the set printed it (whole innings, season by season)', { IP: wl }, { IP: 517 });
  hand += check('Life', { G: t.G, IP: ip(t.IPO), W: t.W, L: t.L, ERA: (t.ER * 27 / t.IPO).toFixed(2) }, { G: 137, IP: 517, W: 36, L: 40, ERA: '4.16' });   // W and L as Tim read them, marked "(check)"; the record is 28-27
}
{ // Ken Griffey Jr., through 1990 (a 1991 Fleer)
  console.log(' Ken Griffey Jr., 1991 Fleer'); const pid = 'griffey-ken-1989', R = rowsOf(pid, 'h', 1990), y = R.filter(r => r.y === 1990)[0];
  if (!Q) R.forEach(r => console.log('    ' + bline(r)));
  hand += check('1990 Mariners', { team: E.nick(y.t), AVG: f3(y.H / y.AB), HR: y.HR }, { team: 'Mariners', AVG: '.300', HR: 22 });
  hand += check('Name', { name: E.name(E.byId(pid)), suffix: A[pid].x }, { name: 'Ken Griffey Jr.', suffix: 'Jr.' });
}
{ // the draft and how he came to the club, as the 1984 and 1989 Topps backs print them (cardface.js draftOf, acqOf)
  console.log(' Drafted and acquired');
  const aqAt = (pid, y, t) => { const q = A[pid].aq || {}, ks = Object.keys(q).filter(k => +k.slice(0, 4) <= y && k.slice(5) === t).sort(), v = ks.length ? q[ks[ks.length - 1]] : null; return v && v.length ? v : null; };
  const nk = { KCA: 'ROYALS', BOS: 'RED SOX' }, ph = { S: ' (SPEC.)', A: ' (SPEC.)', L: ' (LEGION)' }, mo = ['', 'JAN.', '', '', '', '', 'JUNE', '', 'AUG.'];
  const sg = d => (d || []).filter(x => x[7] === 1).pop();
  const acq = q => !q ? '' : q[0] === 'draft' ? 'VIA DRAFT' : q[0] === 'trade' ? 'TRADE, ' + (+q[1].slice(5, 7)) + '-' + (+q[1].slice(8, 10)) + '-' + q[1].slice(2, 4) : q[0].toUpperCase();
  const bd = sg(A['bird-doug-1973'].dr), wid = Object.keys(A).find(k => k.startsWith('wilson-willie-1976'));
  hand += check('Bird 1984 Topps', { DRAFTED: bd ? (nk[bd[4]] || bd[4]) + ' #' + bd[2] + (ph[bd[6]] || '') + '-' + mo[bd[1]] + ", '" + String(bd[0]).slice(2) : '', ACQ: acq(aqAt('bird-doug-1973', 1983, 'BOS')), drafts: (A['bird-doug-1973'].dr || []).length },
    { DRAFTED: "ROYALS #3 (SPEC.)-JUNE, '69", ACQ: 'TRADE, 12-10-82', drafts: 3 });
  hand += check('Wilson 1989 Topps', { ACQ: acq(aqAt(wid, 1988, 'KCA')) }, { ACQ: 'VIA DRAFT' });
  const kh = ((A['koufax-sandy-1955'].hl || {})['1959'] || []).map(t => (/(\d+-\d+)-\d\d( \(\w+ game\))?$/.exec(t) || [])[1]).sort().join(' ');
  hand += check('Koufax 1960 Topps, the dates of SEASON\'S HIGHLIGHTS', { dates: kh }, { dates: '6-22 6-27 8-24 8-31 9-6' });
}
{ // card numbers against the cards themselves
  console.log(' Card numbers');
  hand += check('Bird 1984 Topps, Koufax 1960 Topps, Schmidt 1977 Topps', { bird: (A['bird-doug-1973'].no || {})['topps:1984'], koufax: (A['koufax-sandy-1955'].no || {})['topps:1960'], schmidt: (A['schmidt-mike-1972'].no || {})['topps:1977'] },
    { bird: 82, koufax: 343, schmidt: 140 });
}
// 4. the team splits (Bowman 1989-1991) added up against the season's lines: Retrosheet's box scores against the record
console.log('4. Team splits against the season');
{
  const SB = { AB: 1, H: 2, R: 3, RBI: 4, BB: 5, SO: 6, '2B': 7, HR: 8, SB: 9, '3B': 10 }, SPK = { IPO: 1, H: 2, ER: 3, BB: 4, SO: 5, GS: 6, W: 7, L: 8, CG: 9, SV: 10, SHO: 11 };
  let n = 0, diff = 0, cells = 0, cdiff = 0;
  for (const pid in A) for (const y in A[pid].sp || {}) for (const [role, M, K] of [['b', SB, BK], ['p', SPK, PK]]) {
    const S = A[pid].sp[y][role]; if (!S) continue;
    const season = sum(rowsOf(pid, role === 'p' ? 'p' : 'h', +y).filter(r => r.y === +y), K); n++; let d = 0;
    for (const k in M) { const v = Object.values(S).reduce((t, a) => t + (a[M[k]] || 0), 0); cells++; if (v !== season[k]) { cdiff++; d++; if (diff < 6 && !Q) console.log('    ' + pid + ' ' + y + ' ' + role + ' ' + k + ': splits ' + v + ', season ' + season[k]); } }
    if (d) diff++;
  }
  console.log('  ' + n + ' player-seasons split, ' + diff + ' with a number the box scores and the record count differently (' + cdiff + ' of ' + cells + ' numbers)');
}
// 5. coverage of what the backs print
console.log('5. Coverage over the cards the game deals');
{
  const vm = require('vm'), WP = path.join(ROOT, 'games/waxpack');
  globalThis.window = globalThis;
  for (const f of ['licensed.js', 'designs.js', 'designs/topps-1951-1969.js', 'designs/topps-1970-1989.js', 'designs/topps-1990-2025.js', 'backdesigns.js'])
    vm.runInThisContext(fs.readFileSync(path.join(WP, f), 'utf8'), { filename: f });
  const WD = globalThis.WaxDesigns, WB = globalThis.WaxBacks, PR = {};   // maker:year -> the fields its back prints
  for (const k of Object.keys(WD.D)) {
    const [mk, y] = k.split(':'), sp = WB.spec({ mk, year: +y }); if (!sp) continue;
    const f = new Set(), walk = b => (b || []).forEach(x => { if (!Array.isArray(x)) return; const st = x[5] || {};
      if (x[0] === 'bio') (st.L || []).forEach(l => l.forEach(q => f.add(q[1])));
      else if (x[0] === 'hl') f.add('hl'); else if (x[0] === 'spl') f.add('sp'); else if (x[0] === 'num') f.add('no');
      else if (x[0] === 'tx' && /\{NO\}/.test(st.t || '')) f.add('no'); });
    walk(sp.s.B); walk(sp.s.head); walk(sp.s.foot); PR[k] = f;
  }
  const yrs = fl => new Set(Object.keys(PR).filter(k => PR[k].has(fl)).map(k => +k.split(':')[1]));
  const Y = { ACQ: yrs('ACQ'), DRAFT: yrs('DRAFT'), hl: yrs('hl'), sp: yrs('sp'), HT: yrs('HT'), BORN: new Set([...yrs('BORN'), ...yrs('BDATE')]) };
  const aqAt = (a, y, t) => { const q = a.aq || {}, ks = Object.keys(q).filter(k => +k.slice(0, 4) <= y && k.slice(5) === t).sort(), v = ks.length ? q[ks[ks.length - 1]] : null; return v && v.length ? v : null; };
  const signed = (a, y) => { const L = (a.dr || []).filter(d => d[0] <= y), sg = L.filter(x => x[7] === 1 && x[4]); if (sg.length) return 1; const d = L.filter(x => x[7] !== 0).pop(), f = (a.b || a.p || [])[0]; return d && d[4] && (d[0] >= 1987 || (f && f[1] === d[4])) ? 1 : 0; };
  const abroad = a => a.bp && !/, [A-Z]{2}$/.test(a.bp) && !/P\.R\.|CAN/.test(a.bp);
  const C = {}, hit = (k, ok) => { const c = C[k] = C[k] || [0, 0]; c[1]++; if (ok) c[0]++; };
  const withNo = {}; for (const pid in A) for (const k in A[pid].no || {}) withNo[k] = 1;
  const OFF = {};   // set-year: [cards dealt whose player the read checklist doesn't have, cards dealt] (regulars from 1950)
  for (const pl of E.db().list) {
    if (E.byId(pl.id) !== pl) continue; const a = A[pl.id]; if (!a) continue; const seen = new Set();
    for (const role of ['h', 'p']) for (const s of E.seasons(pl, role)) {
      if (seen.has(s.y)) continue; seen.add(s.y);
      const reg = s.y >= 1950 && (role === 'p' ? s.ipo >= 300 || s.sv >= 15 : s.ab >= 300), Yc = s.y + 1;
      for (const p of reg ? ['all', 'reg'] : ['all']) {
        const H = (k, ok) => hit(k + ' ' + p, ok);
        if (Y.HT.has(Yc)) { H('height', a.ht > 0); H('weight', a.wt > 0); H('bats', a.bt && a.bt[0] !== '?'); H('throws', a.bt && a.bt[1] !== '?'); }
        if (Y.BORN.has(Yc)) { H('born (date)', /^\d{4}-\d\d-\d\d$/.test(a.bd || '')); H('born (place)', !!a.bp); }
        if (Y.ACQ.has(Yc)) H('acquired', !!aqAt(a, s.y, s.t));
        if (Y.DRAFT.has(Yc)) { const dr = signed(a, s.y); H('drafted (the line prints)', dr);
          H('drafted, or how he signed', dr || Object.values(a.aq || {}).some(v => v[0] === 'signed') || abroad(a) || +(a.db || '9').slice(0, 4) < 1965); }
        if (Y.hl.has(Yc)) H('highlights', ((a.hl || {})[s.y] || []).length > 0);
        if (Y.sp.has(Yc)) H('team splits', !!(a.sp || {})[s.y]);
        const mks = WD.makersFor(Yc).filter(m => PR[m + ':' + Yc] && PR[m + ':' + Yc].has('no'));
        if (mks.length) { H('card number (a set of the year)', mks.some(m => (a.no || {})[m + ':' + Yc])); }
        // a set whose checklist was read, and a player it doesn't have: his back prints no number (cardface.js noNo)
        for (const m of mks) if (withNo[m + ':' + Yc]) { const has = !!(a.no || {})[m + ':' + Yc]; H('number left off (not on its checklist)', !has);
          if (p === 'reg') { const o = OFF[m + ':' + Yc] = OFF[m + ':' + Yc] || [0, 0]; o[1]++; if (!has) o[0]++; } }
      }
    }
  }
  for (const k of Object.keys(C).sort()) console.log('  ' + k.padEnd(40) + (100 * C[k][0] / C[k][1]).toFixed(1).padStart(6) + '%  of ' + C[k][1]);
  const offs = Object.keys(OFF).filter(k => OFF[k][0]).sort((x, y) => OFF[y][0] / OFF[y][1] - OFF[x][0] / OFF[x][1]);
  console.log('  sets with a checklist read whose back prints no number for a regular the checklist does not have: ' + offs.length + ' of ' + Object.keys(OFF).length);
  console.log('    most left off: ' + offs.slice(0, 12).map(k => k + ' ' + OFF[k][0] + '/' + OFF[k][1]).join(', '));
  const nos = Object.keys(PR).filter(k => PR[k].has('no'));
  console.log('  maker-years whose back prints a number: ' + nos.length + ', with a checklist read: ' + nos.filter(k => withNo[k]).length);
  // a set with no checklist leaves its number out (backdesigns.js NOCL): the list must be exactly the sets without one
  const none = nos.filter(k => !withNo[k]), NC = WB.NOCL || {};
  console.log('  without a checklist (the back leaves its number out): ' + (none.join(' ') || 'none'));
  for (const k of none) if (!NC[k]) say('no checklist for', k, 'but backdesigns.js NOCL does not list it: its back makes a number up');
  for (const k of Object.keys(NC)) if (withNo[k] || !PR[k] || !PR[k].has('no')) say('backdesigns.js NOCL lists', k, 'but it has a checklist or prints no number');
}
console.log('\n' + (bad ? bad + ' faults in parts 1 and 2' : 'Parts 1 and 2: no faults') + '; ' + hand + ' numbers on the real backs differ (see above)');
process.exit(bad ? 1 : 0);
