'use strict';
// History views: the couch games (Wisecrackers, That's the Spot!; games/couch/)
(function () {
  if (!window.HistView) return;
  var R = HistView.register;
  function arr(v) { return Array.isArray(v) ? v : []; }
  function board(e, ui, cols) {
    var P = arr(e.players).slice().map(function (p, i) { return { label: p.name, value: +p.score || 0, text: ui.num(p.score), color: cols && cols[i] || ui.color(i) }; }).sort(function (a, b) { return b.value - a.value; });
    return ui.section('Final scores', ui.bars(P), { icon: 'trophy' });
  }

  // ── Wisecrackers: the punchlines that got the most cheese, each on the cracker that said it ──
  HistView.css('hv-wise',
    '.wk{display:grid;gap:10px;}' +
    '.wk-c{position:relative;border-radius:14px;padding:12px 14px 11px;background:linear-gradient(#f9d282,#f0b95a);color:#2a1410;box-shadow:inset 0 0 0 2px #d08f35,0 2px 0 #a8641f;}' +
    '.wk-c:before{content:"";position:absolute;inset:6px;border-radius:9px;pointer-events:none;background:radial-gradient(circle,#c98a35 1.6px,transparent 2.1px) 0 0/22px 22px;opacity:.35;}' +
    '.wk-c>*{position:relative;}.wk-c p{margin:0;font-weight:700;font-size:.84rem;line-height:1.35;color:#6b3f14;text-wrap:pretty;}' +
    '.wk-c b{display:block;margin:4px 0 9px;font-family:var(--display);font-weight:400;font-size:1.16rem;line-height:1.25;overflow-wrap:anywhere;text-wrap:balance;}' +
    '.wk-f{display:flex;align-items:center;gap:8px;font-weight:800;font-size:.84rem;}.wk-f .n{flex:1;min-width:0;overflow-wrap:anywhere;}' +
    '.wk-s{display:flex;flex-wrap:wrap;gap:2px;}.wk-s svg{width:20px;height:18px;display:block;}.wk-s .off{opacity:.28;filter:grayscale(1);}');
  var CH = '<svg viewBox="0 0 24 21" aria-hidden="true"><path d="M2 17L20 3c2 3 2.600 8 2 14z" fill="#ffc72c" stroke="#2a1410" stroke-width="1.8" stroke-linejoin="round"/><circle cx="16" cy="12.5" r="2" fill="#e09a10"/><circle cx="10.5" cy="14.6" r="1.3" fill="#e09a10"/></svg>';
  R('wisecrackers', function (e, ui) {
    var el = ui.el, d = e.dt || {}, out = [board(e, ui)], B = arr(d.best);
    if (B.length) out.push(ui.section('Most cheese', [el('div', { class: 'wk' }, B.map(function (b) {
      var s = ''; for (var i = 0; i < Math.min(12, +b.t || 0); i++) s += '<span class="' + (i < b.v ? '' : 'off') + '">' + CH + '</span>';
      return el('div', { class: 'wk-c' }, [el('p', { text: b.q }), el('b', { text: b.a }), el('div', { class: 'wk-f' }, [el('span', { class: 'n', text: b.n }), el('span', { class: 'wk-s', role: 'img', 'aria-label': b.v + ' of ' + b.t + ' slices', html: s })])]);
    }))], { icon: 'star' }));
    return ui.wrap(out);
  });

  // ── That's the Spot!: every clue on its own very long dog, with the itch and where each flea landed ──
  HistView.css('hv-spot',
    '.sk{border-radius:14px;padding:12px 12px 10px;background:linear-gradient(#1d8b92,#12666d);color:#fff1cf;margin-bottom:10px;}' +
    '.sk p{margin:0 0 2px;font-weight:700;font-size:.82rem;line-height:1.35;color:#bfe6e2;text-wrap:pretty;}.sk b.q{display:block;font-family:var(--display);font-weight:400;font-size:1.12rem;line-height:1.25;overflow-wrap:anywhere;text-wrap:balance;}' +
    '.sk svg{display:block;width:100%;height:auto;margin:4px 0 2px;overflow:visible;}.sk-e{display:flex;justify-content:space-between;gap:14px;font-weight:800;font-size:.8rem;}.sk-e span{max-width:48%;overflow-wrap:anywhere;}.sk-e span:last-child{text-align:right;}' +
    '.sk-n{display:flex;align-items:center;gap:6px;font-weight:800;font-size:.8rem;margin-bottom:5px;}.sk-n i{width:11px;height:11px;border-radius:50%;background:var(--c);box-shadow:0 0 0 1.5px #1d1a3a;}' +
    '.sk-h{font-family:var(--display);font-size:1.02rem;margin:12px 0 8px;}');
  function dog(c, d, ui) {
    var K = '#1d1a3a', T = '#e8a552', x = function (v) { return 34 + v * 2.36; }, s = '', high = 0;
    s += '<path d="M268 34c12-2 20-9 23-20 6 9 2 26-14 30z" fill="' + T + '" stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round"/>';
    [52, 72, 238, 258].forEach(function (l) { s += '<path d="M' + l + ' 50v16h11V50z" fill="' + T + '" stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round"/>'; });
    s += '<rect x="30" y="28" width="248" height="28" rx="14" fill="' + T + '" stroke="' + K + '" stroke-width="2.2"/>';
    s += '<path d="M44 30C42 16 32 10 22 12 14 13 12 20 6 24c-6 3-5 12 2 14 6 2 14 2 20 1z" fill="' + T + '" stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M28 13c8-3 16 4 15 18-1 6-9 6-11 0z" fill="#9c5a24" stroke="' + K + '" stroke-width="2.2"/><circle cx="19" cy="21" r="2.2" fill="' + K + '"/><circle cx="4.5" cy="28" r="3.4" fill="' + K + '"/>';
    s += '<circle cx="' + x(c.s).toFixed(1) + '" cy="42" r="11" fill="#fff1cf"/><circle cx="' + x(c.s).toFixed(1) + '" cy="42" r="7.5" fill="#e8283f"/><circle cx="' + x(c.s).toFixed(1) + '" cy="42" r="3.2" fill="#fff1cf"/>';
    var used = [];
    String(c.g || '').split(',').filter(Boolean).map(function (g) { var a = g.split(':'); return [+a[0], +a[1]]; }).sort(function (a, b) { return a[1] - b[1]; }).forEach(function (g) {
      var X = x(g[1]), lv = 0; while (used[lv] != null && X - used[lv] < 10) lv++; used[lv] = X; high = Math.max(high, lv);
      s += '<line x1="' + X.toFixed(1) + '" x2="' + X.toFixed(1) + '" y1="28" y2="' + (22 - lv * 9) + '" stroke="' + K + '" stroke-width="1.6"/><circle cx="' + X.toFixed(1) + '" cy="' + (20 - lv * 9) + '" r="4.6" fill="' + (arr(d.cols)[g[0]] || ui.color(g[0])) + '" stroke="' + K + '" stroke-width="1.7"/>';
    });
    var up = Math.max(0, high * 9 - 14); return '<svg viewBox="0 ' + -up + ' 306 ' + (74 + up) + '" role="img" aria-label="The itch, and where the fleas landed">' + s + '</svg>';
  }
  R('thatsthespot', function (e, ui) {
    var el = ui.el, d = e.dt || {}, L = arr(d.log), N = arr(d.names), by = {}; N.forEach(function (n, i) { by[n] = arr(d.cols)[i]; });
    var out = [board(e, ui, arr(e.players).map(function (p) { return by[p.name]; }))];
    [['Say it', 1], ['Draw it', 2], ['Mash it', 3]].forEach(function (r) {
      var l = L.filter(function (c) { return c.r === r[1]; }); if (!l.length) return;
      out.push(ui.section(r[0], l.map(function (c) {
        return el('div', { class: 'sk' }, [el('div', { class: 'sk-n' }, [el('i', { style: { '--c': arr(d.cols)[c.i] || ui.color(c.i) } }), el('span', { text: N[c.i] || '?' })]),
          c.ask ? el('p', { text: c.ask }) : null, c.t ? el('b', { class: 'q', text: c.t }) : null, el('div', { html: dog(c, d, ui) }), el('div', { class: 'sk-e' }, [el('span', { text: c.a }), el('span', { text: c.b })])]);
      }), { icon: r[1] === 1 ? 'pencil' : 'star' }));
    });
    return ui.wrap(out);
  });
})();
