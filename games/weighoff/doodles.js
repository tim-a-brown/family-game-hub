// Weigh In: the drawings computer players hand in. CouchDoodles.make('what,spot,seed') -> strokes in the same text a
// person's drawing is (couch.js, Drawings: "ink,nib,x,y,…" joined by ";", 1000 by 750). t = spot / 100 is how far from the
// nose's idea to the tail's, and it shows: a tidier or a wilder hairdo, a cat that is a little or almost entirely a teapot.
(function () {
  'use strict';
  var INK = 0, RED = 1, ORA = 2, YEL = 3, GRN = 4, BLU = 5, PUR = 6, PNK = 7, BRN = 8, WHT = 9;
  function make(key) {
    var a = String(key).split(','), t = Math.max(0, Math.min(1, (+a[1] || 0) / 100)), S = (+a[2] || 1) * 7919 + 13, out = [], fill = {};
    function rnd() { S = (S * 1103515245 + 12345) % 2147483648; return S / 2147483648; }
    function j(n) { return (rnd() - .5) * 2 * n; }
    function mix(p, q) { return p + (q - p) * t; }
    // a line through some points, drawn by a hand
    function L(c, w, P, wob) { var o = [c, w], i, k, n; wob = wob == null ? 5 : wob; for (i = 0; i < P.length - 1; i++) { n = Math.max(2, Math.round(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / 38)); for (k = i ? 1 : 0; k <= n; k++) o.push(Math.round(P[i][0] + (P[i + 1][0] - P[i][0]) * k / n + j(wob)), Math.round(P[i][1] + (P[i + 1][1] - P[i][1]) * k / n + j(wob))); } if (P.length === 1) o.push(P[0][0] | 0, P[0][1] | 0, P[0][0] | 0, P[0][1] | 0); out.push(o.join(',')); }
    function E(c, w, x, y, rx, ry, a0, a1, wob) { var P = [], n = Math.max(8, Math.round((rx + ry) / 12)), i, A0 = a0 == null ? -1.7 : a0, A1 = a1 == null ? 4.75 : a1; for (i = 0; i <= n; i++) { var g = A0 + (A1 - A0) * i / n; P.push([x + Math.cos(g) * rx, y + Math.sin(g) * ry]); } curve(c, w, P, wob); }
    function curve(c, w, P, wob) { var o = [c, w]; wob = wob == null ? 4 : wob; P.forEach(function (p) { o.push(Math.round(p[0] + j(wob)), Math.round(p[1] + j(wob))); }); out.push(o.join(',')); }
    // colored in, by scribbling back and forth
    function fillE(c, x, y, rx, ry) { var o = [c, 2], k, n = Math.ceil(2 * ry / 27), s = 1; for (k = 0; k <= n; k++) { var yy = y - ry * .86 + k * ry * 1.72 / Math.max(1, n), h = rx * .92 * Math.sqrt(Math.max(.02, 1 - Math.pow((yy - y) / ry, 2))) - 8; o.push(Math.round(x - s * h + j(5)), Math.round(yy + j(4)), Math.round(x + s * h + j(5)), Math.round(yy + 8 + j(4))); s = -s; } fill[out.length] = 1; out.push(o.join(',')); }
    function fillR(c, x, y, w, h) { var o = [c, 2], k, n = Math.ceil((h - 34) / 27), s = 0; for (k = 0; k <= n; k++) { var yy = y + 18 + k * (h - 36) / Math.max(1, n); o.push(Math.round(x + (s ? w - 18 : 18) + j(4)), Math.round(yy + j(3)), Math.round(x + (s ? 18 : w - 18) + j(4)), Math.round(yy + 6 + j(3))); s = 1 - s; } fill[out.length] = 1; out.push(o.join(',')); }
    function R(c, w, x, y, ww, h, wob) { L(c, w, [[x, y], [x + ww, y], [x + ww, y + h], [x, y + h], [x, y - 4]], wob); }
    function dot(c, w, x, y) { L(c, w, [[x, y]], 0); }
    function eyes(x, y, d, r, big) { E(INK, 0, x - d, y, r, r * (big || 1)); E(INK, 0, x + d, y, r, r * (big || 1)); dot(INK, 1, x - d + 3, y + 3); dot(INK, 1, x + d + 3, y + 3); }
    function smile(x, y, w, h) { E(INK, 1, x, y, w, h, .3, 2.85); }
    function teeth(x, y, w, n, h) { var P = [], i; for (i = 0; i <= n * 2; i++) P.push([x - w + i * w / n, y + (i % 2 ? h : 0)]); L(INK, 0, P, 2); }
    var many = function (lo, hi) { return Math.round(mix(lo, hi)); }, i, k, x, y;

    var W = {
      monster: function () {
        var c = t < .4 ? PNK : t < .7 ? PUR : RED; fillE(c, 500, 400, 210, 230); E(INK, 1, 500, 400, 225, 245);
        L(INK, 1, [[340, 230], [300 - 60 * t, 120 - 70 * t], [420, 180]]); L(INK, 1, [[660, 230], [700 + 60 * t, 120 - 70 * t], [580, 180]]);
        fillE(WHT, 420, 330, 46, 46); fillE(WHT, 580, 330, 46, 46); eyes(500, 330, 80, 50);
        if (t > .35) { L(INK, 1, [[350, 250], [470, 250 + 60 * t]]); L(INK, 1, [[650, 250], [530, 250 + 60 * t]]); }
        if (t < .4) { smile(500, 430, 90, 60); L(INK, 1, [[290, 400], [130, 300]]); L(INK, 1, [[710, 400], [870, 300]]); fillE(RED, 870, 200, 30, 26); }
        else { fillE(INK, 500, 500, 130 * t + 20, 50 + 30 * t); out.push(out.pop()); var P = [], n = many(3, 8); for (i = 0; i <= n * 2; i++) P.push([500 - 130 * t + i * 130 * t / n, 455 + (i % 2 ? 30 + 45 * t : 0)]); L(WHT, 1, P, 1); L(INK, 1, [[290, 420], [170, 520], [120, 480]]); L(INK, 1, [[170, 520], [130, 560]]); L(INK, 1, [[710, 420], [830, 520], [880, 480]]); L(INK, 1, [[830, 520], [870, 560]]); }
        L(INK, 1, [[430, 640], [430, 710], [390, 712]]); L(INK, 1, [[570, 640], [570, 710], [610, 712]]);
      },
      house: function () {
        var tilt = 60 * t; fillR(t < .5 ? YEL : PUR, 300, 340, 400, 320); L(INK, 1, [[300 - tilt * .3, 330], [300, 670], [700, 670], [700 + tilt * .4, 330]]);
        L(t < .5 ? RED : INK, 2, [[260, 340], [500 + tilt, 140], [740, 340]]); L(INK, 1, [[250, 345], [500 + tilt, 130], [750, 345], [250, 345]]);
        R(INK, 1, 455, 520, 95, 150); if (t < .5) { fillR(BRN, 458, 522, 90, 146); dot(YEL, 1, 532, 600); }
        [[340, 390], [580, 390]].forEach(function (w) { R(INK, 1, w[0], w[1], 85, 85); if (t < .5) { L(INK, 0, [[w[0] + 42, w[1]], [w[0] + 42, w[1] + 85]]); L(INK, 0, [[w[0], w[1] + 42], [w[0] + 85, w[1] + 42]]); } else { fillR(YEL, w[0] + 2, w[1] + 2, 81, 81); L(INK, 0, [[w[0] - 10, w[1] + 20], [w[0] + 95, w[1] + 66]]); L(INK, 0, [[w[0] - 5, w[1] + 70], [w[0] + 90, w[1] + 15]]); } });
        if (t < .45) { curve(INK, 1, [[640, 190], [650, 150], [690, 130], [670, 90], [720, 60]]); for (i = 0; i < 5; i++) { x = 120 + i * 34; L(GRN, 0, [[x, 670], [x, 620]]); E(RED, 1, x, 606, 9, 9); } fillE(YEL, 870, 120, 50, 50); }
        else { for (i = 0; i < many(1, 5); i++) { x = 120 + (i * 197) % 780; y = 90 + (i * 83) % 170; L(INK, 1, [[x - 46, y - 14], [x - 20, y + 10], [x, y - 6], [x + 20, y + 10], [x + 46, y - 14]], 2); } if (t > .6) { curve(INK, 1, [[800, 640], [780, 520], [830, 450], [885, 520], [870, 640], [850, 615], [830, 640], [815, 615], [800, 640]]); dot(INK, 1, 815, 520); dot(INK, 1, 850, 520); E(INK, 1, 832, 560, 10, 14); } L(BRN, 1, [[150, 680], [150, 470], [90, 400]]); L(BRN, 1, [[150, 520], [210, 430]]); }
      },
      sandwich: function () {
        var n = many(1, 10), h = 44, y0 = 660; fillR(BRN, 300, y0 - 50, 400, 60); R(INK, 1, 295, y0 - 55, 410, 66); y = y0 - 60;
        for (i = 0; i < n; i++) { var c = [GRN, RED, YEL, PNK, GRN, BRN][i % 6], dx = j(20 * t); y -= h; if (c === GRN) { var P = []; for (k = 0; k <= 12; k++) P.push([280 + dx + k * 37, y + 18 + (k % 2 ? 16 : -8)]); L(GRN, 2, P, 3); } else { fillR(c, 300 + dx, y, 400, 42); L(INK, 0, [[296 + dx, y + 2], [704 + dx, y + 2]]); } }
        y -= 20; E(BRN, 2, 500, y, 200, 70, 3.2, 6.25); E(BRN, 2, 500, y + 4, 150, 40, 3.2, 6.25); E(INK, 1, 500, y + 10, 215, 95, 3.14, 6.29); L(INK, 1, [[285, y + 12], [715, y + 12]]);
        [[420, -45], [500, -62], [580, -45]].forEach(function (s) { L(WHT, 0, [[s[0], y + s[1]], [s[0] + 14, y + s[1] + 5]], 0); });
        if (n > 5) { L(BRN, 0, [[500, y - 80], [500, y - 130]]); E(GRN, 1, 500, y - 140, 14, 11); }
      },
      hair: function () {
        E(INK, 1, 500, 470, 150, 185); eyes(500, 450, 58, 22); smile(500, 520, 55, 40); L(INK, 1, [[500, 470], [488, 510], [505, 512]]);
        var c = [BRN, ORA, PNK, GRN][many(0, 3)], n = many(9, 34), len = mix(24, 260);
        if (t < .25) { E(c, 2, 500, 385, 150, 110, 3.2, 6.2); E(c, 2, 500, 365, 120, 80, 3.3, 6.1); L(INK, 0, [[540, 290], [560, 340]]); }
        else for (i = 0; i < n; i++) { var g = 3 + 3.4 * i / (n - 1), r = 150, l = len * (.6 + rnd() * .7), x1 = 500 + Math.cos(g) * r, y1 = 420 + Math.sin(g) * 140, P = [[x1, y1]]; for (k = 1; k <= 4; k++) P.push([x1 + Math.cos(g) * l * k / 4 + (k % 2 ? 1 : -1) * 26 * t, Math.max(20, y1 + Math.sin(g) * l * k / 4 + j(20 * t))]); curve(c, t > .5 ? 1 : 2, P, 4); }
        if (t > .7) { L(BRN, 1, [[690, 130], [760, 160]]); fillE(BLU, 720, 118, 28, 20); dot(INK, 0, 732, 112); L(ORA, 1, [[748, 118], [768, 122]]); }
      },
      face: function () {
        fillE(YEL, 500, 385, 230, 240); E(INK, 1, 500, 385, 245, 255); var r = mix(26, 74); fillE(WHT, 410, 330, r, r); fillE(WHT, 590, 330, r * mix(1, 1.3), r * mix(1, 1.3)); E(INK, 1, 410, 330, r, r); E(INK, 1, 590, 330, r * mix(1, 1.3), r * mix(1, 1.3));
        if (t < .35) { L(INK, 1, [[380, 322], [440, 322]]); L(INK, 1, [[560, 322], [620, 322]]); dot(INK, 1, 412, 340); dot(INK, 1, 592, 340); L(INK, 1, [[430, 500], [570, 500 + 14 * t]]); }
        else { dot(INK, 1, 410 - 30 * t, 330 - 20 * t); dot(INK, 1, 590 + 36 * t, 330 + 30 * t); if (t > .55) { curve(RED, 0, [[410 - 60, 330], [380, 340], [372, 355]]); curve(RED, 0, [[640, 300], [620, 310]]); } fillE(RED, 500, 505, 120 * t, 80 * t); E(INK, 1, 500, 505, 130 * t + 10, 90 * t + 6); curve(PNK, 2, [[500, 520], [540, 600], [520 + 80 * t, 640 + 40 * t]]); }
        if (t > .5) for (i = 0; i < 3; i++) { x = 190 + i * 300; curve(INK, 1, [[x, 90], [x + 25, 60], [x + 50, 90], [x + 25, 115], [x + 5, 90], [x + 30, 78]]); } if (t > .75) { L(INK, 1, [[330, 190], [300, 90]]); L(INK, 1, [[420, 145], [440, 40]]); L(INK, 1, [[660, 180], [720, 80]]); } else if (t < .25) { L(BLU, 1, [[760, 200], [810, 200], [760, 250], [810, 250]]); L(BLU, 0, [[830, 130], [865, 130], [830, 165], [865, 165]]); }
      },
      cloud: function () {
        var c = t < .35 ? BLU : t < .7 ? PUR : INK, w = t < .35 ? 1 : 2; [[330, 330, 100], [450, 250, 130], [600, 280, 120], [700, 360, 90]].forEach(function (b) { if (t > .35) fillE(c, b[0], b[1], b[2] * .9, b[2] * .8); }); E(t < .35 ? BLU : INK, 1, 330, 340, 110, 90, 1.4, 5.0); E(t < .35 ? BLU : INK, 1, 450, 250, 135, 120, 3.2, 6); E(t < .35 ? BLU : INK, 1, 610, 290, 125, 115, 3.9, 6.6); E(t < .35 ? BLU : INK, 1, 710, 370, 95, 80, 4.6, 8); L(t < .35 ? BLU : INK, 1, [[330, 430], [700, 450]]);
        var f = t > .35 ? WHT : INK; if (t < .4) { dot(f, 1, 460, 330); dot(f, 1, 560, 330); smile(510, 350, 40, 28); } else { L(f, 1, [[420, 290], [480, 315]]); L(f, 1, [[600, 290], [540, 315]]); dot(f, 1, 462, 335); dot(f, 1, 560, 335); E(f, 1, 510, 395, 40, 16, 3.3, 6.1); }
        for (i = 0; i < many(0, 5); i++) { x = 330 + i * 95; L(YEL, 2, [[x + 20, 460], [x - 20, 550], [x + 25, 550], [x - 25, 680]], 3); } if (t > .25) for (i = 0; i < many(4, 14); i++) { x = 290 + (i * 137) % 460; y = 480 + (i * 71) % 200; L(BLU, 0, [[x, y], [x - 12, y + 40]], 1); }
        if (t < .3) { fillE(YEL, 170, 130, 60, 60); for (i = 0; i < 8; i++) L(YEL, 1, [[170 + Math.cos(i * .785) * 84, 130 + Math.sin(i * .785) * 84], [170 + Math.cos(i * .785) * 116, 130 + Math.sin(i * .785) * 116]], 2); }
      },
      snowman: function () {
        var m = t, hy = mix(210, 560), by = mix(420, 620), sq = mix(1, .35); if (t > .2) { fillE(BLU, 500, 670, 120 + 280 * m, 26 + 22 * m); E(INK, 0, 500, 670, 140 + 290 * m, 34 + 24 * m); }
        if (t < .92) { E(INK, 1, 500, by + 90 * sq, 150 + 40 * m, 150 * sq); } E(INK, 1, 500, hy, 92 + 26 * m, 92 * mix(1, .7)); dot(INK, 1, 465, hy - 18); dot(INK, 1, 535, hy - 18 + 14 * m); L(ORA, 2, [[500, hy + 6], [580, hy + 16 + 46 * m]], 2); if (t < .5) smile(500, hy + 22, 40, 24); else E(INK, 1, 500, hy + 50, 30, 14, 3.3, 6.1);
        fillR(INK, 440, hy - 170, 120, 80); L(INK, 2, [[400, hy - 84 + 20 * m], [600, hy - 84 - 24 * m]]); if (t < .8) { L(BRN, 1, [[360, by + 20], [230, by - 60 + 160 * m]]); L(BRN, 1, [[640, by + 20], [770, by - 60 + 160 * m]]); [0, 1, 2].forEach(function (q) { if (q * 40 * sq < 130 * sq) dot(INK, 1, 500, by + 30 + q * 50 * sq); }); }
        if (t > .5) { fillE(YEL, 850, 110, 62, 62); for (i = 0; i < 9; i++) L(YEL, 1, [[850 + Math.cos(i * .7) * 84, 110 + Math.sin(i * .7) * 84], [850 + Math.cos(i * .7) * 124, 110 + Math.sin(i * .7) * 124]], 2); }
      },
      cactus: function () {
        L(GRN, 2, [[500, 640], [500, 200]], 3); L(GRN, 2, [[470, 640], [470, 210]], 3); L(GRN, 2, [[530, 640], [530, 210]], 3); L(GRN, 2, [[470, 470], [340, 470], [340, 330]], 3); L(GRN, 2, [[530, 420], [670, 420], [670, 270]], 3);
        var n = many(3, 64); for (i = 0; i < n; i++) { k = i % 5; var q = [[440, 230 + rnd() * 380, -1, 0], [562, 230 + rnd() * 380, 1, 0], [312, 330 + rnd() * 130, -1, -.2], [698, 270 + rnd() * 140, 1, -.2], [470 + rnd() * 60, 178, 0, -1]][k], l = mix(18, 46); L(INK, 0, [[q[0], q[1]], [q[0] + q[2] * l, q[1] + q[3] * l + j(12)]], 1); }
        fillR(ORA, 380, 620, 240, 100); L(INK, 1, [[370, 620], [395, 725], [605, 725], [630, 620], [370, 620]]); if (t < .5) { dot(INK, 1, 475, 330); dot(INK, 1, 530, 330); smile(502, 345, 28, 22); E(PNK, 2, 500, 165, 20, 12); } else { L(INK, 1, [[455, 300], [490, 322]]); L(INK, 1, [[548, 300], [514, 322]]); dot(INK, 1, 478, 340); dot(INK, 1, 526, 340); E(INK, 1, 502, 395, 26, 12, 3.3, 6.1); }
      },
      cake: function () {
        fillR(PNK, 260, 470, 480, 190); R(INK, 1, 255, 465, 490, 200); curve(WHT, 2, [[270, 480], [310, 520], [350, 480], [400, 530], [450, 480], [500, 520], [550, 480], [600, 530], [650, 480], [700, 520], [730, 480]]); L(BLU, 1, [[200, 672], [800, 672]]);
        var n = t < .05 ? 1 : many(1, 40); for (i = 0; i < n; i++) { var row = Math.floor(i / 14), q = i % 14, tot = Math.min(14, n - row * 14); x = 500 + (q - (tot - 1) / 2) * Math.min(60, 440 / tot); y = 460 - row * 14; L([BLU, GRN, PUR, RED][i % 4], tot > 9 ? 0 : 1, [[x, y], [x, y - 70 + row * -26]], 2); y = y - 84 - row * 26; L(i % 2 ? ORA : YEL, 1, [[x, y + 4], [x, y - 14 - 40 * t * rnd()]], 1); }
        if (t > .65) { for (i = 0; i < 7; i++) curve(ORA, 2, [[300 + i * 66, 330], [290 + i * 66 + j(20), 240 + j(30)], [310 + i * 66, 150 + j(50)]]); for (i = 0; i < 4; i++) curve(INK, 0, [[340 + i * 110, 110], [360 + i * 110, 70], [340 + i * 110, 40], [365 + i * 110, 15]]); }
      },
      tower: function () {
        var n = 7, sx = 0, w = 220, h = 78; for (i = 0; i < n; i++) { sx += (i ? 1 : 0) * mix(0, 34) * (i % 3 === 1 ? 1.5 : .8); x = 380 + sx - 60 * t; y = 660 - (i + 1) * h; fillR([RED, BLU, YEL, GRN, ORA, PUR, PNK][i], x + 3, y + 3, w - i * 12 - 6, h - 6); L(INK, 1, [[x, y + j(16 * t)], [x + w - i * 12, y + j(26 * t)], [x + w - i * 12, y + h], [x, y + h], [x, y]], 3); }
        x = 380 + sx - 60 * t + 60; y = 660 - n * h; E(INK, 1, x + 20, y - 34, 26, 26); L(INK, 1, [[x + 20, y - 8], [x + 20, y]]); if (t > .5) { L(INK, 1, [[x - 30, y - 60], [x + 5, y - 26]]); L(INK, 1, [[x + 72, y - 60], [x + 36, y - 26]]); E(INK, 0, x + 20, y - 26, 8, 9); for (i = 0; i < 4; i++) curve(INK, 0, [[740 + i * 40, 250 + i * 70], [760 + i * 40, 270 + i * 70], [740 + i * 40, 295 + i * 70]]); } else { L(INK, 1, [[x - 8, y - 40], [x + 10, y - 40]]); smile(x + 20, y - 34, 14, 12); }
        L(BRN, 1, [[150, 664], [850, 664]]); if (t > .7) { fillR(BRN, 700, 610, 60, 50); fillR(GRN, 180, 620, 70, 40); }
      },
      spider: function () {
        var r = mix(80, 165), c = t < .4 ? PUR : INK; for (i = 0; i < 4; i++) [-1, 1].forEach(function (s) { L(INK, t > .5 ? 1 : 0, [[500 + s * r * .7, 400 + (i - 1.5) * 34], [500 + s * (r + 90 + 70 * t), 260 + i * 60 - 60 * t], [500 + s * (r + 150 + 130 * t), 470 + i * 66]], 3); }); fillE(c, 500, 400, r, r * .92); E(INK, 1, 500, 400, r + 8, r); L(INK, 0, [[500, 400 - r], [500, 0]], 1);
        if (t < .5) { fillE(WHT, 470, 380, 26, 26); fillE(WHT, 530, 380, 26, 26); eyes(500, 380, 32, 26); L(WHT, 1, [[470, 430], [500, 446], [530, 430]], 1); fillR(RED, 452, 400 - r - 46, 96, 48); L(RED, 1, [[430, 400 - r], [570, 400 - r]]); }
        else { [[430, 350], [480, 330], [530, 330], [575, 350], [455, 395], [550, 395]].forEach(function (e, q) { dot(RED, q < 4 ? 2 : 1, e[0], e[1]); }); L(WHT, 1, [[430, 450], [455, 490], [475, 455], [500, 500 + 20 * t], [525, 455], [548, 490], [572, 450]], 1); }
      },
      fish: function () {
        var L0 = mix(120, 330), h = mix(75, 175), c = t < .5 ? ORA : GRN; fillE(c, 470, 400, L0, h); E(INK, 1, 470, 400, L0 + 8, h + 8); L(c, 2, [[470 + L0, 400], [580 + L0, 320], [580 + L0, 480], [470 + L0, 400]], 3); L(INK, 1, [[470 + L0, 395], [600 + L0, 300], [570 + L0, 400], [600 + L0, 500], [470 + L0, 405]], 3); x = 470 - L0 * .55; fillE(WHT, x, 370, 24 + 14 * t, 24 + 14 * t); E(INK, 1, x, 370, 26 + 14 * t, 26 + 14 * t); dot(INK, 1, x - 4, 372);
        if (t < .5) { smile(470 - L0 * .74, 410, 22, 20); [0, 1, 2].forEach(function (q) { E(BLU, 0, 470 - L0 - 50 - q * 22, 330 - q * 70, 12 + q * 5, 12 + q * 5); }); if (t < .3) { E(BLU, 1, 480, 400, 330, 290); } } else { L(INK, 1, [[x - 40, 310], [x + 40, 340]]); fillE(RED, 470 - L0 * .72, 465, L0 * .26, 34); L(WHT, 1, [[470 - L0 * .95, 440], [470 - L0 * .86, 480], [470 - L0 * .76, 442], [470 - L0 * .66, 484], [470 - L0 * .55, 446]], 1); for (i = 0; i < 6; i++) L(INK, 1, [[330 + i * 70, 400 - h + 6], [350 + i * 70, 400 - h - 60 * t], [380 + i * 70, 400 - h + 8]], 2); }
        curve(BLU, 1, [[60, 90], [150, 60], [240, 90], [330, 60], [420, 90], [510, 60], [600, 90], [690, 60], [780, 90], [870, 60], [950, 90]]); if (t > .7) { R(BRN, 1, 420, 30, 90, 40); L(INK, 0, [[465, 30], [465, -4]]); }
      },
      catpot: function () { // cat -> teapot: the ears give way to a lid, the tail to a handle, a paw to a spout
        var c = t < .5 ? ORA : BLU; fillE(c, 500, 430, 200, 185); E(INK, 1, 500, 430, 212, 198); if (t < .72) { L(INK, 1, [[350, 300], [330, 150 + 60 * t], [440, 245]]); L(INK, 1, [[650, 300], [670, 150 + 60 * t], [560, 245]]); }
        if (t > .3) { E(INK, 1, 500, 240, 110, 28); E(INK, 1, 500, 196, 20, 20); } eyes(500, 400, 72, 26); L(PNK, 2, [[492, 452], [508, 452]], 1); curve(INK, 1, [[450, 480], [475, 500], [500, 478], [525, 500], [550, 480]]);
        if (t < .8) [-1, 1].forEach(function (s) { L(INK, 0, [[500 + s * 90, 450], [500 + s * 220, 425]]); L(INK, 0, [[500 + s * 90, 470], [500 + s * 220, 478]]); });
        if (t > .22) { L(INK, 1, [[300, 500], [190, 440], [130, 290], [180, 280], [250, 380], [310, 400]], 3); for (i = 0; i < many(0, 3); i++) curve(INK, 0, [[150 + i * 26, 250], [130 + i * 26, 210], [160 + i * 26, 170], [140 + i * 26, 130]]); } if (t > .4) E(INK, 2, 715, 430, 95, 105, -1.3, 1.3); else curve(ORA, 2, [[690, 520], [800, 540], [840, 420], [800, 320], [850, 260]]);
        if (t < .5) { L(INK, 1, [[420, 630], [420, 690], [390, 692]]); L(INK, 1, [[580, 630], [580, 690], [610, 692]]); } else L(INK, 2, [[400, 640], [600, 640]]);
      },
      snowcactus: function () {
        var c = t > .45; if (c) { L(GRN, 2, [[500, 650], [500, 230]], 3); L(GRN, 2, [[460, 650], [460, 250]], 3); L(GRN, 2, [[540, 650], [540, 250]], 3); L(GRN, 2, [[460, 470], [330, 460], [320, 340]], 3); L(GRN, 2, [[540, 430], [670, 420], [680, 300]], 3); } else { E(INK, 1, 500, 560, 160, 130); E(INK, 1, 500, 370, 115, 95); E(INK, 1, 500, 220, 82, 78); L(GRN, 2, [[385, 370], [270, 360], [262, 250]], 3); L(GRN, 2, [[615, 370], [730, 360], [738, 250]], 3); }
        for (i = 0; i < many(8, 46); i++) { var q = c ? [i % 2 ? 425 : 576, 260 + rnd() * 370] : [500 + (i % 2 ? 1 : -1) * 150, 480 + rnd() * 140]; L(INK, 0, [[q[0], q[1]], [q[0] + (q[0] < 500 ? -30 : 30), q[1] + j(12)]], 1); }
        y = c ? 330 : 215; dot(INK, 1, 470, y - 14); dot(INK, 1, 530, y - 14); if (t < .85) L(ORA, 2, [[500, y + 8], [590, y + 22]], 2); smile(500, y + 26, 34, 22); if (t < .75) { fillR(INK, 440, y - 150, 120, 70); L(INK, 2, [[400, y - 78], [600, y - 78]]); } if (t < .6) L(RED, 2, [[430, y + 78], [570, y + 78], [600, y + 150]], 3); if (!c) [0, 1, 2].forEach(function (z) { dot(INK, 1, 500, 340 + z * 40); });
      },
      fishbike: function () {
        [[300, 560], [700, 560]].forEach(function (w) { var r = mix(70, 125); E(INK, 1, w[0], w[1], r, r); for (i = 0; i < many(0, 6); i++) L(INK, 0, [[w[0], w[1]], [w[0] + Math.cos(i * 1.05) * r, w[1] + Math.sin(i * 1.05) * r]], 1); }); var h = mix(130, 34); fillE(ORA, 490, 380, 210, h); E(INK, 1, 490, 380, 220, h + 8);
        L(INK, 1, [[330, 420], [300, 560]]); L(INK, 1, [[640, 420], [700, 560]]); if (t > .35) { L(INK, 1, [[300, 560], [500, 560], [640, 400]]); L(INK, 1, [[500, 560], [430, 390]]); } if (t < .85) { L(INK, 1, [[700, 380], [820, 290], [790, 380], [820, 480], [700, 385]]); fillE(WHT, 370, 350, 30, 30); E(INK, 1, 370, 350, 32, 32); dot(INK, 1, 364, 352); smile(330, 400, 30, 20); E(INK, 0, 480, 385, 36, 50, -1.2, 1.2); E(INK, 0, 560, 385, 36, 46, -1.2, 1.2); }
        if (t > .25) { L(INK, 1, [[340, 330], [300, 220], [230, 210]]); L(INK, 2, [[520, 380 - h - 20], [610, 380 - h - 24]]); L(INK, 1, [[565, 380 - h - 16], [565, 380 - h + 10]]); }
      },
      robohouse: function () {
        fillR(t < .5 ? BLU : YEL, 330, 330, 340, 270); R(INK, 1, 325, 325, 350, 280); if (t < .5) { fillR(BLU, 400, 160, 200, 140); R(INK, 1, 395, 155, 210, 150); L(INK, 1, [[500, 155], [500, 95]]); dot(RED, 2, 500, 85); } if (t > .3) { L(RED, 2, [[290, 325 - (t < .5 ? 175 : 0)], [500, 160 - (t < .5 ? 110 : 0)], [710, 325 - (t < .5 ? 175 : 0)]], 3); }
        y = t < .5 ? 220 : 400; [[450, y], [550, y]].forEach(function (w) { fillR(WHT, w[0] - 34, w[1] - 32, 68, 64); R(INK, 1, w[0] - 36, w[1] - 34, 72, 68); L(INK, 0, [[w[0], w[1] - 34], [w[0], w[1] + 34]]); L(INK, 0, [[w[0] - 36, w[1]], [w[0] + 36, w[1]]]); });
        R(INK, 1, 455, 480, 90, 125); fillR(BRN, 458, 484, 84, 118); if (t < .8) { L(INK, 1, [[325, 400], [230, 430], [210, 540]]); L(INK, 1, [[675, 400], [770, 430], [790, 540]]); E(INK, 1, 208, 560, 20, 22, -1, 4); E(INK, 1, 792, 560, 20, 22, -1, 4); L(INK, 1, [[400, 605], [400, 690], [360, 692]]); L(INK, 1, [[600, 605], [600, 690], [640, 692]]); } if (t > .55) { L(INK, 1, [[620, 240], [620, 170], [670, 170], [670, 280]]); curve(INK, 1, [[645, 150], [670, 120], [645, 90], [680, 60]]); L(GRN, 2, [[120, 700], [880, 700]]); }
      },
      duckboat: function () {
        fillE(t < .5 ? YEL : BRN, 480, 520, 250, 110); curve(INK, 1, [[230, 470], [260, 600], [400, 640], [600, 640], [720, 590], [760, 460], [640, 440], [230, 455]]); if (t < .85) { fillE(YEL, 250, 330, 82, 80); E(INK, 1, 250, 330, 92, 90); dot(INK, 1, 235, 310); L(ORA, 2, [[165, 345], [100, 360], [165, 372]], 2); if (t > .4) { L(INK, 1, [[170, 290], [330, 270]]); dot(INK, 2, 225, 312); fillR(INK, 185, 215, 130, 50); } }
        if (t > .22) { L(BRN, 2, [[490, 450], [490, mix(300, 70)]], 2); y = mix(300, 90); L(INK, 1, [[490, y], [700, y + 90], [660, 400], [490, 400]], 3); if (t > .4) { fillR(INK, 530, y + 110, 110, 100); E(WHT, 1, 585, y + 150, 20, 20); L(WHT, 1, [[550, y + 190], [620, y + 175]], 1); } } else curve(INK, 1, [[420, 520], [520, 470], [600, 540], [500, 580], [430, 540]]);
        for (i = 0; i < many(0, 4); i++) { E(INK, 1, 380 + i * 90, 540, 20, 20); } curve(BLU, 2, [[60, 670], [160, 640], [260, 670], [360, 640], [460, 670], [560, 640], [660, 670], [760, 640], [860, 670], [940, 645]]);
      },
      bugbus: function () {
        var n = 5, sq = t; for (i = 0; i < n; i++) { x = 220 + i * 130; y = 440 + (i % 2 ? -26 : 14) * (1 - sq); if (sq < .5) { fillE(i % 2 ? GRN : YEL, x, y, 72, 72); E(INK, 1, x, y, 80, 80); } } if (sq >= .5) { fillR(YEL, 150, 340, 660, 210); R(INK, 1, 145, 335, 670, 220); L(INK, 1, [[145, 500], [815, 500]]); }
        for (i = 0; i < n; i++) { x = 220 + i * 130; if (t > .25 && i) { R(INK, 1, x - 44, 375, 82, 66); E(INK, 0, x - 4, 415, 16, 18); } if (t < .7) { L(INK, 1, [[x - 20, 520 + 20 * t], [x - 28, 600]]); L(INK, 1, [[x + 22, 520 + 20 * t], [x + 30, 600]]); } } if (t > .45) [[270, 580], [690, 580]].forEach(function (w) { fillE(INK, w[0], w[1], 46, 46); dot(WHT, 2, w[0], w[1]); });
        eyes(212, 415, 28, 20); smile(210, 450, 34, 24); if (t < .85) { curve(INK, 1, [[180, 350], [160, 290], [120, 270]]); curve(INK, 1, [[240, 350], [260, 290], [300, 270]]); } if (t > .6) { R(RED, 1, 820, 380, 50, 50); L(INK, 0, [[812, 405], [822, 405]]); }
      },
      owlclock: function () {
        var c = t < .5 ? BRN : RED; fillE(c, 500, 420, 190, 210); E(INK, 1, 500, 420, 205, 225); if (t < .75) { L(INK, 1, [[350, 270], [330, 160], [440, 225]]); L(INK, 1, [[650, 270], [670, 160], [560, 225]]); } if (t > .3) { E(INK, 1, 390, 190, 62, 48, 2.6, 6.2); E(INK, 1, 610, 190, 62, 48, 3.2, 6.8); L(INK, 1, [[500, 190], [500, 150]]); }
        if (t < .55) { [[430, 350], [570, 350]].forEach(function (e) { fillE(WHT, e[0], e[1], 58, 58); E(INK, 1, e[0], e[1], 62, 62); if (t > .2) { L(INK, 1, [[e[0], e[1]], [e[0], e[1] - 40]]); L(INK, 1, [[e[0], e[1]], [e[0] + 28, e[1] + 10]]); } else dot(INK, 2, e[0], e[1]); }); L(ORA, 2, [[490, 400], [500, 440], [512, 400]], 2); [0, 1, 2].forEach(function (z) { curve(INK, 0, [[430 + z * 50, 510], [455 + z * 50, 530], [480 + z * 50, 510]]); }); }
        else { fillE(WHT, 500, 420, 150, 160); E(INK, 1, 500, 420, 156, 166); for (i = 0; i < 12; i++) L(INK, 1, [[500 + Math.cos(i * .5236) * 128, 420 + Math.sin(i * .5236) * 138], [500 + Math.cos(i * .5236) * 146, 420 + Math.sin(i * .5236) * 156]], 1); L(INK, 1, [[500, 420], [500, 320]]); L(INK, 1, [[500, 420], [580, 450]]); if (t < .85) { eyes(500, 370, 50, 20); L(ORA, 2, [[494, 410], [500, 430], [508, 410]], 1); } }
        L(ORA, 1, [[430, 640], [410, 700]]); L(ORA, 1, [[570, 640], [590, 700]]); if (t < .6) { curve(INK, 1, [[300, 380], [240, 480], [310, 560]]); curve(INK, 1, [[700, 380], [760, 480], [690, 560]]); } if (t > .6) { [[230, 150], [770, 150]].forEach(function (z, q) { L(INK, 1, [[z[0], z[1]], [z[0] + (q ? 50 : -50), z[1] - 40]]); L(INK, 1, [[z[0], z[1] + 50], [z[0] + (q ? 64 : -64), z[1] + 46]]); }); }
      },
      spiderlamp: function () {
        var L1 = function (s, k2) { return [[500 + s * 60, 330 + k2 * 24], [500 + s * 220, 260 + k2 * 60], [500 + s * 270, 420 + k2 * 60]]; }; for (i = 0; i < 4; i++) if (i / 4 >= t - .3) [-1, 1].forEach(function (s) { L(INK, 1, L1(s, i), 3); });
        if (t > .3) { fillE(YEL, 500, 300, 150 * t + 40, 90 * t + 20); L(ORA, 2, [[400 - 60 * t, 340], [430, 180], [570, 180], [600 + 60 * t, 340]], 3); L(INK, 1, [[390 - 60 * t, 345], [425, 170], [575, 170], [610 + 60 * t, 345], [390 - 60 * t, 345]], 3); } else { fillE(PUR, 500, 350, 120, 110); E(INK, 1, 500, 350, 130, 120); L(INK, 0, [[500, 230], [500, 0]]); }
        if (t > .22) { L(INK, 2, [[500, 360], [500, 640]], 2); L(INK, 2, [[400, 660], [600, 660]], 2); } y = t > .3 ? 275 : 330; if (t < .9) { fillE(WHT, 465, y, 26, 26); fillE(WHT, 535, y, 26, 26); eyes(500, y, 35, 27); smile(500, y + 34, 26, 16); } if (t > .5) for (i = 0; i < 5; i++) L(YEL, 1, [[380 + i * 60, 400], [360 + i * 70, 470]], 2); if (t > .4) { L(INK, 0, [[590, 350], [590, 430]]); dot(INK, 1, 590, 440); }
      }
    };
    try { (W[a[0]] || W.face)(); } catch (e) { console.error(e); }
    return mess().join(';');

    // Nobody draws like that with a finger on a phone against the clock (Tim, 2026-12-31: "be messier with the bot drawings"). So the
    // whole sheet leans and squashes a little, lines wander, miss where they started or are gone over twice, the coloring in
    // runs out early and outside the lines, and now and then something is scribbled out. Small parts move least, so a face
    // is still a face and it still shows how far along the scale it is
    function mess() {
      var R = [], lean = j(.15), sx = .88 + rnd() * .18, sy = .86 + rnd() * .18, sh = j(.1), ox = j(26), oy = j(16);
      function put(c, w, P) { var q = [c, w]; P.forEach(function (p) { var x = (p[0] - 500) * sx + (p[1] - 390) * sh, y = (p[1] - 390) * sy; q.push(Math.max(8, Math.min(992, Math.round(500 + ox + x * Math.cos(lean) - y * Math.sin(lean)))), Math.max(8, Math.min(742, Math.round(385 + oy + x * Math.sin(lean) + y * Math.cos(lean))))); }); R.push(q.join(',')); }
      function wander(P, d, k) { var A = Math.min(20, 3 + d * .052) * k, f = .5 + rnd() * .5, h = rnd() * 7, g = rnd() * 7, off = Math.min(13, 2 + d * .03) * k, dx = j(off), dy = j(off); return P.map(function (p, n) { return [p[0] + dx + Math.sin(n * f + h) * A + j(1.5), p[1] + dy + Math.cos(n * f * .8 + g) * A + j(1.5)]; }); }
      out.forEach(function (str, n) {
        var q = str.split(',').map(Number), P = [], i, x0 = 1e4, x1 = -1e4, y0 = 1e4, y1 = -1e4; for (i = 2; i < q.length; i += 2) { P.push([q[i], q[i + 1]]); x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); }
        var d = Math.hypot(x1 - x0, y1 - y0), cx = (x0 + x1) / 2; if (P.length < 3) { var mx = j(5), my = j(5); put(q[0], q[1], P.map(function (p) { return [p[0] + mx, p[1] + my]; })); return; }
        if (fill[n]) { var tilt = j(.3), far = d > 150 ? 1 : .3, keep = d > 150 ? Math.ceil(P.length * (.74 + rnd() * .26)) : P.length; put(q[0], q[1], P.slice(0, keep).map(function (p) { var z = 1 + far * (rnd() * .42 - .22); return [cx + (p[0] - cx) * z, p[1] + (p[0] - cx) * tilt * far * .6 + j(7 * far)]; })); return; }
        var shut = P.length > 7 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 26 + d * .1, L1 = wander(P, d, 1);
        if (shut && d > 90) { if (rnd() < .5) L1 = L1.slice(0, L1.length - 1 - Math.floor(rnd() * L1.length * .09)); else L1 = L1.concat(wander(P.slice(0, 3 + Math.floor(rnd() * 3)), d, 1.5)); }   // (it stops short, or runs on past where it began)
        put(q[0], q[1], L1); if (d > 170 && q[1] < 2 && rnd() < .3) put(q[0], q[1], wander(P.slice(0, Math.ceil(P.length * (.45 + rnd() * .5))), d, 1.3));
      });
      if (rnd() < .2) { var bx = rnd() < .5 ? 90 + rnd() * 70 : 850 + rnd() * 70, by = rnd() < .5 ? 110 + rnd() * 90 : 560 + rnd() * 90, B = [], m; var bw = 20 + rnd() * 34; for (m = 0; m < 19; m++) B.push([bx + (m % 2 ? 1 : -1) * bw * (.5 + rnd() * .9) + m * 2, by + j(bw * .8)]); put(rnd() < .6 ? INK : Math.floor(rnd() * 8), 1, B); }   // (a start that went wrong)
      return R;
    }
  }
  window.CouchDoodles = { make: make, ids: ['monster', 'house', 'sandwich', 'hair', 'face', 'cloud', 'snowman', 'cactus', 'cake', 'tower', 'spider', 'fish', 'catpot', 'snowcactus', 'fishbike', 'robohouse', 'duckboat', 'bugbus', 'owlclock', 'spiderlamp'] };
})();
