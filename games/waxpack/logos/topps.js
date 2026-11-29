'use strict';
// The Topps logo as each year's cards printed it on the front (Topps / Fanatics Collectibles' permission, 2026-11-28),
// drawn as SVG from real cards of that year. WaxToppsLogo[year] = '<svg viewBox=...>...</svg>'; cardface.js puts it in
// the design's maker box (designs.js K(...)). A year not listed keeps the plain "Topps" lettering.
// Fronts with no Topps logo: 1951 to 1978 and 1980 (designs-notes.txt has the list).
(function (root) {
  // The wordmark of 1982 on: a bold italic lowercase "topps", the t's crossbar running well out to the left, squared
  // o and p bowls with small counters, a squared s. Drawn upright on a 100 by 40 grid and slanted 17 degrees.
  var GLYPHS = [
    'M-3 13L1 8.5H23V13Z', // the t's crossbar
    'M9 0H15V25.5Q15 27.5 17 27.5H20V32H13Q9 32 9 28Z', // the t's stem and foot
    'M23.5 13H34.5Q38 13 38 16.5V28.5Q38 32 34.5 32H23.5Q20 32 20 28.5V16.5Q20 13 23.5 13ZM26.5 17.5V27.5H31.5V17.5Z', // o
    'M40 13H53.5Q57 13 57 16.5V28.5Q57 32 53.5 32H45.5V39H40ZM45.5 17.5V27.5H50.5V17.5Z', // p
    'M59 13H72.5Q76 13 76 16.5V28.5Q76 32 72.5 32H64.5V39H59ZM64.5 17.5V27.5H69.5V17.5Z', // p
    'M81.5 13H94V17.5H83.5V20.5H90.5Q94 20.5 94 24V28.5Q94 32 90.5 32H78V27.5H88.5V25H81.5Q78 25 78 21.5V16.5Q78 13 81.5 13Z' // s
  ];
  function glyphs(attr) { return GLYPHS.map(function (d) { return '<path d="' + d + '"' + attr + '/>'; }).join(''); }
  // fill: the letters' color (or a gradient's url); lines: outlines from the outermost in, [[color, width], ...];
  // o.r: the registered mark; o.defs: gradient definitions
  function wm(fill, lines, o) {
    o = o || {}; lines = lines || [];
    var pad = 1, tot = 0; lines.forEach(function (l) { tot += l[1]; }); pad += tot;
    var g = '', w = tot;
    lines.forEach(function (l) {
      g += '<g fill="' + l[0] + '" stroke="' + l[0] + '" stroke-width="' + (w * 2) + '" stroke-linejoin="round">' + glyphs('') + '</g>';
      w -= l[1];
    });
    g += '<g fill="' + fill + '">' + glyphs('') + '</g>';
    if (o.r) g += '<circle cx="99" cy="6" r="2.6" fill="none" stroke="' + fill + '" stroke-width="0.9"/><path d="M98.1 7.6V4.5H99.4Q100.4 4.5 100.4 5.4Q100.4 6.2 99.4 6.2H98.6L100.3 7.6" fill="none" stroke="' + fill + '" stroke-width="0.7"/>';
    var x0 = -pad, x1 = (o.r ? 110 : 101) + pad;
    return '<svg viewBox="' + x0 + ' ' + (-pad) + ' ' + (x1 - x0) + ' ' + (40 + pad * 2) + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">' +
      (o.defs ? '<defs>' + o.defs + '</defs>' : '') + '<g transform="translate(10 0) skewX(-17)">' + g + '</g></svg>';
  }
  // foil: a metal gradient across the letters
  function foil(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
  function wmFoil(id, a, b, c, lines, o) { return wm('url(#' + id + ')', lines, Object.assign({ defs: foil(id, a, b, c) }, o || {})); }

  // a baseball's two rows of stitches, top and bottom of a ball of radius r at (cx, cy)
  function stitches(cx, cy, r, col) {
    var s = '', k, a, x, y, rows = [-1, 1];
    rows.forEach(function (sg) {
      s += '<path d="M' + (cx - r * .62) + ' ' + (cy + sg * r * .6) + 'Q' + cx + ' ' + (cy + sg * r * .8) + ' ' + (cx + r * .62) + ' ' + (cy + sg * r * .6) + '" fill="none" stroke="' + col + '" stroke-width="' + (r * .05) + '"/>';
      for (k = 0; k < 9; k++) {
        a = -0.54 + k * 0.135; x = cx + r * a * 1.13; y = cy + sg * (r * .6 + (r * .1) * (1 - Math.pow(a / .62, 2)));
        s += '<path d="M' + (x - r * .05) + ' ' + (y - r * .09) + 'L' + (x + r * .05) + ' ' + (y + r * .09) + 'M' + (x + r * .05) + ' ' + (y - r * .09) + 'L' + (x - r * .05) + ' ' + (y + r * .09) + '" stroke="' + col + '" stroke-width="' + (r * .045) + '"/>';
      }
    });
    return s;
  }

  // 1979: the 1970s mark (a big t whose stem curls up into a u, "opps" under its crossbar) in a baseball
  var Y1979 = '<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="30" cy="30" r="28" fill="#f7f6f1" stroke="#111" stroke-width="2.4"/>' +
    '<path d="M8.5 24A22 22 0 0 0 13 45" fill="none" stroke="#9cc8e8" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>' +
    stitches(30, 30, 27, '#e0408a') +
    '<path d="M12 22H35" stroke="#111" stroke-width="4"/>' +
    '<path d="M19.5 13V33Q19.5 42 29 42Q38.5 42 38.5 33V30" fill="none" stroke="#111" stroke-width="5"/>' +
    '<text x="22.6" y="30.6" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="9" fill="#111" textLength="17.8" lengthAdjust="spacingAndGlyphs">opps</text>' +
    '<circle cx="41.5" cy="17" r="2.3" fill="none" stroke="#111" stroke-width=".7"/><text x="41.5" y="18.4" font-family="Arial,sans-serif" font-weight="700" font-size="3.2" text-anchor="middle" fill="#111">R</text>' +
    '</svg>';
  // 1981: TOPPS in condensed capitals on a baseball
  var Y1981 = '<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="30" cy="30" r="28" fill="#f4f1e8" stroke="#141414" stroke-width="2.2"/>' + stitches(30, 30, 26, '#d2402f') +
    '<text x="30" y="36.4" font-family="Wax Block,Oswald,Arial Narrow,sans-serif" font-weight="700" font-size="19" text-anchor="middle" fill="#141414" textLength="40" lengthAdjust="spacingAndGlyphs">TOPPS</text>' +
    '</svg>';
  // 1991: Topps' 40th year, the wordmark in red over a baseball with a gold 40 and a red ribbon, Years of Baseball
  var Y1991 = '<svg viewBox="0 0 70 62" xmlns="http://www.w3.org/2000/svg"><defs>' + foil('g91', '#ffe680', '#f2b52a', '#e0761a') + '</defs>' +
    '<circle cx="35" cy="34" r="20" fill="#eef1f6" stroke="#2b3d7a" stroke-width="1.2"/>' + stitches(35, 34, 19, '#d23a35') +
    '<text x="35" y="44" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="23" text-anchor="middle" fill="url(#g91)" stroke="#5a2a0c" stroke-width="1.4" paint-order="stroke" textLength="30" lengthAdjust="spacingAndGlyphs">40</text>' +
    '<path d="M4 47L18 45L35 47L52 45L66 47L63 52L66 57L52 55L35 57L18 55L4 57L7 52Z" fill="#d6262e" stroke="#7a1015" stroke-width=".6"/>' +
    '<text x="35" y="53.6" font-family="Georgia,Times New Roman,serif" font-size="6.2" text-anchor="middle" fill="#fff" textLength="52" lengthAdjust="spacingAndGlyphs">YEARS OF BASEBALL</text>' +
    '<g transform="translate(4 0) scale(.62)">' + wm('#d6262e', [['#fff', 2]]).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>' +
    '</svg>';
  // 2001: Topps' 50th year, a gold foil plaque: the wordmark over a tall 50, YEARS up its side
  var Y2001 = '<svg viewBox="0 0 44 60" xmlns="http://www.w3.org/2000/svg"><defs>' + foil('g01', '#f4e3a0', '#c9a24a', '#8a6a24') + '</defs>' +
    '<rect x="1" y="1" width="42" height="58" rx="2" fill="url(#g01)" stroke="#5c4514" stroke-width="1"/>' +
    '<rect x="3.2" y="3.2" width="37.6" height="53.6" rx="1.2" fill="none" stroke="#5c4514" stroke-width=".6"/>' +
    '<g transform="translate(4.5 5) scale(.33)">' + wm('#3e2e0c', []).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>' +
    '<text x="22" y="48.5" font-family="Wax Block,Oswald,Arial Narrow,sans-serif" font-weight="700" font-size="33" text-anchor="middle" fill="#3e2e0c" textLength="32" lengthAdjust="spacingAndGlyphs">50</text>' +
    '<text x="22" y="55.6" font-family="Arial,sans-serif" font-weight="700" font-size="4.6" fill="#3e2e0c" text-anchor="middle" textLength="30" lengthAdjust="spacing">YEARS</text>' +
    '</svg>';
  // 2021: Topps' 70th year, a silver plaque: 70 with a baseball for the 0, the wordmark under it
  var Y2021 = '<svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg"><defs>' + foil('g21', '#f6f7f9', '#b9bdc4', '#8b9098') + '</defs>' +
    '<rect x="1" y="1" width="48" height="48" rx="7" fill="url(#g21)" stroke="#6f747c" stroke-width="1"/>' +
    '<rect x="3.5" y="3.5" width="43" height="43" rx="5" fill="none" stroke="#fff" stroke-width=".8" opacity=".8"/>' +
    '<text x="17" y="29" font-family="Wax Block,Oswald,Arial Narrow,sans-serif" font-weight="700" font-size="24" text-anchor="middle" fill="#5d626a">7</text>' +
    '<circle cx="31" cy="20.5" r="8.6" fill="none" stroke="#5d626a" stroke-width="2.6"/>' + stitches(31, 20.5, 6.6, '#5d626a') +
    '<g transform="translate(6.5 32) scale(.37)">' + wm('#5d626a', []).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>' +
    '</svg>';

  var INK = '#16171a';
  var L = {
    1979: Y1979,
    1981: Y1981,
    1982: wm('#2f7fd0', [['#1b2433', 1.1], ['#fff', 2.2]]),
    1983: wm('#16a04a', [['#fff', 2.4]], { r: 1 }),
    1984: wm('#2a2a2c', [['#fff', 2.4]], { r: 1 }),
    1985: wm(INK, [], { r: 1 }),
    1986: wm(INK, [], { r: 1 }),
    1987: wm(INK, [], { r: 1 }),
    1988: wm('#fbfaf4', [['#3a2a1c', 1.4]]),
    1989: wm('#f6f4ec', [['rgba(40,40,40,.55)', 1]], { r: 1 }),
    1990: wm('#f6f6f2', [['rgba(20,30,60,.5)', 1]], { r: 1 }),
    1991: Y1991,
    1992: wm(INK, []),
    1993: wm('#fafafa', []),
    1994: wm('#fafafa', [['rgba(120,40,90,.55)', 0.9]]),
    1995: wmFoil('f95', '#9a9aa0', '#2a2a2e', '#55555b', [['rgba(255,255,255,.7)', 0.8]]),
    1996: wmFoil('f96', '#c8c8cc', '#3a3a3e', '#7a7a80', [['rgba(0,0,0,.6)', 0.8]]),
    1997: wm('#15161a', [['rgba(255,255,255,.35)', 0.6]]),
    1998: wmFoil('f98', '#c8a85a', '#2e2614', '#8a7135', [['rgba(255,240,200,.5)', 0.6]]),
    1999: wmFoil('f99', '#c9ad6a', '#8f7744', '#6d5a32', []),
    2000: wm('#121214', [['rgba(255,255,255,.35)', 0.6]]),
    2001: Y2001,
    2002: wm('#1b1a16', [['rgba(255,235,180,.45)', 0.6]]),
    2003: wm('#e0362f', [['#3a0f0c', 1]]),
    2004: wm('#de2f2a', []),
    2005: wmFoil('f05', '#e9c878', '#9c7a34', '#6d531f', [['#2a1c08', 0.8]]),
    2006: wm('#e1251f', []),
    2007: wmFoil('f07', '#e6e8ee', '#9aa3b4', '#c9b8d8', []),
    2008: wm(INK, []),
    2009: wm('#1d2330', []),
    2010: wm(INK, []),
    2021: Y2021,
    2011: wmFoil('f11', '#3a3d44', '#14161a', '#2c2f35', [['rgba(220,224,230,.75)', 0.8]])
  };
  // 2012 to 2018 dark foil with a silver edge; 2019 on silver foil (2021 has its 70th-year plaque)
  for (var y = 2012; y <= 2018; y++) L[y] = wmFoil('d' + y, '#40444c', '#121418', '#2a2d33', [['rgba(225,228,234,.8)', 0.8]]);
  for (y = 2019; y <= 2025; y++) if (y !== 2021) L[y] = wmFoil('s' + y, '#ffffff', '#c3c7ce', '#9ea3ab', [['rgba(30,32,38,.45)', 0.7]]);
  root.WaxToppsLogo = L;
  root.WaxToppsMark = wm;   // the 1982-on wordmark in any ink, for the backs (backdesigns.js)
})(typeof window !== 'undefined' ? window : globalThis);
