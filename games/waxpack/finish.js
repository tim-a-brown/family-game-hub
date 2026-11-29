'use strict';
// Wax Pack's printed finishes (WaxFinish): what a real card had besides its inks, drawn as layers of their own over the
// card cardface.js has built. A gloss coat's soft sweep of light, foil stamping with a highlight that runs across the
// letters, Upper Deck's hologram, Topps Chrome and its refractors, Sportflics' lenticular Magic Motion, Pinnacle's
// etched Dufex foil, embossing, and the cardboard itself (the gray and brown board of the 1950s to 1980s backs, the
// white stock of later cards, the cream board and the lacquered sheen of tobacco cards).
//
// API
//   WaxFinish.apply(cardEl, def, c, side, o)   called by cardface.js once a face ('front') or a back ('back') is built.
//       The finishes come from def.fin (a design may carry its own), else the table here by 'maker:year' (fronts) and
//       'maker:year:back' (backs), else the cardboard of the card's era on a back; a card's own c.fin (a list) or c.par
//       (a parallel's name in PAR: 'refractor', 'chrome', 'gold', 'tiffany', 'dufex', 'holo') is laid on top.
//   WaxFinish.light(x, y)   puts the light at x, y (0 to 1 across and down the card) on every card at once, still (for
//       proofs and screenshots); WaxFinish.light(null) lets the pointer and the tilt have it again;
//       WaxFinish.lightOn(card, x, y) one card's.
//   WaxFinish.ask()   asks for the tilt (an iPhone asks only from a tap; a yes is remembered in waxpack_tilt_dev, the
//       same key as photo.js's, so one yes covers both).
//   WaxFinish.T, WaxFinish.PAR, WaxFinish.STOCK   the tables; WaxFinish.forKey('topps:1998') the finishes of a set.
//
// A finish is {k, ...}:
//   {k: 'gloss', s}                       a clear coat (UV, Stadium Club's and Ultra's gloss): a soft sweep of light;
//                                         s the strength, 1 a full UV coat
//   {k: 'foil', on, c, s}                 foil stamping: on 'metal' (every part the design drew in metal: a gold, silver
//                                         or copper gradient, or one of the foil golds), 'logo' (the maker's mark), 'name'
//                                         (the player's name in a text layer), 'frame' (the card outside its picture),
//                                         a list of colors (the parts drawn in them), or [x, y, w, h] in card units
//                                         (100 by 140); c 'gold' | 'silver' | 'copper' | 'red' | 'blue' | 'green'
//   {k: 'emboss', on}                     raised letters or a raised frame, lit on the side toward the light
//   {k: 'chrome', s}                      Topps Chrome's metal stock over the whole card: bright streaks that move
//   {k: 'refractor', s}                   chrome with the rainbow a refractor throws as it turns
//   {k: 'holo', at: [x, y, w, h], sh: 'diamond' | 'rect' | 'oval' | 'shield', em: 'ud' | 'diamond' | 'logo' | 'star'}
//                                         a hologram patch: silver foil with an emblem and a rainbow that slides across it;
//                                         clear: 1 lays only the rainbow over the card (a hologram parallel)
//   {k: 'dufex', s}                       Pinnacle's Dufex: etched foil over the whole card, a pattern that flares in color
//   {k: 'lenti', frames, dir}             Sportflics' Magic Motion: the picture changes with the angle (frames 2 or 3:
//                                         the man's head, his photo, his second photo), dir 'y' (tilt forward and back)
//   {k: 'diecut', cp}                     a die-cut edge (a CSS clip-path on the card)
//   {k: 'stock', t}                       the cardboard: 'gray', 'brown', 'cream', 'white', 'tobacco', 'albumen', 'thick'
//
// Only a card being looked at closely moves: one under the pointer, or with the tilt on, the cards on the screen 170px
// wide or more (two at most). Every other card keeps its finish still, with the light where it rests. A moving layer
// moves by transform or opacity alone, and the few that need more (a foil highlight on letters) are small.
(function (root) {
  var BIG = 170, MAXLIVE = 2, REST = [0.32, 0.26], PSTEP = 0.06;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function calm() { try { return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function range(a, b) { var o = []; for (var y = a; y <= b; y++) o.push(y); return o; }

  // ── The table: what each set's base card had ────────────────────────────────────────────────────────────────
  // sure: a  seen on the real cards (photos of the set, or the design notes' checked references)
  //       b  the set's known finish, its exact place on the card drawn where our design puts that part
  //       c  a fair guess from the era and the brand (a later year of a set taken as its first)
  var T = {};
  function set(mk, years, fins, sure, note, back) {
    [].concat(years).forEach(function (y) { var k = mk + ':' + y + (back ? ':back' : ''); T[k] = { fin: (T[k] && T[k].fin || []).concat(fins), sure: sure, note: note }; });
  }
  function bset(mk, years, fins, sure, note) { set(mk, years, fins, sure, note, true); }
  var G = function (s) { return { k: 'gloss', s: s == null ? 1 : s }; };
  var F = function (on, c, s) { return { k: 'foil', on: on, c: c || 'gold', s: s == null ? 1 : s }; };
  var ST = function (t) { return { k: 'stock', t: t }; };
  // the hologram on an Upper Deck back: the diamond of 1989 to 1992, then a smaller seal
  var UDH = { k: 'holo', at: [64, 108, 28, 28], sh: 'diamond', em: 'ud' }, UDS = { k: 'holo', at: [70, 118, 20, 14], sh: 'rect', em: 'ud' };

  // Topps: matte board through 1991 (the front printed on the board's white side, uncoated), white stock from 1992;
  // the foil logo of 1995-1999, 2005, 2007-2025 and the foil names of 1996-2001, 2007 and 2010 as the design notes
  // record them (designs-notes.txt, checked against Cardboard Connection's year-by-year pictures)
  set('topps', range(1951, 1991), [], 'a', 'printed on uncoated board: no coat, no foil');
  set('topps', [1992, 1993], [G(0.35)], 'c', 'white stock (a: the first flagship on white) with a light coat (c)');
  set('topps', 1994, [G(0.45)], 'c', 'a light coat');
  set('topps', 1995, [G(0.5), F('logo', 'silver')], 'a', 'the logo in dark foil');
  set('topps', range(1996, 1999), [G(0.5), F('metal', 'gold'), F('logo', 'gold')], 'a', 'foil name and foil logo');
  set('topps', 2000, [G(0.6), F('metal', 'gold')], 'a', 'the name in gold foil');
  set('topps', 2001, [G(0.6), F('metal', 'gold'), F('logo', 'gold')], 'a', 'the gold foil name and the 50 Years plaque');
  set('topps', [2002, 2003, 2004, 2006], [G(0.6)], 'c', 'glossy; foil not drawn in our design');
  set('topps', 2005, [G(0.6), F('logo', 'gold')], 'a', 'the logo in gold foil');
  set('topps', 2007, [G(0.6), F('metal', 'silver'), F('logo', 'silver')], 'a', 'the last name and the logo in silver foil');
  set('topps', range(2008, 2011), [G(0.7), F('logo', 'silver')], 'a', 'the logo in dark foil');
  set('topps', 2010, [F('metal', 'silver')], 'a', 'the name in foil block capitals');
  set('topps', range(2012, 2018), [G(0.8), F('logo', 'silver')], 'a', 'dark foil logo with a silver edge');
  set('topps', range(2019, 2025), [G(0.8), F('logo', 'silver')], 'a', 'the logo in silver foil');
  bset('topps', [1951], [ST('cream')], 'b', 'thin cream board');
  bset('topps', range(1952, 1991), [ST('gray')], 'a', 'the gray cardboard backs');
  bset('topps', range(1992, 2025), [ST('white')], 'a', 'white stock');
  // O-Pee-Chee printed Topps' design on Canadian board, the backs a lighter, browner gray than Topps' through the 1970s
  set('opc', range(1965, 1991), [], 'b', 'as Topps: uncoated');
  set('opc', range(1992, 1994), [G(0.35)], 'c', 'white stock');
  bset('opc', range(1965, 1979), [ST('brown')], 'b', 'Canadian board, browner than Topps');
  bset('opc', range(1980, 1991), [ST('gray')], 'b', '');
  bset('opc', range(1992, 1994), [ST('white')], 'c', '');
  // Bowman: the 1948-1955 board, then the revived set on white stock, glossy from 1992
  set('bowman', range(1948, 1955), [ST('cream')], 'b', 'cream board, uncoated');
  bset('bowman', range(1948, 1955), [ST('gray')], 'b', 'gray board');
  set('bowman', range(1989, 1991), [], 'b', 'uncoated white stock');
  set('bowman', 1992, [G(0.9)], 'a', 'the premium glossy stock of 1992 Bowman');
  set('bowman', [1993, 1995, 1996].concat(range(1997, 2025)), [G(0.8), F('metal', 'gold')], 'b', 'glossy, the gold foil where the design drew metal');
  bset('bowman', range(1989, 2025), [ST('white')], 'a', '');
  // Upper Deck: the white, UV-coated stock that started the premium card (1989); the hologram on every back; the copper
  // foil names and marks of 1994 on
  set('upperdeck', range(1989, 1993), [G(1)], 'a', 'UV-coated white stock');
  set('upperdeck', 1993, [F(['#e2b84a', '#e8c86a', '#d9b45a', '#c9a24a'], 'gold')], 'b', 'the gold script name');
  set('upperdeck', range(1994, 2010), [G(1), F(['#d39a68', '#d79a62', '#c98a56', '#b8794a', '#e0a878', '#c58a5c'], 'copper'), F('logo', 'copper')], 'b', 'copper foil name and mark');
  // the hologram's picture changed by year (collectors' descriptions): 1989 and 1992 the diamond, 1990 the words Upper
  // Deck in front of a baseball, 1991 a 91 in its own lettering, 1993 the words with the diamond logo
  bset('upperdeck', 1989, [ST('white'), UDH], 'b', 'the diamond hologram at the foot of the back (its exact place on our back is ours)');
  bset('upperdeck', 1990, [ST('white'), { k: 'holo', at: [66, 112, 24, 20], sh: 'rect', em: 'ball' }], 'b', 'the hologram: Upper Deck over a baseball (shape and place ours)');
  bset('upperdeck', 1991, [ST('white'), { k: 'holo', at: [66, 112, 24, 20], sh: 'rect', em: 'y91' }], 'b', 'the hologram: a 91 in its own lettering (shape and place ours)');
  bset('upperdeck', 1992, [ST('white'), UDH], 'b', 'the diamond-style hologram (place ours)');
  bset('upperdeck', 1993, [ST('white'), UDS], 'b', 'the words Upper Deck with the diamond logo (shape and place ours)');
  bset('upperdeck', range(1994, 2010), [ST('white'), UDS], 'c', 'a smaller hologram seal');
  // Fleer: gray board in the early 1980s, white later; a coat from 1993
  set('fleer', [1963].concat(range(1981, 1992)), [], 'b', 'uncoated');
  set('fleer', range(1993, 1994), [G(0.7)], 'c', 'a gloss coat (1993 Fleer is said to be its first flagship with UV, on the inserts at least)');
  set('fleer', range(1995, 2007), [G(0.8), F('metal', 'gold')], 'b', 'glossy with gold foil');
  bset('fleer', [1963].concat(range(1981, 1985)), [ST('gray')], 'c', 'gray board');
  bset('fleer', range(1986, 2007), [ST('white')], 'c', '');
  // Ultra: Fleer's UV-coated brand from its first year, the gold foil it carried in the 1990s
  set('ultra', 1991, [G(1.2)], 'b', 'a full gloss (Stadium Club started UV coats in 1991)');
  set('ultra', 1992, [G(1.2)], 'a', 'UV coating on every card');
  set('ultra', range(1993, 2007), [G(1.2), F('metal', 'gold')], 'b', 'full UV coat and gold foil');
  bset('ultra', range(1991, 2007), [ST('white')], 'a', '');
  // Flair: heavy 24-point stock, a deep coat and gold foil
  set('flair', range(1993, 1998), [G(1.4), ST('thick'), F('metal', 'gold')], 'a', '24-point stock, UV coated both sides, gold foil');
  bset('flair', range(1993, 1998), [ST('white'), G(0.8)], 'a', 'UV coated on the back too');
  // SP: Upper Deck's foil card, the face 1993 silver foil, raised (embossed) foil marks in the mid-1990s; the hologram
  set('sp', 1993, [G(1), F('metal', 'silver')], 'a', 'the face in silver foil (the design draws the foil; the highlight runs over it)');
  set('sp', 1994, [G(1), F('metal', 'gold')], 'b', 'foil face');
  set('sp', range(1995, 1998), [G(1), F('metal', 'gold'), { k: 'emboss', on: 'metal' }], 'c', 'foil and embossed marks');
  set('sp', range(1999, 2010), [G(1), F('metal', 'gold')], 'c', 'foil');
  bset('sp', range(1993, 2010), [ST('white'), UDS], 'b', 'the Upper Deck hologram');
  set('cc', range(1994, 1998), [G(0.6)], 'c', 'a light coat');
  bset('cc', range(1994, 1998), [ST('white'), UDS], 'c', 'the Upper Deck hologram');
  set('skybox', range(1997, 2001), [G(1), F('metal', 'gold')], 'c', 'glossy with foil');
  bset('skybox', range(1997, 2001), [ST('white')], 'c', '');
  set('goudey', range(1933, 1941), [ST('cream')], 'b', 'thick cream board');
  bset('goudey', range(1933, 1941), [ST('cream')], 'b', '');
  set('diamondstars', range(1934, 1936), [ST('cream')], 'b', 'thin board, art deco inks');
  bset('diamondstars', range(1934, 1936), [ST('gray')], 'b', '');
  set('playball', range(1939, 1941), [ST('cream')], 'b', '');
  bset('playball', range(1939, 1941), [ST('gray')], 'b', '');
  // Panini's brands
  set('dk', range(1982, 1991), [], 'b', 'the painted Diamond Kings, uncoated');
  set('dk', range(1992, 1998), [G(0.8), F('metal', 'gold')], 'b', 'gold foil frames from 1992');
  bset('dk', range(1982, 1998), [ST('white')], 'c', '');
  set('donruss', range(1981, 1991), [], 'b', 'uncoated');
  set('donruss', 1992, [G(0.9), F('metal', 'silver')], 'b', 'UV coat, the chrome name');
  set('donruss', 1993, [G(0.9), F('metal', 'silver')], 'b', 'UV coat and foil');
  set('donruss', range(1994, 1998), [G(1), F('metal', 'gold')], 'a', 'gold foil name and mark');
  set('donruss', range(2001, 2005), [G(0.9), F('metal', 'gold')], 'c', '');
  set('donruss', range(2014, 2025), [G(0.6)], 'c', '');
  bset('donruss', range(1981, 1991), [ST('white')], 'c', 'thin white board');
  bset('donruss', range(1992, 2025), [ST('white')], 'a', '');
  set('score', range(1988, 1991), [], 'b', 'uncoated white stock');
  set('score', range(1992, 1994), [G(0.6)], 'c', '');
  set('score', range(1995, 1998), [G(0.9)], 'b', '');
  bset('score', range(1988, 1998), [ST('white')], 'a', '');
  set('pinnacle', range(1992, 1993), [G(1)], 'b', 'UV coated');
  set('pinnacle', range(1994, 1998), [G(1), F('metal', 'gold')], 'b', 'UV coated, gold foil');
  bset('pinnacle', range(1992, 1998), [ST('white')], 'a', '');
  set('select', [1993, 1994, 1995, 1996, 1998], [G(1), F('metal', 'gold')], 'b', '');
  bset('select', [1993, 1994, 1995, 1996, 1998], [ST('white')], 'a', '');
  set('studio', range(1991, 1992), [], 'b', 'uncoated');
  set('studio', 1993, [F('metal', 'gold')], 'b', 'gold foil');
  set('studio', range(1994, 1995), [G(0.9), F('metal', 'gold')], 'b', '');
  set('studio', range(1996, 1998), [G(0.5)], 'c', '');
  bset('studio', range(1991, 1998), [ST('white')], 'b', '');
  set('leaf', 1948, [ST('cream')], 'b', '');
  bset('leaf', 1948, [ST('gray')], 'b', '');
  set('leaf', 1960, [], 'b', '');
  bset('leaf', 1960, [ST('gray')], 'b', '');
  set('leaf', range(1990, 1992), [G(1)], 'a', "Leaf's premium coated stock");
  set('leaf', range(1993, 1998), [G(1), F('metal', 'gold')], 'b', 'gold foil');
  bset('leaf', range(1990, 1998), [ST('white')], 'a', '');
  set('leaf', [2011, 2012, 2013, 2014, 2016, 2017, 2018, 2020, 2021, 2022, 2023, 2024, 2025, 2026], [{ k: 'chrome', s: 1 }], 'a', 'Leaf Metal Draft: chrome stock');
  set('leaf', [2015, 2019], [{ k: 'refractor', s: 0.8 }], 'a', 'a prismatic chrome');
  bset('leaf', range(2011, 2026), [ST('white')], 'a', '');
  set('sportflics', range(1986, 1989), [{ k: 'lenti', frames: 3, dir: 'x' }], 'a', 'Magic Motion: three pictures under a ribbed plastic lens (the design draws the ribs upright, so the pictures change side to side)');
  set('sportflics', 1990, [{ k: 'lenti', frames: 2, dir: 'x' }], 'c', 'Magic Motion');
  bset('sportflics', range(1986, 1990), [ST('white')], 'b', '');
  set('pacific', range(1993, 1998), [G(1), F('metal', 'gold')], 'b', 'glossy with heavy gold foil');
  bset('pacific', range(1993, 1998), [ST('white')], 'b', '');
  // before 1923: albumen photographs on board (Old Judge), lithographed tobacco cards with their lacquered sheen
  set('oldjudge', range(1887, 1890), [ST('albumen')], 'a', 'a sepia albumen photograph pasted on board');
  bset('oldjudge', range(1887, 1890), [ST('brown')], 'b', '');
  set('t206', range(1909, 1911), [ST('tobacco')], 'a', 'lithographed, a satin sheen');
  bset('t206', range(1909, 1911), [ST('tobacco')], 'a', '');
  set('t205', 1911, [ST('tobacco'), F('frame', 'gold', 0.5)], 'b', 'the gold ink border');
  bset('t205', 1911, [ST('tobacco')], 'a', '');
  set('t207', 1912, [ST('tobacco')], 'b', '');
  bset('t207', 1912, [ST('tobacco')], 'b', '');
  set('crackerjack', [1914, 1915], [ST('cream')], 'b', 'thin stock');
  bset('crackerjack', [1914, 1915], [ST('cream')], 'b', '');
  set('m101', [1916, 1917], [ST('cream')], 'b', '');
  bset('m101', [1916, 1917], [ST('cream')], 'b', '');
  set('amcaramel', range(1909, 1922), [ST('cream')], 'b', '');
  bset('amcaramel', range(1909, 1922), [ST('cream')], 'b', '');

  // The parallels (a card's c.par): not dealt by the packs yet, here so a later decision has them ready
  var PAR = {
    refractor: [{ k: 'refractor', s: 1 }],
    chrome: [{ k: 'chrome', s: 1 }],
    gold: [F('name', 'gold'), F('logo', 'gold'), F('metal', 'gold')],   // the 1992-1995 Topps Gold: the name in gold foil
    tiffany: [G(1.6), ST('white')],                                       // Topps Tiffany: the base card on white, high-gloss stock
    dufex: [{ k: 'dufex', s: 1 }],
    holo: [{ k: 'holo', at: [0, 0, 100, 140], sh: 'rect', em: 'star', clear: 1 }]   // a hologram over the whole face: only the rainbow and the glint, the card under it
  };
  // the cardboard of a back with no entry: by era
  function stockFor(y) { return !y ? 'white' : y < 1923 ? 'tobacco' : y < 1950 ? 'cream' : y < 1992 ? 'gray' : 'white'; }
  var STOCK = { gray: 1, brown: 1, cream: 1, white: 1, tobacco: 1, albumen: 1, thick: 1 };

  function forKey(k) { var e = T[k]; return e ? e.fin : []; }

  // ── Colors ───────────────────────────────────────────────────────────────────────────────────────────────────
  function rgb(s) {
    if (!s) return null; s = String(s).trim();
    var m = /^#([0-9a-f]{3,8})$/i.exec(s);
    if (m) { var x = m[1]; if (x.length === 3) x = x.replace(/./g, '$&$&'); return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]; }
    m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(s); return m ? [+m[1], +m[2], +m[3]] : null;
  }
  function hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4); if (h < 0) h += 360; }
    return [h, s, l];
  }
  // the golds and coppers foil is drawn in (not a printed yellow: those are brighter and more saturated)
  function foilFlat(s) { var c = rgb(s); if (!c) return false; var q = hsl(c); return q[0] >= 18 && q[0] <= 50 && q[1] >= 0.3 && q[1] <= 0.72 && q[2] >= 0.38 && q[2] <= 0.82; }
  // a metal gradient: at least three stops, light and dark both, gray or gold in hue
  function metalGrad(g) {
    var st = g.querySelectorAll('stop'); if (st.length < 2) return false;
    var L = [], warm = 0, gray = 0;
    for (var i = 0; i < st.length; i++) {
      var c = rgb(st[i].getAttribute('stop-color') || (st[i].style && st[i].style.stopColor)); if (!c) continue;
      var q = hsl(c); L.push(q[2]); if (q[1] < 0.22) gray++; else if (q[0] >= 18 && q[0] <= 55) warm++;
    }
    if (L.length < 2) return false;
    var spread = Math.max.apply(null, L) - Math.min.apply(null, L);
    return spread > 0.28 && gray + warm === L.length && st.length >= 3;
  }
  var TONE = { gold: ['255,236,170', '255,250,225'], silver: ['235,242,255', '255,255,255'], copper: ['255,205,170', '255,240,225'], red: ['255,150,150', '255,230,230'], blue: ['160,200,255', '235,245,255'], green: ['170,255,190', '235,255,240'] };

  // ── Building the layers ──────────────────────────────────────────────────────────────────────────────────────
  var UID = 0;
  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function cq(v) { return v + 'cqw'; }
  function box(n, r) { n.style.left = cq(r[0]); n.style.top = cq(r[1]); n.style.width = cq(r[2]); n.style.height = cq(r[3]); }

  // the parts a foil finish falls on: [{t: 'svg' | 'html' | 'box', node}]
  function targets(card, on) {
    var out = [], seen = [];
    function add(t, n) { if (seen.indexOf(n) < 0) { seen.push(n); out.push({ t: t, n: n }); } }
    var cols = Array.isArray(on) && typeof on[0] === 'string' ? on.map(function (s) { return s.toLowerCase(); }) : null;
    function colorHit(s) { if (!s) return false; s = String(s).toLowerCase(); return cols ? cols.indexOf(s) >= 0 : foilFlat(s); }
    if (on === 'metal' || cols) {
      card.querySelectorAll('.wxt-sv svg, .wxt-mk svg').forEach(function (sv) {
        var metal = {};
        sv.querySelectorAll('linearGradient, radialGradient').forEach(function (g) { if (!cols && g.id && metalGrad(g)) metal[g.id] = 1; });
        sv.querySelectorAll('text, path, rect, polygon, circle, ellipse, tspan').forEach(function (n) {
          if (n.closest('defs, mask, clipPath, pattern')) return;
          var f = n.getAttribute('fill') || (n.style && n.style.fill) || '', m = /url\(#([^)]+)\)/.exec(f);
          if (m ? metal[m[1]] : colorHit(f)) { if (n.tagName === 'tspan') n = n.closest('text') || n; add('svg', n); }
        });
      });
      card.querySelectorAll('.wxt-tx').forEach(function (n) { if (colorHit(n.style.color)) add('html', n); });
      card.querySelectorAll('.wxt-box').forEach(function (n) { var b = n.style.background || n.style.backgroundColor; if (b && (cols ? cols.some(function (c) { return b.toLowerCase().indexOf(c) >= 0 || (rgb(c) && b.indexOf(rgb(c).join(', ')) >= 0); }) : foilFlat(b))) add('box', n); });
    } else if (on === 'logo') {
      card.querySelectorAll('.wxt-mk').forEach(function (m) {
        var sv = m.querySelector('svg');
        if (sv) sv.querySelectorAll('text, path, rect, polygon, circle, ellipse').forEach(function (n) { if (!n.closest('defs, mask, clipPath, pattern') && (n.getAttribute('fill') || '') !== 'none') add('svg', n); });
        else add('html', m);
      });
    } else if (on === 'name') {
      card.querySelectorAll('.wxt-tx.nm').forEach(function (n) { add('html', n); });
    }
    return out;
  }

  // a foil highlight on the parts: a copy of each, filled with a band of light that moves (a gradient of its own)
  function foilLayer(card, f, L) {
    var tone = TONE[f.c] || TONE.gold, s = f.s == null ? 1 : f.s;
    if (Array.isArray(f.on) && typeof f.on[0] === 'number') return foilBox(card, f.on, tone, s, L);
    if (f.on === 'frame') return foilFrame(card, tone, s, L);
    targets(card, f.on).forEach(function (t) {
      if (t.t === 'svg') {
        var sv = t.n.ownerSVGElement; if (!sv) return;
        var id = 'wxfS' + (++UID), defs = sv.querySelector('defs') || sv.insertBefore(document.createElementNS(SVGNS, 'defs'), sv.firstChild);
        var g = document.createElementNS(SVGNS, 'linearGradient');
        g.setAttribute('id', id); g.setAttribute('gradientUnits', 'objectBoundingBox'); g.setAttribute('x1', '0'); g.setAttribute('y1', '0'); g.setAttribute('x2', '1'); g.setAttribute('y2', '.5');
        // a faint brightening over the whole part (foil is always a little brighter than ink) and the band of light
        var b0 = (0.12 * s).toFixed(2);
        g.innerHTML = '<stop offset="0" stop-color="rgb(' + tone[0] + ')" stop-opacity="' + b0 + '"/><stop offset=".36" stop-color="rgb(' + tone[0] + ')" stop-opacity="' + b0 + '"/>' +
          '<stop offset=".5" stop-color="rgb(' + tone[1] + ')" stop-opacity="' + Math.min(1, s).toFixed(2) + '"/><stop offset=".64" stop-color="rgb(' + tone[0] + ')" stop-opacity="' + b0 + '"/><stop offset="1" stop-color="rgb(' + tone[0] + ')" stop-opacity="' + b0 + '"/>';
        defs.appendChild(g);
        var cp = t.n.cloneNode(true);
        cp.removeAttribute('stroke'); cp.removeAttribute('stroke-width'); cp.removeAttribute('filter'); cp.removeAttribute('opacity');
        cp.setAttribute('fill', 'url(#' + id + ')'); cp.setAttribute('stroke', 'none'); cp.setAttribute('aria-hidden', 'true'); cp.classList.add('wxf-fs');
        cp.querySelectorAll('[fill]').forEach(function (k) { k.setAttribute('fill', 'url(#' + id + ')'); });
        if (cp.style) { cp.style.stroke = 'none'; cp.style.fill = ''; }
        t.n.parentNode.insertBefore(cp, t.n.nextSibling);
        L.push({ t: 'grad', g: g, s: 1.15 });
      } else if (t.t === 'html') {
        var c2 = t.n.cloneNode(true); c2.classList.add('wxf-tc'); c2.classList.remove('nm'); c2.setAttribute('aria-hidden', 'true');
        c2.style.textShadow = 'none'; c2.style.webkitTextStroke = '0';
        c2.style.setProperty('--wxf-a', 'rgba(' + tone[1] + ',' + (0.9 * s).toFixed(2) + ')');
        t.n.parentNode.insertBefore(c2, t.n.nextSibling);
        var spans = c2.querySelectorAll('span'); (spans.length ? spans : [c2]).forEach(function (sp) { sp.classList.add('wxf-tcs'); L.push({ t: 'bgpos', n: sp }); });
      } else {
        var sh = el('i', 'wxf-boxs'); sh.style.setProperty('--wxf-a', 'rgba(' + tone[1] + ',' + (0.75 * s).toFixed(2) + ')');
        var b = el('b'); sh.appendChild(b); t.n.appendChild(sh); L.push({ t: 'move', n: b, ax: 60, ay: 20 });
      }
    });
  }
  function foilBox(card, r, tone, s, L) {
    var n = el('i', 'wxf-boxs wxf-abs'); box(n, r); n.style.setProperty('--wxf-a', 'rgba(' + tone[1] + ',' + (0.75 * s).toFixed(2) + ')');
    var b = el('b'); n.appendChild(b); card.appendChild(n); L.push({ t: 'move', n: b, ax: 60, ay: 20 });
  }
  // the card outside its picture window, in foil (SP 1993's silver face, T205's gold border)
  function foilFrame(card, tone, s, L) {
    var ph = card.querySelector('.wxt-ph'), n = el('i', 'wxf-frame');
    n.style.setProperty('--wxf-a', 'rgba(' + tone[1] + ',' + (0.6 * s).toFixed(2) + ')');
    if (ph && ph.style.left) {
      if (parseFloat(ph.style.width) >= 99 && parseFloat(ph.style.height) >= 139) return;   // a picture to the edges: no frame
      var m = 'linear-gradient(#000,#000) ' + ph.style.left + ' ' + ph.style.top + ' / ' + ph.style.width + ' ' + ph.style.height + ' no-repeat, linear-gradient(#000,#000)';
      n.style.webkitMask = m; n.style.mask = m; n.style.webkitMaskComposite = 'xor'; n.style.maskComposite = 'exclude';
    }
    var b = el('b'); n.appendChild(b); card.appendChild(n); L.push({ t: 'move', n: b, ax: 70, ay: 40 });
  }

  function glossLayer(card, f, L) {
    var n = el('i', 'wxf-gloss'); n.style.opacity = Math.min(0.75, 0.6 * (f.s == null ? 1 : f.s)).toFixed(2);
    var b = el('b'); n.appendChild(b); card.appendChild(n); L.push({ t: 'move', n: b, ax: 70, ay: 60 });
  }
  function chromeLayer(card, f, L, rainbow) {
    var s = f.s == null ? 1 : f.s, n = el('i', 'wxf-chrome'); n.style.opacity = Math.min(1, 0.7 * s).toFixed(2);
    var b = el('b'); n.appendChild(b); card.appendChild(n); L.push({ t: 'move', n: b, ax: 90, ay: 30 });
    var t = el('i', 'wxf-chtint'); card.appendChild(t);
    if (rainbow) {
      var r = el('i', 'wxf-rfx'); r.style.opacity = Math.min(1, 0.8 * s).toFixed(2);
      var rb = el('b'); r.appendChild(rb); card.appendChild(r); L.push({ t: 'move', n: rb, ax: -80, ay: -50, fade: [0.35, 1] });
    }
  }
  function dufexLayer(card, f, L) {
    var n = el('i', 'wxf-dfx'); card.appendChild(n);
    var lt = el('i', 'wxf-dfl'), b = el('b'); lt.appendChild(b); card.appendChild(lt); L.push({ t: 'move', n: b, ax: 80, ay: 80 });
  }
  var EMB = {
    // Upper Deck's seal: the diamond of the field with its bases, the words round it
    ud: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round">' +
      '<path d="M50 22 78 50 50 78 22 50Z"/><path d="M50 30 70 50 50 70 30 50Z" stroke-width="1.2" opacity=".7"/>' +
      '<rect x="46.5" y="18.5" width="7" height="7" fill="#fff" stroke="none" transform="rotate(45 50 22)"/><rect x="74.5" y="46.5" width="7" height="7" fill="#fff" stroke="none" transform="rotate(45 78 50)"/>' +
      '<rect x="18.5" y="46.5" width="7" height="7" fill="#fff" stroke="none" transform="rotate(45 22 50)"/><path d="M45 74h10l-5 6z" fill="#fff" stroke="none"/>' +
      '<circle cx="50" cy="50" r="3.2" fill="#fff" stroke="none"/>' +
      '<text x="50" y="47" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="7.5" fill="#fff" stroke="none" letter-spacing=".5">UPPER</text>' +
      '<text x="50" y="58" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="7.5" fill="#fff" stroke="none" letter-spacing=".5">DECK</text></svg>',
    ball: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-width="2"><circle cx="50" cy="50" r="30"/><path d="M30 28c8 12 8 32 0 44M70 28c-8 12-8 32 0 44" stroke-dasharray="3 3"/>' +
      '<text x="50" y="47" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="10" fill="#fff" stroke="none">UPPER</text><text x="50" y="60" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="10" fill="#fff" stroke="none">DECK</text></svg>',
    y91: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><text x="50" y="66" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="48" fill="#fff">91</text><path d="M18 76H82" stroke="#fff" stroke-width="2"/></svg>',
    diamond: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-width="2"><path d="M50 20 80 50 50 80 20 50Z"/></svg>',
    star: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#fff" stroke-width=".8" opacity=".55"><path d="M50 8 61 38 94 38 67 57 77 90 50 70 23 90 33 57 6 38 39 38Z"/><circle cx="50" cy="52" r="30"/><circle cx="50" cy="52" r="40"/></svg>',
    logo: ''
  };
  var SHAPE = { diamond: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', rect: 'inset(0 round 6%)', oval: 'ellipse(50% 50%)', shield: 'polygon(0 0,100% 0,100% 62%,50% 100%,0 62%)' };
  function holoLayer(card, f, L) {
    var n = el('i', 'wxf-holo ' + (f.sh || 'rect') + (f.clear ? ' clear' : '')); box(n, f.at || [70, 118, 20, 14]);
    if (SHAPE[f.sh] && !f.clear) n.style.clipPath = SHAPE[f.sh];   // (a clip isolates the blend: a clear hologram blends with the card)
    if (!f.clear) { var base = el('i', 'wxf-hb'); n.appendChild(base); }
    var em = el('i', 'wxf-he'); em.innerHTML = EMB[f.em] || ''; n.appendChild(em);
    var rb = el('b', 'wxf-hr'); n.appendChild(rb); L.push({ t: 'move', n: rb, ax: -70, ay: -45, fade: f.clear ? [0.22, 0.5] : [0.55, 1] });
    var gl = el('b', 'wxf-hg'); n.appendChild(gl); L.push({ t: 'move', n: gl, ax: 60, ay: 60 });
    card.appendChild(n);
  }
  function embossLayer(card, f, L) {
    targets(card, f.on || 'metal').forEach(function (t) {
      if (t.t === 'svg') {
        ['wxf-eh', 'wxf-ed'].forEach(function (cls, i) {
          var cp = t.n.cloneNode(true); cp.setAttribute('fill', i ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.7)'); cp.setAttribute('stroke', 'none'); cp.classList.add(cls); cp.setAttribute('aria-hidden', 'true');
          cp.querySelectorAll('[fill]').forEach(function (k) { k.setAttribute('fill', i ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.7)'); });
          t.n.parentNode.insertBefore(cp, t.n);
          L.push({ t: 'emb', n: cp, d: i ? 1 : -1 });
        });
      } else if (t.t === 'html') L.push({ t: 'tsh', n: t.n, base: t.n.style.textShadow || '' });
    });
  }
  function lentiLayer(card, f, L, c, small) {
    var ph = card.querySelector('.wxt-ph') || card.querySelector('.wxc-ph'), img = ph && ph.querySelector('img');
    card.appendChild(el('i', 'wxf-lens'));
    if (!img || small) return;
    var frames = [], n = Math.max(2, Math.min(3, f.frames || 3));
    function frame(cls, pos, sc) {
      var w = el('i', 'wxf-lf ' + cls), im = el('img'); im.alt = ''; im.decoding = 'async'; im.draggable = false;
      if (pos) im.style.objectPosition = pos; if (sc) im.style.transform = 'scale(' + sc + ')';
      im.onerror = function () { w.style.display = 'none'; };
      w.appendChild(im); ph.appendChild(w); frames.push(w); return im;
    }
    // the first picture: his head and shoulders, close; the second: the card's photo (the picture itself, frame 0);
    // the third: his second photo, or the photo framed lower
    var head = frame('h', '50% 12%', 1.75), two = n > 2 ? frame('t', '50% 70%', 1.2) : null;
    function sync() { var u = img.currentSrc || img.src; if (!u) return; if (head.src !== u) head.src = u; if (two && !two.dataset.own && two.src !== u) two.src = u; }
    img.addEventListener('load', sync); sync();
    var P = root.WaxPhotos;
    if (two && P && c && c.pid && P.get) {
      try {
        P.get(c.pid, 480, true, c.sy || (c.year ? c.year - 1 : 0)).then(function (u) { if (!u) return; var t = new Image(); t.referrerPolicy = 'no-referrer'; t.onload = function () { two.referrerPolicy = 'no-referrer'; two.dataset.own = '1'; two.style.objectPosition = ''; two.style.transform = ''; two.src = u; }; t.src = u; });
      } catch (e) {}
    }
    L.push({ t: 'lenti', f: frames, n: n, dir: f.dir || 'y' });
  }
  function stockLayer(card, f, side) {
    var t = STOCK[f.t] ? f.t : 'white';
    card.appendChild(el('i', 'wxf-stk ' + t + (side === 'back' ? ' bk' : ' fr')));
    if (side === 'back') card.classList.add('wxf-st-' + t);
  }
  function diecut(card, f) { if (f.cp) card.style.clipPath = f.cp; }

  // ── The light ────────────────────────────────────────────────────────────────────────────────────────────────
  var CARDS = [], FORCED = null, TILT = { on: false, x: 0, y: 0, base: null, listening: false, asked: false }, PTR = null, RAF = 0, IO = null;
  function place(rec, x, y) {
    var dx = x - 0.5, dy = y - 0.5, key = x.toFixed(3) + y.toFixed(3); if (rec.key === key) return; rec.key = key;
    // the layers that move by transform or opacity follow every frame; the few that must be painted again (a foil
    // highlight on letters or in a drawn shape, embossing's light) follow the light in steps while it moves, so a card
    // under the pointer paints a few times a second, not every frame
    var live = rec.el.classList.contains('wxf-live'), pt = !live || rec.px == null || Math.abs(x - rec.px) + Math.abs(y - rec.py) >= PSTEP;
    if (pt) { rec.px = x; rec.py = y; }
    rec.L.forEach(function (l) {
      if (!pt && l.t !== 'move' && l.t !== 'lenti') return;
      if (l.t === 'move') {
        l.n.style.transform = 'translate(' + (dx * l.ax).toFixed(2) + '%,' + (dy * l.ay).toFixed(2) + '%)';
        if (l.fade) l.n.style.opacity = (l.fade[0] + Math.min(1 - l.fade[0], Math.hypot(dx, dy) * 1.2)).toFixed(3);
      } else if (l.t === 'grad') l.g.setAttribute('gradientTransform', 'translate(' + (dx * l.s).toFixed(3) + ' ' + (dy * 0.5).toFixed(3) + ')');
      else if (l.t === 'bgpos') l.n.style.backgroundPosition = (50 - dx * 120).toFixed(1) + '% ' + (50 - dy * 80).toFixed(1) + '%';
      else if (l.t === 'emb') l.n.setAttribute('transform', 'translate(' + (-dx * 1.2 * l.d).toFixed(2) + ' ' + (-dy * 1.2 * l.d).toFixed(2) + ')');
      else if (l.t === 'tsh') { var ox = (-dx * 0.9).toFixed(2), oy = (-dy * 0.9).toFixed(2); l.n.style.textShadow = ox + 'cqw ' + oy + 'cqw 0 rgba(255,255,255,.55), ' + (-ox) + 'cqw ' + (-oy) + 'cqw 0 rgba(0,0,0,.45)' + (l.base ? ', ' + l.base : ''); }
      else if (l.t === 'lenti') {
        // the lens shows one picture over each band of angles, with a ghost of the next where two bands meet
        var v = (l.dir === 'x' ? x : y), k = l.n, pos = Math.max(0, Math.min(0.999, v)) * k, i = Math.floor(pos), fr = pos - i, edge = 0.18;
        var op = []; for (var j = 0; j < k; j++) op.push(0);
        op[i] = 1; if (fr > 1 - edge && i + 1 < k) { var a = (fr - (1 - edge)) / edge; op[i + 1] = a; op[i] = 1 - a * 0.5; } else if (fr < edge && i > 0) { var b = (edge - fr) / edge; op[i - 1] = b * 0.5; }
        // frame order: head (frames[0]), the photo itself (no layer: shows when the others are clear), the second photo
        var map = k === 3 ? [0, -1, 1] : [0, -1];
        for (var m = 0; m < map.length; m++) if (map[m] >= 0 && l.f[map[m]]) l.f[map[m]].style.opacity = Math.max(op[m], 0.12).toFixed(3);
      }
    });
  }
  function rest(rec) { var p = FORCED || REST; place(rec, p[0], p[1]); }
  function isBig(rec) { var w = rec.el.offsetWidth; return w >= BIG; }
  function liveSet() {
    if (FORCED || calm()) return [];
    if (PTR && PTR.rec) return [PTR.rec];
    if (!TILT.on) return [];
    return CARDS.filter(function (r) { return r.vis && r.el.isConnected && isBig(r); }).slice(0, MAXLIVE);
  }
  function wake() { if (!RAF) RAF = requestAnimationFrame(frame); }
  var LIVE = [];
  function frame() {
    RAF = 0;
    var now = liveSet(), more = false;
    LIVE.forEach(function (r) { if (now.indexOf(r) < 0) { r.el.classList.remove('wxf-live'); r.x = r.y = null; rest(r); } });
    LIVE = now;
    now.forEach(function (r) {
      r.el.classList.add('wxf-live');
      var tx, ty;
      if (PTR && PTR.rec === r) { tx = PTR.x; ty = PTR.y; } else { tx = 0.5 + TILT.x; ty = 0.5 + TILT.y; }
      if (r.x == null) { r.x = REST[0]; r.y = REST[1]; }
      r.x += (tx - r.x) * 0.22; r.y += (ty - r.y) * 0.22;
      if (Math.abs(tx - r.x) + Math.abs(ty - r.y) > 0.002) more = true;
      place(r, r.x, r.y);
    });
    if (more) wake();
  }
  function recOf(t) {
    var c = t && t.closest ? t.closest('.wxf-on') : null; if (!c) return null;
    for (var i = 0; i < CARDS.length; i++) if (CARDS[i].el === c) return CARDS[i];
    return null;
  }
  function prune() { CARDS = CARDS.filter(function (r) { if (r.el.isConnected || r.born > Date.now() - 4000) return true; if (IO) IO.unobserve(r.el); return false; }); }
  var hooked = false;
  function hook() {
    if (hooked || typeof document === 'undefined') return; hooked = true;
    document.addEventListener('pointermove', function (e) {
      var r = recOf(e.target);
      if (r && isBig(r) && (e.pointerType !== 'touch' || e.pressure)) {
        // the card's box, read once while the pointer stays on it (reading it every move forced a layout every move)
        var now = e.timeStamp || 0, b = PTR && PTR.rec === r && now - PTR.t < 400 ? PTR.b : r.el.getBoundingClientRect();
        PTR = { rec: r, b: b, t: PTR && PTR.rec === r && now - PTR.t < 400 ? PTR.t : now, x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }; wake();
      } else if (PTR) { PTR = null; wake(); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { if (PTR) { PTR = null; wake(); } }, { passive: true });
    root.addEventListener('scroll', function () { if (PTR) PTR.t = -1e9; }, { passive: true, capture: true });
    document.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch' && PTR) { PTR = null; wake(); } }, { passive: true });
    document.addEventListener('click', function (e) { if (recOf(e.target)) ask(); }, true);
    if (typeof IntersectionObserver !== 'undefined') IO = new IntersectionObserver(function (es) {
      es.forEach(function (en) { var r = recOf(en.target); if (r) r.vis = en.isIntersecting; });
      if (TILT.on) wake();
    });
    listenTilt();
    setInterval(prune, 5000);
  }
  function onTilt(e) {
    if (e.beta == null) return;
    if (!TILT.base) TILT.base = [e.beta, e.gamma];
    TILT.base[0] += (e.beta - TILT.base[0]) * 0.01; TILT.base[1] += (e.gamma - TILT.base[1]) * 0.01;
    var x = Math.max(-0.5, Math.min(0.5, (e.gamma - TILT.base[1]) / 40)), y = Math.max(-0.5, Math.min(0.5, (e.beta - TILT.base[0]) / 40));
    if (Math.abs(x - TILT.x) + Math.abs(y - TILT.y) < 0.004 && TILT.on) return;
    TILT.x = x; TILT.y = y; TILT.on = true; wake();
  }
  function listenTilt() {
    if (TILT.listening || calm() || typeof DeviceOrientationEvent === 'undefined') return;
    if (typeof DeviceOrientationEvent.requestPermission === 'function' && lsGet('waxpack_tilt_dev') !== '1') return;
    TILT.listening = true; root.addEventListener('deviceorientation', onTilt);
  }
  function ask() {
    if (TILT.asked || TILT.listening || calm() || typeof DeviceOrientationEvent === 'undefined' || typeof DeviceOrientationEvent.requestPermission !== 'function') { listenTilt(); return; }
    TILT.asked = true;
    DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') { lsSet('waxpack_tilt_dev', '1'); listenTilt(); } }).catch(function () { TILT.asked = false; });
  }

  // ── Applying ─────────────────────────────────────────────────────────────────────────────────────────────────
  function finsFor(card, def, c, side) {
    var mk = card.dataset.mk || '', y = c && c.year, key = mk + ':' + y + (side === 'back' ? ':back' : ''), list = [];
    var spec = def;
    if (!spec && root.WaxDesigns && mk && !(side === 'back')) { var d = root.WaxDesigns.D[mk + ':' + y]; spec = Array.isArray(d) ? d[0] : d; }
    var own = spec && (side === 'back' ? spec.bk && spec.bk.fin : spec.fin);
    if (own) list = list.concat(own);
    else if (T[key]) list = list.concat(T[key].fin);
    else if (side === 'back' && card.classList.contains('wxb-t')) list.push(ST(stockFor(y)));
    if (c && c.par && PAR[c.par] && side !== 'back') list = list.concat(PAR[c.par]);
    if (c && Array.isArray(c.fin)) list = list.concat(c.fin);
    return list;
  }
  function apply(card, def, c, side, o) {
    if (!card || card.__wxf || typeof document === 'undefined') return card;
    if (card.classList.contains('wxc-whole')) return card;   // a photo of the real card shows its own finish (photo.js)
    side = side === 'back' || card.classList.contains('wxb') ? 'back' : 'front';
    var fins = finsFor(card, def, c, side); if (!fins.length) return card;
    card.__wxf = 1;
    var w = parseFloat(card.style.width) || 0, small = w && w < 120, L = [];
    card.classList.add('wxf-on');
    fins.forEach(function (f) {
      try {
        if (f.k === 'stock') stockLayer(card, f, side);
        else if (f.k === 'gloss') glossLayer(card, f, L);
        else if (f.k === 'foil') { if (!(small && w < 76)) foilLayer(card, f, L); }
        else if (f.k === 'chrome') chromeLayer(card, f, L, false);
        else if (f.k === 'refractor') chromeLayer(card, f, L, true);
        else if (f.k === 'dufex') dufexLayer(card, f, L);
        else if (f.k === 'holo') holoLayer(card, f, L);
        else if (f.k === 'emboss') { if (!small) embossLayer(card, f, L); }
        else if (f.k === 'lenti') lentiLayer(card, f, L, c, small);
        else if (f.k === 'diecut') diecut(card, f);
      } catch (e) { if (root.console) console.warn('WaxFinish', f.k, e); }
    });
    var rec = { el: card, L: L, vis: false, born: Date.now(), key: '' };
    rest(rec);
    if (L.length) { hook(); CARDS.push(rec); if (IO && !small) IO.observe(card); }
    return card;
  }
  function light(x, y) {
    FORCED = x == null ? null : [x, y];
    CARDS.forEach(function (r) { r.key = ''; if (r.el.isConnected) rest(r); });
    if (!FORCED) wake();
  }
  // one card's light, still (a proof sheet sets each card its own)
  function lightOn(card, x, y) { CARDS.forEach(function (r) { if (r.el === card) { r.key = ''; place(r, x, y); } }); }
  root.WaxFinish = { apply: apply, light: light, lightOn: lightOn, ask: ask, T: T, PAR: PAR, STOCK: STOCK, forKey: forKey, stockFor: stockFor, _cards: function () { return CARDS; } };
})(this);
