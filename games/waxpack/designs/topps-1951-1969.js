'use strict';
// Topps 1951-1969: each year's card front as close to the real card as it can be drawn (designs.js has the format;
// WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js.
// Measured against real cards of each set on a 10-unit grid (the card 100 wide, 140 tall; a sideways set 140 by 100).
// Where a set's colors change from card to card (the 1954 fields, the 1958 and 1959 backgrounds, the 1960 panels, the
// 1961 boxes, the 1963 bands, the 1964 team names, the 1965 frames, the 1966 corner bands, the 1968 and 1969 circles),
// the year is a list of variants in the set's own colors, and a card takes one by its player.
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
  var CREAM52 = '#e7ddc4', WH = '#f6f3ea';
  function frame(c, w) { return B(0, 0, 100, 140, { sh: 'inset 0 0 0 ' + w + 'cqw ' + c }); }
  function frameH(c, w) { return B(0, 0, 140, 100, { sh: 'inset 0 0 0 ' + w + 'cqw ' + c }); }
  var R = function (base, o) { return bk(base, o); };

  // ── 1951: the Red Backs and Blue Backs: the photograph in a diamond on a card with rounded corners, a band of color
  // through it, the name and team at the lower left (the play printed in the corners is the game's own, left out)
  function y51(ink, hd) {
    return { bg: 'linear-gradient(135deg,#f3d23d 0 49%,#f7f0dc 49% 100%)', ph: P(6, 5, 88, 92, { s: 'diamond', f: 'grayscale(1) contrast(1.1) sepia(.18)' }),
      L: [B(0, 0, 100, 140, { bg: 'linear-gradient(135deg,transparent 0 63%,' + ink + ' 63% 65%,transparent 65%)' }),
        B(0, 0, 100, 140, { rd: '6cqw', sh: 'inset 0 0 0 1.4cqw #f7f0dc, inset 0 0 0 2cqw ' + ink }),
        T('fn', 7, 103, 50, 6, { f: 'blk', z: 4.8, c: '#151515', up: 1 }), T('LN', 7, 109, 50, 9, { f: 'blk', z: 7, c: '#151515' }),
        T('ft', 7, 119, 56, 6, { f: 'cond', z: 4.4, w: 600, c: ink, up: 1 }), T('ps', 70, 119, 24, 6, { f: 'cond', z: 4.4, w: 600, c: '#151515', up: 1, al: 'r' })],
      tex: 'grain', bk: R('early', { st: hd, ink: '#fff', hd: '#fff', hi: hd, bx: hd === '#b3261e' ? '#d84a3a' : '#3d6cb8', pn: 'fact' }), sure: 'b', note: ink === '#c8352b' ? 'Red Backs' : 'Blue Backs' };
  }
  def('topps', 1951, [y51('#c8352b', '#b3261e'), y51('#1f4e9a', '#1f4e9a')]);

  // ── 1952: the painted portrait inside a thin black line on cream stock; the team's mark on its own square at the lower
  // left, overlapping a name plate framed in a marquee of bulbs, the name in block capitals over the signature
  var BULBS = 'radial-gradient(circle,#f5d64c 0 30%,transparent 36%) 0 0/1.75cqw 1.75cqw,#17140f';
  function y52(lb) {
    return { bg: CREAM52, ph: P(4.6, 4.6, 90.8, 131.4, { f: PAINT, b: '0 0 0 .45cqw #1c1913' }),
      L: [B(17.5, 112, 73, 21.5, { bg: BULBS }), B(19.3, 113.8, 69.4, 17.9, { bg: '#f2ead3', sh: 'inset 0 0 0 .35cqw #17140f' }),
        T('NM', 23, 114.4, 62, 6.4, { f: 'blk', z: 5, c: '#1b1a18', al: 'c', ls: '.05em' }), S(22, 120, 64, 11, { c: '#1b1a18', z: 7.6 }),
        B(12.5, 92, 23.5, 23.5, { bg: lb, sh: '0 0 0 .5cqw #17140f' }), G(14, 93.5, 20.5, 20.5)],
      tex: 'grain', bk: R('early', { pn: 'fact' }), sure: 'a' };
  }
  def('topps', 1952, [y52('#f2cf3a'), y52('#e2552f'), y52('#f7f2e2'), y52('#7fb6d8')]);

  // ── 1953: the painting to a thin white edge; a black or red plate at the foot with the name in white and, under it,
  // the position in red or white italic and the team in yellow capitals; the team's mark in a round badge at the lower
  // right, or on a diamond at the lower left with the plate beside it
  function y53(plate, posc, side) {
    var L = [];
    if (side === 'r') L.push(B(2.4, 117.5, 64, 20.1, { bg: plate }), T('NM', 5, 118.5, 58, 9.5, { f: 'blk', z: 7, c: '#fff' }),
      T('pf', 5, 128.5, 15, 7, { f: 'cond', z: 4.6, w: 600, it: 1, lo: 1, c: posc }), T('FT', 20, 128.5, 44, 7, { f: 'blk', z: 4.1, c: '#f4cf3a' }),
      B(61.5, 106, 30, 30, { bg: '#f4cf3a', rd: 50, sh: '0 0 0 .45cqw #141414' }), G(64.5, 109, 24, 24));
    else L.push(B(24, 117.5, 73.6, 20.1, { bg: plate }), T('NM', 33, 118.5, 62, 9.5, { f: 'blk', z: 7, c: '#fff', al: 'r' }),
      T('pf', 27, 128.5, 15, 7, { f: 'cond', z: 4.6, w: 600, it: 1, lo: 1, c: posc }), T('FT', 41, 128.5, 54, 7, { f: 'blk', z: 4.1, c: '#f4cf3a', al: 'r' }),
      B(6, 109, 22, 22, { bg: '#e2552f', rot: 45, sh: '0 0 0 .5cqw #fff, 0 0 0 .9cqw #141414' }), G(8, 111, 18, 18));
    return { bg: '#f8f5ec', ph: P(2.4, 2.4, 95.2, 135.2, { f: PAINT }), L: L, tex: 'grain', bk: R('early', { pn: 'quiz' }), sure: 'a', note: 'painted fronts' };
  }
  def('topps', 1953, [y53('#141414', '#e8402e', 'r'), y53('#d8352a', '#fff', 'r'), y53('#141414', '#e8402e', 'l'), y53('#d8352a', '#fff', 'l')]);

  // ── 1954: a field of one bright color with the portrait large in color and the player again in action in black and
  // white; the name spaced out across the top in red or white, the position in italic and the team in capitals under
  // it, the team's mark at the top left or the top right
  function y54(field, nmc, side) {
    var l = side === 'l', tx = l ? 35 : 4, lg = l ? 2.5 : 68;
    return { bg: field, ph: P(2, 26, 78, 112, { f: LITHO, bg: field }),
      L: [I(l ? 60 : 62, l ? 14 : 34, 37, l ? 64 : 62, { f: 'grayscale(1) contrast(1.15)', pos: '50% 30%', zm: 1.1 }),
        frame('#f6f4ec', 2), G(lg, 2.5, 30, 28),
        T('NM', tx, 3, 61, 7.4, { f: 'russo', z: 5.6, c: nmc, ls: '.08em' }),
        T('pf', tx, 10.6, 18, 6, { f: 'cond', z: 4.6, w: 600, it: 1, lo: 1, c: '#1b1b1b' }), T('FT', tx + 18, 10.6, 43, 6, { f: 'cond', z: 4.8, w: 600, c: '#1b1b1b', up: 1 }),
        S(42, 116, 54, 16, { c: '#1d1d1d', z: 9.5 })],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a' };
  }
  def('topps', 1954, [y54('#e8692f', '#fff', 'l'), y54('#f2d434', '#d8352a', 'l'), y54('#ece8dc', '#d8352a', 'r'), y54('#3d8ed0', '#fff', 'r'),
    y54('#2f9a57', '#fff', 'l'), y54('#f2d434', '#d8352a', 'r')]);

  // ── 1955 (printed sideways): a field of one color with a large portrait and the player in action, the team's mark on a
  // diamond in the top corner, a black or red band along the foot with the name spaced out in white, the position in
  // italic and the team in italic capitals
  function y55(field, band, pc, tc, side) {
    var l = side === 'l';
    return { hz: 1, bg: field, ph: P(l ? 2 : 66, 2, 72, 83, { f: LITHO, bg: field }),
      L: [I(l ? 72 : 30, 4, 34, 80, { f: LITHO, pos: '50% 25%', zm: 1.15 }), frameH('#f7f4ea', 2.2),
        B(l ? 112 : 6, 4.5, 21, 21, { bg: '#d8402f', rot: 45, sh: '0 0 0 .55cqw #fff' }), G(l ? 114 : 8, 6.5, 17, 17),
        S(l ? 74 : 6, 52, 52, 20, { c: '#1d1d1d', z: 8.5, rot: -8 }),
        B(2.2, 85.4, 135.6, 9.2, { bg: band }), T('NM', 6, 85.4, 54, 9.2, { f: 'russo', z: 4.6, c: '#fff', ls: '.1em' }),
        T('pf', 61, 85.4, 16, 9.2, { f: 'cond', z: 4.4, w: 600, it: 1, lo: 1, c: pc }), T('FT', 77, 85.4, 58, 9.2, { f: 'cond', z: 4.6, w: 600, it: 1, up: 1, c: tc })],
      tex: 'grain', bk: R('gray', { hd: '#3a6f9b', pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1955, [y55('#f4dc3a', '#141414', '#e0442f', '#e0442f', 'l'), y55('#f4dc3a', '#d8352a', '#f6c9b8', '#fff', 'r'),
    y55('#ef7a6b', '#141414', '#e0442f', '#e0442f', 'r'), y55('#f2efe2', '#141414', '#e0442f', '#e0442f', 'l'), y55('#8cc8e4', '#d8352a', '#f6c9b8', '#fff', 'l')]);

  // ── 1956 (printed sideways): the player in action across the card behind a large portrait; the name on a red or blue
  // tab in a top corner, the position in italic and the team on a pale bar under it
  function y56(tab, side) {
    var l = side === 'l', x = l ? 4 : 74;
    return { hz: 1, bg: '#efe9d6', ph: P(2, 2, 136, 96, { f: LITHO }),
      L: [I(l ? 72 : 2, 2, 66, 96, { f: LITHO, pos: '50% 20%', zm: 1.05 }), frameH('#efe9d6', 2.2),
        B(x, 4.5, 62, 7.6, { bg: tab }), T('NM', x, 4.5, 62, 7.6, { f: 'russo', z: 4.3, c: '#fff', al: 'c', ls: '.1em' }),
        B(x, 12.1, 62, 6.6, { bg: '#e9f2f3', sh: 'inset 0 0 0 .25cqw ' + tab }), T('pf', x + 2, 12.1, 17, 6.6, { f: 'cond', z: 3.9, w: 600, it: 1, lo: 1, c: '#1b1b1b' }),
        T('FT', x + 18, 12.1, 42, 6.6, { f: 'cond', z: 4.1, w: 600, up: 1, c: '#1b1b1b', al: 'r' }), S(l ? 8 : 80, 80, 50, 16, { c: '#1d1d1d', z: 8 })],
      tex: 'grain', bk: R('gray', { pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1956, [y56('#d8352a', 'r'), y56('#2b8fc9', 'l'), y56('#d8352a', 'l'), y56('#2b8fc9', 'r')]);

  // ── 1957: the first color photographs, to a narrow white edge; the first name in red capitals and the last name in
  // blue at the foot, the team in blue capitals and the position in red under them
  def('topps', 1957, { bg: WH, ph: P(2.8, 2.8, 94.4, 134.4, { f: EARLY }),
    L: [T('FN', 4, 113.5, 40, 8, { f: 'russo', z: 5, c: '#e0442f', up: 1, ls: '.06em', al: 'r' }), T('ln', 46, 113.5, 50, 8, { f: 'russo', z: 5.6, c: '#2b6db3', ls: '.04em' }),
      T('FT', 8, 123, 60, 6.5, { f: 'russo', z: 3.9, c: '#2b6db3', up: 1, ls: '.03em' }), T('ps', 66, 123, 26, 6.5, { f: 'russo', z: 4, c: '#e0442f' })],
    tex: 'grain', bk: R('gray', { hd: '#24467a' }), sure: 'a' });

  // ── 1958: the player against one bright color, the name across the top in a heavy old-style serif, the team's mark in
  // a white box at the lower right and a band at the foot with the position and the team in capitals
  function y58(field, nmc, band, pc) {
    return { bg: field, ph: P(2.5, 2.5, 95, 135, { f: EARLY, bg: field }),
      L: [frame('#f1ead6', 2.5), T('nm', 5, 4.5, 90, 13, { f: "'Wax Pagella', Georgia, serif", w: 700, z: 10.4, c: nmc, al: 'c' }),
        B(69, 106, 23, 20, { bg: '#fff', sh: '0 0 0 .5cqw #141414' }), G(70.5, 107.5, 20, 17),
        B(2.5, 126.2, 95, 10.8, { bg: band }), T('PF', 6, 126.2, 30, 10.8, { f: 'russo', z: 4.5, c: pc }), T('FT', 34, 126.2, 60, 10.8, { f: 'russo', z: 4.5, c: '#fff', al: 'r' })],
      tex: 'grain', bk: R('gray', { hd: '#c25a1f' }), sure: 'a', note: 'real cards set the player on a plain color, which a photograph here can only approach' };
  }
  def('topps', 1958, [y58('#2f8a4c', '#efe6cf', '#d8352a', '#141414'), y58('#f2d33c', '#d8352a', '#d8352a', '#141414'),
    y58('#ef8a2c', '#f4e6b8', '#2f6fb5', '#f4d33c'), y58('#d8352a', '#fff2c4', '#2f6fb5', '#f4d33c'), y58('#4a8fd0', '#fff', '#d8352a', '#141414'), y58('#f2d33c', '#2f6fb5', '#2f6fb5', '#f4d33c')]);

  // ── 1959: the photograph in a large circle on a card of one pastel color, the name across the top in heavy lowercase,
  // the signature in the circle, the team's mark at the lower left, the team and the position in capitals at the right
  function y59(field) {
    return { bg: field, ph: P(3, 20, 94, 94, { s: 'circle', f: EARLY }),
      L: [frame('#f7f4ec', 2.2), T('nm', 8, 3.5, 84, 13, { f: 'blk', z: 10.2, c: '#151515', lo: 1, al: 'c' }), S(10, 90, 80, 16, { c: '#1b1b1b', z: 10 }),
        G(7, 112, 22, 21), T('FT', 30, 120.5, 64, 6, { f: 'blk', z: 4.4, c: '#151515', al: 'r', ls: '.03em', up: 1 }),
        T('PF', 30, 126.5, 64, 6, { f: 'blk', z: 4.2, c: '#151515', al: 'r', ls: '.03em' })],
      tex: 'grain', bk: R('gray', { hd: '#a23a2d', pn: 'quiz' }), sure: 'a' };
  }
  def('topps', 1959, [y59('#ee8fb4'), y59('#f4df4a'), y59('#7fbe6a'), y59('#93c7e3'), y59('#ef9b52'), y59('#c9c2e4')]);

  // ── 1960 (printed sideways): a color portrait beside a panel of one color holding the player in black and white, a
  // band of another color along the foot with the team's mark, the name in large spaced capitals, the team and position
  function y60(panel, band, nmc) {
    return { hz: 1, bg: '#f7f5ee', ph: P(36, 2.2, 101.8, 71, { f: EARLY }),
      L: [B(2.2, 2.2, 33.8, 71, { bg: panel }), I(4.5, 5, 29, 66, { f: 'grayscale(1) contrast(1.15)', pos: '50% 25%', zm: 1.1 }), frameH('#f7f5ee', 2.2),
        B(2.2, 73.2, 135.6, 24.6, { bg: band }), G(5, 75.5, 28, 18),
        T('NM', 35, 74.5, 102, 13, { f: 'russo', z: 8.8, c: nmc, ls: '.07em', al: 'c', sh: 1 }),
        T('FT', 38, 88.5, 60, 7, { f: 'cond', z: 4.4, w: 600, c: '#fff', up: 1 }), T('PF', 96, 88.5, 39, 7, { f: 'cond', z: 4.4, w: 600, c: '#fff', al: 'r', up: 1 })],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a', note: 'printed sideways' };
  }
  def('topps', 1960, [y60('#d8352a', '#2b86c9', '#f6d33c'), y60('#f2d33c', '#3c9a52', '#fff'), y60('#2b86c9', '#d8352a', '#f6d33c'),
    y60('#ef8a2c', '#2a4f9a', '#f6d33c'), y60('#3c9a52', '#e8692f', '#fff')]);

  // ── 1961: the photograph in a thin black line on white stock; at the foot a box with the name in spaced capitals and
  // the position under it, and beside it a box with the team's city and nickname
  function y61(a, ai, b, bi) {
    return { bg: WH, ph: P(3.5, 3.5, 93, 115, { f: EARLY, b: '0 0 0 .35cqw #1d1d1d' }),
      L: [B(4, 119.5, 61, 14.5, { bg: a, sh: '0 0 0 .4cqw #1d1d1d' }), T('NM', 5, 119.8, 59, 8.6, { f: 'russo', z: 5.4, c: ai, al: 'c', ls: '.07em' }),
        T('pf', 5, 128, 59, 5.6, { f: 'cond', z: 4, w: 600, c: ai, al: 'c' }),
        B(65.4, 119.5, 30.6, 14.5, { bg: b, sh: '0 0 0 .4cqw #1d1d1d' }), T('ct', 66, 120.5, 29.4, 6.4, { f: 'cond', z: 4.2, w: 600, c: bi, al: 'c' }),
        T('tm', 66, 126.6, 29.4, 6.4, { f: 'cond', z: 4.2, w: 600, c: bi, al: 'c' })],
      tex: 'grain', bk: R('gray', { hd: '#2f6b3a' }), sure: 'a' };
  }
  def('topps', 1961, [y61('#d8352a', '#fff', '#f6d33c', '#d8352a'), y61('#f6d33c', '#d8352a', '#d8352a', '#fff'), y61('#f6d33c', '#d8352a', '#2f8a4c', '#f6d33c'),
    y61('#d8352a', '#fff', '#f6d33c', '#d8352a'), y61('#2f6fb5', '#fff', '#f6d33c', '#2f6fb5')]);

  // ── 1962: wood grain round the photograph, whose lower right corner is peeled back to show the wood, the curl
  // standing up along the fold; the name lettered on the wood at the lower right, the team and position under it
  var WOOD = 'repeating-linear-gradient(90deg,rgba(60,32,12,.0) 0 .9cqw,rgba(60,32,12,.32) .9cqw 1.2cqw,rgba(60,32,12,0) 1.2cqw 2.7cqw,rgba(60,32,12,.22) 2.7cqw 3cqw,rgba(255,220,170,.08) 3cqw 4.6cqw),' +
    'repeating-linear-gradient(88deg,rgba(80,45,20,.18) 0 .25cqw,transparent .25cqw 5.3cqw),linear-gradient(90deg,#8d5a33,#9a663b 30%,#86532d 55%,#9b6a40 80%,#8a5732)';
  var CURL = '<svg viewBox="0 0 20 22" preserveAspectRatio="none"><defs><linearGradient id="c62" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfaf4"/><stop offset=".55" stop-color="#d9d6cc"/><stop offset="1" stop-color="#8f8a7e"/></linearGradient></defs>' +
    '<path d="M19.5 .5 C 16 6, 10 11, .5 21.5 C 6 15, 9 14, 13.5 15.5 C 13 11, 15.5 6, 19.5 .5 Z" fill="url(#c62)" stroke="#2a2016" stroke-width=".5"/>' +
    '<path d="M13.5 15.5 C 9 14, 6 15, .5 21.5" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/></svg>';
  def('topps', 1962, { bg: WOOD, ph: P(4, 3.5, 92, 133, { f: EARLY, b: '0 0 0 .4cqw #2a1a0c' }),
    L: [B(57, 92, 43.5, 48.5, { bg: WOOD, cp: 'polygon(100% 0,100% 100%,0 100%)' }),
      V(78, 90.5, 19, 21, CURL),
      T('FN', 56, 115.5, 40, 5.4, { f: 'blk', z: 4, c: '#fff', al: 'r', sh: 1 }), T('LN', 46, 120.6, 50, 9, { f: 'russo', z: 6.4, c: '#fff', al: 'r', ls: '.16em', sh: 1 }),
      T('FT', 40, 130.4, 46, 5.6, { f: 'cond', z: 3.9, w: 600, c: '#120b05', al: 'r', up: 1 }), T('ps', 86, 130.4, 10, 5.6, { f: 'cond', z: 3.9, w: 600, c: '#120b05', al: 'r' })],
    tex: 'grain', bk: R('gray', { hd: '#7a3d8f' }), sure: 'a', note: 'wood grain, the peeled corner' });

  // ── 1963: the photograph over a band of one color holding the first name small and the last name large in white, the
  // team and position small; a second picture of the player in a colored circle breaking up out of the band
  function y63(band, disc, tc) {
    return { bg: WH, ph: P(2.5, 2.5, 95, 109.5, { f: SIXT }),
      L: [B(2.5, 112, 95, 25.5, { bg: band }), I(52, 92.5, 44, 44, { s: 'circle', bg: disc, sh: '0 0 0 1.1cqw ' + disc, pos: '50% 22%', zm: 1.25 }),
        frame(WH, 2.5),
        T('FN', 5, 113, 44, 5.6, { f: 'russo', z: 3.8, c: '#fff', ls: '.03em', up: 1 }), T('LN', 5, 118.5, 47, 10.4, { f: 'russo', z: 8.6, c: '#fff', ls: '.02em', up: 1 }),
        T('FT', 5, 129.5, 39, 5.8, { f: 'cond', z: 3.6, w: 600, c: tc, up: 1 }), T('ps', 42, 129.5, 9, 5.8, { f: 'cond', z: 3.6, w: 600, c: tc, up: 1 })],
      tex: 'grain', bk: R('gray', { st: '#e9b9a7', hd: '#3a3a3a' }), sure: 'a' };
  }
  def('topps', 1963, [y63('#58b2db', '#ef7f2e', '#111'), y63('#4aa05a', '#ef7f2e', '#f4e8a0'), y63('#d8352a', '#f6d33c', '#fff'), y63('#f2d33c', '#d8352a', '#111'),
    y63('#8e5fb0', '#f6d33c', '#fff'), y63('#ef8a2c', '#58b2db', '#111')]);

  // ── 1964: the team's name in large wide capitals across the top, the photograph, the name and the position in a band
  // of color at the foot
  function y64(tmc, band, nmc, pc) {
    return { bg: WH, ph: P(3, 16.5, 94, 106.5, { f: SIXT }),
      L: [T('TM', 2, 2, 96, 14.5, { f: 'russo', z: 14, c: tmc, al: 'c', ls: '.09em', up: 1 }), B(3, 123, 94, 14, { bg: band }),
        T('NM', 7, 123, 54, 14, { f: 'blk', z: 5.6, c: nmc, ls: '.03em' }), T('pf', 58, 123, 36, 14, { f: 'blk', w: 400, z: 5.2, c: pc, al: 'r', lo: 1 })],
      tex: 'grain', bk: R('gray', { st: '#d6c79a', hd: '#c04a2a', pn: 'quiz' }), sure: 'a' };
  }
  def('topps', 1964, [y64('#7e3f9a', '#232323', '#f6d33c', '#fff'), y64('#151515', '#232323', '#f6d33c', '#fff'), y64('#d8352a', '#2d2d2d', '#f6d33c', '#fff'),
    y64('#5aa040', '#6fae4a', '#1b1b1b', '#fff'), y64('#e2a52c', '#e7ad35', '#fff', '#fff'), y64('#2b6db3', '#d8352a', '#fff', '#fff')]);

  // ── 1965: the photograph in a thick frame of one color with rounded corners inside a white edge; a yellow pennant
  // with the team's name at the lower left, the position and the name at the lower right in white
  var PEN = '<svg viewBox="0 0 60 34" preserveAspectRatio="none"><path d="M3.5 12.5 L58 3 L11 31 Z" fill="#f6d33c" stroke="#1b1b1b" stroke-width="1.1" stroke-linejoin="round"/><path d="M3.5 12.5 L11 31" stroke="#1b1b1b" stroke-width="2.4"/></svg>';
  function y65(fr) {
    return { bg: fr, ph: P(5.6, 6, 88.8, 110, { f: SIXT, s: 'rd', b: '0 0 0 .55cqw #fff' }),
      L: [B(2.2, 3.4, 95.6, 134.4, { rd: '5.5cqw', sh: '0 0 0 6cqw #f8f6ef' }), V(5, 99, 60, 34, PEN), G(7.5, 110, 9, 9),
        T('TM', 16, 105, 40, 13, { f: 'blk', z: 8.4, c: '#d8352a', rot: -17, sh: 2 }),
        T('PF', 54, 121, 39, 5.4, { f: 'blk', z: 3.6, c: '#fff', al: 'r', ls: '.04em' }), T('NM', 30, 126.4, 63, 9, { f: 'blk', z: 6, c: '#fff', al: 'r', ls: '.04em' })],
      tex: 'grain', bk: R('gray', { hd: '#1e5f8b' }), sure: 'a' };
  }
  def('topps', 1965, [y65('#d9338a'), y65('#7b4fa6'), y65('#5aa95a'), y65('#3f8fd0'), y65('#ef8a24'), y65('#d8352a'), y65('#5c4a8a'), y65('#e6b52c')]);

  // ── 1966: the photograph to a white edge, the team's name on a band across the upper left corner, the name and the
  // position on a strip of the same color at the foot
  function y66(c, nmc, pc) {
    var band = '<svg viewBox="0 0 32 32" preserveAspectRatio="none"><path d="M0 19 L19 0 L30.5 0 L0 30.5 Z" fill="' + c + '"/></svg>';
    return { bg: WH, ph: P(2.6, 2.6, 94.8, 120.8, { f: SIXT }),
      L: [V(2.6, 2.6, 32, 32, band), T('TM', 1.2, 12.3, 30, 8, { f: 'blk', z: 5.4, c: nmc === '#1b1b1b' ? '#1b1b1b' : '#fff', al: 'c', rot: -45, up: 1 }),
        B(2.6, 123.4, 94.8, 14, { bg: c }), T('NM', 6, 123.4, 62, 14, { f: 'blk', z: 6.6, c: nmc, ls: '.03em' }), T('pf', 64, 123.4, 30, 14, { f: 'blk', w: 400, z: 5.2, c: pc, al: 'r', lo: 1 })],
      tex: 'grain', bk: R('gray', { hd: '#2b2b2b' }), sure: 'a' };
  }
  def('topps', 1966, [y66('#d8352a', '#f6d33c', '#fff'), y66('#3c9a52', '#f6d33c', '#fff'), y66('#b6d33c', '#1b1b1b', '#1b1b1b'), y66('#2b6db3', '#f6d33c', '#fff'), y66('#ef8a2c', '#1b1b1b', '#1b1b1b')]);

  // ── 1967: the photograph nearly to the edge, the name and the position small across the top, the signature on the
  // picture, the team's name in large heavy capitals at the foot
  function y67(tc) {
    return { bg: '#f1eee4', ph: P(2.4, 2.4, 95.2, 135.2, { f: SIXT }),
      L: [T('NM', 4, 3.5, 60, 7, { f: 'blk', z: 4.8, c: '#fff', al: 'r', ls: '.03em', sh: 1 }), T('ps', 64.5, 3.5, 30, 7, { lit: '•', f: 'blk', z: 4.8, c: '#f6d33c', sh: 1 }),
        T('PS', 68, 3.5, 28, 7, { f: 'blk', z: 4.8, c: '#f6d33c', sh: 1 }), S(6, 84, 66, 20, { c: '#1d1d1d', z: 10 }),
        T('TM', 3, 115, 94, 20, { f: 'russo', z: 15, c: tc, al: 'c', ls: '.05em', up: 1, sh: 3 })],
      tex: 'grain', bk: R('gray', { st: '#d1c3a2', hd: '#2a6b37' }), sure: 'a' };
  }
  def('topps', 1967, [y67('#c6d63a'), y67('#e0352a'), y67('#2bb1d6'), y67('#f6d33c'), y67('#ef7f2e')]);

  // ── 1968: burlap round a photograph with rounded corners in a black line, a circle of one color at the lower right
  // with the position and the team, the name in italic capitals at the lower left
  var BURLAP = 'radial-gradient(circle at 50% 50%,rgba(105,70,28,.42) 0 20%,transparent 30%) 0 0/1.25cqw 1.25cqw,' +
    'repeating-linear-gradient(0deg,rgba(255,240,205,.35) 0 .3cqw,transparent .3cqw 1.25cqw),repeating-linear-gradient(90deg,rgba(120,85,40,.25) 0 .3cqw,transparent .3cqw 1.25cqw),#d6bd8c';
  function y68(c, pc) {
    return { bg: BURLAP, ph: P(5, 4.5, 91, 114, { f: SIXT, s: 'rd', b: '0 0 0 .7cqw #1b1b1b' }),
      L: [B(5, 4.5, 91, 114, { rd: '5cqw', sh: '0 0 0 .9cqw #1b1b1b' }), B(63.5, 104.5, 33.5, 33.5, { bg: c, rd: 50, sh: '0 0 0 .9cqw #fff' }),
        T('PF', 64, 112.5, 32.5, 5, { f: 'blk', z: 3.3, c: pc, al: 'c', up: 1 }), T('TM', 64.5, 117.5, 31.5, 9.5, { f: 'blk', z: 6.6, c: '#fff', al: 'c', up: 1 }),
        T('FN', 8, 120.5, 54, 6, { f: 'blk', z: 4.6, c: '#1b1b1b', it: 1, al: 'c', up: 1 }), T('LN', 6, 126, 58, 10.5, { f: 'blk', z: 8.4, c: '#e5502a', it: 1, al: 'c', up: 1, ls: '.04em' })],
      tex: 'grain', bk: R('gray', { st: '#d9c88f', hd: '#7d3b2a' }), sure: 'a', note: 'burlap' };
  }
  def('topps', 1968, [y68('#f0612a', '#f6e04a'), y68('#3a9be0', '#f6e04a'), y68('#9b8fc4', '#1b1b1b'), y68('#f2c62c', '#d8352a'), y68('#3c9a52', '#f6e04a'), y68('#d8352a', '#f6e04a')]);

  // ── 1969: the photograph with rounded corners in a black line on white stock, a circle of one color at the upper right
  // with the name and the position, the team's name in large heavy capitals across the foot of the picture
  function y69(c, nmc, ac, tc) {
    return { bg: WH, ph: P(3.2, 3.2, 93.6, 133.6, { f: SIXT, s: 'rd', b: '0 0 0 .55cqw #1b1b1b' }),
      L: [B(3.2, 3.2, 93.6, 133.6, { rd: '6cqw', sh: '0 0 0 .55cqw #1b1b1b' }), B(59.5, 6, 33, 33, { bg: c, rd: 50, sh: '0 0 0 .5cqw #1b1b1b' }),
        T('FN', 60, 11.4, 32, 5.6, { f: 'blk', z: 4, c: ac, al: 'c', up: 1 }), T('LN', 60.5, 16.8, 31, 9, { f: 'blk', z: 7, c: nmc, al: 'c', up: 1 }),
        T('pf', 60, 26, 32, 5.4, { f: 'blk', w: 400, z: 3.8, c: ac, al: 'c' }),
        T('TM', 6, 117, 88, 15, { f: 'russo', z: 11, c: tc, al: 'c', ls: '.07em', up: 1, sh: 3 })],
      tex: 'grain', bk: R('gray', { st: '#e7b4b9', hd: '#2b2b2b' }), sure: 'a' };
  }
  def('topps', 1969, [y69('#3a9be0', '#fff', '#141414', '#f6d33c'), y69('#d8352a', '#fff', '#fff', '#f6d33c'), y69('#f6d33c', '#d8352a', '#141414', '#fff'),
    y69('#3c9a52', '#fff', '#141414', '#f6d33c'), y69('#ef7f2e', '#fff', '#141414', '#e8402e')]);
})(typeof window !== 'undefined' ? window : globalThis);
