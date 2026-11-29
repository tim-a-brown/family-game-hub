'use strict';
// Topps 1970-1989: each year's card front as close to the real card as it can be drawn (designs.js has the format;
// WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, bk = K.bk;
  // the 1970s' photographs: printed warm and a little washed out
  // the year's lettering (games/waxpack/fonts/topps70s80s.css): a Franklin Gothic condensed (most names, teams and positions),
  // Futura and Avant Garde caps, two scripts, a Clarendon, Helvetica extended, a heavy condensed display
  var AN = "'Wax F Archivo Narrow'", OS = "'Wax Block'", AX = "'Wax F Archivo Expanded'", PO = "'Wax F Poppins'", AT = "'Wax F Anton'";
  var G70 = 'saturate(.82) contrast(.94) sepia(.14) brightness(1.04)';

  // 1970: gray borders, the photograph in a thin white frame, the team's name in heavy capitals at the top right of the
  // photograph (each team in one of the set's inks), the name in script and the position in red capitals on the gray
  // band along the foot, a short white rule between them
  def('topps', 1970, { bg: 'radial-gradient(circle at 30% 20%,#b5b5b3,#a3a3a1 60%,#9c9c9a)', tex: ['grain'], pal: ['#d8262c', '#ffffff', '#111111', '#e5531a', '#f0c22c'],
    ph: P(4.5, 4.5, 91, 124, { f: G70, b: '0 0 0 .8cqw #f4f2ec' }),
    L: [T('TM', 26, 5, 66.5, 14, { f: AN, w: 700, z: 14.4, c: 'pk', al: 'r', ls: '-.005em' }),
      T('nm', 5, 130.2, 62, 9, { f: 'scr', z: 8.4, c: '#151515' }), B(67.5, 131.6, .9, 6, { bg: '#f4f2ec' }),
      T('PF', 69, 130.4, 27, 9, { f: AN, w: 700, z: 5.6, c: '#b4441f', al: 'r', up: 1 })],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a', note: 'gray borders' });

  // 1971: black borders, the team's name in wide colored capitals across the top, the name and position in lower case
  // under it with a colored dot between, the photograph with rounded corners in a thin white frame, a facsimile
  // signature across its foot
  def('topps', 1971, { bg: 'radial-gradient(circle at 50% 30%,#1b1d22,#101114 70%)', tex: ['grain'], pal: ['#f4d83c', '#a6e07a', '#ffffff', '#f2913a', '#9fd3f0'], pal2: ['#f4d83c', '#ffffff', '#f2913a', '#a6e07a'],
    ph: P(5, 20.5, 90, 115, { f: 'saturate(.95) contrast(1.02) sepia(.08)', b: '0 0 0 .7cqw #f4f2ec', s: 'rd' }),
    L: [T('TM', 3, 1.4, 94, 11, { f: AX, w: 800, z: 11.2, c: 'color-mix(in srgb,t1 55%,#fff)', al: 'c', ls: '.05em' }),
      V(4.5, 11.6, 91, 8.4, '<svg viewBox="0 0 91 8.4"><g style="font-family:\'Wax F Archivo Narrow\';font-weight:600;font-size:8px;text-transform:lowercase">' +
        '<text x="0" y="6.6" fill="{pk}">{nm}</text><text x="91" y="6.6" text-anchor="end" fill="{pk2}"><tspan fill="{pk}" dx="0">\u25CF</tspan>\u2002{pf}</text></g></svg>'),
      S(8, 110, 84, 22, { c: '#1a1a1a', z: 12 })],
    bk: bk('gray', { st: '#cdbf98', hd: '#111' }), sure: 'a', note: 'black borders' });

  // 1972: a white card with a bright frame in two of the set's colors, the photograph under a tombstone arch ringed in
  // the second color, the team's name in arched, outlined and shadowed capitals over the arch, a star at each shoulder,
  // the name in serif capitals on a pill at the foot
  var STAR = function (x, y, r) { var p = []; for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; p.push((x + q * Math.cos(a)).toFixed(2) + ',' + (y + q * Math.sin(a)).toFixed(2)); } return '<polygon points="' + p.join(' ') + '" fill="{pk2}" stroke="#1d1d1d" stroke-width=".35"/>'; };
  var ARCH72 = function (o) { var x0 = 11 - o, x1 = 89 + o, y0 = 21 - o, y1 = 128 + o, rx = 39 + o, ry = 12 + o; return 'M' + x0 + ' ' + (y0 + ry) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + x1 + ' ' + (y0 + ry) + 'V' + (y1 - 3) + 'Q' + x1 + ' ' + y1 + ' ' + (x1 - 3) + ' ' + y1 + 'H' + (x0 + 3) + 'Q' + x0 + ' ' + y1 + ' ' + x0 + ' ' + (y1 - 3) + 'Z'; };
  // a tombstone arch as a clip-path: an ellipse of ry percent of the box's height across its top
  var archClip = function (ry) { var p = []; for (var i = 0; i <= 24; i++) { var a = Math.PI * i / 24; p.push((50 - 50 * Math.cos(a)).toFixed(2) + '% ' + (ry - ry * Math.sin(a)).toFixed(2) + '%'); } return 'polygon(' + p.join(',') + ',100% 100%,0 100%)'; };
  // the team's name in outlined Futura capitals fanned over the arch, each letter standing on a deep block of the
  // second color (the extrusion: copies of the word stepped down, the last one outlined)
  var TP72 = '<textPath href="#a72" startOffset="50%" text-anchor="middle" data-fit="82">{TM}</textPath>';
  var EXT72 = (function () { var o = ''; for (var k = 13; k >= 1; k--) o += '<text fill="{pk2}" transform="translate(0 ' + (k * .38).toFixed(2) + ')" stroke="#1d1d1d" stroke-width="' + (k === 13 ? .9 : .16) + '" paint-order="stroke">' + TP72 + '</text>'; return o; })();
  // the frame's top rises in a gentle hump over the arch
  var FR72 = 'M4.2 13a3 3 0 0 1 3-3H17Q50-2 83 10H92.8a3 3 0 0 1 3 3V133.8a3 3 0 0 1-3 3H7.2a3 3 0 0 1-3-3Z';
  var FI72 = 'M5.6 14.4a2 2 0 0 1 2-2H17.6Q50-1.4 82.4 12.4H92.4a2 2 0 0 1 2 2V133.4a2 2 0 0 1-2 2H7.6a2 2 0 0 1-2-2Z';
  def('topps', 1972, { bg: '#f3f0e6', tex: ['grain'], pal: ['#e0482b', '#6aab3d', '#ee9b35', '#d8343d', '#3f7fcf', '#8a5bb5'], pal2: ['#f3e23c', '#f3e23c', '#5f9ee0', '#f7d23a', '#b8e04a'],
    ph: P(11, 21, 78, 107, { cp: archClip(12 / 107 * 100), f: 'saturate(.86) contrast(.96) sepia(.12) brightness(1.04)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140">' +
        '<path d="' + FR72 + '" fill="{pk2}" stroke="#1d1d1d" stroke-width=".45"/><path d="' + FI72 + '" fill="{pk}" stroke="#1d1d1d" stroke-width=".4"/>' +
        '<path d="' + ARCH72(2.6) + '" fill="#1d1d1d"/><path d="' + ARCH72(2.2) + '" fill="{pk2}"/><path d="' + ARCH72(.5) + '" fill="#1d1d1d"/>' +
        STAR(8.3, 32, 2.3) + STAR(91.7, 32, 2.3) + '</svg>', { zi: 0 }),
      V(0, 0, 100, 40, '<svg viewBox="0 0 100 40"><defs><path id="a72" d="M8.5 27Q50 9.5 91.5 27"/></defs>' +
        '<g style="font-family:\'Wax F Jost\';font-weight:600;font-size:16.6px;letter-spacing:.07em;stroke-linejoin:round">' + EXT72 +
        '<text fill="{pk}" stroke="#1d1d1d" stroke-width=".95" paint-order="stroke">' + TP72 + '</text>' +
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
      T('FN', 5.5, 117.2, 60, 5.8, { f: PO, z: 5.2, c: 'pk', up: 1 }), T('LN', 5.5, 121.6, 64, 8.6, { f: PO, z: 8, c: 'pk', up: 1, ls: '-.01em' }),
      T('FT', 5.5, 130.2, 62, 6.8, { f: AN, w: 700, z: 4.9, c: '#1c1a18', up: 1 }), T('PF', 66, 130.2, 29.5, 6.8, { f: AN, w: 700, z: 4.9, c: '#1c1a18', al: 'r', up: 1 })],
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
      T('CT', 8, 3.2, 43, 9.2, { f: OS, z: 7, c: '#2a2118', up: 1 }), T('PF', 55, 3.4, 39, 8.8, { f: OS, z: 5.6, c: '#2a2118', al: 'c', up: 1 }),
      T('FN', 5, 121.6, 46, 5.4, { f: OS, z: 4.4, c: '#2a2118', al: 'c', up: 1 }), T('LN', 5, 126, 46, 8.6, { f: OS, z: 6.6, c: '#2a2118', al: 'c', up: 1 }),
      T('TM', 57, 123.8, 37, 11.4, { f: OS, z: 8.4, c: '#2a2118', al: 'c', up: 1 })],
    bk: bk('gray', { st: '#cde0c4', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });

  // 1975: borders in two of the set's bright colors, one above and one below; the team's name in heavy capitals with a
  // black drop shadow across the top; the photograph in a thin white frame with rounded corners; a baseball at its
  // lower right with the position on it; the name in capitals along the foot; a facsimile signature
  def('topps', 1975, { bg: 'linear-gradient(180deg,pk 0 50%,pk2 50% 100%)', tex: ['grain'],
    pal: ['#88c540', '#e6449a', '#f3d93b', '#3fa6dc', '#f28a2e', '#d6342c'], pal2: ['#7a3b9a', '#f3e43a', '#d8342d', '#e6449a', '#2f8a46', '#3a6fc4'],
    ph: P(7.5, 16.5, 85, 106, { s: 'rd', b: '0 0 0 .7cqw #f6f3ea, 0 0 0 1cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 2.2, 92, 14, '<svg viewBox="0 0 92 14"><g style="font-family:\'Wax F Anton\';font-size:16.4px;letter-spacing:.02em">' +
        '<text x="2.3" y="14" fill="#141414" stroke="#141414" stroke-width=".6" data-fit="86">{TM}</text><text x="1" y="12.8" fill="{t1}" stroke="#141414" stroke-width=".3" paint-order="stroke" data-fit="86">{TM}</text></g></svg>'),
      V(73, 105, 20, 20, '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9.3" fill="#141414"/><circle cx="9.4" cy="9.4" r="8.6" fill="#faf7ee"/>' +
        '<path d="M3 5q4 4.4 0 9M16 4.6q-4 4.8 0 9.6" fill="none" stroke="#d8342d" stroke-width=".7" stroke-dasharray=".9 .7"/>' +
        '<text x="9.4" y="11.4" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.4px" fill="#141414" data-fit="13">{pf}</text></svg>'),
      S(12, 100, 60, 18, { c: '#141414', z: 9 }), T('NM', 6, 124.5, 66, 11, { f: AN, w: 700, z: 6.8, c: '#fbf4c8', al: 'c', up: 1, ls: '.05em' })],
    bk: bk('gray', { st: '#e6c1c9', hd: '#2b5d8f' }), sure: 'a', note: 'two-color borders' });

  // 1976: a white card, the photograph in a thin colored frame, two bands along the foot (the name in white on the
  // first, the team's name in heavy black capitals on the second), a line drawing of a player at his position at the
  // left over the bands, the position in small capitals under it
  def('topps', 1976, { bg: '#f3f1ea', tex: ['grain'], pal: ['#d8342d', '#ee8a2e', '#e8519a', '#4aa3d6', '#3e9a4e', '#8a5bb5'], pal2: ['#f4d83a', '#4fb6e0', '#f4d83a', '#a98ad6', '#f4d83a'],
    ph: P(4, 3.5, 92, 107.5, { b: '0 0 0 .7cqw pk2, 0 0 0 1cqw #141414', f: 'saturate(.95) contrast(1) sepia(.08) brightness(1.02)' }),
    L: [B(4, 112.5, 92, 9.5, { bg: 'pk' }), B(4, 122, 92, 10, { bg: 'pk2' }),
      T('NM', 24, 112.5, 70, 9.5, { f: AN, w: 700, z: 7.2, c: '#fbf6e2', al: 'c', up: 1, ls: '.03em' }), T('TM', 24, 122, 70, 10, { f: 'hvy', z: 7, c: '#141414', al: 'c', ls: '.03em' }),
      V(4, 99, 18, 28, '<svg viewBox="0 0 18 28"><g transform="translate(-1 1) scale(.24 .3)">' + FIG.replace('#141414', '#fff').replace('fill="#fff"', 'fill="#fff" stroke="#141414" stroke-width="2.4"') + '</g></svg>', { zi: 4 }),
      T('PF', 4.6, 125.2, 22, 6, { f: AN, w: 700, z: 3.4, c: '#141414', up: 1, zi: 5 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });

  // 1977: a white card, the team's name in heavy outlined italic capitals at the top left with the name under it in
  // color, the position on a pennant at the top right, the photograph in a thin dark frame, a facsimile signature
  def('topps', 1977, { bg: '#f3f1ea', tex: ['grain'], pal: ['#e8519a', '#3ea3e0', '#f08a2e', '#88c540', '#d8342d', '#8a5bb5'], pal2: ['#f4e23a', '#3fb3d6', '#f08a2e', '#88c540'],
    ph: P(5, 20, 90, 116, { b: '0 0 0 .5cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(4, 1.5, 70, 18, '<svg viewBox="0 0 70 18"><g style="font-family:\'Wax Heavy\';font-style:italic"><text x="1.6" y="11.6" font-size="12" fill="{pk}" stroke="#141414" stroke-width=".45" paint-order="stroke" transform="skewX(-10)" data-fit="62">{TM}</text>' +
        '<text x="1.2" y="17.2" font-size="5.6" fill="#1a1a1a" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-style:normal" data-fit="62">{NM}</text></g></svg>'),
      V(71, 2, 27, 15, '<svg viewBox="0 0 27 15"><g transform="rotate(-18 13 8)"><path d="M1 3H26L22 7.5L26 12H1Z" fill="{pk2}" stroke="#141414" stroke-width=".45"/><path d="M1 3V16" stroke="#141414" stroke-width=".7"/>' +
        '<text x="12" y="9.4" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:4.2px" fill="#141414" data-fit="18">{PF}</text></g></svg>'),
      S(8, 108, 70, 20, { c: '#141414', z: 10 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });

  var Kk = K.K;
  // 1978: a white card, the photograph in a thin frame of one of the set's colors, the team's name in script in
  // another across its lower left corner, the name in black capitals at the lower right, the position on a baseball at
  // the top right
  def('topps', 1978, { bg: '#f4f2ec', tex: ['grain'], pal: ['#f2c22c', '#d8342d', '#f2c22c', '#3f8fd0'], pal2: ['#d8342d', '#3a4fa8', '#e05a2a', '#2f8a46', '#6a3c9c'],
    ph: P(5, 4.5, 90, 117, { b: '0 0 0 .6cqw #fbf9f2, 0 0 0 1.6cqw pk', f: 'saturate(.95) contrast(.98) sepia(.1) brightness(1.03)' }),
    L: [V(80, 6, 13, 13, '<svg viewBox="0 0 13 13"><circle cx="6.5" cy="6.5" r="6" fill="#faf7ee" stroke="#d8342d" stroke-width=".35"/><path d="M2.4 2.8q2.6 3.7 0 7.4M10.6 2.8q-2.6 3.7 0 7.4" fill="none" stroke="#d8342d" stroke-width=".35" stroke-dasharray=".6 .5"/>' +
        '<text x="6.5" y="8.2" text-anchor="middle" style="font-family:\'Wax Heavy\';font-size:4px" fill="#141414" data-fit="9">{PS}</text></svg>'),
      V(1.5, 117, 56, 18, '<svg viewBox="0 0 56 18"><text x="1" y="14" style="font-family:\'Wax F Damion\';font-size:16px" fill="{pk2}" stroke="#fff" stroke-width="1.1" paint-order="stroke" transform="skewX(-6)" data-fit="54">{tm}</text></svg>'),
      T('NM', 46, 127.4, 50, 9, { f: AN, w: 600, z: 6, c: '#141414', al: 'r', up: 1 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#1f3f78' }), sure: 'a' });

  // 1979: a white card, the photograph in a thin black line, the name and position in color under it, the team's
  // name in heavy capitals on a banner with folded ends, the Topps logo on a baseball at the lower left
  def('topps', 1979, { bg: '#f4f2ec', tex: ['grain'], pal: ['#3e9ad6', '#2f8a46', '#c23b6a', '#e05a2a', '#7b2d2b', '#3a4fa8'], pal2: ['#e8632b', '#f2d63a', '#8a3a9c', '#f2d63a', '#d8342d', '#3f8fd0'],
    ph: P(4.2, 3.6, 91.6, 113, { b: '0 0 0 .35cqw #141414', f: 'saturate(.95) contrast(.98) sepia(.08) brightness(1.02)' }),
    L: [T('NM', 23, 116.8, 54, 7.6, { f: AN, w: 600, z: 6.2, c: 'pk', up: 1, al: 'c' }), T('PS', 77, 116.8, 19, 7.6, { f: AN, w: 600, z: 6.2, c: 'pk', al: 'r', up: 1 }),
      V(10, 124, 87, 12, '<svg viewBox="0 0 87 12"><path d="M0 1H87L84 6L87 11H0L3 6Z" fill="#141414"/><path d="M2 2H85L82.5 6L85 10H2L4.5 6Z" fill="{pk2}"/>' +
        '<text x="46" y="9.6" text-anchor="middle" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:9.6px" fill="#141414" data-fit="66">{TM}</text></svg>'),
      Kk(2.5, 111, 19, 19)],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a' });

  // 1980: a white card, the photograph with rounded corners in two thin colored lines, the name in black capitals at
  // the top right, the position on a curled flag at the top left, the team's name on a curled pennant at the lower
  // right, a facsimile signature
  def('topps', 1980, { bg: '#f4f2ec', tex: ['grain'], pal: ['#3f9ad6', '#d8342d', '#e8632b', '#2f8a46', '#8a3a9c'], pal2: ['#f2d63a', '#f28a2e', '#3f9ad6', '#e8519a', '#88c540'],
    ph: P(7.5, 11, 85, 123, { s: 'rd', b: '0 0 0 .5cqw #fbf9f2, 0 0 0 1.1cqw pk, 0 0 0 1.5cqw #fbf9f2, 0 0 0 1.8cqw pk', f: 'saturate(.98) contrast(.98) sepia(.06) brightness(1.02)' }),
    L: [T('NM', 34, 1.5, 62, 8.6, { f: AN, w: 600, z: 6.8, c: '#141414', up: 1, al: 'r' }),
      V(1, 2, 34, 20, '<svg viewBox="0 0 34 20"><path d="M2 11L28 2L29 9L4 18Z" fill="{pk2}" stroke="#141414" stroke-width=".45"/><path d="M2 11Q1 16 4 18" fill="none" stroke="#141414" stroke-width=".45"/>' +
        '<text x="15" y="12.6" text-anchor="middle" transform="rotate(-19 15 10)" style="font-family:\'Wax F Archivo Narrow\';font-weight:600;font-size:4.8px" fill="{pk}" data-fit="22">{PF}</text></svg>'),
      V(38, 100, 60, 30, '<svg viewBox="0 0 60 30"><path d="M2 18L56 4L58 17L5 28Z" fill="{pk}" stroke="#141414" stroke-width=".5"/><path d="M56 4Q60 2 59 8" fill="none" stroke="#141414" stroke-width=".5"/>' +
        '<text x="32" y="21" text-anchor="middle" transform="rotate(-15 32 17)" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:11px" fill="{pk2}" stroke="#141414" stroke-width=".4" paint-order="stroke" data-fit="40">{TM}</text></svg>'),
      S(8, 100, 50, 18, { c: '#141414', z: 9 })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#7b2b2b' }), sure: 'a' });

  // 1981: a white card, the photograph in a two-line frame of one of the set's colors, a baseball cap at the lower left
  // in that color with the position and the team's name on it, the name in two lines at the lower right, the Topps
  // logo on a baseball over the photograph's corner
  def('topps', 1981, { bg: '#f4f2ec', tex: ['grain'], pal: ['#3f9ad6', '#88c540', '#e8632b', '#d8342d', '#f2c22c', '#8a3a9c'],
    ph: P(6, 5, 88, 113, { b: '0 0 0 .4cqw #141414, 0 0 0 1.4cqw pk, 0 0 0 1.75cqw #141414', f: 'saturate(1) contrast(1) sepia(.05)' }),
    L: [B(4.3, 118, 91.4, 18, { bg: 'pk', sh: 'inset 0 0 0 .35cqw #141414' }),
      V(2, 106, 46, 31, '<svg viewBox="0 0 46 31"><path d="M4 26Q1 10 18 5Q34 1 38 14L39 21Q46 22 44 27Q30 31 8 29Z" fill="{t1}" stroke="#141414" stroke-width=".7"/>' +
        '<path d="M38 21Q30 23 6 25" fill="none" stroke="#141414" stroke-width=".5"/>' +
        '<text x="20" y="15" text-anchor="middle" transform="rotate(-8 20 15)" style="font-family:\'Wax Grot\';font-size:4.2px;letter-spacing:.03em" fill="{i1}" data-fit="28">{PF}</text>' +
        '<text x="21" y="22" text-anchor="middle" transform="rotate(-8 21 21)" style="font-family:\'Wax F Archivo Narrow\';font-weight:700;font-size:8px" fill="{i1}" data-fit="32">{TM}</text></svg>'),
      T('FN', 49, 119.2, 46, 7.4, { f: AN, w: 700, z: 6.6, c: '#141414', up: 1 }), T('LN', 49, 126, 46, 8, { f: AN, w: 700, z: 6.6, c: '#141414', up: 1 }),
      Kk(81, 113.5, 14, 14)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#1f3f78' }), sure: 'a' });

  // 1982: a white card, two thin colored lines down the left of the photograph that turn along its foot, the team's
  // name in heavy capitals and the name under it at the lower right, the position on a tab at the lower left
  def('topps', 1982, { bg: '#f6f4ee', tex: ['grain'], pal: ['#3f7fd0', '#d8342d', '#2f8a46', '#7b3a1f', '#3a4fa8', '#8a3a9c'], pal2: ['#ee8a2e', '#f2c22c', '#d8342d', '#3f9ad6', '#e8632b'],
    ph: P(9.5, 3.5, 86.5, 113, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.02) contrast(1) sepia(.06) brightness(1.02)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140"><path d="M4.4 3.5V124H34" fill="none" stroke="{pk}" stroke-width="1.5"/><path d="M6.9 3.5V121.4H34" fill="none" stroke="{pk2}" stroke-width="1.5"/></svg>', { zi: 0 }),
      B(4, 127.5, 30, 8.5, { bg: 'pk' }), T('PF', 4, 127.5, 30, 8.5, { f: AN, w: 700, z: 4.8, c: '#fff', up: 1, al: 'c' }),
      T('TM', 34, 117.6, 62, 10, { f: 'grot', z: 8.6, c: 'pk2', al: 'r', up: 1 }), T('NM', 34, 127.4, 62, 8.6, { f: AN, w: 700, z: 7.4, c: 'pk', al: 'r', up: 1 }),
      S(30, 84, 52, 22, { c: '#141414', z: 10 }),
      K.K(73, 106, 20, 9)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });

  // 1983: the photograph in a thin colored line, a round second picture at its lower left ringed in the same color,
  // the name in two lines and the position at the lower right on cream, the team's name on a colored bar under them
  def('topps', 1983, { bg: '#f0ead8', tex: ['grain'], pal: ['#2f8a46', '#d8342d', '#3f7fd0', '#7b3a1f', '#e8632b', '#8a3a9c'],
    ph: P(5.5, 4.2, 89, 108, { b: '0 0 0 .6cqw #f9f6ec, 0 0 0 1.1cqw pk', f: 'saturate(1.02) contrast(1) sepia(.06) brightness(1.02)' }),
    L: [B(32, 114, 64, 22, { bg: '#f9f6ec', sh: '0 0 0 .5cqw pk' }), B(32, 127.5, 64, 8.5, { bg: 'pk' }),
      I(4, 91, 47, 45, { s: 'circle', sh: '0 0 0 .8cqw #f9f6ec, 0 0 0 1.5cqw pk', zm: 1.5, pos: '50% 18%', zi: 4 }),
      T('FN', 52, 113.6, 42, 5.6, { f: AN, w: 600, z: 5.6, c: 'pk', up: 1, al: 'r' }), T('LN', 52, 118.4, 42, 6, { f: AN, w: 600, z: 5.6, c: 'pk', up: 1, al: 'r' }),
      T('PF', 52, 123.4, 42, 4.2, { f: AN, w: 600, z: 3.4, c: '#141414', up: 1, al: 'r' }), T('TM', 52, 127.5, 42, 8.5, { f: 'hvy', z: 5.2, c: '#f2d63a', up: 1, al: 'r' }),
      K.K(73, 2.5, 21, 9.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#7b2b2b' }), sure: 'a' });

  // 1984: a white card, the team's name in heavy outlined capitals down the left edge, the photograph beside it, a
  // second, square picture at the lower left on a colored ground, the name and position in color at the lower right
  def('topps', 1984, { bg: '#f6f4ee', tex: ['grain'], pal: ['#8a3a9c', '#d8342d', '#3f7fd0', '#2f8a46', '#e8632b', '#3a4fa8'], pal2: ['#ee8a2e', '#f2c22c', '#3f9ad6', '#88c540'],
    ph: P(17.5, 3.5, 78.5, 105, { b: '0 0 0 .3cqw #141414', f: 'saturate(1.04) contrast(1) sepia(.04)' }),
    L: [V(3, 3, 13, 90, '<svg viewBox="0 0 13 90"><text x="6.5" y="1" style="font-family:\'Wax Heavy\';font-size:12.5px;writing-mode:vertical-rl;text-orientation:upright;letter-spacing:-.04em" fill="{pk}" stroke="#141414" stroke-width=".35" paint-order="stroke" data-fit="88">{TM}</text></svg>'),
      B(4, 94, 33, 42, { bg: 'pk2', sh: '0 0 0 .3cqw #141414' }), I(6.5, 97, 28, 36.5, { zm: 1.4, pos: '50% 15%', sh: '0 0 0 .3cqw #141414' }),
      T('FN', 40, 113, 56, 7, { f: AN, w: 600, z: 6.4, c: 'pk', up: 1 }), T('LN', 40, 120.5, 40, 8, { f: AN, w: 600, z: 6.4, c: 'pk', up: 1 }),
      T('PS', 80, 120.5, 16, 8, { f: AN, w: 600, z: 6.4, c: 'pk', al: 'r', up: 1 }), K.K(77.5, 2.5, 17.5, 8)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#3a4fa8' }), sure: 'a' });

  // 1985: the photograph nearly to the edge in a thin dark line, the team's name in heavy capitals on a slanted
  // colored banner across its lower left, the team's mark in a circle at its lower right, the position over the name
  // in black at the foot
  def('topps', 1985, { bg: '#f6f4ee', tex: ['grain'], pal: ['#3a4fa8', '#d8342d', '#2f8a46', '#e8632b', '#141414', '#8a3a9c'], pal2: ['#e8632b', '#f2d63a', '#f2f2f2', '#d8342d'],
    ph: P(4.2, 3.8, 91.6, 123, { b: '0 0 0 .4cqw #141414', f: 'saturate(1.04) contrast(1.02) sepia(.03)' }),
    L: [V(3, 98, 76, 27, '<svg viewBox="0 0 76 27"><path d="M1 12L73 1L75 16L3 27Z" fill="{pk}" stroke="#141414" stroke-width=".45"/>' +
        '<text x="37" y="20" text-anchor="middle" transform="rotate(-8.6 37 15)" style="font-family:\'Wax Grot\';font-size:13px" fill="{pk2}" data-fit="64">{TM}</text></svg>'),
      B(74, 99, 22, 22, { bg: '#fff', rd: 50, sh: '0 0 0 .5cqw pk, 0 0 0 .8cqw #141414' }), G(77, 102, 16, 16, { kind: 'primary' }),
      T('PS', 50, 125.6, 46, 5, { f: AN, w: 600, z: 4, c: '#141414', al: 'r', up: 1 }), T('NM', 26, 129.6, 70, 8, { f: AN, w: 600, z: 6.6, c: '#141414', up: 1, al: 'r' }),
      K.K(7.5, 5.5, 15, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1986: a black band across the top with the team's name in heavy capitals in its color, white sides and foot, the
  // photograph in a thin dark line, the position in a colored circle at its lower left, the name in widely spaced
  // black capitals along the foot
  def('topps', 1986, { bg: 'linear-gradient(180deg,#121212 0 12.6%,#f6f4ee 12.6% 100%)', tex: ['grain'],
    ph: P(4.4, 18, 91.2, 106, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.04) contrast(1.02) sepia(.03)' }),
    L: [B(0, 12.6, 100, 4.5, { bg: '#121212' }), V(3, 1, 94, 17, '<svg viewBox="0 0 94 17"><text x="47" y="14.6" text-anchor="middle" style="font-family:\'Wax F Anton\';font-size:19px;letter-spacing:.01em" fill="color-mix(in srgb,{t1} 70%,#fff)" data-fit="92">{TM}</text></svg>'),
      B(7.5, 111, 10.5, 10.5, { bg: 'color-mix(in srgb,t1 70%,#fff)', rd: 50, sh: '0 0 0 .4cqw #141414' }), T('PS', 7.5, 111, 10.5, 10.5, { f: AN, w: 700, z: 4.8, c: '#141414', al: 'c' }),
      T('NM', 3, 125.5, 94, 10, { f: 'grot', z: 6, c: '#141414', up: 1, al: 'c', ls: '.22em' }), K.K(77.5, 21.5, 15, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1987: wood grain round the photograph, the team's mark in a circle breaking its top left corner, the name in heavy
  // capitals on a box in a team color at the lower right, the Topps logo on the wood at the lower left
  def('topps', 1987, { bg: 'oak', tex: ['grain'],
    ph: P(6.5, 5.5, 87, 113, { b: '0 0 0 .35cqw #141414', f: 'saturate(1.02) contrast(1.01) sepia(.05)', cp: 'polygon(0 0,100% 0,100% 94%,96% 100%,0 100%)' }),
    L: [B(2, 2, 24, 24, { bg: '#fbf8ef', rd: 50, sh: '0 0 0 .5cqw #141414' }), G(4.5, 4.5, 19, 19, { kind: 'primary' }),
      B(30, 117.5, 64, 15, { bg: 't1', sh: '0 0 0 .45cqw #141414' }), T('FN', 30, 117.5, 64, 7.5, { f: 'hvy', z: 5.4, c: 'i1', up: 1, al: 'c' }), T('LN', 30, 124.6, 64, 7.8, { f: 'hvy', z: 5.8, c: 'i1', up: 1, al: 'c' }),
      K.K(10, 127, 16, 7)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a', note: 'wood grain' });

  // 1988: a white card, the photograph in two thin colored lines, the team's name in large outlined slab-serif
  // capitals across its top, the name in serif capitals on a colored band across its lower right corner
  def('topps', 1988, { bg: '#f6f4ee', tex: ['grain'], pal: ['#d8342d', '#3a4fa8', '#2f8a46', '#e8632b', '#8a3a9c'], pal2: ['#f2d63a', '#3f7fd0', '#e8519a', '#88c540', '#f28a2e'],
    ph: P(6.5, 5, 87, 125, { b: '0 0 0 .3cqw #141414, 0 0 0 1.1cqw pk, 0 0 0 1.4cqw #141414', f: 'saturate(1.06) contrast(1.02)' }),
    L: [V(5, 4, 90, 18, '<svg viewBox="0 0 90 18"><text x="45.8" y="16.4" text-anchor="middle" style="font-family:\'Wax Slab\';font-size:15.5px" fill="#141414" stroke="#141414" stroke-width=".6" data-fit="86">{TM}</text><text x="45" y="15.6" text-anchor="middle" style="font-family:\'Wax Slab\';font-size:15.5px" fill="{t1}" stroke="#141414" stroke-width=".55" paint-order="stroke" data-fit="86">{TM}</text></svg>'),
      V(48, 92, 47, 40, '<svg viewBox="0 0 47 40" preserveAspectRatio="none"><path d="M47 0V14L15 40H0Z" fill="{pk2}" stroke="#141414" stroke-width=".4"/>' +
        '<text x="29" y="27" text-anchor="middle" transform="rotate(-50 29 22)" style="font-family:\'Wax F Bitter\',Georgia,serif;font-weight:800;font-size:6.6px" fill="#141414" data-fit="44">{NM}</text></svg>', { zi: 3 }),
      K.K(11, 121, 14, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#d8342d' }), sure: 'a' });

  // 1989: a white card, the photograph in a thin colored frame with a rounded top left corner, the team's name in its
  // own script over a curved band in a second color carrying the name in heavy white capitals at the foot
  def('topps', 1989, { bg: '#f6f4ee', tex: ['grain'], pal: ['#e8a42c', '#3a4fa8', '#d8342d', '#2f8a46', '#8a3a9c'], pal2: ['#e8632b', '#3fb3d6', '#d8342d', '#3a4fa8', '#2f8a46'],
    ph: P(6.5, 5.5, 87, 120, { b: '0 0 0 .5cqw #fbf9f2, 0 0 0 1.2cqw pk', f: 'saturate(1.04) contrast(1.01) sepia(.04)', br: '9cqw 0 0 0' }),
    L: [V(14, 104, 84, 34, '<svg viewBox="0 0 84 34"><path d="M2 22Q42 12 82 30L80 34.5Q42 20.5 4 30.5Z" fill="{pk}" stroke="#141414" stroke-width=".35"/><path d="M2 20Q42 10 82 27L81 32Q42 17 4 28Z" fill="{pk2}" stroke="#141414" stroke-width=".35"/>' +
        '<defs><path id="b89" d="M5 26Q42 16 80 30"/></defs><text style="font-family:\'Wax Grot\';font-size:6.4px;letter-spacing:.03em" fill="#fff"><textPath href="#b89" startOffset="50%" text-anchor="middle" data-fit="70">{NM}</textPath></text>' +
        '<text x="80" y="12" text-anchor="end" style="font-family:\'Wax F Kaushan Script\';font-size:13px" fill="{pk2}" stroke="{pk}" stroke-width="1.1" paint-order="stroke" transform="rotate(-6 80 12)" data-fit="66">{tm}</text></svg>', { zi: 3 }),
      K.K(14.5, 13, 14, 6.5)],
    bk: bk('gray', { st: '#d6cbaa', hd: '#3a4fa8' }), sure: 'a' });
})(typeof window !== 'undefined' ? window : globalThis);
