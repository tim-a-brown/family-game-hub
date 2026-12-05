#!/usr/bin/env node
// Boardwalk Roll: checks the alley's physics and the robots, and works out the robots' aiming table.
//   node scripts/boardwalk-sim.js            every speed straight up the lane, then each skill over 400 balls
//   node scripts/boardwalk-sim.js --aims     the table of shots for each hole (paste it into AIMS0 in games/boardwalk/core.js
//                                            after any change to the lane, the hump, the board or the rings)
var C = require('../games/boardwalk/core.js');
if (process.argv.indexOf('--aims') >= 0) {
  C.AIMS0 = null;
  var A = C.aims(true), out = {};
  Object.keys(A).forEach(function (k) { out[k] = { s: +A[k].s.toFixed(4), a: +A[k].a.toFixed(5) }; });
  console.log(JSON.stringify(out));
  process.exit(0);
}
var line = [];
for (var s = 1.6; s <= 7.01; s += 0.2) { var r = C.roll({ x: 0, a: 0, s: s, w: 0 }); line.push(s.toFixed(1) + ' ' + r.hole); }
console.log('Straight up the lane:\n  ' + line.join(', '));
['easy', 'normal', 'hard', 'expert'].forEach(function (lv) {
  var tot = 0, cnt = {}, n = 400;
  for (var i = 0; i < n; i++) { var r = C.robotShot(lv, i * 31 + 7, null, null), res = C.roll(r.shot); tot += res.pts; cnt[res.hole] = (cnt[res.hole] || 0) + 1; }
  console.log(lv + ': ' + (tot / n * 9).toFixed(0) + ' a game of nine balls ' + JSON.stringify(cnt));
});
