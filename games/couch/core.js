// ═══════════════════════════════════════════════════════════════════════════
// Couch games, the shared rules part: the plain-JSON state both TV party games (Wisecrackers, Weigh Off) keep, and
// the few moves on it they share. No page, no clock of its own: the host's page (couch.js) and Node run it alike.
//
//   G = { v, id, mode: 'tv' | 'each' | 'one', opts, phase, k (a new number for every scene), t0, ms (how long the scene
//         lasts, 0: until everyone has done their part), players: [{pid, name, dev, color, look, cpu, gone, goneAt, score,
//         was (the score before this round), from (the first round this player is dealt in), lv (a computer player's level, or
//         its sense of humor: one of the choices of the game's robot option)}] }
//
// A game's own core: { MIN, MAX, begin(G), next(G), act(G, i, a) -> bool, need(G, i) -> 'write' | 'vote' | … | null,
//   bot(G, i) -> action, botWait(G) -> [least, most] ms, pub(G) (what the show draws), you(G, i) (what player i's own
//   screen needs), rank by score }
// ═══════════════════════════════════════════════════════════════════════════
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.CouchCore = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[rnd(a.length)]; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  // on to another scene
  function go(G, phase, ms, more) {
    G.phase = phase; G.k = (G.k || 0) + 1; G.ms = ms || 0; G.t0 = Date.now(); G.ready = null;
    if (more) for (var x in more) G[x] = more[x];
    return G;
  }
  // the players dealt into this round (someone who joined part way is dealt in from the next one, and votes until then)
  function dealt(G) { return range(G.players.length).filter(function (i) { return !G.players[i].left && (G.players[i].from || 0) <= (G.round || 0); }); }
  // n prompts nobody here has had lately. seen: indexes, longest ago first (couch.js keeps them for the account, so a prompt
  // comes back only once every other one has been used). The first fam of them suit everybody; with grown set, about half of
  // what is dealt is from the ones after those for as long as there are new ones.
  function fresh(n, total, seen, fam, grown) {
    var s = {}; (seen || []).forEach(function (x, i) { s[x] = i + 1; }); fam = fam || total;
    var F = shuffle(range(fam)), X = grown && total > fam ? shuffle(range(total).slice(fam)) : [], isNew = function (i) { return !s[i]; }, f = F.filter(isNew), x = X.filter(isNew).slice(0, Math.ceil(n / 2));
    var a = x.concat(f).slice(0, n); if (a.length < n) a = a.concat(X.filter(isNew).filter(function (i) { return a.indexOf(i) < 0; }));
    if (a.length < n) a = a.concat(F.concat(X).filter(function (i) { return s[i]; }).sort(function (p, q) { return s[p] - s[q]; }));
    return shuffle(a.slice(0, n));
  }
  function ranks(G) {
    var o = range(G.players.length).sort(function (a, b) { return G.players[b].score - G.players[a].score || a - b; }), r = [], last = null, at = 0;
    o.forEach(function (i, k) { if (last === null || G.players[i].score !== last) { at = k + 1; last = G.players[i].score; } r[i] = at; });
    return { order: o, place: r };
  }
  function norm(s) { s = String(s || '').toLowerCase().trim(); return s.replace(/&/g, 'and').replace(/['’]/g, '').replace(/[^a-z0-9\u00c0-\uffff]+/g, ' ').replace(/^ ?(a|an|the|my|your) /, '').trim() || s; }
  function clean(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[])'(?=\S+')/g, '$1‘').replace(/'/g, '’').slice(0, max || 80); }
  function face(G, i) { var p = G.players[i]; return { i: i, name: p.name, color: p.color, look: p.look, cpu: !!p.cpu, lv: p.cpu ? p.lv : undefined, gone: !!p.gone, score: p.score }; }
  // "Get ready": everyone here has tapped, or the scene's time is up
  function readyNeed(G, i) { var p = G.players[i]; return p.cpu || p.left || (G.ready && G.ready[i]) ? null : 'ready'; }
  function readyAct(G, i) { if (!G.ready) G.ready = {}; if (G.ready[i]) return false; G.ready[i] = 1; return true; }
  function readyList(G) { return range(G.players.length).filter(function (i) { return G.players[i].cpu || (G.ready && G.ready[i]); }); }
  return { rnd: rnd, shuffle: shuffle, pick: pick, range: range, go: go, dealt: dealt, fresh: fresh, ranks: ranks, norm: norm, clean: clean, face: face,
    readyNeed: readyNeed, readyAct: readyAct, readyList: readyList };
});
