'use strict';
// SkyBox (Upper Deck's permission, 2026-11-28): the SkyBox-branded base set of each year the game's skybox:<year> means,
// one design a year (designs.js has the format; WaxDesigns.kit has the parts). A def here takes the place of the year's
// def in designs.js. The sets, from Baseballcardpedia's set pages (the same pages the pool's checklists came from):
//   1997  SkyBox E-X2000 (102 cards, Fleer/SkyBox)       1998  SkyBox Dugout Axcess (150 cards)
//   1999  SkyBox Premium (300 cards)                       2000  SkyBox (250 cards)
// No SkyBox-branded base baseball set of 2001 was found (that year's E-X is Fleer's); skybox:2001 keeps designs.js's old guess.
// How sure each year is, and what it rests on, is in games/waxpack/designs-notes.txt: no picture of a real card of these
// sets could be reached (2026-12-01), so each is drawn from Baseballcardpedia's description of the set and memory.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, G = K.G, M = K.K, V = K.V, bk = K.bk;
  function sv(x, y, w, h, body, s) {
    return V(x, y, w, h, '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">' + body + '</svg>', s);
  }
  var HV = "font-family:'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif", ARCB = "font-family:'Wax F T9 Archivo Black','Wax Heavy',sans-serif",
    CND = "font-family:'Wax Cond','Arial Narrow',sans-serif";
  function tx(t, x, y, z, st, fill, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" style="' + st + '" fill="' + fill + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') +
      (o.sk ? ' stroke="' + o.sk + '" stroke-width="' + (o.sw || .4) + '" paint-order="stroke" stroke-linejoin="round"' : '') + (o.fit ? ' data-fit="' + o.fit + '"' : '') + '>' + t + '</text>';
  }
  function foil(id, a, b, c) {
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".48" stop-color="' + b + '"/>' +
      '<stop offset=".56" stop-color="' + c + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient></defs>';
  }
  var SILV = ['#ffffff', '#7d8590', '#dfe4ea'], GOLD = ['#fbeaa8', '#9c7220', '#ecd07a'];
  var BACK = bk('white', { st: '#f2f5f9', ink: '#10224a', hd: '#10224a', hi: '#fff', bx: '#ffffff' });

  // ── 1997 E-X2000: the card in layers. A holographic foil frame in a color that goes with the team (blue, purple, red
  // or orange), a clear acetate window in the middle showing the sky, the player cut out of his photo over it; the name
  // in silver foil across the foot, the E-X2000 mark at the top ────────────────────────────────────────────────────
  def('skybox', 1997, { bg: 'repeating-linear-gradient(115deg,rgba(255,255,255,.18) 0 1.2cqw,rgba(255,255,255,0) 1.2cqw 3cqw),linear-gradient(160deg,pk 0%,#f2f4ff 22%,pk 44%,#1a1440 70%,pk 100%)',
    pal: { _: ['#2a5bd8', '#6a3cc8', '#d0283a', '#e8702a'], ATL: '#2a5bd8', LAN: '#2a5bd8', NYA: '#2a5bd8', SEA: '#2a5bd8', TOR: '#2a5bd8', KCA: '#2a5bd8', TEX: '#2a5bd8', CHN: '#2a5bd8', MON: '#2a5bd8', NYN: '#e8702a', SFN: '#e8702a', HOU: '#e8702a', BAL: '#e8702a', DET: '#e8702a', COL: '#6a3cc8', CHA: '#6a3cc8', MIN: '#d0283a', SLN: '#d0283a', CIN: '#d0283a', BOS: '#d0283a', PHI: '#d0283a', ANA: '#d0283a', CAL: '#d0283a', CLE: '#d0283a', SDN: '#6a3cc8', FLO: '#6a3cc8', MIL: '#2a5bd8', OAK: '#e8702a', PIT: '#e8702a' },
    ph: P(13, 17, 74, 88, { cut: { bg: 'radial-gradient(ellipse 40% 14% at 26% 22%,rgba(255,255,255,.95),rgba(255,255,255,0)),radial-gradient(ellipse 46% 16% at 74% 48%,rgba(255,255,255,.85),rgba(255,255,255,0)),radial-gradient(ellipse 50% 14% at 30% 78%,rgba(255,255,255,.8),rgba(255,255,255,0)),linear-gradient(180deg,#5e9fe0,#a9d2f4 70%,#d8ecfb)', edge: 1 }, pos: '50% 18%',
      b: '0 0 0 .5cqw rgba(255,255,255,.85), 0 0 0 1.1cqw rgba(0,0,0,.45)' }),
    L: [sv(6, 4, 88, 12, foil('ex97', SILV[0], SILV[1], SILV[2]) + tx('E-X2000', 0, 10.4, 11.6, ARCB + ';font-style:italic;font-weight:900', 'url(#ex97)', { sk: '#141a2a', sw: .7, fit: 62 })),
      sv(8, 108, 84, 12, foil('nm97', SILV[0], SILV[1], SILV[2]) + tx('{NM}', 42, 9, 8.2, ARCB + ';font-weight:900', 'url(#nm97)', { a: 'middle', sk: '#141a2a', sw: .5, fit: 82 })),
      sv(10, 121, 80, 7, tx('{TM}', 0, 5.4, 4.6, HV + ';font-weight:700', '#fff', { sk: '#141a2a', sw: .35, fit: 48 }) + tx('{PF}', 80, 5.4, 4.6, HV + ';font-weight:700', '#fff', { a: 'end', sk: '#141a2a', sw: .35, fit: 30 })),
      G(74, 2.5, 20, 14, { kind: 'primary' }), M(38, 129.6, 24, 7.6)],
    bk: BACK, sure: 'c', note: 'From Baseballcardpedia’s description of the set; no picture of a real card could be reached.' });

  // ── 1998 Dugout Axcess: a set made for kids, the photograph on a white card with the set's bright pass along the
  // foot, the name on it in heavy capitals and the team and position under it ─────────────────────────────────────
  def('skybox', 1998, { bg: '#fbfbf7', ph: P(5, 5, 90, 104, { s: 'rd', b: '0 0 0 .5cqw t1' }),
    L: [sv(2, 102, 96, 36, '<path d="M2 8Q2 3 7 3H89Q94 3 94 8V30Q94 34 90 34H6Q2 34 2 30Z" fill="{t1}" stroke="#111" stroke-width=".6"/>' +
        '<path d="M2 15H94" stroke="{t2}" stroke-width="2.4"/><circle cx="87" cy="9" r="2.2" fill="#fbfbf7" stroke="#111" stroke-width=".5"/>' +
        tx('DUGOUT AXCESS', 8, 12.4, 6.6, ARCB + ';font-style:italic;font-weight:900', '#ffd23a', { sk: '#111', sw: .6, fit: 72 }) +
        tx('{NM}', 48, 25.4, 8, ARCB + ';font-weight:900', '{i1}', { a: 'middle', sk: '#111', sw: .5, fit: 86 }) +
        tx('{TM}', 7, 31.6, 4.2, HV + ';font-weight:700', '{i1}', { fit: 50 }) + tx('{PF}', 89, 31.6, 4.2, HV + ';font-weight:700', '{i1}', { a: 'end', fit: 34 })),
      G(73, 87, 20, 15, { kind: 'primary' }), M(6, 8, 26, 8)],
    bk: BACK, sure: 'c', note: 'Drawn from memory; no picture of a real card could be reached.' });

  // ── 1999 SkyBox Premium: a close-up portrait to the card's edges, the name in gold foil on a dark fade at the foot,
  // the team and position under it, SkyBox Premium in gold at the top left and the team's mark at the lower right ────
  def('skybox', 1999, { bg: '#0d1424', ph: P(0, 0, 100, 140, { pos: '50% 22%' }),
    L: [B(0, 98, 100, 42, { bg: 'linear-gradient(180deg,rgba(8,12,24,0),rgba(8,12,24,.82) 45%,rgba(8,12,24,.94))' }),
      B(6, 125.6, 64, .5, { bg: 'linear-gradient(90deg,#e9c867,rgba(233,200,103,0))' }),
      sv(6, 112, 68, 13, foil('nm99', GOLD[0], GOLD[1], GOLD[2]) + tx('{NM}', 0, 10.4, 9, ARCB + ';font-weight:900', 'url(#nm99)', { sk: '#2a1d06', sw: .45, fit: 67 })),
      T('tm', 6, 127.5, 50, 6, { f: 'cond', z: 4.2, c: '#e9dcc0', up: 1 }), T('ps', 56, 127.5, 14, 6, { f: 'cond', z: 4.2, c: '#e9c867', up: 1, al: 'r' }),
      G(76, 115, 19, 19, { kind: 'primary' }), M(5, 4.5, 34, 11)],
    bk: BACK, sure: 'c', note: 'From Baseballcardpedia (close-up portrait photos) and memory; no picture of a real card could be reached.' });

  // ── 2000 SkyBox: an upright card, the photograph to the edges, a silver band along the foot cut on a slant with the
  // name in it, the position in a tab at its left, the team's mark over it and SkyBox at the top right ───────────────
  def('skybox', 2000, { bg: '#10182c', ph: P(0, 0, 100, 140, { pos: '50% 22%' }),
    L: [sv(0, 108, 100, 32, foil('sb00', '#eef1f5', '#8d96a3', '#d6dce4') +
        '<path d="M0 6L100 0V32H0Z" fill="url(#sb00)"/><path d="M0 6L100 0" stroke="{t1}" stroke-width="1.6"/><path d="M0 12.6L100 6.6" stroke="#1a2236" stroke-width=".3" opacity=".5"/>' +
        '<path d="M0 14H17L21 19 17 24H0Z" fill="{t1}"/>' + tx('{PS}', 8.5, 21.2, 5.6, ARCB + ';font-weight:900', '{i1}', { a: 'middle', fit: 15 }) +
        tx('{NM}', 24, 22.4, 8.4, ARCB + ';font-weight:900', '#121a2c', { fit: 74 }) + tx('{FT}', 24, 28.6, 4.2, HV + ';font-weight:700', '#2c3850', { fit: 72 })),
      G(4, 94, 18, 16, { kind: 'primary' }), M(68, 4.5, 28, 8.5)],
    bk: BACK, sure: 'c', note: 'Drawn from memory; no picture of a real card could be reached.' });
})(this);
