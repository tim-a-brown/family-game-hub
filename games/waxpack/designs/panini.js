'use strict';
// The Panini America brands (Panini's permission, 2026-11-29: Donruss, Score, Pinnacle, Select, Studio, Diamond Kings,
// Pacific, Sportflics and historical Leaf, the whole card as published): the flagship base set of each year, drawn as
// close to the real card as it can be. designs.js has the format; WaxDesigns.kit has the parts. How sure each year is,
// and the real card it was checked against, is in games/waxpack/designs-notes.txt.
(function (root) {
  var W = root.WaxDesigns, K = W && W.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, MK = K.K, bk = K.bk, range = K.range;
  // the faces: Helvetica bold (the phone's own), a condensed bold, Oswald, a script, a book serif
  var HV = "'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif", HVF = "font-family:'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif",
    OSW = "font-family:'Wax Block','Wax Cond',sans-serif", CND = "font-family:'Wax Cond','Arial Narrow',sans-serif",
    SCR = "font-family:'Wax Script',cursive", PAG = "font-family:'Wax Pagella',Georgia,serif", HVY = "font-family:'Wax Heavy',sans-serif",
    TNR = "font-family:'Times New Roman',Times,Georgia,serif", CP = "font-family:Copperplate,'Copperplate Gothic Bold','Wax Cinzel',Georgia,serif";
  // an SVG the size of its box (w by h card units)
  function sv(w, h, body, keep) { return '<svg viewBox="0 0 ' + w + ' ' + h + '"' + (keep ? '' : ' preserveAspectRatio="none"') + ' xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  // a line of words that is squeezed, never stretched, to fit `fit` units
  function tx(x, y, fit, style, fill, body, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.tr ? ' transform="' + o.tr + '"' : '') + ' style="' + style + '" fill="' + fill + '"' +
      (o.st ? ' stroke="' + o.st + '" stroke-width="' + (o.sw || .4) + '" paint-order="stroke"' : '') + ' data-fit="' + fit + '">' + body + '</text>';
  }
  // the 1980s' photographs: bright and a little warm; the 1990s' glossy and crisp
  var G80 = 'saturate(1.1) contrast(1.04) sepia(.06)', G90 = 'saturate(1.08) contrast(1.05)', G00 = 'saturate(1.04) contrast(1.06)';
  var DBK = bk('white', { st: '#f3eedc', ink: '#1d2f6e', hd: '#1d2f6e', hi: '#fff', bx: '#fbf7ea' }),
    DBK2 = bk('white', { st: '#f6f4ee', ink: '#151515', hd: '#1c2f78', hi: '#fff', bx: '#ffffff' });

  // Donruss's Rated Rookie mark, on a rookie's card only: RATED over ROOKIE in heavy italic capitals, edged in white
  function RR(x, y, w, h, fill, o) {
    var st = HVF + ';font-weight:900;font-style:italic;font-size:15px';
    return V(x, y, w, h, sv(60, 36, '<g transform="rotate(-9 30 18)">' + tx(31, 16, 50, st, fill || '#2a7fd0', 'RATED', { a: 'middle', st: '#fff', sw: 1.8 }) +
      tx(30, 32, 56, st, fill || '#2a7fd0', 'ROOKIE', { a: 'middle', st: '#fff', sw: 1.8 }) + '</g>', 1), Object.assign({ when: 'rc', zi: 6 }, o || {}));
  }
  // ── Donruss ─────────────────────────────────────────────────────────────────────────────────────────────────
  // 1981 (Rickey Henderson): a cream card, the photograph in a colored frame with a black and a white line inside it,
  // the team's name in outlined italic capitals at its lower right, the name in bold capitals under it with the
  // position in lighter capitals, the d '81 mark at the top left
  def('donruss', 1981, { pos: 'of', bg: '#f3eedf', tex: ['grain'], pal: ['#e3343c', '#2b56b2', '#e5862c', '#2c8a4b', '#7d3a98', '#8b5a2b'],
    ph: P(7.4, 7.2, 85.2, 103.6, { f: G80, b: '0 0 0 .5cqw #fbfaf4, 0 0 0 .85cqw #151515' }),
    L: [B(3, 3, 94, 112, { bg: 'pk', zi: 0 }),
      G(60, 96, 32, 16, { kind: 'word', zi: 3 }),
      V(3.5, 117, 93, 11, sv(93, 11, tx(0, 8.4, 92, HVF + ';font-weight:800;font-size:7.4px', '#151515', '{NM}<tspan style="font-weight:500;font-size:5.4px"> {PF}</tspan>'))),
      MK(4.4, 4.2, 15, 7)],
    bk: DBK, sure: 'a' });
  // 1982 (Cal Ripken): cream, the photograph with rounded corners in a thin colored line, a yellow bat along the foot
  // with the name in the team's color, a baseball at its knob with the team's name in script, the d and '82 tiles at
  // the top right
  var BALL = function (cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fbfaf2" stroke="#222" stroke-width=".5"/>' +
    '<path d="M' + (cx - r * .62) + ' ' + (cy - r * .78) + 'Q' + (cx - r * .25) + ' ' + cy + ' ' + (cx - r * .62) + ' ' + (cy + r * .78) + 'M' + (cx + r * .62) + ' ' + (cy - r * .78) + 'Q' + (cx + r * .25) + ' ' + cy + ' ' + (cx + r * .62) + ' ' + (cy + r * .78) + '" fill="none" stroke="#c8202e" stroke-width=".55" stroke-dasharray=".9 .5"/>'; };
  def('donruss', 1982, { sfx: 'comma', bg: '#f4efe0', tex: ['grain'], pal: ['#c8202e', '#2c8a4b', '#e08a2c', '#5a6fae', '#6a3d8e'], pal2: ['#c8202e', '#2f8a3a', '#1f4e9a'],
    ph: P(6, 5, 88, 110, { f: G80, s: 'rd', b: '0 0 0 .55cqw pk' }),
    L: [V(2, 111, 96, 26, sv(96, 26, '<path d="M14 9H90Q95 9 95 14V19Q95 24 90 24H14Z" fill="#f2e14a" stroke="#151515" stroke-width=".55"/><path d="M4 12Q8 15 14 13V21Q8 19 4 22Z" fill="#f2e14a" stroke="#151515" stroke-width=".55"/>' +
        tx(26, 20.4, 60, HVF + ";font-family:'Wax Cond',sans-serif;font-weight:600;font-size:8.4px", '{pk2}', '{NM}<tspan style="font-size:6.4px"> {ps}</tspan>') +
        BALL(15, 13, 12) + tx(15, 15.6, 18, SCR + ';font-size:7.4px', '#151515', '{tm}', { a: 'middle' })), { zi: 3 }),
      B(84.2, 3.6, 12.4, 10.6, { bg: '#fbfaf4', sh: '0 0 0 .3cqw #ddd' }), B(84.2, 15, 12.4, 10.6, { bg: '#fbfaf4', sh: '0 0 0 .3cqw #ddd' }), MK(84.6, 3.8, 11.6, 21.6)],
    bk: DBK, sure: 'a' });
  // 1983 (Tony Gwynn): as 1982 with the frame line in a color of the set's, the position in a ring at the bat's left
  // end, a fielder's glove at its right with the team's name in script, d '83 at the top left
  var GLOVE = '<path d="M5 22Q1 14 4 7Q6 2 9 4Q10 0 14 1Q17 0 18 3Q22 2 23 6Q27 8 25 14Q24 20 18 24Q11 26 5 22Z" fill="#c98a3a" stroke="#4a2a10" stroke-width=".6"/>' +
    '<path d="M9 5V12M14 3V11M19 5V12" stroke="#7a4a1e" stroke-width=".5"/>';
  def('donruss', 1983, { bg: '#f4efe0', tex: ['grain'], pal: ['#2a56b2', '#2c8a4b', '#e08a2c', '#6a3d8e', '#c8202e', '#111'],
    ph: P(5.5, 4, 89, 112, { f: G80, s: 'rd', b: '0 0 0 .55cqw pk' }),
    L: [V(2, 109, 96, 28, sv(96, 28, '<path d="M6 14H80V24H6Q2 24 2 19Q2 14 6 14Z" fill="#f2e14a" stroke="#151515" stroke-width=".55"/>' +
        '<circle cx="9" cy="19" r="3.4" fill="#f2e14a" stroke="#c8202e" stroke-width=".5"/>' + tx(9, 20.4, 5.6, HVF + ';font-weight:700;font-size:3.4px', '#c8202e', '{PS}', { a: 'middle' }) +
        tx(15, 22.2, 50, "font-family:'Wax Cond',sans-serif;font-weight:600;font-size:8.6px", '#c8202e', '{NM}') +
        '<g transform="translate(66 1)">' + GLOVE + '</g>' + tx(78.5, 17, 20, SCR + ';font-size:6.4px', '#3a1f08', '{tm}', { a: 'middle', tr: 'rotate(-8 78.5 15)' })), { zi: 3 }),
      B(4.4, 3.2, 14, 8, { bg: '#fbfaf4' }), MK(4.6, 3.4, 13.6, 7.6)],
    bk: DBK, sure: 'a' });
  // 1984 (Don Mattingly): a thin light gray border, the photograph nearly to it, a band in the team's color at the foot
  // with the name in yellow capitals, yellow lines sweeping up across it with the team's name in italic capitals, the
  // d '84 mark at the right
  def('donruss', 1984, { bg: '#e9e8e4', tex: ['grain'], ph: P(3.4, 3, 93.2, 120, { f: G80 }),
    L: [B(3.4, 123, 93.2, 13.6, { bg: 'linear-gradient(180deg,color-mix(in srgb,t1 82%,#fff),t1)' }),
      V(3.4, 98, 93.2, 26, sv(93.2, 26, [0, 1, 2, 3].map(function (i) { return '<path d="M0 ' + (19 + i * 1.6) + 'Q50 ' + (12 + i * 1.6) + ' 93.2 ' + (1 + i * 2.2) + '" stroke="#f2cf3a" stroke-width="' + (i === 1 ? .6 : 1.05) + '" fill="none"/>'; }).join('') +
        tx(4, 20.6, 40, HVF + ';font-weight:800;font-style:italic;font-size:5.6px', '#f2cf3a', '{TM}', { st: '#1c2a5a', sw: .25 }))),
      T('NM', 5, 125, 70, 10, { f: HV, w: 800, z: 5.8, c: '#f2cf3a' }), T('PS', 70, 125, 14, 10, { f: HV, w: 800, z: 4.4, c: '#f2cf3a' }),
      B(81, 105, 13, 9, { bg: '#fbfaf4', rd: .6, sh: '0 0 0 .25cqw #333' }), MK(81.4, 105.3, 12.2, 8.4)],
    bk: DBK, sure: 'a' });
  // 1985 (Kirby Puckett): black, red bars on both edges by the foot of the photograph, the team's mark on the photograph,
  // the name in yellow serif capitals on a band in the team's color, the d '85 mark at the top left
  def('donruss', 1985, { bg: '#121212', tex: ['grain'], ph: P(4, 3.6, 92, 117, { f: G80 }),
    L: [V(0, 96, 100, 24, sv(100, 24, [0, 1, 2, 3, 4].map(function (i) { return '<rect x="0" y="' + (2 + i * 4.4) + '" width="4" height="2.6" fill="#d8232a"/><rect x="96" y="' + (2 + i * 4.4) + '" width="4" height="2.6" fill="#d8232a"/>'; }).join(''))),
      B(4, 120.6, 92, 12.4, { bg: 't1', sh: 'inset 0 0 0 .35cqw rgba(255,255,255,.25)' }),
      V(5, 121, 90, 12, sv(90, 12, tx(3, 9, 84, HVF + ';font-weight:800;font-size:7px', '#f3d23a', '{NM}<tspan style="font-size:5px"> {PS}</tspan>'))),
      G(72, 98, 20, 20, { kind: 'primary' }), MK(5, 5, 17, 8)],
    bk: DBK, sure: 'a' });
  // 1986 (Jose Canseco): blue with black pinstripes, the photograph cut on a slant at its foot, a red band rising across
  // it with the name in white italic capitals, the team's mark at its lower left, Donruss '86 on a red tab at the top
  var PIN86 = 'repeating-linear-gradient(180deg,#2448b0 0 .62cqw,#0c1638 .62cqw 1.05cqw)';
  def('donruss', 1986, { bg: PIN86, tex: ['grain'], ph: P(6, 5, 88, 125, { f: G80, cp: 'polygon(0 4%,100% 0,100% 86%,0 95%)' }),
    L: [V(3, 102, 94, 30, sv(94, 30, '<path d="M2 20 92 7V16L2 29Z" fill="#7fc7e8"/><path d="M2 21.2 92 8.4V14.8L2 27.8Z" fill="#d8232a"/>' +
        tx(7, 25.2, 68, HVF + ';font-weight:800;font-style:italic;font-size:6.4px', '#fff', '{NM}<tspan style="font-size:4.6px;font-weight:500"> {PS}</tspan>', { tr: 'rotate(-8.1 7 24)' })), { zi: 3 }),
      G(8, 85, 18, 16, { kind: 'primary' }), V(4, 3.4, 30, 7, sv(30, 7, '<path d="M0 3 30 0V5L0 7Z" fill="#d8232a"/>')), MK(5, 3, 26, 6.6, { rot: -5.5 })],
    bk: DBK, sure: 'a' });
  // 1987 (Greg Maddux): black with a pattern of gold dots and rules, yellow tabs on both edges, the photograph in a
  // white frame with rounded corners, the name in yellow capitals on a red band in the frame's foot, the team's mark at
  // its lower right, DONRUSS and 87 at the top left
  var DOT87 = 'radial-gradient(circle,#a88a2a 26%,transparent 30%) .2cqw .2cqw/1.8cqw 1.8cqw,repeating-linear-gradient(180deg,transparent 0 3.2cqw,rgba(168,138,42,.55) 3.2cqw 3.5cqw),#0d0d0d';
  def('donruss', 1987, { bg: '#0d0d0d', tex: ['grain'], ph: P(7.4, 5.4, 85.2, 113, { f: G80, br: '4.5cqw', b: '0 0 0 .9cqw #f4f3ee' }),
    L: [B(0, 28, 7, 84, { bg: DOT87, zi: 0 }), B(93, 28, 7, 84, { bg: DOT87, zi: 0 }), B(0, 24, 3.2, 38, { bg: '#f2d23a' }), B(96.8, 24, 3.2, 38, { bg: '#f2d23a' }),
      B(7.4, 116, 85.2, 11, { bg: '#d8232a', rd: '0 0 4.5cqw 4.5cqw', sh: '0 .9cqw 0 #f4f3ee, .9cqw .9cqw 0 #f4f3ee, -.9cqw .9cqw 0 #f4f3ee' }),
      T('NM', 10, 116.4, 62, 10, { f: HV, w: 800, z: 5.6, c: '#f6d84a', up: 1 }), T('PS', 74, 116.4, 16, 10, { f: HV, w: 700, z: 4, c: '#f6d84a' }),
      G(72, 94, 18, 18, { kind: 'primary' }), MK(8, 6.4, 22, 9.6), RR(70, 92, 25, 15, '#2f7fd6')],
    bk: DBK, sure: 'a' });
  // 1988 (Tom Glavine): black, cut by blue and red bars along every edge, the photograph in a thin white line, the name
  // in white on a red band at its foot, the team's mark at the lower right, the red DONRUSS at the top left
  def('donruss', 1988, { bg: '#0f0f10', tex: ['grain'], ph: P(6, 6.5, 88, 112, { f: G80, b: '0 0 0 .45cqw #f4f4f4' }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<defs><linearGradient id="d88" x2="0" y2="1"><stop offset="0" stop-color="#1a6fc4"/><stop offset=".5" stop-color="#0f3f86"/><stop offset="1" stop-color="#1a6fc4"/></linearGradient></defs>' +
        '<rect x="0" y="0" width="44" height="4.2" fill="url(#d88)"/><rect x="56" y="0" width="6" height="4.2" fill="#d8232a"/><rect x="70" y="0" width="30" height="4.2" fill="url(#d88)"/>' +
        '<rect x="0" y="8" width="4" height="40" fill="url(#d88)"/><rect x="0" y="56" width="4" height="6" fill="#d8232a"/><rect x="0" y="76" width="4" height="64" fill="url(#d88)"/>' +
        '<rect x="96" y="0" width="4" height="30" fill="url(#d88)"/><rect x="96" y="88" width="4" height="7" fill="#d8232a"/><rect x="96" y="100" width="4" height="40" fill="url(#d88)"/>' +
        '<rect x="0" y="135.8" width="20" height="4.2" fill="url(#d88)"/><rect x="34" y="135.8" width="8" height="4.2" fill="#d8232a"/><rect x="52" y="135.8" width="48" height="4.2" fill="url(#d88)"/>'), { zi: 0 }),
      B(6, 117.5, 88, 11, { bg: '#d8232a', sh: '0 0 0 .45cqw #f4f4f4' }),
      V(8, 118, 84, 10, sv(84, 10, tx(1, 7.6, 80, "font-family:'Wax Cond',sans-serif;font-weight:600;font-size:8px", '#fff', '{nm}<tspan style="font-size:5.4px"> {PS}</tspan>'))),
      G(71.5, 97, 18, 18, { kind: 'primary' }), MK(7.4, 8, 22, 9)],
    bk: DBK, sure: 'a' });
  // 1989 (Ken Griffey Jr.): bands of color across the top and foot (one of the set's fades), black edges down both sides
  // shading into the color, the name in white at the top, the DONRUSS 89 mark at the photograph's lower left
  var F89 = [['#1f63c8', '#3f8ce6'], ['#e5352c', '#f06a3a'], ['#2c8a3c', '#4fb25a'], ['#7a4ab8', '#8f63d0'], ['#e58a1c', '#f4b13a'], ['#c33a8a', '#e06cb0']];
  def('donruss', 1989, { sfx: 'plain', bg: 'linear-gradient(90deg,#0b0b0b 0 2.5%,pk 2.5% 3.4%,#0b0b0b 3.4% 96.6%,pk 96.6% 97.5%,#0b0b0b 97.5%)', tex: ['grain'],
    pal: F89.map(function (p) { return p[0]; }), pal2: F89.map(function (p) { return p[1]; }),
    ph: P(4, 9.6, 92, 122, { f: G80 }),
    L: [B(0, 0, 100, 9.6, { bg: 'linear-gradient(90deg,pk,pk2)' }),
      V(4, 0, 92, 9.6, sv(92, 9.6, tx(1, 7.4, 88, "font-family:'Wax Cond',sans-serif;font-weight:600;font-size:7.6px", '#fff', '{nm}<tspan style="font-size:5.2px"> {PS}</tspan>'))),
      G(74, 108, 20, 18, { kind: 'primary' }), MK(6, 117, 19, 8.6), RR(74, 1.6, 22, 14, '#2f7fd6')],
    bk: DBK, sure: 'a' });
  // 1990 (Sammy Sosa): red with black splatter, the photograph in a thin black line, the name in a white script across
  // the top with the position and team at the right over a black rule, DONRUSS 90 at the top left
  var SPL = 'radial-gradient(circle at 20% 30%,#111 .4cqw,transparent .6cqw) 0 0/7cqw 9cqw,radial-gradient(circle at 70% 60%,#111 .25cqw,transparent .45cqw) 0 0/5cqw 6cqw,radial-gradient(circle at 40% 80%,#111 .55cqw,transparent .75cqw) 0 0/11cqw 13cqw,#e3352c';
  def('donruss', 1990, { bg: SPL, tex: ['grain'], ph: P(5, 18.5, 90, 115.5, { f: G90, b: '0 0 0 .5cqw #121212' }),
    L: [B(5, 14.8, 90, .8, { bg: '#121212' }),
      V(4, 2, 70, 15, sv(70, 15, tx(3, 12.4, 64, SCR + ';font-size:13px', '#fff', '{nm}', { st: '#121212', sw: .6, tr: 'rotate(-5 3 12)' }))),
      T('PS', 70, 6.4, 25, 4.6, { f: HV, w: 700, z: 3.6, c: '#fff', al: 'r' }), T('TM', 60, 10.4, 35, 4.6, { f: HV, w: 700, z: 3.6, c: '#fff', al: 'r', up: 1 }),
      MK(3.6, 1.6, 21, 6.4)],
    bk: DBK, sure: 'a' });
  // 1991 (Frank Thomas): blue (series 1) or green (series 2), the photograph in a white line, confetti and stripes at
  // the edges, a red band rising across the foot with the name in white Souvenir and the position on a cyan band
  // under it, the team's mark on a white tile at the lower left, DONRUSS '91 at the top left
  var CONF = function (x, y, c) { var p = ''; for (var i = 0; i < 6; i++) p += '<path d="M' + (x + (i % 2) * 1.6) + ' ' + (y + i * 2.2) + 'q1 -1.2 2 0t2 0" stroke="' + c + '" stroke-width=".55" fill="none"/>'; return p; };
  def('donruss', 1991, { bg: 'pk', pal: ['#1f4fae', '#0e8f3e'], tex: ['grain'], ph: P(7.4, 7.4, 89.4, 120, { f: G90, b: '0 0 0 .75cqw #fbfaf4' }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<rect x="0" y="53" width="6.4" height="2.4" fill="#f2d23a"/><rect x="0" y="56" width="6.4" height="1.4" fill="#fff"/><rect x="0" y="58" width="6.4" height="2.4" fill="#d8232a"/>' +
        '<rect x="0" y="96" width="6.4" height="2.6" fill="#d8232a"/><rect x="0" y="99.2" width="6.4" height="1.5" fill="#fff"/><rect x="0" y="101.4" width="6.4" height="2.6" fill="#f2d23a"/>' +
        CONF(.4, 14, '#7fd6f0') + CONF(.4, 27, '#f2d23a') + CONF(97.2, 46, '#7fd6f0') + CONF(97.2, 90, '#e04a9a')), { zi: 0 }),
      B(10.6, 95.5, 24, 25, { bg: '#fbfaf4', rd: 1.2, sh: '0 0 0 .3cqw rgba(0,0,0,.25)', zi: 3 }), G(12, 97, 21, 22, { kind: 'primary', zi: 3 }),
      V(0, 105, 100, 35, sv(100, 35, '<path d="M0 21.5 100 7.5V17L0 31.5Z" fill="#e3272d" stroke="#111" stroke-width=".35"/><path d="M47 25.4 100 18V25.2L48 32.5Z" fill="#46c3e8" stroke="#111" stroke-width=".3"/>' +
        tx(6, 29, 50, "font-family:'Wax F Fraunces','Wax Pagella',Georgia,serif;font-weight:800;font-size:7.6px", '#fff', '{nm}', { tr: 'rotate(-7.8 6 29)' }) +
        tx(52, 31.4, 44, HVF + ';font-weight:500;font-size:4.6px', '#1c2a5e', '{PF}', { tr: 'rotate(-7.8 52 31.4)' })), { zi: 4 }),
      MK(10, 10.6, 21, 5.2, { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 1992 (Greg Maddux): white, a thin black line round the picture, DONRUSS 1992 spaced along a pale blue band at the
  // top, the name in chrome capitals over the foot of the photograph, the team and position on a pale blue band
  var SKY92 = 'linear-gradient(180deg,#9fd0e4,#e8f5fa 55%,#b6dbea)';
  def('donruss', 1992, { bg: '#fbfbf8', tex: ['grain'], ph: P(4.2, 10.6, 91.6, 118.6, { f: G90 }),
    L: [B(3.6, 3.6, 92.8, 133.2, { bg: 'transparent', sh: 'inset 0 0 0 .35cqw #1d1d1d', zi: 0 }),
      B(4.2, 4.2, 91.6, 6.4, { bg: SKY92 }),
      V(4.2, 4.2, 91.6, 6.4, sv(91.6, 6.4, '<text y="4.6" style="' + HVF + ';font-weight:800;font-size:3.3px" fill="#141414">' +
        'DONRUSS'.split('').map(function (ch, i) { return '<tspan x="' + (6 + i * 7.4) + '">' + ch + '</tspan>'; }).join('') +
        '1992'.split('').map(function (ch, i) { return '<tspan x="' + (64 + i * 7.4) + '">' + ch + '</tspan>'; }).join('') + '</text>')),
      B(4.2, 129.2, 91.6, 7, { bg: SKY92 }),
      V(4.2, 116, 91.6, 14, sv(91.6, 14, '<defs><linearGradient id="d92" x2="0" y2="1"><stop offset="0" stop-color="#f6f8fa"/><stop offset=".45" stop-color="#9ea6ae"/><stop offset=".55" stop-color="#5d656d"/><stop offset="1" stop-color="#d6dbe0"/></linearGradient></defs>' +
        tx(45.8, 12.6, 84, "font-family:'Wax F Anton','Wax Block',Impact,sans-serif;font-size:12.6px;letter-spacing:.2px", 'url(#d92)', '{NM}', { a: 'middle', st: '#1d1d1d', sw: .55 })), { zi: 4 }),
      V(4.2, 129.6, 91.6, 6.4, sv(91.6, 6.4, tx(45.8, 4.8, 80, HVF + ';font-size:4px', '#25346a', '{TM} &#8226; {PF}', { a: 'middle' })), { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 1993 (Mike Piazza): a cream border, the photograph nearly to it in a thin dark line, the team's mark on a beveled
  // diamond in its second color at the lower left, the name in white wide small capitals on a beveled bar in the
  // team's color running from the diamond, the position at its right end, DONRUSS on its navy plate with 93 under the D
  def('donruss', 1993, { bg: '#f5f1dc', tex: ['grain'], ph: P(3.7, 3.4, 92.8, 132.3, { f: G90, b: '0 0 0 .3cqw #1d1d22' }),
    L: [V(25.6, 118.2, 68.2, 8.4, sv(68.2, 8.4, '<defs><linearGradient id="d93b" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".18" stop-color="#fff" stop-opacity=".08"/><stop offset=".7" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>' +
        '<path d="M0 0H66L68.2 1.4V7L66 8.4H0Z" style="fill:color-mix(in srgb,{t1} 78%,#1a1f3a)"/><path d="M0 0H66L68.2 1.4V7L66 8.4H0Z" fill="url(#d93b)"/><path d="M0 .3H66" stroke="#fff" stroke-opacity=".45" stroke-width=".35"/>' +
        tx(7.6, 6.3, 46, "font-family:'Wax F Archivo Expanded','Wax Block',sans-serif;font-weight:800;font-size:5.6px;font-variant:small-caps;letter-spacing:-.1px", '#fff', '{nm}') +
        tx(64, 6, 6, "font-family:'Wax F Archivo Expanded','Wax Block',sans-serif;font-weight:800;font-size:3.6px", '#fff', '{PS}', { a: 'end' })), { zi: 3 }),
      V(5.6, 111, 23.4, 23.4, sv(24, 24, '<path d="M12 .6 23.4 12 12 23.4 .6 12Z" fill="{t2}" stroke="rgba(0,0,0,.35)" stroke-width=".3"/>' +
        '<path d="M12 .6 23.4 12 21.6 12 12 2.4 2.4 12 .6 12Z" fill="#fff" fill-opacity=".3"/><path d="M.6 12 12 23.4 23.4 12 21.6 12 12 21.6 2.4 12Z" fill="#000" fill-opacity=".28"/>', 1), { zi: 4 }),
      G(10.4, 115.8, 13.8, 13.8, { kind: 'primary', zi: 5 }), MK(6.6, 6.6, 17.6, 10.6, { zi: 4 }), RR(68, 5, 25, 15, '#e5432c')],
    bk: DBK2, sure: 'a' });
  // 1994 (Albert Belle): the photograph to the edges, the gold DONRUSS on a black tile over the team's mark on a red
  // framed panel with 19 and 94 in its corners, the name in gold capitals on a navy band at its right
  def('donruss', 1994, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [B(5.4, 106.6, 26.2, 26.4, { bg: 'radial-gradient(circle at 50% 46%,#e3272d 0 34%,#141414 35%)', sh: '0 0 0 .9cqw #c8202e, 0 0 0 1.2cqw #141414', zi: 3 }), G(9.6, 110, 18, 17.6, { kind: 'primary', zi: 4 }),
      T('lit', 7, 128, 8, 4.4, { lit: '19', f: HV, w: 700, z: 3.2, c: '#d9b45a', zi: 4 }), T('lit', 23, 128, 8, 4.4, { lit: '94', f: HV, w: 700, z: 3.2, c: '#d9b45a', al: 'r', zi: 4 }),
      B(3.6, 97.4, 30, 9.4, { bg: '#121212', sh: '0 0 0 .3cqw #6a5420', zi: 3 }), MK(4.2, 98.2, 28.8, 7.8, { zi: 4 }),
      V(31.6, 124.6, 52, 7.6, sv(52, 7.6, '<rect x="0" y=".4" width="52" height="6.8" fill="#18214a"/><path d="M0 .4H52M0 7.2H52" stroke="#c9a24a" stroke-width=".4"/>'), { zi: 3 }),
      T('NM', 34, 124.6, 38, 7.6, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 4.6, c: '#e2c06a', ls: '.06em', zi: 4 }), T('PS', 70, 124.6, 12, 7.6, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 4.6, c: '#e2c06a', al: 'r', zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 1995 (Jim Thome): the photograph to the edges, the gold Donruss script at the top left, a second picture in a red
  // home plate at the lower left under an arc of stars, a black ribbon edged in gold across the foot with the team in
  // a gold plate and the name in gold engraved capitals
  def('donruss', 1995, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [V(2, 82, 46, 56, sv(46, 56, '<path d="M2 12H44V40L23 54 2 40Z" fill="none" stroke="#e3272d" stroke-width="1.4"/>' +
        [[8, 9], [13, 6.4], [19, 4.8], [25, 4.6], [31, 5.8], [36, 8.2]].map(function (s, i) { return '<path transform="translate(' + s[0] + ' ' + s[1] + ') scale(' + (i === 2 || i === 3 ? .95 : .75) + ')" d="M0-2 .6-.6 2-.6.9.3 1.3 1.8 0 .9-1.3 1.8-.9.3-2-.6-.6-.6Z" fill="#fbfaf4" stroke="#222" stroke-width=".3"/>'; }).join('')), { zi: 4, of2: 1 }),
      I(4, 94, 42, 42, { need2: 1, pos: '50% 22%', cp: 'polygon(0 0,100% 0,100% 66.7%,50% 100%,0 66.7%)' }),
      V(0, 121, 80, 16, sv(80, 16, '<path d="M2 3H74L79 8 74 13H2L6 8Z" fill="#141414" stroke="#d6b45a" stroke-width=".6"/><rect x="8" y="3.8" width="26" height="6.4" fill="#141414" stroke="#d6b45a" stroke-width=".5"/>' +
        tx(21, 8.8, 23, "font-family:'Wax Cinzel',Georgia,serif;font-weight:700;font-size:4.6px", '#e2c06a', '{TM}', { a: 'middle' }) +
        tx(37, 10.6, 36, "font-family:'Wax Cinzel',Georgia,serif;font-weight:700;font-size:5.4px", '#e2c06a', '{NM}')), { zi: 5 }),
      MK(3, 2.6, 32, 11)],
    bk: DBK2, sure: 'a' });
  // 1996 (Derek Jeter): the photograph to the edges, the name in white spaced capitals on a red bar fading in from the
  // left across the top, a dark plate framed in silver foil at the foot with DONRUSS, the team's mark and the team's
  // name standing down its right edge
  def('donruss', 1996, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: 'saturate(.85) contrast(1.06)' }),
    L: [B(30, 4.4, 70, 5.4, { bg: 'linear-gradient(90deg,rgba(212,34,44,0),#d4222c 45%,#d4222c)', zi: 3 }),
      T('NM', 30, 4.4, 66, 5.4, { f: HV, w: 800, z: 3.5, c: '#fff', al: 'r', ls: '.28em', va: 'c', zi: 4 }),
      B(32.4, 100, 34.6, 35, { bg: 'linear-gradient(160deg,#3a3d42,#17181b 60%,#2a2c30)', sh: '0 0 0 .8cqw #9aa0a8, 0 0 0 1cqw #2a2c30, inset 0 0 0 .4cqw #c9ced6', zi: 3 }),
      MK(34, 101.6, 24, 7, { zi: 4 }), G(36, 110, 22, 20, { zi: 4, o: .9 }),
      V(58.4, 101, 7, 33, sv(7, 33, '<text x="3.5" y="1" style="' + HVF + ';font-weight:800;font-size:3.6px;writing-mode:vertical-rl;text-orientation:upright;letter-spacing:.2px" fill="#c9ced6" text-anchor="start" data-fit="31">{TM}</text>'), { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 1997 (Alex Rodriguez): the photograph to the edges with a pale silver wash, a dark strip down the left edge with the
  // team's name in spaced capitals stood one letter over another, a dark band along the foot with the team's mark in
  // a seal and the name in silver spaced capitals, the silver Donruss mark at the top left
  def('donruss', 1997, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: 'saturate(.9) contrast(.96) brightness(1.08)' }),
    L: [B(0, 0, 100, 140, { bg: 'linear-gradient(180deg,rgba(235,240,244,.18),rgba(235,240,244,.08) 60%,transparent)', zi: 2 }),
      B(0, 66, 13.4, 74, { bg: 'rgba(20,22,26,.62)', zi: 3 }), B(13.4, 128, 86.6, 12, { bg: 'linear-gradient(90deg,rgba(20,22,26,.78),rgba(20,22,26,.4))', zi: 3 }),
      V(1.6, 70, 10, 52, sv(10, 52, '<text x="5" y="1" style="' + "font-family:'Wax F Jost','Wax Grot',sans-serif" + ';font-weight:600;font-size:4.4px;writing-mode:vertical-rl;text-orientation:upright;letter-spacing:1.1px" fill="#fff" data-fit="50">{TM}</text>'), { zi: 4 }),
      B(1.4, 121, 13.6, 13.6, { bg: '#1a1c20', rd: 50, sh: '0 0 0 .5cqw #8a9098', zi: 3 }), G(3, 122.6, 10.4, 10.4, { kind: 'primary', zi: 5 }),
      V(17, 128.6, 80, 10, sv(80, 10, tx(1, 7.2, 76, "font-family:'Wax F Jost','Wax Grot',sans-serif;font-weight:600;font-size:5px;letter-spacing:.9px", '#e6e9ec', '{NM}')), { zi: 4 }),
      MK(3, 3, 26, 6.4, { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 1998 (Pedro Martinez): the photograph to the edges, the Donruss mark at the top left, a fan of red and navy rays
  // rising from the foot under a row of stars, the name in white capitals on a red ribbon and the team in script on a
  // navy ribbon under it
  var RAYS = (function () { var p = ''; for (var i = 0; i < 14; i++) { var a0 = Math.PI * (i / 14), a1 = Math.PI * ((i + .5) / 14); p += '<path d="M50 44L' + (50 - 70 * Math.cos(a0)).toFixed(1) + ' ' + (44 - 70 * Math.sin(a0)).toFixed(1) + 'L' + (50 - 70 * Math.cos(a1)).toFixed(1) + ' ' + (44 - 70 * Math.sin(a1)).toFixed(1) + 'Z" fill="#d8392a"/>'; } return p; })();
  def('donruss', 1998, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [V(0, 114, 100, 26, sv(100, 26, '<defs><clipPath id="d98"><rect width="100" height="26"/></clipPath></defs><g clip-path="url(#d98)"><rect y="9" width="100" height="17" fill="#1b2350"/>' +
        '<g transform="translate(0 -18)">' + RAYS + '</g></g>' +
        [[38, 6.6, .9], [44, 4.8, 1.1], [50, 3.8, 1.6], [56, 4.8, 1.1], [62, 6.6, .9]].map(function (s) { return '<path transform="translate(' + s[0] + ' ' + s[1] + ') scale(' + s[2] + ')" d="M0-2 .6-.6 2-.6.9.3 1.3 1.8 0 .9-1.3 1.8-.9.3-2-.6-.6-.6Z" fill="#141414"/>'; }).join('') +
        '<path d="M14 10Q50 6 86 10L84 16Q50 12 16 16Z" fill="#e0382c" stroke="#7a1410" stroke-width=".3"/><path d="M14 10 6 12 10 14.5 6 17 16 16ZM86 10 94 12 90 14.5 94 17 84 16Z" fill="#b82a20"/>' +
        '<path d="M26 16.8Q50 14 74 16.8L73 22Q50 19.6 27 22Z" fill="#141a3a"/>' +
        '<defs><path id="d98a" d="M18 14.4Q50 10.4 82 14.4"/></defs><text style="' + HVF + ';font-weight:700;font-size:3.9px;letter-spacing:.25px" fill="#fff"><textPath href="#d98a" startOffset="50%" text-anchor="middle" data-fit="60">{NM}</textPath></text>' +
        tx(50, 21, 42, "font-family:'Wax F Kaushan Script','Wax Script',cursive;font-size:4.6px", '#f4ead2', '{tm}', { a: 'middle' })), { zi: 3 }),
      MK(3.4, 3, 36, 6.4, { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 2001 (Mark McGwire): a red border (the 20th year), the photograph in a white line with navy stars down its sides and
  // a flag's stars fading over its foot, the Donruss 2001 mark on a white tab at the top left, the team's mark at the
  // lower left and the name in a white script at the lower right
  var STARS01 = function () { var p = ''; for (var i = 0; i < 9; i++) { var y = 14 + i * 13.4; p += '<path transform="translate(7.2 ' + y + ') scale(1.2)" d="M0-2 .6-.6 2-.6.9.3 1.3 1.8 0 .9-1.3 1.8-.9.3-2-.6-.6-.6Z" fill="#1d2a6a" stroke="#fff" stroke-width=".25"/><path transform="translate(92.8 ' + y + ') scale(1.2)" d="M0-2 .6-.6 2-.6.9.3 1.3 1.8 0 .9-1.3 1.8-.9.3-2-.6-.6-.6Z" fill="#1d2a6a" stroke="#fff" stroke-width=".25"/>'; } return p; };
  def('donruss', 2001, { bg: 'repeating-linear-gradient(45deg,#c42a2a 0 .5cqw,#b82424 .5cqw 1cqw)', tex: ['grain'], ph: P(5.6, 7.4, 88.8, 126, { f: G00, b: '0 0 0 .7cqw #fbfaf4' }),
    L: [B(5.6, 92, 88.8, 41.4, { bg: 'radial-gradient(circle,rgba(255,255,255,.55) .45cqw,transparent .6cqw) 0 0/5cqw 5cqw,linear-gradient(180deg,rgba(26,36,90,0),rgba(26,36,90,.72) 55%,rgba(26,36,90,.85))', zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, STARS01()), { zi: 3 }),
      V(0, 2, 50, 12, sv(50, 12, '<path d="M0 0H48L44 11H0Z" fill="#fbfaf4"/>'), { zi: 3 }), MK(2, 2.6, 36, 9, { zi: 4 }),
      G(9, 116, 22, 16, { kind: 'primary', zi: 4 }), T('nm', 34, 119, 49, 11, { f: "'Wax Script',cursive", z: 7.4, c: '#fff', al: 'r', rot: -4, sh: 1, zi: 4 }),
      V(84, 120, 10, 10, sv(10, 10, '<circle cx="5" cy="5" r="4" fill="#fbfaf4" stroke="#1d2a6a" stroke-width=".5"/><path transform="translate(5 5.2) scale(1.4)" d="M0-2 .6-.6 2-.6.9.3 1.3 1.8 0 .9-1.3 1.8-.9.3-2-.6-.6-.6Z" fill="#c42a2a"/>'), { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 2002 (Albert Pujols): cream pinstripes round the photograph, which has hollow corners drawn in a red line, black
  // tabs at the head (the silver Donruss 2002) and foot, small navy and red tiles in the corners, the name in white
  // capitals on a red ribbon arched over the team's mark
  var HOL = function () { var r = 9, x0 = 5, y0 = 5, x1 = 95, y1 = 135;
    var d = 'M' + (x0 + r) + ' ' + y0 + 'H' + (x1 - r) + 'A' + r + ' ' + r + ' 0 0 0 ' + x1 + ' ' + (y0 + r) + 'V' + (y1 - r) + 'A' + r + ' ' + r + ' 0 0 0 ' + (x1 - r) + ' ' + y1 + 'H' + (x0 + r) + 'A' + r + ' ' + r + ' 0 0 0 ' + x0 + ' ' + (y1 - r) + 'V' + (y0 + r) + 'A' + r + ' ' + r + ' 0 0 0 ' + (x0 + r) + ' ' + y0 + 'Z';
    return '<defs><pattern id="pin02" width="2.4" height="4" patternUnits="userSpaceOnUse"><rect width="2.4" height="4" fill="#f4f0e6"/><rect x="1.1" width=".35" height="4" fill="#b8bfd0"/></pattern></defs>' +
      '<path d="M0 0H100V140H0Z' + d + '" fill="url(#pin02)" fill-rule="evenodd"/><path d="' + d + '" fill="none" stroke="#c8202e" stroke-width="1"/>' +
      '<path d="M7 6.5h5v5h-5z" fill="#1d2a6a"/><path d="M8.2 7.7h2.6v2.6z" fill="#c8202e"/><path d="M88 6.5h5v5h-5z" fill="#1d2a6a"/><path d="M89.2 7.7h2.6v2.6z" fill="#c8202e"/>' +
      '<path d="M7 128.5h5v5h-5z" fill="#1d2a6a"/><path d="M8.2 129.7h2.6v2.6z" fill="#c8202e"/><path d="M88 128.5h5v5h-5z" fill="#1d2a6a"/><path d="M89.2 129.7h2.6v2.6z" fill="#c8202e"/>' +
      '<path d="M29 0H71V9Q71 12 68 12H32Q29 12 29 9Z" fill="#141414"/><path d="M29 140H71V132Q71 129 68 129H32Q29 129 29 132Z" fill="#141414"/>'; };
  def('donruss', 2002, { bg: '#f4f0e6', ph: P(5, 5, 90, 130, { f: G00 }),
    L: [V(0, 0, 100, 140, sv(100, 140, HOL()), { zi: 3 }), MK(31, 1.6, 38, 9, { zi: 4 }),
      V(18, 104, 64, 20, sv(64, 20, '<path d="M4 9Q32 0 60 9L58 15Q32 7 6 15Z" fill="#d22b2f" stroke="#8a1416" stroke-width=".3"/><path d="M4 9-1 9.6 2.4 12.4-.6 15.4 6 15ZM60 9 65 9.6 61.6 12.4 64.6 15.4 58 15Z" fill="#a51f22"/>' +
        '<defs><path id="d02" d="M8 12.6Q32 4.6 56 12.6"/></defs><text style="' + "font-family:'Wax F Bebas','Wax Block',sans-serif" + ';font-size:5.4px;letter-spacing:.3px" fill="#fff"><textPath href="#d02" startOffset="50%" text-anchor="middle" data-fit="46">{NM}&#8226;{PS}</textPath></text>'), { zi: 4 }),
      G(41, 117, 18, 12, { kind: 'primary', zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 2003 (Chipper Jones): the photograph to the edges, the silver Donruss 2003 at the top right, a navy band along the
  // foot with the name in white condensed capitals, the team's mark on a red oval breaking through it, the position
  def('donruss', 2003, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G00 }),
    L: [B(0, 123.4, 100, 9.8, { bg: 'linear-gradient(180deg,#2c4386,#1a2b66)', sh: '0 -.4cqw 0 #8fa8d8', zi: 3 }),
      T('NM', 5, 123.4, 52, 9.8, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 6.4, c: '#fff', va: 'c', ls: '.04em', zi: 4 }),
      V(56, 115, 28, 20, sv(28, 20, '<ellipse cx="14" cy="10" rx="13" ry="8.6" fill="#c8202e" stroke="#fff" stroke-width=".9"/><ellipse cx="14" cy="10" rx="11" ry="7" fill="none" stroke="#7a1016" stroke-width=".4"/>'), { zi: 3 }),
      G(61, 118, 18, 14, { kind: 'word', zi: 5 }), T('PS', 84, 123.4, 13, 9.8, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 6.4, c: '#fff', al: 'c', va: 'c', zi: 4 }),
      MK(57, 2.6, 40, 9, { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 2004 (Ichiro): the photograph to the edges, a screen of small white squares down the upper right and across the
  // foot, a navy band with the name in a squared sans, the team on a white tab over it, the team's mark in a seal,
  // the position on a tab at the top right, the silver Donruss 2004 at the top left
  var SQ04 = 'linear-gradient(90deg,rgba(255,255,255,.75) 0 58%,transparent 58%) 0 0/1.7cqw 1.7cqw,linear-gradient(0deg,transparent 0 42%,rgba(20,30,70,.5) 42%) 0 0/1.7cqw 1.7cqw';
  def('donruss', 2004, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G00 }),
    L: [B(78, 0, 15, 40, { bg: 'linear-gradient(90deg,rgba(255,255,255,.7) 0 55%,transparent 55%) 0 0/1.6cqw 1.6cqw', o: .8, cp: 'polygon(0 0,100% 0,100% 100%,0 70%)', zi: 2 }),
      B(0, 114, 100, 26, { bg: 'linear-gradient(0deg,rgba(20,30,80,.35) 0 45%,transparent 45%) 0 0/1.6cqw 1.6cqw,linear-gradient(90deg,rgba(255,255,255,.85) 0 55%,transparent 55%) 0 0/1.6cqw 1.6cqw', zi: 2 }),
      B(0, 123.6, 100, 9, { bg: 'linear-gradient(180deg,#2a3f84,#1b2b66)', zi: 3 }),
      B(0, 119.6, 30, 4, { bg: '#fbfaf4', cp: 'polygon(0 0,94% 0,100% 100%,0 100%)', zi: 3 }), T('FT', 1.6, 119.6, 27, 4, { f: HV, w: 700, z: 2.2, c: '#1b2b66', up: 1, va: 'c', zi: 4 }),
      T('nm', 4, 123.6, 70, 9, { f: "'Wax F Saira','Wax Grot',sans-serif", w: 500, z: 6.4, c: '#fff', va: 'c', zi: 4 }),
      B(80, 120, 15, 15, { bg: '#fbfaf4', rd: 50, sh: '0 0 0 .4cqw #1b2b66', zi: 3 }), G(81.6, 121.6, 11.8, 11.8, { zi: 5 }),
      B(78, 1.6, 20, 4.4, { bg: '#1b2b66', zi: 3 }), T('PF', 78, 1.6, 20, 4.4, { f: HV, w: 700, z: 2.3, c: '#fff', up: 1, al: 'c', va: 'c', zi: 4 }),
      MK(3, 2.6, 38, 9, { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 2005 (Mariano Rivera): the photograph to the edges, a plaque across the lower part: the team's mark on white, the
  // name in white condensed capitals on navy over a red strip with the team's full name, the position on a gold tab
  def('donruss', 2005, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G00 }),
    L: [B(8.6, 110.6, 18.6, 13.4, { bg: '#fbfaf4', sh: '0 0 0 .35cqw #141414', zi: 3 }), G(10, 111.4, 16, 11.8, { kind: 'primary', zi: 4 }),
      B(27.2, 110.6, 56.6, 9.6, { bg: '#1b2b66', sh: '0 0 0 .35cqw #141414', zi: 3 }), T('NM', 28, 110.6, 55, 9.6, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 6.4, c: '#fff', al: 'c', va: 'c', ls: '.05em', zi: 4 }),
      B(27.2, 120.2, 56.6, 3.8, { bg: '#d22b2f', sh: '0 0 0 .35cqw #141414', zi: 3 }), T('FT', 28, 120.2, 55, 3.8, { f: HV, w: 700, z: 2.4, c: '#fff', up: 1, al: 'c', va: 'c', ls: '.12em', zi: 4 }),
      B(83.8, 110.6, 7.6, 13.4, { bg: '#d9a520', sh: '0 0 0 .35cqw #141414', zi: 3 }), T('PS', 83.8, 110.6, 7.6, 13.4, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 5.6, c: '#141414', al: 'c', va: 'c', zi: 4 }),
      MK(4, 2.6, 38, 9, { zi: 4 })],
    bk: DBK2, sure: 'a' });
  // 2014 (Bryce Harper): white, the photograph in a black frame, panels in the team's color with a geometric print at
  // both edges, the city in the team's color in script at the lower left, the name in black capitals at the lower right
  var GEO = 'repeating-linear-gradient(45deg,rgba(0,0,0,.28) 0 .6cqw,transparent .6cqw 1.6cqw),repeating-linear-gradient(-45deg,rgba(0,0,0,.28) 0 .6cqw,transparent .6cqw 1.6cqw),t1';
  def('donruss', 2014, { bg: '#fbfbfb', ph: P(8, 4, 84, 114, { f: G00, b: '0 0 0 .8cqw #141414' }),
    L: [B(0, 24, 7, 50, { bg: GEO }), B(93, 24, 7, 50, { bg: GEO }), B(2, 18, 4, 4, { bg: '#141414' }), B(94, 18, 4, 4, { bg: '#141414' }),
      V(2, 112, 50, 22, sv(50, 22, tx(1, 17, 48, SCR + ';font-size:14px', '{t1}', '{ct}', { tr: 'rotate(-6 1 15)' }))),
      V(40, 124, 56, 8, sv(56, 8, tx(56, 6, 54, HVF + ';font-weight:800;font-size:4.6px', '#141414', '{NM}<tspan style="font-size:3.4px"> {PS}</tspan>', { a: 'end' }))), B(4, 3, 12, 12, { bg: '#141414' }), MK(4, 3, 12, 12)],
    bk: DBK2, sure: 'a' });
  // 2015 (Madison Bumgarner): white, bands of the team's color with a dotted print at the head and foot and stripes down
  // both edges, the name in white capitals on a rounded band in the team's color, the team's full name under it
  def('donruss', 2015, { bg: '#fbfbfb', ph: P(4.6, 4.4, 90.8, 114, { f: G00, br: '2.6cqw', b: '0 0 0 1.5cqw #141414' }),
    L: [B(30, 0, 40, 3, { bg: 'radial-gradient(circle,rgba(0,0,0,.35) 30%,transparent 36%) 0 0/1.6cqw 1.6cqw,t1' }), B(30, 137, 40, 3, { bg: 'radial-gradient(circle,rgba(0,0,0,.35) 30%,transparent 36%) 0 0/1.6cqw 1.6cqw,t1' }),
      B(0, 36, 2.6, 40, { bg: 'repeating-linear-gradient(180deg,t1 0 1.6cqw,transparent 1.6cqw 3.2cqw)' }), B(97.4, 36, 2.6, 40, { bg: 'repeating-linear-gradient(180deg,t1 0 1.6cqw,transparent 1.6cqw 3.2cqw)' }),
      B(11, 121, 78, 8.6, { bg: '#141414', rd: '0 0 2cqw 2cqw', zi: 2 }), B(30, 128.2, 40, 1.2, { bg: 't1', zi: 3 }),
      B(4.4, 111.6, 91.2, 10, { bg: 't1', rd: '5cqw', sh: '0 0 0 .7cqw #141414', zi: 3 }),
      T('NM', 6, 111.6, 88, 10, { f: "'Wax F Archivo Expanded','Wax Block',sans-serif", w: 800, z: 5, c: 'i1', al: 'c', up: 1, zi: 4 }),
      V(12, 121.4, 76, 6.4, sv(76, 6.4, tx(38, 4.6, 70, HVF + ';font-weight:800;font-size:3.4px;letter-spacing:.2px', '#fff', '{CT} BASEBALL CLUB', { a: 'middle' })), { zi: 4 }),
      B(82, 4.4, 13.4, 13.4, { bg: '#141414', zi: 3 }), MK(82, 4.4, 13.4, 13.4, { zi: 4 })],
    bk: DBK2, sure: 'a', note: 'checked against Madison Bumgarner; without the league\'s license the team is its city and Baseball Club' });
  // 2016 (Michael Conforto): white, the photograph in a white line, a band of the team's color fading to dots at the
  // foot with the name in white capitals and the position and city under it, the d tile at its left
  def('donruss', 2016, { bg: '#fbfbfb', ph: P(6, 4.4, 88, 103.6, { f: G00, b: '0 0 0 .5cqw t1' }),
    L: [B(0, 112, 100, 28, { bg: 'radial-gradient(circle,t1 32%,transparent 40%) 0 0/1.4cqw 1.4cqw,linear-gradient(180deg,t1 40%,#fbfbfb)' }),
      T('NM', 24, 114, 72, 8, { f: HV, w: 800, z: 5.6, c: '#fff', up: 1 }), V(24, 121, 72, 5, sv(72, 5, tx(0, 3.8, 70, HVF + ';font-weight:700;font-style:italic;font-size:3.6px', '#fff', '{PS} • {CT}'))),
      B(5, 108, 15, 15, { bg: '#141414', sh: '0 0 0 .5cqw #fff' }), MK(5, 108, 15, 15)],
    bk: DBK2, sure: 'a' });
  // 2017 (Kris Bryant): a speckled white card, the name in a black script at the top between rules with the position
  // over it and the city under it, the d tile at the top left, the photograph with rounded corners, strips of the
  // team's color down both edges
  def('donruss', 2017, { bg: 'radial-gradient(circle,rgba(0,0,0,.35) 18%,transparent 24%) 0 0/2.3cqw 2.9cqw,radial-gradient(circle,rgba(0,0,0,.2) 14%,transparent 20%) 1cqw 1.4cqw/3.1cqw 2.2cqw,#f6f5f0', ph: P(5, 22, 90, 114, { f: G00, br: '2.5cqw', b: '0 0 0 .5cqw #141414' }),
    L: [B(0, 60, 5, 76, { bg: 'repeating-linear-gradient(170deg,t1 0 6cqw,transparent 6cqw 8cqw)' }), B(95, 60, 5, 76, { bg: 'repeating-linear-gradient(170deg,t1 0 6cqw,transparent 6cqw 8cqw)' }),
      B(22, 9, 74, .4, { bg: '#141414' }), B(22, 18, 74, .4, { bg: '#141414' }),
      V(22, 4, 74, 16, sv(74, 16, tx(10, 12.6, 60, SCR + ';font-size:12px', '#141414', '{nm}'))), T('PS', 22, 3, 20, 5, { f: HV, w: 700, z: 2.8, c: '#141414' }),
      T('CT', 50, 18.6, 46, 4.4, { f: HV, w: 700, z: 2.8, c: '#141414', al: 'r' }), B(4, 3, 14, 15, { bg: '#141414' }), MK(4, 3, 14, 15)],
    bk: DBK2, sure: 'a' });
  // 2018 (Ken Griffey Jr.): white, the photograph in a thin line with a band in the team's color across its top holding
  // the name, lines sweeping across its foot with the city in capitals tilted up the corner and the position under it
  def('donruss', 2018, { bg: '#fbfbfb', ph: P(4, 4, 92, 131, { f: G00, b: '0 0 0 .3cqw #141414' }),
    L: [B(4, 4, 92, 9, { bg: 'linear-gradient(90deg,t1,color-mix(in srgb,t1 75%,#fff))' }), T('NM', 20, 4, 74, 9, { f: "'Wax Block'", z: 5, c: '#fff', up: 1 }),
      V(4, 100, 92, 35, sv(92, 35, [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M0 ' + (8 + i * 3) + 'Q40 ' + (22 + i * 2) + ' 92 ' + (4 + i * 3) + '" stroke="#141414" stroke-width=".35" fill="none"/>'; }).join('') +
        '<path d="M30 35 92 14V35Z" fill="#fbfbfb"/>' + tx(60, 28, 34, "font-family:'Wax Block';font-size:8px", '{t1}', '{CT}', { tr: 'rotate(-24 60 28)' }) + tx(88, 33, 10, "font-family:'Wax Block';font-size:4.6px", '#141414', '{PS}', { a: 'end' }))),
      B(5, 4, 12, 12, { bg: '#141414' }), MK(5, 4, 12, 12)],
    bk: DBK2, sure: 'a' });
  // 2019 (Ronald Acuna Jr.): white, the photograph in a thin line, slashes in the team's color across its top left and
  // lower right, the name in capitals on a white band at its foot with the team's code in the team's color
  def('donruss', 2019, { bg: '#fbfbfb', ph: P(4, 4, 92, 131, { f: G00, b: '0 0 0 .3cqw #141414' }),
    L: [V(4, 4, 92, 131, sv(92, 131, '<path d="M0 0H22L0 22Z" fill="{t1}"/><path d="M26 0H32L0 32V26Z" fill="{t1}"/><path d="M92 76V96L60 131H40Z" fill="{t1}"/><path d="M92 100V106L71 131H65Z" fill="{t1}"/>')),
      B(4, 125, 70, 10, { bg: '#fbfbfb' }), T('NM', 6, 125, 47, 10, { f: HV, w: 800, z: 4.2, c: '#141414', up: 1 }), T('ct', 55, 125, 17, 10, { f: HV, w: 800, z: 4.2, c: 't1', up: 1 }),
      MK(5, 5, 20, 10)],
    bk: DBK2, sure: 'a' });
  // 2020 (Bo Bichette): white with a light gray ground, the photograph in a thin line with bars of the team's color
  // breaking out at its left, the name in gray capitals on a gray plate at its foot, the city under it, the d tile
  def('donruss', 2020, { bg: '#e9eaec', ph: P(4, 4, 92, 126, { f: G00, b: '0 0 0 .3cqw #fff, 0 0 0 .9cqw t1' }),
    L: [B(0, 40, 10, 2, { bg: 't1' }), B(0, 46, 14, 3, { bg: 't1' }), B(0, 60, 8, 1.6, { bg: 't1' }),
      B(4, 112, 70, 9, { bg: 'rgba(200,202,206,.92)' }), T('NM', 7, 112, 62, 9, { f: HV, w: 800, z: 4.6, c: '#8a8d92', up: 1 }), T('CT', 50, 122, 32, 6, { f: HV, w: 800, z: 3, c: 't1', al: 'r', up: 1 }),
      B(84, 111, 9, 10, { bg: '#141414' }), MK(84, 111, 9, 10)],
    bk: DBK2, sure: 'a' });
  // 2021 (Cristian Pache, a Holo Blue parallel): a card of the team's color with rules at the edges, the photograph
  // leaning in a rounded frame, the name in white italic capitals at its foot with the team's code, the d tile
  def('donruss', 2021, { bg: 'linear-gradient(180deg,color-mix(in srgb,t1 85%,#fff),t1)', ph: P(8, 6, 84, 116, { f: G00, cp: 'polygon(4% 0,100% 0,96% 100%,0 100%)', b: '0 0 0 .6cqw #fff' }),
    L: [V(0, 0, 100, 140, sv(100, 140, [0, 1, 2, 3, 4].map(function (i) { return '<rect x="0" y="' + (30 + i * 3) + '" width="6" height="1" fill="rgba(255,255,255,.45)"/><rect x="94" y="' + (80 + i * 3) + '" width="6" height="1" fill="rgba(255,255,255,.45)"/>'; }).join(''))),
      T('NM', 10, 124, 49, 8, { f: HV, w: 800, z: 4.8, c: '#fff', it: 1, up: 1 }), T('ct', 60, 124, 18, 8, { f: HV, w: 800, z: 3.6, c: '#fff', up: 1 }),
      B(82, 122, 10, 11, { bg: '#fff' }), MK(82, 122, 10, 11)],
    bk: DBK2, sure: 'b', note: 'drawn from a Holo Blue parallel; the base card has the same layout' });
  // 2022 (Oneil Cruz, a Holo Blue parallel): a card of the team's color with black blocks breaking in from the edges,
  // the photograph in a black frame, the name in white capitals on a black plate at its foot, the d tile at the top right
  def('donruss', range(2022, 2025), { bg: 't1', ph: P(7, 10, 86, 112, { f: G00, b: '0 0 0 .8cqw #141414' }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<rect x="30" y="0" width="12" height="5" fill="#141414"/><rect x="48" y="2" width="16" height="7" fill="#141414"/><rect x="0" y="28" width="12" height="6" fill="#141414"/>' +
        '<rect x="12" y="40" width="10" height="10" fill="#fff" stroke="#141414" stroke-width="1"/><rect x="84" y="48" width="16" height="5" fill="#141414"/><rect x="86" y="58" width="12" height="11" fill="#fff" stroke="#141414" stroke-width="1"/>'), { zi: 3 }),
      B(4, 110, 86, 20, { bg: '#141414', sh: 'inset 0 0 0 .6cqw #fff, 0 0 0 .5cqw #141414' }),
      T('NM', 8, 112, 76, 9, { f: HV, w: 800, z: 5.8, c: '#fff', up: 1 }), T('CT', 8, 121, 76, 6, { f: HV, w: 600, z: 3.6, c: '#ddd', up: 1 }),
      B(82, 8, 12, 12, { bg: '#fff', rd: 1 }), MK(82, 8, 12, 12)],
    bk: DBK2, sure: 'b', note: '2022 drawn from a Holo Blue parallel; 2023 to 2025 from memory' });

  // ── Diamond Kings: Dick Perez's painted portraits, the first cards of each year's Donruss set ─────────────────────
  // Checked: 1987 (Roger Clemens), 1988 (Billy Hatcher, a Super Diamond King: the same front), 1989 (Andres Galarraga,
  // the same). A white panel framed in the year's colors, the painted portrait large in the middle over the year's
  // pattern (bands, diamonds, a speckled field), a small painted figure in action beside it, DONRUSS on a green tab
  // over the gold DIAMOND KINGS banner at the top, the name in black serif capitals on a gold plate at the foot.
  // The photograph is painted by an SVG filter put in the page once (soft brushwork, the color in a few flat steps).
  function dkFilter() {
    if (typeof document === 'undefined' || document.getElementById('wxdk-flt')) return;
    var st = function (n) { var a = []; for (var i = 0; i < n; i++) a.push((i / (n - 1)).toFixed(3)); return a.join(' '); };
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.id = 'wxdk-flt'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', '0'); s.setAttribute('height', '0');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    s.innerHTML = '<defs><filter id="wxdk-paint" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feGaussianBlur in="d" stdDeviation=".9"/><feComponentTransfer><feFuncR type="discrete" tableValues="' + st(9) + '"/><feFuncG type="discrete" tableValues="' + st(9) + '"/>' +
      '<feFuncB type="discrete" tableValues="' + st(9) + '"/></feComponentTransfer><feGaussianBlur stdDeviation=".4"/></filter>' +
      // 1948 Leaf: a black-and-white photograph tinted by hand, flesh and cream over a deep black, a little of the
      // photograph's own color left in
      '<filter id="wxlf-tint" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation=".35" result="b"/>' +
      '<feColorMatrix in="b" type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>' +
      '<feComponentTransfer result="m"><feFuncR type="table" tableValues=".1 .3 .66 .86 .95 .98"/><feFuncG type="table" tableValues=".09 .2 .45 .7 .88 .94"/><feFuncB type="table" tableValues=".09 .16 .32 .55 .78 .86"/></feComponentTransfer>' +
      '<feColorMatrix in="b" type="saturate" values="1.2" result="c"/><feComposite in="m" in2="c" operator="arithmetic" k2=".8" k3=".22"/></filter></defs>';
    document.documentElement.appendChild(s);
  }
  dkFilter();
  var PAINTDK = 'url(#wxdk-paint) saturate(1.35) contrast(1.05) brightness(1.06)';
  // each year: the frame (a CSS background), the edge tabs, the panel's pattern (SVG in the panel's 90 by 128 space),
  // whether it was checked
  var DKY = {
    1987: { bg: 'linear-gradient(90deg,#f2d23a 0 1.6%,#0e0e0e 1.6% 98.4%,#f2d23a 98.4%)', tab: '#f2d23a',
      pat: '<g fill="#ef6f9c"><rect x="66" y="48" width="24" height="2.6"/><rect x="66" y="56" width="24" height="2.6"/><rect x="66" y="64" width="24" height="2.6"/></g>' +
        '<g fill="#5ec6e4"><rect x="66" y="52" width="24" height="2.6"/><rect x="66" y="60" width="24" height="2.6"/><rect x="66" y="68" width="24" height="2.6"/></g>' +
        '<g fill="#f2d23a"><rect x="0" y="62" width="20" height="2.2"/><rect x="0" y="70" width="20" height="2.2"/></g><g fill="#ef6f9c"><rect x="0" y="66" width="20" height="2.2"/></g>', sure: 'a' },
    1988: { bg: 'linear-gradient(180deg,#0b0b0b 0 4%,#2a8fd0 14% 86%,#0b0b0b 96%)', tab: '#d8232a',
      pat: '<g fill="#5ec6e4">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="0" y="' + (52 + i * 6) + '" width="26" height="2.6"/>'; }).join('') + '</g>' +
        '<g fill="#e8392c">' + [0, 1, 2, 3].map(function (i) { return '<rect x="66" y="' + (76 + i * 6) + '" width="24" height="2.6"/>'; }).join('') + '</g>' +
        '<g fill="#f2c83a">' + [0, 1, 2, 3].map(function (i) { return '<rect x="66" y="' + (79 + i * 6) + '" width="24" height="2.6"/>'; }).join('') + '</g>' +
        '<g fill="#e8392c" stroke="#7a1410" stroke-width=".3">' + [0, 1, 2, 3].map(function (i) { return '<path d="M84 ' + (42 + i * 7.4) + 'l3.4 3.4-3.4 3.4-3.4-3.4z"/>'; }).join('') + '</g>', sure: 'a' },
    1989: { bg: 'linear-gradient(135deg,#d42a1e 0 22%,#ea6a1c 50%,#f2c51a 80%,#f6d84a)', tab: '#0b0b0b',
      pat: '<defs><pattern id="dk89" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><rect width="2.4" height="2.4" fill="#f2c51a"/><circle cx=".6" cy=".7" r=".35" fill="#7a5a10"/><circle cx="1.8" cy="1.7" r=".28" fill="#fff6c0"/></pattern></defs>' +
        '<rect x="0" y="34" width="90" height="94" fill="url(#dk89)"/>', sure: 'a' }
  };
  var DKC = { 1982: ['#1c3f9a', '#c8202e', '#f2d23a'], 1983: ['#1f7a3a', '#f2d23a', '#c8202e'], 1984: ['#c8202e', '#1c3f9a', '#f2d23a'], 1985: ['#121212', '#c8202e', '#f2d23a'],
    1986: ['#1c3f9a', '#f2d23a', '#c8202e'], 1990: ['#c8202e', '#f2d23a', '#1c3f9a'], 1991: ['#16307a', '#f2d23a', '#d8232a'], 1992: ['#0e0e0e', '#c9a24a', '#2c8a3c'], 1993: ['#0e0e0e', '#c9a24a', '#7a1f2a'],
    1994: ['#0e0e0e', '#c9a24a', '#1c3f9a'], 1995: ['#2a1d10', '#c9a24a', '#7a1f2a'], 1996: ['#0e0e0e', '#c9a24a', '#1f5a3a'], 1997: ['#0e0e0e', '#c9a24a', '#5a2a7a'], 1998: ['#0e0e0e', '#c9a24a', '#1c3f9a'] };
  Object.keys(DKC).forEach(function (y) { var c = DKC[y]; DKY[y] = { bg: 'linear-gradient(90deg,' + c[1] + ' 0 1.6%,' + c[0] + ' 1.6% 98.4%,' + c[1] + ' 98.4%)', tab: c[1],
    pat: '<g fill="' + c[2] + '">' + [0, 1, 2, 3].map(function (i) { return '<rect x="66" y="' + (54 + i * 6) + '" width="24" height="2.6"/><rect x="0" y="' + (62 + i * 6) + '" width="20" height="2.6"/>'; }).join('') + '</g>', sure: 'c' }; });
  Object.keys(DKY).forEach(function (y) {
    var k = DKY[y], gold = +y >= 1992 ? '#d9b45a' : '#e2b23a';
    def('dk', +y, { bg: k.bg, tex: ['grain'],
      ph: P(9, 20, 82, 106, { f: PAINTDK, cut: { bg: 'rgba(251,250,242,0)', edge: 1 } }),
      L: [B(5, 3.6, 90, 130.4, { bg: '#fbfaf2', sh: 'inset 0 0 0 .35cqw #141414', zi: 0 }),
        B(0, 26, 2.4, 10, { bg: k.tab, zi: 0 }), B(97.6, 26, 2.4, 10, { bg: k.tab, zi: 0 }), B(0, 96, 2.4, 10, { bg: k.tab, zi: 0 }), B(97.6, 96, 2.4, 10, { bg: k.tab, zi: 0 }),
        V(5, 3.6, 90, 128, sv(90, 128, '<defs><radialGradient id="dkg' + y + '"><stop offset=".62" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' +
          '<mask id="dkm' + y + '" maskUnits="userSpaceOnUse" x="0" y="0" width="90" height="128"><rect width="90" height="128" fill="#fff"/><ellipse cx="45" cy="64" rx="30" ry="56" fill="url(#dkg' + y + ')"/></mask></defs>' +
          '<g mask="url(#dkm' + y + ')">' + k.pat + '</g>'), { zi: 0 }),
        I(7, 74, 26, 50, { need2: 1, f: PAINTDK, pos: '50% 30%' }),
        V(4, 4, 92, 28, sv(92, 28, '<path d="M2 26 14 14 8 30 22 20Q46 9 70 20L84 30 78 14 90 26 80 6Q46 -4 12 6Z" fill="' + gold + '" stroke="#5a3a10" stroke-width=".5"/>' +
          '<defs><path id="dka' + y + '" d="M14 19.4Q46 6.6 78 19.4"/></defs><text style="' + "font-family:'Wax F Fraunces','Wax Pagella',Georgia,serif" + ';font-weight:800;font-size:8.4px" fill="#2a1d10"><textPath href="#dka' + y + '" startOffset="50%" text-anchor="middle" data-fit="66">DIAMOND KINGS</textPath></text>'), { zi: 3 }),
        V(30, 2.6, 40, 7.4, sv(40, 7.4, '<rect x=".4" y=".4" width="39.2" height="6.6" rx="3.3" fill="#3f9a4a" stroke="#1f5a26" stroke-width=".5"/>' +
          tx(20, 5.6, 32, HVF + ';font-weight:500;font-size:5.2px;letter-spacing:.5px', '#f4ead2', 'DONRUSS', { a: 'middle' })), { zi: 3 }),
        V(18, 123.4, 64, 10.4, sv(64, 10.4, '<rect x=".5" y=".5" width="63" height="9.4" rx="4.7" fill="' + gold + '" stroke="#2a1d10" stroke-width=".6"/>' +
          tx(32, 7.4, 56, "font-family:'Wax F Fraunces','Wax Pagella',Georgia,serif;font-weight:800;font-size:6px", '#141414', '{NM}', { a: 'middle' })), { zi: 3 })],
      bk: bk('white', { st: '#f3eedc', ink: '#1d2f6e', hd: '#1d2f6e', pn: 'fact' }), sure: k.sure, note: k.sure === 'a' ? 'Diamond Kings' : 'Diamond Kings: the 1987 layout, this year\'s colors from memory' });
  });

  // 2014 (Yasiel Puig, Panini's Diamond Kings): a pale gray card, red and blue bunting swagged across the top with the
  // Donruss d in its black square at the middle, a red line round the painting arched in at its upper corners,
  // DIAMOND KINGS in blue engraved capitals on a white plate outlined in red, the portrait painted close up at the right,
  // the name in blue capitals on a red-edged ribbon at the foot over blue swags
  var DK14 = { bg: '#ebeaee', tex: ['grain'], ph: P(24, 35, 70, 86, { f: 'saturate(1.12) contrast(1.04) blur(.25px)', cut: { bg: 'linear-gradient(180deg,#dfe6f0,#eef0f4)', edge: 1 } }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<path d="M7 2V18M93 2V18" stroke="#3a50a8" stroke-width="4"/><path d="M5.4 2V16M94.6 2V16" stroke="#d24a2e" stroke-width="1.6"/>' +
        '<path d="M6 4Q22 19 40 6M60 6Q78 19 94 4" fill="none" stroke="#d24a2e" stroke-width="4"/>' +
        '<path d="M6 9.4Q22 22 40 11.4M60 11.4Q78 22 94 9.4" fill="none" stroke="#3a50a8" stroke-width="3.4"/>' +
        '<path d="M14 13Q6 13 6 22V112Q6 121 14 121H86Q94 121 94 112V22Q94 13 86 13" fill="none" stroke="#d24a2e" stroke-width=".9"/>' +
        '<path d="M8 128Q30 138 50 132Q70 138 92 128" fill="none" stroke="#3a50a8" stroke-width="2"/><path d="M8 131Q30 140 50 135Q70 140 92 131" fill="none" stroke="#d24a2e" stroke-width="1.2"/>' +
        '<path d="M12 121Q18 128 24 125V133Q18 135 14 131Z" fill="#f3f2f4" stroke="#d24a2e" stroke-width=".9"/><path d="M88 121Q82 128 76 125V133Q82 135 86 131Z" fill="#f3f2f4" stroke="#d24a2e" stroke-width=".9"/>' +
        '<path d="M22 123Q50 129 78 123V132Q50 138 22 132Z" fill="#f3f2f4" stroke="#d24a2e" stroke-width=".9"/>' +
        '<rect x="15" y="23.4" width="70" height="11" rx="5.5" fill="#f6f6f8" stroke="#d24a2e" stroke-width=".9"/>' +
        tx(50, 32.2, 64, "font-family:'Wax Cinzel','Wax F Fraunces',Georgia,serif;font-weight:700;font-size:8.6px", '#3a4ea0', 'D<tspan style="font-size:6.6px">IAMOND</tspan> K<tspan style="font-size:6.6px">INGS</tspan>', { a: 'middle' }) +
        tx(50, 131.6, 44, "font-family:'Wax Cinzel','Wax F Fraunces',Georgia,serif;font-weight:700;font-size:4.4px;letter-spacing:.3px", '#3a4ea0', '{NM}', { a: 'middle' })), { zi: 3 }),
      MK(40.6, 4, 18.8, 17, { zi: 4 })],
    bk: bk('white', { st: '#f3f2f0', ink: '#1d2f6e', hd: '#3a4ea0', pn: 'fact' }), sure: 'a', note: 'checked against Yasiel Puig of 2014 Diamond Kings' };
  def('dk', 2014, DK14);
  def('dk', range(2015, 2016), Object.assign({}, DK14, { sure: 'b', note: 'as 2014 (Panini\'s Diamond Kings kept its look a few years)' }));

  // ── Score ───────────────────────────────────────────────────────────────────────────────────────────────────
  var SBK = bk('white', { st: '#f6f4ee', ink: '#151515', hd: '#1c2f78', hi: '#fff', bx: '#ffffff', note: 'a color photograph on the back' });
  // 1988 (Nolan Ryan): a border in one of the set's six colors, the photograph in a thin white line, three stars at the
  // lower left, the name in white condensed capitals with the position under it, the Score mark at the lower right
  def('score', 1988, { bg: 'pk', tex: ['grain'], pal: ['#2a56c2', '#d8232a', '#2c9a4a', '#f07a1a', '#7d3aa8', '#f2c51a'],
    ph: P(4, 3.6, 92, 115.6, { f: G80 }),
    L: [B(6.2, 5.4, 87.6, 111.8, { bg: 'transparent', sh: 'inset 0 0 0 .45cqw #fbfbf6', zi: 2 }),
      V(4, 119.6, 92, 10, sv(92, 10, '<path d="M0 0H92L46 10Z" style="fill:color-mix(in srgb,{pk} 62%,#ffe08a)"/>'), { zi: 2 }),
      T('NM', 18, 122.4, 64, 8.6, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 8.2, c: '#fff3d6', al: 'c', up: 1, zi: 3 }),
      T('PS', 40, 129.8, 20, 4.4, { f: HV, w: 700, z: 3, c: '#fff3d6', al: 'c', zi: 3 }),
      T('lit', 4.6, 127.4, 20, 7, { f: HV, w: 800, z: 6.2, c: '#f6e34a', lit: '\u2605\u2605\u2605', zi: 3 }),
      MK(78, 126.4, 17.6, 6.8, { zi: 3 })],
    bk: SBK, sure: 'a' });
  // 1989 (Ken Griffey Jr., Rookie & Traded 100T, the base front): a white card, the photograph in a thin line of one of
  // the set's colors, a band of that color across the foot with the name in white capitals, a half disc in a second
  // color standing on the band with the team's name arched in yellow over the position, the Score mark white on a tab
  // of the second color at the top right
  def('score', 1989, { sfx: 'comma', bg: '#f7f6f1', tex: ['grain'], pal: ['#1c8a5c', '#1f3fb0', '#5a2f9a', '#1f3fb0', '#e06a1a', '#d8232a'], pal2: ['#e0407a', '#f2c21a', '#e8412c', '#e8412c', '#1f63c8', '#e0407a'],
    ph: P(4.6, 4.4, 90.8, 120.8, { f: G80, b: '0 0 0 .55cqw pk' }),
    L: [B(4, 125, 92, 11, { bg: 'pk', zi: 2 }), T('NM', 5, 125.6, 90, 10, { f: HV, w: 800, z: 5.2, c: '#fff', al: 'c', up: 1, zi: 4 }),
      V(29, 113.6, 41, 11.6, sv(41, 11.6, '<path d="M.5 11.6A20 11.2 0 0 1 40.5 11.6Z" fill="{pk2}"/>' +
        '<defs><path id="s89" d="M7 10.6A13.5 8.4 0 0 1 34 10.6"/></defs><text style="' + HVF + ';font-weight:800;font-size:3.6px" fill="#f6dc3a"><textPath href="#s89" startOffset="50%" text-anchor="middle" data-fit="26">{TM}</textPath></text>' +
        tx(20.5, 10.6, 8, HVF + ';font-weight:800;font-size:3.6px', '#fff', '{PS}', { a: 'middle' })), { zi: 3 }),
      B(74, 4.4, 21.4, 6.8, { bg: 'pk2', zi: 3 }), MK(75.4, 5, 18.6, 5.6, { zi: 4 })],
    bk: SBK, sure: 'a', note: 'checked against Ken Griffey Jr. of 1989 Score Rookie & Traded and the set\'s 1989 Rookie cards' });
  // 1990 (Sammy Sosa, card 558): a border in one of the set's colors, the photograph in a broad yellow frame that
  // deepens at the foot into a band holding the name in red condensed capitals, each word's first letter white on a red
  // square, and the position; '90 SCORE on a yellow corner at the top left, the team's mark in a white disc at the
  // lower right over the frame
  def('score', 1990, { bg: 'pk', tex: ['grain'], pal: ['#1c8a7a', '#d8232a', '#2c8a3c', '#6a3a9a', '#e0701a', '#2343a8'],
    ph: P(6.2, 5.8, 88.6, 119, { f: G90 }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<path d="M5 4.8H95.6V136H5ZM6.2 5.8V124.8H94.8V5.8Z" fill="#f4d62c" fill-rule="evenodd"/>' +
        '<path d="M6.2 5.8H19L6.2 17.6Z" fill="#f4d62c"/>'), { zi: 2 }),
      V(6.4, 6, 13, 11, sv(13, 11, '<g transform="rotate(-42 5 6)">' + tx(1.2, 5, 5, HVF + ';font-weight:800;font-style:italic;font-size:3.2px', '#1a1a1a', '&#8217;90') +
        tx(-.6, 8.6, 9, HVF + ';font-weight:900;font-style:italic;font-size:3.6px', '#1a1a1a', 'SCORE') + '</g>', 1), { zi: 3 }),
      T('fn', 6.6, 126, 30, 9.4, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 7, c: '#d8232a', up: 1, zi: 4 }),
      T('ln', 30, 126, 31.5, 9.4, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 7, c: '#d8232a', up: 1, zi: 4 }),
      V(62, 126, 12, 9.4, sv(12, 9.4, tx(1, 7.6, 10, "font-family:'Wax F Bebas','Wax Block',sans-serif;font-size:7px", '#d8232a', '{PS}')), { zi: 4 }),
      B(72.4, 111.4, 22.6, 22.6, { bg: 'radial-gradient(circle at 40% 35%,#fff,#dfe6ee)', rd: 50, sh: '0 0 0 .5cqw #9aa6b6', zi: 4 }), G(75.4, 114.4, 16.6, 16.6, { kind: 'primary', zi: 5 })],
    bk: SBK, sure: 'a', note: 'checked against Sammy Sosa, card 558; the frame is yellow on the cards seen, the border color by team' });
  // 1991 (Ivan Rodriguez, Nolan Ryan): a border in one of the set's colors (white for the rookie prospects), the name
  // across the top in white serif capitals with a tall first letter (fonts/panini.css draws the letter), the team
  // small under it and the position at the right, the photograph in a thin white line, Score '91 at its lower right
  var TIM = "'Times New Roman',Times,'Wax F Tinos',Georgia,serif";
  def('score', 1991, { bg: 'pk', tex: ['grain'], pal: ['#8a2232', '#26357e', '#1d6b5e', '#141414', '#5a2a6a', '#2a5a2a'],
    ph: P(5, 19.4, 90, 116, { f: G90 }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<path d="M4 18.8H19.4Q18.8 22.4 15.4 22.4H4Z" fill="{pk}"/>' +
        '<path d="M5 22.4H15.4Q18.8 22.4 19.4 19.4H95V135.4H5Z" fill="none" stroke="#24409a" stroke-width="1.5"/>' +
        '<path d="M5 22.4H15.4Q18.8 22.4 19.4 19.4H95V135.4H5Z" fill="none" stroke="#f4f2ee" stroke-width=".7"/>' +
        '<path d="M17 13.4H95.8V19.8H20.2Q19.8 15 17 13.4Z" fill="#24409a"/>'), { zi: 2 }),
      T('NM', 10.6, 3.4, 68, 9, { f: TIM, w: 700, z: 7, c: '#f6ece4', up: 1, va: 'b' }),
      T('TM', 50, 14, 44.6, 6, { f: HV, w: 800, z: 4, c: '#fff', up: 1, al: 'r' }),
      T('PS', 84, 4.4, 11, 7.6, { f: TIM, w: 700, z: 4.8, c: '#f6ece4', al: 'r', va: 'b' }),
      MK(70.4, 125.6, 23.4, 8, { zi: 3 })],
    bk: SBK, sure: 'a', note: 'checked against Ivan Rodriguez of 1991 Score Rookie & Traded (the base set\'s front, Traded\'s maroon)' });
  // 1992 (from memory): white, the photograph in a thin line in the team's color, the name in black italic under it,
  // the team in the team's color, the Score mark at the top left
  def('score', 1992, { bg: '#f7f6f2', tex: ['grain'], ph: P(5, 5, 90, 112, { f: G90, b: '0 0 0 .6cqw t1' }),
    L: [T('NM', 6, 119, 70, 8, { f: HV, w: 800, z: 5.6, c: '#141414', it: 1, up: 1 }), T('ft', 6, 127, 70, 6, { f: HV, w: 700, z: 3.6, c: 't1', up: 1 }),
      T('PS', 76, 119, 18, 8, { f: HV, w: 800, z: 4.6, c: 't1', al: 'r' }), G(80, 126, 12, 11), MK(6, 6, 18, 7)],
    bk: SBK, sure: 'c', note: 'from memory' });
  // 1993 (Derek Jeter, a Draft Pick card of the set): a cream card ruled red and blue at the top and foot with the Score
  // mark at the top right, the first and last name in blue on two lines at the top left, a panel of blue stripes
  // (darker at the left, paling to the right) with a dark band along its top and foot behind the player, the team's
  // mark in a white square framed in dark gray on the stripes, the player cut out and standing over them
  var S93W = [10, 15.4, 19.6, 24.6, 29, 34, 40, 47, 55, 64, 74, 85];
  def('score', 1993, { bg: '#fcf7ee', tex: ['grain'], ph: P(22, 3.6, 75, 128, { f: G90, cut: { bg: 'rgba(252,247,238,0)', edge: 1 } }),
    L: [
      V(5, 31, 90, 49, sv(90, 49, '<defs><linearGradient id="s93g" x2="1"><stop offset="0" stop-color="#2f84d4"/><stop offset=".45" stop-color="#4d9de4"/><stop offset="1" stop-color="#b4d6f2"/></linearGradient>' +
        '</defs>' +
        '<g><rect width="90" height="49" fill="url(#s93g)"/>' + S93W.map(function (x) { return '<rect x="' + (x - 5) + '" y="0" width=".7" height="49" fill="#fcf7ee"/>'; }).join('') +
        '<rect x="0" y="0" width="19.6" height="2.4" fill="#16233c"/><rect x="0" y="46.8" width="90" height="2.2" fill="#3a4b66"/></g>'), { zi: 0 }),
      B(9.6, 41, 22.4, 26.4, { bg: '#fff', sh: 'inset 0 0 0 .8cqw #3a3a3e', zi: 4 }), G(11.6, 43.4, 18.4, 21.6, { kind: 'primary', zi: 5 }),
      V(5, 6.2, 71, 3, sv(71, 3, '<rect y=".3" width="71" height=".5" fill="#e0453c"/><rect y="2.1" width="71" height=".55" fill="#2f6fc0"/>'), { zi: 4 }),
      V(5, 131.8, 90, 3, sv(90, 3, '<rect y=".3" width="90" height=".5" fill="#e0453c"/><rect y="2.1" width="90" height=".55" fill="#2f6fc0"/>'), { zi: 4 }),
      T('fn', 5, 14.6, 40, 7.4, { f: HV, w: 800, z: 6.6, c: '#4a8fd6', zi: 4 }), T('ln', 5, 21.6, 40, 7.4, { f: HV, w: 800, z: 6.6, c: '#4a8fd6', zi: 4 }),
      MK(77, 4.8, 18, 5.6, { zi: 4 })],
    bk: SBK, sure: 'b', note: 'checked against a Derek Jeter Draft Pick card of the set' });
  // 1994 (no real card of the year seen; the Barry Bonds card it was drawn from is 1995 Score): a teal border printed with rows of dots, the photograph in a thin line, the name in white
  // condensed capitals on a blue band at its foot with the position and the team's mark at its right, the Score mark
  // at the top left
  def('score', 1994, { bg: 'radial-gradient(circle,#7fbf9c 24%,transparent 32%) 0 0/1.3cqw 1.3cqw,#0f4a34', tex: ['grain'],
    ph: P(6, 6, 88, 114, { f: G90, b: '0 0 0 .4cqw #f2ecd8' }),
    L: [V(6, 112, 88, 12, sv(88, 12, '<path d="M0 1H82L88 6 82 11H0Z" fill="#1f3c8f"/>' + tx(3, 8.6, 54, "font-family:'Wax Block';font-size:7.4px", '#fff', '{NM}') +
        tx(64, 8, 8, HVF + ';font-weight:800;font-size:4px', '#fff', '{PS}')), { zi: 3 }),
      G(76, 109, 14, 14), MK(5, 1, 18, 6)],
    bk: SBK, sure: 'c', note: 'from memory; no 1994 card seen' });
  // a ragged edge: a closed path round x, y, w, h whose sides jump in and out by up to a (a torn or deckled edge)
  function torn(x, y, w, h, a, st, sd) {
    var r = sd || 7, p = [];
    function n() { r = (r * 16807) % 2147483647; return (r / 2147483647 - .5) * 2 * a; }
    for (var u = 0; u < w; u += st) p.push([x + u, y + n()]);
    for (var v = 0; v < h; v += st) p.push([x + w + n(), y + v]);
    for (u = w; u > 0; u -= st) p.push([x + u, y + h + n()]);
    for (v = h; v > 0; v -= st) p.push([x + n(), y + v]);
    return 'M' + p.map(function (q) { return q[0].toFixed(2) + ' ' + q[1].toFixed(2); }).join('L') + 'Z';
  }
  // a torn green strip down an edge printed with a column of white dots
  function dotStrip(x, y, w, h, sd) {
    var d = ''; for (var v = y + 2.4; v < y + h - 1; v += 4.6) d += '<ellipse cx="' + (x + w / 2) + '" cy="' + v + '" rx="' + (w * .3) + '" ry="1.5" fill="#f2ead6"/>';
    return '<path d="' + torn(x, y, w, h, .5, 1.6, sd) + '" fill="#1f5a3e"/>' + d;
  }
  // 1995 (Barry Bonds): a mottled tan card with torn green strips printed with white dots down both edges, the
  // photograph torn ragged and darkened at its edge, SCORE '95 on a dark band with a green S at the top left, the name
  // in white condensed capitals on a torn navy strip at the foot with the position and the team's script mark at its
  // right
  var B95 = 'radial-gradient(circle at 30% 20%,rgba(255,255,255,.35),transparent 40%),radial-gradient(circle at 70% 80%,rgba(120,90,50,.18),transparent 45%),#dbcaa9';
  def('score', 1995, { bg: B95, tex: ['grain'], ph: P(6.4, 5.6, 87.2, 122, { f: G90 }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<path d="M0 0H100V140H0Z' + torn(7, 6.2, 86, 121, .45, 1.1, 11).slice(1).replace(/^/, 'M') + '" fill="#d8c7a4" fill-rule="evenodd"/>' +
        '<path d="' + torn(7, 6.2, 86, 121, .45, 1.1, 11) + '" fill="none" stroke="#1d1a16" stroke-opacity=".75" stroke-width=".9"/>' +
        dotStrip(.6, 11, 5.4, 118, 3) + dotStrip(94, 12.6, 5.4, 115, 5)), { zi: 2 }),
      V(14.6, 120.6, 82.6, 13.2, sv(82.6, 13.2, '<path d="' + torn(.6, .6, 81.4, 12, .55, 1.2, 9) + '" fill="#2a3c8c"/>' +
        tx(3.4, 10.4, 37, "font-family:'Wax F Bebas','Wax Block',sans-serif;font-size:9.8px", '#f2f0ea', '{NM}') +
        tx(53, 10, 7, "font-family:'Wax F Bebas','Wax Block',sans-serif;font-size:8px", '#f2f0ea', '{PS}')), { zi: 3 }),
      G(74.4, 121.4, 21.4, 11.6, { kind: 'primary', zi: 4 }), MK(8.6, 7, 20, 12.6, { zi: 4 })],
    bk: SBK, sure: 'a', note: 'checked against Barry Bonds of 1995 Score' });
  def('score', range(1996, 1998), { bg: '#f7f6f2', tex: ['gloss'], ph: P(3, 3, 94, 119, { f: G90 }),
    L: [B(3, 122, 94, 15, { bg: 't1' }), T('NM', 6, 122.6, 70, 8, { f: "'Wax Block'", z: 6, c: 'i1', up: 1 }), T('ft', 6, 130.2, 70, 6, { f: HV, w: 700, z: 3.4, c: 'i1', up: 1 }),
      T('PS', 76, 123, 18, 8, { f: HV, w: 800, z: 4.6, c: 'i1', al: 'r' }), MK(76, 4, 18, 6)],
    bk: SBK, sure: 'c', note: 'from memory' });

  // ── Pinnacle ────────────────────────────────────────────────────────────────────────────────────────────────
  var PBK = bk('white', { st: '#1a1a1a', ink: '#f2f2f2', hd: '#c9a24a', hi: '#111', bx: '#2a2a2a' });
  // 1993 (Derek Jeter): black, the team spaced in white capitals across the top, the photograph in a white line on a
  // dark blue mat, the name in white capitals with a rule of dots at the foot, the Pinnacle mark at the lower right
  var PIN93 = { bg: '#121214', tex: ['gloss'], ph: P(5.6, 9.4, 88.8, 113.8, { f: G90, b: '0 0 0 .35cqw #dcdcdc, 0 0 0 .9cqw #1a1d2a' }),
    L: [V(4, 2.4, 92, 6, sv(92, 6, tx(46, 4.8, 84, "font-family:'Wax F Bebas','Wax Cond',sans-serif;font-size:4.6px;letter-spacing:2.2px", '#d8d8d8', '{FT}<tspan style="font-size:3px" dy="-1.2">&#8482;</tspan>', { a: 'middle' }))),
      V(5, 124.4, 90, 10, sv(90, 10, tx(1, 7.4, 36, HVF + ';font-weight:600;font-size:5.6px;letter-spacing:.15px', '#e2e2e2', '{NM}') +
        '<path d="M38 7.2H56" stroke="#e2e2e2" stroke-width=".55" stroke-dasharray=".5 .7"/>')),
      MK(62, 124.6, 33, 8.6)],
    bk: PBK, sure: 'a' };
  def('pinnacle', 1993, PIN93);
  def('pinnacle', 1992, Object.assign({}, PIN93, { sure: 'b', note: "as 1993, the year's look from memory" }));
  // 1994 to 1998 (from memory): the photograph to the edges, the name in gold foil on a black band at the foot with the
  // Pinnacle mark, the team's mark in a gold ring
  def('pinnacle', range(1994, 1998), { bg: '#111', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [B(0, 122, 100, 18, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.88) 35%)' }), B(4, 131, 66, .5, { bg: 'linear-gradient(90deg,#8a6a1e,#f3dc8a,#8a6a1e)' }),
      T('NM', 4, 123, 66, 8, { f: HV, w: 800, z: 5.6, c: '#e8c86a', up: 1 }), T('ft', 4, 132.4, 66, 5, { f: HV, w: 600, z: 3, c: '#fff', up: 1 }),
      B(78, 118, 18, 18, { bg: '#111', rd: 50, sh: '0 0 0 .5cqw #c9a24a' }), G(80, 120, 14, 14), MK(4, 4, 24, 8)],
    bk: PBK, sure: 'c', note: 'from memory' });

  // ── Select ──────────────────────────────────────────────────────────────────────────────────────────────────
  // 1993 (Derek Jeter): the photograph on a blue ground to the edges, a dark green band at the foot printed with fine
  // rules, the Score Select mark at the lower left and the name in gold condensed capitals at the right
  var STR93 = 'repeating-linear-gradient(90deg,#0c3523 0 1.5cqw,#2f7d50 1.5cqw 2.3cqw,#0c3523 2.3cqw 3.4cqw)';
  var SEL93 = { bg: '#0f3a2a', tex: ['gloss'], ph: P(0, 7.6, 100, 113, { f: G90 }),
    L: [B(0, 0, 100, 7.6, { bg: STR93 }), B(0, 120.6, 100, 19.4, { bg: STR93 }), B(0, 120.2, 100, .5, { bg: '#c9a24a' }),
      V(40, 125.4, 55, 8.6, sv(55, 8.6, tx(55, 6.6, 40, "font-family:'Wax Block','Wax Cond',sans-serif;font-weight:600;font-size:5.6px;font-variant:small-caps;letter-spacing:.5px", '#e6c36a', '{nm}', { a: 'end' }))),
      MK(4, 101, 28, 15)],
    bk: bk('white', { st: '#0f3a2a', ink: '#f2f2f2', hd: '#c9a24a', hi: '#111', bx: '#14523a' }), sure: 'a' };
  def('select', 1993, SEL93);
  def('select', [1994, 1995, 1996, 1998], Object.assign({}, SEL93, { sure: 'c', note: "as 1993, the year's look from memory" }));

  // ── Studio ──────────────────────────────────────────────────────────────────────────────────────────────────
  // 1991 (Jeff Bagwell): a maroon border, a black-and-white portrait in a thin dark line, the gold Studio '91 script at
  // the top right, the name in white capitals and the position at the lower right, the team's mark in a seal at the
  // lower left
  def('studio', 1991, { bg: '#c23848', tex: ['grain'], ph: P(5, 4.4, 90, 121.4, { f: 'grayscale(1) sepia(.32) contrast(1.12) brightness(1.03)' }),
    L: [V(30, 127.2, 64, 7, sv(64, 7, tx(64, 5.4, 62, HVF + ';font-weight:700;font-size:4.2px', '#fff', '{NM}, {PS}', { a: 'end' }))),
      B(5.6, 118.6, 9.6, 9.6, { bg: 'radial-gradient(circle at 40% 35%,#f4f4f2,#a8a8a4)', rd: 50, sh: '0 0 0 .35cqw #6a6a66', zi: 3 }), G(6.8, 119.8, 7.2, 7.2, { zi: 4 }), MK(66, 5, 27, 9.4)],
    bk: bk('white', { st: '#f3eee4', ink: '#2a0a10', hd: '#7a1f2c', hi: '#fff', bx: '#fbf8f2' }), sure: 'a' });
  // 1992 (from memory): a black-and-white portrait on a light ground, a small color action picture at the lower right,
  // the Studio '92 script at the top, the name at the foot
  def('studio', 1992, { bg: '#d9d4c8', tex: ['grain'], ph: P(5, 5, 90, 118, { f: 'grayscale(1) contrast(1.1)', b: '0 0 0 .3cqw #333' }),
    L: [I(62, 82, 30, 38, { need2: 1, sil: { bg: '#e4e1da', c: '#2a2a2a' }, sh: '0 0 0 .5cqw #fff', pos: '50% 30%' }), T('NM', 6, 125, 88, 8, { f: HV, w: 700, z: 4.6, c: '#222', up: 1 }), T('ft', 6, 132, 88, 5, { f: HV, w: 600, z: 3, c: '#555', up: 1 }),
      MK(6, 6, 26, 9)],
    bk: bk('white', {}), sure: 'c', note: 'from memory' });
  // 1993 (from memory): a color portrait over the team's jersey, the name in a gold signature across the foot
  def('studio', 1993, { bg: 't1', tex: ['grain'], ph: P(8, 8, 84, 112, { f: G90, b: '0 0 0 .4cqw #c9a24a' }),
    L: [S(8, 118, 84, 16, { c: '#e8c86a', z: 9 }), MK(66, 3, 28, 9)],
    bk: bk('white', {}), sure: 'c', note: 'from memory' });
  // 1994 (from memory): the portrait to the edges, a gold rule and the name at the foot
  def('studio', 1994, { bg: '#2a2a2a', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [B(0, 120, 100, 20, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.8) 40%)' }), B(6, 130, 88, .5, { bg: '#c9a24a' }),
      T('NM', 6, 121, 88, 9, { f: HV, w: 700, z: 5, c: '#fff', up: 1 }), T('ft', 6, 131.4, 88, 5, { f: HV, w: 600, z: 3, c: '#e8c86a', up: 1 }), MK(66, 3, 28, 9)],
    bk: bk('white', {}), sure: 'c', note: 'from memory' });
  // 1995 (from memory): printed sideways like a credit card: the portrait at the left, the card's gold chip, the name
  // embossed along the foot
  def('studio', 1995, { hz: 1, bg: 'linear-gradient(135deg,t1,color-mix(in srgb,t1 55%,#fff))', tex: ['gloss'], ph: P(84, 8, 48, 62, { f: G90, br: '2cqw', b: '0 0 0 .5cqw #fff' }),
    L: [B(10, 36, 16, 12, { bg: 'linear-gradient(135deg,#f3dc8a,#a8842a)', rd: 1.5, sh: 'inset 0 0 0 .3cqw #6a4a10' }),
      T('NM', 10, 74, 120, 9, { f: CP.replace('font-family:', ''), w: 700, z: 6, c: '#f2f2f2', up: 1, sh: 1 }), T('ft', 10, 84, 120, 6, { f: HV, w: 600, z: 3.6, c: '#f2f2f2', up: 1 }),
      MK(8, 6, 34, 12)],
    bk: bk('white', {}), sure: 'c', note: 'from memory: printed sideways like a credit card' });
  // 1996 to 1998 (from memory): a color portrait on a plain light ground with the gold Studio script and the name
  def('studio', range(1996, 1998), { bg: '#ece8de', tex: ['grain'], ph: P(6, 6, 88, 114, { f: G90 }),
    L: [T('NM', 6, 122, 88, 9, { f: HV, w: 700, z: 5.2, c: '#222', up: 1 }), T('ft', 6, 131, 88, 5, { f: HV, w: 600, z: 3, c: '#8a6a1e', up: 1 }), MK(66, 7, 26, 9)],
    bk: bk('white', {}), sure: 'c', note: 'from memory' });

  // ── Leaf (the historical sets) ───────────────────────────────────────────────────────────────────────────────
  // 1948 (Babe Ruth): the black-and-white portrait tinted by hand on a field of one bright color, the name in white
  // capitals on a black band at the foot
  def('leaf', 1948, { bg: '#ecdfbf', tex: ['grain', 'fade'], pal: ['#f2c21a', '#e8402c', '#2a8ad8', '#3aa64a', '#e8732a'],
    ph: P(4.4, 4.4, 91.2, 112, { f: 'url(#wxlf-tint) contrast(1.12)', bg: 'pk' }),
    L: [B(4, 116.2, 92, 18.4, { bg: '#1e1d1c' }),
      T('NM', 4.6, 116.4, 90.8, 18, { f: "'Wax F Bebas','Wax Block',sans-serif", z: 19.5, c: '#ecdfc4', al: 'c', up: 1, ls: '.09em', zi: 3 })],
    bk: bk('early', { st: '#c9bb98', ink: '#2a2a2a', hd: '#2a2a2a' }), sure: 'a' });
  // 1960 (from memory): a black-and-white portrait to a white border, the name and team in black under it
  def('leaf', 1960, { bg: '#f4f1e8', tex: ['grain'], ph: P(6, 6, 88, 112, { f: 'grayscale(1) contrast(1.08)' }),
    L: [T('NM', 6, 120, 88, 8, { f: HV, w: 700, z: 5.4, c: '#1d1d1d', al: 'c', up: 1 }), T('FT', 6, 128, 88, 6, { f: HV, w: 600, z: 3.6, c: '#1d1d1d', al: 'c', up: 1 })],
    bk: bk('early', {}), sure: 'c', note: 'from memory' });
  // 1990 (Frank Thomas): a silver-gray card with diagonal rules at its lower left, the photograph in a thin line, the
  // Leaf script in a white corner at the top right, the team's mark at the lower left, the name in black capitals at
  // the foot
  def('leaf', 1990, { bg: 'linear-gradient(180deg,#f7f7f5,#e8e8e6)', tex: ['gloss'], ph: P(5, 5, 90, 118, { f: G90, b: '0 0 0 .35cqw #9a9a9a' }),
    L: [V(0, 96, 34, 44, sv(34, 44, [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<path d="M0 ' + (6 + i * 5) + 'L' + (16 + i * 3) + ' ' + (44) + '" stroke="#b9bcc0" stroke-width="1.1"/>'; }).join('')), { zi: 0 }),
      MK(75, 4, 20, 10),
      G(3, 103, 20, 18, { kind: 'primary', zi: 3 }),
      V(24, 123.6, 60, 7, sv(60, 7, tx(30, 5.4, 58, HVF + ';font-weight:700;font-size:4.2px', '#1a1a1a', '{NM}<tspan style="font-size:3.2px"> {PS}</tspan>', { a: 'middle' })))],
    bk: bk('white', { st: '#e9e9e7' }), sure: 'a' });
  // 1991 to 1998 (from memory): the photograph in a silver frame (1991, 1992) or to the edges (1993 on) with the name in
  // a band at the foot and the Leaf script
  var LF91 = { bg: 'linear-gradient(135deg,#9aa0a8,#e8eaee 45%,#8a9098 75%,#d6d9de)', tex: ['gloss'], ph: P(5, 5, 90, 116, { f: G90, b: '0 0 0 .4cqw #222' }),
    L: [B(5, 121, 90, 14, { bg: '#1a1a1a' }), T('NM', 8, 121.6, 64, 8, { f: HV, w: 700, z: 5, c: '#fff', up: 1 }), T('ft', 8, 129, 64, 5, { f: HV, w: 600, z: 3, c: '#c9ced6', up: 1 }),
      G(78, 120, 14, 14), MK(74, 7, 20, 10)],
    bk: bk('white', {}), sure: 'c', note: 'from memory' };
  def('leaf', [1991, 1992], LF91);
  def('leaf', range(1993, 1998), { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [V(0, 112, 100, 28, sv(100, 28, '<path d="M0 10 100 0V28H0Z" fill="{t1}" opacity=".9"/><path d="M0 10 100 0" stroke="#e8c86a" stroke-width=".8"/>' +
        tx(4, 20, 70, HVF + ';font-weight:800;font-size:6.4px', '#e8c86a', '{NM}') + tx(4, 25.6, 70, HVF + ';font-weight:600;font-size:3.4px', '{i1}', '{FT}'))),
      G(80, 118, 16, 16), MK(4, 4, 20, 10)],
    bk: bk('white', {}), sure: 'c', note: 'from memory' });

  // ── Sportflics: a lenticular card that shows two or three pictures as it tilts, drawn as one still frame ─────────
  // 1986 (Barry Bonds): a blue border, the picture with the lens's fine vertical ribs over it; 1989 (Gary Sheffield): a
  // green border, the name in red capitals on a gray band at the picture's foot, the team under it. The other years'
  // border colors from memory.
  var SFC = { 1986: '#5ab8e0', 1987: '#d8232a', 1988: '#e8e8e8', 1989: '#6f9a68', 1990: '#1c3f9a' };
  Object.keys(SFC).forEach(function (y) {
    def('sportflics', +y, { bg: SFC[y], tex: ['gloss'], ph: P(6, 5, 88, 130, { f: 'saturate(.95) contrast(.95) brightness(1.02) blur(.15px)', b: y === '1986' ? '0 0 0 .5cqw #f4f6f6' : '' }),
      L: [B(0, 0, 100, 140, { bg: 'transparent', sh: y === '1986' ? 'inset 0 0 0 1.8cqw #f4f6f6' : 'none', zi: 1 }), B(6, 5, 88, 130, { bg: 'repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0 .35cqw,rgba(0,0,0,.08) .35cqw .7cqw)', zi: 3 }),
        B(6, 118, 88, 17, { bg: 'rgba(120,120,120,.7)', zi: 3 }),
        T('NM', 7, 118, 86, 9.4, { f: "'Wax Block','Wax Cond',sans-serif", w: 700, z: 6.8, c: '#e02a2a', al: 'c', up: 1, zi: 4 }), T('FT', 7, 127.4, 86, 7, { f: HV, w: 800, z: 4.6, c: '#eeeeee', al: 'c', up: 1, zi: 4 })],
      bk: bk('white', {}), sure: (y === '1986' || y === '1989') ? 'b' : 'c', note: 'a lenticular card drawn as one still frame' });
  });

  // ── Pacific Crown Collection ───────────────────────────────────────────────────────────────────────────────────
  // 1993 to 1998 (from memory): the photograph to the edges, the name in gold foil on a curved band at the foot with the
  // Pacific crown mark, the team in English capitals (the backs are in English and Spanish)
  var PAC = { 1993: '#1c3f9a', 1994: '#7a1f2a', 1995: '#0e0e0e', 1996: '#1f5a3a', 1997: '#3a2a7a', 1998: '#0e0e0e' };
  Object.keys(PAC).forEach(function (y) {
    def('pacific', +y, { bg: '#111', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
      L: [V(0, 112, 100, 28, sv(100, 28, '<path d="M0 6Q50 -2 100 6V28H0Z" fill="' + PAC[y] + '" opacity=".92"/><path d="M0 6Q50 -2 100 6" stroke="#e8c86a" stroke-width="1" fill="none"/>' +
          tx(50, 17, 88, HVF + ';font-weight:800;font-size:6.6px', '#e8c86a', '{NM}', { a: 'middle' }) + tx(50, 24, 80, HVF + ';font-weight:600;font-size:3.6px', '#fff', '{FT}', { a: 'middle' }))),
        MK(72, 3, 24, 12)],
      bk: bk('white', { note: 'English and Spanish' }), sure: 'c', note: 'from memory' });
  });

})(typeof window !== 'undefined' ? window : globalThis);
