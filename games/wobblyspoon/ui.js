// The Wobbly Spoon's page (CLAUDE.md, The Wobbly Spoon): the scene, the phone and big-screen layouts, driving a game on one
// device, and the online table. The rules are games/wobblyspoon-core.js, the words menu.js, the drawings art.js, the
// sound snd.js.
(function () {
  'use strict';
  var KEY = 'wobblyspoon', SAVE = 'wobblyspoon_state', SEEN = 'wobblyspoon_seen', NETME = 'online_ws_me', BACK = 'online_ws_back';
  var app = document.getElementById('app'), el = Kit.el, esc = Kit.esc, C = window.SpoonCore, M = window.SPOON_MENU, Art = window.SpoonArt, Snd = window.SpoonSnd;
  C.setData(M);
  var MAXP = C.MAXP, DEMO = !!window.__KIT_DEMO;

  // ── Helpers ───────────────────────────────────────────────────────────────
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function short(n) { n = String(n || ''); var m = n.match(/^(\S+)\s+[A-Za-z]\.?$/); return m ? m[1] : n; }
  function andList(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; }
  function Q(sel) { return app.querySelector(sel); }
  function QA(sel) { return Array.prototype.slice.call(app.querySelectorAll(sel)); }
  function pickOf(a) { return a[Math.floor(Math.random() * a.length)]; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function who(p) { return p.cpu ? el('span', { class: 'avatar', style: { '--c': p.color }, html: Kit.icon('bot') }) : Kit.avatar.el(p.name, '', p.color); }
  var COURSE = {
    b: { n: 'Breakfast', s: 'A customer has a silly question. Write the funniest answer you can.' },
    l: { n: 'Lunch rush', s: 'The pantry is too full of something. Work it into your answer, and it’s worth 2 extra coins as soon as somebody tips you.' },
    s: { n: 'Sent back', s: 'A customer didn’t like what they were served earlier. Write what you’d tell them.' }
  };
  function custName(c) { return M.cust[c].n; }

  // ═══ Driving it ══════════════════════════════════════════════════════════
  var G = null, gen = 0, botT = 0, undoStack = [], lastCfg = null, finished = false, lastV = null, screen = 'setup';
  var pp = { viewer: -1, busy: false, deadline: 0 };   // pass and play: who has the device
  var draft = '', sel = {};                            // what is on this device's order pad, and the coins it has put down
  var ui = {};
  function resetUi() { ui = { sig: '', seen: '', shown: null, reveal: null, sent: '', dl: 0, say: {}, mseen: '' }; draft = ''; sel = {}; stopReveal(); }
  function save() {
    if (!G || G.mode === 'online') return;
    if (G.ph === 'over') { clearSave(); return; }
    lsSet(SAVE, { G: G, cfg: lastCfg, q: G.tabs.map(function (t) { return M.tickets[t.k].q; }) });
    Kit.resume.set('Order ' + (G.r + 1) + ' of ' + G.plan.length, { keys: [SAVE] });
  }
  function clearSave() { lsSet(SAVE, null); Kit.resume.clear(); }
  function idxOfPid(pid) { if (G) for (var i = 0; i < G.players.length; i++) if (G.players[i].pid === pid && !G.players[i].cpu) return i; return -1; }
  function meIdx() { return !G ? -1 : G.mode === 'pass' ? pp.viewer : net.mode === 'host' ? (net.tv ? -1 : idxOfPid(0)) : 0; }
  // may this device move the shift along (Next, Start cooking)? One device: always. Online: the host, or, with a big
  // screen, the screen and the first person who sat down
  function boss(i) { if (!G || G.mode !== 'online') return true; if (i === -1) return net.tv; return net.tv ? capPid() === G.players[i].pid : G.players[i].pid === 0; }
  function capPid() { var r = net.roster.filter(function (x) { return x.peer; })[0]; return r ? r.pid : null; }

  function doAct(a) {
    if (net.mode === 'guest') { if (net.peer) net.peer.send({ t: 'a', a: a }, true); return true; }
    if (!G) return false;
    var before = G.mode !== 'online' ? JSON.stringify(G) : null;
    if (!C.apply(G, meIdx(), a)) return false;
    if (before && a.t !== 'cook') { undoStack.push(before); if (undoStack.length > 40) undoStack.shift(); }
    changed();
    return true;
  }
  function changed() {
    if (!G) return;
    arm(); save(); netSync(); paint(); schedule();
    if (G.ph === 'over' && !finished) finish();
  }
  // each phase has its clock and the computer cooks' pace, set once as it starts
  function arm() {
    var g = G, k = g.ph + g.r + ':' + g.ti; if (g.armed === k) return; g.armed = k;
    var now = Date.now(), quick = g.mode !== 'online' && g.mode !== 'pass';
    g.deadline = 0;
    if (g.timer && g.mode !== 'pass') { if (g.ph === 'write') g.deadline = now + g.timer * 1000; if (g.ph === 'tip') g.deadline = now + (g.timer > 60 ? 50 : 35) * 1000; }
    if (g.ph === 'open') g.goAt = now + (g.r === 0 ? 7000 : 5200);
    if (g.ph === 'bill') g.goAt = g.mode === 'online' ? now + 9000 + g.tabs[g.ti].res.length * 1300 : 0;
    if (g.ph === 'write') g.botAt = g.players.map(function (p, i) { return p.cpu ? now + 5000 + i * 1500 + Math.random() * (quick ? 12000 : 20000) : 0; });
    if (g.ph === 'tip') g.botAt = g.players.map(function (p) { return p.cpu ? now + 2500 + Math.random() * 5000 : 0; });
    if (g.ph === 'over') { var seen = lsGet(SEEN, []); g.log.forEach(function (l) { if (seen.indexOf(M.tickets[l.k].q) < 0) seen.push(M.tickets[l.k].q); }); lsSet(SEEN, seen.slice(-55)); }
  }
  function people(g) { return g.players.filter(function (p) { return !p.cpu && !p.gone; }).length; }
  function schedule() {
    clearTimeout(botT);
    if (!G || net.mode === 'guest' || G.ph === 'over' || ui.hold) return;
    var g = G, my = gen, now = Date.now(), next = Infinity, act = null;
    if (g.mode === 'online' && !people(g)) return;   // (everyone's phone has gone: the shift waits for them)
    function at(t, f) { if (t < next) { next = t; act = f; } }
    function go(a, i) { return function () { if (C.apply(g, i == null ? -1 : i, a)) changed(); }; }
    if (g.ph === 'open') at(g.goAt, go({ t: 'cook' }));
    else if (g.ph === 'bill') { if (g.goAt) at(g.goAt, go({ t: 'next' })); }
    else {
      var w = C.waiting(g), hum = w.filter(function (i) { return !g.players[i].cpu; }), done = { t: g.ph === 'write' ? 'serve' : 'bill' };
      if (!w.length) at(now + 1100, go(done));
      else {
        // (the people have all answered: the computer's cooks don't keep them waiting)
        if (!hum.length) w.forEach(function (i, k) { g.botAt[i] = Math.min(g.botAt[i], now + 350 + k * 380); });
        w.forEach(function (i) { if (g.players[i].cpu) at(g.botAt[i], function () { go(g.ph === 'write' ? { t: 'ans', a: C.botCook(g, i) } : { t: 'tip', c: C.botTip(g, i) }, i)(); }); });
        if (g.deadline) at(g.deadline + (g.mode === 'online' ? 2600 : 300), go(done));
      }
    }
    if (!act) return;
    botT = setTimeout(function () { if (G === g && my === gen) act(); }, Math.max(0, next - Date.now()));
  }
  function undo() {
    if (net.mode) return Kit.toast('Undo isn’t available in online games');
    if (!G || !undoStack.length) return Kit.toast('Nothing to undo');
    if (G.ph === 'over') return Kit.toast('The game is over');
    var was = G; G = JSON.parse(undoStack.pop()); gen++; clearTimeout(botT); stopReveal();
    var me = G.mode === 'pass' ? -1 : 0;
    if (me === 0 && G.ph === 'write' && was.r === G.r) draft = was.ans[0] || '';
    sel = {}; ui.sig = ''; ui.shown = null; ui.sent = '';
    pp.viewer = -1; pp.busy = false; Kit.handoff.close();
    if (G.deadline) G.deadline = Math.max(G.deadline, Date.now() + 15000);
    if (G.ph === 'open') G.goAt = Date.now() + 1500;
    Kit.sfx('whoosh'); Kit.toast('Undone'); changed();
  }
  function viewFor(i) {
    var V = C.viewFor(G, i), g = G;
    V.left = g.deadline ? Math.max(0, g.deadline - Date.now()) : null;
    V.boss = boss(i); V.tv = !!net.tv; V.auto = g.ph === 'bill' && g.goAt ? Math.max(0, g.goAt - Date.now()) : 0;
    V.players.forEach(function (p, k) { p.away = !!(g.players[k].away && !p.gone); });
    return V;
  }
  function paint() {
    if (net.mode === 'guest') { if (net.view) render(net.view); return; }
    if (!G) return;
    if (G.mode === 'pass' && (G.ph === 'open' || G.ph === 'bill' || G.ph === 'over')) pp.viewer = -1;
    render(viewFor(meIdx()));
    if (G.mode === 'pass') passFlow();
  }
  // Pass and play: the device goes to the next person who still has to write, or tip
  function passFlow() {
    if (!G || pp.busy || (G.ph !== 'write' && G.ph !== 'tip')) return;
    var w = C.waiting(G).filter(function (i) { return !G.players[i].cpu; });
    if (pp.viewer >= 0 && w.indexOf(pp.viewer) >= 0) return;
    if (!w.length) return;
    var i = w[0], P = G.players[i], my = gen, ph = G.ph, had = pp.viewer >= 0;
    pp.busy = true; pp.viewer = -1; draft = ''; sel = {};
    if (had) render(viewFor(-1));
    setTimeout(function () {
      if (my !== gen || !G) { pp.busy = false; return; }
      Kit.handoff({ name: P.name, color: P.color, what: ph === 'write' ? 'order pad' : 'coins', hold: 1000, hint: ph === 'write' ? 'Hold to write your answer' : 'Hold to leave your tip',
        msg: ph === 'write' ? 'It’s your turn to cook. Keep your answer secret.' : 'It’s your turn to tip the plates you like.' }).then(function () {
        pp.busy = false; if (my !== gen || !G || G.ph !== ph) return;
        pp.viewer = i; pp.deadline = G.timer ? Date.now() + (ph === 'write' ? G.timer : G.timer > 60 ? 50 : 35) * 1000 : 0; paint();
      });
    }, had ? 450 : 900);
  }

  // ═══ The scene ═══════════════════════════════════════════════════════════
  function shape() {
    var W = innerWidth, H = innerHeight;
    // (side by side wherever the window is clearly wider than tall; a square window too, from a tablet's width up)
    return W >= H * 1.12 && W >= 560 ? 'row' : 'col';
  }
  function unit(s) {
    var W = innerWidth, H = innerHeight, u = s === 'row' ? Math.min(W / 860, H / 385) : Math.min(W / 392, H / 760);
    if (s === 'row' && H > 620) u = Math.min(W / 900, H / 520);
    return Math.max(.8, Math.min(2.5, u));
  }
  function sky() { return el('div', { class: 'sky', 'aria-hidden': 'true', html: '<i class="moonl"></i><span class="city"></span><b class="neon">The Wobbly Spoon</b>' }); }
  function bubble(t) { return el('div', { class: 'bub', text: t }); }
  function line(k, V, vars) {   // Marge says one thing a phase, the same one however often the screen is drawn again
    var id = k + V.r + ':' + V.ti; if (!ui.say[id]) ui.say[id] = pickOf(M.say[k]);
    return ui.say[id].replace('{n}', vars || '');
  }
  function face(c, cls) { return el('div', { class: 'face' + (cls ? ' ' + cls : ''), style: { '--bg': Art.bg(c) }, html: Art.face(c) }); }

  // the order ticket: who is asking, the question, and what this course adds to it
  function ticket(V, t) {
    var T = V.tabs[t], kind = V.plan[V.r], x = [];
    x.push(el('div', { class: 'tk-h' }, [el('b', { text: custName(T.c) }), el('span', { text: COURSE[kind].n })]));
    if (T.back) {
      x.push(el('div', { class: 'tk-was' }, [el('span', { text: T.q }), el('q', { text: T.back.a })]));
      x.push(el('div', { class: 'tk-q', text: custName(T.c) + ' sent back ' + short(V.players[T.back.p].name) + (/s$/i.test(short(V.players[T.back.p].name)) ? '’' : '’s') + ' answer. What do you say?' }));
    } else x.push(el('div', { class: 'tk-q', text: T.q }));
    if (T.ing) x.push(el('div', { class: 'tk-i' }, [el('span', { class: 'cn', text: '+2' }), el('span', { text: 'Use ' + T.ing.a + ' in your answer' })]));
    return el('div', { class: 'tk' + (T.back ? ' bk' : '') }, x);
  }
  function custEl(V, t) { return el('section', { class: 'cust', 'data-osk-view': '1' }, [face(V.tabs[t].c), ticket(V, t)]); }

  // the tip jars: everyone's coins, and who the table is waiting for
  function jarsEl(V) {
    var on = V.players.map(function (p, i) { return i; }).filter(function (i) { return !V.players[i].gone || V.players[i].coins; }), n = on.length;
    var box = el('section', { class: 'jars', style: { '--n': shape() === 'row' && !V.tv ? (n > 8 ? 4 : n > 4 ? Math.ceil(n / 2) : n) : n > 6 ? Math.ceil(n / 2) : n } });
    on.forEach(function (i) {
      var p = V.players[i];
      box.appendChild(el('div', { class: 'jar' + (i === V.me ? ' me' : ''), 'data-p': i, style: { '--c': p.color } }, [
        el('div', { class: 'jg' }, [el('i', { class: 'jf' }), el('b', { class: 'jn' })]), who(p), el('span', { class: 'nm', text: short(p.name) }), el('span', { class: 'st' })]));
    });
    return box;
  }
  function coinsOf(V, i) { return ui.shown ? ui.shown[i] : V.players[i].coins; }
  function patchJars(V) {
    var top = Math.max(8, Math.max.apply(null, V.players.map(function (p) { return p.coins; })));
    QA('.jar').forEach(function (j) {
      var i = +j.dataset.p, p = V.players[i], c = coinsOf(V, i), n = j.querySelector('.jn');
      if (n.textContent !== String(c)) { if (n.textContent !== '') { j.classList.remove('up'); void j.offsetWidth; j.classList.add('up'); } n.textContent = c; }
      j.querySelector('.jf').style.height = Math.round(Math.min(1, c / top) * 100) + '%';
      var act = V.ph === 'write' || V.ph === 'tip', st = p.gone || p.away ? 'away' : act && p.wait ? 'wait' : act ? 'ok' : '';
      if (j.dataset.st !== st) {
        if (st === 'ok' && j.dataset.st === 'wait') { Snd.fx(V.ph === 'write' ? 'plate' : 'drop', i); }
        j.dataset.st = st; j.querySelector('.st').innerHTML = st === 'ok' ? Kit.icon('check') : st === 'away' ? Kit.icon('phone') : st === 'wait' ? '<i></i><i></i><i></i>' : '';
        j.setAttribute('aria-label', p.name + ', ' + plural(c, 'coin') + (st === 'wait' ? ', still ' + (V.ph === 'write' ? 'writing' : 'tipping') : st === 'ok' ? ', done' : st === 'away' ? ', away' : ''));
      }
    });
  }

  // the plates, with coins on them
  function coinEl(color, i) { return el('i', { class: 'coin', style: { '--c': color || '#e9a91f', '--i': i || 0 } }); }
  function platesEl(V) {
    var tip = V.ph === 'tip', can = tip && V.me >= 0 && !V.gave && V.coins > 0;
    var box = el('div', { class: 'plates' + (can ? ' can' : '') });
    V.plates.forEach(function (x, k) {
      var it = el(can && !x.own ? 'button' : 'div', { class: 'pl' + (x.own ? ' own' : '') + (x.sweep ? ' sw' : ''), 'data-k': k, type: can && !x.own ? 'button' : null, style: { '--i': k } }, [
        el('span', { class: 'pt' }, [el('span', { class: 'px', text: x.a })]), el('span', { class: 'cs' })]);
      if (tip) { if (x.own) it.appendChild(el('span', { class: 'tag mine', text: 'This one is yours' })); }
      else {
        var p = V.players[x.p];
        it.appendChild(el('span', { class: 'tag', style: { '--c': p.color } }, [who(p), el('b', { text: short(p.name) })]));
        var n = x.n + x.b; it.appendChild(el('span', { class: 'sum' + (n ? '' : ' no'), text: n ? '+' + n : 'No tips' }));
        if (x.b) it.appendChild(el('span', { class: 'bn', text: V.tabs[V.ti].ing.w + ' +2' }));
        var cs = it.querySelector('.cs'), q = 0; x.from.forEach(function (f) { for (var j = 0; j < f[1]; j++) cs.appendChild(coinEl(V.players[f[0]].color, q++)); });
      }
      if (can && !x.own) it.addEventListener('click', function () { putCoin(k); });
      box.appendChild(it);
    });
    return box;
  }
  function putCoin(k) {
    var V = lastV; if (!V || V.ph !== 'tip' || V.gave) return;
    var n = sel[k] || 0, sum = coinSum();
    if (n >= C.MOST || (n && sum >= V.coins)) { delete sel[k]; Kit.sfx('tap'); }
    else if (sum >= V.coins) { Kit.haptic('error'); var tr = Q('.tray'); if (tr) { tr.classList.remove('nudge'); void tr.offsetWidth; tr.classList.add('nudge'); } return; }
    else { sel[k] = n + 1; Snd.fx('coin', sum); Kit.haptic('light'); }
    patchCoins();
  }
  function coinSum() { return Object.keys(sel).reduce(function (s, k) { return s + sel[k]; }, 0); }
  function patchCoins() {
    var V = lastV; if (!V || V.ph !== 'tip') return;
    var c = V.gave || sel, sum = 0;
    QA('.pl').forEach(function (p) {
      var n = c[p.dataset.k] || 0, cs = p.querySelector('.cs'); sum += n;
      while (cs.children.length > n) cs.lastChild.remove(); while (cs.children.length < n) cs.appendChild(coinEl(V.me >= 0 ? V.players[V.me].color : '', cs.children.length));
      p.classList.toggle('on', n > 0); if (p.tagName === 'BUTTON') p.setAttribute('aria-label', p.querySelector('.px').textContent + ', ' + plural(n, 'coin'));
    });
    var tr = Q('.tray'); if (tr) { var left = V.coins - sum; while (tr.children.length > left) tr.lastChild.remove(); while (tr.children.length < left) tr.appendChild(coinEl(V.players[V.me].color, tr.children.length)); tr.classList.toggle('none', !left); }
    var b = Q('.act .go'); if (b) { b.classList.toggle('ready', sum >= V.coins); b.querySelector('span').textContent = sum ? 'Leave my tip' : 'Tip nobody'; }
  }

  // the order pad
  function padEl(V) {
    var ta = el('textarea', { class: 'ink', maxlength: C.MAXLEN, rows: 2, placeholder: 'Write something funny', autocapitalize: 'sentences', autocomplete: 'off', spellcheck: 'true', enterkeyhint: 'send', 'aria-label': 'Your answer' });
    ta.value = draft;
    var cnt = el('span', { class: 'cnt' });
    function sync() { var l = C.MAXLEN - ta.value.length; cnt.textContent = l <= 20 ? plural(l, 'letter') + ' left' : ''; var b = Q('.act .go'); if (b) b.classList.toggle('ready', !!ta.value.trim()); var T = V.tabs[V.t]; pad.classList.toggle('has', !!(T.ing && M.ings.some(function (g, k) { return g.w === T.ing.w && C.hasIng(ta.value, k); }))); }
    ta.addEventListener('input', function () { draft = ta.value = ta.value.replace(/\n/g, ' '); sync(); });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendAns(); } });
    var pad = el('div', { class: 'pad', 'data-osk-view': '1' }, [el('div', { class: 'clip' }), ta, el('div', { class: 'pf' }, [cnt, el('span', { class: 'got', html: Kit.icon('check') + '<span>That’s 2 extra coins</span>' })])]);
    setTimeout(sync, 0);
    return pad;
  }
  function tagNow(V) { return V.ph + V.r + ':' + V.ti + ':' + V.me; }
  function sendAns(force) {
    var V = lastV; if (!V || V.ph !== 'write' || V.mine != null || V.me < 0 || ui.sent === tagNow(V)) return;
    var a = C.clean(draft);
    if (!a && !force) { var p = Q('.pad'); if (p) { p.classList.remove('nudge'); void p.offsetWidth; p.classList.add('nudge'); } Kit.haptic('error'); var t = Q('.pad textarea'); if (t) t.focus(); return; }
    ui.sent = tagNow(V);
    try { document.activeElement.blur(); } catch (e) {}
    Snd.fx('bell'); Kit.haptic('medium'); draft = '';
    if (net.mode === 'guest') { V.mine = a; doAct({ t: 'ans', a: a }); render(V); } else if (!doAct({ t: 'ans', a: a })) ui.sent = '';
  }
  function sendTip() {
    var V = lastV; if (!V || V.ph !== 'tip' || V.gave || V.me < 0 || ui.sent === tagNow(V)) return;
    ui.sent = tagNow(V); var c = sel; sel = {};
    Snd.fx('coin', 5); Kit.haptic('medium');
    if (net.mode === 'guest') { V.gave = c; doAct({ t: 'tip', c: c }); render(V); } else if (!doAct({ t: 'tip', c: c })) ui.sent = '';
  }

  // the foot of the counter: the egg timer and the one thing to do now (or who everyone is waiting for)
  function waitSay(V) {
    var w = V.players.filter(function (p, i) { return p.wait && i !== V.me; }).map(function (p) { return short(p.name); });
    if (!w.length) return V.ph === 'write' ? 'Order up!' : 'Counting the coins…';
    return w.length > 3 ? 'Waiting for ' + w.length + ' cooks to ' + (V.ph === 'write' ? 'finish writing' : 'leave a tip') : 'Waiting for ' + andList(w);
  }
  function actEl(V) {
    var a = el('section', { class: 'act' }), b = null;
    if ((V.ph === 'write' || V.ph === 'tip') && V.timer) a.appendChild(el('div', { class: 'egg', html: '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="a"/><circle cx="22" cy="22" r="19" class="b" pathLength="100"/></svg><b></b>' }));
    function btn(t, f, ic) { return el('button', { type: 'button', class: 'go', html: (ic ? Kit.icon(ic) : '') + '<span>' + esc(t) + '</span>', onclick: f }); }
    if (V.ph === 'write' && V.me >= 0 && V.mine == null && V.t >= 0) b = btn('Send it out', function () { sendAns(); }, 'bell');
    else if (V.ph === 'tip' && V.me >= 0 && !V.gave && V.coins > 0) { a.appendChild(el('div', { class: 'tray', 'aria-label': 'Your coins' })); b = btn('Tip nobody', sendTip); }
    else if (V.ph === 'bill' && V.boss) b = btn(V.last ? 'See how the shift went' : V.ti < V.nt - 1 ? 'See the other table' : 'Next order', next, 'right');
    else if (V.ph === 'open' && V.boss) b = btn(V.r ? 'Start cooking' : 'Open the diner', next, 'flame');
    if (b) { if (V.ph === 'bill' || V.ph === 'open') b.classList.add('ready'); a.appendChild(b); }
    else a.appendChild(el('div', { class: 'wt', role: 'status' }));
    return a;
  }
  function patchAct(V) { var w = Q('.act .wt'); if (w) w.textContent = V.ph === 'bill' ? 'The next order is on its way' : V.ph === 'open' ? 'Aprons on!' : waitSay(V); }
  function next() {
    var V = lastV; if (!V) return;
    if (V.ph === 'bill' && ui.reveal) { endReveal(); return; }
    Kit.sfx('tap'); doAct({ t: V.ph === 'open' ? 'cook' : 'next', k: tagNow(V).replace(/:[^:]*$/, '') });
  }

  function openEl(V) {
    var k = V.plan[V.r], c = COURSE[k], same = V.r && V.plan[V.r - 1] === k;
    var dots = el('div', { class: 'cd' }); V.plan.forEach(function (x, i) { dots.appendChild(el('i', { class: i < V.r ? 'was' : i === V.r ? 'now' : '' })); });
    return el('section', { class: 'open' }, [
      el('div', { class: 'om' }, [el('div', { class: 'marge', html: Art.marge() }), bubble(line(V.r === 0 ? 'hello' : k, V))]),
      el('div', { class: 'board' }, [el('h2', { text: c.n }), el('p', { text: same ? 'One more round of this. ' + (k === 'l' ? 'There’s something new in the pantry.' : 'The next customer is just sitting down.') : c.s }), dots])
    ]);
  }
  // the big screen while everyone writes: each table's customer and ticket, and its cooks at their pots
  function tvWrite(V) {
    var box = el('section', { class: 'tables n' + V.nt });
    V.tabs.forEach(function (T, t) {
      var pots = el('div', { class: 'pots' });
      T.who.forEach(function (i) { var p = V.players[i]; if (p.gone) return; pots.appendChild(el('div', { class: 'pot', 'data-p': i, style: { '--c': p.color } }, [el('span', { class: 'pv', html: POT }), el('span', { class: 'nm', text: short(p.name) })])); });
      box.appendChild(el('div', { class: 'tb' }, [custEl(V, t), pots]));
    });
    return box;
  }
  var POT = '<svg viewBox="0 0 80 70"><g class="stm"><path d="M28 22c-5-6 5-8 0-15M41 20c-5-6 5-8 0-15M54 22c-5-6 5-8 0-15"/></g><g class="lid"><path d="M12 56a28 26 0 0 1 56 0z" fill="#dfe6ee" stroke="#1d1733" stroke-width="3.5"/><circle cx="40" cy="27" r="4.5" fill="var(--c)" stroke="#1d1733" stroke-width="3"/><path d="M22 50a19 18 0 0 1 12-14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g><g class="pn"><path d="M14 34h52v18a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12z" fill="var(--c)" stroke="#1d1733" stroke-width="3.5"/><path d="M5 41h9M66 41h9" stroke="#1d1733" stroke-width="6" stroke-linecap="round"/><path d="M9 33h62" stroke="#1d1733" stroke-width="5" stroke-linecap="round"/></g><path class="bs" d="M6 60h68" stroke="#1d1733" stroke-width="5" stroke-linecap="round"/></svg>';
  function patchPots(V) { QA('.pot').forEach(function (p) { p.classList.toggle('done', !V.players[+p.dataset.p].wait); }); }

  function mainEl(V) {
    var m = el('section', { class: 'main' });
    if (V.ph === 'write') {
      if (V.me >= 0 && V.mine == null && V.t >= 0) m.appendChild(padEl(V));
      else if (V.me >= 0 && V.mine) m.appendChild(el('div', { class: 'sent' }, [el('div', { class: 'pl one' }, [el('span', { class: 'pt' }, [el('span', { class: 'px', text: V.mine })])]), el('p', { text: 'Your plate is ready. It goes out with no name on it.' })]));
      else m.appendChild(el('div', { class: 'sent mg' }, [el('div', { class: 'marge', html: Art.marge() }), bubble(V.me >= 0 ? (V.t < 0 ? 'You’re just in time to tip.' : 'Nothing from you this time. You can still tip.') : line(V.plan[V.r], V))]));
    } else if (V.ph === 'tip' || V.ph === 'bill') {
      if (V.plates.length) m.appendChild(platesEl(V)); else m.appendChild(el('div', { class: 'sent mg' }, [el('div', { class: 'marge', html: Art.marge() }), bubble(M.say.none[0])]));
      var say = V.ph === 'tip' ? (V.me >= 0 && !V.gave ? (V.coins < 3 ? 'Tap the plate you like. You can leave ' + plural(V.coins, 'coin') + '.' : 'Tap the plates that made you laugh. You have 3 coins, and one plate can take 2.') : V.me >= 0 ? 'Your tip is on the table.' : V.tv ? 'Tip the plates you like on your phone.' : 'Which one made you laugh?') : '';
      if (V.ph === 'bill' && V.tabs[V.ti].back && V.sorry) say = short(V.players[V.tabs[V.ti].back.p].name) + ' gets 1 coin for the plate that came back.';
      m.insertBefore(el('p', { class: 'hint', text: say || line('bill', V) }), m.firstChild);
    }
    return m;
  }

  function render(V) {
    var prev = lastV; lastV = V; screen = 'game';
    if (V.ph === 'over') { if (!finished || !Q('.ws-over')) renderOver(V); return; }
    var s = shape(), sig = [V.ph, V.r, V.ti, V.me, s, innerWidth, innerHeight, V.mine != null, !!V.gave, V.boss, V.tv, V.players.length, V.players.map(function (p) { return p.gone ? 1 : 0; }).join('')].join('|');
    var key = V.ph + V.r + ':' + V.ti, fresh = ui.seen !== key;
    if (fresh) {
      stopReveal(); ui.shown = null; sel = {}; if (V.ph !== 'write') draft = '';
      if (V.ph === 'bill') { ui.shown = V.players.map(function (p) { return p.coins; }); V.plates.forEach(function (x) { ui.shown[x.p] -= x.n + x.b; }); if (V.sorry) ui.shown[V.tabs[V.ti].back.p] -= V.sorry; }
    }
    if (sig !== ui.sig) {
      ui.sig = sig;
      app.className = 'wsapp';
      var tvw = V.tv && V.me < 0 && V.ph === 'write', root = el('div', { class: 'ws ' + s + ' ph-' + V.ph + (V.me < 0 && V.tv ? ' tv' : '') + (fresh ? ' enter' : '') + (V.nt > 1 ? ' two' : ''), style: { '--u': unit(s).toFixed(3) } }, [sky()]);
      if (V.ph === 'open') { root.appendChild(openEl(V)); root.appendChild(el('div', { class: 'counter' }, [jarsEl(V), actEl(V)])); }
      else if (tvw) { root.appendChild(tvWrite(V)); root.appendChild(el('div', { class: 'counter' }, [actEl(V)])); }
      else {
        var t = V.ph === 'write' ? Math.max(0, V.t) : V.ti, m = mainEl(V), j = jarsEl(V);
        if (s === 'row') { root.appendChild(el('div', { class: 'left' }, [custEl(V, t), j])); root.appendChild(el('div', { class: 'counter' }, [m, actEl(V)])); }
        else { root.appendChild(custEl(V, t)); root.appendChild(el('div', { class: 'counter' }, [m, j, actEl(V)])); }
      }
      app.innerHTML = ''; app.appendChild(root);
      window.scrollTo(0, 0);
      if (V.ph === 'bill' && !ui.reveal && !fresh) QA('.pl').forEach(function (p) { p.classList.add('shown'); });
      if (V.ph === 'bill' && ui.reveal) ui.reveal.done.forEach(function (k) { var p = Q('.pl[data-k="' + k + '"]'); if (p) p.classList.add('shown'); });
    }
    patchJars(V); patchPots(V); patchAct(V); patchCoins(); fit(); clock(V);
    if (fresh) { ui.seen = key; entered(V, prev); }
    music(V);
  }
  function entered(V, prev) {
    var loud = !V.tv || V.me < 0;   // (with a big screen, the screen does the talking and the phones stay quiet)
    if (V.ph === 'open') { if (loud) { Snd.fx('door'); var t = Q('.bub'); if (t) setTimeout(function () { Snd.say(t.textContent); }, 500); } }
    else if (V.ph === 'write') { if (loud) Snd.fx('print'); Kit.haptic('light');
      if (V.me >= 0 && V.mine == null && !matchMedia('(pointer: coarse)').matches) { var ta = Q('.pad textarea'); if (ta) ta.focus({ preventScroll: true }); } }
    else if (V.ph === 'tip') { if (loud) { Snd.fx('bell'); V.plates.forEach(function (x, k) { setTimeout(function () { Snd.fx('plate', k); }, 250 + k * 110); }); } Kit.haptic('light'); }
    else if (V.ph === 'bill') startReveal(V, loud);
  }
  function music(V) { Snd.music(!DEMO && screen === 'game' && V && V.ph !== 'over' && !(V.tv && V.me >= 0), V && V.ph === 'write' ? 'cook' : ''); }

  // ── The bill: the plates that earned least first, coins dropping on each, then whose it was ──
  function stopReveal() { if (ui && ui.reveal) { ui.reveal.t.forEach(clearTimeout); ui.reveal = null; } }
  function startReveal(V, loud) {
    var ord = V.plates.map(function (x, k) { return k; }).sort(function (a, b) { return (V.plates[a].n + V.plates[a].b) - (V.plates[b].n + V.plates[b].b); }), T = [], R = { t: T, done: [], loud: loud, V: V }, at = 700;
    ui.reveal = R; if (V.sorry) T.push(setTimeout(function () { ui.shown[V.tabs[V.ti].back.p] += V.sorry; patchJars(lastV); if (loud) Snd.fx('drop'); }, 350));
    ord.forEach(function (k) {
      var x = V.plates[k], n = x.n + x.b;
      T.push(setTimeout(function () { showPlate(k, loud); }, at));
      at += n ? 1000 + x.n * 90 : 450;
    });
    T.push(setTimeout(function () { endReveal(); }, at + 200));
  }
  function showPlate(k, loud) {
    var R = ui.reveal; if (!R || R.done.indexOf(k) >= 0) return; R.done.push(k);
    var x = R.V.plates[k], p = Q('.pl[data-k="' + k + '"]'); if (p) p.classList.add('shown', 'pop');
    if (loud) { Snd.fx('lift'); for (var i = 0; i < Math.min(8, x.n); i++) (function (i) { setTimeout(function () { Snd.fx('coin', i); }, 180 + i * 90); })(i); }
    ui.shown[x.p] += x.n + x.b;
    if (x.n && x.p === R.V.me) Kit.haptic('success');
    setTimeout(function () { if (lastV && lastV.ph === 'bill') patchJars(lastV); }, 250 + x.n * 90);
    if (x.sweep) setTimeout(function () {
      if (!lastV || lastV.ph !== 'bill') return;
      if (loud) Snd.fx('sweep');
      Kit.moment({ title: 'A clean sweep', line: line('sweep', R.V, short(R.V.players[x.p].name)), icon: 'coins', pts: '+' + (x.n + x.b), color: R.V.players[x.p].color, ms: 2600 });
      Kit.confetti({ count: 70, colors: ['#ffd447', '#ff7a8a', '#6fe0c8', '#fff'] });
    }, 500);
  }
  function endReveal() {
    var R = ui.reveal; if (!R) return; var V = R.V;
    R.t.forEach(clearTimeout); R.loud = false;
    V.plates.forEach(function (x, k) { if (R.done.indexOf(k) < 0) showPlate(k, false); });
    ui.reveal = null; ui.shown = null; if (lastV && lastV.ph === 'bill') patchJars(lastV);
    if (V.plates.length && V.plates.every(function (x) { return !x.n; }) && (!V.tv || V.me < 0)) { Snd.fx('sad'); var h = Q('.hint'); if (h) h.textContent = line('zero', V); }
  }

  // ── Sizes that depend on the words: the plates' columns and type, long names, a long ticket ──
  function fit() {
    var box = Q('.plates');
    if (box) {
      var n = box.children.length, W = box.clientWidth, H = box.clientHeight, best = null, sig = W + 'x' + H + ':' + ui.sig;
      if (box.dataset.f !== sig && W > 10 && H > 10) {
        box.dataset.f = sig; box.classList.add('fitting');
        for (var c = 1; c <= Math.min(4, n); c++) {
          box.style.setProperty('--cols', c);
          for (var f = 1.75; f >= .8; f -= .08) {
            if (best && f <= best.f) break;
            box.style.setProperty('--f', f.toFixed(2));
            if (box.scrollHeight <= box.clientHeight + 1 && Array.prototype.every.call(box.children, function (p) { var t = p.querySelector('.px'); return t.scrollWidth <= t.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1; })) { best = { c: c, f: f }; break; }
          }
        }
        if (!best) best = { c: W > 560 ? 2 : 1, f: .8 };
        box.style.setProperty('--cols', best.c); box.style.setProperty('--f', best.f.toFixed(2)); box.classList.remove('fitting');
      }
    }
    QA('.jar .nm, .pot .nm, .tag b').forEach(function (e) { ease(e, 7.8); });
    QA('.tk').forEach(function (t) { t.style.removeProperty('--tf'); for (var f = 1; f > .62 && over(t); f -= .06) t.style.setProperty('--tf', f.toFixed(2)); });
  }
  function over(t) { var p = t.parentNode; return t.scrollHeight > t.clientHeight + 1 || t.offsetHeight > p.clientHeight + 1 || p.scrollHeight > p.clientHeight + 1; }
  function ease(e, min) { e.style.fontSize = ''; var s = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + .5 && s > min) { s -= .5; e.style.fontSize = s + 'px'; } }

  // ── The egg timer ──
  var tmr = 0, lastSec = -1;
  function deadline() { if (net.mode === 'guest') return ui.dl || 0; if (G && G.mode === 'pass') return pp.viewer >= 0 ? pp.deadline : 0; return G ? G.deadline : 0; }
  function clock(V) {
    clearInterval(tmr); if (!V.timer || (V.ph !== 'write' && V.ph !== 'tip')) return;
    var total = (V.ph === 'write' ? V.timer : V.timer > 60 ? 50 : 35) * 1000;
    function step() {
      var e = Q('.egg'), v = lastV; if (!e || !v || v.ph !== V.ph) { clearInterval(tmr); return; }
      var dl = deadline(), left = dl ? Math.max(0, dl - Date.now()) : total, s = Math.ceil(left / 1000), mine = v.me >= 0 && (v.ph === 'write' ? v.mine == null && v.t >= 0 : !v.gave && v.coins > 0);
      e.querySelector('b').textContent = s; e.querySelector('.b').style.strokeDashoffset = 100 - 100 * Math.min(1, left / total);
      e.classList.toggle('low', !!dl && s <= 10);
      if (dl && s <= 10 && s !== lastSec && (mine || (v.tv && v.me < 0))) { lastSec = s; if (left > 0) Kit.sfx('tick', .7); if (s <= 3 && mine) Kit.haptic('tick'); }
      if (dl && !left && mine) { if (v.ph === 'write') sendAns(true); else sendTip(); }
    }
    tmr = setInterval(step, 200); step();
  }

  // ═══ Closing time ════════════════════════════════════════════════════════
  function dishEl(S, cls) {
    var d = S.dish; if (!d) return null; var p = S.players[d.p];
    return el('div', { class: 'dish' + (cls ? ' ' + cls : '') }, [el('div', { class: 'dh' }, [face(d.c), el('div', null, [el('b', { text: 'Dish of the Night' }), el('span', { text: d.back ? custName(d.c) + ' sent a plate back, and this was the reply.' : d.q })])]),
      el('div', { class: 'pl one' }, [el('span', { class: 'pt' }, [el('span', { class: 'px', text: d.a })])]),
      el('div', { class: 'df' }, [who(p), el('b', { text: short(p.name) }), el('span', { class: 'sum', text: plural(d.n, 'coin') })])]);
  }
  function meOf(S) { if (net.mode) { for (var i = 0; i < S.players.length; i++) if (S.players[i].name === net.myName && !(net.tv && net.mode === 'host')) return i; return -1; } return S.mode === 'cpu' ? 0 : -1; }
  function renderOver(V) {
    var S = V.done; if (!S) return; clearInterval(tmr); Snd.music(false); ui.sig = '';
    app.className = 'wsapp'; app.innerHTML = '';
    var list = el('div', { class: 'ords' });
    S.log.forEach(function (l) {
      var pl = el('div', { class: 'opl' });
      l.pl.slice().sort(function (a, b) { return (b.n + b.b) - (a.n + a.b); }).forEach(function (x) { var p = S.players[x.p]; pl.appendChild(el('div', { class: 'or', style: { '--c': p.color } }, [el('span', { class: 'oa', text: x.a }), el('span', { class: 'on', text: short(p.name) }), el('b', { text: x.n + x.b })])); });
      if (!l.pl.length) pl.appendChild(el('p', { text: 'Nothing came out of the kitchen for this one.' }));
      list.appendChild(el('div', { class: 'ord' }, [el('div', { class: 'oh' }, [face(l.c), el('div', null, [el('b', { text: l.back ? custName(l.c) + ' sent back “' + l.back.a + '”' : l.q }), l.ing ? el('span', { text: 'The pantry was full of ' + M.ings.filter(function (g) { return g.w === l.ing; })[0].p + '.' }) : null])]), pl]));
    });
    var acts = el('div', { class: 'oacts' }, [
      net.mode === 'guest' && !net.cap ? null : el('button', { type: 'button', class: 'go ready', text: net.mode ? 'Back to the table' : 'Play again', onclick: again }),
      net.mode ? el('button', { type: 'button', class: 'go alt', text: 'Leave the table', onclick: function () { leaveOnline(false); goLobby(); } }) : el('button', { type: 'button', class: 'go alt', text: 'Change players', onclick: showSetup })]);
    app.appendChild(el('div', { class: 'ws ws-over', style: { '--u': Math.min(1.5, unit(shape())).toFixed(3) } }, [sky(), el('div', { class: 'ov' }, [el('h2', { text: 'Tonight’s orders' }), list, acts])]));
  }
  var MODE_NAME = { cpu: 'vs Computer', pass: 'Pass & play', online: 'Online' };
  function standings(S) { return S.players.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return b.p.coins - a.p.coins; }); }
  function recordGame(S) {
    var P = S.players, hl = [], W = S.win.map(function (i) { return P[i].name; }), d = S.dish;
    if (d) hl.push(P[d.p].name + ' cooked the Dish of the Night: “' + d.a + '” It earned ' + plural(d.n, 'coin') + '.');
    S.log.forEach(function (l) { l.pl.forEach(function (x) { var n = P.length - 1; if (n >= 3 && x.f >= n && x.n >= Math.ceil(n * 1.5) && !(d && d.a === x.a)) hl.push('Every customer tipped ' + P[x.p].name + ' for “' + x.a + '”'); }); });
    var st = standings(S); if (st.length > 1 && st[0].p.coins - st[1].p.coins >= 8) hl.push(st[0].p.name + ' finished ' + (st[0].p.coins - st[1].p.coins) + ' coins ahead of everyone else.');
    Kit.record(KEY, {
      started: S.started, mode: MODE_NAME[S.mode] || '', players: P.map(function (p) { return { name: p.name, score: p.coins, cpu: p.cpu }; }), winner: W.length === 1 ? W[0] : null,
      summary: W.length > 1 ? andList(W) + ' tied' : undefined, highlights: hl.slice(0, 5),
      detail: { v: 1, os: S.log.map(function (l) { return { m: l.m, c: l.c, q: l.q, i: l.ing || '', b: l.back ? l.back.p + ':' + l.back.a : '', pl: l.pl.map(function (x) { return x.p + ':' + x.n + ':' + x.b + ':' + x.a; }).join('\n') }; }) }
    });
  }
  function finish() {
    finished = true; clearSave(); undoStack = []; clearTimeout(botT);
    var S = G ? C.summary(G) : net.view && net.view.done; if (!S) return;
    if (!(net.mode === 'host' && net.tv)) recordGame(S);   // (the big screen isn't anybody's: the phones keep the game)
    var me = meOf(S), won = S.win.indexOf(me) >= 0, names = S.win.map(function (i) { return short(S.players[i].name); });
    var title = !names.length ? 'Nobody tipped a thing!' : won && names.length === 1 ? 'You’re Cook of the Night!' : names.length === 1 ? names[0] + ' is Cook of the Night!' : andList(names) + ' share Cook of the Night!';
    var loud = !(net.mode === 'guest' && net.tv); if (loud) { Snd.say(M.say.end[0]); }
    var my = gen;
    setTimeout(function () {
      if (my !== gen || !Q('.ws-over')) return;
      Kit.win({ title: title, rank: standings(S).map(function (x) { return { name: x.p.name, score: x.p.coins, color: x.p.color, cpu: x.p.cpu, me: x.i === me }; }), lose: me >= 0 && !won && !net.mode, icon: 'trophy', pic: dishEl(S, 'wpic'),
        again: again, againLabel: net.mode ? 'Back to the table' : undefined, look: 'Look at tonight’s orders', setup: net.mode ? null : showSetup, closeLabel: net.mode ? 'Leave the table' : undefined, onClose: net.mode ? function () { leaveOnline(false); goLobby(); } : undefined });
      if (won || (net.tv && net.mode === 'host')) Kit.confetti({ count: 90, colors: ['#ffd447', '#ff7a8a', '#6fe0c8', '#fff'] });
    }, 900);
  }
  function again() {
    if (net.mode === 'host') { backToTable(); return; }
    if (net.mode === 'guest') { if (net.cap && net.tv) net.peer.send({ t: 'back' }, true); else showWait(); return; }
    if (lastCfg) startLocal(lastCfg); else showSetup();
  }
  function pastGames() { Kit.history(KEY, { title: 'The Wobbly Spoon: past games' }); }

  // ═══ Setup ═══════════════════════════════════════════════════════════════
  var RULES =
    '<p class="goal">You’re all cooks at The Wobbly Spoon, a late-night diner with very odd customers. Write the funniest answers, earn the most coins, and you’re <b>Cook of the Night</b>.</p>' +
    '<h3>An order</h3><ul>' +
    '<li>A customer’s ticket asks a silly question. Everyone writes an answer in secret.</li>' +
    '<li>The answers come out on plates with no names on them. You have <b>3 coins</b> to leave on the plates that made you laugh. One plate can take 2 of your coins, and you can’t tip your own.</li>' +
    '<li>Then the bill comes: you see who cooked what, and each cook keeps the coins on their plate.</li></ul>' +
    '<h3>The shift</h3><ul>' +
    '<li><b>Breakfast</b> is a plain question.</li>' +
    '<li><b>Lunch rush</b> adds something from the pantry. If the word is in your answer and somebody tips you, you get <b>2 extra coins</b>.</li>' +
    '<li><b>Sent back</b> brings an earlier plate back to the kitchen. Everyone writes what they’d tell the customer, and the cook who made the plate gets 1 coin for the trouble.</li>' +
    '<li>A full shift is five orders: two at breakfast, two at lunch and one sent back. A short shift has one of each.</li>' +
    '<li>With seven or more cooks there are two customers at once. You cook for one of them and tip at both.</li></ul>' +
    '<h3>Phones and a big screen</h3><ul>' +
    '<li>Choose <b>Play online</b> and everyone can write and tip on their own phone or tablet, up to ' + MAXP + ' players.</li>' +
    '<li>Under <b>This device</b> you can make a TV, a computer or an iPad <b>the big screen</b>. It shows the customers, the plates and the coins, and people join by pointing their phone’s camera at the code on it.</li>' +
    '<li>If a phone drops out, open the game on it again and it takes back its own seat and coins.</li></ul>';

  function clearGame() { G = null; finished = false; gen++; clearTimeout(botT); clearInterval(tmr); undoStack = []; lastV = null; pp.viewer = -1; pp.busy = false; Kit.handoff.close(); resetUi(); Snd.music(false); }
  function showSetup() {
    leaveOnline(false); clearGame(); screen = 'setup'; app.className = 'stage'; app.innerHTML = ''; window.scrollTo(0, 0);
    var big = Math.min(window.screen.width || 0, window.screen.height || 0) >= 700;
    Kit.setup(app, {
      modes: Kit.modes([{ id: 'cpu' }, { id: 'pass', kind: 'local' }, { id: 'online', desc: 'Everyone on their own phone, with or without a big screen' }]),
      players: { min: 1, max: MAXP, count: 4, cpu: function (m) { return m === 'cpu' ? 'seats' : m === 'pass' ? 'mix' : false; }, range: function (m) { return m === 'online' ? [1, 1] : [3, MAXP]; }, onlineBots: true },
      options: [
        { id: 'len', label: 'Shift', value: 'full', choices: [['short', 'Short', 'Three orders: one breakfast, one lunch rush and one plate sent back.'], ['full', 'Full', 'Five orders: two breakfasts, two lunch rushes and one plate sent back.']] },
        { id: 'timer', label: 'Writing time', value: '90', choices: [['60', '1 minute', 'Everyone has 1 minute to write. When it runs out, whatever is on your pad goes out.'], ['90', '90 seconds', 'Everyone has 90 seconds to write. When it runs out, whatever is on your pad goes out.'], ['0', 'No limit', 'There is no timer. The plates go out once everyone has finished.']] },
        { id: 'screen', label: 'This device', value: big ? 'tv' : 'seat', when: function (m) { return m === 'online'; }, choices: [['tv', 'The big screen', 'Everyone looks at this screen and plays on their own phone. Nobody plays on this device.'], ['seat', 'One of the players', 'You write and tip on this device, and the others use theirs.']] }
      ],
      start: 'Start the shift', onStart: onStart
    });
  }
  function onStart(cfg) {
    var opt = { timer: +cfg.options.timer || 0, len: cfg.options.len === 'short' ? 'short' : 'full', tv: cfg.options.screen === 'tv' };
    if (cfg.mode === 'online') {
      var nm = (cfg.players[0] && cfg.players[0].name) || ''; if (/^(Player \d+|You)$/.test(nm)) nm = '';
      if (nm) lsSet(NETME, { name: nm });
      opt.bots = setupBots(); net.cfg = opt;
      if (cfg.net === 'open') hostTable(nm || netMe() || 'Host'); else goLobby();
      return;
    }
    var pl = cfg.players.map(function (p) { return { name: p.name, color: p.color, cpu: !!p.cpu }; });
    if (pl.length < C.MINP) Kit.cpuNames(C.MINP - pl.length, pl.map(function (p) { return p.name; }), 8).forEach(function (b) { pl.push({ name: b, color: Kit.color(pl.length), cpu: true }); });
    startLocal({ mode: pl.filter(function (p) { return !p.cpu; }).length > 1 ? 'pass' : 'cpu', players: pl, timer: opt.timer, len: opt.len });
  }
  function setupBots() {
    var s = lsGet('gn_setup_' + KEY, null) || {}, out = [];
    (s.robots || []).forEach(function (i) { if (i > 0 && i < (s.count || 0)) { var n = String((s.bots || [])[i - 1] || '').trim(); out.push(n || 'Computer ' + (out.length + 1)); } });
    return out;
  }
  // tickets this device hasn't seen lately come first
  function deck() {
    var seen = lsGet(SEEN, []), a = M.tickets.map(function (t, i) { return { i: i, w: (seen.indexOf(t.q) >= 0 ? 10 : 0) + Math.random() }; });
    return a.sort(function (x, y) { return x.w - y.w; }).map(function (x) { return x.i; });
  }
  function startLocal(cfg) { clearGame(); lastCfg = cfg; G = C.newGame(Object.assign({ deck: deck() }, cfg)); screen = 'game'; Kit.gameStart(); window.scrollTo(0, 0); changed(); }
  Kit.init({ id: KEY, codeBar: true,
    snap: '.ws', snapHide: function () { return G && G.mode === 'pass' ? '.pad, .sent' : null; },
    onNew: function () { showSetup(); }, undo: undo,
    menu: [
      { icon: 'history', label: 'Past games', onClick: pastGames },
      { icon: 'music', label: 'Diner music', get sub() { return Snd.musicOn() ? 'On' : 'Off'; }, onClick: function () { var v = !Snd.musicOn(); Snd.setMusic(v); Kit.toast(v ? 'The diner music is on' : 'The diner music is off'); } },
      { icon: 'globe', label: 'Play online', sub: 'Everyone on their own phone', when: function () { return !net.mode && screen !== 'lobby'; }, onClick: function () { goLobby(); } },
      { icon: 'logout', label: 'Leave the online game', when: function () { return !!net.mode; }, onClick: function () { leaveOnline(true); } }
    ], rules: RULES });

  // ═══ Online ══════════════════════════════════════════════════════════════
  // The host's device runs the game and sends each phone only its own view. net.tv: the host is the big screen, with no
  // seat of its own; the first person who sat down can then start and move on from their phone (net.cap there).
  var net = { mode: null, table: null, peer: null, roster: [], lobby: null, wait: null, nextPid: 1, view: null, myName: '', hostName: '', cfg: null, myPid: null, tv: false, cap: false, code: null, back: 0 };
  function netMe() { var m = lsGet(NETME, {}) || {}, mn = ''; try { mn = localStorage.getItem('my_name') || ''; } catch (e) {} return m.name || mn || ''; }
  function closeLobby() { if (net.lobby) { net.lobby.close(); net.lobby = null; } }
  function busy(t) { app.className = 'stage'; app.innerHTML = ''; app.appendChild(el('div', { class: 'ol' }, [el('div', { class: 'ol-row' }, [el('i', { class: 'ol-spin' }), el('div', { class: 'grow' }, [el('b', { text: t })])])])); }
  function goLobby() {
    leaveOnline(false); clearGame(); screen = 'lobby'; app.className = 'stage'; app.innerHTML = ''; window.scrollTo(0, 0);
    net.lobby = Online.lobby(app, { game: KEY, title: 'Play Online', intro: 'Everyone writes on their own phone or tablet. Up to ' + MAXP + ' players.', me: { name: netMe() },
      onName: function (n) { lsSet(NETME, { name: n }); }, onHost: function (me) { return hostTable(me.name); }, onJoin: function (code, room, me) { return joinTable(code, me.name); }, onSolo: showSetup, solo: 'Back to setup',
      sub: function (r) { var n = r.n || 1; return r.status === 'playing' ? 'Playing now' : n + (n === 1 ? ' person waiting' : ' people waiting'); }, note: 'Each device connects straight to the host’s.' });
  }
  function hostTable(name) {
    closeLobby(); clearGame(); busy('Opening your table…');
    var cf = net.cfg || (net.cfg = { timer: 90, len: 'full', bots: [], tv: false }), tv = !!cf.tv;
    return Online.host({ game: KEY, name: name, max: tv ? MAXP + 1 : MAXP, min: 2, screen: tv ? null : app }).then(function (table) {
      table.on('fail', function (e) { Kit.toast('Couldn’t open a table. ' + Online.errText(e)); leaveOnline(false); goLobby(); });
      net.mode = 'host'; net.table = table; net.tv = tv; net.myName = tv ? '' : name; net.nextPid = 1; net.code = table.code;
      net.roster = tv ? [] : [{ pid: 0, name: name, host: true }];
      table.on('peer', function (peer) {
        var r = net.roster.filter(function (x) { return x.dev && x.dev === peer.id; })[0], back = !!r;
        if (r) { if (r.peer && r.peer !== peer) r.peer._pid = -1; r.peer = peer; }
        else {
          var gp = G && G.ph !== 'over' ? G.players.filter(function (p) { return p.dev && p.dev === peer.id; })[0] : null;
          if (gp) { r = { pid: gp.pid, name: gp.name, dev: peer.id, peer: peer }; back = true; } else r = { pid: net.nextPid++, name: uniqueName(peer.name), dev: peer.id, peer: peer };
          net.roster.push(r);
        }
        peer._pid = r.pid; peer.send({ t: 'hi', you: r.pid, name: r.name, tv: net.tv }, true);
        Kit.toast(r.name + (back ? ' is back' : ' sat down')); Snd.fx('door');
        if (G && G.ph !== 'over') {
          var i = idxOfPid(r.pid);
          if (i < 0) C.join(G, { name: r.name, color: Kit.color(G.players.length), pid: r.pid, dev: r.dev }); else { G.players[i].gone = false; G.players[i].away = 0; }
          changed();
        }
        sendRoster();
      });
      table.on('leave', function (peer, why) {
        var r = net.roster.filter(function (x) { return x.peer === peer; })[0]; if (!r) return;
        net.roster = net.roster.filter(function (x) { return x !== r; });
        var i = idxOfPid(r.pid), g = G;
        if (g && i >= 0 && g.ph !== 'over') {
          // someone whose phone dropped has 25 seconds to come back before the kitchen goes on without them
          if (why === 'left') { g.players[i].gone = true; Kit.toast(r.name + ' left'); }
          else {
            var p = g.players[i], at = p.away = Date.now(); Kit.toast(r.name + '’s phone dropped out');
            setTimeout(function () { if (G === g && p.away === at) { p.gone = true; p.away = 0; changed(); } }, 25000);
          }
          changed();
        } else Kit.toast(r.name + ' left');
        sendRoster();
      });
      table.on('msg', function (peer, m) {
        var cap = net.tv && capPid() === peer._pid;
        if (m.t === 'go') { if (cap && !G) hostStart(); return; }
        if (m.t === 'back') { if (cap && G && G.ph === 'over') { var w = document.querySelector('.k-win'); if (w) w.remove(); backToTable(); } return; }
        if (m.t !== 'a' || !G || !m.a) return;
        var a = m.a, i = idxOfPid(peer._pid); if (i < 0) return;
        if (a.t === 'cook' || a.t === 'next') { if (!cap || a.k !== G.ph + G.r + ':' + G.ti) return; }
        else if (a.t !== 'ans' && a.t !== 'tip') return;
        if (C.apply(G, i, a)) changed();
      });
      showWait();
    }).catch(function (e) { Kit.toast('Couldn’t open a table. ' + Online.errText(e)); goLobby(); });
  }
  function uniqueName(n) { var base = String(n || 'Player').slice(0, 14), k = 2, out = base; function has(x) { x = x.toLowerCase(); return net.roster.some(function (r) { return r.name.toLowerCase() === x; }) || (G && G.players.some(function (p) { return p.name.toLowerCase() === x; })); } while (has(out)) out = base + ' ' + k++; return out; }
  function rosterFor(pid) { return { t: 'ro', tv: net.tv, cap: net.tv && capPid() === pid, ro: net.roster.map(function (r) { return { pid: r.pid, name: r.name, host: !!r.host }; }) }; }
  function sendRoster() { net.roster.forEach(function (r) { if (r.peer) r.peer.send(rosterFor(r.pid), true); }); if (!G) updWait(net.roster, net.tv ? -1 : 0); }
  function waitPlayers(ro, me) { return ro.map(function (r, i) { return { name: r.name, host: !!r.host, me: r.pid === me, color: Kit.color(i) }; }); }
  function updWait(ro, me) { if (net.wait) net.wait.update(waitPlayers(ro, me)); }
  function showWait() {
    clearGame(); screen = 'wait'; app.className = 'stage'; app.innerHTML = ''; window.scrollTo(0, 0);
    var leave = function () { leaveOnline(false); goLobby(); };
    if (net.mode === 'host') {
      net.table.setStatus('open', '');
      var b = ((net.cfg && net.cfg.bots) || []).length;
      if (net.tv) { net.wait = counterRoom({ tv: true, code: net.table.code }); updWait(net.roster, -1); }
      else net.wait = Online.waitRoom(app, { code: net.table.code, host: true, max: MAXP, min: 2, table: net.table, players: waitPlayers(net.roster, 0), onStart: hostStart, onLeave: leave,
        note: b ? 'You need two or more people, and the ' + (b === 1 ? 'computer cook' : b + ' computer cooks') + ' you seated will play too. People can join while you play.' : 'You need two or more people. With only two, a computer cook joins you. People can join while you play.' });
    } else if (net.mode === 'guest') {
      if (net.tv) net.wait = counterRoom({ cap: net.cap }); else net.wait = Online.waitRoom(app, { code: null, host: false, hostName: net.hostName, max: MAXP, min: 2, players: [], onLeave: leave });
      updWait(net.roster, net.myPid);
    }
  }
  // The counter before the shift: on the big screen the code to join with, and everyone who has sat down; on a phone at a
  // big-screen table, the same counter with a Start button for the first person there
  function counterRoom(o) {
    app.className = 'wsapp'; app.innerHTML = '';
    var s = shape(), stools = el('div', { class: 'stools' }), go = null, msg = el('p', { class: 'wt' }), kids = [sky()];
    if (o.tv) {
      var letters = el('div', { class: 'code', 'aria-label': 'Table code ' + o.code.split('').join(' ') }); o.code.split('').forEach(function (c, i) { letters.appendChild(el('b', { style: { '--i': i }, text: c })); });
      var qr = el('div', { class: 'qr' });
      kids.push(el('section', { class: 'join' }, [el('div', { class: 'jl' }, [el('h2', { text: 'Pull up a stool' }), el('p', { text: 'Point your phone’s camera at the square, and you’re in.' }), el('p', { class: 'or2', text: 'Or open The Wobbly Spoon on your phone, choose Play online, and join with this code:' }), letters]), qr]));
      drawQr(qr, location.origin + location.pathname + '?join=' + o.code);
    } else kids.push(el('section', { class: 'open' }, [el('div', { class: 'om' }, [el('div', { class: 'marge', html: Art.marge() }), bubble('Take a stool. Your phone is your order pad, so keep it to yourself.')])]));
    if (o.tv || o.cap) go = el('button', { type: 'button', class: 'go', html: Kit.icon('flame') + '<span>Start the shift</span>', onclick: function () { if (o.tv) hostStart(); else { Kit.sfx('tap'); net.peer.send({ t: 'go' }, true); } } });
    kids.push(el('div', { class: 'counter' }, [stools, el('section', { class: 'act' }, [msg, go])]));
    app.appendChild(el('div', { class: 'ws wait ' + s + (o.tv ? ' tv' : ''), style: { '--u': unit(s).toFixed(3) } }, kids));
    var had = {};
    return { cr: o, update: function (pl) {
      stools.innerHTML = ''; stools.style.setProperty('--n', Math.max(4, s === 'row' ? Math.max(6, Math.min(12, pl.length)) : pl.length > 8 ? 6 : 4));
      pl.forEach(function (p) { stools.appendChild(el('div', { class: 'stool' + (had[p.name] ? '' : ' in') + (p.me ? ' me' : ''), style: { '--c': p.color } }, [who(p), el('span', { class: 'nm', text: short(p.name) })])); had[p.name] = 1; });
      var n = pl.length;
      if (o.tv) for (var i = n; i < Math.max(3, Math.min(MAXP, n + 1)); i++) stools.appendChild(el('div', { class: 'stool free' }));
      QA('.stool .nm').forEach(function (e) { ease(e, 7.8); });
      if (go) { go.disabled = !n; go.classList.toggle('ready', n > 1); }
      var need = C.MINP - n;
      msg.textContent = o.tv ? (!n ? 'Nobody’s here yet' : n === 1 ? pl[0].name + ' is here. ' + 'The computer fills in if there are fewer than 3 of you.' : need > 0 ? 'A computer cook makes three.' : plural(n, 'cook') + ' at the counter') : o.cap ? 'You sat down first, so you start the shift when everyone is here.' : 'The shift starts soon';
    } };
  }
  function drawQr(box, url) {
    function go() { try { var q = window.qrcode(0, 'M'); q.addData(url); q.make(); var n = q.getModuleCount(), d = ''; for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + x + ' ' + y + 'h1v1h-1z'; box.innerHTML = '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="A code to scan with your phone"><path fill="#fff" d="M-2-2h' + (n + 4) + 'v' + (n + 4) + 'h-' + (n + 4) + 'z"/><path fill="#1d1733" d="' + d + '"/></svg>'; } catch (e) { box.remove(); } }
    if (window.qrcode) return go();
    var s = document.createElement('script'); s.src = '../qr.js'; s.onload = go; s.onerror = function () { box.remove(); }; document.head.appendChild(s);
  }
  function hostStart() {
    var n = net.roster.length; if (n < (net.tv ? 1 : 2)) { Kit.toast('You need at least ' + (net.tv ? 'one person' : 'two people')); return Promise.resolve(); }
    var pl = net.roster.map(function (r, i) { return { name: r.name, color: Kit.color(i), cpu: false, pid: r.pid, dev: r.dev }; }), taken = pl.map(function (p) { return p.name.toLowerCase(); });
    ((net.cfg && net.cfg.bots) || []).forEach(function (b) { if (pl.length < MAXP && taken.indexOf(b.toLowerCase()) < 0) { taken.push(b.toLowerCase()); pl.push({ name: b, color: Kit.color(pl.length), cpu: true, pid: -1 }); } });
    if (pl.length < C.MINP) Kit.cpuNames(C.MINP - pl.length, pl.map(function (p) { return p.name; }), 8).forEach(function (b) { pl.push({ name: b, color: Kit.color(pl.length), cpu: true, pid: -1 }); });
    clearGame(); net.wait = null;
    G = C.newGame({ mode: 'online', players: pl, timer: net.cfg.timer, len: net.cfg.len, deck: deck() }); screen = 'game';
    Kit.gameStart(); changed(); return Promise.resolve();
  }
  function netSync() {
    if (net.mode !== 'host' || !G) return;
    net.roster.forEach(function (r) { if (!r.peer) return; var i = idxOfPid(r.pid); if (i >= 0) r.peer.send({ t: 'v', v: viewFor(i) }, true); });
    net.table.setStatus(G.ph === 'over' ? 'open' : 'playing', G.ph === 'over' ? '' : 'Order ' + (G.r + 1) + ' of ' + G.plan.length);
  }
  function backToTable() {
    if (net.mode === 'host' && net.table && !net.table.closed) { showWait(); net.table.broadcast({ t: 'wait' }, true); sendRoster(); return; }
    leaveOnline(false); goLobby();
  }
  // the table this phone is at, kept on the device so that a page the browser let go can sit down again (20 minutes)
  function backSet() { if (net.mode === 'guest') lsSet(BACK, { c: net.code, n: net.myName, h: net.hostName, at: Date.now() }); }
  function backGet() { var b = lsGet(BACK, null); return b && b.c && Date.now() - b.at < 20 * 60000 ? b : null; }
  function joinTable(code, name, quiet) {
    closeLobby(); if (!quiet) { clearGame(); busy('Finding your stool…'); }
    code = String(code).toUpperCase();
    return Online.join(code, { game: KEY, name: name, min: 2, screen: quiet ? null : app }).then(function (peer) {
      if (quiet && !net.back) { peer.close(); return; }
      net.mode = 'guest'; net.peer = peer; net.hostName = peer.name; net.myName = name; net.code = code; net.roster = []; net.myPid = null; net.view = null; net.back = 0; note('');
      backSet();
      peer.on('msg', guestMsg);
      peer.on('close', function (why) {
        if (net.peer !== peer) return; net.peer = null;
        if (why === 'host' || why === 'left') { lsSet(BACK, null); net.mode = null; Kit.toast('The table has closed'); if (!(lastV && lastV.ph === 'over')) goLobby(); return; }
        comeBack(code, name, 25000);
      });
      if (!quiet) showWait();
    }).catch(function (e) {
      if (quiet) throw e;
      var msg = e && e.nat ? e.message : Online.errText(e); if (e && e.nat) Kit.sheet({ title: 'Couldn’t connect', html: '<p>' + esc(msg) + '</p>' }); else Kit.toast(msg);
      lsSet(BACK, null); goLobby();
    });
  }
  // the link dropped (the phone slept, or switched apps): the game stays on the screen and the phone sits down again
  function comeBack(code, name, ms) {
    var until = net.back = Date.now() + ms, k = 0; net.mode = 'guest'; note('Getting you back to the table…');
    (function go() {
      if (net.back !== until) return;
      if (document.hidden) { net.back = until = Date.now() + ms; setTimeout(go, 700); return; }
      joinTable(code, name, true).catch(function () {
        if (net.back !== until) return;
        if (Date.now() < until) { setTimeout(go, Math.min(3000, 600 * ++k)); return; }
        net.back = 0; net.mode = null; note(''); Kit.toast('Couldn’t reach the table. Join it again from the list.'); goLobby();
      });
    })();
  }
  function note(t) { var n = document.querySelector('.ws-note'); if (!t) { if (n) n.remove(); return; } if (!n) { n = el('div', { class: 'ws-note', role: 'status' }); document.body.appendChild(n); } n.innerHTML = '<i class="ol-spin"></i>'; n.appendChild(el('span', { text: t })); }
  function guestMsg(m) {
    if (m.t === 'hi') { net.myPid = m.you; if (m.name) net.myName = m.name; net.tv = !!m.tv; backSet(); return; }
    if (m.t === 'ro') {
      var ch = net.tv !== !!m.tv || net.cap !== !!m.cap; net.roster = m.ro; net.tv = !!m.tv; net.cap = !!m.cap;
      if (screen === 'wait' && (ch || (net.tv && !(net.wait && net.wait.cr)))) showWait(); else if (screen === 'wait') updWait(m.ro, net.myPid);
      return;
    }
    if (m.t === 'wait') { net.view = null; var w = document.querySelector('.k-win'); if (w) w.remove(); showWait(); return; }
    if (m.t === 'v') {
      var V = m.v; if (V.ws !== 1) { Kit.toast('The host’s copy of the game needs updating'); return; }
      if (screen !== 'game') { net.wait = null; clearGame(); screen = 'game'; Kit.gameStart(); }
      var k = V.ph + V.r + ':' + V.ti, dl = V.left == null ? 0 : Date.now() + V.left;
      if (!dl || !ui.dl || ui.dlk !== k || Math.abs(ui.dl - dl) > 1500) { ui.dl = dl; ui.dlk = k; }
      // (an answer still on its way to the host when this view left it)
      if (ui.sent === tagNow(V) && lastV && tagNow(lastV) === tagNow(V)) { if (V.ph === 'write' && V.mine == null) V.mine = lastV.mine; if (V.ph === 'tip' && !V.gave) V.gave = lastV.gave; }
      net.view = V; backSet(); render(V);
      if (V.ph === 'over' && !finished) finish();
    }
  }
  function leaveOnline(ask) {
    if (!net.mode) { closeLobby(); return; }
    if (ask) {
      Kit.confirm(screen === 'game' ? 'Leave the game?' : 'Leave the table?', { ok: 'Leave', body: net.mode === 'host' ? 'The game ends for everyone at your table.' : 'You can sit down again with the table’s code.' }).then(function (ok) { if (ok) { leaveOnline(false); goLobby(); } });
      return;
    }
    net.back = 0; note(''); if (net.mode === 'guest') lsSet(BACK, null);
    closeLinks(); net.mode = null; net.wait = null; net.roster = []; net.view = null; net.tv = false; net.cap = false;
    if (G && G.mode === 'online') { G = null; gen++; clearTimeout(botT); }
    closeLobby(); Snd.music(false);
  }
  function closeLinks() { if (net.table) { net.table.close(); net.table = null; } if (net.peer) { var p = net.peer; net.peer = null; p.close(ui && screen !== 'game' ? undefined : 'lost'); } }
  window.addEventListener('pagehide', function (e) { if (net.mode === 'host') closeLinks(); else if (net.peer) { var p = net.peer; net.peer = null; p.close('lost'); net.gone = true; } });
  window.addEventListener('pageshow', function (e) { if (e.persisted && (net.gone || net.mode)) location.reload(); });

  // a phone that opened the table's link: straight in, or its name first
  function joinLink(code) {
    var n = netMe(); if (n) return joinTable(code, n);
    app.className = 'wsapp'; app.innerHTML = ''; screen = 'name'; var s = shape();
    var inp = el('input', { type: 'text', maxlength: 14, autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'go', placeholder: 'Your name', 'aria-label': 'Your name', 'data-osk': 'name' });
    function go() { var v = C.clean(inp.value).slice(0, 14); if (!v) { Kit.haptic('error'); inp.focus(); return; } lsSet(NETME, { name: v }); joinTable(code, v); }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    app.appendChild(el('div', { class: 'ws wait nm-in ' + s, style: { '--u': unit(s).toFixed(3) } }, [sky(), el('section', { class: 'open' }, [el('div', { class: 'om' }, [el('div', { class: 'marge', html: Art.marge() }), bubble('Welcome in! What do I write on your name tag?')])]),
      el('div', { class: 'counter' }, [el('label', { class: 'ntag', 'data-osk-view': '1' }, [el('span', { text: 'Hello, my name is' }), inp]), el('section', { class: 'act' }, [el('button', { type: 'button', class: 'go ready', html: '<span>Sit down</span>', onclick: go })])])]));
  }

  // ═══ A new window size ═══════════════════════════════════════════════════
  var rz = 0;
  function relay() {
    if (rz) return; rz = requestAnimationFrame(function () {
      rz = 0; if (!Q('.ws')) return;
      var go = function () {
        if (screen === 'wait' && net.wait && net.wait.cr) { net.wait = counterRoom(net.wait.cr); updWait(net.roster, net.mode === 'host' ? -1 : net.myPid); }
        else if (screen === 'game' && lastV) { var ta = Q('.pad textarea'), foc = ta && document.activeElement === ta; if (lastV.ph === 'over') renderOver(lastV); else render(lastV); if (foc && (ta = Q('.pad textarea'))) ta.focus({ preventScroll: true }); }
        else { var u = Q('.ws'), s = shape(); u.classList.remove('row', 'col'); u.classList.add(s); u.style.setProperty('--u', unit(s).toFixed(3)); }
      };
      var was = Q('.ws').classList.contains('row') ? 'row' : 'col'; if (was !== shape() && !document.documentElement.classList.contains('k-kb')) Kit.glide(go); else go();
    });
  }
  window.addEventListener('resize', relay);
  new MutationObserver(function () { if (screen === 'game' && Q('.ws')) requestAnimationFrame(fit); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { var b = Q('.plates'); if (b) delete b.dataset.f; if (Q('.ws')) fit(); });

  // ═══ Test hooks ══════════════════════════════════════════════════════════
  window.__ws = { state: function () { return G; }, view: function () { return lastV; }, net: net, ui: function () { return ui; }, core: C, kick: function () { changed(); }, hold: function (v) { ui.hold = v; schedule(); }, local: startLocal, setup: showSetup,
    draft: function (t) { draft = t; var a = Q('.pad textarea'); if (a) { a.value = t; a.dispatchEvent(new Event('input')); } }, send: sendAns, coin: putCoin, tip: sendTip, next: next, end: endReveal,
    host: function (n, cfg) { net.cfg = Object.assign({ timer: 90, len: 'full', bots: [], tv: false }, cfg); return hostTable(n || 'Ann'); }, join: joinTable, start: hostStart, drop: function () { if (net.peer) net.peer.close('lost'); } };

  // ═══ Boot ════════════════════════════════════════════════════════════════
  (function () {
    resetUi();
    var j = /[?&]join=([A-Za-z]{4})(?:&|#|$)/.exec(location.search), b = backGet(), saved = lsGet(SAVE, null);
    if (j) { try { history.replaceState(null, '', location.pathname); } catch (e) {} joinLink(j[1].toUpperCase()); return; }
    if (b && !DEMO && !/[?&](defaults|ksnap)=/.test(location.search)) { net.code = b.c; busy('Getting you back to the table…'); joinTable(b.c, b.n).catch(function () {}); return; }
    if (/[?&]online=1/.test(location.search)) { goLobby(); return; }
    if (saved && saved.G && saved.G.ws === 1 && saved.G.ph !== 'over' && saved.G.mode !== 'online' && (saved.q || []).every(function (q, i) { var t = saved.G.tabs[i]; return t && M.tickets[t.k] && M.tickets[t.k].q === q; })) {
      G = saved.G; lastCfg = saved.cfg || null; screen = 'game'; var now = Date.now();
      if (G.deadline) G.deadline = Math.max(G.deadline, now + 30000); if (G.ph === 'open') G.goAt = now + 4000;
      changed(); return;
    }
    if (saved) clearSave();
    showSetup();
  })();
})();
