// Writes games/flashcards/usmap.js: every state as an SVG path on one map of the US, for the ready-made
// US states and capitals flashcards (drawn on the device, so no picture has to be fetched).
// Run in a folder with: npm i us-atlas@3 topojson-client topojson-simplify d3-geo
const topo = require('topojson-client'), simp = require('topojson-simplify'), d3 = require('d3-geo'), fs = require('fs'), path = require('path');
let us = require('us-atlas/states-albers-10m.json');
us = simp.simplify(simp.presimplify(us), 5);
const geo = d3.geoPath(d3.geoIdentity()).digits(0), out = {};
for (const f of topo.feature(us, us.objects.states).features) {
  if (f.properties.name === 'District of Columbia') continue;
  const b = geo.bounds(f), c = geo.centroid(f);
  out[f.properties.name] = [geo(f), Math.round(c[0]), Math.round(c[1]), Math.round(Math.max(b[1][0] - b[0][0], b[1][1] - b[0][1]))];
}
const head = '// The 50 states drawn on one map of the US (Albers USA, Alaska and Hawaii inset; viewBox 0 0 975 610), from the US Census\n' +
  "// Bureau's state outlines (us-atlas 3, public domain), simplified. Built by scripts/build-flashcards-usmap.js.\n// {name: [path, center x, center y, size]}\n";
fs.writeFileSync(path.join(__dirname, '../games/flashcards/usmap.js'), head + 'window.FCUSMap = ' + JSON.stringify(out) + ';\n');
