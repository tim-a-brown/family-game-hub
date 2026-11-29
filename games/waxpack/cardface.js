'use strict';
// Wax Pack's drawn card: a front and a back in the look of a late-1980s or early-1990s baseball card, at any size.
// Every design here is original: no maker's layout, logo or wordmark, no league or team logo. The picture on the front
// is a photograph of an anonymous ballplayer in a plain uniform (games/waxpack/art, made by the picture tool from the
// briefs in scripts/waxpack-art/), picked for the man's role and hands; the person's own photo of their real card takes
// its place in the frame when there is one.
//
//   WaxCard.face(card, opts) -> element    a card front
//   WaxCard.back(card, opts) -> element    a card back: his seasons up to the card's season, a line from his honors
//   WaxCard.artFor(card)     -> key        the picture for a card (the same player always gets the same picture)
//   WaxCard.styleFor(card)   -> style id   the design for a card's year
//   WaxCard.colors(card)     -> [main, second]   team colors, plain colors keyed by the team's code
//   WaxCard.fit(root)        names too long for their plate are set condensed, never cut (runs by itself too)
//
// card: the shape ui.js makes (makeCard): {kind, name, year, sy (the season shown), tc (team code), team (nickname),
//   pos ([positions] or 'SS'), role ('h' | 'p'), pid, rk, as, rb, err, kid, scout, line}. Anything missing is left off.
// opts: {size (px number or a CSS length; default: the width of the parent), photo (a URL or Blob: the person's own
//   photo of this card), photoWhole (true: that photo is the whole card, not just its picture), art (a picture key, to
//   force one), style (a style id, to force one), pos (the position he stands at now, for the badge)}
//
// Sizes are in container units of the card, so one element reads at any size; under 130px wide a card keeps only its
// picture, his last name and his position (nothing under 9px), and under 76px wide the special marks go too.
// Fonts (fonts/waxpack-*.woff2, credits in fonts/waxpack-LICENSE.txt): Oswald Bold (block names), Yellowtail (script
// first names), Barlow Condensed (the gloss nameplate and the back's stat table), Alfa Slab One (block plates; the
// repo's own copy).
(function (root) {
  var E = function () { return root.WaxEngine || null; };
  var BASE = (function () {
    try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/[^/]*$/, ''); } catch (e) {}
    return 'waxpack/';
  })();

  // ── Team colors (plain colors, no logos), by the database's team code ─────────────────────────────────────
  var TEAM = {
    ATL: ['#13274f', '#ce1141'], BAL: ['#df4601', '#1d1d1b'], BOS: ['#bd3039', '#0c2340'], CAL: ['#003263', '#ba0021'],
    ANA: ['#ba0021', '#003263'], LAA: ['#ba0021', '#003263'], CHA: ['#27251f', '#c4ced4'], CHN: ['#0e3386', '#cc3433'],
    CIN: ['#c6011f', '#1d1d1b'], CLE: ['#0c2340', '#e31937'], COL: ['#33006f', '#c4ced4'], DET: ['#0c2340', '#fa4616'],
    FLO: ['#00a3e0', '#ef3340'], MIA: ['#00a3e0', '#ef3340'], HOU: ['#002d62', '#eb6e1f'], KCA: ['#004687', '#bd9b60'],
    LAN: ['#005a9c', '#ef3e42'], MIL: ['#12284b', '#ffc52f'], ML4: ['#12284b', '#ffc52f'], MIN: ['#002b5c', '#d31145'],
    MON: ['#003087', '#e4002b'], NYA: ['#0c2340', '#c4ced4'], NYN: ['#002d72', '#ff5910'], OAK: ['#003831', '#efb21e'],
    ATH: ['#003831', '#efb21e'], PHI: ['#e81828', '#002d72'], PIT: ['#27251f', '#fdb827'], SDN: ['#4f3a2a', '#ffc425'],
    SEA: ['#0c2c56', '#005c5c'], SFN: ['#fd5a1e', '#27251f'], SLN: ['#c41e3a', '#0c2340'], TBA: ['#092c5c', '#8fbce6'],
    TEX: ['#003278', '#c0111f'], TOR: ['#134a8e', '#e8291c'], WAS: ['#ab0003', '#14225a'], ARI: ['#a71930', '#30ced8'],
    ML1: ['#0c2340', '#ce1141'], BSN: ['#0c2340', '#ce1141'], BRO: ['#005a9c', '#c4ced4'], NY1: ['#fd5a1e', '#1d1d1b'],
    PHA: ['#003087', '#c4ced4'], KC1: ['#006241', '#efb21e'], SLA: ['#5a3a22', '#e86a1f'], WS1: ['#14225a', '#ab0003'],
    WS2: ['#14225a', '#ab0003'], SE1: ['#003087', '#efb21e']
  };
  // the same colors by nickname, for a card that knows only that (and the special cards)
  var NICK = { Angels: 'CAL', Astros: 'HOU', Athletics: 'OAK', 'Blue Jays': 'TOR', Braves: 'ATL', Brewers: 'MIL', Cardinals: 'SLN',
    Cubs: 'CHN', Dodgers: 'LAN', Expos: 'MON', Giants: 'SFN', Indians: 'CLE', Guardians: 'CLE', Mariners: 'SEA', Marlins: 'FLO',
    Mets: 'NYN', Orioles: 'BAL', Padres: 'SDN', Phillies: 'PHI', Pirates: 'PIT', Rangers: 'TEX', 'Red Sox': 'BOS', Reds: 'CIN',
    Rockies: 'COL', Royals: 'KCA', Tigers: 'DET', Twins: 'MIN', 'White Sox': 'CHA', Yankees: 'NYA', Diamondbacks: 'ARI',
    Rays: 'TBA', 'Devil Rays': 'TBA', Nationals: 'WAS', Senators: 'WS2', Browns: 'SLA', Pilots: 'SE1' };
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // the colors a team wore in a season, where they differ from TEAM's (today's): [first season, last season, main,
  // second], read by the card's season (c.sy, else the season before its year). Tim, 2026-11-29: a card shows the team
  // as the real card of that year did (the 1970s Astros orange, the 1970s Padres brown and gold).
  var ERA = {
    HOU: [[1962, 1964, '#002d62', '#eb6e1f'], [1965, 1993, '#eb6e1f', '#002d62'], [1994, 1999, '#002d62', '#b5985a'], [2000, 2012, '#9a3324', '#d6c49a']],
    SDN: [[1969, 1984, '#5c4025', '#ffc425'], [1985, 1990, '#5c4025', '#f37022'], [1991, 2003, '#0a2342', '#f37022'], [2004, 2019, '#002d62', '#a2aaad']],
    KC1: [[1955, 1962, '#1f3f8f', '#c8102e'], [1963, 1967, '#006241', '#efb21e']],
    PHA: [[1901, 1954, '#14327a', '#c4ced4']],
    SEA: [[1977, 1992, '#0a52a6', '#ffc72c']],
    TOR: [[2004, 2011, '#1d2d5c', '#8b8d8f']],
    ML4: [[1970, 1993, '#1f4e9c', '#f7c11e'], [1994, 1997, '#0a2351', '#b6922e']],
    MIL: [[1998, 2019, '#0a2351', '#b6922e']],
    CHA: [[1901, 1970, '#0c2340', '#c8102e'], [1971, 1975, '#c8102e', '#0c2340'], [1976, 1990, '#0c2340', '#c8102e']],
    PHI: [[1970, 1991, '#7a1f3d', '#6fa0d8']],
    ATL: [[1966, 1971, '#13274f', '#ce1141'], [1972, 1986, '#1f4f9b', '#ce1141']],
    TEX: [[1972, 1982, '#003da5', '#c8102e']],
    ANA: [[1997, 2001, '#1e3f8f', '#8fa6d1']],
    CAL: [[1961, 1964, '#0c2340', '#c8102e']],
    FLO: [[1993, 2011, '#00a1a5', '#111111']],
    MIA: [[2012, 2018, '#111111', '#f36f21']],
    TBA: [[1998, 2000, '#3e2b7a', '#2e9a6b'], [2001, 2007, '#174a3a', '#111111']],
    ARI: [[1998, 2006, '#5f259f', '#00a3ad']],
    PIT: [[1901, 1947, '#14225a', '#c8102e']],
    SLA: [[1902, 1953, '#5a3a22', '#e86a1f']],
    MON: [[1969, 2004, '#0a3a8c', '#e4002b']],
    NYN: [[1962, 1997, '#002d72', '#ff5910']],
    KCA: [[1969, 2001, '#004687', '#c4ced4']],
    CLE: [[1901, 1972, '#0c2340', '#c8102e'], [1973, 1985, '#c8102e', '#0c2340']],
    MIN: [[1961, 1986, '#0c2340', '#c8102e']]
  };
  function eraOf(code, y) {
    var L = y && ERA[code]; if (!L) return null;
    for (var i = 0; i < L.length; i++) if (y >= L[i][0] && y <= L[i][1]) return [L[i][2], L[i][3]];
    return null;
  }
  function colors(c) {
    c = c || {};
    var code = c.tc && TEAM[c.tc] ? c.tc : NICK[c.team];
    var era = code && eraOf(code, c.sy || (c.year ? c.year - 1 : 0)); if (era) return era;
    if (code && TEAM[code]) return TEAM[code];
    var h = hash(c.team || c.tc || c.name || 'x') % 360;
    return ['hsl(' + h + ' 52% 30%)', 'hsl(' + ((h + 40) % 360) + ' 68% 52%)'];
  }
  // a team's name as it was in the card's season (the database keeps a franchise's latest name)
  function nickFor(c) {
    var y = c.sy || c.year || 0, tc = c.tc;
    if (tc === 'CLE' && y && y < 2022) return 'Indians';
    if (tc === 'TBA' && y && y < 2008) return 'Devil Rays';
    if (c.team) return c.team;
    var e = E(); return tc && e && e.nick ? e.nick(tc) : '';
  }

  // ── The designs ─────────────────────────────────────────────────────────────────────────────────────────────
  // vintage: cream stock, a rounded photo, the position in a team-colored disc (before 1980)
  // corner:  white border, a team-colored banner across the lower corner, the first name in script
  // stripe:  a team-colored border with a diagonal band in the second color, a block nameplate
  // frame:   a gray stock border, the photo framed in two lines, a block nameplate with the position at its end
  // script:  white border, a thick team-colored frame, the name in script over a swash
  // gloss:   the photo to a thin dark edge, a gradient nameplate and a foil rule (the 1990s)
  var STYLES = ['vintage', 'corner', 'stripe', 'frame', 'script', 'gloss'];
  var BY_YEAR = { 1980: 'corner', 1981: 'frame', 1982: 'stripe', 1983: 'script', 1984: 'corner', 1985: 'stripe', 1986: 'frame',
    1987: 'script', 1988: 'corner', 1989: 'stripe', 1990: 'frame', 1991: 'gloss', 1992: 'script', 1993: 'gloss', 1994: 'corner',
    1995: 'gloss', 1996: 'frame', 1997: 'gloss', 1998: 'stripe', 1999: 'gloss' };
  function styleFor(c) {
    var y = (c && c.year) || 0;
    if (!y) return 'corner';
    if (y < 1980) return 'vintage';
    if (BY_YEAR[y]) return BY_YEAR[y];
    return y % 2 ? 'gloss' : 'stripe';
  }

  // A player's handwriting where no picture of his signature is known: one of seven signature faces with its own size,
  // slant and pen weight, chosen from his id so every card of his is signed alike (fonts/waxpack-sig-*, cardface.css)
  var HANDS = [['Wax Sig Herr', 1.25, 0], ['Wax Sig Delafield', 1.2, 0], ['Wax Sig Dawning', 1.05, .06], ['Wax Sig Zeyada', 1.05, .05],
    ['Wax Sig Aurore', .95, .03], ['Wax Sig Dafoe', .9, 0], ['Wax Sig Allura', 1.05, .02]];
  function sigHand(c) {
    var k = hash('sig|' + (c.pid || c.name || '')), H = HANDS[k % HANDS.length];
    return { f: "'" + H[0] + "', var(--scr)", z: H[1] * (.92 + ((k >> 4) % 9) * .02), k: H[2], r: -2 - ((k >> 8) % 9) };
  }

  // ── The pictures ────────────────────────────────────────────────────────────────────────────────────────────
  function art() { return root.WaxArt || { list: [] }; }
  function bt(c) { var e = E(), pl = c.pid && e && e.byId ? e.byId(c.pid) : null; return pl && pl.bt ? pl.bt : ''; }
  function rgb(col) {
    var m = /^#([0-9a-f]{6})$/i.exec(col || ''); if (m) { var n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
    m = /hsl\((\d+) (\d+)% (\d+)%\)/.exec(col || ''); if (!m) return [80, 80, 80];
    var h = +m[1] / 360, s = +m[2] / 100, l = +m[3] / 100, q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    function f(t) { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  }
  function dist(a, b) { a = rgb(a); b = rgb(b); return Math.sqrt(2 * Math.pow(a[0] - b[0], 2) + 4 * Math.pow(a[1] - b[1], 2) + 3 * Math.pow(a[2] - b[2], 2)); }
  function posOf(c, o) { var p = (o && o.pos) || (c.role === 'p' ? 'P' : Array.isArray(c.pos) ? c.pos[0] : c.pos); return String(p || (c.role === 'p' ? 'P' : '')); }
  // The picture for a card: by what he does (a pitcher pitches, a catcher crouches, a shortstop dives, a hitter bats
  // from his own side), then a cap near the team's color, then his id, so the same player always gets the same one.
  function artFor(c) {
    c = c || {};
    var L = art().list; if (!L.length) return null;
    var key = c.pid || (c.name || '') + '|' + (c.year || ''), h = hash(key), p = posOf(c), b = bt(c), bats = b.charAt(0), thr = b.charAt(1);
    function pool(role, hand) { return L.filter(function (a) { return a.role === role && (!hand || a.hand === hand); }); }
    var side = bats === 'L' ? 'L' : bats === 'R' ? 'R' : bats === 'B' || bats === 'S' ? (h & 1 ? 'L' : 'R') : (h % 5 === 0 ? 'L' : 'R');
    var P;
    if (c.kind && c.kind !== 'player') P = L.filter(function (a) { return a.role === 'sp-' + c.kind; });
    if (!P || !P.length) {
      if (c.role === 'p' || p === 'P') {
        P = pool('pitch', thr === 'L' ? 'L' : thr === 'R' ? 'R' : (h % 4 === 0 ? 'L' : 'R'));
      } else {
        var bat = pool('bat', side).concat(pool('swing', side)), field = [];
        if (p === 'C') field = pool('catcher').concat(L.filter(function (a) { return a.k === 'pose-4'; }));
        else if (p === '1B') field = pool('first');
        else if (/^(SS|2B|3B)$/.test(p)) field = pool('infield');
        else if (/^(OF|LF|CF|RF)$/.test(p)) field = pool('outfield');
        if (c.r && c.r.spd >= 8) field = field.concat(pool('run'));
        if (c.rk) field = field.concat(pool('pose'));
        P = field.length && h % 5 < 3 ? field : bat;
      }
    }
    if (!P.length) P = L;
    var t1 = colors(c)[0], near = P.filter(function (a) { return a.cap && dist(a.cap, t1) < 220; });
    var Q = near.length ? near : P;
    return Q[(h >>> 3) % Q.length].k;
  }
  // the ink that reads on a team color: white on a dark color, near-black on a light one
  function ink(col) { var c = rgb(col).map(function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .36 ? '#141414' : '#fff'; }
  function paintColors(d, cl) { d.style.setProperty('--t1', cl[0]); d.style.setProperty('--t2', cl[1]); d.style.setProperty('--i1', ink(cl[0])); d.style.setProperty('--i2', ink(cl[1])); }
  function artSrc(k, small) { return BASE + 'art/' + k + (small ? '-s' : '') + '.webp'; }
  // the player's own photograph where Wikimedia Commons has a free one (photos/index.js, WaxPhotos), loaded by the
  // device from Wikimedia; the game's painting stands in until it arrives and if it can't
  function realPhoto(c, wpx, alt) { var P = root.WaxPhotos; return c && c.pid && !(c.kind && c.kind !== 'player') && P ? P.get(c.pid, wpx, alt, c.sy || (c.year ? c.year - 1 : 0)) : null; }
  // miss(): no photo of the player could be had, so the game's painting of a ballplayer stands in for him
  // (a promise, settled once the photo is in or known to be missing: a cut waits for it rather than cutting the painting)
  function swapIn(img, pr, miss) {
    var done; var p = new Promise(function (r) { done = r; });
    pr.then(function (url) {
      if (!url) { if (miss) miss(); return done(); }
      var t = new Image(); t.decoding = 'async'; t.referrerPolicy = 'no-referrer';
      t.onerror = function () { if (miss) miss(); done(); };
      t.onload = function () {
        img.removeAttribute('srcset'); img.referrerPolicy = 'no-referrer'; img.src = url;
        // a studio headshot (MLB's, Baseball-Reference's) is framed by .wxc-ph.head in cardface.css unless the design places it
        var head = root.WaxPhotos && root.WaxPhotos.kind && root.WaxPhotos.kind(url) === 'head';
        if (!img.style.objectPosition || !img.dataset.pos) img.style.objectPosition = img.dataset.pos || (head ? '' : '50% 22%');
        if (img.parentNode) { img.parentNode.classList.add('real'); img.parentNode.classList.toggle('head', !!head); }
        done();
      };
      t.src = url;
    }, function () { done(); });
    return p;
  }

  // ── Building ────────────────────────────────────────────────────────────────────────────────────────────────
  // lettering in a drawn shape that must fit its room (data-fit: the most it may run, in the shape's units): squeezed
  // to fit once it is on the page and its font has loaded, never stretched
  function fitSvg(n) {
    function go() {
      if (!n.isConnected) return false;
      n.querySelectorAll('[data-fit]').forEach(function (t) {
        t.removeAttribute('textLength'); var max = +t.getAttribute('data-fit'), w = 0;
        try { w = t.getComputedTextLength(); } catch (e) {}
        if (w > max) { t.setAttribute('textLength', max); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      });
      return true;
    }
    var k = 0; (function tick() { if (!go() && ++k < 40) return setTimeout(tick, 50); if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); })();
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function h(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  // His name in parts: {f: first, l: last without a suffix, x: the suffix ('Jr.', 'Sr.', 'II'...), cm: the name wrote it
  // after a comma}. The suffix comes from the card (c.sfx), the database (pl.sfx or pl.sx) or the end of the name
  // ("Ken Griffey Jr.", "Cal Ripken, Jr.").
  var SFXRE = /^(jr|sr|ii|iii|iv|v)\.?$/i;
  function sfxNorm(x) { x = String(x || '').trim().replace(/^,\s*/, ''); var m = SFXRE.exec(x); if (!m) return x; var k = m[1].toLowerCase(); return k === 'jr' ? 'Jr.' : k === 'sr' ? 'Sr.' : k.toUpperCase(); }
  function nameOf(c) {
    if (c.kid) return { f: 'Sandlot', l: 'Kid', x: '' };
    var raw = String(c.name || '').trim(), cm = /,\s*(jr|sr|ii|iii|iv)\.?$/i.test(raw);
    var parts = raw.replace(/,(\s*(jr|sr|ii|iii|iv)\.?)$/i, '$1').split(/\s+/), x = '';
    if (parts.length < 2) return { f: '', l: parts[0] || '', x: '' };
    if (parts.length > 2 && SFXRE.test(parts[parts.length - 1])) x = sfxNorm(parts.pop());   // Ken Griffey Jr.
    var e = E(), pl = !x && c.pid && e && e.byId ? e.byId(c.pid) : null, dx = c.sfx || (pl && (pl.sfx || pl.sx)) || '';
    if (!x && dx) x = sfxNorm(dx);
    var last = parts.pop();
    return { f: parts.join(' '), l: last, x: x, cm: cm };
  }
  // the suffix as a set printed it: 'plain' "Griffey Jr.", 'comma' "Ripken, Jr.", 'none' (left off); by default as the
  // name wrote it
  function sfxText(N, st) { if (!N.x) return ''; st = st || (N.cm ? 'comma' : 'plain'); return st === 'none' ? '' : st === 'comma' ? ', ' + N.x : ' ' + N.x; }
  function nameParts(c) { var N = nameOf(c); return [N.f, N.l + sfxText(N)]; }
  // a rookie: marked so (c.rk), or a card whose season is his first in the majors
  function isRookie(c) {
    if (c.rk) return true;
    if (c.kid || (c.kind && c.kind !== 'player')) return false;
    var e = E(), pl = c.pid && e && e.byId ? e.byId(c.pid) : null, sy = c.sy || (c.year ? c.year - 1 : 0);
    return !!(pl && pl.y0 && sy && sy <= pl.y0);
  }
  // the Topps All-Star Rookie team (asrookie.js: WaxASR {season: [pid, ...]}): the card's season when he was on it,
  // else 0 (and 0 while the file has not come)
  function asrOf(c) {
    var A = root.WaxASR, sy = c.sy || (c.year ? c.year - 1 : 0);
    return A && c.pid && sy && A[sy] && A[sy].indexOf(c.pid) >= 0 ? sy : 0;
  }
  // a layer shown only on some cards: s.when 'as' (an All-Star card), 'rc' (a rookie), 'rb' (a record breaker), with
  // '!' for the others ('!rc')
  function whenOk(c, w) {
    if (!w) return true;
    var neg = w.charAt(0) === '!', k = neg ? w.slice(1) : w, v = k === 'as' ? !!c.as : k === 'rc' ? isRookie(c) : k === 'rb' ? !!c.rb : k === 'asr' ? !!asrOf(c) : true;
    return neg ? !v : v;
  }
  // The position as a set worded it: spec.pos (the whole design) or a layer's pm (that layer), each a preset name, a
  // map {code: words | [short, long]} or both ({base: 'of', P: 'PITCHER'}); LF, CF and RF fall back to OF in a map.
  //   of   OF for every outfielder; 'Outfield' in full
  //   ord  OF; '1st Base', '2nd Base', '3rd Base', 'Shortstop', 'Outfield', 'Pitcher', 'Catcher', 'Des. Hitter' in full
  //   abbr '1st B.', '2nd B.', '3rd B.', 'S.S.', 'O.F.', 'C.', 'P.'; the ord words in full
  //   full the data's own (as with no style: 'RF' and 'Right field')
  // The case is the field's (PS, PF in capitals) or the layer's (up, lo).
  var POFF = { LF: 'OF', CF: 'OF', RF: 'OF' }, PORD = { P: 'Pitcher', C: 'Catcher', '1B': '1st Base', '2B': '2nd Base', '3B': '3rd Base', SS: 'Shortstop', OF: 'Outfield', DH: 'Des. Hitter' };
  var POSP = {
    of: { s: POFF, l: { LF: 'Outfield', CF: 'Outfield', RF: 'Outfield' } },
    ord: { s: POFF, l: PORD },
    abbr: { s: { P: 'P.', C: 'C.', '1B': '1st B.', '2B': '2nd B.', '3B': '3rd B.', SS: 'S.S.', OF: 'O.F.', DH: 'D.H.' }, l: PORD },
    full: { s: {}, l: {} }
  };
  function posFrom(m, p, long) {
    if (!m) return null;
    if (typeof m === 'string') m = { base: m };
    var of = /^(LF|CF|RF)$/.test(p) ? 'OF' : p, v = m[p] != null ? m[p] : m[of];
    if (v != null) return Array.isArray(v) ? v[long ? 1 : 0] : v;
    var B = POSP[m.base]; if (!B) return null;
    var tb = long ? B.l : B.s; v = tb[p] != null ? tb[p] : tb[of];
    return v != null ? v : long ? (POSN[p] || p) : p;
  }
  function posWord(p, long, a, b) {
    if (!p) return '';
    var r = posFrom(b, p, long); if (r != null) return r;
    r = posFrom(a, p, long); if (r != null) return r;
    return long ? (POSN[p] || p) : p;
  }
  var SPN = { team: 'Team card', checklist: 'Checklist', leaders: 'League Leaders', highlight: 'Highlight', as: 'All-Star', rb: 'Record Breaker', err: 'Error card', dup: 'Second copy' };
  function sizeOf(n, o) {
    if (o.size == null) return;
    n.style.width = typeof o.size === 'number' ? o.size + 'px' : o.size;
  }
  function photoUrl(p) { if (!p) return ''; if (typeof p === 'string') return p; try { return URL.createObjectURL(p); } catch (e) { return ''; } }
  function picture(c, o) {
    var box = h('div', 'wxc-ph'), img = h('img');
    img.alt = ''; img.decoding = 'async'; img.draggable = false;
    var own = photoUrl(o.photo);
    if (own) { img.src = own; box.classList.add('own'); }
    else if (c.kind === 'checklist') { box.classList.add('list'); box.appendChild(checklist(c)); return box; }
    else {
      var k = o.art || artFor(c);
      if (!k) { box.classList.add('none'); return box; }
      img.src = artSrc(k, false);
      img.srcset = artSrc(k, true) + ' 240w, ' + artSrc(k, false) + ' 640w';
      img.sizes = typeof o.size === 'number' ? Math.round(o.size * .9) + 'px' : (o.size || '260px');
      var a = (art().byKey || {})[k]; if (a && a.fy != null) img.style.objectPosition = '50% ' + a.fy + '%';
      box.dataset.art = k;
      // a stand-in painting is marked as one (.stand: a dashed placeholder frame and an empty silhouette, no words)
      var ru = !o.art && realPhoto(c, 480);
      if (ru) box._pend = swapIn(img, ru, function () { box.classList.add('stand'); }); else if (!o.art && c.kind !== 'team') box.classList.add('stand');
    }
    box.appendChild(img);
    return box;
  }
  function checklist(c) {
    var w = h('div', 'wxc-chk'), seed = hash(c.year || 'x');
    for (var i = 0; i < 9; i++) { var r = h('i', ((seed >> i) & 1) && i % 3 !== 1 ? 'on' : ''); r.style.setProperty('--l', (48 + ((seed >> (i * 2)) & 31)) + '%'); w.appendChild(r); }
    return w;
  }
  function mark(c) {
    if (c.rk) return h('b', 'wxc-mk rk', 'ROOKIE');
    if (c.as) return h('b', 'wxc-mk as', 'ALL-STAR');
    if (c.rb) return h('b', 'wxc-mk rb', 'RECORD BREAKER');
    return null;
  }
  // ── The makers' designs (designs.js): a card's layout drawn in boxes, by maker and year ─────────────────────
  function Wd() { return root.WaxDesigns || null; }
  function Wl() { return root.WaxLogos || null; }
  var SOLID = ['#e2642a', '#2f8a4c', '#c8352b', '#2a64b8', '#d9a520', '#7a4aa0', '#1f8a8a'];
  var FIELDS = ['#d9b45a', '#9fb7a0', '#c97f6b', '#8fa6c4', '#d8c48e', '#b5a3c9', '#e0a96d', '#a7c3a1', '#c9c08d', '#9db4bf'];
  function col(v) {   // a color or a CSS background that may name the team's colors
    if (v == null) return '';
    var named = [];   // pk.fr, pk2.ex: a named ink of the team's palette (spec.pal as a map)
    return String(v).replace(/\b(pk2?)\.([a-z0-9]+)\b/g, function (m, a, b) { named.push('var(--' + a + '-' + b + ')'); return '\u0001' + (named.length - 1) + '\u0002'; })
      .replace(/\b(t1|t2|i1|i2|pk|pk2)\b/g, function (m) { return 'var(--' + m + ')'; }).replace(/\u0001(\d+)\u0002/g, function (m, n) { return named[+n]; });
  }
  function bgOf(v, c) {
    if (v === 'wood') return 'repeating-linear-gradient(92deg,#6b4423 0 1.6cqw,#7b5130 1.6cqw 2.4cqw,#5c3a1d 2.4cqw 4.6cqw,#80563a 4.6cqw 5.4cqw),#6b4423';
    if (v === 'oak') return 'repeating-linear-gradient(91deg,rgba(120,80,40,.18) 0 .3cqw,transparent .3cqw 1.9cqw,rgba(90,55,25,.22) 1.9cqw 2.3cqw,transparent 2.3cqw 4.4cqw),linear-gradient(90deg,#c99c62,#d8ad73 40%,#c49558 70%,#d3a76c)';
    if (v === 'dots') return 'radial-gradient(circle,rgba(255,255,255,.5) 30%,transparent 34%) 0 0/2.2% 1.57%,linear-gradient(180deg,var(--t1) 0 62%,var(--t2) 62% 100%)';
    if (v === 'burlap') return 'repeating-linear-gradient(0deg,rgba(80,60,30,.25) 0 .5cqw,transparent .5cqw 1.2cqw),repeating-linear-gradient(90deg,rgba(80,60,30,.25) 0 .5cqw,transparent .5cqw 1.2cqw),#c9b27c';
    if (v === 'two') return 'linear-gradient(180deg,var(--t1) 0 50%,var(--t2) 50% 100%)';
    if (v === 'stripes') return 'linear-gradient(135deg,#fff 0 70%,#c8102e 70% 76%,#fff 76% 80%,#1c3f8a 80% 86%,#fff 86%)';
    if (v === 'pins') return 'repeating-linear-gradient(90deg,#d8d8d8 0 .5cqw,#f4f4f4 .5cqw 4cqw)';
    if (v === 'solid') return SOLID[hash((c.pid || c.name || '') + (c.year || '')) % SOLID.length];
    if (v === 'field') return FIELDS[hash((c.pid || c.name || '') + (c.year || '')) % FIELDS.length];
    return col(v);
  }
  function fullTeam(c) {
    var e = E(), db = e && e.db ? e.db() : null, t = db && db.teams && c.tc ? db.teams[c.tc] : '';
    var nk = nickFor(c);
    if (c.tc === 'CLE' && nk === 'Indians') t = 'Cleveland Indians';
    if (c.tc === 'TBA' && nk === 'Devil Rays') t = 'Tampa Bay Devil Rays';
    if (!t) t = nk;
    return { full: t || '', city: t && nk && t.slice(-nk.length) === nk ? t.slice(0, t.length - nk.length).trim() : t || '' };
  }
  // sp: the design (its sfx and pos), s: the layer's style (its pm)
  function fieldText(v, c, o, sp, s) {
    sp = sp || {}; s = s || {};
    var N = nameOf(c), sx = sfxText(N, sp.sfx), nm = [N.f, N.l + sx], pos = posOf(c, o), ft = fullTeam(c), spc = c.kind && c.kind !== 'player';
    if (spc) { nm = ['', SPN[c.kind] || 'Card']; N = { f: '', l: nm[1], x: '' }; sx = ''; pos = ''; }
    var up = /^[A-Z][A-Z0-9]+$/.test(v), k = v.toLowerCase(), t;
    if (v === 'fL') t = (N.f ? N.f + ' ' : '') + (N.l + sx).toUpperCase();   // Jackie ROBINSON
    else if (v === 'Fl') t = (N.f ? N.f.toUpperCase() + ' ' : '') + N.l + sx;   // BROOKS Robinson
    else t = k === 'fn' ? nm[0] : k === 'ln' ? nm[1] : k === 'nm' ? (nm[0] ? nm[0] + ' ' : '') + nm[1] : k === 'tm' ? nickFor(c) : k === 'ct' ? ft.city : k === 'ft' ? ft.full
      : k === 'ps' ? posWord(pos, false, sp.pos, s.pm) : k === 'pf' ? posWord(pos, true, sp.pos, s.pm) : k === 'yr' ? (c.year ? String(c.year) : '')
      : k === 'lo' ? N.l : k === 'sx' ? N.x : k === 'ln1' ? nm[1].slice(1) : k === 'ln0' ? nm[1].charAt(0)
      : k === 'as' ? (c.as && !spc ? 'All-Star' : '') : k === 'rc' ? (isRookie(c) ? 'Rookie' : '') : k === 'asr' ? (asrOf(c) ? String(asrOf(c)) : '') : '';
    if (c.kid && (k === 'tm' || k === 'ct' || k === 'ft')) t = 'Sandlot';
    return up ? String(t || '').toUpperCase() : String(t || '');
  }
  var FONT = { grot: "'Wax Grot', var(--cond)", hvy: "'Wax Heavy', var(--blk)", blk: 'var(--blk)', cond: 'var(--cond)', cond8: 'var(--cond)', slab: 'var(--slab)', scr: 'var(--scr)', bung: "'Wax Bungee', var(--blk)", russo: "'Wax Russo', var(--blk)",
    lil: "'Wax Lilita', var(--blk)", vib: "'Wax Vibes', var(--scr)", fell: "'Wax Fell', Georgia, serif", cinz: "'Wax Cinzel', Georgia, serif", pag: "'Wax Pagella', Georgia, serif", rye: "'Wax Rye', var(--slab)" };
  function sty(n, s) {
    var st = n.style;
    if (s.c) st.color = col(s.c);
    if (s.bg) st.background = bgOf(s.bg, {});
    if (s.f) { st.fontFamily = FONT[s.f] || s.f; if (s.f === 'cond8') { st.fontWeight = 800; st.fontStyle = 'italic'; } else if (s.f === 'cond') st.fontWeight = 600; else if (s.f === 'blk') st.fontWeight = 700; }
    if (s.w) st.fontWeight = s.w;
    if (s.it) st.fontStyle = 'italic';
    if (s.up) st.textTransform = 'uppercase';
    if (s.lo) st.textTransform = 'lowercase';
    if (s.ls) st.letterSpacing = s.ls;
    if (s.zi != null) st.zIndex = s.zi;
    if (s.rd != null) st.borderRadius = typeof s.rd === 'number' ? s.rd + (s.rd >= 50 ? '%' : 'cqw') : s.rd;
    if (s.sh) st.boxShadow = typeof s.sh === 'string' ? col(s.sh) : '';
    if (s.cp) st.clipPath = s.cp;
    if (s.rot) st.transform = 'rotate(' + s.rot + 'deg)';
    if (s.o != null) st.opacity = s.o;
  }
  function place(n, x, y, w, h) { n.style.left = x + 'cqw'; n.style.top = y + 'cqw'; n.style.width = w + 'cqw'; n.style.height = h + 'cqw'; }
  var PFILT = { bw: 'grayscale(1) contrast(1.06)', sep: 'sepia(.75) saturate(.8) contrast(1.02)', tint: 'saturate(.72) sepia(.18) contrast(1.04)', paint: 'saturate(1.18) contrast(.96) brightness(1.03)' };
  var PSHAPE = { diamond: '0', rd: '3cqw', oval: '50%', circle: '50%', arch: '50% 50% 4cqw 4cqw / 32% 32% 4cqw 4cqw', tv: '12cqw / 9cqw' };
  // ── Soft edges, torn edges and the player cut out of his photo (P and I options) ────────────────────────────
  // feather: cqw of fade at every edge, or {l, r, t, b}; a round window fades round its rim
  function featherMask(n, f, round) {
    if (!f) return;
    var m;
    if (round) m = 'radial-gradient(closest-side, #000 calc(100% - ' + (+f || 4) + 'cqw), transparent 100%)';
    else {
      var F = typeof f === 'number' ? { l: f, r: f, t: f, b: f } : f;
      var g = function (d, a, b) { return 'linear-gradient(' + d + ', ' + (a ? 'transparent 0, #000 ' + a + 'cqw' : '#000 0') + ', ' + (b ? '#000 calc(100% - ' + b + 'cqw), transparent 100%' : '#000 100%') + ')'; };
      m = g('90deg', F.l || 0, F.r || 0) + ', ' + g('180deg', F.t || 0, F.b || 0);
      n.style.webkitMaskComposite = 'source-in'; n.style.maskComposite = 'intersect';
    }
    n.style.webkitMaskImage = n.style.maskImage = m;
  }
  // torn: the sides torn like paper ('b', 'tb', 'lrtb'), or {s: sides, d: depth in cqw (2.5), n: teeth a side (26),
  // seed}; the same tear on every card of a year unless a seed says otherwise
  function tornClip(t, seed) {
    if (typeof t === 'string') t = { s: t };
    var S = t.s || 'b', D = t.d || 2.5, N = t.n || 26, r = hash('torn|' + (t.seed != null ? t.seed : seed)), pts = [];
    function rnd() { r = Math.imul(r ^ (r >>> 15), 2246822507) >>> 0; r = Math.imul(r ^ (r >>> 13), 3266489909) >>> 0; r ^= r >>> 16; return (r >>> 0) / 4294967296; }
    function edge(side, from, to) {
      for (var i = 0; i <= N; i++) {
        var f = from + (to - from) * i / N, dd = S.indexOf(side) >= 0 && i > 0 && i < N ? (rnd() * .75 + (i % 2) * .25) * D : 0, pc = (f * 100).toFixed(2) + '%';
        pts.push(side === 't' ? pc + ' ' + dd.toFixed(2) + 'cqw' : side === 'b' ? pc + ' calc(100% - ' + dd.toFixed(2) + 'cqw)'
          : side === 'l' ? dd.toFixed(2) + 'cqw ' + pc : 'calc(100% - ' + dd.toFixed(2) + 'cqw) ' + pc);
      }
    }
    edge('t', 0, 1); edge('r', 0, 1); edge('b', 1, 0); edge('l', 1, 0);
    return 'polygon(' + pts.join(',') + ')';
  }
  // The player cut out of whatever photo the card has, onto the window's own color (cutout/cut-worker.js, run in a
  // worker in the browser's idle time, kept in the Cache API by the picture's address). Until the cut comes, and where a
  // picture can't be cut (a team photo, a crowd, no CORS, an old browser), the photo shows uncut, closed in by a soft
  // vignette of that color.
  var CUT = { w: null, n: 0, cb: {}, memo: {}, dead: false, log: [] };
  function cutDead() { CUT.dead = true; for (var id in CUT.cb) { CUT.cb[id](null); delete CUT.cb[id]; } }
  function cutGet(url, edge) {
    edge = edge == null ? 1 : edge;
    var key = edge + '|' + url;
    if (CUT.memo[key]) return CUT.memo[key];
    return (CUT.memo[key] = new Promise(function (res) {
      if (CUT.dead || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return res(null);
      var idle = root.requestIdleCallback || function (f) { return setTimeout(f, 120); };
      idle(function () {
        if (CUT.dead) return res(null);
        try {
          if (!CUT.w) {
            CUT.w = new Worker(BASE + 'cutout/cut-worker.js');
            CUT.w.onmessage = function (e) { var r = e.data || {}, f = CUT.cb[r.id]; delete CUT.cb[r.id]; CUT.log.push({ ok: r.ok, why: r.why, ms: r.ms, inf: r.inf, hit: r.hit }); if (f) f(r); };
            CUT.w.onerror = cutDead;
          }
        } catch (e) { cutDead(); return res(null); }
        var id = ++CUT.n, abs = url; try { abs = new URL(url, document.baseURI).href; } catch (e) {}
        CUT.cb[id] = function (r) { res(r && r.ok ? { url: URL.createObjectURL(r.blob), bb: r.bb, ms: r.ms } : null); };
        CUT.w.postMessage({ id: id, url: abs, edge: edge });
      }, { timeout: 1500 });
    }));
  }
  // q: {bg, edge, stroke: color | {c, w}, cf: a CSS filter for the cut figure (a drop shadow)}
  function cutOut(box, im, q, pend) {
    box.classList.add('wxt-cut', 'wait');
    var base = im.style.filter || '', st = q.stroke, sw = st && st.w != null ? st.w : 1, sc = st && (st.c || (typeof st === 'string' ? st : '')) || '#fff';
    var extra = (st ? ['drop-shadow(' + sw + 'cqw 0 0 ' + col(sc) + ')', 'drop-shadow(-' + sw + 'cqw 0 0 ' + col(sc) + ')', 'drop-shadow(0 ' + sw + 'cqw 0 ' + col(sc) + ')', 'drop-shadow(0 -' + sw + 'cqw 0 ' + col(sc) + ')'].join(' ') : '') + (q.cf ? ' ' + q.cf : '');
    function go() {
      var src = im.currentSrc || im.src; if (!src || src === im.dataset.cutSrc) return;
      im.dataset.cutFrom = src;
      cutGet(src, q.edge).then(function (r) {
        if (im.dataset.cutFrom !== src || (im.currentSrc || im.src) !== src) return;   // a newer photo came meanwhile
        if (!r) { box.classList.remove('wait'); box.classList.add('nocut'); return; }
        im.removeAttribute('srcset'); im.dataset.cutSrc = r.url; im.src = r.url;
        box.classList.remove('wait', 'nocut'); box.classList.add('cut');
        im.style.filter = (base + ' ' + extra).trim();
      });
    }
    (pend || Promise.resolve()).then(function () {
      im.addEventListener('load', function () { if ((im.currentSrc || im.src) !== im.dataset.cutSrc) { im.style.filter = base; box.classList.remove('cut'); box.classList.add('wait'); go(); } });
      if (im.complete && im.naturalWidth) go();
    });
  }
  function designPic(c, o, p, el) {
    var box = picture(c, o); box.classList.add('wxt-ph');
    place(box, p.r[0], p.r[1], p.r[2], p.r[3]);
    if (p.bg) box.style.background = bgOf(p.bg, c);
    if (PSHAPE[p.s]) box.style.borderRadius = PSHAPE[p.s];
    if (p.cp) { box.style.clipPath = p.cp; box.style.borderRadius = '0'; }
    if (p.br) box.style.borderRadius = p.br;
    if (p.s === 'curl') box.style.clipPath = 'polygon(0 0,100% 0,100% 84%,86% 100%,0 100%)';
    if (p.s === 'diamond') { box.style.clipPath = 'polygon(50% 0,100% 50%,50% 100%,0 50%)'; box.style.boxShadow = 'none'; }
    if (p.b) box.style.boxShadow = col(p.b);
    var im = box.querySelector('img');
    if (im && p.f && !box.classList.contains('own')) im.style.filter = PFILT[p.f] || p.f;
    // pos: where the photo sits in its window (object-position, kept when the real photo arrives); zm: how close it is
    // (a scale about 50% 20%, or about zo), as on an inset
    if (im && p.pos) { im.style.objectPosition = p.pos; im.dataset.pos = p.pos; }
    if (im && p.zm) { im.style.transform = 'scale(' + p.zm + ')'; im.style.transformOrigin = p.zo || '50% 20%'; }
    // a set printed on a plain field of color (T206, the 1958 Topps, Goudey): the color closes in round the player
    if (p.bg && im && !box.classList.contains('own') && !p.cut) { var fl = h('i', 'wxt-field'); fl.style.setProperty('--fc', bgOf(p.bg, c)); box.appendChild(fl); }
    if (p.torn) box.style.clipPath = tornClip(p.torn, c.year || 0);
    if (p.feather) featherMask(box, p.feather, p.s === 'circle' || p.s === 'oval');
    if (p.cut && im) { if (p.cut.bg || p.cbg) box.style.background = bgOf(p.cbg || p.cut.bg, c); cutOut(box, im, Object.assign({ edge: p.edge, stroke: p.stroke, cf: p.cf }, typeof p.cut === 'object' ? p.cut : {}), box._pend); }
    el.appendChild(box);
    if (p.s === 'curl') { var cu = h('i', 'wxt-curl'); place(cu, p.r[0] + p.r[2] - p.r[2] * .14, p.r[1] + p.r[3] * .84, p.r[2] * .14, p.r[3] * .16); el.appendChild(cu); }
    return box;
  }
  function logoEl(c, s, bw, bh) {
    // The team's mark as the real card of that season printed it (WaxLogos keeps it on the device): s.kind asks for the
    // cap mark ('cap', the default), the team's primary logo ('primary', the mascot logos too) or its script wordmark
    // ('word'); a kind the team had none of that season falls back cap, then primary. Until the mark has loaded, and
    // where there is none, the team's name stands there as lettering printed on the card, never holding the card up.
    s = s || {};
    var kind = s.kind === 'primary' || s.kind === 'word' ? s.kind : 'cap';
    var L = Wl(), y = c.sy || (c.year ? c.year - 1 : 0), d = h('div', 'wxt-lg txt k-' + kind);
    var nk = c.kid ? 'Sandlot' : nickFor(c) || (c.tc || ''), wd = nk.split(' '), sp = h('span', '');
    var two = kind !== 'word' && wd.length === 2 && bw && bh && bw / bh < 2.2;
    if (two) { sp.appendChild(document.createTextNode(wd[0])); sp.appendChild(h('br')); sp.appendChild(document.createTextNode(wd[1])); }
    else sp.textContent = nk;
    if (bw && bh) {
      var z = kind === 'word' ? Math.min(bh * .66, bw * .36) : two ? Math.min(bh * .34, bw * .3) : Math.min(bh * .5, bw * .3);
      sp.style.fontSize = 'max(9px,' + z.toFixed(2) + 'cqw)';
    }
    d.appendChild(sp);
    if (s.zi != null) d.style.zIndex = s.zi;
    if (s.o != null) d.style.opacity = s.o;
    if (s.rot) d.style.transform = 'rotate(' + s.rot + 'deg)';
    var p = !c.kid && L && L.url ? L.url(c.tc, y, kind) : null;
    if (p) p.then(function (u) {
      if (!u) return;
      var im = h('img'); im.alt = ''; im.decoding = 'async'; im.draggable = false;
      im.onload = function () { d.innerHTML = ''; d.classList.remove('txt'); d.appendChild(im); };
      im.src = u;
    });
    return d;
  }
  function buildDesign(c, o, pk) {
    var spec = pk.d, cl = colors(c);
    var d = h('div', 'wxc wxt wxt-' + pk.mk + (c.kind && c.kind !== 'player' ? ' wxc-sp' : ''));
    d.dataset.mk = pk.mk; d.dataset.yr = c.year || '';
    paintColors(d, cl); sizeOf(d, o);
    // a set that colored its parts from a fixed palette by team, not by the team's own colors (spec.pal, spec.pal2:
    // lists of colors; pk, pk2 in a design's colors, {pk} {pk2} in its shapes)
    // spec.pal may also be a map {team code: value, _: the other clubs' value (or a list, picked by team)}; a value may be
    // one color or named inks {fr: '#e0482b', ex: '#b8e04a'} (pk.fr, pk.ex in a design's colors, {pk.fr} in its shapes;
    // pk alone is the first of them)
    var tk = hash(c.tc || c.team || c.name || ''), PKN = {};
    function palOf(P, sh, nm) {
      if (!P) return '';
      var v;
      if (Array.isArray(P)) v = P[(tk >>> sh) % P.length];
      else {
        var code = c.tc && P[c.tc] != null ? c.tc : NICK[c.team] && P[NICK[c.team]] != null ? NICK[c.team] : null;
        v = code ? P[code] : P._; if (Array.isArray(v)) v = v[(tk >>> sh) % v.length];
      }
      if (v && typeof v === 'object') { var first = ''; for (var k in v) { PKN[nm + '.' + k] = v[k]; d.style.setProperty('--' + nm + '-' + k, v[k]); if (!first) first = v[k]; } v = v._ || first; }
      return v || '';
    }
    var PK = palOf(spec.pal, 0, 'pk'), PK2 = palOf(spec.pal2, 4, 'pk2');
    if (PK) d.style.setProperty('--pk', PK); if (PK2) d.style.setProperty('--pk2', PK2);
    // the card's flags as classes, for a design's own CSS (layers can say when: 'as' | 'rc' | 'rb' | '!rc' instead)
    if (c.as) d.classList.add('is-as'); if (isRookie(c)) d.classList.add('is-rc'); if (c.rb) d.classList.add('is-rb'); if (asrOf(c)) d.classList.add('is-asr');
    d.setAttribute('role', 'img');
    var M = (Wd().MAKERS[pk.mk] || {});
    d.setAttribute('aria-label', (c.kind && c.kind !== 'player' ? SPN[c.kind] || 'Card' : (c.name || 'Card')) + (c.year ? ', ' + c.year + ' ' + (M.name || '') : ''));
    d.style.background = bgOf(spec.bg || '#fbfaf6', c);
    if (o.photo && o.photoWhole) { d.classList.add('wxc-whole'); var im = h('img'); im.alt = ''; im.src = photoUrl(o.photo); d.appendChild(im); d.appendChild(h('i', 'wxc-fx')); return d; }
    // a set printed sideways (1955, 1956, 1960 Topps): its design is laid out on a card lying on its side, 140 wide
    // and 100 tall, and turned a quarter to stand upright, so it reads from the foot of the card to its head
    var host = d;
    if (spec.hz) { host = h('div', 'wxt-hz'); host.style.background = bgOf(spec.bg || '#fbfaf6', c); d.appendChild(host); d.classList.add('wxt-side'); }
    // a card of another shape (spec.cw: its width when it is 140 tall: the 1951 Topps 109, the 1948-50 Bowman 115, the
    // 1952 Bowman 92): laid out on a card cw wide and 140 tall, drawn as large as the frame allows and centered in it,
    // the frame round it left clear
    else if (spec.cw && spec.cw !== 100) {
      var cw = +spec.cw, k0 = Math.min(1, 100 / cw);
      host = h('div', 'wxt-real'); host.style.width = cw + 'cqw'; host.style.background = bgOf(spec.bg || '#fbfaf6', c);
      host.style.transform = 'translate(' + ((100 - cw * k0) / 2).toFixed(3) + 'cqw,' + ((140 - 140 * k0) / 2).toFixed(3) + 'cqw) scale(' + k0.toFixed(4) + ')';
      d.appendChild(host); d.classList.add('wxt-shape'); d.style.background = 'transparent';
      // everything laid over the card later (finish.js's gloss and foil, the gloss here) stops at the real card's edge
      // (in percents: a length in cqw on the card itself would be read against the page)
      d.style.clipPath = 'inset(' + ((1 - k0) * 50).toFixed(3) + '% ' + ((100 - cw * k0) / 2).toFixed(3) + '% round ' + (3.5 * k0).toFixed(3) + '% / ' + (2.5 * k0).toFixed(3) + '%)';
    }
    designPic(c, o, spec.ph || { r: [5, 5, 90, 110] }, host);
    (spec.L || []).forEach(function (l) {
      var t = l[0], n, ls = l[l.length - 1];
      if (ls && typeof ls === 'object' && !Array.isArray(ls) && ls.when && !whenOk(c, ls.when)) return;
      if (t === 'tx') {
        var s = l[6] || {}, txt = s.lit || fieldText(l[1], c, o, spec, s); if (!txt) return;
        n = h('div', 'wxt-tx'); place(n, l[2], l[3], l[4], l[5]);
        var sp = h('span', '', s.alt ? null : txt); n.appendChild(sp);
        // alt: inks in turn, letter by letter (altBy: 'w' word by word); spaces take none
        if (s.alt) { var A = [].concat(s.alt), ai = 0; (s.altBy === 'w' ? txt.split(/(\s+)/) : Array.from(txt)).forEach(function (ch) { if (!ch) return; if (/^\s+$/.test(ch)) { sp.appendChild(document.createTextNode(ch)); return; } var li = h('span', 'wxt-al', ch); li.style.color = col(A[ai++ % A.length]); sp.appendChild(li); }); }
        // jw: spread across the box's width by letter spacing (a short word), squeezed like any other (a long one)
        if (s.jw) { n.dataset.jw = 1; sp.style.transformOrigin = s.al === 'r' ? 'right center' : s.al === 'c' || !s.al ? 'center center' : 'left center'; }
        n.style.fontSize = 'max(9px,' + (s.z || 6) + 'cqw)';
        n.style.justifyContent = s.al === 'c' ? 'center' : s.al === 'r' ? 'flex-end' : 'flex-start';
        if (s.al === 'c') sp.style.transformOrigin = 'center center'; else if (s.al === 'r') sp.style.transformOrigin = 'right center';
        if (s.sh) n.style.textShadow = s.sh === 3 ? '.5cqw .5cqw 0 #111, 1cqw 1cqw 0 rgba(0,0,0,.35)' : s.sh === 2 ? '.3cqw .3cqw 0 rgba(255,255,255,.8)' : '.3cqw .4cqw .8cqw rgba(0,0,0,.6)';
        var ss = Object.assign({}, s); delete ss.sh; sty(n, ss);
        if (s.jw && !s.al) n.style.justifyContent = 'center';
        if (/^(ln|nm|NM|LN)$/.test(l[1])) n.classList.add('nm');
      } else if (t === 'box') { n = h('i', 'wxt-box'); place(n, l[1], l[2], l[3], l[4]); sty(n, l[5]); }
      else if (t === 'lg') { n = logoEl(c, l[5], l[3], l[4]); place(n, l[1], l[2], l[3], l[4]); }
      else if (t === 'mk') {
        // the maker's own logo as that year printed it (logos/topps.js), else its name in lettering
        var TL = pk.mk === 'topps' ? root.WaxToppsLogo && root.WaxToppsLogo[c.year] : root.WaxMakerLogos && root.WaxMakerLogos[pk.mk + ':' + c.year];
        if (TL) { n = h('div', 'wxt-mk svg'); place(n, l[1], l[2], l[3], l[4]); n.innerHTML = TL; if (l[5] && l[5].rot) n.style.transform = 'rotate(' + l[5].rot + 'deg)'; }
        else { n = h('div', 'wxt-mk'); place(n, l[1], l[2], l[3], l[4]); var s2 = Object.assign({ f: M.f || 'blk' }, l[5]); n.appendChild(h('span', '', M.mk || '')); n.style.fontSize = 'max(9px,' + (s2.z || 5) + 'cqw)'; sty(n, s2); }
      }
      else if (t === 'sg') {
        var nm2 = c.kid || (c.kind && c.kind !== 'player') ? '' : c.name; if (!nm2) return;
        n = h('div', 'wxt-sg'); place(n, l[1], l[2], l[3], l[4]);
        var SG = root.WaxSigs, su = c.pid && SG && SG.url(c.pid), hd = sigHand(c);
        if (su) {
          // the player's own signature, an ink mask colored in the set's ink
          var im3 = h('i', 'wxt-sgi'); im3.style.webkitMaskImage = im3.style.maskImage = 'url("' + su + '")'; n.appendChild(im3); n.classList.add('real');
          sty(n, Object.assign({}, l[5], { f: '' }));
        } else {
          // no picture of his signature: a hand of his own, the same on every card of his, never the same as the next man's
          n.appendChild(h('span', '', nm2)); n.style.fontSize = 'max(9px,' + ((l[5].z || 9) * hd.z).toFixed(2) + 'cqw)';
          sty(n, Object.assign({}, l[5], { f: hd.f })); if (hd.k) n.style.webkitTextStroke = hd.k + 'cqw currentColor';
        }
        if (l[5].rot == null) n.style.transform = 'rotate(' + hd.r + 'deg)';
      }
      else if (t === 'in') {
        var k = o.art || artFor(c); if (!k || o.photo) return;
        n = h('div', 'wxt-in'); place(n, l[1], l[2], l[3], l[4]);
        var im2 = h('img'); im2.alt = ''; im2.src = artSrc(k, true); im2.decoding = 'async'; n.appendChild(im2);
        // the second photo; with none, the first photo again, or (need2) no second picture at all
        var ru2 = !o.art && realPhoto(c, 480, true);
        var pend2 = null;
        if (ru2) { var nn = n, nd2 = (l[5] || {}).need2; pend2 = swapIn(im2, ru2.then(function (u) { if (u) return u; if (nd2) { nn.style.display = 'none'; return null; } return realPhoto(c, 480); })); }
        var s3 = l[5] || {}; if (s3.zi != null) n.style.zIndex = s3.zi; if (s3.s === 'circle') n.style.borderRadius = '50%'; if (s3.f) im2.style.filter = PFILT[s3.f] || s3.f; if (s3.pos) { im2.style.objectPosition = s3.pos; im2.dataset.pos = s3.pos; } if (s3.zm) im2.style.transform = 'scale(' + s3.zm + ')'; var s4 = Object.assign({}, s3); delete s4.f; delete s4.s; delete s4.need2; delete s4.pos; delete s4.zm; delete s4.feather; delete s4.cut; delete s4.edge; delete s4.stroke; delete s4.cf; delete s4.when; sty(n, s4);
        if (s3.feather) featherMask(n, s3.feather, s3.s === 'circle');
        if (s3.cut) cutOut(n, im2, Object.assign({ edge: s3.edge, stroke: s3.stroke, cf: s3.cf }, typeof s3.cut === 'object' ? s3.cut : {}), pend2);
      }
      else if (t === 'sv') {
        n = h('div', 'wxt-sv'); place(n, l[1], l[2], l[3], l[4]);
        var cl2 = colors(c), CV = { t1: cl2[0], t2: cl2[1], i1: ink(cl2[0]), i2: ink(cl2[1]), pk: PK, pk2: PK2 };
        var sv = String(l[5]).replace(/\{(pk2?\.[a-z0-9]+)\}/g, function (m, k) { return PKN[k] || ''; }).replace(/\{(t1|t2|i1|i2|pk|pk2)\}/g, function (m, k) { return CV[k]; })
          .replace(/\{(NM|FN|LN|TM|CT|FT|PS|PF|YR|LO|SX|LN1|LN0|AS|RC|ASR|nm|fn|ln|tm|ct|ft|ps|pf|yr|lo|sx|ln1|ln0|as|rc|asr|fL|Fl)\}/g, function (m, k) { return esc(fieldText(k, c, o, spec, l[6])); });
        n.innerHTML = sv; if (l[6]) sty(n, l[6]);
        if (n.querySelector('[data-fit]')) fitSvg(n);
      }
      if (n) host.appendChild(n);
    });
    // the card stock and the printing: grain, a halftone, a glossy coat, an old card's softness (spec.tex), a filter
    // over the whole face (spec.ink)
    var top = d.classList.contains('wxt-shape') ? host : d;
    if (spec.tex) [].concat(spec.tex).forEach(function (t) { var tx = h('i', 'wxt-tex ' + t); top.appendChild(tx); });
    if (spec.ink) host.style.filter = spec.ink;
    // a small card's own plate: his last name and his position (the design's words are too small to read there)
    var nm = nameParts(c), pos = posOf(c, o);
    if (c.kind && c.kind !== 'player') { nm = ['', SPN[c.kind] || 'Card']; pos = ''; }
    var sm = h('div', 'wxt-sm'); sm.appendChild(h('span', 'wxc-ln', String(nm[1]))); d.appendChild(sm);
    if (pos) d.appendChild(h('b', 'wxt-pos', pos));
    // the kit's corner tag, only where the design draws no mark of its own for that kind of card (a design with an
    // All-Star badge or a rookie trophy layer, or spec.mk false, prints it as the real card did)
    var wh = {}; (spec.L || []).forEach(function (l) { var s = l[l.length - 1]; if (s && typeof s === 'object' && !Array.isArray(s) && s.when) String(s.when).replace('!', '').split(/[ ,|]+/).forEach(function (w) { wh[w] = 1; }); });
    var mk = spec.mk === false || (c.rk && (wh.rc || wh.asr)) || (!c.rk && c.as && wh.as) || (!c.rk && !c.as && c.rb && wh.rb) ? null : mark(c); if (mk) top.appendChild(mk);
    top.appendChild(h('i', 'wxc-fx'));
    watch(d);
    return d;
  }
  function face(c, o) {
    c = c || {}; o = o || {};
    if (!o.style && Wd() && !(o.photo && o.photoWhole)) { var pk = Wd().design(c, hash(c.pid || c.name || '')); if (pk) return buildDesign(c, o, pk); }
    var st = STYLES.indexOf(o.style) >= 0 ? o.style : styleFor(c), cl = colors(c);
    var d = h('div', 'wxc wxc-' + st + (c.kind && c.kind !== 'player' ? ' wxc-sp' : ''));
    paintColors(d, cl);
    sizeOf(d, o);
    var nm = nameParts(c), pos = posOf(c, o), team = nickFor(c);
    if (c.kind && c.kind !== 'player') { nm = ['', SPN[c.kind] || 'Card']; pos = ''; }
    d.setAttribute('role', 'img');
    d.setAttribute('aria-label', (c.kind && c.kind !== 'player' ? SPN[c.kind] || 'Card' : (c.name || 'Card')) + (c.year ? ', ' + c.year : ''));
    if (o.photo && o.photoWhole) {   // the person's photo of the whole card
      d.classList.add('wxc-whole'); var im = h('img'); im.alt = ''; im.src = photoUrl(o.photo); d.appendChild(im);
      d.appendChild(h('i', 'wxc-fx')); return d;
    }
    var deco = h('i', 'wxc-deco'); d.appendChild(deco);
    d.appendChild(picture(c, o));
    var np = h('div', 'wxc-np');
    if (nm[0]) np.appendChild(h('span', 'wxc-fn', nm[0]));
    np.appendChild(h('span', 'wxc-ln', String(nm[1])));
    if (team && !c.kid) np.appendChild(h('span', 'wxc-tm', team));
    else if (c.kid) np.appendChild(h('span', 'wxc-tm', 'Sandlot'));
    d.appendChild(np);
    if (pos) d.appendChild(h('b', 'wxc-pos', pos));
    var mk = mark(c); if (mk) d.appendChild(mk);
    d.appendChild(h('i', 'wxc-fx'));
    watch(d);
    return d;
  }

  // ── The back ────────────────────────────────────────────────────────────────────────────────────────────────
  var HAND = { R: 'Right', L: 'Left', B: 'Both', S: 'Both' };
  var POSN = { P: 'Pitcher', C: 'Catcher', '1B': 'First base', '2B': 'Second base', '3B': 'Third base', SS: 'Shortstop', LF: 'Left field', CF: 'Center field', RF: 'Right field', OF: 'Outfield', DH: 'Designated hitter' };
  function f3(x) { return isFinite(x) ? x.toFixed(3).replace(/^0/, '') : '.000'; }
  function ipStr(ipo) { return Math.floor(ipo / 3) + (ipo % 3 ? '.' + (ipo % 3) : ''); }
  function clubOf(s) { return nickFor({ tc: s.t, sy: s.y, team: '' }) || s.t || ''; }
  var MAXROWS = 12;
  function rowsFor(L, role, upto) {
    var S = L.filter(function (s) { return !upto || s.y <= upto; });
    if (!S.length) S = L.slice(0, 1);
    var out = [], tot = role === 'p' ? { g: 0, gs: 0, ipo: 0, h: 0, er: 0, bb: 0, so: 0, w: 0, l: 0, sv: 0 } : { g: 0, ab: 0, h: 0, d: 0, tr: 0, hr: 0, rbi: 0, sb: 0, bb: 0 };
    S.forEach(function (s) { for (var k in tot) tot[k] += s[k] || 0; });
    var rows = S.slice();
    if (rows.length > MAXROWS) {   // the earliest seasons together on one line, so nothing is lost
      var early = rows.splice(0, rows.length - MAXROWS + 1), sum = { y0: early[0].y, y1: early[early.length - 1].y, t: '' };
      for (var k in tot) sum[k] = early.reduce(function (a, s) { return a + (s[k] || 0); }, 0);
      rows.unshift(sum);
    }
    rows.forEach(function (s) { out.push(s); });
    tot.total = true;
    return { rows: out, tot: tot, n: S.length };
  }
  function cells(s, role) {
    var yr = s.total ? 'Totals' : s.y0 ? String(s.y0).slice(2) + '–' + String(s.y1).slice(2) : String(s.y), tm = s.total || s.y0 ? '' : clubOf(s);
    var L = s.ld || {}, m = function (k, v) { return L[k] ? { v: v, ld: L[k] } : v; };   // a league leader's number in italics
    if (role === 'p') {
      var era = s.ipo ? (s.er * 27 / s.ipo).toFixed(2) : '0.00';
      return [yr, tm, m('W', s.w), m('L', s.l), m('ERA', era), m('G', s.g), m('GS', s.gs), m('IP', ipStr(s.ipo)), m('H', s.h), m('BB', s.bb), m('SO', s.so), m('SV', s.sv)];
    }
    return [yr, tm, m('G', s.g), m('AB', s.ab), m('H', s.h), m('2B', s.d), m('3B', s.tr), m('HR', s.hr), m('RBI', s.rbi), m('SB', s.sb), m('AVG', f3(s.h / Math.max(1, s.ab)))];
  }
  function td(v) {   // a cell; a leader's number in italics, with a diamond for a lead he shared
    var c = h('td', ''); if (v && typeof v === 'object') { var i = h('i', '', String(v.v)); if (v.ld === 2) i.title = 'Tied for the league lead'; c.appendChild(v.ld === 2 ? document.createTextNode('◆') : document.createTextNode('')); c.appendChild(i); } else c.textContent = String(v); return c;
  }

  // ── What a real back prints (games/waxpack/backs/<xxx>.json, scripts/build-waxpack-backs.py) ─────────────────
  // Read only when a back is shown, a small file at a time, kept for the visit (the browser caches the file).
  var BACKS = {}, BACKP = {};
  function bucket(pid) { return (String(pid || '').split('-')[0].replace(/[^a-z0-9]/g, '') + '__').slice(0, 3); }
  function backOf(pid) {   // the entry now if its file has come, else undefined (and the file is asked for)
    var k = bucket(pid); if (BACKS[k]) return BACKS[k][pid] || null;
    return undefined;
  }
  function backLoad(pid) {
    var k = bucket(pid); if (BACKS[k]) return Promise.resolve(BACKS[k][pid] || null);
    if (typeof fetch === 'undefined') return Promise.resolve(null);
    if (!BACKP[k]) { BACKP[k] = fetch(BASE + 'backs/' + k + '.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) { BACKS[k] = j; return j; }); BACKP[k].catch(function () { delete BACKP[k]; }); }
    return BACKP[k].then(function (j) { return j[pid] || null; }, function () { return null; });
  }
  var BKC = ['g', 'ab', 'r', 'h', 'd', 'tr', 'hr', 'rbi', 'sb', 'cs', 'bb', 'so', 'ibb', 'hbp', 'sh', 'sf', 'gidp'];
  var PKC = ['w', 'l', 'g', 'gs', 'cg', 'sho', 'sv', 'ipo', 'h', 'r', 'er', 'hr', 'bb', 'so', 'hbp', 'wp', 'bk', 'gf', 'bfp'];
  var LDK = { G: 'G', AB: 'AB', R: 'R', H: 'H', '2B': '2B', '3B': '3B', HR: 'HR', RBI: 'RBI', SB: 'SB', CS: 'CS', BB: 'BB', SO: 'SO', GIDP: 'GIDP', AVG: 'AVG', SLG: 'SLG', OBP: 'OBP',
    W: 'W', L: 'L', GS: 'GS', CG: 'CG', SHO: 'SHO', SV: 'SV', IP: 'IP', ER: 'ER', ERA: 'ERA', WHIP: 'WHIP', PCT: 'PCT' };
  // the stints as rows (a row per club each season, a traded player's year in two), each with the columns he led
  // his league in: ld {AB: 1, '3B': 2} (2: a tie)
  function stintRows(a, role) {
    var K = role === 'p' ? PKC : BKC, F = role === 'p' ? a.lp : a.lb;
    return (a[role === 'p' ? 'p' : 'b'] || []).map(function (r) {
      var o = { y: r[0], t: r[1], lg: r[2] }; K.forEach(function (k, i) { o[k] = r[3 + i] || 0; });
      var ld = {}; String((F || {})[r[0] + ' ' + r[2]] || '').split(' ').forEach(function (x) { if (x) ld[LDK[x.replace('*', '')] || x] = /\*$/.test(x) ? 2 : 1; });
      o.ld = ld; return o;
    });
  }
  // everything a back can print for a card, from his entry: see build-waxpack-backs.py for each field
  function backData(c, a) {
    if (!a) return null;
    var upto = c.sy || (c.year ? c.year - 1 : 0), role = c.role === 'p' ? 'p' : 'h';
    var rows = stintRows(a, role).filter(function (s) { return !upto || s.y <= upto; });
    var aq = null, keys = Object.keys(a.aq || {}).filter(function (k) { var y = +k.slice(0, 4); return (!upto || y <= upto) && (!c.tc || k.slice(5) === c.tc); }).sort();
    if (keys.length) aq = a.aq[keys[keys.length - 1]];
    var mk = c.mk || (Wd() ? Wd().makerOf(c) : '') || 'topps';
    return { rows: rows, role: role, upto: upto, given: a.g || '', suffix: a.x || '', ht: a.ht || 0, wt: a.wt || 0, bt: a.bt || '', born: a.bd || '', place: a.bp || '', debut: a.db || '',
      drafted: (a.dr || []).filter(function (d) { return !upto || d[0] <= upto; }), acquired: aq,
      gwrbi: a.gw && upto ? a.gw[String(upto)] || 0 : 0, highlights: (a.hl || {})[String(upto)] || [], number: (a.no || {})[mk + ':' + c.year] || 0, numbers: a.no || {} };
  }
  function htStr(i) { return i ? Math.floor(i / 12) + "'" + (i % 12) + '"' : ''; }
  function bornStr(d) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? +m[2] + '-' + +m[3] + '-' + m[1].slice(2) : d ? d.slice(0, 4) : ''; }
  function ordinal(n) { n = +n; return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  var MON = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // the draft and how he came to the club, as whole sentences, from the record only
  function careerLine(D) {
    var out = [], nk = function (tc, y) { return nickFor({ tc: tc, sy: y, team: '' }) || tc; };
    // the draft he signed from: his last one, where the record can say it was (MLB's list has only the June draft, so
    // before 1987, when there was a January draft too, only when the club that drafted him is the one he came up with)
    var dr = D.drafted[D.drafted.length - 1], first = D.rows[0];
    if (dr && dr[4] && (dr[0] >= 1987 || (first && first.t === dr[4]))) out.push('He was drafted by the ' + nk(dr[4], dr[0]) + ' in the ' + ordinal(dr[2]) + ' round, ' + MON[dr[1]] + ' ' + dr[0] + '.');
    var q = D.acquired;
    if (q && q[0] !== 'draft') {
      var dt = q[1] ? MON[+q[1].slice(5, 7)] + ' ' + (+q[1].slice(8, 10)) + ', ' + q[1].slice(0, 4) : '';
      var from = q[2] ? nk(q[2], +q[1].slice(0, 4) || D.upto) : '';
      out.push(q[0] === 'trade' ? 'He came in a trade' + (from ? ' with the ' + from : '') + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'free agent' ? 'He signed as a free agent' + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'waivers' ? 'He was claimed on waivers' + (from ? ' from the ' + from : '') + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'rule 5' ? 'He was taken in the Rule 5 draft' + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'purchase' ? 'His contract was bought' + (from ? ' from the ' + from : '') + (dt ? ' on ' + dt : '') + '.' :
        'He signed' + (dt ? ' on ' + dt : '') + '.');
    }
    return out.join(' ');
  }
  var HFR = { p: ['Année', 'Club', 'G', 'P', 'MPM', 'J', 'PC', 'ML', 'CS', 'BB', 'RB', 'S'], h: ['Année', 'Club', 'J', 'AB', 'CS', '2B', '3B', 'CC', 'PP', 'BV', 'MOY'] };
  var HEAD = { p: ['Year', 'Club', 'W', 'L', 'ERA', 'G', 'GS', 'IP', 'H', 'BB', 'SO', 'SV'], h: ['Year', 'Club', 'G', 'AB', 'H', '2B', '3B', 'HR', 'RBI', 'SB', 'AVG'] };
  // one line from the honors he had won by the card's season (a 1988 card can't know about 1995), in whole sentences
  function bio(c, pl, upto) {
    var e = E(); if (!pl || !e || !e.honors) return '';
    var H = e.honors(pl), out = [];
    function have(k) { return (H[k] || []).filter(function (y) { return !upto || y <= upto; }); }
    var A = have('A'), M = have('M'), C = have('C'), R = have('R'), G = have('G'), S = have('S'), W = have('W');
    if (M.length) out.push('He was named Most Valuable Player in ' + list(M) + '.');
    if (C.length) out.push('He won the Cy Young Award in ' + list(C) + '.');
    if (R.length) out.push('He was Rookie of the Year in ' + R[0] + '.');
    if (A.length) out.push(A.length === 1 ? 'He made the All-Star team in ' + A[0] + '.' : 'He has made ' + A.length + ' All-Star teams.');
    if (G.length) out.push(G.length === 1 ? 'He won a Gold Glove in ' + G[0] + '.' : 'He has won ' + G.length + ' Gold Gloves.');
    if (S.length && out.length < 3) out.push(S.length === 1 ? 'He won a Silver Slugger in ' + S[0] + '.' : 'He has won ' + S.length + ' Silver Sluggers.');
    if (W.length && out.length < 3) out.push('He won the World Series in ' + list(W) + '.');
    return out.slice(0, 3).join(' ');
  }
  function list(a) { return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function seasonLine(c, s, role) {
    if (!s) return '';
    if (role === 'p') {
      if (s.sv >= 20) return 'He saved ' + s.sv + ' games in ' + s.y + '.';
      if (s.w >= 15) return 'He won ' + s.w + ' games in ' + s.y + '.';
      return 'He struck out ' + s.so + ' batters in ' + ipStr(s.ipo) + ' innings in ' + s.y + '.';
    }
    if (s.hr >= 25) return 'He hit ' + s.hr + ' home runs in ' + s.y + '.';
    if (s.sb >= 30) return 'He stole ' + s.sb + ' bases in ' + s.y + '.';
    if (s.ab >= 300) return 'He batted ' + f3(s.h / s.ab) + ' in ' + s.y + '.';
    return 'He played in ' + s.g + ' games in ' + s.y + '.';
  }
  function back(c, o) {
    c = c || {}; o = o || {};
    var cl = colors(c), d = h('div', 'wxb');
    paintColors(d, cl);
    sizeOf(d, o);
    // the maker's back: its cardboard, its inks, its panel (designs.js)
    var pk = Wd() && !o.style ? Wd().design(c, hash(c.pid || c.name || '')) : null, bs = pk && pk.d.bk, FR = bs && bs.fr;
    if (bs) {
      d.classList.add('wxb-t'); d.dataset.mk = pk.mk;
      d.style.setProperty('--bst', bgOf(bs.st, c)); d.style.setProperty('--bink', col(bs.ink)); d.style.setProperty('--bhd', col(bs.hd)); d.style.setProperty('--bhi', col(bs.hi)); d.style.setProperty('--bbx', col(bs.bx));
    }
    var e = E(), pl = c.pid && e && e.byId ? e.byId(c.pid) : null, role = c.role === 'p' ? 'p' : 'h';
    var num = h('b', 'wxb-no', String(1 + hash((c.pid || c.name || '') + c.year) % 792));   // the real number, below, where the checklist has it
    var hd = h('div', 'wxb-hd'), nm = h('div', 'wxb-nm');
    nm.appendChild(h('span', 'wxb-name', String(c.kid ? 'Sandlot kid' : c.name || SPN[c.kind] || 'Card').toUpperCase()));
    var pos = posOf(c, o), team = nickFor(c);
    var sub = h('span', 'wxb-sub'); sub.appendChild(h('span', '', POSN[pos] || pos || ''));
    if (team) sub.appendChild(h('span', '', team));
    nm.appendChild(sub);
    hd.appendChild(num); hd.appendChild(nm); d.appendChild(hd);
    var facts = h('div', 'wxb-facts');
    function fact(k, v) { if (!v) return; var f = h('span', 'wxb-f'), b = h('b', '', v); b.style.whiteSpace = 'nowrap'; f.appendChild(h('i', '', k)); f.appendChild(b); facts.appendChild(f); }
    d.appendChild(facts);
    var upto = c.sy || (c.year ? c.year - 1 : 0);
    var L = pl && e.seasons ? e.seasons(pl, role) : [];
    var wrap = h('div', 'wxb-tw'), bio0 = h('p', 'wxb-bio');
    d.appendChild(wrap);
    function draw(D) {   // D: backData, or null to draw from mlb.json's season lines until (or unless) the back's file comes
      facts.textContent = '';
      if (pl) {
        var b = (D && D.bt) || pl.bt || '';
        if (D && (D.ht || D.wt)) fact(D.ht && D.wt ? 'Ht/Wt' : D.ht ? 'Ht' : 'Wt', [htStr(D.ht), D.wt ? String(D.wt) : ''].filter(Boolean).join(' '));
        fact('Bats', HAND[b.charAt(0)]); fact('Throws', HAND[b.charAt(1)]); fact('Born', D && D.born ? bornStr(D.born) : pl.born ? String(pl.born) : '');
      } else if (c.scout) fact('Scouting', 'Report');
      if (D && D.number && !o.number) num.textContent = String(D.number);
      var txt = pl ? bio(c, pl, upto || c.year) : '';
      if (!txt && D && D.highlights.length) txt = D.highlights[0] + '.';
      if (!txt && pl) txt = seasonLine(c, c.line || L.filter(function (s) { return s.y === upto; })[0], role);
      if (!txt) txt = c.kid ? 'He plays every day after school and never misses a pickup game.' : c.scout ? 'The record book has no line for him, so a scout sized him up.' : '';
      if (D) { var cl0 = careerLine(D); if (cl0 && txt.split('. ').length < 3) txt = (txt ? txt + ' ' : '') + cl0; }
      wrap.textContent = ''; wrap.className = 'wxb-tw';
      var src = D && D.rows.length ? D.rows : L;
      if (src.length) {
        var R = rowsFor(src, role, upto || 0), t = h('table', 'wxb-st ' + role), tr = h('tr');
        HEAD[role].forEach(function (x, i) { var th0 = h('th', '', x); if (FR && HFR[role][i]) { th0.appendChild(h('br')); th0.appendChild(h('small', '', HFR[role][i])); } tr.appendChild(th0); }); var th = h('thead'); th.appendChild(tr); t.appendChild(th);
        var tb = h('tbody');
        R.rows.concat(R.rows.length > 1 ? [R.tot] : []).forEach(function (s) {
          var r = h('tr', s.total ? 'tot' : s.y0 ? 'grp' : ''); cells(s, role).forEach(function (v) { r.appendChild(td(v)); }); tb.appendChild(r);
        });
        t.appendChild(tb); wrap.appendChild(t);
        d.style.setProperty('--rows', R.rows.length + (R.rows.length > 1 ? 2 : 1));
      } else wrap.className = 'wxb-tw none';
      bio0.textContent = txt;
      if (txt && !bio0.parentNode) wrap.after(bio0);
      if (!txt && bio0.parentNode) bio0.remove();
      if (bs && bs.pn && txt) bio0.classList.add('pn', bs.pn);
    }
    var have = pl ? backOf(pl.id) : null;
    draw(have ? backData(c, have) : null);
    if (pl && have === undefined) backLoad(pl.id).then(function (a) { if (a) { draw(backData(c, a)); if (d.isConnected) fitOne(d); } });
    var M = pk ? Wd().MAKERS[pk.mk] : null;
    var ft = h('div', 'wxb-ft'); ft.appendChild(h('span', '', c.year ? String(c.year) : '')); ft.appendChild(h('span', '', M ? M.name + (FR ? ', imprimé au Canada' : '') : 'Printed for Wax Pack'));
    d.appendChild(ft);
    d.appendChild(h('i', 'wxc-fx'));
    watch(d);
    return d;
  }

  // ── Names that run long are set condensed, as card makers did, never cut ───────────────────────────────────
  var RO = null;
  function fitOne(card) {
    card.querySelectorAll('.wxc-ln,.wxc-fn,.wxc-tm,.wxb-name,.wxt-tx > span,.wxt-mk > span,.wxt-sg > span,.wxt-lg.txt > span').forEach(function (n) {
      n.style.transform = ''; n.style.letterSpacing = '';
      if (n.parentNode.dataset && n.parentNode.dataset.jw) {   // spread a short word across its box
        n.style.marginRight = '';
        var bw = n.parentNode.clientWidth, nw = n.scrollWidth, nc = Array.from(n.textContent).length;
        if (bw && nw && nc > 1 && nw < bw - .5) { var gap = (bw - nw) / (nc - 1); n.style.letterSpacing = gap.toFixed(2) + 'px'; n.style.marginRight = (-gap).toFixed(2) + 'px'; return; }
      }
      var box = n.parentNode.clientWidth, w = n.scrollWidth;
      if (!box || !w) return;
      var room = box - (parseFloat(getComputedStyle(n).marginLeft) || 0) - (parseFloat(getComputedStyle(n).marginRight) || 0);
      if (w > room + .5) n.style.transform = 'scaleX(' + Math.max(.4, room / w).toFixed(3) + ')';
    });
  }
  function watch(card) {
    if (typeof ResizeObserver === 'undefined') return;
    if (!RO) RO = new ResizeObserver(function (es) { es.forEach(function (en) { if (en.contentRect.width) fitOne(en.target); }); });
    RO.observe(card);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (card.isConnected) fitOne(card); });
  }
  function fit(rootEl) { (rootEl || document).querySelectorAll('.wxc,.wxb').forEach(fitOne); }

  function fin(f, side) { return function (c, o) { var d = f(c, o); if (root.WaxFinish) root.WaxFinish.apply(d, null, c || {}, side, o); return d; }; }   // finish.js: foil, gloss, holograms, the board
  root.WaxCard = { face: fin(face, 'front'), back: fin(back, 'back'), backData: function (c) { var pl = c && c.pid && E() && E().byId ? E().byId(c.pid) : null; return pl ? backLoad(pl.id).then(function (a) { return backData(c, a); }) : Promise.resolve(null); }, makerOf: function (c) { return Wd() ? Wd().makerOf(c) : ''; }, fullTeam: fullTeam, cut: cutGet, cutLog: CUT.log, artFor: artFor, styleFor: styleFor, colors: colors, fit: fit, STYLES: STYLES, TEAM: TEAM, artSrc: artSrc };
})(this);
