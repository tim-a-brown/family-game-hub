'use strict';
// Diamond Stars (National Chicle, 1934, 1935, 1936; The Upper Deck Company's permission, 2026-11-29: "the original
// 1934-36 Diamond Stars cards ... including the complete original card artwork"). designs.js has the format;
// WaxDesigns.kit has the parts. The real card and how sure each year is are in games/waxpack/designs-notes.txt.
//
// The front never changed in three years (only the backs did: green ink in 1934 and 1935, blue in 1936): a painted
// player to a thin cream edge, set against an Art Deco background of flat color blocks (a ballpark's stands, bars,
// flags, a field) that differs from card to card, and the player's name small in plain capitals, first name over last,
// lettered in a corner of the painting. No maker's mark and no team on the front.
//
// The real card is nearly square (2-3/8 by 2-7/8 inches, 1 to 1.21); ours is 1 to 1.4. The painting fills the card
// to the same thin cream edge rather than standing small in a mat: the deco blocks are flat shapes that take the
// taller card without looking stretched, and the player stays as large as on the real card. The photograph is graded
// toward the painted look, and the blocks close in round the player (a mask with the player's place left open), as the
// painter set the figure over the blocks.
(function (root) {
  var W = root.WaxDesigns, K = W && W.kit; if (!K) return;
  var def = K.def, P = K.P, T = K.T, V = K.V, bk = K.bk;
  var CREAM = '#efe4c4', NAVY = '#22305e';
  // a painted, lithographed look for a photograph: an SVG filter (put in the page once) that wobbles the edges a
  // little, as a brush would, softens the detail and prints the color in a few flat steps, as the stone did
  function filters() {
    if (typeof document === 'undefined' || document.getElementById('wxds-flt')) return;
    var lv = function (n) { var a = []; for (var i = 0; i < n; i++) a.push((i / (n - 1)).toFixed(3)); return a.join(' '); };
    var ct = function (n) { return '<feComponentTransfer><feFuncR type="discrete" tableValues="' + lv(n) + '"/><feFuncG type="discrete" tableValues="' + lv(n) + '"/><feFuncB type="discrete" tableValues="' + lv(n) + '"/></feComponentTransfer>'; };
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.id = 'wxds-flt'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', '0'); s.setAttribute('height', '0');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    // the photographs of the 1930s are black and white: the stone printed the painter's few inks over them, so the
    // tones are mapped to the card's inks (a dark blue line, warm flesh, the cream of a home uniform), in flat steps
    var gm = '<feColorMatrix in="b" type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>' +
      '<feComponentTransfer><feFuncR type="discrete" tableValues="0 .1 .2 .3 .4 .5 .6 .7 .8 .9 1"/><feFuncG type="discrete" tableValues="0 .1 .2 .3 .4 .5 .6 .7 .8 .9 1"/><feFuncB type="discrete" tableValues="0 .1 .2 .3 .4 .5 .6 .7 .8 .9 1"/></feComponentTransfer>' +
      '<feComponentTransfer result="m"><feFuncR type="table" tableValues=".16 .36 .66 .86 .95 .98"/><feFuncG type="table" tableValues=".19 .27 .47 .7 .88 .95"/>' +
      '<feFuncB type="table" tableValues=".36 .38 .42 .6 .8 .88"/></feComponentTransfer>';
    // the photograph's own colors are kept in part, so a red cap or a blue sleeve stays red or blue
    var keep = '<feColorMatrix in="b" type="saturate" values="1.5" result="c"/><feComposite in="m" in2="c" operator="arithmetic" k2=".62" k3=".42" k4="-.02"/>';
    s.innerHTML = '<defs><filter id="wxds-tint" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="7" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feGaussianBlur in="d" stdDeviation=".8" result="b"/>' + gm + keep + '<feGaussianBlur stdDeviation=".35"/></filter></defs>';
    document.documentElement.appendChild(s);
  }
  filters();
  // the painted look: lithographed inks, warm and full, a little flat
  var PAINT = 'url(#wxds-tint) saturate(1.1) contrast(1.04)';
  // the blocks round the player, drawn in the painting's own space (95 by 135) with the player's place left open
  function deco(body) {
    return '<svg viewBox="0 0 95 135" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<radialGradient id="dsg"><stop offset=".72" stop-color="#000"/><stop offset=".97" stop-color="#fff"/></radialGradient>' +
      '<mask id="dsm" maskUnits="userSpaceOnUse" x="0" y="0" width="95" height="135"><rect width="95" height="135" fill="#fff"/>' +
      '<ellipse cx="47.5" cy="82" rx="38" ry="74" fill="url(#dsg)"/></mask></defs><g mask="url(#dsm)">' + body + '</g></svg>';
  }
  var SKY = '#86b7cf', YEL = '#f0c93c', RED = '#d6402b', BLU = '#2a4d8f', GRN = '#4f9a4a', PUR = '#2c2b6c', ORG = '#ec8a36';
  // the five kinds of background seen on the real cards, each with where its name stands (x, y of the first name)
  var BGS = [
    // Bill Dickey: a sky with yellow, red and blue bars standing at the right; the name at the lower right
    { svg: '<rect width="95" height="135" fill="' + SKY + '"/><rect x="72" width="7" height="135" fill="' + YEL + '"/><rect x="79" width="8" height="135" fill="' + RED + '"/>' +
        '<rect x="87" width="2.4" height="135" fill="' + BLU + '"/><rect x="89.4" width="5.6" height="135" fill="' + YEL + '"/>', n: [6, 10, 'l'] },
    // Ernie Lombardi: a sky crossed by red bars, yellow and black stripes behind the body, red at the foot; the name at
    // the upper left
    { svg: '<rect width="95" height="135" fill="' + SKY + '"/><rect y="33" width="95" height="6" fill="' + RED + '"/><rect x="68" width="6" height="39" fill="' + RED + '"/>' +
        '<rect y="39" width="95" height="78" fill="' + YEL + '"/><rect y="52" width="95" height="5" fill="#1c1c1c"/><rect y="68" width="95" height="5" fill="#1c1c1c"/>' +
        '<rect y="84" width="95" height="5" fill="#1c1c1c"/><rect y="117" width="95" height="18" fill="' + RED + '"/>', n: [6, 12, 'l'] },
    // Hank Greenberg: a yellow panel with cut corners on deep blue, pennants flying, a red ground with an orange edge;
    // the name in the painting's ink at the foot, centered
    { svg: '<rect width="95" height="135" fill="' + PUR + '"/><path d="M20 4H75L87 16V96H8V16Z" fill="' + YEL + '"/>' +
        '<path d="M13 22V40M13 22l9 3-9 3M24 18V36M24 18l8 3-8 3M80 22V40M80 22l8 3-8 3" stroke="#2f7a3a" stroke-width="1.1" fill="#3b8f44"/>' +
        '<rect y="96" width="95" height="5" fill="' + ORG + '"/><rect y="101" width="95" height="34" fill="' + RED + '"/>', n: [29.5, 115, 'c'] },
    // Lefty Grove: yellow over red stands at the right, a green field with the base path, a small fielder far off; the
    // name at the upper left
    { svg: '<rect width="95" height="135" fill="' + YEL + '"/><path d="M66 44 95 36V66H66Z" fill="' + RED + '"/><path d="M66 44 95 36" stroke="#fff" stroke-width="1.2"/>' +
        '<rect x="66" y="52" width="29" height="1" fill="#fff" opacity=".7"/><rect y="78" width="95" height="5" fill="#d9b07a"/><rect y="83" width="95" height="52" fill="' + GRN + '"/>' +
        '<g fill="#1d1d1d"><circle cx="9" cy="88" r="1.4"/><path d="M7.6 89.6h2.8l.8 6-1.2 5h-1l.3-5-1 5h-1.1l.6-5z"/></g>', n: [7, 10, 'l', '#2a2a2a'] },
    // Pie Traynor: the sky cut by a dark blue band, a red band and yellow at the foot, all on a slant; the name on one
    // line along the foot at the right
    { svg: '<rect width="95" height="135" fill="' + SKY + '"/><path d="M0 14 95 42V56L0 36Z" fill="' + PUR + '"/><path d="M0 36 95 56V86L0 70Z" fill="' + RED + '"/>' +
        '<path d="M0 70 95 86V135H0Z" fill="' + YEL + '"/>', n: [30, 124, 'r', null, 1] }
  ];
  // the name: first name over last, plain capitals in the painting's ink, in the corner the background leaves free
  function names(n) {
    var x = n[0] + 2.5, y = n[1] + 2.5, al = n[2], c = n[3] || NAVY, w = 36;
    // a name on one line along the foot (Pie Traynor's card)
    if (n[4]) return [T('NM', x, y + 3, 97.5 - 4 - x, 7, { f: "'Wax Deco','Wax Grot',sans-serif", z: 5, c: c, up: 1, al: al, zi: 4 })];
    if (al === 'r') x = 97.5 - 4 - w;
    return [T('FN', x, y, w, 6.4, { f: "'Wax Deco','Wax Grot',sans-serif", z: 5, c: c, up: 1, al: al, zi: 4 }),
      T('LN', x, y + 6.2, w, 6.4, { f: "'Wax Deco','Wax Grot',sans-serif", z: 5, c: c, up: 1, al: al, zi: 4 })];
  }
  function front(b, ink, sure, note) {
    return { bg: CREAM, tex: ['grain', 'fade'], ph: P(2.5, 2.5, 95, 135, { f: PAINT }),
      L: [V(2.5, 2.5, 95, 135, deco(b.svg), { zi: 2 })].concat(names(b.n)),
      // the back: cream stock, DIAMOND STARS, No. and a playing tip by Austen Lake in one ink, the player's line under it
      bk: bk('early', { st: '#ece3c6', ink: ink, hd: '#ece3c6', hi: ink, bx: '#ece3c6', pn: 'fact' }), sure: sure, note: note };
  }
  var GREEN = '#2e6b3c', BLUE = '#28468c';
  // The design kit picks a front by the player (a hash of his id, modulo the list's length). Fourteen fronts in a list
  // give each of the five players whose real cards the backgrounds were drawn from his own card's background (Dickey 3,
  // Lombardi 8, Greenberg 13, Grove 7, Traynor 10); every other player is dealt the five in turn.
  var OWN = { 3: 0, 8: 1, 13: 2, 7: 3, 10: 4 }, DEAL = [];
  for (var i = 0, k = 0; i < 14; i++) DEAL.push(OWN[i] != null ? BGS[OWN[i]] : BGS[k++ % 5]);
  def('diamondstars', 1934, DEAL.map(function (b) { return front(b, GREEN, 'a', 'one front for all three years; the back in green ink'); }));
  def('diamondstars', 1935, DEAL.map(function (b) { return front(b, GREEN, 'a', 'one front for all three years; the back in green ink'); }));
  def('diamondstars', 1936, DEAL.map(function (b) { return front(b, BLUE, 'a', 'one front for all three years; the back in blue ink'); }));
})(typeof window !== 'undefined' ? window : globalThis);
