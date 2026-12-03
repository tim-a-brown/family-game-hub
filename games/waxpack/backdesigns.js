'use strict';
// Wax Pack's card backs by maker and year (WaxBacks), drawn by cardface.js (backDesign). The makers' permissions are
// designs.js's. What each back prints comes from the man's record only (games/waxpack/backs/, WaxCard.backData): his
// number, his facts, every season he played, the league leads in the set's italics, his dated highlights. A block that
// held trivia, a quiz or a cartoon's joke on the real card holds a true fact from that record instead, drawn in the
// set's own panel. The sources and how sure each design is: designs-notes.txt, "Card backs".
//
// A back is laid out in boxes on a card 100 units wide and 140 tall, or on its side (hz: 1) 140 wide and 100 tall
// and turned a quarter as a front's hz is, so it reads with the card held sideways. A spec:
//   {hz, st: the cardboard's color (the board shows through: finish.js lays its grain over it), ink, font,
//    B: [blocks], ip, yr, tm, tmUp, tot, lead, sure, note}
//   ip: how innings were printed: 'whole' (sets before 1982: 102 for 102.1, the ERA figured from the whole innings, the
//       totals the seasons as printed added up), 'mix' (1982-1991: seasons before 1982 whole, later ones in thirds, the
//       totals in thirds), 'thirds' (1992 on)
//   yr: 4 (1973), 2 (73) or "'" ('73); tm: the club in the record: 'nick' Royals, 'city' Kansas City, 'full', 'ab'
//       (K. C. Royals); tmUp false leaves its case as written (else capitals)
//   tot: the totals' label: 'MAJ. LEA. TOTALS', 'Major League Totals {N} {Yrs}' ({N} seasons, {Yrs} Yr. or Yrs.)
//   lead: how a league leader's number is marked: {it: 1, tie: '◆', c: color, pre: the tie mark before the number}
// Blocks: [kind, x, y, w, h, style]; style: c color, bg background, bd border, f font (roman, cond, narrow, heavy,
//   frank, hand, grot, times, futura, type, script, slab, fell, cinz, pag), z size (cqw), w weight, it, up, ls, lh,
//   al l|c|r|j, rd, sh, cp, rot, o, role 'h' | 'p' (only on a batter's or a pitcher's)
//   box   a shape
//   tx    words: {t: 'COMPLETE MAJOR LEAGUE {ROLE} RECORD'}; {NAME} {GIVEN} {FIRST} {LAST} {L1} {LR} {POS} {PS} {TEAM}
//         {CITY} {FULLTEAM} {ABTEAM} {NO} {YR} {PY} {PY2} {LG} {ROLE} {ROLEm}; wrap: several lines, va t|c|b
//   num   the card's number (sh: ball | bball | box | tab | plain; tag: 'TOPPS' over it)
//   bio   his facts, line by line: L: [[[label, field], ...], ...]; fields HT WT HW BATS THROWS BORN BDATE BPLACE DRAFT
//         ACQ POS TEAM DEBUT; formats htf (colon 6:02, sp, ft), bf (mdy 3-5-50, long, short, slash, year), bp (BORN
//         with the place), st (old Calif. | full | postal), df (hash, hashy, dash), af (with), hl (BATS R), lb (195 lb.),
//         lc label color, sep between label and value
//   tbl   the year-by-year record: b {k: keys, hd: headings, fr: French headings} for a batter, p for a pitcher; keys
//         y club lg G AB R H 2B 3B HR RBI SB CS BB SO AVG SLG OBP OPS TB | W L GS CG SHO SV IP PH (hits allowed) ER ERA
//         WHIP PCT; tot: false for none
//   two   the two-line record of the 1950s: rows ['YEAR', 'LIFE'] (or ['{PY}', 'LIFE']), vt: 1 down the card, blank: 1
//         a third line left empty (1953 Bowman's This Year)
//   hl    his highlights: mode one | star | list | dated (with head: "SEASON'S HIGHLIGHTS"), n
//   blurb the story told from the record; cart a cartoon panel (fig, caption: cap top | bottom | right | left)
//   gw    the GW-RBI line (1980-1988 seasons); lg the team's mark (ring: {c1, c2} in a ring with its city and
//         nickname); mk the maker's mark; ph his photograph; ad the set's own printed words (an advertisement)
(function (root) {
  var D = {}, FAM = {};
  function blk(k) { return function (x, y, w, h, s) { return [k, x, y, w, h, s || {}]; }; }
  var B = blk('box'), N = blk('num'), Tb = blk('tbl'), Tw = blk('two'), Hl = blk('hl'), Bl = blk('blurb'), Ca = blk('cart'), Lg = blk('lg'), Mk = blk('mk'), Ph = blk('ph'), Gw = blk('gw'), Ad = blk('ad');
  function T(t, x, y, w, h, s) { return ['tx', x, y, w, h, Object.assign({ t: t }, s || {})]; }
  function Bio(x, y, w, h, L, s) { return ['bio', x, y, w, h, Object.assign({ L: L }, s || {})]; }
  // words set on end in a strip at (cx, cy): len long, th thick, reading up (or down: dn)
  function V(t, cx, cy, len, th, s) { return T(t, cx - len / 2, cy - th / 2, len, th, Object.assign({ rot: s && s.dn ? 90 : -90, al: 'c' }, s || {})); }
  function def(mk, years, spec) { [].concat(years).forEach(function (y) { D[mk + ':' + y] = spec; }); }
  function range(a, b) { var o = []; for (var y = a; y <= b; y++) o.push(y); return o; }
  function merge(a, b) { return Object.assign({}, a, b); }
  var L4 = { it: 1, tie: '◆' };

  // the record's columns as the sets headed them
  var C = {
    b57: { k: 'y club lg G AB R H 2B 3B HR RBI AVG', hd: 'YEAR TEAM LEA. G AB R H 2B 3B HR RBI AVG.' },
    p57: { k: 'y club lg G IP W L PCT SO BB ERA', hd: 'YEAR TEAM LEA. G IP W L PCT SO BB ERA' },
    b67: { k: 'y club AB H 2B 3B HR RBI AVG', hd: 'YEAR TEAM AB H 2B 3B HR RBI AVG.' },
    p67: { k: 'y club G IP W L PCT SO BB ERA', hd: 'YEAR TEAM G IP W L PCT SO BB ERA' },
    b68: { k: 'y club G AB R H 2B 3B HR RBI AVG', hd: 'YEAR TEAM G AB R H 2B 3B HR RBI AVG.' },
    p72: { k: 'y club lg G IP W L PCT SO BB ERA', hd: 'YEAR TEAM LEA. G IP W L PCT. SO. BB. ERA.' },
    b73: { k: 'y club G AB R H 2B 3B HR RBI AVG', hd: 'YEAR TEAM G AB R H 2B 3B HR RBI AVG.' },
    p73: { k: 'y club G IP W L R SO BB ERA', hd: 'YEAR TEAM G IP W L R SO BB ERA' },
    b74: { k: 'y club AB H 2B 3B HR RBI AVG', hd: 'Year Club AB H 2B 3B HR RBI AVG' },
    p74: { k: 'y club G IP W L R SO BB ERA', hd: 'Year Club G IP W L R SO BB ERA' },
    b75: { k: 'y club G AB R H 2B 3B HR RBI AVG', hd: 'Year Club G AB R H 2B 3B HR RBI AVG.' },
    p75: { k: 'y club G IP W L R ER SO BB ERA', hd: 'Year Club G IP W L R ER SO BB ERA' },
    b81: { k: 'y club G AB R H 2B 3B HR RBI SB SLG BB SO AVG', hd: 'YEAR CLUB G AB R H 2B 3B HR RBI SB SLG BB SO AVG' },
    p81: { k: 'y club G IP W L R ER SO BB GS CG SHO SV ERA', hd: 'YEAR CLUB G IP W L R ER SO BB GS CG SHO SV ERA' },
    b85: { k: 'y club G AB R H 2B 3B HR RBI SB SLG BB SO AVG', hd: 'YR CLUB G AB R H 2B 3B HR RBI SB SLG BB SO AVG' },
    p85: { k: 'y club G IP W L R ER SO BB GS CG SHO SV ERA', hd: 'YR CLUB G IP W L R ER SO BB GS CG SHO SV ERA' },
    b04: { k: 'y club G AB R H 2B 3B HR RBI SB CS BB SO SLG OBP AVG', hd: 'YR CLUB G AB R H 2B 3B HR RBI SB CS BB SO SLG OBP AVG' },
    p04: { k: 'y club G IP W L R ER SO BB GS CG SHO SV WHIP ERA', hd: 'YR CLUB G IP W L R ER SO BB GS CG SHO SV WHIP ERA' },
    b09: { k: 'y club G AB R H 2B 3B HR RBI SB CS BB SO SLG OBP OPS AVG', hd: 'YR CLUB G AB R H 2B 3B HR RBI SB CS BB SO SLG OBP OPS AVG' },
    // the 1950s' two lines (fielding columns left out: the record has no fielding)
    b2: { k: 'G AB R H HR RBI AVG', hd: 'Games At_Bat Runs Hits Home_Runs RBI Bat._Avg.' },
    p2: { k: 'G IP W L PCT PH R ER SO BB ERA', hd: 'Games Inn._Pitched Won Lost Pct. Hits Runs Earned_Runs Strike_Outs Bases_on_Balls E.R.A.' }
  };
  // the facts as each era lined them up
  var BIO = {
    t52: [[['', 'POS'], ['', 'TEAM']], [['Born:', 'BORN']], [['Ht.:', 'HT'], ['Wt.:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']]],
    stack: [[['Height:', 'HT']], [['Weight:', 'WT']], [['Bats:', 'BATS']], [['Throws:', 'THROWS']], [['Born:', 'BDATE']]],
    two: [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS']], [['BORN:', 'BDATE']]],
    t84: [[['HEIGHT:', 'HT'], ['WEIGHT:', 'WT'], ['THROWS:', 'THROWS'], ['BATS:', 'BATS']], [['DRAFTED:', 'DRAFT'], ['ACQ:', 'ACQ']], [['BORN:', 'BORN']]],
    t89: [[['', 'HW'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS'], ['DRFT:', 'DRAFT']], [['ACQ:', 'ACQ'], ['BORN:', 'BORN']]],
    t04: [[['HT:', 'HT'], ['WT:', 'WT'], ['THROWS:', 'THROWS'], ['BATS:', 'BATS']], [['DRAFTED:', 'DRAFT'], ['ACQ:', 'ACQ']], [['BORN:', 'BORN']]]
  };
  var LEGAL = '©T.C.G. PRINTED IN U.S.A.';
  function legalOf(y) { return y < 1975 ? '©T.C.G. PRTD. IN U.S.A.' : y < 1989 ? '© ' + y + ' TOPPS CHEWING GUM, INC. PRTD. IN U.S.A.' : '©' + y + ' THE TOPPS COMPANY, INC. PRTD. IN U.S.A.'; }

  // ── Topps ──────────────────────────────────────────────────────────────────────────────────────────────────
  // 1951 Red Backs and Blue Backs: game cards, the back the color of the set with the game's name and no player text
  def('topps', 1951, { st: '#b3261e', ink: '#fff', sure: 'c', note: 'Red Backs (Blue Backs the same in blue): the back is the game card’s back, no player text',
    B: [B(5, 5, 90, 130, { bd: '.8cqw solid #fff', rd: 3 }), T('TOPPS', 10, 30, 80, 16, { f: 'frank', z: 13, al: 'c' }), T('BASEBALL', 10, 52, 80, 14, { f: 'frank', z: 11, al: 'c' }),
      T('CARD GAME', 10, 70, 80, 9, { f: 'narrow', z: 6, al: 'c', ls: '.2em' }), T('© T.C.G.', 10, 118, 80, 6, { f: 'narrow', z: 4, al: 'c' })] });
  // 1952: the red band across the top with the number on a black baseball, the name and the facts in it; the story,
  // then the record as two lines, PAST YEAR and LIFE-TIME; TOPPS BASEBALL at the foot between stars
  def('topps', 1952, { hz: 1, nmax: 407, st: '#b9ad94', ink: '#1b1b1b', ip: 'whole', sure: 'a',
    B: [B(3, 3, 134, 20, { bg: '#c8352b', mul: 1 }), N(3, 3, 15, 20, { sh: 'bball', f: 'frank', z: 6, c: '#fff', st: '#fff' }),
      T('{GIVEN}', 20, 4, 115, 6, { f: 'narrow', w: 700, z: 4.8, c: '#fff', up: 1, ls: '.12em' }),
      Bio(20, 10.5, 115, 12, BIO.t52, { f: 'narrow', w: 600, z: 3.3, c: '#fff', bf: 'short', bp: 1, st: 'old', htf: 'sp', ps: 'full' }),
      Bl(5, 25, 130, 30, { f: 'roman', z: 3.4, c: '#1b1b1b', lead: '☆', lh: 1.15 }),
      T('MAJOR LEAGUE {ROLE} RECORD', 5, 57, 130, 5, { f: 'narrow', z: 3.4, c: '#c8352b', w: 700, dyn: 1 }), B(5, 62, 130, .5, { bg: '#c8352b' }),
      Tw(5, 63, 130, 22, { rows: ['PAST YEAR', 'LIFE-TIME'], cls: 'ruled', b: C.b2, p: C.p2, f: 'cond', z: 3.8, c: '#1b1b1b' }),
      T('© T. C. G.', 5, 90, 30, 7, { f: 'narrow', z: 3 }), T('☆ TOPPS BASEBALL ☆', 32, 89, 76, 9, { f: 'slab', z: 6.4, c: '#c8352b', al: 'c' }), T('PRTD. IN U.S.A.', 105, 90, 30, 7, { f: 'narrow', z: 3, al: 'r' })] });
  // 1953: upright; the number in a baseball with TOPPS over it, the name and facts on a red band, the story, a narrow
  // record down the card (LAST YEAR and LIFE), and the Dugout Quiz panel beside it (here a true fact)
  def('topps', 1953, { st: '#bcb19a', ink: '#1b1b1b', ip: 'whole', sure: 'b',
    B: [N(3, 3, 22, 22, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 7, c: '#c8352b' }), B(27, 3, 70, 22, { bg: '#c8352b', mul: 1 }),
      T('{GIVEN}', 29, 3.5, 66, 5, { f: 'narrow', w: 700, z: 3.8, c: '#fff', up: 1 }),
      Bio(29, 8.5, 66, 16, [[['', 'POS'], ['', 'TEAM']], [['Born:', 'BORN']], [['Ht.:', 'HT'], ['Wt.:', 'WT']], [['Bats:', 'BATS'], ['Throws:', 'THROWS']]], { f: 'narrow', z: 2.9, c: '#fff', bf: 'short', bp: 1, st: 'old', htf: 'sp' }),
      Bl(4, 28, 92, 30, { f: 'roman', z: 3.6, lh: 1.15 }),
      B(4, 60, 40, 5, { bg: '#1b1b1b' }), T('{ROLE} RECORD', 4, 60, 40, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', dyn: 1 }),
      Tw(4, 65, 40, 64, { vt: 1, rows: ['{PY}', 'LIFE'], b: { k: 'G AB R H 2B 3B HR RBI AVG', hd: 'GAMES AT_BAT RUNS HITS DOUBLES TRIPLES HOMERS RUNS_BAT._IN BAT._AVG.' }, p: { k: 'G IP W L PCT PH R ER SO BB ERA', hd: 'GAMES INN._PITCHED WON LOST PCT. HITS RUNS EARNED_RUNS STRIKE_OUTS BASES_ON_BALLS E.R.A.' }, f: 'cond', z: 3.4 }),
      B(46, 60, 50, 70, { bg: '#fff', bd: '.6cqw solid #c8352b', mul: 1 }), T('DUGOUT QUIZ', 48, 61, 46, 7, { f: 'heavy', z: 4.6, c: '#c8352b', al: 'c' }),
      Ca(48, 69, 46, 59, { cap: 'top', fc: '#1b1b1b', cc: '#1b1b1b' }), T(LEGAL, 4, 132, 92, 5, { f: 'narrow', z: 2.6, al: 'c', legal: 1 })] });
  // 1954: the number on a baseball, the name in red and the club in green; the facts down the left in green, the
  // story beside them; the record on a green band as two lines; a three-panel comic across the foot (a true fact)
  def('topps', 1954, { hz: 1, st: '#bdb6a6', ink: '#1b1b1b', ip: 'whole', sure: 'b', note: 'the comic strip is drawn as one panel with true facts as its captions',
    B: [N(2, 3, 20, 20, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 6, c: '#c8352b' }), T('{GIVEN}', 24, 3, 52, 6, { f: 'narrow', w: 700, z: 4.6, c: '#c8352b', up: 1 }),
      T('{POS}', 74, 3, 18, 6, { f: 'narrow', z: 3.4, it: 1, lo: 1 }), T('{FULLTEAM}', 88, 3, 49, 6, { f: 'narrow', w: 700, z: 3.6, it: 1, c: '#2d7a4a', up: 1, al: 'r' }),
      Bio(3, 23, 30, 13, BIO.stack, { f: 'narrow', z: 2.6, c: '#2d7a4a', bf: 'short', htf: 'sp' }), Bl(35, 10, 102, 25, { f: 'roman', z: 3.2, lh: 1.12 }),
      B(3, 37, 134, 20, { bg: '#2d7a4a', mul: 1 }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 37, 134, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', ls: '.14em', dyn: 1 }),
      Tw(4, 42, 132, 15, { rows: ['Year', 'Life'], b: C.b2, p: C.p2, f: 'cond', z: 3.2, c: '#fff' }),
      B(3, 60, 134, 37, { bg: '#f3e6cf', bd: '.5cqw solid #1b1b1b' }), T('INSIDE BASEBALL', 5, 61, 40, 5, { f: 'heavy', z: 3.2, c: '#c8352b' }),
      Ca(5, 66, 130, 30, { cap: 'right', cbg: '#fff', fc: '#c8352b' }), V('© T.C.G. PRINTED IN U.S.A.', 138, 60, 60, 3, { f: 'narrow', z: 2.2, legal: 1 })] });
  // 1955: the name on an orange band, the number on a baseball, the facts stacked at the left in orange and black,
  // the story in a narrow column, the Daffy-Nitions cartoon at the upper right (a true fact), the record on green
  def('topps', 1955, { hz: 1, st: '#bdb6a6', ink: '#1b1b1b', ip: 'whole', sure: 'a',
    B: [B(3, 2, 66, 7, { bg: '#e2502b', mul: 1 }), T('{GIVEN}', 4, 2, 64, 7, { f: 'narrow', w: 700, z: 4.2, c: '#fff', up: 1 }),
      T('{POS}', 22, 9, 18, 4, { f: 'narrow', z: 2.8, it: 1, lo: 1 }), T('{FULLTEAM}', 38, 9, 31, 4, { f: 'narrow', z: 2.8, it: 1, al: 'r' }), N(3, 10, 16, 16, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 5, c: '#c8352b' }),
      Bio(3, 30, 18, 38, BIO.stack, { f: 'narrow', z: 2.6, lc: '#e2502b', bf: 'short', htf: 'sp', cls: 'stack' }), Bl(22, 14, 45, 50, { f: 'roman', z: 3, lh: 1.12 }),
      B(70, 2, 67, 66, { bg: '#c9dcc4', mul: 1 }), T('DAFFY-NITIONS', 71, 3, 65, 6, { f: 'heavy', z: 3.6, c: '#c8352b', al: 'c' }), Ca(71, 9, 65, 58, { cap: 'bottom', fc: '#1b1b1b' }),
      T('©T.C.G. printed in U.S.A.', 22, 65, 47, 4, { f: 'narrow', z: 2.2, legal: 1 }),
      B(3, 71, 134, 26, { bg: '#3d9a57', mul: 1 }), T('MAJOR LEAGUE {ROLE} RECORD', 4, 71, 130, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', dyn: 1 }),
      Tw(4, 77, 132, 19, { rows: ['Year', 'Life'], b: C.b2, p: C.p2, f: 'cond', z: 3.2, c: '#fff' })] });
  // 1956: a comic strip in three boxes fills the middle (the man's true facts as its captions); the record at the foot
  def('topps', 1956, { hz: 1, st: '#bdb6a6', ink: '#1b1b1b', ip: 'whole', sure: 'b', note: 'the comic strip is drawn as one panel with true facts as its captions',
    B: [N(2, 2, 14, 14, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 4.6, c: '#c8352b' }), T('{GIVEN}', 17, 2, 52, 6, { f: 'narrow', w: 700, z: 4.4, c: '#c8352b', up: 1 }),
      T('{POS}', 70, 2, 18, 6, { f: 'narrow', z: 3.4, it: 1, c: '#c8352b', lo: 1 }), T('{FULLTEAM}', 88, 2, 48, 6, { f: 'narrow', z: 3.4, it: 1, c: '#c8352b', up: 1, al: 'r' }),
      Bio(17, 9, 120, 9, [[['Height:', 'HT'], ['Weight:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']], [['Born:', 'BDATE']]], { f: 'narrow', z: 2.7, bf: 'long', htf: 'sp' }),
      B(3, 19, 134, 50, { bg: '#f4e9d2', bd: '.5cqw solid #1b1b1b' }), Ca(4, 20, 44, 48, { cap: 'bottom', fc: '#c8352b' }), Bl(50, 21, 85, 46, { f: 'hand', z: 3.6, up: 1, lh: 1.05, n: 3 }),
      B(3, 73, 134, 24, { bg: '#c8352b', mul: 1 }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 73, 134, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', ls: '.14em', dyn: 1 }),
      Tw(4, 78, 132, 18, { rows: ['Year', 'Life'], b: C.b2, p: C.p2, f: 'cond', z: 3.2, c: '#fff' }), V(LEGAL, 135.5, 45, 50, 3, { f: 'narrow', z: 2.2, legal: 1 })] });
  // 1957: the first year-by-year record: the number on a baseball, the name and facts on a red band, the story and a
  // cartoon, the record under a red band headed COMPLETE MAJOR LEAGUE BATTING RECORD
  var T57 = { hz: 1, st: '#bdb6a6', ink: '#1b1b1b', ip: 'whole', yr: 4, tm: 'city', tmUp: false, tot: 'Major League Totals {N} {Yrs}', sure: 'a' };
  def('topps', 1957, merge(T57, {
    B: [B(2, 2, 135, 18, { bg: '#c8352b', mul: 1 }), N(2, 2, 16, 16, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 5, c: '#1b1b1b' }),
      T('{FMI}', 19, 3, 40, 6, { f: 'narrow', w: 700, z: 4.6, c: '#fff', up: 1, ls: '.08em' }), T('{POS}', 60, 3, 18, 6, { f: 'narrow', z: 3.6, c: '#fff', it: 1, lo: 1 }), T('{FULLTEAM}', 78, 3, 58, 6, { f: 'narrow', w: 700, z: 3.6, c: '#fff', up: 1, al: 'r' }),
      Bio(19, 9.5, 117, 10, [[['Ht:', 'HT'], ['Wt:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']], [['Born:', 'BORN']]], { f: 'narrow', z: 2.8, c: '#fff', bf: 'long', bp: 1, st: 'full', htf: 'sp' }),
      Bl(3, 21, 82, 36, { f: 'roman', z: 3.2, lh: 1.14 }), Ca(87, 21, 46, 37, { cap: 'top', fc: '#c8352b' }),
      B(3, 59, 131, 5, { bg: '#c8352b', mul: 1 }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 3, 59, 131, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', ls: '.14em', dyn: 1 }),
      Tb(3, 64.5, 131, 33, { b: C.b57, p: C.p57, f: 'cond', z: 3.2 }), V('© T. C. G. PRINTED IN U.S.A.', 136, 62, 65, 3, { f: 'narrow', z: 2.2, legal: 1 })] }));
  // 1958: a pink dot tint over the board, the name in red cartoon lettering, the story at the top, two cartoons with
  // the facts beside them, the record as two lines on black
  def('topps', 1958, { hz: 1, st: '#d7b8b0', ink: '#1b1b1b', ip: 'whole', sure: 'a', tex: 'dots',
    B: [T('{NAME}', 3, 3, 34, 8, { f: 'hand', z: 5.6, c: '#c8352b', up: 1 }), N(38, 6, 10, 10, { sh: 'ball', f: 'frank', z: 3.6, c: '#1b1b1b' }), Bl(49, 3, 88, 24, { f: 'roman', z: 3.1, lh: 1.12 }),
      Ca(3, 28, 46, 47, { cap: 'bottom', fc: '#c8352b' }), Ca(51, 28, 46, 47, { cap: 'top', fc: '#1b1b1b' }),
      Bio(99, 30, 38, 44, BIO.stack, { f: 'narrow', z: 3, lc: '#c8352b', bf: 'short', htf: 'sp', cls: 'stack' }),
      B(3, 77, 134, 5, { bg: '#1b1b1b' }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 77, 134, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', ls: '.14em', dyn: 1 }),
      Tw(3, 82, 134, 15, { rows: ['YEAR', 'LIFE'], b: C.b2, p: C.p2, f: 'cond', z: 3.2 }), V('©T.C.G. PRTD. IN U.S.A.', 137, 40, 60, 3, { f: 'narrow', z: 2.2, legal: 1 })] });
  // 1959: cream board, the number large on a green square, the name and facts on red, a cartoon, the record on cream
  def('topps', 1959, merge(T57, { st: '#e6dcc6',
    B: [B(3, 3, 14, 18, { bg: '#2f9a4b', mul: 1 }), T('{NO}', 3, 3, 14, 18, { f: 'frank', z: 8, c: '#fff', al: 'c' }),
      B(18, 3, 36, 18, { bg: '#c8352b', mul: 1 }), T('{NAME}', 19, 3.5, 34, 6, { f: 'narrow', w: 700, z: 3.8, c: '#fff', up: 1, ls: '.08em' }),
      Bio(19, 9.5, 34, 11, [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS']], [['THROWS:', 'THROWS'], ['BORN:', 'BDATE']]], { f: 'narrow', z: 2.5, c: '#fff', bf: 'slash', htf: 'sp', hl: 1 }),
      Ca(56, 3, 80, 30, { cap: 'right', fc: '#2f9a4b' }), Bl(3, 24, 72, 22, { f: 'roman', z: 3, lh: 1.12 }),
      B(3, 47, 128, 5, { bg: '#c8352b', mul: 1 }), B(3, 51.5, 128, .6, { bg: '#2f9a4b' }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 3, 47, 128, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', dyn: 1 }),
      Tb(3, 53, 128, 44, { b: C.b57, p: C.p57, f: 'cond', z: 3.2 }), V(LEGAL, 134, 50, 80, 3, { f: 'narrow', z: 2.2, legal: 1 })] }));
  // 1960: the yellow band across the top with the number on a black baseball; the record as two lines on yellow
  // cells, YEAR and LIFE; SEASON'S HIGHLIGHTS dated item by item; a cartoon with its caption plate at the right
  def('topps', 1960, { hz: 1, st: '#bdb6a5', ink: '#1b1b1b', ip: 'whole', sure: 'a',
    B: [B(2, 4, 136, 16, { bg: '#e9b13b', mul: 1 }), N(3, 4.5, 15, 15, { sh: 'bball', f: 'frank', z: 5, c: '#fff', st: '#fff' }),
      T('{NAME}', 22, 4.5, 56, 7, { f: 'heavy', z: 5.4, up: 1, ls: '.04em' }), T('{ABTEAM} — {POS}', 70, 4.5, 66, 7, { f: 'narrow', w: 700, z: 4.6, al: 'r' }),
      Bio(22, 11.5, 114, 8, [[['HEIGHT:', 'HT'], ['WEIGHT:', 'WT'], ['THROWS:', 'THROWS'], ['BATS:', 'BATS']], [['BORN:', 'BDATE']]], { f: 'narrow', w: 600, z: 3, up: 1, bf: 'long', htf: 'colon', hl: 1, cls: 'sp' }),
      B(4, 21.5, 131, 4.5, { bg: '#1b1b1b' }), T('MAJOR LEAGUE {ROLE} RECORD', 4, 21.5, 131, 4.5, { f: 'narrow', w: 700, z: 3, c: '#e9b13b', al: 'c', ls: '.3em', dyn: 1 }),
      B(4, 26, 131, 17, { bg: '#e9b13b', mul: 1 }), Tw(4, 26, 131, 17, { rows: ['YEAR', 'LIFE'], cls: 'ruled ruledk', z: 4.4, b: { k: 'G AB R H 2B 3B HR RBI AVG', hd: 'Games At_Bat Runs Hits 2B 3B HR RBI Avg.' }, p: { k: 'G IP W L PCT PH R ER SO BB ERA', hd: 'Games IP Won Lost Pct Hits Runs ER SO Walks ERA' }, f: 'cond', z: 3.6 }),
      Hl(3, 45, 73, 51, { mode: 'dated', head: 'SEASON’S HIGHLIGHTS', mup: 1, bul: '#e08a1e', f: 'narrow', z: 4.2, alt: 'story', n: 6 }), B(77.5, 45, .6, 51, { bg: '#1b1b1b' }),
      Ca(79, 44, 52, 38, { fc: '#e08a1e', cap: 'none' }), B(80, 83, 51, 14, { bg: '#e9b13b', mul: 1 }), ['cart', 80, 83, 51, 14, { capOnly: 1 }],
      V('PRTD. IN U.S.A.   ©T.C.G.', 137, 62, 65, 3, { f: 'narrow', z: 2.2, legal: 1 })] });
  // 1961: the name and facts on a black band, the record the whole middle of the card on yellow-green, two cartoons
  // along the foot
  def('topps', 1961, merge(T57, {
    B: [B(2, 2, 136, 16, { bg: '#1b1b1b' }), N(3, 2, 16, 15, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 5, c: '#1b1b1b' }),
      T('{NAME}', 20, 3, 54, 7, { f: 'heavy', z: 5, c: '#fff', up: 1 }), T('{ABTEAM}, {POS}', 74, 3.5, 63, 6, { f: 'times', z: 3.6, it: 1, c: '#fff', al: 'r', ps: 'low' }),
      Bio(20, 10.5, 117, 7, BIO.two, { f: 'narrow', z: 2.6, c: '#fff', up: 1, bf: 'long', htf: 'sp' }),
      B(3, 19, 134, 58, { bg: '#c9d14a', mul: 1 }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 3, 19, 134, 4, { f: 'narrow', w: 700, z: 2.8, al: 'c', dyn: 1 }),
      Tb(4, 23, 132, 53, { b: C.b57, p: C.p57, f: 'cond', z: 3.4 }),
      Ca(3, 79, 66, 19, { cap: 'right' }), Ca(71, 79, 63, 19, { cap: 'left', alt: 1 }), V(LEGAL, 136, 57, 35, 3, { f: 'narrow', z: 2.2, legal: 1 })] }));
  // 1962: the name in orange-red, the facts and story at the left, a sketch at the right with its headline, the record
  // as two lines on orange cells
  def('topps', 1962, { hz: 1, st: '#bdb6a6', ink: '#1b1b1b', ip: 'whole', sure: 'a',
    B: [N(3, 3, 15, 15, { sh: 'bball', tag: 'TOPPS', f: 'frank', z: 5, c: '#fff', st: '#fff' }), T('{NAME}', 20, 4, 44, 6, { f: 'heavy', z: 4.8, c: '#d9662b', up: 1 }),
      T('{POS}  {ABTEAM}', 20, 10, 44, 4, { f: 'times', z: 3, it: 1, c: '#d9662b', ps: 'low' }),
      Bio(3, 19, 62, 8, [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS']], [['THROWS:', 'THROWS'], ['BORN:', 'BDATE']]], { f: 'narrow', z: 2.6, up: 1, bf: 'long', htf: 'sp' }),
      Bl(3, 28, 62, 32, { f: 'roman', z: 3.1, lh: 1.12, al: 'l' }), B(66, 3, 71, 48, { bd: '.6cqw solid #1b1b1b' }), Ca(67, 4, 69, 46, { fc: '#d9662b', cap: 'none' }),
      ['cart', 66, 52, 71, 12, { capOnly: 1, cc: '#1b1b1b' }], T(LEGAL, 3, 62, 60, 3, { f: 'narrow', z: 2.2, legal: 1 }),
      B(3, 67, 134, 5, { bg: '#1b1b1b' }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 67, 134, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', ls: '.2em', dyn: 1 }),
      B(3, 72, 134, 25, { bg: '#e7a26a', mul: 1 }), Tw(3, 72, 134, 25, { rows: ['YEAR', 'LIFE'], cls: 'ruled', b: { k: 'G AB R H 2B 3B HR RBI AVG', hd: 'Games At_Bat Runs Hits 2B 3B HR RBI Avg' }, p: { k: 'G IP W L PCT PH R ER SO BB ERA', hd: 'Games IP Won Lost Pct Hits Runs ER SO Walks ERA' }, f: 'cond', z: 3.8 })] });
  // 1963: the name and facts on a yellow block with the story, a cartoon beside it, the record on yellow
  def('topps', 1963, merge(T57, {
    B: [B(2, 2, 61, 39, { bg: '#e3ad31', mul: 1 }), N(3, 3, 14, 13, { sh: 'box', tag: 'TOPPS', bg: '#1b1b1b', f: 'frank', z: 4.6, c: '#fff' }),
      T('{NAME}', 18, 3, 44, 6, { f: 'heavy', z: 4.6, up: 1 }), T('{PS}   {FULLTEAM}', 18, 9, 44, 4, { f: 'times', z: 2.8, it: 1 }),
      Bio(3, 16, 58, 9, [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS']], [['THROWS:', 'THROWS'], ['BORN:', 'BDATE']]], { f: 'narrow', z: 2.5, up: 1, bf: 'slash', htf: 'sp' }),
      Bl(3, 25, 58, 15, { f: 'roman', z: 2.8, lh: 1.1 }), Ca(64, 2, 74, 38, { cap: 'right', fc: '#1b1b1b' }),
      T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 3, 42, 134, 5, { f: 'narrow', w: 700, z: 3.2, al: 'c', dyn: 1 }),
      B(3, 48, 134, 48, { bg: '#e3ad31', mul: 1 }), Tb(4, 48.5, 132, 47, { b: C.b57, p: C.p57, f: 'cond', z: 3.4 }), T(LEGAL, 60, 96.5, 75, 3, { f: 'narrow', z: 2.2, al: 'r', legal: 1 })] }));
  // 1964: printed red-orange nearly edge to edge, the story and record on a pink panel, the rub-off quiz at the foot
  // (its white box left blank, as an unscratched card's is; the question is the man's true fact)
  def('topps', 1964, merge(T57, { st: '#c8bfae',
    B: [B(1.5, 1.5, 137, 97, { bg: '#e2463a', rd: 1.5, mul: 1 }), N(3, 3, 14, 13, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 4.6, c: '#c8352b' }),
      T('{NAME}', 19, 4, 60, 7, { f: 'heavy', z: 5.2, c: '#fff', up: 1 }), T('{FULLTEAM}, {POS}', 78, 5, 59, 5, { f: 'narrow', z: 3.2, c: '#fff', al: 'r', ps: 'ord' }),
      Bio(19, 12, 118, 7, BIO.two, { f: 'narrow', z: 2.6, c: '#fff', up: 1, bf: 'long', htf: 'sp' }),
      B(3, 21, 134, 51, { bg: '#f6d7cf', mul: 1 }), Bl(4, 22, 132, 18, { f: 'roman', z: 3, lh: 1.12 }),
      T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 4, 40.5, 132, 4, { f: 'narrow', w: 700, z: 2.8, al: 'c', dyn: 1 }), Tb(4, 45, 132, 26, { b: C.b57, p: C.p57, f: 'cond', z: 3.2 }),
      ['cart', 3, 74, 37, 15, { capOnly: 1, cc: '#fff' }], B(40, 74, 97, 15, { bg: '#fbf8ef', rd: 2 }),
      T('RUB EDGE OF NICKEL OR DIME OVER BLANK BOX FOR MAGIC ANSWER', 3, 90, 50, 7, { f: 'narrow', z: 1.9, c: '#fff', wrap: 1 }), T(LEGAL, 80, 90.5, 56, 3, { f: 'narrow', z: 2.2, al: 'r', c: '#fff', legal: 1 })] }));
  // 1965: turquoise, the name in hand lettering with a cartoon's fact under it, the facts, story and record on a white
  // rounded panel
  def('topps', 1965, merge(T57, { st: '#c2bfb4',
    B: [B(1.5, 1.5, 137, 97, { bg: '#3aa0b5', rd: 1.5, mul: 1 }), N(2, 2, 13, 13, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 4.2, c: '#1b1b1b' }),
      T('{NAME}', 17, 2, 76, 7, { f: 'hand', z: 5.6, up: 1 }), ['cart', 17, 9, 74, 16, { capOnly: 1, cc: '#1b1b1b' }], Ca(95, 2, 42, 25, { cap: 'none', fc: '#1b1b1b' }),
      B(4, 28, 132, 67, { bg: '#fbf8ef', rd: 3 }), Bio(8, 29, 124, 6, BIO.two, { f: 'narrow', z: 2.5, up: 1, bf: 'long', htf: 'sp', cls: 'c' }),
      Bl(8, 35, 124, 5, { f: 'roman', z: 2.8, n: 1 }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 8, 40, 124, 4, { f: 'narrow', w: 700, z: 2.8, al: 'c', dyn: 1 }),
      Tb(8, 44, 124, 50, { b: C.b57, p: C.p57, f: 'cond', z: 3.4 }), T(LEGAL, 80, 95.5, 52, 3, { f: 'narrow', z: 2.2, al: 'r', legal: 1 })] }));
  // 1966: a black upper half with the name in a white box and a cartoon, a salmon panel below with the story and record
  def('topps', 1966, merge(T57, { st: '#d8d3c8',
    B: [B(1.5, 1.5, 137, 26, { bg: '#1b1b1b' }), N(2, 3, 14, 13, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 4.2, c: '#1b1b1b' }), B(16, 3, 48, 13, { bg: '#fbf8ef', rd: 2 }),
      T('{FIRST}', 16, 3.2, 48, 4, { f: 'heavy', z: 3, c: '#e0452b', up: 1, al: 'c' }), T('{LAST}', 16, 7, 48, 7, { f: 'heavy', z: 5.4, c: '#e0452b', up: 1, al: 'c' }),
      T('{ABTEAM}   {POS}', 16, 13.5, 48, 3.5, { f: 'narrow', z: 2.4, c: '#fff', up: 1, al: 'c' }),
      Bio(3, 17.5, 61, 9.5, [[['Ht:', 'HT'], ['Wt:', 'WT'], ['Throws:', 'THROWS']], [['Bats:', 'BATS'], ['Born:', 'BDATE']]], { f: 'narrow', z: 2.5, c: '#fff', bf: 'short', htf: 'sp' }),
      Ca(65, 2, 72, 25, { cap: 'right', fc: '#fff', cc: '#fff' }),
      B(2, 28, 136, 68, { bg: '#f2a093', mul: 1 }), Bl(3, 29, 134, 9, { f: 'roman', z: 2.9, n: 2 }),
      T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 3, 38, 134, 4, { f: 'narrow', w: 700, z: 2.8, al: 'c', dyn: 1 }), Tb(3, 42, 134, 50, { b: C.b57, p: C.p57, f: 'cond', z: 3.4 }),
      T(LEGAL, 70, 93, 65, 3, { f: 'narrow', z: 2.2, al: 'r', legal: 1 })] }));
  // 1967: upright on light green: two boxed cartoons, the story, a record of AB H 2B 3B HR RBI AVG (no G or R)
  def('topps', 1967, merge(T57, { hz: 0, st: '#c2bba9', tot: 'Maj. Totals {N} {Yrs}',
    B: [B(1.5, 1.5, 97, 137, { bg: '#b9d48a', rd: 1.5, mul: 1 }), N(3, 3, 18, 15, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 5, c: '#1b1b1b' }),
      T('{NAME}', 22, 3, 75, 7, { f: 'heavy', z: 5, up: 1 }), T('{POS}   {FULLTEAM}', 22, 10, 75, 4, { f: 'narrow', z: 3, up: 1, ps: 'full' }),
      Bio(22, 14, 75, 6, BIO.two, { f: 'narrow', z: 2.4, bf: 'long', htf: 'sp' }),
      B(3, 21, 46, 25, { bg: '#fbf8ef' }), Ca(3, 21, 46, 25, { cap: 'right' }), B(51, 21, 46, 25, { bg: '#fbf8ef' }), Ca(51, 21, 46, 25, { cap: 'left', alt: 1 }),
      Bl(3, 47, 94, 11, { f: 'roman', z: 2.9, n: 2 }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 3, 59, 94, 4, { f: 'narrow', w: 700, z: 2.8, al: 'c', dyn: 1 }),
      Tb(3, 63, 94, 70, { b: C.b67, p: C.p67, f: 'cond', z: 3.6 }), T(LEGAL, 40, 134, 57, 3, { f: 'narrow', z: 2.2, al: 'r', legal: 1 })] }));
  // 1968: upright on orange-yellow, one sentence, the record, a quiz cartoon in a white box at the foot
  def('topps', 1968, merge(T57, { hz: 0, st: '#c2bba9', tot: 'Maj. Totals {N} {Yrs}',
    B: [B(1.5, 1.5, 97, 137, { bg: '#f0b33a', rd: 1.5, mul: 1 }), N(3, 3, 16, 14, { sh: 'ball', tag: 'TOPPS', f: 'frank', z: 5, c: '#1b1b1b' }),
      T('{NAME}', 20, 3, 77, 7, { f: 'heavy', z: 5, up: 1 }), T('{POS}   {FULLTEAM}', 20, 10, 77, 4, { f: 'narrow', z: 3, up: 1, ps: 'ord' }),
      Bio(20, 14, 77, 6, BIO.two, { f: 'narrow', z: 2.4, bf: 'long', htf: 'sp' }), Bl(3, 21, 94, 6, { f: 'roman', z: 3, n: 1 }),
      T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 3, 28, 94, 4, { f: 'narrow', w: 700, z: 2.8, al: 'c', dyn: 1 }), Tb(3, 32, 94, 75, { b: C.b68, p: C.p67, f: 'cond', z: 3.6 }),
      B(3, 108, 94, 26, { bg: '#fbf8ef', rd: 3 }), Ca(4, 109, 92, 24, { cap: 'right' }), T(LEGAL, 30, 135, 50, 3, { f: 'narrow', z: 2.2, al: 'c', legal: 1 })] }));
  // 1969: magenta, the name very large in heavy italic, the story in a ruled white box, the record on a white panel
  def('topps', 1969, merge(T57, { st: '#d8d3c8',
    B: [B(1.5, 1.5, 137, 97, { bg: '#ef8fa0', rd: 1.5, mul: 1 }), N(3, 3, 14, 12, { sh: 'ball', f: 'frank', z: 4.6, c: '#1b1b1b' }),
      T('{NAME}', 30, 2, 106, 9, { f: 'heavy', z: 6.6, it: 1, up: 1 }),
      Bio(18, 11, 119, 7, [[['HEIGHT:', 'HT'], ['WEIGHT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS']], [['BORN:', 'BDATE']]], { f: 'narrow', z: 2.5, up: 1, bf: 'long', htf: 'sp' }),
      B(3, 19, 134, 7, { bg: '#fbf8ef', bd: '.4cqw solid #1b1b1b' }), Bl(4, 19.5, 132, 6, { f: 'roman', z: 2.8, n: 1 }),
      B(3, 27, 134, 5, { bg: '#1b1b1b' }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 27, 134, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', ls: '.14em', dyn: 1 }),
      B(3, 32, 134, 64, { bg: '#fbf8ef' }), Tb(4, 32.5, 132, 63, { b: C.b57, p: C.p57, f: 'cond', z: 3.6 })] }));
  // 1970: a blue panel with the name, facts and story in white, a cartoon on the board, the record on yellow
  def('topps', 1970, merge(T57, {
    B: [B(2, 2, 80, 58, { bg: '#2a4a9a', mul: 1 }), N(3, 4, 14, 14, { sh: 'ball', bc: '#f3cf3a', f: 'frank', z: 4.6, c: '#1b1b1b' }),
      T('{GIVEN}', 19, 3, 62, 5, { f: 'narrow', w: 700, z: 3.6, c: '#fff', up: 1 }),
      Bio(19, 8, 62, 12, [[['HT:', 'HT'], ['WT:', 'WT'], ['THROWS:', 'THROWS']], [['BATS:', 'BATS'], ['BORN:', 'BDATE']]], { f: 'narrow', z: 2.6, c: '#fff', up: 1, bf: 'slash', htf: 'sp', hl: 1 }),
      Bl(3, 21, 78, 37, { f: 'roman', z: 3, c: '#fff', lh: 1.14 }), Ca(84, 2, 52, 56, { cap: 'bottom', fc: '#1b1b1b' }),
      B(3, 61, 130, 36, { bg: '#f3cf3a', mul: 1 }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 61, 130, 5, { f: 'narrow', w: 700, z: 3, al: 'c', dyn: 1 }),
      Tb(4, 66, 128, 30.5, { b: C.b57, p: C.p57, f: 'cond', z: 3.2 }), V('©T.C.G. PRTD. IN U.S.A.', 136, 72, 45, 3, { f: 'narrow', z: 2.2, legal: 1 })] }));
  // 1971: olive green, a black-and-white head shot tilted in a white frame, the name in a box, a ruled box of his
  // first years, the record as two lines: last year and LIFE
  def('topps', 1971, { hz: 1, st: '#bdb6a6', ink: '#1b1b1b', ip: 'whole', sure: 'a',
    B: [B(1.5, 1.5, 137, 97, { bg: '#8b9a4e', rd: 1.5, mul: 1 }), T('{NO}', 3, 2, 12, 6, { f: 'frank', z: 4.4 }),
      Ph(7, 8, 53, 57, { f: 'bw', rot: -3, sh: '0 0 0 1cqw #fff, .6cqw .8cqw 1.2cqw rgba(0,0,0,.4)' }),
      B(64, 3, 73, 7, { bg: '#c7c1ae', bd: '.4cqw solid #1b1b1b' }), T('{NAME}', 65, 3, 71, 7, { f: 'heavy', z: 4.6, up: 1, al: 'c' }),
      Bio(64, 10.5, 73, 11, [[['', 'TEAM'], ['', 'POS']], [['Ht:', 'HT'], ['Wt:', 'WT'], ['Throws:', 'THROWS']], [['Bats:', 'BATS'], ['Born:', 'BDATE']]], { f: 'narrow', z: 2.5, bf: 'slash', htf: 'sp', tf: 'full', up: 0 }),
      Bl(64, 22, 73, 26, { f: 'roman', z: 2.9, lh: 1.12 }), B(64, 50, 73, 9, { bd: '.4cqw solid #1b1b1b' }),
      ['ad', 65, 50.5, 71, 8, { t: 'FIRST GAME IN MAJORS — {DEBUTY}', dyn: 1, f: 'narrow', w: 700, z: 2.6, al: 'c' }],
      T('MAJOR LEAGUE {ROLE} RECORD', 3, 67.5, 134, 5, { f: 'narrow', w: 700, z: 3, al: 'c', dyn: 1 }),
      Tw(3, 73, 134, 22, { rows: ['{PY}', 'LIFE'], b: { k: 'G AB R H 2B 3B HR RBI AVG', hd: 'G AB R H 2B 3B HR RBI AVG.' }, p: { k: 'G IP W L PCT PH R ER SO BB ERA', hd: 'G IP W L PCT. H R ER SO BB ERA' }, f: 'cond', z: 3.6 }),
      V('©T.C.G. PRTD. IN U.S.A.', 4, 45, 50, 3, { f: 'narrow', z: 2.2, legal: 1 })] });
  // 1972: light orange-tan, the number on a black tab, the club and position in heavy capitals, a quiz cartoon (a true
  // fact here), the story, the record under a dark band
  def('topps', 1972, merge(T57, {
    B: [B(1.5, 1.5, 137, 92, { bg: '#e3b25a', rd: 1.5, mul: 1 }), B(2, 2, 12, 8, { bg: '#1b1b1b' }), T('{NO}', 2, 2, 12, 8, { f: 'frank', z: 4.6, c: '#fff', al: 'c' }),
      T('{NAME}', 16, 2, 58, 6, { f: 'heavy', z: 4.6, up: 1 }), T('{CITY} • {POS}', 3, 8, 70, 6, { f: 'heavy', z: 3.4, up: 1 }),
      Bio(3, 14, 70, 10, [[['HT:', 'HT'], ['WT:', 'WT'], ['BR:', 'BDATE']], [['BATS:', 'BATS'], ['THROWS:', 'THROWS']]], { f: 'narrow', z: 2.6, up: 1, bf: 'mdy', htf: 'sp' }),
      B(77, 2, 60, 28, { bg: '#fbf8ef', rd: 2 }), Ca(78, 3, 58, 26, { cap: 'right' }), Bl(3, 30, 134, 13, { f: 'roman', z: 2.9 }),
      B(3, 46, 134, 5, { bg: '#1b1b1b' }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 46, 134, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', dyn: 1 }),
      Tb(3, 51, 134, 42, { b: C.b57, p: C.p72, f: 'cond', z: 3.4 }), T('** ©T.C.G. PRTD. IN U.S.A.', 60, 94, 50, 3, { f: 'narrow', z: 2.2, legal: 1 })] }));
  // 1973: upright; a cartoon with its fact across the top on yellow, the number on a baseball, the name white on black,
  // the story on a yellow box, the record
  def('topps', 1973, merge(T57, { hz: 0, tot: 'Maj. Lg. Tot.', tmUp: false,
    B: [B(3, 3, 94, 25, { bg: '#e0b23a', mul: 1 }), Ca(4, 3.5, 92, 24, { cap: 'left' }), N(5, 30, 18, 15, { sh: 'ball', f: 'frank', z: 5.4, c: '#1b1b1b' }),
      B(25, 30, 72, 17, { bg: '#1b1b1b' }), T('{FIRST}', 27, 31, 68, 5, { f: 'heavy', z: 3.6, c: '#fff', up: 1, al: 'r' }), T('{LAST}', 27, 36, 68, 10, { f: 'heavy', z: 8, c: '#fff', up: 1, al: 'r' }),
      B(3, 47.5, 94, 9, { bg: '#1b1b1b' }), Bio(5, 48, 90, 8, [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS']], [['BORN:', 'BORN']]], { f: 'narrow', z: 2.5, c: '#fff', up: 1, bf: 'mdy', bp: 1, st: 'old', htf: 'sp' }),
      B(3, 58, 94, 24, { bg: '#e0b23a', mul: 1 }), Bl(4, 58.5, 92, 23, { f: 'roman', z: 3.1 }),
      T('MAJOR LEAGUE {ROLE} RECORD', 3, 84, 94, 4, { f: 'narrow', w: 700, z: 2.8, al: 'c', dyn: 1 }), Tb(3, 88, 94, 46, { b: C.b73, p: C.p73, f: 'cond', z: 3.4 }),
      T('** ©T.C.G. PRTD. IN U.S.A.', 30, 135, 50, 3, { f: 'narrow', z: 2.2, al: 'c', legal: 1 })] }));
  // 1974: light green, the name in a green-ruled box, a facsimile signature, starred facts (his highlights), the
  // facts stacked in a green box, a cartoon, the record under a dark green band
  def('topps', 1974, merge(T57, { tm: 'nick', tot: 'Maj. Lea. Tot.', tmUp: false,
    B: [B(1.5, 1.5, 137, 97, { bg: '#a8c48c', rd: 1.5, mul: 1 }), N(2, 2, 12, 12, { sh: 'ball', f: 'frank', z: 4.4, c: '#1b1b1b' }),
      B(15, 3, 45, 12, { bd: '.4cqw solid #25633a' }), T('{GIVEN}', 16, 3.5, 43, 11, { f: 'heavy', z: 3.8, up: 1, wrap: 1, va: 'c', lh: 1 }), ['sg', 62, 2, 74, 12, {}],
      Hl(5, 17, 90, 42, { mode: 'star', f: 'heavy', z: 3, alt: 'story', n: 3 }),
      B(100, 16, 37, 30, { bd: '.4cqw solid #25633a' }), Bio(101, 17, 35, 28, [[['Hgt:', 'HT']], [['Wgt:', 'WT']], [['Bats:', 'BATS']], [['Throws:', 'THROWS']], [['Born:', 'BDATE']], [['', 'BPLACE']]], { f: 'narrow', z: 2.6, bf: 'mdy', htf: 'sp', st: 'old', cls: 'stack' }),
      Ca(100, 48, 37, 44, { cap: 'bottom' }),
      B(3, 63, 92, 5, { bg: '#25633a' }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 63, 92, 5, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', dyn: 1 }),
      Tb(3, 68.5, 92, 22, { b: C.b74, p: C.p74, f: 'cond', z: 3.2 }), T('** ©T.C.G. PRTD. IN U.S.A.', 10, 93, 80, 3, { f: 'narrow', z: 2.2, al: 'c', legal: 1 })] }));
  // 1975-1980: the year-by-year record beside a cartoon panel, the facts with the draft and how he came to the club
  // (1977 and 1980 from real backs; 1975, 1976, 1978 and 1979 drawn by the same plan in each year's inks)
  function T7x(y, ink, tint, o) {
    o = o || {};
    return merge(T57, { tm: 'nick', tmUp: false, tot: 'Maj. Lea. Totals', sure: o.sure || 'c', note: o.note,
      B: [B(0, 0, 140, 100, { bg: 'linear-gradient(' + ink + ',' + ink + ') 0 0/100% 3cqw no-repeat, linear-gradient(' + ink + ',' + ink + ') 0 100%/100% 3cqw no-repeat, linear-gradient(' + ink + ',' + ink + ') 0 0/3cqw 100% no-repeat, linear-gradient(' + ink + ',' + ink + ') 100% 0/3cqw 100% no-repeat', mul: 1 }),
        B(3, 3, 134, 14, { bg: ink, mul: 1 }), T('{NAME}', 6, 3.5, 128, 13, { f: 'frank', z: 12, c: 'var(--bst)', up: 1, al: 'c', ls: '.02em' }),
        B(6, 18, 129, 8.5, { bg: 'var(--bst)', bd: '.3cqw solid ' + ink }),
        Bio(7, 18.3, 127, 8, [[['Height:', 'HT'], ['Weight:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS'], ['Drafted:', 'DRAFT']], [['Acquired:', 'ACQ'], ['Born:', 'BORN']]], { f: 'narrow', w: 700, z: 3, c: ink, bf: 'mdy', bp: 1, st: 'full', htf: 'sp', df: 'hash', cls: 'c' }),
        N(6, 26.5, 11, 10, { sh: 'ball', f: 'frank', z: 3.6, c: ink, ring: ink }),
        B(3, 27, 39, 64, { bg: ink, mul: 1 }), B(5, 37, 35, 52, { bg: tint, mul: 1 }), Ca(5, 37, 35, 52, { cap: 'top', cc: ink, fc: ink }),
        B(42, 27, 95, 6, { bg: ink, mul: 1 }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 52, 27.5, 75, 5, { f: 'narrow', w: 700, z: 2.8, c: 'var(--bst)', al: 'c', dyn: 1 }),
        B(43, 33, 92, 27, { bg: 'var(--bst)' }), Tb(44, 33.5, 90, 26, { b: C.b75, p: C.p75, f: 'narrow', w: 600, z: 3.8, c: ink }),
        B(42, 60, 95, 28, { bg: ink, mul: 1 }), B(43, 61, 92, 26, { bg: tint, mul: 1 }), Bl(44, 61.5, 90, 25, { f: 'times', w: 700, z: 4.6, c: ink, n: 3, al: 'l', lh: 1.15 }),
        B(3, 88, 134, 9, { bg: 'var(--bst)' }), T('✱ ' + legalOf(y), 30, 90, 80, 4, { f: 'narrow', z: 2.4, c: ink, al: 'c', legal: 1 })] });
  }
  def('topps', 1975, T7x(1975, '#a3383b', '#e7c1b2'));
  def('topps', 1976, T7x(1976, '#2f6b3a', '#c6dcb0'));
  def('topps', 1977, T7x(1977, '#1e6b4f', '#7fb58a', { sure: 'a' }));
  def('topps', 1978, T7x(1978, '#7a3a2a', '#e0c08a'));
  def('topps', 1979, T7x(1979, '#2a4f8f', '#b8c8de'));
  // 1980: printed blue, the position, name and club across the top, a tall cartoon at the left, the record on a box,
  // starred game highlights, the facts across the foot
  def('topps', 1980, merge(T57, { tm: 'nick', tmUp: false, tot: 'Maj. Lea. Totals', yr: 4,
    B: [B(1.5, 1.5, 137, 97, { bg: '#3a6f9c', rd: 1.5, mul: 1 }), B(2, 2, 10, 6, { bg: '#1b2a44' }), T('{NO}', 2, 2, 10, 6, { f: 'frank', z: 3.6, c: '#fff', al: 'c' }),
      T('{POS}', 14, 2, 25, 6, { f: 'narrow', w: 700, z: 3.2, it: 1, c: '#fff', up: 1 }), T('{NAME}', 40, 2, 70, 6, { f: 'narrow', w: 700, z: 5, c: '#fff', al: 'c' }), T('{TEAM}', 112, 2, 25, 6, { f: 'narrow', w: 700, z: 3.6, c: '#fff', al: 'r' }),
      B(3, 10, 25, 70, { bg: '#c9d5e3', mul: 1 }), Ca(3.5, 10.5, 24, 69, { cap: 'top' }),
      B(30, 10, 106, 34, { bg: '#d8d2c2' }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 30, 10, 106, 4, { f: 'narrow', w: 700, z: 2.6, al: 'c', dyn: 1 }),
      Tb(31, 14, 104, 29.5, { b: C.b75, p: C.p75, f: 'cond', z: 3 }), B(30, 46, 106, 35, { bg: '#d8d2c2' }), Hl(32, 47, 102, 33, { mode: 'star', f: 'narrow', w: 700, z: 3.2, alt: 'story' }),
      T(legalOf(1980), 3, 81, 25, 8, { f: 'narrow', z: 1.8, c: '#fff', wrap: 1, legal: 1 }),
      Bio(25, 86.5, 112, 10, [[['Height:', 'HT'], ['Weight:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS'], ['Drafted:', 'DRAFT']], [['Acquired:', 'ACQ'], ['Born:', 'BORN']]], { f: 'narrow', z: 2.4, c: '#fff', bf: 'mdy', bp: 1, st: 'old', htf: 'sp', df: 'hash' })] }));

  // ── Topps 1981-2003: the fifteen-column record (Cardboard Connection's statistical history of Topps backs: the same
  // columns 1981 to 2003); 1984, 1987, 1988 and 1989 from real backs, the other years drawn by the 1984-89 plan in that
  // year's colors with its own feature line, rated c
  var T8 = { hz: 1, ink: '#1b1b1b', ip: 'mix', yr: 4, tm: 'nick', tot: 'MAJOR LEA. TOTALS' };
  // 1984: a tan box with a thick red-orange border that steps up at the left for the Topps mark and the number; the team
  // in a ring at the upper right; the record on a tan panel; one game highlight at the foot
  def('topps', 1984, merge(T8, { st: '#c4bba9', sure: 'a',
    B: [B(0, 0, 140, 100, { bg: '#3b4b8c', mul: 1 }), B(4, 4, 33, 23, { bg: '#d9532c' }), B(37, 11.5, 66, 15.5, { bg: '#d9532c' }), B(5.3, 5.3, 30.4, 20.4, { bg: '#c9b58f' }), B(36, 12.8, 65.7, 12.9, { bg: '#c9b58f' }),
      Mk(6.5, 6, 19, 8, { c: '#3b4b8c', r: 1 }), N(6, 14, 18, 11, { sh: 'plain', f: 'frank', z: 9, c: '#d9532c' }),
      T('{NAME}', 30, 3, 70, 8, { f: 'frank', z: 6.4, c: '#c9b58f', up: 1, al: 'c', ls: '.03em' }),
      Bio(26, 13.5, 75, 12, BIO.t84, { f: 'narrow', w: 600, z: 3.1, c: '#3b4b8c', up: 1, bf: 'mdy', bp: 1, st: 'old', htf: 'sp', df: 'hashy' }),
      B(104, 4, 32, 31, { bg: '#c9b58f' }), Lg(106, 5.5, 28, 28, { ring: { c1: '#3b4b8c', c2: '#d9532c' } }),
      T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 5, 28, 97, 6, { f: 'frank', z: 3.6, c: '#c9b58f', dyn: 1 }),
      B(3, 33.5, 124, 62, { bg: '#c9b58f', rd: 1.5 }), Tb(5, 34.5, 120, 48, { b: C.b81, p: C.p81, f: 'narrow', w: 600, z: 3.8, c: '#3b4b8c', cls: 'rule' }),
      Hl(6, 82, 116, 12, { mode: 'one', f: 'frank', z: 4.6, c: '#3b4b8c', al: 'c', alt: 'story' }),
      V('© 1984 TOPPS CHEWING GUM, INC.   PRTD. IN U.S.A.', 130, 64, 60, 3, { f: 'narrow', z: 2.1, c: '#3b4b8c', legal: 1 }), T('B✱', 128, 92, 6, 3, { f: 'narrow', z: 2, c: '#3b4b8c' })] }));
  // 1987: khaki, the number on a yellow arrow tab, the name and position on a blue banner with pointed ends, the
  // record, the GW-RBI line, the story, ON THIS DATE (his own dated highlight), the facts on a yellow banner
  def('topps', 1987, merge(T8, { st: '#c9bf98', yr: 2, tot: 'MAJ. LEA. TOTALS', sure: 'a',
    B: [B(1.5, 1.5, 137, 97, { bg: '#c5c07e', rd: 1.5, mul: 1 }), B(3, 3, 14, 9, { bg: '#f3cf3a', cp: 'polygon(0 0,80% 0,100% 50%,80% 100%,0 100%)' }), T('{NO}', 3, 3, 12, 9, { f: 'frank', z: 4.4, c: '#2a4aa0', al: 'c' }),
      B(18, 3, 118, 9, { bg: '#2a4aa0', cp: 'polygon(3% 0,97% 0,100% 50%,97% 100%,3% 100%,0 50%)' }), T('{NAME} • {POS}', 22, 3, 110, 9, { f: 'frank', z: 4.8, c: '#f3cf3a', up: 1, al: 'c', ps: 'full' }),
      T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 5, 13.5, 130, 4.5, { f: 'frank', z: 3, c: '#2a4aa0', al: 'c', dyn: 1 }),
      Tb(5, 18, 130, 29, { b: C.b85, p: C.p85, f: 'narrow', w: 600, z: 3.3, cls: 'rule', gw: 1 }),
      Bl(5, 48, 130, 15, { f: 'narrow', w: 700, it: 1, z: 3.3, c: '#2a4aa0', n: 2 }),
      T('◆◆◆◆ ON THIS DATE ◆◆◆◆', 5, 64, 130, 4.5, { f: 'frank', z: 3, c: '#2a4aa0', al: 'c' }), Hl(5, 68.5, 130, 11, { mode: 'otd', n: 1, f: 'narrow', w: 700, it: 1, z: 3.4, c: '#2a4aa0', al: 'c', alt: 'story' }),
      T(legalOf(1987), 60, 80, 75, 3, { f: 'narrow', z: 2, al: 'r', legal: 1 }),
      B(3, 84, 112, 13, { bg: '#f3cf3a', cp: 'polygon(0 0,97% 0,100% 50%,97% 100%,0 100%)' }),
      Bio(5, 84.5, 108, 12, BIO.t84.slice(0, 1).map(function (l) { return [['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS'], ['DRAFTED:', 'DRAFT']]; }).concat([[['ACQ:', 'ACQ'], ['BORN:', 'BORN']]]), { f: 'narrow', z: 2.4, c: '#2a4aa0', up: 1, bf: 'mdy', bp: 1, st: 'old', htf: 'sp', df: 'hash' }),
      B(117, 84, 20, 13, { bg: '#2a4aa0' }), Mk(118, 85, 18, 10, { c: '#fff' })] }));
  // 1988: orange, the Topps mark and number at the top left, the name with a diamond before the position, the surname
  // printed large and faint behind the top, the record on a lighter panel, the story, THIS WAY TO THE CLUBHOUSE (how
  // he came to the club, from the record)
  def('topps', 1988, merge(T8, { st: '#c6bda6', yr: 2, tot: 'MAJ. LEA. TOTALS', sure: 'a',
    B: [B(1.5, 1.5, 137, 97, { bg: '#e89c3a', rd: 1.5, mul: 1 }), T('{LAST}', 0, -2, 140, 26, { f: 'frank', z: 22, c: 'rgba(0,0,0,.08)', up: 1, al: 'c' }),
      Mk(3, 3, 18, 7, { c: '#1b1b1b' }), N(4, 9, 16, 7, { sh: 'plain', f: 'frank', z: 5, c: '#1b1b1b' }),
      T('{NAME} ◆ {PS}', 23, 3, 112, 7, { f: 'frank', z: 4.8, up: 1 }),
      Bio(23, 10, 114, 8, [[['HT:', 'HT'], ['WT:', 'WT'], ['THROWS:', 'THROWS'], ['BATS:', 'BATS'], ['DRFT:', 'DRAFT']], [['ACQ:', 'ACQ'], ['BORN:', 'BORN']]], { f: 'narrow', z: 2.4, up: 1, bf: 'mdy', bp: 1, st: 'full', htf: 'sp', df: 'hash' }),
      T('COMPLETE MAJOR LEAGUE {ROLE} RECORD', 5, 18.5, 130, 4.5, { f: 'frank', z: 3, al: 'c', dyn: 1 }),
      B(5, 23, 128, 36, { bg: '#f4c98a', rd: 1, mul: 1 }), Tb(6, 23.5, 126, 35, { b: C.b85, p: C.p85, f: 'narrow', w: 600, z: 3, cls: 'rule' }),
      Bl(5, 60.5, 128, 10, { f: 'narrow', z: 3, n: 2 }),
      T('THIS WAY TO THE CLUBHOUSE... ☞☞☞', 5, 72, 128, 4.5, { f: 'frank', z: 3, it: 1 }), ['ad', 5, 76.5, 128, 13, { t: '{CLUBHOUSE}', dyn: 1, f: 'narrow', z: 3 }],
      V(legalOf(1988), 136, 50, 60, 3, { f: 'narrow', z: 2, legal: 1 })] }));
  // 1989: salmon pink in a dark frame; the number and the Topps mark on drawn baseballs; the name in a heavy serif with
  // its first letter twice the height, a rule under it and the position; the facts on a red band; the record with its
  // leaders in italics and a tie marked; the GW-RBI line
  def('topps', 1989, merge(T8, { st: '#bdb4a2', yr: 2, tot: 'MAJ. LEA. TOTALS', lead: L4, sure: 'a',
    B: [B(0, 0, 140, 100, { bg: '#3a3536' }), B(3, 3, 134, 94, { bg: '#d98b86', rd: 4 }), B(10, 15, 126, 9.5, { bg: '#d0434b', mul: 1 }),
      N(5, 3, 17, 17, { sh: 'ball', f: 'frank', z: 5.6, c: '#1b1b1b', st: '#d0434b' }),
      B(119, 3, 17, 17, { bg: '#f1e9dc', rd: '50%', sh: 'inset 0 0 0 .4cqw #1b1b1b' }), Mk(120.5, 7.5, 14, 7, { c: '#1b1b1b', r: 1 }),
      T('{N1}', 28, 3.5, 10, 11, { f: 'times', z: 10.4, up: 1 }), T('{NR}', 37.5, 4.2, 70, 8, { f: 'times', z: 6.4, up: 1 }),
      B(38.5, 11.6, 53, 1.5, { bg: '#1b1b1b' }), T('◆ {POS}', 92, 10.4, 30, 4, { f: 'narrow', w: 700, z: 3.2, up: 1, ps: 'full' }),
      Bio(23, 15, 112, 9.5, BIO.t89, { f: 'narrow', w: 600, z: 3, up: 1, bf: 'mdy', bp: 1, st: 'full', htf: 'sp', lb: 1, df: 'dash', cls: 'c' }),
      B(0, 24.5, 140, 5, { bg: '#1b1b1b' }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD (LEAGUE LEADER IN ITALICS, TIE ◆)', 8, 24.5, 124, 5, { f: 'frank', z: 2.9, c: '#efe5cf', dyn: 1 }),
      B(6, 30.5, 130, 63, { bg: '#e8a6a0', rd: 3, mul: 1 }), Tb(7, 31.5, 128, 58.5, { b: C.b85, p: C.p85, f: 'narrow', w: 600, z: 3.9, cls: 'rule', gw: 1 }), T('D✱ ©1989 THE TOPPS COMPANY, INC.', 80, 91.5, 52, 3, { f: 'narrow', w: 700, z: 2.2, al: 'r', legal: 1 })] }));
  // the other years of 1981-2003, by the plan of 1984 to 1989 (each year's colors as the fronts' notes give them;
  // the feature line under the record: a game highlight in 1981-86, ON THIS DATE in 1987, the clubhouse in 1988)
  function T9x(y, o) {
    var ink = o.ink, band = o.band, panel = o.panel, st = o.st || '#c4bba9', white = y >= 1992;
    return merge(T8, { st: white ? '#ece9e0' : st, yr: y >= 1985 ? 2 : 4, ip: y >= 1992 ? 'thirds' : 'mix', tot: 'MAJ. LEA. TOTALS', lead: y >= 1989 ? L4 : null, sure: 'c',
      note: 'by the 1984-1989 plan in ' + y + '’s colors (no back of the year to compare)',
      B: [B(1.5, 1.5, 137, 97, { bg: band, rd: 1.5, mul: 1 }), N(4, 3, 15, 15, { sh: 'ball', f: 'frank', z: 5, c: '#1b1b1b' }),
        T('{NAME}', 21, 3, 90, 8, { f: 'frank', z: 6, c: ink, up: 1 }), T('{POS}', 21, 10.5, 60, 4, { f: 'narrow', w: 700, z: 3, c: ink, up: 1, ps: 'full' }),
        Mk(115, 4, 20, 8, { c: ink }),
        B(4, 15.5, 132, 10, { bg: panel, rd: 1 }), Bio(6, 16, 128, 9, [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS'], ['DRAFTED:', 'DRAFT']], [['ACQ:', 'ACQ'], ['BORN:', 'BORN']]], { f: 'narrow', z: 2.5, c: ink, up: 1, bf: 'mdy', bp: 1, st: y >= 1993 ? 'postal' : 'old', htf: 'sp', df: 'hash' }),
        T('COMPLETE MAJOR LEAGUE {ROLE} RECORD' + (y >= 1989 ? ' (LEAGUE LEADER IN ITALICS, TIE ◆)' : ''), 5, 26.5, 130, 4.5, { f: 'frank', z: 2.9, c: ink, dyn: 1 }),
        B(4, 31.5, 132, 51, { bg: panel, rd: 2 }), Tb(5, 32, 130, 49, { b: C.b85, p: C.p85, f: 'narrow', w: 600, z: 3.4, cls: 'rule', gw: 1 }),
        
        Hl(5, 84, 130, 10, { mode: 'one', n: 1, f: 'frank', z: 3.6, c: ink, al: 'c', alt: 'story' }),
        T(legalOf(y), 40, 94.5, 95, 3, { f: 'narrow', z: 2, al: 'r', c: ink, legal: 1 })] });
  }
  var T9C = { 1981: ['#b3261e', '#c9bfa6', '#e9dcc0'], 1982: ['#2a6b37', '#c4c3a4', '#e1e3c7'], 1983: ['#c25a1f', '#d6c7a1', '#ead9b5'], 1985: ['#b3261e', '#c7bba1', '#e7d5c0'],
    1986: ['#1b1b1b', '#c9bfa6', '#ecdcc7'], 1990: ['#1f3f78', '#e7b24f', '#f3dca3'], 1991: ['#b3261e', '#d9c08a', '#efe0b8'], 1992: ['#1b3a7a', '#e9e4d6', '#fbf8ef'],
    1993: ['#1d1d1d', '#d6e1ea', '#f6f8fa'], 1994: ['#7a1e2a', '#efe7d6', '#fbf8ef'], 1995: ['#2a4f2a', '#e6e0c4', '#fbf8ef'], 1996: ['#1b2a4a', '#dfe4ec', '#fbfbf8'],
    1997: ['#3a1b5a', '#e7e1ec', '#fbfaf6'], 1998: ['#1b2a4a', '#e6dcc4', '#fbf8ef'], 1999: ['#5a3a1b', '#eadfc8', '#fbf8ef'], 2000: ['#7a1e1e', '#ece2cc', '#fbf8ef'],
    2001: ['#1b3a2a', '#e1e8dc', '#fbfbf6'], 2002: ['#1b1b1b', '#e8e4d8', '#fbfaf6'], 2003: ['#a3261e', '#ece6da', '#fbfaf6'] };
  Object.keys(T9C).forEach(function (y) { var a = T9C[y]; def('topps', +y, T9x(+y, { ink: a[0], band: a[1], panel: a[2] })); });

  // ── Topps 2004 on: white stock, a color photo, the name in a thin red frame, WHIP for pitchers (OPS from 2009)
  function T04(y, o) {
    o = o || {}; var red = o.c || '#b3242f', navy = o.c2 || '#1d2b4f';
    return { hz: 1, st: '#f6f5f1', ink: '#1b1b1b', ip: 'thirds', yr: 2, tm: 'nick', tot: 'MAJ. LEA. TOTALS', lead: { it: 1, tie: '◆', c: red }, sure: o.sure || 'c', note: o.note,
      B: [B(0, 0, 20, 8.5, { bg: red, cp: 'polygon(0 0,100% 0,85% 100%,0 100%)' }), T('{NO}', 0, 0, 17, 8.5, { f: 'frank', z: 5, c: '#fff', al: 'c' }),
        B(20, .5, 82, 8.5, { bd: '.4cqw solid ' + red }), T('{FIRST}', 30, .5, 30, 8, { f: 'grot', w: 700, it: 1, z: 5, c: red, al: 'r' }),
        T('{LAST} • {PS}', 61, .5, 41, 8, { f: 'frank', z: 5.2 }),
        B(.5, 9.3, 102, 15, { bg: navy }), Bio(2, 9.8, 99, 14, BIO.t04, { f: 'grot', w: 700, z: 2.6, c: '#fff', up: 1, bf: 'mdy', bp: 1, st: 'postal', htf: 'sp', df: 'hash', af: 'with' }),
        Ph(103, .5, 35, 27.5, { sh: '0 0 0 .5cqw ' + red, cp: 'polygon(14% 0,100% 0,100% 100%,0 100%,0 30%)' }),
        B(.5, 25.6, 102, 3.1, { bg: '#d9d9d6' }), T('COMPLETE MAJOR LEAGUE {ROLE} RECORD (LEAGUE LEADER IN ITALICS, TIE ◆)', 1.5, 25.6, 100, 3.1, { f: 'grot', w: 700, z: 2, dyn: 1 }),
        Tb(.5, 29.5, 138, 33.5, { b: y >= 2009 ? C.b09 : C.b04, p: C.p04, f: 'grot', w: 400, z: 3.2, cls: 'band' }),
        Bl(1, 64, 137, 18.5, { f: 'grot', z: 3.4, n: 4, al: 'l' }),
        B(0, 84.5, 140, 15.5, { bg: red }), Mk(2, 86.5, 20, 10, { c: '#fff', line: '#1b1b1b' }),
        T('® & © ' + y + ' THE TOPPS COMPANY, INC. ALL RIGHTS RESERVED. MAJOR LEAGUE BASEBALL TRADEMARKS AND COPYRIGHTS ARE USED WITH PERMISSION OF MAJOR LEAGUE BASEBALL PROPERTIES, INC. MLBPA – OFFICIAL LICENSEE – MAJOR LEAGUE BASEBALL PLAYERS ASSOCIATION.', 24, 86, 92, 12, { f: 'grot', z: 1.5, c: '#fff', wrap: 1, legal: 1 })] };
  }
  def('topps', 2004, T04(2004, { sure: 'a' }));
  range(2005, 2025).forEach(function (y) { def('topps', y, T04(y, { c: ['#b3242f', '#1d4f9a', '#2a6b37', '#5a2a7a', '#c25a1f', '#1b1b1b'][y % 6] })); });

  // ── O-Pee-Chee: Topps' back of the year printed in Canada, on browner board; from 1970 in English and French
  var FRK = { b: { y: 'ANNÉE', club: 'CLUB', lg: 'LIG.', G: 'J', AB: 'AB', R: 'P', H: 'CS', '2B': '2B', '3B': '3B', HR: 'CC', RBI: 'PP', SB: 'BV', SLG: 'MP', BB: 'BB', SO: 'RB', AVG: 'MOY.' },
    p: { y: 'ANNÉE', club: 'CLUB', lg: 'LIG.', G: 'J', IP: 'ML', W: 'G', L: 'P', PCT: 'PCT.', R: 'P', ER: 'PM', SO: 'RB', BB: 'BB', GS: 'PC', CG: 'MC', SHO: 'BL', SV: 'S', ERA: 'MPM', PH: 'CS', WHIP: '-' } };
  function opcOf(y) {
    var t = D['topps:' + y]; if (!t) return null;
    var st = t.st, fr = y >= 1970;
    var o = merge(t, { st: shade(st), sure: t.sure === 'a' ? 'b' : 'c', note: 'Topps’ back of ' + y + ' printed in Canada' + (fr ? ', in English and French' : '') });
    o.B = t.B.map(function (b) {
      var s = b[5] || {};
      if (s.legal) { var t2 = String(s.t).replace(/PRI?N?TE?D\.? IN U\.? ?S\.? ?A\.?/i, 'PTD. IN CANADA').replace(/PRTD\. IN U\.S\.A\./, 'PTD. IN CANADA'); if (y >= 1970) t2 = t2.replace(/©\s*T\.\s?C\.\s?G\.|© ?\d{4} TOPPS CHEWING GUM, INC\.|© ?\d{4} THE TOPPS COMPANY, INC\./, '© O-PEE-CHEE CO. LTD.'); return [b[0], b[1], b[2], b[3], b[4], merge(s, { t: t2 })]; }
      if (fr && (b[0] === 'tbl')) {
        var add = function (d, k) { return d ? merge(d, { fr: d.k.split(' ').map(function (x) { return FRK[k][x] || '-'; }).join(' ') }) : d; };
        return [b[0], b[1], b[2], b[3], b[4], merge(s, { b: add(s.b, 'b'), p: add(s.p, 'p') })];
      }
      if (fr && b[0] === 'tx' && /RECORD/.test(s.t || '')) return [b[0], b[1], b[2], b[3], b[4], merge(s, { t: s.t + ' / DOSSIER DES LIGUES MAJEURES' })];
      return b;
    });
    return o;
  }
  function shade(c) { var m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return '#a99f8a'; var n = parseInt(m[1], 16), r = (n >> 16) * .86 | 0, g = ((n >> 8) & 255) * .84 | 0, b = (n & 255) * .8 | 0; return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }

  // ── Bowman ─────────────────────────────────────────────────────────────────────────────────────────────────
  // 1948-1952: text backs with no record: the number and name, position and club, the facts, his story, and the set's
  // own printed offer (Blony gum, the ring, BASEBALL PICTURE CARDS)
  var BW = { ip: 'whole', ink: '#1b1b1b', st: '#c9c2ae' };
  def('bowman', 1948, merge(BW, { sure: 'a',
    B: [T('{NO} — {NAME}', 5, 5, 90, 6, { f: 'narrow', w: 700, z: 4.2, up: 1, al: 'c', ls: '.08em', dyn: 1 }), T('{POS}—{ABTEAM}', 5, 12, 90, 5, { f: 'roman', z: 3.6, al: 'c' }),
      Bio(8, 18, 84, 16, [[['Born:', 'BORN']], [['Bats:', 'BATS'], ['Throws:', 'THROWS']], [['Height:', 'HT'], ['Weight:', 'WT']]], { f: 'roman', z: 3.4, bf: 'year', bp: 1, st: 'old', htf: 'colon1', cls: 'c' }),
      Bl(6, 38, 88, 52, { f: 'roman', z: 3.8, lh: 1.18 }),
      Ad(6, 94, 88, 40, { t: 'ASK FOR BLONY BUBBLE GUM — The Bubble Gum with the three different flavors. BOWMAN GUM, INC., PHILA., PA.', f: 'roman', z: 3.4, al: 'c' })] }));
  def('bowman', 1949, merge(BW, { sure: 'b', note: 'the ring offer without its drawing', ink: '#1f3f8a',
    B: [T('No. {NO}', 5, 3, 90, 4, { f: 'roman', z: 3, al: 'c', dyn: 1 }), T('{NAME}', 5, 8, 90, 6, { f: 'narrow', w: 700, z: 4.6, c: '#c8352b', up: 1, al: 'c' }),
      Bio(5, 14, 90, 10, [[['', 'POS'], ['', 'TEAM']], [['Born:', 'BORN']], [['Bats:', 'BATS'], ['Throws:', 'THROWS'], ['Ht.:', 'HT'], ['Wt.:', 'WT']]], { f: 'roman', z: 3, bf: 'short', bp: 1, st: 'old', htf: 'sp', cls: 'c' }),
      Bl(5, 25, 90, 30, { f: 'roman', z: 3.4 }), T('OFFICIAL BASEBALL RING', 5, 58, 90, 6, { f: 'narrow', w: 700, z: 4.2, c: '#c8352b', al: 'c' }),
      Ad(8, 65, 84, 62, { t: 'Send 5 Bowman wrappers with 25 cents to the address on the wrapper for a baseball ring. (Not valid where contrary to State laws.)', f: 'roman', z: 3.4, al: 'c' })] }));
  def('bowman', 1950, merge(BW, { hz: 1, sure: 'a',
    B: [T('{NAME}', 5, 3, 75, 7, { f: 'narrow', w: 700, z: 5, up: 1, ls: '.12em' }),
      B(98, 3, 34, 28, { rd: '50%', bd: '.8cqw solid #c8352b' }), T('PICTURE CARD COLLECTORS CLUB', 101, 8, 28, 18, { f: 'narrow', w: 700, z: 2.6, c: '#c8352b', al: 'c', wrap: 1, va: 'c' }),
      Bio(5, 12, 85, 18, [[['', 'POS'], ['', 'TEAM']], [['Born:', 'BORN']], [['Height:', 'HT'], ['Weight:', 'WT']], [['Bats:', 'BATS'], ['Throws:', 'THROWS']]], { f: 'roman', z: 3.2, bf: 'short', bp: 1, st: 'old', htf: 'ft', cls: 'stack' }),
      Bl(5, 32, 130, 52, { f: 'roman', z: 4, lh: 1.18 }), T('No. {NO} in the 1950 SERIES of BASEBALL Picture Cards', 5, 86, 130, 5, { f: 'roman', z: 3.2, al: 'c', dyn: 1 }),
      T('© 1950 Bowman Gum, Inc., Phila., Pa., U. S. A.', 5, 92, 130, 5, { f: 'roman', z: 2.8, al: 'c', legal: 1 })] }));
  [1951, 1952].forEach(function (y) {
    def('bowman', y, merge(BW, { sure: 'a',
      B: [T('{NAME}', 5, 3, 90, 6, { f: 'narrow', w: 700, z: 4.8, c: y === 1951 ? '#c8352b' : '#1b1b1b', up: 1, al: 'c' }),
        Bio(5, 9.5, 90, 12, [[['', 'POS'], ['', 'TEAM']], [['Born:', 'BORN']], [['Height:', 'HT'], ['Weight:', 'WT']], [['Bats:', 'BATS'], ['Throws:', 'THROWS']]], { f: 'roman', z: 3, bf: 'short', bp: 1, st: 'old', htf: 'ft', cls: 'c' }),
        Bl(5, 23, 90, 60, { f: 'roman', z: 3.8, lh: 1.18 }), T('No. {NO} in the ' + y + ' SERIES', 5, 85, 90, 5, { f: 'roman', z: 3.4, al: 'c', dyn: 1 }),
        T('BASEBALL', 5, 92, 90, 14, { f: 'frank', z: 12, c: y === 1951 ? '#c8352b' : '#1b1b1b', al: 'c' }), T('PICTURE CARDS', 5, 107, 90, 12, { f: 'frank', z: 9, c: y === 1951 ? '#c8352b' : '#1b1b1b', al: 'c' }),
        T('©' + y + ' Bowman Gum, Inc., Phila., Pa., U. S. A.', 5, 128, 90, 6, { f: 'roman', z: 2.8, al: 'c', legal: 1 })] }));
  });
  // 1953: sideways; the number in a diamond, the name on a red band, the story, the record as Past Year, Life time and
  // a blank This Year for the collector
  def('bowman', 1953, merge(BW, { hz: 1, sure: 'a',
    B: [B(2, 2, 136, 22, { bg: '#c8352b', mul: 1 }), B(5, 4, 14, 14, { bg: '#fbf8ef', rot: 45 }), T('NO.', 5, 5, 14, 4, { f: 'narrow', w: 700, z: 2.4, al: 'c' }), N(5, 8, 14, 9, { sh: 'plain', f: 'frank', z: 5 }),
      T('{NAME}', 25, 3, 110, 7, { f: 'frank', z: 5.4, it: 1, up: 1, al: 'c' }),
      Bio(25, 11, 110, 12, [[['', 'POS'], ['', 'TEAM']], [['Born:', 'BORN']], [['Height:', 'HT'], ['Weight:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']]], { f: 'roman', z: 2.8, c: '#fff', bf: 'short', bp: 1, st: 'old', htf: 'ft', cls: 'c' }),
      Bl(3, 25, 134, 22, { f: 'roman', z: 3.2 }), T('MAJOR LEAGUE {ROLE} RECORD', 3, 49, 134, 4, { f: 'narrow', w: 700, z: 3, al: 'c', dyn: 1 }),
      Tw(3, 53, 134, 28, { rows: ['Past Year', 'Life time', 'This Year'], blank: 1, cls: 'ruled', b: { k: 'G AB R H HR RBI AVG', hd: 'Games_Played Times_at_Bat Runs_Scored No._of_Hits Home_Runs Runs_Batted_In Bat._Ave.' }, p: { k: 'G IP W L PCT PH R ER SO BB ERA', hd: 'Games Inn._Pitched Won Lost Pct. Hits Runs Earned_Runs Strike_Outs Bases_on_Balls Earned_Run_Ave.' }, f: 'cond', z: 3 }),
      B(2, 83, 136, 10, { bg: '#c8352b', mul: 1 }), T('©B.G.H.L.I.     BASEBALL COLLECTOR SERIES     Printed in U.S.A.', 3, 83, 134, 10, { f: 'narrow', w: 700, z: 3, c: '#fff', al: 'c', legal: 1 })] }));
  // 1954: the name on a drawn red bat across the top, the number in a baseball, the story, the record down a column
  // (last year and LIFE), a true fact in the quiz's place
  def('bowman', 1954, merge(BW, { hz: 1, sure: 'a',
    B: [B(3, 3, 100, 10, { bg: '#c8352b', rd: '1cqw 5cqw 5cqw 1cqw', mul: 1 }), T('{NAME}', 6, 3, 94, 10, { f: 'frank', z: 6, c: '#fff', up: 1 }),
      N(112, 2, 18, 18, { sh: 'ball', tag: 'NO.', f: 'frank', z: 5, c: '#c8352b', ring: '#c8352b' }),
      Bio(3, 14, 100, 8, [[['', 'POS'], ['', 'TEAM']], [['Born:', 'BORN'], ['Ht.:', 'HT'], ['Wt.:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']]], { f: 'roman', z: 2.6, bf: 'short', bp: 1, st: 'old', htf: 'sp' }),
      Bl(3, 23, 72, 44, { f: 'roman', z: 3 }), T('{ROLE} RECORD', 78, 23, 59, 5, { f: 'narrow', w: 700, z: 3, c: '#c8352b', al: 'c', dyn: 1 }),
      Tw(78, 28, 59, 45, { vt: 1, rows: ['{PY}', 'LIFE'], b: { k: 'G AB R H HR RBI AVG', hd: 'GAMES AT_BAT RUNS HITS HOMERS R.B.I. BAT._AVG.' }, p: { k: 'G IP W L PCT PH R ER SO BB ERA', hd: 'GAMES INN._PITCHED WON LOST PCT. HITS RUNS EARNED_RUNS STRIKEOUTS WALKS E.R.A.' }, f: 'cond', z: 3 }),
      B(3, 72, 134, 15, { bd: '.5cqw solid #c8352b' }), ['cart', 4, 72.5, 132, 14, { capOnly: 1 }], T('©B.G.H.L.I. PTD. IN U.S.A.', 3, 92, 60, 3, { f: 'narrow', z: 2.2, legal: 1 })] }));
  // 1955: the number on a drawn glove, the name in red script on a dark band, the story, the record on an orange
  // tilted card
  def('bowman', 1955, merge(BW, { hz: 1, sure: 'a',
    B: [B(20, 3, 80, 9, { bg: '#2a2420' }), T('{NAME}', 22, 3, 76, 9, { f: 'script', z: 6.4, c: '#e2502b' }), N(3, 3, 14, 14, { sh: 'ball', f: 'frank', z: 4.6, c: '#1b1b1b' }),
      T('{POS}, {FULLTEAM}', 20, 12.5, 80, 4, { f: 'narrow', w: 700, z: 2.8, up: 1 }),
      Bio(102, 3, 35, 22, [[['Born:', 'BDATE']], [['', 'BPLACE']], [['Height:', 'HT']], [['Weight:', 'WT']], [['Bats:', 'BATS']], [['Throws:', 'THROWS']]], { f: 'roman', z: 2.6, bf: 'short', st: 'old', htf: 'sp', cls: 'stack' }),
      Bl(3, 20, 80, 70, { f: 'roman', z: 3.4 }), B(86, 28, 51, 55, { bg: '#e2803b', rot: 4, mul: 1 }),
      Tw(89, 31, 45, 49, { vt: 1, rows: ['PAST YR.', 'LIFE'], b: { k: 'G AB R H HR RBI AVG', hd: 'Games At_Bat Runs Hits Homers R.B.I. Bat._Avg.' }, p: { k: 'G IP W L PCT SO BB ERA', hd: 'Games Inn._Pitched Won Lost Pct. Strikeouts Walks E.R.A.' }, f: 'cond', z: 3, rot: 4 }),
      T('©B.G.H.L.I.  PRINTED IN U.S.A.', 3, 92, 100, 4, { f: 'narrow', z: 2.2, legal: 1 })] }));
  // 1989-1991: the last season split by the clubs he played against (TEAM BREAKDOWN): a row a stat down the left, a
  // column for every other club in his league in the league's own order, then the season's totals and his career's.
  // The splits are Retrosheet's box scores; a man with no major league season to split (the real cards printed his
  // minor league lines there) has the grid empty with his story over it, as a rookie's card did. Laid out from Ken
  // Griffey Jr. 1989 #220, Frank Thomas 1990 #320 and Chipper Jones 1991 #569 (backref/bowman); the pitchers' rows
  // are not from a real back
  var BWCOLS = { AL: 'BAL BOS CAL CHA CLE DET KCA ML4 MIN NYA OAK SEA TEX TOR', NL: 'ATL CHN CIN HOU LAN MON NYN PHI PIT SLN SDN SFN' };
  var BWSB = { k: 'G AB R H 2B 3B HR RBI SB SLG BB SO AVG', hd: 'G AB R H 2B 3B HR RBI SB SLG BB SO AVG' },
    BWSP = { k: 'W L ERA G GS CG SHO SV IP PH ER BB SO', hd: 'W L ERA G GS CG SHO SV IP H ER BB SO' };
  function bwShield(x, y, w, h, c) {   // the Bowman shield: BOWMAN over a big B
    return [B(x, y, w, h, { bg: '#fbf8ef', rd: '8% 8% 50% 50%', bd: '.35cqw solid ' + c }), T('BOWMAN', x, y + h * .06, w, h * .22, { f: 'narrow', w: 700, z: h * .17, c: c, al: 'c' }),
      T('B', x, y + h * .22, w, h * .7, { f: 'times', w: 700, z: h * .62, c: c, al: 'c' })];
  }
  var BW9S = { hz: 1, ink: '#1b1b1b', ip: 'mix', yr: 2, tm: 'nick', sure: 'b', note: 'the team breakdown from Retrosheet\'s box scores; the pitchers\' rows are not from a real back' };
  def('bowman', 1989, merge(BW9S, { st: '#f4f1ea',
    B: [B(0, 0, 140, 100, { bg: '#e04b5a', mul: 1 }), B(2.5, 2.5, 113, 15, { bg: '#d6d2c6' })].concat(bwShield(3.5, 2.5, 14, 13, '#c8352b'), [
      T('{NAME}', 20, 3, 76, 6.5, { f: 'frank', z: 5, up: 1 }),
      B(96, 3, 21, 6.5, { bg: '#fbf8ef', bd: '.3cqw solid #1b1b1b' }), T('{FULLTEAM}', 96.5, 3.2, 20, 6, { f: 'narrow', w: 700, z: 2.2, up: 1, al: 'c', wrap: 1, va: 'c' }),
      B(118, 2.5, 19, 7, { bg: '#fbf8ef', bd: '.3cqw solid #c8352b' }), T('{PS}', 118, 2.5, 19, 7, { f: 'frank', z: 4.6, c: '#c8352b', al: 'c' }),
      Bio(20, 10, 96, 7.5, [[['', 'HW'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS'], ['DRFT:', 'DRAFT']], [['ACQ:', 'ACQ'], ['BORN:', 'BORN']]], { f: 'narrow', w: 600, z: 2.3, up: 1, bf: 'mdy', bp: 1, st: 'full', htf: 'sp', lb: 1, df: 'hash' }),
      B(2.5, 18.5, 112, 79, { bg: '#d6d2c6' }),
      ['spl', 3, 19, 111, 78, { cols: BWCOLS, b: BWSB, p: BWSP, hdr: 'slant', hh: 5.2, corner: '{PY} TEAM BREAKDOWN', st1: '{PY} TOTALS', st2: 'CAREER TOTALS', cls: 'ruled', cb: '#fbf8ef', f: 'narrow', w: 700, z: 4.6 }],
      Bl(14, 46, 78, 34, { f: 'frank', z: 3.4, n: 2, rot: -8, noSplit: 1 }),
      B(117, 18.5, 14, 79, { bg: '#bdb7aa' }), N(117, 30, 14, 40, { sh: 'plain', f: 'frank', z: 9, rot: -90 }),
      V('©1989 BOWMAN GUM, INC.', 135, 80, 30, 3.5, { f: 'narrow', z: 1.9, c: '#fbf8ef', legal: 1 })]) }));
  def('bowman', 1990, merge(BW9S, { st: '#c9c2ae',
    B: [B(0, 0, 140, 100, { bg: '#3aa0d8', mul: 1 }), B(2, 2, 136, 96, { bg: '#d4d0c4' }),
      B(2.5, 2.5, 13, 7, { bg: '#fbf8ef', bd: '.3cqw solid #1b1b1b' }), N(2.5, 2.5, 13, 7, { sh: 'plain', f: 'frank', z: 4.6 }),
      T('{NAME}  {PS}', 18, 2.5, 80, 7, { f: 'frank', z: 4.8, up: 1 }),
      T('{CITY}', 98, 2.5, 22, 3.5, { f: 'narrow', w: 700, z: 2.6, up: 1, al: 'r' }), T('{TEAM}', 98, 6, 22, 3.5, { f: 'narrow', w: 700, z: 2.6, up: 1, al: 'r' })].concat(bwShield(122, 2.5, 14, 13, '#2a6aa8'), [
      Bio(18, 10, 102, 7, [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS'], ['DRFT:', 'DRAFT']], [['ACQ:', 'ACQ'], ['BORN:', 'BORN']]], { f: 'narrow', w: 600, z: 2.2, up: 1, bf: 'mdy', bp: 1, st: 'full', htf: 'sp', df: 'hash' }),
      V('{PY} TEAM BREAKDOWN', 6, 32, 24, 4, { f: 'narrow', w: 700, z: 2.4 }),
      ['spl', 8, 17.5, 129, 80, { cols: BWCOLS, b: BWSB, p: BWSP, hdr: 'up', hh: 5.6, st1: '{PY} TOTALS', st2: 'CAREER TOTALS', cls: 'ruled', cb: '#fbf8ef', f: 'narrow', w: 700, z: 4.6 }],
      Bl(22, 50, 84, 30, { f: 'times', w: 700, z: 3.6, n: 2, rot: -8, noSplit: 1 }),
      V('©1990 THE TOPPS COMPANY, INC.', 138.6, 72, 40, 2.2, { f: 'narrow', z: 1.6, legal: 1 })]) }));
  def('bowman', 1991, merge(BW9S, { st: '#c9c2ae',
    B: [B(0, 0, 140, 100, { bg: '#48c26a', mul: 1 }), B(2, 2, 136, 96, { bg: '#d4d0c4' }),
      B(2.5, 2.5, 9, 13, { bg: '#fbf8ef', bd: '.3cqw solid #1b1b1b', rd: '0 0 1.5cqw 0' }), N(2.5, 3, 9, 12, { sh: 'plain', f: 'frank', z: 3.8, rot: -90 }),
      V('{PY} TEAM BREAKDOWN', 4.5, 44, 40, 4, { f: 'narrow', w: 700, z: 2.6 }),
      ['spl', 6.5, 2.5, 126, 70, { cols: BWCOLS, b: BWSB, p: BWSP, hdr: 'up', hh: 5, st1: '{PY} TOTALS', st2: 'CAREER TOTALS', cls: 'ruled', cb: '#fbf8ef', f: 'narrow', w: 700, z: 4.6 }],
      Bl(24, 30, 82, 30, { f: 'frank', z: 3.4, n: 2, rot: -6, noSplit: 1 })].concat(bwShield(3.5, 76, 16, 15, '#2a7a3a'), [
      T('{POS}', 24, 75, 40, 5, { f: 'frank', it: 1, z: 3.4, up: 1, ps: 'full' }), T('{FULLTEAM}', 64, 75, 66, 5, { f: 'frank', it: 1, z: 3.4, up: 1, al: 'r' }),
      T('{NAME}', 24, 80, 106, 8, { f: 'frank', z: 6.4, up: 1, al: 'r' }),
      Bio(24, 88.5, 106, 8, [[['', 'HW'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS'], ['DRFT:', 'DRAFT']], [['ACQ:', 'ACQ'], ['BORN:', 'BORN']]], { f: 'narrow', w: 600, z: 2.2, up: 1, bf: 'mdy', bp: 1, st: 'full', htf: 'sp', lb: 1, df: 'hash', cls: 'r' }),
      V('©1991 THE TOPPS COMPANY, INC.', 135.5, 38, 34, 2.4, { f: 'narrow', z: 1.6, legal: 1 })]) }));
  // 1992 on: a photograph beside the story and the last season and career totals (1993, 1995 from real backs)
  function BWm(y) {
    return { hz: 1, st: '#fbfaf6', ink: '#1b1b1b', ip: 'thirds', yr: 2, tm: 'nick', sure: y === 1993 || y === 1995 ? 'b' : 'c',
      note: 'the real backs print his minor league record, which the record here does not hold: his major league season and career instead',
      B: [T('{NAME}', 3, 2, 60, 12, { f: 'narrow', w: 700, z: 8, c: '#2a7a3a', up: 1 }), Mk(70, 2, 26, 7, { c: '#c8352b' }), T('{NO}', 96, 2, 10, 7, { f: 'frank', z: 4, c: '#c8352b' }),
        Bio(85, 9, 52, 17, [[['BORN:', 'BDATE']], [['', 'BPLACE']], [['HT:', 'HT'], ['WT:', 'WT']], [['BATS:', 'BATS'], ['THROWS:', 'THROWS']]], { f: 'grot', w: 700, z: 2.4, up: 1, bf: 'mdy', st: 'postal', htf: 'sp', cls: 'stack r' }),
        B(3, 15, 10, 70, { bg: '#f3cf3a' }), V('{TEAM}', 8, 50, 70, 10, { f: 'frank', z: 5, up: 1, ls: '.1em' }), Ph(14, 15, 50, 70, {}),
        B(53, 75, 10, 10, { bg: '#f3cf3a', rd: '50%' }), T('{PS}', 53, 75, 10, 10, { f: 'frank', z: 3.4, al: 'c' }),
        Bl(66, 28, 71, 36, { f: 'grot', z: 2.6, n: 3, al: 'l' }), T('MAJOR LEAGUE {ROLE} RECORD', 66, 65, 71, 3, { f: 'grot', w: 700, z: 2.2, dyn: 1 }),
        Tw(66, 68, 71, 15, { rows: ['{PY} TOTALS', 'CAREER TOTALS'], b: { k: 'G AB HR RBI SB SLG AVG', hd: 'G AB HR RBI SB SLG AVG' }, p: { k: 'W L ERA G IP SO BB', hd: 'W L ERA G IP SO BB' }, f: 'grot', w: 700, z: 2.6, cls: 'band' }),
        T('©' + y + ' The Topps Company, Inc.   Licensed by MLB & MLBPA', 3, 90, 134, 6, { f: 'grot', z: 2, al: 'c', legal: 1 })] };
  }
  range(1992, 2025).forEach(function (y) { def('bowman', y, BWm(y)); });

  // ── Upper Deck: white glossy backs with a second color photograph; the record in a strip (1989-1992), or under a
  // photograph that fills the back (1993 on)
  function UD(y) {
    var early = y <= 1992;
    if (early) return { st: '#fbfaf6', ink: '#1b1b1b', ip: 'mix', yr: 2, tm: 'nick', tot: 'TOTALS', sure: y === 1989 ? 'a' : 'b', note: y === 1989 ? '' : 'by the 1989 plan',
      B: [Ph(3, 15, 60, 115, {}), B(3, 3, 12, 10, { bg: '#fbfaf6', rd: '50%', bd: '.5cqw solid #4a5a50' }), T('{NO}', 3, 3, 12, 10, { f: 'grot', w: 700, z: 4, al: 'c' }),
        B(18, 3, 45, 10, { bg: '#d9d0b4', rd: 1 }), T('{FIRST}', 20, 3.3, 41, 4.5, { f: 'grot', w: 700, z: 3.4 }), T('{LAST}', 20, 7.5, 41, 5.5, { f: 'grot', w: 700, z: 4.6 }), Lg(66, 2, 31, 12, {}),
        B(5, 70, 56, 58, { bg: 'rgba(251,250,246,.86)', rd: 1 }), Bl(7, 71, 52, 56, { f: 'grot', z: 3, n: 4, al: 'l' }),
        B(64, 15, 33, 113, { bg: '#e3dcc2' }), ['tbl', 64.5, 15.5, 32, 112, { b: { k: 'y club G AB R H 2B 3B HR RBI SB AVG', hd: 'YR TEAM G AB R H 2B 3B HR RBI SB AVG' }, p: { k: 'y club G IP W L ER SO BB ERA', hd: 'YR TEAM G IP W L ER SO BB ERA' }, f: 'grot', w: 700, z: 2.6, turn: 1 }],
        B(40, 130, 20, 8, { bg: 'linear-gradient(115deg,#bfe3f0,#f6d4f0,#f9f1bf,#c4f0d0)', cp: 'polygon(50% 0,100% 50%,50% 100%,0 50%)' }), T('©' + y + ' The Upper Deck Co.', 62, 132, 35, 4, { f: 'grot', z: 1.8, legal: 1 })] };
    return { st: '#fbfaf6', ink: '#1b1b1b', ip: 'thirds', yr: 2, tm: 'nick', tot: 'TOTALS', sure: y <= 1995 ? 'b' : 'c', note: y <= 1995 ? '' : 'by the 1993-95 plan',
      B: [Ph(0, 0, 100, 108, {}), T('{NO}', 3, 3, 10, 5, { f: 'grot', w: 700, z: 3.4, c: '#fff' }), B(0, 106, 100, 34, { bg: '#fbfaf6' }),
        T('{NAME}', 3, 108, 94, 6, { f: 'grot', w: 700, z: 4, up: 1, ls: '.4em', al: 'c' }),
        Tb(3, 115, 94, 18, { b: { k: 'y club AVG G AB R H 2B 3B HR RBI BB SO SB', hd: 'YR TEAM AVG G AB R H 2B 3B HR RBI BB SO SB' }, p: { k: 'y club W L ERA G GS CG SHO SV IP PH ER BB SO', hd: 'YR TEAM W L ERA G GS CG SHO SV IP H ER BB SO' }, f: 'grot', w: 700, z: 2.4 }),
        B(3, 133, 7, 6, { bg: 'linear-gradient(115deg,#bfe3f0,#f6d4f0,#f9f1bf,#c4f0d0)', cp: 'polygon(50% 0,100% 50%,50% 100%,0 50%)' }), T('©' + y + ' The Upper Deck Company. Printed in U.S.A.', 12, 134, 85, 4, { f: 'grot', z: 1.8, legal: 1 })] };
  }
  range(1989, 2010).forEach(function (y) { def('upperdeck', y, UD(y)); });

  // ── Fleer ──────────────────────────────────────────────────────────────────────────────────────────────────
  // 1963: a green border round a cream panel, the story, the number on crossed bats, the record down the card
  def('fleer', 1963, { st: '#d9d4c4', ink: '#1b1b1b', ip: 'whole', sure: 'a',
    B: [B(0, 0, 100, 140, { bg: '#a8cf6a', mul: 1 }), B(5, 5, 90, 130, { bg: '#f4efdc' }), T('{NAME}', 8, 6, 84, 7, { f: 'narrow', w: 700, z: 5.4, c: '#2a7a3a', up: 1, al: 'c' }),
      T('{FULLTEAM}—{POS}', 8, 13, 84, 4, { f: 'narrow', w: 700, z: 3, al: 'c' }),
      Bio(8, 17, 84, 7, [[['Ht:', 'HT'], ['Wt:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']], [['Born:', 'BDATE']]], { f: 'narrow', z: 2.6, bf: 'short', htf: 'colon', cls: 'c' }),
      Bl(8, 25, 84, 55, { f: 'roman', z: 3.4 }), N(38, 82, 24, 14, { sh: 'ball', f: 'frank', z: 4.6 }),
      T('MAJOR LEAGUE RECORD', 8, 97, 84, 4, { f: 'narrow', w: 700, z: 3, c: '#2a7a3a', al: 'c' }),
      Tw(8, 102, 84, 32, { vt: 1, rows: ['{PY}', 'LIFE'], b: { k: 'G AB R H 2B 3B HR SB RBI AVG', hd: 'Games Times_at_Bat Runs Hits 2_Base_Hits 3_Base_Hits Home_Runs Stolen_Bases Runs_Batted_In Average' }, p: { k: 'G IP W L PCT SO BB ERA', hd: 'Games Innings_Pitched Won Lost Pct. Strikeouts Walks E.R.A.' }, f: 'cond', z: 3, cls: 'dots' }),
      T('©FRANK H. FLEER CORP.   PRINTED IN U.S.A.', 8, 134.5, 84, 3, { f: 'narrow', z: 2, al: 'c', legal: 1 })] });
  // 1981 on: upright, a head shot, the name in boxes, the record with every season, the story (1991 from Tim's card;
  // the other years by its plan in each year's color)
  function FL(y, band) {
    return { st: '#fbfaf6', ink: '#1b1b1b', ip: y < 1992 ? 'mix' : 'thirds', yr: 2, tm: 'nick', tmUp: false, tot: 'M.L. Totals', sure: y === 1991 ? 'a' : 'c', note: y === 1991 ? '' : 'by the 1991 plan',
      B: [B(0, 0, 100, 140, { bg: band, mul: 1 }), B(64, 1.6, 31, 8.4, { bg: '#2a5bb0' }), T('{NO}', 64, 1.6, 31, 8.4, { f: 'frank', z: 6, c: '#fff', al: 'c' }),
        Ph(7, 10, 55, 56, { rd: '50%', sh: '0 0 0 .6cqw #2a5bb0' }),
        B(64, 14, 31, 8, { bg: '#f6b400', bd: '.4cqw solid #1b1b1b' }), T('{FIRST}', 65, 14, 29, 8, { f: 'narrow', w: 700, z: 4.2, up: 1, al: 'c' }),
        B(64, 25, 31, 9, { bg: '#f6b400', bd: '.4cqw solid #1b1b1b' }), T('{LAST}', 65, 25, 29, 9, { f: 'narrow', w: 700, z: 4.4, up: 1, al: 'c', sfx: 'comma' }),
        B(72, 37, 15, 15, { bg: '#fff', rd: '50%' }), Lg(73, 38.5, 13, 12, {}),
        Bio(52, 54, 43, 11, [[['Height', 'HT'], ['Weight', 'WT']], [['Bats', 'BT']], [['Born', 'BORN']]], { f: 'grot', z: 2.2, bf: 'mdy', bp: 1, st: 'postal', htf: 'sp', cls: 'r' }),
        B(7, 66, 88, 1.5, { bg: '#2a5bb0' }), B(7, 68, 88, 26, { bg: '#fff' }),
        Tb(8, 68.5, 87, 25.5, { b: { k: 'y club AVG G AB R H 2B 3B HR RBI BB SO SB', hd: 'Yr Club Avg G AB R H 2B 3B HR RBI BB SO SB' }, p: { k: 'y club W L ERA G GS CG SHO SV IP PH R ER BB SO', hd: 'Yr Club W L ERA G GS CG SHO SV IP H R ER BB SO' }, f: 'grot', w: 400, z: 2.6, cls: 'zebra' }),
        B(7, 95.5, 88, 32, { bg: '#fff' }), Bl(8, 96.5, 86, 30, { f: 'times', w: 400, z: 3.6, join: ' . . . ', al: 'l', n: 4 })] };
  }
  var FLC = { 1981: '#e8e4d8', 1982: '#e8e4d8', 1983: '#d8d4c8', 1984: '#e0e6ec', 1985: '#d8dde6', 1986: '#e3e3e3', 1987: '#d6e2ef', 1988: '#e4e4e4', 1989: '#ecebe4', 1990: '#e8e4d8',
    1991: '#f5e400', 1992: '#e1ecd8', 1993: '#dfe4ec', 1994: '#e8e4d8', 1995: '#e6ecd6', 1996: '#e4e4e4', 1997: '#e8e4d8', 1998: '#e4e4e4', 1999: '#e8e4d8', 2000: '#e4e4e4',
    2001: '#e8e4d8', 2002: '#e4e4e4', 2003: '#e8e4d8', 2004: '#e4e4e4', 2005: '#e8e4d8', 2006: '#e4e4e4', 2007: '#e8e4d8' };
  Object.keys(FLC).forEach(function (y) { def('fleer', +y, FL(+y, FLC[y])); });

  // ── Score: upright white backs with a color photograph, the record with every season, a long story (1989 from Tim's
  // card, 1988 from a real back, 1990-1998 by the 1989 plan)
  function SC(y) {
    var o = '#e8532a', bl = '#2546a0';
    return { st: '#fbfaf6', ink: '#1b1b1b', ip: 'mix', yr: 4, tm: 'nick', tot: 'CAREER TOTALS', sure: y === 1989 ? 'a' : y === 1988 ? 'b' : 'c', note: y > 1989 ? 'by the 1989 plan' : '',
      B: [B(3, 1.5, 94, 137, { bd: '.4cqw solid ' + o }), Lg(4, 4, 21.5, 21, { kind: 'word' }), T('{NO}', 28.7, 5.5, 12, 4.5, { f: 'frank', z: 4, c: bl, dyn: 1 }),
        B(27, 12, 13, 1, { bg: o }), B(27, 13.8, 13, 1, { bg: o }), B(27, 15.6, 13, 1, { bg: o }),
        T('{FIRST}', 5, 24, 35.4, 6, { f: 'narrow', w: 700, z: 4.8, c: bl, up: 1, al: 'c' }), T('{LAST}', 5, 30, 35.4, 6, { f: 'narrow', w: 700, z: 4.8, c: bl, up: 1, al: 'c' }),
        B(4.4, 36.4, 36.6, 4.4, { bg: o }), T('{POS}', 4.4, 36.4, 36.6, 4.4, { f: 'narrow', w: 700, z: 3, c: '#fff', up: 1, al: 'c', ps: 'infield' }),
        Bio(4.4, 41.6, 36.6, 11.8, [[['Bats:', 'BATS'], ['Throws:', 'THROWS']], [['Wt.:', 'WT'], ['Ht.:', 'HT']], [['Born:', 'BDATE']], [['', 'BPLACE']]], { f: 'grot', z: 2.4, c: bl, bf: 'long', st: 'full', htf: 'sp', cls: 'c' }),
        B(4.4, 62.6, 36.6, 7, { bg: o }), Mk(6, 62.6, 33, 7, { c: '#fff', t: 'SCORE', f: 'frank', z: 4.4, it: 1 }),
        Ph(41.2, 3.9, 54, 65.7, {}),
        T('MAJOR LEAGUE {ROLE} RECORD', 4, 71.4, 91, 3, { f: 'grot', w: 700, z: 2.4, c: bl, al: 'c', dyn: 1 }),
        Tb(4, 74.5, 91, 31.5, { b: { k: 'y club AVG G AB R H 2B 3B HR RBI SB', hd: 'YEAR TEAM BA G AB R H 2B 3B HR RBI SB' }, p: { k: 'y club W L ERA G CG IP PH R ER BB SO', hd: 'YEAR TEAM W L ERA G CG IP H R ER BB SO' }, f: 'grot', w: 700, z: 2.6, cls: 'score' }),
        Bl(4, 107, 91, 28, { f: 'times', w: 400, z: 3.6, n: 4, al: 'l' }), T('© ' + y + ' SCORE, PRTD. IN U.S.A.', 4, 136, 50, 2, { f: 'grot', z: 1.6, legal: 1 })] };
  }
  range(1988, 1998).forEach(function (y) { def('score', y, SC(y)); });

  // ── Donruss: 1981 (the career highlights by year, the last season and lifetime), then 1982-1990 the last two seasons
  // and career with the contract line (1984 and 1988 from real backs); 1991 on by that plan
  def('donruss', 1981, { st: '#fbfaf6', ink: '#1b1b1b', ip: 'whole', sure: 'a',
    B: [B(5, 2, 90, 30, { bg: '#e0457a' }), T('FIRST EDITION COLLECTOR SERIES', 8, 4, 84, 8, { f: 'frank', z: 4, c: '#fff', al: 'c' }), T('{NO}', 10, 22, 15, 6, { f: 'frank', z: 4, c: '#fff' }),
      T('© 1981 DONRUSS', 70, 22, 25, 6, { f: 'grot', z: 2.4, c: '#fff', al: 'r', legal: 1 }),
      T('{GIVEN}', 8, 33, 84, 4, { f: 'grot', w: 700, z: 3.2, up: 1, al: 'c' }),
      Bio(8, 37, 84, 6, [[['Born:', 'BORN']], [['Height:', 'HT'], ['Weight:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']]], { f: 'grot', z: 2.4, bf: 'short', bp: 1, st: 'old', htf: 'sp', cls: 'c' }),
      T('CAREER HIGHLIGHTS', 8, 44, 84, 4, { f: 'grot', w: 700, z: 3, c: '#e0457a', al: 'c' }), Hl(8, 48, 84, 50, { mode: 'list', n: 3, f: 'grot', z: 3, alt: 'story' }),
      T('MAJOR LEAGUE {ROLE} RECORD', 8, 103, 84, 4, { f: 'grot', w: 700, z: 3, c: '#e0457a', al: 'c', dyn: 1 }),
      Tw(8, 107, 84, 15, { rows: ['{PY}', 'LIFETIME'], cls: 'ruled', b: { k: 'G AB R H 2B 3B HR RBI AVG', hd: 'GAMES AT_BATS RUNS HITS 2B 3B HR RBI AVG' }, p: { k: 'G IP W L SO BB ERA', hd: 'GAMES IP WON LOST SO BB ERA' }, f: 'grot', w: 700, z: 2.6 })] });
  var DRC = { 1982: '#d9c08a', 1983: '#e7b24f', 1984: '#7fd08a', 1985: '#e6b6c8', 1986: '#8fb6e6', 1987: '#f0c060', 1988: '#45b5d6', 1989: '#e8875a', 1990: '#e04b5a' };
  function DR(y, col) {
    return { hz: 1, st: '#fbfaf6', ink: '#1b1b1b', ip: 'mix', yr: 4, tm: 'nick', tmUp: false, tot: 'Career', lead: { star: 1 }, sure: y === 1984 || y === 1988 ? 'b' : 'c',
      note: 'the contract status line is not in the record; how he was acquired is, where known',
      B: [B(0, 0, 140, 100, { bg: col, mul: 1 }), B(3, 3, 12, 12, { bg: '#fff', rd: '50%', bd: '.6cqw solid #1b1b1b' }), T('{NO}', 3, 3, 12, 12, { f: 'frank', z: 4.2, al: 'c' }),
        T('{GIVEN}', 17, 2, 118, 7, { f: 'frank', z: 4.8, up: 1, al: 'c' }),
        Bio(30, 9, 75, 9, [[['Born:', 'BORN']], [['Ht.:', 'HT'], ['Wgt.:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS']]], { f: 'grot', w: 700, z: 2.5, bf: 'long', bp: 1, st: 'old', htf: 'sp', cls: 'c' }),
        T('©' + (y - 1) + ' DONRUSS Printed in USA', 110, 9, 27, 6, { f: 'grot', z: 1.8, wrap: 1, legal: 1 }),
        B(5, 20, 130, 5, { bg: '#fff' }), T('RECENT MAJOR LEAGUE PERFORMANCE', 6, 20, 90, 5, { f: 'frank', z: 3.2 }), T('*Denotes Led League', 100, 20, 34, 5, { f: 'grot', z: 2.2, al: 'r' }),
        B(5, 25, 130, 24, { bg: '#fff' }), ['tbl', 6, 25.5, 128, 23, { last: 2, star: 1, b: { k: 'y club AVG G AB H R 2B 3B HR RBI SB BB SO', hd: 'Year Team_Name Bat._Avg. Games At_Bat Hits Runs 2B 3B HR RBI Steal Walk SO' }, p: { k: 'y club ERA G IP PH R ER BB SO CG SHO SV W L', hd: 'Year Team_Name ERA Games Inn._Pitched Hits Runs Er._Runs Walks Strike_Outs Comp._Games Shut_Outs Save Won Lost' }, f: 'grot', w: 700, z: 2.6 }],
        Bio(5, 50, 130, 8, [[['How Acquired:', 'ACQ'], ['Drafted:', 'DRAFT']]], { f: 'grot', w: 700, z: 2.4, df: 'hash', af: 'with' }),
        T('CAREER HIGHLIGHTS', 30, 58, 80, 6, { f: 'frank', z: 3.8, al: 'c' }), Bl(5, 64, 130, 32, { f: 'grot', w: 700, z: 3, join: '... ', n: 4 })] };
  }
  Object.keys(DRC).forEach(function (y) { def('donruss', +y, DR(+y, DRC[y])); });
  range(1991, 2005).concat(range(2014, 2025)).forEach(function (y) { def('donruss', y, merge(DR(y, ['#3a6fb0', '#c8352b', '#2a7a3a', '#5a3a8a', '#1b1b1b'][y % 5]), { sure: 'c', note: 'by the 1982-1990 plan' })); });

  // ── SkyBox 1997-2000, from four real backs of each set on TCDB (2026-12-03; the fronts are designs/skybox.js)
  var SKYL = function (y) { return '©' + y + ' FLEER/SKYBOX INTERNATIONAL LP. PRINTED IN U.S.A.'; };
  var SKB = { k: 'y club AVG G AB R H 2B 3B HR RBI SB', hd: 'YR CLUB BA G AB R H 2B 3B HR RBI SB' },
    SKP = { k: 'y club W L ERA G GS CG SV IP PH BB SO', hd: 'YR CLUB W L ERA G GS CG SV IP H BB SO' };
  // 1997 E-X2000: the front's foil burst again, a second photo in a white-framed window with the team's mark at its
  // lower left and the number in the foil at the top right; the name in spaced capitals on a dark strip, the facts in
  // one line, last season and the major league totals on a pale panel, the legal lines and the marks at the foot
  def('skybox', 1997, { st: '#2a1650', ink: '#fff', ip: 'thirds', yr: 4, tm: 'nick', tmUp: false, tot: 'MLB TOTALS', sure: 'a',
    B: [B(0, 0, 100, 140, { bg: 'repeating-conic-gradient(from 0deg at 50% 112%,rgba(255,255,255,.13) 0 1.2deg,rgba(255,255,255,0) 1.2deg 2.6deg),conic-gradient(from 200deg at 50% 112%,rgba(255,120,200,.3),rgba(120,220,255,.3),rgba(255,240,140,.28),rgba(200,120,255,.3),rgba(255,120,200,.3)),radial-gradient(ellipse 85% 75% at 50% 112%,#fff8e8 0%,t1 34%,#1c0f3a 100%)' }),
      T('{NO}', 76, 1.5, 18, 7, { f: 'frank', z: 4.6, c: '#fff', al: 'r' }),
      B(9, 9, 82, 86, { bg: '#fff', sh: '0 .8cqw 1.8cqw rgba(0,0,0,.45)' }), Ph(10, 10, 80, 84, {}), Lg(12, 80, 15, 12),
      B(5, 97, 90, 7, { bg: 'rgba(12,8,24,.78)' }), T('{NAME}', 5, 97, 90, 7, { f: 'frank', z: 4.8, c: '#fff', up: 1, al: 'c', ls: '.22em' }),
      Bio(5, 104.5, 90, 5, [[['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS'], ['BORN:', 'BORN']]], { f: 'grot', w: 700, z: 2, c: '#fff', up: 1, bf: 'slash', bp: 1, st: 'postal', htf: 'sp' }),
      B(5, 110, 90, 14, { bg: 'rgba(255,255,255,.82)' }), Tb(6, 110.5, 88, 13, { last: 1, b: SKB, p: SKP, f: 'grot', w: 700, z: 2.6, c: '#1b1b1b' }),
      T(SKYL(1997), 5, 126, 60, 8, { f: 'grot', z: 1.6, wrap: 1, legal: 1 }), Mk(70, 127, 25, 7, { c: '#fff', f: 'frank', z: 3.2 })] });
  // 1998 Dugout Axcess: a column in the team's color at the left with the team's mark, the name set on end in large
  // serif type and the facts and record on end beside it; a second photo at the right with the number on a black tab
  // at its top right and, at the foot, a white panel of words about him (a teammate's quote on the real card: here a
  // true fact from his record)
  def('skybox', 1998, { st: '#f4f4f2', ink: '#1b1b1b', ip: 'thirds', yr: 4, tm: 'nick', tot: 'MLB Totals', sure: 'a', note: 'the real panel is a quote from another player; here true facts from his record',
    B: [Ph(36, 0, 64, 140, {}), B(0, 0, 37, 140, { bg: 't1' }), Lg(2, 2, 12, 11),
      V('{NAME}', 9.5, 62, 70, 12, { f: 'roman', w: 700, z: 8.4, c: 'i1' }),
      Bio(32.5 - 50, 70 - 2.5, 100, 5, [[['Ht:', 'HT'], ['Wt:', 'WT'], ['Bats:', 'BATS'], ['Throws:', 'THROWS'], ['Born:', 'BORN']]], { f: 'grot', w: 700, z: 2, c: 'i1', bf: 'slash', bp: 1, st: 'postal', htf: 'sp', rot: -90 }),
      Tb(23 - 63, 70 - 7.5, 126, 15, { last: 2, b: { k: 'y club G AB R H 2B 3B HR RBI SB AVG', hd: 'YEAR CLUB G AB R H 2B 3B HR RBI SB BA' }, p: { k: 'y club W L PCT ERA G GS CG SV IP PH BB SO', hd: 'YEAR CLUB W L PCT ERA G GS CG SV IP H BB SO' }, f: 'grot', w: 700, z: 2.4, c: 'i1', rot: -90 }),
      B(86, 3, 10, 7, { bg: '#111' }), T('{NO}', 86, 3, 10, 7, { f: 'frank', z: 3.8, c: '#fff', al: 'c' }),
      B(52, 98, 46, 32, { bg: '#fff', sh: '0 0 0 .3cqw #111', zi: 2 }), Bl(54, 99.5, 42, 29, { f: 'grot', w: 700, it: 1, z: 2.8, n: 3 }),
      Mk(1, 112, 14, 6, { c: 'i1', f: 'frank', z: 2.8, rot: -90 }), T(SKYL(1998), 38, 131, 60, 7, { f: 'grot', z: 1.6, wrap: 1, legal: 1, c: '#fff' })] });
  // 1999 Premium: a close-up portrait in sepia to the card's edges, the last name in huge red capitals across the top,
  // the first name in white under it; the record down the card on end at the left, the facts at the lower left beside
  // the team's mark, the number on a white tab at the bottom left
  def('skybox', 1999, { st: '#1d140e', ink: '#fff', ip: 'thirds', yr: 4, tm: 'nick', tot: 'MLB TOTALS', sure: 'a', note: 'the uniform number on a red tab is left out (the record has none)',
    B: [Ph(0, 0, 100, 140, { f: 'sepia(.85) contrast(1.15) brightness(.82)' }), B(0, 0, 100, 140, { bg: 'linear-gradient(90deg,rgba(20,12,8,.78),rgba(20,12,8,.25) 55%,rgba(20,12,8,0)),linear-gradient(180deg,rgba(20,12,8,.55),rgba(20,12,8,0) 30%)', zi: 2 }),
      T('{LAST}', 3, 2, 94, 17, { f: 'heavy', z: 15, c: '#e8281e', up: 1 }), T('{FIRST}', 4, 18, 60, 8, { f: 'heavy', z: 6.4, c: '#fff', up: 1 }),
      Tb(22 - 42, 68 - 17, 84, 34, { b: { k: 'y club G AB R H 2B 3B HR RBI SB AVG', hd: 'YEAR TEAM G AB R H 2B 3B HR RBI SB AVG' }, p: { k: 'y club W L ERA G GS CG SV IP PH BB SO', hd: 'YEAR TEAM W L ERA G GS CG SV IP H BB SO' }, f: 'cond', z: 2.8, c: '#fff', rot: -90 }),
      Lg(4, 108, 13, 13), Bio(19, 110, 40, 18, [[['BORN:', 'BORN']], [['HT:', 'HT']], [['WT:', 'WT']], [['BATS:', 'BATS']], [['THROWS:', 'THROWS']]], { f: 'grot', w: 700, z: 2.2, c: '#fff', up: 1, bf: 'slash', bp: 1, st: 'postal', htf: 'sp' }),
      B(4, 130, 11, 6, { bg: '#fff' }), T('{NO}', 4, 130, 11, 6, { f: 'frank', z: 3.6, c: '#111', al: 'c' }),
      T(SKYL(1999), 18, 129, 54, 8, { f: 'grot', z: 1.6, wrap: 1, legal: 1 }), Mk(74, 130, 22, 6, { c: '#fff', f: 'frank', z: 3 })] });
  // 2000: a white card, a second photo melting into a smoky tan glow, the number in italic at the top right, the facts
  // at the left and the team's mark at the right under the photo; the name in orange italic Roman capitals, the record
  // under an orange rule with the totals, the legal lines and the marks at the foot
  def('skybox', 2000, { st: '#fbfaf6', ink: '#1b1b1b', ip: 'thirds', yr: 4, tm: 'nick', tmUp: false, tot: 'MLB TOTALS', sure: 'a',
    B: [Ph(8, 4, 84, 78, {}), B(6, 2, 88, 82, { bg: 'radial-gradient(ellipse 50% 50% at 50% 48%,rgba(251,250,246,0) 55%,rgba(214,150,108,.55) 74%,#fbfaf6 96%)', zi: 2 }),
      T('{NO}', 78, 2.5, 17, 8, { f: 'times', it: 1, w: 700, z: 5.4, al: 'r' }),
      Bio(4, 64, 46, 17, [[['BORN:', 'BORN']], [['HT:', 'HT'], ['WT:', 'WT']], [['BATS:', 'BATS']], [['THROWS:', 'THROWS']]], { f: 'grot', w: 700, z: 2.3, up: 1, bf: 'slash', bp: 1, st: 'postal', htf: 'sp', al: 'r' }),
      Lg(55, 68, 14, 13), T('{NAME}', 5, 84, 90, 8, { f: 'times', it: 1, w: 700, z: 6.4, up: 1, c: '#e0782e', ls: '.04em' }),
      B(5, 92.5, 90, .4, { bg: '#e0782e' }), Tb(5, 93, 90, 30, { b: { k: 'y club G AB R H 2B 3B HR RBI AVG', hd: 'YEAR TEAM G AB R H 2B 3B HR RBI AVG' }, p: { k: 'y club W L ERA G SV IP PH BB SO', hd: 'YEAR TEAM W L ERA G SV IP H BB SO' }, f: 'grot', w: 700, z: 2.6 }),
      T(SKYL(2000), 5, 126, 60, 10, { f: 'grot', z: 1.6, wrap: 1, legal: 1 }), Mk(70, 129, 25, 7, { c: '#c8352b', f: 'frank', z: 3.2 })] });

  // ── The other modern makers (Ultra, Flair, SP, Collector's Choice, SkyBox, Diamond Kings, Pinnacle, Select, Studio,
  // Leaf, Sportflics, Pacific): no back of theirs could be gathered, so each is drawn by the plan of its era's photo
  // backs (a second photograph, the record with every season, the story) in the maker's own colors, rated c
  var MOD = { ultra: ['#1b2a4a', '#c9a33a'], flair: ['#2a1b1b', '#c9a33a'], sp: ['#1b1b1b', '#b3261e'], cc: ['#1f3f78', '#e9e4d6'], skybox: ['#0f2a5a', '#5ab0e0'],
    dk: ['#5a1b2a', '#c9a33a'], pinnacle: ['#1b1b1b', '#3aa0b5'], select: ['#1b2a4a', '#9aa3b4'], studio: ['#2a2420', '#d9c08a'], leaf: ['#2a5a2a', '#c9a33a'],
    sportflics: ['#1b3a7a', '#e04b5a'], pacific: ['#1b4a6a', '#e0b23a'] };
  function MODx(mk, y) {
    var a = MOD[mk], dark = a[0], acc = a[1];
    return { st: '#fbfaf6', ink: '#1b1b1b', ip: y < 1992 ? 'mix' : 'thirds', yr: 2, tm: 'nick', tot: 'MAJ. LEA. TOTALS', sure: 'c', note: 'by its era’s photo-back plan in ' + mk + '’s colors (no back of the maker to compare)',
      B: [B(0, 0, 100, 140, { bg: dark }), Ph(4, 4, 92, 58, {}), B(4, 56, 92, 10, { bg: 'linear-gradient(0deg,' + dark + ',transparent)' }),
        T('{NAME}', 6, 56, 70, 8, { f: 'frank', z: 5.2, c: '#fff', up: 1 }), T('{NO}', 80, 56, 14, 8, { f: 'frank', z: 4.4, c: acc, al: 'r' }),
        Bio(6, 64, 88, 8, [[['', 'POS'], ['HT:', 'HT'], ['WT:', 'WT'], ['BATS:', 'BATS'], ['THROWS:', 'THROWS']], [['BORN:', 'BORN']]], { f: 'grot', w: 700, z: 2.4, c: '#fff', up: 1, bf: 'mdy', bp: 1, st: 'postal', htf: 'sp' }),
        B(4, 73, 92, 36, { bg: '#fbfaf6', rd: 1 }), Tb(5, 73.5, 90, 35, { b: C.b85, p: C.p85, f: 'grot', w: 700, z: 2.5, cls: 'rule' }),
        Bl(5, 110, 90, 22, { f: 'grot', z: 2.8, c: '#fff', n: 3, al: 'l' }), Mk(6, 133, 30, 5, { c: acc, f: 'frank', z: 3.6 }), T('©' + y + ' ' + ((root.WaxDesigns && root.WaxDesigns.MAKERS[mk] || {}).name || mk), 40, 133.5, 56, 4, { f: 'grot', z: 1.8, c: '#fff', al: 'r', legal: 1 })] };
  }

  // ── Before 1950: the gum and tobacco backs, with no record: his story and the set's own printed words
  function oldText(mk, y, o) {
    return { st: o.st || '#e6dcc2', ink: o.ink || '#1b1b1b', ip: 'whole', sure: o.sure || 'b', note: o.note || '', nmax: { goudey: 240, playball: 240, diamondstars: 240, crackerjack: 176, leaf: 98 }[mk],
      B: (o.head || []).concat([Bl(o.bx || 6, o.by || 22, o.bw || 88, o.bh || 56, { f: o.bf || 'roman', z: 3.6, n: 5, lh: 1.18 })]).concat(o.foot || []) };
  }
  // Goudey 1933, 1934, 1938 and its other years: the number, the name in heavy capitals, the club, the story, BIG
  // LEAGUE CHEWING GUM
  var GG = '#3e8a43';
  function goudey(y) {
    var by = y === 1934 ? '1934 Series' : '';
    var head = [T('— No. {NO} —' + (by ? ' ' + by : ''), 20, 3, 60, 5, { f: 'roman', z: 3.2, al: 'c', c: GG, dyn: 1 }), T('{NAME}', 5, 9, 90, 7, { f: 'frank', z: 4.8, up: 1, al: 'c', c: GG }),
      T('{FULLTEAM}', 20, 16.5, 60, 5, { f: 'roman', w: 700, z: 3.2, up: 1, al: 'c', c: GG })];
    var foot = [B(5, 80, 90, 1, { bg: GG }), B(5, 81.6, 90, .5, { bg: GG }),
      T('This is one of a series of 240 Baseball Stars', 5, 84, 90, 5, { f: 'roman', it: 1, z: 3.2, al: 'c', c: GG }),
      T('BIG LEAGUE', 5, 90, 90, 15, { f: 'frank', z: 12, al: 'c', c: GG, ls: '.08em' }), T('CHEWING GUM', 5, 105, 90, 10, { f: 'frank', z: 7.4, al: 'c', c: GG }),
      T('GOUDEY GUM CO. BOSTON', 5, 118, 90, 6, { f: 'roman', w: 700, z: 3.4, al: 'c', c: GG, legal: 1 })];
    if (y === 1938) head.push(Bio(5, 22, 90, 14, [[['Born:', 'BORN']], [['Bats:', 'BATS'], ['Throws:', 'THROWS']], [['Height:', 'HT'], ['Weight:', 'WT']]], { f: 'roman', z: 3, c: GG, bf: 'long', bp: 1, st: 'old', htf: 'ft', cls: 'c' }));
    return merge(oldText('goudey', y, { st: '#ece4cc', ink: GG, head: head, foot: foot, by: y === 1938 ? 37 : 23, bh: y === 1938 ? 41 : 55, sure: y === 1933 || y === 1938 ? 'a' : y === 1934 ? 'b' : 'c',
      note: y === 1934 ? 'the real backs are Lou Gehrig’s words about the man; here his own record instead' : y === 1935 ? 'the real back is a puzzle piece; drawn here as the 1933 back' : y === 1936 ? 'the real back is a game card; drawn here as the 1933 back' : '' }), {});
  }
  range(1933, 1941).forEach(function (y) { def('goudey', y, goudey(y)); });
  // Play Ball 1939-1941: the number and the full name, the club, the facts in italic labels, the story, PLAY BALL
  [1939, 1940, 1941].forEach(function (y) {
    def('playball', y, oldText('playball', y, { st: '#e3d6b6', sure: y === 1939 ? 'c' : 'a',
      head: [T('{NO}. {GIVEN}', 5, 3, 90, 5, { f: 'frank', z: 3.8, up: 1, al: 'c', dyn: 1 }), T('{POS}   {FULLTEAM}', 10, 9, 80, 4, { f: 'roman', z: 3, al: 'c', ps: 'fielder' }),
        Bio(5, 13, 90, 12, [[['Born:', 'BORN']], [['Bats:', 'BATS'], ['Throws:', 'THROWS']], [['Height:', 'HT'], ['Weight:', 'WT']]], { f: 'roman', z: 3, bf: 'long', bp: 1, st: 'old', htf: 'ft', cls: 'c', lc: '#1b1b1b' })],
      by: 26, bh: 80, foot: [T('PLAY BALL', 5, 109, 90, 10, { f: 'frank', z: 8, al: 'c' }), Ad(8, 119, 84, 16, { t: 'A pictorial news record of America’s favorite sport. GUM, INC., Phila., Pa.', f: 'roman', z: 3, al: 'c' })] }));
  });
  // Diamond Stars 1934-1936: the series line, a playing tip (here his own story), the name run into his facts
  [1934, 1935, 1936].forEach(function (y) {
    var c0 = y === 1934 ? '#2a7a3a' : '#1f4e9a';
    def('diamondstars', y, oldText('diamondstars', y, { st: '#ece4cc', ink: c0, sure: 'b', note: 'the real backs are a playing tip in which the man is the example; here his own record',
      head: [T('DIAMOND STARS, No. {NO}', 5, 3, 90, 6, { f: 'roman', w: 700, z: 3.6, al: 'c', ls: '.12em', dyn: 1 })], by: 11, bh: 70,
      foot: [Bio(5, 86, 90, 26, [[['', 'POS'], ['', 'TEAM']], [['Born', 'BORN']], [['Height', 'HT'], ['Weight', 'WT']], [['Bats', 'BATS'], ['Throws', 'THROWS']]], { f: 'roman', z: 3, bf: 'long', bp: 1, st: 'old', htf: 'ft', cls: 'c' }),
        T('One of 240 major league players with playing tips. ©' + y + ' National Chicle Co. Cambridge, Mass.', 5, 120, 90, 12, { f: 'roman', z: 2.8, al: 'c', wrap: 1, legal: 1 })] }));
  });
  // Cracker Jack 1914-1915: the number, the biography, the offer
  [1914, 1915].forEach(function (y) {
    def('crackerjack', y, oldText('crackerjack', y, { st: '#e8dcb8', ink: y === 1914 ? '#7a3a2a' : '#1b1b1b', sure: 'a', head: [T('{NO}', 40, 3, 20, 5, { f: 'roman', w: 700, z: 4, al: 'c', dyn: 1 })], by: 9, bh: 62,
      foot: [B(8, 73, 84, .5, { bg: 'currentColor' }), Ad(8, 75, 84, 55, { t: 'This is one of a series of colored pictures of famous Ball Players and Managers in the American, National and Federal Leagues. ' + (y === 1914 ? '144 pictures in all.' : '176 pictures in all. Send 100 Cracker Jack coupons or 1 coupon and 25c for the album.') + ' THE RUECKHEIM BROS. & ECKSTEIN, CHICAGO.', f: 'roman', z: 3.2, al: 'c' })] }));
  });
  // T205 1911: the name, his story, three seasons, the brand
  def('t205', 1911, oldText('t205', 1911, { st: '#ece2c6', ink: '#2a3a2a', sure: 'a', head: [B(3, 2, 94, 136, { bd: '.4cqw solid currentColor' }), T('{NAME}', 5, 3, 90, 5, { f: 'roman', w: 700, z: 3.2, up: 1, al: 'c' })], by: 9, bh: 56,
    foot: [['tbl', 20, 66, 60, 13, { last: 3, tot: false, b: { k: 'y G AVG', hd: '- G. B.' }, p: { k: 'y G W L PCT', hd: '- G. W. L. PCT.' }, f: 'roman', z: 2.8 }],
      Ad(5, 82, 90, 52, { t: 'BASE BALL SERIES 400 DESIGNS — SWEET CAPORAL CIGARETTES — The Standard for Years — FACTORY No. 25, 2nd DIST. N. Y.', f: 'times', z: 4, al: 'c' })] }));
  // T207 1912: the name, his story, the brand
  def('t207', 1912, oldText('t207', 1912, { st: '#ece2c6', sure: 'a', head: [T('{NAME}', 10, 10, 80, 6, { f: 'roman', w: 700, z: 4, al: 'c' })], by: 18, bh: 70,
    foot: [T('RECRUIT', 8, 95, 84, 16, { f: 'frank', z: 12, al: 'c' }), T('LITTLE CIGARS', 8, 112, 84, 8, { f: 'roman', w: 700, z: 5, al: 'c' }), T('FACTORY No. 240, 1ST DIST. PA.', 8, 122, 84, 6, { f: 'roman', z: 3, al: 'c', legal: 1 })] }));
  // T206 1909-1911: a brand's advertisement only, no player text
  [1909, 1910, 1911].forEach(function (y) {
    def('t206', y, { st: '#f1ead6', ink: '#1f3f8a', sure: 'a', note: 'Piedmont’s back (the brands varied card by card)',
      B: [B(6, 6, 88, 128, { bd: '.6cqw double #1f3f8a' }), T('BASE BALL SERIES', 10, 14, 80, 8, { f: 'roman', w: 700, z: 5, al: 'c' }), T(y === 1909 ? '150 SUBJECTS' : '350 SUBJECTS', 10, 23, 80, 7, { f: 'roman', w: 700, z: 4.4, al: 'c' }),
        T('Piedmont', 5, 48, 90, 28, { f: 'script', z: 20, al: 'c', rot: -12 }), T('THE CIGARETTE OF QUALITY', 10, 84, 80, 8, { f: 'roman', w: 700, z: 4, al: 'c' }),
        T('FACTORY No. 25, 2nd DIST. VIRGINIA', 10, 120, 80, 6, { f: 'roman', z: 3.2, al: 'c', legal: 1 })] });
  });
  // Old Judge (Goodwin & Co.) 1887-1890: the Champions checklist back
  range(1887, 1890).forEach(function (y) {
    def('oldjudge', y, { st: '#c9b48c', ink: '#2a2015', sure: 'b', note: 'most Old Judge photographs have blank backs; this is Goodwin’s Champions back',
      B: [T('CHAMPIONS', 5, 4, 90, 8, { f: 'roman', w: 700, z: 6, al: 'c', ls: '.3em' }), Ad(8, 14, 84, 104, { t: 'Base Ball, Billiards, Pugilists, Oarsmen, Wrestlers, Jockeys, Pedestrians, Rifle Shooting and other champions. One of a series of photographs given with OLD JUDGE and GYPSY QUEEN CIGARETTES.', f: 'roman', z: 4, al: 'c' }),
        T('GOODWIN & CO.', 10, 120, 80, 7, { f: 'roman', w: 700, z: 5, al: 'c', ls: '.2em' }), T('NEW YORK.', 10, 127, 80, 5, { f: 'roman', w: 700, z: 3.6, al: 'c', ls: '.2em', legal: 1 })] });
  });
  // The Sporting News (M101) 1916-1917 and American Caramel 1909-1922: the advertisement or the checklist (c)
  [1916, 1917].forEach(function (y) {
    def('m101', y, { st: '#ede4cc', ink: '#1b1b1b', sure: 'c', note: 'the Sporting News’ own back (other advertisers’ backs exist)',
      B: [T('The Sporting News', 5, 20, 90, 14, { f: 'fell', z: 9, al: 'c' }), T('THE BASEBALL PAPER OF THE WORLD', 5, 38, 90, 6, { f: 'roman', w: 700, z: 3.6, al: 'c' }),
        Ad(8, 50, 84, 50, { t: 'Base Ball Players: This is one of a series of pictures of the leading Base Ball Players. ' + y + '. ST. LOUIS, MO.', f: 'roman', z: 4, al: 'c' }), T('No. {NO}', 5, 110, 90, 8, { f: 'roman', w: 700, z: 5, al: 'c', dyn: 1 })] });
  });
  range(1909, 1922).forEach(function (y) {
    def('amcaramel', y, { st: '#ede4cc', ink: '#1b1b1b', sure: 'c', note: 'the checklist of the series with the advertisement',
      B: [T('BASE BALL', 5, 6, 90, 8, { f: 'roman', w: 700, z: 6, al: 'c' }), T('{NAME}', 5, 16, 90, 6, { f: 'roman', w: 700, z: 4, up: 1, al: 'c' }), Bl(8, 24, 84, 70, { f: 'roman', z: 3.4, n: 4 }),
        T('AMERICAN CARAMEL CO.', 5, 104, 90, 7, { f: 'roman', w: 700, z: 4.6, al: 'c' }), T('PHILADELPHIA AND YORK, PA.', 5, 113, 90, 6, { f: 'roman', z: 3.4, al: 'c', legal: 1 })] });
  });

  // ── The maker-years drawn by family: any maker-year with a front design and no back of its own takes its maker's
  // nearest year, or its era's plan (rated c)
  function familyFor(mk, y) {
    if (MOD[mk]) return MODx(mk, y);
    if (mk === 'leaf') return y < 1980 ? oldText('leaf', y, { sure: 'c', head: [T('{NO}. {NAME}', 5, 4, 90, 6, { f: 'frank', z: 4, up: 1, al: 'c', dyn: 1 }), T('{POS} — {FULLTEAM}', 5, 11, 90, 5, { f: 'roman', z: 3.2, al: 'c' })], by: 18, bh: 80,
      foot: [T('© LEAF GUM CO. CHICAGO, ILL.', 5, 128, 90, 6, { f: 'roman', z: 3, al: 'c', legal: 1 })] }) : MODx('leaf', y);
    var L = Object.keys(D).filter(function (k) { return k.indexOf(mk + ':') === 0; }).map(function (k) { return +k.split(':')[1]; });
    if (L.length) { L.sort(function (a, b) { return Math.abs(a - y) - Math.abs(b - y); }); return merge(D[mk + ':' + L[0]], { sure: 'c', note: 'by its ' + L[0] + ' back' }); }
    return null;
  }
  var CACHE = {};
  // the back for a card: {mk, s: spec, key}; null for none (a card with no maker keeps the game's own back)
  function spec(c) {
    var W = root.WaxDesigns; if (!W || !c || !c.year) return null;
    var mk = W.makerOf(c); if (!mk) return null;
    var key = mk + ':' + c.year;
    if (CACHE[key] === undefined) {
      var s = D[key] || null;
      if (!s && mk === 'opc') s = opcOf(c.year) || null;
      if (!s && W.D[key]) s = familyFor(mk, c.year);
      CACHE[key] = s;
    }
    return CACHE[key] ? { mk: mk, key: key, s: CACHE[key] } : null;
  }
  // every maker-year the game draws, with its back's rating (gallery, notes)
  function table() {
    var W = root.WaxDesigns, out = []; if (!W) return out;
    Object.keys(W.D).forEach(function (k) { var p = k.split(':'), s = spec({ mk: p[0], year: +p[1] }); out.push({ key: k, sure: s ? s.s.sure : '', note: s ? s.s.note || '' : 'none', own: !!D[k] }); });
    return out.sort(function (a, b) { return a.key < b.key ? -1 : 1; });
  }
  // maker-years whose back prints a number but no checklist of the set could be read (check-waxpack-backs.js part 5
  // lists them): the back leaves its number out rather than print one that may be another player's card
  var NOCL = { 'm101:1916': 1, 'm101:1917': 1, 'goudey:1935': 1, 'goudey:1937': 1, 'goudey:1939': 1, 'goudey:1940': 1,
    'sp:2010': 1, 'skybox:1997': 1, 'skybox:1998': 1, 'skybox:2001': 1 };
  function noChecklist(key) { return !!NOCL[key]; }
  root.WaxBacks = { D: D, spec: spec, table: table, opc: opcOf, noChecklist: noChecklist, NOCL: NOCL };
})(typeof window !== 'undefined' ? window : globalThis);
