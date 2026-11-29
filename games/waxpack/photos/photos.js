'use strict';
// Real photographs of the players (WaxPhotos): the lead picture of each player's Wikipedia article where it is on
// Wikimedia Commons, so freely licensed (index.json, built by scripts/build-waxpack-photos.js). The device loads the
// picture from Wikimedia when a card is drawn and the browser keeps it; a player with none keeps the game's painting.
// index.json: {v, p: {pid: "a/ab/File.jpg|width|year;a/ab/Other.jpg|0|year;..."}}: the article's lead photo, then up to
// four more of its photos, each with the year its file name gives (0 when it gives none). A card shows the photo nearest
// its season, and a design's second picture (an inset, an action shot) the next nearest, never the same photo twice.
// Credit: each picture's page on Commons.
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
  function url(e, want) {
    var parts = e.split('|'), path = parts[0], w = +parts[1] || 0, file = path.slice(path.lastIndexOf('/') + 1);
    var step = STEPS.filter(function (s) { return s >= want; })[0] || 960;
    if (w && w <= step) return 'https://upload.wikimedia.org/wikipedia/commons/' + path;
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + path + '/' + step + 'px-' + file + (/\.(tiff?|pdf|webm)$/i.test(file) ? '.jpg' : '');
  }
  // the photos in order for a season: the nearest year first (a photo with no year counts as far off but ahead of
  // nothing; the lead photo wins a tie)
  // A photo from far outside the player's playing years (a retired player at a ceremony, a manager) is never used: a
  // photo dated outside them by more than a few years is left out, and one with no date only for a career that ended
  // before 1950 (old photos are of the playing days) or after 2005 (most photos on Commons are from games)
  var NOTMAN = /([_\W]jersey|autograph|signed|plaque|statue|sculpture|[_\W]grave[_.(]|[_\W]tomb[_.(]|headstone|memorial|mural|bobblehead|cartoon|card[_\W]back|glove(\.|_\()|logo|baseball[_\W]bat[_.])/i;
  function order(v, sy) {
    var y0 = 0, y1 = 0, m = /^(\d{4})-(\d{4})~/.exec(v); if (m) { y0 = +m[1]; y1 = +m[2]; v = v.slice(m[0].length); }
    var L = v.split(';').map(function (e, i) { var y = +e.split('|')[2] || 0; return { e: e, i: i, d: !sy ? i : y ? Math.abs(y - sy) : 30 + i }; });
    // never a picture of a thing in place of the man: a jersey, a signed ball, a card, a plaque, a statue, a grave
    L = L.filter(function (o) { return !NOTMAN.test(decodeURIComponent(o.e.split('|')[0].split('/').pop())); });
    if (y1) L = L.filter(function (o) { var y = +o.e.split('|')[2] || 0; return y ? y >= y0 - 3 && y <= y1 + 2 : (y1 < 1950 || y1 >= 2005); });
    return L.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
  }
  function make(v, want, alt, sy) {
    if (!v) return null;
    var L = order(v, sy), e = alt ? (L[1] || null) : L[0];   // a second picture only where there is a second photo
    return e ? url(e.e, want) : null;
  }
  root.WaxPhotos = {
    // a promise of the picture's address for a player, or null
    get: function (pid, want, alt, sy) { return load().then(function (I) { return make(I[pid], want || 500, alt, sy); }); },
    has: function (pid) { return !!(IDX && IDX[pid]); },
    page: function (pid) { if (!IDX || !IDX[pid]) return null; var p = IDX[pid].replace(/^\d{4}-\d{4}~/, '').split(';')[0].split('|')[0]; return 'https://commons.wikimedia.org/wiki/File:' + p.slice(p.lastIndexOf('/') + 1); },
    load: load
  };
  load();
})(window);
