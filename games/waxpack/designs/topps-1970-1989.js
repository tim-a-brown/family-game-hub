'use strict';
// Topps 1970-1989: each year's card front as close to the real card as it can be drawn (designs.js has the format;
// WaxDesigns.kit has the parts). A def here takes the place of the year's def in designs.js.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, S = K.S, I = K.I, V = K.V, bk = K.bk;
  // the 1970s' photographs: printed warm and a little washed out
  var G70 = 'saturate(.82) contrast(.94) sepia(.14) brightness(1.04)';

  // 1970: gray borders, the photograph in a thin white frame, the team's name in heavy capitals at the top right of the
  // photograph (each team in one of the set's inks), the name in script and the position in red capitals on the gray
  // band along the foot, a short white rule between them
  def('topps', 1970, { bg: 'radial-gradient(circle at 30% 20%,#b5b5b3,#a3a3a1 60%,#9c9c9a)', tex: ['grain'], pal: ['#d8262c', '#ffffff', '#111111', '#e5531a', '#f0c22c'],
    ph: P(4.5, 4.5, 91, 124, { f: G70, b: '0 0 0 .8cqw #f4f2ec' }),
    L: [T('TM', 34, 6, 58, 13, { f: 'hvy', z: 10.5, c: 'pk', al: 'r', ls: '-.01em' }),
      T('nm', 5, 130.2, 62, 9, { f: 'scr', z: 8.4, c: '#151515' }), B(67.5, 131.6, .9, 6, { bg: '#f4f2ec' }),
      T('PF', 69, 130.4, 27, 9, { f: 'hvy', z: 4.4, c: '#b03a1c', al: 'r' })],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a', note: 'gray borders' });
})(typeof window !== 'undefined' ? window : globalThis);
