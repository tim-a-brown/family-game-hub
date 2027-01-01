// Wisecrackers: the show. Every scene draws from the public state (WiseCore.pub) on the couch stage (couch.js, Stage).
// The look is a box of crackers: flat inks, sunbursts, a Nutrition Facts panel for the scores and a pot of fondue for the end.
(function () {
  'use strict';
  var el = Kit.el, esc = Kit.esc, A = window.WiseArt, C = window.CouchCore, fmt = Couch.fmt;
  var CHEESE = ['#fcca58', '#ffe284', '#f2b440'], CRUMB = ['#f7cc78', '#e5a755', '#ffe4a6', '#b97637'], PARTY = ['#fcca58', '#e65d47', '#2ba298', '#fff3d6', '#fb8abd'];
  // The Big Cheese. What he says is in couch/lines.js; S.say(key) picks a line, plays it, and shows it here
  function host(S, box, mood) {
    var h = el('div', { class: 'wc-host' }, [el('div', { class: 'wc-bc', html: A.cheese(mood || 'idle') }), el('div', { class: 'wc-say' }, [el('span')])]), b = h.lastChild, k = 0; box.appendChild(h);
    S.host(function (txt, ms, pose) {
      var n = ++k; b.firstChild.textContent = txt; b.style.setProperty('--lw', Math.max.apply(0, txt.split(/[\s-]+/).map(function (w) { return w.length; }))); b.classList.add('on'); box.classList.add('tk'); S.bubble(b); h.firstChild.innerHTML = A.cheese(pose || 'talk'); h.classList.add('talk'); if (!S.calm) b.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' }); S.sfx('pop', { vol: .3, rate: .7 });
      S.at(ms, function () { if (k === n) { h.classList.remove('talk'); h.firstChild.innerHTML = A.cheese('idle'); } }); S.at(ms + 900, function () { if (k === n) { b.classList.remove('on'); box.classList.remove('tk'); } });
    });
    return { el: h, say: S.say };
  }
  // two long names next to each other need the two rows sooner
  function longish(l) { return l.some(function (p, k) { return k && p.name.length + l[k - 1].name.length > 15; }); }
  // A player standing somewhere on the show: jumps when that player taps their phone
  function guy(p, mood, o) {
    o = o || {}; var g = el('div', { class: 'wc-guy' + (p.gone ? ' zz' : '') + (o.cls ? ' ' + o.cls : ''), 'data-i': p.i, style: { '--c': p.color } }, [el('div', { class: 'wc-sn', html: A.char(p.look, p.color, p.gone ? 'sleep' : mood || 'idle', o.o) }), o.name === false ? null : el('b', { style: { '--l': p.name.length }, text: p.name })]);
    g.mood = mood || 'idle'; return g;
  }
  function setMood(g, p, m, o) { if (!g) return; var w = p.gone ? 'sleep' : m; g.classList.toggle('zz', !!p.gone); if (g.mood === w) return; g.mood = w; g.firstChild.innerHTML = A.char(p.look, p.color, w, o); }
  function hopEl(S, g, h) { if (!g) return; S.sfx('boing', { vol: .5, rate: .8 + Math.random() * .7 }); S.anim(g.firstChild, [{ transform: 'none' }, { transform: 'translateY(8%) scale(1.16,.8)', offset: .16 }, { transform: 'translateY(-' + (h || 55) + '%) scale(.9,1.12) rotate(' + (Math.random() * 40 - 20) + 'deg)', offset: .5 }, { transform: 'translateY(5%) scale(1.14,.84)', offset: .84 }, { transform: 'none' }], { duration: 560, easing: 'ease-in-out', fill: 'none' }); }
  function poker(S, root) { return function (i) { hopEl(S, root.querySelector('.wc-guy[data-i="' + i + '"]')); }; }
  function letters(t, cls) { return el('div', { class: 'wc-big ' + (cls || ''), 'aria-label': t }, t.split('').map(function (ch, i) { return el('span', { style: { '--i': i }, 'aria-hidden': 'true', text: ch === ' ' ? '\u00a0' : ch }); })); }
  function slam(S, e, d) { S.anim(e, [{ transform: 'scale(3.4) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.86) rotate(3deg)', opacity: 1, offset: .55 }, { transform: 'scale(1.06) rotate(-1deg)', offset: .78 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: d || 0 }); S.at((d || 0) + 270, function () { S.sfx('stamp'); S.shake(.9); }); }
  // whoever stands beside a landing bounces a little too
  function jolt(S, box, g, k) { if (!g || S.calm) return; var l = [].slice.call(box.children), i = l.indexOf(g), y = S.mid(g).y, hh = S.mid(g).h; l.forEach(function (e, j) { var d = Math.abs(j - i); if (!d || d > 3 || !e.firstChild || Math.abs(S.mid(e).y - y) > hh * .6) return; S.anim(e.firstChild, [{ transform: 'none' }, { transform: 'translateY(-' + ((k || 17) - d * 4) + '%) rotate(' + (j < i ? -6 : 6) + 'deg)' }, { transform: 'scale(1.06,.93)', offset: .8 }, { transform: 'none' }], { duration: 340, delay: d * 50, easing: 'ease-out', fill: 'none' }); }); }
  // the Big Cheese throws his hat up and catches it on his head
  function hatToss(S, n) { var h = n.querySelector('.wc-bc .bc-h'); if (!h || S.calm || n.classList.contains('tk')) return; S.anim(h, [{ transform: 'none', easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: 'translateY(-46px) rotate(200deg)', offset: .5, easing: 'cubic-bezier(.5,0,.8,.3)' }, { transform: 'translateY(5px) rotate(360deg)', offset: .9 }, { transform: 'rotate(360deg)' }], { duration: 900, fill: 'none' }); S.sfx('swish', { vol: .3, rate: 1.3 }); S.at(810, function () { S.sfx('tock', { vol: .3 }); }); }
  // one little star of light on something shiny (or a few)
  function glint(S, x, y, k, w) { S.burst(x, y, { shape: 'glint', color: '#fff', n: k || 1, speed: k > 1 ? 9 : 0, g: 0, w: w || 0, h: (w || 0) * .5, size: 1.5, life: .7 }); }
  function steam(S, x, y, w, k) { S.burst(x, y, { shape: 'puff', color: ['#fff', '#fffaf0'], n: k || 6, speed: 14, w: w, size: 2, dir: -1.57, spread: .5, g: -9, drag: .8, life: 1 }); }
  function phoneTag(S) { var c = S.code(); return c && S.role === 'tv' ? el('div', { class: 'wc-tag', html: '<div class="q">' + Couch.qr(c) + '</div><b>' + esc(c) + '</b>' }) : null; }

  var SC = {};
  // ── The door: the code to scan, and everybody who has come in ──
  SC.lobby = function (n, P, S) {
    n.classList.add('wc-lobby', 'sun');
    var q = el('div', { class: 'wc-q', html: P.code ? Couch.qr(P.code) : '' }), tiles = el('div', { class: 'wc-code', 'aria-label': 'The code is ' + P.code }, String(P.code || '').split('').map(function (x) { return el('i', { text: x }); }));
    var left = el('div', { class: 'wc-door' }, [el('div', { class: 'wc-logo', html: A.logo() }), el('div', { class: 'wc-scan' }, [q, el('div', { class: 'wc-scan2' }, [el('span', { class: 'ph', html: PHONE }), tiles])]), Couch.addr()]);
    var shelf = el('div', { class: 'wc-shelf' }), side = el('div', { class: 'wc-room' }, [shelf]); n.appendChild(left); n.appendChild(side);
    var H = host(S, n), had = {}, first = true, here = 0;
    S.at(1500, function f() { H.say('lobby', { filler: 1 }); S.at(17000 + Math.random() * 8000, f); });
    if (!S.calm) [].forEach.call(n.querySelectorAll('.lg'), function (g, i) { S.anim(g, [{ transform: 'translateY(-160px) rotate(-30deg)', opacity: 0 }, { transform: 'translateY(8px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 120 + i * 70 }); S.at(420 + i * 70, function () { S.sfx('crunch', { vol: .35, rate: .8 + i * .07 }); }); });
    S.antics(function () { return [].map.call(shelf.children, function (g) { return g.firstChild; }); }, { odds: .2, act: function () { hatToss(S, n); } });
    return {
      poke: poker(S, shelf),
      update: function (P) {
        var ps = P.players, cap = ps.filter(function (p) { return !p.cpu && !p.gone; })[0], key = {};
        ps.forEach(function (p) { key[p.name + p.color] = 1; });
        Object.keys(had).forEach(function (k) { if (!key[k]) { var g = had[k]; delete had[k]; S.sfx('swish'); var a = S.anim(g, [{ transform: 'none', opacity: 1 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: 260 }); g.classList.add('go'); setTimeout(function () { g.remove(); S.even(shelf); }, 280); } });
        shelf.style.setProperty('--n', Math.max(1, ps.length)); shelf.classList.toggle('full', ps.length > (S.node.classList.contains('boxy') || S.tall() ? 6 : 8));
        ps.forEach(function (p, i) {
          var k = p.name + p.color, g = had[k];
          if (!g) { g = had[k] = guy(p, 'happy', { cls: p.cpu ? 'bot' : '' }); var wt = Couch.wit(p); if (wt) g.appendChild(wt); shelf.appendChild(g); S.anim(g, [{ transform: 'translateY(-90vh) rotate(-200deg)' }, { transform: 'translateY(0) scale(1.2,.7)', offset: .62 }, { transform: 'translateY(-14%) scale(.94,1.08)', offset: .8 }, { transform: 'none' }], { duration: 760, delay: i * 40, easing: 'cubic-bezier(.4,0,.6,1)' }); S.at(460 + i * 40, function () { S.sfx(p.cpu ? 'tock' : 'crunch', { vol: .7 }); var m = S.mid(g); S.burst(m.x, m.y + m.h * .3, { shape: 'crumb', color: CRUMB, n: 9, speed: 22, size: .6, dir: -1.57, spread: 2.4 }); if (!first) jolt(S, shelf, g); }); S.at(1300, function () { setMood(g, p, 'idle'); }); }
          else { if (g.dataset.l !== p.look + '') { g.firstChild.innerHTML = A.char(p.look, p.color, 'happy'); g.mood = 'happy'; if (g.dataset.l) S.sfx('pop'); } setMood(g, p, 'idle'); }
          g.dataset.l = p.look; g.dataset.i = p.i; g.classList.toggle('cap', p === cap);
        });
        S.even(shelf); var ppl = ps.filter(function (p) { return !p.cpu; }).length; if (!first && ppl > here) S.at(500, function () { H.say('join'); }); here = ppl; first = false;
      }
    };
  };
  var PHONE = '<svg viewBox="0 0 40 60" aria-hidden="true"><rect x="4" y="3" width="32" height="54" rx="7" fill="#43262b"/><rect x="8" y="9" width="24" height="38" rx="2" fill="#fff3d6"/><g class="ln" stroke="#e65d47" stroke-width="3.4" stroke-linecap="round"><path d="M12 18h16"/><path d="M12 26h12"/><path d="M12 34h15"/></g><circle cx="20" cy="52" r="2.4" fill="#fff3d6"/></svg>';

  // ── Get ready: the toaster fills up with players as they say they're ready, and pops when everybody is in. Before the
  // last round it is a diving board over the fondue instead ──
  var KL = '#43262b', NK = window.CouchInk(KL), sd = NK.solid;
  function toaster(q, dk) { return '<svg viewBox="0 0 420 210" aria-hidden="true"><path d="M44 196h52v14H44zM324 196h52v14h-52z" fill="' + KL + '"/>' + sd('M20 200V84C20 40 48 14 94 14H326C372 14 400 40 400 84V200Q400 204 396 204H24Q20 204 20 200z', q, dk, '<path d="M0 150H420V210H0z" fill="' + dk + '" opacity=".35"/><path d="M64 60C72 44 84 38 104 38H190" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".55"/>', 16, 9, 1) +
    '<rect x="62" y="4" width="296" height="26" rx="13" fill="' + KL + '"/><rect x="74" y="11" width="272" height="10" rx="5" fill="#8a4a3c"/><rect class="ht" x="74" y="11" width="272" height="10" rx="5" fill="#ff9d60"/>' + NK.c(210, 118, 38, '#fffaf0', NK.sw(8)) + '<g fill="' + KL + '"><circle cx="210" cy="92" r="3.600"/><circle cx="236" cy="118" r="3.600"/><circle cx="184" cy="118" r="3.600"/></g><path class="nd" d="M210 118v-19" fill="none" stroke="#e65d47" stroke-width="8" stroke-linecap="round"/>' + NK.c(210, 118, 5, KL, '') + '<g class="lv">' + sd('M388 82H410Q416 82 416 88V108Q416 114 410 114H388z', '#fed96d', '#e4a745', null, 5, 7) + '</g></svg>'; }
  var POT = '<path d="M10 58C-22 50-22 92 16 88M410 58C442 50 442 92 404 88" fill="none" stroke="' + KL + '" stroke-width="20.4" stroke-linecap="round"/><path d="M10 58C-22 50-22 92 16 88M410 58C442 50 442 92 404 88" fill="none" stroke="#b1733e" stroke-width="11" stroke-linecap="round"/>' + sd('M8 28H412L390 146C384 176 360 192 330 192H90C60 192 36 176 30 146z', '#f06c55', '#ac4332', '<path d="M52 96L62 140C66 156 76 164 92 166" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".45"/>', 15, 8, 1) +
    '<ellipse cx="210" cy="30" rx="204" ry="25" fill="#fccc54"' + NK.sw(8) + '/><path d="M70 47C70 66 72 92 84 92S98 70 108 70 118 128 131 128 144 74 154 56" fill="#fccc54"' + NK.sw(8) + '/><path d="M296 54C300 70 300 98 312 98S326 66 330 48" fill="#fccc54"' + NK.sw(8) + '/><ellipse cx="210" cy="31" rx="194" ry="17" fill="#fccc54"/><path d="M60 26Q120 12 210 12" fill="none" stroke="#ffeca4" stroke-width="7" stroke-linecap="round"/><g class="bb" fill="#ffe284" stroke="' + KL + '" stroke-width="3.4"><circle cx="150" cy="30" r="9"/><circle cx="240" cy="33" r="13"/></g>';
  var BOARD = '<svg viewBox="-20 -20 460 230" aria-hidden="true"><g transform="translate(206 98) scale(.56)">' + POT + '</g><g stroke="#43262b" stroke-width="4.76" stroke-linejoin="round" stroke-linecap="round"><path d="M20 210V20M70 210V20M20 70h50M20 120h50M20 170h50" fill="none" stroke-width="10"/><rect x="-10" y="-4" width="282" height="20" rx="8" fill="#2ba298"/></g></svg>';
  // What to do, acted out: the Big Cheese points at each picture with his cane while he says it
  var CK = '<path d="M4 4h40v28H4z" fill="#f7cc78"/><path d="M12 14h24M12 22h16" fill="none" stroke-width="4"/>';
  var HOW = {
    1: ['<g transform="translate(20 8) scale(1.42)">' + PHONE.replace(/<\/?svg[^>]*>/g, '') + '</g><g class="hp"><path d="M72 40l13-3 8 40-6 12-9-9z" fill="#fcca58"/></g>', '<g class="h1"><g transform="translate(2 32) rotate(-6)">' + CK + '</g></g><g class="h2"><g transform="translate(50 32) rotate(6)">' + CK + '</g></g><g class="h3"><path d="M50 14v12M34 18l5 9M66 18l-5 9" fill="none" stroke="#e65d47" stroke-width="6"/></g>', '<g transform="translate(26 42) scale(1.08)">' + CK + '</g><g class="h4"><g transform="translate(6 6) scale(.62)">' + IN(A.slice()) + '</g></g><g class="h5"><g transform="translate(58 10) scale(.62)">' + IN(A.slice()) + '</g></g>'],
    3: ['<g transform="translate(14 8) scale(1.5)">' + '<path d="M2 6h46v26H28l-8 9v-9H2z" fill="#fff"/><path d="M11 16h28M11 24h17" fill="none" stroke="#e65d47" stroke-width="4"/></g>', '<g transform="translate(24 62) scale(1.14)">' + CK + '</g>' + [0, 1, 2, 3].map(function (i) { return '<g class="h6" style="--k:' + i + '"><g transform="translate(' + [31, 25, 33, 27][i] + ' ' + [42, 29, 16, 3][i] + ') scale(.68)">' + IN(A.slice()) + '</g></g>'; }).join('')]
  }; HOW[2] = HOW[1];
  function IN(x) { return x.replace(/<\/?svg[^>]*>/g, ''); }
  function sticker(h) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#43262b" stroke-width="2.99" stroke-linejoin="round" stroke-linecap="round">' + h + '</g></svg>'; }
  // (which picture goes with which of the lines)
  var SHOWS = { 1: [0, 1, 2], 2: [0, 2], 3: [0, 1, 1] };
  SC.ready = function (n, P, S) {
    var R = P.dip ? 3 : P.round;
    n.classList.add('wc-ready', 'sun', 'r' + R);
    var ttl = letters(P.dip ? 'The Big Dip' : 'Round ' + P.round, 'ttl'), x2 = P.x > 1 ? el('div', { class: 'wc-x2' }, [el('b', { text: '×2' })]) : null;
    var how = el('div', { class: 'wc-how', html: HOW[R].map(function (x, i) { return '<i style="--k:' + i + '">' + sticker(x) + '</i>'; }).join('') });
    var stage = el('div', { class: 'wc-rs' }), tray = el('div', { class: 'wc-tray' }), prop = el('div', { class: 'wc-prop', html: P.dip ? BOARD : R === 2 ? toaster('#f06c55', '#ac4332') : toaster('#45bdb3', '#278982') }), top = el('div', { class: 'wc-in' });
    stage.appendChild(top); stage.appendChild(prop); n.appendChild(ttl); if (x2) n.appendChild(x2); n.appendChild(how); n.appendChild(stage); n.appendChild(tray);
    var H = host(S, n), G = {}, inn = {}, gone = false, last = 0, live = P.players.filter(function (p) { return !p.left; });
    live.forEach(function (p) { var g = G[p.i] = guy(p, 'sleep'); tray.appendChild(g); }); tray.classList.toggle('two', live.length > (S.tall() ? 5 : 6) || !S.tall() && longish(live));
    n.style.setProperty('--n', Math.max(5, live.length)); S.even(tray);
    [].forEach.call(ttl.children, function (c, i) { S.anim(c, [{ transform: 'translateY(-160%) rotate(' + (i % 2 ? 60 : -60) + 'deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 160 + i * 55, easing: CouchJuice.spring(.4, 2.4) }); S.at(300 + i * 55, function () { S.sfx('slap', { vol: .5, rate: .8 + i * .06 }); }); });
    [].forEach.call(how.children, function (h, i) { S.anim(h, [{ transform: 'translateX(60vw) rotate(260deg)' }, { transform: 'none' }], { duration: 620, delay: 900 + i * 240 }); S.at(1200 + i * 240, function () { S.sfx('pop', { rate: .8 + i * .2 }); }); });
    if (x2) { slam(S, x2, 1150); S.at(1450, function () { var m = S.mid(x2); S.burst(m.x, m.y, { shape: 'star', color: CHEESE, n: 22, speed: 40 }); }); }
    S.anim(prop, [{ transform: 'translateY(130%)' }, { transform: 'none' }], { duration: 1200, delay: 380, easing: CouchJuice.spring(.42, 2.2) }); S.at(640, function () { S.sfx('stamp', { vol: .7 }); });
    S.at(900, function () { H.say('r' + R); });
    S.at(3000, function () { S.tell('tell' + R, SHOWS[R].length, function (k) { if (gone) return false; [].forEach.call(how.children, function (h, i) { h.classList.toggle('on', i === SHOWS[R][k]); }); how.classList.add('told'); S.sfx('pop', { vol: .5 }); S.anim(how.children[SHOWS[R][k]], [{ transform: 'scale(1.25) rotate(8deg)' }, { transform: 'none' }], { duration: 900, easing: CouchJuice.spring(.3, 3), fill: 'none' }); }); });
    function jump(p) {
      var g = G[p.i]; if (!g || inn[p.i]) return; inn[p.i] = 1; var a = S.mid(g.firstChild), c = guy(p, 'happy', { name: false, o: null }); top.appendChild(c); top.style.setProperty('--m', Math.max(3, top.children.length)); g.classList.add('off');
      var b = S.mid(c.firstChild), dx = a.x - b.x, dy = a.y - b.y;
      S.sfx('spring', { vol: .6, rate: .8 + Math.random() * .5 });
      S.anim(c, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.2,.7)' }, { transform: 'translate(' + dx * .5 + 'px,' + (Math.min(dy, 0) - S.u() * 26) + 'px) rotate(' + (dx > 0 ? -200 : 200) + 'deg)', offset: .5 }, { transform: 'translate(0,0) rotate(' + (dx > 0 ? -360 : 360) + 'deg) scale(1.2,.75)', offset: .86 }, { transform: 'rotate(' + (dx > 0 ? -360 : 360) + 'deg)' }], { duration: 680, easing: 'linear' });
      S.at(600, function () { S.sfx(P.dip ? 'boing' : 'crunch', { vol: .6 }); var k = top.children.length / live.length, lv = prop.querySelector('.lv'); prop.style.setProperty('--q', k.toFixed(2)); if (lv) S.anim(lv, [{ transform: 'translateY(46px)' }, { transform: 'translateY(30px)', offset: .3 }, { transform: 'translateY(50px)', offset: .7 }, { transform: 'translateY(46px)' }], { duration: 320, fill: 'none' }); S.anim(prop, [{ transform: 'scale(1.03,.95)' }, { transform: 'none' }], { duration: 700, easing: CouchJuice.spring(.3, 3), fill: 'none' }); var m = S.mid(c); S.burst(m.x, m.y + m.h * .4, { shape: 'crumb', color: CRUMB, n: 8, speed: 18, size: .5, dir: -1.57, spread: 2.6 }); });
    }
    S.antics(function () { return [].map.call(top.children, function (g) { return g.firstChild; }); }, { gap: 1800 });
    return {
      poke: function (i) { hopEl(S, top.querySelector('.wc-guy[data-i="' + i + '"]') || tray.querySelector('.wc-guy[data-i="' + i + '"]')); },
      update: function (P) {
        P.players.forEach(function (p) { if (G[p.i]) G[p.i].classList.toggle('zz', !!p.gone); });
        P.ready.forEach(function (i, k) { var p = P.players[i]; if (p) { var w = 500 + k * 60; if (!inn[i] && !gone) last = Math.max(last, Date.now() + w + 720); S.at(w, function () { jump(p); }); } });
        if (!gone && live.every(function (p) { return P.ready.indexOf(p.i) >= 0 || P.players[p.i].gone; })) {
          gone = true;
          S.at(Math.max(900, last - Date.now()), function () { // everybody is in: down goes the lever
            n.classList.add('pop'); if (!P.dip) { var q = S.mid(prop); steam(S, q.x, q.t + q.h * .05, q.w * .6, 14); S.burst(q.x, q.t, { shape: 'crumb', color: CRUMB, n: 34, speed: 58, w: q.w * .6, dir: -1.57, spread: 1.2, size: .8 }); } S.sfx(P.dip ? 'splat' : 'ding', { rate: 1.2 }); S.sfx('spring', { at: 60 }); S.anim(prop, [{ transform: 'scale(.94,1.1)' }, { transform: 'none' }], { duration: 900, easing: CouchJuice.spring(.25, 3.4), fill: 'none' });
            [].forEach.call(top.children, function (c, k) { S.anim(c, P.dip ? [{ transform: 'none' }, { transform: 'translateY(-60%) rotate(-20deg)', offset: .3 }, { transform: 'translate(' + (S.u() * (24 - k * 3)) + 'px,' + S.u() * 60 + 'px) rotate(420deg)' }] : [{ transform: 'none' }, { transform: 'translateY(-' + S.u() * 80 + 'px) rotate(' + (k % 2 ? 500 : -500) + 'deg)' }], { duration: 700, delay: k * 45, easing: P.dip ? 'cubic-bezier(.5,0,.8,.6)' : 'cubic-bezier(.2,.6,.4,1)' }); });
          });
        }
      }
    };
  };

  // ── Everybody is writing: a row of crackers at the counter with their notebooks, and an egg timer ──
  var TICKET = '<svg viewBox="0 0 44 56" aria-hidden="true"><path d="M4 3h36v46l-6-4-6 5-6-5-6 5-6-5-6 4z" fill="#fff" stroke="#43262b" stroke-width="3" stroke-linejoin="round"/><path d="M11 13h22M11 21h16M11 29h20" fill="none" stroke="#e65d47" stroke-width="3.4" stroke-linecap="round"/></svg>';
  SC.write = function (n, P, S) {
    n.classList.add('wc-write', P.dip ? 'r3' : 'r' + P.round, 'tiles');
    var row = el('div', { class: 'wc-counter' }), t = el('div', { class: 'wc-egg' }); n.appendChild(el('div', { class: 'wc-wtop' }, [el('span', { class: 'ph', html: PHONE }), el('h2', { text: P.dip ? 'One setup for everybody!' : 'Punchlines, please!' })]));
    n.appendChild(t); S.clock(t); n.appendChild(row); var tag = phoneTag(S); if (tag) n.appendChild(tag);
    var H = host(S, n), G = {}, dn = {}, live = P.players.filter(function (p) { return P.todo[p.i]; }); n.style.setProperty('--n', Math.max(4, live.length)); n.classList.toggle('two', live.length > 6);
    live.forEach(function (p, k) { var g = G[p.i] = guy(p, 'think'), pips = el('div', { class: 'wc-pips' }); for (var i = 0; i < P.todo[p.i][1]; i++) pips.appendChild(el('i')); g.appendChild(pips); row.appendChild(g); S.anim(g, [{ transform: 'translateY(120%)' }, { transform: 'translateY(-8%)', offset: .7 }, { transform: 'none' }], { duration: 480, delay: 100 + k * 70 }); });
    S.even(row); S.antics(function () { return live.map(function (p) { return G[p.i].classList.contains('done') ? G[p.i].firstChild : null; }); }, { gap: 3400 }); S.at(900, function () { H.say('go'); }); S.at(28000, function f() { H.say('nag', { filler: 1 }); S.at(34000 + Math.random() * 16000, f); });
    return { poke: poker(S, row), update: function (P) {
      live.forEach(function (p0) {
        var p = P.players[p0.i], g = G[p.i], d = P.todo[p.i], was = dn[p.i] || 0; if (!g || !d) return;
        [].forEach.call(g.querySelectorAll('.wc-pips i'), function (x, k) { x.classList.toggle('on', k < d[0]); });
        if (d[0] > was) { dn[p.i] = d[0]; S.sfx('ding', { vol: .5, rate: 1 + d[0] * .12 }); hopEl(S, g, 40); S.at(40, function () { var m = S.mid(g); if (!S.calm) S.fling(n, TICKET, '', { x: m.x + m.w * .2, y: m.t + m.h * .2 }, { x: m.x + (m.x < S.node.clientWidth / 2 ? 1 : -1) * S.u() * 16, y: -S.u() * 8 }, { w: S.u() * (S.tall() ? 4.6 : 6.6), T: 820, spin: m.x < S.node.clientWidth / 2 ? 380 : -380, up: S.u() * 4 }); glint(S, m.r || m.x + m.w * .3, m.t + m.h * .1, 2, S.u() * 5); S.burst(m.x, m.t, { shape: 'crumb', color: CRUMB, n: 12, speed: 26, dir: -1.57, spread: 1.8 }); }); }
        setMood(g, p, d[0] >= d[1] ? 'smug' : 'think'); g.classList.toggle('done', d[0] >= d[1]);
      });
    } };
  };

  // ── Two crackers meet: the setup, the two punchlines, the cheese, and who wrote what. The crackers are bodies on springs,
  // and every slice that is thrown at one stays tied to whoever threw it by a string of melted cheese ──
  // ("life-size" stays in one piece)
  function whole(t) { return t.split(/(\S+-\S+)/).map(function (x, k) { return k % 2 && x.length < 13 ? el('span', { style: { 'white-space': 'nowrap' }, text: x }) : document.createTextNode(x); }); }
  function butter(S, c) { if (c.querySelector('.ck-btr')) return;
    // (it lands between the name and the points, and stays away where those leave it no room)
    var R = S.mid(c), nm = c.querySelector('.ck-by b'), pc = c.querySelector('.ck-pc.on'), k = c.offsetWidth / R.w, l = nm ? (S.mid(nm).l + S.mid(nm).w - R.l) * k : 0, rr = pc ? (S.mid(pc).l - R.l) * k : c.offsetWidth * .96, w = Math.min(S.u() * 13, c.offsetWidth * .3, (rr - l) * .84); if (w < S.u() * (S.tall() ? 4 : 6.5)) return;
    var e = el('i', { class: 'ck-btr', style: { left: (l + rr) / 2 + 'px', width: w + 'px' }, html: A.butter() }); c.appendChild(e); S.anim(e, [{ transform: 'translateY(-70vh) rotate(-50deg)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.5,0,1,.7)' }); S.at(S.calm ? 0 : 420, function () { c.classList.add('btr'); S.sfx('plop', { vol: .5 }); S.anim(e, [{ transform: 'scale(1.25,.6)' }, { transform: 'none' }], { duration: 800, easing: CouchJuice.spring(.3, 3), fill: 'none' }); var m = S.mid(e); S.burst(m.x, m.y, { shape: 'drop', color: ['#ffd95c', '#fff0a8'], n: 9, speed: 22, size: .6, dir: -1.57, spread: 2 }); steam(S, m.x, m.t, m.w * .6, 4); }); S.at(1300, function () { var m = S.mid(e); glint(S, m.x - m.w * .1, m.t + m.h * .2, 2, m.w * .5); }); }
  function cracker(S, text, side, store) {
    var bg = el('div', { class: 'ck-b' }), t = el('span', { class: 'ck-t' }, whole(text || '')), c = el('div', { class: 'wc-ck ' + side + (text ? '' : ' none') }, [bg, el('div', { class: 'ck-w' }, [t]), store ? el('div', { class: 'ck-store', html: BAR }) : null, el('div', { class: 'ck-sl' }), el('div', { class: 'ck-by' }), el('b', { class: 'ck-pc' })]);
    c.lay = function () { var w = c.clientWidth, h = c.clientHeight; if (c.broke) return; if (w && (bg._w !== w || bg._h !== h)) { bg._w = w; bg._h = h; bg.innerHTML = text ? A.crackerBg(w, h) : '<div class="plate"></div>'; } };
    return c;
  }
  // where a cracker's middle is when it is still
  function seat(S, c) { var p = c.parentNode, l = c.offsetLeft + p.offsetLeft, t = c.offsetTop + p.offsetTop; return { x: l + c.offsetWidth / 2, y: t + c.offsetHeight / 2, w: c.offsetWidth, h: c.offsetHeight }; }
  // a point on it wherever it is now: fx, fy from its middle, in halves of its size
  function onIt(c, b, fx, fy) { var R = c._seat, a = b.r * Math.PI / 180, z = b.z, x = fx * R.w / 2 * z, y = fy * R.h / 2 * z; return { x: R.x + b.x + x * Math.cos(a) - y * Math.sin(a), y: R.y + b.y + x * Math.sin(a) + y * Math.cos(a) }; }
  // Breaks: the cracker comes apart along cracks through a middle that is never quite the middle, and the pieces fall, bounce and lie there
  function shatter(S, W, c, b, dir) {
    var bg = c.querySelector('.ck-b'), html = bg.innerHTML, R = c._seat, m = onIt(c, b, 0, 0), u = S.u(), mx = 40 + Math.random() * 20, my = 42 + Math.random() * 16, rim = [[0, 0], [30, 0], [68, 0], [100, 0], [100, 46], [100, 100], [64, 100], [28, 100], [0, 100], [0, 52]], n = rim.length; c.broke = true; c.classList.add('smash');
    S.burst(m.x, m.y, { shape: 'crumb', color: CRUMB, n: 80, speed: 62, w: R.w * .8, h: R.h * .7, size: 1.4, life: 1.5 }); if (S.calm) return; bg.innerHTML = ''; S.at(2100, function () { [].forEach.call(bg.children, function (e, i) { e.style.setProperty('--z', i); }); bg.classList.add('swept'); });
    rim.forEach(function (p, i) {
      var q = rim[(i + 1) % n], jx = (p[0] + q[0]) / 2 * .5 + mx * .5 + (Math.random() - .5) * 10, jy = (p[1] + q[1]) / 2 * .5 + my * .5 + (Math.random() - .5) * 10, cx = (p[0] + q[0] + mx) / 3, cy = (p[1] + q[1] + my) / 3;
      [[p, [jx, jy], [mx, my]], [p, q, [jx, jy]], [q, [mx, my], [jx, jy]]].forEach(function (t, k) {
        if (k === 2 && i % 2) return; var pts = k === 0 && i % 2 ? [p, [jx, jy], q, [mx, my]] : t, low = Math.max.apply(null, pts.map(function (z) { return z[1]; })), e = el('div', { class: 'shard', html: html, style: { 'clip-path': 'polygon(' + pts.map(function (z) { return z[0].toFixed(1) + '% ' + z[1].toFixed(1) + '%'; }).join(',') + ')', 'transform-origin': cx + '% ' + cy + '%' } }); bg.appendChild(e);
        W.hold(e).fall({ vx: ((cx - 50) * 1.1 + (dir || 0) * 34 + (Math.random() - .5) * 26) * u, vy: -(18 + Math.random() * 46) * u, vr: (Math.random() - .5) * 620, floor: S.node.clientHeight - (R.y + b.y - R.h / 2 + R.h * low / 100) - u * (1 + Math.random() * 4), bounce: .34 });
      });
    });
  }
  var BAR = '<svg viewBox="0 0 70 50" aria-hidden="true"><rect x="2" y="2" width="66" height="46" rx="5" fill="#fff" stroke="#43262b" stroke-width="2.04"/><path d="M10 9v22M15 9v22M18 9v22M24 9v22M27 9v22M33 9v22M39 9v22M42 9v22M48 9v22M52 9v22M59 9v22" stroke="#43262b" stroke-width="1.63"/><text x="35" y="44" text-anchor="middle" font-size="12" font-family="WiseT" font-weight="900" fill="#e65d47">½ price</text></svg>';
  SC.match = SC.vote = SC.tally = function (n, P, S) {
    n.classList.add('wc-match', 'r' + P.round, 'sun', 'slow');
    var q = el('span', { text: P.q }), top = el('div', { class: 'wc-setup' }, [q]), L = cracker(S, P.a[0], 'l', P.store[0]), R = cracker(S, P.a[1], 'r', P.store[1]), mid = el('div', { class: 'wc-duel' }, [L, R]);
    var foot = el('div', { class: 'wc-foot' }), t = el('div', { class: 'wc-egg sm' }), num = el('div', { class: 'wc-num', style: { '--c': P.n[1] > 7 ? 2 : 1 }, html: C.range(P.n[1]).map(function (k) { return '<i' + (k < P.n[0] ? ' class="on"' : '') + '></i>'; }).join('') });
    n.appendChild(top); n.appendChild(mid); n.appendChild(foot); n.appendChild(t); n.appendChild(num); S.clock(t);
    var W = S.world(n, { z: 9, ink: '#43262b' }), H = host(S, n), G = {}, st = '', two = [L, R], B = [], stuck = [], on = [[], []];
    S.fit(q, 6.6, 3, { px: 6, py: 2.4, box: top });
    function lay() { two.forEach(function (c) { c.lay(); c._seat = seat(S, c); }); stuck.forEach(function (x) { x.el.style.setProperty('--jw', sz() + 'px'); }); }
    function sz() { return S.u() * (S.tall() ? 6 : S.node.classList.contains('short') ? 7 : 9.4); }
    two.forEach(function (c) { if (c.querySelector('.ck-t').textContent) S.fit(c.querySelector('.ck-t'), 7.8, 2.6, { box: c.querySelector('.ck-w') }); });
    // How many votes there are to come, and how many are in: a slice each, and never whose. Anybody who isn't voting is one of the
    // two who wrote these, so a row of faces would give it away (Tim, 2026-12-31: "it removes mystery on whose answers we're voting on")
    var bal = P.voters.map(function (i, k) { var e = el('i', { class: 'wc-bal', html: A.slice() }); foot.appendChild(e); return e; }), cast = 0; n.style.setProperty('--v', Math.max(5, bal.length)); foot.classList.add('bal');
    lay(); var u0 = S.u(); two.forEach(function (c, s) { var b = B[s] = W.hold(c, { k: 170, c: 13, kr: 150, cr: 9 }); b.tr = s ? 1.6 : -1.6; b.mr = 7; });   // (they rock when a slice lands, never far enough to lean over what is beside them)
    S.anim(top, [{ transform: 'translateY(-160%) rotate(-5deg)' }, { transform: 'none' }], { duration: 1000, easing: CouchJuice.spring(.45, 2.2) }); S.sfx('whoosh');
    var late = P.phase !== 'match', d1 = late ? 40 : 900 + Math.min(2600, P.q.length * 34), d2 = late ? 140 : d1 + 600 + Math.min(2200, (P.a[0] || '').length * 34);
    // each one pops up like toast and lands with all its weight
    two.forEach(function (c, s) { var b = B[s], k = s ? 1 : -1; b.at(k * u0 * 34, Math.max(u0 * 95, S.node.clientHeight * 1.05)); b.r = k * 60; S.at(s ? d2 : d1, function () { S.sfx('spring', { vol: .7, rate: 1.1 }); b.toss(function () { return { x: 0, y: 0 }; }, { T: .6, spin: -k * 420 + k * 1.6 - k * 60, land: .32, hit: function () { b.vs = -5; b.vy = u0 * 60; S.sfx('crunch'); S.shake(1); var m = c._seat; S.burst(m.x, m.y + m.h * .42, { shape: 'crumb', color: CRUMB, n: 26, speed: 36, w: m.w * .8, dir: -1.57, spread: 2.8 }); if (B[1 - s].mode === 'spring') B[1 - s].kick(-k * u0 * 16, 0, -k * 26, 0); } }); }); });
    if (!late) S.at(200, function () { if (P.miss) H.say('missed'); H.say(P.n[0] === P.n[1] && P.n[1] > 2 && !P.miss ? 'last' : 'next'); });
    function tally(P) {
      n.classList.add('tallied'); var sum = P.v[0].length + P.v[1].length, d = 250, u = S.u();
      if (P.jinx) {
        S.sfx('roll', { dur: .7 }); S.at(500, function () { S.sfx('zip'); B[0].stiff(190, 5).to(L._seat.w * .54 + u * 2, 0); B[1].stiff(190, 5).to(-R._seat.w * .54 - u * 2, 0); B[0].tr = 9; B[1].tr = -9; });
        S.at(680, function () { S.sfx('crumble'); S.sfx('gong'); S.shake(2.6); shatter(S, W, L, B[0], -1); shatter(S, W, R, B[1], 1); var j = letters('Jinx!', 'jinx'); n.appendChild(j); slam(S, j, 60); H.say('jinx', { cut: 1 }); });
        S.at(1900, function () { by(P); }); return;
      }
      if (P.walk !== null) { by(P); H.say(P.miss ? 'walk' : ['walk', 'missed']); B[P.walk].kick(0, -u * 60, 0, 5); S.at(500, function () { pts(P); S.sfx('tada'); }); return; }
      bal.slice(P.voted.length).forEach(function (e) { e.classList.add('zz'); });
      // the slices go over one at a time, quicker and quicker
      var all = []; P.v.forEach(function (l, s) { l.forEach(function (i) { all.push([i, s]); }); }); all = C.shuffle(all); var gap = Math.min(360, 2500 / Math.max(1, all.length)), cnt = [0, 0];
      all.forEach(function (v, k) { var slot = cnt[v[1]]++; S.at(d + k * gap, function () { fly(P, v[0], v[1], k, slot, P.v[v[1]].length); }); });
      var end = d + all.length * gap + 560;
      S.at(end, function () {
        if (!sum) { H.say('none'); S.sfx('womp'); by(P); return; }
        two.forEach(function (c, s) { var pc = c.querySelector('.ck-pc'); pc.classList.add('on'); var v = Math.round(P.v[s].length / sum * 100), t0 = performance.now(); (function f(t) { var k = Math.min(1, (t - t0) / 600); pc.textContent = Math.round(v * k) + '%'; if (k < 1 && pc.isConnected && !S.calm) requestAnimationFrame(f); else pc.textContent = v + '%'; })(t0); });
        S.sfx('roll', { dur: .6, vol: .7 });
      });
      S.at(end + 800, function () {
        if (!sum) return; var w = P.v[0].length === P.v[1].length ? -1 : P.v[0].length > P.v[1].length ? 0 : 1, m;
        by(P); pts(P);
        if (P.sweep !== null) {
          S.sfx('crumble'); S.shake(2.4); shatter(S, W, two[1 - P.sweep], B[1 - P.sweep], P.sweep ? -1 : 1); S.sfx('gasp', { at: 100 }); B[P.sweep].kick(0, -u * 90, 0, 7); S.at(1500, function () { pat(two[P.sweep]); });
          S.at(650, function () { var b = el('div', { class: 'wc-tc ' + (P.sweep ? 'l' : 'r') }, (window.WISE_DATA.calls[P.call || 0]).split('|').map(function (t) { return letters(t, 'crumble'); })); var R0 = two[1 - P.sweep]._seat, top0 = R0.y - R0.h / 2 + u * (S.tall() ? 3.4 : 5); Object.assign(b.style, { left: R0.x - R0.w / 2 + 'px', width: R0.w + 'px', right: 'auto', top: top0 + 'px', height: R0.y + R0.h / 2 - top0 + 'px' }); n.appendChild(b); [].forEach.call(b.querySelectorAll('span'), function (c, i) { S.anim(c, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'none' }], { duration: 700, delay: i * 34, easing: CouchJuice.spring(.35, 2.2) }); }); S.sfx('tada'); S.sfx('cheer', { at: 200, dur: 1.8, vol: .8 }); H.say('sweep'); m = two[P.sweep]._seat; S.burst(m.x, m.y, { shape: 'star', color: CHEESE, n: 40, speed: 60 }); });
        } else if (w >= 0) {
          // the winner's slices jump for joy one after another; the loser's droop
          two[w].classList.add('won'); two[1 - w].classList.add('lost'); S.at(1300, function () { pat(two[w]); }); S.at(420, function () { split(two[1 - w], w ? -1 : 1); }); S.sfx('tada', { vol: .8 }); S.sfx('clap', { at: 200, vol: .7 }); m = two[w]._seat; S.burst(m.x, m.y - m.h * .4, { shape: 'confetti', color: PARTY, n: 40, speed: 60, dir: -1.57, spread: 2 });
          on[w].forEach(function (b, k) { S.at(k * 70, function () { b.vs = 6; b.kick(0, 0, (k % 2 ? 1 : -1) * 240, 0); S.burst(b.x, b.y - sz() * .6, { shape: 'star', color: ['#fff5ba'], n: 4, speed: 22, size: .6 }); S.sfx('coin', { vol: .35, rate: 1 + k * .06 }); }); });
          on[1 - w].forEach(function (b, k) { S.at(220 + k * 90, function () { b.tr += k % 2 ? 34 : -34; b.kick(0, u * 30, 0, -3); S.sfx('pop', { vol: .35, rate: .6 }); }); }); B[1 - w].tr = w ? -4.5 : 4.5; B[1 - w].to(0, u * 2.4); W.wake(); (function bob(k) { if (k > 5) return; B[w].kick(0, -u * 34, (k % 2 ? 1 : -1) * 34, 3); S.at(460, function () { bob(k + 1); }); })(0);
          var nap = P.voters.some(function (i) { return P.voted.indexOf(i) < 0 && !P.players[i].gone; }); H.say(nap && Math.random() < .5 ? 'missed' : Math.abs(P.v[0].length - P.v[1].length) < 2 && sum > 2 ? 'close' : 'win');
        } else { S.sfx('ding'); H.say('tie'); }
      });
    }
    function fly(P, i, s, k, slot, m) {
      var g = bal[k], p = P.players[i], u = S.u(), c = two[s], z = Math.min(sz(), c._seat.w * .98 / m), n = on[s], fx = 0, tilt = Math.random() * 26 - 13;
      var hand = g ? S.mid(g) : { x: c._seat.x, y: S.node.clientHeight, h: 0 }, from = { x: hand.x, y: hand.y - hand.h * .3 }, at = function () { fx = (slot - (n.length - 1) / 2) * Math.min(z * 2.1 / c._seat.w, 1.7 / n.length); var q = onIt(c, B[s], fx, 1); return { x: q.x, y: q.y + z * .5 }; };
      var sl = el('div', { class: 'wc-sl', html: A.slice() + '<span>' + A.char(p.look, p.color, 'happy') + '</span>' }), b = W.body(sl, { x: from.x, y: from.y + z * .4, w: z, k: 900, c: 46, kr: 300, cr: 14 }); sl.style.zIndex = 10; stuck.push(b); b.tr = tilt;
      var cord = W.cord({ a: function () { return from; }, b: function () { return { x: b.x, y: b.y - z * .45 }; }, w: u * (S.tall() ? 1.5 : 2.4), color: '#fcca58', kind: 'cheese', slack: 1.05, damp: .985, L0: Math.hypot(c._seat.x - from.x, c._seat.y - from.y) * .55 });
      S.sfx('swish', { vol: .5, rate: 1 + k * .05 }); if (g) g.classList.add('thrown');
      b.toss(at, { T: .46, spin: (s ? 1 : -1) * 360 + tilt, land: .05, hit: function () { b.vs = -8; B[s].ty += u * .16; B[s].kick((s ? 1 : -1) * u * 12, u * 30, (s ? 1 : -1) * (fx + .2) * -70, -1.4); S.sfx('slap', { rate: .9 + k * .07 }); S.burst(b.x, b.y - z / 2, { shape: 'drop', color: CHEESE, n: 7, speed: 22, size: .55 }); var cs = c._seat; S.burst(cs.x + (Math.random() - .5) * cs.w * .7, cs.y + cs.h * .48, { shape: 'crumb', color: CRUMB, n: 4, speed: 12, size: .7, dir: 1.57, spread: 1 }); cord.pluck(0, u * 160, .6); S.at(S.tall() ? 90 : 320, function () { cord.snap(.6); }); } }); on[s].push(b);
    }
    // butter for the winner; the other one cracks at the corner and sheds a few crumbs
    function pat(c) { butter(S, c); }
    function split(c, d) { var e = el('i', { class: 'ck-crk ' + (d < 0 ? 'l' : 'r'), html: A.crack() }), R = c._seat; c.appendChild(e); S.sfx('crunch', { vol: .4, rate: .7 }); S.burst(R.x + d * R.w * .44, R.y + R.h * .46, { shape: 'crumb', color: CRUMB, n: 12, speed: 24, size: .9, dir: 1.57 - d * .5, spread: 1.4 }); }
    function by(P) { stuck.forEach(function (b, k) { S.at(260 + k * 45, function () { b.el.classList.add('named'); S.anim(b.el.querySelector('span'), [{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'none' }], { duration: 420, easing: CouchJuice.spring(.4, 2.2) }); }); }); two.forEach(function (c, s) { var p = P.players[P.by[s]], b = c.querySelector('.ck-by'), w = P.pts[s] > P.pts[1 - s]; b.appendChild(guy(p, P.jinx ? 'shock' : w ? 'win' : 'sad')); S.anim(b.firstChild, [{ transform: 'translateY(90%) scale(.6)' }, { transform: 'none' }], { duration: 900, delay: s * 90, easing: CouchJuice.spring(.36, 2.4) }); }); S.sfx('boing', { vol: .6 }); }
    function pts(P) { two.forEach(function (c, s) { if (!P.pts[s]) return; var b = c.querySelector('.ck-pc'), out = S.anim(b, [{ transform: 'perspective(30em) rotateX(0)' }, { transform: 'perspective(30em) rotateX(-90deg) scale(1.15)' }], { duration: 140, easing: 'ease-in' }); S.at(140, function () { b.classList.add('pts'); if (out) out.cancel(); S.count(b, 0, P.pts[s], 800, '+'); S.at(760, function () { var m = S.mid(b); glint(S, m.x, m.y, 2, m.w); S.anim(b, [{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 500, easing: CouchJuice.spring(.3, 2.4), fill: 'none' }); }); S.anim(b, [{ transform: 'perspective(30em) rotateX(90deg) scale(1.5)' }, { transform: 'none' }], { duration: 900, easing: CouchJuice.spring(.34, 2.4) }); }); }); S.sfx('coin'); }
    return { lay: lay, poke: poker(S, n), update: function (P) {
      if (P.phase !== 'tally') while (cast < P.voted.length && cast < bal.length) { bal[cast].classList.add('in'); S.anim(bal[cast], [{ transform: 'translateY(-90%) rotate(-50deg) scale(1.3)' }, { transform: 'none' }], { duration: 420, easing: CouchJuice.spring(.4, 2.2) }); S.sfx('pop', { vol: .6, rate: 1 + cast * .04 }); cast++; }
      if (st !== P.phase) { st = P.phase; n.classList.toggle('voting', st === 'vote'); if (st === 'vote') { S.sfx('chime'); if (Math.random() < .5) H.say('vote', { filler: 1 }); } if (st === 'tally') S.at(60, function () { tally(P); }); }
    } };
  };

  // ── The scores, as a Nutrition Facts label ──
  SC.scores = function (n, P, S) {
    n.classList.add('wc-scores', 'tiles', 'r' + P.round);
    var ps = P.players.filter(function (p) { return !p.left; }), now = ps.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; }), was = ps.slice().sort(function (a, b) { return b.was - a.was || a.i - b.i; }), top = Math.max(1, now[0].score);
    var rows = el('div', { class: 'nf-rows', style: { '--n': ps.length } }), lab = el('div', { class: 'wc-nf' }, [el('h2', { text: 'Nutrition Facts' }), el('div', { class: 'nf-s' }, [el('span', { text: 'Serving size' }), el('b', { text: ps.length + ' wise crackers' })]), el('div', { class: 'nf-c' }, [el('span', { text: 'Points per serving' }), el('small', { text: '% daily cheese' })]), rows]);
    n.appendChild(lab); var H = host(S, n, 'up'), R = {}, sum = now.reduce(function (a, p) { return a + p.score; }, 0) || 1;
    was.forEach(function (p, k) { var r = R[p.i] = el('div', { class: 'nf-r', style: { '--k': k, '--c': p.color } }, [el('div', { class: 'nf-f', html: A.char(p.look, p.color, 'idle', k === 0 && p.was > 0 ? { hat: 1 } : null) }), el('b', { text: p.name }), el('span', { class: 'nf-p', text: fmt(p.was) }), el('span', { class: 'nf-d', text: '' }), el('i', { class: 'nf-bar' })]); r.dataset.i = p.i; rows.appendChild(r); });
    S.anim(lab, [{ transform: 'translateY(110%) rotate(9deg)' }, { transform: 'translateY(-2%) rotate(-3deg)', offset: .7 }, { transform: 'rotate(-1.5deg)' }], { duration: 620 }); S.sfx('whoosh'); S.at(400, function () { S.sfx('slap'); });
    S.at(1200, function () { ps.forEach(function (p) { S.count(R[p.i].querySelector('.nf-p'), p.was, p.score, 1300); R[p.i].querySelector('.nf-d').textContent = Math.round(p.score / sum * 100) + '%'; R[p.i].classList.add('on'); R[p.i].style.setProperty('--w', (p.score / top).toFixed(3)); }); S.sfx('roll', { dur: 1.3, vol: .6 }); });
    // the hat goes to whoever leads: when that is somebody new, it sails over to them
    var old = was[0].was > 0 ? was[0] : null, lead = now[0], face = function (p, m, h) { R[p.i].querySelector('.nf-f').innerHTML = A.char(p.look, p.color, m, h ? { hat: 1 } : null); };
    S.antics(function () { return ps.map(function (p) { return R[p.i].querySelector('.nf-f'); }); }, { gap: 3600 });
    S.at(2700, function () { var mv = false; now.forEach(function (p, k) { if (R[p.i].style.getPropertyValue('--k') !== String(k)) mv = true; R[p.i].style.setProperty('--k', k); R[p.i].classList.toggle('top', k === 0); }); S.sfx(mv ? 'zip' : 'pop'); now.forEach(function (p, k) { if (k < was.indexOf(p)) S.at(560 + k * 90, function () { var f = R[p.i].querySelector('.nf-f'), m = S.mid(f); S.anim(f, [{ transform: 'none' }, { transform: 'translateY(-18%) scale(.95,1.1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { duration: 420, fill: 'none' }); S.burst(m.x, m.y + m.h * .4, { shape: 'crumb', color: CRUMB, n: 6, speed: 18, size: .6, dir: -1.57, spread: 2.4 }); }); });
      S.at(700, function () { S.sfx('ding'); H.say('scores'); var f = R[lead.i].querySelector('.nf-f'), z = S.mid(f); if (old === lead || S.calm) { face(lead, 'win', 1); return; } var a = old ? S.mid(R[old.i].querySelector('.nf-f')) : { x: z.x, y: -S.u() * 6, h: 0 }; if (old) face(old, 'idle'); S.sfx('swish');
        S.fling(n, A.loose(), '', { x: a.x, y: a.y - a.h * .4 }, { x: z.x, y: z.y - z.h * .4 }, { w: z.w * .62, T: 640, spin: 360, up: old ? S.u() * 9 : 0, hit: function () { face(lead, 'win', 1); S.sfx('tock'); S.anim(f, [{ transform: 'scale(1.18,.8)' }, { transform: 'none' }], { duration: 700, easing: CouchJuice.spring(.3, 2.6), fill: 'none' }); glint(S, z.x, z.t, 2, z.w * .6); } }); }); });
    return { poke: function (i) { var r = R[i]; if (r) { S.sfx('boing', { vol: .4 }); S.anim(r.querySelector('.nf-f'), [{ transform: 'none' }, { transform: 'translateY(-40%) rotate(20deg)' }, { transform: 'none' }], { duration: 400, fill: 'none' }); } } };
  };

  // ── The Big Dip: every answer comes up big on its own, then takes its place on the board. At the end they come off again, worst first ──
  SC.dip = SC.dipvote = SC.dipped = function (n, P, S) {
    n.classList.add('wc-dip', 'r3', 'sun', 'slow'); var N = P.items.length;
    var q = el('span', { text: P.q }), top = el('div', { class: 'wc-setup' }, [q]), grid = el('div', { class: 'wc-grid g' + N }), pot = el('div', { class: 'wc-pot', html: '<svg viewBox="-30 -6 480 206" aria-hidden="true">' + POT + '</svg>' }), foot = el('div', { class: 'wc-foot' }), t = el('div', { class: 'wc-egg sm' });
    n.appendChild(top); n.appendChild(pot); n.appendChild(grid); n.appendChild(foot); n.appendChild(t); S.clock(t); var W = S.world(n, { z: 6, ink: '#43262b' }), H = host(S, n), ck = [], B = [], G = {}, st = '';
    S.fit(q, 5.8, S.tall() ? 2 : 3, { px: 6, py: 2.2, box: top });
    function cols() {   // (whole rows where the count allows; a short last row stands in the middle)
      var c = S.tall() ? (N > 8 || N === 6 ? 3 : N > 3 ? 2 : 1) : N <= 3 ? N : N === 4 ? 2 : N <= 6 || N === 9 ? 3 : 4, left = N % c; grid.style.gridTemplateColumns = 'repeat(' + c * 2 + ',minmax(0,1fr))';
      [].forEach.call(grid.children, function (x, k) { x.style.gridColumn = (left && k === N - left ? c - left + 1 : 'auto') + ' / span 2'; });
    } cols();
    P.items.forEach(function (x, k) { var c = cracker(S, x.a, 'g', x.store); ck.push(c); grid.appendChild(c); }); cols();
    function lay() { cols(); ck.forEach(function (c) { c.lay(); c._seat = seat(S, c); }); }
    ck.forEach(function (c) { S.fit(c.querySelector('.ck-t'), S.tall() ? 5 : N < 5 ? 7.6 : 6, S.tall() ? 1.7 : 2.4, { box: c.querySelector('.ck-w') }); });
    P.players.filter(function (p) { return !p.left; }).forEach(function (p) { var g = G[p.i] = guy(p, 'think', { name: false }); foot.appendChild(g); }); n.style.setProperty('--v', Math.max(5, foot.children.length));
    lay(); S.anim(top, [{ transform: 'translateY(-160%)' }, { transform: 'none' }], { duration: 1000, easing: CouchJuice.spring(.5, 2) }); S.sfx('whoosh');
    var u0 = S.u(), midX = S.node.clientWidth / 2, midY = S.node.clientHeight * (S.tall() ? .5 : .56), big = Math.min(3.2, (S.tall() ? 50 : 104) * u0 / ck[0]._seat.w, 52 * u0 / ck[0]._seat.h);
    ck.forEach(function (c, k) {
      var b = B[k] = W.hold(c, { k: 120, c: 12.5 }), R = c._seat; b.tr = k % 2 ? 1 : -1; b.mr = 10; if (P.phase !== 'dip') { b.at(0, u0 * 90); S.at(60 + k * 60, function () { b.to(0, 0); }); return; }
      b.at(midX - R.x, S.node.clientHeight * 1.3); b.z = b.tz = big; b.r = k % 2 ? 40 : -40; b.put();
      S.at(P.at[k][0], function () { c.style.zIndex = 30; S.sfx('spring', { vol: .6, rate: .9 + k * .04 }); b.stiff(150, 13).to(midX - R.x, midY - R.y); S.at(240, function () { S.sfx('crunch', { vol: .7, rate: .85 + k * .04 }); S.burst(midX, midY + R.h * big * .4, { shape: 'drop', color: CHEESE, n: 16, speed: 34, w: R.w * big * .7, dir: -1.57, spread: 2.4, size: .8 }); }); });
      S.at(P.at[k][1], function () { S.sfx('swish', { vol: .5 }); b.size(1); b.stiff(110, 15).to(0, 0); S.at(420, function () { c.style.zIndex = ''; S.sfx('tock', { vol: .5 }); b.vs = -3; }); });
    });
    // whoever throws a slice on their phone throws one here too, into the Big Cheese's mouth: how many, never at which answer
    var thr = {}, busy = {};
    function toss(P) {
      P.players.forEach(function (p) {
        var g = G[p.i], now = (P.threw || {})[p.i] || 0, k = Math.min(6, now - (thr[p.i] || 0)); thr[p.i] = now; if (!g || k <= 0 || S.calm || S.tall()) return;
        C.range(k).forEach(function (z) { S.at(z * 120, function () {
          var a = S.mid(g), b = S.mid(H.el.querySelector('.wc-bc')); S.sfx('swish', { vol: .16, rate: 1.2 + Math.random() * .5 });
          if (!busy[p.i]) { busy[p.i] = 1; S.at(260, function () { busy[p.i] = 0; }); S.anim(g.firstChild, [{ transform: 'none' }, { transform: 'scale(1.14,.82)' }, { transform: 'translateY(-14%) scale(.94,1.08)' }, { transform: 'none' }], { duration: 260, fill: 'none' }); }
          S.fling(n, A.slice(), 'wc-low', { x: a.x, y: a.t }, { x: b.x - b.w * .04, y: b.y + b.h * .16 }, { w: S.u() * 4.6, T: 620, spin: 400 + Math.random() * 300, z: .4, up: S.u() * 2.4, hit: function () { S.sfx('tock', { vol: .16, rate: 1.3 }); S.anim(H.el.firstChild, [{ transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 260, fill: 'none' }); } });
        }); });
      });
    }
    function dipped(P) {
      n.classList.add('tallied'); var order = P.rank, topN = Math.min(3, order.length), pos = {}, u = S.u(); P.items.forEach(function (x, k) { pos[x.i] = k; });
      S.anim(foot, [{ transform: 'none' }, { transform: 'translateY(160%)' }], { duration: 400 }); pot.classList.add('up'); S.anim(pot, [{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 1200, easing: CouchJuice.spring(.45, 2) }); S.sfx('bubbles', { at: 200, vol: .7 });
      // the best three come forward and stand together: third on the left, second on the right, and the best in the middle
      function spot(c, left) {
        var h = S.node.clientHeight, w = S.node.clientWidth, R = c._seat, t = S.tall(), q = S.node.classList.contains('squat'), W = w / u, z = Math.min((t ? (left === 1 ? 40 : 23.5) : W * (left === 1 ? .345 : .265)) * u / R.w, (t ? h * (left === 1 ? (q ? .17 : .2) : q ? .15 : .16) : 44 * u) / R.h);
        return t ? { z: z, x: w * [0, .5, .755, .245][left], y: h * (left === 1 ? (q ? .325 : .35) : q ? .655 : .62) } : { z: z, x: w * [0, .5, .83, .19][left], y: h * (left === 1 ? .53 : .56) };
      }
      order.forEach(function (i, k) {
        var c = ck[pos[i]], b = B[pos[i]], p = P.players[i], left = order.length - k, won = left === 1, slow = left <= topN;
        S.at(P.rankAt[k], function () {
          c.style.zIndex = 20 + k; if (left === topN) order.slice(k + 1).forEach(function (j) { B[pos[j]].stiff(70, 13).to(0, -u * 130); });   // (the best two step out until they are called, so nothing stands in front of anything)
          if (slow) { c.classList.add('top'); var s = spot(c, left); b.stiff(120, 11).size(s.z).to(s.x - c._seat.x, s.y - c._seat.y); } b.kick(0, -u * (slow ? 26 : 13), (k % 2 ? 1 : -1) * (slow ? 50 : 14), slow ? 4 : 2);
          var h = c.querySelector('.ck-by'); h.appendChild(guy(p, won ? 'win' : slow ? 'happy' : 'shock')); S.sfx('boing', { vol: .6 }); S.anim(h.firstChild, [{ transform: 'translateY(80%) scale(.5)' }, { transform: 'none' }], { duration: 700, easing: CouchJuice.spring(.38, 2.2) });
          (P.got[i] || []).slice(0, 8).forEach(function (v, z) { S.at((slow ? 260 : 90) + z * (slow ? 110 : 40), function () { var w = P.players[v[0]], sl = el('div', { class: 'wc-sl', style: { rotate: (Math.random() * 24 - 12) + 'deg' }, html: C.range(Math.max(1, Math.round((v[2] || 1) * 4))).map(function (h) { return '<i style="--h:' + h + '">' + A.slice() + '</i>'; }).join('') + '<span>' + A.char(w.look, w.color, 'happy') + '</span>' }); sl.style.setProperty('--t', sl.children.length - 2); c.querySelector('.ck-sl').appendChild(sl); S.sfx('slap', { vol: .5, rate: 1 + z * .08 }); S.anim(sl, [{ transform: 'scale(2.6) rotate(-40deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180 }); b.kick(0, u * 8, 0, -1.2); }); });
          if (P.pts[i]) S.at(slow ? 420 : 200, function () { var e = el('b', { class: 'wc-pts' }); c.appendChild(e); S.count(e, 0, P.pts[i], 380, '+'); });
        });
        // all but the best three go for a swim
        if (!slow) S.at(P.rankAt[k] + 900, function () {
          var m = S.mid(pot), R = c._seat; S.sfx('down', { vol: .5 }); b.size(.34); b.toss(function () { return { x: m.x - R.x, y: m.t + m.h * .16 - R.y }; }, { T: .5, spin: 400, land: 0, hit: function () { c.style.visibility = 'hidden'; S.sfx('plop'); S.sfx('bubbles', { at: 80, vol: .6 }); S.burst(m.x, m.t + m.h * .14, { shape: 'ring', color: '#ffeca4', n: 2, speed: 0, g: 0, size: 2.4, life: .6 }); steam(S, m.x, m.t, m.w * .4, 5); S.burst(m.x, m.t + m.h * .14, { shape: 'drop', color: CHEESE, n: 30, speed: 50, dir: -1.57, spread: 1.3, size: 1 }); S.anim(pot, [{ transform: 'scale(1.05,.92)' }, { transform: 'none' }], { duration: 800, easing: CouchJuice.spring(.28, 3), fill: 'none' }); } });
        });
        if (won) S.at(P.rankAt[k] + 900, function () { c.classList.add('gold'); S.at(700, function () { butter(S, c); }); S.sfx('tada'); S.sfx('cheer', { at: 250 }); S.shake(1.2); var m = S.mid(c); S.burst(m.x, m.y, { shape: 'drop', color: CHEESE, n: 60, speed: 60, size: 1.1 }); S.burst(m.x, m.t, { shape: 'confetti', color: PARTY, n: 70, speed: 74, dir: -1.57, spread: 2.2 }); H.say('dipwin'); (function bob(k) { if (k > 6) return; b.kick(0, -u * 30, (k % 2 ? 1 : -1) * 40, 3); S.at(480, function () { bob(k + 1); }); })(0); });
      });
    }
    S.antics(function () { return st !== 'dipvote' ? [] : [].map.call(foot.children, function (g) { return g.classList.contains('voted') ? g.firstChild : null; }); }, { gap: 3000 });
    return { lay: lay, poke: poker(S, n), update: function (P) {
      if (P.phase !== 'dipped') P.players.forEach(function (p) { if (!G[p.i]) return; var on = P.voted.indexOf(p.i) >= 0; if (on && !G[p.i].classList.contains('voted')) { G[p.i].classList.add('voted'); S.sfx('pop', { vol: .6 }); hopEl(S, G[p.i], 30); S.at(470, function () { jolt(S, foot, G[p.i], 11); }); } setMood(G[p.i], p, on ? 'smug' : 'think'); });
      if (P.phase === 'dipvote') toss(P);
      if (st !== P.phase) { var first = !st; st = P.phase; n.classList.toggle('voting', st === 'dipvote'); if (st === 'dip' && P.miss) S.at(300, function () { H.say('missed'); }); if (st === 'dipvote') { S.sfx('chime'); H.say('dipvote'); } if (st === 'dipped') S.at(60, function () { dipped(P); }); }
    } };
  };

  // Everybody's superlative, a card each, the winner's first: as many as the screen has room for, and they climb one at a time and
  // go round and round. A swipe or a wheel moves them too (a computer or an iPad), and they wait a moment before going on
  var SMOOD = { swept: 'shock', fall: 'shock', far: 'sad', miss: 'sleep', slow: 'think', sweep: 'win', streak: 'win', dip: 'win', best: 'win', lead: 'win', fast: 'win', eye: 'smug', taste: 'smug', store: 'smug' };
  function superlatives(S, P, box, first, hopTo) {
    var ps = P.players, who = P.order.filter(function (i) { return P.sup[i] && !ps[i].left; }), K = who.length, roll = el('div', { class: 'wc-roll' }), cards, at = 0, y = 0, raf = 0, wait = 0; box.appendChild(roll);
    function card(i) { var p = ps[i], s = P.sup[i]; return el('div', { class: 'wc-card', style: { '--c': p.color }, 'data-i': i }, [el('div', { class: 'f', html: A.char(p.look, p.color, SMOOD[s.id] || 'happy') }), el('div', { class: 'h' }, [el('small', { text: s.t }), el('b', { text: p.name })]), el('p', {}, [el('span', { text: s.w })])]); }
    cards = who.map(card); cards.forEach(function (c) { roll.appendChild(c); });
    function size() { return cards[0].offsetHeight + parseFloat(getComputedStyle(roll).rowGap || 0); }
    function seen() { return Math.max(1, Math.round(box.clientHeight / size())); }
    var loop = K > seen(); if (loop) who.slice(0, seen()).forEach(function (i) { var c = card(i); c.setAttribute('aria-hidden', 'true'); roll.appendChild(c); });
    function fits() { [].forEach.call(roll.children, function (c) { S.fit(c.querySelector('p span'), 4.4, 3.2, { box: c.querySelector('p') }); [].forEach.call(c.querySelectorAll('small,b'), function (t) { t.style.fontSize = ''; var m = t.parentNode.clientWidth; if (t.scrollWidth > m) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * m / t.scrollWidth * .98 + 'px'; }); }); }
    fits();
    function put() { roll.style.transform = 'translateY(' + -y * size() + 'px)'; }
    function go(to, ms) { cancelAnimationFrame(raf); var a = y, t0 = 0; if (S.calm) { y = to % K; at = Math.round(y); put(); return; } (function f(t) { if (!roll.isConnected) return; if (!t) { raf = requestAnimationFrame(f); return; } t0 = t0 || t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; y = a + (to - a) * e; put(); if (k < 1) raf = requestAnimationFrame(f); else { if (y >= K) y -= K; at = Math.round(y); put(); } })(0); }
    cards.slice(0, seen()).forEach(function (c, k) { S.anim(c, [{ transform: 'translateX(-130%) rotate(-24deg)' }, { transform: 'none' }], { duration: 480, delay: first + k * 700 }); S.at(first + 100 + k * 700, function () { S.sfx('slap'); hopTo(+c.dataset.i); }); });
    if (!loop) return { lay: fits };
    S.at(first + P.supMs + 700, function f() {
      if (Date.now() < wait || drag) { S.at(500, f); return; }
      go(at + 1, 620); S.sfx('swish', { vol: .4 }); var i = +roll.children[at + seen()].dataset.i; S.at(480, function () { S.sfx('tock', { vol: .6 }); hopTo(i); }); S.at(P.supMs, f);
    });
    var drag = null; function lim(v) { return Math.max(0, Math.min(K, v)); }
    box.addEventListener('pointerdown', function (e) { drag = { y: e.clientY, a: y }; cancelAnimationFrame(raf); try { box.setPointerCapture(e.pointerId); } catch (x) {} });
    box.addEventListener('pointermove', function (e) { if (drag) { y = lim(drag.a + (drag.y - e.clientY) / size()); put(); } });
    ['pointerup', 'pointercancel'].forEach(function (t) { box.addEventListener(t, function (e) { if (!drag) return; var d = (drag.y - e.clientY) / size(), to = Math.abs(d) < .06 ? drag.a : d > 0 ? Math.ceil(y - .12) : Math.floor(y + .12); drag = null; wait = Date.now() + 5000; go(lim(to), 260); }); });
    box.addEventListener('wheel', function (e) { e.preventDefault(); if (Date.now() < wait - 4650) return; wait = Date.now() + 5000; go(lim(at + (e.deltaY > 0 ? 1 : -1)), 300); }, { passive: false });
    return { lay: function () { fits(); put(); } };
  }

  // ── The new Big Cheese ──
  SC.crown = SC.over = function (n, P, S) {
    n.classList.add('wc-crown', 'sun', 'r3'); var ps = P.players, w = P.order.filter(function (i) { return P.place[i] === 1; }), rest = P.order.filter(function (i) { return P.place[i] > 1 && !ps[i].left; });
    var ttl = letters(w.length > 1 ? 'The Big Cheeses!' : 'The Big Cheese!', 'ttl'), pod = el('div', { class: 'wc-pod' }), nm = el('div', { class: 'wc-wn' }, [el('b', { text: w.map(function (i) { return ps[i].name; }).join(' & ') }), el('span', { text: fmt(ps[w[0]].score) })]), rs = el('div', { class: 'wc-rest' }), aw = el('div', { class: 'wc-aw' });
    n.appendChild(ttl); n.appendChild(pod); n.appendChild(nm); n.appendChild(rs); n.appendChild(aw); n.style.setProperty('--w', w.length); n.classList.toggle('many', w.length > 1); S.snug(nm);
    var guys = w.map(function (i) { var g = guy(ps[i], 'win', { name: false, o: { hat: 1 } }); pod.appendChild(g); return g; }); pod.appendChild(el('div', { class: 'wc-block' }));
    rest.forEach(function (i) { rs.appendChild(el('div', { class: 'wc-rr' }, [el('i', { text: Couch.ord(P.place[i]) }), guy(ps[i], 'idle')])); }); rs.style.setProperty('--n', Math.max(3, rest.length)); rs.classList.toggle('two', rest.length > (S.tall() ? 5 : 6)); S.even(rs);
    var H = host(S, n, 'up');
    [].forEach.call(ttl.children, function (c, i) { S.anim(c, [{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.25) rotate(8deg)', offset: .65 }, { transform: 'none' }], { duration: 420, delay: 1700 + i * 45 }); });
    S.sfx('roll', { dur: 1.5 }); S.anim(pod, [{ transform: 'translateY(120%)' }, { transform: 'translateY(-4%)', offset: .8 }, { transform: 'none' }], { duration: 1200, delay: 300, easing: 'cubic-bezier(.3,.7,.4,1)' });
    S.at(1650, function () { S.sfx('tada'); S.sfx('cheer', { at: 300, dur: 3 }); S.shake(1.4); rain(); });
    function rain(k) { var u = S.u(), m = S.mid(pod); [-1, 1].forEach(function (d) { if (k) d *= .55; S.burst(m.x + d * u * (k ? 44 : 40), m.y + u * (k ? 2 : 20), { color: ['#fcca58', '#e65d47', '#2ba298', '#fff3d6', '#fb8abd'], n: k ? 34 : 70, speed: k ? 60 : 95, dir: -1.57 - (k ? 0 : d * .35), spread: k ? .3 : .7, life: k ? 1.3 : 2.6, g: 46, size: .8 }); }); }
    S.anim(nm, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 420, delay: 2500 }); S.at(2600, function () { S.sfx('stamp'); H.say(w.length > 1 ? 'crowns' : 'crown'); S.at(9000, function () { H.say('again', { filler: 1 }); }); });
    [].forEach.call(rs.children, function (r, k) { S.anim(r, [{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 3300 + k * 130 }); S.at(3300 + k * 130, function () { S.sfx('tock'); }); });
    // (the names turn over to show what each of them ended with, and back)
    S.at(5200, function f() { [].forEach.call(rs.children, function (r, k) { S.at(k * 60, function () { S.plate(r.querySelector('.wc-guy > b'), fmt(ps[rest[k]].score), 'amt', 3400); }); }); S.at(7600, f); });
    var SU = P.sup ? superlatives(S, P, aw, 4600, function (i) { var g = n.querySelector('.wc-guy[data-i="' + i + '"]'); if (g) hopEl(S, g, 26); }) : null;
    S.at(1700, function f(k) { S.flash(n); S.sfx('tick', { vol: .12, rate: 1.8 }); S.at((k = typeof k === 'number' ? k + 1 : 1) < 16 ? 90 + Math.random() * 190 : 1100 + Math.random() * 1600, function () { f(k); }); });
    S.at(2100, function () { hatToss(S, n); }); S.antics(function () { return [].map.call(rs.querySelectorAll('.wc-sn'), function (e) { return e; }); }, { gap: 2600 });
    S.at(5200, function f() { rain(1); hatToss(S, n); S.sfx('clap', { vol: .4 }); S.at(3600, f); });
    return { lay: function () { if (SU) SU.lay(); }, poke: poker(S, n) };
  };
  SC.blank = function () { return {}; };

  // ── Between scenes ──
  // A round starts with a giant cracker rolling through; the fondue comes down over everything before the Big Dip and at the
  // end; a match or the scores are wiped in by a quick swipe of the counter cloth.
  function wipe(node, P, W, swap, done) {
    var w = W.w, h = W.h;
    if ((P.phase === 'ready' && P.dip) || P.phase === 'crown') {
      var x = '', n = 9, i; for (i = 0; i < n; i++) x += '<path class="dr" style="--d:' + (i * 7 % 5) * 45 + 'ms" d="M' + (i * 100 - 6) + ' -900h112V' + (120 + (i * 53 % 90)) + 'a56 56 0 0 1-112 0z" fill="#fcca58"/>';
      node.innerHTML = '<svg viewBox="0 0 900 600" preserveAspectRatio="none" class="wp-drip" aria-hidden="true">' + x + '</svg>'; var s = node.firstChild;
      W.sfx('sizzle', { dur: 1.2 }); W.sfx('bubbles', { vol: .8 });
      s.animate([{ transform: 'translateY(-135%)' }, { transform: 'translateY(60%)' }], { duration: 640, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
      W.at(680, function () { swap(); }); W.at(900, function () { W.sfx('splat', { vol: .7 }); s.animate([{ transform: 'translateY(60%)' }, { transform: 'translateY(330%)' }], { duration: 640, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }); }); W.at(1560, done); return;
    }
    if (P.phase === 'ready') {
      var d = h * 1.5; node.innerHTML = '<div class="wp-roll"><i></i><div class="wp-ck"><div>' + A.crackerRound() + '</div></div></div>'; var r = node.firstChild, k = r.lastChild; k.style.width = k.style.height = d + 'px'; k.style.right = -d / 2 + 'px'; k.style.top = (h - d) / 2 + 'px';
      W.sfx('roll', { dur: 1, vol: .7 }); k.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(700deg)' }], { duration: 1500, easing: 'linear' });
      var span = w + d / 2; r.style.width = span + 'px'; r.style.left = -span - d / 2 + 'px';
      r.animate([{ transform: 'none' }, { transform: 'translateX(' + (span + d / 2 + 10) + 'px)' }], { duration: 700, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'forwards' });
      W.at(720, function () { W.sfx('crunch'); swap(); }); W.at(860, function () { W.sfx('whoosh'); r.animate([{ transform: 'translateX(' + (span + d / 2 + 10) + 'px)' }, { transform: 'translateX(' + (span * 2 + d * 1.6) + 'px)' }], { duration: 640, easing: 'cubic-bezier(.4,0,.8,.7)', fill: 'forwards' }); }); W.at(1520, done); return;
    }
    node.innerHTML = '<div class="wp-cloth"></div>'; var c = node.firstChild; W.sfx('swish');
    c.animate([{ transform: 'translateX(-115%) skewX(-14deg)' }, { transform: 'translateX(0) skewX(-14deg)' }], { duration: 300, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    W.at(310, function () { swap(); }); W.at(380, function () { c.animate([{ transform: 'translateX(0) skewX(-14deg)' }, { transform: 'translateX(125%) skewX(-14deg)' }], { duration: 320, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }); }); W.at(710, done);
  }

  // (The music is in couch/music.js.)

  A.crackerRound = function () { var d = '', n = 34, r = 92, i, a; for (i = 0; i <= n; i++) { a = i * 2 * Math.PI / n; d += (i ? 'A9.2 9.200 0 0 1 ' : 'M') + (100 + Math.cos(a) * r).toFixed(1) + ' ' + (100 + Math.sin(a) * r).toFixed(1); } var h = ''; [[0, 1], [38, 6], [68, 12]].forEach(function (c) { for (i = 0; i < c[1]; i++) { a = i * 2 * Math.PI / c[1]; h += '<circle cx="' + (100 + Math.cos(a) * c[0]).toFixed(1) + '" cy="' + (100 + Math.sin(a) * c[0]).toFixed(1) + '" r="3.400" fill="#b17033"/>'; } }); return '<svg viewBox="-4 -4 208 208" aria-hidden="true"><path d="' + d + 'Z" fill="#f7cc78" stroke="#43262b" stroke-width="2.04"/><circle cx="100" cy="100" r="82" fill="none" stroke="#e5a755" stroke-width="3"/>' + h + '</svg>'; };

  // ── The phones ──
  function qOf(t) { return el('p', { class: 'cp-q', text: t }); }
  var PADS = {
    write: function (n, y, H) {
      if (y.of > 1) n.appendChild(el('div', { class: 'wp-pips', 'aria-label': (y.at + 1) + ' of ' + y.of }, C.range(y.of).map(function (k) { return el('i', { class: k < y.at ? 'on' : k === y.at ? 'now' : '' }); })));
      if (y.dip) n.appendChild(el('div', { class: 'wp-dipt', text: 'The Big Dip' }));
      n.appendChild(qOf(y.q));
      var box = el('button', { type: 'button', class: 'cp-soft wp-box', 'aria-label': 'Store-bought: a ready-made punchline for half the points', html: BAR, onclick: function () { if (box.disabled) return; box.disabled = true; Kit.haptic('medium'); Kit.sfx('flip'); H.send({ t: 'box', j: y.j }); } });
      var w = H.write(n, { max: y.max, ph: 'Your punchline', draft: y.draft, side: box, onDraft: function (t) { H.send({ t: 'draft', j: y.j, a: t }); }, done: function (t) { box.disabled = true; setTimeout(function () { H.send({ t: 'ans', j: y.j, a: t }); }, 260); } });
      return { timeUp: w.timeUp };
    },
    vote: function (n, y, H) {
      n.appendChild(qOf(y.q)); var hit = false;
      n.appendChild(el('div', { class: 'wp-two' }, y.a.map(function (a, s) {
        var b = el('button', { type: 'button', class: 'wp-ans', onclick: function () { if (hit) return; hit = true; b.classList.add('hit'); b.appendChild(el('span', { class: 'wp-slap', html: A.slice() })); Kit.haptic('success'); Kit.sfx('pop'); setTimeout(function () { H.send({ t: 'vote', v: s }); }, 420); } }, [el('span', { class: 'bg' }), el('span', { class: 'tx' + (/\S{10}/.test(a) || a.length > 38 ? ' lw' : ''), text: a })]); return b;
      }))); return {};
    },
    // A pile of cheese that never runs out: every tap throws another slice at an answer, as many as anybody likes, all at one or
    // spread around. The cheese fills each cracker by how much of theirs it got, so it shows what a slice is worth; the minus
    // takes one back. What is thrown is sent as it goes, so it counts even if nobody presses Done
    dip: function (n, y, H) {
      var got = {}, bs = {}, q = 0, sent = false; y.items.forEach(function (x) { got[x.i] = +(y.threw || {})[x.i] || 0; });
      n.classList.add('top'); n.appendChild(qOf(y.q));
      var pile = el('div', { class: 'wp-pile', 'aria-hidden': 'true', html: C.range(5).map(function (k) { return '<i style="--k:' + k + '">' + A.slice() + '</i>'; }).join('') }); n.appendChild(pile);
      function total() { return y.items.reduce(function (a, x) { return a + got[x.i]; }, 0); }
      function tell(done) { clearTimeout(q); q = 0; H.send(done ? { t: 'dip', v: got, done: 1 } : { t: 'dip', v: got }); }
      function give(x, d) {
        if (sent || got[x.i] + d < 0 || got[x.i] + d > 99) return; got[x.i] += d; Kit.haptic('light'); Kit.sfx(d > 0 ? 'pop' : 'tap'); paint(); var s = bs[x.i].querySelector('.sl'); if (!q) q = setTimeout(function () { tell(); }, 350);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || !s.animate) return;
        if (d > 0) { var a = pile.getBoundingClientRect(), b = s.getBoundingClientRect(), f = el('div', { class: 'wp-fly', html: A.slice(), style: { left: a.left + a.width / 2 + 'px', top: a.top + a.height / 2 + 'px' } }), X = b.left + b.width / 2 - a.left - a.width / 2, Y = b.top + b.height / 2 - a.top - a.height / 2; document.body.appendChild(f);
          f.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) translate(' + X * .5 + 'px,' + (Y * .5 - 40) + 'px) rotate(200deg) scale(1.15)', offset: .5 }, { transform: 'translate(-50%,-50%) translate(' + X + 'px,' + Y + 'px) rotate(360deg)' }], { duration: 230 }).onfinish = function () { f.remove(); };
          pile.animate([{ transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 200 }); s.animate([{ transform: 'none' }, { transform: 'none', offset: .5 }, { transform: 'scale(1.3,.8)', offset: .62 }, { transform: 'none' }], { duration: 420 });
        } else s.animate([{ transform: 'scale(.8)' }, { transform: 'none' }], { duration: 160 });
      }
      n.appendChild(el('div', { class: 'wp-list' }, y.items.map(function (x) {
        return bs[x.i] = el('div', { class: 'wp-item' }, [el('button', { type: 'button', class: 'wp-row', onclick: function () { give(x, 1); } }, [el('i', { class: 'fl' }), el('span', { class: 'sl' }), el('span', { class: 'tx', text: x.a })]), el('button', { type: 'button', class: 'wp-less', 'aria-label': 'Take a slice back', html: Kit.icon('minus'), onclick: function () { give(x, -1); } })]);
      })));
      var go = el('button', { type: 'button', class: 'cp-go big', html: Kit.icon('check') + '<span>Done</span>', onclick: function () { if (sent || !total()) return; sent = true; go.disabled = true; Kit.haptic('success'); tell(1); } }); n.appendChild(el('div', { class: 'wp-dock' }, [go]));
      function paint() {
        var t = total(); y.items.forEach(function (x) {
          var b = bs[x.i], s = b.querySelector('.sl'), k = got[x.i], h = Math.min(4, k); b.classList.toggle('on', k > 0); b.style.setProperty('--p', t ? k / t : 0); b.firstChild.setAttribute('aria-label', x.a + (k ? ', ' + k + (k === 1 ? ' slice' : ' slices') : ''));
          if (s.dataset.k !== k + '') { s.dataset.k = k; s.innerHTML = C.range(h).map(function (z) { return '<i style="--h:' + z + '">' + A.slice() + '</i>'; }).join('') + (k ? '<b style="--h:' + (h - 1) + '">' + k + '</b>' : ''); }
        }); go.disabled = !t;
      }
      paint(); return { timeUp: function () { if (!sent && total()) tell(); }, close: function () { clearTimeout(q); } };
    }
  };

  // ── What is kept ──
  function quo(t) { return /[“”]/.test(t) ? t : '“' + t + '”'; }
  function record(G) {
    var r = C.ranks(G), ps = G.players, core = window.WiseCore, W = r.order.filter(function (i) { return r.place[i] === 1; }), hl = [], top = core.topLine(G), aw = core.awards(G);
    if (top) hl.push(ps[top.i].name + ' got the most cheese for ' + quo(top.a));
    aw.forEach(function (a) { var n = ps[a.i].name; hl.push(a.id === 'sweep' ? n + ' left ' + (a.n === 1 ? 'one rival' : a.n + ' rivals') + ' in crumbs' : a.id === 'swept' ? n + ' was crumbled ' + a.n + ' times' : a.id === 'store' ? n + ' used ' + a.n + ' store-bought punchlines' : n + ' collected ' + a.n + ' slices of cheese'); });
    return { players: ps.map(function (p) { return { name: p.name, score: p.score, color: p.color, cpu: p.cpu, place: 0 }; }).map(function (p, i) { p.place = r.place[i]; return p; }).filter(function (p, i) { return !ps[i].left || p.score > 0; }),
      winner: W.map(function (i) { return ps[i].name; }).join(' and '), rounds: G.rounds + 1, highlights: hl.slice(0, 4),
      detail: { sup: ps.map(function (p, i) { return i; }).filter(function (i) { return !ps[i].left; }).map(function (i) { var x = core.supers(G)[i]; return { n: ps[i].name, t: x.t, w: x.w }; }), best: G.best.slice().sort(function (a, b) { return b.v / b.t - a.v / a.t || b.v - a.v; }).slice(0, 8).map(function (b) { return { q: b.q, a: b.a, n: ps[b.i].name, v: b.v, t: b.t }; }), looks: ps.map(function (p) { return p.look; }) },
      rank: r.order.filter(function (i) { return !ps[i].left || ps[i].score > 0; }).map(function (i) { return { name: ps[i].name, score: ps[i].score, color: ps[i].color, cpu: ps[i].cpu, place: r.place[i] }; }),
      sub: fmt(ps[W[0]].score) + ' points' };
  }
  var RULES = '<p class="goal">Write the funniest punchline and collect the most cheese. The Big Cheese runs the show on the TV, and everyone plays on their own phone.</p>' +
    '<h3>Joining</h3><ul><li>Pick <b>On the TV</b> under Mode on the device that will show the game. Point your phone’s camera at the code, or type the four letters at ' + location.host + '/join.</li><li>3 to 12 players. Computer players fill the empty seats.</li><li>The first person in starts the show.</li></ul>' +
    '<h3>Rounds 1 and 2</h3><ul><li>You get two setups and write a punchline for each. One other player gets each of the same setups.</li><li>The two punchlines meet on the TV. Everyone else gives a slice of cheese to the one they like.</li><li>Each matchup is worth <b>1,000 points</b>, shared by how the votes split, and the winner gets <b>100 more</b>. Round 2 is worth double.</li><li><b>Clean plate</b>: win every vote (at least two) for <b>250 more</b> instead.</li><li><b>Jinx</b>: if both players write the same thing, nobody scores.</li></ul>' +
    '<h3>Store-bought</h3><p>Stuck? The half price sticker writes one for you. It scores half.</p>' +
    '<h3>The Big Dip</h3><p>Everyone answers the same setup. Then you throw as much cheese as you like, all at one answer or spread around, though never at your own. The answers share <b>3,000 points</b>. Everyone’s cheese counts the same in total, so extra slices only change how yours is split.</p>' +
    '<h3>Winning</h3><p>The highest score at the end takes the Big Cheese’s hat, and everyone goes home with a superlative.</p>';

  window.WiseShow = { def: {
    id: 'wisecrackers', page: 'wisecrackers', core: window.WiseCore, looks: A.looks, colors: ['#fcca58', '#46c2b7', '#fb8abd', '#9cd56b', '#65affe', '#fca459', '#b88efd', '#f7e9c6', '#87e6ca', '#d49b67', '#ffffff', '#debbff'],
    char: A.char, logo: A.logo, edge: '#e65d47', scenes: SC, pads: PADS, wipe: wipe, wipes: function (P, prev) { return prev.phase !== 'lobby' || P.phase === 'ready'; },
    waits: { ready: 1, write: 1, vote: 1, dipvote: 1 }, skip: { crown: 1 }, hurry: { vote: 1, dipvote: 1 }, secret: { write: 1 },
    music: { lobby: 'wc_lobby', ready: 'wc_vote', write: 'wc_write', match: 'wc_vote', vote: 'wc_vote', tally: 'wc_vote', scores: 'wc_lobby', dip: 'wc_dip', dipvote: 'wc_dip', dipped: 'wc_dip', crown: 'wc_win', over: 'wc_win' },
    options: [
      { id: 'humor', robot: true, each: true, deal: 'mix', label: 'Sense of humor', value: 'mix', choices: [['mix', 'Mixed', 'One dry, one silly, one full of puns, and round again.'], ['dry', 'Dry', 'Says it with a straight face.'], ['silly', 'Silly', 'The stranger, the better.'], ['pun', 'Puns', 'You will groan.']] },
      Couch.FAMILY,
      { id: 'rounds', label: 'Length', value: '2', choices: [['2', 'Full show', 'Two rounds of matchups, then the Big Dip. About 11 minutes with six.'], ['1', 'Short show', 'One round of matchups, then the Big Dip. About 6 minutes with six.']] },
      { id: 'timer', label: 'Writing time', value: '1', choices: [['1', '90 seconds', '90 seconds to write your punchlines.'], ['slow', '3 minutes', 'Twice as long, for younger players.'], ['0', 'No timer', 'The show waits until everyone is done.']] }
    ],
    rules: RULES, seenIn: function (G) { var W = window.WISE_DATA, q = function (r) { return r[0]; }; G.seenP = Couch.seenList(W.prompts.map(q)); G.seenD = Couch.seenList(W.dips.map(q)); },
    seen: function (G) { if (G.phase === 'write') { var W = window.WISE_DATA; Couch.sawThese(G.dip ? (G.newD || []).map(function (i) { return W.dips[i][0]; }) : (G.newP || []).map(function (i) { return W.prompts[i][0]; })); } }, record: record
  } };
})();
