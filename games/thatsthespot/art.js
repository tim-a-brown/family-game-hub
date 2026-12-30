// That's the Spot!: the drawings (all SVG text). SpotArt.char(look, color, mood): a circus flea in 0 0 100 100, feet at the
// bottom; SpotArt.host(mood): Itchard, who runs the show; SpotArt.dog(W, s): Spot, as long as he has to be (see below).
(function () {
  'use strict';
  var K = '#1d1a3a', O = ' stroke="' + K + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"', uid = 0;
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x == null ? O : x) + '/>'; }
  function c(x, y, r, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (e == null ? O : e) + '/>'; }
  function ln(d, col, w) { return '<path d="' + d + '" fill="none" stroke="' + (col || K) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function mix(h, k, to) { var a = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }), b = to === undefined ? [29, 26, 58] : [255, 255, 255]; return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(''); }

  // What each of the twelve wears. The crown of the head is at 50,24
  var GEAR = [
    /* cannonball */ function () { return { t: p('M27 34C27 12 73 12 73 34z', '#c9243f') + p('M46 17h8v17h-8z', '#fff1cf', '') + c(50, 14, 4.5, '#f7b52c') + ln('M26 35h48', K, 6) }; },
    /* strongman */ function () { return { t: p('M36 27c-3-9 6-13 14-10 8-3 17 1 14 10-8-5-20-5-28 0z', '#5a2f1a'), f: ln('M38 66q-9 1-10-7M62 66q9 1 10-7', '#5a2f1a', 4.5), b: '<path d="M33 80c0-8 6-9 9-2l8 4 8-4c3-7 9-6 9 2l-3 12H36z" fill="#e8543a"' + O + '/>' + ln('M36 86h28', '#fff1cf', 3) }; },
    /* ballerina */ function () { return { t: c(50, 14, 8, '#5a2f1a') + p('M40 22c4-5 16-5 20 0l-2 4c-4-3-12-3-16 0z', '#ff8fbd'), b: p('M18 80q8-7 14-2 5-7 12-2 6-6 12 0 7-5 12 2 6-5 14 2-6 10-32 10t-32-10z', '#ffb6d4') }; },
    /* clown */ function () { return { t: c(24, 32, 9, '#ff8a1f') + c(30, 22, 8, '#ff8a1f') + c(76, 32, 9, '#ff8a1f') + c(70, 22, 8, '#ff8a1f') + p('M42 20 52 3l9 17z', '#35b9b0') + c(52, 4, 4, '#fff1cf'), f: c(50, 55, 5.5, '#e8283f') }; },
    /* magician */ function () { return { t: '<g transform="rotate(9 52 20)">' + p('M36 22 34-4h34l-2 26z', '#1d1a3a') + p('M35 14h32v7H35z', '#c9243f') + p('M26 24q25 9 50 0l-1-4q-24 6-48 0z', '#33306a') + '</g>', b: p('M50 80l-13-7v14zM50 80l13-7v14z', '#fff1cf') }; },
    /* lion tamer */ function () { return { t: p('M30 28c4-16 36-16 40 0-10-5-30-5-40 0z', '#f1e2bd') + ln('M31 27q19-7 38 0', '#a87b3c', 4), b: p('M34 78h32l-2 13H36z', '#a87b3c') + ln('M50 78v13', K, 2.4), f: '' }; },
    /* tightrope */ function () { return { bk: '<g transform="rotate(-14 84 40)">' + ln('M84 74V24', '#8a5a34', 3.4) + p('M60 26c2-24 46-24 48 0-5-5-11-5-16 0-5-5-11-5-16 0-5-5-11-5-16 0z', '#35b9b0') + '</g>', t: ln('M34 26q16-8 32 0', '#f7b52c', 6) + p('M50 20l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z', '#f7b52c', O.replace('3.4', '2.4')) }; },
    /* popcorn */ function () { return { t: p('M32 30 28 6h44l-4 24z', '#fff1cf') + p('M39 30 37 6h8l1 24zM54 30l1-24h8l-2 24z', '#e8283f', '') + c(33, 6, 6, '#ffe08a') + c(43, 1, 7, '#fff6d8') + c(55, 2, 7, '#ffe08a') + c(66, 6, 6, '#fff6d8') }; },
    /* propeller */ function () { return { t: p('M28 32C28 12 72 12 72 32z', '#4aa3ff') + p('M43 15c-4 5-5 11-5 17h24c0-6-1-12-5-17-4-1.500-10-1.500-14 0z', '#ffd23f') + ln('M50 14V7', K, 3.4) + '<g class="fl-pr">' + p('M50 7c-7-7-21-5-21 0s14 7 21 0c7 7 21 5 21 0s-14-7-21 0z', '#e8283f') + '</g>' }; },
    /* fortune */ function () { return { t: p('M27 34c-4-18 12-24 23-22 11-2 27 4 23 22-6-6-12-8-23-8s-17 2-23 8z', '#8a4bd8') + c(50, 24, 4.5, '#f7b52c') + ln('M27 34q-6 7-3 15M73 34q6 7 3 15', '#f7b52c', 3.4) }; },
    /* cowboy */ function () { return { t: p('M36 26c0-24 9-19 14-15 5-4 14-9 14 15z', '#a86a32') + p('M14 22c8 8 20 9 36 9s28-1 36-9c-1 14-16 17-36 17S15 36 14 22z', '#c08244') + ln('M36 26q14 5 28 0', '#c9243f', 4) }; },
    /* party */ function () { return { t: p('M35 28 53-6l13 34q-16-5-31 0z', '#ff8fbd') + ln('M41 17l17 5M46 7l12 4', '#fff1cf', 4.5) + p('M35 28 53-6l13 34q-16-5-31 0z', 'none') + c(53, -6, 5, '#ffd23f') }; }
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
  // A flea: a bean with six legs, two of them for waving
  function char(look, col, m, o) {
    m = m || 'idle'; o = o || {}; var g = GEAR[look % 12](), up = m === 'win' || m === 'happy' || m === 'shock', d = mix(col, .28);
    var arm = up ? 'M24 58Q8 50 9 34M76 58Q92 50 91 34' : m === 'think' ? 'M25 60Q11 64 15 72M75 60Q90 66 72 71' : 'M24 60Q9 62 12 75M76 60Q91 62 88 75', h = up ? [[9, 33], [91, 33]] : m === 'think' ? [[15, 72], [70, 71]] : [[12, 76], [88, 76]];
    return '<svg class="fl" viewBox="0 0 100 100" aria-hidden="true">' + (g.bk || '') +
      '<g class="fl-b">' + ln('M37 28Q28 14 20 12M63 28Q72 14 80 12', K, 3.2) + c(19, 12, 4, col) + c(81, 12, 4, col) +
      ln('M36 84Q22 82 25 96h-7M64 84q14-2 11 12h7M44 88v8h-7M56 88v8h7', K, 4) + ln(arm, K, 4) + h.map(function (q) { return c(q[0], q[1], 5, col); }).join('') +
      p('M50 22c22 0 30 16 30 34 0 22-12 36-30 36S20 78 20 56c0-18 8-34 30-34z', col) +
      '<path d="M22 66c9 5 47 5 56 0M27 78c9 5 37 5 46 0" fill="none" stroke="' + d + '" stroke-width="3" stroke-linecap="round" opacity=".6"/><path d="M29 40c2-7 7-11 12-12" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" opacity=".55"/>' +
      (g.b || '') + '<g>' + eyes(m, 50, 46) + mouth(m, 50, 61) + (g.f || '') + '</g>' + (m === 'sad' ? '<path d="M71 52q5 8 0 11-6-3 0-11z" fill="#8fd6ff" stroke="' + K + '" stroke-width="2"/>' : '') + (g.t || '') + (o.crown ? p('M30 20V-2l11 9 9-14 9 14 11-9v22z', '#ffd23f') + c(50, 11, 3.4, '#e8283f') : '') + (o.big ? '' : '') + '</g></svg>';
  }
  // Itchard, the ringmaster: a red coat, a great deal of hair and a megaphone
  function host(m) {
    var talk = m === 'talk', up = m === 'up';
    return '<svg class="ih" viewBox="0 0 150 170" aria-hidden="true"><g class="ih-b">' + ln('M58 140v22h-10M84 140v22h10', K, 6) +
      ln(up ? 'M42 98Q20 90 20 62' : 'M42 98Q22 104 30 122', '#c9243f', 11) + c(up ? 20 : 31, up ? 58 : 124, 7, '#fff1cf') +
      p('M71 62c22 0 32 20 32 44 0 26-12 40-32 40s-32-14-32-40c0-24 10-44 32-44z', '#c9243f') + p('M60 98h22l-3 48H63z', '#fff1cf', O) + p('M71 104l-11-6v13zM71 104l11-6v13z', K, '') + c(71, 120, 2.6, '#f7b52c', '') + c(71, 131, 2.6, '#f7b52c', '') +
      p('M36 96q3-9 13-8l-2 9zM106 96q-3-9-13-8l2 9z', '#f7b52c') + ln('M37 97v5M41 98v5M105 97v5M101 98v5', '#f7b52c', 3) +
      p('M71 34c22 0 30 12 30 30S90 94 71 94 41 82 41 64s8-30 30-30z', '#7fd0c4') + ln('M50 32Q42 18 32 18M92 32q8-14 18-14', K, 4) + c(31, 18, 5, '#7fd0c4') + c(111, 18, 5, '#7fd0c4') +
      p('M42 46C30 22 44 4 66 8c18-10 44 2 34 30-4-8-10-10-18-8-12 4-30 2-40 16z', '#ff8a1f') + ln('M54 34c6-12 16-16 26-14M64 34c6-6 12-8 18-7', '#ffc061', 4) +
      eyes(m === 'smug' ? 'smug' : talk ? 'happy' : 'idle', 71, 58, 1.1) + mouth(talk ? 'win' : 'smug', 71, 77) +
      '<g class="ih-m" transform="rotate(' + (talk ? -14 : 24) + ' 104 104)">' + ln('M100 100Q112 104 114 96', '#c9243f', 11) + p('M108 88l34-16v40l-34-14z', '#f7b52c') + p('M138 68q9 24 0 48z', '#fff1cf') + p('M104 87h8v12h-8z', K, '') + c(112, 101, 6, '#fff1cf') + (talk ? ln('M150 78l8-6M153 92h10M150 106l8 6', '#fff1cf', 4.5) : '') + '</g></g></svg>';
  }

  // Spot. W: how wide he is, s: the size of him, both in the show's units; the viewBox is W by 46 s. dog(W, s) returns
  // {svg, x(v), y(v), h, hip}: v from 0 (his collar) to 100 (his hips) is where on his back something is
  // no: 'n' numbers his ten notches 1 to 10; 'm' marks how much of each end they are, 100 to 60 percent and back up
  function dog(W, s, no) {
    var x0 = 27 * s, x1 = W - 17 * s, top = 19 * s, sag = 3.2 * s, bot = 33 * s, H = 46 * s, id = 'dg' + (++uid), K2 = '#1d1a3a', w = (.62 * Math.max(.75, s)).toFixed(2);
    var o = ' stroke="' + K2 + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"', F = '#f0a03c', FD = '#d98324', CR = '#fff1cf';
    function P(d, f, x) { return '<path d="' + d.replace(/-?\d+(\.\d+)?/g, function (n) { return n; }) + '" fill="' + f + '"' + (x == null ? o : x) + '/>'; }
    function sc(d, dx) { // a path drawn at size 1, scaled and moved
      var i = 0; return d.replace(/([a-zA-Z])|(-?\d+(?:\.\d+)?)/g, function (m, cmd) { if (cmd) { i = 0; return cmd; } var v = parseFloat(m) * s + (i++ % 2 === 0 ? (dx || 0) : 0); return v.toFixed(2); });
    }
    var body = 'M' + (x0 - 8 * s) + ' ' + (top + 2 * s) + ' Q' + (x0 - 2 * s) + ' ' + (top) + ' ' + x0 + ' ' + top + ' Q' + (x0 + x1) / 2 + ' ' + (top + sag * 2) + ' ' + x1 + ' ' + top + ' C' + (x1 + 9 * s) + ' ' + (top - 1 * s) + ' ' + (x1 + 11 * s) + ' ' + (bot - 2 * s) + ' ' + (x1 + 2 * s) + ' ' + (bot + 1.5 * s) + ' Q' + (x0 + x1) / 2 + ' ' + (bot + sag * 1.6) + ' ' + (x0 + 2 * s) + ' ' + (bot + 1 * s) + ' Q' + (x0 - 9 * s) + ' ' + (bot) + ' ' + (x0 - 8 * s) + ' ' + (top + 2 * s) + 'Z';
    function leg(dx, back) { return '<g transform="translate(' + dx.toFixed(2) + ' ' + (30 * s).toFixed(2) + ') scale(' + s + ')"><path d="M-3.4 0L-3.2 9.5C-3.2 11.6-6.6 10.8-6.8 14.4L3.6 14.4C4.6 12 3.4 11 3.4 8L3.4 0" fill="' + (back ? FD : F) + '" stroke="' + K2 + '" stroke-width="' + (w / s).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"/>' + (back ? '' : '<path d="M-4.600 12.200v2M-2.200 12.200v2" stroke="' + K2 + '" stroke-width=".55" stroke-linecap="round"/>'.replace(/00/g, '')) + '</g>'; }
    var legs = leg(x0 - 1 * s, 1) + leg(x1 - 1 * s, 1), front = leg(x0 + 6 * s) , hind = '<g class="dg-hind">' + leg(x1 + 3.4 * s) + P('M' + (x1 - 3 * s) + ' ' + (32 * s) + 'c' + [-2 * s, -9 * s, 11 * s, -10 * s, 10.5 * s, 1 * s, 0, 4 * s, -3 * s, 5 * s, -5 * s, 4 * s].join(' '), F) + '</g>';
    var tail = '<g class="dg-tail" style="transform-origin:' + (x1 + 6.5 * s) + 'px ' + (22 * s) + 'px">' + P(sc('M5 20C10 19 12 14 11.5 7 11.4 3.6 15.400 3.4 15.6 7 16.4 16 13 24 6 25Z', x1), F) + '</g>';
    var hd = 'translate(' + 0 + ' 0) scale(' + s + ')', o1 = ' stroke="' + K2 + '" stroke-width="' + (w / s).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"';
    function H1(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x == null ? o1 : x) + '/>'; }
    var head = '<g class="dg-head" transform="' + hd + '"><g class="dg-hd">' +
      H1('M23 6.500C27 3 31 9 30 17c-.6 4-4 5-6 2-2-3-2.500-8-1-12.500z'.replace(/(\.\d)00/g, '$1'), FD) +
      H1('M20 5C10 2 6 9 6.500 13 3 14 .9 17 1.500 20c.8 4 5 5 9 5 3 3 8 4 12 2 5-2 6-8 5-13C27 9 25 6 20 5z'.replace(/(\.\d)00/g, '$1'), F) +
      H1('M6.500 13C3 14 .9 17 1.500 20c.8 4 5 5 9 5 4 0 6-3 6-6.500C16.500 14 11 11.500 6.500 13z'.replace(/(\.\d)00/g, '$1'), CR) +
      '<ellipse cx="3.400" cy="14.800" rx="2.700" ry="2.100" fill="#1d1a3a"/><ellipse cx="2.700" cy="14" rx=".8" ry=".5" fill="#fff" opacity=".8"/>' +
      '<g class="df df-idle">' + H1('M4 20.500c3 2 7 2 9.500-1', 'none') + '</g><g class="df df-itch">' + H1('M4.500 21q1.500-1.800 3 0t3 0 3-.6', 'none') + '</g><g class="df df-bliss">' + H1('M4 19.500c3 1.500 7 1.500 9.500-1 .6 5-2.500 7-5 6.500S4 23 4 19.500z', '#7a1030') + H1('M6 22.500c1.500-1 3.500-1 5 .2.4 4-.6 7-3 7S5.600 26 6 22.500z', '#ff7f9f') + '</g>' +
      '<g class="df df-idle df-itch"><circle cx="13.500" cy="10.500" r="2.900" fill="#fff"' + o1 + '/><circle cx="19" cy="10.200" r="3.100" fill="#fff"' + o1 + '/><g class="dg-pup"><circle cx="13" cy="10.700" r="1.400" fill="#1d1a3a"/><circle cx="18.500" cy="10.400" r="1.500" fill="#1d1a3a"/></g></g><g class="df df-bliss">' + H1('M11 11q2.500-3 5 0M17 10.600q2.500-3 5 0', 'none') + '</g>' +
      '<g class="dg-brow">' + H1('M11 6.400q2-1.500 4-.6M17.600 5.400q2.200-.9 4 .5', 'none') + '</g>' +
      H1('M21.500 7C26 4.500 30.500 11 29 19c-.8 4.500-5 5-6.500 1.500-1.500-4-2-9-1-13.500z', FD) + '</g></g>';
    var nk = x0 - 3.4 * s, collar = P('M' + (nk - 1.6 * s) + ' ' + (19 * s) + 'q' + (4 * s) + ' ' + (7 * s) + ' ' + (1.6 * s) + ' ' + (14.4 * s) + 'l' + (3 * s) + ' ' + (.4 * s) + 'q' + (2.6 * s) + ' ' + (-8 * s) + ' ' + (-1.4 * s) + ' ' + (-15.4 * s) + 'z', '#c9243f') + '<circle cx="' + (nk + 2.6 * s) + '" cy="' + (35 * s) + '" r="' + (2.3 * s) + '" fill="#ffd23f"' + o + '/>';
    var y = function (v) { var t = v / 100; return top + 2 * t * (1 - t) * sag * 2; }, x = function (v) { return x0 + (x1 - x0) * v / 100; };
    var nn = ''; if (no) for (var q = 0; q < 10; q++) {
      var nx = x(q * 10 + 5), fs = Math.min(6.4 * s, (x1 - x0) / 10 * (no === 'm' ? .5 : .82)), pc = no === 'm' ? (q < 5 ? 100 - q * 10 : 10 + q * 10) : q + 1;
      nn += '<g class="dg-nt" data-q="' + q + '" style="transform-origin:' + nx.toFixed(2) + 'px ' + (25.6 * s).toFixed(2) + 'px"><text x="' + nx.toFixed(2) + '" y="' + (y(q * 10 + 5) + 7.6 * s).toFixed(2) + '" font-size="' + fs.toFixed(2) + '" text-anchor="middle" font-family="Londrina,sans-serif" font-weight="900" fill="' + (no === 'm' && q > 4 ? '#7a3f10' : '#a85a12') + '">' + pc + '</text></g>';
      if (q) { var tx = x(q * 10), ty = y(q * 10); nn += '<path d="M' + tx.toFixed(2) + ' ' + (ty + .3 * s).toFixed(2) + 'v' + ((no === 'm' && q === 5 ? 8.6 : 2.6) * s).toFixed(2) + '" fill="none" stroke="#b9661a" stroke-width="' + (.7 * s).toFixed(2) + '" stroke-linecap="round"/>'; }
    }
    var svg = '<svg class="dog is-idle" viewBox="0 0 ' + W + ' ' + H + '" style="overflow:visible" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + body + '"/></clipPath></defs><ellipse cx="' + (W / 2) + '" cy="' + (44.6 * s) + '" rx="' + (W * .47) + '" ry="' + (1.7 * s) + '" fill="#1d1a3a" opacity=".28"/>' + legs + tail +
      '<g class="dg-body">' + P(body, F) + '<g clip-path="url(#' + id + ')"><path d="M0 ' + (30.5 * s) + 'Q' + W / 2 + ' ' + (36 * s) + ' ' + W + ' ' + (30.5 * s) + 'V' + H + 'H0z" fill="' + CR + '"/><g class="dg-bands"></g><g class="dg-nos">' + nn + '</g></g>' + P(body, 'none') + '</g>' + front + hind + collar + head + '<path class="dg-reach" d="" fill="none"/><g class="dg-paw"></g></svg>';
    return { svg: svg, x: x, y: y, h: H, w: W, s: s, x0: x0, x1: x1, top: top, bot: bot, hip: [x1 + 3 * s, 30 * s] };
  }
  // The leg he scratches with, reaching from his hip over his back to a point on it
  function reach(d, px, py) {
    var hx = d.hip[0], hy = d.hip[1], s = d.s, dx = hx - px, up = Math.min(py - 7 * s, d.top - (6 + dx * .16) * s);
    up = Math.max(up, d.top - 24 * s);
    return 'M' + hx.toFixed(2) + ' ' + hy.toFixed(2) + 'C' + (hx + 9 * s).toFixed(2) + ' ' + (up + 4 * s).toFixed(2) + ' ' + (px + dx * .55).toFixed(2) + ' ' + (up - 4 * s).toFixed(2) + ' ' + px.toFixed(2) + ' ' + py.toFixed(2);
  }
  function paw(s) { return '<g transform="scale(' + s + ')" stroke="' + K + '" stroke-width=".62" stroke-linejoin="round"><path d="M-3.400-3.500C-5 1-3.500 3.500 0 3.500S5 1 3.400-3.500z" fill="#fff1cf"/><path d="M-1.300 3.200V1M1.300 3.200V1" fill="none" stroke-linecap="round"/></g>'; }

  function logo() {
    return '<svg class="tlogo" viewBox="-52 0 556 270" role="img" aria-label="That’s the Spot!"><g transform="rotate(-5 210 90)"><text class="s1 b" x="206" y="92" text-anchor="middle">That’s the</text><text class="s1" x="206" y="86" text-anchor="middle">That’s the</text></g>' +
      '<g transform="translate(0 6)"><text class="s2 b" x="196" y="246" text-anchor="end">SP</text><text class="s2 b" x="318" y="246">T!</text><text class="s2" x="196" y="236" text-anchor="end">SP</text><text class="s2" x="318" y="236">T!</text>' +
      '<g transform="translate(256 176)"><g class="tl-o"><circle cy="9" r="68" fill="#1d1a3a"/><circle r="62" fill="#fff1cf" stroke="#1d1a3a" stroke-width="10"/><circle r="43" fill="#e8283f"/><circle r="25" fill="#fff1cf"/><circle r="10" fill="#e8283f"/><path d="M-50 0a50 50 0 0 1 15-35" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g></g></g></svg>';
  }
  // Spot trotting past, very close: his head and his tail for the wipe (the body between them is a plain block of fur)
  function wipeHead() { var d = dog(120, 1); return d.svg.replace(/viewBox="[^"]*"/, 'viewBox="0 1.5 27 27"').replace('is-idle', 'is-bliss').replace('overflow:visible', 'overflow:hidden'); }
  function wipeTail() { var d = dog(120, 1); return d.svg.replace(/viewBox="[^"]*"/, 'viewBox="98 3 22 43"').replace('overflow:visible', 'overflow:hidden'); }
  window.SpotArt = { wipeHead: wipeHead, wipeTail: wipeTail, char: char, host: host, dog: dog, reach: reach, paw: paw, logo: logo, looks: 12, K: K };
})();
