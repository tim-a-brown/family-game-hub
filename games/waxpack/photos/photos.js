'use strict';
// Real photographs of the players (WaxPhotos), from four places (index.json, built by scripts/build-waxpack-photos.js
// for Wikimedia Commons and scripts/build-waxpack-photos-mlb.js for the rest). The device loads the picture when a card
// is drawn and the browser keeps it; a player with none keeps the game's painting.
// index.json: {v, p: {pid: "1954-1976~entry;entry;..."}}: the player's years in the majors, then his photos:
//   a/ab/File.jpg|width|year   a photo on Wikimedia Commons (the Wikipedia article's lead photo first, then up to four
//                              more of its photos), with the year its file name gives (0 when it gives none)
//   m:121578                   MLB's headshot of the man (img.mlbstatic.com, by his MLBAM id)
//   b:1/120cf380_sabr          a photo on his Baseball-Reference page (SABR's, Davis's...: small, about 120 by 180)
//   l:ggbain/26800/26800v      a Bain News Service photo (about 1910 to 1925) at the Library of Congress, by its file
//   a:121578                   MLB's action photo of him (a wide picture; cut to the card's shape round its middle)
//   n:121578                   MLB's minor league headshot (only for players of the last ten years: for an older man
//                              it is a coach's photo)
// The order for a card: a Commons photo dated within a few years of the card's season (a game photo of that era), then
// MLB's headshot, then Baseball-Reference's, then any other Commons photo, then MLB's action photo and the minor league
// headshot. A design's second picture (an inset, an action shot) is another photo, of another kind where there is one.
(function (root) {
  var IDX = null, WAIT = null;
  function load() {
    if (IDX || WAIT) return WAIT || Promise.resolve(IDX);
    WAIT = fetch(BASE + 'photos/index.json').then(function (r) { return r.ok ? r.json() : { p: {} }; })
      .then(function (j) { IDX = j.p || {}; return IDX; }).catch(function () { IDX = {}; return IDX; });
    return WAIT;
  }
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/photos\/photos\.js.*$/, '') : '/games/waxpack/'; })();
  var STEPS = [330, 500, 960];
  var MLB = 'https://img.mlbstatic.com/mlb-photos/image/upload/', BR = 'https://www.baseball-reference.com/req/202610290/images/headshots/';
  function kindOf(e) { var m = /^([mabnl]):/.exec(e); return m ? m[1] : 'c'; }
  function url(e, want) {
    var step = STEPS.filter(function (s) { return s >= want; })[0] || 960, k = kindOf(e), id = e.slice(2);
    if (k === 'm') return MLB + 'w_' + Math.min(step, 640) + ',q_auto:best/v1/people/' + id + '/headshot/67/current';
    if (k === 'n') return MLB + 'w_' + Math.min(step, 640) + ',q_auto:best/v1/people/' + id + '/headshot/milb/current';
    if (k === 'a') return MLB + 'c_fill,g_center,w_' + step + ',h_' + Math.round(step * 1.3) + ',q_auto:best/v1/people/' + id + '/action/hero/current';
    if (k === 'b') return BR + id + '.jpg';
    if (k === 'l') return 'https://tile.loc.gov/storage-services/service/pnp/' + (step <= 500 ? id.replace(/v$/, 'r') : id) + '.jpg';
    var parts = e.split('|'), path = parts[0], w = +parts[1] || 0, file = path.slice(path.lastIndexOf('/') + 1);
    if (w && w <= step) return 'https://upload.wikimedia.org/wikipedia/commons/' + path;
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + path + '/' + step + 'px-' + file + (/\.(tiff?|pdf|webm)$/i.test(file) ? '.jpg' : '');
  }
  // A Commons photo from far outside the player's playing years (a retired player at a ceremony, a manager) is never
  // used: one dated outside them by more than a few years is left out, and one with no date only for a career that
  // ended before 1950 (old photos are of the playing days) or after 2005 (most photos on Commons are from games).
  // Never a picture of a thing in place of the man: a jersey, a signed ball, a card, a plaque, a statue, a grave.
  var NOTMAN = /([_\W]jersey|autograph|signed|plaque|statue|sculpture|[_\W]grave[_.(]|[_\W]tomb[_.(]|headstone|memorial|mural|bobblehead|cartoon|card[_\W]back|glove(\.|_\()|logo|baseball[_\W]bat[_.])/i;
  var RANK = { m: 1, l: 2, b: 2.5, c: 3, a: 4, n: 5 };   // after the Commons photos near the season (0)
  function order(v, sy) {
    var y0 = 0, y1 = 0, m = /^(\d{4})-(\d{4})~/.exec(v); if (m) { y0 = +m[1]; y1 = +m[2]; v = v.slice(m[0].length); }
    var L = v.split(';').map(function (e, i) {
      var k = kindOf(e), y = k === 'c' ? +e.split('|')[2] || 0 : 0;
      return { e: e, i: i, k: k, y: y, d: !sy ? i : y ? Math.abs(y - sy) : 30 + i };
    });
    L = L.filter(function (o) {
      if (o.k !== 'c') return true;
      if (NOTMAN.test(decodeURIComponent(o.e.split('|')[0].split('/').pop()))) return false;
      return !y1 || (o.y ? o.y >= y0 - 3 && o.y <= y1 + 2 : (y1 < 1950 || y1 >= 2005));
    });
    L.forEach(function (o) { o.r = o.k !== 'c' ? RANK[o.k] : (sy ? (o.y && o.d <= 3 ? 0 : 3) : (o.i === 0 ? 0 : 3)); });
    return L.sort(function (a, b) { return a.r - b.r || (a.k === 'c' ? a.d - b.d : 0) || a.i - b.i; });
  }
  function pick(v, alt, sy) {
    var L = order(v, sy); if (!L.length) return null;
    if (!alt) return L[0];
    // a second picture only where there is a second photo: of another kind than the first where one is had
    for (var i = 1; i < L.length; i++) if (L[i].k !== L[0].k) return L[i];
    return L[1] || null;
  }
  function make(v, want, alt, sy) { if (!v) return null; var o = pick(v, alt, sy); return o ? url(o.e, want) : null; }
  root.WaxPhotos = {
    // a promise of the picture's address for a player, or null
    get: function (pid, want, alt, sy) { return load().then(function (I) { return make(I[pid], want || 500, alt, sy); }); },
    has: function (pid) { return !!(IDX && IDX[pid]); },
    // what kind of picture an address is: 'head' for a tight studio headshot (MLB's, Baseball-Reference's), else ''
    kind: function (u) { return /mlbstatic\.com\/.*\/headshot\/|baseball-reference\.com\/.*\/headshots\//.test(u || '') ? 'head' : ''; },
    // where the picture for a card comes from (its page), for credit
    page: function (pid, sy) {
      var o = IDX && IDX[pid] && pick(IDX[pid], false, sy); if (!o) return null;
      if (o.k === 'm' || o.k === 'a' || o.k === 'n') return 'https://www.mlb.com/player/' + o.e.slice(2);
      if (o.k === 'b') return url(o.e, 0);
      if (o.k === 'l') return url(o.e, 960);
      var p = o.e.split('|')[0]; return 'https://commons.wikimedia.org/wiki/File:' + p.slice(p.lastIndexOf('/') + 1);
    },
    load: load
  };
  load();
})(window);
