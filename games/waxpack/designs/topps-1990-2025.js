'use strict';
// Topps 1990-2025: each year's card front laid out as the year's set lays it out (designs.js has the format;
// WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js. The layouts are drawn in
// plain shapes and type (borders, bands, plates, where the words sit); the Topps logo is logos/topps.js's, in the K box.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, M = K.K, S = K.S, I = K.I, V = K.V, bk = K.bk, WH = K.WH;
  // a drawn shape in card units: the SVG's units are the card's, so a box w by h draws on a w by h grid
  function sv(x, y, w, h, body, s) {
    return V(x, y, w, h, '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">' + body + '</svg>', s);
  }
  // words in an SVG, in one of the card fonts
  var FF = { blk: "'Wax Block'", cond: "'Wax Cond'", pag: "'Wax Pagella'", scr: "'Wax Script'", bung: "'Wax Bungee'", russo: "'Wax Russo'", lil: "'Wax Lilita'", slab: "'Wax Slab'",
    anton: "'Wax F Anton'", mark: "'Wax F Permanent Marker'", wide: "'Wax F Archivo Expanded'" };
  var ARCI = "'Wax F T9 Archivo'", ARCC = "'Wax F T9 Archivo Cond'", ANTON = "'Wax F Anton'", MARK = "'Wax F Permanent Marker'", WIDE = "'Wax F Archivo Expanded'";
  function tx(t, x, y, z, o) {
    o = o || {};
    var st = 'font-family:' + (FF[o.f || 'blk'] || o.f) + ';font-weight:' + (o.w || 700) + (o.it ? ';font-style:italic' : '') + (o.ls ? ';letter-spacing:' + o.ls : '');
    return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" style="' + st + '" fill="' + (o.c || '#111') + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') +
      (o.sk ? ' stroke="' + o.sk + '" stroke-width="' + (o.sw || .6) + '" paint-order="stroke" stroke-linejoin="round"' : '') + (o.tr ? ' transform="' + o.tr + '"' : '') + '>' + t + '</text>';
  }
  // foil: a metal gradient that runs light, dark, light down the letters (a V in the light), fixed colors per id
  function foilG(id, a, b, c) {
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".45" stop-color="' + b + '"/>' +
      '<stop offset=".55" stop-color="' + c + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient></defs>';
  }
  var GOLD = ['#f7e7a6', '#a87b23', '#e9c867'], SILV = ['#f2f4f7', '#7d838d', '#d9dde3'];
  var FULL = function (L, k, o) { return Object.assign({ bg: '#fff', ph: P(0, 0, 100, 140, { f: 'saturate(1.08) contrast(1.04)' }), L: L.concat([k]), bk: bk('white', {}), sure: 'b', tex: 'gloss' }, o || {}); };

  // ── 1990: two-color borders in halftone (a dark color solid at the upper left, breaking into dots of a light color
  // along the top and down the left, the dark color's dots thickening down the right and across the foot), a beveled
  // frame (the first color on top and at the left, yellow at the right and the foot), the team's name in wide italic
  // capitals with a larger first letter over the photograph, the name on a slanted plate at the foot. Each card a fixed
  // pair of colors, not the team's: [dark, light, frame, name and plate]
  var C90 = [['#2a4fae', '#8ec6ee', '#2a4fae', '#ea6527'], ['#d8262e', '#f6d84a', '#d8262e', '#2a5fc8'], ['#2a4fae', '#8ec6ee', '#2a4fae', '#ea6527'],
    ['#168a46', '#f3a3c6', '#168a46', '#d93a8a'], ['#f08a1c', '#83c9ef', '#1d3f9a', '#1d3f9a'], ['#6c3aa0', '#f4d84a', '#6c3aa0', '#e23b2e'],
    ['#d23d8c', '#9fd97a', '#1a8a46', '#1a8a46']];
  def('topps', 1990, C90.map(function (c) {
    return { bg: c[1], ph: P(8.6, 8.2, 82.6, 123.5, { b: '0 0 0 .35cqw #111', f: 'saturate(1.12) contrast(1.06)' }),
      L: [B(0, 0, 100, 140, { bg: 'radial-gradient(circle,' + c[0] + ' 42%,transparent 47%) 0 0/1.25cqw 1.25cqw', cp: 'polygon(94.4% 0,100% 0,100% 100%,0 100%,0 96.4%,94.4% 96.4%)' }),
        B(20, 0, 74.4, 4.2, { bg: 'radial-gradient(circle,#fff 38%,transparent 44%) 0 0/1.25cqw 1.25cqw', o: .75 }),
        B(0, 12, 5.3, 123, { bg: 'radial-gradient(circle,#fff 38%,transparent 44%) 0 0/1.25cqw 1.25cqw', o: .75 }),
        B(0, 0, 100, 140, { bg: c[0], cp: 'polygon(0 0,20% 0,20% 4.2%,5.3% 4.2%,5.3% 12%,0 12%)' }),
        B(5.3, 5.9, 89.1, 129.1, { bg: c[2], sh: '0 0 0 .3cqw #111', zi: 0 }),
        B(5.3, 5.9, 89.1, 129.1, { bg: '#f6d21c', zi: 0, cp: 'polygon(96.6% 0,100% 0,100% 100%,3.6% 100%,3.6% 98%,96.6% 98%)' }),
        T('TM', 8, 6.6, 76, 9.4, { f: WIDE, w: 800, it: 1, z: 7.4, c: c[3], ls: '-.02em' }),
        B(20, 123.4, 72, 8.2, { bg: c[3], sh: '0 0 0 .3cqw #111', cp: 'polygon(3% 0,100% 0,98.6% 100%,0 100%)' }),
        T('NM', 24, 123.4, 64.5, 8.2, { f: ARCC, w: 900, it: 1, z: 7.3, c: '#111', al: 'r', up: 1 }), M(75.5, 10.5, 13.5, 7)],
      bk: bk('gray', { st: '#e7b24f', ink: '#1d1d1d', hd: '#2b2b2b' }), sure: 'a', note: 'two-color halftone borders, a fixed pair of colors on each card' };
  }));
  // ── 1991: the fortieth year: white border, a team-colored frame with a red line inside, the team's mark on a
  // pennant at the photograph's lower right, the position and name in a dark band along the foot ──────────────────
  def('topps', 1991, { bg: WH, ph: P(8.5, 6.5, 83, 116, { b: '0 0 0 .5cqw #c8202e, 0 0 0 1.1cqw #f4f4f4, 0 0 0 2.1cqw t1, 0 0 0 2.4cqw #111' }),
    L: [sv(44, 104, 48, 14, '<path d="M0 3H48V11H0L5 7Z" fill="#f4c81f"/><path d="M0 8H48V11H0L3 9.5Z" fill="#c8202e"/>'), G(56, 100, 34, 18),
      B(6.4, 124.5, 87.2, 8.6, { bg: 't1', sh: '0 0 0 .3cqw #111' }), T('ps', 9, 124.5, 16, 8.6, { f: 'pag', z: 4.6, c: 'i1', up: 1 }),
      T('NM', 26, 124.5, 66, 8.6, { f: 'pag', z: 5, c: 'i1', al: 'r', up: 1 }), M(3, 3.5, 22, 19.5)],
    bk: bk('gray', { st: '#d9c08a', hd: '#b3261e' }), sure: 'a', note: 'the fortieth year' });
  // ── 1992: white border, the photograph inside a ruled frame (a black line, then two in a pair of colors), the name
  // spaced out on a colored tab at the lower left and the team's name in script on a yellow plate beside it ─────────
  var C92 = [['#f08a1c', '#f4d21f', '#3a5fc8'], ['#e23b2e', '#2b6fd6', '#1aa34a'], ['#1aa34a', '#f4d21f', '#7a3fa8'], ['#2b6fd6', '#e23b2e', '#e23b2e']];
  def('topps', 1992, C92.map(function (c) {
    return { bg: WH, ph: P(9, 8.5, 82, 114, { b: '0 0 0 .5cqw #111, 0 0 0 1.3cqw ' + c[0] + ', 0 0 0 1.9cqw #fff, 0 0 0 2.5cqw ' + c[1] + ', 0 0 0 2.8cqw #111' }),
      L: [B(4.5, 119, 58, 9, { bg: c[2], rd: '0 1.5cqw 1.5cqw 0', sh: '0 0 0 .4cqw #111' }), T('NM', 7, 119, 50, 9, { f: 'cond', w: 600, z: 5, c: '#fff', ls: '.14em', up: 1 }),
        B(59, 124, 36, 9.5, { bg: '#f6e21a', sh: '0 0 0 .4cqw #111' }), T('tm', 61, 124, 32, 9.5, { f: 'cond', w: 800, it: 1, z: 6.4, c: '#111', al: 'c' }), M(71.5, 14.5, 14, 6)],
      bk: bk('white', { st: '#e9e4d6' }), sure: 'a' };
  }));
  // ── 1993: white border, the photograph's foot cut by a dark ribbon with angled ends and red tails, the name
  // spaced out in white serif capitals on its red middle, the team's name in team-colored block capitals under it ─
  def('topps', 1993, { bg: WH, ph: P(5, 5, 90, 121, { f: 'saturate(1.1)' }),
    L: [sv(2, 108, 96, 26, '<path d="M0 0L6 0L12 16H84L90 0H96L90 22H6Z" fill="#1d1d1d"/><path d="M2 2L5 2L10 14H3Z" fill="#c8202e"/><path d="M94 2L91 2L86 14H93Z" fill="#c8202e"/>' +
      '<path d="M12 10H84V16H12Z" fill="#d8312b"/><path d="M6 18H90V22H6Z" fill="#fff"/><path d="M8 19.5H18M78 19.5H88" stroke="#c8202e" stroke-width=".8"/>'),
      T('NM', 16, 117.6, 68, 6.4, { f: 'pag', z: 4.8, c: '#fff', al: 'c', ls: '.3em', up: 1 }), T('TM', 16, 126, 68, 8, { f: 'blk', z: 5.6, c: 't1', al: 'c' }), M(8.5, 7, 13.5, 6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1994: white border, a dark band at the foot with the team's name and the position, a team-green diamond
  // corner rising from it, the name in script with a black edge over the photograph's foot ────────────────────────
  def('topps', 1994, { bg: WH, ph: P(4.5, 3.5, 91, 128, { f: 'saturate(1.12) contrast(1.05)' }),
    L: [sv(4.5, 101, 91, 31, '<path d="M0 12L8 22H84L91 12V31H0Z" fill="#1d1d1d"/><path d="M0 17L4 22H87L91 17V24H0Z" fill="{t1}"/><path d="M0 12L8 22H84L91 12" fill="none" stroke="#c9ccd2" stroke-width="1"/>'),
      B(4.5, 125, 91, 1, { bg: 'linear-gradient(90deg,#9aa0a8,#eef0f3,#9aa0a8)' }),
      T('nm', 7, 108, 80, 14, { f: 'scr', z: 9.6, c: '#fff', sh: 1 }),
      T('TM', 7, 126, 60, 6, { f: 'blk', z: 4.6, c: '#fff' }), T('ps', 70, 126, 23, 6, { f: 'blk', z: 4.6, c: '#fff', al: 'r' }), M(8, 5.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1995: a pale border torn ragged round the photograph, the name in a rough brush script, the position and
  // team spaced out in green small capitals along the foot ──────────────────────────────────────────────────────
  var RAG = 'polygon(0 1%,4% 0,9% 1.2%,15% .2%,22% 1%,30% .3%,38% 1.1%,47% .2%,55% 1%,63% .2%,71% 1.1%,79% .3%,87% 1%,94% .2%,100% 1%,99.2% 8%,100% 16%,99% 24%,100% 33%,99.1% 42%,100% 51%,99% 60%,100% 69%,99.2% 78%,100% 87%,99% 94%,100% 99%,94% 100%,86% 99%,77% 100%,68% 99.2%,58% 100%,49% 99%,40% 100%,31% 99.1%,22% 100%,13% 99%,5% 100%,0 99%,.9% 91%,0 82%,1% 73%,0 64%,.8% 55%,0 46%,1% 37%,0 28%,.9% 19%,0 10%)';
  def('topps', 1995, { bg: 'radial-gradient(circle,rgba(120,90,40,.07) 0 .2cqw,transparent .3cqw) 0 0/.9cqw .9cqw,linear-gradient(160deg,#efe3c8,#e4d4b0 55%,#ecdfc2)', ph: P(6, 5, 88, 114, { f: 'saturate(1.08) contrast(1.04)', cp: RAG }),
    L: [B(5.5, 4.5, 89, 115, { bg: 'transparent', sh: 'inset 0 0 .8cqw .5cqw rgba(110,80,30,.6)', cp: RAG }),
      T('nm', 7, 117.5, 86, 12, { f: MARK, z: 8, c: '#1d1d1d', al: 'c', w: 400 }), T('PS', 6, 129.5, 14, 6, { f: 'cond', w: 600, z: 3.8, c: '#5a8f4a', ls: '.3em', al: 'r' }),
      T('FT', 21, 129.5, 73, 6, { f: 'cond', w: 600, z: 3.8, c: '#5a8f4a', ls: '.3em' }), M(75, 8, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1996: the photograph to a thin white edge, the team's mark at the upper left, a second picture of the player
  // tinted silver-blue at the lower left, and a silver band with the name in foil capitals at the lower right ─────
  def('topps', 1996, { bg: WH, ph: P(3, 3, 94, 130, { f: 'saturate(1.08)' }),
    L: [G(5, 5, 17, 17), I(6, 106, 22, 26, { f: 'grayscale(1) sepia(.2) hue-rotate(185deg) saturate(2.4) brightness(1.25)', pos: '50% 20%', o: .85 }),
      sv(6, 113, 91, 13, foilG('f96', '#e8ecf4', '#4a5878', '#b9c4da') + '<path d="M0 0H91V13H0Z" fill="url(#f96)" opacity=".92"/><path d="M0 0H91" stroke="#fff" stroke-width=".5"/>'),
      sv(30, 113, 64, 13, foilG('f96t', '#fbfcff', '#5c6576', '#c9ced8') + tx('{NM}', 64, 9.6, 6.6, { f: 'blk', a: 'end', c: 'url(#f96t)', ls: '.06em', sk: '#2a2f3a', sw: .35 })),
      M(16, 107.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1997: a team-colored border that fades into the photograph, the team's mark at the lower left of the picture,
  // the name in large foil capitals across the foot (the first name lighter) ─────────────────────────────────────
  def('topps', 1997, { bg: 't1', ph: P(6.5, 5.5, 87, 113, { b: '0 0 1.2cqw .8cqw rgba(0,0,0,.45)', f: 'saturate(1.05)' }),
    L: [B(0, 0, 100, 140, { bg: 'radial-gradient(120% 90% at 50% 45%,transparent 60%,rgba(0,0,0,.35))' }), B(6.5, 5.5, 87, 113, { bg: 'transparent', sh: 'inset 0 0 1.6cqw 1cqw t1' }),
      B(0, 0, 100, 140, { bg: 'transparent', sh: 'inset 0 0 0 1.6cqw #fbfaf6, inset 0 0 0 1.9cqw rgba(0,0,0,.35)' }),
      G(8, 104, 18, 12),
      sv(5, 120, 90, 16, foilG('f97', '#e9eef2', '#262a2e', '#a9b2ba') + '<text x="45" y="13.4" font-size="13.5" text-anchor="middle" data-fit="84" style="font-family:' + ANTON + ';letter-spacing:.02em" fill="url(#f97)" stroke="#000" stroke-width=".35" paint-order="stroke">{NM}</text>'),
      M(75, 8, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1998: a bronze border, the photograph in a thin black line, the name in gold foil capitals on a dark red
  // and blue band of half-tone rings at the foot ─────────────────────────────────────────────────────────────────
  def('topps', 1998, { bg: 'linear-gradient(135deg,#b8945a,#8f6c34 40%,#c3a066 70%,#8a6630)', ph: P(6, 4.5, 88, 117, { b: '0 0 0 .45cqw #111, 0 0 0 1.4cqw #d9c7a0, 0 0 0 1.8cqw #6b5020' }),
    L: [B(5, 124, 90, 11, { bg: 'radial-gradient(circle at 50% 50%,#6a1e2a 0 1.4cqw,#3c2f6b 1.6cqw 2.4cqw,#7b2433 2.6cqw 3.3cqw,transparent 3.5cqw) 0 50%/8cqw 11cqw,linear-gradient(180deg,#2c2a66,#6b2030)', sh: '0 0 0 .4cqw #d9c7a0' }),
      sv(5, 124, 90, 11, foilG('f98', '#fff1b8', '#8a6420', '#f0d27a') + tx('{NM}', 45, 9, 8.6, { f: 'pag', a: 'middle', c: 'url(#f98)', ls: '.08em', sk: '#2a1a08', sw: .5 })),
      M(11.5, 107.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1999: a bronze border, the photograph's left and foot edged in a gold line with a rounded corner, the name
  // spaced out up the left edge, the team's name in gold script at the lower right ───────────────────────────────
  def('topps', 1999, { bg: 'linear-gradient(160deg,#c2a36c,#a68449 45%,#c9ab74 80%,#9d7c43)', ph: P(5.5, 3.5, 89, 130, { f: 'saturate(1.05)' }),
    L: [sv(9, 40, 84, 88, '<path d="M1 0V82Q1 87 6 87H84" fill="none" stroke="#e9cf8a" stroke-width=".55"/>'),
      sv(3, 34, 9, 70, tx('{NM}', 0, 0, 5, { f: 'blk', c: '#eadcb8', ls: '.32em', tr: 'translate(6.6,68) rotate(-90)' })),
      sv(40, 116, 54, 12, foilG('f99', '#fff3c4', '#9a7224', '#f3d684') + tx('{FT}', 54, 9, 6.4, { f: 'scr', a: 'end', c: 'url(#f99)', sk: '#3a2808', sw: .3 })),
      B(48, 128, 26, 3, { bg: 'rgba(255,255,255,.7)', rd: '1cqw', cp: 'polygon(8% 0,92% 0,100% 100%,0 100%)' }), M(8, 6.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2000: a tan border, a red band across the photograph's foot with TOPPS 2000, the position at its right, the
  // name in gold foil on a dark plate under it, the team's mark in a diamond at the left ───────────────────────────
  def('topps', 2000, { bg: 'linear-gradient(160deg,#b7a27a,#9d8963 50%,#b4a078)', ph: P(4.5, 3.5, 91, 127, {}),
    L: [B(4.5, 117, 91, 7, { bg: 'linear-gradient(180deg,#e4402c,#b8231a)' }), T('lit', 6, 117, 24, 4, { f: 'blk', z: 3, c: '#f6e3a4', lit: 'TOPPS 2000', ls: '.08em' }),
      T('PF', 60, 120, 33, 4, { f: 'blk', z: 2.8, c: '#ffe7a8', al: 'r', up: 1 }),
      B(4.5, 124, 91, 9.5, { bg: '#c6c0b2' }), B(30, 124.5, 65.5, 9, { bg: 'linear-gradient(180deg,#5a5444,#3a362b)' }),
      sv(30, 124.5, 65.5, 9, foilG('f00', '#fff2bf', '#8b6a24', '#f2d686') + tx('{NM}', 3, 7, 6.6, { f: 'blk', c: 'url(#f00)', ls: '.08em', sk: '#1a1408', sw: .3 })),
      B(6, 125.5, 20, 1.2, { bg: 'repeating-linear-gradient(90deg,#c8202e 0 2cqw,transparent 2cqw 3.6cqw)' }),
      B(6, 101, 14, 14, { bg: 't1', rot: 45, sh: '0 0 0 .5cqw #fff, 0 0 0 .9cqw #c8202e' }), G(7.5, 102.5, 11, 11, { kind: 'primary' }), M(78.5, 8.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2001: the fiftieth year: dark green borders, the photograph with rounded corners in a gold line, a dark band
  // at the foot with the team's mark, the first name in small gold and the last name large in gold foil ───────────
  def('topps', 2001, { bg: 'linear-gradient(160deg,#16483a,#0d3a2e 60%,#164a3c)', ph: P(4.5, 4.5, 91, 116, { s: 'rd', b: '0 0 0 .4cqw #b48f3c' }),
    L: [B(4.5, 121, 91, 15, { bg: '#0f3e31', rd: '0 0 2.5cqw 2.5cqw', sh: 'inset 0 0 0 .4cqw #b48f3c' }), B(4.5, 120, 91, 1.4, { bg: 'linear-gradient(90deg,#8a6a2a,#f0d68a,#8a6a2a)' }),
      G(6.5, 121.5, 18, 13, { kind: 'primary' }), T('FN', 25, 125, 18, 8, { f: 'cond', w: 800, it: 1, z: 5, c: '#e9c867', al: 'r' }),
      sv(44, 120.5, 50, 15, foilG('f01', '#fff4c4', '#9b742a', '#efd07a') + tx('{LN}', 49, 13.2, 13.5, { f: ANTON, w: 400, a: 'end', c: 'url(#f01)', sk: '#1c1406', sw: .35 })),
      M(77.5, 12, 11.5, 15.7)],
    bk: bk('white', { hd: '#1f6b3a', hi: '#fff' }), sure: 'a', note: 'the dark green borders of the fiftieth year' });
  // ── 2002: gold borders, a team-colored pennant swooping across the upper left with the team's mark on it, 2002
  // TOPPS spaced out across the top, and the name on a blue banner curling across the photograph's foot ──────────
  def('topps', 2002, { bg: 'linear-gradient(160deg,#c9921e,#b07a12 50%,#c99325)', ph: P(5, 6, 90, 122, { b: '0 0 0 .35cqw #5a3c0c' }),
    L: [sv(3, 2.5, 50, 22, '<path d="M2 6Q12 0 22 7Q34 14 48 3L44 14Q32 22 20 15Q10 9 4 16Z" fill="{t1}" stroke="#2a1a05" stroke-width=".4"/>'), G(6, 4, 15, 15, { kind: 'primary' }),
      T('yr', 50, 2.5, 22, 4.5, { f: 'cond', w: 600, z: 3.4, c: '#fff', ls: '.3em' }), T('lit', 70, 2.5, 26, 4.5, { f: 'cond', w: 600, z: 3.4, c: '#fff', ls: '.3em', lit: 'TOPPS' }),
      sv(3, 106, 94, 30, '<path d="M2 14Q20 26 50 16Q72 9 92 6L94 20Q72 22 52 28Q22 36 4 24Z" fill="#3d3fa8" stroke="#1d1d6a" stroke-width=".4"/><path d="M2 14Q2 6 8 4L10 14Z" fill="#2a2b80"/>'),
      T('NM', 34, 112, 58, 10, { f: 'pag', z: 5, c: '#1a1a1a', al: 'c', rot: 18, up: 1, ls: '.06em' }), M(10, 130.5, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2003: blue borders, the photograph with rounded upper corners, a red band across its foot edged in yellow,
  // a second picture (a head shot) in a team-colored home-plate badge at the lower left, the name in yellow-gold
  // capitals at the right and the position at the left ──────────────────────────────────────────────────────────
  def('topps', 2003, { bg: 'linear-gradient(160deg,#1a3dc4,#1530a6)', ph: P(5, 5, 90, 112, { s: 'arch' }),
    L: [B(5, 5, 90, 112, { bg: 'transparent', rd: '4cqw 4cqw 0 0', sh: 'inset 0 0 0 .3cqw #fff' }),
      B(3, 115.5, 94, 3, { bg: '#f6d21f' }), B(3, 118.5, 94, 17, { bg: 'linear-gradient(180deg,#e2251f,#c41812)' }),
      sv(15, 96, 34, 42, '<path d="M2 12L17 2L32 12V38H2Z" fill="{t1}" stroke="#f6d21f" stroke-width="1.6"/>'), I(18.5, 100, 27, 34, { pos: '50% 10%', zm: 2.2, cp: 'polygon(50% 0,100% 26%,100% 100%,0 100%,0 26%)' }),
      T('FN', 52, 120, 42, 7, { f: 'blk', z: 5.6, c: '#f9e04a', al: 'c', up: 1 }), T('LN', 52, 127, 42, 8, { f: 'blk', z: 6.6, c: '#f9e04a', al: 'c', up: 1 }),
      T('ps', 4, 128, 12, 6, { f: 'blk', z: 3.6, c: '#fff' }), M(7.5, 6.5, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2004: white borders, the team's name in large gray capitals across the top, the photograph inside a team-
  // colored line that steps in at the lower left, the team's mark at the photograph's lower right, the name in
  // italic capitals and the position in a small box at the foot ────────────────────────────────────────────────
  def('topps', 2004, { bg: WH, ph: P(9, 22, 82, 96, { b: '0 0 0 .5cqw #111' }),
    L: [sv(4, 3, 92, 15, '<text x="46" y="12.6" font-size="13" text-anchor="middle" data-fit="91" style="font-family:' + WIDE + ';font-weight:800" fill="#4d5057">{TM}</text>'),
      sv(4, 17.5, 92, 112, '<path d="M2 1H90V99H18L14 104H2Z" fill="none" stroke="{t1}" stroke-width="1.6"/><path d="M4 3H88V97" fill="none" stroke="#111" stroke-width=".35"/><path d="M14 104H94" stroke="#111" stroke-width=".35"/>'),
      G(70, 96, 18, 18, { kind: 'primary' }), T('NM', 40, 122, 52, 7, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r', it: 1, up: 1 }),
      B(66, 130, 28, 6, { bg: '#fff', sh: '0 0 0 .3cqw #444', cp: 'polygon(6% 0,100% 0,100% 100%,0 100%)' }), T('PF', 68, 130, 25, 6, { f: 'blk', z: 3.4, c: '#333', al: 'c', up: 1, ls: '.1em' }),
      M(73, 19.5, 15.5, 7)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2005: white borders, the last name in large brown block capitals at the top, the photograph inside a thick
  // rounded frame with a red band at its right, the team's name running down the left and the name down the right,
  // the team's mark large at the foot ────────────────────────────────────────────────────────────────────────────
  def('topps', 2005, { bg: WH, ph: P(12, 16, 76, 104, { b: '0 0 0 .5cqw #111' }),
    L: [T('LN', 4, 2, 92, 13, { f: 'slab', z: 10.5, c: '#4a2410', al: 'c', ls: '.02em' }),
      sv(4, 12, 92, 124, '<rect x="1" y="1" width="90" height="122" rx="6" fill="none" stroke="#111" stroke-width="2.2"/><rect x="2.3" y="2.3" width="87.4" height="119.4" rx="5" fill="none" stroke="{t1}" stroke-width="1"/>' +
        '<path d="M84.5 30H90V96H84.5Z" fill="{t1}"/>'),
      T('FT', -46, 66, 104, 6, { f: 'cond', w: 600, z: 3.8, c: '#222', rot: 90, al: 'c', up: 1, ls: '.16em' }),
      T('NM', 40, 64, 104, 6, { f: 'cond', w: 600, z: 3.6, c: '#fff', rot: -90, al: 'c', up: 1, ls: '.12em' }),
      G(32, 119, 36, 15, { kind: 'primary' }), T('yr', 10, 122, 16, 5, { f: 'blk', z: 3.4, c: '#777', ls: '.2em' }), M(72.5, 120.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2006: white borders, the photograph in a soft blue frame with rounded corners, the team's name in raised
  // capitals on a dark plate at the top, the team's mark at the foot with the name on a dark scroll across it ─────
  def('topps', 2006, { bg: WH, ph: P(6, 8, 88, 120, { s: 'rd', b: '0 0 0 1.3cqw #8bb3e0, 0 0 0 1.7cqw #3a6aa8' }),
    L: [sv(22, 3, 56, 13, '<path d="M2 0H54L50 13H6Z" fill="#2b2b2b"/><path d="M4 1H52" stroke="#777" stroke-width=".4"/>'),
      sv(22, 3, 56, 13, tx('{TM}', 28, 10, 8, { f: "'Wax F Bitter'", w: 800, a: 'middle', c: '#e6e7e9', ls: '.12em', sk: '#000', sw: .5 })),
      B(6, 112, 88, 16, { bg: 'linear-gradient(180deg,#e9cf8f,#b98d3c)', rd: '0 0 3cqw 3cqw', o: .9 }),
      sv(10, 113, 80, 12, '<path d="M0 2.5L9 0H71L80 2.5L73 6L80 9.5L71 12H9L0 9.5L7 6Z" fill="#231a12"/><path d="M9 1.2H71M9 10.8H71" stroke="#c9a35a" stroke-width=".35"/><circle cx="13" cy="6" r=".9" fill="#c9a35a"/><circle cx="67" cy="6" r=".9" fill="#c9a35a"/>'),
      T('NM', 16, 114.5, 68, 8, { f: "'Wax F Bitter'", w: 800, z: 4.6, c: '#f3ead6', al: 'c', up: 1, ls: '.05em' }), T('PF', 26, 125, 48, 4, { f: "'Wax F Bitter'", w: 800, z: 2.8, c: '#2f241a', al: 'c', up: 1 }),
      M(77, 24, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2007: black borders with dots in the team's colors along the corners, the team's name in small capitals at
  // the top, a gold signature, the first name small and the last name in large silver foil at the foot ─────────────
  var DOTS = function (cx, cy) { var s = ''; for (var i = 0; i < 4; i++) s += '<rect x="' + (cx + (i % 2) * 3.6) + '" y="' + (cy + Math.floor(i / 2) * 3.6) + '" width="1.8" height="1.8" fill="' + (i % 3 ? '{t1}' : '{t2}') + '"/>'; return s; };
  def('topps', 2007, { bg: '#0c0c0e', ph: P(5, 12, 90, 109, {}),
    L: [sv(0, 0, 100, 140, DOTS(4, 3) + DOTS(89, 3) + DOTS(4, 131) + DOTS(89, 131) + '<path d="M14 4H20M80 4H86M14 135H20M80 135H86" stroke="{t1}" stroke-width="1.6"/>'),
      T('FT', 10, 6, 80, 6, { f: 'blk', z: 4, c: '#e9e9ee', al: 'c', up: 1, ls: '.06em' }), S(8, 92, 70, 26, { c: '#1a1208', z: 12 }),
      T('FN', 10, 121.5, 80, 5, { f: 'blk', z: 3.6, c: '#c9c9cf', al: 'c', up: 1 }),
      sv(4, 126, 92, 12, foilG('f07', '#f4f5f8', '#5e626b', '#c4c8cf') + '<text x="46" y="10.2" font-size="10" text-anchor="middle" data-fit="84" style="font-family:' + WIDE + ';font-weight:800" fill="url(#f07)" stroke="#000" stroke-width=".35" paint-order="stroke">{LN}</text>'),
      M(43, 3, 16, 7)],
    bk: bk('white', {}), sure: 'a', note: 'black borders' });
  // ── 2008: white borders, the team's name across the top a letter to each team-colored disc, the photograph in a
  // heavy black frame with rounded corners notched for the logo, a signature, the name in serif capitals ─────────
  def('topps', 2008, { bg: WH, ph: P(8, 24, 84, 101, {}),
    L: [sv(4, 2, 92, 18, '<rect x="1" y="1" width="90" height="16" rx="8" fill="#fff"/>'),
      V(4, 2.5, 92, 16, '<svg viewBox="0 0 92 16" xmlns="http://www.w3.org/2000/svg"><g fill="{t1}" stroke="#111" stroke-width=".6">' +
        '<circle cx="8" cy="8" r="7.2"/><circle cx="23" cy="8" r="7.2"/><circle cx="38" cy="8" r="7.2"/><circle cx="53" cy="8" r="7.2"/><circle cx="68" cy="8" r="7.2"/><circle cx="83" cy="8" r="7.2"/></g>' +
        '<text x="46" y="12.2" font-size="12" text-anchor="middle" style="font-family:\'Wax Block\';font-weight:700;letter-spacing:4.3px" fill="#fff" stroke="#111" stroke-width=".7" paint-order="stroke" textLength="84" lengthAdjust="spacing">{TM}</text></svg>'),
      sv(5, 21, 90, 107, '<rect x="2" y="2" width="86" height="103" rx="4" fill="none" stroke="#111" stroke-width="2.6"/><path d="M33 2Q36 7 45 7Q54 7 57 2" fill="#fff" stroke="#111" stroke-width="1.4"/>'),
      S(46, 102, 40, 14, { c: '#1d1d1d', z: 7 }), T('NM', 6, 128.5, 88, 8, { f: 'pag', z: 5.8, c: '#111', al: 'c', up: 1, ls: '.04em' }), M(43, 21.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2009: a pale gray border, the photograph in a team-colored line with a blue fade along its left, the team's
  // mark in a tilted silver square at the lower right, the team's name small over the name in spaced capitals ─────
  def('topps', 2009, { bg: 'linear-gradient(160deg,#ecebe8,#dcdad6)', ph: P(5, 5, 90, 125, { b: '0 0 0 .4cqw #fff, 0 0 0 .8cqw t1' }),
    L: [B(5, 5, 6, 125, { bg: 'linear-gradient(90deg,rgba(40,90,170,.5),transparent)' }), B(5, 5, 90, 5, { bg: 'linear-gradient(180deg,rgba(40,90,170,.4),transparent)' }),
      sv(5, 113, 90, 17, '<path d="M0 17V7Q24 1 56 3Q74 4 90 0V17Z" fill="#141b27" opacity=".92"/><path d="M0 7Q24 1 56 3Q74 4 90 0" fill="none" stroke="{t1}" stroke-width=".7"/><path d="M0 4L8 0H0Z" fill="{t1}"/>'),
      B(76, 108, 16, 16, { bg: 'linear-gradient(135deg,#f2f3f5,#9ea3ab)', rot: 45, sh: '0 0 0 .4cqw #fff, 0 .6cqw 1cqw rgba(0,0,0,.4)' }), G(77.5, 109.5, 13, 13, { kind: 'primary' }),
      T('TM', 46, 119.5, 30, 4, { f: 'blk', z: 2.6, c: '#fff', al: 'r', up: 1 }), T('NM', 12, 122.5, 66, 7, { f: 'pag', z: 5.6, c: '#c9ccd2', al: 'c', up: 1, ls: '.05em', sh: '0 .2cqw 0 #000' }),
      T('ps', 6.5, 124.5, 8, 5, { f: 'blk', z: 2.8, c: '#ddd' }), M(77.5, 7, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2010: white borders, a team-colored swoosh curving down the photograph's left edge into its foot, the team's
  // mark large at the lower left, the name in foil block capitals along the foot ──────────────────────────────────
  def('topps', 2010, { bg: WH, ph: P(4, 4, 92, 126, {}),
    L: [sv(4, 4, 92, 126, '<path d="M0 0H6Q2 60 10 100Q16 118 40 126H0Z" fill="{t1}"/><path d="M6 0Q2 60 10 100Q16 118 40 126" fill="none" stroke="{t2}" stroke-width="1.2"/><path d="M0 116H92V126H0Z" fill="{t1}" opacity=".9"/>'),
      G(6, 98, 40, 22, { kind: 'primary' }), T('ps', 6, 124, 8, 5, { f: 'blk', z: 3.2, c: '#fff' }),
      sv(14, 119.5, 80, 10, foilG('f10', '#f5f6f8', '#6a707a', '#cfd4db') + tx('{NM}', 78, 8.6, 9, { f: ANTON, w: 400, a: 'end', c: 'url(#f10)', sk: '#000', sw: .45, ls: '.02em' })),
      M(6.5, 6.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2011: white borders, a curved team-colored ribbon across the lower left with the name in block capitals and
  // the position under it, the team's mark in a ringed circle at the lower right ─────────────────────────────────
  def('topps', 2011, { bg: WH, ph: P(3.5, 3.5, 93, 133, {}),
    L: [sv(2, 110, 76, 28, '<path d="M0 12Q38 0 76 5L74 16Q38 11 2 22Z" fill="{t1}" stroke="#fff" stroke-width=".9"/><path d="M2 22Q38 11 74 16L72 26Q38 21 3 28Z" fill="#f4f4f2" stroke="{t1}" stroke-width=".4"/>'),
      T('NM', 5, 113, 66, 9, { f: 'pag', w: 800, z: 6, c: '#fff', rot: -7, up: 1 }), T('PF', 14, 126.5, 52, 5, { f: WIDE, w: 500, z: 3.2, c: '#444', rot: -5, al: 'c', up: 1, ls: '.08em' }),
      B(68, 103, 29, 29, { bg: '#fff', rd: 50, sh: '0 0 0 1.4cqw t1, 0 0 0 1.8cqw #fff, 0 .4cqw 1cqw rgba(0,0,0,.4)' }), G(71.5, 106.5, 22, 22, { kind: 'primary' }), M(5, 5.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2012: a pale border with a thin team-colored line round the photograph, the team's mark at the lower left in a
  // white disc, two curved bands rising to the right: the first name dark on the team's second color, the last name
  // light on black, thin black arcs over them ──────────────────────────────────────────────────────────────────────
  def('topps', 2012, { bg: '#f1efea', ph: P(5, 5, 90, 129, { b: '0 0 0 .55cqw t2' }),
    L: [sv(5, 108, 90, 26, '<path d="M10 9Q34 4 60 5Q74 6 80 11Q82 14 76 17Q70 16 60 16H12Z" fill="{t2}"/>' +
        '<path d="M8 17H62Q72 17 76 19Q80 22 74 26H8Z" fill="#1a1a1a"/>' +
        '<path d="M0 8Q30 0 62 2Q80 3 90 12" fill="none" stroke="#1a1a1a" stroke-width=".8"/><path d="M2 5Q32 -2 64 0Q82 1 90 8" fill="none" stroke="#1a1a1a" stroke-width=".4"/>'),
      B(3, 114, 17, 20, { bg: '#fff', rd: '40%', sh: '0 0 0 .5cqw #1a1a1a' }), G(4.5, 116, 14, 16, { kind: 'primary' }),
      T('FN', 20, 115.5, 50, 6.5, { f: WIDE, w: 700, z: 4.4, c: '#1a1a1a', up: 1, ls: '.14em', al: 'c' }),
      T('LN', 18, 125, 52, 8, { f: WIDE, w: 600, z: 4.8, c: '#dcdcdc', up: 1, ls: '.16em', al: 'c' }),
      M(6.5, 8, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2013: white borders, the photograph in a thin team-colored line, a team-colored swoosh rising across the foot
  // to the right, the name in block capitals under it, the team's mark at the lower right ────────────────────────
  def('topps', 2013, { bg: WH, ph: P(4.5, 4.5, 91, 121, { b: '0 0 0 .4cqw t1' }),
    L: [sv(4, 92, 92, 36, '<path d="M0 0V34H70Q20 33 6 20Q1 13 0 0Z" fill="#fff"/>' +
        '<path d="M.5 6Q2 24 22 29Q40 33 70 31.5Q34 29 18 22Q6 16 .5 6Z" fill="{t1}"/>' +
        '<path d="M3 15Q8 25 22 28" fill="none" stroke="#9a9a9a" stroke-width=".7"/>' +
        '<path d="M14 27L22 26.5L19 29Z" fill="#8c8c8c"/>'),
      T('NM', 4, 126.5, 70, 7, { f: WIDE, w: 700, z: 4.3, c: '#1d1d1d', up: 1 }), G(71, 111, 25, 25, { kind: 'primary' }), M(77.5, 8, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2014: white borders, the photograph's foot cut by a curve, the team's name spaced out down the right edge,
  // the team's mark at the lower left, the name at the lower right under the position in an oval ─────────────────
  def('topps', 2014, { bg: WH, ph: P(5, 5, 90, 120, { b: '0 0 0 .5cqw t1' }),
    L: [B(88, 34, 5.5, 62, { bg: 't2' }), T('TM', 30, 62, 120, 5.5, { f: WIDE, w: 600, z: 3.2, c: '#fff', rot: 90, al: 'c', ls: '.5em', up: 1 }),
      sv(4, 96, 92, 41, '<path d="M0 22Q46 36 92 8V41H0Z" fill="#fff"/><path d="M0 20Q44 36 92 6L92 10Q46 38 0 24Z" fill="{t2}"/>'),
      G(4, 104, 25, 25, { kind: 'primary' }),
      B(55, 120, 15, 4.6, { bg: '#666', rd: 50 }), T('ps', 55, 120, 15, 4.6, { f: WIDE, w: 600, z: 2.8, c: '#fff', al: 'c' }),
      T('NM', 26, 126, 69, 7, { f: WIDE, w: 500, z: 4.4, c: '#444', al: 'r', up: 1 }), M(6.5, 8.5, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2015: the photograph full to the card's edge inside a team-colored border cracked like old paint, the name and
  // team at the lower left on a dark fade, the position in a disc and the team's mark in a ringed disc at the right ─
  def('topps', 2015, FULL([B(0, 0, 100, 140, { bg: 'transparent', sh: 'inset 0 0 0 2.6cqw t1, inset 0 0 .4cqw 3cqw rgba(0,0,0,.4)' }),
    B(0, 0, 100, 140, { bg: 'repeating-linear-gradient(37deg,transparent 0 1.1cqw,rgba(255,255,255,.18) 1.1cqw 1.3cqw),repeating-linear-gradient(-51deg,transparent 0 1.7cqw,rgba(0,0,0,.2) 1.7cqw 1.9cqw)', cp: 'polygon(0 0,100% 0,100% 100%,0 100%,0 0,2.6% 1.9%,2.6% 98.1%,97.4% 98.1%,97.4% 1.9%,2.6% 1.9%)' }),
    B(2.6, 112, 94.8, 25.4, { bg: 'linear-gradient(0deg,rgba(0,0,0,.75),transparent)' }),
    T('NM', 6, 118.5, 58, 7.5, { f: 'hvy', z: 5.2, c: '#fff', up: 1, sh: '0 .2cqw .5cqw rgba(0,0,0,.6)' }), T('FT', 6, 126, 58, 5, { f: 'hvy', z: 3, c: '#fff', up: 1 }),
    B(64, 119, 8, 8, { bg: '#111', rd: 50, sh: '0 0 0 .4cqw #fff' }), T('ps', 64, 119, 8, 8, { f: 'blk', z: 3, c: '#fff', al: 'c' }),
    B(74, 112, 20, 20, { bg: '#fff', rd: 50, sh: '0 0 0 1cqw t1' }), G(76, 114, 16, 16, { kind: 'primary' })], M(7, 5.5, 14.5, 6.5)));
  // ── 2016: the photograph full to the edge, a team-colored wedge with the team's mark at the lower left, a smoky
  // gray band across the foot with the first name small and the last name in block capitals, the position at its
  // right ───────────────────────────────────────────────────────────────────────────────────────────────────────
  def('topps', 2016, FULL([B(0, 118, 100, 22, { bg: 'linear-gradient(0deg,rgba(255,255,255,.95) 20%,rgba(255,255,255,0))' }),
    sv(0, 92, 100, 48, '<path d="M0 0L36 48H0Z" fill="#1d1f22"/><path d="M0 4L33 48H29L0 9Z" fill="{t1}"/><path d="M0 12L27 48H24L0 16Z" fill="#9aa0a6" opacity=".7"/>' +
      '<path d="M26 26H84L80 36H30Z" fill="{t1}"/><path d="M26 26H84L83 28.5H27.5Z" fill="#fff" opacity=".3"/><path d="M30 36H80" stroke="#fff" stroke-width=".4" opacity=".6"/>'),
    B(3, 113, 23, 23, { bg: '#fff', rd: 50, sh: '0 0 0 .8cqw t1, 0 .4cqw 1cqw rgba(0,0,0,.45)' }), G(5, 115, 19, 19, { kind: 'primary' }),
    T('FN', 32, 118.5, 40, 4.5, { f: 'hvy', z: 2.8, c: '#fff', up: 1 }), T('LN', 32, 121.5, 46, 7, { f: 'hvy', z: 5.2, c: '#fff', up: 1 }),
    T('ps', 74, 120, 14, 8, { f: 'hvy', z: 4, c: '#fff', al: 'r' }), T('FT', 34, 129, 50, 4.5, { f: 'hvy', z: 2.8, c: '#666', it: 1, up: 1 })], M(6.5, 5.5, 14, 6.5)));
  // ── 2017: the photograph full to the edge, a white ribbon rising across the foot to the right edged in the team's
  // color, the team's mark in a disc at its left end, the name in white on its dark middle and the team in gray ───
  def('topps', 2017, FULL([sv(0, 96, 100, 44, '<path d="M0 30L100 2V44H0Z" fill="#d9dadc"/><path d="M0 34L100 6V44H0Z" fill="#c4c6c9" opacity=".6"/>' +
      '<path d="M0 29L100 1" stroke="#fff" stroke-width="1"/><path d="M30 21.6L100 3V11L30 29.6Z" fill="{t1}"/><path d="M30 21.6L100 3" stroke="#fff" stroke-width=".5"/>'),
    B(8, 118, 19, 19, { bg: '#fff', rd: 50, sh: '0 0 0 .5cqw #9a9a9a, 0 .3cqw .8cqw rgba(0,0,0,.35)' }), G(9.5, 119.5, 16, 16, { kind: 'primary' }), T('ps', 1.5, 126, 7, 5, { f: 'hvy', z: 2.8, c: '#666' }),
    T('NM', 30, 108.6, 68, 7.5, { f: 'hvy', z: 4.4, c: '#fff', rot: -14.8, al: 'c', up: 1 }), T('FT', 30, 116.4, 66, 5, { f: 'hvy', z: 2.8, c: '#6a6a6a', rot: -14.8, al: 'c', up: 1 })], M(83, 7.5, 13.5, 6)));
  // ── 2018: the photograph full to the edge, a team-colored wave of light across the foot, the team's mark at its
  // left, the name in white capitals with the position at the right and the team in small capitals under it ─────
  def('topps', 2018, FULL([B(22, 116.5, 76, 8.5, { bg: 'linear-gradient(90deg,rgba(8,12,22,.88),rgba(8,12,22,.5) 80%,rgba(8,12,22,0))' }),
    B(22, 125, 56, 5.5, { bg: 'linear-gradient(90deg,rgba(255,255,255,.92),rgba(255,255,255,.6) 60%,rgba(255,255,255,0))' }),
    sv(0, 100, 100, 40, '<path d="M0 30Q14 12 40 14Q70 16 96 22Q66 20 40 20Q16 20 4 36Z" fill="{t1}" opacity=".9"/>' +
      '<path d="M0 34Q20 14 52 17Q76 19 99 24" fill="none" stroke="#b8f1ff" stroke-width="1.1" opacity=".95"/><path d="M2 38Q22 20 50 21" fill="none" stroke="#fff" stroke-width=".5" opacity=".8"/>'),
    G(1, 102, 26, 30, { kind: 'primary' }), T('NM', 26, 117, 58, 8, { f: "'Wax F Archivo Narrow'", w: 700, z: 5.4, c: '#fff', it: 1, up: 1 }), T('ps', 82, 117, 14, 8, { f: "'Wax F Archivo Narrow'", w: 700, z: 4, c: '#fff', al: 'r', it: 1 }),
    T('FT', 26, 125.4, 50, 5, { f: "'Wax F Archivo Narrow'", w: 700, z: 3.4, c: 't1', it: 1, up: 1 })], M(83, 2.5, 13.5, 6)));
  // ── 2019: the photograph full to the edge in a fading white frame, a white fade at the foot with the last name
  // in large translucent capitals, the first name under it, the team's mark at the lower right ────────────────────
  def('topps', 2019, FULL([B(0, 0, 100, 140, { bg: 'transparent', sh: 'inset 0 0 1.4cqw 2.6cqw #fff' }),
    B(0, 104, 100, 36, { bg: 'linear-gradient(0deg,#fff 30%,rgba(255,255,255,.75) 55%,transparent)' }),
    B(93, 4, .8, 128, { bg: 't1' }), B(95, 4, .8, 128, { bg: 't2' }),
    T('LN', 4, 114.5, 68, 12, { f: 'hvy', z: 8.4, c: 'rgba(196,200,206,.95)', up: 1 }), T('FN', 9, 123.6, 40, 5, { f: 'hvy', z: 3.6, c: 't1', up: 1 }),
    B(3, 129.2, 92, .5, { bg: 't1' }), B(3, 129.2, 28, 1.6, { bg: 't1' }), T('ps', 30, 130.6, 10, 4.6, { f: 'hvy', z: 2.7, c: '#e2232e', al: 'r' }), B(41, 131.4, .35, 3, { bg: 't1' }),
    T('FT', 42.5, 130.6, 54, 4.6, { f: 'hvy', z: 2.7, c: 't1', up: 1 }),
    G(72, 108, 20, 21, { kind: 'primary' })], M(74.5, 4.5, 14.5, 6.5)));
  // ── 2020: the photograph full to the edge, a white column standing up the right side with the name running up it
  // in a team-colored band and the team's mark at its foot ─────────────────────────────────────────────────────
  def('topps', 2020, FULL([sv(70, 0, 30, 140, '<path d="M18 0H30V140H6V60Q6 40 18 30Z" fill="#fff" opacity=".96"/><path d="M14 64H24V112H14Z" fill="{t1}"/><path d="M18 0V30Q6 40 6 60" fill="none" stroke="#d0d0d0" stroke-width=".8"/>'),
    T('NM', 61, 85, 48, 8, { f: 'blk', z: 5, c: '#fff', rot: -90, al: 'c', up: 1 }), T('FT', 67, 85, 48, 5, { f: 'blk', z: 2.8, c: '#777', rot: -90, al: 'c', up: 1 }),
    G(76, 114, 22, 22, { kind: 'primary' })], M(5.5, 4, 14, 6.5)));
  // ── 2021: white borders, the photograph with rounded corners in a fine line, angled stripes in the team's colors
  // across both lower corners, the name along the right-hand stripe, the team's mark at the lower right ──────────
  def('topps', 2021, { bg: WH, ph: P(5, 5, 90, 128, { s: 'rd', b: '0 0 0 .35cqw #aaa' }),
    L: [sv(0, 80, 100, 60, '<path d="M0 22L22 10V16L0 28Z" fill="{t1}"/><path d="M0 30L22 18V22L0 34Z" fill="{t2}"/>' +
      '<path d="M44 60L100 24V34L60 60Z" fill="{t1}"/><path d="M62 60L100 36V42L72 60Z" fill="{t2}"/><path d="M40 56L100 18" stroke="#fff" stroke-width="1"/>'),
      T('NM', 50, 112, 44, 6, { f: 'blk', z: 4, c: '#fff', rot: -32, al: 'c', up: 1 }), G(76, 116, 18, 18, { kind: 'primary' }), M(74.5, 7.5, 14.5, 14.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2022: white borders, the photograph inside a frame that curves round the foot, the team's mark in a disc at
  // the lower left, the name on a team-colored plate (the first name lighter), the team's name small under it ────
  def('topps', 2022, { bg: WH, ph: P(5, 5, 90, 126, { s: 'rd', b: '0 0 0 .4cqw t1' }),
    L: [B(5, 100, 90, 31, { bg: 'linear-gradient(0deg,#fff 15%,rgba(255,255,255,0))', rd: '0 0 2.2cqw 2.2cqw' }),
      sv(3, 112, 94, 26, '<path d="M14 12.5H88Q94 12.5 94 17V20.5H14Z" fill="#7d8796"/><path d="M14 12.5H88Q94 12.5 94 17V15H14Z" fill="#a9b1bd"/><path d="M14 12.5H88Q94 12.5 94 17" fill="none" stroke="{t1}" stroke-width=".9"/><path d="M14 16.5H93" stroke="#fff" stroke-width=".35" opacity=".7"/>'),
      G(2, 110, 24, 24, { kind: 'primary' }),
      sv(26, 124.2, 68, 8, '<text x="2" y="5.9" font-size="5" data-fit="64" style="font-family:' + WIDE + ';font-weight:800" fill="#fff"><tspan style="font-weight:400">{FN} </tspan>{LN}</text>'),
      T('FT', 28, 132, 60, 4, { f: 'blk', z: 2.8, c: '#555', up: 1, it: 1 }), M(7.5, 6, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2023: white borders, the photograph in a team-colored line, a head shot in a disc and the team's name at the
  // lower left, a white plate across the foot with the name, the position in a tilted square at the right ─────────
  def('topps', 2023, { bg: WH, ph: P(3.5, 3.5, 93, 128, { b: '0 0 0 .45cqw t1' }),
    L: [sv(3.5, 104, 93, 32, '<path d="M0 10H60L66 18H93V32H0Z" fill="{t1}" opacity=".9"/>'), I(5, 107, 22, 22, { s: 'circle', pos: '50% 10%', zm: 2.2, sh: '0 0 0 .6cqw #fff' }),
      T('FT', 28, 113, 34, 6, { f: 'blk', z: 3.8, c: 'i1', up: 1, it: 1 }),
      B(10, 128, 72, 7.5, { bg: 'linear-gradient(180deg,#3a3d42,#1c1e21)', cp: 'polygon(4% 0,100% 0,96% 100%,0 100%)', sh: '0 0 0 .3cqw #bbb' }), T('NM', 12, 128, 68, 7.5, { f: 'hvy', z: 4.4, c: '#fff', al: 'c', up: 1, ls: '.06em' }),
      B(84, 118, 11, 11, { bg: '#fff', rot: 45, sh: '0 0 0 .5cqw #999' }), T('ps', 84, 118, 11, 11, { f: 'blk', z: 4, c: '#1d1d1d', al: 'c' }), M(79, 6, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2024 and 2025: no picture of these sets could be read here, so each is drawn from memory as its own design ──
  // 2024: the photograph full to the edge, a dark fade across the top, the team's name in hollow team-colored
  // capitals and the name in white block capitals on a dark band at the foot, the team's mark at the lower left
  def('topps', 2024, FULL([B(0, 0, 100, 20, { bg: 'linear-gradient(180deg,rgba(0,0,0,.7),transparent)' }),
    B(0, 110, 100, 30, { bg: 'linear-gradient(0deg,rgba(10,10,14,.92) 30%,transparent)' }),
    sv(24, 112, 74, 12, tx('{TM}', 72, 10, 10, { f: 'blk', a: 'end', c: 'none', sk: '{t2}', sw: .5, ls: '.04em' })),
    G(4, 114, 20, 20, { kind: 'primary' }), T('NM', 26, 124, 70, 8, { f: 'blk', z: 6, c: '#fff', al: 'r', up: 1 }), T('ps', 26, 132, 70, 4.5, { f: 'blk', z: 3, c: '#bbb', al: 'r', up: 1 })],
    M(6.5, 4.5, 14.5, 6.5), { sure: 'c', note: 'drawn from memory: no picture of the set could be read' }));
  // 2025: the photograph full to the edge, a team-colored band slanting across the foot with the name in white, the
  // team's mark in a white disc at its left end, the team's name small under the name
  def('topps', 2025, FULL([sv(0, 108, 100, 32, '<path d="M0 12L100 4V32H0Z" fill="{t1}"/><path d="M0 9L100 1V4L0 12Z" fill="{t2}"/>'),
    B(4, 110, 22, 22, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw t2' }), G(6, 112, 18, 18, { kind: 'primary' }),
    T('NM', 29, 118, 66, 8, { f: 'blk', z: 6, c: 'i1', up: 1 }), T('FT', 29, 127, 50, 5, { f: 'blk', z: 3.2, c: 'i1', up: 1, o: .85 }), T('ps', 82, 127, 14, 5, { f: 'blk', z: 3.4, c: 'i1', al: 'r' })],
    M(79, 5, 14.5, 6.5), { sure: 'c', note: 'drawn from memory: no picture of the set could be read' }));
})(typeof window !== 'undefined' ? window : globalThis);
