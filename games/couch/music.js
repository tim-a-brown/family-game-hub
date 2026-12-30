// The couch games' music, all written for them and played by CouchSound's synthesizer (sound.js): nothing to download.
// song(name, {bpm, swing, order: 'A A B A', sec: {A: {ch: 'C Am F G7 …' (a chord to a bar), mel: [instrument, tokens, vol]…,
//   parts: [[instrument, style, vol, octave], …]}}}) writes every bar out into CouchSound.track's patterns, eight steps to a
// bar. The thinking tunes are puzzle music: plucked figures that keep turning over, a music box on top, a clock in the drums.
(function () {
  'use strict';
  var NM = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  var Q = { '': [0, 4, 7, 12], m: [0, 3, 7, 12], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], '6': [0, 4, 7, 9], dim: [0, 3, 6, 9], maj7: [0, 4, 7, 11] };
  function chord(s) { var m = /^([A-G][#b]?)(.*)$/.exec(s); return { r: PC[m[1]], t: Q[m[2]] || Q[''] }; }
  function nt(c, i, oct) { var n = c.r + c.t[((i % 4) + 4) % 4] + 12 * Math.floor(i / 4) + 12 * oct; return NM[((n % 12) + 12) % 12] + Math.floor(n / 12); }
  function all(c, oct, k) { return [0, 1, 2].slice(0, k || 3).map(function (i) { return nt(c, i, oct); }).join('+'); }
  // what a player does in a bar: step 0 to 7, the chord, the chord after it, the octave
  var ST = {
    oom: function (s, c, x, o) { return s === 0 ? nt(c, 0, o) : s === 4 ? nt(c, 2, o - (c.r > 5 ? 1 : 0)) : '.'; },
    walk: function (s, c, x, o) { if (s % 2) return '.'; if (s === 6) { var a = x.r - 1; return NM[(a + 12) % 12] + (a < 0 ? o - 1 : o); } return nt(c, s / 2, o); },
    tip: function (s, c, x, o) { return s === 0 || s === 3 ? nt(c, 0, o) : s === 6 ? nt(c, 2, o) : '.'; },
    pulse: function (s, c, x, o) { return s % 2 ? '.' : s === 6 ? nt(c, 2, o) : nt(c, 0, o); },
    off: function (s, c, x, o) { return s === 2 || s === 6 ? all(c, o) : '.'; },
    chop: function (s, c, x, o) { return s % 2 ? all(c, o) : '.'; },
    stab: function (s, c, x, o) { return s === 3 || s === 6 ? all(c, o) : '.'; },
    puz: function (s, c, x, o) { return nt(c, [0, 2, 1, 3, 2, 4, 3, 1][s], o); },
    turn: function (s, c, x, o) { return s === 0 || s === 5 ? '.' : nt(c, [0, 3, 2, 1, 4, 0, 2, 3][s], o); },
    drip: function (s, c, x, o) { return s === 1 ? nt(c, 4, o) : s === 4 ? nt(c, 2, o) : s === 7 ? nt(c, 3, o) : '.'; },
    hold: function (s, c, x, o) { return s === 0 ? [0, 1, 2].map(function (i) { return nt(c, i, o) + '______'; }).join('+') : '.'; }
  };
  function song(name, o) {
    var tr = {}, L = [], total = 0;
    o.order.trim().split(/\s+/).forEach(function (id) { var S = o.sec[id], ch = S.ch.trim().split(/\s+/).map(chord); L.push({ S: S, ch: ch }); });
    function lane(k, i, v) { if (!tr[k]) { tr[k] = { i: i, v: v, n: [] }; } while (tr[k].n.length < total) tr[k].n.push('.'); return tr[k].n; }
    L.forEach(function (x, q) {
      var bars = x.ch.length, nx = L[(q + 1) % L.length].ch[0];
      (x.S.parts || []).forEach(function (p) { var n = lane('p:' + p.slice(0, 2).join() + p[3], p[0], p[2]); x.ch.forEach(function (c, b) { for (var s = 0; s < 8; s++) n.push(ST[p[1]](s, c, x.ch[b + 1] || nx, p[3] || 3)); }); });
      (x.S.mel || []).forEach(function (m) { var t = m[1].replace(/\|/g, ' ').trim().split(/\s+/), n = lane('m:' + m[0], m[0], m[2]); for (var s = 0; s < bars * 8; s++) n.push(t[s % t.length]); });
      (x.S.dr || o.dr || []).forEach(function (d) { var t = d[1].replace(/\|/g, ' ').trim().split(/\s+/), n = lane('d:' + d[0], d[0], d[2]); for (var s = 0; s < bars * 8; s++) n.push(t[s % t.length]); });
      total += bars * 8;
    });
    var v = Object.keys(tr).map(function (k) { var n = tr[k].n; while (n.length < total) n.push('.'); return [tr[k].i, n.join(' '), tr[k].v]; });
    window.CouchSound.track(name, { bpm: o.bpm, per: 2, swing: o.swing || 0, v: v });
  }

  // ═══ Wisecrackers: a small kitchen band that swings ═══
  var KIT = [['kick', 'x . . . x . . .', .5], ['clap', '. . x . . . x .', .42], ['hat', 'x o x o x o x x', .6]];
  song('wc_lobby', { bpm: 134, swing: .3, order: 'A A2 B A2', dr: KIT, sec: {
    A: { ch: 'C Am F G7 C Am Dm7 G7', parts: [['bass', 'walk', .78, 2], ['marimba', 'off', .34, 4]], mel: [['pluck', 'G4 . E4 G4 . A4 . G4 | . . C5 . B4 . A4 . | . F4 . A4 . C5 . A4 | G4 . . B4 . . D5 . | E5 . D5 C5 . A4 . G4 | . . A4 . C5 . E5 . | D5 . C5 A4 . F4 . D4 | . G4 . A4 . B4 . .', .7]] },
    A2: { ch: 'C Am F G7 C Am Dm7 G7', parts: [['bass', 'walk', .78, 2], ['marimba', 'off', .34, 4], ['bell', 'drip', .2, 4]], mel: [['pluck', 'G4 . E4 G4 . A4 . G4 | . . C5 . B4 . A4 . | . F4 . A4 . C5 . A4 | G4 . . B4 . . D5 . | E5 . D5 C5 . A4 . G4 | . . A4 . C5 . E5 . | F5 . E5 D5 . B4 . G4 | . . B4 . C5 . . .', .7], ['kazoo', '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | . . D5 . C5_ . . .', .5]] },
    B: { ch: 'F Fdim C A7 D7 G7 C G7', parts: [['bass', 'walk', .78, 2], ['clav', 'chop', .26, 4]], mel: [['kazoo', 'A4_ . C5 . F5_ . E5 . | D5 . . G#4 . B4 . . | G4_ . C5 . E5_ . D5 . | C#5 . . A4 . . . . | F#4_ . A4 . D5_ . C5 . | B4 . A4 . G4 . F4 . | E4 . G4 . C5_ . . . | . . D5 . B4 . G4 .', .58]] } } });
  var TICK = [['block', 'x . o . x . o .', .42], ['shake', 'o x o x o x o x', .5]];
  song('wc_write', { bpm: 112, swing: .24, order: 'A B A C', dr: TICK, sec: {
    A: { ch: 'Am E7 Am Dm Am F E7 Am', parts: [['bass', 'tip', .6, 2], ['pluck', 'puz', .4, 3]], mel: [['bell', '. . E5 . . C5 . . | . . D5 . . B4 . . | . . C5 . E5 . A5 . | F5 . . . . . . . | . . E5 . . C5 . . | . . A4 . C5 . F5 . | E5 . D5 . B4 . G#4 . | A4 . . . . . . .', .55]] },
    B: { ch: 'Dm G7 C F Dm E7 Am E7', parts: [['bass', 'walk', .58, 2], ['marimba', 'turn', .34, 4]], mel: [['pluck', 'F4 . . A4 . . D5 . | B4 . . . G4 . . . | E4 . . G4 . . C5 . | A4 . . . F4 . . . | D4 . F4 . A4 . D5 . | . . B4 . G#4 . E4 . | A4 . . C5 . . E5 . | . . D5 . B4 . . .', .5]] },
    C: { ch: 'F G C Am Dm E7 Am E7', parts: [['bass', 'tip', .6, 2], ['pluck', 'puz', .32, 3], ['bell', 'drip', .28, 4]], mel: [['kazoo', 'C5_ . . . A4 . . . | B4_ . . . G4 . . . | . E4 . G4 . C5 . E5 | . . . . . . . . | D5_ . . . F4 . . . | E4 . G#4 . B4 . D5 . | C5 . . . A4 . . . | . . . . . . . .', .36]] } } });
  song('wc_vote', { bpm: 128, swing: .16, order: 'A A B', dr: [['kick', 'x . x . x . x .', .5], ['snare', '. . x . . . x o', .44], ['hat', 'x x x x x x x x', .45]], sec: {
    A: { ch: 'Em Em Am B7', parts: [['bass', 'pulse', .72, 2], ['clav', 'stab', .4, 4]], mel: [['marimba', 'E5 . . G5 . E5 . . | . . D5 . B4 . . . | A4 . . C5 . E5 . . | D#5 . . F#5 . . B4 .', .5]] },
    B: { ch: 'C D Em Em C D B7 B7', parts: [['bass', 'pulse', .72, 2], ['clav', 'stab', .36, 4], ['bell', 'puz', .16, 4]], mel: [['marimba', 'G4 . C5 . E5 . . . | F#4 . A4 . D5 . . . | B4 . E5 . G5 . F#5 . | E5 . . . . . . . | E5 . . C5 . . G4 . | F#5 . . D5 . . A4 . | D#5 . F#5 . A5 . F#5 . | D#5 . B4 . . . . .', .5]] } } });
  song('wc_dip', { bpm: 116, swing: .2, order: 'A B', dr: [['clap', '. . . . x . . x', .44], ['shake', 'x o x o x o x o', .6], ['kick', 'x . . x . . x .', .4]], sec: {
    A: { ch: 'Dm Bb A7 Dm Gm Dm A7 A7', parts: [['tuba', 'oom', .8, 2], ['marimba', 'chop', .24, 4]], mel: [['kazoo', 'D4_ . F4 E4 D4 . . . | F4_ . A4 G4 F4 . . . | E4 . G4 . Bb4 . A4 . | F4_ . . . . . . . | G4_ . Bb4 A4 G4 . . . | F4_ . A4 G4 F4 . D4 . | C#4 . E4 . A4 . G4 . | E4 . . . . . . .', .6]] },
    B: { ch: 'F C Bb A7 Dm Gm A7 Dm', parts: [['tuba', 'oom', .8, 2], ['pluck', 'puz', .3, 3]], mel: [['bell', 'A5 . . F5 . . C5 . | G5 . . E5 . . C5 . | D5 . F5 . Bb5 . A5 . | G5 . E5 . C#5 . . . | A5 . . F5 . . D5 . | Bb5 . . G5 . . D5 . | A5 . G5 . E5 . C#5 . | D5 . . . . . . .', .42]] } } });
  song('wc_win', { bpm: 146, swing: .28, order: 'A B', dr: [['kick', 'x . . . x . . .', .6], ['snare', '. . x . . . x x', .5], ['hat', 'x x x x x x x x', .5]], sec: {
    A: { ch: 'C C F C D7 G7 C G7', parts: [['tuba', 'oom', .85, 2], ['marimba', 'off', .4, 4]], mel: [['kazoo', 'G4 . C5 . E5_ . D5 C5 | G5_ . E5 . C5 . . . | A4 . C5 . F5_ . E5 D5 | E5 . G5 . E5 . . . | F#5_ . D5 . A4 . C5 . | B4 . D5 . G5 . F5 . | E5_ . G5 . C5_ . . . | . . . . G4 . B4 .', .7]] },
    B: { ch: 'F F#dim C A7 D7 G7 C C', parts: [['tuba', 'oom', .85, 2], ['clav', 'chop', .26, 4], ['bell', 'drip', .2, 4]], mel: [['kazoo', 'A5_ . F5 . C5 . . . | A5_ . F#5 . D#5 . . . | G5_ . E5 . C5 . E5 . | C#5 . E5 . A5 . G5 . | F#5 . A5 . F#5 . D5 . | F5 . D5 . B4 . G4 . | C5 . E5 . G5 . E5 . | C5_ . . . . . . .', .7]] } } });

  // ═══ That's the Spot!: a very small brass band, and a music box for thinking ═══
  var MARCH = [['kick', 'x . . . x . . .', .5], ['snare', '. . x . . . x x', .38], ['hat', 'x x x x x x x x', .4]];
  song('ts_lobby', { bpm: 140, swing: .12, order: 'A A B A', dr: MARCH, sec: {
    A: { ch: 'F Dm Gm C7 F Dm C7 F', parts: [['tuba', 'oom', .85, 2], ['organ', 'off', .34, 4]], mel: [['marimba', 'F5 E5 F5 G5 A5 . C6 . | A5 . F5 . D5 . . . | Bb5 A5 G5 A5 Bb5 . D6 . | C6 . Bb5 . G5 . E5 . | F5 E5 F5 G5 A5 . C6 . | D6 . C6 . A5 . F5 . | G5 . E5 . C5 . E5 . | F5 . . . . . . .', .55]] },
    B: { ch: 'Bb Bdim F D7 G7 G7 C7 C7', parts: [['tuba', 'oom', .85, 2], ['organ', 'chop', .24, 4]], mel: [['kazoo', 'D5_ . F5 . Bb5_ . . . | B4_ . D5 . F5_ . . . | C5_ . F5 . A5_ . . . | F#5 . A5 . D5 . . . | B4 D5 F5 . B5 . F5 . | D5 . . . B4 . . . | Bb4 C5 E5 . G5 . E5 . | C5 . D5 . E5 . . .', .5]] } } });
  var CLOCK = [['block', 'x . o . x . o .', .4], ['shake', '. o . x . o . x', .5]];
  song('ts_make', { bpm: 106, swing: .18, order: 'A B A C', dr: CLOCK, sec: {
    A: { ch: 'Dm A7 Dm Gm Dm Bb A7 Dm', parts: [['pluck', 'puz', .44, 3], ['bass', 'tip', .55, 2]], mel: [['bell', 'A5 . . . F5 . . . | G5 . . . E5 . C#5 . | D5 . F5 . A5 . . . | Bb5 . . . G5 . . . | . . A5 . . F5 . . | . . D5 . F5 . Bb5 . | A5 . G5 . E5 . C#5 . | D5 . . . . . . .', .5]] },
    B: { ch: 'F C Dm Am Bb F Gm A7', parts: [['marimba', 'turn', .36, 4], ['bass', 'walk', .5, 2]], mel: [['pluck', 'C5 . . A4 . . F4 . | G4 . . . E4 . . . | F4 . . A4 . . D5 . | C5 . . . . . . . | D5 . . Bb4 . . F4 . | A4 . . . C5 . . . | Bb4 . A4 . G4 . D4 . | E4 . . . A4 . . .', .48]] },
    C: { ch: 'Gm C F Bb Edim A7 Dm A7', parts: [['pluck', 'turn', .4, 3], ['bass', 'tip', .55, 2], ['bell', 'drip', .24, 4]], mel: [['marimba', '. . D5 . G5 . . . | . . E5 . G5 . . . | . . C5 . A5 . . . | . . D5 . F5 . . . | E5 . . G5 . . Bb5 . | A5 . . . E5 . . . | F5 . E5 . D5 . . . | . . . . . . . .', .4]] } } });
  song('ts_guess', { bpm: 126, swing: .08, order: 'A A2', dr: [['kick', 'x . . . x . . .', .5], ['block', 'x . . x . . x .', .5], ['hat', 'x o x o x o x x', .55]], sec: {
    A: { ch: 'Am G F E7', parts: [['bass', 'pulse', .7, 2], ['organ', 'stab', .3, 4]], mel: [['pluck', 'A4 . C5 . E5 . C5 . | G4 . B4 . D5 . B4 . | F4 . A4 . C5 . A4 . | G#4 . B4 . E5 . . .', .5]] },
    A2: { ch: 'Am G F E7 Dm Am B7 E7', parts: [['bass', 'pulse', .7, 2], ['organ', 'stab', .3, 4], ['marimba', 'puz', .22, 4]], mel: [['bell', 'E5 . . . . . A5 . | D5 . . . . . G5 . | C5 . . . . . F5 . | B4 . . D5 . . G#5 . | A5 . F5 . D5 . . . | E5 . C5 . A4 . . . | D#5 . F#5 . A5 . . . | G#5 . . . . . . .', .4]] } } });
  song('ts_win', { bpm: 150, swing: .1, order: 'A B', dr: MARCH, sec: {
    A: { ch: 'Bb Gm Eb F7 Bb G7 C7 F7', parts: [['tuba', 'oom', .9, 2], ['organ', 'off', .36, 4]], mel: [['kazoo', 'Bb4 . D5 F5 Bb5_ . A5 . | G5 . Bb5 . D5_ . . . | Eb5 . G5 . Bb5_ . G5 . | F5 . A5 . C5_ . . . | D5 . F5 . Bb5_ . A5 . | B5 . G5 . F5 . D5 . | E5 . G5 . C6 . Bb5 . | A5 . F5 . C5 . Eb5 .', .62]] },
    B: { ch: 'Eb Edim Bb G7 C7 F7 Bb Bb', parts: [['tuba', 'oom', .9, 2], ['organ', 'chop', .24, 4], ['bell', 'drip', .2, 4]], mel: [['kazoo', 'G5_ . . . Eb5 . Bb4 . | G5_ . . . E5 . C#5 . | F5_ . D5 . Bb4 . D5 . | F5 . D5 . B4 . . . | E5 . G5 . C6 . G5 . | A5 . F5 . Eb5 . C5 . | Bb4 . D5 . F5 . Bb5 . | Bb5_ . . . . . . .', .62]] } } });
  window.CouchMusic = { song: song };
})();
