'use strict';
// SkyBox (Upper Deck's permission, 2026-11-28): the SkyBox-branded base set of each year the game's skybox:<year> means,
// one design a year (designs.js has the format; WaxDesigns.kit has the parts). A def here takes the place of the year's
// def in designs.js. The sets:
//   1997  SkyBox E-X2000 (102 cards, Fleer/SkyBox)       1998  SkyBox Dugout Axcess (150 cards)
//   1999  SkyBox Premium (300 cards)                       2000  SkyBox (250 cards)
// No SkyBox-branded base baseball set of 2001 was found (that year's E-X is Fleer's); skybox:2001 keeps designs.js's old guess.
// Each year is drawn from real cards (2026-12-03): fronts and backs of four base cards a set from TCDB, gathered on Tim's
// computer (E-X2000 #15 Thomas, #23 Appier, #34 Pettitte, #38 McGwire; Dugout Axcess #59 Thomas, #68 Appier, #75
// Pettitte, #78 Giambi; Premium #34 Rogers, #42 Hernandez, #80 Giambi, #95 Williams; 2000 #35 Martinez, #37 Hernandez,
// #44 Damon, #47 Hudson). The backs are in backdesigns.js. designs-notes.txt has what each rests on.
(function (root) {
  var K = root.WaxDesigns && root.WaxDesigns.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, V = K.V;
  function sv(x, y, w, h, body, s) {
    return V(x, y, w, h, '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">' + body + '</svg>', s);
  }
  var HV = "font-family:'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif", ARCB = "font-family:'Wax F T9 Archivo Black','Wax Heavy',sans-serif",
    PAG = "font-family:'Wax Pagella',Georgia,serif", CIN = "font-family:'Wax Cinzel',Georgia,serif", SCR = "font-family:'Wax Sig Allura','Wax Script',cursive";
  function tx(t, x, y, z, st, fill, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" style="' + st + '" fill="' + fill + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') +
      (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + (o.op ? ' fill-opacity="' + o.op + '"' : '') +
      (o.sk ? ' stroke="' + o.sk + '" stroke-width="' + (o.sw || .4) + '" paint-order="stroke" stroke-linejoin="round"' : '') + (o.fit ? ' data-fit="' + o.fit + '"' : '') + '>' + t + '</text>';
  }
  function foil(id, a, b, c) {
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".48" stop-color="' + b + '"/>' +
      '<stop offset=".56" stop-color="' + c + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient></defs>';
  }
  var BACK = K.bk('white', { st: '#f2f5f9', ink: '#10224a', hd: '#10224a', hi: '#fff', bx: '#ffffff' });

  // ── 1997 E-X2000: a holographic foil card whose rays burst up from the foot, in one of the set's foils (blue, gold,
  // red, magenta, purple); a window in the middle, framed in white, with a sky behind the player cut out of his photo;
  // the name across the foot in large bronze lettering with a dark keyline, the E-X2000 mark beside it at the right,
  // and the team and position in small spaced capitals on a dark strip along the bottom. No team mark on the front ──
  var EXF = { _: ['#3657e0', '#e0901e', '#e02a4a', '#cf2aa6', '#7a3ad8'], CHA: '#3657e0', KCA: '#e0901e', NYA: '#e02a4a', OAK: '#cf2aa6' };
  def('skybox', 1997, { bg: 'repeating-conic-gradient(from 0deg at 50% 112%,rgba(255,255,255,.13) 0 1.2deg,rgba(255,255,255,0) 1.2deg 2.6deg),' +
      'conic-gradient(from 200deg at 50% 112%,rgba(255,90,190,.38),rgba(90,210,255,.34),rgba(255,230,110,.34),rgba(190,100,255,.38),rgba(255,90,190,.38)),' +
      'linear-gradient(180deg,rgba(40,0,60,.28),rgba(40,0,60,0) 45%),radial-gradient(ellipse 95% 85% at 50% 112%,#ffe3b8 0%,pk 22%,pk 100%)', pal: EXF, tex: 'gloss',
    ph: P(11, 12, 79, 95, { cut: { bg: 'radial-gradient(ellipse 40% 14% at 26% 22%,rgba(255,255,255,.95),rgba(255,255,255,0)),radial-gradient(ellipse 46% 16% at 74% 48%,rgba(255,255,255,.85),rgba(255,255,255,0)),radial-gradient(ellipse 50% 14% at 30% 78%,rgba(255,255,255,.8),rgba(255,255,255,0)),linear-gradient(180deg,#5e9fe0,#a9d2f4 70%,#d8ecfb)', edge: 1 }, pos: '50% 18%',
      b: '0 0 0 .7cqw rgba(255,255,255,.92), 0 .8cqw 1.8cqw rgba(0,0,0,.5)' }),
    L: [sv(78, 100, 18, 14, foil('ex97m', '#fff6d8', '#8a6a2a', '#e8d29a') +
        '<circle cx="5" cy="6" r="4.4" fill="none" stroke="url(#ex97m)" stroke-width="1.1"/>' + tx('E', 5, 8.2, 6, PAG + ';font-weight:700', 'url(#ex97m)', { a: 'middle' }) +
        '<path d="M8 2L15.5 11.5M15.5 2L8 11.5" stroke="url(#ex97m)" stroke-width="2.2" stroke-linecap="round"/><path d="M8 2L15.5 11.5" stroke="#2a1a08" stroke-width=".35"/>' +
        tx('2000', 15.6, 13.4, 3.4, SCR, '#f3e3b0', { a: 'end' })),
      sv(4, 111, 90, 19, foil('nm97', '#a07a3a', '#2a1a08', '#6b4e22') + tx('{nm}', 1, 15, 15.5, PAG + ';font-weight:700', 'url(#nm97)', { sk: '#e9cf8a', sw: .5, fit: 78 })),
      B(6, 130.5, 88, 5.6, { bg: 'rgba(12,8,24,.78)' }),
      sv(6, 130.5, 88, 5.6, tx('{FT} • {PS}', 3, 4.1, 3.3, HV + ';font-weight:700', '#fff', { ls: '.5', fit: 82 }))],
    bk: BACK, sure: 'a', note: 'From four real cards on TCDB (#15, #23, #34, #38). Players break out of the window on the real cards; here they stay inside it.' });

  // ── 1998 Dugout Axcess: the photograph to the card's edges with a flare of orange foil at the corners; across the
  // foot a dark sweep like a C at the left, the name in bold lower case on a white plate with a hard shadow at the right,
  // the Dugout Axcess mark (an S crossed by an X) over the plate, the team in bold italic lower case at the bottom left
  // and the position on a small black tab at the bottom right ────────────────────────────────────────────────────
  def('skybox', 1998, { bg: '#121212', pos: 'of', ph: P(0, 0, 100, 140, { pos: '50% 26%' }), tex: 'gloss',
    L: [B(0, 0, 100, 140, { bg: 'radial-gradient(ellipse 70% 22% at 100% 0%,rgba(255,120,30,.6),rgba(255,70,20,.25) 45%,rgba(0,0,0,0) 70%),radial-gradient(ellipse 22% 60% at 100% 70%,rgba(255,110,30,.35),rgba(0,0,0,0) 70%),radial-gradient(ellipse 40% 14% at 0% 100%,rgba(255,110,30,.45),rgba(0,0,0,0) 70%)' }),
      B(0, 112, 100, 28, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55) 70%,rgba(0,0,0,.7))' }),
      sv(1, 105, 60, 22, '<defs><linearGradient id="dx98" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#555"/><stop offset=".5" stop-color="#1a1a1a"/><stop offset="1" stop-color="#3a3a3a"/></linearGradient></defs>' +
        '<path d="M58 4.5C40 1 10 1.5 4 9.5C-1 16 18 20.5 58 18.5L58 14.5C26 16 9 13.5 11 10C14 5.5 38 5 58 7.5Z" fill="url(#dx98)" stroke="#000" stroke-width=".4"/>' +
        '<path d="M12 9.6C16 6.3 36 5.6 57 7.9" fill="none" stroke="#9a9a9a" stroke-width=".35" opacity=".7"/>'),
      B(42, 116, 54, 10, { bg: '#fff', sh: '.7cqw .7cqw 0 #111' }),
      sv(42, 116, 54, 10, tx('{nm}', 27, 7.4, 6.4, ARCB + ';font-weight:900;text-transform:lowercase', '#111', { a: 'middle', fit: 50 })),
      sv(72, 99, 22, 16, foil('dxm', '#ffffff', '#8b929c', '#dfe4ea') +
        tx('S', 7, 13.5, 15, HV + ';font-weight:900;font-style:italic', 'none', { sk: 'url(#dxm)', sw: 1.1 }) +
        '<path d="M4 4L17 14M17 4L4 14" stroke="url(#dxm)" stroke-width="1.4"/>' + tx('DUGOUT', 13, 7, 2.6, HV + ';font-weight:700', '#e9edf2', { sk: '#111', sw: .3 }) +
        tx('AXCESS', 13, 10.2, 2.6, HV + ';font-weight:700', '#e9edf2', { sk: '#111', sw: .3 })),
      T('ft', 4, 129.5, 72, 7.5, { f: 'hvy', it: 1, lo: 1, z: 5, c: '#fff', ts: '.35cqw .35cqw 0 #000' }),
      B(85, 130, 10, 5.6, { bg: '#111', rd: 1.4, sh: '0 0 0 .3cqw rgba(255,255,255,.35)' }),
      T('ps', 85, 130, 10, 5.6, { f: 'hvy', z: 3.6, c: '#fff', al: 'c' })],
    bk: BACK, sure: 'a', note: 'From four real cards on TCDB (#59, #68, #75, #78).' });

  // ── 1999 SkyBox Premium: the player cut out of his photograph onto a soft wash in his team's colors, the foot fading
  // to white; the SkyBox mark at the top left (a gold plate with skybox over it), the player's initials large in a gold
  // script across the foot, the team and position in small gold capitals under them and the name in wide gold
  // capitals along the bottom ───────────────────────────────────────────────────────────────────────────────────
  def('skybox', 1999, { bg: '#f4f2ec',
    ph: P(0, 0, 100, 140, { pos: '50% 24%', cut: { bg: 'radial-gradient(ellipse 55% 40% at 30% 42%,t2,rgba(255,255,255,0) 70%),radial-gradient(ellipse 60% 45% at 72% 62%,t1,rgba(255,255,255,0) 72%),radial-gradient(ellipse 40% 30% at 20% 80%,t1,rgba(255,255,255,0) 70%),linear-gradient(180deg,#e7ebee,#fbfbf8 80%)', edge: 1, cf: 'drop-shadow(0 0 .8cqw rgba(255,255,255,.5))' } }),
    L: [B(0, 0, 100, 140, { bg: 'radial-gradient(ellipse 90% 70% at 50% 45%,rgba(255,255,255,0) 50%,rgba(255,255,255,.35) 100%)' }),
      B(0, 104, 100, 36, { bg: 'linear-gradient(180deg,rgba(250,250,246,0),rgba(250,250,246,.55) 45%,rgba(250,250,246,.85))' }),
      sv(4, 2.5, 22, 4, tx('skybox', 0, 3.3, 3.6, ARCB + ';font-weight:900', '#2a2a2a')),
      B(4, 6.5, 19, 8.5, { bg: 'linear-gradient(135deg,#fbe98a,#d6b23a 55%,#f4df80)', sh: '0 0 0 .25cqw rgba(120,90,20,.5)' }),
      sv(12, 103, 76, 24, foil('in99', '#fbeaa8', '#9c7220', '#ecd07a') +
        tx('{fn0}{ln0}', 38, 19, 21, SCR, 'url(#in99)', { a: 'middle', sk: '#6b4a10', sw: .25 })),
      sv(6, 124.2, 88, 4.5, tx('{FT} • {PF}', 44, 3.4, 3, HV + ';font-weight:700', '#c9a227', { a: 'middle', ls: '.25', sk: '#fff', sw: .3, fit: 84 })),
      sv(4, 128.5, 92, 8, foil('nm99', '#fbeaa8', '#9c7220', '#ecd07a') +
        tx('{NM}', 46, 6.4, 6.6, PAG + ';font-weight:700', 'url(#nm99)', { a: 'middle', ls: '1', sk: '#5a3e0a', sw: .3, fit: 88 }))],
    bk: BACK, sure: 'a', note: 'From four real cards on TCDB (#34, #42, #80, #95). The real wash is painted over the photo’s own background; here the player is cut out onto it.' });

  // ── 2000 SkyBox: the photograph to the card's edges; the name in large translucent silver Roman capitals across the
  // lower card, the first name small over the last; a small silver SkyBox plate at the left over it and the team and
  // position in small orange-red Roman capitals along the bottom ─────────────────────────────────────────────────
  def('skybox', 2000, { bg: '#10182c', ph: P(0, 0, 100, 140, { pos: '50% 22%' }), tex: 'gloss',
    L: [B(0, 96, 100, 44, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.18) 60%,rgba(0,0,0,.3))' }),
      B(6, 87, 17, 7, { bg: 'linear-gradient(180deg,#f2f4f7,#8d96a3 50%,#d6dce4)', sh: '0 0 0 .25cqw #3a4250' }),
      sv(6, 87, 17, 7, tx('SKYBOX', 8.5, 5, 3.4, ARCB + ';font-weight:900', '#2a3240', { a: 'middle', fit: 15 })),
      sv(4, 96, 92, 10, tx('{FN}', 46, 8.6, 9, CIN + ';font-weight:700', 'rgba(40,46,58,.55)', { a: 'middle', ls: '.6', sk: 'rgba(240,244,250,.85)', sw: .4, fit: 70 })),
      sv(2, 104, 96, 22, tx('{LN}', 48, 19, 21, CIN + ';font-weight:700', 'rgba(40,46,58,.55)', { a: 'middle', sk: 'rgba(240,244,250,.9)', sw: .55, fit: 94 })),
      sv(6, 127.5, 88, 6, tx('{FT} • {PS}', 44, 4.4, 3.4, CIN + ';font-weight:700', '#e0582a', { a: 'middle', ls: '.4', sk: '#1a0a04', sw: .35, fit: 84 }))],
    bk: BACK, sure: 'a', note: 'From four real cards on TCDB (#35, #37, #44, #47).' });
})(this);
