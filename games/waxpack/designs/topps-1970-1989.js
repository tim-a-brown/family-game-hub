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
  def('topps', 1972, { bg: '#f3f0e6', tex: ['grain'], pal: ['#e0482b', '#6aab3d', '#ee9b35', '#d8343d', '#3f7fcf', '#8a5bb5'], pal2: ['#f3e23c', '#f3e23c', '#5f9ee0', '#f7d23a'],
    ph: P(11, 15, 78, 113, { s: 'arch', f: 'saturate(.86) contrast(.96) sepia(.12) brightness(1.04)' }),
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
})(typeof window !== 'undefined' ? window : globalThis);
