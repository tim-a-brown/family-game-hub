// Weigh Off: the show. Scenes draw from the public state (WeighCore.pub) on the couch stage (couch.js, Stage). It is a
// flea circus: a striped tent, a ringmaster, and Spot, who is as long as the screen and itches in exactly one place.
(function () {
  'use strict';
  var el = Kit.el, esc = Kit.esc, A = window.WeighArt, C = window.CouchCore, fmt = Couch.fmt;
  var CONF = ['#ffc021', '#e8402a', '#2fb5a8', '#fff3d6', '#8f5bff'], DUST = ['#d8c7a2', '#f0e4c6', '#b89f72'], SPARK = ['#fff', '#ffe08a', '#ffc021'], BANDC = { spot: '#ffc021', close: '#ff9a3d', near: '#ffd9a0' };
  var SAY = {
    lobby: ['Step up! Mind the scale. It bites.', 'I’m Hal. Half a ton, all charm.', 'She creaks. So do I.', 'Heavy is a compliment here.', 'I lifted a piano once. It lifted back.', 'Hang around. You’ll see.'],
    ready1: ['One clue. One notch. No pressure.', 'Everybody in the cannon!'], ready2: ['Pencils up! Lift with your legs.', 'On the wagon, all of you!'], ready3: ['Two things, one drawing, double points!', 'Up, up and mostly up!'],
    write: ['Only you know your notch.', 'Say it without saying the number.', 'A good clue carries its weight.', 'Don’t tell the scale. It’s nervous.', 'Take your time. I’m flexing.'],
    draw: ['Stick figures lift too.', 'It’s not wonky, it’s style.', 'Draw how much, not just what.', 'I’ve framed worse. I’ve framed much worse.'],
    show: ['Hmm. Hmm!', 'Now that’s a clue.', 'Well, well, well.', 'I have thoughts. I’ll keep them.'],
    guess: ['Which notch?', 'Pick your hook!', 'Weigh in!', 'Where does it hang?'],
    bull: ['Right on the notch!', 'Perfect balance! Unlike me.', 'Oh, that’s beautiful. I’m welling up.', 'On the nose! And I have a big nose.'],
    close: ['One notch off! So close.', 'Nearly! The scale felt it.', 'That was within a whisker. I have forty.'],
    lost: ['Mind your toes!', 'Well, the floor liked it.', 'Down they go!'],
    scores: ['Let’s see who’s heavy!', 'Up you go!', 'Pull!'],
    crown: ['Your heavyweight champion!', 'Now that’s some weight.', 'I’m not crying. It’s chalk.']
  };
  var last = {};
  function say(k) { var l = SAY[k] || SAY.write, i; do { i = C.rnd(l.length); } while (l.length > 1 && i === last[k]); last[k] = i; return l[i]; }
  function host(S, box, mood) {
    var h = el('div', { class: 'wo-host' }, [el('div', { class: 'wo-ih', html: A.host(mood || 'idle') }), el('div', { class: 'wo-say' }, [el('span')])]), b = h.lastChild; box.appendChild(h);
    return { el: h, say: function (txt, ms) { b.firstChild.textContent = txt; b.classList.add('on'); h.firstChild.innerHTML = A.host('talk'); if (!S.calm) b.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' }); S.sfx('squeak', { vol: .4, rate: .8 }); var n = h._n = (h._n || 0) + 1; S.at(1400, function () { if (h._n === n) h.firstChild.innerHTML = A.host('idle'); }); S.at(ms || 4200, function () { if (h._n === n) b.classList.remove('on'); }); } };
  }
  function flea(p, mood, o) {
    o = o || {}; var g = el('div', { class: 'wo-fl' + (p.gone ? ' zz' : '') + (o.cls ? ' ' + o.cls : ''), 'data-i': p.i, style: { '--c': p.color, '--l': p.name.length } }, [el('div', { class: 'wo-sn', html: A.char(p.look, p.color, p.gone ? 'sleep' : mood || 'idle', o.o) }), o.name === false ? null : el('b', { text: p.name })]);
    g.mood = mood || 'idle'; return g;
  }
  function setMood(g, p, m, o) { if (!g) return; var w = p.gone ? 'sleep' : m; g.classList.toggle('zz', !!p.gone); if (g.mood === w) return; g.mood = w; g.firstChild.innerHTML = A.char(p.look, p.color, w, o); }
  function hopEl(S, g, h) { if (!g) return; S.sfx('boing', { vol: .5, rate: 1.1 + Math.random() * .8 }); S.anim(g.firstChild, [{ transform: 'none' }, { transform: 'translateY(8%) scale(1.2,.76)', offset: .14 }, { transform: 'translateY(-' + (h || 110) + '%) scale(.86,1.16) rotate(' + (Math.random() < .5 ? -360 : 360) + 'deg)', offset: .55 }, { transform: 'translateY(6%) scale(1.18,.8)', offset: .86 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out', fill: 'none' }); }
  function poker(S, root) { return function (i) { hopEl(S, root.querySelector('.wo-fl[data-i="' + i + '"]')); }; }
  function letters(t, cls) { return el('div', { class: 'wo-big ' + (cls || ''), 'aria-label': t }, t.split('').map(function (ch, i) { return el('span', { style: { '--i': i }, 'aria-hidden': 'true', text: ch === ' ' ? '\u00a0' : ch }); })); }
  function dropIn(S, box, d, snd) { [].forEach.call(box.children, function (c, i) { S.anim(c, [{ transform: 'translateY(-140%) rotate(' + (i % 2 ? 50 : -50) + 'deg)', opacity: 0 }, { transform: 'translateY(12%) scale(1.12,.84)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: d + i * 50 }); S.at(d + 260 + i * 50, function () { S.sfx(snd || 'slap', { vol: .45, rate: .9 + i * .05 }); }); }); }
  // The back of the shop: big slow gears in the dark, a string of bulbs and a plank floor
  function shop(n, r) { n.classList.add('shop', 'r' + r); n.appendChild(el('div', { class: 'wo-gears', 'aria-hidden': 'true', html: [14, 10, 18].map(function (k, i) { return '<i class="g' + i + '">' + A.gear(k) + '</i>'; }).join('') })); n.appendChild(el('div', { class: 'wo-bulbs' })); n.appendChild(el('div', { class: 'wo-floor' })); }
  function phoneTag(S) { var c = S.code(); return c && S.role === 'tv' ? el('div', { class: 'wo-tag', html: '<div class="q">' + Couch.qr(c) + '</div><b>' + esc(c) + '</b>' }) : null; }

  // ── The scale. The beam turns on its pin by the weight that hangs from it, on a slow, badly oiled spring; hook(v) is
  // where the notch at v (0 to 100) hangs right now, on the stage, in px. Everything that hangs asks for that every step. ──
  function rig(S, n, W, o) {
    o = o || {}; var node = S.node, wrap = el('div', { class: 'wo-rig' }), post = el('div', { class: 'wo-post', html: A.stand() }), arm = el('div', { class: 'wo-arm' }), bm = el('div', { class: 'wo-beam' }), pin = el('div', { class: 'wo-pin' }), D, u = 1, P = { x: 0, y: 0 }, a = 0, va = 0, on = [], lock = false, sl = null, sv = 50, sg = 50, svv = 0, was = 0, quiet = 0, bob = 0, vb = 0;
    arm.appendChild(bm); wrap.appendChild(post); wrap.appendChild(arm); wrap.appendChild(pin); n.appendChild(wrap);
    var R = { el: wrap, arm: arm };
    R.lay = function () {
      u = S.u(); var tall = S.tall(), w = Math.min(node.clientWidth / u - (tall ? 2.5 : 8), 158), s = tall ? .56 : Math.min(1, w / 140); if (!D || Math.abs(D.w - w) > .2 || D.s !== s) { D = A.beam(w, o.no, s); bm.innerHTML = D.svg; wrap.style.width = 'calc(var(--u)*' + w.toFixed(2) + ')'; arm.style.height = 'calc(var(--u)*' + D.h + ')'; bm.style.height = 'calc(var(--u)*' + D.full + ')'; wrap.style.setProperty('--s', s); R.D = D; if (sl) dress(); }
      var m = S.mid(wrap); P = { x: m.x, y: m.t + D.h / 2 * u }; post.style.height = Math.max(0, node.clientHeight - P.y - u * (o.foot == null ? 5 : o.foot)) + 'px'; W.wake();
    };
    function pt(v, dy) { var x = (D.x(v) - D.w / 2) * u, y = dy * u, r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return { x: P.x + x * c - y * s, y: P.y + bob * u + x * s + y * c }; }
    R.hook = function (v) { return pt(v, D.hy - D.h / 2); }; R.top = function (v) { return pt(v, -D.h / 2); }; R.angle = function () { return a; };
    // something heavy is on it (or off it): how heavy, and where
    R.load = function (v, w) { var l = { v: v, w: w }; on.push(l); va += (v - 50) / 50 * w * 9; vb += 9 * w; W.wake(); return l; }; R.unload = function (l) { var i = on.indexOf(l); if (i >= 0) { on.splice(i, 1); va -= (l.v - 50) / 50 * l.w * 7; W.wake(); } };
    R.push = function (q) { if (!S.calm) { va += q; W.wake(); } };
    R.lock = function () { lock = true; vb += 34; W.wake(); };
    R.plate = function (q) { return bm.querySelector('.bm-n[data-q="' + q + '"]'); };
    R.bump = function (v, z) { var e = R.plate(Math.min(9, Math.floor(v / 10))); if (e) S.anim(e, [{ transform: 'scale(' + (z || 1.35) + ')' }, { transform: 'none' }], { duration: 700, easing: CouchJuice.spring(.28, 3), fill: 'none' }); };
    // the golden slide
    function dress() { var pw = Math.min((D.x1 - D.x0) / 10 * .74, 9.4 * D.s) * 1.5; sl.style.width = 'calc(var(--u)*' + pw.toFixed(2) + ')'; sl.style.top = 'calc(var(--u)*' + (D.h / 2 - pw * 35 / 66).toFixed(2) + ')'; sl.style.marginLeft = 'calc(var(--u)*' + (-pw / 2).toFixed(2) + ')'; sl.style.left = 'calc(var(--u)*' + D.x(sv).toFixed(2) + ')'; }
    R.slideIn = function (v) { sv = sg = v; sl = el('div', { class: 'wo-slide', html: A.slide() }); arm.appendChild(sl); dress(); S.anim(sl, [{ transform: 'translateY(-70vh) rotate(-50deg)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.5,0,1,.7)' }); R.sl = sl; };
    R.slideTo = function (v) { sg = v; W.wake(); }; R.slideAt = function () { return pt(sv, -D.h / 2 - 1.4 * D.s); };
    R.bands = function (v) { var q = Math.floor(v / 10); for (var i = 0; i < 10; i++) { var d = Math.abs(i - q), e = R.plate(i); if (d > 2) { e.classList.add('dim'); continue; } (function (e, d) { S.at(d * 120, function () { e.querySelector('.pl').style.fill = BANDC[['spot', 'close', 'near'][d]]; S.anim(e, [{ transform: 'scale(' + (d ? 1.25 : 1.12) + ')' }, { transform: 'none' }], { duration: 640, easing: CouchJuice.spring(.3, 2.6), fill: 'none' }); S.sfx('tock', { vol: .6, rate: 1.5 - d * .2 }); }); })(e, d); } };
    W.hook(function (dt) {
      if (!D) return 0; var t = 0, i; for (i = 0; i < on.length; i++) t += on[i].w * (on[i].v - 50) / 50; if (sl) t += 1.5 * (sv - 50) / 50; t = lock || S.calm ? 0 : (o.max || 5.2) * Math.tanh(t * .3);
      if (S.calm) a = va = 0; else { va += ((lock ? 210 : 17) * (t - a) - (lock ? 9 : 1.35) * va) * dt; a += va * dt; vb += (-240 * bob - 9 * vb) * dt; bob += vb * dt * .1; }
      if (sl) { if (S.calm) { sv = sg; svv = 0; } else { svv += (88 * (sg - sv) - 15.5 * svv) * dt; sv += svv * dt; } sl.style.left = 'calc(var(--u)*' + D.x(sv).toFixed(2) + ')'; }
      quiet -= dt; if (was * va < 0 && quiet <= 0 && Math.abs(a - t) > .5) { quiet = .55; S.sfx('creak', { vol: Math.min(.5, .12 + Math.abs(a - t) * .12), rate: .75 + Math.random() * .5, dur: .5 }); } was = va;
      arm.style.rotate = a.toFixed(3) + 'deg'; arm.style.translate = pin.style.translate = '0 calc(var(--u)*' + bob.toFixed(3) + ')';
      return Math.abs(va) * 6 + Math.abs(t - a) * 8 + Math.abs(svv) + Math.abs(vb);
    });
    R.lay(); return R;
  }
  // A weight on a hook: a pendulum, whatever its hook is doing. at(): where the hook is; its ring is .09 of it from the top
  // and what hangs from it hangs .86 below that
  function hang(S, b, at) {
    var L = b.sz * .62, hx = null, hv = 0, ax = 0; if (b.phi == null) { b.phi = 0; b.vphi = 0; } var h0 = at(); b.hx = h0.x; b.hy = h0.y; b.at = at; b.mode = 'own';
    b.own = function (b, dt) {
      var h = at(), v; if (hx == null) hx = h.x; v = (h.x - hx) / dt; ax += (Math.max(-9000, Math.min(9000, (v - hv) / dt)) - ax) * .3; hv = v; hx = h.x;
      if (S.calm) b.phi = b.vphi = 0; else { b.vphi += (-(S.u() * 330 / L) * Math.sin(b.phi) + ax / L * Math.cos(b.phi) - 2.1 * b.vphi) * dt; b.vphi = Math.max(-14, Math.min(14, b.vphi)); b.phi = Math.max(-1.7, Math.min(1.7, b.phi + b.vphi * dt)); }
      b.hx = h.x; b.hy = h.y; b.x = h.x - Math.sin(b.phi) * b.sz * .91; b.y = h.y + Math.cos(b.phi) * b.sz * .91; b.r = b.phi * 57.3; return Math.abs(b.vphi) * 30 + Math.abs(b.phi) * 20;
    };
    b.under = function (f) { var l = b.sz * (f || .86); return { x: b.hx - Math.sin(b.phi) * l, y: b.hy + Math.cos(b.phi) * l }; };
  }

  var SC = {};
  var PHONE = '<svg viewBox="0 0 40 60" aria-hidden="true"><rect x="4" y="3" width="32" height="54" rx="7" fill="#1d1a3a"/><rect x="8" y="9" width="24" height="38" rx="2" fill="#fff1cf"/><circle cx="20" cy="28" r="9" fill="#e8283f"/><circle cx="20" cy="28" r="4.500" fill="#fff1cf"/><circle cx="20" cy="52" r="2.4" fill="#fff1cf"/></svg>';
  // ── The door: everybody who joins hops onto Spot's back ──
  SC.lobby = function (n, P, S) {
    shop(n, 1); n.classList.add('wo-lobby');
    n.appendChild(el('div', { class: 'wo-logo', html: A.logo() }));
    n.appendChild(el('div', { class: 'wo-scan' }, [el('div', { class: 'wo-q', html: P.code ? Couch.qr(P.code) : '' }), el('div', { class: 'wo-scan2' }, [el('span', { class: 'ph', html: PHONE }), el('small', { text: Couch.joinHost() }), el('div', { class: 'wo-code', 'aria-label': 'The code is ' + P.code }, String(P.code || '').split('').map(function (x) { return el('i', { text: x }); }))])]));
    var d = spot(S, n), ride = el('div', { class: 'wo-ride' }); d.el.appendChild(ride); var H = host(S, n), had = {}, now = P;
    S.at(1500, function f() { H.say(say('lobby')); S.at(9500, f); }); S.at(5200, function f() { if (d.svg.classList.contains('is-idle')) { S.sfx(Math.random() < .5 ? 'woof' : 'pant', { vol: .5 }); d.cls('nod', true); S.at(700, function () { d.cls('nod', false); }); } S.at(14000, f); });
    if (!S.calm) { var o = n.querySelector('.tl-o'); S.anim(n.querySelector('.wo-logo'), [{ transform: 'scale(.2) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1.08) rotate(3deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 640, delay: 100 }); S.at(500, function () { S.sfx('tada', { vol: .5 }); }); }
    function place(P) {
      var ps = P.players, m = ps.length, tall = S.tall(), rows = tall ? Math.min(3, Math.ceil(m / 4)) : 1;
      ps.forEach(function (p, i) { var g = had[p.name + p.color]; if (!g) return; var per = Math.ceil(m / rows), r = Math.floor(i / per), c = i % per, k = Math.min(per, m - r * per), v = k === 1 ? 50 : 4 + 92 * (c + .5) / k; if (m <= 5 && !tall) v = 50 + (c - (k - 1) / 2) * 17; Object.assign(g.style, d.at(v)); g.style.setProperty('--lv', r); g.style.setProperty('--row', m > 8 && !tall ? i % 2 : 0); });
      ride.style.setProperty('--n', tall ? Math.ceil(m / rows) : Math.max(6, m));
    }
    return {
      lay: function () { if (d.lay()) d.el.appendChild(ride); place(now); }, poke: poker(S, ride),
      update: function (P) {
        now = P; var ps = P.players, cap = ps.filter(function (p) { return !p.cpu && !p.gone; })[0], key = {}; ps.forEach(function (p) { key[p.name + p.color] = 1; });
        Object.keys(had).forEach(function (k) { if (!key[k]) { var g = had[k]; delete had[k]; S.sfx('swish'); S.anim(g.firstChild, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-300%) rotate(300deg)', opacity: 0 }], { duration: 320 }); setTimeout(function () { g.remove(); }, 330); } });
        var fresh = []; ps.forEach(function (p, i) { var k = p.name + p.color, g = had[k]; if (!g) { g = had[k] = flea(p, 'happy', { cls: p.cpu ? 'bot' : '' }); ride.appendChild(g); fresh.push([g, p]); } else if (g.dataset.l !== p.look + '') { g.firstChild.innerHTML = A.char(p.look, p.color, 'happy'); g.mood = 'happy'; S.sfx('pop'); } setMood(g, p, 'idle'); g.dataset.l = p.look; g.dataset.i = p.i; g.classList.toggle('cap', p === cap); });
        place(P);
        fresh.forEach(function (f, i) { var fl = f[0].firstChild, side = Math.random() < .5 ? -1 : 1; S.anim(fl, [{ transform: 'translate(' + side * 60 + 'vw,-20vh) rotate(' + side * 720 + 'deg)' }, { transform: 'translate(' + side * 14 + 'vw,-50vh) rotate(' + side * 300 + 'deg)', offset: .45 }, { transform: 'translateY(6%) scale(1.25,.66)', offset: .86 }, { transform: 'none' }], { duration: 820, delay: i * 60, easing: 'linear' }); S.at(700 + i * 60, function () { S.sfx('spring', { vol: .5, rate: 1 + Math.random() * .6 }); var m = S.mid(f[0]); S.burst(m.x, m.y + m.h * .3, { shape: 'fur', color: FUR, n: 9, speed: 20, size: .8, dir: -1.57, spread: 2.4 }); d.cls('nod', true); S.at(300, function () { d.cls('nod', false); }); }); });
      }
    };
  };

  // ── Get ready: a mortar, a very small car, a balloon ──
  var KIND = ['', { t: 'Say it!', k: 'mortar' }, { t: 'Draw it!', k: 'car' }, { t: 'Mash it!', k: 'balloon' }];
  var ST = 'stroke="#1d1a3a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
  var PROP = {
    mortar: '<svg viewBox="0 0 400 220"><g ' + ST + '><path d="M96 24h208l-26 120c-6 34-32 52-78 52s-72-18-78-52z" fill="#33306a"/><path d="M80 8h240v30H80z" fill="#f7b52c"/><path d="M112 92h176M124 138h152" fill="none" stroke="#f7b52c" stroke-width="9"/><path d="M58 214l40-74h204l40 74z" fill="#c9243f"/><circle cx="112" cy="196" r="22" fill="#f7b52c"/><circle cx="288" cy="196" r="22" fill="#f7b52c"/><path d="M284 118q50 4 52-34" fill="none" stroke="#fff1cf" stroke-width="8"/></g><g class="fz" transform="translate(336 80)"><path d="M0-22 6-7 22 0 6 7 0 22-6 7-22 0-6-7z" fill="#ffd23f" stroke="#e8283f" stroke-width="4"/></g></svg>',
    car: '<svg viewBox="0 0 400 220"><g ' + ST + '><path d="M30 110c0-26 20-40 50-40h210c40 0 80 24 80 56v40c0 14-8 20-20 20H52c-14 0-22-8-22-22z" fill="#ffd23f"/><path d="M30 134h340v32c0 14-8 20-20 20H52c-14 0-22-8-22-22z" fill="#e8283f"/><path d="M262 72l20-46h12l6 48" fill="#bfeaf2"/><path d="M96 72c0-20 10-30 26-30h14" fill="none"/><circle cx="104" cy="184" r="34" fill="#1d1a3a"/><circle cx="104" cy="184" r="15" fill="#fff1cf"/><circle cx="300" cy="184" r="34" fill="#1d1a3a"/><circle cx="300" cy="184" r="15" fill="#fff1cf"/><circle cx="356" cy="118" r="13" fill="#fff1cf"/><path d="M40 82q-24-4-26-22" fill="none"/><circle cx="14" cy="50" r="13" fill="#e8283f"/></g><g fill="#fff1cf"><circle cx="80" cy="104" r="8"/><circle cx="140" cy="100" r="8"/><circle cx="200" cy="106" r="8"/><circle cx="258" cy="100" r="8"/></g></svg>',
    balloon: '<svg viewBox="0 0 400 220"><g ' + ST + '><path d="M84 40V-40M316 40V-40" fill="none"/><path d="M70 40h260l-22 156c-2 12-8 18-20 18H112c-12 0-18-6-20-18z" fill="#c98f4a"/><path d="M82 92h236M90 146h220M140 44l8 168M200 44v168M260 44l-8 168" fill="none" stroke="#8a5a2a" stroke-width="5"/><path d="M58 24h284v26H58z" fill="#e8283f"/></g></svg>'
  };
  var BALLOON = '<svg viewBox="0 0 400 330"><g ' + ST + '><path d="M200 6C80 6 26 86 26 166c0 66 40 112 66 160h216c26-48 66-94 66-160C374 86 320 6 200 6z" fill="#8a4bd8"/><path d="M200 6c-60 40-84 90-84 160 0 66 16 112 26 160h116c10-48 26-94 26-160 0-70-24-120-84-160z" fill="#ffd23f"/><path d="M200 6c-22 40-34 90-34 160 0 66 6 112 12 160h44c6-48 12-94 12-160 0-70-12-120-34-160z" fill="#8a4bd8"/></g></svg>';
  function sticker(i) { return '<svg viewBox="0 0 100 100"><g stroke="#1d1a3a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' + i + '</g></svg>'; }
  var PEN = '<path d="M62 78 30 46l12-12 32 32 3 15z" fill="#ffd23f"/><path d="M30 46l12-12" fill="none"/>', DOGI = '<g transform="translate(6 34) scale(1.570)"><path d="M12 10h38c4 0 5 3 5 7v5H12z" fill="#f0a03c"/><path d="M14 22v8M20 22v8M46 22v8M52 22v8M55 12q5-2 4-8" fill="none" stroke-width="3"/><path d="M14 4C6 2 2 8 2 13c4 5 11 5 14 1z" fill="#f0a03c"/><circle cx="2" cy="10" r="1.800" fill="#1d1a3a"/></g>';
  var HOW = {
    1: ['<rect x="16" y="24" width="68" height="46" rx="10" fill="#fff"/><path d="M28 40h44M28 54h28M34 70l-4 16 18-16" fill="none"/>', DOGI + '<path d="M58 8v24M48 22l10 12 10-12" fill="none" stroke="#e8283f" stroke-width="7"/>'],
    2: ['<rect x="14" y="16" width="60" height="50" rx="6" fill="#fff"/><path d="M22 54q8-26 18-8t20-18" fill="none" stroke="#1f8fe0" stroke-width="6"/><g transform="translate(18 14)">' + PEN + '</g>', DOGI + '<path d="M58 8v24M48 22l10 12 10-12" fill="none" stroke="#e8283f" stroke-width="7"/>'],
    3: ['<circle cx="26" cy="30" r="15" fill="#35b9b0"/><rect x="60" y="16" width="28" height="28" rx="5" fill="#e8283f"/><path d="M34 46l10 12M68 48L56 58" fill="none"/><path d="M36 76a14 14 0 0 1 14-14h14v14a14 14 0 0 1-28 0z" fill="#8a4bd8"/>', DOGI + '<path d="M58 8v24M48 22l10 12 10-12" fill="none" stroke="#e8283f" stroke-width="7"/>']
  };
  SC.ready = function (n, P, S) {
    var K = KIND[P.round], live = P.players.filter(function (p) { return !p.left; }); shop(n, P.round); n.classList.add('wo-ready');
    var ttl = letters('Round ' + P.round, 'ttl'), sub = letters(K.t, 'sub'), x2 = P.x > 1 ? el('div', { class: 'wo-x2' }, [el('b', { text: '×2' })]) : null;
    var how = el('div', { class: 'wo-how', html: HOW[P.round].map(function (h, i) { return '<i style="--k:' + i + '">' + sticker(h) + '</i>'; }).join('') });
    var rs = el('div', { class: 'wo-rs ' + K.k }, [K.k === 'balloon' ? el('div', { class: 'wo-env', html: BALLOON }) : null, el('div', { class: 'wo-pile' }), el('div', { class: 'wo-prop', html: PROP[K.k] })]), pile = rs.querySelector('.wo-pile'), tray = el('div', { class: 'wo-tray' });
    n.appendChild(rs); n.appendChild(ttl); n.appendChild(sub); if (x2) n.appendChild(x2); n.appendChild(how); n.appendChild(tray); n.style.setProperty('--n', Math.max(5, live.length));
    var H = host(S, n), G = {}, inn = {}, gone = false, cnt = 0; live.forEach(function (p) { tray.appendChild(G[p.i] = flea(p, 'sleep')); });
    dropIn(S, ttl, 160); S.anim(sub, [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1.2) rotate(4deg)', offset: .6 }, { transform: 'none' }], { duration: 420, delay: 900 }); S.at(1080, function () { S.sfx('stamp'); S.shake(.8); });
    if (x2) { S.anim(x2, [{ transform: 'scale(4) rotate(-90deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 1500 }); S.at(1860, function () { S.sfx('gong', { vol: .6 }); var m = S.mid(x2); S.burst(m.x, m.y, { shape: 'star', color: CONF, n: 26, speed: 44 }); }); }
    [].forEach.call(how.children, function (h, i) { S.anim(h, [{ transform: 'translateX(-60vw) rotate(-300deg)' }, { transform: 'none' }], { duration: 560, delay: 1200 + i * 380 }); });
    S.anim(rs, K.k === 'car' ? [{ transform: 'translateX(-130vw)' }, { transform: 'translateX(4%) rotate(3deg)', offset: .8 }, { transform: 'none' }] : K.k === 'balloon' ? [{ transform: 'translateY(-120vh)' }, { transform: 'translateY(3%)', offset: .75 }, { transform: 'none' }] : [{ transform: 'translateY(120%)' }, { transform: 'translateY(-7%)', offset: .7 }, { transform: 'none' }], { duration: 760, delay: 320 });
    S.at(500, function () { S.sfx(K.k === 'car' ? 'honk' : K.k === 'balloon' ? 'whoosh' : 'thump'); }); S.at(1900, function () { H.say(say('ready' + P.round)); });
    // up to twelve in a pile: five, four, three
    var slots = []; [[5, 0], [4, 1], [3, 2]].forEach(function (r) { var o = C.range(r[0]).sort(function (a, b) { return Math.abs(a - (r[0] - 1) / 2) - Math.abs(b - (r[0] - 1) / 2); }); o.forEach(function (k) { slots.push([(k - (r[0] - 1) / 2), r[1]]); }); });
    function jump(p) {
      var g = G[p.i]; if (!g || inn[p.i]) return; inn[p.i] = 1; var a = S.mid(g.firstChild), c = flea(p, 'happy', { name: false }), sl = slots[cnt++ % 12]; c.style.setProperty('--x', sl[0]); c.style.setProperty('--y', sl[1]); c.style.zIndex = 5 - sl[1]; pile.appendChild(c); g.classList.add('off');
      var b = S.mid(c), dx = a.x - b.x, dy = a.y - b.y, sp = dx > 0 ? -540 : 540; S.sfx('boing', { vol: .6, rate: 1 + Math.random() * .7 });
      S.anim(c.firstChild, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.2,.7)' }, { transform: 'translate(' + dx * .5 + 'px,' + (Math.min(dy, 0) - S.u() * 30) + 'px) rotate(' + sp * .6 + 'deg)', offset: .5 }, { transform: 'rotate(' + sp * 1.3333 + 'deg) scale(1.2,.72)', offset: .88 }, { transform: 'rotate(' + sp * 1.3333 + 'deg)' }], { duration: 720, easing: 'linear' });
      S.at(640, function () { S.sfx('spring', { vol: .4, rate: 1.4 }); S.anim(rs, [{ transform: 'none' }, { transform: 'translateY(1.6%) scale(1.01,.98)' }, { transform: 'none' }], { duration: 200, fill: 'none' }); });
    }
    function off() {
      n.classList.add('go'); var u = S.u(), m;
      if (K.k === 'mortar') { S.sfx('sizzle', { dur: .5 }); S.at(420, function () { m = S.mid(pile); S.sfx('cannon'); S.shake(2.4); S.burst(m.x, m.y + m.h * .4, { shape: 'drop', color: ['#fff', '#fff1cf', '#ffd9a0'], n: 60, speed: 60, dir: -1.57, spread: 1.6, size: 2.6, g: -6, life: 1.1 }); S.burst(m.x, m.y, { color: CONF, n: 60, speed: 90, dir: -1.57, spread: 1.3 }); [].forEach.call(pile.children, function (c, k) { S.anim(c, [{ transform: 'none' }, { transform: 'translate(' + (k % 2 ? 1 : -1) * (8 + k * 5) * u + 'px,-130vh) rotate(' + (k % 2 ? 900 : -900) + 'deg)' }], { duration: 760, delay: k * 18, easing: 'cubic-bezier(.1,.7,.4,1)' }); }); S.sfx('squeal', { at: 60 }); }); }
      else if (K.k === 'car') { S.sfx('honk'); S.anim(rs, [{ transform: 'none' }, { transform: 'translateX(-8%) rotate(-6deg)', offset: .3 }, { transform: 'translateX(130vw) rotate(4deg)' }], { duration: 950, easing: 'cubic-bezier(.5,0,.8,.4)' }); S.at(300, function () { m = S.mid(rs); S.sfx('zip'); S.burst(m.l, m.y + m.h * .4, { shape: 'drop', color: ['#fff', '#e8e0ff'], n: 40, speed: 40, dir: 3.14, spread: 1, size: 2, g: -4 }); }); }
      else { S.sfx('up'); S.anim(rs, [{ transform: 'none' }, { transform: 'translateY(4%)', offset: .25 }, { transform: 'translate(6vw,-140vh) rotate(6deg)' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.7,.5)' }); S.sfx('cheer', { vol: .5, dur: 1 }); }
    }
    return { poke: function (i) { hopEl(S, pile.querySelector('.wo-fl[data-i="' + i + '"]') || tray.querySelector('.wo-fl[data-i="' + i + '"]')); },
      update: function (P) {
        P.players.forEach(function (p) { if (G[p.i]) G[p.i].classList.toggle('zz', !!p.gone); });
        P.ready.forEach(function (i, k) { var p = P.players[i]; if (p) S.at(700 + k * 70, function () { jump(p); }); });
        if (!gone && live.every(function (p) { return P.ready.indexOf(p.i) >= 0 || P.players[p.i].gone; })) { gone = true; S.at(900, off); }
      } };
  };

  // ── Everybody makes a clue: fleas at easels (or with their thinking caps on) along Spot's back ──
  SC.make = function (n, P, S) {
    shop(n, P.round); n.classList.add('wo-make'); var wr = P.kind === 'write';
    var t = el('div', { class: 'wo-clock' }); n.appendChild(el('div', { class: 'wo-wtop' }, [el('span', { class: 'ph', html: PHONE }), el('h2', { text: wr ? 'Clues, please!' : P.kind === 'mash' ? 'Mash them together!' : 'Draw your clue!' })])); n.appendChild(t); S.clock(t);
    var d = spot(S, n), ride = el('div', { class: 'wo-ride mk' }), H = host(S, n), G = {}, dn = {}, live = P.players.filter(function (p) { return P.todo[p.i]; }); d.el.appendChild(ride); d.mood('itch'); d.cls('wig', true); var tag = phoneTag(S); if (tag) n.appendChild(tag);
    var EASEL = '<svg viewBox="0 0 60 70" aria-hidden="true"><g stroke="#1d1a3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M16 68 30 8l14 60" fill="none" stroke="#8a5a34" stroke-width="4"/><rect x="6" y="14" width="48" height="36" rx="3" fill="#fffdf6"/></g><path class="sq" d="M13 42q6-22 12-8t10-10 12 14" fill="none" stroke="' + ['#e8283f', '#1f8fe0', '#2fae5a'][0] + '" stroke-width="4" stroke-linecap="round"/></svg>', NOTE = '<svg viewBox="0 0 60 70" aria-hidden="true"><g stroke="#1d1a3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M8 10h44v30H30L18 52V40H8z" fill="#fffdf6"/></g><g class="dt" fill="#1d1a3a"><circle cx="20" cy="25" r="3.4"/><circle cx="30" cy="25" r="3.4"/><circle cx="40" cy="25" r="3.400"/></g></svg>';
    live.forEach(function (p, k) { var g = G[p.i] = flea(p, 'think'); g.insertBefore(el('div', { class: 'wo-ez', html: wr ? NOTE : EASEL }), g.firstChild.nextSibling); ride.appendChild(g); S.anim(g.firstChild, [{ transform: 'translateY(-90vh) rotate(-400deg)' }, { transform: 'translateY(6%) scale(1.2,.7)', offset: .8 }, { transform: 'none' }], { duration: 620, delay: 100 + k * 60 }); });
    function place() { var m = live.length, tall = S.tall(), rows = tall ? Math.ceil(m / 4) : 1, per = Math.ceil(m / rows); ride.style.setProperty('--n', tall ? per : Math.max(6, m)); live.forEach(function (p, i) { var r = Math.floor(i / per), k = Math.min(per, m - r * per), v = k === 1 ? 50 : 3 + 94 * (i % per + .5) / k; Object.assign(G[p.i].style, d.at(v)); G[p.i].style.setProperty('--lv', r); G[p.i].style.setProperty('--row', m > 8 && !tall ? i % 2 : 0); }); }
    S.at(2600, function f() { H.say(say(wr ? 'write' : 'draw'), 5200); S.at(11000 + Math.random() * 5000, f); });
    S.at(6000, function f() { S.sfx('yip', { vol: .35 }); d.cls('nod', true); S.at(600, function () { d.cls('nod', false); }); S.at(9000 + Math.random() * 6000, f); });
    return { lay: function () { if (d.lay()) d.el.appendChild(ride); place(); }, poke: poker(S, ride), update: function (P) { live.forEach(function (p0) { var p = P.players[p0.i], g = G[p.i], on = P.todo[p.i] && P.todo[p.i][0]; if (!g) return; if (on && !dn[p.i]) { dn[p.i] = 1; g.classList.add('done'); S.sfx('ding', { vol: .5, rate: 1.1 }); hopEl(S, g, 70); } setMood(g, p, on ? 'happy' : 'think'); }); } };
  };

  // ── A clue on the show: what was asked, the two ends of the scale, and the clue itself. Then the guesses ──
  SC.show = SC.guess = SC.reveal = function (n, P, S) {
    shop(n, P.round); n.classList.add('wo-clue', P.kind); var by = P.players[P.by], st = '', W = S.world(n, { z: 6 });
    var ask = P.ask ? el('div', { class: 'wo-ask' }, [el('span', { text: P.ask })]) : null, card = el('div', { class: 'wo-card' }), txt = null;
    if (P.kind === 'write') { txt = el('span', { class: 'cl', text: P.text }); card.appendChild(txt); } else card.classList.add('pic');
    var la = el('div', { class: 'wo-end a' }, [el('span', { text: P.a })]), lb = el('div', { class: 'wo-end b' }, [el('span', { text: P.b })]);
    var who = flea(by, 'idle', { cls: 'who' }), t = el('div', { class: 'wo-clock sm' }), num = el('div', { class: 'wo-num', html: C.range(P.n[1]).map(function (k) { return '<i' + (k < P.n[0] ? ' class="on"' : '') + '></i>'; }).join('') });
    n.appendChild(el('div', { class: 'wo-top' }, [card, ask, who])); n.appendChild(num); n.appendChild(t); S.clock(t);
    var F = {}, rg = rig(S, n, W, { no: P.kind === 'mash' ? 'm' : 'n', foot: 9 }), pen = el('div', { class: 'wo-pen' }), H = host(S, n), G = {}; rg.arm.appendChild(la); rg.arm.appendChild(lb);
    if (txt) S.fit(txt, 13, 3, { px: 7, py: 4, box: card }); if (ask) S.fit(ask.firstChild, 4, 2, { px: 9, py: 1, box: ask }); [la, lb].forEach(function (e) { S.fit(e.firstChild, 4.4, 1.7, { px: 9, py: 1.8, box: e }); });
    n.appendChild(pen); P.guessers.forEach(function (i) { var g = G[i] = flea(P.players[i], 'think'); pen.appendChild(g); }); pen.style.setProperty('--n', Math.max(5, P.guessers.length));
    if (P.kind !== 'write') (function g(k) { var s = Couch.artOf(P.art); if (s) card.appendChild(Couch.art(s, { ms: P.phase === 'show' ? 2900 : 0, wait: 900 })); else if (k < 40) S.at(200, function () { g(k + 1); }); })(0);
    var quick = P.phase !== 'show';
    S.anim(card, [{ transform: 'translateY(-130%) rotate(-9deg)' }, { transform: 'none' }], { duration: quick ? 500 : 900, delay: quick ? 0 : 500, easing: CouchJuice.spring(.5, 2) }); if (!quick) S.at(720, function () { S.sfx('chain', { vol: .7 }); S.sfx('thump'); S.shake(.6); rg.push(16); });
    if (ask) { S.anim(ask, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 520, delay: quick ? 0 : 120, easing: CouchJuice.spring(.5, 1.6) }); S.sfx('swish'); }
    S.anim(who, [{ transform: 'translateY(80%) scale(0)' }, { transform: 'none' }], { duration: 560, delay: quick ? 0 : 1100, easing: CouchJuice.spring(.4, 2) });
    // the two signs are hammered in, one end and then the other, and the beam feels both
    [la, lb].forEach(function (e, k) { S.anim(e, [{ transform: 'translateY(-60vh)' }, { transform: 'none' }], { duration: quick ? 0 : 260, delay: quick ? 0 : 1400 + k * 380, easing: 'cubic-bezier(.5,0,1,.7)' }); if (!quick) S.at(1660 + k * 380, function () { S.sfx('clunk', { vol: .8, rate: 1.1 + k * .15 }); rg.push(k ? 26 : -22); var m = S.mid(e); S.burst(m.x, m.y + m.h * .6, { shape: 'fur', color: DUST, n: 12, speed: 26, size: .8 }); }); });
    if (!quick) { if (P.kind === 'write') S.at(1150, function () { S.sfx('chime'); }); S.at(2500, function () { H.say(say('show'), 2400); }); }
    function guess() { H.say(say('guess'), 3200); S.sfx('bell'); rg.push(8); }
    S.at(3600, function f() { if (st === 'guess') rg.push(Math.random() < .5 ? -5 : 5); S.at(2600 + Math.random() * 2400, f); });
    // ── The reveal. Every guess is a weight on a chain from its own place on the floor: it swings up, its ring catches the
    // hook at its notch, and the beam tips under it. The same guess hooks onto the weight already there, so they hang in a
    // string. The golden slide runs along the beam, tipping it too, and stops at the real notch with a clunk; the beam
    // locks level, what was near pays out down the chains, and what was not lets go.
    function reveal(P) {
      n.classList.add('rv'); var u = S.u(), tall = S.tall(), gs = P.g.slice().sort(function (a, b) { return a.v - b.v; }), at = {}, D = rg.D, hop = P.fast ? 85 : 170, pay = P.fast ? 62 : 110, FW;
      rg.lay(); gs.forEach(function (g) { (at[g.v] = at[g.v] || []).push(g); });
      // up to four in a string; more than that branch out like a mobile
      function rows(m) { if (m <= 4) return C.range(m).map(function () { return 1; }); var l = [1, 2], z = m - 3; while (z > 0) { l.push(Math.min(3, z)); z -= 3; } return l; }
      Object.keys(at).forEach(function (v) { var k = 0, up = null; rows(at[v].length).forEach(function (m, r, l) { var row = at[v].slice(k, k + m); row.forEach(function (g, q) { g.lv = r; g.ox = q - (m - 1) / 2; g.on = up ? up.slice().sort(function (a, b) { return Math.abs(a.ox - g.ox) - Math.abs(b.ox - g.ox); })[0] : null; }); up = row; k += m; }); });
      var hy = rg.hook(50).y, low = S.mid(pen).t + S.mid(pen).h * .66, nw = (D.x1 - D.x0) / 10 * u, big = u * (tall ? 8 : 14.5); Object.keys(at).forEach(function (v) { var l = at[v], d = l[l.length - 1].lv + 1, w = Math.max.apply(null, l.map(function (g) { return g.ox * 2 + 1; })); FW = Math.max(u * (tall ? 4.2 : 5.4), Math.min(big, nw * (w === 1 ? 1.16 : w === 2 ? .8 : .58), (low - hy) / (d * .86 + .14))); l.forEach(function (g) { g.sz = FW; g.w = w; }); });
      function place(i) { var m = S.mid(G[i].firstChild); return { x: m.x, y: m.t + m.h * .97 }; }
      function hookFor(g) { var o = g.on && g.on.b; if (o && o.held) { var q = o.under(); return { x: q.x + (g.ox - g.on.ox) * g.sz * .92, y: q.y + (g.w > 1 && g.ox !== g.on.ox ? g.sz * .1 : 0) }; } var h = rg.hook(g.v); return { x: h.x, y: h.y + g.lv * g.sz * .86 }; }
      var seq = gs.slice().sort(function (a, b) { return a.lv - b.lv || a.v - b.v; }); if (gs.length > 3) { var z = seq.filter(function (g) { return !g.lv; }), y = []; while (z.length) { y.push(z.shift()); if (z.length) y.push(z.pop()); } seq = y.concat(seq.filter(function (g) { return g.lv; })); }   // first from one end and then the other: it rocks
      seq.forEach(function (g, k) {
        var p = P.players[g.i], P0 = place(g.i), f = flea(p, 'shock', { name: false, cls: g.big ? 'sure' : '' }), sz = g.sz, b = F[g.i] = W.body(f, { x: P0.x, y: P0.y, w: sz }), dir = 0; f.style.zIndex = 7 + g.lv; b.P0 = P0; b.sz = sz; b.g_ = g; g.b = b;
        var hook = function () { return hookFor(g); };
        S.at(k * hop, function () {
          G[g.i].classList.add('out'); S.sfx('chain', { vol: .5, rate: .9 + k * .04, dur: .34 }); S.sfx('whoosh', { vol: .4, rate: 1 + k * .05 });
          b.cord = W.cord({ a: function () { return P0; }, b: function () { return b.held ? b.under(.8) : { x: b.x, y: b.y - b.sz * .1 }; }, w: u * (tall ? .8 : 1.15), color: p.color, slack: 1.04, kind: 'chain', floor: S.node.clientHeight - u * 1.2 });
          b.vs = 9; b.toss(function () { var h = hook(); return { x: h.x, y: h.y + b.sz * .91 }; }, { T: P.fast ? .42 : .52, spin: (k % 2 ? 1 : -1) * 360, land: 1, hit: function () {
            var vx = b.vx, h = hook(), top = !g.lv; b.phi = 0; b.vphi = Math.max(-9, Math.min(9, -vx / b.sz * 1.5)); hang(S, b, hook); b.held = true; b.vs = -5; b.cord.slack(1.025); b.cord.pluck((k % 2 ? 1 : -1) * u * 150, 0, .45); dir = vx < 0 ? -1 : 1;
            S.sfx('clank', { vol: top ? .7 : .85, rate: 1 + g.lv * .2 }); if (top) S.sfx('thump', { vol: .5 }); g.load = rg.load(g.v, .9); rg.bump(g.v); S.burst(h.x, h.y, { shape: 'star', color: SPARK, n: top ? 7 : 10, speed: 30, size: .7 });
            f.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, 'smug'); var o = g.on && g.on.b; while (o) { o.vphi += dir * -2.2; o.vs = -2.4; o = o.g_.on && o.g_.on.b; }
          } });
        });
        // (a mobile's arms: a bit of chain from the hook above to a ring that hangs beside it)
        if (g.on && g.ox !== g.on.ox) S.at(k * hop + (P.fast ? 430 : 530), function () { g.link = W.cord({ a: function () { return g.on.b.under ? g.on.b.under() : hook(); }, b: function () { return b.held ? { x: b.hx, y: b.hy } : b; }, w: u * .7, color: '#c9cfe6', kind: 'chain', slack: 1.02, n: 5 }); });
      });
      var t1 = gs.length * hop + (P.fast ? 900 : 1500), far = function (x) { var v; do { v = 5 + 10 * C.rnd(10); } while (Math.abs(v - P.spot) < 25 || (x != null && Math.abs(v - x) < 30 && Math.abs(P.spot - 50) < 25)); return v; }, f1 = far(), f2 = far(f1), step = P.fast ? 620 : 900, gold = null;
      S.at(t1 - 500, function () { S.sfx('roll', { dur: P.fast ? 1.4 : 2.4, vol: .6 }); rg.slideIn(50); S.at(290, function () { S.sfx('clunk', { rate: 1.3 }); S.shake(.8); rg.push(-10); }); });
      S.at(t1, function () { S.sfx('zip', { vol: .5 }); rg.slideTo(f1); }); if (!P.fast) S.at(t1 + step, function () { S.sfx('zip', { vol: .5, rate: 1.1 }); rg.slideTo(f2); });
      var t2 = t1 + step * (P.fast ? 1 : 2); S.at(t2, function () { S.sfx('zip', { vol: .6, rate: 1.25 }); rg.slideTo(P.spot); });
      S.at(t2 + (S.calm ? 0 : 560), function () {
        // The notch
        rg.lock(); rg.bands(P.spot); S.sfx('clunk', { vol: 1.2, rate: .8 }); S.sfx('bell', { at: 90 }); S.sfx('bell', { at: 270 }); S.sfx('tada', { vol: .6, at: 120 }); S.shake(2); rg.sl.classList.add('hit'); var q = rg.slideAt(), hits = 0; S.burst(q.x, q.y, { shape: 'star', color: CONF, n: 40, speed: 60 }); S.burst(q.x, q.y + u * 6, { shape: 'fur', color: DUST, n: 30, speed: 40, size: 1.2 }); gs.forEach(function (g) { if (g.b.held) g.b.vphi += (Math.random() - .5) * 5; });
        gold = W.cord({ a: function () { var m = S.mid(who.firstChild); return { x: m.x, y: m.y + m.h * .3 }; }, b: rg.slideAt, w: u * (tall ? .9 : 1.3), color: '#ffc021', kind: 'chain', slack: 1.12 }); gold.pluck(u * 420, u * 120, .5); S.sfx('chain', { vol: .6, dur: .5 });
        S.at(P.fast ? 750 : 1050, function () {
          var inn = gs.filter(function (g) { return g.pts > 0; }).sort(function (a, b) { return a.pts - b.pts || b.lv - a.lv; }), out = gs.filter(function (g) { return g.pts <= 0; }).sort(function (a, b) { return b.lv - a.lv; });
          // the ones that missed let go, land hard, and hop back to where they came from
          out.forEach(function (g, k) { S.at(k * 90, function () {
            var b = g.b, p = P.players[g.i]; b.held = false; if (g.load) rg.unload(g.load); if (g.link) g.link.drop(); b.el.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, 'shock'); S.sfx('down', { vol: .22, rate: 1.4 }); b.fall({ floor: b.P0.y, vx: -(b.vphi || 0) * b.sz * .4, vy: -u * 20, vr: (k % 2 ? 1 : -1) * 90, bounce: .3 });
            S.at(330, function () { S.sfx('thump', { vol: .9, rate: .8 + k * .04 }); S.shake(.5); S.burst(b.x, b.P0.y, { shape: 'fur', color: DUST, n: 10, speed: 24, size: .9, dir: -1.57, spread: 2.6 }); });
            S.at(620, function () { S.sfx('chain', { vol: .35, dur: .25 }); b.tr = 0; b.toss(function () { return b.P0; }, { T: .34, spin: 0, land: .1, hit: function () { S.sfx('plop', { vol: .4 }); b.cord.drop(); G[g.i].classList.add('home'); b.el.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, 'sad'); if (g.pts < 0) chip(g); } }); });
          }); });
          inn.forEach(function (g, k) { S.at(240 + k * pay, function () {
            var b = g.b, p = P.players[g.i], full = g.tier === 'spot', near = full || g.tier === 'close'; if (full) hits++;
            b.el.querySelector('.wo-sn').innerHTML = A.char(p.look, p.color, full ? 'win' : 'happy'); b.el.classList.add('t-' + g.tier); b.vs += full ? 5 : 2; b.vphi += (k % 2 ? 1 : -1) * (full ? 5 : 2.4);
            if (near && gold) gold.send(1, 0, 420, { color: p.color, r: 1.4 }, function () { S.sfx('coin', { vol: .3, rate: 1.5 + k * .04 }); var m = S.mid(who.firstChild); S.burst(m.x, m.y, { shape: 'star', color: ['#ffc021'], n: 4, speed: 20, size: .6 }); });
            b.cord.send(1, 0, 380, { color: full ? '#fff' : p.color, r: full ? 1.9 : 1.4 }, function () { chip(g); });
          }); });
          S.at(240 + inn.length * pay + 620, function () {
            if (P.pts) { setMood(who, P.players[P.by], 'win'); var b = el('b', { class: 'wo-pts', text: '+' + fmt(P.pts) }); who.appendChild(b); S.anim(b, [{ transform: 'translate(-50%,80%) scale(.2)' }, { transform: 'translate(-50%,0)' }], { duration: 700, easing: CouchJuice.spring(.4, 2) }); S.sfx('chime'); hopEl(S, who, 50); if (gold) gold.pluck(-u * 260, 0, .5); } else { setMood(who, P.players[P.by], 'sad'); S.sfx('womp', { vol: .7 }); if (gold) gold.snap(.4); }
            H.say(say(hits ? 'bull' : gs.some(function (g) { return g.tier === 'close'; }) ? 'close' : 'lost')); if (hits) { S.sfx('cheer', { vol: .7, dur: 1.6 }); S.burst(q.x, q.y, { color: CONF, n: 60, speed: 74, dir: -1.57, spread: 1.9 }); }
          });
        });
      });
      // what it was worth, at the player's own name
      function chip(g) {
        var box = G[g.i]; if (!box) return; var b = el('b', { class: 'wo-pts' + (g.pts < 0 ? ' dn' : ''), text: (g.pts > 0 ? '+' : '−') + fmt(Math.abs(g.pts)) }); box.appendChild(b); box.classList.add('paid');
        S.anim(b, [{ transform: 'translate(-50%,60%) scale(.2)' }, { transform: 'translate(-50%,0)' }], { duration: 760, easing: CouchJuice.spring(.34, 2.4) }); S.anim(box.children[1], [{ transform: 'translateY(26%) scale(1.14,.8)' }, { transform: 'none' }], { duration: 700, easing: CouchJuice.spring(.3, 2.6), fill: 'none' });
        S.sfx(g.pts > 0 ? 'coin' : 'womp', { vol: g.pts > 0 ? .5 : .3, rate: .9 + Math.min(1, Math.abs(g.pts) / 2000) }); var m = S.mid(b); if (g.pts > 0) S.burst(m.x, m.y, { shape: 'star', color: CONF, n: g.tier === 'spot' ? 12 : 5, speed: 26, size: .7, dir: -1.57, spread: 2.2 });
      }
    }
    return { lay: function () { rg.lay(); }, poke: function (i) { hopEl(S, i === P.by ? who : F[i] ? F[i].el : G[i]); },
      update: function (P) {
        if (P.phase !== 'reveal') P.guessers.forEach(function (i) { var g = G[i]; if (!g) return; var on = P.locked.indexOf(i) >= 0; if (on && !g.classList.contains('lk')) { g.classList.add('lk'); if (P.big.indexOf(i) >= 0) g.classList.add('bigf'); S.sfx(P.big.indexOf(i) >= 0 ? 'gong' : 'clank', { vol: .4 }); hopEl(S, g, 40); } setMood(g, P.players[i], on ? 'smug' : 'think'); });
        if (st !== P.phase) { st = P.phase; n.classList.toggle('asking', st === 'guess'); if (st === 'guess') guess(); if (st === 'reveal') S.at(80, function () { reveal(P); }); }
      } };
  };

  // ── The scores: a row of high strikers ──
  SC.scores = function (n, P, S) {
    shop(n, P.round); n.classList.add('wo-scores'); var ps = P.players.filter(function (p) { return !p.left; }), now = ps.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; }), was = ps.slice().sort(function (a, b) { return b.was - a.was || a.i - b.i; }), top = Math.max(1, now[0].score), R = {};
    var row = el('div', { class: 'wo-hs', style: { '--n': ps.length } }); n.appendChild(row); var H = host(S, n, 'up');
    was.forEach(function (p, k) { var r = R[p.i] = el('div', { class: 'hs', style: { '--k': k, '--c': p.color, '--h': (p.was / top).toFixed(3) } }, [el('div', { class: 'hs-bell', html: '<svg viewBox="0 0 40 30"><path d="M6 24C6 4 34 4 34 24z" fill="#ffd23f" stroke="#1d1a3a" stroke-width="3.4" stroke-linejoin="round"/><path d="M2 25h36" stroke="#1d1a3a" stroke-width="4" stroke-linecap="round"/></svg>' }), el('div', { class: 'hs-pole' }, [el('i')]), el('div', { class: 'hs-up' }, [flea(p, 'idle', { name: false }), el('b', { text: fmt(p.was) })]), el('div', { class: 'hs-nm', style: { '--l': p.name.length } }, [el('span', { text: p.name })])]); row.appendChild(r); S.anim(r, [{ transform: 'translateY(110%)' }, { transform: 'translateY(-4%)', offset: .7 }, { transform: 'none' }], { duration: 480, delay: k * 60, fill: 'backwards' }); });
    S.at(900, function () { S.sfx('roll', { dur: .8, vol: .6 }); });
    S.at(1700, function () { S.sfx('thump'); S.shake(1); S.sfx('up', { at: 60 }); ps.forEach(function (p) { var r = R[p.i]; r.style.setProperty('--h', (p.score / top).toFixed(3)); S.count(r.querySelector('.hs-up b'), p.was, p.score, 1100); }); S.at(1000, function () { var r = R[now[0].i]; r.classList.add('ring'); S.sfx('ding'); S.sfx('ding', { at: 160 }); S.sfx('ding', { at: 320 }); r.querySelector('.wo-sn').innerHTML = A.char(now[0].look, now[0].color, 'win'); var m = S.mid(r.firstChild); S.burst(m.x, m.y, { shape: 'star', color: CONF, n: 30, speed: 50 }); }); });
    S.at(3500, function () { S.sfx('zip'); now.forEach(function (p, k) { R[p.i].style.setProperty('--k', k); }); H.say(say('scores')); });
    return { poke: function (i) { if (R[i]) hopEl(S, R[i].querySelector('.wo-fl'), 70); } };
  };

  // ── Top flea ──
  var AW = { spot: 'Bullseye', clue: 'Best clues', big: 'Big flea', lost: 'Lost flea' }, AWM = { spot: 'win', clue: 'happy', big: 'smug', lost: 'shock' };
  SC.crown = SC.over = function (n, P, S) {
    shop(n, 3); n.classList.add('wo-crown'); var ps = P.players, w = P.order.filter(function (i) { return P.place[i] === 1; }), rest = P.order.filter(function (i) { return P.place[i] > 1 && !ps[i].left; });
    var ttl = letters(w.length > 1 ? 'Top fleas!' : 'Top flea!', 'ttl'), pod = el('div', { class: 'wo-pod', style: { '--w': w.length } }), nm = el('div', { class: 'wo-wn' }, [el('b', { text: w.map(function (i) { return ps[i].name; }).join(' & ') }), el('span', { text: fmt(ps[w[0]].score) })]), aw = el('div', { class: 'wo-aw' });
    n.appendChild(el('div', { class: 'wo-beams' })); n.appendChild(ttl); w.forEach(function (i) { pod.appendChild(flea(ps[i], 'win', { name: false, o: { crown: 1 } })); }); n.appendChild(pod); n.appendChild(nm); n.appendChild(aw);
    var d = spot(S, n), ride = el('div', { class: 'wo-ride cr' }); d.el.appendChild(ride); d.mood('bliss'); d.cls('joy', true); var H = host(S, n, 'up'), G = {};
    rest.forEach(function (i, k) { var g = G[i] = flea(ps[i], 'happy'); g.appendChild(el('i', { class: 'pl', text: Couch.ord(P.place[i]) })); ride.appendChild(g); S.anim(g.firstChild, [{ transform: 'translateY(-100vh) rotate(-500deg)' }, { transform: 'translateY(8%) scale(1.2,.7)', offset: .82 }, { transform: 'none' }], { duration: 640, delay: 3200 + k * 140 }); S.at(3740 + k * 140, function () { S.sfx('spring', { vol: .4, rate: 1.4 - k * .05 }); }); });
    function place() { var m = rest.length, tall = S.tall(), rows = tall ? Math.ceil(m / 4) : 1, per = Math.ceil(m / rows) || 1; ride.style.setProperty('--n', tall ? per : Math.max(6, m)); rest.forEach(function (i, k) { var r = Math.floor(k / per), q = Math.min(per, m - r * per), v = q === 1 ? 50 : 3 + 94 * (k % per + .5) / q; Object.assign(G[i].style, d.at(v)); G[i].style.setProperty('--lv', r); G[i].style.setProperty('--row', m > 8 && !tall ? k % 2 : 0); }); }
    dropIn(S, ttl, 1500, 'stamp'); S.sfx('roll', { dur: 1.3 }); S.anim(pod, [{ transform: 'translateY(-110vh)' }, { transform: 'translateY(4%) scale(1.1,.86)', offset: .7 }, { transform: 'none' }], { duration: 900, delay: 700 });
    S.at(1340, function () { S.sfx('crash', { vol: .6 }); S.sfx('tada'); S.sfx('cheer', { at: 300, dur: 3 }); S.shake(2); rain(); }); S.at(2500, function () { S.sfx('howl', { vol: .8 }); d.cls('nod', true); });
    function rain() { var u = S.u(), m = S.mid(pod); [-1, 1].forEach(function (k) { S.burst(m.x + k * u * 44, m.y + u * 24, { color: CONF, n: 70, speed: 100, dir: -1.57 - k * .35, spread: .7, life: 2.6, g: 46, size: .8 }); }); }
    S.anim(nm, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 420, delay: 2300 }); S.at(2700, function () { H.say(say('crown'), 6000); });
    P.awards.forEach(function (a, k) { var p = ps[a.i], e = el('div', { class: 'wo-crd' }, [el('div', { class: 'f', html: A.char(p.look, p.color, AWM[a.id]) }), el('small', { text: AW[a.id] }), el('b', { text: p.name })]); aw.appendChild(e); S.anim(e, [{ transform: 'translateX(-130%) rotate(-30deg)' }, { transform: 'none' }], { duration: 480, delay: 5000 + k * 900 }); S.at(5100 + k * 900, function () { S.sfx('slap'); S.sfx('coin', { at: 200 }); }); });
    S.at(5200, function f() { rain(); S.sfx('clap', { vol: .4 }); S.at(3600, f); });
    return { lay: function () { if (d.lay()) d.el.appendChild(ride); place(); }, poke: poker(S, n) };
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
  function qOf(t, c) { return el('p', { class: 'cp-q' + (c ? ' ' + c : ''), text: t }); }
  // Spot, across a phone: his two ends named, with the itch marked (o.spot), or a flea to drag to where it might be (o.drag)
  function scale(n, y, o) {
    var W = 58, s = o.s || .52, D = A.dog(W, s), box = el('div', { class: 'sp-sc' + (o.drag ? ' drag' : ''), style: { aspectRatio: W + '/' + (D.h - (o.crop || 0)).toFixed(1) } }), v = o.v == null ? 50 : o.v;
    var ends = el('div', { class: 'sp-ends' }, [el('span', { text: y.a }), o.spot != null ? el('div', { class: 'sp-bar', 'aria-hidden': 'true' }, [el('i', { style: { left: o.spot + '%' } })]) : null, el('span', { text: y.b })]); n.appendChild(ends); box.innerHTML = D.svg; n.appendChild(box); var svg = box.firstChild; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (D.h - (o.crop || 0)).toFixed(1));
    var m = el('div', { class: o.drag ? 'sp-fl' : 'sp-pin', html: o.drag ? A.char(y.me.look, y.me.color, 'happy') : '<i></i><svg viewBox="0 0 40 60"><path d="M20 58C8 40 2 32 2 20a18 18 0 0 1 36 0c0 12-6 20-18 38z" fill="#e8283f" stroke="#1d1a3a" stroke-width="3.400" stroke-linejoin="round"/><circle cx="20" cy="20" r="8.500" fill="#fff1cf" stroke="#1d1a3a" stroke-width="3"/></svg>' }); box.appendChild(m); svg.classList.add('is-itch'); svg.classList.remove('is-idle');
    var H = D.h - (o.crop || 0); function put(q) { v = Math.max(0, Math.min(100, q)); m.style.left = D.x(v) / W * 100 + '%'; m.style.top = D.y(v) / H * 100 + '%'; if (o.drag) box.setAttribute('aria-valuenow', Math.round(v)); }
    put(o.spot != null ? o.spot : v);
    if (o.drag) {
      box.setAttribute('role', 'slider'); box.setAttribute('tabindex', '0'); box.setAttribute('aria-valuemin', 0); box.setAttribute('aria-valuemax', 100); box.setAttribute('aria-label', 'Where on Spot, from ' + y.a + ' to ' + y.b); var on = false, lastT = -1;
      var mv = function (e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; put((x - D.x0) / (D.x1 - D.x0) * 100); var k = Math.round(v / 5); if (k !== lastT) { lastT = k; Kit.haptic('light'); } o.drag(v, false); };
      box.addEventListener('pointerdown', function (e) { on = true; m.classList.add('up'); try { box.setPointerCapture(e.pointerId); } catch (x) {} mv(e); }); box.addEventListener('pointermove', function (e) { if (on) mv(e); });
      ['pointerup', 'pointercancel'].forEach(function (t) { box.addEventListener(t, function () { if (!on) return; on = false; m.classList.remove('up'); Kit.sfx('pop'); o.drag(v, true); }); });
      box.addEventListener('keydown', function (e) { var d = { ArrowLeft: -2, ArrowRight: 2, ArrowDown: -10, ArrowUp: 10 }[e.key]; if (d) { e.preventDefault(); put(v + d); o.drag(v, true); } }); box.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    }
    return { box: box, val: function () { return v; }, flea: m };
  }
  var PADS = {
    write: function (n, y, H) { n.classList.add('sp'); n.appendChild(qOf(y.ask)); scale(n, y, { spot: y.spot, s: .46, crop: 0 }); var w = H.write(n, { max: y.max, ph: 'A clue for that spot', draft: y.draft, onDraft: function (t) { H.send({ t: 'draft', a: t }); }, done: function (t) { setTimeout(function () { H.send({ t: 'ans', a: t }); }, 260); } }); return { timeUp: w.timeUp }; },
    draw: function (n, y, H) { n.classList.add('sp', 'sp-draw'); var top = el('div', { class: 'sp-head' }); n.appendChild(top); if (y.ask) top.appendChild(qOf(y.ask, 'sm')); scale(top, y, { spot: y.spot, s: .4, crop: 0 }); var s = H.sheet(n, { label: 'Hang it up', done: function (t) { H.send({ t: 'art', s: t }); } }); return { timeUp: s.hand }; },
    guess: function (n, y, H) {
      n.classList.add('sp', 'sp-guess'); var big = !!(y.g && y.g.big), moved = false, sent = false;
      n.appendChild(y.text ? el('div', { class: 'sp-clue' }, [y.ask ? el('small', { text: y.ask }) : null, el('b', { text: y.text })]) : el('div', { class: 'sp-clue pic' }, [y.ask ? el('small', { text: y.ask }) : null]));
      if (y.art && y.mode !== 'tv') { var s = Couch.artOf(y.art); if (s) n.querySelector('.sp-clue').appendChild(Couch.art(s, {})); else n.querySelector('.sp-clue').remove(); } else if (!y.text) { if (y.ask) n.querySelector('.sp-clue').classList.remove('pic'); else n.querySelector('.sp-clue').remove(); }
      var sc = scale(n, y, { s: .52, v: 50, drag: function (v, end) { if (!moved) { moved = true; go.disabled = false; sc.box.classList.add('mv'); } if (end) H.send({ t: 'draft', v: v, big: big }); } });
      var bt = el('button', { type: 'button', class: 'sp-big', role: 'switch', 'aria-checked': 'false', onclick: function () { big = !big; bt.classList.toggle('on', big); bt.setAttribute('aria-checked', big); sc.flea.classList.toggle('big', big); Kit.haptic('medium'); Kit.sfx(big ? 'good' : 'tap'); if (moved) H.send({ t: 'draft', v: sc.val(), big: big }); } }, [el('span', { class: 'f', html: A.char(y.me.look, y.me.color, 'smug') }), el('span', { class: 't' }, [el('b', { text: 'Confident' }), el('span', { html: '<i class="up">+' + fmt(1000 * y.x) + '</i><i class="dn">−' + fmt(500 * y.x) + '</i>' })])]);
      var go = el('button', { type: 'button', class: 'cp-go', disabled: true, html: Kit.icon('check') + '<span>Hop on</span>', onclick: function () { if (sent) return; sent = true; go.disabled = true; Kit.haptic('success'); Kit.sfx('pop'); sc.flea.classList.add('hop'); setTimeout(function () { H.send({ t: 'guess', v: sc.val(), big: big }); }, 260); } });
      n.appendChild(el('div', { class: 'cp-row' }, [bt, go])); return { timeUp: function () { if (!sent && moved) H.send({ t: 'draft', v: sc.val(), big: big }); } };
    }
  };

  // ── What is kept ──
  function seenAll() { try { return JSON.parse(localStorage.getItem('weighoff_seen') || '{}'); } catch (e) { return {}; } }
  function keep(k, l) { if (window.__KIT_DEMO || !l || !l.length) return; try { var s = seenAll(), D = window.WEIGH_DATA, max = { w: D.write.length, r: D.draw.length, t: D.things.length }[k]; s[k] = (s[k] || []).filter(function (x) { return l.indexOf(x) < 0; }).concat(l).slice(-Math.floor(max * .75)); localStorage.setItem('weighoff_seen', JSON.stringify(s)); } catch (e) {} }
  function record(G) {
    var r = C.ranks(G), ps = G.players, W = r.order.filter(function (i) { return r.place[i] === 1; }), aw = window.WeighCore.awards(G), hl = [], best = null;
    G.log.forEach(function (c) { c.g.split(',').filter(Boolean).forEach(function (g) { var a = g.split(':'), d = Math.abs(a[1] - c.s); if (!best || d < best.d) best = { d: d, i: +a[0], c: c }; }); });
    if (best && best.d <= 4) hl.push(ps[best.i].name + ' landed right on ' + ps[best.c.i].name + '’s spot between ' + best.c.a + ' and ' + best.c.b);
    aw.forEach(function (a) { var m = ps[a.i].name; hl.push(a.id === 'spot' ? m + ' hit the spot ' + (a.n === 1 ? 'once' : a.n + ' times') : a.id === 'clue' ? m + '’s clues brought ' + a.n + ' fleas close' : a.id === 'big' ? m + ' won ' + (a.n === 1 ? 'a big flea bet' : a.n + ' big flea bets') : m + ' was usually at the wrong end of the dog'); });
    return { players: ps.map(function (p, i) { return { name: p.name, score: p.score, color: p.color, cpu: p.cpu, place: r.place[i] }; }).filter(function (p, i) { return !ps[i].left || p.score > 0; }), winner: W.map(function (i) { return ps[i].name; }).join(' and '), rounds: 3, highlights: hl.slice(0, 4),
      detail: { names: ps.map(function (p) { return p.name; }), looks: ps.map(function (p) { return p.look; }), cols: ps.map(function (p) { return p.color; }), log: G.log.slice(-26) },
      rank: r.order.filter(function (i) { return !ps[i].left || ps[i].score > 0; }).map(function (i) { return { name: ps[i].name, score: ps[i].score, color: ps[i].color, cpu: ps[i].cpu, place: r.place[i] }; }), sub: fmt(ps[W[0]].score) + ' points' };
  }
  var RULES = '<p class="goal">Spot is a very long dog with one very itchy spot. One player knows where it is and gives a clue. Everyone else sends a flea to find it.</p>' +
    '<h3>Joining</h3><ul><li>Tap <b>Play on the TV</b> on the device that will show the game. Point your phone’s camera at the code, or type the four letters at ' + location.host + '/join.</li><li>3 to 12 players. Computer players fill the empty seats.</li><li>The first person in starts the show.</li></ul>' +
    '<h3>The scale</h3><p>Every clue is about a scale, from Spot’s nose to his tail, with ten notches between them. If the nose is <b>Heavenly</b> and the tail is <b>Run!</b>, a smell near the nose should be lovely, and one in the middle should be so-so.</p>' +
    '<h3>Three rounds</h3><ul><li><b>Say it</b>: write one answer that belongs at your spot.</li><li><b>Draw it</b>: draw one that belongs there.</li><li><b>Mash it</b>: the nose and the tail are two different things. Draw one thing that’s as much of each as your spot says. Everything scores double.</li></ul>' +
    '<h3>Scoring</h3><ul><li>Right on the spot: <b>1,000</b>. One notch off: <b>500</b>. Two notches off: <b>200</b>.</li><li><b>Confident</b>: bet on your guess. <b>1,000 more</b> if you’re on the spot or one notch off, and <b>500 less</b> if you miss by more.</li><li>Good clues pay too: up to <b>1,000</b>, for the share of the fleas that land within a notch of your spot.</li></ul>' +
    '<h3>Winning</h3><p>The highest score after three rounds is top flea.</p>';

  window.WeighShow = { say: SAY, scale: scale, def: {
    id: 'weighoff', page: 'weighoff', core: window.WeighCore, looks: A.looks, colors: ['#ffc72c', '#22b8ad', '#ff7ab8', '#8fd14f', '#4aa3ff', '#ff9838', '#b07cff', '#f7e9c6', '#7be0c3', '#c98f5a', '#ffffff', '#ff7d6b'],
    char: A.char, logo: A.logo, edge: '#177f86', scenes: SC, pads: PADS, wipe: wipe, wipes: function (P, prev) { return prev.phase !== 'lobby' || P.phase === 'ready'; },
    waits: { ready: 1, make: 1, guess: 1 }, hurry: { guess: 1 }, secret: { write: 1, draw: 1 },
    music: function (P) { return { lobby: 'ts_lobby', ready: 'ts_lobby', make: 'ts_make', show: 'ts_make', guess: 'ts_guess', scores: 'ts_lobby', crown: 'ts_win', over: 'ts_win' }[P.phase] || null; },
    options: [{ id: 'timer', label: 'Clue time', value: '1', choices: [['1', 'Normal', '75 seconds to write a clue and 100 seconds to draw one.'], ['slow', 'Twice as long', 'For younger players and careful artists.'], ['0', 'No timer', 'The show waits until everyone is done.']] }],
    rules: RULES, seenIn: function (G) { var s = seenAll(); G.seenW = s.w || []; G.seenR = s.r || []; G.seenT = s.t || []; }, seen: function (G) { if (G.phase === 'make') { if (G.kind === 'write') keep('w', G.newW); else if (G.kind === 'draw') keep('r', G.newR); else keep('t', G.newT); } }, record: record
  } };
})();
