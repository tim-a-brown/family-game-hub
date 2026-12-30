// TetriNET's demo (demo.js; CLAUDE.md, Demos): you and two robots, every block held in the air. An I block fills a row with
// a lettered block in it, so the letter is yours; you fire it at a rival's field up top; then a helpful one is used on
// your own field. The fields are a canvas, so its parts stand in as boxes (window.__tn.rect).
(function () {
  'use strict';
  var T = window.__tn;
  function me() { return T.me(); }
  function key(lab) { return function () { return document.querySelector('.ar-key[aria-label="' + lab + '"]'); }; }
  var DROP = key('Hard drop');
  // a part of the picture: a field (its seat) or the bar of specials; f: which share of its width
  function part(s, f) {
    return function () {
      var cv = T.canvas(); if (!cv || !T.rect(s)) return null;
      return { nodeType: 1, isConnected: true, tagName: 'DIV',
        getBoundingClientRect: function () { var q = T.rect(s), w = q.w * (f || 1); return { left: q.x, top: q.y, right: q.x + w, bottom: q.y + q.h, width: w, height: q.h, x: q.x, y: q.y }; },
        contains: function (t) { return t === cv; }, dispatchEvent: function (e) { return cv.dispatchEvent(e); }, closest: function () { return null; }, scrollIntoView: function () {}, style: {} };
    };
  }
  var BAR = part('bar', .4), MINE = part(0), A = part(1), B = part(2);
  function held() { var e = me(); return e ? e.inv.length : 0; }

  Kit.demoScript({
    intro: 'Tetris against each other: here’s how to win letters and fire them at the other fields.',
    beats: 7,
    end: 'Clear rows with letters in them, fire the letters, and be the last field standing.',
    start: function () {
      var who = (localStorage.getItem('my_name') || '').trim() || 'You';
      T.seats([who, 'Pixel', 'Dot']);
      T.hold(true); T.next('I'); T.go();
    },
    steps: async function (D) {
      await D.wait(function () { return me() && me().cur; }, 6000);
      await D.set(function () {
        T.set(0, ['.TT......LL.', 'JJZZ....TSSL', 'OOLL....aJJT']);
        T.set(1, ['..T......LL.', 'JTTTSS.OOLL.', 'ZZJJSSLOOTTI']);
        T.set(2, ['SS...O......', 'LSSTTO.JJJ.Z']);
      });
      await D.say('Everyone plays at the same time. The other fields are up top, and the last one standing wins.', { at: A });
      await D.say('Some blocks have a letter on them. Fill that row and the letter is yours.', { at: MINE });
      for (var i = 0; i < 2 && !held(); i++) {
        var n = me().lines;
        await D.you(DROP, 'Your turn. Drop the I block into the gap.', { allow: function () { return [DROP()].filter(Boolean); }, pos: 'above', until: function () { return me().lines > n; } });
        await D.wait(900);
      }
      if (me().inv.length < 1) await D.set(function () { T.give('a'); });
      await D.set(function () { me().inv[0] = 'a'; });
      await D.say('Letters wait here, and the first one is next to go. A adds a line to somebody’s field.', { at: BAR });
      var b4 = held();
      await D.you(B, 'Tap a field up top to fire it there.', { allow: function () { return [A(), B()]; }, until: function () { return held() < b4; } });
      await D.wait(1500);
      await D.set(function () { me().inv = ['c']; });
      await D.say('Some letters help you. C clears your bottom line, so tap it and then your own field.', { at: BAR });
      await D.tap(BAR, { after: 600 });
      await D.tap(MINE, { after: 1300 });
      await D.say('Two rows or more at once also sends lines to everyone else.', { at: MINE });
    }
  });
})();
