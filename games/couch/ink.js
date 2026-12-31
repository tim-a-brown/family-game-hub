// The pen both couch games' characters are drawn with, so they share one finish: a thin outline in a deep shade of each thing's own color, light from the upper left,
// tubes for arms and legs, white gloves, and big lidded eyes. CouchInk(K, {eye}): K the outline's color, eye the class
// that blinks. Hands back SVG text makers (weighoff/art.js and wisecrackers/art.js draw with them).
(function () {
  'use strict';
  var uid = 0;   // (one count for every pen, so no two drawings on a page share a clip)
  window.CouchInk = function (K, o) {
  o = o || {}; var EDGE = {}, O = ' stroke="' + K + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"', INK = [1, 3, 5].map(function (i) { return parseInt(K.substr(i, 2), 16); });
  // A shape's outline is a deep shade of its own color, never one black for everything
  function edge(f) { return f.charAt(0) !== '#' || f.length !== 7 ? K : EDGE[f] || (EDGE[f] = pale(f) ? K : mix(shade(f, .52), .62)); }
  function pale(f) { var a = [1, 3, 5].map(function (i) { return parseInt(f.substr(i, 2), 16); }); return Math.min.apply(0, a) > 185; }
  function rim(f, x) { return x.replace(K, edge(f)); }
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + rim(f, x == null ? O : x) + '/>'; }
  function c(x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + rim(f, e == null ? O : e) + '/>'; }
  function r(x, y, w, h, q, f, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + q + '" fill="' + f + '"' + rim(f, e == null ? O : e) + '/>'; }
  function el(x, y, a, b, f, e) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + rim(f, e == null ? O : e) + '/>'; }
  function ln(d, col, w, o) { return '<path d="' + d + '" fill="none" stroke="' + (col || K) + '" stroke-width="' + (w || 3) * (!col || col === K ? .82 : 1) + '" stroke-linecap="round" stroke-linejoin="round"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function sw(w) { return ' stroke="' + K + '" stroke-width="' + (w * .7).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function mix(h, k, to) { var a = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }), b = to === undefined ? INK : [255, 255, 255]; return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(''); }
  // A darker shade of a color, as a painter would mix it: its hue leans toward violet and it keeps its strength, never graying out
  function shade(h, k) {
    var a = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }), M = Math.max.apply(0, a), N = Math.min.apply(0, a), D = M - N, L = (M + N) / 2, S = D ? D / (1 - Math.abs(2 * L - 1)) : 0, H = !D ? 265 : M === a[0] ? 60 * ((a[1] - a[2]) / D) : M === a[1] ? 60 * ((a[2] - a[0]) / D + 2) : 60 * ((a[0] - a[1]) / D + 4);
    H = (H + 360) % 360; var t = ((265 - H + 540) % 360) - 180; H = (H + (t < 0 ? -1 : 1) * Math.min(Math.abs(t), 34 * k) + 360) % 360; S = D ? Math.min(1, S * (1 - k * .62)) : .12; L *= 1 - k;
    var C = (1 - Math.abs(2 * L - 1)) * S, X = C * (1 - Math.abs(H / 60 % 2 - 1)), m = L - C / 2, v = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][Math.floor(H / 60) % 6];
    return '#' + v.map(function (z) { return ('0' + Math.round((z + m) * 255).toString(16)).slice(-2); }).join('');
  }
  // One solid thing: its color, a shade along its lower right edge, what is painted on it, a lit rim along its upper left, and
  // the outline. d: its shape; s: how deep the shade; w: the outline;
  // dull: no rim, for an edge too bumpy to carry one
  function solid(d, q, dk, on, s, w, dull) {
    var id = 'so' + (++uid), z = s == null ? 7 : s;
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')"><path d="' + d + '" fill="' + dk + '"/><path d="' + d + '" fill="' + q + '" transform="translate(' + -z + ' ' + -z * .8 + ')"/>' + (on || '') +
      (z && !dull ? '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + (z * .42).toFixed(1) + '" opacity=".38" transform="translate(' + (z * .62).toFixed(1) + ' ' + (z * .66).toFixed(1) + ')"/>' : '') + '</g><path d="' + d + '" fill="none"' + rim(q, sw(w || 4.2)) + '/>';
  }
  // An arm or a leg: a tube along a bend from one point to another
  function limb(x0, y0, cx, cy, x1, y1, col, w) { var d = 'M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1; return ln(d, edge(col), w + 4.2) + ln(d, col, w + .6); }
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
  // Eyes: big, close together, and lidded in the body's own color; brows carry the mood
  function eyes(m, x, y, s, lid) {
    var e = { idle: [0, .6, 0], happy: [0, -.6, 0], win: [0, -1.200, 0], sad: [0, 2.600, .3], shock: [0, 0, 0], think: [2, -3.600, .24], sleep: 0, smug: [2.200, .8, .4], bliss: 0 }[m || 'idle'];
    var g = '<g class="' + (o.eye || 'fl-e') + '" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">', big = m === 'shock' ? 1.120 : m === 'win' ? 1.060 : 1;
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
  return { K: K, p: p, c: c, r: r, el: el, ln: ln, sw: sw, mix: mix, shade: shade, solid: solid, limb: limb, glove: glove, eyes: eyes, brows: brows, grin: grin, mouth: mouth, id: function () { return ++uid; } };
  };
})();
