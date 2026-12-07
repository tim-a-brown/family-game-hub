'use strict';
// The other makers' logos as each year's cards printed them on the front (Upper Deck's permission, 2026-11-28, for
// Upper Deck, Fleer, Ultra, Flair, SkyBox, SP, Collector's Choice, O-Pee-Chee and Goudey; Topps' for Bowman and Play
// Ball), drawn as SVG from real cards. WaxMakerLogos['fleer:1987'] = '<svg ...>'; cardface.js puts it in the design's
// maker box (designs.js K(...)). One not listed keeps the maker's name in lettering. The real cards each logo was drawn
// from are listed in games/waxpack/designs-notes.txt.
(function (root) {
  var L = root.WaxMakerLogos = {};
  var NS = ' xmlns="http://www.w3.org/2000/svg"';
  var HV = "font-family:'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif;font-weight:700";
  var HVI = HV + ';font-style:italic';
  function svg(w, h, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '"' + NS + '>' + body + '</svg>'; }
  function grad(id, stops, x2, y2) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 1 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' +
      stops.map(function (s, i) { return '<stop offset="' + (i / (stops.length - 1)) + '" stop-color="' + s + '"/>'; }).join('') + '</linearGradient>';
  }
  var COPPER = ['#f7c48c', '#b8642c', '#f0b07a', '#8e4a1e', '#e9a56c'], GOLD = ['#fbe7a2', '#b98a2c', '#f6dc8a', '#8a6418', '#e8c870'],
    SILVER = ['#ffffff', '#9aa0a8', '#f2f4f6', '#6f757d', '#dfe3e8'];
  // Upper Deck's mark: a diamond with a band across it lettered UPPER over DECK, each letter in a cell of its own
  // o: dia (the diamond), band, ink (the letters), line (the edge), yr ('90': 19 over the band and 90 under it)
  function udMark(o) {
    var id = 'ud' + Math.random().toString(36).slice(2, 7), defs = '', dia = o.dia, band = o.band;
    if (o.foil) { defs = '<defs>' + grad(id + 'f', o.foil) + '</defs>'; dia = band = 'url(#' + id + 'f)'; }
    var b = defs + '<path d="M50 3 97 50 50 97 3 50Z" fill="' + dia + '" stroke="' + (o.line || '#fff') + '" stroke-width="3"/>' +
      '<rect x="1" y="33" width="98" height="34" fill="' + band + '" stroke="' + (o.bline || 'none') + '" stroke-width="1.5"/>';
    var up = 'UPPER'.split(''), dk = 'DECK'.split('');
    up.forEach(function (ch, i) { b += '<text x="' + (12 + i * 19) + '" y="48" text-anchor="middle" style="' + HV + ';font-size:15px" fill="' + o.ink + '">' + ch + '</text>'; });
    dk.forEach(function (ch, i) { b += '<text x="' + (12 + i * 25.3) + '" y="64" text-anchor="middle" style="' + HV + ';font-size:15px" fill="' + (o.ink2 || o.ink) + '">' + ch + '</text>'; });
    if (o.yr) b += '<text x="50" y="27" text-anchor="middle" style="' + HV + ';font-size:16px" fill="#fff">19</text><text x="50" y="87" text-anchor="middle" style="' + HV + ';font-size:16px" fill="#fff">' + o.yr + '</text>';
    return b;
  }
  // 1989: the hologram-colored diamond at the foot, the band gold with brown letters
  L['upperdeck:1989'] = svg(100, 100, udMark({ dia: '#1f8a72', band: '#c9a25a', ink: '#5a3a1a', line: '#d9d4c4' }));
  // 1990, 1991: green diamond, 19 and the year in it, the band gold and orange
  ['90', '91'].forEach(function (y) { L['upperdeck:19' + y] = svg(100, 100, udMark({ dia: '#24703a', band: '#e9c24a', ink: '#24703a', ink2: '#d2462a', line: '#fff', yr: y })); });
  // 1992: the diamond with a baseball flying out of it, its trail fading behind
  L['upperdeck:1992'] = svg(330, 100, '<defs><linearGradient id="u92" x1="0" x2="1"><stop offset="0" stop-color="#f2b98a" stop-opacity=".15"/><stop offset="1" stop-color="#f6e2d2"/></linearGradient></defs>' +
    '<rect x="96" y="30" width="200" height="40" rx="20" fill="url(#u92)"/>' +
    [130, 175, 220].map(function (x, i) { return '<circle cx="' + x + '" cy="50" r="19" fill="#fbfbfb" fill-opacity="' + (0.35 + i * 0.2) + '" stroke="#c9483a" stroke-opacity="' + (0.25 + i * 0.2) + '" stroke-width="2"/>'; }).join('') +
    '<circle cx="272" cy="50" r="21" fill="#fff" stroke="#bdbdbd" stroke-width="2"/><path d="M262 33q8 17 0 34M282 33q-8 17 0 34" fill="none" stroke="#c9483a" stroke-width="2.4" stroke-dasharray="3 2"/>' +
    udMark({ dia: '#24703a', band: '#e8b93c', ink: '#24703a', ink2: '#c8401f', line: '#fff', yr: '92' }));
  // 1993: the name spelled out in spaced white italic capitals across the top of the photograph
  L['upperdeck:1993'] = svg(880, 70, '<text x="0" y="56" textLength="880" lengthAdjust="spacing" style="' + HVI + ';font-size:62px" fill="#fff" stroke="#1d1d1d" stroke-width="1.2" paint-order="stroke">UPPER DECK</text>');
  // 1994 to 2010: the mark stamped in copper foil
  for (var y = 1994; y <= 2010; y++) L['upperdeck:' + y] = svg(100, 100, udMark({ foil: COPPER, ink: '#4a2410', line: '#6e3a18', bline: '#6e3a18' }));

  // ── Fleer ────────────────────────────────────────────────────────────────────────────────────────────────────
  function fleerWord(fill, o) {
    o = o || {};
    return '<text x="0" y="' + (o.y || 40) + '" textLength="' + (o.w || 160) + '" lengthAdjust="spacingAndGlyphs" style="' + (o.it ? HVI : HV) + ';font-weight:900;font-size:' + (o.z || 44) + 'px" fill="' + fill + '"' + (o.st ? ' stroke="' + o.st + '" stroke-width="' + (o.sw || 2) + '" paint-order="stroke"' : '') + '>FLEER' + (o.yr ? '' : '') + '</text>';
  }
  L['fleer:1983'] = svg(160, 44, fleerWord('#d42a1e'));
  L['fleer:1984'] = svg(160, 44, fleerWord('#fff'));
  L['fleer:1985'] = svg(160, 44, fleerWord('#d42a1e'));
  L['fleer:1986'] = svg(160, 44, fleerWord('#fff', { it: 1 }));
  L['fleer:1987'] = svg(160, 44, fleerWord('#fff'));
  L['fleer:1988'] = svg(160, 44, fleerWord('#1a1a1a', { it: 1 }));
  L['fleer:1989'] = svg(160, 44, fleerWord('#111', { it: 1 }));
  L['fleer:1990'] = svg(230, 52, '<text x="2" y="42" textLength="150" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:46px" fill="#111">FLEER</text>' +
    '<text x="158" y="42" textLength="66" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:46px" fill="#d42a1e">’90</text><rect x="0" y="47" width="226" height="4" fill="#d42a1e"/>');
  ['91', '92'].forEach(function (y) { L['fleer:19' + y] = svg(210, 48, '<text x="4" y="40" textLength="140" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:42px" fill="#fff" stroke="#111" stroke-width="5" paint-order="stroke">FLEER</text><text x="150" y="40" textLength="54" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:42px" fill="#d8232a" stroke="#fff" stroke-width="5" paint-order="stroke">’' + y + '</text>'); });
  for (var f = 1993; f <= 1994; f++) L['fleer:' + f] = svg(160, 44, fleerWord('#fff', { it: 1, st: '#1a1a1a' }));
  for (var g = 1995; g <= 2007; g++) L['fleer:' + g] = svg(220, 48, '<defs>' + grad('fg' + g, GOLD, 0, 1) + '</defs><text x="0" y="40" textLength="216" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:44px" fill="url(#fg' + g + ')" stroke="#3a2a08" stroke-width="1.2" paint-order="stroke">FLEER’' + String(g).slice(2) + '</text>');

  // ── Ultra: FLEER in a small red box over ULTRA in silver capitals ─────────────────────────────────────────────
  function ultra(id, fill, o) {
    o = o || {};
    return '<defs>' + grad(id, fill, 0, 1) + '</defs>' + (o.yr ? '<text x="0" y="17" style="' + HVI + ';font-size:16px" fill="#e9e9e9" stroke="#333" stroke-width=".6">’' + o.yr + '</text>' : '') +
      '<rect x="' + (o.yr ? 30 : 4) + '" y="2" width="62" height="18" fill="#d42a1e"/><text x="' + (o.yr ? 34 : 8) + '" y="16" textLength="54" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-size:15px" fill="#fff">FLEER</text>' +
      '<text x="2" y="58" textLength="146" lengthAdjust="spacingAndGlyphs" style="font-family:Copperplate,\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:40px" fill="url(#' + id + ')" stroke="#2c2c2c" stroke-width="1" paint-order="stroke">ULTRA</text>';
  }
  for (var u = 1991; u <= 2007; u++) L['ultra:' + u] = svg(150, 62, ultra('ul' + u, u >= 1996 ? GOLD : SILVER, u >= 1996 ? { yr: String(u).slice(2) } : {}));
  // 1991 (Bagwell): ULTRA in tall silver roman capitals, FLEER in blue italic on a white oval with a red swoosh over its top
  for (var u1 = 1991; u1 <= 1995; u1++) L['ultra:' + u1] = svg(150, 80, '<defs>' + grad('ulr' + u1, SILVER, 0, 1) + '</defs>' +
    '<text x="2" y="76" textLength="146" lengthAdjust="spacingAndGlyphs" style="font-family:\'Times New Roman\',Times,\'Wax F Tinos\',Georgia,serif;font-weight:700;font-size:66px" fill="url(#ulr' + u1 + ')" stroke="#3a3a3a" stroke-width="2" paint-order="stroke">ULTRA</text>' +
    '<ellipse cx="88" cy="20" rx="44" ry="15" fill="#fbfbfb" stroke="#9a9a9a" stroke-width="1.5"/><path d="M50 30Q90 42 136 8" fill="none" stroke="#d42a1e" stroke-width="4"/>' +
    '<text x="88" y="27" text-anchor="middle" textLength="62" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:20px" fill="#2a5fb8">FLEER</text>');

  // ── Flair: the word in a flowing script, gold foil ────────────────────────────────────────────────────────────
  for (var fl = 1993; fl <= 1998; fl++) L['flair:' + fl] = svg(150, 60, '<defs>' + grad('fl' + fl, GOLD, 1, 0) + '</defs><text x="2" y="48" textLength="140" lengthAdjust="spacingAndGlyphs" style="font-family:\'Wax Vibes\',\'Snell Roundhand\',cursive;font-size:56px" fill="url(#fl' + fl + ')" stroke="#3a2a08" stroke-width=".8" paint-order="stroke">Flair</text>' +
    '<text x="118" y="18" style="' + HVI + ';font-size:13px" fill="url(#fl' + fl + ')">’' + String(fl).slice(2) + '</text>');
  // 1994 (A-Rod): a large script F in gold over LAIR. in small gold roman capitals, '94 small at its top
  L['flair:1994'] = svg(150, 70, '<defs>' + grad('flr94', GOLD, 1, 0) + '</defs><text x="4" y="58" style="font-family:\'Wax F Pinyon Script\',\'Wax Vibes\',cursive;font-size:76px" fill="url(#flr94)" stroke="#3a2a08" stroke-width="1" paint-order="stroke">F</text>' +
    '<text x="56" y="56" textLength="86" lengthAdjust="spacingAndGlyphs" style="font-family:\'Times New Roman\',Times,\'Wax F Tinos\',serif;font-weight:700;font-size:26px;letter-spacing:2px" fill="url(#flr94)" stroke="#3a2a08" stroke-width=".8" paint-order="stroke">LAIR.</text>' +
    '<text x="58" y="26" style="font-family:\'Times New Roman\',Times,\'Wax F Tinos\',serif;font-weight:700;font-size:16px" fill="url(#flr94)">’94</text>');

  // ── SP: the two letters on a diamond, in foil ─────────────────────────────────────────────────────────────────
  for (var s = 1993; s <= 2010; s++) L['sp:' + s] = svg(100, 100, '<defs>' + grad('sp' + s, s === 1993 ? GOLD : COPPER) + '</defs><path d="M50 3 97 50 50 97 3 50Z" fill="url(#sp' + s + ')" stroke="#4a2a10" stroke-width="3"/>' +
    '<text x="50" y="64" text-anchor="middle" style="font-family:Copperplate,\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:42px" fill="#3a1f0a">SP</text>');

  // ── Collector's Choice: the words stacked in a black box, Upper Deck's small diamond beside them ──────────────
  for (var c = 1994; c <= 1998; c++) L['cc:' + c] = svg(170, 60, '<rect x="1" y="1" width="112" height="58" fill="#111" stroke="#fff" stroke-width="2"/>' +
    '<text x="57" y="27" text-anchor="middle" textLength="100" lengthAdjust="spacingAndGlyphs" style="' + HV + ';font-size:22px" fill="#fff">COLLECTOR’S</text>' +
    '<text x="57" y="51" text-anchor="middle" textLength="100" lengthAdjust="spacingAndGlyphs" style="' + HV + ';font-size:22px" fill="#fff">CHOICE</text>' +
    '<g transform="translate(118 6) scale(.48)">' + udMark({ dia: '#24703a', band: '#e8b93c', ink: '#24703a', ink2: '#c8401f', line: '#fff' }) + '</g>');

  // ── Goudey 1941: BIG LEAGUE Gum in a white disc ringed in blue, the words in blue italic (Hubbell) ──────────────
  L['goudey:1941'] = svg(100, 100, '<circle cx="50" cy="50" r="46" fill="#fbfbf6" stroke="#1f3c8a" stroke-width="4"/><circle cx="50" cy="50" r="39" fill="none" stroke="#1f3c8a" stroke-width="1.5"/>' +
    '<g transform="rotate(-14 50 50)" style="' + HVI + ';font-weight:900" fill="#1f3c8a"><text x="50" y="38" text-anchor="middle" font-size="19" textLength="44" lengthAdjust="spacingAndGlyphs">BIG</text><text x="50" y="58" text-anchor="middle" font-size="17" textLength="62" lengthAdjust="spacingAndGlyphs">LEAGUE</text>' +
    '<text x="50" y="78" text-anchor="middle" style="font-family:\'Wax Script\',cursive;font-style:normal" font-size="22">Gum</text></g>');

  // ── Bowman (Topps' permission): the marks of its revival from 1989 ──────────────────────────────────────────
  // 1989 to 1991 (Griffey, Sosa, Bagwell): a yellow diamond edged in red, BOWMAN arched over a large red B outlined black
  for (var bw = 1989; bw <= 1991; bw++) L['bowman:' + bw] = svg(100, 100, '<path d="M50 4 96 50 50 96 4 50Z" fill="#f6d33c" stroke="#d8232a" stroke-width="5"/><path d="M50 12 88 50 50 88 12 50Z" fill="none" stroke="#fff" stroke-width="2"/>' +
    '<path id="bwa' + bw + '" d="M20 46Q50 14 80 46" fill="none"/><text style="' + HV + ';font-size:13px" fill="#d8232a" letter-spacing="1"><textPath href="#bwa' + bw + '" startOffset="50%" text-anchor="middle">BOWMAN</textPath></text>' +
    '<text x="50" y="80" text-anchor="middle" style="font-family:\'Wax F Anton\',' + HV.slice(12) + ';font-size:44px" fill="#d8232a" stroke="#111" stroke-width="3" paint-order="stroke">B</text>');
  // 1992 (Piazza): a red italic B with blue speed lines trailing at its left
  L['bowman:1992'] = svg(160, 60, '<path d="M2 14H70M10 26H66M18 38H62" stroke="#1f3c8a" stroke-width="7"/><text x="72" y="54" style="' + HVI + ';font-weight:900;font-size:60px" fill="#d8232a" stroke="#fff" stroke-width="4" paint-order="stroke">B</text>');
  // 1993 (Jeter): a large red B with OWMAN small beside its top
  L['bowman:1993'] = svg(170, 56, '<text x="2" y="52" style="' + HV + ';font-weight:900;font-size:58px" fill="#d8232a" stroke="#fff" stroke-width="3" paint-order="stroke">B</text><text x="44" y="26" textLength="120" lengthAdjust="spacingAndGlyphs" style="' + HV + ';font-size:22px" fill="#d8232a">OWMAN</text>');
  // 1995 to 2004: Bowman in a red brush script outlined in black (Guerrero, Jeter, Berkman, Hamilton)
  for (var bs = 1995; bs <= 2004; bs++) L['bowman:' + bs] = svg(200, 64, '<text x="100" y="48" text-anchor="middle" textLength="188" lengthAdjust="spacingAndGlyphs" style="font-family:\'Wax F Kaushan Script\',\'Wax Script\',cursive;font-size:50px" fill="#d8232a" stroke="#111" stroke-width="3" paint-order="stroke">Bowman</text>');
  // 1999 (Hamilton): Bowman in blue script outlined in navy with the card's kind under it in small blue type
  L['bowman:1999'] = svg(200, 64, '<text x="100" y="40" text-anchor="middle" textLength="188" lengthAdjust="spacingAndGlyphs" style="font-family:\'Wax F Kaushan Script\',\'Wax Script\',cursive;font-size:44px" fill="#2a5fc8" stroke="#10245a" stroke-width="2.5" paint-order="stroke">Bowman</text><rect x="22" y="44" width="160" height="16" fill="#2a5fc8"/><text x="102" y="57" text-anchor="middle" textLength="150" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-size:13px" fill="#d6e2ff">ROOKIE CARD</text>');
  // 2005 on (Kemp): the white B on a blue square
  for (var bn = 2005; bn <= 2025; bn++) L['bowman:' + bn] = svg(60, 60, '<text x="30" y="50" text-anchor="middle" style="' + HVI + ';font-weight:900;font-size:56px" fill="#2b9fd8" stroke="#0e1a2a" stroke-width="5" paint-order="stroke">B</text><text x="30" y="50" text-anchor="middle" style="' + HVI + ';font-weight:900;font-size:56px" fill="none" stroke="#bfe6f7" stroke-width="1.2">B</text>');

  // ── SkyBox: the name in its italic block letters with a swoosh (2001, no card to compare) ──────────────────
  for (var k = 1997; k <= 2001; k++) L['skybox:' + k] = svg(170, 50, '<path d="M4 44Q80 30 166 40" fill="none" stroke="#8fbce6" stroke-width="4"/><text x="2" y="34" textLength="164" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:36px" fill="#fff" stroke="#0f1d3a" stroke-width="1.5" paint-order="stroke">SKYBOX</text>');
  // 1997 E-X2000 (Thomas, Appier, Pettitte, McGwire): a gold E in a ring, a broad gold X leaning over it with 2000
  // run small up its right arm
  L['skybox:1997'] = svg(80, 80, '<defs>' + grad('sbx7', GOLD) + '</defs>' +
    '<circle cx="20" cy="30" r="14" fill="#1a1a1a" stroke="url(#sbx7)" stroke-width="3"/><text x="20" y="38" text-anchor="middle" style="' + HV + ';font-weight:900;font-size:22px" fill="url(#sbx7)">E</text>' +
    '<path d="M30 20 44 20 76 76 62 76Z" fill="url(#sbx7)" stroke="#3a2a08" stroke-width="1.2"/><path d="M66 18 78 22 38 78 26 74Z" fill="url(#sbx7)" stroke="#3a2a08" stroke-width="1.2"/>' +
    '<text transform="translate(68 46) rotate(-62)" style="' + HV + ';font-size:9px" fill="#f6e7b0">2000</text>');
  // 1998 Dugout Axcess (Thomas, Appier, Pettitte, Giambi): a black S swoosh round a silver X, DUGOUT over AXCESS
  // in small outlined capitals
  L['skybox:1998'] = svg(120, 80, '<defs>' + grad('sbx8', SILVER) + '</defs>' +
    '<path d="M70 6C30 2 10 22 30 34C46 44 74 40 72 58C70 74 40 78 20 72C44 82 92 74 86 52C82 36 50 38 40 28C30 18 48 8 70 6Z" fill="#141414" stroke="url(#sbx8)" stroke-width="1.6"/>' +
    '<path d="M44 34 54 34 74 66 64 66Z M70 34 80 36 52 66 42 64Z" fill="url(#sbx8)" stroke="#141414" stroke-width="1"/>' +
    '<text x="54" y="30" style="' + HV + ';font-size:12px;letter-spacing:.06em" fill="#fff" stroke="#141414" stroke-width="2.2" paint-order="stroke">DUGOUT</text>' +
    '<text x="58" y="48" style="' + HV + ';font-size:12px;letter-spacing:.06em" fill="#fff" stroke="#141414" stroke-width="2.2" paint-order="stroke">AXCESS</text>');
  // 1999 Premium (Rogers, Hernandez, Giambi, B. Williams): skybox small in lower case over a square of gold foil
  L['skybox:1999'] = svg(80, 60, '<defs>' + grad('sbx9', ['#fff3b0', '#e8c23a', '#fbe680', '#c99a1c', '#f3d660'], 1, .6) + '</defs>' +
    '<text x="2" y="10" textLength="44" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:11px" fill="#e8c23a" stroke="#7a5a10" stroke-width=".5" paint-order="stroke">skybox</text>' +
    '<rect x="1" y="14" width="78" height="44" fill="url(#sbx9)" stroke="#b8901c" stroke-width="1"/>');
  // 2000 (Martinez, Hernandez, Damon, Hudson): SKYBOX in dark silver foil on a small plate with a beveled edge
  L['skybox:2000'] = L['skybox:2001'] = svg(90, 40, '<defs>' + grad('sbx0', ['#8f9188', '#3e403a', '#7a7c72', '#2e302b', '#6a6c63'], 1, 1) + '</defs>' +
    '<rect x="1" y="1" width="88" height="38" fill="url(#sbx0)" stroke="#20221e" stroke-width="2"/><rect x="5" y="5" width="80" height="30" fill="none" stroke="#a3a59a" stroke-width=".8" opacity=".6"/>' +
    '<text x="45" y="27" text-anchor="middle" textLength="70" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-weight:900;font-size:17px" fill="#1d1f1b" stroke="#9fa196" stroke-width=".6" paint-order="stroke">SKYBOX</text>');

  // ── O-Pee-Chee: the name in the corner Topps' logo takes ────────────────────────────────────────────────────
  // (1983, Gwynn: O-PEE-CHEE in black italic capitals on a white tag; 1989, Randy Johnson: O-Pee-Chee in thin black
  // capitals and small letters printed on the photo)
  for (var o = 1965; o <= 1994; o++) L['opc:' + o] = o <= 1984
    ? svg(200, 40, '<path d="M4 4H186L198 20 186 36H4Z" fill="#fff" stroke="#222" stroke-width="2"/><text x="96" y="30" text-anchor="middle" textLength="170" lengthAdjust="spacingAndGlyphs" style="' + HVI + ';font-size:26px" fill="#111">O-PEE-CHEE</text>')
    : svg(200, 40, '<text x="100" y="30" text-anchor="middle" textLength="194" lengthAdjust="spacingAndGlyphs" style="font-family:\'Times New Roman\',Times,serif;font-size:30px" fill="#1a1a1a">O-Pee-Chee</text>');

  // ── Panini America's brands (Panini's permission, 2026-11-29) ─────────────────────────────────────────────────
  // Donruss's d: a lower-case d in white on a black tile, its stem a slanted bar
  function dTile(x, y, s, bg, fg) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s / 40 + ')"><rect width="40" height="40" rx="3" fill="' + (bg || '#111') + '"/>' +
      '<path d="M8 30Q6 20 15 17Q21 15 25 19L27 6H34L28 34H22L23 31Q19 35 13 34Q8 33 8 30ZM15 29Q19 30 22 26L23 22Q20 20 17 21Q13 23 14 27Z" fill="' + (fg || '#fff') + '"/></g>';
  }
  function word(t, x, y, w, size, fill, st, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' textLength="' + w + '" lengthAdjust="spacingAndGlyphs" style="' + (o.f || HV) + ';font-size:' + size + 'px' + (o.it ? ';font-style:italic' : '') + '" fill="' + fill + '"' +
      (st ? ' stroke="' + st + '" stroke-width="' + (o.sw || 1.5) + '" paint-order="stroke"' : '') + (o.tr ? ' transform="' + o.tr + '"' : '') + '>' + t + '</text>';
  }
  var BLK = "font-family:'Wax Block','Wax Cond',Impact,sans-serif", SCRF = "font-family:'Wax Script',cursive", SERIF = "font-family:'Wax Pagella',Georgia,serif";
  // 1981, 1983: the d tile with the year in yellow beside it; 1982: the d over the year, each on a tile of its own
  L['donruss:1981'] = svg(100, 46, dTile(2, 3, 40) + word('’81', 46, 38, 50, 38, '#f2d23a', '#111', { f: BLK, sw: 3 }));
  L['donruss:1982'] = svg(40, 74, dTile(1, 1, 38) + '<rect x="1" y="41" width="38" height="32" fill="#f2e14a"/>' + word('’82', 3, 68, 34, 30, '#111', null, { f: BLK, it: 1 }));
  L['donruss:1983'] = svg(100, 46, dTile(2, 3, 40) + '<rect x="46" y="3" width="50" height="40" fill="#f2e14a"/>' + word('’83', 50, 37, 42, 34, '#111', null, { f: BLK, it: 1 }));
  // 1984, 1985: the d tile with the year in large outlined figures leaning over its corner
  L['donruss:1984'] = svg(100, 66, dTile(2, 2, 44) + word('84', 40, 62, 56, 50, '#c9ced6', '#111', { f: BLK, it: 1, sw: 2.5 }));
  L['donruss:1985'] = svg(100, 50, dTile(2, 2, 40) + word('’85', 44, 46, 52, 44, '#d0d3d8', '#333', { f: BLK, it: 1, sw: 2 }));
  // 1986: Donruss '86 in white italic (its red tab is the card's)
  L['donruss:1986'] = svg(200, 40, word('Donruss ’86', 6, 31, 186, 30, '#fff', null, { f: HV + ';font-weight:800', it: 1 }));
  // 1987 to 1990: DONRUSS in capitals, the D drawn as a ball and bat, the year small under its end
  function dcaps(fill, st, yr, yfill) {
    return word('DONRUSS', 2, 31, 164, 32, fill, st, { f: BLK, sw: 2 }) + '<circle cx="15" cy="19" r="4.2" fill="#fbfaf2" stroke="#c8202e" stroke-width="1"/>' +
      (yr ? word(yr, 4, 48, 22, 15, yfill || fill, null, { f: HV + ';font-weight:800', it: 1 }) : '');
  }
  L['donruss:1987'] = svg(170, 52, dcaps('#fff', '#111', '87', '#d8232a'));
  L['donruss:1988'] = svg(170, 52, dcaps('#d8232a', '#fff', '88', '#fff'));
  L['donruss:1989'] = svg(170, 52, dcaps('#d8232a', '#fff', '89', '#111'));
  L['donruss:1990'] = svg(170, 40, '<g transform="scale(.8)">' + dcaps('#fff', '#111') + '</g>' + word('90', 140, 16, 24, 16, '#fff', null, { f: HV + ';font-weight:800', it: 1 }));
  // 1991 (Frank Thomas): DONRUSS in red capitals outlined in white, the D a ball and bat, '91 in black italic
  L['donruss:1991'] = svg(170, 40, '<g transform="scale(.8)">' + dcaps('#d8232a', '#fff') + '</g>' + word('91', 138, 18, 26, 17, '#111', '#fff', { f: HV + ';font-weight:900', it: 1, sw: 1.5 }));
  L['donruss:1992'] = svg(170, 40, word('DONRUSS 1992', 2, 30, 166, 24, '#141414', null, { f: HV + ';font-weight:800' }));
  // 1993 (Mike Piazza): DONRUSS in red capitals, the D a ball, on a navy plate edged in white with a tab under the D
  // holding 93 in red
  L['donruss:1993'] = svg(176, 106, '<path d="M5 5H171V60H52V101H5Z" fill="#1c2766" stroke="#f4f1e4" stroke-width="5" stroke-linejoin="round"/>' +
    word('DONRUSS', 12, 52, 152, 48, '#e2372a', null, { f: BLK }) + '<circle cx="25" cy="31" r="9" fill="#fbfaf2" stroke="#c8202e" stroke-width="1.4"/>' +
    '<path d="M19 25Q23 31 19 37M31 25Q27 31 31 37" stroke="#c8202e" stroke-width="1" fill="none"/>' + word('93', 12, 96, 32, 34, '#e2372a', null, { f: BLK }));
  // 1994 (Albert Belle): DONRUSS in gold foil capitals; 1996 (Derek Jeter) the same in silver
  L['donruss:1994'] = svg(170, 40, '<defs>' + grad('dg94', GOLD, 0, 1) + '</defs>' + word('DONRUSS', 2, 34, 164, 34, 'url(#dg94)', '#3a2a08', { f: BLK, sw: 1.2 }));
  L['donruss:1996'] = svg(170, 40, '<defs>' + grad('dg96', SILVER, 0, 1) + '</defs>' + word('DONRUSS', 2, 34, 164, 34, 'url(#dg96)', '#222', { f: BLK, sw: 1.2 }));
  // 1995 (Jim Thome): Donruss in a gold script with a swash under it
  L['donruss:1995'] = svg(160, 56, '<defs>' + grad('dg95', GOLD, 0, 1) + '</defs><path d="M10 48Q80 38 150 46" stroke="url(#dg95)" stroke-width="2.4" fill="none"/>' +
    word('Donruss', 4, 40, 150, 42, 'url(#dg95)', '#2a1d08', { f: "font-family:'Wax F Kaushan Script','Wax Script',cursive", sw: 1.4 }));
  // 1997 on (Alex Rodriguez, Pedro Martinez, 2001-2005): the oval swoosh and DONRUSS in wide capitals, the year spaced
  // under it from 2001
  function dOval(id, fill, st, yr) {
    var g = fill === 'silver' ? SILVER : ['#3a3d42', '#0c0c0e', '#2a2c30', '#0c0c0e'];
    return '<defs>' + grad(id, g, 0, 1) + '</defs>' +
      '<ellipse cx="18" cy="20" rx="14" ry="8.4" fill="none" stroke="' + st + '" stroke-width="7"/><ellipse cx="18" cy="20" rx="14" ry="8.4" fill="none" stroke="url(#' + id + ')" stroke-width="4.6"/>' +
      '<path d="M6 25Q16 13 31 14" stroke="' + st + '" stroke-width="2.4" fill="none"/>' +
      word('DONRUSS', 38, 30, 148, 26, 'url(#' + id + ')', st, { f: "font-family:'Wax F Archivo Expanded','Wax Block',sans-serif;font-weight:900", sw: 2.4 }) +
      (yr ? word(yr.split('').join(' '), 82, 47, 66, 16, 'url(#' + id + ')', st, { f: "font-family:'Wax F Archivo Expanded','Wax Block',sans-serif;font-weight:800", sw: 1.6 }) : '');
  }
  L['donruss:1997'] = svg(190, 40, dOval('do97', 'silver', '#1a1c20'));
  L['donruss:1998'] = svg(190, 40, dOval('do98', 'dark', '#e6e9ec'));
  for (var dy = 2001; dy <= 2005; dy++) L['donruss:' + dy] = svg(190, 50, dOval('do' + dy, 'dark', '#e6e9ec', String(dy)));
  // 2014 on: the d tile with DONRUSS small under the letter
  for (var dm = 2014; dm <= 2025; dm++) L['donruss:' + dm] = svg(40, 40, '<rect width="40" height="40" rx="2" fill="#111"/>' + dTile(7, 3, 26) + word('DONRUSS', 5, 36, 30, 6.4, '#fff', null, { f: HV + ';font-weight:800' }));
  L['donruss:2019'] = svg(100, 50, '<g transform="scale(.56)">' + dcaps('#fff', '#111') + '</g>' + word('2019', 54, 46, 40, 17, '#fff', null, { f: HV + ';font-weight:800', it: 1 }));
  // Diamond Kings: DONRUSS on the green tab over the banner
  for (var k2 = 1982; k2 <= 1998; k2++) L['dk:' + k2] = svg(180, 26, word('DONRUSS', 90, 21, 150, 22, '#f2d23a', null, { f: SERIF + ';font-weight:700', a: 'middle' }));
  // 2014 on (Yasiel Puig): the Donruss d in white on a black square, stripes of cyan and pink beside its stem, DONRUSS on
  // a black tab under it
  for (var k3 = 2014; k3 <= 2016; k3++) L['dk:' + k3] = svg(44, 40, '<rect x="5" y="0" width="34" height="30" fill="#141414"/>' +
    '<path d="M28 4H33V26H28V24Q25 26 21 26Q12 26 12 17Q12 9 20 9Q25 9 28 11ZM21 14Q17 14 17 17.5Q17 21 21 21Q28 21 28 17.5Q28 14 21 14Z" fill="#fff"/>' +
    '<path d="M30 9 34 4M30 15 34 10" stroke="#5ec6e4" stroke-width="1.4"/><path d="M30 12 34 7" stroke="#ef6f9c" stroke-width="1.4"/>' +
    '<rect x="8" y="30" width="28" height="7.4" fill="#141414"/>' + word('DONRUSS', 10, 35.8, 24, 5.4, '#fff', null, { f: HV + ';font-weight:800' }));

  // ── Score: SCORE in heavy italic capitals with speed lines trailing from the S ──────────────────────────────
  function scoreMark(fill, st, lines) {
    return [0, 1, 2].map(function (i) { return '<path d="M0 ' + (12 + i * 8) + 'H22" stroke="' + lines + '" stroke-width="3"/>'; }).join('') +
      word('SCORE', 18, 38, 140, 40, fill, st, { f: HV + ';font-weight:900', it: 1, sw: 2 });
  }
  L['score:1988'] = svg(160, 44, scoreMark('#fde6a4', null, '#fde6a4'));
  L['score:1989'] = svg(160, 44, scoreMark('#fff', null, '#fff'));
  L['score:1990'] = svg(160, 72, word('’90', 2, 30, 56, 30, '#fff', '#111', { f: HV + ';font-weight:900', it: 1 }) + '<g transform="translate(0 28)">' + scoreMark('#fff', '#111', '#fff') + '</g>');
  // 1991 (Ivan Rodriguez): SCORE in red on a pale slanted plate with the speed lines at its left, 91 in navy in a white
  // box at its right
  L['score:1991'] = svg(220, 64, '<path d="M26 6H178L166 58H4Z" fill="#fbe9dc" stroke="#d8232a" stroke-width="2.4"/>' +
    [0, 1, 2, 3].map(function (i) { return '<path d="M' + (14 - i * 3) + ' ' + (22 + i * 9) + 'H48" stroke="#d8232a" stroke-width="3.2"/>'; }).join('') +
    word('SCORE', 34, 50, 128, 42, '#e03a2a', '#fff', { f: HV + ';font-weight:900', it: 1, sw: 1.6 }) +
    '<rect x="172" y="16" width="44" height="44" fill="#fff" stroke="#1f3c9a" stroke-width="2.4"/>' + word('91', 178, 54, 32, 38, '#1f3c9a', null, { f: HV + ';font-weight:900' }));
  for (var sc = 1992; sc <= 1998; sc++) L['score:' + sc] = svg(160, 44, scoreMark(sc === 1994 ? '#fff' : '#d8232a', sc === 1994 ? '#111' : '#fff', sc === 1994 ? '#2a7a5a' : '#d8232a'));
  // 1995 (Barry Bonds): SCORE '95 in spaced white capitals on a dark band, a green S swept up behind it
  L['score:1995'] = svg(120, 76, '<path d="M30 8Q70 0 96 6Q62 10 52 22Q44 34 74 40Q94 48 70 62Q48 74 18 70Q50 64 58 54Q66 44 40 38Q14 30 30 8Z" fill="#2f8a5a" stroke="#123a26" stroke-width="1.4"/>' +
    '<rect x="2" y="30" width="116" height="16" rx="2" fill="#141414" stroke="#9aa49a" stroke-width="1"/>' + word('SCORE&#8217;95', 8, 43, 104, 13, '#f4f2ea', null, { f: HV + ';font-weight:900' }));
  // 1993 (Derek Jeter): SCORE in black italic with the speed lines, plain on the cream
  L['score:1993'] = svg(160, 44, scoreMark('#1b1b1b', null, '#1b1b1b'));

  // ── Pinnacle: a triangle peak over PINNACLE in spaced serif capitals ──────────────────────────────────────────
  // 1992, 1993 (Derek Jeter): PINNACLE in gold heavy italic capitals, the A peaked into a triangle
  for (var pq = 1992; pq <= 1993; pq++) L['pinnacle:' + pq] = svg(200, 40, '<defs>' + grad('pq' + pq, GOLD, 0, 1) + '</defs>' +
    word('PINNACLE', 4, 34, 190, 30, 'url(#pq' + pq + ')', '#3a2a08', { f: HV + ';font-weight:900', it: 1, sw: .8 }) + '<path d="M118 2 124 9H112Z" fill="url(#pq' + pq + ')"/>');
  for (var pn = 1994; pn <= 1998; pn++) L['pinnacle:' + pn] = svg(150, 52, '<defs>' + grad('pn' + pn, pn >= 1994 ? GOLD : SILVER, 0, 1) + '</defs>' +
    '<path d="M60 26 75 4 90 26Z" fill="url(#pn' + pn + ')" stroke="#333" stroke-width="1"/><path d="M70 12 75 4 80 12 75 10Z" fill="#fff"/>' + word('PINNACLE', 4, 46, 142, 18, 'url(#pn' + pn + ')', '#222', { f: SERIF + ';font-weight:700', sw: .8 }));

  // ── Select: Score small over SELECT in gold ──────────────────────────────────────────────────────────────────
  // 1993 (Derek Jeter): SCORE small in white over SELECT in light gold serif capitals, the S standing tall
  L['select:1993'] = svg(120, 64, '<defs>' + grad('sl93', ['#fbe6a8', '#e89a3a', '#f6cf72', '#c8701e'], 0, 1) + '</defs>' + word('SCORE', 26, 16, 40, 13, '#fff', '#c8202e', { f: HV + ';font-weight:900', it: 1, sw: 1.2 }) +
    word('S', 2, 58, 26, 52, 'url(#sl93)', '#5a2a08', { f: SERIF + ';font-weight:700', sw: 1 }) + word('ELECT', 26, 54, 90, 36, 'url(#sl93)', '#5a2a08', { f: SERIF + ';font-weight:700', sw: 1 }));
  for (var sl = 1994; sl <= 1998; sl++) L['select:' + sl] = svg(120, 56, '<defs>' + grad('sl' + sl, GOLD, 0, 1) + '</defs>' + word('SCORE', 30, 16, 46, 15, '#1f63c8', '#fff', { f: HV + ';font-weight:900', it: 1, sw: 1 }) +
    word('SELECT', 2, 52, 116, 36, 'url(#sl' + sl + ')', '#3a2a08', { f: HV + ';font-weight:900', it: 1, sw: 1.2 }));

  // ── Studio: the word in gold script with the year ────────────────────────────────────────────────────────────
  for (var st2 = 1991; st2 <= 1998; st2++) L['studio:' + st2] = svg(130, 44, '<defs>' + grad('st' + st2, GOLD, 1, 0) + '</defs>' + word('Studio', 2, 36, 92, 38, 'url(#st' + st2 + ')', '#3a2a08', { f: SCRF, sw: .8 }) +
    word('’' + String(st2).slice(2), 98, 30, 30, 26, 'url(#st' + st2 + ')', '#3a2a08', { f: SCRF, sw: .8 }));

  // ── Leaf: the word in script (black on 1990's white corner, gold foil after) ─────────────────────────────────
  L['leaf:1990'] = svg(100, 50, word('Leaf', 4, 40, 90, 44, '#1a1a1a', null, { f: SCRF }));
  for (var lf = 1991; lf <= 1998; lf++) L['leaf:' + lf] = svg(100, 50, '<defs>' + grad('lf' + lf, lf <= 1992 ? SILVER : GOLD, 1, 0) + '</defs>' + word('Leaf', 4, 40, 90, 44, 'url(#lf' + lf + ')', '#222', { f: SCRF, sw: .8 }));
  // Leaf Trading Cards (2011 on, Leaf Metal Draft and Leaf Metal): the thin Leaf script in chrome silver with a dark edge,
  // as it stands in the top corner of every card (designs/leaf-modern.js; the DRAFT and METAL plates are drawn there)
  for (var lm = 2011; lm <= 2026; lm++) L['leaf:' + lm] = svg(100, 50, '<defs>' + grad('lm' + lm, SILVER, 1, 0) + '</defs>' + word('Leaf', 4, 40, 90, 44, 'url(#lm' + lm + ')', '#2a2c30', { f: SCRF, sw: 1.6 }));

  // ── Pacific: a crown over PACIFIC ─────────────────────────────────────────────────────────────────────────────
  for (var pc = 1993; pc <= 1998; pc++) L['pacific:' + pc] = svg(120, 60, '<defs>' + grad('pc' + pc, GOLD, 0, 1) + '</defs>' +
    '<path d="M38 30 34 8 48 20 60 4 72 20 86 8 82 30Z" fill="url(#pc' + pc + ')" stroke="#3a2a08" stroke-width="1.2"/>' + word('PACIFIC', 6, 54, 108, 22, 'url(#pc' + pc + ')', '#3a2a08', { f: SERIF + ';font-weight:700', sw: .8 }));
})(typeof window !== 'undefined' ? window : globalThis);
