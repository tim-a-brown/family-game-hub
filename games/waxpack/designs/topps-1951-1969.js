'use strict';
// Topps 1951-1969: each year's card front as close to the real card as it can be drawn (designs.js has the format;
// WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js.
// Measured against real cards of each set on a 10-unit grid (the card 100 wide, 140 tall; a sideways set 140 by 100).
// Where a set's colors change from card to card (the 1954 fields, the 1958 and 1959 backgrounds, the 1960 panels, the
// 1961 boxes, the 1963 bands, the 1964 team names, the 1965 frames, the 1966 corner bands, the 1968 and 1969 circles),
// the year is a list of variants in the set's own colors, and a card takes one by its player.
// Lettering (round 3, 2026-11-29): each set's own type matched by a free face (games/waxpack/fonts/topps50s60s.css):
// Franklin Gothic (Libre Franklin) for most of the 1950s and 1960s lettering, a Futura (Jost) for the geometric names
// (1957, 1960, 1968, 1969), a Century-like bold serif (Old Standard TT) for 1958, Franklin Gothic Condensed (Archivo
// Narrow, Oswald) for 1953 and 1959. Words that share a line in two inks (1953, 1954, 1955, 1956, 1957, 1962, 1963) are
// set as one line of type (flow), so they sit side by side as printed whatever their lengths.
// Nothing here redraws the printed artwork itself (team marks come from the logo loader; rookie trophies are left off).
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, bk = K.bk;
  // the period's color printing: lithographed paintings (1952-1956), early color photos gone warm (1957-1962), the
  // brighter but still warm 1960s
  var PAINT = 'saturate(1.22) contrast(.95) brightness(1.04) sepia(.08)';
  var LITHO = 'saturate(1.12) contrast(1.02) sepia(.14) brightness(1.02)';
  var EARLY = 'saturate(1.2) contrast(1.06) sepia(.12)';
  var SIXT = 'saturate(1.12) contrast(1.05) sepia(.06)';
  var BWP = 'grayscale(1) contrast(1.15) brightness(1.03)';
  var CREAM52 = '#e7ddc4', WH = '#f6f3ea';
  // the faces (topps50s60s.css)
  var FR = "'Wax F Franklin 50s', 'Wax Grot', sans-serif", FU = "'Wax F Futura 50s', 'Wax Heavy', sans-serif",
    C58 = "'Wax F Century 58', 'Wax Pagella', Georgia, serif", N59 = "'Wax F Narrow 59', 'Wax Cond', sans-serif";
  var SF = { fr: "'Wax F Franklin 50s'", fu: "'Wax F Futura 50s'", nr: "'Wax F Narrow 59'", os: "'Wax Block'", bc: "'Wax Cond'" };
  function frame(c, w) { return B(0, 0, 100, 140, { sh: 'inset 0 0 0 ' + w + 'cqw ' + c }); }
  function frameH(c, w) { return B(0, 0, 140, 100, { sh: 'inset 0 0 0 ' + w + 'cqw ' + c }); }
  var R = function (base, o) { return bk(base, o); };
  // one line of type in several inks and faces, set as one run so the parts sit side by side whatever their lengths,
  // squeezed (never stretched) to the box: parts [{t: '{FN}', c, f (fr|fu|nr|os|bc), w, it, z (size, the box's height
  // is 10), ls, dx}]; al: l | c | r
  function flow(x, y, w, h, parts, al, o) {
    o = o || {};
    var anc = al === 'c' ? 'middle' : al === 'r' ? 'end' : 'start', ax = al === 'c' ? w / 2 : al === 'r' ? w : 0;
    var k = h / 10, sp = parts.map(function (p) {
      return '<tspan' + (p.dx ? ' dx="' + (p.dx * k).toFixed(2) + '"' : '') + ' fill="' + (p.c || '#141414') + '" font-size="' + ((p.z || 7.4) * k).toFixed(2) + '"' +
        (p.ls ? ' letter-spacing="' + (p.ls * k).toFixed(2) + '"' : '') +
        ' style="font-family:' + (SF[p.f || 'fr'] || p.f) + ';font-weight:' + (p.w || 800) + (p.it ? ';font-style:italic' : '') + (p.lo ? ';text-transform:lowercase' : '') + '">' + p.t + '</tspan>';
    }).join('');
    var st = o.st ? ' stroke="' + o.st + '" stroke-width="' + ((o.sw || .6) * k).toFixed(2) + '" stroke-linejoin="round" paint-order="stroke"' : '';
    var t = '<text x="' + ax + '" y="' + (h * (o.by || .78)).toFixed(2) + '" text-anchor="' + anc + '"' + st + ' data-fit="' + (w - .3).toFixed(1) + '">' + sp + '</text>';
    var sh = o.shd ? '<text x="' + (ax + o.shd * k) + '" y="' + (h * (o.by || .78) + o.shd * k).toFixed(2) + '" text-anchor="' + anc + '" fill="' + (o.shc || '#141414') + '" data-fit="' + (w - .3).toFixed(1) + '">' +
      parts.map(function (p) { return '<tspan' + (p.dx ? ' dx="' + (p.dx * k).toFixed(2) + '"' : '') + ' font-size="' + ((p.z || 7.4) * k).toFixed(2) + '"' + (p.ls ? ' letter-spacing="' + (p.ls * k).toFixed(2) + '"' : '') + ' style="font-family:' + (SF[p.f || 'fr'] || p.f) + ';font-weight:' + (p.w || 800) + (p.it ? ';font-style:italic' : '') + '">' + p.t + '</tspan>'; }).join('') + '</text>' : '';
    return V(x, y, w, h, '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + sh + t + '</svg>', o.s);
  }

  // ── 1951: the Red Backs and Blue Backs: a game card with rounded corners; a red line round the face, quartered by the
  // photograph's diamond on blue, the corners outside it cream and yellow, the name over the write-up in the yellow
  // lower left (the play printed in two corners is the game's own, left out)
  var Q51 = '<svg viewBox="0 0 88 126" preserveAspectRatio="none"><defs><clipPath id="q51"><rect x="0" y="0" width="88" height="126" rx="7"/></clipPath></defs>' +
    '<g clip-path="url(#q51)"><path d="M44 0 H88 V48 L44 9 Z" fill="#f4cf3e"/><path d="M0 48 L44 87 V126 H0 Z" fill="#f4cf3e"/>' +
    '<path d="M44 0 V9 M44 87 V126" stroke="#1b1b1b" stroke-width=".55"/></g>' +
    '<rect x=".4" y=".4" width="87.2" height="125.2" rx="7" fill="none" stroke="#d2382e" stroke-width=".75"/>' +
    '<path d="M44 9 L88 48 L44 87 L0 48 Z" fill="none" stroke="#1b1b1b" stroke-width=".6"/></svg>';
  function y51(hd) {
    return { bg: '#f2ecda', ph: P(6, 16, 88, 78, { s: 'diamond', f: 'grayscale(1) contrast(1.12) brightness(1.04)', bg: '#3f9bd2' }),
      L: [V(6, 7, 88, 126, Q51, { zi: 2 }),
        V(6, 16, 88, 78, '<svg viewBox="0 0 88 78" preserveAspectRatio="none"><path d="M44 0 L88 39 L44 78 L0 39 Z" fill="none" stroke="#3f9bd2" stroke-width="2.6" stroke-linejoin="round"/><path d="M44 .8 L87 39 L44 77.2 L1 39 Z" fill="none" stroke="#1b1b1b" stroke-width=".5"/></svg>'),
        T('FN', 10, 98, 34, 5.4, { f: FR, w: 800, z: 4.3, c: '#1b1b1b' }), T('LN', 10, 103.6, 37, 7, { f: FR, w: 800, z: 5.6, c: '#1b1b1b' }),
        T('FT', 10, 111.5, 36, 4.6, { f: FR, w: 600, z: 3.4, c: '#1b1b1b' }), T('pf', 10, 116, 36, 4.6, { f: FR, w: 600, z: 3.4, c: '#1b1b1b' })],
      tex: 'grain', bk: R('early', { st: hd, ink: '#fff', hd: '#fff', hi: hd, bx: hd === '#b3261e' ? '#d84a3a' : '#3d6cb8', pn: 'fact' }), sure: 'b', note: hd === '#b3261e' ? 'Red Backs' : 'Blue Backs' };
  }
  def('topps', 1951, [y51('#b3261e'), y51('#1f4e9a')]);

  // ── 1952: the painted portrait inside a thin black line on cream stock; the team's mark on its own square at the lower
  // left, overlapping a name plate framed in a marquee of bulbs, the name in Franklin Gothic capitals over the signature
  var BULBS = 'radial-gradient(circle,#f5d64c 0 30%,transparent 36%) 0 0/1.75cqw 1.75cqw,#17140f';
  function y52(lb) {
    return { bg: CREAM52, ph: P(4.6, 4.6, 90.8, 131.4, { f: PAINT, b: '0 0 0 .45cqw #1c1913' }),
      L: [B(16, 112.5, 75.5, 22, { bg: BULBS }), B(17.8, 114.3, 71.9, 18.4, { bg: '#f4eedb', sh: 'inset 0 0 0 .35cqw #17140f' }),
        flow(39, 115, 49, 6, [{ t: '{NM}', f: 'fr', w: 800, z: 7.6, c: '#1b1a18', ls: .5 }], 'c'), S(37, 120.5, 52, 11, { c: '#1b1a18', z: 7.6 }),
        B(13, 96, 24, 24, { bg: lb, sh: '0 0 0 .5cqw #17140f' }), G(14.5, 97.5, 21, 21)],
      tex: 'grain', bk: R('early', { pn: 'fact' }), sure: 'a' };
  }
  def('topps', 1952, [y52('#f2cf3a'), y52('#e2552f'), y52('#f7f2e2'), y52('#7fb6d8')]);

  // ── 1953: the painting to a thin white edge; a black or red plate at the foot with the name in white Franklin Gothic
  // Condensed and, under it, the position in red or white italic beside the team in yellow capitals; the team's mark in
  // a round badge at the lower right, or on a diamond at the lower left with the plate beside it
  function y53(plate, posc, side) {
    var L = [], r = side === 'r';
    var x = r ? 2.4 : 24, w = r ? 62 : 73.6;
    L.push(B(x, 117.5, w, 20.1, { bg: plate }),
      flow(x + 3, 118.3, w - 6, 9.6, [{ t: '{NM}', f: 'os', w: 700, z: 8.6, c: '#fff', ls: .1 }], r ? 'l' : 'r'),
      flow(x + 3, 128.3, w - 6, 7.4, [{ t: '{pf}', f: 'bc', w: 600, it: 1, z: 7.6, c: posc }, { t: '{FT}', f: 'os', w: 700, z: 7.2, c: '#f4cf3a', dx: 1.6 }], r ? 'l' : 'r'));
    if (r) L.push(B(61.5, 106, 30, 30, { bg: '#f4cf3a', rd: 50, sh: '0 0 0 .45cqw #141414' }), G(64.5, 109, 24, 24, { kind: 'primary' }));
    else L.push(B(6, 109, 22, 22, { bg: '#e2552f', rot: 45, sh: '0 0 0 .5cqw #fff, 0 0 0 .9cqw #141414' }), G(8, 111, 18, 18, { kind: 'primary' }));
    return { bg: '#f8f5ec', ph: P(2.4, 2.4, 95.2, 135.2, { f: PAINT }), L: L, tex: 'grain', bk: R('early', { pn: 'quiz' }), sure: 'a', note: 'painted fronts' };
  }
  def('topps', 1953, [y53('#141414', '#e8402e', 'r'), y53('#d8352a', '#fff', 'r'), y53('#141414', '#e8402e', 'l'), y53('#d8352a', '#fff', 'l')]);

  // ── 1954: a field of one bright color with the portrait large in color and the player again in action in black and
  // white; the name spaced out across the top in red or white heavy Franklin Gothic, the position in italic and the team
  // in condensed capitals under it, the team's mark at the top left or the top right
  function y54(field, nmc, side) {
    var l = side === 'l', tx = l ? 34 : 4, lg = l ? 2.5 : 68;
    return { bg: field, ph: P(2, 26, 78, 112, { f: LITHO, bg: field }),
      L: [I(l ? 60 : 62, l ? 19 : 34, 37, l ? 62 : 62, { f: BWP, pos: '50% 30%', zm: 1.1 }),
        frame('#f6f4ec', 2), G(lg, 2.5, 30, 28, { kind: 'primary' }),
        flow(tx, 2.6, 63, 7.4, [{ t: '{NM}', f: 'fr', w: 900, z: 8.4, c: nmc, ls: .9 }], 'l', nmc === '#fff' ? {} : { st: '#fff', sw: .5 }),
        flow(tx, 10.2, 63, 6.2, [{ t: '{pf}', f: 'bc', w: 800, it: 1, z: 8.4, c: '#1b1b1b' }, { t: '{FT}', f: 'os', w: 700, z: 7.6, c: '#1b1b1b', dx: 1.8 }], 'l'),
        S(42, 116, 54, 16, { c: '#1d1d1d', z: 9.5 })],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a' };
  }
  def('topps', 1954, [y54('#e8692f', '#fff', 'l'), y54('#f2d434', '#d8352a', 'l'), y54('#ece8dc', '#d8352a', 'r'), y54('#3d8ed0', '#fff', 'r'),
    y54('#2f9a57', '#fff', 'l'), y54('#f2d434', '#d8352a', 'r')]);

  // ── 1955 (printed sideways): a field of one color with a large portrait and the player in action, the team's mark on a
  // diamond in the top corner, a black or red band along the foot with the name spaced out in white, the position in
  // italic and the team in italic capitals, set as one line
  function y55(field, band, pc, tc, side) {
    var l = side === 'l';
    return { hz: 1, bg: field, ph: P(l ? 2 : 66, 2, 72, 83, { f: LITHO, bg: field }),
      L: [I(l ? 72 : 30, 4, 34, 80, { f: LITHO, pos: '50% 25%', zm: 1.15 }), frameH('#f7f4ea', 2.2),
        B(l ? 112 : 6, 4.5, 21, 21, { bg: '#d8402f', rot: 45, sh: '0 0 0 .55cqw #fff' }), G(l ? 114 : 8, 6.5, 17, 17, { kind: 'primary' }),
        S(l ? 74 : 6, 52, 52, 20, { c: '#1d1d1d', z: 8.5, rot: -8 }),
        B(2.2, 85.4, 135.6, 9.2, { bg: band }),
        flow(6, 85.6, 128, 9, [{ t: '{NM}', f: 'fr', w: 800, z: 6.4, c: '#fff', ls: .9 }, { t: '{pf}', f: 'bc', w: 800, it: 1, z: 6.6, c: pc, dx: 3.4 },
          { t: '{FT}', f: 'bc', w: 800, it: 1, z: 6.6, c: tc, dx: 1.6 }], 'l', { by: .72 })],
      tex: 'grain', bk: R('gray', { hd: '#3a6f9b', pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1955, [y55('#f4dc3a', '#141414', '#e0442f', '#e0442f', 'l'), y55('#f4dc3a', '#d8352a', '#141414', '#141414', 'r'),
    y55('#ef7a6b', '#141414', '#e0442f', '#e0442f', 'r'), y55('#f2efe2', '#141414', '#e0442f', '#e0442f', 'l'), y55('#8cc8e4', '#d8352a', '#141414', '#141414', 'l')]);

  // ── 1956 (printed sideways): the player in action across the card behind a large portrait; the name in spaced white
  // capitals on a tab in a top corner, the position in italic and the team in condensed capitals on a bar of a second
  // color under it
  function y56(tab, bar, bi, side) {
    var l = side === 'l', x = l ? 4 : 74;
    return { hz: 1, bg: '#efe9d6', ph: P(2, 2, 136, 96, { f: LITHO }),
      L: [I(l ? 72 : 2, 2, 66, 96, { f: LITHO, pos: '50% 20%', zm: 1.05 }), frameH('#efe9d6', 2.2),
        B(x, 4.5, 62, 7.6, { bg: tab, sh: '0 0 0 .35cqw #fff' }), flow(x + 2, 4.9, 58, 6.8, [{ t: '{NM}', f: 'fr', w: 800, z: 8.2, c: '#fff', ls: 1.2 }], 'c'),
        B(x + 1.5, 12.8, 59, 6.4, { bg: bar, sh: '0 0 0 .35cqw #fff' }),
        flow(x + 3, 13.2, 55, 5.6, [{ t: '{pf}', f: 'bc', w: 800, it: 1, z: 8.2, c: bi }, { t: '{FT}', f: 'os', w: 700, z: 8, c: bi, ls: .3, dx: 2 }], 'l'),
        S(l ? 8 : 80, 80, 50, 16, { c: '#1d1d1d', z: 8 })],
      tex: 'grain', bk: R('gray', { pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1956, [y56('#d8352a', '#f6d33c', '#1b1b1b', 'l'), y56('#d8352a', '#3fb0d6', '#1b1b1b', 'r'), y56('#2b8fc9', '#d8352a', '#fff', 'l'),
    y56('#d8352a', '#3fb0d6', '#1b1b1b', 'l'), y56('#2b8fc9', '#f6d33c', '#1b1b1b', 'r')]);

  // ── 1957: the first color photographs, to a narrow white edge; on the photograph at its foot, the first name in small
  // spaced capitals and the last name in heavy Futura, the team in capitals and the position beside it, in two inks
  function y57(a, b, dk) {
    var o = { st: dk ? 'rgba(45,28,12,.55)' : 'rgba(30,20,10,.3)', sw: dk ? .5 : .35 };
    return { bg: WH, ph: P(2.8, 2.8, 94.4, 134.4, { f: EARLY }),
      L: [flow(7, 110, 88, 11, [{ t: '{FN}', f: 'fu', w: 800, z: 7, c: a, ls: .9 }, { t: '{ln}', f: 'fu', w: 800, z: 10.2, c: b, ls: .5, dx: 3 }], 'l', o),
        flow(7, 122, 88, 7.4, [{ t: '{FT}', f: 'fu', w: 800, z: 9.2, c: b, ls: .4 }, { t: '{ps}', f: 'fu', w: 800, z: 9.2, c: a, dx: 4 }], 'l', o)],
      tex: 'grain', bk: R('gray', { hd: '#24467a' }), sure: 'a' };
  }
  def('topps', 1957, [y57('#e0442f', '#2b86c9'), y57('#f4f0e2', '#f4c93a', 1), y57('#e0442f', '#2b86c9'), y57('#f4f0e2', '#f4c93a', 1), y57('#f4c93a', '#f4f0e2', 1)]);

  // ── 1958: the player against one bright color, the name across the top in a bold Century-like serif, the team's mark
  // in a white box at the lower right, and a band at the foot with the position in black and the team in white,
  // yellow or red Franklin Gothic capitals
  function y58(field, nmc, band, tc) {
    return { bg: field, ph: P(2.5, 2.5, 95, 135, { f: EARLY, bg: field }),
      L: [frame('#f1ead6', 2.5), flow(4, 3.8, 92, 13, [{ t: '{nm}', f: "'Wax F Century 58'", w: 700, z: 8.4, c: nmc }], 'c', { by: .76 }),
        B(69, 106, 23, 20, { bg: '#fff', sh: '0 0 0 .5cqw #141414' }), G(70.5, 107.5, 20, 17),
        B(2.5, 126.2, 95, 10.8, { bg: band }),
        flow(5.5, 127.2, 89, 8.8, [{ t: '{PF}', f: 'fr', w: 800, z: 6.4, c: '#141414', ls: .3 }, { t: '{FT}', f: 'fr', w: 800, z: 6.4, c: tc, ls: .3, dx: 6 }], 'l')],
      tex: 'grain', bk: R('gray', { hd: '#c25a1f' }), sure: 'a', note: 'real cards set the player on a plain color, which a photograph here can only approach' };
  }
  def('topps', 1958, [y58('#f2d33c', '#d8352a', '#d8352a', '#fff'), y58('#2f8a4c', '#efe6cf', '#d8352a', '#f4d33c'),
    y58('#ef8a2c', '#f4e6c8', '#3c9ad6', '#fff'), y58('#d8352a', '#fff2c4', '#f4d33c', '#d8352a'), y58('#4a8fd0', '#fff', '#d8352a', '#fff'), y58('#ef9a2c', '#f6ead2', '#3c9ad6', '#fff')]);

  // ── 1959: the photograph in a large circle on a card of one pastel color, the name across the top in lowercase
  // Franklin Gothic Condensed rising a little to the right, the signature in the circle, the team's mark at the lower
  // left, the team and the position in capitals at the right
  function y59(field, nmc, tc) {
    return { bg: field, ph: P(3, 20, 94, 94, { s: 'circle', f: EARLY }),
      L: [frame('#f7f4ec', 2.2), flow(9, 3, 84, 14, [{ t: '{nm}', f: 'nr', w: 700, z: 8.6, c: nmc, ls: .2, lo: 1 }], 'c', { s: { rot: -3 } }), S(10, 90, 80, 16, { c: '#1b1b1b', z: 10 }),
        G(7, 112, 22, 21), flow(30, 119.5, 64, 6.6, [{ t: '{FT}', f: 'fr', w: 800, z: 7.2, c: tc, ls: .2 }], 'r'),
        flow(30, 125.8, 64, 6.4, [{ t: '{PF}', f: 'fr', w: 800, z: 7.2, c: tc, ls: .2 }], 'r')],
      tex: 'grain', bk: R('gray', { hd: '#a23a2d', pn: 'quiz' }), sure: 'a' };
  }
  def('topps', 1959, [y59('#ee8fb4', '#151515', '#151515'), y59('#f4df4a', '#d8352a', '#151515'), y59('#7fbe6a', '#fff', '#151515'), y59('#93c7e3', '#d8352a', '#151515'),
    y59('#e2463a', '#fff', '#f8f0c8'), y59('#c9c2e4', '#151515', '#151515')]);

  // ── 1960 (printed sideways): a color portrait beside a panel of one color holding the player in black and white, a
  // band of another color along the foot with the team's mark and the name in wide Futura capitals spaced out evenly,
  // its letters in two alternating inks, the team and position small under it
  function name60(a, b, id) {
    var xs = []; for (var i = 0; i < 16; i++) xs.push((1 + 6.35 * (i + .5)).toFixed(2));
    return '<svg viewBox="0 0 103 13" preserveAspectRatio="none"><defs><pattern id="' + id + '" patternUnits="userSpaceOnUse" x="1" y="0" width="12.7" height="13">' +
      '<rect width="6.35" height="13" fill="' + a + '"/><rect x="6.35" width="6.35" height="13" fill="' + b + '"/></pattern></defs>' +
      '<text x="' + xs.join(' ') + '" y="11" text-anchor="middle" font-size="9.4" fill="url(#' + id + ')" stroke="#1b1b1b" stroke-opacity=".35" stroke-width=".35" paint-order="stroke" ' +
      'style="font-family:' + SF.fu + ';font-weight:800">{NM}</text></svg>';
  }
  function y60(panel, band, a, b, n) {
    return { hz: 1, bg: '#f7f5ee', ph: P(36, 2.2, 101.8, 71, { f: EARLY }),
      L: [B(2.2, 2.2, 33.8, 71, { bg: panel }), I(4.5, 5, 29, 66, { f: BWP, pos: '50% 25%', zm: 1.1 }), frameH('#f7f5ee', 2.2),
        B(2.2, 73.2, 135.6, 24.6, { bg: band }), G(5, 75.5, 28, 18),
        V(34, 75, 103, 13, name60(a, b, 'n60' + n)),
        flow(37, 88.6, 60, 6.6, [{ t: '{FT}', f: 'fr', w: 800, z: 6.8, c: '#fff', ls: .2 }], 'l'), flow(97, 88.6, 38, 6.6, [{ t: '{PF}', f: 'fr', w: 800, z: 6.8, c: '#fff', ls: .2 }], 'r')],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1960, [y60('#f4d33c', '#3c9a52', '#f4d33c', '#fff', 0), y60('#3fb0d6', '#d8352a', '#fff', '#f4d33c', 1), y60('#ef8fb0', '#f4d33c', '#d8352a', '#2b4f9a', 2),
    y60('#f4d33c', '#2b86c9', '#f4d33c', '#fff', 3), y60('#3c9a52', '#ef8a2c', '#fff', '#f4d33c', 4)]);

  // ── 1961: the photograph in a black line on white stock; at the foot a box with the name in heavy Franklin Gothic
  // capitals and the position under it, and beside it a box with the team's city and nickname, both in a black line
  function y61(a, ai, pc, b, bi) {
    return { bg: WH, ph: P(3.5, 3.5, 93, 115, { f: EARLY, b: '0 0 0 .5cqw #1d1d1d' }),
      L: [B(4, 119.5, 58, 15, { bg: a, sh: '0 0 0 .4cqw #1d1d1d' }), flow(6, 120.2, 54, 8.6, [{ t: '{NM}', f: 'fr', w: 900, z: 8.8, c: ai, ls: .4 }], 'c'),
        flow(6, 128.4, 54, 5.4, [{ t: '{pf}', f: 'fr', w: 800, z: 8.4, c: pc }], 'c'),
        B(62.4, 119.5, 33.6, 15, { bg: b, sh: '0 0 0 .4cqw #1d1d1d' }), flow(63.5, 121, 31.4, 5.8, [{ t: '{ct}', f: 'fr', w: 800, z: 8.4, c: bi }], 'c'),
        flow(63.5, 126.8, 31.4, 5.8, [{ t: '{tm}', f: 'fr', w: 800, z: 8.4, c: bi }], 'c')],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a' }), sure: 'a' };
  }
  def('topps', 1961, [y61('#d8352a', '#fff', '#f6d33c', '#f6d33c', '#d8352a'), y61('#f6d33c', '#d8352a', '#141414', '#d8352a', '#141414'), y61('#f6d33c', '#d8352a', '#141414', '#2f8a4c', '#f6d33c'),
    y61('#2f6fb5', '#fff', '#f6d33c', '#f6d33c', '#2f6fb5'), y61('#d8352a', '#fff', '#f6d33c', '#3fa6dc', '#141414')]);

  // ── 1962: wood grain round the photograph, whose lower right corner is peeled back along a long diagonal to show the
  // wood, the paper curling up off the fold; the first name small and the last name spaced out in white on the wood,
  // the team and position in black under them
  var WOOD = 'repeating-linear-gradient(90deg,rgba(60,32,12,.0) 0 .9cqw,rgba(60,32,12,.32) .9cqw 1.2cqw,rgba(60,32,12,0) 1.2cqw 2.7cqw,rgba(60,32,12,.22) 2.7cqw 3cqw,rgba(255,220,170,.08) 3cqw 4.6cqw),' +
    'repeating-linear-gradient(88deg,rgba(80,45,20,.18) 0 .25cqw,transparent .25cqw 5.3cqw),linear-gradient(90deg,#9c6a3e,#ab7848 30%,#94603a 55%,#a9784b 80%,#99663d)';
  // the peeled corner, from (50, 139) on the foot to (98, 89) on the right edge: wood beyond the fold, the paper's back
  // curling up along it, widest near the top
  var CURL = '<svg viewBox="0 0 52 54" preserveAspectRatio="none"><defs><linearGradient id="c62" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#fdfcf6"/><stop offset=".6" stop-color="#dedbd0"/><stop offset="1" stop-color="#9a958a"/></linearGradient></defs>' +
    '<path d="M47.5 1 C 40 12, 25 30, 2 52 L 11 52 C 25 36, 37 22, 44.5 15 C 46 10, 47 6, 47.5 1 Z" fill="rgba(40,22,8,.45)"/>' +
    '<path d="M48 0 C 39 11, 22 31, 0 52 C 12 44, 26 33, 38 25 C 42 19, 45.5 10, 48 0 Z" fill="url(#c62)" stroke="#3a2714" stroke-width=".35"/>' +
    '<path d="M48 0 C 39 11, 22 31, 0 52" fill="none" stroke="rgba(0,0,0,.4)" stroke-width=".6"/></svg>';
  def('topps', 1962, { bg: WOOD, ph: P(3, 3, 94, 134.5, { f: EARLY, b: '0 0 0 .35cqw #2a1a0c', cp: 'polygon(0 0,100% 0,100% 64%,50% 100%,0 100%)' }),
    L: [V(49, 86, 52, 54, CURL),
      flow(56, 112.5, 41, 5.4, [{ t: '{FN}', f: 'fr', w: 800, z: 8.6, c: '#fff', ls: .4 }], 'r', { s: { zi: 4 } }),
      flow(46, 117.8, 51, 9.6, [{ t: '{LN}', f: 'fr', w: 800, z: 8.6, c: '#fff', ls: 2.6 }], 'r', { s: { zi: 4 } }),
      flow(36, 128.6, 61, 6.4, [{ t: '{FT}', f: 'fr', w: 900, z: 8.4, c: '#1a0f06' }, { t: '{ps}', f: 'fr', w: 900, z: 8.4, c: '#1a0f06', dx: 5 }], 'r', { s: { zi: 4 } })],
    tex: 'grain', bk: R('gray', { hd: '#7a3d8f' }), sure: 'a', note: 'wood grain, the peeled corner' });

  // ── 1963: the photograph over a band of one color holding the first name small and the last name large in heavy
  // Franklin Gothic, the team and position small; a second picture of the player in a colored circle breaking up out of
  // the band
  function y63(band, disc, tc, nc) {
    return { bg: WH, ph: P(2.5, 2.5, 95, 109.5, { f: SIXT }),
      L: [B(2.5, 112, 95, 25.5, { bg: band }), I(52, 92.5, 44, 44, { s: 'circle', bg: disc, sh: '0 0 0 1.1cqw ' + disc, pos: '50% 22%', zm: 1.25 }),
        frame(WH, 2.5),
        flow(5, 112.8, 45, 5.4, [{ t: '{FN}', f: 'fr', w: 800, z: 8.6, c: nc || '#fff', ls: .3 }], 'l'),
        flow(5, 117.6, 47, 11, [{ t: '{LN}', f: 'fr', w: 900, z: 9, c: nc || '#fff', ls: .2 }], 'l'),
        flow(5, 129.4, 46, 5.8, [{ t: '{FT}', f: 'fr', w: 800, z: 8.2, c: tc }, { t: '{ps}', f: 'fr', w: 800, z: 8.2, c: tc, dx: 6 }], 'l')],
      tex: 'grain', bk: R('gray', { st: '#e9b9a7', hd: '#3a3a3a' }), sure: 'a' };
  }
  def('topps', 1963, [y63('#58b2db', '#ef7f2e', '#111'), y63('#4aa05a', '#ef7f2e', '#f4e8a0'), y63('#d8352a', '#f6d33c', '#fff'), y63('#f2d33c', '#d8352a', '#111', '#d8352a'),
    y63('#8e5fb0', '#f6d33c', '#fff'), y63('#ef8a2c', '#58b2db', '#111')]);

  // ── 1964: the team's name in large Franklin Gothic capitals across the top, the photograph, the name in yellow and the
  // position in lowercase in a band at the foot
  function y64(tmc, band, nmc, pc) {
    return { bg: WH, ph: P(3, 16.5, 94, 106.5, { f: SIXT }),
      L: [flow(3, 2.2, 94, 14, [{ t: '{TM}', f: 'fr', w: 800, z: 10.4, c: tmc, ls: .25 }], 'c', { by: .86 }), B(3, 123, 94, 14, { bg: band }),
        flow(7, 125.4, 56, 9, [{ t: '{NM}', f: 'fr', w: 800, z: 7.6, c: nmc, ls: .2 }], 'l'), flow(60, 125.4, 34, 9, [{ t: '{pf}', f: 'fr', w: 600, z: 7.6, c: pc, lo: 1 }], 'r')],
      tex: 'grain', bk: R('gray', { st: '#d6c79a', hd: '#c04a2a', pn: 'quiz' }), sure: 'a' };
  }
  def('topps', 1964, [y64('#7e3f9a', '#232323', '#f6d33c', '#fff'), y64('#d8352a', '#232323', '#f6d33c', '#fff'), y64('#151515', '#2d2d2d', '#f6d33c', '#fff'),
    y64('#2b6db3', '#232323', '#f6d33c', '#fff'), y64('#e2a52c', '#232323', '#f6d33c', '#fff'), y64('#5aa040', '#232323', '#f6d33c', '#fff')]);

  // ── 1965: the photograph in a thick frame of one color with rounded corners inside a white edge; a pennant in yellow
  // or white with the team's mark at its hoist and the team's name in black condensed capitals along it, the position
  // and the name at the lower right in white Franklin Gothic
  function pen65(pc) {
    return '<svg viewBox="0 0 62 34" preserveAspectRatio="none"><path d="M2.5 13.5 L60 3.5 L10 32 Z" fill="' + pc + '" stroke="#1b1b1b" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M2.5 13.5 L10 32" stroke="#1b1b1b" stroke-width="2.6"/>' +
      '<text transform="translate(14.5 23.6) rotate(-21)" font-size="11" fill="#141414" style="font-family:\'Wax Block\';font-weight:700" letter-spacing=".3" data-fit="36">{TM}</text></svg>';
  }
  function y65(fr, pc) {
    return { bg: fr, ph: P(5.6, 6, 88.8, 110, { f: SIXT, s: 'rd', b: '0 0 0 .55cqw #fff' }),
      L: [B(2.2, 3.4, 95.6, 134.4, { rd: '5.5cqw', sh: '0 0 0 6cqw #f8f6ef' }), V(4, 99, 62, 34, pen65(pc || '#f6d33c')), G(6.5, 110.5, 9, 9),
        flow(50, 119.6, 44, 5.4, [{ t: '{PF}', f: 'fr', w: 800, z: 8.4, c: '#fff', ls: .4 }], 'r'),
        flow(28, 125.4, 66, 9.6, [{ t: '{NM}', f: 'fr', w: 900, z: 8.2, c: '#fff', ls: .4 }], 'r')],
      tex: 'grain', bk: R('gray', { hd: '#1e5f8b' }), sure: 'a' };
  }
  def('topps', 1965, [y65('#d9338a'), y65('#7b4fa6', '#fff'), y65('#5aa95a', '#fff'), y65('#3f8fd0'), y65('#ef8a24', '#fff'), y65('#d8352a'), y65('#5c4a8a', '#fff'), y65('#e6b52c', '#fff')]);

  // ── 1966: the photograph to a white edge, the team's name on a band across the upper left corner, the name and the
  // position on a strip of the same color at the foot
  function y66(c, nmc, pc) {
    var band = '<svg viewBox="0 0 32 32" preserveAspectRatio="none"><path d="M0 19 L19 0 L30.5 0 L0 30.5 Z" fill="' + c + '"/>' +
      '<text transform="translate(16.4 16.4) rotate(-45)" text-anchor="middle" y="2.3" font-size="6.4" fill="' + nmc + '" style="font-family:' + SF.fr + ';font-weight:800" letter-spacing=".2" data-fit="22">{TM}</text></svg>';
    return { bg: WH, ph: P(2.6, 2.6, 94.8, 120.8, { f: SIXT }),
      L: [V(2.6, 2.6, 32, 32, band),
        B(2.6, 123.4, 94.8, 14, { bg: c }), flow(6, 125.6, 56, 9.4, [{ t: '{NM}', f: 'fr', w: 900, z: 7.6, c: nmc, ls: .2 }], 'l'),
        flow(64, 125.6, 30, 9.4, [{ t: '{pf}', f: 'fr', w: 700, z: 7.4, c: pc, lo: 1 }], 'r')],
      tex: 'grain', bk: R('gray', { hd: '#2b2b2b' }), sure: 'a' };
  }
  def('topps', 1966, [y66('#d8352a', '#f6d33c', '#fff'), y66('#3c9a52', '#f6d33c', '#fff'), y66('#b6d33c', '#1b1b1b', '#1b1b1b'), y66('#2b6db3', '#f6d33c', '#fff'), y66('#ef8a2c', '#1b1b1b', '#1b1b1b')]);

  // ── 1967: the photograph nearly to the edge, the name and the position small in white and yellow across the top, the
  // signature on the picture, the team's name in large heavy Franklin Gothic capitals at the foot with a black outline
  // and shadow
  function y67(tc) {
    return { bg: '#f1eee4', ph: P(2.4, 2.4, 95.2, 135.2, { f: SIXT }),
      L: [flow(5, 3.6, 90, 6.6, [{ t: '{NM}', f: 'fr', w: 900, z: 8.4, c: '#fff', ls: .4 }, { t: '•', f: 'fr', w: 900, z: 8.4, c: '#f6d33c', dx: 2 }, { t: '{PS}', f: 'fr', w: 900, z: 8.4, c: '#f6d33c', dx: 2 }], 'l', { st: 'rgba(0,0,0,.35)', sw: .5 }),
        S(6, 84, 66, 20, { c: '#1d1d1d', z: 10 }),
        flow(3, 117, 94, 18.5, [{ t: '{TM}', f: 'fr', w: 900, z: 9.4, c: tc, ls: .3 }], 'c', { st: '#141414', sw: .55, shd: .7, by: .86 })],
      tex: 'grain', bk: R('gray', { st: '#d1c3a2', hd: '#2a6b37' }), sure: 'a' };
  }
  def('topps', 1967, [y67('#c6d63a'), y67('#e0352a'), y67('#2bb1d6'), y67('#f6d33c'), y67('#ef7f2e')]);

  // ── 1968: burlap round a photograph with rounded corners in a black line, a circle of one color at the lower right
  // with the position and the team, the name in Futura italic capitals at the lower left, the last name larger in color
  var BURLAP = 'radial-gradient(circle at 50% 50%,rgba(105,70,28,.42) 0 20%,transparent 30%) 0 0/1.25cqw 1.25cqw,' +
    'repeating-linear-gradient(0deg,rgba(255,240,205,.35) 0 .3cqw,transparent .3cqw 1.25cqw),repeating-linear-gradient(90deg,rgba(120,85,40,.25) 0 .3cqw,transparent .3cqw 1.25cqw),#d6bd8c';
  function y68(c, pc, tc) {
    return { bg: BURLAP, ph: P(5, 4.5, 91, 114, { f: SIXT, s: 'rd', b: '0 0 0 .7cqw #1b1b1b' }),
      L: [B(5, 4.5, 91, 114, { rd: '5cqw', sh: '0 0 0 .9cqw #1b1b1b' }), B(63.5, 104.5, 33.5, 33.5, { bg: c, rd: 50, sh: '0 0 0 .9cqw #fff' }),
        flow(65, 111.6, 30.5, 5, [{ t: '{PF}', f: 'fr', w: 800, z: 8, c: pc, ls: .2 }], 'c'),
        flow(65, 116.8, 30.5, 10.2, [{ t: '{TM}', f: 'os', w: 700, z: 9, c: tc || '#fff' }], 'c'),
        flow(6, 120.4, 56, 6.6, [{ t: '{FN}', f: 'fu', w: 800, it: 1, z: 8.4, c: '#1b1b1b', ls: .3 }], 'c'),
        flow(5, 126.6, 58, 11, [{ t: '{LN}', f: 'fu', w: 800, it: 1, z: 9, c: '#e5502a', ls: .5 }], 'c', { st: 'rgba(80,30,10,.5)', sw: .25 })],
      tex: 'grain', bk: R('gray', { st: '#d9c88f', hd: '#7d3b2a' }), sure: 'a', note: 'burlap' };
  }
  def('topps', 1968, [y68('#f0612a', '#f6e04a', '#f6e04a'), y68('#3a9be0', '#f6e04a'), y68('#9b8fc4', '#fff'), y68('#f2c62c', '#d8352a', '#d8352a'), y68('#3c9a52', '#f6e04a'), y68('#d8352a', '#f6e04a')]);

  // ── 1969: the photograph with rounded corners in a black line on white stock, a circle of one color at the upper right
  // with the name and the position, the team's name in large spaced Futura capitals with a black outline across the
  // foot of the picture
  function y69(c, nmc, ac, tc) {
    return { bg: WH, ph: P(3.2, 3.2, 93.6, 133.6, { f: SIXT, s: 'rd', b: '0 0 0 .55cqw #1b1b1b' }),
      L: [B(3.2, 3.2, 93.6, 133.6, { rd: '6cqw', sh: '0 0 0 .55cqw #1b1b1b' }), B(59.5, 6, 33, 33, { bg: c, rd: 50, sh: '0 0 0 .5cqw #1b1b1b' }),
        flow(61, 11.6, 30, 5.4, [{ t: '{FN}', f: 'fr', w: 800, z: 8.8, c: ac }], 'c'),
        flow(61, 16.8, 30, 9.2, [{ t: '{LN}', f: 'fr', w: 900, z: 8.4, c: nmc }], 'c'),
        flow(61, 26, 30, 5.4, [{ t: '{pf}', f: 'fr', w: 800, z: 8.6, c: ac }], 'c'),
        flow(6, 118, 88, 14.5, [{ t: '{TM}', f: 'fu', w: 800, z: 8.6, c: tc, ls: 1.6 }], 'c', { st: '#141414', sw: .55 })],
      tex: 'grain', bk: R('gray', { st: '#e7b4b9', hd: '#2b2b2b' }), sure: 'a' };
  }
  def('topps', 1969, [y69('#3a9be0', '#fff', '#fff', '#f6d33c'), y69('#d8352a', '#fff', '#fff', '#f6d33c'), y69('#f6d33c', '#d8352a', '#141414', '#fff'),
    y69('#3c9a52', '#fff', '#141414', '#f6d33c'), y69('#ef7f2e', '#fff', '#141414', '#e8402e')]);
})(typeof window !== 'undefined' ? window : globalThis);
