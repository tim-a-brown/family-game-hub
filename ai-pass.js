/* An OK before anything that costs money runs (Tim, 2026-12-24: "lock them all" so others "can ask to authorize").
   The server decides (functions/index.js, An OK from the owner): the owner's Google account goes straight through, and
   anyone else needs an OK that the owner gives once or always. This file only draws it: the ask for everyone else, and
   the answer for the owner.
   AIPass.need(what, go): go() runs at once when this account may, else the ask opens and go() runs when the OK comes.
   what: 'cards' (a set made with AI), 'spell' (the spelling listener), 'board' (a squares board from a photo).
   AIPass.mark(button, what): a small lock on the button until there is an OK.
   AIPass.lost(what, go): the server said locked in the middle of something (an OK that ran out): the ask opens again.
   AIPass.now(what): what this device last heard ('yes', 'ask', 'wait', 'no' or null), for a press that can't wait.
   AIPass.body(o): o with the account's sign-in, for a call of the page's own. AIPass.owner(): the owner is signed in. */
(function () {
  'use strict';
  if (window.AIPass) return;
  var URL_ = 'https://us-central1-familygames-da3e5.cloudfunctions.net/flashcardsAi';
  var OWNER = 'b8736d5a5c9be8c59da9e6774384f87d92dfada0e77b86795b402ce390253016';   // SHA-256 of the owner's address, only for what to draw
  var WHAT = { cards: ['sparkle', 'Make flashcards', 'flashcards'], spell: ['mic', 'Hear spelling', 'flashcards'], board: ['camera', 'Read a board', 'sportsbook'] };
  var el = Kit.el, icon = Kit.icon, own = null, known = {}, waiting = [], allowed = [], told = null;
  var MIC = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
  function pic(what) { var w = WHAT[what] || WHAT.cards; return w[0] === 'mic' ? MIC : icon(w[0]); }
  function game(what) { return window.GameIcon ? GameIcon((WHAT[what] || WHAT.cards)[2]) : icon('gamepad'); }
  function acct() { return window.FGHSync && FGHSync.acctKey ? FGHSync.acctKey() : null; }
  // this device's own key: a PIN's OK holds only on the device that asked (four digits are easy to guess)
  function dev() {
    var k = 'gn_ai_key_dev', v = null; try { v = localStorage.getItem(k); } catch (e) {}
    if (!/^[a-z0-9]{32}$/.test(v || '')) {
      v = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(32)), function (x) { return (x % 36).toString(36); }).join('');
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    return v;
  }
  function body(o, fresh) {
    return (window.FGHSync && FGHSync.idToken ? FGHSync.idToken(!!fresh) : Promise.resolve(null)).catch(function () { return null; }).then(function (tok) {
      o.acct = acct(); if (tok) o.idToken = tok; else { delete o.idToken; o.dev = dev(); } return o;
    });
  }
  function call(o, fresh) {
    return body(o, fresh).then(function (b) {
      return fetch(localStorage.getItem('flashcards_ai_url') || URL_, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && !fresh && /^g:/.test(acct() || '')) return call(o, true);
        if (!r.ok) throw Object.assign(new Error(j.error || 'That didn’t work. Try again.'), { why: j.why });
        return j;
      });
    }, function () { throw new Error('Can’t reach Game Night right now'); });
  }
  function owner() {
    var g = window.FGHSync && FGHSync.isGoogle && FGHSync.isGoogle() && FGHSync.gmail ? String(FGHSync.gmail() || '').trim().toLowerCase() : '';
    if (!g || !window.crypto || !crypto.subtle) return Promise.resolve(false);
    if (own && own.g === g) return own.p;
    own = { g: g, p: crypto.subtle.digest('SHA-256', new TextEncoder().encode(g)).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') === OWNER;
    }).catch(function () { return false; }) };
    return own.p;
  }
  function state(what, max) {
    var k = known[what]; if (k && k.a === acct() && Date.now() - k.t < (max == null ? 60000 : max)) return Promise.resolve(k.s);
    return owner().then(function (o) { return o ? { state: 'yes' } : call({ op: 'pass', what: what }); }).then(function (j) { return note(what, j.state); });
  }
  function note(what, s) { known[what] = { a: acct(), t: Date.now(), s: s }; paintMarks(); return s; }

  // ── The lock on a button ──
  var marks = [];
  function mark(b, what) {
    if (!b || !acct()) return b;
    marks = marks.filter(function (m) { return m.b.isConnected || m.n; }); marks.push({ b: b, what: what, n: 1 });
    state(what).catch(function () {});
    paintMarks(); setTimeout(function () { marks.forEach(function (m) { m.n = 0; }); }, 2000);
    return b;
  }
  function paintMarks() {
    marks.forEach(function (m) {
      var k = known[m.what], on = !!k && k.a === acct() && k.s !== 'yes', i = m.b.querySelector(':scope > .aip-lk');
      if (on && !i) { m.b.classList.add('aip-on'); m.b.appendChild(el('i', { class: 'aip-lk', 'aria-hidden': 'true' })); i = m.b.lastChild; }
      if (on) { i.className = 'aip-lk ' + k.s; i.innerHTML = icon(k.s === 'wait' ? 'clock' : 'lock'); }
      else if (i) { i.remove(); m.b.classList.remove('aip-on'); }
    });
  }

  // ── Asking ──
  function need(what, go) {
    if (!acct()) { Kit.toast('Sign in to Game Night first'); return; }
    var k = known[what];
    if (k && k.a === acct() && k.s === 'yes' && Date.now() - k.t < 60000) { go(); return; }
    // (the owner, and an OK this device already knows of, never wait for the check)
    owner().then(function (o) {
      if (o) { go(); return; }
      state(what, 3000).then(function (s) { if (s === 'yes') go(); else ask(what, go, s); }, function (e) { Kit.toast(e.message); });
    });
  }
  function lost(what, go) { delete known[what]; state(what, 0).then(function (s) { if (s !== 'yes') ask(what, go, s); else if (go) go(); }, function (e) { Kit.toast(e.message); }); }
  var open = null;
  function ask(what, go, st) {
    if (open) return;
    var ring = el('div', { class: 'aip-pic' }, [el('span', { class: 'aip-g', html: game(what) }), el('i', { class: 'aip-b' })]);
    var h = el('h2', { class: 'aip-h' }), act = el('div', { class: 'aip-act' }), t = 0, s, done = false;
    var node = el('div', { class: 'aip' }, [ring, h, act]);
    function btn(cls, txt, fn) { return el('button', { type: 'button', class: 'btn btn-block ' + cls, text: txt, onclick: fn }); }
    function draw(x) {
      st = x; clearTimeout(t); ring.className = 'aip-pic ' + x; act.innerHTML = '';
      ring.lastChild.innerHTML = icon(x === 'wait' ? 'clock' : x === 'yes' ? 'check' : x === 'no' ? 'close' : 'lock');
      h.textContent = x === 'wait' ? 'Waiting for an OK' : x === 'yes' ? 'You’re in' : x === 'no' ? 'Not this time' : 'This one needs an OK';
      if (x === 'ask') act.appendChild(btn('btn-primary', 'Ask', function (e) {
        e.currentTarget.disabled = true; Kit.sfx('tap');
        call({ op: 'ask', what: what }).then(function (j) { got(j.state); Kit.haptic('success'); }, function (er) { Kit.toast(er.message); draw('ask'); });
      }));
      if (x === 'wait') { act.appendChild(btn('btn-ghost', 'Take it back', function () { call({ op: 'unask' }).then(function (j) { note(what, j.state); }).catch(function () {}); s.close(); })); t = setTimeout(look, 4000); }
      if (x === 'no') act.appendChild(btn('btn-soft', 'Close', function () { s.close(); }));
      if (x === 'yes') { done = true; Kit.sfx('good'); Kit.haptic('success'); t = setTimeout(function () { s.close(); if (go) go(true); }, 900); }
    }
    function got(x) { note(what, x); if (open) draw(x); }
    function look() {
      if (!open) return;
      if (document.hidden) { t = setTimeout(look, 4000); return; }
      call({ op: 'pass', what: what }).then(function (j) { if (!open || done) return; if (j.state !== st) got(j.state); else t = setTimeout(look, 4000); }, function () { t = setTimeout(look, 8000); });
    }
    s = Kit.sheet({ node: node, onClose: function () { open = null; clearTimeout(t); } }); open = s;
    draw(st);
  }

  // ── The owner's side: a request comes in as a banner and in Notifications, and is answered in one tap ──
  function took(j) {
    waiting = j.list.filter(function (x) { return x.state === 'wait'; }); allowed = j.list.filter(function (x) { return x.state === 'always'; });
    var first = told === null; told = told || {};
    waiting.forEach(function (x) {
      if (window.FGHSync && FGHSync.inboxAdd) FGHSync.inboxAdd({ id: 'ai:' + x.id, k: 'ai', name: x.name, what: x.what, at: x.at });
      if (told[x.id] !== x.at) { told[x.id] = x.at; if (!panel) banner(x, first ? waiting.length - 1 : 0); }
    });
    if (window.FGHSync && FGHSync.inboxRead && FGHSync.inboxList) FGHSync.inboxRead(FGHSync.inboxList().filter(function (n) { return n.k === 'ai' && !waiting.some(function (x) { return 'ai:' + x.id === n.id; }); }).map(function (n) { return n.id; }));
    if (panel) panel();
    return j;
  }
  var busy = false;
  function poll() { if (busy) return Promise.resolve(); busy = true; return call({ op: 'passes' }).then(took).catch(function () {}).then(function () { busy = false; }); }
  function watch() {
    owner().then(function (o) {
      if (!o || watch.on) return; watch.on = 1;
      setTimeout(poll, 1500);
      var last = 0; setInterval(function () { if (!document.hidden && (panel || Date.now() - last > 29000)) { last = Date.now(); poll(); } }, 5000);   // (every 5 s with the list open)
      document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(poll, 600); });
    });
  }
  var ban = null;
  function banner(x, more) {
    if (ban) ban.remove();
    var b = ban = el('div', { class: 'k-note k-turnban aip-ban', role: 'status', 'aria-label': x.name + ' is asking for an OK' }, [
      Kit.avatar.el(x.name, null, Kit.color(1)),
      el('span', { class: 'grow' }, [el('span', { class: 'yt', html: '<i></i>Asking' }), el('b', { text: x.name }), el('small', { text: more > 0 ? more + ' more waiting' : WHAT[x.what] ? WHAT[x.what][1] : '' })]),
      el('button', { type: 'button', class: 'go', 'aria-label': 'Answer ' + x.name }, [el('span', { html: icon('key') })])]);
    var off = function () { clearTimeout(b._t); b.classList.remove('show'); setTimeout(function () { b.remove(); }, 520); if (ban === b) ban = null; };
    b.querySelector('.go').onclick = function (e) { e.stopPropagation(); off(); manage(); };
    b.onclick = off;
    document.body.appendChild(b); void b.offsetWidth; b.classList.add('show'); Kit.sfx('pop'); Kit.haptic('light');
    b._t = setTimeout(off, 9000);
  }
  var panel = null;
  function manage() {
    if (panel) return;
    var box = el('div', { class: 'aip-m' }), s, sent = {};
    function answer(x, to, row) {
      sent[x.id] = 1; row.classList.add('gone'); Kit.sfx(to === 'no' || to === 'off' ? 'tap' : 'good'); Kit.haptic('light');
      call({ op: 'grant', id: x.id, to: to }).then(function (j) { delete sent[x.id]; took(j); }, function (e) { delete sent[x.id]; Kit.toast(e.message); draw(); });
    }
    function who(x) {
      return [el('span', { class: 'aip-f' }, [Kit.avatar.el(x.name, null, Kit.color(1))].concat(x.state === 'wait' ? [el('i', { html: pic(x.what) })] : [])),
        el('span', { class: 'grow' }, [el('b', { text: x.name }), el('small', { text: x.sub || '' })])];
    }
    function draw() {
      box.innerHTML = '';
      waiting.forEach(function (x) {
        var row = el('div', { class: 'aip-w' + (sent[x.id] ? ' gone' : '') });
        row.appendChild(el('div', { class: 'aip-r' }, who(x).concat([el('span', { class: 'aip-t', text: WHAT[x.what] ? WHAT[x.what][1] : '' })])));
        row.appendChild(el('div', { class: 'aip-a' }, [
          el('button', { type: 'button', class: 'btn btn-soft no', html: icon('close') + '<span>No</span>', onclick: function () { answer(x, 'no', row); } }),
          el('button', { type: 'button', class: 'btn btn-soft', html: icon('check') + '<span>Once</span>', onclick: function () { answer(x, 'once', row); } }),
          el('button', { type: 'button', class: 'btn btn-primary', html: icon('key') + '<span>Always</span>', onclick: function () { answer(x, 'always', row); } })]));
        box.appendChild(row);
      });
      if (allowed.length) {
        box.appendChild(el('h3', { class: 'aip-s', text: 'Always allowed' }));
        allowed.forEach(function (x) {
          var row = el('div', { class: 'aip-r aip-k' + (sent[x.id] ? ' gone' : '') }, who(x).concat([
            el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Stop allowing ' + x.name, html: icon('close'), onclick: function () { answer(x, 'off', row); } })]));
          box.appendChild(row);
        });
      }
      if (!box.firstChild) box.appendChild(el('div', { class: 'k-ib-empty' }, [el('span', { class: 'k-ib-bell', html: icon('key') }), el('b', { text: 'Nobody’s asking' })]));
    }
    panel = draw; draw(); poll();
    s = Kit.sheet({ title: 'AI access', node: box, actions: [{ label: 'Done', cls: 'btn-soft' }], onClose: function () { panel = null; } });
  }

  window.AIPass = { need: need, mark: mark, lost: lost, state: state, now: function (what) { var k = known[what]; return k && k.a === acct() ? k.s : null; }, dev: dev, body: body, owner: owner, mine: function () { return !!watch.on; }, manage: manage, waiting: function () { return waiting.length; }, asking: function (id) { return waiting.some(function (x) { return 'ai:' + x.id === id; }); }, _poll: poll };
  // back on the page: an OK may have come or gone meanwhile
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    var w = {}; marks.forEach(function (m) { if (m.b.isConnected) w[m.what] = 1; });
    Object.keys(w).forEach(function (k) { state(k, 5000).catch(function () {}); });
  });
  watch();
})();
