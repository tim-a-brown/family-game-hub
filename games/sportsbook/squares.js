// Squares: a football squares board on an NFL game (the Sportsbook's third view). Ten numbers for each team, a name in
// each square, and every square's chance of holding the last digits of the score at halftime and at the end.
//
// The chances come from what really happened next: every NFL game since 2015 (nfl-scores.js, made by
// scripts/nfl-squares-data.py) is put at the same moment on the clock, and what each side went on to score is added to the
// score now. Games whose lead was closer to this one's count for more (odds(), below).
//
// A board: {id, gid, t, a, h (the teams: {id, abbr, nick, color, logo}), top: 'a'|'h' (whose numbers run across the top),
// x: ten digits across (null until drawn), y: ten down the side, n: {square 0-99: name}, r: {h: [away, home] at the half,
// f: at the end}, me: the name whose squares are yours}. Boards are kept in sb_squares, which follows the PIN.
// A link ending #sq=<code> adds a board (the part after # never leaves the browser). The code is base64url of a
// deflate-raw JSON list: [id, start time in minutes, away team id, home team id, top, digits across, digits down, me,
// the hundred names joined by |]; the teams' names and logos come from the game.
(function () {
  'use strict';
  var KEY = 'sb_squares', SEL = 'sb_sqsel_dev';

  // ── The odds ──────────────────────────────────────────────────────────────
  var PTS = [1, 2, 3, 6, 7, 8], G = null;
  function decode() {
    if (G) return G;
    var D = window.NFL_SCORES; if (!D) return [];
    var ix = {}, B = D.al.length; for (var i = 0; i < B; i++) ix[D.al[i]] = i;
    G = D.g.split('|').map(function (s) {
      var ot = s[0] === '~', e = [], h = [0, 0], f = [0, 0];
      for (var k = ot ? 1 : 0; k < s.length; k += 2) {
        var v = ix[s[k]] * B + ix[s[k + 1]], slot = Math.floor(v / 12), side = Math.floor(v % 12 / 6), p = PTS[v % 6];
        // seconds of regulation left (below zero: seconds of overtime played)
        var t = slot > 360 ? -((slot - 361) * 10 + 5) : slot === 180 ? 1800 : slot > 180 ? slot * 10 - 5 : slot * 10 + 5;
        e.push([t, side, p]); f[side] += p; if (t >= 1800) h[side] += p;
      }
      return { ot: ot, e: e, h: h, f: f };
    });
    return G;
  }
  // T: seconds of regulation left (below zero in overtime); a, h: the score now; end: 'h' the half, 'f' the end.
  // Returns 100 chances, away digit * 10 + home digit.
  function odds(T, a, h, end) {
    var L = decode(), lead = a - h, near = new Float64Array(100), wide = new Float64Array(100), all = new Float64Array(100), S = 0, W = 0, N = 0;
    // How fast a game counts for less as its lead differs: early on any game says something, late only the same lead does.
    // (These were chosen by hiding each game in turn and seeing which settings called its score best.)
    var bw = end === 'h' ? 8 : T >= 1200 ? 5 : T <= 900 ? .4 : .4 + (T - 900) / 300 * 4.6, m = end === 'f' && T < 200 ? 30 : 80;
    for (var i = 0; i < L.length; i++) {
      var g = L[i]; if (T <= 0 && !g.ot) continue;   // (overtime: only games that went there)
      var sa = 0, sh = 0;
      for (var k = 0; k < g.e.length && g.e[k][0] >= T; k++) { if (g.e[k][1]) sh += g.e[k][2]; else sa += g.e[k][2]; }
      var F = g[end], da = (F[0] - sa) % 10, dh = (F[1] - sh) % 10;
      // (each past game counts both ways round: the side ahead there stands for the side ahead here)
      for (var z = 0; z < 2; z++) {
        var d = Math.abs((z ? sh - sa : sa - sh) - lead), c = z ? dh * 10 + da : da * 10 + dh, w = Math.exp(-d / bw), v = Math.exp(-d / 6);
        near[c] += w; S += w; wide[c] += v; W += v; all[c]++; N++;
      }
    }
    var out = new Array(100);
    for (var x = 0; x < 100; x++) {
      var p = N ? (near[x] + m * (.97 * wide[x] / W + .03 * all[x] / N)) / (S + m) : .01;
      out[((a + Math.floor(x / 10)) % 10) * 10 + (h + x % 10) % 10] = p;
    }
    return out;
  }
  function sure(s) { var o = new Array(100).fill(0); o[(s[0] % 10) * 10 + s[1] % 10] = 1; return o; }
  // where a game stands: {T, a, h, half: the halftime score once it's in, fin: the final score}
  function standing(g, r) {
    r = r || {};
    if (!g || g.state === 'pre' || g.void) return { T: 3600, a: 0, h: 0, half: r.h, fin: r.f, on: false };
    var a = g.away.score || 0, h = g.home.score || 0, per = g.per || 1, half = r.h, T;
    if (g.half2) half = g.half2;
    if (g.state === 'post') return { T: 0, a: a, h: h, half: half, fin: [a, h], on: false };
    if (/HALFTIME/.test(g.sname)) { T = 1800; half = [a, h]; }
    else T = per > 4 ? -((per - 5) * 900 + Math.max(1, (g.post ? 900 : 600) - (g.clk || 0))) : (4 - per) * 900 + (g.clk || 0);
    if (T >= 1800 && !/HALFTIME/.test(g.sname)) half = null;
    return { T: T, a: a, h: h, half: half, fin: null, on: true };
  }
  function boardOdds(st) {
    return { h: st.half ? sure(st.half) : st.fin || st.T < 1800 ? null : odds(Math.max(1801, st.T), st.a, st.h, 'h'), f: st.fin ? sure(st.fin) : odds(st.T, st.a, st.h, 'f') };
  }

  // ── The view ──────────────────────────────────────────────────────────────
  function make(C) {
    var el = C.el, boards = C.lsGet(KEY, []); if (!Array.isArray(boards)) boards = [];
    var sel = C.lsGet(SEL, null), when = null, at = null, who = null, edit = null, more = false, host = null;
    function save() { C.lsSet(KEY, boards); }
    function cur() { return boards.filter(function (b) { return b.id === sel; })[0] || boards[0] || null; }
    function choose(id) { sel = id; when = at = who = edit = null; more = false; try { localStorage.setItem(SEL, JSON.stringify(id)); } catch (e) {} }
    function game(b) {
      if (C.GAMES[b.gid]) return C.GAMES[b.gid];
      // (a board from a link may not know ESPN's number for its game: the same two teams within a day and a half)
      for (var k in C.GAMES) { var g = C.GAMES[k]; if (g.lg === 'nfl' && g.away.id === b.a.id && g.home.id === b.h.id && Math.abs(g.t - b.t) < 36 * 3600e3) { b.gid = g.id; b.t = g.t; b.a = tm(g.away); b.h = tm(g.home); save(); return g; } }
      return null;
    }
    function tm(x) { return { id: x.id, abbr: x.abbr, nick: x.nick || x.short || x.abbr, color: x.color, logo: x.logo }; }
    function drawn(b) { return full(b.x) && full(b.y); }
    function full(l) { return l.every(function (d) { return d != null; }); }
    function pct(p) { return p >= .9995 ? '100' : p >= .0995 ? String(Math.round(p * 100)) : p < .0005 ? '0' : (p * 100).toFixed(1); }
    // a name in the room a phone's square has: as it is when short, else initials, else its first letters
    function brief(n) {
      if (n.length <= 6) return n;
      var w = n.split(/[^\p{L}\p{N}']+/u).filter(function (x) { return x && !/^(and|the|from)$/i.test(x); });
      return w.length > 1 ? w.slice(0, 3).map(function (x) { return x[0].toUpperCase(); }).join('') : n.slice(0, 5);
    }
    // the heat map's color: 0 (the least likely) red, through yellow, to 1 (the likeliest) green
    function heat(t) { t = Math.max(0, Math.min(1, t)); return 'hsl(' + Math.round(t * 134) + ' ' + Math.round(78 - t * 16) + '% ' + Math.round(t < .5 ? 60 - t * 8 : 56 - (t - .5) * 16) + '%)'; }
    // the square's chance: c is its place on the board (row * 10 + column)
    function chance(b, o, c) { var x = b.x[c % 10], y = b.y[Math.floor(c / 10)]; return o ? (b.top === 'a' ? o[x * 10 + y] : o[y * 10 + x]) : null; }
    function holds(b, s) { var x = (b.top === 'a' ? s[0] : s[1]) % 10, y = (b.top === 'a' ? s[1] : s[0]) % 10; return b.y.indexOf(y) * 10 + b.x.indexOf(x); }
    function keep(b, st) {   // the halftime and final scores, kept with the board once they're in
      var r = b.r || {}, was = JSON.stringify(r);
      if (st.half) r.h = st.half; if (st.fin) r.f = st.fin;
      if (JSON.stringify(r) !== was) { b.r = r; save(); }
    }

    function refresh() {
      var b = cur(), jobs = [C.loadLeague('nfl')];
      return Promise.all(jobs).then(function () { if (b && !game(b) && !(b.r && b.r.f)) return C.loadRange('nfl', [C.ymdET(b.t)]); }).catch(function () {});
    }
    function paint(body) {
      host = body; body.innerHTML = '';
      var b = cur(), root = el('div', { class: 'sq' }); body.appendChild(root);
      if (b) game(b);   // (a linked board learns its teams from its game)
      if (!b) { root.appendChild(empty()); return; }
      root.appendChild(chips(b));
      if (!drawn(b) && !edit) edit = { k: 'x', i: Math.max(0, b.x.indexOf(null)) };
      if (edit) paintEdit(root, b); else paintBoard(root, b);
    }
    function again() { if (host && host.isConnected) { var y = window.scrollY, z = host.scrollTop; paint(host); window.scrollTo(0, y); host.scrollTop = z; } }

    function empty() {
      var mini = el('div', { class: 'sq-mini', 'aria-hidden': 'true' });
      for (var i = 0; i < 25; i++) mini.appendChild(el('i'));
      return el('div', { class: 'sb-empty' }, [mini, el('h3', { text: 'Squares' }), el('p', { text: 'Put your board on a real game and see every square’s chances as the score changes.' }),
        el('button', { type: 'button', class: 'btn btn-primary', text: 'Start a board', onclick: pickGame })]);
    }
    function chips(b) {
      var row = el('div', { class: 'sb-tabs sq-tabs' });
      boards.forEach(function (x) { row.appendChild(el('button', { type: 'button', class: 'chip' + (x === b ? ' on' : ''), text: x.a.nick + ' at ' + x.h.nick, onclick: function () { if (x === b) return; choose(x.id); Kit.sfx('tap'); again(); refresh().then(again); } })); });
      row.appendChild(el('button', { type: 'button', class: 'chip', 'aria-label': 'New board', html: Kit.icon('plus'), onclick: pickGame }));
      return row;
    }
    function pickGame() {
      var box = el('div', { class: 'sq-pg' }, [el('p', { class: 'muted', text: 'Loading games…' })]);
      var sh = Kit.sheet({ title: 'Which game?', node: box });
      C.loadLeague('nfl').then(function (B) {
        box.innerHTML = '';
        var list = (B.games || []).map(function (g) { return C.GAMES[g.id] || g; }).filter(function (g) { return !g.void; }).sort(function (a, b) { var o = { in: 0, pre: 1, post: 2 }; return o[a.state] - o[b.state] || a.t - b.t; });
        if (!list.length) box.appendChild(el('p', { class: 'muted', text: 'No NFL games are on the board right now.' }));
        list.forEach(function (g) {
          box.appendChild(el('button', { type: 'button', class: 'sq-g', onclick: function () {
            var b = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), gid: g.id, t: g.t, a: tm(g.away), h: tm(g.home), top: 'a', x: new Array(10).fill(null), y: new Array(10).fill(null), n: {} };
            boards.unshift(b); save(); choose(b.id); sh.close(); again();
          } }, [C.logoEl(g.away), el('b', { text: g.away.nick || g.away.short }), el('span', { class: 'at', text: 'at' }), C.logoEl(g.home), el('b', { text: g.home.nick || g.home.short }),
            el('small', { text: g.state === 'in' ? 'Live' : g.state === 'post' ? 'Final' : C.shortDay(g.t) })]));
        });
      }).catch(function () { box.innerHTML = ''; box.appendChild(el('p', { class: 'muted', text: 'Can’t load the games right now.' })); });
    }

    // the score, laid out as the board is: the team across the top, the clock, the team down the side
    function scoreEl(b, st, g) {
      function side(k) { var t = b[k], s = k === 'a' ? st.a : st.h; if (st.fin) s = st.fin[k === 'a' ? 0 : 1];
        return el('div', { class: 'sq-t ' + (k === b.top ? 'top' : 'side') }, [C.logoEl(t), el('b', { text: t.nick }), st.on || st.fin ? el('strong', { text: String(s) }) : null]); }
      var mid = el('div', { class: 'sq-ck' });
      if (st.on) { mid.appendChild(el('span', { class: 'live', text: 'Live' })); mid.appendChild(el('span', { text: g.detail })); }
      else mid.appendChild(el('span', { text: st.fin ? 'Final' : g && g.void ? 'Postponed' : C.shortDay(b.t) }));
      return el('div', { class: 'sq-sc' }, [side(b.top), mid, side(b.top === 'a' ? 'h' : 'a')]);
    }
    // the grid itself; cell(c, button) fills a square, head(k, i, button) a number
    function gridEl(b, head, cell) {
      var top = b[b.top], left = b[b.top === 'a' ? 'h' : 'a'];
      function band(t, cls) { return el('div', { class: 'sq-band ' + cls, style: { background: t.color, color: C.inkFor(t.color) } }, [el('span', { text: t.nick })]); }
      function num(k, i, t) { var v = b[k][i], x = el('button', { type: 'button', class: 'sq-n', style: { background: t.color, color: C.inkFor(t.color) }, text: v == null ? '' : String(v) }); head(k, i, x); return x; }
      var box = el('div', { class: 'sq-grid' }, [el('span', { class: 'sq-c0' }), band(top, 'across'), band(left, 'down')]);
      for (var i = 0; i < 10; i++) box.appendChild(num('x', i, top));
      for (var r = 0; r < 10; r++) {
        box.appendChild(num('y', r, left));
        for (var c = 0; c < 10; c++) { var q = el('button', { type: 'button', class: 'sq-s' }); cell(r * 10 + c, q); box.appendChild(q); }
      }
      return el('div', { class: 'sq-gw' }, [box]);
    }

    function paintBoard(root, b) {
      var g = game(b), st = standing(g, b.r), O = boardOdds(st); keep(b, st);
      var per = when || (st.half ? 'f' : 'h'), o = O[per], done = per === 'h' ? st.half : st.fin;
      var now = done ? holds(b, done) : st.on ? holds(b, [st.a, st.h]) : -1;
      var list = []; for (var c = 0; c < 100; c++) list.push(chance(b, o, c));
      var top = Math.max.apply(null, list.map(function (p) { return p || 0; })) || 1;
      // (nothing tapped yet: the square the score is on now, or the likeliest)
      // (yours, once you've starred your name)
      var W = who != null ? who : at == null && b.me && Object.keys(b.n).some(function (k) { return b.n[k] === b.me; }) ? b.me : null;
      var picked = at != null ? at : W != null ? -1 : now >= 0 ? now : list.indexOf(top);

      var left = el('div', { class: 'sq-in' }), right = el('div', { class: 'sq-r' });
      left.appendChild(scoreEl(b, st, g));
      var seg = el('div', { class: 'seg sq-per' });
      [['h', 'Halftime', st.half], ['f', 'Final', st.fin]].forEach(function (p) {
        var s = p[2] && (b.top === 'a' ? p[2][0] + ' to ' + p[2][1] : p[2][1] + ' to ' + p[2][0]);
        seg.appendChild(el('button', { type: 'button', class: (per === p[0] ? 'on' : '') + (s ? ' k-two' : ''), 'aria-pressed': per === p[0] ? 'true' : 'false', onclick: function () { when = p[0]; at = who = null; Kit.sfx('tap'); again(); } }, [el('span', { text: p[1] }), s ? el('small', { text: s }) : null]));
      });
      left.appendChild(seg);
      left.appendChild(gridEl(b, function (k, i, x) {
        x.tabIndex = -1; if (now >= 0 && (k === 'x' ? now % 10 : Math.floor(now / 10)) === i) x.classList.add('now');
      }, function (c, q) {
        var p = list[c], n = b.n[c] || '';
        if (p != null && !done) { q.classList.add('ht'); if (c !== now) q.style.background = heat(Math.sqrt(p / top)); }
        if (c === now) q.classList.add('now'); if (c === picked || (W && n === W && W !== b.me)) q.classList.add('on'); if (n && n === b.me) q.classList.add('me'); if (!n) q.classList.add('open'); if (done && c !== now) q.classList.add('out');
        q.appendChild(el('b', { class: p == null ? 'nil' : '', text: p == null ? '' : done ? '' : pct(p) }));
        if (n && n === b.me) q.appendChild(el('span', { class: 'sr', html: Kit.icon('star') }));
        if (n) { q.appendChild(el('i', { class: 'br', text: brief(n) })); q.appendChild(el('i', { class: 'fu' + (/[^\s]{9}/.test(n) ? ' lw' : ''), text: n })); }
        q.setAttribute('aria-label', b[b.top].nick + ' ' + b.x[c % 10] + ', ' + b[b.top === 'a' ? 'h' : 'a'].nick + ' ' + b.y[Math.floor(c / 10)] + (n ? ', ' + n : '') + (p == null ? '' : ', ' + pct(p) + '%'));
        q.onclick = function () { at = c; who = null; Kit.sfx('tap'); again(); };
      }));

      // the chosen square (or every square a person has): both chances side by side
      var mine = []; if (W) for (var z = 0; z < 100; z++) if (b.n[z] === W) mine.push(z);
      var cells = W ? mine : [picked], nm = W || b.n[picked] || '';
      function sum(o2) { return o2 ? cells.reduce(function (a, c2) { return a + chance(b, o2, c2); }, 0) : null; }
      function stat(label, v, isDone) { return el('div', { class: 'st' }, [el('small', { text: label }), v == null ? el('b', { text: '–' }) : isDone ? el('b', { class: v ? 'won' : 'lost', html: Kit.icon(v ? 'check' : 'close') }) : el('b', { text: pct(v) + '%' })]); }
      var tag = W ? el('small', { text: mine.length === 1 ? '1 square' : mine.length + ' squares' })
        : el('span', { class: 'sq-dd' }, [el('i', { style: { background: b[b.top].color, color: C.inkFor(b[b.top].color) }, text: b[b.top].abbr + ' ' + b.x[picked % 10] }), el('i', { style: { background: b[b.top === 'a' ? 'h' : 'a'].color, color: C.inkFor(b[b.top === 'a' ? 'h' : 'a'].color) }, text: b[b.top === 'a' ? 'h' : 'a'].abbr + ' ' + b.y[Math.floor(picked / 10)] })]);
      left.appendChild(el('div', { class: 'sq-pk' + (picked === now && !W ? ' now' : '') + (nm ? '' : ' un') }, [nm ? el('button', { type: 'button', class: 'sq-me' + (nm === b.me ? ' on' : ''), 'aria-pressed': nm === b.me ? 'true' : 'false', 'aria-label': 'These are my squares', html: Kit.icon('star'), onclick: function () { if (b.me === nm) delete b.me; else b.me = nm; who = b.me ? null : nm; at = null; save(); Kit.sfx('pop'); Kit.haptic('light'); again(); } }) : null, el('div', { class: 'nm2' }, [el('b', { class: nm ? '' : 'none', text: nm || 'Open square' }), tag]), stat('Halftime', sum(O.h), !!st.half), stat('Final', sum(O.f), !!st.fin)]));

      // everyone, by their chance of taking this one
      var by = {}; Object.keys(b.n).forEach(function (k) { var n = b.n[k]; by[n] = by[n] || { n: n, p: 0, k: 0 }; by[n].p += list[k] || 0; by[n].k++; });
      var ppl = Object.keys(by).map(function (k) { return by[k]; }).sort(function (x, y) { return y.p - x.p || x.n.localeCompare(y.n); });
      if (ppl.length && o && !done) {
        var best = ppl[0].p || 1, box = el('div', { class: 'sq-ppl' });
        ppl.filter(function (x, i) { return more || i < 8 || x.n === b.me; }).forEach(function (x) {
          box.appendChild(el('button', { type: 'button', class: 'sq-p' + (W === x.n ? ' on' : ''), onclick: function () { who = W === x.n ? null : x.n; at = null; Kit.sfx('tap'); again(); } }, [el('span', { class: 'bar', style: { width: Math.max(1, x.p / best * 100) + '%', background: 'color-mix(in srgb,' + heat(Math.sqrt(x.p / best)) + ' 58%,transparent)' } }), el('b', { html: C.esc(x.n) + (x.n === b.me ? Kit.icon('star') : '') }), el('span', { class: 'k', text: x.k > 1 ? String(x.k) : '' }), el('strong', { text: pct(x.p) + '%' })]));
        });
        if (ppl.length > 8) box.appendChild(el('button', { type: 'button', class: 'lbmore', text: more ? 'Show the top 8' : 'Show all ' + ppl.length, onclick: function () { more = !more; again(); } }));
        right.appendChild(box);
      }
      right.appendChild(el('button', { type: 'button', class: 'btn btn-soft btn-sm sq-ed', html: Kit.icon('pencil') + '<span>Edit board</span>', onclick: function () { edit = { k: 'n', i: picked >= 0 ? picked : 0 }; again(); } }));
      left.appendChild(right); root.appendChild(left);
    }

    // Filling the board in, on the board: the lit place takes the next number, or the next name
    function paintEdit(root, b) {
      var E = edit, other = b.top === 'a' ? 'h' : 'a', left = el('div', { class: 'sq-in ed' }), right = el('div', { class: 'sq-r' });
      left.appendChild(el('div', { class: 'sq-sw' }, [
        el('div', { class: 'sq-t top' }, [C.logoEl(b[b.top]), el('span', null, [el('small', { text: 'Across the top' }), el('b', { text: b[b.top].nick })])]),
        el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Swap the teams', html: Kit.icon('swap'), onclick: function () { b.top = other; save(); Kit.sfx('tap'); again(); } }),
        el('div', { class: 'sq-t side' }, [C.logoEl(b[other]), el('span', null, [el('small', { text: 'Down the side' }), el('b', { text: b[other].nick })])])]));
      left.appendChild(gridEl(b, function (k, i, x) {
        if (b[k][i] == null) x.classList.add('blank'); if (E.k === k && E.i === i) x.classList.add('next');
        x.onclick = function () { edit = { k: k, i: i }; again(); };
      }, function (c, q) {
        var n = b.n[c] || ''; if (E.k === 'n' && E.i === c) q.classList.add('next'); if (n) q.classList.add('has');
        if (n) { q.appendChild(el('i', { class: 'br', text: brief(n) })); q.appendChild(el('i', { class: 'fu' + (/[^\s]{9}/.test(n) ? ' lw' : ''), text: n })); }
        q.setAttribute('aria-label', 'Square ' + (c + 1) + (n ? ', ' + n : ''));
        q.onclick = function () { if (!drawn(b)) return; edit = { k: 'n', i: c }; again(); };
      }));
      if (E.k !== 'n') {
        if (photoOk && !Object.keys(b.n).length) {
          var file = el('input', { type: 'file', accept: 'image/*', hidden: '' });
          file.onchange = function () { var f = file.files[0]; file.value = ''; if (f) readPhoto(b, f, ph); };
          var ph = el('button', { type: 'button', class: 'btn btn-primary btn-block sq-ph', html: Kit.icon('camera') + '<span>Fill it in from a photo</span>', onclick: function () { file.click(); } });
          right.appendChild(ph); right.appendChild(file);
        }
        var pad = el('div', { class: 'sq-pad' });
        for (var d = 0; d < 10; d++) (function (d) {
          pad.appendChild(el('button', { type: 'button', class: 'btn btn-soft', text: String(d), disabled: b[E.k].indexOf(d) >= 0 && b[E.k][E.i] !== d ? '' : null, onclick: function () { b[E.k][E.i] = d; save(); Kit.sfx('tap'); step(b); again(); } }));
        })(d);
        right.appendChild(pad);
        right.appendChild(el('div', { class: 'btn-row' }, [
          el('button', { type: 'button', class: 'btn btn-soft btn-sm', html: Kit.icon('undo') + '<span>Clear</span>', onclick: function () { b[E.k] = new Array(10).fill(null); edit = { k: E.k, i: 0 }; save(); again(); } }),
          el('button', { type: 'button', class: 'btn btn-soft btn-sm', html: Kit.icon('shuffle') + '<span>Shuffle</span>', onclick: function () { b.x = draw(); b.y = draw(); edit = { k: 'n', i: 0 }; save(); Kit.sfx('pop'); again(); } })]));
      } else {
        var inp = el('input', { type: 'text', class: 'sq-inp', maxlength: '24', placeholder: 'Name', autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'next', value: b.n[E.i] || '' });
        var put = function (v) { v = v.trim().slice(0, 24); if (v) b.n[E.i] = v; else delete b.n[E.i]; save(); };
        inp.oninput = function () { put(inp.value); };
        inp.onkeydown = function (e) { if (e.key !== 'Enter') return; e.preventDefault(); put(inp.value); edit = { k: 'n', i: (E.i + 1) % 100, f: 1 }; again(); };
        right.appendChild(inp);
        var seen = [], ch = el('div', { class: 'sq-nms' });
        Object.keys(b.n).forEach(function (k) { if (seen.indexOf(b.n[k]) < 0) seen.push(b.n[k]); });
        seen.sort(function (x, y) { return x.localeCompare(y); }).forEach(function (n) { ch.appendChild(el('button', { type: 'button', class: 'chip', text: n, onclick: function () { put(n); edit = { k: 'n', i: (E.i + 1) % 100 }; Kit.sfx('tap'); again(); } })); });
        if (seen.length) right.appendChild(ch);
        if (E.f) setTimeout(function () { inp.focus({ preventScroll: true }); }, 0);
      }
      right.appendChild(el('div', { class: 'btn-row sq-end' }, [
        el('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Delete board', onclick: function () { Kit.confirm('Delete this board?', { ok: 'Delete', danger: true }).then(function (y) { if (!y) return; boards = boards.filter(function (x) { return x !== b; }); save(); choose(boards[0] ? boards[0].id : null); again(); }); } }),
        el('button', { type: 'button', class: 'btn btn-primary', text: 'Done', disabled: drawn(b) ? null : '', onclick: function () { edit = null; at = who = null; again(); } })]));
      left.appendChild(right); root.appendChild(left);
    }
    function step(b) {
      var k = edit.k, i = b[k].indexOf(null); if (i >= 0) { edit = { k: k, i: i }; return; }
      var o = k === 'x' ? 'y' : 'x', j = b[o].indexOf(null); edit = j >= 0 ? { k: o, i: j } : { k: 'n', i: 0 };
    }
    function draw() { var l = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; for (var i = 9; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

    // a photo of the board: made small on this device, read by Claude through the site's own server (functions/index.js,
    // op 'board'), and laid out here to look over. Needs a signed-in account, as every use of AI here does.
    var AI = 'https://us-central1-familygames-da3e5.cloudfunctions.net/flashcardsAi';
    // (the server only answers the owner's Google sign-in; this just keeps the button from showing to anyone else)
    var photoOk = false;
    (function () {
      var g = window.FGHSync && FGHSync.isGoogle && FGHSync.isGoogle() && FGHSync.gmail(); if (!g || !window.crypto || !crypto.subtle) return;
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(g).trim().toLowerCase())).then(function (h) {
        photoOk = Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') === 'b8736d5a5c9be8c59da9e6774384f87d92dfada0e77b86795b402ce390253016';
        if (photoOk && edit) again();
      }).catch(function () {});
    })();
    function readPhoto(b, f, btn) {
      var acct = window.FGHSync && FGHSync.acctKey && FGHSync.acctKey();
      if (!acct) { Kit.toast('Sign in to Game Night to use a photo'); return; }
      btn.disabled = true; btn.querySelector('span').textContent = 'Reading your board…'; btn.classList.add('busy');
      shrink(f).then(function (jpg) {
        return (FGHSync.idToken ? FGHSync.idToken(false) : Promise.resolve(null)).catch(function () { return null; }).then(function (tok) {
          var q = { op: 'board', acct: acct, photo: jpg, away: b.a.nick, home: b.h.nick }; if (tok) q.idToken = tok;
          return fetch(localStorage.getItem('flashcards_ai_url') || AI, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q) });
        });
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.board) throw new Error(j.error || 'The photo could not be read.'); return j.board; }); }).then(function (o) {
        if (o.top) b.top = o.top; b.x = o.x; b.y = o.y; b.n = o.n || {}; save();
        var i = b.x.indexOf(null), k = b.y.indexOf(null);
        edit = i >= 0 ? { k: 'x', i: i } : k >= 0 ? { k: 'y', i: k } : { k: 'n', i: 0 };
        Kit.sfx('pop'); Kit.haptic('success'); if (cur() === b) again();
      }).catch(function (e) { Kit.toast(/fetch|network|load/i.test(e.message) ? 'Can’t reach the photo reader right now' : e.message); if (cur() === b && edit) again(); });
    }
    function shrink(f) {
      return new Promise(function (ok, no) {
        var u = URL.createObjectURL(f), im = new Image();
        im.onload = function () {
          var s = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
          ok(c.toDataURL('image/jpeg', .86).split(',')[1]);
        };
        im.onerror = function () { URL.revokeObjectURL(u); no(new Error('That photo can’t be opened')); };
        im.src = u;
      });
    }

    // a board that came in a link: whether there is one, and opening it (then() once it's in)
    function fromLink(then) {
      var m = /^#sq=([\w-]+)$/.exec(location.hash); if (!m || !window.DecompressionStream) return false;
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
      var raw; try { raw = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }); } catch (e) { return false; }
      new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).json().then(function (j) {
        var S = function (v, n) { return String(v == null ? '' : v).slice(0, n).trim(); };
        var team = function (id) { return { id: S(id, 12), abbr: '', nick: '', color: '#556070', logo: '' }; };
        var digs = function (v) { var l = S(v, 10).split('').map(Number); if (l.slice().sort().join('') !== '0123456789') throw new Error('digits'); return l; };
        var b = { id: S(j[0], 24), gid: '', t: Number(j[1]) * 6e4, a: team(j[2]), h: team(j[3]), top: j[4] === 'h' ? 'h' : 'a', x: digs(j[5]), y: digs(j[6]), n: {} };
        if (j[7]) b.me = S(j[7], 24);
        String(j[8] || '').split('|').slice(0, 100).forEach(function (n, i) { if (S(n, 24)) b.n[i] = S(n, 24); });
        if (!b.id || !b.a.id || !b.h.id) throw new Error('board');
        if (!boards.some(function (x) { return x.id === b.id; })) { boards.unshift(b); save(); }
        choose(b.id); return refresh();
      }).catch(function () {}).then(then);
      return true;
    }
    return { paint: paint, refresh: refresh, busy: function () { return !!edit; }, fromLink: fromLink, boards: function () { return boards; } };
  }
  window.SBSquares = { make: make, odds: odds, standing: standing, boardOdds: boardOdds, decode: decode };
})();
