// Weigh Off: the drawings (all SVG text). WeighArt.char(look, color, mood): a player, one of twelve heavy things with a
// ring to hang by on top (50, 3) and a hook underneath, in 0 0 100 100 with the feet at the bottom; host(mood): Half-Ton
// Hal, the walrus strongman; beam(W, h, no): the scale's beam, W units long, its ten notches numbered (see below).
(function () {
  'use strict';
  var K = '#1b1836', O = ' stroke="' + K + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"', uid = 0;
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x == null ? O : x) + '/>'; }
  function c(x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (e == null ? O : e) + '/>'; }
  function r(x, y, w, h, q, f, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + q + '" fill="' + f + '"' + (e == null ? O : e) + '/>'; }
  function ln(d, col, w) { return '<path d="' + d + '" fill="none" stroke="' + (col || K) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function mix(h, k, to) { var a = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }), b = to === undefined ? [27, 24, 54] : [255, 255, 255]; return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(''); }
  function hi(d, w) { return '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="' + (w || 4.5) + '" stroke-linecap="round" opacity=".5"/>'; }

  // The twelve: each draws itself in its player's color (l lighter, d darker). f: where the face goes; a: where the arms start
  var HEAVY = [
    /* kettlebell */ function (q, l, d) { return { f: [50, 58], a: [24, 60, 76, 60], b: p('M50 14c18 0 26 8 24 20l-4 14H58l3-13c1-6-4-9-11-9s-12 3-11 9l3 13H30l-4-14c-2-12 6-20 24-20z', d) + p('M50 34c20 0 32 14 32 30 0 11-6 20-13 24H31c-7-4-13-13-13-24 0-16 12-30 32-30z', q) + hi('M27 58c2-8 7-13 13-15') }; },
    /* anvil */ function (q, l, d) { return { f: [54, 40], a: [28, 58, 76, 58], b: p('M8 24c8 14 18 19 30 19v-1l-2 14-14 20c-2 5-2 9-2 12h62c0-3-1-8-4-12L66 58l-1-6h20V22H34v4z', q) + p('M34 22h51v9H34z', l) + p('M20 88h62v-6H22z', d, '') + p('M8 24c8 14 18 19 30 19v-1l-2 14-14 20c-2 5-2 9-2 12h62c0-3-1-8-4-12L66 58l-1-6h20V22H34v4z', 'none') }; },
    /* bowling ball */ function (q, l, d) { return { f: [50, 58], a: [18, 58, 82, 58], b: c(50, 53, 36, q) + c(42, 29, 4.6, K, '') + c(55, 26, 4.6, K, '') + c(53, 37, 4.6, K, '') + hi('M22 52c1-10 6-18 13-23') }; },
    /* dumbbell, on end */ function (q, l, d) { return { f: [50, 68], a: [22, 68, 78, 68], b: r(42, 26, 16, 30, 3, '#cfd3e6') + r(26, 14, 48, 9, 4, d) + r(22, 22, 56, 13, 5, q) + r(17, 50, 66, 38, 10, q) + r(24, 44, 52, 9, 4, d) + hi('M25 62c0-3 1-5 3-6') }; },
    /* flour sack */ function (q, l, d) { return { f: [50, 58], a: [20, 60, 80, 60], b: p('M36 18c-6 3-4 10 3 13h22c7-3 9-10 3-13-6 4-22 4-28 0z', l) + p('M36 32c-12 5-20 18-20 34 0 13 5 22 12 22h44c7 0 12-9 12-22 0-16-8-29-20-34z', q) + ln('M36 32h28', '#a8641f', 6) + ln('M27 78l-5 6M73 78l5 6M30 44l-6 8', d, 3) }; },
    /* cinder block */ function (q, l, d) { return { f: [50, 66], a: [16, 64, 84, 64], b: r(14, 18, 72, 70, 6, q) + r(22, 25, 24, 20, 3, K) + r(54, 25, 24, 20, 3, K) + r(25, 28, 21, 17, 2, d, '') + r(57, 28, 21, 17, 2, d, '') + c(22, 58, 1.8, d, '') + c(78, 80, 2.2, d, '') + c(26, 82, 1.6, d, '') }; },
    /* cannonball */ function (q, l, d) { return { f: [50, 60], a: [19, 60, 81, 60], b: ln('M58 22q4-11 15-8 8 3 12-4', '#a8641f', 4) + '<g class="wo-fz"><path d="M87 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffd23f" stroke="#e8402a" stroke-width="2"/></g>' + r(41, 17, 18, 12, 3, d) + c(50, 57, 32, q) + hi('M25 55c1-9 6-16 12-20') }; },
    /* pumpkin */ function (q, l, d) { return { f: [50, 58], a: [14, 60, 86, 60], b: p('M44 24c0-6-2-9-6-11l8-3c5 2 8 7 8 14z', '#3f8f4a') + p('M50 28c10-6 38-4 38 30 0 22-14 31-24 29-4 2-24 2-28 0-10 2-24-7-24-29 0-34 28-36 38-30z', q) + ln('M38 30c-9 12-9 42 0 55M62 30c9 12 9 42 0 55', d, 3) }; },
    /* safe */ function (q, l, d) { return { f: [50, 68], a: [14, 62, 86, 62], b: r(14, 16, 72, 72, 8, q) + r(21, 23, 58, 58, 5, l, O.replace('3.4', '2.6')) + c(50, 37, 9, '#cfd3e6') + ln('M50 37v-6M50 37l5 3', K, 3) + r(74, 34, 9, 7, 2, d, O.replace('3.4', '2.4')) + r(74, 62, 9, 7, 2, d, O.replace('3.4', '2.4')) }; },
    /* one ton */ function (q, l, d) { return { f: [50, 58], a: [22, 58, 78, 58], b: p('M32 26h36l18 62H14z', q) + r(36, 18, 28, 10, 4, d) + '<text x="50" y="84" text-anchor="middle" font-family="Londrina,sans-serif" font-weight="900" font-size="13" fill="' + K + '">1 TON</text>' + hi('M31 40l-4 14') }; },
    /* rubber duck */ function (q, l, d) { return { f: [44, 38], a: [24, 66, 82, 64], b: p('M44 12c18 0 26 14 24 26-1 7-4 10-4 14 10 3 16-2 26-6 4 26-8 42-34 42-26 0-40-10-40-24 0-9 5-14 10-18-6-4-9-10-9-16 0-11 11-18 27-18z', q) + p('M56 62c10-4 20 0 22 8-8 8-20 8-26 2z', d) , m: p('M30 47c8 5 20 5 28 0 2 8-6 12-14 12s-16-4-14-12z', '#ff8a1f') }; },
    /* barrel */ function (q, l, d) { return { f: [50, 56], a: [18, 58, 82, 58], b: p('M28 18h44c10 18 10 52 0 70H28c-10-18-10-52 0-70z', q) + ln('M41 19c-4 20-4 48 0 68M59 19c4 20 4 48 0 68', d, 2.4) + p('M24 28q26 5 52 0l2 8q-28 5-56 0z', '#8d93b3') + p('M22 71q28 5 56 0l-2 8q-26 5-52 0z', '#8d93b3') }; }
  ];
  function eyes(m, x, y, s) {
    var e = { idle: [8.4, 9, 1, 1], happy: [8.8, 9.4, 0, -1], win: [9.4, 10, 0, -2.4], sad: [8.4, 8.8, 0, 3], shock: [10.4, 11, 0, 0], think: [8, 9, 2, -3.6], sleep: 0, smug: [8.4, 9, 2.4, 1], bliss: 0 }[m || 'idle'];
    var g = '<g class="fl-e" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><g>';
    if (!e) g += m === 'bliss' ? ln('M-17 2q7-9 14 0M3 2q7-9 14 0', K, 3.6) : ln('M-17-1q7 7 14 0M3-1q7 7 14 0', K, 3.6);
    else {
      g += c(-9.6, 0, e[0], '#fff') + c(9.8, -.8, e[1], '#fff') + c(-9.6 + e[2], e[3], m === 'shock' ? 2.6 : 4.2, K, '') + c(9.8 + e[2], -.8 + e[3], m === 'shock' ? 2.6 : 4.4, K, '') + c(-8 + e[2], e[3] - 1.6, 1.4, '#fff', '') + c(11.4 + e[2], e[3] - 2.4, 1.4, '#fff', '');
    }
    g += '</g></g>';
    return g;
  }
  function mouth(m, x, y) {
    var d = { idle: ln('M-6 0q6 5 12 0'), happy: p('M-9-2q9 4 18 0-1 12-9 12T-9-2z', '#7a1030'), win: p('M-11-3q11 4 22 0-1 15-11 15T-11-3z', '#7a1030'), sad: ln('M-6 4q6-7 12 0'), shock: '<ellipse cy="4" rx="5" ry="6.5" fill="#7a1030"' + O + '/>', think: ln('M-4 2h8'), sleep: '<ellipse cy="3" rx="3.4" ry="4" fill="#7a1030"' + O + '/>', smug: ln('M-5 2q7 5 11-4'), bliss: p('M-8-1q8 5 16 0-1 10-8 10T-8-1z', '#7a1030') }[m] || '';
    return '<g transform="translate(' + x + ' ' + y + ')">' + d + '</g>';
  }
  // o.crown, o.legs === false (hanging by its ring, legs dangling as they please)
  function char(look, col, m, o) {
    m = m || 'idle'; o = o || {}; var g = HEAVY[look % 12](col, mix(col, .34, 1), mix(col, .3)), up = m === 'win' || m === 'happy' || m === 'shock', a = g.a;
    var L = up ? [a[0] - 13, a[1] - 27] : m === 'think' ? [a[0] - 9, a[1] + 12] : [a[0] - 12, a[1] + 14], R = up ? [a[2] + 13, a[3] - 27] : m === 'think' ? [a[2] - 9, a[3] + 9] : [a[2] + 12, a[3] + 14];
    var arms = ln('M' + a[0] + ' ' + a[1] + 'Q' + (a[0] - 15) + ' ' + (a[1] + (up ? 2 : 1)) + ' ' + L[0] + ' ' + L[1], K, 4) + ln('M' + a[2] + ' ' + a[3] + 'Q' + (a[2] + 15) + ' ' + (a[3] + (up ? 2 : 1)) + ' ' + R[0] + ' ' + R[1], K, 4);
    return '<svg class="hv" viewBox="0 0 100 100" aria-hidden="true"><g class="hv-b">' + ln('M50 84v11q0 4 5 3', '#5d6288', 3.4) + '<g class="hv-l">' + ln('M38 86v10h-7M62 86v10h7', K, 4.4) + '</g>' +
      '<circle cx="50" cy="9" r="6.4" fill="none" stroke="' + K + '" stroke-width="8"/><circle cx="50" cy="9" r="6.4" fill="none" stroke="#b9bfda" stroke-width="3.2"/>' + g.b + arms + c(L[0], L[1], 5, '#fff3d6') + c(R[0], R[1], 5, '#fff3d6') +
      '<g>' + eyes(m, g.f[0], g.f[1] - 6, .92) + (g.m && !up ? g.m : mouth(m, g.f[0], g.f[1] + (g.m ? 12 : 9))) + '</g>' + (m === 'sad' ? '<path d="M' + (g.f[0] + 21) + ' ' + (g.f[1] - 2) + 'q5 8 0 11-6-3 0-11z" fill="#8fd6ff" stroke="' + K + '" stroke-width="2"/>' : '') +
      (o.crown ? p('M32 20V-2l10 9 8-14 8 14 10-9v22z', '#ffd23f') + c(50, 11, 3.4, '#e8402a') : '') + '</g></svg>';
  }

  // Half-Ton Hal: a walrus in a striped leotard, with a moustache to go with the tusks
  function host(m) {
    var talk = m === 'talk', up = m === 'up', pt = m === 'point', S = '#8a6f86', D = '#6d5569';
    return '<svg class="ih" viewBox="0 0 190 190" aria-hidden="true"><g class="ih-b">' + p('M64 168c-14-2-24 4-26 14h40zM122 168c14-2 24 4 26 14h-40z', D) +
      (up || pt ? '' : ln('M46 104Q22 114 30 140', K, 24) + ln('M46 104Q22 114 30 140', S, 17)) + ln(talk || up || pt ? 'M142 102Q176 96 ' + (pt ? '178 66' : '172 58') : 'M142 104Q166 114 158 140', K, 24) + ln(talk || up || pt ? 'M142 102Q176 96 ' + (pt ? '178 66' : '172 58') : 'M142 104Q166 114 158 140', S, 17) +
      p('M94 72c40 0 62 28 62 60 0 28-20 44-62 44s-62-16-62-44c0-32 22-60 62-60z', S) +
      '<clipPath id="hal' + (++uid) + '"><path d="M50 100q44 26 88 0c12 12 18 22 18 34 0 28-20 42-62 42s-62-14-62-42c0-12 6-22 18-34z"/></clipPath>' + p('M50 100q44 26 88 0c12 12 18 22 18 34 0 28-20 42-62 42s-62-14-62-42c0-12 6-22 18-34z', '#fff3d6') + '<g clip-path="url(#hal' + uid + ')"><path d="M20 128h150v12H20zM20 152h150v12H20z" fill="#e8402a"/><path d="M20 104h150v12H20z" fill="#e8402a"/></g>' + p('M50 100q44 26 88 0c12 12 18 22 18 34 0 28-20 42-62 42s-62-14-62-42c0-12 6-22 18-34z', 'none') + p('M34 146h120l-1 9H35z', '#7a3f1a') + r(82, 142, 24, 17, 3, '#ffc021') +
      (up ? ln('M46 104Q14 96 20 58', K, 24) + ln('M46 104Q14 96 20 58', S, 17) : '') +
      p('M94 14c30 0 46 20 46 44 0 28-20 40-46 40S48 86 48 58c0-24 16-44 46-44z', S) + hi('M60 48c2-12 8-19 17-23', 5) +
      p('M70 74l-5 32c-1 5 5 6 7 1l10-30zM118 74l5 32c1 5-5 6-7 1l-10-30z', '#fff') + (talk ? p('M78 78h32c0 14-6 20-16 20s-16-6-16-20z', '#7a1030') : '') +
      p('M94 58c10-8 32-6 34 10 1 10-12 15-22 10-6-3-9-4-12-4s-6 1-12 4c-10 5-23 0-22-10 2-16 24-18 34-10z', '#a78aa3') + p('M94 66c-6-6-14-4-18 1-6 8-16 6-22-2 0 14 14 22 26 16 6-3 10-6 14-6s8 3 14 6c12 6 26-2 26-16-6 8-16 10-22 2-4-5-12-7-18-1z', '#3b2333') +
      p('M84 52c0-6 20-6 20 0s-6 9-10 9-10-3-10-9z', K, '') + eyes(talk || up || pt ? 'happy' : 'smug', 94, 38, 1.02) + ln('M74 26q7-6 14-2M114 26q-7-6-14-2', '#3b2333', 5) +
      p('M66 18c4-14 52-14 56 0-18-6-38-6-56 0z', '#ffc021') + c(94, 8, 4, '#e8402a') + '</g></svg>';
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
