'use strict';
// Wax Pack's licensed-content switch (WaxLic). Tim, 2026-11-29: the family app uses content licensed for personal use
// only; a version for sale "would rely on open source things first and the mechanisms of the game and mostly rely on
// players to scan their own cards in until rights can be obtained later". Everything that needs permission reads this
// one switch, so a build for sale is the same code with it off (and the licensed files left out of the package: see
// games/waxpack/SOURCES.md, the source ledger).
//   on (default, the family app): real card designs and backs, maker logos, team marks, finishes by set, MLB and
//     Baseball-Reference photos.
//   off (a build for sale, or ?lic=0 / localStorage waxpack_lic '0' to try it): the six original designs and the
//     game's own back, team names as lettering, Commons, Library of Congress, Flickr (CC BY, BY-SA, CC0, public domain) and Spalding and Reach guide photos only (with credit), the player's
//     own scans. Stats, highlights and the game are the same either way.
// A build for sale sets window.WAX_OPEN_BUILD = true before this file. Loaded first; licensed.end() runs after the
// licensed files and unhooks them when off.
(function (root) {
  var on = true;
  try { if (root.WAX_OPEN_BUILD) on = false; else if (/[?&]lic=0\b/.test(location.search)) on = false; else if (localStorage.getItem('waxpack_lic') === '0') on = false; } catch (e) {}
  // what each kind of content is, and whether this build may show it
  // flickr: CC BY, CC BY-SA, CC0 and public domain photos (credited); guides: photos cut from the public domain
  // Spalding and Reach guides
  var OPEN = { stats: 1, highlights: 1, game: 1, original: 1, commons: 1, loc: 1, flickr: 1, guides: 1, scan: 1 };
  root.WaxLic = {
    on: on,
    ok: function (kind) { return on || !!OPEN[kind]; },
    // after the licensed files have loaded: with the switch off, they are unhooked, so every reader falls back
    end: function () {
      if (on) return;
      ['WaxDesigns', 'WaxBacks', 'WaxLogos', 'WaxToppsMark', 'WaxMakerLogos', 'WaxASR', 'WaxSigs', 'WaxHeads38'].forEach(function (k) { try { root[k] = undefined; } catch (e) {} });
    }
  };
})(window);
