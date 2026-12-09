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
  var LANE = { len: 1.15, half: 0.30, fric: 0.20, rail: 0.55 };
  var HUMP = { z: 1.15, len: 0.34, h: 0.10, ang: 0.62 };   // the ramp: starts at z, rises h over len, leaves at ang
  var TILT = 0.68;                     // the board's tilt (about 39 degrees)
  var BOARD = { z: 1.67, y: 0.02, len: 1.06, half: 0.30 };
  var ST = Math.sin(TILT), CT = Math.cos(TILT);

  // Rings and cups: c the center (u, v), r the lip radius, h the hole (u, v, radius), pts what it scores.
  // The rings are short lengths of wide pipe standing up off the board, nested one inside the next, each a little taller
  // than the one round it; the 50 is the smallest and tallest, in the middle. The two 100 cups sit flush in the top
  // corners against the side walls and the backboard, so there is no gap beside or above them for a ball to lodge in.
  var RINGS = [
    { id: 10, pts: 10, c: [0, 0.44], r: 0.274, lip: 0.024, hop: 1.0, h: [0, 0.195, 0.026] },
    { id: 20, pts: 20, c: [0, 0.44], r: 0.216, lip: 0.031, hop: 1.3, h: [0, 0.253, 0.026] },
    { id: 30, pts: 30, c: [0, 0.44], r: 0.158, lip: 0.038, hop: 1.55, h: [0, 0.311, 0.026] },
    { id: 40, pts: 40, c: [0, 0.44], r: 0.100, lip: 0.045, hop: 1.85, h: [0, 0.369, 0.026] },
    { id: 50, pts: 50, c: [0, 0.44], r: 0.042, lip: 0.052, hop: 2.3, h: [0, 0.44, 0.033], cup: 1 },
    { id: 'L', pts: 100, c: [-0.252, 1.008], r: 0.046, lip: 0.058, hop: 2.6, h: [-0.252, 1.008, 0.038], cup: 1 },
    { id: 'R', pts: 100, c: [0.252, 1.008], r: 0.046, lip: 0.058, hop: 2.6, h: [0.252, 1.008, 0.038], cup: 1 }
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
    return HUMP.h * (t * t * (3 - 2 * t) * 0.5 + t * 0.5);
  }

  // ── The roll down the lane and up the hump ─────────────────────────────────
  // Returns the path (a list of [x, y, z, t]) and the state as it leaves the hump, or a ball that came back.
  function lane(shot, out) {
    var dt = 1 / 240, x = shot.x, z = 0.12, s = shot.s, a = shot.a, w = shot.w || 0;
    var vx = Math.sin(a) * s, vz = Math.cos(a) * s, t = 0, path = out ? [] : null, hits = 0;
    var spin = w * 0.9;
    while (true) {
      t += dt;
      var sp = Math.hypot(vx, vz);
      if (z < HUMP.z) {
        var dec = LANE.fric * dt;
        if (sp > dec) { vx -= vx / sp * dec; vz -= vz / sp * dec; } else { vx = 0; vz = 0; }
        vx += spin * dt * Math.min(1, sp / 3) * 1.6;      // the spin bends the ball as it slows
        spin *= Math.pow(0.55, dt);
      } else {
        // on the ramp: gravity along the slope slows it
        var tt = Math.min(1, (z - HUMP.z) / HUMP.len);
        var sl = HUMP.h / HUMP.len * (3 * tt * (1 - tt) + 0.5);   // dy/dz
        var gz = G * sl / (1 + sl * sl);
        vz -= gz * dt;
      }
      x += vx * dt; z += vz * dt;
      if (x > LANE.half - R) { x = LANE.half - R; vx = -Math.abs(vx) * LANE.rail; hits++; }
      if (x < -LANE.half + R) { x = -LANE.half + R; vx = Math.abs(vx) * LANE.rail; hits++; }
      if (path) path.push([x, humpY(z) + R, z, t]);
      if (z >= HUMP.z + HUMP.len) {
        var ang = HUMP.ang, spd = vz;
        return { ok: true, path: path, t: t, x: x, vx: vx, vy: Math.sin(ang) * spd, vz: Math.cos(ang) * spd, y: HUMP.h + R, z: z, rail: hits };
      }
      if (vz <= 0 || t > 6) return { ok: false, path: path, t: t, x: x, z: z, rail: hits };   // came back down: short
    }
  }

  // ── On the board ────────────────────────────────────────────────────────────
  // The flight from the hump to the board, then bounces and rolls on it until the ball drops in a hole,
  // leaves through the gutter or stops (a ball that stops sits in a ring and is counted there).
  function regionAt(u, v) {
    for (var i = 4; i < RINGS.length; i++) { var c = RINGS[i]; if (Math.hypot(u - c.c[0], v - c.c[1]) < c.r) return c; }
    for (i = 3; i >= 0; i--) { c = RINGS[i]; if (Math.hypot(u - c.c[0], v - c.c[1]) < c.r) return c; }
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
      // the backboard: a ball thrown too hard meets it in the air and drops off it onto the top of the board
      var vb = (y - BOARD.y) * ST + (z - BOARD.z) * CT;
      if (vb > BOARD.len - R) {
        var along = vy * ST + vz * CT;
        if (along > 0) { vy -= along * ST * 1.38; vz -= along * CT * 1.38; if (ev) ev.push({ k: 'back', t: t, u: x, v: vb, sp: along }); }
      }
      if (path) path.push([x, y, z, t]);
      if (y < -0.3) return { pts: 0, hole: 'gutter', path: path, ev: ev, t: t, why: 'short' };
    }
    // into board coordinates
    var u = x, v = (y - BOARD.y) * ST + (z - BOARD.z) * CT, h = 0.001;
    var vu = vx, vv = vy * ST + vz * CT, vh = vy * CT - vz * ST;
    var land = { u: u, v: v };
    if (ev) ev.push({ k: 'land', t: t, u: u, v: v, sp: Math.hypot(vu, vv, vh) });
    var gv = -G * ST, gh = -G * CT, roll = 0.5, still = 0, bounces = 0, hopped = 0, nudge = 0;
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
        var keep = bounces === 1 ? 0.22 : 1 - 0.5 * Math.min(1, vn / 2.0);
        vu *= keep; vv *= keep;
        // landing over a hole: in it goes, unless it's moving too fast and skips across
        var hz = holeAt(u, v);
        // a cup's rim: a ball that comes down on the edge of the 50 or a 100 kicks out over the lip
        var cp = regionAt(u, v);
        if (cp && cp.cup && vn > 1.2) {
          var cdx = u - cp.c[0], cdy = v - cp.c[1], cd = Math.hypot(cdx, cdy) || 1e-6;
          if (cd > cp.r * (cp.pts === 100 ? 0.55 : 0.78)) {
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
        var gap = Math.abs(d - rg.r);
        if (gap < R + WALL) {
          var nx = dx / d, ny = dy / d, inside = d < rg.r;
          var sgn = inside ? -1 : 1;                  // the way back to the side the ball is on
          var vr = (vu * nx + vv * ny) * -sgn;          // speed into the lip
          if (vr <= 0) continue;
          var key = i + (inside ? 'i' : 'o');
          // the 10's lip is low along its top: a ball coming down from above falls in over it
          if (rg.id === 10 && !inside && dy > -rg.r * 0.45) {
            var inR = rg.r - R - WALL - 0.001; u = rg.c[0] + nx * inR; v = rg.c[1] + ny * inR; wallMemo[key] = n; continue;
          }
          if (vr > rg.hop && vv > 0 && wallMemo[key] !== n - 1) {   // (only a ball running up the board rides a pipe's rounded top; one coming down meets its face)
            // fast enough to ride up the rounded lip and hop over it
            vh = Math.max(vh, Math.min(1.6, vr * 0.55)); h = Math.max(h, rg.lip + 0.002);
            vu *= 0.8; vv *= 0.8; hopped++;
            if (ev) ev.push({ k: 'hop', t: t, u: u, v: v, sp: vr, r: rg.id });
          } else {
            // a clack off the lip
            var vn2 = vr * (1 + 0.5);
            vu += nx * vn2 * sgn; vv += ny * vn2 * sgn;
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
    easy: { sx: 0.05, ss: 0.55, sa: 0.040, aim: [30, 40], look: 0 },
    normal: { sx: 0.03, ss: 0.26, sa: 0.020, aim: [30, 40, 50], look: 6 },
    hard: { sx: 0.014, ss: 0.13, sa: 0.011, aim: [40, 50], look: 12 },
    expert: { sx: 0.010, ss: 0.095, sa: 0.0085, aim: [40, 50, 100], look: 16 }
  };
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { var u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  // The best straight shot found for each hole: a table worked out once (a search over speed and angle).
  var AIMS = null, AIMS0 = {"10":{"s":2.4466,"a":0},"20":{"s":2.6888,"a":0},"30":{"s":2.9488,"a":0},"40":{"s":3.2431,"a":0},"50":{"s":3.564,"a":0},"L":{"s":7.0824,"a":-0.09541},"R":{"s":7.0824,"a":0.09541}};   // (AIMS0: the table worked out ahead by scripts/boardwalk-sim.js --aims)
  function aims(fresh) {
    if (AIMS) return AIMS;
    if (!fresh && AIMS0) { AIMS = AIMS0; return AIMS; }
    AIMS = {};
    RINGS.forEach(function (rg) {
      var best = null;
      var tu = rg.h[0], tv = rg.h[1];
      for (var s = 2.0; s <= 7.0; s += 0.02) {
        for (var a = -0.08; a <= 0.08001; a += 0.004) {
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
      if (hits.length) {
        var ms = 0, ma = 0; hits.forEach(function (h) { ms += h[0]; ma += h[1]; });
        best = { s: ms / hits.length, a: ma / hits.length, n: hits.length };
      }
      AIMS[rg.id] = best;
    });
    return AIMS;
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

  var API = { G: G, R: R, LANE: LANE, HUMP: HUMP, TILT: TILT, BOARD: BOARD, RINGS: RINGS, CODE: CODE, UNCODE: UNCODE,
    world: world, humpY: humpY, roll: roll, landing: landing, lane: lane, regionAt: regionAt, aims: aims,
    robotShot: robotShot, LEVELS: LEVELS, rng: rng, MODES: MODES, hotRing: hotRing, tickets: tickets };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.BoardwalkCore = API;
})(typeof window !== 'undefined' ? window : this);
