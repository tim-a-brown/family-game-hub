// Weigh In: the show. Scenes draw from the public state (WeighCore.pub) on the couch stage (couch.js, Stage). It is an
// old strongman's workshop: Half-Ton Hal the walrus, and a rickety scale as wide as the screen that everybody hangs from.
(function () {
  'use strict';
  var el = Kit.el, esc = Kit.esc, A = window.WeighArt, C = window.CouchCore, fmt = Couch.fmt;
  var INK = '#2c2a55', METAL = ['#c9cfe6', '#8f97bd', '#f8bd50'], CONF = ['#fcc54f', '#e65d47', '#4bbfb3', '#fff3d6', '#9771fa'], DUST = ['#d8c7a2', '#f0e4c6', '#b89f72'], SPARK = ['#fff', '#ffe291', '#fcc54f'], HEAT = ['#fcc54f', '#5fd3c6', '#f7efdf', '#f3ead9', '#ede3d0', '#e6dbc6'];
  // Half-Ton Hal. What he says is in couch/lines.js; S.say(key) picks a line, plays it, and shows it here
  function host(S, box, mood) {
    var h = el('div', { class: 'wo-host' }, [el('div', { class: 'wo-ih', html: A.host(mood || 'idle') }), el('div', { class: 'wo-say' }, [el('span')])]), b = h.lastChild, k = 0; box.appendChild(h);
    S.host(function (txt, ms, pose) {
      var n = ++k; b.firstChild.textContent = txt; b.classList.toggle('long', txt.length > 44); b.style.setProperty('--lw', Math.max.apply(0, txt.split(/[\s-]+/).map(function (w) { return w.length; }))); b.classList.add('on'); box.classList.add('tk'); S.bubble(b); h.firstChild.innerHTML = A.host(pose || 'talk'); h.classList.add('talk'); if (!S.calm) b.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' }); S.sfx('squeak', { vol: .25, rate: .8 });
      S.at(ms, function () { if (k === n) { h.classList.remove('talk'); h.firstChild.innerHTML = A.host('idle'); } }); S.at(ms + 900, function () { if (k === n) { b.classList.remove('on'); box.classList.remove('tk'); } });
    });
    return { el: h, say: S.say };
  }
  function heavy(p, mood, o) {
    o = o || {}; var g = el('div', { class: 'wo-fl' + (p.gone ? ' zz' : '') + (o.cls ? ' ' + o.cls : ''), 'data-i': p.i, style: { '--c': p.color, '--l': p.name.length } }, [el('div', { class: 'wo-sn', html: A.char(p.look, p.color, p.gone ? 'sleep' : mood || 'idle', o.o) }), o.name === false ? null : el('b', { text: p.name })]);
    g.mood = mood || 'idle'; return g;
  }
  function setMood(g, p, m, o) { if (!g) return; var w = p.gone ? 'sleep' : m; g.classList.toggle('zz', !!p.gone); if (g.mood === w) return; g.mood = w; g.firstChild.innerHTML = A.char(p.look, p.color, w, o); }
  function hopEl(S, g, h) { if (!g) return; S.sfx('boing', { vol: .5, rate: 1.1 + Math.random() * .8 }); S.anim(g.firstChild, [{ transform: 'none' }, { transform: 'translateY(8%) scale(1.2,.76)', offset: .14 }, { transform: 'translateY(-' + (h || 110) + '%) scale(.86,1.16) rotate(' + (Math.random() < .5 ? -360 : 360) + 'deg)', offset: .55 }, { transform: 'translateY(6%) scale(1.18,.8)', offset: .86 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out', fill: 'none' }); }
  function plate(S, b, pts, tier, x, hold) { S.plate(b, (pts > 0 ? '+' : pts ? '−' : '') + fmt(Math.abs(pts)), 'amt' + (pts < 0 ? ' dn' : pts ? '' : ' nil') + (tier && pts > 0 ? ' t-' + tier : '') + (x || ''), hold || 4600); }
  function poker(S, root) { return function (i) { hopEl(S, root.querySelector('.wo-fl[data-i="' + i + '"]')); }; }
  function letters(t, cls) { return el('div', { class: 'wo-big ' + (cls || ''), 'aria-label': t }, t.split('').map(function (ch, i) { return el('span', { style: { '--i': i }, 'aria-hidden': 'true', text: ch === ' ' ? '\u00a0' : ch }); })); }
  function dropIn(S, box, d, snd) { [].forEach.call(box.children, function (c, i) { S.anim(c, [{ transform: 'translateY(-140%) rotate(' + (i % 2 ? 50 : -50) + 'deg)', opacity: 0 }, { transform: 'translateY(12%) scale(1.12,.84)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: d + i * 50 }); S.at(d + 260 + i * 50, function () { S.sfx(snd || 'slap', { vol: .45, rate: .9 + i * .05 }); }); }); }
  // hands out for a moment, and then away again
  function calmDown(S, e, p, ms, o) { var k = e._cd = (e._cd || 0) + 1; S.at(ms || 1500, function () { if (e._cd === k && e.isConnected) e.innerHTML = A.char(p.look, p.color, p.gone ? 'sleep' : 'idle', o); }); }
  // The back of the shop: big slow gears in the dark, a string of bulbs and a plank floor
  // a word with a hyphen in it stays in one piece when a line turns
  function tie(t) { return String(t || '').replace(/-/g, '-\u2060'); }
  function shop(n, r) { n.classList.add('shop', 'r' + r); n.appendChild(el('div', { class: 'wo-gears', 'aria-hidden': 'true', html: [14, 10, 18].map(function (k, i) { return '<i class="g' + i + '">' + A.gear(k) + '</i>'; }).join('') })); n.appendChild(el('div', { class: 'wo-bulbs' })); n.appendChild(el('div', { class: 'wo-floor' })); }
  // the string of lights flares when something big happens
  function flare(S, n) { var b = n.querySelector('.wo-bulbs'); if (b) S.anim(b, [{ filter: 'brightness(1.5) saturate(1.5)' }, { filter: 'none' }, { filter: 'brightness(1.4) saturate(1.4)' }, { filter: 'none' }], { duration: 900, easing: 'ease-out', fill: 'none' }); }
  // somebody stamps down: up a little, down hard, dust at their feet, and whoever stands next to them feels it
  function stomp(S, box, g) {
    S.anim(g.firstChild, [{ transform: 'none' }, { transform: 'translateY(6%) scale(1.14,.8)', offset: .16 }, { transform: 'translateY(-62%) scale(.92,1.1)', offset: .5, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'translateY(4%) scale(1.26,.68)', offset: .72 }, { transform: 'scale(.95,1.07)', offset: .86 }, { transform: 'none' }], { duration: 600, easing: 'ease-out', fill: 'none' });
    S.at(430, function () { var m = S.mid(g), l = [].slice.call(box.children), i = l.indexOf(g); S.sfx('thump', { vol: .7 }); [-1, 1].forEach(function (d) { S.burst(m.x + d * m.w * .25, m.y, { shape: 'puff', color: DUST, n: 5, speed: 20, size: 1.3, dir: d < 0 ? 3.5 : -.36, spread: .7, g: -4, life: .6 }); });
      l.forEach(function (e, k) { var d = Math.abs(k - i); if (d && d < 4 && Math.abs(S.mid(e).y - m.y) < m.h) S.anim(e.firstChild, [{ transform: 'none' }, { transform: 'translateY(-' + (15 - d * 4) + '%) rotate(' + (k < i ? -5 : 5) + 'deg)' }, { transform: 'none' }], { duration: 300, delay: d * 45, easing: 'ease-out', fill: 'none' }); }); });
  }
  function phoneTag(S) { var c = S.code(); return c && S.role === 'tv' ? el('div', { class: 'wo-tag', html: '<div class="q">' + Couch.qr(c) + '</div><b>' + esc(c) + '</b>' }) : null; }

  // ── The scale. The beam turns on its pin by the weight that hangs from it, on a slow, badly oiled spring; hook(v) is
  // where the notch at v (0 to 100) hangs right now, on the stage, in px. Everything that hangs asks for that every step. ──
  function rig(S, n, W, o) {
    o = o || {}; var node = S.node, wrap = el('div', { class: 'wo-rig' }), post = el('div', { class: 'wo-post', html: A.stand() }), arm = el('div', { class: 'wo-arm' }), bm = el('div', { class: 'wo-beam' }), pin = el('div', { class: 'wo-pin' }), D, u = 1, P = { x: 0, y: 0 }, a = 0, va = 0, on = [], lock = false, sl = null, sv = 50, sg = 50, svv = 0, was = 0, quiet = 0, bob = 0, vb = 0, lq = null;
    arm.appendChild(bm); wrap.appendChild(post); wrap.appendChild(arm); wrap.appendChild(pin); n.appendChild(wrap);
    var R = { el: wrap, arm: arm, base: function () { return P.y / u + D.hy - D.h / 2; } };
    R.lay = function () {
      u = S.u(); var tall = S.tall(), w = Math.min(node.clientWidth / u - (tall ? 2.5 : 8), 158), s = tall ? .56 : Math.min(1, w / 140); if (!D || Math.abs(D.w - w) > .2 || D.s !== s) { D = A.beam(w, o.no, s); bm.innerHTML = D.svg; wrap.style.width = 'calc(var(--u)*' + w.toFixed(2) + ')'; arm.style.height = 'calc(var(--u)*' + D.h + ')'; bm.style.height = 'calc(var(--u)*' + D.full + ')'; wrap.style.setProperty('--s', s); R.D = D; if (sl) dress(); }
      var m = S.mid(wrap); P = { x: m.x, y: m.t + D.h / 2 * u }; post.style.height = Math.max(0, node.clientHeight - P.y - u * (o.foot == null ? 5 : o.foot)) + 'px'; W.wake();
    };
    function pt(v, dy) { var x = (D.x(v) - D.w / 2) * u, y = dy * u, r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return { x: P.x + x * c - y * s, y: P.y + bob * u + x * s + y * c }; }
    R.hook = function (v) { return pt(v, D.hy - D.h / 2); }; R.top = function (v) { return pt(v, -D.h / 2); }; R.angle = function () { return a; };
    // something heavy is on it (or off it): how heavy, and where
    R.load = function (v, w) { var l = { v: v, w: w }; on.push(l); va += (v - 50) / 50 * w * 9; vb += 9 * w; W.wake(); return l; }; R.unload = function (l) { var i = on.indexOf(l); if (i >= 0) { on.splice(i, 1); va -= (l.v - 50) / 50 * l.w * 7; W.wake(); } };
    R.push = function (q) { if (!S.calm) { va += q; W.wake(); } };
    R.slam = function () { vb += 60; va += 22; W.wake(); };
    R.lock = function () { lock = true; vb += 34; W.wake(); };
    R.plate = function (q) { return bm.querySelector('.bm-n[data-q="' + q + '"]'); };
    R.bump = function (v, z) { var e = R.plate(Math.min(9, Math.floor(v / 10))); if (e) S.anim(e, [{ transform: 'scale(' + (z || 1.35) + ')' }, { transform: 'none' }], { duration: 700, easing: CouchJuice.spring(.28, 3), fill: 'none' }); };
    // the golden slide
    function dress() { var pw = Math.min((D.x1 - D.x0) / 10 * .74, 9.4 * D.s) * 1.5; sl.style.width = 'calc(var(--u)*' + pw.toFixed(2) + ')'; sl.style.top = 'calc(var(--u)*' + (D.h / 2 - pw * 35 / 66).toFixed(2) + ')'; sl.style.marginLeft = 'calc(var(--u)*' + (-pw / 2).toFixed(2) + ')'; sl.style.left = 'calc(var(--u)*' + D.x(sv).toFixed(2) + ')'; }
    R.slideIn = function (v) { sv = sg = v; sl = el('div', { class: 'wo-slide', html: A.slide() }); arm.appendChild(sl); dress(); S.anim(sl, [{ transform: 'translateY(-70vh) rotate(-50deg)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.5,0,1,.7)' }); R.sl = sl; };
    R.slideTo = function (v) { sg = v; W.wake(); }; R.slideAt = function () { return pt(sv, -D.h / 2 - 1.4 * D.s); };
    // how much every notch was worth: gold on the answer, cooler and paler with each step away from it
    // what a weight on each notch is paid, on a strip along the top of the beam, unrolling from the answer (Tim, 2026-12-31: "show
    // all of the scoring that each answer gets along the scale")
    R.pays = function (v, x) {
      var q = Math.floor(v / 10), nw = (D.x1 - D.x0) / 10, z = function (k) { return 'calc(var(--u)*' + k.toFixed(2) + ')'; };
      arm.appendChild(el('div', { class: 'wo-pays', style: { left: z(D.x0), width: z(D.x1 - D.x0), 'font-size': z(Math.min(5, (nw - .45) / 2.45)) } }, C.range(10).map(function (i) {
        var d = Math.abs(i - q), t = el('b', { class: d ? d === 1 ? 'near' : 'off' : 'top', style: { background: HEAT[Math.min(d, HEAT.length - 1)] } }, [el('span', { text: fmt(PAY[d] * x) })]);
        // (each one flips up like a flap, white for a blink)
        S.anim(t, [{ transform: 'perspective(30em) rotateX(-100deg)' }, { transform: 'none' }], { duration: 620, delay: 120 + d * 110, easing: CouchJuice.spring(.42, 2) }); if (!S.calm) { var f = el('i', { class: 'fl' }); t.appendChild(f); S.anim(f, [{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 420, delay: 160 + d * 110, easing: 'linear' }); } return t;
      })));
    };
    // while a group is being paid, its notches stay bright and the rest wait
    R.light = function (v, lo, hi) { var q = Math.floor(v / 10), st = arm.querySelector('.wo-pays'); if (st) [].forEach.call(st.children, function (e, i) { var d = Math.abs(i - q); e.classList.toggle('wait', lo != null && (d < lo || d > hi)); e.classList.toggle('lit', lo > 1 && on.some(function (l) { return Math.floor(l.v / 10) === i; }) && d >= lo && d <= hi); }); };
    R.bands = function (v) { var q = Math.floor(v / 10); C.range(10).forEach(function (i) { var d = Math.abs(i - q), e = R.plate(i); S.at(d * 110, function () { e.querySelector('.pl').style.fill = HEAT[Math.min(d, HEAT.length - 1)]; if (d > 4) e.classList.add('dim'); S.anim(e, [{ transform: 'scale(' + Math.max(1.05, 1.35 - d * .06) + ')' }, { transform: 'none' }], { duration: 640, easing: CouchJuice.spring(.3, 2.6), fill: 'none' }); S.sfx('tock', { vol: Math.max(.15, .6 - d * .08), rate: 1.6 - d * .1 }); }); }); };
    W.hook(function (dt) {
      if (!D) return 0; var t = 0, i; for (i = 0; i < on.length; i++) t += on[i].w * (on[i].v - 50) / 50; if (sl) t += 1.5 * (sv - 50) / 50; t = lock || S.calm ? 0 : (o.max || 5.2) * Math.tanh(t * .3);
      if (S.calm) a = va = 0; else { va += ((lock ? 210 : 17) * (t - a) - (lock ? 9 : 1.35) * va) * dt; a += va * dt; vb += (-240 * bob - 9 * vb) * dt; bob += vb * dt * .1; }
      if (sl) { if (S.calm) { sv = sg; svv = 0; } else { svv += (88 * (sg - sv) - 15.5 * svv) * dt; sv += svv * dt; } sl.style.left = 'calc(var(--u)*' + D.x(sv).toFixed(2) + ')'; var zq = Math.max(0, Math.min(9, Math.floor(sv / 10))); if (zq !== lq) { if (lq != null && !lock && !S.calm && R.cross) R.cross(zq, svv); lq = zq; } }
      quiet -= dt; if (was * va < 0 && quiet <= 0 && Math.abs(a - t) > .5) { quiet = .55; S.sfx('creak', { vol: Math.min(.5, .12 + Math.abs(a - t) * .12), rate: .75 + Math.random() * .5, dur: .5 }); } was = va;
      arm.style.rotate = a.toFixed(3) + 'deg'; arm.style.translate = pin.style.translate = '0 calc(var(--u)*' + bob.toFixed(3) + ')';
      return Math.abs(va) * 6 + Math.abs(t - a) * 8 + Math.abs(svv) + Math.abs(vb);
    });
    R.lay(); return R;
  }
  // A weight on a hook: a pendulum, whatever its hook is doing. at(): where the hook is; its ring is .09 of it from the top
  // and what hangs from it hangs .86 below that
  function hang(S, b, at) {
    var L = b.sz * .62, hx = null, hv = 0, ax = 0;
    // how high it stands right now: it is drawn from its feet up, so one that has shrunk or bounces has its ring lower or higher
    // than a full one, and has to hang that much closer to its hook or farther from it
    function tall() { return b.sz * b.z * (1 + Math.max(-.45, Math.min(.5, b.s))); }
    if (b.phi == null) { b.phi = 0; b.vphi = 0; } var h0 = at(); b.hx = h0.x; b.hy = h0.y; b.at = at; b.mode = 'own';
    b.own = function (b, dt) {
      var h = at(), v; if (hx == null) hx = h.x; v = (h.x - hx) / dt; ax += (Math.max(-9000, Math.min(9000, (v - hv) / dt)) - ax) * .3; hv = v; hx = h.x;
      if (S.calm) b.phi = b.vphi = 0; else { b.vphi += (-(S.u() * 330 / L) * Math.sin(b.phi) + ax / L * Math.cos(b.phi) - (b.g_ && b.g_.lv ? 3.6 : 2.4) * b.vphi) * dt; b.vphi = Math.max(-14, Math.min(14, b.vphi)); var mx = b.g_ && b.g_.lv ? .75 : 1.2, z = b.phi + b.vphi * dt; if (Math.abs(z) > mx) { z = mx * (z < 0 ? -1 : 1); b.vphi *= -.3; } b.phi = z; }
      var l = tall() * .91; b.hx = h.x; b.hy = h.y; b.x = h.x - Math.sin(b.phi) * l; b.y = h.y + Math.cos(b.phi) * l; b.r = b.phi * 57.3; return Math.abs(b.vphi) * 30 + Math.abs(b.phi) * 20;
    };
    b.under = function (f) { var l = tall() * (f || .86); return { x: b.hx - Math.sin(b.phi) * l, y: b.hy + Math.cos(b.phi) * l }; };
  }

  // Everybody on the scale at once, each on a notch of their own (the lobby, who has sent something in, who came second to
  // last): from the middle outward, so it stays about level; every other one on a longer chain, so there is room for names
  var ORDER = [4, 5, 2, 7, 3, 6, 1, 8, 0, 9];
  function rack(S, n, W, rg, o) {
    o = o || {}; var on = {}, k = 0, api = { on: on }, M = 1;
    function avail(m) { var k = o.keep, u = S.u(); if (typeof k === 'function') k = k(); if (m > 10 && o.bots !== false) k = 3.5; return S.node.clientHeight / u - (k || 3.5) - rg.base(); }
    function levels(m) { return m > 10 ? 3 : m < 2 ? 1 : S.tall() && m > 2 && avail(m) > 27 ? 3 : 2; }
    function spotOf(i, m) { if (i >= 10) return { v: i === 10 ? 5 : 95, low: S.tall() && i > 10 ? 1 : 2 }; var q = ORDER[i]; return { v: q * 10 + 5, low: S.tall() || m < 11 ? q % levels(m) : q % 2 }; }
    // how big they are, how far down the next row starts and how wide a name may be: worked out from the room there is, so a
    // name never lies on the row below it or on the name beside it (Tim, 2026-12-30)
    function geo(m) {
      var u = S.u(), tall = S.tall(), n = levels(m), room = avail(m) / n, fs = tall ? (room < 9.5 ? 2.2 : 2.7) : room < 14.5 ? 3.7 : 4.4, sz = Math.max(tall ? 4 : 5.6, Math.min(tall ? 7.6 : o.size || 12, (room - 1.5 * fs) / .91));
      return { sz: sz * u, fs: fs, drop: Math.min(sz * .91 + 1.5 * fs, room) * u, wide: (rg.D.x1 - rg.D.x0) / 10 * (tall ? n : 2) - 1.4 };
    }
    function dress(b) { var g = geo(M), e = b.el; e.classList.toggle('lf', b.pl.v > 88); b.sz = g.sz * (b.big || 1); b.drop_ = g.drop; e.style.setProperty('--jw', b.sz + 'px'); e.style.setProperty('--nf', Math.min(g.fs, g.wide / (b.p.name.length * .5 + 1.2)).toFixed(2)); }
    api.add = function (p, i, m, q) {
      q = q || {}; if (on[p.i]) return on[p.i]; M = m; var u = S.u(), pl = spotOf(i, m), sz = geo(m).sz * (q.big || 1), f = heavy(p, q.mood || 'shock', { cls: 'hung ' + (q.cls || '') + (p.cpu && o.bots !== false ? ' bot' : ''), o: q.o }), side = pl.v < 50 ? -1 : 1, fr = q.from || { x: S.node.clientWidth * (side < 0 ? -.12 : 1.12), y: S.node.clientHeight * (.2 + Math.random() * .3) };
      var b = on[p.i] = W.body(f, { x: fr.x, y: fr.y, w: sz }); b.big = q.big; b.pl = pl; b.p = p; dress(b); f.style.zIndex = 7 + pl.low; if (q.add) f.appendChild(q.add);
      var at = function () { var h = rg.hook(b.pl.v), d = b.pl.low * b.drop_; return { x: h.x - Math.sin(b.lag || 0) * d, y: h.y + d }; }; b.lag = 0;
      if (pl.low) b.chain = null;
      b.toss(function () { var h = at(); return { x: h.x, y: h.y + b.sz * .91 }; }, { T: q.T || .55, spin: side * 360, land: 1, hit: function () {
        var vx = b.vx; b.phi = 0; b.vphi = Math.max(-8, Math.min(8, -vx / b.sz * 1.2)); hang(S, b, at); b.held = true; b.vs = -5; b.load = rg.load(b.pl.v, .55); rg.bump(b.pl.v, 1.2); var h = at(); S.burst(h.x, h.y, { shape: 'star', color: SPARK, n: 7, speed: 28, size: .7 });
        S.sfx('clank', { vol: .6, rate: .9 + (k++ % 6) * .09 }); S.sfx('thump', { vol: .35 }); api.mood(p.i, q.then || 'happy'); if (pl.low) b.chain = W.cord({ a: function () { return rg.hook(b.pl.v); }, b: at, w: u * .55, color: INK, kind: 'line', slack: 1, n: 6 }); if (q.hit) q.hit(b); nudge(b);
      } }); S.sfx('whoosh', { vol: .35, rate: 1.1 }); S.sfx('chain', { vol: .3, dur: .25 }); return b;
    };
    // whoever hangs beside a new arrival gets a knock, and passes it on
    function nudge(b, k) { if (S.calm) return; Object.keys(on).forEach(function (i) { var o = on[i], d = o.pl.v - b.pl.v, z = Math.abs(d) / 10; if (o === b || !o.held || z > 4) return; S.at(z * 70, function () { if (!o.held) return; o.vphi += (d < 0 ? 1 : -1) * (k || 3.4) / z; if (z < 2) o.vs -= 1.6; }); }); }
    S.antics(function () { return Object.keys(on).map(function (i) { return on[i].held && !on[i].p.gone ? on[i].el.firstChild : null; }); }, { odds: .75, gap: o.gap, act: function (e) {
      var b = Object.keys(on).map(function (i) { return on[i]; }).filter(function (x) { return x.el.firstChild === e; })[0], d; if (!b) return; d = b.pl.v < 50 ? 1 : -1;
      if (Math.random() < .5) { b.vphi += d * 6; b.vs = 3; S.at(260, function () { S.sfx('clank', { vol: .14, rate: 1.5 }); nudge(b, 5); }); }   // a swing that knocks the next one
      else { b.vs = 7; S.at(150, function () { S.sfx('boing', { vol: .12, rate: 1.5 }); rg.push(d * -4); }); }
    } });
    api.off = function (i) { var b = on[i]; if (!b) return; delete on[i]; if (b.load) rg.unload(b.load); if (b.chain) b.chain.drop(); b.held = false; S.sfx('down', { vol: .3 }); b.fall({ floor: S.node.clientHeight + b.sz * 1.4, vy: -S.u() * 30, vr: 140, vx: (Math.random() - .5) * S.u() * 40, bounce: 0, done: function () { b.el.remove(); b.drop(); } }); S.at(1600, function () { b.el.remove(); b.drop(); }); };
    api.mood = function (i, m, o2) { var b = on[i]; if (!b) return; var p = b.p; b.el.classList.toggle('zz', !!p.gone); b.el.firstChild.innerHTML = A.char(p.look, p.color, p.gone ? 'sleep' : m, o2 || b.o); b.el.mood = m; b.el.firstChild._cd = (b.el.firstChild._cd || 0) + 1; if (m === 'happy') calmDown(S, b.el.firstChild, p, 1500, o2 || b.o); };
    api.poke = function (i) { var b = on[i]; if (!b) return false; S.sfx('boing', { vol: .45, rate: 1 + Math.random() * .7 }); if (b.held) { b.vphi += (Math.random() < .5 ? -1 : 1) * 7; b.vs = 6; rg.push((50 - b.pl.v) * .12); } return true; };
    // as more arrive some go onto a longer chain
    api.spread = function (list) { M = list.length; list.forEach(function (p, i) { var b = on[p.i]; if (!b) return; dress(b); var pl = spotOf(i, list.length); if (pl.v === b.pl.v && pl.low === b.pl.low) return; b.pl = pl; b.el.style.zIndex = 7 + pl.low; if (b.load) { rg.unload(b.load); b.load = rg.load(pl.v, .55); } if (b.held) { b.vphi += (Math.random() - .5) * 6; if (pl.low && !b.chain) b.chain = W.cord({ a: function () { return rg.hook(b.pl.v); }, b: b.at, w: S.u() * .55, color: INK, kind: 'line', slack: 1, n: 6 }); else if (!pl.low && b.chain) { b.chain.drop(); b.chain = null; } } }); };
    api.lay = function () { Object.keys(on).forEach(function (i) { dress(on[i]); }); };
    return api;
  }

  var SC = {};
  var PHONE = '<svg viewBox="0 0 40 60" aria-hidden="true"><rect x="4" y="3" width="32" height="54" rx="7" fill="#2c2a55"/><rect x="8" y="9" width="24" height="38" rx="2" fill="#fff3d6"/><path d="M20 15v8a5 5 0 1 1-5 5" fill="none" stroke="#e65d47" stroke-width="4.5" stroke-linecap="round"/><circle cx="20" cy="52" r="2.4" fill="#fff3d6"/></svg>';
  // ── The door: everybody who joins swings in and hangs from the scale ──
  SC.lobby = function (n, P, S) {
    shop(n, 1); n.classList.add('wo-lobby');
    n.appendChild(el('div', { class: 'wo-logo', html: A.logo() }));
    n.appendChild(el('div', { class: 'wo-scan' }, [el('div', { class: 'wo-q', html: P.code ? Couch.qr(P.code) : '' }), el('div', { class: 'wo-scan2' }, [el('span', { class: 'ph', html: PHONE }), Couch.addr(), el('div', { class: 'wo-code', 'aria-label': 'The code is ' + P.code }, String(P.code || '').split('').map(function (x) { return el('i', { text: x }); }))])]));
    var W = S.world(n, { z: 6 }), rg = rig(S, n, W, { foot: 4, max: 2.4 }), rk = rack(S, n, W, rg, { keep: function () { return S.tall() || S.node.classList.contains('short') ? 3 : 12; } }), H = host(S, n), first = true, here = 0;
    S.at(1500, function f() { H.say('lobby', { filler: 1 }); S.at(17000 + Math.random() * 8000, f); }); S.at(5200, function f() { rg.push(Math.random() < .5 ? -7 : 7); S.at(6500 + Math.random() * 4000, f); });
    S.at(1500, function () { flare(S, n); });
    if (!S.calm) { S.anim(n.querySelector('.wo-logo'), [{ transform: 'translateY(-130%) rotate(-14deg)' }, { transform: 'none' }], { duration: 1100, delay: 100, easing: CouchJuice.spring(.42, 2.4) }); S.at(420, function () { S.sfx('chain', { vol: .6 }); S.sfx('clunk', { vol: .7 }); }); S.at(700, function () { S.sfx('tada', { vol: .5 }); }); }
    return {
      lay: function () { rg.lay(); rk.lay(); }, poke: function (i) { rk.poke(i); },
      update: function (P) {
        var ps = P.players, cap = ps.filter(function (p) { return !p.cpu && !p.gone; })[0], key = {}; ps.forEach(function (p) { key[p.i] = p; });
        Object.keys(rk.on).forEach(function (i) { var b = rk.on[i], p = key[i]; if (!p || p.name !== b.p.name || p.cpu !== b.p.cpu) rk.off(i); });
        var d = first ? 500 : 0, z = 0; ps.forEach(function (p, i) {
          var b = rk.on[p.i]; if (!b) { S.at(d + z++ * (first ? 130 : 60), function () { rk.add(p, i, ps.length, { add: Couch.wit(p) }); if (cap && cap.i === p.i) rk.on[p.i].el.classList.add('cap'); }); return; }
          var ch = b.p.look !== p.look || b.p.color !== p.color, z0 = b.p.gone !== p.gone; b.p = p; if (ch || z0) { b.el.style.setProperty('--c', p.color); rk.mood(p.i, 'happy'); if (ch) { S.sfx('pop'); b.vs = 7; b.vphi += 3; } } b.el.classList.toggle('cap', cap === p);
        }); rk.spread(ps);
        var ppl = ps.filter(function (p) { return !p.cpu; }).length; if (!first && ppl > here) S.at(500, function () { H.say('join'); }); here = ppl; first = false;
      }
    };
  };

  // ── Get ready: a mortar, a very small car, a balloon ──
  var KIND = ['', { t: 'Say it!', k: 'mortar' }, { t: 'Draw it!', k: 'car' }, { t: 'Mash it!', k: 'balloon' }];
  var ST = 'stroke="#2c2a55" stroke-width="4.08" stroke-linejoin="round" stroke-linecap="round"';
  var PROP = {
    mortar: '<svg viewBox="0 0 400 220"><g ' + ST + '><path d="M96 24h208l-26 120c-6 34-32 52-78 52s-72-18-78-52z" fill="#3c3a73"/><path d="M80 8h240v30H80z" fill="#f8bd50"/><path d="M112 92h176M124 138h152" fill="none" stroke="#f8bd50" stroke-width="9"/><path d="M58 214l40-74h204l40 74z" fill="#ca4651"/><circle cx="112" cy="196" r="22" fill="#f8bd50"/><circle cx="288" cy="196" r="22" fill="#f8bd50"/><path d="M284 118q50 4 52-34" fill="none" stroke="#fff3d6" stroke-width="8"/></g><g class="fz" transform="translate(336 80)"><path d="M0-22 6-7 22 0 6 7 0 22-6 7-22 0-6-7z" fill="#fcc54f" stroke="#e65d47" stroke-width="4"/></g></svg>',
    car: '<svg viewBox="0 0 400 220"><g ' + ST + '><path d="M30 110c0-26 20-40 50-40h210c40 0 80 24 80 56v40c0 14-8 20-20 20H52c-14 0-22-8-22-22z" fill="#fcc54f"/><path d="M30 134h340v32c0 14-8 20-20 20H52c-14 0-22-8-22-22z" fill="#e65d47"/><path d="M262 72l20-46h12l6 48" fill="#bfeaf2"/><path d="M96 72c0-20 10-30 26-30h14" fill="none"/><circle cx="104" cy="184" r="34" fill="#2c2a55"/><circle cx="104" cy="184" r="15" fill="#fff3d6"/><circle cx="300" cy="184" r="34" fill="#2c2a55"/><circle cx="300" cy="184" r="15" fill="#fff3d6"/><circle cx="356" cy="118" r="13" fill="#fff3d6"/><path d="M40 82q-24-4-26-22" fill="none"/><circle cx="14" cy="50" r="13" fill="#e65d47"/></g><g fill="#fff3d6"><circle cx="80" cy="104" r="8"/><circle cx="140" cy="100" r="8"/><circle cx="200" cy="106" r="8"/><circle cx="258" cy="100" r="8"/></g></svg>',
    balloon: '<svg viewBox="0 0 400 220"><g ' + ST + '><path d="M84 40V-40M316 40V-40" fill="none"/><path d="M70 40h260l-22 156c-2 12-8 18-20 18H112c-12 0-18-6-20-18z" fill="#d39b5a"/><path d="M82 92h236M90 146h220M140 44l8 168M200 44v168M260 44l-8 168" fill="none" stroke="#956536" stroke-width="5"/><path d="M58 24h284v26H58z" fill="#e65d47"/></g></svg>'
  };
  var BALLOON = '<svg viewBox="0 0 400 330"><g ' + ST + '><path d="M200 6C80 6 26 86 26 166c0 66 40 112 66 160h216c26-48 66-94 66-160C374 86 320 6 200 6z" fill="#9771fa"/><path d="M200 6c-60 40-84 90-84 160 0 66 16 112 26 160h116c10-48 26-94 26-160 0-70-24-120-84-160z" fill="#fcc54f"/><path d="M200 6c-22 40-34 90-34 160 0 66 6 112 12 160h44c6-48 12-94 12-160 0-70-12-120-34-160z" fill="#9771fa"/></g></svg>';
  function sticker(i) { return '<svg viewBox="0 0 100 100"><g stroke="#2c2a55" stroke-width="2.72" stroke-linejoin="round" stroke-linecap="round">' + i + '</g></svg>'; }
  // What to do, acted out in two pictures that move: make something, then everybody else hangs it on the scale
  var PEN = '<path d="M62 78 30 46l12-12 32 32 3 15z" fill="#fcc54f"/><path d="M30 46l12-12" fill="none"/>';
  var MINI = '<g class="mb"><path d="M50 40v52M34 94h32" fill="none" stroke-width="6"/><g class="ma"><rect x="6" y="30" width="88" height="13" rx="5" fill="#fcc54f"/>' + [16, 33, 50, 67, 84].map(function (x, i) { return '<path d="M' + x + ' 43v5a4 4 0 1 1-4 4" fill="none" stroke-width="3.4"/><circle cx="' + x + '" cy="36.500" r="2.600" fill="' + (i === 3 ? '#e65d47' : '#2c2a55') + '" stroke="none"/>'; }).join('').replace(/\.500/g, '.5').replace(/\.600/g, '.6') + '<g class="mw"><circle cx="67" cy="54" r="4" fill="none" stroke-width="3.4"/><circle cx="67" cy="71" r="14" fill="#4bbfb3"/><path d="M62 69v2M72 69v2M62 76q5 4 10 0" fill="none" stroke-width="3"/></g></g></g>';
  var HOW = {
    1: ['<rect x="14" y="20" width="72" height="50" rx="10" fill="#fff"/><path class="wl" d="M26 38h48M26 53h30" fill="none" stroke="#3d66d6" stroke-width="6"/><path d="M34 70l-4 17 19-17" fill="#fff"/>', MINI],
    2: ['<rect x="12" y="14" width="66" height="56" rx="6" fill="#fff"/><path class="wl" d="M22 56q8-30 20-10t24-20" fill="none" stroke="#e65d47" stroke-width="6"/><g class="wp" transform="translate(18 14)">' + PEN + '</g>', MINI],
    3: ['<g class="mx1"><circle cx="24" cy="28" r="15" fill="#4bbfb3"/></g><g class="mx2"><rect x="62" y="14" width="28" height="28" rx="5" fill="#e65d47"/></g><path d="M30 50l12 10M70 48L58 60" fill="none"/><g class="mx3"><path d="M50 60a16 16 0 0 0 0 32z" fill="#4bbfb3"/><path d="M50 60h13q3 0 3 3v26q0 3-3 3H50z" fill="#e65d47"/></g>', MINI]
  };
  SC.ready = function (n, P, S) {
    var K = KIND[P.rk], live = P.players.filter(function (p) { return !p.left; }); shop(n, P.rk); n.classList.add('wo-ready');
    var ttl = letters('Round ' + P.round, 'ttl'), sub = letters(K.t, 'sub'), x2 = P.x > 1 ? el('div', { class: 'wo-x2' }, [el('b', { text: '×2' })]) : null;
    var how = el('div', { class: 'wo-how', html: HOW[P.rk].map(function (h, i) { return '<i style="--k:' + i + '">' + sticker(h) + '</i>'; }).join('') });
    var rs = el('div', { class: 'wo-rs ' + K.k }, [K.k === 'balloon' ? el('div', { class: 'wo-env', html: BALLOON }) : null, el('div', { class: 'wo-pile' }), el('div', { class: 'wo-prop', html: PROP[K.k] })]), pile = rs.querySelector('.wo-pile'), tray = el('div', { class: 'wo-tray' });
    n.appendChild(rs); n.appendChild(ttl); n.appendChild(sub); if (x2) n.appendChild(x2); n.appendChild(how); n.appendChild(tray); tray.classList.toggle('two', live.length > (S.tall() ? 5 : 7) || !S.tall() && live.some(function (p) { return p.name.length > 7; })); n.style.setProperty('--n', Math.max(5, live.length)); S.even(tray);
    var H = host(S, n), G = {}, inn = {}, gone = false, cnt = 0, last = 0; live.forEach(function (p) { tray.appendChild(G[p.i] = heavy(p, 'sleep')); });
    dropIn(S, ttl, 160); S.anim(sub, [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.2) rotate(4deg)', offset: .6 }, { transform: 'none' }], { duration: 420, delay: 900 }); S.at(1080, function () { S.sfx('stamp'); S.shake(.8); });
    if (x2) { S.anim(x2, [{ transform: 'scale(4) rotate(-90deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 1500 }); S.at(1860, function () { S.sfx('gong', { vol: .6 }); var m = S.mid(x2); S.burst(m.x, m.y, { shape: 'star', color: CONF, n: 26, speed: 44 }); }); }
    [].forEach.call(how.children, function (h, i) { S.anim(h, [{ transform: 'translateX(-60vw) rotate(-300deg)' }, { transform: 'none' }], { duration: 560, delay: 1200 + i * 380 }); });
    S.anim(rs, K.k === 'car' ? [{ transform: 'translateX(-130vw)' }, { transform: 'translateX(4%) rotate(3deg)', offset: .8 }, { transform: 'none' }] : K.k === 'balloon' ? [{ transform: 'translateY(-120vh)' }, { transform: 'translateY(3%)', offset: .75 }, { transform: 'none' }] : [{ transform: 'translateY(120%)' }, { transform: 'translateY(-7%)', offset: .7 }, { transform: 'none' }], { duration: 760, delay: 320 });
    S.at(500, function () { S.sfx(K.k === 'car' ? 'honk' : K.k === 'balloon' ? 'whoosh' : 'thump'); }); if (P.round === P.rk) S.at(700, function () { H.say('r' + P.rk); });   // (these lines say which round it is; the extra round and the one after it go without)
   
    S.at(2900, function () { S.tell('tell' + P.rk, P.rk === 3 ? 2 : 3, function (k) { if (gone) return false; var h = how.children[Math.min(k, 1)]; how.classList.toggle('two', k > 0); S.sfx('pop', { vol: .5 }); S.anim(h, [{ transform: 'scale(1.22) rotate(6deg)' }, { transform: 'none' }], { duration: 900, easing: CouchJuice.spring(.3, 3), fill: 'none' }); }); });
    // up to twelve in a pile: five, four, three
    var slots = []; [[5, 0], [4, 1], [3, 2]].forEach(function (r) { var o = C.range(r[0]).sort(function (a, b) { return Math.abs(a - (r[0] - 1) / 2) - Math.abs(b - (r[0] - 1) / 2); }); o.forEach(function (k) { slots.push([(k - (r[0] - 1) / 2), r[1]]); }); });
    function jump(p) {
      var g = G[p.i]; if (!g || inn[p.i]) return; inn[p.i] = 1; var a = S.mid(g.firstChild), c = heavy(p, 'happy', { name: false }), sl = slots[cnt++ % 12]; c.style.setProperty('--x', sl[0]); c.style.setProperty('--y', sl[1]); c.style.zIndex = 5 - sl[1]; pile.appendChild(c); g.classList.add('off');
      var b = S.mid(c), dx = a.x - b.x, dy = a.y - b.y, sp = dx > 0 ? -540 : 540; S.sfx('boing', { vol: .6, rate: 1 + Math.random() * .7 });
      S.anim(c.firstChild, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.2,.7)' }, { transform: 'translate(' + dx * .5 + 'px,' + (Math.min(dy, 0) - S.u() * 30) + 'px) rotate(' + sp * .6 + 'deg)', offset: .5 }, { transform: 'rotate(' + sp * 1.3333 + 'deg) scale(1.2,.72)', offset: .88 }, { transform: 'rotate(' + sp * 1.3333 + 'deg)' }], { duration: 720, easing: 'linear' });
      S.at(640, function () { S.sfx('spring', { vol: .4, rate: 1.4 }); calmDown(S, c.firstChild, p, 700); var m = S.mid(c); S.burst(m.x, m.y + m.h * .3, { shape: 'puff', color: DUST, n: 6, speed: 18, size: 1.2, g: -4, life: .6 }); S.burst(m.x, m.t, { shape: 'glint', color: '#fff', n: 1, speed: 0, g: 0, size: 1.4, life: .5 }); S.anim(rs, [{ transform: 'none' }, { transform: 'translateY(1.6%) scale(1.01,.98)' }, { transform: 'none' }], { duration: 200, fill: 'none' }); });
    }
    function off() {
      n.classList.add('go'); var u = S.u(), m;
      if (K.k === 'mortar') { S.sfx('sizzle', { dur: .5 }); S.at(420, function () { m = S.mid(pile); S.sfx('cannon'); S.shake(2.4); S.burst(m.x, m.y + m.h * .4, { shape: 'drop', color: ['#fff', '#fff3d6', '#ffdba3'], n: 60, speed: 60, dir: -1.57, spread: 1.6, size: 2.6, g: -6, life: 1.1 }); S.burst(m.x, m.y, { color: CONF, n: 60, speed: 90, dir: -1.57, spread: 1.3 }); [].forEach.call(pile.children, function (c, k) { S.anim(c, [{ transform: 'none' }, { transform: 'translate(' + (k % 2 ? 1 : -1) * (8 + k * 5) * u + 'px,-130vh) rotate(' + (k % 2 ? 900 : -900) + 'deg)' }], { duration: 760, delay: k * 18, easing: 'cubic-bezier(.1,.7,.4,1)' }); }); S.sfx('squeal', { at: 60 }); }); }
      else if (K.k === 'car') { S.sfx('honk'); S.anim(rs, [{ transform: 'none' }, { transform: 'translateX(-8%) rotate(-6deg)', offset: .3 }, { transform: 'translateX(130vw) rotate(4deg)' }], { duration: 950, easing: 'cubic-bezier(.5,0,.8,.4)' }); S.at(300, function () { m = S.mid(rs); S.sfx('zip'); S.burst(m.l, m.y + m.h * .4, { shape: 'drop', color: ['#fff', '#e8e0ff'], n: 40, speed: 40, dir: 3.14, spread: 1, size: 2, g: -4 }); }); }
      else { S.sfx('up'); S.anim(rs, [{ transform: 'none' }, { transform: 'translateY(4%)', offset: .25 }, { transform: 'translate(6vw,-140vh) rotate(6deg)' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.7,.5)' }); S.sfx('cheer', { vol: .5, dur: 1 }); }
    }
    return { poke: function (i) { hopEl(S, pile.querySelector('.wo-fl[data-i="' + i + '"]') || tray.querySelector('.wo-fl[data-i="' + i + '"]')); },
      update: function (P) {
        P.players.forEach(function (p) { if (G[p.i]) G[p.i].classList.toggle('zz', !!p.gone); });
        P.ready.forEach(function (i, k) { var p = P.players[i]; if (p) { var w = 700 + k * 70; if (!inn[i] && !gone) last = Math.max(last, Date.now() + w + 760); S.at(w, function () { jump(p); }); } });
        if (!gone && live.every(function (p) { return P.ready.indexOf(p.i) >= 0 || P.players[p.i].gone; })) { gone = true; S.at(Math.max(900, last - Date.now()), off); }
      } };
  };

  // ── Everybody makes a clue, standing at easels on the shop floor. Whoever has sent theirs in goes up on the scale ──
  SC.make = function (n, P, S) {
    shop(n, P.rk); n.classList.add('wo-make'); var wr = P.kind === 'write', W = S.world(n, { z: 6 });
    var t = el('div', { class: 'wo-clock' }); n.appendChild(el('div', { class: 'wo-wtop' }, [el('span', { class: 'ph', html: PHONE }), el('h2', { text: wr ? 'Clues, please!' : P.kind === 'mash' ? 'Mash them together!' : 'Draw your clue!' })])); n.appendChild(t); S.clock(t);
    var rg = rig(S, n, W, { foot: 4, max: 2.4 }), rk = rack(S, n, W, rg, { bots: false, keep: function () { return (S.node.clientHeight - S.mid(pen).t) / S.u() + .6; } }), pen = el('div', { class: 'wo-pen mk' }), H = host(S, n), G = {}, dn = {}, live = P.players.filter(function (p) { return P.todo[p.i]; }); n.appendChild(pen); var tag = phoneTag(S); if (tag) n.appendChild(tag);
    var EASEL = '<svg viewBox="0 0 60 70" aria-hidden="true"><g stroke="#2c2a55" stroke-width="2.04" stroke-linejoin="round" stroke-linecap="round"><path d="M16 68 30 8l14 60" fill="none" stroke="#945e33" stroke-width="4"/><rect x="6" y="14" width="48" height="36" rx="3" fill="#fffdf6"/></g><path class="sq" d="M13 42q6-22 12-8t10-10 12 14" fill="none" stroke="#e65d47" stroke-width="4" stroke-linecap="round"/></svg>', NOTE = '<svg viewBox="0 0 60 70" aria-hidden="true"><g stroke="#2c2a55" stroke-width="2.04" stroke-linejoin="round" stroke-linecap="round"><path d="M8 10h44v30H30L18 52V40H8z" fill="#fffdf6"/></g><g class="dt" fill="#2c2a55"><circle cx="20" cy="25" r="3.4"/><circle cx="30" cy="25" r="3.4"/><circle cx="40" cy="25" r="3.4"/></g></svg>';
    live.forEach(function (p, k) { var g = G[p.i] = heavy(p, 'think'); g.appendChild(el('div', { class: 'wo-ez', html: wr ? NOTE : EASEL })); pen.appendChild(g); S.anim(g.firstChild, [{ transform: 'translateY(-90vh) rotate(-400deg)' }, { transform: 'none' }], { duration: 420, delay: 100 + k * 70, easing: 'cubic-bezier(.4,0,.9,.6)' }); S.at(520 + k * 70, function () { S.sfx('thump', { vol: .5, rate: .8 + k * .05 }); S.anim(g.firstChild, [{ transform: 'scale(1.3,.66)' }, { transform: 'none' }], { duration: 600, easing: CouchJuice.spring(.35, 2.4) }); }); }); pen.classList.toggle('two', !S.tall() && (pen.children.length > 7 || P.players.some(function (p) { return !p.left && p.name.length > 9; }))); pen.style.setProperty('--n', Math.max(5, live.length));
    S.at(900, function () { H.say('go'); }); S.at(28000, function f() { H.say('nag', { filler: 1 }); S.at(34000 + Math.random() * 16000, f); }); S.at(4000, function f() { rg.push(Math.random() < .5 ? -6 : 6); S.at(5000 + Math.random() * 5000, f); });
    var up = 0; S.antics(function () { return live.map(function (p) { return G[p.i] && !G[p.i].classList.contains('gone') ? G[p.i].firstChild : null; }); }, { gap: 3600 });
    return { lay: function () { rg.lay(); rk.lay(); }, poke: function (i) { if (!rk.poke(i)) hopEl(S, G[i]); }, update: function (P) { live.forEach(function (p0) { var p = P.players[p0.i], g = G[p.i], on = P.todo[p.i] && P.todo[p.i][0]; if (!g) return; if (on && !dn[p.i]) { dn[p.i] = 1; S.at(S.calm ? 0 : 60 + Math.random() * 200, function () { var m = S.mid(g.firstChild), z = g.querySelector('.wo-ez'); if (z && !S.calm) { var q = S.mid(z); S.fling(n, z.innerHTML, 'sent', { x: q.x, y: q.y }, { x: S.node.clientWidth / 2, y: -S.u() * 8 }, { w: q.w, T: 760, spin: q.x < S.node.clientWidth / 2 ? 400 : -400, up: S.u() * 10, z: .5 }); } S.burst(m.x, m.y + m.h * .4, { shape: 'puff', color: DUST, n: 8, speed: 22, size: 1.4, g: -4, life: .6 }); g.classList.add('gone'); S.sfx('ding', { vol: .5, rate: 1.1 }); rk.add(p, up++, live.length, { from: { x: m.x, y: m.t + m.h } }); }); } if (!on) setMood(g, p, 'think'); }); } };
  };

  // ── A clue on the show: what was asked, the two ends of the scale, and the clue itself. Then the guesses ──
  SC.show = SC.guess = SC.reveal = function (n, P, S) {
    shop(n, P.rk); n.classList.add('wo-clue', P.kind); var by = P.players[P.by], st = '', W = S.world(n, { z: 6 });
    var ask = P.ask ? el('div', { class: 'wo-ask' }, [el('span', { text: tie(P.ask) })]) : null, card = el('div', { class: 'wo-card' }), txt = null;
    if (P.kind === 'write') { txt = el('span', { class: 'cl', text: P.text }); card.appendChild(txt); } else card.classList.add('pic');
    var la = el('div', { class: 'wo-end a' }, [el('span', { text: P.a })]), lb = el('div', { class: 'wo-end b' }, [el('span', { text: P.b })]);
    var who = heavy(by, 'idle', { cls: 'who' }), t = el('div', { class: 'wo-clock sm' }), num = el('div', { class: 'wo-num', html: C.range(P.n[1]).map(function (k) { return '<i' + (k < P.n[0] ? ' class="on"' : '') + '></i>'; }).join('') });
    n.appendChild(el('div', { class: 'wo-top' }, [card, ask])); n.appendChild(who); n.appendChild(num); n.appendChild(t); S.clock(t);
    var BELT = '<svg viewBox="0 0 100 40" aria-hidden="true"><path d="M2 13Q50 25 98 13V27Q50 39 2 27z" fill="#e65d47" stroke="#2c2a55" stroke-width="4" stroke-linejoin="round"/><ellipse cx="50" cy="24" rx="23" ry="15" fill="#fcc54f" stroke="#2c2a55" stroke-width="4"/><path d="M50 13l3.3 7 7.7.9-5.7 5.2 1.5 7.5L50 30l-6.8 3.6 1.5-7.5-5.7-5.2 7.7-.9z" fill="#fff"/></svg>';
    var F = {}, rg = rig(S, n, W, { no: P.kind === 'mash' ? 'm' : 'n', foot: 9 }), pen = el('div', { class: 'wo-pen' }), H = host(S, n), G = {}; rg.arm.appendChild(la); rg.arm.appendChild(lb);
    if (txt) S.fit(txt, S.tall() ? 13 : 11.5, 3, { px: 7, py: S.tall() ? 6.5 : 5, box: card }); if (ask) S.fit(ask.firstChild, S.tall() ? 3.4 : 4, 2, { px: S.tall() ? 7 : 6, py: 1, box: ask }); S.fit(la.firstChild, 4.4, 1.7, { px: 3.4, py: 1.4, box: la }); S.fit(lb.firstChild, 4.4, 1.7, { px: 3.4, py: 1.4, box: lb, mate: la.firstChild });
    n.appendChild(pen); P.guessers.forEach(function (i) { var g = G[i] = heavy(P.players[i], 'think'); pen.appendChild(g); }); pen.classList.toggle('two', !S.tall() && (pen.children.length > 7 || P.players.some(function (p) { return !p.left && p.name.length > 9; }))); pen.style.setProperty('--n', Math.max(5, P.guessers.length)); S.even(pen);
    if (P.kind !== 'write') (function g(k) { var s = Couch.artOf(P.art); if (s) card.appendChild(Couch.art(s, { ms: P.phase === 'show' ? 2900 : 0, wait: 900 })); else if (k < 40) S.at(200, function () { g(k + 1); }); })(0);
    var quick = P.phase !== 'show';
    S.anim(card, [{ transform: 'translateY(-130%) rotate(-9deg)' }, { transform: 'none' }], { duration: quick ? 500 : 900, delay: quick ? 0 : 500, easing: CouchJuice.spring(.5, 2) }); if (!quick) S.at(720, function () { S.sfx('chain', { vol: .7 }); S.sfx('thump'); S.shake(.6); rg.push(16); });
    if (ask) { S.anim(ask, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 520, delay: quick ? 0 : 120, easing: CouchJuice.spring(.5, 1.6) }); S.sfx('swish'); }
    S.anim(who, [{ transform: 'translateY(80%) scale(0)' }, { transform: 'none' }], { duration: 560, delay: quick ? 0 : 1100, easing: CouchJuice.spring(.4, 2) });
    // the two signs are hammered in, one end and then the other, and the beam feels both
    [la, lb].forEach(function (e, k) { S.anim(e, [{ transform: 'translateY(-60vh)' }, { transform: 'none' }], { duration: quick ? 0 : 260, delay: quick ? 0 : 1400 + k * 380, easing: 'cubic-bezier(.5,0,1,.7)' }); if (!quick) S.at(1660 + k * 380, function () { S.sfx('clunk', { vol: .8, rate: 1.1 + k * .15 }); rg.push(k ? 26 : -22); var m = S.mid(e); S.burst(m.x, m.y + m.h * .6, { shape: 'fur', color: DUST, n: 12, speed: 26, size: .8 }); }); });
    if (!quick) { if (P.kind === 'write') S.at(1150, function () { S.sfx('chime'); }); S.at(250, function () { if (P.miss) H.say('missed'); H.say(P.n[0] === P.n[1] && P.n[1] > 2 && !P.miss ? 'last' : P.kind === 'write' ? 'next' : ['next', 'draw']); }); }
    function guess() { if (Math.random() < (P.fast ? .2 : .4)) H.say('guess', { filler: 1 }); S.sfx('bell'); rg.push(8); }
    S.antics(function () { return st !== 'guess' ? [] : P.guessers.map(function (i) { return G[i] && G[i].classList.contains('lk') ? G[i].firstChild : null; }); }, { gap: 3400 });
    S.at(3600, function f() { if (st === 'guess') rg.push(Math.random() < .5 ? -5 : 5); S.at(2600 + Math.random() * 2400, f); });
    // ── The reveal. Every guess is a weight on a line from its own place on the floor: it swings up, its ring catches the
    // hook at its notch, the line lets go and reels back in (nothing is left strung across the show), and the beam tips under it. The same guess hooks onto the weight already there, so they hang in a
    // string. The golden slide runs along the beam, tipping it too, and stops at the real notch with a clunk; the beam
    // locks level, and every guess pays out a coin, less the farther off it hangs. A
    // confident guess that missed lets go.
    // what there is to say about it: whatever stands out most
    function verdict(P, hits, gs) {
      var one = {}, bet = gs.filter(function (g) { return g.big; }); gs.forEach(function (g) { one[g.v] = 1; });
      if (P.out.length && Math.random() < .6) return 'missed'; if (gs.length > 3 && Object.keys(one).length === 1) return 'flock';
      if (bet.length && Math.random() < .55) return bet.some(function (g) { return g.off > 1; }) ? 'betlose' : 'betwin';
      return hits ? 'bull' : gs.some(function (g) { return g.off === 1; }) ? 'near' : 'lost';
    }
    // a belt for whoever is sure of it: it shines when they are right and flies off when they are not
    function belt(e) { var b = el('i', { class: 'wo-belt', html: BELT }); e.appendChild(b); return b; }
    // the group that is being paid stands in the light, and everybody else steps back for a moment
    function spot(m) { n.classList.toggle('paying', !!m); Object.keys(G).forEach(function (i) { var on = m && m.some(function (g) { return g.i === +i; }); G[i].classList.toggle('lit', !!on); if (F[i]) F[i].el.classList.toggle('lit', !!on); }); }
    function reveal(P) {
      P.out.forEach(function (i) { if (G[i]) { setMood(G[i], P.players[i], 'sleep'); G[i].classList.add('zz'); } });
      n.classList.add('rv'); Object.keys(G).forEach(function (i) { G[i].classList.remove('bigf'); });
      // every notch the slide goes over blinks, and whoever hangs from it flinches
      rg.cross = function (q, v) { var e = rg.plate(q), k = Math.min(1, Math.abs(v) / 260); S.sfx('tick', { vol: .16 + k * .2, rate: .8 + q * .05 }); if (e) S.anim(e, [{ transform: 'translateY(-14%) scale(1.14)', filter: 'brightness(1.25)' }, { transform: 'none', filter: 'none' }], { duration: 300, fill: 'none' }); gs.forEach(function (g) { if (Math.floor(g.v / 10) === q && g.b.held) { g.b.vs -= 3 / (1 + g.lv); g.b.vphi += (v > 0 ? 1 : -1) * (1.6 + k * 2) / (1 + g.lv); } }); };
      n.classList.toggle('hl', P.g.reduce(function (a, g) { return a + g.v - 50; }, 0) > 0); var u = S.u(), tall = S.tall(), gs = P.g.slice().sort(function (a, b) { return a.v - b.v; }), at = {}, D = rg.D, T = P.when, hop = T.hop, t0 = Date.now(), FW;
      rg.lay(); gs.forEach(function (g) { (at[g.v] = at[g.v] || []).push(g); });
      // up to four in a string; more than that branch out like a mobile
      function rows(m) { if (m <= 4) return C.range(m).map(function () { return 1; }); var l = [1, 2], z = m - 3; while (z > 0) { l.push(Math.min(3, z)); z -= 3; } return l; }
      Object.keys(at).forEach(function (v) { var k = 0, up = null; rows(at[v].length).forEach(function (m, r, l) { var row = at[v].slice(k, k + m); row.forEach(function (g, q) { g.lv = r; g.ox = q - (m - 1) / 2; g.on = up ? up.slice().sort(function (a, b) { return Math.abs(a.ox - g.ox) - Math.abs(b.ox - g.ox); })[0] : null; }); up = row; k += m; }); });
      var hy = rg.hook(50).y, low = S.mid(pen).t + S.mid(pen).h * .66, nw = (D.x1 - D.x0) / 10 * u, big = u * (tall ? 8 : 14.5); Object.keys(at).forEach(function (v) { var l = at[v], d = l[l.length - 1].lv + 1, w = Math.max.apply(null, l.map(function (g) { return g.ox * 2 + 1; })); FW = Math.max(u * (tall ? 4.2 : 5.4), Math.min(big, nw * (w === 1 ? 1.16 : w === 2 ? .8 : .58), (low - hy) / (d * .86 + .14))); l.forEach(function (g) { g.sz = FW; g.w = w; });
        // (a wide one near either end of the beam leans in, so nobody is off the screen)
        var hx = rg.hook(+v).x, lo = Math.min.apply(null, l.map(function (g) { return g.ox; })), hi = -lo, r = FW * .92, sh = Math.max(0, (u * 1.5 + FW * .55 - hx) / r - lo) + Math.min(0, (S.node.clientWidth - u * 1.5 - FW * .55 - hx) / r - hi); if (sh) l.forEach(function (g) { if (g.lv) g.ox += sh; }); });
      function place(i) { var m = S.mid(G[i].firstChild); return { x: m.x, y: m.t + m.h * .97 }; }
      function hookFor(g) { var o = g.on && g.on.b; if (o && o.held) { var q = o.under(); return { x: q.x + (g.ox - g.on.ox) * g.sz * .92, y: q.y + (g.w > 1 && g.ox !== g.on.ox ? g.sz * .1 : 0) }; } var h = rg.hook(g.v); return { x: h.x, y: h.y + g.lv * g.sz * .86 }; }
      var seq = gs.slice().sort(function (a, b) { return a.lv - b.lv || a.v - b.v; }); if (gs.length > 3) { var z = seq.filter(function (g) { return !g.lv; }), y = []; while (z.length) { y.push(z.shift()); if (z.length) y.push(z.pop()); } seq = y.concat(seq.filter(function (g) { return g.lv; })); }   // first from one end and then the other: it rocks
      seq.forEach(function (g, k) {
        var p = P.players[g.i], P0 = place(g.i), f = heavy(p, 'shock', { name: false, cls: g.big ? 'sure' : '' }), sz = g.sz, b = F[g.i] = W.body(f, { x: P0.x, y: P0.y, w: sz }), dir = 0; f.style.zIndex = 7 + g.lv; b.P0 = P0; b.sz = sz; b.g_ = g; g.b = b; if (g.big) g.belt = belt(f);
        var hook = function () { return hookFor(g); };
        S.at(k * hop, function () {
          G[g.i].classList.add('out'); S.sfx('chain', { vol: .5, rate: .9 + k * .04, dur: .34 }); S.sfx('whoosh', { vol: .4, rate: 1 + k * .05 });
          b.cord = W.cord({ a: function () { return P0; }, b: function () { return b.held ? b.under(.8) : { x: b.x, y: b.y - b.sz * .1 }; }, w: u * (tall ? .6 : .9), color: p.color, slack: 1.02, kind: 'line', n: 9 });
          b.vs = 9; b.toss(function () { var h = hook(); return { x: h.x, y: h.y + b.sz * .91 }; }, { T: P.fast ? .42 : .52, spin: (k % 2 ? 1 : -1) * 360, land: 1, hit: function () {
            var vx = b.vx, h = hook(), top = !g.lv; b.phi = 0; b.vphi = Math.max(-9, Math.min(9, -vx / b.sz * 1.5)); hang(S, b, hook); b.held = true; b.vs = -5; S.at(110, function () { b.cord.reel(260); }); dir = vx < 0 ? -1 : 1;
            S.sfx('clank', { vol: top ? .7 : .85, rate: 1 + g.lv * .2 }); if (top) S.sfx('thump', { vol: .5 }); g.load = rg.load(g.v, .9); rg.bump(g.v); S.burst(h.x, h.y, { shape: 'star', color: SPARK, n: top ? 7 : 10, speed: 30, size: .7 });
            f.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, 'smug', { rest: 1 }); var o = g.on && g.on.b; while (o) { o.vphi += dir * -2.2; o.vs = -2.4; o = o.g_.on && o.g_.on.b; }
          } });
        });
        // (a mobile's arms: a bit of chain from the hook above to a ring that hangs beside it)
        if (g.on && g.ox !== g.on.ox) S.at(k * hop + (P.fast ? 430 : 530), function () { g.link = W.cord({ a: function () { return g.on.b.under ? g.on.b.under() : hook(); }, b: function () { return b.held ? { x: b.hx, y: b.hy } : b; }, w: u * .5, color: INK, kind: 'line', slack: 1.02, n: 5 }); });
      });
      var t1 = T.slide, far = function (x) { var v; do { v = 5 + 10 * C.rnd(10); } while (Math.abs(v - P.spot) < 25 || (x != null && Math.abs(v - x) < 30 && Math.abs(P.spot - 50) < 25)); return v; }, f1 = far(), f2 = far(f1), step = T.step;
      S.at(t1 - 500, function () { S.sfx('roll', { dur: P.fast ? 1.4 : 2.4, vol: .6 }); rg.slideIn(50); S.at(290, function () { S.sfx('clunk', { rate: 1.3 }); S.shake(.8); rg.push(-10); }); });
      S.at(t1, function () { S.sfx('zip', { vol: .5 }); rg.slideTo(f1); }); if (!P.fast) S.at(t1 + step, function () { S.sfx('zip', { vol: .5, rate: 1.1 }); rg.slideTo(f2); });
      var t2 = T.stop; S.at(t2, function () { S.sfx('zip', { vol: .6, rate: 1.25 }); rg.slideTo(P.spot); });
      S.at(t2 + (S.calm ? 0 : 560), function () {
        // The notch
        rg.lock(); rg.bands(P.spot); rg.pays(P.spot, P.x); n.classList.add('pts'); S.sfx('clunk', { vol: 1.2, rate: .8 }); S.sfx('bell', { at: 90 }); S.sfx('bell', { at: 270 }); S.sfx('tada', { vol: .6, at: 120 }); S.shake(2); rg.sl.classList.add('hit'); flare(S, n); var q = rg.slideAt(); S.burst(q.x, q.y, { shape: 'ring', color: '#fff', n: 1, speed: 0, g: 0, size: 2.6, life: .45 }); [-1, 1].forEach(function (d) { S.burst(q.x + d * u * 5, q.y - u * 3, { shape: 'glint', color: '#fff', n: 2, speed: 5, g: 0, w: u * 3, h: u * 4, size: 1.6, life: .9 }); }); S.burst(q.x, q.y, { shape: 'star', color: CONF, n: 40, speed: 60 }); S.burst(q.x, q.y + u * 6, { shape: 'fur', color: DUST, n: 30, speed: 40, size: 1.2 }); gs.forEach(function (g) { if (g.b.held) g.b.vphi += (Math.random() - .5) * 5; });
hopEl(S, who, 36);
      });
      var hits = 0, q0 = function () { return rg.slideAt(); };
      T.groups.forEach(function (o, n0) {
        var m = gs.filter(function (g) { return g.off >= o.lo && g.off <= o.hi; }).sort(function (a, b) { return a.off - b.off || b.lv - a.lv; }), bets = m.filter(function (g) { return g.big; });
        S.at(o.at, function () { rg.light(P.spot, o.lo, o.hi); spot(m);
          // (a knock runs down each string, from the notch to whoever hangs lowest, and then it pays)
          m.forEach(function (g) { S.at(40 + g.lv * 75, function () { if (!g.b.held || g.bet) return; g.b.vs -= 3.4; S.burst(g.b.hx, g.b.hy, { shape: 'glint', color: g.off ? g.off === 1 ? '#5fd3c6' : '#fffdf6' : '#fcc54f', n: 1, speed: 0, g: 0, size: 1.5, life: .45 }); S.sfx('clank', { vol: .16, rate: 1.7 - g.lv * .12 }); }); });
        });
        // being confident is settled first: it pays the guess over again, or it is more than the hook can take, and the weight lets
        // go, lands hard, and hops back to where it came from
        bets.forEach(function (g, k) { S.at(o.at + 60 + k * 60, function () {
          var b = g.b, p = P.players[g.i]; chip(g, g.bet, g.bet > 0 ? ' sure' : '');
          if (g.bet > 0) { b.el.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, 'smug'); b.vs += 5; b.vphi += (k % 2 ? 1 : -1) * 3; S.sfx('gong', { vol: .3, rate: 1.2 + k * .05 }); var bm = S.mid(g.belt); S.anim(g.belt, [{ transform: 'scale(1.7) rotate(-10deg)' }, { transform: 'none' }], { duration: 900, easing: CouchJuice.spring(.3, 3), fill: 'none' }); S.burst(bm.x, bm.y, { shape: 'glint', color: '#fff', n: 3, speed: 9, g: 0, size: 1.5, life: .8 }); S.burst(bm.x, bm.y, { shape: 'ring', color: '#fcc54f', n: 1, speed: 0, g: 0, size: 2.6, life: .5 }); return; }
          b.held = false; if (g.load) rg.unload(g.load); if (g.link) g.link.drop(); b.el.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, 'shock'); S.sfx('down', { vol: .22, rate: 1.4 }); S.sfx('spring', { vol: .4, rate: 1.3 });
          var bm = S.mid(g.belt), dx = k % 2 ? -1 : 1; g.belt.remove(); S.fling(n, BELT, 'belt', { x: bm.x, y: bm.y }, { x: bm.x + dx * u * 16, y: S.node.clientHeight + u * 6 }, { w: bm.w, T: 900, spin: dx * 620, up: u * 13 }); S.burst(b.hx, b.hy, { shape: 'coil', color: METAL, n: 2, speed: 40, size: 1.4, dir: -1.57, spread: 2 }); S.burst(b.hx, b.hy, { shape: 'bolt', color: METAL, n: 5, speed: 44, size: 1, dir: -1.57, spread: 2.4 }); S.burst(b.hx, b.hy, { shape: 'puff', color: ['#fff', '#fff3d6'], n: 7, speed: 16, size: 1.8, g: -5, life: .7 });
          b.fall({ floor: b.P0.y, vx: -(b.vphi || 0) * b.sz * .4, vy: -u * 20, vr: (k % 2 ? 1 : -1) * 90, bounce: .3 });
          S.at(330, function () { S.sfx('thump', { vol: .9, rate: .8 + k * .04 }); S.shake(.5); S.burst(b.x, b.P0.y, { shape: 'fur', color: DUST, n: 10, speed: 24, size: .9, dir: -1.57, spread: 2.6 }); });
          S.at(620, function () { S.sfx('chain', { vol: .35, dur: .25 }); b.tr = 0; b.toss(function () { return b.P0; }, { T: .34, spin: 0, land: .1, hit: function () { S.sfx('plop', { vol: .4 }); G[g.i].classList.add('home'); b.el.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, 'sad'); } }); });
        }); });
        // then what every guess is worth
        m.forEach(function (g, k) { S.at(o.pay + k * (P.fast ? 45 : 80), function () {
          var b = g.b, p = P.players[g.i], full = !g.off, near = g.off < 2; if (full) hits++;
          if (g.bet < 0) { chip(g, g.won); return; }
          if (g.off > 1) b.size(Math.max(.62, 1 - g.off * .06));   // (the farther off, the less it weighs)
          b.el.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, full ? 'win' : near ? 'happy' : g.off < 5 ? 'idle' : 'think'); if (near && !full) calmDown(S, b.el.querySelector('.wo-sn'), p, 1900); b.el.classList.add('t-' + g.tier); b.vs += full ? 5 : 2; b.vphi += (k % 2 ? 1 : -1) * (full ? 5 : 2.4);
          if (near) S.at(420, function () { S.sfx('coin', { vol: .3, rate: 1.5 + k * .04 }); var z = S.mid(who.firstChild); S.burst(z.x, z.y, { shape: 'star', color: ['#fcc54f'], n: 4, speed: 20, size: .6 }); });
          coin(g, full); if (full) { S.burst(b.x, b.y - b.sz * .5, { shape: 'glint', color: '#fff', n: 2, speed: 8, g: 0, w: b.sz, h: b.sz * .6, size: 1.5, life: .8 }); S.sfx('ding', { vol: .3, rate: 1.4 + k * .06 }); }
        }); });
      });
      S.at(T.done, function () {
        rg.light(P.spot); spot(null); var q = q0();
        if (P.pts) { setMood(who, P.players[P.by], 'win'); plate(S, who.querySelector(':scope > b'), P.pts); S.sfx('chime'); hopEl(S, who, 50); } else { setMood(who, P.players[P.by], 'sad'); S.sfx('womp', { vol: .7 }); }
        H.say(verdict(P, hits, gs)); if (hits) { S.sfx('cheer', { vol: .7, dur: 1.6 }); S.burst(q.x, q.y, { color: CONF, n: 60, speed: 74, dir: -1.57, spread: 1.9 }); }
      });
      // it pays out: a coin pops off the weight and drops into its player's name plate
      function coin(g, full) { var b = g.b, c = el('i', { class: 'wo-coin' + (full ? ' full' : ''), style: { '--c': P.players[g.i].color } }), z = u * (tall ? 2 : 3) * (full ? 1.25 : 1), q = W.body(c, { x: b.x, y: b.y - b.sz * .3, w: z }); q.toss(function () { var m = S.mid(G[g.i].querySelector(':scope > b')); return { x: m.x, y: m.y + z / 2 }; }, { T: .46, spin: 540, land: 0, hit: function () { c.remove(); q.drop(); chip(g, g.won); } }); }
      // what it was worth: the player's name plate flips over to it, and back to the name once it has been read
      function chip(g, v, x) { var box = G[g.i]; if (!box) return; var b = box.querySelector(':scope > b'); plate(S, b, v, g.tier, x, t0 + T.done + (P.fast ? 1900 : 3000) - Date.now()); S.sfx(v > 0 ? 'coin' : 'womp', { vol: v > 0 ? .5 : .3, rate: .9 + Math.min(1, Math.abs(v) / 2000) }); var m = S.mid(b); if (v > 0) S.burst(m.x, m.y, { shape: 'star', color: CONF, n: g.off ? Math.max(1, 6 - g.off) : 12, speed: 26, size: .7, dir: -1.57, spread: 2.2 }); }
    }
    return { lay: function () { rg.lay(); }, poke: function (i) { hopEl(S, i === P.by ? who : F[i] ? F[i].el : G[i]); },
      update: function (P) {
        if (P.phase !== 'reveal') P.guessers.forEach(function (i) { var g = G[i]; if (!g) return; var on = P.locked.indexOf(i) >= 0; if (on && !g.classList.contains('lk')) { g.classList.add('lk'); if (P.big.indexOf(i) >= 0) g.classList.add('bigf'); S.sfx(P.big.indexOf(i) >= 0 ? 'gong' : 'clank', { vol: .4 }); stomp(S, pen, g); S.at(1500, function () { if (g.mood === 'smug') g.firstChild.innerHTML = A.char(P.players[i].look, P.players[i].color, 'smug', { rest: 1 }); }); } setMood(g, P.players[i], on ? 'smug' : 'think'); });
        if (st !== P.phase) { st = P.phase; n.classList.toggle('asking', st === 'guess'); if (st === 'guess') guess(); if (st === 'reveal') S.at(80, function () { reveal(P); }); }
      } };
  };

  // ── The scores: a row of high strikers ──
  SC.scores = function (n, P, S) {
    shop(n, P.rk); n.classList.add('wo-scores'); var ps = P.players.filter(function (p) { return !p.left; }), now = ps.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; }), was = ps.slice().sort(function (a, b) { return b.was - a.was || a.i - b.i; }), top = Math.max(1, now[0].score), R = {};
    var row = el('div', { class: 'wo-hs' + (ps.length > (S.tall() ? 4 : 7) ? ' two' : ''), style: { '--n': ps.length } }); n.appendChild(row); var H = host(S, n, 'up');
    was.forEach(function (p, k) { var r = R[p.i] = el('div', { class: 'hs', style: { '--k': k, '--o': k % 2, '--c': p.color, '--h': (p.was / top).toFixed(3) } }, [el('div', { class: 'hs-bell', html: '<svg viewBox="0 0 40 30"><path d="M6 24C6 4 34 4 34 24z" fill="#fcc54f" stroke="#2c2a55" stroke-width="2.31" stroke-linejoin="round"/><path d="M2 25h36" stroke="#2c2a55" stroke-width="2.72" stroke-linecap="round"/></svg>' }), el('div', { class: 'hs-pole' }, [el('i')]), el('div', { class: 'hs-up' }, [heavy(p, 'idle', { name: false }), el('b', { text: fmt(p.was) })]), el('div', { class: 'hs-nm', style: { '--l': p.name.length } }, [el('span', { text: p.name })])]); row.appendChild(r); S.anim(r, [{ transform: 'translateY(110%)' }, { transform: 'translateY(-4%)', offset: .7 }, { transform: 'none' }], { duration: 480, delay: k * 60, fill: 'backwards' }); });
    S.at(900, function () { S.sfx('roll', { dur: .8, vol: .6 }); });
    S.at(1700, function () { S.sfx('thump'); S.shake(1); S.sfx('up', { at: 60 }); ps.forEach(function (p) { var r = R[p.i]; r.style.setProperty('--h', (p.score / top).toFixed(3)); S.count(r.querySelector('.hs-up b'), p.was, p.score, 1100); }); S.at(1000, function () { var r = R[now[0].i]; r.classList.add('ring'); S.sfx('ding'); S.sfx('ding', { at: 160 }); S.sfx('ding', { at: 320 }); r.querySelector('.wo-sn').innerHTML = A.char(now[0].look, now[0].color, 'win'); var m = S.mid(r.firstChild); S.burst(m.x, m.y, { shape: 'star', color: CONF, n: 30, speed: 50 }); }); });
    // the leader wears the crown, and when somebody else takes the lead it hops across to them
    var CROWN = '<svg viewBox="0 0 50 36" aria-hidden="true"><path d="M4 32V8l11 10L25 4l10 14L46 8v24z" fill="#fcc54f" stroke="#2c2a55" stroke-width="4" stroke-linejoin="round"/><circle cx="25" cy="24" r="3.6" fill="#e65d47"/></svg>', had = was[0].was > 0 ? was[0] : null;
    function wear(p) { var f = R[p.i].querySelector('.wo-fl'), c = el('i', { class: 'hs-cr', html: CROWN }); f.appendChild(c); return c; }
    if (had) wear(had);
    S.at(2760, function () { var to = now[0], c; if (had && had.i === to.i) return; var a = had ? S.mid(c = R[had.i].querySelector('.hs-cr')) : { x: S.node.clientWidth / 2, y: -S.u() * 5, w: S.u() * 6 }, g = wear(to), z = S.mid(g); g.style.visibility = 'hidden'; if (c) c.remove(); S.sfx('up', { vol: .5 });
      S.fling(n, CROWN, '', a, z, { w: Math.max(a.w, z.w), T: 620, spin: 360, up: had ? S.u() * 12 : 0, hit: function () { g.style.visibility = ''; S.sfx('coin', { vol: .6 }); S.anim(R[to.i].querySelector('.wo-sn'), [{ transform: 'scale(1.18,.78)' }, { transform: 'none' }], { duration: 700, easing: CouchJuice.spring(.3, 2.6), fill: 'none' }); S.burst(z.x, z.y, { shape: 'glint', color: '#fff', n: 3, speed: 9, g: 0, size: 1.5, life: .7 }); } }); });
    S.at(3500, function () { S.sfx('zip'); now.forEach(function (p, k) { R[p.i].style.setProperty('--k', k); R[p.i].style.setProperty('--o', k % 2); if (k < was.indexOf(p)) S.at(620 + k * 90, function () { var m = S.mid(R[p.i].querySelector('.wo-sn')); S.anim(R[p.i].querySelector('.wo-sn'), [{ transform: 'none' }, { transform: 'translateY(-16%) scale(.95,1.1)' }, { transform: 'scale(1.12,.86)' }, { transform: 'none' }], { duration: 420, fill: 'none' }); S.burst(m.x, m.t, { shape: 'glint', color: '#fff', n: 1, speed: 0, g: 0, size: 1.3, life: .5 }); }); }); H.say('scores'); });
    S.antics(function () { return ps.map(function (p) { return R[p.i].querySelector('.wo-sn'); }); }, { gap: 3400 });
    return { poke: function (i) { if (R[i]) hopEl(S, R[i].querySelector('.wo-fl'), 70); } };
  };

  // ── The champion, on top of the scale, with everybody else hanging from it in order ──
  var AW = { spot: 'Bullseye', clue: 'Best clues', big: 'Sure thing', lost: 'Lost luggage' }, AWM = { spot: 'win', clue: 'happy', big: 'smug', lost: 'shock' };
  SC.crown = SC.over = function (n, P, S) {
    shop(n, 3); n.classList.add('wo-crown'); var ps = P.players, w = P.order.filter(function (i) { return P.place[i] === 1; }), rest = P.order.filter(function (i) { return P.place[i] > 1 && !ps[i].left; }), W = S.world(n, { z: 6 });
    var ttl = letters(w.length > 1 ? 'Champions!' : 'Champion!', 'ttl'), pod = el('div', { class: 'wo-pod', style: { '--w': w.length } }), nm = el('div', { class: 'wo-wn' }, [el('b', { text: w.map(function (i) { return ps[i].name; }).join(' & ') }), el('span', { text: fmt(ps[w[0]].score) })]), aw = el('div', { class: 'wo-aw' });
    n.appendChild(el('div', { class: 'wo-beams' })); n.appendChild(ttl); w.forEach(function (i) { pod.appendChild(heavy(ps[i], 'win', { name: false, o: { crown: 1 } })); }); n.appendChild(aw);
    var rg = rig(S, n, W, { foot: 4, max: 2.4 }), rk = rack(S, n, W, rg, { size: 10.4 }), H = host(S, n, 'up'); n.appendChild(pod); n.appendChild(nm); S.snug(nm);
    // second place in the middle, and the others farther out the lower they came
    rest.forEach(function (i, k) { S.at(3200 + k * 160, function () { rk.add(ps[i], k, rest.length, { add: el('i', { class: 'pl', text: Couch.ord(P.place[i]) }) }); }); });
    S.at(6400, function f() { rest.forEach(function (i, k) { var b = rk.on[i]; if (b) S.at(k * 60, function () { S.plate(b.el.querySelector(':scope > b'), fmt(ps[i].score), 'amt', 3400); }); }); S.at(7600, f); });
    dropIn(S, ttl, 1500, 'stamp'); S.sfx('roll', { dur: 1.3 }); S.anim(pod, [{ transform: 'translateY(-110vh)' }, { transform: 'none' }], { duration: 520, delay: 820, easing: 'cubic-bezier(.5,0,1,.6)' }); S.at(1340, function () { S.anim(pod, [{ transform: 'scale(1.25,.6)' }, { transform: 'none' }], { duration: 900, easing: CouchJuice.spring(.3, 3) }); rg.slam(); });
    S.at(1340, function () { S.sfx('clunk', { vol: 1.3, rate: .7 }); S.sfx('crash', { vol: .6 }); S.sfx('tada'); S.sfx('cheer', { at: 300, dur: 3 }); S.shake(3); rain(); }); S.at(2500, function () { S.sfx('bell', { vol: .8 }); S.sfx('bell', { at: 180 }); });
    function rain() { var u = S.u(), m = S.mid(pod); [-1, 1].forEach(function (k) { S.burst(m.x + k * u * 44, m.y + u * 24, { color: CONF, n: 70, speed: 100, dir: -1.57 - k * .35, spread: .7, life: 2.6, g: 46, size: .8 }); }); }
    S.anim(nm, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 700, delay: 2300, easing: CouchJuice.spring(.4, 2) }); S.at(2900, function () { H.say(w.length > 1 ? 'crowns' : 'crown'); S.at(9000, function () { H.say('again', { filler: 1 }); }); });
    P.awards.forEach(function (a, k) { var p = ps[a.i], e = el('div', { class: 'wo-crd' }, [el('div', { class: 'f', html: A.char(p.look, p.color, AWM[a.id]) }), el('small', { text: AW[a.id] }), el('b', { text: p.name })]); aw.appendChild(e); [].forEach.call(e.querySelectorAll('small,b'), function (t) { t.style.width = 'max-content'; var w = t.offsetWidth, c = e.clientWidth - t.offsetLeft - S.u() * 1.4; t.style.width = ''; if (w > c) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * c / w + 'px'; }); S.anim(e, [{ transform: 'translateX(-130%) rotate(-30deg)' }, { transform: 'none' }], { duration: 480, delay: 5000 + k * 900 }); S.at(5100 + k * 900, function () { S.sfx('slap'); S.sfx('coin', { at: 200 }); }); });
    // flashbulbs, up in the dark at the sides
    S.at(1700, function f(k) { S.flash(n); S.sfx('tick', { vol: .12, rate: 1.8 }); S.at((k = typeof k === 'number' ? k + 1 : 1) < 16 ? 90 + Math.random() * 190 : 1100 + Math.random() * 1600, function () { f(k); }); });
    S.at(1500, function () { flare(S, n); });
    S.at(5200, function f() { rain(); flare(S, n); [].forEach.call(pod.querySelectorAll('.wo-sn'), function (e, k) { S.anim(e, [{ transform: 'none' }, { transform: 'scale(1.16,.8)', offset: .2 }, { transform: 'translateY(-' + (S.tall() ? 7 : 30) + '%) scale(.94,1.08)', offset: .5 }, { transform: 'scale(1.2,.74)', offset: .78 }, { transform: 'none' }], { duration: 720, delay: k * 120, easing: 'ease-in-out', fill: 'none' }); S.at(560 + k * 120, function () { S.sfx('thump', { vol: .5 }); rg.push(8); }); }); S.sfx('clap', { vol: .4 }); S.at(3600, f); }); S.at(6000, function f() { rg.push(Math.random() < .5 ? -8 : 8); S.at(4200, f); });
    return { lay: function () { rg.lay(); rk.lay(); }, poke: function (i) { if (!rk.poke(i)) hopEl(S, n.querySelector('.wo-pod .wo-fl[data-i="' + i + '"]')); } };
  };
  SC.blank = function () { return {}; };

  // ── Between scenes: the shop's shutter comes down for a new round; for everything else a wrecking ball swings through ──
  function wipe(node, P, W, swap, done) {
    var h = W.h, w = W.w;
    if (P.phase === 'ready' || P.phase === 'crown') {
      node.innerHTML = '<div class="ww-sh"><i></i></div>'; var G = node.firstChild; W.sfx('chain', { dur: .5, vol: .8 }); G.animate([{ transform: 'translateY(-106%)', easing: 'cubic-bezier(.6,0,.95,.6)' }, { transform: 'none', offset: .62, easing: 'ease-out' }, { transform: 'translateY(-4%)', offset: .8, easing: 'ease-in' }, { transform: 'none' }], { duration: 620, fill: 'forwards' });
      W.at(385, function () { W.sfx('clunk', { vol: 1.2, rate: .7 }); W.sfx('crash', { vol: .25 }); }); W.at(630, function () { W.sfx('thump', { vol: .6 }); swap(); }); W.at(960, function () { W.sfx('chain', { dur: .6 }); W.sfx('creak', { vol: .4 }); G.animate([{ transform: 'none' }, { transform: 'translateY(2%)', offset: .18 }, { transform: 'translateY(-106%)' }], { duration: 560, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }); }); W.at(1530, done); return;
    }
    var R = Math.hypot(w, h) * 1.16, L = h * 1.1, dir = Math.random() < .5 ? 1 : -1, d = document.createElement('div'); d.className = 'ww-ball'; node.appendChild(d);
    Object.assign(d.style, { width: R + 'px', height: R + 'px', left: (w - R) / 2 + 'px', top: (h - R) / 2 + 'px', transformOrigin: '50% ' + (-L) + 'px' }); d.innerHTML = '<i style="height:' + L + 'px"></i>';
    var A0 = 2 * Math.asin(Math.min(.98, (w / 2 + R / 2 + 60) / 2 / (L + R / 2))) * 57.3 * 1.06; W.sfx('creak', { vol: .4, dur: .3 }); W.sfx('whoosh', { rate: .6, vol: 1.2 });
    d.animate([{ transform: 'rotate(' + dir * A0 + 'deg)' }, { transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.4,0,.8,.75)', fill: 'forwards' }); W.at(450, function () { W.sfx('gong', { vol: .3 }); swap(); d.animate([{ transform: 'none' }, { transform: 'rotate(' + -dir * A0 + 'deg)' }], { duration: 440, easing: 'cubic-bezier(.2,.25,.6,1)', fill: 'forwards' }); W.sfx('whoosh', { rate: .8 }); }); W.at(900, done);
  }

  // (The music is in couch/music.js.)

  // ── The phones ──
  function qOf(t, c) { return el('p', { class: 'cp-q' + (c ? ' ' + c : ''), text: tie(t) }); }
  // The two ends as a pair of signs: one size, only as wide as their longest line, each standing over its own notch (l and r,
  // where the first and last are across the scale) as far as the row lets it, with its point on the notch
  function signs(row, box, l, r) {
    var s = [row.firstChild, row.lastChild], ro;
    function lay() {
      if (!row.isConnected) { if (ro) ro.disconnect(); return; } if (!row.clientWidth) return;
      s.forEach(function (e) { e.style.width = e.style.left = ''; }); row.classList.remove('up');
      var w = Math.max.apply(0, s.map(function (e) { var g = document.createRange(); g.selectNodeContents(e); var c = getComputedStyle(e); return Math.max.apply(0, [].map.call(g.getClientRects(), function (q) { return q.width; })) + parseFloat(c.paddingLeft) * 2 + parseFloat(c.borderLeftWidth) * 2; }));
      w = Math.ceil(w) + 1; s.forEach(function (e) { e.style.width = w + 'px'; });
      var b = box.offsetWidth; if (!b) return; row.classList.add('up'); var W = row.clientWidth, x0 = box.offsetLeft - row.offsetLeft;
      [l, r].forEach(function (f, k) { var x = x0 + b * f, at = Math.max(0, Math.min(W - w, x - w / 2)); at = k ? Math.max(at, W / 2 + 4) : Math.min(at, W / 2 - 4 - w); s[k].style.left = (k ? at - (W - w) : at) + 'px'; s[k].style.setProperty('--at', Math.max(16, Math.min(w - 16, x - at)) + 'px'); });
    }
    ro = window.ResizeObserver ? new ResizeObserver(lay) : null; if (ro) { ro.observe(row); ro.observe(box); } requestAnimationFrame(lay); if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
  }
  // The scale on a phone: its two ends named, and either the golden slide on your secret notch (o.spot) or a weight to drag
  // from hook to hook (o.drag). The notches carry their numbers, or how much of each end they are (y.kind mash)
  function scale(n, y, o) {
    var W = 58, s = o.drag ? .62 : .56, D = A.beam(W, y.kind === 'mash' ? 'm' : 'n', s), below = o.drag ? 13.5 : 0, H = D.full + below, q = o.spot != null ? Math.floor(o.spot / 10) : o.v == null ? 4.5 : Math.floor(o.v / 10), box = el('div', { class: 'sp-sc' + (o.drag ? ' drag' : ''), style: { 'aspect-ratio': W + '/' + H.toFixed(1) } }), arm = el('div', { class: 'sp-arm' });
    n.appendChild(el('div', { class: 'sp-ends' }, [el('span', { text: y.a }), o.spot != null ? el('div', { class: 'sp-bar', 'aria-hidden': 'true' }, C.range(10).map(function (k) { return el('i', { class: k === q ? 'on' : '' }); })) : null, el('span', { text: y.b })]));
    arm.innerHTML = D.svg; var svg = arm.firstChild; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H.toFixed(2)); box.appendChild(arm); n.appendChild(box); var pl = [].slice.call(svg.querySelectorAll('.bm-n')), m;
    function X(k) { return D.x(k * 10 + 5) / W * 100; }
    signs(box.previousSibling, box, X(0) / 100, X(9) / 100);
    if (o.spot != null) { var pw = (D.x1 - D.x0) / 10 * .74 * 1.5; m = el('div', { class: 'sp-slide', html: A.slide(), style: { left: X(q) + '%', width: pw / W * 100 + '%', top: (D.h / 2 - pw * 35 / 66) / H * 100 + '%' } }); arm.appendChild(m); pl.forEach(function (e, k) { e.classList.toggle('dim', k !== q); }); return { box: box, val: function () { return o.spot; }, hook: m }; }
    var cur = q, x = X(q), vx = 0, phi = 0, vp = 0, a = 0, va = 0, on = false, raf = 0, lt = 0, drop = 0; m = el('div', { class: 'sp-w', html: A.char(y.me.look, y.me.color, 'idle'), style: { top: (D.hy / H * 100).toFixed(2) + '%' } }); arm.appendChild(m); box.dataset.q = Math.round(q);
    function mark() { pl.forEach(function (e, k) { e.classList.toggle('on', k === cur); }); box.setAttribute('aria-valuenow', cur + 1); box.dataset.q = cur; }
    // it swings when it is dragged and the beam leans to wherever it hangs
    function step(t) { raf = 0; if (!box.isConnected) return; var dt = Math.min(.04, lt ? (t - lt) / 1000 : .016), k = 4, i; lt = t; dt /= k; for (i = 0; i < k; i++) { var tx = X(cur), ax = (on ? 620 : 420) * (tx - x) - (on ? 34 : 24) * vx; vx += ax * dt; x += vx * dt; vp += (-95 * Math.sin(phi) + ax * .032 - 3.2 * vp) * dt; phi += vp * dt; va += (60 * ((x - 50) * .055 - a) - 5 * va) * dt; a += va * dt; } draw(); if (on || Math.abs(vx) + Math.abs(vp) * 4 + Math.abs(va) > .06 || Math.abs(X(cur) - x) > .05) raf = requestAnimationFrame(step); else lt = 0; }
    function draw() { m.style.left = x.toFixed(2) + '%'; m.style.rotate = (phi * 57.3).toFixed(2) + 'deg'; arm.style.rotate = a.toFixed(2) + 'deg'; }
    function wake() { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { x = X(cur); draw(); return; } if (!raf) { lt = 0; raf = requestAnimationFrame(step); } }
    function set(k, end) { k = Math.max(0, Math.min(9, k)); if (k !== cur) { cur = k; mark(); Kit.haptic('light'); wake(); } o.drag(cur * 10 + 5, !!end); }
    draw(); box.setAttribute('role', 'slider'); box.setAttribute('tabindex', '0'); box.setAttribute('aria-valuemin', 1); box.setAttribute('aria-valuemax', 10); box.setAttribute('aria-label', 'Your notch, from ' + y.a + ' to ' + y.b);
    var mv = function (e) { var r = svg.getBoundingClientRect(); set(Math.floor(((e.clientX - r.left) / r.width * W - D.x0) / (D.x1 - D.x0) * 10)); };
    box.addEventListener('pointerdown', function (e) { on = true; m.classList.add('up'); try { box.setPointerCapture(e.pointerId); } catch (z) {} mv(e); wake(); }); box.addEventListener('pointermove', function (e) { if (on) mv(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) { box.addEventListener(t, function () { if (!on) return; on = false; m.classList.remove('up'); Kit.sfx('pop'); vp += 3; wake(); if (cur % 1 === 0) o.drag(cur * 10 + 5, true); }); });
    box.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); set(cur % 1 ? (d < 0 ? 4 : 5) : cur + d, true); } }); box.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    if (o.v != null) mark(); return { box: box, val: function () { return Math.floor(cur) * 10 + 5; }, hook: m };
  }
  // The plate of one notch, off the beam, to put somewhere else (on the button that locks it in)
  function plateOf(box, q) { var g = box.querySelectorAll('.bm-n')[q], b; if (!g) return ''; try { b = g.getBBox(); } catch (e) { return ''; } return '<svg viewBox="' + [b.x - .3, b.y - .3, b.width + .6, b.height + .6].map(function (v) { return v.toFixed(2); }).join(' ') + '" aria-hidden="true">' + g.outerHTML.replace('bm-n', '') + '</svg>'; }
  // A guess that is in: the same weight on its hook, shut, until the reveal
  function sent(n, y) {
    if (y.phase !== 'guess' || !y.g) return; n.classList.add('sp', 'sp-in'); var s = el('div', { class: 'sp-set' }); n.appendChild(s);
    var sc = scale(s, y, { v: y.g.v, drag: function () {} }); sc.box.classList.add('mv'); sc.box.removeAttribute('tabindex'); sc.box.setAttribute('role', 'img'); sc.box.setAttribute('aria-label', 'You’re on notch ' + (Math.floor(y.g.v / 10) + 1)); if (y.g.big) sc.hook.classList.add('big');
    sc.hook.appendChild(el('i', { class: 'sp-lock', html: Kit.icon('lock') }));
  }
  var PADS = {
    write: function (n, y, H) { n.classList.add('sp'); n.appendChild(qOf(y.ask)); scale(n, y, { spot: y.spot }); var w = H.write(n, { max: y.max, ph: 'A clue for that notch', draft: y.draft, onDraft: function (t) { H.send({ t: 'draft', a: t }); }, done: function (t) { setTimeout(function () { H.send({ t: 'ans', a: t }); }, 260); } }); return { timeUp: w.timeUp }; },
    draw: function (n, y, H) { n.classList.add('sp', 'sp-draw'); var top = el('div', { class: 'sp-head' }); n.appendChild(top); if (y.ask) top.appendChild(qOf(y.ask, 'sm')); scale(top, y, { spot: y.spot }); var s = H.sheet(n, { label: 'Done', had: y.had, onDraft: function (t) { H.send({ t: 'draft', s: t }); }, done: function (t) { H.send({ t: 'art', s: t }); } }); return { timeUp: s.hand }; },
    guess: function (n, y, H) {
      n.classList.add('sp', 'sp-guess'); var big = !!(y.g && y.g.big), moved = false, sent = false;
      n.appendChild(y.text ? el('div', { class: 'sp-clue' }, [y.ask ? el('small', { text: tie(y.ask) }) : null, el('b', { text: y.text })]) : el('div', { class: 'sp-clue pic' }, [y.ask ? el('small', { text: tie(y.ask) }) : null]));
      if (y.art && y.mode !== 'tv') { var s = Couch.artOf(y.art); if (s) n.querySelector('.sp-clue').appendChild(Couch.art(s, {})); else n.querySelector('.sp-clue').remove(); } else if (!y.text) { if (y.ask) n.querySelector('.sp-clue').classList.remove('pic'); else n.querySelector('.sp-clue').remove(); }
      var sc = scale(n, y, { drag: function (v, end) { if (!moved) { moved = true; go.disabled = false; sc.box.classList.add('mv'); } var q = Math.floor(v / 10); if (q !== at) { at = q; pl.innerHTML = plateOf(sc.box, q); go.setAttribute('aria-label', 'Lock in notch ' + (q + 1)); if (pl.animate) pl.animate([{ transform: 'scale(1.35) rotate(-8deg)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.6,.4,1)' }); } if (end) H.send({ t: 'draft', v: v, big: big }); } });
      var bt = el('button', { type: 'button', class: 'sp-big', role: 'switch', 'aria-checked': 'false', onclick: function () { big = !big; bt.classList.toggle('on', big); bt.setAttribute('aria-checked', big); sc.hook.classList.toggle('big', big); Kit.haptic('medium'); Kit.sfx(big ? 'good' : 'tap'); if (moved) H.send({ t: 'draft', v: sc.val(), big: big }); } }, [el('span', { class: 'f', html: A.char(y.me.look, y.me.color, 'smug', { rest: 1 }) }), el('span', { class: 't' }, [el('b', { text: 'Confident' }), el('span', { html: '<i class="up">×2</i><i class="dn">−' + fmt(window.WeighCore.LOSE * y.x) + '</i>' })])]);
      var pl = el('i', { class: 'sp-pl' }), at = -1, go = el('button', { type: 'button', class: 'cp-go sp-go', disabled: true, 'aria-label': 'Lock it in', onclick: function () { if (sent) return; sent = true; go.disabled = true; Kit.haptic('success'); Kit.sfx('pop'); sc.hook.classList.add('hop'); setTimeout(function () { H.send({ t: 'guess', v: sc.val(), big: big }); }, 260); } }, [el('span', { text: 'Lock in' }), pl]);
      // (until it is touched, a fingertip shows that the weight is there to be dragged along the hooks)
      sc.hook.appendChild(el('i', { class: 'sp-tip', 'aria-hidden': 'true', html: '<svg viewBox="0 0 40 48"><path d="M14 27V8a5 5 0 0 1 10 0v13l9 3a6 6 0 0 1 4 6l-1 7a10 10 0 0 1-10 9h-5a10 10 0 0 1-8-4L4 33a4 4 0 0 1 6-5z" fill="#fffdf6" stroke="#2c2a55" stroke-width="2.6" stroke-linejoin="round"/></svg>' }));
      n.appendChild(el('div', { class: 'cp-row' }, [bt, go])); return { timeUp: function () { if (!sent && moved) H.send({ t: 'draft', v: sc.val(), big: big }); } };
    }
  };

  // ── What is kept ──
  function record(G) {
    var r = C.ranks(G), ps = G.players, W = r.order.filter(function (i) { return r.place[i] === 1; }), aw = window.WeighCore.awards(G), hl = [], best = null;
    G.log.forEach(function (c) { c.g.split(',').filter(Boolean).forEach(function (g) { var a = g.split(':'), d = Math.abs(a[1] - c.s); if (!best || d < best.d) best = { d: d, i: +a[0], c: c }; }); });
    if (best && best.d <= 4) hl.push(ps[best.i].name + ' hung right on ' + ps[best.c.i].name + '’s notch between ' + best.c.a + ' and ' + best.c.b);
    aw.forEach(function (a) { var m = ps[a.i].name; hl.push(a.id === 'spot' ? m + ' was dead on ' + (a.n === 1 ? 'once' : a.n + ' times') : a.id === 'clue' ? m + '’s clues brought ' + a.n + ' guesses close' : a.id === 'big' ? m + ' won ' + (a.n === 1 ? 'a confident bet' : a.n + ' confident bets') : m + ' was usually at the wrong end of the scale'); });
    return { players: ps.map(function (p, i) { return { name: p.name, score: p.score, color: p.color, cpu: p.cpu, place: r.place[i] }; }).filter(function (p, i) { return !ps[i].left || p.score > 0; }), winner: W.map(function (i) { return ps[i].name; }).join(' and '), rounds: (G.plan || [1, 2, 3]).length, highlights: hl.slice(0, 4),
      detail: { names: ps.map(function (p) { return p.name; }), looks: ps.map(function (p) { return p.look; }), cols: ps.map(function (p) { return p.color; }), log: G.log.slice(-26) },
      rank: r.order.filter(function (i) { return !ps[i].left || ps[i].score > 0; }).map(function (i) { return { name: ps[i].name, score: ps[i].score, color: ps[i].color, cpu: ps[i].cpu, place: r.place[i] }; }), sub: fmt(ps[W[0]].score) + ' points' };
  }
  var PAY = window.WeighCore.PAY, RULES = '<p class="goal">A giant scale runs from one idea to another, with ten notches between them. One player knows the secret notch and gives a clue. Everyone else hangs their weight where they think it is.</p>' +
    '<h3>Joining</h3><ul><li>Pick <b>On the TV</b> under Mode on the device that will show the game. Point your phone’s camera at the code, or type the four letters at ' + location.host + '/join.</li><li>3 to 12 players. Computer players fill the empty seats.</li><li>The first person in starts the show.</li></ul>' +
    '<h3>The rounds</h3><ul><li><b>Say it</b>: write one answer that belongs on your notch. If 1 is <b>Heavenly</b> and 10 is <b>Run!</b>, a smell for notch 2 should be lovely, and one for notch 5 should be so-so.</li><li><b>Draw it</b>: draw one that belongs there.</li><li><b>Mash it</b>: the two ends are two different things. Draw one thing that’s as much of each as your notch says. Everything scores double.</li><li>With 3 or 4 players, there’s a second <b>Say it</b> round before the last one.</li></ul>' +
    '<h3>Scoring</h3><ul><li>Right on the notch: <b>' + fmt(PAY[0]) + '</b>. One notch off: <b>' + PAY[1] + '</b>. Then ' + PAY.slice(2, 5).join(', ') + ', and less with every notch.</li><li><b>Confident</b>: bet on your guess. It pays <b>double</b> if you’re on the notch or one off, and costs you <b>500</b> if you miss by more.</li><li>Good clues pay too: <b>500</b> for every guess that lands within a notch of yours.</li></ul>' +
    '<h3>Winning</h3><p>The highest score after the last round is the heavyweight champion.</p>';

  window.WeighShow = { scale: scale, def: {
    id: 'weighoff', page: 'weighoff', core: window.WeighCore, looks: A.looks, colors: ['#fcca58', '#46c2b7', '#fb8abd', '#9cd56b', '#65affe', '#fca459', '#b88efd', '#f7e9c6', '#87e6ca', '#d49b67', '#ffffff', '#ff9180'],
    char: A.char, rest: 'idle', logo: A.logo, edge: '#3256b8', scenes: SC, pads: PADS, wipe: wipe, wipes: function (P, prev) { return prev.phase !== 'lobby' || P.phase === 'ready'; },
    sent: sent, waits: { ready: 1, make: 1, guess: 1 }, hurry: { guess: 1 }, secret: { write: 1, draw: 1 },
    music: function (P) { return { lobby: 'wo_lobby', ready: 'wo_lobby', make: 'wo_make', show: 'wo_make', guess: 'wo_guess', scores: 'wo_lobby', crown: 'wo_win', over: 'wo_win' }[P.phase] || null; },
    options: [{ id: 'level', robot: true, each: true, label: 'Computer skill', value: 'normal', choices: [['easy', 'Easy', 'Hardly reads the clue, and bets on it anyway.'], ['normal', 'Normal', 'Gets the gist of a clue. A drawing is a wild guess.'], ['hard', 'Hard', 'Reads clues well and bets when one is clear.'], ['expert', 'Expert', 'Weighs every word, plays the odds on drawings, and only bets on a sure thing.']] }, Couch.FAMILY, { id: 'timer', label: 'Clue time', value: '1', choices: [['1', 'Normal', '75 seconds to write a clue and 200 seconds to draw one.'], ['slow', 'Twice as long', 'For younger players and careful artists.'], ['0', 'No timer', 'The show waits until everyone is done.']] }],
    rules: RULES, seenIn: function (G) { var W = window.WEIGH_DATA, q = function (r) { return r[0]; }; G.seenW = Couch.seenList(W.write.map(q)); G.seenR = Couch.seenList(W.draw.map(q)); G.seenT = Couch.seenList(W.things); },
    seen: function (G) { if (G.phase !== 'make') return; var W = window.WEIGH_DATA; Couch.sawThese(G.kind === 'write' ? (G.newW || []).map(function (i) { return W.write[i][0]; }) : G.kind === 'draw' ? (G.newR || []).map(function (i) { return W.draw[i][0]; }) : (G.newT || []).map(function (i) { return W.things[i]; })); }, record: record
  } };
})();
