// Weight: the couch games' own small physics (Tim, 2026-12-30: "a real tactile feeling of all the animations ... well beyond
// basic animations"). Bodies are elements on springs or in the air; cords are ropes of points (Verlet) that hang, swing,
// stretch, twang and snap, drawn on one canvas. It steps at a fixed 1/120 s, so a slow TV sees the same motion as a fast
// one, only with fewer frames, and it rests when nothing moves.
//   var W = CouchJuice.world(S, n, {z: 5});          S: the scene's helper, n: the scene. Points are px on the stage.
//   var b = W.body(el, {x, y, w});                   el stands on (x, y), its feet; W.hold(el) gives a laid-out element
//                                                    springs around where it is (card.kick, card.to)
//     b.to(x|fn, y); b.toss(fn, {T, spin, hit}); b.kick(vx, vy, vr, vs); b.stiff(k, c); b.fall({floor, vx, vy, vr})
//   var c = W.cord({a: fn, b: fn, w, color, kind: 'bungee' | 'gold' | 'cheese' | 'chain', slack});
//     c.slack(s); c.pluck(vx, vy, t); c.send(from, to, ms, {color, r}, done); c.snap(t); c.reel(ms, done)
//   CouchJuice.spring(zeta, waves): an easing curve that is a real spring, for S.anim
(function () {
  'use strict';
  var DT = 1 / 120, INK = '#1d1a3a';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function world(S, n, o) {
    o = o || {}; var cv = document.createElement('canvas'), c = cv.getContext('2d'), B = [], R = [], hooks = [], raf = 0, last = 0, acc = 0, still = 0, k = 1, w = 0, h = 0, dirty = false, ink = o.ink || INK;
    cv.className = 'cz-cords'; cv.style.zIndex = o.z == null ? 5 : o.z; cv.setAttribute('aria-hidden', 'true'); n.appendChild(cv);
    function size() { var W2 = n.clientWidth, H2 = n.clientHeight; if (W2 === w && H2 === h) return; w = W2; h = H2; k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.1e6 / Math.max(1, w * h))); cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    size();
    function G() { return S.u() * 330; }   // gravity, by the size of the stage

    // ── Bodies ──
    function Body(el, q) {
      var b = this; b.el = el; b.x = q.x || 0; b.y = q.y || 0; b.r = q.r || 0; b.s = 0; b.vx = b.vy = b.vr = b.vs = 0; b.tx = b.x; b.ty = b.y; b.tr = 0; b.k = q.k || 260; b.c = q.c || 17; b.kr = q.kr || 190; b.cr = q.cr || 11; b.mode = 'spring'; b.off = !!q.off; b.z = 1; b.tz = 1; b.vz = 0; b.on = true;
      B.push(b); b.put(); wake();
    }
    Body.prototype = {
      goal: function () { if (typeof this.tx === 'function') { var t = this.tx(); return t; } return { x: this.tx, y: this.ty }; },
      to: function (x, y) { this.tx = x; if (typeof x !== 'function') this.ty = y; if (this.mode !== 'spring') this.mode = 'spring'; if (S.calm) this.rest(); wake(); return this; },
      at: function (x, y) { this.x = this.tx = x; this.y = this.ty = y; this.vx = this.vy = 0; this.put(); wake(); return this; },
      stiff: function (kk, cc) { this.k = kk; this.c = cc; return this; },
      kick: function (vx, vy, vr, vs) { if (S.calm) return this; this.vx += vx || 0; this.vy += vy || 0; this.vr += vr || 0; this.vs += vs || 0; wake(); return this; },
      size: function (z) { this.tz = z; if (S.calm) this.z = z; wake(); return this; },
      // through the air, landing on a target that may itself be moving
      toss: function (fn, q) {
        q = q || {}; var b = this; b.tx = fn; if (S.calm) { b.rest(); if (q.hit) q.hit(b); return b; }
        var g = b.goal(), T = q.T || .44; b.T = T; b.t = 0; b.g = q.g || G() * 1.5; b.hit = q.hit; b.x0 = b.x; b.y0 = b.y; b.gx = g.x; b.gy = g.y; b.vx = (g.x - b.x) / T; b.vy = (g.y - b.y - .5 * b.g * T * T) / T; b.r0 = b.r; b.spin = q.spin || 0; b.mode = 'toss'; b.land = q.land == null ? .3 : q.land; wake(); return b;
      },
      fall: function (q) { q = q || {}; this.mode = 'fall'; this.floor = q.floor; this.bounce = q.bounce == null ? .36 : q.bounce; this.vx = q.vx || 0; this.vy = q.vy || 0; this.vr = q.vr || 0; this.done = q.done; if (S.calm) { this.el.style.opacity = 0; this.mode = 'off'; } wake(); return this; },
      rest: function () { var g = this.goal(); this.x = g.x; this.y = g.y; this.vx = this.vy = this.vr = this.vs = 0; this.r = this.tr; this.s = 0; this.z = this.tz; this.mode = 'spring'; this.put(); },
      put: function () { var e = this.el.style, s = clamp(this.s, -.45, .5), z = this.z; e.translate = this.x.toFixed(1) + 'px ' + this.y.toFixed(1) + 'px'; e.rotate = this.r.toFixed(2) + 'deg'; e.scale = ((1 - s * .8) * z).toFixed(3) + ' ' + ((1 + s) * z).toFixed(3); },
      drop: function () { this.on = false; var i = B.indexOf(this); if (i >= 0) B.splice(i, 1); }
    };
    function stepBody(b, dt) {
      if (b.mode === 'off') return 0;
      if (b.mode === 'own') { b.vs += (460 * -b.s - 15 * b.vs) * dt; b.s += b.vs * dt; b.vz += (300 * (b.tz - b.z) - 17 * b.vz) * dt; b.z += b.vz * dt; return b.own(b, dt) + Math.abs(b.vs) * 9; }   // moved by whoever owns it (a weight on its hook)
      if (b.mode === 'toss') {
        b.t += dt; var g = b.goal(); b.x += (g.x - b.gx) * (b.t / b.T) * dt * 6; b.gx = g.x; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; var q = Math.min(1, b.t / b.T); b.r = b.r0 + b.spin * (1 - Math.pow(1 - q, 1.6)); b.s += (Math.min(.3, Math.abs(b.vy) / (S.u() * 520)) - b.s) * .16;
        if (b.t >= b.T) { b.mode = 'spring'; b.x = g.x; b.y = g.y; b.vx *= b.land; b.vy *= b.land; b.r = b.r % 360; if (b.r > 180) b.r -= 360; if (b.r < -180) b.r += 360; b.vr += clamp(b.vx / S.u() * 3, -260, 260); b.vs = -7.5; if (b.hit) { var f = b.hit; b.hit = null; f(b); } }
        return 9;
      }
      if (b.mode === 'fall') {
        b.vy += G() * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
        if (b.floor != null && b.y > b.floor) { b.y = b.floor; if (Math.abs(b.vy) < S.u() * 12) { b.vy = 0; b.vx *= .8; b.vr *= .7; if (Math.abs(b.vx) < 2) { b.mode = 'off'; if (b.done) b.done(b); } } else { b.vy *= -b.bounce; b.vx *= .72; b.vr *= -.5; } }
        return 9;
      }
      var t = b.goal(); b.vx += (b.k * (t.x - b.x) - b.c * b.vx) * dt; b.vy += (b.k * (t.y - b.y) - b.c * b.vy) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      b.vr += (b.kr * (b.tr - b.r) - b.cr * b.vr) * dt; if (b.mr && Math.abs(b.r - b.tr) > b.mr && b.vr * (b.r - b.tr) > 0) b.vr *= -.3; b.r += b.vr * dt; b.vs += (460 * -b.s - 15 * b.vs) * dt; b.s += b.vs * dt; b.vz += (300 * (b.tz - b.z) - 17 * b.vz) * dt; b.z += b.vz * dt;
      return Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(t.x - b.x) + Math.abs(t.y - b.y) + Math.abs(b.vr) * .3 + Math.abs(b.vs) * 9 + Math.abs(b.vz) * 9;
    }

    // ── Cords ──
    function Cord(q) {
      var t = this; t.a = q.a; t.b = q.b; t.w = q.w || 5; t.color = q.color || '#fff'; t.kind = q.kind || 'bungee'; t.sl = q.slack || 1.14; t.n = q.n || 15; t.p = []; t.L = 0; t.send_ = []; t.on = true; t.damp = q.damp || .989; t.floor = q.floor || 0; t.max = q.max || 0; t.alpha = 1; t.grow = q.grow !== false; t.ga = q.g == null ? 1 : q.g;
      var A = t.a(), Z = t.b(); for (var i = 0; i < t.n; i++) { var f = i / (t.n - 1), x = A.x + (Z.x - A.x) * f, y = A.y + (Z.y - A.y) * f; t.p.push([x, y, x, y]); } t.L = Math.max(1, Math.hypot(Z.x - A.x, Z.y - A.y)) * t.sl; R.push(t);
      if (S.calm) { t.L = Math.max(1, Math.hypot(Z.x - A.x, Z.y - A.y)) * t.sl; } wake();
    }
    Cord.prototype = {
      slack: function (s) { this.sl = s; wake(); return this; },
      pluck: function (vx, vy, at) { if (S.calm) return this; var m = (this.n - 1) * (at == null ? .5 : at); for (var i = 1; i < this.n - 1; i++) { var f = Math.exp(-Math.pow((i - m) / 2.6, 2)); this.p[i][2] -= vx * f * DT; this.p[i][3] -= vy * f * DT; } wake(); return this; },
      send: function (from, to, ms, q, done) { if (S.calm) { if (done) done(); return this; } this.send_.push({ f: from, t: to, ms: ms, at: 0, c: q && q.color || '#fff', r: q && q.r || 1.7, done: done }); wake(); return this; },
      // breaks: the two ends spring back and are gone
      snap: function (at) { if (!this.on) return this; if (S.calm) { this.drop(); return this; } this.cut = Math.round((at == null ? .5 : at) * (this.n - 1)); this.cutT = 0; wake(); return this; },
      reel: function (ms, done) { if (S.calm) { this.drop(); if (done) done(); return this; } this.rl = { ms: ms || 300, at: 0, done: done }; wake(); return this; },
      drop: function () { this.on = false; var i = R.indexOf(this); if (i >= 0) R.splice(i, 1); dirty = true; wake(); }
    };
    function stepCord(t, dt) {
      var P = t.p, n1 = t.n - 1, A = t.a && t.a(), Z = t.b && t.b(), i, e = 0, g = G() * 1.15 * t.ga * dt * dt, cut = t.cut;
      if (cut == null) { var d = Math.hypot(Z.x - A.x, Z.y - A.y), want = d * t.sl; t.d = d; t.L += (Math.max(want, d * .98) - t.L) * (want > t.L ? .22 : .035); if (t.max && d > t.max) { t.snap(.5); if (t.onsnap) t.onsnap(t); } }
      else { t.cutT += dt; t.L *= .968; t.alpha = clamp(1.3 - t.cutT * 2.6, 0, 1); if (t.cutT > .5) { t.drop(); return 0; } }
      if (t.rl) { t.rl.at += dt * 1000; var q = clamp(t.rl.at / t.rl.ms, 0, 1); t.L *= .97; if (q >= 1) { var f = t.rl.done; t.drop(); if (f) f(); return 0; } var Q = 1 - q * q; Z = { x: A.x + (Z.x - A.x) * Q, y: A.y + (Z.y - A.y) * Q }; }
      for (i = 0; i <= n1; i++) { var p = P[i], vx = (p[0] - p[2]) * t.damp, vy = (p[1] - p[3]) * t.damp; p[2] = p[0]; p[3] = p[1]; p[0] += vx; p[1] += vy + g; if (t.floor && p[1] > t.floor) { p[1] = t.floor; p[0] -= vx * .3; } if (i && i < n1) e += Math.abs(vx) + Math.abs(vy); }
      var seg = t.L / n1;
      for (var it = 0; it < 14; it++) {
        P[0][0] = A.x; P[0][1] = A.y; if (Z) { P[n1][0] = Z.x; P[n1][1] = Z.y; }
        for (i = 0; i < n1; i++) { if (cut != null && i === cut) continue; var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || .01; if (l < seg && it < 11) continue; var m = (l - seg) / l * .5; dx *= m; dy *= m; if (i) { a[0] += dx; a[1] += dy; } b[0] -= dx; b[1] -= dy; }
      }
      P[0][0] = A.x; P[0][1] = A.y; if (Z) { P[n1][0] = Z.x; P[n1][1] = Z.y; }
      for (i = t.send_.length; i--;) { var s = t.send_[i]; s.at += dt * 1000; if (s.at >= s.ms) { t.send_.splice(i, 1); if (s.done) s.done(); } e += 9; }
      return e * 6;
    }
    function path(P, i0, i1) { c.beginPath(); c.moveTo(P[i0][0], P[i0][1]); for (var i = i0 + 1; i < i1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); c.lineTo(P[i1][0], P[i1][1]); }
    function ribbon(P, i0, i1, wf) { // a string whose width changes along it (cheese)
      var l = [], r = []; for (var i = i0; i <= i1; i++) { var a = P[Math.max(i0, i - 1)], b = P[Math.min(i1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, z = wf((i - i0) / Math.max(1, i1 - i0)); l.push([P[i][0] - dy / d * z, P[i][1] + dx / d * z]); r.push([P[i][0] + dy / d * z, P[i][1] - dx / d * z]); }
      var q = l.concat(r.reverse()); c.beginPath(); c.moveTo((q[0][0] + q[q.length - 1][0]) / 2, (q[0][1] + q[q.length - 1][1]) / 2); for (var j = 0; j < q.length; j++) { var z2 = q[(j + 1) % q.length]; c.quadraticCurveTo(q[j][0], q[j][1], (q[j][0] + z2[0]) / 2, (q[j][1] + z2[1]) / 2); } c.closePath();
    }
    // links, one seen flat and the next from its side, laid along the points at even steps
    function chain(P, i0, i1, wd, color, line) {
      var st = wd * 1.35, at = 0, k = 0, flat = [], side = []; for (var i = i0; i < i1; i++) { var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || .01, an = Math.atan2(dy, dx); while (at < l) { (k++ % 2 ? side : flat).push([a[0] + dx * at / l, a[1] + dy * at / l, an]); at += st; } at -= l; }
      var th = wd * .36; function run(w1, col, fl) { c.beginPath(); (fl ? flat : side).forEach(function (m) { var cs = Math.cos(m[2]), sn = Math.sin(m[2]), rx = wd * .92; if (fl) { c.moveTo(m[0] + cs * rx, m[1] + sn * rx); c.ellipse(m[0], m[1], rx, wd * .56, m[2], 0, 6.2832); } else { c.moveTo(m[0] - cs * rx * .8, m[1] - sn * rx * .8); c.lineTo(m[0] + cs * rx * .8, m[1] + sn * rx * .8); } }); c.strokeStyle = col; c.lineWidth = w1; c.stroke(); }
      run(th + line * 1.7, ink, 1); run(th, color, 1); run(th + line * 1.7, ink, 0); run(th * 1.1, color, 0);
    }
    function point(P, f) { var x = f * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), q = x - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q]; }
    function drawCord(t) {
      var P = t.p, n1 = t.n - 1, parts = t.cut == null ? [[0, n1]] : [[0, t.cut], [t.cut + 1, n1]], thin = t.d ? clamp(t.L / t.d, .55, 1) : 1, wd = t.w * thin, line = S.u() * .42;
      c.globalAlpha = t.alpha; c.lineJoin = c.lineCap = 'round';
      parts.forEach(function (q) {
        if (q[1] - q[0] < 1) return;
        if (t.kind === 'cheese') {
          var ten = t.d && t.L0 ? clamp(t.L0 / t.d, .25, 1) : 1, f = function (x) { var e = Math.abs(x - .5) * 2; return wd * (.2 + .32 * ten + .75 * e * e * e); };
          ribbon(P, q[0], q[1], f); c.fillStyle = t.color; c.strokeStyle = ink; c.lineWidth = line * 1.7; c.stroke(); c.fill();
          path(P, q[0], q[1]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = wd * .22; c.setLineDash([wd * 2.4, wd * 3.4]); c.stroke(); c.setLineDash([]);
          return;
        }
        if (t.kind === 'line') { path(P, q[0], q[1]); if (t.color !== ink) { c.strokeStyle = ink; c.lineWidth = t.w + line * 1.3; c.stroke(); } c.strokeStyle = t.color; c.lineWidth = t.w; c.stroke(); return; }
        if (t.kind === 'chain') { chain(P, q[0], q[1], t.w, t.color, line); return; }
        path(P, q[0], q[1]); c.strokeStyle = ink; c.lineWidth = wd + line * 2; c.stroke(); c.strokeStyle = t.color; c.lineWidth = wd; c.stroke();
        if (t.kind === 'gold') { c.strokeStyle = '#fff3c4'; c.lineWidth = wd * .34; c.setLineDash([wd * .1, wd * 1.7]); c.stroke(); }
        else { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = wd * .42; c.lineCap = 'butt'; c.setLineDash([wd * .55, wd * 1.15]); c.stroke(); }
        c.setLineDash([]); c.lineCap = 'round';
      });
      t.send_.forEach(function (s) { var q = s.at / s.ms; q = q * q * (3 - 2 * q); for (var j = 3; j >= 0; j--) { var f = s.f + (s.t - s.f) * clamp(q - j * .05, 0, 1), m = point(P, f), rr = t.w * s.r * (1 - j * .2); c.beginPath(); c.arc(m[0], m[1], rr, 0, 7); if (!j) { c.fillStyle = ink; c.arc(m[0], m[1], rr + line, 0, 7); c.fill(); c.beginPath(); c.arc(m[0], m[1], rr, 0, 7); } c.fillStyle = j ? 'rgba(255,255,255,.4)' : s.c; c.fill(); } });
      c.globalAlpha = 1;
    }

    // ── The loop ──
    function wake() { still = 0; if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    function step() { var e = 0, i; for (i = 0; i < hooks.length; i++) e = Math.max(e, hooks[i](DT) || 0); for (i = B.length; i--;) if (B[i]) e = Math.max(e, stepBody(B[i], DT)); for (i = R.length; i--;) if (R[i]) e = Math.max(e, stepCord(R[i], DT)); return e; }
    function draw() { size(); for (var i = 0; i < B.length; i++) if (B[i].mode !== 'off') B[i].put(); if (!R.length && !dirty) return; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); R.forEach(drawCord); dirty = R.length > 0; }
    function frame(t) {
      raf = 0; if (!n.isConnected) return; var dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; last = t; acc += dt; var e = 0;
      while (acc >= DT) { e = step(); acc -= DT; }
      draw(); still = e < 1.1 ? still + 1 : 0; if (still < 24) raf = requestAnimationFrame(frame);
    }
    return {
      body: function (el, q) { el.classList.add('jb'); n.appendChild(el); if (q.w) el.style.setProperty('--jw', q.w + 'px'); return new Body(el, q); },
      hold: function (el, q) { return el._jb && el._jb.on ? el._jb : (el._jb = new Body(el, Object.assign({ off: 1 }, q || {}))); },
      cord: function (q) { var t = new Cord(q); t.L0 = q.L0 || t.L; if (S.calm) { for (var i = 0; i < 260; i++) stepCord(t, DT); draw(); } return t; },
      hook: function (f) { hooks.push(f); wake(); return f; }, unhook: function (f) { var i = hooks.indexOf(f); if (i >= 0) hooks.splice(i, 1); },
      cords: function () { return R.slice(); }, wake: wake, el: cv, stats: function () { return [B.length, R.length, still]; }
    };
  }

  // A real spring as an easing curve: how stiff it settles (zeta, below 1 it overshoots) and how many waves it makes
  var EASE = {}, can = !!(window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)'));
  function spring(z, f) {
    if (!can) return z < .6 ? 'cubic-bezier(.3,1.7,.5,1)' : 'cubic-bezier(.3,1.35,.5,1)';
    var id = z + '_' + f; if (EASE[id]) return EASE[id]; var a = [], w = f * 2 * Math.PI, wd = w * Math.sqrt(1 - z * z); for (var i = 0; i <= 44; i++) { var t = i / 44; a.push((i === 44 ? 1 : 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); }
    return EASE[id] = 'linear(' + a.join(',') + ')';
  }
  window.CouchJuice = { world: world, spring: spring };
})();
