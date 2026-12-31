// Swipe typing for the Kit keyboard: the slide's path in, the likeliest words out. Loaded by KitOsk (kit.js) the first
// time the keyboard opens for a box that takes words, with data/swipe-words.js. Works on the device alone: nothing typed
// or drawn is kept or sent.
//
//   KitSwipe.load(base)              fetches the words once; a promise
//   KitSwipe.ready()                 true once they are in
//   KitSwipe.decode(path, keys, o)   path [[x, y], ...] as the finger went; keys {a: [x, y], ...} the centers of the
//                                    letters; o.kw the distance between two keys side by side; o.extra [{w, z}] more
//                                    words (names, words on the page), z how common to take them as (4 to 5: an everyday
//                                    word); o.n how many to return. Gives [{w, s}] best first (s: smaller is better).
//
// How: a word is the line through its letters' keys. A word is a candidate when the slide starts near its first letter
// and ends near its last, and is about as long as its line. Each candidate's line is laid over the slide point by point,
// in order (dynamic time warping), and the mean gap between the two is weighed against how common the word is.
(function () {
  'use strict';
  var STEP = 0.34, SPREAD = 0.45, FREQ = 0.62, ENDS = 0.62, REACH = 1.5, LEAN = 0.5, ROUND = 1, LONG = 1, TOP = 6.3, LSD = 0.4;   // (in key widths; settled on scripts/swipe-sim.js)
  var idx = null, loading = null;
  function add(I, w, z, p) {
    var k = w.toLowerCase().replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1'); if (!k) return;
    var b = k[0] + k[k.length - 1]; (I[b] || (I[b] = [])).push({ w: w, k: k, z: z, p: p });
  }
  function unpack(s) {
    var I = {}, prev = '', re = /([0-9A-E])([a-z']+)([A-Z])([+=]?)/g, m;
    while ((m = re.exec(s))) {
      prev = prev.slice(0, parseInt(m[1], 16)) + m[2];
      add(I, m[4] === '=' ? prev.toUpperCase() : m[4] ? prev[0].toUpperCase() + prev.slice(1) : prev, 2.2 + 0.2 * (m[3].charCodeAt(0) - 65), 0);
    }
    return I;
  }
  function load(base) {
    if (idx) return Promise.resolve();
    return loading || (loading = new Promise(function (ok, no) {
      function done() { if (!window.SwipeWords) { loading = null; no(new Error('words')); return; } idx = unpack(window.SwipeWords); window.SwipeWords = null; ok(); }
      if (window.SwipeWords) { done(); return; }
      var s = document.createElement('script'); s.src = (base || '') + 'data/swipe-words.js'; s.async = true;
      s.onload = done; s.onerror = function () { loading = null; no(new Error('words')); };
      document.head.appendChild(s);
    }));
  }
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }
  function length(p) { var L = 0; for (var i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]); return L; }
  // points evenly spaced along a line, both ends kept
  function even(p, step, min) {
    var L = length(p), n = Math.max(min || 2, Math.round(L / step) + 1), out = [p[0]], d = L / (n - 1), left = d, i = 1, a = p[0];
    if (!L) { while (out.length < n) out.push(p[0]); return out; }
    while (i < p.length && out.length < n - 1) {
      var s = dist(a, p[i]);
      if (s >= left && s > 0) { a = [a[0] + (p[i][0] - a[0]) * left / s, a[1] + (p[i][1] - a[1]) * left / s]; out.push(a); left = d; }
      else { left -= s; a = p[i]; i++; }
    }
    while (out.length < n) out.push(p[p.length - 1]);
    return out;
  }
  function round(p) { return p.map(function (c, i) { return i && i < p.length - 1 ? [(p[i - 1][0] + 2 * c[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * c[1] + p[i + 1][1]) / 4] : c; }); }
  // the mean squared gap between two lines walked together in order; gives up past `cap`
  var A = new Float64Array(400), B = new Float64Array(400);
  function warp(p, q, cap) {
    var n = p.length, m = q.length, band = Math.max(6, Math.abs(n - m) + Math.ceil(Math.max(n, m) * 0.22)), i, j, INF = 1e9;
    if (m + 1 > A.length) { A = new Float64Array(m * 2); B = new Float64Array(m * 2); }
    var lim = cap * (n + m);
    for (j = 0; j <= m; j++) A[j] = INF; A[0] = 0;
    for (i = 1; i <= n; i++) {
      var mid = i * m / n, lo = Math.max(1, Math.floor(mid - band)), hi = Math.min(m, Math.ceil(mid + band)), best = INF, px = p[i - 1][0], py = p[i - 1][1];
      B[lo - 1] = INF;
      for (j = lo; j <= hi; j++) {
        var x = px - q[j - 1][0], y = py - q[j - 1][1], c = x * x + y * y;
        var v = Math.min(A[j - 1] + 2 * c, A[j] + c, B[j - 1] + c);
        B[j] = v; if (v < best) best = v;
      }
      if (hi < m) B[hi + 1] = INF;
      if (best > lim) return INF;
      var t = A; A = B; B = t;
    }
    return A[m] / (n + m);
  }
  function decode(path, keys, o) {
    o = o || {}; var kw = o.kw || 36, want = o.n || 4;
    if (!idx || path.length < 2) return [];
    var P = path.map(function (p) { return [p[0] / kw, p[1] / kw]; }), K = {}, ch;
    for (ch in keys) K[ch] = [keys[ch][0] / kw, keys[ch][1] / kw];
    var S = P[0], E = P[P.length - 1], Lp = length(P), pts = even(P, STEP, 4), I = idx, ex = null, k, out = [], worst = 1e9;
    if (o.extra && o.extra.length) { ex = {}; o.extra.forEach(function (x) { add(ex, x.w, x.z, 1); }); }
    var firsts = [], lasts = [];
    for (ch in K) { var ds = dist(S, K[ch]), de = dist(E, K[ch]); if (ds < REACH) firsts.push([ch, ds]); if (de < REACH) lasts.push([ch, de]); }
    // how near the slide ever came to each key: a word with a letter it stayed well away from is out at once
    var near = {}; for (ch in K) { near[ch] = 1e9; for (k = 0; k < pts.length; k++) near[ch] = Math.min(near[ch], dist(pts[k], K[ch])); }
    function weigh(e, ds, de) {
      var q = [], i, c; for (i = 0; i < e.k.length; i++) { c = K[e.k[i]]; if (!c || near[e.k[i]] > REACH) return; q.push(c); }
      var Lw = length(q); if (q.length < 2 || Lp > Lw * 1.55 + 1.6 || Lp < Lw * 0.6 - 0.9) return;
      var off = (Lp - Lw * 0.96) / (0.09 * Lw + LSD), prior = -FREQ * (e.z > TOP ? TOP + (e.z - TOP) * 0.3 : e.z) * 2.3026 + LONG * off * off / 2, ends = (ds * ds + de * de) * ENDS / (2 * SPREAD * SPREAD);
      var room = worst - prior - ends; if (room <= 0) return;
      // (a long slide has more evidence in it, so its shape counts for more against how common the word is)
      // (a thumb leans the same way all through a word, and rounds its corners: the word's line does a little of both)
      var ax = ((S[0] - q[0][0]) + (E[0] - q[q.length - 1][0])) / 2 * LEAN, ay = ((S[1] - q[0][1]) + (E[1] - q[q.length - 1][1])) / 2 * LEAN;
      var T = even(q, STEP, 4); for (i = 0; i < ROUND; i++) T = round(T);
      T = T.map(function (p) { return [p[0] + ax, p[1] + ay]; });
      var wt = (2 + Math.sqrt(Lp) * 1.9) / (2 * SPREAD * SPREAD), g = warp(pts, T, room / wt);
      if (g >= 1e8) return;
      var s = g * wt + ends + prior;
      if (s >= worst || (o.fits && !o.fits(e.w))) return;
      for (i = 0; i < out.length; i++) if (out[i].w.toLowerCase() === e.w.toLowerCase()) { if (s < out[i].s) { out[i] = { w: e.p ? e.w : out[i].w, s: s }; sort(); } else if (e.p) out[i].w = e.w; return; }
      out.push({ w: e.w, s: s }); sort();
    }
    function sort() { out.sort(function (a, b) { return a.s - b.s; }); if (out.length > want + 2) out.length = want + 2; if (out.length >= want + 2) worst = out[out.length - 1].s; }
    [ex, I].forEach(function (T) { if (T) firsts.forEach(function (f) { lasts.forEach(function (l) { var L = T[f[0] + l[0]]; if (L) for (var i = 0; i < L.length; i++) weigh(L[i], f[1], l[1]); }); }); });
    var top = out.length ? out[0].s : 0;
    return out.filter(function (x) { return x.s < top + 14; }).slice(0, want);
  }
  // how common a word is (0: not in the list)
  function common(w) {
    var k = w.toLowerCase().replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1'), L = idx && k && idx[k[0] + k[k.length - 1]], l = w.toLowerCase();
    if (L) for (var i = 0; i < L.length; i++) if (L[i].w.toLowerCase() === l) return L[i].z;
    return 0;
  }
  window.KitSwipe = { load: load, common: common, ready: function () { return !!idx; }, decode: decode, _set: function (o) { if (o.STEP) STEP = o.STEP; if (o.SPREAD) SPREAD = o.SPREAD; if (o.FREQ != null) FREQ = o.FREQ; if (o.ENDS != null) ENDS = o.ENDS; if (o.REACH) REACH = o.REACH; if (o.LEAN != null) LEAN = o.LEAN; if (o.ROUND != null) ROUND = o.ROUND; if (o.LONG != null) LONG = o.LONG; if (o.TOP) TOP = o.TOP; if (o.LSD) LSD = o.LSD; } };
})();
