// Wisecrackers' demo (demo.js; CLAUDE.md, Demos): you against three computer players on one device, about a minute. The
// curtain opens on round 1's get-ready scene; you hand in a punchline that is already written, see it meet another one on
// the plates and win every slice, then give your own slice at the next plates. The Big Dip is only told, in the last card.
(function () {
  'use strict';
  var X = window.__couch;
  function G() { return X.G(); }
  var BOTS = ['Bender', 'EVE', 'Johnny 5'];
  var M = [
    { text: 'The worst thing to hear from your dentist', p: [0, 1], ans: ['Oops, wrong mouth', 'I also cut hair'], v: [0, 0] },
    { text: 'A bad name for a cruise ship', p: [2, 3], ans: ['The Slow Leak', 'SS Probably Fine'], v: [1, 1] }
  ];
  function q(s) { return function () { return document.querySelector(s); }; }
  function on() { X.advance(); }

  Kit.demoScript({
    intro: 'Here’s how a round of Wisecrackers goes. Two punchlines meet, and everyone else gives cheese to the one they like.',
    beats: 7,
    end: 'After two rounds comes the Big Dip: one setup for everybody, and as much cheese as you want to throw at the answers you like. The most points takes the Big Cheese’s hat.',
    start: function () {
      X.hold(true);   // (the show goes on when the demo says so, not by its own clock)
      var me = (localStorage.getItem('my_name') || '').trim() || 'You';
      X.one({ options: { rounds: '2', timer: '0' }, players: [{ name: me }].concat(BOTS.map(function (n) { return { name: n, cpu: true }; })) });
      var g = G(); g.players.forEach(function (p, i) { p.look = [0, 4, 7, 10][i]; }); X.changed(true);
    },
    steps: async function (D) {
      await D.wait(1500);
      await D.you('.cp-rdy', 'Each round opens with a moment to get ready. Tap when you are.', { until: function () { return G().phase !== 'ready' || !!(G().ready && G().ready[0]); }, autoTap: q('.cp-rdy') });
      await D.set(function () {
        var g = G(); if (g.phase === 'ready') X.core.next(g);
        g.m = M.map(function (m, k) { return { q: k, text: m.text, p: m.p, ans: k ? m.ans.slice() : [null, m.ans[1]], store: [0, 0], votes: {} }; });
        g.jobs = { 0: [{ q: M[0].text, m: 0, s: 0 }], 1: [{ q: M[0].text, m: 0, s: 1 }], 2: [{ q: M[1].text, m: 1, s: 0 }], 3: [{ q: M[1].text, m: 1, s: 1 }] };
        g.draft = { 0: { 0: M[0].ans[0] } }; X.changed(true);
      });
      await D.wait(900);
      await D.say('You get a setup, and one other player gets the same one. Write the funniest punchline you can.', { at: '.cp-q' });
      await D.say('Stuck? This sticker writes one for you, for half the points.', { at: '.wp-box' });
      await D.you('.cp-row:not(.cp-sure) .cp-go', 'This one’s written for you. Look it over.', { until: function () { return !!document.querySelector('.cp-write-on.asking'); }, autoTap: q('.cp-row:not(.cp-sure) .cp-go') });
      await D.wait(450); await D.you('.cp-sure .cp-go', 'Now send it.', { until: function () { return G().m[0].ans[0] !== null; }, autoTap: q('.cp-sure .cp-go') });
      await D.wait(500); if (G().phase === 'write') on();
      await D.wait(1200);
      await D.say('Your punchline meets the other one on the plates. Nobody knows who wrote which.', { pos: 'bottom', wait: 4200 });
      await D.set(function () { on(); var g = G(); X.core.act(g, 2, { t: 'vote', v: 0 }); X.core.act(g, 3, { t: 'vote', v: 0 }); X.changed(); });
      await D.wait(1500);
      await D.set(function () { on(); });
      await D.wait(4200);
      await D.say('Every slice went to you, and that’s worth 250 points more.', { pos: 'bottom', wait: 3600 }); D.clear();
      await D.set(function () { on(); });
      await D.wait(3000);
      await D.set(function () { on(); X.core.act(G(), 1, { t: 'vote', v: 1 }); X.changed(); });
      await D.wait(1500);
      await D.you('.wp-two .wp-ans:nth-child(2)', 'You didn’t write either of these, so you vote. Give a slice to the one you like.', { pos: 'bottom', allow: '.wp-two .wp-ans', until: function () { return G().phase !== 'vote' || G().m[1].votes[0] !== undefined; }, autoTap: q('.wp-two .wp-ans:nth-child(2)') });
      await D.wait(500);
      await D.set(function () { if (G().phase === 'vote') on(); });
      await D.wait(5200);
    }
  });
})();
