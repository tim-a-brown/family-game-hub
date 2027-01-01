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
  // The eras before 1980 that no maker's design covers (and every year before 1980 in a build without them) have
  // looks of their own, original designs in the manner of what those years printed (Tim's reference folder of the real
  // cards, Dropbox "Baseball Cards Reference", 2026-12-07):
  // cabinet: a studio photograph mounted on dark card with a gilt edge, the name as a photographer's imprint (to 1886)
  // plug:    a sepia photo in a black border with a gilt rule, the name in small capitals (1887 to 1908)
  // strip:   a soft gray-brown photo on rough cardboard, the name lettered by hand in white over it (1923 to 1932)
  // exhibit: a glossy black-and-white photo in a white border, signed across it in white ink (1942 to 1947)
  var STYLES = ['vintage', 'corner', 'stripe', 'frame', 'script', 'gloss', 'cabinet', 'plug', 'strip', 'exhibit'];
  var ERAS = [[1886, 'cabinet'], [1908, 'plug'], [1922, 'vintage'], [1932, 'strip'], [1941, 'vintage'], [1947, 'exhibit']];
  var BY_YEAR = { 1980: 'corner', 1981: 'frame', 1982: 'stripe', 1983: 'script', 1984: 'corner', 1985: 'stripe', 1986: 'frame',
    1987: 'script', 1988: 'corner', 1989: 'stripe', 1990: 'frame', 1991: 'gloss', 1992: 'script', 1993: 'gloss', 1994: 'corner',
    1995: 'gloss', 1996: 'frame', 1997: 'gloss', 1998: 'stripe', 1999: 'gloss' };
  function styleFor(c) {
    var y = (c && c.year) || 0;
    if (!y) return 'corner';
    if (y < 1980) { for (var i = 0; i < ERAS.length; i++) if (y <= ERAS[i][0]) return ERAS[i][1]; return 'vintage'; }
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
  // a photo whose face is known (WaxPhotos.face) is framed on the face: slid so the face's middle sits at (fx, fy) of its
  // frame and, where the face is smaller than fh of the frame's height, brought closer about the face (a far-off figure
  // in an action photo). The frame says what it wants in data-face 'fx,fy,fh' (an inset, a round head); a card's main
  // picture shows the man from the waist up. Measured once the frame has its size.
  function faceFrame(img, url, nw, nh) {
    var P = root.WaxPhotos; if (!P || !P.face || !P.face(url) || !nw || !nh) return;
    var box = img.parentNode; if (!box) return;
    // a studio headshot in a frame the design set for one (data-hd) keeps the design's framing
    if (img.dataset.hd && P.kind && P.kind(url) === 'head') return;
    function go() {
      var fw = box.clientWidth, fh0 = box.clientHeight; if (!fw || !fh0) return false;
      var q = (img.dataset.face || '0.5,0.3,0.15').split(',').map(Number), fa = fw / fh0, f = P.face(url);
      var pos = P.pos(url, nw, nh, fa, q[0], q[1]); if (!pos) return true;
      img.style.objectPosition = pos;
      var z = Math.min(P.zoom(url, nw, nh, fa, q[2]), img.dataset.face ? 3 : 2.2);
      if (z > 1.02) {
        // where the face lies in the frame once slid, for the point to come closer about
        var s = Math.max(fw / nw, fh0 / nh), rw = nw * s, rh = nh * s, pp = pos.split(' ').map(parseFloat);
        var ox = (fw - rw) * pp[0] / 100 + f.x * rw, oy = (fh0 - rh) * pp[1] / 100 + f.y * rh;
        img.style.transformOrigin = (ox / fw * 100).toFixed(1) + '% ' + (oy / fh0 * 100).toFixed(1) + '%';
        img.style.transform = 'scale(' + z.toFixed(3) + ')';
      } else if (img.dataset.face) img.style.transform = '';   // a head's frame: the design's closeness was a guess
      return true;
    }
    if (go()) return;
    if (root.ResizeObserver) { var ro = new root.ResizeObserver(function () { if (go()) ro.disconnect(); }); ro.observe(box); }
  }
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
        // a tight studio headshot in a frame made for a head (Goudey's 1938 circle): the design's own closeness is for a
        // photo of more of the man, so the headshot sits whole (data-hd: its own object-position and scale)
        if (head && img.dataset.hd) { var hd = img.dataset.hd.split('|'); img.style.objectPosition = hd[0]; img.style.transform = +hd[1] > 1 ? 'scale(' + hd[1] + ')' : ''; }
        faceFrame(img, url, t.naturalWidth, t.naturalHeight);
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
        var els = [t].concat([].slice.call(t.querySelectorAll('tspan')));
        t.removeAttribute('textLength'); els.forEach(function (e) { if (e.__fs0 == null) { e.__fs0 = e.style.fontSize; e.__ls0 = e.style.letterSpacing; } e.style.letterSpacing = e.__ls0; e.style.fontSize = e.__fs0; });
        // data-fit="path": the length of the path the words run along
        var fa = t.getAttribute('data-fit'), pa = fa === 'path' ? n.querySelector((t.getAttribute('href') || t.getAttribute('xlink:href') || '#-').replace(/^#(.*)$/, '[id="$1"]')) : null;
        var max = pa ? (pa.getTotalLength ? pa.getTotalLength() * .97 : 0) : +fa, w = 0;
        function len() { try { return t.getComputedTextLength(); } catch (e) { return 0; } }
        w = len(); if (!(w > max)) return;
        // as the printers set a long name: the letters closed up first, then a size smaller, and only then condensed
        var S = 0, L = els.map(function (e) { var ls = parseFloat(getComputedStyle(e).letterSpacing) || 0, own = 0;
          [].forEach.call(e.childNodes, function (c) { if (c.nodeType === 3) own += Array.from(c.textContent).length; }); S += ls * own; return ls; });
        if (S > 0) { var kk = Math.max(0, 1 - (w - max) / S); els.forEach(function (e, i) { if (L[i] > 0) e.style.letterSpacing = (L[i] * kk).toFixed(3) + 'px'; }); w = len(); }
        if (w > max && max / w < .8) {
          var f = Math.max(.76, max / w / .8), F = els.map(function (e) { return parseFloat(getComputedStyle(e).fontSize) || 0; });
          els.forEach(function (e, i) { if (F[i]) e.style.fontSize = (F[i] * f).toFixed(3) + 'px'; }); w = len();
        }
        if (w > max) { t.setAttribute('textLength', max); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      });
      return true;
    }
    n.__fit = go; FITS.add(n); fontsWatch();
    var k = 0; (function tick() { if (!go() && ++k < 40) return setTimeout(tick, 50); if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); })();
  }
  // a face that loads after a card was fitted (fonts load when first used, after document.fonts.ready may have settled)
  // fits every card again in its own letters
  var FITS = new Set(), FW = false;
  function fontsWatch() {
    if (FW || !document.fonts || !document.fonts.addEventListener) return; FW = true;
    var t = 0;
    document.fonts.addEventListener('loadingdone', function () {
      clearTimeout(t); t = setTimeout(function () {
        FITS.forEach(function (n) { if (n.isConnected) n.__fit(); else FITS.delete(n); });
        document.querySelectorAll('.wxc,.wxb').forEach(fitOne);
      }, 30);
    });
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
    var neg = w.charAt(0) === '!', k = neg ? w.slice(1) : w, v = k === 'as' ? !!c.as : k === 'rc' ? isRookie(c) : k === 'rb' ? !!c.rb : k === 'asr' ? !!asrOf(c)
      : k === 'al' || k === 'nl' || k === 'fl' ? lgOfTeam(c) === k.toUpperCase() : true;
    return neg ? !v : v;
  }
  // the league a team played in from 1900 (Lahman's codes), for the sets that print it: the T205's OF THE BOSTON
  // NATIONALS, the T207's PITTSBURG-NAT., Cracker Jack's DETROIT - AMERICANS (fields lgw, lga; when: 'al' | 'nl' | 'fl')
  var LG_AL = ' BOS CHA CLE DET NYA PHA SLA WS1 WAS BLA MLA BAL CHW NYY KCA MIN LAA CAL ', LG_FL = ' BLF BRF BUF CHF IND KCF NEW PTF SLF ';
  function lgOfTeam(c) { var t = ' ' + (c.tc || '') + ' '; return !c.tc ? '' : LG_AL.indexOf(t) >= 0 ? 'AL' : LG_FL.indexOf(t) >= 0 ? 'FL' : 'NL'; }
  var LGW = { AL: ['Americans', 'Amer.'], NL: ['Nationals', 'Nat.'], FL: ['Federals', 'Fed.'] };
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
      // headPick (Heads-Up's photographed head): a photo whose face is small or not known gives way to another of his
      // photos with a larger known face, so the head on the drawn body is a head and not a far-off figure
      if (ru && o.headPick) ru = ru.then(function (u) {
        var P = root.WaxPhotos, f = u && P.face && P.face(u); if (!u || (f && f.h >= .2)) return u;
        return realPhoto(c, 480, 'head').then(function (u2) { var f2 = u2 && P.face(u2); return u2 && f2 && f2.h >= .2 && (!f || f2.h > f.h) ? u2 : u; });
      });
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
      : k === 'lo' ? N.l : k === 'sx' ? N.x : k === 'ln1' ? nm[1].slice(1) : k === 'ln0' ? nm[1].charAt(0) : k === 'fn1' ? nm[0].slice(1) : k === 'fn0' ? nm[0].charAt(0)
      : k === 'tm1' ? (c.kid ? 'Sandlot' : nickFor(c) || '').slice(1) : k === 'tm0' ? (c.kid ? 'Sandlot' : nickFor(c) || '').charAt(0)
      : k === 'lgw' || k === 'lga' ? ((LGW[lgOfTeam(c)] || ['', ''])[k === 'lgw' ? 0 : 1])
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
  // ── The figure printed in an empty second-picture slot ─────────────────────────────────────────────────────
  // A two-picture design whose player has no action photo prints a solid figure there instead, in his position (a
  // pitcher pitching, a catcher in his crouch, an infielder fielding or throwing, an outfielder reaching or running, a
  // hitter batting from his own side), traced from photographs of ballplayers (WaxDesigns.kit.SIL and fig()). Its ink
  // is the team's color where that reads on the slot's ground, else the second color, else the era's black or cream;
  // a frame that held a photo (no cut) gets a ground of paper tinted by that ink. The inset's sil option sets it per
  // design: {k: pose, c: ink, g: the ground's color for the choice of ink, bg: a ground of its own, pad: [t, r, b, l]
  // fractions of the box, gd: 0 no shadow under his feet, sw/sc: an outline, o: its opacity, flip: face the other
  // way, of2: 0 hide the design's frame for the slot}; sil: false leaves the slot empty as before.
  function silPose(c, q) {
    if (q.k) return q.k;
    var p = posOf(c), h = hash('sil|' + (c.pid || c.name || ''));
    if (c.role === 'p' || p === 'P') return 'pitch';
    if (p === 'C') return 'catch';
    if (p === '1B') return 'first';
    if (/^(SS|2B|3B)$/.test(p)) return h & 1 ? 'throw' : 'field';
    if (/^(OF|LF|CF|RF)$/.test(p)) return ['reach', 'run', 'swing'][h % 3];
    return h & 1 ? 'swing' : 'bat';
  }
  function lumOf(col) { var c = rgb(col).map(function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function contrastOf(a, b) { var x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  // the first plain color in a CSS background, the team's colors read as themselves
  function groundOf(v, cl) {
    var m = /#([0-9a-f]{6}|[0-9a-f]{3})\b|var\(--(t1|t2)\)|\b(t1|t2)\b/i.exec(String(v || '')); if (!m) return '';
    if (m[2] || m[3]) return (m[2] || m[3]) === 't1' ? cl[0] : cl[1];
    var x = m[1]; if (x.length === 3) x = x.replace(/(.)/g, '$1$1'); return '#' + x;
  }
  function silIn(n, im, c, l, spec) {
    var K = root.WaxDesigns && root.WaxDesigns.kit, s3 = l[5] || {}, q = s3.sil;
    if (!K || !K.fig || q === false) return false;
    q = q || {};
    var cl = colors(c), cut = s3.cut, cbg = cut && typeof cut === 'object' ? cut.bg : s3.bg, own = !cut && !q.bg;
    var tok = function (v) { return v === 't1' ? cl[0] : v === 't2' ? cl[1] : v; };
    // the ground the figure lies on: the design says, or the slot's own, or the card's
    var g = q.g || groundOf(q.bg ? bgOf(q.bg, c) : cbg && cbg !== 'transparent' ? bgOf(cbg, c) : '', cl) || (own ? '#f3eee0' : groundOf(bgOf(spec.bg, c), cl)) || '#f3eee0';
    var ink2 = q.c ? tok(q.c) : [cl[0], cl[1], '#1d1b19', '#f4efe2'].filter(function (x) { return contrastOf(x, g) >= (q.min || 2.6); })[0] || (lumOf(g) > .3 ? '#1d1b19' : '#f4efe2');
    if (im.parentNode) im.parentNode.removeChild(im);
    n.classList.add('wxt-sil'); n.classList.remove('wait', 'cut', 'nocut');
    if (q.bg) n.style.background = bgOf(q.bg, c);
    else if (own) n.style.background = 'radial-gradient(ellipse 80% 70% at 50% 45%, color-mix(in srgb, ' + ink2 + ' 8%, #f6f1e4), color-mix(in srgb, ' + ink2 + ' 20%, #ebe3cf))';
    var w = l[3] * 10, hh = l[4] * 10, round = s3.s === 'circle';
    var pd = q.pad || (round ? [.17, .17, .15, .17] : own ? [.1, .08, .07, .08] : [.08, .06, .05, .06]);
    var x = w * pd[3], y = hh * pd[0], bw = w * (1 - pd[1] - pd[3]), bh = hh * (1 - pd[0] - pd[2]);
    var k = silPose(c, q), b = bt(c), lefty = /^(pitch|throw)$/.test(k) ? b.charAt(1) === 'L' : /^(bat|swing)$/.test(k) ? b.charAt(0) === 'L' : false;
    var fl = !!lefty !== !!q.flip;
    var f = K.SIL[k] || K.SIL.bat, sc = Math.min(bw / f[0], bh / f[1]), fw = f[0] * sc, foot = y + bh;
    var gd = q.gd === 0 ? '' : '<ellipse cx="' + (x + bw / 2).toFixed(1) + '" cy="' + (foot - bh * .006).toFixed(1) + '" rx="' + (fw * .46).toFixed(1) + '" ry="' + Math.max(bh * .022, 3).toFixed(1) + '" fill="' + ink2 + '" opacity=".28"/>';
    var svg = '<svg viewBox="0 0 ' + w.toFixed(1) + ' ' + hh.toFixed(1) + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + gd +
      K.fig(k, x, y, bw, bh, { c: ink2, flip: fl, sw: q.sw, sc: q.sc ? tok(q.sc) : undefined }) + '</svg>';
    var box = h('i', 'wxt-silf'); box.innerHTML = svg; if (q.o != null) box.style.opacity = q.o; n.appendChild(box);
    if (q.of2 === 0) { var hs = n.parentNode; if (hs) hs.querySelectorAll('[data-of2]').forEach(function (d) { d.style.display = 'none'; }); }
    return true;
  }
  // ── Heads-Up: the drawn body and the side cartoons ────────────────────────────────────────────────────────────
  // l[5]: {art: {pose: [w, h, collar x, collar y, collar width] in pixels of art/goudey38/<pose>.webp, side: {k: [w, h]}},
  // nx, ny: where the collar goes (card units, from the layer's box), foot: the lowest his feet may reach, half: how far
  // either side of the collar he may spread, ink: the captions' ink}. The box (l[1..4]) is the whole card.
  var HU_POSE = { pitch: 'pitch', 'catch': 'catch', first: 'swing', field: 'field', 'throw': 'field', reach: 'reach', run: 'reach', bat: 'bat', swing: 'swing' };
  function huLines(c) {
    var s = c.line, ln = nameOf(c).l, y = s && s.y; if (!s || !ln || !y) return [];
    var out = [];
    if (s.ipo != null) {
      if (s.w) out.push(ln + ' won ' + s.w + ' game' + (s.w === 1 ? '' : 's') + ' in ' + y + '.');
      if (s.so >= 50) out.push(ln + ' struck out ' + s.so + ' batters.');
      else if (s.ipo >= 150) out.push(ln + ' had a ' + (s.er * 27 / s.ipo).toFixed(2) + ' ERA.');
    } else {
      if (s.ab >= 100) out.push(ln + ' hit ' + (s.h / s.ab).toFixed(3).replace(/^0/, '') + ' in ' + y + '.');
      if (s.hr >= 10) out.push(ln + ' hit ' + s.hr + ' home runs.');
      else if (s.rbi >= 50) out.push(ln + ' drove in ' + s.rbi + ' runs.');
      else if (s.sb >= 15) out.push(ln + ' stole ' + s.sb + ' bases.');
      else if (s.h >= 100) out.push(ln + ' had ' + s.h + ' hits.');
    }
    return out;
  }
  function huWrap(t, n) { var w = t.split(' '), L = [''], i; for (i = 0; i < w.length; i++) { var x = L[L.length - 1]; if (x && (x + ' ' + w[i]).length > n) L.push(w[i]); else L[L.length - 1] = x ? x + ' ' + w[i] : w[i]; } return L; }
  // the hand-fitted head for a player (WaxHeads38: {D, k, B: {pose: {o: the collar's opening, c: the collar's front}}, p:
  // {pid: {z: [w, h], a: the neck's foot as fractions of the picture, s, x, y, r}}}), or null: the photo is cut out live
  function huHead(c, o) {
    var H = root.WaxHeads38, e = H && c && c.pid && !(o && o.photo) && H.p[c.pid];
    return e && (!c.kind || c.kind === 'player') ? { e: e, B: H.B, D: H.D, k: H.k } : null;
  }
  function headsUp(c, l, spec, o) {
    var q = l[5] || {}, A = q.art; if (!A || (c.kind && c.kind !== 'player')) return null;
    var W = l[3], H = l[4], k = HU_POSE[silPose(c, {})] || 'bat', m = A[k] || A.bat, src = BASE + 'art/goudey38/';
    var b = bt(c), fl = /^(pitch|field)$/.test(k) ? b.charAt(1) === 'L' : /^(bat|swing)$/.test(k) ? b.charAt(0) === 'L' : false;
    // a design laid out on 100 across and drawn wider (designs.js wide(): Goudey's own shape) keeps its places in the 100
    var kx = W / 100, nx = q.nx * kx, ny = q.ny, foot = q.foot, half = (q.half || 46) * kx;
    var cx = fl ? m[0] - m[2] : m[2], s = Math.min((foot - ny) / (m[1] - m[3]), half / cx, half / (m[0] - cx), q.cw ? q.cw / m[4] : 9);
    var bw = m[0] * s, bh = m[1] * s, bx = nx - cx * s, by = ny - m[3] * s;
    var svg = '<svg viewBox="0 0 ' + W * 10 + ' ' + H * 10 + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    svg += '<ellipse cx="' + (nx * 10).toFixed(1) + '" cy="' + ((by + bh) * 10 - 4).toFixed(1) + '" rx="' + (bw * 3.6).toFixed(1) + '" ry="' + Math.max(bh * .18, 8).toFixed(1) + '" fill="#5a3a18" opacity=".18"/>';
    var flt = fl ? ' transform="translate(' + ((2 * bx + bw) * 10).toFixed(1) + ' 0) scale(-1 1)"' : '';
    svg += '<image href="' + src + k + '.webp" x="' + (bx * 10).toFixed(1) + '" y="' + (by * 10).toFixed(1) + '" width="' + (bw * 10).toFixed(1) + '" height="' + (bh * 10).toFixed(1) + '"' + flt + '/>';
    // his own head, cut out and fitted to this body by hand (art/goudey38/heads.js): the neck set down into the collar's
    // opening, and the collar's front drawn again over it
    var HE = huHead(c, o), HB = HE && HE.B[k];
    if (HB) {
      var e = HE.e, o4 = HB.o, ow = (o4[2] - o4[0]) * s, oh = (o4[3] - o4[1]) * s, oc = (o4[0] + o4[2]) / 2;
      var tx = (fl ? bx + bw - oc * s : bx + oc * s) + (e.x || 0) * ow, ty = by + o4[3] * s - .25 * oh + (e.y || 0) * ow;
      var hs = HE.k * (HB.s || 1) * ow / HE.D * (e.s || 1), hw = e.z[0] * hs, hh = e.z[1] * hs;
      svg += '<image href="' + src + 'heads/' + c.pid + '.webp" x="' + ((tx - e.a[0] * hw) * 10).toFixed(1) + '" y="' + ((ty - e.a[1] * hh) * 10).toFixed(1) + '" width="' + (hw * 10).toFixed(1) + '" height="' + (hh * 10).toFixed(1) + '"' +
        (e.r ? ' transform="rotate(' + e.r + ' ' + (tx * 10).toFixed(1) + ' ' + (ty * 10).toFixed(1) + ')"' : '') + '/>';
      var cb = HB.c;
      svg += '<image href="' + src + 'collar-' + k + '.webp" x="' + ((bx + cb[0] * s) * 10).toFixed(1) + '" y="' + ((by + cb[1] * s) * 10).toFixed(1) + '" width="' + (cb[2] * s * 10).toFixed(1) + '" height="' + (cb[3] * s * 10).toFixed(1) + '"' + flt + '/>';
    }
    // the side cartoons: two of the four, by his id, each over its caption
    var vb = '<svg viewBox="0 0 ' + W * 10 + ' ' + H * 10 + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">', sd = vb;
    var S = A.side || {}, keys = Object.keys(S), hh = hash('hu|' + (c.pid || c.name || '')), lines = huLines(c), ink = q.ink || '#2a2015';
    (q.spots || []).forEach(function (sp, i) {
      var sk = keys[(hh + i * 3) % keys.length], d = S[sk]; if (!d) return;
      sp = [sp[0] * kx, sp[1], sp[2] * kx, sp[3]];
      var sc = Math.min(sp[2] / d[0], sp[3] / d[1]), dw = d[0] * sc, dh = d[1] * sc;
      sd += '<image href="' + src + sk + '.webp" x="' + ((sp[0] + (sp[2] - dw) / 2) * 10).toFixed(1) + '" y="' + ((sp[1] + sp[3] - dh) * 10).toFixed(1) + '" width="' + (dw * 10).toFixed(1) + '" height="' + (dh * 10).toFixed(1) + '"/>';
      var t = lines[i]; if (!t) return;
      var L = huWrap(t, q.wrap || 15), fz = q.fz || 32;
      L.forEach(function (ln, j) {
        sd += '<text x="' + ((sp[0] + sp[2] / 2) * 10).toFixed(1) + '" y="' + ((sp[1] + sp[3]) * 10 + fz * (1.1 + j * 1.05)).toFixed(1) + '" text-anchor="middle" data-fit="' + ((sp[2] + 4) * 10).toFixed(0) + '" style="font-family:\'Wax F Jost\',sans-serif;font-weight:600;font-style:italic;font-size:' + fz + 'px" fill="' + ink + '">' + esc(ln) + '</text>';
      });
    });
    var n = h('div', 'wxt-hu'); n.innerHTML = svg + '</svg>' + '<div class="hu-side">' + sd + '</svg></div>';
    if (q.zi != null) n.style.zIndex = q.zi;
    if (n.querySelector('[data-fit]')) fitSvg(n);
    return n;
  }
  function designPic(c, o, p, el) {
    var box = picture(c, p.head ? Object.assign({}, o, { headPick: 1 }) : o); box.classList.add('wxt-ph');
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
    // face: where his face goes in the window and how large ('fx,fy,fh', as an inset's); hd: a studio headshot's own framing
    if (im && p.face) im.dataset.face = p.face;
    if (p.zi != null) box.style.zIndex = p.zi;
    // mk: a mask over the whole window (Heads-Up keeps the head and neck of the cut-out and lets the shoulders go)
    if (p.mk) box.style.webkitMaskImage = box.style.maskImage = p.mk;
    if (im && p.hd) im.dataset.hd = p.hd;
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
      im.onload = function () {
        d.innerHTML = ''; d.classList.remove('txt');
        // tint: the mark in one flat ink (2019 Topps prints it in white), lf a filter on the mark (its shadow)
        if (s.tint) { var ti = h('i', 'wxt-lgt'); ti.style.webkitMaskImage = ti.style.maskImage = 'url("' + u + '")'; ti.style.background = col(s.tint); d.appendChild(ti); }
        else d.appendChild(im);
        if (s.lf) d.style.filter = s.lf;
      };
      im.src = u;
    });
    return d;
  }
  // ── Cards that name several players (games/waxpack/shared.js, scripts/build-waxpack-shared.py) ──────────────
  function sharedOf(c, mk) {
    var W = root.WaxShared; if (!W || !c || !c.no || !c.pid || (c.kind && c.kind !== 'player')) return null;
    var s = W[mk + ':' + c.year], e = s && s[String(c.no)];
    return e && e.p.indexOf(c.pid) >= 0 ? e : null;
  }
  // the title the card prints, from the checklist's note ("Rookie Stars, Rookie Card" -> Rookie Stars; Topps printed
  // the year with it through the 1960s: "1968 Rookie Stars")
  function sharedTitle(e, mk, y) {
    var t = String(e.t || '').replace(/\(RC\)|\|\s*RC\b|\bRC\b|Rookie Card|\bCard\b|\bBaseball\b/gi, ' ').split(',')[0].replace(/\s+/g, ' ').replace(/^[|\s]+|[|\s]+$/g, '').trim();
    if (!t && /rookie/i.test(e.t || '')) t = 'Rookie Stars';
    if (/^father.*son/i.test(t)) t = 'Father & Son';
    if (/^(\w+ )?Rookie Stars$/.test(t) && mk === 'topps' && y >= 1963 && y <= 1970) t = y + ' Rookie Stars';
    return t;
  }
  // sets whose cards of several players are printed sideways (seen on a real card: 1968 Topps #177, Koosman and Ryan)
  var SHR_HZ = { 'topps:1968': 1 };
  function sharedLayers(c, mk, e, o, host, hz) {
    var n = e.p.length, cols = n <= 3 || hz ? Math.min(n, hz ? 4 : 3) : 2, rows = Math.ceil(n / cols), title = sharedTitle(e, mk, c.year), E0 = E();
    var CW = hz ? 140 : 100, CH = hz ? 100 : 140, ring = hz && title, top = title ? (ring ? 22 : 20) : 6, gap = 2, x0 = 6, W0 = CW - 12, H0 = CH - 10 - top;
    var pw = (W0 - gap * (cols - 1)) / cols, ph = (H0 - gap * (rows - 1)) / rows - 7.5;
    var pan = h('div', 'wxt-shp'); place(pan, 4, 4, CW - 8, CH - 8); pan.style.position = 'absolute'; pan.style.background = '#f7f2e6'; pan.style.borderRadius = '1.6cqw'; pan.style.boxShadow = '0 0 0 .4cqw rgba(0,0,0,.25)'; host.appendChild(pan);
    var L = [];
    // sideways: the team's name in a circle at the left of the title, the title in red letters across the top
    if (ring) L.push(['box', 6, 5, 18, 18, { bg: 't1', rd: '50%', sh: '0 0 0 .4cqw #1b1b1b' }], ['sv', 6, 5, 18, 18, '<svg viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg"><text x="9" y="11.2" font-size="5" text-anchor="middle" data-fit="15" style="font-family:\'Wax Heavy\',sans-serif;text-transform:uppercase" fill="{i1}">' + esc(c.team || '') + '</text></svg>', {}],
      ['sv', 27, 5, CW - 33, 15, '<svg viewBox="0 0 ' + (CW - 33) + ' 15" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><text x="' + ((CW - 33) / 2) + '" y="12" font-size="13" text-anchor="middle" data-fit="' + (CW - 36) + '" style="font-family:\'Wax Heavy\',sans-serif;text-transform:uppercase;letter-spacing:.4" fill="#c8352b" stroke="#3a0d08" stroke-width=".5" paint-order="stroke">' + esc(title) + '</text></svg>', {}]);
    else if (title) L.push(['box', 6, 6, CW - 12, 12, { bg: 't1', rd: 1 }], ['sv', 6, 6, CW - 12, 12, '<svg viewBox="0 0 ' + (CW - 12) + ' 12" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><text x="' + ((CW - 12) / 2) + '" y="8.6" font-size="7" text-anchor="middle" data-fit="' + (CW - 18) + '" style="font-family:\'Wax Heavy\',sans-serif;text-transform:uppercase;letter-spacing:.3" fill="{i1}">' + esc(title) + '</text></svg>', {}]);
    e.p.forEach(function (pid, i) {
      var cx = x0 + (i % cols) * (pw + gap), cy = top + Math.floor(i / cols) * (ph + 7.5 + gap), pl = pid && E0 && E0.byId ? E0.byId(pid) : null;
      var role = pl && E0.roleOf ? E0.roleOf(pl, c.year) : 'h', c2 = { kind: 'player', pid: pid || undefined, name: e.n[i], year: c.year, sy: c.sy, role: role, tc: c.tc, team: c.team };
      designPic(c2, o, { r: [cx, cy, pw, ph], pos: '50% 22%', b: '0 0 0 .35cqw #1b1b1b' }, host);
      var nm = String(e.n[i] || '').replace(/,?\s+(Jr|Sr)\.?$/i, ' $1.'), ps = pl ? (role === 'p' ? 'P' : ((E0.positionsNear && E0.positionsNear(pl, c.year - 1)) || [])[0] || '') : '';
      L.push(['box', cx, cy + ph, pw, 7, { bg: '#1b1b1b' }], ['sv', cx, cy + ph, pw, 7, '<svg viewBox="0 0 ' + pw.toFixed(2) + ' 7" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><text x="' + (pw / 2).toFixed(2) + '" y="4.9" font-size="' + Math.min(4.2, pw / 8).toFixed(2) + '" text-anchor="middle" data-fit="' + (pw - 2).toFixed(2) + '" style="font-family:\'Wax Heavy\',sans-serif;text-transform:uppercase" fill="#fff">' + esc(nm + (ps ? ' \u2022 ' + ps : '')) + '</text></svg>', {}]);
    });
    return L;
  }
  function buildDesign(c, o, pk) {
    var spec = pk.d, cl = colors(c);
    // a card naming several players (shared.js) is laid out on its own; a set that printed them sideways (SHR_HZ) turns it
    var SHR = !o.photo ? sharedOf(c, pk.mk) : null; if (SHR && SHR_HZ[pk.mk + ':' + c.year]) spec = Object.assign({}, spec, { hz: 1 });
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
    // Heads-Up with his own head fitted to the body: the head is drawn in the body's layer, so no photo slot
    var huOwn = huHead(c, o) && (spec.L || []).some(function (l) { return l[0] === 'hu'; });
    // a card that names several players (Rookie Stars, father and son, a manager with his coaches: shared.js): every one
    // of them on it, as the set printed it, under the card's own title, in the year's colors
    if (SHR) { spec = Object.assign({}, spec, { L: sharedLayers(c, pk.mk, SHR, o, host, spec.hz) }); }
    else if (!huOwn) designPic(c, o, spec.ph || { r: [5, 5, 90, 110] }, host);
    (spec.L || []).forEach(function (l) {
      var t = l[0], n, ls = l[l.length - 1];
      if (ls && typeof ls === 'object' && !Array.isArray(ls) && ls.when && !whenOk(c, ls.when)) return;
      if (t === 'tx') {
        var s = l[6] || {}, runs = null, txt;
        // a field of several runs: '{TM0}{TM1}' (each a field, or words between them), each run its own size (s.rz, ems)
        if (!s.lit && /\{/.test(l[1])) { runs = String(l[1]).split(/(\{[A-Za-z0-9]+\})/).filter(Boolean).map(function (r) { var m = /^\{(\w+)\}$/.exec(r); return m ? fieldText(m[1], c, o, spec, s) : r; }); txt = runs.join(''); }
        else txt = s.lit || fieldText(l[1], c, o, spec, s);
        if (!txt) return;
        n = h('div', 'wxt-tx'); place(n, l[2], l[3], l[4], l[5]);
        var sp = h('span', '', s.alt || runs || s.disc ? null : txt); n.appendChild(sp);
        if (runs) runs.forEach(function (r, ri) { var rs = h('span', 'wxt-run', r); if (s.rz && s.rz[ri] != null && s.rz[ri] !== 1) rs.style.fontSize = s.rz[ri] + 'em'; sp.appendChild(rs); });
        // disc: a disc under each letter, in its colors in turn ({c: [inks], d: the disc's width, w: the letter's cell, in ems})
        if (s.disc && !runs) { var DC = [].concat(s.disc.c || s.disc), dd = s.disc.d || 1.38, dw = s.disc.w || 1.4, di = 0;
          sp.classList.add('wxt-dsc'); sp.style.setProperty('--dw', dw + 'em');
          Array.from(txt).forEach(function (ch) { var li = h('span', /\s/.test(ch) ? 'wxt-dl sp' : 'wxt-dl', ch); if (!/\s/.test(ch)) li.style.background = 'radial-gradient(circle ' + (dd / 2) + 'em at 50% 50%,' + col(DC[di++ % DC.length]) + ' 98%,transparent 100%)'; sp.appendChild(li); }); }
        // kl: a keyline round the letters {w: cqw, c}; ts: a text shadow (a drop: '.35cqw .35cqw 0 #111')
        if (s.kl) { sp.style.webkitTextStroke = (s.kl.w || .3) + 'cqw ' + col(s.kl.c || '#111'); sp.style.paintOrder = 'stroke fill'; }
        if (s.ts) sp.style.textShadow = col(s.ts);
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
      else if (t === 'hu') {
        // Heads-Up (Goudey 1938): a drawn cartoon body under the photographed head, chosen by his position, its open collar
        // set where the head's foot is; small ink cartoons in the top corners with a true line from his card season under
        // each (headsUp)
        n = headsUp(c, l, spec, o); if (n) place(n, l[1], l[2], l[3], l[4]);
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
        // the second picture is another photo, never the first again and never a second studio headshot: an action photo
        // (a full or half figure), framed on its face in a round frame or one cut close (zm 1.5 or more); with none such
        // the inset, and its frame (of2), give way to the design's own ground. one: the inset is the card's one photo
        // (Goudey's 1938 head)
        var l5 = l[5] || {}, hd2 = l5.s === 'circle' || l5.zm >= 1.5, k2 = l5.one ? false : 'action';
        var ru2 = !o.art && realPhoto(c, 480, k2);
        var pend2 = null;
        // with no action photo the slot holds a figure printed in the player's position (silIn); a design that says
        // sil: false gives the slot, and its frame (of2), back to its own ground as before
        if (ru2) { var nn = n, hs = host, ll = l; pend2 = swapIn(im2, ru2.then(function (u) { if (!u && k2 && !silIn(nn, im2, c, ll, spec)) { nn.style.display = 'none'; hs.querySelectorAll('[data-of2]').forEach(function (d) { d.style.display = 'none'; }); } return u; })); }
        var s3 = l[5] || {}; if (s3.zi != null) n.style.zIndex = s3.zi; if (s3.s === 'circle') n.style.borderRadius = '50%'; if (s3.f) im2.style.filter = PFILT[s3.f] || s3.f; if (s3.pos) { im2.style.objectPosition = s3.pos; im2.dataset.pos = s3.pos; } if (s3.zm) im2.style.transform = 'scale(' + s3.zm + ')'; im2.dataset.face = s3.face || (hd2 ? '0.5,0.48,0.42' : '0.5,0.3,0'); if (s3.hd) im2.dataset.hd = s3.hd; var s4 = Object.assign({}, s3); delete s4.face; delete s4.hd; delete s4.one; delete s4.f; delete s4.s; delete s4.need2; delete s4.pos; delete s4.zm; delete s4.feather; delete s4.cut; delete s4.edge; delete s4.stroke; delete s4.cf; delete s4.when; delete s4.sil; sty(n, s4);
        if (s3.feather) featherMask(n, s3.feather, s3.s === 'circle');
        if (s3.cut) cutOut(n, im2, Object.assign({ edge: s3.edge, stroke: s3.stroke, cf: s3.cf }, typeof s3.cut === 'object' ? s3.cut : {}), pend2);
      }
      else if (t === 'sv') {
        n = h('div', 'wxt-sv'); place(n, l[1], l[2], l[3], l[4]);
        var cl2 = colors(c), CV = { t1: cl2[0], t2: cl2[1], i1: ink(cl2[0]), i2: ink(cl2[1]), pk: PK, pk2: PK2 };
        var sv = String(l[5]).replace(/\{(pk2?\.[a-z0-9]+)\}/g, function (m, k) { return PKN[k] || ''; }).replace(/\{(t1|t2|i1|i2|pk|pk2)\}/g, function (m, k) { return CV[k]; })
          .replace(/\{(NM|FN|LN|TM|CT|FT|PS|PF|YR|LO|SX|LN1|LN0|FN1|FN0|TM1|TM0|AS|RC|ASR|nm|fn|ln|tm|ct|ft|ps|pf|yr|lo|sx|ln1|ln0|fn1|fn0|tm1|tm0|as|rc|asr|lgw|lga|LGW|LGA|fL|Fl)\}/g, function (m, k) { return esc(fieldText(k, c, o, spec, l[6])); });
        n.innerHTML = sv; if (l[6]) sty(n, l[6]);
        if (n.querySelector('[data-fit]')) fitSvg(n);
      }
      // of2: a frame or ground drawn for the second picture, which goes with it when the card has none
      var lo = t === 'sv' || t === 'tx' ? l[6] : l[5]; if (n && lo && lo.of2) n.dataset.of2 = 1;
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
    if (st === 'exhibit' && !(c.kind && c.kind !== 'player') && c.name) {   // his name signed across the photo, in his own hand
      var sh = sigHand(c), sg = h('span', 'wxc-sig', c.name);
      sg.style.fontFamily = sh.f; sg.style.setProperty('--sz', sh.z * Math.min(1, 15 / Math.max(1, c.name.length))); sg.style.transform = 'rotate(' + sh.r + 'deg)';
      d.appendChild(sg);
    }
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
    if (keys.length) aq = a.aq[keys[keys.length - 1]];   // written only where it changes: the last key for his club at or before the season
    if (aq && !aq.length) aq = null;
    var mk = c.mk || (Wd() ? Wd().makerOf(c) : '') || 'topps';
    return { rows: rows, role: role, upto: upto, given: a.g || '', suffix: a.x || '', ht: a.ht || 0, wt: a.wt || 0, bt: a.bt || '', born: a.bd || '', place: a.bp || '', debut: a.db || '',
      drafted: (a.dr || []).filter(function (d) { return !upto || d[0] <= upto; }), acquired: aq,
      gwrbi: a.gw && upto ? a.gw[String(upto)] || 0 : 0, gwCareer: a.gw ? Object.keys(a.gw).reduce(function (t, y) { return t + (!upto || +y <= upto ? a.gw[y] || 0 : 0); }, 0) : 0, highlights: (a.hl || {})[String(upto)] || [], splits: (a.sp || {})[String(upto)] || null, number: (c.mk === mk && c.no) || (a.no || {})[mk + ':' + c.year] || 0, numbers: a.no || {} };
  }
  function htStr(i) { return i ? Math.floor(i / 12) + "'" + (i % 12) + '"' : ''; }
  function bornStr(d) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? +m[2] + '-' + +m[3] + '-' + m[1].slice(2) : d ? d.slice(0, 4) : ''; }
  function ordinal(n) { n = +n; return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  var MON = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // the draft and how he came to the club, as whole sentences, from the record only
  function careerLine(D) {
    var out = [], nk = function (tc, y) { return nickFor({ tc: tc, sy: y, team: '' }) || tc; };
    // the draft he signed from (signedDraft)
    var dr = signedDraft(D);
    if (dr) out.push('He was drafted by the ' + nk(dr[4], dr[0]) + ' in the ' + ordinal(dr[2]) + ' round' + (PHASEW[dr[6]] ? ' of the ' + PHASEW[dr[6]] : '') + ', ' + MON[dr[1]] + ' ' + dr[0] + '.');
    var q = D.acquired;
    if (q && q[0] !== 'draft') {
      var dt = q[1] ? MON[+q[1].slice(5, 7)] + ' ' + (+q[1].slice(8, 10)) + ', ' + q[1].slice(0, 4) : '';
      var from = q[2] ? nk(q[2], +q[1].slice(0, 4) || D.upto) : '';
      out.push(q[0] === 'trade' ? 'He came in a trade' + (from ? ' with the ' + from : '') + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'free agent' ? 'He signed as a free agent' + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'waivers' ? 'He was claimed on waivers' + (from ? ' from the ' + from : '') + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'rule 5' ? 'He was taken in the Rule 5 draft' + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'purchase' ? 'His contract was bought' + (from ? ' from the ' + from : '') + (dt ? ' on ' + dt : '') + '.' :
        q[0] === 'expansion' ? 'He was taken in the expansion draft' + (from ? ' from the ' + from : '') + (dt ? ' on ' + dt : '') + '.' :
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
  // ── The back as the set printed it (backdesigns.js, WaxBacks) ───────────────────────────────────────────────
  // A back design is a list of blocks in the card's own units (100 by 140 upright, 140 by 100 for a set printed
  // sideways, turned as a front's hz is). The blocks that print the man (his number, his facts, his record, his
  // highlights, a cartoon's fact) are drawn from the record (backData) once his file has come, and again on resize the
  // record is fitted by its type size, as the real cards were: every season on its own line, nothing cut at the right.
  function WB() { return root.WaxBacks || null; }
  var ST_OLD = { AL: 'Ala.', AK: 'Alaska', AZ: 'Ariz.', AR: 'Ark.', CA: 'Calif.', CO: 'Colo.', CT: 'Conn.', DE: 'Del.', DC: 'D.C.', FL: 'Fla.', GA: 'Ga.', HI: 'Hawaii',
    ID: 'Idaho', IL: 'Ill.', IN: 'Ind.', IA: 'Iowa', KS: 'Kan.', KY: 'Ky.', LA: 'La.', ME: 'Me.', MD: 'Md.', MA: 'Mass.', MI: 'Mich.', MN: 'Minn.', MS: 'Miss.', MO: 'Mo.',
    MT: 'Mont.', NE: 'Neb.', NV: 'Nev.', NH: 'N.H.', NJ: 'N.J.', NM: 'N.M.', NY: 'N.Y.', NC: 'N.C.', ND: 'N.D.', OH: 'Ohio', OK: 'Okla.', OR: 'Ore.', PA: 'Pa.', RI: 'R.I.',
    SC: 'S.C.', SD: 'S.D.', TN: 'Tenn.', TX: 'Tex.', UT: 'Utah', VT: 'Vt.', VA: 'Va.', WA: 'Wash.', WV: 'W.Va.', WI: 'Wis.', WY: 'Wyo.', ON: 'Ont.', QC: 'Que.', BC: 'B.C.' };
  var ST_FULL = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'D.C.', FL: 'Florida',
    GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
    MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
    NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
    RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington',
    WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', ON: 'Ontario', QC: 'Quebec', BC: 'British Columbia', 'D.R.': 'Dominican Republic', 'P.R.': 'Puerto Rico' };
  var CITY_AB = { 'New York': 'N. Y.', 'Los Angeles': 'L. A.', 'Kansas City': 'K. C.', 'San Francisco': 'S. F.', 'St. Louis': 'St. L.', 'San Diego': 'S. D.',
    Chicago: 'Chi.', Philadelphia: 'Phila.', Pittsburgh: 'Pitt.', Cincinnati: 'Cin.', Cleveland: 'Cle.', Detroit: 'Det.', Boston: 'Bos.', Baltimore: 'Balt.',
    Washington: 'Wash.', Milwaukee: 'Milw.', Minnesota: 'Minn.', Houston: 'Hou.', Atlanta: 'Atl.', Montreal: 'Mont.', Oakland: 'Oak.', California: 'Calif.',
    Seattle: 'Sea.', Texas: 'Tex.', Toronto: 'Tor.', Brooklyn: 'Bklyn.' };
  var MON3 = ['', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  var LGP = { AL: 'A.L.', NL: 'N.L.', AA: 'A.A.', FL: 'F.L.', UA: 'U.A.', PL: 'P.L.' };
  var POSB = { full: { P: 'Pitcher', C: 'Catcher', '1B': 'First Base', '2B': 'Second Base', '3B': 'Third Base', SS: 'Shortstop', OF: 'Outfield', DH: 'Designated Hitter' },
    ord: { P: 'Pitcher', C: 'Catcher', '1B': '1st Base', '2B': '2nd Base', '3B': '3rd Base', SS: 'Shortstop', OF: 'Outfield', DH: 'Des. Hitter' },
    low: { P: 'p', C: 'c', '1B': '1b', '2B': '2b', '3B': '3b', SS: 'ss', OF: 'of', DH: 'dh' },
    ab: { P: 'P', C: 'C', '1B': '1B', '2B': '2B', '3B': '3B', SS: 'SS', OF: 'OF', DH: 'DH' },
    fielder: { P: 'Pitcher', C: 'Catcher', '1B': 'First Baseman', '2B': 'Second Baseman', '3B': 'Third Baseman', SS: 'Shortstop', OF: 'Outfielder', DH: 'Designated Hitter' },
    infield: { P: 'Pitcher', C: 'Catcher', '1B': 'Infield', '2B': 'Infield', '3B': 'Infield', SS: 'Infield', OF: 'Outfield', DH: 'Des. Hitter' } };
  function bkPos(c, o, st) { var p = posOf(c, o); p = /^(LF|CF|RF)$/.test(p) ? 'OF' : p; var T = POSB[st || 'full'] || POSB.full; return T[p] || p || ''; }
  function stateOf(place, how) {   // "Corona, CA" as the set wrote it: 'old' Corona, Calif. | 'full' Corona, California | 'postal' Corona, CA
    if (!place) return '';
    var m = /^(.*), ([^,]+)$/.exec(place); if (!m) return place;
    var s = m[2], w = how === 'full' ? ST_FULL[s] : how === 'old' ? ST_OLD[s] : s;
    return m[1] + ', ' + (w || s);
  }
  function bornOf(d, how) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); if (!m) return d ? d.slice(0, 4) : '';
    var y = +m[1], mo = +m[2], da = +m[3];
    return how === 'long' ? MON[mo] + ' ' + da + ', ' + y : how === 'short' ? MON3[mo] + ' ' + da + ', ' + y : how === 'slash' ? mo + '/' + da + '/' + String(y).slice(2)
      : how === 'year' ? String(y) : mo + '-' + da + '-' + String(y).slice(2);
  }
  function htOf(i, how) { if (!i) return ''; var f = Math.floor(i / 12), n = i % 12; return how === 'colon' ? f + ':' + (n < 10 ? '0' : '') + n : how === 'colon1' ? f + ':' + n : how === 'ft' ? f + ' ft. ' + (n ? n + ' in.' : '') : how === 'sp2' ? f + "' " + n + '"' : f + "'" + n + '"'; }
  // a team in a season as the set wrote it: 'nick' Royals, 'city' Kansas City, 'full' Kansas City Royals, 'ab' K. C. Royals
  function teamAs(tc, y, how) {
    if (!tc) return '';
    var c0 = { tc: tc, sy: y, team: '' }, nk = nickFor(c0) || tc, ft = fullTeam(c0);
    if (how === 'city') return ft.city || nk;
    if (how === 'full') return ft.full || nk;
    if (how === 'ab') return (CITY_AB[ft.city] || ft.city) + ' ' + nk;
    if (how === 'code') return tc;
    return nk;
  }
  // a stint's or a total's numbers: each column a value, a leader's marked {v, ld}
  function wholeIp(ipo) { return Math.round(ipo / 3); }
  function ipMode(spec, y) { var m = spec.ip || 'thirds'; return m === 'whole' ? 'w' : m === 'mix' ? (y < 1982 ? 'w' : 't') : 't'; }
  function statVal(k, s, role, spec, isTot) {
    var mode = isTot ? (spec.ip === 'whole' ? 'w' : 't') : ipMode(spec, s.y);
    var ipw = isTot && spec.ip === 'whole' ? s.ipw : mode === 'w' ? wholeIp(s.ipo) : 0;
    switch (k) {
      case 'G': return s.g; case 'AB': return s.ab; case 'R': return s.r; case 'H': return s.h; case '2B': return s.d; case '3B': return s.tr; case 'HR': return s.hr;
      case 'RBI': return s.rbi; case 'SB': return s.sb; case 'CS': return s.cs; case 'BB': return s.bb; case 'SO': return s.so; case 'W': return s.w; case 'L': return s.l;
      case 'GS': return s.gs; case 'CG': return s.cg; case 'SHO': return s.sho; case 'SV': return s.sv; case 'ER': return s.er; case 'HBP': return s.hbp; case 'TB': return s.h + s.d + 2 * s.tr + 3 * s.hr;
      case 'AVG': return f3(s.h / Math.max(1, s.ab));
      case 'SLG': return f3((s.h + s.d + 2 * s.tr + 3 * s.hr) / Math.max(1, s.ab));
      case 'OBP': { var dn = s.ab + s.bb + (s.hbp || 0) + (s.sf || 0); return f3(dn ? (s.h + s.bb + (s.hbp || 0)) / dn : 0); }
      case 'OPS': { var dn2 = s.ab + s.bb + (s.hbp || 0) + (s.sf || 0), ob = dn2 ? (s.h + s.bb + (s.hbp || 0)) / dn2 : 0; return f3(ob + (s.h + s.d + 2 * s.tr + 3 * s.hr) / Math.max(1, s.ab)); }
      case 'IP': return mode === 'w' ? String(ipw) : ipStr(s.ipo);
      case 'ERA': return mode === 'w' ? (ipw ? (s.er * 9 / ipw).toFixed(2) : '0.00') : s.ipo ? (s.er * 27 / s.ipo).toFixed(2) : '0.00';
      case 'WHIP': return s.ipo ? ((s.h + s.bb) * 3 / s.ipo).toFixed(2) : '0.00';
      case 'PCT': return s.w + s.l ? f3(s.w / (s.w + s.l)) : '.000';
      case 'PH': return s.h;   // hits allowed
    }
    return '';
  }
  var BKEY = ['g', 'ab', 'r', 'h', 'd', 'tr', 'hr', 'rbi', 'sb', 'cs', 'bb', 'so', 'hbp', 'sf'], PKEY = ['g', 'gs', 'cg', 'sho', 'sv', 'ipo', 'h', 'r', 'er', 'hr', 'bb', 'so', 'w', 'l', 'hbp'];
  function sumRows(R, role) {
    var t = {}, K = role === 'p' ? PKEY : BKEY; K.forEach(function (k) { t[k] = 0; }); t.ipw = 0;
    R.forEach(function (s) { K.forEach(function (k) { t[k] += s[k] || 0; }); t.ipw += wholeIp(s.ipo || 0); });
    return t;
  }
  function yrOf(y, how) { return how === 2 ? String(y).slice(2) : how === "'" ? '’' + String(y).slice(2) : String(y); }
  function seasonsN(R) { var s = {}; R.forEach(function (r) { s[r.y] = 1; }); return Object.keys(s).length; }
  function totLabel(t, R) { var n = seasonsN(R); return String(t || 'Totals').replace('{N}', n).replace('{Yrs}', n === 1 ? 'Yr.' : 'Yrs.'); }
  // the cells of one row: the club and year, then each column; a leader's number {v, ld}
  function bkCells(s, role, spec, cols, tot, R) {
    return cols.map(function (k) {
      if (k === 'y') return tot ? totLabel(spec.tot, R) : yrOf(s.y, spec.yr);
      if (k === 'club') return tot ? '' : (function (t) { return spec.tmUp === false ? t : t.toUpperCase(); })(teamAs(s.t, s.y, spec.tm || 'nick'));
      if (k === 'lg') return tot ? '' : LGP[s.lg] || s.lg || '';
      var v = statVal(k, s, role, spec, tot);
      var L = !tot && s.ld ? s.ld[k === 'PH' ? 'H' : k] : 0;
      return L && spec.lead ? { v: v, ld: L } : v;
    });
  }
  // a short date ("8-31-59") from the end of a highlight, and the highlight without it
  function hlSplit(t) {
    var m = /^(.*?),\s*(\d{1,2})-(\d{1,2})-(\d\d)(\s*\((?:1st|2nd) game\))?\.?$/.exec(t || ''); if (!m) return { t: String(t || '').replace(/\.$/, ''), d: null };
    return { t: m[1], mo: +m[2], da: +m[3], yy: m[4], g: (m[5] || '').trim(), d: m[2] + '-' + m[3] + '-' + m[4] };
  }
  function vsThe(t) { return t.replace(/\bvs\. (?!the )([A-Z][\w.']*(?: [A-Z][\w.']*)?)/, function (m, n) { return /s$|Sox$/.test(n) ? 'vs. the ' + n : m; }); }
  // what the man did, as whole sentences from the record only (never made up): his league leads, his highlights, his year
  var LDW = { G: 'games', AB: 'at-bats', R: 'runs', H: 'hits', '2B': 'doubles', '3B': 'triples', HR: 'home runs', RBI: 'RBI', SB: 'stolen bases', BB: 'walks', SO: 'strikeouts',
    AVG: 'batting', SLG: 'slugging', OBP: 'on-base percentage', W: 'wins', L: 'losses', GS: 'starts', CG: 'complete games', SHO: 'shutouts', SV: 'saves', IP: 'innings',
    ER: 'earned runs', ERA: 'ERA', WHIP: 'WHIP', PCT: 'winning percentage' };
  var LDOK = { h: ['HR', 'RBI', 'AVG', 'H', 'SB', 'R', '2B', '3B', 'SLG', 'BB'], p: ['W', 'ERA', 'SO', 'SV', 'SHO', 'CG', 'IP', 'PCT', 'WHIP'] };
  function wl(a) { return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function leadFacts(D, role) {   // [{y, lg, keys}] newest first
    var by = {}; D.rows.forEach(function (s) { Object.keys(s.ld || {}).forEach(function (k) { if (LDOK[role].indexOf(k) < 0) return; var key = s.y + ' ' + s.lg; (by[key] = by[key] || { y: s.y, lg: s.lg, k: [] }); if (by[key].k.indexOf(k) < 0) by[key].k.push(k); }); });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.y - a.y; });
  }
  function leadLine(f, short) { var ks = f.k.sort(function (a, b) { return LDOK.h.concat(LDOK.p).indexOf(a) - LDOK.h.concat(LDOK.p).indexOf(b); }).map(function (k) { return LDW[k]; }); return 'Led the ' + (LGP[f.lg] || f.lg) + ' in ' + wl(ks) + ' in ' + f.y + (short ? '' : '.'); }
  function seasonSay(s, role, first) {
    if (!s) return '';
    if (role === 'p') {
      var era = s.ipo ? (s.er * 27 / s.ipo).toFixed(2) : '';
      if (s.sv >= 10) return 'In ' + s.y + ' ' + first + ' saved ' + s.sv + ' games' + (era ? ' with a ' + era + ' ERA' : '') + '.';
      return 'In ' + s.y + ' ' + first + ' went ' + s.w + '-' + s.l + (era ? ' with a ' + era + ' ERA' : '') + ' and struck out ' + s.so + '.';
    }
    if (s.ab < 50) return 'In ' + s.y + ' ' + first + ' played in ' + s.g + ' games.';
    return 'In ' + s.y + ' ' + first + ' batted ' + f3(s.h / Math.max(1, s.ab)) + (s.hr ? ' with ' + s.hr + ' home run' + (s.hr === 1 ? '' : 's') : '') + (s.rbi ? (s.hr ? ' and ' : ' with ') + s.rbi + ' RBI' : '') + '.';
  }
  function hlWords(t) { return vsThe(t.charAt(0).toLowerCase() + t.slice(1)).replace(/^(pitched|hit) (no-hitter|shutout|\d-hit shutout|first major league homer|grand slam)/, '$1 a $2').replace(/^(won|earned|got) first/, '$1 his first').replace(/^hit a first/, 'hit his first').replace(/^made major league debut/, 'made his major league debut').replace(/^earned (save|win)\b/, 'earned a $1'); }
  function storyFacts(c, D, role) {
    var first = (nameOf(c).f || '').split(' ')[0] || 'He', out = [], last = D.rows.filter(function (s) { return s.y === D.upto; }), tot = last.length ? sumRows(last, role) : null;
    function who() { return out.length ? 'He' : first; }
    if (tot) { tot.y = D.upto; }
    leadFacts(D, role).filter(function (f) { return f.y === D.upto; }).forEach(function (f) { out.push(who() + ' ' + leadLine(f).charAt(0).toLowerCase() + leadLine(f).slice(1)); });
    (D.highlights || []).forEach(function (t, i) { if (i > 1) return; var q = hlSplit(t); out.push(who() + ' ' + hlWords(q.t) + (q.d ? ' on ' + MON[q.mo] + ' ' + q.da + ', ' + D.upto : '') + (q.g ? ' ' + q.g : '') + '.'); });
    if (tot) out.push(seasonSay(tot, role, out.length ? 'he' : first));
    var older = leadFacts(D, role).filter(function (f) { return f.y < D.upto; });
    if (older.length) out.push(who() + ' ' + leadLine(older[0]).charAt(0).toLowerCase() + leadLine(older[0]).slice(1));
    if (D.debut && out.length < 3) { var y0 = +D.debut.slice(0, 4), r0 = D.rows[0]; if (r0) out.push(who() + ' broke in with the ' + teamAs(r0.t, r0.y, 'nick') + ' in ' + y0 + '.'); }
    return out;
  }
  // one short true fact for a cartoon's caption
  function cartFact(c, D, role, i) {
    var first = (nameOf(c).f || '').split(' ')[0] || nameOf(c).l, L = leadFacts(D, role), out = [], seen = {};
    L.forEach(function (f) { f.k.forEach(function (k) {   // the same lead in more than one season reads as one
      var id = k + f.lg; if (seen[id]) return; seen[id] = 1;
      var ys = L.filter(function (g) { return g.k.indexOf(k) >= 0 && g.lg === f.lg; }).map(function (g) { return g.y; }).sort();
      out.push(first + ' led the ' + (LGP[f.lg] || f.lg) + ' in ' + LDW[k] + ' in ' + wl(ys) + '.');
    }); });
    (D.highlights || []).forEach(function (hl) { var q = hlSplit(hl); out.push(first + ' ' + hlWords(q.t) + (q.d ? ' on ' + MON3[q.mo] + ' ' + q.da + ', ' + D.upto : '') + '.'); });
    var T = sumRows(D.rows, role), n = seasonsN(D.rows);
    if (role === 'p') out.push(first + ' won ' + T.w + ' game' + (T.w === 1 ? '' : 's') + ' and struck out ' + T.so + ' in ' + n + ' season' + (n === 1 ? '' : 's') + '.');
    else out.push(first + ' had ' + T.h + ' hit' + (T.h === 1 ? '' : 's') + ' in ' + n + ' season' + (n === 1 ? '' : 's') + ' in the majors.');
    return out[Math.min(i || 0, out.length - 1)];
  }
  // the draft he signed from: the one Retrosheet marks signed (dr[7] 1), January and secondary phases too; without
  // that mark his last one, and before 1987 (when MLB's list has only the June draft) only when the club that drafted
  // him is the one he came up with
  var PHASEW = { S: 'secondary phase', A: 'secondary phase', L: 'American Legion draft' }, PHASEC = { S: ' (Spec.)', A: ' (Spec.)', L: ' (Legion)' };
  function signedDraft(D) {
    var L = D.drafted || [], sg = L.filter(function (x) { return x[7] === 1 && x[4]; });
    if (sg.length) return sg[sg.length - 1];
    var dr = L.filter(function (x) { return x[7] !== 0; }).pop(), first = D.rows[0];
    return dr && dr[4] && (dr[0] >= 1987 || (first && first.t === dr[4])) ? dr : null;
  }
  function draftOf(D, how) {   // as careerLine: only a draft the record can stand behind
    var dr = signedDraft(D);
    if (!dr) return '';
    var nk = teamAs(dr[4], dr[0], 'nick'), mo = dr[1] === 1 ? 'Jan.' : MON[dr[1]] || '', ph = PHASEC[dr[6]] || '';
    return how === 'hash' ? nk + ' #' + dr[2] + ph + '-' + mo + ', ' + dr[0] : how === 'hashy' ? nk + ' #' + dr[2] + ph + '-' + mo + ", '" + String(dr[0]).slice(2)
      : how === 'dash' ? nk + ' ' + dr[2] + ph + '-' + mo + ' ' + dr[0] : nk + ' #' + dr[2] + ph + '-' + mo + ', ' + dr[0];
  }
  function acqOf(D, how) {
    var q = D.acquired; if (!q) return '';
    var dt = q[1] ? (+q[1].slice(5, 7)) + '-' + (+q[1].slice(8, 10)) + '-' + q[1].slice(2, 4) : '';
    var from = q[2] ? teamAs(q[2], +q[1].slice(0, 4) || D.upto, 'nick') : '';
    if (q[0] === 'draft') return 'Via Draft';
    if (q[0] === 'trade') return how === 'with' ? 'Trade with ' + from + (dt ? ', ' + dt : '') : 'Trade' + (dt ? ', ' + dt : '');
    if (q[0] === 'free agent') return 'Free Agent' + (dt ? ', ' + dt : '');
    if (q[0] === 'waivers') return 'Waivers' + (dt ? ', ' + dt : '');
    if (q[0] === 'rule 5') return 'Rule 5 Draft' + (dt ? ', ' + dt : '');
    if (q[0] === 'purchase') return 'Purchase' + (dt ? ', ' + dt : '');
    if (q[0] === 'expansion') return 'Expansion Draft';
    if (q[0] === 'signed') return 'Signed as Free Agent' + (dt ? ', ' + dt : '');   // an amateur (or one let go) signed by the club
    return '';
  }
  var HANDW = { R: 'Right', L: 'Left', B: 'Both', S: 'Both' };
  // one fact for a bio line: {k: field, l: label}; the set's formats in the block's style
  function bioVal(k, c, D, pl, s, o) {
    var bt = (D && D.bt) || (pl && pl.bt) || '';
    switch (k) {
      case 'HT': return htOf(D && D.ht, s.htf);
      case 'WT': return D && D.wt ? String(D.wt) + (s.lb ? ' lb.' : '') : '';
      case 'HW': return D && D.ht ? htOf(D.ht, s.htf) + (D.wt ? ' ' + D.wt + ' \u2009lb.' : '') : '';
      case 'BATS': return s.hl ? bt.charAt(0) : HANDW[bt.charAt(0)] || '';
      case 'THROWS': return s.hl ? bt.charAt(1) : HANDW[bt.charAt(1)] || '';
      case 'BT': return (HANDW[bt.charAt(0)] || '') + (bt ? ', Throws ' + (HANDW[bt.charAt(1)] || '') : '');
      case 'BORN': return D && D.born ? bornOf(D.born, s.bf) + (s.bp && D.place ? ', ' + stateOf(D.place, s.st) : '') : '';
      case 'BDATE': return D && D.born ? bornOf(D.born, s.bf) : '';
      case 'BPLACE': return D && D.place ? stateOf(D.place, s.st) : '';
      case 'DRAFT': return D ? draftOf(D, s.df) : '';
      case 'ACQ': return D ? acqOf(D, s.af) : '';
      case 'POS': return bkPos(c, o, s.ps);
      case 'TEAM': return teamAs(c.tc, c.sy || (c.year ? c.year - 1 : 0), s.tf || 'full');
      case 'DEBUT': return D && D.debut ? bornOf(D.debut, s.bf) : '';
    }
    return '';
  }
  // the words of a text block: {NAME} {GIVEN} {FIRST} {LAST} {POS} {TEAM} {CITY} {FULLTEAM} {ABTEAM} {NO} {YR} {PY} {LG}
  function bkWords(t, c, D, o, s) {
    var N = nameOf(c), sy = c.sy || (c.year ? c.year - 1 : 0), first = N.f, last = N.l + sfxText(N, s && s.sfx);
    return String(t).replace(/\{(\w+)\}/g, function (m, k) {
      switch (k) {
        case 'NAME': return (first ? first + ' ' : '') + last;
        case 'GIVEN': return D && D.given ? D.given + ' ' + last : (first ? first + ' ' : '') + last;
        case 'FIRST': return first; case 'LAST': return last; case 'L1': return last.charAt(0); case 'LR': return last.slice(1);
        case 'FMI': { var gv = D && D.given ? D.given.split(' ') : []; return (first ? first + ' ' : '') + (gv[1] ? gv[1].charAt(0) + '. ' : '') + last; }
        case 'N1': return (first || last).charAt(0); case 'NR': return ((first ? first + ' ' : '') + last).slice(1);
        case 'POS': return bkPos(c, o, s && s.ps);
        case 'PS': return bkPos(c, o, 'ab');
        case 'TEAM': return teamAs(c.tc, sy, 'nick'); case 'CITY': return teamAs(c.tc, sy, 'city'); case 'FULLTEAM': return teamAs(c.tc, sy, 'full'); case 'ABTEAM': return teamAs(c.tc, sy, 'ab');
        case 'NO': return D && D.number && !o.number ? String(D.number) : String(o.number || 1 + hash((c.pid || c.name || '') + c.year) % (o.nmax || 792));
        case 'YR': return c.year ? String(c.year) : ''; case 'PY': return sy ? String(sy) : ''; case 'PY2': return sy ? String(sy).slice(2) : '';
        case 'LG': { var r = D && D.rows.filter(function (x) { return x.y === sy; }).pop(); return r ? LGP[r.lg] || r.lg : ''; }
        case 'ROLE': return D && D.role === 'p' || c.role === 'p' ? 'PITCHING' : 'BATTING';
        case 'ROLEm': return D && D.role === 'p' || c.role === 'p' ? 'Pitching' : 'Batting';
        case 'ROLEf': return D && D.role === 'p' || c.role === 'p' ? 'LANCEUR' : 'FRAPPEUR';
        case 'DEBUTY': return D && D.debut ? D.debut.slice(0, 4) : '';
        case 'CLUBHOUSE': return D ? careerLine(D) || (D.debut ? 'He came up to the majors in ' + D.debut.slice(0, 4) + '.' : '') : '';
      }
      return m;
    });
  }
  // ── the blocks ──
  function bkStyle(n, s) {
    var st = n.style;
    if (s.c) st.color = col(s.c);
    if (s.bg) st.background = bgOf(s.bg, {});
    if (s.bd) st.border = col(s.bd);
    if (s.f) st.fontFamily = BKF[s.f] || FONT[s.f] || s.f;
    if (s.w) st.fontWeight = s.w;
    if (s.it) st.fontStyle = 'italic';
    if (s.up) st.textTransform = 'uppercase';
    if (s.lo) st.textTransform = 'lowercase';
    if (s.ls) st.letterSpacing = s.ls;
    if (s.lh) st.lineHeight = s.lh;
    if (s.z) st.fontSize = s.z + 'cqw';
    if (s.al) st.textAlign = { l: 'left', c: 'center', r: 'right', j: 'justify' }[s.al];
    if (s.rd != null) st.borderRadius = typeof s.rd === 'number' ? s.rd + 'cqw' : s.rd;
    if (s.sh) st.boxShadow = col(s.sh);
    if (s.ts) st.textShadow = s.ts;
    if (s.ks) st.webkitTextStroke = s.ks;
    if (s.cp) st.clipPath = s.cp;
    if (s.rot) st.transform = 'rotate(' + s.rot + 'deg)';
    if (s.o != null) st.opacity = s.o;
    if (s.zi != null) st.zIndex = s.zi;
    if (s.pad) st.padding = s.pad;
  }
  var BKF = { roman: "'Wax B Roman', Georgia, serif", romanb: "'Wax B Roman', Georgia, serif", cond: "'Wax B Cond', 'Wax Cond', sans-serif", narrow: "'Wax B Narrow', 'Wax Cond', sans-serif",
    heavy: "'Wax Heavy', var(--blk)", frank: "'Wax B Franklin', 'Wax Heavy', sans-serif", hand: "'Wax B Hand', 'Comic Sans MS', cursive", grot: "'Wax B Grot', Arial, sans-serif",
    times: "'Wax B Times', 'Times New Roman', serif", script: 'var(--scr)', slab: 'var(--slab)', blk: 'var(--blk)', futura: "'Wax B Futura', 'Wax Heavy', sans-serif",
    type: "'Wax B Type', 'Courier New', monospace", fell: "'Wax Fell', Georgia, serif", cinz: "'Wax Cinzel', Georgia, serif", pag: "'Wax Pagella', Georgia, serif" };
  function bkTable(R, role, spec, s) {   // the year-by-year record: every stint a line, the totals
    var def = role === 'p' ? s.p || s.b : s.b || s.p, cols = def.k.split(' '), hd = (def.hd || def.k).split(' ');
    var R0 = R; if (s.last) { var ys = []; R.forEach(function (r) { if (ys.indexOf(r.y) < 0) ys.push(r.y); }); ys = ys.slice(-s.last); R = R.filter(function (r) { return ys.indexOf(r.y) >= 0; }); }
    var t = h('table', 'wbk-st' + (s.cls ? ' ' + s.cls : '')), th = h('thead'), tr = h('tr');
    hd.forEach(function (x, i) { var c0 = h('th', '', x === '-' ? '' : x.replace(/_/g, ' ')); if (def.fr) { var fr = def.fr.split(' ')[i]; if (fr && fr !== '-') { c0.appendChild(h('br')); c0.appendChild(h('small', '', fr.replace(/_/g, ' '))); } } if (/^(y|club|lg)$/.test(cols[i])) c0.className = 'l'; tr.appendChild(c0); });
    th.appendChild(tr); t.appendChild(th);
    var tb = h('tbody');
    R.forEach(function (row) { var r = h('tr'); bkCells(row, role, spec, cols).forEach(function (v, i) { r.appendChild(bkTd(v, spec, i < 2 && /^(y|club|lg)$/.test(cols[i]))); }); tb.appendChild(r); });
    t.appendChild(tb);
    if (R.length && s.tot !== false) {
      var tf = h('tfoot'), r2 = h('tr', 'tot'), T = sumRows(s.last ? R0 : R, role), cl = bkCells(T, role, spec, cols, true, s.last ? R0 : R);
      var lab = h('td', 'l lab'); lab.appendChild(h('span', '', cl[0])); lab.colSpan = 0; cols.forEach(function (k, i) { if (i === lab.colSpan && /^(y|club|lg)$/.test(k)) lab.colSpan++; }); lab.colSpan = Math.max(1, lab.colSpan); r2.appendChild(lab);
      for (var i = lab.colSpan; i < cl.length; i++) r2.appendChild(bkTd(cl[i], spec));
      tf.appendChild(r2); t.appendChild(tf);
    }
    t.dataset.rows = R.length + 1 + (R.length && s.tot !== false ? 1 : 0);
    return t;
  }
  function bkTd(v, spec, l) {
    var c0 = h('td', l ? 'l' : '');
    if (v && typeof v === 'object') {
      var L = spec.lead || {};
      if (L.star) { c0.textContent = '*' + v.v; return c0; }
      var i = h('i', 'ld', String(v.v)); if (L.c) i.style.color = col(L.c); c0.appendChild(i);
      if (v.ld === 2 && L.tie) { var tm = h('b', 'tie', L.tie); if (L.c) tm.style.color = col(L.c); if (L.pre) c0.insertBefore(tm, i); else c0.appendChild(tm); }
    } else c0.textContent = v == null ? '' : String(v);
    return c0;
  }
  // the last season split by the clubs he played against (Bowman 1989-1991): a row a stat, a column an opponent in his
  // league's order (s.cols by league, his own club left out), then the season's totals and his career's. The splits are
  // Retrosheet's box scores (backs' sp); the totals are the record's. An opponent he never met is left empty.
  var SPB = ['g', 'ab', 'h', 'r', 'rbi', 'bb', 'so', 'd', 'hr', 'sb', 'tr'], SPP = ['g', 'ipo', 'h', 'er', 'bb', 'so', 'gs', 'w', 'l', 'cg', 'sv', 'sho'];
  function bkSplit(c, D, role, spec, s) {
    var def = role === 'p' ? s.p || s.b : s.b || s.p, keys = def.k.split(' '), hd = (def.hd || def.k).split(' ');
    var last = D.rows.filter(function (r) { return r.y === D.upto; }), mine = last.filter(function (r) { return r.t === c.tc; }).pop() || last[last.length - 1] || D.rows[D.rows.length - 1];
    var lg = mine ? mine.lg : '', own = c.tc || (mine && mine.t), teams = String((s.cols || {})[lg] || '').split(' ').filter(function (t) { return t && t !== own; });
    var SP = D.splits && D.splits[role === 'p' ? 'p' : 'b'] || {}, K = role === 'p' ? SPP : SPB;
    function obj(a) { var o = { y: D.upto, cs: 0, hbp: 0, sf: 0 }; K.forEach(function (k, i) { o[k] = a[i] || 0; }); return o; }
    var cols = teams.map(function (t) { return SP[t] ? obj(SP[t]) : null; });
    var sp2 = Object.assign({}, spec, { ip: 'thirds' });
    var S1 = last.length ? sumRows(last, role) : null, ST = D.rows.length ? sumRows(D.rows, role) : null;
    var t = h('table', 'wbk-st spl' + (s.cls ? ' ' + s.cls : '')), th = h('thead'), tr = h('tr'), hh = s.hh || 4.6, ink = s.ink ? col(s.ink) : '';
    var c0 = h('th', 'l cor'); c0.style.height = hh + 'em'; c0.style.position = 'relative';
    if (s.corner) { var cs = h('span', ''), cw = bkWords(s.corner, c, D, {}, s).split(' '); cs.appendChild(document.createTextNode(cw.slice(0, -1).join(' '))); cs.appendChild(h('br')); cs.appendChild(document.createTextNode(cw[cw.length - 1])); cs.style.cssText = 'position:absolute;left:.2em;bottom:.3em;transform-origin:0 100%;transform:rotate(' + (s.hdr === 'slant' ? -38 : -90) + 'deg);white-space:nowrap;font-size:.8em;line-height:1'; c0.appendChild(cs); }
    tr.appendChild(c0);
    var heads = teams.map(function (tc) { return teamAs(tc, D.upto, 'nick').toUpperCase(); }).concat([bkWords(s.st1 || '{PY} TOTALS', c, D, {}, s), bkWords(s.st2 || 'CAREER TOTALS', c, D, {}, s)]);
    heads.forEach(function (x, i) {
      var tot = i >= teams.length, c1 = h('th', tot ? 'tot' : ''), sp = h('span', '');
      c1.style.cssText = 'height:' + hh + 'em;position:relative;padding:0;min-width:' + (tot ? 2.6 : 2.1) + 'em';
      if (tot) x.split(' ').forEach(function (w, k) { if (k) sp.appendChild(h('br')); sp.appendChild(document.createTextNode(w)); }); else sp.textContent = x;   // the totals' heads on two lines
      if (s.hdr === 'slant') sp.style.cssText = 'position:absolute;left:' + (tot ? 30 : 55) + '%;bottom:.25em;transform-origin:0 100%;transform:rotate(-58deg);white-space:nowrap;font-size:.86em;line-height:1;text-align:left';
      else sp.style.cssText = 'position:absolute;left:50%;bottom:.25em;transform-origin:0 100%;transform:translateX(' + (tot ? .9 : .45) + 'em) rotate(-90deg);white-space:nowrap;font-size:.86em;line-height:1;text-align:left';
      c1.appendChild(sp); tr.appendChild(c1);
    });
    th.appendChild(tr); t.appendChild(th);
    var tb = h('tbody');
    keys.forEach(function (k, j) {
      var r = h('tr'), l = h('td', 'l', hd[j].replace(/_/g, ' ')); r.appendChild(l);
      cols.forEach(function (o) { var td = h('td', '', o ? String(statVal(k, o, role, sp2, true)) : ''); if (s.cb) td.style.background = col(s.cb); r.appendChild(td); });
      [S1, ST].forEach(function (o) { var td = h('td', 'tot', o ? String(statVal(k, o, role, sp2, true)) : ''); if (s.cb) td.style.background = col(s.cb); r.appendChild(td); });
      tb.appendChild(r);
    });
    t.appendChild(tb);
    if (ink) t.style.color = ink;
    t.dataset.rows = (keys.length + hh / 1.13 + .3).toFixed(2);
    return t;
  }
  // the two-line record (YEAR and LIFE) of the 1950s, across or (vt) down
  function bkTwo(D, role, spec, s, c) {
    var def = role === 'p' ? s.p || s.b : s.b || s.p, cols = def.k.split(' '), hd = (def.hd || def.k).split(' ');
    var last = D.rows.filter(function (r) { return r.y === D.upto; }), L1 = last.length ? sumRows(last, role) : null, LT = sumRows(D.rows, role);
    if (L1) { L1.y = D.upto; L1.ipw = last.reduce(function (a, r) { return a + wholeIp(r.ipo || 0); }, 0); }
    var rl = (s.rows || ['YEAR', 'LIFE']).map(function (x) { return bkWords(x, c, D, {}, s); });
    var sp2 = Object.assign({}, spec, { ip: spec.ip === 'whole' ? 'whole' : 'thirds' });
    var V = [L1 ? cols.map(function (k) { return statVal(k, L1, role, sp2, true); }) : cols.map(function () { return ''; }), cols.map(function (k) { return statVal(k, LT, role, sp2, true); })];
    if (s.blank) V.push(cols.map(function () { return ''; }));
    var t = h('table', 'wbk-st two' + (s.vt ? ' vt' : '') + (s.cls ? ' ' + s.cls : ''));
    if (s.vt) {
      var tr0 = h('tr'); tr0.appendChild(h('th', 'l', s.corner || '')); rl.forEach(function (x) { tr0.appendChild(h('th', '', x)); }); var th0 = h('thead'); th0.appendChild(tr0); t.appendChild(th0);
      var tb0 = h('tbody'); hd.forEach(function (x, i) { var r = h('tr'); r.appendChild(h('td', 'l', x.replace(/_/g, ' '))); V.forEach(function (v) { r.appendChild(h('td', '', String(v[i]))); }); tb0.appendChild(r); }); t.appendChild(tb0);
      t.dataset.rows = hd.length + 1;
    } else {
      var tr = h('tr'); tr.appendChild(h('th', 'l', s.corner || '')); hd.forEach(function (x) { tr.appendChild(h('th', '', x.replace(/_/g, ' '))); }); var th = h('thead'); th.appendChild(tr); t.appendChild(th);
      var tb = h('tbody'); V.forEach(function (v, j) { var r = h('tr'); r.appendChild(h('td', 'l rl', rl[j] || '')); v.forEach(function (x) { r.appendChild(h('td', '', String(x))); }); tb.appendChild(r); }); t.appendChild(tb);
      t.dataset.rows = V.length + 1;
    }
    return t;
  }
  function bkHl(D, s, c) {   // the highlights of his last season, as the set printed them
    var L = (D.highlights || []).slice(0, s.n || 3), box = h('div', 'wbk-hlx ' + (s.mode || 'one'));
    if (!L.length) return null;
    if (s.mode === 'dated') {
      var Q = L.map(hlSplit).filter(function (q) { return q.d; }).sort(function (a, b) { return a.mo - b.mo || a.da - b.da; });
      Q.forEach(function (q) { var p = h('p'); if (s.bul) { var bu = h('b', 'bul', '\u2022 '); bu.style.color = col(s.bul); p.appendChild(bu); } var b = h('b', '', (s.mup ? MON3[q.mo].toUpperCase() : MON3[q.mo]) + ' ' + q.da + ':'); p.appendChild(b); p.appendChild(document.createTextNode(' ' + vsThe(q.t) + (q.g ? ' ' + q.g : '') + '.')); box.appendChild(p); });
    } else if (s.mode === 'otd') {
      var q0 = hlSplit(L[0]); var p0 = h('p'); if (q0.d) { p0.appendChild(h('b', '', MON[q0.mo] + ' ' + q0.da + ', ' + (function (u) { var y = Math.floor(u / 100) * 100 + +q0.yy; return y > u + 1 ? y - 100 : y; })(D.upto || 1990) + ':')); p0.appendChild(document.createTextNode(' ')); }
      p0.appendChild(document.createTextNode(vsThe(q0.t) + (q0.g ? ' ' + q0.g : '') + '.')); box.appendChild(p0);
    } else if (s.mode === 'star' || s.mode === 'list') {
      L.forEach(function (t) { var p = h('p'); if (s.mode === 'star') p.appendChild(h('b', 'st', '★ ')); p.appendChild(document.createTextNode(t.replace(/\.?$/, '.'))); box.appendChild(p); });
    } else box.appendChild(h('p', '', L[0].replace(/\.?$/, '.')));
    return box;
  }
  // a cartoon: the panel and its frame in the set's look, a drawn ballplayer and one true fact, hand-lettered
  var FIG = {
    bat: '<path d="M30 92 L38 62 L34 44 Q34 34 44 32 L56 32 Q64 34 64 44 L60 62 L70 92" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="20" r="10" fill="#fff" stroke="currentColor" stroke-width="3"/><path d="M38 15 Q50 3 62 15 L68 16" fill="currentColor"/><path d="M60 40 L76 34 L92 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="46" cy="21" r="1.6" fill="currentColor"/><path d="M45 27 Q50 30 55 27" fill="none" stroke="currentColor" stroke-width="2"/>',
    pitch: '<path d="M28 92 L40 64 L38 44 Q40 34 50 33 Q60 34 62 44 L66 60 L82 90" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="20" r="10" fill="#fff" stroke="currentColor" stroke-width="3"/><path d="M38 15 Q50 3 62 15 L68 16" fill="currentColor"/><path d="M40 42 L22 30 L14 14" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="13" cy="11" r="4" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M60 42 L78 50" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="46" cy="21" r="1.6" fill="currentColor"/><path d="M45 27 Q50 30 55 27" fill="none" stroke="currentColor" stroke-width="2"/>'
  };
  function bkCart(c, D, role, s) {
    var box = h('div', 'wbk-cx' + (s.cap ? ' cap-' + s.cap : '') + (s.capOnly ? ' only' : ''));
    var fig = h('div', 'fig'); fig.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet">' + ((role === 'p') !== !!s.alt ? FIG.pitch : FIG.bat) + '</svg>'; if (s.fc) fig.style.color = col(s.fc);
    var cap = h('p', 'cap', cartFact(c, D, role, s.alt ? 1 : 0)); if (s.cc) cap.style.color = col(s.cc); if (s.cbg) cap.style.background = col(s.cbg);
    if (s.capOnly) { box.appendChild(cap); return box; }
    if (s.cap === 'none') { box.appendChild(fig); return box; }
    if (s.cap === 'bottom' || s.cap === 'right') { box.appendChild(fig); box.appendChild(cap); } else { box.appendChild(cap); box.appendChild(fig); }
    return box;
  }
  function bkNum(t, s) {   // the card's number: in a baseball, a box, a tab, plain
    var n = h('div', 'wbk-no ' + (s.sh || 'plain'));
    if (s.tag) n.appendChild(h('small', '', s.tag));
    var b = h('b', '', t); n.appendChild(b);
    if (s.sh === 'ball' || s.sh === 'bball') n.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="' + (s.sh === 'bball' ? (s.bc ? col(s.bc) : '#1b1b1b') : (s.bc ? col(s.bc) : '#fbf8ef')) + '" stroke="' + (s.ring ? col(s.ring) : '#1b1b1b') + '" stroke-width="3"/><path d="M14 22 Q34 50 14 78 M86 22 Q66 50 86 78" fill="none" stroke="' + (s.st ? col(s.st) : '#c8352b') + '" stroke-width="2.4" stroke-dasharray="3 3.4"/></svg>');
    return n;
  }
  function bkLogo(c, s, bw, bh) {   // the team's mark, or (ring) the mark in a ring with the city over it and the nickname under it
    if (!s.ring) return logoEl(c, s, bw, bh);
    var d = h('div', 'wbk-ring'), sy = c.sy || (c.year ? c.year - 1 : 0), ct = teamAs(c.tc, sy, 'city').toUpperCase(), nk = teamAs(c.tc, sy, 'nick').toUpperCase(), r = s.ring;
    d.innerHTML = '<svg viewBox="0 0 100 100"><defs><path id="wt" d="M14 50 A36 36 0 0 1 86 50"/><path id="wb" d="M10 50 A40 40 0 0 0 90 50"/></defs><circle cx="50" cy="50" r="47" fill="none" stroke="' + col(r.c1) + '" stroke-width="2.6"/><circle cx="50" cy="50" r="29" fill="none" stroke="' + col(r.c1) + '" stroke-width="1.4"/>' +
      '<text font-family="Wax Heavy" font-size="13" fill="' + col(r.c2) + '" text-anchor="middle"><textPath href="#wt" startOffset="50%">' + esc(ct) + '</textPath></text><text font-family="Wax Heavy" font-size="13" fill="' + col(r.c1) + '" text-anchor="middle"><textPath href="#wb" startOffset="50%">' + esc(nk) + '</textPath></text></svg>';
    var lg = logoEl(c, { kind: s.kind || 'primary' }, bw * .5, bh * .5); lg.style.left = '25%'; lg.style.top = '25%'; lg.style.width = '50%'; lg.style.height = '50%'; d.appendChild(lg);
    return d;
  }
  function bkMark(mk, y, s) {   // the maker's own mark on a back
    var n = h('div', 'wbk-mk');
    if (mk === 'topps' && root.WaxToppsMark) { n.innerHTML = root.WaxToppsMark(col(s.c || '#1b1b1b'), s.line ? [[col(s.line), s.lw || 1.2]] : [], { r: s.r }); n.classList.add('svg'); }
    else { var M = Wd() && Wd().MAKERS[mk]; n.appendChild(h('span', '', s.t || (M ? M.mk : mk))); }
    return n;
  }
  function bkPhoto(c, o, s) {
    var n = h('div', 'wbk-ph'), im = h('img'); im.alt = ''; im.decoding = 'async'; im.draggable = false;
    var k = o.art || artFor(c); if (k) im.src = artSrc(k, true);
    n.appendChild(im);
    var ru = !o.art && realPhoto(c, 480, true); if (ru) swapIn(im, ru.then(function (u) { return u || realPhoto(c, 480); }));
    if (s.f) im.style.filter = PFILT[s.f] || s.f;
    return n;
  }
  function backDesign(c, o, B) {
    var spec = B.s, mk = B.mk;
    if (spec.nmax) o = Object.assign({}, o, { nmax: spec.nmax });
    var d = h('div', 'wxb wxb-t wbk wbk-' + mk + (spec.hz ? ' wbk-side' : ''));
    d.dataset.mk = mk; d.dataset.yr = c.year || ''; d.dataset.bk = B.key;
    paintColors(d, colors(c)); sizeOf(d, o);
    d.style.setProperty('--bst', col(spec.st || '#c9c1ad'));
    d.style.background = col(spec.st || '#c9c1ad');
    d.style.color = col(spec.ink || '#1b1b1b');
    if (spec.font) d.style.fontFamily = BKF[spec.font] || spec.font;
    var host = d;
    if (spec.hz) { host = h('div', 'wxt-hz wbk-hz'); host.style.background = 'transparent'; d.appendChild(host); }
    var e = E(), pl = c.pid && e && e.byId ? e.byId(c.pid) : null, role = c.role === 'p' ? 'p' : 'h';
    d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Back of ' + (c.name || 'the card') + (c.year ? ', ' + c.year : ''));
    var dyn = [], boxes = [];
    (spec.B || []).forEach(function (l) {
      var t = l[0], s = l[5] || {}, n = null;
      if (s.role && s.role !== role) return;
      if (t === 'box') { n = h('i', 'wbk-box'); boxes.push({ l: l, n: n }); }
      else if (t === 'tx') {
        n = h('div', 'wbk-tx' + (s.wrap ? ' wrap' : ' wxt-tx'));
        var sp = h('span', ''); n.appendChild(sp);
        if (s.wrap) n.classList.add('va-' + (s.va || 't'));
        else { n.style.justifyContent = s.al === 'c' ? 'center' : s.al === 'r' ? 'flex-end' : 'flex-start'; if (s.al === 'c') sp.style.transformOrigin = 'center center'; else if (s.al === 'r') sp.style.transformOrigin = 'right center'; }
        if (/\{(NO|LG|GIVEN|FMI|ROLE\w*)\}/.test(s.t || '') || s.dyn) dyn.push({ l: l, n: n, sp: sp });
        else sp.textContent = bkWords(s.t || '', c, null, o, s);
        if (s.drop) sp.classList.add('drop');
      }
      else if (t === 'lg') n = bkLogo(c, s, l[3], l[4]);
      else if (t === 'mk') n = bkMark(mk, c.year, s);
      else if (t === 'ph') n = bkPhoto(c, o, s);
      else if (t === 'sg') {
        n = h('div', 'wbk-sg'); var SG = root.WaxSigs, su = c.pid && SG && SG.url(c.pid), hd2 = sigHand(c);
        if (su) { var im3 = h('i', 'wxt-sgi'); im3.style.webkitMaskImage = im3.style.maskImage = 'url("' + su + '")'; n.appendChild(im3); }
        else if (c.name && !c.kid) { var sp3 = h('span', '', c.name); sp3.style.fontFamily = hd2.f; n.style.fontSize = (l[4] * .7 * hd2.z).toFixed(2) + 'cqw'; n.appendChild(sp3); n.style.transform = 'rotate(' + hd2.r + 'deg)'; }
      }
      else if (t === 'cut') { if (spec.cutSrc) return; n = h('div', 'wbk-cut'); }
      else if (t === 'spl') { n = h('div', 'wbk-tbl wbk-spl'); dyn.push({ l: l, n: n }); }
      else { n = h('div', 'wbk-' + t); dyn.push({ l: l, n: n }); }
      place(n, l[1], l[2], l[3], l[4]); bkStyle(n, s);
      if (s.cls && t !== 'tbl' && t !== 'two' && t !== 'spl') s.cls.split(' ').forEach(function (k) { n.classList.add(k); });
      if (s.z) { n.dataset.z = s.z; if (t === 'tbl' || t === 'two' || t === 'spl') n.dataset.zmax = s.z; }
      host.appendChild(n);
    });
    var upto = c.sy || (c.year ? c.year - 1 : 0);
    function fill(D) {
      if (!D) {   // until his file comes: mlb.json's season lines
        var L = pl && e.seasons ? e.seasons(pl, role).filter(function (s) { return !upto || s.y <= upto; }) : [];
        D = { rows: L.map(function (s) { var o2 = Object.assign({ r: 0, cs: 0, cg: 0, sho: 0, hbp: 0 }, s); o2.ld = {}; return o2; }), role: role, upto: upto, given: '', ht: 0, wt: 0, bt: pl ? pl.bt : '', born: '', place: '', debut: '', drafted: [], acquired: null, gwrbi: 0, gwCareer: 0, highlights: [], number: 0 };
        D.pending = true;
      }
      // the number is the one his card has in the set's checklist (his back file's no); a player the checklist doesn't
      // have, a set with no checklist read (WaxBacks.noChecklist) and a back still waiting for his file print none, rather
      // than a number made up that may be another player's card
      var noNo = !D.number && !o.number, gone = [];
      dyn.forEach(function (q) {
        var t = q.l[0], s = q.l[5] || {}, n = q.n;
        if (t === 'tx') {
          // a line that is the number alone ('No. 17') goes; a line with the number and more ('{NO}. {NAME}') keeps the rest
          var tt = s.t || '', rest = noNo && /\{NO\}/.test(tt) ? tt.replace(/(No\.?\s*)?\{NO\}\.?\s*/, '') : tt, nx = noNo && /\{NO\}/.test(tt) && !/\{[A-Z]/.test(rest);
          n.style.display = nx ? 'none' : ''; if (nx) gone.push(q.l); else q.sp.textContent = bkWords(rest, c, D, o, s); return;
        }
        n.textContent = '';
        if (t === 'num') { n.style.display = noNo ? 'none' : ''; if (!noNo) n.appendChild(bkNum(bkWords('{NO}', c, D, o, s), s)); else gone.push(q.l); n.className = 'wbk-num'; return; }
        if (t === 'bio') {
          (s.L || []).forEach(function (line) {
            var p = h('p'), any = false;
            line.forEach(function (f) {
              var v = bioVal(f[1], c, D, pl, s, o); if (!v) return; any = true;
              var sp = h('span', 'f');
              if (f[0]) { var lb = h('b', 'lb', f[0]); if (s.lc) lb.style.color = col(s.lc); sp.appendChild(lb); sp.appendChild(document.createTextNode(s.sep != null ? s.sep : ' ')); }
              if (/\u2009lb\.$/.test(v)) { sp.appendChild(document.createTextNode(v.replace(/ \u2009lb\.$/, ' '))); sp.appendChild(h('span', 'lc', 'lb.')); } else sp.appendChild(document.createTextNode(v)); p.appendChild(sp);
            });
            if (any) n.appendChild(p);
          });
          return;
        }
        if (t === 'tbl') { if (!D.rows.length) return; var tbx = n; if (s.turn) { tbx = h('div', 'wbk-rot'); tbx.style.width = q.l[4] + 'cqw'; tbx.style.height = q.l[3] + 'cqw'; tbx.style.transform = 'translateX(' + q.l[3] + 'cqw) rotate(90deg)'; n.appendChild(tbx); } var tbl = bkTable(D.rows, role, spec, s); tbx.appendChild(tbl);
          if (s.gw && role === 'h' && upto >= 1980 && upto <= 1988) { var gr = h('tr', 'gw'), gc = h('td', '', 'GW-RBI (' + upto + '): ' + (D.gwrbi || 0) + '\u2003\u2003GW-RBI (CAREER): ' + (D.gwCareer || 0)); gc.colSpan = 40; gr.appendChild(gc); (tbl.tFoot || tbl).appendChild(gr); tbl.dataset.rows = +tbl.dataset.rows + 1; }
          return; }
        if (t === 'two') { if (D.rows.length) n.appendChild(bkTwo(D, role, spec, s, c)); return; }
        if (t === 'spl') { n.appendChild(bkSplit(c, D, role, spec, s)); return; }
        if (t === 'hl') { var hb = bkHl(D, s, c); if (s.head) n.appendChild(h('h4', '', s.head)); if (hb) n.appendChild(hb); else if (s.alt === 'story') { var F0 = storyFacts(c, D, role); if (F0.length) n.appendChild(h('p', '', F0[0])); } return; }
        if (t === 'blurb') { if (s.noSplit && D.splits && D.splits[role === 'p' ? 'p' : 'b']) return; var F = storyFacts(c, D, role).slice(0, s.n || 4); var p = h('p'); if (s.lead) p.appendChild(h('b', 'st', s.lead + ' ')); p.appendChild(document.createTextNode(F.join(s.join || ' '))); n.appendChild(p); return; }
        if (t === 'cart') { n.appendChild(bkCart(c, D, role, s)); return; }
        if (t === 'gw') {
          if (role !== 'h' || !(upto >= 1980 && upto <= 1988)) return;
          n.appendChild(h('span', '', 'GW-RBI (' + upto + '): ' + (D.gwrbi || 0))); n.appendChild(h('span', '', 'GW-RBI (CAREER): ' + (D.gwCareer || 0))); return;
        }
        if (t === 'ad') { n.appendChild(h('p', '', bkWords(s.t || '', c, D, o, s))); return; }
      });
      // the small plate printed for the number goes with it (a box round the number, not much larger than it)
      boxes.forEach(function (b) {
        var L = b.l, off = gone.some(function (g) {
          var cx = g[1] + g[3] / 2, cy = g[2] + g[4] / 2;
          return cx > L[1] && cx < L[1] + L[3] && cy > L[2] && cy < L[2] + L[4] && L[3] <= g[3] * 1.8 + 4 && L[4] <= g[4] * 1.8 + 4;
        });
        b.n.style.display = off ? 'none' : '';
      });
      d.classList.toggle('wbk-wait', !!D.pending);
    }
    var have = pl ? backOf(pl.id) : null;
    fill(have ? backData(c, have) : null);
    if (pl && have === undefined) backLoad(pl.id).then(function (a) { if (a) { fill(backData(c, a)); if (d.isConnected) fitOne(d); } });
    if (spec.tex) [].concat(spec.tex).forEach(function (tx) { d.appendChild(h('i', 'wxt-tex ' + tx)); });
    d.appendChild(h('i', 'wxc-fx'));
    watch(d);
    return d;
  }
  // the record fitted to its box by its type size (and set condensed, as the cards were, before anything is cut)
  function fitBack(card) {
    card.querySelectorAll('.wbk-tbl, .wbk-two').forEach(function (b0) {
      var t = b0.querySelector('table'); if (!t) return;
      var b = b0.querySelector('.wbk-rot') || b0, bw = b.clientWidth, bh = b.clientHeight; if (!bw || !bh) return;
      t.style.transform = ''; t.style.width = '';
      var n = +t.dataset.rows || 1, lh = parseFloat(getComputedStyle(t).lineHeight) / (parseFloat(getComputedStyle(t).fontSize) || 1) || 1.15;
      var cw = card.clientWidth / 100, zmax = parseFloat(b0.dataset.zmax) || 3.4;
      var z = Math.min(zmax * cw, bh / (n * lh + .3));
      t.style.fontSize = z + 'px';
      t.querySelectorAll('td.lab').forEach(function (td) { td.style.paddingRight = ''; var sp = td.firstChild, d = sp.offsetWidth + 6 - td.clientWidth; if (d > 0) td.style.paddingRight = d + 'px'; });
      for (var k = 0; k < 4 && t.offsetHeight > bh + .5; k++) { z *= bh / t.offsetHeight; t.style.fontSize = z + 'px'; }
      var tw = t.scrollWidth;
      if (tw > bw + .5) {
        var sx = bw / tw;
        if (sx < .72) { z *= sx / .72; t.style.fontSize = z + 'px'; tw = t.scrollWidth; sx = Math.min(1, bw / tw); }
        t.style.width = tw + 'px'; t.style.transform = 'scaleX(' + sx.toFixed(4) + ')';
      } else t.style.width = '100%';
    });
    card.querySelectorAll('.wbk-tx.wrap, .wbk-blurb, .wbk-hl, .wbk-bio, .wbk-cx .cap, .wbk-ad').forEach(function (b) {
      b.style.fontSize = b.dataset.z ? b.dataset.z + 'cqw' : ''; var z = parseFloat(getComputedStyle(b).fontSize); if (!b.clientHeight || !z) return;
      var over = function () { if (b.scrollHeight > b.clientHeight + .5 || b.scrollWidth > b.clientWidth + .5) return true; return [].some.call(b.querySelectorAll('.f'), function (f) { return f.offsetParent === b && (f.offsetLeft < -.5 || f.offsetLeft + f.offsetWidth > b.clientWidth + .5); }); };
      for (var k = 0; k < 14 && over() && z > 3; k++) { z *= .92; b.style.fontSize = z + 'px'; }
      if (/\b(wbk-blurb|wbk-hl|wbk-bio|wbk-ad|cap)\b/.test(b.className)) {   // a short story set larger, as the cards did, to fill its box
        for (var g = 0, z0 = z; g < 8; g++) { var z1 = z * 1.06; if (z1 > z0 * 1.7) break; b.style.fontSize = z1 + 'px'; if (over()) { b.style.fontSize = z + 'px'; break; } z = z1; }
      }
    });
  }

  function back(c, o) {
    c = c || {}; o = o || {};
    var BB = !o.style && !c.kid && !(c.kind && c.kind !== 'player') && WB() ? WB().spec(c) : null;
    if (BB) return backDesign(c, o, BB);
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
      // a maker's real set: no number made up where his checklist has none (or his back file hasn't come yet)
      num.style.display = bs && !o.number && !(D && D.number) ? 'none' : '';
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
    var ft = h('div', 'wxb-ft'); ft.appendChild(h('span', '', c.year ? String(c.year) : '')); ft.appendChild(h('span', '', M ? M.name + (FR ? ', imprimé au Canada' : '') : 'Printed for Rook & Rally'));
    d.appendChild(ft);
    d.appendChild(h('i', 'wxc-fx'));
    watch(d);
    return d;
  }

  // ── Names that run long are set condensed, as card makers did, never cut ───────────────────────────────────
  var RO = null;
  function fitOne(card) {
    if (card.classList && card.classList.contains('wbk')) fitBack(card);
    card.querySelectorAll('.wxc-ln,.wxc-fn,.wxc-tm,.wxb-name,.wxt-tx > span,.wxt-mk > span,.wxt-sg > span,.wxt-lg.txt > span').forEach(function (n) {
      // finish.js's foil copy of a line of words lies exactly over it: it takes the line's own fit
      var tc = n.parentNode.classList && n.parentNode.classList.contains('wxf-tc') && n.parentNode.previousElementSibling, os = tc && tc.querySelector(':scope > span');
      if (os) { n.style.transform = os.style.transform; n.style.letterSpacing = os.style.letterSpacing; n.style.fontSize = os.style.fontSize; n.style.marginRight = os.style.marginRight; return; }
      if (n.__fs0 == null) n.__fs0 = n.style.fontSize; n.style.transform = ''; n.style.letterSpacing = ''; n.style.fontSize = n.__fs0;
      if (n.parentNode.dataset && n.parentNode.dataset.jw) {   // spread a short word across its box
        n.style.marginRight = '';
        var bw = n.parentNode.clientWidth, nw = n.scrollWidth, nc = Array.from(n.textContent).length;
        if (bw && nw && nc > 1 && nw < bw - .5) { var gap = (bw - nw) / (nc - 1); n.style.letterSpacing = gap.toFixed(2) + 'px'; n.style.marginRight = (-gap).toFixed(2) + 'px'; return; }
      }
      var box = n.parentNode.clientWidth, w = n.scrollWidth;
      if (!box || !w) return;
      var ps = getComputedStyle(n.parentNode), room = box - (parseFloat(getComputedStyle(n).marginLeft) || 0) - (parseFloat(getComputedStyle(n).marginRight) || 0) - (parseFloat(ps.paddingLeft) || 0) - (parseFloat(ps.paddingRight) || 0);
      // the team's name standing in for its mark, in a box too small for it: its initials, as a cap would print them
      if (n.parentNode.classList.contains('txt') && n.parentNode.classList.contains('wxt-lg') && room / w < .6 && !n.dataset.full) {
        var wds = n.textContent.trim().split(/\s+/);
        n.dataset.full = 1; n.textContent = wds.map(function (x) { return x.charAt(0); }).join(''); w = n.scrollWidth;
      }
      if (w <= room + .5) return;
      // as the printers did with a long name: the letters closed up first, then set a size smaller (never under 9px),
      // and only then condensed
      var cs = getComputedStyle(n), ls = parseFloat(cs.letterSpacing) || 0, nc2 = Array.from(n.textContent).length;
      if (ls > 0 && nc2 > 1) { n.style.letterSpacing = Math.max(0, ls - (w - room) / nc2).toFixed(2) + 'px'; w = n.scrollWidth; }
      if (w > room + .5 && room / w < .8) {
        var fs = parseFloat(cs.fontSize) || 0, f = fs ? Math.min(1, Math.max(.76, 9 / fs, room / w / .8)) : 1;
        if (f < .99) { n.style.fontSize = (fs * f).toFixed(2) + 'px'; w = n.scrollWidth; }
      }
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
  root.WaxCard = { face: fin(face, 'front'), back: fin(back, 'back'), backData: function (c) { var pl = c && c.pid && E() && E().byId ? E().byId(c.pid) : null; return pl ? backLoad(pl.id).then(function (a) { return backData(c, a); }) : Promise.resolve(null); }, makerOf: function (c) { return Wd() ? Wd().makerOf(c) : ''; }, numbers: function (pid) { return backLoad(pid).then(function (a) { return a && a.no || {}; }, function () { return {}; }); }, fullTeam: fullTeam, cut: cutGet, cutLog: CUT.log, artFor: artFor, styleFor: styleFor, colors: colors, fit: fit, STYLES: STYLES, TEAM: TEAM, artSrc: artSrc };
})(this);
