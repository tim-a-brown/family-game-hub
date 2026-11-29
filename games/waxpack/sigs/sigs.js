'use strict';
// Players' real signatures (WaxSigs), drawn on the cards where a design prints a facsimile signature. Each picture is an
// ink mask (black, its darkness as opacity, cropped to the ink, 140px tall) in sigs/<pid>.webp, made from a signature on
// Wikimedia Commons by the scratchpad's wxsigpy/mask.py; the card colors it in the set's own ink. Sources, all public
// domain or CC0 on Commons: Charles Comiskey, Joe DiMaggio (CC0, Wcamp9), Hank Greenberg, Shoeless Joe Jackson, Mickey
// Mantle, Christy Mathewson, Albert Spalding, John K. Tener (from "Pennsylvania at Gettysburg", 1904).
// A player with none signs in one of seven handwriting faces, chosen for him (cardface.js `sigHand`).
(function (root) {
  var HAS = { 'comiskey-charlie-1882': 1, 'dimaggio-joe-1936': 1, 'greenberg-hank-1930': 1, 'jackson-shoelessjoe-1908': 1,
    'mantle-mickey-1951': 1, 'mathewson-christy-1900': 1, 'spalding-al-1871': 1, 'tener-john-1885': 1 };
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/sigs\/sigs\.js.*$/, '') : '/games/waxpack/'; })();
  root.WaxSigs = { has: function (pid) { return !!HAS[pid]; }, url: function (pid) { return HAS[pid] ? BASE + 'sigs/' + pid + '.webp' : null; } };
})(typeof window !== 'undefined' ? window : globalThis);
