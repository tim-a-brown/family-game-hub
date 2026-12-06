'use strict';
// Wax Pack's card designs by maker and year (WaxDesigns), drawn by cardface.js.
//
// Permissions (Tim, 2026-11-28): Topps / Fanatics Collectibles allow original Topps cards (and the brands Topps owns:
// Bowman, Play Ball, the 1951 Red and Blue Backs) to be reproduced in this private family app; The Upper Deck Company
// allows Upper Deck, Fleer, Ultra, Flair, SkyBox, SP, Collector's Choice, O-Pee-Chee and Goudey. The tobacco and candy
// sets before 1923 (Old Judge, T206, T205, T207, Cracker Jack, Sporting News M101, American Caramel) are in the public
// domain. Panini America (2026-11-29) allows Donruss, Score, Pinnacle, Select, Studio, Diamond Kings, Pacific,
// Sportflics and historical Leaf, the whole card as published. Upper Deck (2026-11-29) adds Diamond Stars (1934-36);
// Leaf Trading Cards (2026-11-29) allows 1948-49 Leaf and its modern releases. Never drawn here: Double Play, Berk Ross.
//
// A design is the card's layout drawn in boxes on a card 100 units wide and 140 tall (container units of the card):
//   {bg, ph: picture, L: [layers], bk: back, sure: 'a' | 'b' | 'c', note}
//   ph: {r: [x, y, w, h], s: shape (rect | rd | oval | circle | arch | curl | tv), b: frame (CSS box-shadow), f: filter
//        (bw | sep | tint | paint), bg: what shows round a picture that doesn't fill its window}
//   layers: ['box', x, y, w, h, style] a shape; ['tx', field, x, y, w, h, style] words; ['lg', x, y, w, h, style] the
//   team's logo for that season (or its name in lettering); ['mk', x, y, w, h, style] the maker's name in lettering;
//   ['sg', x, y, w, h, style] a signature; ['in', x, y, w, h, style] a second, closer look at the same picture.
//   fields: fn ln nm (first, last, whole name), tm (nickname), ct (city), ft (city and nickname), ps pf (position,
//   in full), yr (the card's year).
//   style: c color, bg background, f font, z size, al l|c|r, up uppercase, it italic, rot degrees, rd radius,
//   sh box-shadow, cp clip-path, ls letter-spacing, w weight, va t|c|b, o opacity, lh line height
//   Colors may name the team's: t1 t2 (its colors), i1 i2 (the ink that reads on each).
//   back: {st: cardboard, ink, hd: header, hi: header ink, bx: the stat box, pn: a panel (quiz | fact | cartoon),
//          fr: 1 for French and English headers (O-Pee-Chee)}
//   ['sv', x, y, w, h, svg, style] a drawn shape (V): pennants, banners, curved lettering (see V below)
//   ph.f may also be any CSS filter, the year's color grading of its photographs; spec.tex lays the card stock's look over
//   the whole face: 'grain' (old cardboard), 'dots' (a halftone screen), 'gloss' (a glossy coat), 'fade' (an old card
//   gone soft), or a list of them; spec.ink a CSS filter over the whole face (a set's printing: warm, washed, crisp)
//   sure: how sure the layout is from what could be checked: a the set's look as widely pictured, b the main parts,
//   c a fair guess at the year's look (see games/waxpack/designs-notes.txt).
//
// Kit features (cardface.js, 2026-11-29). Each is used only by a design that asks for it; nothing else changes.
//   The player cut out of his photo, onto a flat color (Topps 1954-58, Bowman 1949, Diamond Stars, Diamond Kings, 1993
//     Score, modern Leaf): P(x, y, w, h, {cut: true, bg: color, edge: 1, stroke: color | {c, w}, cf: filter}) or the
//     same keys on an inset, I(..., {cut: true, bg, ...}). cut may be an object of those keys too ({cut: {bg, edge}}).
//     bg: the window's color behind the figure (a token or a CSS background; 'solid', 'field' as for P's bg);
//     edge: px the figure's edge is pulled in against a halo (0 to 8, 1 by default); stroke: an outline round the figure
//     (w in cqw, 1 by default: 1956 Topps, Diamond Kings); cf: any CSS filter on the cut figure, e.g. a drop shadow.
//     The cut runs on the device in a worker (cutout/cut-worker.js), once a picture, cached by its address; until it
//     comes, and for a picture it can't cut (a team photo, a crowd, a faded print), the photo shows uncut in a soft
//     vignette of the window's color. The figure stays where the uncut photo had it (same object-position), so place
//     the window as for the photo.
//   Zoom and place the main photo: P(..., {pos: '50% 20%', zm: 1.6, zo}) as on an inset: pos the photo's place in its
//     window (object-position; kept when the real photo arrives), zm a scale about 50% 20% (or about zo).
//   Soft edges: feather: cqw of fade at every edge, or {l, r, t, b} (a circle or oval window fades round its rim), on
//     P(...) or I(...): a second picture painted into the scene rather than boxed (Topps 1954-56, 1960).
//   Torn edges: P(..., {torn: 'b'}): the sides torn like paper ('b', 'tb', 'lrtb'), or {s, d: depth cqw (2.5), n: teeth
//     a side (26), seed}; one tear for every card of a year (1995 Topps).
//   The card's real shape: spec.cw: the card's width when it is 140 tall (1951 Topps 109, 1948-50 Bowman 115, 1952
//     Bowman 92). The design is laid out on cw by 140 units and drawn centered and as large as the frame allows, the
//     frame clear round it (cw over 100 shrinks it to the frame's width). Not with hz.
//   Letters in turn: T(field, ..., {alt: ['#c8102e', '#1f4e9a'], altBy: 'w'}): the inks letter by letter, spaces
//     skipped (1960 Topps names), or word by word with altBy 'w'. Tokens work (t1, pk.fr).
//   Spread to width: T(field, ..., {jw: 1}): a short word spread across the box with letter spacing, a long one
//     squeezed (1964 and 1967 Topps team names); centered unless al says otherwise.
//   More fields (T, and {..} in a V shape; capitals as with the others): lo (last name without its suffix), sx (the
//     suffix: Jr., Sr., II), ln1 (the last name without its first letter, for a drop capital), ln0 (its first letter), fn0 (the first name's first letter, for initials),
//     fL "Jackie ROBINSON" (first as written, last in capitals), Fl "BROOKS Robinson", as 'All-Star' on an All-Star card
//     and rc 'Rookie' on a rookie's (else empty, and the layer is left off).
//   Suffixes: spec.sfx 'plain' ("Griffey Jr."), 'comma' ("Ripken, Jr.") or 'none'; by default as the name has it. A
//     suffix comes from the card (c.sfx), the database (pl.sfx or pl.sx) or the end of the name; ln and nm carry it.
//   The position as the set worded it: spec.pos (the design) or a layer's pm (that layer, over spec.pos): a preset,
//     'of' (OF for every outfielder, 'Outfield' in full), 'ord' (OF; '1st Base', '2nd Base', '3rd Base', 'Shortstop',
//     'Outfield', 'Pitcher', 'Catcher', 'Des. Hitter'), 'abbr' ('1st B.', '2nd B.', '3rd B.', 'S.S.', 'O.F.', 'C.', 'P.';
//     the ord words in full), 'full' (the data's own); or a map {P: 'PITCHER', OF: 'OUTFIELD', SS: ['SS', 'shortstop']}
//     (a value for both ps and pf, or [ps, pf]; LF, CF and RF fall back to OF), or both: {base: 'ord', '2B': '2nd base'}.
//     Case is the field's (PS, PF) or the layer's (up, lo). It reaches {PS} {pf} in shapes too, so a set's word for a
//     position no longer needs one <text> per position.
//   Flags: the card root has .is-as (All-Star), .is-rc (a rookie: c.rk, or a card whose season is his first in the
//     majors) and .is-rb (record breaker); any layer's style may say when: 'as' | 'rc' | 'rb' | '!as' | '!rc' | '!rb'
//     and is left off the other cards. The Topps All-Star Rookie team (asrookie.js, WaxASR {season: [pid, ...]}): when:
//     'asr' (or '!asr'), .is-asr on the root and the field asr, the season he made the team (the card's season, c.sy or
//     the year before the card's), empty otherwise; no WaxASR loaded is no one on the team.
//   Palettes by team: spec.pal and spec.pal2 may be a map {ATL: value, ..., _: the other clubs' value (or a list, picked
//     by team as the arrays are)} alongside the arrays. A value is one color, or named inks {fr: '#e0482b', ex:
//     '#b8e04a'}: pk.fr, pk2.ex in a style's colors, {pk.fr} in a V shape; pk alone is the first named ink (or its _).
//   The team's name split at its first letter: tm0 (the first letter), tm1 (the rest), as ln0 and ln1 split the last
//     name (TM0, TM1 in capitals; in T and in a V shape).
//   Runs in one line: T('{TM0}{TM1}', ..., {rz: [1.5]}): a T whose field is several fields in braces (words between
//     them kept as written) sets each as a run of its own, rz each run's size in ems (1 the layer's size): a raised
//     first letter (1990 Topps team names).
//   Keyline and drop on lettering: T(..., {kl: {w: cqw, c: color}, ts: a CSS text shadow}): an outline round the
//     letters, drawn under the fill, and a shadow ('.35cqw .35cqw 0 #111', a hard drop) (1990 Topps).
//   A disc under each letter: T(field, ..., {disc: {c: [inks in turn], d: the disc, w: the letter's cell, in ems
//     (1.38, 1.4)}}): every letter in a cell of its own over a disc, the inks in turn letter by letter, a space half a
//     cell with no disc (2008 Topps team names). {disc: ['t1', 't2']} is the same with the default sizes.
//   A mark in one flat ink: G(..., {tint: '#fff', lf: a CSS filter on the mark}): the team's mark drawn as a flat
//     shape of that ink (its own colors and the white halo dropped), lf its shadow (2019 Topps' white cap mark).
(function (root) {
  var D = {}, BR = {};
  function P(x, y, w, h, o) { return Object.assign({ r: [x, y, w, h] }, o || {}); }
  function B(x, y, w, h, s) { return ['box', x, y, w, h, s || {}]; }
  function T(v, x, y, w, h, s) { return ['tx', v, x, y, w, h, s || {}]; }
  function G(x, y, w, h, s) { return ['lg', x, y, w, h, s || {}]; }
  function K(x, y, w, h, s) { return ['mk', x, y, w, h, s || {}]; }
  function S(x, y, w, h, s) { return ['sg', x, y, w, h, s || {}]; }
  function I(x, y, w, h, s) { return ['in', x, y, w, h, s || {}]; }
  // a drawn shape (a pennant, a banner, a ribbon, lettering on a curve): an SVG whose {t1} {t2} {i1} {i2} are the team's
  // colors and inks and {NM} {FN} {LN} {nm} {fn} {ln} {TM} {tm} {CT} {ct} {FT} {ft} {PS} {PF} {pf} {YR} the card's words
  // (capitals for upper case), drawn to fill the box
  function V(x, y, w, h, svg, s) { return ['sv', x, y, w, h, fitWords(svg), s || {}]; }
  // a card's words in a drawn shape never run past the shape: a line of a name, a team or a position given no room of its
  // own (data-fit) gets the room from where it stands to the shape's edge (cardface.js closes it up, sets it smaller and
  // only then condenses it to that room); words along a path get the path's length. Words turned on the card (a rotate)
  // keep their own.
  var FITF = /\{(NM|FN|LN|TM|CT|FT|PS|PF|LO|SX|nm|fn|ln|tm|ct|ft|ps|pf|lo|fL|Fl)\}/;
  function fitWords(svg) {
    svg = String(svg);
    var vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)/.exec(svg); if (!vb) return svg;
    var W = +vb[1];
    svg = svg.replace(/<textPath\b([^>]*)>([^<]*)<\/textPath>/g, function (m, at, body) { return /data-fit/.test(at) || !FITF.test(body) ? m : '<textPath' + at + ' data-fit="path">' + body + '</textPath>'; });
    return svg.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/g, function (m, at, body) {
      if (/data-fit|textLength|rotate|matrix|skew|clip-path/.test(at) || /<textPath|data-fit|<tspan[^>]*\s(x|y|dy)=/.test(body) || !FITF.test(body)) return m;
      var xm = /\bx="([-\d.]+)"/.exec(at), x = xm ? +xm[1] : 0, an = /text-anchor[=:]\s*"?(middle|end)/.exec(at), sc = /scale\(([\d.]+)/.exec(at), k = sc ? +sc[1] : 1;
      var room = an && an[1] === 'end' ? x : an ? 2 * Math.min(x, W - x) : W - x;
      if (/transform="translate\(([-\d.]+)/.test(at)) { var tx0 = +/transform="translate\(([-\d.]+)/.exec(at)[1]; room = an && an[1] === 'end' ? tx0 + x * k : an ? 2 * Math.min(tx0 + x * k, W - tx0 - x * k) : W - tx0 - x * k; room /= k; }
      if (!(room > 1)) return m;
      return '<text' + at + ' data-fit="' + (room - .4).toFixed(1) + '">' + body + '</text>';
    });
  }
  function def(brand, years, spec) {
    (Array.isArray(years) ? years : [years]).forEach(function (y) { if (!D[brand + ':' + y]) (BR[brand] = BR[brand] || []).push(y); D[brand + ':' + y] = spec; });
  }
  function range(a, b) { var o = []; for (var y = a; y <= b; y++) o.push(y); return o; }
  // ── Players drawn as the cards printed them: solid figures in true proportion, traced from photographs of
  // ballplayers in each pose (the game's own anonymous player photos, cut out and traced to a path; 2026-11-30, they took
  // the place of figures drawn as sticks). [width, height, path] in the figure's own units, y down, standing on its foot.
  //   bat: a righty in his stance, the bat up; swing: a righty through his swing; pitch: a righty striding into his
  //   delivery; catch: a catcher in his crouch; field: an infielder down for a grounder; throw: an infielder throwing;
  //   first: a first baseman stretching; reach: an outfielder reaching up for the ball; run: a runner
  var SIL = {
    bat: [159, 224, 'M73 4C72 7 73 10 78 13C80 14 108 42 108 43C108 44 104 43 103 41C102 40 101 40 100 40C97 41 98 44 100 44C102 44 104 46 104 48C104 50 103 50 99 50C97 49 94 49 94 48C93 48 94 42 95 38C96 35 96 35 93 32C84 25 71 26 69 34C69 37 67 39 62 42C61 43 61 43 64 44C69 47 68 53 63 59C57 64 56 72 60 84C63 92 62 99 59 103C58 105 57 107 57 107C57 110 52 122 48 128C46 132 43 137 41 141C40 145 38 149 36 151C35 152 34 153 34 154C34 154 32 156 30 158C26 162 21 171 21 174C21 178 13 197 10 200C8 202 7 204 7 205C7 206 6 208 5 209C3 211 2 213 2 217L2 221 6 221C13 220 18 214 21 205C23 197 30 186 35 181C37 179 40 175 42 172C45 167 49 161 51 161C51 161 52 160 53 158C55 155 74 138 77 137C79 136 81 136 83 137C86 138 100 152 106 159C108 161 111 165 113 167C115 168 118 173 119 177C121 182 124 185 125 186C128 188 136 199 138 207C144 222 144 222 152 222C158 221 159 219 155 213C153 211 152 209 152 208C152 208 151 206 150 205C148 203 144 194 139 176C138 173 136 169 134 167C126 156 124 151 121 144C120 140 117 134 115 130C103 109 103 95 115 82C123 74 122 74 130 77C141 81 148 78 146 69C145 66 140 61 137 61C135 60 132 58 129 54C125 50 123 48 121 48C120 48 117 47 116 46C115 45 114 44 113 44C111 45 110 43 108 39C103 28 80 2 76 2C75 2 74 3 73 4'],
    swing: [165, 224, 'M54 4C48 7 46 10 47 18C47 22 48 25 49 27C50 29 50 30 46 37C40 50 40 54 44 67C46 73 48 79 48 80C48 81 49 83 50 84C50 86 51 88 51 90C51 91 52 93 53 93C54 95 54 96 52 100C50 105 50 116 53 122C55 128 55 129 54 146L54 159 50 160C48 161 44 163 42 164C38 165 34 167 30 172C21 180 18 182 14 182C7 182 2 191 2 201C2 208 9 212 12 206C13 205 15 203 16 201C17 200 19 196 21 193C24 188 25 187 28 187C32 187 38 185 42 182C44 181 48 179 54 178C59 177 64 176 65 175C69 174 73 166 78 152C80 144 83 137 84 137C87 136 106 158 109 166C112 175 114 180 118 184C128 194 131 201 131 210C131 220 132 221 149 222C162 222 164 220 155 214C147 208 140 196 136 185C134 176 129 164 127 161C126 159 124 155 123 153C123 150 120 144 118 140C116 136 114 133 114 132C114 127 103 109 96 102C94 100 90 92 90 90C90 88 94 88 102 90C110 91 111 91 113 90C115 87 120 89 125 94C128 96 130 97 132 97C136 96 137 97 144 114C151 127 153 130 157 130C167 130 163 121 146 103C143 99 141 97 141 96C140 92 140 91 140 89C139 88 138 87 136 87C134 86 133 83 136 83C139 83 137 79 130 72C126 68 122 64 121 61C119 59 114 54 110 51C102 44 101 42 101 39C101 38 100 37 98 36C93 34 84 25 83 22C83 21 81 19 79 17C76 15 74 12 73 10C69 3 61 0 54 4'],
    pitch: [163, 224, 'M42 6C37 11 36 12 34 20C31 33 29 38 28 41C26 43 26 53 27 60C28 67 38 74 49 76C56 78 61 81 62 85C63 90 63 100 61 104C60 108 60 110 61 111C62 113 62 114 60 115C57 118 55 121 52 130C51 134 48 140 45 144C42 147 39 153 37 156C33 164 29 167 22 168C18 169 13 170 9 172C2 175 1 178 3 184L4 188 9 188C12 187 19 187 24 186C36 185 37 185 53 170C69 154 84 146 89 149C91 149 95 150 100 150C114 150 119 153 123 166C124 169 126 175 128 179C134 190 136 203 134 209C132 217 133 219 141 220C144 220 149 221 151 221C155 223 161 221 161 219C161 218 161 217 160 217C159 217 150 209 150 208C150 207 151 207 152 207C156 208 155 206 150 204C148 203 146 202 146 201C146 193 141 160 139 155C133 141 132 141 112 130C101 125 101 125 104 122C105 121 106 120 106 119C106 118 106 117 107 116C107 115 109 112 110 109C111 103 116 95 118 95C119 95 121 100 121 104C121 113 138 129 147 127C155 125 155 97 146 86C145 85 144 82 144 80C144 77 143 76 139 74C137 72 133 69 132 68C127 64 123 62 118 61C114 61 104 57 104 56C104 56 105 54 105 52C106 49 107 46 107 44C107 42 108 41 111 39C117 35 114 27 107 28C105 29 104 28 101 26C99 23 98 23 95 24C84 25 80 33 84 47C85 53 85 58 83 58C78 58 47 56 44 56C42 55 41 48 41 38C41 25 42 22 49 16C55 10 56 7 53 4C50 1 47 2 42 6'],
    catch: [180, 224, 'M98 3C97 3 95 5 94 6C93 8 91 9 89 9C76 9 65 23 67 36C67 39 67 40 64 43C62 45 61 47 61 49C61 52 60 53 55 54C46 57 36 65 31 72C29 76 25 82 22 87C16 97 11 107 11 110C11 112 10 114 9 116C3 125 0 153 5 163C10 174 19 179 30 179C39 179 41 180 37 183C36 184 35 186 34 188C33 189 30 193 26 197C16 209 16 214 29 219C39 223 58 221 60 216C61 214 62 214 77 215C93 215 108 213 110 211C112 210 111 207 108 206C107 206 104 204 102 202C99 200 96 198 95 197C93 196 95 194 109 179C116 171 120 165 123 160C124 159 126 155 129 151C141 136 140 122 126 116C124 115 122 113 122 113C122 110 160 111 163 114C168 118 170 118 174 114L178 110 178 97C178 86 178 85 177 86C176 87 175 88 175 90C175 96 173 96 153 91C145 89 137 87 136 87C132 87 118 82 115 79C113 78 111 77 111 77C111 77 109 76 107 74C104 71 103 67 105 67C105 67 106 66 106 65C110 50 112 49 123 47C131 46 133 45 130 43C128 40 128 40 129 35C131 27 126 13 121 13C119 13 119 13 119 10C119 5 118 4 109 3C102 2 101 2 98 3M57 204C56 208 57 211 61 212C64 213 65 212 62 209C60 206 59 205 60 203C62 198 59 199 57 204'],
    field: [222, 224, 'M127 3C120 5 117 7 115 13C114 19 111 22 109 22C109 22 107 23 106 25C103 27 103 28 90 28C73 29 68 30 54 40C42 48 22 66 20 70C18 73 16 82 16 89C16 93 20 102 28 112C37 122 37 123 32 131C27 136 24 142 21 156C19 162 17 170 16 174C15 178 14 181 14 182C14 183 12 188 9 193C-2 217 -1 219 21 220C38 220 39 219 36 211C35 209 33 205 31 204C27 199 27 197 30 187C34 178 39 170 45 162C47 160 49 155 51 152C53 146 59 137 61 135C62 134 63 133 64 131C64 130 65 128 66 127C66 125 67 122 68 119C70 111 72 110 75 117C76 119 80 125 84 130C88 136 93 142 94 144C97 148 108 158 110 158C110 158 112 160 115 162C118 165 122 167 125 168L131 170 135 168C141 165 142 165 144 170C146 174 146 177 142 179C138 181 136 187 136 195C136 204 137 207 146 215L152 221 161 221C171 222 175 222 176 218C179 214 182 212 184 213C189 216 216 217 218 214C221 212 220 209 216 205C214 203 212 201 212 199C212 198 211 197 209 196C208 195 205 193 203 192C200 191 198 189 197 188C195 188 193 184 191 181C188 175 187 171 181 153C180 148 178 142 176 140C175 138 173 133 172 130C171 127 169 124 169 124C169 124 168 122 167 121C166 118 164 115 160 112L155 107 156 98C157 93 158 87 159 85C162 74 160 64 153 55C148 48 148 46 155 46C160 46 161 44 158 37C155 31 155 31 156 23C158 11 156 8 143 4C136 2 134 2 127 3'],
    throw: [155, 224, 'M70 4C68 5 67 8 66 9C65 11 64 12 63 12C60 12 60 15 63 17C66 20 66 30 63 31C61 32 54 32 50 30C47 29 43 29 37 29C31 30 27 30 22 28C13 26 6 27 4 30C-1 35 4 44 11 43C15 42 21 44 23 48C24 49 25 50 26 50C27 51 30 51 32 52C42 55 44 62 44 99C43 132 46 157 51 167C53 171 60 178 65 180C68 182 69 188 67 191C65 193 65 208 66 210C70 213 78 206 78 200C78 195 80 189 81 189C86 191 84 204 79 213C77 217 75 221 76 221C76 222 92 222 95 221C98 219 99 215 96 208C94 202 94 199 94 183L94 165 91 158C88 150 86 141 88 134C91 122 92 101 90 94C89 91 89 90 90 89C90 88 91 85 91 83C91 78 93 76 96 76C98 76 112 89 114 92C115 94 127 105 131 108C133 110 134 110 134 121C134 131 135 132 137 132C138 132 140 133 142 134C145 137 147 135 150 129C151 127 152 124 152 124C155 120 150 108 143 105C139 103 139 103 127 83C126 81 124 79 123 78C122 77 119 74 117 70C109 55 99 44 89 40C84 37 83 36 86 31C89 25 91 14 90 11C87 3 75 -1 70 4'],
    first: [225, 224, 'M114 4C110 6 106 11 106 15C106 19 99 24 88 26C76 29 70 31 61 37C44 47 31 59 22 71C20 74 16 79 13 82C10 86 7 91 5 95L2 101 2 134C2 151 2 166 3 166C3 166 7 162 11 157C26 140 37 130 43 130C47 130 85 141 91 144C96 147 105 158 105 161C105 164 113 173 124 183C140 198 142 201 143 211C144 219 145 222 148 221C148 220 150 221 151 221C153 222 154 222 156 221C159 219 164 218 167 220C168 221 188 218 191 216C195 214 189 208 183 208C180 208 178 207 174 203C170 200 168 199 165 198C158 198 148 186 138 168C137 165 132 158 129 153C120 139 118 134 118 130C120 125 112 115 104 111C100 110 87 97 87 94C87 94 88 93 89 92C90 91 95 86 99 80L108 70 115 70C122 70 135 73 152 79C157 81 164 83 168 84C181 86 187 89 195 96C199 100 203 105 204 106C206 109 211 110 215 108C218 106 223 98 223 95C223 89 209 75 200 71C197 70 196 71 193 74C188 78 184 78 170 70C165 67 156 63 149 60C133 54 130 51 133 45C133 43 135 39 136 37C137 35 138 31 138 30C138 26 138 26 143 26C148 26 148 25 145 23C140 20 139 18 139 14C139 8 137 6 131 4C123 2 118 2 114 4'],
    reach: [127, 224, 'M102 4C101 6 100 10 100 21C100 30 100 37 99 39C98 40 97 44 96 47C94 56 91 57 77 58C69 59 68 58 71 54C73 52 73 51 72 47C71 42 71 41 72 39C75 34 73 32 67 34C66 34 63 34 61 33C50 30 41 42 48 51C51 56 51 56 43 59C36 62 31 66 30 70C29 71 28 74 27 75C26 77 24 81 22 85C19 93 20 93 26 98C31 100 31 102 28 106C21 113 17 127 15 146C14 155 13 158 11 160C5 167 1 191 4 197C8 205 12 200 14 186C15 175 15 175 21 171C26 167 31 158 34 145C35 143 35 143 36 144C38 147 37 166 34 172C33 174 32 179 31 183C31 189 27 199 23 209C19 219 21 222 29 222C35 222 37 220 35 216C32 211 34 204 40 193C47 181 49 175 49 171C49 168 52 159 55 151C60 140 64 123 62 118C62 117 63 115 64 112C68 106 71 101 73 93C77 83 78 81 85 76C88 75 90 72 91 71C92 70 94 68 97 66C103 62 107 53 107 41C107 34 108 32 111 30C113 30 115 27 117 22C120 18 122 13 123 12C128 8 125 5 115 3C106 1 104 2 102 4'],
    run: [159, 224, 'M106 3C97 6 93 13 93 22C93 26 92 29 92 30C90 32 81 34 72 34C65 34 59 35 56 38C54 39 46 43 44 43C44 43 42 44 40 45C39 47 36 48 34 48C25 50 11 74 8 92C7 94 6 99 4 102C1 110 1 115 7 120L11 124 15 120C17 118 18 115 19 114C19 113 19 111 20 110C20 110 20 107 19 104C18 99 21 89 25 85C26 83 27 81 28 80C31 74 44 66 47 68C48 69 45 78 42 81C38 85 33 97 32 103C32 110 33 115 41 132C48 147 48 147 42 149C40 150 37 152 36 153C31 160 26 165 20 167C13 169 11 171 9 178C8 182 6 186 5 188C1 197 7 213 14 211C15 211 17 213 18 218L19 222 26 222L34 222 35 218C36 215 36 214 33 212C31 208 31 203 33 200C34 199 40 196 47 193C61 186 70 180 71 177C71 175 75 169 78 162C86 145 88 138 91 127C96 104 96 104 106 97C108 95 114 90 118 85C123 81 126 77 127 78C137 89 140 107 132 105C129 105 122 106 120 108C118 110 118 110 120 114C123 122 130 123 144 118C147 117 154 109 155 105C160 94 149 59 137 47C134 43 133 42 133 37L132 32 138 30C144 27 144 26 139 24C135 22 134 21 133 17C131 5 118 -1 106 3']
  };
  // fig(kind, x, y, w, h, o): the figure as SVG, as large as fits the box (x, y, w, h in the drawing's own units),
  // standing on the box's foot, centered across it (al: 'l' | 'r'); o.c its fill, o.flip faces the other way, o.sw an
  // outline of that width (in the drawing's units) in o.sc, drawn under the fill so the figure keeps its size
  function fig(k, x, y, w, h, o) {
    var f = SIL[k] || SIL.bat; o = o || {};
    var s = Math.min(w / f[0], h / f[1]), fw = f[0] * s, tx = x + (o.al === 'l' ? 0 : o.al === 'r' ? w - fw : (w - fw) / 2), ty = y + h - f[1] * s;
    var tr = 'translate(' + (o.flip ? tx + fw : tx).toFixed(2) + ' ' + ty.toFixed(2) + ') scale(' + (o.flip ? -s : s).toFixed(4) + ' ' + s.toFixed(4) + ')';
    var ol = o.sw ? '<path d="' + f[2] + '" fill="' + (o.sc || '#111') + '" stroke="' + (o.sc || '#111') + '" stroke-width="' + (2 * o.sw / s).toFixed(2) + '" stroke-linejoin="round"/>' : '';
    return '<g transform="' + tr + '">' + ol + '<path d="' + f[2] + '" fill="' + (o.c || '#111') + '" stroke="none"/></g>';
  }
  var WH = '#fbfaf6', CREAM = '#efe6cc', GRAY = '#cfcac0';
  var BK = { early: { st: '#cdc6b4', ink: '#222', hd: '#b3261e', hi: '#fff', bx: '#e8e0cc' },
    gray: { st: '#c9c1ad', ink: '#1f1f1f', hd: '#2f6b3a', hi: '#fff', bx: '#ece4cf' },
    white: { st: '#f4f2ec', ink: '#1b1b1b', hd: 't1', hi: 'i1', bx: '#ffffff' } };
  function bk(base, o) { return Object.assign({}, BK[base], o || {}); }

  // ── Topps ──────────────────────────────────────────────────────────────────────────────────────────────────
  // 1951: the Red Backs and Blue Backs, small game cards: the photograph in a diamond on a card quartered in color
  // (the play printed in two corners is left out: the game keeps its own plays)
  def('topps', 1951, [
    { bg: 'linear-gradient(135deg,#f6d33c 0 50%,#fbf6e6 50% 100%)', ph: P(5, 6, 90, 94, { s: 'diamond', f: 'bw', b: '0 0 0 1.2cqw #c8352b' }),
      L: [B(0, 0, 100, 140, { bg: 'linear-gradient(135deg,transparent 0 62%,#c8352b 62% 64%,transparent 64%)' }),
        T('fn', 6, 104, 54, 7, { f: 'blk', z: 5, c: '#111', up: 1 }), T('LN', 6, 110, 54, 10, { f: 'blk', z: 7.4, c: '#111' }),
        T('ft', 6, 121, 60, 7, { f: 'cond', z: 4.6, c: '#c8352b', up: 1 }), T('ps', 70, 121, 26, 7, { f: 'cond', z: 4.6, c: '#111', up: 1, al: 'r' })],
      bk: bk('early', { st: '#b3261e', ink: '#fff', hd: '#fff', hi: '#b3261e', bx: '#d84a3a', pn: 'fact' }), sure: 'a', note: 'Red Backs' },
    { bg: 'linear-gradient(135deg,#f6d33c 0 50%,#fbf6e6 50% 100%)', ph: P(5, 6, 90, 94, { s: 'diamond', f: 'bw', b: '0 0 0 1.2cqw #1f4e9a' }),
      L: [B(0, 0, 100, 140, { bg: 'linear-gradient(135deg,transparent 0 62%,#1f4e9a 62% 64%,transparent 64%)' }),
        T('fn', 6, 104, 54, 7, { f: 'blk', z: 5, c: '#111', up: 1 }), T('LN', 6, 110, 54, 10, { f: 'blk', z: 7.4, c: '#111' }),
        T('ft', 6, 121, 60, 7, { f: 'cond', z: 4.6, c: '#1f4e9a', up: 1 }), T('ps', 70, 121, 26, 7, { f: 'cond', z: 4.6, c: '#111', up: 1, al: 'r' })],
      bk: bk('early', { st: '#1f4e9a', ink: '#fff', hd: '#fff', hi: '#1f4e9a', bx: '#3d6cb8', pn: 'fact' }), sure: 'a', note: 'Blue Backs' }
  ]);
  // 1952: the colored portrait to a thin cream edge, the team's mark in a box at the lower left, the name in a
  // panel with stars at its corners and the signature under it
  var STAR = 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)';
  def('topps', 1952, { bg: '#e9dfc6', ph: P(3, 3, 94, 134, { f: 'paint' }),
    L: [B(5, 106, 24, 26, { bg: '#f4ecd6', sh: '0 0 0 .6cqw #2a2015' }), G(7, 108, 20, 22),
      B(31, 116, 64, 20, { bg: '#f4ecd6', sh: 'inset 0 0 0 .5cqw #2a2015' }), B(32.5, 117, 3, 3, { bg: '#c8352b', cp: STAR }), B(90.5, 117, 3, 3, { bg: '#c8352b', cp: STAR }),
      T('NM', 36, 117, 54, 8, { f: 'blk', z: 5.4, c: '#1d1d1d', al: 'c' }), S(34, 124, 58, 11, { c: '#1d1d1d', z: 8 })],
    bk: bk('early', { pn: 'fact' }), sure: 'a' });
  // 1953: the painted portrait to a thin white edge; the team's mark on a diamond and the name in a black panel along
  // the foot, the position and the team in italic under the name
  def('topps', 1953, { bg: WH, ph: P(3, 3, 94, 134, { f: 'paint' }),
    L: [B(5, 106, 20, 20, { bg: 't1', rot: 45, sh: '0 0 0 .6cqw #fff' }), G(7, 108, 16, 16),
      B(24, 116, 73, 21, { bg: '#111' }), T('nm', 27, 117, 67, 10, { f: 'blk', z: 7, c: '#fff' }),
      T('pf', 27, 128, 28, 7, { f: 'cond', z: 4.4, c: '#f2c84b', it: 1 }), T('FT', 50, 128, 44, 7, { f: 'cond', z: 4.4, c: '#f2c84b', al: 'r' })],
    bk: bk('early', { pn: 'quiz' }), sure: 'a', note: 'painted fronts' });
  // 1954: a solid color card, the name in white across the top beside the team's mark, a large portrait with the
  // signature, and a small action picture
  def('topps', 1954, { bg: 'solid', ph: P(3, 22, 94, 115, { f: 'tint', bg: 'solid' }),
    L: [G(3, 2, 17, 18), T('NM', 22, 3, 74, 9, { f: 'blk', z: 7, c: '#fff' }), T('pf', 22, 12, 22, 7, { f: 'cond', z: 4.6, c: '#fff', it: 1 }),
      T('FT', 44, 12, 52, 7, { f: 'blk', z: 4.8, c: '#fff', al: 'r' }), I(62, 22, 34, 48, { f: 'tint', sh: '0 0 0 .6cqw rgba(255,255,255,.7)' }),
      S(30, 116, 66, 16, { c: '#1d1d1d', z: 10 })],
    bk: bk('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a' });
  // 1955: a portrait and an action picture on one color, the name, position and team in a white band along the foot,
  // the team's mark on a diamond at the upper right (a horizontal card, drawn upright)
  def('topps', 1955, { hz: 1, bg: 'field', ph: P(3, 3, 74, 82, { f: 'paint', bg: 'field' }),
    L: [I(80, 6, 40, 72, { f: 'paint', bg: 'field' }), B(112, 5, 20, 20, { bg: '#c8352b', rot: 45, sh: '0 0 0 .6cqw #fff' }), G(114, 7, 16, 16),
      S(72, 60, 62, 16, { c: '#1d1d1d', z: 8 }),
      B(3, 85, 134, 12, { bg: '#fff' }), T('NM', 6, 86, 50, 10, { f: 'blk', z: 5.4, c: '#1f6e4a' }), T('pf', 57, 86, 20, 10, { f: 'cond', z: 4.6, c: '#c8352b', it: 1 }),
      T('FT', 77, 86, 57, 10, { f: 'blk', z: 4.8, c: '#1f4e9a', al: 'r' })],
    bk: bk('gray', { hd: '#3a6f9b', pn: 'cartoon' }), sure: 'a', note: 'printed sideways: a portrait, the player in action at the right, the team diamond at the top right' });
  // 1956: the action scene across the card, the portrait large at the right, the name on a colored tab at the top left
  // with the position and team on a white bar under it (printed sideways)
  def('topps', 1956, { hz: 1, bg: WH, ph: P(3, 3, 134, 94, { f: 'paint', b: '0 0 0 .5cqw #fff' }),
    L: [I(66, 3, 71, 94, { f: 'paint' }), B(5, 6, 60, 9, { bg: 't1' }), T('NM', 7, 6, 56, 9, { f: 'blk', z: 5.2, c: 'i1', up: 1 }), B(5, 15, 60, 8, { bg: '#fff' }),
      T('pf', 7, 15, 18, 8, { f: 'cond', z: 4.4, c: '#c8352b', it: 1 }), T('FT', 25, 15, 38, 8, { f: 'blk', z: 4.4, c: '#1f4e9a', up: 1 })],
    bk: bk('gray', { pn: 'cartoon' }), sure: 'a', note: 'printed sideways' });
  // 1957: the first full-color photographs, to a white edge, with the name and team lettered on the photograph
  def('topps', 1957, { bg: WH, ph: P(4, 4, 92, 132, {}),
    L: [B(4, 112, 92, 24, { bg: 'linear-gradient(0deg,rgba(0,0,0,.35),transparent)' }),
      T('FN', 7, 118, 30, 8, { f: 'blk', z: 6, c: 't2', sh: 1 }), T('ln', 37, 118, 56, 8, { f: 'blk', z: 6.6, c: 't2', sh: 1 }),
      T('FT', 7, 127, 64, 7, { f: 'blk', z: 4.6, c: 't1', sh: 2 }), T('ps', 70, 127, 23, 7, { f: 'blk', z: 4.6, c: 't1', al: 'r', sh: 2 })],
    bk: bk('gray', { hd: '#24467a' }), sure: 'a' });
  // 1958: the player on a plain color, the name across the top in white, the position and team in a band along the
  // foot, the team's mark at the lower right
  def('topps', 1958, { bg: 'solid', ph: P(4, 18, 92, 104, { f: 'tint', bg: 'solid' }),
    L: [T('nm', 5, 4, 90, 13, { f: 'pag', z: 9, c: '#fff', al: 'c' }), G(74, 98, 22, 22),
      B(4, 124, 92, 12, { bg: '#c8352b' }), T('PF', 6, 124, 30, 12, { f: 'blk', z: 4.6, c: '#fff' }), T('FT', 36, 124, 58, 12, { f: 'blk', z: 4.8, c: '#f6d33c', al: 'r' })],
    bk: bk('gray', { hd: '#c25a1f' }), sure: 'a', note: 'real cards set the player on a plain color, which a photograph here can only approach' });
  // 1959: the player in a circle on a pastel card, the name across the top in lowercase, the signature in the circle,
  // the team's mark at the lower left, the team and position at the lower right
  def('topps', 1959, { bg: 'field', ph: P(4, 16, 92, 92, { s: 'circle', b: '0 0 0 1cqw #fff' }),
    L: [T('nm', 6, 3, 88, 12, { f: 'blk', z: 9, c: '#1d1d1d', w: 600, lo: 1 }), S(12, 92, 76, 14, { c: '#1d1d1d', z: 10 }),
      G(5, 112, 20, 20), T('FT', 26, 116, 70, 8, { f: 'blk', z: 5, c: '#1d1d1d', al: 'r' }), T('PF', 26, 124, 70, 7, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r' })],
    bk: bk('gray', { hd: '#a23a2d', pn: 'quiz' }), sure: 'a' });
  // 1960: a color portrait with a black-and-white action picture, the name in large letters on a colored band along
  // the foot with the team and position under it, the team's mark on the band (a horizontal card, drawn upright)
  def('topps', 1960, { hz: 1, bg: WH, ph: P(40, 3, 97, 79, {}),
    L: [B(3, 3, 35, 79, { bg: 't1' }), I(6, 6, 29, 54, { f: 'bw', sh: '0 0 0 .5cqw #fff' }), G(7, 63, 26, 16),
      B(3, 82, 134, 15, { bg: 't2' }), T('NM', 3, 82, 134, 9, { f: 'blk', z: 7, c: '#f6d33c', al: 'c', up: 1, ls: '.08em' }),
      T('FT', 8, 90, 70, 7, { f: 'cond', z: 4.2, c: '#fff', up: 1 }), T('PF', 80, 90, 52, 7, { f: 'cond', z: 4.2, c: '#fff', al: 'r', up: 1 })],
    bk: bk('gray', { hd: '#2f6b3a', pn: 'cartoon' }), sure: 'a', note: 'printed sideways: the player in black and white on a colored panel at the left' });
  // 1961: the photograph to a white edge, the name and position on a colored band at the lower left, the team in a
  // box of its own at the lower right
  def('topps', 1961, { bg: WH, ph: P(4, 4, 92, 132, { b: '0 0 0 .4cqw #222' }),
    L: [B(5, 119, 62, 16, { bg: '#c8352b', sh: '0 0 0 .5cqw #111' }), T('NM', 7, 119, 58, 10, { f: 'blk', z: 6, c: '#fff', al: 'c' }), T('pf', 7, 128, 58, 6, { f: 'cond', z: 4.4, c: '#f6d33c', al: 'c' }),
      B(68, 119, 27, 16, { bg: '#f6d33c', sh: '0 0 0 .5cqw #111' }), T('ct', 69, 119, 25, 8, { f: 'cond', z: 4.4, c: '#c8352b', al: 'c' }), T('tm', 69, 126, 25, 8, { f: 'cond', z: 4.6, c: '#c8352b', al: 'c' })],
    bk: bk('gray', { hd: '#2f6b3a' }), sure: 'a' });
  // 1962: wood grain round the photograph, its lower right corner curled up, the name lettered small at the lower right
  def('topps', 1962, { bg: 'wood', ph: P(5, 5, 90, 126, { s: 'curl', b: '0 0 0 .6cqw #2a1a0c' }),
    L: [T('FN', 40, 108, 42, 7, { f: 'blk', z: 4.6, c: '#fff', al: 'r', sh: 1 }), T('LN', 40, 114, 42, 10, { f: 'blk', z: 7, c: '#fff', al: 'r', ls: '.12em', sh: 1 }),
      T('FT', 20, 124, 52, 6, { f: 'cond', z: 4.2, c: '#fff', al: 'r', sh: 1 }), T('ps', 72, 124, 10, 6, { f: 'cond', z: 4.2, c: '#fff', al: 'r', sh: 1 })],
    bk: bk('gray', { hd: '#7a3d8f' }), sure: 'a', note: 'wood grain' });
  // 1963: the photograph over a colored band holding the first name small and the last name large, a second picture
  // in a colored circle at the lower right
  def('topps', 1963, { bg: WH, ph: P(4, 4, 92, 108, {}),
    L: [B(4, 112, 92, 24, { bg: 't2' }), I(58, 96, 36, 36, { s: 'circle', sh: '0 0 0 1.2cqw t1' }), T('FN', 7, 113, 48, 6, { f: 'blk', z: 4.4, c: '#fff' }),
      T('LN', 7, 119, 50, 10, { f: 'blk', z: 9, c: '#fff' }), T('FT', 7, 129, 40, 6, { f: 'cond', z: 4.2, c: '#fff' }), T('ps', 44, 129, 12, 6, { f: 'cond', z: 4.2, c: '#fff', al: 'r' })],
    bk: bk('gray', { st: '#e9b9a7', hd: '#3a3a3a' }), sure: 'a' });
  // 1964: the team's name in large letters across the top, the photograph, the name and position on a dark band
  def('topps', 1964, { bg: WH, ph: P(4, 19, 92, 103, {}),
    L: [T('TM', 4, 2, 92, 17, { f: 'bung', z: 14, c: 't1', al: 'c' }), B(4, 122, 92, 14, { bg: '#1d1d1d' }),
      T('nm', 7, 122, 52, 14, { f: 'blk', z: 6, c: '#f6d33c' }), T('pf', 60, 122, 33, 14, { f: 'blk', z: 5.4, c: '#fff', al: 'r' })],
    bk: bk('gray', { st: '#d6c79a', hd: '#c04a2a', pn: 'quiz' }), sure: 'a' });
  // 1965: the photograph in a thick colored frame, a pennant with the team's name at the lower left, the position and
  // name at the lower right
  def('topps', 1965, { bg: 't2', ph: P(6, 5, 88, 110, { b: '0 0 0 1.2cqw #fff' }),
    L: [B(2, 106, 52, 22, { bg: '#f6d33c', cp: 'polygon(0 0,100% 30%,100% 70%,0 100%)', sh: '0 0 0 .5cqw #111' }), T('TM', 5, 109, 36, 16, { f: 'blk', z: 7.4, c: '#c8352b' }),
      T('PF', 48, 119, 46, 7, { f: 'blk', z: 4.6, c: '#fff', al: 'r' }), T('NM', 40, 126, 54, 10, { f: 'blk', z: 6.4, c: '#fff', al: 'r' })],
    bk: bk('gray', { hd: '#1e5f8b' }), sure: 'a' });
  // 1966: the team's name on a band across the upper left corner, the name and position on a colored strip at the foot
  def('topps', 1966, { bg: WH, ph: P(4, 4, 92, 118, {}),
    L: [B(-10, 13, 60, 11, { bg: 't2', rot: -45, sh: '0 0 0 .5cqw #111' }), T('TM', -6, 13, 52, 11, { f: 'blk', z: 6.6, c: 'i2', al: 'c', rot: -45 }),
      B(4, 122, 92, 14, { bg: 't2' }), T('NM', 7, 122, 56, 14, { f: 'blk', z: 6.6, c: 'i2' }), T('pf', 62, 122, 32, 14, { f: 'cond', z: 5, c: 'i2', al: 'r' })],
    bk: bk('gray', { hd: '#2b2b2b' }), sure: 'a' });
  // 1967: the photograph nearly to the edge, the name and position small at the top, the team's name large at the
  // foot, a signature
  def('topps', 1967, { bg: WH, ph: P(4, 4, 92, 132, {}),
    L: [T('NM', 7, 6, 62, 7, { f: 'blk', z: 5, c: '#fff', sh: 1 }), T('ps', 70, 6, 20, 7, { f: 'blk', z: 5, c: '#f6d33c', sh: 1 }),
      S(6, 84, 60, 18, { c: '#1d1d1d', z: 10 }), T('TM', 6, 115, 88, 19, { f: 'bung', z: 13, c: 't2', sh: 3 })],
    bk: bk('gray', { st: '#d1c3a2', hd: '#2a6b37' }), sure: 'a' });
  // 1968: burlap round a rounded photograph, the name lettered at the lower left, a circle with the position and team
  def('topps', 1968, { bg: 'burlap', ph: P(6, 6, 88, 112, { s: 'rd', b: '0 0 0 .8cqw #1d1d1d' }),
    L: [B(64, 106, 30, 30, { bg: 't1', rd: 50, sh: '0 0 0 .9cqw #fff' }), T('PF', 65, 112, 28, 7, { f: 'blk', z: 4, c: '#fff', al: 'c' }), T('TM', 65, 119, 28, 9, { f: 'blk', z: 6, c: '#fff', al: 'c' }),
      T('FN', 8, 119, 54, 7, { f: 'blk', z: 4.6, c: '#1d1d1d' }), T('LN', 8, 125, 54, 11, { f: 'blk', z: 8, c: '#c8352b' })],
    bk: bk('gray', { st: '#d9c88f', hd: '#7d3b2a' }), sure: 'a', note: 'burlap' });
  // 1969: the photograph with rounded corners, a circle at the upper right with the name and position, the team's
  // name large across the foot
  def('topps', 1969, { bg: WH, ph: P(4, 4, 92, 120, { s: 'rd', b: '0 0 0 .5cqw #1d1d1d' }),
    L: [B(64, 5, 30, 30, { bg: 't2', rd: 50, sh: '0 0 0 .6cqw #1d1d1d' }), T('FN', 65, 11, 28, 6, { f: 'blk', z: 4, c: 'i2', al: 'c' }), T('LN', 65, 17, 28, 8, { f: 'blk', z: 5.6, c: 'i2', al: 'c' }),
      T('pf', 65, 25, 28, 5, { f: 'cond', z: 3.8, c: 'i2', al: 'c' }), T('TM', 6, 118, 88, 18, { f: 'bung', z: 12, c: '#f6d33c', al: 'c', sh: 3 })],
    bk: bk('gray', { st: '#e7b4b9', hd: '#2b2b2b' }), sure: 'a' });
  // 1970: gray borders, the team's name in large letters over the top of the photograph, the name and position on a
  // white strip at the foot
  def('topps', 1970, { bg: '#8f9197', ph: P(6, 6, 88, 116, { b: '0 0 0 .7cqw #fff' }),
    L: [T('TM', 30, 7, 62, 14, { f: 'blk', z: 11, c: 't1', al: 'r', sh: 2 }), B(6, 124, 88, 11, { bg: '#fff' }),
      T('nm', 8, 124, 64, 11, { f: 'scr', z: 8, c: '#1d1d1d' }), T('PF', 70, 124, 22, 11, { f: 'blk', z: 4.6, c: 't1', al: 'r' })],
    bk: bk('gray', { st: '#cfd8e3', hd: '#1f3f78' }), sure: 'a', note: 'gray borders' });
  // 1971: black borders, the team's name in large colored letters at the top, the name and position under it, a
  // signature on the photograph
  def('topps', 1971, { bg: '#111', ph: P(6, 24, 88, 110, { b: '0 0 0 .5cqw #fff' }),
    L: [T('TM', 5, 2, 90, 13, { f: 'bung', z: 10, c: 'color-mix(in srgb,t1 55%,#fff)', al: 'c' }), T('nm', 6, 15, 56, 8, { f: 'blk', z: 5.6, c: '#f6d33c', lo: 1 }),
      T('pf', 62, 15, 32, 8, { f: 'blk', z: 5.4, c: '#fff', al: 'r', lo: 1 }), S(10, 114, 76, 16, { c: '#1d1d1d', z: 10 })],
    bk: bk('gray', { st: '#cdbf98', hd: '#111' }), sure: 'a', note: 'black borders' });
  // 1972: a tombstone arch inside a bright frame, the team's name in large colored letters across its top, the name on
  // a small plate at the foot
  def('topps', 1972, { bg: 't1', ph: P(9, 14, 82, 108, { s: 'arch', b: '0 0 0 1cqw #f6d33c' }),
    L: [T('TM', 4, 4, 92, 20, { f: 'bung', z: 13, c: 't2', al: 'c', sh: 3 }), B(20, 124, 60, 10, { bg: '#fff', rd: '3cqw', sh: '0 0 0 .6cqw #f6d33c' }),
      T('NM', 21, 124, 58, 10, { f: 'pag', z: 5, c: '#1d1d1d', al: 'c' })],
    bk: bk('gray', { st: '#dcd0a8', hd: '#2a63a5' }), sure: 'a', note: 'the arched frame and the team name in bright letters' });
  // 1973: the first name small and the last name large in color at the lower left, the team under them, a circle with
  // the position at the lower right
  def('topps', 1973, { bg: WH, ph: P(4, 4, 92, 108, {}),
    L: [B(72, 98, 24, 24, { bg: '#c8352b', rd: 50, sh: '0 0 0 .8cqw #fff' }), T('ps', 73, 105, 22, 10, { f: 'blk', z: 6, c: '#fff', al: 'c' }),
      T('FN', 5, 112, 60, 6, { f: 'blk', z: 4.6, c: 't1' }), T('LN', 5, 118, 60, 10, { f: 'blk', z: 8.6, c: 't1' }), T('FT', 5, 129, 64, 7, { f: 'blk', z: 4.4, c: '#1d1d1d' }),
      T('PF', 66, 129, 30, 7, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r' })],
    bk: bk('gray', { st: '#d0c3a0', hd: '#8a3b1d', pn: 'cartoon' }), sure: 'a' });
  // 1974: the city on a band at the top with the position, the photograph in a rounded frame, the name at the lower
  // left and the team's name on a pennant at the lower right
  def('topps', 1974, { bg: WH, ph: P(6, 15, 88, 104, { s: 'rd', b: '0 0 0 1cqw #f6d33c' }),
    L: [B(4, 4, 56, 10, { bg: 't1', cp: 'polygon(0 0,100% 0,88% 100%,0 100%)' }), T('CT', 6, 4, 48, 10, { f: 'blk', z: 5.6, c: 'i1' }), T('PF', 60, 4, 34, 10, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r' }),
      T('FN', 6, 120, 40, 6, { f: 'blk', z: 4, c: '#1d1d1d' }), T('LN', 6, 125, 44, 10, { f: 'blk', z: 6.6, c: '#1d1d1d' }),
      B(50, 120, 46, 16, { bg: 't2', cp: 'polygon(12% 0,100% 0,100% 100%,12% 100%,0 50%)' }), T('TM', 56, 120, 38, 16, { f: 'blk', z: 6.4, c: 'i2', al: 'c' })],
    bk: bk('gray', { st: '#cde0c4', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });
  // 1975: two-color borders, the team's name in large letters at the top, the position in a baseball at the photo's
  // lower right, the name across the foot, a signature
  def('topps', 1975, { bg: 'two', ph: P(9, 17, 82, 106, { b: '0 0 0 .8cqw #fff' }),
    L: [T('TM', 6, 2, 88, 15, { f: 'bung', z: 11, c: 'i1' }), B(74, 108, 20, 20, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw #111' }), T('ps', 74, 113, 20, 10, { f: 'blk', z: 5.6, c: '#111', al: 'c' }),
      S(14, 102, 60, 14, { c: '#1d1d1d', z: 8 }), T('NM', 6, 124, 70, 12, { f: 'blk', z: 6.6, c: 'i2' })],
    bk: bk('gray', { st: '#e6c1c9', hd: '#2b5d8f' }), sure: 'a', note: 'two-color borders' });
  // 1976: the photograph in a thin frame, the name on a colored stripe and the team's name larger on a second stripe
  // under it, the position in a badge at the lower left
  def('topps', 1976, { bg: WH, ph: P(4, 4, 92, 108, { b: '0 0 0 .6cqw #1d1d1d' }),
    L: [B(4, 112, 92, 11, { bg: '#c8352b' }), B(4, 123, 92, 13, { bg: '#f6d33c' }), T('NM', 26, 112, 68, 11, { f: 'blk', z: 6, c: '#fff', al: 'c' }),
      T('TM', 26, 123, 68, 13, { f: 'bung', z: 7, c: '#c8352b', al: 'c' }), B(4, 106, 20, 28, { bg: 't1', cp: 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)' }),
      T('ps', 4, 116, 20, 9, { f: 'blk', z: 4.6, c: 'i1', al: 'c' })],
    bk: bk('gray', { st: '#d6cbaa', hd: '#2f6b3a' }), sure: 'a' });
  // 1977: the team's name in colored letters at the top left with the name under it, the position on a pennant at the
  // upper right, a signature on the photograph
  def('topps', 1977, { bg: WH, ph: P(4, 19, 92, 117, {}),
    L: [T('TM', 5, 2, 66, 11, { f: 'blk', z: 9.4, c: 't1', it: 1 }), T('NM', 5, 12, 66, 7, { f: 'blk', z: 5, c: '#1d1d1d' }),
      B(70, 4, 26, 12, { bg: 't2', cp: 'polygon(0 0,100% 50%,0 100%)', rot: -12 }), T('PF', 70, 4, 22, 12, { f: 'blk', z: 3.8, c: 'i2', rot: -12 }),
      S(8, 112, 50, 18, { c: '#1d1d1d', z: 9 })],
    bk: bk('gray', { st: '#d5c39e', hd: '#7b2b2b', pn: 'cartoon' }), sure: 'a' });
  // 1978: the team's name in script at the lower left in its color, the name at the lower right, the position in a
  // baseball at the upper right
  def('topps', 1978, { bg: WH, ph: P(4, 4, 92, 118, { b: '0 0 0 .6cqw #f6d33c' }),
    L: [B(78, 5, 16, 16, { bg: '#fff', rd: 50, sh: '0 0 0 .5cqw #c8352b' }), T('ps', 78, 8, 16, 10, { f: 'blk', z: 5, c: '#111', al: 'c' }),
      T('tm', 4, 116, 54, 18, { f: 'scr', z: 13, c: 't1', sh: 2 }), T('NM', 52, 124, 44, 12, { f: 'blk', z: 5, c: '#1d1d1d', al: 'r' })],
    bk: bk('gray', { st: '#cbbf9c', hd: '#c04a2a', pn: 'quiz' }), sure: 'a' });
  // 1979: the position in a baseball at the lower left, the name and position over a banner with the team's name
  def('topps', 1979, { bg: WH, ph: P(4, 4, 92, 112, {}),
    L: [B(4, 104, 18, 18, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw #c8352b' }), T('ps', 4, 108, 18, 10, { f: 'blk', z: 5, c: '#111', al: 'c' }),
      T('NM', 24, 116, 52, 8, { f: 'blk', z: 5.4, c: 't1' }), T('ps', 76, 116, 18, 8, { f: 'blk', z: 5, c: 't1', al: 'r' }),
      B(6, 124, 88, 12, { bg: '#e2642a', cp: 'polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)' }), T('TM', 10, 124, 80, 12, { f: 'bung', z: 7, c: '#1d1d1d', al: 'c' }), K(2.5, 111, 19, 19)],
    bk: bk('gray', { st: '#cbbf9c', hd: '#2f6b3a' }), sure: 'a' });
  // 1980: the position on a pennant at the upper left, the name at the upper right, the team's name on a pennant at
  // the lower right, a signature
  def('topps', 1980, { bg: WH, ph: P(4, 12, 92, 124, {}),
    L: [B(3, 3, 32, 13, { bg: '#f6d33c', cp: 'polygon(0 20%,100% 0,100% 100%,0 80%)', rot: -10 }), T('PF', 4, 3, 30, 13, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'c', rot: -10 }),
      T('NM', 38, 2, 58, 9, { f: 'blk', z: 5.4, c: '#1d1d1d', al: 'r' }),
      B(54, 116, 44, 18, { bg: 't2', cp: 'polygon(0 30%,100% 0,100% 100%,0 70%)', rot: -10 }), T('TM', 58, 116, 38, 18, { f: 'bung', z: 7, c: 'i2', al: 'c', rot: -10 }),
      S(8, 106, 50, 16, { c: '#1d1d1d', z: 9 })],
    bk: bk('gray', { st: '#c9c1ad', hd: '#24467a' }), sure: 'a' });
  // 1981: the photograph in a thin colored frame, a cap at the lower left holding the position and team, the name at
  // the lower right
  def('topps', 1981, { bg: WH, ph: P(5, 5, 90, 120, { b: '0 0 0 .8cqw t1' }),
    L: [B(2, 106, 40, 26, { bg: 't1', rd: '50% 50% 6% 30% / 70% 70% 10% 30%', sh: '0 0 0 .5cqw #1d1d1d' }), T('PF', 4, 113, 34, 6, { f: 'blk', z: 3.8, c: 'i1', al: 'c', rot: -8 }),
      T('TM', 4, 119, 34, 10, { f: 'blk', z: 6.4, c: 'i1', al: 'c', rot: -8 }), T('FN', 44, 124, 50, 6, { f: 'blk', z: 4.4, c: 't1', al: 'r' }), T('LN', 44, 129, 50, 8, { f: 'blk', z: 5.6, c: 't1', al: 'r' }),
      K(81, 113.5, 14, 14)],
    bk: bk('gray', { st: '#d9cfb8', hd: '#b3261e' }), sure: 'a', note: 'the cap with the team name' });
  // 1982: two stripes in the team's colors down the left and along the foot, the team's name in large letters, the
  // position and name under it, a signature
  def('topps', 1982, { bg: WH, ph: P(10, 4, 85, 100, {}),
    L: [B(5, 4, 34, 104, { sh: 'inset 3.2cqw -3.2cqw 0 t2', rd: '0 0 0 7cqw' }), B(2, 4, 1.3, 122, { bg: 't1' }),
      B(2, 125, 32, 8, { bg: 't1', rd: '0 0 0 1.5cqw' }), T('PF', 3, 125, 30, 8, { f: 'blk', z: 3.8, c: 'i1', al: 'c' }),
      T('TM', 36, 108, 60, 12, { f: 'blk', z: 9, c: 't2', al: 'r' }), T('NM', 36, 120, 60, 13, { f: 'blk', z: 7.4, c: 't1', al: 'r' }),
      S(30, 62, 50, 22, { c: '#1d1d1d', z: 9 }), K(73, 104.5, 20, 9)],
    bk: bk('gray', { st: '#d6d6c8', hd: '#2a6b37' }), sure: 'a', note: 'hockey sticks' });
  // 1983: the photograph in a colored frame, a second picture in a circle at the lower left, the name, position and
  // team at the lower right
  def('topps', 1983, { bg: '#f4efe2', ph: P(7, 5, 86, 102, { b: '0 0 0 1cqw t2' }),
    L: [B(30, 109, 63, 27, { bg: '#f3ecd9', sh: '0 0 0 .9cqw t1' }), B(30, 126.5, 63, 9.5, { bg: 't1' }),
      I(5, 88, 46, 46, { s: 'circle', sh: '0 0 0 .9cqw #f4efe2, 0 0 0 1.9cqw t2' }),
      T('FN', 52, 109.5, 40, 6, { f: 'blk', z: 4.8, c: 't1', al: 'r' }), T('LN', 52, 115, 40, 6.5, { f: 'blk', z: 5.4, c: 't1', al: 'r' }),
      T('PF', 52, 121.5, 40, 5, { f: 'cond', z: 3.6, c: '#222', al: 'r' }), T('TM', 52, 126.5, 40, 9.5, { f: 'blk', z: 6.4, c: 'i1', al: 'r' }),
      K(73, 2.5, 21, 9.5)],
    bk: bk('gray', { st: '#d6c7a1', hd: '#c25a1f' }), sure: 'a' });
  // 1984: the team's name down the left side in large colored letters, a second picture at the lower left, the name and
  // position at the lower right
  def('topps', 1984, { bg: WH, ph: P(18, 4, 78, 118, {}),
    L: [T('TM', -45, 50, 122, 15, { f: 'bung', z: 13, c: 't1', rot: -90, al: 'c' }), I(4, 100, 32, 34, { sh: '0 0 0 .8cqw t2' }),
      T('NM', 38, 124, 58, 7, { f: 'blk', z: 4.8, c: 't1', al: 'r' }), T('ps', 38, 130, 58, 6, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r' }), K(77.5, 2.5, 17.5, 8)],
    bk: bk('gray', { st: '#d0c8b0', hd: '#6d2f8a' }), sure: 'a' });
  // 1985: the photograph to a thin frame, the team's name in large letters on a slanted band across the lower left, the
  // team's mark in a circle at the lower right, the name under it
  def('topps', 1985, { bg: WH, ph: P(4, 4, 92, 126, { b: '0 0 0 .5cqw #1d1d1d' }),
    L: [B(2, 112, 70, 14, { bg: 't1', rot: -8, sh: '0 0 0 .5cqw #fff' }), T('TM', 4, 112, 66, 14, { f: 'bung', z: 9, c: 'i1', al: 'c', rot: -8 }),
      B(72, 106, 24, 24, { bg: '#fff', rd: 50, sh: '0 0 0 .7cqw t1' }), G(75, 109, 18, 18), T('NM', 40, 131, 56, 6, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r' }),
      T('ps', 30, 126, 10, 5, { f: 'blk', z: 3.6, c: '#1d1d1d' }), K(7.5, 5.5, 15, 6.5)],
    bk: bk('gray', { st: '#d3c39d', hd: '#b3261e' }), sure: 'a' });
  // 1986: a black band at the top with the team's name, white below, the position in a circle at the photo's lower
  // left, the name spaced out along the foot
  def('topps', 1986, { bg: WH, ph: P(5, 19, 90, 107, {}),
    L: [B(0, 0, 100, 18, { bg: '#111' }), T('TM', 4, 1, 92, 17, { f: 'bung', z: 13, c: 'color-mix(in srgb,t1 55%,#fff)', al: 'c' }),
      B(7, 112, 12, 12, { bg: 't1', rd: 50, sh: '0 0 0 .5cqw #fff' }), T('ps', 7, 114, 12, 8, { f: 'blk', z: 4, c: 'i1', al: 'c' }),
      T('NM', 5, 127, 90, 9, { f: 'blk', z: 6, c: '#1d1d1d', al: 'c', ls: '.18em' }), K(77.5, 21.5, 15, 6.5)],
    bk: bk('gray', { st: '#ccbfa6', hd: '#b3261e' }), sure: 'a', note: 'the black band at the top' });
  // 1987: wood grain round the photograph, the team's mark in a circle at the upper left, the name on a colored plate
  // across the foot
  def('topps', 1987, { bg: 'oak', ph: P(6, 6, 88, 114, { b: '0 0 0 .6cqw #1f140a' }),
    L: [B(3, 3, 24, 24, { bg: 't1', rd: 50, sh: '0 0 0 .9cqw #fff, 0 0 0 1.4cqw #1f140a' }), G(6.5, 6.5, 17, 17),
      B(30, 120, 46, 14, { bg: 't1', sh: '0 0 0 .5cqw #1f140a' }), T('NM', 31, 120, 44, 14, { f: 'blk', z: 5.8, c: 'i1', al: 'c', sh: 1 }),
      K(10, 127, 16, 7)],
    bk: bk('gray', { st: '#c9b98f', hd: '#2a4f8f' }), sure: 'a', note: 'wood grain' });
  // 1988: the photograph to a thin frame, the team's name in large outlined letters over its top, the name on a slanted
  // band at the lower right
  def('topps', 1988, { bg: WH, ph: P(4, 4, 92, 132, { b: '0 0 0 .6cqw t1' }),
    L: [T('TM', 5, 4, 90, 17, { f: 'bung', z: 13, c: 't2', al: 'c', sh: 3 }), B(42, 112, 62, 14, { bg: 't1', rot: -34, sh: '0 0 0 .5cqw #fff' }),
      T('NM', 46, 112, 54, 14, { f: 'blk', z: 5, c: 'i1', al: 'c', rot: -34 }), K(11, 121, 14, 6.5)],
    bk: bk('gray', { st: '#e3c09a', hd: '#c25a1f' }), sure: 'a' });
  // 1989: the photograph in a rounded colored frame, the team's name in script at the lower right, the name on a
  // banner under it
  def('topps', 1989, { bg: WH, ph: P(4, 4, 92, 126, { s: 'rd', b: '0 0 0 .8cqw t2' }),
    L: [T('tm', 34, 104, 60, 18, { f: 'scr', z: 15, c: 't1', al: 'r', sh: 2 }), B(22, 121, 74, 11, { bg: 't2', rd: '40% 40% 40% 40% / 100% 100% 30% 30%', sh: '0 0 0 .5cqw #fff' }),
      T('NM', 24, 121, 70, 11, { f: 'blk', z: 5, c: 'i2', al: 'c' }), K(14.5, 13, 14, 6.5)],
    bk: bk('gray', { st: '#e7b5b6', hd: '#2b2b2b' }), sure: 'a' });
  // 1990: bright two-color speckled borders, the team's name in italic letters at the top left, the name on a colored
  // band along the foot
  def('topps', 1990, { bg: 'dots', ph: P(7, 7, 86, 117, { b: '0 0 0 .9cqw t2' }),
    L: [T('TM', 9, 6, 66, 14, { f: 'cond8', z: 11.5, c: 'color-mix(in srgb,t2 55%,#fff)', sh: 3 }), B(18, 124, 75, 10, { bg: 't2', sh: '0 0 0 .5cqw #111' }),
      T('NM', 20, 124, 71, 10, { f: 'blk', z: 5.4, c: 'i2', al: 'r', it: 1 }), K(75, 11, 14, 6.5)],
    bk: bk('gray', { st: '#e7b24f', hd: '#2b2b2b' }), sure: 'a', note: 'speckled two-color borders' });
  // 1991: the fortieth year: white borders, the photograph in a double colored line, the team's name in script on the
  // photograph's lower right, the position and the name along the foot
  def('topps', 1991, { bg: WH, ph: P(6, 6, 88, 120, { b: '0 0 0 .5cqw t1, 0 0 0 1.2cqw #fff, 0 0 0 1.7cqw t2' }),
    L: [T('tm', 40, 108, 52, 16, { f: 'scr', z: 12, c: 't1', al: 'r', sh: 2 }), T('ps', 6, 129, 14, 7, { f: 'pag', z: 4.2, c: '#1d1d1d' }),
      T('NM', 20, 129, 74, 7, { f: 'pag', z: 4.6, c: '#1d1d1d', al: 'r' }), B(6, 6, 16, 14, { bg: '#c9a33a', rd: 1.5, sh: '0 0 0 .5cqw #fff' }), T('yr', 6, 8, 16, 10, { f: 'blk', z: 4.6, c: '#111', al: 'c' }), K(3, 3.5, 22, 19.5)],
    bk: bk('gray', { st: '#d9c08a', hd: '#b3261e' }), sure: 'a', note: 'the fortieth year' });
  // 1992: white borders, the photograph in a frame of three colored lines, the name spaced out in a colored box at the
  // lower left and the team in a box at the lower right
  def('topps', 1992, { bg: WH, ph: P(7, 6, 86, 116, { b: '0 0 0 .5cqw #111, 0 0 0 1.1cqw #e2642a, 0 0 0 1.6cqw #f6d33c' }),
    L: [B(8, 120, 52, 9, { bg: 't1', sh: '0 0 0 .4cqw #fff' }), T('NM', 9, 120, 50, 9, { f: 'blk', z: 4, c: 'i1', al: 'c', ls: '.14em' }),
      B(62, 122, 32, 10, { bg: '#f6d33c', sh: '0 0 0 .4cqw #111' }), T('tm', 63, 122, 30, 10, { f: 'scr', z: 6, c: '#1d1d1d', al: 'c' }), K(71.5, 14.5, 14, 6)],
    bk: bk('white', { st: '#e9e4d6' }), sure: 'a' });
  // 1993: white borders, the name spaced out on a dark band with angled ends at the foot, the team's name under it
  def('topps', 1993, { bg: WH, ph: P(4, 4, 92, 116, {}),
    L: [B(4, 116, 92, 10, { bg: '#1d1d1d', cp: 'polygon(0 0,100% 0,94% 100%,6% 100%)' }), B(4, 112, 92, 4, { bg: '#c8352b', cp: 'polygon(0 0,100% 0,100% 100%,0 100%)' }),
      T('NM', 8, 116, 84, 10, { f: 'pag', z: 4.8, c: '#fff', al: 'c', ls: '.2em' }), T('TM', 8, 127, 84, 8, { f: 'blk', z: 5, c: 't1', al: 'c' }), K(8.5, 7, 13.5, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 1994: the photograph to a thin white edge, the name in script over a slanted colored strip at the lower left, the
  // team and position under it
  def('topps', 1994, { bg: WH, ph: P(3, 3, 94, 134, {}),
    L: [B(-2, 116, 74, 10, { bg: 't1', rot: -6, sh: '0 0 0 .5cqw #fff' }), T('nm', 4, 110, 66, 14, { f: 'scr', z: 9, c: '#fff', sh: 1, rot: -6 }),
      B(3, 128, 94, 9, { bg: '#fff' }), T('TM', 5, 128, 60, 9, { f: 'blk', z: 4.6, c: '#1d1d1d' }), T('ps', 70, 128, 25, 9, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r' }), K(8, 5.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 1995: a cream border torn ragged round the photograph, the name in script at the lower left, the position and team
  // spaced out along the foot
  def('topps', 1995, { bg: '#efe6cc', ph: P(5, 5, 90, 118, { b: '0 0 0 .8cqw rgba(201,163,58,.6)' }),
    L: [T('nm', 6, 112, 70, 13, { f: 'scr', z: 9, c: '#1d1d1d', sh: 2 }), T('PF', 6, 127, 28, 8, { f: 'pag', z: 3.8, c: '#8a6b1f', ls: '.2em' }),
      T('FT', 34, 127, 60, 8, { f: 'pag', z: 3.8, c: '#8a6b1f', al: 'r', ls: '.2em' }), K(75, 8, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 1996: the photograph nearly to the edge inside a thin white border, the team's mark at the upper left, the name on a
  // dark band at the lower right
  def('topps', 1996, { bg: WH, ph: P(3, 3, 94, 134, {}),
    L: [G(6, 6, 16, 16), B(28, 120, 69, 12, { bg: 'linear-gradient(90deg,transparent,rgba(0,0,0,.8) 30%)' }),
      T('NM', 34, 120, 61, 12, { f: 'blk', z: 5.6, c: '#d4d4da', al: 'r', ls: '.08em' }), K(16, 107.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 1997: the photograph in a dark colored border that fades into it, the name large across the foot, the team's name
  // in script at the lower left
  def('topps', 1997, { bg: 't1', ph: P(5, 5, 90, 124, { b: '0 0 1.6cqw 1.2cqw rgba(0,0,0,.6)' }),
    L: [B(5, 112, 90, 22, { bg: 'linear-gradient(0deg,rgba(0,0,0,.8),transparent)' }), T('tm', 7, 112, 40, 10, { f: 'scr', z: 7, c: '#f6d33c' }),
      T('NM', 7, 121, 86, 12, { f: 'pag', z: 7, c: '#fff', al: 'c', ls: '.06em' }), K(75, 8, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 1998: a bronze border, the photograph in a thin dark line, the name spaced out on a dark band at the foot
  def('topps', 1998, { bg: '#a07a3c', ph: P(6, 6, 88, 116, { b: '0 0 0 .5cqw #2a2015' }),
    L: [B(6, 123, 88, 11, { bg: '#1b2a4a', sh: '0 0 0 .4cqw #2a2015' }), T('NM', 8, 123, 84, 11, { f: 'pag', z: 5, c: '#c9a33a', al: 'c', ls: '.22em' }),
      K(11.5, 107.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 1999: a bronze border, the name running up the photograph's left edge, the team's name small at the lower right
  def('topps', 1999, { bg: '#9c7a45', ph: P(6, 6, 88, 126, { b: '0 0 0 .5cqw #e9d9a8' }),
    L: [T('NM', -48, 60, 116, 8, { f: 'pag', z: 4.4, c: '#fff', rot: -90, al: 'c', ls: '.2em', sh: 1 }), T('ft', 40, 122, 52, 8, { f: 'scr', z: 5, c: '#fff', al: 'r', sh: 1 }),
      K(8, 6.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 2000: a tan border, the photograph to a thin line, the name on a red band at the foot, the team's mark at its left
  def('topps', 2000, { bg: '#8b7a5c', ph: P(5, 5, 90, 118, { b: '0 0 0 .5cqw #e9d9a8' }),
    L: [B(5, 123, 90, 12, { bg: '#c8352b' }), G(6, 108, 14, 14), T('NM', 22, 123, 72, 12, { f: 'blk', z: 5.6, c: '#1d1d1d', al: 'r', ls: '.06em' }),
      K(78.5, 8.5, 14, 6)],
    bk: bk('white', {}), sure: 'a' });
  // 2001: the fiftieth year: dark green borders, the team's mark at the lower left, the name in large gold letters
  def('topps', 2001, { bg: '#123a26', ph: P(5, 5, 90, 116, { b: '0 0 0 .5cqw #c9a33a' }),
    L: [G(6, 118, 14, 14), T('FN', 22, 121, 30, 7, { f: 'blk', z: 4.4, c: '#c9a33a', al: 'r' }), T('LN', 52, 120, 44, 14, { f: 'bung', z: 8, c: '#c9a33a', al: 'r' }),
      B(78, 7, 14, 14, { bg: '#c9a33a', rd: 1.5 }), T('yr', 78, 9, 14, 10, { f: 'blk', z: 4.4, c: '#123a26', al: 'c' }), K(77.5, 12, 11.5, 15.7)],
    bk: bk('white', { hd: '#1f6b3a', hi: '#fff' }), sure: 'a', note: 'the dark green borders of the fiftieth year' });
  // 2002: gold borders, the year on a banner at the top, the name on a dark swoosh across the foot
  def('topps', 2002, { bg: '#c98a1e', ph: P(5, 5, 90, 124, { b: '0 0 0 .5cqw #5a3c0c' }),
    L: [G(6, 6, 16, 16), T('yr', 40, 6, 52, 7, { f: 'pag', z: 4.4, c: '#fff', al: 'r', ls: '.3em', sh: 1 }),
      B(8, 116, 88, 12, { bg: '#1b2a6a', rot: -6, rd: '50% 10% 50% 10% / 100% 30% 100% 30%', sh: '0 0 0 .5cqw #e9d9a8' }), T('NM', 14, 116, 78, 12, { f: 'pag', z: 4.8, c: '#e9d9a8', al: 'c', ls: '.12em', rot: -6 }),
      K(10, 130.5, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2003: blue borders, a second picture in a team-colored badge at the lower left, the name and position on a red
  // band at the lower right
  def('topps', 2003, { bg: '#1c34a8', ph: P(5, 5, 90, 124, { b: '0 0 0 .5cqw #fff' }),
    L: [B(36, 114, 59, 15, { bg: '#c8352b', sh: '0 0 0 .4cqw #fff' }), I(5, 104, 32, 28, { rd: '0 0 50% 50%', sh: '0 0 0 .8cqw t1' }),
      T('NM', 38, 114, 55, 9, { f: 'pag', z: 4.8, c: '#f6d33c', al: 'r', ls: '.08em' }), T('PF', 38, 122, 55, 7, { f: 'blk', z: 3.8, c: '#fff', al: 'r' }), K(7.5, 6.5, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2004: white borders, the team's name in large gray letters across the top, the photograph in a colored frame, the
  // team's mark at its lower right, the name and position small at the foot
  def('topps', 2004, { bg: WH, ph: P(6, 18, 88, 106, { b: '0 0 0 .6cqw #fff, 0 0 0 1.3cqw t1' }),
    L: [T('TM', 4, 3, 92, 14, { f: 'blk', z: 11, c: '#7a7d84', al: 'c', ls: '.06em' }), G(74, 102, 18, 18), T('NM', 40, 126, 54, 6, { f: 'blk', z: 4, c: '#5a5d64', al: 'r', it: 1 }),
      T('PF', 40, 131, 54, 5, { f: 'blk', z: 3.6, c: '#5a5d64', al: 'r', it: 1 }), K(73, 19.5, 15.5, 7)],
    bk: bk('white', {}), sure: 'a' });
  // 2005: white borders, the last name in large letters at the top, the photograph in a thick rounded team-colored
  // frame with the team and the name running down its sides, the team's name in script at the foot
  def('topps', 2005, { bg: WH, ph: P(8, 18, 84, 104, { s: 'rd', b: '0 0 0 .6cqw #fff, 0 0 0 2.2cqw t1, 0 0 0 2.8cqw #111' }),
    L: [T('LN', 4, 2, 92, 15, { f: 'pag', z: 11, c: '#4a2410', al: 'c', ls: '.04em' }), T('FT', -46, 66, 104, 6, { f: 'blk', z: 3.6, c: '#fff', rot: -90, al: 'c' }),
      T('NM', 42, 66, 104, 6, { f: 'blk', z: 3.6, c: '#fff', rot: 90, al: 'c' }), T('tm', 10, 118, 80, 18, { f: 'scr', z: 13, c: 't1', al: 'c', sh: 2 }), K(72.5, 120.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2006: white borders, the team's name on a dark arched plate at the top, the photograph in a light frame, the team's
  // name in script on the photograph's foot and the name and position under it
  def('topps', 2006, { bg: WH, ph: P(5, 5, 90, 124, { b: '0 0 0 1cqw #8fb6e0' }),
    L: [B(20, 5, 60, 10, { bg: '#2a2a2a', rd: '0 0 30% 30%' }), T('TM', 20, 5, 60, 10, { f: 'bung', z: 6, c: '#fff', al: 'c' }),
      T('tm', 6, 100, 88, 20, { f: 'scr', z: 15, c: '#fff', al: 'c', sh: 1 }), B(10, 120, 80, 10, { bg: 't1', rd: 2 }), T('NM', 11, 120, 78, 6, { f: 'blk', z: 4, c: 'i1', al: 'c' }),
      T('PF', 11, 125, 78, 5, { f: 'blk', z: 3.4, c: 'i1', al: 'c' }), K(77, 24, 14, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2007: black borders dotted in the corners, the team's name small at the top, the name in large silver letters at
  // the foot, a signature
  def('topps', 2007, { bg: '#111', ph: P(5, 8, 90, 118, {}),
    L: [B(2, 2, 10, 6, { bg: 'radial-gradient(circle,#2a64b8 30%,transparent 32%) 0 0/3cqw 3cqw' }), B(88, 2, 10, 6, { bg: 'radial-gradient(circle,#2a64b8 30%,transparent 32%) 0 0/3cqw 3cqw' }),
      T('FT', 10, 9, 80, 6, { f: 'blk', z: 4, c: '#fff', al: 'c', sh: 1 }), S(10, 90, 80, 24, { c: '#1d1d1d', z: 12 }),
      T('FN', 10, 120, 80, 5, { f: 'blk', z: 3.6, c: '#c9c9cf', al: 'c' }), T('LN', 6, 125, 88, 11, { f: 'blk', z: 8, c: '#c9c9cf', al: 'c', ls: '.1em' }), K(43, 3, 16, 7)],
    bk: bk('white', {}), sure: 'a', note: 'black borders' });
  // 2008: white borders, the team's name across the top a letter to each colored disc, the photograph in a frame, the
  // name in small capitals at the foot
  def('topps', 2008, { bg: WH, ph: P(6, 19, 88, 106, { b: '0 0 0 .5cqw #111' }),
    L: [T('TM', 4, 4, 92, 14, { f: 'bung', z: 9, c: 't1', al: 'c', ls: '.3em' }), T('NM', 6, 127, 88, 8, { f: 'pag', z: 5, c: '#1d1d1d', al: 'c', ls: '.1em' }),
      S(50, 106, 40, 14, { c: '#1d1d1d', z: 7 }), K(43, 21.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2009: white borders, a stripe across the photograph's lower right corner with the team's mark, the name at the foot
  def('topps', 2009, { bg: '#ecebe8', ph: P(5, 5, 90, 122, { b: '0 0 0 .5cqw #fff' }),
    L: [B(60, 104, 36, 20, { bg: 't1', cp: 'polygon(30% 0,100% 0,100% 100%,0 100%)' }), G(78, 106, 16, 16),
      T('NM', 6, 128, 70, 8, { f: 'blk', z: 4.8, c: '#5a5d64', al: 'c', ls: '.12em' }), T('ps', 76, 128, 18, 8, { f: 'blk', z: 4, c: '#5a5d64', al: 'r' }), K(77.5, 7, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2010: the photograph nearly to the edge with a curved stripe down its left, the team's name in script large at the
  // foot, the name on a strip under it
  def('topps', 2010, { bg: WH, ph: P(4, 4, 92, 124, {}),
    L: [B(4, 4, 6, 124, { bg: 'linear-gradient(90deg,t1,t2)', rd: '0 50% 50% 0' }), T('tm', 8, 104, 70, 20, { f: 'scr', z: 15, c: 't1', sh: 2 }),
      B(4, 128, 92, 8, { bg: 't1' }), T('NM', 8, 128, 86, 8, { f: 'blk', z: 4.6, c: 'i1', al: 'c' }), K(6.5, 6.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2011: white borders, the name on an arched band at the lower left, the team's mark in a circle at the lower right
  def('topps', 2011, { bg: WH, ph: P(5, 5, 90, 124, {}),
    L: [B(2, 116, 70, 14, { bg: 't1', rd: '40% 60% 0 0 / 100% 100% 0 0', sh: '0 0 0 .5cqw #fff' }), T('NM', 6, 116, 62, 9, { f: 'pag', z: 4.8, c: '#fff', al: 'c' }),
      T('PF', 6, 125, 62, 5, { f: 'blk', z: 3.4, c: '#fff', al: 'c' }), B(70, 106, 26, 26, { bg: '#fff', rd: 50, sh: '0 0 0 .8cqw t1' }), G(73, 109, 20, 20), K(6.5, 6.5, 15, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2012: white borders, the photograph in a rounded frame, the name on a colored swoosh at the foot with the team's
  // mark at its left
  def('topps', 2012, { bg: WH, ph: P(5, 5, 90, 122, { s: 'rd', b: '0 0 0 .5cqw #c9a33a' }),
    L: [B(10, 116, 80, 14, { bg: 't1', rd: '40% 40% 40% 40% / 100% 100% 100% 100%', sh: '0 0 0 .5cqw #fff' }), G(6, 113, 18, 18),
      T('FN', 26, 116, 60, 6, { f: 'blk', z: 3.8, c: '#fff', al: 'c', ls: '.14em' }), T('LN', 26, 121, 60, 8, { f: 'blk', z: 5.4, c: '#fff', al: 'c', ls: '.1em' }), K(6.5, 8, 14.5, 6.5)],
    bk: bk('white', {}), sure: 'a' });
  // 2013 to 2025: the photograph to a thin white edge; each year places the name, team and mark its own way
  var FB = function (L, k) { return { bg: '#fff', ph: P(3, 3, 94, 134, { s: 'rd' }), L: L.concat([k || K(80, 6, 14, 6, { c: '#fff', z: 3.2 })]), bk: bk('white', {}), sure: 'a' }; };
  // 2013: a colored swoosh rising from the lower left, the name at the foot, the team's mark at the lower right
  def('topps', 2013, FB([B(3, 118, 94, 19, { bg: '#fff', cp: 'polygon(0 30%,60% 60%,100% 40%,100% 100%,0 100%)' }), B(3, 116, 70, 6, { bg: 't2', rot: 8 }),
    T('NM', 6, 128, 64, 8, { f: 'blk', z: 4.6, c: '#1d1d1d' }), G(76, 118, 18, 18)], K(77.5, 8, 14.5, 6.5)));
  // 2014: a colored border inside the white with the team's name down the right, the name on a plate at the foot
  def('topps', 2014, FB([B(3, 3, 94, 134, { bg: 'transparent', sh: 'inset 0 0 0 1.6cqw t1' }), T('TM', 46, 62, 100, 5, { f: 'blk', z: 3.2, c: '#fff', rot: 90, al: 'c', ls: '.4em' }),
    B(44, 126, 50, 9, { bg: '#fff', rd: '60% 0 0 0' }), T('PF', 46, 125, 46, 4, { f: 'blk', z: 3, c: '#5a5d64', al: 'r' }), T('NM', 46, 129, 46, 6, { f: 'blk', z: 4.4, c: '#1d1d1d', al: 'r', ls: '.1em' }), G(5, 118, 16, 16)], K(6.5, 8.5, 14.5, 6.5)));
  // 2015: a colored border with a crackle, the name and team at the lower left, the team's mark in a circle at the right
  def('topps', 2015, FB([B(3, 3, 94, 134, { bg: 'transparent', sh: 'inset 0 0 0 2cqw t1' }), B(5, 122, 90, 13, { bg: 'linear-gradient(0deg,rgba(0,0,0,.6),transparent)' }),
    T('NM', 7, 123, 60, 7, { f: 'blk', z: 4.8, c: '#fff' }), T('FT', 7, 129, 60, 5, { f: 'blk', z: 3.4, c: '#fff' }), T('ps', 66, 123, 8, 7, { f: 'blk', z: 3.6, c: '#fff' }),
    B(76, 116, 18, 18, { bg: '#fff', rd: 50, sh: '0 0 0 .6cqw t1' }), G(78, 118, 14, 14)], K(7, 5.5, 14.5, 6.5)));
  // 2016: a smoky band rising from the lower left, the team's mark in it, the name at the lower right
  def('topps', 2016, FB([B(3, 108, 94, 29, { bg: 'linear-gradient(20deg,t1 0 35%,transparent 65%)' }), G(5, 116, 18, 18),
    T('FN', 30, 122, 64, 5, { f: 'blk', z: 3.6, c: '#fff', al: 'r' }), T('LN', 30, 126, 64, 8, { f: 'blk', z: 6, c: '#fff', al: 'r' }), T('ps', 82, 132, 12, 5, { f: 'blk', z: 3.4, c: '#fff', al: 'r' })], K(6.5, 5.5, 14, 6.5)));
  // 2017: a team-colored panel behind the player and a white stripe across the foot with the name, the team's mark at
  // the lower left
  def('topps', 2017, FB([B(55, 3, 42, 100, { bg: 't1', o: .55 }), B(0, 118, 100, 10, { bg: '#fff', rot: -14, sh: '0 0 0 .4cqw t1' }),
    T('NM', 30, 116, 66, 10, { f: 'blk', z: 4.6, c: '#1d1d1d', al: 'r', rot: -14 }), G(4, 122, 16, 16)], K(83, 7.5, 13.5, 6)));
  // 2018: a colored wave across the foot with the team's mark at the left, the name on it
  def('topps', 2018, FB([B(3, 118, 94, 19, { bg: 'linear-gradient(90deg,t1,t2)', cp: 'polygon(0 40%,30% 20%,60% 45%,100% 25%,100% 100%,0 100%)' }), G(5, 114, 18, 18),
    T('NM', 26, 126, 56, 8, { f: 'blk', z: 4.6, c: '#fff' }), T('ps', 82, 126, 12, 8, { f: 'blk', z: 4, c: '#fff', al: 'r' })], K(83, 2.5, 13.5, 6)));
  // 2019: the photograph in a fading white frame, the last name large and the first name small at the lower left
  def('topps', 2019, FB([B(3, 3, 94, 134, { bg: 'transparent', sh: 'inset 0 0 1cqw 1.4cqw #fff' }), T('LN', 6, 118, 70, 11, { f: 'blk', z: 9, c: '#fff', o: .9, sh: 1 }),
    T('FN', 6, 128, 40, 5, { f: 'blk', z: 3.6, c: '#fff' }), T('FT', 40, 132, 40, 4, { f: 'blk', z: 3, c: '#fff' }), G(78, 116, 16, 16)], K(74.5, 4.5, 14.5, 6.5)));
  // 2020: a white bar standing up the photograph's right edge with the name down it, the team's mark at its foot
  def('topps', 2020, FB([B(80, 60, 10, 74, { bg: '#fff', cp: 'polygon(0 6%,100% 0,100% 100%,0 100%)' }), T('NM', 52, 94, 66, 6, { f: 'blk', z: 3.8, c: '#1d1d1d', rot: -90, al: 'c' }),
    G(80, 118, 14, 14)], K(5.5, 4, 14, 6.5)));
  // 2021: angled stripes in the team's colors across the lower corners, the name along them, the team's mark
  def('topps', 2021, FB([B(3, 96, 94, 41, { bg: 'linear-gradient(135deg,transparent 40%,t1 40% 46%,transparent 46% 52%,t2 52% 58%,transparent 58%)' }),
    T('NM', 50, 116, 46, 6, { f: 'blk', z: 3.8, c: '#fff', rot: -45, al: 'c' }), G(78, 116, 16, 16)], K(74.5, 7.5, 14.5, 14.5)));
  // 2022: a white frame curving round the foot, the team's mark at the lower left, the name on a plate
  def('topps', 2022, FB([B(3, 118, 94, 19, { bg: '#fff', rd: '0 0 3cqw 3cqw', cp: 'polygon(0 0,15% 30%,100% 30%,100% 100%,0 100%)' }), G(4, 116, 18, 18),
    B(28, 124, 66, 7, { bg: 't1', rd: 1 }), T('NM', 30, 124, 62, 7, { f: 'blk', z: 4, c: 'i1', al: 'c', ls: '.1em' })], K(7.5, 6, 14.5, 6.5)));
  // 2023 to 2025: a white plate at the foot with the name, the team's mark and position at its right
  def('topps', range(2023, 2025), FB([B(3, 124, 94, 13, { bg: '#fff', cp: 'polygon(0 30%,8% 0,100% 0,100% 100%,0 100%)' }),
    T('NM', 8, 126, 64, 8, { f: 'blk', z: 4.6, c: '#1d1d1d', ls: '.06em' }), G(72, 118, 14, 14), T('ps', 86, 126, 10, 8, { f: 'blk', z: 4, c: '#1d1d1d', al: 'r' })], K(79, 6, 14.5, 6.5)));

  // ── The lettering of the Upper Deck, Fleer, Bowman, Goudey, Play Ball and tobacco-card designs (round 3) ───────
  // Helvetica, Times and Copperplate as printed (the phone's own faces; Arimo, Tinos and Cinzel stand in where they are
  // missing); the rest are web fonts in games/waxpack/fonts/ud.css
  var HV = "'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif", HVC = "'Wax F Roboto Condensed','Helvetica Neue','Arial Narrow',sans-serif",
    CP = "Copperplate,'Copperplate Gothic Bold','Wax Cinzel',Georgia,serif", TNR = "'Times New Roman',Times,'Wax F Tinos',Georgia,serif",
    OST = "'Wax F Old Standard TT',Georgia,serif", DOM = "'Wax F Domine',Georgia,serif", PGO = "'Wax F Pathway Gothic One','Wax Oswald',sans-serif",
    JOST = "'Wax F Jost'," + "'Wax F Arimo',sans-serif", BSH = "'Wax F Big Shoulders',var(--blk)", COUR = "'Wax F Courier Prime','Courier New',monospace",
    MIC = "'Wax F Michroma'," + "'Wax F Arimo',sans-serif";
  // the same faces written into an SVG's style attribute
  var sHV = "font-family:'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif", sTNR = "font-family:'Times New Roman',Times,'Wax F Tinos',Georgia,serif",
    sCP = "font-family:Copperplate,'Copperplate Gothic Bold','Wax Cinzel',Georgia,serif", sOST = "font-family:'Wax F Old Standard TT',Georgia,serif";
  function svt(w, h, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }

  // ── Bowman (owned by Topps) ─────────────────────────────────────────────────────────────────────────────────
  var BWBK = bk('early', { st: '#d9d0b6', hd: '#2a2a2a' }), BWBK2 = bk('white', {});
  // 1948 (Musial, Berra): a black-and-white photograph to a thin cream edge, nothing printed on the front
  def('bowman', 1948, { bg: '#ece3cb', tex: ['grain', 'fade'], ph: P(3.4, 3, 93.2, 134, { f: 'grayscale(1) contrast(1.14) brightness(1.03) sepia(.12)' }), L: [], bk: BWBK, sure: 'a', note: 'a black-and-white photograph and nothing else on the front' });
  // 1949 (Jackie Robinson): a hand-tinted photograph on a flat field of one bright color (red, blue, green, yellow,
  // orange by team), no name on the front
  def('bowman', 1949, { bg: '#ede4cc', tex: ['grain', 'fade'], pal: ['#d8392c', '#2f6db4', '#e9b324', '#3f8f4a', '#e0702a', '#c03a6a'],
    ph: P(3.4, 3, 93.2, 134, { cut: true, edge: 2, bg: 'pk', f: 'grayscale(.55) sepia(.45) saturate(1.5) contrast(1.12) brightness(.98)' }),
    L: [B(3.4, 3, 93.2, 134, { sh: 'inset 0 0 0 .25cqw rgba(60,40,20,.35)' })], bk: BWBK, sure: 'a', note: 'a tinted photograph on a flat color, no words' });
  // 1950 (Jackie Robinson, Ted Williams): a painting from the photograph across the whole card to a thin cream edge, a
  // fine dark line round it, no words
  def('bowman', 1950, { bg: '#ede4cc', tex: ['grain', 'fade'], ph: P(3.6, 3.2, 92.8, 133.6, { f: 'saturate(1.25) contrast(.95) brightness(1.04) sepia(.12)', b: '0 0 0 .3cqw #3a3128' }), L: [], bk: BWBK, sure: 'a', note: 'paintings from photographs' });
  // 1951 (Mays, Mantle): the same, with the name on a small black plate at the lower right
  def('bowman', 1951, { bg: '#ede4cc', tex: ['grain', 'fade'], ph: P(2.6, 2.4, 94.8, 135.2, { f: 'saturate(1.25) contrast(.95) brightness(1.04) sepia(.12)', b: '0 0 0 .3cqw #3a3128' }),
    L: [B(56, 107, 28.4, 12.4, { bg: '#2b2b2a', sh: '0 0 0 .2cqw #d8d0bc' }), T('NM', 56.4, 107, 27.6, 12.4, { f: PGO, z: 10, c: '#ece7da', al: 'c', ls: '.02em' })], bk: BWBK, sure: 'a' });
  // 1952 (Pee Wee Reese): the painting to the thin edge with the player's signature in black at the lower left
  def('bowman', 1952, { bg: '#ede4cc', tex: ['grain', 'fade'], ph: P(3.4, 3, 93.2, 134, { f: 'saturate(1.2) contrast(.97) brightness(1.03) sepia(.14)', b: '0 0 0 .3cqw #3a3128' }),
    L: [S(5, 112, 66, 20, { c: '#151515', z: 11 })], bk: BWBK, sure: 'a' });
  // 1953: a color photograph with no words on the front
  def('bowman', 1953, { bg: '#f6f3ea', tex: 'fade', ph: P(3.4, 3, 93.2, 134, { f: 'saturate(1.2) contrast(1.02) sepia(.1)' }), L: [], bk: BWBK, sure: 'a', note: 'a color photograph with no words on the front' });
  // 1954 (Ted Williams): a color photograph against the sky, the signature in black on a pale panel of the team's
  // color along the foot at the right
  def('bowman', 1954, { bg: '#f6f3ea', tex: 'fade', ph: P(3.4, 3, 93.2, 134, { f: 'saturate(1.18) contrast(1.02) sepia(.1) hue-rotate(-4deg)' }),
    L: [B(18, 123.6, 78.6, 11.4, { bg: 'linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.55)),t1' }), S(20, 122, 74, 13.6, { c: '#151515', z: 9 })], bk: BWBK, sure: 'a' });
  // 1955 (Banks, Aaron): the color television, a sideways card: dark red wood grain round the set, the picture on its
  // rounded screen in a black bezel, the last name on a white tag at the screen's lower right, a brass dial plate at the foot
  def('bowman', 1955, { hz: 1, bg: 'repeating-linear-gradient(90deg,transparent 0 .9cqw,rgba(40,6,4,.55) .9cqw 1.2cqw,transparent 1.2cqw 2.1cqw,rgba(240,120,90,.25) 2.1cqw 2.3cqw,transparent 2.3cqw 3.3cqw),#9a2c1c', tex: 'fade',
    ph: P(11.6, 6.4, 116.8, 78.4, { s: 'tv', b: '0 0 0 .4cqw #9cc6d4', f: 'saturate(1.2) contrast(1.02) sepia(.08)' }),
    L: [B(5.6, 3.2, 128.8, 84.6, { bg: 'radial-gradient(ellipse at 50% 50%,#ee7a30 0,#de5e26 62%,#f09a4e 100%)', sh: 'inset 0 0 0 .3cqw #f7e0b0', zi: 0 }),
      B(73.4, 74.4, 19.4, 6.6, { bg: '#fbfaf4', sh: '0 0 0 .2cqw #444' }), T('LN', 73.4, 74.4, 19.4, 6.6, { f: HV, w: 700, z: 4, c: '#111', al: 'c', up: 1 }),
      V(39, 88.6, 60, 7.6, svt(600, 76, '<defs><linearGradient id="b55" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc9a"/><stop offset=".55" stop-color="#b9873a"/><stop offset="1" stop-color="#e6c47a"/></linearGradient></defs><rect x="2" y="2" width="596" height="72" fill="url(#b55)" stroke="#3a2210" stroke-width="3"/><circle cx="38" cy="38" r="22" fill="#d9b56a" stroke="#5a3a16" stroke-width="5"/><circle cx="562" cy="38" r="22" fill="#d9b56a" stroke="#5a3a16" stroke-width="5"/><path d="M64 38H220M380 38H536" stroke="#5a3a16" stroke-width="5"/><text x="300" y="52" text-anchor="middle" style="font-family:\'Wax Script\',cursive;font-style:italic;font-size:44px" fill="#3a2210">Color TV</text>'))],
    bk: BWBK, sure: 'a', note: 'printed sideways: the television set' });
  // 1989 (Griffey): a white card, the photo framed in a red line inside a white one, the Bowman diamond on its top left
  // corner and the player's signature on the photo at the lower left
  def('bowman', 1989, { bg: '#fbfaf6', tex: 'grain', ph: P(7.2, 5.2, 85.6, 127.4, { b: '0 0 0 .5cqw #fbfaf6, 0 0 0 1.15cqw #d8262b', f: 'saturate(1.12) contrast(1.05)' }),
    L: [K(9, 9.4, 19, 19), S(8, 110, 64, 20, { c: '#151515', z: 11 })], bk: BWBK2, sure: 'a' });
  // 1990 (Sosa, Thomas): a cream card, the photo inside stripes of yellow, red and blue, the team and the name spaced
  // in small black capitals on the stripe at the foot, the diamond at the top left
  def('bowman', 1990, { bg: '#f4f0e2', tex: 'grain', ph: P(6.8, 7, 86.4, 120.6, { b: '0 0 0 .5cqw #2a5fb8, 0 0 0 1cqw #e8302c, 0 0 0 2.2cqw #f2c63a', f: 'saturate(1.12) contrast(1.05)' }),
    L: [K(3, 1.2, 18, 18), V(6, 128.2, 88, 4, svt(880, 40, '<text data-fit="860" x="440" y="31" text-anchor="middle" style="' + sHV + ';font-weight:700;font-size:30px;letter-spacing:5px" fill="#151515">{TM} • {NM}</text>'))],
    bk: BWBK2, sure: 'a' });
  // 1991 (Bagwell, Thome): a cream card, the photo in a thin gold line, the name in spaced white capitals on a bar shading
  // from the team's color to violet along the foot, the diamond on its left end
  def('bowman', 1991, { bg: '#f3ecd8', tex: 'grain', ph: P(5.6, 5, 88.8, 116, { b: '0 0 0 .6cqw #2c4aa0', f: 'saturate(1.1) contrast(1.05)' }),
    L: [B(5.6, 122.6, 88.8, 7.6, { bg: 'linear-gradient(90deg,#3c4ab0,#6e56b8 55%,#c25ca6)', sh: '0 0 0 .3cqw #2c4aa0' }),
      T('NM', 20, 122.6, 72, 7.6, { f: HV, w: 700, z: 4, c: '#fff', al: 'c', up: 1, ls: '.16em' }), K(5.2, 114.6, 14, 14)], bk: BWBK2, sure: 'a' });
  // 1992 (Piazza, Rivera): a pale gray card, the red B with blue speed lines at the top left, the name in white
  // capitals on a red-orange band along the photo's foot ending in black diagonal stripes
  def('bowman', 1992, { bg: '#eeedea', tex: 'grain', ph: P(4.6, 4, 90.8, 124, { f: 'saturate(1.14) contrast(1.05)' }),
    L: [K(2.6, 2.6, 28, 10.5), B(14, 125, 81.4, 6.8, { bg: 'linear-gradient(90deg,#e8483a,#f06f3a)' }),
      V(84, 125, 11.4, 6.8, svt(114, 68, '<rect width="114" height="68" fill="#f06f3a"/><path d="M20 68 50 0H62L32 68ZM46 68 76 0H88L58 68ZM72 68 102 0H114L84 68Z" fill="#151515"/>'), { zi: 3 }),
      T('NM', 16, 125, 66, 6.8, { f: HV, w: 700, z: 4.2, c: '#fff', al: 'c', up: 1 })], bk: BWBK2, sure: 'a' });
  // 1993 (Jeter): a white card, the red B and OWMAN at the top left, the name in tall condensed cream capitals edged in
  // black at the photo's lower right
  def('bowman', 1993, { bg: '#f7f6f1', tex: 'grain', ph: P(2.6, 2.6, 94.8, 134.8, { f: 'saturate(1.1) contrast(1.05) sepia(.05)' }),
    L: [K(5, 4, 30, 8.4), V(44, 122, 52, 11, svt(680, 140, '<text data-fit="660" x="672" y="118" text-anchor="end" style="font-family:\'Wax F Big Shoulders\',sans-serif;font-weight:900;font-size:120px;letter-spacing:4px" fill="#efe2bf" stroke="#2a1d10" stroke-width="10" paint-order="stroke">{NM}</text>'))],
    bk: BWBK2, sure: 'a' });
  // 1995 (Guerrero, Andruw Jones): the photo to the edges with a strip down the left tinted green with a second picture
  // in it, Bowman in red script at the top right, the team's mark at the lower left, the first name in white capitals
  // over the last name in large wide silver capitals
  var BW95 = { bg: '#f8f8f5', ph: P(2.4, 2.4, 95.2, 132.4, { f: 'saturate(1.12) contrast(1.06)' }),
    L: [B(2.4, 2.4, 18.6, 132.4, { bg: 'linear-gradient(90deg,rgba(40,70,30,.92),rgba(60,100,40,.7))' }), I(2.4, 2.4, 18.6, 108, { need2: 1, sil: { bg: 'none', c: '#eef3e2', o: .75, pad: [.36, .1, .05, .1] }, f: 'grayscale(1) sepia(1) hue-rotate(50deg) saturate(1.6) brightness(.85)', o: .7, pos: '50% 20%', zm: 1.3 }),
      K(64, 2.8, 30, 8.6), G(3.6, 111, 19, 19, { kind: 'primary' }),
      T('FN', 40, 107.6, 56, 5.6, { f: MIC, z: 3.6, c: '#fff', al: 'r', up: 1, ls: '.06em', sh: 1 }),
      V(22, 113, 74, 15, svt(740, 150, '<defs><linearGradient id="bw95" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#8e96a0"/><stop offset="1" stop-color="#d6dbe0"/></linearGradient></defs><text data-fit="730" x="736" y="118" text-anchor="end" style="font-family:\'Wax F Michroma\',sans-serif;font-size:92px" fill="url(#bw95)" stroke="#20242a" stroke-width="4" paint-order="stroke">{LN}</text>'))],
    bk: BWBK2, sure: 'a' };
  def('bowman', 1995, BW95);
  // 1996 (Jeter): a speckled kraft card, the photo with its top left and lower right corners cut off, Bowman in red
  // script at the top left, the team's mark at the top right, the name in dark serif capitals at the photo's foot
  def('bowman', 1996, { bg: 'linear-gradient(180deg,#d6b48a,#cba57a)', tex: 'grain',
    ph: P(4, 12.4, 92, 120, { cp: 'polygon(0 0,87% 0,100% 10%,100% 100%,13% 100%,0 90%)', f: 'saturate(1.08) contrast(1.05) sepia(.06)' }),
    L: [K(3, 2.4, 28, 8.6), G(78, 1.6, 17, 14, { kind: 'primary' }),
      V(6, 124, 86, 9, svt(860, 90, '<text data-fit="840" x="10" y="70" style="' + sTNR + ';font-weight:700;font-size:66px;letter-spacing:3px" fill="#2a1d12" stroke="#efe4cc" stroke-width="5" paint-order="stroke">{NM}</text>'))],
    bk: BWBK2, sure: 'a' });
  // 1997 (Berkman, Halladay): a black textured card, the photo in a rounded window ringed in light blue, Bowman at the
  // top right, the first and last names in a heavy typewriter face on a blue plate at the lower left, the team's mark
  // at the lower right
  var BW97 = { bg: 'repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 .3cqw,transparent .3cqw 1cqw),#121418', tex: 'grain',
    ph: P(9.6, 11.4, 80.8, 101.6, { br: '4cqw', b: '0 0 0 .3cqw #2a5a88', f: 'saturate(1.1) contrast(1.05)' }),
    L: [B(5, 7.4, 90, 125, { bg: 'linear-gradient(180deg,#b4d8f2,#7fb2de 60%,#6aa2d2)', rd: '7cqw', sh: '0 0 0 .5cqw #e8f2fa', zi: 0 }),
      K(62, 1.2, 34, 9.4),
      T('FN', 10, 115, 58, 7.4, { f: DOM, w: 900, z: 6.4, c: '#10161e', up: 1 }), T('LN', 10, 122, 58, 8, { f: DOM, w: 900, z: 6.6, c: '#10161e', up: 1 }),
      G(70, 116, 21, 13, { kind: 'primary' })],
    bk: BWBK2, sure: 'a' };
  def('bowman', 1997, BW97);
  // 1999 (Hamilton, Sabathia): a dark textured card with a silver sheen, the photo with rounded corners in a teal line,
  // Bowman at the top left, the signature up the photo's right side
  var BW99 = { bg: 'repeating-linear-gradient(91deg,transparent 0 .8cqw,rgba(235,235,235,.55) .8cqw .95cqw,transparent .95cqw 2.1cqw,rgba(200,200,200,.35) 2.1cqw 2.2cqw,transparent 2.2cqw 3.4cqw),repeating-linear-gradient(178deg,transparent 0 3cqw,rgba(255,255,255,.12) 3cqw 3.3cqw,transparent 3.3cqw 7cqw),#131313', tex: 'grain',
    ph: P(6.6, 8.6, 87, 116.4, { br: '1cqw 7cqw 1cqw 1cqw', b: '0 0 0 .9cqw #2aa7c2', f: 'saturate(1.08) contrast(1.05)' }),
    L: [B(80.6, 118.4, 18, 12, { bg: '#131313', rd: '6cqw 6cqw 0 0', sh: '0 0 0 .9cqw #2aa7c2', cp: 'inset(-2cqw -2cqw 3.4cqw -2cqw)' }), G(83.4, 120.4, 11.6, 7.4, { kind: 'primary' }),
      K(5, 1.6, 30, 9.6), S(48, 68, 80, 14, { c: '#151515', z: 9, rot: -90 })],
    bk: BWBK2, sure: 'a', note: 'no printed name on the front' };
  def('bowman', 1999, BW99);
  def('bowman', [1998].concat(range(2000, 2004)), Object.assign({}, BW99, { sure: 'c' }));
  // 2005 (Kemp): a black card with cyan bars down both side edges, the photo in a window rounded deep at its top right
  // and lower left, a black quarter disc at the top left holding the cyan B and FIRST YEAR round its edge, the photo's
  // foot washed pale and ribbed with the signature and the name in wide black capitals on it, Bowman in black edged in
  // silver on a black sweep at the lower right
  var BW05 = { bg: '#121314', ph: P(4.2, 3.2, 91.6, 130.6, { br: '1cqw 15cqw 1cqw 15cqw', f: 'saturate(1.08) contrast(1.06)' }),
    L: [B(0, 44, 4.2, 64, { bg: 'repeating-linear-gradient(180deg,#2fb4ea 0 .9cqw,#121314 .9cqw 2cqw)' }), B(95.8, 44, 4.2, 64, { bg: 'repeating-linear-gradient(180deg,#2fb4ea 0 .9cqw,#121314 .9cqw 2cqw)' }),
      B(4.2, 104, 91.6, 29.8, { bg: 'repeating-linear-gradient(0deg,rgba(60,50,30,.10) 0 .3cqw,transparent .3cqw .9cqw),linear-gradient(180deg,rgba(236,232,218,0),rgba(236,232,218,.78) 22%,rgba(236,232,218,.9))', rd: '0 0 1cqw 15cqw' }),
      V(0, 0, 35, 35, svt(400, 400, '<defs><path id="bw05a" d="M60 316A322 322 0 0 0 316 60"/></defs><path d="M0 0H380A380 380 0 0 1 0 380Z" fill="#121314"/><text style="' + sHV + ';font-weight:700;font-size:40px;letter-spacing:7px" fill="#fff"><textPath href="#bw05a" startOffset="50%" text-anchor="middle">FIRST YEAR</textPath></text>')),
      K(5, 2.4, 14, 12.6),
      S(6, 93, 74, 17, { c: '#1a1a1a', z: 14 }),
      V(52, 112, 48, 28, svt(480, 280, '<path d="M480 0V280H40C200 270 330 190 480 0Z" fill="#121314"/>')),
      V(66, 112.5, 30, 8, svt(380, 100, '<text x="190" y="74" text-anchor="middle" textLength="350" lengthAdjust="spacingAndGlyphs" style="font-family:\'Wax F Kaushan Script\',\'Wax Script\',cursive;font-size:76px" fill="#151515" stroke="#b9b9b9" stroke-width="5" paint-order="stroke">Bowman</text>')),
      V(14, 118.6, 50, 13, svt(500, 160, '<text data-fit="480" x="250" y="72" text-anchor="middle" style="font-family:\'Wax F Michroma\',sans-serif;font-size:74px" fill="#222" stroke="#222" stroke-width="5">{FN}</text><text data-fit="480" x="250" y="152" text-anchor="middle" style="font-family:\'Wax F Michroma\',sans-serif;font-size:74px" fill="#222" stroke="#222" stroke-width="5">{LN}</text>'))],
    bk: BWBK2, sure: 'a' };
  def('bowman', 2005, BW05);
  def('bowman', range(2006, 2025), Object.assign({}, BW05, { sure: 'c' }));

  // ── Play Ball (Gum, Inc., owned by Topps) ───────────────────────────────────────────────────────────────────
  // 1939 (DiMaggio): a black-and-white photograph to a thin gray edge, no words on the front
  def('playball', 1939, { bg: '#d6d2c8', tex: ['grain', 'fade'], ph: P(3.4, 3.4, 93.2, 133.2, { f: 'grayscale(1) contrast(1.12) brightness(1.02)' }), L: [], bk: bk('early', { st: '#e7dfc8', hd: '#1f1f1f' }), sure: 'a', note: 'a black-and-white photograph, the name only on the back' });
  // 1940 (DiMaggio): the photograph in a drawn frame on a white card, the name in bold capitals on the frame's plate at
  // the foot between a glove at the left and a mask and bat at the right
  var PB40 = function (col) {
    return { bg: '#f1eee6', tex: ['grain', 'fade'], ph: P(6, 5, 88, 114, col ? { f: 'saturate(1.35) contrast(1.04) sepia(.18)', bg: 'linear-gradient(180deg,#7a3c6a 0 60%,#d9d24a 60%)' } : { f: 'grayscale(1) contrast(1.1)' }),
      L: [B(3.4, 3, 93.2, 134, { sh: col ? 'inset 0 0 0 .45cqw #3f6fb0, inset 0 0 0 1.4cqw #f1eee6, inset 0 0 0 1.75cqw #3f6fb0' : 'inset 0 0 0 .45cqw #333, inset 0 0 0 1.4cqw #f1eee6, inset 0 0 0 1.75cqw #333' }),
        V(3.6, 117, 92.8, 17, svt(928, 170, '<path d="M40 30H888L900 150H28Z" fill="#f1eee6" stroke="#333" stroke-width="5"/><path d="M76 52H852" stroke="#333" stroke-width="3"/>' +
          '<g fill="none" stroke="#333" stroke-width="4"><path d="M44 120C40 70 70 52 100 60 120 64 128 96 116 128 100 150 60 150 44 120Z"/><path d="M64 80 70 128M84 72 90 128M104 74 104 124"/><path d="M820 70 900 150M830 60 840 70"/><rect x="786" y="74" width="50" height="60" rx="14"/><path d="M796 90H826M796 108H826M811 78V130"/></g>' +
          '<text data-fit="620" x="464" y="122" text-anchor="middle" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-size:56px;letter-spacing:3px" fill="#222">{NM}</text>'))],
      bk: bk('early', { st: '#e7dfc8', hd: '#1f1f1f' }), sure: 'a' };
  };
  def('playball', 1940, PB40(false));
  // 1941 (DiMaggio): the same frame in color, the tinted photograph on a violet sky and a yellow-green field
  def('playball', 1941, Object.assign(PB40(true), { note: 'the photographs tinted in color' }));

  // ── The public domain: tobacco and candy cards ──────────────────────────────────────────────────────────────
  var PDBK = function (ink, st) { return { st: st || '#efe6cc', ink: ink, hd: ink, hi: st || '#efe6cc', bx: '#f7f0dc' }; };
  // Old Judge N172 (Keefe, 1887): a sepia studio photograph mounted on a tan card with rounded corners, the name written
  // faintly at the photo's foot, OLD JUDGE CIGARETTES in tall capitals along the card's foot and Goodwin & Co., New York.
  // small at its right
  def('oldjudge', range(1887, 1890), { bg: '#c7b48c', tex: ['grain', 'fade'], ph: P(5, 4, 90, 115, { f: 'sepia(.85) saturate(.7) contrast(.92) brightness(1.08)', br: '1.4cqw', b: '0 0 0 .4cqw rgba(80,60,35,.5)' }),
    L: [V(7, 108.5, 80, 9, svt(800, 90, '<text data-fit="790" x="6" y="62" style="font-family:\'Wax Script\',cursive;font-size:50px" fill="rgba(248,241,226,.92)" stroke="rgba(36,24,12,.6)" stroke-width="7" paint-order="stroke">{NM}, {ps} {CT}</text>'), { pm: 'abbr' }),
      V(4, 121, 70, 14, svt(700, 140, '<text data-fit="690" x="6" y="112" style="font-family:\'Wax F Pathway Gothic One\',sans-serif;font-size:104px;letter-spacing:3px" fill="#3d2c18">OLD JUDGE CIGARETTES</text>')),
      V(75, 122, 22, 12, svt(220, 120, '<text x="110" y="52" text-anchor="middle" textLength="200" lengthAdjust="spacingAndGlyphs" style="' + sOST + ';font-size:42px" fill="#3d2c18">Goodwin &amp; Co.,</text><text x="110" y="100" text-anchor="middle" style="' + sOST + ';font-size:40px" fill="#3d2c18">New York.</text>'))],
    bk: PDBK('#3b2a17', '#ece2c6'), sure: 'a', note: 'sepia studio photographs on card stock, N172' });
  // T206 (Wagner, 1909): a portrait on a field of one color in a white border, the last name and the city at the foot in
  // brown capitals and small capitals
  def('t206', range(1909, 1911), { bg: '#f8f5ec', tex: ['grain', 'fade'], pal: ['#e8a33a', '#7fb0cf', '#d9c447', '#9cbf7e', '#d77a4c', '#b8c2c9', '#e3b6a2'],
    ph: P(5, 3.6, 90, 125.4, { cut: true, bg: 'pk', f: 'saturate(1.35) contrast(1.02) brightness(1.04) sepia(.12)' }),
    L: [V(4, 129.8, 92, 6.6, svt(920, 66, '<text data-fit="840" x="460" y="50" text-anchor="middle" style="' + sHV + ';font-weight:500;font-size:42px;letter-spacing:6px" fill="#3a3326">{LN}, {CT}</text>'))],
    bk: PDBK('#26324f'), sure: 'a', note: 'a portrait on a field of color; the last name and city under it' });
  // T205 (McGraw, 1911): a portrait painted to the edges in a thin gold border, the team's mark at the top left, the
  // nickname spaced in capitals at the top right, the signature across the chest, OF THE and the team at the foot
  def('t205', 1911, { bg: 'linear-gradient(135deg,#d9b65a,#a8862e 40%,#e3c470 60%,#9a7a2a)', tex: ['grain', 'fade'], ph: P(2.8, 2.8, 94.4, 134.4, { cut: true, bg: 'linear-gradient(180deg,#e9a46a,#d98a50)', f: 'saturate(1.2) contrast(1.02) sepia(.25)', b: '0 0 0 .4cqw #6a5222' }),
    L: [
      // the American League: a field of green round a red diamond the head sits in, its top tip white
      V(2.8, 2.8, 94.4, 134.4, svt(944, 1344, '<path fill-rule="evenodd" fill="#4f9a3a" d="M0 0H944V1344H0Z M472 110 L905 760 L472 1344 L39 760Z"/>' +
        '<path fill="none" stroke="#e2402a" stroke-width="62" stroke-linejoin="miter" d="M472 150 L870 760 L472 1300 L74 760Z"/>' +
        '<path fill="#f4efe2" d="M472 110 L560 242 L384 242Z"/><path fill="none" stroke="#2c2416" stroke-width="5" d="M472 110 L905 760 L472 1344 L39 760Z"/>'), { when: 'al', zi: 2 }),
      G(5, 5, 20, 15, { zi: 3 }), V(30, 4.6, 66, 9, svt(660, 90, '<text data-fit="650" x="656" y="70" text-anchor="end" style="' + sOST + ';font-size:66px;letter-spacing:10px" fill="#1f1a14" stroke="#f0d8a8" stroke-width="6" paint-order="stroke">{TM}</text>'), { zi: 3 }),
      S(8, 98, 84, 22, { c: '#1f1a14', z: 12, when: '!al' }),
      V(28, 121, 68, 14, svt(680, 140, '<g stroke="#f0d8a8" stroke-width="5" paint-order="stroke"><text x="660" y="52" text-anchor="end" style="' + sOST + ';font-size:38px;letter-spacing:5px" fill="#1f1a14">OF THE</text><text data-fit="660" x="660" y="110" text-anchor="end" style="' + sOST + ';font-size:42px;letter-spacing:4px" fill="#1f1a14">{CT} {LGW}</text></g>'), { when: '!al' }),
      // the ribbon over crossed bats, a ball, a mitt and a mask
      V(2.8, 104, 94.4, 33.2, svt(944, 332, '<g stroke="#5a3a1a" stroke-width="4"><path d="M120 330 L700 40" stroke="#c9924a" stroke-width="26" stroke-linecap="round"/><path d="M824 330 L244 40" stroke="#c9924a" stroke-width="26" stroke-linecap="round"/></g>' +
        '<ellipse cx="140" cy="262" rx="98" ry="70" fill="#8a5a2c" stroke="#3a2412" stroke-width="5"/><path d="M90 250 q50 -40 100 0" fill="none" stroke="#3a2412" stroke-width="4"/>' +
        '<g fill="none" stroke="#3a3a3a" stroke-width="9"><ellipse cx="806" cy="262" rx="74" ry="66"/><path d="M736 240 H876 M736 286 H876 M772 200 V324 M840 200 V324"/></g>' +
        '<circle cx="472" cy="276" r="30" fill="#f6f2e6" stroke="#b0402a" stroke-width="4"/>' +
        '<path d="M60 108 L150 80 L150 170 L60 150 L94 128Z M884 108 L794 80 L794 170 L884 150 L850 128Z" fill="#d8e4ee" stroke="#3a4a5a" stroke-width="4"/>' +
        '<path d="M140 74 Q472 40 804 74 L804 172 Q472 138 140 172Z" fill="#eef4f8" stroke="#3a4a5a" stroke-width="5"/>' +
        '<text data-fit="620" x="472" y="140" text-anchor="middle" style="' + sOST + ';font-size:58px;letter-spacing:3px" fill="#1d2a3a">{NM} <tspan style="font-size:40px">{CT} {LGA}</tspan></text>'), { when: 'al', zi: 3 })],
    bk: PDBK('#2a2015'), sure: 'a', note: 'the gold border' });
  // T207 (Daubert, 1912): a portrait on a deep brown ground in a thin cream border, the last name and team in spaced
  // capitals in a framed band at the foot
  def('t207', 1912, { bg: '#eadac0', tex: ['grain', 'fade'], ph: P(4.4, 4, 91.2, 118, { bg: 'linear-gradient(180deg,#3e1e16,#5a2c1e)', f: 'saturate(.95) sepia(.3) contrast(1.06)', b: '0 0 0 .35cqw #2a1a10' }),
    L: [B(4.4, 124.2, 91.2, 10.6, { bg: '#f3e6d0', sh: 'inset 0 0 0 .35cqw #2a1a10' }),
      V(4.4, 124.2, 91.2, 10.6, svt(912, 106, '<text data-fit="880" x="456" y="72" text-anchor="middle" style="' + sHV + ';font-weight:500;font-size:46px;letter-spacing:5px" fill="#2a1a10">{LN}-{CT}-{LGA}</text>'))],
    bk: PDBK('#3b2a17'), sure: 'a', note: 'the brown background' });
  // Cracker Jack (Wagner, 1914): a tinted portrait on a red field, Cracker Jack and BALL PLAYERS in navy at the top, the
  // last name and team in small capitals in the cream band at the foot
  def('crackerjack', [1914, 1915], { bg: '#f3ead4', tex: ['grain', 'fade'], ph: P(3.8, 3.6, 92.4, 120, { cut: true, bg: '#ec4a36', f: 'saturate(1.1) sepia(.2) contrast(1.05) brightness(1.04)' }),
    L: [V(8, 5.4, 84, 17, svt(840, 170, '<text x="420" y="92" text-anchor="middle" textLength="760" lengthAdjust="spacingAndGlyphs" style="font-family:\'Wax F Coustard\',Georgia,serif;font-weight:900;font-size:96px" fill="#1f2f62" stroke="#f3ead4" stroke-width="6" paint-order="stroke">Cracker Jack</text>' +
        '<text x="420" y="156" text-anchor="middle" textLength="560" lengthAdjust="spacing" style="' + sHV + ';font-weight:700;font-size:50px" fill="#1f2f62" stroke="#f3ead4" stroke-width="5" paint-order="stroke">BALL PLAYERS</text>')),
      V(4, 125, 92, 10, svt(920, 100, '<text data-fit="880" x="460" y="64" text-anchor="middle" style="' + sCP + ';font-weight:700;font-size:44px;font-variant:small-caps;letter-spacing:2px" fill="#2a2015">{LN}, <tspan style="font-size:34px">{CT} - {LGW}</tspan></text>'))],
    bk: PDBK('#2a2015'), sure: 'a', note: 'the red background' });
  // The Sporting News M101 (Ruth, 1916): a black-and-white photograph in a ruled frame on cream, the name, position and
  // team in Clarendon under it
  def('m101', [1916, 1917], { bg: '#efe3bf', tex: ['grain', 'fade'], ph: P(6.6, 4, 86.8, 104, { f: 'grayscale(1) sepia(.15) contrast(1.06)', b: '0 0 0 .6cqw #efe3bf, 0 0 0 .95cqw #2a2620' }),
    L: [T('NM', 6, 110.6, 88, 7, { f: DOM, w: 700, z: 5.2, c: '#1a1714', al: 'c', up: 1, ls: '.08em' }),
      V(6, 117.6, 88, 7, svt(880, 70, '<text data-fit="860" x="440" y="50" text-anchor="middle" style="font-family:\'Wax F Domine\',Georgia,serif;font-weight:700;font-size:46px" fill="#1a1714">{PS}.—{ft}</text>'))],
    bk: PDBK('#111', '#f4f2ec'), sure: 'a', note: 'black-and-white photographs, The Sporting News' });
  // American Caramel: E90-1 (Wagner, 1909): a tinted figure on a field of color in a white border, the name, position
  // and team in a line of roman at the foot; E121 (Ruth, 1922): a sepia photograph in an oval in a printed scrollwork
  // frame, the name and the position and team in spaced capitals under it
  def('amcaramel', range(1909, 1915), { bg: '#f8f6ef', tex: ['grain', 'fade'], pal: ['#e04a35', '#d9c447', '#7fb0cf', '#9cbf7e', '#e8a33a'],
    ph: P(4.6, 3.4, 90.8, 124, { cut: true, bg: 'pk', f: 'saturate(1.25) sepia(.15) contrast(1.04)' }),
    L: [V(4, 128.4, 92, 8, svt(920, 80, '<text data-fit="900" x="460" y="58" text-anchor="middle" style="' + sOST + ';font-weight:700;font-size:50px" fill="#1f1a14">{ln}, {ps}, {ct}</text>'))],
    bk: PDBK('#2a2015'), sure: 'a', note: 'E90-1' });
  def('amcaramel', range(1916, 1922), { bg: 'repeating-radial-gradient(circle at 50% 45%,rgba(120,90,40,.16) 0 .5cqw,transparent .5cqw 1.6cqw),#e8d6a8', tex: ['grain', 'fade'],
    ph: P(13, 8, 74, 98, { s: 'oval', f: 'sepia(.85) saturate(.9) contrast(1.05) brightness(1.02)', b: '0 0 0 .6cqw #b08a4a, 0 0 0 1.1cqw #e8d6a8, 0 0 0 1.4cqw #8a6a32' }),
    L: [B(5, 4, 90, 132, { sh: 'inset 0 0 0 .35cqw #8a6a32, inset 0 0 0 1.4cqw rgba(232,214,168,.4), inset 0 0 0 1.7cqw #8a6a32' }),
      T('NM', 8, 112, 84, 6.6, { f: HV, w: 700, z: 4, c: '#6a4a24', al: 'c', up: 1, ls: '.08em' }),
      V(8, 119, 84, 5.6, svt(840, 56, '<text data-fit="820" x="420" y="42" text-anchor="middle" style="' + sHV + ';font-weight:700;font-size:34px;letter-spacing:2px" fill="#6a4a24">{PF}, {FT}</text>'))],
    bk: PDBK('#2a2015'), sure: 'a', note: 'E121' });

  // ── Goudey (Upper Deck) ─────────────────────────────────────────────────────────────────────────────────────
  // 1933 (Ruth, Foxx, Gehrig, Ott): a painted portrait on a field of color to a thin cream edge, the name in black
  // capitals at the top left, BIG LEAGUE CHEWING GUM in white on a red band along the foot
  def('goudey', 1933, { bg: '#f3ecd6', tex: ['grain', 'fade'], ph: P(2.6, 2.4, 94.8, 133, { cut: true, bg: 'field', f: 'paint' }),
    L: [T('NM', 5, 5, 64, 8, { f: JOST, w: 600, z: 5.2, c: '#24305e', up: 1, ls: '.04em' }),
      V(3.6, 124.6, 92.8, 11.4, '<svg viewBox="0 0 928 114" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="928" height="114" fill="#e2353f"/><text x="20" y="90" textLength="560" lengthAdjust="spacingAndGlyphs" style="font-family:\'Helvetica Neue\',Helvetica,\'Wax F Arimo\',Arial,sans-serif;font-weight:500;font-size:88px" fill="#fff">BIG LEAGUE</text><text x="760" y="50" text-anchor="middle" textLength="290" lengthAdjust="spacingAndGlyphs" style="font-family:\'Helvetica Neue\',Helvetica,\'Wax F Arimo\',Arial,sans-serif;font-weight:500;font-size:44px" fill="#fff">CHEWING</text><text x="760" y="98" text-anchor="middle" style="font-family:\'Helvetica Neue\',Helvetica,\'Wax F Arimo\',Arial,sans-serif;font-weight:500;font-size:44px" fill="#fff">GUM</text></svg>')],
    bk: bk('early', { st: '#efe6cc', hd: '#2a2a2a' }), sure: 'a', note: 'painted portraits on a field of color' });
  // 1934 (Gehrig, Greenberg): a painted close portrait on yellow with drawn ballplayers in black at the left, the name
  // in black capitals at the top right, a blue band across the foot with Lou Gehrig says... in white script (the small
  // portrait of Gehrig on the band is this card's player in blue, since a card here carries one player)
  def('goudey', 1934, { bg: '#f3ecd6', tex: ['grain', 'fade'], ph: P(2.6, 2.4, 94.8, 133, { cut: true, bg: '#f1d63a', f: 'paint' }),
    L: [V(2.6, 40, 30, 56, '<svg viewBox="0 0 300 560" xmlns="http://www.w3.org/2000/svg">' + fig('throw', 14, 70, 150, 270, { c: '#22382c' }) + fig('field', 120, 250, 175, 176, { c: '#22382c' }) + '<path d="M20 470 80 440 140 470 80 500Z" fill="none" stroke="#22382c" stroke-width="5"/></svg>'),
      V(60, 40, 40, 60, '<svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg"><g stroke="#f4eec8" stroke-width="6" fill="none"><path d="M20 160 400 40M60 300 400 200M100 430 400 360"/></g>' + fig('run', 286, 30, 80, 124, { c: '#22382c' }) + '</svg>'),
      T('NM', 36, 3.6, 60, 8, { f: JOST, w: 700, z: 5.4, c: '#151515', al: 'r', up: 1 }),
      V(2.6, 112, 94.8, 23.4, '<svg viewBox="0 0 948 234" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 120 948 0V234H0Z" fill="#1f3a9a"/><text x="250" y="190" style="font-family:\'Wax Script\',cursive;font-size:92px" fill="#fff">Lou Gehrig</text><text x="760" y="205" style="font-family:\'Wax Script\',cursive;font-size:60px" fill="#fff">says...</text></svg>'),
      I(4, 115.4, 22, 20, { sil: { bg: 'none', c: '#f3ecd6', k: 'bat', gd: 0, pad: [.08, .1, .06, .1] }, f: 'grayscale(1) sepia(.4) hue-rotate(190deg) saturate(2.2) contrast(1.1) brightness(1.05)', pos: '50% 10%', zm: 1.6, zi: 4 })],
    bk: bk('early', { st: '#efe6cc' }), sure: 'a' });
  // 1935 (Ruth, McManus, Brandt, Maranville): the four-in-one, four heads in a red frame, each with a name and team in
  // white; this card's player is two of them (his two photos), the other two places a plain painted field with his
  // name and team, since a card here carries one player
  def('goudey', 1935, { bg: '#c8352b', tex: ['grain', 'fade'], ph: P(3.6, 3.6, 45.6, 65.2, { f: 'saturate(1.3) contrast(.98) brightness(1.04) sepia(.12)', bg: '#e9c46a' }),
    L: [B(50.8, 3.6, 45.6, 65.2, { bg: '#e6c27a' }), I(50.8, 3.6, 45.6, 65.2, { zi: 2, sil: { bg: 'none', g: '#e6c27a', pad: [.1, .06, .06, .24] }, f: 'saturate(1.3) contrast(.98) brightness(1.04) sepia(.18)', pos: '50% 6%', zm: 1.7 }),
      B(3.6, 70.8, 45.6, 65.6, { bg: '#9cc0d8' }), I(3.6, 70.8, 45.6, 65.6, { zi: 2, sil: { bg: 'none', g: '#9cc0d8', pad: [.1, .06, .06, .24] }, f: 'saturate(1.2) contrast(1) brightness(1.06) sepia(.3) hue-rotate(-8deg)', pos: '50% 6%', zm: 1.7 }),
      I(50.8, 70.8, 45.6, 65.6, { zi: 2, sil: { bg: '#e3d3a8', pad: [.08, .1, .24, .1] }, f: 'saturate(1.3) contrast(.98) brightness(1.04) sepia(.12)', pos: '50% 6%', zm: 1.6 }),
      B(48.6, 3, 2.8, 134, { bg: '#c8352b' }), B(3, 68.4, 94, 2.8, { bg: '#c8352b' }),
      V(4, 52, 44, 16, svt(440, 160, '<text data-fit="420" x="20" y="70" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-size:56px" fill="#1e2f66">{LN}</text><text data-fit="420" x="40" y="126" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-style:italic;font-size:42px" fill="#1e2f66">{TM}</text>'), { zi: 4 }),
      V(52, 10, 14, 54, svt(140, 540, '<text data-fit="500" transform="translate(70 520) rotate(-90)" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-size:56px" fill="#1e2f66">{LN}</text><text data-fit="300" transform="translate(126 520) rotate(-90)" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-style:italic;font-size:40px" fill="#1e2f66">{TM}</text>'), { zi: 4 }),
      V(5, 78, 14, 54, svt(140, 540, '<text data-fit="500" transform="translate(70 520) rotate(-90)" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-size:56px" fill="#1e2f66">{LN}</text>'), { zi: 4 }),
      V(52, 118, 44, 16, svt(440, 160, '<text data-fit="420" x="220" y="70" text-anchor="middle" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-size:56px" fill="#1e2f66">{LN}</text><text data-fit="420" x="220" y="126" text-anchor="middle" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-style:italic;font-size:42px" fill="#1e2f66">{TM}</text>'), { zi: 4 })],
    bk: bk('early', { st: '#efe6cc' }), sure: 'b', note: 'the four-in-one: the other three heads of a real card are this player again, closer, since a card here carries one player' });
  // 1936 (Greenberg): a black-and-white photograph to a white edge with the signature in white across its foot
  // (1937, 1939, 1940: Goudey's few cards of those years, the same look)
  var GD36 = { bg: '#f6f4ee', tex: ['grain', 'fade'], ph: P(3.4, 3.4, 93.2, 133.2, { f: 'grayscale(1) contrast(1.16) brightness(1.02)' }),
    L: [S(26, 112, 68, 22, { c: '#fff', z: 11 })], bk: bk('early', { st: '#efe6cc' }), sure: 'a' };
  def('goudey', 1936, GD36);
  def('goudey', [1937, 1939, 1940], Object.assign({}, GD36, { sure: 'c', note: "Goudey's few cards of the year, drawn as 1936" }));
  // 1938 Heads-Up (DiMaggio): a large photographed head on a small drawn cartoon body, on tan, little ink cartoons in
  // the top corners with a line about the player under each, the name and team on a yellow band at the foot. The bodies
  // and cartoons are the game's own paintings in the set's manner (art/goudey38, SOURCES.md): a batter, a hitter through
  // his swing, a pitcher, an infielder, a catcher and an outfielder, each with an open collar where the head sits (G38:
  // [width, height, collar x, collar y, collar width] in the picture's pixels); the cartoon's captions are true, from
  // his card season (cardface.js headsUp)
  var G38 = { bat: [291, 480, 142, 122, 60], swing: [375, 480, 174, 22, 60], pitch: [345, 480, 174, 80, 70], field: [576, 480, 290, 26, 119],
    'catch': [429, 480, 212, 20, 96], reach: [315, 480, 153, 142, 46], side: { slide: [220, 174], leap: [148, 220], ball: [220, 97], fan: [174, 220] } };
  def('goudey', 1938, { bg: 'linear-gradient(180deg,#e6c591,#dcb57a)', tex: ['grain', 'fade'], ph: P(30, 12, 40, 47, { s: 'oval', zi: 3, head: 1, mk: 'radial-gradient(ellipse 40% 54% at 50% 44%, #000 86%, transparent 100%)', pos: '50% 8%', zm: 1.45, zo: '50% 12%', cut: { bg: 'transparent', edge: 1 }, face: '0.5,0.46,0.6', hd: '50% 55%|1', f: 'saturate(1.3) contrast(1.02) brightness(1.05) sepia(.1)' }),
    L: [['hu', 0, 0, 100, 140, { art: G38, nx: 50, ny: 56.5, foot: 120.5, half: 47, cw: 13, zi: 2, spots: [[2.5, 4, 22, 15], [75.5, 4, 22, 15]], wrap: 14, fz: 30, ink: '#2a2015' }],
      B(4, 122.6, 92, 10.6, { bg: '#f2c43a', sh: '0 0 0 .3cqw #7a5a1a' }),
      V(4, 122.6, 92, 10.6, svt(920, 106, '<text data-fit="900" x="460" y="72" text-anchor="middle" style="font-family:\'Wax F Jost\',sans-serif;font-weight:700;font-size:52px" fill="#2a2015">{NM}, <tspan style="font-style:italic;font-weight:500">{tm}</tspan></text>'))],
    bk: bk('early', { st: '#efe6cc' }), sure: 'b', note: 'Heads-Up: the drawn bodies and side cartoons are the game\'s own, in the set\'s manner' });
  // 1941 (Hubbell): a black-and-white head and shoulders cut out on a flat field of one color (yellow, blue, red, green),
  // BIG LEAGUE Gum in a disc at the top right, the name and the team and position in plain capitals on the field at the foot
  def('goudey', 1941, { bg: 'pk', pal: ['#f0c83c', '#4f86c6', '#d8452f', '#58a35a'], tex: ['grain', 'fade'],
    ph: P(4, 6, 92, 112, { cut: true, bg: 'pk', f: 'grayscale(1) contrast(1.16) brightness(1.04)' }),
    L: [K(72, 3, 24, 24), B(3, 119.4, 94, .45, { bg: '#2a2015' }),
      T('NM', 6, 120.6, 88, 7.4, { f: JOST, w: 700, z: 5, c: '#1a1714', al: 'c', up: 1, ls: '.06em' }),
      V(6, 128.4, 88, 5.6, svt(880, 56, '<text data-fit="860" x="440" y="42" text-anchor="middle" style="font-family:\'Wax F Jost\',sans-serif;font-weight:600;font-size:36px;letter-spacing:2px" fill="#1a1714">{TM}—{PF}</text>'))],
    bk: bk('early', { st: '#efe6cc' }), sure: 'a' });

  // ── Upper Deck ──────────────────────────────────────────────────────────────────────────────────────────────
  // the type of the Upper Deck brands' fronts: HV, HVC, CP, TNR (set before Bowman, above)
  // a printed speckle (1989 Upper Deck's turf and base path): two dot screens over a color
  function speck(base, dk, lt) { return 'radial-gradient(circle,' + dk + ' 28%,transparent 36%) 0 0/1.05cqw 1.05cqw,radial-gradient(circle,' + lt + ' 24%,transparent 32%) .45cqw .55cqw/1.3cqw 1.3cqw,' + base; }
  var UDBK = bk('white', { pn: 'fact' });
  // 1989 (Griffey #1, Sheffield, Randy Johnson): a light gray border, the photo boxed in a thin black line with a strip
  // down its right side, brown speckled base path and green speckled turf with a white chalk line; the position in a
  // gray tab at the photo's top right, the name in light condensed type at the lower right, the hologram-colored mark
  // at the lower left
  def('upperdeck', 1989, { pos: 'of', bg: '#eeebe5', tex: 'grain', ph: P(4, 3.4, 78.8, 122.4, { f: 'saturate(1.06) contrast(1.05)' }),
    L: [B(82.6, 3.4, 13.9, 122.4, { bg: speck('#3f8a3c', 'rgba(20,50,15,.6)', 'rgba(190,235,150,.45)') }),
      B(82.6, 3.4, 5.4, 122.4, { bg: speck('#9b7046', 'rgba(45,22,6,.62)', 'rgba(245,205,150,.5)') }),
      V(88.2, 3.4, 3.6, 53, '<svg viewBox="0 0 36 530" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 0V520H30V0" fill="none" stroke="#fbfbf6" stroke-width="5"/></svg>'),
      B(4, 3.4, 92.5, 122.4, { sh: 'inset 0 0 0 .42cqw #262626' }),
      B(77, 5, 5.4, 5.4, { bg: '#5e5e5e', rd: .5, sh: 'inset 0 0 0 .3cqw #c8c8c8' }), T('PS', 77, 5, 5.4, 5.4, { f: HV, w: 700, z: 3.4, c: '#fff', al: 'c' }),
      T('nm', 24, 128.2, 73, 9, { f: HVC, w: 500, z: 7.2, c: '#1c1c1c', al: 'r' }), K(3, 128.4, 11.5, 9)],
    bk: Object.assign({}, UDBK, { note: 'the hologram on the back is not drawn' }), sure: 'a' });
  // 1990 (Sosa): white, the photo boxed in a thin dark line, a green and gold rule along its top from the position tab
  // at the left to the diamond mark at the right, the name in bold Helvetica under the photo at the left
  def('upperdeck', 1990, { pos: 'of', bg: '#f7f6f2', tex: 'grain', ph: P(3.3, 8.4, 92.2, 122.4, { b: '0 0 0 .35cqw #2a2a2a', f: 'saturate(1.08) contrast(1.04)' }),
    L: [V(9.6, 3.7, 72, 3.8, '<svg viewBox="0 0 720 38" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="720" height="19" fill="#2c7a3a"/><rect y="19" width="720" height="19" fill="#e6d27c"/></svg>'),
      B(3.3, 3.2, 6.3, 5.6, { bg: '#6e6e6e', sh: 'inset 0 0 0 .35cqw #d0d0d0' }), T('PS', 3.3, 3.2, 6.3, 5.6, { f: HV, w: 700, z: 3.3, c: '#fff', al: 'c' }),
      K(77.6, 0.4, 18.4, 14.6), T('nm', 3.6, 131.4, 80, 7, { f: HV, w: 700, z: 5.2, c: '#2a2a2a' })],
    bk: UDBK, sure: 'a' });
  // 1991 (Chipper Jones, Bo Jackson, Bagwell): white, the photo with its top left corner rounded away round the mark, a
  // green bar down its left side that turns along the foot, a salmon band under the photo with the name, the position
  // in a gray disc and the team's mark on a white home plate at the lower right
  def('upperdeck', 1991, { bg: '#f8f7f3', tex: 'grain', ph: P(9.4, 4.6, 86.6, 123.8, { f: 'saturate(1.08) contrast(1.04)' }),
    L: [V(9.4, 4.6, 10, 10, '<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 0H100A100 100 0 0 0 0 100Z" fill="#f8f7f3"/></svg>'),
      B(4.4, 129.7, 76, 6.9, { bg: '#f1b48c' }), B(4.4, 19, 3.1, 114, { bg: speck('#2f8a3f', 'rgba(15,60,20,.55)', 'rgba(170,230,150,.4)') }),
      B(4.4, 129.7, 19.6, 3.2, { bg: speck('#2f8a3f', 'rgba(15,60,20,.55)', 'rgba(170,230,150,.4)') }),
      B(7.6, 120.4, 7.4, 7.4, { bg: '#dcdcdc', rd: 50, sh: '0 0 0 .5cqw #fff' }), T('PS', 7.6, 120.4, 7.4, 7.4, { f: HV, w: 700, z: 2.8, c: '#8a8a8a', al: 'c' }),
      T('nm', 24, 130, 48, 6.6, { f: HV, w: 700, z: 4.6, c: '#6b4a33', al: 'c' }),
      V(71.5, 111.5, 25, 26, '<svg viewBox="0 0 250 260" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M125 4 246 125V256H4V125Z" fill="#fff" stroke="#bdbdbd" stroke-width="5"/><path d="M125 22 228 125" stroke="#e6e6e6" stroke-width="4"/></svg>'),
      G(76.5, 120, 15, 14), K(1.6, 1.4, 17, 14)],
    bk: UDBK, sure: 'a' });
  // 1992 (Ripken): white, the photo lifted off the card by a gray shadow at its right and foot, the name in
  // Copperplate capitals at the top right, the mark at the top left with a baseball flying out of it
  def('upperdeck', 1992, { bg: '#f8f7f3', tex: 'grain', ph: P(4.4, 10.4, 90.4, 120.6, { b: '1.4cqw 1.6cqw 1.2cqw rgba(60,60,60,.45)', f: 'saturate(1.06) contrast(1.05)' }),
    L: [K(3.4, 1.6, 33, 10), T('NM', 38, 2.6, 57.4, 7.2, { f: CP, w: 700, z: 4.6, c: '#1b1b1b', al: 'r' })],
    bk: UDBK, sure: 'a' });
  // 1993 (Ozzie Smith): a white border, UPPER DECK spaced across the top of the photo, the name in gold script over a
  // band in the team's color fading out at the right, the team and position spaced in white capitals on a tan band
  def('upperdeck', 1993, { bg: '#fbfbf9', ph: P(2.4, 2.4, 95.2, 133.4, { f: 'saturate(1.12) contrast(1.06)' }),
    L: [K(7, 5.4, 87, 7), B(2.4, 120.4, 95.2, 6.4, { bg: 'linear-gradient(90deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.5)),t1' }),
      B(2.4, 126.8, 95.2, 7.4, { bg: 'linear-gradient(180deg,#ead6b8,#d0b08a)' }),
      T('nm', 18, 113.6, 64, 12, { f: 'var(--scr)', z: 10, c: '#e8b552', al: 'c', sh: 3 }),
      V(2.4, 127.2, 95.2, 6.8, '<svg viewBox="0 0 926 68" xmlns="http://www.w3.org/2000/svg"><text data-fit="910" x="463" y="50" text-anchor="middle" style="font-family:\'Helvetica Neue\',Helvetica,\'Wax F Arimo\',Arial,sans-serif;font-weight:700;font-size:40px;letter-spacing:14px" fill="#fff" stroke="#3a2614" stroke-width="5" paint-order="stroke">{TM} • {PS}</text></svg>')],
    bk: UDBK, sure: 'a' });
  // 1994 (Frank Thomas, Alex Rodriguez): the photo to the edges, a strip down the left with a second photo in black and
  // white, the name up it in copper foil (the first name in script), the team spaced up the right edge in copper, the
  // copper mark at the foot of the strip
  def('upperdeck', 1994, { bg: '#1b1b1b', ph: P(17.6, 0, 82.4, 140, { f: 'saturate(1.05) contrast(1.06)' }),
    L: [B(0, 0, 17.6, 140, { bg: 'repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 .4cqw,transparent .4cqw 1.2cqw),linear-gradient(180deg,#2a2622,#141210)' }),
      V(0, 0, 17.6, 62, '<svg viewBox="0 0 176 620" xmlns="http://www.w3.org/2000/svg"><text data-fit="610" transform="translate(150 615) rotate(-90)" style="font-family:\'Wax F Big Shoulders\',sans-serif;font-weight:900;font-size:190px;letter-spacing:4px" fill="#302c28">{PF}</text></svg>', { up: 1 }),
      I(0, 62, 17.6, 78, { sil: { bg: 'none', c: '#e2dccf', o: .8, gd: 0, pad: [.04, .06, .24, .06] }, f: 'grayscale(1) sepia(.2) contrast(1.2) brightness(.95)', pos: '50% 25%', zm: 1.2, o: .85 }), B(17.2, 0, .6, 140, { bg: '#b07848' }),
      V(0, 12, 17.6, 48, '<svg viewBox="0 0 176 480" xmlns="http://www.w3.org/2000/svg"><text data-fit="460" transform="translate(78 470) rotate(-90)" style="font-family:\'Wax Script\',cursive;font-size:56px" fill="#d39a68">{fn}</text><text data-fit="460" transform="translate(140 470) rotate(-90)" style="font-family:Copperplate,\'Copperplate Gothic Bold\',\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:58px" fill="#c98a58" stroke="#3a2210" stroke-width="1" paint-order="stroke">{LN}</text></svg>'),
      T('TM', 61, 66, 72, 5, { f: CP, w: 700, z: 3.6, c: '#c98a58', ls: '.9em', al: 'c', rot: -90 }), K(1.8, 120, 14, 14)],
    bk: UDBK, sure: 'a' });
  // 1995 (Chipper Jones, Nomo): the photo to the edges, the copper mark at the top left, the name in copper capitals
  // over a fine copper rule with a diamond, the team and position in white italic under it
  var UD95 = { bg: '#1b1b1b', ph: P(0, 0, 100, 140, { f: 'saturate(1.08) contrast(1.05)' }),
    L: [K(3, 5.4, 15.6, 14.6), B(0, 104, 100, 36, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55))' }),
      T('NM', 8, 120.6, 84, 8, { f: CP, w: 700, z: 6, c: '#d79a62', al: 'c', sh: 1 }),
      V(22, 128.6, 56, 2.6, '<svg viewBox="0 0 560 26" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 13H245M315 13H560" stroke="#d79a62" stroke-width="3"/><path d="M280 2 296 13 280 24 264 13Z" fill="#d79a62"/></svg>'),
      V(6, 131, 88, 7, '<svg viewBox="0 0 880 70" xmlns="http://www.w3.org/2000/svg"><text data-fit="870" x="440" y="50" text-anchor="middle" style="font-family:\'Times New Roman\',Times,\'Wax F Tinos\',Georgia,serif;font-style:italic;font-weight:700;font-size:44px" fill="#fff">{ft}<tspan style="font-size:34px;font-style:normal"> – {PS}</tspan></text></svg>')],
    bk: UDBK, sure: 'a' };
  def('upperdeck', 1995, UD95);
  // 1996 to 2000: the photo to the edges with the name in copper foil, as 1995 (not checked against a card of each year)
  def('upperdeck', range(1996, 2000), Object.assign({}, UD95, { sure: 'c' }));
  // 2001 (Pujols): the photo to the edges, the copper mark at the top left, the name in bronze condensed capitals at
  // the foot, the team's mark struck in copper on a plate at the lower right, the team's color glowing along the foot
  var UD01 = { bg: '#1b1b1b', ph: P(0, 0, 100, 140, { f: 'saturate(.92) contrast(1.04) sepia(.08)' }),
    L: [K(5.6, 3.6, 16, 11), B(0, 118, 100, 22, { bg: 'linear-gradient(90deg,rgba(0,0,0,0) 25%,t1 70%,rgba(0,0,0,0))', o: .35 }),
      B(0, 110, 76, 17, { bg: 'linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,.12) 50%,rgba(255,255,255,0))' }),
      T('NM', 6, 111, 66.6, 13, { f: "'Wax Block',var(--blk)", z: 9, c: '#6a4426', al: 'r', sh: 2 }),
      B(75.4, 103.4, 21.6, 28.4, { bg: 'linear-gradient(135deg,#4a2a14,#8a5a34 45%,#4e2e16 70%,#7a4c2a)', sh: 'inset 0 0 0 .45cqw #3a2210, .4cqw .4cqw 1cqw rgba(0,0,0,.5)' }),
      G(77.8, 106, 16.8, 17.4, { o: .5 }), T('yr', 75.8, 124.6, 20.8, 5.4, { f: CP, w: 700, z: 2.8, c: '#2a1608', al: 'c' })],
    bk: UDBK, sure: 'a' };
  def('upperdeck', 2001, UD01);
  // 2002 to 2010: as 2001 (not checked against a card of each year)
  def('upperdeck', range(2002, 2010), Object.assign({}, UD01, { sure: 'c' }));

  // ── Fleer ───────────────────────────────────────────────────────────────────────────────────────────────────
  def('fleer', 1963, { bg: WH, ph: P(6, 6, 88, 110, {}), L: [B(6, 118, 88, 17, { bg: 't1' }), T('NM', 8, 119, 84, 9, { f: 'blk', z: 6.6, c: 'i1', up: 1, al: 'c' }), T('ft', 8, 127.5, 84, 6, { f: 'cond', z: 4.6, c: 'i1', up: 1, al: 'c' })], bk: bk('gray', {}), sure: 'c' });
  var FLEER = {
    1981: { bg: WH, fr: 't1', pl: '#fff', pi: 't1' }, 1982: { bg: WH, fr: 't1', pl: 't1', pi: 'i1' }, 1983: { bg: '#bfb7a3', fr: '#fff', pl: '#fff', pi: 't1', lg: 1 },
    1984: { bg: WH, fr: 't1', pl: 't1', pi: 'i1', lg: 1 }, 1985: { bg: '#d9d4c7', fr: 't1', pl: 't1', pi: 'i1', lg: 1 }, 1986: { bg: '#1c2f73', fr: '#fff', pl: '#1c2f73', pi: '#fff', lg: 1 },
    1987: { bg: 'linear-gradient(180deg,#9fc4ef,#1c4fa0)', fr: '#fff', pl: '#1c4fa0', pi: '#fff', lg: 1 }, 1988: { bg: 'stripes', fr: '#fff', pl: '#fff', pi: '#c8102e', lg: 1 },
    1989: { bg: 'pins', fr: '#fff', pl: '#fff', pi: '#222', lg: 1 }, 1990: { bg: WH, fr: 't1', pl: 't1', pi: 'i1' }, 1991: { bg: '#f6d313', fr: '#111', pl: '#f6d313', pi: '#111', lg: 1 },
    1992: { bg: '#2f7d47', fr: '#e7d58e', pl: '#2f7d47', pi: '#fff', lg: 1 }, 1993: { bg: '#a8aab0', fr: '#fff', pl: '#a8aab0', pi: '#111' }, 1994: { bg: WH, fr: 't1', pl: 't1', pi: 'i1' }
  };
  Object.keys(FLEER).forEach(function (y) {
    var f = FLEER[y], L = [B(6, 117, 88, 18, { bg: f.pl }), T('NM', 8, 118, f.lg ? 64 : 84, 9, { f: 'blk', z: 6.6, c: f.pi, up: 1 }), T('pf', 8, 127, f.lg ? 64 : 60, 7, { f: 'cond', z: 4.8, c: f.pi, up: 1 })];
    if (f.lg) L.push(G(76, 117, 17, 18)); else L.push(K(66, 127, 26, 7, { c: f.pi }));
    def('fleer', +y, { bg: f.bg, ph: P(6, 6, 88, 109, { b: '0 0 0 .8cqw ' + f.fr }), L: L, bk: bk('gray', { st: +y >= 1990 ? '#efe9dc' : '#cdc4ac', hd: '#c8102e' }), sure: +y >= 1993 ? 'c' : 'b' });
  });
  def('fleer', range(1995, 2007), { bg: '#fff', ph: P(3, 3, 94, 134, { s: 'rd' }), L: [B(3, 112, 94, 25, { bg: 'linear-gradient(0deg,rgba(0,0,0,.82),transparent)' }), T('NM', 7, 118, 70, 10, { f: 'cond8', z: 8, c: '#fff', up: 1 }), T('tm', 7, 128, 70, 7, { f: 'cond', z: 4.8, c: 't2', up: 1 }), K(74, 128, 21, 7, { c: '#fff' })], bk: bk('white', {}), sure: 'c' });

  // Fleer's years drawn from a real card of the year (they take the places of the table's above)
  var FLBK = bk('gray', { st: '#cdc4ac', hd: '#c8102e' }), FLBK2 = bk('gray', { st: '#efe9dc', hd: '#c8102e' });
  // 1963 (Mays, Koufax, Clemente): white, the photo across the top, a yellow diamond with a drawn batter at the lower
  // left (a solid black batter in his stance), the name in black capitals and the team and position under it at the
  // lower right
  var BATTER = fig('bat', 27, 21, 50, 61, { c: '#141414' }) + '<path d="M22 82H82" stroke="#141414" stroke-width="1"/>';
  def('fleer', 1963, { bg: '#fbfaf5', pos: 'of', ph: P(3.4, 2.4, 93.4, 108.6, { f: 'saturate(.9) contrast(1.05) sepia(.08)' }),
    L: [V(2.2, 84, 48, 54, '<svg viewBox="0 0 100 112" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M50 2 98 56 50 110 2 56Z" fill="#f2df52"/>' + BATTER + '</svg>'),
      T('NM', 46, 114, 51, 9, { f: "'Wax Block',var(--blk)", z: 6.2, c: '#151515', al: 'r', up: 1 }),
      V(40, 123, 57, 7, '<svg viewBox="0 0 570 70" xmlns="http://www.w3.org/2000/svg"><text data-fit="560" x="568" y="50" text-anchor="end" style="font-family:\'Wax Cond\',\'Arial Narrow\',sans-serif;font-weight:600;font-size:46px" fill="#151515">{ft}—{pf}</text></svg>')],
    bk: FLBK, sure: 'a' });
  // 1982 (Ripken): cream, the photo inside a thick rounded frame in the team's color, the name on a plate of the same
  // color at the foot with the team and position under it
  def('fleer', 1982, { pos: 'of', bg: '#f8f4e6', pal: { BAL: { fr: '#e8902c', in: '#fff1b8' }, _: { fr: 'var(--t1)', in: 'var(--i1)' } }, ph: P(6.8, 6, 86.4, 124.6, { br: '3.4cqw', f: 'saturate(1.1) contrast(.98) brightness(1.03)' }),
    L: [B(5, 4.2, 90, 128.4, { rd: '4.8cqw', sh: 'inset 0 0 0 .35cqw #6a4018, inset 0 0 0 1.3cqw pk.fr, inset 0 0 0 1.8cqw #6a4018' }),
      B(16.4, 118.6, 67.2, 14.6, { bg: 'pk.fr', rd: '7.3cqw', sh: '0 0 0 .55cqw #f8f4e6, 0 0 0 .95cqw #6a4018' }),
      T('nm', 18, 119.4, 64, 7.8, { f: HV, w: 900, z: 6, c: 'pk.in', al: 'c' }),
      V(19, 127.4, 62, 4.6, '<svg viewBox="0 0 620 46" xmlns="http://www.w3.org/2000/svg"><text data-fit="610" x="310" y="38" text-anchor="middle" style="font-family:\'Helvetica Neue\',Helvetica,\'Wax F Arimo\',Arial,sans-serif;font-weight:900;font-size:36px;fill:{pk.in}" fill-opacity=".85">{TM} • {PF}</text></svg>', { up: 1 })],
    bk: FLBK, sure: 'a' });
  // 1983 (Gwynn, Sandberg, Boggs): a tan border, FLEER in red at the top left, the photo with rounded corners in a
  // brown line, the team's mark in a white disc at the lower left, the name in bold Helvetica and the position under it
  // at the lower right
  def('fleer', 1983, { pos: 'of', bg: '#cbc1ae', tex: 'grain', ph: P(4.4, 8.6, 90.2, 114.4, { s: 'rd', b: '0 0 0 .55cqw #4f3d2b', f: 'saturate(1.04) contrast(1.02) sepia(.08)' }),
    L: [K(9.6, 2.6, 17.6, 5.2), B(3, 107.6, 26, 26, { bg: '#f6f2e6', rd: 50, sh: '0 0 0 .4cqw #8a7a62' }), G(5.6, 110.2, 20.8, 20.8, { kind: 'primary' }),
      T('nm', 32, 122.6, 62.6, 8.4, { f: HV, w: 700, z: 6.4, c: '#2a2522', al: 'r' }), T('PF', 40, 130.4, 54.6, 5.4, { f: HV, w: 500, z: 3.8, c: '#2a2522', al: 'r' })],
    bk: FLBK, sure: 'a' });
  // 1986: a navy border, FLEER in white italic at the top right, the photo in a frame of the team's color, the team's
  // mark at the lower left and the name and position in a band of the team's color (from a two-player Prospects card
  // of the set: the border, the frame and FLEER; the plain card's band is not seen there)
  def('fleer', 1986, { bg: '#1b2a63', ph: P(6.4, 8, 87.2, 108, { b: '0 0 0 .9cqw t1, 0 0 0 1.4cqw #fff', f: 'saturate(1.08)' }),
    L: [K(74, 2.4, 20, 4.6), B(6.4, 118.6, 87.2, 16.4, { bg: 't1', rd: 2.4, sh: '0 0 0 .6cqw #fff' }), G(8, 119.6, 16, 14.4, { kind: 'primary' }),
      T('NM', 26, 119.8, 66, 8.4, { f: HV, w: 700, it: 1, z: 6, c: 'i1' }), T('PF', 26, 127.6, 66, 6, { f: HV, w: 700, it: 1, z: 3.6, c: 'i1' })],
    bk: FLBK, sure: 'b' });
  // 1987 (Larkin, Bonds): a bright blue border, the name in white at the top left with the position under it, the photo
  // in a thin white line, the team's mark in a white disc at its lower right, FLEER on a red bar along its foot
  def('fleer', 1987, { pos: 'of', bg: 'linear-gradient(180deg,#3aa6e2,#1f8bd0 60%,#1a7fc4)', ph: P(6, 15, 85.8, 117, { b: '0 0 0 .5cqw #fff', f: 'saturate(1.1) contrast(1.04)' }),
    L: [T('nm', 4.4, 2.6, 80, 7.6, { f: HV, w: 700, z: 6.2, c: '#fff' }), T('PF', 4.4, 9.6, 60, 4.4, { f: HV, w: 500, z: 3.6, c: '#e8f3fb' }),
      B(6, 127.6, 85.8, 4.4, { bg: '#d9322b' }), K(7.4, 127.9, 12, 3.8), G(66, 110.4, 24, 18, { kind: 'primary' })],
    bk: FLBK, sure: 'a' });
  // 1989 (Griffey, Randy Johnson, Sheffield): a gray pinstriped border, the name in black capitals at the top left with
  // the position under it and the team's mark at the top right; the photo is cut on a slant at the top and foot by a
  // stripe in a team color with a white band beside it, FLEER in black italic in the white band at the lower right
  def('fleer', 1989, { pos: 'of', bg: '#b9b8b4', ph: P(4.4, 18, 91.8, 116, { f: 'saturate(1.08) contrast(1.04)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="fp89" patternUnits="userSpaceOnUse" width="10" height="140"><rect width="10" height="140" fill="#b7b6b2"/><rect x="4.4" width="1.15" height="140" fill="#f3f3f0"/></pattern></defs>' +
        '<path fill-rule="evenodd" fill="url(#fp89)" d="M0 0H100V140H0ZM4.4 30.4 96.2 20.7V131.7L4.4 134Z"/><path d="M4.4 30.4 96.2 20.7V22.3L4.4 32Z" fill="{t2}"/><path d="M4.4 32 96.2 22.3V24.3L4.4 34Z" fill="#fbfbf8"/>' +
        '<path d="M4.4 131.6 96.2 119V120.4L4.4 132.4Z" fill="#fbfbf8"/><path d="M4.4 132.4 96.2 120.4V122.2L4.4 134Z" fill="{t2}"/><path d="M4.4 134 96.2 122.2V131.7Z" fill="#fbfbf8"/></svg>'),
      T('NM', 6.6, 3.4, 64, 7.4, { f: HV, w: 800, z: 5.8, c: '#151515' }), T('PF', 6.6, 10.6, 50, 4.6, { f: HV, w: 600, z: 3.5, c: '#151515' }),
      B(73, 3.2, 20, 20, { bg: '#fff', rd: 50, sh: '0 0 0 .3cqw #9a9a9a' }), G(74.6, 4.8, 16.8, 16.8, { kind: 'primary' }), K(78.6, 126.4, 15.6, 4.6)],
    bk: FLBK2, sure: 'a' });
  // 1990 (Sosa): white, FLEER '90 at the top left, the team's mark in a white box at the top right, the photo in a frame
  // of the team's color, the name on a ribbon of that color at the foot with the position on its tail at the right
  def('fleer', 1990, { pos: 'of', bg: '#fbfaf6', pal: { CHA: '#d8262b', _: 'var(--t1)' }, ph: P(8.4, 15, 84.4, 105.4, { f: 'saturate(1.08) contrast(1.03)' }),
    L: [V(4.6, 11.4, 91.2, 127, '<svg viewBox="0 0 912 1270" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" style="fill:{pk}" d="M8 8H700V0H904V1150L890 1215Q620 1210 590 1250L560 1250Q560 1180 520 1160Q300 1180 30 1230L10 1215ZM38 36V1088H882V36Z"/><path d="M532 1110Q580 1140 568 1240" fill="none" stroke="#fbfaf6" stroke-width="22"/></svg>'),
      K(4.6, 2, 22, 5.6), G(76, 2.4, 19, 17.4, { kind: 'primary' }),
      T('nm', 9, 120.8, 47, 10, { f: "'Wax Block',var(--blk)", z: 6.6, c: '#fff', rot: -4 }), T('PF', 62, 124.6, 30, 7, { f: "'Wax Block',var(--blk)", z: 4.4, c: '#fff', al: 'c', up: 1, rot: -2 })],
    bk: FLBK2, sure: 'a' });
  // 1997 (Ortiz): the photo to the edges on a matte card, FLEER '97 in gold at the top right, the first name small and
  // the last name large in gold outlined capitals at the lower right, the team and position in a gold script
  var FL97 = { bg: '#2a2a2a', tex: 'fade', ph: P(0, 0, 100, 140, { f: 'saturate(.95) contrast(1.02)' }),
    L: [K(72, 3, 24, 5.6), B(0, 104, 100, 36, { bg: 'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.35))' }),
      T('FN', 46, 97.6, 40, 6.6, { f: "'Wax Block',var(--blk)", z: 4.6, c: '#c9a548', sh: 1 }),
      T('LN', 16, 103, 82, 21, { f: "'Wax Block',var(--blk)", it: 1, z: 16, c: '#d2ae52', al: 'r', sh: 3 }),
      V(3, 125, 94, 10, '<svg viewBox="0 0 940 100" xmlns="http://www.w3.org/2000/svg"><text data-fit="920" x="10" y="72" style="font-family:\'Wax Script\',cursive;font-size:62px" fill="#d8b45a" stroke="#2a1e08" stroke-width="1.5" paint-order="stroke">{ft} • {pf}</text></svg>')],
    bk: FLBK2, sure: 'a' };
  def('fleer', 1997, FL97);
  def('fleer', [1995, 1996].concat(range(1998, 2007)), Object.assign({}, FL97, { sure: 'c' }));
  // 1984 (Puckett): an off-white card, FLEER in white on a band of the team's color across the top, the photo in a thin
  // dark line, the name in white on a band of the team's color across the foot to the card's left edge, the team's mark
  // breaking its right end, the position in gray capitals under it
  def('fleer', 1984, { pos: 'of', bg: '#f4f2ec', tex: 'grain', ph: P(1.6, 8.6, 96.8, 104, { b: '0 0 0 .3cqw #3a3a3a', f: 'saturate(1.06) contrast(1.02) sepia(.06)' }),
    L: [B(0, 3.4, 100, 4.8, { bg: 't1' }), K(3, 3.7, 14, 4.2), B(0, 113, 92, 7.6, { bg: 't1' }), B(0, 112.6, 92, .5, { bg: 't2' }),
      T('nm', 3.4, 113, 66, 7.6, { f: HV, w: 700, z: 5.6, c: 'i1' }), T('PF', 3.4, 121.4, 60, 5.6, { f: HV, w: 500, z: 3.8, c: '#5a5a5a', up: 1 }),
      B(0, 128, 100, 1.4, { bg: 't1' }), G(72, 103, 22, 21, { kind: 'primary' })],
    bk: FLBK, sure: 'a' });
  // 1985: as 1984 with the team's color on a gray card (not checked against a card of the year)
  def('fleer', 1985, { bg: '#d7d3ca', tex: 'grain', ph: P(5, 9.6, 88.6, 113.4, { b: '0 0 0 .6cqw t1', f: 'saturate(1.06) contrast(1.02) sepia(.04)' }),
    L: [K(4.6, 3.8, 15, 4.4), B(5, 124.6, 88.6, 10.4, { bg: 't1' }), T('nm', 7, 124.6, 60, 6.6, { f: HV, w: 700, z: 5, c: 'i1' }), T('PF', 7, 130.4, 60, 4.6, { f: HV, w: 500, z: 3.2, c: 'i1', up: 1 }),
      B(72, 111, 22, 22, { bg: '#fff', rd: 50, sh: '0 0 0 .4cqw t1' }), G(74, 113, 18, 18, { kind: 'primary' })],
    bk: FLBK, sure: 'c' });
  // 1988 (Biggio): a white card with red and blue stripes running in on a slant at its edges, the name in black bold at
  // the top left tilted up with the position under it, the team's mark at the top right, the photo cut on a slant at its
  // top, a yellow bar along its foot with FLEER in white italic on a blue tab at its right
  def('fleer', 1988, { pos: 'of', bg: '#fdfcfa', ph: P(7.4, 15, 85, 113, { cp: 'polygon(0 9%,100% 0,100% 100%,0 100%)', f: 'saturate(1.1) contrast(1.04)' }),
    L: [V(0, 0, 100, 140, '<svg viewBox="0 0 100 140" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><g stroke-width="1.6"><path d="M0 9 34 0" stroke="#ef3d6c"/><path d="M0 13 52 0" stroke="#41b6e6"/><path d="M84 4 100 0" stroke="#ef3d6c"/><path d="M86 8 100 4.6" stroke="#41b6e6"/>' +
        '<path d="M0 52 6 50.5M0 56 6 54.5M94 56 100 54.5M94 60 100 58.5M0 100 6 98.5M94 110 100 108.5" stroke="#ef3d6c"/><path d="M0 54 6 52.5M94 58 100 56.5M0 102 6 100.5M94 112 100 110.5" stroke="#41b6e6"/>' +
        '<path d="M30 140 100 124" stroke="#ef3d6c"/><path d="M48 140 100 128.4" stroke="#41b6e6"/></g></svg>', { zi: 0 }),
      B(7.4, 126, 85, 4, { bg: '#f6dc2a' }), V(70, 125.4, 24, 5.2, svt(240, 52, '<path d="M14 0H240V52H0Z" fill="#41b6e6"/><text x="128" y="42" text-anchor="middle" textLength="140" lengthAdjust="spacingAndGlyphs" style="' + sHV + ';font-weight:900;font-style:italic;font-size:42px" fill="#fff">FLEER</text>')),
      T('nm', 6, 3.6, 62, 8.4, { f: HV, w: 800, z: 6.2, c: '#1a1a1a', rot: -6 }), T('PF', 7, 12.4, 40, 4.4, { f: HV, w: 400, z: 3.2, c: '#4a4a4a', up: 1, rot: -6 }),
      G(73.6, 3, 21, 21, { kind: 'primary' })],
    bk: FLBK, sure: 'a' });
  // 1991 (Bagwell): a bright yellow card, the first name small and the last name large in spaced black roman capitals
  // between black rules over the photo, FLEER '91 on the photo at its lower right, the team and position spaced between
  // rules at the foot
  def('fleer', 1991, { bg: '#f2c32c', ph: P(4.4, 22.6, 91.2, 101.4, { b: '0 0 0 .5cqw #111', f: 'saturate(1.1) contrast(1.04)' }),
    L: [B(4.4, 3.4, 91.2, .7, { bg: '#111' }), B(4.4, 5, 91.2, .35, { bg: '#111' }), B(4.4, 19.4, 91.2, .35, { bg: '#111' }), B(4.4, 20.6, 91.2, .7, { bg: '#111' }),
      T('FN', 10, 5.6, 80, 5, { f: TNR, w: 700, z: 4, c: '#111', al: 'c', up: 1, ls: '.2em' }), T('LN', 6, 10, 88, 9, { f: TNR, w: 700, z: 7.6, c: '#111', al: 'c', up: 1, ls: '.12em' }),
      K(74, 116.4, 20, 4.6),
      V(4.4, 126.4, 91.2, 7, svt(912, 70, '<path d="M0 10H912M0 64H912" stroke="#111" stroke-width="4"/><path d="M0 36H180M732 36H912" stroke="#111" stroke-width="3"/><text data-fit="540" x="456" y="50" text-anchor="middle" style="' + sTNR + ';font-weight:700;font-size:40px;letter-spacing:6px" fill="#111">{TM} • {PS}</text>'))],
    bk: FLBK2, sure: 'a' });
  // 1992 (Piazza): a teal card fading to white at the foot, the photo at the left, the first name small and the last
  // name in heavy red capitals running down the right side, the team's mark at the top right, FLEER '92 on the photo's
  // lower left, the position in black capitals at the lower right
  def('fleer', 1992, { bg: 'linear-gradient(180deg,#1e9a8c,#2fae9a 55%,#cfeae0 90%,#f6faf6)', ph: P(4.6, 4.2, 72.6, 129.6, { f: 'saturate(1.1) contrast(1.04)' }),
    L: [G(78.6, 2.6, 18.4, 14, { kind: 'word' }), T('FN', 77.6, 23, 20, 5.6, { f: "'Wax Heavy',var(--blk)", z: 4.2, c: '#e2343a', al: 'c', up: 1 }),
      V(77.6, 30, 20, 92, svt(200, 1000, '<text data-fit="960" transform="translate(48 20) rotate(90)" style="font-family:\'Wax Heavy\',\'Wax F Arimo\',sans-serif;font-size:180px;letter-spacing:10px" fill="#e2343a">{LN}</text>')),
      K(6, 124, 20, 4.6), T('PF', 77.6, 130, 20, 5.6, { f: HVC, w: 700, z: 3.4, c: '#111', al: 'c', up: 1 })],
    bk: FLBK2, sure: 'a' });
  // 1994 (A-Rod, from a sideways Update card of the set): a white card, the photo in a thin dark line, the team's mark in
  // a disc at the photo's top left with the name in small capitals arched round it, FLEER '94 at its lower right
  def('fleer', 1994, { bg: '#fbfbf9', ph: P(4.4, 4.4, 91.2, 131.2, { b: '0 0 0 .4cqw #2a2a2a', f: 'saturate(1.06) contrast(1.05)' }),
    L: [B(6, 6, 22, 22, { bg: 'rgba(255,255,255,.85)', rd: 50, sh: '0 0 0 .4cqw #2a2a2a' }), G(8, 8, 18, 18),
      V(4, 4, 34, 34, svt(340, 340, '<path id="fl94n" d="M60 290A130 130 0 1 1 290 170" fill="none"/><text style="' + sHV + ';font-weight:700;font-size:24px;letter-spacing:4px" fill="#fff" stroke="#111" stroke-width="3" paint-order="stroke"><textPath href="#fl94n" startOffset="2%">{NM}</textPath></text>')),
      K(74, 129, 20, 4.6)],
    bk: FLBK2, sure: 'b', note: 'from a sideways card; the plain card\'s name may stand differently' });

  // ── O-Pee-Chee: Topps' design with the Canadian maker's name, a French and English back ─────────────────────
  // (built below from Topps' table for 1965 to 1994; 1965 to 1969 OPC fronts carried Topps' look closely)

  // ── Upper Deck's other brands ───────────────────────────────────────────────────────────────────────────────
  def('ultra', range(1991, 2007), { bg: '#fff', ph: P(2.5, 2.5, 95, 135, { s: 'rd' }), L: [B(2.5, 108, 95, 29, { bg: 'linear-gradient(0deg,rgba(0,0,0,.85),transparent)' }), B(7, 124, 30, 1, { bg: 'linear-gradient(90deg,#8a6b1f,#f3dc8a,#8a6b1f)' }), T('NM', 7, 114, 86, 10, { f: 'cond8', z: 8.4, c: '#fff', up: 1 }), T('tm', 7, 126, 60, 7, { f: 'cond', z: 4.8, c: '#f3dc8a', up: 1 }), K(70, 126, 25, 7, { c: '#f3dc8a' })], bk: bk('white', {}), sure: 'c', note: 'full-bleed glossy fronts' });
  def('flair', range(1993, 1998), { bg: 'linear-gradient(160deg,#3a2f12,#c9a33a 50%,#3a2f12)', ph: P(5, 5, 90, 130, { s: 'rd', b: '0 0 0 .6cqw #f3dc8a' }), L: [B(5, 110, 90, 25, { bg: 'linear-gradient(0deg,rgba(20,14,4,.88),transparent)' }), T('NM', 8, 117, 84, 10, { f: 'cinz', z: 7.4, c: '#f3dc8a', up: 1, al: 'c' }), T('tm', 8, 127, 84, 6, { f: 'cond', z: 4.6, c: '#fff', up: 1, al: 'c' })], bk: bk('white', { st: '#f3eee0' }), sure: 'c', note: 'thick glossy stock' });
  def('sp', range(1993, 2010), { bg: '#fff', ph: P(3, 3, 94, 134, { s: 'rd' }), L: [B(3, 3, 94, 134, { bg: 'linear-gradient(118deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.25) 48%,rgba(255,255,255,0) 60%)' }), B(3, 112, 94, 25, { bg: 'linear-gradient(0deg,t1,transparent)' }), T('NM', 7, 118, 70, 10, { f: 'cond8', z: 8, c: '#fff', up: 1 }), T('tm', 7, 128, 60, 7, { f: 'cond', z: 4.8, c: '#fff', up: 1 }), K(78, 120, 16, 12, { c: '#c9a33a', f: 'blk' })], bk: bk('white', {}), sure: 'c', note: 'the foil front' });
  def('cc', range(1994, 1998), { bg: WH, ph: P(6, 6, 88, 112, {}), L: [B(6, 118, 88, 17, { bg: 't1' }), T('NM', 8, 119, 84, 9, { f: 'cond8', z: 7, c: 'i1', up: 1 }), T('tm', 8, 127.5, 54, 7, { f: 'cond', z: 4.8, c: 'i1', up: 1 }), K(60, 127.5, 32, 7, { c: 'i1' })], bk: bk('white', {}), sure: 'c', note: "Collector's Choice" });
  def('skybox', range(1997, 2001), { bg: '#0f1d3a', ph: P(5, 5, 90, 118, { s: 'rd', b: '0 0 0 .6cqw #8fbce6' }), L: [T('NM', 6, 124, 66, 9, { f: 'cond8', z: 7, c: '#fff', up: 1 }), K(74, 125, 22, 7, { c: '#8fbce6' }), T('tm', 6, 132, 70, 6, { f: 'cond', z: 4.4, c: '#8fbce6', up: 1 })], bk: bk('white', {}), sure: 'c' });

  // The years drawn from a real card of the year (they take the places of the looks above)
  // Collector's Choice 1994 (A-Rod, from a sideways Future Foundation card of the set): the photo to the edges, a black
  // bar down the right with the last name in tall white capitals and the first name in italic beside it over a dotted
  // rule ending at the position in a white oval, a black bar along the foot with the Collector's Choice mark and the team
  // in italic on a white plate
  var CC94 = { bg: '#111', ph: P(0, 0, 81, 128, { f: 'saturate(1.12) contrast(1.05)' }),
    L: [B(81, 0, 19, 140, { bg: '#111' }), B(0, 128, 81, 12, { bg: '#111' }),
      V(81, 2, 19, 104, svt(190, 1040, '<text data-fit="900" transform="translate(30 20) rotate(90)" style="font-family:\'Wax F Anton\',\'Wax Heavy\',sans-serif;font-size:128px" fill="#fff">{LN}</text>' +
        '<text data-fit="300" transform="translate(150 20) rotate(90)" style="' + sTNR + ';font-style:italic;font-size:46px" fill="#fff">{fn}</text><path d="M134 340V900" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>' +
        '<rect x="112" y="910" width="46" height="96" rx="23" fill="#fff"/><text transform="translate(124 958) rotate(90)" text-anchor="middle" style="' + sHV + ';font-weight:900;font-size:30px" fill="#111">{PS}</text>')),
      K(2, 128.6, 30, 10.6), B(81, 128.6, 17.4, 10, { bg: '#fbfbf8' }),
      V(81, 128.6, 17.4, 10, svt(174, 100, '<text data-fit="166" x="87" y="66" text-anchor="middle" style="' + sTNR + ';font-weight:700;font-style:italic;font-size:44px" fill="#111">{tm}</text>'))],
    bk: bk('white', {}), sure: 'b', note: 'from a sideways subset card of the set' };
  def('cc', 1994, CC94);
  def('cc', range(1995, 1998), Object.assign({}, CC94, { sure: 'c' }));
  // Ultra 1991 (Bagwell): the photo to the edges, FLEER ULTRA at the top left, a gray marbled band along the foot with
  // the name in white serif capitals and the team over the position in white at its right
  var UL91 = { bg: '#8d8984', ph: P(0, 0, 100, 124, { f: 'saturate(.96) contrast(1.04) sepia(.06)' }),
    L: [K(3, 3, 22, 11.6), B(0, 124, 100, 16, { bg: 'radial-gradient(ellipse at 30% 40%,rgba(255,255,255,.12),transparent 60%),linear-gradient(180deg,#958f86,#857f77)' }),
      V(4, 124.6, 54, 11, svt(540, 110, '<text data-fit="560" x="680" y="90" text-anchor="end" transform="scale(.78 1)" style="' + sTNR + ';font-weight:700;font-size:80px" fill="#f4f2ee">{NM}</text>')),
      V(59, 125.6, 38, 10, svt(380, 100, '<text data-fit="370" x="4" y="46" style="' + sHV + ';font-weight:700;font-size:40px" fill="#f4f2ee">{TM}</text><text data-fit="370" x="4" y="90" style="' + sHV + ';font-weight:700;font-size:40px" fill="#f4f2ee">{PF}</text>'))],
    bk: bk('white', {}), sure: 'a' };
  def('ultra', 1991, UL91);
  def('ultra', range(1992, 1995), Object.assign({}, UL91, { sure: 'c' }));
  // Ultra 1997 (Ortiz): the photo to the edges, '97 FLEER ULTRA in silver at the top right, the name in a large white
  // script outlined in the team's color across the foot, a white swoosh under it with the team and position
  var UL97 = { bg: '#333', tex: 'gloss', ph: P(0, 0, 100, 140, { f: 'saturate(1.1) contrast(1.06)' }),
    L: [K(74, 2.4, 22, 9.4),
      V(2, 96, 98, 44, '<svg viewBox="0 0 980 440" xmlns="http://www.w3.org/2000/svg"><path d="M10 420Q300 330 950 300L960 330Q520 350 60 430Z" fill="#fbfbfb" stroke="{t1}" stroke-width="6"/>' +
        '<text data-fit="760" transform="translate(150 405) rotate(-8)" style="font-family:\'Helvetica Neue\',Helvetica,\'Wax F Arimo\',Arial,sans-serif;font-weight:700;font-size:40px" fill="#151515">{FT} • {PS}</text>' +
        '<text data-fit="820" transform="translate(120 270) rotate(-10)" style="font-family:\'Wax Script\',cursive;font-size:150px" fill="#fff" stroke="{t1}" stroke-width="14" paint-order="stroke">{nm}</text></svg>')],
    bk: bk('white', {}), sure: 'a' };
  def('ultra', 1997, UL97);
  def('ultra', [1996].concat(range(1998, 2007)), Object.assign({}, UL97, { sure: 'c' }));
  // Flair 1994 (A-Rod): two photos on one face, the large close one faded behind the action; '94 Flair in gold script at
  // the top right, the name in a gold script with its initial on a crowned shield in the middle, the team spaced in
  // thin capitals between two rules under it
  var FL94 = { bg: '#3a2f2a', tex: 'gloss', ph: P(0, 0, 100, 140, { f: 'saturate(1.05) contrast(1.04)' }),
    L: [I(0, 0, 70, 96, { o: .42, sil: { bg: 'none', c: '#f4ead8', o: .55, gd: 0, pad: [.06, .1, .1, .06] }, f: 'saturate(.8) blur(.2px)', pos: '50% 20%', zm: 1.4 }), K(64, 2, 32, 12),
      B(0, 106, 100, 34, { bg: 'linear-gradient(180deg,rgba(255,240,220,0),rgba(255,240,220,.35) 60%,rgba(255,240,220,.15))' }),
      V(3, 129, 94, 6, '<svg viewBox="0 0 940 60" xmlns="http://www.w3.org/2000/svg"><path d="M0 8H940M0 52H940" stroke="#c9a560" stroke-width="2"/></svg>'),
      V(2, 102, 96, 38, '<svg viewBox="0 0 960 380" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fl94" x2="1" y2="1"><stop offset="0" stop-color="#f3e2a4"/><stop offset=".5" stop-color="#9c7a34"/><stop offset="1" stop-color="#e6cc84"/></linearGradient><clipPath id="fl94c"><rect x="392" y="56" width="176" height="200"/></clipPath></defs>' +
        '<text data-fit="300" x="372" y="250" text-anchor="end" style="font-family:\'Wax F Pinyon Script\',cursive;font-size:150px" fill="#c9a560" stroke="#3a2a10" stroke-width="2" paint-order="stroke">{fn}</text>' +
        '<text data-fit="340" x="598" y="250" style="font-family:\'Wax F Pinyon Script\',cursive;font-size:150px" fill="#c9a560" stroke="#3a2a10" stroke-width="2" paint-order="stroke">{ln1}</text>' +
        '<path d="M368 54 400 6 432 44 480 0 528 44 560 6 592 54V250L480 300 368 250Z" fill="#8a6a2a" fill-opacity=".3" stroke="url(#fl94)" stroke-width="9"/>' +
        '<text x="402" y="246" clip-path="url(#fl94c)" style="font-family:\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:220px;letter-spacing:400px" fill="#6e5426" stroke="#3a2a10" stroke-width="3" paint-order="stroke">{LN}</text></svg>'),
      V(3, 129, 94, 6, '<svg viewBox="0 0 940 60" xmlns="http://www.w3.org/2000/svg"><text data-fit="930" x="470" y="42" text-anchor="middle" style="font-family:\'Times New Roman\',Times,\'Wax F Tinos\',serif;font-size:34px;letter-spacing:26px" fill="#e8dcc0" stroke="#3a2a10" stroke-width="1" paint-order="stroke">{FT}</text></svg>')],
    bk: bk('white', { st: '#f3eee0' }), sure: 'a' };
  def('flair', 1994, FL94);
  def('flair', [1993].concat(range(1995, 1998)), Object.assign({}, FL94, { sure: 'c' }));
  // SP 1993 (Jeter): the photo on a dark silver foil face, the city and the team stacked up the left edge in blue and
  // red, the name in small gold foil capitals at the foot, the gold mark at the lower right
  def('sp', 1993, { bg: 'linear-gradient(135deg,#55585e,#8a8e95 40%,#4a4d52 70%,#7d8187)', ph: P(0, 0, 100, 140, { f: 'saturate(.9) contrast(1.05) brightness(.95)' }),
    L: [B(0, 0, 100, 140, { bg: 'linear-gradient(118deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.18) 48%,rgba(255,255,255,0) 60%)' }),
      V(0, 82, 10, 58, '<svg viewBox="0 0 100 580" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="240" fill="#c8202e"/><rect y="240" width="100" height="340" fill="#1d2f78"/>' +
        '<text data-fit="210" transform="translate(66 225) rotate(-90)" style="font-family:\'Times New Roman\',Times,\'Wax F Tinos\',serif;font-weight:700;font-size:44px" fill="#fff">{tm}</text>' +
        '<text data-fit="310" transform="translate(66 565) rotate(-90)" style="font-family:\'Times New Roman\',Times,\'Wax F Tinos\',serif;font-weight:700;font-size:44px" fill="#fff">{ct}</text></svg>'),
      V(14, 4, 72, 16, '<svg viewBox="0 0 720 160" xmlns="http://www.w3.org/2000/svg"><path id="sp93a" d="M40 150Q360 -40 680 150" fill="none" stroke="#b9a256" stroke-width="5"/><text style="font-family:Copperplate,\'Wax Cinzel\',Georgia,serif;font-weight:700;font-size:34px;letter-spacing:18px" fill="#b9a256"><textPath href="#sp93a" startOffset="50%" text-anchor="middle" dy="-12">UPPER DECK</textPath></text></svg>'),
      T('NM', 13, 128.6, 50, 5.4, { f: CP, w: 700, z: 3.6, c: '#c8b06a' }), K(84, 124, 12, 12)],
    bk: bk('white', {}), sure: 'a' });
  // SP 1994 (A-Rod): the photo to the edges, the copper SP mark at the top right, the name in a gold script up the left
  // edge, a dark bar at the foot with the team in gold capitals
  def('sp', 1994, { bg: '#2a1d14', ph: P(0, 0, 100, 140, { f: 'saturate(1.04) contrast(1.06)' }),
    L: [K(83, 12.6, 11.6, 11.6), T('nm', -30, 66, 76, 12, { f: 'var(--scr)', z: 8, c: '#d7b05e', sh: 1, rot: -90 }),
      B(4, 121.4, 92, 6.6, { bg: 'linear-gradient(90deg,#2a1a10,#4a3020 50%,#2a1a10)', sh: 'inset 0 0 0 .3cqw #8a6a3a' }),
      T('FT', 6, 121.4, 88, 6.6, { f: CP, w: 700, z: 3.2, c: '#d7b05e', al: 'c', ls: '.2em' })],
    bk: bk('white', {}), sure: 'a' });
  // SP 1995 (Thomas): a red foil band down the left with a gold edge that comes to a point at its middle, Upper Deck up
  // it in gold script and the SP mark on the point, the name in white script at the lower right with the team under it
  var SP95 = { bg: '#1a1a1a', ph: P(14, 0, 86, 140, { f: 'saturate(1.06) contrast(1.05)' }),
    L: [V(0, 0, 24, 140, '<svg viewBox="0 0 240 1400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="sp95" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#a8141c"/><circle cx="4" cy="4" r="2.4" fill="#d43a3a"/><circle cx="10" cy="9" r="1.6" fill="#6e0a10"/></pattern></defs><path d="M0 0H140L200 700 140 1400H0Z" fill="url(#sp95)" stroke="#c9a85a" stroke-width="12"/></svg>'),
      T('mk', -30, 30, 76, 8, { f: 'var(--scr)', z: 5.4, c: '#d7b866', rot: -90, al: 'c', lit: 'Upper Deck' }), K(4, 62, 14, 14),
      T('nm', 40, 124, 56, 8, { f: 'var(--scr)', z: 6.6, c: '#fff', al: 'r', sh: 1 }), T('ft', 40, 131.6, 56, 4.4, { f: HV, w: 700, z: 2.6, c: '#fff', al: 'r' })],
    bk: bk('white', {}), sure: 'a' };
  def('sp', 1995, SP95);
  def('sp', range(1996, 2010), Object.assign({}, SP95, { sure: 'c' }));

  // O-Pee-Chee: Topps' fronts of the same year with OPC's name in Topps' corner, a French and English back
  // (built when a card is drawn, from Topps' design of that year as it then stands, so a redrawn Topps year carries over;
  // opcK is where OPC's name stands: a design may set its own)
  range(1965, 1994).forEach(function (y) { if (D['topps:' + y]) def('opc', y, { opcOf: y }); });
  // Where O-Pee-Chee's name stands on the front, from real cards: 1983 (Gwynn) a white tag inside the photo's top right,
  // 1989 (Randy Johnson) printed on the photo's top right. In other years OPC's name takes the place of Topps' logo
  // (or where Topps' design file sets opcK) where Topps' design has one, and stays off the front where Topps printed no logo (as on 1965-1978 and 1980 cards,
  // whose fronts carry no maker's name: 1968's Rookie Stars checked)
  var OPCK = { 1979: K(2.6, 117.4, 17.6, 5.6), 1983: K(71.6, 3.8, 22, 5.6), 1989: K(64, 5.4, 28, 5.6) };
  function opcFrom(y) {
    var t = D['topps:' + y]; if (!t) return null;
    var s = Array.isArray(t) ? t[0] : t, tk = s.L.filter(function (l) { return l[0] === 'mk'; })[0];
    var k = OPCK[y] || s.opcK || (tk ? K(tk[1] + tk[3] / 2 - tk[3] * .7, tk[2] + tk[4] / 2 - tk[3] * .14, tk[3] * 1.4, tk[3] * .28) : null);
    return Object.assign({}, s, { L: s.L.filter(function (l) { return l[0] !== 'mk'; }).concat(k ? [k] : []), bk: Object.assign({}, s.bk, { fr: 1 }), sure: s.sure === 'a' ? 'b' : 'c', note: "Topps' design with O-Pee-Chee's name" });
  }

  // ── The real shapes of the ud group's cards (spec.cw; round 5): each design above was placed on 100 by 140, so its
  // left-to-right places and widths are stretched to the card's own width here, the heights left as they are
  function wide(s0, cw) {
    var k = cw / 100, s = Object.assign({}, s0, { cw: cw });
    function xw(a, i) { a = a.slice(); a[i] = +(a[i] * k).toFixed(2); a[i + 2] = +(a[i + 2] * k).toFixed(2); return a; }
    if (s.ph) { s.ph = Object.assign({}, s.ph); s.ph.r = xw(s.ph.r, 0); }
    s.L = (s.L || []).map(function (l) { return xw(l, l[0] === 'tx' ? 2 : 1); });
    return s;
  }
  var REAL = { 'bowman:1948': 115.5, 'bowman:1949': 115.5, 'bowman:1950': 115.5, 'bowman:1951': 92.4, 'bowman:1952': 92, 'bowman:1989': 93.3,
    'goudey:1933': 115.6, 'goudey:1934': 115.6, 'goudey:1935': 115.6, 'goudey:1936': 115.6, 'goudey:1937': 115.6, 'goudey:1938': 115.6, 'goudey:1939': 115.6, 'goudey:1940': 115.6, 'goudey:1941': 115.6,
    'playball:1939': 112, 'playball:1940': 112, 'playball:1941': 112, 't206:1909': 76.7, 't206:1910': 76.7, 't206:1911': 76.7, 't205:1911': 80, 't207:1912': 80,
    'crackerjack:1914': 105, 'crackerjack:1915': 105, 'm101:1916': 75.8, 'm101:1917': 75.8, 'oldjudge:1887': 80.5, 'oldjudge:1888': 80.5, 'oldjudge:1889': 80.5, 'oldjudge:1890': 80.5 };
  range(1909, 1915).forEach(function (y) { REAL['amcaramel:' + y] = 76.4; }); range(1916, 1922).forEach(function (y) { REAL['amcaramel:' + y] = 86; });
  Object.keys(REAL).forEach(function (k) { var s = D[k]; if (s && !Array.isArray(s) && !s.cw && !s.hz) D[k] = wide(s, REAL[k]); });

  // ── The makers ──────────────────────────────────────────────────────────────────────────────────────────────
  // name: what a player reads; mk: the lettering of the maker's name on a card; by: whose permission covers it (a list
  // when two owners' permissions cover different years);
  // scan: words on a card that say who made it (WaxScan's copyright line)
  var MAKERS = {
    topps: { name: 'Topps', mk: 'Topps', f: 'lil', by: 'topps', scan: /\btopps\b/i },
    bowman: { name: 'Bowman', mk: 'Bowman', f: 'scr', by: 'topps', scan: /\bbowman\b/i },
    playball: { name: 'Play Ball', mk: 'Play Ball', f: 'cinz', by: 'topps', scan: /play\s*ball|gum,?\s*inc/i },
    upperdeck: { name: 'Upper Deck', mk: 'Upper Deck', f: 'cond8', by: 'ud', scan: /upper\s*deck/i },
    fleer: { name: 'Fleer', mk: 'Fleer', f: 'blk', by: 'ud', scan: /\bfleer\b/i },
    ultra: { name: 'Ultra', mk: 'Ultra', f: 'cond8', by: 'ud', scan: /\bultra\b/i },
    flair: { name: 'Flair', mk: 'Flair', f: 'cinz', by: 'ud', scan: /\bflair\b/i },
    sp: { name: 'SP', mk: 'SP', f: 'blk', by: 'ud', scan: /\bSP\b/ },
    cc: { name: "Collector's Choice", mk: "Collector's Choice", f: 'cond8', by: 'ud', scan: /collector'?s\s*choice/i },
    skybox: { name: 'SkyBox', mk: 'SkyBox', f: 'russo', by: 'ud', scan: /sky\s*box/i },
    opc: { name: 'O-Pee-Chee', mk: 'O-Pee-Chee', f: 'lil', by: 'ud', scan: /o-?pee-?chee/i },
    goudey: { name: 'Goudey', mk: 'Goudey', f: 'blk', by: 'ud', scan: /goudey/i },
    diamondstars: { name: 'Diamond Stars', mk: 'Diamond Stars', f: 'pag', by: 'ud', scan: /diamond\s*stars|national\s*chicle/i },
    // Panini America's brands (designs/panini.js); Diamond Kings is checked before Donruss when a card is scanned
    dk: { name: 'Diamond Kings', mk: 'Diamond Kings', f: 'pag', by: 'panini', scan: /diamond\s*kings?/i },
    donruss: { name: 'Donruss', mk: 'Donruss', f: 'blk', by: 'panini', scan: /donruss/i },
    score: { name: 'Score', mk: 'Score', f: 'cond8', by: 'panini', scan: /\bscore\b|major\s*league\s*marketing/i },
    pinnacle: { name: 'Pinnacle', mk: 'Pinnacle', f: 'cinz', by: 'panini', scan: /pinnacle/i },
    select: { name: 'Select', mk: 'Select', f: 'cond8', by: 'panini', scan: /\bselect\b/i },
    studio: { name: 'Studio', mk: 'Studio', f: 'scr', by: 'panini', scan: /\bstudio\b/i },
    // Leaf: Panini's permission for the historical sets (to 1998), Leaf Trading Cards' for 1948-49 and its modern releases
    // (designs/leaf-modern.js, 2011 on)
    leaf: { name: 'Leaf', mk: 'Leaf', f: 'scr', by: ['panini', 'leaf'], scan: /\bleaf\b/i },
    sportflics: { name: 'Sportflics', mk: 'Sportflics', f: 'cond8', by: 'panini', scan: /sportflics|amurol/i },
    pacific: { name: 'Pacific', mk: 'Pacific', f: 'cinz', by: 'panini', scan: /pacific\s*(trading|crown)/i },
    oldjudge: { name: 'Old Judge', mk: 'Old Judge', f: 'fell', by: 'pd', scan: /old\s*judge|goodwin/i },
    t206: { name: 'T206', mk: 'T206', f: 'pag', by: 'pd', scan: /piedmont|sweet\s*caporal|polar\s*bear|t206/i },
    t205: { name: 'T205 Gold Border', mk: 'T205', f: 'pag', by: 'pd', scan: /t205/i },
    t207: { name: 'T207 Brown Background', mk: 'T207', f: 'pag', by: 'pd', scan: /t207|recruit/i },
    crackerjack: { name: 'Cracker Jack', mk: 'Cracker Jack', f: 'pag', by: 'pd', scan: /cracker\s*jack/i },
    m101: { name: 'The Sporting News', mk: 'Sporting News', f: 'pag', by: 'pd', scan: /sporting\s*news/i },
    amcaramel: { name: 'American Caramel', mk: 'American Caramel', f: 'pag', by: 'pd', scan: /american\s*caramel/i }
  };
  // the order a person sees the makers of a year in (the one most likely first)
  var ORDER = ['topps', 'bowman', 'upperdeck', 'fleer', 'opc', 'ultra', 'flair', 'sp', 'cc', 'skybox', 'dk', 'donruss', 'score', 'pinnacle', 'select', 'studio', 'leaf', 'sportflics', 'pacific', 'goudey', 'diamondstars', 'playball', 't206', 't205', 't207', 'crackerjack', 'm101', 'amcaramel', 'oldjudge'];
  function makersFor(y) { return ORDER.filter(function (b) { return D[b + ':' + y]; }); }
  // a card with no maker: Topps when Topps made a set that year, else the first that did, else none (our own designs)
  function makerOf(c) {
    var y = c && c.year || 0;
    if (c && c.mk && D[c.mk + ':' + y]) return c.mk;
    var L = makersFor(y); return L[0] || '';
  }
  function design(c, pick) {
    var mk = makerOf(c); if (!mk) return null;
    var d = D[mk + ':' + c.year];
    if (d && d.opcOf) d = opcFrom(d.opcOf);
    if (Array.isArray(d)) d = d[(pick >>> 0) % d.length];
    return d ? { mk: mk, d: d } : null;
  }
  function fromScan(text) {
    var out = ''; ORDER.some(function (b) { if (MAKERS[b].scan.test(text || '')) { out = b; return true; } return false; }); return out;
  }
  // the parts, for the design files of each era (designs/*.js, loaded after this file): a later def of a maker's year
  // takes the earlier one's place
  var KIT = { def: def, P: P, B: B, T: T, G: G, K: K, S: S, I: I, V: V, range: range, bk: bk, WH: WH, CREAM: CREAM, GRAY: GRAY, fig: fig, SIL: SIL };
  root.WaxDesigns = { kit: KIT, D: D, BR: BR, MAKERS: MAKERS, ORDER: ORDER, makersFor: makersFor, makerOf: makerOf, design: design, fromScan: fromScan };
})(this);
