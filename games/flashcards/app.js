'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Flashcards (games/flashcards.html): sets of cards you type, paste, import from a file or have AI write.
//
// Storage (follows the PIN key by key, see sync.js): flashcards_idx {v, ids: [set ids, newest first]} and one key a set,
// flashcards_set_<id>: {id, title, made, ed, src: 'mine'|'import'|'ai'|'sample', ai: {q, better, why},
//   col: {p: palette id, a: the set's color, c: the card's color},
//   cards: [{id, f, b, t: [tags], s: starred 0/1, r: times known, w: times missed, l: last result 1|0|undefined}],
//   fl: {tags: [..], star: 0/1, miss: 0/1} the filters, mode: 'swipe'|'table', side: 'f'|'b', shuf: 0/1, keep: 0/1,
//   ord: [card ids] the table's order, tsz: 'S'|'M'|'L', up: {id: 1} cards turned face up on the table,
//   need: [[title, author]] books a ready-made set has no questions for yet (Battle of the Books)}
// A deleted set leaves {id, gone: 1} so the deletion follows the PIN too.
//
// The AI maker calls functions/index.js (flashcardsAi), where the keys live. A request for pictures goes to OpenAI
// alone; anything else goes to Claude and OpenAI at once, then Claude judges the two drafts (shown to it as A and B in
// a random order) and returns the better cards with its fixes. The player sees one progress bar, not who wrote what.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  var K = window.FCKinds;
  var app = document.getElementById('app');
  var root = document.documentElement;
  var AI_URL = 'https://us-central1-familygames-da3e5.cloudfunctions.net/flashcardsAi';
  var IDX = 'flashcards_idx', SK = 'flashcards_set_';

  // ── Little helpers ─────────────────────────────────────────────────────────
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, a, kids) {
    var n = document.createElement(tag);
    if (a) for (var k in a) {
      var v = a[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v; else if (k === 'text') n.textContent = v;
      else if (k === 'style' && typeof v === 'object') { for (var s in v) n.style.setProperty(s, v[s]); }
      else if (/^on/.test(k)) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    (kids || []).forEach(function (c) { if (c != null && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function ic(n) { return Kit.icon(n); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function tap(kind) { Kit.sfx(kind || 'tap'); Kit.haptic('light'); }
  // **bold**, *italic*, `code`, and a run of underscores as a blank to fill in
  function md(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>').replace(/_{3,}/g, '<span class="blank"></span>');
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ── Colors ─────────────────────────────────────────────────────────────────
  var PALS = [
    { id: 'grape', name: 'Grape', a: '#7c4dff', c: '#fff4c2' },
    { id: 'tomato', name: 'Tomato', a: '#ff5a4e', c: '#ffffff' },
    { id: 'mint', name: 'Mint', a: '#19c39a', c: '#f1fff9' },
    { id: 'sky', name: 'Sky', a: '#2f8cff', c: '#ffffff' },
    { id: 'gum', name: 'Bubblegum', a: '#ff6fb5', c: '#fff3fa' },
    { id: 'lemon', name: 'Lemon', a: '#ffd23f', c: '#1e1b4b' },
    { id: 'tang', name: 'Tangerine', a: '#ff9a1f', c: '#fffaf0' },
    { id: 'lime', name: 'Lime', a: '#8bd225', c: '#16213a' },
    { id: 'ocean', name: 'Ocean', a: '#0e7490', c: '#e8fbff' },
    { id: 'ink', name: 'Ink', a: '#24213f', c: '#f4f4f5' },
    { id: 'cherry', name: 'Cherry', a: '#c8174b', c: '#fff6e6' },
    { id: 'arcade', name: 'Arcade', a: '#00d1ff', c: '#2a0f4f' }
  ];
  function pal(id) { for (var i = 0; i < PALS.length; i++) if (PALS[i].id === id) return PALS[i]; return null; }
  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 1;
    var n = parseInt(m[1], 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  }
  function inkOn(hex) { return lum(hex) > .36 ? '#17142e' : '#ffffff'; }
  function colOf(s) { var c = s && s.col || {}, p = pal(c.p); return { a: c.a || (p || PALS[0]).a, c: c.c || (p || PALS[0]).c }; }
  function paint(node, s) {
    var c = colOf(s);
    node.style.setProperty('--fa', c.a); node.style.setProperty('--fc', c.c);
    node.style.setProperty('--fai', inkOn(c.a)); node.style.setProperty('--fci', inkOn(c.c));
  }

  // ── Storage ────────────────────────────────────────────────────────────────
  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function put(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { Kit.toast('This device has no room left to save that set'); return false; }
  }
  function idx() { var o = readJSON(IDX); return o && Array.isArray(o.ids) ? o : { v: 1, ids: [] }; }
  function getSet(id) { var s = readJSON(SK + id); return s && !s.gone && Array.isArray(s.cards) ? s : null; }
  function allSets() {
    var o = idx(), out = [];
    o.ids.forEach(function (id) { var s = getSet(id); if (s) out.push(s); });
    return out;
  }
  function saveSet(s) {
    s.ed = Date.now();
    if (!put(SK + s.id, s)) return;
    var o = idx();
    if (o.ids.indexOf(s.id) < 0) { o.ids.unshift(s.id); put(IDX, o); }
  }
  // the newest set opened comes first, until the sets have been arranged by hand (o.man): then they stay put
  function moveToFront(id) { var o = idx(), i = o.ids.indexOf(id); if (o.man) return; if (i > 0) { o.ids.splice(i, 1); o.ids.unshift(id); put(IDX, o); } }
  function deleteSet(id) {
    var o = idx(); o.ids = o.ids.filter(function (x) { return x !== id; }); put(IDX, o);
    put(SK + id, { id: id, gone: 1 });
  }
  // a ready-made or sample set is added once: rid names the set it came from (older copies go by title)
  function readyKey(s) { return s.src === 'ready' || s.src === 'sample' ? (s.rid || s.title) : null; }
  function readyHave(it) {
    var key = it.sample != null ? (it.sample === 1 ? 'Spanish basics' : 'Spelling, 5th grade') : it.id;
    return allSets().filter(function (s) { var k = readyKey(s); return k && (k === key || k === it.title); })[0] || null;
  }
  // copies made before that rule: the copy that has been studied most stays, the others go
  function dropReadyCopies() {
    var seen = {}, gone = 0;
    allSets().forEach(function (s) {
      var k = readyKey(s); if (!k) return;
      var kk = K.PRESETS.filter(function (it) { return it.id === k || it.title === k; })[0]; kk = kk ? kk.id : k;
      var n = s.cards.reduce(function (a, c) { return a + (c.r || 0) + (c.h || 0) + (c.w || 0); }, 0);
      var o = seen[kk];
      if (!o) { seen[kk] = { s: s, n: n }; return; }
      var keep = n > o.n || (n === o.n && (s.ed || 0) > (o.s.ed || 0)) ? s : o.s;
      deleteSet(keep === s ? o.s.id : s.id); gone++;
      if (keep === s) seen[kk] = { s: s, n: n };
    });
    return gone;
  }
  function newSet(title, cards, extra) {
    var p = PALS[Math.floor(Math.random() * PALS.length)];
    var s = { id: uid(), title: title || 'New set', made: Date.now(), ed: Date.now(), src: 'mine', col: { p: p.id },
      cards: (cards || []).map(mkCard), fl: { tags: [], star: 0, miss: 0 }, mode: 'swipe', side: 'f', shuf: 1, keep: 1, ord: [], tsz: 'M', up: {} };
    if (extra) for (var k in extra) if (extra[k] !== undefined) s[k] = extra[k];
    return s;
  }
  function mkCard(c) {
    var o = { id: uid(), f: String(c.f || c.front || '').trim(), b: String(c.b || c.back || '').trim(), t: (c.t || c.tags || []).slice(0, 8) };
    ['k', 'p', 'g', 'u', 'cr', 'nx', 'n', 'bk'].forEach(function (k) { if (c[k] != null && c[k] !== '') o[k] = c[k]; });
    return o;
  }
  // pictures a set still needs: found once, saved, and put into any card on the screen
  var picBusy = {};
  function needPics(s) {
    if (!s || picBusy[s.id] || !s.cards.some(function (c) { return c.p && !c.u && !c.nx && !K.stateOf(c); })) return;
    if (!navigator.onLine) return;
    picBusy[s.id] = 1;
    K.pictures(s.cards).then(function () {
      delete picBusy[s.id]; saveSet(s);
      s.cards.forEach(function (c) {
        [].forEach.call(document.querySelectorAll('.pic[data-cid="' + c.id + '"]'), function (n) {
          if (c.u) { n.classList.remove('wait'); n.querySelector('img').src = c.u; } else n.classList.add('none');
        });
      });
    });
  }

  // ── Filters ────────────────────────────────────────────────────────────────
  function tagList(s) {
    var n = {}, order = [];
    s.cards.forEach(function (c) { (c.t || []).forEach(function (t) { if (!n[t]) { n[t] = 0; order.push(t); } n[t]++; }); });
    // tiers and levels in their own order, the rest as they first appear
    // (a bee's One, Two and Three Bee, then the grades, 5th grade and on)
    var BEES = { one: 1, two: 2, three: 3 };
    var tier = function (t) {
      var m = /^(tier|level|round|week|unit|lesson|part)\s*(\d+)/i.exec(t); if (m) return +m[2];
      if ((m = /^(one|two|three) bee$/i.exec(t))) return 1000 + BEES[m[1].toLowerCase()];
      if ((m = /^(\d+)(st|nd|rd|th) grade$/i.exec(t)) || (m = /^grade (\d+)$/i.exec(t))) return 2000 + +m[1];
      return null;
    };
    order.sort(function (a, b) { var x = tier(a), y = tier(b); if (x != null && y != null) return x - y; if (x != null) return -1; if (y != null) return 1; return 0; });
    return order.map(function (t) { return { t: t, n: n[t] }; });
  }
  function passes(s, c) {
    var f = s.fl || {};
    if (f.star && !c.s) return false;
    if (f.miss && c.l !== 0) return false;
    if (f.tags && f.tags.length && !(c.t || []).some(function (t) { return f.tags.indexOf(t) >= 0; })) return false;
    return true;
  }
  function picked(s) { return s.cards.filter(function (c) { return passes(s, c); }); }
  function anyFilter(s) { var f = s.fl || {}; return !!(f.star || f.miss || (f.tags && f.tags.length)); }

  // ── Views and the back button ──────────────────────────────────────────────
  var cur = null;          // the open set
  var view = 'lib';
  function go(v, id, replace) {
    var st = { fcv: v, id: id || null };
    try { (replace ? history.replaceState : history.pushState).call(history, st, ''); } catch (e) {}
    show(v, id);
  }
  window.addEventListener('popstate', function (e) {
    var st = e.state || {};
    closePanes();
    show(st.fcv || 'lib', st.id);
  });
  function show(v, id) {
    stopStudy();
    updateSpelling();
    view = v;
    cur = id ? getSet(id) : null;
    if (v !== 'lib' && !cur) v = view = 'lib';
    root.classList.toggle('fc-study', v === 'swipe' || v === 'table' || v === 'done');
    app.innerHTML = '';
    if (cur) paint(root, cur); else paint(root, { col: { p: 'grape' } });
    window.scrollTo(0, 0);
    if (v === 'lib') drawLib();
    else if (v === 'set') drawSet();
    else if (v === 'swipe') drawSwipe();
    else if (v === 'table') drawTable();
  }

  // ── The library ────────────────────────────────────────────────────────────
  // spelling cards made before a change to the word list take the list's filters as they are now (the grades, added
  // 2026-12-17) and the word's spelling now (sharpei became shar-pei); the set's own tags stay
  function updateSpelling() {
    if (!window.FCSpell || !FCSpell.tags) return;
    var known = {}; FCSpell.ALL.forEach(function (w) { FCSpell.tags(w).forEach(function (t) { known[t] = 1; }); });
    allSets().forEach(function (s) {
      var ch = 0;
      s.cards.forEach(function (c) {
        if (c.k !== 'sp') return;
        var w = FCSpell.of(c); if (!w) return;
        if (c.b !== w.w) { c.b = w.w; ch = 1; }
        var own = (c.t || []).filter(function (t) { return !known[t] && !/^\d+(st|nd|rd|th) grade$/.test(t); });
        var t = FCSpell.tags(w).concat(own);
        if (t.join('|') !== (c.t || []).join('|')) { c.t = t; ch = 1; }
      });
      if (ch) saveSet(s);
    });
  }
  function drawLib() {
    dropReadyCopies();
    var sets = allSets();
    var wrap = el('div', { class: 'fc-app' });
    wrap.appendChild(el('div', { class: 'lib-head' }, [el('h1', { class: 'lib-title', html: 'Flash<span>cards</span>' })]));
    wrap.appendChild(el('div', { class: 'lib-acts' }, [
      el('button', { class: 'bb y', type: 'button', onclick: function () { tap(); openImport(null); } }, [el('span', { class: 'row', html: ic('plus') + 'New set' }), el('small', { text: 'Type, paste or open a file' })]),
      el('button', { class: 'bb ai', type: 'button', onclick: function () { tap('sparkle'); openAI(); } }, [el('span', { class: 'row', html: ic('sparkle') + 'Make with AI' }), el('small', { text: 'Say what to study' })]),
      el('button', { class: 'bb rm', type: 'button', onclick: function () { tap(); openReady(); } }, [el('span', { class: 'row', html: ic('cards') + 'Ready-made' }), el('small', { text: 'Spelling bee words, Battle of the Books, state maps, elements, marsupials' })])
    ]));
    if (!sets.length) {
      wrap.appendChild(el('div', { class: 'empty blk', style: { background: 'rgba(255,255,255,.05)' } }, [
        el('b', { text: 'No sets yet' }),
        el('div', { text: 'Make your own, paste a list you already have, or ask AI for one. The ready-made sets are the quickest way to try it.' }),
        el('div', { class: 'row', style: { 'justify-content': 'center', 'margin-top': '14px' } }, [
          el('button', { class: 'bb sm', type: 'button', html: ic('cards') + 'See the ready-made sets', onclick: function () { tap(); openReady(); } })])
      ]));
    } else {
      var done = el('button', { class: 'bb sm y wig-done', type: 'button', html: ic('check') + 'Done' });
      wrap.appendChild(el('div', { class: 'lib-sh' }, [el('h2', { class: 'fc-h', text: sets.length === 1 ? 'Your set' : 'Your ' + sets.length + ' sets' }), done]));
      var g = el('div', { class: 'sets' });
      sets.forEach(function (s) {
        var t = el('div', { class: 'st', role: 'button', tabindex: '0', 'data-id': s.id, onclick: function () { if (g.classList.contains('wig') || g._held) return; tap('deal'); moveToFront(s.id); go('set', s.id); } }, [
          el('div', { class: 'pile', html: '<i></i><i></i>' }),
          el('div', { class: 'face' }, [
            el('div', { class: 'band' }, [s.src === 'ai' ? el('span', { class: 'badge', html: ic('sparkle') + 'AI' }) : null]),
            el('div', { class: 'nm', text: s.title }),
            el('div', { class: 'ct', text: plural(s.cards.length, 'card') })
          ])
        ]);
        t.addEventListener('keydown', function (e) { if (e.key === 'Enter') t.click(); });
        paint(t, s);
        var x = el('button', { class: 'st-x', type: 'button', 'aria-label': 'Remove ' + s.title, html: ic('close') });
        x.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        x.addEventListener('click', function (e) { e.stopPropagation(); removeTile(g, t, s); });
        t.appendChild(x);
        g.appendChild(t);
      });
      wrap.appendChild(g);
      arrange(g, done);
    }
    app.appendChild(wrap);
  }

  // ── Arranging the sets: hold a set and the sets wiggle; drag one to move it, its X removes it (with Undo) ──
  function arrange(g, done) {
    var hold = null, sx = 0, sy = 0, dr = null;
    function on() { return g.classList.contains('wig'); }
    function start() {
      if (on()) return;
      g.classList.add('wig'); document.querySelector('.lib-sh').classList.add('wig');
      Kit.haptic('medium');
      setTimeout(function () { document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', esc1); }, 0);
    }
    function stop() {
      if (!on()) return;
      g.classList.remove('wig'); var h = document.querySelector('.lib-sh'); if (h) h.classList.remove('wig');
      document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', esc1);
      tap();
    }
    function outside(e) { if (!g.isConnected) return stop(); if (!e.target.closest('.st, .wig-done, .fc-undo')) stop(); }
    function esc1(e) { if (e.key === 'Escape') stop(); }
    done.addEventListener('click', function () { stop(); });
    g.addEventListener('contextmenu', function (e) { if (e.target.closest('.st')) e.preventDefault(); });
    g.addEventListener('pointerdown', function (e) {
      var t = e.target.closest('.st'); if (!t || e.button > 0) return;
      sx = e.clientX; sy = e.clientY; g._held = false;
      if (on()) { grab(t, e); return; }
      clearTimeout(hold);
      hold = setTimeout(function () { hold = null; g._held = true; start(); grab(t, e); }, 450);
    });
    g.addEventListener('pointermove', function (e) {
      if (hold && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { clearTimeout(hold); hold = null; }
      if (dr) move(e);
    });
    function up(e) {
      clearTimeout(hold); hold = null;
      if (dr) drop();
      // the click that ends a hold doesn't open the set
      setTimeout(function () { g._held = false; }, 0);
    }
    g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    document.addEventListener('pointerup', function (e) { if (dr && g.isConnected) up(e); });
    // a finger that is dragging a set never scrolls the page
    g.addEventListener('touchmove', function (e) { if (dr || on()) e.preventDefault(); }, { passive: false });
    function grab(t, e) {
      var r = t.getBoundingClientRect();
      dr = { t: t, gx: e.clientX - r.left, gy: e.clientY - r.top, tx: 0, ty: 0, moved: false, px: e.clientX, py: e.clientY };
      t.classList.add('lift');
    }
    function natural(t, tx, ty) { var r = t.getBoundingClientRect(); return { l: r.left - tx, t: r.top - ty, w: r.width, h: r.height }; }
    function place() { dr.t.style.transform = 'translate(' + dr.tx + 'px,' + dr.ty + 'px)'; }
    function move(e) {
      dr.px = e.clientX; dr.py = e.clientY;
      if (!dr.moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 5) return;
      dr.moved = true;
      var n = natural(dr.t, dr.tx, dr.ty);
      dr.tx = e.clientX - dr.gx - n.l; dr.ty = e.clientY - dr.gy - n.t; place();
      // the set under the finger gives up its place
      var tiles = [].slice.call(g.children), at = null;
      tiles.forEach(function (o) {
        if (o === dr.t) return;
        var r = o.getBoundingClientRect();
        if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) at = o;
      });
      if (!at) return;
      var before = {}; tiles.forEach(function (o) { if (o !== dr.t) before[o.dataset.id] = o.getBoundingClientRect(); });
      var i = tiles.indexOf(dr.t), j = tiles.indexOf(at);
      g.insertBefore(dr.t, i < j ? at.nextSibling : at);
      Kit.sfx('tick'); Kit.haptic('light');
      // the others glide to their new places
      [].forEach.call(g.children, function (o) {
        if (o === dr.t) return;
        var a = before[o.dataset.id], b = o.getBoundingClientRect(); if (!a) return;
        var dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) return;
        o.style.transition = 'none'; o.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        o.offsetWidth;
        o.style.transition = 'transform .22s cubic-bezier(.3,1.3,.5,1)'; o.style.transform = '';
      });
      n = natural(dr.t, dr.tx, dr.ty);
      dr.tx = e.clientX - dr.gx - n.l; dr.ty = e.clientY - dr.gy - n.t; place();
    }
    function drop() {
      var t = dr.t, moved = dr.moved; dr = null;
      t.style.transition = 'transform .22s cubic-bezier(.3,1.3,.5,1)'; t.style.transform = '';
      setTimeout(function () { t.classList.remove('lift'); t.style.transition = ''; }, 230);
      if (!moved) return;
      var o = idx(), ids = [].map.call(g.children, function (x) { return x.dataset.id; });
      o.ids = ids.concat(o.ids.filter(function (id) { return ids.indexOf(id) < 0; })); o.man = 1;
      put(IDX, o);
    }
  }
  function removeTile(g, t, s) {
    var o = idx(), at = o.ids.indexOf(s.id), keep = readJSON(SK + s.id);
    Kit.sfx('whoosh'); Kit.haptic('medium');
    t.classList.add('gone');
    setTimeout(function () {
      var before = {}; [].forEach.call(g.children, function (x) { if (x !== t) before[x.dataset.id] = x.getBoundingClientRect(); });
      t.remove(); deleteSet(s.id);
      [].forEach.call(g.children, function (x) {
        var a = before[x.dataset.id], b = x.getBoundingClientRect(); if (!a) return;
        x.style.transition = 'none'; x.style.transform = 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)';
        x.offsetWidth; x.style.transition = 'transform .25s ease'; x.style.transform = '';
      });
      var h = document.querySelector('.lib-sh .fc-h'), left = g.children.length;
      if (h) h.textContent = left === 1 ? 'Your set' : 'Your ' + left + ' sets';
      undoPill(s.title, function () {
        if (!keep) return;
        put(SK + s.id, keep);
        var o2 = idx(); if (o2.ids.indexOf(s.id) < 0) { o2.ids.splice(Math.min(Math.max(at, 0), o2.ids.length), 0, s.id); put(IDX, o2); }
        Kit.sfx('pop'); show('lib');
      });
      if (!left) show('lib');
    }, 200);
  }
  var undoT = null;
  function undoPill(title, fn) {
    var old = document.querySelector('.fc-undo'); if (old) old.remove();
    clearTimeout(undoT);
    var b = el('button', { class: 'bb sm y', type: 'button', html: ic('undo') + 'Undo' });
    var pill = el('div', { class: 'fc-undo blk' }, [el('span', { class: 'ut', text: title + ' was removed' }), b]);
    b.addEventListener('click', function () { pill.remove(); clearTimeout(undoT); fn(); });
    document.body.appendChild(pill);
    undoT = setTimeout(function () { pill.classList.add('out'); setTimeout(function () { pill.remove(); }, 300); }, 7000);
  }

  // ── A set ──────────────────────────────────────────────────────────────────
  function drawSet() {
    var s = cur; s.fl = s.fl || { tags: [], star: 0, miss: 0 }; s.fl.tags = s.fl.tags || [];
    var wrap = el('div', { class: 'fc-app' });
    wrap.appendChild(el('div', { class: 'row' }, [
      el('button', { class: 'bb sm', type: 'button', html: '<span style="display:inline-flex;transform:rotate(180deg)">' + ic('right') + '</span>All sets', onclick: function () { tap(); history.length > 1 ? history.back() : go('lib', null, true); } })
    ]));
    var title = el('div', { class: 'set-t', text: s.title, role: 'button', title: 'Rename the set', onclick: function () { rename(); } });
    var sub = el('div', { class: 'set-sub' });
    wrap.appendChild(el('div', { class: 'set-head' }, [
      el('button', { class: 'set-sw', type: 'button', 'aria-label': 'Colors', html: ic('palette'), onclick: function () { tap(); openColors(); } }),
      el('div', { class: 'grow' }, [title, sub])
    ]));
    if (s.src === 'ai' && s.ai && s.ai.q) wrap.appendChild(el('div', { class: 'hint', html: 'AI made this set from <b>' + esc(s.ai.q.length > 160 ? s.ai.q.slice(0, 150).replace(/\s+\S*$/, '') + '…' : s.ai.q) + '</b>' }));

    // filters
    var chips = el('div', { class: 'chips' });
    var peek = el('div', { class: 'peek' });
    var goBtn = el('button', { class: 'bb a go', type: 'button', onclick: function () { start(); } });
    function chip(label, n, on, fn, icon) {
      return el('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', onclick: function () { tap('tick'); fn(); saveSet(s); refresh(); } },
        [icon ? el('span', { html: ic(icon), style: { display: 'inline-flex' } }) : null, el('span', { text: label }), el('span', { class: 'n', text: String(n) })]);
    }
    function refresh() {
      var list = picked(s), tags = tagList(s);
      sub.textContent = plural(s.cards.length, 'card') + (tags.length ? ' in ' + plural(tags.length, 'group') : '');
      chips.innerHTML = '';
      chips.appendChild(chip('All', s.cards.length, !anyFilter(s), function () { s.fl = { tags: [], star: 0, miss: 0 }; }));
      var st = s.cards.filter(function (c) { return c.s; }).length, ms = s.cards.filter(function (c) { return c.l === 0; }).length;
      if (st || s.fl.star) chips.appendChild(chip('Starred', st, s.fl.star, function () { s.fl.star = s.fl.star ? 0 : 1; }, 'star'));
      if (ms || s.fl.miss) chips.appendChild(chip('Missed last time', ms, s.fl.miss, function () { s.fl.miss = s.fl.miss ? 0 : 1; }, 'undo'));
      tags.forEach(function (t) {
        var on = s.fl.tags.indexOf(t.t) >= 0;
        chips.appendChild(chip(t.t, t.n, on, function () { if (on) s.fl.tags = s.fl.tags.filter(function (x) { return x !== t.t; }); else s.fl.tags.push(t.t); }));
      });
      peek.innerHTML = '';
      s.cards.forEach(function (c) {
        var p = el('div', { class: 'pk' + (passes(s, c) ? '' : ' out') }, [el('b', { html: md(c.f) }), el('span', { html: md(c.b) })]);
        peek.appendChild(p);
      });
      goBtn.innerHTML = ic(s.mode === 'table' ? 'board' : 'cards') + (list.length ? 'Study ' + plural(list.length, 'card') : 'No cards match those filters');
      goBtn.disabled = !list.length;
    }
    if (s.cards.length) {
      wrap.appendChild(el('h2', { class: 'fc-h', text: 'Which cards' }));
      wrap.appendChild(chips);
      var seg = el('div', { class: 'seg' }, [
        el('button', { type: 'button', class: s.mode !== 'table' ? 'on' : '', html: ic('swap') + 'Swipe', onclick: function () { tap('tick'); s.mode = 'swipe'; saveSet(s); show('set', s.id); } }),
        el('button', { type: 'button', class: s.mode === 'table' ? 'on' : '', html: ic('board') + 'Table', onclick: function () { tap('tick'); s.mode = 'table'; saveSet(s); show('set', s.id); } })
      ]);
      wrap.appendChild(el('h2', { class: 'fc-h', text: 'How to study' }));
      wrap.appendChild(el('div', { class: 'row' }, [seg, el('div', { class: 'hint grow', text: s.mode === 'table' ? 'Every card is laid out on a table. Tap one to turn it over, and hold one to move it.' : (Array.isArray(s.gr) && s.gr.length === 3 ? 'One card at a time. Turn it over, then choose ' + s.gr[0] + ', ' + s.gr[1] + ' or ' + s.gr[2] + '.' : 'One card at a time. Tap to turn it over, swipe right if you knew it and left if you didn’t.') })]));
      function sw(label, key, on) {
        var i = el('input', { type: 'checkbox' }); i.checked = !!on;
        i.addEventListener('change', function () { s[key] = i.checked ? (key === 'side' ? 'b' : 1) : (key === 'side' ? 'f' : 0); tap('tick'); saveSet(s); });
        return el('label', { class: 'sw' }, [i, el('span', { text: label })]);
      }
      wrap.appendChild(el('div', { class: 'opts' }, [
        sw('Shuffle', 'shuf', s.shuf), sw('Show the back first', 'side', s.side === 'b'), s.mode !== 'table' ? sw('Missed cards come back', 'keep', s.keep) : null,
        s.cards.some(function (c) { return c.k === 'sp'; }) ? sw('Show how to say the word', 'say', s.say !== 0) : null
      ]));
      wrap.appendChild(goBtn);
      var bs = statsEl(s, 'How each book is going');
      if (bs) { wrap.appendChild(el('h2', { class: 'fc-h', text: 'By book' })); wrap.appendChild(bs); bs.firstChild.remove(); }
      // books a ready-made set has no questions for yet, because their text couldn't be read to check them
      var have = {}; s.cards.forEach(function (c) { have[String(c.b).trim()] = 1; });
      var need = (s.need || []).filter(function (n) { return !have[n[0]]; });
      if (need.length) {
        wrap.appendChild(el('h2', { class: 'fc-h', text: 'Books still to come' }));
        wrap.appendChild(el('div', { class: 'bkst' }, [
          el('div', { style: { 'margin-bottom': '8px', 'font-weight': '700' }, text: 'These books have no questions yet. Every question is checked against the book’s own words, and their text couldn’t be read yet.' }),
          el('table', { html: '<tbody>' + need.map(function (n) { return '<tr><th>' + esc(n[0]) + '</th><td>' + esc(n[1]) + '</td></tr>'; }).join('') + '</tbody>' })
        ]));
      }
    } else {
      wrap.appendChild(el('div', { class: 'empty blk', style: { background: 'rgba(255,255,255,.05)' } }, [el('b', { text: 'This set has no cards yet' }), el('div', { text: 'Add cards one by one, or paste a list.' })]));
    }
    wrap.appendChild(el('div', { class: 'row' }, [
      el('button', { class: 'bb sm', type: 'button', html: ic('pencil') + 'Edit cards', onclick: function () { tap(); openEditor(); } }),
      el('button', { class: 'bb sm', type: 'button', html: ic('sparkle') + 'Add cards with AI', onclick: function () { tap('sparkle'); openAI(s); } }),
      el('button', { class: 'bb sm', type: 'button', html: ic('download') + 'Add from a list', onclick: function () { tap(); openImport(s); } }),
      el('button', { class: 'bb sm', type: 'button', html: ic('share') + 'Copy as text', onclick: function () { copyOut(); } }),
      el('button', { class: 'bb sm r', type: 'button', html: ic('trash') + 'Delete', onclick: function () {
        Kit.confirm('Delete ' + s.title + '? Its ' + plural(s.cards.length, 'card') + ' go with it.', { ok: 'Delete', danger: true }).then(function (y) {
          if (!y) return; deleteSet(s.id); Kit.sfx('whoosh'); go('lib', null, true);
        });
      } })
    ]));
    if (s.cards.length) { wrap.appendChild(el('h2', { class: 'fc-h', text: 'The cards' })); wrap.appendChild(peek); }
    app.appendChild(wrap);
    refresh();
    function start() { tap('deal'); go(s.mode === 'table' ? 'table' : 'swipe', s.id); }
    function rename() {
      var inp = el('input', { class: 'inp title', value: s.title, maxlength: '80', enterkeyhint: 'done' });
      var sh = Kit.sheet({ title: 'Rename the set', node: el('div', { class: 'fld' }, [inp]), actions: [
        { label: 'Save', primary: true, onClick: function () { var v = inp.value.trim(); if (v) { s.title = v; saveSet(s); title.textContent = v; } } }
      ] });
      setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 250);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var v = inp.value.trim(); if (v) { s.title = v; saveSet(s); title.textContent = v; } sh && sh.close && sh.close(); } });
    }
    function copyOut() {
      var groups = {}, order = [], loose = [];
      s.cards.forEach(function (c) { var g = (c.t || [])[0]; if (!g) return loose.push(c); if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(c); });
      var line = function (c) { return c.f.replace(/\n/g, ' ') + ' :: ' + c.b.replace(/\n/g, ' ') + ((c.t || []).slice(1).map(function (t) { return ' #' + t.replace(/\s+/g, '_'); }).join('')); };
      var txt = '# ' + s.title + '\n' + loose.map(line).join('\n');
      order.forEach(function (g) { txt += '\n\n## ' + g + '\n' + groups[g].map(line).join('\n'); });
      var done = function () { Kit.toast('Copied. Paste it anywhere, or into a new set.'); };
      if (navigator.share && /iPhone|iPad|Android/.test(navigator.userAgent)) navigator.share({ title: s.title, text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { Kit.toast('This browser would not copy it'); });
    }
  }

  // ── Panes (full screen): import, edit, colors, AI ─────────────────────────
  var panes = [];
  function pane(title, onClose) {
    var close = el('button', { class: 'bb sm ic', type: 'button', 'aria-label': 'Close', html: ic('close') });
    var body = el('div', { class: 'wrap' }, [el('div', { class: 'ph' }, [el('h3', { text: title }), close])]);
    var dock = el('div', { class: 'dock' });
    var p = el('div', { class: 'pane' }, [body, dock]);
    paint(p, cur || { col: { p: 'grape' } });
    document.body.appendChild(p);
    root.classList.add('fc-pane');
    var o = { el: p, body: body, dock: dock, close: function () { if (!p.parentNode) return; p.remove(); panes = panes.filter(function (x) { return x !== o; }); if (!panes.length) root.classList.remove('fc-pane'); if (onClose) onClose(); } };
    close.addEventListener('click', function () { tap(); o.close(); });
    panes.push(o);
    return o;
  }
  function closePanes() { panes.slice().forEach(function (p) { p.close(); }); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panes.length) panes[panes.length - 1].close(); });

  // Import: a new set (target null) or more cards for a set
  function openImport(target) {
    var p = pane(target ? 'Add cards to ' + target.title : 'New set');
    var title = el('input', { class: 'inp title', placeholder: 'Name the set', maxlength: '80', enterkeyhint: 'next' });
    var ta = el('textarea', { class: 'inp', spellcheck: 'false', placeholder: 'cat :: gato\ndog :: perro\n\nor a heading for each group:\n## Tier 1\nrun :: to move fast on foot' });
    var tags = el('input', { class: 'inp', placeholder: 'Tags for every card (optional), like Week 3', maxlength: '60' });
    var found = el('div', { class: 'found' }), prev = el('div', { class: 'peek' });
    var file = el('input', { type: 'file', accept: '.txt,.md,.markdown,.csv,.tsv,text/*', style: { display: 'none' } });
    var goB = el('button', { class: 'bb a', type: 'button' });
    var res = null;
    if (!target) p.body.appendChild(el('div', { class: 'fld' }, [el('label', { text: 'Title' }), title]));
    p.body.appendChild(el('div', { class: 'fld' }, [el('label', { text: 'Paste or type the cards' }), ta,
      el('div', { class: 'row' }, [el('button', { class: 'bb sm', type: 'button', html: ic('download') + 'Open a file', onclick: function () { file.click(); } }), file,
        el('span', { class: 'hint', text: 'A .txt, .md or .csv file' })])]));
    p.body.appendChild(el('div', { class: 'fld' }, [el('label', { text: 'Tags' }), tags]));
    p.body.appendChild(found);
    p.body.appendChild(prev);
    p.body.appendChild(el('h2', { class: 'fc-h', text: 'What it can read' }));
    p.body.appendChild(el('div', { class: 'fmt', html: [
      ['A front and back on a line', 'cat :: gato\ndog - perro\nred = rojo\nblue: azul'],
      ['A heading for each group', '# Spanish\n## Animals\ncat :: gato\n## Colors\nred :: rojo'],
      ['Questions and answers', 'Q: Capital of Peru?\nA: Lima'],
      ['Two lines, then a blank line', 'Photosynthesis\nHow plants turn light into food'],
      ['A table or a spreadsheet', '| Word | Meaning |\n|---|---|\n| vast | very large |\n\n"vast","very large","Tier 2"'],
      ['Tags on a line', 'necessary :: one c, two s #Tier_3']
    ].map(function (f) { return '<div><b>' + esc(f[0]) + '</b><pre>' + esc(f[1]) + '</pre></div>'; }).join('') }));
    p.body.appendChild(el('div', { class: 'hint', html: 'Cards can use <code>**bold**</code>, <code>*italic*</code> and <code>___</code> for a blank to fill in.' }));
    p.dock.appendChild(goB);
    function update() {
      res = FlashParse.parse(ta.value);
      var extra = tags.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      res.cards.forEach(function (c) { extra.forEach(function (t) { if (c.t.indexOf(t) < 0) c.t.push(t); }); });
      if (!target && res.title && !title.value.trim()) title.placeholder = res.title;
      var g = res.groups.length;
      found.textContent = !ta.value.trim() ? '' : res.cards.length ? 'Found ' + plural(res.cards.length, 'card') + (g ? ' in ' + plural(g, 'group') : '') +
        (res.skipped.length ? ', and ' + plural(res.skipped.length, 'line') + ' it could not read' : '') : 'No cards found yet. Put a front and back on each line, like cat :: gato.';
      prev.innerHTML = '';
      res.cards.slice(0, 8).forEach(function (c) { prev.appendChild(el('div', { class: 'pk' }, [el('b', { html: md(c.f) }), el('span', { html: md(c.b) })])); });
      if (res.cards.length > 8) prev.appendChild(el('div', { class: 'pk', style: { 'justify-content': 'center' } }, [el('b', { text: 'and ' + (res.cards.length - 8) + ' more' })]));
      goB.innerHTML = ic(target ? 'plus' : 'check') + (target ? (res.cards.length ? 'Add ' + plural(res.cards.length, 'card') : 'Nothing to add yet') : res.cards.length ? 'Make the set of ' + res.cards.length : 'Start an empty set');
      goB.disabled = !!target && !res.cards.length;
    }
    ta.addEventListener('input', update); tags.addEventListener('input', update); title.addEventListener('input', update);
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      if (f.size > 2e6) { Kit.toast('That file is too big for a set of cards'); return; }
      var r = new FileReader();
      r.onload = function () {
        var txt = String(r.result || '');
        if (/\.tsv$/i.test(f.name)) txt = txt.split('\n').map(function (l) { return l.replace(/\t/, ' :: '); }).join('\n');
        ta.value = (ta.value ? ta.value + '\n\n' : '') + txt;
        if (!target && !title.value.trim()) title.value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        update(); Kit.sfx('pop');
      };
      r.readAsText(f);
      file.value = '';
    });
    goB.addEventListener('click', function () {
      if (!res) update();
      if (target) {
        res.cards.forEach(function (c) { target.cards.push(mkCard(c)); });
        saveSet(target); Kit.sfx('deal'); p.close(); show('set', target.id);
        Kit.toast('Added ' + plural(res.cards.length, 'card'));
        return;
      }
      var s = newSet(title.value.trim() || res.title || 'New set', res.cards, { src: res.cards.length ? 'import' : 'mine' });
      if (!s.cards.length) s.cards.push(mkCard({ f: '', b: '' }));
      saveSet(s); Kit.sfx('deal'); Kit.haptic('medium'); p.close();
      go('set', s.id, view === 'set');
      if (!res.cards.length) openEditor();
    });
    update();
    setTimeout(function () { try { (target ? ta : title).focus(); } catch (e) {} }, 60);
  }

  function openEditor() {
    var s = cur; if (!s) return;
    var p = pane('Edit cards', function () { s.cards = s.cards.filter(function (c) { return c.f || c.b; }); saveSet(s); show('set', s.id); });
    var list = el('div', { style: { display: 'flex', 'flex-direction': 'column', gap: '22px', 'padding-left': '6px' } });
    var t; function save() { clearTimeout(t); t = setTimeout(function () { saveSet(s); }, 300); }
    function row(c, i) {
      var f = el('textarea', { class: 'inp', rows: '2', placeholder: 'Front' }), b = el('textarea', { class: 'inp', rows: '2', placeholder: 'Back' });
      var tg = el('input', { class: 'inp', placeholder: 'Tags, with commas', value: (c.t || []).join(', ') });
      f.value = c.f; b.value = c.b;
      f.addEventListener('input', function () { c.f = f.value; save(); });
      b.addEventListener('input', function () { c.b = b.value; save(); });
      tg.addEventListener('input', function () { c.t = tg.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean); save(); });
      function line(label, val, ph, fn) {
        var x = el('input', { class: 'inp', placeholder: ph, value: val || '' });
        x.addEventListener('input', function () { fn(x.value.trim()); save(); });
        return el('div', { class: 'fld' }, [el('div', { class: 's', text: label }), x]);
      }
      var extra = [
        line('Note under the answer', c.n, 'A worked step, a fact, a hint', function (v) { if (v) c.n = v; else delete c.n; }),
        c.k === 'el' ? null : line('Picture', c.p, 'A Wikipedia page, like Koala', function (v) { delete c.u; delete c.cr; delete c.nx; if (v) c.p = v; else delete c.p; })
      ];
      if (c.k === 'book') {
        c.bk = c.bk || {};
        var bf = function (k) { return function (v) { if (v) c.bk[k] = v; else delete c.bk[k]; if (/^(q|pg|ch|src)$/.test(k)) delete c.bk.vf; }; };
        extra.push(line('Author', c.bk.a, 'Kate DiCamillo', bf('a')),
          line('How the author\'s name is said', c.bk.say, 'Kate dih-KAM-ih-loh', bf('say')),
          line('Quote', c.bk.q, 'The words on that page', bf('q')),
          line('What is happening there', c.bk.cx, 'The scene around the quote', bf('cx')),
          line('Page', c.bk.pg, '6', bf('pg')),
          line('Chapter', c.bk.ch, '3, or the chapter\'s name', bf('ch')),
          line('Edition', c.bk.ed, 'The paperback from 2016', bf('ed')),
          line('Source', c.bk.src, 'https://', bf('src')));
      }
      var r = el('div', { class: 'ed blk' }, [el('span', { class: 'n', text: String(i + 1) }),
        el('div', { class: 'fld' }, [el('div', { class: 's', text: c.k === 'el' ? 'Symbol' : 'Front' }), f]),
        el('div', { class: 'fld' }, [el('div', { class: 's', text: 'Back' }), b]),
        el('div', { class: 'more' }, extra),
        el('div', { class: 'tags' }, [tg,
          el('button', { class: 'bb sm ic r', type: 'button', 'aria-label': 'Delete this card', html: ic('trash'), onclick: function () {
            var k = s.cards.indexOf(c); if (k < 0) return; s.cards.splice(k, 1); save(); Kit.sfx('whoosh'); draw();
          } })])
      ]);
      return r;
    }
    function draw() { list.innerHTML = ''; s.cards.forEach(function (c, i) { list.appendChild(row(c, i)); }); }
    p.body.appendChild(list);
    p.dock.appendChild(el('button', { class: 'bb', type: 'button', html: ic('plus') + 'Add a card', onclick: function () {
      var c = mkCard({ f: '', b: '' }); s.cards.push(c); draw(); tap('pop');
      var last = list.lastChild; if (last) { last.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { var x = last.querySelector('textarea'); if (x) x.focus(); }, 300); }
    } }));
    p.dock.appendChild(el('button', { class: 'bb a', type: 'button', html: ic('check') + 'Done', onclick: function () { tap(); p.close(); } }));
    draw();
  }

  function openColors() {
    var s = cur; if (!s) return;
    var p = pane('Colors', function () { show('set', s.id); });
    var grid = el('div', { class: 'pals' });
    var front = el('div', { class: 'side f' }, [el('div', { class: 'top' }, [el('span', { class: 'lbl', text: 'Front' })]), el('div', { class: 'txt', style: { 'font-size': '1.6rem' }, html: md((s.cards[0] && s.cards[0].f) || 'Front') })]);
    var back = el('div', { class: 'side b' }, [el('div', { class: 'top' }, [el('span', { class: 'lbl', text: 'Back' })]), el('div', { class: 'txt', style: { 'font-size': '1.6rem' }, html: md((s.cards[0] && s.cards[0].b) || 'Back') })]);
    var mini = el('div', { class: 'mini' }, [back, front]);
    var ca = el('input', { type: 'color' }), cc = el('input', { type: 'color' });
    function sync() {
      var c = colOf(s); ca.value = c.a; cc.value = c.c;
      paint(p.el, s); paint(root, s);
      [].forEach.call(grid.children, function (b) { b.classList.toggle('on', b.dataset.p === (s.col && s.col.p) && !s.col.a); });
      saveSet(s);
    }
    PALS.forEach(function (q) {
      var b = el('button', { class: 'pal', type: 'button', 'data-p': q.id, style: { '--a': q.a, '--c': q.c } }, [el('span', { class: 'sq' }), el('span', { text: q.name })]);
      b.addEventListener('click', function () { tap('pop'); s.col = { p: q.id }; sync(); });
      grid.appendChild(b);
    });
    ca.addEventListener('input', function () { var c = colOf(s); s.col = { p: 'custom', a: ca.value, c: c.c }; sync(); });
    cc.addEventListener('input', function () { var c = colOf(s); s.col = { p: 'custom', a: c.a, c: cc.value }; sync(); });
    p.body.appendChild(el('div', { class: 'prev' }, [mini]));
    p.body.appendChild(grid);
    p.body.appendChild(el('h2', { class: 'fc-h', text: 'Or mix your own' }));
    p.body.appendChild(el('div', { class: 'custom' }, [el('label', null, [ca, el('span', { text: 'The set and the backs' })]), el('label', null, [cc, el('span', { text: 'The fronts' })])]));
    p.dock.appendChild(el('button', { class: 'bb a', type: 'button', html: ic('check') + 'Done', onclick: function () { tap(); p.close(); } }));
    sync();
  }

  // say a spelling card's word, the button lit while it plays
  function sayWord(w, btn) {
    if (btn) btn.classList.add('on');
    FCSpell.say(w, function () { if (btn) setTimeout(function () { btn.classList.remove('on'); }, 900); });
  }

  // ── A card's two sides ─────────────────────────────────────────────────────
  function sides(s, c, small) {
    var backFirst = s.side === 'b';
    var star = el('button', { class: 'star' + (c.s ? ' on' : ''), type: 'button', 'aria-label': 'Star this card', html: ic('star') });
    star.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    star.addEventListener('click', function (e) {
      e.stopPropagation(); c.s = c.s ? 0 : 1; saveSet(s); Kit.sfx(c.s ? 'sparkle' : 'tick'); Kit.haptic('light');
      [].forEach.call(star.closest('.fcard,.tc').querySelectorAll('.star'), function (x) { x.classList.toggle('on', !!c.s); });
    });
    var star2 = star.cloneNode(true); star2.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    star2.addEventListener('click', function (e) { star.click(); e.stopPropagation(); });
    // a card's tags are only for choosing which cards to study (Tim, 2026-12-11): none on the card itself
    // a spelling card has a button on each side that says the word aloud
    var sw = c.k === 'sp' && window.FCSpell ? FCSpell.of(c) : null;
    function hear() {
      if (!sw) return null;
      var b = el('button', { class: 'star hear', type: 'button', 'aria-label': 'Hear the word', title: 'Hear the word', html: ic('sound') });
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      b.addEventListener('click', function (e) { e.stopPropagation(); Kit.haptic('light'); sayWord(sw, b); });
      return b;
    }
    // which: 'f' is the side that shows c.f (it carries the picture), 'b' the side that shows c.b (its credit)
    function side(cls, label, which, st) {
      var stn = which === 'f' && K.stateOf(c), pic = null, fig = which === 'f' && (stn ? K.stateMap(stn) : c.g && K.figure(c.g)), hasPic = which === 'f' && (fig || c.p && !c.nx);
      if (fig) pic = el('div', { class: 'pic fig' + (stn ? ' map' : ''), html: fig });
      else if (hasPic) {
        pic = el('div', { class: 'pic' + (c.u ? '' : ' wait'), 'data-cid': c.id }, [el('img', { alt: '', draggable: 'false', decoding: 'async', referrerpolicy: 'no-referrer' })]);
        if (c.u) pic.firstChild.src = c.u;
        pic.firstChild.addEventListener('error', function () { pic.classList.add('none'); });
      }
      var words = which === 'f' ? K.frontHTML(c, md) : K.backHTML(c, md);
      var only = hasPic && !String(c.f).trim();
      var cr = which === 'b' && c.u && c.cr ? el('a', { class: 'cred', href: c.cr.h, target: '_blank', rel: 'noopener', text: 'Picture: ' + (c.cr.l || 'Wikimedia Commons') }) : null;
      if (cr) cr.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      if (cr) cr.addEventListener('click', function (e) { e.stopPropagation(); });
      return el('div', { class: 'side ' + cls + (hasPic ? ' hp' : '') + (c.k === 'el' && which === 'f' ? ' elf' : '') + (c.k === 'book' && which === 'b' ? ' bkb' : '') + (sw ? (which === 'f' ? ' spf' : ' spb') : '') }, [
        el('div', { class: 'top' }, [el('span', { class: 'lbl', text: label }), el('div', { class: 'tg' }), sw ? el('div', { class: 'tb' }, [hear(), st]) : st]),
        pic, only ? null : txtBox(words), cr
      ]);
    }
    if (c.p && !c.u && !c.nx && !K.stateOf(c)) needPics(s);
    return el('div', { class: 'in' }, [side('f', backFirst ? 'Back' : 'Front', backFirst ? 'b' : 'f', star), side('b', backFirst ? 'Front' : 'Back', backFirst ? 'f' : 'b', star2)]);
  }
  // the words of a side; a link in them (a book card's source) opens without turning or swiping the card
  function txtBox(words) {
    var t = el('div', { class: 'txt' }, [el('span', { class: 'tx', html: words })]);
    ['pointerdown', 'click'].forEach(function (k) { t.addEventListener(k, function (e) { if (e.target.closest && e.target.closest('a')) e.stopPropagation(); }); });
    return t;
  }
  // the largest type at which the words fit inside the side (never cut off)
  function fit(box, max) {
    var tx = box.querySelector('.tx'); if (!tx) return;
    var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    var len = tx.textContent.length, fs = Math.min(max, Math.max(14, h * (len < 14 ? .5 : len < 40 ? .3 : .2)));
    box.style.fontSize = fs + 'px';
    box.classList.remove('brk');
    // words are never split: the type steps down until the longest word fits the width and the lines fit the height
    var cs = getComputedStyle(box), aw = w - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var ah = h - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    // a spelling card's front is a column of short lines: only its height can run over. It is measured by the words' own box,
    // never by the card's scroll size, which Safari on an iPad reported as over at every size (the words came out tiny)
    var col = box.parentNode.classList.contains('spf');
    function over() {
      if (col) return tx.offsetHeight > ah + 1;
      return tx.offsetHeight > h - 2 || Math.max(tx.scrollWidth, tx.offsetWidth) > aw + 1 || box.scrollHeight > box.clientHeight + 1;
    }
    var guard = 50;
    while (guard-- > 0 && fs > 11 && over()) { fs *= .93; box.style.fontSize = fs + 'px'; }
    // only a word too long for the card even at the smallest size may break
    if (over()) box.classList.add('brk');
  }

  // ── Studying one at a time ─────────────────────────────────────────────────
  var S = null;   // the session
  function stopStudy() {
    if (S && S.off) S.off();
    S = null;
  }
  // How each book in a set is going (Battle of the Books): the title is right on Title only and Both, the author on Both.
  // c.r counts Both (or Got it), c.h Title only, c.w Missed.
  function bookStats(s) {
    var by = {}, out = [];
    s.cards.forEach(function (c) {
      if (c.k !== 'book') return;
      var k = String(c.b).trim(), b = by[k] || (by[k] = { t: k, a: (c.bk && c.bk.a) || '', n: 0, ti: 0, au: 0, cards: 0 });
      b.cards++; b.n += (c.r || 0) + (c.h || 0) + (c.w || 0); b.ti += (c.r || 0) + (c.h || 0); b.au += c.r || 0;
      if (!b.a && c.bk && c.bk.a) b.a = c.bk.a;
    });
    Object.keys(by).forEach(function (k) { out.push(by[k]); });
    return out;
  }
  // the share of points a book has earned (2 for both, 1 for the title), or null before it has been tried
  function bookScore(b) { return b.n ? (b.ti + b.au) / (2 * b.n) : null; }
  function statsEl(s, title) {
    var st = bookStats(s).filter(function (b) { return b.n; });
    if (!st.length) return null;
    st.sort(function (a, b) { return bookScore(a) - bookScore(b); });
    var pc = function (x, n) { return Math.round(100 * x / n) + '%'; };
    var rows = st.map(function (b) {
      return '<tr><th>' + esc(b.t) + '</th><td>' + pc(b.ti, b.n) + '</td><td>' + pc(b.au, b.n) + '</td><td>' + b.n + '</td></tr>';
    }).join('');
    return el('div', { class: 'bkst' }, [
      el('div', { style: { 'font-weight': '800', 'margin-bottom': '8px' }, text: title }),
      el('table', { html: '<thead><tr><th></th><td>Title right</td><td>Author right</td><td>Tries</td></tr></thead><tbody>' + rows + '</tbody>' }),
      el('div', { class: 'hint', style: { 'margin-top': '8px', color: 'inherit', opacity: '.75' }, text: 'The weakest books are at the top. When the set is shuffled, cards you missed last time and cards from these books come up more often.' })
    ]);
  }
  // Shuffled, but not evenly: a card missed last time is three times as likely to come up early, and in a set of
  // book questions a book with fewer points so far up to three times as likely again, so the order stays unpredictable.
  function weighted(s, list) {
    var sc = {}; bookStats(s).forEach(function (b) { sc[b.t] = bookScore(b); });
    return list.map(function (c) {
      var w = c.l === 0 ? 3 : 1, b = c.k === 'book' ? sc[String(c.b).trim()] : null;
      if (b != null) w *= 1 + 2 * (1 - b);
      return { c: c, k: Math.pow(Math.random(), 1 / w) };
    }).sort(function (a, b) { return b.k - a.k; }).map(function (x) { return x.c; });
  }
  function deckOf(s) {
    var list = picked(s);
    if (s.shuf) list = weighted(s, list);
    else if (s.ord && s.ord.length) { var pos = {}; s.ord.forEach(function (id, i) { pos[id] = i; }); list.sort(function (a, b) { return (pos[a.id] == null ? 1e9 : pos[a.id]) - (pos[b.id] == null ? 1e9 : pos[b.id]); }); }
    return list;
  }
  function drawSwipe() {
    var s = cur, deck = deckOf(s);
    if (!deck.length) { go('set', s.id, true); return; }
    S = { deck: deck, q: deck.slice(), first: {}, known: {}, streak: 0, best: 0, t0: Date.now(), busy: false };
    var prog = el('div', { class: 'prog' + (deck.length > Math.min(36, Math.floor((innerWidth - 170) / 8)) ? ' dense' : '') });
    deck.forEach(function () { prog.appendChild(el('i')); });
    var cnt = el('span', { class: 'cnt' });
    var area = el('div', { class: 'deck' }, [el('div', { class: 'ghost g2' }), el('div', { class: 'ghost g1' })]);
    // a set with three grades (Missed, Title only, Both) shows the answer first, then the three grades
    var three = Array.isArray(s.gr) && s.gr.length === 3;
    var bAgain = el('button', { class: 'bb r gr', type: 'button', html: three ? esc(s.gr[0]) : ic('undo') + 'Again' });
    var bFlip = el('button', { class: 'bb flipb', type: 'button', 'aria-label': 'Turn the card over', html: ic('swap') });
    var bGot = el('button', { class: 'bb g gr', type: 'button', html: three ? esc(s.gr[2]) : ic('check') + 'Got it' });
    var bPart = three ? el('button', { class: 'bb y gr', type: 'button', text: s.gr[1] }) : null;
    var bShow = three ? el('button', { class: 'bb a show', type: 'button', html: ic('eye') + 'Show the answer' }) : null;
    // a set of spelling bee words can be spelled aloud: hold the button, spell, let go, and the word is checked
    var canSpell = !three && window.FCSpell && window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
      s.cards.some(function (c) { return c.k === 'sp'; });
    var bMic = canSpell ? el('button', { class: 'bb a mic', type: 'button', 'aria-label': 'Hold to spell the word', html: MIC + '<span class="ml">Hold to spell</span>' }) : null;
    var acts = el('div', { class: 'acts' + (three ? ' three' : '') + (bMic ? ' sp' : '') }, three ? [bShow, bAgain, bPart, bGot] : [bAgain, bMic || bFlip, bGot]);
    var box = el('div', { class: 'study' + (s.say === 0 ? ' nosay' : '') }, [
      el('div', { class: 'bar' }, [el('button', { class: 'bb sm', type: 'button', html: ic('close') + 'Stop', onclick: function () { tap(); finish(true); } }), prog, cnt]),
      area, acts
    ]);
    app.appendChild(box);
    var card = null, cw = 0, ch = 0;
    function layout() {
      var r = area.getBoundingClientRect(), W = r.width - 52, H = r.height - 46;
      if (W < 50 || H < 50) return;
      // a short, wide window (a phone on its side) lets the card grow wider, so a long answer keeps readable type
      var ratio = Math.max(.62, Math.min(H < 340 ? 2.3 : 1.6, W / H));
      // a computer's large window gets a larger card
      cw = Math.min(W, H * ratio, 1100); ch = cw / ratio;
      box.style.setProperty('--cw', cw + 'px'); box.style.setProperty('--ch', ch + 'px');
      if (card) fitCard(card);
    }
    function fitCard(n) {
      // a large card keeps a spelling card's words at a reading size, in the middle of the card, and lets the word on the back be large
      var big = cw >= 560 && ch >= 380; n.classList.toggle('big', big);
      // a card wider than tall puts a picture beside its words
      n.classList.toggle('wide', cw / ch >= 1.2);
      // the words are fitted on a flat copy of the card off the screen: inside the card's 3D turn Safari on an iPad measured
      // the words wrong, and they came out tiny or ran off the card. The copy has the card's size and classes, and no turn.
      var pr = n.cloneNode(false);
      pr.classList.remove('flip');
      pr.style.cssText = n.style.cssText + ';transform:none;transition:none;opacity:1;visibility:hidden;pointer-events:none;left:-20000px;top:0;margin:0;';
      n.parentNode.appendChild(pr);
      [].forEach.call(n.querySelectorAll('.side'), function (side) {
        var t = side.querySelector('.txt'); if (!t) return;
        var cp = side.cloneNode(true); cp.style.transform = 'none'; cp.style.transition = 'none';
        pr.appendChild(cp);
        var pt = cp.querySelector('.txt');
        fitOne(pt, side.classList);
        t.style.fontSize = pt.style.fontSize; t.classList.toggle('brk', pt.classList.contains('brk'));
        cp.remove();
      });
      pr.remove();
      function fitOne(t, sp) {
        var m = Math.min(72 * Math.max(1, cw / 820), ch * .22, t.textContent.length > 14 ? Math.max(30, cw * .13) : 999);
        // on a large card (an iPad, a computer) the words stay at a reading size, not as large as the card would allow
        var gr = Math.max(1, cw / 820);
        if (big) m = Math.min(m, (t.querySelector('.bn') || t).textContent.length <= 30 ? Math.min(64 * gr, cw * .09) : Math.min(48 * gr, Math.max(32, cw * .062)));
        // a card with a picture keeps the picture the largest thing on it
        if (big && sp.contains('hp')) m = Math.min(m, Math.max(30, cw * .055));
        if (big && sp.contains('spf')) m = Math.min(60 * gr, Math.max(34, cw * .085));
        if (big && sp.contains('spb')) m = Math.min(124, cw * .15, ch * .2);
        fit(t, m);
      }
    }
    function paintProg() {
      var done = 0;
      S.deck.forEach(function (c, i) { var k = S.known[c.id], f = S.first[c.id]; prog.children[i].className = k ? (f === 'k' ? 'k' : f === 'p' ? 'p' : 'n') : f === 'm' ? 'm' : ''; if (k) done++; });
      cnt.textContent = done + ' / ' + S.deck.length;
    }
    function next() {
      S.busy = false;
      if (card) card.remove();
      if (!S.q.length) { finish(false); return; }
      var c = S.q[0];
      acts.classList.remove('shown'); bAgain.classList.remove('nudge');
      mine.stop(); var oldRes = area.querySelector('.spres'); if (oldRes) oldRes.remove();
      card = el('div', { class: 'fcard' }, [sides(s, c), el('div', { class: 'stamp ok', text: 'Got it' }), el('div', { class: 'stamp no', text: 'Again' })]);
      card.style.transform = 'translateY(16px) scale(.96)'; card.style.opacity = '0';
      area.appendChild(card);
      fitCard(card);
      requestAnimationFrame(function () { card.style.transition = 'transform .22s ease, opacity .18s'; card.style.transform = ''; card.style.opacity = '1'; });
      setTimeout(function () { if (card) card.style.transition = ''; }, 260);
      drag(card);
      // a spelling card says its word as it comes up, as a pronouncer would
      // (and the next two cards' recordings are fetched now, so they start at once too)
      if (window.FCSpell && FCSpell.prime) S.q.slice(1, 3).forEach(function (x) { if (x.k === 'sp') FCSpell.prime(FCSpell.of(x)); });
      if (c.k === 'sp' && window.FCSpell) { var w = FCSpell.of(c); if (w) setTimeout(function () { if (S && S.q && S.q[0] === c) sayWord(w, card && card.querySelector('.side.f .hear')); }, 320); }
      area.querySelector('.g2').style.display = S.q.length > 2 ? '' : 'none';
      area.querySelector('.g1').style.display = S.q.length > 1 ? '' : 'none';
      paintProg();
    }
    function flip() {
      if (!card || S.busy) return; card.classList.toggle('flip'); Kit.sfx('flip'); Kit.haptic('light');
      if (three && card.classList.contains('flip')) acts.classList.add('shown');
    }
    function decide(r, dx, dy) {
      if (!card || S.busy) return; S.busy = true;
      var c = S.q.shift();
      if (!S.first[c.id]) S.first[c.id] = r;
      var n = card, dir = r === 'm' ? -1 : 1;
      n.style.transition = 'transform .34s cubic-bezier(.4,.1,.6,1), opacity .34s';
      n.style.transform = 'translate(' + (dir * (innerWidth * .9 + cw)) + 'px,' + ((dy || 0) + 40) + 'px) rotate(' + (dir * 24) + 'deg)';
      n.style.opacity = '.2';
      card = null;
      setTimeout(function () { n.remove(); }, 360);
      if (r === 'p') {
        S.known[c.id] = 1; S.streak = 0; c.h = (c.h || 0) + 1; Kit.sfx('pop'); Kit.haptic('light');
      } else if (r === 'k') {
        S.known[c.id] = 1; S.streak++; S.best = Math.max(S.best, S.streak);
        c.r = (c.r || 0) + 1; Kit.sfx('good'); Kit.haptic('light');
        if (S.streak >= 5 && S.streak % 5 === 0) Kit.callout(S.streak + ' in a row');
      } else {
        S.streak = 0; c.w = (c.w || 0) + 1; Kit.sfx('whoosh'); Kit.haptic('medium');
        if (s.keep) S.q.splice(Math.min(S.q.length, 3 + Math.floor(Math.random() * 3)), 0, c);
        else S.known[c.id] = S.known[c.id] || 0;
      }
      if (!s.keep && r === 'm') S.known[c.id] = 2;   // (counted as done, missed)
      setTimeout(next, 170);
    }
    function drag(n) {
      var sx = 0, sy = 0, dx = 0, dy = 0, on = false, moved = false, pid = null, t0 = 0;
      n.addEventListener('pointerdown', function (e) {
        if (S.busy || e.button > 0) return;
        on = true; moved = false; pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = dy = 0; t0 = Date.now();
        try { n.setPointerCapture(pid); } catch (er) {}
        n.style.transition = '';
      });
      n.addEventListener('pointermove', function (e) {
        if (!on || e.pointerId !== pid) return;
        dx = e.clientX - sx; dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 8) moved = true;
        if (!moved) return;
        n.style.transform = 'translate(' + dx + 'px,' + (dy * .35) + 'px) rotate(' + (dx / 16) + 'deg)';
        var k = Math.min(1, Math.abs(dx) / (cw * .3));
        n.querySelector('.stamp.ok').style.opacity = dx > 0 ? k : 0;
        n.querySelector('.stamp.no').style.opacity = dx < 0 ? k : 0;
      });
      function up(e) {
        if (!on || (e && e.pointerId !== pid)) return; on = false;
        if (!moved) { flip(); return; }
        var v = Math.abs(dx) / Math.max(1, Date.now() - t0);
        if (Math.abs(dx) > cw * .28 || (v > .6 && Math.abs(dx) > 40)) decide(dx > 0 ? 'k' : 'm', dx, dy);
        else {
          n.style.transition = 'transform .3s cubic-bezier(.3,1.6,.5,1)'; n.style.transform = '';
          [].forEach.call(n.querySelectorAll('.stamp'), function (x) { x.style.opacity = 0; });
        }
      }
      n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    }
    bAgain.addEventListener('click', function () { decide('m'); });
    bGot.addEventListener('click', function () { decide('k'); });
    bFlip.addEventListener('click', flip);
    var lis = null;
    if (bMic) {
      lis = speller(bMic, function (text, clip) { judged(text, clip); });
    }
    window.__fcHeard = function (t) { judged(t); };   // test hook: as if the listener heard t
    // what the listener heard: the letters said against the word, right or wrong
    function judged(text, clip) {
      var c = S && S.q[0], n = card; if (!n || !c || c.k !== 'sp') { return; }
      var w = FCSpell.of(c); if (!w) return;
      var h = FCSpell.heard(text);
      if (!h) { Kit.toast('No letters came through. Hold the button and say each letter of the word.'); Kit.haptic('error'); return; }
      var right = FCSpell.spelledRight(w, h), m = FCSpell.marks(w, h);
      mine.stop(); var old = area.querySelector('.spres'); if (old) old.remove();
      function tiles(list, cls) {
        return el('div', { class: 'tl ' + cls }, list.map(function (x, i) {
          var t = el('i', { class: x.ok ? 'ok' : 'no', text: x.l.toUpperCase() }); t.style.animationDelay = (i * 45) + 'ms'; return t;
        }));
      }
      var res = el('div', { class: 'spres blk ' + (right ? 'yes' : 'nope') }, right ? [
        el('b', { text: 'You spelled it right!' }), tiles(m.said, 'said')
      ] : [
        el('b', { text: 'Not quite. You spelled' }), tiles(m.said, 'said'),
        clip ? mine.button(clip) : null,
        el('span', { class: 'sl', text: 'The word is spelled' }), tiles(m.right, 'want')
      ]);
      function lift() {   // a large card moves its words up above the strip (the strip covers the card's foot)
        var cr = n.getBoundingClientRect(), rr = res.getBoundingClientRect(), cover = res.isConnected ? Math.max(0, cr.bottom - rr.top) : 0;
        if (cover > cr.height * .6) cover = 0;   // a card too short for both (a phone on its side) leaves its words under the strip
        n.classList.toggle('withres', cover > 0); n.style.setProperty('--resh', cover + 'px'); fitCard(n);
      }
      res.addEventListener('click', function () { mine.stop(); res.remove(); lift(); });   // a tap puts it away, to see the card under it
      area.appendChild(res);
      // the letters stay on one line: each tile as large as the strip allows, 26px at most
      // (a large card, an iPad's or a computer's, has a larger strip: words and tiles to 40px, in proportion to the card)
      var lg = n.classList.contains('big'); res.classList.toggle('lg', lg);
      var most = Math.max(m.said.length, right ? 0 : m.right.length, 1), room = res.clientWidth - (lg ? 44 : 28);
      res.style.setProperty('--tw', Math.max(14, Math.min(lg ? 40 : 26, Math.floor((room - (lg ? 5 : 3) * (most - 1)) / most))) + 'px');
      if (!right) setTimeout(lift, 320);   // once the card has turned and the strip has risen
      if (right) {
        FCSpell.cue(true); Kit.haptic('success');
        n.querySelector('.stamp.ok').style.opacity = 1;
        setTimeout(function () { if (card === n && !S.busy) decide('k'); }, 1700);
      } else {
        FCSpell.cue(false); Kit.haptic('error');
        if (!n.classList.contains('flip')) flip();
        bAgain.classList.add('nudge');
      }
    }
    if (three) { bPart.addEventListener('click', function () { decide('p'); }); bShow.addEventListener('click', flip); }
    function key(e) {
      if (panes.length || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); decide('k'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); decide('m'); }
      else if (three && /^[123]$/.test(e.key)) { e.preventDefault(); decide('mpk'.charAt(+e.key - 1)); }
      else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); flip(); }
    }
    document.addEventListener('keydown', key);
    var ro = new ResizeObserver(function () { layout(); });
    // an iPad turned on its side settles its size in steps, and the words' face can arrive after the first card: fit again then
    var relay = 0;
    function later() { clearTimeout(relay); relay = setTimeout(layout, 350); setTimeout(layout, 900); }
    addEventListener('orientationchange', later); addEventListener('resize', later);
    var mySess = S;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (S === mySess) layout(); });
    ro.observe(area);
    S.off = function () { document.removeEventListener('keydown', key); ro.disconnect(); clearTimeout(relay); removeEventListener('orientationchange', later); removeEventListener('resize', later); if (lis) lis.off(); mine.stop(); };
    function finish(stopped) {
      var sess = S; stopStudy();
      var seen = sess.deck.filter(function (c) { return sess.first[c.id]; });
      seen.forEach(function (c) { c.l = sess.first[c.id] === 'k' ? 1 : 0; });
      saveSet(s);
      if (!seen.length) { go('set', s.id, true); return; }
      drawDone(s, sess, seen, stopped);
    }
    layout(); next();
  }

  // ── Your own spelling played back, from the recording the listener heard ──
  var PLAY = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  var STOP = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
  var mine = (function () {
    var au = null, url = '', btn = null;
    function stop() {
      if (au) { try { au.pause(); } catch (e) {} au = null; }
      if (url) { URL.revokeObjectURL(url); url = ''; }
      if (btn) { btn.classList.remove('on'); btn.innerHTML = PLAY + '<span>Hear yourself</span>'; }
      btn = null;
    }
    function play(clip, b) {
      if (btn === b && au) { stop(); return; }   // a second tap stops it
      stop(); FCSpell.hush();
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      url = URL.createObjectURL(clip); au = new Audio(url); btn = b;
      b.classList.add('on'); b.innerHTML = STOP + '<span>Hear yourself</span>';
      var me = au;
      au.onended = au.onerror = function () { if (au === me) stop(); };
      var p = au.play(); if (p && p.catch) p.catch(function () { if (au === me) { stop(); Kit.toast('Your recording could not be played on this device.'); } });
    }
    function button(clip) {
      var b = el('button', { class: 'bb me', type: 'button', html: PLAY + '<span>Hear yourself</span>', 'aria-label': 'Hear your own spelling' });
      b.addEventListener('click', function (e) { e.stopPropagation(); tap(); play(clip, b); });
      return b;
    }
    return { button: button, stop: stop };
  })();

  // ── Hold to spell: the microphone is heard only while the button is held, then the recording goes to the listener ──
  var MIC = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor"/>' +
    '<path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function speller(btn, done) {
    var stream = null, rec = null, chunks = [], t0 = 0, holding = false, busy = false, ac = null, an = null, src = null, raf = 0, pid = null, asked = false;
    var label = btn.querySelector('.ml');
    if (window.AIPass) AIPass.mark(btn, 'spell');
    function say(t) { label.textContent = t; }
    function live() { return stream && stream.getAudioTracks().some(function (t) { return t.readyState === 'live'; }); }
    function mime() {
      var c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
      for (var i = 0; i < c.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i];
      return '';
    }
    // the button's ring follows the voice
    function meter() {
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        if (src) src.disconnect();
        src = ac.createMediaStreamSource(stream); an = ac.createAnalyser(); an.fftSize = 512; src.connect(an);
        var d = new Uint8Array(an.fftSize);
        (function loop() {
          if (!holding) { btn.style.setProperty('--lv', 0); return; }
          an.getByteTimeDomainData(d);
          var p = 0; for (var i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i] - 128));
          btn.style.setProperty('--lv', Math.min(1, p / 60).toFixed(2));
          raf = requestAnimationFrame(loop);
        })();
      } catch (e) {}
    }
    function begin() {
      chunks = []; var m = mime();
      try { rec = m ? new MediaRecorder(stream, { mimeType: m }) : new MediaRecorder(stream); } catch (e) { rec = new MediaRecorder(stream); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.start(); t0 = Date.now();
      btn.classList.add('rec'); say('Listening'); Kit.haptic('light'); meter();
    }
    function reset() { btn.classList.remove('hold', 'rec', 'wait'); say('Hold to spell'); }
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // A finger is followed by touch events, not pointer events: iPhone sends pointercancel in the middle of a long hold
    // (the system taking the touch for a gesture of its own), which let go of the recording while the finger was still down.
    // touchstart's preventDefault keeps the system's gestures off the button, and only the finger leaving the glass ends it.
    var tid = null;
    btn.addEventListener('touchstart', function (e) {
      e.preventDefault();
      if (tid != null) return;
      var t = e.changedTouches[0]; tid = t.identifier; down('t');
    }, { passive: false });
    function tEnd(e) {
      if (tid == null) return;
      for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === tid) { tid = null; up(); return; }
    }
    window.addEventListener('touchend', tEnd, true); window.addEventListener('touchcancel', tEnd, true);
    btn.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || busy || e.button > 0) return;
      e.preventDefault(); pid = e.pointerId;
      try { btn.setPointerCapture(pid); } catch (er) {}
      down(e.pointerId);
    });
    function down(id) {
      if (busy || holding) return;
      if (window.AIPass && AIPass.now('spell') && AIPass.now('spell') !== 'yes') { AIPass.need('spell', function () {}); return; }   // (needs an OK first)
      holding = true; pid = id;
      FCSpell.hush(); btn.classList.add('hold');
      try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (er) {}
      if (live()) { begin(); return; }
      var first = !asked; asked = true; say('Getting ready');
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (st) {
        stream = st;
        if (holding) begin(); else { release(); reset(); if (first) Kit.toast('The microphone is ready. Now hold the button the whole time you spell the word.'); }
      }, function () {
        holding = false; reset();
        Kit.toast('Flashcards needs the microphone to hear you spell. Allow it for this site in your browser\u2019s settings.');
      });
    }
    function up(e) {
      if (!holding || (e && (e.pointerType === 'touch' || e.pointerId !== pid))) return;
      holding = false; cancelAnimationFrame(raf);
      if (!rec || rec.state === 'inactive') { if (!btn.classList.contains('rec')) reset(); return; }
      var r = rec, long = Date.now() - t0; rec = null;
      r.onstop = function () {
        release();   // the microphone is let go after each word, so the phone's speaker plays the next word at full volume
        var type = (r.mimeType || (chunks[0] && chunks[0].type) || 'audio/webm');
        var blob = new Blob(chunks, { type: type });
        if (long < 700 || !blob.size) { reset(); Kit.toast('Hold the button the whole time you spell the word, then let go.'); return; }
        busy = true; btn.classList.remove('rec'); btn.classList.add('wait'); say('Checking');
        var fr = new FileReader();
        fr.onload = function () {
          var b64 = String(fr.result).split(',')[1] || '';
          call({ op: 'spell', audio: b64, mime: type }).then(function (j) { busy = false; reset(); done(j.text || '', blob); },
            function (er) { busy = false; reset(); if (er.why === 'locked' && window.AIPass) { AIPass.lost('spell'); return; } Kit.toast(er.message || 'The listener did not answer. Try again.'); });
        };
        fr.readAsDataURL(blob);
      };
      try { r.stop(); } catch (er) { reset(); }
    }
    function release() {
      if (holding) return;
      if (src) { try { src.disconnect(); } catch (e) {} src = null; }
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
    }
    btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
    return {
      off: function () {
        holding = false; tid = null; cancelAnimationFrame(raf);
        window.removeEventListener('touchend', tEnd, true); window.removeEventListener('touchcancel', tEnd, true);
        try { if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop(); } } catch (e) {}
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
        try { if (ac) ac.close(); } catch (e) {}
        stream = null;
      }
    };
  }

  function drawDone(s, sess, seen, stopped) {
    view = 'done';
    app.innerHTML = '';
    var k = seen.filter(function (c) { return sess.first[c.id] === 'k'; }), m = seen.filter(function (c) { return sess.first[c.id] !== 'k'; });
    var part = seen.filter(function (c) { return sess.first[c.id] === 'p'; }), three = Array.isArray(s.gr) && s.gr.length === 3;
    var perfect = !stopped && !m.length && seen.length >= 5;
    var secs = Math.round((Date.now() - sess.t0) / 1000);
    var head = perfect ? 'A perfect round' : stopped ? 'Stopped after ' + plural(seen.length, 'card') : m.length ? 'Round done' : 'All known';
    var pan = el('div', { class: 'pan blk' }, [
      el('h3', { text: head }),
      three ? el('div', { class: 'big3 g3' }, [
        el('div', { class: 'k' }, [el('b', { text: String(k.length) }), el('span', { text: s.gr[2] })]),
        el('div', { class: part.length ? 'p' : '' }, [el('b', { text: String(part.length) }), el('span', { text: s.gr[1] })]),
        el('div', { class: m.length > part.length ? 'm' : '' }, [el('b', { text: String(m.length - part.length) }), el('span', { text: s.gr[0] })])
      ]) : el('div', { class: 'big3' }, [
        el('div', { class: 'k' }, [el('b', { text: String(k.length) }), el('span', { text: 'Knew the first time' })]),
        el('div', { class: m.length ? 'm' : '' }, [el('b', { text: String(m.length) }), el('span', { text: 'Needed another look' })])
      ]),
      three ? el('div', { style: { 'font-weight': '750' }, text: 'This round earned ' + plural(2 * k.length + part.length, 'point') + ' of the ' + (2 * seen.length) + ' there were: 2 for the title and author, 1 for the title alone.' }) : null,
      three ? statsEl(s, 'Every round so far, by book') : null,
      sess.best >= 3 ? el('div', { style: { 'font-weight': '750' }, text: 'Your longest run was ' + sess.best + ' in a row, and the round took ' + (secs < 90 ? secs + ' seconds' : Math.round(secs / 60) + ' minutes') + '.' }) : null,
      m.length ? el('div', null, [el('div', { style: { 'font-weight': '800', 'margin-bottom': '8px' }, text: 'The ones to practice' }),
        el('div', { class: 'missl', html: m.slice(0, 30).map(function (c) { return '<i>' + md(s.side === 'b' || c.p || c.k === 'st' ? c.b : K.plain(c)) + '</i>'; }).join('') })]) : null,
      el('div', { class: 'row' }, [
        m.length ? el('button', { class: 'bb r', type: 'button', html: ic('undo') + 'Practice those ' + m.length, onclick: function () { tap('deal'); s.fl = { tags: [], star: 0, miss: 1 }; saveSet(s); go('swipe', s.id, true); } }) : null,
        el('button', { class: 'bb a', type: 'button', html: ic('cards') + 'Go again', onclick: function () { tap('deal'); go('swipe', s.id, true); } }),
        el('button', { class: 'bb', type: 'button', html: ic('rows') + 'Back to the set', onclick: function () { tap(); go('set', s.id, true); } })
      ])
    ]);
    app.appendChild(el('div', { class: 'done' }, [pan]));
    if (perfect) { Kit.confetti(); Kit.sfx('win'); Kit.haptic('success'); }
    else Kit.sfx(m.length ? 'pop' : 'good');
    try {
      Kit.record('flashcards', {
        summary: 'Knew ' + k.length + ' of ' + seen.length + ' in ' + s.title,
        highlights: [perfect ? 'A perfect round of ' + seen.length + ' cards in ' + s.title + '.' : null, sess.best >= 10 ? sess.best + ' cards in a row.' : null],
        detail: { t: s.title.slice(0, 60), n: seen.length, k: k.length, b: sess.best, s: secs, ai: s.src === 'ai' ? 1 : 0,
          ms: m.slice(0, 12).map(function (c) { return String(s.side === 'b' || c.p || c.k === 'st' ? c.b : K.plain(c)).slice(0, 48); }), p: three ? part.length : undefined }
      });
    } catch (e) {}
  }

  // ── Studying on the table ──────────────────────────────────────────────────
  var SIZES = { S: 128, M: 170, L: 240 };
  function drawTable() {
    var s = cur; s.up = s.up || {};
    var list = picked(s);
    if (!list.length) { go('set', s.id, true); return; }
    // the table's order: the saved order, with new cards at the end
    var ids = s.cards.map(function (c) { return c.id; });
    s.ord = (s.ord || []).filter(function (id) { return ids.indexOf(id) >= 0; });
    ids.forEach(function (id) { if (s.ord.indexOf(id) < 0) s.ord.push(id); });
    var byId = {}; s.cards.forEach(function (c) { byId[c.id] = c; });
    var grid = el('div', { class: 'tgrid' });
    var surface = el('div', { class: 'surface' }, [grid]);
    var cnt = el('span', { class: 'cnt' });
    function sizeSeg() {
      return el('div', { class: 'seg' }, ['S', 'M', 'L'].map(function (z) {
        return el('button', { type: 'button', class: (s.tsz || 'M') === z ? 'on' : '', text: z, 'aria-label': { S: 'Small cards', M: 'Medium cards', L: 'Large cards' }[z], onclick: function (e) {
          tap('tick'); s.tsz = z; saveSet(s); [].forEach.call(e.currentTarget.parentNode.children, function (b) { b.classList.toggle('on', b === e.currentTarget); }); size();
        } });
      }));
    }
    var tools = el('div', { class: 'ttools' }, [
      el('button', { class: 'bb sm', type: 'button', html: ic('close') + 'Done', onclick: function () { tap(); go('set', s.id, true); } }),
      el('button', { class: 'bb sm', type: 'button', html: ic('shuffle') + 'Shuffle', onclick: function () { tap('deal'); reorder(shuffle(visible())); } }),
      el('button', { class: 'bb sm', type: 'button', html: ic('swap') + 'Turn all over', onclick: function () {
        var anyDown = visible().some(function (id) { return !s.up[id]; });
        visible().forEach(function (id, i) { if (anyDown) s.up[id] = 1; else delete s.up[id]; var n = grid.querySelector('[data-id="' + id + '"]'); if (n) setTimeout(function () { n.classList.toggle('flip', !!anyDown); }, i * 28); });
        Kit.sfx('deal'); saveSet(s);
      } }),
      el('button', { class: 'bb sm', type: 'button', html: ic('rows') + 'Sort', onclick: function () { sortMenu(); } }),
      sizeSeg(), el('span', { class: 'grow' }), cnt
    ]);
    var box = el('div', { class: 'table' }, [tools, surface]);
    app.appendChild(box);
    function visible() { return s.ord.filter(function (id) { return passes(s, byId[id]); }); }
    function mk(c) {
      var n = el('div', { class: 'tc' + (s.up[c.id] ? ' flip' : '') + (c.l === 1 ? ' known' : ''), 'data-id': c.id }, [sides(s, c, true)]);
      return n;
    }
    function draw() {
      grid.innerHTML = '';
      visible().forEach(function (id) { grid.appendChild(mk(byId[id])); });
      cnt.textContent = plural(grid.children.length, 'card');
      size();
    }
    function size() {
      var w = SIZES[s.tsz || 'M'], avail = surface.clientWidth - 36;
      if (avail < 400) w = Math.round(w * .82);
      if (w > avail) w = avail;
      grid.style.setProperty('--tw', w + 'px');
      requestAnimationFrame(fitAll);
    }
    function fitAll() { [].forEach.call(grid.querySelectorAll('.txt'), function (t) { fit(t, 40); }); }
    function reorder(vis) {
      var first = {}; [].forEach.call(grid.children, function (n) { first[n.dataset.id] = n.getBoundingClientRect(); });
      // the visible cards take their new order in the places the visible cards held
      var slots = [], j = 0; s.ord.forEach(function (id, i) { if (passes(s, byId[id])) slots.push(i); });
      slots.forEach(function (i) { s.ord[i] = vis[j++]; });
      saveSet(s);
      vis.forEach(function (id) { var n = grid.querySelector('[data-id="' + id + '"]'); if (n) grid.appendChild(n); });
      glide(first);
    }
    function glide(first) {
      [].forEach.call(grid.children, function (n) {
        var a = first[n.dataset.id]; if (!a) return; var b = n.getBoundingClientRect();
        var dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) return;
        n.style.transition = 'none'; n.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        requestAnimationFrame(function () { n.style.transition = 'transform .32s cubic-bezier(.3,1.2,.5,1)'; n.style.transform = ''; });
      });
    }
    function sortMenu() {
      var sh = Kit.sheet({ title: 'Sort the table', actions: [
        { label: 'A to Z', onClick: function () { reorder(visible().sort(function (a, b) { return byId[a].f.localeCompare(byId[b].f); })); } },
        { label: 'By group', onClick: function () { var tl = tagList(s).map(function (t) { return t.t; }); var g = function (id) { var t = (byId[id].t || [])[0]; var k = tl.indexOf(t); return k < 0 ? 1e6 : k; }; reorder(visible().sort(function (a, b) { return g(a) - g(b); })); } },
        { label: 'The ones you missed first', onClick: function () { var sc = function (id) { var c = byId[id]; return c.l === 0 ? 0 : c.l == null ? 1 : 2; }; reorder(visible().sort(function (a, b) { return sc(a) - sc(b); })); } },
        { label: 'As they were made', onClick: function () { var pos = {}; s.cards.forEach(function (c, i) { pos[c.id] = i; }); reorder(visible().sort(function (a, b) { return pos[a] - pos[b]; })); } }
      ] });
      return sh;
    }
    // tap turns a card over; a hold (touch) or a drag (mouse) picks it up and moves it among the others
    var held = null;
    grid.addEventListener('pointerdown', function (e) {
      var n = e.target.closest('.tc'); if (!n || e.button > 0 || held) return;
      var sx = e.clientX, sy = e.clientY, timer = null, lifted = false, pid = e.pointerId, moved = false;
      var touch = e.pointerType !== 'mouse';
      function lift(x, y) {
        lifted = true; Kit.haptic('medium'); Kit.sfx('tick');
        var r = n.getBoundingClientRect();
        var g = n.cloneNode(true); g.classList.add('drag-ghost', 'lift');
        g.style.width = r.width + 'px'; g.style.height = r.height + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
        g.style.transition = 'transform .12s'; document.body.appendChild(g);
        paint(g, s);
        requestAnimationFrame(function () { g.style.transform = 'rotate(-3deg) scale(1.05)'; });
        n.classList.add('hole');
        held = { n: n, g: g, ox: x - r.left, oy: y - r.top };
        try { grid.setPointerCapture(pid); } catch (er) {}
      }
      if (touch) timer = setTimeout(function () { if (!moved) lift(sx, sy); }, 280);
      function move(ev) {
        if (ev.pointerId !== pid) return;
        var d = Math.hypot(ev.clientX - sx, ev.clientY - sy);
        if (!lifted) {
          if (d > 8) { moved = true; clearTimeout(timer); if (!touch) lift(sx, sy); else { end(); return; } }
          if (!lifted) return;
        }
        ev.preventDefault();
        held.g.style.left = (ev.clientX - held.ox) + 'px'; held.g.style.top = (ev.clientY - held.oy) + 'px';
        // the card under the finger makes room
        held.g.style.display = 'none';
        var under = document.elementFromPoint(ev.clientX, ev.clientY);
        held.g.style.display = '';
        var t = under && under.closest('.tc');
        if (t && t !== n && t.parentNode === grid) {
          var first = {}; [].forEach.call(grid.children, function (x) { first[x.dataset.id] = x.getBoundingClientRect(); });
          var kids = [].slice.call(grid.children), a = kids.indexOf(n), b = kids.indexOf(t);
          grid.insertBefore(n, a < b ? t.nextSibling : t);
          glide(first);
        }
        // near the top or foot, the table scrolls
        var sr = surface.getBoundingClientRect();
        if (ev.clientY > sr.bottom - 50) surface.scrollTop += 12; else if (ev.clientY < sr.top + 40) surface.scrollTop -= 12;
      }
      function end(ev) {
        clearTimeout(timer);
        grid.removeEventListener('pointermove', move); grid.removeEventListener('pointerup', end); grid.removeEventListener('pointercancel', end);
        if (lifted && held) {
          var r = n.getBoundingClientRect(), g = held.g;
          g.style.transition = 'left .18s ease, top .18s ease, transform .18s ease';
          g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.transform = '';
          setTimeout(function () { g.remove(); n.classList.remove('hole'); }, 190);
          held = null;
          var vis = [].map.call(grid.children, function (x) { return x.dataset.id; });
          var slots = []; s.ord.forEach(function (id, i) { if (passes(s, byId[id])) slots.push(i); });
          slots.forEach(function (i, j) { s.ord[i] = vis[j]; });
          saveSet(s); Kit.sfx('deal'); Kit.haptic('light');
          return;
        }
        if (ev && ev.type === 'pointerup' && !moved && !(ev.target.closest && ev.target.closest('.star'))) {
          var id = n.dataset.id; n.classList.toggle('flip');
          if (n.classList.contains('flip')) s.up[id] = 1; else delete s.up[id];
          saveSet(s); Kit.sfx('flip'); Kit.haptic('light');
        }
      }
      grid.addEventListener('pointermove', move, { passive: false }); grid.addEventListener('pointerup', end); grid.addEventListener('pointercancel', end);
    });
    grid.addEventListener('contextmenu', function (e) { if (e.target.closest('.tc')) e.preventDefault(); });
    var ro = new ResizeObserver(function () { size(); }); ro.observe(surface);
    S = { off: function () { ro.disconnect(); if (held) { held.g.remove(); held = null; } } };
    draw();
  }

  // ── Ready-made sets ────────────────────────────────────────────────────────
  function openReady() {
    var p = pane('Ready-made sets');
    var list = el('div', { class: 'ready' });
    var items = K.PRESETS.concat([
      { id: 'spanish', title: 'Spanish basics', sub: 'Animals, colors and food', icon: 'globe', sample: 1 }
    ]);
    items.forEach(function (it) {
      var pc = pal((it.col || {}).p) || PALS[it.sample === 1 ? 1 : 0], have = readyHave(it);
      var b = el('button', { class: 'rd blk' + (have ? ' have' : ''), type: 'button', style: { '--ra': pc.a, '--rai': inkOn(pc.a) } }, [
        el('span', { class: 'ri', html: ic(it.icon) }), el('span', { class: 'rt' }, [el('b', { text: it.title }), el('small', { text: have ? 'Already in your sets. Tap to open it.' : it.sub })]),
        el('span', { class: 'rn', html: ic(have ? 'right' : 'plus') })]);
      b.addEventListener('click', function () {
        if (b.disabled) return;
        var got = readyHave(it);
        if (got) { tap(); p.close(); go('set', got.id); return; }
        tap('deal');
        if (it.sample != null) { var made = samples(it.sample); p.close(); go('set', made.id); return; }
        var ex = { src: 'ready', rid: it.id }; if (it.col) ex.col = it.col; if (it.gr) ex.gr = it.gr; if (it.need) ex.need = it.need();
        var set = newSet(it.title, it.make(), ex), cards = set.cards;
        var hasPics = cards.some(function (c) { return c.p; });
        if (!hasPics) { saveSet(set); p.close(); Kit.sfx('sparkle'); go('set', set.id); return; }
        b.disabled = true; b.classList.add('busy'); b.querySelector('small').textContent = 'Finding the pictures';
        K.pictures(cards).then(function () {
          var miss = cards.filter(function (c) { return c.nx; }).length;
          saveSet(set); p.close(); Kit.sfx('sparkle'); go('set', set.id);
          if (miss) Kit.toast(miss === cards.length ? 'The pictures could not be reached just now. They will load when you are online.' : plural(miss, 'card') + ' had no picture to find.');
          if (miss === cards.length) set.cards.forEach(function (c) { delete c.nx; });
          saveSet(set);
        });
      });
      list.appendChild(b);
    });
    p.body.appendChild(list);
    p.body.appendChild(el('div', { class: 'hint', text: 'The pictures come from Wikipedia and Wikimedia Commons. Each card says whose picture it is on its back.' }));
  }

  // ── Making a set with AI ───────────────────────────────────────────────────
  // ideas to start from: [a label, the request]; a request ending in ": " waits for the person to finish it
  var IDEAS = [
    ['Math', 'Two-digit multiplication word problems for a 4th grader, in three tiers, with the steps on the back'],
    ['Math', 'Adding and subtracting fractions with unlike denominators, with the steps on the back'],
    ['Science', 'Parts of a cell for middle school science, and what each part does'],
    ['Science', 'Rocks, minerals and the water cycle for 5th grade earth science'],
    ['Books', 'Battle of the Books questions for these books: '],
    ['Pictures', 'Pictures of US states, with the capital on the back'],
    ['Pictures', 'Pictures of marsupials'],
    ['Pictures', 'Flags of the countries of Europe'],
    ['Pictures', 'Famous paintings and who painted them'],
    ['Science', 'The first 36 elements of the periodic table'],
    ['Sports', 'Sports terms for baseball, basketball, football and soccer'],
    ['Words', 'Create a spelling list for a 5th grader with three tiers of difficulty'],
    ['Words', 'Spanish words for food, with an easy and a harder tier'],
    ['History', 'US presidents in order, with one fact about each']
  ];
  // target: an existing set to add a new series of cards to (null makes a new set)
  var AI_MAX = 5181;   // Tim, 2026-12-10: his Battle of the Books instructions (4,931 characters) plus 250
  function openAI(target) {
    var p = pane(target ? 'Add cards to ' + target.title + ' with AI' : 'Make a set with AI');
    var ta = el('textarea', { class: 'inp', style: { 'font-family': 'var(--font)', 'font-weight': '700', 'font-size': '1.05rem', 'min-height': '110px' },
      placeholder: target ? 'More cards like these, a step harder' : 'Create a spelling list for a 5th grader with multiple tiers of difficulty', maxlength: String(AI_MAX) });
    // how much of the limit is used, shown once a request is long enough for it to matter
    var used = el('div', { class: 'hint', style: { 'text-align': 'right', 'margin-top': '-6px', display: 'none' } });
    ta.addEventListener('input', function () {
      var k = ta.value.length; used.style.display = k > 400 ? '' : 'none';
      used.textContent = k.toLocaleString() + ' of ' + AI_MAX.toLocaleString() + ' characters';
    });
    var n = target ? 10 : 20;
    var counts = el('div', { class: 'seg' }, [10, 20, 30, 50].map(function (k) {
      return el('button', { type: 'button', class: k === n ? 'on' : '', text: String(k), onclick: function (e) { n = k; tap('tick'); [].forEach.call(counts.children, function (b) { b.classList.toggle('on', b === e.currentTarget); }); } });
    }));
    var ideas = el('div', { class: 'ideas' }, IDEAS.map(function (t) {
      return el('button', { type: 'button', onclick: function () {
        ta.value = t[1]; tap('tick');
        if (/: $/.test(t[1])) { try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} }
      } }, [el('i', { text: t[0] }), el('span', { text: t[1].replace(/: $/, '…') })]);
    }));
    var form = el('div', { style: { display: 'flex', 'flex-direction': 'column', gap: '16px' } }, [
      el('div', { class: 'fld' }, [el('label', { text: target ? 'What should the new cards be?' : 'What should the cards be about?' }), ta]), used,
      el('div', { class: 'row' }, [el('span', { style: { 'font-weight': '800' }, text: target ? 'About how many new cards' : 'About how many cards' }), counts]),
      target ? el('div', { class: 'hint', text: 'The new cards go into ' + target.title + ' with a tag of their own, so you can study them alone or with the rest. None of the ' + plural(target.cards.length, 'card') + ' already in the set are repeated.' }) : ideas,
      target ? null : el('div', { class: 'hint', text: 'Ask for pictures, a periodic table, math with the steps shown, Battle of the Books questions, or anything else. Every card is checked before you see it.' })
    ]);
    p.body.appendChild(form);
    var goB = el('button', { class: 'bb a', type: 'button', html: ic('sparkle') + 'Make the cards' });
    p.dock.appendChild(goB);
    goB.addEventListener('click', function () {
      var q = ta.value.trim() || ta.placeholder;
      if (!(window.FGHSync && FGHSync.acctKey && FGHSync.acctKey())) {
        Kit.toast('Sign in on the home screen to make sets with AI'); return;
      }
      tap('sparkle');
      var go = function () { run(target ? addReq(q) : q, n); };
      if (window.AIPass) AIPass.need('cards', go); else go();
    });
    if (window.AIPass) AIPass.mark(goB, 'cards');
    // the request for more cards in a set: what to make, then the set's name, tags and the cards it has, so none repeat
    function addReq(q) {
      var tags = []; target.cards.forEach(function (c) { (c.t || []).forEach(function (t) { if (tags.indexOf(t) < 0) tags.push(t); }); });
      var r = q + '\n\nThese cards are being added to an existing set called "' + target.title + '"' + (tags.length ? ' (its tags: ' + tags.slice(0, 12).join(', ') + ')' : '') +
        '. Match its style and kind of card. Give every new card one tag that names this new group, plus any of the set\'s tags that fit. Do not repeat any card already in the set:';
      var fronts = target.cards.map(function (c) { return String(c.f || '').replace(/\s+/g, ' ').slice(0, 40); });
      for (var i = 0; i < fronts.length && r.length + fronts[i].length + 3 < 6190; i++) r += (i ? '; ' : ' ') + fronts[i];
      return r;
    }
    setTimeout(function () { try { ta.focus(); } catch (e) {} }, 60);

    function run(q, n) {
      var shown = target ? ta.value.trim() || ta.placeholder : q;
      form.style.display = 'none'; p.dock.innerHTML = '';
      var who = route(q), flip = Math.random() < .5;   // which draft the judge sees as A
      var out = el('div', { style: { display: 'flex', 'flex-direction': 'column', gap: '16px' } });
      var st = el('div', { class: 'st2', text: 'Writing your cards' }), bar = el('i'), first = el('div', { class: 'peekc' });
      var box = el('div', { class: 'racer one blk' }, [el('h4', null, [el('span', { class: 'who', html: ic('sparkle') }), el('span', { text: shown })]),
        st, el('div', { class: 'bar2' }, [bar]), first]);
      out.appendChild(box);
      p.body.appendChild(out);
      var cancelled = false, t0 = Date.now(), steps = BOOKQ.test(q) ? 200 : who.length > 1 ? 150 : 110;
      var tick = setInterval(function () { var f = (Date.now() - t0) / 1000 / steps; bar.style.width = (94 * (1 - Math.exp(-2.2 * f))) + '%'; }, 200);
      p.dock.appendChild(el('button', { class: 'bb', type: 'button', html: ic('close') + 'Cancel', onclick: function () { cancelled = true; clearInterval(tick); tap(); p.close(); } }));
      var drafts = {}, raw = {}, errs = [], job = (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).replace(/[^a-z0-9]/g, '');
      var opt = { stop: function () { return cancelled; } }, lk = false;
      Promise.all(who.map(function (w) {
        return call({ op: 'draft', who: w, request: q, count: n, job: job }, false, opt).then(function (r) {
          drafts[w] = r.set; raw[w] = r.draft || r.set;
          if (!first.children.length && !cancelled) {
            first.appendChild(el('b', { text: 'First cards' }));
            r.set.cards.slice(0, 3).forEach(function (c) { first.appendChild(el('span', { text: c.front })); });
            Kit.sfx('pop');
          }
        }, function (e) { drafts[w] = null; errs.push(e.message); if (e.why === 'locked') lk = true; });
      })).then(function () {
        if (cancelled) return;
        var got = who.filter(function (w) { return drafts[w]; });
        if (!got.length && lk && window.AIPass) {   // the OK ran out: back to the request, and ask again
          clearInterval(tick); out.remove(); form.style.display = ''; p.dock.innerHTML = ''; p.dock.appendChild(goB); AIPass.lost('cards'); return;
        }
        if (!got.length) { clearInterval(tick); fail(errs[0]); return; }
        st.textContent = BOOKQ.test(q) ? 'Checking every card against the books' : who.length < 2 ? 'Checking that every picture shows the right answer' :
          DRILLQ.test(q) ? 'Working every problem out again' : 'Looking up every fact and keeping the best cards';
        // every set is checked by the judge, even when only one draft came back (a set of pictures, or a draft that failed)
        var a = got.length < 2 ? raw[got[0]] : flip ? raw.openai : raw.claude, b = got.length < 2 ? null : flip ? raw.claude : raw.openai;
        return call({ op: 'judge', request: q, count: n, drafts: { a: a, b: b }, job: job }, false, opt).then(function (r) {
          if (!cancelled) finish(r.set);
        }, function () {
          if (cancelled) return;
          finish(got.length < 2 ? drafts[got[0]] : drafts.claude.cards.length >= drafts.openai.cards.length ? drafts.claude : drafts.openai);
        });
      });
      function finish(set) { clearInterval(tick); bar.style.width = '100%'; result(shown, set); }
      function fail(msg) {
        box.classList.add('bad'); st.textContent = 'The cards could not be made';
        out.appendChild(el('div', { class: 'err blk', text: msg || 'The AI maker could not make the cards just now. Try again in a minute.' }));
        p.dock.innerHTML = '';
        p.dock.appendChild(el('button', { class: 'bb a', type: 'button', html: ic('undo') + 'Try again', onclick: function () { out.remove(); form.style.display = ''; p.dock.innerHTML = ''; p.dock.appendChild(goB); } }));
        Kit.sfx('bad');
      }
    }
    function result(q, set) {
      p.body.innerHTML = '';
      p.body.appendChild(el('div', { class: 'ph' }, [el('h3', { text: target ? 'Here are the new cards' : 'Here is the set' }),
        el('button', { class: 'bb sm ic', type: 'button', 'aria-label': 'Close', html: ic('close'), onclick: function () { tap(); p.close(); } })]));
      var title = el('input', { class: 'inp title', value: set.title, maxlength: '80' });
      var gr = null, save = el('button', { class: 'bb a', type: 'button' });
      if (!target) p.body.appendChild(el('div', { class: 'fld' }, [el('label', { text: 'Title' }), title]));
      var had = {}; if (target) target.cards.forEach(function (c) { had[String(c.f).trim().toLowerCase()] = 1; });
      var list = el('div', { class: 'peek' }), cards = norm(set.cards).filter(function (c) { var k = String(c.f).trim().toLowerCase(); if (had[k]) return false; had[k] = 1; return true; });
      function drawList() {
        list.innerHTML = '';
        gr = cards.some(function (c) { return c.k === 'book'; }) ? ['Missed', 'Title only', 'Both'] : null;
        cards.forEach(function (c) {
          var e = c.k === 'el' && K.el(c.f);
          list.appendChild(el('div', { class: 'pk' + (c.nx ? ' out' : '') }, [
            c.g && K.figure(c.g) ? el('div', { class: 'pkimg fig', html: K.figure(c.g) }) : c.p ? el('div', { class: 'pkimg' + (c.u ? '' : c.nx ? ' none' : ' wait'), html: c.u ? '<img alt="" referrerpolicy="no-referrer" src="' + esc(c.u) + '">' : '' }) : null,
            e ? el('div', { class: 'pkel', html: K.tile(e) }) : el('b', { html: md(c.f) }),
            el('span', { html: md(c.b) + (c.k === 'book' && c.bk && c.bk.a ? ', ' + esc(c.bk.a) : '') }),
            c.n ? el('span', { class: 'pkn', html: md(c.n) }) : null,
            c.nx ? el('span', { class: 'pkn', text: 'No picture was found, so this card is left out.' }) : null,
            (c.t || []).length ? el('span', { style: { 'font-weight': '800', opacity: '.55', 'font-size': '.74rem' }, text: c.t.join(', ') }) : null
          ]));
        });
        save.innerHTML = ic('check') + (target ? 'Add ' + plural(keep().length, 'card') + ' to the set' : 'Save ' + plural(keep().length, 'card'));
        var want = cards.filter(function (c) { return c.p && !c.u && !c.nx; });
        if (want.length) K.pictures(want).then(function () { if (list.isConnected) drawList(); });
      }
      function keep() { return cards.filter(function (c) { return !c.nx; }); }
      drawList();
      if (set.needs && set.needs.length) p.body.appendChild(el('div', { class: 'err blk', style: { background: '#fff4cf', color: '#1b1636' },
        text: 'The AI didn’t know ' + listSay(set.needs) + ' well enough to write questions it could stand behind, so there are no cards for ' +
          (set.needs.length > 1 ? 'them' : 'it') + '. You can add those cards yourself with Edit cards.' }));
      if (cards.some(function (c) { return c.k === 'book'; })) p.body.appendChild(el('div', { class: 'hint',
        text: 'The AI can’t open the books, so a quote, page or chapter is only kept when it was sure of it. Each card with a quote has a link to find the passage in the book, so you can check it.' }));
      p.body.appendChild(list);
      p.dock.innerHTML = '';
      save.addEventListener('click', function () {
        if (target) {
          var add = keep(); if (!add.length) { p.close(); return; }
          add.forEach(function (c) { target.cards.push(c); });
          if (gr && !target.gr) target.gr = gr;
          saveSet(target); Kit.sfx('win'); Kit.haptic('success'); Kit.confetti(); p.close();
          Kit.toast(plural(add.length, 'new card') + ' added to ' + target.title);
          show('set', target.id); return;
        }
        var s = newSet(title.value.trim() || set.title, keep(), { src: 'ai', gr: gr || undefined, ai: { q: q.slice(0, 300) } });
        saveSet(s); Kit.sfx('win'); Kit.haptic('success'); Kit.confetti(); p.close(); go('set', s.id);
      });
      p.dock.appendChild(save);
      Kit.sfx('sparkle'); Kit.haptic('success');
    }
  }
  // Which AI writes a set. A request that is mostly pictures (a picture on each card) goes to ChatGPT alone; anything
  // else goes to both, and the better cards of the two are kept.
  // a Battle of the Books request is looked up on the web and cross-checked, which takes a few minutes (the function's isBook)
  var BOOKQ = /battle of the books|\bin which book\b|\bwhich book\b.*\b(quote|page)/i;
  // math and spelling drills, only for what the progress bar says while the judge works them out again
  var DRILLQ = /\b(math|arithmetic|multiplication|addition|subtraction|division|times tables?|fractions?|decimals?|equations?|spelling|spell)\b/i;
  function route(q) {
    return /\b(pictures?|photos?|images?|identify|recogni[sz]e|what (does|do) .* look like|flags?|landmarks?|maps? of)\b/i.test(q) ? ['openai'] : ['claude', 'openai'];
  }
  // the AI's cards ({front, back, tags, note, pic, kind, author, page, quote}) as the app's cards
  function listSay(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (a.length > 2 ? ',' : '') + ' and ' + a[a.length - 1]; }
  function norm(list) {
    return (list || []).map(function (c) {
      var o = { f: c.front || '', b: c.back || '', t: c.tags || [], src: c.src };
      if (c.note) o.n = c.note;
      if (c.pic) o.p = c.pic;
      if (c.svg) o.g = c.svg;   // a drawing of the problem (K.figure cleans it before it is drawn)
      if (c.kind === 'element') {
        var e = K.el(c.front) || K.el(c.back) || K.el(c.el);
        if (e) { o.k = 'el'; o.f = e.sym; o.b = e.name; o.t = o.t.length ? o.t : [K.CAT[e.cat][0]]; delete o.p; }
      }
      if (c.kind === 'book') {
        o.k = 'book'; o.bk = {};
        [['author', 'a'], ['say', 'say'], ['quote', 'q'], ['context', 'cx'], ['page', 'pg'], ['chapter', 'ch'], ['edition', 'ed'], ['source', 'src']]
          .forEach(function (x) { if (c[x[0]] != null && c[x[0]] !== '') o.bk[x[1]] = String(c[x[0]]); });
        if (c.checked) o.bk.vf = 1;   // the quote and page were found on a page or given alike by both AIs
      }
      var m = mkCard(o); m.src = c.src; return m;
    });
  }
  // A request to make cards can take minutes. If the connection drops on the way (the iPad sleeps, the app is put away,
  // the network blinks) the same request is sent again with the same job, and the AI maker answers it from where it kept
  // the work it went on doing, so nothing is lost or paid for twice. opt.stop() says the player cancelled.
  function call(body, again, opt) {
    opt = opt || {};
    var acct = FGHSync.acctKey(), tries = opt.tries || 0;
    return (FGHSync.idToken ? FGHSync.idToken(!!again) : Promise.resolve(null)).catch(function (e) {
      console.warn('[flashcards] no Google sign-in token', e); return null;
    }).then(function (tok) {
      body.acct = acct; if (tok) body.idToken = tok; else { delete body.idToken; if (window.AIPass) body.dev = AIPass.dev(); }
      return fetch(localStorage.getItem('flashcards_ai_url') || AI_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        var code = j.status || r.status;   // a long answer is sent as 200 from the start, with its own status inside
        if (code === 401 && !again && /^g:/.test(acct)) { console.warn('[flashcards] sign-in refused, trying a fresh token', j.why); return call(body, true, opt); }
        if (!r.ok || j.error || (!j.set && typeof j.text !== 'string')) {
          if (code === 401) console.warn('[flashcards] sign-in refused', j.why);
          throw Object.assign(new Error(j.error || (code === 404 ? 'The AI maker is not set up yet.' : 'The AI maker did not answer (' + code + ').')), { why: j.why });
        }
        return j;
      });
    }, function (e) {
      if (e && e.message && !/fetch|network|load/i.test(e.message)) throw e;
      if (body.job && tries < 5 && !(opt.stop && opt.stop())) {
        console.warn('[flashcards] the connection dropped, asking again', e && e.message);
        return backOn(tries).then(function () {
          if (opt.stop && opt.stop()) throw new Error('Cancelled');
          return call(body, again, { stop: opt.stop, tries: tries + 1 });
        });
      }
      throw new Error('The AI maker could not be reached. Check that this device is online, then try again.');
    });
  }
  // wait a moment, and while the page is put away wait for it to come back first
  function backOn(n) {
    return new Promise(function (res) {
      function go() { setTimeout(res, [1500, 3000, 5000, 8000, 12000][n] || 12000); }
      if (!document.hidden) { go(); return; }
      document.addEventListener('visibilitychange', function v() { if (!document.hidden) { document.removeEventListener('visibilitychange', v); go(); } });
    });
  }

  // ── Sample sets ────────────────────────────────────────────────────────────
  function samples(which) {
    var sp = [
      ['We had a great time at the ____ yesterday.', 'beach', 'Tier 1'], ['Please ____ your hands before dinner.', 'wash', 'Tier 1'],
      ['The ____ is shining today.', 'sun', 'Tier 1'], ['I can ____ the music from here.', 'hear', 'Tier 1'],
      ['Her ____ lives next door.', 'friend', 'Tier 2'], ['We ____ the bus to school.', 'caught', 'Tier 2'],
      ['That was a ____ surprise!', 'pleasant', 'Tier 2'], ['The ____ is on page ten.', 'answer', 'Tier 2'],
      ['It is ____ to bring water on a hike.', 'necessary', 'Tier 3'], ['He was ____ by the loud noise.', 'embarrassed', 'Tier 3'],
      ['The ____ is good at solving problems.', 'committee', 'Tier 3'], ['We will ____ your order shortly.', 'acknowledge', 'Tier 3']
    ];
    var es = [['cat', 'gato', 'Animals'], ['dog', 'perro', 'Animals'], ['bird', 'pájaro', 'Animals'], ['horse', 'caballo', 'Animals'],
      ['red', 'rojo', 'Colors'], ['blue', 'azul', 'Colors'], ['green', 'verde', 'Colors'], ['yellow', 'amarillo', 'Colors'],
      ['bread', 'pan', 'Food'], ['cheese', 'queso', 'Food'], ['apple', 'manzana', 'Food'], ['water', 'agua', 'Food']];
    var made = which === 1
      ? newSet('Spanish basics', es.map(function (x) { return { f: x[0], b: x[1], t: [x[2]] }; }), { src: 'sample', rid: 'Spanish basics', col: { p: 'tomato' }, shuf: 1 })
      : newSet('Spelling, 5th grade', sp.map(function (x) { return { f: x[0], b: x[1], t: [x[2]] }; }), { src: 'sample', rid: 'Spelling, 5th grade', col: { p: 'grape' } });
    saveSet(made); return made;
  }

  // ── The game bar ───────────────────────────────────────────────────────────
  Kit.init({
    id: 'flashcards',
    menu: [
      { icon: 'plus', label: 'New set', onClick: function () { openImport(null); } },
      { icon: 'sparkle', label: 'Make a set with AI', onClick: function () { openAI(); } },
      { icon: 'cards', label: 'All sets', onClick: function () { closePanes(); go('lib', null); } }
    ],
    rules:
      '<p class="goal">Make sets of cards for anything you want to learn, then study them one at a time or all laid out on a table.</p>' +
      '<h3>Make a set</h3><ul><li><b>New set</b> takes a title and a list. Paste or type a front and back on each line, like <b>cat :: gato</b>, or open a .txt, .md or .csv file.</li>' +
      '<li>A heading like <b>## Tier 1</b> puts every card under it in that group, and <b>#tag</b> at the end of a line adds a tag.</li>' +
      '<li><b>Make with AI</b> writes a set from what you ask for and checks every card before you see it.</li></ul>' +
      '<h3>Pick the cards</h3><ul><li>Each group and tag in a set is a filter. Tap a few to study only those cards, or tap All.</li><li>Star a card to find it again under Starred. Missed last time holds the cards you swiped left in your last round.</li></ul>' +
      '<h3>Swipe</h3><ul><li>Tap the card to turn it over. Swipe right, or tap Got it, when you knew it. Swipe left, or tap Again, when you didn’t.</li>' +
      '<li>With Missed cards come back on, a card you missed comes round again a few cards later until you know it.</li><li>On a keyboard, the arrow keys swipe and the space bar turns the card.</li></ul>' +
      '<h3>Table</h3><ul><li>Every card lies on the table at once. Tap a card to turn it over.</li><li>Hold a card, then drag it to move it. With a mouse, just drag. The table keeps your order.</li><li>Shuffle, Sort and Turn all over are at the top, with S, M and L for the size of the cards.</li></ul>' +
      '<h3>Spelling bee words</h3><ul><li>Ready-made has every word of the 2026-2027 school study list, grouped as One Bee, Two Bee and Three Bee. Each card shows how the word is said, where it came from, what it means and a sentence with the word left out.</li>' +
      '<li>The word is said aloud as each card comes up. Tap the speaker to hear it again.</li>' +
      '<li>Hold the Hold to spell button and say each letter, then let go. A spelling that’s right counts as Got it. A wrong one turns the card over and shows the letters that were off. You need to be signed in, since the letters are heard by the AI.</li>' +
      '<li>You can also spell it on paper and turn the card over to check.</li></ul>' +
      '<h3>Colors</h3><ul><li>Tap the square beside a set’s title to pick its colors, or mix your own.</li></ul>'
  });

  // a set changed on another device: draw again where we are (not mid-round)
  window.addEventListener('fghsync:updated', function () { if (view === 'lib' || view === 'set') show(view, cur && cur.id); });

  // the demo (games/demos/flashcards.js): the Spanish sample set, open
  if (window.__KIT_DEMO) window.__fc = { get: function () { return { view: view, cur: cur, S: S }; }, open: function () { var s = samples(1); s.shuf = 0; saveSet(s); go('set', s.id, true); } };

  var st = history.state || {};
  if (st.fcv && st.id && getSet(st.id) && (st.fcv === 'set')) show('set', st.id); else go('lib', null, true);
})();
