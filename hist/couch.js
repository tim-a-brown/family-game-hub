'use strict';
// History views: the couch games (Wisecrackers, Weigh Off; games/couch/)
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
    var el = ui.el, d = e.dt || {}, out = [board(e, ui)], B = arr(d.best), U = arr(d.sup);
    if (U.length) out.push(ui.section('Superlatives', [el('div', { class: 'wk' }, U.map(function (x) { return el('div', { class: 'wk-c' }, [el('b', { text: x.t }), el('div', { class: 'wk-f' }, [el('span', { class: 'n', text: x.n })]), el('p', { text: x.w })]); }))], { icon: 'trophy' }));
    if (B.length) out.push(ui.section('Most cheese', [el('div', { class: 'wk' }, B.map(function (b) {
      var s = ''; for (var i = 0; i < Math.min(12, +b.t || 0); i++) s += '<span class="' + (i < b.v ? '' : 'off') + '">' + CH + '</span>';
      return el('div', { class: 'wk-c' }, [el('p', { text: b.q }), el('b', { text: b.a }), el('div', { class: 'wk-f' }, [el('span', { class: 'n', text: b.n }), el('span', { class: 'wk-s', role: 'img', 'aria-label': b.v + ' of ' + b.t + ' slices', html: s })])]);
    }))], { icon: 'star' }));
    return ui.wrap(out);
  });

  // ── Weigh Off: every clue on its own scale, with the notch it was for and what hung where ──
  HistView.css('hv-weigh',
    '.sk{border-radius:14px;padding:12px 12px 10px;background:linear-gradient(#2f60e6,#1c41ae);color:#fff3d6;margin-bottom:10px;}' +
    '.sk p{margin:0 0 2px;font-weight:700;font-size:.82rem;line-height:1.35;color:#cbd8ff;text-wrap:pretty;}.sk b.q{display:block;font-family:var(--display);font-weight:400;font-size:1.12rem;line-height:1.25;overflow-wrap:anywhere;text-wrap:balance;}' +
    '.sk svg{display:block;width:100%;height:auto;margin:6px 0 2px;overflow:visible;}.sk-e{display:flex;justify-content:space-between;gap:14px;font-weight:800;font-size:.8rem;}.sk-e span{max-width:48%;overflow-wrap:anywhere;}.sk-e span:last-child{text-align:right;}' +
    '.sk-n{display:flex;align-items:center;gap:6px;font-weight:800;font-size:.8rem;margin-bottom:5px;}.sk-n i{width:11px;height:11px;border-radius:50%;background:var(--c);box-shadow:0 0 0 1.5px #1b1836;}' +
    '.sk-h{font-family:var(--display);font-size:1.02rem;margin:12px 0 8px;}');
  function weighed(c, d, ui) {
    var K = '#1b1836', at = {}, deep = 0, q0 = Math.floor(c.s / 10), s = '<rect x="3" y="3" width="300" height="25" rx="7" fill="#f7b52c" stroke="' + K + '" stroke-width="2.2"/>', q, X = function (q) { return 21.5 + q * 29.2; };
    for (q = 0; q < 10; q++) { var on = q === q0; s += '<rect x="' + (X(q) - 11) + '" y="' + (on ? 1 : 6) + '" width="22" height="' + (on ? 29 : 19) + '" rx="4" fill="' + (on ? '#ffe08a' : Math.abs(q - q0) === 1 ? '#a5e6de' : '#fff3d6') + '" stroke="' + (on ? '#e8402a' : K) + '" stroke-width="' + (on ? 3.4 : 1.6) + '"/><text x="' + X(q) + '" y="' + (on ? 21.5 : 20.5) + '" text-anchor="middle" font-weight="800" font-size="' + (on ? 16 : 13) + '" fill="' + K + '" stroke="none">' + (q + 1) + '</text>'; }
    String(c.g || '').split(',').filter(Boolean).forEach(function (g) { var a = g.split(':'), n = Math.max(0, Math.min(9, Math.floor(+a[1] / 10))), lv = at[n] = (at[n] || 0) + 1, y = 25 + lv * 14; deep = Math.max(deep, lv); s += '<path d="M' + X(n) + ' ' + (y - 14 + (lv === 1 ? 3 : 5)) + 'V' + y + '" stroke="' + K + '" stroke-width="2"/><circle cx="' + X(n) + '" cy="' + y + '" r="5.6" fill="' + (arr(d.cols)[+a[0]] || ui.color(+a[0])) + '" stroke="' + K + '" stroke-width="1.8"/>'; });
    return '<svg viewBox="0 0 306 ' + (34 + Math.max(1, deep) * 14) + '" role="img" aria-label="Notch ' + (q0 + 1) + ', and where every guess hung">' + s + '</svg>';
  }
  R('weighoff', function (e, ui) {
    var el = ui.el, d = e.dt || {}, L = arr(d.log), N = arr(d.names), by = {}; N.forEach(function (n, i) { by[n] = arr(d.cols)[i]; });
    var out = [board(e, ui, arr(e.players).map(function (p) { return by[p.name]; }))];
    [['Say it', 1], ['Draw it', 2], ['Mash it', 3]].forEach(function (r) {
      var l = L.filter(function (c) { return c.r === r[1]; }); if (!l.length) return;
      out.push(ui.section(r[0], l.map(function (c) {
        return el('div', { class: 'sk' }, [el('div', { class: 'sk-n' }, [el('i', { style: { '--c': arr(d.cols)[c.i] || ui.color(c.i) } }), el('span', { text: N[c.i] || '?' })]),
          c.ask ? el('p', { text: c.ask }) : null, c.t ? el('b', { class: 'q', text: c.t }) : null, el('div', { html: weighed(c, d, ui) }), el('div', { class: 'sk-e' }, [el('span', { text: c.a }), el('span', { text: c.b })])]);
      }), { icon: r[1] === 1 ? 'pencil' : 'star' }));
    });
    return ui.wrap(out);
  });
})();
