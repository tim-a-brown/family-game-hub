// Weigh Off: the drawings (all SVG text). WeighArt.char(look, color, mood): a player, one of twelve heavy things with a
// ring to hang by on top (50, 9) and a hook underneath, in 0 0 100 100 with the feet at the bottom; host(mood): Half-Ton
// Hal, the walrus strongman; beam(W, h, no): the scale's beam, W units long, its ten notches numbered (see below).
// How they are drawn (Tim, 2026-12-31: "improve on the walrus and weight designs to make them look more professional too"):
// one heavy outline around everything and a thinner one inside; light from the upper left, so each body has a lit rim there
// and a shade that follows its own edge at the lower right (solid()); arms and legs are tubes in the body's color with white
// gloves and boots, thick enough to read on a hook across a room (limb()).
(function () {
  'use strict';
  var K = '#1b1836', O = ' stroke="' + K + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"', uid = 0;
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x == null ? O : x) + '/>'; }
  function c(x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (e == null ? O : e) + '/>'; }
  function r(x, y, w, h, q, f, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + q + '" fill="' + f + '"' + (e == null ? O : e) + '/>'; }
  function el(x, y, a, b, f, e) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (e == null ? O : e) + '/>'; }
  function ln(d, col, w, o) { return '<path d="' + d + '" fill="none" stroke="' + (col || K) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function sw(w) { return ' stroke="' + K + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function mix(h, k, to) { var a = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }), b = to === undefined ? [27, 24, 54] : [255, 255, 255]; return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(''); }
  // A darker shade of a color, as a painter would mix it: its hue leans toward violet and it keeps its strength, never graying out
  function shade(h, k) {
    var a = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }), M = Math.max.apply(0, a), N = Math.min.apply(0, a), D = M - N, L = (M + N) / 2, S = D ? D / (1 - Math.abs(2 * L - 1)) : 0, H = !D ? 265 : M === a[0] ? 60 * ((a[1] - a[2]) / D) : M === a[1] ? 60 * ((a[2] - a[0]) / D + 2) : 60 * ((a[0] - a[1]) / D + 4);
    H = (H + 360) % 360; var t = ((265 - H + 540) % 360) - 180; H = (H + (t < 0 ? -1 : 1) * Math.min(Math.abs(t), 34 * k) + 360) % 360; S = D ? Math.min(1, S * (1 - k * .62)) : .12; L *= 1 - k;
    var C = (1 - Math.abs(2 * L - 1)) * S, X = C * (1 - Math.abs(H / 60 % 2 - 1)), m = L - C / 2, v = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][Math.floor(H / 60) % 6];
    return '#' + v.map(function (z) { return ('0' + Math.round((z + m) * 255).toString(16)).slice(-2); }).join('');
  }
  // One solid thing: its color, a shade along its lower right edge, what is painted on it, a lit rim along its upper left, and
  // the heavy outline. d: its shape; s: how deep the shade; w: the outline
  function solid(d, q, dk, on, s, w) {
    var id = 'so' + (++uid), z = s == null ? 7 : s;
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')"><path d="' + d + '" fill="' + dk + '"/><path d="' + d + '" fill="' + q + '" transform="translate(' + -z + ' ' + -z * .8 + ')"/>' + (on || '') +
      (z ? '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + (z * .42).toFixed(1) + '" opacity=".5" transform="translate(' + (z * .62).toFixed(1) + ' ' + (z * .66).toFixed(1) + ')"/>' : '') + '</g><path d="' + d + '" fill="none"' + sw(w || 4.2) + '/>';
  }
  // An arm or a leg: a tube along a bend from one point to another
  function limb(x0, y0, cx, cy, x1, y1, col, w) { var d = 'M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1; return ln(d, K, w + 5) + ln(d, col, w); }
  // A white glove. a: which way the arm points (degrees, 0 is up); k: open, fist, or point; f: -1 the thumb is on the other side
  var GL = {
    open: 'M-5.2 4.4C-7.6 1-8.2-2.4-7.4-5.4-7-8-3.8-8-3.6-5.6-3.8-9.4-2.6-11.6-.4-11.6S3-9.6 2.8-6.6C3.6-9.4 7.2-9 7 -5.8 6.8-2.2 6.600 1.200 4.8 4.400 2.400 6-2.800 6-5.200 4.400z',
    fist: 'M-5.4 4.6C-8 2.400-8.200-3.400-5.400-6 -2.600-8.400 3.400-8.400 5.800-5.800 8.200-3 7.600 2.400 5.200 4.600 2.600 6.200-2.800 6.200-5.400 4.600z',
    point: 'M-5.4 4.6C-8 2.400-8-2.600-5.400-5 -4.800-5.600-4.200-6-3.400-6.200L-3.800-14C-3.800-17.600 1.400-17.600 1.600-14L2-6.200C6.400-6 8.200-1.200 5.200 4.600 2.600 6.200-2.800 6.200-5.400 4.600z'
  };
  function glove(x, y, a, k, f, s, q, cf) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + (s || 1) * (f || 1) + ' ' + (s || 1) + ')">' + (k === 'open' ? p('M-6 1C-10.500 0-12.500-3.500-10.800-5.200-9-6.800-6.500-4.500-5-2z', q || '#fffaf0', sw(q ? 2.4 : 3.2)) : '') + p(GL[k || 'fist'], q || '#fffaf0', sw(q ? 2.4 : 3.4)) +
      (k === 'open' ? ln('M-3.400-5.400l.2 3M2.700-6l-.3 3.400', q ? '#6f5877' : '#c9c3d8', 1.5) : ln('M-3.600 1.400C-2-.6 1.400-.8 3.200.2', q ? '#6f5877' : '#c9c3d8', 1.7)) + r(-5.6, 3.600, 11.2, 4.200, 2, cf || '#fffaf0', sw(q ? 2.4 : 3)) + '</g>';
  }
  function boot(x, f, col, dk) { return '<g transform="translate(' + x + ' 0) scale(' + f + ' 1)">' + p('M-4.200 88.500h8.400v3.200c5 .4 8.600 2.600 8.600 7.300H-5z', col, sw(3.6)) + ln('M-3 99H12', dk, 2.4) + '</g>'; }

  // The twelve: each draws itself in its player's color (l lighter, d darker, e darkest). f: where the face goes; a: where the
  // arms start; m: a mouth of its own
  var ST = '#cfd4ea', SD = '#8f96b8';
  var HEAVY = [
    /* kettlebell */ function (q, l, d, e) {
      return { f: [50, 61], a: [21, 62, 79, 62], b: p('M50 13C70 13 78 21 76 33L72 46H60L63 33C64 27 58 25 50 25S36 27 37 33L40 46H28L24 33C22 21 30 13 50 13z', d, sw(4.2)) + ln('M30 30C29 21 38 18 50 18', '#fff', 2.6, .5) +
        solid('M50 37C71 37 83 49 83 65 83 77 77 85 70 88H30C23 85 17 77 17 65 17 49 29 37 50 37z', q, d) }; },
    /* anvil */ function (q, l, d, e) {
      return { f: [57, 42], a: [30, 60, 77, 60], b: solid('M5 23C16 21 25 20 33 20H88V52H72C68 58 68 63 71 68 78 71 84 77 85 88H25C26 77 32 71 40 68 43 63 42 58 38 53 22 50 9 39 5 23z', q, d, '<path d="M0 10h100v19H0z" fill="' + l + '"/><path d="M0 28.500h100" stroke="' + d + '" stroke-width="2"/><path d="M20 82h70v10H20z" fill="' + e + '" opacity=".55"/>', 6) }; },
    /* bowling ball */ function (q, l, d, e) {
      return { f: [50, 65], a: [17, 60, 83, 60], b: solid('M50 15C71 15 87 31 87 52S71 89 50 89 13 73 13 52 29 15 50 15z', q, d, '<path d="M-4 70C20 56 38 84 58 74S88 52 108 60V110H-4z" fill="' + e + '" opacity=".22"/>', 8) +
        el(44, 27, 4.200, 4.800, K, '') + el(57, 24.500, 4.200, 4.800, K, '') + el(53, 35.500, 4.200, 4.400, K, '') + ln('M41.800 30.200q2.200 1.800 4.400 0M54.800 27.700q2.200 1.800 4.400 0M50.800 38.500q2.200 1.700 4.400 0', l, 1.400, .8) + el(28, 34, 4, 7.500, '#fff', ' opacity=".6" transform="rotate(38 28 34)"') }; },
    /* dumbbell, on end */ function (q, l, d, e) {
      return { f: [50, 69], a: [15, 70, 85, 70], b: r(42, 28, 16, 26, 2, ST, sw(4)) + ln('M46 36l8 3M46 42l8 3', SD, 2) +
        solid('M31 14H69L77 21V31L69 38H31L23 31V21z', q, d, ln('M31 14V38M69 14V38', d, 2.200), 4.500) + solid('M25 50H75L86 58V80L75 89H25L14 80V58z', q, d, ln('M25 50V89M75 50V89', d, 2.400), 6.500) }; },
    /* flour sack */ function (q, l, d, e) {
      return { f: [50, 61], a: [17, 64, 83, 64], b: p('M31 16C36 20 40 15 44 18S52 21 56 17 65 20 69 16C72 23 68 29 63 32H37C32 29 28 23 31 16z', l, sw(4)) + ln('M43 24l2 7M57 24l-2 7', d, 2.200) +
        solid('M36 33H64C78 39 86 54 86 70 86 82 81 89 72 89H28C19 89 14 82 14 70 14 54 22 39 36 33z', q, d, '<path d="M66 76l12-3 3 11-12 3z" fill="' + l + '" stroke="' + e + '" stroke-width="1.800" stroke-dasharray="2.600 2"/>' + ln('M24 78q5 2 6 7M38 38q-3 4-8 6M62 38q3 4 8 6', d, 2.400)) + ln('M36 32.500H64', K, 9) + ln('M36 32.500H64', '#d59a4a', 4.600) + ln('M63 33l8 6M63 33l9-1', K, 4.400) }; },
    /* cinder block */ function (q, l, d, e) {
      return { f: [50, 67], a: [13, 68, 87, 68], b: solid('M22 17H78L89 41V89H11V41z', q, d, '<path d="M22 17H78L89 41H11z" fill="' + l + '"/>' + c(20, 52, 1.900, d, '') + c(82, 56, 2.200, d, '') + c(24, 84, 1.700, d, '') + c(76, 83, 2, d, '') + c(17, 72, 1.500, d, ''), 5.500) + ln('M11 41H89', K, 3) +
        p('M29 22H46V35H22.500z', K, sw(2.600)) + p('M54 22H71L77.500 35H54z', K, sw(2.600)) + p('M30 27H46V35H26z', e, '') + p('M54 27H71.500L75 35H54z', e, '') }; },
    /* cannonball */ function (q, l, d, e) {
      return { f: [50, 63], a: [17, 62, 83, 62], b: ln('M57 21Q60 9 72 12T88 7', K, 6.600) + ln('M57 21Q60 9 72 12T88 7', '#d9a25a', 2.800) + '<g class="wo-fz"><path d="M89-6l2.800 7.200 7.200 2.800-7.200 2.800L89 14l-2.800-7.200L79 4l7.200-2.800z" fill="#ffd23f" stroke="#e8402a" stroke-width="2.600" stroke-linejoin="round"/></g>' +
        solid('M50 22C70 22 85 37 85 56S70 90 50 90 15 75 15 56 30 22 50 22z', q, d, null, 8) + p('M39 16H61V26Q50 30 39 26z', e, sw(4)) + el(29, 40, 4, 7.500, '#fff', ' opacity=".6" transform="rotate(38 29 40)"') }; },
    /* pumpkin */ function (q, l, d, e) {
      return { f: [50, 61], a: [11, 62, 89, 62], b: p('M27 30C28 23 25 18 18 15L26 10C34 13 40 20 41 30z', '#3f9a4e', sw(3.800)) + ln('M62 26C68 14 80 18 78 25 76 30 70 27 73 22', K, 5.400) + ln('M62 26C68 14 80 18 78 25 76 30 70 27 73 22', '#3f9a4e', 2.200) +
        solid('M50 29C54 24 66 24 71 28 83 28 91 42 91 58 91 76 82 89 70 88 65 92 54 91 50 89 46 91 35 92 30 88 18 89 9 76 9 58 9 42 17 28 29 28 34 24 46 24 50 29z', q, d, ln('M33 27C21 42 21 74 32 89M67 27C79 42 79 74 68 89', d, 3.200) + ln('M43 27C38 32 37 36 36 40M57 27C62 32 63 36 64 40', d, 2.800)) }; },
    /* safe */ function (q, l, d, e) {
      return { f: [49, 69], a: [10, 64, 90, 64], b: solid('M20 14H80Q90 14 90 24V80Q90 90 80 90H20Q10 90 10 80V24Q10 14 20 14z', q, d, null, 6) + p('M24 21H75Q81 21 81 27V77Q81 83 75 83H24Q18 83 18 77V27Q18 21 24 21z', l, sw(2.800)) +
        c(49, 38, 11.500, ST, sw(3.200)) + ln('M49 29.500v2.500M57.500 38H55M49 46.500V44M40.500 38H43M55 32l-1.700 1.700M43 32l1.700 1.700M55 44l-1.700-1.700M43 44l1.700-1.700', SD, 1.800) + c(49, 38, 4.200, K, '') + ln('M49 38l4.500-6', K, 3) + r(76, 31, 11, 9, 2.500, ST, sw(2.800)) + r(76, 65, 11, 9, 2.500, ST, sw(2.800)) }; },
    /* one ton */ function (q, l, d, e) {
      return { f: [50, 48], a: [19, 58, 81, 58], b: p('M36 15H64L67 27H33z', e, sw(4)) + solid('M31 25H69Q73 25 74 28L89 84Q90 89 85 89H15Q10 89 11 84L26 28Q27 25 31 25z', q, d, null, 6.500) +
        r(25, 71.500, 50, 14.500, 3.500, K, '') + '<text x="50" y="83.700" text-anchor="middle" font-family="Londrina,sans-serif" font-weight="900" font-size="14.500" letter-spacing=".6" fill="' + mix(q, .5, 1) + '">1 TON</text>' }; },
    /* rubber duck */ function (q, l, d, e) {
      return { f: [44, 38], a: [26, 69, 80, 66], b: p('M22 22C15 19 15 12 21 13 21 6 29 5 31 11 35 9 37 12 35 17z', q, sw(3.800)) + solid('M44 13C62 13 71 26 70 39 70 46 67 50 66 54 76 58 84 53 95 48 99 74 86 90 60 90 32 90 14 81 14 65 14 56 20 50 26 47 20 43 16 37 16 30 16 20 28 13 44 13z', q, d, null, 7) +
        p('M56 63C66 57 79 60 83 69 76 79 61 80 53 72z', d, sw(3)) + ln('M62 70q6 3 12-1', e, 2.200), m: p('M27 46C36 50 52 50 61 46 65 53 56 60 44 60S23 53 27 46z', '#ff8a1f', sw(3.400)) + ln('M29 51C38 55 50 55 59 51', '#b8500a', 2.200) + ln('M33 48.500q5 1.400 9 1.600', '#ffd0a0', 1.800) }; },
    /* barrel */ function (q, l, d, e) {
      var B = 'M27 15H73C86 35 86 70 73 90H27C14 70 14 35 27 15z', id = 'so' + (++uid);
      return { f: [50, 57], a: [16, 58, 84, 58], b: solid(B, q, d, ln('M39 14C34 38 34 66 39 91M61 14C66 38 66 66 61 91', d, 2.600) + ln('M26 48q-1 6 0 12M74 44q1 6 0 10', d, 2), 7) + '<clipPath id="' + id + '"><path d="' + B + '"/></clipPath><g clip-path="url(#' + id + ')">' +
        '<path d="M10 24Q50 32 90 24V33.500Q50 41.500 10 33.500zM10 74Q50 82 90 74V83.500Q50 91.500 10 83.500z" fill="' + ST + '"' + sw(3) + '/><path d="M62 28.500Q76 28 90 24V33.500Q76 37 62 38zM62 78.500Q76 78 90 74V83.500Q76 87 62 88z" fill="' + SD + '"/><path d="M10 24Q50 32 90 24M10 33.500Q50 41.500 90 33.500M10 74Q50 82 90 74M10 83.500Q50 91.500 90 83.500" fill="none"' + sw(3) + '/></g>' + ln(B, K, 4.200) + c(28, 32, 1.600, K, '') + c(72, 32, 1.600, K, '') + c(28, 82, 1.600, K, '') + c(72, 82, 1.600, K, '') }; }
  ];
  // Eyes: big, close together, and lidded in the body's own color; brows carry the mood
  function eyes(m, x, y, s, lid) {
    var e = { idle: [0, .6, 0], happy: [0, -.6, 0], win: [0, -1.200, 0], sad: [0, 2.600, .3], shock: [0, 0, 0], think: [2, -3.600, .24], sleep: 0, smug: [2.200, .8, .4], bliss: 0 }[m || 'idle'];
    var g = '<g class="fl-e" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">', big = m === 'shock' ? 1.120 : m === 'win' ? 1.060 : 1;
    if (!e) return g + '<g>' + (m === 'bliss' ? ln('M-17 3Q-10-8-3 3M3 3Q10-8 17 3', K, 4) : ln('M-17-1Q-10 6-3-1M3-1Q10 6 17-1', K, 4)) + '</g></g>';
    g += '<g>' + [-1, 1].map(function (k) {
      var X = 9.300 * k, a = 9 * big, b = 11 * big, id = 'ey' + (++uid), pr = m === 'shock' ? 3 : 5.200;
      return '<clipPath id="' + id + '"><ellipse cx="' + X + '" rx="' + a + '" ry="' + b + '"/></clipPath><ellipse cx="' + X + '" rx="' + a + '" ry="' + b + '" fill="#fff"/><g clip-path="url(#' + id + ')"><ellipse cx="' + X + '" cy="' + (-b * .9).toFixed(1) + '" rx="' + (a * 1.1).toFixed(1) + '" ry="5" fill="#cfc9e2"/>' +
        '<ellipse cx="' + (X - k * 1.500 + e[0]) + '" cy="' + e[1] + '" rx="' + pr + '" ry="' + pr * 1.180 + '" fill="' + K + '"/><circle cx="' + (X - k * 1.500 + e[0] - 1.900) + '" cy="' + (e[1] - 2.400) + '" r="' + (m === 'shock' ? 1.100 : 2) + '" fill="#fff"/><circle cx="' + (X - k * 1.500 + e[0] + 1.800) + '" cy="' + (e[1] + 2.600) + '" r="1" fill="#fff" opacity=".85"/>' +
        (e[2] ? '<g transform="rotate(' + (m === 'sad' ? k * 16 : m === 'smug' ? 0 : -k * 5) + ' ' + X + ' 0)"><rect x="' + (X - 16) + '" y="-22" width="32" height="' + (22 - b + b * 2 * e[2]).toFixed(1) + '" fill="' + (lid || '#999') + '"/><path d="M' + (X - 16) + ' ' + (-b + b * 2 * e[2]).toFixed(1) + 'h32" stroke="' + K + '" stroke-width="3"/></g>' : '') +
        '</g><ellipse cx="' + X + '" rx="' + a + '" ry="' + b + '" fill="none"' + sw(3.200) + '/>';
    }).join('') + '</g></g>';
    return g;
  }
  function brows(m, x, y, col) {
    var d = { happy: 'M-17-15Q-10-20-4-16M4-16Q10-20 17-15', win: 'M-17-17Q-10-23-4-19M4-19Q10-23 17-17', sad: 'M-18-11Q-11-14-5-18M5-18Q11-14 18-11', shock: 'M-16-18Q-10-23-4-19M4-19Q10-23 16-18', think: 'M-17-12L-4-14M4-18Q11-22 17-17', smug: 'M-18-14L-4-12M4-15Q11-21 18-17' }[m]; return d ? '<g transform="translate(' + x + ' ' + y + ')">' + ln(d, col || K, 3.800) + '</g>' : '';
  }
  function grin(d, id) { return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="#6d1230"/><g clip-path="url(#' + id + ')"><path d="M-20-6h40v7.600Q0 5-20 1.600z" fill="#fff"/><ellipse cy="14" rx="8" ry="6" fill="#ff6f7d"/></g><path d="' + d + '" fill="none"' + sw(3.400) + '/>'; }
  function mouth(m, x, y) {
    var id = 'mo' + (++uid), d = { idle: ln('M-8-1Q0 7 8-1', K, 3.600) + ln('M-9.500-2.500l2.500 2M9.500-2.500l-2.500 2', K, 3), happy: grin('M-11-3Q0 1 11-3 11 11 0 11.500-11 11-11-3z', id), win: grin('M-14-4Q0 1 14-4 14 14 0 14.500-14 14-14-4z', id), sad: ln('M-8 6Q0-3 8 6', K, 3.600), shock: el(0, 5, 5.500, 7.500, '#6d1230', sw(3.400)), think: ln('M-6 3Q0-1 7 2', K, 3.600), sleep: el(0, 4, 4, 4.800, '#6d1230', sw(3.200)), smug: ln('M-8 1Q2 8 10-3', K, 3.600) + ln('M8-4.500l4 1.500', K, 3), bliss: grin('M-9-2Q0 1 9-2 9 9 0 9.500-9 9-9-2z', id) }[m] || '';
    return '<g transform="translate(' + x + ' ' + y + ')">' + d + '</g>';
  }
  // The ones with room over the eyes for eyebrows; on the rest they would run into the top edge, and the lids say it instead
  var BROW = [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1];
  // o.crown, o.legs === false (hanging by its ring, legs dangling as they please)
  function char(look, col, m, o) {
    m = m || 'idle'; o = o || {}; var l = mix(col, .4, 1), d = shade(col, .26), dd = shade(col, .5), g = HEAVY[look % 12](col, l, d, dd), a = g.a, up = m === 'win' || m === 'shock', tc = shade(col, .1), W = 5.400;
    // where each hand goes: [x, y, the arm's bend x, y, which way it points, how it is held]
    var L = m === 'win' ? [a[0] - 10, a[1] - 31, a[0] - 20, a[1] - 6, -14, 'fist'] : m === 'shock' ? [a[0] - 12, a[1] - 25, a[0] - 18, a[1], -28, 'open'] : m === 'happy' ? [a[0] - 14, a[1] - 24, a[0] - 18, a[1] - 1, -26, 'open'] : m === 'sleep' || m === 'sad' ? [a[0] - 7, a[1] + 21, a[0] - 12, a[1] + 6, 186, 'fist'] : [a[0] - 4, a[1] + 17, a[0] - 24, a[1] + 8, 108, 'fist'];
    var R = m === 'win' ? [a[2] + 10, a[3] - 31, a[2] + 20, a[3] - 6, 14, 'fist'] : m === 'shock' ? [a[2] + 12, a[3] - 25, a[2] + 18, a[3], 28, 'open'] : m === 'think' ? [g.f[0] + 17, g.f[1] + 20, a[2] + 12, a[3] + 24, -46, 'fist'] : m === 'smug' || m === 'happy' ? [a[2] + 4, a[3] + 17, a[2] + 24, a[3] + 8, -108, 'fist'] : m === 'sleep' || m === 'sad' ? [a[2] + 7, a[3] + 21, a[2] + 12, a[3] + 6, 174, 'fist'] : [a[2] + 8, a[3] + 19, a[2] + 14, a[3] + 5, 170, 'fist'];
    if (m === 'idle') L = [a[0] - 8, a[1] + 19, a[0] - 14, a[1] + 5, 190, 'fist'];
    if (up || m === 'happy') {   // the anvil's horn and the duck's head are where a hand would wave, so theirs go wide of them
      if (look % 12 === 1) { L = [1, 50, 12, 66, -52, L[5]]; if (up) R = [102, 39, 98, 58, 18, R[5]]; }
      if (look % 12 === 10) L = [5, 46, 8, 66, -24, L[5]];
    }
    var fx = g.f[0], fy = g.f[1], tip = m === 'think';
    return '<svg class="hv" viewBox="0 0 100 100" aria-hidden="true"><g class="hv-b">' + ln('M50 84V94Q50 100 56 98', K, 7) + ln('M50 84V94Q50 100 56 98', ST, 3) +
      '<g class="hv-l">' + limb(36, 84, 35, 88, 35, 91, tc, W) + limb(64, 84, 65, 88, 65, 91, tc, W) + boot(35, -1, dd, K) + boot(65, 1, dd, K) + '</g>' +
      '<circle cx="50" cy="9" r="6.200" fill="none" stroke="' + K + '" stroke-width="9.200"/><circle cx="50" cy="9" r="6.200" fill="none" stroke="' + ST + '" stroke-width="3.800"/>' + ln('M45.500 5.200Q47.500 3 50 2.800', '#fff', 1.800) + ln('M50 18V' + (look % 12 === 7 ? 30 : 20), K, 8.600) + ln('M50 17V' + (look % 12 === 7 ? 30 : 20), ST, 3.600) +
      limb(a[0] + 4, a[1], L[2], L[3], L[0], L[1], tc, W) + (tip ? '' : limb(a[2] - 4, a[3], R[2], R[3], R[0], R[1], tc, W)) + g.b +
      '<g>' + [-1, 1].map(function (k) { return el(fx + k * 19, fy + 8, 4.600, 3, m === 'sleep' ? d : '#ff5f6e', ' opacity="' + (up || m === 'happy' ? .5 : .32) + '"'); }).join('') + eyes(m, fx, fy - 6, 1, shade(col, .16)) + (BROW[look % 12] ? brows(m, fx, fy - 6) : '') + (g.m && m !== 'win' && m !== 'shock' ? g.m : g.m ? '<g transform="translate(0 2)">' + g.m + '</g>' : mouth(m, fx, fy + 11)) + '</g>' +
      (tip ? limb(a[2] - 3, a[3], R[2], R[3], R[0], R[1], tc, W) : '') + glove(L[0], L[1], L[4], L[5], 1) + glove(R[0], R[1], R[4], R[5], -1) +
      (m === 'sad' ? '<path d="M' + (fx + 21) + ' ' + (fy - 1) + 'q6 9 0 12-7-3 0-12z" fill="#8fd6ff"' + sw(2.600) + '/>' : '') +
      (o.crown ? p('M31 20L28-3 40 7 50-9 60 7 72-3 69 20z', '#ffd23f', sw(4)) + p('M31 13H69L69 20H31z', '#f0a010', '') + p('M31 20L28-3 40 7 50-9 60 7 72-3 69 20z', 'none', sw(4)) + c(50, 11, 3.800, '#e8402a', sw(2.600)) + c(28, -3, 2.800, '#fff3d6', sw(2.400)) + c(72, -3, 2.800, '#fff3d6', sw(2.400)) + c(50, -9, 2.800, '#fff3d6', sw(2.400)) : '') + '</g></svg>';
  }

  // Half-Ton Hal: a walrus strongman. Big through the chest and light on his feet, with a handlebar moustache to go with the
  // tusks, a champion's belt, and a bowler a size too small
  function host(m) {
    var talk = m === 'talk', up = m === 'up', pt = m === 'point', S = '#a088a6', D = '#6f5877', T = '#cdb8cf', id = 'hl' + (++uid), BODY = 'M95 78C134 78 160 90 161 116 162 148 136 170 95 170S28 148 29 116C30 90 56 78 95 78z', SUIT = 'M50 82L70 78C74 104 116 104 120 78L140 82C146 98 164 104 166 124V176H24V124C26 104 44 98 50 82z';
    function hand(x, y, a, k, f) { return glove(x, y, a, k, f, k === 'fist' ? 2.050 : 2.300, S, '#7a3f1a'); }
    function side(k, t) { return k > 0 ? t : '<g transform="translate(190 0) scale(-1 1)">' + t + '</g>'; }
    // his arms, each one outline from the shoulder to the wrist, drawn for his right side and turned over for the other
    function hip(k) { return side(k, solid('M64 84C34 74 4 90-3 114C-7 132 10 150 26 158L39 141C27 133 25 126 33 120C44 116 56 122 64 124z', S, D, null, 5, 5.200) + ln('M22 98q10-6 20 0', D, 3)); }
    function fist(k) { return side(k, hand(36, 152, 118, 'fist', 1)); }
    function raise(k, a, h) { return side(k, solid(a, S, D, null, 5, 5.200) + ln('M30 95q8-7 17-2', D, 3) + h); }
    var FLEX = 'M66 92C54 70 34 68 27 82L25 62H7C-7 76-13 98-1 109C14 122 46 128 66 122z', WAVE = 'M66 90C50 78 34 82 29 95L25 80 7 82C-6 96-7 114 9 121C28 128 50 128 66 122z', UPON = 'M66 90C50 78 34 82 30 92L23 58 5 61C-7 84-8 112 9 120C28 128 50 128 66 122z';
    // the moustache, from the middle out to two tight curls
    var mst = 'M95 71C103 64 116 65 125 71 133 75 141 72 142 64 142 59 136 58 135 62 133 54 143 49 149 55 157 64 149 79 134 80 119 82 106 79 95 76 84 79 71 82 56 80 41 79 33 64 41 55 47 49 57 54 55 62 54 58 48 59 48 64 49 72 57 75 65 71 74 65 87 64 95 71z', open = talk || up || pt;
    return '<svg class="ih" viewBox="0 0 190 190" aria-hidden="true"><g class="ih-b"><g transform="translate(5.500 13) scale(.94)">' +
      [-1, 1].map(function (k) { return '<g transform="translate(95 0) scale(' + k + ' 1)">' + solid('M8 150H54C56 160 52 170 48 174H14C10 168 8 160 8 150z', S, D, null, 4, 5) + solid('M15 166H46C47 170 48 172 52 173 63 175 69 180 69 188H14C13 180 14 172 15 166z', '#d8432a', '#96271a', '<path d="M10 182.500h64v8H10z" fill="#1b1836"/>', 4, 5) + ln('M24 171h13M24 177h15', '#ffe3b0', 2.600) + '</g>'; }).join('') +
      (up ? raise(1, FLEX, hand(17, 54, 10, 'fist', 1)) + raise(-1, FLEX, hand(17, 54, 10, 'fist', 1)) : hip(1) + (talk ? raise(-1, WAVE, hand(15, 73, -12, 'open', 1)) : pt ? raise(-1, UPON, hand(13, 50, -8, 'point', 1)) : hip(-1))) +
      solid(BODY, S, D, '<clipPath id="' + id + '"><path d="' + SUIT + '"/></clipPath><g clip-path="url(#' + id + ')"><path d="M0 70h190v110H0z" fill="#fff6df"/>' + [94, 113, 132, 151, 170].map(function (y) { return '<path d="M20 ' + (y - 12) + 'Q95 ' + (y + 12) + ' 170 ' + (y - 12) + '" fill="none" stroke="#e8402a" stroke-width="9.500"/>'; }).join('') + '</g>' + ln(SUIT, K, 3.600) + '<path d="M146 60C158 112 142 152 92 172L176 184V60z" fill="#4a1c44" opacity=".25"/>', 0, 5.400) +
      '<clipPath id="' + id + 'b"><path d="' + BODY + '"/></clipPath><g clip-path="url(#' + id + 'b)"><path d="M20 134Q95 156 170 134V152Q95 174 20 152z" fill="#6b3820"' + sw(4) + '/><path d="M20 139Q95 161 170 139M20 147Q95 169 170 147" fill="none" stroke="#c08050" stroke-width="1.800" stroke-dasharray="4 3.500"/></g>' + ln(BODY, K, 5.400) +
      solid('M95 137C107 137 121 140 122 155 121 170 107 172 95 172S69 170 68 155C69 140 83 137 95 137z', '#ffc021', '#d98a12', null, 4, 4.400) + p('M95 144.500l3.400 6.900 7.600 1.100-5.500 5.400 1.300 7.600-6.800-3.600-6.800 3.600 1.300-7.600-5.500-5.400 7.600-1.100z', '#fff3c4', sw(2.600)) +
      (up ? '' : fist(1) + (talk || pt ? '' : fist(-1))) +
      solid('M95 14C125 14 144 33 145 58 146 84 128 100 95 100S44 84 45 58C46 33 65 14 95 14z', S, D, null, 7, 5.400) +
      p('M70 86L64 122C63 130 73 131 76 124L88 90zM120 86L126 122C127 130 117 131 114 124L102 90z', '#fffdf2', sw(4.600)) + ln('M74 93l-5 27M116 93l5 27', '#ddd4b4', 3.200) + p('M115.500 112.500L124.500 111.500 126 122C127 130 117 131 114 124z', '#ffc021', sw(3.600)) +
      (open ? '<g transform="translate(95 97) scale(1.050 1.150)">' + grin('M-12-7Q0-3 12-7 12 9 0 9.500-12 9-12-7z', id + 'c') + '</g>' : '') +
      solid('M95 66C102 58 124 58 131 72 136 86 122 97 109 95 102 94 98 91 95 88 92 91 88 94 81 95 68 97 54 86 59 72 66 58 88 58 95 66z', T, '#a78fac', null, 4, 4.600) + [[69, 87], [76, 90], [83, 89], [121, 87], [114, 90], [107, 89]].map(function (q) { return c(q[0], q[1], 1.600, D, ''); }).join('') +
      solid(mst, '#6b3a26', '#43201a', ln('M86 72C76 69 68 72 62 76M104 72C114 69 122 72 128 76', '#9a6040', 2.600), 0, 4.400) + p('M80 57C80 48 110 48 110 57 110 65 102 71 95 71S80 65 80 57z', '#3a1f3a', sw(4)) + el(90, 55, 4.500, 2.500, '#fff', ' opacity=".6"') +
      el(60, 58, 6.500, 4.200, '#ff6f7d', ' opacity=".4"') + el(130, 58, 6.500, 4.200, '#ff6f7d', ' opacity=".4"') + eyes(up ? 'win' : open ? 'happy' : 'smug', 95, 38, 1.120, S) + '<g transform="translate(95 38)">' + ln(open ? 'M-24-18Q-14-26-4-18M4-18Q14-26 24-18' : 'M-24-14Q-13-19-4-13M4-15Q14-25 24-19', '#43201a', 6.500) + '</g>' +
      '<g transform="rotate(-9 95 12) translate(0 -4)">' + solid('M70 14C68-8 82-14 95-14S122-8 120 14z', '#ffc021', '#d98a12', '<path d="M60 4Q95 12 130 4V20H60z" fill="#e8402a"/><path d="M60 4Q95 12 130 4" fill="none"' + sw(3) + '/>', 5, 5) + solid('M58 14Q95 24 132 14 137 14 136 19 128 27 95 27S62 27 54 19Q53 14 58 14z', '#ffc021', '#d98a12', null, 3, 4.600) + '</g></g></g></svg>';
  }

  // The beam: W long and h high (24 h down to the hooks' ends). x(v) is where a point of the 0 to 100 line is along it,
  // hy where a hook ends. no 'm' marks the notches as how much of each end they are, 100 to 60 percent and back up
  function beam(W, no, s) {
    s = s || 1; var x0 = 9 * s, x1 = W - 9 * s, H = 9 * s, w = .62 * Math.max(.8, s), nw = (x1 - x0) / 10, o = ' stroke="' + K + '" stroke-width="' + w.toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"', h = '', id = 'bm' + (++uid);
    function x(v) { return x0 + (x1 - x0) * v / 100; }
    for (var q = 0; q < 10; q++) {
      var X = x(q * 10 + 5), pw = Math.min(nw * .74, 9.4 * s), t = no === 'm' ? (q < 5 ? 100 - q * 10 : 10 + q * 10) : q + 1, fs = Math.min(6.6 * s, pw * (no === 'm' ? .56 : .9));
      h += '<path d="M' + X.toFixed(2) + ' ' + H + 'v' + (1.7 * s) + 'a' + (1.35 * s) + ' ' + (1.35 * s) + ' 0 1 1 ' + (-1.35 * s) + ' ' + (1.35 * s) + '" fill="none" stroke="' + K + '" stroke-width="' + (1.9 * s) + '" stroke-linecap="round"/><path d="M' + X.toFixed(2) + ' ' + H + 'v' + (1.7 * s) + 'a' + (1.35 * s) + ' ' + (1.35 * s) + ' 0 1 1 ' + (-1.35 * s) + ' ' + (1.35 * s) + '" fill="none" stroke="#c9cfe6" stroke-width="' + (.8 * s) + '" stroke-linecap="round"/>';
      h += '<g class="bm-n" data-q="' + q + '" style="transform-origin:' + X.toFixed(2) + 'px ' + (H * .5) + 'px"><rect class="pl" x="' + (X - pw / 2).toFixed(2) + '" y="' + (.85 * s) + '" width="' + pw.toFixed(2) + '" height="' + (H - 1.7 * s).toFixed(2) + '" rx="' + (1.1 * s) + '" fill="' + (no === 'm' && q > 4 ? '#ffd9c2' : '#fff3d6') + '"' + o + '/><text x="' + X.toFixed(2) + '" y="' + (H * .5 + fs * .36).toFixed(2) + '" font-size="' + fs.toFixed(2) + '" text-anchor="middle" font-family="Londrina,sans-serif" font-weight="900" fill="' + K + '">' + t + '</text></g>';
    }
    return { svg: '<svg class="bm" viewBox="0 0 ' + W + ' ' + (H + 5 * s) + '" style="overflow:visible" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset=".3" stop-color="#f7b52c"/><stop offset="1" stop-color="#c97f14"/></linearGradient></defs>' +
      '<circle cx="' + (3.6 * s) + '" cy="' + H / 2 + '" r="' + (3.2 * s) + '" fill="#e8402a"' + o + '/><circle cx="' + (W - 3.6 * s) + '" cy="' + H / 2 + '" r="' + (3.2 * s) + '" fill="#e8402a"' + o + '/><rect x="' + (5.4 * s) + '" y="0" width="' + (W - 10.8 * s) + '" height="' + H + '" rx="' + (2 * s) + '" fill="url(#' + id + ')"' + o + '/><path d="M' + (8 * s) + ' ' + (1.5 * s) + 'H' + (W - 8 * s) + '" stroke="#fff3c4" stroke-width="' + (.7 * s) + '" stroke-linecap="round" opacity=".8"/>' + h + '</svg>', x: x, w: W, h: H, full: H + 5 * s, hy: H + 3.5 * s, s: s, x0: x0, x1: x1 };
  }
  // The golden slide that runs along the beam, a window in its middle: the number it stops around is the answer. 1.4
  // plates wide; the beam is the middle 9 of its 14 units' height
  function slide() { return '<svg viewBox="0 0 66 70" aria-hidden="true" style="overflow:visible"><path d="M33 2v-8" stroke="' + K + '" stroke-width="7"/>' + p('M20 6c0-20 26-20 26 0z', '#e8402a') + c(16, 9, 5, '#c9cfe6') + c(50, 9, 5, '#c9cfe6') + c(16, 61, 5, '#c9cfe6') + c(50, 61, 5, '#c9cfe6') +
    '<path fill-rule="evenodd" d="M8 5h50q6 0 6 6v48q0 6-6 6H8q-6 0-6-6V11q0-6 6-6zM11 17v36h44V17z" fill="#ffc021"' + O + '/><path d="M8 11h50" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/><path d="M27 70l6-8 6 8z" fill="#e8402a"' + O.replace('3.4', '2.6') + '/></svg>'; }
  // What holds it all up: two old planks, a good deal of tape and a crate. 60 wide, 100 high, the pin at 30, 4
  function stand() { return '<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true"><g vector-effect="non-scaling-stroke">' + p('M25 2l9-1 12 88-10 1z', '#a8672f') + p('M35 1l-9 0L13 90l11 1z', '#c98743') + ln('M28 20l3 24M22 60l2 20M36 34l3 30', '#7d4a1f', 1.4) + p('M18 52l25-5 2 8-26 6z', '#e8e2cf', O.replace('3.4', '2')) + ln('M22 53l1 6M30 51l1 7M38 49l1 7', '#b9b29a', 1.4) + p('M4 86h52l3 13H1z', '#8a5326') + ln('M5 92.5h50', '#5f3614', 1.6) + '</g></svg>'.replace('.500', '.5'); }

  // One stroke of the gears turning behind everything
  function gear(n) { var d = '', i, a, R = 100, q = 82; for (i = 0; i < n; i++) { a = i * 2 * Math.PI / n; [[q, -.5], [R, -.3], [R, .3], [q, .5]].forEach(function (z, k) { var b = a + z[1] * Math.PI / n * 1.1; d += (i || k ? 'L' : 'M') + (100 + Math.cos(b) * z[0]).toFixed(1) + ' ' + (100 + Math.sin(b) * z[0]).toFixed(1); }); } return '<svg viewBox="0 0 200 200" aria-hidden="true"><path fill-rule="evenodd" d="' + d + 'ZM100 38a62 62 0 1 0 .1 0zM100 80a20 20 0 1 1-.1 0z"/><path d="M94 30h12v140H94zM30 94h140v12H30z"/></svg>'; }

  function logo() {
    return '<svg class="tlogo" viewBox="-24 -6 612 300" role="img" aria-label="Weigh Off"><path d="M280-20V60" stroke="#1b1836" stroke-width="16"/><path d="M280-20V60" stroke="#c9cfe6" stroke-width="6" stroke-dasharray="12 8"/><g class="tl-b">' +
      '<path d="M52 66v40M508 66v26" stroke="#1b1836" stroke-width="10"/><rect x="20" y="52" width="520" height="24" rx="12" fill="#f7b52c" stroke="#1b1836" stroke-width="8"/><circle cx="280" cy="64" r="22" fill="#e8402a" stroke="#1b1836" stroke-width="8"/><circle cx="280" cy="64" r="7" fill="#1b1836"/>' +
      '<g class="tl-w"><text class="b" x="154" y="196" text-anchor="middle">WEIGH</text><text x="154" y="184" text-anchor="middle">WEIGH</text></g><g class="tl-f"><text class="b o" x="466" y="234" text-anchor="middle">OFF</text><text class="o" x="466" y="222" text-anchor="middle">OFF</text></g></g></svg>';
  }
  window.WeighArt = { char: char, host: host, beam: beam, slide: slide, stand: stand, gear: gear, logo: logo, looks: 12, K: K };
})();
