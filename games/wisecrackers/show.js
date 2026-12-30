// Wisecrackers: the show. Every scene draws from the public state (WiseCore.pub) on the couch stage (couch.js, Stage).
// The look is a box of crackers: flat inks, sunbursts, a Nutrition Facts panel for the scores and a pot of fondue for the end.
(function () {
  'use strict';
  var el = Kit.el, esc = Kit.esc, A = window.WiseArt, C = window.CouchCore, fmt = Couch.fmt;
  var CHEESE = ['#ffc72c', '#ffe07a', '#f0a800'], CRUMB = ['#f7c96f', '#dc9a3d', '#ffe2a3', '#b06a22'];
  // What the Big Cheese says, by the moment
  var SAY = {
    lobby: ['Come in, come in! Mind the crumbs.', 'I’m the Big Cheese. You may applaud.', 'Every great joke starts with a snack.', 'Pick a good seat. They’re all the counter.', 'I was aged eighteen months for this.', 'Wipe your feet. This is a clean kitchen.', 'Nobody is stale here. Yet.', 'I have never met a cracker I couldn’t top.'],
    write: ['Take your time. I’m aging beautifully.', 'I smell something funny. Good.', 'If it makes you snort, send it.', 'Spelling doesn’t count. Neither do I.', 'Somebody is typing a novel over there.', 'No peeking at the next cracker.', 'My mother was a dairy. She’d be proud.', 'First thought, best thought. Second thought, lunch.', 'Remember: a goose is always funny.', 'I’ve seen moldier jokes win.', 'Think of your grandmother. Now think of mine.', 'You’re all doing gouda.'],
    ready: ['Shake off the crumbs!', 'Everybody to the counter!', 'Stretch those punchlines.', 'Look alive, snacks!'],
    ready2: ['Double cheese! Everything’s worth twice as much.', 'Same kitchen, twice the cheese.', 'Pile it high this time.'],
    dip: ['The pot is hot. So are we.', 'One setup. One pot. No mercy.', 'Goggles on, everybody.'],
    vote: ['Cheese the one you like!', 'Follow your stomach.', 'Slices out, snacks!', 'Be honest. Be hungry.', 'One slice each. Choose well.'],
    win: ['Delicious.', 'That one had bite.', 'Crisp! Very crisp.', 'I’d top that.', 'Now that’s seasoning.', 'My rind is tingling.'],
    close: ['Ooh, that was a thin slice.', 'Neck and neck! Do crackers have necks?', 'The kitchen is divided.'],
    sweep: ['Somebody get a broom!', 'They never stood a chance!', 'That’s going to be in the carpet for years.', 'Crumbs. Just crumbs.'],
    jinx: ['Get out of each other’s heads!', 'The same joke? In my kitchen?'],
    walk: ['Nobody at the other plate. Seconds!', 'An empty plate. How sad. Next!'],
    none: ['No cheese for anybody? Tough room.'],
    scores: ['Let’s read the label.', 'Now with ten percent more ego.', 'Check the serving size.', 'Please consume responsibly.'],
    crown: ['I can’t lose the hat. That’s my best hat!', 'All hail the new Big Cheese!', 'I’m retiring to a nice warm sandwich.']
  };
  var last = {};
  function say(k) { var l = SAY[k] || SAY.write, i; do { i = C.rnd(l.length); } while (l.length > 1 && i === last[k]); last[k] = i; return l[i]; }

  function host(S, box, mood) {
    var h = el('div', { class: 'wc-host' }, [el('div', { class: 'wc-bc', html: A.cheese(mood || 'idle') }), el('div', { class: 'wc-say' }, [el('span')])]); box.appendChild(h);
    var b = h.lastChild, t = 0;
    return { el: h, say: function (txt, ms) { b.firstChild.textContent = txt; b.classList.add('on'); h.firstChild.innerHTML = A.cheese('talk'); if (!S.calm) b.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' }); S.sfx('pop', { vol: .5, rate: .7 }); clearTimeout(t); t = ++h._n || (h._n = 1); var n = h._n; S.at(1300, function () { if (h._n === n) h.firstChild.innerHTML = A.cheese('idle'); }); S.at(ms || 4200, function () { if (h._n === n) b.classList.remove('on'); }); } };
  }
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
  function joinTag(P) { return P.mode === 'tv' && P.code !== undefined ? null : null; }
  function phoneTag(S) { var c = S.code(); return c && S.role === 'tv' ? el('div', { class: 'wc-tag', html: '<div class="q">' + Couch.qr(c) + '</div><b>' + esc(c) + '</b>' }) : null; }

  var SC = {};
  // ── The door: the code to scan, and everybody who has come in ──
  SC.lobby = function (n, P, S) {
    n.classList.add('wc-lobby', 'sun');
    var q = el('div', { class: 'wc-q', html: P.code ? Couch.qr(P.code) : '' }), tiles = el('div', { class: 'wc-code', 'aria-label': 'The code is ' + P.code }, String(P.code || '').split('').map(function (x) { return el('i', { text: x }); }));
    var left = el('div', { class: 'wc-door' }, [el('div', { class: 'wc-logo', html: A.logo() }), el('div', { class: 'wc-scan' }, [q, el('div', { class: 'wc-scan2' }, [el('span', { class: 'ph', html: PHONE }), el('small', { text: Couch.joinHost() }), tiles])])]);
    var shelf = el('div', { class: 'wc-shelf' }), side = el('div', { class: 'wc-room' }, [shelf]); n.appendChild(left); n.appendChild(side);
    var H = host(S, side), had = {}, order = [];
    S.at(1500, function f() { H.say(say('lobby')); S.at(9000, f); });
    if (!S.calm) [].forEach.call(n.querySelectorAll('.lg'), function (g, i) { S.anim(g, [{ transform: 'translateY(-160px) rotate(-30deg)', opacity: 0 }, { transform: 'translateY(8px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 120 + i * 70 }); S.at(420 + i * 70, function () { S.sfx('crunch', { vol: .35, rate: .8 + i * .07 }); }); });
    return {
      poke: poker(S, shelf),
      update: function (P) {
        var ps = P.players, cap = ps.filter(function (p) { return !p.cpu && !p.gone; })[0], key = {};
        ps.forEach(function (p) { key[p.name + p.color] = 1; });
        Object.keys(had).forEach(function (k) { if (!key[k]) { var g = had[k]; delete had[k]; S.sfx('swish'); var a = S.anim(g, [{ transform: 'none', opacity: 1 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: 260 }); g.classList.add('go'); setTimeout(function () { g.remove(); }, 280); } });
        shelf.style.setProperty('--n', Math.max(1, ps.length));
        ps.forEach(function (p, i) {
          var k = p.name + p.color, g = had[k];
          if (!g) { g = had[k] = guy(p, 'happy', { cls: p.cpu ? 'bot' : '' }); shelf.appendChild(g); S.anim(g, [{ transform: 'translateY(-90vh) rotate(-200deg)' }, { transform: 'translateY(0) scale(1.2,.7)', offset: .62 }, { transform: 'translateY(-14%) scale(.94,1.08)', offset: .8 }, { transform: 'none' }], { duration: 760, delay: i * 40, easing: 'cubic-bezier(.4,0,.6,1)' }); S.at(460 + i * 40, function () { S.sfx(p.cpu ? 'tock' : 'crunch', { vol: .7 }); var m = S.mid(g); S.burst(m.x, m.y + m.h * .3, { shape: 'crumb', color: CRUMB, n: 9, speed: 22, size: .6, dir: -1.57, spread: 2.4 }); }); S.at(1300, function () { setMood(g, p, 'idle'); }); }
          else { if (g.dataset.l !== p.look + '') { g.firstChild.innerHTML = A.char(p.look, p.color, 'happy'); g.mood = 'happy'; if (g.dataset.l) S.sfx('pop'); } setMood(g, p, 'idle'); }
          g.dataset.l = p.look; g.dataset.i = p.i; g.classList.toggle('cap', p === cap);
        });
      }
    };
  };
  var PHONE = '<svg viewBox="0 0 40 60" aria-hidden="true"><rect x="4" y="3" width="32" height="54" rx="7" fill="#2a1410"/><rect x="8" y="9" width="24" height="38" rx="2" fill="#fff3d6"/><g class="ln" stroke="#e8402a" stroke-width="3.4" stroke-linecap="round"><path d="M12 18h16"/><path d="M12 26h12"/><path d="M12 34h15"/></g><circle cx="20" cy="52" r="2.4" fill="#fff3d6"/></svg>';

  // ── Get ready: the toaster fills up with players as they say they're ready, and pops when everybody is in. Before the
  // last round it is a diving board over the fondue instead ──
  SC.ready = function (n, P, S) {
    n.classList.add('wc-ready', 'sun', P.dip ? 'r3' : 'r' + P.round);
    var ttl = letters(P.dip ? 'The Big Dip' : 'Round ' + P.round, 'ttl'), x2 = P.x > 1 ? el('div', { class: 'wc-x2' }, [el('b', { text: '×2' })]) : null;
    var how = P.round === 1 && !P.dip ? el('div', { class: 'wc-how', html: HOW }) : null;
    var stage = el('div', { class: 'wc-rs' }), tray = el('div', { class: 'wc-tray' }), prop = el('div', { class: 'wc-prop', html: P.dip ? BOARD : TOASTER }), top = el('div', { class: 'wc-in' });
    stage.appendChild(top); stage.appendChild(prop); n.appendChild(ttl); if (x2) n.appendChild(x2); if (how) n.appendChild(how); n.appendChild(stage); n.appendChild(tray);
    var H = host(S, n), G = {}, inn = {}, gone = false, live = P.players.filter(function (p) { return !p.left; });
    live.forEach(function (p) { var g = G[p.i] = guy(p, 'sleep'); tray.appendChild(g); });
    n.style.setProperty('--n', Math.max(5, live.length));
    [].forEach.call(ttl.children, function (c, i) { S.anim(c, [{ transform: 'translateY(-130%) rotate(' + (i % 2 ? 40 : -40) + 'deg)', opacity: 0 }, { transform: 'translateY(10%) scale(1.1,.86)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 160 + i * 55 }); S.at(420 + i * 55, function () { S.sfx('slap', { vol: .5, rate: .8 + i * .06 }); }); });
    if (how) [].forEach.call(how.children, function (h, i) { S.anim(h, [{ transform: 'translateX(-60vw) rotate(-200deg)' }, { transform: 'none' }], { duration: 560, delay: 900 + i * 420 }); S.at(1200 + i * 420, function () { S.sfx('pop', { rate: .8 + i * .2 }); }); });
    if (x2) { slam(S, x2, 1150); S.at(1450, function () { var m = S.mid(x2); S.burst(m.x, m.y, { shape: 'star', color: CHEESE, n: 22, speed: 40 }); }); }
    S.anim(prop, [{ transform: 'translateY(130%)' }, { transform: 'translateY(-6%)', offset: .7 }, { transform: 'none' }], { duration: 620, delay: 380 }); S.at(700, function () { S.sfx('stamp', { vol: .7 }); });
    S.at(1500, function () { H.say(say(P.dip ? 'dip' : P.x > 1 ? 'ready2' : 'ready')); });
    function jump(p) {
      var g = G[p.i]; if (!g || inn[p.i]) return; inn[p.i] = 1; var a = S.mid(g.firstChild), c = guy(p, 'happy', { name: false, o: null }); top.appendChild(c); top.style.setProperty('--m', Math.max(3, top.children.length)); g.classList.add('off');
      var b = S.mid(c.firstChild), dx = a.x - b.x, dy = a.y - b.y;
      S.sfx('spring', { vol: .6, rate: .8 + Math.random() * .5 });
      S.anim(c, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.2,.7)' }, { transform: 'translate(' + dx * .5 + 'px,' + (Math.min(dy, 0) - S.u() * 26) + 'px) rotate(' + (dx > 0 ? -200 : 200) + 'deg)', offset: .5 }, { transform: 'translate(0,0) rotate(' + (dx > 0 ? -360 : 360) + 'deg) scale(1.2,.75)', offset: .86 }, { transform: 'rotate(' + (dx > 0 ? -360 : 360) + 'deg)' }], { duration: 680, easing: 'linear' });
      S.at(600, function () { S.sfx(P.dip ? 'boing' : 'crunch', { vol: .6 }); var m = S.mid(c); S.burst(m.x, m.y + m.h * .4, { shape: 'crumb', color: CRUMB, n: 8, speed: 18, size: .5, dir: -1.57, spread: 2.6 }); });
    }
    return {
      poke: function (i) { hopEl(S, top.querySelector('.wc-guy[data-i="' + i + '"]') || tray.querySelector('.wc-guy[data-i="' + i + '"]')); },
      update: function (P) {
        P.players.forEach(function (p) { if (G[p.i]) G[p.i].classList.toggle('zz', !!p.gone); });
        P.ready.forEach(function (i, k) { var p = P.players[i]; if (p) S.at(500 + k * 60, function () { jump(p); }); });
        if (!gone && live.every(function (p) { return P.ready.indexOf(p.i) >= 0 || P.players[p.i].gone; })) {
          gone = true;
          S.at(900, function () { // everybody is in: down goes the lever
            n.classList.add('pop'); S.sfx(P.dip ? 'splat' : 'ding', { rate: 1.2 }); S.sfx('spring', { at: 60 });
            [].forEach.call(top.children, function (c, k) { S.anim(c, P.dip ? [{ transform: 'none' }, { transform: 'translateY(-60%) rotate(-20deg)', offset: .3 }, { transform: 'translate(' + (S.u() * (24 - k * 3)) + 'px,' + S.u() * 60 + 'px) rotate(420deg)' }] : [{ transform: 'none' }, { transform: 'translateY(-' + S.u() * 80 + 'px) rotate(' + (k % 2 ? 500 : -500) + 'deg)' }], { duration: 700, delay: k * 45, easing: P.dip ? 'cubic-bezier(.5,0,.8,.6)' : 'cubic-bezier(.2,.6,.4,1)' }); });
          });
        }
      }
    };
  };
  var TOASTER = '<svg viewBox="0 0 420 210" aria-hidden="true"><g stroke="#2a1410" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M22 206V74C22 36 48 14 90 14h240c42 0 68 22 68 60v132z" class="t1" fill="#ff7a5c"/><path d="M22 206V96h376v110z" class="t2" fill="#e8402a"/><rect x="60" y="8" width="300" height="24" rx="12" fill="#2a1410"/><circle cx="210" cy="146" r="33" fill="#fff3d6"/><path class="nd" d="M210 146v-20" fill="none"/><path d="M70 190h280" fill="none" stroke="#fff3d6" stroke-width="5" opacity=".5"/><g class="lv"><path d="M398 92h16v30h-16z" fill="#fff3d6"/></g></g><g fill="#2a1410"><circle cx="210" cy="118" r="2.6"/><circle cx="238" cy="146" r="2.6"/><circle cx="182" cy="146" r="2.600"/></g><path d="M48 74c0-22 14-34 36-34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/></svg>';
  var POT = '<g stroke="#2a1410" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M14 40h-20c-14 0-14 34 0 34h26M406 40h20c14 0 14 34 0 34h-26" fill="none" stroke-width="13"/><path d="M8 26h404l-22 120c-6 30-30 46-60 46H90c-30 0-54-16-60-46z" fill="#e8402a"/><path d="M26 118h368l-5 28c-6 30-29 46-59 46H90c-30 0-54-16-60-46z" fill="#b92c1a"/><ellipse cx="210" cy="28" rx="204" ry="25" fill="#ffc72c"/><path d="M60 40c0 30 6 44 14 44s10-10 10-22 14-10 14 2v44c0 16 20 16 20 0V52M300 46c0 24 4 40 13 40s11-14 11-26" fill="#ffc72c"/></g><g class="bb" fill="#ffe07a" stroke="#2a1410" stroke-width="4"><circle cx="120" cy="24" r="10"/><circle cx="210" cy="30" r="14"/><circle cx="290" cy="22" r="9"/></g>';
  var BOARD = '<svg viewBox="-20 -20 460 230" aria-hidden="true"><g transform="translate(206 98) scale(.56)">' + POT + '</g><g stroke="#2a1410" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M20 210V20M70 210V20M20 70h50M20 120h50M20 170h50" fill="none" stroke-width="10"/><rect x="-10" y="-4" width="282" height="20" rx="8" fill="#119c94"/></g></svg>';
  var HOW = ['<svg viewBox="0 0 100 100"><g transform="translate(22 8) scale(1.4)">' + PHONE.replace(/<\/?svg[^>]*>/g, '') + '</g><g transform="rotate(-38 76 66)"><path d="M70 30h13v42l-6.500 12L70 72z" fill="#ffc72c" stroke="#2a1410" stroke-width="4" stroke-linejoin="round"/></g></svg>',
    '<svg viewBox="0 0 100 100"><g stroke="#2a1410" stroke-width="4" stroke-linejoin="round"><rect x="8" y="22" width="44" height="34" rx="7" fill="#f7c96f" transform="rotate(-10 30 39)"/><rect x="48" y="46" width="44" height="34" rx="7" fill="#f7c96f" transform="rotate(9 70 63)"/></g><g stroke="#2a1410" stroke-width="5" stroke-linecap="round"><path d="M18 37l24-4M20 46l16-3M59 58l24 3M58 67l17 2"/></g></svg>',
    '<svg viewBox="0 0 100 100"><g transform="translate(8 40) rotate(-12) scale(.62)">' + IN(A.slice()) + '</g><g transform="translate(34 28) scale(.66)">' + IN(A.slice()) + '</g><g transform="translate(64 26) rotate(16) scale(.62)">' + IN(A.slice()) + '</g></svg>'].map(function (x, i) { return '<i style="--k:' + i + '">' + x + '</i>'; }).join('');
  function IN(x) { return x.replace(/<\/?svg[^>]*>/g, ''); }

  // ── Everybody is writing: a row of crackers at the counter with their notebooks, and an egg timer ──
  SC.write = function (n, P, S) {
    n.classList.add('wc-write', P.dip ? 'r3' : 'r' + P.round, 'tiles');
    var row = el('div', { class: 'wc-counter' }), t = el('div', { class: 'wc-egg' }); n.appendChild(el('div', { class: 'wc-wtop' }, [el('span', { class: 'ph', html: PHONE }), el('h2', { text: P.dip ? 'One setup for everybody!' : 'Punchlines, please!' })]));
    n.appendChild(t); S.clock(t); n.appendChild(row); var tag = phoneTag(S); if (tag) n.appendChild(tag);
    var H = host(S, n), G = {}, dn = {}, live = P.players.filter(function (p) { return P.todo[p.i]; }); n.style.setProperty('--n', Math.max(4, live.length)); n.classList.toggle('two', live.length > 6);
    live.forEach(function (p, k) { var g = G[p.i] = guy(p, 'think'), pips = el('div', { class: 'wc-pips' }); for (var i = 0; i < P.todo[p.i][1]; i++) pips.appendChild(el('i')); g.appendChild(pips); row.appendChild(g); S.anim(g, [{ transform: 'translateY(120%)' }, { transform: 'translateY(-8%)', offset: .7 }, { transform: 'none' }], { duration: 480, delay: 100 + k * 70 }); });
    S.at(2600, function f() { H.say(say('write'), 5200); S.at(11000 + Math.random() * 5000, f); });
    return { poke: poker(S, row), update: function (P) {
      live.forEach(function (p0) {
        var p = P.players[p0.i], g = G[p.i], d = P.todo[p.i], was = dn[p.i] || 0; if (!g || !d) return;
        [].forEach.call(g.querySelectorAll('.wc-pips i'), function (x, k) { x.classList.toggle('on', k < d[0]); });
        if (d[0] > was) { dn[p.i] = d[0]; S.sfx('ding', { vol: .5, rate: 1 + d[0] * .12 }); hopEl(S, g, 40); S.at(40, function () { var m = S.mid(g); S.burst(m.x, m.t, { shape: 'crumb', color: CRUMB, n: 12, speed: 26, dir: -1.57, spread: 1.8 }); }); }
        setMood(g, p, d[0] >= d[1] ? 'smug' : 'think'); g.classList.toggle('done', d[0] >= d[1]);
      });
    } };
  };

  // ── Two crackers meet: the setup, the two punchlines, the cheese, and who wrote what ──
  function cracker(S, text, side, store) {
    var bg = el('div', { class: 'ck-b' }), t = el('span', { class: 'ck-t', text: text || '' }), c = el('div', { class: 'wc-ck ' + side + (text ? '' : ' none') }, [bg, el('div', { class: 'ck-w' }, [t]), store ? el('div', { class: 'ck-store', html: BAR }) : null, el('div', { class: 'ck-sl' }), el('div', { class: 'ck-by' }), el('b', { class: 'ck-pc' })]);
    c.lay = function () { var w = c.clientWidth, h = c.clientHeight; if (w && (bg._w !== w || bg._h !== h)) { bg._w = w; bg._h = h; bg.innerHTML = text ? A.crackerBg(w, h) : '<div class="plate"></div>'; } };
    return c;
  }
  var BAR = '<svg viewBox="0 0 70 50" aria-hidden="true"><rect x="2" y="2" width="66" height="46" rx="5" fill="#fff" stroke="#2a1410" stroke-width="3"/><path d="M10 9v22M15 9v22M18 9v22M24 9v22M27 9v22M33 9v22M39 9v22M42 9v22M48 9v22M52 9v22M59 9v22" stroke="#2a1410" stroke-width="2.4"/><text x="35" y="44" text-anchor="middle" font-size="12" font-family="Grandstander" font-weight="900" fill="#e8402a">½ price</text></svg>';
  SC.match = SC.vote = SC.tally = function (n, P, S) {
    n.classList.add('wc-match', 'r' + P.round, 'sun', 'slow');
    var q = el('span', { text: P.q }), top = el('div', { class: 'wc-setup' }, [q]), L = cracker(S, P.a[0], 'l', P.store[0]), R = cracker(S, P.a[1], 'r', P.store[1]), mid = el('div', { class: 'wc-duel' }, [L, R]);
    var foot = el('div', { class: 'wc-foot' }), t = el('div', { class: 'wc-egg sm' }), num = el('div', { class: 'wc-num', html: C.range(P.n[1]).map(function (k) { return '<i' + (k < P.n[0] ? ' class="on"' : '') + '></i>'; }).join('') });
    n.appendChild(top); n.appendChild(mid); n.appendChild(foot); n.appendChild(t); n.appendChild(num); S.clock(t);
    var H = host(S, n), G = {}, st = '', two = [L, R];
    S.fit(q, 6.2, 2.4, { px: 6, py: 2.4, box: top });
    function lay() { two.forEach(function (c) { c.lay(); }); }
    two.forEach(function (c) { if (c.querySelector('.ck-t').textContent) S.fit(c.querySelector('.ck-t'), 7.6, 2.2, { box: c.querySelector('.ck-w') }); });
    P.voters.forEach(function (i) { var g = G[i] = guy(P.players[i], 'idle', { name: false }); foot.appendChild(g); }); n.style.setProperty('--v', Math.max(5, P.voters.length));
    S.anim(top, [{ transform: 'translateY(-160%) rotate(-3deg)' }, { transform: 'translateY(6%) rotate(1deg)', offset: .7 }, { transform: 'none' }], { duration: 520 }); S.sfx('whoosh');
    var d1 = P.phase !== 'match' ? 60 : 900 + Math.min(2600, P.q.length * 34), d2 = P.phase !== 'match' ? 200 : d1 + 500 + Math.min(2200, (P.a[0] || '').length * 34);
    [[L, -1, d1], [R, 1, d2]].forEach(function (x) {
      S.anim(x[0], [{ transform: 'translateX(' + x[1] * 140 + '%) rotate(' + x[1] * 50 + 'deg)', opacity: 1 }, { transform: 'translateX(' + -x[1] * 4 + '%) rotate(' + -x[1] * 5 + 'deg) scale(1.04)', offset: .62 }, { transform: 'none', opacity: 1 }], { duration: 560, delay: x[2] });
      S.at(x[2] + 300, function () { S.sfx('crunch'); S.shake(.7); var m = S.mid(x[0]); S.burst(m.x - x[1] * m.w * .2, m.y + m.h * .3, { shape: 'crumb', color: CRUMB, n: 22, speed: 34, w: m.w * .7 }); });
    });
    function tally(P) {
      n.classList.add('tallied'); var sum = P.v[0].length + P.v[1].length, d = 250;
      if (P.jinx) {
        S.sfx('roll', { dur: .9 }); [[L, 1], [R, -1]].forEach(function (x) { S.anim(x[0], [{ transform: 'none' }, { transform: 'translateX(' + -x[1] * 14 + '%) rotate(' + -x[1] * 6 + 'deg)', offset: .5 }, { transform: 'translateX(' + x[1] * 46 + '%) rotate(' + x[1] * 9 + 'deg)' }], { duration: 900, easing: 'cubic-bezier(.6,0,.9,.5)' }); });
        S.at(900, function () { S.sfx('crumble'); S.sfx('gong'); S.shake(2.4); two.forEach(function (c) { smash(c); }); var j = letters('Jinx!', 'jinx'); n.appendChild(j); slam(S, j, 80); H.say(say('jinx')); });
        S.at(1900, function () { by(P); }); return;
      }
      if (P.walk !== null) { by(P); H.say(say('walk')); S.at(500, function () { pts(P); S.sfx('tada'); }); return; }
      // the slices go over one at a time, quicker and quicker
      var all = []; P.v.forEach(function (l, s) { l.forEach(function (i) { all.push([i, s]); }); }); all = C.shuffle(all); var gap = Math.min(330, 2300 / Math.max(1, all.length));
      all.forEach(function (v, k) { S.at(d + k * gap, function () { fly(P, v[0], v[1], k); }); });
      var end = d + all.length * gap + 500;
      S.at(end, function () {
        if (!sum) { H.say(say('none')); S.sfx('womp'); by(P); return; }
        two.forEach(function (c, s) { var pc = c.querySelector('.ck-pc'); pc.classList.add('on'); var v = Math.round(P.v[s].length / sum * 100), t0 = performance.now(); (function f(t) { var k = Math.min(1, (t - t0) / 600); pc.textContent = Math.round(v * k) + '%'; if (k < 1 && pc.isConnected && !S.calm) requestAnimationFrame(f); else pc.textContent = v + '%'; })(t0); });
        S.sfx('roll', { dur: .6, vol: .7 });
      });
      S.at(end + 800, function () {
        if (!sum) return; var w = P.v[0].length === P.v[1].length ? -1 : P.v[0].length > P.v[1].length ? 0 : 1;
        by(P); pts(P);
        if (P.sweep !== null) {
          var lose = two[1 - P.sweep]; S.sfx('crumble'); S.shake(2.2); smash(lose); S.sfx('gasp', { at: 100 });
          S.at(650, function () { var b = el('div', { class: 'wc-tc ' + (P.sweep ? 'l' : 'r') }, [letters('Total', 'crumble'), letters('crumble!', 'crumble')]); n.appendChild(b); [].forEach.call(b.querySelectorAll('span'), function (c, i) { S.anim(c, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.3) rotate(8deg)', offset: .6 }, { transform: 'none' }], { duration: 380, delay: i * 34 }); }); S.sfx('tada'); S.sfx('cheer', { at: 200, dur: 1.8, vol: .8 }); H.say(say('sweep')); S.burst(S.mid(two[P.sweep]).x, S.mid(two[P.sweep]).y, { shape: 'star', color: CHEESE, n: 40, speed: 60 }); });
        } else if (w >= 0) { two[w].classList.add('won'); two[1 - w].classList.add('lost'); S.sfx('tada', { vol: .8 }); S.sfx('clap', { at: 200, vol: .7 }); var m = S.mid(two[w]); S.burst(m.x, m.t, { shape: 'confetti', color: ['#ffc72c', '#e8402a', '#119c94', '#fff3d6'], n: 34, speed: 56, dir: -1.57, spread: 2 }); H.say(say(Math.abs(P.v[0].length - P.v[1].length) < 2 && sum > 2 ? 'close' : 'win')); }
        else { S.sfx('ding'); H.say(say('close')); }
      });
    }
    function smash(c) { var m = S.mid(c); c.classList.add('smash'); S.burst(m.x, m.y, { shape: 'crumb', color: CRUMB, n: 90, speed: 58, w: m.w * .8, h: m.h * .7, size: 1.3, life: 1.5 }); var b = c.querySelector('.ck-b'), h = ''; if (!S.calm) { for (var i = 0; i < 6; i++) h += '<div class="shard" style="--k:' + i + '">' + b.innerHTML + '</div>'; b.innerHTML = h; b._w = 0; } }
    function fly(P, i, s, k) {
      var g = G[i], box = two[s].querySelector('.ck-sl'), p = P.players[i], sl = el('div', { class: 'wc-sl', style: { '--c': p.color, '--r': (Math.random() * 26 - 13) + 'deg' }, html: A.slice() + '<span>' + A.char(p.look, p.color, 'happy') + '</span>' }); box.appendChild(sl); box.style.setProperty('--m', box.children.length);
      var b = S.mid(sl), a = g ? S.mid(g) : { x: b.x, y: b.y + 300 };
      S.sfx('swish', { vol: .5, rate: 1 + k * .05 });
      S.anim(sl, [{ transform: 'translate(' + (a.x - b.x) + 'px,' + (a.y - b.y) + 'px) scale(.3) rotate(-300deg)' }, { transform: 'translate(' + (a.x - b.x) * .4 + 'px,' + ((a.y - b.y) * .3 - S.u() * 18) + 'px) scale(1.5) rotate(-90deg)', offset: .6 }, { transform: 'scale(1) rotate(var(--r))' }], { duration: 430, easing: 'ease-in' });
      S.at(400, function () { S.sfx('slap', { rate: .9 + k * .07 }); S.anim(two[s], [{ transform: 'none' }, { transform: 'translateY(1.6%) rotate(' + (s ? .7 : -.7) + 'deg)' }, { transform: 'none' }], { duration: 160, fill: 'none' }); });
      if (g) { setMood(g, p, 'happy'); g.classList.add('thrown'); }
    }
    function by(P) { two.forEach(function (c, s) { var p = P.players[P.by[s]], b = c.querySelector('.ck-by'), w = P.pts[s] > P.pts[1 - s]; b.appendChild(guy(p, P.jinx ? 'shock' : w ? 'win' : 'sad')); S.anim(b.firstChild, [{ transform: 'translateY(90%) scale(.6)' }, { transform: 'translateY(-10%)', offset: .7 }, { transform: 'none' }], { duration: 460, delay: s * 90 }); }); S.sfx('boing', { vol: .6 }); }
    function pts(P) { two.forEach(function (c, s) { if (!P.pts[s]) return; var b = el('b', { class: 'wc-pts' }); c.appendChild(b); S.count(b, 0, P.pts[s], 800, '+'); S.anim(b, [{ transform: 'translateY(60%) scale(.3)', opacity: 0 }, { transform: 'translateY(-12%) scale(1.2)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 520 }); }); S.sfx('coin'); }
    return { lay: lay, poke: poker(S, n), update: function (P) {
      P.voters.forEach(function (i) { if (G[i] && P.phase !== 'tally') { var on = P.voted.indexOf(i) >= 0; if (on && !G[i].classList.contains('voted')) { G[i].classList.add('voted'); S.sfx('pop', { vol: .6 }); hopEl(S, G[i], 30); } setMood(G[i], P.players[i], on ? 'smug' : 'think'); } });
      if (st !== P.phase) { st = P.phase; n.classList.toggle('voting', st === 'vote'); if (st === 'vote') { S.sfx('chime'); H.say(say('vote'), 3000); } if (st === 'tally') S.at(60, function () { tally(P); }); }
    } };
  };

  // ── The scores, as a Nutrition Facts label ──
  SC.scores = function (n, P, S) {
    n.classList.add('wc-scores', 'tiles', 'r' + P.round);
    var ps = P.players.filter(function (p) { return !p.left; }), now = ps.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; }), was = ps.slice().sort(function (a, b) { return b.was - a.was || a.i - b.i; }), top = Math.max(1, now[0].score);
    var rows = el('div', { class: 'nf-rows', style: { '--n': ps.length } }), lab = el('div', { class: 'wc-nf' }, [el('h2', { text: 'Nutrition Facts' }), el('div', { class: 'nf-s' }, [el('span', { text: 'Serving size' }), el('b', { text: ps.length + ' wise crackers' })]), el('div', { class: 'nf-c' }, [el('span', { text: 'Points per serving' }), el('small', { text: '% daily cheese' })]), rows]);
    n.appendChild(lab); var H = host(S, n, 'up'), R = {}, sum = now.reduce(function (a, p) { return a + p.score; }, 0) || 1;
    was.forEach(function (p, k) { var r = R[p.i] = el('div', { class: 'nf-r', style: { '--k': k, '--c': p.color } }, [el('div', { class: 'nf-f', html: A.char(p.look, p.color, 'idle') }), el('b', { text: p.name }), el('span', { class: 'nf-p', text: fmt(p.was) }), el('span', { class: 'nf-d', text: '' }), el('i', { class: 'nf-bar' })]); r.dataset.i = p.i; rows.appendChild(r); });
    S.anim(lab, [{ transform: 'translateY(110%) rotate(9deg)' }, { transform: 'translateY(-2%) rotate(-3deg)', offset: .7 }, { transform: 'rotate(-1.5deg)' }], { duration: 620 }); S.sfx('whoosh'); S.at(400, function () { S.sfx('slap'); });
    S.at(1200, function () { ps.forEach(function (p) { S.count(R[p.i].querySelector('.nf-p'), p.was, p.score, 1300); R[p.i].querySelector('.nf-d').textContent = Math.round(p.score / sum * 100) + '%'; R[p.i].classList.add('on'); R[p.i].style.setProperty('--w', (p.score / top).toFixed(3)); }); S.sfx('roll', { dur: 1.3, vol: .6 }); });
    S.at(2700, function () { var mv = false; now.forEach(function (p, k) { if (R[p.i].style.getPropertyValue('--k') !== String(k)) mv = true; R[p.i].style.setProperty('--k', k); R[p.i].classList.toggle('top', k === 0); }); S.sfx(mv ? 'zip' : 'pop'); S.at(500, function () { S.sfx('ding'); R[now[0].i].querySelector('.nf-f').innerHTML = A.char(now[0].look, now[0].color, 'win'); H.say(say('scores')); }); });
    return { poke: function (i) { var r = R[i]; if (r) { S.sfx('boing', { vol: .4 }); S.anim(r.querySelector('.nf-f'), [{ transform: 'none' }, { transform: 'translateY(-40%) rotate(20deg)' }, { transform: 'none' }], { duration: 400, fill: 'none' }); } } };
  };

  // ── The Big Dip ──
  SC.dip = SC.dipvote = SC.dipped = function (n, P, S) {
    n.classList.add('wc-dip', 'r3', 'sun', 'slow'); var N = P.items.length;
    var q = el('span', { text: P.q }), top = el('div', { class: 'wc-setup' }, [q]), grid = el('div', { class: 'wc-grid g' + N }), pot = el('div', { class: 'wc-pot', html: '<svg viewBox="-30 -6 480 206" aria-hidden="true">' + POT + '</svg>' }), foot = el('div', { class: 'wc-foot' }), t = el('div', { class: 'wc-egg sm' });
    n.appendChild(top); n.appendChild(grid); n.appendChild(pot); n.appendChild(foot); n.appendChild(t); S.clock(t); var H = host(S, n), ck = [], G = {}, st = '';
    S.fit(q, 5.6, 2.2, { px: 6, py: 2.2, box: top });
    n.style.setProperty('--gc', S.tall() ? (N > 6 ? 2 : N > 3 ? 2 : 1) : N <= 3 ? N : N === 4 ? 2 : N <= 6 ? 3 : 4);
    P.items.forEach(function (x, k) { var c = cracker(S, x.a, 'g', x.store); ck.push(c); grid.appendChild(c); });
    function lay() { n.style.setProperty('--gc', S.tall() ? (N > 3 ? 2 : 1) : N <= 3 ? N : N === 4 ? 2 : N <= 6 ? 3 : 4); ck.forEach(function (c) { c.lay(); }); }
    requestAnimationFrame(function () { ck.forEach(function (c) { S.fit(c.querySelector('.ck-t'), 4.6, 1.7, { box: c.querySelector('.ck-w') }); }); });
    P.players.filter(function (p) { return !p.left; }).forEach(function (p) { var g = G[p.i] = guy(p, 'think', { name: false }); foot.appendChild(g); }); n.style.setProperty('--v', foot.children.length > 7 ? Math.ceil(foot.children.length / 2) : Math.max(5, foot.children.length));
    S.anim(top, [{ transform: 'translateY(-160%)' }, { transform: 'none' }], { duration: 480 }); S.sfx('whoosh');
    var d0 = P.phase === 'dip' ? 1500 : 60, dk = P.phase === 'dip' ? 520 : 60;
    ck.forEach(function (c, k) { S.anim(c, [{ transform: 'translateY(90vh) rotate(' + (k % 2 ? 60 : -60) + 'deg)' }, { transform: 'translateY(-5%) rotate(' + (k % 2 ? -4 : 4) + 'deg)', offset: .72 }, { transform: 'none' }], { duration: 560, delay: d0 + k * dk }); S.at(d0 + 300 + k * dk, function () { S.sfx('crunch', { vol: .7, rate: .85 + k * .05 }); }); });
    function dipped(P) {
      n.classList.add('tallied'); var order = P.rank, topN = Math.min(3, order.length), pos = {}; P.items.forEach(function (x, k) { pos[x.i] = k; });
      order.forEach(function (i, k) {
        var c = ck[pos[i]], p = P.players[i], left = order.length - k, at = 500 + k * 1500;
        S.at(at, function () {
          var b = c.querySelector('.ck-by'); b.appendChild(guy(p, left === 1 ? 'win' : left <= 3 ? 'happy' : 'shock')); S.sfx('boing', { vol: .6 }); S.anim(b.firstChild, [{ transform: 'translateY(80%) scale(.5)' }, { transform: 'none' }], { duration: 300 });
          (P.got[i] || []).forEach(function (v, z) { S.at(140 + z * 90, function () { var w = P.players[v[0]], sl = el('div', { class: 'wc-sl m' + v[1], style: { '--c': w.color, '--r': (Math.random() * 24 - 12) + 'deg' }, html: A.slice(['#ffc72c', '#dfe6ec', '#e0924a'][v[1]]) + '<span>' + A.char(w.look, w.color, 'happy') + '</span>' }); c.querySelector('.ck-sl').appendChild(sl); S.sfx('slap', { vol: .6, rate: 1 + z * .08 }); S.anim(sl, [{ transform: 'scale(2.6) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1) rotate(var(--r))', opacity: 1 }], { duration: 180 }); }); });
          S.at(560, function () { if (P.pts[i]) { var e = el('b', { class: 'wc-pts' }); c.appendChild(e); S.count(e, 0, P.pts[i], 380, '+'); } });
        });
        // all but the best three go for a swim
        if (left > topN) S.at(at + 1000, function () {
          var a = S.mid(c), b = S.mid(pot); S.sfx('down', { vol: .5 });
          S.anim(c, [{ transform: 'none' }, { transform: 'translate(' + (b.x - a.x) * .5 + 'px,' + (-S.u() * 8) + 'px) rotate(120deg) scale(.7)', offset: .45 }, { transform: 'translate(' + (b.x - a.x) + 'px,' + (b.y - a.y) + 'px) rotate(300deg) scale(.25)', opacity: 1, offset: .98 }, { transform: 'translate(' + (b.x - a.x) + 'px,' + (b.y - a.y) + 'px) scale(.2)', opacity: 0 }], { duration: 620, easing: 'ease-in' });
          S.at(560, function () { S.sfx('plop'); S.sfx('bubbles', { at: 80, vol: .7 }); S.burst(b.x, b.t + b.h * .15, { shape: 'drop', color: CHEESE, n: 26, speed: 44, dir: -1.57, spread: 1.3, size: .9 }); });
        });
        if (left === 1) S.at(at + 900, function () { c.classList.add('gold'); S.sfx('tada'); S.sfx('cheer', { at: 250 }); S.shake(1); var m = S.mid(c); S.burst(m.x, m.y, { shape: 'drop', color: CHEESE, n: 60, speed: 60, size: 1.1 }); S.burst(m.x, m.t, { shape: 'confetti', color: ['#ffc72c', '#e8402a', '#119c94', '#fff3d6'], n: 60, speed: 70, dir: -1.57, spread: 2.2 }); H.say(say('win')); });
      });
    }
    return { lay: lay, poke: poker(S, n), update: function (P) {
      if (P.phase !== 'dipped') P.players.forEach(function (p) { if (!G[p.i]) return; var on = P.voted.indexOf(p.i) >= 0; if (on && !G[p.i].classList.contains('voted')) { G[p.i].classList.add('voted'); S.sfx('pop', { vol: .6 }); hopEl(S, G[p.i], 30); } setMood(G[p.i], p, on ? 'smug' : 'think'); });
      if (st !== P.phase) { st = P.phase; n.classList.toggle('voting', st === 'dipvote'); if (st === 'dipvote') { S.sfx('chime'); H.say(say('vote'), 3000); } if (st === 'dipped') S.at(60, function () { dipped(P); }); }
    } };
  };

  // ── The new Big Cheese ──
  var AW = { sweep: ['Heavy Crumbler', 'broom'], swept: ['Most Crumbled', 'crumb'], store: ['Store Regular', 'bar'], cheese: ['Extra Cheesy', 'slice'] };
  SC.crown = SC.over = function (n, P, S) {
    n.classList.add('wc-crown', 'sun', 'r3'); var ps = P.players, w = P.order.filter(function (i) { return P.place[i] === 1; }), rest = P.order.filter(function (i) { return P.place[i] > 1 && !ps[i].left; });
    var ttl = letters(w.length > 1 ? 'The Big Cheeses!' : 'The Big Cheese!', 'ttl'), pod = el('div', { class: 'wc-pod' }), nm = el('div', { class: 'wc-wn' }, [el('b', { text: w.map(function (i) { return ps[i].name; }).join(' & ') }), el('span', { text: fmt(ps[w[0]].score) })]), rs = el('div', { class: 'wc-rest' }), aw = el('div', { class: 'wc-aw' });
    n.appendChild(ttl); n.appendChild(pod); n.appendChild(nm); n.appendChild(rs); n.appendChild(aw); n.style.setProperty('--w', w.length);
    var guys = w.map(function (i) { var g = guy(ps[i], 'win', { name: false, o: { hat: 1 } }); pod.appendChild(g); return g; }); pod.appendChild(el('div', { class: 'wc-block' }));
    rest.forEach(function (i) { rs.appendChild(el('div', { class: 'wc-rr' }, [el('i', { text: Couch.ord(P.place[i]) }), guy(ps[i], 'idle'), el('span', { text: fmt(ps[i].score) })])); }); rs.style.setProperty('--n', Math.max(3, rest.length));
    var H = host(S, n, 'up');
    [].forEach.call(ttl.children, function (c, i) { S.anim(c, [{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.25) rotate(8deg)', offset: .65 }, { transform: 'none' }], { duration: 420, delay: 1700 + i * 45 }); });
    S.sfx('roll', { dur: 1.5 }); S.anim(pod, [{ transform: 'translateY(120%)' }, { transform: 'translateY(-4%)', offset: .8 }, { transform: 'none' }], { duration: 1200, delay: 300, easing: 'cubic-bezier(.3,.7,.4,1)' });
    S.at(1650, function () { S.sfx('tada'); S.sfx('cheer', { at: 300, dur: 3 }); S.shake(1.4); rain(); });
    function rain() { var u = S.u(), m = S.mid(pod); [-1, 1].forEach(function (d) { S.burst(m.x + d * u * 40, m.y + u * 20, { color: ['#ffc72c', '#e8402a', '#119c94', '#fff3d6', '#ff7ab8'], n: 70, speed: 95, dir: -1.57 - d * .35, spread: .7, life: 2.6, g: 46, size: .8 }); }); }
    S.anim(nm, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 420, delay: 2500 }); S.at(2600, function () { S.sfx('stamp'); H.say(say('crown'), 6000); });
    [].forEach.call(rs.children, function (r, k) { S.anim(r, [{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 3300 + k * 130 }); S.at(3300 + k * 130, function () { S.sfx('tock'); }); });
    var cards = []; if (P.top) cards.push(['Best bite', P.top.i, P.top.a, 'q']); P.awards.forEach(function (a) { cards.push([AW[a.id][0], a.i, '', a.id]); });
    cards.slice(0, 3).forEach(function (c, k) { var p = ps[c[1]], e = el('div', { class: 'wc-card ' + c[3] }, [el('small', { text: c[0] }), el('div', { class: 'f', style: { '--c': p.color }, html: A.char(p.look, p.color, c[3] === 'swept' ? 'sad' : 'happy') }), c[2] ? el('p', { class: 'q', text: quo(c[2]) }) : null, el('b', { text: p.name })]); aw.appendChild(e); S.anim(e, [{ transform: 'translateX(-130%) rotate(-30deg)' }, { transform: 'none' }], { duration: 480, delay: 4800 + k * 900 }); S.at(4900 + k * 900, function () { S.sfx('slap'); S.sfx('coin', { at: 200 }); }); });
    S.at(5200, function f() { rain(); S.sfx('clap', { vol: .4 }); S.at(3600, f); });
    return { poke: poker(S, n) };
  };
  SC.blank = function () { return {}; };

  // ── Between scenes ──
  // A round starts with a giant cracker rolling through; the fondue comes down over everything before the Big Dip and at the
  // end; a match or the scores are wiped in by a quick swipe of the counter cloth.
  function wipe(node, P, W, swap, done) {
    var w = W.w, h = W.h;
    if ((P.phase === 'ready' && P.dip) || P.phase === 'crown') {
      var x = '', n = 9, i; for (i = 0; i < n; i++) x += '<path class="dr" style="--d:' + (i * 7 % 5) * 45 + 'ms" d="M' + (i * 100 - 6) + ' -900h112V' + (120 + (i * 53 % 90)) + 'a56 56 0 0 1-112 0z" fill="#ffc72c"/>';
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

  // The music: a kitchen that swings
  var T = window.CouchSound.track;
  T('wc_lobby', { bpm: 132, per: 2, swing: .28, v: [
    ['bass', 'C3 . E3 . G3 . A3 . F3 . A3 . C4 . A3 . D3 . F3 . A3 . C4 . G3 . B2 . D3 . F3 .', .8],
    ['marimba', '. E4+G4 . . E4+A4 . G4 . . F4+A4 . . A4+C5 . F4 . . F4+A4 . . D5 . C5 A4 . G4+B4 . . F4 D4 B3 .', .62],
    ['kick', 'x . . . x . . . x . . . x . . x', .6], ['clap', '. . x . . . x . . . x . . . x .', .5], ['hat', 'x o x o x o x x', .7]] });
  T('wc_write', { bpm: 104, per: 2, swing: .3, v: [
    ['bass', 'A2 . . E3 . . G3 . F2 . . C3 . . E3 . D3 . . A2 . . C3 . E3 . . B2 . . G#2 .', .62],
    ['pluck', '. . C5 . E5 . . . . . A4 . C5 . . . . . F4 . A4 . . D5 . . G#4 . B4 . E4 .', .5],
    ['block', 'x . . o x . o . ', .55], ['shake', 'o x o x', .7]] });
  T('wc_vote', { bpm: 126, per: 2, swing: .2, v: [
    ['bass', 'E2 . E2 E3 . E2 G2 . A2 . A2 A3 . G2 F#2 .', .75], ['clav', '. E4+B4 . . E4+B4 . . D4+A4 . E4+C5 . . E4+C5 . D4 .', .7], ['kick', 'x . x . x . x .', .55], ['snare', '. . x . . . x o', .5], ['hat', 'x x', .5]] });
  T('wc_dip', { bpm: 112, per: 2, swing: .16, v: [
    ['tuba', 'D2 . A2 . D2 . A2 . Bb1 . F2 . A1 . E2 .', .85], ['kazoo', 'D4_ . F4 E4 D4 . A4_ . Bb4 A4 G4 F4 E4_ . C#4 .', .7], ['marimba', '. D5 . F5 . A5 . F5 . D5 . F5 . C#5 . E5', .32], ['clap', '. . . . x . . . . . . . x . x .', .5], ['shake', 'x o', .7]] });
  T('wc_win', { bpm: 144, per: 2, swing: .26, v: [
    ['tuba', 'C2 . G2 . C2 . G2 . F2 . C3 . F2 . C3 . D2 . A2 . G2 . D3 . C2 . G2 . C2 G2 A2 B2', .9], ['kazoo', 'G4 . C5 . E5_ . D5 C5 A4 . C5 . F5_ . E5 D5 F5 . A5 . G5 . F5 . E5_ . C5_ . . . . .', .8], ['marimba', '. E5 . G5 . E5 . G5 . F5 . A5 . F5 . A5 . F5 . A5 . F5 . B5 . E5 . G5 . E5 . .', .4], ['kick', 'x . . . x . . .', .7], ['snare', '. . x . . . x x', .55], ['hat', 'x x', .6]] });

  A.crackerRound = function () { var d = '', n = 34, r = 92, i, a; for (i = 0; i <= n; i++) { a = i * 2 * Math.PI / n; d += (i ? 'A9.2 9.200 0 0 1 ' : 'M') + (100 + Math.cos(a) * r).toFixed(1) + ' ' + (100 + Math.sin(a) * r).toFixed(1); } var h = ''; [[0, 1], [38, 6], [68, 12]].forEach(function (c) { for (i = 0; i < c[1]; i++) { a = i * 2 * Math.PI / c[1]; h += '<circle cx="' + (100 + Math.cos(a) * c[0]).toFixed(1) + '" cy="' + (100 + Math.sin(a) * c[0]).toFixed(1) + '" r="3.400" fill="#a8641f"/>'; } }); return '<svg viewBox="-4 -4 208 208" aria-hidden="true"><path d="' + d + 'Z" fill="#f7c96f" stroke="#2a1410" stroke-width="3"/><circle cx="100" cy="100" r="82" fill="none" stroke="#dc9a3d" stroke-width="3"/>' + h + '</svg>'; };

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
        var b = el('button', { type: 'button', class: 'wp-ans', onclick: function () { if (hit) return; hit = true; b.classList.add('hit'); b.appendChild(el('span', { class: 'wp-slap', html: A.slice() })); Kit.haptic('success'); Kit.sfx('pop'); setTimeout(function () { H.send({ t: 'vote', v: s }); }, 420); } }, [el('span', { class: 'bg' }), el('span', { class: 'tx', text: a })]); return b;
      }))); return {};
    },
    // Up to three, in order: gold, silver, bronze. A second tap takes one back
    dip: function (n, y, H) {
      var pick = [], bs = {}, MC = ['#ffc72c', '#dfe6ec', '#e0924a'];
      n.classList.add('top'); n.appendChild(qOf(y.q));
      var need = el('div', { class: 'wp-need', 'aria-hidden': 'true' }, C.range(y.picks).map(function (k) { return el('i', { html: A.slice(MC[k]) }); })); n.appendChild(need);
      n.appendChild(el('div', { class: 'wp-list' }, y.items.map(function (x) { var b = bs[x.i] = el('button', { type: 'button', class: 'wp-row', 'aria-pressed': 'false', onclick: function () { var k = pick.indexOf(x.i); if (k >= 0) pick.splice(k, 1); else if (pick.length < y.picks) pick.push(x.i); else pick[y.picks - 1] = x.i; Kit.haptic('light'); Kit.sfx('pop'); paint(); } }, [el('span', { class: 'sl' }), el('span', { class: 'tx', text: x.a })]); return b; })));
      var go = el('button', { type: 'button', class: 'cp-go big', html: Kit.icon('check') + '<span>Hand them out</span>', onclick: function () { if (!pick.length) return; go.disabled = true; Kit.haptic('success'); H.send({ t: 'dip', v: pick }); } }); n.appendChild(el('div', { class: 'wp-dock' }, [go]));
      function paint() { y.items.forEach(function (x) { var k = pick.indexOf(x.i), b = bs[x.i], s = b.firstChild; b.classList.toggle('on', k >= 0); b.setAttribute('aria-pressed', k >= 0); if (s.dataset.k !== k + '') { s.dataset.k = k; s.innerHTML = k >= 0 ? A.slice(MC[k]) + '<b>' + (k + 1) + '</b>' : ''; } }); [].forEach.call(need.children, function (e, k) { e.classList.toggle('used', k < pick.length); }); go.disabled = !pick.length; }
      paint(); return { timeUp: function () { if (pick.length) H.send({ t: 'dip', v: pick }); } };
    }
  };

  // ── What is kept ──
  function seenOf(k) { try { return JSON.parse(localStorage.getItem('wisecrackers_seen') || '{}')[k] || []; } catch (e) { return []; } }
  function keep(o) { if (window.__KIT_DEMO) return; try { var s = JSON.parse(localStorage.getItem('wisecrackers_seen') || '{}'), W = window.WISE_DATA; Object.keys(o).forEach(function (k) { var max = k === 'p' ? W.prompts.length : W.dips.length, l = (s[k] || []).filter(function (x) { return o[k].indexOf(x) < 0; }).concat(o[k]); s[k] = l.slice(-Math.floor(max * .75)); }); localStorage.setItem('wisecrackers_seen', JSON.stringify(s)); } catch (e) {} }
  function quo(t) { return /[“”]/.test(t) ? t : '“' + t + '”'; }
  function record(G) {
    var r = C.ranks(G), ps = G.players, core = window.WiseCore, W = r.order.filter(function (i) { return r.place[i] === 1; }), hl = [], top = core.topLine(G), aw = core.awards(G);
    if (top) hl.push(ps[top.i].name + ' got the most cheese for ' + quo(top.a));
    aw.forEach(function (a) { var n = ps[a.i].name; hl.push(a.id === 'sweep' ? n + ' left ' + (a.n === 1 ? 'one rival' : a.n + ' rivals') + ' in crumbs' : a.id === 'swept' ? n + ' was crumbled ' + a.n + ' times' : a.id === 'store' ? n + ' used ' + a.n + ' store-bought punchlines' : n + ' collected ' + a.n + ' slices of cheese'); });
    return { players: ps.map(function (p) { return { name: p.name, score: p.score, color: p.color, cpu: p.cpu, place: 0 }; }).map(function (p, i) { p.place = r.place[i]; return p; }).filter(function (p, i) { return !ps[i].left || p.score > 0; }),
      winner: W.map(function (i) { return ps[i].name; }).join(' and '), rounds: G.rounds + 1, highlights: hl.slice(0, 4),
      detail: { best: G.best.slice().sort(function (a, b) { return b.v / b.t - a.v / a.t || b.v - a.v; }).slice(0, 8).map(function (b) { return { q: b.q, a: b.a, n: ps[b.i].name, v: b.v, t: b.t }; }), looks: ps.map(function (p) { return p.look; }) },
      rank: r.order.filter(function (i) { return !ps[i].left || ps[i].score > 0; }).map(function (i) { return { name: ps[i].name, score: ps[i].score, color: ps[i].color, cpu: ps[i].cpu, place: r.place[i] }; }),
      sub: fmt(ps[W[0]].score) + ' points' };
  }
  var RULES = '<p class="goal">Write the funniest punchline and collect the most cheese. The Big Cheese runs the show on the TV, and everyone plays on their own phone.</p>' +
    '<h3>Joining</h3><ul><li>Tap <b>Play on the TV</b> on the device that will show the game. Point your phone’s camera at the code, or type the four letters at ' + location.host + '/join.</li><li>3 to 12 players. Computer players fill the empty seats.</li><li>The first person in starts the show.</li></ul>' +
    '<h3>Rounds 1 and 2</h3><ul><li>You get two setups and write a punchline for each. One other player gets each of the same setups.</li><li>The two punchlines meet on the TV. Everyone else gives a slice of cheese to the one they like.</li><li>Each matchup is worth <b>600 points</b>, shared by how the votes split. In round 2 it’s <b>1,200</b>.</li><li><b>Total crumble</b>: win every vote (at least two) for <b>200 more</b>, or 400 in round 2.</li><li><b>Jinx</b>: if both players write the same thing, nobody scores.</li></ul>' +
    '<h3>Store-bought</h3><p>Stuck? The half price sticker writes one for you. It scores half.</p>' +
    '<h3>The Big Dip</h3><p>Everyone answers the same setup. Then you hand out a gold slice (<b>300</b>), a silver (<b>200</b>), and a bronze (<b>100</b>). You can’t pick your own.</p>' +
    '<h3>Winning</h3><p>The highest score at the end takes the Big Cheese’s hat.</p>';

  window.WiseShow = { say: SAY, def: {
    id: 'wisecrackers', page: 'wisecrackers', core: window.WiseCore, looks: A.looks, colors: ['#ffc72c', '#22b8ad', '#ff7ab8', '#8fd14f', '#4aa3ff', '#ff9838', '#b07cff', '#f7e9c6', '#7be0c3', '#c98f5a', '#ffffff', '#d9b3ff'],
    char: A.char, logo: A.logo, edge: '#e8402a', scenes: SC, pads: PADS, wipe: wipe, wipes: function (P, prev) { return prev.phase !== 'lobby' || P.phase === 'ready'; },
    waits: { ready: 1, write: 1, vote: 1, dipvote: 1 }, secret: { write: 1 },
    music: { lobby: 'wc_lobby', ready: 'wc_vote', write: 'wc_write', match: 'wc_vote', vote: 'wc_vote', tally: 'wc_vote', scores: 'wc_lobby', dip: 'wc_dip', dipvote: 'wc_dip', dipped: 'wc_dip', crown: 'wc_win', over: 'wc_win' },
    options: [
      { id: 'rounds', label: 'Length', value: '2', choices: [['2', 'Full show', 'Two rounds of matchups, then the Big Dip. About 20 minutes with six.'], ['1', 'Short show', 'One round of matchups, then the Big Dip. About 12 minutes with six.']] },
      { id: 'timer', label: 'Writing time', value: '1', choices: [['1', '90 seconds', '90 seconds to write your punchlines.'], ['slow', '3 minutes', 'Twice as long, for younger players.'], ['0', 'No timer', 'The show waits until everyone is done.']] }
    ],
    rules: RULES, seenIn: function (G) { G.seenP = seenOf('p'); G.seenD = seenOf('d'); }, seen: function (G) { if (G.phase === 'write') { var o = {}; if (G.dip) o.d = G.newD || []; else o.p = G.newP || []; keep(o); } }, record: record
  } };
})();
