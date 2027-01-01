// Weigh In's demo (demo.js; CLAUDE.md, Demos): you against three computer players on one device, about a minute.
// It opens on round 1's get-ready scene; you send a clue that is already written for a notch near the lovely end, the
// others hang their weights, and then you hang yours for somebody else's clue. The two drawing rounds are shown by one
// drawing from round 3.
(function () {
  'use strict';
  var X = window.__couch;
  function G() { return X.G(); }
  var BOTS = ['Bender', 'EVE', 'Johnny 5'];
  function q(s) { return function () { return document.querySelector(s); }; }
  function on() { X.advance(); }

  Kit.demoScript({
    intro: 'Here’s how a round of Weigh In goes. A giant scale runs from one idea to another, and your clue tells everyone which notch is yours.',
    beats: 9,
    end: 'Say it, draw it, and mash two things together for double points. The highest score is the heavyweight champion.',
    start: function () {
      X.hold(true);   // (the show goes on when the demo says so, not by its own clock)
      var me = (localStorage.getItem('my_name') || '').trim() || 'You';
      X.one({ options: { timer: '0' }, players: [{ name: me }].concat(BOTS.map(function (n) { return { name: n, cpu: true }; })) });
      G().players.forEach(function (p, i) { p.look = [0, 3, 6, 9][i]; }); X.changed(true);
    },
    steps: async function (D) {
      await D.wait(1500);
      await D.you('.cp-rdy', 'Each round opens with a moment to get ready. Tap when you are.', { until: function () { return G().phase !== 'ready' || !!(G().ready && G().ready[0]); }, autoTap: q('.cp-rdy') });
      await D.set(function () {
        var g = G(); if (g.phase === 'ready') X.core.next(g);
        g.c = [{ i: 0, k: 'write', ask: 'Something you might smell', a: 'Heavenly', b: 'Run!', spot: 15, text: null, g: {} }, { i: 2, k: 'write', ask: 'A way to get to work', a: 'Boring', b: 'Legendary', spot: 85, text: 'Riding an ostrich', g: {} }];
        g.draft = { 0: { text: 'Warm cookies' } }; X.changed(true);
      });
      await D.wait(900);
      await D.say('Only you can see your notch. 1 is Heavenly and 10 is Run!, so notch 2 is a very good smell.', { at: '.sp-sc' });
      await D.you('.cp-row:not(.cp-sure) .cp-go', 'Warm cookies belong right about there. Look it over.', { until: function () { return !!document.querySelector('.cp-write-on.asking'); }, autoTap: q('.cp-row:not(.cp-sure) .cp-go') });
      await D.wait(450); await D.you('.cp-sure .cp-go', 'Send your clue.', { until: function () { return G().c[0].text !== null; }, autoTap: q('.cp-sure .cp-go') });
      await D.wait(500); await D.set(function () { if (G().phase === 'make') on(); });
      await D.wait(2600);
      await D.set(function () { on(); var g = G(); [[1, 15, 0], [2, 35, 0], [3, 15, 1]].forEach(function (x) { X.core.act(g, x[0], { t: 'guess', v: x[1], big: !!x[2] }); }); X.changed(); });
      await D.say('Everyone else hangs their weight on the notch your clue makes them think of.', { pos: 'bottom', wait: 3000 });
      await D.set(function () { on(); });
      await D.wait(8600);
      await D.say('The closer they hang, the more they score, and a clue that brings them close pays you too.', { pos: 'bottom', wait: 3600 }); D.clear();
      await D.set(function () { on(); });
      await D.wait(2600);
      await D.set(function () { on(); var g = G(); [[1, 75], [3, 85]].forEach(function (x) { X.core.act(g, x[0], { t: 'guess', v: x[1], big: false }); }); X.changed(); });
      await D.wait(700);
      await D.say('Now somebody else has a clue. How legendary is riding an ostrich to work?', { at: '.sp-clue', wait: 3200 });
      var aim = document.createElement('i'); aim.style.cssText = 'position:absolute;width:2px;height:2px;top:50%;left:77%;pointer-events:none'; document.querySelector('.sp-sc.drag').appendChild(aim);
      await D.drag('.sp-w', aim);
      await D.you('.sp-guess .cp-go', 'That looks right. Lock it in.', { until: function () { return !!G().c[1].g[0]; }, autoTap: q('.sp-guess .cp-go') });
      await D.wait(400); await D.set(function () { if (G().phase === 'guess') on(); });
      await D.wait(8300);
      await D.set(function () {   // the last round: a drawing that has to be some of both
        var g = G(); g.round = 4; g.kind = 'mash'; g.at = -1; g.art = g.art || {};
        X.core.next(Object.assign(g, { phase: 'ready' }));
        g.c = g.c.filter(function (c) { return c.bd; }).slice(0, 1); g.c.forEach(function (c) { var b = X.core.bot(g, c.i); if (b) X.core.act(g, c.i, b); });
        X.core.next(g); X.changed(true);
      });
      await D.wait(2600);
      await D.say('In round 2 you draw your clue. In the last round the two ends are different things, and one drawing has to be some of each.', { pos: 'bottom' });
    }
  });
})();
