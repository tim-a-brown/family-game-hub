'use strict';
// The Panini America brands (Panini's permission, 2026-11-29: Donruss, Score, Pinnacle, Select, Studio, Diamond Kings,
// Pacific, Sportflics and historical Leaf, the whole card as published): the flagship base set of each year, drawn as
// close to the real card as it can be. designs.js has the format; WaxDesigns.kit has the parts. How sure each year is,
// and the real card it was checked against, is in games/waxpack/designs-notes.txt.
(function (root) {
  var W = root.WaxDesigns, K = W && W.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, MK = K.K, bk = K.bk, range = K.range;
  // the faces: Helvetica bold (the phone's own), a condensed bold, Oswald, a script, a book serif
  var HV = "'Helvetica Neue',Helvetica,Arial,sans-serif", HVF = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif",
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

  // ── Donruss ─────────────────────────────────────────────────────────────────────────────────────────────────
  // 1981 (Rickey Henderson): a cream card, the photograph in a colored frame with a black and a white line inside it,
  // the team's name in outlined italic capitals at its lower right, the name in bold capitals under it with the
  // position in lighter capitals, the d '81 mark at the top left
  def('donruss', 1981, { bg: '#f3eedf', tex: ['grain'], pal: ['#e3343c', '#2b56b2', '#e5862c', '#2c8a4b', '#7d3a98', '#8b5a2b'],
    ph: P(7.4, 7.2, 85.2, 103.6, { f: G80, b: '0 0 0 .5cqw #fbfaf4, 0 0 0 .85cqw #151515' }),
    L: [B(3, 3, 94, 112, { bg: 'pk', zi: 0 }),
      V(58, 97, 34, 14, sv(34, 14, tx(33, 12, 32, "font-family:'Wax Heavy',sans-serif;font-style:italic;font-size:12px", '{t2}', '{TM}', { a: 'end', st: '#111', sw: .9 })), { zi: 3 }),
      V(3.5, 117, 93, 11, sv(93, 11, tx(0, 8.4, 92, HVF + ';font-weight:800;font-size:7.4px', '#151515', '{NM}<tspan style="font-weight:500;font-size:5.4px"> {PF}</tspan>'))),
      MK(4.4, 4.2, 15, 7)],
    bk: DBK, sure: 'a' });
  // 1982 (Cal Ripken): cream, the photograph with rounded corners in a thin colored line, a yellow bat along the foot
  // with the name in the team's color, a baseball at its knob with the team's name in script, the d and '82 tiles at
  // the top right
  var BALL = function (cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fbfaf2" stroke="#222" stroke-width=".5"/>' +
    '<path d="M' + (cx - r * .62) + ' ' + (cy - r * .78) + 'Q' + (cx - r * .25) + ' ' + cy + ' ' + (cx - r * .62) + ' ' + (cy + r * .78) + 'M' + (cx + r * .62) + ' ' + (cy - r * .78) + 'Q' + (cx + r * .25) + ' ' + cy + ' ' + (cx + r * .62) + ' ' + (cy + r * .78) + '" fill="none" stroke="#c8202e" stroke-width=".55" stroke-dasharray=".9 .5"/>'; };
  def('donruss', 1982, { bg: '#f4efe0', tex: ['grain'], pal: ['#5a6fae', '#c8202e', '#2c8a4b', '#e08a2c', '#6a3d8e'], pal2: ['#2f8a3a', '#c8202e', '#1f4e9a'],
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
  def('donruss', 1983, { bg: '#f4efe0', tex: ['grain'], pal: ['#c8202e', '#2a56b2', '#2c8a4b', '#e08a2c', '#6a3d8e', '#111'],
    ph: P(5.5, 4, 89, 112, { f: G80, s: 'rd', b: '0 0 0 .55cqw pk' }),
    L: [V(2, 109, 96, 28, sv(96, 28, '<path d="M6 14H80V24H6Q2 24 2 19Q2 14 6 14Z" fill="#f2e14a" stroke="#151515" stroke-width=".55"/>' +
        '<circle cx="9" cy="19" r="3.4" fill="#f2e14a" stroke="#c8202e" stroke-width=".5"/>' + tx(9, 20.4, 5.6, HVF + ';font-weight:700;font-size:3.4px', '#c8202e', '{PS}', { a: 'middle' }) +
        tx(15, 22.2, 56, "font-family:'Wax Cond',sans-serif;font-weight:600;font-size:8.6px", '#c8202e', '{NM}') +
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
      V(5, 121, 90, 12, sv(90, 12, tx(3, 9, 84, PAG + ';font-weight:700;font-size:7.6px', '#f3d23a', '{NM}<tspan style="' + HVF + ';font-size:5.2px;font-weight:700"> {PS}</tspan>'))),
      G(72, 98, 20, 20), MK(5, 5, 17, 8)],
    bk: DBK, sure: 'a' });
  // 1986 (Jose Canseco): blue with black pinstripes, the photograph cut on a slant at its foot, a red band rising across
  // it with the name in white italic capitals, the team's mark at its lower left, Donruss '86 on a red tab at the top
  var PIN86 = 'repeating-linear-gradient(180deg,#2448b0 0 .62cqw,#0c1638 .62cqw 1.05cqw)';
  def('donruss', 1986, { bg: PIN86, tex: ['grain'], ph: P(6, 5, 88, 125, { f: G80, cp: 'polygon(0 4%,100% 0,100% 86%,0 95%)' }),
    L: [V(3, 102, 94, 30, sv(94, 30, '<path d="M2 20 92 7V16L2 29Z" fill="#7fc7e8"/><path d="M2 21.2 92 8.4V14.8L2 27.8Z" fill="#d8232a"/>' +
        tx(7, 25.2, 68, HVF + ';font-weight:800;font-style:italic;font-size:6.4px', '#fff', '{NM}<tspan style="font-size:4.6px;font-weight:500"> {PS}</tspan>', { tr: 'rotate(-8.1 7 24)' })), { zi: 3 }),
      G(8, 85, 18, 16), V(4, 3.4, 30, 7, sv(30, 7, '<path d="M0 3 30 0V5L0 7Z" fill="#d8232a"/>')), MK(5, 3, 26, 6.6, { rot: -5.5 })],
    bk: DBK, sure: 'a' });
  // 1987 (Greg Maddux): black with a pattern of gold dots and rules, yellow tabs on both edges, the photograph in a
  // white frame with rounded corners, the name in yellow capitals on a red band in the frame's foot, the team's mark at
  // its lower right, DONRUSS and 87 at the top left
  var DOT87 = 'radial-gradient(circle,#a88a2a 26%,transparent 30%) .2cqw .2cqw/1.8cqw 1.8cqw,repeating-linear-gradient(180deg,transparent 0 3.2cqw,rgba(168,138,42,.55) 3.2cqw 3.5cqw),#0d0d0d';
  def('donruss', 1987, { bg: DOT87, tex: ['grain'], ph: P(7.4, 5.4, 85.2, 113, { f: G80, br: '4.5cqw', b: '0 0 0 .9cqw #f4f3ee' }),
    L: [B(0, 24, 3.2, 38, { bg: '#f2d23a' }), B(96.8, 24, 3.2, 38, { bg: '#f2d23a' }),
      B(7.4, 116, 85.2, 11, { bg: '#d8232a', rd: '0 0 4.5cqw 4.5cqw', sh: '0 .9cqw 0 #f4f3ee, .9cqw .9cqw 0 #f4f3ee, -.9cqw .9cqw 0 #f4f3ee' }),
      T('NM', 10, 116.4, 70, 10, { f: HV, w: 800, z: 5.6, c: '#f6d84a', up: 1 }), T('PS', 74, 116.4, 16, 10, { f: HV, w: 700, z: 4, c: '#f6d84a' }),
      G(72, 94, 18, 18), MK(8, 6.4, 22, 9.6)],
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
      B(70, 96, 21, 20, { bg: 't1', rd: 1, sh: '0 0 0 .35cqw #f4f4f4' }), G(71.5, 97, 18, 18), MK(7.4, 8, 22, 9)],
    bk: DBK, sure: 'a' });
  // 1989 (Ken Griffey Jr.): bands of color across the top and foot (one of the set's fades), black edges down both sides
  // shading into the color, the name in white at the top, the DONRUSS 89 mark at the photograph's lower left
  var F89 = [['#7a4ab8', '#8f63d0'], ['#e5352c', '#f06a3a'], ['#2c8a3c', '#4fb25a'], ['#1f63c8', '#3f8ce6'], ['#e58a1c', '#f4b13a'], ['#c33a8a', '#e06cb0']];
  def('donruss', 1989, { bg: 'linear-gradient(90deg,#0b0b0b 0 2.5%,pk 2.5% 3.4%,#0b0b0b 3.4% 96.6%,pk 96.6% 97.5%,#0b0b0b 97.5%)', tex: ['grain'],
    pal: F89.map(function (p) { return p[0]; }), pal2: F89.map(function (p) { return p[1]; }),
    ph: P(4, 9.6, 92, 118.4, { f: G80 }),
    L: [B(0, 0, 100, 9.6, { bg: 'linear-gradient(90deg,pk,pk2)' }), B(0, 128, 100, 12, { bg: 'linear-gradient(90deg,pk,pk2)' }),
      V(4, 0, 92, 9.6, sv(92, 9.6, tx(1, 7.4, 88, "font-family:'Wax Cond',sans-serif;font-weight:600;font-size:7.6px", '#fff', '{nm}<tspan style="font-size:5.2px"> {PS}</tspan>'))),
      G(74, 108, 20, 18), MK(6, 117, 19, 8.6)],
    bk: DBK, sure: 'a' });
  // 1990 (Sammy Sosa): red with black splatter, the photograph in a thin black line, the name in a white script across
  // the top with the position and team at the right over a black rule, DONRUSS 90 at the top left
  var SPL = 'radial-gradient(circle at 20% 30%,#111 .4cqw,transparent .6cqw) 0 0/7cqw 9cqw,radial-gradient(circle at 70% 60%,#111 .25cqw,transparent .45cqw) 0 0/5cqw 6cqw,radial-gradient(circle at 40% 80%,#111 .55cqw,transparent .75cqw) 0 0/11cqw 13cqw,#e3352c';
  def('donruss', 1990, { bg: SPL, tex: ['grain'], ph: P(5, 18.5, 90, 115.5, { f: G90, b: '0 0 0 .5cqw #121212' }),
    L: [B(5, 14.8, 90, .8, { bg: '#121212' }),
      V(4, 2, 70, 15, sv(70, 15, tx(3, 12.4, 64, SCR + ';font-size:13px', '#fff', '{nm}', { st: '#121212', sw: .6, tr: 'rotate(-5 3 12)' }))),
      T('PS', 70, 6.4, 25, 4.6, { f: HV, w: 700, z: 3.6, c: '#fff', al: 'r' }), T('TM', 60, 10.4, 35, 4.6, { f: HV, w: 700, z: 3.6, c: '#fff', al: 'r', up: 1 }),
      G(7, 117, 15, 14), MK(3.6, 1.6, 21, 6.4)],
    bk: DBK, sure: 'a' });
  // 1991 (from memory): a dark blue card, streaks of red, yellow and green across the top and foot corners, the
  // photograph in a thin yellow line, the name in white capitals at the foot, the team's mark at the lower right
  def('donruss', 1991, { bg: '#16307a', tex: ['grain'], ph: P(6, 9, 88, 112, { f: G90, b: '0 0 0 .5cqw #f2d23a' }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<path d="M0 0H34L0 18Z" fill="#d8232a"/><path d="M0 18 34 0H44L0 24Z" fill="#f2d23a"/><path d="M0 24 44 0H50L0 28Z" fill="#2c9a4a"/>' +
        '<path d="M100 140H66L100 122Z" fill="#d8232a"/><path d="M100 122 66 140H56L100 116Z" fill="#f2d23a"/><path d="M100 116 56 140H50L100 112Z" fill="#2c9a4a"/>'), { zi: 0 }),
      T('NM', 6, 123, 72, 7, { f: HV, w: 800, z: 5.2, c: '#fff', up: 1 }), T('PF', 6, 130, 60, 5.6, { f: HV, w: 600, z: 3.6, c: '#f2d23a', up: 1 }),
      G(76, 120, 18, 16), MK(4, 1.2, 22, 7.2)],
    bk: DBK2, sure: 'c', note: 'from memory: series 1 blue (series 2 was green)' });
  // 1992 (from memory): white, the photograph in a thin line with a blue and red rule at its foot, the name in a white
  // plate at the lower left, the team's mark in a box at the lower right, the Donruss '92 tile at the top left
  def('donruss', 1992, { bg: '#f7f6f2', tex: ['grain'], ph: P(5, 5, 90, 116, { f: G90, b: '0 0 0 .35cqw #2a2a2a' }),
    L: [B(5, 121, 90, 1.4, { bg: '#1c3f9a' }), B(5, 122.4, 90, 1.2, { bg: '#d8232a' }),
      T('NM', 5, 125, 70, 7.6, { f: HV, w: 800, z: 5.4, c: '#1c3f9a', up: 1 }), T('PF', 5, 132, 60, 5.4, { f: HV, w: 600, z: 3.6, c: '#d8232a', up: 1 }),
      B(78, 108, 17, 17, { bg: '#fff', sh: '0 0 0 .4cqw #1c3f9a' }), G(79.5, 109.5, 14, 14), MK(6, 6, 16, 9)],
    bk: DBK2, sure: 'c', note: 'from memory' });
  // 1993 (Mike Piazza): white, the photograph in a thin black line, the team's mark on a red diamond at its lower left,
  // the name in white italic small capitals on a blue band with the position at its right, the Donruss tile at the top
  // left
  def('donruss', 1993, { bg: '#f8f6ee', tex: ['grain'], ph: P(3.4, 3, 93.2, 131, { f: G90, b: '0 0 0 .3cqw #1a1a1a' }),
    L: [V(22, 116, 74.6, 9, sv(74.6, 9, '<path d="M0 0H74.6V9H6Z" fill="#1f3c8f"/><path d="M0 0H74.6V1.2H1.2Z" fill="#8fb0e8"/>' +
        tx(10, 6.6, 50, HVF + ';font-weight:800;font-style:italic;font-size:5.4px', '#fff', '{NM}') + tx(70, 6.6, 8, HVF + ';font-weight:700;font-size:4.2px', '#fff', '{PS}', { a: 'end' }))),
      B(6, 108, 20, 20, { bg: '#d8232a', rot: 45, sh: '0 0 0 .5cqw #fff, 0 0 0 .8cqw #1a1a1a' }), G(9, 111, 14, 14), B(5, 5, 9, 9.6, { bg: '#fff' }), MK(5, 5, 9, 9.6)],
    bk: DBK2, sure: 'a' });
  // 1994 (from memory): the photograph to the edges, the name in gold foil on a black strip at the foot with the team's
  // mark, the gold Donruss mark at the top left
  def('donruss', 1994, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [B(0, 124, 100, 16, { bg: 'linear-gradient(180deg,rgba(10,10,10,.82),#0a0a0a)' }), B(0, 124, 100, .7, { bg: 'linear-gradient(90deg,#8a6a1e,#f3dc8a,#8a6a1e)' }),
      T('NM', 4, 126, 72, 8, { f: HV, w: 800, z: 5.6, c: '#e8c86a', up: 1 }), T('PF', 4, 133, 60, 5, { f: HV, w: 600, z: 3.2, c: '#fff', up: 1 }),
      G(80, 122, 16, 16), MK(4, 4, 18, 8)],
    bk: DBK2, sure: 'c', note: 'from memory' });
  // 1995 (from memory): the photograph to the edges, a band in the team's color across the foot with the name in gold
  // foil and the position in a gold ring
  def('donruss', 1995, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [V(0, 116, 100, 24, sv(100, 24, '<path d="M0 6Q50 0 100 4V24H0Z" fill="{t1}"/><path d="M0 6Q50 0 100 4" stroke="#e8c86a" stroke-width=".8" fill="none"/>' +
        '<circle cx="90" cy="14" r="5" fill="none" stroke="#e8c86a" stroke-width=".6"/>' + tx(90, 15.6, 8, HVF + ';font-weight:800;font-size:4.4px', '#e8c86a', '{PS}', { a: 'middle' }) +
        tx(4, 16, 78, HVF + ';font-weight:800;font-size:7px', '#e8c86a', '{NM}'))), MK(76, 3, 20, 8)],
    bk: DBK2, sure: 'c', note: 'from memory' });
  // 1996 (from memory): the photograph to the edges, a dark band at the foot with the name in silver foil, the team's
  // mark beside it
  def('donruss', 1996, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [B(0, 122, 100, 18, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.85) 30%)' }), B(22, 129, 74, .5, { bg: '#c9ced6' }),
      T('NM', 22, 121, 74, 8, { f: HV, w: 800, z: 5.6, c: '#e6e9ee', up: 1 }), T('ft', 22, 130.6, 74, 5, { f: HV, w: 600, z: 3.2, c: '#c9ced6', up: 1 }),
      G(4, 118, 16, 16), MK(4, 4, 18, 8)],
    bk: DBK2, sure: 'c', note: 'from memory' });
  // 1997 (from memory): the photograph to the edges, a sweep in the team's color at the lower left with the name in
  // gold foil
  def('donruss', 1997, { bg: '#151515', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G90 }),
    L: [V(0, 104, 100, 36, sv(100, 36, '<path d="M0 14Q40 18 100 0V36H0Z" fill="{t1}" opacity=".92"/><path d="M0 14Q40 18 100 0" stroke="#e8c86a" stroke-width=".9" fill="none"/>' +
        tx(4, 27, 70, HVF + ';font-weight:800;font-size:7px', '#e8c86a', '{NM}') + tx(4, 33, 70, HVF + ';font-weight:600;font-size:3.6px', '{i1}', '{FT} • {PS}'))),
      G(80, 112, 16, 16), MK(4, 4, 18, 8)],
    bk: DBK2, sure: 'c', note: 'from memory' });
  // 1998 (from memory): a white card, the photograph in a thin line, the name on a band in the team's color at the foot
  def('donruss', 1998, { bg: '#f7f6f2', tex: ['grain'], ph: P(4, 4, 92, 118, { f: G90, b: '0 0 0 .3cqw #222' }),
    L: [B(4, 122, 92, 14, { bg: 't1' }), T('NM', 7, 122.6, 70, 8, { f: HV, w: 800, z: 5.6, c: 'i1', up: 1 }), T('ft', 7, 130, 70, 5, { f: HV, w: 600, z: 3.2, c: 'i1', up: 1 }),
      G(78, 120, 16, 16), MK(6, 6, 18, 8)],
    bk: DBK2, sure: 'c', note: 'from memory' });
  // 2001 to 2005 (from memory): the photograph with a silver frame, the name on a plate at the foot
  def('donruss', range(2001, 2005), { bg: 'linear-gradient(135deg,#bfc4cc,#eef0f3 40%,#a9aeb6 70%,#dfe2e6)', tex: ['gloss'], ph: P(5, 5, 90, 114, { f: G00, b: '0 0 0 .4cqw #2a2a2a' }),
    L: [B(5, 120, 90, 15, { bg: 'linear-gradient(180deg,#2b2f36,#121418)' }), T('NM', 8, 121, 70, 8, { f: HV, w: 800, z: 5.6, c: '#fff', up: 1 }),
      T('ft', 8, 128.6, 70, 5.4, { f: HV, w: 600, z: 3.4, c: '#c9ced6', up: 1 }), G(78, 118, 15, 15), MK(6, 6, 18, 8)],
    bk: DBK2, sure: 'c', note: 'from memory' });
  // 2014 (Bryce Harper): white, the photograph in a black frame, panels in the team's color with a geometric print at
  // both edges, the city in the team's color in script at the lower left, the name in black capitals at the lower right
  var GEO = 'repeating-linear-gradient(45deg,rgba(0,0,0,.28) 0 .6cqw,transparent .6cqw 1.6cqw),repeating-linear-gradient(-45deg,rgba(0,0,0,.28) 0 .6cqw,transparent .6cqw 1.6cqw),t1';
  def('donruss', 2014, { bg: '#fbfbfb', ph: P(8, 4, 84, 114, { f: G00, b: '0 0 0 .8cqw #141414' }),
    L: [B(0, 24, 7, 50, { bg: GEO }), B(93, 24, 7, 50, { bg: GEO }), B(2, 18, 4, 4, { bg: '#141414' }), B(94, 18, 4, 4, { bg: '#141414' }),
      V(2, 112, 50, 22, sv(50, 22, tx(1, 17, 48, SCR + ';font-size:14px', '{t1}', '{ct}', { tr: 'rotate(-6 1 15)' }))),
      T('NM', 46, 124, 50, 8, { f: HV, w: 800, z: 4.6, c: '#141414', al: 'r' }), B(4, 3, 12, 12, { bg: '#141414' }), MK(4, 3, 12, 12)],
    bk: DBK2, sure: 'a' });
  // 2015 (Madison Bumgarner): white, bands of the team's color with a dotted print at the head and foot and stripes down
  // both edges, the name in white capitals on a rounded band in the team's color, the team's full name under it
  def('donruss', 2015, { bg: '#fbfbfb', ph: P(6, 5, 88, 110, { f: G00, b: '0 0 0 .7cqw #fbfbfb, 0 0 0 1cqw #141414' }),
    L: [B(30, 0, 40, 3.6, { bg: 'radial-gradient(circle,rgba(0,0,0,.35) 30%,transparent 36%) 0 0/1.6cqw 1.6cqw,t1' }), B(30, 136.4, 40, 3.6, { bg: 'radial-gradient(circle,rgba(0,0,0,.35) 30%,transparent 36%) 0 0/1.6cqw 1.6cqw,t1' }),
      B(0, 36, 4, 40, { bg: 'repeating-linear-gradient(180deg,t1 0 1.6cqw,transparent 1.6cqw 3.2cqw)' }), B(96, 36, 4, 40, { bg: 'repeating-linear-gradient(180deg,t1 0 1.6cqw,transparent 1.6cqw 3.2cqw)' }),
      B(5, 113, 90, 10, { bg: 't1', rd: '3cqw', sh: '0 0 0 .5cqw #fbfbfb, 0 0 0 .8cqw #141414' }),
      T('NM', 6, 113, 88, 10, { f: HV, w: 800, z: 5.6, c: 'i1', al: 'c', up: 1 }), T('ft', 6, 124, 88, 6, { f: HV, w: 700, z: 3.4, c: '#141414', al: 'c', up: 1 }),
      B(82, 3, 13, 13, { bg: '#141414' }), MK(82, 3, 13, 13)],
    bk: DBK2, sure: 'a' });
  // 2016 (Michael Conforto): white, the photograph in a white line, a band of the team's color fading to dots at the
  // foot with the name in white capitals and the position and city under it, the d tile at its left
  def('donruss', 2016, { bg: '#fbfbfb', ph: P(4, 4, 92, 108, { f: G00, b: 'inset 0 0 0 .5cqw #fff' }),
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
      B(4, 125, 70, 10, { bg: '#fbfbfb' }), T('NM', 6, 125, 50, 10, { f: HV, w: 800, z: 4.2, c: '#141414', up: 1 }), T('ct', 56, 125, 16, 10, { f: HV, w: 800, z: 4.2, c: 't1', up: 1 }),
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
      T('NM', 10, 124, 60, 8, { f: HV, w: 800, z: 4.8, c: '#fff', it: 1, up: 1 }), T('ct', 60, 124, 18, 8, { f: HV, w: 800, z: 3.6, c: '#fff', up: 1 }),
      B(82, 122, 10, 11, { bg: '#fff' }), MK(82, 122, 10, 11)],
    bk: DBK2, sure: 'b', note: 'drawn from a Holo Blue parallel; the base card has the same layout' });
  // 2022 (Oneil Cruz, a Holo Blue parallel): a card of the team's color with black blocks breaking in from the edges,
  // the photograph in a black frame, the name in white capitals on a black plate at its foot, the d tile at the top right
  def('donruss', range(2022, 2025), { bg: 't1', ph: P(7, 10, 86, 112, { f: G00, b: '0 0 0 .8cqw #141414' }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<rect x="30" y="0" width="12" height="5" fill="#141414"/><rect x="48" y="2" width="16" height="7" fill="#141414"/><rect x="0" y="28" width="12" height="6" fill="#141414"/>' +
        '<rect x="12" y="40" width="10" height="10" fill="#fff" stroke="#141414" stroke-width="1"/><rect x="84" y="48" width="16" height="5" fill="#141414"/><rect x="86" y="58" width="12" height="11" fill="#fff" stroke="#141414" stroke-width="1"/>'), { zi: 3 }),
      B(10, 112, 70, 11, { bg: '#141414', sh: 'inset 0 0 0 .5cqw #fff, 0 0 0 .5cqw #141414' }),
      T('NM', 13, 112.6, 62, 6.4, { f: HV, w: 800, z: 4.4, c: '#fff', up: 1 }), T('CT', 13, 118, 62, 4.6, { f: HV, w: 600, z: 2.6, c: '#ddd', up: 1 }),
      B(82, 8, 12, 12, { bg: '#fff', rd: 1 }), MK(82, 8, 12, 12)],
    bk: DBK2, sure: 'b', note: '2022 drawn from a Holo Blue parallel; 2023 to 2025 from memory' });

  // ── Diamond Kings: Dick Perez's painted portraits, the first cards of each year's Donruss set ─────────────────────
  // 1987 (Roger Clemens): black with gold zigzag bands and yellow tabs at the edges, a white panel with the painting
  // over bands of color, a small painted figure in action at the lower left, the DIAMOND KINGS banner over a ribbon at
  // the top, the name on a yellow plate at the foot. Each year a frame of its own colors.
  var DKC = { 1982: ['#1c3f9a', '#c8202e', '#f2d23a'], 1983: ['#1f7a3a', '#f2d23a', '#c8202e'], 1984: ['#c8202e', '#1c3f9a', '#f2d23a'], 1985: ['#121212', '#c8202e', '#f2d23a'],
    1986: ['#1c3f9a', '#f2d23a', '#c8202e'], 1987: ['#0e0e0e', '#f2d23a', '#d8232a'], 1988: ['#0e0e0e', '#1a6fc4', '#d8232a'], 1989: ['#5a3a9a', '#f2d23a', '#2c8a3c'],
    1990: ['#c8202e', '#f2d23a', '#1c3f9a'], 1991: ['#16307a', '#f2d23a', '#d8232a'], 1992: ['#0e0e0e', '#c9a24a', '#2c8a3c'], 1993: ['#0e0e0e', '#c9a24a', '#7a1f2a'],
    1994: ['#0e0e0e', '#c9a24a', '#1c3f9a'], 1995: ['#2a1d10', '#c9a24a', '#7a1f2a'], 1996: ['#0e0e0e', '#c9a24a', '#1f5a3a'], 1997: ['#0e0e0e', '#c9a24a', '#5a2a7a'], 1998: ['#0e0e0e', '#c9a24a', '#1c3f9a'] };
  Object.keys(DKC).forEach(function (y) {
    var c = DKC[y], ar = 'repeating-linear-gradient(180deg,transparent 0 1.2cqw,' + c[1] + ' 1.2cqw 1.6cqw)';
    def('dk', +y, { bg: 'linear-gradient(90deg,' + c[1] + ' 0 1.2%,' + c[0] + ' 1.2% 98.8%,' + c[1] + ' 98.8%)', tex: ['grain'],
      ph: P(9, 22, 82, 100, { f: 'saturate(1.25) contrast(.92) brightness(1.08) sepia(.12)', bg: '#fbfaf2' }),
      L: [B(5, 5, 90, 128, { bg: 'linear-gradient(180deg,#fbfaf2 0 34%,' + c[2] + ' 34% 36%,#fbfaf2 36% 42%,' + c[2] + ' 42% 44%,#fbfaf2 44% 52%,' + c[2] + ' 52% 54%,#fbfaf2 54%)', zi: 0, sh: '0 0 0 .5cqw #111' }),
        B(0, 30, 2.6, 80, { bg: ar }), B(97.4, 30, 2.6, 80, { bg: ar }),
        I(9, 78, 22, 44, { need2: 1, f: 'saturate(1.2) contrast(.9) brightness(1.08)', pos: '50% 40%' }),
        V(6, 6, 88, 22, sv(88, 22, '<path d="M2 14 14 9 10 20 22 15Q44 6 66 15L78 20 74 9 86 14 76 4Q44 -2 12 4Z" fill="' + (c[1] === '#c9a24a' ? '#c9a24a' : '#e8b23a') + '" stroke="#5a3a10" stroke-width=".5"/>' +
          '<defs><path id="dk' + y + '" d="M14 13Q44 2 74 13"/></defs><text style="' + TNR + ';font-weight:700;font-size:7px;letter-spacing:.2px" fill="#2a1d10"><textPath href="#dk' + y + '" startOffset="50%" text-anchor="middle" data-fit="64">DIAMOND KINGS</textPath></text>'), { zi: 3 }),
        B(32, 4, 36, 5, { bg: '#2c8a3c', rd: 3, sh: '0 0 0 .3cqw #f2d23a' }), MK(32, 4, 36, 5),
        V(22, 124, 56, 10, sv(56, 10, '<rect x=".5" y=".5" width="55" height="9" rx="4.5" fill="' + (c[1] === '#c9a24a' ? '#e6c87a' : '#f2d23a') + '" stroke="#3a2a10" stroke-width=".5"/>' +
          tx(28, 7, 50, TNR + ';font-weight:700;font-size:5.4px', '#1a1a1a', '{NM}', { a: 'middle' })), { zi: 3 })],
      bk: bk('white', { st: '#f3eedc', ink: '#1d2f6e', hd: '#1d2f6e', pn: 'fact' }), sure: +y === 1987 ? 'a' : 'c', note: +y === 1987 ? 'Diamond Kings' : 'Diamond Kings: 1987 frame, this year\'s colors from memory' });
  });

  // ── Score ───────────────────────────────────────────────────────────────────────────────────────────────────
  var SBK = bk('white', { st: '#f6f4ee', ink: '#151515', hd: '#1c2f78', hi: '#fff', bx: '#ffffff', note: 'a color photograph on the back' });
  // 1988 (Nolan Ryan): a border in one of the set's six colors, the photograph in a thin white line, three stars at the
  // lower left, the name in white condensed capitals with the position under it, the Score mark at the lower right
  def('score', 1988, { bg: 'pk', tex: ['grain'], pal: ['#f07a1a', '#2a56c2', '#d8232a', '#2c9a4a', '#7d3aa8', '#f2c51a'],
    ph: P(5.5, 4.4, 89, 115, { f: G80, b: '0 0 0 .45cqw #fbfbf6' }),
    L: [T('lit', 6, 123, 14, 6, { f: HV, w: 800, z: 4.2, c: '#f2e14a', lit: '★★★' }),
      T('NM', 22, 122, 56, 8, { f: "'Wax Block'", z: 5.6, c: '#fff', al: 'c', up: 1 }), T('PS', 22, 129.6, 56, 5, { f: HV, w: 700, z: 3.2, c: '#fff', al: 'c' }),
      MK(78, 125, 18, 7)],
    bk: SBK, sure: 'a' });
  // 1989 (Randy Johnson, a 1989 Rookie): a colored border, the photograph in a thin black line, the team's name on a
  // half circle in a second color at its foot over the position, the name in white on a band under it
  def('score', 1989, { bg: 'pk', tex: ['grain'], pal: ['#f2d22a', '#2a56c2', '#d8232a', '#2c9a4a', '#f07a1a', '#7d3aa8'], pal2: ['#e5352c', '#f07a1a', '#2a56c2', '#f2d22a'],
    ph: P(5, 6, 90, 114, { f: G80, b: '0 0 0 .4cqw #141414' }),
    L: [V(30, 106, 40, 16, sv(40, 16, '<path d="M2 16A18 16 0 0 1 38 16Z" fill="{pk2}" stroke="#141414" stroke-width=".4"/>' +
        '<defs><path id="s89" d="M7 15A13 11 0 0 1 33 15"/></defs><text style="' + HVF + ';font-weight:800;font-size:5px" fill="#fff"><textPath href="#s89" startOffset="50%" text-anchor="middle" data-fit="24">{TM}</textPath></text>' +
        tx(20, 15, 6, HVF + ';font-weight:800;font-size:3.6px', '#fff', '{PS}', { a: 'middle' })), { zi: 3 }),
      B(5, 121, 90, 11, { bg: '#1f3c9a' }), T('NM', 6, 121, 88, 11, { f: HV, w: 800, z: 5.4, c: '#fff', al: 'c', up: 1 }),
      MK(76, 1, 18, 5)],
    bk: SBK, sure: 'a' });
  // 1990 (Frank Thomas): a border in one of the set's colors with a darker line inside it, the photograph, the name at
  // the lower left in condensed capitals with large first letters, the position, the team's mark in a white circle at
  // the lower right
  def('score', 1990, { bg: 'pk', tex: ['grain'], pal: ['#6fbf4a', '#e5352c', '#2a6fd8', '#f2a21a', '#8a4ac2', '#1fa6b8'],
    ph: P(5, 4.4, 90, 117, { f: G90, b: '0 0 0 .5cqw rgba(0,0,0,.35)' }),
    L: [V(5, 121, 70, 12, sv(70, 12, tx(1, 10, 66, "font-family:'Wax Block';font-size:8px", '#fff', '{NM}', { st: '#141414', sw: .4 }))),
      T('PS', 62, 124, 12, 8, { f: HV, w: 800, z: 4, c: '#fff' }),
      B(76, 112, 20, 20, { bg: '#fff', rd: 50, sh: '0 0 0 .5cqw #141414' }), G(78.5, 114.5, 15, 15), MK(4, 1, 14, 8)],
    bk: SBK, sure: 'a' });
  // 1991 (from the Chipper Jones Draft Pick and memory): white, the photograph in a colored frame that fades top to foot,
  // the name in heavy italic capitals on the frame's foot with the position, the team in capitals under it, the Score
  // mark at the photograph's lower left
  def('score', 1991, { bg: '#f7f6f2', tex: ['grain'], pal: ['#2a56c2', '#d8232a', '#2c9a4a', '#f07a1a', '#7d3aa8'],
    ph: P(6, 5, 88, 106, { f: G90, b: '0 0 0 .5cqw pk' }),
    L: [B(6, 112, 88, 11, { bg: 'linear-gradient(90deg,pk,color-mix(in srgb,pk 70%,#fff))' }),
      T('NM', 8, 112, 70, 11, { f: HV, w: 800, z: 5.4, c: '#fff', it: 1, up: 1 }), T('PS', 78, 112, 14, 11, { f: HV, w: 800, z: 4.2, c: '#fff', al: 'r' }),
      T('FT', 6, 124, 88, 7, { f: HV, w: 800, z: 3.8, c: 'pk', al: 'c', up: 1 }), MK(8, 98, 18, 8)],
    bk: SBK, sure: 'b', note: 'the base card from memory, checked against a Draft Pick card of the set' });
  // 1992 (from memory): white, the photograph in a thin line in the team's color, the name in black italic under it,
  // the team in the team's color, the Score mark at the top left
  def('score', 1992, { bg: '#f7f6f2', tex: ['grain'], ph: P(5, 5, 90, 112, { f: G90, b: '0 0 0 .6cqw t1' }),
    L: [T('NM', 6, 119, 70, 8, { f: HV, w: 800, z: 5.6, c: '#141414', it: 1, up: 1 }), T('ft', 6, 127, 70, 6, { f: HV, w: 700, z: 3.6, c: 't1', up: 1 }),
      T('PS', 76, 119, 18, 8, { f: HV, w: 800, z: 4.6, c: 't1', al: 'r' }), G(80, 126, 12, 11), MK(6, 6, 18, 7)],
    bk: SBK, sure: 'c', note: 'from memory' });
  // 1993 (Derek Jeter, a Draft Pick card, and memory): white, the photograph with the name and team in the team's
  // colors at its top left, ruled stripes in the team's colors at the foot, the Score mark at the top right
  def('score', 1993, { bg: '#fbfbf8', tex: ['grain'], ph: P(5, 5, 90, 124, { f: G90 }),
    L: [B(5, 5, 30, 18, { bg: 'rgba(255,255,255,.88)' }), T('fn', 6, 6, 28, 7, { f: HV, w: 800, z: 5, c: 't1' }), T('ln', 6, 12.4, 28, 8, { f: HV, w: 800, z: 5.4, c: 't1' }),
      B(5, 131, 90, .8, { bg: 't1' }), B(5, 133, 90, .8, { bg: '#d8232a' }), B(5, 135, 90, .8, { bg: 't1' }),
      G(7, 30, 16, 16), MK(78, 5.6, 16, 6)],
    bk: SBK, sure: 'b' });
  // 1994 (Barry Bonds): a teal border printed with rows of dots, the photograph in a thin line, the name in white
  // condensed capitals on a blue band at its foot with the position and the team's mark at its right, the Score mark
  // at the top left
  def('score', 1994, { bg: 'radial-gradient(circle,#7fbf9c 24%,transparent 32%) 0 0/1.3cqw 1.3cqw,#0f4a34', tex: ['grain'],
    ph: P(6, 6, 88, 114, { f: G90, b: '0 0 0 .4cqw #f2ecd8' }),
    L: [V(6, 112, 88, 12, sv(88, 12, '<path d="M0 1H82L88 6 82 11H0Z" fill="#1f3c8f"/>' + tx(3, 8.6, 54, "font-family:'Wax Block';font-size:7.4px", '#fff', '{NM}') +
        tx(64, 8, 8, HVF + ';font-weight:800;font-size:4px', '#fff', '{PS}')), { zi: 3 }),
      G(76, 109, 14, 14), MK(5, 1, 18, 6)],
    bk: SBK, sure: 'a' });
  // 1995 to 1998 (from memory): the photograph to a narrow white edge, a band in the team's color at the foot with the
  // name in white capitals and the team under it, the Score mark at the top
  def('score', range(1995, 1998), { bg: '#f7f6f2', tex: ['gloss'], ph: P(3, 3, 94, 119, { f: G90 }),
    L: [B(3, 122, 94, 15, { bg: 't1' }), T('NM', 6, 122.6, 70, 8, { f: "'Wax Block'", z: 6, c: 'i1', up: 1 }), T('ft', 6, 130.2, 70, 6, { f: HV, w: 700, z: 3.4, c: 'i1', up: 1 }),
      T('PS', 76, 123, 18, 8, { f: HV, w: 800, z: 4.6, c: 'i1', al: 'r' }), MK(76, 4, 18, 6)],
    bk: SBK, sure: 'c', note: 'from memory' });

  // ── Pinnacle ────────────────────────────────────────────────────────────────────────────────────────────────
  var PBK = bk('white', { st: '#1a1a1a', ink: '#f2f2f2', hd: '#c9a24a', hi: '#111', bx: '#2a2a2a' });
  // 1993 (Derek Jeter): black, the team spaced in white capitals across the top, the photograph in a white line on a
  // dark blue mat, the name in white capitals with a rule of dots at the foot, the Pinnacle mark at the lower right
  var PIN93 = { bg: '#111', tex: ['gloss'], ph: P(6.5, 10, 87, 111, { f: G90, b: '0 0 0 .4cqw #e8e8e8, 0 0 0 1.4cqw #1b2440' }),
    L: [V(4, 2, 92, 7, sv(92, 7, tx(46, 5.4, 90, HVF + ';font-weight:700;font-size:4px;letter-spacing:1.6px', '#f2f2f2', '{FT}', { a: 'middle' }))),
      V(5, 124, 90, 10, sv(90, 10, tx(1, 6.8, 46, HVF + ';font-weight:700;font-size:5px', '#f2f2f2', '{NM}') + '<path d="M2 8.6H62" stroke="#f2f2f2" stroke-width=".4" stroke-dasharray=".4 .8"/>')),
      MK(68, 123, 26, 9)],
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
  var SEL93 = { bg: '#0f3a2a', tex: ['gloss'], ph: P(0, 7, 100, 115, { f: G90 }),
    L: [B(0, 0, 100, 7, { bg: 'repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0 .3cqw,transparent .3cqw 1.2cqw),linear-gradient(180deg,#14523a,#0a2a1e)' }), B(0, 7, 100, .6, { bg: '#c9a24a' }),
      B(0, 122, 100, 18, { bg: 'repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 .3cqw,transparent .3cqw 1.2cqw),linear-gradient(180deg,#14523a,#0a2a1e)' }),
      B(0, 121.4, 100, .8, { bg: '#c9a24a' }), T('NM', 40, 128, 56, 8, { f: "'Wax Block'", z: 5, c: '#e8c86a', al: 'r', up: 1 }), MK(3, 108, 30, 14)],
    bk: bk('white', { st: '#0f3a2a', ink: '#f2f2f2', hd: '#c9a24a', hi: '#111', bx: '#14523a' }), sure: 'a' };
  def('select', 1993, SEL93);
  def('select', [1994, 1995, 1996, 1998], Object.assign({}, SEL93, { sure: 'c', note: "as 1993, the year's look from memory" }));

  // ── Studio ──────────────────────────────────────────────────────────────────────────────────────────────────
  // 1991 (Jeff Bagwell): a maroon border, a black-and-white portrait in a thin dark line, the gold Studio '91 script at
  // the top right, the name in white capitals and the position at the lower right, the team's mark in a seal at the
  // lower left
  def('studio', 1991, { bg: '#7a1f2c', tex: ['grain'], ph: P(5, 4, 90, 128, { f: 'grayscale(1) contrast(1.12) brightness(1.02)', b: '0 0 0 .4cqw #2a0a10' }),
    L: [
      V(30, 126, 64, 7, sv(64, 7, tx(64, 5.2, 62, HVF + ';font-weight:700;font-size:4px', '#fff', '{NM}, {PS}', { a: 'end' }))),
      B(6, 124, 10, 10, { bg: '#ddd', rd: 50, sh: '0 0 0 .4cqw #2a0a10' }), G(7, 125, 8, 8), MK(68, 4.6, 26, 9)],
    bk: bk('white', { st: '#f3eee4', ink: '#2a0a10', hd: '#7a1f2c', hi: '#fff', bx: '#fbf8f2' }), sure: 'a' });
  // 1992 (from memory): a black-and-white portrait on a light ground, a small color action picture at the lower right,
  // the Studio '92 script at the top, the name at the foot
  def('studio', 1992, { bg: '#d9d4c8', tex: ['grain'], ph: P(5, 5, 90, 118, { f: 'grayscale(1) contrast(1.1)', b: '0 0 0 .3cqw #333' }),
    L: [I(62, 82, 30, 38, { need2: 1, sh: '0 0 0 .5cqw #fff', pos: '50% 30%' }), T('NM', 6, 125, 88, 8, { f: HV, w: 700, z: 4.6, c: '#222', up: 1 }), T('ft', 6, 132, 88, 5, { f: HV, w: 600, z: 3, c: '#555', up: 1 }),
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
  def('leaf', 1948, { bg: 'pk', tex: ['grain', 'fade'], pal: ['#e33a2a', '#f2c21a', '#2a8ad8', '#3aa64a', '#e8732a'],
    ph: P(5, 5, 90, 110, { f: 'grayscale(.6) sepia(.35) contrast(1.15) brightness(1.04)', bg: 'pk' }),
    L: [B(5, 117, 90, 17, { bg: '#1d1d1d' }), T('NM', 6, 117, 88, 17, { f: "'Wax Block'", z: 7.6, c: '#efe9d8', al: 'c', up: 1, ls: '.08em' })],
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
      V(70, 5, 25, 14, sv(25, 14, '<path d="M0 0H25V14Z" fill="#f7f7f5"/>')), MK(76, 5, 18, 9),
      G(6, 112, 16, 16),
      V(24, 124, 70, 7, sv(70, 7, tx(35, 5.4, 68, HVF + ';font-weight:700;font-size:4.4px', '#1a1a1a', '{NM} {PS}', { a: 'middle' })))],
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
  var SFC = { 1986: '#5ab8e0', 1987: '#d8232a', 1988: '#e8e8e8', 1989: '#2c8a3c', 1990: '#1c3f9a' };
  Object.keys(SFC).forEach(function (y) {
    def('sportflics', +y, { bg: SFC[y], tex: ['gloss'], ph: P(6, 5, 88, 130, { f: 'saturate(.95) contrast(.95) brightness(1.02) blur(.15px)' }),
      L: [B(6, 5, 88, 130, { bg: 'repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0 .35cqw,rgba(0,0,0,.08) .35cqw .7cqw)', zi: 3 }),
        B(6, 118, 88, 17, { bg: 'rgba(120,120,120,.7)', zi: 3 }),
        T('NM', 7, 118, 86, 9, { f: HV, w: 800, z: 5.4, c: '#d8232a', al: 'c', up: 1, zi: 4 }), T('FT', 7, 127, 86, 7, { f: HV, w: 700, z: 4, c: '#e8e8e8', al: 'c', up: 1, zi: 4 })],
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
