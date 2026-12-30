// Wisecrackers: the drawings (all SVG text). WiseArt.char(look, color, mood): a snack with a face, in 0 0 100 112;
// WiseArt.cheese(mood): the Big Cheese, who hosts; WiseArt.cracker(): the big cracker a punchline is printed on.
(function () {
  'use strict';
  var K = '#2a1410', LOOKS = [], uid = 0;
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function c(x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (e || '') + '/>'; }
  var O = ' stroke="' + K + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"';
  function holes(l, f) { return l.map(function (h) { return c(h[0], h[1], 1.7, f || '#a8641f'); }).join(''); }
  // a scalloped edge round a box (n bumps to a side) or round a circle
  function scallopBox(x, y, w, h, n) { var d = 'M' + x + ' ' + y, i, s = w / n, t = h / n, r = s / 2 * 1.06, q = t / 2 * 1.06; for (i = 1; i <= n; i++) d += 'A' + r + ' ' + r + ' 0 0 1 ' + (x + s * i) + ' ' + y; for (i = 1; i <= n; i++) d += 'A' + q + ' ' + q + ' 0 0 1 ' + (x + w) + ' ' + (y + t * i); for (i = 1; i <= n; i++) d += 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - s * i) + ' ' + (y + h); for (i = 1; i <= n; i++) d += 'A' + q + ' ' + q + ' 0 0 1 ' + x + ' ' + (y + h - t * i); return d + 'Z'; }
  function scallopRound(cx, cy, r, n) { var d = '', a, i, k = 2 * Math.PI / n, b = r * k / 2 * 1.08; for (i = 0; i <= n; i++) { a = i * k; var x = (cx + Math.cos(a) * r).toFixed(1), y = (cy + Math.sin(a) * r).toFixed(1); d += i ? 'A' + b.toFixed(1) + ' ' + b.toFixed(1) + ' 0 0 1 ' + x + ' ' + y : 'M' + x + ' ' + y; } return d + 'Z'; }

  // body, where the face sits (x, y, size), where the arms start (left x, right x, y), where the legs start
  LOOKS = [
    { b: p(scallopBox(22, 20, 56, 56, 6), '#f6cf7e', O) + p('M27 27h46v8H27z', '#fff', ' opacity=".28"') + holes([[32, 30], [50, 28], [68, 30], [30, 68], [50, 71], [70, 68]]), f: [50, 47, 1], a: [19, 81, 52], l: 78 },
    { b: p(scallopRound(50, 48, 28, 18), '#eebb5c', O) + c(50, 48, 23, 'none', ' stroke="#d9983a" stroke-width="2"') + holes([[50, 26], [36, 31], [64, 31], [31, 62], [69, 62], [50, 70]]), f: [50, 47, 1], a: [19, 81, 52], l: 77 },
    { b: '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path id="z" d="M37 76 66 41C78 24 59 13 50 27 41 13 22 24 34 41L63 76M28 62c-9-16-9-34 5-42M72 62c9-16 9-34-5-42" stroke="' + K + '" stroke-width="17"/><path d="M37 76 66 41C78 24 59 13 50 27 41 13 22 24 34 41L63 76M28 62c-9-16-9-34 5-42M72 62c9-16 9-34-5-42" stroke="#b8672a" stroke-width="10.5"/></g>' + c(50, 50, 19, '#b8672a', O) + [[30, 24], [70, 24], [21, 44], [79, 44], [42, 20], [58, 20], [37, 72], [63, 72]].map(function (h) { return '<rect x="' + (h[0] - 1.6) + '" y="' + (h[1] - 1.6) + '" width="3.4" height="3.4" rx=".8" fill="#fff"/>'; }).join(''), f: [50, 50, .8], a: [15, 85, 50], l: 79 },
    { b: p('M50 13c3 0 5 1 7 4l29 50c3 6 0 11-7 11H21c-7 0-10-5-7-11l29-50c2-3 4-4 7-4z', '#f7b733', O) + p('M50 20 26 62c10-4 14-14 24-42z', '#fff', ' opacity=".25"') + [[34, 71, '#d6502c'], [66, 71, '#6a8f2d'], [50, 26, '#d6502c'], [72, 62, '#d6502c'], [27, 65, '#6a8f2d']].map(function (h) { return c(h[0], h[1], 2, h[2]); }).join(''), f: [50, 53, 1], a: [22, 78, 58], l: 79 },
    { b: p('M26 60c-12-4-12-22 2-24 0-14 18-20 25-10 12-8 28 4 21 17 13 5 8 24-5 23-3 13-20 14-25 5-8 6-19 0-18-11z', '#fff3cf', O) + p('M32 42c4-8 12-10 16-4M58 34c6-3 12 1 11 7M34 62c3 5 9 6 12 2', 'none', ' stroke="#e6c05a" stroke-width="3" stroke-linecap="round"') + c(28, 52, 4, '#f3d06a'), f: [50, 49, .95], a: [19, 80, 55], l: 77 },
    { b: p('M30 76c-14-10-12-34 4-50 12-12 32-14 38-3 5 10-8 13-12 22-5 11 0 20-8 28-7 7-16 7-22 3z', '#ff9a1f', O) + p('M34 30c8-8 18-12 26-10M27 50c1-6 3-10 6-14', 'none', ' stroke="#ffc861" stroke-width="4" stroke-linecap="round"') + [[33, 66], [44, 70], [40, 26], [60, 28], [28, 44]].map(function (h) { return c(h[0], h[1], 1.8, '#d96a00'); }).join(''), f: [44, 48, .92], a: [18, 66, 56], l: 78 },
    { b: p('M36 16c-1-10 29-10 28 0l2 54c1 12-33 12-32 0z', '#d9933f', O) + p('M40 22c6-4 14-4 20 0M39 72c6 4 16 4 22 0', 'none', ' stroke="#f3c57d" stroke-width="4" stroke-linecap="round"') + [[42, 14], [54, 11], [60, 17], [42, 66], [58, 68]].map(function (h) { return '<ellipse cx="' + h[0] + '" cy="' + h[1] + '" rx="2.2" ry="1.3" fill="#fff6dc" transform="rotate(30 ' + h[0] + ' ' + h[1] + ')"/>'; }).join(''), f: [50, 42, .9], a: [32, 68, 50], l: 78 },
    { b: p('M36 21h28c5 0 7 2 10 6l9 15c3 5 3 8 0 13l-9 15c-3 4-5 6-10 6H36c-5 0-7-2-10-6l-9-15c-3-5-3-8 0-13l9-15c3-4 5-6 10-6z', '#fbe3ab', O) + p('M37 27h26l6 6H31z', '#fff', ' opacity=".5"') + holes([[36, 66], [50, 69], [64, 66]], '#c79a52') + p('M20 48h5M75 48h5', 'none', ' stroke="#d9b36b" stroke-width="3" stroke-linecap="round"'), f: [50, 46, 1], a: [18, 82, 53], l: 78 },
    { b: '<rect x="25" y="12" width="50" height="65" rx="6" fill="#c07a37"' + O + '/>' + p('M25 62h50M50 62v15', 'none', ' stroke="#8a4f1c" stroke-width="2.4" stroke-dasharray="3 3"') + '<rect x="29" y="16" width="42" height="7" rx="3" fill="#fff" opacity=".18"/>' + holes([[34, 20], [50, 19], [66, 20], [33, 69], [42, 70], [58, 70], [67, 69]], '#7d4516'), f: [50, 42, 1], a: [22, 78, 50], l: 79 },
    { b: c(50, 48, 30, '#d58a3a', O) + c(50, 48, 25, 'none', ' stroke="#eebb76" stroke-width="2.6"') + [[34, 28, 20], [50, 23, -10], [66, 28, 40], [28, 62, 10], [72, 62, -30], [40, 71, 0], [61, 71, 25]].map(function (h, i) { return '<ellipse cx="' + h[0] + '" cy="' + h[1] + '" rx="2.7" ry="1.6" fill="' + (i % 2 ? '#2a1c14' : '#fff4d8') + '" transform="rotate(' + h[2] + ' ' + h[0] + ' ' + h[1] + ')"/>'; }).join('') + c(50, 48, 18, '#e9ad62'), f: [50, 47, .92], a: [18, 82, 53], l: 78 },
    { b: p(scallopRound(50, 47, 28, 12), '#fffaf0', O) + '<path d="M22 56h56v15c-14 9-42 9-56 0z" fill="#20402f"' + O + '/>' + [[38, 27], [50, 24], [62, 27], [31, 38], [69, 38]].map(function (h) { return c(h[0], h[1], 2.4, '#e9ddc4'); }).join(''), f: [50, 43, .92], a: [18, 82, 56], l: 77 },
    { b: p('M17 40c2-20 24-28 42-24 20 4 28 18 24 34-4 18-24 28-42 24C24 70 15 58 17 40z', '#ffd85c', O) + p('M24 34c12-7 40-8 54 2M20 50c14 7 44 8 60 1M28 65c12 5 28 5 40-1', 'none', ' stroke="#e9ac22" stroke-width="3" stroke-linecap="round"'), f: [50, 45, 1], a: [16, 83, 52], l: 76 }
  ];

  // Faces. Eyes are big and a little uneven; the lids and the mouth carry the mood.
  function face(f, m, col) {
    var s = '', blink = ' class="wk-e"';
    var eyes = { idle: [6.8, 7.4, 1, 1], happy: [7.2, 7.6, 0, -1], win: [8, 8.4, 0, -2], sad: [7, 7.2, 0, 2.4], shock: [8.6, 9.2, 0, 0], think: [6.6, 7.4, 2, -3], sleep: [6.8, 7, 0, 0], smug: [6.8, 7.4, 2, 1] }[m] || [6.8, 7.4, 1, 1];
    s += '<g' + blink + '>';
    if (m === 'sleep') s += p('M-15-6q5 5 10 0M4-6q5 5 10 0', 'none', ' stroke="' + K + '" stroke-width="3" stroke-linecap="round"');
    else {
      s += c(-8.6, -6, eyes[0], '#fff', ' stroke="' + K + '" stroke-width="2.6"') + c(8.8, -6.6, eyes[1], '#fff', ' stroke="' + K + '" stroke-width="2.6"');
      s += c(-8.6 + eyes[2] * 1.1, -6 + eyes[3] * .8, m === 'shock' ? 1.9 : 3, K) + c(8.8 + eyes[2] * 1.1, -6.6 + eyes[3] * .8, m === 'shock' ? 1.9 : 3.2, K);
      if (m !== 'shock') s += c(-7.4 + eyes[2] * 1.1, -7.2 + eyes[3] * .8, 1, '#fff') + c(10 + eyes[2] * 1.1, -7.9 + eyes[3] * .8, 1, '#fff');
      if (m === 'sad') s += p('M-17-15 -4-19M17-15 4-19', 'none', ' stroke="' + K + '" stroke-width="3" stroke-linecap="round"');
      if (m === 'smug') s += p('M-16-8.5h15M1.5-9h15', 'none', ' stroke="' + K + '" stroke-width="3.4" stroke-linecap="round"');
    }
    s += '</g>';
    s += { idle: p('M-6 6q6 5 12 0', 'none', ' stroke="' + K + '" stroke-width="3" stroke-linecap="round"'),
      happy: p('M-9 5h18q-1 11-9 11T-9 5z', '#7a1420', ' stroke="' + K + '" stroke-width="2.6" stroke-linejoin="round"') + p('M-4.6 13.6q4.6-4 9.2 0-4.6 4-9.2 0z', '#ff7b7b'),
      win: p('M-11 4h22q-1 14-11 14T-11 4z', '#7a1420', ' stroke="' + K + '" stroke-width="2.6" stroke-linejoin="round"') + p('M-9.4 5h18.8l-1 3h-16.800z', '#fff') + p('M-5.6 15q5.600-5 11.200 0-5.600 4.400-11.200 0z', '#ff7b7b'),
      sad: p('M-6 11q6-7 12 0', 'none', ' stroke="' + K + '" stroke-width="3" stroke-linecap="round"') + p('M-15 2c-3 4-3 7 0 7s3-3 0-7z', '#66c7ff', ' stroke="' + K + '" stroke-width="1.4"'),
      shock: '<ellipse cx="0" cy="9.500" rx="4.600" ry="6" fill="#7a1420" stroke="' + K + '" stroke-width="2.600"/>',
      think: p('M-4 8h9', 'none', ' stroke="' + K + '" stroke-width="3" stroke-linecap="round"'),
      sleep: '<ellipse cx="0" cy="7" rx="3" ry="2.400" fill="#7a1420" stroke="' + K + '" stroke-width="2.200"/>',
      smug: p('M-6 7q8 4 12-3', 'none', ' stroke="' + K + '" stroke-width="3" stroke-linecap="round"') }[m] || '';
    s += c(-15.500, 4.500, 2.800, '#ff6d5a', ' opacity=".55"') + c(15.500, 4.500, 2.800, '#ff6d5a', ' opacity=".55"');
    return '<g transform="translate(' + f[0] + ' ' + f[1] + ') scale(' + f[2] + ')">' + s + '</g>';
  }
  function limbs(L, col, m) {
    var y = L.l, a = L.a, up = m === 'happy' || m === 'win', st = ' stroke="' + K + '" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    var shoe = function (x, s) { return '<path d="M' + x + ' 101c' + 3 * s + '-1 ' + 5 * s + ' 1 ' + 8 * s + ' 3 ' + 3 * s + ' 2 ' + 3 * s + ' 5 ' + 1 * s + ' 5h' + -11 * s + 'c' + -2 * s + ' 0 ' + -2 * s + '-7 ' + 2 * s + '-8z" fill="' + col + '" stroke="' + K + '" stroke-width="2.800" stroke-linejoin="round"/><path d="M' + (x - s) + ' 109h' + 11 * s + '" stroke="#fff" stroke-width="1.800"/>'; };
    var legs = '<path d="M42 ' + (y - 3) + 'v' + (103 - y) + 'M58 ' + (y - 3) + 'v' + (103 - y) + '"' + st + '/>' + shoe(42, -1) + shoe(58, 1);
    var hand = function (x, y2) { return c(x, y2, 4.600, col, ' stroke="' + K + '" stroke-width="2.600"'); };
    var arms = m === 'think' ? '<path d="M' + a[0] + ' ' + a[2] + 'q-8 9 -3 16M' + a[1] + ' ' + a[2] + 'q10 2 2 13"' + st + '/>' + hand(a[0] - 3, a[2] + 17) + hand(a[1] + 1, a[2] + 14)
      : up ? '<g class="wk-a"><path d="M' + a[0] + ' ' + a[2] + 'q-10-4 -9-18M' + a[1] + ' ' + a[2] + 'q10-4 9-18"' + st + '/>' + hand(a[0] - 9, a[2] - 20) + hand(a[1] + 9, a[2] - 20) + '</g>'
      : m === 'shock' ? '<path d="M' + a[0] + ' ' + a[2] + 'q-9 2 -13-6M' + a[1] + ' ' + a[2] + 'q9 2 13-6"' + st + '/>' + hand(a[0] - 13, a[2] - 8) + hand(a[1] + 13, a[2] - 8)
      : '<path d="M' + a[0] + ' ' + a[2] + 'q-9 6 -6 17M' + a[1] + ' ' + a[2] + 'q9 6 6 17"' + st + '/>' + hand(a[0] - 6, a[2] + 19) + hand(a[1] + 6, a[2] + 19);
    return legs + arms;
  }
  function hat(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path d="M-13 0c-1-8-1-16 1-23 7-3 17-3 24 0 2 7 2 15 1 23z" fill="#2f2350"' + O + '/><path d="M-13-6q13 4 26 0v6h-26z" fill="#e8402a"' + O + '/><path d="M-22-1c12 5 32 5 44 0 2 4-3 7-22 7s-24-3-22-7z" fill="#2f2350"' + O + '/></g>'; }
  function char(look, col, mood, o) {
    o = o || {}; var L = LOOKS[((look | 0) % LOOKS.length + LOOKS.length) % LOOKS.length]; mood = mood || 'idle';
    return '<svg class="wk wk-' + mood + '" viewBox="0 ' + (o.hat ? -26 : 0) + ' 100 ' + (o.hat ? 138 : 112) + '" aria-hidden="true">' + limbs(L, col || '#e8402a', mood) + '<g class="wk-b">' + L.b + face(L.f, mood, col) + (o.hat ? hat(L.f[0], look === 6 ? 8 : 17, 1) : '') + '</g></svg>';
  }

  // The Big Cheese: a wedge with a hat, a monocle and opinions
  function cheese(mood) {
    var m = mood || 'idle', pt = m === 'point', open = m === 'talk' || m === 'happy' || pt;
    return '<svg class="bc bc-' + m + '" viewBox="0 0 160 190" aria-hidden="true"><g stroke="' + K + '" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M62 146v26M94 146v26" fill="none"/><path d="M62 172c-10-3-18 1-19 7h24zM94 172c10-3 18 1 19 7H89z" fill="#2f2350"/>' +
      '<path class="bc-l" d="' + (pt ? 'M24 104q-20-4-24-22' : 'M24 104q-18 10-12 34') + '" fill="none"/><path class="bc-r" d="M136 100q18-4 16-28" fill="none"/>' +
      (pt ? '<g class="bc-c"><path d="M4 86-34 34" stroke-width="6" stroke="#8a4f1c" fill="none"/><circle cx="-1" cy="79" r="7" fill="#fff"/></g>' : '<path d="M12 132l-3 46" stroke-width="6" stroke="#8a4f1c"/><circle cx="12" cy="136" r="7" fill="#fff"/>') + '<circle cx="152" cy="68" r="7" fill="#fff"/>' +
      '<g class="bc-b"><path d="M20 92 128 60c8-2 14 2 14 10v68c0 6-4 10-10 10H30c-6 0-10-4-10-10z" fill="#ffc72c"/><path d="M20 92 128 60c8-2 14 2 14 10l-122 24z" fill="#ffe07a"/>' +
      '<g fill="#e39a00" stroke-width="3.400"><path d="M20 118a9 9 0 0 1 0 18z"/><circle cx="126" cy="130" r="7"/><ellipse cx="112" cy="77" rx="8" ry="4" transform="rotate(-14 112 77)"/><circle cx="46" cy="138" r="5"/></g>' +
      '<g class="wk-e"><circle cx="58" cy="106" r="11" fill="#fff"/><circle cx="96" cy="102" r="12" fill="#fff"/><circle cx="' + (m === 'smug' ? 62 : 60) + '" cy="' + (m === 'up' ? 100 : 107) + '" r="4.600" fill="' + K + '" stroke="none"/><circle cx="' + (m === 'smug' ? 100 : 98) + '" cy="' + (m === 'up' ? 96 : 103) + '" r="4.800" fill="' + K + '" stroke="none"/></g>' +
      '<circle cx="96" cy="102" r="17" fill="none" stroke="#c98a00" stroke-width="4"/><path d="M112 108q8 12 2 28" fill="none" stroke="#c98a00" stroke-width="2.600"/>' +
      '<path d="M44 90q10-7 20-2M84 82q12-8 24-1" fill="none"/>' +
      (open ? '<path d="M66 129q11 3 22-1 0 15-11 15t-11-14z" fill="#7a1420" stroke-width="3.600"/>' : '<path d="M66 134q11 6 22-1" fill="none"/>') +
      '<path d="M76 123c-6-6-14-4-18 2-4 5-10 5-14 2 3 9 14 12 22 8 5-2 8-5 10-9 3 4 6 6 11 7 8 3 18-2 21-11-4 3-10 3-14-1-5-5-13-5-18 2z" fill="#5a2f14" stroke-width="3.200"/>' +
      '<g transform="translate(66 72) rotate(-15) scale(1.700)"><path d="M-13 0c-1-10-1-20 1-28 7-3 17-3 24 0 2 8 2 18 1 28z" fill="#2f2350" stroke-width="2.700"/><path d="M-13-7q13 4 26 0v7h-26z" fill="#e8402a" stroke-width="2.700"/><path d="M-23-1c12 5 34 5 46 0 2 4-3 7-23 7s-25-3-23-7z" fill="#2f2350" stroke-width="2.700"/></g>' +
      '</g></g></svg>';
  }
  // The big cracker behind a punchline, stretched to the box it is given: its edge is a mask, so the bumps stay round
  function crackerBg(w, h) {
    var n = Math.max(6, Math.round(w / 34)), k = Math.max(4, Math.round(h / 34)), s = w / n, t = h / k, d = 'M0 0', i;
    for (i = 1; i <= n; i++) d += 'A' + s * .56 + ' ' + s * .5 + ' 0 0 1 ' + s * i + ' 0'; for (i = 1; i <= k; i++) d += 'A' + t * .5 + ' ' + t * .56 + ' 0 0 1 ' + w + ' ' + t * i;
    for (i = 1; i <= n; i++) d += 'A' + s * .56 + ' ' + s * .5 + ' 0 0 1 ' + (w - s * i) + ' ' + h; for (i = 1; i <= k; i++) d += 'A' + t * .5 + ' ' + t * .56 + ' 0 0 1 0 ' + (h - t * i);
    var g = 'cg' + (++uid), dots = '', cx = Math.max(4, Math.round(w / 90)), x;
    for (i = 0; i < cx; i++) { x = w * (i + .5) / cx; dots += c(x, h * .07, h * .012 + 2, '#b06a22') + c(x, h * .93, h * .012 + 2, '#b06a22'); }
    return '<svg class="ck-bg" viewBox="' + [-20, -20, w + 40, h + 40].join(' ') + '" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="' + g + '" cx=".42" cy=".36" r=".82"><stop offset="0" stop-color="#ffe2a3"/><stop offset=".6" stop-color="#f7c96f"/><stop offset="1" stop-color="#dc9a3d"/></radialGradient></defs><path d="' + d + 'Z" fill="url(#' + g + ')" stroke="' + K + '" stroke-width="' + Math.max(5, h * .022) + '" stroke-linejoin="round"/>' + dots + '</svg>';
  }
  function slice(col) { return '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M6 12q0-6 6-6h36q6 0 6 6v36q0 6-6 6H12q-6 0-6-6z" fill="' + (col || '#ffc72c') + '" stroke="' + K + '" stroke-width="3.600"/><circle cx="18" cy="19" r="5" fill="#e39a00"/><circle cx="42" cy="40" r="6" fill="#e39a00"/><circle cx="42" cy="17" r="3" fill="#e39a00"/><circle cx="18" cy="43" r="3.400" fill="#e39a00"/></svg>'; }
  function logo(o) {
    o = o || {}; var t = 'CRACKERS', x = 0, W = [61, 65, 65, 61, 67, 58, 65, 57], s = '';
    t.split('').forEach(function (ch, i) { var y = [6, -5, 4, -4, 5, -6, 3, -3][i], r = [-7, 4, -3, 5, -4, 6, -5, 7][i]; s += '<g transform="translate(' + (x + W[i] / 2 + 8) + ' ' + (150 + y) + ') rotate(' + r + ')"><g class="lg" style="--i:' + i + '"><text class="s" text-anchor="middle">' + ch + '</text><text text-anchor="middle">' + ch + '</text></g></g>'; x += W[i]; });
    return '<svg class="wlogo" viewBox="-6 0 ' + (x + 28) + ' 178" role="img" aria-label="Wisecrackers"><g transform="translate(' + (x / 2 + 8) + ' 58) rotate(-4)"><path d="M-112-40Q0-56 112-40L122 14Q0 0-122 14z" fill="#119c94" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/><text class="w" text-anchor="middle" y="0">WISE</text></g>' + s + '</svg>';
  }
  window.WiseArt = { char: char, cheese: cheese, crackerBg: crackerBg, slice: slice, logo: logo, looks: LOOKS.length, hat: hat, K: K };
})();
