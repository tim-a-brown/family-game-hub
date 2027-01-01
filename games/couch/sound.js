// The couch games' sound: a small synthesizer for the show (nothing to download): bouncy music made from patterns, and
// cartoon sounds. Only the screen that carries the show plays it. Off with the speaker on the show, M on a keyboard, or
// Sound in the game's menu (the tunes are in music.js). API: CouchSound.sfx(name, {vol, rate, at, dur}), .music(track | null), .duck(ms), .mute(bool),
// .muted(), .wake() -> is it allowed to play (a browser waits for a first tap)
(function () {
  'use strict';
  var A = null, master, mus, fx, comp, cur = null, timer = 0, KEY = 'couch_mute_dev', noiseB = null;
  // (how loud the band is, and what evens each sound out against the others: measured, one by one)
  var VV = 1.5, MV = 1.3, LV = { creak: 3.6, clunk: 2.2, clank: 3, chain: 3.4, bell: 2.6, pop: 4.5, boing: 3, whoosh: 3.3, swish: 4.5, crunch: 3, crumble: 2.8, splat: 3.6, slap: 4.5, ding: 3.3, chime: 1.6, tick: 3.7, tock: 4, roll: 1.5, crash: 2.5, tada: 1.4, womp: 1.6, gong: 1.6, squeak: 7, squeal: 7, up: 1.7, down: 1.6, bubble: 6, bubbles: 1.9, plop: 2.1, stamp: 3.6, spring: 2.4, cannon: 3, scratch: 2.6, thump: 1.5, woof: 1.8, pant: 2.7, howl: 1.5, yip: 7, clap: 6, cheer: 5, gasp: 4, ooh: 7, snore: 4, coin: 6, count: 3.5, zip: 7, honk: 2.8, sizzle: 2.7 };
  function off() { try { return localStorage.getItem(KEY) === '1' || localStorage.getItem('gn_sound') === '0'; } catch (e) { return false; } }
  function ctx() {
    if (A) return A;
    var X = window.AudioContext || window.webkitAudioContext; if (!X || window.__KIT_SNAP) return null;
    try { A = new X(); } catch (e) { return null; }
    comp = A.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(A.destination);
    master = A.createGain(); master.gain.value = off() ? 0 : .9; master.connect(comp);
    mus = A.createGain(); mus.gain.value = MV; mus.connect(master);
    fx = A.createGain(); fx.gain.value = .8; fx.connect(master);
    noiseB = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); var d = noiseB.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return A;
  }
  // Allowed to play? A phone starts a page's sound only from a finished tap (iPhone: touchend or click, never pointerdown), and
  // can stop it again by itself: a call, the keyboard's microphone or another app leaves it 'interrupted', and the kit puts a
  // context to sleep once it has been quiet for five seconds. Whatever the reason, it is asked to go on again
  var asked = 0;
  function wake() { var a = ctx(); if (!a) return false; if (a.state !== 'running' && a.state !== 'closed' && !document.hidden) { asked = Date.now(); try { var p = a.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {} } return a.state === 'running'; }
  function live() { if (!ctx()) return false; if (A.state === 'running') return true; if (Date.now() - asked > 700) wake(); return false; }
  // An iPhone with its ring switch off mutes a page's sound unless the page says that it is there to be listened to, as a video
  // is. A show is; once it is over the page goes back to how it was
  function listen(on) { try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto'; } catch (e) {} }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { if ((A || cur) && !(A && A.state === 'running')) wake(); }, { passive: true, capture: true }); });
  document.addEventListener('visibilitychange', function () { if (!A) return; if (document.hidden) A.suspend().catch(function () {}); else if (cur) wake(); });

  // ── Voices ──
  function env(g, t, a, peak, d, sus) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(.0001, sus || .0001), t + a + d); }
  function osc(type, f, t, d, vol, out, o) {
    o = o || {};
    var s = A.createOscillator(), g = A.createGain(); s.type = type; s.frequency.setValueAtTime(f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.in || d));
    if (o.pts) o.pts.forEach(function (p) { s.frequency.linearRampToValueAtTime(p[1], t + p[0]); });
    if (o.vib) { var l = A.createOscillator(), lg = A.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + d + .1); }
    env(g, t, o.a || .006, vol, d, o.sus); var end = g;
    if (o.lp || o.bp) { var b = A.createBiquadFilter(); b.type = o.bp ? 'bandpass' : 'lowpass'; b.frequency.setValueAtTime(o.bp || o.lp, t); if (o.lpTo) b.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); b.Q.value = o.q || 1; g.connect(b); end = b; }
    s.connect(g); end.connect(out); s.start(t); s.stop(t + d + .08);
  }
  function hiss(t, d, vol, f, q, out, o) {
    o = o || {};
    var s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); s.buffer = noiseB; s.loop = true;
    b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(f, t); b.Q.value = q || 1; if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d);
    env(g, t, o.a || .003, vol, d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + d + .05);
  }

  // ── Cartoon sounds ──
  var S = {
    pop: function (t, o, r) { osc('sine', 380 * r, t, .11, .4 * o, { to: 1150 * r, in: .07 }); },
    boing: function (t, o, r) { osc('triangle', 150 * r, t, .5, .42 * o, { pts: [[.06, 420 * r], [.16, 210 * r], [.25, 330 * r], [.34, 230 * r], [.45, 270 * r]] }); osc('sine', 300 * r, t, .3, .12 * o, { pts: [[.06, 840 * r], [.2, 420 * r]] }); },
    whoosh: function (t, o, r) { hiss(t, .38, .34 * o, 260 * r, .9, { a: .13, to: 2100 * r }); },
    swish: function (t, o, r) { hiss(t, .2, .28 * o, 2400 * r, 1.1, { a: .05, to: 500 * r }); },
    crunch: function (t, o, r) { for (var i = 0; i < 9; i++) hiss(t + i * .028 + Math.random() * .014, .05, (.5 - i * .035) * o, (900 + Math.random() * 2600) * r, 1.6); osc('triangle', 120 * r, t, .12, .3 * o, { to: 60 }); },
    crumble: function (t, o, r) { for (var i = 0; i < 26; i++) hiss(t + i * .035 + Math.random() * .03, .045, (.42 - i * .012) * o, (700 + Math.random() * 3200) * r, 2); osc('sine', 110, t, .5, .5 * o, { to: 38 }); },
    splat: function (t, o, r) { hiss(t, .16, .5 * o, 700 * r, .8, { to: 180 }); osc('sine', 210 * r, t, .16, .4 * o, { to: 70 }); hiss(t + .1, .16, .14 * o, 1500, 2, { to: 500 }); },
    slap: function (t, o, r) { hiss(t, .07, .4 * o, 1100 * r, .9); osc('sine', 260 * r, t, .08, .32 * o, { to: 130 * r }); },
    ding: function (t, o, r) { [1, 2.76, 5.4].forEach(function (m, i) { osc('sine', 1046 * r * m, t, [1.1, .5, .25][i], [.26, .08, .03][i] * o); }); },
    chime: function (t, o, r) { [0, 4, 7, 12].forEach(function (n, i) { osc('sine', 784 * r * Math.pow(2, n / 12), t + i * .07, .6, .17 * o); osc('triangle', 1568 * r * Math.pow(2, n / 12), t + i * .07, .2, .05 * o); }); },
    tick: function (t, o, r) { osc('square', 1500 * r, t, .025, .1 * o, { lp: 3000 }); osc('sine', 900 * r, t, .04, .2 * o); },
    tock: function (t, o, r) { osc('sine', 640 * r, t, .05, .26 * o); },
    roll: function (t, o, r, dur) { dur = dur || 1.6; for (var x = 0, i = 0; x < dur; x += .038, i++) { var v = (.1 + .26 * x / dur) * o; hiss(t + x, .045, v, 1900, .7); osc('triangle', 190, t + x, .04, v * .7, { to: 140 }); } },
    crash: function (t, o) { hiss(t, 1.3, .38 * o, 5200, .4, { type: 'highpass' }); hiss(t, .25, .35 * o, 1200, .6); osc('sine', 95, t, .3, .5 * o, { to: 45 }); },
    tada: function (t, o, r) { [[0, .13], [.17, .75]].forEach(function (h, k) { [0, 4, 7, 12].forEach(function (n) { osc('sawtooth', 349 * r * Math.pow(2, n / 12), t + h[0], h[1], (k ? .13 : .1) * o, { lp: 1700, lpTo: k ? 900 : 1400, a: .02, vib: k ? [6, 5] : null }); }); }); S.crash(t + .17, .5 * o); },
    womp: function (t, o, r) { [[311, 0, .3], [293, .33, .3], [277, .66, .3], [261, .99, .95]].forEach(function (n, i) { osc('sawtooth', n[0] * .5 * r, t + n[1], n[2], .28 * o, { lp: 620, q: 3, a: .04, vib: i === 3 ? [6, 9] : null, to: i === 3 ? 225 * .5 * r : null }); }); },
    gong: function (t, o) { [1, 1.48, 2.1, 2.9].forEach(function (m, i) { osc('sine', 98 * m, t, 2.4 - i * .4, [.4, .2, .13, .08][i] * o, { vib: [4 + i, 3] }); }); hiss(t, .5, .1 * o, 900, .5); },
    squeak: function (t, o, r) { osc('sine', 900 * r, t, .16, .24 * o, { pts: [[.05, 1700 * r], [.09, 1300 * r], [.14, 2100 * r]] }); },
    squeal: function (t, o, r) { osc('triangle', 700 * r, t, .5, .2 * o, { pts: [[.2, 1900 * r], [.5, 2300 * r]], vib: [22, 90] }); },
    up: function (t, o, r) { osc('sine', 330 * r, t, .5, .26 * o, { to: 1500 * r, vib: [9, 14], sus: .12 * o }); },
    down: function (t, o, r) { osc('sine', 1400 * r, t, .62, .26 * o, { to: 230 * r, vib: [9, 14], sus: .12 * o }); },
    bubble: function (t, o, r) { osc('sine', 260 * r, t, .1, .3 * o, { to: 900 * r, in: .09 }); },
    bubbles: function (t, o) { for (var i = 0; i < 12; i++) S.bubble(t + i * .09 + Math.random() * .05, (.3 + Math.random() * .5) * o, .6 + Math.random() * 1.1); },
    plop: function (t, o, r) { osc('sine', 520 * r, t, .13, .5 * o, { to: 130 * r }); osc('sine', 200 * r, t + .09, .12, .3 * o, { to: 760 * r }); hiss(t, .1, .14 * o, 700, 1); },
    stamp: function (t, o) { osc('sine', 150, t, .16, .7 * o, { to: 48 }); hiss(t, .07, .4 * o, 500, .7); },
    spring: function (t, o, r) { for (var i = 0; i < 6; i++) osc('triangle', (260 + i * 95) * r, t + i * .035, .07, .2 * o, { to: (420 + i * 120) * r }); },
    cannon: function (t, o) { osc('sine', 130, t, .42, .85 * o, { to: 34 }); hiss(t, .3, .5 * o, 420, .6, { to: 120 }); hiss(t, .5, .16 * o, 3000, .5, { to: 600 }); },
    scratch: function (t, o, r, dur) { dur = dur || 1; for (var x = 0; x < dur; x += .085) hiss(t + x, .06, .3 * o, (1500 + (Math.round(x / .085) % 2 ? 900 : 0)) * r, 1.4, { to: 900 }); },
    thump: function (t, o, r, dur) { dur = dur || 1; for (var x = 0; x < dur; x += .13) { osc('sine', 120, t + x, .1, .42 * o, { to: 55 }); hiss(t + x, .04, .1 * o, 600, 1); } },
    woof: function (t, o, r) { [0, .2].forEach(function (d, i) { osc('sawtooth', (240 - i * 20) * r, t + d, .13, .5 * o, { to: 120 * r, bp: 620 * r, q: 1.6 }); hiss(t + d, .08, .14 * o, 900, 1.2); }); },
    pant: function (t, o) { for (var i = 0; i < 6; i++) hiss(t + i * .16, .1, .13 * o, i % 2 ? 1500 : 1000, 1.2, { a: .04 }); },
    howl: function (t, o, r) { osc('triangle', 330 * r, t, 1.5, .3 * o, { pts: [[.35, 660 * r], [1, 640 * r], [1.45, 380 * r]], a: .12, vib: [5, 9], lp: 1500, sus: .1 }); },
    yip: function (t, o, r) { osc('sawtooth', 620 * r, t, .1, .3 * o, { to: 980 * r, bp: 1300 * r, q: 2 }); },
    clap: function (t, o, r, dur) { dur = dur || 2.4; for (var i = 0; i < dur * 46; i++) { var x = Math.random() * dur; hiss(t + x, .03, (.05 + Math.random() * .1) * o * (1 - x / dur * .7), 1000 + Math.random() * 1500, 1.2); } },
    cheer: function (t, o, r, dur) { dur = dur || 2; S.clap(t, o, r, dur); for (var i = 0; i < 7; i++) osc('sawtooth', 280 + Math.random() * 260, t + Math.random() * .3, dur * .7, .022 * o, { bp: 1100, q: .8, a: .2, pts: [[.4, 520 + Math.random() * 200], [dur * .6, 330]] }); hiss(t, dur * .8, .1 * o, 1400, .5, { a: .25 }); },
    gasp: function (t, o) { hiss(t, .42, .2 * o, 700, 1.2, { a: .2, to: 2300 }); },
    ooh: function (t, o) { [196, 247, 294, 330].forEach(function (f) { osc('sawtooth', f, t, .8, .06 * o, { bp: 560, q: 2.2, a: .12, pts: [[.25, f * 1.3], [.8, f * .92]] }); }); },
    snore: function (t, o) { hiss(t, .8, .2 * o, 180, 3, { a: .4, to: 320 }); osc('sine', 900, t + .95, .5, .07 * o, { to: 500, a: .15 }); },
    creak: function (t, o, r, dur) { dur = dur || .7; var f = 92 * r; for (var x = 0, i = 0; x < dur; i++) { var q = x / dur, z = f * (1 + .7 * Math.sin(q * 3.14)); hiss(t + x, .02, .3 * o * (.35 + Math.sin(q * 3.14)), 620 * r * (1 + q * .8), 9); osc('sawtooth', z * 4, t + x, .022, .07 * o * Math.sin(q * 3.14), { bp: 900 * r * (1 + q * .6), q: 5 }); x += 1 / z * 1.6; } },
    clunk: function (t, o, r) { osc('sine', 118 * r, t, .22, .75 * o, { to: 46 }); [1, 1.52, 2.43, 3.17].forEach(function (m, i) { osc('triangle', 236 * r * m, t, .34 - i * .06, [.2, .15, .1, .06][i] * o); }); hiss(t, .05, .42 * o, 1500, .8); hiss(t + .07, .04, .18 * o, 2300, 1.2); },
    clank: function (t, o, r) { [1, 1.48, 2.31, 3.62].forEach(function (m, i) { osc('triangle', 520 * r * m, t, .26 - i * .045, [.15, .12, .1, .06][i] * o); }); hiss(t, .03, .26 * o, 3200 * r, 1.2); osc('sine', 170 * r, t, .1, .3 * o, { to: 90 }); },
    chain: function (t, o, r, dur) { dur = dur || .4; for (var x = 0; x < dur; x += .022 + Math.random() * .03) { var f = (1900 + Math.random() * 2300) * r; osc('triangle', f, t + x, .035, (.05 + Math.random() * .06) * o); hiss(t + x, .015, .1 * o, f * 1.3, 3); } },
    bell: function (t, o, r) { [1, 2, 2.76, 5.4].forEach(function (m, i) { osc('sine', 1318 * r * m, t, [1.3, .8, .5, .2][i], [.26, .1, .08, .03][i] * o); }); },
    coin: function (t, o, r) { osc('square', 988 * r, t, .07, .09 * o, { lp: 4000 }); osc('square', 1319 * r, t + .07, .3, .09 * o, { lp: 4000 }); },
    count: function (t, o, r) { osc('triangle', 520 * r, t, .05, .22 * o); },
    zip: function (t, o, r) { osc('sawtooth', 200 * r, t, .16, .16 * o, { to: 1900 * r, lp: 2600 }); },
    honk: function (t, o, r) { [0, .16].forEach(function (d) { osc('sawtooth', 392 * r, t + d, .12, .24 * o, { bp: 900, q: 1.5 }); osc('sawtooth', 494 * r, t + d, .12, .18 * o, { bp: 1100, q: 1.5 }); }); },
    sizzle: function (t, o, r, dur) { hiss(t, dur || .9, .12 * o, 6200, .7, { a: .06, to: 3400 }); }
  };
  // (every voice above names its options where osc and hiss take their output: this puts the output in)
  (function () { var o0 = osc, h0 = hiss; osc = function (ty, f, t, d, v, a, b) { return a && a.connect ? o0(ty, f, t, d, v, a, b) : o0(ty, f, t, d, v, fx, a); }; hiss = function (t, d, v, f, q, a, b) { return a && a.connect ? h0(t, d, v, f, q, a, b) : h0(t, d, v, f, q, fx, a); }; })();
  function sfx(name, o) {
    o = o || {}; if (off() || !S[name] || !live()) return;
    try { S[name](A.currentTime + (o.at || 0) / 1000 + .005, (o.vol == null ? 1 : o.vol) * (LV[name] || 1), (o.rate || 1) * (1 + (Math.random() - .5) * .04), o.dur); } catch (e) {}
  }

  // ── Music: tracks of eighths (or whatever a bar is cut into). A token is a note (C4), a chord (C4+E4), x for a drum,
  // . for a rest ──
  var N = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  function hz(n) { var m = /^([A-G][#b]?)(\d)$/.exec(n); return m ? 440 * Math.pow(2, (N[m[1]] + (+m[2] + 1) * 12 - 69) / 12) : 0; }
  var I = {
    tuba: function (f, t, d, v) { osc('triangle', f, t, Math.min(.34, d * 1.5), .28 * v, mus, { a: .012 }); osc('triangle', f * 2, t, .16, .13 * v, mus); },
    bass: function (f, t, d, v) { osc('triangle', f, t, d * .9, .25 * v, mus, { a: .008 }); osc('triangle', f * 2, t, d * .8, .12 * v, mus); },
    pluck: function (f, t, d, v) { osc('triangle', f, t, .28, .36 * v, mus, { a: .003 }); osc('sine', f * 3, t, .08, .1 * v, mus); },
    bell: function (f, t, d, v) { osc('sine', f, t, .9, .34 * v, mus, { a: .002 }); osc('sine', f * 3.01, t, .26, .09 * v, mus); osc('sine', f * 6.2, t, .06, .025 * v, mus); },
    marimba: function (f, t, d, v) { osc('sine', f, t, .34, .42 * v, mus, { a: .002 }); osc('sine', f * 4, t, .08, .16 * v, mus); },
    kazoo: function (f, t, d, v) { osc('sawtooth', f, t, d * .92, .3 * v, mus, { a: .03, bp: 1300, q: 1.1, vib: [5.5, f * .012], sus: .13 * v }); },
    organ: function (f, t, d, v) { osc('square', f, t, d * .85, .09 * v, mus, { a: .015, lp: 2600, vib: [6, f * .006], sus: .035 * v }); osc('sine', f * 2, t, d * .85, .11 * v, mus, { a: .015, sus: .06 * v }); },
    clav: function (f, t, d, v) { osc('square', f, t, .14, .13 * v, mus, { a: .003, lp: 2000 }); },
    pad: function (f, t, d, v) { osc('triangle', f, t, d * 2.4, .1 * v, mus, { a: .18 }); },
    kick: function (f, t, d, v) { osc('sine', 120, t, .14, .3 * v, mus, { to: 48 }); },
    snare: function (f, t, d, v) { hiss(t, .1, .2 * v, 1900, .7, mus); osc('triangle', 190, t, .07, .13 * v, mus); },
    hat: function (f, t, d, v) { hiss(t, .035, .15 * v, 7800, .8, mus); },
    shake: function (f, t, d, v) { hiss(t, .06, .1 * v, 5200, 1, mus, { a: .02 }); },
    block: function (f, t, d, v) { osc('sine', 880, t, .05, .2 * v, mus, { to: 760 }); },
    clap: function (f, t, d, v) { hiss(t, .02, .16 * v, 1500, 1, mus); hiss(t + .018, .09, .18 * v, 1300, 1, mus); }
  };
  var T = {};
  function track(name, def) { def.v = def.v.map(function (x) { return { i: x[0], n: x[1].trim().split(/\s+/), vol: x[2] == null ? 1 : x[2] }; }); T[name] = def; }
  function music(name) {
    if (cur && cur.name === name) return; clearInterval(timer); timer = 0;
    if (!name || !T[name]) { cur = null; return; } listen(!off());
    cur = { name: name, d: T[name], step: 0, at: 0 };
    timer = setInterval(run, 60); run();
  }
  function run() {
    if (!cur || off() || !live()) return;
    var d = cur.d, st = 60 / d.bpm / (d.per || 2) / (fast ? 1.22 : 1), sw = d.swing || 0;
    if (!cur.at || cur.at < A.currentTime - .5) cur.at = A.currentTime + .08;
    while (cur.at < A.currentTime + .22) {
      var k = cur.step, t = cur.at + (k % 2 ? st * sw : 0);
      d.v.forEach(function (x) { var tok = x.n[k % x.n.length]; if (tok === '.') return; if (tok === 'x' || tok === 'o') { I[x.i](0, t, st, x.vol * (tok === 'o' ? .5 : 1)); return; } tok.split('+').forEach(function (n) { var f = hz(n.replace(/_+$/, '')); if (f) I[x.i](f, t, st * (1 + (n.match(/_/g) || []).length), x.vol); }); });
      if (fast && !(k % 2)) I.block(0, t + st * .5, st, .22);
      cur.step++; cur.at += st;
    }
  }
  // the last few seconds: the band speeds up
  var fast = false; function hurry(on) { fast = !!on; }
  function duck(ms) { if (!A) return; var t = A.currentTime; mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(MV * .35, t, .05); mus.gain.setTargetAtTime(MV, t + (ms || 900) / 1000, .25); }
  // The announcer: a recorded clip over the band, which steps back while it plays. ok(): is it still wanted
  function voice(buf, ok) {
    return new Promise(function (y, no) { A.decodeAudioData(buf, y, no); }).then(function (b) {
      if (!ok()) return null; var s = A.createBufferSource(), g = A.createGain(), t = A.currentTime, d = b.duration; s.buffer = b; g.gain.value = VV; s.connect(g); g.connect(master); s.start(t + .02); s._g = g;
      [[mus, MV, .3], [fx, .8, .6]].forEach(function (x) { x[0].gain.cancelScheduledValues(t); x[0].gain.setTargetAtTime(x[1] * x[2], t, .05); x[0].gain.setTargetAtTime(x[1], t + d, .22); }); return { src: s, ms: d * 1000 };
    });
  }
  function quiet(s) { try { var t = A.currentTime; s._g.gain.setTargetAtTime(0, t, .04); s.stop(t + .25); [[mus, MV], [fx, .8]].forEach(function (x) { x[0].gain.cancelScheduledValues(t); x[0].gain.setTargetAtTime(x[1], t, .2); }); } catch (e) {} }
  function mute(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); if (!v && localStorage.getItem('gn_sound') === '0') localStorage.setItem('gn_sound', '1'); } catch (e) {} listen(!v && !!cur); if (!v) wake(); if (master) master.gain.setTargetAtTime(off() ? 0 : .9, A.currentTime, .03); }
  window.CouchSound = { listen: listen, sfx: sfx, voice: voice, quiet: quiet, music: music, hurry: hurry, track: track, duck: duck, mute: mute, muted: off, wake: wake, ok: function () { return !!A && A.state === 'running'; }, names: Object.keys(S), _t: T };
})();
