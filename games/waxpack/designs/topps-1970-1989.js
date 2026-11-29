'use strict';
// Topps 1970-1989: each year's card front as close to the real card as it can be drawn (designs.js has the format;
// WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, bk = K.bk, Kk = K.K;
  // the year's lettering (games/waxpack/fonts/topps70s80s.css): a Franklin Gothic condensed (most names, teams and positions),
  // Futura and Avant Garde caps, two scripts, a Clarendon, Helvetica extended, a heavy condensed display, a black extended
  var AN = "'Wax F Archivo Narrow'", OS = "'Wax Block'", AX = "'Wax F Archivo Expanded'", PO = "'Wax F Poppins'";
  var XB = "'Wax F Archivo XB'", XBI = "'Wax F Archivo XBI'";
  var G70 = 'saturate(.82) contrast(.94) sepia(.14) brightness(1.04)';

  // ── Colors by team ──
  // These sets colored their parts from a fixed set of inks, a combination for each team (the 1972 Braves an orange
  // frame with lime letters, the 1975 Royals green over purple with pink letters), not from the team's own colors.
  // cardface.js picks spec.pal[hash(team) % length] and spec.pal2[(hash(team) >>> 4) % length]; byTeam lays a list out so
  // that every club of these years lands on its own slot. A value may also be several colors as CSS custom properties
  // ("--fr:#e0482b;--ex:#b8e04a"), which a drawn shape takes with style="{pk}" and uses as var(--fr): a palette of any
  // size for the shapes (such a value means nothing to a plain box, so a year uses it only in its shapes).
  var TCS = 'ATL BAL BOS CAL CHA CHN CIN CLE DET HOU KCA LAN MIN ML4 MON NYA NYN OAK PHI PIT SDN SEA SE1 SFN SLN TEX TOR WS2'.split(' ');
  function fnv(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var NS = {};
  function slots(sh) {
    if (NS[sh]) return NS[sh];
    for (var n = TCS.length; ; n++) {
      var seen = {}, ok = true;
      for (var i = 0; i < TCS.length && ok; i++) { var k = (fnv(TCS[i]) >>> sh) % n; if (seen[k]) ok = false; seen[k] = 1; }
      if (ok) return (NS[sh] = n);
    }
  }
  // map {team code: value}; the other clubs (and cards with no club) take the set's other inks in turn
  function byTeam(map, dflt, sh) {
    sh = sh || 0; var n = slots(sh), a = [];
    for (var i = 0; i < n; i++) a.push(dflt[i % dflt.length]);
    TCS.forEach(function (tc, k) { a[(fnv(tc) >>> sh) % n] = map[tc] != null ? map[tc] : dflt[k % dflt.length]; });
    return a;
  }
  function inks(names, map, dflt, sh) {
    function s(v) { return names.map(function (nm, i) { return '--' + nm + ':' + v[i]; }).join(';'); }
    var m = {}; for (var k in map) m[k] = s(map[k]);
    return byTeam(m, dflt.map(s), sh);
  }

  // ── The position as the set worded it ──
  // one <text> for each position, the one for this card's position shown (the rules in topps70s80s.css, .t7pw), and
  // the position as the data spells it for anything else
  var PCODES = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'OF', 'DH'];
  var PW_UP = { P: 'PITCHER', C: 'CATCHER', '1B': '1ST BASE', '2B': '2ND BASE', '3B': '3RD BASE', SS: 'SHORTSTOP', LF: 'OUTFIELD', CF: 'OUTFIELD', RF: 'OUTFIELD', OF: 'OUTFIELD', DH: 'DES. HITTER' };
  var PW_LO = {}, PW_TC = { P: 'Pitcher', C: 'Catcher', '1B': '1st Base', '2B': '2nd Base', '3B': '3rd Base', SS: 'Shortstop', LF: 'Outfield', CF: 'Outfield', RF: 'Outfield', OF: 'Outfield', DH: 'Des. Hitter' };
  PCODES.forEach(function (k) { PW_LO[k] = PW_UP[k].toLowerCase(); });
  var PW_LO71 = {}; PCODES.forEach(function (k) { PW_LO71[k] = '<tspan style="fill:var(--d)">\u25CF</tspan>\u2002' + PW_LO[k]; });
  var PW_AB = { P: 'P', C: 'C', '1B': '1B', '2B': '2B', '3B': '3B', SS: 'SS', LF: 'OF', CF: 'OF', RF: 'OF', OF: 'OF', DH: 'DH' };
  // a: the text's attributes (x, y, anchor, style, data-fit), map: the set's words, rest: the fallback field ({PF} or {pf})
  function posWords(map, a, rest) {
    return PCODES.map(function (k) { return '<text class="w w' + k + '" ' + a + '>' + map[k] + '</text>'; }).join('') + '<text class="wd" ' + a + '>' + (rest || '{PF}') + '</text>';
  }
  function pwSvg(w, h, map, a, rest, extra) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="t7pw" data-ps="{PS}">' + (extra || '') + posWords(map, a, rest) + '</svg>'; }

  // 1970: gray borders, the photograph in a thin white frame, the team's name in heavy capitals at the top right of the
  // photograph (each team in one of the set's inks), the name in script and the position in red capitals on the gray
  // band along the foot, a short white rule between them
  def('topps', 1970, { bg: 'radial-gradient(circle at 30% 20%,#b5b5b3,#a3a3a1 60%,#9c9c9a)', tex: ['grain'],
    pal: byTeam({ PIT: '#d8262c', NYN: '#2f63b8', CIN: '#d8262c', BAL: '#e5531a', NYA: '#2f63b8', LAN: '#2f63b8', SFN: '#e5531a', OAK: '#f0c22c', SDN: '#f0c22c' },
      ['#d8262c', '#f0c22c', '#2f63b8', '#e5531a', '#ffffff', '#2f8a46']),
    ph: P(4.5, 4.5, 91, 124, { f: G70, b: '0 0 0 .8cqw #f4f2ec' }),
    L: [T('TM', 26, 5, 66.5, 14, { f: AN, w: 700, z: 14.4, c: 'pk', al: 'r', ls: '-.005em' }),
      T('nm', 5, 130.2, 62, 9, { f: 'scr', z: 8.4, c: '#151515' }), B(67.5, 131.6, .9, 6, { bg: '#f4f2ec' }),
      V(68, 130.4, 28, 9, pwSvg(28, 9, PW_UP, 'x="28" y="6.6" text-anchor="end" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:5.6px" fill="#b4441f" data-fit="26"'))],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a', note: 'gray borders' });

  // 1971: black borders, the team's name in wide colored capitals across the top, the name and position in lower case
  // under it with a colored dot between, the photograph with rounded corners in a thin white frame, a facsimile
  // signature across its foot
  def('topps', 1971, { bg: 'radial-gradient(circle at 50% 30%,#1b1d22,#101114 70%)', tex: ['grain'],
    pal: byTeam({ OAK: '#e5402c', PIT: '#f4d83c', CIN: '#e5402c', BAL: '#f2913a', NYN: '#5fb8e8', NYA: '#5fb8e8', LAN: '#5fb8e8' }, ['#e5402c', '#f4d83c', '#5fb8e8', '#a6e07a', '#f2913a', '#ffffff']),
    pal2: inks(['n', 'd'], { OAK: ['#d4e23a', '#7cc04a'] }, [['#d4e23a', '#7cc04a'], ['#f4d83c', '#e5402c'], ['#ffffff', '#f2913a'], ['#9fd3f0', '#f4d83c'], ['#f2c84a', '#5fb8e8']], 4),
    ph: P(5, 20.5, 90, 115, { f: 'saturate(.95) contrast(1.02) sepia(.08)', b: '0 0 0 .7cqw #f4f2ec', s: 'rd' }),
    L: [T('TM', 3, 1.4, 94, 11, { f: AX, w: 800, z: 11.2, c: 'pk', al: 'c', ls: '.05em' }),
      V(4.5, 11.6, 91, 8.4, '<svg viewBox="0 0 91 8.4" class="t7pw" data-ps="{PS}" style="{pk2}"><g style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:8px">' +
        '<text x="0" y="6.6" style="fill:var(--n);text-transform:lowercase" data-fit="56">{nm}</text>' +
        posWords(PW_LO71, 'x="91" y="6.6" text-anchor="end" fill="#f6f4ee" data-fit="34"', '<tspan style="fill:var(--d)">\u25CF</tspan>\u2002{pf}') + '</g></svg>'),
      S(8, 110, 84, 22, { c: '#1a1a1a', z: 12 })],
    bk: bk('gray', { st: '#cdbf98', hd: '#111' }), sure: 'a', note: 'black borders' });

  // 1972: a white card with a bright frame in two of the set's inks, the photograph under a tombstone arch ringed in
  // the second, the team's name in arched, outlined capitals over the arch, each letter standing on a block that runs
  // back toward a point over the card's middle (true perspective), a star at each shoulder, the name in serif capitals
  // on a pill at the foot. Inks: fr the frame, rl the rules, the stars and the pill, lf the letters' faces, ex their
  // blocks.
  var STAR = function (x, y, r) { var p = []; for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; p.push((x + q * Math.cos(a)).toFixed(2) + ',' + (y + q * Math.sin(a)).toFixed(2)); } return '<polygon points="' + p.join(' ') + '" style="fill:var(--rl)" stroke="#1d1d1d" stroke-width=".35"/>'; };
  var ARCH72 = function (o) { var x0 = 11 - o, x1 = 89 + o, y0 = 21 - o, y1 = 128 + o, rx = 39 + o, ry = 12 + o; return 'M' + x0 + ' ' + (y0 + ry) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + x1 + ' ' + (y0 + ry) + 'V' + (y1 - 3) + 'Q' + x1 + ' ' + y1 + ' ' + (x1 - 3) + ' ' + y1 + 'H' + (x0 + 3) + 'Q' + x0 + ' ' + y1 + ' ' + x0 + ' ' + (y1 - 3) + 'Z'; };
  var archClip = function (ry) { var p = []; for (var i = 0; i <= 24; i++) { var a = Math.PI * i / 24; p.push((50 - 50 * Math.cos(a)).toFixed(2) + '% ' + (ry - ry * Math.sin(a)).toFixed(2) + '%'); } return 'polygon(' + p.join(',') + ',100% 100%,0 100%)'; };
  var TP72 = '<textPath href="#a72" startOffset="50%" text-anchor="middle" data-fit="80">{TM}</textPath>';
  // the blocks: copies of the word scaled out from a vanishing point over the card's middle, so the letters at the left
  // run back down and to the left and those at the right down and to the right, as on the card
  var EXT72 = (function () {
    var o = '', N = 12;
    for (var k = N; k >= 1; k--) {
      var s = (1 + k * .0125).toFixed(4);
      o += '<text style="fill:var(--ex)" transform="translate(50 -14) scale(' + s + ') translate(-50 14)" stroke="#1d1d1d" stroke-width="' + (k === N ? 1.1 : 0) + '" paint-order="stroke">' + TP72 + '</text>';
    }
    return o;
  })();
  var FR72 = 'M4.2 13a3 3 0 0 1 3-3H17Q50-2 83 10H92.8a3 3 0 0 1 3 3V133.8a3 3 0 0 1-3 3H7.2a3 3 0 0 1-3-3Z';
  var FI72 = 'M5.6 14.4a2 2 0 0 1 2-2H17.6Q50-1.4 82.4 12.4H92.4a2 2 0 0 1 2 2V133.4a2 2 0 0 1-2 2H7.6a2 2 0 0 1-2-2Z';
  def('topps', 1972, { bg: '#f3f0e6', tex: ['grain'],
    pal: inks(['fr', 'rl', 'lf', 'ex'], { ATL: ['#e0482b', '#f3e23c', '#e0482b', '#b8e04a'] },
      [['#e0482b', '#f3e23c', '#e0482b', '#b8e04a'], ['#3f7fcf', '#f3e23c', '#f3e23c', '#e0482b'], ['#6aab3d', '#f7d23a', '#f7d23a', '#e0702a'],
        ['#ee9b35', '#5f9ee0', '#5f9ee0', '#f3e23c'], ['#8a5bb5', '#b8e04a', '#b8e04a', '#f3e23c'], ['#e8519a', '#f3e23c', '#f3e23c', '#5f9ee0'], ['#d8343d', '#5fc0e8', '#f7d23a', '#f3e23c']]),
    ph: P(11, 21, 78, 107, { cp: archClip(12 / 107 * 100), f: 'saturate(.86) contrast(.96) sepia(.12) brightness(1.04)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140" style="{pk}">' +
        '<path d="' + FR72 + '" style="fill:var(--rl)" stroke="#1d1d1d" stroke-width=".45"/><path d="' + FI72 + '" style="fill:var(--fr)" stroke="#1d1d1d" stroke-width=".4"/>' +
        '<path d="' + ARCH72(2.6) + '" fill="#1d1d1d"/><path d="' + ARCH72(2.2) + '" style="fill:var(--rl)"/><path d="' + ARCH72(.5) + '" fill="#1d1d1d"/>' +
        STAR(8.3, 32, 2.3) + STAR(91.7, 32, 2.3) + '</svg>', { zi: 0 }),
      V(0, 0, 100, 40, '<svg viewBox="0 0 100 40" style="{pk}"><defs><path id="a72" d="M8.5 26.5Q50 10 91.5 26.5"/></defs>' +
        '<g style="font-family:\'Wax F Jost\';font-weight:600;font-size:17.4px;letter-spacing:.04em;stroke-linejoin:round">' + EXT72 +
        '<text style="fill:var(--lf)" stroke="#1d1d1d" stroke-width="1" paint-order="stroke">' + TP72 + '</text>' +
        '</g></svg>', { zi: 3 }),
      V(18, 127.5, 64, 9.5, '<svg viewBox="0 0 64 9.5" style="{pk}"><rect x=".5" y=".5" width="63" height="8.5" rx="4.25" style="fill:var(--rl)" stroke="#1d1d1d" stroke-width=".4"/>' +
        '<rect x="2" y="1.8" width="60" height="5.9" rx="2.95" fill="#fbf8ec" stroke="#1d1d1d" stroke-width=".35"/>' +
        '<text x="32" y="6.4" text-anchor="middle" style="font-family:\'Wax Pagella\',Georgia,serif;font-weight:700;font-size:4.6px" fill="#151515" data-fit="54">{NM}</text></svg>')],
    bk: bk('gray', { st: '#dcd0a8', hd: '#2a63a5' }), sure: 'a', note: 'the arched frame and the team name in bright letters' });

  // 1973: a cream card, the photograph in a heavy black frame with rounded corners whose lower right corner gives way to
  // a colored circle with a black figure of a player at his position; the first name small over the last name large in
  // a light geometric capital, in two shades of one of the set's inks; the team and the position in wide black capitals
  // along the foot. Inks: a the first name, b the last name, c the circle.
  var FIG = '<path d="M50 8a6 6 0 1 1-.1 0zM42 20q8-4 16 0l6 18 12-8 3 4-14 13-4-6v16l8 20h-8l-7-16-6 16h-8l5-22-3-14-10 10-4-3z" fill="#141414"/>';
  var C73 = { x: 85, y: 117, r: 13.2 }, B73 = [5, 4, 90, 115];
  var E73 = (function () {   // where the circle's bite meets the photograph's right edge and its foot
    var X1 = B73[0] + B73[2], Y1 = B73[1] + B73[3], dx = X1 - C73.x, dy = Y1 - C73.y;
    return { ry: C73.y - Math.sqrt(C73.r * C73.r - dx * dx), bx: C73.x - Math.sqrt(C73.r * C73.r - dy * dy), X1: X1, Y1: Y1 };
  })();
  var CLIP73 = (function () {   // the photograph's box with the circle's round bite out of its lower right corner
    var X0 = B73[0], Y0 = B73[1], W = B73[2], H = B73[3], p = ['0% 0%', '100% 0%'];
    var a0 = Math.atan2(E73.ry - C73.y, E73.X1 - C73.x), a1 = Math.atan2(E73.Y1 - C73.y, E73.bx - C73.x) - 2 * Math.PI;
    for (var i = 0; i <= 20; i++) { var a = a0 + (a1 - a0) * i / 20, x = C73.x + C73.r * Math.cos(a), y = C73.y + C73.r * Math.sin(a); p.push(((x - X0) / W * 100).toFixed(2) + '% ' + ((y - Y0) / H * 100).toFixed(2) + '%'); }
    p.push('0% 100%'); return 'polygon(' + p.join(',') + ')';
  })();
  var FR73 = 'M' + E73.bx.toFixed(2) + ' ' + E73.Y1 + 'H8a3 3 0 0 1-3-3V7.2a3 3 0 0 1 3-3H92a3 3 0 0 1 3 3V' + E73.ry.toFixed(2) + 'A' + C73.r + ' ' + C73.r + ' 0 0 0 ' + E73.bx.toFixed(2) + ' ' + E73.Y1;
  def('topps', 1973, { bg: '#efe9db', tex: ['grain'],
    pal: inks(['a', 'b', 'c'], { CAL: ['#5ab0e0', '#2e86c8', '#e0402e'] },
      [['#e8a23a', '#e07a2a', '#3f9ad6'], ['#5ab0e0', '#2e86c8', '#e8c23a'], ['#e0402e', '#c8302a', '#e8c23a'], ['#3f9a5a', '#2f7a46', '#ee8b35'], ['#c0509a', '#9a3a8a', '#e8c23a'], ['#e8c23a', '#d89a2a', '#e0402e']]),
    ph: P(B73[0], B73[1], B73[2], B73[3], { f: 'saturate(.8) contrast(.95) sepia(.16) brightness(1.03)', cp: CLIP73 }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140" style="{pk}"><path d="' + FR73 + '" fill="none" stroke="#141414" stroke-width="1.1"/>' +
        '<circle cx="' + C73.x + '" cy="' + C73.y + '" r="11.2" style="fill:var(--c)"/>' +
        '<g transform="translate(70 99) scale(.3)">' + FIG + '</g></svg>', { zi: 3 }),
      V(5, 119, 64, 12.8, '<svg viewBox="0 0 64 12.8" style="{pk}"><g style="font-family:\'Wax F Poppins\';font-weight:500;text-transform:uppercase">' +
        '<text x=".3" y="4.6" font-size="5.2" style="fill:var(--a)" data-fit="60">{fn}</text><text x="0" y="12" font-size="8.2" style="fill:var(--b)" letter-spacing="-.1" data-fit="62">{ln}</text></g></svg>'),
      T('FT', 5.2, 131.4, 62, 6, { f: AX, w: 800, z: 3.6, c: '#1c1a18', up: 1 }),
      V(66, 131.4, 29.5, 6, pwSvg(29.5, 6, PW_UP, 'x="29.5" y="4.6" text-anchor="end" style="font-family:\'Wax F Archivo Expanded\';font-weight:800;font-size:3.6px" fill="#1c1a18" data-fit="28"'))],
    bk: bk('gray', { st: '#d0c3a0', hd: '#8a3b1d', pn: 'cartoon' }), sure: 'a' });

  // 1974: a white card with a frame in one of the set's inks: the city on a tab at the top left with the position
  // beside it, the photograph with rounded corners inside a yellow ring and the colored one, the name in wide capitals
  // at the lower left and the team's name on a notched pennant at the lower right
  def('topps', 1974, { bg: '#f4f2ec', tex: ['grain'],
    pal: byTeam({ SDN: '#d97a2b' }, ['#d97a2b', '#3f7fc9', '#d23b33', '#3e9a4e', '#8a5bb5', '#e2a92c']),
    ph: P(8.6, 14.4, 82.8, 105.2, { s: 'rd', f: 'saturate(.88) contrast(.96) sepia(.1) brightness(1.03)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140">' +
        '<path d="M5 13V7a4 4 0 0 1 4-4H55l-4 9z" fill="{pk}" stroke="#2a2a2a" stroke-width=".5"/>' +
        '<rect x="5.5" y="12" width="89" height="110" rx="5" fill="{pk}" stroke="#2a2a2a" stroke-width=".5"/>' +
        '<rect x="7.4" y="13.2" width="85.2" height="107.6" rx="4.3" fill="#f3d636" stroke="#2a2a2a" stroke-width=".35"/>' +
        '<path d="M49 123.4H91a4 4 0 0 0 4-4V122.5 132a4 4 0 0 1-4 4H49L54.5 129.7Z" fill="{pk}" stroke="#2a2a2a" stroke-width=".5"/></svg>', { zi: 0 }),
      T('CT', 8, 3.2, 43, 9.2, { f: OS, z: 7, c: '#2a2118', up: 1 }),
      V(55, 3.4, 39, 8.8, pwSvg(39, 8.8, PW_UP, 'x="19.5" y="6.6" text-anchor="middle" style="font-family:\'Wax F Archivo Expanded\';font-weight:800;font-size:4.6px" fill="#2a2118" data-fit="37"')),
      T('FN', 5, 122, 46, 5.4, { f: AX, w: 800, z: 3.6, c: '#2a2118', al: 'c', up: 1 }), T('LN', 5, 126.4, 46, 8.6, { f: AX, w: 800, z: 5.2, c: '#2a2118', al: 'c', up: 1 }),
      T('TM', 55, 123.8, 39, 12, { f: AX, w: 800, z: 6, c: '#2a2118', al: 'c', up: 1 })],
    bk: bk('gray', { st: '#cde0c4', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });

  // 1975: borders in two of the set's bright inks, one above and one below; the team's name in heavy extended capitals
  // with a black drop shadow across the top in a third; the photograph in a white frame with rounded corners and a black
  // shadow; a baseball at its lower right with the position on it; the name in white capitals along the foot; a
  // facsimile signature
  var C75 = [['#8cc63f', '#7a3b9a', '#e6449a'], ['#e6449a', '#f3d93b', '#3fa6dc'], ['#3fa6dc', '#f28a2e', '#f3d93b'], ['#f3d93b', '#d6342c', '#2f6fc0'],
    ['#f28a2e', '#3fa6dc', '#f3d93b'], ['#d6342c', '#2f8a46', '#f3d93b'], ['#7a3b9a', '#e6449a', '#f3d93b'], ['#2f8a46', '#f3d93b', '#d6342c']];
  var two75 = function (c) { return 'linear-gradient(180deg,' + c[0] + ' 0 51.4%,' + c[1] + ' 51.4% 100%)'; };
  var M75 = { KCA: C75[0] };
  def('topps', 1975, { bg: 'pk', tex: ['grain'],
    pal: byTeam({ KCA: two75(M75.KCA) }, C75.map(two75)), pal2: byTeam({ KCA: M75.KCA[2] }, C75.map(function (c) { return c[2]; }), 4),
    ph: P(6, 17.5, 88, 107.5, { s: 'rd', b: '0 0 0 1.1cqw #f6f3ea, 0 0 0 1.4cqw #141414, .6cqw .7cqw 0 1.4cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 2.2, 92, 14, '<svg viewBox="0 0 92 14"><g style="font-family:\'Wax F Archivo XB\';font-size:12.6px;letter-spacing:.01em">' +
        '<text x="47.6" y="13.4" text-anchor="middle" fill="#141414" data-fit="80">{TM}</text><text x="46" y="12" text-anchor="middle" style="fill:{pk2}" stroke="#141414" stroke-width=".25" paint-order="stroke" data-fit="80">{TM}</text></g></svg>'),
      V(71, 110.5, 25, 22.8, pwSvg(23, 21, PW_TC, 'x="10.6" y="12.2" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.9px" fill="#141414" data-fit="15"', '{pf}',
        '<ellipse cx="12" cy="11.2" rx="10.6" ry="9.4" fill="#141414"/><ellipse cx="10.6" cy="10.2" rx="10" ry="8.8" fill="#faf7ee" stroke="#141414" stroke-width=".3"/>' +
        '<path d="M3 5.2q7.6-3.6 15.2 0M3 15.2q7.6 3.6 15.2 0" fill="none" stroke="#e04a4a" stroke-width=".8" stroke-dasharray=".7 .5"/>')),
      S(12, 100, 60, 18, { c: '#141414', z: 9 }), T('NM', 6, 126.8, 68, 10, { f: AX, w: 800, z: 5.6, c: '#fbfaf2', al: 'c', up: 1, ls: '.08em' })],
    bk: bk('gray', { st: '#e6c1c9', hd: '#2b5d8f' }), sure: 'a', note: 'two-color borders' });

  // 1976: a white card, the photograph in a thin colored frame, two bands along the foot (the name in white on the
  // first, the team's name in black extended capitals on the second), a line drawing of a player at his position at the
  // left over the bands
  def('topps', 1976, { bg: '#f3f1ea', tex: ['grain'],
    pal: byTeam({ CIN: '#d8342d' }, ['#d8342d', '#ee8a2e', '#e8519a', '#4aa3d6', '#3e9a4e', '#8a5bb5', '#2f5fb0']),
    pal2: byTeam({ CIN: '#f4d83a' }, ['#f4d83a', '#4fb6e0', '#f4d83a', '#f4d83a', '#a98ad6', '#f28a2e', '#f4d83a'], 4),
    ph: P(4, 3.5, 92, 110, { b: '0 0 0 .7cqw pk2, 0 0 0 1cqw #141414', f: 'saturate(.95) contrast(1) sepia(.08) brightness(1.02)' }),
    L: [B(4, 114, 92, 8.5, { bg: 'pk' }), B(4, 122.5, 92, 8.5, { bg: 'pk2' }),
      T('NM', 24, 114, 72, 8.5, { f: AX, w: 800, z: 6.1, c: '#fbf6e2', al: 'c', up: 1, ls: '.06em' }), T('TM', 24, 122.5, 72, 8.5, { f: XB, z: 7.4, c: '#141414', al: 'c', up: 1, ls: '.04em' }),
      V(4, 103, 18, 28, '<svg viewBox="0 0 18 28"><g transform="translate(-1 1) scale(.24 .3)">' + FIG.replace('#141414', '#fff').replace('fill="#fff"', 'fill="#fff" stroke="#141414" stroke-width="2.4"') + '</g></svg>', { zi: 4 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });

  // 1977: a white card, the team's name in black extended italic capitals outlined in black at the top left, in one of
  // the set's inks, the name under it, the position on a pennant at the top right, the photograph in a thin frame, a
  // facsimile signature
  def('topps', 1977, { bg: '#f3f1ea', tex: ['grain'],
    pal: byTeam({ NYA: '#e8962a' }, ['#e8962a', '#e8519a', '#3ea3e0', '#88c540', '#d8342d', '#8a5bb5', '#f4d83a']),
    pal2: byTeam({ NYA: '#3ea3e0' }, ['#3ea3e0', '#f4e23a', '#f08a2e', '#88c540', '#e8519a', '#3fb3d6'], 4),
    ph: P(5, 21.5, 90, 114.5, { b: '0 0 0 .4cqw #fbf9f2, 0 0 0 .9cqw pk2, 0 0 0 1.15cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 1.5, 70, 19, '<svg viewBox="0 0 70 19"><text x="1" y="12.4" style="font-family:\'Wax F Archivo XBI\';font-size:14.6px;letter-spacing:-.03em;fill:{pk}" stroke="#141414" stroke-width=".55" paint-order="stroke" data-fit="62">{TM}</text>' +
        '<text x="1.8" y="17.6" font-size="5.8" fill="#1a1a1a" style="font-family:\'Wax F Archivo Narrow\';font-weight:700" data-fit="60">{NM}</text></svg>'),
      V(70, 1.5, 28, 17, pwSvg(28, 17, PW_UP, 'x="12.6" y="10.6" text-anchor="middle" transform="rotate(-18 13 8)" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.4px" fill="#141414" data-fit="19"', '{PF}',
        '<g transform="rotate(-18 13 8)"><path d="M1.5 4H27L23 8.5L27 13H1.5Z" fill="{pk2}" stroke="#141414" stroke-width=".45"/><path d="M1.5 4V17" stroke="#141414" stroke-width=".7"/></g>')),
      S(8, 108, 70, 20, { c: '#141414', z: 10 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });

  // 1978: a white card, the photograph in a thin frame of one of the set's inks, the team's name in script in the same
  // ink across its lower left corner, the name in black capitals at the lower right, the position on a baseball at the
  // top right
  var M78 = { MON: '#d8342d', NYA: '#3a4fa8', CIN: '#d8342d', LAN: '#3a4fa8', BOS: '#d8342d', PHI: '#d8342d', SFN: '#e05a2a' };
  def('topps', 1978, { bg: '#f4f2ec', tex: ['grain'],
    pal: byTeam(M78, ['#d8342d', '#3a4fa8', '#e05a2a', '#2f8a46', '#6a3c9c', '#f2c22c']), pal2: byTeam(M78, ['#d8342d', '#3a4fa8', '#e05a2a', '#2f8a46', '#6a3c9c', '#f2c22c'], 4),
    ph: P(5, 4.5, 90, 117, { b: '0 0 0 .6cqw #fbf9f2, 0 0 0 1.1cqw pk', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(80, 6, 13, 13, pwSvg(13, 13, PW_AB, 'x="6.5" y="8.2" text-anchor="middle" style="font-family:\'Wax Heavy\';font-size:4px" fill="#141414" data-fit="9"', '{PS}',
        '<circle cx="6.5" cy="6.5" r="6" fill="#faf7ee" stroke="#d8342d" stroke-width=".35"/><path d="M2.4 2.8q2.6 3.7 0 7.4M10.6 2.8q-2.6 3.7 0 7.4" fill="none" stroke="#d8342d" stroke-width=".35" stroke-dasharray=".6 .5"/>')),
      V(1.5, 117, 56, 18, '<svg viewBox="0 0 56 18"><text x="1" y="14" style="font-family:\'Wax F Damion\';font-size:16px" fill="{pk2}" stroke="#fff" stroke-width="1.1" paint-order="stroke" transform="skewX(-6)" data-fit="54">{tm}</text></svg>'),
      T('NM', 46, 127.4, 50, 9, { f: AN, w: 600, z: 6, c: '#141414', al: 'r', up: 1 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#1f3f78' }), sure: 'a' });

  // 1979: a white card, the photograph in a thin black line, the name and position in wide capitals in one of the set's
  // inks under it, the team's name in heavy capitals on a banner with notched ends in another, the Topps logo on a
  // baseball at the lower left
  def('topps', 1979, { bg: '#f4f2ec', tex: ['grain'],
    pal: byTeam({ SDN: '#4aa8e0' }, ['#4aa8e0', '#2f8a46', '#c23b6a', '#e05a2a', '#7b2d2b', '#3a4fa8']),
    pal2: byTeam({ SDN: '#e8632b' }, ['#e8632b', '#f2d63a', '#8a3a9c', '#f2d63a', '#d8342d', '#3f8fd0'], 4),
    ph: P(4.2, 3.6, 91.6, 113, { b: '0 0 0 .35cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.08) brightness(1.02)' }),
    L: [T('NM', 21, 116.8, 56, 7.6, { f: AX, w: 800, z: 5.5, c: 'pk', up: 1, al: 'c' }),
      V(77, 116.8, 19, 7.6, pwSvg(19, 7.6, PW_AB, 'x="19" y="6" text-anchor="end" style="font-family:\'Wax F Archivo Expanded\';font-weight:800;font-size:5.5px;fill:{pk}" data-fit="17"', '{PS}')),
      V(10, 124, 87, 12, '<svg viewBox="0 0 87 12"><path d="M0 1H87L84 6L87 11H0L3 6Z" fill="#141414"/><path d="M2 2H85L82.5 6L85 10H2L4.5 6Z" fill="{pk2}"/>' +
        '<text x="46" y="9.6" text-anchor="middle" style="font-family:\'Wax F Archivo XB\';font-size:8.4px" fill="#141414" data-fit="66">{TM}</text></svg>'),
      Kk(2.5, 111, 19, 19)],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a' });

  // 1980: a white card, the photograph with rounded corners in a colored line, the name in black capitals at the top
  // right, the position on a curled pennant at the top left, the team's name on a curled pennant at the lower right,
  // the two pennants in two of the set's inks, each lettered in the other's; a facsimile signature. The Athletics' cards
  // say A'S.
  def('topps', 1980, { bg: '#f4f2ec', tex: ['grain'],
    pal: byTeam({ OAK: '#3f9ad6' }, ['#3f9ad6', '#d8342d', '#e8632b', '#2f8a46', '#8a3a9c', '#3a4fa8']),
    pal2: inks(['a', 'b'], { OAK: ['#3e9a4e', '#f2e23a'] }, [['#3e9a4e', '#f2e23a'], ['#d8342d', '#f2d63a'], ['#3a4fa8', '#f28a2e'], ['#e8632b', '#3f9ad6'], ['#8a3a9c', '#88c540'], ['#e8519a', '#f2e23a']], 4),
    ph: P(6, 12, 88, 123.5, { s: 'rd', b: '0 0 0 .45cqw #fbf9f2, 0 0 0 1.5cqw pk', f: 'saturate(.98) contrast(.98) sepia(.06) brightness(1.02)' }),
    L: [T('NM', 34, 1.5, 62, 9, { f: AN, w: 600, z: 6.8, c: '#141414', up: 1, al: 'r' }),
      V(1, 2, 34, 22, pwSvg(34, 22, PW_UP, 'x="17" y="13.4" text-anchor="middle" transform="rotate(-19 17 11)" style="font-family:\'Wax F Archivo Expanded\';font-weight:800;font-size:3.7px;fill:var(--a)" data-fit="22"', '{PF}',
        '<g style="{pk2}"><path d="M3 12L29 3L30 10L5 19Z" style="fill:var(--b)" stroke="#141414" stroke-width=".45"/><path d="M3 12Q1 17 3.6 21Q5 20 5 19" style="fill:var(--b)" stroke="#141414" stroke-width=".45"/></g>').replace('<svg ', '<svg style="{pk2}" ')),
      V(38, 99, 60, 30, '<svg viewBox="0 0 60 30" class="t7tm" data-tm="{TM}" style="{pk2}"><path d="M3 20L8 23L4.5 27L56 13L57.5 3Q34 9 3 20Z" style="fill:var(--a)" stroke="#141414" stroke-width=".5"/><path d="M57.5 3Q60.5 2 59.6 6.4L56.4 13" fill="none" stroke="#141414" stroke-width=".5"/>' +
        '<g style="font-family:\'Wax F Archivo Expanded\';font-weight:800;fill:var(--b)" stroke="#141414" stroke-width=".45" paint-order="stroke"><text class="tn" x="31" y="20" text-anchor="middle" transform="rotate(-15 31 17)" font-size="8.6" data-fit="42">{TM}</text>' +
        '<text class="ta" x="31" y="20.4" text-anchor="middle" transform="rotate(-15 31 17)" font-size="9.6" letter-spacing=".6">A’S</text></g></svg>'),
      S(8, 100, 50, 18, { c: '#141414', z: 9 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#7b2b2b' }), sure: 'a' });

  // 1981: a white card, the photograph in a wide frame of one of the set's inks between black lines, the frame widening
  // along the foot; a baseball cap at the lower left in the team's color with the position and the team's name on it
  // in black, the name in two lines in a second ink at the lower right, the Topps logo on a baseball over the frame
  def('topps', 1981, { bg: '#f4f2ec', tex: ['grain'],
    pal: byTeam({ HOU: '#3f9ad6' }, ['#3f9ad6', '#88c540', '#e8632b', '#d8342d', '#f2c22c', '#8a3a9c', '#3a4fa8']),
    pal2: inks(['n', 'c'], { HOU: ['#d4e03a', '#e8502a'] }, [['#d4e03a', '#e8502a'], ['#f6f2e0', '#f2c22c'], ['#f2d63a', '#e8502a'], ['#f6f2e0', '#f2c22c'], ['#3a4fa8', '#e8632b'], ['#f2d63a', '#88c540'], ['#f2d63a', '#d8342d']], 4),
    ph: P(6, 5, 88, 112.5, { b: '0 0 0 .35cqw #141414, 0 0 0 1.5cqw pk, 0 0 0 1.85cqw #141414', f: 'saturate(1) contrast(1) sepia(.05)' }),
    L: [B(4.5, 117.5, 91, 14.2, { bg: 'pk', sh: '0 0 0 .35cqw #141414' }),
      V(0.5, 106.5, 50, 31, '<svg viewBox="0 0 50 31" style="{pk2}"><g transform="rotate(-9 24 18)"><path d="M5 26C2 13 9 4 21 3.4C32 3 38.4 10 39 19.4C45 20.4 49.5 23.6 47.4 27C36 30.6 16 30.4 6 28.6Z" style="fill:var(--c)" stroke="#141414" stroke-width=".8"/>' +
        '<path d="M39 19.4Q30 22.6 5.6 25" fill="none" stroke="#141414" stroke-width=".55"/><path d="M21 3.4Q19 13 18 24" fill="none" stroke="#141414" stroke-width=".25" opacity=".5"/>' +
        '<text x="21" y="13.2" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:5.2px;letter-spacing:.03em" fill="#141414" data-fit="24">{PF}</text>' +
        '<text x="21.4" y="21.6" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:9px" fill="#141414" data-fit="30">{TM}</text></g></svg>'),
      V(51, 119.6, 32, 12, '<svg viewBox="0 0 32 12" style="{pk2}"><g style="font-family:\'Wax F Archivo Expanded\';font-weight:800;font-size:5.2px;fill:var(--n);text-transform:uppercase" text-anchor="middle">' +
        '<text x="16" y="5" data-fit="31">{fn}</text><text x="16" y="10.6" data-fit="31">{ln}</text></g></svg>'),
      Kk(82, 112.5, 14, 14)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#1f3f78' }), sure: 'a' });

  // 1982: a white card, two thin colored lines down the left of the photograph that turn along its foot, the team's
  // name in heavy capitals and the name under it at the lower right, the position on a tab at the lower left
  def('topps', 1982, { bg: '#f6f4ee', tex: ['grain'],
    pal: byTeam({ ML4: '#3f7fd0' }, ['#3f7fd0', '#d8342d', '#2f8a46', '#7b3a1f', '#3a4fa8', '#8a3a9c']),
    pal2: byTeam({ ML4: '#ee8a2e' }, ['#ee8a2e', '#f2c22c', '#d8342d', '#3f9ad6', '#e8632b'], 4),
    ph: P(9.5, 3.5, 86.5, 113, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.02) contrast(1) sepia(.06) brightness(1.02)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140"><path d="M4.4 3.5V124H34" fill="none" stroke="{pk}" stroke-width="1.5"/><path d="M6.9 3.5V121.4H34" fill="none" stroke="{pk2}" stroke-width="1.5"/></svg>', { zi: 0 }),
      B(4, 127.5, 30, 8.5, { bg: 'pk' }),
      V(4, 127.5, 30, 8.5, pwSvg(30, 8.5, PW_UP, 'x="15" y="6" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.8px" fill="#fff" data-fit="27"')),
      T('TM', 34, 117.6, 62, 10, { f: 'grot', z: 8.6, c: 'pk2', al: 'r', up: 1 }), T('NM', 34, 127.4, 62, 8.6, { f: AN, w: 700, z: 7.4, c: 'pk', al: 'r', up: 1 }),
      S(30, 84, 52, 22, { c: '#141414', z: 10 }),
      Kk(73, 106, 20, 9)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });

  // 1983: the photograph in a thin line of one of the set's inks, a round second picture at its lower left ringed in the
  // same ink, a box in a second ink round it and along the foot, the name in two lines and the position at the lower
  // right on cream, the team's name in yellow on the box along the foot
  def('topps', 1983, { bg: '#f0ead8', tex: ['grain'],
    pal: byTeam({ SDN: '#2f9a4a' }, ['#2f9a4a', '#d8342d', '#3f7fd0', '#e8632b', '#8a3a9c', '#2f8a46']),
    pal2: byTeam({ SDN: '#7b2a1f' }, ['#7b2a1f', '#3a4fa8', '#d8342d', '#2f6a3a', '#7b2a1f', '#3a4fa8'], 4),
    ph: P(5.5, 4.2, 89, 111, { b: '0 0 0 .6cqw #f9f6ec, 0 0 0 1.1cqw pk', f: 'saturate(1.02) contrast(1) sepia(.06) brightness(1.02)' }),
    L: [B(4.4, 116.6, 91.2, 19.4, { bg: 'pk2' }), B(30, 117.2, 65, 12.6, { bg: '#f9f6ec', sh: '0 0 0 .35cqw pk' }),
      I(5, 90.5, 46, 45, { s: 'circle', sh: '0 0 0 .8cqw #f9f6ec, 0 0 0 1.5cqw pk', zm: 1.5, pos: '50% 18%', zi: 4 }),
      T('FN', 52, 117, 42, 5.2, { f: AN, w: 600, z: 5.6, c: 'pk', up: 1, al: 'r' }), T('LN', 52, 121.2, 42, 5.4, { f: AN, w: 600, z: 5.6, c: 'pk', up: 1, al: 'r' }),
      V(52, 126, 42, 4, pwSvg(42, 4, PW_UP, 'x="42" y="3.5" text-anchor="end" style="font-family:\'Wax F Poppins\';font-weight:500;font-size:3.6px" fill="#141414" data-fit="40"')),
      T('TM', 52, 129.6, 42, 6.8, { f: XB, z: 5, c: '#f2d63a', up: 1, al: 'r' }),
      Kk(73, 2.5, 21, 9.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#7b2b2b' }), sure: 'a' });

  // 1984: a white card, the team's name in tall capitals stacked down the left edge, outlined and shadowed, the
  // photograph beside it, a second, square picture at the lower left on a colored ground, the name and position in
  // wide capitals at the lower right
  def('topps', 1984, { bg: '#f6f4ee', tex: ['grain'],
    pal: byTeam({ NYA: '#8a3a9c' }, ['#8a3a9c', '#d8342d', '#3f7fd0', '#2f8a46', '#e8632b', '#3a4fa8']),
    pal2: byTeam({ NYA: '#f28a2e' }, ['#f28a2e', '#f2c22c', '#3f9ad6', '#88c540'], 4),
    ph: P(17.5, 3.5, 78.5, 118, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.04) contrast(1) sepia(.04)' }),
    L: [V(3, 3.5, 13, 91, '<svg viewBox="0 0 13 91"><g style="font-family:\'Wax F Archivo XB\';font-size:11.2px;letter-spacing:-.3em;writing-mode:vertical-rl;text-orientation:upright" stroke="#141414" stroke-width=".3" paint-order="stroke">' +
        '<text x="7.4" y=".8" textLength="90" lengthAdjust="spacingAndGlyphs" style="fill:color-mix(in srgb,{pk} 40%,#fff)" stroke="none">{TM}</text><text x="6.6" y=".2" textLength="90" lengthAdjust="spacingAndGlyphs" style="fill:{pk}">{TM}</text></g></svg>'),
      B(4.5, 97, 41, 39, { bg: 'pk2', sh: '0 0 0 .3cqw #141414' }), I(4.5, 97, 41, 39, { zm: 1.5, pos: '50% 12%', o: .96 }),
      T('FN', 49, 123.4, 47, 6.4, { f: AN, w: 700, z: 6.2, c: 'pk', up: 1 }),
      V(49, 128.6, 47, 7.4, '<svg viewBox="0 0 47 7.4" class="t7pw" data-ps="{PS}"><g style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:6.6px;fill:{pk};text-transform:uppercase">' +
        '<text x="0" y="6" data-fit="34">{ln}</text>' + posWords(PW_AB, 'x="47" y="6" text-anchor="end"', '{PS}') + '</g></svg>'),
      Kk(77.5, 2.5, 17.5, 8)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#3a4fa8' }), sure: 'a' });

  // 1985: the photograph nearly to the edge, a band in one of the set's inks along its foot, the team's name in heavy
  // capitals in that ink on a slanted banner in another across its lower left, the team's mark in a circle at its lower
  // right, the position over the name in black on the band
  def('topps', 1985, { bg: '#f6f4ee', tex: ['grain'],
    pal: byTeam({ BOS: '#2f4f9e' }, ['#2f4f9e', '#d8342d', '#2f8a46', '#e8632b', '#141414', '#8a3a9c']),
    pal2: byTeam({ BOS: '#e0442e' }, ['#e0442e', '#f2d63a', '#f2f2f2', '#3f9ad6', '#e8632b'], 4),
    ph: P(4.6, 4.2, 90.8, 110, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.04) contrast(1.02) sepia(.03)' }),
    L: [B(4.6, 112, 90.8, 21.5, { bg: 'pk2', sh: '0 0 0 .35cqw #141414' }),
      V(3, 97, 74, 30, '<svg viewBox="0 0 74 30"><path d="M1.6 15.4L70 2L72.6 17.2L4.2 30Z" fill="{pk}" stroke="#141414" stroke-width=".5"/>' +
        '<text x="37" y="23.6" text-anchor="middle" transform="rotate(-11 37 17)" style="font-family:\'Wax F Archivo XB\';font-size:11.6px;fill:{pk2}" stroke="#141414" stroke-width=".4" paint-order="stroke" data-fit="62">{TM}</text></svg>'),
      B(73.5, 101, 22.5, 22.5, { bg: '#fff', rd: 50, sh: '0 0 0 .5cqw pk2, 0 0 0 .8cqw #141414' }), G(76, 103.5, 17.5, 17.5, { kind: 'primary' }),
      V(30, 121.8, 63, 4.6, pwSvg(63, 4.6, PW_AB, 'x="29" y="4.2" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.2px" fill="#141414"', '{PS}')),
      T('NM', 26, 125.6, 68, 7.6, { f: AN, w: 700, z: 6.6, c: '#141414', up: 1, al: 'r' }),
      Kk(7.5, 5.5, 15, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1986: a black band across the top with the team's name in heavy capitals in one of the set's inks, white sides and
  // foot, the photograph in a thin dark line, the position in a circle of the same ink at its lower left, the name in
  // widely spaced black capitals along the foot
  var M86 = { NYN: '#ee7a2e', NYA: '#5fa8e8', BOS: '#e0443a', LAN: '#5fa8e8', CIN: '#e0443a', SLN: '#e0443a', DET: '#f28a2e', TOR: '#5fa8e8', KCA: '#5fa8e8', CHN: '#5fa8e8', OAK: '#f2d63a', PIT: '#f2d63a', SDN: '#f2a03a', HOU: '#f28a2e', BAL: '#f28a2e', SFN: '#f28a2e', ATL: '#e0443a', PHI: '#e0443a', MON: '#5fa8e8', CAL: '#e0443a', CHA: '#e0443a', CLE: '#e0443a', MIN: '#e0443a', ML4: '#f2d63a', SEA: '#5fc0c0', TEX: '#5fa8e8' };
  def('topps', 1986, { bg: 'linear-gradient(180deg,#121212 0 12.6%,#f6f4ee 12.6% 100%)', tex: ['grain'],
    pal: byTeam(M86, ['#ee7a2e', '#5fa8e8', '#e0443a', '#f2d63a']),
    ph: P(4.4, 18, 91.2, 106, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.04) contrast(1.02) sepia(.03)' }),
    L: [B(0, 12.6, 100, 4.5, { bg: '#121212' }), V(3, 1, 94, 17, '<svg viewBox="0 0 94 17"><text x="47" y="14.6" text-anchor="middle" style="font-family:\'Wax F Anton\';font-size:19px;letter-spacing:.01em;fill:{pk}" data-fit="92">{TM}</text></svg>'),
      B(7.5, 111, 10.5, 10.5, { bg: 'pk', rd: 50, sh: '0 0 0 .4cqw #141414' }),
      V(7.5, 111, 10.5, 10.5, pwSvg(10.5, 10.5, PW_AB, 'x="5.25" y="6.9" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.8px" fill="#141414" data-fit="8.6"', '{PS}')),
      T('NM', 3, 125.5, 94, 10, { f: 'grot', z: 6, c: '#141414', up: 1, al: 'c', ls: '.22em' }), Kk(77.5, 21.5, 15, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1987: wood grain round the photograph, the team's mark in a circle breaking its top left corner, the name in white
  // extended capitals on a box of the team's color across its foot, the Topps logo on the wood at the lower left
  def('topps', 1987, { bg: 'oak', tex: ['grain'],
    pal: byTeam({ OAK: '#3f9a49', SDN: '#f2b23a', HOU: '#f28a2e', MIN: '#d8342d', SEA: '#2f8a8a', KCA: '#3f7fd0', LAN: '#3f7fd0', NYN: '#3f7fd0' }, ['var(--t1)']),
    ph: P(6.5, 5.5, 87, 116.5, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.02) contrast(1.01) sepia(.05)' }),
    L: [B(2.5, 2.5, 23, 23, { bg: '#fbf8ef', rd: 50, sh: '0 0 0 .4cqw #141414' }), G(4.5, 4.5, 19, 19, { kind: 'primary' }),
      B(30, 118.6, 50.5, 14.4, { bg: 'pk', sh: '0 0 0 .4cqw #141414' }), T('FN', 30, 118.8, 50.5, 7, { f: XB, z: 4.9, c: '#fbfaf2', up: 1, al: 'c' }), T('LN', 30, 125.6, 50.5, 7.2, { f: XB, z: 5.2, c: '#fbfaf2', up: 1, al: 'c' }),
      Kk(10, 127, 16, 7)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a', note: 'wood grain' });

  // 1988: a white card, the photograph in a frame of one of the set's inks between black lines, the team's name in wide,
  // light, heavily outlined slab-serif capitals spread across its top, the name in two lines of white capitals on a
  // band of a second ink across its lower right corner. Inks: fr the frame, rb the band, lt the team's name.
  def('topps', 1988, { bg: '#f6f4ee', tex: ['grain'],
    pal: inks(['fr', 'rb', 'lt'], { CHN: ['#e0342d', '#2f5fd8', '#40c4ec'] },
      [['#e0342d', '#2f5fd8', '#40c4ec'], ['#2f5fd8', '#e0342d', '#f2d63a'], ['#2f8a46', '#f2d63a', '#f6f2e0'], ['#e8632b', '#2f5fd8', '#f2d63a'], ['#8a3a9c', '#e8519a', '#88c540'], ['#f2d63a', '#2f8a46', '#e0342d'], ['#3f9ad6', '#f28a2e', '#f6f2e0']]),
    ph: P(6.8, 5.6, 86.4, 123.6, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.06) contrast(1.02)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140" style="{pk}"><rect x="5.1" y="3.9" width="89.8" height="127.2" fill="none" style="stroke:var(--fr)" stroke-width="2.2"/>' +
        '<rect x="3.9" y="2.7" width="92.2" height="129.6" fill="none" stroke="#141414" stroke-width=".35"/></svg>', { zi: 0 }),
      V(5, 4, 90, 18, '<svg viewBox="0 0 90 18" style="{pk}"><g transform="translate(45 0) scale(1.55 1) translate(-45 0)" style="font-family:\'Wax F Bitter\',Georgia,serif;font-weight:800;font-size:13.6px;letter-spacing:.16em">' +
        '<text x="45" y="16.2" text-anchor="middle" fill="#141414" stroke="#141414" stroke-width="1.4" stroke-linejoin="round" data-fit="55">{TM}</text>' +
        '<text x="44.5" y="15.4" text-anchor="middle" style="fill:var(--lt)" stroke="#141414" stroke-width="1.25" stroke-linejoin="round" paint-order="stroke" data-fit="55">{TM}</text></g></svg>'),
      V(46, 93, 49, 39, '<svg viewBox="0 0 49 39" style="{pk}"><path d="M49 0V12.6L16.6 39H0Z" style="fill:var(--rb)" stroke="#141414" stroke-width=".4"/>' +
        '<g transform="rotate(-50.6 26 22)" style="font-family:\'Wax F Bitter\',Georgia,serif;font-weight:800;text-transform:uppercase" fill="#fbfaf2" stroke="#1d2a4a" stroke-width=".5" paint-order="stroke">' +
        '<text x="26" y="20.6" text-anchor="middle" font-size="5.4" data-fit="30">{fn}</text><text x="26" y="26.4" text-anchor="middle" font-size="5.4" data-fit="36">{ln}</text></g></svg>', { zi: 3 }),
      Kk(11, 121, 14, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1989: a white card, the photograph in a colored frame with a rounded top left corner, the team's name in its own
  // script over a curved band carrying the name in heavy capitals at the foot, the band lying on a second band of
  // another ink. Inks: u the band underneath, o the band, s the script, n the name.
  def('topps', 1989, { bg: '#f6f4ee', tex: ['grain'],
    pal: byTeam({ HOU: '#ecae32' }, ['#ecae32', '#3a4fa8', '#d8342d', '#2f8a46', '#8a3a9c', '#3f9ad6']),
    pal2: inks(['u', 'o', 's', 'n'], { HOU: ['#2f4fa8', '#ee7a2e', '#ee7a2e', '#f6e04a'] },
      [['#2f4fa8', '#ee7a2e', '#ee7a2e', '#f6e04a'], ['#d8342d', '#3f9ad6', '#3f9ad6', '#fbfaf2'], ['#3a4fa8', '#2f8a46', '#2f8a46', '#fbfaf2'], ['#2f8a46', '#e8632b', '#e8632b', '#f6e04a'], ['#8a3a9c', '#f2c22c', '#d8342d', '#141414']], 4),
    ph: P(6.5, 5.5, 87, 120, { b: '0 0 0 .5cqw #fbf9f2, 0 0 0 1.3cqw pk', f: 'saturate(1.04) contrast(1.01) sepia(.04)', br: '9cqw 0 0 0' }),
    L: [V(12, 104, 86, 34, '<svg viewBox="0 0 86 34" style="{pk2}"><path d="M1 25Q42 13.4 84 30.6L82.2 34.6Q42 21.6 3.2 33.4Z" style="fill:var(--u)" stroke="#141414" stroke-width=".35"/><path d="M1 20.6Q42 9 84 26.6L83 31.8Q42 17.4 3.4 30.4Z" style="fill:var(--o)" stroke="#141414" stroke-width=".35"/>' +
        '<defs><path id="b89" d="M5 28Q42 16.6 82 30"/></defs><text style="font-family:\'Wax F Archivo XB\';font-size:6.6px;letter-spacing:.06em;fill:var(--n)"><textPath href="#b89" startOffset="50%" text-anchor="middle" data-fit="72">{NM}</textPath></text>' +
        '<text x="83" y="14.6" text-anchor="end" style="font-family:\'Wax F Kaushan Script\';font-size:17px;fill:var(--s)" stroke="#141414" stroke-width=".5" transform="rotate(-6 83 14.6)" data-fit="56">{tm}</text></svg>', { zi: 3 }),
      Kk(14.5, 13, 14, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#3a4fa8' }), sure: 'a' });
})(typeof window !== 'undefined' ? window : globalThis);
