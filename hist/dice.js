'use strict';
// History views: dice (and game-show) games
// yahtzee · farkle · lrc · plinko · wheeloffortune · dealornodeal · shellgame
(function () {
  if (!window.HistView) return;
  var R = HistView.register;
  var uid = 0;
  function esc(s) { return HistView.ui.esc(s); }
  function names(e) { return (e.players || []).map(function (p) { return p.name; }); }
  function arr(v) { return Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v).map(function (k) { return v[k]; }) : []; }
  function fmtK(v) {
    v = Number(v) || 0;
    if (v < 1) return '1¢';
    if (v < 1000) return '$' + Math.round(v);
    if (v < 10000) return '$' + (Math.round(v / 100) / 10).toString().replace(/\.0$/, '') + 'K';
    if (v < 999500) return '$' + Math.round(v / 1000) + 'K';
    return '$' + (Math.round(v / 10000) / 100).toString().replace(/\.?0+$/, '') + 'M';
  }
  function cash(v) { v = Number(v) || 0; return v > 0 && v < 1 ? '$0.01' : '$' + Math.round(v).toLocaleString('en-US'); }
  function fmtN(n) { return (Number(n) || 0).toLocaleString('en-US'); }

  // A small die drawn in SVG (for tables where real dice would be too big)
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function svgDie(v, x, y, s) {
    var o = '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="' + s * 0.2 + '" fill="#fbf7ee" stroke="rgba(0,0,0,.25)" stroke-width="1"/>';
    (PIPS[v] || []).forEach(function (k) {
      var cx = x + s * (0.25 + 0.25 * (k % 3)), cy = y + s * (0.25 + 0.25 * Math.floor(k / 3));
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + s * (v === 1 ? 0.12 : 0.085) + '" fill="' + (v === 1 ? '#c8102e' : '#1a1830') + '"/>';
    });
    return o;
  }
  function diceStrip(str, s) {
    var vals = String(str || '').split('').map(Number).filter(function (v) { return v >= 1 && v <= 6; });
    if (!vals.length) return '';
    s = s || 15; var g = 2, w = vals.length * s + (vals.length - 1) * g;
    return '<svg class="dv-dstrip" viewBox="0 0 ' + w + ' ' + s + '" width="' + w + '" height="' + s + '" aria-label="Dice ' + vals.join(' ') + '">' +
      vals.map(function (v, i) { return svgDie(v, i * (s + g), 0, s); }).join('') + '</svg>';
  }

  function roadStrip(ui, items, start, show) {
    var box = ui.el('div', { class: 'dv-road' }), btns = [];
    items.forEach(function (it, i) {
      var b = ui.el('button', { type: 'button', class: 'dv-rb ' + (it.c || ''), style: it.pc ? { '--pc': it.pc } : null, text: it.t || '', title: it.title || '', 'aria-label': it.title || it.t || String(i + 1), onclick: function () { pick(i); } });
      btns.push(b); box.appendChild(b);
    });
    function pick(i) { btns.forEach(function (b, j) { b.classList.toggle('on', i === j); }); show(i); }
    if (items.length) pick(Math.min(Math.max(0, start), items.length - 1));
    return box;
  }
  function dvKey(ui, list) { return ui.el('div', { class: 'dv-key' }, list.map(function (x) { return ui.el('span', null, [x[0] ? ui.el('i', { class: x[0] }) : null, ui.el('span', { text: x[1] })]); })); }
  function legend(ui, series) {
    return ui.el('div', { class: 'dv-legend' }, series.map(function (s) {
      return ui.el('span', null, [ui.el('i', { style: { background: s.color, opacity: s.dash ? 0.6 : 1 } }), ui.el('span', { text: s.name })]);
    }));
  }

  HistView.css('hv-dice', [
    '.dv-legend{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.78rem;font-weight:800;color:var(--text-2);}',
    '.dv-legend>span{display:inline-flex;align-items:center;gap:5px;}.dv-legend i{width:10px;height:10px;border-radius:50%;}',
    '.dv-note{font-size:.86rem;font-weight:700;color:var(--text-2);margin:0;line-height:1.35;}',
    '.dv-note b{color:var(--text);}',
    '.dv-good{color:#4ade80 !important;}.dv-bad{color:#f87171 !important;}',
    '.dv-sub{font-size:.8rem;font-weight:900;color:var(--text);margin:2px 0 -2px;display:flex;align-items:center;gap:6px;}',
    '.dv-dstrip{display:inline-block;vertical-align:middle;}',
    '.dv-road{display:flex;flex-wrap:wrap;gap:3px;}',
    '.dv-rb{appearance:none;border:0;cursor:pointer;min-width:22px;height:22px;border-radius:5px;padding:0 3px;font:inherit;font-size:.62rem;font-weight:900;color:#fff;background:rgba(255,255,255,.12);}',
    '.dv-rb.w{background:#16a34a;}.dv-rb.l{background:#b91c1c;}.dv-rb.p{background:#2f6fd6;}.dv-rb.big{background:#d4a017;color:#1b1404;}.dv-rb.on{outline:2.5px solid #fff;outline-offset:1px;}',
    '.dv-key{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:.72rem;font-weight:800;color:var(--text-3);}',
    '.dv-key>span{display:inline-flex;align-items:center;gap:4px;}.dv-key i{display:inline-block;width:10px;height:10px;border-radius:3px;background:rgba(255,255,255,.12);}.dv-key i.w{background:#16a34a;}.dv-key i.l{background:#b91c1c;}.dv-key i.p{background:#2f6fd6;}.dv-key i.big{background:#d4a017;}',
    '.dv-rb.pz{background:#c01f92;}.dv-rb.pc{box-shadow:inset 0 -3px 0 var(--pc);}.dv-key i.pz{background:#c01f92;}',
    '.dv-chart{width:100%;height:auto;display:block;}',
    '.lr-felt{max-width:100%;line-height:normal;padding:10px;background:#0b2326;display:flex;flex-direction:column;gap:6px;}.lr-felt svg{display:block;}',
    '.lr-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.84rem;font-weight:800;color:rgba(255,255,255,.85);}.lr-top .lr-dice svg{width:auto;height:30px;}',
    '.dv-tabs{display:flex;flex-wrap:wrap;gap:5px;}',
    '.dv-tab{appearance:none;border:0;cursor:pointer;font:inherit;font-size:.8rem;font-weight:900;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.07);color:var(--text-2);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--pc) 45%,transparent);}',
    '.dv-tab.on{background:var(--pc);color:#111;}',
    '.dv-foot{text-align:center;font-weight:900;font-size:.88rem;line-height:1.35;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.05);color:var(--text-2);}',
    '.fk-felt .dv-dstrip{width:auto;height:26px;}',
    '.fk-felt{max-width:100%;line-height:normal;padding:12px;display:flex;flex-direction:column;gap:10px;color:#fff;}',
    '.fk-top{font-size:.7rem;font-weight:900;color:rgba(255,255,255,.65);}',
    '.fk-sets{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end;}.fk-set{display:flex;flex-direction:column;gap:3px;}.fk-set small{font-size:.74rem;font-weight:900;color:rgba(255,255,255,.75);}',
    '.fk-bust{padding:4px 6px;border-radius:8px;background:rgba(200,16,46,.35);box-shadow:inset 0 0 0 1.5px #f87171;}.fk-bust small{color:#fca5a5;}',
    '.fk-end{align-self:flex-start;font-size:.9rem;font-weight:800;padding:5px 10px;border-radius:8px;}.fk-end.ok{background:#fffaf0;color:#1d1a2e;}.fk-end.ok b{color:#0f7a3d;font-size:1.05rem;}',
    '.fk-end.bad{background:#c8102e;color:#fff;transform:rotate(-2deg);}.fk-end.bad b{letter-spacing:.12em;}',
    /* Yahtzee: the paper card and the dice tray */
    '.dv-card.yc{padding:0 0 6px;border-radius:22px;overflow:hidden;color:var(--text);background:linear-gradient(165deg,color-mix(in srgb,var(--h,#f59e0b) 14%,transparent),transparent 50%),var(--gl);box-shadow:inset 0 0 0 1px var(--gl-line),inset 0 1px 0 rgba(255,255,255,.12);}',
    '.yc-head{display:flex;align-items:baseline;justify-content:space-between;padding:10px 12px 6px;border-bottom:3px double color-mix(in srgb,var(--h,#f59e0b) 55%,var(--gl-line));}',
    '.yc-head b{font-family:var(--display);font-size:1.45rem;color:var(--text);letter-spacing:-.025em;}.yc-head small{font-family:var(--hand);font-size:1.05rem;color:var(--text-3);}',
    '.yc table{table-layout:auto;}.yc th,.yc td{padding:3px 8px;border-bottom:1px solid var(--gl-line);}',
    '.yc th{text-align:left;font-weight:750;color:var(--text);}.yc th b{display:block;font-size:.84rem;font-weight:900;line-height:1.1;}.yc th small{display:block;font-size:.66rem;font-weight:550;color:var(--text-3);line-height:1.1;}',
    '.yc tr.nm th{font-family:var(--hand);font-weight:400;font-size:1.05rem;text-align:center;color:var(--text-2);border-bottom:1px solid color-mix(in srgb,var(--text) 22%,transparent);}',
    '.yc .yc-l{display:flex;align-items:center;gap:7px;}.yc .yc-die{line-height:0;}',
    '.yc td.v{text-align:center;border-left:1px solid var(--gl-line);font-family:var(--hand);font-size:1.3rem;color:var(--text);font-weight:400;line-height:1.1;}',
    '.yc td.v.w{color:var(--lit-ink);}.yc td.v.z{color:var(--bad-ink);}.yc td.v.e{color:var(--text-3);}.yc td.v.short{font-size:.95rem;color:var(--text-3);}',
    '.yc tr.sect th{font-size:.74rem;font-weight:700;color:var(--text-2);background:var(--gl-3);padding:3px 8px;}',
    '.yc tr.sum th,.yc tr.sum td{background:var(--gl-3);}.yc tr.sum th b{color:var(--text);font-size:.8rem;}',
    '.yc tr.big th,.yc tr.big td{border-top:2px solid color-mix(in srgb,var(--h,#f59e0b) 55%,var(--gl-line));border-bottom:0;}.yc tr.big th b{color:var(--lit-ink);}.yc tr.big td.v{font-size:1.65rem;}',
    '.yt-tray{border-radius:20px;padding:7px;}.yt-felt{border-radius:15px;padding:10px 12px 12px;display:flex;flex-direction:column;gap:7px;}',
    '.yt-top{display:flex;justify-content:space-between;align-items:baseline;color:#fff;}.yt-top b{font-family:var(--display);font-weight:400;font-size:1.15rem;}.yt-top span{font-size:.74rem;font-weight:800;color:rgba(255,255,255,.65);}',
    '.yt-roll{display:flex;align-items:center;gap:8px;}.yt-roll .n{width:44px;flex:none;font-size:.64rem;font-weight:900;color:rgba(255,255,255,.6);}',
    '.yt-roll .hv-dice{gap:5px;flex-wrap:nowrap;}.yt-roll .die{--ds:min(34px,9vw);}.yt-roll:not(.fin) .die:not(.hv-hl){opacity:.72;}.yt-roll .kp{font-size:.66rem;font-weight:800;color:#ffd54a;white-space:nowrap;}',
    '.yt-box{display:flex;align-items:baseline;gap:8px;margin-top:2px;padding:6px 10px;border-radius:10px;background:#fffaf0;color:#2a2a3a;box-shadow:0 3px 8px -4px rgba(0,0,0,.6);}',
    '.yt-box span{font-weight:900;font-size:.86rem;}.yt-box b{margin-left:auto;font-family:var(--hand);font-weight:400;font-size:1.5rem;line-height:1;color:#1f2a6b;}',
    '.yt-box.z b{color:#c8102e;text-decoration:line-through;font-size:1.15rem;}.yt-box.y{box-shadow:0 0 0 3px #ffd54a,0 0 16px rgba(255,213,74,.5);}.yt-box.y b{color:#0f7a3d;}',
    '.yt-box i{font-style:normal;font-size:.7rem;font-weight:900;color:#fff;background:#0f7a3d;padding:2px 6px;border-radius:5px;}',
    '.yt-olds{display:flex;flex-direction:column;gap:5px;}.yt-old{display:flex;align-items:center;gap:10px;font-size:.84rem;font-weight:800;color:var(--text-2);}',
    /* Yahtzee scorecard: paper and ink */
    '.dv-card{background:#f7f2e4;color:#1d1a2e;border-radius:12px;padding:6px 8px 8px;box-shadow:0 6px 16px -6px rgba(0,0,0,.6);overflow-x:auto;}',
    '.dv-card table{width:100%;border-collapse:collapse;font-size:.84rem;font-variant-numeric:tabular-nums;}',
    '.dv-card th,.dv-card td{padding:4px 6px;border-bottom:1px solid rgba(60,50,120,.14);text-align:center;white-space:nowrap;}',
    '.dv-card th{font-weight:900;color:#3b3560;}',
    '.dv-card td:first-child,.dv-card th:first-child{text-align:left;font-weight:800;color:#3b3560;}',
    '.dv-card tr.hd th{font-family:var(--display);font-weight:400;font-size:.95rem;color:#c8102e;letter-spacing:.02em;border-bottom:2px solid #c8102e;}',
    '.dv-card tr.sum td{font-weight:900;color:#1d1a2e;background:rgba(60,50,120,.06);}',
    '.dv-card tr.big td{font-weight:900;font-size:1rem;border-top:2px solid #1d1a2e;border-bottom:0;}',
    '.dv-card td.z{color:#c8102e;text-decoration:line-through;opacity:.7;}',
    '.dv-card td.w{color:#0f7a3d;font-weight:900;}',
    '.dv-card td.dd{padding:2px 4px;}',
    '.dv-card .cap{font-size:.7rem;font-weight:800;color:#6d6790;}',
    '.yo{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));grid-auto-rows:30px;gap:0 18px;counter-reset:yo;}.yo>div{display:flex;align-items:center;gap:7px;min-width:0;border-bottom:1px solid var(--gl-line);font-size:.86rem;}.yo>div::before{counter-increment:yo;content:counter(yo);width:1.9em;text-align:right;font-size:.72rem;color:var(--text-3);}.yo i{flex:none;width:9px;height:9px;border-radius:50%;}.yo span{color:var(--text-2);white-space:nowrap;}.yo em{margin-left:auto;font-style:normal;font-family:var(--hand);font-size:1.15rem;}',
    // (Yahtzee's card is glass: its names and totals in the page's own ink, not the paper cards' dark one above)
    '.dv-card.yc th,.dv-card.yc th:first-child{color:var(--text);}.dv-card.yc tr.sect th{color:var(--text-2);}.dv-card.yc tr.sum td.v{color:var(--text);background:var(--gl-3);}.dv-card.yc tr.sum td.v.w{color:var(--lit-ink);}.dv-card.yc tr.sum td.v.e,.dv-card.yc tr.sum td.v.short{color:var(--text-3);}',
    /* Wheel of Fortune */
    '.wv-pz{display:flex;flex-direction:column;gap:7px;padding:10px;border-radius:14px;background:rgba(255,255,255,.04);}',
    '.wv-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:900;font-size:.82rem;color:var(--text-3);}',
    '.wv-top b{color:var(--yellow);letter-spacing:0;font-size:.9rem;}',
    '.wv-seq{display:flex;flex-wrap:wrap;gap:4px;}',
    '.wv-l{display:inline-flex;align-items:baseline;gap:3px;min-width:22px;justify-content:center;padding:3px 7px;border-radius:7px;font-weight:900;font-size:.86rem;',
    '  background:color-mix(in srgb,var(--pc) 22%,#1a1630);box-shadow:inset 0 0 0 1.5px var(--pc);color:#fff;}',
    '.wv-l small{font-size:.66rem;font-weight:800;opacity:.85;}',
    '.wv-l.miss{background:transparent;color:var(--text-3);text-decoration:line-through;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--pc) 55%,transparent);}',
    '.wv-x{display:inline-flex;align-items:baseline;gap:4px;padding:3px 7px;border-radius:7px;font-weight:900;font-size:.7rem;letter-spacing:.04em;border-left:4px solid var(--pc);}',
    '.wv-x.bk{background:#0b0b0f;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);}',
    '.wv-x.lt{background:#f4f4f4;color:#222;}',
    '.wv-x.ws{background:rgba(248,113,113,.15);color:#fca5a5;}',
    '.wv-x small{font-size:.68rem;opacity:.85;}',
    '.wv-keys{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:.76rem;font-weight:800;color:var(--text-3);}',
    '.wv-k{display:inline-grid;place-items:center;width:24px;height:26px;border-radius:5px;font-weight:900;font-size:.85rem;background:#fff;color:#111;}',
    '.wv-k.pk{background:#ffc83d;color:#2a1c00;}.wv-k.no{background:transparent;color:var(--text-3);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2);text-decoration:line-through;}',
    /* Deal or No Deal */
    '.dd-verdict{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:linear-gradient(180deg,#121a3c,#0a0f26);box-shadow:inset 0 0 0 1px rgba(255,210,120,.25);}',
    '.dd-verdict svg{flex:none;width:64px;height:auto;}',
    '.dd-verdict p{margin:0;font-size:.9rem;font-weight:700;color:#c9c1e6;line-height:1.35;}',
    '.dd-verdict p b{color:#fff;}.dd-verdict .big{font-family:var(--display);font-size:1.5rem;color:#ffdf8a;line-height:1.1;}',
    '.dd-rounds{display:flex;flex-direction:column;gap:6px;}',
    '.dd-r{display:grid;grid-template-columns:62px 1fr;gap:4px 8px;align-items:start;padding:7px 8px;border-radius:10px;background:rgba(255,255,255,.04);}',
    '.dd-r.ghost{opacity:.6;background:transparent;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);}',
    '.dd-r.deal{box-shadow:inset 0 0 0 2px #4ade80;}',
    '.dd-r>b{white-space:nowrap;font-size:.72rem;font-weight:900;color:var(--text-3);padding-top:3px;}',
    '.dd-cs{display:flex;flex-wrap:wrap;gap:3px;}',
    '.dd-c{display:inline-flex;align-items:center;gap:4px;padding:2px 6px 2px 2px;border-radius:6px;font-size:.74rem;font-weight:900;}',
    '.dd-c i{font-style:normal;display:inline-grid;place-items:center;min-width:18px;height:16px;border-radius:4px;background:#e9ecf1;color:#222;font-size:.66rem;}',
    '.dd-c.lo{background:rgba(47,120,230,.25);color:#bcd7ff;}.dd-c.hi{background:rgba(255,190,40,.22);color:#ffe199;}',
    '.dd-c.top{background:#ffc93a;color:#3b2500;}',
    '.dd-off{grid-column:2;font-size:.8rem;font-weight:700;color:var(--text-2);display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;}',
    '.dd-off b{color:#ffdf8a;}',
    '.dd-tag{font-size:.66rem;font-weight:900;letter-spacing:.06em;padding:2px 6px;border-radius:5px;background:rgba(255,255,255,.1);color:var(--text-2);}',
    '.dd-tag.deal{background:#22a55a;color:#fff;}.dd-tag.nd{background:#c2304b;color:#fff;}',
    '.dd-step{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:14px;background:linear-gradient(180deg,#121a3c,#0a0f26);box-shadow:inset 0 0 0 1px rgba(255,210,120,.25);}',
    '.dd-step.deal{box-shadow:inset 0 0 0 2px #4ade80;}.dd-step.ghost{opacity:.8;box-shadow:inset 0 0 0 1px rgba(255,255,255,.15);}.dd-step .dd-off{grid-column:auto;}',
    '.dd-h{font-size:.74rem;font-weight:900;color:#ffdf8a;}',
    '.dv-rb.gh{background:transparent;box-shadow:inset 0 0 0 1.5px #ffc93a;color:#ffdf8a;}.dv-key i.gh{background:transparent;box-shadow:inset 0 0 0 1.5px #ffc93a;}',
    /* Shell game */
    '.sg-run{display:flex;flex-wrap:wrap;gap:3px;}',
    '.sg-p{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font-size:.62rem;font-weight:900;color:#fff;}',
    '.sg-p.ok{background:#22a55a;}.sg-p.no{background:#c2304b;}',
    '.sg-p.t4{box-shadow:0 0 0 2px #ffc83d;}.sg-p.t5{box-shadow:0 0 0 2px #f472b6;}',
    'button.sg-p{appearance:none;border:0;padding:0;font:inherit;font-size:.62rem;font-weight:900;cursor:pointer;}.sg-p.on{outline:2.5px solid #fff;outline-offset:2px;}'
  ].join('\n'));

  // ════════════════════════════════════════════════════════════════════════
  // Yahtzee: the full scorecard
  // ════════════════════════════════════════════════════════════════════════
  var YCATS = [['Ones', 1], ['Twos', 1], ['Threes', 1], ['Fours', 1], ['Fives', 1], ['Sixes', 1],
    ['3 of a Kind'], ['4 of a Kind'], ['Full House'], ['Sm. Straight'], ['Lg. Straight'], ['Yahtzee'], ['Chance']];
  var YHINT = ['Add up the 1s', 'Add up the 2s', 'Add up the 3s', 'Add up the 4s', 'Add up the 5s', 'Add up the 6s', 'Total of all dice', 'Total of all dice', '3 + 2 alike · 25', '4 in a row · 30', '5 in a row · 40', '5 alike · 50', 'Total of all dice'];
  function isYz(d) { return /^(\d)\1{4}$/.test(String(d || '').replace(/[a-f]/g, function (c) { return 'abcdef'.indexOf(c) + 1; })); }
  function plainDice(r) { return String(r || '').replace(/[a-f]/g, function (c) { return String('abcdef'.indexOf(c) + 1); }); }
  // a player's turns, in order: {k: box, rolls: ['12345', 'aa366', ...], v: points, bonus: a joker Yahtzee bonus}
  function yTurns(p) {
    var c = arr(p.c), yzAt = -1, out = [];
    String(p.t || '').split(' ').filter(Boolean).forEach(function (tok, i) {
      var k = parseInt(tok.charAt(0), 16), rolls = tok.slice(1).split('>').filter(Boolean), last = plainDice(rolls[rolls.length - 1]);
      var bonus = isYz(last) && k !== 11 && yzAt >= 0 && c[11] === 50;
      if (k === 11) yzAt = i;
      out.push({ n: i + 1, k: k, rolls: rolls, v: c[k], bonus: bonus, yz: isYz(last) });
    });
    return out;
  }
  R('yahtzee', function (e, ui) {
    var d = e.dt; if (!d || !d.p) return null;
    var ps = arr(d.p), nm = names(e);
    if (!ps.length) return null;
    var solo = ps.length === 1, showDice = solo && ps[0].d && !ps[0].t;
    var cards = ps.map(function (p) {
      var c = arr(p.c), dice = String(p.d || '').split(' ');
      var up = 0, lo = 0; c.forEach(function (v, i) { if (i < 6) up += v || 0; else lo += v || 0; });
      var bonus = up >= 63 ? 35 : 0, yb = (p.yb || 0) * 100;
      return { c: c, dice: dice, up: up, bonus: bonus, lo: lo, yb: yb, total: up + bonus + lo + yb, turns: yTurns(p) };
    });
    var best = Math.max.apply(null, cards.map(function (c) { return c.total; }));
    // the scorecard, drawn like the game's own paper card
    var t = '<div class="yc-head"><b>YAHTZEE</b>' + (solo ? '<small>' + esc(nm[0] || '') + '</small>' : '') + '</div><table>' +
      (solo ? '' : '<tr class="nm"><th></th>' + cards.map(function (c, i) { return '<th style="color:' + ui.color(i) + '">' + esc(nm[i] || 'P' + (i + 1)) + '</th>'; }).join('') + '</tr>') +
      (showDice ? '' : '');
    function row(label, fn, cls) { t += '<tr class="' + (cls || '') + '"><th>' + label + '</th>' + cards.map(fn).join('') + '</tr>'; }
    function cell(v, extra) { return v == null ? '<td class="v e">–</td>' : v === 0 ? '<td class="v z"><s>0</s></td>' : '<td class="v' + (extra ? ' ' + extra : '') + '">' + v + '</td>'; }
    t += '<tr class="sect"><th colspan="' + (cards.length + 1) + '">Upper section</th></tr>';
    YCATS.forEach(function (cat, k) {
      if (k === 6) {
        row('<b>Upper total</b>', function (c) { return '<td class="v">' + c.up + '</td>'; }, 'sum');
        row('<b>Bonus</b><small>63 or more · 35</small>', function (c) { return c.bonus ? '<td class="v w">35</td>' : '<td class="v short">' + (63 - c.up) + ' short</td>'; }, 'sum');
        t += '<tr class="sect"><th colspan="' + (cards.length + 1) + '">Lower section</th></tr>';
      }
      var lab = (k < 6 ? '<span class="yc-die">' + diceStrip(String(k + 1), 15) + '</span>' : '') + '<span><b>' + cat[0] + '</b>' + (solo ? '<small>' + YHINT[k] + '</small>' : '') + '</span>';
      row('<div class="yc-l">' + lab + '</div>', function (c) { var v = c.c[k]; return cell(v, k === 11 && v === 50 ? 'w' : ''); });
    });
    row('<b>Lower total</b>', function (c) { return '<td class="v">' + c.lo + '</td>'; }, 'sum');
    if (cards.some(function (c) { return c.yb; })) row('<b>Yahtzee bonus</b><small>100 each</small>', function (c) { return c.yb ? '<td class="v w">' + c.yb + '</td>' : '<td class="v e">–</td>'; }, 'sum');
    row('<b>Grand total</b>', function (c) { return '<td class="v' + (c.total === best && !solo ? ' w' : '') + '">' + c.total + '</td>'; }, 'big');
    t += '</table>';
    var out = [];
    // the numbers that matter
    var me = cards[solo ? 0 : Math.max(0, nm.indexOf(e.winner))], yzN = function (c, p) { return (c.c[11] === 50 ? 1 : 0) + (p.yb || 0); };
    var bt = null; me.turns.forEach(function (x) { if (x.k !== 11 && (!bt || (x.v || 0) > (bt.v || 0))) bt = x; });
    if (solo) out.push(ui.stats([['Final score', me.total], ['Yahtzees', yzN(me, ps[0])], ['Upper bonus', me.bonus ? 'Made' : 'Missed', me.bonus ? me.up + ' in the upper' : (63 - me.up) + ' short'],
      ['Best turn', bt && bt.v ? bt.v : null, bt && bt.v ? YCATS[bt.k][0] + ' · turn ' + bt.n : ''], ['Scratched', me.c.filter(function (v) { return v === 0; }).length || null, 'boxes with a 0']]));
    else out.push(ui.stats(cards.map(function (c, i) { return i; }).sort(function (a, b) { return cards[b].total - cards[a].total; }).map(function (i) { var c = cards[i], y = yzN(c, ps[i]); return [nm[i] || 'P' + (i + 1), c.total, (y ? y + ' Yahtzee' + (y > 1 ? 's' : '') + ' · ' : '') + (c.bonus ? 'bonus' : 'no bonus')]; })));
    out.push(ui.section(solo ? 'Scorecard' : 'Scorecards', ui.el('div', { class: 'dv-card yc', html: t }), { icon: 'pencil' }));
    // kept by hand (real dice): every score in the order it went on the card
    if (d.o) {
      var ord = ui.el('div', { class: 'yo' });
      String(d.o).replace(/(.)(.)/g, function (m, a, b) {
        var i = a.charCodeAt(0) - 97, k = b.charCodeAt(0) - 97, c = cards[i]; if (!c || !YCATS[k]) return '';
        ord.appendChild(ui.el('div', null, [ui.el('i', { style: { background: ui.color(i) } }), solo ? null : ui.el('b', { text: nm[i] || 'P' + (i + 1) }), ui.el('span', { text: YCATS[k][0] }), ui.el('em', { text: String(c.c[k]) })]));
        return '';
      });
      out.push(ui.section('In order', ord, { icon: 'history' }));
    }
    // every turn: the rolls, the dice kept, the box it went in
    if (cards.some(function (c) { return c.turns.length; })) {
      var who = solo ? 0 : Math.max(0, nm.indexOf(e.winner)), box = ui.el('div', { class: 'hv' }), stripBox = ui.el('div');
      var showTurn = function (c, x) {
        var kids = [ui.el('div', { class: 'yt-top' }, [ui.el('b', { text: 'Turn ' + x.n }), ui.el('span', { text: x.rolls.length === 1 ? 'one roll' : x.rolls.length + ' rolls' })])];
        x.rolls.forEach(function (r, i) {
          var vals = plainDice(r).split('').map(Number), held = []; r.split('').forEach(function (ch, j) { if (/[a-f]/.test(ch)) held.push(j); });
          kids.push(ui.el('div', { class: 'yt-roll' + (i === x.rolls.length - 1 ? ' fin' : '') }, [ui.el('span', { class: 'n', text: 'Roll ' + (i + 1) }), ui.dice(vals, { held: held, size: 34 }), held.length ? ui.el('span', { class: 'kp', text: 'kept ' + held.length }) : null]));
        });
        var v = x.v == null ? '–' : x.v;
        kids.push(ui.el('div', { class: 'yt-box' + (x.v === 0 ? ' z' : x.yz && x.k === 11 ? ' y' : '') }, [ui.el('span', { text: YCATS[x.k][0] }), ui.el('b', { text: x.v === 0 ? 'scratched' : String(v) }), x.bonus ? ui.el('i', { text: '+100 bonus' }) : null]));
        box.innerHTML = ''; box.appendChild(ui.el('div', { class: 'wood yt-tray' }, [ui.el('div', { class: 'felt-in yt-felt' }, kids)]));
      };
      var drawStrip = function (i) {
        var c = cards[i], start = 0;
        c.turns.forEach(function (x, j) { if (x.yz && !c.turns[start].yz) start = j; else if (!c.turns[start].yz && (x.v || 0) > (c.turns[start].v || 0)) start = j; });
        var items = c.turns.map(function (x) { return { c: x.yz && (x.k === 11 || x.bonus) ? 'big' : x.v === 0 ? 'l' : x.k < 6 ? 'p' : 'w', t: String(x.n), title: 'Turn ' + x.n + ': ' + YCATS[x.k][0] + ' ' + (x.v == null ? '' : x.v) }; });
        stripBox.innerHTML = '';
        if (c.turns.length) stripBox.appendChild(roadStrip(ui, items, start, function (j) { showTurn(c, c.turns[j]); }));
        else { box.innerHTML = ''; box.appendChild(ui.el('p', { class: 'dv-note', text: 'No rolls kept for this player.' })); }
      };
      var kids = [];
      if (!solo) {
        var tabs = ui.el('div', { class: 'dv-tabs' }), tb = [];
        cards.forEach(function (c, i) { var b = ui.el('button', { type: 'button', class: 'dv-tab', style: { '--pc': ui.color(i) }, text: nm[i] || 'P' + (i + 1), onclick: function () { tb.forEach(function (x, j) { x.classList.toggle('on', j === i); }); drawStrip(i); } }); tb.push(b); tabs.appendChild(b); });
        tb[who].classList.add('on'); kids.push(tabs);
      }
      kids.push(stripBox, box, dvKey(ui, [['p', 'upper'], ['w', 'lower'], ['l', 'scratched'], ['big', 'Yahtzee']]));
      out.push(ui.section('Every turn', kids, { icon: 'dice' }));
      drawStrip(who);
    } else if (!solo) {
      // older games: the dice behind the best boxes
      var BIG = [11, 10, 9, 8, 7], rows = [];
      ps.forEach(function (p, i) {
        var dice = String(p.d || '').split(' '), c = arr(p.c);
        BIG.forEach(function (k) { if (c[k] > 0 && dice[k] && dice[k] !== '-') rows.push({ i: i, k: k, d: dice[k], v: c[k] }); });
      });
      if (rows.length) {
        var bx = ui.el('div', { style: { display: 'flex', 'flex-direction': 'column', gap: '6px' } });
        rows.slice(0, 10).forEach(function (r) {
          bx.appendChild(ui.el('div', { style: { display: 'flex', 'align-items': 'center', gap: '10px', 'font-size': '.86rem', 'font-weight': '800' } }, [
            ui.el('span', { html: diceStrip(r.d, 20) }), ui.el('span', { style: { color: ui.color(r.i) }, text: nm[r.i] || '' }), ui.el('span', { style: { color: 'var(--text-2)' }, text: YCATS[r.k][0] + ' · ' + r.v })]));
        });
        out.push(ui.section('Big rolls', bx, { icon: 'dice' }));
      }
    } else if (ps[0].d) {
      // older solo games: the dice each box was scored with
      var dl = String(ps[0].d).split(' '), rr = [];
      YCATS.forEach(function (cat, k) { if (dl[k] && dl[k] !== '-') rr.push(ui.el('div', { class: 'yt-old' }, [ui.el('span', { html: diceStrip(dl[k], 18) }), ui.el('span', { text: cat[0] + ' · ' + (me.c[k] == null ? '–' : me.c[k]) })])); });
      if (rr.length) out.push(ui.section('The dice in each box', ui.el('div', { class: 'yt-olds' }, rr), { icon: 'dice' }));
    }
    // the last word
    var w = cards[solo ? 0 : Math.max(0, nm.indexOf(e.winner))], wy = yzN(w, ps[cards.indexOf(w)]), z = w.c.filter(function (v) { return v === 0; }).length;
    var line = (solo ? 'Final score ' + w.total : (e.winner ? e.winner + ' won with ' + w.total : 'A tie at ' + w.total)) + ': ' + (w.bonus ? 'upper bonus made' : 'upper bonus missed by ' + (63 - w.up)) +
      (wy ? ', ' + (wy === 1 ? 'one Yahtzee' : wy + ' Yahtzees') : '') + (z ? ', ' + z + ' box' + (z === 1 ? '' : 'es') + ' scratched' : '') + '.';
    out.push(ui.el('div', { class: 'dv-foot', text: line }));
    return ui.wrap(out);
  });

  // ════════════════════════════════════════════════════════════════════════
  // Farkle: race to the target, best rolls, farkles and hot dice
  // ════════════════════════════════════════════════════════════════════════
  // one turn: 'round/dice:pts,dice:pts=banked' or '...x<the farkle roll>'
  function fkTurn(tok) {
    var m = /^(\d+)\/(.*?)(?:=(\d+)|x(\d*))$/.exec(String(tok)); if (!m) return null;
    var sets = m[2] ? m[2].split(',').filter(Boolean).map(function (x) { var q = x.split(':'); return { d: q[0], p: +q[1] || 0 }; }) : [];
    var run = 0, hot = 0; sets.forEach(function (st) { run += st.d.length; if (run === 6) { st.hot = 1; hot++; run = 0; } });
    var pts = sets.reduce(function (a, x) { return a + x.p; }, 0);
    return { r: +m[1], sets: sets, bank: m[3] != null ? +m[3] : null, fk: m[4] != null ? m[4] : null, pts: pts, hot: hot };
  }
  var FK_FELT = 'radial-gradient(120% 120% at 50% 0%,#26508e,#0f274b)';
  function fkTurnPic(ui, t) {
    var row = ui.el('div', { class: 'fk-sets' });
    t.sets.forEach(function (st, k) {
      row.appendChild(ui.el('div', { class: 'fk-set' }, [ui.el('span', { html: diceStrip(st.d, 26) }), ui.el('small', { text: (k ? '+' : '') + fmtN(st.p) + (st.hot ? ' · hot dice' : '') })]));
    });
    if (t.fk != null) row.appendChild(ui.el('div', { class: 'fk-set fk-bust' }, [ui.el('span', { html: diceStrip(t.fk, 26) }), ui.el('small', { text: 'no score' })]));
    var end = t.bank != null ? ui.el('div', { class: 'fk-end ok', html: 'Banked <b>' + fmtN(t.bank) + '</b>' }) : ui.el('div', { class: 'fk-end bad', html: '<b>FARKLE</b>' + (t.pts ? ' · lost ' + fmtN(t.pts) : '') });
    return ui.el('div', { class: 'hv-snap fk-felt', style: { background: FK_FELT } }, [ui.el('div', { class: 'fk-top', text: 'Round ' + t.r + (t.hot ? ' · hot dice ' + (t.hot === 1 ? 'once' : t.hot + ' times') : '') }), t.sets.length || t.fk ? row : null, end]);
  }
  R('farkle', function (e, ui) {
    var d = e.dt, nm = names(e), out = [];
    if (!d || !d.p) return ui.wrap(out);
    var ps = arr(d.p);
    // biggest turn: the dice set aside, one group per roll
    var bi = -1; ps.forEach(function (p, i) { if (p.b && (bi < 0 || p.b > ps[bi].b)) bi = i; });
    if (bi >= 0 && ps[bi].bs && !ps.some(function (p) { return p.tl; })) {
      var sets = String(ps[bi].bs).split(' ').filter(Boolean).map(function (x) { var q = x.split(':'); return { d: q[0], p: +q[1] }; });
      var row = ui.el('div', { style: { display: 'flex', 'flex-wrap': 'wrap', gap: '10px 14px', 'align-items': 'flex-end' } });
      sets.forEach(function (st, k) {
        row.appendChild(ui.el('div', { style: { display: 'flex', 'flex-direction': 'column', gap: '3px', 'align-items': 'flex-start' } }, [
          ui.el('span', { html: diceStrip(st.d, 30) }),
          ui.el('small', { style: { 'font-weight': '900', color: 'var(--text-2)', 'font-size': '.74rem' }, text: (k ? '+' : '') + fmtN(st.p) })
        ]));
      });
      out.push(ui.section('Biggest turn: ' + (nm[bi] || '') + ' banked ' + fmtN(ps[bi].b), [
        ui.el('div', { class: 'hv-snap f-felt', style: { 'max-width': '100%', 'line-height': 'normal', padding: '12px', background: 'radial-gradient(120% 120% at 50% 0%,#26508e,#0f274b)' } }, [row]),
        ps[bi].bh ? ui.el('p', { class: 'dv-note', html: 'Hot dice ' + (ps[bi].bh === 1 ? 'once' : ps[bi].bh === 2 ? 'twice' : ps[bi].bh + ' times') + ' in that turn: all six scored and got rolled again.' }) : null
      ], { icon: 'flame' }));
    }
    // every turn: the dice set aside and how it ended
    var turns = ps.map(function (p) { return String(p.tl || '').split(' ').filter(Boolean).map(fkTurn).filter(Boolean); });
    if (turns.some(function (t) { return t.length; })) {
      var who = Math.max(0, nm.indexOf(e.winner)), card = ui.el('div', { class: 'hv' }), strip = ui.el('div');
      var draw = function (i) {
        var ts = turns[i], big = -1; ts.forEach(function (t, j) { if (t.bank != null && (big < 0 || t.bank > ts[big].bank)) big = j; });
        strip.innerHTML = ''; card.innerHTML = '';
        if (!ts.length) { card.appendChild(ui.el('p', { class: 'dv-note', text: 'No turns kept for ' + (nm[i] || 'this player') + '.' })); return; }
        strip.appendChild(roadStrip(ui, ts.map(function (t) { return { c: t.bank == null ? 'l' : t.bank >= 1000 ? 'big' : 'w', t: String(t.r), title: 'Round ' + t.r + (t.bank != null ? ': banked ' + fmtN(t.bank) : ': farkle') }; }),
          big >= 0 ? big : ts.length - 1, function (j) { card.innerHTML = ''; card.appendChild(fkTurnPic(ui, ts[j])); }));
      };
      var kids = [];
      if (ps.length > 1) {
        var tabs = ui.el('div', { class: 'dv-tabs' }), tb = [];
        nm.forEach(function (n, i) { var b = ui.el('button', { type: 'button', class: 'dv-tab' + (i === who ? ' on' : ''), style: { '--pc': ui.color(i) }, text: n, onclick: function () { tb.forEach(function (x, j) { x.classList.toggle('on', j === i); }); draw(i); } }); tb.push(b); tabs.appendChild(b); });
        kids.push(tabs);
      }
      var shown = turns.reduce(function (a, t) { return Math.max(a, t.length); }, 0), all = shown >= (e.rounds && e.rounds.scores ? arr(e.rounds.scores).length : 0);
      kids.push(strip, card, dvKey(ui, [['w', 'banked'], ['big', '1,000 or more'], ['l', 'farkle']]));
      out.push(ui.section(all ? 'Every turn' : 'The last turns', kids, { icon: 'dice' }));
      draw(who);
    }
    // best single roll per player
    var br = ps.map(function (p, i) { var q = String(p.br || '').split(':'); return { i: i, d: q[0], p: +q[1] || 0 }; }).filter(function (x) { return x.d && x.p; });
    if (br.length) {
      var box = ui.el('div', { style: { display: 'flex', 'flex-direction': 'column', gap: '6px' } });
      br.forEach(function (x) {
        box.appendChild(ui.el('div', { style: { display: 'flex', 'align-items': 'center', gap: '10px', 'font-size': '.86rem', 'font-weight': '800' } }, [
          ui.el('span', { style: { color: ui.color(x.i), 'min-width': '64px' }, text: nm[x.i] || '' }),
          ui.el('span', { html: diceStrip(x.d, 20) }),
          ui.el('span', { style: { color: 'var(--text-2)' }, text: fmtN(x.p) })
        ]));
      });
      out.push(ui.section(br.length > 1 ? 'Best single roll' : 'Best roll', box, { icon: 'dice' }));
    }
    var head = [''].concat(nm), rows = [
      ['Farkles'].concat(ps.map(function (p) { return p.f; })),
      ['Hot dice'].concat(ps.map(function (p) { return p.h ? { t: p.h, c: 'hi' } : 0; })),
      ['Turns banked'].concat(ps.map(function (p) { return p.k; })),
      ['Best turn'].concat(ps.map(function (p) { return p.b ? fmtN(p.b) : '–'; })),
      ['Biggest farkle'].concat(ps.map(function (p) { return p.lm ? { t: '−' + fmtN(p.lm), c: 'bad' } : '–'; }))
    ];
    out.push(ui.section(ps.length > 1 ? 'Player stats' : 'Stats', ui.table(head, rows), { icon: 'pulse' }));
    // the last word
    var P = e.players || [], wi = Math.max(0, nm.indexOf(e.winner)), sc = P.map(function (p) { return p.score || 0; }).sort(function (a, b) { return b - a; });
    var rn = e.rounds && e.rounds.scores ? arr(e.rounds.scores).length : 0;
    var line = ps.length === 1 ? 'Reached ' + fmtN(P[0] ? P[0].score : 0) + (rn ? ' in ' + rn + ' turns' : '') + ' with ' + (ps[0].f || 0) + ' farkle' + (ps[0].f === 1 ? '' : 's') + '.'
      : e.winner ? e.winner + ' won by ' + fmtN(sc[0] - sc[1]) + (rn ? ' after ' + rn + ' rounds' : '') + '.' + (ps[wi] && ps[wi].b ? ' Best turn: ' + fmtN(ps[wi].b) + '.' : '') : 'A tie at ' + fmtN(sc[0]) + '.';
    out.push(ui.el('div', { class: 'dv-foot', text: line }));
    return ui.wrap(out);
  });

  // ════════════════════════════════════════════════════════════════════════
  // Left Right Center: chips over time, who held out, the last roll
  // ════════════════════════════════════════════════════════════════════════
  function lrcDie(f, x, y, s) {
    var o = '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="' + s * 0.2 + '" fill="#fbf7ee" stroke="rgba(0,0,0,.25)"/>';
    if (f === '.') o += '<circle cx="' + (x + s / 2) + '" cy="' + (y + s / 2) + '" r="' + s * 0.12 + '" fill="#1a1830"/>';
    else o += '<text x="' + (x + s / 2) + '" y="' + (y + s / 2 + 1) + '" text-anchor="middle" dominant-baseline="central" font-size="' + s * 0.58 + '" font-weight="900" fill="' + (f === 'C' ? '#c8102e' : '#1a1830') + '" font-family="system-ui">' + f + '</text>';
    return o;
  }
  // The table after one roll: everyone around the felt with their chips, the pot in the middle, arrows where this roll sent chips
  function lrcTable(ui, nm, before, after, who, faces, potB, potA) {
    var n = nm.length, W = 320, H = 230, cx = W / 2, cy = 112, rx = 122, ry = 78, s = '', id = 'lr' + (++uid);
    var at = function (i) { var a = Math.PI / 2 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; };
    s += '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="The table after this roll">';
    s += '<defs><radialGradient id="' + id + '" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#17727a"/><stop offset="1" stop-color="#09393e"/></radialGradient>' +
      '<marker id="' + id + 'a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffd54a"/></marker></defs>';
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx + 36) + '" ry="' + (ry + 30) + '" fill="#6b4320"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx + 28) + '" ry="' + (ry + 22) + '" fill="url(#' + id + ')"/>';
    // where the chips went
    var moved = { L: 0, R: 0, C: 0 }; faces.split('').forEach(function (f) { if (moved[f] != null) moved[f]++; });
    var from = at(who);
    [['L', (who + 1) % n], ['R', (who - 1 + n) % n], ['C', -1]].forEach(function (m) {
      if (!moved[m[0]]) return;
      var to = m[1] < 0 ? [cx, cy] : at(m[1]), dx = to[0] - from[0], dy = to[1] - from[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
      var x1 = from[0] + dx / L * 26, y1 = from[1] + dy / L * 26, x2 = to[0] - dx / L * 26, y2 = to[1] - dy / L * 26;
      s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#ffd54a" stroke-width="3" marker-end="url(#' + id + 'a)"/>';
      s += '<text x="' + ((x1 + x2) / 2).toFixed(1) + '" y="' + ((y1 + y2) / 2 - 6).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#ffd54a" font-family="system-ui">' + m[0] + (moved[m[0]] > 1 ? ' ×' + moved[m[0]] : '') + '</text>';
    });
    // the pot
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="22" fill="rgba(0,0,0,.28)" stroke="rgba(255,255,255,.25)" stroke-dasharray="3 3"/>';
    s += '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="system-ui">' + potA + '</text><text x="' + cx + '" y="' + (cy + 11) + '" text-anchor="middle" font-size="7.5" font-weight="900" letter-spacing="1" fill="rgba(255,255,255,.6)" font-family="system-ui">POT</text>';
    nm.forEach(function (name, i) {
      var p = at(i), c = after[i], d = c - before[i], col = ui.color(i), me = i === who;
      s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="21" fill="' + (c ? '#0b2a2e' : 'rgba(0,0,0,.35)') + '" stroke="' + col + '" stroke-width="' + (me ? 4 : 2) + '"' + (c ? '' : ' stroke-dasharray="3 3"') + '/>';
      for (var k = 0; k < Math.min(c, 6); k++) s += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + (p[1] + 8 - k * 3.2).toFixed(1) + '" rx="9" ry="3.4" fill="' + ['#e5263f', '#2f6fd6', '#f2c230'][k % 3] + '" stroke="#fff" stroke-width=".8"/>';
      s += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] - 7).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui">' + (c > 6 || !c ? c : '') + '</text>';
      var ty = p[1] > cy ? p[1] + 34 : p[1] - 27;
      s += '<text x="' + p[0].toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + col + '" font-family="system-ui">' + esc(name.length > 9 ? name.slice(0, 8) + '…' : name) + (d ? ' ' + (d > 0 ? '+' : '−') + Math.abs(d) : '') + '</text>';
    });
    return s + '</svg>';
  }
  R('lrc', function (e, ui) {
    var d = e.dt, nm = names(e), out = [];
    var labs = e.rounds && e.rounds.labels ? arr(e.rounds.labels) : [], sc = e.rounds && e.rounds.scores ? arr(e.rounds.scores) : [];
    var keep = []; labs.forEach(function (l, i) { if (l !== 'Pot') keep.push(i); });
    if (keep.length > 1 && nm.length) {
      var run = nm.map(function () { return 0; }), cum = nm.map(function () { return []; }), pot = [];
      keep.forEach(function (ri) { var row = arr(sc[ri]); nm.forEach(function (n, i) { run[i] += Number(row[i]) || 0; cum[i].push(run[i]); }); pot.push(nm.length * 3 - run.reduce(function (a, b) { return a + b; }, 0)); });
      // who held out: rounds each player still had chips at the end of the round
      var bars = nm.map(function (n, i) {
        var held = cum[i].slice(1).filter(function (v) { return v > 0; }).length, last = 0;
        cum[i].forEach(function (v, k) { if (v > 0) last = k; });
        return { label: n, value: held, max: keep.length - 1, color: ui.color(i), text: held + ' of ' + (keep.length - 1) };
      });
      out.push(ui.section('Rounds with chips', ui.bars(bars), { icon: 'coins' }));
    }
    if (!d) return ui.wrap(out);
    var ps = arr(d.p);
    // every roll: tap one to see who rolled what and where the chips went
    var rl = String(d.rl || '').split(' ').filter(Boolean);
    if (rl.length && nm.length) {
      var n0 = String(d.r0 || '').split(',').map(Number), ch = nm.map(function (x, i) { return d.r0 ? n0[i] || 0 : 3; }), pot = d.r0 ? n0[nm.length] || 0 : 0, snaps = [];
      rl.forEach(function (t) {
        var w = parseInt(t.charAt(0), 36), f = t.slice(1), b = ch.slice(), pb = pot, N = nm.length;
        f.split('').forEach(function (x) { if (x === '.') return; ch[w]--; if (x === 'L') ch[(w + 1) % N]++; else if (x === 'R') ch[(w - 1 + N) % N]++; else pot++; });
        snaps.push({ w: w, f: f, b: b, a: ch.slice(), pb: pb, pa: pot });
      });
      var card = ui.el('div', { class: 'hv' });
      var items = snaps.map(function (x, k) { return { c: /^\.+$/.test(x.f) ? 'w' : x.f.indexOf('C') >= 0 ? 'l' : 'p', pc: ui.color(x.w), t: String(k + 1 + (d.r0 ? 0 : 0)), title: (nm[x.w] || '') + ' rolled ' + x.f.split('').join(' ') }; });
      items.forEach(function (it) { it.c += ' pc'; });
      var showRoll = function (k) {
        var x = snaps[k], fs = x.f.split(''), sz = 30, g = 8, w = fs.length * sz + (fs.length - 1) * g;
        var dice = '<svg viewBox="-2 -2 ' + (w + 4) + ' ' + (sz + 4) + '" width="' + (w + 4) + '" height="' + (sz + 4) + '" aria-hidden="true">' + fs.map(function (f, i) { return lrcDie(f, i * (sz + g), 0, sz); }).join('') + '</svg>';
        var words = fs.map(function (f) { return f === 'L' ? 'left' : f === 'R' ? 'right' : f === 'C' ? 'center' : 'dot'; });
        card.innerHTML = '';
        card.appendChild(ui.el('div', { class: 'hv-snap lr-felt' }, [ui.el('div', { class: 'lr-top' }, [ui.el('span', { html: '<b style="color:' + ui.color(x.w) + '">' + esc(nm[x.w] || '') + '</b> rolled ' + words.join(', ') }), ui.el('span', { class: 'lr-dice', html: dice })]),
          ui.el('div', { html: lrcTable(ui, nm, x.b, x.a, x.w, x.f, x.pb, x.pa) })]));
      };
      out.push(ui.section(d.r0 ? 'The last ' + rl.length + ' rolls' : 'Every roll', [roadStrip(ui, items, snaps.length - 1, showRoll), card,
        dvKey(ui, [['p', 'passed chips'], ['l', 'chips to the pot'], ['w', 'all dots, kept them'], ['', 'the bar under each: who rolled']])], { icon: 'dice' }));
    }
    if (d.lf && d.lw >= 0 && !d.rl) {
      var f = String(d.lf).split(''), s = 34, g = 8, w = f.length * s + (f.length - 1) * g;
      var svg = '<svg viewBox="-4 -4 ' + (w + 8) + ' ' + (s + 8) + '" style="max-width:' + (w + 8) * 1.4 + 'px">' + f.map(function (x, i) { return lrcDie(x, i * (s + g), 0, s); }).join('') + '</svg>';
      var winner = e.winner, who = nm[d.lw] || '';
      var words = f.map(function (x) { return x === 'L' ? 'left' : x === 'R' ? 'right' : x === 'C' ? 'center' : 'dot'; });
      out.push(ui.section('The last roll', [
        ui.el('div', { class: 'hv-snap', style: { 'max-width': '100%', padding: '14px', display: 'flex', 'justify-content': 'center', background: 'radial-gradient(120% 120% at 50% 0%,#17727a,#09393e)' }, html: svg }),
        ui.el('p', { class: 'dv-note', html: '<b>' + esc(who) + '</b> rolled ' + words.join(', ') + (who !== winner ? ' and passed away the last chip' + (f.filter(function (x) { return x !== '.'; }).length > 1 ? 's' : '') + '. <b>' + esc(winner || '') + '</b> was the only one left holding chips.' : ' and was the only one left holding chips.') })
      ], { icon: 'dice' }));
    }
    if (ps.length) {
      var tall = -1; ps.forEach(function (p, i) { if (tall < 0 || p.pk > ps[tall].pk) tall = i; });
      var broke = ps.reduce(function (a, p) { return a + (p.z || 0); }, 0), c3 = ps.reduce(function (a, p) { return a + (p.c3 || 0); }, 0), d3 = ps.reduce(function (a, p) { return a + (p.d3 || 0); }, 0);
      out.push(ui.stats([
        ['Tallest stack', ps[tall].pk, (nm[tall] || '') + (ps[tall].pr ? ', round ' + ps[tall].pr : '')],
        ['Biggest pot', d.mp],
        ['Times broke', broke],
        ['C-C-C rolls', c3 || null],
        ['Three dots', d3 || null]
      ]));
    }
    var wp = (e.players || []).filter(function (p) { return p.name === e.winner; })[0];
    if (wp) out.push(ui.el('div', { class: 'dv-foot', text: wp.name + ' was the last one holding chips and took home ' + wp.score + '.' + (d.rl && !d.r0 ? ' ' + String(d.rl).split(' ').length + ' rolls in all.' : '') }));
    return ui.wrap(out);
  });

  // ════════════════════════════════════════════════════════════════════════
  // Plinko: the board with every chip, where it was dropped and where it landed
  // ════════════════════════════════════════════════════════════════════════
  var PV = [100, 500, 1000, 0, 10000, 0, 1000, 500, 100];
  function pSlot(v) { return v === 10000 ? ['#ffe27a', '#e6a412', '#3a2300'] : v === 0 ? ['#c22a3c', '#7a0f1e', '#fff'] : v === 1000 ? ['#2f7be0', '#1a4a9a', '#fff'] : v === 500 ? ['#2bb3a3', '#137468', '#fff'] : ['#8a5ae0', '#53309c', '#fff']; }
  function pName(v) { return v === 10000 ? '$10,000' : '$' + v; }
  R('plinko', function (e, ui) {
    var d = e.dt; if (!d || !d.p) return null;
    var ps = arr(d.p), nm = names(e), out = [];
    var drops = [], pfoot = null;
    ps.forEach(function (p, i) { String(p.d || '').split(' ').filter(Boolean).forEach(function (t, k) { var q = t.split(':'); drops.push({ i: i, k: k, x: (+q[0]) / 10, s: +q[1] }); }); });
    if (drops.length) {
      // the board with every chip; hi = the chip picked on the strip (its path solid, the rest faded)
      var board = function (hi) {
        var W = 340, pad = 8, sw = (W - 2 * pad) / 9, top = 26, rowsY = 12, gapY = 15, H = top + rowsY * gapY + 70;
        var slotTop = top + rowsY * gapY + 4, plateY = H - 26, id = 'pk' + (++uid);
        var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Plinko board with every chip">';
        s += '<defs><linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232a6b"/><stop offset="1" stop-color="#11143a"/></linearGradient></defs>';
        s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="10" fill="url(#' + id + 'b)"/>';
        for (var r = 0; r < rowsY; r++) {
          var y = top + 10 + r * gapY;
          for (var c = 0; c <= 9; c++) {
            var x = pad + (r % 2 ? c * sw : (c + 0.5) * sw);
            if (r % 2 === 0 && c === 9) continue;
            s += '<circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="2" fill="#d6dcff" opacity=".75"/>';
          }
        }
        for (var k = 0; k < 9; k++) {
          var col = pSlot(PV[k]), sx = pad + k * sw, lit = hi != null && drops[hi].s === k;
          if (k) s += '<rect x="' + (sx - 1) + '" y="' + slotTop + '" width="2" height="' + (plateY - slotTop) + '" fill="#c7cde8"/>';
          s += '<rect x="' + (sx + 1.5) + '" y="' + plateY + '" width="' + (sw - 3) + '" height="20" rx="4" fill="' + col[1] + '"' + (lit ? ' stroke="#fff" stroke-width="2"' : '') + '/>';
          s += '<rect x="' + (sx + 1.5) + '" y="' + plateY + '" width="' + (sw - 3) + '" height="10" rx="4" fill="' + col[0] + '" opacity=".55"/>';
          s += '<text x="' + (sx + sw / 2) + '" y="' + (plateY + 10.5) + '" text-anchor="middle" dominant-baseline="central" font-size="' + (PV[k] === 10000 ? 9.5 : 10) + '" font-weight="900" fill="' + col[2] + '" font-family="system-ui">' + (PV[k] === 10000 ? '$10K' : '$' + PV[k]) + '</text>';
        }
        // paths and chips: drop marker on the rail, chip stacked in its slot
        var stack = [0, 0, 0, 0, 0, 0, 0, 0, 0], front = '';
        drops.forEach(function (q, n) {
          var x0 = pad + q.x * sw, x1 = pad + (q.s + 0.5) * sw, h = stack[q.s]++, y1 = plateY - 9 - h * 13, me = hi === n, dim = hi != null && !me;
          var colr = ui.color(q.i), g = '<g' + (dim ? ' opacity=".28"' : '') + '>';
          g += '<path d="M' + x0.toFixed(1) + ' 14 C ' + x0.toFixed(1) + ' ' + (top + 70) + ', ' + x1.toFixed(1) + ' ' + (slotTop - 60) + ', ' + x1.toFixed(1) + ' ' + y1 + '" fill="none" stroke="' + (me ? '#fff' : colr) + '" stroke-width="' + (me ? 2.5 : 1.6) + '"' + (me ? '' : ' stroke-dasharray="3 3" opacity=".55"') + '/>';
          g += '<circle cx="' + x0.toFixed(1) + '" cy="14" r="5" fill="none" stroke="' + colr + '" stroke-width="2"/>';
          g += '<circle cx="' + x1.toFixed(1) + '" cy="' + y1 + '" r="' + (me ? 8 : 6.5) + '" fill="' + colr + '" stroke="' + (me ? '#fff' : 'rgba(255,255,255,.85)') + '" stroke-width="' + (me ? 2.5 : 1.5) + '"/></g>';
          if (me) front = g; else s += g;
        });
        return s + front + '</svg>';
      };
      var pic = ui.el('div'), note = ui.el('p', { class: 'dv-note' });
      var showChip = function (n) {
        var q = drops[n], v = PV[q.s];
        pic.innerHTML = ''; pic.appendChild(ui.picture(board(n), { max: 380 }));
        note.innerHTML = (ps.length > 1 ? '<b style="color:' + ui.color(q.i) + '">' + esc(nm[q.i] || '') + '</b>, chip ' + (q.k + 1) : 'Chip ' + (q.k + 1)) + ': let go above the ' + pName(PV[Math.min(8, Math.max(0, Math.floor(q.x)))]) + ' slot, landed in <b class="' + (v ? 'dv-good' : 'dv-bad') + '">' + (v === 10000 ? '$10,000' : '$' + v) + '</b>.';
      };
      var best = 0; drops.forEach(function (q, n) { if (PV[q.s] > PV[drops[best].s]) best = n; });
      var items = drops.map(function (q, n) { var v = PV[q.s]; return { c: (v === 10000 ? 'big' : v === 0 ? 'l' : v >= 1000 ? 'w' : 'p') + (ps.length > 1 ? ' pc' : ''), pc: ui.color(q.i), t: String(n + 1), title: (nm[q.i] || '') + ' chip ' + (q.k + 1) + ': $' + v }; });
      out.push(ui.section('Every chip', [roadStrip(ui, items, best, showChip), pic, note, ps.length > 1 ? legend(ui, nm.map(function (n, i) { return { name: n, color: ui.color(i) }; })) : null,
        ui.el('p', { class: 'dv-note', text: 'Rings at the top: where each chip was let go. Dots: the slot it landed in.' })], { icon: 'coins' }));
      var aimMid = drops.filter(function (q) { return q.x >= 4 && q.x <= 5; }).length, hit = drops.filter(function (q) { return q.s === 4; }).length, zero = drops.filter(function (q) { return PV[q.s] === 0; }).length;
      var tot = drops.reduce(function (a, q) { return a + PV[q.s]; }, 0);
      out.unshift(ui.stats([ps.length === 1 ? ['Won', cash(tot)] : null, ['Chips dropped', drops.length], ['Best chip', cash(PV[drops[best].s])], ['Landed on $10K', hit], ['Landed on $0', zero], ['Aimed at $10K', aimMid]]));
      var P = e.players || [], wn = P.filter(function (p) { return p.name === e.winner; })[0];
      pfoot = (ui.el('div', { class: 'dv-foot', text: ps.length > 1 ? (wn ? wn.name + ' won with ' + cash(wn.score) + '.' : 'A tie.') + ' ' + drops.length + ' chips dropped, ' + hit + ' on the $10,000.'
        : drops.length + ' chip' + (drops.length === 1 ? '' : 's') + ' for ' + cash(tot) + (hit ? ', ' + hit + ' on the $10,000' : '') + (zero ? ', ' + zero + ' on $0' : '') + '.' }));
    }
    // the Big Wheel spin that set each player's chips
    var spins = []; ps.forEach(function (p, i) { if (p.w && p.w.n) spins.push({ i: i, n: +p.w.n, j: p.w.j || +p.w.n === 7 }); });
    if (spins.length) {
      var pw = 92, ph = 62, gx = 12, SW = spins.length * pw + (spins.length - 1) * gx, SH = ph + (spins.some(function (z) { return z.j; }) ? 40 : 26), gid = 'bw' + (++uid);
      var sv = '<svg viewBox="0 0 ' + SW + ' ' + SH + '" width="' + SW + '" role="img" aria-label="Big Wheel spins">';
      sv += '<defs><linearGradient id="' + gid + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".4" stop-color="#e0b84e"/><stop offset="1" stop-color="#a77a1f"/></linearGradient></defs>';
      spins.forEach(function (sp, k) {
        var x = k * (pw + gx), kind = sp.n === 7 ? 'star' : sp.n === 1 ? 'green' : 'black';
        var body = kind === 'green' ? '#43b84a' : '#141417', box = kind === 'star' ? '#c3121d' : kind === 'green' ? '#55c955' : '#0d0d10';
        var frame = kind === 'green' ? '#1f6b2b' : 'url(#' + gid + 'g)', ink = kind === 'green' ? '#14501d' : kind === 'star' ? '#ffe07a' : '#f6f3ea';
        sv += '<rect x="' + x + '" y="0" width="' + pw + '" height="' + ph + '" rx="5" fill="' + body + '"/>';
        sv += '<rect x="' + x + '" y="0" width="' + pw + '" height="3" rx="1.5" fill="#d9dce3"/>';
        sv += '<rect x="' + (x + 12) + '" y="8" width="' + (pw - 24) + '" height="' + (ph - 16) + '" rx="7" fill="' + box + '" stroke="' + frame + '" stroke-width="' + (kind === 'star' ? 3.5 : 2.5) + '"/>';
        sv += '<text x="' + (x + pw / 2) + '" y="' + (ph / 2 - 3) + '" text-anchor="middle" dominant-baseline="central" font-size="28" font-family="\'Lilita One\',system-ui" fill="' + ink + '">' + sp.n + '</text>';
        sv += '<text x="' + (x + pw / 2) + '" y="' + (ph - 15) + '" text-anchor="middle" dominant-baseline="central" font-size="7.5" font-weight="900" letter-spacing="1.2" font-family="system-ui" fill="' + (kind === 'green' ? '#14501d' : '#e0b84e') + '">' + (sp.n === 1 ? 'CHIP' : 'CHIPS') + '</text>';
        sv += '<text x="' + (x + pw / 2) + '" y="' + (ph + 15) + '" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="800" font-family="system-ui" fill="' + (ps.length > 1 ? ui.color(sp.i) : 'currentColor') + '">' + esc(ps.length > 1 ? nm[sp.i] || '' : sp.n + (sp.n === 1 ? ' chip' : ' chips')) + '</text>';
        if (sp.j) sv += '<text x="' + (x + pw / 2) + '" y="' + (ph + 30) + '" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="900" letter-spacing="1.5" font-family="system-ui" fill="#e0b84e">JACKPOT</text>';
      });
      sv += '</svg>';
      out.splice(drops.length ? 1 : 0, 0, ui.section('The Big Wheel', [ui.picture(sv, { max: Math.min(420, SW) }), ui.el('p', { class: 'dv-note', text: 'The panel each spin stopped on: that many chips to drop.' })], { icon: 'star' }));
    }
    // price game that earned the chips (games before the Big Wheel)
    var q = []; ps.forEach(function (p, i) { arr(p.q).forEach(function (x) { q.push({ i: i, x: x }); }); });
    if (q.length) {
      var multi = ps.length > 1;
      var rows = q.map(function (r) {
        var res = { t: r.x.ok ? 'Right' : 'Wrong', c: r.x.ok ? 'good' : 'bad' };
        return multi ? [nm[r.i] || '', r.x.n, '$' + r.x.s + ' → $' + r.x.r, res] : [r.x.n, '$' + r.x.s, '$' + r.x.r, res];
      });
      out.push(ui.section('Earning the chips', ui.table(multi ? ['', 'Prize', 'Shown → real', ''] : ['Prize', 'Shown', 'Real', ''], rows), { icon: 'eye' }));
    }
    if (pfoot) out.push(pfoot);
    return ui.wrap(out);
  });

  // ════════════════════════════════════════════════════════════════════════
  // Shell game: every pick of every run, and the cup that fooled you
  // ════════════════════════════════════════════════════════════════════════
  function cupsSvg(n, ball, picked) {
    var W = 320, H = 120, cw = Math.min(64, (W - 20) / n - 10), gap = (W - n * cw) / (n + 1), id = 'sg' + (++uid);
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Where the ball was">';
    s += '<defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#3a2008"/><stop offset=".3" stop-color="#c58d3a"/><stop offset=".42" stop-color="#f6d996"/><stop offset=".58" stop-color="#b47a30"/><stop offset="1" stop-color="#2e1906"/></linearGradient></defs>';
    for (var i = 0; i < n; i++) {
      var x = gap + i * (cw + gap), up = i === ball || i === picked, lift = up ? 26 : 0, base = 98;
      if (i === ball) s += '<circle cx="' + (x + cw / 2) + '" cy="' + (base - 11) + '" r="11" fill="#e0263b"/><circle cx="' + (x + cw / 2 - 4) + '" cy="' + (base - 15) + '" r="3.5" fill="rgba(255,255,255,.55)"/>';
      s += '<ellipse cx="' + (x + cw / 2) + '" cy="' + (base + 4) + '" rx="' + cw / 2 + '" ry="5" fill="rgba(0,0,0,.25)"/>';
      s += '<path d="M' + (x + cw * 0.14) + ' ' + (base - 56 - lift) + ' L' + (x + cw * 0.86) + ' ' + (base - 56 - lift) + ' L' + (x + cw) + ' ' + (base - lift) + ' L' + x + ' ' + (base - lift) + ' Z" fill="url(#' + id + ')"' + (i === picked && i !== ball ? ' stroke="#f87171" stroke-width="3"' : '') + '/>';
      s += '<rect x="' + (x - 2) + '" y="' + (base - 6 - lift) + '" width="' + (cw + 4) + '" height="6" rx="3" fill="#7a5220"/>';
      if (i === picked && i !== ball) s += '<text x="' + (x + cw / 2) + '" y="' + (base - 28 - lift) + '" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="900" fill="#fff" font-family="system-ui">PICKED</text>';
    }
    return s + '</svg>';
  }
  R('shellgame', function (e, ui) {
    var d = e.dt; if (!d || !d.r) return null;
    var runs = arr(d.r), nm = names(e), out = [];
    runs.forEach(function (r, i) {
      var parts = [], seq = String(r.q || ''), lvl = 1, row = ui.el('div', { class: 'sg-run' });
      var miss = arr(r.m).filter(function (x) { return x && x.a >= 0 && x.p >= 0; }), cups = ui.el('div'), btns = [], shown = 0;
      // a miss: the cups lifted, the ball and the cup that was picked
      var showMiss = function (x, b) {
        btns.forEach(function (o) { o.classList.toggle('on', o === b); });
        cups.innerHTML = '';
        cups.appendChild(ui.el('div', { class: 'dv-sub', text: 'Level ' + x.l + ': ' + x.n + ' cups, ' + x.mv + ' moves. The ball was under cup ' + (x.a + 1) + ', the pick was cup ' + (x.p + 1) + '.' }));
        cups.appendChild(ui.el('div', { class: 'hv-snap', style: { 'max-width': '360px', background: 'radial-gradient(120% 120% at 50% 0%,#1d6a70,#0b3439)' }, html: cupsSvg(x.n, x.a, x.p) }));
      };
      // match the misses kept (the last few) to the red marks, from the end
      var reds = []; seq.split('').forEach(function (ch, k) { if (ch !== '1') reds.push(k); });
      var missAt = {}; miss.slice().reverse().forEach(function (x, k) { var at = reds[reds.length - 1 - k]; if (at != null) missAt[at] = x; });
      seq.split('').forEach(function (ch, k) {
        var n = lvl <= 6 ? 3 : lvl <= 12 ? 4 : 5, x = missAt[k];
        var b = ui.el(x ? 'button' : 'span', { type: x ? 'button' : null, class: 'sg-p ' + (ch === '1' ? 'ok' : 'no') + (n > 3 ? ' t' + n : '') + (x ? ' tap' : ''), text: String(lvl), title: 'Level ' + lvl + (ch === '1' ? ': found it' : ': missed') });
        if (x) { btns.push(b); b.onclick = function () { showMiss(x, b); }; }
        row.appendChild(b);
        if (ch === '1') lvl++;
      });
      if (seq) parts.push(row);
      var h = String(r.h || '').split(',');
      parts.push(ui.stats([['Levels cleared', r.c], ['Best streak', r.b], ['Most cups', r.mc], h.length === 3 ? ['Hardest shuffle', h[0] + ' moves', h[1] + ' cups · level ' + h[2]] : null]));
      if (miss.length) {
        parts.push(cups);
        var lastBtn = btns[btns.length - 1];
        showMiss(miss[miss.length - 1], lastBtn || null);
        if (btns.length > 1) parts.push(ui.el('p', { class: 'dv-note', text: 'Tap a red level to see that miss.' }));
      }
      out.push(ui.section(runs.length > 1 ? (nm[i] || 'Player ' + (i + 1)) + "'s run" : 'The run', parts, { icon: 'eye' }));
    });
    if (seqLegendNeeded(runs)) out.push(ui.el('p', { class: 'dv-note', text: 'Green: found the ball. Red: missed.' + (runs.some(function (r) { return r.mc > 3; }) ? ' A yellow ring means 4 cups, pink means 5.' : '') }));
    var P = e.players || [];
    if (P.length) {
      var top = P.slice().sort(function (x, y) { return (y.score || 0) - (x.score || 0); });
      out.push(ui.el('div', { class: 'dv-foot', text: P.length === 1 ? P[0].name + ' cleared ' + P[0].score + ' level' + (P[0].score === 1 ? '' : 's') + (d.lv === 1 ? ' on one miss.' : ' before the misses ran out.')
        : e.winner ? e.winner + ' won, clearing ' + top[0].score + ' levels.' : 'A tie at ' + top[0].score + ' levels.' }));
    }
    return ui.wrap(out);
  });
  function seqLegendNeeded(runs) { return runs.some(function (r) { return r.q; }); }

  // ════════════════════════════════════════════════════════════════════════
  // Wheel of Fortune: every puzzle board as it stood when it was solved
  // ════════════════════════════════════════════════════════════════════════
  function isL(c) { return c >= 'A' && c <= 'Z'; }
  var ROWW = [12, 14, 14, 12];
  function rowOK(r, c) { return r === 0 || r === 3 ? c >= 1 && c <= 12 : c >= 0 && c <= 13; }
  function splitsOf(ws, n) {
    var out = [];
    (function rec(s, acc) {
      if (acc.length === n - 1) { if (s < ws.length) out.push(acc.concat([ws.slice(s).join(' ')])); return; }
      for (var e = s + 1; e <= ws.length - (n - 1 - acc.length); e++) rec(e, acc.concat([ws.slice(s, e).join(' ')]));
    })(0, []);
    return out;
  }
  // same layout the game uses (4 rows of 12 / 14 / 14 / 12)
  function layoutPuzzle(text) {
    var words = text.split(' '), SETS = { 1: [[1]], 2: [[1, 2]], 3: [[0, 1, 2], [1, 2, 3]], 4: [[0, 1, 2, 3]] }, best = null;
    for (var n = 1; n <= 4 && !best; n++) {
      if (words.length < n) break;
      splitsOf(words, n).forEach(function (lines) {
        SETS[n].forEach(function (rows) {
          if (lines.some(function (l, k) { return l.length > ROWW[rows[k]]; })) return;
          var mx = Math.max.apply(null, lines.map(function (l) { return l.length; }));
          var sc = mx * 1000 + lines.reduce(function (a, l) { return a + (mx - l.length) * (mx - l.length); }, 0);
          if (!best || sc < best.sc) best = { sc: sc, lines: lines, rows: rows };
        });
      });
    }
    if (!best) return null;
    var cell = []; for (var k = 0; k < 56; k++) cell.push(-1);
    var mx = Math.max.apply(null, best.lines.map(function (l) { return l.length; })), start = Math.floor((14 - mx) / 2), off = 0;
    best.lines.forEach(function (l, i) {
      var r = best.rows[i], s = start;
      if (r === 0 || r === 3) { s = Math.max(1, s); if (s + l.length > 13) s = 13 - l.length; }
      for (var j = 0; j < l.length; j++) if (l[j] !== ' ') cell[r * 14 + s + j] = off + j;
      off += l.length + 1;
    });
    return cell;
  }
  function wofBoard(z) {
    var text = String(z.x || ''), m = String(z.m || ''), cell = layoutPuzzle(text);
    if (!cell) return null;
    var solved = z.w >= 0, TW = 22, TH = 28, G = 2, pad = 9, W = pad * 2 + 14 * TW + 13 * G, BH = pad * 2 + 4 * TH + 3 * G, H = BH + 30, id = 'wf' + (++uid);
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Puzzle board: ' + esc(text) + '">';
    s += '<defs><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d74ff"/><stop offset=".18" stop-color="#2c3fc4"/><stop offset="1" stop-color="#1b278a"/></linearGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3cc07a"/><stop offset=".55" stop-color="#1d8f53"/><stop offset="1" stop-color="#147040"/></linearGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1f4f6"/><stop offset="1" stop-color="#dfe5ea"/></linearGradient></defs>';
    s += '<rect x="0" y="0" width="' + W + '" height="' + BH + '" rx="12" fill="url(#' + id + 'f)"/>';
    for (var k = 0; k < 56; k++) {
      var r = (k / 14) | 0, c = k % 14;
      if (!rowOK(r, c)) continue;
      var x = pad + c * (TW + G), y = pad + r * (TH + G), ci = cell[k];
      if (ci < 0) { s += '<rect x="' + x + '" y="' + y + '" width="' + TW + '" height="' + TH + '" rx="3" fill="url(#' + id + 'g)" stroke="#0b4f2c" stroke-width="1"/>'; continue; }
      var ch = text.charAt(ci), shown = !isL(ch) || m.charAt(ci) === '1';
      var fill = shown ? 'url(#' + id + 'w)' : solved ? '#fff3c4' : '#ffe1e1', ink = shown ? '#101018' : solved ? '#1d4ed8' : '#c8102e';
      s += '<rect x="' + x + '" y="' + y + '" width="' + TW + '" height="' + TH + '" rx="3" fill="' + fill + '" stroke="#168048" stroke-width="1"/>';
      s += '<text x="' + (x + TW / 2) + '" y="' + (y + TH / 2 + 1) + '" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="900" fill="' + ink + '" font-family="system-ui,sans-serif">' + esc(ch) + '</text>';
    }
    var cat = String(z.c || ''), cw = Math.min(W - 40, cat.length * 9.5 + 34);
    s += '<rect x="' + (W - cw) / 2 + '" y="' + (BH + 4) + '" width="' + cw + '" height="24" rx="7" fill="#16206e" stroke="#7d93ff" stroke-width="1.5"/>';
    s += '<text x="' + W / 2 + '" y="' + (BH + 16.5) + '" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="900" letter-spacing="1.6" fill="#fff" font-family="system-ui,sans-serif">' + esc(cat) + '</text>';
    return s + '</svg>';
  }
  function wofSeq(ui, z, nm) {
    var text = String(z.x || ''), toks = String(z.e || '').split(' ').filter(Boolean), box = ui.el('div', { class: 'wv-seq' }), any = false;
    toks.forEach(function (t) {
      var mm = /^(\d)([A-Z!\/?])(.*)$/.exec(t); if (!mm) return;
      var p = +mm[1], code = mm[2], rest = mm[3], pc = ui.color(p), who = nm[p] || '';
      any = true;
      if (code === '!') box.appendChild(ui.el('span', { class: 'wv-x bk', style: { '--pc': pc }, title: who, html: 'BANKRUPT' + (+rest ? ' <small>' + esc(who) + ' −' + cash(+rest) + '</small>' : ' <small>' + esc(who) + '</small>') }));
      else if (code === '/') box.appendChild(ui.el('span', { class: 'wv-x lt', style: { '--pc': pc }, html: 'LOSE A TURN <small>' + esc(who) + '</small>' }));
      else if (code === '?') box.appendChild(ui.el('span', { class: 'wv-x ws', style: { '--pc': pc }, html: 'Wrong solve <small>' + esc(who) + '</small>' }));
      else {
        var n = text.split(code).length - 1, v = rest === 'f' ? 500 : +rest || 0;
        var sub = n > 1 ? '×' + n : '';
        if (n && v) sub += (sub ? ' ' : '') + fmtK(n * v);
        box.appendChild(ui.el('span', { class: 'wv-l' + (n ? '' : ' miss'), style: { '--pc': pc }, title: who + ': ' + code + (n ? ' (' + n + ')' : ' (none)'), html: esc(code) + (sub ? '<small>' + esc(sub) + '</small>' : '') }));
      }
    });
    return any ? box : null;
  }
  R(['wheeloffortune', 'wof'], function (e, ui) {
    var d = e.dt; if (!d || !d.pz) return null;
    var pz = arr(d.pz), nm = names(e), out = [];
    if (!pz.length) return null;
    out.push(legend(ui, nm.map(function (n, i) { return { name: n, color: ui.color(i) }; })));
    var KIND = { tu: 'Toss-up', tb: 'Tiebreaker', r: 'Round', b: 'Bonus round' };
    pz.forEach(function (z) {
      var text = String(z.x || ''), m = String(z.m || ''), total = 0, showing = 0;
      for (var i = 0; i < text.length; i++) if (isL(text.charAt(i))) { total++; if (m.charAt(i) === '1') showing++; }
      var title = z.k === 'r' ? 'Round ' + z.r : KIND[z.k] || 'Puzzle';
      var prize = z.k === 'tu' || z.k === 'tb' ? fmtK(z.p) : '';
      var who = z.w >= 0 ? nm[z.w] || '' : '';
      var res;
      if (z.k === 'b') res = who ? '<b>' + esc(who) + '</b> solved it with ' + showing + ' of ' + total + ' letters showing' : 'Time ran out with ' + showing + ' of ' + total + ' letters showing.';
      else if (z.w < 0) res = 'Nobody got it. ' + (total - showing) + ' letter' + (total - showing === 1 ? ' was' : 's were') + ' still hidden.';
      else if (showing === total) res = '<b>' + esc(who) + '</b> called the last letter' + (z.a ? ' and banked <b>' + cash(z.a) + '</b>' : '') + '.';
      else res = '<b>' + esc(who) + '</b> ' + (z.k === 'r' ? 'solved' : 'buzzed in') + ' with ' + (showing === 0 ? 'no letters' : showing + ' of ' + total + ' letters') + ' showing' + (z.a ? ' and won <b>' + cash(z.a) + '</b>' : '') + '.';
      var kids = [ui.el('div', { class: 'wv-top' }, [ui.el('span', { text: title }), prize ? ui.el('b', { text: prize }) : null]),
        ui.picture(wofBoard(z) || '', { max: 380 }), ui.el('p', { class: 'dv-note', html: res })];
      if (z.k === 'b' && d.b) {
        var b = d.b, pk = String(b.pk || '').split('');
        var keys = ui.el('div', { class: 'wv-keys' }, [ui.el('span', { text: 'Free:' })].concat('RSTLNE'.split('').map(function (L) { return ui.el('span', { class: 'wv-k' + (text.indexOf(L) < 0 ? ' no' : ''), text: L }); }))
          .concat(pk.length ? [ui.el('span', { text: ' Picked:', style: { 'margin-left': '6px' } })].concat(pk.map(function (L) { return ui.el('span', { class: 'wv-k pk' + (text.indexOf(L) < 0 ? ' no' : ''), text: L }); })) : []));
        kids.push(keys);
        kids.push(ui.el('p', { class: 'dv-note', html: b.ok ? 'Opened the envelope: <b class="dv-good">' + cash(b.env) + '</b> won.' : 'The envelope held <b>' + cash(b.env) + '</b>. Not this time.' }));
      }
      var seq = wofSeq(ui, z, nm);
      if (seq) kids.push(seq);
      out.push(ui.el('div', { class: 'wv-pz' }, kids));
    });
    out.push(ui.el('p', { class: 'dv-note', text: 'Dark letters were showing when it ended. Blue letters were filled in by the solver; red ones nobody got. Under each board: letters called in order (crossed out = not in the puzzle).' }));
    return ui.wrap(out);
  });

  // ════════════════════════════════════════════════════════════════════════
  // Deal or No Deal: the case-by-case story
  // ════════════════════════════════════════════════════════════════════════
  var DV = [0.01, 1, 5, 10, 25, 50, 75, 100, 200, 300, 400, 500, 750,
    1000, 5000, 10000, 25000, 50000, 75000, 100000, 200000, 300000, 400000, 500000, 750000, 1000000];
  var DCUM = [6, 11, 15, 18, 20, 21, 22, 23, 24], AZ = 'abcdefghijklmnopqrstuvwxyz';
  function caseSvg(num) {
    return '<svg viewBox="0 0 64 56" aria-hidden="true"><rect x="22" y="2" width="20" height="10" rx="3" fill="none" stroke="#3f444c" stroke-width="3.5"/>' +
      '<rect x="2" y="10" width="60" height="44" rx="6" fill="#c7ccd4" stroke="#7b838e" stroke-width="1.5"/><rect x="2" y="10" width="60" height="16" rx="6" fill="#eef0f3"/>' +
      '<rect x="16" y="22" width="32" height="22" rx="4" fill="#fffef6" stroke="#bdb59a"/><text x="32" y="34" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="900" fill="#111" font-family="system-ui">' + num + '</text></svg>';
  }
  function moneyBoard(inPlay, mine, just) {
    just = just || {};
    var W = 326, bw = 150, bh = 18, g = 3, pad = 8, H = pad * 2 + 13 * bh + 12 * g, id = 'dd' + (++uid);
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Money board">';
    s += '<defs><linearGradient id="' + id + 'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7db7ff"/><stop offset=".45" stop-color="#2f78e6"/><stop offset="1" stop-color="#1c55b8"/></linearGradient>' +
      '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#ffc93a"/><stop offset="1" stop-color="#d99a12"/></linearGradient></defs>';
    s += '<rect width="' + W + '" height="' + H + '" rx="12" fill="#0a0f26"/>';
    DV.forEach(function (v, k) {
      var col = k < 13 ? 0 : 1, row = k % 13, x = pad + col * (bw + 10), y = pad + row * (bh + g), live = inPlay[k], me = k === mine;
      var jt = just[k];
      s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="4" fill="' + (live ? 'url(#' + id + (col ? 'h' : 'l') + ')' : jt ? 'rgba(239,68,68,.28)' : 'rgba(255,255,255,.05)') + '"' + (me ? ' stroke="#fff" stroke-width="2.5"' : jt ? ' stroke="#f87171" stroke-width="1.5"' : '') + '/>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (y + bh / 2 + 0.5) + '" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="900" fill="' + (live ? (col ? '#3b2500' : '#fff') : jt ? '#fecaca' : 'rgba(255,255,255,.25)') + '" font-family="system-ui"' + (live ? '' : ' text-decoration="line-through"') + '>' + cash(v) + '</text>';
      if (jt) s += '<text x="' + (x + 8) + '" y="' + (y + bh / 2 + 0.5) + '" dominant-baseline="central" font-size="9" font-weight="900" fill="#fecaca" font-family="system-ui">#' + jt + '</text>';
    });
    return s + '</svg>';
  }
  function offerChart(offs, avgs, dealR, nReal) {
    var W = 340, H = 180, L = 8, Rr = 8, T = 18, B = 20, n = 9, bw = (W - L - Rr) / n;
    var mx = Math.max.apply(null, offs.concat(avgs).filter(function (x) { return x != null; }).concat([1]));
    function Y(v) { return T + (H - T - B) * (1 - v / mx); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Banker offers by round">';
    for (var r = 0; r < n; r++) {
      var x = L + r * bw, o = offs[r];
      if (o != null) {
        var ghost = r >= nReal, deal = r === dealR, y = Y(o);
        s += '<rect x="' + (x + bw * 0.18) + '" y="' + y + '" width="' + bw * 0.64 + '" height="' + Math.max(2, H - B - y) + '" rx="3" fill="' + (ghost ? 'rgba(255,201,58,.12)' : deal ? '#22c55e' : '#ffc93a') + '"' + (ghost ? ' stroke="#ffc93a" stroke-dasharray="3 3" stroke-width="1.2"' : '') + '/>';
        s += '<text x="' + (x + bw / 2) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="9" font-weight="800" fill="' + (deal ? '#4ade80' : ghost ? 'rgba(255,223,138,.6)' : '#ffdf8a') + '" font-family="system-ui">' + fmtK(o) + '</text>';
      }
      s += '<text x="' + (x + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" font-weight="' + (r === dealR ? 900 : 600) + '" fill="' + (r === dealR ? '#4ade80' : 'rgba(255,255,255,.5)') + '" font-family="system-ui">' + (r === dealR ? 'DEAL' : r + 1) + '</text>';
    }
    var pts = []; avgs.forEach(function (a, r) { if (a != null) pts.push([L + r * bw + bw / 2, Y(a)]); });
    if (pts.length) {
      s += '<path d="' + pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + '" fill="none" stroke="#7db7ff" stroke-width="2.2" stroke-linejoin="round"/>';
      pts.forEach(function (p) { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="#7db7ff"/>'; });
    }
    return s + '</svg>';
  }
  function dondOne(ui, g, name, multi) {
    var vals = String(g.v || '').split('').map(function (c) { return DV[AZ.indexOf(c)]; });
    var opened = String(g.o || '').split('').map(function (c) { return AZ.indexOf(c); });
    if (vals.length !== 26 || g.my == null) return null;
    var my = g.my, mv = vals[my], offs = arr(g.of), gh = arr(g.gh), allOff = offs.concat(gh), dealR = g.d != null && g.d >= 0 ? g.d : -1, da = g.da || 0;
    var won = dealR >= 0 ? da : mv, out = [];
    // averages of what was still in play when each offer came
    var avgs = [];
    for (var r = 0; r < 9; r++) {
      if (opened.length < DCUM[r]) { avgs.push(null); continue; }
      var gone = {}; opened.slice(0, DCUM[r]).forEach(function (i) { gone[i] = 1; });
      var left = []; for (var i = 0; i < 26; i++) if (!gone[i]) left.push(vals[i]);
      avgs.push(left.reduce(function (a, b) { return a + b; }, 0) / left.length);
    }
    // verdict
    var best = -1; offs.forEach(function (o, r) { if (best < 0 || o > offs[best]) best = r; });
    var big = cash(won), line;
    if (dealR >= 0) {
      line = 'Took the deal in round ' + (dealR + 1) + '. Case ' + (my + 1) + ' held <b>' + cash(mv) + '</b>. ' +
        (mv <= da ? '<b class="dv-good">Great deal: ' + cash(da - mv) + ' more than the case.</b>' : '<b class="dv-bad">Left ' + cash(mv - da) + ' on the table.</b>');
    } else {
      line = (g.sw ? 'Swapped from case ' + (g.org + 1) + ' (' + cash(vals[g.org]) + ') to case ' + (my + 1) + '. ' : 'No Deal all the way with case ' + (my + 1) + '. ');
      if (best >= 0) line += mv >= offs[best] ? '<b class="dv-good">Beat the best offer (' + cash(offs[best]) + ') by ' + cash(mv - offs[best]) + '.</b>' : '<b class="dv-bad">The best offer was ' + cash(offs[best]) + ' in round ' + (best + 1) + '.</b>';
    }
    out.push(ui.el('div', { class: 'dd-verdict' }, [ui.el('div', { html: caseSvg(my + 1) }), ui.el('div', null, [ui.el('div', { class: 'big', text: big }), ui.el('p', { html: line })])]));
    out.push(ui.stats([['Won', cash(won)], ['Case ' + (my + 1) + ' held', cash(mv)], ['Best offer', best >= 0 ? cash(offs[best]) : null, best >= 0 ? 'round ' + (best + 1) : ''], ['Cases opened', Math.min(opened.length, dealR >= 0 ? DCUM[dealR] : opened.length)]]));
    // offers vs what was left
    if (allOff.length) {
      out.push(ui.section("The Banker's offers", [ui.picture(offerChart(allOff.slice(0, 9), avgs.map(function (a, r) { return allOff[r] != null ? a : null; }), dealR, offs.length), { frame: 'dark', max: 420 }),
        ui.el('div', { class: 'dv-legend' }, [ui.el('span', null, [ui.el('i', { style: { background: '#ffc93a', 'border-radius': '2px' } }), ui.el('span', { text: 'Offer' })]),
          ui.el('span', null, [ui.el('i', { style: { background: '#7db7ff' } }), ui.el('span', { text: 'Average left in play' })]),
          gh.length ? ui.el('span', null, [ui.el('i', { style: { background: 'transparent', border: '1.5px dashed #ffc93a', 'border-radius': '2px' } }), ui.el('span', { text: 'What it would have been' })]) : null])], { icon: 'chart' }));
    }
    // round by round: tap one to see the board after it, the cases opened in it lit red
    var steps = [], prev = 0;
    for (var rr = 0; rr < 9; rr++) {
      var ids = opened.slice(prev, DCUM[rr]); prev = DCUM[rr];
      if (!ids.length) break;
      steps.push({ r: rr, ids: ids, cut: DCUM[rr], o: allOff[rr], ghost: dealR >= 0 && rr > dealR, deal: rr === dealR });
    }
    if (opened.length >= 25) steps.push({ fin: true, ids: [opened[24]], cut: 24 });
    if (steps.length) {
      var card = ui.el('div', { class: 'hv' }), start = steps.length - 1;
      steps.forEach(function (st, k) { if (st.deal) start = k; });
      var showStep = function (k) {
        var st = steps[k], gone = {}, just = {};
        opened.slice(0, st.cut).forEach(function (i) { gone[i] = 1; });
        if (!st.fin) st.ids.forEach(function (i) { just[DV.indexOf(vals[i])] = i + 1; });
        var inPlay = DV.map(function (v) { return !gone[vals.indexOf(v)]; });
        var cs = ui.el('div', { class: 'dd-cs' }, st.ids.map(function (i) { var v = vals[i]; return ui.el('span', { class: 'dd-c ' + (v >= 100000 ? 'top' : v >= 1000 ? 'hi' : 'lo') }, [ui.el('i', { text: String(i + 1) }), ui.el('span', { text: fmtK(v) + (st.fin ? (g.sw ? ' (your first pick)' : ' (left on stage)') : '') })]); }));
        if (st.fin) cs.appendChild(ui.el('span', { class: 'dd-c top' }, [ui.el('i', { text: String(my + 1) }), ui.el('span', { text: fmtK(mv) + ' (your case)' })]));
        var head = st.fin ? 'The final two' : (st.ghost ? 'Round ' + (st.r + 1) + ' · what if' : 'Round ' + (st.r + 1)) + ' · opened ' + st.ids.length;
        var offLine = st.o != null && !st.fin ? ui.el('div', { class: 'dd-off' }, [ui.el('span', { html: (st.ghost ? 'Would have offered ' : 'The Banker offered ') + '<b>' + cash(st.o) + '</b>' }),
          avgs[st.r] != null ? ui.el('span', { text: Math.round(st.o / avgs[st.r] * 100) + '% of the ' + fmtK(avgs[st.r]) + ' average' }) : null,
          st.ghost ? ui.el('span', { class: 'dd-tag', text: 'WHAT IF' }) : ui.el('span', { class: 'dd-tag ' + (st.deal ? 'deal' : 'nd'), text: st.deal ? 'DEAL' : 'NO DEAL' })]) : null;
        card.innerHTML = '';
        card.appendChild(ui.el('div', { class: 'dd-step' + (st.ghost ? ' ghost' : '') + (st.deal ? ' deal' : '') }, [ui.el('b', { class: 'dd-h', text: head }), cs,
          ui.picture(moneyBoard(inPlay, DV.indexOf(mv), just), { max: 380 }), offLine]));
      };
      var items = steps.map(function (st) { return { c: st.fin ? 'big' : st.deal ? 'w' : st.ghost ? 'gh' : 'l', t: st.fin ? 'F' : String(st.r + 1), title: st.fin ? 'The final two' : 'Round ' + (st.r + 1) }; });
      out.push(ui.section('Round by round', [roadStrip(ui, items, start, showStep), card,
        dvKey(ui, [['l', 'No Deal'], ['w', 'Deal'], ['gh', 'what if'], ['big', 'the final two']]),
        ui.el('p', { class: 'dv-note', text: 'Lit amounts were still in play. Red ones came out of the cases opened that round; the white outline is what your case held.' })], { icon: 'book' }));
    }
    return multi ? ui.section(name + ' · ' + cash(won), out) : out;
  }
  R('dealornodeal', function (e, ui) {
    var d = e.dt; if (!d || !d.g) return null;
    var gs = arr(d.g), nm = names(e), multi = gs.length > 1;
    var out = [];
    gs.forEach(function (g, i) { var n = dondOne(ui, g, nm[i] || 'Player ' + (i + 1), multi); if (n) out = out.concat(n); });
    return ui.wrap(out);
  });
  // ── Press Your Luck: each contestant's scoreboard (take-home, Whammies, prizes kept or lost) and the bonus round ──
  HistView.css('hv-pyl', [
    '.hv-pyl{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:14px;background:radial-gradient(120% 90% at 50% 0%,#1d2a6e,#0a0f33);',
    'box-shadow:inset 0 0 0 3px #f6c33a,inset 0 0 0 6px #0a0f33,inset 0 0 0 7.5px rgba(246,195,58,.45),0 8px 18px -10px rgba(0,0,0,.8);}',
    '.hv-pyl .pr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.35);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.08);}',
    '.hv-pyl .pr.won{box-shadow:inset 0 0 0 2px #f6c33a,0 0 14px rgba(246,195,58,.35);}',
    '.hv-pyl .nm{font-weight:900;color:#fff;font-size:.95rem;display:flex;align-items:center;gap:6px;min-width:0;}.hv-pyl .nm .ico{width:16px;height:16px;color:#f6c33a;flex:none;}',
    '.hv-pyl .mn{font-weight:900;font-size:1.25rem;color:#ffd84a;font-variant-numeric:tabular-nums;text-shadow:0 0 10px rgba(255,200,40,.5);text-align:right;}',
    '.hv-pyl .wh{display:flex;gap:4px;}.hv-pyl .wh i{width:14px;height:14px;border-radius:3px;box-shadow:inset 0 0 0 1.5px rgba(255,90,90,.45);}',
    '.hv-pyl .wh i.on{background:radial-gradient(circle at 40% 35%,#ff7a6a,#c8102e);box-shadow:0 0 6px rgba(255,60,60,.6);}',
    '.hv-pyl .wh small{font-size:.62rem;font-weight:900;color:#ff8a8a;margin-left:4px;align-self:center;}',
    '.hv-pyl .pz{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px;}',
    '.hv-pyl .pz span{font-size:.68rem;font-weight:800;padding:3px 7px;border-radius:999px;background:rgba(246,195,58,.16);color:#ffe7a0;}',
    '.hv-pyl .pz span.lost{background:rgba(255,255,255,.06);color:rgba(255,255,255,.4);text-decoration:line-through;}',
    '.hv-pyl .bn{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px;border-radius:10px;background:rgba(0,0,0,.35);text-align:center;}',
    '.hv-pyl .bn b{font-size:1.05rem;font-weight:900;color:#fff;}.hv-pyl .bn b.jp{color:#ffd84a;text-shadow:0 0 12px rgba(255,200,40,.7);}.hv-pyl .bn b.out{color:#ff8a8a;}',
    '.hv-pyl .lv{display:flex;gap:5px;}.hv-pyl .lv i{width:22px;height:8px;border-radius:4px;background:rgba(255,255,255,.12);}.hv-pyl .lv i.on{background:#f6c33a;box-shadow:0 0 6px rgba(246,195,58,.6);}',
    '.hv-pyl .bn small{font-size:.66rem;font-weight:800;color:rgba(255,255,255,.55);}'
  ].join(''));
  // The Big Board: 18 squares around the screen (5 across, 6 down), the one the light stopped on lit
  function pylPos(i) { i = (i + 18) % 18; if (i < 5) return [i, 0]; if (i < 9) return [4, i - 4]; if (i < 14) return [13 - i, 5]; return [0, 18 - i]; }
  var PYL_COL = { c: ['#4a86ff', '#1a3fc4'], cs: ['#a06bff', '#5d22cc'], p: ['#ff58b6', '#a01a7c'], w: ['#ff5a4a', '#a80d1a'], d: ['#ffe27a', '#d49a12'], o: ['#8fa0c8', '#3a4670'] };
  function pylBoard(x, who, pc, prize) {
    var cw = 62, ch = 50, g = 5, pad = 8, W = pad * 2 + 5 * cw + 4 * g, H = pad * 2 + 6 * ch + 5 * g, id = 'py' + (++uid), s = '';
    s += '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="The Big Board">';
    s += '<defs><radialGradient id="' + id + '" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#1d2a6e"/><stop offset="1" stop-color="#080b2a"/></radialGradient></defs>';
    s += '<rect width="' + W + '" height="' + H + '" rx="14" fill="url(#' + id + ')" stroke="#f6c33a" stroke-width="3"/>';
    for (var k = 0; k < 18; k++) {
      var q = pylPos(k), sx = pad + q[0] * (cw + g), sy = pad + q[1] * (ch + g), hit = k === x.i, from = k === x.i0 && x.i0 !== x.i;
      if (!hit) { s += '<rect x="' + sx + '" y="' + sy + '" width="' + cw + '" height="' + ch + '" rx="7" fill="#0b0630" stroke="' + (from ? '#f6c33a' : 'rgba(255,255,255,.12)') + '"' + (from ? ' stroke-dasharray="4 3" stroke-width="2"' : '') + '/>'; continue; }
      var col = PYL_COL[x.code === 'c' && x.s ? 'cs' : x.code] || PYL_COL.o;
      s += '<rect x="' + (sx - 3) + '" y="' + (sy - 3) + '" width="' + (cw + 6) + '" height="' + (ch + 6) + '" rx="9" fill="none" stroke="#fff6c8" stroke-width="3"/>';
      s += '<rect x="' + sx + '" y="' + sy + '" width="' + cw + '" height="' + ch + '" rx="7" fill="' + col[1] + '"/><rect x="' + sx + '" y="' + sy + '" width="' + cw + '" height="' + ch / 2 + '" rx="7" fill="' + col[0] + '" opacity=".55"/>';
      var big = x.code === 'w' ? 'WHAMMY' : x.code === 'd' ? 'DOUBLE' : x.code === 'p' ? 'PRIZE' : fmtK(x.v), small = x.code === 'p' ? fmtK(x.v) : x.code === 'd' ? 'your $$' : x.s ? '+ ONE SPIN' : '';
      s += '<text x="' + (sx + cw / 2) + '" y="' + (sy + (small ? ch * 0.42 : ch / 2)) + '" text-anchor="middle" dominant-baseline="central" font-size="' + (big.length > 5 ? 11 : 15) + '" font-weight="900" fill="' + (x.code === 'd' ? '#3a2300' : '#fff') + '" font-family="system-ui">' + big + '</text>';
      if (small) s += '<text x="' + (sx + cw / 2) + '" y="' + (sy + ch * 0.76) + '" text-anchor="middle" dominant-baseline="central" font-size="8.5" font-weight="900" fill="' + (x.code === 'd' ? '#3a2300' : '#ffe7a0') + '" font-family="system-ui">' + small + '</text>';
    }
    // the screen in the middle: who, what it did, the bank after
    var mx = pad + cw + g, my = pad + ch + g, mw = 3 * cw + 2 * g, mh = 4 * ch + 3 * g;
    s += '<rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '" rx="10" fill="#05071c" stroke="rgba(246,195,58,.35)"/>';
    var gain = x.code === 'w' ? 'WHAMMY!' : x.code === 'd' ? 'DOUBLED' : x.code === 'p' ? '+' + cash(x.v) : x.code === 'c' ? '+' + cash(x.v) : '';
    s += '<text x="' + (mx + mw / 2) + '" y="' + (my + 34) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + pc + '" font-family="system-ui">' + esc(who) + '</text>';
    if (prize) s += '<text x="' + (mx + mw / 2) + '" y="' + (my + 62) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#ffb3e1" font-family="system-ui">' + esc(prize.length > 24 ? prize.slice(0, 23) + '…' : prize) + '</text>';
    s += '<text x="' + (mx + mw / 2) + '" y="' + (my + mh / 2 + 18) + '" text-anchor="middle" font-size="' + (x.code === 'w' ? 26 : 28) + '" font-weight="900" fill="' + (x.code === 'w' ? '#ff6a5a' : '#ffd84a') + '" font-family="system-ui">' + gain + '</text>';
    s += '<text x="' + (mx + mw / 2) + '" y="' + (my + mh - 40) + '" text-anchor="middle" font-size="10" font-weight="900" letter-spacing="1.5" fill="rgba(255,255,255,.55)" font-family="system-ui">' + (x.b ? 'BONUS BANK' : 'BANK') + '</text>';
    s += '<text x="' + (mx + mw / 2) + '" y="' + (my + mh - 18) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" font-family="system-ui">' + cash(x.bank) + '</text>';
    return s + '</svg>';
  }
  function pylStop(t) {
    var q = String(t).split('.'); if (q.length < 8) return null;
    return { r: q[0], b: q[0] === 'b', p: +q[1], i0: +q[2], i: +q[3], code: q[4], v: +q[5] || 0, s: q[6] === '1', bank: +q[7] || 0 };
  }
  // each player's bank stop by stop: one line each
  function pylChart(ui, stops, n) {
    var main = stops.filter(function (x) { return !x.b; }); if (main.length < 3) return null;
    var W = 320, H = 130, pl = 6, pr = 6, pt = 10, pb = 18, bank = []; for (var i = 0; i < n; i++) bank.push(0);
    var lines = bank.map(function () { return [0]; }), mx = 1;
    main.forEach(function (x) { if (bank[x.p] == null) return; bank[x.p] = x.bank; lines.forEach(function (l, i) { l.push(bank[i]); }); mx = Math.max(mx, x.bank); });
    var X = function (k) { return pl + k * (W - pl - pr) / main.length; }, Y = function (v) { return pt + (mx - v) * (H - pt - pb) / mx; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="dv-chart" role="img" aria-label="Each bank, spin by spin">';
    main.forEach(function (x, k) { if (x.code === 'w') s += '<rect x="' + (X(k + 1) - 1.5).toFixed(1) + '" y="' + pt + '" width="3" height="' + (H - pt - pb) + '" fill="rgba(255,90,74,.25)"/>'; });
    var r2 = -1; main.forEach(function (x, k) { if (r2 < 0 && x.r === '2') r2 = k; });
    if (r2 > 0) s += '<line x1="' + X(r2).toFixed(1) + '" x2="' + X(r2).toFixed(1) + '" y1="' + pt + '" y2="' + (H - pb) + '" stroke="rgba(255,255,255,.3)" stroke-dasharray="3 3"/><text x="' + (X(r2) + 4).toFixed(1) + '" y="' + (H - 5) + '" font-size="9" font-weight="800" fill="rgba(255,255,255,.55)">Round 2</text>';
    s += '<text x="' + pl + '" y="' + (H - 5) + '" font-size="9" font-weight="800" fill="rgba(255,255,255,.55)">Round 1</text>';
    lines.forEach(function (l, i) { s += '<polyline points="' + l.map(function (v, k) { return X(k).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ') + '" fill="none" stroke="' + ui.color(i) + '" stroke-width="2.5" stroke-linejoin="round"/>'; });
    return s + '</svg>';
  }
  R('pressyourluck', function (e, ui) {
    var d = e.dt; if (!d || !d.wh) return null;
    var el = ui.el, P = e.players || [], wh = arr(d.wh), kp = arr(d.kp), bk = arr(d.bk), B = d.bonus, box = el('div', { class: 'hv-pyl' });
    // every prize each contestant landed on; the ones not kept at the end went to a Whammy
    var got = P.map(function () { return []; });
    arr(d.pz).forEach(function (z) {
      var q = String(z).split(':'), pi = +q[0], v = q.length > 2 ? +q[q.length - 1] : null, nm = q.slice(1, q.length > 2 ? -1 : undefined).join(':');
      if (got[pi]) got[pi].push({ n: nm, v: v });
    });
    var order = P.map(function (p, i) { return i; }).sort(function (a, b) { return (P[b].score || 0) - (P[a].score || 0); });
    order.forEach(function (i) {
      var p = P[i], w = Number(wh[i]) || 0, kept = {}, marks = [], chips = [];
      if (kp[i] != null) String(kp[i]).split('|').filter(Boolean).forEach(function (t) { var n = t.slice(0, t.lastIndexOf(':')); kept[n] = (kept[n] || 0) + 1; });
      for (var k = 0; k < 4; k++) marks.push(el('i', { class: k < w ? 'on' : '' }));
      if (w >= 4) marks.push(el('small', { text: 'Out' }));
      got[i].forEach(function (z) {
        var lost = kp[i] != null && !(kept[z.n] > 0); if (!lost && kept[z.n]) kept[z.n]--;
        chips.push(el('span', { class: lost ? 'lost' : '', title: lost ? 'Lost to a Whammy' : '', text: z.n + (z.v ? ' · ' + fmtK(z.v) : '') }));
      });
      box.appendChild(el('div', { class: 'pr' + (e.winner && p.name === e.winner ? ' won' : '') }, [
        el('div', { class: 'nm', html: (e.winner && p.name === e.winner ? ui.icon('trophy') : '') + '<span>' + esc(p.name || 'Player') + '</span>' }),
        el('div', { class: 'mn', text: cash(p.score) }),
        el('div', { class: 'wh', title: w + (w === 1 ? ' Whammy' : ' Whammies') }, marks),
        bk[i] != null && B && B.p === i && B.r !== 'jackpot' && p.score !== bk[i] ? el('div', { class: 'wh' }, [el('small', { style: { color: 'rgba(255,255,255,.55)' }, text: cash(bk[i]) + ' + bonus' })]) : el('span'),
        chips.length ? el('div', { class: 'pz' }, chips) : null
      ]));
    });
    if (B && B.r) {
      var lv = []; for (var l = 1; l <= 5; l++) lv.push(el('i', { class: l <= (B.lv || 0) ? 'on' : '' }));
      var who = (P[B.p] && P[B.p].name) || 'The champion';
      box.appendChild(el('div', { class: 'bn' }, [
        el('small', { text: 'Bonus round · ' + who }),
        B.r === 'jackpot' ? el('b', { class: 'jp', text: 'JACKPOT · ' + cash(1000000) }) : B.r === 'keep' ? el('b', { text: 'Kept ' + cash(B.k) + ' after level ' + B.lv }) : el('b', { class: 'out', text: 'Four Whammies in level ' + B.lv }),
        el('div', { class: 'lv', title: 'Level ' + B.lv + ' of 5' }, lv),
        B.w ? el('small', { text: B.w + (B.w === 1 ? ' Whammy' : ' Whammies') + ' in the bonus' }) : null
      ]));
    }
    var tw = wh.reduce(function (a, v) { return a + (Number(v) || 0); }, 0);
    var stops = String(d.st || '').split(' ').filter(Boolean).map(pylStop).filter(Boolean), out = [];
    var cashTop = 0; stops.forEach(function (x) { if (x.code === 'c' || x.code === 'p') cashTop = Math.max(cashTop, x.v); });
    out.push(ui.stats([['Spins', stops.length || null], ['Whammies', tw], ['Prizes landed', arr(d.pz).length || null], ['Biggest square', cashTop ? cash(cashTop) : null]]));
    out.push(ui.section('The scoreboard', box, { icon: 'trophy' }));
    if (stops.length) {
      // the prize names, in the order they were landed
      var pzn = arr(d.pz).map(function (z) { var q = String(z).split(':'); return q.slice(1, q.length > 2 ? -1 : undefined).join(':'); }), pk = 0;
      stops.forEach(function (x) { if (x.code === 'p' && !x.b) x.name = pzn[pk++] || ''; });
      var card = ui.el('div', { class: 'hv' }), big = -1;
      stops.forEach(function (x, k) { if ((x.code === 'c' || x.code === 'p') && (big < 0 || x.v > stops[big].v)) big = k; });
      var items = stops.map(function (x, k) { return { c: (x.code === 'w' ? 'l' : x.code === 'd' ? 'big' : x.code === 'p' ? 'pz' : 'p') + ' pc', pc: x.b ? '#fff' : ui.color(x.p), t: x.b ? 'B' : String(k + 1), title: (x.b ? 'Bonus · ' : 'Spin ' + (k + 1) + ' · ') + ((P[x.p] || {}).name || '') }; });
      var strip = roadStrip(ui, items, big >= 0 ? big : stops.length - 1, function (k) { var x = stops[k]; card.innerHTML = ''; card.appendChild(ui.picture(pylBoard(x, (P[x.p] || {}).name || '', x.b ? '#ffd84a' : ui.color(x.p), x.name), { max: 340 })); });
      out.push(ui.section('Every spin', [strip, card, dvKey(ui, [['p', 'cash'], ['pz', 'prize'], ['big', 'double'], ['l', 'Whammy'], ['', 'the bar under each: whose spin']])], { icon: 'star' }));
      var chs = pylChart(ui, stops, P.length);
      if (chs) out.push(ui.section('The banks, spin by spin', [ui.picture(chs, { frame: 'dark', max: 420 }), legend(ui, P.map(function (p, i) { return { name: p.name, color: ui.color(i) }; })), ui.el('p', { class: 'dv-note', text: 'Red stripes: a Whammy hit.' })], { icon: 'chart' }));
    }
    var win = P.filter(function (p) { return p.name === e.winner; })[0];
    out.push(ui.el('div', { class: 'dv-foot', text: (win ? win.name + ' won with ' + cash(win.score) : 'A tie') + '. ' + (tw ? (tw === 1 ? 'One Whammy' : tw + ' Whammies') + ' in all.' : 'No Whammies all game!') + (B && B.r === 'jackpot' ? ' Then the bonus jackpot!' : '') }));
    return ui.wrap(out);
  });
})();
