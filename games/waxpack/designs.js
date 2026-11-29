'use strict';
// Wax Pack's card designs by maker and year (WaxDesigns), drawn by cardface.js.
//
// Permissions (Tim, 2026-11-28): Topps / Fanatics Collectibles allow original Topps cards (and the brands Topps owns:
// Bowman, Play Ball, the 1951 Red and Blue Backs) to be reproduced in this private family app; The Upper Deck Company
// allows Upper Deck, Fleer, Ultra, Flair, SkyBox, SP, Collector's Choice, O-Pee-Chee and Goudey. The tobacco and candy
// sets before 1923 (Old Judge, T206, T205, T207, Cracker Jack, Sporting News M101, American Caramel) are in the public
// domain. Panini America (2026-11-29) allows Donruss, Score, Pinnacle, Select, Studio, Diamond Kings, Pacific,
// Sportflics and historical Leaf, the whole card as published. Upper Deck (2026-11-29) adds Diamond Stars (1934-36);
// Leaf Trading Cards (2026-11-29) allows 1948-49 Leaf and its modern releases. Never drawn here: Double Play, Berk Ross.
//
// A design is the card's layout drawn in boxes on a card 100 units wide and 140 tall (container units of the card):
//   {bg, ph: picture, L: [layers], bk: back, sure: 'a' | 'b' | 'c', note}
//   ph: {r: [x, y, w, h], s: shape (rect | rd | oval | circle | arch | curl | tv), b: frame (CSS box-shadow), f: filter
//        (bw | sep | tint | paint), bg: what shows round a picture that doesn't fill its window}
//   layers: ['box', x, y, w, h, style] a shape; ['tx', field, x, y, w, h, style] words; ['lg', x, y, w, h, style] the
//   team's logo for that season (or its name in lettering); ['mk', x, y, w, h, style] the maker's name in lettering;
//   ['sg', x, y, w, h, style] a signature; ['in', x, y, w, h, style] a second, closer look at the same picture.
//   fields: fn ln nm (first, last, whole name), tm (nickname), ct (city), ft (city and nickname), ps pf (position,
//   in full), yr (the card's year).
//   style: c color, bg background, f font, z size, al l|c|r, up uppercase, it italic, rot degrees, rd radius,
//   sh box-shadow, cp clip-path, ls letter-spacing, w weight, va t|c|b, o opacity, lh line height
//   Colors may name the team's: t1 t2 (its colors), i1 i2 (the ink that reads on each).
//   back: {st: cardboard, ink, hd: header, hi: header ink, bx: the stat box, pn: a panel (quiz | fact | cartoon),
//          fr: 1 for French and English headers (O-Pee-Chee)}
//   ['sv', x, y, w, h, svg, style] a drawn shape (V): pennants, banners, curved lettering (see V below)
//   ph.f may also be any CSS filter, the year's color grading of its photographs; spec.tex lays the card stock's look over
//   the whole face: 'grain' (old cardboard), 'dots' (a halftone screen), 'gloss' (a glossy coat), 'fade' (an old card
//   gone soft), or a list of them; spec.ink a CSS filter over the whole face (a set's printing: warm, washed, crisp)
//   sure: how sure the layout is from what could be checked: a the set's look as widely pictured, b the main parts,
//   c a fair guess at the year's look (see games/waxpack/designs-notes.txt).
(function (root) {
  var D = {}, BR = {};
  function P(x, y, w, h, o) { return Object.assign({ r: [x, y, w, h] }, o || {}); }
  function B(x, y, w, h, s) { return ['box', x, y, w, h, s || {}]; }
  function T(v, x, y, w, h, s) { return ['tx', v, x, y, w, h, s || {}]; }
  function G(x, y, w, h, s) { return ['lg', x, y, w, h, s || {}]; }
  function K(x, y, w, h, s) { return ['mk', x, y, w, h, s || {}]; }
  function S(x, y, w, h, s) { return ['sg', x, y, w, h, s || {}]; }
  function I(x, y, w, h, s) { return ['in', x, y, w, h, s || {}]; }
  // a drawn shape (a pennant, a banner, a ribbon, lettering on a curve): an SVG whose {t1} {t2} {i1} {i2} are the team's
  // colors and inks and {NM} {FN} {LN} {nm} {fn} {ln} {TM} {tm} {CT} {ct} {FT} {ft} {PS} {PF} {pf} {YR} the card's words
  // (capitals for upper case), drawn to fill the box
  function V(x, y, w, h, svg, s) { return ['sv', x, y, w, h, svg, s || {}]; }
  function def(brand, years, spec) {
    (Array.isArray(years) ? years : [years]).forEach(function (y) { if (!D[brand + ':' + y]) (BR[brand] = BR[brand] || []).push(y); D[brand + ':' + y] = spec; });
  }
  function range(a, b) { var o = []; for (var y = a; y <= b; y++) o.push(y); return o; }
  var WH = '#fbfaf6', CREAM = '#efe6cc', GRAY = '#cfcac0';
  var BK = { early: { st: '#cdc6b4', ink: '#222', hd: '#b3261e', hi: '#fff', bx: '#e8e0cc' },
    gray: { st: '#c9c1ad', ink: '#1f1f1f', hd: '#2f6b3a', hi: '#fff', bx: '#ece4cf' },
    white: { st: '#f4f2ec', ink: '#1b1b1b', hd: 't1', hi: 'i1', bx: '#ffffff' } };
  function bk(base, o) { return Object.assign({}, BK[base], o || {}); }

  // ── Topps ──────────────────────────────────────────────────────────────────────────────────────────────────
  // 1951: the Red Backs and Blue Backs, small game cards: the photograph in a diamond on a card quartered in color
  // (the play printed in two corners is left out: the game keeps its own plays)
  def('topps', 1951, [
    { bg: 'linear-gradient(135deg,#f6d33c 0 50%,#fbf6e6 50% 100%)', ph: P(5, 6, 90, 94, { s: 'diamond', f: 'bw', b: '0 0 0 1.2cqw #c8352b' }),
      L: [B(0, 0, 100, 140, { bg: 'linear-gradient(135deg,transparent 0 62%,#c8352b 62% 64%,transparent 64%)' }),
        T('fn', 6, 104, 54, 7, { f: 'blk', z: 5, c: '#111', up: 1 }), T('LN', 6, 110, 54, 10, { f: 'blk', z: 7.4, c: '#111' }),
        T('ft', 6, 121, 60, 7, { f: 'cond', z: 4.6, c: '#c8352b', up: 1 }), T('ps', 70, 121, 26, 7, { f: 'cond', z: 4.6, c: '#111', up: 1, al: 'r' })],
      bk: bk('early', { st: '#b3261e', ink: '#fff', hd: '#fff', hi: '#b3261e', bx: '#d84a3a', pn: 'fact' }), sure: 'a', note: 'Red Backs' },
    { bg: 'linear-gradient(135deg,#f6d33c 0 50%,#fbf6e6 50% 100%)', ph: P(5, 6, 90, 94, { s: 'diamond', f: 'bw', b: '0 0 0 1.2cqw #1f4e9a' }),
      L: [B(0, 0, 100, 140, { bg: 'linear-gradient(135deg,transparent 0 62%,#1f4e9a 62% 64%,transparent 64%)' }),
        T('fn', 6, 104, 54, 7, { f: 'blk', z: 5, c: '#111', up: 1 }), T('LN', 6, 110, 54, 10, { f: 'blk', z: 7.4, c: '#111' }),
        T('ft', 6, 121, 60, 7, { f: 'cond', z: 4.6, c: '#1f4e9a', up: 1 }), T('ps', 70, 121, 26, 7, { f: 'cond', z: 4.6, c: '#111', up: 1, al: 'r' })],
      bk: bk('early', { st: '#1f4e9a', ink: '#fff', hd: '#fff', hi: '#1f4e9a', bx: '#3d6cb8', pn: 'fact' }), sure: 'a', note: 'Blue Backs' }
  ]);
  // 1952: the colored portrait to a thin cream edge, the team's mark in a box at the lower left, the name in a
  // panel with stars at its corners and the signature under it
  var STAR = 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)';
  def('topps', 1952, { bg: '#e9dfc6', ph: P(3, 3, 94, 134, { f: 'paint' }),
    L: [B(5, 106, 24, 26, { bg: '#f4ecd6', sh: '0 0 0 .6cqw #2a2015' }), G(7, 108, 20, 22),
      B(31, 116, 64, 20, { bg: '#f4ecd6', sh: 'inset 0 0 0 .5cqw #2a2015' }), B(32.5, 117, 3, 3, { bg: '#c8352b', cp: STAR }), B(90.5, 117, 3, 3, { bg: '#c8352b', cp: STAR }),
      T('NM', 36, 117, 54, 8, { f: 'blk', z: 5.4, c: '#1d1d1d', al: 'c' }), S(34, 124, 58, 11, { c: '#1d1d1d', z: 8 })],
    bk: bk('early', { pn: 'fact' }), sure: 'a' });
  // 1953: the painted portrait to a thin white edge; the team's mark on a diamond and the name in a black panel along
  // the foot, the position and the team in italic under the name
  def('topps', 1953, { bg: WH, ph: P(3, 3, 94, 134, { f: 'paint' }),
    L: [B(5, 106, 20, 20, { bg: 't1', rot: 45, sh: '0 0 0 .6cqw #fff' }), G(7, 108, 16, 16),
      B(24, 116, 73, 21, { bg: '#111' }), T('nm', 27, 117, 67, 10, { f: 'blk', z: 7, c: '#fff' }),
      T('pf', 27, 128, 28, 7, { f: 'cond', z: 4.4, c: '#f2c84b', it: 1 }), T('FT', 50, 128, 44, 7, { f: 'cond', z: 4.4, c: '#f2c84b', al: 'r' })],
    bk: bk('early', { pn: 'quiz' }), sure: 'a', note: 'painted fronts' });
  // 1954: a solid color card, the name in white across the top beside the team's mark, a large portrait with the
  // signature, and a small action picture
  def('topps', 1954, { bg: 'solid', ph: P(3, 22, 94, 115, { f: 'tint', bg: 'solid' }),
    L: [G(3, 2, 17, 18), T('NM', 22, 3, 74, 9, { f: 'blk', z: 7, c: '#fff' }), T('pf', 22, 12, 22, 7, { f: 'cond', z: 4.6, c: '#fff', it: 1 }),
      T('FT', 44, 12, 52, 7, { f: 'blk', z: 4.8, c: '#fff', al: 'r' }), I(62, 22, 34, 48, { f: 'tint', sh: '0 0 0 .6cqw rgba(255,255,255,.7)' }),
      S(30, 116, 66, 16, { c: '#1d1d1d', z: 10 })],
    bk: bk('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a' });
  // 1955: a portrait and an action picture on one color, the name, position and team in a white band along the foot,
  // the team's mark on a diamond at the upper right (a horizontal card, drawn upright)
  def('topps', 1955, { hz: 1, bg: 'field', ph: P(3, 3, 74, 82, { f: 'paint', bg: 'field' }),
    L: [I(80, 6, 40, 72, { f: 'paint', bg: 'field' }), B(112, 5, 20, 20, { bg: '#c8352b', rot: 45, sh: '0 0 0 .6cqw #fff' }), G(114, 7, 16, 16),
      S(72, 60, 62, 16, { c: '#1d1d1d', z: 8 }),
      B(3, 85, 134, 12, { bg: '#fff' }), T('NM', 6, 86, 50, 10, { f: 'blk', z: 5.4, c: '#1f6e4a' }), T('pf', 57, 86, 20, 10, { f: 'cond', z: 4.6, c: '#c8352b', it: 1 }),
      T('FT', 77, 86, 57, 10, { f: 'blk', z: 4.8, c: '#1f4e9a', al: 'r' })],
    bk: bk('gray', { hd: '#3a6f9b', pn: 'cartoon' }), sure: 'a', note: 'printed sideways: a portrait, the player in action at the right, the team diamond at the top right' });
  // 1956: the action scene across the card, the portrait large at the right, the name on a colored tab at the top left
  // with the position and team on a white bar under it (printed sideways)
  def('topps', 1956, { hz: 1, bg: WH, ph: P(3, 3, 134, 94, { f: 'paint', b: '0 0 0 .5cqw #fff' }),
    L: [I(66, 3, 71, 94, { f: 'paint' }), B(5, 6, 60, 9, { bg: 't1' }), T('NM', 7, 6, 56, 9, { f: 'blk', z: 5.2, c: 'i1', up: 1 }), B(5, 15, 60, 8, { bg: '#fff' }),
      T('pf', 7, 15, 18, 8, { f: 'cond', z: 4.4, c: '#c8352b', it: 1 }), T('FT', 25, 15, 38, 8, { f: 'blk', z: 4.4, c: '#1f4e9a', up: 1 })],
    bk: bk('gray', { pn: 'cartoon' }), sure: 'a', note: 'printed sideways' });
  // 1957: the first full-color photographs, to a white edge, with the name and team lettered on the photograph
  def('topps', 1957, { bg: WH, ph: P(4, 4, 92, 132, {}),
    L: [B(4, 112, 92, 24, { bg: 'linear-gradient(0deg,rgba(0,0,0,.35),transparent)' }),
      T('FN', 7, 118, 30, 8, { f: 'blk', z: 6, c: 't2', sh: 1 }), T('ln', 37, 118, 56, 8, { f: 'blk', z: 6.6, c: 't2', sh: 1 }),
      T('FT', 7, 127, 64, 7, { f: 'blk', z: 4.6, c: 't1', sh: 2 }), T('ps', 70, 127, 23, 7, { f: 'blk', z: 4.6, c: 't1', al: 'r', sh: 2 })],
    bk: bk('gray', { hd: '#24467a' }), sure: 'a' });
  // 1958: the player on a plain color, the name across the top in white, the position and team in a band along the
  // foot, the team's mark at the lower right
  def('topps', 1958, { bg: 'solid', ph: P(4, 18, 92, 104, { f: 'tint', bg: 'solid' }),
    L: [T('nm', 5, 4, 90, 13, { f: 'pag', z: 9, c: '#fff', al: 'c' }), G(74, 98, 22, 22),
      B(4, 124, 92, 12, { bg: '#c8352b' }), T('PF', 6, 124, 30, 12, { f: 'blk', z: 4.6, c: '#fff' }), T('FT', 36, 124, 58, 12, { f: 'blk', z: 4.8, c: '#f6d33c', al: 'r' })],
    bk: bk('gray', { hd: '#c25a1f' }), sure: 'a', note: 'real cards set the player on a plain color, which a photograph here can only approach' });
  // 1959: the player in a circle on a pastel card, the name across the top in lowercase, the signature in the circle,
  // the team's mark at the lower left, the team and position at the lower right
  def('topps', 1959, { bg: 'field', ph: P(4, 16, 92, 92, { s: 'circle', b: '0 0 0 1cqw #fff' }),
    L: [T('nm', 6, 3, 88, 12, { f: 'blk', z: 9, c: '#1d1d1d', w: 600, lo: 1 }), S(12, 92, 76, 14, { c: '#1d1d1d', z: 10 }),
      G(5, 112, 20, 20), T('FT', 26, 116, 70, 8, { f: 'blk', z: 5, c: '#1d1d1d', al: 'r' }), T('PF', 26, 124, 70, 7, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r' })],
    bk: bk('gray', { hd: '#a23a2d', pn: 'quiz' }), sure: 'a' });
  // 1960: a color portrait with a black-and-white action picture, the name in large letters on a colored band along
  // the foot with the team and position under it, the team's mark on the band (a horizontal card, drawn upright)
  def('topps', 1960, { hz: 1, bg: WH, ph: P(40, 3, 97, 79, {}),
    L: [B(3, 3, 35, 79, { bg: 't1' }), I(6, 6, 29, 54, { f: 'bw', sh: '0 0 0 .5cqw #fff' }), G(7, 63, 26, 16),
      B(3, 82, 134, 15, { bg: 't2' }), T('NM', 3, 82, 134, 9, { f: 'blk', z: 7, c: '#f6d33c', al: 'c', up: 1, ls: '.08em' }),
      T('FT', 8, 90, 70, 7, { f: 'cond', z: 4.2, c: '#fff', up: 1 }), T('PF', 80, 90, 52, 7, { f: 'cond', z: 4.2, c: '#fff', al: 'r', up: 1 })],
    bk: bk('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a', note: 'printed sideways: the player in black and white on a colored panel at the left' });
  // 1961: the photograph to a white edge, the name and position on a colored band at the lower left, the team in a
  // box of its own at the lower right
  def('topps', 1961, { bg: WH, ph: P(4, 4, 92, 132, { b: '0 0 0 .4cqw #222' }),
    L: [B(5, 119, 62, 16, { bg: '#c8352b', sh: '0 0 0 .5cqw #111' }), T('NM', 7, 119, 58, 10, { f: 'blk', z: 6, c: '#fff', al: 'c' }), T('pf', 7, 128, 58, 6, { f: 'cond', z: 4.4, c: '#f6d33c', al: 'c' }),
      B(68, 119, 27, 16, { bg: '#f6d33c', sh: '0 0 0 .5cqw #111' }), T('ct', 69, 119, 25, 8, { f: 'cond', z: 4.4, c: '#c8352b', al: 'c' }), T('tm', 69, 126, 25, 8, { f: 'cond', z: 4.6, c: '#c8352b', al: 'c' })],
    bk: bk('gray', { hd: '#2f6b3a' }), sure: 'a' });
  // 1962: wood grain round the photograph, its lower right corner curled up, the name lettered small at the lower right
  def('topps', 1962, { bg: 'wood', ph: P(5, 5, 90, 126, { s: 'curl', b: '0 0 0 .6cqw #2a1a0c' }),
    L: [T('FN', 40, 108, 42, 7, { f: 'blk', z: 4.6, c: '#fff', al: 'r', sh: 1 }), T('LN', 40, 114, 42, 10, { f: 'blk', z: 7, c: '#fff', al: 'r', ls: '.12em', sh: 1 }),
      T('FT', 20, 124, 52, 6, { f: 'cond', z: 4.2, c: '#fff', al: 'r', sh: 1 }), T('ps', 72, 124, 10, 6, { f: 'cond', z: 4.2, c: '#fff', al: 'r', sh: 1 })],
    bk: bk('gray', { hd: '#7a3d8f' }), sure: 'a', note: 'wood grain' });
  // 1963: the photograph over a colored band holding the first name small and the last name large, a second picture
  // in a colored circle at the lower right
  def('topps', 1963, { bg: WH, ph: P(4, 4, 92, 108, {}),
    L: [B(4, 112, 92, 24, { bg: 't2' }), I(58, 96, 36, 36, { s: 'circle', sh: '0 0 0 1.2cqw t1' }), T('FN', 7, 113, 48, 6, { f: 'blk', z: 4.4, c: '#fff' }),
      T('LN', 7, 119, 50, 10, { f: 'blk', z: 9, c: '#fff' }), T('FT', 7, 129, 40, 6, { f: 'cond', z: 4.2, c: '#fff' }), T('ps', 44, 129, 12, 6, { f: 'cond', z: 4.2, c: '#fff', al: 'r' })],
    bk: bk('gray', { st: '#e9b9a7', hd: '#3a3a3a' }), sure: 'a' });
  // 1964: the team's name in large letters across the top, the photograph, the name and position on a dark band
  def('topps', 1964, { bg: WH, ph: P(4, 19, 92, 103, {}),
    L: [T('TM', 4, 2, 92, 17, { f: 'bung', z: 14, c: 't1', al: 'c' }), B(4, 122, 92, 14, { bg: '#1d1d1d' }),
      T('nm', 7, 122, 52, 14, { f: 'blk', z: 6, c: '#f6d33c' }), T('pf', 60, 122, 33, 14, { f: 'blk', z: 5.4, c: '#fff', al: 'r' })],
    bk: bk('gray', { st: '#d6c79a', hd: '#c04a2a', pn: 'quiz' }), sure: 'a' });
  // 1965: the photograph in a thick colored frame, a pennant with the team's name at the lower left, the position and
  // name at the lower right
  def('topps', 1965, { bg: 't2', ph: P(6, 5, 88, 110, { b: '0 0 0 1.2cqw #fff' }),
    L: [B(2, 106, 52, 22, { bg: '#f6d33c', cp: 'polygon(0 0,100% 30%,100% 70%,0 100%)', sh: '0 0 0 .5cqw #111' }), T('TM', 5, 109, 36, 16, { f: 'blk', z: 7.4, c: '#c8352b' }),
      T('PF', 48, 119, 46, 7, { f: 'blk', z: 4.6, c: '#fff', al: 'r' }), T('NM', 40, 126, 54, 10, { f: 'blk', z: 6.4, c: '#fff', al: 'r' })],
    bk: bk('gray', { hd: '#1e5f8b' }), sure: 'a' });
  // 1966: the team's name on a band across the upper left corner, the name and position on a colored strip at the foot
  def('topps', 1966, { bg: WH, ph: P(4, 4, 92, 118, {}),
    L: [B(-10, 13, 60, 11, { bg: 't2', rot: -45, sh: '0 0 0 .5cqw #111' }), T('TM', -6, 13, 52, 11, { f: 'blk', z: 6.6, c: 'i2', al: 'c', rot: -45 }),
      B(4, 122, 92, 14, { bg: 't2' }), T('NM', 7, 122, 56, 14, { f: 'blk', z: 6.6, c: 'i2' }), T('pf', 62, 122, 32, 14, { f: 'cond', z: 5, c: 'i2', al: 'r' })],
    bk: bk('gray', { hd: '#2b2b2b' }), sure: 'a' });
  // 1967: the photograph nearly to the edge, the name and position small at the top, the team's name large at the
  // foot, a signature
  def('topps', 1967, { bg: WH, ph: P(4, 4, 92, 132, {}),
    L: [T('NM', 7, 6, 62, 7, { f: 'blk', z: 5, c: '#fff', sh: 1 }), T('ps', 70, 6, 20, 7, { f: 'blk', z: 5, c: '#f6d33c', sh: 1 }),
      S(6, 84, 60, 18, { c: '#1d1d1d', z: 10 }), T('TM', 6, 115, 88, 19, { f: 'bung', z: 13, c: 't2', sh: 3 })],
    bk: bk('gray', { st: '#d1c3a2', hd: '#2a6b37' }), sure: 'a' });
  // 1968: burlap round a rounded photograph, the name lettered at the lower left, a circle with the position and team
  def('topps', 1968, { bg: 'burlap', ph: P(6, 6, 88, 112, { s: 'rd', b: '0 0 0 .8cqw #1d1d1d' }),
    L: [B(64, 106, 30, 30, { bg: 't1', rd: 50, sh: '0 0 0 .9cqw #fff' }), T('PF', 65, 112, 28, 7, { f: 'blk', z: 4, c: '#fff', al: 'c' }), T('TM', 65, 119, 28, 9, { f: 'blk', z: 6, c: '#fff', al: 'c' }),
      T('FN', 8, 119, 54, 7, { f: 'blk', z: 4.6, c: '#1d1d1d' }), T('LN', 8, 125, 54, 11, { f: 'blk', z: 8, c: '#c8352b' })],
    bk: bk('gray', { st: '#d9c88f', hd: '#7d3b2a' }), sure: 'a', note: 'burlap' });
  // 1969: the photograph with rounded corners, a circle at the upper right with the name and position, the team's
  // name large across the foot
  def('topps', 1969, { bg: WH, ph: P(4, 4, 92, 120, { s: 'rd', b: '0 0 0 .5cqw #1d1d1d' }),
    L: [B(64, 5, 30, 30, { bg: 't2', rd: 50, sh: '0 0 0 .6cqw #1d1d1d' }), T('FN', 65, 11, 28, 6, { f: 'blk', z: 4, c: 'i2', al: 'c' }), T('LN', 65, 17, 28, 8, { f: 'blk', z: 5.6, c: 'i2', al: 'c' }),
      T('pf', 65, 25, 28, 5, { f: 'cond', z: 3.8, c: 'i2', al: 'c' }), T('TM', 6, 118, 88, 18, { f: 'bung', z: 12, c: '#f6d33c', al: 'c', sh: 3 })],
    bk: bk('gray', { st: '#e7b4b9', hd: '#2b2b2b' }), sure: 'a' });
  // 1970: gray borders, the team's name in large letters over the top of the photograph, the name and position on a
  // white strip at the foot
  def('topps', 1970, { bg: '#8f9197', ph: P(6, 6, 88, 116, { b: '0 0 0 .7cqw #fff' }),
    L: [T('TM', 30, 7, 62, 14, { f: 'blk', z: 11, c: 't1', al: 'r', sh: 2 }), B(6, 124, 88, 11, { bg: '#fff' }),
      T('nm', 8, 124, 64, 11, { f: 'scr', z: 8, c: '#1d1d1d' }), T('PF', 70, 124, 22, 11, { f: 'blk', z: 4.6, c: 't1', al: 'r' })],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a', note: 'gray borders' });
  // 1971: black borders, the team's name in large colored letters at the top, the name and position under it, a
  // signature on the photograph
  def('topps', 1971, { bg: '#111', ph: P(6, 24, 88, 110, { b: '0 0 0 .5cqw #fff' }),
    L: [T('TM', 5, 2, 90, 13, { f: 'bung', z: 10, c: 'color-mix(in srgb,t1 55%,#fff)', al: 'c' }), T('nm', 6, 15, 56, 8, { f: 'blk', z: 5.6, c: '#f6d33c', lo: 1 }),
      T('pf', 62, 15, 32, 8, { f: 'blk', z: 5.4, c: '#fff', al: 'r', lo: 1 }), S(10, 114, 76, 16, { c: '#1d1d1d', z: 10 })],
    bk: bk('gray', { st: '#cdbf98', hd: '#111' }), sure: 'a', note: 'black borders' });
  // 1972: a tombstone arch inside a bright frame, the team's name in large colored letters across its top, the name on
  // a small plate at the foot
  def('topps', 1972, { bg: 't1', ph: P(9, 14, 82, 108, { s: 'arch', b: '0 0 0 1cqw #f6d33c' }),
    L: [T('TM', 4, 4, 92, 20, { f: 'bung', z: 13, c: 't2', al: 'c', sh: 3 }), B(20, 124, 60, 10, { bg: '#fff', rd: '3cqw', sh: '0 0 0 .6cqw #f6d33c' }),
      T('NM', 21, 124, 58, 10, { f: 'pag', z: 5, c: '#1d1d1d', al: 'c' })],
    bk: bk('gray', { st: '#dcd0a8', hd: '#2a63a5' }), sure: 'a', note: 'the arched frame and the team name in bright letters' });
  // 1973: the first name small and the last name large in color at the lower left, the team under them, a circle with
  // the position at the lower right
  def('topps', 1973, { bg: WH, ph: P(4, 4, 92, 108, {}),
    L: [B(72, 98, 24, 24, { bg: '#c8352b', rd: 50, sh: '0 0 0 .8cqw #fff' }), T('ps', 73, 105, 22, 10, { f: 'blk', z: 6, c: '#fff', al: 'c' }),
      T('FN', 5, 112, 60, 6, { f: 'blk', z: 4.6, c: 't1' }), T('LN', 5, 118, 60, 10, { f: 'blk', z: 8.6, c: 't1' }), T('FT', 5, 129, 64, 7, { f: 'blk', z: 4.4, c: '#1d1d1d' }),
      T('PF', 66, 129, 30, 7, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r' })],
    bk: bk('gray', { st: '#d0c3a0', hd: '#8a3b1d', pn: 'cartoon' }), sure: 'a' });
  // 1974: the city on a band at the top with the position, the photograph in a rounded frame, the name at the lower
  // left and the team's name on a pennant at the lower right
  def('topps', 1974, { bg: WH, ph: P(6, 15, 88, 104, { s: 'rd', b: '0 0 0 1cqw #f6d33c' }),
    L: [B(4, 4, 56, 10, { bg: 't1', cp: 'polygon(0 0,100% 0,88% 100%,0 100%)' }), T('CT', 6, 4, 48, 10, { f: 'blk', z: 5.6, c: 'i1' }), T('PF', 60, 4, 34, 10, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r' }),
      T('FN', 6, 120, 40, 6, { f: 'blk', z: 4, c: '#1d1d1d' }), T('LN', 6, 125, 44, 10, { f: 'blk', z: 6.6, c: '#1d1d1d' }),
      B(50, 120, 46, 16, { bg: 't2', cp: 'polygon(12% 0,100% 0,100% 100%,12% 100%,0 50%)' }), T('TM', 56, 120, 38, 16, { f: 'blk', z: 6.4, c: 'i2', al: 'c' })],
    bk: bk('gray', { st: '#cde0c4', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });
  // 1975: two-color borders, the team's name in large letters at the top, the position in a baseball at the photo's
  // lower right, the name across the foot, a signature
  def('topps', 1975, { bg: 'two', ph: P(9, 17, 82, 106, { b: '0 0 0 .8cqw #fff' }),
    L: [T('TM', 6, 2, 88, 15, { f: 'bung', z: 11, c: 'i1' }), B(74, 108, 20, 20, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw #111' }), T('ps', 74, 113, 20, 10, { f: 'blk', z: 5.6, c: '#111', al: 'c' }),
      S(14, 102, 60, 14, { c: '#1d1d1d', z: 8 }), T('NM', 6, 124, 70, 12, { f: 'blk', z: 6.6, c: 'i2' })],
    bk: bk('gray', { st: '#e6c1c9', hd: '#2b5d8f' }), sure: 'a', note: 'two-color borders' });
  // 1976: the photograph in a thin frame, the name on a colored stripe and the team's name larger on a second stripe
  // under it, the position in a badge at the lower left
  def('topps', 1976, { bg: WH, ph: P(4, 4, 92, 108, { b: '0 0 0 .6cqw #1d1d1d' }),
    L: [B(4, 112, 92, 11, { bg: '#c8352b' }), B(4, 123, 92, 13, { bg: '#f6d33c' }), T('NM', 26, 112, 68, 11, { f: 'blk', z: 6, c: '#fff', al: 'c' }),
      T('TM', 26, 123, 68, 13, { f: 'bung', z: 7, c: '#c8352b', al: 'c' }), B(4, 106, 20, 28, { bg: 't1', cp: 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)' }),
      T('ps', 4, 116, 20, 9, { f: 'blk', z: 4.6, c: 'i1', al: 'c' })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });
  // 1977: the team's name in colored letters at the top left with the name under it, the position on a pennant at the
  // upper right, a signature on the photograph
  def('topps', 1977, { bg: WH, ph: P(4, 19, 92, 117, {}),
    L: [T('TM', 5, 2, 66, 11, { f: 'blk', z: 9.4, c: 't1', it: 1 }), T('NM', 5, 12, 66, 7, { f: 'blk', z: 5, c: '#1d1d1d' }),
      B(70, 4, 26, 12, { bg: 't2', cp: 'polygon(0 0,100% 50%,0 100%)', rot: -12 }), T('PF', 70, 4, 22, 12, { f: 'blk', z: 3.8, c: 'i2', rot: -12 }),
      S(8, 112, 50, 18, { c: '#1d1d1d', z: 9 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });
  // 1978: the team's name in script at the lower left in its color, the name at the lower right, the position in a
  // baseball at the upper right
  def('topps', 1978, { bg: WH, ph: P(4, 4, 92, 118, { b: '0 0 0 .6cqw #f6d33c' }),
    L: [B(78, 5, 16, 16, { bg: '#fff', rd: 50, sh: '0 0 0 .5cqw #c8352b' }), T('ps', 78, 8, 16, 10, { f: 'blk', z: 5, c: '#111', al: 'c' }),
      T('tm', 4, 116, 54, 18, { f: 'scr', z: 13, c: 't1', sh: 2 }), T('NM', 52, 124, 44, 12, { f: 'blk', z: 5, c: '#1d1d1d', al: 'r' })],
    bk: bk('gray', { st: '#cbbf9c', hd: '#c04a2a', pn: 'quiz' }), sure: 'a' });
  // 1979: the position in a baseball at the lower left, the name and position over a banner with the team's name
  def('topps', 1979, { bg: WH, ph: P(4, 4, 92, 112, {}),
    L: [B(4, 104, 18, 18, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw #c8352b' }), T('ps', 4, 108, 18, 10, { f: 'blk', z: 5, c: '#111', al: 'c' }),
      T('NM', 24, 116, 52, 8, { f: 'blk', z: 5.4, c: 't1' }), T('ps', 76, 116, 18, 8, { f: 'blk', z: 5, c: 't1', al: 'r' }),
      B(6, 124, 88, 12, { bg: '#e2642a', cp: 'polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)' }), T('TM', 10, 124, 80, 12, { f: 'bung', z: 7, c: '#1d1d1d', al: 'c' }), K(2.5, 111, 19, 19)],
    bk: bk('gray', { st: '#cbbf9c', hd: '#2f6b3a' }), sure: 'a' });
  // 1980: the position on a pennant at the upper left, the name at the upper right, the team's name on a pennant at
  // the lower right, a signature
  def('topps', 1980, { bg: WH, ph: P(4, 12, 92, 124, {}),
    L: [B(3, 3, 32, 13, { bg: '#f6d33c', cp: 'polygon(0 20%,100% 0,100% 100%,0 80%)', rot: -10 }), T('PF', 4, 3, 30, 13, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'c', rot: -10 }),
      T('NM', 38, 2, 58, 9, { f: 'blk', z: 5.4, c: '#1d1d1d', al: 'r' }),
      B(54, 116, 44, 18, { bg: 't2', cp: 'polygon(0 30%,100% 0,100% 100%,0 70%)', rot: -10 }), T('TM', 58, 116, 38, 18, { f: 'bung', z: 7, c: 'i2', al: 'c', rot: -10 }),
      S(8, 106, 50, 16, { c: '#1d1d1d', z: 9 })],
    bk: bk('gray', { st: '#c9c1ad', hd: '#24467a' }), sure: 'a' });
  // 1981: the photograph in a thin colored frame, a cap at the lower left holding the position and team, the name at
  // the lower right
  def('topps', 1981, { bg: WH, ph: P(5, 5, 90, 120, { b: '0 0 0 .8cqw t1' }),
    L: [B(2, 106, 40, 26, { bg: 't1', rd: '50% 50% 6% 30% / 70% 70% 10% 30%', sh: '0 0 0 .5cqw #1d1d1d' }), T('PF', 4, 113, 34, 6, { f: 'blk', z: 3.8, c: 'i1', al: 'c', rot: -8 }),
      T('TM', 4, 119, 34, 10, { f: 'blk', z: 6.4, c: 'i1', al: 'c', rot: -8 }), T('FN', 44, 124, 50, 6, { f: 'blk', z: 4.4, c: 't1', al: 'r' }), T('LN', 44, 129, 50, 8, { f: 'blk', z: 5.6, c: 't1', al: 'r' }),
      K(81, 113.5, 14, 14)],
    bk: bk('gray', { st: '#d9cfb8', hd: '#b3261e' }), sure: 'a', note: 'the cap with the team name' });
  // 1982: two stripes in the team's colors down the left and along the foot, the team's name in large letters, the
  // position and name under it, a signature
  def('topps', 1982, { bg: WH, ph: P(10, 4, 85, 100, {}),
    L: [B(5, 4, 34, 104, { sh: 'inset 3.2cqw -3.2cqw 0 t2', rd: '0 0 0 7cqw' }), B(2, 4, 1.3, 122, { bg: 't1' }),
      B(2, 125, 32, 8, { bg: 't1', rd: '0 0 0 1.5cqw' }), T('PF', 3, 125, 30, 8, { f: 'blk', z: 3.8, c: 'i1', al: 'c' }),
      T('TM', 36, 108, 60, 12, { f: 'blk', z: 9, c: 't2', al: 'r' }), T('NM', 36, 120, 60, 13, { f: 'blk', z: 7.4, c: 't1', al: 'r' }),
      S(30, 62, 50, 22, { c: '#1d1d1d', z: 9 }), K(73, 104.5, 20, 9)],
    bk: bk('gray', { st: '#d6d6c8', hd: '#2a6b37' }), sure: 'a', note: 'hockey sticks' });
  // 1983: the photograph in a colored frame, a second picture in a circle at the lower left, the name, position and
  // team at the lower right
  def('topps', 1983, { bg: '#f4efe2', ph: P(7, 5, 86, 102, { b: '0 0 0 1cqw t2' }),
    L: [B(30, 109, 63, 27, { bg: '#f3ecd9', sh: '0 0 0 .9cqw t1' }), B(30, 126.5, 63, 9.5, { bg: 't1' }),
      I(5, 88, 46, 46, { s: 'circle', sh: '0 0 0 .9cqw #f4efe2, 0 0 0 1.9cqw t2' }),
      T('FN', 52, 109.5, 40, 6, { f: 'blk', z: 4.8, c: 't1', al: 'r' }), T('LN', 52, 115, 40, 6.5, { f: 'blk', z: 5.4, c: 't1', al: 'r' }),
      T('PF', 52, 121.5, 40, 5, { f: 'cond', z: 3.6, c: '#222', al: 'r' }), T('TM', 52, 126.5, 40, 9.5, { f: 'blk', z: 6.4, c: 'i1', al: 'r' }),
      K(73, 2.5, 21, 9.5)],
    bk: bk('gray', { st: '#d6c7a1', hd: '#c25a1f' }), sure: 'a' });
  // 1984: the team's name down the left side in large colored letters, a second picture at the lower left, the name and
  // position at the lower right
  def('topps', 1984, { bg: WH, ph: P(18, 4, 78, 118, {}),
    L: [T('TM', -45, 50, 122, 15, { f: 'bung', z: 13, c: 't1', rot: -90, al: 'c' }), I(4, 100, 32, 34, { sh: '0 0 0 .8cqw t2' }),
      T('NM', 38, 124, 58, 7, { f: 'blk', z: 4.8, c: 't1', al: 'r' }), T('ps', 38, 130, 58, 6, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r' }), K(77.5, 2.5, 17.5, 8)],
    bk: bk('gray', { st: '#d0c8b0', hd: '#6d2f8a' }), sure: 'a' });
  // 1985: the photograph to a thin frame, the team's name in large letters on a slanted band across the lower left, the
  // team's mark in a circle at the lower right, the name under it
  def('topps', 1985, { bg: WH, ph: P(4, 4, 92, 126, { b: '0 0 0 .5cqw #1d1d1d' }),
    L: [B(2, 112, 70, 14, { bg: 't1', rot: -8, sh: '0 0 0 .5cqw #fff' }), T('TM', 4, 112, 66, 14, { f: 'bung', z: 9, c: 'i1', al: 'c', rot: -8 }),
      B(72, 106, 24, 24, { bg: '#fff', rd: 50, sh: '0 0 0 .7cqw t1' }), G(75, 109, 18, 18), T('NM', 40, 131, 56, 6, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r' }),
      T('ps', 30, 126, 10, 5, { f: 'blk', z: 3.6, c: '#1d1d1d' }), K(7.5, 5.5, 15, 6.5)],
    bk: bk('gray', { st: '#d3c39d', hd: '#b3261e' }), sure: 'a' });
  // 1986: a black band at the top with the team's name, white below, the position in a circle at the photo's lower
  // left, the name spaced out along the foot
  def('topps', 1986, { bg: WH, ph: P(5, 19, 90, 107, {}),
    L: [B(0, 0, 100, 18, { bg: '#111' }), T('TM', 4, 1, 92, 17, { f: 'bung', z: 13, c: 'color-mix(in srgb,t1 55%,#fff)', al: 'c' }),
      B(7, 112, 12, 12, { bg: 't1', rd: 50, sh: '0 0 0 .5cqw #fff' }), T('ps', 7, 114, 12, 8, { f: 'blk', z: 4, c: 'i1', al: 'c' }),
      T('NM', 5, 127, 90, 9, { f: 'blk', z: 6, c: '#1d1d1d', al: 'c', ls: '.18em' }), K(77.5, 21.5, 15, 6.5)],
    bk: bk('gray', { st: '#ccbfa6', hd: '#b3261e' }), sure: 'a', note: 'the black band at the top' });
  // 1987: wood grain round the photograph, the team's mark in a circle at the upper left, the name on a colored plate
  // across the foot
  def('topps', 1987, { bg: 'oak', ph: P(6, 6, 88, 114, { b: '0 0 0 .6cqw #1f140a' }),
    L: [B(3, 3, 24, 24, { bg: 't1', rd: 50, sh: '0 0 0 .9cqw #fff, 0 0 0 1.4cqw #1f140a' }), G(6.5, 6.5, 17, 17),
      B(30, 120, 46, 14, { bg: 't1', sh: '0 0 0 .5cqw #1f140a' }), T('NM', 31, 120, 44, 14, { f: 'blk', z: 5.8, c: 'i1', al: 'c', sh: 1 }),
      K(10, 127, 16, 7)],
    bk: bk('gray', { st: '#c9b98f', hd: '#2a4f8f' }), sure: 'a', note: 'wood grain' });
  // 1988: the photograph to a thin frame, the team's name in large outlined letters over its top, the name on a slanted
  // band at the lower right
  def('topps', 1988, { bg: WH, ph: P(4, 4, 92, 132, { b: '0 0 0 .6cqw t1' }),
    L: [T('TM', 5, 4, 90, 17, { f: 'bung', z: 13, c: 't2', al: 'c', sh: 3 }), B(42, 112, 62, 14, { bg: 't1', rot: -34, sh: '0 0 0 .5cqw #fff' }),
      T('NM', 46, 112, 54, 14, { f: 'blk', z: 5, c: 'i1', al: 'c', rot: -34 }), K(11, 121, 14, 6.5)],
    bk: bk('gray', { st: '#e3c09a', hd: '#c25a1f' }), sure: 'a' });
  // 1989: the photograph in a rounded colored frame, the team's name in script at the lower right, the name on a
  // banner under it
  def('topps', 1989, { bg: WH, ph: P(4, 4, 92, 126, { s: 'rd', b: '0 0 0 .8cqw t2' }),
    L: [T('tm', 34, 104, 60, 18, { f: 'scr', z: 15, c: 't1', al: 'r', sh: 2 }), B(22, 121, 74, 11, { bg: 't2', rd: '40% 40% 40% 40% / 100% 100% 30% 30%', sh: '0 0 0 .5cqw #fff' }),
      T('NM', 24, 121, 70, 11, { f: 'blk', z: 5, c: 'i2', al: 'c' }), K(14.5, 13, 14, 6.5)],
    bk: bk('gray', { st: '#e7b5b6', hd: '#2b2b2b' }), sure: 'a' });
  // 1990: bright two-color speckled borders, the team's name in italic letters at the top left, the name on a colored
  // band along the foot
  def('topps', 1990, { bg: 'dots', ph: P(7, 7, 86, 117, { b: '0 0 0 .9cqw t2' }),
    L: [T('TM', 9, 6, 66, 14, { f: 'cond8', z: 11.5, c: 'color-mix(in srgb,t2 55%,#fff)', sh: 3 }), B(18, 124, 75, 10, { bg: 't2', sh: '0 0 0 .5cqw #111' }),
      T('NM', 20, 124, 71, 10, { f: 'blk', z: 5.4, c: 'i2', al: 'r', it: 1 }), K(75, 11, 14, 6.5)],
    bk: bk('gray', { st: '#e7b24f', hd: '#2b2b2b' }), sure: 'a', note: 'speckled two-color borders' });
  // 1991: the fortieth year: white borders, the photograph in a double colored line, the team's name in script on the
  // photograph's lower right, the position and the name along the foot
  def('topps', 1991, { bg: WH, ph: P(6, 6, 88, 120, { b: '0 0 0 .5cqw t1, 0 0 0 1.2cqw #fff, 0 0 0 1.7cqw t2' }),
    L: [T('tm', 40, 108, 52, 16, { f: 'scr', z: 12, c: 't1', al: 'r', sh: 2 }), T('ps', 6, 129, 14, 7, { f: 'pag', z: 4.2, c: '#1d1d1d' }),
      T('NM', 20, 129, 74, 7, { f: 'pag', z: 4.6, c: '#1d1d1d', al: 'r' }), B(6, 6, 16, 14, { bg: '#c9a33a', rd: 1.5, sh: '0 0 0 .5cqw #fff' }), T('yr', 6, 8, 16, 10, { f: 'blk', z: 4.6, c: '#111', al: 'c' }), K(3, 3.5, 22, 19.5)],
    bk: bk('gray', { st: '#d9c08a', hd: '#b3261e' }), sure: 'a', note: 'the fortieth year' });
  // 1992: white borders, the photograph in a frame of three colored lines, the name spaced out in a colored box at the
  // lower left and the team in a box at the lower right
  def('topps', 1992, { bg: WH, ph: P(7, 6, 86, 116, { b: '0 0 0 .5cqw #111, 0 0 0 1.1cqw #e2642a, 0 0 0 1.6cqw #f6d33c' }),
    L: [B(8, 120, 52, 9, { bg: 't1', sh: '0 0 0 .4cqw #fff' }), T('NM', 9, 120, 50, 9, { f: 'blk', z: 4, c: 'i1', al: 'c', ls: '.14em' }),
      B(62, 122, 32, 10, { bg: '#f6d33c', sh: '0 0 0 .4cqw #111' }), T('tm', 63, 122, 30, 10, { f: 'scr', z: 6, c: '#1d1d1d', al: 'c' }), K(71.5, 14.5, 14, 6)],
    bk: bk('white', { st: '#e9e4d6' }), sure: 'a' });
  // 1993: white borders, the name spaced out on a dark band with angled ends at the foot, the team's name under it
  def('topps', 1993, { bg: WH, ph: P(4, 4, 92, 116, {}),
    L: [B(4, 116, 92, 10, { bg: '#1d1d1d', cp: 'polygon(0 0,100% 0,94% 100%,6% 100%)' }), B(4, 112, 92, 4, { bg: '#c8352b', cp: 'polygon(0 0,100% 0,100% 100%,0 100%)' }),
      T('NM', 8, 116, 84, 10, { f: 'pag', z: 4.8, c: '#fff', al: 'c', ls: '.2em' }), T('TM', 8, 127, 84, 8, { f: 'blk', z: 5, c: 't1', al: 'c' }), K(8.5, 7, 13.5, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 1994: the photograph to a thin white edge, the name in script over a slanted colored strip at the lower left, the
  // team and position under it
  def('topps', 1994, { bg: WH, ph: P(3, 3, 94, 134, {}),
    L: [B(-2, 116, 74, 10, { bg: 't1', rot: -6, sh: '0 0 0 .5cqw #fff' }), T('nm', 4, 110, 66, 14, { f: 'scr', z: 9, c: '#fff', sh: 1, rot: -6 }),
      B(3, 128, 94, 9, { bg: '#fff' }), T('TM', 5, 128, 60, 9, { f: 'blk', z: 4.6, c: '#1d1d1d' }), T('ps', 70, 128, 25, 9, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r' }), K(8, 5.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 1995: a cream border torn ragged round the photograph, the name in script at the lower left, the position and team
  // spaced out along the foot
  def('topps', 1995, { bg: '#efe6cc', ph: P(5, 5, 90, 118, { b: '0 0 0 .8cqw rgba(201,163,58,.6)' }),
    L: [T('nm', 6, 112, 70, 13, { f: 'scr', z: 9, c: '#1d1d1d', sh: 2 }), T('PF', 6, 127, 28, 8, { f: 'pag', z: 3.8, c: '#8a6b1f', ls: '.2em' }),
      T('FT', 34, 127, 60, 8, { f: 'pag', z: 3.8, c: '#8a6b1f', al: 'r', ls: '.2em' }), K(75, 8, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 1996: the photograph nearly to the edge inside a thin white border, the team's mark at the upper left, the name on a
  // dark band at the lower right
  def('topps', 1996, { bg: WH, ph: P(3, 3, 94, 134, {}),
    L: [G(6, 6, 16, 16), B(28, 120, 69, 12, { bg: 'linear-gradient(90deg,transparent,rgba(0,0,0,.8) 30%)' }),
      T('NM', 34, 120, 61, 12, { f: 'blk', z: 5.6, c: '#d4d4da', al: 'r', ls: '.08em' }), K(16, 107.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 1997: the photograph in a dark colored border that fades into it, the name large across the foot, the team's name
  // in script at the lower left
  def('topps', 1997, { bg: 't1', ph: P(5, 5, 90, 124, { b: '0 0 1.6cqw 1.2cqw rgba(0,0,0,.6)' }),
    L: [B(5, 112, 90, 22, { bg: 'linear-gradient(0deg,rgba(0,0,0,.8),transparent)' }), T('tm', 7, 112, 40, 10, { f: 'scr', z: 7, c: '#f6d33c' }),
      T('NM', 7, 121, 86, 12, { f: 'pag', z: 7, c: '#fff', al: 'c', ls: '.06em' }), K(75, 8, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 1998: a bronze border, the photograph in a thin dark line, the name spaced out on a dark band at the foot
  def('topps', 1998, { bg: '#a07a3c', ph: P(6, 6, 88, 116, { b: '0 0 0 .5cqw #2a2015' }),
    L: [B(6, 123, 88, 11, { bg: '#1b2a4a', sh: '0 0 0 .4cqw #2a2015' }), T('NM', 8, 123, 84, 11, { f: 'pag', z: 5, c: '#c9a33a', al: 'c', ls: '.22em' }),
      K(11.5, 107.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 1999: a bronze border, the name running up the photograph's left edge, the team's name small at the lower right
  def('topps', 1999, { bg: '#9c7a45', ph: P(6, 6, 88, 126, { b: '0 0 0 .5cqw #e9d9a8' }),
    L: [T('NM', -48, 60, 116, 8, { f: 'pag', z: 4.4, c: '#fff', rot: -90, al: 'c', ls: '.2em', sh: 1 }), T('ft', 40, 122, 52, 8, { f: 'scr', z: 5, c: '#fff', al: 'r', sh: 1 }),
      K(8, 6.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 2000: a tan border, the photograph to a thin line, the name on a red band at the foot, the team's mark at its left
  def('topps', 2000, { bg: '#8b7a5c', ph: P(5, 5, 90, 118, { b: '0 0 0 .5cqw #e9d9a8' }),
    L: [B(5, 123, 90, 12, { bg: '#c8352b' }), G(6, 108, 14, 14), T('NM', 22, 123, 72, 12, { f: 'blk', z: 5.6, c: '#1d1d1d', al: 'r', ls: '.06em' }),
      K(78.5, 8.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 2001: the fiftieth year: dark green borders, the team's mark at the lower left, the name in large gold letters
  def('topps', 2001, { bg: '#123a26', ph: P(5, 5, 90, 116, { b: '0 0 0 .5cqw #c9a33a' }),
    L: [G(6, 118, 14, 14), T('FN', 22, 121, 30, 7, { f: 'blk', z: 4.4, c: '#c9a33a', al: 'r' }), T('LN', 52, 120, 44, 14, { f: 'bung', z: 8, c: '#c9a33a', al: 'r' }),
      B(78, 7, 14, 14, { bg: '#c9a33a', rd: 1.5 }), T('yr', 78, 9, 14, 10, { f: 'blk', z: 4.4, c: '#123a26', al: 'c' }), K(77.5, 12, 11.5, 15.7)],
    bk: bk('white', { hd: '#1f6b3a', hi: '#fff' }), sure: 'a', note: 'the dark green borders of the fiftieth year' });
  // 2002: gold borders, the year on a banner at the top, the name on a dark swoosh across the foot
  def('topps', 2002, { bg: '#c98a1e', ph: P(5, 5, 90, 124, { b: '0 0 0 .5cqw #5a3c0c' }),
    L: [G(6, 6, 16, 16), T('yr', 40, 6, 52, 7, { f: 'pag', z: 4.4, c: '#fff', al: 'r', ls: '.3em', sh: 1 }),
      B(8, 116, 88, 12, { bg: '#1b2a6a', rot: -6, rd: '50% 10% 50% 10% / 100% 30% 100% 30%', sh: '0 0 0 .5cqw #e9d9a8' }), T('NM', 14, 116, 78, 12, { f: 'pag', z: 4.8, c: '#e9d9a8', al: 'c', ls: '.12em', rot: -6 }),
      K(10, 130.5, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2003: blue borders, a second picture in a team-colored badge at the lower left, the name and position on a red
  // band at the lower right
  def('topps', 2003, { bg: '#1c34a8', ph: P(5, 5, 90, 124, { b: '0 0 0 .5cqw #fff' }),
    L: [B(36, 114, 59, 15, { bg: '#c8352b', sh: '0 0 0 .4cqw #fff' }), I(5, 104, 32, 28, { rd: '0 0 50% 50%', sh: '0 0 0 .8cqw t1' }),
      T('NM', 38, 114, 55, 9, { f: 'pag', z: 4.8, c: '#f6d33c', al: 'r', ls: '.08em' }), T('PF', 38, 122, 55, 7, { f: 'blk', z: 3.8, c: '#fff', al: 'r' }), K(7.5, 6.5, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2004: white borders, the team's name in large gray letters across the top, the photograph in a colored frame, the
  // team's mark at its lower right, the name and position small at the foot
  def('topps', 2004, { bg: WH, ph: P(6, 18, 88, 106, { b: '0 0 0 .6cqw #fff, 0 0 0 1.3cqw t1' }),
    L: [T('TM', 4, 3, 92, 14, { f: 'blk', z: 11, c: '#7a7d84', al: 'c', ls: '.06em' }), G(74, 102, 18, 18), T('NM', 40, 126, 54, 6, { f: 'blk', z: 4, c: '#5a5d64', al: 'r', it: 1 }),
      T('PF', 40, 131, 54, 5, { f: 'blk', z: 3.6, c: '#5a5d64', al: 'r', it: 1 }), K(73, 19.5, 15.5, 7)],
    bk: bk('white', {}), sure: 'a' });
  // 2005: white borders, the last name in large letters at the top, the photograph in a thick rounded team-colored
  // frame with the team and the name running down its sides, the team's name in script at the foot
  def('topps', 2005, { bg: WH, ph: P(8, 18, 84, 104, { s: 'rd', b: '0 0 0 .6cqw #fff, 0 0 0 2.2cqw t1, 0 0 0 2.8cqw #111' }),
    L: [T('LN', 4, 2, 92, 15, { f: 'pag', z: 11, c: '#4a2410', al: 'c', ls: '.04em' }), T('FT', -46, 66, 104, 6, { f: 'blk', z: 3.6, c: '#fff', rot: -90, al: 'c' }),
      T('NM', 42, 66, 104, 6, { f: 'blk', z: 3.6, c: '#fff', rot: 90, al: 'c' }), T('tm', 10, 118, 80, 18, { f: 'scr', z: 13, c: 't1', al: 'c', sh: 2 }), K(72.5, 120.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2006: white borders, the team's name on a dark arched plate at the top, the photograph in a light frame, the team's
  // name in script on the photograph's foot and the name and position under it
  def('topps', 2006, { bg: WH, ph: P(5, 5, 90, 124, { b: '0 0 0 1cqw #8fb6e0' }),
    L: [B(20, 5, 60, 10, { bg: '#2a2a2a', rd: '0 0 30% 30%' }), T('TM', 20, 5, 60, 10, { f: 'bung', z: 6, c: '#fff', al: 'c' }),
      T('tm', 6, 100, 88, 20, { f: 'scr', z: 15, c: '#fff', al: 'c', sh: 1 }), B(10, 120, 80, 10, { bg: 't1', rd: 2 }), T('NM', 11, 120, 78, 6, { f: 'blk', z: 4, c: 'i1', al: 'c' }),
      T('PF', 11, 125, 78, 5, { f: 'blk', z: 3.4, c: 'i1', al: 'c' }), K(77, 24, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2007: black borders dotted in the corners, the team's name small at the top, the name in large silver letters at
  // the foot, a signature
  def('topps', 2007, { bg: '#111', ph: P(5, 8, 90, 118, {}),
    L: [B(2, 2, 10, 6, { bg: 'radial-gradient(circle,#2a64b8 30%,transparent 32%) 0 0/3cqw 3cqw' }), B(88, 2, 10, 6, { bg: 'radial-gradient(circle,#2a64b8 30%,transparent 32%) 0 0/3cqw 3cqw' }),
      T('FT', 10, 9, 80, 6, { f: 'blk', z: 4, c: '#fff', al: 'c', sh: 1 }), S(10, 90, 80, 24, { c: '#1d1d1d', z: 12 }),
      T('FN', 10, 120, 80, 5, { f: 'blk', z: 3.6, c: '#c9c9cf', al: 'c' }), T('LN', 6, 125, 88, 11, { f: 'blk', z: 8, c: '#c9c9cf', al: 'c', ls: '.1em' }), K(43, 3, 16, 7)],
    bk: bk('white', {}), sure: 'a', note: 'black borders' });
  // 2008: white borders, the team's name across the top a letter to each colored disc, the photograph in a frame, the
  // name in small capitals at the foot
  def('topps', 2008, { bg: WH, ph: P(6, 19, 88, 106, { b: '0 0 0 .5cqw #111' }),
    L: [T('TM', 4, 4, 92, 14, { f: 'bung', z: 9, c: 't1', al: 'c', ls: '.3em' }), T('NM', 6, 127, 88, 8, { f: 'pag', z: 5, c: '#1d1d1d', al: 'c', ls: '.1em' }),
      S(50, 106, 40, 14, { c: '#1d1d1d', z: 7 }), K(43, 21.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2009: white borders, a stripe across the photograph's lower right corner with the team's mark, the name at the foot
  def('topps', 2009, { bg: '#ecebe8', ph: P(5, 5, 90, 122, { b: '0 0 0 .5cqw #fff' }),
    L: [B(60, 104, 36, 20, { bg: 't1', cp: 'polygon(30% 0,100% 0,100% 100%,0 100%)' }), G(78, 106, 16, 16),
      T('NM', 6, 128, 70, 8, { f: 'blk', z: 4.8, c: '#5a5d64', al: 'c', ls: '.12em' }), T('ps', 76, 128, 18, 8, { f: 'blk', z: 4, c: '#5a5d64', al: 'r' }), K(77.5, 7, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2010: the photograph nearly to the edge with a curved stripe down its left, the team's name in script large at the
  // foot, the name on a strip under it
  def('topps', 2010, { bg: WH, ph: P(4, 4, 92, 124, {}),
    L: [B(4, 4, 6, 124, { bg: 'linear-gradient(90deg,t1,t2)', rd: '0 50% 50% 0' }), T('tm', 8, 104, 70, 20, { f: 'scr', z: 15, c: 't1', sh: 2 }),
      B(4, 128, 92, 8, { bg: 't1' }), T('NM', 8, 128, 86, 8, { f: 'blk', z: 4.6, c: 'i1', al: 'c' }), K(6.5, 6.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2011: white borders, the name on an arched band at the lower left, the team's mark in a circle at the lower right
  def('topps', 2011, { bg: WH, ph: P(5, 5, 90, 124, {}),
    L: [B(2, 116, 70, 14, { bg: 't1', rd: '40% 60% 0 0 / 100% 100% 0 0', sh: '0 0 0 .5cqw #fff' }), T('NM', 6, 116, 62, 9, { f: 'pag', z: 4.8, c: '#fff', al: 'c' }),
      T('PF', 6, 125, 62, 5, { f: 'blk', z: 3.4, c: '#fff', al: 'c' }), B(70, 106, 26, 26, { bg: '#fff', rd: 50, sh: '0 0 0 .8cqw t1' }), G(73, 109, 20, 20), K(6.5, 6.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2012: white borders, the photograph in a rounded frame, the name on a colored swoosh at the foot with the team's
  // mark at its left
  def('topps', 2012, { bg: WH, ph: P(5, 5, 90, 122, { s: 'rd', b: '0 0 0 .5cqw #c9a33a' }),
    L: [B(10, 116, 80, 14, { bg: 't1', rd: '40% 40% 40% 40% / 100% 100% 100% 100%', sh: '0 0 0 .5cqw #fff' }), G(6, 113, 18, 18),
      T('FN', 26, 116, 60, 6, { f: 'blk', z: 3.8, c: '#fff', al: 'c', ls: '.14em' }), T('LN', 26, 121, 60, 8, { f: 'blk', z: 5.4, c: '#fff', al: 'c', ls: '.1em' }), K(6.5, 8, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2013 to 2025: the photograph to a thin white edge; each year places the name, team and mark its own way
  var FB = function (L, k) { return { bg: '#fff', ph: P(3, 3, 94, 134, { s: 'rd' }), L: L.concat([k || K(80, 6, 14, 6, { c: '#fff', z: 3.2 })]), bk: bk('white', {}), sure: 'a' }; };
  // 2013: a colored swoosh rising from the lower left, the name at the foot, the team's mark at the lower right
  def('topps', 2013, FB([B(3, 118, 94, 19, { bg: '#fff', cp: 'polygon(0 30%,60% 60%,100% 40%,100% 100%,0 100%)' }), B(3, 116, 70, 6, { bg: 't2', rot: 8 }),
    T('NM', 6, 128, 64, 8, { f: 'blk', z: 4.6, c: '#1d1d1d' }), G(76, 118, 18, 18)], K(77.5, 8, 14.5, 6.5)));
  // 2014: a colored border inside the white with the team's name down the right, the name on a plate at the foot
  def('topps', 2014, FB([B(3, 3, 94, 134, { bg: 'transparent', sh: 'inset 0 0 0 1.6cqw t1' }), T('TM', 46, 62, 100, 5, { f: 'blk', z: 3.2, c: '#fff', rot: 90, al: 'c', ls: '.4em' }),
    B(44, 126, 50, 9, { bg: '#fff', rd: '60% 0 0 0' }), T('PF', 46, 125, 46, 4, { f: 'blk', z: 3, c: '#5a5d64', al: 'r' }), T('NM', 46, 129, 46, 6, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r', ls: '.1em' }), G(5, 118, 16, 16)], K(6.5, 8.5, 14.5, 6.5)));
  // 2015: a colored border with a crackle, the name and team at the lower left, the team's mark in a circle at the right
  def('topps', 2015, FB([B(3, 3, 94, 134, { bg: 'transparent', sh: 'inset 0 0 0 2cqw t1' }), B(5, 122, 90, 13, { bg: 'linear-gradient(0deg,rgba(0,0,0,.6),transparent)' }),
    T('NM', 7, 123, 60, 7, { f: 'blk', z: 4.8, c: '#fff' }), T('FT', 7, 129, 60, 5, { f: 'blk', z: 3.4, c: '#fff' }), T('ps', 66, 123, 8, 7, { f: 'blk', z: 3.6, c: '#fff' }),
    B(76, 116, 18, 18, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw t1' }), G(78, 118, 14, 14)], K(7, 5.5, 14.5, 6.5)));
  // 2016: a smoky band rising from the lower left, the team's mark in it, the name at the lower right
  def('topps', 2016, FB([B(3, 108, 94, 29, { bg: 'linear-gradient(20deg,t1 0 35%,transparent 65%)' }), G(5, 116, 18, 18),
    T('FN', 30, 122, 64, 5, { f: 'blk', z: 3.6, c: '#fff', al: 'r' }), T('LN', 30, 126, 64, 8, { f: 'blk', z: 6, c: '#fff', al: 'r' }), T('ps', 82, 132, 12, 5, { f: 'blk', z: 3.4, c: '#fff', al: 'r' })], K(6.5, 5.5, 14, 6.5)));
  // 2017: a team-colored panel behind the player and a white stripe across the foot with the name, the team's mark at
  // the lower left
  def('topps', 2017, FB([B(55, 3, 42, 100, { bg: 't1', o: .55 }), B(0, 118, 100, 10, { bg: '#fff', rot: -14, sh: '0 0 0 .4cqw t1' }),
    T('NM', 30, 116, 66, 10, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r', rot: -14 }), G(4, 122, 16, 16)], K(83, 7.5, 13.5, 6)));
  // 2018: a colored wave across the foot with the team's mark at the left, the name on it
  def('topps', 2018, FB([B(3, 118, 94, 19, { bg: 'linear-gradient(90deg,t1,t2)', cp: 'polygon(0 40%,30% 20%,60% 45%,100% 25%,100% 100%,0 100%)' }), G(5, 114, 18, 18),
    T('NM', 26, 126, 56, 8, { f: 'blk', z: 4.6, c: '#fff' }), T('ps', 82, 126, 12, 8, { f: 'blk', z: 4, c: '#fff', al: 'r' })], K(83, 2.5, 13.5, 6)));
  // 2019: the photograph in a fading white frame, the last name large and the first name small at the lower left
  def('topps', 2019, FB([B(3, 3, 94, 134, { bg: 'transparent', sh: 'inset 0 0 1cqw 1.4cqw #fff' }), T('LN', 6, 118, 70, 11, { f: 'blk', z: 9, c: '#fff', o: .9, sh: 1 }),
    T('FN', 6, 128, 40, 5, { f: 'blk', z: 3.6, c: '#fff' }), T('FT', 40, 132, 40, 4, { f: 'blk', z: 3, c: '#fff' }), G(78, 116, 16, 16)], K(74.5, 4.5, 14.5, 6.5)));
  // 2020: a white bar standing up the photograph's right edge with the name down it, the team's mark at its foot
  def('topps', 2020, FB([B(80, 60, 10, 74, { bg: '#fff', cp: 'polygon(0 6%,100% 0,100% 100%,0 100%)' }), T('NM', 52, 94, 66, 6, { f: 'blk', z: 3.8, c: '#1d1d1d', rot: -90, al: 'c' }),
    G(80, 118, 14, 14)], K(5.5, 4, 14, 6.5)));
  // 2021: angled stripes in the team's colors across the lower corners, the name along them, the team's mark
  def('topps', 2021, FB([B(3, 96, 94, 41, { bg: 'linear-gradient(135deg,transparent 40%,t1 40% 46%,transparent 46% 52%,t2 52% 58%,transparent 58%)' }),
    T('NM', 50, 116, 46, 6, { f: 'blk', z: 3.8, c: '#fff', rot: -45, al: 'c' }), G(78, 116, 16, 16)], K(74.5, 7.5, 14.5, 14.5)));
  // 2022: a white frame curving round the foot, the team's mark at the lower left, the name on a plate
  def('topps', 2022, FB([B(3, 118, 94, 19, { bg: '#fff', rd: '0 0 3cqw 3cqw', cp: 'polygon(0 0,15% 30%,100% 30%,100% 100%,0 100%)' }), G(4, 116, 18, 18),
    B(28, 124, 66, 7, { bg: 't1', rd: 1 }), T('NM', 30, 124, 62, 7, { f: 'blk', z: 4, c: 'i1', al: 'c', ls: '.1em' })], K(7.5, 6, 14.5, 6.5)));
  // 2023 to 2025: a white plate at the foot with the name, the team's mark and position at its right
  def('topps', range(2023, 2025), FB([B(3, 124, 94, 13, { bg: '#fff', cp: 'polygon(0 30%,8% 0,100% 0,100% 100%,0 100%)' }),
    T('NM', 8, 126, 64, 8, { f: 'blk', z: 4.6, c: '#1d1d1d', ls: '.06em' }), G(72, 118, 14, 14), T('ps', 86, 126, 10, 8, { f: 'blk', z: 4, c: '#1d1d1d', al: 'r' })], K(79, 6, 14.5, 6.5)));

  // ── Bowman (owned by Topps) ─────────────────────────────────────────────────────────────────────────────────
  def('bowman', 1948, { bg: '#f4efe0', ph: P(6, 6, 88, 128, { f: 'bw', b: '0 0 0 .4cqw #333' }), L: [], bk: bk('early', { st: '#d9d0b6', hd: '#2a2a2a' }), sure: 'a', note: 'a black-and-white photograph and nothing else on the front' });
  def('bowman', 1949, { bg: '#f4efe0', ph: P(6, 6, 88, 112, { bg: 'field', f: 'tint' }), L: [B(6, 120, 88, 14, { bg: '#fff', sh: '0 0 0 .4cqw #333' }), T('NM', 8, 121, 84, 12, { f: 'blk', z: 6.6, c: '#111', up: 1, al: 'c' })], bk: bk('early', { st: '#d9d0b6' }), sure: 'b' });
  def('bowman', [1950, 1951], { bg: '#f4efe0', ph: P(5, 5, 90, 116, { f: 'paint' }), L: [B(5, 121, 90, 14, { bg: '#111' }), T('NM', 7, 122, 86, 12, { f: 'blk', z: 6.6, c: '#fff', up: 1, al: 'c' })], bk: bk('early', { st: '#d9d0b6', hd: '#1f3f78' }), sure: 'b', note: 'painted from photographs' });
  def('bowman', 1952, { bg: '#f4efe0', ph: P(5, 5, 90, 130, { f: 'paint' }), L: [S(10, 112, 80, 20, { c: '#111', z: 12 })], bk: bk('early', { st: '#d9d0b6' }), sure: 'b' });
  def('bowman', 1953, { bg: WH, ph: P(4, 4, 92, 132, {}), L: [], bk: bk('early', { st: '#d9d0b6' }), sure: 'a', note: 'a color photograph with no words on the front' });
  def('bowman', 1954, { bg: WH, ph: P(5, 5, 90, 112, {}), L: [B(5, 117, 90, 18, { bg: '#fff', sh: 'inset 0 0 0 .6cqw t1' }), S(10, 118, 80, 16, { c: '#111', z: 10 })], bk: bk('early', { st: '#d9d0b6' }), sure: 'b' });
  def('bowman', 1955, { bg: 'wood', ph: P(10, 10, 80, 100, { s: 'tv', b: '0 0 0 1cqw #222' }), L: [T('NM', 8, 116, 84, 10, { f: 'blk', z: 6.6, c: '#f8e7c5', up: 1, al: 'c' }), T('ps', 8, 125, 84, 8, { f: 'cond', z: 5, c: '#f8e7c5', up: 1, al: 'c' })], bk: bk('early', { st: '#d9d0b6' }), sure: 'a', note: 'the television set' });
  def('bowman', range(1989, 2025), { bg: WH, ph: P(6, 6, 88, 112, {}), L: [B(6, 118, 88, 17, { bg: '#c8102e' }), T('NM', 9, 119, 82, 9, { f: 'blk', z: 6.6, c: '#fff', up: 1 }), T('tm', 9, 127.5, 82, 6, { f: 'cond', z: 4.6, c: '#fff', up: 1 }), K(70, 7, 22, 8, { c: '#c8102e', bg: '#fff' })], bk: bk('white', {}), sure: 'c' });

  // ── Play Ball (Gum, Inc., owned by Topps) ───────────────────────────────────────────────────────────────────
  def('playball', [1939, 1940], { bg: WH, ph: P(7, 7, 86, 106, { f: 'bw', b: '0 0 0 .6cqw #222' }), L: [B(7, 115, 86, 19, { bg: '#fff', sh: 'inset 0 0 0 .5cqw #222' }), T('NM', 9, 116, 82, 10, { f: 'cinz', z: 6.6, c: '#111', up: 1, al: 'c' }), T('ft', 9, 126, 82, 7, { f: 'cond', z: 4.6, c: '#333', up: 1, al: 'c' })], bk: bk('early', { st: '#e7dfc8', hd: '#1f1f1f' }), sure: 'b', note: 'black-and-white photographs' });
  def('playball', 1941, { bg: WH, ph: P(7, 7, 86, 112, { f: 'tint' }), L: [B(7, 119, 86, 15, { bg: '#e8d79c' }), T('NM', 9, 120, 82, 13, { f: 'cinz', z: 6.6, c: '#111', up: 1, al: 'c' })], bk: bk('early', { st: '#e7dfc8' }), sure: 'b', note: 'colored photographs' });

  // ── The public domain: tobacco and candy cards ──────────────────────────────────────────────────────────────
  def('oldjudge', range(1887, 1890), { bg: '#d8c7a0', ph: P(8, 6, 84, 110, { f: 'sep', s: 'rd' }), L: [T('NM', 6, 117, 88, 8, { f: 'fell', z: 6.4, c: '#3b2a17', up: 1, al: 'c' }), T('ft', 6, 124, 88, 6, { f: 'fell', z: 4.6, c: '#3b2a17', up: 1, al: 'c' }), T('mk', 6, 130, 88, 6, { f: 'fell', z: 4.6, c: '#3b2a17', al: 'c', lit: 'Old Judge Cigarettes' })], bk: { st: '#ece2c6', ink: '#3b2a17', hd: '#3b2a17', hi: '#ece2c6', bx: '#f4ecd6' }, sure: 'a', note: 'sepia studio photographs on card stock, N172' });
  def('t206', range(1909, 1911), { bg: '#f6f1e3', ph: P(9, 7, 82, 108, { bg: 'field' }), L: [B(9, 116, 82, 17, { bg: '#f6f1e3' }), T('LN', 9, 117, 82, 9, { f: 'pag', z: 6.6, c: '#2a2015', al: 'c', ls: '.08em' }), T('CT', 9, 125, 82, 7, { f: 'pag', z: 5, c: '#2a2015', al: 'c', ls: '.08em' })], bk: { st: '#efe6cc', ink: '#26324f', hd: '#26324f', hi: '#efe6cc', bx: '#f7f0dc' }, sure: 'a', note: 'a portrait on a field of color; the last name and city under it' });
  def('t205', 1911, { bg: '#c9a74a', ph: P(10, 8, 80, 96, { s: 'oval', bg: 'field', b: '0 0 0 .8cqw #f4e2a0' }), L: [B(10, 107, 80, 27, { bg: '#f4ead0', rd: 3 }), G(42, 108, 16, 12), T('NM', 12, 120, 76, 7, { f: 'pag', z: 5.4, c: '#2a2015', up: 1, al: 'c' }), T('ft', 12, 127, 76, 6, { f: 'pag', z: 4.4, c: '#2a2015', up: 1, al: 'c' })], bk: { st: '#efe6cc', ink: '#2a2015', hd: '#2a2015', hi: '#efe6cc', bx: '#f7f0dc' }, sure: 'b', note: 'the gold border' });
  def('t207', 1912, { bg: '#7a5634', ph: P(8, 6, 84, 106, { f: 'tint' }), L: [B(8, 114, 84, 20, { bg: '#e9dcc0' }), T('LN', 10, 115, 80, 10, { f: 'pag', z: 6.6, c: '#3b2a17', al: 'c' }), T('ft', 10, 125, 80, 7, { f: 'pag', z: 4.6, c: '#3b2a17', up: 1, al: 'c' })], bk: { st: '#efe6cc', ink: '#3b2a17', hd: '#3b2a17', hi: '#efe6cc', bx: '#f7f0dc' }, sure: 'b', note: 'the brown background' });
  def('crackerjack', [1914, 1915], { bg: '#c8352b', ph: P(8, 6, 84, 110, { bg: '#c8352b', f: 'tint' }), L: [B(8, 117, 84, 18, { bg: '#f3ead2' }), T('NM', 10, 118, 80, 8, { f: 'pag', z: 6, c: '#2a2015', up: 1, al: 'c' }), T('ft', 10, 126, 80, 7, { f: 'pag', z: 4.6, c: '#2a2015', up: 1, al: 'c' })], bk: { st: '#efe6cc', ink: '#2a2015', hd: '#2a2015', hi: '#efe6cc', bx: '#f7f0dc' }, sure: 'b', note: 'the red background' });
  def('m101', [1916, 1917], { bg: WH, ph: P(10, 8, 80, 104, { f: 'bw' }), L: [T('NM', 8, 114, 84, 8, { f: 'pag', z: 6, c: '#111', al: 'c' }), T('pf', 8, 121, 84, 6, { f: 'pag', z: 4.6, c: '#111', al: 'c' }), T('ft', 8, 127, 84, 6, { f: 'pag', z: 4.6, c: '#111', al: 'c' })], bk: { st: '#f4f2ec', ink: '#111', hd: '#111', hi: '#fff', bx: '#fff' }, sure: 'b', note: 'black-and-white photographs, The Sporting News' });
  def('amcaramel', range(1909, 1922), { bg: '#ece2c6', ph: P(9, 7, 82, 108, { bg: 'field', f: 'tint' }), L: [T('NM', 8, 117, 84, 8, { f: 'pag', z: 6, c: '#2a2015', up: 1, al: 'c' }), T('ft', 8, 125, 84, 7, { f: 'pag', z: 4.6, c: '#2a2015', up: 1, al: 'c' })], bk: { st: '#efe6cc', ink: '#2a2015', hd: '#2a2015', hi: '#efe6cc', bx: '#f7f0dc' }, sure: 'c', note: 'American Caramel printed several sets; one look stands for them' });

  // ── Goudey (Upper Deck) ─────────────────────────────────────────────────────────────────────────────────────
  // 1933 (Ruth, Foxx, Gehrig, Ott): a painted portrait on a field of color to a thin cream edge, the name in black
  // capitals at the top left, BIG LEAGUE CHEWING GUM in white on a red band along the foot
  def('goudey', 1933, { bg: '#f3ecd6', tex: ['grain', 'fade'], ph: P(2.6, 2.4, 94.8, 133, { bg: 'field', f: 'paint' }),
    L: [T('NM', 5, 6, 60, 7, { f: HV, w: 500, z: 4.6, c: '#2a2a2a', up: 1 }),
      V(3.6, 124.6, 92.8, 11.4, '<svg viewBox="0 0 928 114" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="928" height="114" fill="#e2353f"/><text x="20" y="90" textLength="560" lengthAdjust="spacingAndGlyphs" style="font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:500;font-size:88px" fill="#fff">BIG LEAGUE</text><text x="760" y="50" text-anchor="middle" textLength="290" lengthAdjust="spacingAndGlyphs" style="font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:500;font-size:44px" fill="#fff">CHEWING</text><text x="760" y="98" text-anchor="middle" style="font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:500;font-size:44px" fill="#fff">GUM</text></svg>')],
    bk: bk('early', { st: '#efe6cc', hd: '#2a2a2a' }), sure: 'a', note: 'painted portraits on a field of color' });
  // 1934 (Gehrig, Greenberg): a painted close portrait on yellow with drawn ballplayers in black at the left, the name
  // in black capitals at the top right, a blue band across the foot with Lou Gehrig says... in white script (the small
  // portrait of Gehrig on the band is left out)
  def('goudey', 1934, { bg: '#f3ecd6', tex: ['grain', 'fade'], ph: P(2.6, 2.4, 94.8, 133, { bg: '#f1d63a', f: 'paint' }),
    L: [V(4, 20, 34, 80, '<svg viewBox="0 0 340 800" xmlns="http://www.w3.org/2000/svg"><g fill="#1c2420"><circle cx="70" cy="420" r="16"/><path d="M58 440 40 520 20 600 40 604 66 530 80 600 100 596 86 520 96 450Z"/><circle cx="210" cy="280" r="14"/><path d="M200 296 186 360 170 420 186 424 206 368 216 420 232 418 222 360 228 300Z"/></g><path d="M20 640 60 610 100 640 60 670Z" fill="none" stroke="#1c2420" stroke-width="4"/></svg>'),
      T('NM', 40, 4, 56, 7, { f: HV, w: 500, z: 4.6, c: '#222', al: 'r', up: 1 }),
      V(2.6, 112, 94.8, 23.4, '<svg viewBox="0 0 948 234" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 120 948 0V234H0Z" fill="#1f3a9a"/><text x="330" y="190" style="font-family:\'Wax Script\',cursive;font-size:92px" fill="#fff">Lou Gehrig</text><text x="760" y="205" style="font-family:\'Wax Script\',cursive;font-size:60px" fill="#fff">says...</text></svg>')],
    bk: bk('early', { st: '#efe6cc' }), sure: 'a' });
  def('goudey', [1935, 1936, 1937], { bg: WH, ph: P(8, 8, 84, 106, { f: 'bw' }), L: [T('NM', 8, 116, 84, 9, { f: 'blk', z: 6.4, c: '#111', up: 1, al: 'c' }), T('ft', 8, 125, 84, 7, { f: 'cond', z: 4.6, c: '#333', up: 1, al: 'c' })], bk: bk('early', { st: '#efe6cc' }), sure: 'c', note: 'black-and-white photographs' });
  def('goudey', 1938, { bg: '#e7dcbf', ph: P(14, 6, 72, 72, { s: 'circle', bg: 'field' }), L: [B(10, 80, 80, 36, { bg: 't1', rd: 6 }), T('NM', 6, 118, 88, 8, { f: 'blk', z: 6.4, c: '#1f1f1f', up: 1, al: 'c' }), T('ft', 6, 126, 88, 7, { f: 'cond', z: 4.6, c: '#333', up: 1, al: 'c' })], bk: bk('early', { st: '#efe6cc' }), sure: 'c', note: 'Heads-Up: a large head over a small drawn body; the body here is a plain shape' });
  def('goudey', [1939, 1940, 1941], { bg: 'field', ph: P(8, 8, 84, 106, { f: 'tint', b: '0 0 0 .6cqw #fff' }), L: [T('NM', 8, 117, 84, 9, { f: 'blk', z: 6.4, c: '#fff', up: 1, al: 'c' }), T('ft', 8, 126, 84, 7, { f: 'cond', z: 4.6, c: '#fff', up: 1, al: 'c' })], bk: bk('early', { st: '#efe6cc' }), sure: 'c' });

  // ── Upper Deck ──────────────────────────────────────────────────────────────────────────────────────────────
  // the type of the Upper Deck brands' fronts: Helvetica (the phone's own; Arial where there is none), Copperplate, Times
  var HV = "'Helvetica Neue',Helvetica,Arial,sans-serif", HVC = "'Helvetica Neue','Wax Cond','Arial Narrow',sans-serif",
    CP = "Copperplate,'Copperplate Gothic Bold','Wax Cinzel',Georgia,serif", TNR = "'Times New Roman',Times,Georgia,serif";
  // a printed speckle (1989 Upper Deck's turf and base path): two dot screens over a color
  function speck(base, dk, lt) { return 'radial-gradient(circle,' + dk + ' 28%,transparent 36%) 0 0/1.05cqw 1.05cqw,radial-gradient(circle,' + lt + ' 24%,transparent 32%) .45cqw .55cqw/1.3cqw 1.3cqw,' + base; }
  var UDBK = bk('white', { pn: 'fact' });
  // 1989 (Griffey #1, Sheffield, Randy Johnson): a light gray border, the photo boxed in a thin black line with a strip
  // down its right side, brown speckled base path and green speckled turf with a white chalk line; the position in a
  // gray tab at the photo's top right, the name in light condensed type at the lower right, the hologram-colored mark
  // at the lower left
  def('upperdeck', 1989, { bg: '#eeebe5', tex: 'grain', ph: P(4, 3.4, 78.8, 122.4, { f: 'saturate(1.06) contrast(1.05)' }),
    L: [B(82.6, 3.4, 13.9, 122.4, { bg: speck('#3f8a3c', 'rgba(20,50,15,.6)', 'rgba(190,235,150,.45)') }),
      B(82.6, 3.4, 5.4, 122.4, { bg: speck('#9b7046', 'rgba(45,22,6,.62)', 'rgba(245,205,150,.5)') }),
      V(88.2, 3.4, 3.6, 53, '<svg viewBox="0 0 36 530" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 0V520H30V0" fill="none" stroke="#fbfbf6" stroke-width="5"/></svg>'),
      B(4, 3.4, 92.5, 122.4, { sh: 'inset 0 0 0 .42cqw #262626' }),
      B(77, 5, 5.4, 5.4, { bg: '#5e5e5e', rd: .5, sh: 'inset 0 0 0 .3cqw #c8c8c8' }), T('PS', 77, 5, 5.4, 5.4, { f: HV, w: 700, z: 3.4, c: '#fff', al: 'c' }),
      T('nm', 24, 128.2, 73, 9, { f: HVC, w: 500, z: 7.2, c: '#1c1c1c', al: 'r' }), K(3, 128.4, 11.5, 9)],
    bk: Object.assign({}, UDBK, { note: 'the hologram on the back is not drawn' }), sure: 'a' });
  // 1990 (Sosa): white, the photo boxed in a thin dark line, a green and gold rule along its top from the position tab
  // at the left to the diamond mark at the right, the name in bold Helvetica under the photo at the left
  def('upperdeck', 1990, { bg: '#f7f6f2', tex: 'grain', ph: P(3.3, 8.4, 92.2, 122.4, { b: '0 0 0 .35cqw #2a2a2a', f: 'saturate(1.08) contrast(1.04)' }),
    L: [V(9.6, 3.7, 72, 3.8, '<svg viewBox="0 0 720 38" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="720" height="19" fill="#2c7a3a"/><rect y="19" width="720" height="19" fill="#e6d27c"/></svg>'),
      B(3.3, 3.2, 6.3, 5.6, { bg: '#6e6e6e', sh: 'inset 0 0 0 .35cqw #d0d0d0' }), T('PS', 3.3, 3.2, 6.3, 5.6, { f: HV, w: 700, z: 3.3, c: '#fff', al: 'c' }),
      K(79.5, 0.8, 16.5, 13.4), T('nm', 3.6, 131.3, 80, 8, { f: HV, w: 700, z: 6.6, c: '#262626' })],
    bk: UDBK, sure: 'a' });
  // 1991 (Chipper Jones, Bo Jackson, Bagwell): white, the photo with its top left corner rounded away round the mark, a
  // green bar down its left side that turns along the foot, a salmon band under the photo with the name, the position
  // in a gray disc and the team's mark on a white home plate at the lower right
  def('upperdeck', 1991, { bg: '#f8f7f3', tex: 'grain', ph: P(9.4, 4.6, 86.6, 123.8, { f: 'saturate(1.08) contrast(1.04)' }),
    L: [V(9.4, 4.6, 10, 10, '<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H100A100 100 0 0 0 0 100Z" fill="#f8f7f3"/></svg>'),
      B(4.4, 129.7, 76, 6.9, { bg: '#f1b48c' }), B(4.4, 19, 3.1, 114, { bg: speck('#2f8a3f', 'rgba(15,60,20,.55)', 'rgba(170,230,150,.4)') }),
      B(4.4, 129.7, 19.6, 3.2, { bg: speck('#2f8a3f', 'rgba(15,60,20,.55)', 'rgba(170,230,150,.4)') }),
      B(7.6, 120.4, 7.4, 7.4, { bg: '#dcdcdc', rd: 50, sh: '0 0 0 .5cqw #fff' }), T('PS', 7.6, 120.4, 7.4, 7.4, { f: HV, w: 700, z: 2.8, c: '#8a8a8a', al: 'c' }),
      T('nm', 24, 130, 48, 6.6, { f: HV, w: 700, z: 4.6, c: '#6b4a33', al: 'c' }),
      V(71.5, 111.5, 25, 26, '<svg viewBox="0 0 250 260" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M125 4 246 125V256H4V125Z" fill="#fff" stroke="#bdbdbd" stroke-width="5"/><path d="M125 22 228 125" stroke="#e6e6e6" stroke-width="4"/></svg>'),
      G(76.5, 120, 15, 14), K(1.6, 1.4, 17, 14)],
    bk: UDBK, sure: 'a' });
  // 1992 (Ripken): white, the photo lifted off the card by a gray shadow at its right and foot, the name in
  // Copperplate capitals at the top right, the mark at the top left with a baseball flying out of it
  def('upperdeck', 1992, { bg: '#f8f7f3', tex: 'grain', ph: P(4.4, 10.4, 90.4, 120.6, { b: '1.4cqw 1.6cqw 1.2cqw rgba(60,60,60,.45)', f: 'saturate(1.06) contrast(1.05)' }),
    L: [K(3.4, 1.6, 33, 10), T('NM', 38, 2.6, 57.4, 7.2, { f: CP, w: 700, z: 4.6, c: '#1b1b1b', al: 'r' })],
    bk: UDBK, sure: 'a' });
  // 1993 (Ozzie Smith): a white border, UPPER DECK spaced across the top of the photo, the name in gold script over a
  // band in the team's color fading out at the right, the team and position spaced in white capitals on a tan band
  def('upperdeck', 1993, { bg: '#fbfbf9', ph: P(4, 4, 92.6, 131.4, { f: 'saturate(1.12) contrast(1.06)' }),
    L: [K(7, 5.4, 87, 7), B(4, 121.6, 92.6, 6.4, { bg: 'linear-gradient(90deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.5)),t1' }),
      B(4, 128, 92.6, 7.4, { bg: 'linear-gradient(180deg,#ead6b8,#d0b08a)' }),
      T('nm', 18, 116, 64, 12, { f: 'var(--scr)', z: 10, c: '#e8b552', al: 'c', sh: 3 }),
      V(4, 128.4, 92.6, 6.8, '<svg viewBox="0 0 926 68" xmlns="http://www.w3.org/2000/svg"><text data-fit="910" x="463" y="50" text-anchor="middle" style="font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:700;font-size:40px;letter-spacing:14px" fill="#fff" stroke="#3a2614" stroke-width="5" paint-order="stroke">{TM} • {PS}</text></svg>')],
    bk: UDBK, sure: 'a' });
  // 1994 (Frank Thomas, Alex Rodriguez): the photo to the edges, a strip down the left with a second photo in black and
  // white, the name up it in copper foil (the first name in script), the team spaced up the right edge in copper, the
  // copper mark at the foot of the strip
  def('upperdeck', 1994, { bg: '#1b1b1b', ph: P(17.6, 0, 82.4, 140, { f: 'saturate(1.05) contrast(1.06)' }),
    L: [B(0, 0, 17.6, 140, { bg: 'repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 .4cqw,transparent .4cqw 1.2cqw),linear-gradient(180deg,#2a2622,#141210)' }),
      I(0, 50, 17.6, 90, { f: 'grayscale(1) sepia(.25) contrast(1.15) brightness(.92)', pos: '50% 25%', zm: 1.2 }), B(17.2, 0, .6, 140, { bg: '#b07848' }),
      V(0, 3, 17.6, 48, '<svg viewBox="0 0 176 480" xmlns="http://www.w3.org/2000/svg"><text data-fit="460" transform="translate(78 470) rotate(-90)" style="font-family:\'Wax Script\',cursive;font-size:56px" fill="#d39a68">{fn}</text><text data-fit="460" transform="translate(140 470) rotate(-90)" style="font-family:Copperplate,\'Copperplate Gothic Bold\',\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:58px" fill="#c98a58" stroke="#3a2210" stroke-width="1" paint-order="stroke">{LN}</text></svg>'),
      T('TM', 61, 66, 72, 5, { f: CP, w: 700, z: 3.6, c: '#c98a58', ls: '.9em', al: 'c', rot: -90 }), K(1.8, 120, 14, 14)],
    bk: UDBK, sure: 'a' });
  // 1995 (Chipper Jones, Nomo): the photo to the edges, the copper mark at the top left, the name in copper capitals
  // over a fine copper rule with a diamond, the team and position in white italic under it
  var UD95 = { bg: '#1b1b1b', ph: P(0, 0, 100, 140, { f: 'saturate(1.08) contrast(1.05)' }),
    L: [K(3, 5.4, 15.6, 14.6), B(0, 104, 100, 36, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55))' }),
      T('NM', 8, 120.6, 84, 8, { f: CP, w: 700, z: 6, c: '#d79a62', al: 'c', sh: 1 }),
      V(22, 128.6, 56, 2.6, '<svg viewBox="0 0 560 26" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 13H245M315 13H560" stroke="#d79a62" stroke-width="3"/><path d="M280 2 296 13 280 24 264 13Z" fill="#d79a62"/></svg>'),
      V(6, 131, 88, 7, '<svg viewBox="0 0 880 70" xmlns="http://www.w3.org/2000/svg"><text data-fit="870" x="440" y="50" text-anchor="middle" style="font-family:\'Times New Roman\',Times,Georgia,serif;font-style:italic;font-weight:700;font-size:44px" fill="#fff">{ft}<tspan style="font-size:34px;font-style:normal"> – {PS}</tspan></text></svg>')],
    bk: UDBK, sure: 'a' };
  def('upperdeck', 1995, UD95);
  // 1996 to 2000: the photo to the edges with the name in copper foil, as 1995 (not checked against a card of each year)
  def('upperdeck', range(1996, 2000), Object.assign({}, UD95, { sure: 'c' }));
  // 2001 (Pujols): the photo to the edges, the copper mark at the top left, the name in bronze condensed capitals at
  // the foot, the team's mark struck in copper on a plate at the lower right, the team's color glowing along the foot
  var UD01 = { bg: '#1b1b1b', ph: P(0, 0, 100, 140, { f: 'saturate(.92) contrast(1.04) sepia(.08)' }),
    L: [K(5.6, 3.6, 16, 11), B(0, 118, 100, 22, { bg: 'linear-gradient(90deg,rgba(0,0,0,0) 25%,t1 70%,rgba(0,0,0,0))', o: .75 }),
      B(0, 110, 76, 17, { bg: 'linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,.12) 50%,rgba(255,255,255,0))' }),
      T('NM', 20, 112, 54, 13, { f: "'Wax Block',var(--blk)", z: 8.6, c: '#5b3a1f', al: 'r', sh: 2 }),
      B(74.8, 104.8, 22.4, 30.4, { bg: 'linear-gradient(135deg,#6b3e1c,#c98c5e 45%,#7a4824 70%,#b77a4c)', sh: 'inset 0 0 0 .45cqw #3a2210, .4cqw .4cqw 1cqw rgba(0,0,0,.5)' }),
      G(77.4, 108, 17.2, 17), T('yr', 76, 126, 20, 6, { f: CP, w: 700, z: 3, c: '#3a2210', al: 'c' })],
    bk: UDBK, sure: 'a' };
  def('upperdeck', 2001, UD01);
  // 2002 to 2010: as 2001 (not checked against a card of each year)
  def('upperdeck', range(2002, 2010), Object.assign({}, UD01, { sure: 'c' }));

  // ── Fleer ───────────────────────────────────────────────────────────────────────────────────────────────────
  def('fleer', 1963, { bg: WH, ph: P(6, 6, 88, 110, {}), L: [B(6, 118, 88, 17, { bg: 't1' }), T('NM', 8, 119, 84, 9, { f: 'blk', z: 6.6, c: 'i1', up: 1, al: 'c' }), T('ft', 8, 127.5, 84, 6, { f: 'cond', z: 4.6, c: 'i1', up: 1, al: 'c' })], bk: bk('gray', {}), sure: 'c' });
  var FLEER = {
    1981: { bg: WH, fr: 't1', pl: '#fff', pi: 't1' }, 1982: { bg: WH, fr: 't1', pl: 't1', pi: 'i1' }, 1983: { bg: '#bfb7a3', fr: '#fff', pl: '#fff', pi: 't1', lg: 1 },
    1984: { bg: WH, fr: 't1', pl: 't1', pi: 'i1', lg: 1 }, 1985: { bg: '#d9d4c7', fr: 't1', pl: 't1', pi: 'i1', lg: 1 }, 1986: { bg: '#1c2f73', fr: '#fff', pl: '#1c2f73', pi: '#fff', lg: 1 },
    1987: { bg: 'linear-gradient(180deg,#9fc4ef,#1c4fa0)', fr: '#fff', pl: '#1c4fa0', pi: '#fff', lg: 1 }, 1988: { bg: 'stripes', fr: '#fff', pl: '#fff', pi: '#c8102e', lg: 1 },
    1989: { bg: 'pins', fr: '#fff', pl: '#fff', pi: '#222', lg: 1 }, 1990: { bg: WH, fr: 't1', pl: 't1', pi: 'i1' }, 1991: { bg: '#f6d313', fr: '#111', pl: '#f6d313', pi: '#111', lg: 1 },
    1992: { bg: '#2f7d47', fr: '#e7d58e', pl: '#2f7d47', pi: '#fff', lg: 1 }, 1993: { bg: '#a8aab0', fr: '#fff', pl: '#a8aab0', pi: '#111' }, 1994: { bg: WH, fr: 't1', pl: 't1', pi: 'i1' }
  };
  Object.keys(FLEER).forEach(function (y) {
    var f = FLEER[y], L = [B(6, 117, 88, 18, { bg: f.pl }), T('NM', 8, 118, f.lg ? 64 : 84, 9, { f: 'blk', z: 6.6, c: f.pi, up: 1 }), T('pf', 8, 127, f.lg ? 64 : 60, 7, { f: 'cond', z: 4.8, c: f.pi, up: 1 })];
    if (f.lg) L.push(G(76, 117, 17, 18)); else L.push(K(66, 127, 26, 7, { c: f.pi }));
    def('fleer', +y, { bg: f.bg, ph: P(6, 6, 88, 109, { b: '0 0 0 .8cqw ' + f.fr }), L: L, bk: bk('gray', { st: +y >= 1990 ? '#efe9dc' : '#cdc4ac', hd: '#c8102e' }), sure: +y >= 1993 ? 'c' : 'b' });
  });
  def('fleer', range(1995, 2007), { bg: '#fff', ph: P(3, 3, 94, 134, { s: 'rd' }), L: [B(3, 112, 94, 25, { bg: 'linear-gradient(0deg,rgba(0,0,0,.82),transparent)' }), T('NM', 7, 118, 70, 10, { f: 'cond8', z: 8, c: '#fff', up: 1 }), T('tm', 7, 128, 70, 7, { f: 'cond', z: 4.8, c: 't2', up: 1 }), K(74, 128, 21, 7, { c: '#fff' })], bk: bk('white', {}), sure: 'c' });

  // Fleer's years drawn from a real card of the year (they take the places of the table's above)
  var FLBK = bk('gray', { st: '#cdc4ac', hd: '#c8102e' }), FLBK2 = bk('gray', { st: '#efe9dc', hd: '#c8102e' });
  // 1963 (Mays, Koufax, Clemente): white, the photo across the top, a yellow diamond with a drawn batter at the lower
  // left, the name in black capitals and the team and position under it at the lower right
  var BATTER = '<g fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round"><circle cx="44" cy="30" r="5" fill="#111"/><path d="M44 36 50 58 42 76M50 58 60 74M45 42 58 46M58 46 78 30M30 78H70"/></g>';
  def('fleer', 1963, { bg: '#fbfaf5', ph: P(3.4, 2.4, 93.4, 108.6, { f: 'saturate(.9) contrast(1.05) sepia(.08)' }),
    L: [V(2.2, 84, 48, 54, '<svg viewBox="0 0 100 112" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M50 2 98 56 50 110 2 56Z" fill="#f2df52"/>' + BATTER + '</svg>'),
      T('NM', 46, 114, 51, 9, { f: "'Wax Block',var(--blk)", z: 6.2, c: '#151515', al: 'r', up: 1 }),
      V(40, 123, 57, 7, '<svg viewBox="0 0 570 70" xmlns="http://www.w3.org/2000/svg"><text data-fit="560" x="568" y="50" text-anchor="end" style="font-family:\'Wax Cond\',\'Arial Narrow\',sans-serif;font-weight:600;font-size:46px" fill="#151515">{ft}—{pf}</text></svg>')],
    bk: FLBK, sure: 'a' });
  // 1982 (Ripken): cream, the photo inside a thick rounded frame in the team's color, the name on a plate of the same
  // color at the foot with the team and position under it
  def('fleer', 1982, { bg: '#f8f4e6', ph: P(6.2, 6.4, 87.6, 124, { f: 'saturate(1.1) contrast(.98) brightness(1.03)' }),
    L: [B(3, 3.4, 94, 132.8, { rd: 3.4, sh: 'inset 0 0 0 3cqw t1, inset 0 0 0 3.4cqw #f8f4e6' }),
      B(17.4, 119.4, 65.2, 14.6, { bg: 't1', rd: 6, sh: '0 0 0 .7cqw #f8f4e6, 0 0 0 1.2cqw t1' }),
      T('nm', 19, 120.4, 62, 7.6, { f: HV, w: 700, z: 5.6, c: 'i1', al: 'c' }),
      V(19, 127.6, 62, 4.6, '<svg viewBox="0 0 620 46" xmlns="http://www.w3.org/2000/svg"><text data-fit="610" x="310" y="36" text-anchor="middle" style="font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:700;font-size:34px" fill="{i1}" fill-opacity=".8">{TM} • {PF}</text></svg>')],
    bk: FLBK, sure: 'a' });
  // 1983 (Gwynn, Sandberg, Boggs): a tan border, FLEER in red at the top left, the photo with rounded corners in a
  // brown line, the team's mark in a white disc at the lower left, the name in bold Helvetica and the position under it
  // at the lower right
  def('fleer', 1983, { bg: '#cbc1ae', tex: 'grain', ph: P(4.4, 8.6, 90.2, 114.4, { s: 'rd', b: '0 0 0 .55cqw #4f3d2b', f: 'saturate(1.04) contrast(1.02) sepia(.08)' }),
    L: [K(9.6, 2.6, 17.6, 5.2), B(3, 107.6, 26, 26, { bg: '#f6f2e6', rd: 50, sh: '0 0 0 .4cqw #8a7a62' }), G(5.6, 110.2, 20.8, 20.8),
      T('nm', 32, 122.6, 62.6, 8.4, { f: HV, w: 700, z: 6.4, c: '#2a2522', al: 'r' }), T('PF', 40, 130.4, 54.6, 5.4, { f: HV, w: 500, z: 3.8, c: '#2a2522', al: 'r' })],
    bk: FLBK, sure: 'a' });
  // 1986: a navy border, FLEER in white italic at the top right, the photo in a frame of the team's color, the team's
  // mark at the lower left and the name and position in a band of the team's color (from a two-player Prospects card
  // of the set: the border, the frame and FLEER; the plain card's band is not seen there)
  def('fleer', 1986, { bg: '#1b2a63', ph: P(6.4, 8, 87.2, 108, { b: '0 0 0 .9cqw t1, 0 0 0 1.4cqw #fff', f: 'saturate(1.08)' }),
    L: [K(74, 2.4, 20, 4.6), B(6.4, 118.6, 87.2, 16.4, { bg: 't1', rd: 2.4, sh: '0 0 0 .6cqw #fff' }), G(8, 119.6, 16, 14.4),
      T('NM', 26, 119.8, 66, 8.4, { f: HV, w: 700, it: 1, z: 6, c: 'i1' }), T('PF', 26, 127.6, 66, 6, { f: HV, w: 700, it: 1, z: 3.6, c: 'i1' })],
    bk: FLBK, sure: 'b' });
  // 1987 (Larkin, Bonds): a bright blue border, the name in white at the top left with the position under it, the photo
  // in a thin white line, the team's mark in a white disc at its lower right, FLEER on a red bar along its foot
  def('fleer', 1987, { bg: 'linear-gradient(180deg,#3aa6e2,#1f8bd0 60%,#1a7fc4)', ph: P(6, 15, 85.8, 117, { b: '0 0 0 .5cqw #fff', f: 'saturate(1.1) contrast(1.04)' }),
    L: [T('nm', 4.4, 2.6, 80, 7.6, { f: HV, w: 700, z: 6.2, c: '#fff' }), T('PF', 4.4, 9.6, 60, 4.4, { f: HV, w: 500, z: 3.6, c: '#e8f3fb' }),
      B(6, 127.6, 85.8, 4.4, { bg: '#d9322b' }), K(7.4, 127.9, 12, 3.8), B(67, 112.4, 21.6, 16.8, { bg: '#fff', rd: 50, sh: '0 0 0 .4cqw #c8c8c8' }), G(69.6, 113.4, 16.4, 14.8)],
    bk: FLBK, sure: 'a' });
  // 1989 (Griffey, Randy Johnson, Sheffield): a gray pinstriped border, the name in black capitals at the top left with
  // the position under it and the team's mark at the top right; the photo is cut on a slant at the top and foot by a
  // stripe in a team color with a white band beside it, FLEER in black italic in the white band at the lower right
  def('fleer', 1989, { bg: '#b9b8b4', ph: P(4.4, 18, 91.8, 116, { f: 'saturate(1.08) contrast(1.04)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="fp89" patternUnits="userSpaceOnUse" width="10" height="140"><rect width="10" height="140" fill="#b7b6b2"/><rect x="4.4" width="1.15" height="140" fill="#f3f3f0"/></pattern></defs>' +
        '<path fill-rule="evenodd" fill="url(#fp89)" d="M0 0H100V140H0ZM4.4 30.4 96.2 20.7V131.7L4.4 134Z"/><path d="M4.4 30.4 96.2 20.7V22.3L4.4 32Z" fill="{t2}"/><path d="M4.4 32 96.2 22.3V24.3L4.4 34Z" fill="#fbfbf8"/>' +
        '<path d="M4.4 131.6 96.2 119V120.4L4.4 132.4Z" fill="#fbfbf8"/><path d="M4.4 132.4 96.2 120.4V122.2L4.4 134Z" fill="{t2}"/><path d="M4.4 134 96.2 122.2V131.7Z" fill="#fbfbf8"/></svg>'),
      T('NM', 6.6, 3.4, 64, 7.4, { f: HV, w: 800, z: 5.8, c: '#151515' }), T('PF', 6.6, 10.4, 50, 4, { f: HV, w: 600, z: 2.9, c: '#151515' }),
      B(73, 3.2, 20, 20, { bg: '#fff', rd: 50, sh: '0 0 0 .3cqw #9a9a9a' }), G(74.6, 4.8, 16.8, 16.8), K(78.6, 126.4, 15.6, 4.6)],
    bk: FLBK2, sure: 'a' });
  // 1990 (Sosa): white, FLEER '90 at the top left, the team's mark in a white box at the top right, the photo in a frame
  // of the team's color, the name on a ribbon of that color at the foot with the position on its tail at the right
  def('fleer', 1990, { bg: '#fbfaf6', ph: P(8.4, 15, 84.4, 105.4, { f: 'saturate(1.08) contrast(1.03)' }),
    L: [V(4.6, 11.4, 91.2, 127, '<svg viewBox="0 0 912 1270" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" fill="{t1}" d="M8 8H700V0H904V1150L890 1215Q620 1210 590 1250L560 1250Q560 1180 520 1160Q300 1180 30 1230L10 1215ZM38 36V1088H882V36Z"/><path d="M532 1110Q580 1140 568 1240" fill="none" stroke="#fbfaf6" stroke-width="22"/></svg>'),
      K(4.6, 2, 22, 5.6), B(73, 1.6, 22, 18.6, { bg: '#fff', sh: '0 0 0 .4cqw #d8d8d8' }), G(74.6, 2.6, 18.8, 16.6),
      T('nm', 9, 120.8, 47, 10, { f: "'Wax Block',var(--blk)", z: 6.6, c: '#fff', rot: -4 }), T('PF', 62, 124.6, 30, 7, { f: "'Wax Block',var(--blk)", z: 4.4, c: '#fff', al: 'c', up: 1, rot: -2 })],
    bk: FLBK2, sure: 'a' });
  // 1997 (Ortiz): the photo to the edges on a matte card, FLEER '97 in gold at the top right, the first name small and
  // the last name large in gold outlined capitals at the lower right, the team and position in a gold script
  var FL97 = { bg: '#2a2a2a', tex: 'fade', ph: P(0, 0, 100, 140, { f: 'saturate(.95) contrast(1.02)' }),
    L: [K(72, 3, 24, 5.6), B(0, 104, 100, 36, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.35))' }),
      T('FN', 40, 104.6, 40, 6.6, { f: "'Wax Block',var(--blk)", z: 5, c: '#c9a548', al: 'r', sh: 1 }),
      T('LN', 26, 110, 70, 15, { f: "'Wax Block',var(--blk)", it: 1, z: 13, c: '#d8b45a', al: 'r', sh: 3 }),
      V(3, 125, 94, 10, '<svg viewBox="0 0 940 100" xmlns="http://www.w3.org/2000/svg"><text data-fit="920" x="10" y="72" style="font-family:\'Wax Script\',cursive;font-size:62px" fill="#d8b45a" stroke="#2a1e08" stroke-width="1.5" paint-order="stroke">{ft} • {pf}</text></svg>')],
    bk: FLBK2, sure: 'a' };
  def('fleer', 1997, FL97);
  def('fleer', [1995, 1996].concat(range(1998, 2007)), Object.assign({}, FL97, { sure: 'c' }));

  // ── O-Pee-Chee: Topps' design with the Canadian maker's name, a French and English back ─────────────────────
  // (built below from Topps' table for 1965 to 1994; 1965 to 1969 OPC fronts carried Topps' look closely)

  // ── Upper Deck's other brands ───────────────────────────────────────────────────────────────────────────────
  def('ultra', range(1991, 2007), { bg: '#fff', ph: P(2.5, 2.5, 95, 135, { s: 'rd' }), L: [B(2.5, 108, 95, 29, { bg: 'linear-gradient(0deg,rgba(0,0,0,.85),transparent)' }), B(7, 124, 30, 1, { bg: 'linear-gradient(90deg,#8a6b1f,#f3dc8a,#8a6b1f)' }), T('NM', 7, 114, 86, 10, { f: 'cond8', z: 8.4, c: '#fff', up: 1 }), T('tm', 7, 126, 60, 7, { f: 'cond', z: 4.8, c: '#f3dc8a', up: 1 }), K(70, 126, 25, 7, { c: '#f3dc8a' })], bk: bk('white', {}), sure: 'c', note: 'full-bleed glossy fronts' });
  def('flair', range(1993, 1998), { bg: 'linear-gradient(160deg,#3a2f12,#c9a33a 50%,#3a2f12)', ph: P(5, 5, 90, 130, { s: 'rd', b: '0 0 0 .6cqw #f3dc8a' }), L: [B(5, 110, 90, 25, { bg: 'linear-gradient(0deg,rgba(20,14,4,.88),transparent)' }), T('NM', 8, 117, 84, 10, { f: 'cinz', z: 7.4, c: '#f3dc8a', up: 1, al: 'c' }), T('tm', 8, 127, 84, 6, { f: 'cond', z: 4.6, c: '#fff', up: 1, al: 'c' })], bk: bk('white', { st: '#f3eee0' }), sure: 'c', note: 'thick glossy stock' });
  def('sp', range(1993, 2010), { bg: '#fff', ph: P(3, 3, 94, 134, { s: 'rd' }), L: [B(3, 3, 94, 134, { bg: 'linear-gradient(118deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.25) 48%,rgba(255,255,255,0) 60%)' }), B(3, 112, 94, 25, { bg: 'linear-gradient(0deg,t1,transparent)' }), T('NM', 7, 118, 70, 10, { f: 'cond8', z: 8, c: '#fff', up: 1 }), T('tm', 7, 128, 60, 7, { f: 'cond', z: 4.8, c: '#fff', up: 1 }), K(78, 120, 16, 12, { c: '#c9a33a', f: 'blk' })], bk: bk('white', {}), sure: 'c', note: 'the foil front' });
  def('cc', range(1994, 1998), { bg: WH, ph: P(6, 6, 88, 112, {}), L: [B(6, 118, 88, 17, { bg: 't1' }), T('NM', 8, 119, 84, 9, { f: 'cond8', z: 7, c: 'i1', up: 1 }), T('tm', 8, 127.5, 54, 7, { f: 'cond', z: 4.8, c: 'i1', up: 1 }), K(60, 127.5, 32, 7, { c: 'i1' })], bk: bk('white', {}), sure: 'c', note: "Collector's Choice" });
  def('skybox', range(1997, 2001), { bg: '#0f1d3a', ph: P(5, 5, 90, 118, { s: 'rd', b: '0 0 0 .6cqw #8fbce6' }), L: [T('NM', 6, 124, 70, 9, { f: 'cond8', z: 7, c: '#fff', up: 1 }), K(74, 125, 22, 7, { c: '#8fbce6' }), T('tm', 6, 132, 70, 6, { f: 'cond', z: 4.4, c: '#8fbce6', up: 1 })], bk: bk('white', {}), sure: 'c' });

  // The years drawn from a real card of the year (they take the places of the looks above)
  // Ultra 1991 (Bagwell): the photo to the edges, FLEER ULTRA at the top left, a gray marbled band along the foot with
  // the name in white serif capitals and the team over the position in white at its right
  var UL91 = { bg: '#8d8984', ph: P(0, 0, 100, 124, { f: 'saturate(.96) contrast(1.04) sepia(.06)' }),
    L: [K(3, 2.6, 22, 9), B(0, 124, 100, 16, { bg: 'radial-gradient(ellipse at 30% 40%,rgba(255,255,255,.18),transparent 60%),linear-gradient(180deg,#9b9790,#7e7a74)', sh: 'inset 0 .4cqw 0 rgba(255,255,255,.35)' }),
      T('NM', 4, 126.4, 52, 9, { f: TNR, w: 700, z: 5.6, c: '#fff', al: 'r' }), T('TM', 59, 126, 38, 5, { f: HV, w: 700, z: 3.6, c: '#fff' }), T('PF', 59, 130.6, 38, 5, { f: HV, w: 700, z: 3.6, c: '#fff', up: 1 })],
    bk: bk('white', {}), sure: 'a' };
  def('ultra', 1991, UL91);
  def('ultra', range(1992, 1995), Object.assign({}, UL91, { sure: 'c' }));
  // Ultra 1997 (Ortiz): the photo to the edges, '97 FLEER ULTRA in silver at the top right, the name in a large white
  // script outlined in the team's color across the foot, a white swoosh under it with the team and position
  var UL97 = { bg: '#333', tex: 'gloss', ph: P(0, 0, 100, 140, { f: 'saturate(1.1) contrast(1.06)' }),
    L: [K(74, 2.4, 22, 9.4),
      V(2, 96, 98, 44, '<svg viewBox="0 0 980 440" xmlns="http://www.w3.org/2000/svg"><path d="M10 420Q300 330 950 300L960 330Q520 350 60 430Z" fill="#fbfbfb" stroke="{t1}" stroke-width="6"/>' +
        '<text data-fit="760" transform="translate(150 405) rotate(-8)" style="font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-weight:700;font-size:40px" fill="#151515">{FT} • {PS}</text>' +
        '<text data-fit="820" transform="translate(120 270) rotate(-10)" style="font-family:\'Wax Script\',cursive;font-size:150px" fill="#fff" stroke="{t1}" stroke-width="14" paint-order="stroke">{nm}</text></svg>')],
    bk: bk('white', {}), sure: 'a' };
  def('ultra', 1997, UL97);
  def('ultra', [1996].concat(range(1998, 2007)), Object.assign({}, UL97, { sure: 'c' }));
  // Flair 1994 (A-Rod): two photos on one face, the large close one faded behind the action; '94 Flair in gold script at
  // the top right, the name in a gold script with its initial on a crowned shield in the middle, the team spaced in
  // thin capitals between two rules under it
  var FL94 = { bg: '#3a2f2a', tex: 'gloss', ph: P(0, 0, 100, 140, { f: 'saturate(1.05) contrast(1.04)' }),
    L: [I(0, 0, 70, 96, { o: .42, f: 'saturate(.8) blur(.2px)', pos: '50% 20%', zm: 1.4 }), K(64, 2, 32, 12),
      B(0, 106, 100, 34, { bg: 'linear-gradient(180deg,rgba(255,240,220,0),rgba(255,240,220,.35) 60%,rgba(255,240,220,.15))' }),
      V(39, 98, 22, 32, '<svg viewBox="0 0 220 320" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fl94" x2="1" y2="1"><stop offset="0" stop-color="#f3e2a4"/><stop offset=".5" stop-color="#9c7a34"/><stop offset="1" stop-color="#e6cc84"/></linearGradient></defs><path d="M20 40 60 0 80 34 110 0 140 34 160 0 200 40V230L110 318 20 230Z" fill="url(#fl94)" stroke="#4a3a1a" stroke-width="5"/><clipPath id="fl94c"><rect x="44" y="40" width="132" height="230"/></clipPath><text x="48" y="230" clip-path="url(#fl94c)" style="font-family:\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:180px" fill="#4a3a1a">{LN}</text></svg>'),
      T('nm', 3, 117.6, 94, 10, { f: 'var(--scr)', z: 8.4, c: '#c9a560', al: 'c', sh: 1 }),
      V(3, 129, 94, 6, '<svg viewBox="0 0 940 60" xmlns="http://www.w3.org/2000/svg"><path d="M0 8H940M0 52H940" stroke="#c9a560" stroke-width="2"/><text data-fit="930" x="470" y="42" text-anchor="middle" style="font-family:\'Times New Roman\',Times,serif;font-size:34px;letter-spacing:16px" fill="#e8dcc0">{FT}</text></svg>')],
    bk: bk('white', { st: '#f3eee0' }), sure: 'a' };
  def('flair', 1994, FL94);
  def('flair', [1993].concat(range(1995, 1998)), Object.assign({}, FL94, { sure: 'c' }));
  // SP 1993 (Jeter): the photo on a dark silver foil face, the city and the team stacked up the left edge in blue and
  // red, the name in small gold foil capitals at the foot, the gold mark at the lower right
  def('sp', 1993, { bg: 'linear-gradient(135deg,#55585e,#8a8e95 40%,#4a4d52 70%,#7d8187)', ph: P(0, 0, 100, 140, { f: 'saturate(.9) contrast(1.05) brightness(.95)' }),
    L: [B(0, 0, 100, 140, { bg: 'linear-gradient(118deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.18) 48%,rgba(255,255,255,0) 60%)' }),
      V(0, 82, 10, 58, '<svg viewBox="0 0 100 580" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="240" fill="#c8202e"/><rect y="240" width="100" height="340" fill="#1d2f78"/>' +
        '<text data-fit="210" transform="translate(66 225) rotate(-90)" style="font-family:\'Times New Roman\',Times,serif;font-weight:700;font-size:44px" fill="#fff">{tm}</text>' +
        '<text data-fit="310" transform="translate(66 565) rotate(-90)" style="font-family:\'Times New Roman\',Times,serif;font-weight:700;font-size:44px" fill="#fff">{ct}</text></svg>'),
      V(14, 4, 72, 16, '<svg viewBox="0 0 720 160" xmlns="http://www.w3.org/2000/svg"><path id="sp93a" d="M40 150Q360 -40 680 150" fill="none" stroke="#b9a256" stroke-width="5"/><text style="font-family:Copperplate,\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:34px;letter-spacing:18px" fill="#b9a256"><textPath href="#sp93a" startOffset="50%" text-anchor="middle" dy="-12">UPPER DECK</textPath></text></svg>'),
      T('NM', 13, 128.6, 50, 5.4, { f: CP, w: 700, z: 3.6, c: '#c8b06a' }), K(84, 124, 12, 12)],
    bk: bk('white', {}), sure: 'a' });
  // SP 1994 (A-Rod): the photo to the edges, the copper SP mark at the top right, the name in a gold script up the left
  // edge, a dark bar at the foot with the team in gold capitals
  def('sp', 1994, { bg: '#2a1d14', ph: P(0, 0, 100, 140, { f: 'saturate(1.04) contrast(1.06)' }),
    L: [K(86, 2.4, 11, 11), T('nm', -30, 62, 76, 12, { f: 'var(--scr)', z: 8, c: '#d7b05e', sh: 1, rot: -90 }),
      B(4, 125, 92, 6, { bg: 'linear-gradient(90deg,#3a2414,#6b4426 50%,#3a2414)', sh: 'inset 0 0 0 .3cqw #c49a4c' }),
      T('FT', 6, 125, 88, 6, { f: CP, w: 700, z: 3.2, c: '#d7b05e', al: 'c', ls: '.2em' })],
    bk: bk('white', {}), sure: 'a' });
  // SP 1995 (Thomas): a red foil band down the left with a gold edge that comes to a point at its middle, Upper Deck up
  // it in gold script and the SP mark on the point, the name in white script at the lower right with the team under it
  var SP95 = { bg: '#1a1a1a', ph: P(14, 0, 86, 140, { f: 'saturate(1.06) contrast(1.05)' }),
    L: [V(0, 0, 24, 140, '<svg viewBox="0 0 240 1400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="sp95" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#a8141c"/><circle cx="4" cy="4" r="2.4" fill="#d43a3a"/><circle cx="10" cy="9" r="1.6" fill="#6e0a10"/></pattern></defs><path d="M0 0H140L200 700 140 1400H0Z" fill="url(#sp95)" stroke="#c9a85a" stroke-width="12"/></svg>'),
      T('mk', -30, 30, 76, 8, { f: 'var(--scr)', z: 5.4, c: '#d7b866', rot: -90, al: 'c', lit: 'Upper Deck' }), K(4, 62, 14, 14),
      T('nm', 40, 124, 56, 8, { f: 'var(--scr)', z: 6.6, c: '#fff', al: 'r', sh: 1 }), T('ft', 40, 131.6, 56, 4.4, { f: HV, w: 700, z: 2.6, c: '#fff', al: 'r' })],
    bk: bk('white', {}), sure: 'a' };
  def('sp', 1995, SP95);
  def('sp', range(1996, 2010), Object.assign({}, SP95, { sure: 'c' }));

  // O-Pee-Chee: Topps' fronts of the same year with OPC's name in Topps' corner, a French and English back
  // (built when a card is drawn, from Topps' design of that year as it then stands, so a redrawn Topps year carries over;
  // opcK is where OPC's name stands: a design may set its own)
  range(1965, 1994).forEach(function (y) { if (D['topps:' + y]) def('opc', y, { opcOf: y }); });
  function opcFrom(y) {
    var t = D['topps:' + y]; if (!t) return null;
    var s = Array.isArray(t) ? t[0] : t, k = s.opcK || K(70, 0.6, 28, 4.4, { c: '#111', bg: 'rgba(255,255,255,.85)', z: 3.6 });
    return Object.assign({}, s, { L: s.L.filter(function (l) { return l[0] !== 'mk'; }).concat([k]), bk: Object.assign({}, s.bk, { fr: 1 }), sure: s.sure === 'a' ? 'b' : 'c', note: "Topps' design with O-Pee-Chee's name" });
  }

  // ── The makers ──────────────────────────────────────────────────────────────────────────────────────────────
  // name: what a player reads; mk: the lettering of the maker's name on a card; by: whose permission covers it (a list
  // when two owners' permissions cover different years);
  // scan: words on a card that say who made it (WaxScan's copyright line)
  var MAKERS = {
    topps: { name: 'Topps', mk: 'Topps', f: 'lil', by: 'topps', scan: /\btopps\b/i },
    bowman: { name: 'Bowman', mk: 'Bowman', f: 'scr', by: 'topps', scan: /\bbowman\b/i },
    playball: { name: 'Play Ball', mk: 'Play Ball', f: 'cinz', by: 'topps', scan: /play\s*ball|gum,?\s*inc/i },
    upperdeck: { name: 'Upper Deck', mk: 'Upper Deck', f: 'cond8', by: 'ud', scan: /upper\s*deck/i },
    fleer: { name: 'Fleer', mk: 'Fleer', f: 'blk', by: 'ud', scan: /\bfleer\b/i },
    ultra: { name: 'Ultra', mk: 'Ultra', f: 'cond8', by: 'ud', scan: /\bultra\b/i },
    flair: { name: 'Flair', mk: 'Flair', f: 'cinz', by: 'ud', scan: /\bflair\b/i },
    sp: { name: 'SP', mk: 'SP', f: 'blk', by: 'ud', scan: /\bSP\b/ },
    cc: { name: "Collector's Choice", mk: "Collector's Choice", f: 'cond8', by: 'ud', scan: /collector'?s\s*choice/i },
    skybox: { name: 'SkyBox', mk: 'SkyBox', f: 'russo', by: 'ud', scan: /sky\s*box/i },
    opc: { name: 'O-Pee-Chee', mk: 'O-Pee-Chee', f: 'lil', by: 'ud', scan: /o-?pee-?chee/i },
    goudey: { name: 'Goudey', mk: 'Goudey', f: 'blk', by: 'ud', scan: /goudey/i },
    diamondstars: { name: 'Diamond Stars', mk: 'Diamond Stars', f: 'pag', by: 'ud', scan: /diamond\s*stars|national\s*chicle/i },
    // Panini America's brands (designs/panini.js); Diamond Kings is checked before Donruss when a card is scanned
    dk: { name: 'Diamond Kings', mk: 'Diamond Kings', f: 'pag', by: 'panini', scan: /diamond\s*kings?/i },
    donruss: { name: 'Donruss', mk: 'Donruss', f: 'blk', by: 'panini', scan: /donruss/i },
    score: { name: 'Score', mk: 'Score', f: 'cond8', by: 'panini', scan: /\bscore\b|major\s*league\s*marketing/i },
    pinnacle: { name: 'Pinnacle', mk: 'Pinnacle', f: 'cinz', by: 'panini', scan: /pinnacle/i },
    select: { name: 'Select', mk: 'Select', f: 'cond8', by: 'panini', scan: /\bselect\b/i },
    studio: { name: 'Studio', mk: 'Studio', f: 'scr', by: 'panini', scan: /\bstudio\b/i },
    // Leaf: Panini's permission for the historical sets (to 1998), Leaf Trading Cards' for 1948-49 and its modern releases
    // (designs/leaf-modern.js, 2011 on)
    leaf: { name: 'Leaf', mk: 'Leaf', f: 'scr', by: ['panini', 'leaf'], scan: /\bleaf\b/i },
    sportflics: { name: 'Sportflics', mk: 'Sportflics', f: 'cond8', by: 'panini', scan: /sportflics|amurol/i },
    pacific: { name: 'Pacific', mk: 'Pacific', f: 'cinz', by: 'panini', scan: /pacific\s*(trading|crown)/i },
    oldjudge: { name: 'Old Judge', mk: 'Old Judge', f: 'fell', by: 'pd', scan: /old\s*judge|goodwin/i },
    t206: { name: 'T206', mk: 'T206', f: 'pag', by: 'pd', scan: /piedmont|sweet\s*caporal|polar\s*bear|t206/i },
    t205: { name: 'T205 Gold Border', mk: 'T205', f: 'pag', by: 'pd', scan: /t205/i },
    t207: { name: 'T207 Brown Background', mk: 'T207', f: 'pag', by: 'pd', scan: /t207|recruit/i },
    crackerjack: { name: 'Cracker Jack', mk: 'Cracker Jack', f: 'pag', by: 'pd', scan: /cracker\s*jack/i },
    m101: { name: 'The Sporting News', mk: 'Sporting News', f: 'pag', by: 'pd', scan: /sporting\s*news/i },
    amcaramel: { name: 'American Caramel', mk: 'American Caramel', f: 'pag', by: 'pd', scan: /american\s*caramel/i }
  };
  // the order a person sees the makers of a year in (the one most likely first)
  var ORDER = ['topps', 'bowman', 'upperdeck', 'fleer', 'opc', 'ultra', 'flair', 'sp', 'cc', 'skybox', 'dk', 'donruss', 'score', 'pinnacle', 'select', 'studio', 'leaf', 'sportflics', 'pacific', 'goudey', 'diamondstars', 'playball', 't206', 't205', 't207', 'crackerjack', 'm101', 'amcaramel', 'oldjudge'];
  function makersFor(y) { return ORDER.filter(function (b) { return D[b + ':' + y]; }); }
  // a card with no maker: Topps when Topps made a set that year, else the first that did, else none (our own designs)
  function makerOf(c) {
    var y = c && c.year || 0;
    if (c && c.mk && D[c.mk + ':' + y]) return c.mk;
    var L = makersFor(y); return L[0] || '';
  }
  function design(c, pick) {
    var mk = makerOf(c); if (!mk) return null;
    var d = D[mk + ':' + c.year];
    if (d && d.opcOf) d = opcFrom(d.opcOf);
    if (Array.isArray(d)) d = d[(pick >>> 0) % d.length];
    return d ? { mk: mk, d: d } : null;
  }
  function fromScan(text) {
    var out = ''; ORDER.some(function (b) { if (MAKERS[b].scan.test(text || '')) { out = b; return true; } return false; }); return out;
  }
  // the parts, for the design files of each era (designs/*.js, loaded after this file): a later def of a maker's year
  // takes the earlier one's place
  var KIT = { def: def, P: P, B: B, T: T, G: G, K: K, S: S, I: I, V: V, range: range, bk: bk, WH: WH, CREAM: CREAM, GRAY: GRAY };
  root.WaxDesigns = { kit: KIT, D: D, BR: BR, MAKERS: MAKERS, ORDER: ORDER, makersFor: makersFor, makerOf: makerOf, design: design, fromScan: fromScan };
})(this);
