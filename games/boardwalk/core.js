/* Boardwalk Roll: the physics of the alley and the rules, with no drawing in it.
   Runs in the page, in the robots' search and in Node (scripts/boardwalk-sim.js).

   The alley, in meters. x across the lane (0 in the middle), y up, z away from the player.
   A ball is released at z 0, rolls up the lane, climbs the hump and flies onto the target board,
   a plane tilted back at TILT. On the board a point is (u, v): u across (the same as x), v up the
   slope from the board's bottom edge. The rings are raised pipes; each ring has a hole at the lowest
   point between its pipe and the next one in, so a ball that settles anywhere in a ring rolls down to
   that ring's hole. The 50 is the middle of the rings; the two 100 cups sit in the top corners behind
   taller pipes, reached only through the air or by a ball that hops in.

   A shot is {x, a, s, w}: where it leaves the hand across the lane, its angle (radians, + to the
   right), its speed (m/s) and its spin (a curve, -1 to 1). Everything is deterministic: the same shot
   always finds the same hole, which is what lets the robots aim and the hints show the landing. */
(function (root) {
  'use strict';
  var G = 9.81;
  var R = 0.022;                       // ball radius (a wooden ball about 1.7 inches across)
  var LANE = { len: 3.22, half: 0.30, fric: 0.20, rail: 0.55 };
  var HUMP = { z: 3.22, len: 0.32, ang: 0.64 };   // the ramp: starts at z, curves up over len, leaves at ang
  HUMP.S = Math.tan(HUMP.ang); HUMP.h = HUMP.len * HUMP.S * 0.5;   // (its slope grows smoothly from flat to the launch angle, so the ball leaves along it)
  var TILT = 0.68;                     // the board's tilt (about 39 degrees)
  var BOARD = { z: 3.86, y: 0.02, len: 0.70, half: 0.30 };
  var ST = Math.sin(TILT), CT = Math.cos(TILT);

  // Rings and cups: c the center (u, v), r the lip radius, h the hole (u, v, radius), pts what it scores, t where its
  // score is painted (v), for the chart.
  // As on a real alley (Tim, 2026-12-10, with a photo of one, then "the 10 section is not a bowl that a ball that misses
  // 100 or 50 could drop into. the 30 and 40 circles should touch", then "10 should be where 20 is and 20 on the outside
  // bottom of the same ring that 30 is inside of so that they all line up vertically", and "placing the 30 and 40
  // inside the 20 such that the hole for 20 is proportional to the other two", and "the 10 curve should extend up the
  // walls so there's no bump for a ball coming down the wall"). Every ring and cup is centered on one line up the middle:
  // the 40 cup over the 30 cup, the two touching; the 20 ring round both, sharing the 40's top and reaching a hole's
  // depth below the 30, so the 20 is the crescent under the cups with a hole their size. The 10 is a curve under the 20
  // (`arc`: its front half only) whose radius is the board's half width, so its inside meets each side wall with no step
  // and a ball that misses up top rolls down the walls into the 10. The 50 is a cup just above the 20, a little below
  // the two 100s, which sit flush in the top corners against the side walls and the backboard. The pipes are 6 to 8 cm
  // tall so their labels read. Each hole sits where a ball comes to rest in its band.
  var RINGS = [
    { id: 10, pts: 10, c: [0, 0.356], r: 0.306, arc: 1, lip: 0.068, hop: 1.0, h: [0, 0.098, 0.04], t: 0.1 },
    { id: 20, pts: 20, c: [0, 0.33], r: 0.18, lip: 0.062, hop: 1.3, h: [0, 0.198, 0.04], t: 0.2 },
    { id: 30, pts: 30, c: [0, 0.315], r: 0.065, lip: 0.062, hop: 1.7, h: [0, 0.297, 0.042], cup: 1, t: 0.315 },
    { id: 40, pts: 40, c: [0, 0.445], r: 0.065, lip: 0.066, hop: 1.9, h: [0, 0.427, 0.042], cup: 1, t: 0.445 },
    { id: 50, pts: 50, c: [0, 0.59], r: 0.058, lip: 0.07, hop: 2.3, h: [0, 0.58, 0.04], cup: 1, t: 0.59 },
    { id: 'L', pts: 100, c: [-0.252, 0.652], r: 0.046, lip: 0.075, hop: 2.6, h: [-0.252, 0.652, 0.038], cup: 1 },
    { id: 'R', pts: 100, c: [0.252, 0.652], r: 0.046, lip: 0.075, hop: 2.6, h: [0.252, 0.652, 0.038], cup: 1 }
  ];

  var WALL = 0.006;                    // half the thickness of a lip
  var CODE = { 0: '0', 10: '1', 20: '2', 30: '3', 40: '4', 50: '5', 100: 'A' };
  var UNCODE = { '0': 0, '1': 10, '2': 20, '3': 30, '4': 40, '5': 50, 'A': 100, 'L': 100, 'R': 100 };

  // A point on the board (u, v, height above the surface) in the world.
  function world(u, v, h) {
    var d = h || 0;
    return [u, BOARD.y + v * ST + (R + d) * CT, BOARD.z + v * CT - (R + d) * ST];
  }

  // The hump's surface height at z (0 on the lane), and its slope.
  function humpY(z) {
    if (z <= HUMP.z) return 0;
    var t = Math.min(1, (z - HUMP.z) / HUMP.len);
    return HUMP.len * HUMP.S * (t * t * t - t * t * t * t / 2);
  }
  function humpSlope(z) {
    var t = Math.max(0, Math.min(1, (z - HUMP.z) / HUMP.len));
    return HUMP.S * t * t * (3 - 2 * t);
  }

  // ── The roll down the lane and up the hump ─────────────────────────────────
  // Returns the path (a list of [x, y, z, t]) and the state as it leaves the hump, or a ball that came back.
  function lane(shot, out) {
    var dt = 1 / 240, x = shot.x, z = 0.12, s = shot.s, a = shot.a, w = shot.w || 0;
    var vx = Math.sin(a) * s, vz = Math.cos(a) * s, t = 0, path = out ? [] : null, hits = 0, q = null;
    var spin = w * 0.17;   // (the long lane gives a spin longer to bend the ball, so it starts gentler)
    while (true) {
      t += dt;
      var sp = Math.hypot(vx, vz);
      if (z < HUMP.z) {
        var dec = LANE.fric * dt;
        if (sp > dec) { vx -= vx / sp * dec; vz -= vz / sp * dec; } else { vx = 0; vz = 0; }
        vx += spin * dt * Math.min(1, sp / 3) * 1.6;      // the spin bends the ball as it slows
        spin *= Math.pow(0.55, dt);
      } else {
        // on the ramp: the ball keeps its speed along the curve, less what the climb takes (gravity along the slope)
        if (q == null) q = vz;
        var sl = humpSlope(z), c = 1 / Math.sqrt(1 + sl * sl);
        q -= (G * sl * c + LANE.fric) * dt;
        vz = q * c;
      }
      x += vx * dt; z += vz * dt;
      if (x > LANE.half - R) { x = LANE.half - R; vx = -Math.abs(vx) * LANE.rail; hits++; }
      if (x < -LANE.half + R) { x = -LANE.half + R; vx = Math.abs(vx) * LANE.rail; hits++; }
      if (path) path.push([x, humpY(z) + R, z, t]);
      if (z >= HUMP.z + HUMP.len) {
        var ang = HUMP.ang, spd = q;
        return { ok: true, path: path, t: t, x: x, vx: vx, vy: Math.sin(ang) * spd, vz: Math.cos(ang) * spd, y: HUMP.h + R, z: z, rail: hits };
      }
      if (vz <= 0 || (q != null && q <= 0) || t > 6) return { ok: false, path: path, t: t, x: x, z: z, rail: hits };   // came back down: short
    }
  }

  // ── On the board ────────────────────────────────────────────────────────────
  // The flight from the hump to the board, then bounces and rolls on it until the ball drops in a hole,
  // leaves through the gutter or stops (a ball that stops sits in a ring and is counted there).
  function regionAt(u, v) {
    // the cups first (they stand inside the rings), then the 20, then the 10
    for (var i = 0; i < RINGS.length; i++) { var c = RINGS[i]; if (c.cup && Math.hypot(u - c.c[0], v - c.c[1]) < c.r) return c; }
    for (i = RINGS.length - 1; i >= 0; i--) { c = RINGS[i]; if (!c.cup && !(c.arc && v > c.c[1]) && Math.hypot(u - c.c[0], v - c.c[1]) < c.r) return c; }
    return null;
  }
  function board(st, out, rnd) {
    var path = out ? [] : null, ev = out ? [] : null;
    // the flight: world coordinates until the ball meets the board's plane
    var x = st.x, y = st.y, z = st.z, vx = st.vx, vy = st.vy, vz = st.vz, t = st.t, dt = 1 / 240;
    // the height of the ball's center above the board's plane
    function above(yy, zz) { return (yy - BOARD.y) * CT - (zz - BOARD.z) * ST - R; }
    var guard = 0;
    while (above(y, z) > 0 && guard++ < 2000) {
      x += vx * dt; y += vy * dt; z += vz * dt; vy -= G * dt; t += dt;
      if (x > BOARD.half - R) { x = BOARD.half - R; vx = -Math.abs(vx) * 0.5; }
      if (x < -BOARD.half + R) { x = -BOARD.half + R; vx = Math.abs(vx) * 0.5; }
      // the back of the cabinet stands upright over the board's top edge: a ball thrown too hard meets it in
      // the air and drops nearly straight down onto the top of the board, as it does off a real machine's back
      if (z > BOARD.z + BOARD.len * CT - R && vz > 0) {
        if (ev) ev.push({ k: 'back', t: t, u: x, v: (y - BOARD.y) * ST + (z - BOARD.z) * CT, sp: vz });
        vz = -vz * 0.14; vx *= 0.6; if (vy > 0) vy *= 0.3;   // (it gives up most of its way forward and drops down the face of the back; only a roll just past the board's top drops into a 100, a harder one bounces farther down the board)
      }
      // the net over the board stops a lob that would fly over the cabinet
      if (y > 0.95 && vy > 0) vy = -vy * 0.3;
      if (path) path.push([x, y, z, t]);
      if (y < -0.3) return { pts: 0, hole: 'gutter', path: path, ev: ev, t: t, why: 'short' };
    }
    // into board coordinates
    var u = x, v = (y - BOARD.y) * ST + (z - BOARD.z) * CT, h = 0.001;
    var vu = vx, vv = vy * ST + vz * CT, vh = vy * CT - vz * ST;
    var land = { u: u, v: v };
    if (ev) ev.push({ k: 'land', t: t, u: u, v: v, sp: Math.hypot(vu, vv, vh) });
    var gv = -G * ST, gh = -G * CT, roll = 0.6, still = 0, bounces = 0, hopped = 0, nudge = 0;
    var wallMemo = {};
    for (var n = 0; n < 240 * 14; n++) {
      t += dt;
      var air = h > 0.0005 || vh > 0.05;
      if (air) { vh += gh * dt; } else { h = 0; vh = 0; }
      vv += gv * dt;
      if (!air) {
        var sp = Math.hypot(vu, vv);
        var dec = roll * dt;
        if (sp > dec) { vu -= vu / sp * dec; vv -= vv / sp * dec; }
      }
      u += vu * dt; v += vv * dt; h += vh * dt;
      if (h < 0) {
        // a landing: bounce or settle
        var vn = -vh; h = 0;
        if (ev && vn > 0.6) ev.push({ k: 'bounce', t: t, u: u, v: v, sp: vn });
        bounces++;
        vh = vn > 0.35 ? vn * 0.30 : 0;
        // the board's felt takes most of a landing: the first one leaves the ball nearly where it came down
        var keep = bounces === 1 ? 0.5 : 1 - 0.5 * Math.min(1, vn / 2.0);
        vu *= keep; vv *= keep;
        // landing over a hole: in it goes, unless it's moving too fast and skips across
        var hz = holeAt(u, v);
        // a cup's rim: a ball that comes down on the edge of the 50 or a 100 kicks out over the lip
        var cp = regionAt(u, v);
        if (cp && cp.cup && vn > 1.2) {
          var cdx = u - cp.c[0], cdy = v - cp.c[1], cd = Math.hypot(cdx, cdy) || 1e-6;
          // a 100 cup sits flush against the backboard and the side wall, so its rim stands only on the sides that face the board
          var flush = cp.pts === 100 && (cdy > 0 || cdx * cp.c[0] > 0);
          if (!flush && cd > cp.r * (cp.pts === 100 ? 0.55 : 0.78)) {
            var kick = cp.pts === 100 ? 0.9 : 0.45; vu = cdx / cd * kick + vu; vv = cdy / cd * kick + vv; vh = Math.max(vh, kick); h = cp.lip + 0.003;
            if (ev) ev.push({ k: 'rim', t: t, u: u, v: v, sp: vn, r: cp.id });
            continue;
          }
        }
        if (hz && Math.hypot(vu, vv) < 2.4) return finish(hz, 'drop');
      }
      // the backboard and the side walls
      if (v > BOARD.len - R) { v = BOARD.len - R; vv = -Math.abs(vv) * 0.42; if (ev && Math.abs(vv) > 0.4) ev.push({ k: 'back', t: t, u: u, v: v, sp: Math.abs(vv) }); }
      if (u > BOARD.half - R) { u = BOARD.half - R; vu = -Math.abs(vu) * 0.45; if (ev && Math.abs(vu) > 0.4) ev.push({ k: 'side', t: t, u: u, v: v, sp: Math.abs(vu) }); }
      if (u < -BOARD.half + R) { u = -BOARD.half + R; vu = Math.abs(vu) * 0.45; if (ev && Math.abs(vu) > 0.4) ev.push({ k: 'side', t: t, u: u, v: v, sp: Math.abs(vu) }); }
      // the lips
      for (var i = 0; i < RINGS.length; i++) {
        var rg = RINGS[i];
        if (h > rg.lip) continue;
        var dx = u - rg.c[0], dy = v - rg.c[1], d = Math.hypot(dx, dy) || 1e-6;
        if (rg.arc && dy > 0) continue;               // (the 10 has no pipe above its middle: the board is open there)
        var gap = Math.abs(d - rg.r);
        if (gap < R + WALL) {
          var nx = dx / d, ny = dy / d, inside = d < rg.r;
          var sgn = inside ? -1 : 1;                  // the way back to the side the ball is on
          var vr = (vu * nx + vv * ny) * -sgn;          // speed into the lip
          if (vr <= 0) continue;
          var key = i + (inside ? 'i' : 'o');
          if (vr > rg.hop && vv > 0 && wallMemo[key] !== n - 1) {   // (only a ball running up the board rides a pipe's rounded top; one coming down meets its face)
            // fast enough to ride up the rounded lip and hop over it
            vh = Math.max(vh, Math.min(1.6, vr * 0.55)); h = Math.max(h, rg.lip + 0.002);
            vu *= 0.8; vv *= 0.8; hopped++;
            if (ev) ev.push({ k: 'hop', t: t, u: u, v: v, sp: vr, r: rg.id });
          } else {
            // a clack off the lip
            // (the pipe takes some of it: 0.48 of the speed into it comes back, and a light scrub along its face, felt over a roll along it)
            var vn2 = vr * (1 + 0.48);
            vu += nx * vn2 * sgn; vv += ny * vn2 * sgn;
            var tu = -ny, tv = nx, vt = vu * tu + vv * tv, nn = (vu * nx + vv * ny);
            vt *= 0.997; vu = nn * nx + vt * tu; vv = nn * ny + vt * tv;
            // a hard knock pops the ball up off the board a little, so the bounce reads
            if (vr > 0.6 && !air) { vh = Math.max(vh, Math.min(0.55, vr * 0.3)); h = Math.max(h, 0.001); }
            var push = R + WALL - gap + 0.0005;
            u += nx * push * sgn; v += ny * push * sgn;
            // a ball that lands square on top of a round lip rolls off one side of it
            if (Math.abs(nx) < 0.06) { var side = vu !== 0 ? (vu > 0 ? 1 : -1) : (u > rg.c[0] ? 1 : u < rg.c[0] ? -1 : (n % 2 ? 1 : -1)); vu += side * 0.12; }
            if (ev && vr > 0.3) ev.push({ k: 'lip', t: t, u: u, v: v, sp: vr, r: rg.id });
          }
          wallMemo[key] = n;
        }
      }
      if (path && (n % 2 === 0)) { var wp = world(u, v, h); path.push([wp[0], wp[1], wp[2], t]); }
      // rolling over a hole: slow enough and it drops
      if (!air || h < 0.004) {
        var hz2 = holeAt(u, v);
        if (hz2 && Math.hypot(vu, vv) < 1.25) return finish(hz2, 'drop');
      }
      // the gutter at the bottom
      if (v < 0.03) return { pts: 0, hole: 'gutter', path: path, ev: ev, t: t, land: land, end: { u: u, v: v }, hop: hopped, why: 'gutter' };
      if (Math.hypot(vu, vv, vh) < 0.02 && !air) {
        // balanced on a lip: a ball never stays there, it tips off to one side
        // (tipped down the slope and toward the middle, so nothing can rest wedged against a cup or a wall)
        if (++still > 30) { if (nudge++ < 6) { vu = (u >= 0 ? -0.2 : 0.2) * (nudge % 2 ? 1 : -0.6); vv = -0.3; h = Math.max(h, 0.001); still = 0; } else break; }
      } else still = 0;
    }
    // it came to rest without a hole under it: count the ring it lies in
    var rr = regionAt(u, v);
    if (rr) return finish(rr, 'rest');
    return { pts: 0, hole: 'gutter', path: path, ev: ev, t: t, land: land, end: { u: u, v: v }, hop: hopped, why: 'gutter' };

    function finish(rg, how) {
      return { pts: rg.pts, hole: String(rg.id), ring: rg, path: path, ev: ev, t: t, land: land, end: { u: rg.h[0], v: rg.h[1] }, hop: hopped, how: how };
    }
  }
  function holeAt(u, v) {
    for (var i = 0; i < RINGS.length; i++) {
      var rg = RINGS[i], hh = rg.h;
      if (Math.hypot(u - hh[0], v - hh[1]) < hh[2] - R * 0.35) {
        // the hole lies in this ring's cup: make sure the ball is in that cup and not the next one in
        if (regionAt(u, v) === rg) return rg;
      }
    }
    return null;
  }

  // A whole shot: the lane, the flight and the board. full: keep the path and events for drawing.
  function roll(shot, full) {
    var ln = lane(shot, full);
    if (!ln.ok) return { pts: 0, hole: 'short', lane: ln, path: ln.path, ev: [], t: ln.t, why: 'short', rail: ln.rail };
    var bd = board(ln, full);
    bd.lane = ln; bd.rail = ln.rail;
    return bd;
  }
  // Where the ball first touches the board (for the hint), or null if it won't get over the hump.
  function landing(shot) {
    var ln = lane(shot, false);
    if (!ln.ok) return null;
    var x = ln.x, y = ln.y, z = ln.z, vx = ln.vx, vy = ln.vy, vz = ln.vz, dt = 1 / 240;
    for (var k = 0; k < 2000; k++) {
      x += vx * dt; y += vy * dt; z += vz * dt; vy -= G * dt;
      if ((y - BOARD.y) * CT - (z - BOARD.z) * ST - R <= 0) break;
    }
    return { u: Math.max(-BOARD.half, Math.min(BOARD.half, x)), v: Math.min(BOARD.len, (y - BOARD.y) * ST + (z - BOARD.z) * CT) };
  }

  // ── Robots ──────────────────────────────────────────────────────────────────
  // Each skill aims at a hole it rates by its own steadiness, then its hand shakes by that much.
  var LEVELS = {
    easy: { sx: 0.05, ss: 0.17, sa: 0.016, aim: [30, 40], look: 0 },
    normal: { sx: 0.03, ss: 0.1, sa: 0.008, aim: [30, 40, 50], look: 6 },
    hard: { sx: 0.014, ss: 0.075, sa: 0.035, aim: [40, 50, 100], look: 12 },
    expert: { sx: 0.012, ss: 0.10, sa: 0.025, aim: [40, 50, 100], look: 16 }
  };
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { var u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  // The best straight shot found for each hole: a table worked out once (a search over speed and angle).
  var LOB = 4.6;                       // the fastest roll that still lands on the board itself; faster ones meet the back wall
  var BANK = 5.6;                      // the hardest roll the robots throw: a ball that meets the back drops down its face onto the board's top, where the 100s are
  var AIMS = null, AIMS0 = {"10":{"s":4.02,"a":-0.024},"20":{"s":2.96,"a":-0.012},"30":{"s":3.24,"a":0},"40":{"s":3.66,"a":0},"50":{"s":4.2,"a":0},"L":{"s":4.58,"a":-0.063},"R":{"s":4.58,"a":0.063}};   // (AIMS0: the table worked out ahead by scripts/boardwalk-sim.js --aims)
  function aims(fresh) {
    if (AIMS) return AIMS;
    if (!fresh && AIMS0) { AIMS = AIMS0; return AIMS; }
    AIMS = {};
    // a real player's ball leaves the low ramp, arcs forward and lands on the board, then rolls in.
    // So every hole is aimed for among the shots that land on the board first (no faster than LOB).
    var grid = {};
    for (var gs = 2.6; gs <= BANK; gs += 0.02) {
      for (var ga = -0.12; ga <= 0.12001; ga += 0.003) {
        var gr = roll({ x: 0, a: ga, s: gs, w: 0 }), gk = String(gr.hole);
        (grid[gk] = grid[gk] || []).push([gs, ga]);
      }
    }
    RINGS.forEach(function (rg) {
      // the rings by shots that land on the board; a 100 by a hard roll too, banked off the back of the cabinet
      var lob = (grid[String(rg.id)] || []).filter(function (h) { return rg.pts === 100 || h[0] <= LOB; });
      if (lob && lob.length >= 6) { AIMS[rg.id] = steadiest(lob, rg.pts === 100 ? 0.3 : 0.12, 0.009); return; }
      var best = null;
      var tu = rg.h[0], tv = rg.h[1];
      for (var s = 2.0; s <= 7.0; s += 0.02) {
        for (var a = -0.14; a <= 0.14001; a += 0.004) {
          var shot = { x: 0, a: a, s: s, w: 0 };
          var L = landing(shot); if (!L) continue;
          var d = Math.hypot(L.u - tu, L.v - tv);
          if (!best || d < best.d) best = { d: d, s: s, a: a };
        }
      }
      // then keep the shots near it that really score the hole, and take the middle of them
      var hits = [];
      for (var s2 = best.s - 0.3; s2 <= best.s + 0.3; s2 += 0.01) {
        for (var a2 = best.a - 0.02; a2 <= best.a + 0.02001; a2 += 0.002) {
          var r2 = roll({ x: 0, a: a2, s: s2, w: 0 });
          if (String(r2.hole) === String(rg.id)) hits.push([s2, a2]);
        }
      }
      if (hits.length) best = steadiest(hits, 0.08, 0.008);
      AIMS[rg.id] = best;
    });
    return AIMS;
  }
  // the steadiest of some hits: the one with the most other hits round it (the middle of a ragged patch can miss)
  function steadiest(hits, ds, da) {
    var top = null;
    hits.forEach(function (h) {
      var n = 0; hits.forEach(function (o) { if (Math.abs(o[0] - h[0]) <= ds && Math.abs(o[1] - h[1]) <= da) n++; });
      if (!top || n > top.n) top = { s: +h[0].toFixed(2), a: +h[1].toFixed(3), n: n };
    });
    return { s: top.s, a: top.a };
  }
  // The shot a robot of this skill throws. want: a hole to go for (the ladder's next ring), or null to pick.
  // mult: what each hole is worth to it this ball (a hot ring, a fireball), as {10: 1, ...}.
  function robotShot(level, seed, want, mult) {
    var L = LEVELS[level] || LEVELS.normal, r = rng(seed), A = aims();
    var choices = want != null ? [want] : L.aim;
    var pick = choices[0], bestV = -1;
    if (want == null) {
      choices.forEach(function (id) {
        var ids = id === 100 ? ['L', 'R'] : [id];
        ids.forEach(function (k) {
          var a = A[k]; if (!a) return;
          // what it expects from this hole, by trying its own shaky hand a few times
          var tot = 0, n = Math.max(4, L.look);
          for (var i = 0; i < n; i++) {
            var res = roll(shake({ x: 0, a: a.a, s: a.s, w: 0 }, L, r));
            tot += res.pts * ((mult && mult[res.pts]) || 1);
          }
          var val = tot / n + r() * 4;
          if (val > bestV) { bestV = val; pick = k; }
        });
      });
    } else if (want === 100) pick = r() < 0.5 ? 'L' : 'R';
    var aim = A[pick] || A[30];
    return { shot: shake({ x: 0, a: aim.a, s: aim.s, w: 0 }, L, r), aim: pick };
  }
  function shake(sh, L, r) {
    return { x: Math.max(-0.2, Math.min(0.2, sh.x + gauss(r) * L.sx)), a: sh.a + gauss(r) * L.sa, s: Math.max(1.5, sh.s + gauss(r) * L.ss), w: 0 };
  }

  // ── The games ───────────────────────────────────────────────────────────────
  var MODES = {
    classic: { balls: 9, per: 3 },
    hot: { balls: 9, per: 3 },
    ladder: { per: 3, rounds: 8, steps: [10, 20, 30, 40, 50, 100] }
  };
  // The ring that is hot for a ball (Hot Rings), the same on every device and in every replay.
  function hotRing(seed, ball) { var r = rng((seed >>> 0) + ball * 7919); r(); var list = [20, 30, 40, 50, 100]; return list[Math.floor(r() * list.length)]; }
  function tickets(score) { return Math.max(1, Math.floor(score / 10)); }


  // ── Where every ball went: the board drawn to scale ─────────────────────────
  // A ball's landing (the spot where it first touched the board) kept as two letters, its u and its v.
  var LC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  function landCode(res) {
    var l = res && res.land; if (!l) return '..';
    var a = Math.round((l.u + BOARD.half) / (BOARD.half * 2) * 63), b = Math.round(l.v / BOARD.len * 63);
    return LC.charAt(Math.max(0, Math.min(63, a))) + LC.charAt(Math.max(0, Math.min(63, b)));
  }
  function landOf(code) {
    if (!code || code.length < 2 || code === '..') return null;
    var a = LC.indexOf(code.charAt(0)), b = LC.indexOf(code.charAt(1)); if (a < 0 || b < 0) return null;
    return { u: a / 63 * BOARD.half * 2 - BOARD.half, v: b / 63 * BOARD.len };
  }
  var BAND = { 10: '#1f4fb0', 20: '#0f8a82', 30: '#c18b10', 40: '#d2541a', 50: '#c4234a', 100: '#8f2fb0' };
  // balls: [{c: color, k: hole code ('0' nothing, '1' to '5', 'L' or 'R'), l: landing code or '', last: true for the newest}]
  function chart(balls, opt) {
    opt = opt || {};
    var K = 500, Wb = BOARD.half * 2 * K, Hb = BOARD.len * K, M = 14, TOP = 16, GUT = 24, SH = 30;
    var W = Wb + M * 2, H = TOP + Hb + GUT + SH, id = 'bwc' + (opt.id || Math.floor(Math.random() * 1e6));
    var X = function (u) { return M + (u + BOARD.half) * K; }, Y = function (v) { return TOP + Hb - v * K; };
    var f = function (n) { return (Math.round(n * 10) / 10).toString(); };
    var font = ' font-family="system-ui,-apple-system,sans-serif"';
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="The board, with where every ball came down">';
    s += '<defs><linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22174a"/><stop offset="1" stop-color="#140d2e"/></linearGradient>' +
      '<radialGradient id="' + id + 'h"><stop offset="0" stop-color="#000" stop-opacity=".95"/><stop offset=".7" stop-color="#05030c" stop-opacity=".9"/><stop offset="1" stop-color="#05030c" stop-opacity=".55"/></radialGradient>' +
      '<filter id="' + id + 's" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1" stdDeviation="1.1" flood-color="#000" flood-opacity=".6"/></filter></defs>';
    // the cabinet: the backboard, the side rails with their lights, the board
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="12" fill="#0c0818"/>';
    s += '<rect x="' + M + '" y="' + TOP + '" width="' + Wb + '" height="' + Hb + '" fill="url(#' + id + 'b)"/>';
    s += '<rect x="' + (M - 3) + '" y="' + TOP + '" width="3" height="' + (Hb + GUT) + '" fill="#2ad4ff" opacity=".8"/>';
    s += '<rect x="' + (M + Wb) + '" y="' + TOP + '" width="3" height="' + (Hb + GUT) + '" fill="#ff3fa4" opacity=".8"/>';
    s += '<rect x="' + (M - 3) + '" y="' + (TOP - 4) + '" width="' + (Wb + 6) + '" height="4" rx="2" fill="#3a2a66"/>';
    // the rings: colored bands from the outside in, each edged by its pipe, the hole at the foot of each band
    var rings = RINGS.filter(function (r) { return r.pts < 100; }), cups = RINGS.filter(function (r) { return r.pts === 100; });
    // (the 10 is the front half of its circle alone)
    function shape(rg, attrs, close) {
      var cx = X(rg.c[0]), cy = Y(rg.c[1]), rr = rg.r * K;
      if (!rg.arc) return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(rr) + '" ' + attrs + '/>';
      return '<path d="M' + f(cx - rr) + ' ' + f(cy) + 'A' + f(rr) + ' ' + f(rr) + ' 0 0 0 ' + f(cx + rr) + ' ' + f(cy) + (close ? 'Z' : '') + '" ' + attrs + '/>';
    }
    rings.forEach(function (rg) { s += shape(rg, 'fill="' + BAND[rg.pts] + '"', true); });
    rings.forEach(function (rg) {
      s += shape(rg, 'fill="none" stroke="#000" stroke-opacity=".35" stroke-width="5"');
      s += shape(rg, 'fill="none" stroke="#efeaf7" stroke-width="2.4"');
    });
    rings.forEach(function (rg) {
      var hr = rg.h[2] * K * (rg.cup ? 0.82 : 0.62);
      s += '<ellipse cx="' + f(X(rg.h[0])) + '" cy="' + f(Y(rg.h[1])) + '" rx="' + f(hr) + '" ry="' + f(hr * (rg.cup ? 1 : 0.72)) + '" fill="url(#' + id + 'h)"/>';
      // the score painted on the band at its top, or over a cup's hole
      s += '<text x="' + f(X(rg.c[0])) + '" y="' + f(Y(rg.t) + 5) + '" text-anchor="middle" font-size="' + (rg.cup ? 14 : 13) + '" font-weight="900" fill="#fff" fill-opacity=".92"' + font + '>' + rg.pts + '</text>';
    });
    cups.forEach(function (rg) {
      var cx = X(rg.c[0]), cy = Y(rg.c[1]), rr = rg.r * K;
      s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(rr + 3) + '" fill="' + BAND[100] + '" fill-opacity=".45"/>';
      s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(rr) + '" fill="url(#' + id + 'h)" stroke="#efeaf7" stroke-width="2.4"/>';
      s += '<text x="' + f(cx) + '" y="' + f(cy + 4.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#e9b8ff"' + font + '>100</text>';
    });
    // the gutter at the foot of the board, and the lane below it for balls that never got up the ramp
    var gy = TOP + Hb;
    s += '<rect x="' + M + '" y="' + gy + '" width="' + Wb + '" height="' + GUT + '" fill="#07050f"/>';
    s += '<text x="' + (M + 8) + '" y="' + (gy + GUT / 2 + 4) + '" font-size="11" font-weight="700" fill="#fff" fill-opacity=".45"' + font + '>Gutter</text>';
    var sy = TOP + Hb + GUT + SH / 2;
    s += '<rect x="' + M + '" y="' + (gy + GUT + 3) + '" width="' + Wb + '" height="' + (SH - 9) + '" rx="6" fill="#1b1436"/>';
    s += '<text x="' + (M + 8) + '" y="' + (sy + 4) + '" font-size="11" font-weight="700" fill="#fff" fill-opacity=".45"' + font + '>Short</text>';
    // each ball: a line from where it came down to where it ended, then a dot where it came down
    var lines = '', dots = '', crowd = {}, short = 0, gut = 0;
    function endOf(b, L) {
      if (b.k === 'A') b = { k: 'L' };
      if (b.k === 'L' || b.k === 'R') { var c = cups.filter(function (r) { return r.id === b.k; })[0]; return [X(c.h[0]), Y(c.h[1])]; }
      var v = UNCODE[b.k];
      if (v) { var rg = rings.filter(function (r) { return r.pts === v; })[0]; return [X(rg.h[0]), Y(rg.h[1])]; }
      return [X(L.u), gy + GUT / 2];
    }
    balls.forEach(function (b) {
      var L = landOf(b.l), dot = b.last ? 6.2 : 5;
      var ring = b.last ? '<circle cx="@x" cy="@y" r="' + (dot + 3.2) + '" fill="none" stroke="#fff" stroke-width="1.6" stroke-opacity=".9"/>' : '';
      var pt;
      if (L) {
        var e = endOf(b, L), lx = X(L.u), ly = Y(L.v);
        if (Math.hypot(e[0] - lx, e[1] - ly) > 7) lines += '<path d="M' + f(lx) + ' ' + f(ly) + 'L' + f(e[0]) + ' ' + f(e[1]) + '" stroke="' + b.c + '" stroke-width="1.5" stroke-opacity=".4" stroke-linecap="round"/>' +
          '<circle cx="' + f(e[0]) + '" cy="' + f(e[1]) + '" r="2.2" fill="' + b.c + '" fill-opacity=".8"/>';
        pt = [lx, ly];
      } else if (b.k === '0' || !UNCODE[b.k]) {
        // an older record, or a ball that never reached the board
        if (b.l === '..') pt = [M + 52 + (short++) * 13, sy];
        else pt = [M + 62 + (gut++) * 13, gy + GUT / 2];
      } else {
        // an older record without the landing: round the hole it went in
        var key = b.k === 'A' ? 'L' : b.k, n = crowd[key] = (crowd[key] || 0) + 1;
        var e2 = endOf({ k: key }, null), a = n * 2.4, rr = 4 + Math.sqrt(n) * 5;
        pt = [e2[0] + Math.cos(a) * rr, e2[1] + Math.sin(a) * rr];
      }
      dots += ring.replace('@x', f(pt[0])).replace('@y', f(pt[1])) + '<circle cx="' + f(pt[0]) + '" cy="' + f(pt[1]) + '" r="' + dot + '" fill="' + b.c + '" stroke="#fff" stroke-width="1.5" filter="url(#' + id + 's)"/>';
    });
    return s + lines + dots + '</svg>';
  }

  var API = { G: G, R: R, LANE: LANE, HUMP: HUMP, TILT: TILT, BOARD: BOARD, RINGS: RINGS, CODE: CODE, UNCODE: UNCODE,
    world: world, humpY: humpY, humpSlope: humpSlope, roll: roll, landing: landing, lane: lane, regionAt: regionAt, aims: aims,
    robotShot: robotShot, LEVELS: LEVELS, rng: rng, MODES: MODES, hotRing: hotRing, tickets: tickets,
    landCode: landCode, landOf: landOf, chart: chart };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.BoardwalkCore = API;
})(typeof window !== 'undefined' ? window : this);
