// ═══════════════════════════════════════════════════════════════════════════
// Couch games: party games with the show on one big screen and everyone's own phone as their controller.
//
//   Couch.run(def)     def = { id, core (a game's rules: couch/core.js says what they are), looks (how many characters),
//                      char(look, color, mood) -> svg, scenes: {phase: fn(node, P, S) -> {update(P), lay(), poke(i)}},
//                      pads: {need: fn(node, y, h) -> {update(y), timeUp()}}, wipe(S, P, swap), waits: {phase: 1},
//                      music: {phase: track}, setup: {options, extra(node)}, rules, seen(G), record(G), lines }
//
// Three ways to play, one engine:
//   'tv'    the device that opened the show hosts the table (online.js) and is only the screen; people join by the QR code
//           or the four letters, and their phones are controllers.
//   'each'  Play online: every device shows the show, and turns into that player's controller when they have something to do.
//   'one'   this device alone: the show, handed round (behind the kit's cover) when somebody writes or draws in secret.
// The host's page holds the game (G) and its clock; every other device is sent what it draws. The host saves G on its own
// device after every change, so a show that is reloaded goes on where it was, under the same code, and the phones find it
// again by themselves (each keeps its seat by its device id).
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  var C = window.CouchCore, el = Kit.el, esc = Kit.esc, icon = Kit.icon, Snd = window.CouchSound, Vox = window.CouchVoice, doc = document, root = doc.documentElement;
  var D, core, app, KEY, LIVE, SEAT, SAVE;
  var G = null, zone = null, stage = null, pad = null, role = null, gen = 0;
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var AWAY = 12000, MAXT = 24;
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function myName() { try { return (localStorage.getItem('my_name') || '').trim(); } catch (e) { return ''; } }
  function later(fn, ms) { var g = gen; return setTimeout(function () { if (g === gen) fn(); }, ms); }

  // ═══ The zone: the game's own screen over the page ═══════════════════════
  function openZone(r) {
    closeZone(); role = r; gen++;
    zone = el('div', { class: 'cz cz-' + D.id + ' cz-r-' + r + (calm ? ' calm' : ''), 'data-edge-own': '1' });
    root.appendChild(zone); root.classList.add('couch-on'); root.classList.toggle('couch-tv', r === 'tv');
    if (D.edge) root.style.setProperty('--edge', D.edge);
    if (r !== 'pad') { var s = el('div', { class: 'cz-stage' }); zone.appendChild(s); stage = Stage(s); }
    if (r !== 'tv') { var p = el('div', { class: 'cz-pad' }); zone.appendChild(p); pad = Pad(p, r); }
    if (r === 'tv') tray(); if (r !== 'pad') { Vox.game(D.id); Vox.warm(); }
    window.scrollTo(0, 0);
  }
  function closeZone() {
    if (stage) stage.close(); if (pad) pad.close(); stage = pad = null;
    if (zone) zone.remove(); zone = null; role = null; gen++;
    root.classList.remove('couch-on', 'couch-tv'); root.style.removeProperty('--edge'); Snd.music(null); Snd.listen(false); Vox.stop();
  }

  // ═══ The show ════════════════════════════════════════════════════════════
  // Every scene is built once from P (the game's public state) and then updated; --u is the unit everything is sized in:
  // a hundred and sixty across a wide screen and ninety down it, fewer on a phone held upright (.tall).
  function Stage(node) {
    var cur = null, last = null, U = 10, fxc = el('canvas', { class: 'cz-fx', 'aria-hidden': 'true' }), parts = [], raf = 0, dead = false, wiping = 0;
    var clockEl = null, dl = 0, tk = 0, lastSec = -1, fits = [];
    node.appendChild(fxc);
    function size() {
      var w = node.clientWidth || innerWidth, h = node.clientHeight || innerHeight, tall = w < h * .82, small = Math.min(w, h) < 500 && role !== 'tv';   // (a TV's browser may call itself a small screen, and it is still across the room)
     
      U = tall ? Math.min(w / 58, h / 100) : Math.min(w / 160, h / 90) * (small ? 1.16 : w / h < 1.5 ? 1.1 : 1);
      node.style.setProperty('--u', U.toFixed(3) + 'px'); node.classList.toggle('tall', tall); node.classList.toggle('wide', !tall); node.classList.toggle('short', small && !tall);
      node.classList.toggle('squat', tall && h / w < 1.85); node.classList.toggle('boxy', !tall && w / h < 1.5);
      var dpr = Math.min(1.5, window.devicePixelRatio || 1); fxc.width = Math.round(w * dpr); fxc.height = Math.round(h * dpr); fxc._d = dpr;
    }
    function onSize() { size(); if (cur) { fits.forEach(doFit); if (cur.sc && cur.sc.lay) cur.sc.lay(); } }
    // the lettering arrives on its own time: what was sized with a stand-in is sized again
    if (document.fonts) { ['WiseD', 'WiseT', 'WeighD', 'WeighT', 'WeighH'].forEach(function (f) { document.fonts.load('900 20px ' + f).catch(function () {}); document.fonts.load('400 20px ' + f).catch(function () {}); }); document.fonts.addEventListener('loadingdone', function () { if (!dead) fits.forEach(doFit); }); }
    var ro = null; try { ro = new ResizeObserver(function () { requestAnimationFrame(function () { if (!dead) onSize(); }); }); ro.observe(node); } catch (e) { window.addEventListener('resize', onSize); }
    size();

    // Words as large as their box lets them be
    // People in rows: when they don't fit in one, the rows come out as even as they can, each one in the middle
    function doEven(b) {
      if (!b.isConnected) return; b.style.paddingLeft = b.style.paddingRight = ''; var k = [].filter.call(b.children, function (x) { return x.offsetWidth && !x.classList.contains('go'); }); k.forEach(function (x) { x.style.width = ''; }); if (k.length < 3) return;
      var rows = k.reduce(function (n, x, i) { return n + (i && x.offsetLeft < k[i - 1].offsetLeft ? 1 : 0); }, 1); if (rows < 2 || rows >= k.length) return;
      var cs = getComputedStyle(b), gap = parseFloat(cs.columnGap) || 0, pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight), per = Math.ceil(k.length / rows), wide = Math.max.apply(null, k.map(function (x) { return x.offsetWidth; })), sp = (b.clientWidth - pl - pr - per * wide - (per - 1) * gap) / 2 - 2;
      if (sp > 0) { b.style.paddingLeft = pl + sp + 'px'; b.style.paddingRight = pr + sp + 'px'; if (k.some(function (x) { return x.offsetWidth < wide - 1; })) k.forEach(function (x) { x.style.width = wide + 'px'; }); }
    }
    function doFit(f) {
      if (f.even) return doEven(f.even);
      if (f.snug) { var z0 = f.snug, w0 = node.clientWidth - (node.classList.contains('tall') ? 5 : 46) * U; z0.style.fontSize = ''; z0.style.width = 'max-content'; z0.style.maxWidth = 'none'; if (z0.offsetWidth > w0) z0.style.fontSize = parseFloat(getComputedStyle(z0).fontSize) * w0 / z0.offsetWidth * .99 + 'px'; return; }
      if (!f.e.isConnected) return;
      var lo = f.lo, hi = f.hi, e = f.e, box = f.box || e.parentNode, w = box.clientWidth - f.px, h = f.h ? f.h() : box.clientHeight - f.py;
      e.style.overflowWrap = 'normal'; e.style.fontSize = hi * U + 'px';
      var mw = getComputedStyle(e).maxWidth !== 'none';   // (words with a widest line of their own may use all of it)
      var ok = function () { return e.scrollWidth <= Math.max(w, mw && e.clientWidth <= box.clientWidth ? e.clientWidth : 0) + 1 && e.offsetHeight <= h + 1; };
      var search = function () { var a = lo, b = hi; if (ok()) return hi; for (var i = 0; i < 9; i++) { var m = (a + b) / 2; e.style.fontSize = m * U + 'px'; if (ok()) a = m; else b = m; } return a; };
      var z = search();
      // (one enormous word: broken over lines, rather than the whole answer going tiny for it)
      if (z < lo + (hi - lo) * .4 && /\S{13}/.test(e.textContent)) { e.style.overflowWrap = 'anywhere'; e.style.fontSize = hi * U + 'px'; z = Math.max(z, search()); }
      e.style.fontSize = z * U + 'px';
      if (f.mate) { var m0 = Math.min(z * U, parseFloat(f.mate.style.fontSize) || 1e4) + 'px'; e.style.fontSize = f.mate.style.fontSize = m0; }   // (a pair is set in one size, the smaller of the two)
    }
    // Bits that fly: a small particle system on one canvas, running only while something is in the air
    var SHAPE = {
      confetti: function (c, p) { c.fillStyle = p.c; c.fillRect(-p.s, -p.s * .55 * Math.abs(Math.cos(p.a * 1.7)), p.s * 2, p.s * 1.1 * Math.abs(Math.cos(p.a * 1.7)) + .5); },
      crumb: function (c, p) { c.fillStyle = p.c; c.beginPath(); c.moveTo(-p.s, -p.s * .3); c.lineTo(-p.s * .2, -p.s); c.lineTo(p.s, -p.s * .4); c.lineTo(p.s * .6, p.s * .8); c.lineTo(-p.s * .7, p.s * .7); c.closePath(); c.fill(); },
      drop: function (c, p) { c.fillStyle = p.c; c.beginPath(); c.arc(0, 0, p.s, 0, 7); c.fill(); },
      star: function (c, p) { c.fillStyle = p.c; c.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? p.s * .45 : p.s, a = i * Math.PI / 5; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.closePath(); c.fill(); },
      ring: function (c, p) { c.strokeStyle = p.c; c.lineWidth = p.s * .3; c.beginPath(); c.arc(0, 0, p.s * (1 + (1 - p.l / p.L) * 3), 0, 7); c.stroke(); },
      // a bit of a machine (a coil, a bolt), a puff that swells as it thins out, and a glint: four points that open and shut
      coil: function (c, p) { c.strokeStyle = p.c; c.lineWidth = Math.max(1.2, p.s * .24); c.lineCap = 'round'; c.beginPath(); for (var i = 0; i <= 24; i++) { var q = i / 24 * 6 * Math.PI, x = (i / 24 - .5) * p.s * 3 + Math.sin(q) * p.s * .3, y = Math.cos(q) * p.s * .7; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); },
      bolt: function (c, p) { c.fillStyle = p.c; c.beginPath(); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.lineTo(Math.cos(a) * p.s, Math.sin(a) * p.s); } c.closePath(); c.moveTo(p.s * .42, 0); c.arc(0, 0, p.s * .42, 0, 6.3, true); c.fill('evenodd'); },
      puff: function (c, p) { var k = 1 - p.l / p.L; c.globalAlpha *= .75 * (1 - k); c.fillStyle = p.c; c.beginPath(); c.arc(0, 0, p.s * (1 + k * 1.8), 0, 7); c.fill(); },
      glint: function (c, p) { var r = p.s * Math.sin(Math.PI * Math.min(1, p.l / p.L)) * 2.4; c.globalAlpha = 1; c.rotate(-p.a); c.fillStyle = p.c; c.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .2 : r; c.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } c.closePath(); c.fill(); },
      fur: function (c, p) { c.strokeStyle = p.c; c.lineWidth = Math.max(1, p.s * .28); c.lineCap = 'round'; c.beginPath(); c.moveTo(-p.s, 0); c.quadraticCurveTo(0, -p.s * .7, p.s, 0); c.stroke(); }
    };
    function burst(x, y, o) {
      if (calm) return; o = o || {};
      var n = Math.round((o.n || 24) * (innerWidth > 2200 ? .8 : 1)), sp = (o.speed || 34) * U, cs = [].concat(o.color || ['#ffd23f']);
      if (parts.length > 420) n = Math.round(n / 3);
      for (var i = 0; i < n; i++) {
        var a = (o.dir == null ? Math.random() * 6.283 : o.dir + (Math.random() - .5) * (o.spread || 1.2)), v = sp * (.35 + Math.random() * .65), L = (o.life || 1.1) * (.7 + Math.random() * .6);
        parts.push({ f: SHAPE[o.shape || 'confetti'], x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: (o.g == null ? 60 : o.g) * U, d: o.drag == null ? 1.4 : o.drag, s: U * (o.size || .7) * (.6 + Math.random() * .8), c: cs[i % cs.length], a: Math.random() * 6, va: (Math.random() - .5) * 12, l: L, L: L });
      }
      if (!raf) { t0 = 0; raf = requestAnimationFrame(frame); }
    }
    var t0 = 0;
    function frame(t) {
      raf = 0; if (dead) return;
      var dt = t0 ? Math.min(.05, (t - t0) / 1000) : .016, c = fxc.getContext('2d'); t0 = t;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, fxc.width, fxc.height);
      parts = parts.filter(function (p) {
        p.l -= dt; if (p.l <= 0) return false;
        p.vy += p.g * dt; p.vx *= 1 - p.d * dt; p.vy *= 1 - p.d * .4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        c.setTransform(fxc._d, 0, 0, fxc._d, p.x * fxc._d, p.y * fxc._d); if (p.f !== SHAPE.ring) c.rotate(p.a); c.globalAlpha = Math.min(1, p.l / p.L * 2.5); p.f(c, p); return true;
      });
      c.globalAlpha = 1;
      if (parts.length) raf = requestAnimationFrame(frame); else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, fxc.width, fxc.height); }
    }
    function mid(e) { var r = e.getBoundingClientRect(), n = node.getBoundingClientRect(); return { x: r.left - n.left + r.width / 2, y: r.top - n.top + r.height / 2, w: r.width, h: r.height, l: r.left - n.left, t: r.top - n.top }; }

    function helper(sc) {
      return {
        calm: calm, node: node, char: D.char, sfx: Snd.sfx, duck: Snd.duck,
        u: function () { return U; }, tall: function () { return node.classList.contains('tall'); }, boxy: function () { return node.classList.contains('boxy'); },
        at: function (ms, fn) { sc.t.push(setTimeout(function () { if (!sc.gone) { try { fn(); } catch (e) { console.error(e); } } }, ms)); },
        fit: function (e, hi, lo, o) { o = o || {}; var f = { e: e, hi: hi, lo: lo || 1.6, box: o.box, mate: o.mate, px: (o.px || 0) * U, py: (o.py || 0) * U, h: o.h }; fits.push(f); doFit(f); return e; },
        refit: function () { fits.forEach(doFit); },
        // one line that may be as wide as the stage and no wider (on a wide one, with room for the host beside it): three winners' names at once
        snug: function (e) { if (!fits.some(function (f) { return f.snug === e; })) fits.push({ snug: e }); doFit({ snug: e }); },
        even: function (b) { if (!fits.some(function (f) { return f.even === b; })) fits.push({ even: b }); doEven(b); },
        // what the host says, as big as its bubble has room for: --mh is the most it may be high (in u), --mf the largest type
        bubble: function (b) {
          var cs = getComputedStyle(b), mh = parseFloat(cs.getPropertyValue('--mh')) || 0, f = parseFloat(cs.getPropertyValue('--mf')) || 4, sp = b.firstChild;
          for (; f >= 2; f -= .15) { b.style.fontSize = f * U + 'px'; var r = b.getBoundingClientRect(); if ((!mh || b.offsetHeight <= mh * U + 1) && sp.scrollWidth <= sp.clientWidth + 1 && (mh || r.top > U)) break; }
        },
        // (with less motion asked for, everything is simply where it ends up)
        anim: function (e, kf, o) {
          if (!e || !e.animate) return null; o = Object.assign({ duration: 500, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'both' }, o || {});
          if (calm) { var z = Array.isArray(kf) ? kf[kf.length - 1] : kf, op = Array.isArray(kf) && kf[0].opacity != null; return e.animate([Object.assign({}, z, { opacity: op ? 0 : z.opacity == null ? 1 : z.opacity }), z], { duration: 200, delay: Math.min(o.delay || 0, 4000), fill: o.fill === 'none' ? 'none' : 'both' }); }
          // "there, a little past, and back" is a spring: let it be a real one, with every wave of the settling
          if (Array.isArray(kf) && kf.length === 3 && !arguments[2].easing && kf[1].offset >= .55 && !/scale/.test(kf[1].transform || '') && kf[0].opacity == null) { kf = [kf[0], kf[2]]; o.easing = CouchJuice.spring(.5, 2.6); o.duration *= 2.1; }
          return e.animate(kf, o);
        },
        // Somebody fidgets while everybody waits: one at a time, now and then, and never while the host is talking.
        // list(): the elements that may (what is drawn, inside whatever holds its place)
        antics: function (list, o) {
          if (calm) return; o = o || {}; var S = this, was = null, MV = [
            [[{ transform: 'none' }, { transform: 'rotate(-9deg) translateX(-4%)', offset: .25 }, { transform: 'rotate(-9deg) translateX(-4%)', offset: .45 }, { transform: 'rotate(9deg) translateX(4%)', offset: .65 }, { transform: 'rotate(9deg) translateX(4%)', offset: .85 }, { transform: 'none' }], 1500, ''],
            [[{ transform: 'none' }, { transform: 'scale(1.1,.84)', offset: .2 }, { transform: 'translateY(-24%) scale(.94,1.1)', offset: .45 }, { transform: 'scale(1.12,.86)', offset: .72 }, { transform: 'none' }], 620, 'boing'],
            [[{ transform: 'none' }, { transform: 'scale(.93,1.13)', offset: .4 }, { transform: 'scale(.93,1.13)', offset: .6 }, { transform: 'scale(1.09,.9)', offset: .8 }, { transform: 'none' }], 1300, ''],
            [[0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return { transform: i % 8 ? 'translateX(' + (i % 2 ? 3 : -3) + '%) rotate(' + (i % 2 ? 2 : -2) + 'deg)' : 'none' }; }), 520, '']];
          (function next(first) { S.at((first ? 2600 : 0) + (o.gap || 2600) * (.7 + Math.random() * .8), function () {
            var l = node.querySelector('.tk') ? [] : [].filter.call(list(), function (e) { return e && e !== was && e.isConnected && !e.closest('.zz') && !(e.getAnimations && e.getAnimations().some(function (a) { return a.playState === 'running' && !a.animationName; })); });
            if (l.length) { var e = was = l[Math.floor(Math.random() * l.length)]; if (o.act && Math.random() < (o.odds || .5)) o.act(e); else { var m = MV[Math.floor(Math.random() * MV.length)]; S.anim(e, m[0], { duration: m[1], easing: 'ease-in-out', fill: 'none' }); if (m[2]) S.sfx(m[2], { vol: .12, rate: 1.4 }); } }
            next();
          }); })(true);
        },
        // a flashbulb, somewhere at the sides, behind everything there is to read
        flash: function (n) { if (calm) return; var side = Math.random() < .5, e = el('i', { class: 'cz-flash', html: '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10 1.4-1.4 10 0 1.4 1.4 0 10-1.4 1.4-10 0-1.4-1.4z" fill="#fff"/></svg>', style: { left: (side ? 2 + Math.random() * 16 : 82 + Math.random() * 16) + '%', top: 14 + Math.random() * 44 + '%', width: U * (8 + Math.random() * 6) + 'px' } }); n.insertBefore(e, n.firstChild); e.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: 'translate(-50%,-50%) scale(1)', offset: .35 }, { transform: 'translate(-50%,-50%) scale(0) rotate(30deg)' }], { duration: 340, fill: 'both' }); this.at(360, function () { e.remove(); }); },
        // Something small goes over in an arc from one spot to another (points on the stage, w wide), and hit() when it is there
        fling: function (n, html, cls, a, b, o) {
          o = o || {}; var e = el('div', { class: 'cz-fling ' + (cls || ''), html: html, style: { width: (o.w || U * 5) + 'px' } }), T = o.T || 620, up = o.up == null ? U * 14 : o.up, S = this, l = []; if (calm) { if (o.hit) o.hit(); return; } n.appendChild(e);
          for (var i = 0; i <= 12; i++) { var k = i / 12; l.push({ transform: 'translate(' + (a.x + (b.x - a.x) * k).toFixed(1) + 'px,' + (a.y + (b.y - a.y) * k - up * 4 * k * (1 - k)).toFixed(1) + 'px) translate(-50%,-50%) rotate(' + ((o.spin || 0) * k).toFixed(0) + 'deg) scale(' + (o.z == null ? 1 : 1 + (o.z - 1) * k).toFixed(3) + ')' }); }
          e.animate(l, { duration: T, fill: 'both' }); S.at(T, function () { if (!o.keep) e.remove(); if (o.hit) o.hit(e); }); return e;
        },
        world: function (n, q) { return CouchJuice.world(this, n, q); },
        burst: burst, mid: mid, left: function () { return dl ? Math.max(0, dl - Date.now()) : 0; }, art: art,
        shake: function (n) { if (!calm) node.animate([0, 1, 2, 3, 4, 5, 6].map(function (i) { var k = (n || 1) * U * (1 - i / 6); return { transform: 'translate(' + (i % 2 ? k : -k) + 'px,' + (i % 3 ? -k : k) * .6 + 'px)' }; }).concat([{ transform: 'none' }]), { duration: 420 }); },
        // a name plate turns over to show something on its back, and after hold ms turns back to the name
        plate: function (b, text, cls, hold) {
          // (turned again before it is back, it shows the new thing, and still goes back to the name)
          if (!b) return; if (!b._turned) { b._name = b.textContent; b._was = b.className; } var tk = b._turned = (b._turned || 0) + 1, S = this, name = b._name, was = b._was, turn = function (t, c) { var out = S.anim(b, [{ transform: 'perspective(30em) rotateX(0)' }, { transform: 'perspective(30em) rotateX(-90deg) scale(1.12)' }], { duration: 130, easing: 'ease-in' }); S.at(130, function () { b.textContent = t; b.style.setProperty('--l', Math.max(5, Math.min(t === name ? 99 : 6, t.length))); b.className = c; if (out) out.cancel(); S.anim(b, [{ transform: 'perspective(30em) rotateX(90deg) scale(1.25)' }, { transform: 'none' }], { duration: 720, easing: CouchJuice.spring(.34, 2.2), fill: 'none' }); }); };
          turn(text, cls); S.at(hold, function () { if (b._turned !== tk) return; turn(name, was); b._turned = 0; });
        },
        // points that count up where they land
        count: function (e, from, to, ms, pre) { if (calm || from === to) { e.textContent = (pre || '') + fmt(to); return; } var s = performance.now(); (function f(t) { if (sc.gone) return; var k = Math.min(1, Math.max(0, (t - s) / ms)); k = 1 - Math.pow(1 - k, 3); e.textContent = (pre || '') + fmt(Math.round((from + (to - from) * k) / 10) * 10); if (k < 1) requestAnimationFrame(f); else e.textContent = (pre || '') + fmt(to); })(s); },
        // what the host says: S.host(fn(text, ms, mood)) shows it, S.say(key, {i, filler, mood}) picks a line and says it (voice.js)
        host: function (f) { sc.host = f; var v = Vox.now(); if (v) f(v.t, v.ms); }, say: function (k, o) { return speak(sc, k, o); },
        // a few lines in order, each when the one before it has been said: S.tell(key, how many, each(k)); each may answer false to stop
        tell: function (k, n, each) { (function go(i) { if (i >= n || each(i) === false) return; speak(sc, k, { i: i, mood: 'point', then: function (ms) { sc.t.push(setTimeout(function () { if (!sc.gone) go(i + 1); }, ms + 320)); } }); })(0); },
        clock: function (parent) { clockEl = el('div', { class: 'cz-clock', 'aria-hidden': 'true' }, [el('b')]); parent.appendChild(clockEl); lastSec = -1; tickClock(); return clockEl; },
        role: role, code: function () { return net.code; }
      };
    }
    function tickClock() {
        if (!clockEl || !clockEl.isConnected) { Snd.hurry(false); return; }
      var l = !dl ? 0 : last.hold ? last.ms : Math.max(0, dl - Date.now()), s = Math.ceil(l / 1000), on = !!dl && !paused() && !!D.waits[last.phase];   // (a scene that only shows something has a length too, but nobody is on the clock)
      clockEl.classList.toggle('on', on); Snd.hurry(on && s <= 10 && s > 0 && D.waits[last.phase]); if (!on) return;
      if (s !== lastSec) {
        lastSec = s; clockEl.firstChild.textContent = s; clockEl.classList.toggle('hot', s <= 10);
        clockEl.style.setProperty('--p', last && last.ms ? Math.min(1, l / last.ms).toFixed(3) : 1);
        if (s === 11 && D.secret && last.ms > 40000 && D.waits[last.phase]) speak(cur, 'hurry', { cut: 1 });
        if (s <= 5 && s > 0) { Snd.sfx('tick', { rate: 1.2 - s * .06 }); if (!calm) clockEl.firstChild.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], 300); } else if (s <= 10 && s) Snd.sfx('tock', { vol: .7 });
      }
    }
    tk = setInterval(tickClock, 100);
    function paused() { return !!(last && last.paused); }
    function leave(c) { if (!c) return; c.gone = true; c.t.forEach(clearTimeout); }
    // The host of the scene says something: the clip plays and the bubble shows it for as long as it lasts
    function speak(sc, keys, o) { return !!sc && !sc.gone && !!sc.host && Vox.say(keys, Object.assign({ ok: function () { return !sc.gone; } }, o), function (t, ms) { if (!sc.gone) sc.host(t, ms, (o || {}).mood); if (o && o.then) o.then(ms); }); }
    function build(P) {
      var old = cur; leave(old); fits = []; clockEl = null;
      var sc = { sk: P.sk, t: [], gone: false, el: el('div', { class: 'cz-scene sc-' + P.phase }) };
      node.insertBefore(sc.el, fxc); cur = sc;
      if (old) { old.el.classList.add('out'); setTimeout(function () { old.el.remove(); }, 420); }
      var fn = D.scenes[P.phase] || D.scenes.blank; if (!fn) return;
      try { sc.sc = fn(sc.el, P, sc.S = helper(sc)) || {}; } catch (e) { console.error(e); sc.sc = {}; }
      if (sc.sc.lay) sc.sc.lay();
    }
    function show(P) {
      var fresh = !cur || cur.sk !== P.sk, prev = last; last = P;
      dl = P.left != null && P.ms ? Date.now() + P.left : 0;
      node.classList.toggle('paused', !!P.paused); if (P.paused) Vox.stop();
      if (prev && prev.players && P.players && !fresh && P.phase !== 'lobby') P.players.forEach(function (p, i) { var q = prev.players[i]; if (q && !p.cpu && !!q.gone !== !!p.gone && !p.left) speak(cur, p.gone ? 'gone' : 'back', { filler: 1 }); });
      Snd.music(P.paused ? null : typeof D.music === 'function' ? D.music(P) : D.music[P.phase] || null);
      if (fresh) {
        if (D.wipe && prev && !calm && D.wipes(P, prev)) {
          var my = ++wiping, cover = el('div', { class: 'cz-wipe' }); zone.insertBefore(cover, node.nextSibling);
          leave(cur);
          D.wipe(cover, P, { u: U, sfx: Snd.sfx, w: node.clientWidth, h: node.clientHeight, at: function (ms, f) { setTimeout(function () { if (!dead) f(); }, ms); } },
            function () { if (my === wiping && last && !dead) { build(last); if (cur.sc.update) cur.sc.update(last, true); } }, function () { cover.remove(); });
          cur = { sk: P.sk, t: [], gone: false, el: cur ? cur.el : el('div'), sc: {} };
        } else { build(P); if (cur.sc && cur.sc.update) cur.sc.update(P, true); }
      } else if (cur.sc && cur.sc.update) { try { cur.sc.update(P); } catch (e) { console.error(e); } }
    }
    return { show: show, last: function () { return last; }, scene: function () { return cur; }, burst: burst,
      poke: function (i) { if (cur && cur.sc && cur.sc.poke) cur.sc.poke(i); },
      close: function () { dead = true; leave(cur); clearInterval(tk); if (ro) ro.disconnect(); else window.removeEventListener('resize', onSize); } };
  }
  function fmt(n) { return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, ','); }

  // ═══ Drawings ════════════════════════════════════════════════════════════
  // A drawing is text: strokes parted by ";", each "color,size,x,y,x,y…", x to 1000 and y to 750 (a sheet of 4 by 3).
  // One that starts with * is a computer player's doodle: "*what,spot,seed" (weighoff/doodles.js draws it).
  var INKS = ['#2b2140', '#e8402a', '#ff8a1f', '#ffc91f', '#2fae5a', '#1f8fe0', '#8a4bd8', '#f26fa8', '#8a5a34', '#ffffff'], NIBS = [7, 16, 38];
  var strokesOf = (function () { var m = {}; return function (s) { if (m[s]) return m[s]; var src = s.charAt(0) === '*' ? (window.CouchDoodles ? CouchDoodles.make(s.slice(1)) : '') : s; return (m[s] = src.split(';').filter(Boolean).map(function (t) { var a = t.split(',').map(Number); return { c: INKS[a[0]] || INKS[0], w: NIBS[a[1]] || NIBS[0], p: a.slice(2) }; })); }; })();
  function drawStroke(c, k, st, upto) {
    var p = st.p, n = upto == null ? p.length : Math.max(2, Math.floor(upto / 2) * 2); if (p.length < 2) return;
    c.strokeStyle = c.fillStyle = st.c; c.lineWidth = st.w * k; c.lineCap = c.lineJoin = 'round';
    if (n < 4 || (p.length === 4 && p[0] === p[2] && p[1] === p[3])) { c.beginPath(); c.arc(p[0] * k, p[1] * k, st.w * k / 2, 0, 7); c.fill(); return; }
    c.beginPath(); c.moveTo(p[0] * k, p[1] * k);
    for (var i = 2; i < n - 2; i += 2) c.quadraticCurveTo(p[i] * k, p[i + 1] * k, (p[i] + p[i + 2]) / 2 * k, (p[i + 1] + p[i + 3]) / 2 * k);
    c.lineTo(p[n - 2] * k, p[n - 1] * k); c.stroke();
  }
  // Couch.art(str, {ms}) -> a canvas of the drawing, drawn again stroke by stroke over ms
  function art(str, o) {
    o = o || {}; var L = strokesOf(str || ''), cv = el('canvas', { class: 'cz-art', width: 1000, height: 750, role: 'img', 'aria-label': 'A drawing' }), c = cv.getContext('2d');
    var tot = L.reduce(function (a, s) { return a + s.p.length; }, 0), s = 0;
    function to(k) { c.clearRect(0, 0, 1000, 750); var left = tot * k; for (var i = 0; i < L.length && left > 0; i++) { drawStroke(c, 1, L[i], left >= L[i].p.length ? null : left); left -= L[i].p.length; } }
    if (!o.ms || calm) { to(1); return cv; }
    var g = gen; (function f(t) { if (g !== gen) return; if (!s) s = t + (o.wait || 0); var k = (t - s) / o.ms; if (k > 0) to(Math.min(1, k)); if (k < 1) requestAnimationFrame(f); })(performance.now());
    return cv;
  }
  // The sheet a player draws on: h.done(str) when it is handed in
  function sheetPad(node, o) {
    var ink = 0, nib = 1, list = [], redo = [], cur = null, id = null, pen = false;
    var cv = el('canvas', { class: 'dp-cv', width: 1000, height: 750, 'aria-label': 'Your drawing' }), c = cv.getContext('2d'), paper = el('div', { class: 'dp-paper' }, [cv]);
    var inks = el('div', { class: 'dp-inks', role: 'radiogroup', 'aria-label': 'Colors' }), nibs = el('div', { class: 'dp-nibs', role: 'radiogroup', 'aria-label': 'Pen size' });
    INKS.forEach(function (x, i) { inks.appendChild(el('button', { type: 'button', role: 'radio', class: 'dp-ink' + (i === INKS.length - 1 ? ' rub' : ''), style: { '--c': x }, 'aria-label': i === INKS.length - 1 ? 'Eraser' : 'Color ' + (i + 1), onclick: function () { ink = i; Kit.sfx('tap'); marks(); } })); });
    NIBS.forEach(function (x, i) { nibs.appendChild(el('button', { type: 'button', role: 'radio', class: 'dp-nib', 'aria-label': ['Thin', 'Medium', 'Thick'][i], onclick: function () { nib = i; Kit.sfx('tap'); marks(); } }, [el('i', { style: { '--d': [7, 14, 24][i] + 'px' } })])); });
    var un = el('button', { type: 'button', class: 'dp-tool', 'aria-label': 'Undo', html: icon('undo') || icon('back'), onclick: function () { if (list.length) { redo.push(list.pop()); all(); Kit.sfx('flip', .6); marks(); draft(); } } });
    var cl = el('button', { type: 'button', class: 'dp-tool', 'aria-label': 'Start over', html: icon('trash'), onclick: function () { if (!list.length) return; if (cl.classList.contains('sure')) { cl.classList.remove('sure'); list = []; all(); Kit.sfx('whoosh'); marks(); } else { cl.classList.add('sure'); Kit.haptic('light'); setTimeout(function () { cl.classList.remove('sure'); }, 1800); } } });
    nibs.appendChild(un); nibs.appendChild(cl);
    // (two presses, like an answer: the first puts the pens away and shows it framed, the second hands it in. Drawing again goes back)
    String(o.had || '').split(';').filter(Boolean).forEach(function (t) { var a = t.split(',').map(Number); list.push({ c: a[0], w: a[1], p: a.slice(2) }); });   // (what was on the sheet when this phone dropped off)
    var go = el('button', { type: 'button', class: 'cp-go', html: icon('check'), onclick: function () { ask(); } }); go.appendChild(el('span', { text: o.label || 'Done' }));
    var sure = sureRow(function () { ask(false); }, function () { hand(); }), box = el('div', { class: 'dp' }, [paper, el('div', { class: 'dp-tools' }, [inks, nibs]), go, sure]);
    node.appendChild(box);
    function ask(on) { if (sent || (on !== false && !list.length)) return; box.classList.toggle('asking', on !== false); if (on !== false) { sure.arm(); Kit.haptic('light'); Kit.sfx('pop'); if (!calm) paper.animate([{ transform: 'scale(.94) rotate(-1.5deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.8,.4,1)' }); } else Kit.sfx('tap'); }
    function marks() { [].forEach.call(inks.children, function (b, i) { b.classList.toggle('on', i === ink); b.setAttribute('aria-checked', i === ink); }); [].forEach.call(nibs.querySelectorAll('.dp-nib'), function (b, i) { b.classList.toggle('on', i === nib); b.setAttribute('aria-checked', i === nib); }); un.disabled = !list.length; cl.disabled = !list.length; go.disabled = !list.length; node.style.setProperty('--ink-now', INKS[ink]); }
    function st(s) { return { c: INKS[s.c], w: NIBS[s.w], p: s.p }; }
    function all() { c.clearRect(0, 0, 1000, 750); list.forEach(function (s) { drawStroke(c, 1, st(s)); }); if (cur) drawStroke(c, 1, st(cur)); }
    function pt(e) { var r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1000, Math.round((e.clientX - r.left) / r.width * 1000))), Math.max(0, Math.min(750, Math.round((e.clientY - r.top) / r.height * 750)))]; }
    function total() { return list.reduce(function (a, s) { return a + s.p.length; }, 0); }
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen') pen = true; if (pen && e.pointerType === 'touch') return;   // (a palm resting beside the pencil)
      if (id !== null || sent || total() > 11000) return; e.preventDefault(); if (box.classList.contains('asking')) ask(false); id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {}
      cur = { c: ink, w: nib, p: pt(e) }; room = 13000 - total();   // (one endless line stops before the drawing is too big to send)
      redo = []; drawStroke(c, 1, st(cur)); cl.classList.remove('sure');
    });
    cv.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id || !cur) return; e.preventDefault();
      var ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!ev.length) ev = [e];
      ev.forEach(function (x) { var q = pt(x), p = cur.p, n = p.length; if (n < room && Math.hypot(q[0] - p[n - 2], q[1] - p[n - 1]) >= 4) p.push(q[0], q[1]); });
      if (!paintQ) paintQ = requestAnimationFrame(function () { paintQ = 0; if (cur) { var s = st(cur), p = s.p, n = p.length; drawStroke(c, 1, n > 40 ? { c: s.c, w: s.w, p: p.slice(n - 40) } : s); } });
    });
    var paintQ = 0, room = 13000, dq = 0;
    function draft() { if (o.onDraft && !dq) dq = setTimeout(function () { dq = 0; if (!sent && list.length) o.onDraft(str()); }, 1200); }
    function up(e) { if (e.pointerId !== id) return; id = null; if (cur) { if (cur.p.length === 2) cur.p.push(cur.p[0], cur.p[1]); list.push(cur); cur = null; all(); marks(); if (o.onStroke) o.onStroke(list.length); draft(); } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    ['touchstart', 'touchmove'].forEach(function (t) { cv.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    function str() { return list.map(function (s) { return s.c + ',' + s.w + ',' + s.p.join(','); }).join(';'); }
    var sent = false;
    function hand() { if (sent || !list.length) return; sent = true; clearTimeout(dq); Kit.haptic('success'); o.done(str()); }
    all(); marks();
    return { hand: function () { if (cur) { list.push(cur); cur = null; } hand(); }, str: str };
  }

  // ═══ The controller ══════════════════════════════════════════════════════
  // The second of the two presses. It listens a moment after it comes up, so one press that bounces doesn't answer twice
  function sureRow(back, yes) {
    var t = 0, a = el('button', { type: 'button', class: 'cp-fix', html: icon('pencil'), 'aria-label': 'Change it', onclick: function () { back(); } }), b = el('button', { type: 'button', class: 'cp-go', html: icon('check') + '<span>Send it</span>', onclick: function () { if (Date.now() - t > 320) yes(); } }), r = el('div', { class: 'cp-row cp-sure' }, [a, b]);
    r.arm = function () { t = Date.now(); }; return r;
  }
  function Pad(node, r) {
    var key = null, cur = null, y = null, dl = 0, ti = 0, body = null, fired = false;
    // how long is left, in the same seconds as on the TV, for whoever is answering and whoever has answered already
    var bar = el('div', { class: 'cp-time', role: 'timer' }, [el('b'), el('div', {}, [el('i')])]), sec = -1;
    function show(Y) {
      y = Y; dl = Y.left != null && Y.ms ? Date.now() + Y.left : 0;
      var n = Y.kind, k = [Y.k, n, Y.need, Y.at == null ? '' : Y.at, Y.padKey || ''].join('|');
      var over = r === 'both' || r === 'one';
      node.classList.toggle('up', !over || !!Y.need || n === 'lobby'); node.classList.toggle('peek', over && n === 'ready');
      if (over && !Y.need && n !== 'lobby') { if (cur) { drop(); key = null; } return; }
      if (k !== key) {
        drop(); key = k; fired = false;
        body = el('div', { class: 'cp cp-' + n }); node.appendChild(bar); node.appendChild(body); node.scrollTop = 0;
        var fn = (D.pads && D.pads[n]) || PADS[n] || PADS.wait;
        try { cur = fn(body, Y, H) || {}; } catch (e) { console.error(e); cur = {}; }
        if (Y.need && Y.need !== 'ready') Kit.haptic('medium');
      } else if (cur && cur.update) cur.update(Y);
      tick();
    }
    function drop() { var old = body; if (old) { if (cur && cur.close) cur.close(); old.remove(); } body = cur = null; bar.remove(); }
    function tick() {
      if (!y) return; var on = !!dl && !!y.clk && !y.paused; bar.classList.toggle('on', on); if (!on) return;
      var l = y.hold ? y.ms : Math.max(0, dl - Date.now()), s = Math.ceil(l / 1000); bar.lastChild.firstChild.style.transform = 'scaleX(' + (l / y.ms).toFixed(4) + ')'; bar.classList.toggle('hot', l <= 10000);
      if (s !== sec) { sec = s; bar.firstChild.textContent = s; if (y.need && s === 10) Kit.haptic('medium'); else if (y.need && s && s <= 3) Kit.haptic('light'); }
      if (l <= 300 && !fired) { fired = true; if (cur && cur.timeUp) cur.timeUp(); }
    }
    ti = setInterval(tick, 200);
    return { show: show, y: function () { return y; }, el: function () { return body; }, cur: function () { return cur; }, close: function () { clearInterval(ti); drop(); node.remove(); } };
  }
  var H = {
    send: function (a) { send(a); }, art: art, sheet: sheetPad, char: function (l, c, m) { return D.char(l, c, m); }, esc: esc,
    // One line of writing: the box, how much room is left once it is nearly full, and the button
    write: function (node, o) {
      node.classList.add('cp-write-on');
      var t = el('textarea', { class: 'cp-in', rows: 2, maxlength: o.max, placeholder: o.ph || '', enterkeyhint: 'send', autocapitalize: 'sentences', autocomplete: 'off', spellcheck: 'true', 'aria-label': o.ph || 'Your answer' });
      var room = el('span', { class: 'cp-room', 'aria-live': 'polite' }), go = el('button', { type: 'button', class: 'cp-go', html: icon('check') + '<span>' + esc(o.label || 'Done') + '</span>', onclick: function () { ask(); } });
      t.value = o.draft || '';
      var w = el('div', { class: 'cp-write', 'data-osk-view': '' }, [el('div', { class: 'cp-box' }, [t, room])]); node.appendChild(w);
      var row = el('div', { class: 'cp-row', 'data-osk-keep': '' }, [o.side || null, go]); node.appendChild(row);
      // One press to look at it, one to send it (Tim, 2026-12-31: "do a confirmation on phones … to avoid accidental submissions"): the
      // keyboard goes away and the whole answer stands on its card, as big as it fits, with the pencil to go back to it
      var card = el('button', { type: 'button', class: 'cp-look', 'aria-label': 'Change it', onclick: function () { ask(false); } }, [el('span')]), sure = sureRow(function () { ask(false); }, function () { hand(); }), asking = false; node.appendChild(card); node.appendChild(sure);
      function ask(on) {
        if (sent || (on !== false && !t.value.trim())) return; asking = on !== false; node.classList.toggle('asking', asking);
        if (!asking) { Kit.sfx('tap'); setTimeout(function () { try { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); } catch (e) {} }, 30); return; }
        clearTimeout(dq); if (o.onDraft) o.onDraft(t.value); t.blur(); card.firstChild.textContent = t.value.replace(/\s+/g, ' ').trim(); card.style.setProperty('--n', Math.max(12, card.firstChild.textContent.length)); sure.arm(); Kit.haptic('light'); Kit.sfx('pop');
        if (!calm) card.animate([{ transform: 'scale(.8) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      }
      var sent = false, dq = 0, was = 1;
      function sync() { var l = o.max - t.value.length; room.textContent = l <= 20 ? l : ''; if (!l && was) { w.firstChild.classList.remove('full'); void w.offsetWidth; w.firstChild.classList.add('full'); Kit.haptic('light'); } was = l; go.disabled = !t.value.trim(); t.style.height = ''; if (t.scrollHeight > t.clientHeight + 2) t.style.height = t.scrollHeight + t.offsetHeight - t.clientHeight + 'px'; }   // (it grows with what is written, so all of it can be read)
      function hand() { if (sent || !t.value.trim()) return; sent = true; clearTimeout(dq); t.blur(); Kit.haptic('success'); Kit.sfx('pop'); w.classList.add('gone'); card.classList.add('gone'); o.done(t.value); }
      t.addEventListener('input', function () { if (/\n/.test(t.value)) t.value = t.value.replace(/\s*\n\s*/g, ' '); sync(); clearTimeout(dq); dq = setTimeout(function () { if (!sent) o.onDraft && o.onDraft(t.value); }, 350); });
      t.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ask(); } });
      sync(); setTimeout(function () { try { t.focus({ preventScroll: true }); } catch (e) {} }, 380);
      return { timeUp: function () { clearTimeout(dq); if (!sent && t.value.trim()) o.onDraft && o.onDraft(t.value); }, input: t };
    }
  };
  function face(m, mood, cls) { return el('div', { class: 'cp-me ' + (cls || ''), style: { '--c': m.color }, html: D.char(m.look, m.color, mood || 'idle') }); }
  var PADS = {
    // Before the show: who you are, and for the first person here, the button that starts it
    lobby: function (n, y) {
      var me = y.me, ch = el('button', { type: 'button', class: 'cp-char', 'aria-label': 'Make my character jump', style: { '--c': me.color }, onclick: function () { hop(ch); send({ t: 'poke' }); } });
      var L = el('button', { type: 'button', class: 'cp-arr l', html: icon('back'), 'aria-label': 'The character before', onclick: function () { turn(-1); } }), Rr = el('button', { type: 'button', class: 'cp-arr r', html: icon('right'), 'aria-label': 'The next character', onclick: function () { turn(1); } });
      var nm = el('b', { class: 'cp-name' }), row = el('div', { class: 'cp-crew' }), cap = el('div', { class: 'cp-cap' }), code = el('div', { class: 'cp-code' });
      n.appendChild(code); n.appendChild(el('div', { class: 'cp-pick' }, [L, ch, Rr])); n.appendChild(nm); n.appendChild(row); n.appendChild(cap);
      function turn(d) { var l = Y.me.look, t = Y.lobby.taken; for (var k = 0; k < D.looks; k++) { l = (l + d + D.looks) % D.looks; if (t.indexOf(l) < 0 || l === Y.me.look) break; } Y.me.look = l; Kit.sfx('pop'); Kit.haptic('light'); paint(Y, d); send({ t: 'look', v: l }); }
      var Y = y, was = -1;
      function paint(q, d) {
        Y = q; if (was !== q.me.look + q.me.color) { was = q.me.look + q.me.color; ch.style.setProperty('--c', q.me.color); ch.innerHTML = D.char(q.me.look, q.me.color, D.rest || 'happy'); if (d && !calm) ch.firstChild.animate([{ transform: 'translateX(' + d * 60 + '%) rotate(' + d * 20 + 'deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.4,1)' }); }
        nm.textContent = q.me.name;
        var lb = q.lobby; row.innerHTML = '';
        lb.players.forEach(function (p) { var s = el('span', { class: p.gone ? 'gone' : '', style: { '--c': p.color }, title: p.name, html: D.char(p.look, p.color, 'idle') }), f = wit(p); if (f) s.appendChild(f); row.appendChild(s); });
        // (rows that come out even: 4 and 4, never 7 and 1)
        row.style.maxWidth = ''; var one = row.firstChild, w = one ? one.offsetWidth + 6 : 0, fit = w ? Math.floor((row.clientWidth + 6) / w) : 0, n2 = lb.players.length; if (fit && n2 > fit) row.style.maxWidth = Math.ceil(n2 / Math.ceil(n2 / fit)) * w + 'px';
        code.innerHTML = q.showCode ? '<small>' + esc(joinHost()) + '</small><b>' + esc(q.code) + '</b>' : '';
        cap.innerHTML = '';
        if (q.cap) {
          var bots = lb.players.filter(function (p) { return p.cpu; }).length, people = lb.players.length - bots, need = Math.max(0, core.MIN - people);
          cap.appendChild(el('div', { class: 'cp-bots', 'aria-label': 'Computer players' }, [el('button', { type: 'button', html: icon('minus'), disabled: bots <= need ? true : null, 'aria-label': 'One fewer computer player', onclick: function () { Kit.sfx('tap'); send({ t: 'bots', v: bots - 1 }); } }), el('span', { html: icon('bot') + '<b>' + bots + '</b>' }), el('button', { type: 'button', html: icon('plus'), disabled: lb.players.length >= core.MAX ? true : null, 'aria-label': 'One more computer player', onclick: function () { Kit.sfx('tap'); send({ t: 'bots', v: bots + 1 }); } })]));
          cap.appendChild(el('button', { type: 'button', class: 'cp-go big', html: icon('play') + '<span>Everybody’s in</span>', onclick: function (e) { e.currentTarget.disabled = true; Kit.haptic('success'); Kit.sfx('good'); send({ t: 'start' }); } }));
        } else cap.appendChild(el('p', { class: 'cp-say', text: (lb.cap || 'The first one in') + ' starts the show.' }));
      }
      paint(y); return { update: paint };
    },
    // The button answers the moment a finger lands on it, not when it lifts: it sinks as it is pressed, and near the bottom of
    // a phone the system may hold back or swallow the rest of the touch. One that got no answer comes back up to be pressed again
    ready: function (n, y) {
      function go() {
        if (b.classList.contains('hit')) return; b.classList.add('hit'); Kit.haptic('success'); Kit.sfx('pop');
        setTimeout(function () { send({ t: 'ready' }); }, 120); setTimeout(function () { if (b.isConnected) b.classList.remove('hit'); }, 1600);
      }
      var b = el('button', { type: 'button', class: 'cp-rdy', style: { '--c': y.me.color }, 'aria-label': 'I’m ready', onclick: go }, [el('span', { class: 'cp-rf', html: D.char(y.me.look, y.me.color, D.rest || 'happy') }), el('b', { text: 'Ready!' })]);
      b.addEventListener('pointerdown', function (e) { if (!e.button) go(); });
      n.appendChild(b); return {};
    },
    // Nothing to do right now: your character, who jumps on the big screen when you tap
    wait: function (n, y) {
      var m = y.me, c = el('button', { type: 'button', class: 'cp-char', style: { '--c': m.color }, 'aria-label': 'Make my character jump', html: D.char(m.look, m.color, 'idle'), onclick: function () { hop(c); send({ t: 'poke' }); } });
      var got = el('div', { class: 'cp-got' }), sc = el('div', { class: 'cp-sc' }, [el('b'), el('span')]);
      n.appendChild(got); n.appendChild(c); n.appendChild(el('b', { class: 'cp-name', text: m.name })); n.appendChild(sc); if (y.sup) n.appendChild(sup(y.sup)); if (D.sent) D.sent(n, y);
      if (y.cap && y.can) n.appendChild(el('div', { class: 'cp-ctl' }, [el('button', { type: 'button', html: icon(y.paused ? 'play' : 'pause'), 'aria-label': y.paused ? 'Carry on' : 'Pause the show', onclick: function () { Kit.sfx('tap'); send({ t: 'pause' }); } }), el('button', { type: 'button', html: icon('right') + icon('right'), 'aria-label': 'Skip ahead', onclick: function () { Kit.sfx('tap'); send({ t: 'skip' }); } })]));
      function paint(q) {
        sc.firstChild.textContent = fmt(q.me.score); sc.lastChild.textContent = q.me.place ? ord(q.me.place) : '';
        sc.hidden = q.phase === 'lobby';
        if (q.pts != null && got.dataset.k !== q.k + '') { got.dataset.k = q.k; setTimeout(function () { if (!got.isConnected) return; got.textContent = (q.pts > 0 ? '+' : '') + fmt(q.pts); got.className = 'cp-got on ' + (q.pts > 0 ? 'up' : 'dn') + (q.tier && q.pts > 0 ? ' t-' + q.tier : ''); c.innerHTML = D.char(m.look, m.color, q.pts > 0 ? 'happy' : 'sad'); if (q.pts > 0) { Kit.haptic('success'); hop(c); } }, q.ptsAt || 3000); }
      }
      paint(y); return { update: paint };
    },
    over: function (n, y) {
      var m = y.me, won = m.place === 1;
      n.appendChild(el('div', { class: 'cp-place' + (won ? ' won' : '') }, [el('b', { text: ord(m.place) }), el('span', { text: fmt(m.score) })]));
      n.appendChild(face(m, won ? 'win' : 'idle', 'big')); n.appendChild(el('b', { class: 'cp-name', text: m.name })); if (y.sup) n.appendChild(sup(y.sup));
      if (y.cap) n.appendChild(el('div', { class: 'cp-cap' }, [el('button', { type: 'button', class: 'cp-go big', html: icon('play') + '<span>Play again</span>', onclick: function () { Kit.haptic('success'); send({ t: 'again' }); } }), el('button', { type: 'button', class: 'cp-soft', html: icon('users') + '<span>Change players</span>', onclick: function () { send({ t: 'lobby' }); } })]));
      if (won && !calm) Kit.confetti({ count: 90 });
      return {};
    }
  };
  function sup(s) { return el('div', { class: 'cp-sup' }, [el('b', { text: s.t }), el('span', { text: s.w })]); }   // (what this player goes home with)
  function hop(e) { Kit.haptic('light'); Kit.sfx('pop', .6); if (!calm && e.firstChild) e.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(6%) scale(1.12,.86)', offset: .2 }, { transform: 'translateY(-26%) scale(.92,1.1) rotate(' + (Math.random() * 24 - 12) + 'deg)', offset: .55 }, { transform: 'translateY(3%) scale(1.1,.9)', offset: .85 }, { transform: 'none' }], { duration: 520 }); }
  function ord(n) { return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  function joinHost() { var h = location.host.replace(/^www\./, ''); return h.length > 30 ? '' : h + '/join'; }   // (a preview build's address is too long to read or type: scan it)
  // The address to type, on the show: always one line, as large as the room it is in allows (S.fit), and if it ever had to part it
  // could only do so before the slash
  function addr(cls) { var h = joinHost(), i = h.lastIndexOf('/'); return h ? el('small', { class: 'cz-addr ' + (cls || '') }, [el('span', { text: h.slice(0, i) }), el('span', { text: h.slice(i) })]) : null; }
  function joinUrl(code) { return location.origin + location.pathname.replace(/[^/]*$/, '') + D.page + '.html?join=' + code; }

  // ═══ The host: the game and its clock ════════════════════════════════════
  var clock = 0, botT = 0, sendQ = 0, goneT = 0, lazyQ = 0;
  function people() { return G.players.filter(function (p) { return !p.cpu && !p.left; }); }
  function capIdx() { for (var i = 0; i < G.players.length; i++) { var p = G.players[i]; if (!p.cpu && !p.left && !p.gone) return i; } return -1; }
  function changed(fresh) {
    if (!G) return;
    if (fresh) { clearTimeout(botT); botT = 0; G.botAt = null; G.hold = G.ms && G.mode !== 'one' && D.waits[G.phase] && G.phase !== 'ready' ? { until: Date.now() + HOLD, ok: {} } : null; if (!awaited()) G.hold = null; }
    save(); paint(); if (!sendQ) sendQ = setTimeout(function () { sendQ = 0; cast(); }, 0); plan();
  }
  // The clock waits for the phones (Tim, 2026-12-31: "sometimes the voting players don't get the option to respond … as soon as the
  // timer starts to count down"). A scene with something to answer is stood still at its full time until every phone that has to
  // answer has said that its buttons are up ({t: 'up'}, guestMsg), or HOLD ms at most, for one that is asleep or on a bad line.
  // An answer that comes in meanwhile counts.
  var HOLD = 4000;
  function awaited() { return !!G.hold && Date.now() < G.hold.until && G.players.some(function (p, i) { return !p.cpu && !p.left && !p.gone && !G.hold.ok[p.pid] && peerOf(p) && core.need(G, i); }); }
  function left() { return G.paused ? G.paused.left : G.hold ? G.ms : G.ms ? Math.max(0, G.t0 + G.ms - Date.now()) : null; }
  function advance() {
    if (!G || G.paused) return; var was = G.phase;
    core.next(G); if (D.seen) D.seen(G, was);
    changed(true); if (G.phase === 'over') ended();
  }
  var held = false;   // (a demo moves the show on itself)
  function plan() {
    clearTimeout(clock); clearTimeout(goneT); if (held || !G || G.paused || G.phase === 'lobby' || G.phase === 'over') return;
    if (G.hold) {
      if (awaited()) { clock = setTimeout(plan, G.hold.until - Date.now() + 20); return; }
      G.hold = null; G.t0 = Date.now(); G.botAt = null; setTimeout(function () { if (G) { save(); paint(); cast(); } }, 0);
    }
    var now = Date.now(), waits = D.waits[G.phase], on = people(), out = [], bots = [];
    if (waits) G.players.forEach(function (p, i) {
      if (!core.need(G, i)) return;
      if (p.cpu) bots.push(i); else if (!p.gone || now - (p.goneAt || 0) < AWAY) out.push(i);
    });
    // nobody is left watching: the show holds still until someone is back
    if (waits && on.length && on.every(function (p) { return p.gone; })) { if (on.some(function (p) { return now - (p.goneAt || 0) < AWAY; })) goneT = setTimeout(plan, 2000); return; }
    if (on.some(function (p) { return p.gone && now - (p.goneAt || 0) < AWAY; })) goneT = setTimeout(function () { plan(); }, 2500);
    if (bots.length) {
      if (!G.botAt) { G.botAt = {}; }
      var w = core.botWait(G), next = Infinity, who = -1;
      bots.forEach(function (i) { if (!G.botAt[i]) G.botAt[i] = G.t0 + (G.phase === 'ready' ? 1500 + Math.random() * 2500 : w[0] + Math.random() * (w[1] - w[0])) * (G.players[i].quick || 1); var t = out.length ? G.botAt[i] : Math.min(G.botAt[i], now + 500 + Math.random() * 500); if (t < next) { next = t; who = i; } });
      clearTimeout(botT);
      botT = setTimeout(function () { botT = 0; if (!G || G.paused) return; var a = core.need(G, who) === 'ready' ? { t: 'ready' } : core.bot(G, who); if (G.botAt) G.botAt[who] = 0; if (a && core.act(G, who, a)) { if (G.botAt) G.botAt[who] = Date.now() + 1200 + Math.random() * 5000; changed(); } else plan(); }, Math.max(60, next - now));
    }
    // a big table (nine or more) doesn't sit through the whole clock for the last one or two: they get seven seconds more
    if (G.ms && D.hurry && D.hurry[G.phase] && out.length && out.length <= 2 && !bots.length && G.players.filter(function (p) { return !p.left; }).length > 8 && G.t0 + G.ms - now > 7200) { G.t0 = now + 7000 - G.ms; setTimeout(function () { if (G) { paint(); cast(); } }, 0); }
    if (waits && !out.length && !bots.length) { clock = setTimeout(advance, G.phase === 'ready' ? 1700 : 900); return; }
    if (G.ms) clock = setTimeout(advance, Math.max(0, G.t0 + G.ms - now) + (waits && G.phase !== 'ready' ? 1100 : 0));   // (a second more for what a phone sends as its time runs out)
  }
  function act(i, a) {
    if (!G || !a || i < 0) return; var p = G.players[i], cap = i === capIdx() || (role !== 'tv' && i === 0);
    if (a.t === 'poke') { var n = Date.now(); if (n - (p._pk || 0) < 260) return; p._pk = n; if (stage) stage.poke(i); if (G.mode === 'each') castRaw({ t: 'poke', i: i }); return; }
    if (a.t === 'look' && G.phase === 'lobby') { a.v = Math.round(+a.v) || 0; if (a.v < 0 || a.v >= D.looks || G.players.some(function (q, k) { return k !== i && !q.left && q.look === a.v && !q.cpu; })) return changed(); var r = G.players.filter(function (q) { return q.cpu && q.look === a.v; })[0]; if (r) r.look = p.look; p.look = a.v; return changed(); }
    if (a.t === 'up') { if (G.hold && a.k === G.k) { G.hold.ok[p.pid] = 1; if (!awaited() && !G.paused) plan(); } return; }
    if (cap) {
      if (a.t === 'bots' && G.phase === 'lobby') { setBots(+a.v || 0); return changed(); }
      if (a.t === 'start' && G.phase === 'lobby') return begin();
      if (a.t === 'pause') return pause();
      if (a.t === 'skip') { if (!G.paused && G.phase !== 'lobby' && G.phase !== 'over') advance(); return; }
      if (a.t === 'again' && G.phase === 'over') return again();
      if (a.t === 'lobby' && G.phase === 'over') return toLobby();
    }
    if (G.paused || G.phase === 'lobby' || G.phase === 'over') return;
    // (one device: one press is ready for everybody around it. It counts as a change by itself, since by then player i is ready too)
    var all = false; if (role === 'one' && a.t === 'ready') G.players.forEach(function (q, k) { if (!q.cpu && core.act(G, k, a)) all = true; });
    var r2 = core.act(G, i, a); if (r2 === 'quiet') { save(); return; }
    if (r2 === 'show') { save(); if (stage) stage.show(pubOf()); if (G.mode === 'each' && !lazyQ) lazyQ = setTimeout(function () { lazyQ = 0; if (G) cast(); }, 500); return; }   // (only the show has something new to draw)
    if (r2 || all) changed();
  }
  function pause() {
    if (!G || G.phase === 'lobby' || G.phase === 'over') return;
    if (G.paused) { G.t0 = Date.now() - (G.ms - (G.paused.left || 0)); if (G.botAt) G.botAt = null; G.paused = null; } else { G.paused = { left: left() }; G.hold = null; }
    Snd.sfx(G.paused ? 'down' : 'up'); changed();
  }
  function pubOf() { var P = G.phase === 'lobby' ? { phase: 'lobby', k: G.k, sk: 'lobby', players: G.players.map(function (p, i) { return Object.assign(C.face(G, i), { left: !!p.left }); }).filter(function (p) { return !p.left; }), code: net.code, min: core.MIN, max: core.MAX } : core.pub(G); P.ms = G.ms; P.left = left(); P.hold = !!G.hold; P.paused = !!G.paused; P.mode = G.mode; return P; }
  function yOf(i) {
    var p = G.players[i], r = C.ranks(G), y = G.phase === 'lobby' || G.phase === 'over' ? { need: null } : core.you(G, i);
    y.k = G.k; y.phase = G.phase; y.ms = G.ms; y.left = left(); y.hold = !!G.hold; y.clk = !!(G.ms && D.waits[G.phase] && G.phase !== 'ready'); y.paused = !!G.paused; y.mode = G.mode; y.code = net.code; y.cap = i === capIdx(); y.can = (D.waits[G.phase] && G.phase !== 'ready') || (D.skip && D.skip[G.phase]);
    if (G.phase === 'over' && core.yours) y.sup = core.yours(G, i);
    y.me = { i: i, name: p.name, color: p.color, look: p.look, score: p.score, place: r.place[i] };
    y.kind = G.phase === 'lobby' ? 'lobby' : G.phase === 'over' ? 'over' : y.need || 'wait';
    if (y.kind === 'wait' && y.pts == null) y.pts = null;
    if (G.phase === 'lobby') { var c = capIdx(); y.showCode = G.mode === 'each'; y.lobby = { players: G.players.filter(function (q) { return !q.left; }).map(function (q) { return { name: q.name, color: q.color, look: q.look, cpu: !!q.cpu, lv: q.cpu ? q.lv : undefined, gone: !!q.gone }; }), taken: G.players.filter(function (q) { return !q.left && !q.cpu; }).map(function (q) { return q.look; }), cap: c >= 0 ? G.players[c].name : '' }; }
    return y;
  }
  function paint() {
    if (!zone) return;
    if (stage && !(G.phase === 'lobby' && G.mode === 'each')) stage.show(pubOf());
    if (pad && G.mode === 'each') pad.show(yOf(0));
    if (pad && G.mode === 'one') localPad();
  }
  // One device: whoever still has something to do, one after another; what they write or draw is behind the kit's cover
  var turn = { i: -1, k: -1, busy: false };
  function localPad() {
    var hum = [], P = G.phase; if (G.phase === 'over' || G.paused) { pad.show({ kind: 'none', need: null }); return; }
    G.players.forEach(function (p, i) { if (!p.cpu && !p.left && core.need(G, i)) hum.push(i); });
    if (!hum.length) { turn.i = -1; pad.show({ kind: 'none', need: null }); return; }
    var i = hum.indexOf(turn.i) >= 0 && turn.k === G.k ? turn.i : hum[0], y = yOf(i), many = people().length > 1, secret = many && D.secret[y.need];
    if (secret && (turn.i !== i || turn.k !== G.k)) {
      if (turn.busy) return; turn.busy = true; pad.show({ kind: 'none', need: null });
      var g = gen, k = G.k, p = G.players[i];
      Kit.handoff({ name: p.name, color: p.color, what: y.need === 'write' ? 'paper' : 'drawing' }).then(function () { turn.busy = false; if (g !== gen || !G || G.k !== k) return; turn.i = i; turn.k = k; localPad(); });
      return;
    }
    turn.i = i; turn.k = G.k; y.many = many; y.padKey = 'p' + i; pad.show(y);
  }
  function send(a) {   // from this device's own controller
    if (net.mode === 'guest') { if (net.peer) net.peer.send({ t: 'a', a: a }, true); return; }
    if (!G) return; act(G.mode === 'one' ? turn.i : 0, a);
  }
  function save() {
    if (!G || window.__KIT_DEMO) return;
    if (G.mode === 'one') { if (G.phase === 'over') { lsSet(SAVE, null); Kit.resume.clear(); } else { lsSet(SAVE, G); Kit.resume.set((G.round ? 'Round ' + G.round : 'Getting ready'), { keys: [SAVE] }); } }
    else { try { sessionStorage.setItem('couch_tab', G.code || ''); } catch (e) {} lsSet(LIVE, { G: G, t: Date.now(), code: net.code }); }
  }

  // ═══ Seats ═══════════════════════════════════════════════════════════════
  function freeLook() { var t = G.players.filter(function (p) { return !p.left; }).map(function (p) { return p.look; }), f = C.range(D.looks).filter(function (l) { return t.indexOf(l) < 0; }); return f.length ? C.pick(f) : C.rnd(D.looks); }
  function freeColor() { var t = G.players.filter(function (p) { return !p.left; }).map(function (p) { return p.ci; }); for (var i = 0; i < 24; i++) if (t.indexOf(i) < 0) return i; return 0; }
  function seat(o) { var ci = freeColor(), p = { pid: G.pid = (G.pid || 0) + 1, name: o.name, lv: o.lv, dev: o.dev || null, cpu: !!o.cpu, ci: ci, color: D.colors ? D.colors[ci % D.colors.length] : Kit.color(ci), look: o.look != null && !G.players.some(function (q) { return !q.left && q.look === o.look && !q.cpu; }) ? o.look : freeLook(), score: 0, was: 0, from: G.phase === 'lobby' ? 0 : (G.round || 0) + 1 }; G.players.push(p); return p; }
  function uniq(n) { var b = C.clean(n, 14) || 'Player', o = b, k = 2; while (G.players.some(function (p) { return !p.left && p.name.toLowerCase() === o.toLowerCase(); })) o = b + ' ' + k++; return o; }
  // How the k-th computer player plays (its level, or its sense of humor): what the setup gave its seat, and what it gave all of
  // them for one more, where 'mix' deals them out one kind after another
  function robotOp() { return (D.options || []).filter(function (o) { return o.robot; })[0]; }
  function lvAt(k) { var o = robotOp(), v = G.lvs && G.lvs[k] != null ? G.lvs[k] : G.lv != null ? G.lv : o && o.value; if (!o) return; var cs = o.choices.map(function (c) { return c[0]; }), some = cs.filter(function (c) { return c !== o.deal; }); return v === o.deal || cs.indexOf(v) < 0 ? (o.deal ? some[k % some.length] : o.value) : v; }
  // its face for the lobby, as the setup draws it
  function wit(p) { var o = robotOp(), c = o && p.cpu && o.choices.filter(function (c) { return c[0] === p.lv; })[0]; if (!c) return null; var f = Kit.botFace(c[1], p.color); f.classList.add('cz-wit'); f.setAttribute('aria-label', c[1]); return f; }
  function setBots(n) {
    var hum = G.players.filter(function (p) { return !p.cpu && !p.left; }), b = G.players.filter(function (p) { return p.cpu; });
    n = Math.max(0, core.MIN - Math.max(1, hum.length), Math.min(core.MAX - hum.length, n)); if (!hum.length) n = Math.max(n, core.MIN - 1);
    while (b.length > n) { var x = b.pop(); G.players.splice(G.players.indexOf(x), 1); }
    if (b.length < n) Kit.cpuNames(n - b.length, G.players.map(function (p) { return p.name; }), 8).forEach(function (nm, k) { seat({ name: nm, cpu: true, lv: lvAt(b.length + k) }); });
    G.bots = n;
  }
  function tidyLobby() { G.players = G.players.filter(function (p) { return !p.left; }); setBots(G.players.filter(function (p) { return p.cpu; }).length > (G.want || 0) ? Math.max(G.want || 0, core.MIN - people().length) : G.players.filter(function (p) { return p.cpu; }).length); }
  function begin() {
    if (G.phase !== 'lobby') return; tidyLobby(); if (G.players.length < core.MIN) return;
    G.pg = (G.pg || 0) + 1; seenIn(); Vox.fresh(); core.begin(G); Kit.gameStart(); Snd.sfx('tada'); changed(true);
  }
  // Which prompts this account has had, and on what day: couch_seen_<game> {day: 'id id …'}, an id being a short hash of the
  // prompt's own words, so prompts can be added or fixed without mixing anything up. It follows the account to its other
  // devices, where the days from both are put together (sync.js mergeSeen).
  function sid(t) { var h = 0x811c9dc5, i; t = String(t); for (i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return ((h >>> 0) % 60466176).toString(36); }
  function seenKey() { return 'couch_seen_' + D.id; }
  function seenDays() { try { return JSON.parse(localStorage.getItem(seenKey()) || '{}') || {}; } catch (e) { return {}; } }
  function seenList(texts) { var o = seenDays(), day = {}, at = {}; Object.keys(o).sort(function (a, b) { return a - b; }).forEach(function (d) { String(o[d]).split(' ').forEach(function (x) { day[x] = +d; }); }); texts.forEach(function (t, i) { var d = day[sid(t)]; if (d) at[i] = d; }); return Object.keys(at).map(Number).sort(function (a, b) { return at[a] - at[b]; }); };
  function sawThese(texts) { if (window.__KIT_DEMO || !texts.length) return; var o = seenDays(), d = String(Math.floor(Date.now() / 864e5)), l = String(o[d] || '').split(' ').filter(Boolean); texts.forEach(function (t) { var x = sid(t); if (l.indexOf(x) < 0) l.push(x); }); o[d] = l.join(' '); try { localStorage.setItem(seenKey(), JSON.stringify(o)); } catch (e) {} };
  function seenIn() { if (D.seenIn) D.seenIn(G); }
  function again() { Kit.winClear && Kit.winClear(); dropWin(); G.players = G.players.filter(function (p) { return !p.left; }); G.recd = 0; seenIn(); Vox.fresh(); core.begin(G); Kit.gameStart(); changed(true); }
  function toLobby() {
    dropWin(); if (G.mode === 'one') { showSetup(); return; }
    G.players = G.players.filter(function (p) { return !p.left && !(p.gone && !p.cpu); }); G.players.forEach(function (p) { p.score = 0; }); G.recd = 0;
    C.go(G, 'lobby', 0); net.table && net.table.setStatus('open', ''); changed(true);
  }
  function dropWin() { [].forEach.call(doc.querySelectorAll('.k-win'), function (x) { x.remove(); }); }

  // ═══ The end: the app's results card, and the game kept in everyone's history ═══
  function ended() {
    var r = D.record(G); if (!G.recd) { G.recd = 1; save(); recordIt(r); castRaw({ t: 'rec', r: r, ak: net.ak || '' }); }
    showWin(r);
  }
  function recordIt(r) { if (!window.__KIT_DEMO) Kit.record(KEY, Object.assign({}, r, { mode: G ? { tv: 'TV', each: 'Online', one: people().length > 1 ? 'Pass and play' : 'vs Computer' }[G.mode] : r.mode })); }
  function showWin(r, guest) {
    if (window.__KIT_DEMO) return;
    var rk = r.rank, top = rk.filter(function (p) { return p.place === 1; }), me = guest ? r.rank.filter(function (p) { return net.y && p.name === net.y.me.name; })[0] : null;
    Kit.win({ title: top.length > 1 ? top.map(function (p) { return p.name; }).join(' and ') + ' tie!' : top[0].name + ' wins!', sub: r.sub, icon: 'trophy', quiet: true,
      rank: rk.map(function (p) { return { name: p.name, score: fmt(p.score), color: p.color, cpu: p.cpu, me: me && me.name === p.name }; }), pic: r.pic ? r.pic() : null,
      again: guest ? false : again, setup: guest ? null : toLobby, setupLabel: 'Change players', closeLabel: guest ? 'Leave the table' : 'Back to games', onClose: function () { leave(true); Kit.home(); } });
    if (role === 'tv') [].forEach.call(doc.querySelectorAll('.k-win'), function (w) { var z = Math.max(1, Math.min(3, innerHeight / 700)), c = w.querySelector('.card'); w.style.zoom = z; if (c) { c.style.maxHeight = 'calc((100dvh - 40px) / ' + z + ')'; c.style.overflowY = 'auto'; } });   // (read from the couch)
  }

  // ═══ The table: online.js, with this device as the show or as one of the players ═══
  var net = { mode: null, table: null, peer: null, code: null, y: null, P: null, arts: {} };
  function peerOf(p) { return net.table && p.dev && net.table.peers[p.dev]; }
  function castRaw(m) { if (net.table && !net.table.closed) net.table.broadcast(m, true); }
  function cast() {
    if (!G || !net.table || net.table.closed) return;
    var P = G.mode === 'each' ? pubOf() : null;
    G.players.forEach(function (p, i) {
      var pe = peerOf(p); if (!pe || p.left) return;
      var y = yOf(i); if (y.had) { if (pe._had === G.k) delete y.had; else pe._had = G.k; }   // (a drawing can be large: once is enough)
      if (P && P.art && G.art && G.art[P.art] && !(pe._arts || (pe._arts = {}))[P.art + G.pg + '.' + G.round]) { pe._arts[P.art + G.pg + '.' + G.round] = 1; pe.send({ t: 'art', id: P.art, s: G.art[P.art] }, true); }
      pe.send({ t: 's', y: y, P: P }, true);
    });
    net.table.setStatus(G.phase === 'lobby' || G.phase === 'over' ? 'open' : 'playing', G.phase === 'lobby' ? '' : G.round ? 'Round ' + G.round : '');
  }
  function openTable(mode, o) {
    Snd.wake();
    return Online.host({ game: KEY, name: mode === 'tv' ? (myName() ? myName() + '’s TV' : 'The TV') : o.name, max: MAXT + 1, code: o.code, screen: o.screen }).then(function (t) {
      net.mode = 'host'; net.table = t; net.code = t.code;
      try { if (window.FGHSync && FGHSync.acctKey && FGHSync.acctKey()) Online.linkTag('acct:' + FGHSync.acctKey()).then(function (x) { net.ak = x; }); } catch (e) {}
      t.on('fail', function (e) { Kit.toast('Couldn’t open a table. ' + Online.errText(e)); leave(false); showSetup(); });
      t.on('peer', function (pe) {
        if (!G) return; var x = pe.info && pe.info.x || {}, p = G.players.filter(function (q) { return q.dev === pe.id; })[0];
        if (p) { p.left = false; p.gone = false; p.goneAt = 0; if (stage) stage.poke(G.players.indexOf(p)); }
        else {
          var live = G.players.filter(function (q) { return !q.left; });
          // (a table that is full: a computer player gives up its seat before the show has started)
          if (live.length >= core.MAX) { var b = G.phase === 'lobby' && live.filter(function (q) { return q.cpu; }).pop(); if (b) G.players.splice(G.players.indexOf(b), 1); else { pe.send({ t: 'full' }, true); setTimeout(function () { pe.close('full'); }, 400); return; } }
          p = seat({ name: uniq(pe.name), dev: pe.id, look: typeof x.look === 'number' && x.look >= 0 && x.look < D.looks ? Math.floor(x.look) : null });
          if (G.phase === 'lobby') setBots(Math.max(G.want || 0, core.MIN - people().length));
          else Kit.toast(p.name + ' joined');
          Snd.sfx('boing', { vol: .7 });
        }
        changed();
      });
      t.on('leave', function (pe) {
        if (!G) return; var p = G.players.filter(function (q) { return q.dev === pe.id; })[0]; if (!p || peerOf(p)) return;
        p.gone = true; p.goneAt = Date.now(); changed();
        if (G.phase === 'lobby') later(function () { if (G && G.phase === 'lobby' && p.gone) { G.players = G.players.filter(function (q) { return q !== p; }); setBots(Math.max(G.want || 0, core.MIN - people().length)); changed(); } }, 25000);
      });
      t.on('msg', function (pe, m) {
        if (!G || !m) return; var i = -1; G.players.forEach(function (q, k) { if (q.dev === pe.id) i = k; }); if (i < 0) return;
        if (m.t === 'bye') { var p = G.players[i]; p.left = true; p.gone = true; if (G.phase === 'lobby') { G.players.splice(i, 1); setBots(Math.max(G.want || 0, core.MIN - people().length)); } changed(); return; }
        if (m.t === 'a') act(i, m.a);
      });
      return t;
    });
  }
  function fullscreen() { try { if (!doc.fullscreenElement && root.requestFullscreen && !/iPhone/.test(navigator.userAgent)) root.requestFullscreen({ navigationUI: 'hide' }).catch(function () {}); } catch (e) {} }
  function newG(mode, cfg) { var b = cfg.bots || {}; return { v: 1, id: KEY, mode: mode, opts: cfg.options || {}, phase: 'lobby', k: 1, ms: 0, t0: Date.now(), players: [], want: (b.seats || []).length, lvs: b.seats || [], lv: b.rest }; }
  // The show on this screen
  function hostTV(cfg) {
    fullscreen(); Snd.wake(); openZone('tv'); busy('Setting the stage…');
    G = newG('tv', cfg); setBots(Math.max(G.want, core.MIN - 1));
    openTable('tv', {}).then(function () { if (!zone || !G) return; unbusy(); changed(true); }).catch(function (e) { Kit.toast('Couldn’t open a table. ' + Online.errText(e)); leave(false); showSetup(); });
  }
  function hostEach(cfg) {
    Snd.wake(); openZone('both'); busy('Opening your table…');
    G = newG('each', cfg); seat({ name: uniq(cfg.name || myName() || 'Player'), dev: Online.dev() }); setBots(Math.max(G.want, core.MIN - 1));
    return openTable('each', { name: G.players[0].name }).then(function () { if (!zone || !G) return; unbusy(); changed(true); }).catch(function (e) { Kit.toast('Couldn’t open a table. ' + Online.errText(e)); leave(false); showSetup(); });
  }
  function busy(t) { unbusy(); if (zone) zone.appendChild(el('div', { class: 'cz-busy' }, [el('i'), el('b', { text: t })])); }
  function unbusy() { var b = zone && zone.querySelector('.cz-busy'); if (b) b.remove(); }

  // ── A phone joins ──
  function joinPage(code) {
    openZone('pad'); var s = lsGet(SEAT, null), auto = s && s.code === code && Date.now() - s.t < 6 * 3600e3;
    if (auto) { connect(code, s.name, s.look); return; }
    var look = s && s.look != null ? s.look : C.rnd(D.looks), col = '#ffffff', box = zone.querySelector('.cz-pad'); box.classList.add('up');
    var ch = el('button', { type: 'button', class: 'cp-char', 'aria-label': 'Make my character jump', onclick: function () { hop(ch); } });
    function paint(d) { ch.innerHTML = D.char(look, D.colors ? D.colors[look % D.colors.length] : Kit.color(look), D.rest || 'happy'); ch.style.setProperty('--c', D.colors ? D.colors[look % D.colors.length] : Kit.color(look)); if (d && !calm) ch.firstChild.animate([{ transform: 'translateX(' + d * 60 + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 240); }
    function turnL(d) { look = (look + d + D.looks) % D.looks; Kit.sfx('pop'); Kit.haptic('light'); paint(d); }
    var inp = el('input', { class: 'cp-in name', type: 'text', maxlength: 14, placeholder: 'Your name', autocapitalize: 'words', autocomplete: 'off', enterkeyhint: 'go', 'data-osk': 'name', 'aria-label': 'Your name' }); inp.value = myName().slice(0, 14);
    var go = el('button', { type: 'button', class: 'cp-go big', html: icon('play') + '<span>Jump in</span>', onclick: function () { var n = C.clean(inp.value, 14); if (!n) { inp.focus(); inp.classList.add('nudge'); setTimeout(function () { inp.classList.remove('nudge'); }, 500); return; } Kit.haptic('success'); Kit.sfx('good'); inp.blur(); if (!myName()) try { localStorage.setItem('my_name', n); } catch (e) {} form.remove(); connect(code, n, look); } });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
    var form = el('div', { class: 'cp cp-join' }, [el('div', { class: 'cp-logo', html: D.logo() }), el('div', { class: 'cp-pick' }, [el('button', { type: 'button', class: 'cp-arr l', html: icon('back'), 'aria-label': 'The character before', onclick: function () { turnL(-1); } }), ch, el('button', { type: 'button', class: 'cp-arr r', html: icon('right'), 'aria-label': 'The next character', onclick: function () { turnL(1); } })]), el('div', { class: 'cp-write', 'data-osk-view': '' }, [inp]), go]);
    box.appendChild(form); paint();
  }
  var tries = 0, joinT = 0;
  function connect(code, name, look, back) {
    code = String(code).toUpperCase(); net.mode = 'guest'; net.want = { code: code, name: name, look: look };
    lsSet(SEAT, { code: code, name: name, look: look, t: Date.now() });
    busy(back ? 'Finding the show again…' : 'Finding your seat…');
    return Online.join(code, { game: KEY, name: name, extra: { look: look } }).then(function (pe) {
      if (!zone || !net.want || net.want.code !== code) { pe.close('left'); return; }
      net.peer = pe; net.code = code; net.up = null; tries = 0; unbusy();
      pe.on('msg', guestMsg);
      pe.on('close', function (why) { if (net.peer !== pe) return; net.peer = null; if (net.full) return; if (why === 'host' && net.ended) return out('The show is over.'); lost(); });
    }).catch(function (e) {
      if (!zone || !net.want) return; var m = String(e && e.message || '');
      if (!back && tries < 1 && !/full|No open table|closed|own table|4 letters/.test(m)) { tries++; return connect(code, name, look); }
      if (back && Date.now() - net.lostAt < 180000) { clearTimeout(joinT); joinT = later(lostTry, 1800); return; }
      out(/No open table|closed/.test(m) ? 'That show isn’t on any more.' : Online.errText(e));
    });
  }
  function lost() { net.lostAt = Date.now(); busy('Finding the show again…'); lostTry(); }
  function lostTry() { if (!net.want || net.peer) return; if (doc.hidden) return; connect(net.want.code, net.want.name, net.want.look, true); }
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden && net.mode === 'guest' && net.want && !net.peer && zone) { net.lostAt = Date.now(); clearTimeout(joinT); lostTry(); } });
  function out(msg) { net.want = null; lsSet(SEAT, null); leave(false); Kit.toast(msg); showSetup(); }
  function guestMsg(m) {
    if (!zone) return;
    if (m.t === 'full') { net.full = true; out('That show is full.'); net.full = false; return; }
    if (m.t === 'end') { net.ended = true; return; }
    if (m.t === 'art') { net.arts[m.id] = m.s; return; }
    if (m.t === 'poke') { if (stage) stage.poke(m.i); return; }
    if (m.t === 'rec') {
      var k = null; try { k = window.FGHSync && FGHSync.acctKey && FGHSync.acctKey(); } catch (e) {}
      var fin = function (same) { if (!same) { var e = Object.assign({}, m.r); e.mode = net.y && net.y.mode === 'tv' ? 'TV' : 'Online'; if (!window.__KIT_DEMO) Kit.record(KEY, e); } };
      if (k && m.ak) Online.linkTag('acct:' + k).then(function (t) { fin(t && t === m.ak); }); else fin(false);   // (the show's own device keeps it for this account already)
      if (role === 'both') { m.r.rank = m.r.rank || []; showWin(m.r, true); } return;
    }
    if (m.t !== 's') return;
    var y = net.y = m.y, want = y.mode === 'each' ? 'both' : 'pad'; net.P = m.P;
    if (role !== want) openZone(want);
    unbusy(); if (y.phase !== 'over') dropWin();
    if (net.last !== y.phase) { if (y.phase === 'ready' && y.round === 1) Kit.gameStart(); net.last = y.phase; }
    if (net.want) { net.want.look = y.me.look; net.want.name = y.me.name; lsSet(SEAT, { code: net.want.code, name: y.me.name, look: y.me.look, t: Date.now() }); }
    if (stage && m.P && m.P.phase !== 'lobby') stage.show(m.P);
    pad.show(y);
    // (once it is really on the screen: two frames, or a moment where nothing is being drawn)
    if (y.hold && y.need && net.up !== y.k) { net.up = y.k; var told = false, tell = function () { if (told || !net.peer) return; told = true; send({ t: 'up', k: y.k }); }; requestAnimationFrame(function () { requestAnimationFrame(tell); }); setTimeout(tell, 400); }
  }
  function artOf(id) { return net.mode === 'guest' ? net.arts[id] : G && G.art && G.art[id]; }

  // ── One device ──
  function startOne(cfg) {
    Snd.wake(); openZone('one'); net.mode = null; G = newG('one', cfg); turn = { i: -1, k: -1, busy: false };
    var kb = 0; G.lv = cfg.lv; cfg.players.forEach(function (p) { seat({ name: p.name, cpu: p.cpu, lv: p.cpu ? p.level || lvAt(kb) : undefined }); if (p.cpu) kb++; });
    setBots(Math.max(G.players.filter(function (p) { return p.cpu; }).length, cfg.players.length === 1 ? core.MIN + 1 - 1 : 0));
    if (cfg.timer !== true) G.opts = Object.assign({}, G.opts, { timer: '0' });   // (one device: nobody writes against the clock while it goes round)
    seenIn(); Vox.fresh(); core.begin(G); Kit.gameStart(); changed(true);
  }

  // ═══ Leaving ═════════════════════════════════════════════════════════════
  function leave(sayBye) {
    clearTimeout(clock); clearTimeout(botT); clearTimeout(goneT); clearTimeout(joinT); botT = 0;
    if (net.peer) { var p = net.peer; net.peer = null; if (sayBye) p.send({ t: 'bye' }, true); setTimeout(function () { p.close('left'); }, 80); }
    if (net.table) { castRaw({ t: 'end' }); var t = net.table; net.table = null; setTimeout(function () { t.close(); }, 60); lsSet(LIVE, null); }
    net.mode = null; net.code = null; net.want = null; net.y = null; net.arts = {}; net.last = null; net.ended = false; G = null;
    Kit.handoff.close(); dropWin(); closeZone();
    try { sessionStorage.removeItem('couch_tab'); if (doc.fullscreenElement) doc.exitFullscreen().catch(function () {}); } catch (e) {}
  }
  function askLeave() { Kit.confirm(net.mode === 'host' ? 'End the show?' : 'Leave the show?', { ok: net.mode === 'host' ? 'End it' : 'Leave', body: net.mode === 'host' ? 'The game ends for everyone who has joined.' : 'You can join again with the same code.' }).then(function (ok) { if (ok) { leave(true); showSetup(); } }); }

  // The TV's own few buttons, in the corner: they show when a mouse or a remote moves
  function tray() {
    var t = el('div', { class: 'cz-tray' }), hide = 0;
    function b(ic, lb, fn) { var x = el('button', { type: 'button', html: icon(ic), 'aria-label': lb, title: lb, onclick: function (e) { fn(x); e.currentTarget.blur(); } }); t.appendChild(x); return x; }
    var pz = b('pause', 'Pause the show', function () { pause(); pz.innerHTML = icon(G && G.paused ? 'play' : 'pause'); });
    var mu = b(Snd.muted() ? 'mute' : 'sound', 'Sound', function () { muteT(); });
    function muteT() { Snd.mute(!Snd.muted()); mu.innerHTML = icon(Snd.muted() ? 'mute' : 'sound'); zone.classList.toggle('muted', Snd.muted()); }
    var vo = b('sound', 'Announcer', function () { voxT(); }); vo.classList.add('vo'); vo.innerHTML = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11.500" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500M8.500 21.500h7"/><path class="sl" d="M4 4l16 16"/></svg>'.replace(/\.500/g, '.5');
    function voxT() { Vox.set(Vox.off()); vo.classList.toggle('no', Vox.off()); vo.setAttribute('aria-pressed', !Vox.off()); } vo.classList.toggle('no', Vox.off()); vo.setAttribute('aria-pressed', !Vox.off());
    b('expand', 'Fill the screen', function () { if (doc.fullscreenElement) doc.exitFullscreen(); else fullscreen(); }).innerHTML = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>';
    b('logout', 'End the show', askLeave);
    zone.appendChild(t); zone.classList.toggle('muted', Snd.muted());
    var wakeB = el('button', { type: 'button', class: 'cz-wake', html: icon('mute') + '<span>Turn on the sound</span>', onclick: function () { Snd.wake(); } }); zone.appendChild(wakeB);
    var wt = setInterval(function () { if (!wakeB.isConnected) { clearInterval(wt); return; } wakeB.classList.toggle('on', !Snd.muted() && !Snd.ok() && !Snd.wake()); }, 900);
    function stir() { if (!zone) return; zone.classList.add('stir'); clearTimeout(hide); hide = setTimeout(function () { if (zone) zone.classList.remove('stir'); }, 2600); }
    zone.addEventListener('pointermove', stir); zone.addEventListener('pointerdown', stir); stir();
    tray.key = function (e) {
      if (!zone || role !== 'tv' || doc.querySelector('.k-scrim, .k-win') || /INPUT|TEXTAREA/.test(e.target.tagName)) return; var k = e.key.toLowerCase();
      if (k === 'm') muteT(); else if (k === 'v') voxT(); else if (k === 'p') { pause(); pz.innerHTML = icon(G && G.paused ? 'play' : 'pause'); } else if (k === 'f') fullscreen(); else if (k === 'n' || k === 'arrowright') { if (G && G.phase === 'lobby') return; if (G && !G.paused && G.phase !== 'over') advance(); }
      else if ((k === 'enter' || k === ' ') && G && G.phase === 'lobby' && people().length && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); begin(); } else return;
      stir();
    };
  }
  window.addEventListener('keydown', function (e) { if (tray.key) tray.key(e); });

  // ═══ Setup ═══════════════════════════════════════════════════════════════
  function setupBots() {   // the computer players seated in the setup come along to the TV or the table
    var s = lsGet('gn_setup_' + KEY, null) || {}, o = robotOp() || {}, L = s.levels || {}, r = (s.options || {})[o.id]; if (r == null) r = o.value;
    return { seats: (s.robots || []).filter(function (i) { return i > 0 && i < (s.count || 0); }).sort(function (a, b) { return a - b; }).map(function (i) { return L[i] != null ? L[i] : r; }), rest: r };
  }
  function showSetup() {
    if (zone) leave(false); app.classList.add('stage'); window.scrollTo(0, 0);
    Kit.setup(app, {
      modes: Kit.modes([{ id: 'solo' }, { id: 'cpu' }, { id: 'pass', kind: 'local' }, { id: 'online', desc: 'Everyone sees the show on their own screen' }]),
      players: { min: 1, max: core.MAX, count: 1, cpu: function (m) { return m === 'cpu' ? 'seats' : m === 'pass' ? 'mix' : false; }, range: function (m) { return m === 'solo' ? [1, 1] : m === 'cpu' ? [2, core.MAX] : m === 'pass' ? [2, core.MAX] : [1, 1]; }, onlineBots: true },
      options: D.options,
      // (Mode: on the TV first, which is what these games are for; Just me and Pass & play are this one device)
      tv: { first: true, onStart: function (cfg) { hostTV({ options: cfg.options, bots: setupBots() }); } },
      onStart: function (cfg) {
        if (cfg.mode === 'online') { lobby(cfg); return; }
        startOne({ options: cfg.options, players: cfg.players.map(function (p, i) { return { name: p.name || (i ? 'Player ' + (i + 1) : myName() || 'You'), cpu: !!p.cpu, level: p.level }; }), lv: setupBots().rest });
      }
    });
  }
  function lobby(cfg) {
    app.innerHTML = ''; app.classList.add('stage');
    var L = Online.lobby(app, { game: KEY, title: 'Play online', intro: 'Everyone sees the show on their own screen. Up to ' + core.MAX + ' players.', me: { name: (cfg && cfg.players && cfg.players[0] && !/^(Player \d+|You)$/.test(cfg.players[0].name) && cfg.players[0].name) || myName() }, onName: function () {},
      onHost: function (me) { L.close(); return hostEach({ options: cfg ? cfg.options : {}, bots: setupBots(), name: me.name }); },
      onJoin: function (code, room, me) { L.close(); openZone('pad'); return connect(code, me.name, lsGet(SEAT, {}) && (lsGet(SEAT, {}) || {}).look); },
      onSolo: showSetup, solo: 'Back to setup', sub: function (r) { var n = Math.max(0, (r.n || 1) - (/TV$/.test(r.host && r.host.name || '') ? 1 : 0)); return n + (n === 1 ? ' player' : ' players') + (r.status === 'playing' ? ' playing now' : ' waiting'); }, note: 'You can join a show that has already started.' });
  }

  // ═══ Boot ════════════════════════════════════════════════════════════════
  function run(def) {
    D = def; core = D.core; KEY = D.id; LIVE = KEY + '_live_dev'; SEAT = KEY + '_seat_dev'; SAVE = KEY + '_save'; app = doc.getElementById('app');
    Kit.init({ id: KEY, codeBar: false, rules: D.rules, confirmNew: false, onNew: function () { if (!zone) return showSetup(); if (net.mode) askLeave(); else Kit.confirm('Change the game setup?', { ok: 'Change', body: 'The current game will be lost.' }).then(function (ok) { if (ok) { lsSet(SAVE, null); Kit.resume.clear(); showSetup(); } }); },
      snapHide: function () { return G && G.mode === 'one' && people().length > 1 ? '.cz-pad' : null; },
      menu: [{ icon: 'logout', label: 'Leave the show', when: function () { return !!net.mode; }, onClick: askLeave }] });
    window.__couch = { G: function () { return G; }, set: function (g) { G = g; }, net: net, D: D, core: core, stage: function () { return stage; }, pad: function () { return pad; }, act: act, advance: advance, changed: changed, begin: begin, tv: hostTV, each: hostEach, one: startOne, join: joinPage, setup: showSetup, leave: leave, role: function () { return role; }, art: art, pause: pause, openZone: openZone, hold: function (v) { if (v != null) held = v; clearTimeout(clock); clearTimeout(botT); } };
    if (window.__KIT_DEMO) { showSetup(); return; }
    var q = new URLSearchParams(location.search), j = q.get('join');
    if (j && /^[a-z]{4}$/i.test(j)) { try { history.replaceState(null, '', location.pathname); } catch (e) {} joinPage(j.toUpperCase()); return; }
    if (q.get('online')) { lobby(null); return; }
    var L = lsGet(LIVE, null), tab = null; try { tab = sessionStorage.getItem('couch_tab'); } catch (e) {}
    if (Kit.inSheet && Kit.inSheet()) { showSetup(); return; }
    if (L && L.G && L.code && L.G.phase !== 'over' && Date.now() - L.t < (tab != null ? 45 : 15) * 60000) { resumeLive(L); return; }
    // (this phone was in a show moments ago and its page was put away: straight back to its seat)
    var s = lsGet(SEAT, null); if (s && Date.now() - s.t < 20 * 60000 && !location.hash) { joinPage(s.code); return; }
    var sv = lsGet(SAVE, null); if (sv && sv.v === 1 && sv.players && location.hash !== '#new') { openZone('one'); G = sv; G.t0 = Date.now(); G.botAt = null; turn = { i: -1, k: -1, busy: false }; changed(true); return; }
    showSetup();
  }
  function resumeLive(L) {
    openZone(L.G.mode === 'tv' ? 'tv' : 'both'); busy('Picking up where you left off…'); G = L.G; G.botAt = null;
    var me = Online.dev(); G.players.forEach(function (p) { if (!p.cpu && p.dev !== me) { p.gone = true; p.goneAt = Date.now() + 8000; } });
    if (!G.paused) G.t0 = Date.now(); else if (G.paused.left != null) G.paused.left = G.ms;
    openTable(G.mode, { code: L.code, name: G.mode === 'each' ? G.players[0].name : '' }).then(function () { if (!zone) return; unbusy(); changed(true); }).catch(function () { lsSet(LIVE, null); leave(false); showSetup(); });
  }
  window.addEventListener('pagehide', function () { if (net.mode === 'host') save(); });

  // (the switch both games share: a show with everything in it also draws on the prompts written for grown-ups)
  var FAMILY = { id: 'family', label: 'Family friendly', value: '1', choices: [['1', 'On', 'Every prompt suits an eight-year-old and a grandparent in the same room.'], ['0', 'Off', 'Adds prompts about office life, wine, exes, and in-laws, for a show after the kids’ bedtime.']] };
  window.Couch = { FAMILY: FAMILY, wit: wit, seenList: seenList, sawThese: sawThese, run: run, fmt: fmt, ord: ord, art: art, artOf: artOf, INKS: INKS, joinUrl: joinUrl, joinHost: joinHost, addr: addr, calm: calm, strokesOf: strokesOf,
    qr: function (code) { var q = qrcode(0, 'M'); q.addData(joinUrl(code)); q.make(); var n = q.getModuleCount(), d = ''; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z'; return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="Scan to join"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#111"/></svg>'; } };
})();
