// Boardwalk Roll's demo (demo.js; CLAUDE.md, Demos): you flick your first ball into the 40, the demo rolls the 50 and a
// 100, which sets the next ball on fire; the fireball drops in the 50 for double, and the rest of the game is rolled at
// once to show the results and the tickets.
(function () {
  'use strict';
  var B = window.__bw;
  function sc() { return B.scene(); }
  // a part of the 3D picture as a target for the finger and the captions: a box on the screen that passes presses to the view
  function spot(fn) {
    return function () {
      var v = B.view(); if (!v || !v.isConnected || !sc()) return null;
      return { nodeType: 1, isConnected: true, tagName: 'DIV',
        getBoundingClientRect: function () { var q = fn(); return { left: q.l, top: q.t, right: q.l + q.w, bottom: q.t + q.h, width: q.w, height: q.h, x: q.l, y: q.t }; },
        contains: function (t) { return t === v || v.contains(t); }, dispatchEvent: function (e) { return v.querySelector('canvas').dispatchEvent(e); },
        closest: function () { return null; }, scrollIntoView: function () {}, style: {} };
    };
  }
  // the ball waiting at the foot of the lane, a point up the lane for a flick to end on, and the whole target
  var ball = spot(function () { var p = sc().screenOf(0, window.BoardwalkCore.R, 0.12); return { l: p.x - 26, t: p.y - 26, w: 52, h: 52 }; });
  var upLane = spot(function () { var p = sc().screenOf(0, 0.02, 0.62); return { l: p.x - 10, t: p.y - 10, w: 20, h: 20 }; });
  var target = spot(function () {
    var a = sc().boardScreen(-0.3, 1.05), b = sc().boardScreen(0.3, 0.12);
    return { l: Math.min(a.x, b.x), t: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  });
  function hole(u, v) { return spot(function () { var p = sc().boardScreen(u, v); return { l: p.x - 22, t: p.y - 22, w: 44, h: 44 }; }); }
  function ringAt(id) { var rg = window.BoardwalkCore.RINGS.filter(function (r) { return r.id === id; })[0]; return hole(rg.h[0], rg.h[1]); }
  function balls(n) { return function () { var s = B.state(); return s && s.players[0].b.length >= n && !B.busy(); }; }

  Kit.demoScript({
    intro: 'Here’s how Skee-ball goes. You’ll roll the first ball yourself.',
    beats: 9,
    end: 'Flick the ball up the lane: a gentle flick for the low rings, a hard one for the 50 and the 100s. Nine balls make a game.',
    start: function () {
      var me = (localStorage.getItem('my_name') || '').trim() || 'You';
      B.start({ mode: 'pass', players: [{ name: me, color: Kit.color(0) }], options: { mode: 'classic', fire: 'on', hints: 'on' } });
    },
    steps: async function (D) {
      await D.wait(function () { return !!sc(); }, 8000);
      await D.wait(1200);
      await D.say('This is the target. The top cup in the middle pays 40 and the cup under it pays 30, the ring round those two cups pays 20, the big curve round the 20 pays 10, the cup above them all pays 50, and the two cups in the top corners pay 100.', { at: target });
      B.rig(40);
      await D.you(ball, 'Put your finger on the ball and flick it up the lane.', { allow: function () { return B.view(); }, autoTap: ball, until: function () { return B.busy(); } });
      await D.wait(balls(1), 9000);
      await D.say('That flick had just the right speed for the 40.', { at: ringAt(40) });
      B.rig(50);
      await D.drag(ball, upLane, { after: 100 });
      await D.say('A little harder and the ball rolls past the rings into the 50 at the top.', { at: ringAt(50), wait: false });
      await D.wait(balls(2), 9000);
      await D.wait(400);
      B.rig('R');
      await D.say('A hard roll aimed a little to the side goes for a 100 cup. Roll it too hard and it drops back to the 10.', { at: ringAt('R') });
      await D.drag(ball, upLane, { after: 100 });
      await D.wait(balls(3), 9000);
      await D.wait(2600);
      await D.say('Three balls in a row of 40 or more set your next ball on fire. A fireball scores double.', { at: '.bw-tag.fire' });
      B.rig(50);
      await D.drag(ball, upLane, { after: 100 });
      await D.wait(balls(4), 9000);
      await D.say('The fireball dropped in the 50 for 100 points.', { at: '.bw-pl' });
      await D.say('A game is nine balls, three a turn. Here are the rest of yours.', { at: '.bw-pl' });
      B.finish('43254');
      await D.wait(function () { return document.querySelector('.k-win .card'); }, 8000);
      await D.wait(1800);
      await D.say('Every game pays tickets, one for every 10 points, and they add up from game to game.', { at: '.bw-tix' });
    }
  });
})();
