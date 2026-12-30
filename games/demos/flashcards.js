// Flashcards' demo (demo.js; CLAUDE.md, Demos): a little Spanish set. The demo picks the Animals, turns a card over, knows
// one, misses one, and you swipe the last card to the right.
(function () {
  'use strict';
  var F = window.__fc;
  function S() { return F.get().S; }
  function card() { return document.querySelector('.deck .fcard:last-of-type'); }
  function btn(sel) { return function () { return document.querySelector(sel); }; }
  function chip(t) { return function () { return [].filter.call(document.querySelectorAll('.chips .chip'), function (c) { return c.firstChild.textContent === t; })[0]; }; }
  function left() { return S() ? S().q.length : 0; }

  Kit.demoScript({
    intro: 'Here’s how a set of cards works. You’ll swipe the last one yourself.',
    beats: 7,
    end: 'Make a set of your own, start with a ready-made one, or ask AI to write one for you.',
    start: function () { F.open(); },
    steps: async function (D) {
      await D.say('This is a set of cards: a word on the front, and its meaning on the back.', { at: '.peek' });
      await D.say('A set can have groups. Pick the ones you want to study.', { at: '.chips', wait: 2200 });
      await D.tap(chip('Animals'), { after: 500 });
      await D.tap(btn('.bb.go'), { after: 700 });
      await D.wait(function () { return !!card(); }, 3000);
      await D.say('Say the answer to yourself, then tap the card to turn it over.', { at: '.deck', wait: 2400 });
      await D.tap(card, { after: 900 });
      await D.say('You knew it, so tap Got it, or swipe the card to the right.', { at: btn('.acts .bb.g'), wait: 2200 });
      await D.tap(btn('.acts .bb.g'), { after: 900 });
      await D.say('Didn’t know this one? Tap Again, or swipe left. It comes back a few cards later.', { at: btn('.acts .bb.r'), wait: 2600 });
      await D.tap(btn('.acts .bb.r'), { after: 900 });
      while (left() > 1) { await D.tap(card, { after: 600 }); await D.tap(btn('.acts .bb.g'), { after: 700 }); }
      await D.wait(function () { return !!card(); }, 2000);
      await D.you('.study', 'Your turn. Turn the last card over, then swipe it to the right.', {
        allow: ['.deck', '.acts .bb.g', '.acts .flipb'], until: function () { return left() === 0 || !document.querySelector('.study'); },
        autoTap: function () { return document.querySelector('.acts .bb.g'); }
      });
      await D.wait(function () { return !!document.querySelector('.done .pan'); }, 4000);
      await D.wait(600);
      await D.say('When the round is over, you can practice just the ones you missed.', { at: '.done .pan' });
    }
  });
})();
