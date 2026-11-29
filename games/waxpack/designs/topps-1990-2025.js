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
  var ARCI = "'Wax F T9 Archivo'", ARCC = "'Wax F T9 Archivo Cond'", ARCB = "'Wax F T9 Archivo Black'", CAVB = "'Wax F T9 Caveat Brush'", CPR = "'Wax F T9 Courier Prime'", ANTON = "'Wax F Anton'", MARK = "'Wax F Permanent Marker'", WIDE = "'Wax F Archivo Expanded'";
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
  // Topps' All-Star Rookie cup (1987-1990, 2005, 2016 base cards), drawn: a gold bowl on a stem over a plinth with its words
  var CUP90 = '<svg viewBox="0 0 20 28" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cupg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a6a12"/><stop offset=".45" stop-color="#ffe27a"/><stop offset="1" stop-color="#a8761a"/></linearGradient></defs>' +
    '<path d="M2 2H18Q18 10 12 11.4V14.6H14.6V16.4H5.4V14.6H8V11.4Q2 10 2 2Z" fill="url(#cupg)" stroke="#3a2808" stroke-width=".45"/><ellipse cx="10" cy="2.4" rx="8" ry="1.4" fill="#ffefa8" stroke="#3a2808" stroke-width=".35"/>' +
    '<path d="M3.4 16.6H16.6V27H3.4Z" fill="#f2c62a" stroke="#3a2808" stroke-width=".45"/><text x="10" y="21" font-size="3.2" text-anchor="middle" style="font-family:\'Wax F T9 Archivo Black\';font-weight:900" fill="#1d1d1d">TOPPS</text>' +
    '<text x="10" y="24.6" font-size="1.7" text-anchor="middle" style="font-family:\'Wax F T9 Archivo Black\';font-weight:900" fill="#1d1d1d">ALL-STAR ROOKIE</text></svg>';
  // the cup of 2005 on: the bowl on a red plinth with a gold plate
  var CUP05 = CUP90.replace('fill="#f2c62a"', 'fill="#b8261e"').replace('fill="#1d1d1d">TOPPS', 'fill="#f2c62a">TOPPS').replace('fill="#1d1d1d">ALL-STAR', 'fill="#f2c62a">ALL-STAR');
  // the gold ROOKIE CARD shield of 2006
  var RK06 = '<svg viewBox="0 0 14 12" xmlns="http://www.w3.org/2000/svg"><path d="M.6 .6H13.4V7.6L7 11.4L.6 7.6Z" fill="#d9b24a" stroke="#4a3208" stroke-width=".45"/>' +
    '<text x="7" y="4.6" font-size="3.2" text-anchor="middle" style="font-family:\'Wax F T9 Archivo Black\';font-weight:900" fill="#fff" stroke="#4a3208" stroke-width=".25" paint-order="stroke">ROOKIE</text>' +
    '<text x="7" y="8.2" font-size="3" text-anchor="middle" style="font-family:\'Wax F T9 Archivo Black\';font-weight:900" fill="#fff" stroke="#4a3208" stroke-width=".25" paint-order="stroke">CARD</text></svg>';
  // the RC logo of 2006 on: a white shield with RC over the league's batter silhouette
  var RC = function (x, y, w, h) { return V(x, y, w, h, '<svg viewBox="0 0 12 14" xmlns="http://www.w3.org/2000/svg"><path d="M.6 .6H11.4V9.4L6 13.4L.6 9.4Z" fill="#fff" stroke="#1d1d1d" stroke-width=".5"/>' +
    '<text x="6" y="6" font-size="4.6" text-anchor="middle" style="font-family:\'Wax F T9 Archivo Black\';font-weight:900" fill="#1d1d1d">RC</text><path d="M2 7.2H10V9.6L6 12.4L2 9.6Z" fill="#1f3f8a"/><path d="M6 7.2H10V9.6L6 12.4Z" fill="#c8102e"/>' +
    '<circle cx="6.6" cy="8.2" r=".55" fill="#fff"/><path d="M6.4 8.8L5.4 11M6.4 8.8L7.6 10.6M6 9.4L4.4 8.6" stroke="#fff" stroke-width=".35"/><text></text></svg>', { when: 'rc' }); };
  var FULL = function (L, k, o) { return Object.assign({ bg: '#fff', ph: P(0, 0, 100, 140, { f: 'saturate(1.08) contrast(1.04)' }), L: L.concat([k]), bk: bk('white', {}), sure: 'b', tex: 'gloss' }, o || {}); };

  // ── 1990: two-color borders in halftone (a dark color solid at the upper left, breaking into dots of a light color
  // along the top and down the left, the dark color's dots thickening down the right and across the foot), a beveled
  // frame (the first color on top and at the left, yellow at the right and the foot), the team's name in wide italic
  // capitals with a larger first letter over the photograph, the name on a slanted plate at the foot. Each card a fixed
  // pair of colors, not the team's: [dark, light, frame, name and plate]
  // the 1990 schemes as named inks: dk the border's solid color, lt its dots, fr the frame's top and left, br its right
  // and foot, tm the team's name, pl the name plate, nk the name's ink. Seen on real cards: SEA (Griffey), ATL (Justice),
  // TOR, SDN, NYA, SLN, MIN and CHA (archive.org's 1990 Topps scans, item 006-frank-thomas-1990-topps-nnof-psa-10); the other clubs take one of the set's other schemes by team
  var S90 = function (dk, lt, fr, br, tm, pl, nk) { return { dk: dk, lt: lt, fr: fr, br: br, tm: tm, pl: pl, nk: nk }; };
  var C90 = { SEA: S90('#2a4fae', '#8ec6ee', '#2a4fae', '#f6d21c', '#ea6527', '#ea6527', '#111'),
    ATL: S90('#e0342a', '#f6d84a', '#e0342a', '#f6d21c', '#2a5fc8', '#5ec3ee', '#1d3f9a'),
    TOR: S90('#ea7a2a', '#f4e2c0', '#3a5fc0', '#3a5fc0', '#ea7a2a', '#ea7a2a', '#fff'), SDN: S90('#e0582a', '#f4e2c0', '#e0582a', '#d8342a', '#2a6fd0', '#5ec3ee', '#1d3f9a'),
    NYA: S90('#ea7a2a', '#f6e14a', '#2a4fae', '#2a4fae', '#f6e14a', '#f6e14a', '#111'), SLN: S90('#e0582a', '#f4e2c0', '#d8342a', '#5aa83a', '#fff', '#fff', '#111'),
    MIN: S90('#ea7a2a', '#f4e2c0', '#d8342a', '#d8342a', '#fff', '#fff', '#111'), CHA: S90('#ea7a2a', '#e8442a', '#ea7a2a', '#f6d21c', '#3ab0e8', '#3ab0e8', '#111'),
    _: [S90('#168a46', '#f3a3c6', '#168a46', '#f6d21c', '#d93a8a', '#d93a8a', '#111'), S90('#f08a1c', '#83c9ef', '#1d3f9a', '#f6d21c', '#1d3f9a', '#83c9ef', '#1d3f9a'),
      S90('#6c3aa0', '#f4d84a', '#6c3aa0', '#f6d21c', '#e23b2e', '#e23b2e', '#fff'), S90('#d23d8c', '#9fd97a', '#1a8a46', '#f6d21c', '#1a8a46', '#9fd97a', '#111'),
      S90('#2a4fae', '#8ec6ee', '#2a4fae', '#f6d21c', '#ea6527', '#ea6527', '#111'), S90('#e0342a', '#f6d84a', '#e0342a', '#f6d21c', '#2a5fc8', '#5ec3ee', '#1d3f9a'),
      S90('#1aa3b8', '#f6e07a', '#1aa3b8', '#f6d21c', '#e0342a', '#f6d84a', '#111')] };
  def('topps', 1990, { bg: 'pk.lt', pal: C90, ph: P(8.6, 8.2, 82.6, 123.5, { b: '0 0 0 .35cqw #111', f: 'saturate(1.12) contrast(1.06)' }),
      L: [B(0, 0, 100, 140, { bg: 'radial-gradient(circle,pk.dk 42%,transparent 47%) 0 0/1.25cqw 1.25cqw', cp: 'polygon(94.4% 0,100% 0,100% 100%,0 100%,0 96.4%,94.4% 96.4%)' }),
        B(20, 0, 74.4, 4.2, { bg: 'radial-gradient(circle,#fff 38%,transparent 44%) 0 0/1.25cqw 1.25cqw', o: .75 }),
        B(0, 12, 5.3, 123, { bg: 'radial-gradient(circle,#fff 38%,transparent 44%) 0 0/1.25cqw 1.25cqw', o: .75 }),
        B(0, 0, 100, 140, { bg: 'pk.dk', cp: 'polygon(0 0,20% 0,20% 4.2%,5.3% 4.2%,5.3% 12%,0 12%)' }),
        B(5.3, 5.9, 89.1, 129.1, { bg: 'pk.fr', sh: '0 0 0 .3cqw #111', zi: 0 }),
        B(5.3, 5.9, 89.1, 129.1, { bg: 'pk.br', zi: 0, cp: 'polygon(96.6% 0,100% 0,100% 100%,3.6% 100%,3.6% 98%,96.6% 98%)' }),
        T('{TM0}{TM1}', 8, 6.6, 76, 9.4, { f: WIDE, w: 800, it: 1, z: 7.4, c: 'pk.tm', ls: '-.02em', rz: [1.5], kl: { w: .28, c: '#111' }, ts: '.35cqw .35cqw 0 #111' }),
        B(20, 123.4, 72, 8.2, { bg: 'pk.pl', sh: '0 0 0 .3cqw #111', cp: 'polygon(3% 0,100% 0,98.6% 100%,0 100%)' }),
        T('NM', 24, 123.4, 64.5, 8.2, { f: ARCC, w: 900, it: 1, z: 6.2, c: 'pk.nk', al: 'r', up: 1, ls: '.06em' }),
        V(5, 104, 20, 28, CUP90, { when: 'asr' }), M(75.5, 10.5, 13.5, 7)],
      bk: bk('gray', { st: '#e7b24f', ink: '#1d1d1d', hd: '#2b2b2b' }), sure: 'a', note: 'two-color halftone borders, the scheme by team (eight clubs as seen; the rest from the set\'s schemes); the All-Star Rookie cup on a player of the Topps All-Star Rookie team' });
  // ── 1991: the fortieth year: white border, a team-colored frame with a red line inside, the team's mark on a
  // pennant at the photograph's lower right, the position and name in a dark band along the foot ──────────────────
  def('topps', 1991, { bg: WH, ph: P(8.5, 6.5, 83, 116, { b: '0 0 0 .5cqw #c8202e, 0 0 0 1.1cqw #f4f4f4, 0 0 0 2.1cqw t1, 0 0 0 2.4cqw #111' }),
    L: [sv(37, 113.5, 57, 7.4, '<path d="M0 .4H56.6V7H0L4 3.7Z" fill="#1d2430"/><path d="M1.6 1.3H55.7V6.1H1.6L4.7 3.7Z" fill="#fff"/><path d="M3 2H55V5.4H3L5.3 3.7Z" fill="#f2c62a"/>' +
      '<circle cx="51.5" cy="3.7" r="1.2" fill="none" stroke="#8a6a12" stroke-width=".35"/><circle cx="51.5" cy="3.7" r=".45" fill="#8a6a12"/>'), G(43, 106, 40, 18, { kind: 'word' }),
      B(6.4, 124.5, 87.2, 8.6, { bg: 't1', sh: '0 0 0 .3cqw #111' }), T('ps', 9, 124.5, 16, 8.6, { f: 'pag', z: 4.6, c: '#f4f4f4', up: 1, ls: '.04em' }),
      T('NM', 26, 124.5, 63, 8.6, { f: 'pag', z: 5, c: '#f4f4f4', al: 'r', up: 1, ls: '.04em' }), M(3, 3.5, 22, 19.5)],
    bk: bk('gray', { st: '#d9c08a', hd: '#b3261e' }), sure: 'a', note: 'the fortieth year' });
  // ── 1992: white border, the photograph inside a ruled frame (a black line, then two in a pair of colors), the name
  // spaced out on a colored tab at the lower left and the team's name in script on a yellow plate beside it ─────────
  // the 1992 schemes: fr the frame, tb the name's tab, tn its ink, tm the team's plate, ti its ink. Seen: SEA (Randy
  // Johnson) and TEX (Ryan); the other clubs take one of the set's schemes by team
  var S92 = function (fr, tb, tn, tm, ti) { return { fr: fr, tb: tb, tn: tn, tm: tm, ti: ti }; };
  var C92 = { SEA: S92('#f08a1c', '#3a5fc8', '#dfe4f0', '#f6e21a', '#111'), TEX: S92('#8d9096', '#d8442c', '#e9e4da', '#2f55b4', '#fff'),
    _: [S92('#e23b2e', '#2b6fd6', '#e9eef8', '#1aa34a', '#fff'), S92('#1aa34a', '#7a3fa8', '#efe6f6', '#f6e21a', '#111'), S92('#2b6fd6', '#e23b2e', '#f6e6e4', '#f6e21a', '#111'),
      S92('#f08a1c', '#3a5fc8', '#dfe4f0', '#f6e21a', '#111'), S92('#8d9096', '#d8442c', '#e9e4da', '#2f55b4', '#fff'), S92('#7a3fa8', '#1aa34a', '#e8f4ea', '#f08a1c', '#111')] };
  def('topps', 1992, { bg: WH, pal: C92, ph: P(5.8, 5.4, 88.4, 127, { b: '0 0 0 .45cqw #111' }),
      L: [B(14, 7.6, 77, 1.3, { bg: '#fff', sh: '0 0 0 .4cqw #111' }), B(7.4, 15, 1.3, 104, { bg: '#fff', sh: '0 0 0 .4cqw #111' }), B(91.3, 15, 1.3, 104, { bg: '#fff', sh: '0 0 0 .4cqw #111' }),
        B(9.4, 9.6, 81.2, 118, { bg: 'transparent', sh: 'inset 0 0 0 .45cqw #111, inset 0 0 0 1.8cqw pk.fr, inset 0 0 0 2.2cqw #111' }),
        B(5.4, 119.6, 54.6, 8.6, { bg: 'pk.tb', rd: '0 1.6cqw 1.6cqw 0', sh: '0 0 0 .45cqw #111' }), T('NM', 8.5, 119.6, 50, 8.6, { f: 'cond', w: 600, z: 5.6, c: 'pk.tn', ls: '.16em', up: 1 }),
        B(51.4, 124.3, 42.6, 8.6, { bg: 'pk.tm', sh: '0 0 0 .45cqw #111' }), T('tm', 53, 124.3, 39, 8.6, { f: 'pag', w: 700, it: 1, z: 5.8, c: 'pk.ti', al: 'c' }), M(70.5, 11, 14, 6)],
      bk: bk('white', { st: '#e9e4d6' }), sure: 'a', note: 'the scheme by team (SEA and TEX as seen; the rest from the set\'s schemes)' });
  // ── 1993: white border, the photograph's foot cut by a dark ribbon with angled ends and red tails, the name
  // spaced out in white serif capitals on its red middle, the team's name in team-colored block capitals under it ─
  def('topps', 1993, { bg: WH, ph: P(5, 4.6, 90, 126.6, { f: 'saturate(1.1)' }),
    L: [sv(0, 110, 100, 24, '<path d="M5 15.2H95V21.6H5Z" fill="#fff"/><path d="M13 10.8H87L84.6 15.4H15.4Z" fill="#e8432c"/><path d="M15.4 15.4H84.6" stroke="#1d1d1d" stroke-width=".5"/>' +
      '<path d="M5 2.4H7.6L26.4 21.6H14.6L5 12Z" fill="#4a4a4c" stroke="#1d1d1d" stroke-width=".35"/><path d="M95 2.4H92.4L73.6 21.6H85.4L95 12Z" fill="#4a4a4c" stroke="#1d1d1d" stroke-width=".35"/>' +
      '<path d="M13 17.6h7.6M14.2 18.75h7.6M15.3 19.9h7.6M16.5 21.05h7.6M87 17.6h-7.6M85.8 18.75h-7.6M84.7 19.9h-7.6M83.5 21.05h-7.6" stroke="#e8432c" stroke-width=".7"/>'),
      T('NM', 18, 120.6, 64, 5, { f: 'pag', w: 700, z: 3.9, c: '#fff', al: 'c', ls: '.34em', up: 1, sh: 1 }), T('TM', 18, 125.6, 64, 5.8, { f: ARCB, w: 900, z: 4.7, c: 't1', al: 'c', up: 1 }), M(7.5, 6.5, 13.5, 6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1994: white border, a dark band at the foot with the team's name and the position, a team-green diamond
  // corner rising from it, the name in script with a black edge over the photograph's foot ────────────────────────
  def('topps', 1994, { bg: WH, ph: P(4.5, 3.5, 91, 123.1, { f: 'saturate(1.12) contrast(1.05)' }),
    L: [sv(0, 100, 100, 40, '<defs><linearGradient id="s94" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d939c"/><stop offset=".35" stop-color="#f6f7f9"/><stop offset=".62" stop-color="#5d626b"/><stop offset="1" stop-color="#c9ccd2"/></linearGradient>' +
      '<linearGradient id="b94" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd6e6"/><stop offset=".5" stop-color="#3b4a78"/><stop offset="1" stop-color="#aab4cc"/></linearGradient></defs>' +
      '<path d="M4.5 8L67 31L95.5 19.4V26.6H4.5Z" fill="#1e8a4c"/><path d="M4.5 26.6H95.5V33.6H4.5Z" fill="url(#s94)"/><path d="M4.5 26.6H95.5" stroke="#111" stroke-width=".45"/><path d="M4.5 33.6H95.5" stroke="#111" stroke-width=".3"/>' +
      '<path d="M4.5 6.2L67 29.2L95.5 17.6V19.4L67 31.2L4.5 8Z" fill="url(#b94)" stroke="#111" stroke-width=".25"/>'),
      sv(5, 111, 72, 14, tx('{nm}', 1.5, 10, 9.4, { f: 'scr', w: 700, c: '#fff', sk: '#111', sw: 1, tr: 'rotate(-1 1.5 10)' }).replace('<text ', '<text data-fit="68" ')),
      T('TM', 7, 126.6, 60, 7, { f: ARCB, w: 900, z: 4.1, c: '#1d1d1d' }), T('ps', 70, 126.6, 23, 7, { f: ARCB, w: 900, z: 4.1, c: '#1d1d1d', al: 'r' }), M(7.5, 5.5, 13, 6)],
    bk: bk('white', {}), sure: 'a', note: 'the field-green wedge on every card (seen on the White Sox and the Rangers)' });
  // ── 1995: a pale border torn ragged round the photograph, the name in a rough brush script, the position and
  // team spaced out in green small capitals along the foot ──────────────────────────────────────────────────────
  def('topps', 1995, { bg: 'radial-gradient(circle,rgba(120,90,40,.05) 0 .2cqw,transparent .3cqw) 0 0/.9cqw .9cqw,linear-gradient(160deg,#f4f0e4,#ece6d4 55%,#f2ede0)',
    ph: P(5.6, 4, 88.8, 123.4, { f: 'saturate(1.08) contrast(1.04)', torn: { s: 'lrtb', d: 2.2, n: 30 } }),
    L: [
      T('nm', 10, 119, 84, 12, { f: CAVB, z: 10.5, c: '#1d1d1d', w: 400, ls: '.03em' }),
      sv(5, 130, 90, 5.4, tx('{PS}\u2014{FT}', 45, 4.3, 4, { f: 'cond', w: 600, a: 'middle', c: '{t1}', ls: '.62em' }).replace('<text ', '<text data-fit="88" ')),
      M(76, 6.5, 14, 6)],
    bk: bk('white', {}), sure: 'a', note: 'the torn edge is the kit\'s tear, the same on every card of the year' });
  // ── 1996: the photograph to a thin white edge, the team's mark at the upper left, a second picture of the player
  // tinted silver-blue at the lower left, and a silver band with the name in foil capitals at the lower right ─────
  def('topps', 1996, { bg: WH, ph: P(2.4, 4.6, 94, 130.4, { f: 'saturate(1.08)' }),
    L: [G(6.5, 9.5, 19, 16, { kind: 'primary' }),
      sv(26, 120, 70.4, 9, '<defs><linearGradient id="b96" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fb0e4" stop-opacity=".5"/><stop offset=".22" stop-color="#4c5fae"/><stop offset="1" stop-color="#18205a"/></linearGradient>' +
        '<linearGradient id="h96" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
        '<path d="M0 0H70.4V9H0Z" fill="url(#b96)"/><path d="M0 0H70.4V9H0Z" fill="url(#h96)"/><path d="M0 .2H70.4" stroke="#c9d2f0" stroke-width=".3"/>'),
      I(9, 104, 24, 29, { cut: { bg: 'transparent', edge: 1 }, f: 'grayscale(1) sepia(.3) hue-rotate(185deg) saturate(3) brightness(1.2)', pos: '50% 30%', o: .9 }),
      sv(30, 120, 63, 9, foilG('f96t', '#8c93a3', '#16181e', '#5c6272') + tx('{NM}', 63, 7, 6.2, { f: ARCB, w: 900, a: 'end', c: 'url(#f96t)', ls: '.05em', sk: '#d9c992', sw: .3 })),
      M(17, 103.5, 14.5, 7.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1997: a team-colored border that fades into the photograph, the team's mark at the lower left of the picture,
  // the name in large foil capitals across the foot (the first name lighter) ─────────────────────────────────────
  def('topps', 1997, { bg: WH, ph: P(6.4, 5.5, 87, 114.5, { f: 'saturate(1.05)' }),
    L: [B(3.3, 2.8, 94, 133.8, { bg: 'linear-gradient(180deg,#2b8240,#1f6e33 50%,#287a3c)', sh: 'inset 0 0 0 .3cqw #164d24', zi: 0 }),
      B(6.4, 5.5, 87, 114.5, { bg: 'transparent', sh: 'inset 0 0 1.8cqw .7cqw #22753a, inset 0 0 0 .3cqw #22753a' }),
      G(8, 109.5, 20, 10.5, { kind: 'word' }),
      sv(5, 121, 90, 14, foilG('f97a', '#f4f6f8', '#5d646c', '#c7ccd2') + foilG('f97b', '#8b929a', '#0e1013', '#4a5058') +
        '<text x="45" y="11.6" font-size="9.4" text-anchor="middle" data-fit="70" style="font-family:' + ARCB + ';font-weight:900;letter-spacing:.06em" stroke="#0c0d0f" stroke-width=".35" paint-order="stroke">' +
        '<tspan fill="url(#f97a)">{FN}</tspan><tspan fill="url(#f97b)" stroke="#c8ccd2">{LN}</tspan></text>'),
      M(75.5, 9.5, 15, 7)],
    bk: bk('white', {}), sure: 'a', note: 'every 1997 card is bordered in green' });
  // ── 1998: a bronze border, the photograph in a thin black line, the name in gold foil capitals on a dark red
  // and blue band of half-tone rings at the foot ─────────────────────────────────────────────────────────────────
  def('topps', 1998, { bg: 'linear-gradient(160deg,#b89a56,#a8894a 50%,#b69853)', ph: P(10.4, 7.4, 83, 112.2, {}),
    L: [B(6, 5.7, 90, 118.6, { bg: 'linear-gradient(135deg,#e6dfca,#cfc6ab 50%,#e2dbc4)', sh: '0 0 0 .2cqw #8a7444', zi: 0 }),
      B(8.8, 7.4, 1.6, 113.8, { bg: '#111' }), B(8.8, 119.6, 84.6, 1.6, { bg: '#111' }),
      B(6, 125.4, 90, 9.9, { bg: 'radial-gradient(circle at 50% 50%,transparent 0 1.1cqw,t2 1.2cqw 1.6cqw,transparent 1.7cqw 2.1cqw,t2 2.2cqw 2.5cqw,transparent 2.6cqw) 2cqw 50%/9cqw 9.9cqw,t1', sh: '0 0 0 .2cqw #6b5020' }),
      B(9, 131.6, 82, 1.7, { bg: 'repeating-linear-gradient(90deg,#111 0 3.6cqw,transparent 3.6cqw 5.4cqw)' }),
      T('FT', 9, 131, 82, 2.8, { f: 'cond', w: 600, z: 2.3, c: '#d9c58a', al: 'c', ls: '1.1em', up: 1 }),
      sv(6, 125.4, 90, 7, foilG('f98', '#fff1b8', '#8a6420', '#f0d27a') + tx('{NM}', 45, 6.2, 6.8, { f: 'pag', a: 'middle', c: 'url(#f98)', ls: '.06em', sk: '#111', sw: .55 }).replace('<text ', '<text data-fit="84" ')),
      M(12.5, 110.5, 14.5, 7.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 1999: a bronze border, the photograph's left and foot edged in a gold line with a rounded corner, the name
  // spaced out up the left edge, the team's name in gold script at the lower right ───────────────────────────────
  def('topps', 1999, { bg: 'linear-gradient(160deg,#b9a05f,#ab9150 50%,#b79d5c)', ph: P(3.8, 4, 90.9, 131, { f: 'saturate(1.05)', cp: 'inset(0 round 0 0 0 6.5cqw)' }),
    L: [sv(7, 18, 84, 112, '<path d="M1 0V104Q1 111 8 111H82" fill="none" stroke="#d8bf74" stroke-width=".5"/><path d="M1.5 0V104Q1.5 110.5 8 110.5H82" fill="none" stroke="#5a4615" stroke-width=".25"/>'),
      sv(9, 19, 8, 46, tx('{NM}', 0, 0, 5, { f: ARCB, w: 900, c: '#e3cc86', ls: '.28em', sk: '#3b2e0d', sw: .25, tr: 'translate(6,46) rotate(-90)' }).replace('<text ', '<text data-fit="44" ')),
      sv(44, 120, 47, 8, foilG('f99', '#fff3c4', '#9a7224', '#f3d684') + tx('{FT}', 46, 6.4, 4.8, { f: 'pag', w: 700, it: 1, a: 'end', c: 'url(#f99)', sk: '#2b2008', sw: .4 }).replace('<text ', '<text data-fit="44" ')),
      M(7.5, 8.5, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2000: a tan border, a red band across the photograph's foot with TOPPS 2000, the position at its right, the
  // name in gold foil on a dark plate under it, the team's mark in a diamond at the left ───────────────────────────
  def('topps', 2000, { bg: 'linear-gradient(160deg,#aeaaa0,#9f9b91 50%,#aca89e)', ph: P(4, 3.8, 91, 130.6, {}),
    L: [sv(4, 113.8, 91, 20.8, '<defs><linearGradient id="g00" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e6b5e"/><stop offset=".5" stop-color="#4e4c42"/><stop offset="1" stop-color="#626055"/></linearGradient></defs>' +
        '<path d="M0 0H35Q36.4 0 36.4 1.4V9H0Z" fill="#d6402a"/><path d="M2.6 3.6H36.4V8.6H2.6Z" fill="url(#g00)"/><path d="M0 9H91V12.8H0Z" fill="#d6402a"/>' +
        '<path d="M0 12.8H17.4V20.8H0Z" fill="#d6402a"/><path d="M17.6 13H91V20.8H17.6Z" fill="url(#g00)"/><path d="M0 9H91" stroke="#f08a5a" stroke-width=".2"/>' +
        '<path d="M2.4 13.6h2.4M6.6 13.6h2.4M10.8 13.6h2.4" stroke="#3a1a10" stroke-width=".8"/>' +
        foilG('f00', '#e7c873', '#6a4a12', '#c9a24a') + tx('TOPPS 2000', 4.6, 7.8, 3.6, { f: ARCB, w: 900, c: '#3a3324', ls: '.14em' }) +
        tx('{PF}', 88.6, 11.8, 2.8, { f: ARCB, w: 900, a: 'end', c: '#4a2412', ls: '.14em' }) +
        tx('{NM}', 20.4, 19.4, 5.4, { f: ARCB, w: 900, c: 'url(#f00)', ls: '.14em', sk: '#1a1408', sw: .35 }).replace('<text ', '<text data-fit="67" ')),
      G(12, 99.4, 15.5, 13, { kind: 'primary' }), M(78.5, 8.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2001: the fiftieth year: dark green borders, the photograph with rounded corners in a gold line, a dark band
  // at the foot with the team's mark, the first name in small gold and the last name large in gold foil ───────────
  def('topps', 2001, { bg: 'linear-gradient(160deg,#21504b,#1a4440 60%,#204d48)', ph: P(5.9, 8.4, 87.5, 113.8, { cp: 'inset(0 round 0 4cqw 0 0)' }),
    L: [sv(4, 6, 92, 130, '<path d="M.6 .6H86Q91.4 .6 91.4 6V129.4H.6Z" fill="none" stroke="#c9a54e" stroke-width=".5"/><path d="M1.9 2.4V116.2" stroke="#c9a54e" stroke-width=".3"/>' +
        '<path d="M1.9 116.2H8Q10.4 112.6 14.6 112.6Q19 112.6 21.4 116.2H89.4V128H1.9Z" fill="#1d4844"/><path d="M36 119.6H89.4V121H36Z" fill="#9db8b0"/>'),
      G(7.5, 118.5, 18, 14.5, { kind: 'primary' }),
      T('fn', 26, 126.2, 14, 6, { f: ARCI, w: 900, it: 1, z: 4.2, c: '#dcb45a', al: 'r' }),
      sv(40, 126.6, 53.4, 8, tx('{LN}', 53.4, 7.4, 8.8, { f: ARCB, w: 900, a: 'end', c: '#dcb45a', ls: '.02em' }).replace('<text ', '<text data-fit="52" ')),
      M(77.5, 12, 13.5, 18.5)],
    bk: bk('white', { hd: '#1f6b3a', hi: '#fff' }), sure: 'a', note: 'the dark green borders of the fiftieth year' });
  // ── 2002: gold borders, a team-colored pennant swooping across the upper left with the team's mark on it, 2002
  // TOPPS spaced out across the top, and the name on a blue banner curling across the photograph's foot ──────────
  def('topps', 2002, { bg: 'linear-gradient(160deg,#c48d27,#b47d1c 50%,#c38c27)', ph: P(4.4, 8.4, 91.1, 115.6, {}),
    L: [sv(3, 2.5, 42, 20, '<path d="M2 2.4L9.6 1.6C16 11 29 10 41 1.6L42.4 6.2C30 15.4 15.6 17 9.2 9.4L2.2 12L5.4 6.8Z" fill="#d8342b" stroke="#3a0e0a" stroke-width=".35"/><path d="M9.6 1.6L9.2 9.4" stroke="#8a1c16" stroke-width=".3"/>'),
      G(14.5, 6.5, 16, 15, { kind: 'primary' }),
      sv(46, 3.2, 50, 5, tx('{YR} TOPPS', 49, 4.2, 3.6, { f: ARCB, w: 900, a: 'end', c: '#fff', ls: '.32em' })),
      sv(3, 105, 95, 30, '<path d="M1 12C25 16 50 18 70 13C80 10 86 6 90 4L94 9C88 16 80 21 70 23C50 28 25 27 3 23Z" fill="#4446a8" stroke="#1a1b55" stroke-width=".4"/>' +
        '<path d="M90 4L95.5 3L93 13L94 9Z" fill="#2b2c7a" stroke="#1a1b55" stroke-width=".3"/>' +
        tx('{NM}', 48, 22.6, 5.2, { f: 'pag', w: 700, a: 'middle', c: '#d29a3a', ls: '.12em', sk: '#2a1a05', sw: .45, tr: 'rotate(7.5 48 21)' })),
      M(10.5, 126.5, 15.5, 7)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2003: blue borders, the photograph with rounded upper corners, a red band across its foot edged in yellow,
  // a second picture (a head shot) in a team-colored home-plate badge at the lower left, the name in yellow-gold
  // capitals at the right and the position at the left ──────────────────────────────────────────────────────────
  def('topps', 2003, { bg: 'linear-gradient(160deg,#2233b8,#1b2ba4)', ph: P(4.5, 4, 90.5, 113, { cp: 'inset(0 round 0 4.4cqw 0 0)' }),
    L: [sv(4.5, 116.6, 90.5, 17.6, '<path d="M0 0H90.5V1.7H0Z" fill="#f2d21e"/><path d="M0 1.7H90.5V2.1H0Z" fill="#1d1d1d"/><path d="M0 2.1H90.5V17.6H0Z" fill="#df332b"/><path d="M0 2.8H90.5" stroke="#f2776e" stroke-width=".25"/>'),
      sv(8, 99.5, 42, 35.5, '<path d="M1.4 17.2C6 8 13 1.6 21 1.6C29 1.6 36 8 40.6 17.2L21 34.4Z" fill="#c79a3c" stroke="#1d1d1d" stroke-width=".4"/><text></text>'),
      I(10.2, 101.6, 37.6, 31, { cut: { bg: 'linear-gradient(180deg,#6fa3d8,#cfe2f4)', edge: 1 }, pos: '50% 10%', zm: 2.2, cp: 'polygon(0 49%,4% 36%,12% 20%,24% 8%,38% 2%,50% 0,62% 2%,76% 8%,88% 20%,96% 36%,100% 49%,50% 100%)' }),
      G(76.5, 99, 15, 16, { kind: 'primary' }),
      sv(40, 119, 52, 15, tx('{FN}', 8.6, 6.4, 6.2, { f: 'pag', w: 700, c: '#4a2c08', ls: '.06em', sk: '#b07a2a', sw: .2 }) + tx('{LN}', 2.8, 13.6, 6.2, { f: 'pag', w: 700, c: '#4a2c08', ls: '.06em', sk: '#b07a2a', sw: .2 })),
      T('PS', 4.8, 127, 14, 6, { f: 'pag', w: 700, z: 3.6, c: '#3a2408' }), M(7.5, 5.2, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2004: white borders, the team's name in large gray capitals across the top, the photograph inside a team-
  // colored line that steps in at the lower left, the team's mark at the photograph's lower right, the name in
  // italic capitals and the position in a small box at the foot ────────────────────────────────────────────────
  def('topps', 2004, { bg: WH, ph: P(7, 17.3, 84, 103.4, {}),
    L: [sv(2, 2.6, 96, 11, '<text x="47" y="9.4" font-size="11" text-anchor="middle" data-fit="91" style="font-family:' + WIDE + ';font-weight:800;letter-spacing:.04em" fill="#50545b">{TM}</text>'),
      sv(0, 12, 100, 128, '<path d="M2.5 1H94.7V111H25.6L21.6 102.6H2.5Z" fill="none" stroke="{t2}" stroke-width="2.4"/>' +
        '<path d="M4.6 3.2H92.6V108.8H26.8L23.4 100.6H4.6Z" fill="none" stroke="#fff" stroke-width=".8"/><path d="M5.2 3.8H92V108.2H27.2L23.8 100H5.2Z" fill="none" stroke="#1d2346" stroke-width=".45"/>' +
        '<path d="M3.2 103.4H20.6L25 112.4H94.2" fill="none" stroke="#1d2346" stroke-width=".35"/>' +
        '<path d="M3.4 104.2H20.2L23.8 112.4V121.6H3.4Z" fill="#fff" stroke="#8a8f96" stroke-width=".3"/>' +
        '<path d="M66 118.8H95.4V123.4H67.6Z" fill="#fff" stroke="#3a3d44" stroke-width=".35"/>'),
      I(4, 116, 19.5, 17.6, { cut: { bg: '#fff', edge: 1, stroke: { c: '#8f949b', w: .35 }, cf: 'brightness(0) invert(1)' }, pos: '50% 40%' }),
      G(72.5, 103.5, 15, 14, { kind: 'primary' }), T('NM', 40, 125.6, 54, 5.4, { f: ARCB, w: 900, z: 4, c: '#1d1d1d', al: 'r', it: 1, up: 1 }),
      T('PF', 69, 130.8, 25, 4.6, { f: ARCB, w: 900, z: 2.8, c: '#3a3d44', al: 'c', up: 1, ls: '.16em' }),
      M(74, 19.6, 15.5, 7)],
    bk: bk('white', {}), sure: 'a', note: 'the frame in the team\'s second color (the Mariners teal); the uniform number in the corner is left out (no numbers in the data)' });
  // ── 2005: white borders, the last name in large brown block capitals at the top, the photograph inside a thick
  // rounded frame with a red band at its right, the team's name running down the left and the name down the right,
  // the team's mark large at the foot ────────────────────────────────────────────────────────────────────────────
  def('topps', 2005, { bg: WH, ph: P(9.8, 20.2, 80.5, 109.3, {}),
    L: [T('LN', 4, 4.6, 92, 11, { f: 'slab', z: 10.5, c: '#5a3416', al: 'c', ls: '.04em', up: 1 }),
      sv(4, 15.4, 92, 120.4, '<defs><clipPath id="c05a"><path d="M0 0H46V60H0Z"/><path d="M46 60H92V120.4H46Z"/></clipPath><clipPath id="c05b"><path d="M46 0H92V60H46Z"/><path d="M0 60H46V120.4H0Z"/></clipPath></defs>' +
        '<rect x="1.4" y="1.4" width="89.2" height="117.6" rx="5" fill="none" stroke="{t1}" stroke-width="2.4" clip-path="url(#c05a)"/><rect x="1.4" y="1.4" width="89.2" height="117.6" rx="5" fill="none" stroke="{t2}" stroke-width="2.4" clip-path="url(#c05b)"/>' +
        '<rect x="5.4" y="4.4" width="81.2" height="111.6" rx="1.4" fill="none" stroke="#111" stroke-width=".5"/>' +
        '<path d="M1.4 24.6H6.2V84.6H1.4Z" fill="{t1}"/><path d="M85.8 26.6H90.6V84.6H85.8Z" fill="{t2}"/><path d="M5.8 101.8H86.2V114.4H5.8Z" fill="#141414"/>'),
      sv(5.4, 40, 5, 60, tx('{FT}', 0, 0, 3, { f: ARCB, w: 900, c: '#fff', ls: '.18em', tr: 'translate(3.6,59) rotate(-90)' }).replace('<text ', '<text data-fit="58" ')),
      sv(90, 42, 5, 58, tx('{NM}', 0, 0, 3, { f: ARCB, w: 900, c: '#fff', ls: '.18em', tr: 'translate(3.6,57) rotate(-90)' }).replace('<text ', '<text data-fit="54" ')),
      T('yr', 11.5, 122, 12, 4.5, { f: ARCB, w: 900, z: 2.6, c: '#8d8f93', ls: '.3em' }),
      G(28, 116.5, 43, 18.5, { kind: 'word' }), V(12, 101, 15, 20, CUP05, { when: 'asr' }), M(71.5, 121.4, 16, 7)],
    bk: bk('white', {}), sure: 'a', note: 'a frame in both team colors (navy at the upper left and lower right, the second color at the other corners)' });
  // ── 2006: white borders, the photograph in a soft blue frame with rounded corners, the team's name in raised
  // capitals on a dark plate at the top, the team's mark at the foot with the name on a dark scroll across it ─────
  def('topps', 2006, { bg: WH, ph: P(7, 9.4, 86, 119.8, { cp: 'inset(0 round 5cqw 5cqw 0 0)' }),
    L: [sv(4.6, 5.2, 90.8, 130, '<rect x=".7" y=".7" width="89.4" height="128.6" fill="none" stroke="{t1}" stroke-width="1.4" opacity=".8"/><rect x=".7" y=".7" width="89.4" height="128.6" fill="none" stroke="#fff" stroke-width="1.4" opacity=".2"/>' +
        '<rect x="2.1" y="2.1" width="86.6" height="125.8" fill="none" stroke="#b8964d" stroke-width="1.5"/><rect x="2.85" y="2.85" width="85.1" height="124.3" fill="none" stroke="#3a3324" stroke-width=".2"/>'),
      sv(24.4, 5, 51, 14.4, foilG('f06', '#f6f7f9', '#55595f', '#d3d6db') + '<path d="M0 0H51V12.4L49 14.4H2L0 12.4Z" fill="#141414"/><path d="M1 1H50" stroke="#888" stroke-width=".3"/>' +
        '<text x="25.5" y="11" font-size="10" text-anchor="middle" data-fit="46" style="font-family:' + ARCB + ';font-weight:900;letter-spacing:.08em" fill="url(#f06)" stroke="#000" stroke-width=".4" paint-order="stroke">{TM}</text>'),
      sv(3.6, 113, 92.8, 17.4, '<path d="M2 11L6 8.6Q46 1 86.8 8.6L90.8 11L88.6 12.6L92.4 14.4Q46 6.6 .4 14.4L4.2 12.6Z" fill="#2a1d14" stroke="#d9d4ca" stroke-width=".55"/>' +
        '<path d="M11.4 10.8H81.4V15.2H11.4Z" fill="#2a1d14" stroke="#d9d4ca" stroke-width=".4"/>' +
        '<path d="M15.6 7.6l.5 1.1 1.2.1-.9.8.3 1.2-1.1-.6-1.1.6.3-1.2-.9-.8 1.2-.1Z" fill="#cfc8bd"/><path d="M77.2 7.6l.5 1.1 1.2.1-.9.8.3 1.2-1.1-.6-1.1.6.3-1.2-.9-.8 1.2-.1Z" fill="#cfc8bd"/>' +
        '<path id="a06" d="M10 10.2Q46.4 2.6 82.8 10.2" fill="none"/>' + foilG('f06n', '#f4f1ea', '#8a8378', '#e2ddd3') +
        '<text font-size="4.8" style="font-family:' + ARCB + ';font-weight:900;letter-spacing:.1em" fill="url(#f06n)" stroke="#000" stroke-width=".3" paint-order="stroke" text-anchor="middle"><textPath href="#a06" startOffset="50%">{NM}</textPath></text>' +
        tx('{PF}', 46.4, 14.4, 2.8, { f: ARCB, w: 900, a: 'middle', c: '#e9e5dc', ls: '.06em' })),
      V(77.5, 102.5, 15, 13, RK06, { when: 'rc' }), M(76.5, 23.5, 14.5, 7)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2007: black borders with dots in the team's colors along the corners, the team's name in small capitals at
  // the top, a gold signature, the first name small and the last name in large silver foil at the foot ─────────────
  var DOTS = function (cx, cy, c) { var s = ''; for (var i = 0; i < 4; i++) s += '<rect x="' + (cx + (i % 2) * 8.2) + '" y="' + (cy + Math.floor(i / 2) * 8) + '" width="2.5" height="2.5" fill="' + c + '"/>'; return s; };
  def('topps', 2007, { bg: '#0b0b0d', ph: P(5.3, 16.3, 90, 105.2, {}),
    L: [sv(0, 0, 100, 140, DOTS(5.3, 3.2, '#7fa6da') + DOTS(84.6, 3.2, '#7fa6da') + DOTS(5.3, 125.6, '#e8452c') + DOTS(84.6, 125.6, '#e8452c')),
      sv(20, 10.6, 60, 5, foilG('f07t', '#f4f5f8', '#6a6e76', '#cdd1d7') + tx('{FT}', 30, 4, 3.6, { f: ARCB, w: 900, a: 'middle', c: 'url(#f07t)', ls: '.08em' }).replace('<text ', '<text data-fit="58" ')),
      S(18, 95, 64, 26, { c: '#120c04', z: 12 }),
      sv(30, 122, 40, 4.6, foilG('f07f', '#eef0f4', '#6a6e76', '#c4c8cf') + tx('{FN}', 20, 3.8, 3.8, { f: ARCB, w: 900, a: 'middle', c: 'url(#f07f)', ls: '.04em' })),
      sv(4, 126, 92, 9.6, foilG('f07', '#f4f5f8', '#5e626b', '#c4c8cf') + '<text x="46" y="8.4" font-size="9.2" text-anchor="middle" data-fit="64" style="font-family:' + WIDE + ';font-weight:800" fill="url(#f07)" stroke="#000" stroke-width=".35" paint-order="stroke">{LN}</text>'),
      M(43, 2.6, 15, 7.6)],
    bk: bk('white', {}), sure: 'a', note: 'black borders, square dots in the four corners' });
  // ── 2008: white borders, the team's name across the top a letter to each team-colored disc, the photograph in a
  // heavy black frame with rounded corners notched for the logo, a signature, the name in serif capitals ─────────
  def('topps', 2008, { bg: WH, ph: P(7.2, 24.4, 85.6, 102, { cp: 'polygon(0 0,38.5% 0,38.5% 3.5%,39.5% 6.6%,41.5% 7.6%,58.5% 7.6%,60.5% 6.6%,61.5% 3.5%,61.5% 0,100% 0,100% 100%,0 100%)' }),
    L: [T('TM', 3, 5.6, 94, 16, { f: CPR, w: 700, z: 10.4, c: '#fff', al: 'c', up: 1, disc: { c: ['t1', 't2'] } }),
      sv(5, 22.4, 90, 106, '<path d="M2.6 2H33.6Q35 2 35.2 3.4L35.6 6.6Q36 9.6 38.6 9.6H51.4Q54 9.6 54.4 6.6L54.8 3.4Q55 2 56.4 2H87.4Q88 2 88 2.6V103.4Q88 104 87.4 104H2.6Q2 104 2 103.4V2.6Q2 2 2.6 2Z" fill="none" stroke="#111" stroke-width="1.6"/>' +
        '<path d="M2.6 2H33.6Q35 2 35.2 3.4L35.6 6.6Q36 9.6 38.6 9.6H51.4Q54 9.6 54.4 6.6L54.8 3.4Q55 2 56.4 2H87.4Q88 2 88 2.6V103.4Q88 104 87.4 104H2.6Q2 104 2 103.4V2.6Q2 2 2.6 2Z" fill="none" stroke="#fff" stroke-width=".35" transform="translate(45 53) scale(.985) translate(-45 -53)"/>'),
      S(40, 100, 30, 22, { c: '#1d1d1d', z: 7 }), T('NM', 6, 129.6, 88, 7, { f: CPR, w: 700, z: 5.6, c: '#111', al: 'c', up: 1 }), M(43, 24.6, 14, 6.8)],
    bk: bk('white', {}), sure: 'a', note: 'a disc for each letter of the team name, the team\'s two colors in turn' });
  // ── 2009: a pale gray border, the photograph in a team-colored line with a blue fade along its left, the team's
  // mark in a tilted silver square at the lower right, the team's name small over the name in spaced capitals ─────
  def('topps', 2009, { bg: WH, ph: P(4.7, 4.4, 90.7, 131.1, { b: '0 0 0 .45cqw #3a86d6' }),
    L: [B(4.7, 4.4, 18.6, 13, { bg: 'radial-gradient(circle,#3a86d6 45%,transparent 52%) 0 0/1.1cqw 1.1cqw', cp: 'polygon(0 0,100% 0,0 100%)' }),
      sv(4.7, 117, 90.7, 18.5, '<path d="M0 10.4Q40 7.4 72 5.4L90.7 4V18.5H0Z" fill="#141a26"/><path d="M0 10.4Q40 7.4 72 5.4L90.7 4" fill="none" stroke="#3a86d6" stroke-width=".55"/>'),
      B(74, 125, 21.4, 10.5, { bg: 'radial-gradient(circle,#3a86d6 45%,transparent 52%) 0 0/1.1cqw 1.1cqw', cp: 'polygon(100% 0,100% 100%,0 100%)' }),
      sv(74, 112, 22, 20, '<defs><linearGradient id="g09" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfbfc"/><stop offset=".55" stop-color="#b9bdc4"/><stop offset="1" stop-color="#e8eaee"/></linearGradient></defs>' +
        '<path d="M5.6 1L20.6 6.2L16.8 18.8L3 15.4L1.4 4.4Z" fill="url(#g09)" stroke="#5a5f68" stroke-width=".4"/>'), G(77.5, 115, 15, 13, { kind: 'cap', rot: 12 }),
      T('TM', 46, 125.6, 26, 4, { f: ARCB, w: 900, z: 2.5, c: '#fff', al: 'r', up: 1, ls: '.04em' }),
      sv(15, 129.6, 60, 6, foilG('f09', '#f1f2f5', '#6c717a', '#cdd1d7') + tx('{NM}', 59, 5.2, 5.6, { f: 'pag', w: 700, a: 'end', c: 'url(#f09)', ls: '.02em' }).replace('<text ', '<text data-fit="58" ')),
      T('ps', 5.6, 131.2, 8, 4, { f: ARCB, w: 900, z: 2.4, c: '#c9ccd2', up: 1 }), M(78.5, 7, 14.5, 6.6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2010: white borders, a team-colored swoosh curving down the photograph's left edge into its foot, the team's
  // mark large at the lower left, the name in foil block capitals along the foot ──────────────────────────────────
  def('topps', 2010, { bg: WH, ph: P(4.6, 5, 90.7, 130, { b: '0 0 0 .3cqw t1' }),
    L: [sv(4.6, 5, 90.7, 130, '<defs><linearGradient id="g10" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{t1}"/><stop offset=".5" stop-color="color-mix(in srgb,{t1} 70%,#fff)"/><stop offset="1" stop-color="{t1}"/></linearGradient>' +
        '<linearGradient id="h10" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
        '<path d="M0 0H20Q8 20 5.4 52Q4.4 90 15 110Q21 119 30 122.6H90.7V130H0Z" fill="url(#g10)"/><path d="M0 0H20Q8 20 5.4 52Q4.4 90 15 110Q21 119 30 122.6H90.7V130H0Z" fill="url(#h10)"/>' +
        '<path d="M20 0Q8 20 5.4 52Q4.4 90 15 110Q21 119 30 122.6H90.7" fill="none" stroke="#fff" stroke-width=".35" opacity=".8"/>'),
      G(4.5, 104, 53, 24, { kind: 'word', rot: -4 }), T('ps', 5.4, 130, 8, 4.6, { f: ARCB, w: 900, z: 2.6, c: '#1d2a44', up: 1 }),
      sv(28, 127.6, 66, 7.4, foilG('f10', '#3a4256', '#06090f', '#262d3c') + tx('{NM}', 65, 6.4, 6.8, { f: ARCB, w: 900, a: 'end', c: 'url(#f10)', sk: '#9aa4b8', sw: .3, ls: '.03em' }).replace('<text ', '<text data-fit="64" ')),
      M(6.6, 6.2, 14.5, 7)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2011: white borders, a curved team-colored ribbon across the lower left with the name in block capitals and
  // the position under it, the team's mark in a ringed circle at the lower right ─────────────────────────────────
  def('topps', 2011, { bg: WH, ph: P(4.6, 5, 91, 129.4, {}),
    L: [sv(4.6, 110, 91, 24.4, '<defs><linearGradient id="g11" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset=".5" stop-color="#c9cdd4"/><stop offset="1" stop-color="#e6e8ec"/></linearGradient></defs>' +
        '<path d="M0 12.6Q30 8 66 5.6V24.4H0Z" fill="color-mix(in srgb,{t1} 65%,#4a74e0)"/><path d="M0 12.6Q30 8 66 5.6" fill="none" stroke="#fff" stroke-width=".5"/>' +
        '<path d="M4 23.4Q12 15.6 34 15.6H66V22.4H30Q14 22.4 6 24.4Z" fill="url(#g11)" stroke="#1d1d1d" stroke-width=".25"/>'),
      sv(6, 115, 60, 10, tx('{NM}', 1, 8.6, 7.4, { f: 'slab', w: 700, c: '#1a1f3c', sk: '#c9d2f0', sw: .3, tr: 'rotate(-3.2 0 8)' }).replace('<text ', '<text data-fit="56" ')),
      T('PF', 30, 127.2, 40, 5, { f: ARCB, w: 900, z: 3.1, c: '#4a4d55', al: 'c', up: 1, ls: '.06em' }),
      sv(66.3, 106.8, 30.4, 28.6, '<path id="t11" d="M4.4 14.3A10.8 10.8 0 0 1 26 14.3"/><path id="b11" d="M3.8 14.3A11.4 11.4 0 0 0 26.6 14.3"/>' +
        '<circle cx="15.2" cy="14.3" r="14" fill="{t1}" stroke="#fff" stroke-width=".5"/><circle cx="15.2" cy="14.3" r="9.4" fill="#fbfbfb" stroke="#141414" stroke-width=".35"/>' +
        '<path d="M8 8.4Q11 14.3 8 20.2M22.4 8.4Q19.4 14.3 22.4 20.2" fill="none" stroke="#d23a3a" stroke-width=".35" stroke-dasharray=".6 .5"/>' +
        '<text font-size="2.6" style="font-family:' + ARCB + ';font-weight:900;letter-spacing:.06em" fill="#fff" text-anchor="middle"><textPath href="#t11" startOffset="50%">{FT}</textPath></text>' +
        '<text font-size="2.6" style="font-family:' + ARCB + ';font-weight:900;letter-spacing:.06em" fill="#fff" text-anchor="middle" dominant-baseline="hanging"><textPath href="#b11" startOffset="50%" side="right">{FT}</textPath></text>'),
      G(73.5, 113.5, 16, 15.6, { kind: 'primary' }), M(5.8, 6.5, 14.5, 6.8)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2012: a pale border with a thin team-colored line round the photograph, the team's mark at the lower left in a
  // white disc, two curved bands rising to the right: the first name dark on the team's second color, the last name
  // light on black, thin black arcs over them ──────────────────────────────────────────────────────────────────────
  def('topps', 2012, { bg: '#f3f1ec', ph: P(4.8, 5, 90.4, 129.6, { b: '0 0 0 .45cqw t2' }),
    L: [sv(2, 110, 96, 24.6, '<path d="M2 11Q38 -2 77.4 15.6" fill="none" stroke="#1a1a1a" stroke-width=".9"/><path d="M3.4 13.4Q38 1.4 75.6 17" fill="none" stroke="#fff" stroke-width=".55"/>' +
        '<path d="M4 15.6Q38 4.4 73.8 18.4" fill="none" stroke="#1a1a1a" stroke-width=".4"/>' +
        '<ellipse cx="46" cy="12.8" rx="32.4" ry="4.6" fill="{t2}"/><path d="M2.8 17H72Q76 17 74.2 20.2L73 21.6H2.8Z" fill="#161616"/>'),
      G(5.6, 116.4, 15.6, 17, { kind: 'primary' }),
      T('FN', 23, 119.8, 50, 5.4, { f: ARCB, w: 900, z: 3.6, c: '#1a1a1a', up: 1, ls: '.16em' }),
      T('LN', 23, 126.8, 50, 4.8, { f: ARCB, w: 900, z: 3.6, c: '#5c5c5c', up: 1, ls: '.16em' }),
      M(6.5, 8, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2013: white borders, the photograph in a thin team-colored line, a team-colored swoosh rising across the foot
  // to the right, the name in block capitals under it, the team's mark at the lower right ────────────────────────
  def('topps', 2013, { bg: WH, ph: P(4.5, 4.5, 91, 121, { b: '0 0 0 .4cqw t1' }),
    L: [sv(4, 92, 92, 36, '<path d="M0 0V34H70Q20 33 6 20Q1 13 0 0Z" fill="#fff"/>' +
        '<path d="M.5 6Q2 24 22 29Q40 33 70 31.5Q34 29 18 22Q6 16 .5 6Z" fill="{t1}"/>' +
        '<path d="M3 15Q8 25 22 28" fill="none" stroke="#9a9a9a" stroke-width=".7"/>' +
        '<path d="M14 27L22 26.5L19 29Z" fill="#8c8c8c"/>'),
      T('NM', 3.4, 129.8, 66, 6, { f: ARCB, w: 900, z: 4.4, c: '#1d1d1d', up: 1, ls: '.02em' }), G(72, 112.5, 23, 23.5, { kind: 'primary' }), M(77.5, 8, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2014: white borders, the photograph's foot cut by a curve, the team's name spaced out down the right edge,
  // the team's mark at the lower left, the name at the lower right under the position in an oval ─────────────────
  def('topps', 2014, { bg: WH, ph: P(4.7, 5, 89.8, 130, {}),
    L: [sv(4.7, 5, 89.8, 130, '<path d="M89.8 31.6L86.6 34.4V93.6L89.8 97.4Z" fill="#fff"/>' +
        '<path d="M.3 130V.3H89.5V31.6L86.6 34.4V93.6L89.5 97.4V122" fill="none" stroke="{t1}" stroke-width=".6"/>' +
        '<path d="M86.9 34.4H89V93.4H86.9Z" fill="{t2}"/>' +
        '<path d="M0 128.6C22 125 46 117 66 116.4C78 116.2 86 120 89.8 127V130H0Z" fill="#fff"/>' +
        '<path d="M0 124.6C12 123.4 22 121.8 34 120L34 121.4C22 123.6 12 126 0 128.6Z" fill="{t1}"/>' +
        '<path d="M0 128.6C22 125 46 117 66 116.4C78 116.2 86 120 89.8 127" fill="none" stroke="{t2}" stroke-width="1.3"/>'),
      sv(91.4, 40, 2.6, 58, tx('{TM}', 0, 0, 2.2, { f: ARCB, w: 900, c: '#fff', ls: '.6em', tr: 'translate(.6,1) rotate(90)' }).replace('<text ', '<text data-fit="56" ')),
      G(8.5, 107, 17.5, 24.5, { kind: 'primary' }),
      B(67, 126, 16, 4.4, { bg: 'linear-gradient(180deg,#9a9da3,#5e6168)', rd: 50 }), T('ps', 67, 126, 16, 4.4, { f: ARCB, w: 900, z: 2.8, c: '#fff', al: 'c', up: 1 }),
      T('NM', 40, 130.6, 53.4, 5.2, { f: WIDE, w: 800, z: 3.7, c: '#363b4c', al: 'r', up: 1, ls: '.03em' }), M(7.5, 7.5, 14, 7)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2015: the photograph full to the card's edge inside a team-colored border cracked like old paint, the name and
  // team at the lower left on a dark fade, the position in a disc and the team's mark in a ringed disc at the right ─
  def('topps', 2015, FULL([B(0, 0, 100, 140, { bg: 'linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,0) 5%),' +
      'linear-gradient(0deg,color-mix(in srgb,t1 80%,#3a1a0a) 0,color-mix(in srgb,t1 70%,transparent) 8%,color-mix(in srgb,t1 35%,transparent) 17%,transparent 30%),' +
      'linear-gradient(90deg,color-mix(in srgb,t1 55%,transparent),transparent 5%,transparent 95%,color-mix(in srgb,t1 55%,transparent))' }),
    B(0, 60, 100, 80, { bg: 'radial-gradient(circle,color-mix(in srgb,t1 70%,#000) 35%,transparent 45%) 0 0/.9cqw .9cqw,radial-gradient(circle,rgba(255,255,255,.35) 30%,transparent 40%) .45cqw .3cqw/1.3cqw 1.3cqw', o: .45,
      cp: 'polygon(0 0,5% 30%,5% 92%,95% 92%,95% 30%,100% 0,100% 100%,0 100%)' }),
    B(4, 3, 90.6, 131, { bg: 'transparent', rd: '2cqw', sh: 'inset 0 0 0 .5cqw t1' }),
    T('NM', 5.4, 123.2, 58, 7, { f: ARCB, w: 900, z: 5, c: '#fff', up: 1, sh: '0 .2cqw .5cqw rgba(0,0,0,.6)' }), T('FT', 5.4, 130.2, 62, 4.8, { f: ARCB, w: 900, z: 3.1, c: '#fff', up: 1 }),
    B(66.6, 124.4, 8, 7, { bg: '#151515', rd: 50 }), T('ps', 66.6, 124.4, 8, 7, { f: ARCB, w: 900, z: 2.8, c: '#fff', al: 'c', up: 1 }),
    B(76, 114.4, 18, 19, { bg: 'radial-gradient(circle,transparent 46%,rgba(255,255,255,.18) 47% 49%,transparent 50% 58%,rgba(255,255,255,.14) 59% 61%,transparent 62%),color-mix(in srgb,t2 55%,#6f86a8)', rd: '3cqw' }),
    G(77.6, 116.2, 14.8, 15.4, { kind: 'primary' })], M(7, 5, 14.5, 6.5)));
  // ── 2016: the photograph full to the edge, a team-colored wedge with the team's mark at the lower left, a smoky
  // gray band across the foot with the first name small and the last name in block capitals, the position at its
  // right ───────────────────────────────────────────────────────────────────────────────────────────────────────
  def('topps', 2016, FULL([B(0, 0, 100, 140, { bg: 'linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 7%),linear-gradient(90deg,rgba(255,255,255,.35),transparent 6%,transparent 94%,rgba(255,255,255,.35))' }),
    B(0, 112, 100, 28, { bg: 'linear-gradient(0deg,rgba(255,255,255,.96) 22%,rgba(255,255,255,.55) 55%,rgba(255,255,255,0))' }),
    sv(0, 88, 100, 52, '<path d="M0 1.6L37.6 52H0Z" fill="{t2}"/>' +
      '<path d="M0 1.6L37.6 52H0Z" fill="none"/><path d="M0 0L39 52" stroke="#1d2a44" stroke-width="2.4"/><path d="M0 4.4L35.4 52" stroke="{t1}" stroke-width="1.4"/><path d="M0 7.4L33.2 52" stroke="#fff" stroke-width=".35" opacity=".7"/>' +
      '<path d="M0 20L22.6 52H0Z" fill="#000" opacity=".18"/>' +
      '<defs><linearGradient id="g16" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{t2}"/><stop offset=".7" stop-color="{t2}"/><stop offset="1" stop-color="#2a1416"/></linearGradient></defs>' +
      '<path d="M28 31.4H95L92 41.4H28Z" fill="url(#g16)"/><path d="M28 31.4H95L94.6 32.6H28Z" fill="#fff" opacity=".35"/>'),
    B(3, 110, 25, 26, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw t1, 0 .4cqw 1cqw rgba(0,0,0,.45)' }), G(5, 112, 21, 22, { kind: 'primary' }),
    T('FN', 34, 119.6, 30, 3.6, { f: ARCB, w: 900, z: 2.7, c: '#fff', up: 1, ls: '.03em' }), T('LN', 34, 123.2, 46, 5.8, { f: ARCB, w: 900, z: 4.6, c: '#fff', up: 1 }),
    T('ps', 74, 120.2, 13, 8, { f: ARCB, w: 900, z: 3.4, c: '#fff', al: 'r' }), T('FT', 40, 131, 50, 4.2, { f: ARCB, w: 900, z: 2.6, c: '#7a7c80', it: 1, up: 1 }), V(80, 99.5, 15, 20, CUP05, { when: 'asr' })], M(6.5, 5.5, 13.5, 6.5)));
  // ── 2017: the photograph full to the edge, a white ribbon rising across the foot to the right edged in the team's
  // color, the team's mark in a disc at its left end, the name in white on its dark middle and the team in gray ───
  def('topps', 2017, FULL([sv(0, 90, 100, 50, '<defs><linearGradient id="g17" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f5f7"/><stop offset=".5" stop-color="#cfd2d7"/><stop offset="1" stop-color="#e7e9ec"/></linearGradient>' +
      '<linearGradient id="r17" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="color-mix(in srgb,{t2} 30%,#8a1a1a)"/><stop offset="1" stop-color="color-mix(in srgb,{t2} 30%,#3a0c0c)"/></linearGradient></defs>' +
      '<path d="M0 2L4 2L38 50H32L0 7Z" fill="url(#g17)"/><path d="M0 4.4L34.6 50" stroke="{t1}" stroke-width=".6"/>' +
      '<path d="M0 38.3L100 16.6V32L0 53Z" fill="url(#g17)"/><path d="M44 28.7L100 16.6V23L44 35.1Z" fill="url(#r17)"/>' +
      '<path d="M0 38.3L100 16.6" stroke="#fff" stroke-width=".7"/><path d="M0 39.4L100 17.7" stroke="#aeb2b8" stroke-width=".2"/>' +
      tx('{NM}', 47, 33.4, 5.2, { f: ARCB, w: 900, c: '#fff', ls: '.02em', tr: 'rotate(-12.2 47 33.4)' }).replace('<text ', '<text data-fit="50" ') +
      tx('{FT}', 50, 40.2, 3.4, { f: ARCB, w: 900, c: '#9a9ea6', ls: '.02em', tr: 'rotate(-12.2 50 40.2)' }).replace('<text ', '<text data-fit="44" ') +
      tx('{PS}', 4.6, 39.6, 3.8, { f: ARCB, w: 900, c: '#fff', sk: '#8a8e95', sw: .3 })),
    B(17.5, 115, 21, 21, { bg: '#fff', rd: 50, sh: '0 0 0 .45cqw #c9ccd1, 0 .3cqw .8cqw rgba(0,0,0,.35)' }), G(19.5, 117, 17, 17, { kind: 'primary' }), RC(85, 13, 8.5, 10)], M(83, 7.5, 13.5, 6)));
  // ── 2018: the photograph full to the edge, a team-colored wave of light across the foot, the team's mark at its
  // left, the name in white capitals with the position at the right and the team in small capitals under it ─────
  def('topps', 2018, FULL([sv(0, 104, 100, 36, '<defs><linearGradient id="n18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5a98"/><stop offset=".45" stop-color="#18224a"/><stop offset="1" stop-color="#28366e"/></linearGradient>' +
      '<linearGradient id="r18" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{t1}"/><stop offset=".8" stop-color="{t1}"/><stop offset="1" stop-color="{t1}" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="w18" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="color-mix(in srgb,{t2} 45%,#1ea9d6)"/><stop offset=".5" stop-color="color-mix(in srgb,{t2} 25%,#7fe0f5)"/><stop offset="1" stop-color="color-mix(in srgb,{t2} 50%,#1e88c8)" stop-opacity=".2"/></linearGradient></defs>' +
      '<path d="M30 15.4H93V23H30Z" fill="url(#n18)"/><path d="M30 15.6H93" stroke="#cfe2ff" stroke-width=".35"/>' +
      '<rect x="93" y="16" width="1.2" height="1.2" fill="#1c2850" opacity="0.9"/><rect x="94.6" y="17.6" width="0.9" height="0.9" fill="#1c2850" opacity="0.7"/><rect x="96" y="15.8" width="0.7" height="0.7" fill="#1c2850" opacity="0.6"/><rect x="95.2" y="20.2" width="0.8" height="0.8" fill="#1c2850" opacity="0.6"/><rect x="97.4" y="18.4" width="0.6" height="0.6" fill="#1c2850" opacity="0.5"/><rect x="93.8" y="21.6" width="0.7" height="0.7" fill="#1c2850" opacity="0.7"/><rect x="75.4" y="24.4" width="1" height="1" fill="{t1}" opacity="0.8"/><rect x="77" y="26" width="0.8" height="0.8" fill="{t1}" opacity="0.6"/><rect x="78.6" y="24.6" width="0.7" height="0.7" fill="{t1}" opacity="0.5"/><rect x="80" y="27" width="0.6" height="0.6" fill="{t1}" opacity="0.4"/><rect x="76.4" y="28.4" width="0.6" height="0.6" fill="{t1}" opacity="0.5"/>' +
      '<path d="M22 23.4H80V28.2H22Z" fill="url(#r18)"/>' +
      '<path d="M0 27C10 17 22 10 38 11C48 11.8 54 13.8 60 15.6C52 16.6 46 17.2 38 17.6C24 18.4 12 25 0 36Z" fill="url(#w18)"/><path d="M0 27C10 17 22 10 38 11C48 11.8 54 13.8 60 15.6" fill="none" stroke="#e8fbff" stroke-width=".45" opacity=".9"/>' +
      '<text x="34" y="21.4" style="font-family:' + ARCC + ';font-weight:900;font-style:italic" fill="#fff"><tspan font-size="3.6">{FN} </tspan><tspan font-size="5.6">{LN}</tspan></text>' +
      tx('{PS}', 87, 21.2, 3.6, { f: ARCC, w: 900, it: 1, a: 'end', c: '#fff' }) + tx('{TM}', 27, 27.3, 3.2, { f: ARCC, w: 900, it: 1, c: '#fff' })),
    G(1.5, 103.5, 21, 31, { kind: 'primary' }), RC(85.6, 10, 7, 8.4)], M(83, 2.5, 13.5, 6)));
  // ── 2019: the photograph full to the edge in a fading white frame, a white fade at the foot with the last name
  // in large translucent capitals, the first name under it, the team's mark at the lower right ────────────────────
  def('topps', 2019, FULL([B(88, 0, 12, 140, { bg: 'linear-gradient(90deg,transparent,rgba(255,255,255,.5) 45%,#fff 60%)' }),
    B(86, 0, 10, 140, { bg: 'radial-gradient(circle,rgba(255,255,255,.85) 38%,transparent 44%) 0 0/1.1cqw 1.1cqw', o: .7, cp: 'polygon(30% 0,100% 0,100% 100%,30% 100%)' }),
    B(0, 104, 100, 36, { bg: 'linear-gradient(0deg,#fff 30%,rgba(255,255,255,.75) 55%,transparent)' }),
    B(0, 112, 90, 18, { bg: 'radial-gradient(circle,rgba(255,255,255,.85) 38%,transparent 44%) 0 0/1.1cqw 1.1cqw', o: .5 }),
    sv(0, 0, 100, 140, '<path d="M92.3 0V124Q92.3 127.9 88.4 127.9H0" fill="none" stroke="{t1}" stroke-width=".9"/><path d="M91.1 0V123.4Q91.1 126.7 87.8 126.7H31" fill="none" stroke="{t2}" stroke-width=".35"/>'),
    T('LN', 4.4, 118.6, 68, 10, { f: ARCB, w: 900, z: 9, c: 'rgba(190,194,200,.95)', up: 1 }), T('FN', 9, 127.6, 40, 5, { f: ARCB, w: 900, z: 4, c: '#6c86b4', up: 1 }),
    B(0, 127.4, 31, 1.9, { bg: 't1' }), T('ps', 29, 130.6, 10, 4.6, { f: ARCB, w: 900, z: 2.9, c: '#e2232e', al: 'r', up: 1 }), B(40.6, 131.6, .3, 2.6, { bg: '#888' }),
    T('FT', 42.2, 130.6, 54, 4.6, { f: ARCB, w: 900, z: 2.9, c: 't1', up: 1 }),
    G(71.5, 113.5, 17, 14.5, { kind: 'cap', tint: '#fff', lf: 'drop-shadow(0 0 .3cqw rgba(0,0,0,.35))' })], M(75, 3.5, 13.5, 6)));
  // ── 2020: the photograph full to the edge, a white column standing up the right side with the name running up it
  // in a team-colored band and the team's mark at its foot ─────────────────────────────────────────────────────
  def('topps', 2020, FULL([sv(68, 0, 32, 140, '<defs><linearGradient id="s20" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#e3e6ea" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient></defs>' +
      '<path d="M20.4 0H32V42.6L20.4 31.4Z" fill="url(#s20)"/><path d="M20.4 0V31.4L32 42.6" fill="none" stroke="#fff" stroke-width=".5"/>' +
      '<path d="M23.4 47.4L32 39.4V140H23.4Z" fill="url(#s20)" opacity=".6"/>' +
      '<path d="M14.4 44.4L19 40H23V118H14.4Z" fill="#fff"/>' +
      '<path d="M14.6 50L21.6 43.4V46.4L14.6 53Z" fill="{t2}"/><path d="M14.6 55L23 47.2V50.2L14.6 58Z" fill="#c9ccd2"/><path d="M16.6 60L23 54V57L16.6 63Z" fill="{t2}"/>' +
      '<path d="M10 74L14.4 70.6V103.4L10 106.4Z" fill="{t1}"/><path d="M23 66.4L27.6 62.4V114.6L23 118Z" fill="{t1}"/>' +
      '<path d="M1.6 140V129.4L14.4 118H23L32 109V140Z" fill="url(#s20)"/><path d="M1.6 129.4L14.4 118H23L32 109" fill="none" stroke="#fff" stroke-width=".5"/>' +
      tx('{LN}', 0, 0, 5.8, { f: ARCB, w: 900, c: '{t1}', tr: 'translate(20.9,102) rotate(-90)' }).replace('<text ', '<text data-fit="30" ') +
      tx('{FN}', 0, 0, 2.8, { f: ARCB, w: 900, c: '#fff', tr: 'translate(13.4,103) rotate(-90)' }).replace('<text ', '<text data-fit="30" ') +
      tx('{PS} | {TM}', 0, 0, 2.4, { f: ARCB, w: 900, c: '#fff', tr: 'translate(26.4,116) rotate(-90)' }).replace('<text ', '<text data-fit="48" ')),
    G(79.5, 115.5, 14, 18.5, { kind: 'primary' })], M(5.5, 4, 14, 6.5)));
  // ── 2021: white borders, the photograph with rounded corners in a fine line, angled stripes in the team's colors
  // across both lower corners, the name along the right-hand stripe, the team's mark at the lower right ──────────
  def('topps', 2021, { bg: 'radial-gradient(circle,rgba(0,0,0,.035) 40%,transparent 46%) 0 0/2.2cqw 2.2cqw,' + WH, ph: P(5.6, 5, 88.6, 126, { s: 'rd', b: '0 0 0 .3cqw #d8dade' }),
    L: [sv(0, 62, 40, 40, '<path d="M0 22L30 4.6L30 6.8L0 24.2Z" fill="#6a3fb0"/><path d="M0 26L30 8.6L30 10.0L0 27.4Z" fill="#2e7fd6"/><path d="M0 29L26 14L26 15.1L0 30.1Z" fill="#4cc6d8"/><path d="M0 32.6L22 19.8L22 20.3L0 33.1Z" fill="#fff"/><path d="M0 35L18 24.6L18 26.200000000000003L0 36.6Z" fill="#6a3fb0" opacity="0.8"/>'),
      sv(40, 80, 60, 52, '<defs><linearGradient id="w21" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#e6e8ec"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/></linearGradient></defs>' + '<path d="M4 52L60 19.6L60 21.400000000000002L4 53.8Z" fill="#6a3fb0"/><path d="M10 52L60 23L60 24.4L10 53.4Z" fill="#2e7fd6"/><path d="M22 48L60 26L60 39L22 61Z" fill="{t1}"/><path d="M14 46L48 26.4L48 30.0L14 49.6Z" fill="url(#w21)"/><path d="M18 52L60 27.6L60 28.8L18 53.2Z" fill="#4cc6d8"/><path d="M30 52L60 34.6L60 36.2L30 53.6Z" fill="#6a3fb0"/>' +
        tx('{NM} | {PS}', 18, 47.2, 3.1, { f: ARCC, w: 900, it: 1, c: '{t1}', tr: 'rotate(-30.1 18 47.2)', ls: '.02em' }).replace('<text ', '<text data-fit="34" ')),
      G(80, 104, 14, 17, { kind: 'primary' }), RC(3, 122.5, 9, 10.5), M(74.5, 7.5, 14.5, 14.5)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2022: white borders, the photograph inside a frame that curves round the foot, the team's mark in a disc at
  // the lower left, the name on a team-colored plate (the first name lighter), the team's name small under it ────
  def('topps', 2022, { bg: WH, ph: P(6.6, 5.8, 86.8, 111, { s: 'rd' }),
    L: [B(6.6, 98, 86.8, 19, { bg: 'linear-gradient(0deg,#fff 6%,rgba(255,255,255,0))' }),
      sv(4.6, 3.8, 90.8, 128.8, '<path d="M4 .6H86.8Q90.2 .6 90.2 4V114Q90.2 116.6 87.6 116.6H24" fill="none" stroke="color-mix(in srgb,{t2} 70%,#9cc4ea)" stroke-width=".55"/>' +
        '<path d="M4 .6Q.6 .6 .6 4V108" fill="none" stroke="color-mix(in srgb,{t2} 70%,#9cc4ea)" stroke-width=".55"/>' +
        '<path d="M.6 108Q.6 118.6 8 124.6" fill="none" stroke="color-mix(in srgb,{t2} 70%,#9cc4ea)" stroke-width="1.1"/>'),
      sv(20, 117, 75, 8.6, '<defs><linearGradient id="g22" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4c5874"/><stop offset=".55" stop-color="#8590a6"/><stop offset="1" stop-color="#e4e7ed"/></linearGradient></defs>' +
        '<path d="M4 .4H73.4V7.6H4Q.4 7.6 .4 4Q.4 .4 4 .4Z" fill="url(#g22)"/><path d="M4 .4H73.4" stroke="#fff" stroke-width=".3"/>' +
        '<text x="9" y="6" font-size="4.6" data-fit="62" style="font-family:' + ARCB + ';font-weight:900;letter-spacing:.04em" fill="#fff"><tspan font-size="3.6">{FN} </tspan>{LN}</text>'),
      T('FT', 27, 126.4, 50, 4.4, { f: ARCB, w: 900, z: 2.6, c: '#5c5f66', up: 1, it: 1 }),
      B(82.4, 125.4, 11.4, 11.4, { bg: 'radial-gradient(circle at 40% 35%,#fbfbfc,#d7dade)', rd: 50, sh: '0 0 0 .3cqw #c3c7cd' }), T('ps', 82.4, 125.4, 11.4, 11.4, { f: ARCB, w: 900, z: 3.6, c: '#9ca1a9', al: 'c', up: 1 }),
      G(5.4, 115.4, 19, 19, { kind: 'cap' }), RC(84, 5.5, 8.5, 9.8), M(7.5, 5.4, 14, 5.6)],
    bk: bk('white', {}), sure: 'a' });
  // ── 2023: white borders, the photograph in a team-colored line, a head shot in a disc and the team's name at the
  // lower left, a white plate across the foot with the name, the position in a tilted square at the right ─────────
  def('topps', 2023, { bg: WH, ph: P(5.4, 4.8, 89.2, 126.6, { b: '0 0 0 .4cqw t1' }),
    L: [sv(5.4, 104, 89.2, 32, '<defs><linearGradient id="n23" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="color-mix(in srgb,{t1} 70%,#8a1a10)"/><stop offset="1" stop-color="{t1}"/></linearGradient>' +
        '<linearGradient id="d23" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5d63"/><stop offset="1" stop-color="#2a2c30"/></linearGradient></defs>' +
        '<path d="M0 4.6H66.6L80.6 18.6L74.4 25.6H0Z" fill="{t1}"/><path d="M0 4.6H66.6L80.6 18.6L74.4 25.6H0Z" fill="#000" opacity=".12"/>' +
        '<path d="M20 4.6H56L58.6 7.6H22.6Z" fill="#fff"/>' +
        '<path d="M0 25.6H74.4L70.8 30.4H0Z" fill="url(#n23)"/>' +
        '<path d="M66 14.6L74.4 6.2H89.2V30.4H67.6L80.6 18.6Z" fill="url(#d23)"/>' +
        '<path d="M75 11.4H85.6V18.8L80.3 24.4L75 18.8Z" fill="#8a8e96" stroke="#d6d9de" stroke-width=".4"/>' +
        '<path d="M30 8H66L74.4 16.4L68.6 25.6H30Z" fill="#000" opacity=".0"/>' + tx('{FT}', 39.4, 7.2, 2.4, { f: ARCB, w: 900, a: 'middle', c: '{t1}', ls: '.06em' }).replace('<text ', '<text data-fit="33" ') +
        tx('{PS}', 80.3, 18.6, 4.4, { f: ARCB, w: 900, a: 'middle', c: '#fff' })),
      G(36, 111.6, 38, 18, { kind: 'primary', o: .85 }),
      sv(5.4, 129.6, 76, 5, '<path d="M0 0H74.4L70.8 4.8H0Z" fill="url(#n23)"/>' + tx('{NM}', 39, 3.8, 3.8, { f: ARCB, w: 900, a: 'middle', c: '#fff', ls: '.08em' }).replace('<text ', '<text data-fit="62" '), { zi: 4 }),
      I(6, 98.4, 24, 31.4, { pos: '50% 6%', zm: 2.7, rd: '3cqw 3cqw 0 0', sh: '0 0 0 .35cqw #fff' }),
      sv(3, 129.6, 94, 6, '<path d="M2.6 1.2l.55 1.15 1.25.12-.95.84.28 1.24-1.13-.66-1.13.66.28-1.24-.95-.84 1.25-.12Z" fill="none" stroke="#b9bcc2" stroke-width=".35"/><path d="M90.4 1.2l.55 1.15 1.25.12-.95.84.28 1.24-1.13-.66-1.13.66.28-1.24-.95-.84 1.25-.12Z" fill="none" stroke="#b9bcc2" stroke-width=".35"/>'),
      RC(69, 108.5, 8.5, 9.8),
      M(79, 6, 14.5, 6.5)],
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
