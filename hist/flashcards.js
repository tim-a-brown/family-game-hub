'use strict';
// History view: Flashcards. One study round of a set: how many cards were known the first time, the longest run,
// how long it took, and the cards that needed another look. Recorded by games/flashcards/app.js (Kit.record
// 'flashcards', detail {t: set title, n: cards studied, k: known the first time, b: best run, s: seconds, ai: 1 for an
// AI-made set, ms: the cards missed, as their prompt side}).
(function () {
  if (!window.HistView) return;
  function K() { return window.Kit; }
  function el(t, a, k) { return K().el(t, a, k); }
  HistView.css('hv-flash', [
    '.fv-bar{display:flex;height:14px;border-radius:4px;overflow:hidden;border:2px solid rgba(0,0,0,.45);}',
    '.fv-bar i{display:block;height:100%;}',
    '.fv-miss{display:flex;flex-wrap:wrap;gap:8px;}',
    '.fv-miss span{padding:6px 10px;border-radius:6px;background:#ff5d73;color:#2a0710;font-weight:800;font-size:.86rem;border:2px solid rgba(0,0,0,.5);box-shadow:3px 3px 0 rgba(0,0,0,.45);}',
    '.fv-t{font-weight:800;font-size:1rem;margin:0 0 2px;}'
  ].join(''));
  function time(s) { s = +s || 0; if (s < 60) return s + ' s'; var m = Math.floor(s / 60), r = s % 60; return m + ' min' + (r ? ' ' + r + ' s' : ''); }
  HistView.register('flashcards', function (e, ui) {
    var d = e.dt; if (!d || !d.n) return null;
    var n = +d.n, k = +d.k || 0, out = [];
    out.push(el('p', { class: 'fv-t', text: d.t ? d.t + (d.ai ? ', a set made with AI' : '') : 'A study round' }));
    out.push(ui.stats([
      ['Knew the first time', k + ' of ' + n, Math.round(k / n * 100) + '%'],
      ['Longest run', d.b || 0, d.b === 1 ? 'card in a row' : 'cards in a row'],
      ['Time', time(d.s)]
    ]));
    var bar = el('div', { class: 'fv-bar', role: 'img', 'aria-label': k + ' known, ' + (n - k) + ' needed another look' }, [
      el('i', { style: 'width:' + (k / n * 100) + '%;background:#3ddc84' }), el('i', { style: 'width:' + ((n - k) / n * 100) + '%;background:#ff5d73' })]);
    out.push(ui.section('', bar));
    var ms = d.ms || [];
    if (ms.length) out.push(ui.section('Needed another look', el('div', { class: 'fv-miss' }, ms.map(function (m) { return el('span', { text: m }); }))));
    return out;
  });
})();
