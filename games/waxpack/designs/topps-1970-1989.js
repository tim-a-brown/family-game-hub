'use strict';
// Topps 1970-1989: each year's card front as close to the real card as it can be drawn (designs.js has the format and
// its "Kit features"; WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, bk = K.bk, Kk = K.K;
  // the year's lettering (games/waxpack/fonts/topps70s80s.css): a Franklin Gothic condensed (most names, teams and positions),
  // Futura and Avant Garde caps, two scripts, a Clarendon, Helvetica extended, a heavy condensed display, a black extended
  var AN = "'Wax F Archivo Narrow'", OS = "'Wax Block'", AX = "'Wax F Archivo Expanded'";
  var XB = "'Wax F Archivo XB'";
  var G70 = 'saturate(.82) contrast(.94) sepia(.14) brightness(1.04)';

  // ── Inks by team ──
  // These sets took a combination of their own inks for each club (the 1972 Braves an orange-red frame with lime letter
  // blocks, the 1975 Royals green over purple with pink letters), not the team's own colors: spec.pal is a map {club:
  // named inks} read as pk.name in a style and {pk.name} in a shape. The clubs a real card was seen for are named; the
  // others take the set's inks in turn (_ as a list). An ink may also carry a word ({pk.lg}: 'A.L.') or a display value.
  var CLUBS = 'ATL BAL BOS CAL CHA CHN CIN CLE DET HOU KCA LAN MIN ML4 MON NYA NYN OAK PHI PIT SDN SEA SE1 SFN SLN TEX TOR WS2'.split(' ');
  var AL = { BAL: 1, BOS: 1, CAL: 1, CHA: 1, CLE: 1, DET: 1, KCA: 1, MIN: 1, ML4: 1, NYA: 1, OAK: 1, SEA: 1, SE1: 1, TEX: 1, TOR: 1, WS2: 1 };
  // every club named, each with its league's inks laid over (the All-Star badges say A.L. or N.L.)
  function withLg(map, dflt, al, nl) {
    var o = {};
    CLUBS.forEach(function (tc, k) { o[tc] = Object.assign({}, map[tc] || dflt[k % dflt.length], AL[tc] ? al : nl); });
    o._ = dflt.map(function (d) { return Object.assign({}, d, nl); });
    return o;
  }
  // which of the team's name (tn) or the A's own A'S (ta) shows
  function nameShow(m) { var o = {}; for (var k in m) o[k] = Object.assign({ tn: 'inline', ta: 'none' }, m[k]); return o; }
  function one(map, dflt) { var o = Object.assign({}, map); o._ = dflt; return o; }

  // ── The position as each set worded it (spec.pos, or a layer's pm) ──
  var PW_UP = { P: 'PITCHER', C: 'CATCHER', '1B': '1ST BASE', '2B': '2ND BASE', '3B': '3RD BASE', SS: 'SHORTSTOP', OF: 'OUTFIELD', DH: 'DES. HITTER', IF: 'INFIELD' };
  var PW_73 = { P: 'PITCHER', C: 'CATCHER', '1B': '1st BASE', '2B': '2nd BASE', '3B': '3rd BASE', SS: 'SHORTSTOP', OF: 'OUTFIELD', DH: 'DES. HITTER', IF: 'INFIELD' };
  var PW_AB = { P: 'P', C: 'C', '1B': '1B', '2B': '2B', '3B': '3B', SS: 'SS', OF: 'OF', DH: 'DH' };

  // ── A player at his position, as the 1973 and 1976 sets drew him: a figure for each kind of position ──
  // <use href="#w7f-{ps}"> with a layer pm naming the figure; drawn in currentColor with --sw for the limbs' weight
  // each figure: its limbs (strokes), its trunk (a filled shape), its head, a glove or a bat
  var FIGS = {
    p: { l: 'M24 14L31 16L34 10M17 14L12 18L13 22M22 27L23 37L22 47L25.5 47M20 27L13 29L14 37', t: '17,13 24,13 24,27 19,27', h: [21, 8], g: [13, 23] },
    c: { l: 'M16 22L10 26M22 21L20 29M24 31L16 36L18 46L15 46.5M25 31L32 36L29 46L32 46.5', t: '16,20 23,19 27,30 21,31', h: [18, 15], g: [8, 27] },
    i: { l: 'M15 18L12 27L15 33M25 18L28 27L25 33M18 29L12 38L9 47L6 47.5M23 29L29 38L32 47L35 47.5', t: '15,17 25,17 24,29 17,29', h: [20, 12], g: [15, 34] },
    o: { l: 'M17 17L15 9L16 3M23 17L26 9L25 3M18 30L13 38L8 45M22 30L26 39L24 48L27.5 48', t: '16,17 24,17 23,30 17,30', h: [20, 12], g: [25, 1.5] },
    f: { l: 'M11 20L5 23L2 24M17 18L16 26M20 28L10 38L3 47M23 27L30 37L35 47L38 47', t: '11,19 17,16 24,26 19,28', h: [11, 13], g: [1.5, 24] },
    b: { l: 'M15 16L21 19L26 16M22 16L26 16M17 28L12 38L10 48L7 48M21 28L27 38L28 48L31 48', t: '15,15 22,15 22,28 16,28', h: [18, 10], bat: 'M26 16L34 1.5' }
  };
  var FIGDEFS = '<defs>' + Object.keys(FIGS).map(function (k) {
    var f = FIGS[k];
    return '<symbol id="w7f-' + k + '" viewBox="0 0 40 50" overflow="visible"><g fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
      (f.bat ? '<path d="' + f.bat + '" fill="none" style="stroke-width:calc(var(--sw,4.4) - 1.8)"/>' : '') +
      '<path d="' + f.l + '" fill="none" style="stroke-width:var(--sw,4.4)"/>' +
      '<polygon points="' + f.t + '" style="stroke-width:calc(var(--sw,4.4) - 3.4)"/>' +
      '<circle cx="' + f.h[0] + '" cy="' + f.h[1] + '" r="3.3" style="stroke-width:calc(var(--sw,4.4) - 4.4)"/>' +
      '<path d="M' + (f.h[0] - 3.4) + ' ' + (f.h[1] - 1.2) + 'h-2.6" fill="none" style="stroke-width:calc(var(--sw,4.4) - 3)"/>' +
      (f.g ? '<circle cx="' + f.g[0] + '" cy="' + f.g[1] + '" r="2.3" style="stroke-width:calc(var(--sw,4.4) - 4.4)"/>' : '') + '</g></symbol>';
  }).join('') + '</defs>';
  var FIGPM = { P: 'p', C: 'c', '1B': 'f', '2B': 'i', '3B': 'i', SS: 'i', IF: 'i', OF: 'o', DH: 'b', UT: 'i' };

  // ── The Topps All-Star Rookie trophy: a gold cup on a base lettered TOPPS ALL-STAR ROOKIE. On the card after a season
  // on the Topps All-Star Rookie team (when: 'asr', asrookie.js), in the years Topps printed it (to 1978, and from 1987).
  // Where it stands was seen on real cards in 1977 (Fidrych), 1978 (Murray) and 1987 (Canseco); elsewhere it is placed
  // where the design has room. ──
  var TROPHY = '<svg viewBox="0 0 16 22"><path d="M1.5 1.5H14.5Q14.5 9 9.4 10.6V12.6H11.6V14H4.4V12.6H6.6V10.6Q1.5 9 1.5 1.5Z" fill="#f1cf2a" stroke="#3a2a10" stroke-width=".45"/>' +
    '<ellipse cx="8" cy="1.6" rx="6.5" ry="1.1" fill="#f7e27a" stroke="#3a2a10" stroke-width=".35"/><path d="M3.6 3.4Q4.4 8 7.6 9.4" fill="none" stroke="#fff6b0" stroke-width=".6"/>' +
    '<rect x="2" y="14" width="12" height="7.4" fill="#f1cf2a" stroke="#3a2a10" stroke-width=".45"/>' +
    '<text x="8" y="17.4" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:2.8px" fill="#141414">TOPPS</text>' +
    '<text x="8" y="20.2" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:1.7px" fill="#141414">ALL-STAR ROOKIE</text></svg>';

  // 1970: gray borders, the photograph in a thin white frame, the team's name in heavy capitals at the top right of the
  // photograph (each card in one of the set's inks; the A's say A'S), the name in script and the position in red
  // capitals on the gray band along the foot, a short white rule between them
  def('topps', 1970, { bg: 'radial-gradient(circle at 30% 20%,#b5b5b3,#a3a3a1 60%,#9c9c9a)', tex: ['grain'], pos: PW_UP,
    pal: one(nameShow({ PIT: { tm: '#d8262c' }, ATL: { tm: '#d8262c' }, NYN: { tm: '#ffffff' }, CIN: { tm: '#ffffff' }, OAK: { tm: '#d8262c', ta: 'inline', tn: 'none' } }),
      [{ tm: '#d8262c' }, { tm: '#ffffff' }, { tm: '#151a2e' }, { tm: '#f0c22c' }, { tm: '#2f63b8' }, { tm: '#e5531a' }].map(function (b) { return Object.assign({ tn: 'inline', ta: 'none' }, b); })),
    ph: P(4.5, 4.5, 91, 124, { f: G70, b: '0 0 0 .8cqw #f4f2ec' }),
    L: [V(26, 5, 66.5, 14, '<svg viewBox="0 0 66.5 14"><g style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:14.4px;fill:{pk.tm}" text-anchor="end">' +
        '<text x="66.5" y="12.6" style="display:{pk.tn}" data-fit="66">{TM}</text><text x="66.5" y="12.6" style="display:{pk.ta}">A’s</text></g></svg>'),
      T('nm', 5, 130.2, 62, 9, { f: 'scr', z: 8.4, c: '#151515' }), B(67.5, 131.6, .9, 6, { bg: '#f4f2ec' }),
      T('PF', 68, 130.4, 28, 9, { f: AN, w: 700, z: 5.6, c: '#b4441f', al: 'r' }), V(78, 104, 13, 18, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a', note: 'gray borders' });

  // 1971: black borders, the team's name in wide colored capitals across the top, the name and position in lower case
  // under it with a colored dot between, each in one of the set's inks, the photograph with rounded corners in a thin
  // white frame, a facsimile signature across its foot. Inks: tm the team, n the name, d the dot, p the position.
  def('topps', 1971, { bg: 'radial-gradient(circle at 50% 30%,#1b1d22,#101114 70%)', tex: ['grain'],
    pos: { P: 'pitcher', C: 'catcher', '1B': '1st base', '2B': '2nd base', '3B': '3rd base', SS: 'shortstop', OF: 'outfield', DH: 'des. hitter', IF: 'infield' },
    pal: one({
      OAK: { tm: '#e5402c', n: '#d4e23a', d: '#7cc04a', p: '#f6f4ee' }, ATL: { tm: '#cfe24a', n: '#f4d83c', d: '#f6f4ee', p: '#f2913a' },
      SFN: { tm: '#f6f4ee', n: '#f2913a', d: '#a6e07a', p: '#f4d83c' }, MIN: { tm: '#e5402c', n: '#f6f4ee', d: '#5fb8e8', p: '#f4d83c' },
      BAL: { tm: '#8fc8f0', n: '#f2913a', d: '#e5402c', p: '#f6f4ee' }, PIT: { tm: '#f4d83c', n: '#f2913a', d: '#e5402c', p: '#5fb8e8' },
      CHN: { tm: '#5fb8e8', n: '#f6f4ee', d: '#f4d83c', p: '#f4d83c' }, CIN: { tm: '#f2913a', n: '#f4d83c', d: '#5fb8e8', p: '#f6f4ee' } },
      [{ tm: '#e5402c', n: '#f4d83c', d: '#5fb8e8', p: '#f6f4ee' }, { tm: '#f4d83c', n: '#f2913a', d: '#a6e07a', p: '#f6f4ee' }, { tm: '#5fb8e8', n: '#f6f4ee', d: '#f2913a', p: '#f4d83c' },
        { tm: '#a6e07a', n: '#f4d83c', d: '#e5402c', p: '#f6f4ee' }, { tm: '#f2913a', n: '#f6f4ee', d: '#5fb8e8', p: '#f4d83c' }, { tm: '#f6f4ee', n: '#f2913a', d: '#a6e07a', p: '#f4d83c' }]),
    ph: P(5, 20.5, 90, 115, { f: 'saturate(.95) contrast(1.02) sepia(.08)', b: '0 0 0 .7cqw #f4f2ec', s: 'rd' }),
    L: [T('TM', 3, 1.4, 94, 11, { f: AX, w: 800, z: 11.2, c: 'pk.tm', al: 'c', ls: '.05em' }),
      V(4.5, 11.6, 91, 8.4, '<svg viewBox="0 0 91 8.4"><g style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:8px">' +
        '<text x="0" y="6.6" style="fill:{pk.n};text-transform:lowercase" data-fit="56">{nm}</text>' +
        '<text x="91" y="6.6" text-anchor="end" data-fit="34"><tspan style="fill:{pk.d}">●</tspan> <tspan style="fill:{pk.p}">{pf}</tspan></text></g></svg>'),
      S(8, 110, 84, 22, { c: '#1a1a1a', z: 12 }), V(80, 104, 12, 17, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#cdbf98', hd: '#111' }), sure: 'a', note: 'black borders' });

  // 1972: a white card with a bright frame in two of the set's inks, the photograph under a tombstone arch ringed in
  // the second, the team's name in arched, outlined capitals over the arch, each letter standing on a block that runs
  // back toward a point over the card's middle (true perspective), a star at each shoulder, the name in serif capitals
  // on a pill at the foot. Inks: fr the frame, rl the rules, the stars and the pill, lf the letters' faces, ex their
  // blocks.
  var STAR = function (x, y, r) { var p = []; for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; p.push((x + q * Math.cos(a)).toFixed(2) + ',' + (y + q * Math.sin(a)).toFixed(2)); } return '<polygon points="' + p.join(' ') + '" style="fill:{pk.rl}" stroke="#1d1d1d" stroke-width=".35"/>'; };
  var ARCH72 = function (o) { var x0 = 11 - o, x1 = 89 + o, y0 = 21 - o, y1 = 128 + o, rx = 39 + o, ry = 12 + o; return 'M' + x0 + ' ' + (y0 + ry) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + x1 + ' ' + (y0 + ry) + 'V' + (y1 - 3) + 'Q' + x1 + ' ' + y1 + ' ' + (x1 - 3) + ' ' + y1 + 'H' + (x0 + 3) + 'Q' + x0 + ' ' + y1 + ' ' + x0 + ' ' + (y1 - 3) + 'Z'; };
  var archClip = function (ry) { var p = []; for (var i = 0; i <= 24; i++) { var a = Math.PI * i / 24; p.push((50 - 50 * Math.cos(a)).toFixed(2) + '% ' + (ry - ry * Math.sin(a)).toFixed(2) + '%'); } return 'polygon(' + p.join(',') + ',100% 100%,0 100%)'; };
  var TP72 = '<textPath href="#a72" startOffset="50%" text-anchor="middle" data-fit="80">{TM}</textPath>';
  // the blocks: copies of the word scaled out from a vanishing point over the card's middle, so the letters at the left
  // run back down and to the left and those at the right down and to the right, as on the card
  var EXT72 = (function () {
    var o = '', N = 12;
    for (var k = N; k >= 1; k--) {
      var s = (1 + k * .0125).toFixed(4);
      o += '<text style="fill:{pk.ex}" transform="translate(50 -14) scale(' + s + ') translate(-50 14)" stroke="#1d1d1d" stroke-width="' + (k === N ? 1.1 : 0) + '" paint-order="stroke">' + TP72 + '</text>';
    }
    return o;
  })();
  var FR72 = 'M4.2 13a3 3 0 0 1 3-3H17Q50-2 83 10H92.8a3 3 0 0 1 3 3V133.8a3 3 0 0 1-3 3H7.2a3 3 0 0 1-3-3Z';
  var FI72 = 'M5.6 14.4a2 2 0 0 1 2-2H17.6Q50-1.4 82.4 12.4H92.4a2 2 0 0 1 2 2V133.4a2 2 0 0 1-2 2H7.6a2 2 0 0 1-2-2Z';
  def('topps', 1972, { bg: '#f3f0e6', tex: ['grain'],
    pal: one({
      ATL: { fr: '#e0482b', rl: '#f3e23c', lf: '#e0482b', ex: '#b8e04a' }, SFN: { fr: '#f6d83a', rl: '#e0482b', lf: '#e0482b', ex: '#3a2a1c' },
      CIN: { fr: '#7cb342', rl: '#f3e23c', lf: '#3a8ad8', ex: '#f3e23c' }, CAL: { fr: '#5fa8e0', rl: '#f3e23c', lf: '#3a6fc8', ex: '#a8d84a' } },
      [{ fr: '#e0482b', rl: '#f3e23c', lf: '#e0482b', ex: '#b8e04a' }, { fr: '#3f7fcf', rl: '#f3e23c', lf: '#f3e23c', ex: '#e0482b' }, { fr: '#6aab3d', rl: '#f7d23a', lf: '#3a8ad8', ex: '#f3e23c' },
        { fr: '#ee9b35', rl: '#5f9ee0', lf: '#5f9ee0', ex: '#f3e23c' }, { fr: '#8a5bb5', rl: '#b8e04a', lf: '#b8e04a', ex: '#f3e23c' }, { fr: '#e8519a', rl: '#f3e23c', lf: '#f3e23c', ex: '#5f9ee0' },
        { fr: '#f6d83a', rl: '#e0482b', lf: '#e0482b', ex: '#3a2a1c' }, { fr: '#5fa8e0', rl: '#f3e23c', lf: '#3a6fc8', ex: '#a8d84a' }]),
    ph: P(11, 21, 78, 107, { cp: archClip(12 / 107 * 100), f: 'saturate(.86) contrast(.96) sepia(.12) brightness(1.04)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140">' +
        '<path d="' + FR72 + '" style="fill:{pk.rl}" stroke="#1d1d1d" stroke-width=".45"/><path d="' + FI72 + '" style="fill:{pk.fr}" stroke="#1d1d1d" stroke-width=".4"/>' +
        '<path d="' + ARCH72(2.6) + '" fill="#1d1d1d"/><path d="' + ARCH72(2.2) + '" style="fill:{pk.rl}"/><path d="' + ARCH72(.5) + '" fill="#1d1d1d"/>' +
        STAR(8.3, 32, 2.3) + STAR(91.7, 32, 2.3) + '</svg>', { zi: 0 }),
      V(0, 0, 100, 40, '<svg viewBox="0 0 100 40"><defs><path id="a72" d="M8.5 26.5Q50 10 91.5 26.5"/></defs>' +
        '<g style="font-family:\'Wax F Jost\';font-weight:600;font-size:17.4px;letter-spacing:.04em;stroke-linejoin:round">' + EXT72 +
        '<text style="fill:{pk.lf}" stroke="#1d1d1d" stroke-width="1" paint-order="stroke">' + TP72 + '</text>' +
        '</g></svg>', { zi: 3 }),
      V(18, 127.5, 64, 9.5, '<svg viewBox="0 0 64 9.5"><rect x=".5" y=".5" width="63" height="8.5" rx="4.25" style="fill:{pk.rl}" stroke="#1d1d1d" stroke-width=".4"/>' +
        '<rect x="2" y="1.8" width="60" height="5.9" rx="2.95" fill="#fbf8ec" stroke="#1d1d1d" stroke-width=".35"/>' +
        '<text x="32" y="6.4" text-anchor="middle" style="font-family:\'Wax Pagella\',Georgia,serif;font-weight:700;font-size:4.6px" fill="#151515" data-fit="54">{NM}</text></svg>', {}), V(73, 100, 14, 19, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#dcd0a8', hd: '#2a63a5' }), sure: 'a', note: 'the arched frame and the team name in bright letters' });

  // 1973: a cream card, the photograph in a heavy black frame with rounded corners whose lower right corner gives way to
  // a colored circle with a black figure of a player at his position; the name in a light geometric capital in one of
  // the set's inks, the team in wide capitals in another (or black), the position in black along the foot.
  // Inks: n the name, t the team, c the circle.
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
  def('topps', 1973, { bg: '#efe9db', tex: ['grain'], pos: PW_73,
    pal: one({
      CAL: { n: '#3a8ad8', t: '#1c1a18', c: '#e0402e' }, CHA: { n: '#3fa04a', t: '#e8468a', c: '#e0402e' }, ATL: { n: '#3a8ad8', t: '#d8409a', c: '#f2a6d2' },
      PIT: { n: '#ee8b35', t: '#3a8ad8', c: '#3f9a5a' }, CIN: { n: '#3a8ad8', t: '#1c1a18', c: '#7cc0e8' } },
      [{ n: '#3a8ad8', t: '#1c1a18', c: '#e0402e' }, { n: '#ee8b35', t: '#3a8ad8', c: '#3f9a5a' }, { n: '#3fa04a', t: '#e8468a', c: '#e0402e' }, { n: '#3a8ad8', t: '#d8409a', c: '#f2a6d2' },
        { n: '#e0402e', t: '#1c1a18', c: '#e8c23a' }, { n: '#3a8ad8', t: '#1c1a18', c: '#7cc0e8' }, { n: '#c0509a', t: '#3a8ad8', c: '#e8c23a' }]),
    ph: P(B73[0], B73[1], B73[2], B73[3], { f: 'saturate(.8) contrast(.95) sepia(.16) brightness(1.03)', cp: CLIP73 }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140"><path d="' + FR73 + '" fill="none" stroke="#141414" stroke-width="1.1"/>' +
        '<circle cx="' + C73.x + '" cy="' + C73.y + '" r="11.2" style="fill:{pk.c}"/></svg>', { zi: 3 }),
      V(72, 101, 22, 27.5, '<svg viewBox="0 0 40 50">' + FIGDEFS + '<use href="#w7f-{ps}" style="color:#141414;--sw:4.4"/></svg>', { zi: 4, pm: FIGPM }),
      V(5, 119, 64, 12.8, '<svg viewBox="0 0 64 12.8"><g style="font-family:\'Wax F Poppins\';font-weight:500;text-transform:uppercase;fill:{pk.n}">' +
        '<text x=".3" y="4.6" font-size="5.2" data-fit="60">{fn}</text><text x="0" y="12" font-size="8.2" letter-spacing="-.1" data-fit="62">{ln}</text></g></svg>'),
      T('FT', 5.2, 131.4, 62, 6, { f: AX, w: 800, z: 3.6, c: 'pk.t', up: 1 }),
      T('pf', 66, 131.4, 29.5, 6, { f: AX, w: 800, z: 3.6, c: '#1c1a18', al: 'r' }), V(7, 92, 12, 16.5, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#d0c3a0', hd: '#8a3b1d', pn: 'cartoon' }), sure: 'a' });

  // 1974: a white card with a frame in one of the set's inks: the city on a tab at the top left with the position
  // beside it, the photograph with rounded corners inside a ring and the colored band, the name in wide capitals at
  // the lower left and the team's name on a notched pennant at the lower right. Inks: fr the tab, band and pennant, tx
  // their lettering, rg the ring.
  def('topps', 1974, { bg: '#f4f2ec', tex: ['grain'], pos: PW_UP,
    pal: one({ SDN: { fr: '#d97a2b', tx: '#2a2118', rg: '#f3d636' }, CAL: { fr: '#d8389a', tx: '#ffffff', rg: '#a8b0b8' }, PIT: { fr: '#1d1d1d', tx: '#f3d636', rg: '#f3d636' } },
      [{ fr: '#d97a2b', tx: '#2a2118', rg: '#f3d636' }, { fr: '#3f7fc9', tx: '#ffffff', rg: '#f3d636' }, { fr: '#d23b33', tx: '#ffffff', rg: '#f3d636' }, { fr: '#3e9a4e', tx: '#f3d636', rg: '#f3d636' },
        { fr: '#8a5bb5', tx: '#ffffff', rg: '#f3d636' }, { fr: '#e2a92c', tx: '#2a2118', rg: '#d23b33' }, { fr: '#d8389a', tx: '#ffffff', rg: '#a8b0b8' }, { fr: '#1d1d1d', tx: '#f3d636', rg: '#f3d636' }]),
    ph: P(8.6, 14.4, 82.8, 105.2, { s: 'rd', f: 'saturate(.88) contrast(.96) sepia(.1) brightness(1.03)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140">' +
        '<path d="M5 13V7a4 4 0 0 1 4-4H55l-4 9z" style="fill:{pk.fr}" stroke="#2a2a2a" stroke-width=".5"/>' +
        '<rect x="5.5" y="12" width="89" height="110" rx="5" style="fill:{pk.fr}" stroke="#2a2a2a" stroke-width=".5"/>' +
        '<rect x="7.4" y="13.2" width="85.2" height="107.6" rx="4.3" style="fill:{pk.rg}" stroke="#2a2a2a" stroke-width=".35"/>' +
        '<path d="M49 123.4H91a4 4 0 0 0 4-4V122.5 132a4 4 0 0 1-4 4H49L54.5 129.7Z" style="fill:{pk.fr}" stroke="#2a2a2a" stroke-width=".5"/></svg>', { zi: 0 }),
      T('CT', 8, 3.2, 43, 9.2, { f: OS, z: 7, c: 'pk.tx', up: 1 }),
      T('PF', 55, 3.4, 39, 8.8, { f: AX, w: 800, z: 4.6, c: '#2a2118', al: 'c' }),
      T('FN', 5, 122, 46, 5.4, { f: AX, w: 800, z: 3.6, c: '#2a2118', al: 'c', up: 1 }), T('LN', 5, 126.4, 46, 8.6, { f: AX, w: 800, z: 5.2, c: '#2a2118', al: 'c', up: 1 }),
      T('TM', 55, 123.8, 39, 12, { f: AX, w: 800, z: 6, c: 'pk.tx', al: 'c', up: 1 }), V(77, 100, 13, 18, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#cde0c4', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });

  // 1975: borders in two of the set's bright inks, one above and one below; the team's name in heavy extended capitals
  // with a black drop shadow across the top in a third; the photograph in a white frame with rounded corners and a
  // black shadow; a baseball at its lower right with the position on it (an All-Star's card a white star lettered AL or
  // NL ALL STAR over the position); the name in capitals in a fourth ink along the foot; a facsimile signature.
  // Inks: top, bot the borders, tm the team, nm the name, lg the league.
  var B75 = [{ top: '#8cc63f', bot: '#7a3b9a', tm: '#e6449a', nm: '#fbfaf2' }, { top: '#e6449a', bot: '#f3d93b', tm: '#3fa6dc', nm: '#141414' }, { top: '#3fa6dc', bot: '#f28a2e', tm: '#f3d93b', nm: '#fbfaf2' },
    { top: '#f3e23a', bot: '#d6342c', tm: '#4aa8e0', nm: '#f3e23a' }, { top: '#f07a28', bot: '#3a2418', tm: '#d8342d', nm: '#f3e23a' }, { top: '#d6342c', bot: '#2f8a46', tm: '#f3d93b', nm: '#fbfaf2' },
    { top: '#7a3b9a', bot: '#e6449a', tm: '#f3d93b', nm: '#fbfaf2' }, { top: '#2f8a46', bot: '#f3d93b', tm: '#d6342c', nm: '#141414' }];
  def('topps', 1975, { bg: 'linear-gradient(180deg,pk.top 0 51.4%,pk.bot 51.4% 100%)', tex: ['grain'], pos: 'ord',
    pal: withLg({ KCA: B75[0], CHA: B75[3], ML4: B75[4] }, B75, { lg: 'AL' }, { lg: 'NL' }),
    ph: P(6, 17.5, 88, 107.5, { s: 'rd', b: '0 0 0 1.1cqw #f6f3ea, 0 0 0 1.4cqw #141414, .6cqw .7cqw 0 1.4cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 2.2, 92, 14, '<svg viewBox="0 0 92 14"><g style="font-family:\'Wax F Archivo XB\';font-size:12.6px;letter-spacing:.01em">' +
        '<text x="47.6" y="13.4" text-anchor="middle" fill="#141414" data-fit="80">{TM}</text><text x="46" y="12" text-anchor="middle" style="fill:{pk.tm}" stroke="#141414" stroke-width=".25" paint-order="stroke" data-fit="80">{TM}</text></g></svg>'),
      V(71, 110.5, 25, 22.8, '<svg viewBox="0 0 23 21"><ellipse cx="12" cy="11.2" rx="10.6" ry="9.4" fill="#141414"/><ellipse cx="10.6" cy="10.2" rx="10" ry="8.8" fill="#faf7ee" stroke="#141414" stroke-width=".3"/>' +
        '<path d="M3 5.2q7.6-3.6 15.2 0M3 15.2q7.6 3.6 15.2 0" fill="none" stroke="#e04a4a" stroke-width=".8" stroke-dasharray=".7 .5"/>' +
        '<text x="10.6" y="12.2" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.9px" fill="#141414" data-fit="15">{pf}</text></svg>', { when: '!as' }),
      V(68, 104, 30, 29, '<svg viewBox="0 0 30 29"><polygon points="15,1 18.6,10.4 28.6,10.6 20.6,16.8 23.4,26.6 15,20.8 6.6,26.6 9.4,16.8 1.4,10.6 11.4,10.4" fill="#141414" transform="translate(.8 .8)"/>' +
        '<polygon points="15,1 18.6,10.4 28.6,10.6 20.6,16.8 23.4,26.6 15,20.8 6.6,26.6 9.4,16.8 1.4,10.6 11.4,10.4" fill="#fbfaf2" stroke="#141414" stroke-width=".4"/>' +
        '<g style="font-family:\'Wax F Archivo Narrow\';font-weight:700" fill="#2a5fb0" text-anchor="middle"><text x="15" y="11.8" font-size="4">{pk.lg}</text><text x="15" y="15.8" font-size="4">ALL STAR</text>' +
        '<text x="15" y="19.8" font-size="4" data-fit="12">{pf}</text></g></svg>', { when: 'as' }),
      S(12, 100, 60, 18, { c: '#141414', z: 9 }), T('NM', 6, 126.8, 68, 10, { f: AX, w: 800, z: 5.6, c: 'pk.nm', al: 'c', up: 1, ls: '.08em' }), V(9, 102, 13, 18, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#e6c1c9', hd: '#2b5d8f' }), sure: 'a', note: 'two-color borders' });

  // 1976: a white card, the photograph in a thin frame, two bands along the foot (the name on the first, the team's
  // name in black extended capitals on the second), a line drawing of a player at his position at the left over the
  // bands with the position in small capitals under it (an All-Star's card a yellow star lettered NL ALL STAR and the
  // position). Inks: nb, nt the name's band and letters, tb, tt the team's, fr the frame, lg the league.
  var B76 = [{ nb: '#d8342d', nt: '#fbf6e2', tb: '#f4d83a', tt: '#141414', fr: '#f4d83a' }, { nb: '#f28a2e', nt: '#fbf6e2', tb: '#4fb6e0', tt: '#141414', fr: '#3fa0a8' },
    { nb: '#e8519a', nt: '#fbf6e2', tb: '#f4d83a', tt: '#141414', fr: '#c8a030' }, { nb: '#e8519a', nt: '#f4d83a', tb: '#7a5ab0', tt: '#fbf6e2', fr: '#6a5ab0' },
    { nb: '#3e9a4e', nt: '#fbf6e2', tb: '#f28a2e', tt: '#141414', fr: '#3e9a4e' }, { nb: '#2f5fb0', nt: '#fbf6e2', tb: '#e8519a', tt: '#141414', fr: '#2f5fb0' },
    { nb: '#4aa3d6', nt: '#fbf6e2', tb: '#f4d83a', tt: '#141414', fr: '#4aa3d6' }];
  def('topps', 1976, { bg: '#f3f1ea', tex: ['grain'], pos: PW_UP,
    pal: withLg({ CIN: B76[0], KCA: B76[1], CAL: B76[2], ML4: B76[3] }, B76, { lg: 'AL' }, { lg: 'NL' }),
    ph: P(4, 3.5, 92, 110, { b: '0 0 0 .7cqw pk.fr, 0 0 0 1cqw #141414', f: 'saturate(.95) contrast(1) sepia(.08) brightness(1.02)' }),
    L: [B(4, 114, 92, 8.5, { bg: 'pk.nb' }), B(4, 122.5, 92, 8.5, { bg: 'pk.tb' }),
      T('NM', 24, 114, 72, 8.5, { f: AX, w: 800, z: 6.1, c: 'pk.nt', al: 'c', up: 1, ls: '.06em' }), T('TM', 24, 122.5, 72, 8.5, { f: XB, z: 7.4, c: 'pk.tt', al: 'c', up: 1, ls: '.04em' }),
      V(4, 103, 17, 27, '<svg viewBox="0 0 40 50">' + FIGDEFS + '<use href="#w7f-{ps}" style="color:#141414;--sw:6.6"/><use href="#w7f-{ps}" style="color:#fbfaf2;--sw:4.4"/></svg>', { zi: 4, pm: FIGPM, when: '!as' }),
      T('PF', 4, 131.4, 24, 4.4, { f: AN, w: 700, z: 3, c: '#141414', zi: 5, when: '!as' }),
      V(2, 104, 26, 29, '<svg viewBox="0 0 30 29"><polygon points="15,1 18.6,10.4 28.6,10.6 20.6,16.8 23.4,26.6 15,20.8 6.6,26.6 9.4,16.8 1.4,10.6 11.4,10.4" fill="#f3e23a" stroke="#141414" stroke-width=".6"/>' +
        '<g style="font-family:\'Wax F Archivo Narrow\';font-weight:700" fill="#141414" text-anchor="middle"><text x="15" y="11.6" font-size="3.6">{pk.lg}</text><text x="15" y="15.4" font-size="3.6">ALL STAR</text>' +
        '<text x="15" y="19.4" font-size="3.6" data-fit="11">{pf}</text></g></svg>', { when: 'as', zi: 5, pm: 'ord' }), V(78, 92, 14, 19, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });

  // 1977: a white card, the team's name in black extended italic capitals outlined in black at the top left, in one of
  // the set's inks, the name under it in another, the position on a pennant at the top right in a third, the
  // photograph in a thin frame, a facsimile signature; an All-Star's card a banner across the foot of the photograph,
  // red for the American League and blue for the National. Inks: tm, nm, pn the pennant, pt its letters, lg, ab the
  // banner, at its letters.
  var B77 = [{ tm: '#e8962a', nm: '#141414', pn: '#3ea3e0', pt: '#141414' }, { tm: '#e8519a', nm: '#88c540', pn: '#f4e23a', pt: '#141414' }, { tm: '#5fa8d8', nm: '#d8342d', pn: '#f4e23a', pt: '#141414' },
    { tm: '#d8342d', nm: '#d8342d', pn: '#f4e23a', pt: '#141414' }, { tm: '#5fa8d8', nm: '#141414', pn: '#f08a2e', pt: '#fbfaf2' }, { tm: '#d8342d', nm: '#141414', pn: '#3e9a4e', pt: '#fbfaf2' },
    { tm: '#88c540', nm: '#3a4fa8', pn: '#e8519a', pt: '#fbfaf2' }, { tm: '#3ea3e0', nm: '#d8342d', pn: '#88c540', pt: '#141414' }];
  def('topps', 1977, { bg: '#f3f1ea', tex: ['grain'], pos: PW_73,
    pal: withLg({ NYA: B77[0], CAL: B77[1], CHN: B77[2], DET: B77[3], KCA: B77[4], CIN: B77[5] }, B77, { lg: 'A.L.', ab: '#d8342d', at: '#f4e23a', as: '#5a1a10' }, { lg: 'N.L.', ab: '#4aa8e0', at: '#f4e23a', as: '#e8632b' }),
    ph: P(5, 21.5, 90, 114.5, { b: '0 0 0 .4cqw #fbf9f2, 0 0 0 .9cqw pk.pn, 0 0 0 1.15cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 1.5, 70, 19, '<svg viewBox="0 0 70 19"><text x="1" y="12.4" style="font-family:\'Wax F Archivo XBI\';font-size:14.6px;letter-spacing:-.03em;fill:{pk.tm}" stroke="#141414" stroke-width=".55" paint-order="stroke" data-fit="62">{TM}</text>' +
        '<text x="1.8" y="17.6" font-size="5.8" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;fill:{pk.nm}" data-fit="60">{NM}</text></svg>'),
      V(70, 1.5, 28, 17, '<svg viewBox="0 0 28 17"><g transform="rotate(-18 13 8)"><path d="M1.5 4H27L23 8.5L27 13H1.5Z" style="fill:{pk.pn}" stroke="#141414" stroke-width=".45"/><path d="M1.5 4V17" stroke="#141414" stroke-width=".7"/>' +
        '<text x="12.6" y="10.6" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.4px;fill:{pk.pt}" data-fit="19">{pf}</text></g></svg>'),
      S(8, 108, 70, 20, { c: '#141414', z: 10 }),
      V(5.6, 121.5, 88.8, 10.5, '<svg viewBox="0 0 88.8 10.5"><rect x=".4" y=".4" width="88" height="9.7" style="fill:{pk.ab}" stroke="#141414" stroke-width=".5"/><rect x="1.5" y="1.5" width="85.8" height="7.5" fill="none" stroke="#fbfaf2" stroke-width=".5"/>' +
        '<g style="fill:{pk.as}">' + STARS77(7, 5.3) + STARS77(81.8, 5.3) + '</g>' +
        '<text x="44.4" y="8.2" text-anchor="middle" style="font-family:\'Wax F Archivo XB\';font-size:6.6px;fill:{pk.at}" data-fit="64">{pk.lg} ALL-STARS</text></svg>', { when: 'as', zi: 4 }),
      V(77, 100, 14, 19, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });
  function STARS77(x, y) { var p = []; for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? 1.25 : 2.9; p.push((x + q * Math.cos(a)).toFixed(2) + ',' + (y + q * Math.sin(a)).toFixed(2)); } return '<polygon points="' + p.join(' ') + '"/>'; }

  // 1978: a white card, the photograph in a thin frame of one of the set's inks, the team's name in script in another
  // across its lower left corner, the name in black capitals at the lower right, the position on a baseball at the top
  // right, a rookie's trophy over the photograph's lower right. Inks: fr the frame, sc the script.
  def('topps', 1978, { bg: '#f4f2ec', tex: ['grain'], pos: 'of',
    pal: one({ MON: { fr: '#d8342d', sc: '#d8342d' }, BAL: { fr: '#d8342d', sc: '#4a4aa8' }, CAL: { fr: '#3e9a4e', sc: '#e8519a' } },
      [{ fr: '#d8342d', sc: '#3a4fa8' }, { fr: '#3e9a4e', sc: '#e8519a' }, { fr: '#3a4fa8', sc: '#d8342d' }, { fr: '#f2c22c', sc: '#2f8a46' }, { fr: '#e05a2a', sc: '#6a3c9c' }, { fr: '#3fa6dc', sc: '#e05a2a' }]),
    ph: P(5, 4.5, 90, 117, { b: '0 0 0 .6cqw #fbf9f2, 0 0 0 1.1cqw pk.fr', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(80, 6, 13, 13, '<svg viewBox="0 0 13 13"><circle cx="6.5" cy="6.5" r="6" fill="#faf7ee" stroke="#d8342d" stroke-width=".35"/><path d="M2.4 2.8q2.6 3.7 0 7.4M10.6 2.8q-2.6 3.7 0 7.4" fill="none" stroke="#d8342d" stroke-width=".35" stroke-dasharray=".6 .5"/>' +
        '<text x="6.5" y="8.2" text-anchor="middle" style="font-family:\'Wax Heavy\';font-size:4px" fill="#141414" data-fit="9">{PS}</text></svg>'),
      V(1.5, 117, 56, 18, '<svg viewBox="0 0 56 18"><text x="1" y="14" style="font-family:\'Wax F Damion\';font-size:16px;fill:{pk.sc}" stroke="#fff" stroke-width="1.1" paint-order="stroke" transform="skewX(-6)" data-fit="54">{tm}</text></svg>'),
      T('NM', 46, 127.4, 50, 9, { f: AN, w: 600, z: 6, c: '#141414', al: 'r', up: 1 }),
      V(70, 97, 16, 22, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#1f3f78' }), sure: 'a' });

  // 1979: a white card, the photograph in a thin black line, the name and position in wide capitals in one of the set's
  // inks under it, the team's name in heavy capitals on a banner with notched ends in another, the Topps logo on a
  // baseball at the lower left; an All-Star's card a banner over the name, A.L. ALL★STAR or N.L. ALL★STAR.
  // Inks: nm the name, bn the banner, bt its letters, lg, ab, at the All-Star banner.
  var B79 = [{ nm: '#4aa8e0', bn: '#e8632b', bt: '#141414' }, { nm: '#141414', bn: '#f2e23a', bt: '#3e9a4e' }, { nm: '#d8342d', bn: '#7a2a2a', bt: '#f2d63a' }, { nm: '#d8342d', bn: '#6a3a9c', bt: '#fbfaf2' },
    { nm: '#3e9a4e', bn: '#f2e23a', bt: '#d8342d' }, { nm: '#3a4fa8', bn: '#f28a2e', bt: '#1d2a5a' }, { nm: '#e8519a', bn: '#3fa6dc', bt: '#141414' }];
  def('topps', 1979, { bg: '#f4f2ec', tex: ['grain'], pos: 'of',
    pal: withLg({ SDN: B79[0], BAL: B79[1], KCA: B79[2], PHI: B79[3], CAL: B79[4], CIN: B79[4], NYA: B79[5] }, B79,
      { lg: 'A.L.', ab: '#8a2a1f', at: '#f2d63a' }, { lg: 'N.L.', ab: '#3a5fc8', at: '#e8519a' }),
    ph: P(4.2, 3.6, 91.6, 113, { b: '0 0 0 .35cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.08) brightness(1.02)' }),
    L: [T('NM', 21, 116.8, 56, 7.6, { f: AX, w: 800, z: 5.5, c: 'pk.nm', up: 1, al: 'c' }),
      T('PS', 77, 116.8, 19, 7.6, { f: AX, w: 800, z: 5.5, c: 'pk.nm', al: 'r' }),
      V(22, 110.6, 66, 6.6, '<svg viewBox="0 0 66 6.6"><path d="M0 .3H66L64 3.3L66 6.3H0L2 3.3Z" style="fill:{pk.ab}" stroke="#141414" stroke-width=".3"/>' +
        '<text x="33" y="5.2" text-anchor="middle" style="font-family:\'Wax Pagella\',Georgia,serif;font-weight:700;font-size:4.8px;fill:{pk.at}">{pk.lg} ALL★STAR</text></svg>', { when: 'as', zi: 4 }),
      V(10, 124, 87, 12, '<svg viewBox="0 0 87 12"><path d="M0 1H87L84 6L87 11H0L3 6Z" fill="#141414"/><path d="M2 2H85L82.5 6L85 10H2L4.5 6Z" style="fill:{pk.bn}"/>' +
        '<text x="46" y="9.6" text-anchor="middle" style="font-family:\'Wax F Archivo XB\';font-size:8.4px;fill:{pk.bt}" data-fit="66">{TM}</text></svg>'),
      Kk(2.5, 111, 19, 19)],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a' });

  // 1980: a white card, the photograph with rounded corners in a colored line, the name in black capitals at the top
  // right, the position on a curled pennant at the top left, the team's name on a curled pennant at the lower right,
  // the two pennants in two of the set's inks, each lettered in the other's; a facsimile signature. The Athletics'
  // cards say A'S. Inks: fr the frame, a the team's pennant, b the position's, tn and ta which name shows.
  var B80 = [{ fr: '#3f9ad6', a: '#3e9a4e', b: '#f2e23a' }, { fr: '#d8342d', a: '#d8342d', b: '#f2d63a' }, { fr: '#3a4fa8', a: '#3a4fa8', b: '#f28a2e' }, { fr: '#e8632b', a: '#e8632b', b: '#3f9ad6' },
    { fr: '#8a3a9c', a: '#8a3a9c', b: '#88c540' }, { fr: '#2f8a46', a: '#e8519a', b: '#f2e23a' }];
  def('topps', 1980, { bg: '#f4f2ec', tex: ['grain'], pos: PW_UP,
    pal: one(nameShow({ OAK: { fr: '#3f9ad6', a: '#3e9a4e', b: '#f2e23a', tn: 'none', ta: 'inline' } }), B80.map(function (b) { return Object.assign({ tn: 'inline', ta: 'none' }, b); })),
    ph: P(6, 12, 88, 123.5, { s: 'rd', b: '0 0 0 .45cqw #fbf9f2, 0 0 0 1.5cqw pk.fr', f: 'saturate(.98) contrast(.98) sepia(.06) brightness(1.02)' }),
    L: [T('NM', 34, 1.5, 62, 9, { f: AN, w: 600, z: 6.8, c: '#141414', up: 1, al: 'r' }),
      V(1, 2, 34, 22, '<svg viewBox="0 0 34 22"><path d="M3 12L29 3L30 10L5 19Z" style="fill:{pk.b}" stroke="#141414" stroke-width=".45"/><path d="M3 12Q1 17 3.6 21Q5 20 5 19" style="fill:{pk.b}" stroke="#141414" stroke-width=".45"/>' +
        '<text x="17" y="13.4" text-anchor="middle" transform="rotate(-19 17 11)" style="font-family:\'Wax F Archivo Expanded\';font-weight:800;font-size:3.7px;fill:{pk.a}" data-fit="22">{PF}</text></svg>'),
      V(38, 99, 60, 30, '<svg viewBox="0 0 60 30"><path d="M3 20L8 23L4.5 27L56 13L57.5 3Q34 9 3 20Z" style="fill:{pk.a}" stroke="#141414" stroke-width=".5"/><path d="M57.5 3Q60.5 2 59.6 6.4L56.4 13" fill="none" stroke="#141414" stroke-width=".5"/>' +
        '<g style="font-family:\'Wax F Archivo Expanded\';font-weight:800;fill:{pk.b}" stroke="#141414" stroke-width=".45" paint-order="stroke"><text x="31" y="20" text-anchor="middle" transform="rotate(-15 31 17)" font-size="8.6" style="display:{pk.tn}" data-fit="42">{TM}</text>' +
        '<text x="31" y="20.4" text-anchor="middle" transform="rotate(-15 31 17)" font-size="9.6" letter-spacing=".6" style="display:{pk.ta}">A’S</text></g></svg>'),
      S(8, 100, 50, 18, { c: '#141414', z: 9 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#7b2b2b' }), sure: 'a' });

  // 1981: a white card, the photograph in a wide frame of one of the set's inks between black lines, the frame widening
  // along the foot; a baseball cap at the lower left in a second ink with the position and the team's name on it, the
  // name in two lines in a third at the lower right, the Topps logo on a baseball over the frame.
  // Inks: fr the frame, cp the cap, ct its letters, n the name.
  def('topps', 1981, { bg: '#f4f2ec', tex: ['grain'], pos: PW_UP,
    pal: one({ HOU: { fr: '#3f9ad6', cp: '#e8502a', ct: '#141414', n: '#d4e03a' }, CHA: { fr: '#88c540', cp: '#2f5fc0', ct: '#fbfaf2', n: '#141414' } },
      [{ fr: '#3f9ad6', cp: '#e8502a', ct: '#141414', n: '#d4e03a' }, { fr: '#88c540', cp: '#2f5fc0', ct: '#fbfaf2', n: '#141414' }, { fr: '#e8632b', cp: '#f2c22c', ct: '#141414', n: '#fbfaf2' },
        { fr: '#d8342d', cp: '#3a4fa8', ct: '#fbfaf2', n: '#f2d63a' }, { fr: '#f2c22c', cp: '#d8342d', ct: '#fbfaf2', n: '#3a4fa8' }, { fr: '#8a3a9c', cp: '#88c540', ct: '#141414', n: '#f2d63a' }, { fr: '#3a4fa8', cp: '#e8632b', ct: '#141414', n: '#f2d63a' }]),
    ph: P(6, 5, 88, 112.5, { b: '0 0 0 .35cqw #141414, 0 0 0 1.5cqw pk.fr, 0 0 0 1.85cqw #141414', f: 'saturate(1) contrast(1) sepia(.05)' }),
    L: [B(4.5, 117.5, 91, 14.2, { bg: 'pk.fr', sh: '0 0 0 .35cqw #141414' }),
      V(0.5, 106.5, 50, 31, '<svg viewBox="0 0 50 31"><g transform="rotate(-9 24 18)"><path d="M5 26C2 13 9 4 21 3.4C32 3 38.4 10 39 19.4C45 20.4 49.5 23.6 47.4 27C36 30.6 16 30.4 6 28.6Z" style="fill:{pk.cp}" stroke="#141414" stroke-width=".8"/>' +
        '<path d="M39 19.4Q30 22.6 5.6 25" fill="none" stroke="#141414" stroke-width=".55"/><path d="M21 3.4Q19 13 18 24" fill="none" stroke="#141414" stroke-width=".25" opacity=".5"/>' +
        '<g style="fill:{pk.ct};font-family:\'Wax F Archivo Narrow\';font-weight:700" text-anchor="middle"><text x="21" y="13.2" style="font-size:5.2px;letter-spacing:.03em" data-fit="24">{PF}</text>' +
        '<text x="21.4" y="21.6" style="font-size:9px" data-fit="30">{TM}</text></g></g></svg>'),
      V(51, 119.6, 32, 12, '<svg viewBox="0 0 32 12"><g style="font-family:\'Wax F Archivo Expanded\';font-weight:800;font-size:5.2px;fill:{pk.n};text-transform:uppercase" text-anchor="middle">' +
        '<text x="16" y="5" data-fit="31">{fn}</text><text x="16" y="10.6" data-fit="31">{ln}</text></g></svg>'),
      Kk(82, 112.5, 14, 14)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#1f3f78' }), sure: 'a' });

  // 1982: a white card, two thin colored lines down the left of the photograph that turn along its foot, the team's
  // name in heavy capitals and the name under it at the lower right, the position on a tab at the lower left.
  // Inks: a the outer line, the tab and the name, b the inner line, tm the team.
  def('topps', 1982, { bg: '#f6f4ee', tex: ['grain'], pos: PW_UP,
    pal: one({ ML4: { a: '#3f7fd0', b: '#ee8a2e', tm: '#ee8a2e' }, HOU: { a: '#e0442e', b: '#f28a2e', tm: '#4a3a3a' } },
      [{ a: '#3f7fd0', b: '#ee8a2e', tm: '#ee8a2e' }, { a: '#d8342d', b: '#f2c22c', tm: '#3a4fa8' }, { a: '#2f8a46', b: '#d8342d', tm: '#2f8a46' }, { a: '#7b3a1f', b: '#3f9ad6', tm: '#d8342d' },
        { a: '#3a4fa8', b: '#e8632b', tm: '#d8342d' }, { a: '#8a3a9c', b: '#f2c22c', tm: '#3a4fa8' }]),
    ph: P(9.5, 3.5, 86.5, 113, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.02) contrast(1) sepia(.06) brightness(1.02)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140"><path d="M4.4 3.5V124H34" fill="none" style="stroke:{pk.a}" stroke-width="1.5"/><path d="M6.9 3.5V121.4H34" fill="none" style="stroke:{pk.b}" stroke-width="1.5"/></svg>', { zi: 0 }),
      B(4, 127.5, 30, 8.5, { bg: 'pk.a' }), T('PF', 4, 127.5, 30, 8.5, { f: AN, w: 700, z: 4.8, c: '#fff', al: 'c' }),
      T('TM', 34, 117.6, 62, 10, { f: 'grot', z: 8.6, c: 'pk.tm', al: 'r', up: 1 }), T('NM', 34, 127.4, 62, 8.6, { f: AN, w: 700, z: 7.4, c: 'pk.a', al: 'r', up: 1 }),
      S(30, 84, 52, 22, { c: '#141414', z: 10 }),
      Kk(73, 106, 20, 9)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });

  // 1983: the photograph in a thin line of one of the set's inks, a round second picture at its lower left ringed in the
  // same ink, a box in a second ink round it and along the foot, the name in two lines and the position at the lower
  // right on cream, the team's name on the box along the foot. Inks: fr the line, ring and name, bx the box, tt the team.
  def('topps', 1983, { bg: '#f0ead8', tex: ['grain'], pos: PW_73,
    pal: one({ SDN: { fr: '#2f9a4a', bx: '#7b2a1f', tt: '#f2d63a' }, CHN: { fr: '#3fb8e0', bx: '#6a3a9c', tt: '#fbfaf2' }, BOS: { fr: '#d8342d', bx: '#3a4fa8', tt: '#fbfaf2' } },
      [{ fr: '#2f9a4a', bx: '#7b2a1f', tt: '#f2d63a' }, { fr: '#3fb8e0', bx: '#6a3a9c', tt: '#fbfaf2' }, { fr: '#d8342d', bx: '#3a4fa8', tt: '#fbfaf2' }, { fr: '#e8632b', bx: '#2f6a3a', tt: '#f2d63a' },
        { fr: '#8a3a9c', bx: '#d8342d', tt: '#fbfaf2' }, { fr: '#3f7fd0', bx: '#7b2a1f', tt: '#f2d63a' }]),
    ph: P(5.5, 4.2, 89, 111, { b: '0 0 0 .6cqw #f9f6ec, 0 0 0 1.1cqw pk.fr', f: 'saturate(1.02) contrast(1) sepia(.06) brightness(1.02)' }),
    L: [B(4.4, 116.6, 91.2, 19.4, { bg: 'pk.bx' }), B(30, 117.2, 65, 12.6, { bg: '#f9f6ec', sh: '0 0 0 .35cqw pk.fr' }),
      I(5, 90.5, 46, 45, { s: 'circle', sh: '0 0 0 .8cqw #f9f6ec, 0 0 0 1.5cqw pk.fr', zm: 1.5, pos: '50% 18%', zi: 4 }),
      T('FN', 52, 117, 42, 5.2, { f: AN, w: 600, z: 5.6, c: 'pk.fr', up: 1, al: 'r' }), T('LN', 52, 121.2, 42, 5.4, { f: AN, w: 600, z: 5.6, c: 'pk.fr', up: 1, al: 'r' }),
      T('pf', 52, 126, 42, 4, { f: "'Wax F Poppins'", w: 500, z: 3.6, c: '#141414', al: 'r' }),
      T('TM', 52, 129.6, 42, 6.8, { f: XB, z: 5, c: 'pk.tt', up: 1, al: 'r' }),
      Kk(73, 2.5, 21, 9.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#7b2b2b' }), sure: 'a' });

  // 1984: a white card, the team's name in tall capitals stacked down the left edge, outlined and shadowed, the
  // photograph beside it, a second picture at the lower left, the player's head cut out onto a flat ink, the name and
  // position in capitals at the lower right. Inks: tm the letters and the name, bx the inset's ground.
  def('topps', 1984, { bg: '#f6f4ee', tex: ['grain'], pos: 'of',
    pal: one({ NYA: { tm: '#8a3a9c', bx: '#f28a2e' } },
      [{ tm: '#8a3a9c', bx: '#f28a2e' }, { tm: '#d8342d', bx: '#f2c22c' }, { tm: '#3f7fd0', bx: '#88c540' }, { tm: '#2f8a46', bx: '#f2c22c' }, { tm: '#e8632b', bx: '#3f9ad6' }, { tm: '#3a4fa8', bx: '#e8519a' }]),
    ph: P(17.5, 3.5, 78.5, 118, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.04) contrast(1) sepia(.04)' }),
    L: [V(3, 3.5, 13, 91, '<svg viewBox="0 0 13 91"><g style="font-family:\'Wax F Archivo XB\';font-size:11.2px;letter-spacing:-.3em;writing-mode:vertical-rl;text-orientation:upright" stroke="#141414" stroke-width=".3" paint-order="stroke">' +
        '<text x="7.4" y=".8" textLength="90" lengthAdjust="spacingAndGlyphs" style="fill:color-mix(in srgb,{pk.tm} 40%,#fff)" stroke="none">{TM}</text><text x="6.6" y=".2" textLength="90" lengthAdjust="spacingAndGlyphs" style="fill:{pk.tm}">{TM}</text></g></svg>'),
      B(4.5, 97, 41, 39, { bg: 'pk.bx', sh: '0 0 0 .3cqw #141414' }), I(4.5, 97, 41, 39, { zm: 2.3, pos: '50% 8%', cut: { bg: 'pk.bx', edge: 1 } }),
      T('FN', 49, 123.4, 47, 6.4, { f: AN, w: 700, z: 6.2, c: 'pk.tm', up: 1 }),
      T('LN', 49, 128.6, 34, 7.4, { f: AN, w: 700, z: 6.6, c: 'pk.tm', up: 1 }), T('PS', 83, 128.6, 13, 7.4, { f: AN, w: 700, z: 6.6, c: 'pk.tm', al: 'r' }),
      Kk(77.5, 2.5, 17.5, 8)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#3a4fa8' }), sure: 'a' });

  // 1985: the photograph nearly to the edge, a band in one of the set's inks along its foot, the team's name in heavy
  // capitals in that ink on a slanted banner in another across its lower left, the team's mark in a circle at its lower
  // right, the position over the name in black on the band. Inks: bn the banner, bd the band and the letters.
  def('topps', 1985, { bg: '#f6f4ee', tex: ['grain'], pos: 'of',
    pal: one({ BOS: { bn: '#2f4f9e', bd: '#e0442e' } },
      [{ bn: '#2f4f9e', bd: '#e0442e' }, { bn: '#d8342d', bd: '#f2d63a' }, { bn: '#2f8a46', bd: '#f2f2f2' }, { bn: '#e8632b', bd: '#3f9ad6' }, { bn: '#141414', bd: '#e8632b' }, { bn: '#8a3a9c', bd: '#f2d63a' }]),
    ph: P(4.6, 4.2, 90.8, 110, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.04) contrast(1.02) sepia(.03)' }),
    L: [B(4.6, 112, 90.8, 21.5, { bg: 'pk.bd', sh: '0 0 0 .35cqw #141414' }),
      V(3, 97, 74, 30, '<svg viewBox="0 0 74 30"><path d="M1.6 15.4L70 2L72.6 17.2L4.2 30Z" style="fill:{pk.bn}" stroke="#141414" stroke-width=".5"/>' +
        '<text x="37" y="23.6" text-anchor="middle" transform="rotate(-11 37 17)" style="font-family:\'Wax F Archivo XB\';font-size:11.6px;fill:{pk.bd}" stroke="#141414" stroke-width=".4" paint-order="stroke" data-fit="62">{TM}</text></svg>'),
      B(73.5, 101, 22.5, 22.5, { bg: '#fff', rd: 50, sh: '0 0 0 .5cqw pk.bd, 0 0 0 .8cqw #141414' }), G(76, 103.5, 17.5, 17.5, { kind: 'primary' }),
      T('PS', 30, 121.8, 47, 4.6, { f: AN, w: 700, z: 4.2, c: '#141414', al: 'r' }),
      T('NM', 26, 125.6, 68, 7.6, { f: AN, w: 700, z: 6.6, c: '#141414', up: 1, al: 'r' }),
      Kk(7.5, 5.5, 15, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1986: a black band across the top with the team's name in heavy capitals in one of the set's inks, white sides and
  // foot, the photograph in a thin dark line, the position in a circle of the same ink at its lower left, the name in
  // widely spaced black capitals along the foot
  def('topps', 1986, { bg: 'linear-gradient(180deg,#121212 0 12.6%,#f6f4ee 12.6% 100%)', tex: ['grain'], pos: 'of',
    pal: one({ NYN: '#ee7a2e', NYA: '#5fa8e8', BOS: '#e0443a', LAN: '#5fa8e8', CIN: '#e0443a', SLN: '#e0443a', DET: '#f28a2e', TOR: '#5fb8e8', KCA: '#5fa8e8', CHN: '#5fa8e8', OAK: '#f2d63a',
      PIT: '#f2d63a', SDN: '#f2a03a', HOU: '#f28a2e', BAL: '#f28a2e', SFN: '#f28a2e', ATL: '#e0443a', PHI: '#e0443a', MON: '#5fa8e8', CAL: '#e0443a', CHA: '#e0443a', CLE: '#e0443a', MIN: '#e0443a',
      ML4: '#f2d63a', SEA: '#5fc0c0', TEX: '#5fa8e8' }, ['#ee7a2e', '#5fa8e8', '#e0443a', '#f2d63a']),
    ph: P(4.4, 18, 91.2, 106, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.04) contrast(1.02) sepia(.03)' }),
    L: [B(0, 12.6, 100, 4.5, { bg: '#121212' }), V(3, 1, 94, 17, '<svg viewBox="0 0 94 17"><text x="47" y="14.6" text-anchor="middle" style="font-family:\'Wax F Anton\';font-size:19px;letter-spacing:.01em;fill:{pk}" data-fit="92">{TM}</text></svg>'),
      B(7.5, 111, 10.5, 10.5, { bg: 'pk', rd: 50, sh: '0 0 0 .4cqw #141414' }), T('PS', 7.5, 111, 10.5, 10.5, { f: AN, w: 700, z: 4.8, c: '#141414', al: 'c' }),
      T('NM', 3, 125.5, 94, 10, { f: 'grot', z: 6, c: '#141414', up: 1, al: 'c', ls: '.22em' }), Kk(77.5, 21.5, 15, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1987: wood grain round the photograph, the team's mark in a circle breaking its top left corner, the name in
  // extended capitals on a box of the team's color across its foot, the Topps logo on the wood at the lower left, a
  // rookie's trophy at the box's right. Inks: bx the box, tx its letters.
  def('topps', 1987, { bg: 'oak', tex: ['grain'],
    pal: one({ OAK: { bx: '#3f9a49', tx: '#fbfaf2' }, PIT: { bx: '#f2d63a', tx: '#141414' }, SDN: { bx: '#f2b23a', tx: '#4a2a1a' }, HOU: { bx: '#f28a2e', tx: '#fbfaf2' },
      MIN: { bx: '#d8342d', tx: '#fbfaf2' }, SEA: { bx: '#2f8a8a', tx: '#f2d63a' }, KCA: { bx: '#3f7fd0', tx: '#fbfaf2' }, LAN: { bx: '#3f7fd0', tx: '#fbfaf2' }, NYN: { bx: '#3f7fd0', tx: '#f28a2e' } },
      { bx: 'var(--t1)', tx: 'var(--i1)' }),
    ph: P(6.5, 5.5, 87, 116.5, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.02) contrast(1.01) sepia(.05)' }),
    L: [B(2.5, 2.5, 23, 23, { bg: '#fbf8ef', rd: 50, sh: '0 0 0 .4cqw #141414' }), G(4.5, 4.5, 19, 19, { kind: 'primary' }),
      B(30, 118.6, 50.5, 14.4, { bg: 'pk.bx', sh: '0 0 0 .4cqw #141414' }), T('FN', 30, 118.8, 50.5, 7, { f: XB, z: 4.9, c: 'pk.tx', up: 1, al: 'c' }), T('LN', 30, 125.6, 50.5, 7.2, { f: XB, z: 5.2, c: 'pk.tx', up: 1, al: 'c' }),
      Kk(10, 127, 16, 7), V(80.5, 112.5, 15, 20.5, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a', note: 'wood grain' });

  // 1988: a white card, the photograph in a frame of one of the set's inks between black lines, the team's name in wide,
  // heavily outlined slab-serif capitals spread across its top in a second, the name in two lines of capitals on a band
  // of a third across its lower right corner, a rookie's trophy at the lower left.
  // Inks: fr the frame, rb the band, rt its letters, lt the team's name.
  def('topps', 1988, { bg: '#f6f4ee', tex: ['grain'],
    pal: one({ CHN: { fr: '#e0342d', rb: '#2f5fd8', rt: '#fbfaf2', lt: '#40c4ec' }, ATL: { fr: '#2f4fb8', rb: '#f2d63a', rt: '#1d2a5a', lt: '#e0342d' } },
      [{ fr: '#e0342d', rb: '#2f5fd8', rt: '#fbfaf2', lt: '#40c4ec' }, { fr: '#2f4fb8', rb: '#f2d63a', rt: '#1d2a5a', lt: '#e0342d' }, { fr: '#2f8a46', rb: '#e0342d', rt: '#fbfaf2', lt: '#f6f2e0' },
        { fr: '#e8632b', rb: '#2f5fd8', rt: '#fbfaf2', lt: '#f2d63a' }, { fr: '#8a3a9c', rb: '#e8519a', rt: '#fbfaf2', lt: '#88c540' }, { fr: '#f2d63a', rb: '#2f8a46', rt: '#fbfaf2', lt: '#e0342d' },
        { fr: '#3f9ad6', rb: '#f28a2e', rt: '#141414', lt: '#f6f2e0' }]),
    ph: P(6.8, 5.6, 86.4, 123.6, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.06) contrast(1.02)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140"><rect x="5.1" y="3.9" width="89.8" height="127.2" fill="none" style="stroke:{pk.fr}" stroke-width="2.2"/>' +
        '<rect x="3.9" y="2.7" width="92.2" height="129.6" fill="none" stroke="#141414" stroke-width=".35"/></svg>', { zi: 0 }),
      V(5, 4, 90, 18, '<svg viewBox="0 0 90 18"><g transform="translate(45 0) scale(1.55 1) translate(-45 0)" style="font-family:\'Wax F Bitter\',Georgia,serif;font-weight:800;font-size:13.6px;letter-spacing:.16em">' +
        '<text x="45" y="16.2" text-anchor="middle" fill="#141414" stroke="#141414" stroke-width="1.4" stroke-linejoin="round" data-fit="55">{TM}</text>' +
        '<text x="44.5" y="15.4" text-anchor="middle" style="fill:{pk.lt}" stroke="#141414" stroke-width="1.25" stroke-linejoin="round" paint-order="stroke" data-fit="55">{TM}</text></g></svg>'),
      V(46, 93, 49, 39, '<svg viewBox="0 0 49 39"><path d="M49 0V12.6L16.6 39H0Z" style="fill:{pk.rb}" stroke="#141414" stroke-width=".4"/>' +
        '<g transform="rotate(-50.6 26 22)" style="font-family:\'Wax F Bitter\',Georgia,serif;font-weight:800;text-transform:uppercase;fill:{pk.rt}" stroke="#1d2a4a" stroke-width=".35" paint-order="stroke">' +
        '<text x="26" y="20.6" text-anchor="middle" font-size="5.4" data-fit="30">{fn}</text><text x="26" y="26.4" text-anchor="middle" font-size="5.4" data-fit="36">{ln}</text></g></svg>', { zi: 3 }),
      Kk(11, 121, 14, 6.5), V(9, 99, 14, 19, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1989: a white card, the photograph in a colored frame with a rounded top left corner, the team's name in its own
  // script over a curved band carrying the name in heavy capitals at the foot, the band lying on a second band of
  // another ink. Inks: fr the frame, u the band underneath, o the band, s the script, n the name.
  def('topps', 1989, { bg: '#f6f4ee', tex: ['grain'],
    pal: one({ HOU: { fr: '#ecae32', u: '#2f4fa8', o: '#ee7a2e', s: '#ee7a2e', n: '#f6e04a' }, MON: { fr: '#3a4fa8', u: '#5fc0e8', o: '#d8342d', s: '#d8342d', n: '#fbfaf2' } },
      [{ fr: '#ecae32', u: '#2f4fa8', o: '#ee7a2e', s: '#ee7a2e', n: '#f6e04a' }, { fr: '#3a4fa8', u: '#5fc0e8', o: '#d8342d', s: '#d8342d', n: '#fbfaf2' }, { fr: '#d8342d', u: '#3a4fa8', o: '#2f8a46', s: '#2f8a46', n: '#fbfaf2' },
        { fr: '#2f8a46', u: '#d8342d', o: '#e8632b', s: '#e8632b', n: '#f6e04a' }, { fr: '#8a3a9c', u: '#d8342d', o: '#f2c22c', s: '#d8342d', n: '#141414' }, { fr: '#3f9ad6', u: '#e8632b', o: '#3a4fa8', s: '#3a4fa8', n: '#fbfaf2' }]),
    ph: P(6.5, 5.5, 87, 120, { b: '0 0 0 .5cqw #fbf9f2, 0 0 0 1.3cqw pk.fr', f: 'saturate(1.04) contrast(1.01) sepia(.04)', br: '9cqw 0 0 0' }),
    L: [V(12, 104, 86, 34, '<svg viewBox="0 0 86 34"><path d="M1 25Q42 13.4 84 30.6L82.2 34.6Q42 21.6 3.2 33.4Z" style="fill:{pk.u}" stroke="#141414" stroke-width=".35"/><path d="M1 20.6Q42 9 84 26.6L83 31.8Q42 17.4 3.4 30.4Z" style="fill:{pk.o}" stroke="#141414" stroke-width=".35"/>' +
        '<defs><path id="b89" d="M5 28Q42 16.6 82 30"/></defs><text style="font-family:\'Wax F Archivo XB\';font-size:6.6px;letter-spacing:.06em;fill:{pk.n}"><textPath href="#b89" startOffset="50%" text-anchor="middle" data-fit="72">{NM}</textPath></text>' +
        '<text x="83" y="14.6" text-anchor="end" style="font-family:\'Wax F Kaushan Script\';font-size:17px;fill:{pk.s}" stroke="#141414" stroke-width=".5" transform="rotate(-6 83 14.6)" data-fit="56">{tm}</text></svg>', { zi: 3 }),
      Kk(14.5, 13, 14, 6.5), V(14, 84, 13, 18, TROPHY, { when: 'asr', zi: 4 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#3a4fa8' }), sure: 'a' });
})(typeof window !== 'undefined' ? window : globalThis);
