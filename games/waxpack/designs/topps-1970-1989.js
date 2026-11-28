'use strict';
// Topps 1970-1989: each year's card front as close to the real card as it can be drawn (designs.js has the format;
// WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, bk = K.bk;
  // the 1970s' photographs: printed warm and a little washed out
  var G70 = 'saturate(.82) contrast(.94) sepia(.14) brightness(1.04)';

  // 1970: gray borders, the photograph in a thin white frame, the team's name in heavy capitals at the top right of the
  // photograph (each team in one of the set's inks), the name in script and the position in red capitals on the gray
  // band along the foot, a short white rule between them
  def('topps', 1970, { bg: 'radial-gradient(circle at 30% 20%,#b5b5b3,#a3a3a1 60%,#9c9c9a)', tex: ['grain'], pal: ['#d8262c', '#ffffff', '#111111', '#e5531a', '#f0c22c'],
    ph: P(4.5, 4.5, 91, 124, { f: G70, b: '0 0 0 .8cqw #f4f2ec' }),
    L: [T('TM', 34, 6, 58, 13, { f: 'hvy', z: 10.5, c: 'pk', al: 'r', ls: '-.01em' }),
      T('nm', 5, 130.2, 62, 9, { f: 'scr', z: 8.4, c: '#151515' }), B(67.5, 131.6, .9, 6, { bg: '#f4f2ec' }),
      T('PF', 69, 130.4, 27, 9, { f: 'hvy', z: 4.4, c: '#b03a1c', al: 'r' })],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a', note: 'gray borders' });

  // 1971: black borders, the team's name in wide colored capitals across the top, the name and position in lower case
  // under it with a colored dot between, the photograph with rounded corners in a thin white frame, a facsimile
  // signature across its foot
  def('topps', 1971, { bg: 'radial-gradient(circle at 50% 30%,#1b1d22,#101114 70%)', tex: ['grain'], pal: ['#f4d83c', '#a6e07a', '#ffffff', '#f2913a', '#9fd3f0'], pal2: ['#f4d83c', '#ffffff', '#f2913a', '#a6e07a'],
    ph: P(5, 20.5, 90, 115, { f: 'saturate(.95) contrast(1.02) sepia(.08)', b: '0 0 0 .7cqw #f4f2ec', s: 'rd' }),
    L: [T('TM', 3, 1.2, 94, 11, { f: 'hvy', z: 12.5, c: 'color-mix(in srgb,t1 60%,#fff)', al: 'c', ls: '.09em' }),
      V(4.5, 11.6, 91, 8.4, '<svg viewBox="0 0 91 8.4"><g style="font-family:\'Wax Grot\';font-size:7.2px;text-transform:lowercase">' +
        '<text x="0" y="6.6" fill="{pk}">{nm}</text><text x="91" y="6.6" text-anchor="end" fill="{pk2}"><tspan fill="{pk}" dx="0">\u25CF</tspan>\u2002{pf}</text></g></svg>'),
      S(8, 110, 84, 22, { c: '#1a1a1a', z: 12 })],
    bk: bk('gray', { st: '#cdbf98', hd: '#111' }), sure: 'a', note: 'black borders' });

  // 1972: a white card with a bright frame in two of the set's colors, the photograph under a tombstone arch ringed in
  // the second color, the team's name in arched, outlined and shadowed capitals over the arch, a star at each shoulder,
  // the name in serif capitals on a pill at the foot
  var STAR = function (x, y, r) { var p = []; for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; p.push((x + q * Math.cos(a)).toFixed(2) + ',' + (y + q * Math.sin(a)).toFixed(2)); } return '<polygon points="' + p.join(' ') + '" fill="{pk2}" stroke="#1d1d1d" stroke-width=".35"/>'; };
  var ARCH72 = function (o) { var x0 = 11 - o, x1 = 89 + o, y0 = 15 - o, y1 = 128 + o, rx = 39 + o, ry = 14 + o; return 'M' + x0 + ' ' + (y0 + ry) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + x1 + ' ' + (y0 + ry) + 'V' + (y1 - 3) + 'Q' + x1 + ' ' + y1 + ' ' + (x1 - 3) + ' ' + y1 + 'H' + (x0 + 3) + 'Q' + x0 + ' ' + y1 + ' ' + x0 + ' ' + (y1 - 3) + 'Z'; };
  // a tombstone arch as a clip-path: an ellipse of ry percent of the box's height across its top
  var archClip = function (ry) { var p = []; for (var i = 0; i <= 24; i++) { var a = Math.PI * i / 24; p.push((50 - 50 * Math.cos(a)).toFixed(2) + '% ' + (ry - ry * Math.sin(a)).toFixed(2) + '%'); } return 'polygon(' + p.join(',') + ',100% 100%,0 100%)'; };
  def('topps', 1972, { bg: '#f3f0e6', tex: ['grain'], pal: ['#e0482b', '#6aab3d', '#ee9b35', '#d8343d', '#3f7fcf', '#8a5bb5'], pal2: ['#f3e23c', '#f3e23c', '#5f9ee0', '#f7d23a'],
    ph: P(11, 15, 78, 113, { cp: archClip(14 / 113 * 100), f: 'saturate(.86) contrast(.96) sepia(.12) brightness(1.04)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140">' +
        '<rect x="4.2" y="3.2" width="91.6" height="133.6" rx="4" fill="{pk}" stroke="#1d1d1d" stroke-width=".45"/>' +
        '<path d="' + ARCH72(2.6) + '" fill="#1d1d1d"/><path d="' + ARCH72(2.2) + '" fill="{pk2}"/><path d="' + ARCH72(.5) + '" fill="#1d1d1d"/>' +
        STAR(8.6, 31, 2.4) + STAR(91.4, 31, 2.4) + '</svg>', { zi: 0 }),
      V(0, 0, 100, 40, '<svg viewBox="0 0 100 40"><defs><path id="a72" d="M13 27 Q50 1 87 27"/></defs>' +
        '<g style="font-family:\'Wax Heavy\';font-size:15px">' +
        '<text fill="#1d1d1d" transform="translate(.9 1)"><textPath href="#a72" startOffset="50%" text-anchor="middle" data-fit="72">{TM}</textPath></text>' +
        '<text fill="{pk2}" stroke="#1d1d1d" stroke-width=".6" paint-order="stroke"><textPath href="#a72" startOffset="50%" text-anchor="middle" data-fit="72">{TM}</textPath></text>' +
        '</g></svg>', { zi: 3 }),
      V(16, 127.5, 68, 9.5, '<svg viewBox="0 0 68 9.5"><rect x=".5" y=".5" width="67" height="8.5" rx="4.25" fill="{pk2}" stroke="#1d1d1d" stroke-width=".4"/>' +
        '<rect x="2" y="1.8" width="64" height="5.9" rx="2.95" fill="#fbf8ec" stroke="#1d1d1d" stroke-width=".35"/>' +
        '<text x="34" y="6.4" text-anchor="middle" style="font-family:\'Wax Pagella\',Georgia,serif;font-weight:700;font-size:4.6px" fill="#151515" data-fit="58">{NM}</text></svg>')],
    bk: bk('gray', { st: '#dcd0a8', hd: '#2a63a5' }), sure: 'a', note: 'the arched frame and the team name in bright letters' });

  // 1973: a cream card, the photograph in a heavy black frame with rounded corners, its lower right corner taken by a
  // colored circle with a black figure of a player at his position; the first name small over the last name large in
  // a light geometric capital, in one of the set's colors; the team and the position in black capitals along the foot
  var FIG = '<path d="M50 8a6 6 0 1 1-.1 0zM42 20q8-4 16 0l6 18 12-8 3 4-14 13-4-6v16l8 20h-8l-7-16-6 16h-8l5-22-3-14-10 10-4-3z" fill="#141414"/>';
  def('topps', 1973, { bg: '#efe9db', tex: ['grain'], pal: ['#4aa6d9', '#ee8b35', '#d9433a', '#3f9a5a', '#e8c23a'],
    ph: P(5, 4, 90, 112, { f: 'saturate(.8) contrast(.95) sepia(.16) brightness(1.03)', cp: 'polygon(0 0,100% 0,100% 80%,72% 100%,0 100%)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140"><path d="M8 4.2H92a3 3 0 0 1 3 3V96 M71 116H8a3 3 0 0 1-3-3V7.2a3 3 0 0 1 3-3" fill="none" stroke="#141414" stroke-width="1.1"/>' +
        '<circle cx="84" cy="114" r="12.4" fill="#efe9db"/><circle cx="84" cy="114" r="11.2" fill="{pk}" stroke="#141414" stroke-width="1"/>' +
        '<g transform="translate(73.5 103.5) scale(.21)">' + FIG + '</g></svg>', { zi: 3 }),
      T('FN', 5, 117.5, 60, 5.6, { f: 'grot', z: 4.6, c: 'pk', ls: '.02em' }), T('LN', 5, 122, 64, 8.6, { f: 'grot', z: 7.8, c: 'pk', ls: '.01em' }),
      T('FT', 5, 130.5, 62, 6.4, { f: 'hvy', z: 3.7, c: '#141414' }), T('PF', 66, 130.5, 30, 6.4, { f: 'hvy', z: 3.7, c: '#141414', al: 'r' })],
    bk: bk('gray', { st: '#d0c3a0', hd: '#8a3b1d', pn: 'cartoon' }), sure: 'a' });

  // 1974: a white card with a frame in one of the set's colors: the city on a tab at the top left with the position
  // beside it, the photograph with rounded corners inside a yellow ring and a colored one, the name at the lower left
  // and the team's name on a pennant at the lower right
  def('topps', 1974, { bg: '#f4f2ec', tex: ['grain'], pal: ['#d97a2b', '#3f7fc9', '#d23b33', '#3e9a4e', '#8a5bb5', '#e2a92c'],
    ph: P(8.6, 14.4, 82.8, 105.2, { s: 'rd', f: 'saturate(.88) contrast(.96) sepia(.1) brightness(1.03)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140">' +
        '<path d="M5 13V7a4 4 0 0 1 4-4H55l-4 9z" fill="{pk}" stroke="#2a2a2a" stroke-width=".5"/>' +
        '<rect x="5.5" y="12" width="89" height="110" rx="5" fill="{pk}" stroke="#2a2a2a" stroke-width=".5"/>' +
        '<rect x="7.4" y="13.2" width="85.2" height="107.6" rx="4.3" fill="#f3d636" stroke="#2a2a2a" stroke-width=".35"/>' +
        '<path d="M51 123l5 13H91a4 4 0 0 0 4-4v-10z" fill="{pk}" stroke="#2a2a2a" stroke-width=".5"/></svg>', { zi: 0 }),
      T('CT', 8, 3.4, 44, 9, { f: 'blk', z: 6.4, c: '#2a2a2a', up: 1 }), T('PF', 56, 3.6, 38, 8.6, { f: 'hvy', z: 4.6, c: '#2a2a2a', al: 'r' }),
      T('FN', 5, 121.5, 46, 5.4, { f: 'hvy', z: 3.8, c: '#2a2a2a', al: 'c' }), T('LN', 5, 126, 46, 8.4, { f: 'hvy', z: 5.6, c: '#2a2a2a', al: 'c' }),
      T('TM', 58, 124, 36, 11, { f: 'blk', z: 7.2, c: '#2a2a2a', al: 'c' })],
    bk: bk('gray', { st: '#cde0c4', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });

  // 1975: borders in two of the set's bright colors, one above and one below; the team's name in heavy capitals with a
  // black drop shadow across the top; the photograph in a thin white frame with rounded corners; a baseball at its
  // lower right with the position on it; the name in capitals along the foot; a facsimile signature
  def('topps', 1975, { bg: 'linear-gradient(180deg,pk 0 50%,pk2 50% 100%)', tex: ['grain'],
    pal: ['#88c540', '#e6449a', '#f3d93b', '#3fa6dc', '#f28a2e', '#d6342c'], pal2: ['#7a3b9a', '#f3e43a', '#d8342d', '#e6449a', '#2f8a46', '#3a6fc4'],
    ph: P(7.5, 16.5, 85, 106, { s: 'rd', b: '0 0 0 .7cqw #f6f3ea, 0 0 0 1cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 2.2, 92, 14, '<svg viewBox="0 0 92 14"><g style="font-family:\'Wax Heavy\';font-size:15.5px">' +
        '<text x="1.9" y="13.4" fill="#141414" data-fit="84">{TM}</text><text x="1" y="12.4" fill="{t1}" stroke="#141414" stroke-width=".35" paint-order="stroke" data-fit="84">{TM}</text></g></svg>'),
      V(73, 105, 20, 20, '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.3" fill="#141414"/><circle cx="9.4" cy="9.4" r="8.6" fill="#faf7ee"/>' +
        '<path d="M3 5q4 4.4 0 9M16 4.6q-4 4.8 0 9.6" fill="none" stroke="#d8342d" stroke-width=".7" stroke-dasharray=".9 .7"/>' +
        '<text x="9.4" y="11.4" text-anchor="middle" style="font-family:\'Wax Cond\';font-weight:600;font-size:5px" fill="#141414" data-fit="13">{pf}</text></svg>'),
      S(12, 100, 60, 18, { c: '#141414', z: 9 }), T('NM', 6, 124.5, 66, 11, { f: 'hvy', z: 5.4, c: '#fff', al: 'c', ls: '.06em' })],
    bk: bk('gray', { st: '#e6c1c9', hd: '#2b5d8f' }), sure: 'a', note: 'two-color borders' });

  // 1976: a white card, the photograph in a thin colored frame, two bands along the foot (the name in white on the
  // first, the team's name in heavy black capitals on the second), a line drawing of a player at his position at the
  // left over the bands, the position in small capitals under it
  def('topps', 1976, { bg: '#f3f1ea', tex: ['grain'], pal: ['#d8342d', '#ee8a2e', '#e8519a', '#4aa3d6', '#3e9a4e', '#8a5bb5'], pal2: ['#f4d83a', '#4fb6e0', '#f4d83a', '#a98ad6', '#f4d83a'],
    ph: P(4, 3.5, 92, 107.5, { b: '0 0 0 .7cqw var(--pk2), 0 0 0 1cqw #141414', f: 'saturate(.95) contrast(1) sepia(.08) brightness(1.02)' }),
    L: [B(4, 112.5, 92, 9.5, { bg: 'pk' }), B(4, 122, 92, 10, { bg: 'pk2' }),
      T('NM', 24, 112.5, 70, 9.5, { f: 'hvy', z: 5.4, c: '#fff', al: 'c', ls: '.04em' }), T('TM', 24, 122, 70, 10, { f: 'hvy', z: 7, c: '#141414', al: 'c', ls: '.03em' }),
      V(4, 99, 18, 28, '<svg viewBox="0 0 18 28"><g transform="translate(-1 1) scale(.24 .3)">' + FIG.replace('#141414', '#fff').replace('fill="#fff"', 'fill="#fff" stroke="#141414" stroke-width="2.4"') + '</g></svg>', { zi: 4 }),
      T('PF', 4, 132.5, 30, 5, { f: 'cond', z: 3, c: '#141414', up: 1 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });

  // 1977: a white card, the team's name in heavy outlined italic capitals at the top left with the name under it in
  // color, the position on a pennant at the top right, the photograph in a thin dark frame, a facsimile signature
  def('topps', 1977, { bg: '#f3f1ea', tex: ['grain'], pal: ['#e8519a', '#3ea3e0', '#f08a2e', '#88c540', '#d8342d', '#8a5bb5'], pal2: ['#f4e23a', '#3fb3d6', '#f08a2e', '#88c540'],
    ph: P(5, 20, 90, 116, { b: '0 0 0 .5cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 1.5, 70, 18, '<svg viewBox="0 0 70 18"><g style="font-family:\'Wax Heavy\';font-style:italic"><text x="1.6" y="11.6" font-size="12" fill="{pk}" stroke="#141414" stroke-width=".45" paint-order="stroke" transform="skewX(-10)" data-fit="62">{TM}</text>' +
        '<text x="1" y="17" font-size="5" fill="{pk2}" style="font-style:normal" data-fit="60">{NM}</text></g></svg>'),
      V(71, 2, 27, 15, '<svg viewBox="0 0 27 15"><g transform="rotate(-18 13 8)"><path d="M1 3H26L22 7.5L26 12H1Z" fill="{pk2}" stroke="#141414" stroke-width=".45"/><path d="M1 3V16" stroke="#141414" stroke-width=".7"/>' +
        '<text x="12" y="9.4" text-anchor="middle" style="font-family:\'Wax Heavy\';font-size:3.6px" fill="#141414" data-fit="18">{PF}</text></g></svg>'),
      S(8, 108, 70, 20, { c: '#141414', z: 10 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });
})(typeof window !== 'undefined' ? window : globalThis);
