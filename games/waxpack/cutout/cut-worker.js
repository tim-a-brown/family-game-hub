'use strict';
// Wax Pack's player cutout, in a worker of its own so the game never waits on it (cardface.js starts it the first time a
// design asks for a cut picture, P(..., {cut: true}) or I(..., {cut: true})). A picture is cut once: the result is kept
// in the Cache API under its address ('waxpack-cut-1'), a picture that could not be cut is remembered as such too.
//
//   postMessage({id, url, edge})  ->  {id, ok: true, blob, bb: [x0, y0, x1, y1], ms, inf, hit}
//                                     {id, ok: false, why, ms}
//   url: the picture (Wikimedia, img.mlbstatic.com, Baseball-Reference and the Library of Congress all send
//        access-control-allow-origin: *; a blob: or data: address of the person's own photo works too, uncached)
//   edge: pixels the figure's edge is pulled in before it is feathered (1 by default), against a halo of the old
//        background; the blob is the picture at up to 640 px on its long side with the background made transparent,
//        the colors at the figure's edge cleaned of the old background's color (WebP where the browser can make one,
//        else PNG); bb the figure's bounds as fractions of the picture.
//   why: 'load' (no picture or no CORS), 'empty' (no figure found), 'full' (no background found), 'unsure' (a soft
//        guess: a crowd, a team photo, a faded print), 'many' (several figures: a team or a group), 'error'.
//
// The model is U^2-Net's small version (u2netp.onnx, 4.6 MB; LICENSES.txt), a salient-object model: it keeps the
// player and what he holds (the bat, the glove) where a person segmenter drops them. Run by ONNX Runtime Web's
// WebAssembly build on one thread (about 1.7 s a picture on a laptop's core, under a second on a recent phone).
// The mask is cleaned (specks that are not the figure go), fitted to the picture's own edges by a guided filter, pulled
// in by `edge`, and the figure's edge pixels are unmixed from the background color nearby, so no halo is left.
var BASE = self.location.href.replace(/[^/]*$/, '');
importScripts(BASE + 'ort.wasm.min.js');
var CACHE = 'waxpack-cut-1', S = 320, MAXS = 640;
var sess = null, chain = Promise.resolve();
function model() {
  if (sess) return sess;
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = BASE;
  sess = ort.InferenceSession.create(BASE + 'u2netp.onnx', { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  sess.catch(function () { sess = null; });
  return sess;
}
function keyOf(url, edge) { return 'https://waxpack-cut.invalid/1/' + edge + '/' + encodeURIComponent(url); }
function cacheable(url) { return /^https?:/.test(url); }
function openCache() { try { return self.caches ? caches.open(CACHE) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } }

// a mean over a (2r+1) square of a w by h plane, by an integral image
function boxMean(src, w, h, r) {
  var W1 = w + 1, I = new Float64Array(W1 * (h + 1)), out = new Float32Array(w * h), x, y;
  for (y = 0; y < h; y++) { var run = 0; for (x = 0; x < w; x++) { run += src[y * w + x]; I[(y + 1) * W1 + x + 1] = I[y * W1 + x + 1] + run; } }
  for (y = 0; y < h; y++) {
    var y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    for (x = 0; x < w; x++) {
      var x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
      out[y * w + x] = (I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0]) / ((y1 - y0) * (x1 - x0));
    }
  }
  return out;
}
// the least over a (2r+1) square (separable): pulls a mask's edge in by r pixels
function erode(a, w, h, r) {
  if (r < 1) return a;
  var t = new Float32Array(w * h), o = new Float32Array(w * h), x, y, k, m;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) { m = 1; for (k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) if (a[y * w + k] < m) m = a[y * w + k]; t[y * w + x] = m; }
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) { m = 1; for (k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) if (t[k * w + x] < m) m = t[k * w + x]; o[y * w + x] = m; }
  return o;
}
// specks that are not the figure go: of the pieces of the mask over one half, every piece far smaller than the largest
function clean(m) {
  var n = S * S, lab = new Int32Array(n), sizes = [0], q = new Int32Array(n), i, cur = 0;
  for (i = 0; i < n; i++) {
    if (lab[i] || m[i] <= .5) continue;
    cur++; var h = 0, t = 0, sz = 0; q[t++] = i; lab[i] = cur;
    while (h < t) {
      var p = q[h++], x = p % S, y = (p - x) / S; sz++;
      if (x > 0 && !lab[p - 1] && m[p - 1] > .5) { lab[p - 1] = cur; q[t++] = p - 1; }
      if (x < S - 1 && !lab[p + 1] && m[p + 1] > .5) { lab[p + 1] = cur; q[t++] = p + 1; }
      if (y > 0 && !lab[p - S] && m[p - S] > .5) { lab[p - S] = cur; q[t++] = p - S; }
      if (y < S - 1 && !lab[p + S] && m[p + S] > .5) { lab[p + S] = cur; q[t++] = p + S; }
    }
    sizes.push(sz);
  }
  var big = 0, tot = 0; for (i = 1; i < sizes.length; i++) { tot += sizes[i]; if (sizes[i] > big) big = sizes[i]; }
  var keep = sizes.map(function (s) { return s >= big * .12; }), kept = 0;
  for (i = 1; i < sizes.length; i++) if (keep[i]) kept += sizes[i];
  // a pixel under one half near a removed piece goes with it; a removed piece's own pixels go
  var drop = new Uint8Array(n); for (i = 0; i < n; i++) if (lab[i] && !keep[lab[i]]) drop[i] = 1;
  var near = boxMean(drop, S, S, 2);
  for (i = 0; i < n; i++) if (drop[i] || (m[i] <= .5 && near[i] > 0)) m[i] = 0;
  return { big: big, tot: tot, kept: kept, pieces: sizes.length - 1 };
}
// a studio picture on a plain ground (MLB's headshots, an old photographer's backdrop): where the ground's color is
// plain along the picture's top and sides, whatever differs from it and touches the figure is the figure too (the
// white shirt the model lets go of on a light gray ground)
function assist(m, sd) {
  var R = [], i, x, y, k, band = Math.max(2, Math.round(S * .03));
  for (y = 0; y < S * .75; y++) for (x = 0; x < S; x++) if (y < band || x < band || x >= S - band) R.push((y * S + x) * 4);
  var mu = [0, 0, 0], sdv = [0, 0, 0];
  R.forEach(function (p) { for (k = 0; k < 3; k++) mu[k] += sd[p + k]; }); for (k = 0; k < 3; k++) mu[k] /= R.length;
  R.forEach(function (p) { for (k = 0; k < 3; k++) sdv[k] += Math.pow(sd[p + k] - mu[k], 2); });
  var sg = Math.sqrt((sdv[0] + sdv[1] + sdv[2]) / (3 * R.length));
  if (sg > 12) return;
  var n = S * S, s = new Float32Array(n), q = new Int32Array(n), seen = new Uint8Array(n), h = 0, t = 0;
  for (i = 0; i < n; i++) {
    var d = Math.sqrt(Math.pow(sd[i * 4] - mu[0], 2) + Math.pow(sd[i * 4 + 1] - mu[1], 2) + Math.pow(sd[i * 4 + 2] - mu[2], 2));
    s[i] = Math.max(0, Math.min(1, (d - 3 * sg - 10) / 18));
    if (m[i] > .5) { seen[i] = 1; q[t++] = i; }
  }
  while (h < t) {
    var p = q[h++], px = p % S, nb = [px > 0 ? p - 1 : -1, px < S - 1 ? p + 1 : -1, p - S, p + S];
    for (k = 0; k < 4; k++) { var j = nb[k]; if (j < 0 || j >= n || seen[j] || s[j] < .5) continue; seen[j] = 1; q[t++] = j; if (s[j] > m[j]) m[j] = s[j]; }
  }
}
function job(d) {
  var t0 = performance.now(), url = d.url, edge = d.edge == null ? 1 : Math.max(0, Math.min(8, Math.round(d.edge))), key = keyOf(url, edge);
  var C = null;
  return openCache().then(function (c) { C = c; return C && cacheable(url) ? C.match(key) : null; }).then(function (hit) {
    if (hit) {
      var no = hit.headers.get('x-cut-no');
      if (no) return { ok: false, why: no, hit: 1 };
      return hit.blob().then(function (b) { return { ok: true, blob: b, bb: JSON.parse(hit.headers.get('x-cut-bb') || '[0,0,1,1]'), hit: 1 }; });
    }
    return fetch(url, { mode: 'cors', credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('load'); return r.blob(); })
      .then(function (b) { return createImageBitmap(b); })
      .catch(function () { throw new Error('load'); })
      .then(function (bmp) { return cut(bmp, edge); })
      .then(function (res) {
        if (!C || !cacheable(url)) return res;
        var h = res.ok ? { 'content-type': res.blob.type, 'x-cut-bb': JSON.stringify(res.bb) } : { 'x-cut-no': res.why };
        // 'load' is not remembered (the network may come back); the rest is the picture's own answer
        if (res.ok || res.why !== 'load') C.put(key, new Response(res.ok ? res.blob : '', { headers: h })).catch(function () {});
        return res;
      });
  }).catch(function (e) { return { ok: false, why: e && e.message === 'load' ? 'load' : 'error' }; })
    .then(function (res) { res.id = d.id; res.ms = Math.round(performance.now() - t0); return res; });
}
function cut(bmp, edge) {
  var sc = Math.min(1, MAXS / Math.max(bmp.width, bmp.height)), W = Math.max(1, Math.round(bmp.width * sc)), H = Math.max(1, Math.round(bmp.height * sc));
  var cv = new OffscreenCanvas(W, H), x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0, W, H);
  var img = x.getImageData(0, 0, W, H), px = img.data;
  var sv = new OffscreenCanvas(S, S), sx = sv.getContext('2d', { willReadFrequently: true }); sx.drawImage(bmp, 0, 0, S, S);
  var sd = sx.getImageData(0, 0, S, S).data, f = new Float32Array(3 * S * S), mx = 1, i, k;
  if (bmp.close) bmp.close();
  for (i = 0; i < sd.length; i++) if ((i & 3) < 3 && sd[i] > mx) mx = sd[i];
  var MEAN = [.485, .456, .406], SD = [.229, .224, .225];
  for (i = 0; i < S * S; i++) for (k = 0; k < 3; k++) f[k * S * S + i] = (sd[i * 4 + k] / mx - MEAN[k]) / SD[k];
  var ti = performance.now();
  return model().then(function (s) {
    return s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, S, S]) }).then(function (o) { return o[s.outputNames[0]].data; });
  }).then(function (o) {
    var inf = Math.round(performance.now() - ti), lo = Infinity, hi = -Infinity, m = new Float32Array(S * S);
    for (i = 0; i < o.length; i++) { if (o[i] < lo) lo = o[i]; if (o[i] > hi) hi = o[i]; }
    for (i = 0; i < m.length; i++) m[i] = (o[i] - lo) / (hi - lo || 1);
    assist(m, sd);
    // is there one figure, cut with some certainty?
    var st = clean(m), fg = 0, soft = 0, some = 0;
    for (i = 0; i < m.length; i++) { if (m[i] > .5) fg++; if (m[i] > .2) { some++; if (m[i] < .8) soft++; } }
    var cov = fg / m.length;
    if (cov < .025) return { ok: false, why: 'empty', inf: inf };
    if (cov > .94) return { ok: false, why: 'full', inf: inf };
    if (soft / Math.max(1, some) > .42) return { ok: false, why: 'unsure', inf: inf };
    if (st.pieces > 1 && st.kept > st.big * 1.45) return { ok: false, why: 'many', inf: inf };
    // a head floating in the picture with nothing under it: the model lost the body (a dark shirt on a dark ground)
    var top = S, bot = -1; for (i = 0; i < m.length; i++) if (m[i] > .5) { var ry = (i / S) | 0; if (ry < top) top = ry; if (ry > bot) bot = ry; }
    if ((bot - top) / S < .45 && bot / S < .9 && top / S < .3) return { ok: false, why: 'part', inf: inf };
    // the mask at the picture's size (bilinear), then fitted to the picture's own edges (a guided filter on its light)
    var n = W * H, p = new Float32Array(n), I = new Float32Array(n), yy, xx;
    for (yy = 0; yy < H; yy++) {
      var fy = Math.max(0, Math.min(S - 1.001, (yy + .5) * S / H - .5)), y0 = Math.floor(fy), wy = fy - y0;
      for (xx = 0; xx < W; xx++) {
        var fx = Math.max(0, Math.min(S - 1.001, (xx + .5) * S / W - .5)), x0 = Math.floor(fx), wx = fx - x0, j = y0 * S + x0;
        p[yy * W + xx] = (m[j] * (1 - wx) + m[j + 1] * wx) * (1 - wy) + (m[j + S] * (1 - wx) + m[j + S + 1] * wx) * wy;
        var q4 = (yy * W + xx) * 4; I[yy * W + xx] = (.299 * px[q4] + .587 * px[q4 + 1] + .114 * px[q4 + 2]) / 255;
      }
    }
    var r = Math.max(2, Math.round(Math.max(W, H) / 150)), eps = 2e-3;
    var mI = boxMean(I, W, H, r), mP = boxMean(p, W, H, r), II = new Float32Array(n), IP = new Float32Array(n);
    for (i = 0; i < n; i++) { II[i] = I[i] * I[i]; IP[i] = I[i] * p[i]; }
    var cII = boxMean(II, W, H, r), cIP = boxMean(IP, W, H, r), A = new Float32Array(n), B = new Float32Array(n);
    for (i = 0; i < n; i++) { var v = cII[i] - mI[i] * mI[i], cv2 = cIP[i] - mI[i] * mP[i]; A[i] = cv2 / (v + eps); B[i] = mP[i] - A[i] * mI[i]; }
    var mA = boxMean(A, W, H, r), mB = boxMean(B, W, H, r), a = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var g = mA[i] * I[i] + mB[i];
      // the guided edge only where the model was unsure; where it was sure, the model
      var u = p[i] < .04 || p[i] > .96 ? 0 : 1, v2 = u ? .6 * g + .4 * p[i] : p[i];
      var t = Math.max(0, Math.min(1, (v2 - .38) / .24)); a[i] = t * t * (3 - 2 * t);   // a printer's cut: firm inside, a narrow edge
    }
    if (edge) a = erode(a, W, H, edge);
    a = boxMean(a, W, H, 1);   // a one-pixel feather after the pull, so the edge is never jagged
    // the edge's colors unmixed from the background's color nearby: F = (C - (1 - a) * Bg) / a
    var R2 = Math.max(4, Math.round(Math.max(W, H) / 50)), na = new Float32Array(n), ch = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    for (i = 0; i < n; i++) { na[i] = 1 - a[i]; for (k = 0; k < 3; k++) ch[k][i] = px[i * 4 + k] * na[i]; }
    var bN = boxMean(na, W, H, R2), bC = ch.map(function (c) { return boxMean(c, W, H, R2); });
    var x0b = W, y0b = H, x1b = 0, y1b = 0;
    for (i = 0; i < n; i++) {
      var al = a[i];
      if (al > .02 && al < .98 && bN[i] > .02) for (k = 0; k < 3; k++) {
        var bg = bC[k][i] / bN[i], fc = (px[i * 4 + k] - (1 - al) * bg) / Math.max(al, .25);
        px[i * 4 + k] = Math.max(0, Math.min(255, Math.round(al < .25 ? px[i * 4 + k] * (1 - al / .25) + fc * (al / .25) : fc)));
      }
      px[i * 4 + 3] = Math.round(al * 255);
      if (al > .1) { var cx = i % W, cy = (i - cx) / W; if (cx < x0b) x0b = cx; if (cx > x1b) x1b = cx; if (cy < y0b) y0b = cy; if (cy > y1b) y1b = cy; }
    }
    x.putImageData(img, 0, 0);
    var bb = [x0b / W, y0b / H, (x1b + 1) / W, (y1b + 1) / H].map(function (v) { return Math.round(v * 1000) / 1000; });
    return cv.convertToBlob({ type: 'image/webp', quality: .9 }).then(function (b) {
      return b.type === 'image/webp' ? b : cv.convertToBlob({ type: 'image/png' });
    }).then(function (b) { return { ok: true, blob: b, bb: bb, inf: inf }; });
  });
}
self.onmessage = function (e) {
  var d = e.data || {}; if (!d.url) return;
  chain = chain.then(function () { return job(d); }).then(function (res) { self.postMessage(res); });
};
