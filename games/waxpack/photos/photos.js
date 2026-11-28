'use strict';
// Real photographs of the players (WaxPhotos): the lead picture of each player's Wikipedia article where it is on
// Wikimedia Commons, so freely licensed (index.json, built by scripts/build-waxpack-photos.js). The device loads the
// picture from Wikimedia when a card is drawn and the browser keeps it; a player with none keeps the game's painting.
// index.json: {v, p: {pid: "a/ab/File_name.jpg|width"}}; credit: each picture's page on Commons.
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
  function make(v, want) {
    if (!v) return null;
    var k = v.lastIndexOf('|'), path = v.slice(0, k), w = +v.slice(k + 1) || 0, file = path.slice(path.lastIndexOf('/') + 1);
    var step = STEPS.filter(function (s) { return s >= want; })[0] || 960;
    if (w && w <= step) return 'https://upload.wikimedia.org/wikipedia/commons/' + path;
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + path + '/' + step + 'px-' + file + (/\.(tiff?|pdf|webm)$/i.test(file) ? '.jpg' : '');
  }
  root.WaxPhotos = {
    // a promise of the picture's address for a player, or null
    get: function (pid, want) { return load().then(function (I) { return make(I[pid], want || 500); }); },
    has: function (pid) { return !!(IDX && IDX[pid]); },
    page: function (pid) { if (!IDX || !IDX[pid]) return null; var v = IDX[pid], f = v.slice(v.lastIndexOf('/', v.lastIndexOf('|')) + 1, v.lastIndexOf('|')); return 'https://commons.wikimedia.org/wiki/File:' + f; },
    load: load
  };
  load();
})(window);
