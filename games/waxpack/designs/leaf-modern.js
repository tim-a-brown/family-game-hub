'use strict';
// Leaf Trading Cards' modern baseball (Leaf Trading Cards' permission, 2026-11-29: "original Leaf baseball card artwork
// ... including the 1948-49 sets and our modern releases ... the complete card designs, photography and branding as
// originally published"). designs.js has the format; WaxDesigns.kit has the parts. The real card each year was checked
// against, and how sure each is, are in games/waxpack/designs-notes.txt.
//
// Each year's main baseball set: Leaf Metal Draft (2011 to 2021), the chrome set Leaf put out every year of the draft
// prospects and the one Leaf baseball release made every year since the company began making them in 2011, then Leaf
// Metal (2022 on), which took its place. (Leaf Trading Cards made no baseball set before 2011; 2007 to 2010 have no
// Leaf design.) Every base card of Metal Draft is signed on the card, so the signature is part of the design. Leaf holds
// no license from the leagues: the cards print no team name or team mark, and neither do ours.
//
// The players on the real cards are cut out and set on the chrome. Our photograph keeps its own background, so the
// chrome is drawn over the photograph's edges with the player's place left open (a mask), and the photograph's own
// background closes in to the chrome's color round him.
(function (root) {
  var W = root.WaxDesigns, K = W && W.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, S = K.S, V = K.V, MK = K.K, bk = K.bk, range = K.range;
  var HVF = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif", PAGF = "font-family:'Wax Pagella',Georgia,serif",
    HVYF = "font-family:'Wax Heavy',sans-serif", HV = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  function sv(w, h, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  function tx(x, y, fit, style, fill, body, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' style="' + style + '" fill="' + fill + '"' +
      (o.st ? ' stroke="' + o.st + '" stroke-width="' + (o.sw || .4) + '" paint-order="stroke"' : '') + ' data-fit="' + fit + '">' + body + '</text>';
  }
  // chrome drawn over the whole card (100 by 140) with the player's place left open: an ellipse that fades out
  function cut(id, body, cx, cy, rx, ry) {
    return sv(100, 140, '<defs><radialGradient id="lg' + id + '"><stop offset=".7" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' +
      '<mask id="lk' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="140"><rect width="100" height="140" fill="#fff"/>' +
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#lg' + id + ')"/></mask></defs><g mask="url(#lk' + id + ')">' + body + '</g>');
  }
  // chrome: a silver sheen, and the same with a faint rainbow over it (a prismatic stock)
  function chrome(id, a, b) {
    return '<linearGradient id="lc' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".35" stop-color="' + b + '"/>' +
      '<stop offset=".55" stop-color="' + a + '"/><stop offset=".8" stop-color="' + b + '"/><stop offset="1" stop-color="' + a + '"/></linearGradient>';
  }
  // the DRAFT plate: a black tab with clipped corners and a silver edge, DRAFT in white bold capitals
  function draft(edge) {
    return sv(30, 11, '<path d="M2 .6H28L29.4 2V9L28 10.4H2L.6 9V2Z" fill="#141414" stroke="' + (edge || '#c9ced6') + '" stroke-width=".8"/>' +
      tx(15, 8.6, 25, PAGF + ';font-weight:700;font-size:8.4px', '#fff', 'DRAFT', { a: 'middle' }));
  }
  // the METAL badge (2018 on): METAL in heavy white capitals on a dark plate in a chrome shield, DRAFT on a tab under it
  // (dr: with DRAFT), the Leaf script over it (lf)
  function metal(dr, lf) {
    return sv(40, 26, '<defs><linearGradient id="lmb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#9aa0a8"/><stop offset="1" stop-color="#e6e9ec"/></linearGradient></defs>' +
      (lf ? tx(20, 6.4, 14, "font-family:'Wax Script',cursive;font-size:7px", '#dfe3e8', 'Leaf', { a: 'middle', st: '#2a2c30', sw: .6 }) : '') +
      '<path d="M5 7H35L37 9 35 19H5L3 9Z" fill="url(#lmb)" stroke="#2a2c30" stroke-width=".6"/><path d="M7 9H33L32 17H8Z" fill="#1c1d20"/>' +
      tx(20, 16, 23, HVYF + ';font-size:8.4px', '#f2f4f6', 'METAL', { a: 'middle' }) +
      (dr ? '<path d="M12 19H28L27 24.6H13Z" fill="#e8ebee" stroke="#2a2c30" stroke-width=".5"/>' + tx(20, 23.6, 12, PAGF + ';font-weight:700;font-size:4.6px', '#1c1d20', 'DRAFT', { a: 'middle' }) : ''));
  }
  // the name in small spaced capitals
  function name(x, y, w, h, c, o) {
    return T('NM', x, y, w, h, Object.assign({ f: HV, w: 700, z: 3.8, c: c || '#1c1d20', al: 'c', up: 1, ls: '.14em', zi: 5 }, o || {}));
  }
  function line(x, y, w, h, c, t) { return V(x, y, w, h, sv(w, h, tx(w / 2, h * .78, w, HVF + ';font-weight:700;font-size:' + (h * .8) + 'px;letter-spacing:.18em', c || '#2a2c30', t, { a: 'middle' })), { zi: 5 }); }
  function sig(x, y, w, h, z) { return S(x, y, w, h, { c: '#1f36a6', z: z || 9, zi: 6 }); }
  var G = 'saturate(1.08) contrast(1.08) brightness(1.03)';
  var BK = bk('white', { st: '#f2f3f5', ink: '#1c1d20', hd: '#1c1d20', hi: '#fff', bx: '#ffffff' });

  // 2011 (Carlos Martinez): a speckled silver-blue chrome, two black lines running down from the top corners toward the
  // player, a black rule bowed across under him, AUTHENTIC SIGNATURE over the signature, a row of small stars, the name
  // in condensed black capitals at the foot; the Leaf script with DRAFT in white italic capitals at the top left
  def('leaf', 2011, { bg: '#c7d3de', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G, bg: '#bfcdd9' }),
    L: [V(0, 0, 100, 140, cut('11', '<defs>' + chrome('11', '#e8eef3', '#a7b8c7') + '<pattern id="lp11" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M1 1l1.2.8M4 3.4l1 .6M2.4 4.6l.8-.6M5.6 1.2l.6.8" stroke="#7d8e9c" stroke-width=".5"/></pattern></defs>' +
        '<rect width="100" height="140" fill="url(#lc11)"/><rect width="100" height="140" fill="url(#lp11)" opacity=".8"/>', 50, 50, 40, 52), { zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, '<path d="M9 0 16 93M91 0 84 93" stroke="#141414" stroke-width="1.3"/>' +
        '<path d="M0 98Q50 90 100 98V140H0Z" fill="#cfdae3"/><path d="M0 98Q50 90 100 98V140H0Z" fill="url(#lp11b)" opacity=".7"/>' +
        '<defs><pattern id="lp11b" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M1 1l1.2.8M4 3.4l1 .6M2.4 4.6l.8-.6M5.6 1.2l.6.8" stroke="#7d8e9c" stroke-width=".5"/></pattern></defs>' +
        '<path d="M0 98Q50 90 100 98" stroke="#141414" stroke-width="1.6" fill="none"/><path d="M0 124H100" stroke="#5a6672" stroke-width=".7"/>' +
        [20, 30, 40, 50, 60, 70, 80].map(function (x) { return '<path d="M' + x + ' 118.4l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.7-1.2.7.3-1.3-1-.9 1.3-.2z" fill="#5a6672"/>'; }).join('')), { zi: 3 }),
      line(25, 99.6, 50, 3.6, '#1c1d20', 'AUTHENTIC SIGNATURE'), sig(10, 104, 80, 13),
      T('NM', 6, 126, 88, 9, { f: "'Wax Block','Wax Cond',sans-serif", w: 700, z: 5.6, c: '#141414', al: 'c', up: 1, zi: 5 }),
      MK(3, 1.5, 22, 10), V(5, 10, 18, 6, sv(18, 6, tx(1, 5.4, 16, HVYF + ';font-style:italic;font-size:6px', '#fff', 'DRAFT', { st: '#141414', sw: .9 })), { zi: 4 })],
    bk: BK, sure: 'a' });

  // 2012 (Byron Buxton): the player on a black backdrop between silver strips ruled up and down, the foot white with
  // silver rays running in from both sides, a chrome badge with the Leaf script over DRAFT where the two meet, the
  // signature over the rays, the name small in black with AUTHENTIC SIGNATURE under it
  var RAYS = [];
  for (var r = 0; r < 26; r++) { var y = 72 + r * 2.6; RAYS.push('<path d="M0 ' + y + 'H' + (30 - (r % 3) * 3) + 'M100 ' + y + 'H' + (70 + (r % 3) * 3) + '" stroke="#8f969e" stroke-width="1"/>'); }
  def('leaf', 2012, { bg: '#f4f5f6', tex: ['gloss'], ph: P(6, 0, 88, 80, { f: G, bg: '#141414' }),
    L: [B(0, 0, 6, 80, { bg: 'repeating-linear-gradient(90deg,#e3e6ea 0 .7cqw,#8f969e .7cqw 1.1cqw)' }), B(94, 0, 6, 80, { bg: 'repeating-linear-gradient(90deg,#e3e6ea 0 .7cqw,#8f969e .7cqw 1.1cqw)' }),
      V(0, 0, 100, 140, sv(100, 140, '<path d="M0 72H100V140H0Z" fill="#fbfbfb"/>' + RAYS.join('') + '<path d="M6 0V72M94 0V72" stroke="#555" stroke-width=".6"/><path d="M0 72H100" stroke="#9aa0a8" stroke-width="1"/>'), { zi: 3 }),
      V(33, 65, 34, 15, sv(34, 15, '<defs><linearGradient id="lb12" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#8d939b"/><stop offset="1" stop-color="#dfe3e8"/></linearGradient></defs>' +
        '<rect x=".6" y=".6" width="32.8" height="13.8" rx="3" fill="url(#lb12)" stroke="#2a2c30" stroke-width=".9"/><rect x="4" y="3" width="26" height="9" rx="1.6" fill="#5c626a"/>' +
        tx(17, 7.4, 10, "font-family:'Wax Script',cursive;font-size:5px", '#e8ebee', 'Leaf', { a: 'middle' }) + tx(17, 11.4, 13, PAGF + ';font-weight:700;font-size:4.2px', '#fff', 'DRAFT', { a: 'middle' })), { zi: 4 }),
      sig(12, 92, 76, 20, 11), name(14, 123, 72, 5.4, '#1c1d20'), line(30, 128.8, 40, 3, '#2a2c30', 'AUTHENTIC SIGNATURE')],
    bk: BK, sure: 'a' });

  // 2013 (Colin Moran): silver chrome with a halftone of dots and broad white swoops, the foot a white panel curved up
  // at its sides, the DRAFT plate at its head, the signature, AUTHENTIC SIGNATURE on a curve, and the name in serif
  // capitals on a silver band at the foot; the Leaf script at the top left
  var DOTS = '<pattern id="ld13" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".9" fill="#a3a9b1"/></pattern>';
  var LF13 = { bg: '#dde1e5', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G, bg: '#d6dade' }),
    L: [V(0, 0, 100, 140, cut('13', '<defs>' + chrome('13', '#f3f5f7', '#b6bcc3') + DOTS + '</defs><rect width="100" height="140" fill="url(#lc13)"/>' +
        '<path d="M0 6Q30 40 12 96H0Z M100 6Q70 40 88 96H100Z" fill="url(#ld13)"/><path d="M0 0Q38 30 22 100H36Q46 40 14 0Z M100 0Q62 30 78 100H64Q54 40 86 0Z" fill="#fbfcfd" opacity=".85"/>', 50, 52, 36, 54), { zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, '<defs><linearGradient id="ls13" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f2"/><stop offset="1" stop-color="#a9afb6"/></linearGradient>' +
        '<path id="la13" d="M24 117Q50 125 76 117"/></defs><path d="M0 84Q50 104 100 84V140H0Z" fill="#fff"/><path d="M0 84Q50 104 100 84" stroke="#b6bcc3" stroke-width=".8" fill="none"/>' +
        '<path d="M0 132Q50 120 100 132V140H0Z" fill="url(#ls13)"/>' +
        '<text style="' + HVF + ';font-weight:700;font-size:3.1px;letter-spacing:.32em" fill="#2a2c30"><textPath href="#la13" startOffset="50%" text-anchor="middle">AUTHENTIC SIGNATURE</textPath></text>'), { zi: 3 }),
      V(37, 88, 26, 9.5, draft('#1c1d20'), { zi: 4 }), sig(10, 99, 80, 16, 10),
      T('NM', 16, 129, 68, 7, { f: "'Wax Pagella',Georgia,serif", w: 700, z: 4.2, c: '#1c1d20', al: 'c', up: 1, zi: 5 }), MK(3, 1.5, 20, 10)],
    bk: BK, sure: 'a' };
  def('leaf', 2013, LF13);
  def('leaf', 2014, Object.assign({}, LF13, { sure: 'c', note: "2013's design: no 2014 card could be found" }));

  // 2015 (Byron Buxton, a Prismatic): pale chrome to the edges, a thin line bowed across under the player with the
  // DRAFT plate on it, the signature, the name in spaced capitals with AUTHENTIC SIGNATURE under it; the Leaf script at
  // the top left
  def('leaf', 2015, { bg: '#d6e2ec', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G + ' brightness(1.04)', bg: '#d3dfe9' }),
    L: [V(0, 0, 100, 140, cut('15', '<defs>' + chrome('15', '#e6eef4', '#c0d0dd') + '</defs><rect width="100" height="140" fill="url(#lc15)"/>', 50, 52, 38, 56), { zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, '<path d="M0 98Q50 88 100 98V140H0Z" fill="#dae5ee"/><path d="M0 98Q50 88 100 98" stroke="#8aa0b2" stroke-width=".6" fill="none"/>'), { zi: 3 }),
      V(39, 88, 22, 8, draft('#9aa6b0'), { zi: 4 }), sig(12, 99, 76, 16, 10), name(12, 117, 76, 5.2, '#2a2f36', { ls: '.2em' }), line(30, 122.6, 40, 2.8, '#2a2f36', 'AUTHENTIC SIGNATURE'),
      MK(3, 2, 20, 10)],
    bk: BK, sure: 'a', note: 'checked against a Prismatic parallel: the base chrome is the same layout in silver' });

  // 2016 (Tim Tebow): the photograph with its own background in a chrome frame, the Leaf script on a notch at the top
  // middle, AUTHENTIC and SIGNATURE either side of the DRAFT plate under it, the signature, the name in black capitals
  def('leaf', 2016, { bg: 'linear-gradient(160deg,#eef3f7,#c4d0da 40%,#eef3f7 60%,#b9c6d1)', tex: ['gloss'], ph: P(4, 5, 92, 86, { f: G, br: '1.6cqw', b: '0 0 0 .5cqw #f4f7f9, 0 0 0 .8cqw #9aa6b0' }),
    L: [V(36, 0, 28, 8, sv(28, 8, '<path d="M0 0H28L24 7H4Z" fill="#e8eef3" stroke="#9aa6b0" stroke-width=".5"/>'), { zi: 3 }), MK(40, .4, 20, 6.4),
      V(0, 90, 100, 50, sv(100, 50, '<path d="M2 6Q50 -2 98 6M2 46Q50 38 98 46" stroke="#9aa6b0" stroke-width=".6" fill="none"/>' +
        tx(26, 8.4, 22, HVF + ';font-weight:700;font-size:2.8px;letter-spacing:.2em', '#2a2f36', 'AUTHENTIC', { a: 'middle' }) + tx(74, 8.4, 22, HVF + ';font-weight:700;font-size:2.8px;letter-spacing:.2em', '#2a2f36', 'SIGNATURE', { a: 'middle' })), { zi: 3 }),
      V(39.5, 93.4, 21, 7.6, draft(), { zi: 4 }), sig(10, 102, 80, 16, 10), name(12, 121, 76, 5.6, '#1c1d20', { ls: '.06em', z: 4.2 })],
    bk: BK, sure: 'a' });

  // 2017 (Rhys Hoskins): white chrome rippled in waves, the name on a white plate with dark red brackets under the
  // player, the signature, and AUTHENTIC, the DRAFT plate edged in dark red, SIGNATURE along the foot
  var WAVE = '<pattern id="lw17" width="8" height="4" patternUnits="userSpaceOnUse"><path d="M0 3Q2 .4 4 3T8 3" stroke="#b9bcc3" stroke-width=".8" fill="none"/></pattern>';
  def('leaf', 2017, { bg: '#eceef1', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G, bg: '#e7e9ec' }),
    L: [V(0, 0, 100, 140, cut('17', '<defs>' + WAVE + '</defs><rect width="100" height="140" fill="#f2f3f5"/><rect width="100" height="140" fill="url(#lw17)"/>', 50, 48, 38, 50), { zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, '<defs><pattern id="lw17b" width="8" height="4" patternUnits="userSpaceOnUse"><path d="M0 3Q2 .4 4 3T8 3" stroke="#b9bcc3" stroke-width=".8" fill="none"/></pattern></defs>' +
        '<path d="M0 92H100V140H0Z" fill="#f2f3f5"/><path d="M0 92H100V140H0Z" fill="url(#lw17b)"/>' +
        '<path d="M22 91H78L80 93V99L78 101H22L20 99V93Z" fill="#fff" stroke="#5e1a20" stroke-width=".9"/><path d="M20 93V89H25M80 93V89H75" stroke="#5e1a20" stroke-width=".9" fill="none"/>' +
        '<path d="M8 130H92" stroke="#5e1a20" stroke-width=".6"/>' +
        tx(24, 134.6, 20, HVF + ';font-weight:700;font-size:2.8px;letter-spacing:.2em', '#5e1a20', 'AUTHENTIC', { a: 'middle' }) + tx(76, 134.6, 20, HVF + ';font-weight:700;font-size:2.8px;letter-spacing:.2em', '#5e1a20', 'SIGNATURE', { a: 'middle' })), { zi: 3 }),
      name(22, 93, 56, 6.4, '#1c1d20'), sig(10, 103, 80, 18, 10), V(39, 129, 22, 8, draft('#5e1a20'), { zi: 4 }), MK(3, 2, 18, 9)],
    bk: BK, sure: 'a' });

  // 2018 (Vladimir Guerrero Jr., a Purple parallel): the player in a window with its top corners cut on the slant in a
  // chrome frame, a white panel rounded at its top for the signature, the METAL DRAFT badge at its head, the name in
  // spaced white capitals on a dark strip along the foot; the Leaf script at the top left
  var CUT18 = 'polygon(14% 0,86% 0,95% 8%,95% 100%,5% 100%,5% 8%)';
  def('leaf', 2018, { bg: 'linear-gradient(160deg,#dfe3e8,#9aa1aa 35%,#e8ebee 55%,#8d949d)', tex: ['gloss'], ph: P(0, 0, 100, 128, { f: G, cp: CUT18 }),
    L: [V(0, 0, 100, 140, sv(100, 140, '<path d="M14 0H86L95 11.2V128H5V11.2Z" fill="none" stroke="#1c1d20" stroke-width=".8"/>' +
        '<path d="M8 128V100Q8 92 16 92H84Q92 92 92 100V128Z" fill="#fbfbfc" stroke="#c9ced6" stroke-width=".6"/>' +
        '<path d="M6 128H94L90 136H10Z" fill="#26272b"/>'), { zi: 3 }),
      V(38, 84, 24, 15.6, metal(1), { zi: 4 }), sig(12, 101, 76, 20, 11), name(12, 128.4, 76, 7, '#f2f4f6', { z: 3.4, ls: '.22em' }), MK(5, 1.5, 18, 9)],
    bk: BK, sure: 'a', note: 'checked against the Purple parallel: the base frame is the same in silver' });

  // 2019 (Bobby Witt Jr.): a rippled prismatic chrome to the edges, black corners cut across the top, the METAL DRAFT
  // badge under the player, the signature over the chrome, the name in spaced white capitals on a black bar with
  // slanted ends at the foot; the Leaf script at the top right
  var WAVE19 = '<pattern id="lw19" width="5" height="3.4" patternUnits="userSpaceOnUse"><path d="M0 2.4Q1.25 .4 2.5 2.4T5 2.4" stroke="#8b929b" stroke-width=".7" fill="none"/></pattern>' +
    '<linearGradient id="lr19" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".3" stop-color="#ffe3f2"/><stop offset=".6" stop-color="#e7ffe6"/><stop offset="1" stop-color="#d8dcff"/></linearGradient>';
  def('leaf', 2019, { bg: '#d7dbe0', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G, bg: '#d2d6dc' }),
    L: [V(0, 0, 100, 140, cut('19', '<defs>' + WAVE19 + '</defs><rect width="100" height="140" fill="url(#lr19)"/><rect width="100" height="140" fill="url(#lw19)"/>', 50, 50, 38, 54), { zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, '<defs>' + WAVE19.replace(/lw19/g, 'lw19b').replace(/lr19/g, 'lr19b') + '</defs>' +
        '<path d="M0 94H100V140H0Z" fill="url(#lr19b)"/><path d="M0 94H100V140H0Z" fill="url(#lw19b)"/>' +
        '<path d="M0 0H24L0 16Z M100 0H76L100 16Z" fill="#141518"/><path d="M0 92 7 98V118L0 124Z M100 92 93 98V118L100 124Z" fill="#141518"/>' +
        '<path d="M8 126H92L88 134H12Z" fill="#141518"/>'), { zi: 3 }),
      V(38, 86, 24, 15.6, metal(1), { zi: 4 }), sig(12, 103, 76, 18, 11), name(12, 126.4, 76, 7, '#e8ebee', { f: "'Wax Grot',sans-serif", z: 3.2, ls: '.32em' }), MK(76, 1.5, 20, 10)],
    bk: BK, sure: 'a' });

  // 2020 and 2021 (Julio Rodriguez, Robert Pauson): a window narrowed at its waist like a vase, ruled across at its
  // sides, in a frame; a white panel for the signature at its foot with the METAL DRAFT badge (the Leaf script over it)
  // at its head, the name in spaced white capitals on a black pill; the Leaf script at the top left
  var VASE = 'M14 5H86Q92 5 92 11Q80 60 90 122Q90 130 82 130H18Q10 130 10 122Q20 60 8 11Q8 5 14 5Z';
  var VASECP = 'polygon(' + [[14, 5], [86, 5], [92, 11], [88, 30], [85, 50], [84, 70], [85, 90], [88, 110], [90, 122], [82, 130], [18, 130], [10, 122], [12, 110], [15, 90], [16, 70], [15, 50], [12, 30], [8, 11]]
    .map(function (p) { return p[0] + '% ' + (p[1] / 1.4).toFixed(2) + '%'; }).join(',') + ')';
  function vase(frame, rule, sure, note) {
    var rules = []; for (var y = 8; y < 130; y += 2.4) rules.push('<path d="M0 ' + y + 'H100" stroke="' + rule + '" stroke-width=".5"/>');
    return { bg: frame, tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G, cp: VASECP, bg: '#eef0f2' }),
      L: [V(0, 0, 100, 140, sv(100, 140, rules.join('')), { zi: 0 }),
        V(0, 0, 100, 140, sv(100, 140, '<path d="' + VASE + '" fill="none" stroke="#141518" stroke-width="1.2"/><path d="' + VASE + '" fill="none" stroke="#f4f6f8" stroke-width=".4" transform="translate(50 67.5) scale(.985) translate(-50 -67.5)"/>' +
          '<rect x="20" y="100" width="60" height="20" rx="2.4" fill="#fbfbfc" stroke="#c9ced6" stroke-width=".7"/><rect x="24" y="121.4" width="52" height="6" rx="3" fill="#141518"/>'), { zi: 3 }),
        V(38, 82, 24, 17.6, metal(1, 1), { zi: 4 }), sig(20, 101, 60, 18, 10), name(24, 121.4, 52, 6, '#f2f4f6', { z: 3, ls: '.2em' }), MK(4, 1, 16, 7)],
      bk: BK, sure: sure, note: note };
  }
  def('leaf', 2020, vase('linear-gradient(160deg,#e9ecef,#aeb5bd 40%,#eef0f2 60%,#9aa1aa)', '#7d848d', 'b', "checked against a Clear Blue parallel (a blue frame); the base's silver frame is not confirmed"));
  def('leaf', 2021, vase('#1b1c1f', '#6a6f76', 'a'));

  // 2022 (Druw Jones): a gold and silver mosaic chrome crossed by black chevrons, the player standing in it, the METAL
  // badge with the Leaf script over it, the signature in a white box ruled in black, the name on a tab under the box
  var MOS = '<pattern id="lm22" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#dcd4c2"/><rect width="2" height="2" fill="#f1ece0"/><rect x="2" y="2" width="2" height="2" fill="#c3b9a3"/></pattern>';
  var CHEV = '<path d="M0 34 34 0M0 56 56 0M66 0 100 34M44 0 100 56M0 70 22 92 0 114M100 70 78 92 100 114M0 92 12 104" stroke="#141518" stroke-width="1.6" fill="none"/>' +
    '<path d="M0 38 38 0M62 0 100 38" stroke="#f6f2e8" stroke-width=".7" fill="none"/>';
  def('leaf', 2022, { bg: '#d8d0bd', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G, bg: '#d8d0bd' }),
    L: [V(0, 0, 100, 140, cut('22', '<defs>' + MOS + '</defs><rect width="100" height="140" fill="url(#lm22)"/>' + CHEV, 50, 50, 36, 52), { zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, '<defs>' + MOS.replace('lm22', 'lm22b') + '</defs><rect y="100" width="100" height="40" fill="url(#lm22b)"/>' +
        '<path d="M0 104 14 118 0 132M100 104 86 118 100 132" stroke="#141518" stroke-width="1.6" fill="none"/>' +
        '<rect x="9" y="104" width="82" height="22" fill="#fbfbfc" stroke="#141518" stroke-width="1"/><path d="M28 126H72L69 132H31Z" fill="#fbfbfc" stroke="#141518" stroke-width=".9"/>'), { zi: 3 }),
      V(38, 88, 24, 17.6, metal(0, 1), { zi: 4 }), sig(10, 105, 80, 20, 12), name(30, 126.2, 40, 5.4, '#1c1d20', { z: 2.9, ls: '.14em' })],
    bk: BK, sure: 'a' });

  // 2023 (Shohei Ohtani): chrome with dark blue angular frames pointing in from both sides and across the top, a dark
  // band at the foot, the METAL badge with the Leaf script over it, the name in spaced black capitals on a white band
  // (no signature on the base cards); 2024 on drawn the same until a card can be checked
  var LF23 = { bg: '#d3d6db', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: G, bg: '#cfd3d8' }),
    L: [V(0, 0, 100, 140, cut('23', '<defs>' + chrome('23', '#f2f4f6', '#9ea4ac') + '</defs><rect width="100" height="140" fill="url(#lc23)"/>' +
        '<path d="M50 0 62 10H38Z" fill="#fff" opacity=".6"/><path d="M0 10H30L22 18H0ZM100 10H70L78 18H100Z" fill="#1a1f36"/>' +
        '<path d="M0 28 14 40V96L0 108Z M100 28 86 40V96L100 108Z" fill="#1a1f36"/><path d="M16 42V94M84 42V94" stroke="#1a1f36" stroke-width="1"/>', 50, 56, 34, 56), { zi: 2 }),
      V(0, 0, 100, 140, sv(100, 140, '<path d="M0 0H100V6H0Z" fill="#1a1f36"/><path d="M0 116H100V140H0Z" fill="#e6e9ec"/><path d="M0 128 20 122H80L100 128V140H0Z" fill="#1a1f36"/>' +
        '<rect x="12" y="117" width="76" height="8" fill="#fbfbfc"/><path d="M0 116H100" stroke="#1a1f36" stroke-width=".8"/>'), { zi: 3 }),
      V(38, 100, 24, 17.6, metal(0, 1), { zi: 4 }), name(14, 117.6, 72, 7, '#1c1d20', { z: 3.8, ls: '.2em' })],
    bk: BK, sure: 'a', note: 'checked against a Gold Super Prismatic parallel: the base is the same frame on silver' };
  def('leaf', 2023, LF23);
  def('leaf', range(2024, 2026), Object.assign({}, LF23, { sure: 'c', note: "2023's design: no card of the year could be found" }));
})(typeof window !== 'undefined' ? window : globalThis);
