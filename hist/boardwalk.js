'use strict';
// History view: Skee-ball (boardwalk). The board to scale with where every ball came down (in the player's color), the score
// sheet ball by ball (a hot ring or a fireball's multiplier under its points), and the game's numbers.
// The detail (games/boardwalk.html end()): {m: 'classic'|'hot'|'ladder', f: fireballs on, p: [{b: a code a ball
// ('0' nothing, '1'-'5' the 10 to the 50, 'A' a 100), x: each ball's multiplier, h: the hole (L or R for a 100),
// l: where each ball first hit the board, two letters a ball (BoardwalkCore.landCode; '..' never reached it, '**' not
// known), s: score, st: rings climbed, d: the ball that finished the climb, hp: balls that went in off a rim, fb: fireballs that scored}]}
(function () {
  if (!window.HistView) return;
  var C = window.BoardwalkCore;
  var COL = { 0: '#5b5870', 10: '#2d6cdf', 20: '#13a89e', 30: '#e3a91b', 40: '#ef6a1f', 50: '#e0315a', 100: '#b93fd6' };
  var VAL = { '0': 0, '1': 10, '2': 20, '3': 30, '4': 40, '5': 50, 'A': 100, 'L': 100, 'R': 100 };
  var uid = 0;
  HistView.css('hv-bw', [
    '.bwv-t td.b{color:#fff;font-weight:800;border-radius:6px;text-align:center;}',
    '.bwv-t td.b small{display:block;font-size:.62em;font-weight:700;opacity:.85;margin-top:-1px;}'
  ].join(''));

  // the board to scale (BoardwalkCore.chart): a dot where each ball first hit the board, a line to where it ended
  function target(ps, ui) {
    if (!C || !C.chart) return null;
    var balls = [];
    ps.forEach(function (p, i) {
      var hs = String(p.h || ''), ls = String(p.l || '');
      for (var k = 0; k < hs.length; k++) balls.push({ c: ui.color(i), k: hs.charAt(k), l: ls.substr(k * 2, 2) });
    });
    return C.chart(balls, { id: 'h' + (++uid) });
  }

  HistView.register('boardwalk', function (e, ui) {
    var d = e.dt; if (!d || !d.p) return null;
    var ps = [].concat(d.p), names = (e.players || []).map(function (p) { return p.name; }), out = [];
    var all = ps.map(function (p) { return String(p.b || ''); }).join('');
    var n100 = (all.match(/A/g) || []).length, n50 = (all.match(/5/g) || []).length, gut = (all.match(/0/g) || []).length;
    var best = 0; ps.forEach(function (p) { String(p.b || '').split('').forEach(function (c, k) { var m = +String(p.x || '').charAt(k) || 1; best = Math.max(best, VAL[c] * m); }); });
    var fb = ps.reduce(function (a, p) { return a + (p.fb || 0); }, 0), hops = ps.reduce(function (a, p) { return a + (p.hp || 0); }, 0);
    out.push(ui.stats([['Balls rolled', all.length], d.m !== 'ladder' ? ['Best ball', best] : null, ['In the 100s', n100], ['In the 50', n50], fb ? ['Fireballs that scored', fb] : null, hops ? ['In off the rim', hops] : null, ['Gutter or short', gut]].filter(Boolean)));
    var pic = target(ps, ui);
    if (pic) out.push(ui.section('Where every ball went', [ui.picture(pic, { max: 380 }), ui.el('p', { class: 'dv-note', text: (ps.some(function (p) { return p.l; }) ? 'Each dot is where a ball first hit the board, with a line to where it ended up' : 'Each dot is a ball, by the hole it went in') + (ps.length > 1 ? ', in its player’s color.' : '.') })], { icon: 'target' }));
    // the sheet, ball by ball
    var n = Math.max.apply(null, ps.map(function (p) { return String(p.b || '').length; }).concat([1]));
    var head = ['']; for (var k = 0; k < n; k++) head.push(String(k + 1)); if (d.m !== 'ladder') head.push('Total');
    var t = ui.el('table', { class: 'bwv-t hv-tbl', 'data-scores': 'sheet' });
    var hr = ui.el('tr'); head.forEach(function (h) { hr.appendChild(ui.el('th', { text: h })); }); t.appendChild(hr);
    ps.forEach(function (p, i) {
      var tr = ui.el('tr'); tr.appendChild(ui.el('td', { text: names[i] || '' }));
      for (var k2 = 0; k2 < n; k2++) {
        var c = String(p.b || '').charAt(k2), v = c ? VAL[c] : null, m = +String(p.x || '').charAt(k2) || 1;
        tr.appendChild(ui.el('td', { class: v ? 'b' : '', style: v ? { background: COL[v] } : null, html: v == null ? '' : String(v) + (m > 1 && v ? '<small>x' + m + '</small>' : '') }));
      }
      if (d.m !== 'ladder') tr.appendChild(ui.el('td', { text: (p.s || 0).toLocaleString('en-US') }));
      t.appendChild(tr);
    });
    out.push(ui.section(d.m === 'ladder' ? 'Every ball of the climb' : 'Score sheet', [ui.el('div', { class: 'hv-scroll' }, [t])], { icon: 'chart' }));
    var mode = d.m === 'hot' ? 'Hot Rings' : d.m === 'ladder' ? 'Ring Climb' : 'Classic';
    var w = e.winner, foot = d.m === 'ladder'
      ? ps.map(function (p, i) { return (names[i] || '') + (p.d ? ' finished the climb in ' + p.d + ' balls' : ' climbed ' + (p.st || 0) + ' of the 5 rings'); }).join('. ') + '.'
      : (ps.length > 1 ? (w ? w + ' won ' + mode + '.' : 'A tie.') : mode + ': ' + (ps[0].s || 0) + ' points over nine balls.') + (n100 ? ' ' + n100 + (n100 === 1 ? ' ball' : ' balls') + ' in the 100s.' : '');
    out.push(ui.el('div', { class: 'dv-foot', text: foot }));
    return ui.wrap(out);
  });
})();
