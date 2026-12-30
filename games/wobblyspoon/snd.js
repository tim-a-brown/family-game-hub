// The Wobbly Spoon's sound, all made here with Web Audio (no recordings): the diner's own slow swing tune, Marge's mumble,
// and the kitchen (the bell, a plate set down, the sizzle, coins in a jar).
//   SpoonSnd.fx(name, i)  bell plate sizzle lift coin drop print sad sweep; i: a step up the scale
//   SpoonSnd.say(text)    Marge says a line: a mumble with one blip a syllable
//   SpoonSnd.music(on, mood)  the tune; mood 'cook' adds the kitchen clock
(function (root) {
  'use strict';
  var A = null, out = null, mus = null, on = false, mood = '', t0 = 0, step = 0, tm = 0, nz = null, KEY = 'wobblyspoon_music';
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function ok() { return ls('gn_sound', '1') === '1' && !window.__KIT_SNAP; }
  function musicOn() { return ls(KEY, '1') === '1' && !(window.Kit && Kit.spotifyOwns && Kit.spotifyOwns('wobblyspoon')); }
  function ctx() {
    if (!A) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      A = new C(); out = A.createDynamicsCompressor(); out.threshold.value = -16; out.connect(A.destination);
      mus = A.createGain(); mus.gain.value = 0.5; mus.connect(out);
      nz = A.createBuffer(1, A.sampleRate, A.sampleRate); var d = nz.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (A.state === 'suspended' && !document.hidden) A.resume().catch(function () {});
    return A;
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function tone(f, t, dur, vol, type, to, bend, dest) {
    var o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + dur + 0.03);
  }
  function hiss(t, dur, vol, f, q, type, dest) {
    var s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = nz; s.loop = true;
    b.type = type || 'bandpass'; b.frequency.value = f; b.Q.value = q || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(dest || out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
  }
  var FX = {
    bell: function (t) { [[1, .16], [2.76, .07], [5.4, .03]].forEach(function (x) { tone(1568 * x[0], t, 1.1 / Math.sqrt(x[0]), x[1]); }); hiss(t, .03, .1, 5000); },
    plate: function (t, i) { var f = 900 + (i % 5) * 70; tone(f, t, .16, .1, 'triangle'); tone(f * 2.4, t, .09, .05); hiss(t, .05, .12, 2600, 2); },
    sizzle: function (t) { hiss(t, .7, .07, 6500, .7, 'highpass'); hiss(t + .1, .5, .05, 3500, 3); },
    lift: function (t) { hiss(t, .35, .05, 5200, 4); [79, 83, 86].forEach(function (m, k) { tone(hz(m), t + k * .05, .5, .06); }); },
    coin: function (t, i) { var f = hz(88 + Math.min(12, (i || 0) * 2)); tone(f, t, .1, .09, 'square'); tone(f * 1.335, t + .05, .28, .08, 'triangle'); hiss(t, .02, .12, 7000, 2); },
    drop: function (t) { tone(2100, t, .07, .06, 'triangle'); tone(1500, t + .05, .12, .05, 'triangle'); },
    print: function (t) { for (var k = 0; k < 7; k++) hiss(t + k * .055, .03, .09, 2300 + (k % 2) * 700, 3); },
    sad: function (t) { [58, 57, 56, 55].forEach(function (m, k) { tone(hz(m), t + k * .28, k === 3 ? .9 : .26, .1, 'sawtooth', 0, k === 3 ? hz(53) : 0); }); },
    sweep: function (t) { [67, 72, 76, 79, 84, 88].forEach(function (m, k) { tone(hz(m), t + k * .07, .5, .1, 'triangle'); }); for (var k = 0; k < 9; k++) tone(hz(91 + (k * 5) % 12), t + .4 + k * .05, .16, .05); },
    door: function (t) { [84, 88, 91].forEach(function (m, k) { tone(hz(m), t + k * .11, .7, .07); }); }
  };
  function fx(n, i) { if (!ok() || !FX[n]) return; try { if (ctx()) FX[n](A.currentTime + .01, i || 0); } catch (e) {} }

  // Marge: a buzzy voice through two moving formants, one blip a syllable, up at a question
  function say(text) {
    if (!ok()) return; try {
      if (!ctx()) return;
      var syl = (String(text).toLowerCase().match(/[aeiouy]+[^aeiouy]*/g) || []).slice(0, 14), t = A.currentTime + .05, V = { a: [760, 1250], e: [520, 1800], i: [340, 2100], o: [500, 900], u: [360, 800], y: [380, 1900] };
      syl.forEach(function (s, k) {
        var v = V[s[0]], end = k === syl.length - 1, q = end && /\?$/.test(text), f = 232 + Math.sin(k * 2.1) * 34 - k * 3 + (end ? (q ? 60 : -34) : 0), d = (end ? .2 : .1) + Math.min(.05, s.length * .01);
        var o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (q ? 1.25 : .93), t + d);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d);
        v.forEach(function (x, j) { var b = A.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = x; b.Q.value = 7 - j * 2; o.connect(b); b.connect(g); });
        g.connect(out); o.start(t); o.stop(t + d + .02);
        t += d + (/[ ,.!?]/.test(s) ? .055 : .015) + (/[.,!]/.test(s) ? .13 : 0);
      });
    } catch (e) {}
  }

  // The tune: sixteen bars of slow swing, a walking bass, brushes, a sleepy organ and a vibraphone that never plays the
  // same line twice (it wanders up and down each bar's chord)
  var BARS = [[50, 'm'], [55, '7'], [48, 'M'], [57, '7'], [50, 'm'], [55, '7'], [52, 'm'], [57, '7'], [53, 'M'], [54, 'd'], [48, 'M'], [57, '7'], [50, 'm'], [55, '7'], [48, 'M'], [55, '7']];
  var CH = { m: [0, 3, 7, 10], 7: [0, 4, 7, 10], M: [0, 4, 7, 11], d: [0, 3, 6, 9] }, BEAT = 60 / 96, last = 76;
  function beat(n, t) {
    var bar = BARS[Math.floor(n / 4) % 16], b = n % 4, ch = CH[bar[1]], nx = BARS[(Math.floor(n / 4) + 1) % 16][0], root0 = bar[0] - 12, sw = BEAT * 2 / 3;
    var bass = b === 0 ? root0 : b === 1 ? root0 + ch[1] : b === 2 ? root0 + ch[2] : nx - 12 + (Math.random() < .5 ? 1 : -1);
    tone(hz(bass), t, BEAT * .95, .2, 'triangle', 0, 0, mus); hiss(t, .025, .035, 900, 1, 'bandpass', mus);
    hiss(t, .06, b % 2 ? .06 : .028, 7600, .8, 'highpass', mus); if (b % 2) hiss(t + sw, .04, .03, 8200, .8, 'highpass', mus);
    if (b === 0 || (b === 2 && Math.random() < .5)) ch.forEach(function (x, k) { if (k) tone(hz(bar[0] + 12 + x), t + (b ? sw : 0), BEAT * (b ? .5 : 1.7), .022, 'sine', 0, 0, mus); });
    [0, sw].forEach(function (o) {
      if (Math.random() < (b === 0 && !o ? .55 : .36)) {
        var pick = null; ch.forEach(function (x) { [12, 24, 36].forEach(function (u) { var m = bar[0] + x + u; if (m > 70 && m < 91 && m !== last && (pick == null || Math.abs(m - last) + Math.random() * 5 < Math.abs(pick - last))) pick = m; }); });
        if (pick != null) { last = pick; tone(hz(pick), t + o, .9, .05, 'sine', 0, 0, mus); tone(hz(pick) * 4, t + o, .14, .012, 'sine', 0, 0, mus); }
      }
    });
    if (mood === 'cook') { tone(b % 2 ? 1900 : 2300, t, .03, .02, 'square', 0, 0, mus); }
  }
  function pump() {
    if (!on) return;
    if (document.hidden || !ok() || !musicOn()) { t0 = 0; return; }
    if (!ctx() || A.state !== 'running') return;
    if (!t0 || t0 < A.currentTime - .3) t0 = A.currentTime + .1;
    while (t0 < A.currentTime + .6) { beat(step++, t0); t0 += BEAT; }
  }
  function music(v, m) {
    mood = m || ''; if (!!v === on) return; on = !!v; clearInterval(tm); t0 = 0;
    if (on) { if (musicOn() && ok()) ctx(); tm = setInterval(pump, 200); if (mus) { mus.gain.cancelScheduledValues(0); mus.gain.value = .5; } }
    else if (mus) { try { mus.gain.setTargetAtTime(0, A.currentTime, .25); } catch (e) {} }
  }
  root.SpoonSnd = { fx: fx, say: say, music: music, musicOn: function () { return ls(KEY, '1') === '1'; }, setMusic: function (v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} } };
})(window);
