'use strict';
// The Topps logo as each year's cards printed it on the front (Topps / Fanatics Collectibles' permission, 2026-11-28),
// drawn as SVG from real cards of that year. WaxToppsLogo[year] = '<svg viewBox=...>...</svg>'; cardface.js puts it in
// the design's maker box (designs.js K(...)). A year not listed keeps the plain "Topps" lettering.
(function (root) {
  root.WaxToppsLogo = {};
})(typeof window !== 'undefined' ? window : globalThis);
