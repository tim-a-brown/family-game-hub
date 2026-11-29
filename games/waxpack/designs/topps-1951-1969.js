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
  var SF = { wd: "'Wax F Wide 57'", fr: "'Wax F Franklin 50s'", fu: "'Wax F Futura 50s'", nr: "'Wax F Narrow 59'", os: "'Wax Block'", bc: "'Wax Cond'" };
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

  // each set's words for the positions (spec.pos): 1953-1956 the words in full, lowercased on the card
  var POSFULL = { base: 'full', OF: 'Outfield' };
  var POS61 = { P: 'Pitcher', C: 'Catcher', '1B': 'First Base', '2B': 'Second Base', '3B': 'Third Base', SS: 'Shortstop', OF: 'Outfield', DH: 'Des. Hitter' };
  var POS68 = { P: 'PITCHER', C: 'CATCHER', '1B': '1st BASE', '2B': '2nd BASE', '3B': '3rd BASE', SS: 'SHORTSTOP', OF: 'OUTFIELD' };
  // the Topps All-Star Rookie trophy (1961-1972), on the card after a player's season on the Topps All-Star Rookie team
  // (asrookie.js): a batter on a gold cup and plinth, TOPPS and the team's year, ALL-STAR, ROOKIE on its base
  function trophy(x, y, w, h) {
    return V(x, y, w, h, '<svg viewBox="0 0 22 50" preserveAspectRatio="none"><g stroke="#1b1407" stroke-width=".45" stroke-linejoin="round">' +
      '<path d="M9.6 3.2 C 10 1.6 12.4 1.6 12.6 3.2 L12.2 5.4 L13.8 7 L16 3.6 L16.6 4 L14.6 8.8 L13.4 10 L13.8 15 L15.4 18.4 L13.2 18.6 L11.6 14.4 L10.4 18.6 L8 18.4 L9.6 14.6 L9 9.6 L7.4 8.4 Z" fill="#e3b63a"/>' +
      '<path d="M5 18.8 H17 L16 21 H6 Z" fill="#e8c24a"/><path d="M8.4 21 H13.6 L12.8 24 H9.2 Z" fill="#c9962a"/>' +
      '<path d="M3.4 24 H18.6 C 18.6 28, 15.6 29.6, 14 30 H8 C 6.4 29.6, 3.4 28, 3.4 24 Z" fill="#f0cc4c"/><path d="M8 30 H14 L14.6 32 H7.4 Z" fill="#c9962a"/>' +
      '<rect x="2.2" y="32" width="17.6" height="16.4" fill="#f4d64a"/></g>' +
      '<g fill="#1b1407" text-anchor="middle" style="font-family:\'Wax Block\';font-weight:700"><text x="11" y="37.4" font-size="4.2" data-fit="16">TOPPS {asr}</text>' +
      '<text x="11" y="42.2" font-size="4.4" data-fit="16">ALL-STAR</text><text x="11" y="47" font-size="4.4" data-fit="16">ROOKIE</text></g></svg>', { when: 'asr', zi: 5 });
  }
  // the 1962 rookie star: a yellow star at the top left with the year over ROOKIE
  var STAR62 = V(5, 5, 22, 21, '<svg viewBox="0 0 22 21" preserveAspectRatio="none"><path d="M11 .6 L13.6 7.6 L21.2 7.8 L15.2 12.6 L17.4 20.2 L11 15.8 L4.6 20.2 L6.8 12.6 L.8 7.8 L8.4 7.6 Z" fill="#f6e24a" stroke="#1b1b1b" stroke-width=".55" stroke-linejoin="round"/>' +
    '<text x="11" y="11.6" text-anchor="middle" font-size="4.4" fill="#1b1b1b" style="font-family:\'Wax Block\';font-weight:700">{YR}</text><text x="11" y="15.2" text-anchor="middle" font-size="2.8" fill="#d8352a" style="font-family:\'Wax Block\';font-weight:700">ROOKIE</text></svg>', { when: 'rc', zi: 5 });

  // ── 1951: the Red Backs and Blue Backs, game cards a little wider than the rest (drawn in a 109 by 140 box squeezed
  // to the card): a red line with round corners inside a cream edge, quartered by the photograph's diamond on blue, the
  // top right and bottom left quarters yellow, a black rule from the frame to the diamond's top and bottom points; the
  // play's red baseball with its "1" and SINGLE at the top left and again upside down at the bottom right; a small batter
  // drawn at the top right; the name over a line of words in the yellow lower left; "No. 38 IN A SERIES OF 52" along the
  // diamond's lower right edge (each player keeps one number)
  function ball51() {
    return '<circle cx="13.6" cy="16.6" r="9.4" fill="#e0372d"/>' +
      '<path d="M7.2 9.6 C 9.6 13.6 9.6 19.6 7.2 23.6 M20 9.6 C 17.6 13.6 17.6 19.6 20 23.6" fill="none" stroke="#fff" stroke-width=".55" stroke-dasharray="1 .9"/>' +
      '<text x="13.8" y="21.8" text-anchor="middle" font-size="13.4" fill="#fff" style="font-family:' + SF.fr + ';font-weight:700">1</text>' +
      '<text transform="translate(3.2 37.6) rotate(-14)" font-size="10.6" fill="#e0372d" style="font-family:' + SF.os + ';font-weight:700" letter-spacing="-.2" textLength="23.5" lengthAdjust="spacingAndGlyphs">SINGLE</text>';
  }
  var BAT51 = '<g stroke="#1b1b1b" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M80.4 8.6 L78.6 21.6" stroke-width="1.5"/><path d="M80.4 8.6 L78.6 21.6" stroke="#e6c48c" stroke-width=".8"/>' +
    '<path d="M87 32.4 L93.2 36.4 L97.6 41.4 M86 32.8 L84.6 39.8 L85.6 47.4" fill="none" stroke-width="2.6"/>' +
    '<path d="M87 32.4 L93.2 36.4 L96.2 39.8 M86 32.8 L84.6 39.8 L85 44.6" fill="none" stroke="#fff" stroke-width="1.7"/>' +
    '<path d="M95.6 39 L98 42 M85 44 L85.4 47.6" fill="none" stroke="#6e1d18" stroke-width="1.5"/>' +
    '<path d="M97.6 41.6 L100 42.8 M85.4 48 L88 49.6" fill="none" stroke-width="1.6"/>' +
    '<path d="M81 22.6 L84.6 22 L88.4 32.2 L84.8 34 Z" fill="#fff" stroke-width=".45"/>' +
    '<path d="M82.2 23.4 L79 21.6" stroke-width="1.6"/><path d="M82.2 23.4 L79 21.6" stroke="#fff" stroke-width=".8"/>' +
    '<circle cx="83.2" cy="19.6" r="2" fill="#f2d6b6" stroke-width=".4"/><path d="M81.2 19 C 81.4 16.8 84.6 16.6 85 18.6 L86.2 18.8 L81.2 19.4 Z" fill="#2a2a2a" stroke-width=".25"/></g>';
  function q51(n) {
    return '<svg viewBox="0 0 109.2 140"><defs><clipPath id="q51"><rect x="4.6" y="6" width="100" height="127.4" rx="8"/></clipPath></defs>' +
      '<g clip-path="url(#q51)"><path d="M53.4 0 H109 V70 H99.6 L53.4 21 Z" fill="#f3d33f"/><path d="M0 70 H7 L53.4 119.2 V140 H0 Z" fill="#f3d33f"/></g>' +
      '<path d="M53.4 6 V21 M53.4 119.2 V133.4" stroke="#1b1b1b" stroke-width=".55"/>' +
      '<path d="M53.4 21 L99.6 70 L53.4 119.2 L7 70 Z" fill="none" stroke="#1b1b1b" stroke-width=".55"/>' +
      '<rect x="4.6" y="6" width="100" height="127.4" rx="8" fill="none" stroke="#d6362c" stroke-width=".8"/>' +
      ball51() + '<g transform="rotate(180 54.6 70)">' + ball51() + '</g>' + BAT51 +
      '<text transform="translate(60.4 117.8) rotate(-46.5)" font-size="4.3" fill="#1b1b1b" style="font-family:' + SF.fu + ';font-weight:600" letter-spacing=".15" data-fit="53">No. ' + n + ' IN A SERIES OF 52</text>' +
      '<text x="11" y="94.4" font-size="4.8" fill="#1b1b1b" style="font-family:' + SF.fr + ';font-weight:800" data-fit="38">{FN}</text>' +
      '<text x="11" y="102.8" font-size="4.8" fill="#1b1b1b" style="font-family:' + SF.fr + ';font-weight:800" data-fit="40">{LN}</text>' +
      '<text x="11" y="108.2" font-size="3.8" fill="#1b1b1b" style="font-family:' + SF.fu + ';font-weight:600" data-fit="34">{ft}</text>' +
      '<text x="11" y="112.6" font-size="3.8" fill="#1b1b1b" style="font-family:' + SF.fu + ';font-weight:600" data-fit="34">{pf}.</text></svg>';
  }
  function y51(hd, n) {
    return { cw: 109.2, bg: '#efe8d6', ph: P(7, 21, 92.6, 98.2, { s: 'diamond', f: 'grayscale(1) contrast(1.12) brightness(1.04)', bg: '#3a9ad6', pos: '50% 20%' }),
      L: [V(0, 0, 109.2, 140, q51(n), { zi: 2 })],
      tex: 'grain', bk: R('early', { st: hd, ink: '#fff', hd: '#fff', hi: hd, bx: hd === '#b3261e' ? '#d84a3a' : '#3d6cb8', pn: 'fact' }), sure: 'a', note: hd === '#b3261e' ? 'Red Backs' : 'Blue Backs' };
  }
  var V51 = []; for (var n51 = 1; n51 <= 52; n51++) V51.push(y51('#b3261e', n51), y51('#1f4e9a', n51));
  def('topps', 1951, V51);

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

  // ── 1953: the painting to a thin edge; a black (now and then red) plate from a fifth of the way across to the right
  // edge, the first name in mixed case and the last in capitals, white condensed gothic set to the right, under it the
  // position in red (or white) italic lowercase beside the team in yellow capitals; the team's own logo of the day at
  // the lower left, standing over the plate's left end
  function y53(plate, posc) {
    return { pos: POSFULL, bg: '#f8f5ec', ph: P(1.2, 1.2, 97.6, 137.6, { f: PAINT }),
      L: [B(21.3, 115.3, 77.5, 21.5, { bg: plate }),
        flow(24, 117.2, 72.6, 10, [{ t: '{fn}', f: 'os', w: 600, z: 8.6, c: '#f4efdc' }, { t: '{LN}', f: 'os', w: 600, z: 8.6, c: '#f4efdc', dx: 1.8 }], 'r', { by: .86 }),
        flow(24, 128.6, 72.6, 7.2, [{ t: '{pf}', f: 'bc', w: 600, it: 1, z: 7.4, c: posc, lo: 1, ls: .4 }, { t: '{FT}', f: 'os', w: 600, z: 7.2, c: '#f4d43a', dx: 2.2, ls: .5 }], 'r', { by: .84 }),
        G(4, 98.5, 32, 30, { kind: 'primary' })],
      tex: 'grain', bk: R('early', { pn: 'quiz' }), sure: 'a', note: 'painted fronts' };
  }
  def('topps', 1953, [y53('#141414', '#e23c2c'), y53('#141414', '#e23c2c'), y53('#141414', '#e23c2c'), y53('#c8302a', '#fff')]);

  // ── 1954: a field of one bright color, the portrait large in color at the lower left and the player again in action at
  // the upper right, both standing free on the field (no box); the name spaced out across the top in heavy Franklin
  // Gothic, the position in lowercase italic and the team in condensed capitals under it, the team's mark of the day in
  // the top corner
  function y54(field, nmc, side, n) {
    var l = side === 'l', tx = l ? 33.5 : 4, lg = l ? 2.5 : 68;
    return { pos: POSFULL, bg: field, ph: P(l ? 2 : 26, 34, 72, 104, { f: LITHO, bg: field, pos: '50% 15%', cut: true, edge: 1 }),
      L: [I(l ? 46 : 2, 22, 52, 86, { f: 'saturate(.75) sepia(.2) contrast(1.05) brightness(1.06)', pos: '50% 30%', zm: 1, cut: true, bg: 'transparent', feather: 3 }),
        frame('#f6f4ec', 1.6), G(lg, 2.2, 29.5, 30, { kind: 'primary' }),
        flow(tx, 2.6, 62.5, 7.2, [{ t: '{NM}', f: 'fr', w: 900, z: 8.4, c: nmc, ls: .9 }], l ? 'r' : 'l', nmc === '#fff' ? {} : { st: '#fff', sw: .5 }),
        flow(tx, 10.6, 62.5, 6.4, [{ t: '{pf}', f: 'bc', w: 700, it: 1, z: 8.4, c: '#1b1b1b', lo: 1 }, { t: '{FT}', f: 'os', w: 600, z: 7.8, c: '#1b1b1b', dx: 1.8, ls: .5 }], l ? 'r' : 'l'),
        S(l ? 46 : 8, 98, 50, 36, { c: '#1d1d1d', z: 9.5, rot: -55 })],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a' };
  }
  def('topps', 1954, [y54('#ec7a34', '#fff', 'l', 0), y54('#f2d434', '#d8352a', 'l', 1), y54('#ece8dc', '#d8352a', 'r', 2), y54('#3d8ed0', '#fff', 'r', 3),
    y54('#2f9a57', '#fff', 'l', 4), y54('#f2d434', '#d8352a', 'r', 5)]);

  // ── 1955 (printed sideways): a field of one pale color with a large portrait at one end and the player in action at the
  // other, both standing free on the field; the team's mark of the day on a red diamond in the top corner over the action
  // picture; a dark green band along the foot with the name in spaced white capitals, the position in yellow lowercase
  // italic and the team in yellow condensed capitals, set as one line
  function y55(field, band, pc, side, n) {
    var l = side === 'l';
    return { pos: POSFULL, hz: 1, bg: field, ph: P(l ? 1.5 : 68, 1.5, 70.5, 85.5, { f: LITHO, bg: field, pos: '50% 12%', cut: true }),
      L: [I(l ? 76 : 18, 3, 48, 72, { f: LITHO, pos: '50% 30%', zm: 1, cut: true, bg: 'transparent', feather: 3 }),
        frameH('#f4f0e2', 1.5),
        B(l ? 111.5 : 7.5, 7.3, 21.4, 21.4, { bg: '#d8402f', rot: 45, zi: 5 }), G(l ? 113 : 9, 8.8, 18.4, 18.4, { kind: 'primary', zi: 5 }),
        S(l ? 60 : 4, 62, 74, 20, { c: '#1d1d1d', z: 8.5, rot: -4, zi: 5 }),
        B(3.3, 87.4, 133.5, 8.9, { bg: band, zi: 5 }),
        flow(5.5, 87.6, 129, 8.5, [{ t: '“{FN}” {LN}', f: 'fr', w: 800, z: 6.6, c: '#fff', ls: 1 }, { t: '{pf}', f: 'bc', w: 700, it: 1, z: 7.4, c: pc, dx: 3.2, lo: 1 },
          { t: '{FT}', f: 'os', w: 600, z: 7, c: pc, dx: 2.4, ls: .6 }], 'l', { by: .74, s: { zi: 6 } })],
      tex: 'grain', bk: R('gray', { hd: '#3a6f9b', pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1955, [y55('#f5e874', '#2c6b55', '#f2e05a', 'l', 0), y55('#f5e874', '#2c6b55', '#f2e05a', 'r', 1), y55('#9fd0e6', '#2c6b55', '#f2e05a', 'l', 2),
    y55('#f1ede0', '#2c6b55', '#f2e05a', 'r', 3), y55('#f5e874', '#2c6b55', '#f2e05a', 'l', 4), y55('#ef8f7a', '#2c6b55', '#f2e05a', 'r', 5)]);

  // ── 1956 (printed sideways): a painted ballpark across the card (the outfield wall with its big red lettering, a green
  // strip, the warning track), the portrait large at one end and the player in action small on the field, both standing
  // free in the scene; the name in spaced white capitals on a blue (or red) tab at the top left and the position in
  // lowercase italic with the team in condensed capitals on a red (or yellow) bar under it
  var STOPS56 = [['#efe7cc', 0, 17], ['#ecd05a', 17, 58], ['#2f8a4c', 58, 63], ['#e3d6ae', 63, 100]];
  var BG56 = 'linear-gradient(180deg,' + STOPS56.map(function (q) { return q[0] + ' ' + q[1] + '% ' + q[2] + '%'; }).join(',') + ')';
  function wall56(x0) {
    return '<svg viewBox="0 0 140 100" preserveAspectRatio="none"><text x="' + (x0 + 2) + '" y="56" font-size="34" fill="#d63a2c" textLength="54" lengthAdjust="spacingAndGlyphs" style="font-family:\'Wax Block\';font-weight:700">SCORE</text></svg>';
  }
  function y56(tab, bar, bi, side, n) {
    var l = side === 'l', x = l ? 2.7 : 73;
    return { pos: POSFULL, hz: 1, bg: BG56, ph: P(l ? 62 : 1.5, 1.5, 76.5, 97, { f: LITHO, pos: '50% 15%', cut: true, bg: BG56, stroke: { c: '#f4efe0', w: .5 } }),
      L: [V(0, 0, 140, 100, wall56(l ? 4 : 78), { zi: 1, o: .9 }), I(l ? 10 : 80, 22, 48, 74, { f: LITHO, pos: '50% 35%', zm: 1, cut: true, bg: 'transparent', feather: 4 }),
        frameH('#efe9d6', 1.5),
        B(x, 2.8, 62, 8.5, { bg: tab, sh: '0 0 0 .35cqw #fff', zi: 5 }), flow(x + 2, 3.1, 58, 8, [{ t: '{NM}', f: 'fr', w: 800, z: 8.2, c: '#fff', ls: 1.2 }], 'c', { s: { zi: 6 } }),
        B(x + 1, 13.2, 60, 7.9, { bg: bar, sh: '0 0 0 .35cqw #fff', zi: 5 }),
        flow(x + 3, 13.6, 56, 7.2, [{ t: '{pf}', f: 'bc', w: 700, it: 1, z: 8.2, c: bi, lo: 1 }, { t: '{FT}', f: 'os', w: 600, z: 8, c: bi, ls: .3, dx: 2 }], 'c', { s: { zi: 6 } }),
        S(l ? 30 : 84, 74, 44, 16, { c: '#1d1d1d', z: 8, zi: 5 })],
      tex: 'grain', bk: R('gray', { pn: 'cartoon' }), sure: 'b', note: 'printed sideways: the painted ballpark is drawn plainly' };
  }
  def('topps', 1956, [y56('#2b8fc9', '#e0442f', '#1b1b1b', 'l', 0), y56('#d8352a', '#f6d33c', '#1b1b1b', 'l', 1), y56('#2b8fc9', '#e0442f', '#1b1b1b', 'l', 2),
    y56('#d8352a', '#3fb0d6', '#1b1b1b', 'l', 3), y56('#2b8fc9', '#f6d33c', '#1b1b1b', 'r', 4)]);

  // ── 1957: the first color photographs, to a narrow white edge; on the photograph at its foot, the first name in small
  // spaced capitals and the last name in heavy Futura, the team in capitals and the position beside it, in two inks
  function y57(a, b, dk) {
    var o = dk ? { st: 'rgba(45,28,12,.45)', sw: .35 } : {};
    return { pos: { base: 'abbr', OF: 'OF', P: 'P', C: 'C' }, bg: WH, ph: P(2.2, 2.2, 95.6, 135.6, { f: 'saturate(1.35) contrast(1.04) sepia(.22) brightness(1.03)' }),
      L: [flow(11, 112, 82, 12.8, [{ t: '{FN}', f: 'wd', w: 800, z: 5.4, c: a, ls: .3 }, { t: '{ln}', f: 'wd', w: 800, z: 5.4, c: b, ls: .3, dx: 3.4 }], 'l', o),
        flow(11, 125, 82, 9.5, [{ t: '{FT}', f: 'wd', w: 800, z: 6.2, c: b, ls: .2 }, { t: '{ps}', f: 'wd', w: 800, z: 6.2, c: a, dx: 6 }], 'l', o)],
      tex: 'grain', bk: R('gray', { hd: '#24467a' }), sure: 'a' };
  }
  def('topps', 1957, [y57('#e0442f', '#2b86c9'), y57('#f4f0e2', '#f4c93a', 1), y57('#e0442f', '#2b86c9'), y57('#f4f0e2', '#f4c93a', 1), y57('#f4c93a', '#f4f0e2', 1)]);

  // ── 1958: the player against one bright color, the name across the top in a bold Century-like serif, the team's mark
  // in a white box at the lower right, and a band at the foot with the position in black and the team in white,
  // yellow or red Franklin Gothic capitals
  function y58(field, nmc, band, tc) {
    return { pos: 'of', bg: field, ph: P(2.6, 2.6, 94.8, 134.8, { f: EARLY, bg: field, pos: '50% 12%', cut: true }),
      L: [frame('#efe8d4', 2.6), flow(5, 2, 90, 16.4, [{ t: '{nm}', f: "'Wax F Century 58'", w: 700, z: 8.6, c: nmc, ls: .25 }], 'c', { by: .8 }),
        G(69.5, 101.5, 27, 25, { kind: 'primary' }),
        B(2.6, 125.6, 94.8, 11, { bg: band }),
        flow(6, 126.6, 88, 9, [{ t: '{PF}', f: 'wd', w: 800, z: 6.2, c: '#2a1210', ls: .2 }, { t: '{FT}', f: 'wd', w: 800, z: 6.2, c: tc, ls: .2, dx: 7 }], 'c')],
      tex: 'grain', bk: R('gray', { hd: '#c25a1f' }), sure: 'a', note: 'real cards set the player on a plain color, which a photograph here can only approach' };
  }
  def('topps', 1958, [y58('#f2d33c', '#d8352a', '#d8352a', '#fff'), y58('#2f8a4c', '#ddd5b8', '#d8352a', '#f4d33c'),
    y58('#ef8a2c', '#f4e6c8', '#3c9ad6', '#fff'), y58('#d8352a', '#fff2c4', '#f4d33c', '#d8352a'), y58('#4a8fd0', '#fff', '#d8352a', '#fff'), y58('#ef9a2c', '#f6ead2', '#3c9ad6', '#fff')]);

  // ── 1959: the photograph in a large circle on a card of one pastel color, the name across the top in lowercase
  // Franklin Gothic Condensed rising a little to the right, the signature in the circle, the team's mark at the lower
  // left, the team and the position in capitals at the right
  function y59(field, nmc, tc) {
    return { pos: 'of', bg: field, ph: P(3.4, 24, 94, 98, { s: 'circle', f: EARLY, pos: '50% 20%' }),
      L: [frame('#f6efe2', 2.6), flow(14, 2.4, 74, 22, [{ t: '{nm}', f: 'nr', w: 700, z: 8.6, c: nmc, lo: 1 }], 'c', { by: .8, s: { rot: -5 } }), S(17, 93, 76, 19, { c: '#1b1b1b', z: 12, rot: -3 }),
        G(10, 113, 25, 21, { kind: 'primary' }), flow(36, 123.2, 58.5, 6, [{ t: '{FT}', f: 'wd', w: 800, z: 7.6, c: tc, ls: .5 }], 'r'),
        flow(36, 128.4, 58.5, 6, [{ t: '{PF}', f: 'wd', w: 800, z: 7.6, c: tc, ls: .3 }], 'r')],
      tex: 'grain', bk: R('gray', { hd: '#a23a2d', pn: 'quiz' }), sure: 'a' };
  }
  def('topps', 1959, [y59('#ee8fb4', '#151515', '#151515'), y59('#f4df4a', '#d8352a', '#151515'), y59('#7fbe6a', '#fff', '#151515'), y59('#93c7e3', '#d8352a', '#151515'),
    y59('#e2463a', '#fff', '#f8f0c8'), y59('#c9c2e4', '#151515', '#151515')]);

  // ── 1960 (printed sideways): a color portrait across the card; at the left end a panel of one color holding the player
  // in action in black and white, cut out on it; a band of a second color along the foot with the name in wide spaced
  // Futura capitals, the first name in one ink and the last in another, the team and the position small in white under
  // it, the team's mark of the day at the band's left end over the panel's corner
  function y60(panel, band, a, b, n) {
    return { pos: 'of', hz: 1, bg: '#f7f5ee', ph: P(40, 1.5, 98.5, 78, { f: EARLY, pos: '50% 25%' }),
      L: [B(1.5, 1.5, 38.5, 78, { bg: panel }), I(1.5, 1.5, 38.5, 78, { f: BWP, pos: '50% 30%', zm: 1, cut: true, bg: panel }),
        frameH('#f7f5ee', 1.5),
        B(1.5, 79.5, 137, 19, { bg: band, zi: 5 }), G(9, 76.5, 26, 19, { kind: 'primary', zi: 6 }),
        flow(40, 80, 96, 11, [{ t: '{FN}', f: 'fu', w: 800, z: 8, c: a, ls: 1.6 }, { t: '{LN}', f: 'fu', w: 800, z: 8, c: b, ls: 1.6, dx: 4 }], 'l', { by: .86, s: { zi: 6 } }),
        flow(40, 90.6, 56, 6.4, [{ t: '{FT}', f: 'fu', w: 600, z: 7.4, c: '#fff', ls: .5 }], 'l', { s: { zi: 6 } }),
        flow(100, 90.6, 36, 6.4, [{ t: '{PF}', f: 'fu', w: 600, z: 7.4, c: '#fff', ls: .5 }], 'r', { s: { zi: 6 } })],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1960, [y60('#e0442f', '#2b86c9', '#fff', '#f4d33c', 0), y60('#f4d33c', '#3c9a52', '#fff', '#f4d33c', 1), y60('#3fb0d6', '#d8352a', '#fff', '#f4d33c', 2),
    y60('#ef8fb0', '#2b4f9a', '#fff', '#f4d33c', 3), y60('#3c9a52', '#ef8a2c', '#fff', '#2b4f9a', 4)]);

  // ── 1961: the photograph in a black line on white stock; at the foot a box with the name in heavy Franklin Gothic
  // capitals and the position under it, and beside it a box with the team's city and nickname, both in a black line
  function y61(a, ai, pc, b, bi) {
    return { pos: POS61, bg: WH, ph: P(3.5, 3.5, 93, 115, { f: EARLY, b: '0 0 0 .5cqw #1d1d1d' }),
      L: [trophy(6, 70, 18, 48), B(4, 119.5, 58, 15, { bg: a, sh: '0 0 0 .4cqw #1d1d1d' }), flow(6, 120.6, 54, 8.2, [{ t: '{NM}', f: 'wd', w: 800, z: 7.6, c: ai, ls: .5 }], 'c'),
        flow(6, 128.4, 54, 5.2, [{ t: '{pf}', f: 'wd', w: 700, z: 8.4, c: pc, ls: .3 }], 'c'),
        B(62.4, 119.5, 33.6, 15, { bg: b, sh: '0 0 0 .4cqw #1d1d1d' }), flow(63.5, 121.4, 31.4, 5.6, [{ t: '{ct}', f: 'wd', w: 700, z: 8.4, c: bi }], 'c'),
        flow(63.5, 126.6, 31.4, 5.6, [{ t: '{tm}', f: 'wd', w: 700, z: 8.4, c: bi }], 'c')],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a' }), sure: 'a' };
  }
  def('topps', 1961, [y61('#d8352a', '#fff', '#f6d33c', '#f6d33c', '#d8352a'), y61('#f6d33c', '#d8352a', '#141414', '#d8352a', '#141414'), y61('#f6d33c', '#d8352a', '#141414', '#2f8a4c', '#f6d33c'),
    y61('#2f6fb5', '#fff', '#f6d33c', '#f6d33c', '#2f6fb5'), y61('#d8352a', '#fff', '#f6d33c', '#3fa6dc', '#141414')]);

  // ── 1962: wood grain round the photograph, whose lower right corner is peeled back along a long diagonal to show the
  // wood, the paper curling up off the fold; the first name small and the last name spaced out in white on the wood,
  // the team and position in black under them
  var WOOD = 'repeating-linear-gradient(90deg,rgba(60,32,12,.0) 0 .9cqw,rgba(60,32,12,.32) .9cqw 1.2cqw,rgba(60,32,12,0) 1.2cqw 2.7cqw,rgba(60,32,12,.22) 2.7cqw 3cqw,rgba(255,220,170,.08) 3cqw 4.6cqw),' +
    'repeating-linear-gradient(88deg,rgba(80,45,20,.18) 0 .25cqw,transparent .25cqw 5.3cqw),linear-gradient(90deg,#b8895a,#c79a6a 30%,#b08052 55%,#c59665 80%,#b5875a)';
  // the peeled corner: the fold runs from (49, 132.4) on the photograph's foot to (96.3, 93.4) on its right edge; below it
  // the wood, and along it the paper's white back curled up, widest near the top, its tip hooked over
  var CURL = '<svg viewBox="0 0 52 44" preserveAspectRatio="none"><defs><linearGradient id="c62" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf9f2"/><stop offset=".7" stop-color="#e6e2d6"/><stop offset="1" stop-color="#b9b3a6"/></linearGradient></defs>' +
    '<path d="M3 42.4 L50.3 3.4 C 50.6 6.5, 50.4 8.5, 49.6 9.6 C 34 22, 18 34, 5.2 42.4 Z" fill="rgba(40,22,8,.35)" transform="translate(.8 1)"/>' +
    '<path d="M3 42.4 L50.3 3.4 C 50.6 6.5, 50.4 8.5, 49.6 9.6 C 34 22, 18 34, 5.2 42.4 Z" fill="url(#c62)"/>' +
    '<path d="M44.6 8.8 C 47.4 5.4, 50.6 3.6, 51.6 6.2" fill="none" stroke="#1d150e" stroke-width="1.1" stroke-linecap="round"/></svg>';
  def('topps', 1962, { pos: 'of', bg: WOOD, ph: P(2, 2, 94.3, 130.4, { f: EARLY, b: '0 0 0 .3cqw #2a1a0c', cp: 'polygon(0 0,100% 0,100% 70%,50% 100%,0 100%)' }),
    L: [V(46, 90, 52, 44, CURL, { zi: 3 }), STAR62, trophy(5, 84, 17, 44),
      flow(70, 117.4, 26.8, 6.6, [{ t: '{FN}', f: 'os', w: 500, z: 8.4, c: '#2a1d14', ls: .3 }], 'r', { s: { zi: 4 } }),
      flow(50, 122.8, 46.8, 8.4, [{ t: '{LN}', f: 'os', w: 500, z: 8.8, c: '#efe4cf', ls: 3.2 }], 'r', { s: { zi: 4 } }),
      flow(40, 131.4, 56.8, 5.2, [{ t: '{FT}', f: 'os', w: 600, z: 8.6, c: '#22170f' }, { t: '{ps}', f: 'os', w: 600, z: 8.6, c: '#22170f', dx: 6 }], 'r', { s: { zi: 4 } })],
    tex: 'grain', bk: R('gray', { hd: '#7a3d8f' }), sure: 'a', note: 'wood grain, the peeled corner' });

  // ── 1963: the photograph over a band of one color holding the first name small and the last name large in heavy
  // Franklin Gothic, the team and position small; a second picture of the player in a colored circle breaking up out of
  // the band
  function y63(band, disc, tc, nc, n) {
    return { pos: 'of', bg: WH, ph: P(2.4, 2.4, 95.2, 109.6, { f: SIXT }),
      L: [trophy(5, 62, 18, 48), B(2.4, 112, 95.2, 25.6, { bg: band }), B(53.5, 92, 44, 44, { bg: disc, rd: 50, zi: 3 }), I(53.5, 92, 44, 44, { s: 'circle', f: BWP, pos: '50% 30%', zm: 1.05, cut: true, bg: disc }),
        frame(WH, 2.4),
        flow(5, 116.4, 45, 5.6, [{ t: '{FN}', f: 'wd', w: 800, z: 9, c: nc || '#fff', ls: .3 }], 'l'),
        flow(5, 121.4, 48, 10.4, [{ t: '{LN}', f: 'wd', w: 800, z: 9.6, c: nc || '#fff', ls: .3 }], 'l', { by: .86 }),
        flow(5, 131.6, 46, 5.2, [{ t: '{FT}', f: 'wd', w: 800, z: 8.2, c: tc, ls: .3 }, { t: '{ps}', f: 'wd', w: 800, z: 8.2, c: tc, dx: 8 }], 'l')],
      tex: 'grain', bk: R('gray', { st: '#e9b9a7', hd: '#3a3a3a' }), sure: 'a' };
  }
  def('topps', 1963, [y63('#58b2db', '#ef7f2e', '#1f2a44', 0, 0), y63('#4aa05a', '#ef7f2e', '#f4e8a0', 0, 1), y63('#d8352a', '#f6d33c', '#fff', 0, 2), y63('#f2d33c', '#d8352a', '#111', '#d8352a', 3),
    y63('#8e5fb0', '#f6d33c', '#fff', 0, 4), y63('#ef8a2c', '#58b2db', '#111', 0, 5)]);

  // ── 1964: the team's name in large Franklin Gothic capitals across the top, the photograph, the name in yellow and the
  // position in lowercase in a band at the foot
  function y64(tmc, band, nmc, pc) {
    return { pos: 'ord', bg: WH, ph: P(3.6, 22.5, 92.8, 99, { f: SIXT }),
      L: [V(3.6, 3, 92.8, 16, '<svg viewBox="0 0 92.8 16" preserveAspectRatio="none"><text x=".3" y="14.6" textLength="92.2" lengthAdjust="spacingAndGlyphs" font-size="15.6" fill="' + tmc + '" stroke="' + tmc + '" stroke-width=".5" style="font-family:' + SF.wd + ';font-weight:800">{TM}</text></svg>'), trophy(73, 70, 22, 50), B(3.6, 122, 92.8, 14.6, { bg: band }),
        flow(7, 124.6, 52, 9.4, [{ t: '{NM}', f: 'fr', w: 700, z: 8, c: nmc, ls: .3 }], 'l'), flow(60, 124.6, 33, 9.4, [{ t: '{pf}', f: 'fr', w: 700, z: 8, c: pc, lo: 1 }], 'r')],
      tex: 'grain', bk: R('gray', { st: '#d6c79a', hd: '#c04a2a', pn: 'quiz' }), sure: 'a' };
  }
  def('topps', 1964, [y64('#7e3f9a', '#232323', '#f6d33c', '#fff'), y64('#d8352a', '#232323', '#f6d33c', '#fff'), y64('#151515', '#2d2d2d', '#f6d33c', '#fff'),
    y64('#2b6db3', '#232323', '#f6d33c', '#fff'), y64('#e2a52c', '#232323', '#f6d33c', '#fff'), y64('#5aa040', '#232323', '#f6d33c', '#fff')]);

  // ── 1965: the photograph in a thick frame of one color with rounded corners inside a white edge; a pennant in yellow
  // or white with the team's mark at its hoist and the team's name in black condensed capitals along it, the position
  // and the name at the lower right in white Franklin Gothic
  function pen65(pc) {
    return '<svg viewBox="0 0 60 32" preserveAspectRatio="none"><path d="M2.6 9.6 L60 8 L3.6 32 Z" fill="#141414"/>' +
      '<path d="M1 8 L58.4 6.4 L2 30.4 Z" fill="' + pc + '" stroke="#141414" stroke-width=".7" stroke-linejoin="round"/>' +
      '<text transform="translate(15.5 24.2) rotate(-13)" font-size="15" fill="#d8352a" stroke="#141414" stroke-width=".35" paint-order="stroke" style="font-family:\'Wax Block\';font-weight:700" letter-spacing=".2" data-fit="36">{TM}</text></svg>';
  }
  function y65(fr, pc) {
    return { pos: 'ord', bg: fr, ph: P(5.6, 5.4, 88.8, 109, { f: SIXT, s: 'rd', b: '0 0 0 .55cqw #fff' }),
      L: [B(2.2, 3.2, 95.6, 134, { rd: '5.5cqw', sh: '0 0 0 6cqw #f2eee4' }), trophy(76, 52, 17, 44), V(5.5, 98, 60, 32, pen65(pc || '#f6d33c')), G(6.6, 105.4, 11, 11, { kind: 'primary' }),
        flow(50, 119.8, 44, 6.6, [{ t: '{PF}', f: 'wd', w: 800, z: 7.6, c: '#fff', ls: .5 }], 'r'),
        flow(22, 126.4, 72, 9.6, [{ t: '{NM}', f: 'wd', w: 800, z: 7.6, c: '#fff', ls: .5 }], 'r')],
      tex: 'grain', bk: R('gray', { hd: '#1e5f8b' }), sure: 'a' };
  }
  def('topps', 1965, [y65('#d9338a'), y65('#7b4fa6', '#fff'), y65('#5aa95a', '#fff'), y65('#3f8fd0'), y65('#ef8a24', '#fff'), y65('#d8352a'), y65('#5c4a8a', '#fff'), y65('#e6b52c', '#fff')]);

  // ── 1966: the photograph to a white edge, the team's name on a band across the upper left corner, the name and the
  // position on a strip of the same color at the foot
  function y66(c, nmc, pc) {
    var band = '<svg viewBox="0 0 36 36" preserveAspectRatio="none"><path d="M0 18.6 L18.6 0 L35 0 L0 35 Z" fill="' + c + '"/>' +
      '<text transform="translate(13.2 13.2) rotate(-45)" text-anchor="middle" y="3" font-size="8.6" fill="' + nmc + '" style="font-family:' + SF.os + ';font-weight:700" letter-spacing=".2" data-fit="25">{TM}</text></svg>';
    return { pos: 'ord', bg: WH, ph: P(2.6, 2.6, 94.8, 120.8, { f: SIXT }),
      L: [V(2.6, 2.6, 36, 36, band), trophy(76, 70, 18, 48),
        B(2.6, 123.4, 94.8, 14, { bg: c }), flow(6, 125.6, 56, 9.4, [{ t: '{NM}', f: 'fr', w: 900, z: 7.6, c: nmc, ls: .2 }], 'l'),
        flow(64, 125.6, 30, 9.4, [{ t: '{pf}', f: 'fr', w: 700, z: 7.4, c: pc, lo: 1 }], 'r')],
      tex: 'grain', bk: R('gray', { hd: '#2b2b2b' }), sure: 'a' };
  }
  def('topps', 1966, [y66('#d8352a', '#f6d33c', '#fff'), y66('#3c9a52', '#f6d33c', '#fff'), y66('#b6d33c', '#1b1b1b', '#1b1b1b'), y66('#2b6db3', '#f6d33c', '#fff'), y66('#ef8a2c', '#1b1b1b', '#1b1b1b')]);

  // ── 1967: the photograph nearly to the edge, the name and the position small in white and yellow across the top, the
  // signature on the picture, the team's name in large heavy Franklin Gothic capitals at the foot with a black outline
  // and shadow
  function y67(tc) {
    var T67 = function (dx, dy, c, st) { return '<text x="' + (.8 + dx) + '" y="' + (16.4 + dy) + '" textLength="85" lengthAdjust="spacingAndGlyphs" font-size="15" fill="' + c + '"' + (st ? ' stroke="#141414" stroke-width="1.3" paint-order="stroke" stroke-linejoin="round"' : '') + ' style="font-family:' + SF.wd + ';font-weight:800">{TM}</text>'; };
    var R67 = V(6, 115.5, 88, 19, '<svg viewBox="0 0 88 19" preserveAspectRatio="none">' + T67(1.1, 1.1, '#141414') + T67(0, 0, tc, 1) + '</svg>');
    return { pos: 'of', bg: '#f1eee4', ph: P(3, 3, 94, 134, { f: SIXT, b: '0 0 0 .45cqw #141414' }),
      L: [flow(14, 4.6, 82, 6.6, [{ t: '{NM}', f: 'fr', w: 900, z: 8.4, c: '#fff', ls: .4 }, { t: '•', f: 'fr', w: 900, z: 8.4, c: '#f6d33c', dx: 2 }, { t: '{PS}', f: 'fr', w: 900, z: 8.4, c: '#f6d33c', dx: 2 }], 'l', { st: 'rgba(0,0,0,.35)', sw: .5 }),
        S(6, 84, 66, 20, { c: '#1d1d1d', z: 10 }), trophy(5, 66, 18, 46),
        R67],
      tex: 'grain', bk: R('gray', { st: '#d1c3a2', hd: '#2a6b37' }), sure: 'a' };
  }
  def('topps', 1967, [y67('#c6d63a'), y67('#e0352a'), y67('#2bb1d6'), y67('#f6d33c'), y67('#ef7f2e')]);

  // ── 1968: burlap round a photograph with rounded corners in a black line, a circle of one color at the lower right
  // with the position and the team, the name in Futura italic capitals at the lower left, the last name larger in color
  var BURLAP = 'radial-gradient(circle at 50% 50%,rgba(105,70,28,.42) 0 20%,transparent 30%) 0 0/1.25cqw 1.25cqw,' +
    'repeating-linear-gradient(0deg,rgba(255,240,205,.35) 0 .3cqw,transparent .3cqw 1.25cqw),repeating-linear-gradient(90deg,rgba(120,85,40,.25) 0 .3cqw,transparent .3cqw 1.25cqw),#d6bd8c';
  function y68(c, pc, tc) {
    return { pos: POS68, bg: BURLAP, ph: P(5, 4.5, 91, 114, { f: SIXT, s: 'rd', b: '0 0 0 .7cqw #1b1b1b' }),
      L: [B(5, 4.5, 91, 114, { rd: '5cqw', sh: '0 0 0 .9cqw #1b1b1b' }), trophy(6, 76, 17, 42), B(63.5, 104.5, 33.5, 33.5, { bg: c, rd: 50, sh: '0 0 0 .9cqw #fff' }),
        flow(65, 111.6, 30.5, 5, [{ t: '{pf}', f: 'fr', w: 800, z: 8, c: pc, ls: .2 }], 'c'),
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
    return { pos: 'ord', bg: WH, ph: P(3.2, 3.2, 93.6, 133.6, { f: SIXT, s: 'rd', b: '0 0 0 .55cqw #1b1b1b' }),
      L: [B(3.2, 3.2, 93.6, 133.6, { rd: '6cqw', sh: '0 0 0 .55cqw #1b1b1b' }), trophy(6, 80, 17, 44), B(59.5, 6, 33, 33, { bg: c, rd: 50, sh: '0 0 0 .5cqw #1b1b1b' }),
        flow(61, 11.6, 30, 5.4, [{ t: '{FN}', f: 'fr', w: 800, z: 8.8, c: ac }], 'c'),
        flow(61, 16.8, 30, 9.2, [{ t: '{LN}', f: 'fr', w: 900, z: 8.4, c: nmc }], 'c'),
        flow(61, 26, 30, 5.4, [{ t: '{pf}', f: 'fr', w: 800, z: 8.6, c: ac }], 'c'),
        flow(6, 118, 88, 14.5, [{ t: '{TM}', f: 'fu', w: 800, z: 8.6, c: tc, ls: 1.6 }], 'c', { st: '#141414', sw: .55 })],
      tex: 'grain', bk: R('gray', { st: '#e7b4b9', hd: '#2b2b2b' }), sure: 'a' };
  }
  def('topps', 1969, [y69('#3a9be0', '#fff', '#fff', '#f6d33c'), y69('#d8352a', '#fff', '#fff', '#f6d33c'), y69('#f6d33c', '#d8352a', '#141414', '#fff'),
    y69('#3c9a52', '#fff', '#141414', '#f6d33c'), y69('#ef7f2e', '#fff', '#141414', '#e8402e')]);
})(typeof window !== 'undefined' ? window : globalThis);
