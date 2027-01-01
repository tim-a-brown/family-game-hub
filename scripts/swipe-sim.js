#!/usr/bin/env node
// How often a swipe gives the word that was meant (osk-swipe.js), over made-up slides: a finger that aims at each
// letter with some error, cuts its corners, slows at them, and is read 60 times a second. It can't show how a real
// thumb feels; it shows which words get mixed up, and whether a change to the matching helps.
//   node scripts/swipe-sim.js [slides per word, 1] [--words=the,and,...] [--misses] [--set=0, 1 or 2: one list alone]
var fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
global.window = global; global.document = {};
(0, eval)(fs.readFileSync(path.join(ROOT, 'data/swipe-words.js'), 'utf8'));
var packed = window.SwipeWords;
(0, eval)(fs.readFileSync(path.join(ROOT, 'osk-swipe.js'), 'utf8'));
var seed = 7; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function gauss() { var u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * rnd()); }
// an iPhone 402 wide: keys 32.4 wide with 6 between, rows 54 apart
var KW = 38.4, ROW = 54, KEYS = {};
['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach(function (r, y) { for (var i = 0; i < r.length; i++) KEYS[r[i]] = [28 + (i + [0, 0.5, 1.5][y]) * KW, 31 + y * ROW]; });
// neat: aims within about a fifth of a key; usual: about a third, corners cut; sloppy: about half a key, corners cut hard
var HANDS = { neat: { aim: 0.18, cut: 1, low: 0.05, jit: 0.02 }, usual: { aim: 0.30, cut: 2, low: 0.12, jit: 0.03 }, sloppy: { aim: 0.44, cut: 4, low: 0.2, jit: 0.05 } };
function slide(word, h) {
  var ks = word.toLowerCase().replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1').split(''), i, j;
  var lean = gauss() * h.low, via = ks.map(function (c) { return [KEYS[c][0] + KW * (gauss() * h.aim + lean), KEYS[c][1] + KW * (gauss() * h.aim + h.low + lean)]; });
  var out = [via[0]], speed = KW * (0.28 + rnd() * 0.25);
  for (i = 1; i < via.length; i++) {
    var a = via[i - 1], b = via[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(d / speed));
    var bow = gauss() * 0.06 * d;   // (no thumb draws a straight line)
    for (j = 1; j <= n; j++) { var t = j / n, e = 0.35 * t + 0.65 * t * t * (3 - 2 * t), s = Math.sin(Math.PI * t) * bow / (d || 1); out.push([a[0] + (b[0] - a[0]) * e - (b[1] - a[1]) * s, a[1] + (b[1] - a[1]) * e + (b[0] - a[0]) * s]); }
  }
  for (var c = 0; c < h.cut; c++) out = out.map(function (p, i) { if (!i || i === out.length - 1) return p; return [(out[i - 1][0] + 2 * p[0] + out[i + 1][0]) / 4, (out[i - 1][1] + 2 * p[1] + out[i + 1][1]) / 4]; });
  return out.map(function (p) { return [p[0] + gauss() * h.jit * KW, p[1] + gauss() * h.jit * KW]; });
}
module.exports = { slide: slide, HANDS: HANDS, KEYS: KEYS, KW: KW, rnd: rnd, seed: function (n) { seed = n; } };
function words() {
  var out = [], prev = '', re = /([0-9A-E])([a-z']+)([A-Z])([+=]?)/g, m;
  while ((m = re.exec(packed))) { prev = prev.slice(0, parseInt(m[1], 16)) + m[2]; out.push([prev, m[3].charCodeAt(0) - 65]); }
  return out;
}
module.exports.words = words;
module.exports.ready = window.KitSwipe.load('');
if (require.main === module) module.exports.ready.then(function () {
  var per = +process.argv[2] || 1, pickSet = (process.argv.join(' ').match(/--set=(\d)/) || [])[1], arg = (process.argv.join(' ').match(/--words=(\S+)/) || [])[1], show = process.argv.indexOf('--misses') > 0;
  var all = words().filter(function (w) { return w[0].replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1').length > 1; }).sort(function (a, b) { return b[1] - a[1]; });
  var sets = arg ? { these: arg.split(',') } : { 'the 1,000 most common': all.slice(0, 1000).map(function (w) { return w[0]; }), 'the next 4,000': all.slice(1000, 5000).map(function (w) { return w[0]; }), 'the next 15,000': all.slice(5000, 20000).filter(function (w, i) { return i % 4 === 0; }).map(function (w) { return w[0]; }) };
  Object.keys(sets).forEach(function (sn, si) {
    if (pickSet != null && +pickSet !== si) return;
    Object.keys(HANDS).forEach(function (hn) {
      var one = 0, four = 0, n = 0, miss = {}, t0 = Date.now(), slow = 0;
      sets[sn].forEach(function (w) {
        for (var k = 0; k < per; k++) {
          var p = slide(w, HANDS[hn]), t1 = Date.now(), r = window.KitSwipe.decode(p, KEYS, { kw: KW, n: 4 }).map(function (x) { return x.w.toLowerCase(); }); slow = Math.max(slow, Date.now() - t1);
          n++; if (r[0] === w) one++; else { var m = w + ' as ' + (r[0] || 'nothing'); miss[m] = (miss[m] || 0) + 1; }
          if (r.indexOf(w) >= 0) four++;
        }
      });
      console.log(sn + ', ' + hn + ': first ' + (100 * one / n).toFixed(1) + '%, first four ' + (100 * four / n).toFixed(1) + '%, of ' + n + ' slides, ' + ((Date.now() - t0) / n).toFixed(1) + ' ms each');
      if (show) console.log('   ' + Object.keys(miss).sort(function (a, b) { return miss[b] - miss[a]; }).slice(0, 40).join(', '));
    });
  });
});
