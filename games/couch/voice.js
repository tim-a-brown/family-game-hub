// The announcer: picks a line for the moment (lines.js), plays its clip, and tells the scene's host to show the same words.
// Clips are games/couch/voice/<id>.mp3, the id a short hash of the line. They come down quietly while people are joining. A line with
// no clip, or a show with the announcer off, is only shown. One line at a time: a new
// moment waits for the line before it to end, filler is only said into silence, and {cut} cuts in. A line still going when
// the scene changes is finished in the next one, by whoever hosts that.
//   CouchVoice.game(id); .fresh() a new game: every line may be said again; .warm() fetch the clips
//   .say(key | [keys], {i: which one, filler, cut}, show(text, ms)) -> was anything said
//   .off() / .set(on); .stop(); .left() ms of the line being said now
(function () {
  'use strict';
  var KEY = 'couch_voice_dev', HEARD = 'couch_heard_dev', gid = '', said = {}, heard = null, raw = {}, now = null, tries = 0;
  function id(t) { var h = 0x811c9dc5, i; for (i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return ((h >>> 0) % 60466176).toString(36); }
  function off() { try { return localStorage.getItem(KEY) === '0'; } catch (e) { return false; } }
  function pool(keys) { var L = window.CouchLines || {}, l = []; [].concat(keys).forEach(function (k) { l = l.concat((L[gid] || {})[k] || [], (L.all || {})[k] || []); }); [].concat(keys).forEach(function (k) { l = l.concat(((L.wait || {})[gid] || {})[k] || []); }); return l; }
  // the lines nobody has recorded yet (lines.js WAIT): said in the bubble only, so about one in four, unless nothing is heard anyway
  var mute = null; function waits(t) { if (!mute) { mute = {}; var W = (window.CouchLines || {}).wait || {}; Object.keys(W).forEach(function (g) { Object.keys(W[g]).forEach(function (k) { W[g][k].forEach(function (x) { mute[x] = 1; }); }); }); } return !!mute[t]; }
  function when() { if (!heard) { try { heard = JSON.parse(localStorage.getItem(HEARD) || '{}'); } catch (e) { heard = {}; } } return heard; }
  // Never the same line twice in a game (with none left, nothing is said); between games, the ones heard longest ago come first
  function pick(keys) {
    var l = pool(keys), W = when(); if (!l.length) return '';
    var f = l.filter(function (t) { return !said[t]; }); if (!f.length) return '';
    if (!off()) { var some = Math.random() < .25, g = f.filter(function (t) { return waits(t) === some; }); if (g.length) f = g; }
    f = f.map(function (t) { return [t, W[id(t)] || 0, Math.random()]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).slice(0, Math.max(3, Math.ceil(f.length / 2)));
    return f[Math.floor(Math.random() * f.length)][0];
  }
  function note(t) { said[t] = 1; var W = when(), n = (W._ || 0) + 1; W._ = n; W[id(t)] = n; try { localStorage.setItem(HEARD, JSON.stringify(W)); } catch (e) {} }
  function get(t) { var k = id(t); if (raw[k]) return raw[k]; return raw[k] = fetch('couch/voice/' + k + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function (e) { delete raw[k]; if (!e) raw[k] = Promise.resolve(null); return null; }); }
  function warm() { if (off() || tries++) return; var l = []; [gid, 'all'].forEach(function (g) { var L = (window.CouchLines || {})[g] || {}; Object.keys(L).forEach(function (k) { l = l.concat(L[k]); }); }); var go = function () { var t = l.shift(); if (t && !off()) get(t).then(function () { setTimeout(go, 60); }); }; go(); go(); }
  function est(t) { return 700 + t.length * 58; }
  function left() { return now ? Math.max(0, now.end - Date.now()) : 0; }
  function stop() { if (now && now.src) window.CouchSound.quiet(now.src); now = null; }
  var turn = 0;
  function say(keys, o, show) {
    o = o || {}; if (left() > 250) { if (o.filler) return false; if (!o.cut) { var my = ++turn; setTimeout(function () { if (my === turn) say(keys, o, show); }, left() + 160); return true; } } turn++;
    var t = o.i != null ? pool(keys)[o.i] : pick(keys); if (!t || (o.ok && !o.ok())) return false; stop(); note(t); var me = now = { t: t, end: Date.now() + est(t), src: null }, shown = false;
    function up(ms) { if (shown || now !== me) return; shown = true; me.end = Date.now() + ms; show(t, ms); }
    if (off() || waits(t) || !window.CouchSound || CouchSound.muted() || !CouchSound.ok()) { up(est(t)); return true; }
    setTimeout(function () { up(est(t)); }, 450);   // (a clip that is late is not waited for)
    get(t).then(function (b) { if (!b || shown || now !== me) return null; return CouchSound.voice(b.slice(0), function () { return !shown && now === me; }); }).then(function (v) { if (!v) return up(est(t)); me.src = v.src; up(v.ms + 60); }).catch(function () { up(est(t)); });
    return true;
  }
  window.CouchVoice = { game: function (g) { gid = g; }, fresh: function () { said = {}; stop(); }, warm: warm, say: say, now: function () { return left() > 350 ? { t: now.t, ms: left() } : null; }, stop: stop, left: left, id: id, off: off, set: function (on) { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} if (!on) stop(); else { tries = 0; warm(); } } };
})();
