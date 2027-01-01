// ═══════════════════════════════════════════════════════════════════════════
// Game Night kit: the shared shell every game page runs on.
//
// Load order in a game page:
//   <link rel="stylesheet" href="../kit.css">
//   <script src="../sync.js"></script>
//   <script src="../games.js"></script>
//   <script src="../kit.js"></script>
//   (optional) hist.js, players.js, casino.js, arcade-hi.js
//
// API (all on window.Kit)
//   Kit.init({id, rules, menu, onNew, undo})  build the game bar, set accent (guide: fn opens the game's own how-to-play instead of the rules sheet)
//                                              (sync: fn adds "Sync now": your saves, then fn() refreshes the game's live data)
//                                              (undo: fn adds "Undo" to the menu)
//   Kit.init({exitFirst: true})  All games first in the menu, beside menu items marked exit: true (consoles)
//   Kit.setup(root, {...})                     standard "who's playing" screen (in a large window it is composed for the
//                                              window, with this game's past games, high scores and rules: "The desk";
//                                              desk: false keeps the tablet's setup)
//   Kit.desk()                                 'band' | 'rail' | 'col' in a window larger than a phone's or a tablet's, else null
//   Kit.handoff({name, color, what}) -> Promise  pass-and-play cover; hold 3s to reveal
//   Kit.win({...})                             celebration + results card (in a large window, beside the standings, the
//                                              game just recorded as its history view draws it: deskWin)
//   Kit.sheet({title, html|node, actions})     bottom sheet; returns {close}. An action can have a short second line: {label, sub}
//   Kit.confirm(msg, {ok, danger})             -> Promise<bool>
//   Kit.toast(msg)   Kit.callout(text)         quick feedback
//   Kit.moment({title, line, chip|icon, pts, color, tone, big, at, ms})   a moment on the table (the edge-lit strip)
//   Kit.glide(fn)   run a relayout (the device turned) inside a View Transition so the pieces glide; plain where unsupported or motion is reduced
//   Kit.confetti()   Kit.sfx(name, vol?)   Kit.haptic(kind)
//   Kit.card(rank, suit, {back, cls})          playing-card element; rank 'JK' is the joker (Kit.joker)
//   Kit.joker(suit, {cls})                     the joker of a standard deck: JOKER down the corners, the painted jester;
//                                              suit 'b' is the black-and-white printing, any other ('r', none) the color
//                                              one (two jokers in a deck: 'r' and 'b'). Courts and jokers are painted
//                                              (cards/*.webp, placed by kit.css)
//   Kit.die(value)                             die element
//   Kit.color(i)                               player colour for seat i
//   Kit.resume.set(label, {keys, id, file}) / .clear({id})  "Continue" rail on home
//   Kit.rules()                                open the rules sheet
//   Kit.cashOut(onClick, {label, tile})        the casino games' Cash out button (walk away with your money)
//   Kit.marquee(host, {dir, speed, make}) -> {set(items)}   ticker strip: rolls on through new data, swipeable
//   Kit.pull({on, move, can, not, run}) -> {stop}   pull down from the top of a page to check again (a die rolls in the gap)
//   Kit.fitText(el, min)                       ease a one-line number or label down until it fits (no "…")
//   Kit.music({search})                        the Music sheet (your Spotify: a playlist per game, search); Kit.spotifyOwns(id)
//   Kit.offline()                              save everything on this device for offline (a flight); Kit.offlineTag()
//   Kit.musicMini(slot, close)                 the Spotify player for the top of a menu (once something plays)
//   Kit.theme.pick() / .get() / .set(id)       app colour theme (localStorage fgh_theme)
//   Kit.init({orient:'landscape'|'portrait'})  phones only (orientTablets:true adds iPads): lock or show a turn-your-device cover; 'kit:orient' event
//   Kit.orient('landscape'|'portrait'|null, tablets?)  same gate, set or lifted later (per mode); Kit.orientOk() -> bool
//   Kit.titleSwitch(text, onClick, label) / (null)   title shows the table/machine/level with a down arrow; tap = the game's own picker
//   Kit.demo() / Kit.demoScript(script) / Kit.hasDemo(game)   the game's demo (demo.js, games/demos/<page>.js; see CLAUDE.md, Demos)
// window.GN is kept as an alias for haptic/toast/confirm/sheet.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  // Editing a game's defaults (games/<page>.html?defaults=1, from Game defaults in the profile menu): the page
  // must show its setup screen as if new and change nothing but that game's remembered setup. So for this page
  // load the game's own saves read as empty (it can't resume a game in progress) and the only storage write
  // that lands is gn_setup_*. Your account, players, scores and history still read normally; sync.js stays off.
  var EDIT_DEFAULTS = /\/games\//.test(location.pathname) && /[?&]defaults=1(&|$)/.test(location.search);
  if (EDIT_DEFAULTS) (function () {
    var SP = Storage.prototype, get = SP.getItem, set = SP.setItem, del = SP.removeItem;
    var KEEP = /^(gn_|fgh_|hi_|gh_|lorcana_(?!play_state)|my_name$|frequent_players$|casino_bank$|rklists$|fav_games$)/;   // (Lorcana's decks and cards read normally; its game in progress doesn't)
    // A choice a game draws in its own setup and keeps under a key of its own (a word list, a deck, a table, a course)
    // is part of that game's setup like gn_setup_*: it reads, saves and clears here too, or the choice made on the home
    // screen's sheet was lost when Play opened the game (Tim, 2026-12-13: "check other games too", after Peggle's level).
    var PREFS = /^(a2a_packs|a2a_cah_packs|a2a_rules|a2a_cah|a2a_cah_on|hangman_cat|memorymatch_deck|wordscramble_cat|wordsearch_cat|wyr_cats|trivia_cats|pinball_sel|logicgrid_opts|sudoku_opts|ciphers_ui|mg_last_course|mg_courses|axisallies_seats)$/;
    // what a setup shows but never changes: the levels reached, so its level picker isn't all locked here
    var SHOWN = /^(peggle_progress|candymatch_progress|scorecard_setup|scorecard_presets)$/;
    SP.getItem = function (k) { k = String(k); return this === window.localStorage && !KEEP.test(k) && !PREFS.test(k) && !SHOWN.test(k) ? null : get.call(this, k); };
    SP.setItem = function (k, v) { if (this === window.localStorage && !/^gn_setup_/.test(String(k)) && !PREFS.test(String(k))) return; return set.call(this, k, v); };
    SP.removeItem = function (k) { if (this === window.localStorage && !PREFS.test(String(k))) return; return del.call(this, k); };
  })();
  if (window.Kit) return;
  var doc = document, root = doc.documentElement;
  // The home screen's game sheet (games/<page>.html?defaults=1&sheet=1, in a frame inside the sheet): the game's
  // own setup and nothing else, starting the game for real through the home screen (see setup's sheetGo).
  // On that real page, kit_go (sessionStorage, set just before) presses its start button as soon as the setup
  // is up, so it goes straight into the game.
  var IN_SHEET = EDIT_DEFAULTS && /[?&]sheet=1(&|$)/.test(location.search);
  if (IN_SHEET) root.classList.add('k-insheet');
  // a drag in the frame that nothing in it can scroll goes to the home screen's sheet, which hears none of the
  // frame's touches: past the sheet's ends it is stopped here, so the sheet never springs (trapScroll's outer)
  if (IN_SHEET) trapScroll(root, true);
  var GO = null;
  try { GO = JSON.parse(sessionStorage.getItem('kit_go') || 'null'); sessionStorage.removeItem('kit_go'); } catch (e) {}
  if (GO && (IN_SHEET || EDIT_DEFAULTS || GO.page !== location.pathname.replace(/^.*\//, '').replace(/\.html$/, '') || !(Date.now() - GO.t < 30000))) GO = null;
  // What a game's own setup holds only in memory (Peggle's level, the scorecard's game) comes over from the sheet's
  // frame the same way: Kit.sheetCarry(name, fn) there is asked for its value as Play is pressed, and the game's own
  // page, opened by that Play, reads it once with Kit.sheetTake(name)
  var CARRY = {}, CARRIED = null;
  try { CARRIED = JSON.parse(sessionStorage.getItem('kit_carry') || 'null'); if (!IN_SHEET) sessionStorage.removeItem('kit_carry'); } catch (e) {}
  if (!GO || !CARRIED || CARRIED.page !== GO.page || !(Date.now() - CARRIED.t < 30000)) CARRIED = null;
  if (GO) { GO.at = Date.now(); root.classList.add('k-going'); setTimeout(function () { root.classList.remove('k-going'); }, 6000); }
  // A demo (games/<page>.html?demo=1): sync.js has already made the page a sandbox (window.__KIT_DEMO); the table stays
  // hidden until the demo has set it, then demo.js and the game's script (games/demos/<page>.js) are loaded and run
  var DEMO = !!window.__KIT_DEMO && !EDIT_DEFAULTS;
  // A game page the home screen opened in a hidden frame only to give up an online game there (?kquit=1, netQuit
  // below): it plays no sound, buzzes nothing, takes no picture and leaves Keep playing's list alone
  var QUIT = /[?&]kquit=1\b/.test(location.search) && window.parent !== window;
  if (DEMO) {
    GO = null; root.classList.add('k-demo', 'k-demo-boot');
    var dmSty = doc.createElement('style'); dmSty.textContent = 'html.k-demo-boot body>:not(.k-demo-ui){visibility:hidden!important;}'; doc.head.appendChild(dmSty);
  }
  // (a Play online pressed on the home screen's sheet opens the review here, over the game's own page: Cancel goes back
  // to that sheet on the home screen, not to this page's setup; Tim, 2026-11-16: "why'd the menu look different when i
  // cancelled and came back from the online lobby?")
  var HOME_BACK = null;
  var LS = (function () { try { return window.localStorage; } catch (e) { return null; } })();
  function lsGet(k, d) { try { var v = LS.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite(k); }   // settings follow the PIN

  // ── Page metas, manifest, gestures, wake lock ─────────────────────────────
  function meta(name, content) {
    var m = doc.querySelector('meta[name="' + name + '"]');
    if (!m) { m = doc.createElement('meta'); m.name = name; doc.head.appendChild(m); }
    m.content = content;
  }
  // ── App theme (colours only). Set on <html> before first paint; Kit.theme has the list and picker.
  var THEME_LIST = [
    { id: 'night', name: 'Blocks', bg: '#2b2652', bar: '#2b2652', s: '#ffffff', t: '#0b0a1a', a: '#ffd23f', light: false, blocky: true },
    { id: 'glass', name: 'Night glass', bg: '#0e0f1b', bar: '#171a30', s: '#30355c', t: '#f3f1fb', a: '#ffd34d', light: false },
    { id: 'light', name: 'Light', bg: '#f3f1f9', s: '#dcd8ec', t: '#1b1733', a: '#ff5c9a', light: true },
    { id: 'dark', name: 'Dark', bg: '#0b0b0f', s: '#2f2f39', t: '#f4f4f7', a: '#4da3ff', light: false },
    { id: 'midnight', name: 'Midnight', bg: 'linear-gradient(180deg,#123a7c,#050a18)', bar: '#123a7c', s: '#1f376f', t: '#f1f5ff', a: '#ffc83d', light: false },
    { id: 'forest', name: 'Forest', bg: 'linear-gradient(180deg,#0f5234,#04110b)', bar: '#0f5234', s: '#1d4a34', t: '#eef8f1', a: '#ffc83d', light: false },
    { id: 'velvet', name: 'Red velvet', bg: 'radial-gradient(120% 90% at 50% 0%,#7a1a34,#1f060e)', bar: '#4a1024', s: '#601c35', t: '#fff3f5', a: '#ffc83d', light: false },
    { id: 'parchment', name: 'Parchment', bg: '#eee3c6', s: '#d8c59a', t: '#2c2212', a: '#e3a81c', light: true }
  ];
  function themeRec(id) { for (var i = 0; i < THEME_LIST.length; i++) if (THEME_LIST[i].id === id) return THEME_LIST[i]; return THEME_LIST[0]; }
  function themeGet() { return themeRec(lsGet('fgh_theme', 'night')).id; }
  function themeApply(id) {
    // Pages with their own fixed backdrop (<html data-theme-fixed>, e.g. Lorcana's night sky) stay on Night (not in the home screen's sheet, which has a look of its own)
    var t = themeRec(root.hasAttribute('data-theme-fixed') && !IN_SHEET ? 'night' : id);
    if (t.id === 'night') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t.id);
    // Blocks (Tim, 2026-12-09, from the Flashcards look: ink outlines, hard shadows, flat colors, an accent of your own) is
    // the default theme's look; Arvela (Gallery stone) and the pages with a fixed backdrop of their own (data-no-bk:
    // Lorcana) keep theirs. The class goes on <html> before first paint; kit.css's last section hangs off it.
    var bk = !!t.blocky && (IN_SHEET || !root.classList.contains('k-own-desk') && !root.hasAttribute('data-no-bk'));
    root.classList.toggle('bk', bk);
    if (bk) accentApply(accentGet());
    root.style.setProperty('--theme-accent', t.a);   // the theme's own accent (games set --accent to their colour)
    meta('theme-color', t.bar || t.bg);
    meta('apple-mobile-web-app-status-bar-style', t.light ? 'default' : 'black');
  }
  // Night glass in color: the page, the setup's Players card and the results card take the game's category color (--h).
  // Set before first paint, from games.js (loaded ahead of this file); a page that isn't a game keeps the default violet.
  function catHue(id) {
    try {
      var g = findGame(id || pageKey()), c = null;
      if (g && typeof GAME_CATS !== 'undefined') for (var i = 0; i < GAME_CATS.length; i++) if (GAME_CATS[i].id === g.cat) c = GAME_CATS[i];
      if (c) root.style.setProperty('--h', 'hsl(' + c.hue + ' ' + c.sat + '% 58%)');
    } catch (e) {}
  }
  function themeSet(id) { lsSet('fgh_theme', themeRec(id).id); themeApply(id); }
  // Your accent in Blocks (gn_accent, follows the PIN): the one sticker color, for the main button, what is chosen and
  // what is yours; its ink is dark or white by the color's lightness
  var ACCENTS = ['#ffd23f', '#ff5c9a', '#a78bfa', '#4da3ff', '#22c55e', '#ff7a29', '#00c2c7', '#ffffff'];
  function accentGet() { var a = lsGet('gn_accent', ''); return /^#[0-9a-f]{6}$/i.test(a) ? a : ACCENTS[0]; }
  function accentInk(hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16 & 255) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) > 150 ? '#0b0a1a' : '#ffffff'; }
  function accentApply(a) { root.style.setProperty('--acc', a); root.style.setProperty('--acci', accentInk(a)); }
  function accentSet(a) { lsSet('gn_accent', a); accentApply(a); }
  meta('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
  // Night glass in color became the default on 2026-11-14 and every device's chosen theme went back to it once (Tim:
  // "night glass is default (and reset any set defaults at this point)"); the mark syncs with the account, so a theme
  // chosen after that stays chosen
  if (lsGet('fgh_theme_ng', '') !== '1') { lsSet('fgh_theme', 'night'); lsSet('fgh_theme_ng', '1'); }
  themeApply(themeGet());
  catHue();
  meta('apple-mobile-web-app-capable', 'yes');
  meta('mobile-web-app-capable', 'yes');
  meta('apple-mobile-web-app-status-bar-style', 'black');
  if (!doc.querySelector('link[rel="manifest"]')) {
    var mf = doc.createElement('link'); mf.rel = 'manifest'; mf.href = '/manifest.json'; doc.head.appendChild(mf);
  }
  if (!doc.querySelector('link[rel="icon"]')) {
    var ic = doc.createElement('link'); ic.rel = 'icon'; ic.type = 'image/png'; ic.href = '/favicon.png?v=493'; doc.head.appendChild(ic);
  }
  if (!doc.querySelector('link[rel="apple-touch-icon"]')) {
    var at = doc.createElement('link'); at.rel = 'apple-touch-icon'; at.setAttribute('sizes', '180x180'); at.href = '/img/home-icon-180.png?v=493'; doc.head.appendChild(at);
  }
  ['gesturestart', 'gesturechange'].forEach(function (t) {
    doc.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  doc.addEventListener('touchstart', function () {}, { passive: true }); // enables :active on iOS

  // Frosted status-bar shield and sticky bars (.gbar, .k-stick) once content
  // scrolls under them (see kit.css). Bars are clear at rest.
  var stickRaf = 0;
  function onStick() {
    stickRaf = 0;
    var y = window.scrollY || root.scrollTop || 0;
    var bars = doc.querySelectorAll('.gbar, .k-stick'), stuck = false;
    for (var i = 0; i < bars.length; i++) {
      var on = y > 2 && bars[i].getBoundingClientRect().top <= 1;
      bars[i].classList.toggle('stuck', on); stuck = stuck || on;
    }
    // A stuck bar already covers the status bar; the shield is for the gap before it sticks.
    root.classList.toggle('k-scrolled', y > 2 && !stuck);
  }
  window.addEventListener('scroll', function () { if (!stickRaf) stickRaf = requestAnimationFrame(onStick); }, { passive: true });
  window.addEventListener('resize', onStick);

  // ── The top edge in the installed app (iPhone and iPad) ───────────────────────────────────────────────────────────
  // iOS frosts whatever lies under the clock in a home screen app, and the frost ran down over the greeting, the logo and
  // the buttons (Tim, 2026-12-23). It leaves the top sharp when a solid, full-width, fixed box more than 10px tall is
  // the topmost thing 4px below the top of the page: it carries that box's own background-color up behind the clock
  // instead (WebKit, LocalFrameView::fixedContainerEdges). So there is one, #k-edge (kit.css), 5px of it in view, in the
  // color of what is at the top right now (the page, a stuck bar, a full-screen layer, a dimmed page behind a sheet), taken
  // from the CSS at three places across the screen and evened out.
  // iOS only looks again when a fixed box comes or goes, so a new color is a fresh start for the box. It hangs off <html>
  // so nothing a page does to its body moves it. A backdrop drawn on a canvas of its own is marked data-edge and its top row
  // is read (several: painted in page order). Any other backdrop the CSS doesn't tell: --edge, a color, on <html>.
  (function () {
    if (window.parent !== window || navigator.standalone !== true) return;
    var strip = doc.createElement('div'), was = null, until = 0, timer = 0, cv = doc.createElement('canvas'), cx;
    strip.id = 'k-edge'; strip.setAttribute('aria-hidden', 'true');
    cv.width = cv.height = 1; cx = cv.getContext('2d', { willReadFrequently: true });
    if (!cx) return;
    // the commas between layers or stops, not those inside a color
    function parts(s) {
      var out = [], depth = 0, from = 0;
      for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') depth++; else if (c === ')') depth--; else if (c === ',' && !depth) { out.push(s.slice(from, i).trim()); from = i + 1; } }
      out.push(s.slice(from).trim()); return out;
    }
    function lay(style, a) { cx.globalAlpha = a; cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = style; cx.fillRect(0, 0, 1, 1); }
    // one gradient's color at x percent across the box, y of the way down it
    function layGrad(g, x, y, h, a) {
      var m = /^(linear|radial)-gradient\((.*)\)$/.exec(g); if (!m) return;
      var st = parts(m[2]), at = y, len = h;
      if (m[1] === 'radial') {
        var r = /^(?:ellipse )?([\d.]+)% ([\d.]+)% at ([-\d.]+)% ([-\d.]+)%$/.exec(st[0]); if (!r) return;
        at = Math.sqrt(Math.pow((x - r[3]) / r[1], 2) + Math.pow((y * 100 - r[4]) / r[2], 2)); len = 0; st.shift();
      } else if (/^(to |[-\d.]+(deg|turn|rad))/.test(st[0])) { if (!/^(180deg|to bottom|0\.5turn)$/.test(st[0])) return; st.shift(); }
      var pos = st.map(function (s, i) { var p = /\s([-\d.]+)(%|px)$/.exec(s); return p ? (p[2] === '%' ? p[1] / 100 : len ? p[1] / len : NaN) : i === 0 ? 0 : i === st.length - 1 ? 1 : null; });
      for (var i = 1; i < pos.length; i++) if (pos[i] === null) { var j = i; while (pos[j] === null) j++; pos[i] = pos[i - 1] + (pos[j] - pos[i - 1]) / (j - i + 1); }
      var gr = cx.createLinearGradient(0, -at * 1000, 0, (1 - at) * 1000);
      try { st.forEach(function (s, k) { gr.addColorStop(Math.max(0, Math.min(1, pos[k])), s.replace(/\s[-\d.]+(%|px)$/, '')); }); } catch (e) { return; }
      lay(gr, a);
    }
    function layBox(node, box, x) {
      var cs = getComputedStyle(node), a = +cs.opacity, h = Math.max(1, box.height), y = Math.max(0, Math.min(1, (2 - box.top) / h));
      if (cs.visibility === 'hidden' || !(a > 0)) return;
      lay(cs.backgroundColor, a);
      if (cs.backgroundImage === 'none') return;
      var im = parts(cs.backgroundImage), sz = parts(cs.backgroundSize);
      for (var i = im.length - 1; i >= 0; i--) if (/^(auto( auto)?|100% 100%)$/.test(sz[i % sz.length])) layGrad(im[i], x, y, h, a);
    }
    function look() {
      var W = window.innerWidth, H = window.innerHeight, own = getComputedStyle(root).getPropertyValue('--edge').trim(), sum = [0, 0, 0], X = [10, 50, 90];
      var on = (doc.elementsFromPoint ? doc.elementsFromPoint(W / 2, 2) : []).filter(function (n) {
        if (n === root || n === doc.body || /^(CANVAS|IMG|VIDEO|IFRAME|svg)$/.test(n.tagName)) return false;
        var b = n.getBoundingClientRect(); if (b.width < W * .9 || b.top > 1) return false;
        return b.bottom >= H - 1 || /fixed|sticky/.test(getComputedStyle(n).position);   // (what scrolls past is cut off by the strip, not matched)
      });
      var art = doc.querySelectorAll('canvas[data-edge]');
      X.forEach(function (x) {
        cx.globalAlpha = 1; cx.clearRect(0, 0, 1, 1); lay('#000', 1);
        if (own) lay(own, 1);
        else {
          layBox(root, root.getBoundingClientRect(), x); if (doc.body) layBox(doc.body, doc.body.getBoundingClientRect(), x);
          for (var k = 0; k < art.length; k++) if (art[k].width && art[k].offsetWidth) { layBox(art[k], art[k].getBoundingClientRect(), x); cx.globalAlpha = 1; try { cx.drawImage(art[k], art[k].width * (x - 8) / 100, 0, art[k].width * .16, Math.max(1, art[k].height * .06), 0, 0, 1, 1); } catch (e) {} }
        }
        for (var i = on.length - 1; i >= 0; i--) layBox(on[i], on[i].getBoundingClientRect(), x);
        var d = cx.getImageData(0, 0, 1, 1).data; sum[0] += d[0]; sum[1] += d[1]; sum[2] += d[2];
      });
      var c = sum.map(function (v) { return Math.round(v / X.length); });
      if (strip.parentNode && was && Math.max(Math.abs(c[0] - was[0]), Math.abs(c[1] - was[1]), Math.abs(c[2] - was[2])) < 2) return;
      was = c; strip.remove(); strip.style.backgroundColor = 'rgb(' + c.join(',') + ')'; root.appendChild(strip);
    }
    function tick() { clearTimeout(timer); if (doc.visibilityState !== 'hidden') look(); timer = setTimeout(tick, Date.now() < until ? 60 : 500); }
    // something came, went or changed its look: follow it closely while it fades in or out
    function stir() { var idle = Date.now() >= until; until = Date.now() + 500; if (idle) { clearTimeout(timer); timer = setTimeout(tick, 0); } }
    tick();
    new MutationObserver(stir).observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    var body = function () { new MutationObserver(stir).observe(doc.body, { childList: true, attributes: true, attributeFilter: ['class'] }); stir(); };
    if (doc.body) body(); else doc.addEventListener('DOMContentLoaded', body);
    window.addEventListener('load', stir); window.addEventListener('pageshow', stir); window.addEventListener('resize', stir);
    doc.addEventListener('visibilitychange', stir);
  })();

  // Keep the screen on while someone is playing: the lock is taken on the first touch or key and let go after
  // five minutes without one, so a setup or results screen left on the table dims and locks like any other page.
  var wake = null, wakeOff = false, wakeTimer = 0, WAKE_IDLE = 5 * 60000;
  function requestWake() {
    if (wakeOff || !wakeTimer || !('wakeLock' in navigator) || doc.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () {});
  }
  function releaseWake() { clearTimeout(wakeTimer); wakeTimer = 0; if (wake) { try { wake.release(); } catch (e) {} wake = null; } }
  function touchWake() {
    if (wakeOff) return;
    clearTimeout(wakeTimer); wakeTimer = setTimeout(releaseWake, WAKE_IDLE);
    if (!wake) requestWake();
  }
  doc.addEventListener('pointerdown', touchWake, { passive: true, capture: true });
  doc.addEventListener('keydown', touchWake, { capture: true });
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'visible') { wake = null; requestWake(); } });
  // Kit.keepAwake(false): let the screen dim and lock as usual (a game's battery saver); true: keep it on again
  function keepAwake(on) { wakeOff = !on; if (on) touchWake(); else releaseWake(); }

  // ── No stray lines across buttons in Safari ──────────────────────────────────────────────────────────────────────
  // Every .btn is a layer of its own (will-change in kit.css). When Safari repaints part of a layer that sits on a
  // fraction of a pixel (a button widening as the fonts load, its words changing, a count going up), it repaints in
  // strips, and the seam between two strips can be left unpainted: a hairline of the dark page through the button
  // (Tim, 2026-11-16: two black lines across Arvela's Deal the cards, level with the top and bottom of its words;
  // "make sure we never see it ever, ever, ever again"). So whenever a button changes size or its words change, the
  // whole button is repainted in one piece: its color is nudged one step of red for two frames, a change Safari
  // repaints the whole button for, and then put back. Safari only (iOS browsers are all Safari underneath).
  (function () {
    var ua = navigator.userAgent || '';
    if (!/AppleWebKit/.test(ua) || /Chrome\/|Chromium|Android|Edg\//.test(ua) || typeof ResizeObserver === 'undefined' || typeof MutationObserver === 'undefined') return;
    var todo = new Set(), raf = 0, seen = new WeakMap();
    function flush() {
      raf = 0; var list = Array.from(todo); todo.clear();
      list.forEach(function (b) {
        if (!b.isConnected || b.__kRp) return;
        var c = getComputedStyle(b).color.match(/[\d.]+/g); if (!c) return;
        b.__kRp = b.style.getPropertyValue('color') || ''; var pri = b.style.getPropertyPriority('color');
        var r = +c[0] + (+c[0] > 127 ? -1 : 1);   // (one step of red: too small to see, but a real change; an alpha nudge rounds away)
        b.style.setProperty('color', 'rgba(' + r + ',' + c[1] + ',' + c[2] + ',' + (c[3] != null ? c[3] : 1) + ')', 'important');
        if (window.__kRpLog) window.__kRpLog.push(b.className);
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          if (b.__kRp) b.style.setProperty('color', b.__kRp, pri); else b.style.removeProperty('color');
          b.__kRp = null;
        }); });
      });
    }
    function redo(b) { if (b) { todo.add(b); if (!raf) raf = requestAnimationFrame(flush); } }
    var ro = new ResizeObserver(function (es) {
      es.forEach(function (e) {
        var r = e.contentRect, was = seen.get(e.target); seen.set(e.target, r.width + 'x' + r.height);
        if (was && was !== r.width + 'x' + r.height) redo(e.target);
      });
    });
    function watch(n) {
      if (!n || n.nodeType !== 1) return;
      if (n.classList.contains('btn')) ro.observe(n);
      if (n.firstElementChild) { var bs = n.getElementsByClassName('btn'); for (var i = 0; i < bs.length; i++) ro.observe(bs[i]); }
    }
    function start() {
      watch(doc.body);
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
          var b = t && t.closest && t.closest('.btn'); if (b) redo(b);
          if (m.type === 'childList') m.addedNodes.forEach(watch);
          else if (m.type === 'attributes' && t && t.classList.contains('btn')) ro.observe(t);
        });
      }).observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    }
    if (doc.body) start(); else doc.addEventListener('DOMContentLoaded', start);
  })();

  // ── Small DOM helper ──────────────────────────────────────────────────────
  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') for (var s in v) n.style.setProperty(s, v[s]);
      else n.setAttribute(k, v === true ? '' : v);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return n;
  }
  // "Your turn" for the player called You, "Sam's turn" otherwise
  function poss(n) { return n === 'You' ? 'Your' : n + "'s"; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }


  // ── Line icons (24×24, stroke = currentColor) ─────────────────────────────
  // Kit.icon('name') returns an <svg> string. Use these instead of emoji in UI.
  var P = {
    back: '<path d="m15 18-6-6 6-6"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    tiles: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
    rows: '<rect x="3" y="4" width="5" height="5" rx="1.5"/><rect x="3" y="15" width="5" height="5" rx="1.5"/><path d="M11.5 6.5H21M11.5 17.5H21"/>',
    star: '<path d="M12 2.5l2.9 5.9 6.6 1-4.8 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.5 9.4l6.6-1z"/>',
    // avatar marks (paths after Lucide, ISC licence)
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    heart: '<path d="M12 20s-7.5-4.6-9.2-9.3A4.8 4.8 0 0 1 12 7.3a4.8 4.8 0 0 1 9.2 3.4C19.5 15.4 12 20 12 20z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    paw: '<circle cx="6.5" cy="9.5" r="1.8"/><circle cx="10" cy="5.8" r="1.8"/><circle cx="14" cy="5.8" r="1.8"/><circle cx="17.5" cy="9.5" r="1.8"/><path d="M12 11.5c-3 0-5.5 3.2-5.5 5.6 0 1.6 1.3 2.4 2.8 2.4 1.2 0 1.8-.7 2.7-.7s1.5.7 2.7.7c1.5 0 2.8-.8 2.8-2.4 0-2.4-2.5-5.6-5.5-5.6z"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0"/><path d="M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.2-6.1C9.6 14.4 12 13 13 12"/>',
    minus: '<path d="M5 12h14"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2"/><path d="M10 2v2"/><path d="M14 2v2"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-1.8 5.4-5.4 1.8 1.8-5.4z"/>',
    gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
    feather: '<path d="M20.2 12.2a6 6 0 0 0-8.5-8.5L5 10.5V19h8.5z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    flower: '<circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/>',
    gamepad: '<path d="M6 12h4"/><path d="M8 10v4"/><path d="M15 13h.01"/><path d="M18 11h.01"/><rect x="2" y="6" width="20" height="12" rx="2"/>',
    ghost: '<path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
    snowflake: '<path d="M2 12h20"/><path d="M12 2v20"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    anchor: '<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
    umbrella: '<path d="M22 12a10 10 0 0 0-20 0Z"/><path d="M12 12v8a2 2 0 0 0 4 0"/><path d="M12 2v1"/>',
    tree: '<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"/><path d="M12 22v-3"/>',
    fish: '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/>',
    bird: '<path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/><path d="M7 18a6 6 0 0 0 3.84-10.61"/>',
    bike: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    badge: '<rect x="3" y="6" width="15" height="15" rx="4"/><circle cx="18" cy="6" r="3.5" fill="currentColor"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    pizza: '<path d="M15 11h.01"/><path d="M11 15h.01"/><path d="M16 16h.01"/><path d="m2 16 20 6-6-20A20 20 0 0 0 2 16"/><path d="M5.71 17.11a17 17 0 0 1 11.4-11.4"/>',
    cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    wand: '<path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h.01"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/>',
    palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.7-1.7h2c3 0 5.5-2.5 5.5-5.5C22 6 17.5 2 12 2z"/>',
    glasses: '<circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M2.5 13 5 7c.7-1.3 1.4-2 3-2"/><path d="M21.5 13 19 7c-.7-1.3-1.5-2-3-2"/>',
    bug: '<path d="m8 2 1.9 1.9"/><path d="M14.1 3.9 16 2"/><path d="M9 7.1v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.5 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M21 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    pause: '<path d="M9 5v14"/><path d="M15 5v14"/>',
    stepback: '<path d="M19 5v14L9 12z"/><path d="M5 5v14"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    sound: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    sync: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    kshift: '<path d="M12 4 4 12h4v7h8v-7h4z"/>',
    kshiftlock: '<path d="M12 3 4 11h4v5h8v-5h4z"/><path d="M8 20h8"/>',
    kback: '<path d="M21 6H9l-6 6 6 6h12z"/><path d="m16 10-4 4m0-4 4 4"/>',
    kenter: '<path d="M20 5v7a3 3 0 0 1-3 3H5"/><path d="m9 11-4 4 4 4"/>',
    khide: '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M7 8h.01M11 8h.01M15 8h.01M8 12h8"/><path d="m9 18 3 3 3-3"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    ticket: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M14 5v2"/><path d="M14 11v2"/><path d="M14 17v2"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22"/><path d="M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8"/><path d="M18 2H6v7a6 6 0 0 0 12 0z"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><path d="M9 13v2"/><path d="M15 13v2"/><path d="M2 13v3"/><path d="M22 13v3"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
    pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    bookmark: '<path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.6-6.5 4.6v-16a1 1 0 0 1 1-1z"/>',
    camera: '<path d="M4 8h3.2l1.8-2.6h6l1.8 2.6H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>',
    cameraoff: '<path d="M7 8h-.2L4 8a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h14"/><path d="M9.8 5.4h5.2l1.8 2.6H20a1 1 0 0 1 1 1v8.2"/><path d="M14.6 15.4a3.6 3.6 0 0 1-5-5"/><path d="m3 3 18 18"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5"/><path d="M20 14v.01"/><path d="M14 20v-.01"/><path d="M17.5 20H20v-2.5"/>',
    qrscan: '<path d="M3 7.5V5a2 2 0 0 1 2-2h2.5"/><path d="M16.5 3H19a2 2 0 0 1 2 2v2.5"/><path d="M21 16.5V19a2 2 0 0 1-2 2h-2.5"/><path d="M7.500 21H5a2 2 0 0 1-2-2v-2.5"/><rect x="7.500" y="7.500" width="3.200" height="3.200" rx=".4"/><rect x="13.300" y="7.500" width="3.200" height="3.200" rx=".4"/><rect x="7.500" y="13.300" width="3.200" height="3.200" rx=".4"/><path d="M13.600 13.600h.01M16.400 16.400h.01M16.400 13.600h.01M13.600 16.400h.01"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    jigsaw: '<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    infinity: '<path d="M12 12c-2-2.7-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.3 6-4zm0 0c2 2.7 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.3-6 4z"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    swap: '<path d="M7 4v16"/><path d="m3 8 4-4 4 4"/><path d="M17 20V4"/><path d="m21 16-4 4-4-4"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M10.6 5.1Q11.3 5 12 5c6.5 0 10 7 10 7a17.4 17.4 0 0 1-3.1 4.2"/><path d="M6.6 6.6C3.8 8.5 2 12 2 12s3.5 7 10 7c1.9 0 3.6-.6 5-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/>',
    demo: '<circle cx="12" cy="12" r="9.5"/><path d="M10 8.4v7.2l5.6-3.6z" fill="currentColor"/>',
    tap: '<path d="M22 14a8 8 0 0 1-8 8"/><path d="M18 11v-1a2 2 0 0 0-4 0"/><path d="M14 10V9a2 2 0 0 0-4 0v1"/><path d="M10 9.5V4a2 2 0 0 0-4 0v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.3l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>',
    battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="M6 10v4"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    meh: '<circle cx="12" cy="12" r="9.5"/><path d="M8 15h8"/><path d="M9 9.5h.01"/><path d="M15 9.5h.01"/>',
    coins: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v3"/><path d="M12 18v3"/><path d="M3 12h3"/><path d="M18 12h3"/>',
    // Category marks
    specialty: '<rect x="8" y="2" width="13" height="17" rx="2"/><path d="M5.5 6.2 3.6 6.8a2 2 0 0 0-1.3 2.4l3 10.6a2 2 0 0 0 2.5 1.4l5.4-1.6"/><path d="M14.5 5.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z"/>',
    cards: '<rect x="8" y="2" width="13" height="17" rx="2"/><path d="M5.5 6.2 3.6 6.8a2 2 0 0 0-1.3 2.4l3 10.6a2 2 0 0 0 2.5 1.4l5.4-1.6"/>',
    board: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    puzzle: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    words: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
    party: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
    casino: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v3"/><path d="M12 18v3"/><path d="M3 12h3"/><path d="M18 12h3"/>',
    arcade: '<rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4"/><path d="M8 10v4"/><path d="M15 11h.01"/><path d="M18 13h.01"/>',
    console: '<path d="M6 3h12v13a2 2 0 0 1-2 2h-1.5v3h-5v-3H8a2 2 0 0 1-2-2z"/><rect x="9" y="6" width="6" height="6" rx="1"/><path d="M9 15h6"/>',
    tools: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>'
  };
  function icon(name, cls) {
    var body = P[name] || P.sparkle;
    var filled = name === 'play' || name === 'more' || name === 'stepback';
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="' + (filled ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  var ICON = { back: icon('back'), help: icon('help'), more: icon('more') };

  // ── Haptics ───────────────────────────────────────────────────────────────
  var HAPTIC = { light: 8, medium: 16, heavy: 30, success: [12, 60, 18], error: [30, 40, 30], tick: 4 };
  function haptic(kind) {
    if (QUIT) return;
    // Browsers ignore (and warn about) vibration before the first tap
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try { if (navigator.vibrate) navigator.vibrate(HAPTIC[kind] || HAPTIC.light); } catch (e) {}
  }

  // ── Audio power: any Web Audio context on the page (the kit's own and each game's) ──
  // A running AudioContext keeps the phone's audio hardware awake even when silent. Count the
  // sounds that are playing; 5 s after the last one ends, suspend the context. Suspend while the
  // app is hidden too. The next sound started on it resumes it first. Contexts a game suspended
  // itself (pause screens) are left alone. Looping music never "ends", so it is never cut off.
  (function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AC) return;
    var SLEEP_MS = 5000, all = [];
    function noop() {}
    function rec(c) {
      if (!c || !(c instanceof AC) || (OAC && c instanceof OAC) || typeof c.suspend !== 'function') return null;
      if (!c.__kpow) { c.__kpow = { live: 0, t: 0, ours: false, hid: false }; all.push(c); }
      return c.__kpow;
    }
    function sleepSoon(c, k) {
      clearTimeout(k.t);
      k.t = setTimeout(function () {
        if (!k.live && c.state === 'running') { k.ours = true; try { c.suspend().catch(noop); } catch (e) {} }
      }, SLEEP_MS);
    }
    function patch(proto) {
      // each source type may define its own start (buffer sources do), so patch every one that has it
      if (!proto || !Object.prototype.hasOwnProperty.call(proto, 'start') || Object.prototype.hasOwnProperty.call(proto, '__kpow')) return;
      proto.__kpow = true;
      var start = proto.start;
      proto.start = function () {
        var c = this.context, k = rec(c);
        if (k) {
          clearTimeout(k.t);
          if ((k.ours || k.hid) && c.state === 'suspended' && !doc.hidden) { k.ours = k.hid = false; try { c.resume().catch(noop); } catch (e) {} }
          k.live++;
          var done = false;
          this.addEventListener('ended', function () { if (done) return; done = true; k.live = Math.max(0, k.live - 1); if (!k.live) sleepSoon(c, k); });
        }
        return start.apply(this, arguments);
      };
    }
    ['AudioScheduledSourceNode', 'AudioBufferSourceNode', 'OscillatorNode', 'ConstantSourceNode'].forEach(function (n) { if (window[n]) patch(window[n].prototype); });
    doc.addEventListener('visibilitychange', function () {
      all = all.filter(function (c) { return c.state !== 'closed'; });
      all.forEach(function (c) {
        var k = c.__kpow;
        if (doc.hidden) {
          if (c.state === 'running') { k.hid = true; clearTimeout(k.t); try { c.suspend().catch(noop); } catch (e) {} }
        } else if (k.hid) {
          // back in view: music that was playing picks up again; a silent context waits for its next sound
          if (k.live) { k.hid = false; try { c.resume().catch(noop); } catch (e) {} }
          else { k.hid = false; k.ours = true; }
        }
      });
    });
  })();

  // ── Sound: tiny synthesized effects, no files to download ─────────────────
  var actx = null;
  function soundOn() { return lsGet('gn_sound', '1') === '1' && !timerLocked && !window.__KIT_SNAP; }   // (quiet while the game timer has locked play)
  function ctx() {
    if (!actx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; actx = new C(); }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, t0, dur, type, vol, slideTo) {
    var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  // Short burst of filtered noise. Band-passed (not high-passed) with a fast
  // exponential fade, so it reads as paper or wood rather than a cymbal.
  // sweep: optional end frequency for a gentle swoosh.
  function noise(t0, dur, vol, freq, q, sweep) {
    var a = ctx(); if (!a) return;
    var n = Math.max(1, Math.floor(a.sampleRate * dur)), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(), lp = a.createBiquadFilter(), t = a.currentTime + t0;
    f.type = 'bandpass'; f.frequency.setValueAtTime(freq || 1200, t); f.Q.value = q || 1;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    lp.type = 'lowpass'; lp.frequency.value = 4200;   // keep the fizz off the top
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.05, t + Math.min(0.006, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.buffer = b; s.connect(f); f.connect(lp); lp.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + 0.02);
  }
  var SFX = {
    tap: function () { tone(660, 0, 0.06, 'triangle', 0.07); },
    pop: function () { tone(520, 0, 0.09, 'sine', 0.12, 980); },
    flip: function () { noise(0, 0.05, 0.06, 1500, 0.8); tone(210, 0, 0.05, 'sine', 0.035); },
    deal: function () { noise(0, 0.035, 0.05, 1900, 0.9); tone(260, 0, 0.035, 'sine', 0.03); },
    chip: function () { tone(1800, 0, 0.05, 'square', 0.03); tone(2400, 0.03, 0.05, 'square', 0.025); },
    roll: function () { for (var i = 0; i < 5; i++) { noise(i * 0.055 + Math.random() * 0.015, 0.03, 0.07, 650 + Math.random() * 500, 2.2); tone(170 + Math.random() * 60, i * 0.055, 0.03, 'sine', 0.03); } },
    good: function () { tone(660, 0, 0.1, 'triangle', 0.1); tone(990, 0.08, 0.14, 'triangle', 0.1); },
    bad: function () { tone(300, 0, 0.18, 'sawtooth', 0.05, 160); },
    tick: function () { tone(1200, 0, 0.03, 'square', 0.025); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.09, 0.22, 'triangle', 0.11); }); tone(1319, 0.38, 0.5, 'triangle', 0.09); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, i * 0.16, 0.25, 'triangle', 0.08); }); },
    whoosh: function () { noise(0, 0.22, 0.035, 350, 0.7, 1100); },
    clash: function () { noise(0, 0.09, 0.11, 3200, 1.5); tone(1250, 0, 0.12, 'square', 0.03, 900); tone(2600, 0.01, 0.2, 'triangle', 0.04, 2100); },
    sparkle: function () { [1320, 1760, 2350].forEach(function (f, i) { tone(f, i * 0.06, 0.14, 'sine', 0.05); }); },
    splash: function () { noise(0, 0.16, 0.07, 900, 1.2, 300); tone(180, 0, 0.12, 'sine', 0.06, 90); },
    boom: function () { noise(0, 0.32, 0.08, 240, 0.8, 90); tone(95, 0, 0.28, 'sine', 0.09, 45); },
    // Your turn (online games): one music-box tine, bright and delicate, with a twin a hair apart so it shimmers
    // as it rings out, and a touch of the tine's own uneven overtones
    turn: function () { var f = 1397; tone(f, 0, 1.0, 'sine', 0.07); tone(f * 1.002, 0, 1.0, 'sine', 0.03); tone(f * 3.9, 0, 0.25, 'sine', 0.012); tone(f * 6.3, 0, 0.13, 'sine', 0.004); },
    // A dull, soft card brush (no click): low-pitched paper noise with a faint body, for card carousels
    slide: function () { noise(0, 0.05, 0.03, 480 + Math.random() * 80, 0.9, 300); tone(130, 0, 0.04, 'sine', 0.018); }
  };
  // Recorded sounds (Kenney's CC0 packs, built by scripts/build-sounds.py) live in
  // /sounds as name-1.mp3, name-2.mp3…: real cards, chips, dice, strings, metal and
  // glass. Each play picks a different take and nudges its pitch a little so
  // repeats don't sound canned. The synthesized versions above stand in until
  // the files have loaded, or if they can't load.
  var TAKES = { tap: 3, tick: 2, pop: 2, flip: 4, deal: 3, chip: 4, roll: 3, whoosh: 3, good: 2, bad: 2, win: 2, lose: 2, clash: 2, sparkle: 2, boom: 2, splash: 2 };
  var GAIN = { tap: 0.26, tick: 0.2, pop: 0.3, flip: 0.6, deal: 0.55, chip: 0.5, roll: 0.75, whoosh: 0.32, good: 0.3, bad: 0.26, win: 0.45, lose: 0.4, clash: 0.55, sparkle: 0.5, boom: 0.55, splash: 0.45 };
  var MELODIC = { good: 1, bad: 1, win: 1, lose: 1 };
  var SND_BASE = (function () { try { return new URL('sounds/', (document.currentScript && document.currentScript.src) || location.href).href; } catch (e) { return '/sounds/'; } })();
  var bufs = {}, lastTake = {}, sndLoading = false;
  function loadSounds() {
    if (sndLoading) return; sndLoading = true;
    var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OC || !window.fetch) return;
    var dec; try { dec = new OC(1, 1, 44100); } catch (e) { return; }
    Object.keys(TAKES).forEach(function (n) {
      bufs[n] = [];
      for (var i = 1; i <= TAKES[n]; i++) (function (n, i) {
        fetch(SND_BASE + n + '-' + i + '.mp3').then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(function (b) { return new Promise(function (res, rej) { var pr = dec.decodeAudioData(b, res, rej); if (pr && pr.catch) pr.catch(rej); }); })
          .then(function (buf) { bufs[n][i - 1] = buf; }).catch(function () {});
      })(n, i);
    });
  }
  function playSample(name, vol) {
    var list = bufs[name], a; if (!list) return false;
    var ok = []; for (var i = 0; i < list.length; i++) if (list[i]) ok.push(i);
    if (!ok.length || !(a = ctx())) return false;
    if (ok.length > 1) ok = ok.filter(function (i) { return i !== lastTake[name]; });
    var k = ok[Math.floor(Math.random() * ok.length)]; lastTake[name] = k;
    var src = a.createBufferSource(), g = a.createGain();
    src.buffer = list[k];
    src.playbackRate.value = MELODIC[name] ? 1 : 0.95 + Math.random() * 0.1;
    g.gain.value = (GAIN[name] || 0.4) * (vol == null ? 1 : vol) * (0.9 + Math.random() * 0.2);
    src.connect(g); g.connect(a.destination); src.start();
    return true;
  }
  function soundsLoaded() { var o = {}; Object.keys(bufs).forEach(function (n) { o[n] = bufs[n].filter(Boolean).length; }); return o; }
  // vol: an optional 0–1 multiplier for quieter uses of a sound (the synthesized fallback skips very quiet ones)
  // Four-color suits (Tim, 2026-11-15: a setting, off by default): clubs green and diamonds blue on every standard card,
  // so the four suits differ at a glance (kit.css :root.k-4c). It follows the account like the other settings.
  function fourColor() { return lsGet('gn_4color', '0') === '1'; }
  function applyFourColor() { try { doc.documentElement.classList.toggle('k-4c', fourColor()); } catch (e) {} }
  applyFourColor();
  function sfx(name, vol) { if (QUIT || !soundOn()) return; loadSounds(); try { if (!playSample(name, vol) && !(vol != null && vol < 0.5)) (SFX[name] || SFX.tap)(); } catch (e) {} }
  // Fetch the recordings early (decoding needs no tap), so the first sound is the real one
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (soundOn()) setTimeout(loadSounds, 400); });
  else setTimeout(function () { if (soundOn()) loadSounds(); }, 400);

  // ── Toast & callout ───────────────────────────────────────────────────────
  var toastEl = null, toastT = null;
  // A message made of separate facts ("New shoe · 3 cards burned", how games hand them over) is shown with each fact
  // on a line of its own, never strung together with dots (CLAUDE.md: no dots joining text). facts(node, text)
  // fills node; factHtml does the same for markup.
  var FACT_SEP = /\s+[\u00b7]\s+/;
  function factParts(t) { return String(t == null ? '' : t).split(FACT_SEP).map(function (q) { q = q.trim(); return q.charAt(0).toUpperCase() !== q.charAt(0) && /^[a-z]/.test(q) ? q.charAt(0).toUpperCase() + q.slice(1) : q; }).filter(Boolean); }
  function facts(node, t) {
    var p = factParts(t);
    if (p.length < 2) { node.textContent = t == null ? '' : String(t); return node; }
    node.textContent = ''; p.forEach(function (q) { node.appendChild(el('span', { class: 'k-fact', text: q })); });
    return node;
  }
  function factHtml(h) { var p = String(h == null ? '' : h).split(FACT_SEP); return p.length < 2 ? h : p.map(function (q) { return '<span class="k-fact">' + q.replace(/^([a-z])/, function (c) { return c.toUpperCase(); }) + '</span>'; }).join(''); }
  function toast(msg, ms) {
    if (!toastEl) { toastEl = el('div', { class: 'k-toast', role: 'status' }); doc.body.appendChild(toastEl); }
    facts(toastEl, msg);
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 1800);
  }
  // Kit.moment({title, line, chip | icon, pts, color, tone: 'bad', big, at, ms}): a moment on the table, as the
  // edge-lit acrylic strip (kit.css .k-mo). chip: the contract or what happened ("6♦"), on a square tinted with color;
  // pts: points glowing at the right, counted up when it is a number ("+650"). at: the table element; the strip lies
  // across its lower edge, 14px in. Without at it stands in the middle of the screen, where a callout always did. One
  // at a time: a new one replaces the last. Returns the strip.
  // The game's own table (its felt), for a moment that names no place: the largest felt in view, taking up a good part
  // of the screen and not inside a sheet. A moment then lies on the table where the play is, not over the chrome.
  function tableEl() {
    var vw = window.innerWidth, vh = window.innerHeight, best = null, ba = vw * vh * 0.16;
    Array.prototype.forEach.call(doc.querySelectorAll('.felt-in, .felt, .tblbg, .bx-felt, [data-k-table]'), function (n) {
      if (n.closest('.k-sheet, .k-win, .setup')) return;
      var r = n.getBoundingClientRect(), a = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (a > ba) { ba = a; best = n; }
    });
    return best;
  }
  var moEl = null, moT = null, moR = null;
  // Kit.glide(fn): fn redraws or re-lays the page (the device turned, the table changed shape); the pieces glide from
  // where they were to where they land (give them view-transition-name). A transition cut short by another turn is
  // quietly dropped (its promises would otherwise report an error), and without View Transitions, or with reduced
  // motion, fn just runs.
  function glide(fn) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.k-ho')) { fn(); return null; }   // (the pass-and-play cover is up: nothing glides over it)
    try { var t = document.startViewTransition(fn); [t.ready, t.finished, t.updateCallbackDone].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); return t; }
    catch (e) { fn(); return null; }
  }

  function moment(o) {
    o = o || {};
    if (moEl) { moEl.remove(); clearTimeout(moT); }
    if (moR) { window.removeEventListener('resize', moR); moR = null; }
    if (o.big) return bigMoment(o);
    var big = !!o.big, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var root = el('div', { class: 'k-mo' + (big ? ' big' : '') + (o.tone === 'bad' || o.tone === 'cold' ? ' bad' : ''), role: 'status', 'aria-live': 'polite' });
    if (o.color) root.style.setProperty('--chip', o.color);
    var inn = el('div', { class: 'k-mo-in' });
    if (o.icon) inn.appendChild(el('div', { class: 'k-mo-sq', html: icon(o.icon) }));
    else if (o.chip != null && o.chip !== '') inn.appendChild(el('div', { class: 'k-mo-sq', text: String(o.chip) }));
    else if (o.title || (o.pts != null && o.pts !== '')) inn.appendChild(el('div', { class: 'k-mo-sq bar' }));
    if (o.title || o.line) inn.appendChild(el('div', { class: 'k-mo-tx' }, [o.title ? el('b', { text: o.title }) : null, o.line ? el('span', { text: o.line }) : null]));
    if (o.pts != null && o.pts !== '') {
      var ps = String(o.pts), on = el('span', { class: 'on', text: ps });
      inn.appendChild(el('div', { class: 'k-mo-pt' }, [el('span', { class: 'gh', text: ps.replace(/\d/g, '8') }), on]));
      var m = /^([+\-−$]*)(\d[\d,]*)$/.exec(ps);
      if (m && !reduce) {
        var v = +m[2].replace(/,/g, ''), comma = m[2].indexOf(',') >= 0, t0 = performance.now();
        var step = function (t) {
          if (!on.isConnected) return;
          var k = Math.min(1, Math.max(0, (t - t0 - 380) / 650)), n = Math.round(v * (1 - Math.pow(1 - k, 3)));
          on.textContent = m[1] + (comma ? n.toLocaleString('en-US') : n);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }
    root.appendChild(inn);
    var at = o.at === undefined ? tableEl() : o.at && o.at.getBoundingClientRect ? o.at : null;
    if (!at) root.classList.add('mid');
    doc.body.appendChild(root); moEl = root;
    function place() {
      if (!at || !root.isConnected) return;
      if (!at.isConnected) { root.classList.add('mid'); root.style.cssText = ''; if (o.color) root.style.setProperty('--chip', o.color); return; }
      var r = at.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
      // as wide as its words need, never wider than the table: a short moment is a short strip
      root.style.width = 'max-content';
      root.style.maxWidth = Math.max(Math.min(r.width - 28, 470, vw - 24), Math.min(240, vw - 24)) + 'px';
      var w = root.offsetWidth;
      var left = Math.max(12, Math.min(vw - 12 - w, r.left + (r.width - w) / 2));
      var top = Math.min(r.bottom, vh) - 14 - root.offsetHeight;
      root.style.left = left + 'px'; root.style.top = Math.max(8, top) + 'px';
    }
    place();
    // on a narrow strip the points go under the words, so the sentence keeps its room
    var tx = inn.querySelector('.k-mo-tx'), pt = inn.querySelector('.k-mo-pt');
    if (tx && pt && tx.scrollHeight > 72 && root.offsetWidth < 330) { tx.appendChild(pt); place(); }
    if (at) { moR = place; window.addEventListener('resize', moR); }
    var ms = o.ms || (big ? 2300 : 1600);
    moT = setTimeout(function () {
      root.classList.add('out');
      setTimeout(function () { root.remove(); if (moEl === root) moEl = null; if (moR === place) { window.removeEventListener('resize', moR); moR = null; } }, 320);
    }, ms);
    return root;
  }
  // A big moment (Tim, 2026-11-14: "3 but with the visual (cards) info from 2 and the glow effect on the header from 1 and
  // 2"): the strip's lit edge is drawn across the table and splits in two, the edges pull apart and open a tall panel of
  // smoked acrylic; the contract on its red square down the left, the title etched and glowing with the points beside
  // it, the sentence, and the moment's own pieces set inside the acrylic (o.cards: [{r, s}] with s one of s h d c, or
  // o.dice: [1-6]). It stands in the middle of the table (o.at) or the screen.
  var SUITG = { s: '♠', h: '♥', d: '♦', c: '♣' };
  function bigMoment(o) {
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var items = (o.cards || []).map(function (c) { return { c: c }; }).concat((o.dice || []).map(function (d) { return { d: d }; }));
    var root = el('div', { class: 'k-mob' + (o.tone === 'bad' || o.tone === 'cold' ? ' bad' : ''), role: 'status', 'aria-live': 'polite' });
    if (o.color) root.style.setProperty('--chip', o.color);
    var pn = el('div', { class: 'kmb-pn' }), body = el('div', { class: 'kmb-bd' }), hd = el('div', { class: 'kmb-hd' }, [el('b', { text: o.title || '' })]);
    var on = null;
    if (o.pts != null && o.pts !== '') { var ps = String(o.pts); on = el('span', { class: 'kmb-on', text: ps }); hd.appendChild(el('span', { class: 'kmb-pt' }, [el('span', { class: 'kmb-gh', text: ps.replace(/\d/g, '8') }), on])); }
    body.appendChild(hd);
    if (o.line) body.appendChild(el('div', { class: 'kmb-ln', text: o.line }));
    var inside = items.length ? el('div', { class: 'kmb-in' }) : null;
    if (inside) body.appendChild(inside);
    if (o.chip != null && o.chip !== '' || o.icon) pn.appendChild(el('div', { class: 'kmb-sq' }, [o.icon ? el('span', { html: icon(o.icon) }) : el('span', { text: String(o.chip) }), o.sub ? el('small', { text: o.sub }) : null]));
    pn.appendChild(body); pn.appendChild(el('div', { class: 'kmb-gl' }));
    root.appendChild(pn); root.appendChild(el('i', { class: 'kmb-e kmb-t' })); root.appendChild(el('i', { class: 'kmb-e kmb-b' }));
    doc.body.appendChild(root); moEl = root;
    var at = o.at === undefined ? tableEl() : o.at && o.at.getBoundingClientRect ? o.at : null;
    // as wide and tall as the title, the sentence and the pieces need (no empty middle), within the table
    function place() {
      if (!root.isConnected) return;
      var vw = window.innerWidth, vh = window.innerHeight;
      var r = at && at.isConnected ? at.getBoundingClientRect() : { left: 0, top: 0, width: vw, height: vh, right: vw, bottom: vh };
      var maxW = Math.max(Math.min(r.width - 24, 600, vw - 16), Math.min(280, vw - 16));
      root.style.cssText = 'left:0;top:0;width:max-content;max-width:' + maxW + 'px;min-width:' + Math.min(300, maxW) + 'px' + (o.color ? ';--chip:' + o.color : '');
      if (inside) fan(inside, maxW - (pn.querySelector('.kmb-sq') ? pn.querySelector('.kmb-sq').offsetWidth : 0) - 32);
      var w = root.offsetWidth, h = root.offsetHeight;
      var left = Math.max(8, Math.min(vw - 8 - w, r.left + (r.width - w) / 2));
      var top = Math.max(12, Math.min(vh - 12 - h, r.top + (r.height - h) / 2));
      root.style.left = left + 'px'; root.style.top = top + 'px'; root.style.setProperty('--h', h + 'px');
    }
    // the pieces fanned inside the acrylic: cards overlapping like a held hand, dice in a row
    function fan(box, room) {
      box.textContent = '';
      var n = items.length, die = !!items[0].d;
      var cw = die ? Math.min(54, room * 0.16) : Math.min(62, room * 0.15);
      var step = n > 1 ? Math.min(cw * (die ? 1.16 : 0.6), (room - (die ? 24 : 44) - cw) / (n - 1)) : 0, span = step * (n - 1) + cw;
      var bh = (die ? cw : cw * 1.4) + 22, bw = span + (die ? 24 : 44);
      box.style.width = bw + 'px'; box.style.height = bh + 'px';
      items.forEach(function (it, i) {
        var t = n > 1 ? i / (n - 1) - .5 : 0, a = die ? t * 10 : t * Math.min(30, n * 3.4), x = (die ? 12 : 20) + step * i;
        var node;
        if (it.d) { node = el('div', { class: 'kmb-d' }); for (var k = 0; k < 9; k++) node.appendChild(el('i', { class: PIPS[it.d].indexOf(k) >= 0 ? 'kmb-p' : '' })); }
        else { var red = it.c.s === 'h' || it.c.s === 'd', g = SUITG[it.c.s] || it.c.s; node = el('div', { class: 'kmb-c' + (red ? ' kmb-red' : '') }, [el('i', { html: it.c.r + '<br>' + g }), el('em', { text: g })]); }
        node.style.cssText = 'left:' + x.toFixed(1) + 'px;width:' + cw.toFixed(1) + 'px;height:' + (die ? cw : cw * 1.4).toFixed(1) + 'px;font-size:' + (cw * (die ? .3 : .27)).toFixed(1) + 'px;--a:' + a.toFixed(1) + 'deg;--dy:' + (Math.abs(t) * (die ? 2 : 8)).toFixed(1) + 'px;animation-delay:' + (reduce ? 0 : .78 + i * .045).toFixed(2) + 's';
        box.appendChild(node);
      });
    }
    place();
    moR = place; window.addEventListener('resize', moR);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (root.isConnected) place(); });
    if (on && !reduce) {
      var m = /^([+\-−$]*)(\d[\d,]*)$/.exec(String(o.pts));
      if (m) {
        var v = +m[2].replace(/,/g, ''), comma = m[2].indexOf(',') >= 0, t0 = performance.now();
        var step = function (t) { if (!on.isConnected) return; var k = Math.min(1, Math.max(0, (t - t0 - 900) / 750)), n = Math.round(v * (1 - Math.pow(1 - k, 3))); on.textContent = m[1] + (comma ? n.toLocaleString('en-US') : n); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
    }
    var ms = o.ms || 2600;
    moT = setTimeout(function () {
      root.classList.add('out');
      setTimeout(function () { root.remove(); if (moEl === root) moEl = null; if (moR === place) { window.removeEventListener('resize', moR); moR = null; } }, 380);
    }, ms);
    return root;
  }
  var PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  // Kit.callout(text, color): a short moment ("Domino!", "+12!"). A number comes out glowing on its own; anything else
  // is the strip's sentence, with color on its square. A page that dresses the old big callout its own way (Arvela)
  // puts the class k-own-callout on its <html> and keeps it.
  function callout(text, color) {
    if (!doc.documentElement.classList.contains('k-own-callout')) {
      var t = String(text == null ? '' : text), num = /^[+\-−]?\$?\d[\d,.:]*s?!?$/.test(t);
      return moment(num ? { pts: t.replace(/!$/, ''), color: color, ms: 1300 } : { title: t, color: color, ms: 1300 });
    }
    var c = el('div', { class: 'k-callout', text: text });
    if (color) c.style.color = color;
    doc.body.appendChild(c);
    setTimeout(function () { c.remove(); }, 1400);
  }

  // ── Sheets ────────────────────────────────────────────────────────────────
  // A full-screen layer (sheet, win screen) must cover the screen. iPhone can place one off it (scrolled with the
  // page, or after the keyboard closes): measure it once it's up and shift it back if it isn't at the top.
  function pinFixed(n, blur) {
    if (blur) try { var a = doc.activeElement; if (a && a !== doc.body && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) a.blur(); } catch (e) {}
    function fix() { if (!n.isConnected) return; n.style.transform = ''; var t = n.getBoundingClientRect().top; if (Math.abs(t) > 1) n.style.transform = 'translateY(' + (-t) + 'px)'; }
    requestAnimationFrame(fix); setTimeout(fix, 350); setTimeout(fix, 900);
    // and again after the device turns (a shift measured for the old shape would leave it off the screen)
    function onR() { if (!n.isConnected) return window.removeEventListener('resize', onR); clearTimeout(onR.t); onR.t = setTimeout(fix, 300); }
    window.addEventListener('resize', onR);
  }
  function sheet(o) {
    o = o || {};
    // a moment still on the table steps away for the sheet
    if (moEl) { var mo0 = moEl; moEl = null; clearTimeout(moT); mo0.classList.add('out'); setTimeout(function () { mo0.remove(); }, 320); }
    var body = el('div', { class: 'k-sheet' + (o.help ? ' k-sh-has-help' : ''), role: 'dialog', 'aria-modal': 'true' });
    body.appendChild(el('div', { class: 'grab' }));
    // o.help: a "?" in the top corner that opens an explanation (a function, usually another sheet)
    if (o.help) body.appendChild(el('button', { type: 'button', class: 'icon-btn k-sh-help', 'aria-label': o.helpLabel || 'More about this', html: ICON.help, onclick: function () { sfx('tap'); o.help(); } }));
    if (o.title) body.appendChild(el('h2', { text: o.title }));
    if (o.html != null) body.appendChild(el('div', { html: o.html }));
    if (o.node) body.appendChild(o.node);
    var scrim = el('div', { class: 'k-scrim' }, [body]);
    var closed = false;
    if (IN_SHEET) setTimeout(function () { if (!closed) try { parent.postMessage({ kitSheet: 'inner', on: true, h: body.offsetHeight + 80 }, location.origin); } catch (e) {} }, 60);
    function close(fromCancel) {
      if (closed) return; closed = true;
      if (IN_SHEET) try { parent.postMessage({ kitSheet: 'inner', on: false }, location.origin); } catch (e) {}
      scrim.classList.remove('show'); scrim.style.pointerEvents = 'none';
      doc.removeEventListener('keydown', onKey);
      setTimeout(function () { scrim.remove(); }, 300);
      if (fromCancel === true && o.onCancel) o.onCancel();
      if (o.onClose) o.onClose();
      try { window.dispatchEvent(new CustomEvent('kit-sheet-closed')); } catch (e) {}
    }
    function onKey(e) { if (e.key === 'Escape' && o.dismissible !== false) close(true); }   // (a sheet that needs an answer stays up)
    if (o.actions && o.actions.length) {
      var acts = el('div', { class: 'k-acts' });
      o.actions.forEach(function (a) {
        acts.appendChild(el('button', {
          class: 'btn btn-block ' + (a.cls || (a.primary ? 'btn-primary' : a.danger ? 'btn-red' : 'btn-soft')) + (a.sub ? ' k-two' : ''),
          type: 'button', text: a.sub ? null : a.label, html: a.sub ? esc(a.label) + '<small>' + esc(a.sub) + '</small>' : null,
          onclick: function () { if (closed) return; sfx('tap'); haptic('light'); if (!a.keep) close(); if (a.onClick) a.onClick(); }   // a second tap while it closes does nothing
        }));
      });
      body.appendChild(acts);
    }
    scrim.addEventListener('click', function (e) { if (e.target === scrim && o.dismissible !== false) close(true); });
    if (o.dismissible !== false) sheetDrag(body, close);
    doc.addEventListener('keydown', onKey);
    trapScroll(scrim);
    doc.body.appendChild(scrim); pinFixed(scrim);
    requestAnimationFrame(function () { requestAnimationFrame(function () { scrim.classList.add('show'); }); });
    return { close: close, el: body };
  }
  // While a sheet is up the page behind stays still: a drag (or wheel) moves only something in the sheet that can
  // scroll that way, and stops at its ends instead of carrying on into the page. Sliders and typing fields are left
  // to themselves; sideways rows (chips) still scroll sideways.
  // outer: the frame of the home screen's game sheet (IN_SHEET), where scrim is the frame's own page: a drag that
  // nothing in the frame can take is handed by the browser to the sheet round the frame, whose touches the home
  // screen never hears, so the frame decides for it and stops a drag past the sheet's ends too.
  function trapScroll(scrim, outer) {
    var x0 = 0, y0 = 0, axis = null;
    function scrolls(n, dir) {
      var cs = n.ownerDocument.defaultView.getComputedStyle(n), ov = dir === 'x' ? cs.overflowX : cs.overflowY;
      return (ov === 'auto' || ov === 'scroll') && (dir === 'x' ? n.scrollWidth > n.clientWidth + 1 : n.scrollHeight > n.clientHeight + 1);
    }
    function scroller(t, dir) {
      for (var n = t; n && n !== scrim; n = n.parentElement) if (scrolls(n, dir)) return n;
      if (!outer) return null;
      var fe = null; try { fe = window.frameElement; } catch (e) {}
      for (n = fe && fe.parentElement; n; n = n.parentElement) if (scrolls(n, dir)) return n;
      return null;
    }
    function atEnd(s, d, dir) {
      if (dir === 'x') return (d > 0 && s.scrollLeft <= 0) || (d < 0 && s.scrollLeft + s.clientWidth >= s.scrollWidth - 1);
      return (d > 0 && s.scrollTop <= 0) || (d < 0 && s.scrollTop + s.clientHeight >= s.scrollHeight - 1);
    }
    scrim.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; axis = null; } }, { passive: true });
    scrim.addEventListener('touchmove', function (e) {
      if (e.touches.length > 1 || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
      if (!axis) {
        if (Math.abs(dx) + Math.abs(dy) < 4) {
          // (the first few pixels decide on iOS: a drag not stopped here starts scrolling, and can't be stopped after)
          var a0 = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y', s0 = scroller(e.target, a0);
          if ((!s0 || atEnd(s0, a0 === 'x' ? dx : dy, a0)) && e.cancelable) e.preventDefault();
          return;
        }
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      var s = scroller(e.target, axis);
      if (!s || atEnd(s, axis === 'x' ? dx : dy, axis)) { if (e.cancelable) e.preventDefault(); }
      else { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }   // (measured from here on, so its ends are caught as they come)
    }, { passive: false });
    scrim.addEventListener('wheel', function (e) {
      var s = scroller(e.target, 'y');
      if (!s || atEnd(s, -e.deltaY, 'y')) e.preventDefault();
    }, { passive: false });
  }
  // Pull a sheet down by its handle or title to close it (the rest of the sheet scrolls as usual)
  function sheetDrag(body, close) {
    var st = null;
    body.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || (e.target.closest && e.target.closest('button,input,select,textarea,a'))) return;
      var r = body.getBoundingClientRect(), h = body.querySelector(':scope > h2'), hb = h ? h.getBoundingClientRect().bottom + 8 : r.top + 48;
      if (e.clientY > Math.max(hb, r.top + 48)) return;
      st = { y: e.clientY, id: e.pointerId, dy: 0, on: false, pts: [] };
    });
    body.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id) return;
      var dy = e.clientY - st.y;
      if (!st.on) {
        if (Math.abs(dy) < 6) return;
        if (dy < 0) { st = null; return; }
        st.on = true; body.style.transition = 'none';
        try { body.setPointerCapture(e.pointerId); } catch (x) {}
      }
      st.dy = Math.max(0, dy);
      st.pts.push({ y: e.clientY, t: performance.now() }); if (st.pts.length > 6) st.pts.shift();
      body.style.transform = 'translateY(' + st.dy.toFixed(1) + 'px)';
    });
    function end(e) {
      if (!st || e.pointerId !== st.id) return;
      var s = st; st = null;
      if (!s.on) return;
      var a = s.pts[0], b = s.pts[s.pts.length - 1], v = a && b && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0;
      if (s.dy > Math.min(140, body.offsetHeight * 0.3) || (v > 0.5 && s.dy > 24)) {
        body.style.transition = 'transform .22s ease-in';
        body.style.transform = 'translateY(' + Math.max(body.offsetHeight, 200) + 'px)';
        haptic('light'); close(true);
      } else {
        body.style.transition = 'transform .32s cubic-bezier(.3,1.4,.5,1)'; body.style.transform = '';
        setTimeout(function () { body.style.transition = ''; }, 340);
      }
    }
    body.addEventListener('pointerup', end); body.addEventListener('pointercancel', end);
  }
  function confirmSheet(msg, o) {
    o = o || {};
    return new Promise(function (resolve) {
      sheet({
        title: msg, html: o.node ? null : o.body ? '<p class="muted">' + factHtml(o.body) + '</p>' : null,
        node: o.node ? el('div', null, [o.node, o.body ? el('p', { class: 'muted', html: factHtml(o.body) }) : null]) : null,
        actions: [
          { label: o.ok || 'OK', cls: o.danger ? 'btn-red' : 'btn-primary', onClick: function () { resolve(true); } },
          { label: o.cancel || 'Cancel', cls: 'btn-ghost', onClick: function () { resolve(false); } }
        ],
        onCancel: function () { resolve(false); }
      });
    });
  }

  // ── Confetti ──────────────────────────────────────────────────────────────
  function confetti(o) {
    o = o || {};
    var cv = el('canvas', { class: 'k-confetti' }); doc.body.appendChild(cv);
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    var g = cv.getContext('2d'); g.scale(dpr, dpr);
    // the device turning mid-burst: the canvas takes the new screen, and the pieces fly on from where they are
    var fit = function () { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    window.addEventListener('resize', fit);
    var cols = o.colors || ['#ffc83d', '#ff5c9a', '#4da3ff', '#3ddc84', '#9b7bff', '#ff8a3d', '#2fd3c0'];
    var P = [], n = o.count || 140;
    for (var i = 0; i < n; i++) {
      var fromLeft = i % 2 === 0;
      P.push({
        x: fromLeft ? -10 : W + 10, y: H * (0.55 + Math.random() * 0.3),
        vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 7), vy: -(9 + Math.random() * 9),
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        c: cols[i % cols.length]
      });
    }
    var t0 = performance.now();
    (function frame(t) {
      var age = t - t0; g.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
        g.globalAlpha = Math.max(0, 1 - age / 3200); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
        g.restore();
      });
      if (age < 3200) requestAnimationFrame(frame); else { cv.remove(); window.removeEventListener('resize', fit); }
    })(t0);
  }

  // ── Catalog helpers ───────────────────────────────────────────────────────
  var game = null;
  // ── Your own Spotify as background music (spotify.js, loaded only when it's wanted) ──
  var KIT_BASE = ((doc.currentScript && doc.currentScript.src) || '').replace(/kit\.js(\?.*)?$/, '');
  var spLoading = null;
  function spotifyLoad() {
    if (window.Spotify) return Promise.resolve(window.Spotify);
    return spLoading || (spLoading = new Promise(function (ok, no) {
      var s = doc.createElement('script'); s.src = KIT_BASE + 'spotify.js'; s.onload = function () { ok(window.Spotify); }; s.onerror = function () { spLoading = null; no(); };
      doc.head.appendChild(s);
    }));
  }
  function spotifyPick(id) { try { var all = JSON.parse(lsGet('gn_spotify', '{}')) || {}; return all[id] || all['*'] || null; } catch (e) { return null; } }
  function spotifyOn() { return !!lsGet('spotify_auth', ''); }
  // true when Spotify plays for this game (the game keeps its own music quiet)
  function spotifyOwns(id) { var p = spotifyPick(id || (game && game.id)); return spotifyOn() && !!(p && p.u && p.u !== 'off'); }
  function spotifySheet(o) { spotifyLoad().then(function (Sp) { Sp.sheet(game ? { id: game.id, name: game.name } : {}, o); }, function () { toast('Couldn’t load Spotify. Check the connection.'); }); }
  // the player at the top of a menu (shows once something is playing); close: shuts that menu first
  function spotifyMini(slot, close) {
    if (!spotifyOn()) return;
    spotifyLoad().then(function (Sp) {
      Sp.mini(slot, { onOpen: function () { close(); spotifySheet(); }, onSearch: function () { close(); spotifySheet({ search: true }); } });
    }, function () {});
  }
  function pageKey() { return location.pathname.replace(/^.*\//, '').replace(/\.html$/, ''); }
  function playerColor(i) {
    return getComputedStyle(root).getPropertyValue('--p' + ((i % 24) + 1)).trim() || '#ffc83d';
  }
  // Text on a colour: white or near-black, whichever stands out more (true contrast, not a brightness guess)
  function inkFor(hex) {
    var h = String(hex).trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, '$&$&');
    if (!/^[0-9a-f]{6}$/i.test(h)) return '#1a1033';
    var lum = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    var L = 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2];
    return 1.05 / (L + 0.05) >= (L + 0.05) / 0.0583 ? '#ffffff' : '#1a1033';
  }

  // ── Cash out: the one button every casino game where you can walk away shows, in the same look, beside the money ──
  // Kit.cashOut(onClick, {label, tile}) -> a button; .disabled while the game is mid-round (it stays in place, greyed).
  // tile: icon over a small caps label, to sit in a row of money boxes
  function cashOutBtn(onClick, o) {
    var b = el('button', { type: 'button', class: 'k-cash' + (o && o.tile ? ' tile' : ''), html: icon('coins') + '<span>' + esc((o && o.label) || 'Cash out') + '</span>' });
    b.addEventListener('click', function () { if (b.disabled) return; sfx('tap'); haptic('light'); onClick(); });
    return b;
  }

  // Kit.fitText(el, min): a one-line number or label eases its font down until it fits its box (never "…"); min is
  // the smallest share of its own size it may go to (default .62)
  // Sync now (a game's menu, Kit.init({sync: fn})): your saves with the cloud (signed in), then the game's own live
  // data refreshed by fn (prices, scores), which returns a promise
  function syncSub() {
    var pin = window.FGHSync && FGHSync.isPin && FGHSync.isPin(), ls = pin && FGHSync.lastSync ? FGHSync.lastSync() : null;
    if (!pin) return 'Get the latest';
    return ls ? 'Last synced ' + new Date(ls.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + (ls.ok ? '' : ', failed') : 'Not synced yet';
  }
  function syncNowItem() {
    var pin = window.FGHSync && FGHSync.isPin && FGHSync.isPin();
    toast(pin ? 'Syncing…' : 'Getting the latest…');
    var a = pin && FGHSync.syncNow ? FGHSync.syncNow().catch(function (e) { return { ok: false, error: e }; }) : Promise.resolve({ ok: true });
    var b = Promise.resolve().then(function () { return opts.sync && opts.sync(); }).then(function () { return true; }, function () { return false; });
    Promise.all([a, b]).then(function (r) {
      var ok = r[0] && r[0].ok !== false, fresh = r[1];
      if (ok && fresh) { toast(pin ? 'Synced' : 'Up to date'); haptic('success'); }
      else if (!ok) { toast(r[0] && r[0].reason === 'offline' ? 'You\u2019re offline. Try again when you\u2019re back online.' : 'Couldn\u2019t sync. Try again in a moment.', 3600); haptic('error'); }
      else { toast('Synced, but the latest data didn\u2019t load. Try again in a moment.', 3600); }
    });
  }
  function fitText(e, min) {
    if (!e) return;
    e.style.fontSize = '';
    var w = e.clientWidth, need = e.scrollWidth;
    if (!w || need <= w + 0.5) return;
    e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * Math.max(min || 0.62, w / need * 0.97)).toFixed(1) + 'px';
  }

  // ── "Continue" rail data (read by the home screen) ────────────────────────
  var resume = {
    // o.id / o.file: an entry for another tile than the page's own game (a console's cartridge: its home tile's id, and
    // the page with the cartridge to open, 'nes.html?play=<id>')
    set: function (label, o) {
      if (!game || QUIT) return;
      var id = (o && o.id) || game.id, all = {}; try { all = JSON.parse(lsGet('gn_resume', '{}')) || {}; } catch (e) {}
      var was = all[id] && !all[id].x ? all[id] : null;
      all[id] = { ts: Date.now(), label: label || 'In progress', file: (o && o.file) || pageKey() };
      if (o && o.keys) all[id].keys = o.keys;   // saved-game keys, so home can delete it
      // p: how it is being played, for its ticket on the home screen: {w: the way (WAYS), h: the people, b: each robot's skill}
      if (startInfo && id === game.id) all[id].p = startInfo; else if (was && was.p) all[id].p = was.p;
      // s: when this game in progress first showed in Keep playing; a picture of the table older than that belongs to
      // a game before it and is never shown (snap)
      if (!was) { all[id].s = Date.now(); snapDrop(id); } else if (was.s) all[id].s = was.s;
      lsSet('gn_resume', JSON.stringify(all));
      snapNote(id);
    },
    clear: function (o) {
      if (!game || QUIT) return;
      var id = (o && o.id) || game.id, all = {}; try { all = JSON.parse(lsGet('gn_resume', '{}')) || {}; } catch (e) {}
      if (all[id] && !all[id].x) { all[id] = { ts: Date.now(), x: 1 }; lsSet('gn_resume', JSON.stringify(all)); }   // (kept as gone, so your other devices drop it too)
      snapDrop(id);
    }
  };

  // ── Several games of one kind kept at once ──────────────────────────────────
  // (Tim, 2026-12-30: "need to handle resume existing game(s)") A game's page knows one save, its own keys. When a new game
  // starts from the home screen while one is going, that save is put by whole: gn_kept_<game>_<when> is its ticket {id, r:
  // its Keep playing entry} and gn_keptd_<game>_<when> what it saved {key: text}. Going back to it puts the keys back and
  // puts by whichever game was going, so nothing is lost either way. Both follow the PIN like any save (sync.js).
  // A casino game's money is on its table and a console cartridge keeps its own place, so those keep one game each.
  var startInfo = null;
  function resumeAll() { try { return JSON.parse(lsGet('gn_resume', '{}')) || {}; } catch (e) { return {}; } }
  function saveKeysOf(id, r) {
    var g = findGameSafe(id) || {}, file = String(r && r.file || g.play || id).replace(/[.?#].*$/, ''), SK = (window.FGHSync && FGHSync.saveKeys) || {}, out = [];
    [].concat(r && r.keys || [], SK[file] || [], SK[id] || [], [file + '_state', id + '_state', 'gn_snap_' + String(id).replace(/[^A-Za-z0-9]/g, '_')]).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    return out;
  }
  function canKeep(id) { var g = findGameSafe(id); return !!g && g.cat !== 'casino' && !g.cart; }
  function keptGames(id) {
    var out = [];
    try { for (var i = 0; i < LS.length; i++) {
      var k = LS.key(i); if (!k || k.indexOf('gn_kept_') !== 0) continue;
      var m = null; try { m = JSON.parse(LS.getItem(k)); } catch (e) {}
      if (!m || !m.id || !m.r || (id && m.id !== id) || LS.getItem(k.replace('gn_kept_', 'gn_keptd_')) == null) continue;
      out.push({ key: k, id: m.id, r: m.r });
    } } catch (e) {}
    return out.sort(function (a, b) { return (b.r.ts || 0) - (a.r.ts || 0); });
  }
  // the game going now is put by; true when there was one and it is safe
  function keepGame(id) {
    var all = resumeAll(), r = all[id]; if (!r || r.x || !canKeep(id)) return false;
    var data = {}, n = 0, keys = saveKeysOf(id, r), snap = 'gn_snap_' + String(id).replace(/[^A-Za-z0-9]/g, '_');
    keys.forEach(function (k) { var v = lsGet(k, null); if (v != null) { data[k] = v; if (k !== snap) n++; } });
    if (!n) return false;
    var t = Date.now(), k = 'gn_kept_' + String(id).replace(/[^A-Za-z0-9]/g, '_') + '_' + t.toString(36), dk = k.replace('gn_kept_', 'gn_keptd_');
    try { LS.setItem(dk, JSON.stringify(data)); LS.setItem(k, JSON.stringify({ id: id, r: r })); } catch (e) { try { LS.removeItem(dk); LS.removeItem(k); } catch (e2) {} return false; }
    keys.forEach(function (q) { try { LS.removeItem(q); } catch (e) {} });
    all[id] = { ts: t, x: 1 }; lsSet('gn_resume', JSON.stringify(all));
    try { if (window.FGHSync && FGHSync.noteWrite) { FGHSync.noteWrite(k); FGHSync.noteWrite(dk); } } catch (e) {}
    return true;
  }
  // back to one put by: returns its Keep playing entry, or null when it isn't on this device
  function takeGame(key) {
    var m = null, data = null, dk = key.replace('gn_kept_', 'gn_keptd_');
    try { m = JSON.parse(LS.getItem(key)); data = JSON.parse(LS.getItem(dk)); } catch (e) {}
    if (!m || !data) return null;
    var live = resumeAll()[m.id]; if (live && !live.x && !keepGame(m.id)) return null;
    try { Object.keys(data).forEach(function (k) { LS.setItem(k, data[k]); }); } catch (e) { return null; }
    var all = resumeAll(); m.r.ts = Date.now(); all[m.id] = m.r; lsSet('gn_resume', JSON.stringify(all));
    try { LS.removeItem(key); LS.removeItem(dk); } catch (e) {}
    try { if (window.FGHSync && FGHSync.noteWrite) { Object.keys(data).concat([key, dk]).forEach(function (k) { FGHSync.noteWrite(k); }); } } catch (e) {}
    return m.r;
  }
  function dropGame(key) {
    var dk = key.replace('gn_kept_', 'gn_keptd_'), back = { key: key, m: lsGet(key, null), d: lsGet(dk, null) };
    try { LS.removeItem(key); LS.removeItem(dk); if (window.FGHSync && FGHSync.noteWrite) { FGHSync.noteWrite(key); FGHSync.noteWrite(dk); } } catch (e) {}
    return back;
  }

  // ── Keep playing's picture of the table (gn_snap_<id>) ─────────────────────
  // A game in progress keeps a small picture of its play area as it was when last played, which its Keep playing card
  // on the home screen shows in place of the game's art. gn_snap_<id> (the resume id, anything but letters and digits
  // as _) is {v: 1, ts, d: a data: URL (WebP, or JPEG where the browser can't make WebP) of 450 by 297 or so, cropped to
  // the card's shape round the play surface, cx, cy: where the surface's middle is on it (0 to 1)}. It follows the PIN
  // like a saved game (sync.js, and never reloads a page: ST_NORELOAD). Taken a few seconds after the game's place
  // changes (Kit.resume.set), at most once every 15 s, again as the page is put away, and on opening a game that has
  // none; the work runs in idle time, in slices of a few milliseconds (snapYield). The renderer (vendor/modern-screenshot)
  // loads only then. Kit.init's snap: a selector, an element or a function giving the play surface (the default is the
  // largest table-like element on the screen: snapTarget); snapGrab: a function giving a canvas, an image or a data URL
  // to use instead (the console's own screenshot, a game drawn in WebGL).
  var SNAP_MODE = !!window.__KIT_SNAP;   // (a page opened by the home screen only to take its picture: ?ksnap=<id>)
  var SNAP_W = 450, SNAP_AR = 1 / 0.66;   // (the card's picture is 1 : .66; 450 wide is 3x the phone's card, 2x a desk's)
  var snapS = { id: null, dirty: false, last: 0, t: 0, busy: false, lib: null, fails: 0 };
  function snapKey(id) { return 'gn_snap_' + String(id).replace(/[^A-Za-z0-9]/g, '_'); }
  function snapOn() { return !!game && !!LS && !DEMO && !EDIT_DEFAULTS && !IN_SHEET && !!window.Promise && !!doc.createElement('canvas').getContext; }
  function snapDrop(id) { if (SNAP_MODE || DEMO) return; snapS.dirty = false; try { if (LS.getItem(snapKey(id)) != null) LS.removeItem(snapKey(id)); } catch (e) {} }
  function snapNote(id) {
    if (!snapOn() || SNAP_MODE) return;
    snapS.id = id; snapS.dirty = true; snapS.wait = 0;
    // (a few seconds after things settle, and no sooner than 15 s after the last picture)
    clearTimeout(snapS.t);
    snapS.t = setTimeout(snapIdle, Math.max(2500, snapS.last + 15000 - Date.now()));
  }
  function snapIdle() {
    if (!snapS.dirty) return;
    var go = function () { snapTake().catch(function () {}); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 50);
  }
  // (a slice of the work at most this long before the page gets the main thread back)
  var snapT0 = 0;
  function snapPause() {
    return new Promise(function (res) {
      var mc = new MessageChannel(); mc.port1.onmessage = function () { snapT0 = performance.now(); res(); }; mc.port2.postMessage(0);
    });
  }
  function snapYield() { if (performance.now() - snapT0 >= 6) { snapWatch(); return snapPause(); } }
  // (while the page is being copied, a moment later: something that began to move meanwhile (a deal, a plaque coming up)
  // may be half in the copy, which is then made again)
  function snapWatch() {
    if (!snapS.busy || snapS.hide || snapS.moved) return;
    var t = performance.now(); if (t - (snapS.mvt || 0) < 120) return; snapS.mvt = t;
    try { if (snapMoving()) snapS.moved = true; } catch (e) {}
  }
  function snapLib() {
    if (!snapS.lib) snapS.lib = window.modernScreenshot ? Promise.resolve(window.modernScreenshot) : loadJs(KIT_BASE + 'vendor/modern-screenshot/modern-screenshot.js').then(function () { return window.modernScreenshot; });
    snapS.lib.catch(function () { snapS.lib = null; });
    return snapS.lib;
  }
  // what is never part of the picture: the game bar, sheets, menus, notes, the Kit keyboard, a demo's strip, the
  // turn-your-device cover and the like (a page's own, data-snap="off")
  var SNAP_OFF = '.gbar,.k-scrim,.k-toast,.k-osk,.k-confetti,.k-ho,.k-lock,.k-mo,.k-mob,.k-note,.k-peek,.k-rotate,.k-orient,.k-banner,.k-turnbar,[data-snap="off"],[data-ksh],[class^="kd-"],[class*=" kd-"]';
  // Two kinds of cover. The hand-over cover and the lock screen are up while what lies behind them may be a person's hand
  // or a secret (a code being set, a word being written) that a game doesn't mark for snapHide, so while one is up there
  // is no picture: it waits and is tried again a few seconds later. So does a results card (the game is ending), a game
  // that says data-snap-busy, or Kit.init's snapBusy.
  var SNAP_BUSY = '.k-ho,.k-lock,.k-win,[data-snap-busy]';
  // Anything else laid over the table (a kit sheet or menu, a card reader, a battle dialog, the computer's move being
  // shown: a .k-scrim, aria-modal, dialog[open], or Kit.init's snapCover) is left out of the picture, so the table
  // shows as it stands under it; snapHide still hides a person's hand in pass and play.
  var SNAP_COVER = '.k-scrim,[aria-modal="true"],dialog[open]';
  // The turn-your-device cover: a game held the wrong way (Goblin Defenders, Centipede upright) gets its picture from
  // its canvas while that still holds the table as it was last seen, or keeps the picture it had.
  var SNAP_TURN = '.k-orient,.k-rotate';
  function snapUp(e) {
    var r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return false;
    var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05;
  }
  function snapBusy() {
    if (opts.snapBusy) { try { if (opts.snapBusy()) return true; } catch (e) {} }
    return [].some.call(doc.querySelectorAll(SNAP_BUSY), snapUp);
  }
  function snapTurned() { return [].some.call(doc.querySelectorAll(SNAP_TURN), snapUp); }
  // the covers up now (never one that holds the play surface the game names)
  function snapCoverEls() {
    var sel = SNAP_COVER + (typeof opts.snapCover === 'string' ? ',' + opts.snapCover : ''), own = opts.snap;
    if (typeof own === 'function') { try { own = own(); } catch (e) { own = null; } }
    if (typeof own === 'string') own = doc.querySelector(own);
    return [].filter.call(doc.querySelectorAll(sel), function (e) {
      return !e.matches(SNAP_BUSY) && !e.closest('.gbar') && snapUp(e) && !(own && own.nodeType === 1 && e.contains(own));
    });
  }
  // A game's own pause card over its table (Paused, Welcome back: put away, an arcade game pauses itself, so the
  // picture taken then would be of the card) is left out of the picture, so the table shows as it stands: the cover
  // round a Resume, Continue or Keep playing button that lies over the table (positioned, over a quarter of the screen or
  // most of the element it lies on)
  function snapCovers() {
    var out = [], va = innerWidth * innerHeight;
    [].forEach.call(doc.querySelectorAll('button'), function (b) {
      if (!/^\s*(resume|continue|keep playing)\b/i.test(b.textContent || '') || b.closest(SNAP_OFF) || !snapVis(b)) return;
      for (var e = b.parentElement; e && e !== doc.body; e = e.parentElement) {
        var cs = getComputedStyle(e); if (cs.position !== 'absolute' && cs.position !== 'fixed') continue;
        var r = e.getBoundingClientRect(), pr = e.parentElement.getBoundingClientRect();
        if (r.width * r.height < va * 0.25 && r.width * r.height < pr.width * pr.height * 0.6) continue;   // (over most of the screen, or of what it lies on)
        // (never what holds the table itself)
        if (!e.querySelector('canvas,.felt-in,.ctable,.board,svg:not(button svg)') && out.indexOf(e) < 0) out.push(e);
        break;
      }
    });
    return out;
  }
  // What a pass-and-play table must never show in its picture: a person's hand face up (the picture follows the PIN to
  // every device, and the next person may be the one who looks). Kit.init's snapHide gives the hand's elements (a
  // selector, an element, a list, or a function giving one) while more than one person plays; each is left as an empty
  // box of its own size for the picture alone.
  function snapHideOn() {
    var o = opts.snapHide; if (typeof o === 'function') { try { o = o(); } catch (e) { o = null; } }
    snapS.hsel = typeof o === 'string' ? o : null;   // (looked for again as the page is copied: a hand drawn anew meanwhile)
    var l = !o ? [] : typeof o === 'string' ? doc.querySelectorAll(o) : o.nodeType ? [o] : o;
    var out = [].filter.call(l, function (e) { return e && e.nodeType === 1; }).concat(snapCovers(), snapCoverEls());
    out.forEach(function (e) { e.setAttribute('data-ksh', ''); });
    return out;
  }
  // What the drawing can't show as the screen does (a 3D drum of digits seen through foreignObject comes out on the wrong
  // face) is drawn flat in the picture alone: Kit.init's snapFlat gives [{el, css}], and each element's copy takes that
  // style ("transform:none;display:none" and the like) while the page itself is left as it is.
  // (a card's face turned away from you, backface-visibility hidden, is drawn anyway by the renderer, mirrored and over
  // the side that faces you: Conversation Starters' card showed its back, so every such face turned away is left out)
  function snapAway() {
    var root = snapTarget(), out = [];
    if (!root || !root.querySelectorAll) return out;
    Array.prototype.forEach.call(root.querySelectorAll('*'), function (e) {
      var cs = getComputedStyle(e); if (cs.backfaceVisibility !== 'hidden') return;
      var m = new DOMMatrix(), n = e, guard = 0;
      while (n && n.nodeType === 1 && guard++ < 12) {
        var t = getComputedStyle(n).transform; if (t && t !== 'none') { try { m = new DOMMatrix(t).multiply(m); } catch (x) {} }
        var pa = n.parentElement; if (!pa || getComputedStyle(pa).transformStyle !== 'preserve-3d') break; n = pa;
      }
      if (m.m33 < 0) out.push({ el: e, css: 'opacity:0' });
    });
    return out;
  }
  function snapFlatOn() {
    snapS.flat = null;
    var l = []; if (opts.snapFlat) { try { l = opts.snapFlat() || []; } catch (e) { l = []; } }
    try { l = l.concat(snapAway()); } catch (e) {}
    if (!l.length) return [];
    snapS.flat = l.map(function (x) { return x.css || ''; });
    return l.map(function (x, i) { x.el.setAttribute('data-ksf', i); return x.el; });
  }
  function snapFlatEl(n, css) {
    (css || '').split(';').forEach(function (d) { var i = d.indexOf(':'); if (i > 0) n.style.setProperty(d.slice(0, i).trim(), d.slice(i + 1).trim(), 'important'); });
  }
  // (only what a picture this small shows is copied from each element's style: some 120 of the browser's 400 or so
  // properties, which is most of the renderer's work)
  var SNAP_PROPS = ('display position top right bottom left z-index float clear box-sizing width height min-width min-height max-width max-height ' +
    'margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left ' +
    'border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style ' +
    'border-top-color border-right-color border-bottom-color border-left-color border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius ' +
    'border-image-source border-image-slice border-image-width border-image-outset border-image-repeat outline-style outline-width outline-color outline-offset ' +
    'background-color background-image background-size background-position-x background-position-y background-repeat background-clip background-origin background-blend-mode ' +
    'color opacity visibility overflow-x overflow-y overflow-clip-margin clip-path mask-image -webkit-mask-image mask-size -webkit-mask-size mask-position -webkit-mask-position mask-repeat -webkit-mask-repeat mask-composite -webkit-mask-composite mask-clip -webkit-mask-clip mask-origin -webkit-mask-origin mask-mode ' +
    'transform transform-origin transform-style translate rotate scale perspective perspective-origin backface-visibility filter mix-blend-mode isolation box-shadow ' +
    'font-family font-size font-weight font-style font-stretch font-variant-numeric font-variant-caps font-feature-settings font-variation-settings font-optical-sizing line-height letter-spacing word-spacing ' +
    'text-align text-align-last text-transform text-decoration-line text-decoration-color text-decoration-style text-decoration-thickness text-shadow text-overflow text-indent ' +
    'white-space white-space-collapse text-wrap-mode word-break overflow-wrap hyphens vertical-align direction writing-mode text-orientation -webkit-text-stroke-width -webkit-text-stroke-color -webkit-text-fill-color -webkit-line-clamp -webkit-box-orient ' +
    'flex-direction flex-wrap flex-grow flex-shrink flex-basis order align-items align-self align-content justify-content justify-items justify-self row-gap column-gap ' +
    'grid-template-columns grid-template-rows grid-template-areas grid-auto-flow grid-auto-columns grid-auto-rows grid-column-start grid-column-end grid-row-start grid-row-end ' +
    'object-fit object-position aspect-ratio image-rendering list-style-type list-style-position border-collapse border-spacing table-layout caption-side ' +
    'fill fill-opacity stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stop-color stop-opacity paint-order ' +
    'vector-effect text-anchor dominant-baseline shape-rendering stroke-miterlimit fill-rule clip-rule ' +
    'columns column-count column-width content-visibility contain').split(' ');
  var SNAP_TABLE ='.felt-in,.felt,.ctable,.table,.board,.wood,.frame,.goban,.bboard,.mboard,canvas,svg,.stage,.k-main,main,#app,#game,#stage,#table,#board';
  function snapVis(e) { var r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return null; var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) return null; return r; }
  function snapView() { var top = gbarEl ? Math.max(0, gbarEl.getBoundingClientRect().bottom) : 0; return { x: 0, y: top, w: innerWidth, h: innerHeight - top }; }
  function inter(r, v) { var x = Math.max(r.left, v.x), y = Math.max(r.top, v.y), x2 = Math.min(r.right, v.x + v.w), y2 = Math.min(r.bottom, v.y + v.h); return x2 > x && y2 > y ? { x: x, y: y, w: x2 - x, h: y2 - y } : null; }
  function snapTarget() {
    var o = opts.snap;
    if (typeof o === 'function') { try { o = o(); } catch (e) { o = null; } }
    if (typeof o === 'string') o = doc.querySelector(o);
    if (o && o.nodeType === 1 && snapVis(o)) return o;
    var v = snapView(), va = v.w * v.h, best = null, ba = 0, cont = null, ca = 0;
    [].forEach.call(doc.querySelectorAll(SNAP_TABLE), function (e) {
      if (e.closest(SNAP_OFF) || e.closest(SNAP_COVER)) return;
      var r = snapVis(e); if (!r) return; var i = inter(r, v); if (!i) return;
      var a = i.w * i.h, tab = !e.matches('.stage,.k-main,main,#app,#game,#stage');
      if (tab && a > ba) { best = e; ba = a; }
      if (!tab && a > ca) { cont = e; ca = a; }
    });
    // (a board held sideways on a phone is a fifth of the screen or so, beside its panels: still the picture)
    return ba >= va * 0.15 ? best : cont && ca >= va * 0.3 ? cont : best || cont || doc.body;
  }
  // the crop: the card's shape laid over the play surface's middle, as large as the surface (on the screen) allows
  function snapCrop(t) {
    var v = snapView(), r = inter(t.getBoundingClientRect(), v) || v, w = r.w, h = r.h;
    if (w / h > SNAP_AR) w = h * SNAP_AR; else h = w / SNAP_AR;
    // (a surface taller than the card is seen through a band nearer its top, where a phone's table has what is in play:
    // the dice tray over the score card, the trick over your hand; opts.snapY moves it, 0 the top to 1 the foot)
    var fy = opts.snapY; if (typeof fy === 'function') { try { fy = fy(t); } catch (e) { fy = null; } } if (fy == null || isNaN(fy = +fy)) fy = t.matches('.ctable') || r.w / r.h > 0.8 ? 0.5 : 0.08;   // (a card table, or a board about as tall as wide: its middle)
    var cx = r.x + r.w / 2, cy = r.h > h * 1.15 ? r.y + h / 2 + (r.h - h) * fy : r.y + r.h / 2;
    // (a large table is seen close up round what is in play, not as a field of felt with small cards on it: Kit.init's
    // snapW, the widest the crop may be (in CSS pixels, or a function of the surface), and snapAt, where its middle is
    // (an element or a selector). A card table is seen round its trick, about four and a half cards across, or seven and
    // a half (the seats round it) while it is empty.)
    var cap = opts.snapW, at = opts.snapAt;
    if (typeof cap === 'function') { try { cap = cap(t); } catch (e) { cap = null; } }
    if (typeof at === 'function') { try { at = at(t); } catch (e) { at = null; } }
    if (typeof at === 'string') at = doc.querySelector(at);
    if (cap == null && !at && t.matches('.ctable')) {
      var tr = t.querySelector('.ctrick'), pc = tr && (tr.querySelector('.pcard') || t.querySelector('.pcard'));
      var inTrick = tr && [].some.call(tr.querySelectorAll('.pcard'), function (c) { return c.offsetWidth > 20 && +getComputedStyle(c).opacity > 0.3; });
      var cw = pc ? parseFloat(getComputedStyle(pc).getPropertyValue('--cw')) || pc.offsetWidth : 0;
      if (tr && cw > 20) { at = tr; cap = Math.max(cw * (inTrick ? 4.6 : 7.5), r.w * 0.45); }
      // (no trick, and a hand that may be seen (one person, or a hand being played to the computer): the trick's place
      // and the hand under it, so the picture is of the cards the player holds rather than empty felt)
      var hd = !inTrick && tr && (t.querySelector('.chand') || doc.querySelector('.chand'));
      if (hd && !hd.closest('[data-ksh]') && hd.querySelector('.pcard')) {
        var hr = hd.getBoundingClientRect(), tq = tr.getBoundingClientRect();
        if (hr.height > 20 && hr.top > tq.top) { var hb = { l: Math.min(hr.left, tq.left), t: tq.top, r: Math.max(hr.right, tq.left), b: hr.bottom }; cap = Math.max(hb.r - hb.l, (hb.b - hb.t) * SNAP_AR, 260); r = inter({ left: Math.min(r.x, hr.left), top: Math.min(r.y, hr.top), right: Math.max(r.x + r.w, hr.right), bottom: Math.max(r.y + r.h, hr.bottom) }, v) || r; at = { getBoundingClientRect: function () { return { left: hb.l, top: hb.t, width: hb.r - hb.l, height: hb.b - hb.t }; } }; }
      }
    }
    // (snapFit: the pieces in play (a selector or a function giving a list), the crop fitted round them with room to
    // spare, never under two fifths of the surface: a short line of dominoes on a large felt)
    var fit = opts.snapFit; if (typeof fit === 'function') { try { fit = fit(t); } catch (e) { fit = null; } }
    if (typeof fit === 'string') fit = t.querySelectorAll(fit);
    if (fit && fit.length && !at) {
      var bb = null; [].forEach.call(fit, function (e) { var q = e.getBoundingClientRect(); if (!q.width || !q.height) return; bb = bb ? { l: Math.min(bb.l, q.left), t: Math.min(bb.t, q.top), r: Math.max(bb.r, q.right), b: Math.max(bb.b, q.bottom) } : { l: q.left, t: q.top, r: q.right, b: q.bottom }; });
      if (bb) { var fw = Math.max((bb.r - bb.l) * 1.5, (bb.b - bb.t) * 1.5 * SNAP_AR, 260, r.w * 0.4); if (cap == null || fw < cap) cap = fw; at = { getBoundingClientRect: function () { return { left: bb.l, top: bb.t, width: bb.r - bb.l, height: bb.b - bb.t }; } }; }
    }
    if (cap > 0 && w > cap) { w = Math.max(cap, Math.min(w, 260)); h = w / SNAP_AR; }
    if (at && at.getBoundingClientRect) { var ar = at.getBoundingClientRect(); if (ar.width || ar.height || ar.left || ar.top) { cx = ar.left + ar.width / 2; cy = ar.top + ar.height / 2; } }
    if (w < r.w || h < r.h) { cx = Math.min(Math.max(cx, r.x + w / 2), r.x + r.w - w / 2); cy = Math.min(Math.max(cy, r.y + h / 2), r.y + r.h - h / 2); }
    var x = Math.min(Math.max(cx - w / 2, v.x), v.x + v.w - w), y = Math.min(Math.max(cy - h / 2, v.y), v.y + v.h - h);
    return { x: x, y: y, w: w, h: h, cx: (cx - x) / w, cy: (cy - y) / h };
  }
  // A canvas drawn with WebGL keeps its picture only until the frame is shown. Each canvas on the table is copied (small)
  // in a frame callback asked for from idle time, which runs after the game's own in that frame, so the drawing is still
  // there; one that comes out empty (a game that draws in a callback asked for later in the frame, or only now and then)
  // is copied again right after the game's own frame callbacks for a few frames (the page's requestAnimationFrame
  // wrapped meanwhile), and a page can draw one at once for it (Kit.init's snapDraw).
  // What the renderer writes on each element is cut to what changes the drawing: on each child of an element, an
  // inherited property with the value it would inherit anyway, and any other property at its starting value for that
  // kind of element (read once from the blank frame). The drawing is a third the size and loads that much sooner.
  var SNAP_INH = {}, SNAP_KEEPV = { width: 1, height: 1, display: 1, position: 1, 'box-sizing': 1 };
  ('color font-family font-size font-weight font-style font-stretch font-variant-numeric font-variant-caps font-feature-settings font-variation-settings font-optical-sizing font-kerning ' +
    'line-height letter-spacing word-spacing text-align text-align-last text-transform text-indent text-shadow white-space white-space-collapse text-wrap-mode word-break overflow-wrap hyphens ' +
    'direction writing-mode text-orientation visibility -webkit-text-stroke-width -webkit-text-stroke-color -webkit-text-fill-color list-style-type list-style-position border-collapse border-spacing caption-side ' +
    'fill fill-opacity stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset paint-order image-rendering text-anchor dominant-baseline shape-rendering stroke-miterlimit fill-rule clip-rule').split(' ').forEach(function (k) { SNAP_INH[k] = 1; });
  function snapInit(tag, ns) {
    var D = snapS.init || (snapS.init = {}), key = (ns ? 's:' : '') + tag; if (D[key]) return D[key];
    var out = {}, f = snapS.sb, w = f && f.contentWindow;
    try {
      var d = w.document, e = ns ? d.createElementNS(ns, tag) : d.createElement(tag), host = ns ? d.createElementNS(ns, 'svg') : d.body;
      if (ns) { d.body.appendChild(host); host.appendChild(e); } else host.appendChild(e);
      var cs = w.getComputedStyle(e); SNAP_PROPS.forEach(function (k) { if (!SNAP_INH[k] && !SNAP_KEEPV[k]) out[k] = cs.getPropertyValue(k); });
      (ns ? host : e).remove();
    } catch (x) {}
    return (D[key] = out);
  }
  function snapTrim(n) {
    var ps = n.style, init = snapInit(n.localName, n.namespaceURI === 'http://www.w3.org/1999/xhtml' ? null : n.namespaceURI), drop = [];
    for (var i = 0; i < ps.length; i++) { var k = ps[i]; if (init[k] != null && init[k] === ps.getPropertyValue(k) && !ps.getPropertyPriority(k)) drop.push(k); }
    for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
      var cs = c.style, cd = [];
      for (var j = 0; j < cs.length; j++) { var q = cs[j]; if (SNAP_INH[q] && cs.getPropertyValue(q) === ps.getPropertyValue(q) && !cs.getPropertyPriority(q)) cd.push(q); }
      cd.forEach(function (q) { cs.removeProperty(q); });
    }
    drop.forEach(function (k) { ps.removeProperty(k); });
  }
  // a picture on the page, made small for the drawing (no larger than 160 across): a card's face or a felt drawn at a
  // fraction of its size makes the drawing a tenth as heavy. Kept for the page's life; a drawing (svg) goes as it is.
  // (a picture already written into the page as a data: URL, a card's face or a felt, is made small the same way)
  function snapShrink(d, px) {
    var C = snapS.imgs || (snapS.imgs = new Map()), key = px + '@' + d;
    if (C.has(key)) return C.get(key);
    var p = new Promise(function (res) {
      var im = new Image(); im.onload = function () {
        var k = Math.min(1, px / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
        if (k > 0.8) return res(d);
        var cv = doc.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h);
        var o = cv.toDataURL('image/webp', 0.82); if (o.indexOf('data:image/webp') !== 0) o = cv.toDataURL('image/png');
        res(o.length < d.length ? o : d);
      }; im.onerror = function () { res(d); }; im.src = d;
    });
    C.set(key, p); return p;
  }
  var SNAP_BIGDATA = /url\("(data:image\/(?:webp|png|jpeg|gif|avif);base64,[^"]{6000,})"\)/g;
  function snapShrinkEl(n) {
    // (no smaller than the element is drawn in the picture, with a little to spare; a copied canvas is already that size)
    var bg = n.style.backgroundImage, jobs = [], px = Math.ceil(Math.max(parseFloat(n.style.width) || 0, parseFloat(n.style.height) || 0) * (snapS.sc || 1) * 1.5);
    if (px < 24 || n.hasAttribute('data-ksnap')) return null;
    if (bg && bg.indexOf('data:image/') >= 0) {
      var m, found = []; SNAP_BIGDATA.lastIndex = 0; while ((m = SNAP_BIGDATA.exec(bg))) found.push(m[1]);
      if (found.length) jobs.push(Promise.all(found.map(function (f) { return snapShrink(f, px); })).then(function (out) { var v = n.style.backgroundImage; found.forEach(function (f, i) { v = v.split(f).join(out[i]); }); n.style.backgroundImage = v; }));
    }
    var src = n.localName === 'img' ? n.getAttribute('src') || '' : '';
    if (src.length > 6000 && /^data:image\/(webp|png|jpeg|gif|avif);base64,/.test(src)) jobs.push(snapShrink(src, px).then(function (o) { n.setAttribute('src', o); }));
    return jobs.length ? Promise.all(jobs) : null;
  }
  function snapImg(url) {
    if (!/^(https?:|blob:)/.test(url) || /\.svg(\?|#|$)/i.test(url) || !window.createImageBitmap) return Promise.resolve(false);
    var C = snapS.imgs || (snapS.imgs = new Map());
    if (C.has(url)) return C.get(url);
    var p = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (bl) {
      if (/svg/.test(bl.type)) return false;
      return createImageBitmap(bl).then(function (bm) {
        var k = Math.min(1, 200 / Math.max(bm.width, bm.height)), w = Math.max(1, Math.round(bm.width * k)), h = Math.max(1, Math.round(bm.height * k));
        var cv = doc.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bm, 0, 0, w, h); if (bm.close) bm.close();
        var d = cv.toDataURL('image/webp', 0.82); return d.indexOf('data:image/webp') === 0 ? d : cv.toDataURL('image/png');
      });
    }).catch(function () { return false; });
    C.set(url, p);
    return p;
  }
  function snapCanvases(host, sc, keep, crop) {
    var cvs = [].filter.call(host.querySelectorAll('canvas'), function (c) { return keep.has(c) && c.width && c.height && snapVis(c) && !c.closest(SNAP_OFF); });
    if (!cvs.length) return Promise.resolve([]);
    // (each copy is the canvas's box at the picture's scale, but only the part inside the crop is drawn in it: the rest
    // stays clear, which costs nothing to keep)
    var out = cvs.map(function (c) {
      var r = c.getBoundingClientRect(), i = inter(r, crop) || { x: r.left, y: r.top, w: 1, h: 1 };
      var fx = c.width / r.width, fy = c.height / r.height;
      return { c: c, w: Math.max(1, Math.round(r.width * sc)), h: Math.max(1, Math.round(r.height * sc)), k: null, lit: false,
        s: [(i.x - r.left) * fx, (i.y - r.top) * fy, i.w * fx, i.h * fy], d: [(i.x - r.left) * sc, (i.y - r.top) * sc, i.w * sc, i.h * sc] };
    });
    var probe = doc.createElement('canvas'); probe.width = probe.height = 24;
    var px = probe.getContext('2d', { willReadFrequently: true });
    function copy(q) {
      var k = q.k || doc.createElement('canvas'); k.width = q.w; k.height = q.h;
      var x = k.getContext('2d'); try { x.drawImage(q.c, q.s[0], q.s[1], q.s[2], q.s[3], q.d[0], q.d[1], q.d[2], q.d[3]); } catch (e) { return; }
      q.k = k; q.lit = false;
      var p; try { px.clearRect(0, 0, 24, 24); px.drawImage(k, q.d[0], q.d[1], q.d[2], q.d[3], 0, 0, 24, 24); p = px.getImageData(0, 0, 24, 24).data; } catch (e) { return; }
      for (var i = 3; i < p.length; i += 4) if (p[i] > 8 && (p[i - 1] > 6 || p[i - 2] > 6 || p[i - 3] > 6)) { q.lit = true; break; }
    }
    function dark() { return out.filter(function (q) { return !q.lit; }); }
    return new Promise(function (res) {
      requestAnimationFrame(function () {
        // (Kit.init's snapClean: a game that paints its own pause card onto its canvas draws a frame without it for the
        // copy, and gives back what puts the card back)
        var undo = null; if (opts.snapClean) { try { undo = opts.snapClean(); } catch (e) {} }
        out.forEach(copy);
        if (typeof undo === 'function') { try { undo(); } catch (e) {} }
        if (!dark().length) return res(out);
        if (opts.snapDraw) { try { opts.snapDraw(); dark().forEach(copy); } catch (e) {} if (!dark().length) return res(out); }
        var raf0 = window.requestAnimationFrame, n = 0, done = false;
        var end = function () { if (done) return; done = true; if (window.requestAnimationFrame === wrap) window.requestAnimationFrame = raf0; res(out); };
        var wrap = function (cb) { return raf0.call(window, function (t) { var r = cb(t); if (!done) { dark().forEach(copy); if (!dark().length) end(); } return r; }); };
        window.requestAnimationFrame = wrap;
        (function tick() { raf0.call(window, function () { if (++n >= 30) end(); else if (!done) tick(); }); })();
      });
    });
  }
  function snapTake() {
    if (snapS.busy || !snapOn()) return Promise.resolve(false);
    var id = snapS.id || (game && game.id);
    if (!id || doc.visibilityState === 'hidden' && !snapS.hide) return Promise.resolve(false);
    // (never the setup, a pass-and-play cover hiding a hand, or a game already over)
    if (root.classList.contains('k-in-setup') || !SNAP_MODE && !snapLive(id)) { snapS.dirty = false; return Promise.resolve(false); }
    // (a cover up: tried again once it may be down; put away, there is no later)
    if (snapBusy()) {
      snapS.dirty = true; snapS.id = id;
      if (!snapS.hide && (snapS.wait = (snapS.wait || 0) + 1) <= 40) { clearTimeout(snapS.t); snapS.t = setTimeout(snapIdle, 3000); }
      return Promise.resolve(false);
    }
    // (held the wrong way: the game's canvas, if it still holds the table; otherwise the picture it had stays)
    if (snapTurned()) {
      var tc = snapTurnCanvas(); snapS.dirty = false;
      if (!tc) return Promise.resolve(false);
      snapS.busy = true; snapS.moved = false; snapS.last = Date.now();
      return snapCanvasPic(id, tc).then(function (ok) { snapS.busy = false; return ok; }, function () { snapS.busy = false; return false; });
    }
    // (a piece still moving where the picture falls (a card flying into the hand, a tile sliding into place, a card
    // turning face up) would be drawn where it is in its flight, or face down; a card whose picture is still loading would
    // be blank: a moment later, as often as it takes, every second at first and then every few seconds)
    if (!snapS.hide && snapMoving()) { (snapS.seen || []).forEach(function (k) { snapS.amb[k] = (snapS.amb[k] || 0) + 1; }); snapS.mv = (snapS.mv || 0) + 1; snapS.dirty = true; snapS.id = id; clearTimeout(snapS.t); snapS.t = setTimeout(snapIdle, snapS.mv < 12 ? 900 : 3000); return Promise.resolve(false); }
    snapS.mv = 0; snapS.wait = 0; snapS.moved = false; snapS.mvt = 0; snapS.busy = true; snapS.dirty = false; snapS.last = Date.now();
    var hid = snapS.hid = snapHideOn(), fl = snapFlatOn(), un = function () { hid.forEach(function (e) { e.removeAttribute('data-ksh'); }); fl.forEach(function (e) { e.removeAttribute('data-ksf'); }); snapS.hsel = null; snapS.flat = null; };
    var p = opts.snapGrab ? snapOwn(id) : snapDom(id);
    return p.then(function (ok) { un(); snapS.busy = false; if (!ok) snapS.fails++; else snapS.amb = {}; return ok; }, function (e) { un(); snapS.busy = false; snapS.fails++; console.warn('[snap]', e && (e.stack || e.message) || e); return false; });
  }
  var SNAP_MOVE = /^(transform|translate|rotate|scale|opacity|left|top|right|bottom|width|height|clipPath|visibility|display|offset[A-Z].*|inset|margin.*)$/;
  function snapMoving() {
    var c = snapCrop(snapTarget()), box = { left: c.x, top: c.y, right: c.x + c.w, bottom: c.y + c.h };
    var meets = function (el) { var q = el.getBoundingClientRect(); return q.width > 0 && q.right > box.left && q.left < box.right && q.bottom > box.top && q.top < box.bottom; };
    var out = function (el) { return el.closest(SNAP_OFF) || el.closest(SNAP_COVER); };
    // (only what moves, turns, grows or fades counts, not a color stepping (a countdown's digits); and something that is
    // still moving every time the picture has been tried, five times or more, is the table's own life (a show's board
    // shuffling its lights, the computers playing on), not a move to wait out: snapS.amb counts each kind by its name)
    var amb = snapS.amb || (snapS.amb = {}), seen = snapS.seen = [];
    if (doc.getAnimations && doc.getAnimations().filter(function (a) {
      if (a.playState !== 'running') return false;
      var tm = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null; if (!tm || !isFinite(tm.endTime)) return false;
      var el = a.effect.target; if (el && el.nodeType !== 1) el = el.parentElement;
      if (!el || out(el) || !meets(el)) return false;
      var kf = {}; try { kf = (a.effect.getKeyframes() || [])[0] || {}; } catch (e) {}
      if (!Object.keys(kf).some(function (k) { return SNAP_MOVE.test(k); })) return false;
      var cn = el.getAttribute('class') || '', k = (a.animationName || a.transitionProperty || a.id || 'a') + '@' + el.tagName + '.' + cn.split(/\s+/)[0];
      if ((amb[k] || 0) >= 5) return false;
      if (seen.indexOf(k) < 0) seen.push(k);
      return true;
    }).length) return true;
    // (a picture in the crop not loaded and decoded yet: an <img>, or a card's face drawn from a picture in its style)
    return [].some.call(doc.querySelectorAll('img'), function (i) {
      return !(i.complete && i.naturalWidth) && i.getAttribute('src') && i.loading !== 'lazy' && !out(i) && meets(i) && snapVis(i);
    }) || snapBgWait(box, out);
  }
  // card faces and the like drawn from a picture in their style (Kit.card's court figures): each picture is loaded and
  // decoded once (snapS.bg); one still on its way keeps the picture waiting
  function snapBgWait(box, out) {
    var bg = snapS.bg || (snapS.bg = {}), wait = false;
    [].forEach.call(doc.querySelectorAll('[data-c]'), function (e) {
      if (wait || out(e)) return;
      var q = e.getBoundingClientRect(); if (!q.width || q.right <= box.left || q.left >= box.right || q.bottom <= box.top || q.top >= box.bottom) return;
      [e, e.querySelector('em')].forEach(function (x) {
        if (!x) return; var re = /url\(["']?([^"')]+)["']?\)/g, u, bi = getComputedStyle(x).backgroundImage || '';
        while ((u = re.exec(bi))) (function (k) {
          if (bg[k] === 1) return;
          if (!bg[k]) { var im = new Image(); bg[k] = 2; im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).then(function () { bg[k] = 1; }, function () { bg[k] = 1; }); }; im.onerror = function () { bg[k] = 1; }; im.src = k; }
          wait = true;
        })(u[1]);
      });
    });
    return wait;
  }
  function snapTurnCanvas() {
    var best = null, ba = 0;
    [].forEach.call(doc.querySelectorAll('canvas'), function (c) {
      if (!c.width || !c.height || c.closest(SNAP_OFF)) return;
      var a = c.width * c.height; if (a > ba) { best = c; ba = a; }
    });
    if (!best || ba < 40000) return null;
    try {
      var k = doc.createElement('canvas'); k.width = k.height = 24; var x = k.getContext('2d', { willReadFrequently: true });
      x.drawImage(best, 0, 0, 24, 24); var d = x.getImageData(0, 0, 24, 24).data, lit = 0, seen = {}, kinds = 0;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 40 && d[i] + d[i + 1] + d[i + 2] > 60) lit++;
        var q = (d[i] >> 5) + '.' + (d[i + 1] >> 5) + '.' + (d[i + 2] >> 5); if (!seen[q]) { seen[q] = 1; kinds++; }
      }
      return lit >= 576 * 0.15 && kinds >= 6 ? best : null;
    } catch (e) { return null; }
  }
  // a canvas laid into the card's shape round its middle (the game's own clean-up first: a painted pause card)
  function snapCanvasPic(id, c) {
    var undo = null; if (opts.snapClean) { try { undo = opts.snapClean(); } catch (e) {} }
    var sw = c.width, sh = c.height, w = sw, h = sh; if (w / h > SNAP_AR) w = h * SNAP_AR; else h = w / SNAP_AR;
    var k = doc.createElement('canvas'); k.width = Math.round(w); k.height = Math.round(h);
    try { k.getContext('2d').drawImage(c, (sw - w) / 2, (sh - h) / 2, w, h, 0, 0, k.width, k.height); } catch (e) { k = null; }
    if (typeof undo === 'function') { try { undo(); } catch (e) {} }
    if (!k) return Promise.resolve(false);
    return snapSave(id, function (x, W, H) { x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, W, H); }, 0.5, 0.5);
  }
  function snapLive(id) { try { var a = JSON.parse(lsGet('gn_resume', '{}')) || {}; return !!a[id] && !a[id].x; } catch (e) { return false; } }
  // the game's own picture (Kit.init's snapGrab): a canvas, an image or a data URL, laid into the card's shape
  function snapOwn(id) {
    return Promise.resolve().then(function () { return opts.snapGrab(); }).then(function (src) {
      if (src === false) return false;
      if (!src) return snapDom(id);
      if (typeof src === 'string') return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; });
      return src;
    }).then(function (src) {
      if (src === true || src === false) return src;
      var sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height; if (!sw || !sh) return false;
      var w = sw, h = sh; if (w / h > SNAP_AR) w = h * SNAP_AR; else h = w / SNAP_AR;
      return snapSave(id, function (x, W, H) { x.imageSmoothingQuality = 'high'; x.drawImage(src, (sw - w) / 2, (sh - h) / 2, w, h, 0, 0, W, H); }, 0.5, 0.5);
    });
  }
  function snapDom(id) {
    var t = snapTarget(), c = snapCrop(t), sc = snapS.sc = SNAP_W / c.w;
    // (the whole page is drawn, so layers laid over one another (a 3D machine over its room) all come; only what meets
    // the crop is drawn, snapKeep. The page is laid out from its top in the drawing, and the body's own box, which moves
    // up as the page is scrolled, says where the crop lies in it: an element drawn on its own was placed in the drawing
    // by its offsets, a scrolled phone page's crop then fell on nothing)
    var host = doc.body;
    var hr0 = host.getBoundingClientRect(), bg = getComputedStyle(doc.body).backgroundColor;
    if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') bg = getComputedStyle(root).backgroundColor;
    if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') bg = '#12131f';
    var cvs = [], dw = 0, dh = 0;
    return snapLib().then(function (MS) {
      if (!MS) return false;
      var keep = null;
      snapLog('start');
      return snapKeep(host, c).then(function (k) { keep = k; snapLog('kept ' + k.size); return snapCanvases(host, sc, keep, c); }).then(function (list) {
        snapLog('canvases ' + list.map(function (q) { return q.c.className + ':' + q.w + 'x' + q.h + ':' + (q.lit ? 'lit' : 'dark'); }).join(' '));
        cvs = list;
        // (the renderer copies a canvas with toDataURL: each gives the copy made in the frame instead)
        cvs.forEach(function (q) { if (!q.k) return; var u = null; q.c.toDataURL = function () { if (!u) { u = q.k.toDataURL('image/webp', 0.8); if (u.indexOf('data:image/webp') !== 0) u = q.k.toDataURL(); } return u; }; });
        return MS.createContext(host, {
          scale: sc, backgroundColor: null, timeout: 4000, autoDestruct: true, debug: !!window.__ksnapDebug, includeStyleProperties: SNAP_PROPS,
          // (the page's fonts as the first picture found them, kept for the next ones: looking through every stylesheet
          // again is the slowest part of the renderer)
          font: snapS.fontCss ? { cssText: snapS.fontCss } : undefined,
          onCreateForeignObjectSvg: function (svg) { if (snapS.fontCss) return; var st = svg.querySelector('style'), m = st && st.textContent.match(/@font-face\s*{[^}]*}/g); if (m) snapS.fontCss = m.join('\n'); },
          fetchFn: snapImg,
          // (an element outside the crop stays as an empty box of its own size, so everything else lies where it does;
          // nothing inside what is never in the picture comes, not even as a box: a hand's cards are boxes with faces)
          filter: function (n) {
            var pa = n.parentElement;
            if (n.nodeType === 1 && !n.hasAttribute('data-ksh') && (snapS.hsel && n.matches(snapS.hsel) || pa === doc.body && n.matches(SNAP_COVER))) { n.setAttribute('data-ksh', ''); (snapS.hid || []).push(n); }
            return n.nodeType === 1 && keep.has(n) && !(pa && pa.closest('[data-ksh]')) || keep.has(pa) && !(pa && pa.matches(SNAP_OFF));
          },
          onCloneEachNode: function (n) {
            if (n.nodeType === 1 && n.matches && n.matches(SNAP_OFF)) { n.style.setProperty('visibility', 'hidden', 'important'); while (n.firstChild) n.removeChild(n.firstChild); }
            else if (n.nodeType === 1) {
              snapTrim(n);
              var fi = n.getAttribute('data-ksf'); if (fi != null) { n.removeAttribute('data-ksf'); snapFlatEl(n, (snapS.flat || [])[+fi]); }
              var sh = snapShrinkEl(n); if (sh) return sh.then(snapYield);
            }
            return snapYield();
          },
          features: { restoreScrollPosition: true, copyScrollbar: false }
        });
      }).then(function (cx) {
        // (the renderer's blank frame for reading default styles, loaded before the work starts: made on the way, it
        // would still be loading when the work gives the page the thread back)
        // (one for the page's life, with what it has read kept for the next picture)
        var f = snapS.sb;
        if (!f || !f.isConnected) {
          f = snapS.sb = doc.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
          f.style.cssText = 'position:fixed;visibility:hidden;width:0;height:0;border:0;left:0;top:0;pointer-events:none';
          doc.body.appendChild(f);
          var fd = f.contentDocument; fd.open(); fd.write('<!DOCTYPE html><meta charset="UTF-8"><title></title><body></body>'); fd.close();
          snapS.dcs = new Map();
        }
        cx.sandbox = f; cx.defaultComputedStyles = snapS.dcs;
        return snapPause().then(function () { return cx; });
      }).then(function (cx) {
        snapT0 = performance.now();
        // (the page as a drawing: made in slices, then turned into a picture the browser decodes on its own time, and
        // only the crop of it drawn, at the picture's size)
        snapLog('clone');
        return MS.domToForeignObjectSvg(cx).then(function (svg) {
          snapLog('svg');
          var w = dw = cx.width, h = dh = cx.height;
          svg.setAttribute('width', Math.ceil(w * sc)); svg.setAttribute('height', Math.ceil(h * sc));
          cx.sandbox = undefined; cx.defaultComputedStyles = new Map(); try { MS.destroyContext(cx); } catch (e) {}
          snapLog('destroyed');
          var x = new XMLSerializer().serializeToString(svg).replace(/[\u0000-\u0008\v\f\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu, '');
          snapLog('serialized ' + x.length); if (window.__ksnapDebug) window.__ksnapSvg = x;
          return snapPause().then(function () {
            return new Promise(function (res, rej) {
              var im = new Image(); im.decoding = 'async';
              im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('picture did not load')); };
              im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x);
            });
          });
        }, function (e) { cx.sandbox = undefined; cx.defaultComputedStyles = new Map(); try { MS.destroyContext(cx); } catch (e2) {} throw e; });
      }).then(function (im) {
        snapLog('loaded');
        cvs.forEach(function (q) { try { delete q.c.toDataURL; } catch (e) {} });
        // (Safari draws a page's pictures inside such a drawing only once it has drawn it once: a first draw, a moment)
        var warm = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent) ? new Promise(function (r) { var k = doc.createElement('canvas'); k.width = k.height = 8; try { k.getContext('2d').drawImage(im, 0, 0, 8, 8); } catch (e) {} setTimeout(r, 250); }) : (im.decode ? im.decode().catch(function () {}) : null);
        return Promise.resolve(warm).then(function () {
          snapLog('decoded');
          return snapSave(id, function (x, W, H) {
            x.fillStyle = bg; x.fillRect(0, 0, W, H);
            // (the drawing's own size, as the browser took it, maps the crop)
            var kx = (im.naturalWidth || dw * sc) / (dw * sc), ky = (im.naturalHeight || dh * sc) / (dh * sc); snapLog('natural ' + im.naturalWidth + 'x' + im.naturalHeight + ' of ' + Math.ceil(dw * sc) + 'x' + Math.ceil(dh * sc));
            x.drawImage(im, (c.x - hr0.left) * sc * kx, (c.y - hr0.top) * sc * ky, c.w * sc * kx, c.h * sc * ky, 0, 0, W, H);
          }, c.cx, c.cy);
        });
      });
    }).catch(function (e) { cvs.forEach(function (q) { try { delete q.c.toDataURL; } catch (e2) {} }); throw e; });
  }
  // only what lies in the crop is drawn: every element under the host whose box meets the crop, and the elements that
  // hold it (read in slices, so a page of thousands of elements never holds the thread)
  function snapKeep(host, c) {
    var all = host.getElementsByTagName('*'), keep = new Set([host]), i = 0, x2 = c.x + c.w + 2, y2 = c.y + c.h + 2, x1 = c.x - 2, y1 = c.y - 2;
    snapT0 = performance.now();
    return new Promise(function (res) {
      (function run() {
        for (; i < all.length; i++) {
          if ((i & 31) === 0 && performance.now() - snapT0 > 6) { snapYield().then(run); return; }
          var e = all[i]; if (keep.has(e)) continue;
          // (the game bar and the like keep their place in the page, empty, so the table lies where it does on the
          // screen; what is in them is left out)
          var off = e.closest(SNAP_OFF); if (off && off !== e) continue;
          // (inside a drawing: all of it or none, as its kept outermost svg says; its gradients have no box)
          if (e.ownerSVGElement) { if (keep.has(e.ownerSVGElement)) keep.add(e); continue; }
          var r = e.getBoundingClientRect();
          // (an element with no box of its own (display: contents) is kept, so its children keep their boxes in the
          // layout: Ciphers' columns on a phone)
          if (!r.width && !r.height) { if (keep.has(e.parentElement) && getComputedStyle(e).display === 'contents') keep.add(e); continue; }
          if (r.right < x1 || r.left > x2 || r.bottom < y1 || r.top > y2) continue;
          for (var a = e; a && a !== host && !keep.has(a); a = a.parentElement) keep.add(a);
        }
        res(keep);
      })();
    });
  }
  // (the picture made into a small WebP, or a JPEG where the browser can't make WebP (Safari), encoded off the main
  // thread by toBlob, and kept)
  function snapLog(w) { if (window.__ksnapDebug) (window.__ksnapLog = window.__ksnapLog || []).push([w, Math.round(performance.now())]); }
  // (encoded in a worker where the browser can: the encoding never touches the page's thread)
  function snapWorker(k) {
    if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap || snapS.noWk) return Promise.resolve(null);
    if (!snapS.wk) {
      try {
        var src = 'onmessage=function(e){var b=e.data.b,c=new OffscreenCanvas(b.width,b.height);c.getContext("2d").drawImage(b,0,0);b.close&&b.close();' +
          'c.convertToBlob({type:"image/webp",quality:.7}).then(function(x){return x.type==="image/webp"?x:c.convertToBlob({type:"image/jpeg",quality:.72});})' +
          '.then(function(x){postMessage({i:e.data.i,d:new FileReaderSync().readAsDataURL(x)});},function(){postMessage({i:e.data.i,d:null});});};';
        snapS.wk = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); snapS.wq = {}; snapS.wn = 0;
        snapS.wk.onmessage = function (e) { var f = snapS.wq[e.data.i]; delete snapS.wq[e.data.i]; if (f) f(e.data.d); };
        snapS.wk.onerror = function () { snapS.noWk = true; Object.keys(snapS.wq).forEach(function (i) { snapS.wq[i](null); }); snapS.wq = {}; };
      } catch (e) { snapS.noWk = true; return Promise.resolve(null); }
    }
    return createImageBitmap(k).then(function (bmp) {
      return new Promise(function (res) {
        var i = ++snapS.wn; snapS.wq[i] = res;
        setTimeout(function () { if (snapS.wq[i]) { delete snapS.wq[i]; res(null); } }, 5000);
        snapS.wk.postMessage({ i: i, b: bmp }, [bmp]);
      });
    });
  }
  function snapBlob(k, type, q) { return new Promise(function (res) { if (!k.toBlob) return res(null); k.toBlob(function (b) { res(b); }, type, q); }); }
  function snapSave(id, draw, cx, cy) {
    var W = SNAP_W, H = Math.round(SNAP_W / SNAP_AR), k = doc.createElement('canvas'); k.width = W; k.height = H;
    var x = k.getContext('2d'); draw(x, W, H); snapLog('drawn');
    return snapWorker(k).catch(function () { return null; }).then(function (d) {
      if (d) return d;
      return snapBlob(k, 'image/webp', 0.7).then(function (b) {
        return b && b.type === 'image/webp' ? b : snapBlob(k, 'image/jpeg', 0.72);
      }).then(function (b) {
        if (!b) return k.toDataURL('image/jpeg', 0.72);
        return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { res(null); }; r.readAsDataURL(b); });
      });
    }).then(function (d) {
      snapLog('encoded');
      if (!d || !SNAP_MODE && !snapLive(id)) return false;   // (the game ended while the picture was being made)
      // (a cover that came up while the picture was being made may be in it: tried again once it is down)
      if (snapBusy()) { snapS.dirty = true; snapS.id = id; if (!snapS.hide) { clearTimeout(snapS.t); snapS.t = setTimeout(snapIdle, 3000); } return false; }
      // (a deal or a move that began while the page was being copied may be half in it: a moment later)
      if (!snapS.hide && (snapS.moved || snapMoving())) { snapS.dirty = true; snapS.id = id; clearTimeout(snapS.t); snapS.t = setTimeout(snapIdle, 900); return false; }
      var v = JSON.stringify({ v: 1, ts: Date.now(), d: d, cx: Math.round(cx * 1000) / 1000, cy: Math.round(cy * 1000) / 1000 });
      return snapPut(id, v, k, cx, cy);
    });
  }
  // Writing the picture. Safari keeps about 2.5 million characters for the whole site, and an account's history, saves
  // and pictures can fill it (Tim, 2026-11-23: Keep playing had no new pictures on his iPhone, only old ones), so a
  // write that doesn't fit makes room: first the pictures of games no longer in progress or older than their game, then
  // this picture again as a smaller JPEG, then the oldest pictures of other games, a few at most
  function snapPut(id, v, k, cx, cy) {
    var put = function (val) { try { LS.setItem(snapKey(id), val); return true; } catch (e) { snapS.err = String(e && e.name || e); return false; } };
    if (put(v)) return true;
    var all = [], res = {}; try { res = JSON.parse(lsGet('gn_resume', '{}')) || {}; } catch (e) {}
    for (var i = 0; i < LS.length; i++) { var kk = LS.key(i); if (kk && kk.indexOf('gn_snap_') === 0 && kk !== snapKey(id)) all.push(kk); }
    var live = {}; Object.keys(res).forEach(function (g) { if (res[g] && !res[g].x) live[snapKey(g)] = res[g]; });
    var info = all.map(function (kk) { var ts = 0; try { ts = JSON.parse(LS.getItem(kk)).ts || 0; } catch (e) {} return { k: kk, ts: ts, r: live[kk] }; });
    var freed = 0, drop = function (x) { try { LS.removeItem(x.k); freed++; } catch (e) {} };
    info.filter(function (x) { return !x.r || (x.r.s && x.ts < x.r.s); }).forEach(drop);
    if (freed && put(v)) return snapLog('room: ' + freed), true;
    var small = k.toDataURL('image/jpeg', 0.5), v2 = small.indexOf('data:image/jpeg') === 0 ? JSON.stringify({ v: 1, ts: Date.now(), d: small, cx: Math.round(cx * 1000) / 1000, cy: Math.round(cy * 1000) / 1000 }) : null;
    if (v2 && v2.length < v.length && put(v2)) return true;
    var rest = info.filter(function (x) { return x.r && !(x.r.s && x.ts < x.r.s); }).sort(function (a, b) { return a.ts - b.ts; });
    for (var j = 0; j < Math.min(4, rest.length); j++) { drop(rest[j]); if (put(v2 || v)) return true; }
    return false;
  }
  if (!SNAP_MODE) doc.addEventListener('visibilitychange', function () {
    // (put away: the picture as you left it, if the game has moved since the last one; best effort)
    if (doc.visibilityState === 'hidden' && snapS.dirty && snapOn()) { clearTimeout(snapS.t); snapS.hide = true; snapTake().then(function () { snapS.hide = false; }); }
  });
  // a game opened that has no picture yet (begun before pictures, or on a device without them) takes one once it is up
  function snapFirst() {
    if (!snapOn() || SNAP_MODE || !game) return;
    setTimeout(function () {
      if (snapS.id) return;   // (it has already said where it is)
      var id = game.id; if (!snapLive(id) || lsGet(snapKey(id), null)) return;
      snapS.id = id; snapS.dirty = true; snapIdle();
    }, 3500);
  }
  // A page the home screen opened in a hidden frame for its picture alone (?ksnap=<id>; sync.js has made it a sandbox
  // in which only gn_snap_ writes reach the device): once it is up and settled, the picture, then a word to the home
  // screen. Nothing it does is kept, it makes no sound and never reaches the cloud.
  function snapFrame() {
    var id = (/[?&]ksnap=([^&]+)/.exec(location.search) || [])[1]; if (!id) return;
    id = decodeURIComponent(id);
    var tell = function (ok) { try { parent.postMessage({ ksnap: id, ok: !!ok }, location.origin); } catch (e) {} };
    var tries = 0;
    (function wait() {
      setTimeout(function () {
        // (a page still showing its setup has nothing to show yet: once more, then it gives up)
        if ((root.classList.contains('k-in-setup') || snapBusy()) && ++tries < 3) return wait();
        snapS.id = id; snapTake().then(tell, function () { tell(false); });
      }, tries ? 1500 : 2200);
    })();
  }

  // ── Online games waiting on your move ─────────────────────────────────────
  // Signed in with a PIN only. A few small one-off queries (no listening): the tables carrying this account's tag (a
  // one-way hash of the PIN the games put on their seats). Home lists them in Keep playing; on a game page, a table
  // that just came back to you (one you're not playing right now) drops a banner in from the top.
  var ACT = null;
  function acctTag() {
    var pin = window.FGHSync && FGHSync.isPin && FGHSync.isPin() ? (FGHSync.acctKey ? FGHSync.acctKey() : FGHSync.pin()) : null, c = window.crypto && window.crypto.subtle;   // (the PIN, or g:<uid> on Google)
    if (!pin || !c || typeof TextEncoder === 'undefined') return Promise.resolve(null);
    var h = 5381; for (var i = 0; i < pin.length; i++) h = ((h << 5) + h + pin.charCodeAt(i)) | 0;
    var k = 'p' + (h >>> 0).toString(36), saved = null;
    try { saved = JSON.parse(lsGet('fgh_acct_tag', 'null')); } catch (e) {}
    if (saved && saved.k === k && saved.t) return Promise.resolve(saved.t);
    if (ACT && ACT.k === k) return ACT.p;
    var enc = new TextEncoder();
    ACT = { k: k, p: c.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']).then(function (key) {
      return c.deriveBits({ name: 'PBKDF2', salt: enc.encode('fgh-online-account'), iterations: 150000, hash: 'SHA-256' }, key, 64);
    }).then(function (b) {
      var t = Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      lsSet('fgh_acct_tag', JSON.stringify({ k: k, t: t }));
      return t;
    }).catch(function () { return null; }) };
    return ACT.p;
  }
  // The name you know someone by, from the link tags the games have already worked out
  function knownBy(seat) {
    if (!seat) return 'someone';
    try {
      var tags = JSON.parse(lsGet('lorc_lktag', '{}')) || {}, L = window.FGHSync && FGHSync.links ? FGHSync.links() : null;
      if (seat.lk && L && L.others) for (var k in L.others) { var o = L.others[k]; if (o && !o.off && o.code && tags[o.code] === seat.lk && o.name) return o.name; }
    } catch (e) {}
    return seat.name || 'someone';
  }
  // Every online table you sit at: [{ id, code, at, mine, vs, file }], your move first. file is the page in games/
  // (with the room), so home adds 'games/' and a game page uses it as it is.
  // Asked as plain web requests, only the parts it needs (the cloud code's own reads can sit for 10 seconds on a weak
  // signal before they give up); those turn to the cloud code when that fails, unless o.quick, which rejects instead.
  function netTurns(o) {
    if (!window.FGHSync || !FGHSync.isPin || !FGHSync.isPin() || !FGHSync.db) return Promise.resolve(null);
    return acctTag().then(function (tag) {
      if (!tag) return null;
      var F = FGHSync.restFind;
      var web = function () {
        function q(col, seat, st, parts) {
          return F(col, [[seat + '.acct', 'EQUAL', tag], ['status', 'IN', st]], 10, parts)
            .catch(function (e) { if (!e || !e.status) throw e; return F(col, [[seat + '.acct', 'EQUAL', tag]], 30, parts); })
            .then(function (l) { return l.filter(function (x) { return st.indexOf(x.data.status) >= 0; }).map(function (x) { return { code: x.id, d: x.data, seat: seat }; }); });
        }
        var C = ['host', 'guest', 'status', 'game', 'hw', 'moves', 'at'], L = ['host', 'guest', 'status', 'pr', 'an', 'st', 'owner', 'at'];
        return Promise.all([q('chessRooms', 'host', ['playing'], C), q('chessRooms', 'guest', ['playing'], C), q('lorcanaRooms', 'host', ['joined', 'playing'], L), q('lorcanaRooms', 'guest', ['joined', 'playing'], L),
          F('turnRooms', [['accts', 'ARRAY_CONTAINS', tag]], 40, ['game', 'status', 'seats', 'turn', 'drive', 'at']).then(function (l) { return l.map(function (x) { return { code: x.id, d: x.data }; }); })]);
      };
      var lib = function () { return FGHSync.db().then(function (db) {
        function q(col, seat, st) {
          var c = db.collection(col);
          return c.where(seat + '.acct', '==', tag).where('status', 'in', st).limit(10).get()
            .catch(function () { return c.where(seat + '.acct', '==', tag).limit(30).get(); })
            .then(function (qs) { var l = []; qs.forEach(function (x) { var d = x.data(); if (st.indexOf(d.status) >= 0) l.push({ code: x.id, d: d, seat: seat }); }); return l; })
            .catch(function () { return []; });
        }
        // every other turn-based game (turnnet.js): the same fields at every table, so no game needs its own code here
        var tq = db.collection('turnRooms').where('accts', 'array-contains', tag).limit(40).get()
          .then(function (qs) { var l = []; qs.forEach(function (x) { l.push({ code: x.id, d: x.data() }); }); return l; }).catch(function () { return []; });
        return Promise.all([q('chessRooms', 'host', ['playing']), q('chessRooms', 'guest', ['playing']), q('lorcanaRooms', 'host', ['joined', 'playing']), q('lorcanaRooms', 'guest', ['joined', 'playing']), tq]);
      }); };
      return (!F ? lib() : o && o.quick ? web() : web().catch(lib)).then(function (r) {
        if (!r) return null;
        var out = [], seen = {};
        r[0].concat(r[1]).forEach(function (x) {
          var d = x.d, h = x.seat === 'host'; if (seen['c' + x.code] || !d.host || !d.guest) return; seen['c' + x.code] = 1;
          var hw = (d.game || 1) % 2 === 1 ? !!d.hw : !d.hw, mine = (hw ? 1 : -1) * (h ? 1 : -1), toMove = (d.moves || []).length % 2 === 0 ? 1 : -1;
          out.push({ id: 'chess', code: x.code, at: d.at || 0, mine: toMove === mine, vs: knownBy(h ? d.guest : d.host), file: 'chess.html?online=1&room=' + x.code, seat: x.seat });
        });
        r[2].concat(r[3]).forEach(function (x) {
          var d = x.d, me = x.seat === 'host' ? 0 : 1; if (seen['l' + x.code] || !d.host || !d.guest) return; seen['l' + x.code] = 1;
          var answered = !!(d.pr && d.an && d.an.id === d.pr.id), open = !!d.pr && !answered, mine;
          if (d.status === 'joined') mine = me === 0;
          else if (/"phase":"mull"/.test(d.st || '')) { try { var mu = JSON.parse(d.st).mull || {}; mine = !mu[me] || (open && d.pr.seat === me) || (!open && d.owner === me && (answered || mu[1 - me])); } catch (e) { mine = false; } }
          else mine = open ? d.pr.seat === me : d.owner === me;
          out.push({ id: 'lorcana', code: x.code, at: d.at || 0, mine: !!mine, vs: knownBy(me === 0 ? d.guest : d.host), file: 'lorcana-play.html?online=1&room=' + x.code, seat: me });
        });
        // turnRooms: your move when it's your seat's turn, or the computer's turn and you moved last (it's waiting on
        // your device to make its moves)
        (r[4] || []).forEach(function (x) {
          var d = x.d, g = findGameSafe(d.game), seats = d.seats || [], turn = d.turn || [];
          if (!g || d.status !== 'playing' || seen['t' + x.code]) return; seen['t' + x.code] = 1;
          var me = -1; seats.forEach(function (st, i) { if (me < 0 && st && !st.bot && !st.left && st.acct === tag) me = i; });
          if (me < 0) return;
          var mine = turn.indexOf(me) >= 0 || (d.drive === me && turn.some(function (i) { return seats[i] && seats[i].bot; }));
          var others = seats.filter(function (st, i) { return i !== me && st && !st.bot; }).map(function (st) { return knownBy(st); });
          var up = turn.map(function (i) { return seats[i]; }).filter(function (st) { return st && !st.bot; })[0];
          out.push({ id: g.id, code: x.code, at: d.at || 0, mine: !!mine, vs: (mine || !up ? others.join(', ') : knownBy(up)) || 'the computer', file: (g.play || g.id) + '.html?online=1&room=' + x.code, seat: me, tn: 1 });
        });
        out.sort(function (a, b) { return (b.mine - a.mine) || (b.at - a.at); });
        // each table that came back to you goes in Notifications (one line per table, moved up when it's your turn again)
        if (FGHSync.inboxAdd) out.forEach(function (x) { if (x.mine && +x.at) FGHSync.inboxAdd({ id: 'turn:' + x.id + ':' + x.code, k: 'turn', game: x.id, vs: x.vs, file: x.file, at: +x.at }); });
        // (and a table where you have taken your turn since: its notification is read. Tim, 2026-11-14: "if i've taken my
        // turn, mark this notification as read")
        if (FGHSync.inboxRead) FGHSync.inboxRead(out.filter(function (x) { return !x.mine; }).map(function (x) { return 'turn:' + x.id + ':' + x.code; }));
        return out;
      });
    }).catch(function (e) { if (o && o.quick) throw e; return null; });
  }
  // ── Giving up an online game (Tim, 2026-11-28: an online game waits for a player who has gone quiet for as long as
  // it takes, "but even in lorcana, allow an option to surrender by removing the online game from your keep playing
  // options"). netQuit(x) takes one of netTurns' tables and resolves with what giving it up would do: {body: the
  // sentence for the question, go(): give it up, drop(): put away whatever was opened to ask}, or {gone: true} when the
  // table is no longer being played. Chess and Lorcana keep their own tables, so their docs are written here as their
  // own pages write them; a TurnNet table is given up by the game's own page, opened in a frame nobody sees
  // (?kquit=1), with TurnNet's own leave(), so the game's rules for a player leaving (the others win, or the computer
  // takes the seat) are the ones used.
  function nqAnd(n) { return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; }
  function nqWins(names) { return nqAnd(names) + (names.length > 1 ? ' win.' : ' wins.'); }
  function netQuit(x) {
    if (!x || !x.code || !window.FGHSync || !FGHSync.db) return Promise.reject(new Error('Sign in to play online'));
    if (x.id === 'chess') return quitChess(x);
    if (x.id === 'lorcana') return quitLorc(x);
    return quitTurn(x);
  }
  function quitChess(x) {
    return FGHSync.db().then(function (db) {
      var ref = db.collection('chessRooms').doc(x.code);
      return ref.get().then(function (sn) {
        var d = sn.exists ? sn.data() : null, h = x.seat === 'host';
        if (!d || d.status !== 'playing' || !d.host || !d.guest) return { gone: true };
        var other = knownBy(h ? d.guest : d.host), moved = (d.moves || []).length > 0;
        var hw = (d.game || 1) % 2 === 1 ? !!d.hw : !d.hw, mine = (hw ? 1 : -1) * (h ? 1 : -1);
        return {
          body: moved ? 'Removing it from Keep playing ends the game, and ' + nqWins([other]) : 'Removing it from Keep playing closes the table. Nobody has moved yet, so nobody wins.',
          drop: function () {},
          go: function () {
            return db.runTransaction(function (t) {
              return t.get(ref).then(function (s2) {
                var e = s2.exists ? s2.data() : null; if (!e || e.status !== 'playing') return;
                var now = Date.now();
                // (as the game's own Resign writes it, so the other player's page shows "wins by resignation")
                if ((e.moves || []).length) { t.update(ref, { status: 'over', result: { type: 'resign', winner: -mine, by: 'home' }, offer: null, at: now, by: 'home' }); return true; }
                t.update(ref, { status: 'closed', at: now, by: 'home' });
              });
            }).then(function (resigned) { if (resigned) return chessRecord(x); });
          }
        };
      });
    });
  }
  // The game given up from Keep playing is recorded here as the loss it is: Chess's own page, opened in a frame nobody
  // sees (?kquit=1), finds the table over by resignation and records it as it always does (once a device, through its
  // chess_net_done), then the frame goes and the page's notes of the table with it.
  function chessRecord(x) {
    var NK = 'chess_online', NL = 'chess_net_mine', ND = 'chess_net_done';
    function doneN() { var l = []; try { l = JSON.parse(LS.getItem(ND)) || []; } catch (e) {} return Array.isArray(l) ? l.filter(function (k) { return String(k).indexOf(x.code + ':') === 0; }).length : 0; }
    var n0 = doneN(), keepK = lsGet(NK, null);
    return new Promise(function (resolve) {
      var fr = doc.createElement('iframe'), t0 = Date.now(), timer = 0;
      fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('tabindex', '-1'); fr.setAttribute('inert', '');
      fr.style.cssText = 'position:fixed;left:0;top:0;width:' + innerWidth + 'px;height:' + innerHeight + 'px;border:0;opacity:0;pointer-events:none;z-index:-1;';
      var href = x.href || 'games/' + (x.file || 'chess.html?online=1&room=' + x.code);
      fr.src = href + (href.indexOf('?') < 0 ? '?' : '&') + 'kquit=1';
      function end() {
        clearTimeout(timer);
        try { fr.src = 'about:blank'; } catch (e) {} fr.remove();
        try {
          var k = JSON.parse(keepK || 'null');
          if (k && k.code !== x.code) LS.setItem(NK, keepK); else LS.removeItem(NK);
          var l = JSON.parse(LS.getItem(NL) || '[]');
          if (Array.isArray(l)) LS.setItem(NL, JSON.stringify(l.filter(function (y) { return y && y.code !== x.code; })));
        } catch (e) {}
        resolve();
      }
      (function look() { if (doneN() > n0 || Date.now() - t0 > 20000) { setTimeout(end, 300); return; } timer = setTimeout(look, 250); })();
      doc.body.appendChild(fr);
    });
  }
  function quitLorc(x) {
    return FGHSync.db().then(function (db) {
      var ref = db.collection('lorcanaRooms').doc(x.code);
      return ref.get().then(function (sn) {
        var d = sn.exists ? sn.data() : null, me = x.seat === 1 ? 1 : 0;
        if (!d || ['joined', 'playing'].indexOf(d.status) < 0 || !d.host || !d.guest) return { gone: true };
        var other = knownBy(me ? d.host : d.guest), dealt = !!d.st;
        return {
          body: dealt ? 'Removing it from Keep playing ends the game, and ' + nqWins([other]) : 'Removing it from Keep playing closes the table. The cards haven’t been dealt yet, so nobody wins.',
          drop: function () {},
          go: function () {
            return db.runTransaction(function (t) {
              return t.get(ref).then(function (s2) {
                var e = s2.exists ? s2.data() : null; if (!e || ['joined', 'playing'].indexOf(e.status) < 0) return;
                // (w: who won and how; Lorcana's page shows "Tim gave up the game" and records it: how 'gave')
                if (e.st) t.update(ref, { status: 'over', w: { pi: 1 - me, how: 'gave', by: me }, at: Date.now(), by: 'home' });
                else t.update(ref, { status: 'closed', at: Date.now(), by: 'home' });
              });
            });
          }
        };
      });
    });
  }
  function quitTurn(x) {
    return new Promise(function (resolve, reject) {
      var keep = {};   // (what the game's page notes about this device's tables, put back if the question is cancelled)
      ['tn_last_' + x.id, 'tn_mine_' + x.id].forEach(function (k) { keep[k] = lsGet(k, null); });
      var href = x.href || 'games/' + x.file, fr = doc.createElement('iframe'), t0 = Date.now(), done = false, timer = 0;
      fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('tabindex', '-1'); fr.setAttribute('inert', '');
      fr.style.cssText = 'position:fixed;left:0;top:0;width:' + innerWidth + 'px;height:' + innerHeight + 'px;border:0;opacity:0;pointer-events:none;z-index:-1;';
      fr.src = href + (href.indexOf('?') < 0 ? '?' : '&') + 'kquit=1';
      function drop(restore) {
        clearTimeout(timer);
        try { var w = fr.contentWindow; if (w && w.TurnNet && w.TurnNet._t.code) w.TurnNet.away(); } catch (e) {}
        if (restore) Object.keys(keep).forEach(function (k) { try { if (keep[k] == null) LS.removeItem(k); else LS.setItem(k, keep[k]); } catch (e) {} });
        try { fr.src = 'about:blank'; } catch (e) {} fr.remove();
      }
      function fail(m) { if (done) return; done = true; drop(true); reject(new Error(m)); }
      (function look() {
        if (done) return;
        var w = null, tn = null, T = null;
        try { w = fr.contentWindow; tn = w && w.TurnNet; T = tn && tn._t; } catch (e) {}
        if (!T || T.code !== x.code || !T.d || T.seat < 0) {
          if (Date.now() - t0 > 25000) return fail('That table can’t be reached right now. Try again in a moment.');
          timer = setTimeout(look, 250); return;
        }
        done = true;
        var d = T.d, me = T.seat;
        if (d.status !== 'playing') { drop(true); resolve({ gone: true }); return; }
        // what the game's own Leave says (it asks with Kit.confirm: the question is caught here and answered no)
        var note = null, item = (tn.menu() || []).filter(function (m) { return /^Leave/.test(m.label || ''); })[0], kc = w.Kit.confirm;
        w.Kit.confirm = function (t, o) { note = (o && o.body) || ''; return Promise.resolve(false); };
        try { if (item) item.onClick(); } catch (e) {} finally { w.Kit.confirm = kc; }
        var others = d.seats.filter(function (s, i) { return i !== me && s && !s.bot && !s.left; }).map(function (s) { return knownBy(s); });
        var body;
        if (!others.length) body = 'Removing it from Keep playing closes the table.';
        else if (!note || note === 'The game ends and the others win.') body = 'Removing it from Keep playing ends the game, and ' + nqWins(others);
        else if (note === 'The computer takes your seat and the others play on.') body = 'Removing it from Keep playing gives your seat to the computer, and ' + nqAnd(others) + (others.length > 1 ? ' play on.' : ' plays on.');
        else if (/^The game ends\b/.test(note)) body = 'Removing it from Keep playing ends the game' + note.replace(/^The game ends/, '');
        else body = 'Removing it from Keep playing takes you out of the game. ' + note;
        resolve({
          body: body,
          drop: function () { drop(true); },
          go: function () {
            // (TurnNet's leave says "Tim left the game"; given up from Keep playing, it says "Tim gave up the game")
            var real = tn._store(), seatName = d.seats[me] && d.seats[me].name;
            w.__tnStore = Object.assign({}, real, { tx: function (code, fn) {
              return real.tx(code, function (dd) {
                var p = fn(dd);
                if (p && p.result && p.result.left === me && typeof p.result.text === 'string') p.result.text = p.result.text.replace(/ left the game$/, ' gave up the game');
                return p;
              });
            } });
            return Promise.resolve(tn.leave(true)).then(function () { return real.get(x.code); }).then(function (e) {
              drop(false);
              var s = e && e.seats && e.seats[me];
              if (e && e.status === 'playing' && s && !s.left && !s.bot && s.name === seatName) throw new Error('The table didn’t take the change. Try again in a moment.');
            }, function (err) { drop(false); throw err; });
          }
        });
      })();
      doc.body.appendChild(fr);
    });
  }
  // Notification settings (menu > Notifications): the banner, its sound and buzz, the count on the app's icon
  function nPref(k) { return lsGet(k, '1') !== '0'; }
  function notifyStatus() { var b = nPref('gn_turn_ban'), c = nPref('gn_turn_badge'); return b && c ? 'On' : b ? 'Banner only' : c ? 'Icon count only' : 'Off'; }
  function standaloneApp() { return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); }
  // The app's icon carries the count of games waiting on your move (an installed app; iPhone and iPad show it only
  // once notifications are allowed, asked the first time you tap through to an online game)
  function turnBadge(list) {
    if (!list) return;
    var n = nPref('gn_turn_badge') ? list.filter(function (x) { return x.mine; }).length : 0;
    try { if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n).catch(function () {}); else navigator.clearAppBadge().catch(function () {}); } } catch (e) {}
  }
  function badgeAsk() {
    if (!standaloneApp() || !nPref('gn_turn_badge') || !window.Notification || Notification.permission !== 'default' || lsGet('badge_asked_dev', '')) return Promise.resolve();
    try { LS.setItem('badge_asked_dev', '1'); } catch (e) {}
    var asked;
    try { asked = Notification.requestPermission(); } catch (e) { return Promise.resolve(); }
    // (the answer, or on after a few seconds either way)
    return Promise.race([Promise.resolve(asked).catch(function () {}), new Promise(function (ok) { setTimeout(ok, 8000); })]);
  }
  // The settings sheet: what the banner looks like, then a switch for each part
  function notifySheet() {
    sfx('pop');
    var pin = window.FGHSync && FGHSync.isPin && FGHSync.isPin();
    var demo = el('div', { class: 'k-note k-turnban k-tb-demo', 'aria-hidden': 'true' }, [
      el('span', { class: 'ic', html: window.GameIcon ? GameIcon('chess') : '' }),
      el('span', { class: 'grow' }, [el('span', { class: 'yt', html: '<i></i>Your turn' }), el('b', { text: 'Chess' })]),
      el('span', { class: 'go' }, [el('span', { html: icon('play') })])]);
    var list = el('div', { class: 'k-list' });
    function sw(ic, label, sub, key, after) {
      var subEl = el('small', { text: sub || '' });
      var b = el('button', { type: 'button', class: 'tg', role: 'switch', 'aria-checked': String(nPref(key)) },
        [el('span', { class: 'ic', html: icon(ic) }), el('span', { class: 'lbl' }, [el('span', { text: label }), subEl]), el('i', { class: 'sw' })]);
      b.onclick = function () { var on = !nPref(key); lsSet(key, on ? '1' : '0'); b.setAttribute('aria-checked', String(on)); haptic('light'); sfx('tap'); if (after) after(on, subEl); };
      list.appendChild(b); return subEl;
    }
    sw('bell', 'Your turn banner', 'Pops in when a move comes back to you in another game', 'gn_turn_ban', function (on) { demo.classList.toggle('off', !on); });
    sw('sound', 'Sound and buzz', 'A pop and a tap when the banner comes in', 'gn_turn_ban_snd');
    // the count needs the app on the Home Screen, and on iPhone and iPad notifications allowed
    function badgeNote() {
      if (!nPref('gn_turn_badge')) return 'The number of games waiting on your move';
      if (!standaloneApp()) return 'Shows once Game Night is on your Home Screen';
      if (!window.Notification) return 'On';
      return Notification.permission === 'granted' ? 'On' : Notification.permission === 'denied' ? 'Turned off for Game Night in Settings, under Notifications' : 'Tap to allow it';
    }
    var bn = sw('badge', 'Count on the app icon', '', 'gn_turn_badge', function (on, subEl) {
      if (!on) { try { if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {}); } catch (e) {} subEl.textContent = badgeNote(); return; }
      try { LS.removeItem('badge_asked_dev'); } catch (e) {}
      badgeAsk().then(function () { subEl.textContent = badgeNote(); netTurns().then(turnBadge); });
    });
    bn.textContent = badgeNote();
    if (!pin) list.appendChild(el('p', { class: 'k-tb-note', text: 'These are for online games, so they work once you’re signed in with your PIN.' }));
    if (!nPref('gn_turn_ban')) demo.classList.add('off');
    sheet({ title: 'Notifications', node: el('div', { class: 'k-tb-set' }, [demo, list]), actions: [{ label: 'Done', cls: 'btn-soft' }] });
  }
  // ── Notifications: everything that came in lately (your turns, link requests and answers, games to review, a
  // child's answer), newest first, so a banner that went by too fast can still be found. Opened from the bell on the
  // home screen, the profile menu and every game's menu. Kept on this device (sync.js inboxAdd).
  function inboxList() { return window.FGHSync && FGHSync.inboxList ? FGHSync.inboxList() : []; }
  function inboxSeen() { return +lsGet('gn_inbox_seen_dev', '0') || 0; }
  function inboxNew() { var t = inboxSeen(); return inboxList().filter(function (x) { return (x.t || 0) > t && !x.read; }).length; }
  function inboxAgo(ts) {
    var d = Date.now() - ts, m = Math.round(d / 60000);
    if (m < 1) return 'Now';
    if (m < 60) return m + ' min';
    if (m < 60 * 20) return Math.round(m / 60) + ' hr';
    var a = new Date(ts), b = new Date(), day = 86400000;
    var days = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / day);
    if (days <= 0) return Math.round(m / 60) + ' hr';
    if (days === 1) return 'Yesterday';
    if (days < 7) return a.toLocaleDateString([], { weekday: 'short' });
    return a.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  function inboxWhen(ts) {
    var a = new Date(ts), b = new Date();
    var days = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
    return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : days < 7 ? 'This week' : 'Earlier';
  }
  // what a line says and does: [picture, title, detail, action or null]
  function inboxLine(x) {
    var nm = x.name || 'Someone', g = x.game ? findGameSafe(x.game) : null, pend, reqs;
    function face(badge, tone) { return el('span', { class: 'k-ib-face' }, [avEl(nm, null, 'var(--surface-3)'), el('i', { class: 'k-ib-badge ' + (tone || ''), html: icon(badge) })]); }
    function gicon(id) { return el('span', { class: 'ic gic k-ib-gic', html: window.GameIcon ? GameIcon(id) : icon('gamepad') }); }
    if (x.k === 'turn') {
      return [gicon(x.game), 'Your turn in ' + (g ? g.name : 'a game'), x.vs ? 'With ' + x.vs : '', function () {
        badgeAsk().then(function () { location.href = rootPath() + 'games/' + x.file; });
      }];
    }
    if (x.k === 'req') {
      reqs = linkReqs(); var open = reqs.some(function (r) { return r.id === x.rid; });
      return [face('link', 'gold'), nm + ' wants to link with you', open ? 'Tap to accept or decline' : 'Answered', open ? function () { requestSheet(x.rid); } : null];
    }
    if (x.k === 'acc') return [face('check', 'green'), nm + ' accepted your link', 'You’re linked', null];
    if (x.k === 'deny') return [face('close', 'red'), nm + ' declined your link', 'You’re not linked', null];
    if (x.k === 'pend') {
      var gid = String(x.key || '').replace(/^gh_/, ''), pg = findGameSafe(gid);
      pend = window.FGHSync && FGHSync.linkPending ? FGHSync.linkPending() : [];
      var still = pend.some(function (p) { return 'pend:' + p.id === x.id; });
      return [pg ? gicon(pg.id) : face('inbox'), nm + ' added a game with you', (pg ? pg.name : 'A game') + (still ? ', waiting for your OK' : ''), still ? function () { reviewSheet(); } : null];
    }
    if (x.k === 'pct') return [el('span', { class: 'k-ib-face' }, [avEl(nm, null, 'var(--surface-3)'), el('i', { class: 'k-ib-badge ' + (x.cut ? 'red' : 'gold'), html: icon(x.cut ? 'lock' : 'clock') })]),
      x.cut ? nm + ' turned games off' : nm + ' set a game timer', x.cut ? 'Until a parent unlocks them' : x.mins ? minsText(x.mins * 60) + ' to play' : '', null];
    if (x.k === 'ai') return [face('key', 'gold'), nm + ' is asking for an OK', window.AIPass && !AIPass.asking(x.id) ? 'Answered' : x.what === 'board' ? 'Read a board' : x.what === 'spell' ? 'Hear spelling' : 'Make flashcards', window.AIPass && AIPass.asking(x.id) ? function () { AIPass.manage(); } : null];
    if (x.k === 'kid') return [face(x.yes ? 'shield' : 'close', x.yes ? 'green' : 'red'), x.yes ? nm + ' accepted' : nm + ' said no', x.yes ? 'You’re their parent here' : 'To parent controls', null];
    return null;
  }
  function inboxSheet() {
    sfx('pop');
    var seen = inboxSeen(), all = inboxList();
    lsSet('gn_inbox_seen_dev', String(Date.now()));
    try { window.dispatchEvent(new Event('fghinbox')); } catch (e) {}
    var box = el('div', { class: 'k-list k-ib' }), grp = null, last = '', s;
    all.forEach(function (x) {
      var L = inboxLine(x); if (!L) return;
      var w = inboxWhen(x.at || x.t || 0);
      if (w !== last) { last = w; grp = el('div', { class: 'k-grp' }, [el('h3', { text: w })]); box.appendChild(grp); }
      var row = el(L[3] ? 'button' : 'div', { class: 'k-ib-row' + ((x.t || 0) > seen && !x.read ? ' new' : '') + (L[3] ? '' : ' still'), type: L[3] ? 'button' : null }, [
        L[0], el('span', { class: 'grow' }, [el('b', { text: L[1] })].concat(L[2] ? [el('small', { text: L[2] })] : [])),
        el('span', { class: 'k-ib-ago', text: inboxAgo(x.at || x.t) })]);
      if (L[3]) row.onclick = function () { sfx('tap'); s.close(); setTimeout(L[3], 250); };
      grp.appendChild(row);
    });
    if (!box.firstChild) box.appendChild(el('div', { class: 'k-ib-empty' }, [el('span', { class: 'k-ib-bell', html: icon('bell') }), el('b', { text: 'Nothing yet' }),
      el('p', { class: 'muted', text: window.FGHSync && FGHSync.isPin && FGHSync.isPin() ? 'When it’s your move online, or someone links with you, it shows up here.' : 'Sign in to get your turns and link requests here.' })]));
    s = sheet({ title: 'Notifications', node: box, actions: [{ label: 'Settings', cls: 'btn-ghost', keep: true, onClick: function () { s.close(); setTimeout(notifySheet, 250); } }, { label: 'Done', cls: 'btn-soft' }] });
  }
  // the moves already told about (on this device): a table's turn is news once
  function turnsSeen() { try { return JSON.parse(lsGet('turns_seen_dev', '{}')) || {}; } catch (e) { return {}; } }
  function turnsMark(list) {
    var s = turnsSeen(), now = Date.now();
    (list || []).forEach(function (x) { if (x.mine) s[x.id + ':' + x.code] = x.at || now; });
    var keys = Object.keys(s); if (keys.length > 80) keys.sort(function (a, b) { return s[a] - s[b]; }).slice(0, keys.length - 80).forEach(function (k) { delete s[k]; });
    try { LS.setItem('turns_seen_dev', JSON.stringify(s)); } catch (e) {}
  }
  // On a game page: check now and then while the page is up; a table that came back to you drops the banner
  var TW = { t: 0, at: 0, el: null, hide: 0 };
  function turnWatch() {
    if (TW.on || !game || !/\/games\//.test(location.pathname)) return; TW.on = 1;
    function check() {
      if (doc.visibilityState !== 'visible' || Date.now() - TW.at < 45000) return;
      TW.at = Date.now();
      netTurns().then(function (list) {
        if (!list) return;
        // (never for the table you're at: you'd see the move right there. The same game against the computer, or
        // another table of it, still hears about it)
        var seen = turnsSeen(), at = atTable();
        var fresh = list.filter(function (x) { return x.mine && x.at && seen[x.id + ':' + x.code] !== x.at && x.code !== at; });
        turnsMark(list); turnBadge(list);
        if (fresh.length && nPref('gn_turn_ban')) turnBanner(fresh[0], fresh.length - 1);
      });
    }
    setTimeout(check, 4000);
    setInterval(check, 60000);
    doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'visible') setTimeout(check, 800); });
  }
  // The online table this page is at, if any: TurnNet games know theirs; Chess and Lorcana say through window.onlineTable
  function atTable() {
    try {
      if (window.TurnNet && TurnNet._t && TurnNet._t.code) return TurnNet._t.code;
      if (window.Online && Online.current && Online.current()) return Online.current();
      if (typeof window.onlineTable === 'function') return window.onlineTable() || null;
    } catch (e) {}
    return null;
  }
  // The code copied: the place that was tapped says so where the finger is (a check and "Copied" in the pill or the
  // menu's row for a moment), rather than a sentence at the foot of the screen
  function copyCode(c, at) {
    try { navigator.clipboard.writeText(c).catch(function () {}); } catch (e) {}
    haptic('light'); sfx('tap');
    if (at) { at.classList.add('k-copied'); clearTimeout(at._cpT); at._cpT = setTimeout(function () { at.classList.remove('k-copied'); }, 1600); }
    else toast('Copied the table code, ' + c + '.');
  }
  // the code as four letter tiles, the way it is read out to a friend
  function codeTiles(c) { return el('span', { class: 'k-codet', 'aria-hidden': 'true' }, String(c).split('').map(function (ch) { return el('i', { text: ch }); })); }
  // Every online game has its table's code in the menu (above). A game people can join after it has started (Kit.init's
  // codeBar: Apples to Apples, Mind Meld, Trivia) also keeps it in the game bar while you're at the table (Tim,
  // 2026-11-28), so a friend arriving late can be told it at a glance. A tap copies it: the pill turns green with a
  // check for a moment.
  function codePill() {
    if (!gbarEl || codePill.on) return; codePill.on = 1;
    var b = el('b'), pill = el('button', { class: 'k-code', type: 'button', hidden: true, onclick: function () { if (pill.dataset.c) copyCode(pill.dataset.c, pill); } },
      [el('small', { class: 'k-code-l' }, [el('span', { class: 'a', text: 'Table' }), el('span', { class: 'b', html: icon('check') + 'Copied' })]), b]);
    var rb = gbarEl.querySelector('.k-rules') || gbarEl.querySelector('.icon-btn:last-child');
    gbarEl.insertBefore(pill, rb);
    function tick() {
      var c = atTable(); c = c ? String(c).toUpperCase() : '';
      if (c === (pill.dataset.c || '')) return;
      pill.dataset.c = c; pill.hidden = !c; b.textContent = c;
      pill.setAttribute('aria-label', c ? 'Table code ' + c + ', tap to copy' : 'Table code');
      requestAnimationFrame(fitBar);
    }
    tick(); setInterval(tick, 1500);
  }
  // ── Who is away from an online table ──
  // (Tim, 2026-11-28, of the first drop notices: "i need everything to be amazingly and thoughtfully designed". A
  // dropped device was a sentence at the foot of the screen that went away, and the table showed nothing after it.)
  // Kit.away(list) keeps a mark in the game bar for as long as anyone is away: each one's avatar, faded, with a badge
  // that shows what happens to their seat (the computer's face: it plays for them; a pause: they sit out; a clock: the
  // game waits for them). A tap tells it in sentences. list: [{name, color, kind: 'cover' | 'auto' | 'out' | 'wait',
  // since (ms), up (their turn now), leave (ms: they leave the table after so long away), line (the sentence, in place
  // of the kit's)}], or [] when nobody is away. Kit.awayNote({name, color, kind: ... | 'back' | 'gone' | 'me', title,
  // line, say}) is the moment it happens: a banner from the top with the same face and badge (say: the whole sentence,
  // for a screen reader).
  function awAgo(t) {
    var s = Math.max(0, Date.now() - (t || Date.now())) / 1000;
    if (s < 60) return 'just now';
    var m = Math.round(s / 60); if (m < 60) return m === 1 ? 'a minute ago' : m + ' minutes ago';
    var h = Math.round(m / 60); return h === 1 ? 'an hour ago' : h + ' hours ago';
  }
  function awMins(ms) { var m = Math.round(ms / 60000); return m === 1 ? 'a minute' : m + ' minutes'; }
  function awBadge(kind) {
    return el('i', { class: 'k-awb ' + kind, html: icon(kind === 'cover' || kind === 'auto' ? 'bot' : kind === 'out' ? 'pause' : kind === 'back' || kind === 'me' ? 'check' : kind === 'gone' ? 'logout' : 'clock') });
  }
  function awFace(x, cls) {
    return el('span', { class: 'k-awav k-aw-' + x.kind + (cls ? ' ' + cls : '') }, [avEl(x.name || '?', null, x.color || playerColor(0)), awBadge(x.kind)]);
  }
  // A seat's own avatar on the table (a game's plate) while that person is away: dimmed, with the same badge as the bar's
  // mark at its lower right. Returns the avatar, so a game can wrap the one it builds: Kit.awaySeat(el(...), net.dropOf(i))
  // Kit.awaySeat(avatar, net, seat): the table's own avatar for that seat follows net.dropOf(seat) from then on (TurnNet
  // calls Kit.awaySeat.refresh() whenever someone drops out or comes back, without the game drawing its table again).
  var awNet = null;
  function awaySeat(av, net, seat) {
    if (!av) return av;
    if (net && typeof net === 'object') { if (!net.dropOf) return av; awNet = net; av.setAttribute('data-k-aws', (typeof seat === 'string' ? 'n:' : '') + seat); awSeatPaint(av, net.dropOf(seat)); }
    else awSeatPaint(av, net);
    return av;
  }
  function awSeatPaint(av, kind) {
    var same = (av.getAttribute('data-k-awk') || '') === (kind || '');
    if (same && (!kind || av.querySelector(':scope > .k-awb') && av.classList.contains(av.classList.contains('avatar') ? 'k-awd' : 'k-awp'))) return;   // (a plate a game redraws in place may have lost its class or badge)
    av.setAttribute('data-k-awk', kind || '');
    // (an avatar takes the badge at its lower right and is dimmed; anything else, a game's plate, takes it at its
    // upper left corner, half off, so nothing inside the plate moves)
    var plate = !av.classList.contains('avatar'), cls = plate ? 'k-awp' : 'k-awd';
    av.classList.remove(cls); var old = av.querySelector(':scope > .k-awb'); if (old) old.remove();
    if (!kind) { av.removeAttribute('title'); return; }
    // (a plate placed by its own rules keeps its place; one in the flow becomes the badge's frame. Looked at once the
    // plate is on the page, since a plate just made has no style yet)
    if (plate) (function pos() { if (!av.isConnected) { requestAnimationFrame(function () { if (av.isConnected) pos(); }); return; } if (getComputedStyle(av).position === 'static') av.style.position = 'relative'; })();
    av.classList.add(cls); av.appendChild(awBadge(kind));
    av.title = kind === 'cover' ? 'The computer plays this seat until its player is back' : kind === 'auto' ? 'Away: checks or folds until back' : kind === 'wait' ? 'Not at the table right now' : 'Away from the table: sitting out';
  }
  // A game whose plate is a name over a score (the kit's .score plates, and the like) needs no wiring: the plate whose
  // name (.nm) is an away person's takes the badge too, found again on every refresh (TurnNet's seats, and after each
  // move it draws).
  var AW_PLATES = '.score, .pchip, .mtag, .pc, .pk-seat, .pl, .plate, .pbar, .cseat .tag, .so-op';
  awaySeat.refresh = function (net) {
    if (net && net.dropOf) awNet = net;
    if (!awNet) return;
    var seats = []; try { seats = awNet.seats || []; } catch (e) {}
    var away = {}; seats.forEach(function (s) { if (s && !s.bot && !s.me) { var kd = awNet.dropOf(s.name); if (kd) away[s.name] = kd; } });
    Array.prototype.forEach.call(doc.querySelectorAll('.nm, .pk-nm'), function (n) {
      if (n.closest('.gbar, .k-sheet, .k-note, .k-win, .tn-chips, .cz-net, [data-k-aws]')) return;
      var nm = (n.textContent || '').trim(); if (!away[nm]) return;
      var host = n.closest(AW_PLATES) || n; if (host.hasAttribute('data-k-aws') || host.querySelector('[data-k-aws]')) return;   // (a plate whose avatar the game marks itself)
      host.setAttribute('data-k-aws', 'n:' + nm);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-k-aws]'), function (av) { var a = av.getAttribute('data-k-aws'); awSeatPaint(av, awNet.dropOf ? awNet.dropOf(a.indexOf('n:') === 0 ? a.slice(2) : +a) : null); });
  };
  var AW_SHORT = { cover: 'The computer plays', auto: 'Checks or folds', out: 'Sitting out', wait: 'Away' };
  function awLine(x) {
    if (x.line) return x.line;
    var n = x.name, ago = awAgo(x.since);
    if (x.kind === 'cover') return n + '’s device dropped out ' + ago + '. The computer plays for ' + n + ' until ' + n + ' is back.';
    if (x.kind === 'out') return n + '’s device dropped out ' + ago + ', so ' + n + ' sits out and ' + n + '’s money stays as it is. ' + n + ' is dealt back in as soon as ' + n + ' is back.' +
      (x.leave ? ' After ' + awMins(x.leave) + ' away, ' + n + ' leaves the table.' : '');
    return n + ' isn’t at the table right now. ' + (x.up ? 'The game waits for ' + n + '’s move, however long it takes.' : 'When it’s ' + n + '’s turn, the game waits for ' + n + '.');
  }
  var awEl = null, awList = [];
  function away(list) {
    awList = (list || []).filter(function (x) { return x && x.name; });
    if (!gbarEl || SNAP_MODE || QUIT) return;
    if (!awEl) {
      awEl = el('button', { class: 'k-aw', type: 'button', hidden: true, onclick: function () { sfx('tap'); awaySheet(); } });
      gbarEl.insertBefore(awEl, gbarEl.querySelector('.k-code') || gbarEl.querySelector('.k-rules') || gbarEl.querySelector('.icon-btn:last-child'));
    }
    var sig = JSON.stringify(awList.map(function (x) { return [x.name, x.kind, x.color, !!x.up]; }));
    if (sig === awEl._sig) return; awEl._sig = sig;
    awEl.textContent = ''; awEl.hidden = !awList.length;
    awEl.className = 'k-aw' + (awList.length === 1 ? ' one' : '') + (awList.some(function (x) { return x.up && x.kind === 'wait'; }) ? ' up' : '');
    if (awList.length) {
      var shown = awList.slice(0, 3);
      awEl.appendChild(el('span', { class: 'k-aw-st' }, shown.map(function (x) { return awFace(x); }).concat(awList.length > 3 ? [el('span', { class: 'k-aw-more', text: '+' + (awList.length - 3) })] : [])));
      if (awList.length === 1) awEl.appendChild(el('span', { class: 'k-aw-t' }, [el('b', { text: awList[0].name }), el('small', { text: AW_SHORT[awList[0].kind] || 'Away' })]));
      awEl.setAttribute('aria-label', awList.map(function (x) { return x.name + ' is away'; }).join(', ') + '. Tap to see more.');
    }
    requestAnimationFrame(fitBar);
  }
  function awaySheet() {
    if (!awList.length) return;
    var one = awList.length === 1;
    sheet({ title: one ? awList[0].name + ' is away from the table' : 'Away from the table', node: el('div', { class: 'k-awl' }, awList.map(function (x) {
      return el('div', { class: 'k-awr' }, [awFace(x, 'lg'), el('div', { class: 'k-awr-t' }, [one ? null : el('b', { text: x.name }), el('p', { text: awLine(x) })])]);
    })), actions: [{ label: 'OK', cls: 'btn-ghost' }] });
  }
  var awNoteEl = null, awNoteT = 0;
  function awayNote(x) {
    if (SNAP_MODE || QUIT || !x) return;
    if (awNoteEl) awNoteEl.remove();
    var b = el('button', { type: 'button', class: 'k-note k-awn k-awn-' + x.kind, role: 'status', 'aria-label': x.say || ((x.title || '') + '. ' + (x.line || '')) }, [
      awFace(x, 'md'),
      el('span', { class: 'grow' }, [el('b', { text: x.title }), x.line ? el('small', { text: x.line }) : null])
    ]);
    awNoteEl = b;
    function hide() { b.classList.remove('show'); setTimeout(function () { b.remove(); if (awNoteEl === b) awNoteEl = null; }, 450); }
    b.addEventListener('click', hide);
    doc.body.appendChild(b);
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('show'); }); });
    haptic(x.kind === 'back' || x.kind === 'me' ? 'success' : 'light');
    clearTimeout(awNoteT); awNoteT = setTimeout(hide, x.ms || 5200);
  }
  // The banner: the game's icon, whose move it is, and a Play button; tap it to go, swipe it up (or wait) to let it be
  function turnBanner(x, more, o) {
    var g = findGameSafe(x.id); if (!g) return;
    if (TW.el) TW.el.remove();
    clearTimeout(TW.hide);
    var href = (/\/games\//.test(location.pathname) ? '' : 'games/') + x.file;
    var b = el('div', { class: 'k-note k-turnban', role: 'status', 'aria-label': 'Your turn in ' + g.name }, [
      el('span', { class: 'ic', html: window.GameIcon ? GameIcon(g.id) : '' }),
      el('span', { class: 'grow' }, [
        el('span', { class: 'yt', html: '<i></i>Your turn' }),
        el('b', { text: g.name })].concat(more > 0 ? [el('small', { text: more + ' more waiting' })] : [])),
      el('button', { type: 'button', class: 'go', 'aria-label': 'Play ' + g.name }, [el('span', { html: icon('play') })])
    ]);
    function close() { clearTimeout(TW.hide); if (!b.isConnected) return; b.style.transform = ''; b.classList.remove('show'); setTimeout(function () { b.remove(); }, 520); if (TW.el === b) TW.el = null; }
    // only the play button goes to the game; a tap anywhere else, or a swipe up or to either side, puts it away
    var x0 = null, y0 = null, moved = false;
    b.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; moved = false; b.style.transition = 'none'; }, { passive: true });
    b.addEventListener('touchmove', function (e) {
      if (y0 == null) return;
      var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
      if (!moved && Math.abs(dx) < 6 && dy > -6) return;
      moved = true;
      b.style.transform = Math.abs(dx) > Math.abs(dy) ? 'translate(calc(-50% + ' + dx + 'px),0)' : 'translate(-50%,' + Math.min(0, dy) + 'px)';
      b.style.opacity = String(Math.max(0.3, 1 - Math.max(Math.abs(dx), -dy) / 260));
    }, { passive: true });
    b.addEventListener('touchend', function (e) {
      b.style.transition = '';
      if (moved) {
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) { b.style.transition = 'transform .25s ease-in, opacity .25s'; b.style.transform = 'translate(calc(-50% + ' + (dx > 0 ? '100vw' : '-100vw') + '),0)'; b.style.opacity = '0'; clearTimeout(TW.hide); setTimeout(function () { b.remove(); if (TW.el === b) TW.el = null; }, 260); }
        else if (dy < -30) { b.style.opacity = ''; close(); }
        else { b.style.transform = ''; b.style.opacity = ''; }
      }
      x0 = y0 = null;
    });
    b.addEventListener('click', function (e) {
      if (moved) return;
      if (e.target.closest && e.target.closest('.go')) { haptic('light'); sfx('pop'); close(); badgeAsk().then(function () { location.href = href; }); }
      else { sfx('tap', 0.5); close(); }
    });
    doc.body.appendChild(b); TW.el = b;
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('show'); }); });
    if (nPref('gn_turn_ban_snd') && !(o && o.quiet)) { sfx('pop'); haptic('medium'); }
    TW.hide = setTimeout(close, (o && o.ms) || 4000);   // (about as long as a phone's own banner stays up)
  }

  // ── Favorites (same storage the home screen and sync use) ─────────────────
  function favHref() { return game ? 'games/' + (game.play || game.id) + '.html' : ''; }
  function favs() { try { var a = JSON.parse(lsGet('fav_games', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function isFav() { return favs().indexOf(favHref()) >= 0; }
  function toggleFav() {
    var a = favs(), h = favHref(), i = a.indexOf(h);
    if (i >= 0) a.splice(i, 1); else a.push(h);
    lsSet('fav_games', JSON.stringify(a)); lsSet('fav_games_updated_at', String(Date.now()));
    try { if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite('fav_games'); } catch (e) {}
    return i < 0;
  }

  // ── Game bar ──────────────────────────────────────────────────────────────
  var opts = {};
  // Opened from the Daily puzzles list (its link, or ?daily=1): win screens offer the way back to that list
  function fromDaily() {
    if (/[?&]daily=1/.test(location.search)) return true;
    try { return sessionStorage.getItem('fgh_from_daily') === '1'; } catch (e) { return false; }
  }
  function toDaily() {
    sfx('tap');
    try { sessionStorage.setItem('fgh_open_daily', '1'); } catch (e) {}
    var ref = doc.referrer;
    try { var u = new URL(ref); if (u.origin === location.origin && /^\/(index\.html)?$/.test(u.pathname) && history.length > 1) { history.back(); return; } } catch (e) {}
    location.href = '../index.html#daily';
  }
  function goHome() {
    sfx('tap');
    // A game can take over the bar's back button for a screen of its own (Kit.onBack returns true when it handled it)
    try { if (window.Kit && typeof Kit.onBack === 'function' && Kit.onBack() === true) return; } catch (e) {}
    var ref = doc.referrer;
    try {
      var u = new URL(ref);
      if (u.origin === location.origin && /^\/(index\.html)?$/.test(u.pathname) && history.length > 1) { history.back(); return; }
    } catch (e) {}
    location.href = '../index.html';
  }
  // (a game with its own guide, opts.guide, opens that from the ? button and the menu; Kit.rules() is still the sheet)
  function help() { if (typeof opts.guide === 'function') opts.guide(); else rules(); }
  // Demo and rules, joined, at the head of a game's start screen and of its sheet on the home screen (Tim, 2026-12-30:
  // "games all shoild have demo/rules options"). The demo half glows until the demo has been watched, for a game never played.
  function helpPair(g, onRules, onDemo, fresh) {
    if (DEMO) return null;
    var box = el('span', { class: 'k-hp' });
    if (g && hasDemo(g)) box.appendChild(el('button', { type: 'button', class: 'k-hp-d' + (fresh && !demoSeen(g.id) ? ' new' : ''), 'aria-label': 'Watch a demo of ' + g.name, title: 'Watch a demo', html: icon('demo'), onclick: function () { sfx('pop'); haptic('light'); (onDemo || demo)(); } }));
    if (onRules) box.appendChild(el('button', { type: 'button', 'aria-label': 'How to play' + (g ? ' ' + g.name : ''), title: 'How to play', html: icon('book'), onclick: function () { sfx('pop'); haptic('light'); onRules(); } }));
    return box.firstChild ? box : null;
  }
  function rulesText() { try { return typeof opts.rules === 'function' ? opts.rules() : opts.rules || ''; } catch (e) { return ''; } }
  // the home screen's sheet asks a game's page, in its frame, for its rules (kitSheet 'rules?'), or opens the page just
  // for them (&rules=1: a game with no setup)
  function rulesOut() {
    // (css: the page's own rules for the classes its rules use, which the home screen doesn't have)
    var say = function () {
      var h = rulesText(), css = '', cl = {};
      (h.match(/class="[^"]+"/g) || []).forEach(function (m) { m.slice(7, -1).split(/\s+/).forEach(function (c) { if (c) cl['.' + c] = 1; }); });
      cl = Object.keys(cl);
      if (cl.length) [].forEach.call(doc.styleSheets, function (ss) {
        try { if (!ss.ownerNode || ss.ownerNode.tagName !== 'STYLE') return; [].forEach.call(ss.cssRules, function (r) { if (r.selectorText && cl.some(function (c) { return r.selectorText.indexOf(c) >= 0; })) css += r.cssText; }); } catch (e) {}
      });
      try { parent.postMessage({ kitSheet: 'rules', html: h, css: css, page: pageKey() }, location.origin); } catch (e) {}
    };
    window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.kitSheet === 'rules?') say(); });
    if (/[?&]rules=1(&|$)/.test(location.search)) say();
  }
  function rules() {
    if (!opts.rules) return;
    sfx('pop');
    // Every game with a demo offers it at the head of How to play (Tim, 2026-11-28: "make all demos available in the
    // how to play in-game pages"); not inside a demo itself
    var withDemo = !DEMO && (opts.demo || hasDemo(game));
    var dm = withDemo ? '<button type="button" class="k-rules-demo">' + icon('demo') + '<span><b>Watch a demo</b><small>See a game played on this table, step by step</small></span>' + icon('right') + '</button>' : '';
    var sh = sheet({ title: 'How to play', html: dm + '<div class="rules">' + (typeof opts.rules === 'function' ? opts.rules() : opts.rules) + '</div>', actions: [{ label: 'Got it', primary: true }] });
    var db = withDemo && document.querySelector('.k-rules-demo');
    if (db) db.addEventListener('click', function () { sfx('tap'); haptic('light'); var sc = db.closest('.k-scrim'); if (sh && sh.close) sh.close(); else if (sc) sc.remove(); demo(); });
  }
  // Theme picker: a swatch per theme, tap to switch at once
  // ── Offline: save everything on this device before a flight ─────────────────────────────────────────────
  // The service worker does the saving (see "Ready for offline" there) and reports progress over a message port.
  function swAsk(msg, onMsg) {
    return new Promise(function (ok, no) {
      var sw = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (!sw || !window.MessageChannel) return no(new Error('nosw'));
      var ch = new MessageChannel();
      ch.port1.onmessage = function (e) { var d = e.data || {}; if (d.error) no(new Error(d.error)); else if (d.n != null && !d.done && onMsg) onMsg(d); else ok(d); };
      sw.postMessage(msg, [ch.port2]);
    });
  }
  function mb(b) { return b >= 1e6 ? Math.round(b / 1e6) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB'; }
  function offDate(t) { return new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' }); }
  function offlineTag() { var t = +lsGet('fgh_offline_at', '0'); return t ? 'Saved ' + offDate(t) : 'Save everything for a flight'; }
  function offlineSheet() {
    sfx('pop');
    var ring = el('div', { class: 'k-off-ring', html: icon('plane') });
    var head = el('b', { text: 'Checking…' }), sub = el('small', { text: '' });
    var bar = el('i'), barBox = el('div', { class: 'k-off-bar' }, [bar]); barBox.hidden = true;
    function li(ic, t) { return el('li', {}, [el('span', { html: icon(ic) }), el('span', { text: t })]); }
    var body = el('div', { class: 'k-off' }, [
      el('div', { class: 'k-off-top' }, [ring, el('div', { class: 'k-off-st' }, [head, sub])]), barBox,
      el('div', { class: 'k-off-cols' }, [
        el('div', {}, [el('h3', { text: 'Works offline' }), el('ul', { class: 'k-off-ok' }, [
          li('check', 'Every game against the computer or pass-and-play'), li('check', 'Arcade, casino, puzzles and dailies'),
          li('check', 'Crosswords, baseball stats, Axis & Allies marches'), li('check', 'Console games on this device'), li('check', 'Scores and history (they sync when you’re back)')])]),
        el('div', {}, [el('h3', { text: 'Needs internet' }), el('ul', { class: 'k-off-no' }, [
          li('cloud', 'Online play and open tables'), li('cloud', 'Signing in and syncing'),
          li('cloud', 'Spotify controls (play your downloads in the Spotify app)'), li('cloud', 'Lorcana cards you haven’t seen yet, mini golf course search')])])
      ])
    ]);
    var s, busy = false, go;
    function show(r) {
      var m = r && r.meta, cur = m && m.version === r.version;
      ring.classList.toggle('ok', !!cur); ring.innerHTML = icon(cur ? 'check' : 'plane');
      if (m) lsSet('fgh_offline_at', String(m.at));
      head.textContent = !m ? 'Not saved yet' : cur ? 'Ready for offline' : 'Saved before the latest update';
      // (each fact on a line of its own)
      var said = !m ? ['Saves about ' + mb(45e6) + ' on this device'] : ['Saved ' + offDate(m.at) + ', ' + mb(m.bytes)];
      if (m && !cur) said.push('Save again to top it up.');
      if (m && m.failed) said.push(m.failed + ' files didn’t save.');
      if (!navigator.onLine) said.push('Connect to the internet to save.');
      facts(sub, said.join(' \u00b7 '));
      go.textContent = !m ? 'Save everything' : cur ? 'Save again' : 'Top up';
      go.disabled = !navigator.onLine;
    }
    function run() {
      if (busy) return; busy = true; go.disabled = true; go.textContent = 'Saving…';
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
      barBox.hidden = false; bar.style.width = '0'; ring.classList.add('spin'); head.textContent = 'Saving for offline';
      swAsk({ type: 'offline-prep' }, function (p) {
        bar.style.width = Math.round(p.n / p.total * 100) + '%';
        sub.textContent = mb(p.bytes) + ' of ' + mb(p.all) + ' saved, in ' + p.n + ' of ' + p.total + ' files';
      }).then(function (r) {
        busy = false; ring.classList.remove('spin'); bar.style.width = '100%';
        setTimeout(function () { barBox.hidden = true; }, 700);
        show(r); haptic('success'); sfx('good');
      }, function (e) {
        busy = false; ring.classList.remove('spin'); barBox.hidden = true; go.disabled = false; go.textContent = 'Try again';
        head.textContent = 'Couldn’t save everything'; sub.textContent = e.message === 'nosw' ? 'This browser can’t save the app. Open it from the home screen icon.' : 'Check the connection and try again.';
        haptic('error');
      });
    }
    consoleRow(body);
    s = sheet({ title: 'Offline', node: body, actions: [{ label: 'Save everything', primary: true, keep: true, onClick: run }, { label: 'Done', cls: 'btn-soft' }] });
    go = s.el.querySelector('.k-acts .btn');
    swAsk({ type: 'offline-status' }).then(show, function () { head.textContent = 'Not available here'; sub.textContent = 'Open the app from its home screen icon to save it for offline.'; go.disabled = true; });
  }

  // Signed in: the console games (the family's and your own) come down to this device separately, being bigger
  // (console-lib.js, loaded here when the page doesn't have it)
  function withConsoleLib(fn) {
    if (window.ConsoleLib) return fn(window.ConsoleLib);
    var sc = doc.createElement('script'); sc.src = KIT_BASE + 'console-lib.js';
    sc.onload = function () { if (window.ConsoleLib) fn(window.ConsoleLib); }; doc.head.appendChild(sc);
  }
  function consoleRow(body) {
    if (!(window.FGHSync && FGHSync.isPin && FGHSync.isPin())) return;
    var b = el('b', { text: 'Console games' }), sm = el('small', { text: 'Checking…' }), bar = el('i'), barBox = el('div', { class: 'k-off-bar' }, [bar]);
    var go = el('button', { type: 'button', class: 'btn btn-soft', disabled: '' }, ['Download all']);
    var row = el('div', { class: 'k-off-cons' }, [el('span', { class: 'k-off-ci', html: icon('console') }), el('div', { class: 'k-off-st' }, [b, sm]), go]);
    barBox.hidden = true;
    body.insertBefore(barBox, body.lastChild); body.insertBefore(row, barBox);
    withConsoleLib(function (CL) {
      var games = [], busy = false;
      function show() {
        var away = games.filter(function (c) { return !c.local && c.lib; }), have = games.length - away.length;
        sm.textContent = !games.length ? 'None on your shelves yet' : !away.length ? 'All ' + games.length + ' on this device' : have + ' of ' + games.length + ' are on this device, and the rest come to ' + mb(CL.toFetch(away));
        go.hidden = !away.length; go.disabled = busy || navigator.onLine === false;
      }
      CL.list().then(function (l) { games = l || []; show(); }, function () { sm.textContent = 'Couldn’t check them'; });
      go.onclick = function () {
        if (busy) return; busy = true; go.disabled = true; go.textContent = 'Downloading…'; barBox.hidden = false; bar.style.width = '0'; sfx('tap');
        CL.saveAll(games, function (p) {
          bar.style.width = Math.round((p.n + (p.landed ? 0 : p.frac)) / Math.max(1, p.total) * 100) + '%';
          if (!p.done) facts(sm, Math.min(p.n + 1, p.total) + ' of ' + p.total + (p.c ? ' \u00b7 ' + p.c.name : ''));
        }).then(function (failed) {
          busy = false; go.textContent = 'Download all'; setTimeout(function () { barBox.hidden = true; }, 700); show();
          if (failed) { facts(sm, sm.textContent + ' \u00b7 ' + failed + ' didn’t come down'); haptic('error'); } else { haptic('success'); sfx('good'); }
        });
      };
    });
  }

  function themePick(onDone) {
    sfx('pop');
    var grid = el('div', { class: 'k-themes' }), cur = themeGet(), s;
    THEME_LIST.forEach(function (t) {
      var b = el('button', { type: 'button', class: 'k-theme' + (t.id === cur ? ' on' : ''), 'aria-pressed': String(t.id === cur), onclick: function () {
        themeSet(t.id); cur = t.id; sfx('tap'); haptic('light');
        Array.prototype.forEach.call(grid.children, function (c) { var on = c._id === cur; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
        if (onDone) onDone(t);
      } }, [
        el('span', { class: 'sw', style: { '--t-bg': t.bg, '--t-s': t.s, '--t-t': t.t, '--t-a': t.a } }, [el('i'), el('i'), el('i'), el('b'), el('span', { class: 'ck', html: icon('check') })]),
        el('span', { text: t.name })
      ]);
      b._id = t.id;
      grid.appendChild(b);
    });
    // your accent: the sticker color of Blocks, a row of swatches under the themes (shown while Blocks is the theme)
    var accRow = el('div', { class: 'k-accs' }), accBox = el('div', { class: 'k-accbox' }, [el('h3', { class: 'k-acc-h', text: 'Your color' }), accRow]);
    function paintAcc() {
      var a = accentGet(); accBox.hidden = !themeRec(cur).blocky;
      Array.prototype.forEach.call(accRow.children, function (c) { var on = c._c === a; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
    }
    ACCENTS.forEach(function (c) {
      var b = el('button', { type: 'button', class: 'k-acc', 'aria-label': 'Color ' + c, style: { background: c }, onclick: function () { accentSet(c); sfx('tap'); haptic('light'); paintAcc(); } });
      b._c = c; accRow.appendChild(b);
    });
    grid.addEventListener('click', function () { setTimeout(paintAcc, 0); });
    paintAcc();
    s = sheet({ title: 'Theme', node: el('div', {}, [grid, accBox]), actions: [{ label: 'Done', cls: 'btn-soft' }] });
    return s;
  }

  // The game menu, in groups: the game itself, the game's own sections (opts.menu items can name a section),
  // settings as on/off switches (items with a toggle function, plus Sound), then help and leaving
  function menu() {
    sfx('pop');
    var list = el('div', { class: 'k-list' });
    var s, groups = [], byName = {};
    // a menu item's icon: a line icon by name, a game's own icon by its id (Back to Hot Dog Stand), never the name as text
    function menuIc(ic) { if (P[ic]) return icon(ic); if (/^\s*</.test(ic)) return ic; var g = findGameSafe(ic); return g ? gameIconOf(g.id) : icon('sparkle'); }
    function group(name) { if (!byName[name]) { byName[name] = []; groups.push(name); } return byName[name]; }
    function item(g, ic, label, fn, cls, sub) {
      group(g).push(el('button', { type: 'button', class: cls || '', onclick: function () { sfx('tap'); s.close(); fn(); } },
        [el('span', { class: 'ic', html: menuIc(ic) }), el('span', { class: 'lbl' }, [el('span', { text: label })].concat(sub ? [el('small', { text: sub })] : []))]));
    }
    function toggle(g, ic, label, sub, get, set) {
      var b = el('button', { type: 'button', class: 'tg', role: 'switch', 'aria-checked': String(!!get()) },
        [el('span', { class: 'ic', html: menuIc(ic) }), el('span', { class: 'lbl' }, [el('span', { text: label })].concat(sub ? [el('small', { text: sub })] : [])), el('i', { class: 'sw' })]);
      b.onclick = function () { set(); b.setAttribute('aria-checked', String(!!get())); haptic('light'); };
      group(g).push(b);
    }
    var G = 'Game', top = [], exits = [];
    // opts.exitFirst: leaving comes first, All games (and a game's own way out, items with exit: true) in a row of its
    // own above everything else (the consoles, where leaving asks whether to keep your place)
    function exitBtn(ic, label, fn) {
      exits.push(el('button', { type: 'button', class: 'k-exit', onclick: function () { sfx('tap'); s.close(); fn(); } },
        [el('span', { class: 'ic', html: menuIc(ic) }), el('span', { class: 'lbl', text: label })]));
    }
    if (opts.exitFirst) exitBtn('home', 'All games', goHome);
    // what's playing on Spotify, with its controls, right at the top
    if (spotifyOn()) { var spSlot = el('div'); list.appendChild(spSlot); spotifyMini(spSlot, function () { s.close(); }); }
    // New game, Undo and Past games sit side by side across the top
    function tile(ic, label, fn) {
      top.push(el('button', { type: 'button', class: 'k-tile', onclick: function () { sfx('tap'); s.close(); fn(); } },
        [el('span', { class: 'ic', html: menuIc(ic) }), el('span', { text: label })]));
    }
    if (opts.onNew) tile('sparkle', 'New game', function () {
      if (opts.confirmNew === false) return opts.onNew();
      confirmSheet('Start a new game?', { ok: 'New game', body: 'The current game will be lost.' }).then(function (ok) { if (ok) opts.onNew(); });
    });
    if (opts.undo) tile('undo', 'Undo', opts.undo);
    // at an online table, its code heads the menu (a tap copies it), so someone who dropped out can be told it
    // (the code stands at the row's right as letter tiles; a tap copies it and the row says so, the menu staying open)
    var tcode = atTable();
    if (tcode) {
      tcode = String(tcode).toUpperCase();
      var crow = el('button', { type: 'button', class: 'k-coderow', 'aria-label': 'Table code ' + tcode + ', tap to copy', onclick: function () { copyCode(tcode, crow); } },
        [el('span', { class: 'ic', html: menuIc('link') }), el('span', { class: 'lbl' }, [el('span', { text: 'Table code' }),
          el('small', { class: 'k-code-l' }, [el('span', { class: 'a', text: 'Tap to copy it for a friend' }), el('span', { class: 'b', html: icon('check') + 'Copied' })])]), codeTiles(tcode)]);
      group(G).push(crow);
    }
    (opts.menu || []).forEach(function (m) {
      if (m.when && !m.when()) return;
      if (m.exit && opts.exitFirst) { exitBtn(m.icon || 'logout', m.label, m.onClick); return; }
      if (m.top || m.label === 'Past games') { tile(m.icon || 'history', m.label, m.onClick); return; }
      var g = m.toggle ? 'Settings' : m.section || G;
      if (m.toggle) toggle(g, m.icon || 'sparkle', m.label, m.sub, m.toggle, m.onClick);
      else item(g, m.icon || 'sparkle', typeof m.label === 'function' ? m.label() : m.label, m.onClick, m.cls, m.sub);
    });
    if (opts.sync) item(G, 'sync', 'Sync now', syncNowItem, '', syncSub());
    if (game && game.cat === 'casino' && window.Casino && Casino.showHistory) item(G, 'chart', 'Bankroll history', function () { Casino.showHistory(); });
    toggle('Settings', 'sound', 'Sound', '', soundOn, function () { lsSet('gn_sound', soundOn() ? '0' : '1'); sfx('good'); });
    if ((game && /^(cards|casino)$/.test(game.cat)) || doc.querySelector('.pcard')) toggle('Settings', 'cards', 'Four-color suits', 'Clubs green and diamonds blue', fourColor, function () { lsSet('gn_4color', fourColor() ? '0' : '1'); applyFourColor(); sfx('good'); });
    item('Settings', 'palette', 'Theme', function () { themePick(); }, '', themeRec(themeGet()).name);
    item('Settings', 'clock', 'Game timer', timerSheet, '', timerStatus());
    item('Settings', 'bell', 'Notifications', inboxSheet, '', inboxNew() ? inboxNew() + ' new' : '');
    var spP = game && spotifyPick(game.id);
    item('Settings', 'headphones', 'Music', spotifySheet, '', !spotifyOn() ? 'Play your Spotify' : spP && spP.u !== 'off' ? spP.n || 'Spotify' : spP ? 'Spotify off in this game' : 'Search or pick a playlist');
    var M = 'More';
    if (opts.rules) item(M, 'book', 'How to play', help);
    if (!DEMO && (opts.demo || hasDemo(game))) item(M, 'demo', 'Watch a demo', function () { demo(); });
    var nReq = linkReqs().length;
    item(M, 'users', 'Frequent players', function () { managePlayers(); }, nReq ? 'k-attn' : '', nReq ? (nReq === 1 ? '1 link request to review' : nReq + ' link requests to review') : null);
    if (game) item(M, 'star', isFav() ? 'Remove from favorites' : 'Add to favorites', function () {
      var on = toggleFav(); toast(on ? 'Added to favorites' : 'Removed from favorites'); haptic('success');
    });
    item(M, 'plane', 'Offline', offlineSheet, '', offlineTag());
    item(M, 'help', 'How Game Night works', function () { tour(); });
    if (!opts.exitFirst) item(M, 'home', 'All games', goHome);
    if (exits.length) list.insertBefore(el('div', { class: 'k-exits' }, exits), list.firstChild);
    if (top.length) list.appendChild(el('div', { class: 'k-tiles' }, top));
    groups.forEach(function (g) {
      list.appendChild(el('div', { class: 'k-grp' }, [el('h3', { text: g })].concat(byName[g])));
    });
    s = sheet({ title: game ? game.name : 'Menu', node: list });
  }


  // ── Per-game table themes ─────────────────────────────────────────────────
  // Each game keeps the same layout and controls but gets its own "box":
  // felt colour, card backs and wood. Subtle on purpose. Values: felt
  // [centre, mid, edge], back [from, to], wood [top, bottom] (all optional).
  var THEMES = {
    hearts:        { felt: ['#6e1f33', '#4a1222', '#360b18'], back: ['#a0183a', '#e04a6a'] },
    spades:        { felt: ['#24407a', '#152a55', '#0e1d3f'], back: ['#1c2c5c', '#4b63b8'], wood: ['#5b4636', '#3a2b20'] },
    euchre:        { back: ['#1d6b45', '#3fa36b'] },
    pinochle:      { felt: ['#7a3f22', '#552a16', '#3a1c0f'], back: ['#1f3a6b', '#c9a24a'], wood: ['#4a3324', '#2b1d14'] },
    cribbage:      { wood: ['#b07a42', '#7d4f24'], back: ['#7a4b20', '#c08a4a'] },
    'gin-rummy':   { felt: ['#147a74', '#0b524e', '#073c39'], back: ['#0f5f5b', '#d0a24a'] },
    wizard:        { felt: ['#43297a', '#2a1752', '#1c0f3a'], back: ['#2a1752', '#7a52d1'], wood: ['#4a3a5e', '#2c2240'] },
    flip7:         { felt: ['#1a6f8a', '#0e4a60', '#093646'], back: ['#ff7a29', '#ffb52e'] },
    'five-crowns': { felt: ['#2558b0', '#163a7a', '#0f295a'], back: ['#163a7a', '#e2a400'] },
    rook:          { felt: ['#33473d', '#1f2d26', '#151f1a'], back: ['#d9561c', '#ff9a3d'], wood: ['#3a2f28', '#231b16'] },
    phase10:       { felt: ['#1c66b0', '#0f4378', '#0a2f57'], back: ['#d8253a', '#2f6fe0'] },
    freecell:      { felt: ['#1f6b86', '#11475c', '#0b3446'] },
    pyramid:       { felt: ['#6f6a34', '#4a461f', '#353215'], back: ['#b8862a', '#e9c46a'], wood: ['#a07a4a', '#6e5030'] },
    pokersquares:  { felt: ['#7a1f2a', '#521219', '#3c0c12'] },
    lorcana:       {},
    blackjack:     { felt: ['#156b45', '#0c4a2f', '#083721'] },
    baccarat:      { felt: ['#7a1f2a', '#521219', '#3c0c12'] },
    roulette:      { felt: ['#156b45', '#0c4a2f', '#083721'] },
    craps:         { felt: ['#156b45', '#0c4a2f', '#083721'] },
    poker:         { felt: ['#24407a', '#152a55', '#0e1d3f'] },
    threecardpoker:{ felt: ['#0f6a6a', '#094848', '#063434'] },
    paigow:        { felt: ['#7a1f2a', '#521219', '#3c0c12'], back: ['#7a1f2a', '#e2a400'] },
    hotdogstand:   { felt: ['#3f5a46', '#2a3f30', '#1d2c22'], wood: ['#9a6a3e', '#6a4424'] },
    candymatch:    { felt: ['#5a2f6e', '#3d1d4f', '#2a1238'], wood: ['#a8623c', '#6a321c'] },
    oregon:        { felt: ['#3f5a2a', '#2b3f1c', '#1c2a12'], wood: ['#9a6a3e', '#6a4424'] },
    monopoly:      { felt: ['#1f6b4f', '#155039', '#0e3a29'], wood: ['#6b4126', '#412614'], back: ['#c8102e', '#f3901d'] },
    scrabble:      { felt: ['#1f5c4c', '#143f34', '#0d2d25'], wood: ['#8f5a2e', '#5a3417'] },
    applestoapples:{ felt: ['#245069', '#173a4f', '#0f2a3a'], back: ['#b3122e', '#e4475d'], wood: ['#8a4b2a', '#5e2f18'] },
    mindmeld:    { felt: ['#2b3f73', '#1c2b55', '#131e3e'], wood: ['#c39563', '#8f6236'] },
    wisecrackers:{ felt: ['#8a3a22', '#5e2413', '#3d160b'], wood: ['#c98a45', '#8a5522'] },
    weighoff:    { felt: ['#2450cf', '#1c3f9e', '#12286b'], wood: ['#c98743', '#7b4524'] },
    bridge:      { felt: ['#1e5a47', '#123d30', '#0b2a20'], back: ['#16264f', '#b48a3c'], wood: ['#5a3a24', '#34200f'] }
  };
  function applyTheme(id) {
    var t = THEMES[id] || (findGameSafe(id) ? {} : null); if (!t) return;
    function set(k, v) { if (v) root.style.setProperty(k, v); }
    // Night glass in color: the felt is the game's own shade of its category's color (games.js), deepened toward the
    // night, so the color that sorts a game on the home screen is the table it is played on (in every theme).
    var g = findGameSafe(id);
    if (g && /^#[0-9a-f]{6}$/i.test(g.color || '') && id !== '_custom') {
      set('--felt-a', 'color-mix(in oklab,' + g.color + ' 60%,#0b0c18)'); set('--felt-b', 'color-mix(in oklab,' + g.color + ' 44%,#0b0c18)'); set('--felt-c', 'color-mix(in oklab,' + g.color + ' 32%,#0b0c18)');
    } else if (t.felt) { set('--felt-a', t.felt[0]); set('--felt-b', t.felt[1]); set('--felt-c', t.felt[2]); }
    if (t.back) { set('--back-a', t.back[0]); set('--back-b', t.back[1]); set('--back-edge', t.back[2]); }
    if (t.wood) { set('--wood-a', t.wood[0]); set('--wood-b', t.wood[1]); }
  }

  // ── Hold the page still when the whole game fits ───────────────────────
  // On a phone it's easy to drag the whole game up or down by accident (and
  // iOS rubber-bands it). When the page fits the screen we lock it in place;
  // anything that really scrolls (setup screens taller than the screen,
  // sheets, word lists) keeps scrolling.
  var fitLock = false, fitRaf = 0;
  function checkFit() {
    fitRaf = 0;
    // .k-hold on the page: the game is laid out to the screen and is always held still (a moment of overflow while
    // something animates in must not let it scroll, and the lock must not switch itself off)
    // (html.ar-on: an arcade game is being played, laid out to the screen: held still the same way)
    var se = doc.scrollingElement || root, fits = se.scrollHeight <= window.innerHeight + 2 || !!doc.querySelector('.k-hold') || root.classList.contains('ar-on');
    if (fits) pin();
    if (fits !== fitLock) { fitLock = fits; root.classList.toggle('k-fit', fits); }
  }
  // back to the top left: the window, and the page itself (iPhone can scroll a locked page sideways after quick taps)
  function pin() {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    [doc.body, root].forEach(function (n) { if (n && (n.scrollLeft || n.scrollTop)) { n.scrollLeft = 0; n.scrollTop = 0; } });
  }
  function queueFit() { if (!fitRaf) fitRaf = requestAnimationFrame(checkFit); }
  function scrollerFor(t) {
    for (var n = t; n && n !== doc.body && n !== root; n = n.parentElement) {
      if (n.nodeType !== 1) continue;
      var cs = getComputedStyle(n), oy = cs.overflowY, ox = cs.overflowX;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n;
      if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 1) return n;
    }
    return null;
  }
  // ── Kit's own keyboard (Tim, 2026-11-15: "any opportunity to type is done with a thoughtful onscreen keyboard not the
  // device keyboard -- and make sure that doesn't mess up any of the formatting"). On a touch screen every text box in
  // the app types on this keyboard instead of the phone's: it rises from the bottom in the app's own glass, and the page
  // makes room for it the way it does for any keyboard (--kb, --vvh and the lift below), so sheets ride above it and the
  // box being typed in stays in view. It knows what each box wants: a number pad for numbers (a minus where a score can
  // go below zero, a point where a figure has decimals), capitals for codes and names, @ for an email, a return for a
  // note. The box keeps its caret (inputmode none holds the phone's keyboard back), so a tap in the text moves it.
  // Enter follows the box's enterkeyhint (Done, Go, Next, Search, Send); Next moves to the next box. A key the page
  // listens for arrives as a keydown first, so code written for a real keyboard works unchanged. A box can opt out with
  // data-osk="off"; data-osk="neg" or "dec" says a number box takes a minus or a point. Desktops keep their own keyboard.
  // Key sets (Tim, 2026-11-15: "some games might need numbers or certain symbols while others wouldn't"): a box shows
  // only keys it can take, never a key that would be refused. data-osk on the box chooses the set:
  //   letters  A to Z and space (data-osk-space="off" drops the space): no 123 key, no symbols page
  //   name     letters, an apostrophe and a hyphen beside the space, capitals at each word: a person's name
  //   word     letters, apostrophe, hyphen and space, capitals as the box asks: a word or an answer
  //   code     capitals and digits, a row of digits over the letters, no space (data-osk-space="on" adds one)
  //   (none)   the full keyboard: letters and a symbols page, for free text, search and notes
  // Swipe typing (Tim, 2026-12-31: "have the in-game keyboard work as a swipe typer, and also that tap and hold on the
  // spacebar moves the cursor within a word"): a slide through the letters puts the likeliest word in as the finger lifts,
  // with the space before it that an iPhone gives, and up to three other likely words in a strip over the keys; delete
  // takes the whole word back. The matching and its words (osk-swipe.js, data/swipe-words.js) load when the keyboard first
  // opens for a box that takes words, and nothing typed leaves the device. It is on for free text, notes, names, words, and
  // letters that take a space; off for codes, initials, PINs, numbers, emails and links. data-osk-swipe="off" on a box (or
  // around it) turns it off: a box where a slide through known letters would find the word (Hangman's Solve it).
  // data-osk-swipe="plain" gives the word but offers no others: a guess, where a list of words could prompt one (Riddles).
  // Holding the spacebar turns the keys into a trackpad that moves the caret, line to line too in a box with several.
  // A number box gets the number pad (above). A box with a simple pattern ("[A-Za-z]*", "[A-Z0-9]{4}", "[0-9]*") gets
  // the set that pattern takes without saying so. A box that can only take capitals (autocapitalize="characters", or
  // styled uppercase) has no shift key.
  var KitOsk = (function () {
    var touch = false; try { touch = matchMedia('(hover:none) and (pointer:coarse)').matches; } catch (e) {}
    var keepFor = null, keepAt = 0;
    var root = doc.documentElement, box = null, inner = null, cur = null, kind = 'text', page = 'abc', shift = 0, lastShift = 0, h = 0, repT = 0, repI = 0, hideT = 0;
    var chEl = null, chV = '', chDirty = false;   // (a box typed in here hears 'change' on Enter or as it loses the focus, as with a real keyboard)
    var held = null;   // (the key under the finger, kept pressed when the keys are redrawn)
    var sig = '', ptrs = {}, still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    function keyId(b) { return b.dataset.ch != null ? 'c' + b.dataset.ch.toLowerCase() : 'a' + b.dataset.act; }
    function changed(a) { if (a && a === chEl && chDirty && a.value !== chV) { chV = a.value; chDirty = false; try { a.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} } }
    function textual(a) {
      if (!a || a.nodeType !== 1) return false;
      if (a.tagName === 'TEXTAREA') return true;
      if (a.tagName !== 'INPUT') return false;
      return /^(|text|search|email|tel|number|password|url)$/i.test(a.getAttribute('type') || '') || a.dataset.oskNum != null;
    }
    function wants(a) { return touch && textual(a) && !a.disabled && !a.readOnly && !(a.closest && a.closest('[data-osk="off"],.k-osk')); }
    // the box's own wishes, read before inputmode is set to none
    function prep(a) {
      if (a.dataset.oskIm != null) return;
      var t = (a.getAttribute('type') || '').toLowerCase(), im = (a.getAttribute('inputmode') || '').toLowerCase(), o = (a.getAttribute('data-osk') || '').toLowerCase();
      var num = t === 'number' || t === 'tel' || im === 'numeric' || im === 'decimal' || /^\[0-9\]/.test(a.getAttribute('pattern') || '') || o === 'neg' || o === 'dec';
      var dec = o === 'dec' || im === 'decimal' || (t === 'number' && /\./.test(a.getAttribute('step') || '') ) || (t === 'number' && a.getAttribute('step') === 'any');
      var neg = o === 'neg' || (t === 'number' && a.getAttribute('min') != null && parseFloat(a.getAttribute('min')) < 0);
      var named = /^(letters|name|code|word)$/.test(o), ps = named ? null : patSet(a.getAttribute('pattern')), set = named ? o : ps ? ps.set : '';
      if (ps && a.getAttribute('data-osk-space') == null) a.setAttribute('data-osk-space', ps.sp ? 'on' : 'off');
      if (ps && ps.caps) a.dataset.oskCaps = '1';   // ("[A-Z]*": capitals only)
      a.dataset.oskIm = im;
      a.dataset.oskKind = a.tagName === 'TEXTAREA' ? 'area' : num ? 'num' + (neg ? '-' : '') + (dec ? '.' : '') : set && t !== 'email' && t !== 'url' ? set : t === 'email' ? 'email' : t === 'url' ? 'url' : t === 'password' ? 'pw' : 'text';
      if (t === 'number') { a.dataset.oskNum = '1'; a.setAttribute('type', 'text'); }   // (a number box rejects a lone "-" or "3."; as text it shows them while being typed)
      a.setAttribute('inputmode', 'none');
    }
    // the set a simple pattern stands for: one class of characters, any count ("[A-Za-z]*", "[A-Z0-9]{4}")
    function patSet(p) {
      var m = /^\^?\[([^\]^]+)\](?:[*+?]|\{\d+(?:,\d*)?\})?\$?$/.exec(p || ''); if (!m) return null;
      var c = m[1], L = /a-z|A-Z/.test(c), D = /0-9|\\d/.test(c), X = c.replace(/a-z|A-Z|0-9|\\d/g, '').replace(/\\/g, ''), caps = !/a-z/.test(c);
      if (!L) return null;
      if (D) return X.replace(/ /g, '') ? null : { set: 'code', sp: / /.test(X) };
      if (!X || X === ' ') return { set: 'letters', sp: !!X, caps: caps };
      return /^[ '’-]+$/.test(X) ? { set: 'word', sp: / /.test(X), caps: caps } : null;
    }
    function capMode(a) {
      var c = (a.getAttribute('autocapitalize') || '').toLowerCase(), k = a.dataset.oskKind;
      if (/^(email|url|pw)$/.test(k)) return 'none';
      if (c === 'off' || c === 'none') return 'none';
      if (c === 'characters' || k === 'code' || a.dataset.oskCaps || /uppercase/.test(getComputedStyle(a).textTransform)) return 'all';
      return c === 'words' || (k === 'name' && !c) ? 'words' : 'sentences';
    }
    function before(a) { try { var p = a.selectionStart; return p == null ? a.value : a.value.slice(0, p); } catch (e) { return a.value; } }
    function autoShift() {
      if (!cur || shift === 2) return;
      shift = capAt(capMode(cur), before(cur) + (joined() ? ' ' : ''));   // (after a swiped word the next letter starts a new one)
    }
    function capAt(m, b) {
      return m === 'all' ? 1 : m === 'none' ? 0 : !b.trim() ? 1 : m === 'words' ? (/\s$/.test(b) ? 1 : 0) : (/[.!?]\s+$/.test(b) ? 1 : 0);
    }
    var ROWS = {
      abc: [['q','w','e','r','t','y','u','i','o','p'], ['a','s','d','f','g','h','j','k','l'], ['@shift','z','x','c','v','b','n','m','@back'], ['@123','@space','@enter']],
      sym: [['1','2','3','4','5','6','7','8','9','0'], ['-','/',':',';','(',')','$','&','@','"'], ['@more','.',',','?','!',"'",'@back'], ['@abc','@hide','@space','@enter']],
      sym2: [['[',']','{','}','#','%','^','*','+','='], ['_','\\','|','~','<','>','€','£','¥','`'], ['@123b','.',',','?','!',"'",'@back'], ['@abc','@hide','@space','@enter']]
    };
    // Paste: the clipboard's text goes in at the caret, cut to the box's length (the phone asks first where it does)
    function canPaste() { return !!(navigator.clipboard && navigator.clipboard.readText); }
    function paste() {
      var a = cur; if (!a || !canPaste()) return;
      navigator.clipboard.readText().then(function (t) {
        if (!t || cur !== a) return;
        if (a.tagName !== 'TEXTAREA') t = t.replace(/[\r\n]+/g, ' ');
        var v = a.value, st = v.length, en = v.length;
        try { if (a.selectionStart != null) { st = a.selectionStart; en = a.selectionEnd; } } catch (e) {}
        var room = a.maxLength > 0 ? a.maxLength - (v.length - (en - st)) : Infinity;
        if (room <= 0) { haptic('error'); return; }
        if (t.length > room) t = t.slice(0, room);
        if (a.setRangeText) a.setRangeText(t, st, en, 'end'); else a.value = v.slice(0, st) + t + v.slice(en);
        fire(a, 'insertFromPaste', t);
      }).catch(function () {});
    }
    function rows() {
      var k = cur ? cur.dataset.oskKind : 'text';
      if (/^num/.test(k)) {
        var ex = k.indexOf('-') > 0 ? '-' : k.indexOf('.') > 0 ? '.' : '@none';
        if (window.innerHeight < 500) return [['1','2','3','4','5','6','7','8','9','0','@back'], ['@hide', ex, '@enter']];   // (a phone on its side: the digits in one row)
        return [['1','2','3'], ['4','5','6'], ['7','8','9'], [ex, '0', '@back'], ['@hide', '@enter']];
      }
      if (/^(letters|name|code|word)$/.test(k)) {
        // a narrowed set: the letters, and only what else the box takes
        var L = ROWS.abc.slice(0, 3).map(function (x) { return x.slice(); }), so = (cur.getAttribute('data-osk-space') || '').toLowerCase();
        var sp = k === 'code' ? so === 'on' : so !== 'off', pun = k === 'name' || k === 'word';
        if (capMode(cur) === 'all') L[2][0] = '@none';   // (capitals only: no shift, its place kept so the letters stay put)
        if (k === 'code') L.unshift(['1','2','3','4','5','6','7','8','9','0']);
        L.push(['@hide'].concat(pun ? ["'"] : [], [sp ? '@space' : '@pad'], pun ? ['-'] : [], ['@enter']));
        return L;
      }
      var r = ROWS[page === 'sym' || page === 'sym2' ? page : 'abc'].map(function (x) { return x.slice(); });
      var pst = canPaste();
      if (page === 'abc') {
        if (k === 'email') r[3] = ['@123', '@', '@space', '.', '@enter'];
        else if (k === 'url') r[3] = ['@123'].concat(pst ? ['@paste'] : [], ['/', '@space', '.', '@enter']);   // (a link is usually pasted)
        else if (k === 'area' && pst) r[3] = ['@123', '@paste', '@space', '@enter'];   // (a list or a note: a deck pasted in)
        else r[3] = ['@123', '@hide', '@space', '@enter'];
      } else if (pst) r[3] = ['@abc', '@hide', '@paste', '@space', '@enter'];   // (any full keyboard: Paste is on the symbols pages)
      return r;
    }
    function enterLabel() {
      if (!cur) return 'Done';
      if (cur.dataset.oskKind === 'area') return '';
      var h = (cur.getAttribute('enterkeyhint') || '').toLowerCase();
      return { go: 'Go', next: 'Next', search: 'Search', send: 'Send', previous: 'Back' }[h] || 'Done';
    }
    function keyEl(spec) {
      var b = doc.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'k-osk-k';
      if (spec[0] === '@' && spec.length > 1) {
        var a = spec.slice(1); b.dataset.act = a; b.classList.add('k-osk-fn', 'k-osk-a-' + a);
        if (a === 'shift') { b.innerHTML = icon(shift === 2 ? 'kshiftlock' : 'kshift'); b.setAttribute('aria-label', 'Shift'); if (shift) b.classList.add('k-osk-on'); }
        else if (a === 'back') { b.innerHTML = icon('kback'); b.setAttribute('aria-label', 'Delete'); }
        else if (a === 'space') { b.textContent = 'space'; b.classList.remove('k-osk-fn'); b.classList.add('k-osk-sp'); }
        else if (a === 'enter') { var l = enterLabel(); if (l) b.textContent = l; else { b.innerHTML = icon('kenter'); b.setAttribute('aria-label', 'Return'); } b.classList.add('k-osk-go'); }
        else if (a === 'hide') { b.innerHTML = icon('khide'); b.setAttribute('aria-label', 'Hide the keyboard'); }
        else if (a === '123') b.textContent = '123';
        else if (a === 'paste') { b.textContent = 'Paste'; b.setAttribute('aria-label', 'Paste'); }
        else if (a === 'abc') b.textContent = 'ABC';
        else if (a === 'more') { b.textContent = '#+='; b.setAttribute('aria-label', 'More symbols'); }
        else if (a === '123b') b.textContent = '123';
        else if (a === 'none') { b.className = 'k-osk-k k-osk-gap'; b.disabled = true; }
        else if (a === 'pad') { b.className = 'k-osk-k k-osk-gap k-osk-pad'; b.disabled = true; }
      } else {
        var ch = spec.length === 1 && /[a-z]/.test(spec) && shift ? spec.toUpperCase() : spec;
        b.dataset.ch = ch; b.textContent = ch === '-' && /^num/.test(kind) ? '−' : ch;
        if (/^num/.test(kind)) b.classList.add('k-osk-n');
      }
      return b;
    }
    function paint() {
      if (!box) return;
      kind = cur ? cur.dataset.oskKind : 'text';
      box.classList.toggle('k-osk-num', /^num/.test(kind));
      var rs = rows(), sg = kind + '|' + enterLabel() + '|' + JSON.stringify(rs);
      if (sg === sig && inner.firstChild) { relabel(); return; }   // (the same keys: only shift changed. The keys stay, so a finger on one keeps its touch)
      sig = sg; inner.innerHTML = '';
      rs.forEach(function (r, i) {
        var row = doc.createElement('div'); row.className = 'k-osk-r k-osk-r' + i + (r[0] === 'a' ? ' k-osk-mid' : '');
        r.forEach(function (k) { var b = keyEl(k); if (held && keyId(b) === held) b.classList.add('k-osk-dn'); row.appendChild(b); });
        inner.appendChild(row);
      });
    }
    function relabel() {
      Array.prototype.forEach.call(inner.querySelectorAll('.k-osk-k'), function (b) {
        var c = b.dataset.ch;
        if (c != null && /^[a-z]$/i.test(c)) { var n = shift ? c.toUpperCase() : c.toLowerCase(); if (n !== c) { b.dataset.ch = n; b.textContent = n; } }
        else if (b.dataset.act === 'shift') { b.classList.toggle('k-osk-on', !!shift); var ic = shift === 2 ? 'kshiftlock' : 'kshift'; if (b.dataset.ic !== ic) { b.dataset.ic = ic; b.innerHTML = icon(ic); } }
      });
    }
    function build() {
      if (box) return;
      box = doc.createElement('div'); box.className = 'k-osk'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Keyboard');
      inner = doc.createElement('div'); inner.className = 'k-osk-in'; box.appendChild(inner);
      root.appendChild(box);   // (outside body: the page's lift moves body, never the keyboard)
      // every touch on the keyboard stays inside it: the box keeps its focus, and a sheet or menu under the keyboard
      // never takes a tap on a key for a tap outside itself
      function keep(e) { e.stopPropagation(); if (e.cancelable && e.type !== 'pointerup' && e.type !== 'pointercancel') e.preventDefault(); }
      box.addEventListener('pointerdown', function (e) { keep(e); down(e); });
      box.addEventListener('pointermove', function (e) { keep(e); move(e); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); up(e, t); }); });
      ['mousedown', 'mouseup', 'click', 'dblclick', 'touchend', 'contextmenu'].forEach(function (t) { box.addEventListener(t, keep); });
      box.addEventListener('touchstart', keep, { passive: false });
    }
    // the page answered a key by changing what is around the box (a name added to the list above it, a message under
    // it): the box is brought back above the keyboard, in its sheet or by the page's lift
    function inView(a) {
      if (!a || !a.isConnected || doc.activeElement !== a || !box || !box.classList.contains('k-osk-open')) return;
      var r = a.getBoundingClientRect(), lim = window.innerHeight - h - 8;
      if (r.bottom <= lim && r.top >= 0) return;
      if (a.closest && a.closest('.k-sheet')) { try { a.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      else if (window.KitKb) window.KitKb.place();
    }
    function fire(a, inputType, data) { try { if (cur === a && a.selectionStart != null && a.type !== 'password') reveal(a, stops(a, a.selectionStart).at.pop()); } catch (e) {} caret(); try { a.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: inputType, data: data })); } catch (e) { var ev = doc.createEvent('Event'); ev.initEvent('input', true, false); a.dispatchEvent(ev); } }
    function keydown(k) {
      var a = cur, ev = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
      var ok = a.dispatchEvent(ev); a.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true }));
      return ok;
    }
    function insert(t) {
      var a = cur; if (!a) return;
      var after = joined() && /^[a-z0-9]$/i.test(t);   // (a letter tapped after a swiped word starts the next word)
      if (!keydown(t)) return;
      if (cur !== a) return;
      wipe();
      var v = a.value, st = v.length, en = v.length;
      try { if (a.selectionStart != null) { st = a.selectionStart; en = a.selectionEnd; } } catch (e) {}
      var max = a.maxLength > 0 ? a.maxLength : Infinity;
      if (v.length - (en - st) + t.length > max) { haptic('error'); return; }
      if (after && st === en && v.length + 2 <= max) t = ' ' + t;
      if (/^num/.test(kind)) {
        if (t === '-' && (st !== 0 || v.indexOf('-') >= 0)) return;
        if (t === '.' && v.indexOf('.') >= 0) return;
      }
      if (a.setRangeText) a.setRangeText(t, st, en, 'end'); else a.value = v.slice(0, st) + t + v.slice(en);
      chDirty = true; fire(a, 'insertText', t); inView(a);
    }
    function backspace() {
      var a = cur; if (!a || !keydown('Backspace') || cur !== a) return;
      if (joined()) { var w = last; wipe(); if (a.setRangeText) { a.setRangeText('', w.st, w.en, 'end'); chDirty = true; fire(a, 'deleteWordBackward', null); return; } }   // (a swiped word goes whole)
      wipe();
      var v = a.value, st = v.length, en = v.length;
      try { if (a.selectionStart != null) { st = a.selectionStart; en = a.selectionEnd; } } catch (e) {}
      if (st === en) { if (!st) return; st -= (/[\uDC00-\uDFFF]/.test(v.charAt(st - 1)) ? 2 : 1); }
      if (a.setRangeText) a.setRangeText('', st, en, 'end'); else a.value = v.slice(0, st) + v.slice(en);
      chDirty = true; fire(a, 'deleteContentBackward', null);
    }
    function enter() {
      var a = cur; if (!a) return;
      var was = a.value;
      if (!keydown('Enter') || cur !== a) return;
      if (a.tagName === 'TEXTAREA') { insert('\n'); return; }
      changed(a); if (cur !== a) return;
      var hint = (a.getAttribute('enterkeyhint') || '').toLowerCase();
      if (hint === 'next') {
        var all = Array.prototype.slice.call(doc.querySelectorAll('input,textarea')).filter(function (x) { return wants(x) && x.offsetParent; });
        var nx = all[all.indexOf(a) + 1]; if (nx) { nx.focus(); return; }
      }
      if (a.form && !a.form.hasAttribute('novalidate') && a.form.requestSubmit) { try { a.form.requestSubmit(); } catch (e) {} }
      else if (a.form && a.form.requestSubmit) { try { a.form.requestSubmit(); } catch (e) {} }
      // The keyboard goes away once Enter has done its work, but stays for the next try: a box its page cleared for the
      // next entry (a name added), and a box in a sheet that is still open (a PIN that didn't match, a code not found,
      // with the sheet's message above it). A search puts it away to show what it found.
      setTimeout(function () {
        if (doc.activeElement !== a || !a.isConnected) return;
        if (was && !a.value) { if (cur === a && page === 'abc') { autoShift(); paint(); } inView(a); return; }   // (the next entry starts with its capital)
        var sc = a.closest && a.closest('.k-scrim');
        if (hint !== 'search' && sc && sc.classList.contains('show')) { inView(a); return; }
        a.blur();
      }, 0);
    }
    function press(b) {
      var act = b.dataset.act;
      if (b.dataset.ch != null) { insert(b.dataset.ch); if (shift === 1 && page === 'abc') { shift = 0; autoShift(); paint(); } else if (page === 'abc') { var s0 = shift; autoShift(); if (s0 !== shift) paint(); } return; }
      if (act === 'back') { backspace(); var s1 = shift; autoShift(); if (s1 !== shift) paint(); return; }
      if (act === 'space') { insert(' '); page = 'abc'; autoShift(); paint(); return; }   // (a space after a number or a symbol: back to the letters)
      if (act === 'shift') { var now = Date.now(); shift = shift === 2 ? 0 : (shift === 1 && now - lastShift < 350) ? 2 : shift ? 0 : 1; lastShift = now; paint(); return; }
      if (act === '123' || act === '123b') { page = 'sym'; paint(); return; }
      if (act === 'more') { page = 'sym2'; paint(); return; }
      if (act === 'abc') { page = 'abc'; autoShift(); paint(); return; }
      if (act === 'enter') { enter(); return; }
      if (act === 'paste') { paste(); return; }
      if (act === 'hide') { if (cur) cur.blur(); hide(); return; }
    }
    // ── Swiping a word ──
    var last = null, putting = false, sug = null, cv = null, cvRaf = 0, trails = [], pageW = null;
    // the word just swiped is still the end of what was typed, the caret right after it
    function joined() { var w = last; if (!w || w.a !== cur || w.a.value !== w.v) return false; try { return w.a.selectionStart === w.en && w.a.selectionEnd === w.en; } catch (e) { return false; } }
    function wipe() { last = null; offer([]); }
    // 0: no swiping in this box, 1: swiping with other words offered, 2: the word alone
    function swipes(a) {
      if (!a) return 0;
      var k = a.dataset.oskKind, q = a.closest && a.closest('[data-osk-swipe]'), m = q ? q.getAttribute('data-osk-swipe') : '';
      if (m === 'off' || !a.setRangeText) return 0;
      if (!(/^(text|area|name|word)$/.test(k) || (k === 'letters' && (a.getAttribute('data-osk-space') || '').toLowerCase() !== 'off'))) return 0;
      return m === 'plain' ? 2 : 1;
    }
    function swipeLoad() {
      if (window.KitSwipe) return window.KitSwipe.load(KIT_BASE);
      return loadJs(KIT_BASE + 'osk-swipe.js').then(function () { return window.KitSwipe.load(KIT_BASE); });
    }
    // Words the list may not have: the players' names, and unusual words the player can see on the page (never a word that
    // is hidden, and never a word the list has, so nothing on the page makes one guess likelier than another)
    function moreWords(a) {
      var S = window.KitSwipe, out = [], have = {};
      if (pageW && pageW.a === a && Date.now() - pageW.at < 4000) return pageW.w;
      function name(n) { String(n || '').split(/[^A-Za-z']+/).forEach(function (w) { var l = w.toLowerCase(); if (l.length < 2 || have[l]) return; have[l] = 1; out.push({ w: S.common(l) >= 5 ? l : w, z: 5.2 }); }); }   // ("Will" is mostly "will"; a name box writes the capital itself)
      try { fpRead().forEach(name); name(lsGet('my_name', '')); } catch (e) {}
      if (swipes(a) === 1) try {
        if (window.GAMES) window.GAMES.forEach(function (g) { String(g.name || '').split(/[^A-Za-z']+/).forEach(function (w) { var l = w.toLowerCase(); if (l.length > 2 && !have[l] && !S.common(l)) { have[l] = 1; out.push({ w: w, z: 4 }); } }); });
        var top = (a.closest && a.closest('.k-sheet')) || doc.body, tw = doc.createTreeWalker(top, 4, null), n, seen = 0, box2;
        while ((n = tw.nextNode()) && seen < 2500) {
          var t = n.nodeValue; if (!/[A-Za-z]{3}/.test(t)) continue;
          var p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|TEMPLATE)$/.test(p.tagName) || p.closest('[aria-hidden="true"],[hidden]')) continue;
          seen++;
          var ws = t.match(/[A-Za-z][A-Za-z']{2,}/g).filter(function (w) { var l = w.toLowerCase(); return !have[l] && !S.common(l) && /^[A-Z]?[a-z']+$/.test(w); });
          if (!ws.length || (p.checkVisibility ? !p.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true }) : !p.offsetParent)) continue;
          box2 = p.getBoundingClientRect(); if (box2.width < 4 || box2.height < 4) continue;
          ws.forEach(function (w) { have[w.toLowerCase()] = 1; out.push({ w: w, z: 3.6 }); });
        }
      } catch (e) {}
      pageW = { a: a, at: Date.now(), w: out };
      return out;
    }
    function centers() {
      var K = {}, r = box.getBoundingClientRect(), q = null, w = null;
      Array.prototype.forEach.call(inner.querySelectorAll('.k-osk-k[data-ch]'), function (b) { var c = b.dataset.ch.toLowerCase(); if (!/^[a-z]$/.test(c)) return; K[c] = [b.offsetLeft + b.offsetWidth / 2 + r.left, b.offsetTop + b.offsetHeight / 2 + r.top]; });
      q = K.q; w = K.w; return { K: K, kw: q && w ? Math.max(20, w[0] - q[0]) : 36 };
    }
    // the word as this box takes it: its capitals, no apostrophe where the box has none
    function dress(w, a, s) {
      if (a.dataset.oskKind === 'letters') w = w.replace(/'/g, '');
      var m = capMode(a);
      return m === 'all' || s === 2 ? w.toUpperCase() : m === 'none' ? w.toLowerCase() : s === 1 ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    }
    function lead(v, st) { return st > 0 && !/[\s(\[{"“‘\/\-@#$]/.test(v.charAt(st - 1)) && !(v.charAt(st - 1) === "'" && !/[a-z]'$/i.test(v.slice(0, st))) ? ' ' : ''; }
    function tail(v, en) { return /[A-Za-z0-9]/.test(v.charAt(en)) ? ' ' : ''; }
    function guess(p, n) {
      var a = cur, S = window.KitSwipe; if (!a || !S || !S.ready()) return [];
      var g = p.g || (p.g = centers()), sn = p.snap, room = a.maxLength > 0 ? a.maxLength - (sn.v.length - (sn.en - sn.st)) - lead(sn.v, sn.st).length - tail(sn.v, sn.en).length : Infinity;
      return S.decode(p.path, g.K, { kw: g.kw, n: n, extra: moreWords(a), fits: function (w) { return w.length <= room; } }).map(function (x) { return x.w; });
    }
    function put(a, t, st, en, type) { putting = true; try { a.setRangeText(t, st, en, 'end'); chDirty = true; fire(a, type, t); } finally { putting = false; } }
    // the slide is a word now: the first letter, typed as the finger landed, stays until the word takes its place
    function startSwipe(p) {
      p.mode = 'swipe';
      unpress(); trails.push(p); trail();
      if (swipes(cur) === 1) { strip(true); offer([]); }
      if (!window.KitSwipe || !window.KitSwipe.ready()) swipeLoad().catch(function () {});
    }
    function endSwipe(p) {
      p.mode = 'done'; p.end = Date.now(); trail();
      var a = cur, sn = p.snap;
      function word() {
        if (cur !== a || a.value !== sn.after) { offer([]); return; }   // (the page or the player moved on while the words were loading)
        var ws = guess(p, 4), all = swipes(a) === 1;
        if (!ws.length) { offer([]); haptic('error'); return; }
        var ld = lead(sn.v, sn.st), tl = tail(sn.v, sn.en), en = sn.st + sn.after.length - (sn.v.length - (sn.en - sn.st));
        var sh = sn.shift || (ld ? capAt(capMode(a), sn.v.slice(0, sn.st) + ld) : 0), ds = [];
        ws.forEach(function (w) { w = dress(w, a, sh); if (ds.indexOf(w) < 0) ds.push(w); });
        put(a, ld + ds[0] + tl, sn.st, en, 'insertText');
        if (cur !== a) return;
        if (tl) try { a.setSelectionRange(sn.st + ld.length + ds[0].length, sn.st + ld.length + ds[0].length); } catch (e) {}
        last = { a: a, st: sn.st, w0: sn.st + ld.length, en: sn.st + ld.length + ds[0].length, v: a.value, w: ds[0], alts: all ? ds.slice(1) : [] };
        if (tl) last.st = last.w0;
        if (last.v.slice(last.w0, last.en) !== last.w) last = null;   // (the page rewrote the text)
        haptic('light'); sfx('tap', 0.4); offer(last ? last.alts : []);
        if (shift === 1) shift = 0; autoShift(); paint(); inView(a);
      }
      if (window.KitSwipe && window.KitSwipe.ready()) word(); else swipeLoad().then(word, function () { offer([]); });
    }
    // the other likely words, in a strip over the keys; the one tapped trades places with the one it replaces
    function strip(on) {
      if (!box || !!on === box.classList.contains('k-osk-sg')) return;
      if (on && !sug) { sug = doc.createElement('div'); sug.className = 'k-osk-sug'; box.insertBefore(sug, inner); }
      box.classList.toggle('k-osk-sg', !!on);
      if (on) measure();
    }
    function offer(ws, live) {
      if (!sug) return; sug.innerHTML = '';
      ws.slice(0, 3).forEach(function (w, i) { var b = doc.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'k-osk-s' + (live ? ' k-live' : ''); b.dataset.i = i; b.textContent = w; sug.appendChild(b); });
    }
    function pick(b) {
      var w = last, i = +b.dataset.i; if (!w || w.a !== cur || w.a.value !== w.v || !w.alts[i]) return;
      var t = w.alts[i], a = w.a, max = a.maxLength > 0 ? a.maxLength : Infinity;
      if (w.v.length - w.w.length + t.length > max) { haptic('error'); return; }
      haptic('light'); sfx('tap', 0.4);
      put(a, t, w.w0, w.en, 'insertReplacementText'); if (cur !== a) return;
      w.alts[i] = w.w; w.w = t; w.en = w.w0 + t.length; w.v = a.value; last = w; offer(w.alts); autoShift(); paint();
    }
    // the trail under the finger: the last moment of the slide, tapering away
    function trail() {
      if (!cv) { cv = doc.createElement('canvas'); cv.className = 'k-osk-cv'; box.appendChild(cv); }
      cv.style.display = ''; if (!cvRaf) cvRaf = requestAnimationFrame(ink);
    }
    function ink() {
      cvRaf = 0; var now = Date.now(), r = cv.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
      trails = trails.filter(function (p) { return p.mode === 'swipe' || (!still && now - p.end < 260); });
      c.lineCap = 'round'; c.strokeStyle = getComputedStyle(root).getPropertyValue('--gold-lo').trim() || '#f6b93b';
      // drawn solid and thinning to nothing at its tail, with the whole trail let through a little (kit.css), so no joint shows
      trails.forEach(function (p) {
        var P = p.path, on = p.mode === 'swipe', end = on ? now : p.end, out = on ? 1 : 1 - (now - p.end) / 260;
        for (var i = P.length - 1; i > 0; i--) {
          var A = P[i - 1], B = P[i], fb = 1 - (end - B[2]) / 520, fa = 1 - (end - A[2]) / 520; if (fb <= 0) break;
          for (var k = 0; k < 4; k++) {   // (in quarters, so it thins evenly)
            var f = fb + (fa - fb) * (k + 0.5) / 4; if (f <= 0) break;
            c.lineWidth = Math.max(0.5, 9 * Math.pow(f, 0.7) * out);
            c.beginPath(); c.moveTo(B[0] + (A[0] - B[0]) * k / 4 - r.left, B[1] + (A[1] - B[1]) * k / 4 - r.top); c.lineTo(B[0] + (A[0] - B[0]) * (k + 1) / 4 - r.left, B[1] + (A[1] - B[1]) * (k + 1) / 4 - r.top); c.stroke();
          }
        }
      });
      if (trails.length) cvRaf = requestAnimationFrame(ink); else cv.style.display = 'none';
    }
    // ── The spacebar held: a trackpad for the caret ──
    // where the caret can stand, worked out on a copy of the box's text laid out the same way
    // the box inside its border (clientWidth and clientLeft leave an input's padding out in some browsers)
    function inside(a, cs) {
      cs = cs || getComputedStyle(a); var n = function (k) { return parseFloat(cs['border' + k + 'Width']) || 0; }, l = n('Left'), t = n('Top');
      return a.tagName === 'TEXTAREA' ? { l: l, t: t, w: a.clientWidth, h: a.clientHeight } : { l: l, t: t, w: a.offsetWidth - l - n('Right'), h: a.offsetHeight - t - n('Bottom') };
    }
    // (only: just the place the caret is at, for the caret at rest)
    function stops(a, only) {
      var cs = getComputedStyle(a), area = a.tagName === 'TEXTAREA', F = inside(a, cs), m = doc.createElement('div'), v = a.value, out = [], i;
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'fontVariant', 'fontFeatureSettings', 'fontVariationSettings', 'letterSpacing', 'wordSpacing', 'textTransform', 'textIndent', 'textAlign', 'lineHeight', 'direction', 'tabSize',
        'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].forEach(function (k) { m.style[k] = cs[k]; });
      m.style.cssText += ';position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;box-sizing:border-box;border:0;margin:0;width:' + F.w + 'px;white-space:' + (area ? 'pre-wrap' : 'pre') + ';overflow-wrap:break-word;';
      var t = doc.createTextNode(v + '\u200b'); m.appendChild(t); root.appendChild(m);
      var g = doc.createRange(), o = m.getBoundingClientRect(), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.25, x0 = parseFloat(cs.paddingLeft) || 0, xr = F.w - (parseFloat(cs.paddingRight) || 0), from = 0, px = x0, py = parseFloat(cs.paddingTop) || 0, ph = lh, was = '';
      if (only != null) { only = Math.min(only, v.length); from = Math.max(0, only - 1); while (from > 0 && v.charAt(from) === '\n') from--; }
      for (i = from; i <= (only != null ? only : v.length); i++) {
        if (i && /[\uDC00-\uDFFF]/.test(v.charAt(i)) && /[\uD800-\uDBFF]/.test(v.charAt(i - 1))) continue;
        g.setStart(t, i); g.setEnd(t, i + 1);
        var rs = g.getClientRects(), r = rs.length ? rs[rs.length - 1] : null, x, y, hh;
        if (r && r.height) { x = r.left - o.left; y = r.top - o.top; hh = r.height; }
        else { x = was === '\n' ? x0 : px; y = was === '\n' ? py + lh : py; hh = ph; }   // (an empty line)
        if (area) x = Math.min(x, xr);   // (spaces that hang past the end of a line)
        out.push({ i: i, x: x, y: y, h: hh }); was = v.charAt(i); px = r ? r.right - o.left : x; py = y; ph = hh;
      }
      m.remove();
      if (!area) { var mid = F.h / 2; out.forEach(function (s) { s.y = mid - s.h / 2; }); }
      return { at: out, lh: lh };
    }
    function nearest(S, x, y) {
      var b = null, by = 1e9, bx = 1e9;
      S.at.forEach(function (s) { var dy = Math.abs(s.y + s.h / 2 - y), dx = Math.abs(s.x - x); if (dy < by - 2 || (dy <= by + 2 && dx < bx)) { b = s; by = Math.min(dy, by); bx = dx; } });
      return b;
    }
    function startCaret(p) {
      var a = cur, at = null; try { at = a && a.selectionEnd; } catch (e) {}
      if (at == null) return;   // (an email box doesn't say where its caret is)
      p.mode = 'caret'; p.S = stops(a); p.a = a;
      var s = p.S.at.filter(function (q) { return q.i <= at; }).pop() || p.S.at[0];
      p.vx = s.x; p.vy = s.y + s.h / 2; p.at = s.i;
      var xs = p.S.at.map(function (q) { return q.x; }), f = p.S.at[0], l = p.S.at[p.S.at.length - 1];
      p.lim = [Math.min.apply(null, xs) - 3, Math.max.apply(null, xs) + 3, f.y + f.h / 2, l.y + l.h / 2];
      unpress(); box.classList.add('k-osk-tp'); haptic('medium');
      setCaret(p, s);
    }
    function moveCaret(p, dx, dy) {
      p.vx = Math.max(p.lim[0], Math.min(p.lim[1], p.vx + dx * 1.1));
      p.vy = Math.max(p.lim[2], Math.min(p.lim[3], p.vy + dy * p.S.lh / Math.max(26, p.S.lh)));
      var s = nearest(p.S, p.vx, p.vy); if (s && s.i !== p.at) setCaret(p, s);
    }
    function setCaret(p, s) {
      var a = p.a; p.at = s.i; try { a.setSelectionRange(s.i, s.i); } catch (e) {}
      reveal(a, s); caret();
    }
    // the box scrolls to keep the caret in it
    function reveal(a, s) {
      var F = inside(a), pad = 10, W = F.w, H = F.h;
      if (s.x - a.scrollLeft > W - pad) a.scrollLeft = s.x - W + pad + 14; else if (s.x - a.scrollLeft < pad) a.scrollLeft = Math.max(0, s.x - pad - 14);
      if (a.tagName === 'TEXTAREA') { if (s.y + s.h - a.scrollTop > H - 4) a.scrollTop = s.y + s.h - H + 8; else if (s.y - a.scrollTop < 4) a.scrollTop = Math.max(0, s.y - 8); }
    }
    function endCaret(p) {
      p.mode = 'done'; box.classList.remove('k-osk-tp'); caret();
      if (cur && page === 'abc') { autoShift(); paint(); }
    }
    // ── The caret ──
    // An iPhone draws no caret in a box whose own keyboard never came up (Tim, 2026-12-31: "the cursor isn't visible
    // outside of when it's moving"), so the keyboard draws it, all the while it is up: a bar in the box's own caret color
    // that blinks at rest, and the bigger gold one while the spacebar moves it. The box's own is hidden so there are never
    // two. It follows the box (a sheet rising, the page lifting, a list scrolling) for a moment after anything happens,
    // and looks again four times a second. A password box keeps its own: where its dots fall can't be measured.
    var car = null, carA = null, carKey = '', carS = null, carRaf = 0, carT = 0, carAt = '', carC = '';
    function caret() { carT = Date.now() + 700; if (!carRaf) carRaf = requestAnimationFrame(carStep); }
    function carStep() { carRaf = 0; if (!cur) { carOff(); return; } carDraw(); if (Date.now() < carT) carRaf = requestAnimationFrame(carStep); }
    function carOff() { if (car) car.style.display = 'none'; if (carA) { carA.removeAttribute('data-osk-car'); carA = null; } carKey = ''; carAt = ''; }
    function carDraw() {
      var a = cur, at = null, end = null;
      if (!a || doc.activeElement !== a || a.type === 'password') { carOff(); return; }
      try { at = a.selectionStart; end = a.selectionEnd; } catch (e) {}
      if (at == null) { carOff(); return; }
      if (carA !== a) {
        carOff(); var cs = getComputedStyle(a); carC = cs.caretColor && cs.caretColor !== 'auto' ? cs.caretColor : cs.color;
        if (/^transparent$|,\s*0\)$|\/\s*0\)$/.test(carC)) return;   // (a box that hides its caret on purpose)
        carA = a; a.setAttribute('data-osk-car', '');
      }
      if (!car) { car = doc.createElement('div'); car.className = 'k-osk-car'; car.setAttribute('aria-hidden', 'true'); root.appendChild(car); }
      var r = a.getBoundingClientRect(), F = inside(a), key = at + '|' + F.w + '|' + F.h + '|' + a.value;
      if (key !== carKey) { carKey = key; carS = stops(a, at).at.pop(); }
      var k = a.offsetWidth ? r.width / a.offsetWidth : 1, x = r.left + (F.l + carS.x - a.scrollLeft) * k, y = r.top + (F.t + carS.y - a.scrollTop) * k, hh = carS.h * k, mid = y + hh / 2;
      var vis = at === end && r.width > 2 && x >= r.left - 1 && x <= r.right + 1 && mid > r.top && mid < r.bottom && mid < window.innerHeight - h && mid > 0;
      // (out of sight: scrolled out of a list or a sheet, or under something laid over the box)
      for (var n = a.parentElement; vis && n && n !== doc.body; n = n.parentElement) { var o = getComputedStyle(n); if (o.overflowY !== 'visible' || o.overflowX !== 'visible') { var q = n.getBoundingClientRect(); if (mid < q.top || mid > q.bottom || x < q.left - 1 || x > q.right + 1) vis = false; } }
      if (vis) { var t = doc.elementFromPoint(Math.max(r.left + 2, Math.min(r.right - 2, x)), mid); if (t && t !== a && !t.contains(a) && !(t.closest && t.closest('label') && t.closest('label').contains(a))) vis = false; }
      if (vis && a.checkVisibility && !a.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true })) vis = false;
      car.style.display = vis ? '' : 'none'; if (!vis) { carAt = ''; return; }
      car.style.setProperty('--cc', carC); car.style.height = Math.round(hh) + 'px';
      car.style.transform = 'translate(' + (x - 1).toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      var moving = box.classList.contains('k-osk-tp'); car.classList.toggle('k-go', moving);
      if (carAt !== key) { carAt = key; car.classList.toggle('k-b2'); }   // (it starts its blink again, lit, after every key)
    }
    // everything a finger was in the middle of is let go (the keyboard is leaving, or the box changed)
    function drop() { Object.keys(ptrs).forEach(function (id) { var p = ptrs[id]; clearTimeout(p.hold); if (p.mode === 'caret') endCaret(p); p.mode = 'done'; delete ptrs[id]; }); clearTimeout(repT); clearInterval(repI); held = null; trails = []; unpress(); }
    function unpress(b) { if (!box) return; if (b) { b.classList.remove('k-osk-dn'); return; } Array.prototype.forEach.call(box.querySelectorAll('.k-osk-dn'), function (x) { x.classList.remove('k-osk-dn'); }); }
    function space(p) { clearTimeout(p.hold); p.mode = 'done'; press(p.b); }
    function down(e) {
      var b = e.target.closest && e.target.closest('.k-osk-k,.k-osk-s'), now = Date.now(), alone = true, id;
      // a second finger: what the first one was doing is settled first, so the letters land in the order they were hit
      for (id in ptrs) { var q = ptrs[id]; if (q.mode === 'caret') return; alone = false; q.alone = false; if (q.mode === 'space') space(q); else if (q.mode === 'swipe') endSwipe(q); }
      if (e.isPrimary) { for (id in ptrs) delete ptrs[id]; alone = true; }   // (the only finger on the screen: any other is one whose lift never came)
      if (!b || b.disabled) return;
      if (b.classList.contains('k-osk-s')) { if (!b.classList.contains('k-live')) pick(b); return; }
      var act = b.dataset.act, a = cur, p = ptrs[e.pointerId] = { b: b, mode: 'key', alone: alone, x: e.clientX, y: e.clientY, t: now, path: [[e.clientX, e.clientY, now]] };
      try { box.setPointerCapture(e.pointerId); p.cap = true; } catch (x) {}   // (the keyboard keeps the touch, whatever becomes of the key)
      b.classList.add('k-osk-dn'); held = keyId(b); haptic('light'); sfx('tap', 0.4);
      if (act === 'space') { p.mode = 'space'; p.hold = setTimeout(function () { if (p.mode === 'space') startCaret(p); }, 380); return; }   // (typed as the finger lifts: a hold moves the caret instead)
      if (alone && page === 'abc' && /^[a-z]$/i.test(b.dataset.ch || '') && swipes(a)) {
        p.can = true; p.snap = { v: a.value, st: a.selectionStart, en: a.selectionEnd, shift: shift };
      }
      press(b);
      if (p.can) { if (cur !== a) p.can = false; else p.snap.after = a.value; }
      if (act === 'back') { clearTimeout(repT); clearInterval(repI); repT = setTimeout(function () { repI = setInterval(backspace, 70); }, 420); }
    }
    function move(e) {
      var p = ptrs[e.pointerId]; if (!p) return;
      var now = Date.now(), x = e.clientX, y = e.clientY;
      if (p.mode === 'caret') { moveCaret(p, x - p.x, y - p.y); p.x = x; p.y = y; return; }
      if (p.mode === 'space') { p.x = x; p.y = y; return; }
      if (p.mode !== 'swipe' && !(p.mode === 'key' && p.can && p.alone)) return;
      p.path.push([x, y, now]);
      if (p.mode === 'key') {
        // a swipe has left its key by more than a finger's roll: well over a key away, or a key away and not in a hurry
        var g = p.g || (p.g = centers()), d = Math.sqrt((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y)) / g.kw;
        if (d > 1.25 || (d > 0.9 && now - p.t > 150)) startSwipe(p); else return;
      }
      if (swipes(cur) === 1 && now - (p.live || 0) > 120 && p.path.length > 6) { p.live = now; var w = guess(p, 1)[0]; if (w) offer([dress(w, cur, p.snap.shift)], true); }
    }
    function up(e, type) {
      var p = ptrs[e.pointerId];
      if (!p) { if (type !== 'pointerleave') { clearTimeout(repT); clearInterval(repI); held = null; unpress(); } return; }
      if (type === 'pointerleave' && p.cap) return;
      delete ptrs[e.pointerId]; clearTimeout(p.hold);
      if (p.b.dataset.act === 'back') { clearTimeout(repT); clearInterval(repI); }
      if (held === keyId(p.b)) held = null;
      if (p.mode === 'swipe') { if (type === 'pointercancel') { p.mode = 'done'; p.end = 0; offer([]); } else { p.path.push([e.clientX, e.clientY, Date.now()]); endSwipe(p); } }
      else if (p.mode === 'caret') endCaret(p);
      else if (p.mode === 'space' && type !== 'pointercancel') space(p);
      unpress(p.b); if (held == null) unpress();
    }
    function show(a) {
      clearTimeout(hideT);
      build(); prep(a);
      var same = cur === a; cur = a;
      if (chEl !== a) { chEl = a; chV = a.value; chDirty = false; }
      if (!same) { page = 'abc'; if (shift !== 2) shift = 0; wipe(); drop(); if (swipes(a) !== 1) strip(false); if (swipes(a)) setTimeout(function () { if (cur === a) swipeLoad().catch(function () {}); }, 350); }
      autoShift(); paint();
      root.classList.add('k-osk-up');
      box.classList.add('k-osk-open');
      measure(); caret();
    }
    function measure() {
      if (!box) return;
      var nh = box.classList.contains('k-osk-open') ? Math.round(box.getBoundingClientRect().height) : 0;
      if (nh !== h) { h = nh; root.style.setProperty('--osk', h + 'px'); }
      if (window.KitKb) window.KitKb.fit();
    }
    function hide() {
      if (!box || !box.classList.contains('k-osk-open')) return;
      wipe(); drop(); strip(false);
      box.classList.remove('k-osk-open'); root.classList.remove('k-osk-up'); cur = null; carOff();
      h = 0; root.style.setProperty('--osk', '0px');
      if (window.KitKb) window.KitKb.fit();
    }
    if (touch) {
      // the phone's own keyboard is held back from the first touch, before the box takes the focus
      // the tap that opens the keyboard also sends a click a moment later; by then the page has made room and something
      // else (a sheet's backdrop) lies under the finger, so that one click is kept from it
      var openTap = null, openAt = 0;
      doc.addEventListener('click', function (e) {
        if (openTap && Date.now() - openAt < 700 && e.target !== openTap && !(openTap.contains && openTap.contains(e.target))) { e.stopPropagation(); e.preventDefault(); }
        openTap = null;
      }, true);
      doc.addEventListener('pointerdown', function (e) {
        var a = e.target; if (wants(a)) { prep(a); openTap = a; openAt = Date.now(); }
        else if (cur && a.closest && a.closest('[data-osk-keep]')) { keepFor = cur; keepAt = Date.now(); }   // (a helper beside the box, an idea chip: the keyboard stays up)
        else if (cur && box && !box.contains(a) && !(a.closest && a.closest('label')) && doc.activeElement === cur) cur.blur();   // (a tap anywhere else puts the keyboard away)
      }, true);
      doc.addEventListener('focusin', function (e) { if (wants(e.target)) show(e.target); else if (cur && !(keepFor && Date.now() - keepAt < 900)) { hideT = setTimeout(hide, 30); } });
      doc.addEventListener('focusout', function (e) { if (e.target === chEl) { changed(chEl); chEl = null; } }, true);
      // a sheet closing with its box still focused takes the keyboard down with it, as it starts to slide away
      window.addEventListener('kit-sheet-closed', function () { var sc = cur && cur.closest && cur.closest('.k-scrim'); if (sc && !sc.classList.contains('show')) cur.blur(); });
      doc.addEventListener('focusout', function () { hideT = setTimeout(function () {
        var a = doc.activeElement; if (wants(a)) { show(a); return; }
        if (keepFor && Date.now() - keepAt < 900 && keepFor.isConnected && wants(keepFor)) { var k = keepFor; keepFor = null; try { k.focus({ preventScroll: true }); } catch (e) { k.focus(); } return; }   // (back to the box the helper was for)
        hide();
      }, 60); });
      // a page changes what is on the screen while the keyboard is up: a box that leaves takes the keyboard with it
      doc.addEventListener('input', function (e) { if (last && e.target === last.a && e.target.value !== last.v && !putting) wipe(); });   // (the page changed the text: the words offered are no longer for it)
      setInterval(function () { if (cur && (!cur.isConnected || doc.activeElement !== cur)) { if (wants(doc.activeElement)) show(doc.activeElement); else hide(); } }, 500);
      window.addEventListener('resize', function () { if (cur) { paint(); setTimeout(measure, 30); } });
      // a real keyboard in use (an iPad's keyboard case): the screen keyboard steps aside for the rest of the visit
      doc.addEventListener('keydown', function (e) { if (e.isTrusted && touch && cur && e.key && (e.key.length === 1 || e.key === 'Backspace')) { touch = false; hide(); } }, true);
      ['selectionchange', 'input', 'scroll', 'transitionend', 'animationend', 'pointerup', 'focusin'].forEach(function (t) { doc.addEventListener(t, function () { if (cur) caret(); }, true); });
      setInterval(function () { if (cur && !carRaf) carDraw(); }, 250);
      doc.addEventListener('selectionchange', function () { if (cur && doc.activeElement === cur && page === 'abc') { var s0 = shift; autoShift(); if (s0 !== shift) paint(); } });
    }
    return { on: function () { return !!(box && box.classList.contains('k-osk-open')); }, h: function () { return h; }, show: show, hide: hide, active: function () { return touch; } };
  })();
  window.KitOsk = KitOsk;
  // The on-screen keyboard: iPhone covers the bottom of the screen with it, and an open sheet (pasting a deck, typing a
  // name) would sit underneath. While it's up, --kb is its height and --vvh the space left, so sheets ride on top of it
  // (kit.css, html.k-kb), and the box being typed in is scrolled into view inside the sheet.
  (function () {
    var vv = window.visualViewport; if (!vv) return;
    var root = doc.documentElement, on = false;
    function typing() { var a = doc.activeElement; return !!(a && (/^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === 'INPUT' && !/^(button|checkbox|radio|range|submit|reset|file|color)$/i.test(a.type || '')) || a.isContentEditable)); }
    function fit() {
      var kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)), osk = KitOsk.on() ? KitOsk.h() : 0;
      if (osk > kb) kb = osk;
      var now = (typing() && kb > 80) || osk > 0;
      var left = Math.round(osk >= kb && osk ? window.innerHeight - osk : vv.height);
      if (now) { root.style.setProperty('--kb', kb + 'px'); root.style.setProperty('--vvh', left + 'px'); }
      root.classList.toggle('k-kb-short', now && left < 460);   // (little room above the keyboard: a sheet's buttons scroll with it, kit.css)
      if (now !== on) { on = now; root.classList.toggle('k-kb', on); if (on) seat(); }
      if (!on) setLift(0); else { clearTimeout(liftT); clearTimeout(liftT2); liftT = setTimeout(place, 80); liftT2 = setTimeout(place, 420); }   // (again once the page settles)
    }
    function seat() { setTimeout(function () { var a = doc.activeElement, sh = a && a.closest && a.closest('.k-sheet'); if (sh && a.scrollIntoView) { var reg = a.closest('[data-osk-view]'); if (reg && sh.contains(reg)) reg.scrollIntoView({ block: 'nearest' }); a.scrollIntoView({ block: 'nearest' }); } }, 60); }
    // Anywhere else (a setup screen's name box, a field in the game itself): the page is pinned so it never drifts, so
    // the phone can't slide it up to show the box itself. The box's scroller brings it up if it can, then the whole
    // page lifts (--kblift, kit.css html.k-kblift) just enough to sit the box above the keyboard, and drops back after.
    var lift = 0, liftT = 0, liftT2 = 0;
    function setLift(px) { px = Math.max(0, Math.round(px)); if (px === lift) return; lift = px; root.style.setProperty('--kblift', px + 'px'); root.classList.toggle('k-kblift', px > 0); }
    function place() {
      var a = doc.activeElement;
      if (!on || !a || !a.getBoundingClientRect || (a.closest && a.closest('.k-sheet'))) { setLift(0); return; }
      // what has to stay in view: the box, or the part of the page a player reads while typing in it (data-osk-view on
      // a region around the box: Ciphers' alphabet under its key word, Ranker's note about a near duplicate)
      var reg = a.closest && a.closest('[data-osk-view]'), v = reg || a;
      var top = vv.offsetTop + 10, bot = Math.min(vv.offsetTop + vv.height, KitOsk.on() ? window.innerHeight - KitOsk.h() : Infinity) - 14, r = v.getBoundingClientRect();
      if (r.bottom > bot || r.top < top) { v.scrollIntoView({ block: 'nearest' }); r = v.getBoundingClientRect(); }   // (its scroller, or a page that scrolls)
      var d = r.bottom > bot ? r.bottom - bot : 0, at = reg ? a.getBoundingClientRect().top : r.top;
      if (at - d < top) d = at - top;   // (more than the space left: the box's own top stays in view)
      var kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop, KitOsk.on() ? KitOsk.h() : 0);
      if (Math.abs(d) > 1) setLift(Math.min(kb, lift + d));
    }
    window.KitKb = { on: function () { return on; }, place: place, fit: fit };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
    doc.addEventListener('focusin', function () { setTimeout(fit, 50); setTimeout(fit, 400); });
    doc.addEventListener('focusout', function () { setTimeout(fit, 50); });
  })();
  function startFitLock() {
    queueFit();
    window.addEventListener('resize', queueFit);
    window.addEventListener('orientationchange', function () { setTimeout(queueFit, 250); });
    if (window.ResizeObserver) new ResizeObserver(queueFit).observe(doc.body);
    if (window.MutationObserver) new MutationObserver(queueFit).observe(doc.body, { childList: true, subtree: true });
    // A page that fits the screen never stays shifted: iPhone can leave it scrolled or offset after a double tap
    function unshift() {
      if (!fitLock || root.classList.contains('k-kb')) return; var vv = window.visualViewport;   // (typing: the phone may slide the page to show the box)
      if (window.scrollY || window.scrollX || doc.body.scrollLeft || doc.body.scrollTop || root.scrollLeft || (vv && vv.scale < 1.02 && (vv.offsetTop > 0.5 || Math.abs(vv.offsetLeft) > 0.5))) pin();
    }
    window.addEventListener('scroll', unshift, { passive: true });
    doc.addEventListener('scroll', function (e) { if (e.target === doc || e.target === doc.body || e.target === root) unshift(); }, { passive: true, capture: true });
    if (window.visualViewport) { visualViewport.addEventListener('scroll', unshift); visualViewport.addEventListener('resize', unshift); }
    doc.addEventListener('touchend', function () { setTimeout(unshift, 350); }, { passive: true });
    doc.addEventListener('touchmove', function (e) {
      // (two fingers too: quick taps with both thumbs overlap, and iPad would pan the page; pinch zoom is already off)
      if (!fitLock) return;
      if (scrollerFor(e.target)) return;
      if (e.target.closest && e.target.closest('input[type="range"]')) return;   // sliders need the drag
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
  }

  // ── Orientation: games built for one orientation on phones (Kit.init({orient:'landscape'|'portrait'})) ──
  // Where the browser allows it (Android, installed or full screen) the screen is locked. Everywhere else
  // (iPhone Safari can't lock) a "turn your phone" cover sits over the game until the phone is turned.
  // Tablets and computers are never gated. Games hear 'kit:orient' ({detail:{ok}}) to pause and resume.
  var orientOk = true;
  function isPhone() {
    try { return matchMedia('(hover:none) and (pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600; } catch (e) { return false; }
  }
  function isTouchTablet() {
    try { return matchMedia('(hover:none) and (pointer:coarse)').matches; } catch (e) { return false; }
  }
  // tablets: true also gates touch tablets (iPad) for games whose table only works one way (pinball)
  // Kit.orient(want|null, tablets) runs the same gate later, for games whose modes differ (Poker: the
  // Hold'em table is landscape, the video poker machine portrait); null lifts it (e.g. on the setup screen).
  var orWant = null, orTabs = false, orCover = null, orHooked = false, orTap = false;
  function orUnlock() { try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {} }
  function orLock() { if (orWant && orGated()) try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock(orWant).catch(function () {}); } catch (e) {} }
  function orGated() { return !!orWant && (isPhone() || (orTabs && isTouchTablet())); }
  function orCheck() {
    var land = window.innerWidth > window.innerHeight, ok = !orGated() || (orWant === 'landscape' ? land : !land);
    if (orCover && (ok || orCover.getAttribute('data-want') !== orWant)) { orCover.remove(); orCover = null; }
    if (!ok && !orCover && doc.body) {
      orCover = el('div', { class: 'k-rotate k-rotate-' + orWant, 'data-want': orWant, role: 'alertdialog', 'aria-live': 'polite' }, [
        el('div', { class: 'k-rot-ph', 'aria-hidden': 'true' }, [el('i')]),
        el('b', { text: 'Turn your ' + (isPhone() ? 'phone' : 'iPad') + (orWant === 'landscape' ? ' sideways' : ' upright') }),
        el('span', { text: (game ? game.name : 'This game') + (orWant === 'landscape' ? ' plays in landscape.' : ' plays in portrait.') }),
        // a way out when the device can't (or won't) turn: rotation lock, a stand, a desk
        el('button', { type: 'button', class: 'k-rot-home', html: icon('home') + '<span>Back to home</span>', onclick: function () { sfx('tap'); location.href = rootPath() + 'index.html'; } })
      ]);
      doc.body.appendChild(orCover);
    }
    if (ok !== orientOk) { orientOk = ok; try { doc.dispatchEvent(new CustomEvent('kit:orient', { detail: { ok: ok } })); } catch (e) {} }
  }
  function orientGate(want, tablets) {
    if (IN_SHEET) return;
    want = want === 'landscape' || want === 'portrait' ? want : null;
    if (want === orWant && !!tablets === orTabs) return;
    orWant = want; orTabs = !!tablets;
    if (!orGated()) orUnlock();
    if (orGated() && !orHooked) {
      orHooked = true;
      doc.addEventListener('pointerdown', function () { if (orTap) { orTap = false; orLock(); } }, { passive: true });   // some browsers only lock after a tap
      window.addEventListener('resize', orCheck);
      window.addEventListener('orientationchange', function () { setTimeout(orCheck, 150); });
      window.addEventListener('pagehide', orUnlock);
    }
    orTap = true; orLock();
    if (doc.body) orCheck(); else doc.addEventListener('DOMContentLoaded', orCheck);
  }

  // the Game Night mark (the home screen's logo), on the bar's home pill
  var HOME_LOGO = '<svg viewBox="40 40 176 176" aria-hidden="true"><path d="M89 49H109A12 12 0 0 1 121 61V109A12 12 0 0 1 109 121H61A12 12 0 0 1 49 109V89A40 40 0 0 1 89 49Z" fill="#8b7cff"/><path d="M147 49H167A40 40 0 0 1 207 89V109A12 12 0 0 1 195 121H147A12 12 0 0 1 135 109V61A12 12 0 0 1 147 49Z" fill="#ffd166"/><path d="M147 135H195A12 12 0 0 1 207 147V167A40 40 0 0 1 167 207H147A12 12 0 0 1 135 195V147A12 12 0 0 1 147 135Z" fill="#ff7a8a"/><path d="M61 135H109A12 12 0 0 1 121 147V195A12 12 0 0 1 109 207H89A40 40 0 0 1 49 167V147A12 12 0 0 1 61 135Z" fill="#4fd1c5"/><circle cx="128" cy="128" r="60" fill="#0b0a1a"/><circle cx="128" cy="128" r="38" fill="#3e3779"/><g fill="#0b0a1a"><circle cx="80.6" cy="80.6" r="16"/><circle cx="175.4" cy="80.6" r="16"/><circle cx="175.4" cy="175.4" r="16"/><circle cx="80.6" cy="175.4" r="16"/></g></svg>';
  function init(o) {
    // opened as "#new" (home: New game while one is going): start over once the page has restored its saved game
    if (location.hash === '#new' && o && o.onNew) {
      try { window.history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      setTimeout(function () {
        try { o.onNew(); } catch (e) {}
        setTimeout(function () { if (location.hash === '#new') try { window.history.replaceState(window.history.state, '', location.pathname + location.search); } catch (e) {} }, 50);
      }, 0);
    }
    opts = o || {};
    if (!IN_SHEET) startFitLock();
    game = findGameSafe(opts.id || pageKey());
    if (IN_SHEET) rulesOut();
    if (game && !IN_SHEET && !DEMO && !SNAP_MODE && !QUIT) setTimeout(turnWatch, 0);
    if (game && !IN_SHEET && !DEMO && !QUIT) { if (SNAP_MODE) snapFrame(); else snapFirst(); }
    if (opts.orient && !IN_SHEET) orientGate(opts.orient, opts.orientTablets);
    var accent = opts.color || (game && game.color) || '#ffc83d';
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-ink', inkFor(accent));
    if (game) { doc.title = game.name; applyTheme(game.id); catHue(game.id); }
    if (game && !SNAP_MODE && !QUIT && spotifyOn() && spotifyPick(game.id)) spotifyLoad().then(function (Sp) { Sp.gameStart(game.id); }, function () {});
    // Faint silhouette of the game's mark in the middle of the table
    if (game && window.GameIcon && GameIcon.mark && opts.mark !== false) {
      var mk = GameIcon.mark(game.id);
      if (mk) root.style.setProperty('--felt-mark', 'url("data:image/svg+xml,' + encodeURIComponent(mk) + '")');
    }
    if (opts.theme) { THEMES._custom = opts.theme; applyTheme('_custom'); }

    var bar = el('header', { class: 'gbar' }, [
      // back to the home screen: a pill that says so (the title's own arrow is for the game's modes)
      el('button', { class: 'k-home', type: 'button', 'aria-label': 'Game Night home', html: ICON.back + '<span class="k-home-logo">' + HOME_LOGO + '</span><span class="k-home-lbl">Home</span>', onclick: goHome }),
      el('div', { class: 'ttl' + (game && window.GameIcon ? ' has-ic' : '') }, [
        game && window.GameIcon ? el('span', { class: 'gi', html: GameIcon(game.id) }) : null,
        el('span', { text: opts.title || (game && game.name) || doc.title })
      ]),
      // the rules: "? Rules" on the setup screen, folding down to just the ? once the game is on (html.k-in-setup)
      opts.rules ? el('button', { class: 'icon-btn k-rules', type: 'button', 'aria-label': 'Rules', html: ICON.help + '<span class="k-rules-lbl">Rules</span>', onclick: help }) : null,
      el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Menu', html: ICON.more, onclick: menu })
    ]);
    doc.body.insertBefore(bar, doc.body.firstChild);
    gbarEl = bar;
    if (opts.codeBar && !SNAP_MODE && !(window.__KIT_DEMO)) codePill();
    // --bar is the bar's real height (taller in the installed app and on notched phones), so a game that fills
    // the screen below it fits exactly and the page stays locked in place
    function barH() { var h = bar.offsetHeight; if (h) root.style.setProperty('--bar', h + 'px'); }
    barH(); try { new ResizeObserver(barH).observe(bar, { box: 'border-box' }); } catch (e) {}
    requestAnimationFrame(fitBar);
    // the Rules pill folds to its ? as the game starts: measure the title again once it has
    var rb = bar.querySelector('.k-rules'); if (rb) rb.addEventListener('transitionend', function (e) { if (e.propertyName === 'padding-left' || e.propertyName === 'max-width') requestAnimationFrame(fitBar); });
    window.addEventListener('resize', function () { clearTimeout(fitBar.t); fitBar.t = setTimeout(fitBar, 120); });
    try { doc.fonts.addEventListener('loadingdone', function () { requestAnimationFrame(fitBar); }); } catch (e) {}   // measured again in the title's own font (the first look can be in the fallback)
    try { new ResizeObserver(function () { requestAnimationFrame(fitBar); }).observe(gbarEl.querySelector('.ttl > span:not(.gi):not(.k-chev)') || gbarEl.querySelector('.ttl')); } catch (e) {}   // and when the name's room changes (renamed, or its arrow shows after setup)
    // games with modes, options or players to pick again: the title gets a down arrow that goes back to that
    // choice (games with their own picker call Kit.titleSwitch and take the arrow over)
    // while the setup screen is showing there's nothing to go back to: the arrow hides (html.k-in-setup)
    var setupChk = function () { var st = doc.querySelector('.setup .k-start'); root.classList.toggle('k-in-setup', !!(st && st.offsetParent !== null)); };
    try { var mo = new MutationObserver(function () { if (setupChk.t) return; setupChk.t = requestAnimationFrame(function () { setupChk.t = 0; setupChk(); }); }); mo.observe(doc.body, { childList: true, subtree: true }); } catch (e) {}
    setTimeout(setupChk, 0);
    if (opts.onNew) titleSwitch(opts.title || (game && game.name) || doc.title, function () {
      if (root.classList.contains('k-in-setup')) return;
      if (opts.confirmNew === false) return opts.onNew();
      confirmSheet('Change the game setup?', { ok: 'Change', body: 'The current game will be lost.' }).then(function (ok) { if (ok) opts.onNew(); });
    }, 'Change the game setup');
    return bar;
  }

  // Kit.titleSwitch(text, onClick, label): for games with their own picker (a pinball table, a slot
  // machine, a level, a teller). The bar title shows what's being played, with a small down arrow;
  // tapping it goes back to the game's own picker instead of all the way home.
  // Kit.titleSwitch(null) puts the plain game name back (use it while the picker is showing).
  var gbarEl = null, tsw = null;
  // The home pill keeps its label while the title fits; when a long title would be cut off, the pill drops to
  // the arrow alone (gbar.k-tight) so the name wins
  function fitBar() {
    if (!gbarEl) return;
    gbarEl.classList.remove('k-tight', 'k-noic', 'k-wrap', 'k-nochev', 'k-norules');
    // (an online table's code or away mark in the bar of a phone under 380 wide: the ? steps aside for it, How to play
    // being in the menu too, so the game's name keeps two lines at most)
    if (innerWidth < 380 && gbarEl.querySelector('.k-code:not([hidden]), .k-aw:not([hidden])') && !doc.documentElement.classList.contains('k-in-setup')) gbarEl.classList.add('k-norules');
    var t = gbarEl.querySelector('.ttl > span:not(.gi):not(.k-chev)');
    if (!t) return;
    t.style.fontSize = '';
    // (the text's own width, to the fraction of a pixel: scrollWidth rounds, and a name a fraction too wide shows "…")
    var over = function () { var r = doc.createRange(); r.selectNodeContents(t); return r.getBoundingClientRect().width > t.getBoundingClientRect().width + 0.05; };
    if (over()) gbarEl.classList.add('k-tight');
    // still too long: the name eases down a little, then the game's icon steps aside, then a little more; the
    // title is never cut off
    var fs0 = parseFloat(getComputedStyle(t).fontSize), fs = fs0;
    while (over() && fs > fs0 * 0.84) { fs -= 0.5; t.style.fontSize = fs + 'px'; }
    if (over() && gbarEl.querySelector('.ttl .gi')) gbarEl.classList.add('k-noic');
    while (over() && fs > fs0 * 0.7) { fs -= 0.5; t.style.fontSize = fs + 'px'; }
    // (a long name on a 320-wide phone, "Wheel of Fortune": two lines, at the size the eased name had first)
    if (over()) {
      gbarEl.classList.add('k-wrap'); fs = Math.round(fs0 * 0.84); t.style.fontSize = fs + 'px';
      // (one long word, "Conversation", still has to fit its line)
      while (over() && fs > fs0 * 0.6) { fs -= 0.5; t.style.fontSize = fs + 'px'; }
      if (over()) gbarEl.classList.add('k-nochev');   // (still too long: a switcher's arrow steps aside, the name is what you tap)
      // (two lines at most: "Apples to Apples" beside an online table's code on a 320-wide phone was three)
      var lines = function () { var lh = parseFloat(getComputedStyle(t).lineHeight) || fs * 1.15; return t.getBoundingClientRect().height / lh; };
      if (lines() > 2.2) gbarEl.classList.add('k-nochev');
      while (lines() > 2.2 && fs > fs0 * 0.55) { fs -= 0.5; t.style.fontSize = fs + 'px'; }
    }
  }
  function titleSwitch(text, onClick, label) {
    var ttl = gbarEl && gbarEl.querySelector('.ttl'); if (!ttl) return;
    var txt = ttl.lastElementChild && ttl.lastElementChild.classList.contains('k-chev') ? ttl.lastElementChild.previousElementSibling : ttl.lastElementChild;
    if (!tsw) {
      tsw = { name: txt.textContent, fn: null, chev: el('span', { class: 'k-chev', 'aria-hidden': 'true', html: icon('down') }) };
      ttl.addEventListener('click', function () { if (tsw.fn) { sfx('tap'); tsw.fn(); } });
      ttl.addEventListener('keydown', function (e) { if (tsw.fn && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tsw.fn(); } });
    }
    tsw.fn = text ? onClick : null;
    txt.textContent = text || tsw.name;
    if (text) {
      if (!tsw.chev.parentNode) ttl.appendChild(tsw.chev);
      ttl.classList.add('k-switch'); ttl.setAttribute('role', 'button'); ttl.setAttribute('tabindex', '0');
      ttl.setAttribute('aria-label', text + '. ' + (label || 'Choose another'));
    } else {
      if (tsw.chev.parentNode) tsw.chev.remove();
      ttl.classList.remove('k-switch'); ttl.removeAttribute('role'); ttl.removeAttribute('tabindex'); ttl.removeAttribute('aria-label');
    }
    requestAnimationFrame(fitBar);
  }
  // Home screen sections in the order you set in Preferences (gn_cat_order: [cat ids]); new sections go at the end
  function catsOrdered() {
    var base = typeof GAME_CATS !== 'undefined' ? GAME_CATS.slice() : [], order = [];
    try { order = JSON.parse(lsGet('gn_cat_order', '[]')) || []; } catch (e) {}
    if (!Array.isArray(order) || !order.length) return base;
    var at = function (c) { var i = order.indexOf(c.id); return i < 0 ? 1000 + base.indexOf(c) : i; };
    return base.sort(function (a, b) { return at(a) - at(b); });
  }
  // Sections switched off in Preferences (gn_cat_off: [cat ids]): their games leave the home screen, its search and
  // Surprise; the games themselves stay put (switch the section back on and they're all there)
  function catsOff() { try { var a = JSON.parse(lsGet('gn_cat_off', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function catOn(id) { return catsOff().indexOf(id) < 0 && !pcCatOff(id); }
  // Parent controls (fgh_pc, kept by sync.js from the account): sections and games a parent turned off, and their timer
  function pcGet() { try { var p = JSON.parse(lsGet('fgh_pc', 'null')); return p && p.parents && Object.keys(p.parents).length ? p : null; } catch (e) { return null; } }
  function andList(n) { return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; }
  function pcNames(p) { p = p || pcGet(); return p ? andList(Object.keys(p.parents).map(function (c) { return p.parents[c].name; })) : ''; }
  function pcCatOff(id) { var p = pcGet(); return !!(p && p.cats && p.cats.indexOf(id) >= 0); }
  // Games switched off in the Home screen sheet (gn_games_off: [game ids]): off the home screen, its search and
  // Surprise, like a section that's off; the game page itself still opens from a link
  function gamesOff() { try { var a = JSON.parse(lsGet('gn_games_off', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function gameOff(id) { return gamesOff().indexOf(id) >= 0; }
  // A section's own order of games (gn_game_order: {section id: [game ids]}, follows the PIN): arranged by dragging in
  // the Home screen sheet; with none the section is A to Z, and a game the order doesn't name yet comes after it, A to Z
  function gameOrders() { try { var o = JSON.parse(lsGet('gn_game_order', '{}')); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function byName(a, b) { return String(a.name).localeCompare(String(b.name)); }
  function sortCat(cat, games) {
    var o = gameOrders()[cat], gs = (games || []).slice().sort(byName);
    if (!Array.isArray(o) || !o.length) return gs;
    var ix = {}; o.forEach(function (id, i) { ix[id] = i; });
    return gs.sort(function (a, b) { var x = ix[a.id], y = ix[b.id]; return x != null && y != null ? x - y : x != null ? -1 : y != null ? 1 : byName(a, b); });
  }
  function setCatOrder(cat, ids) { var o = gameOrders(); if (ids) o[cat] = ids; else delete o[cat]; lsSet('gn_game_order', JSON.stringify(o)); }
  // Favorites as games, in the order they were arranged (fav_games holds page addresses: games/<page>.html)
  function hrefsOf(g) { return [g.play, g.score, g.id].filter(Boolean).map(function (k) { return 'games/' + k + '.html'; }); }
  function favGames() {
    var all = typeof GAMES !== 'undefined' ? GAMES : [], seen = {}, out = [];
    favs().forEach(function (h) { for (var i = 0; i < all.length; i++) { var g = all[i]; if (!seen[g.id] && hrefsOf(g).indexOf(h) >= 0) { seen[g.id] = 1; out.push(g); break; } } });
    return out;
  }
  function isFavG(g) { var f = favs(); return hrefsOf(g).some(function (h) { return f.indexOf(h) >= 0; }); }
  function writeFavs(a) {
    lsSet('fav_games', JSON.stringify(a)); lsSet('fav_games_updated_at', String(Date.now()));
    try { if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite('fav_games'); } catch (e) {}
  }
  function toggleFavG(g) {
    var hs = hrefsOf(g), on = isFavG(g), f = favs().filter(function (h) { return hs.indexOf(h) < 0; });
    if (!on) f.push('games/' + (g.play || g.id) + '.html');
    writeFavs(f); return !on;
  }
  // favorites put in this order (each keeps the address it was saved under; any the catalog doesn't know stay at the end)
  function setFavOrder(gs) {
    var f = favs(), out = [];
    gs.forEach(function (g) { var hs = hrefsOf(g); for (var i = 0; i < f.length; i++) if (hs.indexOf(f[i]) >= 0) { out.push(f[i]); break; } });
    f.forEach(function (h) { if (out.indexOf(h) < 0 && !gs.some(function (g) { return hrefsOf(g).indexOf(h) >= 0; })) out.push(h); });
    writeFavs(out);
  }
  function gameOn(g) { var p = pcGet(); if (g && gameOff(g.id)) return false; return !p || !g || ((p.games || []).indexOf(g.id) < 0 && (p.cats || []).indexOf(g.cat) < 0); }
  function catName(id) { try { for (var i = 0; i < GAME_CATS.length; i++) if (GAME_CATS[i].id === id) return GAME_CATS[i].name; } catch (e) {} return ''; }
  function findGameSafe(k) { try { return typeof findGame === 'function' ? findGame(k) : null; } catch (e) { return null; } }

  // Names of people this household plays with: the Frequent Players list first,
  // then anyone who appears in saved game history (which syncs across devices).
  // Computer opponents get a random famous robot / AI / alien name.
  var CPU_NAMES = ['HAL 9000', 'Linguo', 'Johnny 5', 'WALL-E', 'EVE', 'Optimus Prime', 'Bender', 'C-3PO', 'R2-D2',
    'Rocky', 'BB-8', 'K-2SO', 'Baymax', 'Data', 'Marvin', 'KITT', 'Rosie', 'Iron Giant', 'Robby', 'T-800',
    'Sonny', 'Stitch', 'E.T.', 'ALF', 'Groot', 'Bumblebee', 'Megatron', 'Gort', 'Number 5', 'Dewey', 'Huey',
    'Wheatley', 'Bishop', 'Ash', 'JARVIS', 'Ultron', 'Vision', 'Chappie', 'Mother', 'Klaatu'];
  function cpuNames(n, avoid, maxLen) {
    var pool = CPU_NAMES.filter(function (x) { return (avoid || []).indexOf(x) < 0 && (!maxLen || x.length <= maxLen); }), out = [];
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
  }
  var NOT_NAMES = /^(you|me|computer|cpu|ai|dealer|bank|house|player\s*\d+|p\d|robo|chip|bolt|pixel|sprocket|gizmo|widget|north|south|east|west|team\s*\d+)$/i;
  function isPersonName(n) {
    n = String(n || '').trim();
    if (!n || n.length > 14 || NOT_NAMES.test(n)) return false;
    if (/&|\/|\+| and /i.test(n)) return false;   // team names like "Tim & Jamie"
    var l = n.toLowerCase();
    return !CPU_NAMES.some(function (c) { return c.toLowerCase() === l; });
  }
  // Board games record "Tim (White)" so history shows who had which side; the
  // person is still just "Tim".
  function baseName(n) { return String(n || '').replace(/\s*\([^()]{1,12}\)\s*$/, '').trim(); }
  function hiddenNames() { try { return JSON.parse(lsGet('gn_hidden_names', '[]')) || []; } catch (e) { return []; } }
  function nameCounts() { try { return JSON.parse(lsGet('gn_name_counts', '{}')) || {}; } catch (e) { return {}; } }
  function countPlays(list) {
    var c = nameCounts();
    list.forEach(function (n) { var k = n.toLowerCase(); c[k] = (c[k] || 0) + 1; });
    lsSet('gn_name_counts', JSON.stringify(c));
  }
  // Frequent players: the one list of people this household plays with.
  // Stored in 'frequent_players' (players.js). Names that appear in saved game
  // history (which syncs across devices) are added to it automatically unless
  // someone removed them. Ordered by how often each person has played.
  function fpRead() { try { var a = JSON.parse(lsGet('frequent_players', '[]')); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string' && x.trim(); }) : []; } catch (e) { return []; } }
  function fpWrite(a) { lsSet('frequent_players', JSON.stringify(a)); }
  // People in saved history. Computer players (cpu: true, like poker's named opponents) aren't people;
  // historyNames.bots holds the names that only ever appear as computer players.
  function historyNames() {
    var seen = {}, bots = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i); if (!k || k.indexOf('gh_') !== 0) continue;
        var list = JSON.parse(localStorage.getItem(k) || '[]');
        if (!Array.isArray(list)) continue;
        list.forEach(function (e) {
          (e && Array.isArray(e.players) ? e.players : []).forEach(function (p) {
            var n = baseName((p && (p.name || p)) || '');
            if (!isPersonName(n)) return;
            var key = n.toLowerCase();
            if (p && (p.cpu || p.bot)) { bots[key] = 1; return; }
            seen[key] = seen[key] || { n: n, c: 0 }; seen[key].c++;
          });
        });
      }
    } catch (e) {}
    Object.keys(seen).forEach(function (k) { delete bots[k]; });
    historyNames.bots = bots;
    return seen;
  }
  function knownNames() {
    var hidden = hiddenNames().map(function (x) { return x.toLowerCase(); });
    var fp = [], have = {}, hist = historyNames(), changed = false, bots = historyNames.bots || {}, counts0 = nameCounts(), roster = plRead();
    // Fold "Tim (White)" back into "Tim" (older games added these as separate people)
    fpRead().forEach(function (n) {
      var b = baseName(n), k = b.toLowerCase();
      if (b !== n) changed = true;
      if (!b || have[k]) { changed = true; return; }
      // a computer player that older history scans added: nobody picked them for a game or added them on purpose
      if (bots[k] && !counts0[k] && !(roster[k] && !roster[k].h)) { changed = true; return; }
      have[k] = true; fp.push(b);
    });
    Object.keys(hist).forEach(function (k) {
      if (!have[k] && hidden.indexOf(k) < 0 && !guestMap()[k]) { fp.push(hist[k].n); have[k] = true; changed = true; }   // (a guest for one night stays off the list)
    });
    if (changed) fpWrite(fp);
    var counts = nameCounts();
    var list = fp.filter(function (n) { return isPersonName(n) && hidden.indexOf(n.toLowerCase()) < 0; });
    var order = {}; list.forEach(function (n, i) { order[n.toLowerCase()] = i; });
    function plays(n) { var k = n.toLowerCase(); return (counts[k] || 0) + (hist[k] ? hist[k].c : 0); }
    return list.sort(function (a, b) { return plays(b) - plays(a) || order[a.toLowerCase()] - order[b.toLowerCase()]; });
  }
  function playsOf(n) { var k = String(n).toLowerCase(), h = historyNames(); return (nameCounts()[k] || 0) + (h[k] ? h[k].c : 0); }

  // ── Guests ── someone who plays tonight and isn't kept on the frequent players list (Tim, 2026-12-30: "each game setup
  // needs an option to add additional human guests or saved human frequent players"). gn_guests {name key: {n, t: when
  // added}}: offered in every setup for GUEST_MS after that; the record stays, so the games they are in never put them on
  // the list. The star beside a new name saves them there instead.
  var GUEST_MS = 14 * 36e5;
  function guestMap() { try { var m = JSON.parse(lsGet('gn_guests', '{}')); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; } catch (e) { return {}; } }
  function guestTonight(n) { var r = guestMap()[avKey(n)]; return !!r && Date.now() - r.t < GUEST_MS; }
  function guestGone(n) { var k = avKey(n); return !!guestMap()[k] && !guestTonight(n) && !fpRead().some(function (x) { return avKey(x) === k; }); }
  function guestNames() { var m = guestMap(); return Object.keys(m).filter(function (k) { return guestTonight(k); }).sort(function (a, b) { return m[a].t - m[b].t; }).map(function (k) { return m[k].n; }); }
  function guestDrop(n) { var m = guestMap(), k = avKey(n); if (m[k]) { delete m[k]; lsSet('gn_guests', JSON.stringify(m)); } }
  // someone new, from a setup: kept on the list (keep) or here for tonight
  function addPerson(n, keep) {
    n = String(n || '').trim(); if (!isPersonName(n)) return;
    if (keep) { if (!fpRead().some(function (x) { return avKey(x) === avKey(n); })) fpWrite(fpRead().concat([n])); unhide(n, true); guestDrop(n); }
    else if (!fpRead().some(function (x) { return avKey(x) === avKey(n); })) { var m = guestMap(); m[avKey(n)] = { n: n, t: Date.now() }; lsSet('gn_guests', JSON.stringify(m)); }
  }

  // Sheet: pick one of the regulars (the 5 who play most on top, then everyone else A to Z), or type a new name.
  function pickName(onPick, o) {
    o = o || {};
    // inside the home screen's game sheet the frame is too short for a picker: the home screen shows it, full height
    if (IN_SHEET) {
      var onN = function (e) {
        if (e.origin !== location.origin || !e.data || e.data.kitSheet !== 'name') return;
        window.removeEventListener('message', onN);
        if (e.data.name) onPick(e.data.name); else if (o.onClose) o.onClose();
      };
      window.addEventListener('message', onN);
      try { parent.postMessage({ kitSheet: 'pick', taken: o.taken || [], title: o.title }, location.origin); } catch (e) {}
      return;
    }
    var taken = (o.taken || []).map(function (x) { return String(x || '').toLowerCase(); });
    var box = el('div', { class: 'k-names' }), s;
    var names = knownNames();
    if (!names.length) box.appendChild(el('p', { class: 'muted', text: 'No frequent players yet. Type a name below and it will be saved for next time.' }));
    var top = names.length > 6 ? names.slice(0, 5) : names, rest = names.length > 6 ? names.slice(5).sort(function (a, b) { return a.localeCompare(b); }) : [];
    if (rest.length) box.appendChild(el('div', { class: 'label', style: { margin: '0 2px' }, text: 'Most frequent' }));
    top.concat(rest).forEach(function (n, j) {
      if (rest.length && j === top.length) box.appendChild(el('div', { class: 'label', style: { margin: '10px 2px 0' }, text: 'Everyone else' }));
      var used = taken.indexOf(n.toLowerCase()) >= 0;
      box.appendChild(el('button', { type: 'button', class: 'k-name' + (used ? ' used' : ''), disabled: used, onclick: function () { s.close(); sfx('pop'); haptic('light'); onPick(n); } }, [
        avMarked(n, 'var(--surface-3)'),
        el('span', { class: 'grow', text: n }),
        whoMark(n) === 'me' ? el('span', { class: 'dim', text: 'you' }) : null,
        used ? el('span', { class: 'dim', text: 'playing' }) : null
      ]));
    });
    var inp = el('input', { class: 'input', maxlength: 14, placeholder: 'New name', 'data-osk': 'name', enterkeyhint: 'done', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false' });
    function addNew() {
      var v = inp.value.trim(); if (!v) return;
      if (!fpRead().some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) fpWrite(fpRead().concat([v]));
      unhide(v); s.close(); sfx('pop'); onPick(v);
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') addNew(); });
    var foot = el('div', { class: 'row', style: { 'margin-top': '14px' } }, [inp, el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: 'Add', onclick: addNew })]);
    var node = el('div', null, [box, foot, el('button', { type: 'button', class: 'btn btn-ghost btn-block', style: { 'margin-top': '8px' }, html: icon('pencil') + '<span>Edit frequent players</span>', onclick: function () { s.close(); managePlayers(); } })]);
    s = sheet({ title: o.title || 'Who is it?', node: node, onClose: o.onClose });
  }
  // Roster edits sync with the account (localStorage fgh_players_at, synced as 'players'): each name's newest
  // change wins on every device, so a removed player stays removed after a reinstall or on another phone.
  var PL_KEY = 'fgh_players_at';
  function plRead() { try { var m = JSON.parse(lsGet(PL_KEY, '{}')); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; } catch (e) { return {}; } }
  function plMark(n, hidden) {
    n = String(n || '').trim(); if (!n) return;
    var m = plRead(); m[n.toLowerCase()] = { n: n, t: Date.now(), h: hidden ? 1 : 0 }; lsSet(PL_KEY, JSON.stringify(m));
    try { if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite(PL_KEY); } catch (e) {}
  }
  function hideName(n) {
    var h = hiddenNames(); if (h.indexOf(n) < 0) h.push(n); lsSet('gn_hidden_names', JSON.stringify(h));
    plMark(n, true);
  }
  // added: the player was added on purpose (not just typed into a game), so other devices list them too
  function unhide(n, added) {
    var k = String(n).toLowerCase(), was = hiddenNames().some(function (x) { return x.toLowerCase() === k; });
    var h = hiddenNames().filter(function (x) { return x.toLowerCase() !== k; });
    lsSet('gn_hidden_names', JSON.stringify(h));
    if (was || added) plMark(n, false);
    if (added) guestDrop(n);
  }
  // Frequent players editor: add, rename, remove. Used in a sheet (game menu,
  // home menu, name picker) and full-page on games/players.html.
  function playersPanel() {
    var wrap = el('div'), list = el('div', { class: 'k-names', 'data-live': '1' });
    list._paint = function () { paint(); };
    function paint() {
      list.innerHTML = '';
      // people who linked you from their phone, waiting for your answer
      reqRows(paint).forEach(function (row) { list.appendChild(row); });
      var names = knownNames();
      if (!names.length && !linkReqs().length) list.appendChild(el('p', { class: 'muted', text: 'No frequent players yet. Add the people you play with.' }));
      names.forEach(function (n) {
        var p = playsOf(n);
        list.appendChild(el('div', { class: 'k-name' }, [
          el('button', { type: 'button', class: 'av-btn', 'aria-label': 'Change ' + poss(n) + ' avatar', title: 'Change avatar', onclick: function () { avatarEdit(n, paint); } }, [avEl(n, null, 'var(--surface-3)')]),
          el('span', { class: 'grow' }, [el('span', { text: n }), (function () {
            var r = window.FGHSync && FGHSync.linkOf && FGHSync.linkOf(n);
            if (r && !r.hs && !r.gone) return el('small', { class: 'k-plays k-wait', text: 'Waiting to accept' });
            var ini = iniOf(n), bits = [];
            if (ini) bits.push(ini);
            if (p) bits.push(p + (p === 1 ? ' game' : ' games'));
            return bits.length ? el('small', { class: 'k-plays' }, bits.map(function (b) { return el('span', { text: b }); })) : null;   // (initials and games played, each in its own place)
          })()]),
          // the signed-in person is already themselves: no link button for them
          whoMark(n) === 'me' ? el('span', { class: 'k-you', text: 'You' }) : el('button', { type: 'button', class: 'icon-btn' + (function () { var r = window.FGHSync && FGHSync.linkOf && FGHSync.linkOf(n); return r ? (r.hs ? ' lk-on' : ' lk-wait') : ''; })(), 'aria-label': 'Link ' + n + ' to their profile', title: 'Link to their profile', html: icon('link'), onclick: function () { linkSheet(n, paint); } }),
          el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Edit ' + n, html: icon('pencil'), onclick: function () {
            var inp = el('input', { class: 'input', maxlength: 14, value: n, 'data-osk': 'name', enterkeyhint: 'done', autocomplete: 'off' }), s2;
            var ini0 = iniOf(n), iin = el('input', { class: 'input k-ini-in', maxlength: 3, value: ini0, placeholder: 'ABC', 'data-osk': 'letters', 'data-osk-space': 'off', enterkeyhint: 'done', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false' });
            iin.addEventListener('input', function () { var c = iniClean(iin.value); if (c !== iin.value) iin.value = c; });
            var form = el('div', { class: 'k-edit' }, [el('div', { class: 'label', text: 'Name' }), inp, el('div', { class: 'label', text: 'Arcade initials' }), iin]);
            function go() {
              var v = inp.value.trim(), iv = iniClean(iin.value); s2.close();
              if (iv !== ini0 && (iv.length >= 2 || !iv)) iniSet(v && v !== n ? v : n, iv);
              if (!v || v === n) { paint(); return; }
              if (ini0 && iv === ini0) { iniSet(v, ini0); iniSet(n, ''); }   // the initials go with the new name
              var fp = fpRead().map(function (x) { return x.toLowerCase() === n.toLowerCase() ? v : x; });
              fpWrite(fp);
              var c = nameCounts(), ok = n.toLowerCase(), nk = v.toLowerCase();
              if (c[ok]) { c[nk] = (c[nk] || 0) + c[ok]; delete c[ok]; lsSet('gn_name_counts', JSON.stringify(c)); }
              hideName(n); unhide(v, true);
              sfx('good'); paint();
            }
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
            iin.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
            s2 = sheet({ title: 'Edit ' + n, node: form, actions: [{ label: 'Save', primary: true, keep: true, onClick: go }, { label: 'Cancel', cls: 'btn-ghost' }] });
            setTimeout(function () { inp.focus(); inp.select(); }, 350);
          } }),
          el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Remove ' + n, html: icon('close'), onclick: function () {
            fpWrite(fpRead().filter(function (x) { return x.toLowerCase() !== n.toLowerCase(); }));
            hideName(n);
            sfx('tap'); toast(n + ' removed'); paint();
          } })
        ]));
      });
    }
    var inp = el('input', { class: 'input', maxlength: 14, placeholder: 'Add a player', 'data-osk': 'name', enterkeyhint: 'done', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false' });
    function add() {
      var v = inp.value.trim(); if (!v) return;
      if (!fpRead().some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) fpWrite(fpRead().concat([v]));
      unhide(v, true); inp.value = ''; sfx('pop'); paint();
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
    wrap.appendChild(el('p', { class: 'muted', style: { 'margin-bottom': '12px' }, text: 'These names are offered whenever a game asks who’s playing, most played first.' }));
    wrap.appendChild(list);
    wrap.appendChild(el('div', { class: 'row', style: { 'margin-top': '14px' } }, [inp, el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: 'Add', onclick: add }),
      el('button', { type: 'button', class: 'icon-btn lk-scanb', 'aria-label': 'Link a friend with their code', title: 'Link a friend', html: icon('qrscan'), onclick: function () { sfx('pop'); friendSheet(); } })]));
    paint();
    return wrap;
  }
  function managePlayers(onDone) {
    sheet({ title: 'Frequent players', node: playersPanel(), actions: [{ label: 'Done', cls: 'btn-soft' }], onClose: function () { if (onDone) onDone(); } });
  }

  // ── Setup screen ──────────────────────────────────────────────────────────
  // Every game's setup offers the same ways to play, in the same order, with the same cards:
  //   solo    Just me          one person, nobody to beat
  //   cpu     vs Computer      you (seat 1) against computer players
  //   local   Pass & play      people taking turns on this device; with cpu:'mix' any seat but the first can be a robot
  //   online  Play online      each player on their own device
  // Kit.modes(['cpu', 'local']) builds the cards. A game whose saved games know its own mode ids keeps them:
  // Kit.modes([{id:'2p', kind:'local'}]) draws the standard card under the game's id. An entry can override
  // desc (one short line about this game) and, rarely, title or icon. Cards come out in the standard order
  // whatever order they're given in; a kind of the game's own sits right after the standard card listed before it.
  var MODE_KINDS = {
    solo:   { icon: 'user',  title: 'Just me',     desc: 'One player' },
    cpu:    { icon: 'bot',   title: 'vs Computer', desc: 'You against computer players' },
    local:  { icon: 'users', title: 'Pass & play', desc: 'Take turns on this phone', mix: 'Take turns on this phone, with computer players if you like' },
    online: { icon: 'globe', title: 'Play online', desc: 'Each player on their own device' }
  };
  var MODE_ORDER = ['solo', 'cpu', 'local', 'online'];
  function modes(list) {
    var last = 0;   // a kind of the game's own stays right after the standard card before it in the list
    var out = (list || []).map(function (m, i) {
      if (typeof m === 'string') m = { id: m };
      var kind = m.kind || m.id, k = MODE_KINDS[kind] || {};
      var r = MODE_ORDER.indexOf(kind); if (r >= 0) last = r;
      return { id: m.id, kind: kind, icon: m.icon || k.icon || 'sparkle', title: m.title || k.title || m.id, desc: m.desc, _o: (r < 0 ? last : r) * 100 + i };
    });
    out.sort(function (a, b) { return a._o - b._o; });
    out.forEach(function (m) { delete m._o; });
    return out;
  }
  // Kit.depth({key, levels:[{id, title, desc, feats:[..]}], value, host, onPick(id)})
  //   How deep a game goes (Stock Market, Sportsbook). With host: the first-load screen in it, the game's name on top
  //   and Start at the bottom. Without: the same choice in a sheet (from the game's menu). Each level shows what it
  //   adds (bright) over the ones before (dim) and a depth gauge; the pick is stored under key (it follows the PIN).
  //   Kit.depth.get(key, dflt)
  function depthGet(key, d) { try { var v = JSON.parse(lsGet(key, 'null')); return v || d; } catch (e) { return d; } }
  function depth(o) {
    var cur = o.value || depthGet(o.key, null) || o.levels[0].id, list = el('div', { class: 'k-depth' }), sh = null;
    function paint() {
      list.innerHTML = '';
      o.levels.forEach(function (L, li) {
        var on = L.id === cur, feats = el('span', { class: 'fe' + (li ? ' plus' : '') });
        if (li) feats.appendChild(el('span', { class: 'pl', 'aria-label': 'Adds', html: icon('plus') }));   // (everything above, plus these)
        L.feats.forEach(function (f) { feats.appendChild(el('span', { class: 'new', text: f })); });
        var bars = el('span', { class: 'bars', 'aria-hidden': 'true' });
        for (var b = 0; b < o.levels.length; b++) bars.appendChild(el('i', { class: b <= li ? 'f' : '' }));
        list.appendChild(el('button', { type: 'button', class: 'dl' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: function () {
          if (cur === L.id) return; cur = L.id; sfx('tap'); haptic('light'); paint();
        } }, [bars, el('span', { class: 'tx' }, [el('span', { class: 't', text: L.title }), el('span', { class: 'd', text: L.desc }), feats]), el('span', { class: 'ok', html: icon('check') })]));
      });
    }
    paint();
    function done() { lsSet(o.key, JSON.stringify(cur)); o.onPick && o.onPick(cur); }
    if (!o.host) {
      sh = sheet({ title: o.sheetTitle || 'How deep to go', node: list, actions: [{ label: 'Done', primary: true, onClick: done }] });
      return sh;
    }
    var host = o.host; host.innerHTML = '';
    var wrap = el('div', { class: 'setup k-depth-screen' + (host.classList.contains('stage') ? '' : ' stage') });
    wrap.appendChild(el('div', { class: 'setup-hero' + (game && window.GameIcon ? ' k-row' : '') }, [
      game && window.GameIcon ? el('div', { class: 'k-hero-ic', html: GameIcon(game.id) }) : null,
      el('h1', { text: o.title || (game && game.name) || '' })]));
    wrap.appendChild(el('h2', { class: 'k-depth-q', text: o.question || 'How deep do you want to go?' }));
    wrap.appendChild(list);
    wrap.appendChild(el('p', { class: 'k-depth-later', html: icon('more') + '<span>Change it any time in the menu</span>' }));
    wrap.appendChild(el('div', { class: 'k-startdock' }, [el('button', { type: 'button', class: 'btn btn-primary btn-lg btn-block k-start', text: o.start || "Let's go", onclick: function () { sfx('pop'); haptic('medium'); done(); } })]));
    host.appendChild(wrap);
    try { window.scrollTo(0, 0); } catch (e) {}
    return { el: wrap };
  }
  depth.get = depthGet;
  // Kit.setup(rootEl, {
  //   modes:   [{id, kind, icon, title, desc}]  icon = a Kit.icon name          optional mode cards (see Kit.modes)
  //   mode:    default mode id (modeLocked: true = use it even if a different mode was picked last time)
  //   players: {min, max, count, names:true, cpu:(mode)=>bool|'seats'|'mix', seatLabel}
  //            cpu 'seats': every seat but the first is a computer. 'mix': every seat but the first has a
  //            person/robot switch (the robot button at the end of its row); cfg.players carries cpu per seat.
  //            onlineBots: true = a game on online.js whose table takes the robots seated in the setup (the
  //            host's device plays them); the Play online review shows them. TurnNet games say so with info().bots.
  //            The setup shows who's playing on one line (the people from last time); a tap opens the players
  //            sheet (playersSheet) for how many, who sits where, robots and their skill. The returned
  //            object's seats() gives [{name, cpu}] as it stands, for a game that shows something per seat
  //            (and redraw() draws the Players card again, for a game whose sides change outside the setup: Axis & Allies)
  //   options: [{id, label, choices:[[value,label],...], value, help, when:(mode, options, count)=>bool}]  segmented pickers
  //            help: plain-language explanation shown by a tappable "?" next to
  //            the label. A choice can carry its own note as a third item,
  //            [value, label, help]; the note for the chosen value shows too.
  //            Or {id, value, render:(value, set, {count, seats})=>node, summary:(value)=>text, reviewLabel}: the game draws its own picker (with a summary and a label or reviewLabel, the Play online review lists it).
  //            onPick:(value, options) runs when a choice is tapped and may set other options too (a preset).
  //   intro:   (no longer shown: the setup screen shows just the game's name)
  //   start:   button label
  //   alt:     {label, icon, onClick(cfg)}  another way in of the game's own (Bingo's Call only): a picture behind Mode
  //   net:     fn(cfg)  a game with an online lobby of its own (Lorcana): Own devices opens it
  //   tv:      {onStart(cfg)}  On the TV: this device shows the game, everyone plays from their own (behind Mode)
  //   The start screen (Tim, 2026-12-30, "Build it"): up to three tiles, Who, Mode and Rules, over one Play button. A tile's
  //   choices open above the tiles, which never move; anything a game adds to its setup shows with the rules, or
  //   behind Mode when it says data-mx="way" (and data-mxv, the few words for the Mode tile).
  //   onStart: function(cfg)   cfg = {mode, players:[{name,cpu,color}], options:{}}
  // })
  // "Phone" in setup text reads oddly on an iPad: say what the device is
  // ── Ways to play ────────────────────────────────────────────────────────────
  // How a game is played, the same five everywhere (Tim, 2026-12-30, from the concept he picked, "The Mix"): each is a
  // little picture on a color of its own. games.js gives every game its ways (`ways`), the home screen filters by them,
  // and a setup shows them behind its Mode tile. tv: a game whose setup passes `tv` (Kit.setup) has it.
  var WAYS = {
    solo:  { t: 'Just me', c: '#8fd0ff' },
    pass:  { t: 'Pass & play', c: '#ffb0bd' },
    own:   { t: 'Own devices', c: '#93e3cf' },
    tv:    { t: 'On the TV', c: '#c9b8ff' },
    score: { t: 'Keep score', c: '#ffc988' }
  };
  var WAY_INK = 'stroke="#0b0a1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  function wayMan(x, y, c, s, back) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><path d="M-17 31v-5q0-14 17-14t17 14v5z" fill="' + c + '" ' + WAY_INK + '/><circle r="11" fill="' + c + '" ' + WAY_INK + '/>' +
      (back ? '' : '<circle cx="-4" cy="-1" r="1.5"/><circle cx="4" cy="-1" r="1.5"/><path d="M-4 4q4 3.5 8 0" fill="none" stroke="#0b0a1a" stroke-width="1.7" stroke-linecap="round"/>') + '</g>';
  }
  function wayTel(x, y, r, s, f) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')"><rect x="-9" y="-15" width="18" height="30" rx="4" fill="#0b0a1a"/><rect x="-6.5" y="-12" width="13" height="24" rx="2" fill="' + f + '"/></g>'; }
  function wayCard(x, y, r, t, c) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"><rect x="-10" y="-15" width="20" height="30" rx="3" fill="#fff" ' + WAY_INK + '/><text y="6" text-anchor="middle" font-family="var(--display)" font-weight="800" font-size="16" fill="' + c + '">' + t + '</text></g>'; }
  // Kit.wayPic('pass', {c: [the people's colors], bot: 'e' | 'n' | 'h' | 'x' or '' (nobody to beat)}) -> the picture (SVG text)
  function wayPic(w, o) {
    o = o || {};
    var cs = (o.c && o.c.length > 1 ? o.c : ['#ffcf33', '#4aa3ff', '#ff7ab0']).slice(0, 5), n = cs.length, sc = n > 3 ? .82 : 1, b = '', me = o.c && o.c[0] || '#ffcf33';
    var X = function (i) { return 80 + (i - (n - 1) / 2) * Math.min(44, 140 / n); };
    var floor = '<rect y="84" width="160" height="20" fill="rgba(11,10,26,.13)"/>', table = '<path d="M14 88h132l8 16H6z" fill="#b8763a" stroke="#0b0a1a" stroke-width="2.4" stroke-linejoin="round"/>';
    if (w === 'solo') b = floor + wayMan(48, 54, me, 1.25) + '<path d="M62 84l22-10" ' + WAY_INK + ' fill="none"/><rect x="82" y="26" width="42" height="66" rx="8" fill="#0b0a1a"/><rect x="87" y="32" width="32" height="54" rx="4" fill="#3e3779"/>' +
      (o.bot === '' ? '<path d="M97 47l15 12-15 12z" fill="#ffd23f"/>' : '<svg x="88" y="42" width="30" height="30" viewBox="0 0 24 24">' + botHead(o.bot || 'n').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>');
    else if (w === 'pass') b = cs.map(function (c, i) { return wayMan(X(i), 50, c, sc); }).join('') + table + wayTel(X(0) + 10, 95, 78, .8, '#ffd23f') + '<path d="M' + (X(0) + 30) + ' 95H' + (X(n - 1) + 8) + 'm-8-5l8 5-8 5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
    else if (w === 'own') b = floor + cs.map(function (c, i) { return wayMan(X(i), 52, c, sc) + wayTel(X(i), 82, 0, .72, '#fff'); }).join('') + cs.slice(1).map(function (c, i) { var m = (X(i) + X(i + 1)) / 2; return '<path d="M' + (m - 8) + ' 24q8-8 16 0M' + (m - 4) + ' 30q4-4 8 0" fill="none" ' + WAY_INK + '/><circle cx="' + m + '" cy="35" r="1.8"/>'; }).join('');
    else if (w === 'tv') b = '<rect x="34" y="6" width="92" height="56" rx="6" fill="#0b0a1a"/><rect x="39" y="11" width="82" height="46" rx="3" fill="#ffd23f"/><path d="M70 22l24 12-24 12z" fill="#0b0a1a"/><path d="M66 68h28" ' + WAY_INK + '/>' + floor + cs.map(function (c, i) { return wayMan(X(i), 82, c, sc * .86, 1) + wayTel(X(i) + 17 * sc, 88, 18, .5, '#fff'); }).join('');
    else if (w === 'score') b = '<path d="M4 70h152l4 34H0z" fill="#b8763a" stroke="#0b0a1a" stroke-width="2.4"/>' + cs.slice(0, 3).map(function (c, i) { return wayMan([34, 80, 126][i], 34, c, .95); }).join('') + '<path d="M4 70h152" ' + WAY_INK + '/>' + wayCard(30, 78, -16, '7', '#e5263f') + wayCard(48, 75, -2, '3', '#1f66e0') + wayCard(66, 79, 13, '9', '#10a650') +
      '<g transform="translate(116 80) rotate(6)"><rect x="-22" y="-19" width="44" height="38" rx="5" fill="#0b0a1a"/><rect x="-18" y="-15" width="36" height="30" rx="2" fill="#fff"/><path d="M-12 -8v14M-7 -8v14M-2 -8v14M3 -8v14M-15 4L6 -6M12 -8v14" fill="none" stroke="#e5263f" stroke-width="2.2" stroke-linecap="round"/></g>';
    return '<svg class="k-way" viewBox="0 0 160 104" aria-hidden="true">' + b + '</svg>';
  }
  // the faces of a game under way, from its Keep playing entry's p ({w, h: names, b: skills}): overlapping, for a ticket
  function partyFaces(p, max) {
    var box = el('span', { class: 'k-few' }), i = 0; if (!p) return box;
    (p.h || []).forEach(function (n) { if (i < (max || 6)) box.appendChild(n ? avEl(n, null, playerColor(i)) : el('span', { class: 'avatar', style: { '--c': playerColor(i), color: inkFor(playerColor(i)) }, text: String(i + 1) })); i++; });
    (p.b || []).forEach(function (t) { if (i < (max || 6)) box.appendChild(botFace(t, playerColor(i))); i++; });
    if (i > (max || 6)) box.appendChild(el('span', { class: 'k-few-n', text: '+' + (i - (max || 6)) }));
    return box;
  }
  // a paused game's ticket: how it is being played on the way's color, where it stands, when, and who is in it.
  // r: a Keep playing entry ({label, ts, p}); said: the words for when (the home screen's "2 h ago")
  function ticket(r, said, fn, name) {
    var p = r.p || null, w = p && WAYS[p.w] ? p.w : null, lab = factParts(r.label || 'In progress');
    return el('button', { type: 'button', class: 'k-tk', 'aria-label': 'Keep playing ' + (name ? name + ', ' : '') + lab.join(', ') + ', ' + said, onclick: fn }, [
      el('span', { class: 'k-tk-w', style: { '--wc': w ? WAYS[w].c : 'color-mix(in srgb,var(--h,#8b7cff) 60%,#fff)' }, html: w ? wayPic(w, { c: (p.h || []).map(function (n, i) { return playerColor(i); }), bot: p.b && p.b.length ? botLevel(p.b[0]) : '' }) : icon('play') }),
      el('span', { class: 'k-tk-m' }, [el('b', { text: lab[0] || 'In progress' }), el('small', { text: [lab[1], said].filter(Boolean).join(', ') }), p ? partyFaces(p) : null]),
      el('span', { class: 'k-tk-go', html: icon('play') })]);
  }
  var bigScreen = Math.min(screen.width || 0, screen.height || 0) >= 700;
  function devWord(t) { return bigScreen && typeof t === 'string' ? t.replace(/\b(the|this|one|a) phone\b/gi, function (m, a) { return a + ' iPad'; }) : t; }
  // ── Who's playing, as chips ───────────────────────────────────────────────
  // seats [{name, cpu, tag (a robot's skill), anon}] in seat order; teams [[seat, ...], ...] or null. Sides are joined
  // the way people say them: partners with "&", the sides with "vs" (Jim & John vs Pete & Pam; Tim vs Huey).
  // Without teams the chips simply follow each other. pre: the class prefix ('k' on a game's page, 'qs' on the home sheet).
  function fitTokNames(box) {
    if (!box || !box.isConnected) return;
    [].forEach.call(box.querySelectorAll(':scope > * b, :scope > * > * b'), function (b) {
      b.style.fontSize = ''; var w = b.clientWidth; if (!w) return;
      var fs = parseFloat(getComputedStyle(b).fontSize), min = fs * 0.62, r = document.createRange();
      // the widest single word, measured unbroken
      var widest = function () { var m = 0; String(b.textContent).split(/\s+/).forEach(function (wd) { var s = el('span', { text: wd, style: { whiteSpace: 'nowrap', font: 'inherit' } }); b.appendChild(s); m = Math.max(m, s.offsetWidth); s.remove(); }); return m; };
      while (widest() > w + 0.5 && fs > min) { fs -= 0.5; b.style.fontSize = fs + 'px'; }
    });
  }
  function whoChips(seats, teams, pre) {
    pre = pre || 'k';
    // (Tim, 2026-11-14: "is there a better way of organizing these player panels so it looks more organized?") each
    // seat is a token in its seat's color, the name under it and a robot's skill under that, in even columns; partners
    // stand together on one plate and the sides face each other across "vs", as at the players sheet's table
    var box = el('span', { class: pre + '-chips ' + pre + '-toks' + (teams ? ' teams' : '') });
    function seat(t, i) {
      var c = playerColor(i), av = t.cpu ? botFace(t.tag, c)
        : t.anon ? el('span', { class: 'avatar', style: { '--c': c, color: inkFor(c) }, text: String(i + 1) }) : avMarked(t.name, c);
      // (a robot's skill is in its face, with the words kept for screen readers)
      var nl = String(t.name || '').length;
        // (at a casino game each person's bankroll stands under their name, what they sit down with: Tim, 2026-11-15)
        var mo = t.money, bank = mo && typeof mo.amt === 'number' ? el('small', { class: pre + '-bank' }, [el('b', { text: '$' + Math.round(mo.amt).toLocaleString('en-US') }),
          el('i', { text: mo.kind === 'buyin' ? 'buy-in' : mo.kind === 'table' ? 'table money' : 'bankroll' })]) : null;
        return el('span', { class: pre + '-tok' + (t.cpu ? ' bot' : '') }, [av, el('b', { class: nl >= 11 ? 'l2' : nl >= 8 ? 'l1' : null, text: t.name }), bank, t.cpu && t.tag ? el('span', { class: 'sr-only', text: t.tag }) : null]);
    }
    // (a name breaks only between words; one long word that doesn't fit its token eases down until it does, once the
    // card is on the page)
    requestAnimationFrame(function () { fitTokNames(box); evenToks(box); });
    try { new ResizeObserver(function () { evenToks(box); }).observe(box); } catch (e) {}
    if (!teams) { seats.forEach(function (t, i) { box.appendChild(seat(t, i)); }); return box; }
    teams.forEach(function (side, k) {
      // (partners joined by "&" on their side's plate, the way people say it: Tim, 2026-11-15, "make it clear which
      // players are being grouped on a team")
      var g = el('span', { class: pre + '-side' });
      side.filter(function (i) { return seats[i]; }).forEach(function (i, j) { if (j) g.appendChild(el('i', { class: pre + '-amp', text: '&', 'aria-hidden': 'true' })); g.appendChild(seat(seats[i], i)); });
      if (k) box.appendChild(el('i', { class: pre + '-vs', text: 'vs' }));
      box.appendChild(g);
    });
    return box;
  }
  // Rows of players are even (Tim, 2026-11-15: six players were four on top and two below; "keep it even if it has to go
  // to two lines"): when the tokens wrap, each row holds as many as the others, the last at most one fewer, centered.
  // Sides that wrap stack one over the other with "vs" on a line of its own between them.
  // The players swapped for a new count (Tim, 2026-11-16: "make player icons pop in and out kind of like bubbles moving
  // the others around into position as the player count goes up and down on the dial"): each player already seated
  // glides from where they were to where they now stand (growing or shrinking with the card's sizes), a new player pops
  // up out of nothing with a little overshoot, and one who leaves swells for a moment and shrinks away. Measured from
  // where each token is on the screen, mid-glide too, so quick turns of the dial chain smoothly; transform and opacity
  // only. A calm screen just swaps them.
  function bubbleSwap(oldEl, newEl) {
    if (!oldEl || !oldEl.parentNode || !newEl) return;
    var SEL = '.k-tok:not(.k-ghost), .qs-tok:not(.k-ghost)', VS = ':is(.k-vs,.qs-vs)';
    var olds = [].map.call(oldEl.querySelectorAll(SEL), function (t) { return { el: t, r: t.getBoundingClientRect() }; });
    var ov = oldEl.querySelector(VS), ovr = ov && ov.getBoundingClientRect();
    oldEl.parentNode.replaceChild(newEl, oldEl);
    try { fitTokNames(newEl); evenToks(newEl); } catch (e) {}
    var calm = false; try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (calm || !newEl.animate) return;
    var news = newEl.querySelectorAll(SEL), base = newEl.getBoundingClientRect();
    [].forEach.call(news, function (t, i) {
      var o = olds[i], q = t.getBoundingClientRect();
      if (o) {
        var dx = o.r.left - q.left, dy = o.r.top - q.top, k = o.r.width / (q.width || 1);
        if (Math.abs(dx) + Math.abs(dy) < .5 && Math.abs(k - 1) < .01) return;
        t.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
        t.style.transformOrigin = '0 0'; setTimeout(function () { t.style.transformOrigin = ''; }, 320);
      } else t.animate([{ transform: 'scale(.15)', opacity: 0 }, { transform: 'scale(1.14)', opacity: 1, offset: .55 }, { transform: 'scale(.97)', offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.3,.7,.3,1)' });
    });
    var nv = newEl.querySelector(VS);
    if (nv) { var nvr = nv.getBoundingClientRect(); if (ovr) nv.animate([{ transform: 'translate(' + (ovr.left - nvr.left) + 'px,' + (ovr.top - nvr.top) + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' }); else nv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); }
    // the ones who leave: a copy where they stood, in the new box (so it keeps the card's look), swelling and shrinking away
    for (var i = news.length; i < olds.length; i++) {
      var o = olds[i], g = o.el.cloneNode(true);
      g.classList.add('k-ghost'); g.removeAttribute('id');
      g.style.cssText = 'position:absolute;left:' + (o.r.left - base.left) + 'px;top:' + (o.r.top - base.top) + 'px;width:' + o.r.width + 'px;margin:0;pointer-events:none;z-index:2;';
      newEl.appendChild(g);
      var a = g.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.1)', opacity: .55, offset: .25 }, { transform: 'scale(.15)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,.8,.4)' });
      a.onfinish = a.oncancel = (function (x) { return function () { if (x.parentNode) x.parentNode.removeChild(x); }; })(g);
    }
  }
  // (at a desk the setup's tokens are a step larger: --dkc, 1 anywhere else)
  // (read from the setup's own style, so a phone or a tablet works nothing out for it)
  function tokStep(box) { var s = box.closest('.setup.k-dk'); return (s && parseFloat(s.style.getPropertyValue('--dkc'))) || 1; }
  function evenToks(box) {
    if (!box || !box.isConnected) return;
    // one or two players beside the dial stand larger, to fill the card the dial makes tall (Tim, 2026-11-16)
    // (where they fit side by side: two large tokens and the vs between take about 200px)
    if (box.closest('.has-n')) {
      if (!box.clientWidth) { requestAnimationFrame(function () { evenToks(box); }); return; }   // (a card just drawn has no width yet: on the next frame)
      var nt = box.querySelectorAll('.k-tok:not(.k-ghost), .qs-tok:not(.k-ghost)').length; box.classList.toggle('few', nt === 1 || (nt === 2 && box.clientWidth >= 200 * tokStep(box)));
    }
    if (box.classList.contains('teams')) {
      box.classList.remove('stack');
      var sides = box.querySelectorAll(':scope > [class$="-side"]');
      if (sides.length > 1 && [].some.call(sides, function (sd) { return Math.abs(sd.offsetTop - sides[0].offsetTop) > 4; })) box.classList.add('stack');
      return;
    }
    var toks = [].filter.call(box.children, function (c) { return !c.classList.contains('k-ghost'); }), n = toks.length; if (n < 2) return;
    box.style.paddingLeft = box.style.paddingRight = '';
    // beside the dial, a crowd of players takes smaller tokens rather than a tall column of rows (Tim, 2026-11-16, the
    // dial always upright at the left): one size smaller past two rows, two sizes past three (from the full token's
    // width, 66, so the choice never flips back and forth)
    if (box.closest('.has-n')) {
      var W0 = box.clientWidth + (box.classList.contains('crowd') || box.classList.contains('crowd2') ? 0 : 0), ts = tokStep(box), per66 = Math.max(1, Math.floor((W0 + 4) / (66 * ts + 4))), per52 = Math.max(1, Math.floor((W0 + 4) / (52 * ts + 4)));
      var c1 = Math.ceil(n / per66) > 2, c2 = c1 && Math.ceil(n / per52) > 3;
      box.classList.toggle('crowd', c1 && !c2); box.classList.toggle('crowd2', c2);
    }
    var W = box.clientWidth, tw = toks[0].offsetWidth; if (!W || !tw) return;
    var gap = parseFloat(getComputedStyle(box).columnGap) || 0, per = Math.max(1, Math.floor((W + gap) / (tw + gap)));
    if (n <= per) return;
    var rows = Math.ceil(n / per), k = Math.ceil(n / rows), pad = Math.max(0, (W - (k * (tw + gap) - gap)) / 2 - 1);
    box.style.paddingLeft = box.style.paddingRight = pad + 'px';
  }
  // A robot's token says how well it plays by itself (Tim, 2026-11-14: "incorporate it into the robot icon but not just as
  // a color", "be creative but professional", "a glow at the bottom for green, yellow, and then the fire", then "I liked
  // the nice and evil faces ... give hard a little bit of an actual flame coming up behind the icon"): the token's ring is
  // its seat's color, the color that player has in the game, for a robot as for a person (Tim: "it's helpful if the player
  // color matches the ring around the player"), and just inside the ring, past a thin dark gap, a glow in the skill's color. Easy smiles over a green glow, Normal looks on steadily over a gold one, and Hard glares with red eyes from in
  // front of a flame. The skill's own words (Easy, Normal, Hard, or a game's names for them) decide which.
  function botLevel(tag) {
    var t = String(tag || '').toLowerCase();
    var hum = { dry: 'd', silly: 's', puns: 'p', mixed: 'm' }[t]; if (hum) return hum;   // (a sense of humor, in Wisecrackers: Tim, 2026-12-31)
    if (/easy|begin|novice|gentle|casual|relax|kid|learn/.test(t)) return 'e';
    if (/expert|master|brutal|elite|champion/.test(t)) return 'x';
    if (/hard|tough|pro\b|shark|strong|sharp/.test(t)) return 'h';
    return 'n';
  }
  var BOT_FLAME = '<svg class="fl" viewBox="0 0 40 40" aria-hidden="true"><defs>' +
    '<linearGradient id="kBotF1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d9261a"/><stop offset=".5" stop-color="#ff5a1f"/><stop offset="1" stop-color="#ff9a2e"/></linearGradient>' +
    '<linearGradient id="kBotF2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb02e"/><stop offset="1" stop-color="#ffe98a"/></linearGradient></defs>' +
    '<g class="fg"><path fill="url(#kBotF1)" d="M20 1.5c1.6 5.6 7 8.4 8.6 14.4 1-2.4.6-4.6-.4-6.8 4.8 3.6 7 9.6 6 15.4C33 32 27 37 20 37S7 32 6 24.6c-.6-5 1.8-9.4 5-12.2-.2 3 .6 5.2 2.6 6.6-.8-7 2.4-12.6 6.4-17.5z"/>' +
    '<path fill="url(#kBotF2)" d="M20.4 12.5c1 4.4 5.6 7 5.6 12.2 0 4.2-2.8 7.3-6 7.3s-6-2.8-6-6.4c0-3.2 1.8-5.4 3.6-6.8 0 2 .8 3.2 2 3.6-.6-3.8.2-7 .8-9.9z"/></g></svg>';
  // The senses of humor: Dry doesn't so much as smile (eyes half shut), Silly has one big eye and its tongue out, Puns winks at
  // its own joke, and Mixed has an eye from each of the first two
  var BOT_LID = '<circle cx="9" cy="12.3" r="1.7" fill="#2f8fd6"/><path d="M6.9 9.2h4.2v2.5H6.9z" fill="#f3f1fb"/><path d="M6.9 11.6h4.2" stroke="#1b1c2e" stroke-width="1.4" stroke-linecap="round"/>', BOT_WIT = {
    d: ['#7fd4ff', BOT_LID + '<g transform="translate(6 0)">' + BOT_LID + '</g><path d="M9.8 15.7h4.4" stroke="#1b1c2e" stroke-width="1.4" stroke-linecap="round"/>'],
    s: ['#ff8fd0', '<circle cx="8.8" cy="11.2" r="2.5" fill="#fff" stroke="#e0379b" stroke-width="1.3"/><circle cx="9.5" cy="11.7" r="1.1" fill="#1b1c2e"/><circle cx="15.4" cy="11.8" r="1.3" fill="#e0379b"/><path d="M11.8 15.2h3v1.1a1.5 1.5 0 0 1-3 0z" fill="#ff4d74"/><path d="M9 14.9q3 1.1 6.2 0" fill="none" stroke="#1b1c2e" stroke-width="1.3" stroke-linecap="round"/>'],
    p: ['#ffb03a', '<circle cx="8.9" cy="11.4" r="1.6" fill="#e07400"/><path d="M13.4 11.9q1.5-1.7 3 0" fill="none" stroke="#e07400" stroke-width="1.7" stroke-linecap="round"/><path d="M8.2 13.9h7.6c-.3 2.1-1.8 3.1-3.8 3.1s-3.5-1-3.8-3.1z" fill="#1b1c2e"/><path d="M9.2 13.9h5.6v1H9.2z" fill="#fff"/>'],
    m: ['#c79bff', BOT_LID + '<circle cx="15.2" cy="11.2" r="2.4" fill="#fff" stroke="#e0379b" stroke-width="1.3"/><circle cx="14.6" cy="11.7" r="1" fill="#1b1c2e"/><path d="M9.6 15q2.4 1.8 4.8 0" fill="none" stroke="#1b1c2e" stroke-width="1.4" stroke-linecap="round"/>']
  };
  function botHead(lv) {
    var ink = '#1b1c2e', wit = BOT_WIT[lv], eyes = wit ? wit[1] : lv === 'e'
      ? '<path d="M7.6 12.4q1.4-1.5 2.8 0M13.6 12.4q1.4-1.5 2.8 0" fill="none" stroke="#10a650" stroke-width="1.7" stroke-linecap="round"/><path d="M10.2 15.1q1.8 1.2 3.6 0" fill="none" stroke="' + ink + '" stroke-width="1.3" stroke-linecap="round"/>'
      : lv === 'n'
        ? '<circle cx="9" cy="12" r="1.6" fill="#e8a200"/><circle cx="15" cy="12" r="1.6" fill="#e8a200"/><path d="M10.2 15.2h3.6" stroke="' + ink + '" stroke-width="1.3" stroke-linecap="round"/>'
        : '<path d="M7.2 9.7l3.4 1.3M16.8 9.7l-3.4 1.3" stroke="' + ink + '" stroke-width="1.5" stroke-linecap="round"/><circle cx="9.1" cy="12.6" r="1.45" fill="#ff3b1f"/><circle cx="14.9" cy="12.6" r="1.45" fill="#ff3b1f"/><path d="M10.2 15.9q1.8-1 3.6 0" fill="none" stroke="' + ink + '" stroke-width="1.3" stroke-linecap="round"/>';
    return '<svg class="hd" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4v2.4" stroke="#f3f1fb" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="2.9" r="1.6" fill="' + (wit ? wit[0] : lv === 'h' || lv === 'x' ? '#ff5a2a' : lv === 'e' ? '#5cff9f' : '#ffd34d') + '"/>' +
      '<rect x="2.6" y="10" width="2.2" height="4.4" rx="1" fill="#d9d7e6"/><rect x="19.2" y="10" width="2.2" height="4.4" rx="1" fill="#d9d7e6"/>' +
      '<rect x="4.4" y="6" width="15.2" height="12.2" rx="4.2" fill="#f3f1fb"/>' + eyes + '</svg>';
  }
  function botFace(tag, color) {
    var lv = botLevel(tag), head = botHead(lv);
    return el('span', { class: 'avatar botav bot-' + lv, style: { '--c': color }, title: tag || null, html:
      '<i class="glow"></i>' + (lv === 'x' ? BOT_FLAME : '') + head });
  }
  // How many are playing, with a − and a + either side of the number: the Players card's top right, in a setup and on
  // the home screen's game sheet. step(-1 | 1) changes it; a button at the end of the range fades.
  // How many are playing, as a dial like the number wheel of a briefcase lock (Tim, 2026-11-16: "instead of + and -, ...
  // a vertical dial that functions like a briefcase lock dial but styled for this game, and ... a horizontal version").
  // The numbers ride a drum behind a lit window: a drag or a flick turns it, a click and a tick of the phone on every
  // number that passes the window, and it settles on the nearest number; a tap on the number before or after the
  // window turns it one. When it comes to rest on a new number the count changes (step(+1 or -1) for each number
  // turned). Upright (.v) where the players stand in two rows and the card is tall, on its side where they fit in one
  // (the Players card sets the class, fitDial). The arrow keys turn it too.
  function countStepper(n, lo, hi, step) {
    var w = el('div', { class: 'k-wn k-dial v' + (hi >= 10 ? ' dd' : ''), role: 'spinbutton', tabindex: '0', 'aria-label': 'How many players', 'aria-valuemin': String(lo), 'aria-valuemax': String(hi), 'aria-valuenow': String(n), 'aria-valuetext': n + (n === 1 ? ' player' : ' players') });
    // The wheel is a prism of flat faces, a number on each, with a groove cut between one face and the next (Tim,
    // 2026-11-16: "instead of the dials being fully round, render them as flatter where the numbers are with grooves
    // between the numbers they click into place"). It is drawn in 3D once: each face is turned to its place round the
    // axle, and turning the wheel turns only the axle (one transform a frame). Past the first and the last number is an
    // end stop (Tim, the same day: "make it clear when dials can't go any further forward or backward"), a hatched face
    // the wheel can't turn past, which lights when it is hit.
    var STEP = 36, SIZE = 34, AP = SIZE / 2 / Math.tan(STEP / 2 * Math.PI / 180);   // (degrees a face, its height, the axle's distance)
    var drum = el('div', { class: 'k-dl-drum' }), faces = [], stops = [];
    for (var k = lo - 1; k <= hi + 1; k++) {
      var end = k < lo || k > hi, sh = el('i', { class: 'k-dl-sh' });
      var f = el('div', { class: 'k-dl-f' + (end ? ' stop' : '') }, [end ? el('i', { class: 'k-dl-stop' }) : el('b', { class: 'k-dl-n', text: String(k) }), sh]);
      faces.push({ k: k, el: f, sh: sh, vis: null, on: null }); drum.appendChild(f);
      if (end) stops.push(f.firstChild);
    }
    w.appendChild(drum); w.appendChild(el('i', { class: 'k-dl-win' }));
    var pos = n, raf = 0, anim = null, vert = null, lastI = n, drag = null, lastLocal = 0;
    // the count set from outside (the players sheet, the home screen's card catching up): the wheel turns to it, unless
    // a finger or the wheel's own motion is turning it now, or it turned a moment ago (the setup may still be catching up)
    w.__set = function (v) {
      v = Math.max(lo, Math.min(hi, +v || lo));
      if (v === n || drag || anim || performance.now() - lastLocal < 800) return;
      n = v; lastI = v; pos = v; w.setAttribute('aria-valuenow', String(v)); w.setAttribute('aria-valuetext', v + (v === 1 ? ' player' : ' players')); paint();
    };
    function V() { return w.classList.contains('v'); }
    function gap() { return SIZE; }
    // while a finger turns it, the wheel holds at each number and then gives to the next, so the number clicks into place
    function detent(p) { var k = Math.round(p), f = p - k; return k + .5 * Math.sign(f) * Math.pow(Math.abs(2 * f), 1.9); }
    function paint() {
      raf = 0; var v = V();
      if (v !== vert) {   // (the faces' places round the axle, for the way the wheel lies)
        vert = v;
        faces.forEach(function (F) { F.el.style.transform = (v ? 'rotateX(' + (-F.k * STEP) + 'deg)' : 'rotateY(' + (F.k * STEP) + 'deg)') + ' translateZ(' + AP.toFixed(2) + 'px)'; });
      }
      var p = drag ? detent(pos) : pos;
      drum.style.transform = 'translateZ(' + (-AP).toFixed(2) + 'px) ' + (vert ? 'rotateX(' + (p * STEP).toFixed(2) + 'deg)' : 'rotateY(' + (-p * STEP).toFixed(2) + 'deg)');
      faces.forEach(function (F) {
        var a = (F.k - p) * STEP, vis = Math.abs(a) < 96;
        if (vis !== F.vis) { F.vis = vis; F.el.style.visibility = vis ? '' : 'hidden'; }
        if (!vis) return;
        F.sh.style.opacity = Math.min(1, (1 - Math.cos(a * Math.PI / 180)) * 1.15).toFixed(3);
        var on = Math.abs(F.k - p) < .5; if (on !== F.on) { F.on = on; F.el.classList.toggle('on', on); }
      });
      var near = Math.round(p);
      if (near !== lastI && near >= lo && near <= hi) { lastI = near; sfx('tick'); haptic('tick'); }
      // the count changes as each number reaches the window, not when the wheel comes to rest (Tim, 2026-11-16: "i'm
      // imagining quick swipes up and down on the dial and want the visuals to keep up"); the players bubble in and out
      if (near !== n && near >= lo && near <= hi) {
        var dn = near - n; n = near; lastLocal = performance.now();
        w.setAttribute('aria-valuenow', String(n)); w.setAttribute('aria-valuetext', n + (n === 1 ? ' player' : ' players'));
        for (var s2 = 0; s2 < Math.abs(dn); s2++) step(dn > 0 ? 1 : -1, true);
      }
    }
    function draw() { if (!raf) raf = requestAnimationFrame(paint); }
    // turned against an end: the wheel gives a little toward the stop and springs back, the stop lights, a firm tick
    function hitStop(d) { var st = stops[d < 0 ? 0 : 1]; st.classList.remove('hit'); void st.offsetWidth; st.classList.add('hit'); haptic('medium'); sfx('tap'); }
    function bump(d) {
      hitStop(d); if (anim) cancelAnimationFrame(anim);
      var t0 = performance.now(), base = n;
      (function go(now) { var f = Math.min(1, (now - t0) / 320); pos = base + d * .28 * Math.sin(f * Math.PI) * (1 - f * .4); paint(); if (f < 1) anim = requestAnimationFrame(go); else { anim = null; pos = base; paint(); } })(t0);
    }
    function settle(to) {
      to = Math.max(lo, Math.min(hi, to));
      if (anim) cancelAnimationFrame(anim);
      var from = pos, t0 = performance.now(), dur = Math.min(420, 160 + Math.abs(to - from) * 90);
      (function go(now) {
        var f = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - f, 3);
        pos = from + (to - from) * e; paint();
        if (f < 1) { anim = requestAnimationFrame(go); return; }
        anim = null; pos = to; paint();
      })(t0);
    }
    // a drag: the drum follows the finger (past the first or last number it gives, like a rubber band)
    w.addEventListener('pointerdown', function (e) {
      if (e.button) return; e.stopPropagation();
      if (anim) { cancelAnimationFrame(anim); anim = null; }
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p0: pos, moved: false, hist: [[performance.now(), pos]] };
      try { w.setPointerCapture(e.pointerId); } catch (er) {}
    });
    w.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = V() ? e.clientY - drag.y : e.clientX - drag.x;
      if (Math.abs(d) > 4) drag.moved = true;
      var p = drag.p0 - d / gap();
      if (p < lo) p = lo - (1 - 1 / (1 + (lo - p) * .55)) / .55 * .6;
      if (p > hi) p = hi + (1 - 1 / (1 + (p - hi) * .55)) / .55 * .6;
      if ((p < lo - .2 || p > hi + .2) && !drag.hit) { drag.hit = true; hitStop(p < lo ? -1 : 1); } else if (p >= lo - .1 && p <= hi + .1) drag.hit = false;
      pos = p; drag.hist.push([performance.now(), pos]); if (drag.hist.length > 6) drag.hist.shift();
      draw();
    });
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dr = drag; drag = null; pos = detent(pos);   // (the wheel goes on from where it was shown)
      if (!dr.moved) {   // a tap: the number before the window turns it down one, the number after it up one
        var r = w.getBoundingClientRect(), c = V() ? e.clientY - (r.top + r.height / 2) : e.clientX - (r.left + r.width / 2);
        var to = n + (c > 0 ? 1 : -1);
        if (Math.abs(c) <= 8) settle(n); else if (to < lo || to > hi) bump(c > 0 ? 1 : -1); else settle(to);
        return;
      }
      var h = dr.hist, a = h[0], z = h[h.length - 1], dt = Math.max(16, z[0] - a[0]), v = (z[1] - a[1]) / dt;   // numbers per ms
      settle(Math.round(pos + v * 160));
    }
    w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
    w.addEventListener('click', function (e) { e.stopPropagation(); });
    w.addEventListener('keydown', function (e) {
      var d = { ArrowUp: 1, ArrowRight: 1, PageUp: 1, ArrowDown: -1, ArrowLeft: -1, PageDown: -1 }[e.key];
      if (!d) return; e.preventDefault(); if (n + d >= lo && n + d <= hi) settle(n + d); else bump(d);
    });
    // the first frame (and any change of direction) is drawn once the dial is on the page
    var mo = new MutationObserver(function () { lastI = Math.round(pos); paint(); });
    mo.observe(w, { attributes: true, attributeFilter: ['class'] });
    // placed before the page is painted (the card puts it on the page in the same task), so a card drawn again for a
    // new count shows the dial where it was, never for a frame somewhere else
    var placed = false;
    function place() {
      var box = w.parentElement; if (!box || placed) return; placed = true; fitDial(box); lastI = n; paint();
      // (fitted again when the card's width changes, a turn of the device, or the title's does, as its font arrives)
      if (typeof ResizeObserver !== 'undefined') { var ro = new ResizeObserver(function () { if (w.isConnected) fitDial(box); else ro.disconnect(); }); ro.observe(box); var tt = box.querySelector('.k-who-t, .gs-who .t'); if (tt) ro.observe(tt); }
    }
    (typeof queueMicrotask === 'function' ? queueMicrotask : function (f) { Promise.resolve().then(f); })(place);
    requestAnimationFrame(place);
    lastI = n; paint();
    return w;
  }
  // Where the dial stands: always upright, under the title at the card's left, the players with the rest of the card
  // (Tim, 2026-11-16: "jumping around like this is no good", then "there should be no orientation where the dial is at
  // the top either ... primarily it should be a vertical oriented dial"). So it never moves as the count is turned.
  function fitDial(box) {
    var d = box.querySelector(':scope > .k-dial'); if (!d) return;
    box.classList.add('dial-v'); box.classList.remove('dial-top'); d.classList.add('v'); d.classList.remove('h');
    d.style.left = ''; d.style.top = '';
  }
  // the same, said aloud: "Tim and Number 5 against Huey and Klaatu"
  function whoSaid(seats, teams) {
    var nm = function (i) { return seats[i] ? seats[i].name : ''; };
    if (!teams) return seats.map(function (t) { return t.name; }).join(', ');
    return teams.map(function (side) { return side.map(nm).filter(Boolean).join(' and '); }).join(' against ');
  }

  // ── Players sheet ─────────────────────────────────────────────────────────
  // Who's playing, all in one sheet: how many seats, who sits where (drag to reorder), which seats the computer plays
  // and how well. It works on a plain description of the table, so the home screen can show it for a game's setup
  // in its frame (kitSheet 'players'):
  //   M = {label, lo, hi, count, names[], robots{seat: true}, levels{seat: value}, bots[] (robot names, seat - 1),
  //        cpu{count: 'mix' | 'seats' | true | false}, teams{count: [[seat, ...], ...] | null}, merged, together (a robot seated anywhere seats robots in every other seat too),
  //        lv: {label, def, ch{count: [[value, text, title]]}} | null}
  // o.onChange(M) runs after every change.
  function seatIsBot(M, i) { var c = M.cpu[M.count]; return c === 'seats' ? i > 0 : c === 'mix' ? !!M.robots[i] : !!(c && i > 0); }
  function seatLevel(M, i) {
    var cs = (M.lv && M.lv.ch[M.count]) || [], v = M.levels[i];
    return v != null && cs.some(function (c) { return String(c[0]) === String(v); }) ? v : M.lv.def;
  }
  // Seat marker: the seat number, or the person's avatar with a tag when it's you or someone linked to their own profile
  function seatBadge(v, i, c) {
    var m = whoMark(v);
    if (!m) return el('span', { class: 'avatar', style: { '--c': c, color: inkFor(c) }, 'data-who': '', html: String(i + 1) });
    var b = avMarked(v.trim(), c); b.setAttribute('data-who', m + ':' + avKey(v));
    return b;
  }
  // The sheet is a table and a bench. Up top, every seat as a token (its person, a robot, or an open seat) with
  // one seat chosen; underneath, what can go in that seat: a robot at each skill, and everyone you play
  // with as big chips. A tap seats someone and moves on to the next open seat; a tap on someone already at the
  // table swaps the two seats; a tap on the person sitting there stands them up.
  function playersSheet(M, o) {
    o = o || {};
    var box = el('div', { class: 'k-ps' }), sel = 0, pop = {}, roll = {}, rolled = false, sh = null, skLast = -1, alive = true, px = null;
    function changed() { if (o.onChange) o.onChange(M); }
    function cpuNow() { return M.cpu[M.count]; }
    function person(i) { return String(M.names[i] || '').trim(); }
    function norm() {
      M.count = Math.min(M.hi, Math.max(M.lo, M.count));
      if (M.merged && cpuNow() !== 'mix') M.robots = {};
      // crowded tables: keep robot names short so they fit
      if (M.count >= 4) M.bots.forEach(function (b, k) { if (b.length > 8) M.bots[k] = cpuNames(1, M.bots, 8)[0] || b; });
      // one seat each: someone who comes back when a robot seat turns into a person can't be in two places
      var seen = {};
      for (var i = 0; i < M.count; i++) { if (seatIsBot(M, i)) continue; var k = avKey(M.names[i]); if (!k) continue; if (seen[k]) M.names[i] = ''; else seen[k] = 1; }
      sel = Math.min(sel, M.count - (nextOk() ? 0 : 1));
    }
    // "The next seat": once every seat has someone, the Add token is the chosen one, so tapping another person adds
    // them (rather than replacing whoever sat down last). Only where a new seat would be a person's.
    function nextOk() { if (M.count >= M.hi) return false; var c = M.cpu[M.count + 1]; return !c || (c === 'mix' && !(M.together && M.robots[1])); }
    function seatOf(name) { var k = avKey(name); for (var i = 0; i < M.count; i++) if (!seatIsBot(M, i) && avKey(M.names[i]) === k) return i; return -1; }
    function nextOpen(from) { for (var d = 1; d <= M.count; d++) { var j = (from + d) % M.count; if (!seatIsBot(M, j) && !person(j)) return j; } return nextOk() ? M.count : from; }
    function setBot(i, on) {
      if (M.together) { for (var j = 1; j < 12; j++) { M.robots[j] = on; if (j < M.count) pop[j] = 1; } }   // (this game seats people or robots, not both)
      else { M.robots[i] = on; pop[i] = 1; }
      if (!on) M.names[i] = '';
    }
    function sit(name) {
      var s = sel, t = seatOf(name);
      if (s === M.count) {   // the next seat: they join the table (someone already seated is just shown)
        if (t >= 0) { sel = t; sfx('tap'); haptic('light'); paint(); return; }
        M.count++; M.robots[s] = false; M.names[s] = '';
      }
      if (t === s) { M.names[s] = ''; pop[s] = 1; sfx('tap'); }   // (stands up)
      else {
        if (seatIsBot(M, s)) setBot(s, false);
        if (t >= 0) { M.names[t] = person(s); pop[t] = 1; }   // (already at the table: the two swap seats)
        M.names[s] = name; pop[s] = 1; sfx('pop');
        sel = nextOpen(s);
      }
      haptic('light'); paint(); changed();
    }
    function addSeat() {
      M.count++; sel = M.count - 1; norm(); pop[sel] = 1;
      if (!seatIsBot(M, sel)) M.names[sel] = '';
      sfx('pop'); haptic('light'); paint(); changed();
    }
    function removeSeat(i) {
      while (M.names.length < M.count) M.names.push('');
      M.names.splice(i, 1);
      var rb = {}, lv = {};
      Object.keys(M.robots).forEach(function (k) { k = +k; if (k !== i) rb[k > i ? k - 1 : k] = M.robots[k]; });
      Object.keys(M.levels).forEach(function (k) { k = +k; if (k !== i) lv[k > i ? k - 1 : k] = M.levels[k]; });
      if (M.together) rb = M.robots; else M.robots = rb;
      M.levels = lv;
      if (i > 0) { var gone = M.bots.splice(i - 1, 1)[0]; if (gone) M.bots.push(gone); }
      M.count--; sel = Math.min(i, M.count - 1);
      sfx('whoosh'); haptic('light'); paint(); changed();
    }
    function levelText(i) { var v = String(seatLevel(M, i)), c = (M.lv.ch[M.count] || []).filter(function (x) { return String(x[0]) === v; })[0]; return c ? c[1] : ''; }
    // one seat at the table: who (or what) sits there, and whether it's the one being filled
    function token(i) {
      var cpu = cpuNow(), bot = seatIsBot(M, i), c = playerColor(i), nm = bot ? (M.bots[i - 1] || 'Computer') : person(i);
      var av = bot ? botFace(M.lv ? levelText(i) : '', c) : nm ? avMarked(nm, c) : el('span', { class: 'avatar', style: { '--c': c, color: inkFor(c) }, html: String(i + 1) });
      var shown = nm || (i === 0 && cpu ? 'You' : 'Player ' + (i + 1));
      return el('button', { type: 'button', class: 'k-st' + (i === sel ? ' on' : '') + (bot ? ' cpu' : '') + (!bot && !nm ? ' open' : '') + (pop[i] ? ' pop' : '') + (roll[i] ? ' roll' : ''), 'aria-pressed': String(i === sel),
        style: roll[i] ? { '--rd': (roll[i] - 1) * 70 + 'ms' } : null,
        'aria-label': 'Seat ' + (i + 1) + ': ' + (bot ? 'computer, ' : '') + shown, onclick: function () { if (sel === i) return; sel = i; sfx('tap'); haptic('light'); paint(); } },
        [av, el('b', { text: shown }), bot && M.lv ? el('small', { text: levelText(i) }) : null]);
    }
    // The computer for the chosen seat (Tim, 2026-11-15: "having a toggle here is kind of a weird UI decision. instead
    // of that, just have easy medium and hard computer players selectable with a randomizer for the names on the
    // right"): one row of the robots themselves, each skill's face in this seat's color with its word under it, and
    // the dice at the right. A tap on a face seats that robot here and moves on to the next open seat, as a person's
    // chip does; the face of the robot already sitting here is lit, and a tap on another changes its skill and gives it a
    // new name (one no robot at the table has). A game with no skill choice has one face, Computer.
    function robotRow(i, next) {
      var cpu = next ? M.cpu[M.count + 1] : cpuNow(), bot = !next && seatIsBot(M, i), fixed = cpu !== 'mix', c = playerColor(i);
      var chs = M.lv ? (M.lv.ch[next ? M.count + 1 : M.count] || []) : [], cur = bot && M.lv ? String(seatLevel(M, i)) : null, help = '';
      var opts = chs.length ? chs : [[null, 'Computer', '']];
      var row = el('div', { class: 'k-pk' + (opts.length > 3 ? ' wide' : ''), role: 'group', 'aria-label': 'Computer players' });
      opts.forEach(function (ch) {
        var on = bot && (ch[0] == null || String(ch[0]) === cur); if (on) help = ch[2] || '';
        row.appendChild(el('button', { type: 'button', class: 'k-pk-b' + (on ? ' on' : ''), 'aria-pressed': String(on),
          'aria-label': (ch[0] == null ? 'Computer' : ch[1] + ' computer') + ' in seat ' + (i + 1), onclick: function () {
            if (on) return;
            if (bot) {   // (a robot already sits here: just its skill)
              if (fixed) { M.lv.def = ch[0]; M.levels = {}; }
              else { M.levels[i] = ch[0]; skLast = i; if (!othersBots(i).length) M.lv.def = ch[0]; }
              // (Tim, 2026-11-27: a new skill brings a new robot, so it takes a new name too; where every robot
              // plays at one skill, they all change, so they all get new names)
              var rn = fixed ? othersBots(-1) : [i], fresh = cpuNames(rn.length, M.bots, M.count >= 4 ? 8 : 0);
              rn.forEach(function (j, k) { if (fresh[k]) { M.bots[j - 1] = fresh[k]; roll[j] = k + 1; } });
              pop[i] = 1; sfx('pop'); haptic('light'); paint(); changed(); return;
            }
            var was = {}; for (var j = 1; j < M.count; j++) was[j] = seatIsBot(M, j);
            if (next) { M.count++; M.names[i] = ''; }   // (the next seat: a robot joins)
            setBot(i, true);
            if (ch[0] != null) {
              if (!Object.keys(was).some(function (j) { return was[j]; })) M.lv.def = ch[0];
              for (var q = 1; q < M.count; q++) if (!was[q] && seatIsBot(M, q)) M.levels[q] = ch[0];
            }
            sel = nextOpen(i); sfx('pop'); haptic('light'); paint(); changed();
          } }, [botFace(ch[0] == null ? '' : ch[1], c), el('b', { text: ch[1] })]));
      });
      var kids = [row];
      if (help) kids.push(el('p', { class: 'k-pb-help', text: help }));
      // (a Hard computer turns Hints off: said here, where Hard is chosen)
      if (M.hints && bot && chs.length > 1 && cur === String(chs[chs.length - 1][0])) kids.push(el('p', { class: 'k-pb-help k-pb-hint', text: 'Hints turn off while ' + (/^[aeiou]/i.test(chs[chs.length - 1][1]) ? 'an ' : 'a ') + chs[chs.length - 1][1] + ' computer plays. You can turn them back on under Hints.' }));
      // (just changed, while the other robots play at a different skill: one tap sets them all the same)
      var others = bot && !fixed ? othersBots(i) : [];
      if (M.lv && skLast === i && others.some(function (j) { return String(seatLevel(M, j)) !== cur; })) kids.push(el('button', { type: 'button', class: 'btn btn-soft btn-sm k-pb-all', text: others.length === 1 ? 'Same for both robots' : 'Same for all ' + (others.length + 1) + ' robots', onclick: function () {
        others.forEach(function (j) { M.levels[j] = seatLevel(M, i); pop[j] = 1; }); M.lv.def = seatLevel(M, i); skLast = -1;
        sfx('pop'); haptic('light'); paint(); changed();
      } }));
      return el('div', { class: 'k-pb' }, kids);
    }
    function othersBots(i) { var out = []; for (var j = 1; j < M.count; j++) if (seatIsBot(M, j) && j !== i) out.push(j); return out; }
    function paint() {
      if (!alive) return;
      norm(); box.innerHTML = '';
      var i = sel, next = i === M.count, cpu = next ? M.cpu[M.count + 1] : cpuNow(), bot = !next && seatIsBot(M, i);
      // the table
      var table = el('div', { class: 'k-ps-table', role: 'group', 'aria-label': 'Seats' });
      // (partners stand together and the sides face each other across a "vs", the way the Players card says them)
      var sides = M.teams && M.teams[M.count];
      if (sides && sides.length > 1 && sides.some(function (x) { return x.length > 1; })) {
        table.classList.add('teams');
        sides.forEach(function (side, k) { if (k) table.appendChild(el('i', { class: 'k-ps-vs', text: 'vs' })); table.appendChild(el('span', { class: 'k-ps-side' }, side.filter(function (q2) { return q2 < M.count; }).map(token))); });
      } else for (var q = 0; q < M.count; q++) table.appendChild(token(q));
      if (M.count < M.hi) table.appendChild(el('button', { type: 'button', class: 'k-st add' + (next ? ' on' : ''), 'aria-label': 'Add a seat', onclick: addSeat }, [el('span', { class: 'avatar', style: { '--c': playerColor(M.count) }, html: icon('plus') }), el('b', { text: 'Add' })]));
      table.classList.toggle('many', M.count >= 5);
      box.appendChild(table);
      // (rows of seats are even, as on the Players card: five are three and two, not four and one)
      if (!table.classList.contains('teams')) requestAnimationFrame(function () {
        if (!table.isConnected) return;
        table.style.gridTemplateColumns = ''; table.style.justifyContent = '';
        var n = table.children.length, cs = getComputedStyle(table).gridTemplateColumns.split(' ').filter(Boolean), per = cs.length;
        if (n > per && per > 1) { var k = Math.ceil(n / Math.ceil(n / per)); table.style.gridTemplateColumns = 'repeat(' + k + ', minmax(76px, ' + Math.floor(table.clientWidth / per) + 'px))'; table.style.justifyContent = 'center'; }
      });
      // what goes in the chosen seat
      // (Tim, 2026-11-15: "more improvement that can be done on associating the player being modified with the action
      // happening below") everything for the chosen seat stands on one glass panel lit along its top in that seat's
      // color, with a notch under the chosen token that slides to the next one chosen, and the panel's head is that
      // seat again, small: who sits there and which seat it is
      var sc = playerColor(i), pane = el('div', { class: 'k-ps-pane', style: { '--sc': sc } }, [el('i', { class: 'k-ps-notch', 'aria-hidden': 'true' })]);
      if (px != null) pane.style.setProperty('--px', px + 'px');
      var hnm = next ? 'New seat' : bot ? (M.bots[i - 1] || 'Computer') : person(i) || (i === 0 && cpu ? 'You' : 'Player ' + (i + 1));
      var hav = next ? el('span', { class: 'avatar', style: { '--c': sc, color: inkFor(sc) }, html: icon('plus') })
        : bot ? botFace(M.lv ? levelText(i) : '', sc) : person(i) ? avMarked(person(i), sc) : el('span', { class: 'avatar', style: { '--c': sc, color: inkFor(sc) }, html: String(i + 1) });
      pane.appendChild(el('div', { class: 'k-ps-h' }, [
        el('span', { class: 'k-ps-seat' + (roll[i] ? ' roll' : '') }, [hav, el('span', { class: 'k-ps-who' }, [el('b', { text: hnm }), el('small', { text: 'Seat ' + (i + 1) })])]),
        !next && M.count > M.lo && !(i === 0 && cpu) ? el('button', { type: 'button', class: 'k-ps-rm', html: icon('minus') + '<span>Remove seat</span>', onclick: function () { removeSeat(i); } }) : null]));
      if (i > 0 && cpu) pane.appendChild(robotRow(i, next));
      if (i === 0 || !cpu || cpu === 'mix') {
        var roster = knownNames().slice(), have = {};
        roster.forEach(function (n) { have[avKey(n)] = 1; });
        for (var s2 = M.count - 1; s2 >= 0; s2--) { var pn = seatIsBot(M, s2) ? '' : person(s2); if (pn && !have[avKey(pn)]) { roster.unshift(pn); have[avKey(pn)] = 1; } }   // (someone typed in before, not on the list)
        if (roster.length) {
          var bench = el('div', { class: 'k-bench' });
          roster.forEach(function (n) {
            var t = seatOf(n), here = t === i && !bot;
            bench.appendChild(el('button', { type: 'button', class: 'k-bp' + (here ? ' on' : t >= 0 ? ' used' : ''), 'aria-pressed': String(here),
              'aria-label': n + (here ? ', in this seat' : t >= 0 ? ', in seat ' + (t + 1) : ''), onclick: function () { sit(n); } }, [
              avMarked(n, t >= 0 ? playerColor(t) : 'var(--surface-3)'),
              // (someone at the table has their seat under their name, in its color, inside their own chip: on the
              // chip's corner it stood between two columns and read as the neighbor's)
              el('span', { class: 'k-bp-w' }, [el('b', { text: n }), t >= 0 ? el('small', { class: 'k-bp-at', style: { '--c': playerColor(t), color: inkFor(playerColor(t)) }, html: (here ? icon('check') : '') + '<span>Seat ' + (t + 1) + '</span>' }) : null])]));
          });
          pane.appendChild(bench);
        } else pane.appendChild(el('p', { class: 'muted', text: 'Nobody on your list yet. Add a name and it’s saved for next time.' }));
        var inp = el('input', { class: 'input', maxlength: 14, placeholder: 'Someone new', 'aria-label': 'A new player’s name', 'data-osk': 'name', enterkeyhint: 'done', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false' });
        var addNew = function () {
          var v = inp.value.trim(); if (!v || !isPersonName(v)) { if (v) toast('Pick a different name'); return; }
          if (!fpRead().some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) fpWrite(fpRead().concat([v]));
          unhide(v); sit(knownNames().filter(function (x) { return avKey(x) === avKey(v); })[0] || v);
        };
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') addNew(); });
        pane.appendChild(el('div', { class: 'row k-ps-new' }, [inp, el('button', { type: 'button', class: 'btn btn-soft btn-sm', text: 'Add', onclick: addNew })]));
        pane.appendChild(el('button', { type: 'button', class: 'btn btn-ghost btn-block k-ps-edit', html: icon('pencil') + '<span>Edit frequent players</span>', onclick: function () { sfx('tap'); managePlayers(); } }));
      }
      box.appendChild(pane);
      pop = {}; roll = {}; rolled = false;
      requestAnimationFrame(function () { fitNames(); aim(); });
    }
    // the panel's notch stands under the chosen token (it glides there from the last one: --px is a registered
    // length, so the change transitions)
    function aim() {
      if (!alive || !box.isConnected) return;
      var t = box.querySelector('.k-ps-table .k-st.on'), pane = box.querySelector('.k-ps-pane');
      if (!t || !pane) return;
      var a = (t.querySelector('.avatar') || t).getBoundingClientRect(), b = pane.getBoundingClientRect();
      if (!b.width) return;
      var x = Math.round(Math.max(26, Math.min(b.width - 26, a.left + a.width / 2 - b.left)));
      if (x === px && pane.style.getPropertyValue('--px')) return;
      if (px == null) { pane.classList.add('still'); pane.style.setProperty('--px', x + 'px'); pane.offsetWidth; pane.classList.remove('still'); }
      else pane.style.setProperty('--px', x + 'px');
      px = x;
    }
    // A long name eases down a size to stay on its line (measured, so it's right for any name and any screen)
    var fitCtx = null;
    function fitNames() {
      if (!alive || !box.isConnected) return;
      Array.prototype.forEach.call(box.querySelectorAll('.k-st b, .k-bp b, .k-pk-b b, .k-ps-who b'), function (b) {
        b.style.fontSize = '';
        var word = b.textContent.split(/\s+/).sort(function (x, y) { return y.length - x.length; })[0] || '', cs = getComputedStyle(b), room = b.clientWidth;
        if (word.length < 6 || !room) return;
        fitCtx = fitCtx || doc.createElement('canvas').getContext('2d');
        fitCtx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        var w = fitCtx.measureText(word).width + 2;
        if (w > room) b.style.fontSize = Math.max(0.74, room / w) * parseFloat(cs.fontSize) + 'px';
      });
    }
    // start on the first seat still waiting for someone (a full table of people: on the next seat, ready to add)
    sel = -1;
    for (var f = 0; f < M.count; f++) if (!seatIsBot(M, f) && !person(f)) { sel = f; break; }
    if (sel < 0) sel = nextOk() && !seatIsBot(M, M.count - 1) ? M.count : 0;
    paint();
    var onOther = function () { setTimeout(paint, 30); };   // (the frequent players list was edited on top of this sheet)
    var onSize = function () { requestAnimationFrame(aim); };
    window.addEventListener('kit-sheet-closed', onOther);
    window.addEventListener('resize', onSize);
    sh = sheet({ title: M.label || 'Who’s playing?', node: box, actions: [{ label: 'Done', primary: true }], onClose: function () { alive = false; window.removeEventListener('kit-sheet-closed', onOther); window.removeEventListener('resize', onSize); if (o.onClose) o.onClose(M); } });
    sh.el.classList.add('k-ps-sheet');
    setTimeout(function () { fitNames(); aim(); }, 60);
    setTimeout(aim, 400);   // (after the sheet has risen)
    return sh;
  }

  // ── A friend's open table ─────────────────────────────────────────────────
  // friendTables(gameId, cb): the tables the people you're linked with have open in this game that still have a seat,
  // read once (the home screen keeps its own live list). cb([{who, href, live, playing, n, max}]), newest first; [] when
  // signed out or nothing is open. A table carries its host's link tag (lk), a hash of their link code.
  var LKT = {};
  function linkTag(code) {
    code = String(code || ''); var c = window.crypto && window.crypto.subtle, m = {};
    try { m = JSON.parse(lsGet('lorc_lktag', '{}')) || {}; } catch (e) {}
    if (m[code]) return Promise.resolve(m[code]);
    if (!code || !c || typeof TextEncoder === 'undefined') return Promise.resolve(null);
    if (LKT[code]) return LKT[code];
    var enc = new TextEncoder();
    return (LKT[code] = c.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return c.deriveBits({ name: 'PBKDF2', salt: enc.encode('fgh-lorcana-table'), iterations: 100000, hash: 'SHA-256' }, k, 64);
    }).then(function (b) {
      var t = Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''), mm = {};
      try { mm = JSON.parse(lsGet('lorc_lktag', '{}')) || {}; } catch (e) {} mm[code] = t; try { LS.setItem('lorc_lktag', JSON.stringify(mm)); } catch (e) {}
      return t;
    }).catch(function () { return null; }));
  }
  function friendTables(gid, cb) {
    var S2 = window.FGHSync;
    if (EDIT_DEFAULTS || !S2 || !S2.isPin || !S2.isPin() || !S2.links || !S2.restQuery) return;
    var page = location.pathname.replace(/^.*\//, '');
    var col = gid === 'chess' ? 'chessRooms' : gid === 'lorcana' ? 'lorcanaRooms' : window.TurnNet ? 'turnRooms' : window.Online ? 'arcadeRooms' : null;
    if (!col) return;
    var others = (S2.links() || {}).others || {}, ppl = Object.keys(others).map(function (k) { return others[k]; }).filter(function (r) { return r && !r.off && !r.gone && r.code && r.hs; }), own = (S2.links() || {}).own;
    // (and this account's own show on a TV, for the couch games: the host's phone joins it as a player)
    if (col === 'arcadeRooms' && own && own.code) ppl.push({ code: own.code, name: (lsGet('my_name', '') || '').trim() || 'Your', own: true });
    if (!ppl.length) return;
    Promise.all(ppl.map(function (p) { return linkTag(p.code); })).then(function (tags) {
      var who = {}, mine = null; tags.forEach(function (t, i) { if (t) { who[t] = ppl[i].name; if (ppl[i].own) mine = t; } });
      var keys = Object.keys(who).slice(0, 10); if (!keys.length) return [];
      return S2.restQuery(col, col === 'turnRooms' ? 'lk' : 'host.lk', keys, 20).then(function (rows) {
        var now = Date.now(), out = [], myDev = null; try { myDev = JSON.parse(lsGet('online_dev', 'null')); } catch (e) {}
        rows.forEach(function (x) {
          var d = x.data || {}, h = d.host || {};
          if (col === 'turnRooms') {
            var hs = (d.seats || [])[0] || {}, n = (d.seats || []).filter(function (st) { return st && !st.bot; }).length;
            if (d.game !== gid || d.status !== 'open' || hs.dev === myDev || n >= (d.max || 2) || !who[d.lk] || now - (d.at || 0) > 7 * 864e5) return;
            out.push({ who: who[d.lk], at: d.at || 0, live: false, n: n, max: d.max || 2, href: page + '?join=' + x.id });
          } else if (col === 'arcadeRooms') {
            if (d.game !== gid || (d.status !== 'open' && d.status !== 'playing') || h.dev === myDev || (d.n || 1) >= (d.max || 2) || now - (d.at || 0) > 90000 || !who[h.lk] || (h.lk === mine && !/TV$/.test(h.name || ''))) return;
            out.push({ who: who[h.lk], own: h.lk === mine, at: d.at || 0, live: true, playing: d.status === 'playing', n: d.n || 1, max: d.max || 2, href: page + '?online=1&join=' + x.id });
          } else {
            if (d.status !== 'waiting' || d.guest || h.dev === myDev || !who[h.lk] || now - (d.at || 0) > 30 * 864e5) return;
            out.push({ who: who[h.lk], at: d.at || 0, live: false, n: 1, max: 2, href: page + '?online=1' });
          }
        });
        out.sort(function (a, b) { return b.at - a.at; });
        return out;
      });
    }).then(function (out) { if (out && out.length) cb(out); }, function (e) { try { console.warn('[kit] open tables', (e && e.message) || e); } catch (er) {} });
  }
  // ── The desk: Kit.setup and Kit.win in a large window (a laptop or a desktop, the window dragged to any shape) ──────
  // Tim, 2026-11-17: "gameplay needs to take up as much screen as the device will give it, but also adapt to every
  // possible resizing option in there", and "simply scaling things up is not thoughtful design". A phone and a tablet
  // (402x874, 874x402, 768x1024, 1024x768, 320x568) never get here: deskShape() says null for them, and nothing below
  // runs or leaves a class behind.
  //   The setup is composed for the window, its controls at their own size (a button stays a button):
  //     band   (1100 or more wide, 900 or more tall): one band across the top, the game's name at the left, its options
  //            in columns in the middle and, at the right where you act, who is playing over the start buttons; under
  //            the band, the whole width, the room for this game (the desk's panels, below)
  //     rail   (900 or more wide, under 900 tall): the panels at the left under the game's name; at the right a column
  //            of who is playing, the options and, at its foot, the start buttons
  //     col    (480 to 1099 wide, 900 or more tall): the setup as a column, the panels under it across the window
  //   The room holds what this game has to show someone about to play it, each on a glass panel sized by --dk (1 to
  //   1.5, from the window): the last game as its history view draws it (hist/*.js), the games before it (a row each;
  //   a tap shows that game), who has won how often, the high scores of a game with a board, and how to play (the
  //   game's own rules, with Watch a demo). A game never played shows how to play alone.
  //   The options stand open with what the chosen one means under each (k-dk-help); they close to the ? and then fold
  //   to rows, as on a phone, only when the room runs out.
  // A page that lays out its own setup at a desk says <html class="k-own-desk"> (Arvela).
  // (asked of the window through a media query first: on a phone and a tablet it answers no without the page being
  // measured, so nothing here changes when or how their setup is laid out)
  var DESK_MQ = null;
  function deskWindow() {
    try { DESK_MQ = DESK_MQ || window.matchMedia('(min-width:1025px) and (min-height:521px), (min-height:1025px) and (min-width:480px), (min-width:769px) and (min-height:769px)'); return DESK_MQ.matches; } catch (e) { return false; }
  }
  function deskShape() {
    if (IN_SHEET || EDIT_DEFAULTS || DEMO || root.classList.contains('k-own-desk') || !deskWindow()) return null;
    var W = window.innerWidth, H = window.innerHeight;
    if (W < 480 || H <= 520 || !(Math.max(W, H) > 1024 || Math.min(W, H) > 768)) return null;
    if (H >= 900) return W >= 1100 ? 'band' : 'col';
    return W >= 900 ? 'rail' : null;
  }
  function deskUnit() { return Math.max(1, Math.min(1.75, window.innerWidth / 1700, window.innerHeight / 1100)); }
  // (the controls' own step, gentler: 1 to 1.35)
  function deskCtl() { return Math.min(1.35, 1 + (deskUnit() - 1) * .7); }
  function dayWord(ts) {
    if (!ts) return '';
    var a = new Date(ts), b = new Date();
    var days = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return a.toLocaleDateString([], { weekday: 'short' });
    return a.toLocaleDateString([], a.getFullYear() === b.getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
  }
  // this game's finished games on this device, newest first: [{e: the record, key: its history key}]
  function deskGames(g) {
    var out = [], seen = {};
    if (!g || !LS) return out;
    try {
      for (var i = 0; i < LS.length; i++) {
        var k = LS.key(i); if (!k || k.indexOf('gh_') !== 0) continue;
        var key = k.slice(3), list = []; if (GH_SKIP[key]) continue;
        try { list = JSON.parse(LS.getItem(k)) || []; } catch (e) {}
        if (!Array.isArray(list)) continue;
        list.forEach(function (e) {
          if (!e || typeof e !== 'object' || !(e.game === g.id || histGameId(key) === g.id)) return;
          var id = e._id || key + ':' + (e._date || ''); if (seen[id]) return; seen[id] = 1;
          out.push({ e: e, key: key });
        });
      }
    } catch (err) {}
    out.sort(function (a, b) { return (b.e._date || 0) - (a.e._date || 0); });
    return out.slice(0, 40);
  }
  // this game's high-score boards that have scores on them: [{key, tab, rows}]
  function deskBoards(g) {
    if (typeof ArcadeHi === 'undefined' || !g) return [];
    var keys = [];
    try { if (typeof HI_BOARDS !== 'undefined') Object.keys(HI_BOARDS).forEach(function (k) { if (HI_BOARDS[k] && HI_BOARDS[k].game === g.id) keys.push(k); }); } catch (e) {}
    [g.id, g.play, pageKey()].forEach(function (k) { if (k && keys.indexOf(k) < 0) keys.push(k); });
    // (a board's key is the game's own short word for itself, sometimes with the kind of game after it: 'pac', 'ast',
    // 'pinball_nebula', 'flappy_classic'. A board with scores on this device is this game's when its first word begins
    // the game's id, and is not another game's id)
    try {
      for (var i = 0; i < LS.length; i++) {
        var lk = LS.key(i); if (!lk || lk.indexOf('hi_') !== 0) continue;
        var key = lk.slice(3), base = key.split('_')[0];
        if (keys.indexOf(key) >= 0 || base.length < 3 || g.id.indexOf(base) !== 0) continue;
        if (base !== g.id && findGameSafe(base) && findGameSafe(base).id === base) continue;
        if (typeof hiBoard === 'function' && hiBoard(key) && hiBoard(key).game !== g.id) continue;
        keys.push(key);
      }
    } catch (e) {}
    return keys.map(function (k) {
      var rows = [], c = {};
      try { rows = ArcadeHi.board(k) || []; c = ArcadeHi.config(k) || {}; } catch (e) {}
      var word = k.indexOf('_') > 0 ? k.split('_').slice(1).join(' ') : '';
      return { key: k, rows: rows, tab: c.tab || c.label || (word ? word.charAt(0).toUpperCase() + word.slice(1) : '') };
    }).filter(function (b) { return b.rows.length; }).slice(0, 5);
  }
  // a glass panel of the desk: its name, a quiet way to the whole of it at the right of the name, and its body
  function deskPanel(cls, title, more) {
    var hd = el('div', { class: 'k-dkp-h' }, [el('span', { class: 'k-dkp-t', text: title })]);
    if (more) hd.appendChild(el('button', { type: 'button', class: 'k-dkp-more', 'aria-label': more.label, onclick: function () { sfx('tap'); haptic('light'); more.onClick(); }, html: (more.text ? '<span>' + esc(more.text) + '</span>' : '') + icon(more.icon || 'right') }));
    var body = el('div', { class: 'k-dkp-b' });
    return { el: el('section', { class: 'k-dkp ' + cls }, [hd, body]), body: body, head: hd, title: hd.firstChild };
  }
  // The room's panels for this game: {el, has, lay()}. lay() arranges them for the room the aside has now.
  function deskAside(g) {
    var A = { el: el('aside', { class: 'k-desk', 'aria-label': g ? 'About ' + g.name : 'About this game' }), has: false, lay: function () {} };
    var games = deskGames(g), boards = deskBoards(g), P = {};
    var rulesHtml = ''; try { rulesHtml = typeof opts.guide === 'function' ? '' : typeof opts.rules === 'function' ? opts.rules() : opts.rules || ''; } catch (e) {}
    function allGames() {
      var keys = []; games.forEach(function (x) { if (keys.indexOf(x.key) < 0) keys.push(x.key); });
      var first = keys.indexOf(g.id) >= 0 ? g.id : keys[0];
      history(first, { keys: keys.filter(function (k) { return k !== first; }), title: g.name + ': past games' });
    }
    // the last game (or the one chosen in the list), as the history sheet draws it
    var sel = 0, rowEls = [];
    function showGame(i) {
      sel = i; if (!P.D) return;
      rowEls.forEach(function (r, k) { r.classList.toggle('on', k === i); r.setAttribute('aria-pressed', String(k === i)); });
      var x = games[i];
      P.D.title.textContent = i === 0 ? 'Last game' : dayWord(x.e._date);
      P.D.when.textContent = i === 0 ? dayWord(x.e._date) : '';
      loadHistView().then(function () {
        if (window.HistView) HistView.ready = true;
        if (sel !== i) return;
        P.D.body.innerHTML = '';
        try { P.D.body.appendChild(historyDetail(x.e, { inList: true, game: histGameId(x.key) })); } catch (e) {}
        P.D.body.scrollTop = 0;
        A.lay();
      });
    }
    if (games.length) {
      P.D = deskPanel('k-dkp-game k-dk-rec', 'Last game', { label: 'All past games', text: games.length > 1 ? 'All ' + games.length : '', onClick: allGames });
      P.D.when = el('span', { class: 'k-dkp-when' }); P.D.head.insertBefore(P.D.when, P.D.head.children[1]);
    }
    if (games.length > 1) {
      P.L = deskPanel('k-dkp-past', 'Past games');
      games.forEach(function (x, i) {
        var n = normalize(x.e), ps = n.players, solo = ps.length === 1, auto = /^(.+ won\b|Finished\b|Tie game\b)/.test(n.summary || '');
        var wi = -1; ps.forEach(function (p, k) { if (wi < 0 && n.winner && p.name === n.winner) wi = k; }); if (solo) wi = 0;
        var who = wi >= 0 ? ps[wi] : null, f0 = factParts(n.summary)[0] || '';
        var main = solo ? (ps[0].name || 'Player') : n.winner ? n.winner + ' won' : /^tie/i.test(f0) ? 'A tie' : f0 || 'Finished';
        var mid = solo && !auto && !/^[\d,.\s$]+$/.test(f0) ? f0 : '';
        var num = function (v) { return typeof v === 'number' ? v.toLocaleString() : String(v); };
        var right = solo ? (ps[0].score != null ? num(ps[0].score) : '') : ps.length === 2 && ps.every(function (p) { return p.score != null; }) ? ps.map(function (p) { return num(p.score); }).join(' – ') : who && who.score != null ? num(who.score) : '';
        var av = who ? (who.cpu ? el('span', { class: 'avatar sm', style: { '--c': playerColor(wi) }, html: icon('bot') }) : avEl(who.name || '?', 'sm', playerColor(wi))) : el('span', { class: 'avatar sm k-dkr-tie', html: icon('users') });
        var r = el('button', { type: 'button', class: 'k-dkr', 'aria-pressed': 'false', onclick: function () { sfx('tap'); haptic('light'); if (P.D && P.D.el.isConnected) showGame(i); else allGames(); } }, [
          el('span', { class: 'k-dkr-d', text: dayWord(x.e._date) }), av, el('b', { text: main }), mid ? el('span', { class: 'k-dkr-m', text: mid }) : null, el('span', { class: 'k-dkr-s', text: right })]);
        rowEls.push(r); P.L.body.appendChild(r);
      });
    }
    // who has won how often (games of two or more; the computer's players count as one)
    (function () {
      var t = {}, order = [], n = 0;
      games.forEach(function (x) {
        var nn = normalize(x.e); if (nn.players.length < 2) return; n++;
        nn.players.forEach(function (p, i) {
          var k = p.cpu ? '\u0000cpu' : avKey(p.name); if (!k) return;
          if (!t[k]) { t[k] = { name: p.cpu ? 'Computer' : p.name, cpu: !!p.cpu, w: 0, n: 0, seen: -1 }; order.push(k); }
          if (t[k].seen !== n) { t[k].seen = n; t[k].n++; }
          if (nn.winner && p.name === nn.winner) t[k].w++;
        });
      });
      if (n < 2 || order.length < 2) return;
      var rows = order.map(function (k) { return t[k]; }).sort(function (a, b) { return b.w - a.w || a.n - b.n; }).slice(0, 6), top = Math.max(1, rows[0].w);
      P.W = deskPanel('k-dkp-wins', 'Wins');
      rows.forEach(function (r, i) {
        P.W.body.appendChild(el('div', { class: 'k-dkr k-dkw' + (i === 0 && r.w ? ' top' : '') }, [
          r.cpu ? el('span', { class: 'avatar sm', style: { '--c': 'var(--surface-3)' }, html: icon('bot') }) : avEl(r.name, 'sm', playerColor(i)),
          el('b', { text: r.name }),
          el('span', { class: 'k-dkw-bar' }, [el('i', { style: { width: Math.round(100 * r.w / top) + '%' } })]),
          el('span', { class: 'k-dkw-n' }, [el('strong', { text: String(r.w) }), el('small', { text: 'of ' + r.n })])]));
      });
    })();
    if (boards.length) {
      var cur = 0;
      P.H = deskPanel('k-dkp-hi', 'High scores', { label: 'The whole board', onClick: function () { try { ArcadeHi.show(boards[cur].key); } catch (e) {} } });
      var tabs = boards.length > 1 ? el('div', { class: 'k-dkp-tabs', role: 'tablist' }) : null, listEl = el('div', { class: 'k-dkp-rows' });
      var paintBoard = function (i) {
        cur = i; listEl.innerHTML = '';
        if (tabs) [].forEach.call(tabs.children, function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
        boards[i].rows.slice(0, 12).forEach(function (r, k) {
          var sc = String(r.score); try { sc = ArcadeHi.fmt(boards[i].key, r.score, true); } catch (e) {}
          listEl.appendChild(el('div', { class: 'k-dkr k-dkh' + (r.mine ? ' mine' : '') + (k < 3 ? ' m' + (k + 1) : '') }, [
            el('span', { class: 'k-dkh-n', text: String(k + 1) }), el('b', { text: r.name }), r.by || r.who ? el('span', { class: 'k-dkr-m', text: r.by || r.who }) : null, el('span', { class: 'k-dkr-s', text: sc })]));
        });
        A.lay();
      };
      if (tabs) { boards.forEach(function (b, i) { tabs.appendChild(el('button', { type: 'button', role: 'tab', text: b.tab || String(i + 1), onclick: function () { sfx('tap'); paintBoard(i); } })); }); P.H.body.appendChild(tabs); }
      P.H.body.appendChild(listEl);
      paintBoard(0);
    }
    if (rulesHtml) {
      P.R = deskPanel('k-dkp-rules', 'How to play', hasDemo(g) ? { label: 'Watch a demo', text: 'Watch a demo', icon: 'demo', onClick: demo } : null);
      P.R.body.appendChild(el('div', { class: 'rules', html: rulesHtml }));
    }
    A.has = !!(P.D || P.H || P.R);
    if (P.D) showGame(0);
    // Arrange the panels for the room: columns of 20em at least (the panel's own type, so --dk). The last game stands
    // first, the lists share the next column, and how to play has the rest, its words in columns of their own. A list
    // that would run past the room gives up its last rows; nothing is cut through.
    A.lay = function () {
      var box = A.el; if (!box.isConnected) return;
      var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      var em = parseFloat(getComputedStyle(box).fontSize) || 16, n = Math.max(1, Math.min(4, Math.floor((w + em) / (21 * em))));
      var side = [P.L, P.H, P.W].filter(Boolean), plans = [];
      [P.D, P.L, P.H, P.W].forEach(function (p) { if (p) [].forEach.call(p.el.querySelectorAll('.k-dkr[hidden], [data-dk-cut]'), function (r) { r.hidden = false; r.removeAttribute('data-dk-cut'); }); });
      // the ways to share the columns out; the one that fills the room best without running past it is the one drawn
      if (n === 1) plans.push([{ f: 1, ps: side.length ? side.concat(P.R ? [P.R] : []) : [P.D || P.R] }]);
      else if (!P.D) plans.push([{ f: 1, ps: [P.R] }]);
      else {
        if (n >= 3) {
          plans.push([{ f: 1.15, ps: [P.D] }, { f: 1, ps: side }, { f: Math.max(1, n - 1 - (side.length ? 1 : 0)), ps: [P.R] }]);
          if (P.R) plans.push([{ f: 1.15, ps: [P.D] }, { f: 1, ps: side }, { f: 1.2, ps: [P.R] }]);
          if (n >= 4 && side.length > 1 && P.R) plans.push([{ f: 1.15, ps: [P.D] }, { f: 1, ps: side.slice(0, 1) }, { f: 1, ps: side.slice(1) }, { f: 1.2, ps: [P.R] }]);
        }
        plans.push([{ f: 1.1, ps: [P.D] }, { f: 1, ps: side.concat(P.R ? [P.R] : []) }]);
      }
      function draw(plan) {
        plan = plan.map(function (c) { return { f: c.f, ps: c.ps.filter(Boolean) }; }).filter(function (c) { return c.ps.length; });
        [].slice.call(box.children).forEach(function (c) { box.removeChild(c); });
        box.style.gridTemplateColumns = plan.map(function (c) { return 'minmax(0,' + c.f + 'fr)'; }).join(' ');
        return plan.map(function (c) { var col = el('div', { class: 'k-desk-col' }); c.ps.forEach(function (p) { col.appendChild(p.el); }); box.appendChild(col); return col; });
      }
      var best = 0, bestScore = -1e9;
      if (plans.length > 1) plans.forEach(function (plan, i) {
        var cols = draw(plan), fill = 0, over = 0;
        cols.forEach(function (col) {
          var g = parseFloat(getComputedStyle(col).rowGap) || 0, t = 0;
          [].forEach.call(col.children, function (pe, k) { var b = pe.querySelector('.k-dkp-b'); t += pe.offsetHeight - b.clientHeight + b.scrollHeight + (k ? g : 0); });
          fill += Math.min(t, h) / h / cols.length; over += Math.max(0, t - h) / h;
        });
        var score = fill - 2 * over;
        if (score > bestScore + .02) { bestScore = score; best = i; }
      });
      draw(plans[best]).forEach(function (col) {
        var guard = 0;
        while (col.scrollHeight > col.clientHeight + 1 && guard++ < 120) {
          var ps = [].slice.call(col.children);
          var lists = ps.map(function (pe) { return [].filter.call(pe.querySelectorAll('.k-dkr'), function (r) { return !r.hidden; }); }).filter(function (rs) { return rs.length > 3; });
          if (lists.length) { lists.sort(function (a, b) { return b.length - a.length; }); lists[0][lists[0].length - 1].hidden = true; }
          else if (ps.length > 1) col.removeChild(ps[ps.length - 1]);
          else break;
        }
      });
      // the game's record in a short room: its last parts (the chart, the round by round) are left out whole, never cut
      // through; All past games has the whole of it
      if (P.D && P.D.el.isConnected) {
        var hd = P.D.body.firstElementChild, kids = hd ? [].slice.call(hd.children) : [];
        for (var q = kids.length - 1; q > 1 && P.D.body.scrollHeight > P.D.body.clientHeight + 1; q--) if (!kids[q].hidden) { kids[q].hidden = true; kids[q].setAttribute('data-dk-cut', '1'); }
      }
      // how to play, longer than its panel: it scrolls, and fades at the foot while there is more below
      if (P.R && P.R.el.isConnected) fadeFoot(P.R.body);
    };
    function fadeFoot(b) { b.classList.toggle('more', b.scrollHeight - b.scrollTop > b.clientHeight + 2); }
    if (P.R) P.R.body.addEventListener('scroll', function () { fadeFoot(P.R.body); }, { passive: true });
    return A;
  }

  // A choice's label can have a second line ('10\nStandard'): the button shows it small under the first (no " · "
  // strung between them); a one-line place (a folded row, the review, a summary) says the first line alone.
  function chText(c) { return String(c[1]).split('\n')[0]; }
  // Which settings are played on their row in a folded setup or the home screen's sheet: two choices that are on and off
  // (a switch), or two to four choices short enough to stand beside the setting's name (a row of buttons)
  function inlineKind(op, choices) {
    if (!choices || choices.length < 2 || choices.length > 4 || op.render) return null;
    var isOff = function (c) { return c[0] === false || /^(off|no|none|0|false)$/i.test(String(c[0])) || /^off$/i.test(chText(c)); };
    var isOn = function (c) { return c[0] === true || /^(on|yes|1|true)$/i.test(String(c[0])) || /^on$/i.test(chText(c)); };
    if (choices.length === 2) {
      var off = choices.filter(isOff)[0], on = choices.filter(isOn)[0];
      if (off && on && off !== on) return { sw: true, on: on, off: off };
    }
    var txt = choices.map(chText), most = Math.max.apply(null, txt.map(function (t) { return t.length; }));
    var total = txt.join('').length + String(op.label || '').length;
    if (most <= 7 && total <= 30 - choices.length) return { sw: false };
    return null;
  }
  function chSub(c) { return String(c[1]).split('\n')[1] || ''; }
  function chHtml(c) { var s2 = chSub(c); return esc(chText(c)) + (s2 ? '<small>' + esc(s2) + '</small>' : ''); }
  function setup(host, o) {
    o = o || {};
    host.innerHTML = '';
    var state = { mode: o.mode || (o.modes && o.modes[0] && o.modes[0].id) || null, count: 0, options: {} };
    var P = o.players || null;
    var saved = {};
    try { saved = JSON.parse(lsGet('gn_setup_' + (game ? game.id : pageKey()), '{}')) || {}; } catch (e) {}
    // (opened by the home screen's sheet's Play, kit_go: the kind of play just chosen there, even on a page that otherwise
    // always opens on one, modeLocked: Candy Match's Pick a level started a run)
    if (saved.mode && (!o.modeLocked || GO) && o.modes && o.modes.some(function (m) { return m.id === saved.mode; })) state.mode = saved.mode;
    // (first time and not signed in: the first kind of play that works here, not a table that asks for a PIN: Poker)
    else if (o.modes && o.modes.length > 1 && !o.mode && /^(net|online)$/.test(o.modes[0].id) && !(window.FGHSync && FGHSync.isPin && FGHSync.isPin())) state.mode = o.modes[1].id;
    (o.options || []).forEach(function (op) { state.options[op.id] = saved.options && saved.options[op.id] != null ? saved.options[op.id] : op.value; });
    // ── the start screen: which way (own, tv, score, alt; null: here, as the seats say), and which tile is open
    var mix = !EDIT_DEFAULTS || IN_SHEET, way = null, panel = null;
    var scorer = !!(game && game.score && game.score === pageKey() && game.play && game.play !== game.score);
    var savedAll = saved; if (mix && scorer && saved.sc) saved = Object.assign({}, saved, saved.sc, { robots: [], mode: null });   // (a score keeper's own settings stand beside its game's: saveSetup)
    if (scorer) (o.options || []).forEach(function (op) { state.options[op.id] = saved.sc && saved.sc.options && saved.sc.options[op.id] != null ? saved.sc.options[op.id] : op.value; });
    var names = (saved.names || []).map(function (n) { return isPersonName(n) && !guestGone(n) ? n : ''; });
    // (the people chosen on this game's other page, Keep score's or the game's, a moment ago; not after the home sheet's Play,
    // which saved everyone chosen since, or anyone added in those 20 seconds was left out)
    (function () { var c = null; try { c = JSON.parse(sessionStorage.getItem('gn_ppl') || 'null'); } catch (e) {} if (mix && !GO && c && game && c.id === game.id && c.to === pageKey() && Date.now() - c.t < 20000) { names = c.names.slice(); saved = Object.assign({}, saved, { count: Math.max(c.count || 0, names.length), robots: c.robots || [], names: names }); if (c.p) panel = c.p; } })();
    // The first seat starts as whoever is signed in on this device, rather than an empty "Player 1" (unless that
    // seat was last played by someone else, or they sit somewhere else at this table)
    (function () {
      var me = lsGet('my_name', '').trim();
      if (names[0] || !isPersonName(me)) return;
      if (names.some(function (n) { return n && avKey(n) === avKey(me); })) return;
      names[0] = me;
    })();
    // The computer players' names stay as they were last time, so the robots named on the home screen's sheet are the
    // ones that sit down when the game starts there
    var bots = (saved.bots || []).filter(function (b) { return typeof b === 'string' && CPU_NAMES.indexOf(b) >= 0; }).slice(0, 8);
    bots = bots.concat(cpuNames(8 - bots.length, bots));
    // cpu:'mix' tables: which seats (after the first) are robots, remembered with the names
    var robots = {}; (saved.robots || []).forEach(function (i) { if (i > 0) robots[i] = true; });
    // The computer's skill ({robot: true} on that option): each robot seat carries its own, shown on its tile
    var lvOp = (o.options || []).filter(function (op) { return op.robot; })[0] || null;
    var levels = {}; if (saved.levels) Object.keys(saved.levels).forEach(function (k) { levels[k] = saved.levels[k]; });
    var openHelp = {}, scOpen = {};   // (scOpen: the folded option rows that are open, each until its own head is tapped again)
    // One table, no mode cards: when a game's ways to play are the standard Just me / vs Computer / Pass & play
    // (plus Play online), the seats say it all. One seat is Just me, robots in every other seat is vs Computer,
    // people (and robots, where the game mixes them) is Pass & play, and Play online is a smaller button beside
    // the start button. The game still gets the same mode ids in onStart. A game with no pass and play (just you, or
    // you and the computer, plus online: Centipede, TetriNET) is one table too: its other seats are the computer's.
    var MK = {}, merged = false;
    if (o.modes && o.modes.length > 1 && P && !o.noMerge && (!EDIT_DEFAULTS || IN_SHEET)) {
      o.modes.forEach(function (m) { if (m.kind && !MK[m.kind]) MK[m.kind] = m.id; });
      merged = o.modes.every(function (m) { return /^(solo|cpu|local|online)$/.test(m.kind || ''); }) && !!(MK.local || MK.online) && !!(MK.cpu || MK.solo);
    }
    function modeCpu(m) { return typeof P.cpu === 'function' ? P.cpu(m) : P.cpu; }
    function modeRange(m) { var r = typeof P.range === 'function' ? P.range(m) : null; return r || [P.min || 1, P.max || P.min || 1]; }
    function inRange(m, n) { var r = modeRange(m); return n >= r[0] && n <= r[1]; }
    var localMix = merged && !!MK.local && modeCpu(MK.local) === 'mix';
    function robotsOk(n) { return !!(MK.cpu && inRange(MK.cpu, n)) || localMix; }
    // the mode the seats add up to
    function resolved() {
      var n = state.count, others = 0, bot = 0;
      if (MK.solo && n === 1) return MK.solo;
      if (!MK.local) return MK.cpu || MK.solo;
      for (var j = 1; j < n; j++) { others++; if (robots[j]) bot++; }
      if (MK.cpu && others && bot === others && inRange(MK.cpu, n)) return MK.cpu;
      if (MK.cpu && !inRange(MK.local, n)) return MK.cpu;
      return MK.local;
    }
    if (merged) {
      // last time it was vs Computer (before this screen merged its cards): the other seats start as robots
      if (saved.mode === MK.cpu && !(saved.robots || []).length) for (var rj = 1; rj < 12; rj++) robots[rj] = true;
      // first time here: start the way the first card used to (usually you and the computer)
      if (!saved.mode && !saved.count) {
        var first = o.modes[0];
        saved = Object.assign({}, saved, { count: P.count || modeRange(first.id)[0] });
        if (first.kind === 'cpu') for (var fj = 1; fj < 12; fj++) robots[fj] = true;
      }
    }
    // Opened from the home screen with its players filter on (?np=1 Just me, 2 Two of us, 3 Three or more):
    // start on a mode that suits that many people (vs Computer or solo for one, Pass & play for more) and seat them
    var NP = 0; try { NP = Math.min(3, parseInt(new URLSearchParams(location.search).get('np'), 10) || 0); } catch (e) {}
    if (NP && P && (!EDIT_DEFAULTS || IN_SHEET)) {
      var cpuOf = function (m) { return typeof P.cpu === 'function' ? P.cpu(m) : P.cpu; };
      var fits = function (m, h) {   // can this mode seat h people at this device? (computer seats mean one person;
        var c = cpuOf(m);            // a table that mixes people and robots seats one person, or as many as it holds)
        if (c && (c !== 'mix' || h === 1)) return h === 1;
        var r = (typeof P.range === 'function' && P.range(m)) || [P.min || 1, P.max || P.min || 1];
        return h >= 3 ? r[1] >= 3 : h >= r[0] && h <= r[1];
      };
      if (o.modes && o.modes.length > 1 && !o.modeLocked && !fits(state.mode, NP)) {
        var fit = o.modes.filter(function (m) { return !/online|real/i.test(m.id) && fits(m.id, NP); })[0];
        if (fit) state.mode = fit.id;
      }
      var npCpu = cpuOf(state.mode);
      if (!npCpu || (npCpu === 'mix' && NP > 1 && fits(state.mode, NP))) saved = Object.assign({}, saved, { count: NP >= 3 ? Math.max(3, saved.count || 0) : NP });
    }
    // (merged screens: one person from the home screen's filter plays the robots; two or more seats people. Two
    // people at a table that needs more seats than that, where people and robots mix: its smallest table, with
    // robots in the other seats)
    if (NP && merged) {
      robots = {};
      if (NP === 1 && !MK.solo && MK.cpu) for (var nj = 1; nj < 12; nj++) robots[nj] = true;
      else if (NP === 2 && localMix && range()[0] > 2) { saved = Object.assign({}, saved, { count: range()[0] }); for (var nk = 2; nk < range()[0]; nk++) robots[nk] = true; }
    }

    var wrap = el('div', { class: 'setup' });
    // the game's icon and its name side by side, centred (the Defaults editor keeps its stacked header)
    wrap.appendChild(el('div', { class: 'setup-hero' + (game && window.GameIcon && !EDIT_DEFAULTS ? ' k-row' : '') }, [
      game && window.GameIcon ? el('div', { class: 'k-hero-ic', html: GameIcon(game.id) }) : null,
      el('h1', { text: o.title || (game && game.name) || '' }),
      mix && !IN_SHEET ? helpPair(game, opts.guide || opts.rules ? help : null) : null,
      EDIT_DEFAULTS && !IN_SHEET ? el('p', { text: 'Set how this game starts. Saved on this device.' }) : null   // (just the name: no tagline)
    ]));
    if (EDIT_DEFAULTS && !IN_SHEET) wrap.firstChild.insertBefore(el('div', { class: 'k-defs-tag', text: 'Defaults' }), wrap.firstChild.querySelector('h1'));

    // Who's playing comes first, right under the title; then the modes and options.
    // Games that add their own pickers put them after .k-seats (options live in .k-opts).
    var seatsBox = el('div', { class: 'stack k-seats' });
    wrap.appendChild(seatsBox);
    if (mix) { wrap.classList.add('k-mix', 'k-folded'); [wrap.firstChild, seatsBox].forEach(function (c) { c.classList.add('k-mxk'); }); }
    var modesBox = null, ownModes = !!(o.modes && o.modes.length > 1 && !merged);
    if (ownModes || mix) {
      modesBox = el('div', { class: 'modes' });
      wrap.appendChild(modesBox);
    }
    var optsBox = el('div', { class: 'stack k-opts' + (mix ? ' k-mxk' : '') });
    wrap.appendChild(optsBox);

    function cpuFor() {
      if (merged && !MK.local) return MK.cpu && inRange(MK.cpu, state.count) ? 'seats' : false;   // (no pass and play: every other seat is the computer's)
      if (merged) return robotsOk(state.count) ? 'mix' : false;
      return P && typeof P.cpu === 'function' ? P.cpu(state.mode) : (P && P.cpu) || false;
    }
    function range() {
      if (merged) {   // every count some way to play here can seat
        var lo = 99, hi = 0;
        [MK.solo, MK.cpu, MK.local].forEach(function (m) { if (m) { var q = modeRange(m); lo = Math.min(lo, q[0]); hi = Math.max(hi, q[1]); } });
        return [lo, hi];
      }
      var r = P && typeof P.range === 'function' ? P.range(state.mode) : null;
      return r || [P.min || 1, P.max || P.min || 1];
    }

    // per-robot skill: on mixed tables with a skill option
    // (wherever the computer has a seat, its skill is chosen on that seat in the players sheet and shown on its tile,
    // never as a row among the game's options: Tim, 2026-11-17, of Pong's Tunnel, whose one computer seat is fixed, "cpu
    // skill should be tied to the player picker not in game options")
    function lvTiles() { return !!(lvOp && P && cpuFor()); }
    function lvChoices() { return lvOp ? (typeof lvOp.choices === 'function' ? lvOp.choices(state.count, state.mode, state.options) : lvOp.choices) : []; }
    // (deal: 'mix' on that option: a choice that deals the others out, one kind after another, robot by robot)
    function ownLv(i) {
      var cs = lvChoices(), v = levels[i];
      if (v != null && cs.some(function (c) { return String(c[0]) === String(v); })) return v;
      return state.options[lvOp.id];
    }
    function levelOf(i) {
      var v = ownLv(i); if (!lvOp.deal || String(v) !== lvOp.deal) return v;
      var cs = lvChoices().filter(function (c) { return String(c[0]) !== lvOp.deal; }), k = 0; for (var j = 1; j < i; j++) if (seatCpu(j)) k++;
      return cs[k % cs.length][0];
    }
    function hasLv(i, v) { return String(lvOp.deal && String(v) === lvOp.deal ? ownLv(i) : levelOf(i)) === String(v); }
    // A Hard computer at the table turns Hints off (Tim, 2026-11-26: "I want hints off against hard automatically").
    // Only a change of whether a Hard computer sits acts, so a player can still turn Hints back on by hand.
    var hintOp = (o.options || []).filter(function (op) { return op.id === 'hints'; })[0] || null, hardWas = null;
    function hardSeated() {
      if (!lvOp || !P) return false;
      var cs = lvChoices(); if (!cs || cs.length < 2) return false;
      var top = String(cs[cs.length - 1][0]), cpu = cpuFor(); if (!cpu) return false;
      for (var i = 1; i < state.count; i++) if (seatCpu(i) && String(levelOf(i)) === top) return true;
      return false;
    }
    function autoHints() {
      if (!hintOp) return;
      var h = hardSeated();
      if (h !== hardWas) {
        if (h && state.options.hints !== 'off') { state.options.hints = 'off'; autoOff = true; if (hardWas === false && !document.querySelector('body > .k-scrim')) toast('Hints are off while an Expert computer plays. You can turn them back on under Hints.', 4200); }
        else if (!h && hardWas && autoOff) { state.options.hints = 'on'; autoOff = false; }
        hardWas = h;
      }
    }
    var autoOff = false;
    // a mode card's words: the game's own, else its kind's (Pass & play says computers can join when seats can be robots)
    function modeDesc(m) {
      if (m.desc != null) return m.desc;
      var k = MODE_KINDS[m.kind || m.id]; if (!k) return '';
      if (k.mix && P && cpuOf2(m.id) === 'mix') return k.mix;
      if ((m.kind || m.id) === 'local' && P) { var r = (typeof P.range === 'function' && P.range(m.id)) || [P.min || 1, P.max || P.min || 1]; if (r[1] === 2) return 'Two of you take turns on this phone'; }
      return k.desc;
    }
    function cpuOf2(m) { return P && typeof P.cpu === 'function' ? P.cpu(m) : (P && P.cpu) || false; }
    function renderModes() {
      if (!modesBox) return;
      if (mix) { mixModes(); mixTiles(); return; }
      modesBox.innerHTML = '';
      modesBox.classList.toggle('k-open', foldModes && modesOpen);
      if (foldModes) {   // (folded to fit the screen: one row that names the kind of play chosen)
        var cm = o.modes.filter(function (m) { return m.id === state.mode; })[0] || o.modes[0], ck = MODE_KINDS[cm.kind || cm.id] || {};
        modesBox.appendChild(el('button', { type: 'button', class: 'k-scrow', 'aria-expanded': String(modesOpen), onclick: function () { modesOpen = !modesOpen; sfx('tap'); haptic('light'); renderModes(); } },
          [el('span', { class: 'k-scl', text: o.modesLabel || 'Way to play' }), el('span', { class: 'k-scv', text: cm.title || ck.title || cm.id }), el('span', { class: 'k-scc', html: icon('down') })]));
        if (!modesOpen) return;
      }
      o.modes.forEach(function (m) {
        var k = MODE_KINDS[m.kind || m.id] || {};
        modesBox.appendChild(el('button', {
          type: 'button', class: 'mode' + (state.mode === m.id ? ' on' : ''),
          onclick: function () { state.mode = m.id; modesOpen = false; sfx('tap'); haptic('light'); renderModes(); renderSeats(); }
        }, [el('span', { class: 'e', html: icon(m.icon || k.icon || 'sparkle') }), el('span', { class: 'tx' }, [el('span', { class: 't', text: m.title || k.title || m.id }), el('span', { class: 'd', text: devWord(modeDesc(m)) })]), el('span', { class: 'ok', html: icon('check') })]));
      });
    }
    // op.choices can be a function of (player count, mode), e.g. "who goes first" offering each seat
    // op.when(mode, options, count) and op.choices(count, mode, options) can depend on the other options' values
    // op.onPick(value, options): a choice that sets other options too (a preset); it may change options in place
    // op.local: true for an option that only matters with everyone at one device (Hand over between turns): the online review leaves it out
    function choicesOf(op) { return typeof op.choices === 'function' ? op.choices(state.count, state.mode, state.options) : op.choices; }
    // A setup that would not fit the screen folds its options into one-line rows (each its name and what it is set to;
    // a tap opens its choices), the way the home screen's sheet shows them, so the start button and the Players card
    // are in view without scrolling (Tim, 2026-11-11). Once folded it stays folded.
    // If that is not enough, the title and the Players card draw in (k-snug), and last the cards for the kinds of play
    // fold into one row that names the chosen one (a tap opens the cards again).
    var fold = mix, snug = false, foldModes = false, modesOpen = false;
    function fitFold() {
      if (mix || IN_SHEET || !wrap.isConnected || Object.keys(scOpen).length || modesOpen) return;
      var se = document.scrollingElement || document.documentElement;
      for (var i = 0; i < 3 && se.scrollHeight > se.clientHeight + 1; i++) {
        if (!fold && (o.options || []).length) { fold = true; wrap.classList.add('k-folded'); renderOptions(); }
        else if (!snug) { snug = true; wrap.classList.add('k-snug'); }
        else if (!foldModes && modesBox) { foldModes = true; renderModes(); }
        else return;
      }
    }
    function renderOptions() {
      drawOptions(); if (mix) mixTiles();
    }
    function drawOptions() {
      optsBox.innerHTML = '';
      (o.options || []).forEach(function (op) {
        if (op.when && !op.when(state.mode, state.options, state.count)) return;
        if (op.robot && lvTiles()) return;   // (each robot's tile carries it)
        // op.render(value, set): the game draws its own picker (a value it keeps in the options like any other)
        if (op.render) { optsBox.appendChild(op.render(state.options[op.id], function (v) { state.options[op.id] = v; renderOptions(); }, { count: state.count, seats: P ? seatList() : [] })); return; }
        var seg = el('div', { class: 'seg' }), choices = choicesOf(op);
        if (!choices.some(function (c) { return String(c[0]) === String(state.options[op.id]); })) state.options[op.id] = op.value;
        choices.forEach(function (c) {
          seg.appendChild(el('button', {
            type: 'button', class: (String(state.options[op.id]) === String(c[0]) ? 'on' : '') + (chSub(c) ? ' k-two' : ''), html: chHtml(c),
            onclick: function () { state.options[op.id] = c[0]; if (op.onPick) op.onPick(c[0], state.options); sfx('tap'); if (P && (typeof P.teams === 'function' || typeof P.stake === 'function')) renderSeats(); else renderOptions(); }
          }));
        });
        var lab = el('div', { class: 'label' }, [el('span', { text: op.label })]);
        var cur = choices.filter(function (c) { return String(c[0]) === String(state.options[op.id]); })[0];
        var note = devWord([op.help, cur && cur[2]].filter(Boolean).join(' '));
        var hasHelp = op.help || choices.some(function (c) { return c[2]; });
        // (a setting where some choices have words and the chosen one has none still keeps its ?, which says what the
        // others mean, so the ? never comes and goes as the choice changes)
        if (hasHelp && !note) note = devWord(choices.filter(function (c) { return c[2]; }).map(function (c) { return chText(c) + ': ' + c[2]; }).join(' '));
        // In the home screen's sheet each option is one row, its name and what it's set to; tap it to open its
        // choices (and what they mean), pick one and it folds back up
        if (IN_SHEET || fold) {
          // A setting with a few short choices is played on its row (Tim, 2026-11-15: "most settings are easy to just have
          // toggles where you can either tap off on or a score target. Surface those on the option selection instead of
          // making the user open up another menu"): On and Off as a switch, two to four short choices as a row of
          // buttons, and a ? at the end of the row that opens what the setting means under it
          var inl = inlineKind(op, choices);
          if (inl) {
            var helpOpen = !!openHelp[op.id];
            var pickC = function (c) {
              if (String(state.options[op.id]) === String(c[0])) return;
              state.options[op.id] = c[0]; if (op.onPick) op.onPick(c[0], state.options); sfx('tap'); haptic('light');
              if (P && (typeof P.teams === 'function' || typeof P.stake === 'function')) renderSeats(); else renderOptions();
            };
            var ctl;
            if (inl.sw) {
              var isOn = String(state.options[op.id]) === String(inl.on[0]);
              ctl = el('button', { type: 'button', class: 'k-isw' + (isOn ? ' on' : ''), role: 'switch', 'aria-checked': String(isOn), 'aria-label': op.label,
                onclick: function () { pickC(isOn ? inl.off : inl.on); } }, [el('i')]);
            } else {
              ctl = el('div', { class: 'k-iseg', role: 'radiogroup', 'aria-label': op.label }, choices.map(function (c) {
                var on = String(state.options[op.id]) === String(c[0]);
                return el('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: on ? 'on' : '', text: chText(c), onclick: function () { pickC(c); } });
              }));
            }
            var qb = hasHelp && note ? el('button', { type: 'button', class: 'k-iq' + (helpOpen ? ' on' : ''), 'aria-expanded': String(helpOpen), 'aria-label': 'What ' + op.label + ' means',
              onclick: function () { openHelp[op.id] = !helpOpen; sfx('tap'); renderOptions(); } }, [el('span', { text: '?' })]) : null;
            optsBox.appendChild(el('div', { class: 'k-opt k-sc k-inl' + (helpOpen ? ' k-open' : '') }, [
              el('div', { class: 'k-inrow' }, [el('span', { class: 'k-scl', text: op.label }), ctl, qb]),
              helpOpen && note ? el('p', { class: 'k-help', text: note }) : null]));
            return;
          }
          var openNow = !!scOpen[op.id];
          // (a choice keeps the row open, so the choices and what they mean stay in view until the row's own head is tapped
          // again: Tim, 2026-11-16, "keep the game options visible until the user collapses it back manually")
          var row = el('button', { type: 'button', class: 'k-scrow', 'aria-expanded': String(openNow), onclick: function () { if (openNow) delete scOpen[op.id]; else scOpen[op.id] = 1; sfx('tap'); haptic('light'); renderOptions(); } },
            [el('span', { class: 'k-scl', text: op.label }), el('span', { class: 'k-scv', text: cur ? chText(cur) : '' }), el('span', { class: 'k-scc', html: icon('down') })]);
          // A setting that has words about it has the same ? at the end of its row as a setting played on its row, and
          // the words come up under it only when the ? is tapped (Tim, 2026-11-16: "found some rules with explanations
          // but no question mark")
          var hq = !!(hasHelp && note), hOpen = hq && !!openHelp[op.id];
          var head = hq ? el('div', { class: 'k-scrw' }, [row, el('button', { type: 'button', class: 'k-iq' + (hOpen ? ' on' : ''), 'aria-expanded': String(hOpen), 'aria-label': 'What ' + op.label + ' means',
            onclick: function () { openHelp[op.id] = !hOpen; sfx('tap'); renderOptions(); } }, [el('span', { text: '?' })])]) : row;
          var scBox = el('div', { class: 'k-opt k-sc' + (openNow ? ' k-open' : '') + (hOpen ? ' k-hon' : '') }, [head, seg].concat(hOpen ? [el('p', { class: 'k-help', text: note })] : []));
          optsBox.appendChild(scBox);
          if (openNow && !mix) setTimeout(function () { try { scBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 30);
          return;
        }
        var box = el('div', { class: 'k-opt' + (openHelp[op.id] ? ' help-on' : '') }, [lab, seg]);
        if (hasHelp) {
          lab.appendChild(el('button', { type: 'button', class: 'k-q', 'aria-label': 'What does ' + op.label + ' mean?', 'aria-expanded': String(!!openHelp[op.id]), text: '?',
            onclick: function () { openHelp[op.id] = !openHelp[op.id]; sfx('tap'); renderOptions(); } }));
          box.appendChild(el('p', { class: 'k-help', text: note || '' }));
        }
        optsBox.appendChild(box);
      });
    }
    function seatCpu(i) { var cpu = cpuFor(); return cpu === 'seats' ? i > 0 : cpu === 'mix' ? !!robots[i] : !!(cpu && i > 0); }
    // who sits where right now: [{name ('' when nobody is named), cpu}] (also handed to the game as setup.seats())
    function seatList() {
      var out = [];
      for (var i = 0; i < state.count; i++) { var c = seatCpu(i); out.push({ name: c ? (bots[i - 1] || 'Computer') : String(names[i] || '').trim(), cpu: c }); }
      return out;
    }
    // The table as the players sheet reads it (see playersSheet): what each count allows is worked out up front
    function seatModel() {
      var r = range(), keep = state.count, cpuAt = {}, ch = {}, rb = {}, lv = {};
      var tm = {};
      for (var n = Math.max(1, r[0]); n <= r[1]; n++) { state.count = n; cpuAt[n] = cpuFor(); tm[n] = teamsAt(n); if (lvOp) ch[n] = (lvChoices() || []).map(function (c) { return [c[0], c[1], c[2] || '']; }); }
      state.count = keep;
      Object.keys(robots).forEach(function (k) { if (robots[k]) rb[k] = true; }); Object.keys(levels).forEach(function (k) { lv[k] = levels[k]; });
      return { label: P.label || "Who's playing?", lo: r[0], hi: r[1], count: state.count, names: names.slice(), robots: rb, levels: lv, bots: bots.slice(),
        cpu: cpuAt, teams: tm, hints: !!hintOp, merged: merged, together: merged && !localMix, lv: lvOp ? { label: lvOp.label || 'Computer skill', def: state.options[lvOp.id], ch: ch } : null };
    }
    function seatApply(M) {
      if (!M) return;
      state.count = M.count; names = (M.names || []).slice(); bots = (M.bots || bots).slice();
      robots = {}; Object.keys(M.robots || {}).forEach(function (k) { if (M.robots[k]) robots[k] = true; });
      levels = {}; Object.keys(M.levels || {}).forEach(function (k) { levels[k] = M.levels[k]; });
      if (lvOp && M.lv) state.options[lvOp.id] = M.lv.def;
      renderSeats();
    }
    // One more or one fewer seat, from the Players card's own − and + (Tim, 2026-11-15): a seat added is filled the
    // way the players sheet fills one (a robot where the computer plays the other seats, otherwise an open seat), and the
    // last seat is the one that leaves
    function stepSeats(d, quiet) {
      var r = range(), n = state.count + d;
      if (n < Math.max(1, r[0]) || n > r[1]) return;
      var M = seatModel();
      while (M.names.length < M.count) M.names.push('');
      if (d > 0) { M.count = n; if (M.names.length < n) M.names.push(''); }
      else { var k = M.count - 1; M.names.splice(k, 1); delete M.robots[k]; delete M.levels[k]; M.count = n; }
      if (!quiet) { sfx(d > 0 ? 'pop' : 'whoosh'); haptic('light'); }   // (the dial ticks for itself)
      seatApply(M);
    }
    // Change who's playing: one seat and nothing else to set is just the name picker; anything more is the players
    // sheet (on the home screen, over its game sheet, when this setup is in that sheet's frame)
    function openPlayers() {
      sfx('tap'); haptic('light');
      var r = range();
      if (r[1] <= 1 && !cpuFor()) { pickName(function (n) { names[0] = n; renderSeats(); }, { title: P.label || "Who's playing?" }); return; }
      if (IN_SHEET) { try { parent.postMessage({ kitSheet: 'players', m: seatModel() }, location.origin); } catch (e) {} return; }
      playersSheet(seatModel(), { onChange: seatApply });
    }
    if (IN_SHEET) window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !e.data || !wrap.isConnected) return;
      if (e.data.kitSheet === 'players') seatApply(e.data.m);
      else if (e.data.kitSheet === 'press' && e.data.which === 'who') openPlayers();   // (the sheet's Players card was tapped)
      else if (e.data.kitSheet === 'step') stepSeats(e.data.d > 0 ? 1 : -1);   // (its − or +)
    });
    // Who's playing, at a glance: the people (and robots, with their skill) seated the way the game was last played.
    // One tap opens the players sheet to change how many, who sits where and which seats the computer plays.
    // (on the home screen's game sheet the players are a card of the sheet's own, above these options: this tells it
    // who is seated, kitSheet 'who'; null when this setup has nobody to name)
    function tellWho(list, one, teams) { if (IN_SHEET) try { var r = P ? range() : [0, 0]; parent.postMessage({ kitSheet: 'who', seats: list, one: !!one, teams: teams || null, count: state.count, lo: Math.max(1, r[0]), hi: r[1] }, location.origin); } catch (e) {} }
    // The sides at this table: players.teams ([[seat, ...], ...], or a function of the count, the options and the mode
    // for games where partners are a choice); two seats with no teams are simply one against the other (players.vs:
    // false for two who play together).
    var lastWho = null;   // who the Players card shows: {seats, teams}
    function teamsAt(n) {
      if (!P) return null;
      var t = typeof P.teams === 'function' ? P.teams(n, state.options, state.mode) : P.teams;
      if (t && t.length > 1) return t.map(function (side) { return side.filter(function (i) { return i < n; }); }).filter(function (side) { return side.length; });
      return n === 2 && P.vs !== false ? [[0], [1]] : null;
    }
    function renderSeats() {
      // (the card with the dial stays on the page while the count changes, so a finger turning the dial keeps hold of it;
      // only the players are swapped, and they bubble in and out: bubbleSwap)
      var keepBox = seatsBox.querySelector(':scope > .k-whobox.has-n'), keepDial = keepBox && keepBox.querySelector(':scope > .k-dial');
      [].slice.call(seatsBox.childNodes).forEach(function (c) { if (c !== keepBox) seatsBox.removeChild(c); });
      function dropKeep() { if (keepBox && keepBox.parentNode) keepBox.parentNode.removeChild(keepBox); keepBox = keepDial = null; }
      seatsBox.style.display = '';
      if (!P) { dropKeep(); renderOptions(); if (mix) mixModes(); mixTiles(); return; }
      var r = range(), cpu = cpuFor();
      if (!state.count) state.count = Math.min(r[1], Math.max(r[0], saved.count || P.count || r[0]));
      state.count = Math.min(r[1], Math.max(r[0], state.count));
      if (merged) { state.mode = resolved(); if (!robotsOk(state.count)) robots = {}; cpu = cpuFor(); }
      autoHints(); renderOptions();
      if (mix) { dropKeep(); mixWho(); mixModes(); mixTiles(); return; }
      if (r[1] === 0) { dropKeep(); tellWho(null); return; }   // a mode with nobody to seat (Bingo's caller)
      var label = el('div', { class: 'label grow', style: { margin: 0 }, text: P.label || "Who's playing?" });
      if (P.names === false) {   // nobody is named: just how many
        dropKeep();
        var head = el('div', { class: 'row' }, [label]);
        if (r[1] > r[0]) {
          var out = el('output', { text: String(state.count) });
          var minus = el('button', { type: 'button', 'aria-label': 'Fewer players', text: '−', onclick: function () { state.count--; sfx('tap'); renderSeats(); } });
          var plus = el('button', { type: 'button', 'aria-label': 'More players', text: '+', onclick: function () { state.count++; sfx('tap'); renderSeats(); } });
          minus.disabled = state.count <= r[0]; plus.disabled = state.count >= r[1];
          head.appendChild(el('div', { class: 'stepper' }, [minus, out, plus]));
        }
        seatsBox.appendChild(head); tellWho(null);
        return;
      }
      // Crowded tables: keep robot names short so they fit
      if (state.count >= 4) bots.forEach(function (b, k) { if (b.length > 8) bots[k] = cpuNames(1, bots, 8)[0] || b; });
      var lvs = lvTiles() ? lvChoices() || [] : null, told = [];
      seatList().forEach(function (st, i) {
        var c = playerColor(i), nm = st.name || (i === 0 && cpu ? 'You' : 'Player ' + (i + 1)), tag = null;
        if (st.cpu && lvs) { var cur = lvs.filter(function (x) { return String(x[0]) === String(levelOf(i)); })[0]; if (cur) tag = el('small', { text: cur[1] }); }
        // (at a casino game, what each person sits down with: their whole bankroll, a buy-in taken from it, or the table's
        // money, as the game says in players.stake(mode, options): null the bankroll, {buyin: n}, {table: n}, or false for
        // chips that aren't money; Tim, 2026-11-15: "some casino games ... can bring the whole bankroll. Others require a
        // buy-in amount")
        var money = null;
        if (!st.cpu) try {
          var stk = P && typeof P.stake === 'function' ? P.stake(state.mode, state.options, state.count) : null;
          if (stk && stk.table) money = { amt: +stk.table, kind: 'table' };
          else if (stk !== false && typeof Casino !== 'undefined' && Casino && typeof Casino.peek === 'function') {
            var bk = Casino.peek(st.name ? nm : '');
            money = stk && stk.buyin ? { amt: Math.min(+stk.buyin, bk), kind: 'buyin' } : { amt: bk, kind: 'bank' };
          }
        } catch (e) {}
        told.push({ name: nm, cpu: !!st.cpu, tag: tag ? tag.textContent : '', anon: !st.name, money: money });
      });
      var one = r[1] <= 1 && !cpu, teams = teamsAt(state.count);
      lastWho = { seats: told, teams: teams };   // (the Play online review shows the same chips)
      if (IN_SHEET) { dropKeep(); seatsBox.style.display = 'none'; tellWho(told, one, teams); return; }
      // the Players card: who is already seated as chips (robots with their skill; partners and sides as people say
      // them), and a tap opens the players sheet
      var chips = whoChips(told, teams, 'k');
      var card = el('button', { type: 'button', class: 'k-who', 'aria-label': (one ? 'Change who is playing: ' : 'Change the players: ') + whoSaid(told, teams), onclick: openPlayers },
        [el('span', { class: 'k-who-tx' }, [el('div', { class: 'k-who-t', text: one ? 'Player' : 'Players' }), chips]), el('span', { class: 'k-who-go', html: icon('right') })]);
      var lo = Math.max(1, r[0]);
      if (r[1] > lo && keepDial && +keepDial.getAttribute('aria-valuemin') === lo && +keepDial.getAttribute('aria-valuemax') === r[1] && keepBox.querySelector(':scope > .k-who .k-toks')) {
        var oldCard = keepBox.querySelector(':scope > .k-who');
        bubbleSwap(oldCard.querySelector('.k-toks'), chips);
        oldCard.setAttribute('aria-label', card.getAttribute('aria-label'));
        keepDial.__set(state.count);
      } else if (r[1] > lo) { dropKeep(); seatsBox.appendChild(el('div', { class: 'k-whobox has-n' }, [card, countStepper(state.count, lo, r[1], stepSeats)])); }
      else { dropKeep(); seatsBox.appendChild(card); }
    }
    // ══ The start screen: Who, Mode, Rules, Play ══════════════════════════════
    // (Tim, 2026-12-30: ten concepts, then "i'm partial to 1 in general but there are parts of 5/6/8 that i like", then
    // "give each button a label, like who, mode, rules, and then each button itself should have a very short descriptor",
    // then "Build it".) The tiles and Play stand still at the bottom at one size; the tile that is open shows its choices
    // above them. The parts of the setup stay direct children of .setup, so a game that adds its own keeps working: what
    // isn't marked k-mxk belongs to Rules, or to Mode when it says data-mx="way" (kit.css shows them by data-p).
    var mxTr = el('div', { class: 'k-mxtr k-mxk', 'aria-hidden': 'true' }), mxQ = el('h3', { class: 'k-mxq k-mxk', 'aria-live': 'polite' }), mxT = el('div', { class: 'k-mxt' }), startBtn = null;
    var botSel = -1, adding = false, starred = false, swapSel = -1, moreWho = false, took = {}, lastBots = [], roster = null;
    // the table as a list, seat by seat, and back
    function table() {
      var L = []; for (var i = 0; i < state.count; i++) { var c = seatCpu(i); L.push(c ? { bot: 1, lv: levels[i], nm: bots[i - 1] } : { n: String(names[i] || '').trim() }); }
      return L;
    }
    function setTable(L) {
      var bn = L.map(function (x, i) { return i && x.bot ? x.nm : null; }), used = bn.filter(Boolean);
      var spare = bots.filter(function (b) { return used.indexOf(b) < 0; }), nb = [];
      for (var i = 1; i < Math.max(9, L.length); i++) { var want = bn[i]; if (want && nb.indexOf(want) < 0) nb.push(want); else nb.push(spare.length ? spare.shift() : cpuNames(1, nb.concat(used))[0] || 'Computer'); }
      bots = nb; state.count = L.length; names = L.map(function (x) { return x.bot ? '' : x.n || ''; });
      robots = {}; levels = {};
      L.forEach(function (x, i) { if (x.bot) { robots[i] = true; if (x.lv != null) levels[i] = x.lv; } });
      if (L.some(function (x) { return x.bot; })) lastBots = L.filter(function (x) { return x.bot; }).map(function (x) { return x.lv; });
      swapSel = -1; if (botSel >= L.length || (botSel > 0 && !L[botSel].bot)) botSel = -1;
      renderSeats();
    }
    function cpuAt(n) { var k = state.count; state.count = n; var c = cpuFor(); state.count = k; return c; }
    function fixedCpu(c) { return !!c && c !== 'mix'; }
    function maxHere() { if (merged) return MK.local ? modeRange(MK.local)[1] : 1; var c = P ? cpuFor() : false; return fixedCpu(c) ? 1 : P ? range()[1] : 1; }
    var together = merged && !!MK.local && !localMix;   // (this game seats people or robots, never both)
    function fillTo(L, n) {   // up to n seats: robots where the computer can sit, open seats otherwise
      while (L.length < n) { var c = cpuAt(n), ppl = L.filter(function (x) { return !x.bot; }).length, k = L.filter(function (x) { return x.bot; }).length; L.push(c && !(together && ppl > 1) ? { bot: 1, lv: lastBots[k] } : { n: '' }); }
      return L;
    }
    function join(name) {
      var L = table(), r = range(), k = avKey(name), hiP = maxHere();
      if (hiP <= 1) { L[0] = { n: name }; return setTable(L); }
      var open = -1, bot = -1; L.forEach(function (x, i) { if (i && !x.bot && !x.n && open < 0) open = i; if (x.bot && bot < 0) bot = i; });
      if (open > 0) L[open].n = name;
      else if (together && bot > 0) { L = L.filter(function (x) { return !x.bot; }).concat([{ n: name }]); }
      else if (bot > 0) { took[k] = L[bot]; L[bot] = { n: name }; }
      else if (L.length < r[1]) L.push({ n: name });
      else if (r[1] === 2) L[1] = { n: name };
      else return toast('Every seat is taken');
      setTable(fillTo(L, r[0]));
    }
    function leave(i) {
      var L = table(), x = L[i], ppl = L.filter(function (q) { return !q.bot; }).length, r = range(); if (!x || x.bot || ppl < 2) return;
      var back = took[avKey(x.n)]; delete took[avKey(x.n)];
      if (back && cpuAt(L.length) === 'mix') L[i] = back; else L.splice(i, 1);
      if (L[0].bot) { var p = 0; while (L[p].bot) p++; L.unshift(L.splice(p, 1)[0]); }
      if (together && ppl === 2 && MK.cpu) L = fillTo(L.slice(0, 1), Math.max(modeRange(MK.cpu)[0], Math.min(modeRange(MK.cpu)[1], 1 + (lastBots.length || 1))));
      setTable(fillTo(L, r[0]));
    }
    function moreBots(d) {
      var L = table(), r = range(), n = L.length + d; if (n < r[0] || n > r[1]) return;
      if (d > 0) { var c = cpuAt(n), last = L.filter(function (x) { return x.bot; }).pop(); if (!c) return; L.push({ bot: 1, lv: last ? last.lv : lastBots[0] }); }
      else { var at = botSel; if (at < 1) for (var i = L.length - 1; i > 0; i--) if (L[i].bot) { at = i; break; } if (at < 1) return; L.splice(at, 1); botSel = -1; }
      setTable(L);
    }
    function setLevel(v) {
      var L = table(), at = botSel > 0 && L[botSel] && L[botSel].bot ? [botSel] : L.map(function (x, i) { return x.bot ? i : 0; }).filter(Boolean), sel = botSel;
      if (at.every(function (i) { return hasLv(i, v); })) return;
      if (sel < 1) state.options[lvOp.id] = v;
      // (a new skill brings a new robot, with a name of its own: Tim, 2026-11-27)
      var fresh = cpuNames(at.length, bots, L.length >= 4 ? 8 : 0);
      at.forEach(function (i, k) { L[i].lv = sel < 1 ? null : v; if (fresh[k]) L[i].nm = fresh[k]; });
      setTable(L); botSel = sel; mixWho();
    }
    // Just me and Pass & play are what the seats say; the other ways are chosen
    function hereWay() { if (!P) return 'solo'; for (var i = 1; i < state.count; i++) if (!seatCpu(i)) return 'pass'; return 'solo'; }
    function nowWay() { return scorer ? 'score' : way || hereWay(); }
    function setSolo() {
      way = null; if (!P) return renderModes();
      var L = table().slice(0, 1), r = range(), first = merged && o.modes[0].kind, def = P.count || 2;
      var want = r[0]; if (cpuAt(Math.max(r[0], 2)) && !(first === 'solo' && !lastBots.length)) want = Math.max(r[0], Math.min(r[1], lastBots.length ? 1 + lastBots.length : def));
      setTable(fillTo(L, Math.max(1, want)));
    }
    function setPass() { way = null; if (hereWay() !== 'pass') join(''); else renderSeats(); }
    // every way this game can be played, in order
    var netOk = false, ownNet = false, ownPick = false;
    function wayList() {
      var L = [], cat = game && game.ways || '', pg = scorer;
      if (pg) { if (/s/.test(cat)) L.push('solo'); if (/p/.test(cat)) L.push('pass'); if (/o/.test(cat)) L.push('own'); if (/t/.test(cat)) L.push('tv'); L.push('score'); return L; }
      if (!ownModes) {
        if (!P) L.push('solo');
        else {
          var hi = maxHere(), one = merged ? !!(MK.solo || MK.cpu || localMix) : !!cpuFor() || range()[0] <= 1;
          if (one) L.push('solo'); if (hi > 1) L.push('pass');
        }
      }
      if (netOk) L.push('own'); if (o.tv) L[o.tv.first ? 'unshift' : 'push']('tv'); if (o.alt) L.push('alt');
      if (game && game.score && game.score !== pageKey() && !DEMO) L.push('score');
      return L;
    }
    var KW = { solo: 'solo', cpu: 'solo', local: 'pass', online: 'own', buzz: 'pass' }, HUES = ['#8fd0ff', '#ffb0bd', '#93e3cf', '#c9b8ff', '#ffc988', '#f7e08a'];
    function ownWay(m) { return KW[m.kind] || (/^(net|.*online)$/i.test(String(m.id)) ? 'own' : null); }
    function pplColors() { var c = []; for (var i = 0; i < state.count; i++) if (!seatCpu(i)) c.push(playerColor(i)); return c; }
    function wayPicNow(w) {
      var b = ''; if (P) for (var i = 1; i < state.count; i++) if (seatCpu(i)) { b = lvOp ? botLevel(lvWord(i)) : 'n'; break; }
      return wayPic(w, { c: pplColors(), bot: w === 'solo' && !b && P && cpuAt(Math.max(2, range()[0])) && !(merged && MK.solo) ? 'n' : b });
    }
    function lvWord(i) { if (!lvOp) return ''; var v = String(levelOf(i)), c = (lvChoices() || []).filter(function (x) { return String(x[0]) === v; })[0]; return c ? chText(c) : ''; }
    // Keep score has a page of its own: the setup changes to that page's, the people coming along, and back again
    function swapTo(page, w) {
      var ppl = [], rb = []; for (var i = 0; i < state.count; i++) if (!seatCpu(i)) ppl.push(names[i] || '');
      var c = { id: game.id, to: page, t: Date.now(), names: ppl, count: ppl.length, robots: rb, p: 'way' };
      if (w === 'solo') { c = null; } else if (w === 'pass' && ppl.length < 2) { ppl.push(''); c.count = 2; }
      saveSetup();
      if (IN_SHEET) { try { parent.postMessage({ kitSheet: 'swap', page: page, way: w, ppl: c }, location.origin); } catch (e) {} return; }
      try { if (c) sessionStorage.setItem('gn_ppl', JSON.stringify(c)); } catch (e) {}
      root.classList.add('k-going'); location.href = page + '.html?way=' + w;
    }
    function pickWay(w) {
      sfx('tap'); haptic('light');
      if (scorer) { if (w !== 'score') swapTo(game.play, w); return; }
      if (w === 'score') return swapTo(game.score, 'score');
      if (w === 'solo') setSolo(); else if (w === 'pass') setPass(); else { way = w; renderSeats(); }
      setPanel(null, true);
    }
    function mixModes() {
      if (!modesBox) return;
      modesBox.innerHTML = '';
      var L = wayList(), n = 0;
      function card(pic, c, t, on, fn, d) {
        n++; modesBox.appendChild(el('button', { type: 'button', class: 'mode' + (on ? ' on' : ''), 'aria-pressed': String(!!on), 'aria-label': t + (d ? '. ' + d : ''), style: { '--wc': c }, onclick: fn }, [el('span', { class: 'e', html: pic }), el('span', { class: 't', text: t })]));
      }
      if (ownModes) o.modes.forEach(function (m, i) {
        var k = MODE_KINDS[m.kind || m.id] || {}, w = ownWay(m), t = m.title || k.title || m.id;
        card(w && !(m.icon && !KW[m.kind]) ? wayPic(w) : icon(m.icon || k.icon || 'sparkle'), w ? WAYS[w].c : HUES[i % HUES.length], t, !way && state.mode === m.id, function () { way = null; state.mode = m.id; sfx('tap'); haptic('light'); renderSeats(); setPanel(null, true); }, devWord(modeDesc(m)));
      });
      ownPick = extras().some(function (c) { return c.getAttribute('data-mxq'); });
      if (ownPick) L = L.filter(function (w) { return w !== 'solo' && w !== 'pass'; });
      L.forEach(function (w) {
        if (w === 'alt') card(icon(o.alt.icon || 'sparkle'), '#f7e08a', o.alt.label, way === 'alt', function () { pickWay('alt'); });
        else card(wayPicNow(w), WAYS[w].c, WAYS[w].t, ownModes ? way === w : nowWay() === w, function () { pickWay(w); });
      });
      modesBox.className = 'modes k-mxk k-mxm n' + n; if (n < (ownPick ? 1 : 2)) modesBox.innerHTML = '';
      var cm = ownModes && !way && o.modes.filter(function (m) { return m.id === state.mode; })[0], d = cm ? devWord(modeDesc(cm)) : '';
      if (d) modesBox.appendChild(el('p', { class: 'k-mxd', text: d }));
    }
    // ── Who ──
    function rosterNow() {
      if (roster) return roster;
      var me = lsGet('my_name', '').trim(), out = [], have = {};
      [isPersonName(me) ? me : ''].concat(knownNames(), guestNames()).forEach(function (n) { var k = avKey(n); if (k && !have[k]) { have[k] = 1; out.push(n); } });
      return (roster = out);
    }
    function moneyOf(i) {
      if (seatCpu(i)) return null;
      try {
        var stk = P && typeof P.stake === 'function' ? P.stake(state.mode, state.options, state.count) : null, nm = String(names[i] || '').trim();
        if (stk && stk.table) return +stk.table;
        if (stk !== false && typeof Casino !== 'undefined' && Casino && typeof Casino.peek === 'function') { var bk = Casino.peek(nm); return stk && stk.buyin ? Math.min(+stk.buyin, bk) : bk; }
      } catch (e) {}
      return null;
    }
    function face(n, i, off) {   // a person: seated (i, in their seat's color) or not (-1)
      var c = i >= 0 ? playerColor(i) : 'transparent', lbl = n || (i === 0 ? 'You' : 'Player ' + (i + 1)), mo = i >= 0 ? moneyOf(i) : null;
      var av = n ? avEl(n, null, i >= 0 ? c : null) : el('span', { class: 'avatar', style: { '--c': c, color: inkFor(c) }, text: i === 0 ? 'Y' : String(i + 1) });
      return el('button', { type: 'button', class: 'k-fc' + (i >= 0 ? ' on' : ' off') + (lbl.length > 6 ? ' lg' : ''), disabled: off || null, 'aria-pressed': String(i >= 0), 'aria-label': lbl, onclick: function () {
        sfx(i >= 0 ? 'tap' : 'pop'); haptic('light');
        if (maxHere() <= 1) { var L = table(); L[0].n = i === 0 ? '' : n; if (i !== 0 || (n && !rosterNow().length)) setTable(L); return; }
        if (i >= 0) leave(i); else join(n);
      } }, [el('span', { class: 'k-fc-a' }, [av, i >= 0 ? el('span', { class: 'k-fc-ck', html: icon('check') }) : null]), el('b', { text: lbl }), mo != null ? el('small', { text: '$' + Math.round(mo).toLocaleString('en-US') }) : null]);
    }
    function newPerson(inp) {
      var v = String(inp.value || '').trim().replace(/[<>&"]/g, ''), base = v || 'Guest', k = 1;
      if (v && !isPersonName(v)) { toast('Pick a different name'); return; }
      var taken = function (x) { return rosterNow().some(function (q) { return avKey(q) === avKey(x); }); };
      if (!v) while (taken(v = base + (k > 1 ? ' ' + k : ''))) k++;
      var same = rosterNow().filter(function (q) { return avKey(q) === avKey(v); })[0]; if (same) v = same;
      if (!same) { if (IN_SHEET) try { parent.postMessage({ kitSheet: 'person', name: v, keep: starred }, location.origin); } catch (e) {} else addPerson(v, starred); rosterNow().push(v); }
      adding = false; starred = false; moreWho = true; sfx('pop'); haptic('light'); inp.blur();
      var at = -1; table().forEach(function (x, i) { if (!x.bot && avKey(x.n) === avKey(v)) at = i; });
      if (at < 0) join(v); else mixWho();
    }
    function mixWho() {
      seatsBox.innerHTML = '';
      if (!P) return;
      var r = range(), L = table(), hiP = maxHere(), cpu = cpuFor();
      if (r[1] === 0) return;
      var card = el('div', { class: 'k-mxw' });
      if (P.names === false) {   // nobody is named: just how many
        if (r[1] > r[0]) card.appendChild(el('div', { class: 'k-mxb' }, [stepBtn('minus', 'Fewer players', state.count > r[0], function () { state.count--; renderSeats(); }), el('output', { class: 'k-mxn', text: String(state.count) }), stepBtn('plus', 'More players', state.count < r[1], function () { state.count++; renderSeats(); })]));
        if (card.firstChild) seatsBox.appendChild(card); return;
      }
      // the people: everyone you play with, the ones at the table in their seat's color
      var grid = el('div', { class: 'k-mxf', role: 'group', 'aria-label': 'People' }), seatAt = {}, all = rosterNow().slice(), full = L.length >= r[1] && !L.some(function (x) { return x.bot || !x.n; }) && r[1] > 2 && hiP > 1;
      L.forEach(function (x, i) { if (!x.bot && x.n) { seatAt[avKey(x.n)] = i; if (!all.some(function (n) { return avKey(n) === avKey(x.n); })) all.push(x.n); } });
      var faces = []; L.forEach(function (x, i) { if (!x.bot && !x.n) faces.push(face('', i)); });
      var blanks = faces.length, cut = all.length + blanks > 9 && !moreWho ? 8 - blanks : 1e9, shown = 0, hidden = 0;
      all.forEach(function (n) { var at = seatAt[avKey(n)]; if (at == null && shown >= cut) { hidden++; return; } shown++; var f = face(n, at == null ? -1 : at, at == null && full); if (at === 0) faces.unshift(f); else faces.push(f); });
      faces.forEach(function (f) { grid.appendChild(f); });
      if (hidden) grid.appendChild(el('button', { type: 'button', class: 'k-fc off k-fc-more', 'aria-label': hidden + ' more people', onclick: function () { moreWho = true; sfx('tap'); mixWho(); } }, [el('span', { class: 'k-fc-a' }, [el('span', { class: 'avatar', text: '+' + hidden })]), el('b', { text: 'More' })]));
      grid.appendChild(el('button', { type: 'button', class: 'k-fc add' + (adding ? ' on' : ''), 'aria-expanded': String(adding), 'aria-label': 'Add someone new', disabled: full || null, onclick: function () { adding = !adding; starred = false; sfx('tap'); haptic('light'); mixWho(); if (adding) { var f = seatsBox.querySelector('.k-mxg input'); if (f) f.focus(); } } }, [el('span', { class: 'k-fc-a' }, [el('span', { class: 'avatar', html: icon('plus') })]), el('b', { text: 'Guest' })]));
      if (adding) {
        var inp = el('input', { class: 'input', maxlength: 14, placeholder: 'Name', 'aria-label': 'Name', 'data-osk': 'name', enterkeyhint: 'done', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false' });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') newPerson(inp); });
        var st = el('button', { type: 'button', class: 'k-mxs' + (starred ? ' on' : ''), 'aria-pressed': String(starred), 'data-osk-keep': '1', html: icon('star') + '<span>Save</span>', onclick: function () { starred = !starred; st.classList.toggle('on', starred); st.setAttribute('aria-pressed', String(starred)); sfx('tap'); haptic('light'); } });
        grid.appendChild(el('div', { class: 'k-mxg' }, [inp, st, el('button', { type: 'button', class: 'k-mxa', 'data-osk-keep': '1', 'aria-label': 'Add', html: icon('check'), onclick: function () { newPerson(inp); } })]));
      }
      // (on the TV: whoever is in the room joins with a phone, so there is nobody to seat here but the computer)
      if (way === 'tv') { adding = false; grid = el('div', { class: 'k-mxtv' }, [el('i', { html: wayPic('own') }), el('b', { text: 'Everyone joins with a phone' })]); }
      card.appendChild(grid);
      // partners: who sits with whom; one seat, then another, and the two change places
      var sides = teamsAt(state.count);
      if (way !== 'tv' && sides && sides.some(function (x) { return x.length > 1; })) {
        var row = el('div', { class: 'k-mxv', role: 'group', 'aria-label': 'Sides' });
        sides.forEach(function (sd, k) {
          if (k) row.appendChild(el('i', { text: 'vs' }));
          row.appendChild(el('span', null, sd.map(function (i) {
            var x = L[i] || {}, c = playerColor(i), nm = x.bot ? bots[i - 1] : x.n || (i === 0 ? 'You' : 'Player ' + (i + 1));
            return el('button', { type: 'button', class: swapSel === i ? 'on' : '', 'aria-label': nm + ', change places', 'aria-pressed': String(swapSel === i), onclick: function () {
              sfx('tap'); haptic('light');
              if (swapSel < 0 || swapSel === i) { swapSel = swapSel === i ? -1 : i; mixWho(); return; }
              var T = table(), a = T[swapSel]; T[swapSel] = T[i]; T[i] = a;
              if (T[0].bot) { swapSel = -1; toast('The first seat is a person'); mixWho(); return; }
              sfx('pop'); setTable(T);
            } }, [x.bot ? botFace(lvWord(i), c) : x.n ? avEl(x.n, null, c) : el('span', { class: 'avatar', style: { '--c': c, color: inkFor(c) }, text: i === 0 ? 'Y' : String(i + 1) })]);
          })));
        });
        card.appendChild(row);
      }
      // the computer: how many, and how well each plays (one of them, or all)
      var bs = []; L.forEach(function (x, i) { if (x.bot) bs.push(i); });
      var canAdd = L.length < r[1] && !!cpuAt(L.length + 1) && !(together && L.length - bs.length > 1), anyCpu = !!cpu || canAdd;
      if (anyCpu && !scorer) {
        var lvs = (lvOp ? lvChoices() || [] : []).filter(function (c) { return !lvOp.deal || String(c[0]) !== lvOp.deal || (bs.length > 1 && botSel < 1); }), each = bs.length > 1 && lvs.length > 1 && (cpu === 'mix' || (lvOp && lvOp.each)); if (!each) botSel = -1;
        var mid = el('span', { class: 'k-mxr' }), canCut = bs.length > 0 && L.length > r[0];
        if (each) mid.appendChild(el('button', { type: 'button', class: 'k-mxall' + (botSel < 1 ? ' on' : ''), 'aria-pressed': String(botSel < 1), text: 'All', onclick: function () { botSel = -1; sfx('tap'); mixWho(); } }));
        bs.forEach(function (i) {
          var f = botFace(lvWord(i), playerColor(i)), lab = (bots[i - 1] || 'Computer') + (lvOp ? ', ' + lvWord(i) : '');
          mid.appendChild(each ? el('button', { type: 'button', class: 'k-mxo' + (botSel === i ? ' on' : ''), 'aria-pressed': String(botSel === i), 'aria-label': lab, title: lab, onclick: function () { botSel = botSel === i ? -1 : i; sfx('tap'); haptic('light'); mixWho(); } }, [f]) : f);
        });
        if (!bs.length) mid.appendChild(el('span', { class: 'k-mxoff' }, [botFace('', 'var(--text-3)')]));
        if (canAdd || canCut || bs.length > 1) card.appendChild(el('div', { class: 'k-mxb' }, [stepBtn('minus', 'Fewer robots', canCut, function () { moreBots(-1); }), mid, stepBtn('plus', 'More robots', canAdd, function () { moreBots(1); })]));
        else if (bs.length && lvs.length < 2) card.appendChild(el('div', { class: 'k-mxb' }, [mid]));
        if (bs.length && lvs.length > 1) card.appendChild(el('div', { class: 'k-mxl', role: 'group', 'aria-label': lvOp.label || 'Computer skill' }, lvs.map(function (c) {
          var at = botSel > 0 ? [botSel] : bs, on = at.every(function (i) { return hasLv(i, c[0]); });
          return el('button', { type: 'button', class: on ? 'on' : '', 'aria-pressed': String(on), 'aria-label': chText(c) + (c[2] ? '. ' + c[2] : ''), title: c[2] || null, onclick: function () { sfx('pop'); haptic('light'); setLevel(c[0]); } }, [botFace(chText(c), botSel > 0 ? playerColor(botSel) : 'var(--k-mxbot,#ff8a4c)'), el('b', { text: chText(c) })]);
        })));
      }
      seatsBox.appendChild(card);
    }
    function stepBtn(ic, lab, ok, fn) { return el('button', { type: 'button', class: 'k-mxp', 'aria-label': lab, disabled: ok ? null : true, html: icon(ic), onclick: function () { sfx(ic === 'plus' ? 'pop' : 'whoosh'); haptic('light'); fn(); } }); }
    // ── the tiles ──
    function whoSays() {
      var L = table(), n = L.filter(function (x) { return !x.bot; }).length, b = L.length - n;
      if (P.names === false) return state.count + (state.count === 1 ? ' player' : ' players');
      if (way === 'tv') return b ? 'Phones + ' + b : 'Phones join';
      var rb = b + (b === 1 ? ' robot' : ' robots'), me = avKey(lsGet('my_name', '')), first = L[0].n && avKey(L[0].n) !== me ? L[0].n : '';
      if (n === 1) return b ? (first && first.length < 6 ? first : first ? '1' : 'You') + ' + ' + rb : first || 'Just you';
      if (b) return n + ' + ' + rb;
      var two = n === 2 && L[1].n && L[1].n.length < 9 && !first ? L[1].n : '';
      return two ? 'You + ' + two : n + ' people';
    }
    // what the game added to its setup (a line of words, a game's credit, comes along but is no choice)
    function extras() { return [].filter.call(wrap.children, function (c) { return !c.classList.contains('k-mxk') && !c.classList.contains('k-desk') && !c.hidden && c.tagName !== 'P' && !!c.firstChild; }); }
    function shownOpts() { return (o.options || []).filter(function (op) { return !(op.when && !op.when(state.mode, state.options, state.count)) && !(op.robot && lvTiles()); }); }
    function rulesSay() {
      var ch = [], goal = '';
      shownOpts().forEach(function (op) {
        if (op.render) return; var cs = choicesOf(op) || [], v = String(state.options[op.id]), c = cs.filter(function (x) { return String(x[0]) === v; })[0]; if (!c) return;
        var t = chText(c), l = String(op.label);
        if (!goal && /^(play|first|race|win) to$/i.test(l) && t.length < 9 && /\d/.test(t)) goal = l.charAt(0).toUpperCase() + l.slice(1) + ' ' + t;
        if (v !== String(op.value)) ch.push(/^on$/i.test(t) ? l : /^off$/i.test(t) ? 'No ' + l.charAt(0).toLowerCase() + l.slice(1) : l + ' ' + t);
      });
      return { n: ch.length, t: ch.length > 1 ? ch.length + ' changed' : ch.length ? (ch[0].length < 15 ? ch[0] : '1 changed') : goal || 'Usual' };
    }
    function modeSays() {
      var x = [].filter.call(wrap.children, function (c) { return c.getAttribute('data-mx') === 'way' && c.getAttribute('data-mxv'); })[0]; if (x && !way) return { t: x.getAttribute('data-mxv') };
      if (way === 'alt') return { t: o.alt.label, ic: o.alt.icon || 'sparkle', c: '#f7e08a' };
      if (ownModes && !way) { var i = o.modes.map(function (m) { return m.id; }).indexOf(state.mode), m = o.modes[Math.max(0, i)], k = MODE_KINDS[m.kind || m.id] || {}, w = ownWay(m); return { t: m.title || k.title || m.id, w: w && !(m.icon && !KW[m.kind]) ? w : null, ic: m.icon || k.icon || 'sparkle', c: w ? WAYS[w].c : HUES[Math.max(0, i) % HUES.length] }; }
      var q = nowWay(); return { t: WAYS[q].t, w: q, c: WAYS[q].c };
    }
    // a game's own picker behind Mode asks its own question (data-mxq: "Which table?"), and stands in for Just me and Pass & play, which the seats already say
    function wayQ() { var x = extras().filter(function (c) { return c.getAttribute('data-mx') === 'way' && c.getAttribute('data-mxq'); })[0]; return x ? x.getAttribute('data-mxq') : 'Which mode?'; }
    // a setting whose choices leave no room for its name has them on a line of their own
    function mixFit() {
      if (panel !== 'rules') return;
      var rs = optsBox.querySelectorAll('.k-inrow'); [].forEach.call(rs, function (r) { r.classList.remove('wide'); });
      [].forEach.call(rs, function (r) { var l = r.firstChild; if (r.offsetParent && l.scrollWidth > l.clientWidth + 1) r.classList.add('wide'); });
    }
    function mixMore() { wrap.classList.toggle('k-mxsc', !!panel && wrap.scrollHeight - wrap.clientHeight - wrap.scrollTop > 6); }
    // the tray behind the open tile's choices (kit.css, .k-mxtr): from over the question to under the last of them. They are
    // the setup's own children, so the tray is a pane of its own, laid where they lie
    function mixTray() {
      if (!mix || !wrap.isConnected) return;
      var C = [].filter.call(wrap.children, function (c) { return (mxTr.compareDocumentPosition(c) & 4) && !/\b(k-startdock|k-desk|k-joins)\b/.test(c.className) && c.offsetHeight > 0; }), on = !!panel && C.length > 0;
      wrap.classList.toggle('k-mxo1', on); mxTr.hidden = !on; mixMore(); if (!on) return;
      var a = C[0], b = C[C.length - 1], st = getComputedStyle(wrap), x = parseFloat(st.getPropertyValue('--trx')) || 10, y = parseFloat(st.getPropertyValue('--try')) || 14, t = a.offsetTop - (a === mxQ ? 0 : y);
      mxTr.style.left = a.offsetLeft - x + 'px'; mxTr.style.width = a.offsetWidth + x * 2 + 'px'; mxTr.style.top = t + 'px'; mxTr.style.height = b.offsetTop + b.offsetHeight + y - t + 'px';
    }
    function mixTiles() {
      if (!mix || !startBtn) return;
      if (extras().some(function (c) { return c.getAttribute('data-mxq'); }) !== ownPick) mixModes();
      var T = [], pw = extras().some(function (c) { return c.getAttribute('data-mx') === 'way'; });
      if (P && range()[1] > 0 && !(P.names === false && range()[0] === range()[1])) {
        var L = table(), f = el('span', { class: 'k-few' }), top = L.length > 5 ? 4 : 5;
        if (way === 'tv') f.appendChild(el('span', { class: 'avatar k-few-ph', html: icon('phone') }));   // (everyone's own phone)
        L.forEach(function (x, i) { if (i >= top || (way === 'tv' && !x.bot)) return; var c = playerColor(i); f.appendChild(x.bot ? botFace(lvWord(i), c) : x.n ? avEl(x.n, null, c) : el('span', { class: 'avatar', style: { '--c': c, color: inkFor(c) }, text: i === 0 && P.names !== false ? 'Y' : String(i + 1) })); });
        if (L.length > top) f.appendChild(el('span', { class: 'k-few-n', text: '+' + (L.length - top) }));
        T.push(['who', 'Who', f, whoSays()]);
      }
      if (modesBox.children.length || pw) {
        var ms = modeSays(); T.push(['way', 'Mode', el('span', { class: 'k-mxi' + (ms.w ? '' : ' ic'), style: { '--wc': ms.c || '#f7e08a' }, html: ms.w ? wayPicNow(ms.w) : icon(ms.ic || 'tiles') }), ms.t]);
      }
      var ex = extras().filter(function (c) { return c.getAttribute('data-mx') !== 'way'; }), real = !!(optsBox.children.length || ex.length);
      if (real || (o.options || []).some(function (op) { return !op.robot; }) && T.length) {
        var rs = rulesSay(), off = !real; if (!optsBox.children.length && ex.length) rs.t = ex[0].getAttribute('data-mxv') || 'Choose';
        T.push(['rules', 'Rules', el('span', { class: 'k-mxu' }, [el('span', { html: icon('sliders') }), rs.n && !off ? el('em', { text: String(rs.n) }) : null]), off ? 'None' : rs.t, off]);
      }
      if (panel && !T.some(function (t) { return t[0] === panel && !t[4]; })) panel = null;
      if (!panel && !IN_SHEET && T.length) panel = T.filter(function (t) { return !t[4]; })[0][0];
      if (T.length === 1) panel = T[0][0];   // (one kind of choice: it stands open, with no tile)
      wrap.classList.toggle('k-mx1', T.length === 1);
      mxT.innerHTML = ''; mxT.style.setProperty('--n', Math.max(1, T.length)); mxT.style.setProperty('--i', T.map(function (t) { return t[0]; }).indexOf(panel)); mxT.hidden = T.length < 2;
      if (T.length > 1) T.forEach(function (t) {
        mxT.appendChild(el('button', { type: 'button', class: 'k-mxi-t' + (panel === t[0] ? ' on' : ''), 'data-t': t[0], disabled: t[4] || null, 'aria-expanded': String(panel === t[0]), 'aria-label': t[1] + ': ' + t[3], onclick: function () { sfx('tap'); haptic('light'); setPanel(panel === t[0] ? null : t[0]); } }, [el('b', { text: t[1] }), el('span', { class: 'k-mxi-p' }, [t[2]]), el('small', { text: t[3] })]));
      });
      wrap.setAttribute('data-p', panel || '');
      mxQ.textContent = panel === 'who' ? (P && P.names === false ? 'How many?' : 'Who’s playing?') : panel === 'way' ? wayQ() : panel === 'rules' ? (game && /^(cards|specialty|board|dice)$/.test(game.cat) ? 'House rules' : 'Your rules') : '';
      mixFit();
      mixTray();
      mixTell();
    }
    // the tiles over Play, in the setup's own dock (a game may set Play's words: "Play level 12")
    function mixDock(press) {
      ownNet = ownModes && o.modes.some(function (m) { return m.kind === 'online' || /net|online/i.test(String(m.id)); });
      netOk = !!o.net && !DEMO || !o.noOnline && !DEMO && !scorer && !!((merged && MK.online) || (!ownNet && window.TurnNet));
      startBtn = el('button', { type: 'button', class: 'btn btn-primary btn-lg btn-block k-start' + (scorer ? ' k-pen' : ''), text: scorer ? 'Keep score' : /\d/.test(o.start || '') ? o.start : 'Play', onclick: press });
      wrap.addEventListener('scroll', mixMore, { passive: true });
      wrap.insertBefore(mxTr, seatsBox); wrap.insertBefore(mxQ, seatsBox);
      wrap.appendChild(el('div', { class: 'k-startdock k-mxk' }, [mxT, startBtn]));
    }
    // first drawn: the way it was played last, or the one asked for (?way=, the home screen's row of ways and Keep score)
    function mixStart() {
      var ask = null; try { ask = new URLSearchParams(location.search).get('way'); } catch (e) {}
      if (P && !state.count) state.count = Math.min(range()[1], Math.max(range()[0], saved.count || P.count || range()[0]));
      var L = wayList(), want = ask || (/^(own|alt|tv)$/.test(saved.way || '') ? saved.way : o.tv && o.tv.first && !saved.mode ? 'tv' : null);
      renderSeats();
      if (want && !scorer && L.indexOf(want) >= 0) { if (want === 'solo') { if (hereWay() !== 'solo') setSolo(); } else if (want === 'pass') setPass(); else if (want !== 'score') { way = want; renderSeats(); } }
      else if (ask && ownModes) { var om = o.modes.filter(function (m) { return ownWay(m) === ask; })[0]; if (om) { state.mode = om.id; renderSeats(); } }
    }
    function setPanel(p, soft) {
      if (soft && !IN_SHEET) { mixTiles(); return; }   // (on the game's own page the open choices stay open: nothing moves)
      var was = panel; panel = p; adding = false; botSel = -1; swapSel = -1; Object.keys(scOpen).forEach(function (k) { delete scOpen[k]; });
      if (p === 'who') mixWho();
      drawOptions(); mixTiles();
      if (panel !== was) { wrap.scrollTop = 0; wrap.classList.remove('k-mxin'); void wrap.offsetWidth; wrap.classList.add('k-mxin'); }
    }
    // a part the game adds later, or whose few words change (data-mxv): the tiles say so; one that changes size is told
    function mixWatch() {
      try {
        var ro = new ResizeObserver(mixTell), seen = []; ro.observe(wrap); var mo = new MutationObserver(look);
        function look() {
          [].forEach.call(wrap.children, function (c) { if (seen.indexOf(c) >= 0) return; seen.push(c); ro.observe(c); if (!c.classList.contains('k-mxk')) new MutationObserver(function () { mixTiles(); }).observe(c, { attributes: true, attributeFilter: ['data-mxv', 'data-mx', 'hidden'] }); });
          mixTiles();
        }
        mo.observe(wrap, { childList: true }); look();
      } catch (e) {}
    }
    // the letters games.js keeps for this game's ways (ways), as this setup has them (a test holds the two together)
    function waysNow() {
      var m = { solo: 's', pass: 'p', own: 'o', tv: 't', score: 'c' }, L = wayList().concat(ownModes ? o.modes.map(function (x) { return ownWay(x) || (x.kind ? '' : 'solo'); }) : []);
      return Object.keys(m).filter(function (k) { return L.indexOf(k) >= 0; }).map(function (k) { return m[k]; }).join('');
    }
    // in the home screen's sheet: how tall this is now (the sheet grows from its bottom to match, once per change)
    var tellT = 0;
    function mixTell() {
      mixTray();
      if (tellT) return;
      tellT = requestAnimationFrame(function () {
        tellT = 0; if (!wrap.isConnected) return;
        mixTray(); if (!IN_SHEET) return;   // (again: with Reduce Motion on every change of style lands a frame late)
        var first = [].filter.call(wrap.children, function (c) { return c === mxTr ? false : c.offsetParent !== null || getComputedStyle(c).position === 'sticky' && c.offsetHeight; })[0], pt = parseFloat(getComputedStyle(wrap).paddingTop) || 0;
        var h = wrap.scrollHeight > wrap.clientHeight + 1 ? wrap.scrollHeight : wrap.clientHeight - (first ? first.offsetTop : 0) + pt;
        if (root.classList.contains('k-kb')) h += parseFloat(root.style.getPropertyValue('--kb')) || 0;   // (typing: the keyboard stands under the box)
        try { parent.postMessage({ kitSheet: 'mix', h: Math.ceil(h), page: pageKey(), w: waysNow() }, location.origin); } catch (e) {}
      });
    }

    // a short line for the Game defaults list: the mode, the player count and each option shown
    function summary() {
      var bits = [];
      if (o.modes && o.modes.length > 1) { var m = o.modes.filter(function (x) { return x.id === state.mode; })[0]; if (m) bits.push(m.title); }
      if (P) { var r = range(); if (r[1] > r[0]) bits.push(state.count + (state.count === 1 ? ' player' : ' players')); }
      (o.options || []).forEach(function (op) {
        if (op.when && !op.when(state.mode, state.options, state.count)) return;
        if (op.render) { if (op.summary) bits.push(op.summary(state.options[op.id])); return; }
        var c = (choicesOf(op) || []).filter(function (x) { return String(x[0]) === String(state.options[op.id]); })[0];
        if (c) bits.push(chText(c));
      });
      return bits.join(' · ');
    }
    // (who and top: what the home screen's Quick start shows. who = the people's names and how many robots;
    // top = the first two choices, each with its name, so they read on their own)
    function quickInfo() {
      var who = null, top = [], mt = '';
      if (P && state.count) {
        var cpu = cpuFor(), ppl = [], bots = 0;
        for (var i = 0; i < state.count; i++) {
          var isCpu = cpu === 'seats' ? i > 0 : cpu === 'mix' ? !!robots[i] : (cpu && i > 0);
          if (isCpu) bots++; else ppl.push(isPersonName(names[i]) ? names[i] : '');
        }
        who = { p: ppl, b: bots };
      }
      if (o.modes && o.modes.length > 1 && !merged) { var m = o.modes.filter(function (x) { return x.id === state.mode; })[0]; if (m) mt = m.title || ''; }
      (o.options || []).forEach(function (op) {
        if (top.length >= 2 || op.render || op.robot || (op.when && !op.when(state.mode, state.options, state.count))) return;
        var c = (choicesOf(op) || []).filter(function (x) { return String(x[0]) === String(state.options[op.id]); })[0];
        if (c) top.push([op.label, chText(c)]);
      });
      return { who: who, top: top, mt: mt };
    }
    function saveSetup() {
      var q = quickInfo();
      // (a score keeper's own count, names and settings stand beside its game's, under sc: they used to overwrite them)
      if (scorer) { lsSet('gn_setup_' + game.id, JSON.stringify(Object.assign({}, savedAll, { sc: { count: state.count, names: names.slice(0, state.count), options: state.options } }))); return; }
      lsSet('gn_setup_' + (game ? game.id : pageKey()), JSON.stringify({ mode: state.mode, count: state.count, options: state.options, names: names.map(function (n) { return isPersonName(n) ? n : ''; }), robots: Object.keys(robots).filter(function (k) { return robots[k]; }).map(Number), levels: levels, bots: bots.slice(0, 8), sum: summary(), who: q.who, top: q.top, mt: q.mt, way: way || undefined, sc: savedAll.sc }));
    }
    // In the home screen's sheet: the same start buttons, but the game starts on its own page (sheetGo)
    if (IN_SHEET) {
      // arcade games file high scores under a name: a seat with no name gets one first, picked on the home
      // screen over this sheet (the frame is too small for its own picker)
      var needName = function (how) {
        if (how === 'online' || !(P && P.names !== false && game && game.cat === 'arcade')) return -1;
        var cpu = cpuFor();
        for (var j = 0; j < state.count; j++) {
          var cj = cpu === 'seats' ? j > 0 : cpu === 'mix' ? !!robots[j] : (cpu && j > 0);
          if (!cj && !isPersonName(names[j])) return j;
        }
        return -1;
      };
      var sheetGo = function (how) {
        var nj = needName(how);
        if (nj >= 0) {
          var onName = function (e) {
            if (e.origin !== location.origin || !e.data || e.data.kitSheet !== 'name') return;
            window.removeEventListener('message', onName);
            if (!e.data.name) return;
            names[nj] = e.data.name; renderSeats(); setTimeout(function () { sheetGo(how); }, 260);
          };
          window.addEventListener('message', onName);
          try { parent.postMessage({ kitSheet: 'pick', taken: names.slice(0, state.count).filter(function (x, q) { return x && q !== nj; }), title: state.count > 1 ? 'Player ' + (nj + 1) : 'Who’s playing?' }, location.origin); } catch (e) {}
          return;
        }
        if (how === 'online') state.mode = MK.online || state.mode; else if (merged && how === 'start') state.mode = resolved();
        saveSetup(); sfx('pop'); haptic('medium');
        var cv = {}, any = false;
        Object.keys(CARRY).forEach(function (k) { try { var v = CARRY[k](); if (v != null) { cv[k] = v; any = true; } } catch (e) {} });
        try { if (any) sessionStorage.setItem('kit_carry', JSON.stringify({ page: pageKey(), t: Date.now(), v: cv })); else sessionStorage.removeItem('kit_carry'); } catch (e) {}
        try { parent.postMessage({ kitSheet: 'go', how: how, page: pageKey() }, location.origin); } catch (e) {}
      };
      mixDock(function () { sheetGo(way === 'own' ? 'online' : way || 'start'); });
      // (a button a game adds to its own setup that starts play, like Mazes' daily maze, says data-sheet-go="<name>":
      // here it starts the game on its own page as the start button does, and there it is pressed. Tim, 2026-11-16: "The
      // maze game never breaks out of the game setup panel")
      wrap.addEventListener('click', function (e) {
        var t = e.target && e.target.closest && e.target.closest('[data-sheet-go]');
        if (!t || !wrap.contains(t)) return;
        e.preventDefault(); e.stopPropagation(); sheetGo('el:' + t.getAttribute('data-sheet-go'));
      }, true);
      host.appendChild(wrap);
      mixStart();
      window.addEventListener('message', function (e) {
        if (e.origin !== location.origin || !e.data || !wrap.isConnected) return;
        if (e.data.kitSheet === 'tell') mixTell();
        if (e.data.kitSheet === 'close') { if (panel) setPanel(null); }
      });
      mixWatch();
      window.addEventListener('resize', function () { mixFit(); mixTell(); });
      return { el: wrap, state: state, seats: seatList, redraw: renderSeats };
    }
    if (EDIT_DEFAULTS) {
      var saveBtn = el('button', { type: 'button', class: 'btn btn-primary btn-lg btn-block k-start', text: 'Save defaults', onclick: function () {
        saveSetup(); sfx('good'); haptic('success'); toast('Saved');
        setTimeout(function () { location.href = rootPath() + 'index.html#game-defaults'; }, 450);
      } });
      // some games relabel their start button (e.g. "Play level 1"); here it always says what it does
      if (window.MutationObserver) new MutationObserver(function () { if (saveBtn.textContent !== 'Save defaults') saveBtn.textContent = 'Save defaults'; }).observe(saveBtn, { childList: true, characterData: true, subtree: true });
      wrap.appendChild(el('button', { type: 'button', class: 'btn btn-ghost btn-block', text: 'Cancel', onclick: function () { location.href = rootPath() + 'index.html#game-defaults'; } }));
      wrap.appendChild(el('div', { class: 'k-startdock' }, [saveBtn]));
      host.appendChild(wrap);
      renderModes(); renderSeats();
      return { el: wrap, state: state, seats: seatList, redraw: renderSeats };
    }
    // online: the merged screen's Play online button (just your own seat; the others join from their devices)
    // net: which button of the Play online review sent it, 'open' (Open the table) or 'find' (Find a table to
    // join), passed on to onStart as cfg.net for a game that opens its own tables (online.js: Pong, Space Invaders)
    function go(online, net) {
        if (merged && !online) state.mode = resolved();
        if (online) state.mode = MK.online;
        var cpu = online ? false : cpuFor(), players = [], picked = [];
        var nSeats = state.count;
        if (online) { var orr = modeRange(MK.online); nSeats = Math.min(orr[1], Math.max(orr[0], state.count)); }
        // arcade games: every person playing is someone you can pick (their high scores file under their initials)
        if (P && P.names !== false && game && game.cat === 'arcade') {
          for (var j = 0; j < nSeats; j++) {
            var cj = cpu === 'seats' ? j > 0 : cpu === 'mix' ? !!robots[j] : (cpu && j > 0);
            if (cj || isPersonName(names[j])) continue;
            (function (j) {
              pickName(function (n) { names[j] = n; renderSeats(); setTimeout(function () { go(online, net); }, 260); },
                { taken: names.slice(0, state.count).filter(function (x, q) { return q !== j; }), title: state.count > 1 && !cpu ? 'Player ' + (j + 1) : 'Who’s playing?' });
            })(j);
            return;
          }
        }
        if (P) {
          for (var i = 0; i < nSeats; i++) {
            var isCpu = cpu === 'seats' ? i > 0 : cpu === 'mix' ? !!robots[i] : (cpu && i > 0);
            var v = String((isCpu ? bots[i - 1] : names[i]) || '').trim();
            players.push({ name: v || (isCpu ? 'Computer' : (i === 0 && cpu ? 'You' : 'Player ' + (i + 1))), cpu: !!isCpu, color: playerColor(i), seat: i });
            if (isCpu && lvOp && (cpu === 'mix' || lvOp.each)) players[i].level = levelOf(i);
            if (!isCpu && isPersonName(v)) { if (guestMap()[avKey(v)]) { addPerson(v, false); continue; } picked.push(v); unhide(v); if (!fpRead().some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) fpWrite(fpRead().concat([v])); }
          }
        }
        if (picked.length) countPlays(picked);
        autoHints();
        startInfo = { w: scorer ? 'score' : online || way === 'own' ? 'own' : way === 'tv' ? 'tv' : players.filter(function (q) { return !q.cpu; }).length > 1 ? 'pass' : 'solo', h: players.filter(function (q) { return !q.cpu; }).map(function (q) { return isPersonName(q.name) ? q.name : ''; }), b: players.filter(function (q) { return q.cpu; }).map(function (q, i) { return lvWord(q.seat); }) };
        curPlayers = players.filter(function (p) { return !p.cpu; }).map(function (p) { return p.name; });
        saveSetup();
        // (a game with one skill for all its robots plays the first robot's; after the save, so the robots without a level of
        // their own keep the one they were given)
        var firstBot = players.filter(function (q) { return q.level != null; })[0];
        if (firstBot && lvOp && !lvOp.deal) state.options[lvOp.id] = firstBot.level;
        sfx('pop'); haptic('medium');
        if (net === 'tv' && o.tv && o.tv.onStart) { o.tv.onStart({ mode: state.mode, players: players, options: state.options }); return; }
        o.onStart && o.onStart({ mode: state.mode, players: players, options: state.options, net: online ? net || 'open' : undefined });
    }
    // Play online takes what is chosen here to an online table. First a review (Tim, 2026-11-11: "review rules and
    // player/ai selection before opening table"): the rules as they are set, any choice that only matters online,
    // and who will be at the table: you, the people you seated (each joins from their own device) and the seats
    // the computer fills. Then Open the table opens it at once, or Find a table goes to the tables already open.
    var TN = function () { return !EDIT_DEFAULTS && window.TurnNet && TurnNet.ready && TurnNet.ready() ? TurnNet : null; };
    function goOnline() {
      if (DEMO) { toast('Play online once the demo is over'); return; }
      var om = MK.online || resolvedMode(), tn = TN(), info = tn && tn.info ? tn.info() : null;
      var revHelp = {};
      var only = MK.online ? (o.options || []).filter(function (op) { return op.when && !op.render && op.when(MK.online, state.options, state.count) && !op.when(resolved(), state.options, state.count); }) : [];
      var box = el('div', { class: 'k-rev' }), sh;
      function shown(op) { return (!op.render || (op.summary && (op.label || op.reviewLabel))) && !op.robot && !op.local && only.indexOf(op) < 0 && (!op.when || op.when(om, state.options, state.count)); }
      function valueOf(op) { if (op.render) return op.summary(state.options[op.id]); var ch = typeof op.choices === 'function' ? op.choices(state.count, om, state.options) : op.choices; var c = (ch || []).filter(function (x) { return String(x[0]) === String(state.options[op.id]); })[0]; return c ? chText(c) : ''; }
      function paint() {
        box.innerHTML = '';
        // who will be there
        var me = String(names[0] || lsGet('my_name', '') || '').trim(), cpuNow2 = cpuFor(), pals = [], robotsHere = 0;
        for (var i = 1; i < state.count; i++) { var isC = cpuNow2 === 'seats' ? true : cpuNow2 === 'mix' ? !!robots[i] : !!cpuNow2; if (isC) robotsHere++; else if (isPersonName(names[i])) pals.push(String(names[i]).trim()); }
        var who = el('div', { class: 'k-rev-sec' }, [el('div', { class: 'k-rev-h', text: 'At the table' })]);
        // (the same chips as the Players card: partners joined by "&", the sides by "vs", robots with their skill)
        var chips;
        // (a game the computer can't play online seats people only: the robots of the setup don't come)
        var botsCome = info ? !!info.bots : !!(P && P.onlineBots);
        var wl = lastWho && (!botsCome ? { seats: lastWho.seats.filter(function (t) { return !t.cpu; }), teams: lastWho.seats.some(function (t) { return t.cpu; }) ? null : lastWho.teams } : lastWho);
        var botsHere = wl ? wl.seats.filter(function (t) { return t.cpu; }).length : 0;
        if (wl && wl.seats.length) chips = whoChips(wl.seats, wl.teams, 'k');
        else { chips = el('span', { class: 'k-chips' }, [el('span', { class: 'k-chip who', text: me || 'You' })]); pals.forEach(function (n) { chips.appendChild(el('span', { class: 'k-chip', text: n })); }); }
        who.appendChild(chips);
        var lines = [];
        if (pals.length) lines.push(listAnd(pals) + (pals.length === 1 ? ' joins' : ' join') + ' from ' + (pals.length === 1 ? 'their own device' : 'their own devices') + ', with the table’s code or from Open tables on the home screen.');
        else lines.push('The others join from their own devices, with the table’s code or from Open tables on their home screen.');
        if (info) {
          lines.push(info.min === info.max ? 'This table seats ' + info.max + ' people.' : 'A game can start with ' + info.min + ' ' + (info.min === 1 ? 'person' : 'people') + ', and the table seats up to ' + info.max + '.');
          var filled = info.bots ? info.seats(info.min) - info.min : 0;
          if (filled > 0) lines.push('The computer plays any seat that nobody takes.');
          // (a game that seats the setup's robots beside the people: they come too, while there is room for them)
          else if (info.bots && !info.own && botsHere) lines.push((botsHere === 1 ? 'The computer player you seated plays too' : 'The computer players you seated play too') + ', unless people take every seat first.');
        } else if (botsHere) lines.push((botsHere === 1 ? 'The computer player you seated comes' : 'The computer players you seated come') + ' to the table too, and your device plays ' + (botsHere === 1 ? 'it.' : 'them.'));
        else if (robotsHere && P && modeCpu(om)) lines.push('Computer players are chosen at the table.');
        lines.forEach(function (t) { who.appendChild(el('p', { class: 'k-rev-p', text: t })); });
        box.appendChild(who);
        // the rules as they stand
        var rows = (o.options || []).filter(shown).map(function (op) { return [op.label || op.reviewLabel, valueOf(op)]; }).filter(function (r) { return r[1]; });
        if (rows.length) {
          var dl = el('dl', { class: 'k-rev-dl' });
          rows.forEach(function (r) { dl.appendChild(el('dt', { text: r[0] })); dl.appendChild(el('dd', { text: r[1] })); });
          box.appendChild(el('div', { class: 'k-rev-sec' }, [el('div', { class: 'k-rev-h', text: 'The rules' }), dl]));
        }
        // choices that only matter online
        only.forEach(function (op) {
          var seg = el('div', { class: 'seg' }), choices = typeof op.choices === 'function' ? op.choices(state.count, MK.online, state.options) : op.choices;
          if (!choices.some(function (c) { return String(c[0]) === String(state.options[op.id]); })) state.options[op.id] = op.value;
          choices.forEach(function (c) { seg.appendChild(el('button', { type: 'button', class: (String(state.options[op.id]) === String(c[0]) ? 'on' : '') + (chSub(c) ? ' k-two' : ''), html: chHtml(c), onclick: function () { state.options[op.id] = c[0]; sfx('tap'); paint(); } })); });
          var cur = choices.filter(function (c) { return String(c[0]) === String(state.options[op.id]); })[0];
          // (what a choice means comes up under it from the ? beside its name, as in the setup)
          var lab = el('div', { class: 'label' }, [el('span', { text: op.label })]), hlp = devWord([op.help, cur && cur[2]].filter(Boolean).join(' '));
          if (!hlp) hlp = devWord(choices.filter(function (c) { return c[2]; }).map(function (c) { return chText(c) + ': ' + c[2]; }).join(' '));
          if (hlp) lab.appendChild(el('button', { type: 'button', class: 'k-q', 'aria-label': 'What does ' + op.label + ' mean?', 'aria-expanded': String(!!revHelp[op.id]), text: '?',
            onclick: function () { revHelp[op.id] = !revHelp[op.id]; sfx('tap'); paint(); } }));
          box.appendChild(el('div', { class: 'k-opt' + (revHelp[op.id] ? ' help-on' : '') }, [lab, seg, hlp ? el('p', { class: 'k-help', text: hlp }) : null]));
        });
      }
      paint();
      // the table itself: opened here and now where the game's tables are TurnNet's, by the game's own lobby otherwise
      function openTable() { setTimeout(function () { if (tn && tn.host && !MK.online) { saveSetup(); sfx('pop'); haptic('medium'); tn.host({ name: String(names[0] || '').trim(), bots: botNames(), levels: botLevels() }); } else if (tn && tn.host) { state.mode = MK.online; saveSetup(); sfx('pop'); haptic('medium'); tn.host({ name: String(names[0] || '').trim(), bots: botNames(), levels: botLevels() }); } else go(true, 'open'); }, 0); }
      // (the robots the review shows keep their names at the table, in the seats nobody takes)
      function botNames() { return lastWho && info && info.bots ? lastWho.seats.filter(function (t) { return t.cpu; }).map(function (t) { return t.name; }) : []; }
      function botLevels() { var m = {}; if (lvOp) for (var i = 1; i < state.count; i++) if (seatCpu(i) && bots[i - 1]) m[bots[i - 1]] = levelOf(i); return m; }
      function findTable() { setTimeout(function () { if (tn) { saveSetup(); tn.open(); } else go(true, 'find'); }, 0); }
      var chose = false;
      sh = sheet({ title: 'Play online', node: box, actions: [{ label: 'Open the table', primary: true, onClick: function () { chose = true; HOME_BACK = null; openTable(); } }, { label: 'Find a table to join', cls: 'btn-soft', onClick: function () { chose = true; HOME_BACK = null; findTable(); } }, { label: 'Cancel', cls: 'btn-ghost' }],
        onClose: function () { setTimeout(function () { if (chose || !HOME_BACK) return; var id = HOME_BACK; HOME_BACK = null; root.classList.add('k-going'); location.replace(rootPath() + 'index.html#sheet=' + encodeURIComponent(id)); }, 0); } });   // (a tick later: a button closes the sheet before its own action runs)
    }
    function resolvedMode() { return merged ? resolved() : state.mode; }
    function listAnd(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
    // Play: here, at an online table, on the TV, or the game's own other way in
    mixDock(function () {
      if (way === 'own' && o.net) { saveSetup(); sfx('pop'); haptic('medium'); o.net({ mode: state.mode, options: state.options }); return; }
      if (way === 'own') return goOnline();
      if (way === 'alt') { saveSetup(); sfx('pop'); haptic('medium'); if (o.alt.onClick) o.alt.onClick({ mode: state.mode, players: [], options: state.options }); return; }
      if (way === 'tv') return go(false, 'tv');
      go(false);
    });
    host.appendChild(wrap);
    winPeekClear();
    mixStart();
    // A friend has a table open in this game: joining it is the first thing on the setup, above the Players card,
    // the way it is the first row of the game's sheet on the home screen
    var joinBox = el('div', { class: 'k-joins k-mxk' });
    wrap.insertBefore(joinBox, seatsBox);
    function showJoins() {
      if (!wrap.isConnected || !game) return;
      friendTables(game.id, function (list) {
        joinBox.innerHTML = '';
        list.slice(0, 2).forEach(function (x) {
          var seated = x.max > 2 ? x.n + ' of ' + x.max + ' seats are taken' : 'One seat is waiting for you';
          joinBox.appendChild(el('button', { type: 'button', class: 'k-join', 'aria-label': 'Join ' + poss(x.who) + ' table', onclick: function () { sfx('pop'); haptic('medium'); location.href = x.href; } }, [
            avMarked(x.who, 'var(--accent)'),
            el('span', { class: 'k-join-tx' }, [el('b', { text: x.own ? 'Join the show on your TV' : 'Join ' + poss(x.who) + ' table' }), el('small', { text: x.own ? (x.playing ? 'It has already started' : 'It is waiting to start') : x.live ? (x.playing ? 'They are playing now' : 'They are waiting to start') : seated })]),
            el('span', { class: 'k-who-go', html: icon('right') })]));
        });
      });
    }
    showJoins();
    doc.addEventListener('visibilitychange', function onVis() { if (!wrap.isConnected) doc.removeEventListener('visibilitychange', onVis); else if (doc.visibilityState === 'visible') showJoins(); });
    // The game's own page: the start screen stands under the game bar, its tiles and Play at the foot of it. In a large
    // window (a laptop, a tablet on its side) what this game has to show stands at its left (deskAside: the last game,
    // past games, wins, high scores, how to play).
    var aside = null;
    function mixPlace() {
      if (!wrap.isConnected) { window.removeEventListener('resize', mixPlace); return; }
      var bar = doc.querySelector('.gbar'), top = bar && bar.offsetHeight ? Math.max(0, bar.getBoundingClientRect().bottom) : 0, W = window.innerWidth, H = window.innerHeight, big = W >= 900 && H >= 600 && !DEMO && o.desk !== false;
      wrap.style.setProperty('--mx-top', Math.round(top) + 'px');
      if (big && !aside) { aside = deskAside(game); }
      var on = !!(big && aside && aside.has); wrap.classList.toggle('k-mxd2', on);
      if (on) { wrap.style.setProperty('--dk', deskUnit().toFixed(3)); if (aside.el.parentNode !== wrap) wrap.appendChild(aside.el); aside.lay(); }
      else if (aside && aside.el.parentNode) aside.el.parentNode.removeChild(aside.el);
    }
    mixPlace(); setTimeout(mixPlace, 60); setTimeout(mixPlace, 400);
    window.addEventListener('resize', function () { mixPlace(); mixFit(); });
    mixWatch();
    // started from the home screen's sheet: press start (or Play online) once the game has added its own parts
    if (GO && Date.now() - GO.at < 15000) {
      var how = GO.how, own = /^el:/.test(how); if (how === 'online' && GO.id) HOME_BACK = GO.id; GO = null;
      if (!own) { way = how === 'online' ? 'own' : how === 'alt' || how === 'tv' ? how : null; renderSeats(); }
      setTimeout(function () {
        var b = own ? doc.querySelector('[data-sheet-go="' + how.slice(3).replace(/"/g, '') + '"]') : startBtn;
        root.classList.remove('k-going');
        if (b && wrap.isConnected) b.click();
      }, 0);
    }
    return { el: wrap, state: state, seats: seatList, redraw: renderSeats };
  }

  // ── Win / results ─────────────────────────────────────────────────────────
  // Kit.win({icon:'trophy', title:'Sam wins!', sub:'by 12 points',
  //          rank:[{name,score,color,cpu,me}], lose:false, again:fn, againLabel, extra:[{label,onClick}]})
  // Every game's results card offers the same things, in the same order, each only when it applies:
  //   again   (primary)  Play again: the same people and settings. againLabel names what comes next
  //                      when it isn't a rematch ('Next puzzle', 'New deal'); false leaves it out
  //   look               Look at the board: closes the card to see how it ended. A Results button stays at
  //                      the bottom of the page to bring the card back. true, a label ('Look at the table')
  //                      or {label, onClick}. Kit.setup, Kit.gameStart or the next Kit.win clear the button
  //   extra              the game's own buttons [{label, onClick}] (See every word, Box score)
  //   pic                an element under the title: the game's own picture of how it went (Arvela's race for Renown)
  //   show               an element, or a function of quiet that returns one, after the scores (Arvela's rewards panel)
  //   show               a Node the game draws under the scores: what the game earned (Arvela's sphere), never buttons
  //   setup              Change players: back to the setup screen (setupLabel: 'Change settings', 'Choose a level')
  //   scores             High scores        stats   Statistics
  //   show               a picture of the game, under the title (an element the game draws: Arvela's race for Renown)
  //   close              Back to games (closeLabel/onClose: 'Leave the table' for an online game)
  var peek = null;
  function winPeekClear() { if (peek) { peek.remove(); peek = null; } }
  // The results card at a desk (a large window: deskShape's test, whatever the setup did). The card is set a size up
  // (--dk; its buttons keep a button's size) and, beside the standings, shows the record of the game just played as
  // its history view draws it (hist/*.js through historyDetail: the score sheet, the final board, the hands, the
  // highlights), which is when a player wants it. 'side' (1000 or more wide): the record at the right of the card;
  // 'strip' (a short wide window, or a card whose standings and buttons are too tall for 'side'): the standings at the
  // left, the record in the middle and the buttons in a column of their own at the right; 'stack' (narrower, 1000 or
  // more tall): under the standings, over the buttons. Nothing is ever cut: a card that no arrangement holds whole is
  // the plain card, which scrolls as a tablet's does. A game that lays out its own card (a class of its own on .card:
  // Arvela's plaque) is left to it. A phone and a tablet never get here.
  function winShape() {
    if (IN_SHEET || EDIT_DEFAULTS || !deskWindow()) return null;
    var W = window.innerWidth, H = window.innerHeight;
    if (W < 480 || H <= 520 || !(Math.max(W, H) > 1024 || Math.min(W, H) > 768)) return null;
    return W >= 1000 && H >= 600 ? 'side' : W >= 1160 ? 'strip' : H >= 1000 ? 'stack' : null;
  }
  function deskWin(ov, card, o) {
    var rec = o.__rec || (lastRec && Date.now() - lastRec.t < 30000 ? lastRec : null), pane = null, body = null, empty = false;
    function own() { return card.classList.length > 1; }
    function fill() {
      if (!rec || pane || empty) return;
      o.__rec = rec;
      body = el('div', { class: 'k-win-gb' });
      body.addEventListener('scroll', more, { passive: true });
      pane = el('div', { class: 'k-win-game k-dk-rec' }, [el('div', { class: 'k-dkp-h' }, [el('span', { class: 'k-dkp-t', text: 'This game' })]), body]);
      loadHistView().then(function () {
        if (window.HistView) HistView.ready = true;
        var d = null; try { d = historyDetail(rec.e, { inList: true, noPlayers: true, game: histGameId(rec.key) }); } catch (e) {}
        // (a record with nothing to draw but how long it took and a highlight or two: the card stays as it is)
        if (!d || ![].some.call(d.children, function (c) { return !c.classList.contains('k-hd-meta') && !c.classList.contains('k-hd-hl'); })) { empty = true; if (pane.parentNode) pane.parentNode.removeChild(pane); pane = null; sync(); return; }
        body.appendChild(d); sync();
      });
    }
    // (a record longer than its pane scrolls there, and fades out at the foot while there is more below)
    function more() { if (body) body.classList.toggle('more', body.scrollHeight - body.scrollTop > body.clientHeight + 2); }
    function sync() {
      if (!ov.isConnected) { window.removeEventListener('resize', sync); recWait = null; return; }
      var shape = own() ? null : winShape();
      if (!shape && !ov.classList.contains('k-dk')) return;   // (a phone, a tablet, a game's own card: nothing to do or undo)
      ov.classList.toggle('k-dk', !!shape); ov.classList.remove('k-dk-side', 'k-dk-strip', 'k-dk-stack', 'k-dk-two', 'k-dk-rk2', 'k-dk-low', 'has-game');
      card.style.minHeight = ''; card.style.removeProperty('--rr');
      if (!shape) { ov.style.removeProperty('--dk'); ov.style.removeProperty('--dkc'); if (!ov.getAttribute('style')) ov.removeAttribute('style'); if (!card.getAttribute('style')) card.removeAttribute('style'); if (pane && pane.parentNode) pane.parentNode.removeChild(pane); return; }
      ov.style.setProperty('--dk', deskUnit().toFixed(3)); ov.style.setProperty('--dkc', deskCtl().toFixed(3));
      fill();
      var rk = card.querySelector(':scope > .rank'), nr = rk ? rk.children.length : 0;
      if (nr > 3) card.style.setProperty('--rr', String(Math.ceil(nr / 2)));
      // (the whole card in the window, nothing under the card's foot and nothing past the window's sides)
      function whole() { return card.scrollHeight <= card.clientHeight + 1 && card.offsetWidth <= window.innerWidth - 32; }
      // (the record not cut at its sides: a score table wider than the pane, past its edge or scrolling sideways)
      function sideCut() {
        var r = body.getBoundingClientRect().right + 1;
        return body.scrollWidth > body.clientWidth + 1 || [].some.call(body.querySelectorAll('*'), function (e) {
          return e.getBoundingClientRect().right > r || (e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX));
        });
      }
      var ok = false;
      if (pane && !empty) {
        if (pane.parentNode !== card) card.insertBefore(pane, card.querySelector(':scope > .k-acts'));
        // the arrangements to try, the first that holds the whole card: side by side, then (wide enough) the buttons in
        // a column of their own, which a long table of standings needs, then the standings in two columns
        var W = window.innerWidth, ways = shape === 'side' ? (W >= 1160 ? ['side', 'strip', 'strip rk2'] : ['side']) : shape === 'strip' ? ['strip', 'strip rk2'] : [shape];
        ov.classList.add('has-game');
        for (var i = 0; i < ways.length && !ok; i++) {
          ov.classList.remove('k-dk-side', 'k-dk-strip', 'k-dk-stack', 'k-dk-rk2');
          ways[i].split(' ').forEach(function (c) { ov.classList.add('k-dk-' + c); });
          if (/rk2/.test(ways[i]) && nr <= 3) continue;
          card.style.minHeight = '';
          // (beside the standings the record is out of the flow: the card is as tall as the taller of the two, within
          // the window)
          if (ways[i] !== 'stack') card.style.minHeight = Math.ceil(Math.min(window.innerHeight - 2 * Math.max(16, window.innerHeight * .03), pane.offsetHeight - body.clientHeight + body.scrollHeight + 2 * (parseFloat(getComputedStyle(pane).top) || 0))) + 'px';
          ok = whole() && pane.offsetHeight >= 150 && !sideCut();
        }
        if (!ok) { ov.classList.remove('k-dk-side', 'k-dk-strip', 'k-dk-stack', 'k-dk-rk2', 'has-game'); card.style.minHeight = ''; pane.parentNode.removeChild(pane); }
      }
      // (no record, or standings too long to stand beside it: the card without the record, as it is where it fits, then
      // its buttons in a column of their own beside the standings (k-dk-two), then the standings in two columns
      // (k-dk-rk2), then the trophy and the title a size smaller for a low window (k-dk-low). Nothing is cut off or
      // under the window's foot; a card that none of these holds is the plain card, which scrolls)
      if (!ok && !whole() && window.innerWidth >= 760) {
        var two = nr > 3 ? ['two', 'two rk2', 'two rk2 low'] : ['two', 'two low'];
        for (var j = 0; j < two.length && !ok; j++) {
          ov.classList.remove('k-dk-two', 'k-dk-rk2', 'k-dk-low');
          two[j].split(' ').forEach(function (c) { ov.classList.add('k-dk-' + c); });
          ok = whole();
        }
        if (!ok) ov.classList.remove('k-dk-two', 'k-dk-rk2', 'k-dk-low');
      }
      if (!card.getAttribute('style')) card.removeAttribute('style');
      more();
    }
    sync();
    window.addEventListener('resize', sync);
    // (a game that records just after it shows the card)
    if (!rec) { recWait = function (r) { recWait = null; if (!ov.isConnected) return; rec = r; sync(); }; setTimeout(function () { if (!rec) recWait = null; }, 2500); }
    setTimeout(sync, 0); setTimeout(sync, 350);
  }
  function win(o) {
    o = o || {};
    winPeekClear();
    var card = el('div', { class: 'card' });
    card.appendChild(el('div', { class: 'trophy' + (o.lose ? ' lose' : ''), html: icon(o.icon || (o.lose ? 'meh' : 'trophy')) }));
    card.appendChild(el('h2', { text: o.title || (o.lose ? 'So close!' : 'You win!') }));
    if (o.sub) card.appendChild(facts(el('div', { class: 'sub' }), o.sub));
    if (o.pic) card.appendChild(o.pic);   // (pic: the game's own picture of how it went, an element under the title: Arvela's race for Renown)
    // notes: how it ended (the last moves), so a sudden win makes sense
    if (o.notes && o.notes.length) card.appendChild(el('div', { class: 'k-win-notes' }, [el('b', { text: o.notesTitle || 'How it ended' })].concat(o.notes.map(function (t) { return el('div', { text: t }); }))));
    if (o.rank && o.rank.length) {
      var rk = el('div', { class: 'rank' });
      o.rank.forEach(function (p, i) {
        // (me: this device's own row, ringed in the player's color, the name as everyone else sees it)
        rk.appendChild(el('div', p.me ? { class: 'me', style: { '--rc': p.color || playerColor(i) } } : null, [
          el('span', { class: 'place', text: String(i + 1) }),
          p.cpu ? el('span', { class: 'avatar sm', style: { '--c': p.color || playerColor(i) }, html: icon('bot') }) : avEl(p.name || '?', 'sm', p.color || playerColor(i)),
          el('span', { text: p.name }),
          el('span', { class: 'p', text: p.score == null ? '' : String(p.score) })
        ]));
      });
      card.appendChild(rk);
    }
    if (o.show) { try { var sh = typeof o.show === 'function' ? o.show(o.quiet) : o.show; if (sh) { sh.classList.add('k-win-show'); card.appendChild(sh); } } catch (err) {} }
    var acts = el('div', { class: 'k-acts' });
    var ov = el('div', { class: 'k-win', role: 'dialog', 'aria-modal': 'true' }, [card]);
    function close() { ov.classList.remove('show'); setTimeout(function () { ov.remove(); }, 300); }
    function soft(label, fn, ic) { acts.appendChild(el('button', { type: 'button', class: 'btn btn-soft btn-block', html: (ic ? icon(ic) : '') + '<span>' + esc(label) + '</span>', onclick: function () { close(); fn && fn(); } })); }
    if (o.again !== false) acts.appendChild(el('button', { type: 'button', class: 'btn btn-primary btn-lg btn-block', text: o.againLabel || 'Play again', onclick: function () { sfx('pop'); winPeekClear(); close(); o.again && o.again(); } }));
    if (o.look) {
      var lk = typeof o.look === 'object' ? o.look : { label: typeof o.look === 'string' ? o.look : 'Look at the board' };
      acts.appendChild(el('button', { type: 'button', class: 'btn btn-soft btn-block', html: icon('eye') + '<span>' + esc(lk.label || 'Look at the board') + '</span>', onclick: function () {
        close(); lk.onClick && lk.onClick();
        // the way back to this card
        winPeekClear();
        var quiet = Object.assign({}, o, { quiet: true });
        peek = el('button', { type: 'button', class: 'btn btn-soft k-peek', html: icon('trophy') + '<span>Results</span>', onclick: function () { sfx('tap'); win(quiet); } });
        doc.body.appendChild(peek);
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (peek) peek.classList.add('show'); }); });
      } }));
    }
    (o.extra || []).forEach(function (x) { soft(x.label, x.onClick); });
    if (o.setup) soft(o.setupLabel || 'Change players', o.setup, 'sliders');
    if (o.scores) soft(o.scoresLabel || 'High scores', o.scores, 'trophy');
    if (o.stats) soft(o.statsLabel || 'Statistics', o.stats, 'chart');
    if (fromDaily()) soft('Daily puzzles', toDaily, 'calendar');
    acts.appendChild(el('button', { type: 'button', class: 'btn btn-ghost btn-block', text: o.closeLabel || 'Back to games', onclick: o.onClose ? function () { winPeekClear(); close(); o.onClose(); } : goHome }));
    card.appendChild(acts);
    // the arcade tickets this game paid (a game that records after the card shows: tixPay adds them then)
    winCard = card; card._tixO = o;
    if (o.tix) tixStrip(card, o.tix, true);
    else if (lastTix && !lastTix.own && !lastTix.shown && Date.now() - lastTix.t < 180000) { lastTix.shown = true; o.tix = lastTix; tixStrip(card, lastTix, !!o.quiet); }
    doc.body.appendChild(ov); pinFixed(ov, true);
    deskWin(ov, card, o);
    requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add('show'); }); });
    if (!(window.TurnNet && TurnNet.on())) resume.clear();   // (an online game ending leaves this device's own saved game in Keep playing)
    if (o.quiet) {}   // shown again (after looking at the board): no fanfare
    else if (o.lose) { sfx('lose'); haptic('error'); }
    else { sfx('win'); haptic('success'); confetti(); }
    return { close: close };
  }


  // ── Game records & history ────────────────────────────────────────────────
  // Kit.record(key, {players:[{name,score,cpu}], winner, lowWins, mode,
  //   rounds:{labels:[..], scores:[[p0,p1..],..]}   points scored each round
  //   highlights:['Cam shot the moon in round 4', ..], meta:{..game extras},
  //   detail:{..} what the history detail view shows (hist-view.js): keep it small, no arrays inside arrays})
  // Saves to gh_<key> through GameHistory (synced). Kit.gameStart() marks the
  // start time so the record knows how long the game took.
  var startedAt = Date.now(), lastRec = null, recWait = null;
  function gameStart() { startedAt = Date.now(); winPeekClear(); }
  function record(key, r) {
    r = r || {};
    var players = (r.players || []).map(function (p) { return { name: p.name, score: p.score, cpu: !!p.cpu }; });
    var ranked = players.filter(function (p) { return typeof p.score === 'number'; }).slice()
      .sort(function (a, b) { return r.lowWins ? a.score - b.score : b.score - a.score; });
    var winner = r.winner !== undefined ? r.winner
      : ranked.length > 1 && ranked[0].score !== ranked[1].score ? ranked[0].name : ranked.length === 1 ? ranked[0].name : null;
    var entry = {};
    if (r.meta) for (var k in r.meta) entry[k] = r.meta[k];
    entry.v = 2; entry.game = game ? game.id : pageKey(); entry.mode = r.mode || '';
    entry.players = players; entry.winner = winner; entry.lowWins = !!r.lowWins;
    if (r.rounds && r.rounds.scores && r.rounds.scores.length) entry.rounds = r.rounds;
    entry.highlights = (r.highlights || []).filter(Boolean).slice(0, 12);
    var st = r.started || startedAt;
    entry.started = st; entry.duration = Math.max(0, Math.round((Date.now() - st) / 1000));
    entry._summary = r.summary || (winner ? winner + ' won' : players.length > 1 ? 'Tie game' : 'Finished') +
      (ranked.length > 1 ? ', ' + ranked.map(function (p) { return p.score; }).join(' – ') : ranked.length === 1 ? ' with ' + ranked[0].score : '');
    entry._badge = r.badge || '';
    if (r.detail) {
      // it syncs: a detail that got too big is left out rather than crowding everyone's history
      try { var dj = JSON.stringify(r.detail); if (dj.length <= 6000) entry.dt = JSON.parse(dj); else console.warn('[record] detail too big, skipped', key, dj.length); } catch (e) {}
    }
    if (!DEMO) try { GameHistory.save(key, entry); } catch (e) {}
    lastRec = { e: entry, key: key, t: Date.now() };   // (the results card at a desk shows it: deskWin)
    if (recWait) { try { recWait(lastRec); } catch (e) {} }
    // arcade tickets (TIX_PAY)
    if (!DEMO && (Array.isArray(r.tickets) || isArcade(entry.game))) try { tixPay(entry.game, entry, r); } catch (e) {}
    return entry;
  }

  // ── Arcade tickets ────────────────────────────────────────────────────────
  // (Tim, 2026-12-10: "give arcade its own ticket bankroll. we can work on prizes later. most games lend themselves their
  // own ticket prizes like crossy road, willy crash, tower stacker and pinball, space invaders, flappy bird".) Every
  // finished game in the Arcade section pays its people tickets by a rule that suits it (TIX_PAY), into one bankroll a
  // player shared by every arcade game. Kit.record pays (a game can pay its own way with r.tickets: [{name, n, why}], as
  // Skee-ball does, or none with r.tickets: false), and Kit.win shows what was paid on a strip of tickets.
  // Stored as arcade_tickets (follows the PIN): {d: {device: {a: when it last changed, p: {name: {e: earned, s: spent,
  // g: {game: earned}}}, l: [[when, game, name, n], ...the last 30]}}}. Each device writes only its own part, so two
  // devices earning at once both count (sync.js merges the parts, the newer copy of each device's part winning:
  // mergeTickets). A balance is everything earned less everything spent, on every device.
  // Prizes come later: Kit.tickets.spend(name, n, what) takes tickets out (false when there aren't enough).
  var TIX_KEY = 'arcade_tickets', lastTix = null, winCard = null;
  function tixRaw() { var o = null; try { o = JSON.parse(LS.getItem(TIX_KEY)); } catch (e) {} o = o && typeof o === 'object' ? o : {}; if (!o.d || typeof o.d !== 'object') o.d = {}; return o; }
  // Skee-ball's tickets from before the shared bankroll: one part of their own, the same on every device
  function tixOld(o) {
    if (o.d.skee) return;
    var old = null; try { old = JSON.parse(LS.getItem('boardwalk_tickets')); } catch (e) {}
    if (!old || typeof old !== 'object') return;
    var p = {}, any = false;
    Object.keys(old).forEach(function (n) { var v = Math.max(0, Math.round(Number(old[n]) || 0)); if (v) { p[n] = { e: v, s: 0, g: { boardwalk: v } }; any = true; } });
    if (any) o.d.skee = { a: 1, p: p, l: [] };
  }
  function tixData() { var o = tixRaw(); tixOld(o); return o; }
  function tixMine(o) { var k = USE_DEV || 'here', m = o.d[k]; if (!m || typeof m !== 'object') m = o.d[k] = { a: 0, p: {}, l: [] }; m.p = m.p || {}; m.l = m.l || []; return m; }
  function tixSave(o) { var d = {}; Object.keys(o.d).sort().forEach(function (x) { d[x] = o.d[x]; }); try { LS.setItem(TIX_KEY, JSON.stringify({ d: d })); } catch (e) {} try { if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite(TIX_KEY); } catch (e) {} }
  // every player's totals across the devices: [{name, n: balance, e: earned, g: {game: earned}}], most first
  function tixAll() {
    var o = tixData(), by = {};
    Object.keys(o.d).forEach(function (dv) {
      var p = (o.d[dv] && o.d[dv].p) || {};
      Object.keys(p).forEach(function (n) {
        var k = avKey(n); if (!k) return;
        var r = by[k] || (by[k] = { name: n, n: 0, e: 0, g: {} }), x = p[n] || {};
        r.e += Number(x.e) || 0; r.n += (Number(x.e) || 0) - (Number(x.s) || 0);
        Object.keys(x.g || {}).forEach(function (g) { r.g[g] = (r.g[g] || 0) + (Number(x.g[g]) || 0); });
      });
    });
    return Object.keys(by).map(function (k) { return by[k]; }).filter(function (r) { return r.e > 0; }).sort(function (a, b) { return b.n - a.n || a.name.localeCompare(b.name); });
  }
  function tixBal(name) { var k = avKey(name), r = tixAll().filter(function (x) { return avKey(x.name) === k; })[0]; return r ? r.n : 0; }
  // the newest payouts across devices: [{t, g: game, name, n}]
  function tixLog(max) {
    var o = tixData(), all = [];
    Object.keys(o.d).forEach(function (dv) { ((o.d[dv] && o.d[dv].l) || []).forEach(function (x) { if (Array.isArray(x)) all.push({ t: x[0], g: x[1], name: x[2], n: x[3] }); }); });
    return all.sort(function (a, b) { return b.t - a.t; }).slice(0, max || 30);
  }
  function tixMove(name, n, game, spend) {
    n = Math.round(Number(n) || 0); name = String(name || '').trim();
    if (!name || n <= 0 || DEMO) return false;
    var o = tixData(), m = tixMine(o), have = null;
    Object.keys(m.p).forEach(function (k) { if (avKey(k) === avKey(name)) have = k; });
    var r = m.p[have || name] || (m.p[have || name] = { e: 0, s: 0, g: {} });
    if (spend) r.s = (Number(r.s) || 0) + n;
    else { r.e = (Number(r.e) || 0) + n; r.g = r.g || {}; if (game) r.g[game] = (Number(r.g[game]) || 0) + n; }
    m.l.unshift([Date.now(), game || '', have || name, spend ? -n : n]); m.l = m.l.slice(0, 30);
    m.a = Date.now();
    tixSave(o);
    return true;
  }
  function tixSpend(name, n, what) { if (tixBal(name) < n) return false; return tixMove(name, n, what || 'prize', true); }

  // ── How each arcade game pays. say: the rule in a sentence (the Tickets sheet lists them); pay(e): a player's tickets
  // from the record (e: the history entry, its meta copied in; p: the player). bonus: more for the winner of a game of
  // two or more people (computers aside). Scores the game multiplies big (Pac-Man's 10-point dots) pay by the hundreds.
  // Balanced (Tim, 2026-12-11: "balance the amount of tickets they give out for comparable feats") on one ladder, from
  // runs played or simulated in each game: a quick game of a minute or two (Flappy Bird, Crossy Road, Crazy Tower, Willy
  // Crash, Skee-ball) pays about 10 for an ordinary run, 25 for a good one and 60 for a great one; a full arcade game of a
  // few minutes (Pac-Man, Galaga, Tetris, Pinball...) about 20, 50 and 120; the long games (Oregon Trail, Carmen, Goblin
  // Defenders, Hot Dog Stand) pay for finishing. CLAUDE.md, Arcade tickets, says how it was measured.
  function per(d) { return function (e, p) { return Math.floor((Number(p.score) || 0) / d); }; }
  var MEDAL_T = { Bronze: 5, Silver: 10, Gold: 15, Platinum: 20 };
  var MINE_T = { beginner: 10, intermediate: 40, expert: 150 };
  var DIFF_T = { easy: 0, normal: 10, medium: 10, hard: 20, expert: 40 };
  var TUN_T = { easy: 5, normal: 10, hard: 15, expert: 20 };
  var TIX_PAY = {
    willycrash: { say: 'A ticket for every 400 points, so the 5,000-point jackpot pays 12 on its own.', pay: per(400) },
    crazytower: { say: 'A ticket for every 3 points, and 20 more for topping the tower at the jackpot.', pay: function (e, p) { return Math.floor((p.score || 0) / 3) + (e.jackpot ? 20 : 0); }, bonus: 10 },
    flappybird: { say: 'A ticket a pipe, and a medal pays 5, 10, 15 or 20 more.', pay: function (e, p) { return (p.score || 0) + (MEDAL_T[e.medal] || 0); } },
    crossyroad: { say: 'A ticket for every 5 rows and every 2 coins, and 10 more at every 100 rows.', pay: function (e, p) { var r = p.score || 0; return Math.floor(r / 5) + Math.floor((Number(e.coins) || 0) / 2) + Math.floor(r / 100) * 10; } },
    pinball: { say: 'Tickets grow with the score, more slowly as it climbs: 10 for 22,500 points, 20 for 90,000, 50 for 562,500 and 100 for 2.25 million.', pay: function (e, p) { return Math.floor(Math.sqrt(Math.max(0, Number(p.score) || 0)) / 15); } },
    invaders: { say: 'A ticket for every 500 points.', pay: per(500), bonus: 15 },
    galaga: { say: 'A ticket for every 1,000 points.', pay: per(1000) },
    pacman: { say: 'A ticket for every 400 points.', pay: per(400) },
    donkeykong: { say: 'A ticket for every 500 points.', pay: per(500) },
    tetris: { say: 'A ticket for every 2 lines, and 1 more for every Tetris.', pay: function (e) { return Math.floor((Number(e.lines) || 0) / 2) + (Number(e.tetrises) || 0); } },
    tetrinet: { say: 'The winner gets 20 tickets and 10 for every player beaten; everyone else 5 for every player they outlast.', pay: function (e) { var n = Number(e.players) || 2, pl = Number(e.place) || n; return pl === 1 ? 20 + 10 * (n - 1) : 5 * (n - pl); } },
    snake: { say: 'A ticket for every apple, and 4 more for every gold apple.', pay: function (e) { return (Number(e.apples) || 0) + 4 * (Number(e.golds) || 0); } },
    breakout: { say: 'A ticket for every 6 bricks, and 100 more for clearing every level.', pay: function (e) { return Math.floor((Number(e.bricks) || 0) / 6) + (e.won ? 100 : 0); } },
    centipede: { say: 'A ticket for every 750 points.', pay: per(750) },
    asteroids: { say: 'A ticket for every 500 points.', pay: per(500) },
    cubehopper: { say: 'A ticket for every 500 points.', pay: per(500) },
    paddleball: { say: 'A ticket for every point you score; beating the computer pays 20 more, and more again at Hard and Expert. In the Tunnel, 10 tickets for every level cleared (5 at Easy, 15 at Hard, 20 at Expert).',
      pay: function (e, p) { if (e.tunnel) return Math.max(0, (Number(e.level) || 1) - 1) * (TUN_T[e.diff] || 10); var n = p.score || 0; if (e.dt && e.dt.cpu && e.winner === p.name) n += 20 + (DIFF_T[e.diff] || 0); return n; }, bonus: 20 },
    peggle: { say: 'A ticket for every 5,000 points on a level, 20 more for clearing it, and 300 for clearing all 30 levels in a row.',
      pay: function (e, p) { if (e.dt && e.dt.run) return e.dt.out ? 0 : 300; return Math.floor((Number(e.levelScore) || p.score || 0) / 5000) + (e.cleared ? 20 : 0); } },
    candymatch: { say: 'Ten tickets for every level cleared and two for every star.', pay: function (e) { if (e.practice) return e.result === 'win' ? 5 + 2 * (Number(e.stars) || 0) : 0; return 10 * (Number(e.cleared) || 0) + 2 * (Number(e.stars) || 0); } },
    goblindefenders: { say: 'Saving the village pays 30 tickets and 20 for every star.', pay: function (e) { if (!e.winner) return 0; var st = parseInt(String(e._badge || ''), 10) || 0; return 30 + 20 * st; } },
    minesweeper: { say: 'Clearing a field pays 10 tickets on Beginner, 40 on Intermediate and 150 on Expert.', pay: function (e) { return e.won ? MINE_T[e.diff] || 0 : 0; } },
    carmen: { say: 'Every case you crack pays 40 tickets.', pay: function (e) { return e.won ? 40 : 0; } },
    hotdogstand: { say: 'Up to 40 tickets for how close you come to the season’s goal, and 40 more for reaching it.', pay: function (e) { var g = Number(e.goal) || 0, c = Number(e.cash) || 0; return (g > 0 ? Math.max(0, Math.min(40, Math.round(40 * c / g))) : 0) + (e.won ? 40 : 0); } },
    oregon: { say: 'Reaching Oregon pays a ticket for every 50 points; a wagon that doesn’t make it, one for every 100 miles.', pay: function (e) { return e.arrived ? Math.floor((Number(e.score) || 0) / 50) : Math.floor((Number(e.miles) || 0) / 100); } },
    boardwalk: { say: 'A ticket for every 10 points, and 25 more for the winner. In Ring Climb, 20 a ring and 30 for reaching the top.', own: true }
  };
  function isArcade(id) { try { var g = typeof findGame === 'function' ? findGame(id) : null; return !!(g && g.cat === 'arcade'); } catch (e) { return false; } }
  function onlineNow() { try { return !!((window.TurnNet && TurnNet.on && TurnNet.on()) || (window.Online && Online.current && Online.current())); } catch (e) { return false; } }
  // what a finished record pays: [{name, n, why}]
  function tixFor(gid, entry, r) {
    if (r.tickets === false) return [];
    if (Array.isArray(r.tickets)) return r.tickets.filter(function (x) { return x && x.name && x.n > 0; });
    var rule = TIX_PAY[gid];
    if (!rule || rule.own || !rule.pay) return [];
    var e = Object.assign({}, entry); if (r.detail) e.dt = r.detail;
    var people = (entry.players || []).filter(function (p) { return !p.cpu && p.name; });
    // (online every device files its own record: each pays only its own player)
    if (onlineNow()) { var me = avKey(lsGet('my_name', '')); people = people.filter(function (p) { return avKey(p.name) === me; }); }
    var many = (entry.players || []).filter(function (p) { return !p.cpu; }).length > 1, out = [];
    people.forEach(function (p) {
      var n = 0; try { n = Math.round(Number(rule.pay(e, p)) || 0); } catch (err) {}
      if (rule.bonus && many && entry.winner && entry.winner === p.name) n += rule.bonus;
      n = Math.max(0, Math.min(1000, n));
      if (n) out.push({ name: p.name, n: n });
    });
    return out;
  }
  function tixPay(gid, entry, r) {
    var list = tixFor(gid, entry, r);
    list.forEach(function (x) { tixMove(x.name, x.n, gid); x.all = tixBal(x.name); });
    lastTix = list.length ? { t: Date.now(), list: list, own: Array.isArray(r.tickets), shown: false } : null;
    if (lastTix && !lastTix.own) {
      // (a results card already up: the strip joins it; no results card at all: a strip comes up on its own)
      if (winCard && winCard.isConnected) { tixStrip(winCard, lastTix, false); lastTix.shown = true; if (winCard._tixO) winCard._tixO.tix = lastTix; }
      else {
        // (while the high-score initials are being entered, wait: the results card usually follows)
        var lt = lastTix, tries = 0;
        (function later() { setTimeout(function () {
          if (lt.shown || lastTix !== lt || doc.querySelector('.k-win')) return;
          if (doc.querySelector('.ahi-overlay') && ++tries < 120) return later();
          lt.shown = true; tixPop(lt);
        }, tries ? 1000 : 2600); })();
      }
    }
    return list;
  }

  // ── The strip of tickets on a results card: a ticket for each person paid, the count rolling up as it prints, and
  // what they have now. quiet: shown again, no rolling.
  function tixStrip(card, t, quiet) {
    var acts = card.querySelector('.k-acts');
    var box = el('div', { class: 'k-tix' + (quiet ? ' quiet' : '') });
    t.list.forEach(function (x, i) {
      var nEl = el('b', { class: 'k-tix-n', text: '+' + (quiet ? x.n.toLocaleString() : '0') });
      var allEl = el('small', { text: (x.all || 0).toLocaleString() + ' tickets in all' });
      var row = el('div', { class: 'k-tix-row', style: { '--d': (i * 0.18) + 's' } }, [
        el('span', { class: 'k-tix-stub', 'aria-hidden': 'true' }, [el('i', { text: 'ADMIT' }), el('i', { text: 'ONE' })]),
        el('span', { class: 'k-tix-who' }, [el('span', { text: x.name }), allEl]),
        nEl
      ]);
      box.appendChild(row);
      if (quiet) return;
      var start = null, dur = Math.min(1800, 400 + x.n * 8), ticks = 0;
      setTimeout(function () {
        (function step(ts) {
          if (!nEl.isConnected) return;
          if (start == null) start = ts;
          var k = Math.min(1, (ts - start) / dur), v = Math.round(x.n * (1 - Math.pow(1 - k, 2)));
          nEl.textContent = '+' + v.toLocaleString();
          var tk = Math.floor(v / Math.max(1, Math.ceil(x.n / 14)));
          if (tk > ticks) { ticks = tk; sfx('tick', 0.4); }
          if (k < 1) requestAnimationFrame(step); else { box.classList.add('done'); haptic('light'); }
        })(performance.now());
      }, 450 + i * 180);
      setTimeout(function () { if (nEl.isConnected) nEl.textContent = '+' + x.n.toLocaleString(); }, 450 + i * 180 + dur + 1500);   // (where frames don't run)
    });
    if (!card.classList.contains('k-tixpop')) {
      box.setAttribute('role', 'button'); box.tabIndex = 0; box.setAttribute('aria-label', 'Arcade tickets');
      box.onclick = function () { sfx('tap'); tixSheet(); };
      box.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); box.onclick(); } };
    }
    if (acts && acts.parentNode === card) card.insertBefore(box, acts); else card.appendChild(box);
    return box;
  }
  // no results card (Flappy Bird's own, The Oregon Trail's): the strip comes up at the top of the screen a moment
  function tixPop(t) {
    var p = el('div', { class: 'k-tixpop', role: 'status' });
    tixStrip(p, t, false);
    doc.body.appendChild(p);
    requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add('show'); }); });
    setTimeout(function () { p.classList.remove('show'); setTimeout(function () { p.remove(); }, 400); }, 4200);
  }
  // ── The Tickets sheet: everyone's tickets, the latest payouts, and how each arcade game pays
  // The Tickets sheet, laid out as the casino's Bankroll history is: the balance large, three numbers, then the history
  function tixSheet(focus) {
    var box = el('div', { class: 'k-tixs' });
    var all = tixAll(), me = avKey(focus || lsGet('my_name', ''));
    var mine = all.filter(function (r) { return avKey(r.name) === me; })[0] || (me ? null : all[0]);
    var log = tixLog(30).filter(function (x) { return x.n; });
    var myLog = mine ? log.filter(function (x) { return avKey(x.name) === avKey(mine.name); }) : [];
    box.appendChild(el('div', { class: 'k-tixs-top' }, [el('span', { class: 'muted', text: mine && avKey(mine.name) !== me ? (typeof poss === 'function' ? poss(mine.name) : mine.name + '’s') + ' tickets' : 'Your tickets now' }),
      el('span', { class: 'k-tixs-big' }, [el('span', { html: icon('ticket') }), el('span', { text: (mine ? mine.n : 0).toLocaleString() })])]));
    var best = myLog.reduce(function (m, x) { return Math.max(m, x.n); }, 0);
    box.appendChild(el('div', { class: 'k-tixs-sum' }, [
      el('div', null, [el('b', { text: (mine ? mine.e : 0).toLocaleString() }), el('small', { text: 'Earned' })]),
      el('div', null, [el('b', { text: (mine ? mine.e - mine.n : 0).toLocaleString() }), el('small', { text: 'Spent' })]),
      el('div', null, [el('b', { text: best ? best.toLocaleString() : '0' }), el('small', { text: 'Best game' })])
    ]));
    var others = all.filter(function (r) { return r !== mine; });
    if (others.length) {
      box.appendChild(el('h3', { text: 'Players’ tickets' }));
      others.forEach(function (r) {
        var top = Object.keys(r.g).sort(function (a, b) { return r.g[b] - r.g[a]; })[0], tg = top && typeof findGame === 'function' ? findGame(top) : null;
        box.appendChild(el('div', { class: 'k-tixs-row' }, [avEl(r.name, 'sm'),
          el('span', { class: 'tx' }, [el('div', { class: 't', text: r.name }), tg ? el('div', { class: 'd', text: 'Most from ' + tg.name }) : null]),
          el('span', { class: 'v' }, [el('span', { text: r.n.toLocaleString() })])]));
      });
    }
    box.appendChild(el('h3', { text: others.length ? 'Ticket history' : 'Your ticket history' }));
    var rows = others.length ? log : myLog;
    if (!rows.length) box.appendChild(el('p', { class: 'muted k-tixs-none', text: 'No arcade games yet. Every arcade game you finish adds a line here.' }));
    rows.forEach(function (x) {
      var g = typeof findGame === 'function' ? findGame(x.g) : null, ic = tixGIcon(x.g);
      var t = g ? g.name : x.g === 'prize' ? 'A prize' : 'Arcade';
      box.appendChild(el('div', { class: 'k-tixs-row' }, [
        ic ? el('span', { html: ic, style: { display: 'contents' } }) : el('span', { class: 'k-tixs-ic', html: icon('ticket') }),
        el('span', { class: 'tx' }, [el('div', { class: 't', text: t }), el('div', { class: 'd', text: (others.length ? x.name + ', ' : '') + tixWhen(x.t) })]),
        el('span', { class: 'v' + (x.n < 0 ? ' out' : '') }, [el('span', { text: (x.n > 0 ? '+' : '−') + Math.abs(x.n).toLocaleString() })])
      ]));
    });
    var r = sheet({ title: 'Arcade tickets', node: box, actions: [{ label: 'What each game pays', cls: 'btn-soft', keep: true, onClick: tixPaySheet }, { label: 'Close', cls: 'btn-soft' }] });
    var sc = box.closest('.k-scrim'); if (sc) sc.classList.add('k-tixs-scrim');   // over a results card too
    return r;
  }
  // what each arcade game pays, a sheet of its own (Tim, 2026-12-10: it made the history long and hard to read)
  function tixGIcon(id) { return typeof GameIcon === 'function' && typeof findGame === 'function' && findGame(id) ? GameIcon(id) : ''; }
  function tixPaySheet() {
    var box = el('div', { class: 'k-tixs' });
    Object.keys(TIX_PAY).map(function (id) { return { id: id, g: typeof findGame === 'function' ? findGame(id) : null, r: TIX_PAY[id] }; })
      .filter(function (x) { return x.g && !x.g.hidden; })
      .sort(function (a, b) { return a.g.name.localeCompare(b.g.name); })
      .forEach(function (x) { box.appendChild(el('div', { class: 'k-tixs-row' }, [el('span', { html: tixGIcon(x.id), style: { display: 'contents' } }), el('span', { class: 'tx' }, [el('div', { class: 't', text: x.g.name }), el('div', { class: 'd', text: x.r.say })])])); });
    var r = sheet({ title: 'What each game pays', node: box, actions: [{ label: 'Close', cls: 'btn-soft' }] });
    var sc = box.closest('.k-scrim'); if (sc) sc.classList.add('k-tixs-scrim', 'k-tixs-pay');
    return r;
  }
  function tixWhen(t) {
    var d = Date.now() - t, m = Math.round(d / 60000);
    if (m < 1) return 'just now'; if (m < 60) return m + (m === 1 ? ' minute ago' : ' minutes ago');
    var h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  // a chip with someone's tickets (the home screen's Arcade heading)
  function tixChip(name) {
    name = name || lsGet('my_name', '');
    return el('button', { type: 'button', class: 'k-tixchip', 'aria-label': 'Arcade tickets', onclick: function () { sfx('pop'); tixSheet(name); } },
      [el('span', { class: 'k-tixchip-stub', html: icon('ticket') }), el('span', { text: tixBal(name).toLocaleString() })]);
  }
  var tickets = { balance: tixBal, all: tixAll, log: tixLog, add: function (name, n, game) { return tixMove(name, n, game); }, spend: tixSpend,
    sheet: tixSheet, chip: tixChip, rules: function () { return TIX_PAY; }, last: function () { return lastTix; }, KEY: TIX_KEY };

  function fmtDate(ts) {
    var d = new Date(ts);
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + ' at ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  function fmtDur(sec) {
    if (!sec) return ''; var m = Math.round(sec / 60);
    return m < 1 ? 'under a minute' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  }
  // Older records used different field names; map what we can.
  function normalize(e) {
    e = e || {};
    if (window.HistView) e = HistView.unpack(e);
    else if (e.rounds && e.rounds.scores) e = Object.assign({}, e, { rounds: Object.assign({}, e.rounds, { scores: e.rounds.scores.map(function (row) { return Array.isArray(row) ? row : row && typeof row === 'object' ? Object.keys(row).sort(function (a, b) { return a.slice(1) - b.slice(1); }).map(function (k) { return row[k]; }) : []; }) }) });
    var players = e.players;
    if (!players && Array.isArray(e.names)) players = e.names.map(function (n, i) { return { name: n, score: e.totals ? e.totals[i] : undefined }; });
    return { players: Array.isArray(players) ? players.map(function (p) { return typeof p === 'string' ? { name: p } : p; }) : [],
      winner: typeof e.winner === 'number' && Array.isArray(players) && players[e.winner] ? (players[e.winner].name || players[e.winner]) : e.winner, rounds: e.rounds && e.rounds.scores ? e.rounds : null, highlights: e.highlights || [], mode: e.mode || '',
      duration: e.duration, date: e._date, summary: e._summary || '', lowWins: !!e.lowWins };
  }
  function raceChart(n, names) {
    var sc = n.rounds.scores, P = n.players.length; if (sc.length < 2 || !P) return null;
    var cum = [], tot = []; for (var i = 0; i < P; i++) tot.push(0);
    cum.push(tot.slice());
    sc.forEach(function (row) { for (var i = 0; i < P; i++) tot[i] += Number(row[i]) || 0; cum.push(tot.slice()); });
    var all = [].concat.apply([], cum), mn = Math.min.apply(null, all.concat([0])), mx = Math.max.apply(null, all.concat([1]));
    var W = 300, H = 120, pad = 8;
    function x(i) { return pad + i * (W - 2 * pad) / (cum.length - 1); }
    function y(v) { return H - pad - (v - mn) * (H - 2 * pad) / ((mx - mn) || 1); }
    var svg = '<svg class="k-race" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Score race">';
    if (mn < 0) svg += '<line x1="0" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="rgba(255,255,255,.15)" stroke-dasharray="3 4"/>';
    for (var p = 0; p < P; p++) {
      var pts = cum.map(function (c, i) { return x(i).toFixed(1) + ',' + y(c[p]).toFixed(1); }).join(' ');
      var col = playerColor(p);
      svg += '<polyline points="' + pts + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<circle cx="' + x(cum.length - 1) + '" cy="' + y(cum[cum.length - 1][p]) + '" r="4" fill="' + col + '"/>';
    }
    return el('div', { class: 'k-race-wrap', html: svg + '</svg>' });
  }
  // A game's own history view that already draws the scores (hist/*.js: "The race to 500", "The score pad") keeps the
  // kit from drawing a second race chart or a second round-by-round table under it. A view says so with
  // data-scores="chart sheet" on any element, or is read: a line chart of the scores (a labeled picture with two or more
  // lines in it, about a race, scores, lore, Renown, points, pegs, piles or books) and a table with a Total row.
  function ownScores(gv) {
    var r = { chart: false, sheet: false }; if (!gv || !gv.querySelectorAll) return r;
    var tag = gv.querySelector('[data-scores]'), say = tag ? tag.getAttribute('data-scores') : '';
    if (/chart/.test(say)) r.chart = true; if (/sheet/.test(say)) r.sheet = true;
    [].forEach.call(gv.querySelectorAll('svg[aria-label]'), function (sv) {
      if (/race|score|lore|renown|point|peg|pile|book/i.test(sv.getAttribute('aria-label')) && sv.querySelectorAll('polyline, path[fill="none"]').length >= 2) r.chart = true;
    });
    [].forEach.call(gv.querySelectorAll('table'), function (t) {
      if (t.querySelector('tfoot, tr.tot')) { r.sheet = true; return; }
      [].forEach.call(t.rows, function (row) { var c = row.cells[0]; if (c && /^totals?$/i.test(c.textContent.trim())) r.sheet = true; });
    });
    return r;
  }
  function historyDetail(e, o) {
    o = o || {};
    var n = normalize(e), box = el('div', { class: 'k-hd' });
    // when, how long and how it was played: a caps label over each value (in a list the date is on the row already)
    var meta = o.inList ? [] : [['Played', fmtDate(n.date)]]; if (n.duration) meta.push(['Took', fmtDur(n.duration)]); if (n.mode) meta.push(['Played as', factParts(n.mode).join(', ')]);
    if (meta.length) box.appendChild(el('div', { class: 'k-hd-meta' }, meta.map(function (m) { return el('span', null, [el('small', { text: m[0] }), el('b', { text: m[1] })]); })));
    if (o.noPlayers) {}
    else if (n.players.length) {
      var ps = n.players.map(function (p, i) { return { p: p, i: i }; });
      if (ps.some(function (x) { return typeof x.p.score === 'number'; })) ps.sort(function (a, b) { return n.lowWins ? a.p.score - b.p.score : b.p.score - a.p.score; });
      var st = el('div', { class: 'k-hd-players' });
      ps.forEach(function (x, rank) {
        var won = n.winner && x.p.name === n.winner;
        st.appendChild(el('div', { class: 'k-hd-p' + (won ? ' won' : '') }, [
          el('span', { class: 'place', text: String(rank + 1) }),
          x.p.cpu ? el('span', { class: 'avatar sm', style: { '--c': playerColor(x.i) }, html: icon('bot') }) : avEl(x.p.name || '?', 'sm', playerColor(x.i)),
          el('span', { class: 'grow', text: x.p.name || 'Player' }),
          won ? el('span', { class: 'crown', html: icon('trophy') }) : null,
          el('span', { class: 'sc', text: x.p.score == null ? '' : String(x.p.score) })
        ]));
      });
      box.appendChild(st);
    } else if (n.summary) box.appendChild(facts(el('div', { class: 'k-hd-sum' }), n.summary));
    // the game's own view: final board, cards, scorecard... (hist/*.js)
    var gv = null; if (window.HistView) { gv = HistView.render(e, o.game || e.game); if (gv) box.appendChild(gv); }
    var own = ownScores(gv);
    if (n.highlights.length) {
      var hl = el('ul', { class: 'k-hd-hl' });
      n.highlights.forEach(function (h) { hl.appendChild(el('li', { html: icon('sparkle') + '<span>' + factHtml(esc(h)) + '</span>' })); });   // (a highlight's separate facts, a line each)
      box.appendChild(hl);
    }
    if (n.rounds && n.players.length && !own.chart) { var chart = raceChart(n); if (chart) box.appendChild(chart); }
    if (n.rounds && n.players.length && !own.sheet) {
      var t = el('table', { class: 'k-hd-rounds' }), hr = el('tr', null, [el('th', { text: '' })]);
      n.players.forEach(function (p, i) { hr.appendChild(el('th', { text: p.name, style: { color: playerColor(i) } })); });
      t.appendChild(hr);
      var run = n.players.map(function () { return 0; });
      n.rounds.scores.forEach(function (row, ri) {
        var tr = el('tr', null, [el('th', { text: (n.rounds.labels && n.rounds.labels[ri]) || String(ri + 1) })]);
        row.forEach(function (v, pi) { run[pi] += Number(v) || 0; tr.appendChild(el('td', { text: v == null ? '–' : String(v) })); });
        t.appendChild(tr);
      });
      var ft = el('tr', { class: 'tot' }, [el('th', { text: 'Total' })]);
      n.players.forEach(function (p, i) { ft.appendChild(el('td', { text: String(p.score != null ? p.score : run[i]) })); });
      t.appendChild(ft);
      box.appendChild(el('div', { class: 'k-hd-scroll' }, [t]));
    }
    if (o.extra) { try { var x = o.extra(e); if (x) box.appendChild(x); } catch (err) {} }
    return box;
  }
  // Kit.history(key, {title, extra(entry) -> Node}) opens the past-games sheet.
  // The detail views (hist-view.js + hist/*.js), loaded the first time a history is opened
  var hvLoading = null;
  function loadHistView() {
    if (hvLoading) return hvLoading;
    var base = (function () { try { return new URL('.', (doc.querySelector('script[src*="kit.js"]') || {}).src || location.href).href; } catch (e) { return ''; } })();
    function add(src) { return new Promise(function (res) { var sc = doc.createElement('script'); sc.src = base + src; sc.onload = sc.onerror = function () { res(); }; doc.head.appendChild(sc); }); }
    hvLoading = (window.HistView ? Promise.resolve() : add('hist-view.js')).then(function () {
      return Promise.all(((window.HistView && HistView.files) || []).map(add));
    });
    return hvLoading;
  }
  function history(key, o) {
    if (!window.HistView || !HistView.ready) { var a = arguments; return loadHistView().then(function () { if (window.HistView) HistView.ready = true; history.apply(null, a); }); }
    o = o || {};
    var list = []; try { list = GameHistory.load(key); } catch (e) {}
    if (o.keys) o.keys.forEach(function (k) { try { list = list.concat(GameHistory.load(k)); } catch (e) {} });
    list.sort(function (a, b) { return (b._date || 0) - (a._date || 0); });
    var box = el('div', { class: 'k-hist' }), inList = { inList: true, extra: o.extra, game: histGameId(key) };
    if (!list.length) box.appendChild(el('p', { class: 'muted', text: 'No finished games yet. Each game you finish is saved here.' }));
    list.forEach(function (e, i) {
      var n = normalize(e);
      var head = el('button', { type: 'button', class: 'k-hist-h' }, [
        el('span', { class: 'grow' }, [el('b', { text: n.winner ? n.winner + ' won' : factParts(n.summary)[0] || 'Finished' }), el('small', { text: fmtDate(n.date) })]),
        el('span', { class: 'k-hist-s', text: n.players.length > 1 && n.players.every(function (p) { return p.score != null; }) ? n.players.map(function (p) { return p.score; }).join('\u00a0– ').replace(/\u00a0– /g, '\u00a0–\u200b ') : '' }),
        el('span', { class: 'chev', html: icon('down') })
      ]);
      var item = el('div', { class: 'k-hist-i' + (i === 0 ? ' open' : '') }, [head]);
      var body = null;
      function toggle() {
        var open = item.classList.toggle('open');
        if (open && !body) { body = historyDetail(e, inList); item.appendChild(body); }
      }
      head.addEventListener('click', function () { sfx('tap'); toggle(); });
      if (i === 0) { body = historyDetail(e, inList); item.appendChild(body); }
      box.appendChild(item);
    });
    sheet({ title: o.title || ((game ? game.name : '') + ': past games'), node: box, actions: [{ label: 'Close', cls: 'btn-soft' }] });
  }

  // ── Cards & dice ──────────────────────────────────────────────────────────
  var SUIT = { s: '♠', h: '♥', d: '♦', c: '♣', '♠': '♠', '♥': '♥', '♦': '♦', '♣': '♣' };
  // The court cards and the jokers are drawn in the English pattern (Tim, 2026-11-15), the courts of a standard Bicycle
  // or Waddingtons deck: flat inks in bold black outlines, as the woodblock cards they come from were printed. The card
  // stays plain: the corner index, and the picture in a thin-lined box between the indexes. A court card's picture is
  // the figure from the crown to the chest with the same picture turned over below it, meeting at a line across the
  // middle, and the suit sign beside the head (kit.css), as a real double-ended card is. The pictures are
  // cards/<key>.webp (and cards/s/<key>.webp, cropped closer, for small cards), set by kit.css from the box's data-c, so
  // every card reuses the same few files; their prompts are scripts/cards/prompts.json. A deck's two jokers are two
  // printings of one drawing: suit 'b' is the black-ink one, anything else ('r', or a lone joker) the color one. The
  // joker's index is the word JOKER set down the corner.
  var COURT = { K: 'k', Q: 'q', J: 'j' }, SKEY = { '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' };
  function joker(suit, o) {
    o = o || {};
    var bw = suit === 'b' || suit === '♠' || suit === '♣' || suit === 'black';
    var n = el('div', { class: 'pcard jkr ' + (bw ? 'jk-bw' : 'jk-color') + (o.back ? ' back' : '') + (o.cls ? ' ' + o.cls : ''), 'data-r': 'JK', 'data-s': bw ? 'b' : 'r' });
    n.innerHTML = '<span class="ix">JOKER</span><span class="ix bot">JOKER</span><span class="face pic" data-c="' + (bw ? 'jkb' : 'jk') + '"><span>' + '★' + '</span><em></em></span>';
    n.setAttribute('aria-label', o.back ? 'Face-down card' : (o.aria || 'Joker'));
    return n;
  }
  function card(rank, suit, o) {
    if (rank === 'JK' || rank === 'Joker') return joker(suit, o);
    o = o || {};
    var st = SUIT[suit] || suit || '', red = st === '♥' || st === '♦';
    var r = rank === 'T' || rank === 10 ? '10' : String(rank), ct = COURT[r] && SKEY[st] ? COURT[r] + SKEY[st] : '';
    var c = el('div', { class: 'pcard' + (red ? ' red' : '') + (ct ? ' court' : '') + (o.back ? ' back' : '') + (o.cls ? ' ' + o.cls : ''), 'data-r': r, 'data-s': st });
    var corner = '<span class="ix">' + esc(r) + '<b>' + st + '</b></span><span class="ix bot">' + esc(r) + '<b>' + st + '</b></span>';
    var center = ct ? '<span class="face pic" data-s="' + st + '" data-c="' + ct + '"><span>' + r + '</span><em></em><em class="b"></em></span>'
      : /^[JQK]$/.test(r) ? '<span class="face" data-s="' + st + '"><span>' + r + '</span><i>' + st + '</i></span>' : '<span class="pip">' + st + '</span>';
    c.innerHTML = corner + center;
    c.setAttribute('aria-label', o.back ? 'Face-down card' : ({ A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' }[r] || r) + ' of ' + ({ '♠': 'spades', '♥': 'hearts', '♦': 'diamonds', '♣': 'clubs' }[st] || st));
    return c;
  }
  // Non-standard decks: Kit.cardFace({rank:'7', label:'Freeze', color:'#e5263f', solid:false, corner:true})
  function cardFace(o) {
    o = o || {};
    var c = el('div', { class: 'pcard custom' + (o.solid ? ' solid' : '') + (o.cls ? ' ' + o.cls : '') });
    if (o.color) c.style.setProperty('--ink', o.color);
    var r = o.rank == null ? '' : String(o.rank);
    c.innerHTML = (o.corner !== false && r ? '<span class="ix">' + esc(r) + '</span><span class="ix bot">' + esc(r) + '</span>' : '') +
      '<span class="big">' + (o.html || esc(o.center != null ? o.center : r)) + '</span>' + (o.label ? '<span class="lbl">' + esc(o.label) + '</span>' : '');
    c.setAttribute('aria-label', o.aria || ((o.label ? o.label + ' ' : '') + r));
    return c;
  }
  function die(v) {
    var d = el('button', { type: 'button', class: 'die', 'data-v': v || 1, 'aria-label': 'Die showing ' + (v || 1) });
    for (var i = 0; i < 9; i++) d.appendChild(doc.createElement('i'));
    return d;
  }


  // ── Pass-and-play hand-off ────────────────────────────────────────────────
  // Kit.handoff({name, color, what, msg, hold}) -> Promise
  // Covers the screen with "Pass to <name>". The player must press and HOLD
  // the button for 2 seconds (hold: ms) before the cover lifts and their
  // hidden cards/tiles show for their turn. Letting go early resets it.
  // Call it again before the next player's turn. The cover sits under the game
  // bar so the menu (Undo, New game) still works; opts.hint replaces the hint
  // text; Kit.handoff.close() removes an open cover without revealing.
  function handoff(o) {
    o = o || {};
    var HOLD = o.hold || 2000;
    return new Promise(function (resolve) {
      var c = o.color || 'var(--accent)';
      var R = 46, CIRC = 2 * Math.PI * R;
      var ring = '<svg viewBox="0 0 108 108" aria-hidden="true"><circle cx="54" cy="54" r="' + R + '" class="tr"/><circle cx="54" cy="54" r="' + R + '" class="pg" style="stroke-dasharray:' + CIRC + ';stroke-dashoffset:' + CIRC + '"/></svg>';
      var btn = el('button', { type: 'button', class: 'k-ho-btn', 'aria-label': 'Hold for 2 seconds to show your ' + (o.what || 'cards') }, [
        el('span', { class: 'k-ho-ring', html: ring }), el('span', { class: 'k-ho-ic', html: icon('eye') })
      ]);
      var HINT = o.hint || ('Hold for 2 seconds to see your ' + (o.what || 'cards'));
      var hint = el('div', { class: 'k-ho-hint', text: HINT });
      var cover = el('div', { class: 'k-ho', role: 'dialog', 'aria-modal': 'true', style: { '--ho': c } }, [
        el('div', { class: 'k-ho-in' }, [
          el('div', { class: 'k-ho-av', style: { '--c': c }, text: String(o.name || '?').charAt(0).toUpperCase() }),
          el('div', { class: 'k-ho-k', text: 'Pass to' }),
          el('h2', { text: o.name || 'the next player' }),
          o.msg ? el('p', { class: 'k-ho-msg', text: o.msg }) : null,
          btn, hint
        ])
      ]);
      var old = doc.querySelector('.k-ho'); if (old) old.remove();
      doc.body.appendChild(cover);
      cover.classList.add('show');
      var pg = cover.querySelector('.pg'), t0 = 0, raf = 0, done = false, lastTick = 0;
      function frame(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / HOLD);
        pg.style.strokeDashoffset = String(CIRC * (1 - p));
        var sec = Math.floor((t - t0) / 1000);
        if (sec > lastTick && p < 1) { lastTick = sec; haptic('tick'); sfx('tick'); }
        if (p >= 1) return finish();
        raf = requestAnimationFrame(frame);
      }
      function start(e) {
        if (done) return; e.preventDefault();
        try { btn.setPointerCapture(e.pointerId); } catch (er) {}
        btn.classList.add('holding'); hint.textContent = 'Keep holding…';
        t0 = 0; lastTick = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      }
      function stop() {
        if (done) return;
        cancelAnimationFrame(raf); btn.classList.remove('holding');
        pg.style.transition = 'stroke-dashoffset .25s'; pg.style.strokeDashoffset = String(CIRC);
        setTimeout(function () { pg.style.transition = ''; }, 260);
        hint.textContent = HINT;
      }
      function finish() {
        done = true; haptic('success'); sfx('pop');
        cover.classList.remove('show'); cover.classList.add('lift');
        setTimeout(function () { cover.remove(); resolve(); }, 320);
      }
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('lostpointercapture', function () { if (!done) stop(); });
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      // Keyboard: hold Space or Enter
      btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); });
      btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') stop(); });
    });
  }

  // ── Avatars ───────────────────────────────────────────────────────────────
  // Each person (by name, so "Tim" is the same Tim in every game) can have an avatar: their initial or a mark on a
  // colour, or a photo. Photos they've uploaded stay in their gallery to swap back to. Stored in fgh_avatars and
  // synced through the PIN (sync.js). Shown by Kit.avatar.el / .html wherever a player's avatar appears.
  var AV_KEY = 'fgh_avatars', AV_MAX = 8, AV_PX = 192;
  var AV_ICONS = ['star', 'heart', 'crown', 'sparkle', 'flame', 'moon', 'sun', 'paw', 'rocket', 'music', 'leaf', 'trophy', 'dice', 'cards', 'book', 'lightbulb',
    'bolt', 'cloud', 'coffee', 'compass', 'gem', 'feather', 'flag', 'flower', 'gamepad', 'ghost', 'globe', 'key', 'mountain', 'snowflake', 'smile', 'target', 'anchor',
    'umbrella', 'tree', 'fish', 'bird', 'bike', 'car', 'plane', 'pizza', 'cake', 'headphones', 'wand', 'palette', 'glasses', 'bug'];
  var AV_COLORS = ['#ffc83d', '#ff7a59', '#ff5d8f', '#b583ff', '#5b8cff', '#3cc8e8', '#3ddc97', '#9ad94a', '#f2f4f8', '#2a2440'];
  function avKey(n) { return String(n || '').trim().toLowerCase(); }
  // ── Arcade initials, per player ──
  // Yours live with your PIN (FGHSync); everyone else's in gn_ini {name: 'ABC'} (a synced setting); a linked
  // person's come from their own profile. A high score files under them without asking.
  function iniMap() { try { return JSON.parse(lsGet('gn_ini', '{}')) || {}; } catch (e) { return {}; } }
  function iniClean(v) { return String(v || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); }
  function isMe(n) { var me = avKey(lsGet('my_name', '')); return !!me && avKey(n) === me; }
  function iniOf(n) {
    n = String(n || '').trim(); if (!isPersonName(n)) return '';
    var k = avKey(n), v = '';
    if (isMe(n)) { try { v = window.FGHSync && FGHSync.isPin && FGHSync.isPin() && FGHSync.initials ? FGHSync.initials() : ''; } catch (e) {} }
    // someone linked: the initials on their own profile win
    if (!v) { try { var lh = JSON.parse(lsGet('fgh_link_hi', '{}')) || {}, lr = window.FGHSync && FGHSync.linkOf && FGHSync.linkOf(n); if (lr && lr.hs && lh[k] && iniClean(lh[k].ini).length >= 2) v = lh[k].ini; } catch (e) {} }
    if (!v) v = iniMap()[k] || '';
    v = iniClean(v); return v.length >= 2 ? v : '';
  }
  function iniSet(n, v) {
    n = String(n || '').trim(); v = iniClean(v); if (!isPersonName(n)) return '';
    var was = iniOf(n), m = iniMap(), k = avKey(n), viaPin = false;
    if (v) m[k] = v; else delete m[k];
    lsSet('gn_ini', JSON.stringify(m));
    if (isMe(n)) { try { if (window.FGHSync && FGHSync.isPin && FGHSync.isPin() && FGHSync.setInitials) { FGHSync.setInitials(v); viaPin = true; } } catch (e) {} }
    // their scores already on the boards move to the new initials (setInitials does that for yours)
    if (!viaPin && was && v && was !== v) { try { if (window.FGHSync && FGHSync.renameIni) FGHSync.renameIni(was, v, k); } catch (e) {} }
    try { if (window.FGHSync && FGHSync.tagOldScores) FGHSync.tagOldScores(); } catch (e) {}   // old scores under these initials may now be theirs
    return v;
  }
  // who's playing (the people seated at the last Kit.setup start, computer seats left out)
  var curPlayers = [];
  function avAll() { try { var v = JSON.parse(lsGet(AV_KEY, '{}')); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function avRec(name) { var r = avAll()[avKey(name)]; return r && r.cur ? r : null; }
  function avPut(name, rec) {
    var all = avAll(); rec.name = String(name).trim(); rec.at = Date.now(); all[avKey(name)] = rec;
    lsSet(AV_KEY, JSON.stringify(all));
    try { if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite(AV_KEY); } catch (e) {}
    try { if (window.FGHSync && FGHSync.linkPublish && avKey(lsGet('my_name', '')) === avKey(name)) FGHSync.linkPublish(); } catch (e) {}
    avRefresh();
  }
  // inner HTML of an avatar circle for this person, or null when they haven't set one
  function avHTML(name) {
    var r = avRec(name); if (!r) return null;
    var c = r.cur;
    if (c.k === 'photo') { var ph = (r.photos || []).filter(function (x) { return x.id === c.id; })[0]; return ph ? '<img class="av-img" src="' + ph.d + '" alt="">' : null; }
    if (c.k === 'icon') return icon(c.i);
    return esc(String(r.name || name).charAt(0).toUpperCase());
  }
  function avColor(name) { var r = avRec(name); return r && r.cur.k !== 'photo' ? r.cur.c || null : null; }
  // fill an avatar element for a person (keeps the fallback when they have none); it updates when they change it
  function avFill(node, name, fallback, color) {
    var h = avHTML(name), c = avColor(name);
    node.setAttribute('data-av', name || '');
    node._avFb = node._avFb || { html: fallback != null ? fallback : node.innerHTML, c: color || node.style.getPropertyValue('--c') };
    node.innerHTML = h || node._avFb.html;
    node.classList.toggle('av-photo', !!(h && h.indexOf('<img') === 0));
    var cc = c || node._avFb.c; if (cc) node.style.setProperty('--c', cc); node.style.color = cc && /^#/.test(String(cc).trim()) ? inkFor(cc) : '';
    return node;
  }
  function avEl(name, cls, color, fallback) {
    return avFill(el('span', { class: 'avatar' + (cls ? ' ' + cls : ''), style: color ? { '--c': color } : null }), name, fallback != null ? fallback : esc(String(name || '?').charAt(0).toUpperCase()), color);
  }
  // 'me' for the signed-in person, 'link' for someone linked to their own profile, else null
  function whoMark(n) {
    var k = avKey(n); if (!k) return null;
    var me = avKey(lsGet('my_name', '')) || (window.FGHSync && FGHSync.label ? avKey(FGHSync.label()) : '');
    if (me && k === me) return 'me';
    try { var r = window.FGHSync && FGHSync.linkOf && FGHSync.linkOf(k); if (r) return r.hs ? 'link' : 'wait'; } catch (e) {}
    return null;
  }
  // their avatar with a small tag for you / linked (plain avatar otherwise)
  function avMarked(n, color) {
    var m = whoMark(n), a = avEl(n, null, color);
    if (!m || m === 'wait') return a;
    return el('span', { class: 'seat-av', title: m === 'me' ? 'You' : 'Linked to ' + poss(n) + ' profile' }, [a, el('span', { class: 'seat-tag ' + m, html: icon(m === 'me' ? 'user' : 'link') })]);
  }
  function avRefresh() { Array.prototype.forEach.call(doc.querySelectorAll('[data-av]'), function (n) { if (n._avFb) avFill(n, n.getAttribute('data-av')); }); try { window.dispatchEvent(new CustomEvent('kit-avatar')); } catch (e) {} }
  window.addEventListener('storage', function (e) { if (e.key === AV_KEY) avRefresh(); });

  // Colour wheel: drag around the wheel for the colour (centre is pale, edge is full), the slider for how dark
  function hexOf(r, g, b) { return '#' + [r, g, b].map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function hsvHex(h, s, v) { var f = function (n) { var k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return hexOf(f(5) * 255, f(3) * 255, f(1) * 255); }
  function hexHsv(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return { h: 0, s: 0.8, v: 1 };
    var n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s: mx ? d / mx : 0, v: mx };
  }
  function colorWheel(start, done) {
    var hsv = hexHsv(start), S = 240, R = S / 2, s;
    var cv = el('canvas', { width: S * 2, height: S * 2, class: 'cw-wheel', 'aria-label': 'Color wheel' });
    var knob = el('span', { class: 'cw-knob' }), dark = el('input', { type: 'range', min: '15', max: '100', class: 'cw-dark', 'aria-label': 'Brightness' });
    var prev = el('span', { class: 'avatar xl cw-prev' }), hexT = el('b', { class: 'cw-hex' });
    function drawWheel() {
      var g = cv.getContext('2d'), c = S, img = g.createImageData(S * 2, S * 2), d = img.data;
      for (var y = 0; y < S * 2; y++) for (var x = 0; x < S * 2; x++) {
        var dx = x - c, dy = y - c, r = Math.sqrt(dx * dx + dy * dy) / c, i = (y * S * 2 + x) * 4;
        if (r > 1) { d[i + 3] = 0; continue; }
        var h = (Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360, hx = hsvHex(h, r, hsv.v), n = parseInt(hx.slice(1), 16);
        d[i] = n >> 16; d[i + 1] = (n >> 8) & 255; d[i + 2] = n & 255; d[i + 3] = r > 0.985 ? Math.round((1 - r) / 0.015 * 255) : 255;
      }
      g.putImageData(img, 0, 0);
    }
    function paintCw() {
      var hx = hsvHex(hsv.h, hsv.s, hsv.v), a = (hsv.h - 90) * Math.PI / 180;
      knob.style.left = (R + Math.cos(a) * hsv.s * R) + 'px'; knob.style.top = (R + Math.sin(a) * hsv.s * R) + 'px'; knob.style.background = hx;
      prev.style.setProperty('--c', hx); prev.style.color = inkFor(hx); prev.textContent = '';
      hexT.textContent = hx.toUpperCase();
      dark.style.setProperty('--hue', hsvHex(hsv.h, hsv.s, 1));
    }
    var wrap = el('div', { class: 'cw-box', style: { width: S + 'px', height: S + 'px' } }, [cv, knob]);
    function pick(e) {
      var b = wrap.getBoundingClientRect(), dx = e.clientX - b.left - R, dy = e.clientY - b.top - R;
      hsv.h = (Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360; hsv.s = Math.min(1, Math.sqrt(dx * dx + dy * dy) / R); paintCw();
    }
    var down = false;
    wrap.addEventListener('pointerdown', function (e) { down = true; try { wrap.setPointerCapture(e.pointerId); } catch (x) {} pick(e); e.preventDefault(); });
    wrap.addEventListener('pointermove', function (e) { if (down) pick(e); });
    wrap.addEventListener('pointerup', function () { down = false; haptic('light'); });
    wrap.addEventListener('pointercancel', function () { down = false; });
    dark.value = String(Math.round(Math.max(0.15, hsv.v) * 100));
    dark.addEventListener('input', function () { hsv.v = dark.value / 100; drawWheel(); paintCw(); });
    var node = el('div', { class: 'cw' }, [el('div', { class: 'cw-top' }, [prev, hexT]), wrap, dark]);
    drawWheel(); paintCw();
    s = sheet({ title: 'Any color', node: node, actions: [{ label: 'Use this color', primary: true, onClick: function () { done(hsvHex(hsv.h, hsv.s, hsv.v)); } }, { label: 'Cancel', cls: 'btn-ghost' }] });
  }

  // The avatar editor: a big preview, the marks and colours, and your photos (upload, or tap an old one)
  function avatarEdit(name, onDone) {
    name = String(name || '').trim(); if (!name) return;
    var lnk = window.FGHSync && FGHSync.linkOf ? FGHSync.linkOf(name) : null;
    if (lnk) return linkSheet(name, onDone);   // their avatar comes from their own profile
    var r0 = avRec(name), photos = (r0 && r0.photos || []).slice();
    var cur = r0 ? JSON.parse(JSON.stringify(r0.cur)) : { k: 'letter', c: AV_COLORS[0] };
    if (!cur.c) cur.c = AV_COLORS[0];
    var prev = el('span', { class: 'avatar xl' }), body = el('div', { class: 'av-ed' }), s;
    var file = el('input', { type: 'file', accept: 'image/*', style: { display: 'none' } });
    // crop a photo again: from its original when this device has it, otherwise from the saved circle (zoom in only)
    function recrop(p) {
      avOrig(p.id).then(function (b) {
        avCrop(b || p.d, function (d, at) {
          photos = photos.map(function (x) { return x.id === p.id ? Object.assign({}, x, { d: d, at: Date.now(), crop: b ? at : x.crop }) : x; });
          sfx('good'); paint();
        }, { again: true, init: b ? p.crop : null });
      });
    }
    prev.addEventListener('click', function () { var ph = cur.k === 'photo' && photos.filter(function (x) { return x.id === cur.id; })[0]; if (ph) recrop(ph); });
    function paint() {
      var ph = cur.k === 'photo' && photos.filter(function (x) { return x.id === cur.id; })[0];
      prev.innerHTML = ph ? '<img class="av-img" src="' + ph.d + '" alt="">' : cur.k === 'icon' ? icon(cur.i) : esc(name.charAt(0).toUpperCase());
      prev.classList.toggle('av-photo', !!ph); prev.style.setProperty('--c', cur.c); prev.style.color = ph ? '' : inkFor(cur.c);
      body.innerHTML = '';
      prev.classList.toggle('av-adj', !!ph); prev.setAttribute('role', ph ? 'button' : 'img'); prev.setAttribute('aria-label', ph ? 'Adjust this photo' : name);
      body.appendChild(el('div', { class: 'av-top' }, [prev, el('div', { class: 'av-who' }, [el('b', { text: name }), el('small', { text: ph ? 'Tap the picture to move or zoom it' : 'Shows wherever ' + name + ' plays' })])]));
      // photos
      body.appendChild(el('div', { class: 'label', text: 'Photos' }));
      var pr = el('div', { class: 'av-grid' });
      pr.appendChild(el('button', { type: 'button', class: 'av-tile av-up', 'aria-label': 'Upload a photo', html: icon('camera') + '<small>Upload</small>', onclick: function () { file.click(); } }));
      photos.forEach(function (p) {
        var on = cur.k === 'photo' && cur.id === p.id;
        var t = el('button', { type: 'button', class: 'av-tile' + (on ? ' on' : ''), 'aria-pressed': String(on), 'aria-label': 'Use this photo', html: '<img src="' + p.d + '" alt="">', onclick: function () { if (on) return recrop(p); cur = { k: 'photo', id: p.id, c: cur.c }; sfx('tap'); paint(); } });
        t.appendChild(el('span', { class: 'av-del', role: 'button', 'aria-label': 'Remove this photo', html: icon('close'), onclick: function (e) {
          e.stopPropagation();
          confirmSheet('Remove this photo from ' + poss(name) + ' photos?', { ok: 'Remove', danger: true }).then(function (ok) {
            if (!ok) return; photos = photos.filter(function (x) { return x.id !== p.id; }); avOrig(p.id, null); if (cur.k === 'photo' && cur.id === p.id) cur = { k: 'letter', c: cur.c }; paint();
          });
        } }));
        pr.appendChild(t);
      });
      body.appendChild(pr);
      // a mark: pick its colour first, then the mark
      body.appendChild(el('div', { class: 'label', text: 'Or a mark' }));
      var cr = el('div', { class: 'av-cols' });
      AV_COLORS.forEach(function (c) {
        cr.appendChild(el('button', { type: 'button', class: 'av-col' + (cur.c === c ? ' on' : ''), 'aria-label': 'Colour', style: { background: c }, onclick: function () { cur.c = c; if (cur.k === 'photo') cur = { k: 'letter', c: c }; sfx('tap'); paint(); } }));
      });
      // any colour: the rainbow dot opens a colour wheel
      var custom = AV_COLORS.indexOf(cur.c) < 0;
      cr.appendChild(el('button', { type: 'button', class: 'av-col av-rb' + (custom ? ' on' : ''), 'aria-label': 'Any color', style: custom ? { '--cc': cur.c } : null, onclick: function () {
        colorWheel(cur.c, function (c) { cur.c = c; if (cur.k === 'photo') cur = { k: 'letter', c: c }; sfx('tap'); paint(); });
      } }));
      body.appendChild(cr);
      var mr = el('div', { class: 'av-grid marks' });
      [{ k: 'letter' }].concat(AV_ICONS.map(function (i) { return { k: 'icon', i: i }; })).forEach(function (m) {
        var on = cur.k === m.k && (m.k === 'letter' || cur.i === m.i);
        mr.appendChild(el('button', { type: 'button', class: 'av-tile mk' + (on ? ' on' : ''), 'aria-pressed': String(on), 'aria-label': m.k === 'letter' ? 'Initial' : m.i,
          style: { '--c': cur.c, color: inkFor(cur.c) }, html: m.k === 'letter' ? '<b>' + esc(name.charAt(0).toUpperCase()) + '</b>' : icon(m.i),
          onclick: function () { cur = { k: m.k, i: m.i, c: cur.c }; sfx('tap'); paint(); } }));
      });
      body.appendChild(mr);
    }
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; file.value = ''; if (!f) return;
      avCrop(f, function (d, at, keep) {
        var p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), d: d, at: Date.now(), crop: at };
        if (keep) keep.then(function (b) { if (b) avOrig(p.id, b); });
        var gone = photos.slice(AV_MAX - 1); gone.forEach(function (x) { avOrig(x.id, null); });
        photos = [p].concat(photos).slice(0, AV_MAX); cur = { k: 'photo', id: p.id, c: cur.c }; sfx('good'); paint();
      }, { keep: true });
    });
    paint();
    s = sheet({ title: 'Avatar', node: el('div', null, [body, file]), actions: [
      { label: 'Save', primary: true, onClick: function () { avPut(name, { cur: cur, photos: photos }); toast('Avatar saved'); if (onDone) onDone(); } },
      { label: 'Cancel', cls: 'btn-ghost' }] });
  }

  // ── Player links (the engine is in sync.js) ──
  // Plain words for what went wrong talking to the cloud
  function linkErr(e) {
    var c = e && (e.code || ''), m = (e && e.message) || '';
    if (c === 'permission-denied' || /insufficient permissions/i.test(m)) return 'Profile sharing isn’t switched on yet. It starts working once this update is live.';
    if (c === 'unavailable' || navigator.onLine === false || /offline|network|^load /i.test(m)) return 'Couldn’t reach the cloud. Try again when you’re online.';
    return m || 'Something went wrong. Try again.';
  }
  function linksOn() { return !!(window.FGHSync && FGHSync.isPin && FGHSync.isPin() && FGHSync.linkAdd); }
  // Link a frequent player to their own profile (their share code), or see / undo the link
  function linkSheet(name, onDone, scanned) {
    var node = el('div', { class: 'lk' }), s;
    if (!linksOn()) {
      node.appendChild(el('p', { class: 'muted', text: 'Sign in with a PIN to link players. Linking lets ' + name + '’s avatar come from their own phone, and saves the games you play together to their history too.' }));
      s = sheet({ title: 'Link ' + name, node: node, actions: [{ label: 'OK', cls: 'btn-soft' }] }); return;
    }
    var r = FGHSync.linkOf(name);
    node.appendChild(el('div', { class: 'lk-top' }, [avEl(name, 'lg', 'var(--surface-3)'), el('div', null, [el('b', { text: name }),
      el('small', { class: r && !r.hs ? 'k-wait' : '', text: r ? (r.hs ? 'Linked to ' + (r.them || name) + '’s profile' : 'Waiting to accept') : 'Not linked yet' })])]));
    if (r && r.gone) {
      node.appendChild(el('p', { class: 'muted', text: 'That code doesn’t work anymore (' + name + ' made a new one). Unlink, then link again with their new code.' }));
      s = sheet({ title: name, node: node, actions: [{ label: 'Unlink ' + name, primary: true, onClick: function () { FGHSync.linkRemove(name); avRefresh(); if (onDone) onDone(); linkSheet(name, onDone); } }, { label: 'Close', cls: 'btn-ghost' }] });
      return;
    }
    if (r && !r.hs) {
      // still waiting: the request can be taken back
      s = sheet({ title: name, node: node, actions: [
        { label: 'Done', primary: true },
        { label: 'Cancel request', cls: 'btn-ghost', onClick: function () { FGHSync.linkCancel(name); sfx('tap'); toast('Request to ' + name + ' canceled'); avRefresh(); if (onDone) onDone(); } }] });
      return;
    }
    if (r) {
      node.appendChild(el('p', { class: 'muted', text: 'Their avatar comes from their own phone, and games you play with ' + name + ' are saved to their history too. They can remove any game that wasn’t them.' }));
      s = sheet({ title: name, node: node, actions: [
        { label: 'Done', primary: true },
        { label: 'Unlink ' + name, cls: 'btn-ghost', onClick: function () { setTimeout(function () { unlinkAsk(name, onDone); }, 320); } }] });
      return;
    }
    node.appendChild(el('p', { class: 'muted', text: 'Ask ' + name + ' for their profile code. On their phone: tap their avatar at the top of the home screen, then Share my profile. The games you’ve already played with ' + name + ' go to their history too, once they accept on their phone.' }));
    var inp = el('input', { class: 'input lk-code', maxlength: 7, placeholder: 'ABC123', 'data-osk': 'code', enterkeyhint: 'go', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false' });
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      node.appendChild(el('button', { type: 'button', class: 'btn btn-soft btn-block', html: icon('camera') + '<span>Scan their QR code</span>', onclick: function () {
        scanSheet(name, function (code) { inp.value = code; setTimeout(go, 200); });   // scanned: link straight away, in this sheet
      } }));
      node.appendChild(el('div', { class: 'lk-or', text: 'or type their code' }));
    }
    node.appendChild(inp);
    var msg = el('p', { class: 'lk-msg' }); node.appendChild(msg);
    function go() {
      msg.textContent = 'Checking…';
      FGHSync.linkAdd(name, inp.value).then(function (d) {
        s.close(); avRefresh(); if (onDone) onDone();
        setTimeout(function () { sentSheet(name, d.name); }, 330);
      }).catch(function (e) { msg.textContent = linkErr(e); sfx('bad'); });
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    s = sheet({ title: 'Link ' + name, node: node, actions: [{ label: 'Link', primary: true, keep: true, onClick: go }, { label: 'Cancel', cls: 'btn-ghost' }] });
    if (scanned) { inp.value = scanned; setTimeout(go, 350); }   // back from the scanner: link straight away
    else setTimeout(function () { inp.focus(); }, 300);
  }
  // They accepted your link: a small banner drops in from the top, on any screen (mid-game too), then slides away
  function acceptedBanner() {
    if (IN_SHEET) return;
    var names; try { names = JSON.parse(lsGet('fgh_link_acc', '[]')); } catch (e) { names = []; }
    if (!Array.isArray(names) || !names.length || !doc.body) return;
    try { localStorage.removeItem('fgh_link_acc'); } catch (e) {}
    var who = names.join(' and '), me = lsGet('my_name', '').trim() || 'You';
    var old = doc.querySelector('.k-note'); if (old) old.remove();
    var b = el('button', { type: 'button', class: 'k-note', role: 'status', 'aria-label': who + ' accepted, so you’re linked' }, [
      el('span', { class: 'k-note-pair' }, [avEl(me, null, '#3f86e0'), el('i', { html: icon('link') }), avEl(names[0], null, '#e2557f')]),
      el('span', { class: 'grow' }, [el('b', { text: who + ' accepted' }), el('small', { text: 'You’re linked' })]),
      el('span', { class: 'k-note-ok', html: icon('check') })
    ]);
    function hide() { b.classList.remove('show'); setTimeout(function () { b.remove(); }, 400); }
    b.addEventListener('click', hide);
    doc.body.appendChild(b);
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('show'); }); });
    setTimeout(function () { sfx('good'); haptic('success'); }, 200);
    setTimeout(hide, 5000);
    avRefresh();
  }
  window.addEventListener('fghlinks', function (e) { if (e.detail && e.detail.accepted && e.detail.accepted.length) acceptedBanner(); });
  // accepted while no page could show it (the app was closed): on the next page
  window.addEventListener('load', function () { setTimeout(acceptedBanner, 1200); });
  // The request went out: you and them with a dotted link between, waiting for their answer
  // (linked: you already are, so it opens on that)
  function sentSheet(name, them, linked) {
    var me = lsGet('my_name', '').trim() || 'You';
    var node = el('div', { class: 'lk lk-sent' }, [
      el('div', { class: 'lk-sent-pair' }, [
        avEl(me, 'lg', '#3f86e0'),
        el('span', { class: 'lk-sent-line' }, [el('i'), el('b', { html: icon('link') })]),
        el('span', { class: 'lk-sent-them' }, [avEl(name, 'lg', '#e2557f'), el('em', { text: '?' })])
      ]),
      el('p', { class: 'lk-sent-t', html: 'Asked <b>' + esc(name) + '</b> to link' }),
      el('p', { class: 'muted', text: 'Once they accept, you’re linked.' })
    ]);
    if (linked) { joined(); sheet({ title: 'Linked', node: node, actions: [{ label: 'Done', primary: true }] }); return; }
    sfx('good'); haptic('success');
    // they accept while this is open: the question mark turns into a check and the link closes
    function onLinks(e) {
      var lk = (e.detail && e.detail.accepted) || [];
      if (!lk.some(function (n) { return String(n).toLowerCase() === name.toLowerCase(); })) return;
      joined(); sfx('win'); haptic('success');
    }
    function joined() {
      node.classList.add('done');
      node.querySelector('.lk-sent-them em').innerHTML = icon('check');
      node.querySelector('.lk-sent-t').innerHTML = 'Linked with <b>' + esc(name) + '</b>';
      node.querySelector('.muted').textContent = 'You’re all set.';
      var h = node.closest('.k-sheet') && node.closest('.k-sheet').querySelector('h2'); if (h) h.textContent = 'Linked';
    }
    window.addEventListener('fghlinks', onLinks);
    // on a game page there's no live listener: look for their answer every 3 seconds while this is open
    var peek = setInterval(function () { if (document.visibilityState === 'visible' && FGHSync.linkPeek) FGHSync.linkPeek(); }, 3000);
    sheet({ title: 'Request sent', node: node, actions: [{ label: 'Done', primary: true }], onClose: function () { clearInterval(peek); window.removeEventListener('fghlinks', onLinks); } });
  }
  // ── Drag to reorder a list: a grip on each row; drag it and the row lifts and follows the finger, the others slide
  // out of its way, and it settles into the gap when let go. Near the top or bottom of a scrolling sheet the list
  // scrolls itself (faster nearer the edge). Arrow keys on the grip move it one place. rowSel picks the rows in box;
  // onMove(from, to) after the row has moved in the page. Returns a function that makes a grip for a row.
  var GRIP_SVG = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
  function dragGrip(box, rowSel, onMove, cls) {
    function all() { return Array.prototype.slice.call(box.querySelectorAll(rowSel)); }
    function place(from, t) {
      var rs = all(), r = rs[from];
      if (t === from || !r) return;
      var ref = rs[t]; ref.parentNode.insertBefore(r, t > from ? ref.nextSibling : ref);
      if (onMove) onMove(from, t);
    }
    return function () {
      var g = el('span', { class: cls || 'k-grip', role: 'button', tabindex: '0', 'aria-label': 'Move (drag, or use the arrow keys)', html: GRIP_SVG });
      var row = null, rows = null, i = 0, to = 0, on = false, mid = [], sc = null, st0 = 0, yc0 = 0, lastY = 0, raf = 0, stMax = 0;
      function rowOf() { var n = g; while (n && n.parentNode !== box && !(n.matches && n.matches(rowSel))) n = n.parentNode; return n; }
      g.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
      g.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault();
        var rs = all(), k = rs.indexOf(rowOf()), t = k + (e.key === 'ArrowUp' ? -1 : 1);
        if (k < 0 || t < 0 || t >= rs.length) return;
        place(k, t); sfx('tap'); g.focus();
      });
      function scroller() { for (var n = box.parentNode; n && n !== doc.body; n = n.parentNode) { var oy = getComputedStyle(n).overflowY; if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n; } return doc.scrollingElement; }
      function update() {
        // the row stays within the list, and takes the next place once it's past halfway to it
        var st = sc.scrollTop, dy = Math.max(mid[0] - mid[i], Math.min(mid[mid.length - 1] - mid[i], lastY + st - yc0)), c = mid[i] + dy, t = i;
        if (Math.abs(dy) > 4) box._dragged = true;
        while (t < rows.length - 1 && c > (mid[t] + mid[t + 1]) / 2) t++;
        while (t > 0 && c < (mid[t] + mid[t - 1]) / 2) t--;
        row.style.transform = 'translateY(' + dy + 'px) scale(1.02)';
        if (t !== to) { to = t; haptic('light'); sfx('tap'); }
        rows.forEach(function (r, j) { if (j === i) return; var sh = (j > i && j <= to) ? mid[j - 1] - mid[j] : (j < i && j >= to) ? mid[j + 1] - mid[j] : 0; r.style.transform = sh ? 'translateY(' + sh + 'px)' : ''; });
      }
      function tick() {
        raf = 0; if (!on) return;
        var r = sc === doc.scrollingElement ? { top: 0, bottom: innerHeight } : sc.getBoundingClientRect(), edge = 80, v = 0;
        if (lastY > r.bottom - edge) v = Math.min(1, (lastY - (r.bottom - edge)) / edge);
        else if (lastY < r.top + edge) v = -Math.min(1, ((r.top + edge) - lastY) / edge);
        if (v) { var b = sc.scrollTop; sc.scrollTop = Math.max(0, Math.min(stMax, b + v * 16)); if (sc.scrollTop !== b) update(); }   // (never past the list's own end)
        raf = requestAnimationFrame(tick);
      }
      g.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (x) {}
        row = rowOf(); rows = all(); if (!row || rows.indexOf(row) < 0) return;
        sc = scroller(); st0 = sc.scrollTop; stMax = sc.scrollHeight - sc.clientHeight; lastY = e.clientY; yc0 = e.clientY + st0;
        i = to = rows.indexOf(row); on = true; box._dragged = false;
        mid = rows.map(function (r) { var b = r.getBoundingClientRect(); return b.top + b.height / 2 + st0; });   // (in list coordinates, so scrolling doesn't throw them off)
        row.classList.add('drag'); box.classList.add('dragging'); haptic('light');
        if (!raf) raf = requestAnimationFrame(tick);
      });
      g.addEventListener('pointermove', function (e) { if (!on) return; lastY = e.clientY; update(); });
      function end() {
        if (!on) return; on = false; if (raf) { cancelAnimationFrame(raf); raf = 0; }
        rows.forEach(function (r) { r.style.transform = ''; }); row.classList.remove('drag'); box.classList.remove('dragging');
        if (to !== i) { place(i, to); sfx('pop'); }
        setTimeout(function () { box._dragged = false; }, 0);
      }
      g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
      return g;
    };
  }
  // ── Who's playing, while a game on one device is going on (Kit.seats): everyone in the order they sit, dragged into a
  // new order when they change seats, a cross to take someone out (and bring them back), and a row to add someone. A game using it keeps S.players and S.cur (the index of
  // whose turn it is), plus two marks of its own: p.w (this player has gone this round) and S.twice.
  //   open(S, {got, all, max, before(), add(name, color), moved(at), left(who, i, was), back(who, i, was), close()})  the sheet.
  //     (also min: the fewest who can be in; max can be a function; people: one person at least stays; title; stamp(): a
  //     count that goes up with every turn, for a game where got doesn't. S.cur -1: nobody's turn to keep.)
  //     before() runs just before anything changes (for undo); moved(at): at(i) is where the player who was i sits now;
  //     add puts them last in S.players. Taking someone out keeps them, with all they scored, in S.out as who = {p, i, ...}
  //     (left can keep more there); was = {up: it was their turn, round: a new round began}. back: they're in S.players[i]
  //     again, and was.up when nobody has had a turn meanwhile, so it's theirs again.
  //   turn(S, got, all, i)  after player i has had a turn: moves S.cur on and returns true when a new round starts.
  //     got(p) = turns they've had, all = turns in a game. It goes round the seats to the next one who hasn't gone this
  //     round, so nobody gains or loses a turn when seats change halfway through one. Someone behind (they joined late)
  //     takes two in a row until they catch up; someone one ahead sits a round out; a turn taken by someone who isn't up
  //     leaves the turn where it is.
  //   again(S, got, all)  whether the one who is up has a second turn to come after this one
  // (p.owe: turns a player has had without got() going up yet, like an extra Yahtzee whose box is still to be filled. They
  // count as turns had, so nobody is given them again, and never put anyone ahead)
  function seatHad(S, got) { return S.players.map(function (p) { return got(p) + (p.owe || 0); }); }
  function seatMid(c) { var up = c.slice().sort(function (a, b) { return a - b; }); return { mid: up[up.length >> 1], top: up[up.length - 1] }; }
  function seatLate(S, c, all, f) { var m = seatMid(c); return !S.twice && f < all && (f < m.mid || f < m.top - 1); }
  function seatAgain(S, got, all) { var c = S.players.map(got); c[S.cur]++; return seatLate(S, c, all, c[S.cur] + (S.players[S.cur].owe || 0)); }
  function seatTurn(S, got, all, i) {
    var ps = S.players, n = ps.length, c = ps.map(got), had = seatHad(S, got);
    ps[i].w = 1;
    if (i !== S.cur && c[S.cur] < all) return false;
    S.cur = i;
    if (seatLate(S, c, all, had[i])) { S.twice = true; return false; }
    S.twice = false;
    return seatNext(S, c, all, (i + 1) % n, seatMid(had).mid);
  }
  // the turn goes to the first from this seat on who hasn't gone this round; true when that starts a new round
  function seatNext(S, c, all, from, mid) {
    var ps = S.players, n = ps.length, k, j;
    for (k = 0; k < n; k++) { j = (from + k) % n; if (!ps[j].w && c[j] < all) { S.cur = j; return false; } }
    ps.forEach(function (p, q) { p.w = c[q] === mid + 1 ? 1 : 0; });
    for (k = 0; k < 2 * n; k++) { j = (from + k) % n; if (c[j] < all && (!ps[j].w || k >= n)) { S.cur = j; break; } }
    return true;
  }
  // (a game saved before the marks: whoever has had more turns than the one who is up has gone this round)
  function seatMarks(S, got) { S.players.forEach(function (p) { if (p.w == null) p.w = got(p) > got(S.players[S.cur]) ? 1 : 0; }); }
  function seatsSheet(S, o) {
    var box = el('div', { class: 'k-sit' });
    function sum() { return o.stamp ? o.stamp() : S.players.reduce(function (a, p) { return a + o.got(p) + (p.owe || 0); }, 0); }   // (turns had, by everyone in)
    function most() { return typeof o.max === 'function' ? o.max() : o.max; }
    function canGo(p) { return S.players.length > (o.min || 1) && (!o.people || p.cpu || S.players.filter(function (q) { return !q.cpu; }).length > 1); }
    var grip = dragGrip(box, '.k-sit-p', function (from, to) {
      o.before();
      var ps = S.players, was = ps.slice(), cur = ps[S.cur];
      ps.splice(to, 0, ps.splice(from, 1)[0]); S.cur = ps.indexOf(cur);
      o.moved(function (i) { return ps.indexOf(was[i]); });
      paint();
    }, 'k-sit-grip');
    function face(p) { return p.cpu ? el('span', { class: 'avatar', style: { '--c': p.color }, html: icon('bot') }) : avEl(p.name, null, p.color); }
    function takeOut(i) {
      o.before();
      var ps = S.players, up = i === S.cur, w = { p: ps[i], i: i, up: up }, cur = ps[S.cur], was = { up: up, round: false };
      ps.splice(i, 1); w.c = sum(); (S.out = S.out || []).push(w);
      if (up) { var c = ps.map(o.got); S.twice = false; S.cur = 0; if (ps.some(function (p) { return o.got(p) < o.all; })) was.round = seatNext(S, c, o.all, i % ps.length, seatMid(seatHad(S, o.got)).mid); w.r = was.round; }
      else S.cur = ps.indexOf(cur);
      o.left(w, i, was); sfx('whoosh'); haptic('light'); paint();
    }
    function bringBack(w) {
      o.before();
      var ps = S.players, i = Math.min(w.i, ps.length), cur = ps[S.cur], same = w.c === sum();
      S.out.splice(S.out.indexOf(w), 1); ps.splice(i, 0, w.p);
      if (!same) w.p.w = 0;   // (time has passed: they're in from here on, two turns at a time until they catch up)
      if (same && w.r) ps.forEach(function (p) { if (p !== w.p) p.w = 1; });   // (the round hadn't ended after all)
      if (same && w.up || o.got(cur) >= o.all) { S.cur = i; S.twice = false; } else S.cur = ps.indexOf(cur);
      o.back(w, i, { up: same && w.up, round: same && !!w.r }); sfx('good'); haptic('success'); paint();
    }
    function add(name) {
      var k = avKey(name), w = (S.out || []).filter(function (x) { return avKey(x.p.name) === k; })[0], c = 0;
      if (w) return bringBack(w);
      function used(x) { return S.players.concat((S.out || []).map(function (y) { return y.p; })).some(function (p) { return p.color === x; }); }
      while (c < 24 && used(playerColor(c))) c++;
      o.before(); o.add(name, playerColor(c)); sfx('good'); haptic('success'); paint();
    }
    function paint() {
      box.innerHTML = '';
      S.players.forEach(function (p, i) {
        box.appendChild(el('div', { class: 'k-sit-p' + (i === S.cur ? ' now' : ''), style: { '--c': p.color } }, [
          grip(), face(p), el('b', { text: p.name }),
          canGo(p) ? el('button', { type: 'button', class: 'k-sit-x', 'aria-label': 'Take ' + p.name + ' out', html: icon('close'), onclick: function () { takeOut(S.players.indexOf(p)); } }) : null]));
      });
      var room = S.players.length < most();
      if (room) box.appendChild(el('button', { type: 'button', class: 'k-sit-add', html: '<i>' + icon('plus') + '</i><b>Add a player</b>', onclick: function () {
        sfx('tap');
        pickName(add, { title: 'Who’s joining?', taken: S.players.map(function (p) { return p.name; }) });
      } }));
      if (room) (S.out || []).forEach(function (w) {   // (someone who left, a tap from coming back)
        box.appendChild(el('button', { type: 'button', class: 'k-sit-add out', style: { '--c': w.p.color }, 'aria-label': 'Bring ' + w.p.name + ' back', onclick: function () { bringBack(w); } }, [face(w.p), el('b', { text: w.p.name }), el('i', { html: icon('undo') })]));
      });
    }
    paint(); sfx('tap');
    return sheet({ title: o.title || 'Who’s playing', node: box, onClose: o.close });
  }
  // A table with cards dealt: nobody changes seats with a hand in front of them, so the same list makes a plan (S.plan,
  // kept with the game) and the next deal seats it.
  //   plan(S, {min, max, title, save(), close()})   the list, over the plan
  //   reseat(S, {cols(col), refs(ref), level(players), join(name, color, level)})   called just before a deal: seats the plan
  //     and returns {at: [where each player who was i sits now, or -1], late: [seats of the new], back: [seats of the returned]},
  //     or null with nothing to do. cols hands every array that has an entry a seat to col(holder, key, blank, id), blank
  //     a value or fn(returning, old array), id the same for the same array every time; refs hands every seat number kept to
  //     ref(holder, key) (someone who leaves is a number of -10 or less until they come back). S.players, S.dealer, S.me and
  //     S.out are done here; who leaves keeps their entries in S.out.
  //   strip(S, open)   who the next deal is for, a tap from the list (open(redraw))
  //   bar(fn | null)   the people in the game bar
  function seatList(S) { return S.plan ? S.plan.players : S.players; }
  function seatPlan(S, o) {
    var P = S.plan || { cur: -1,
      players: S.players.map(function (p, i) { return { name: p.name, color: p.color || playerColor(i), cpu: p.cpu, i: i }; }),
      out: (S.out || []).map(function (w, k) { return { p: { name: w.p.name, color: w.p.color, cpu: w.p.cpu, k: k }, i: w.i }; }) };
    function keep() {
      var same = P.players.length === S.players.length && P.players.every(function (p, i) { return p.i === i; });
      if (same) delete S.plan; else S.plan = P;
      o.save();
    }
    return seatsSheet(P, { got: function () { return 0; }, all: 1, min: o.min, max: o.max, people: true, title: o.title, before: function () {},
      moved: keep, left: keep, back: keep, add: function (name, color) { P.players.push({ name: name, color: color }); keep(); }, close: o.close });
  }
  function reseat(S, o) {
    var P = S.plan; if (!P) return null;
    delete S.plan;
    var was = S.players, out = S.out || [], list = P.players, hum = list.filter(function (p) { return !p.cpu; }), n = list.length, u = S.outN || 0;
    if (hum.length) { var h = list.indexOf(hum[0]); list = list.slice(h).concat(list.slice(0, h)); }   // (a person always has the first seat, never a robot; the order round the table is the same)
    was.forEach(function (p, i) { if (!p.color) p.color = playerColor(i); });
    function seatOf(f) { for (var j = 0; j < n; j++) if (f(list[j])) return j; return -1; }
    var at = was.map(function (p, i) { return seatOf(function (x) { return x.i === i; }); });
    var left = {}, backAt = {}, late = [], back = [], lvl = o.level(was.filter(function (p, i) { return at[i] >= 0; }).length ? was.filter(function (p, i) { return at[i] >= 0; }) : was);
    at.forEach(function (t, i) { if (t < 0) left[i] = { p: was[i], i: i, u: ++u, bag: {} }; });
    S.players = list.map(function (x, j) {
      if (x.i != null) return was[x.i];
      if (x.k != null) { backAt[-10 - out[x.k].u] = j; back.push(j); return out[x.k].p; }
      late.push(j); return o.join(x.name, x.color, lvl);
    });
    o.cols(function (c, k, blank, id) {
      var a = c[k]; if (!a) return;
      Object.keys(left).forEach(function (i) { left[i].bag[id] = a[i]; });
      c[k] = list.map(function (x) {
        if (x.i != null) return a[x.i];
        var bag = x.k != null && out[x.k].bag;
        return bag && id in bag ? bag[id] : typeof blank === 'function' ? blank(!!bag, a) : blank;
      });
    });
    if (o.refs) o.refs(function (c, k) {
      var v = c[k]; if (v == null) return;
      if (v >= 0) c[k] = at[v] >= 0 ? at[v] : left[v] ? -10 - left[v].u : -1;
      else if (backAt[v] != null) c[k] = backAt[v];
    });
    S.outN = u;
    S.out = out.filter(function (w, k) { return !list.some(function (x) { return x.k === k; }); }).concat(Object.keys(left).map(function (i) { return left[i]; }));
    // (the deal passes on from the last dealer as everyone sits now, or from the seat they left)
    var d = S.dealer, q;
    if (d >= 0) { if (at[d] >= 0) S.dealer = at[d]; else { for (q = 1; q < was.length && at[(d + q) % was.length] < 0; q++); q = at[(d + q) % was.length]; S.dealer = ((q < 0 ? 0 : q) + n - 1) % n; } }
    if (S.me != null) { var m = at[S.me]; S.me = m >= 0 && !S.players[m].cpu && hum.length > 1 ? m : seatOf(function (x) { return !x.cpu; }); if (S.me < 0) S.me = 0; }
    if (hum.length > 1 && S.mode === 'cpu') S.mode = 'local';
    return { at: at, late: late, back: back };
  }
  function seatStrip(S, open) {
    var b = el('button', { type: 'button', class: 'k-sit-strip', 'aria-label': 'Who’s playing', onclick: function () { open(paint); } });
    function paint() {
      b.innerHTML = '';
      seatList(S).forEach(function (p, i) { var c = p.color || playerColor(i); b.appendChild(el('span', { style: { '--c': c } }, [p.cpu ? el('span', { class: 'avatar sm', style: { '--c': c }, html: icon('bot') }) : avEl(p.name, 'sm', c), el('b', { text: p.name })])); });
      b.appendChild(el('i', { html: icon('users') }));
    }
    paint(); return b;
  }
  function seatBar(fn) {
    var b = gbarEl && gbarEl.querySelector('.k-who');
    if (!fn) { if (b) { b.remove(); requestAnimationFrame(fitBar); } return; }
    if (!gbarEl) return;
    if (!b) {
      b = el('button', { type: 'button', class: 'icon-btn k-who', 'aria-label': 'Who’s playing', html: icon('users'), onclick: function () { b._fn(); } });
      gbarEl.insertBefore(b, gbarEl.querySelector('.k-rules') || gbarEl.querySelector('.icon-btn:last-child')); requestAnimationFrame(fitBar);
    }
    b._fn = fn;
  }
  // ── Play time: how long the app is in use, per PIN, by day and hour ──
  // Counted while a page is on screen and someone has touched it (or a key or pad) in the last 5 minutes, so an iPad
  // left on a game doesn't run up time. Each device keeps its own record (gn_usage_<device>: {'YYYY-MM-DD': [seconds
  // in each of the 24 hours]}, 60 days) in the signed-in PIN's space; it syncs with the PIN, and the screen adds up
  // every device's record.
  var USE_DEV = (function () { var v = null; try { v = LS.getItem('fgh_usage_dev'); if (!v || !/^[a-z0-9]{6,12}$/.test(v)) { v = Math.random().toString(36).slice(2, 10); LS.setItem('fgh_usage_dev', v); } } catch (e) { v = 'here'; } return v; })();
  var USE_KEY = 'gn_usage_' + USE_DEV, useIn = Date.now(), usePend = {}, useNoted = 0;
  // and by game: gn_usegame_<device> {'YYYY-MM-DD': {game id: {hour: seconds}}, _n: {game id: name}} (names for games
  // that aren't in every device's catalog, like a console cartridge). Time on the home screen and menus has no game.
  var USE_GKEY = 'gn_usegame_' + USE_DEV, useGPend = {}, useNames = {}, useOver;
  function pageGame() { if (!/\/games\//.test(location.pathname)) return null; var g = findGameSafe(pageKey()); return g ? g.id : null; }
  // a page that holds several games (a console's cartridges) says which one is on: Kit.playing(id, name), or null for none
  function playing(id, name) { useOver = id === undefined ? undefined : id; if (id && name) useNames[id] = String(name).slice(0, 60); }
  function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (k) { doc.addEventListener(k, function () { useIn = Date.now(); }, { capture: true, passive: true }); });
  setInterval(function () {
    if (doc.visibilityState !== 'visible' || timerLocked) return;
    try { if (navigator.getGamepads && Array.prototype.some.call(navigator.getGamepads() || [], function (g) { return g && g.buttons && g.buttons.some(function (b) { return b.pressed; }); })) useIn = Date.now(); } catch (e) {}
    if (Date.now() - useIn > 300000) return;
    var d = new Date(), k = dayKey(d), h = d.getHours(), gid = useOver !== undefined ? useOver : pageGame();
    (usePend[k] = usePend[k] || {})[h] = (usePend[k][h] || 0) + 15;
    if (gid) { var gp = useGPend[k] || (useGPend[k] = {}), gg = gp[gid] || (gp[gid] = {}); gg[h] = (gg[h] || 0) + 15; }
  }, 15000);
  function useFlush(note) {
    var ks = Object.keys(usePend); if (!ks.length && !Object.keys(useGPend).length) return;
    var rec = {}; try { rec = JSON.parse(LS.getItem(USE_KEY) || '{}') || {}; } catch (e) {}
    ks.forEach(function (k) { var a = rec[k] || (rec[k] = new Array(24).fill(0)); Object.keys(usePend[k]).forEach(function (h) { a[h] = Math.min(3600, (a[h] || 0) + usePend[k][h]); }); });
    usePend = {};
    var keep = dayKey(new Date(Date.now() - 60 * 86400000)); Object.keys(rec).forEach(function (k) { if (k < keep) delete rec[k]; });
    try { LS.setItem(USE_KEY, JSON.stringify(rec)); } catch (e) {}
    var gs = Object.keys(useGPend);
    if (gs.length) {
      var gr = {}; try { gr = JSON.parse(LS.getItem(USE_GKEY) || '{}') || {}; } catch (e) {}
      gs.forEach(function (k) { var day = gr[k] || (gr[k] = {}); Object.keys(useGPend[k]).forEach(function (g) { var x = day[g] || (day[g] = {}); Object.keys(useGPend[k][g]).forEach(function (h) { x[h] = Math.min(3600, (x[h] || 0) + useGPend[k][g][h]); }); }); });
      Object.keys(gr).forEach(function (k) { if (k !== '_n' && k < keep) delete gr[k]; });
      var names = gr._n || {}; Object.keys(useNames).forEach(function (g) { names[g] = useNames[g]; }); if (Object.keys(names).length) gr._n = names;
      useGPend = {};
      try { LS.setItem(USE_GKEY, JSON.stringify(gr)); } catch (e) {}
    }
    if (note || Date.now() - useNoted > 300000) { useNoted = Date.now(); if (window.FGHSync && FGHSync.noteWrite) { FGHSync.noteWrite(USE_KEY); FGHSync.noteWrite(USE_GKEY); } }   // (to the account every few minutes, not every minute)
  }
  setInterval(function () { useFlush(false); }, 60000);
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') useFlush(true); });
  window.addEventListener('pagehide', function () { useFlush(true); });
  // every device's record for this PIN, added up: {day: [24 hours of seconds]}
  function usageAdd(out, r) { if (r && typeof r === 'object') Object.keys(r).forEach(function (d) { var a = out[d] || (out[d] = new Array(24).fill(0)); (Array.isArray(r[d]) ? r[d] : []).forEach(function (s, h) { a[h] += +s || 0; }); }); return out; }
  function usageAll() {
    useFlush(false);
    var out = {};
    for (var i = 0; i < LS.length; i++) {
      var k = LS.key(i); if (!k || k.indexOf('gn_usage_') !== 0) continue;
      var r = null; try { r = JSON.parse(LS.getItem(k)); } catch (e) {}
      usageAdd(out, r);
    }
    return out;
  }
  // by game: every device's record added up, {day: {game: [24 hours]}, _n: names}
  function gamesAdd(out, r) {
    if (!r || typeof r !== 'object') return out;
    Object.keys(r).forEach(function (d) {
      if (d === '_n') { Object.keys(r._n || {}).forEach(function (g) { out._n[g] = r._n[g]; }); return; }
      var day = out[d] || (out[d] = {});
      Object.keys(r[d] || {}).forEach(function (g) { var a = day[g] || (day[g] = new Array(24).fill(0)), x = r[d][g] || {}; Object.keys(x).forEach(function (h) { a[+h] = (a[+h] || 0) + (+x[h] || 0); }); });
    });
    return out;
  }
  function gamesAll() {
    useFlush(false);
    var out = { _n: {} };
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (!k || k.indexOf('gn_usegame_') !== 0) continue; var r = null; try { r = JSON.parse(LS.getItem(k)); } catch (e) {} gamesAdd(out, r); }
    return out;
  }
  function gamesOf(prefs) { var out = { _n: {} }; Object.keys(prefs || {}).forEach(function (k) { if (k.indexOf('gn_usegame_') !== 0 || !prefs[k]) return; var r = null; try { r = JSON.parse(prefs[k].v); } catch (e) {} gamesAdd(out, r); }); return out; }
  function gameIconOf(id) { var g = findGameSafe(id); try { if (g && window.GameIcon) return GameIcon(g.id); } catch (e) {} return icon(String(id).indexOf('cart-') === 0 ? 'console' : 'gamepad'); }
  function gameLabel(G, id) { var g = findGameSafe(id); return g ? g.name : (G && G._n && G._n[id]) || id; }
  // the games played over some days, most played first: [{id, s}]
  function gamesTop(G, keys) {
    var t = {}; keys.forEach(function (k) { var day = G[k] || {}; Object.keys(day).forEach(function (g) { t[g] = (t[g] || 0) + sumDay(day[g]); }); });
    return Object.keys(t).filter(function (g) { return t[g] > 0; }).map(function (g) { return { id: g, s: t[g] }; }).sort(function (a, b) { return b.s - a.s; });
  }
  // the same from an account's synced settings (a child's, for their parent)
  function usageOf(prefs) { var out = {}; Object.keys(prefs || {}).forEach(function (k) { if (k.indexOf('gn_usage_') !== 0 || !prefs[k]) return; var r = null; try { r = JSON.parse(prefs[k].v); } catch (e) {} usageAdd(out, r); }); return out; }
  function minsText(sec) { var m = Math.round(sec / 60); if (m < 1) return sec > 0 ? 'Under a minute' : 'None'; var h = Math.floor(m / 60); return h ? h + ' hr' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; }
  function sumDay(a) { return (a || []).reduce(function (x, y) { return x + y; }, 0); }
  function playToday() { var a = usageAll()[dayKey(new Date())]; return sumDay(a); }
  // The screen: today's total, the last 7 days as bars (tap one), that day hour by hour, and the games played that day
  // (or that week). Tap a game and the hours show just that game's time.
  function playTimeSheet(U, whose, G) {
    U = U && !U.type ? U : usageAll(); G = G || gamesAll();
    var days = [], i, today = new Date(); today.setHours(12, 0, 0, 0);
    for (i = 6; i >= 0; i--) { var d = new Date(today.getTime() - i * 86400000); days.push({ d: d, k: dayKey(d), s: sumDay(U[dayKey(d)]) }); }
    var sel = days.length - 1, max = Math.max(1800, Math.max.apply(null, days.map(function (x) { return x.s; })));
    var week = days.reduce(function (a, x) { return a + x.s; }, 0), active = days.filter(function (x) { return x.s > 0; }).length;
    var who = whose || (window.FGHSync && FGHSync.isPin && FGHSync.isPin() ? (lsGet('my_name', '') || 'This profile') : 'Guest on this device');
    var hero = el('div', { class: 'k-pt-hero' }, [el('small', { text: 'Today' }), el('b', { text: minsText(days[6].s) }),
      el('span', { text: 'This week ' + minsText(week) + (active ? ', about ' + minsText(week / active) + ' on each day you played' : '') })]);
    var bars = el('div', { class: 'k-pt-bars', role: 'tablist', 'aria-label': 'Last 7 days' }), hours = el('div', { class: 'k-pt-hours' }), dayT = el('div', { class: 'k-pt-day' }), tip = el('div', { class: 'k-pt-tip' });
    var span = 'day', pick = null, gHead = el('div', { class: 'k-pt-ghead' }), gList = el('div', { class: 'k-pt-games' });
    var seg = el('div', { class: 'k-pt-seg', role: 'tablist', 'aria-label': 'Games played' }, [['day', 'Day'], ['week', 'Week']].map(function (o) {
      return el('button', { type: 'button', role: 'tab', 'data-v': o[0], text: o[1], onclick: function () { span = o[0]; sfx('tap'); paintSel(); } });
    }));
    days.forEach(function (x, j) {
      var lbl = j === 6 ? 'Today' : x.d.toLocaleDateString([], { weekday: 'short' });
      var b = el('button', { type: 'button', class: 'k-pt-bar', role: 'tab', 'aria-label': lbl + ': ' + minsText(x.s), onclick: function () { sel = j; sfx('tap'); paintSel(); } }, [
        el('span', { class: 'v', text: x.s ? minsText(x.s).replace(' min', 'm').replace(' hr', 'h') : '' }),
        el('span', { class: 'col' }, [el('i', { style: { height: (x.s ? Math.max(4, x.s / max * 100) : 0) + '%' } })]),
        el('span', { class: 'd', text: lbl })]);
      bars.appendChild(b);
    });
    function dayName(j) { return j === 6 ? 'Today' : days[j].d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' }); }
    function paintHours() {
      var x = days[sel], a = pick ? ((G[x.k] || {})[pick] || new Array(24).fill(0)) : (U[x.k] || new Array(24).fill(0));
      dayT.innerHTML = '<b>' + esc(dayName(sel)) + (pick ? '<small>' + esc(gameLabel(G, pick)) + '</small>' : '') + '</b><span>' + esc(minsText(sumDay(a))) + '</span>';   // (the game picked on a line of its own under the day)
      hours.innerHTML = ''; tip.textContent = ''; hours.classList.toggle('game', !!pick);
      a.forEach(function (s, h) {
        var lv = s <= 0 ? 0 : s < 600 ? 1 : s < 1500 ? 2 : s < 2700 ? 3 : 4;   // shade by how much of that hour was played
        var lab = function (n) { return (n % 12 || 12) + (n < 12 ? ' AM' : ' PM'); };
        var c = el('button', { type: 'button', class: 'k-pt-h l' + lv, 'aria-label': lab(h) + ': ' + minsText(s), onclick: function () { Array.prototype.forEach.call(hours.children, function (y) { y.classList.remove('pick'); }); c.classList.add('pick'); tip.textContent = minsText(s) + ' between ' + lab(h) + ' and ' + lab((h + 1) % 24); } });
        hours.appendChild(c);
      });
    }
    function paintGames() {
      Array.prototype.forEach.call(seg.children, function (b) { var on = b.getAttribute('data-v') === span; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      var keys = span === 'week' ? days.map(function (x) { return x.k; }) : [days[sel].k];
      var total = span === 'week' ? week : days[sel].s, top = gamesTop(G, keys), inGames = top.reduce(function (a, x) { return a + x.s; }, 0);
      gHead.textContent = span === 'week' ? 'Last 7 days' : dayName(sel);
      gList.innerHTML = '';
      if (!top.length) { gList.appendChild(el('p', { class: 'muted k-pt-none', text: total ? 'No games played, just the home screen and menus.' : 'Nothing played.' })); return; }
      var big = top[0].s;
      top.forEach(function (x) {
        var on = pick === x.id;
        gList.appendChild(el('button', { type: 'button', class: 'k-pt-g' + (on ? ' on' : '') + (pick && !on ? ' dim' : ''), 'aria-pressed': String(on), onclick: function () { pick = on ? null : x.id; sfx('tap'); haptic('light'); paintGames(); paintHours(); } }, [
          el('span', { class: 'gic', html: gameIconOf(x.id) }),
          el('span', { class: 'grow' }, [el('b', { text: gameLabel(G, x.id) }), el('span', { class: 'k-pt-gbar' }, [el('i', { style: { width: Math.max(3, x.s / big * 100) + '%' } })])]),
          el('span', { class: 'k-pt-gt', text: minsText(x.s) })]));
      });
      var rest = total - inGames;
      if (rest >= 60) gList.appendChild(el('div', { class: 'k-pt-g rest' }, [el('span', { class: 'gic', html: icon('home') }), el('span', { class: 'grow' }, [el('b', { text: 'Home screen and menus' })]), el('span', { class: 'k-pt-gt', text: minsText(rest) })]));
    }
    function paintSel() {
      Array.prototype.forEach.call(bars.children, function (b, j) { b.classList.toggle('on', j === sel); b.setAttribute('aria-selected', String(j === sel)); });
      paintHours(); paintGames();
    }
    paintSel();
    var node = el('div', { class: 'k-pt' }, [
      el('p', { class: 'k-pt-who', text: who + '’s play time is counted while the games are open and in use.' }), hero,
      el('div', { class: 'label k-sec', text: 'Last 7 days' }), bars,
      el('div', { class: 'label k-sec', text: 'Time of day' }), dayT, hours,
      el('div', { class: 'k-pt-axis' }, ['12 AM', '6 AM', '12 PM', '6 PM', '12 AM'].map(function (t) { return el('span', { text: t }); })), tip,
      el('div', { class: 'k-pt-gtop' }, [el('div', { class: 'label k-sec', text: 'Games' }), seg]), gHead, gList]);
    sheet({ title: 'Play time', node: node, actions: [{ label: 'Done', cls: 'btn-soft' }] });
  }
  // ── Game timer: a countdown set in Preferences that ends gaming for this PIN ──
  // gn_timer {end, lock, mins} belongs to the PIN (or guest) and syncs like a setting, so it carries on on every device
  // that PIN signs in on (picked up when a page opens). Nothing shows until the last two minutes: then
  // a small countdown sits in the game's top bar (or a slim pill at the top of the screen where there's no bar), out
  // of the game's way. At zero: a chime and "Time's up". With lock on, there's a minute's grace to finish up, then a
  // screen over everything says game time is over; holding Unlock for 15 seconds ends the timer.
  var TIMER = 'gn_timer', timerLocked = false, tmEl = null, tmLock = null, tmLast = null, tmT = 0;
  // the timer used to belong to the device: hand one that's set to whoever is signed in now
  try { [['fgh_timer', TIMER], ['fgh_timer_lock', 'gn_timer_lock'], ['fgh_timer_custom', 'gn_timer_custom']].forEach(function (m) { var v = LS.getItem(m[0]); if (v != null) { if (LS.getItem(m[1]) == null) lsSet(m[1], v); LS.removeItem(m[0]); } }); } catch (e) {}
  // A parent's timer (pc.timer, see sync.js) comes first: the child can't change or stop it, and its lock stays until a
  // parent lifts it (from their own device, or their PIN typed here). "Cut off" locks at once, with no minute's grace.
  function timerGet() {
    var p = pcGet(), pt = p && p.timer;
    if (pt && pt.end && String(pt.start || pt.end) !== lsGet('fgh_pc_ok', '') && (pt.lock || Date.now() - pt.end < 60000)) {
      var o = { pc: 1, by: pt.by || pcNames(p) }; for (var k in pt) if (k !== 'by') o[k] = pt[k]; return o;
    }
    try { var t = JSON.parse(LS.getItem(TIMER) || 'null'); return t && t.end ? t : null; } catch (e) { return null; }
  }
  function timerSet(t) { try { if (t) LS.setItem(TIMER, JSON.stringify(t)); else LS.removeItem(TIMER); } catch (e) {} if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite(TIMER); timerTick(); }
  function clockText(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + x).slice(-2); }
  function timerChip(text, cls) {
    var host = gbarEl;
    if (tmEl && host && !host.contains(tmEl)) { tmEl.remove(); tmEl = null; }   // the page's bar arrived after the pill: move into it
    if (!tmEl) {
      tmEl = el('div', { class: 'k-timer', role: 'timer', 'aria-live': 'polite' });
      if (host) { var at = host.querySelector('.icon-btn'); host.insertBefore(tmEl, at); } else { tmEl.classList.add('float'); doc.body.appendChild(tmEl); }
    }
    tmEl.className = 'k-timer' + (host ? '' : ' float') + (cls ? ' ' + cls : '');
    tmEl.innerHTML = icon('clock') + '<b>' + esc(text) + '</b>';
  }
  function timerChipOff() { if (tmEl) { tmEl.remove(); tmEl = null; } }
  // A parent's PIN, typed on a lock screen: four digits and it checks itself (wrong: a shake, and try again)
  function parentPin(onOk) {
    var btn = el('button', { type: 'button', class: 'k-lock-hold', html: icon('shield') + '<span>Parent PIN</span>' });
    var dots = el('div', { class: 'k-pin-dots', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i'), el('i')]);
    var inp = el('input', { class: 'k-pin-in', type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: '4', autocomplete: 'off', 'aria-label': 'Parent PIN' });
    var msg = el('small', { class: 'k-pin-msg' }), pad = el('label', { class: 'k-pin', hidden: true }, [dots, inp, msg]);
    function show() { Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i < inp.value.length); }); }
    btn.onclick = function () { btn.hidden = true; pad.hidden = false; inp.focus(); sfx('tap'); };
    inp.addEventListener('input', function () {
      inp.value = inp.value.replace(/\D/g, '').slice(0, 4); show(); msg.textContent = '';
      if (inp.value.length < 4 || !window.FGHSync || !FGHSync.parents) return;
      inp.disabled = true; msg.textContent = 'Checking…';
      FGHSync.parents.unlock(inp.value).then(function (ok) {
        inp.disabled = false;
        if (ok) { haptic('success'); sfx('good'); onOk(); return; }
        haptic('error'); sfx('bad'); inp.value = ''; show(); msg.textContent = 'That’s not a parent’s PIN';
        pad.classList.remove('shake'); void pad.offsetWidth; pad.classList.add('shake'); inp.focus();
      });
    });
    return el('div', { class: 'k-lock-pp' }, [btn, pad]);
  }
  // A screen over everything (the game timer's lock, a game a parent turned off): nothing underneath can be tapped,
  // typed into or scrolled; only its own controls (foot) work
  function lockScreen(ic, title, text, foot, label) {
    var n = el('div', { class: 'k-lock', role: 'dialog', 'aria-modal': 'true', 'aria-label': label || title }, [
      el('div', { class: 'k-lock-in' }, [el('span', { class: 'k-lock-ic', html: icon(ic) }), el('h2', { text: title }), el('p', { text: text }), foot])]);
    ['pointerdown', 'click', 'touchstart', 'keydown', 'wheel'].forEach(function (k) { n.addEventListener(k, function (e) { if (!foot.contains(e.target)) { e.stopPropagation(); if (k !== 'touchstart' && k !== 'pointerdown') e.preventDefault(); } }, { capture: true, passive: false }); });
    doc.body.appendChild(n);
    try { doc.activeElement && doc.activeElement.blur && doc.activeElement.blur(); } catch (e) {}
    return n;
  }
  function timerLockOn(t) {
    var pc = !!(t && t.pc), sig = pc ? 'pc' + (t.cut ? 'c' : '') : 'own';
    if (tmLock && tmLock._sig === sig) return;
    if (tmLock) { tmLock.remove(); tmLock = null; }
    timerLocked = true;
    var foot;
    if (pc) foot = parentPin(function () { timerLockOff(); toast('Unlocked'); timerTick(); });
    else {
      // a long hold (15 seconds, counting down on the button) so it's a decision, not a tap
      var HOLD = 15000, hold = el('button', { type: 'button', class: 'k-lock-hold', html: '<i></i><span>Hold to unlock</span>' }), lab = hold.querySelector('span'), ht = 0, hi = 0;
      var down = function (e) {
        e.preventDefault(); hold.classList.add('on'); var t0 = Date.now();
        ht = setTimeout(function () { haptic('success'); timerSet(null); }, HOLD);
        hi = setInterval(function () { lab.textContent = 'Keep holding for ' + Math.max(1, Math.ceil((HOLD - (Date.now() - t0)) / 1000)) + ' seconds'; }, 200);
        lab.textContent = 'Keep holding for 15 seconds';
      };
      var up = function () { hold.classList.remove('on'); clearTimeout(ht); clearInterval(hi); lab.textContent = 'Hold to unlock'; };
      hold.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (k) { hold.addEventListener(k, up); });
      foot = hold;
    }
    tmLock = lockScreen(pc && t.cut ? 'lock' : 'moon', pc && t.cut ? 'Games are off for now' : 'Game time’s over',
      pc ? (t.cut ? t.by + ' turned games off.' : t.by + '’s timer is up. Time to put the games away.') : 'Time to put the games away for now.', foot, 'Game time is over');
    tmLock._sig = sig;
    try { window.dispatchEvent(new Event('kit:locked')); } catch (e) {}
  }
  function timerLockOff() { timerLocked = false; if (tmLock) { tmLock.remove(); tmLock = null; } }
  function timerTick() {
    clearTimeout(tmT);
    if (IN_SHEET) return;
    var t = timerGet();
    if (!t) { timerChipOff(); timerLockOff(); tmLast = null; return; }
    var left = t.end - Date.now(), grace = t.cut ? 0 : 60000;
    if (left > 120000) { timerChipOff(); timerLockOff(); tmLast = null; }   // (more time added: warn again near the new end)
    else if (left > 0) {
      timerLockOff();
      timerChip(clockText(left), left <= 30000 ? 'low' : '');
      if (tmLast !== 'two') { tmLast = 'two'; sfx('tick'); haptic('light'); toast('2 minutes of game time left'); }
    } else if (t.lock && left > -grace) {
      timerLockOff();
      timerChip('Finish up ' + clockText(left + grace), 'grace');
      if (tmLast !== 'grace') { tmLast = 'grace'; sfx('turn'); haptic('medium'); toast('Time’s up: one more minute to finish up'); }
    } else if (t.lock) { timerChipOff(); if (!tmLock) { sfx('turn'); haptic('medium'); } timerLockOn(t); }
    else {
      timerLockOff();
      timerChip('Time’s up', 'up');
      if (tmLast !== 'up') { tmLast = 'up'; sfx('turn'); haptic('medium'); toast('Time’s up'); }
      if (left < -60000) { if (!t.pc) timerSet(null); else timerTick(); return; }   // the reminder clears itself after a minute
    }
    tmT = setTimeout(timerTick, left > 130000 ? Math.min(30000, left - 120000) : 500);
  }
  doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'visible') timerTick(); });
  // locked: no keys reach the game (the lock screen's own PIN box still takes them)
  doc.addEventListener('keydown', function (e) { if ((timerLocked || blockEl) && !(e.target && e.target.closest && e.target.closest('.k-lock'))) { e.stopPropagation(); e.preventDefault(); } }, true);
  window.addEventListener('storage', function (e) { if (e.key === TIMER || e.key === 'fgh_pc') { timerTick(); blockCheck(); } });   // set or stopped in another tab
  doc.addEventListener('fghsync:updated', timerTick);   // set, changed or stopped on another device
  // A game (or its whole section) a parent turned off: its page is covered, with the way back home
  var blockEl = null;
  function blockCheck() {
    if (IN_SHEET) return;
    if (!/\/games\//.test(location.pathname)) return;
    var g = findGameSafe(pageKey()), off = g && !gameOn(g);
    if (!off) { if (blockEl) { blockEl.remove(); blockEl = null; } return; }
    if (blockEl) return;
    var p = pcGet(), whole = p && p.cats.indexOf(g.cat) >= 0;
    blockEl = lockScreen('lock', g.name + ' is off', pcNames(p) + ' turned ' + (whole ? 'off ' + (catName(g.cat) || 'these games') : 'this game off') + '.',
      el('button', { type: 'button', class: 'btn btn-primary', html: icon('home') + '<span>Back to games</span>', onclick: function () { location.href = rootPath() + 'index.html'; } }));
    try { window.dispatchEvent(new Event('kit:locked')); } catch (e) {}
  }
  // A parent set a timer on this child's account: a banner drops in on whatever screen is up, once per timer on each
  // device, and it goes in Notifications (so does turning games off, which the lock screen shows). Set while the app was closed: on the next page,
  // if it's still running.
  function pcTimerNews() {
    if (IN_SHEET) return;
    var p = pcGet(), t = p && p.timer; if (!t || !t.end || !doc.body) return;
    var id = String(t.start || t.end);
    if (lsGet('gn_pct_seen_dev', '') === id) return;
    try { LS.setItem('gn_pct_seen_dev', id); } catch (e) {}
    if (lsGet('fgh_pc_ok', '') === id) return;   // (already lifted here with a parent's PIN)
    var by = t.by || pcNames(p) || 'A parent', now = Date.now();
    if (window.FGHSync && FGHSync.inboxAdd) FGHSync.inboxAdd({ id: 'pct:' + id, k: 'pct', name: by, mins: t.mins || 0, cut: !!t.cut, at: t.start || now });
    if (t.cut || t.end <= now) return;   // (games off: the lock screen already says so)
    var left = Math.max(1, Math.ceil((t.end - now) / 1000));
    var title = by + ' set a game timer', sub = minsText(left) + ' to play, until ' + new Date(t.end).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    var old = doc.querySelector('.k-note'); if (old) old.remove();
    var b = el('button', { type: 'button', class: 'k-note k-pcban', role: 'status', 'aria-label': title + '. ' + sub }, [
      el('span', { class: 'k-pcban-ic', html: icon('clock') }),
      el('span', { class: 'grow' }, [el('b', { text: title }), el('small', { text: sub })])
    ]);
    function hide() { b.classList.remove('show'); setTimeout(function () { b.remove(); }, 400); }
    b.addEventListener('click', hide);
    doc.body.appendChild(b);
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('show'); }); });
    setTimeout(function () { sfx('pop'); haptic('success'); }, 200);
    setTimeout(hide, 6500);
  }
  // a parent changed something: it takes effect right away (and the home screen redraws)
  doc.addEventListener('fghpc', function () { tmLast = null; timerTick(); blockCheck(); try { window.dispatchEvent(new Event('kit:cats')); } catch (e) {} setTimeout(pcTimerNews, 300); });
  window.addEventListener('load', function () { setTimeout(pcTimerNews, 1400); });
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', blockCheck); else setTimeout(blockCheck, 0);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', timerTick); else setTimeout(timerTick, 0);
  // Preferences: pick how long (a preset, or Custom: a dial you spin, a full turn an hour); while it runs, a ring that
  // empties as the time goes, how long is left and when it ends, more time, or stop
  // api (a parent setting a child's timer): {get, set, lock, setLock, by, note, cut}; without it, your own timer
  function timerPanel(api) {
    api = api || { get: timerGet, set: timerSet, lock: function () { return lsGet('gn_timer_lock', '1') === '1'; }, setLock: function (v) { lsSet('gn_timer_lock', v ? '1' : '0'); } };
    var box = el('div', { class: 'k-tmr' }), iv = 0, NS = 'http://www.w3.org/2000/svg';
    function lockPref() { return api.lock(); }
    function durText(m) { var h = Math.floor(m / 60), x = m % 60; return h ? h + ' hr' + (x ? ' ' + x + ' min' : '') : x + ' min'; }
    function endsAt(ms) { return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
    function start(mins, end) { end = end || Date.now() + mins * 60000; var t = { end: end, start: Date.now(), lock: lockPref(), mins: mins }; if (api.by) t.by = api.by; api.set(t); sfx('good'); haptic('light'); paint(); }
    function svgEl(tag, at) { var n = doc.createElementNS(NS, tag); for (var a in at) n.setAttribute(a, at[a]); return n; }
    // a ring: track, the filled arc, optional tick marks (every 5 minutes, longer each quarter hour)
    function ring(size, ticks) {
      var c = size / 2, r = c - 14, sv = svgEl('svg', { viewBox: '0 0 ' + size + ' ' + size, class: 'k-ring', 'aria-hidden': 'true' });
      sv.appendChild(svgEl('circle', { cx: c, cy: c, r: r, class: 'k-ring-track' }));
      if (ticks) for (var i = 0; i < 60; i += 5) { var a = i / 60 * 2 * Math.PI, l = i % 15 === 0 ? 9 : 5; sv.appendChild(svgEl('line', { x1: c + Math.sin(a) * (r - 13), y1: c - Math.cos(a) * (r - 13), x2: c + Math.sin(a) * (r - 13 - l), y2: c - Math.cos(a) * (r - 13 - l), class: 'k-ring-tick' + (i % 15 ? '' : ' q') })); }
      var arc = svgEl('circle', { cx: c, cy: c, r: r, class: 'k-ring-arc', transform: 'rotate(-90 ' + c + ' ' + c + ')', 'stroke-dasharray': (2 * Math.PI * r).toFixed(1), 'stroke-dashoffset': (2 * Math.PI * r).toFixed(1) });
      sv.appendChild(arc);
      return { svg: sv, c: c, r: r, set: function (f) { var L = 2 * Math.PI * r; arc.setAttribute('stroke-dashoffset', (L * (1 - Math.max(0, Math.min(1, f)))).toFixed(1)); } };
    }
    function lockRow(t) {
      var lockOn = t ? !!t.lock : lockPref();
      var b = el('button', { type: 'button', class: 'k-tmr-lock', role: 'switch', 'aria-checked': String(lockOn) }, [
        el('span', { class: 'ic', html: icon('lock') }),
        el('span', { class: 'grow' }, [el('b', { text: 'Lock games when time’s up' }), el('small', { text: lockOn ? 'A minute to finish up, then games close' : 'Just a reminder when time’s up' })]), el('i', { class: 'sw' })]);
      b.onclick = function () { var x = api.get(), v = !(x ? x.lock : lockPref()); api.setLock(v); if (x) { x.lock = v; api.set(x); } sfx('tap'); haptic('light'); paint(); };
      return b;
    }
    // Custom: drag round the dial (clockwise adds time, a full turn is an hour, up to 10 hours, in 5-minute steps)
    function dialPanel() {
      var cm = Math.max(5, Math.min(600, Number(lsGet('gn_timer_custom', '25')) || 25));
      var R = ring(240, true), knob = svgEl('circle', { r: 13, class: 'k-dial-knob' }), hrs = el('div', { class: 'k-dial-hrs' });
      R.svg.appendChild(knob);
      var big = el('b', { class: 'k-dial-n' }), sub = el('small', { class: 'k-dial-end' });
      var dial = el('div', { class: 'k-dial', role: 'slider', tabindex: '0', 'aria-label': 'Game time', 'aria-valuemin': '5', 'aria-valuemax': '600' }, [R.svg, el('div', { class: 'k-dial-mid' }, [big, sub, hrs])]);
      function show() {
        var f = (cm % 60) / 60, a = f * 2 * Math.PI;
        R.set(cm >= 60 && f === 0 ? 1 : f);
        knob.setAttribute('cx', (R.c + Math.sin(a) * R.r).toFixed(1)); knob.setAttribute('cy', (R.c - Math.cos(a) * R.r).toFixed(1));
        big.textContent = durText(cm); sub.textContent = 'Ends at ' + endsAt(Date.now() + cm * 60000);
        hrs.innerHTML = ''; for (var i = 0; i < Math.min(10, Math.floor(cm / 60)); i++) hrs.appendChild(el('i'));   // a dot for each full hour
        dial.setAttribute('aria-valuenow', String(cm)); dial.setAttribute('aria-valuetext', durText(cm));
      }
      var on = false, lastA = 0, acc = 0;
      function ang(e) { var b = R.svg.getBoundingClientRect(); return Math.atan2(e.clientX - (b.left + b.width / 2), -(e.clientY - (b.top + b.height / 2))); }
      dial.addEventListener('pointerdown', function (e) { e.preventDefault(); try { dial.setPointerCapture(e.pointerId); } catch (x) {} on = true; lastA = ang(e); acc = cm; dial.classList.add('on'); });
      dial.addEventListener('pointermove', function (e) {
        if (!on) return;
        var a = ang(e), d = a - lastA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; lastA = a;
        acc = Math.max(5, Math.min(600, acc + d / (2 * Math.PI) * 60));
        var n = Math.round(acc / 5) * 5; if (n < 5) n = 5;
        if (n !== cm) { cm = n; show(); sfx('tick', 0.3); if (cm % 15 === 0) haptic('light'); }
      });
      function up() { if (!on) return; on = false; dial.classList.remove('on'); acc = cm; }
      dial.addEventListener('pointerup', up); dial.addEventListener('pointercancel', up);
      dial.addEventListener('keydown', function (e) { var d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 5 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -5 : 0; if (!d) return; e.preventDefault(); cm = Math.max(5, Math.min(600, cm + d)); show(); });
      show();
      var at = el('input', { type: 'time', class: 'k-tmr-at', 'aria-label': 'Or until this time' });
      var go = el('button', { type: 'button', class: 'btn btn-primary btn-block', text: 'Start', onclick: function () {
        if (at.value) {   // until a time: today, or tomorrow if that time has already gone by
          var hm = at.value.split(':'), d = new Date(); d.setHours(+hm[0], +hm[1], 0, 0); if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
          start(Math.round((d.getTime() - Date.now()) / 60000), d.getTime());
        } else { lsSet('gn_timer_custom', String(cm)); start(cm); }
      } });
      at.addEventListener('input', function () { dial.classList.toggle('dim', !!at.value); go.textContent = at.value ? 'Play until ' + endsAt((function () { var hm = at.value.split(':'), d = new Date(); d.setHours(+hm[0], +hm[1], 0, 0); if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1); return d.getTime(); })()) : 'Start'; });
      return el('div', { class: 'k-tmr-cust' }, [dial, el('p', { class: 'k-dial-hint', text: 'Spin the dial: a full turn is an hour' }), el('label', { class: 'k-tmr-or' }, [el('span', { text: 'or until' }), at]), go]);
    }
    function paint() {
      clearInterval(iv); box.innerHTML = '';
      var t = api.get(), mine = t && t.pc && !api.by;   // (a parent's timer, seen by the child: look, don't touch)
      if (!t) {
        var cust = null, picks = el('div', { class: 'k-tmr-picks' });
        [[15, '15', 'min'], [30, '30', 'min'], [45, '45', 'min'], [60, '1', 'hour'], [90, '1½', 'hours'], [120, '2', 'hours']].forEach(function (p) {
          picks.appendChild(el('button', { type: 'button', class: 'k-tmr-pick', 'aria-label': p[1] + ' ' + p[2], onclick: function () { start(p[0]); } }, [el('b', { text: p[1] }), el('small', { text: p[2] })]));
        });
        var cb = el('button', { type: 'button', class: 'k-tmr-pick cust', 'aria-expanded': 'false', onclick: function () {
          var open = !cust; if (cust) { cust.remove(); cust = null; } else { cust = dialPanel(); picks.parentNode.insertBefore(cust, picks.nextSibling); }
          cb.classList.toggle('on', open); cb.setAttribute('aria-expanded', String(open)); sfx('tap');
        } }, [el('span', { html: icon('clock') }), el('small', { text: 'Custom' })]);
        picks.appendChild(cb);
        box.appendChild(el('p', { class: 'k-tmr-note', text: api.note || (window.FGHSync && FGHSync.isPin && FGHSync.isPin() ? 'A countdown for your game time, on every device you sign in on.' : 'A countdown for game time on this device.') + ' It shows up in the last two minutes.' }));
        box.appendChild(picks);
      } else {
        var R = ring(150, false), left = el('b', { class: 'k-tmr-left' }), cap = el('small'), when = el('p', { class: 'k-tmr-when' });
        var total = t.start ? t.end - t.start : (t.mins || 60) * 60000, locked = t.lock && t.end - Date.now() <= -(t.cut ? 0 : 60000);
        var stop = el('button', { type: 'button', class: 'btn ' + (locked && api.by ? 'btn-primary' : 'btn-ghost'), html: locked && api.by ? icon('lock') + '<span>Unlock</span>' : 'Stop timer', onclick: function () { api.set(null); sfx('tap'); paint(); } });
        var run = el('div', { class: 'k-tmr-run' + (locked ? ' locked' : '') }, [
          el('div', { class: 'k-tmr-face' }, [R.svg, el('div', { class: 'k-tmr-mid' }, [left, cap])]),
          el('div', { class: 'k-tmr-side' }, [when,
            mine ? el('p', { class: 'k-tmr-by', html: icon('shield') + '<span>' + esc(t.by) + (t.cut ? ' turned games off' : ' set this timer') + '</span>' }) : el('div', { class: 'k-tmr-btns' }, [
              t.cut ? null : el('button', { type: 'button', class: 'btn btn-soft', html: icon('plus') + '<span>15 min</span>', onclick: function () { var x = api.get(); if (!x) return; var add = 15 * 60000; x.end = Math.max(x.end, Date.now()) + add; total += add; api.set(x); sfx('tap'); haptic('light'); paint(); } }),
              stop])])]);
        var upd = function () {
          var x = api.get(); if (!x) { paint(); return; }
          var ms = x.end - Date.now(), tot = x.start ? x.end - x.start : total;
          R.set(ms / tot); run.classList.toggle('low', ms <= 120000);
          left.textContent = x.cut ? 'Off' : ms > 0 ? clockText(ms) : '0:00'; cap.textContent = x.cut ? 'games locked' : ms > 0 ? 'left' : x.lock && ms <= -60000 ? 'locked' : 'time’s up';
          when.innerHTML = x.cut ? 'Cut off at <b>' + esc(endsAt(x.end)) + '</b>' : (ms > 0 ? 'Ends at <b>' : 'Ended at <b>') + esc(endsAt(x.end)) + '</b>';
        };
        upd(); iv = setInterval(function () { if (!box.isConnected) { clearInterval(iv); return; } upd(); }, 1000);
        box.appendChild(run);
      }
      if (!mine && !api.by && !(t && t.cut)) box.appendChild(lockRow(t));   // (a parent's timer always ends play: no switch)
      // a parent can also stop games right now, with no countdown and no minute's grace
      if (api.cut && !(t && t.cut)) box.appendChild(el('button', { type: 'button', class: 'btn btn-danger btn-block k-tmr-cut', html: icon('lock') + '<span>Cut off now</span>', onclick: function () { api.cut(); sfx('bad'); haptic('medium'); paint(); } }));
    }
    paint();
    return box;
  }
  // ── Game defaults: each game's own setup, set ahead of time ──
  // The list (profile menu) opens a game's page with ?defaults=1: its normal setup screen, saving instead of
  // starting (see EDIT_DEFAULTS at the top). The choices land in gn_setup_<id>, the same place a game remembers
  // its last setup, with a short summary (sum) for the list. SETUP_PAGES: the pages that call Kit.setup.
  var SETUP_PAGES = ['applestoapples', 'arrowjam', 'asteroids', 'axisallies-score', 'axisallies', 'baccarat', 'backgammon', 'boardwalk', 'battleship', 'bingo', 'blackjack', 'boggle', 'breakout', 'bridge', 'candymatch', 'carmen', 'centipede', 'checkers', 'chess', 'xiangqi', 'chinesecheckers', 'codebreaker', 'connectfour', 'conversation', 'craps', 'crazytower', 'cribbage', 'crossyroad', 'cubehopper', 'dealornodeal', 'dominoes', 'dotsboxes', 'euchre-ai', 'euchre', 'farkle', 'five-crowns', 'fivecrownss-ai', 'flappybird', 'flip7-ai', 'flip7', 'galaga', 'goblindefenders', 'gin-rummy-ai', 'junglehunt', 'gin-rummy', 'go', 'hangman', 'hearts-ai', 'hearts', 'horserace', 'hotdogstand', 'invaders', 'jokerrun', 'lorcana-play', 'lorcana', 'lrc', 'madlibs', 'mahjong', 'mahjong4', 'mancala', 'marbles', 'marblesolitaire', 'mathpuzzles', 'mazes', 'mysteries', 'oregon', 'logicgrid', 'truthlies', 'ciphers', 'riddles', 'memorymatch', 'minesweeper', 'minigolf', 'othello', 'lines-of-action', 'pacman', 'paddleball', 'paigow', 'peggle', 'phase10-ai', 'phase10', 'pinball', 'pinochle', 'plinko', 'poker', 'pokersquares', 'pressyourluck', 'riddlestories', 'rook-ai', 'rook', 'roulette', 'sandlot', 'scorecard', 'scrabble', 'shellgame', 'slidepuzzle', 'slots', 'snake', 'solitaire', 'spades-ai', 'spades', 'sudoku', 'tetris', 'mindmeld', 'monopoly', 'tetrinet', 'donkeykong', 'threecardpoker', 'tictactoe', 'trivia', 'wheeloffortune', 'willycrash', 'wizard-ai', 'wizard', 'wordscramble', 'wordsearch', 'wouldyourather', 'yahtzee-score', 'yahtzee', 'gofish', 'spanishone', 'war', 'canasta', 'crazy8s', 'waxpack', 'shogi', 'abalone', 'twixt', 'blokus', 'entropy', 'boku', 'kamisado', 'pacru', 'continuo', 'wisecrackers', 'weighoff'];
  function setupPageOf(g) {
    if (g.play && SETUP_PAGES.indexOf(g.play) >= 0) return g.play;
    if (g.score && SETUP_PAGES.indexOf(g.score) >= 0) return g.score;
    return SETUP_PAGES.indexOf(g.id) >= 0 ? g.id : null;
  }
  // The one person playing. Set when the setup starts a game; a game resumed from a save (a page reload, Keep
  // playing) never went through the setup, so the last setup's one person stands in, or a high score in a
  // resumed game asks for initials every time (Tim, 2026-12-14: Peggle asked after every level).
  function curPlayer() {
    if (curPlayers.length) return curPlayers.length === 1 ? curPlayers[0] : '';
    var s = setupSaved(game ? game.id : pageKey()), n = s && s.names && String(s.names[0] || '').trim();
    return s && n && isPersonName(n) && (s.count === 1 || s.mode === 'cpu' || s.mode === 'solo') ? n : '';
  }
  function setupSaved(id) { try { return JSON.parse(lsGet('gn_setup_' + id, 'null')); } catch (e) { return null; } }
  function rootPath() { return /\/games\//.test(location.pathname) ? '../' : ''; }
  function defaultsSheet(part, focus, openId) {
    var list = (typeof GAMES !== 'undefined' ? GAMES : []).filter(function (g) { return !g.hidden && setupPageOf(g); });
    // Home screen sections: move them up and down; Favorites always stays first
    var ord = el('div', { class: 'k-ord' });
    // drag a section by its grip into the order you like (the same feel as the Daily puzzles list)
    var ordGrip = dragGrip(ord, '.k-ord-sec:not(.fav)', function () {
      lsSet('gn_cat_order', JSON.stringify(Array.prototype.map.call(ord.querySelectorAll('.k-ord-sec:not(.fav)'), function (r) { return r.getAttribute('data-id'); })));
      try { window.dispatchEvent(new Event('kit:cats')); } catch (e) {}
      paintOrd();
    }, 'k-ord-grip');
    var openCat = {};   // sections whose game list is open
    if (openId) openCat[openId] = 1;
    function catsChanged() { try { window.dispatchEvent(new Event('kit:cats')); } catch (e) {} }
    // A to Z: the mark that puts a section (or Favorites) back in alphabetical order; it is there only while the
    // section is in an order of its own
    var AZ_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4v15.5M3.5 16.5l3 3 3-3"/><path d="M12.5 10.5 15 4l2.5 6.5M13.3 8.5h3.4"/><path d="M12.8 13.5h4.6l-4.6 6h4.6"/></svg>';
    var popStar = null, sheetOpen = false;
    // a sheet for one section (or Favorites) keeps its A to Z in the sheet's top right corner, across from its title,
    // so it is in view however long the list is (under the list it was pushed off the foot of the sheet)
    var azSlot = focus ? el('div', { class: 'k-ord-azslot' }) : null;
    function ids(gs) { return gs.map(function (g) { return g.id; }).join(); }
    // what changed glides there: every row keeps its key (s: a section, g: a game in a section, f: a favorite), so after
    // a redraw each slides from where it was; a game just starred flies from its row in the section into Favorites
    function paintOrd() {
      var before = {};
      if (sheetOpen) Array.prototype.forEach.call(ord.querySelectorAll('[data-k]'), function (n) { before[n.getAttribute('data-k')] = n.getBoundingClientRect(); });
      draw();
      if (!sheetOpen) { sheetOpen = true; return; }
      Array.prototype.forEach.call(ord.querySelectorAll('[data-k]'), function (n) {
        var k = n.getAttribute('data-k'), r0 = before[k], r1 = n.getBoundingClientRect();
        if (!r0 && k.charAt(0) === 'f') { var gid = k.slice(2); for (var kk in before) if (kk.charAt(0) === 'g' && kk.split(':')[2] === gid) { r0 = before[kk]; break; } }
        if (!n.animate) return;
        if (r0) {
          var dx = r0.left - r1.left, dy = r0.top - r1.top;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) n.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1)' });
        } else n.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      });
    }
    function starBtn(g, onUnstar) {
      var fav = isFavG(g);
      var b = el('button', { type: 'button', class: 'k-ord-star' + (fav ? ' on' : '') + (popStar === g.id ? ' pop' : ''), 'aria-pressed': String(fav), 'aria-label': fav ? 'Take ' + g.name + ' out of Favorites' : 'Add ' + g.name + ' to Favorites', html: icon('star'), onclick: function () {
        if (onUnstar && fav) { onUnstar(); return; }
        var now = toggleFavG(g); popStar = now ? g.id : null; sfx(now ? 'pop' : 'tap'); haptic(now ? 'medium' : 'light'); paintOrd(); catsChanged();
      } });
      return b;
    }
    // (an open section always has its A to Z mark: faint while the games are already A to Z, lit once they are in an
    // order of their own, Tim 2026-11-17)
    function azBtn(on, label, done) {
      return el('button', { type: 'button', class: 'k-ord-b k-ord-az' + (done ? ' done' : ''), 'aria-label': done ? label.replace(/^Put (.*) in A to Z order$/, '$1 are in A to Z order') : label, 'aria-disabled': done ? 'true' : null, html: AZ_SVG,
        onclick: function () { if (done) return; sfx('tap'); haptic('light'); on(); } });
    }
    function draw() {
      ord.innerHTML = '';
      if (azSlot) {
        azSlot.innerHTML = '';
        var fgz = focus === 'fav' ? favGames().filter(function (g) { return !g.cart; }) : null;
        var gz = focus !== 'fav' ? sortCat(focus, (typeof GAMES !== 'undefined' ? GAMES : []).filter(function (g) { return g.cat === focus && !g.hidden && !g.cart; })) : null;
        if (fgz && fgz.length > 1 && ids(fgz) !== ids(fgz.slice().sort(byName))) azSlot.appendChild(azBtn(function () { setFavOrder(fgz.slice().sort(byName)); catsChanged(); paintOrd(); }, 'Put your favorites in A to Z order'));
        if (gz && gz.length > 1 && ids(gz) !== ids(gz.slice().sort(byName))) azSlot.appendChild(azBtn(function () { setCatOrder(focus, null); catsChanged(); paintOrd(); }, 'Put ' + catName(focus) + ' in A to Z order'));
      }
      var allGames = typeof GAMES !== 'undefined' ? GAMES : [];
      // ── Favorites: always first; open it to arrange them, or take one out with its star ──
      if (!focus || focus === 'fav') {
        var fg = favGames().filter(function (g) { return !g.cart; }), fOpen = focus === 'fav' || !!openCat.fav;
        var fRow = el('div', { class: 'k-ord-row fixed', 'data-k': 's:fav' });
        var fSec = el('div', { class: 'k-ord-sec fav' }, [fRow]);
        var fDisc = fg.length && focus !== 'fav' ? el('button', { type: 'button', class: 'k-ord-b k-ord-open' + (fOpen ? ' up' : ''), 'aria-expanded': String(fOpen), 'aria-label': (fOpen ? 'Hide' : 'Show') + ' your favorites', html: icon('down'), onclick: function () { openCat.fav = !openCat.fav; sfx('tap'); paintOrd(); } }) : null;
        var fCustom = fg.length > 1 && ids(fg) !== ids(fg.slice().sort(byName));
        var fAz = fOpen && fg.length > 1 && !focus ? azBtn(function () { setFavOrder(fg.slice().sort(byName)); catsChanged(); paintOrd(); }, 'Put your favorites in A to Z order', !fCustom) : null;
        [el('span', { class: 'ic star', html: icon('star') }), el('span', { class: 'grow' }, [el('b', { text: 'Favorites' }), el('small', { text: 'Always first' })]), fAz, fg.length && !fAz ? el('span', { class: 'k-ord-n', text: String(fg.length) }) : null, fDisc].forEach(function (x) { if (x) fRow.appendChild(x); });
        // (the Favorites sheet is titled Favorites already, so it has no heading row: its A to Z sits under the list)
        if (focus === 'fav') fSec.removeChild(fRow);
        ord.appendChild(fSec);
        if (fOpen && fg.length) {
          var fl = el('div', { class: 'k-ord-games' });
          var fGrip = dragGrip(fl, '.k-ord-row.gm', function () {
            var byId = {}; fg.forEach(function (g) { byId[g.id] = g; });
            setFavOrder(Array.prototype.map.call(fl.querySelectorAll('.k-ord-row.gm'), function (r) { return byId[r.getAttribute('data-id')]; }).filter(Boolean));
            catsChanged(); paintOrd();
          }, 'k-ord-grip');
          fg.forEach(function (g) {
            var r = el('div', { class: 'k-ord-row gm mv', 'data-id': g.id, 'data-k': 'f:' + g.id });
            // taking a favorite out: its row folds away, then the list closes up
            var st = starBtn(g, function () {
              sfx('tap'); haptic('light');
              var h = r.getBoundingClientRect().height, done = function () { toggleFavG(g); popStar = null; paintOrd(); catsChanged(); };
              if (r.animate) r.animate([{ opacity: 1, height: h + 'px' }, { opacity: 0, height: '0px', marginTop: '-4px', transform: 'scale(.94)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = done; else done();
            });
            [fGrip(), el('span', { class: 'ic gic', html: window.GameIcon && GameIcon.solo ? GameIcon.solo(g.id) : icon('star') }), el('span', { class: 'grow' }, [el('b', { text: g.name })]), st].forEach(function (x) { r.appendChild(x); });
            fl.appendChild(r);
          });
          fSec.appendChild(fl);
        }
        if (focus === 'fav' && !fg.length) ord.appendChild(el('p', { class: 'muted', style: { margin: '6px 4px' }, text: 'A star on any game puts it here.' }));
        if (focus === 'fav') return;
      }
      var cs = catsOrdered().filter(function (c) { return !focus || c.id === focus; });
      if (focus) openCat[focus] = 1;
      cs.forEach(function (c) {
        // the switch shows or hides the whole section on the home screen (the row dims when it's off)
        var on = catOn(c.id), pcOff = pcCatOff(c.id), row = el('div', { class: 'k-ord-row mv' + (on ? '' : ' off'), 'data-k': 's:' + c.id });
        var sec = el('div', { class: 'k-ord-sec', 'data-id': c.id }, [row]);
        var sw = pcOff ? el('span', { class: 'k-ord-pc', role: 'img', 'aria-label': 'Turned off by ' + pcNames(), html: icon('lock') }) : el('button', { type: 'button', class: 'k-ord-sw', role: 'switch', 'aria-checked': String(on), 'aria-label': 'Show ' + c.name + ' on the home screen', html: '<i class="sw"></i>', onclick: function () {
          var off = catsOff(), k = off.indexOf(c.id);
          if (k >= 0) off.splice(k, 1); else off.push(c.id);
          lsSet('gn_cat_off', JSON.stringify(off)); sfx('tap'); haptic('light'); paintOrd(); catsChanged();
        } });
        // the section's games, in the section's own order: each with a grip, its star and its switch (console
        // cartridges are managed on their shelf, so they stay out)
        var games = sortCat(c.id, allGames.filter(function (g) { return g.cat === c.id && !g.hidden && !g.cart; }));
        var nOff = games.filter(function (g) { return !gameOn(g); }).length;
        var small = !on ? (pcOff ? 'Turned off by ' + pcNames() : 'Hidden from the home screen') : nOff ? nOff + ' of ' + games.length + ' games hidden' : '';
        var open = !!openCat[c.id];
        var disc = games.length && !focus ? el('button', { type: 'button', class: 'k-ord-b k-ord-open' + (open ? ' up' : ''), 'aria-expanded': String(open), 'aria-label': (open ? 'Hide' : 'Show') + ' the games in ' + c.name, html: icon('down'), onclick: function () {
          openCat[c.id] = !openCat[c.id]; sfx('tap'); paintOrd();
        } }) : null;
        ord.appendChild(sec);
        var custom = games.length > 1 && ids(games) !== ids(games.slice().sort(byName));
        var az = open && games.length > 1 && !focus ? azBtn(function () { setCatOrder(c.id, null); catsChanged(); paintOrd(); }, 'Put ' + c.name + ' in A to Z order', !custom) : null;
        [focus ? null : ordGrip(), el('span', { class: 'ic', html: icon(c.id) }), el('span', { class: 'grow' }, [el('b', { text: focus ? 'Show this section' : c.name })].concat(small ? [el('small', { text: small })] : [])), az, disc, sw].forEach(function (x) { if (x) row.appendChild(x); });
        if (!open) return;
        var list = el('div', { class: 'k-ord-games' });
        var gGrip = dragGrip(list, '.k-ord-row.gm', function () {
          setCatOrder(c.id, Array.prototype.map.call(list.querySelectorAll('.k-ord-row.gm'), function (r) { return r.getAttribute('data-id'); }));
          catsChanged(); paintOrd();
        }, 'k-ord-grip');
        games.forEach(function (g) {
          var gOn = !gameOff(g.id), pcG = pcGet() && (pcGet().games || []).indexOf(g.id) >= 0;
          var gsw = pcG ? el('span', { class: 'k-ord-pc', role: 'img', 'aria-label': 'Turned off by ' + pcNames(), html: icon('lock') }) : el('button', { type: 'button', class: 'k-ord-sw', role: 'switch', 'aria-checked': String(gOn), 'aria-label': 'Show ' + g.name + ' on the home screen', html: '<i class="sw"></i>', onclick: function () {
            var off = gamesOff(), k = off.indexOf(g.id);
            if (k >= 0) off.splice(k, 1); else off.push(g.id);
            lsSet('gn_games_off', JSON.stringify(off)); sfx('tap'); haptic('light'); paintOrd(); catsChanged();
          } });
          list.appendChild(el('div', { class: 'k-ord-row gm mv' + (gOn && !pcG ? '' : ' off'), 'data-id': g.id, 'data-k': 'g:' + c.id + ':' + g.id }, [
            games.length > 1 ? gGrip() : null,
            el('span', { class: 'ic gic', html: window.GameIcon && GameIcon.solo ? GameIcon.solo(g.id) : icon(c.id) }),
            el('span', { class: 'grow' }, [el('b', { text: g.name })].concat(pcG ? [el('small', { text: 'Turned off by ' + pcNames() })] : !gOn ? [el('small', { text: 'Hidden from the home screen' })] : [])),
            starBtn(g), gsw].filter(Boolean)));
        });
        if (games.length > 1 && !pcOff) list.appendChild(el('div', { class: 'k-ord-all' }, [
          el('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: nOff === games.length ? 'Show all' : 'Hide all', onclick: function () {
            var off = gamesOff().filter(function (id) { return !games.some(function (g) { return g.id === id; }); });
            if (nOff !== games.length) games.forEach(function (g) { off.push(g.id); });
            lsSet('gn_games_off', JSON.stringify(off)); sfx('tap'); haptic('light'); paintOrd(); catsChanged();
          } })]));
        sec.appendChild(list);
      });
      if (!focus && lsGet('gn_cat_order', '') && lsGet('gn_cat_order', '') !== '[]') ord.appendChild(el('button', { type: 'button', class: 'btn btn-ghost btn-block k-ord-reset', text: 'Back to the usual order', onclick: function () {
        lsSet('gn_cat_order', '[]'); sfx('tap'); paintOrd(); try { window.dispatchEvent(new Event('kit:cats')); } catch (e) {}
      } }));
    }
    paintOrd();
    var q = el('input', { class: 'input', type: 'search', placeholder: 'Find a game', autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Find a game' });
    var box = el('div', { class: 'k-list k-defs' });
    function paint() {
      var t = q.value.trim().toLowerCase(); box.innerHTML = '';
      var cats = catsOrdered(); if (!cats.length) cats = [{ id: null, name: '' }];
      cats.forEach(function (c) {
        var gs = list.filter(function (g) { return (c.id == null || g.cat === c.id) && (!t || g.name.toLowerCase().indexOf(t) >= 0); });
        if (!gs.length) return;
        if (c.name) box.appendChild(el('div', { class: 'label k-sec', text: c.name }));
        gs.forEach(function (g) {
          var sv = setupSaved(g.id), sum = sv && sv.sum ? sv.sum : sv ? 'Last game’s setup' : 'Not set yet';
          box.appendChild(el('button', { type: 'button', onclick: function () { location.href = rootPath() + 'games/' + setupPageOf(g) + '.html?defaults=1'; } }, [
            el('span', { class: 'ic gic', html: window.GameIcon ? GameIcon(g.id) : '' }),
            // (each choice its own small tag, not strung together with dots; the saved summary keeps " · " between them)
            el('span', { class: 'grow' }, [el('b', { text: g.name }), sv && sv.sum ? el('small', { class: 'k-defsum' }, sv.sum.split(' · ').map(function (x) { return el('span', { text: x }); })) : el('small', { text: sum })]),
            el('span', { class: 'chev', html: icon('right') })]));
        });
      });
      if (!box.firstChild) box.appendChild(el('p', { class: 'muted', text: 'No game called that.' }));
    }
    q.addEventListener('input', paint);
    paint();
    if (part === 'home' && focus) return sheet({ title: focus === 'fav' ? 'Favorites' : catName(focus) || 'Home screen', node: el('div', { class: 'k-ord-one' }, [azSlot, ord]),
      actions: [{ label: 'All sections', cls: 'btn-ghost', onClick: function () { setTimeout(function () { defaultsSheet('home'); }, 260); } }, { label: 'Done', cls: 'btn-soft' }] });
    // (opened from a section's pencil: the whole sheet, that section open and brought up into view, its row lit a moment)
    if (part === 'home' && openId) setTimeout(function () {
      var r = ord.querySelector('[data-k="s:' + openId + '"]'); if (!r) return;
      try { r.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { r.scrollIntoView(); }
      r.classList.add('k-ord-hl'); setTimeout(function () { r.classList.remove('k-ord-hl'); }, 1600);
    }, 320);
    if (part === 'home') return sheet({ title: 'Home screen', node: el('div', null, [
        el('p', { class: 'muted', style: { margin: '0 0 4px' }, text: 'Drag sections into the order you like. Switch a section off to hide all its games from home, search, Surprise and High Scores, or open a section to switch off single games.' }), ord]),
      actions: [{ label: 'Done', cls: 'btn-soft' }] });
    sheet({ title: 'Game defaults', node: el('div', null, [
        el('p', { class: 'muted', style: { margin: '0 0 10px' }, text: 'Pick a game to set how it starts: who plays, the computer’s skill and its options. A game also remembers whatever you pick when you start it.' }), q, box]),
      actions: [{ label: 'Done', cls: 'btn-soft' }] });
  }
  // a section's pencil (Tim, 2026-11-17: "switch all section edits to the same global homepage edits with the associated
  // section pre-opened"): the whole Home screen sheet, with that section (or Favorites) open
  function homeSheet(open) { defaultsSheet('home', null, typeof open === 'string' ? open : null); }
  function timerSheet() { sheet({ title: 'Game timer', node: timerPanel(), actions: [{ label: 'Done', cls: 'btn-soft' }] }); }
  // a few words for the menus: what the timer and the sections are set to now
  function timerStatus(t) { t = t === undefined ? timerGet() : t; if (!t) return 'Off'; if (t.cut) return 'Games off'; var ms = t.end - Date.now(); return ms > 0 ? (ms >= 3600000 ? Math.floor(ms / 3600000) + ' hr ' + Math.floor(ms / 60000) % 60 + ' min' : Math.ceil(ms / 60000) + ' min') + ' left' : t.lock && ms <= -60000 ? 'Locked' : 'Time’s up'; }
  function homeStatus() {
    var n = catsOrdered().filter(function (c) { return !catOn(c.id); }).length;
    var g = (typeof GAMES !== 'undefined' ? GAMES : []).filter(function (x) { return !x.hidden && !x.cart && catOn(x.cat) && !gameOn(x); }).length;
    return n || g ? [n ? n + (n === 1 ? ' section' : ' sections') : '', g ? g + (g === 1 ? ' game' : ' games') : ''].filter(Boolean).join(' and ') + ' hidden' : 'All shown';
  }
  // Your profile: the code to give people, and whether their games need your OK first
  function profileSheet() {
    var node = el('div', { class: 'lk' }), s;
    if (!linksOn()) { node.appendChild(el('p', { class: 'muted', text: 'Sign in with a PIN to share your profile.' })); sheet({ title: 'Share my profile', node: node, help: function () { tour('link'); }, helpLabel: 'How playing together works', actions: [{ label: 'OK', cls: 'btn-soft' }] }); return; }
    var me = lsGet('my_name', '').trim();
    if (!me) {
      // no name yet: ask for it here, then carry on to the code
      var nin = el('input', { class: 'input', maxlength: 14, placeholder: 'Your name', 'data-osk': 'name', autocomplete: 'off', enterkeyhint: 'done' }), s0;
      function goName() {
        var v = nin.value.trim(); if (!v) { nin.focus(); return; }
        if (typeof FrequentPlayers !== 'undefined' && FrequentPlayers.setMyName) FrequentPlayers.setMyName(v); else lsSet('my_name', v);
        s0.close(); setTimeout(profileSheet, 320);
      }
      nin.addEventListener('keydown', function (e) { if (e.key === 'Enter') goName(); });
      node.appendChild(el('p', { class: 'muted', style: { margin: '0 0 10px' }, text: 'What’s your name? It’s what people see when they link you.' }));
      node.appendChild(nin);
      s0 = sheet({ title: 'Share my profile', node: node, actions: [{ label: 'Continue', primary: true, keep: true, onClick: goName }, { label: 'Cancel', cls: 'btn-ghost' }] });
      setTimeout(function () { nin.focus(); }, 300);
      return;
    }
    node.appendChild(el('p', { class: 'muted', text: 'Making your code…' }));
    // while your code is showing, someone is probably about to link you: look for their request every 3 seconds
    var peek = setInterval(function () {
      if (!document.body.contains(node)) { clearInterval(peek); return; }
      if (document.visibilityState === 'visible' && FGHSync.linkPeek) FGHSync.linkPeek();
    }, 3000);
    s = sheet({ title: 'Share my profile', node: node, help: function () { tour('link'); }, helpLabel: 'How playing together works', actions: [{ label: 'Done', cls: 'btn-soft' }], onClose: function () { clearInterval(peek); } });
    FGHSync.linkShare().then(paint).catch(function (e) { node.innerHTML = ''; node.appendChild(el('p', { class: 'muted', text: linkErr(e) })); });
    function paint(own) {
      node.innerHTML = '';
      // someone scanned your code: their request shows up here as it arrives
      var rb = el('div', { class: 'k-names lk-reqs', 'data-live': '1' });
      rb._paint = function () { rb.innerHTML = ''; reqRows(rb._paint).forEach(function (row) { rb.appendChild(row); }); rb.style.display = rb.children.length ? '' : 'none'; };
      rb._paint(); node.appendChild(rb);
      node.appendChild(el('div', { class: 'lk-top' }, [avEl(me, 'lg', 'var(--surface-3)'), el('div', null, [el('b', { text: me }), el('small', { text: 'People who link you see your avatar, and games they play with you are saved to your history.' })])]));
      node.appendChild(el('div', { class: 'lk-big', text: own.code.slice(0, 3) + ' ' + own.code.slice(3), 'aria-label': 'Your code ' + own.code.split('').join(' ') }));
      // the same link as a QR code: the other phone's camera opens it and links you in one tap
      var url = linkUrl(own.code, me), qr = el('div', { class: 'lk-qr' }, [el('div', { class: 'lk-qr-box' }), el('small', { text: 'Or point the other phone’s camera at this' })]);
      node.appendChild(qr);
      loadQr().then(function () { qr.firstChild.appendChild(qrSvg(url)); }).catch(function () { qr.remove(); });
      var txt = 'Link me in Game Night: ' + own.code + '\n' + url;
      node.appendChild(el('div', { class: 'row', style: { gap: '8px' } }, [
        el('button', { type: 'button', class: 'btn btn-soft grow', html: icon('share') + '<span>Share</span>', onclick: function () { if (navigator.share) navigator.share({ text: txt }).catch(function () {}); else copy(); } }),
        el('button', { type: 'button', class: 'btn btn-soft grow', text: 'Copy', onclick: copy })]));
      function copy() { try { navigator.clipboard.writeText(own.code).then(function () { toast('Copied'); }); } catch (e) { toast(own.code); } }
      var sw = el('input', { type: 'checkbox' }); sw.checked = !!own.ask;
      sw.addEventListener('change', function () { FGHSync.linkSetAsk(sw.checked); sfx('tap'); });
      node.appendChild(el('label', { class: 'lk-sw' }, [el('span', { class: 'grow' }, [el('b', { text: 'Ask before adding games' }), el('small', { text: 'Games others record with you wait for your OK' })]), el('span', { class: 'switch' }, [sw, el('i')])]));
      node.appendChild(el('button', { type: 'button', class: 'btn btn-ghost btn-block', text: 'Make a new code', onclick: function () {
        confirmSheet('Make a new code? Your old code stops working, so anyone who linked you will need the new one.', { ok: 'New code' }).then(function (ok) {
          if (!ok) return; node.innerHTML = ''; node.appendChild(el('p', { class: 'muted', text: 'Making a new code…' }));
          FGHSync.linkNewCode().then(paint).catch(function (e) { toast(linkErr(e)); });
        });
      } }));
    }
  }
  // A link that carries your code: scanned from the QR code or tapped in a message, it opens the home page,
  // which asks who you are in their players and links you (linkFromUrl)
  function linkUrl(code, name) { return location.origin + '/?link=' + code + '&from=' + encodeURIComponent(String(name || '').slice(0, 40)); }
  var _libs = {};
  function loadLib(file, global) {
    if (window[global]) return Promise.resolve();
    return _libs[file] || (_libs[file] = new Promise(function (res, rej) {
      var sc = doc.createElement('script'); sc.src = (location.pathname.indexOf('/games/') >= 0 ? '../' : '') + file; sc.onload = res; sc.onerror = function () { delete _libs[file]; rej(new Error(file)); }; doc.head.appendChild(sc);
    }));
  }
  function loadQr() { return loadLib('qr.js', 'qrcode'); }
  // a scanned QR code or a pasted link: the profile code in it
  function codeFromScan(text) {
    text = String(text || '').trim();
    var m = /[?&]link=([A-Za-z0-9]{6})(?:&|#|$)/.exec(text) || /^([A-Za-z0-9]{3})\s?([A-Za-z0-9]{3})$/.exec(text);
    return m ? (m[1] + (m[2] || '')).toUpperCase() : null;
  }
  // The camera in a .lk-scan box, reading QR codes: onText(text) for each one it sees (true stops the reading, with the
  // picture held still), onFail(denied) when there is no camera to use. BarcodeDetector where the browser has it, jsQR
  // otherwise. start() also goes on after a hold; stop() lets the camera go.
  function qrReader(box, onText, onFail) {
    var video = el('video', { playsinline: 'true', muted: 'true', autoplay: 'true' }), stream = null, run = 0, det = null, ready = null;
    var cv = doc.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
    video.muted = true; box.insertBefore(video, box.firstChild);
    function lib() { return loadLib('qr-scan.js', 'jsQR'); }
    function reads() {
      return ready || (ready = ('BarcodeDetector' in window ? BarcodeDetector.getSupportedFormats().then(function (f) { if (f.indexOf('qr_code') < 0) return lib(); det = new BarcodeDetector({ formats: ['qr_code'] }); }).catch(lib) : lib()).catch(function (e) { ready = null; throw e; }));
    }
    function drop() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; box.classList.remove('live'); }
    function tick(me) {
      if (me !== run) return;
      var next = function (ms) { setTimeout(function () { requestAnimationFrame(function () { tick(me); }); }, ms || 0); };
      if (video.readyState < 2 || !video.videoWidth) return next(60);
      var got = function (t) { if (me !== run || !onText(t)) return false; if (me === run) { run++; video.pause(); } return true; };
      if (det) return void det.detect(video).then(function (l) { if (!l.some(function (c) { return got(c.rawValue); })) next(); }, function () { next(200); });
      var sc = Math.max(video.videoWidth, video.videoHeight) / 480;
      cv.width = Math.round(video.videoWidth / sc); cv.height = Math.round(video.videoHeight / sc);
      g.drawImage(video, 0, 0, cv.width, cv.height);
      var r = window.jsQR(g.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' });
      if (!r || !got(r.data)) next(90);
    }
    function start() {
      var me = ++run, live = stream && stream.getVideoTracks().some(function (t) { return t.readyState === 'live'; });
      if (live) { video.play().catch(function () {}); tick(me); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { onFail(false); return; }
      drop();
      Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false }).then(function (st) {
        if (me !== run) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = st; video.srcObject = st; video.play().catch(function () {}); box.classList.add('live');
      }), reads()]).then(function () { tick(me); }, function (e) { if (me !== run) return; run++; drop(); onFail(!!e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')); });
    }
    // back from another app: the phone may have let the camera go meanwhile
    function back() { if (doc.visibilityState === 'visible' && stream && !box.classList.contains('got')) start(); }
    doc.addEventListener('visibilitychange', back);
    return { start: start, stop: function () { run++; drop(); }, end: function () { run++; drop(); doc.removeEventListener('visibilitychange', back); } };
  }
  // Scan the code of someone already in your players, in the app
  function scanSheet(name, onCode) {
    var box = el('div', { class: 'lk-scan' }, [el('i')]), msg = el('p', { class: 'lk-msg', text: 'Point at the QR code on ' + poss(name) + ' Share my profile screen.' }), s;
    var rd = qrReader(box, function (text) {
      var code = codeFromScan(text); if (!code) return false;
      sfx('good'); haptic('success'); s.close(); onCode(code); return true;
    }, function (denied) { msg.textContent = denied ? 'Camera access was turned down. Allow it in Settings, or type the code instead.' : 'Couldn’t start the camera. Type the code instead.'; });
    s = sheet({ title: 'Scan ' + poss(name) + ' code', node: el('div', { class: 'lk' }, [box, msg]), actions: [{ label: 'Cancel', cls: 'btn-ghost' }], onClose: rd.end });
    rd.start();
  }
  // ── Link a friend (Tim, 2026-12-31: "something that allows one person to open up their camera from inside the app and scan
  // the other person's QR code") ── One sheet, from the home screen's header: the camera on one side, your own code on the
  // other. Nobody has to be one of your players first: the code says who it is, and they still accept on their own phone.
  function friendSheet(tab) {
    var node = el('div', { class: 'lk lk-fr' }), pane = el('div', { class: 'lk-pane' }), s, rd = null, peek = 0, gone = false, hit = 0, turn = 0, mine;
    var tabs = el('div', { class: 'seg lk-tabs', role: 'group' }, [['scan', 'camera', 'Scan'], ['mine', 'qr', 'My code']].map(function (x) {
      return el('button', { type: 'button', 'data-t': x[0], html: icon(x[1]) + '<span>' + x[2] + '</span>', onclick: function () { if (mine !== (x[0] === 'mine')) { sfx('tap'); haptic('light'); show(x[0]); } } });
    }));
    function leave() { if (rd) rd.end(); rd = null; clearInterval(peek); }
    function show(t) {
      leave(); turn++; mine = t === 'mine'; pane.innerHTML = '';
      Array.prototype.forEach.call(tabs.children, function (b) { var on = b.getAttribute('data-t') === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      if (mine) codePane(); else scanPane();
    }
    // (the tick on the picture is seen before the next sheet comes; changing sides meanwhile calls it off)
    function then(fn) { var t = turn; setTimeout(function () { if (gone || t !== turn) return; s.close(); setTimeout(fn, 330); }, Math.max(0, hit + 600 - Date.now())); }

    function scanPane() {
      var off = el('button', { type: 'button', class: 'lk-off', 'aria-label': 'Turn on the camera', html: icon('cameraoff'), onclick: function () { sfx('tap'); box.classList.remove('off'); say(''); rd.start(); } });
      var box = el('div', { class: 'lk-scan' }, [el('i'), el('b', { class: 'lk-tick', html: icon('check') }), off]), msg = el('p', { class: 'lk-msg', role: 'status' });
      var inp = el('input', { class: 'input lk-code', maxlength: 7, placeholder: 'Or type a code', 'aria-label': 'Their code', 'data-osk': 'code', enterkeyhint: 'go', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false' });
      var goB = el('button', { type: 'button', class: 'btn btn-primary lk-go', 'aria-label': 'Look up this code', disabled: true, html: icon('right'), onclick: typed });
      var busy = false, last = '', lastAt = 0;
      function say(t, bad) { msg.textContent = t; msg.classList.toggle('bad', !!bad); }
      function no(t) { say(t, true); sfx('bad'); haptic('error'); box.classList.remove('no'); void box.offsetWidth; box.classList.add('no'); }
      // the code couldn't be used: say why and carry on reading (the same picture still in view isn't said twice)
      function fail(t, by, again) { busy = false; box.classList.remove('got'); goB.disabled = false; no(t); last = by; lastAt = Date.now(); if (again) setTimeout(function () { last = ''; }, 4000); if (rd && !box.classList.contains('off')) setTimeout(function () { if (rd && !busy) rd.start(); }, 900); }
      function look(code, from, by) {
        var own = linksOn() && FGHSync.links().own;
        if (own && own.code === code) { no('That’s your own code'); return false; }
        busy = true; hit = Date.now(); box.classList.add('got'); goB.disabled = true; say(''); sfx('good'); haptic('success');
        if (!linksOn()) { var ask = { code: code, from: from }; try { sessionStorage.setItem(LINK_ASK, JSON.stringify(ask)); } catch (e) {} then(function () { linkSignIn(ask); }); return true; }
        if (linkKnown(code, null, then)) return true;
        var t = turn;
        linkInfo(code).then(function (d) {
          if (gone || t !== turn) return;
          if (!d) return fail('That code doesn’t work anymore', by);
          then(function () { linkAsk({ code: code, from: String(d.name || from || '').trim(), info: d }); });
        }).catch(function (e) { if (!gone && t === turn) fail(linkErr(e), by, true); });
        return true;
      }
      function seen(text) {
        if (busy) return false;
        if (text === last && Date.now() - lastAt < 4000) { lastAt = Date.now(); return false; }
        last = text; lastAt = Date.now();
        var code = codeFromScan(text);
        if (!code) { no('That’s not a friend’s code'); return false; }
        return look(code, fromScan(text), text);
      }
      function typed() {
        var code = codeFromScan(inp.value); if (busy || !code) { if (!busy && inp.value.trim()) no('Codes are 6 letters and numbers'); return; }
        inp.blur(); look(code, '', '');
      }
      inp.addEventListener('input', function () { inp.classList.toggle('has', !!inp.value); goB.disabled = busy || !codeFromScan(inp.value); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') typed(); });
      [box, msg, el('div', { class: 'lk-type' }, [inp, goB])].forEach(function (x) { pane.appendChild(x); });
      rd = qrReader(box, seen, function (denied) { box.classList.add('off'); say(denied ? 'The camera is turned off for Game Night. You can turn it on in Settings.' : 'The camera didn’t start.'); });
      rd.start();
    }

    function codePane() {
      var me = lsGet('my_name', '').trim(), was = {};
      if (!linksOn()) {
        pane.appendChild(el('div', { class: 'lk-nocode', html: icon('qr') }));
        pane.appendChild(el('button', { type: 'button', class: 'btn btn-primary btn-block', text: 'Sign in to get your code', onclick: toSignIn })); return;
      }
      if (!me) {
        var nin = el('input', { class: 'input', maxlength: 14, placeholder: 'Your name', 'aria-label': 'Your name', 'data-osk': 'name', autocomplete: 'off', enterkeyhint: 'done' });
        var nameGo = function () { var v = nin.value.trim(); if (!v) { nin.focus(); return; } if (typeof FrequentPlayers !== 'undefined' && FrequentPlayers.setMyName) FrequentPlayers.setMyName(v); else lsSet('my_name', v); show('mine'); };
        nin.addEventListener('keydown', function (e) { if (e.key === 'Enter') nameGo(); });
        pane.appendChild(el('div', { class: 'lk-nocode', html: icon('qr') }));
        pane.appendChild(el('div', { class: 'lk-type' }, [nin, el('button', { type: 'button', class: 'btn btn-primary lk-go', 'aria-label': 'Continue', html: icon('right'), onclick: nameGo })]));
        setTimeout(function () { nin.focus(); }, 300); return;
      }
      // already waiting for your answer
      linkReqs().forEach(function (r) { was[r.id] = 1; });
      var rows = reqRows(function () {}); if (rows.length) pane.appendChild(el('div', { class: 'k-names lk-reqs' }, rows));
      var qr = el('div', { class: 'lk-qr-box' }), big = el('div', { class: 'lk-big' }), msg = el('p', { class: 'lk-msg', role: 'status' }), share = el('button', { type: 'button', class: 'btn btn-primary lk-go', disabled: true, 'aria-label': 'Share your code', title: 'Share', html: icon('share') });
      [el('div', { class: 'lk-card' }, [qr, el('div', { class: 'lk-card-who' }, [avEl(me, null, 'var(--surface-3)'), el('b', { text: me })])]), el('div', { class: 'lk-type' }, [big, share]), msg].forEach(function (x) { pane.appendChild(x); });
      function paint(own) {
        var url = linkUrl(own.code, me), txt = 'Link me in Game Night: ' + own.code + '\n' + url;
        big.textContent = own.code.slice(0, 3) + ' ' + own.code.slice(3); big.setAttribute('aria-label', 'Your code ' + own.code.split('').join(' '));
        loadQr().then(function () { qr.innerHTML = ''; qr.appendChild(qrSvg(url)); }).catch(function () {});
        share.disabled = false;
        share.onclick = function () { sfx('tap'); if (navigator.share) navigator.share({ text: txt }).catch(function () {}); else try { navigator.clipboard.writeText(txt).then(function () { toast('Copied'); }); } catch (e) { toast(own.code); } };
      }
      // a code you already have shows at once, with no connection too
      var own = FGHSync.links().own; if (own && own.code) paint(own);
      FGHSync.linkShare().then(function (o) { if (!own || o.code !== own.code) paint(o); }).catch(function (e) { if (!own) msg.textContent = linkErr(e); });
      // they scanned it: this makes way for their request (the home screen may bring that up itself)
      var beat = 0;
      peek = setInterval(function () {
        var r = linkReqs().filter(function (x) { return !was[x.id]; })[0];
        if (r) { clearInterval(peek); then(function () { setTimeout(function () { if (!doc.querySelector('.k-scrim.show')) requestSheet(r.id); }, 260); }); return; }
        if (doc.visibilityState === 'visible' && FGHSync.linkPeek && ++beat % 6 === 0) FGHSync.linkPeek();
      }, 500);
    }
    node.appendChild(tabs); node.appendChild(pane);
    s = sheet({ title: 'Link a friend', node: node, help: function () { tour('link'); }, helpLabel: 'How playing together works', actions: [{ label: 'Done', cls: 'btn-ghost' }], onClose: function () { gone = true; leave(); } });
    show(tab === 'mine' ? 'mine' : 'scan');
  }
  // the name that came along in a scanned link
  function fromScan(text) { var f = /[?&]from=([^&#]*)/.exec(String(text || '')); try { return decodeURIComponent((f && f[1] || '').replace(/\+/g, ' ')).trim().slice(0, 40); } catch (e) { return ''; } }
  // Whose code it is (null: nobody's now). A phone that can't reach the cloud says so within 10 seconds.
  function linkInfo(code) {
    if (navigator.onLine === false) return Promise.reject({ code: 'unavailable' });
    return Promise.race([FGHSync.linkReqInfo(code), new Promise(function (res, rej) { setTimeout(function () { rej({ code: 'unavailable' }); }, 10000); })]);
  }
  function toSignIn() { if (window.FGHSync && FGHSync.signOut) FGHSync.signOut(); location.href = rootPath() + 'gate.html'; }
  function linkSignIn(ask) {
    sheet({ title: 'Link ' + (ask.from || 'a friend'), html: '<p class="muted">Sign in first, and then you can link' + (ask.from ? ' ' + esc(ask.from) : '') + '.</p>', actions: [{ label: 'Sign in', primary: true, onClick: toSignIn }, { label: 'Not now', cls: 'btn-ghost', onClick: function () { try { sessionStorage.removeItem(LINK_ASK); } catch (e) {} } }] });
  }
  // A friend's avatar from their profile, before you're linked
  function profAv(av, d) {
    var a = d && d.avatar, c = a && a.cur; if (!c) return;
    if (c.k === 'photo') { if (!a.d) return; av.innerHTML = ''; av.style.background = 'none'; av.appendChild(el('img', { src: a.d, alt: '', style: { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' } })); return; }
    if (c.k === 'icon' && P[c.i]) av.innerHTML = icon(c.i);
    if (/^#[0-9a-f]{3,8}$/i.test(c.c || '')) { av.style.setProperty('--c', c.c); av.style.color = inkFor(c.c); }
  }
  // A code you already know: linked (say so), asked and waiting (ask again), or theirs is the request waiting for you (answer it).
  // False for anyone else. swap(fn): takes an open sheet away first.
  function linkKnown(code, done, swap) {
    swap = swap || function (fn) { fn(); };
    var r = linkedList().filter(function (x) { return x.code === code && !x.gone; })[0], q = linkReqs().filter(function (x) { return x.code === code; })[0];
    if (!r && !q) return false;
    if (done) done();
    if (r && r.hs) swap(function () { sentSheet(r.name, r.them, true); });
    else if (q) swap(function () { requestSheet(q.id); });
    else { FGHSync.linkAdd(r.name, code).catch(function () {}); swap(function () { sentSheet(r.name, r.them); }); }
    return true;
  }
  // Someone's code in hand (scanned, typed, or from a link they sent): who they are to you, and the ask goes out.
  // Their name is filled in from their profile; a player you already have by that name is the one that gets linked.
  function linkAsk(ask, done) {
    var from = ask.from || '', s, me = lsGet('my_name', '').trim() || 'You', busy = false;
    var them = avEl(from || '?', 'lg', '#e2557f', from ? null : icon('user'));
    var names = knownNames().filter(function (n) { return whoMark(n) !== 'me' && !FGHSync.linkOf(n); }), have = names.filter(function (n) { return avKey(n) === avKey(from); })[0];
    var inp = el('input', { class: 'input lk-name', maxlength: 14, value: (have || from).slice(0, 14), placeholder: 'Their name', 'aria-label': 'Their name here', 'data-osk': 'name', autocomplete: 'off', enterkeyhint: 'done' });
    var hint = el('p', { class: 'lk-msg', role: 'status' }), chips = el('div', { class: 'lk-chips', role: 'group', 'aria-label': 'Your players' });
    if (!have) names.slice(0, 8).forEach(function (n) { chips.appendChild(el('button', { type: 'button', 'data-n': n, onclick: function () { sfx('tap'); haptic('light'); inp.value = avKey(inp.value) === avKey(n) ? from.slice(0, 14) : n; check(); } }, [avEl(n, null, 'var(--surface-3)'), el('span', { text: n })])); });
    function taken(v) { var l = FGHSync.linkOf(v); return l && l.code !== ask.code && l.hs && !l.gone; }
    function check() {
      var v = inp.value.trim(), k = avKey(v), old = knownNames().some(function (n) { return avKey(n) === k; }), bad = !!v && (whoMark(v) === 'me' || taken(v));
      hint.classList.toggle('bad', bad);
      hint.textContent = !v ? '' : whoMark(v) === 'me' ? 'That’s your name. What do you call them?' : bad ? 'You already have a ' + v + ' linked to someone else. Use another name.' : old ? 'Links your player ' + v : 'Adds ' + v + ' to your players';
      Array.prototype.forEach.call(chips.children, function (b) { var on = avKey(b.getAttribute('data-n')) === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      return !!v && !bad;
    }
    function go() {
      var name = inp.value.trim(); if (busy) return; if (!check()) { inp.focus(); return; }
      busy = true; hint.textContent = 'Asking ' + name + '…';
      var late = new Promise(function (res, rej) { setTimeout(function () { rej({ code: 'unavailable' }); }, 12000); });
      Promise.race([navigator.onLine === false ? Promise.reject({ code: 'unavailable' }) : FGHSync.linkAdd(name, ask.code), late]).then(function (d) {
        if (done) done(); s.close();
        if (!fpRead().some(function (x) { return avKey(x) === avKey(name); })) fpWrite(fpRead().concat([name]));   // (someone new is one of your players from here on)
        unhide(name, true); avRefresh();
        setTimeout(function () { sentSheet(name, d.name); }, 330);
      }).catch(function (e) { busy = false; hint.classList.add('bad'); hint.textContent = linkErr(e); sfx('bad'); });
    }
    inp.addEventListener('input', check);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    var node = el('div', { class: 'lk lk-sent lk-ask' }, [
      el('div', { class: 'lk-sent-pair' }, [avEl(me, 'lg', '#3f86e0'), el('span', { class: 'lk-sent-line' }, [el('i'), el('b', { html: icon('link') })]), el('span', { class: 'lk-sent-them' }, [them])]),
      inp, hint, chips.children.length ? chips : null]);
    if (ask.info) profAv(them, ask.info);
    else linkInfo(ask.code).then(function (d) { profAv(them, d); if (d && d.name && !inp.value) { from = d.name; inp.value = from.slice(0, 14); check(); } }).catch(function () {});
    check();
    s = sheet({ title: 'Link ' + (from || 'a friend'), node: node, actions: [{ label: 'Link', primary: true, keep: true, onClick: go }, { label: 'Not now', cls: 'btn-ghost', onClick: function () { if (done) done(); } }] });
    if (!inp.value) setTimeout(function () { inp.focus(); }, 300);
  }
  function qrSvg(text) {
    var q = window.qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    var svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + n + ' ' + n); svg.setAttribute('shape-rendering', 'crispEdges'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QR code of your profile link');
    var path = doc.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); path.setAttribute('fill', '#111');
    svg.appendChild(path); return svg;
  }
  // Opened the app from someone's link (?link=CODE&from=NAME): link them, as one of your players or a new one.
  // The ask waits (sessionStorage) until you're signed in with a PIN, and the URL is cleaned up straight away.
  var LINK_ASK = 'fgh_link_ask';
  function linkFromUrl() {
    var m = /[?&]link=([A-Za-z0-9]{6})(?:&|$)/.exec(location.search), ask = null;
    if (m) {
      var f = /[?&]from=([^&]*)/.exec(location.search), from = '';
      try { from = decodeURIComponent((f && f[1] || '').replace(/\+/g, ' ')).trim().slice(0, 40); } catch (e) {}
      ask = { code: m[1].toUpperCase(), from: from };
      try { sessionStorage.setItem(LINK_ASK, JSON.stringify(ask)); } catch (e) {}
      try { window.history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    } else { try { ask = JSON.parse(sessionStorage.getItem(LINK_ASK) || 'null'); } catch (e) {} }
    if (!ask || !ask.code || doc.querySelector('.k-scrim')) return false;
    var done = function () { try { sessionStorage.removeItem(LINK_ASK); } catch (e) {} };
    if (!linksOn()) {
      linkSignIn(ask);
      return true;
    }
    var own = FGHSync.links().own;
    if (own && own.code === ask.code) { done(); toast('That’s your own code'); return true; }
    if (!linkKnown(ask.code, done)) linkAsk(ask, done);
    return true;
  }
  // How the ways of playing together fit: PINs, linking, one shared phone, each on their own device
  function togetherSheet() {
    sheet({ title: 'Playing together', html: '<div class="rules">' +
      '<p class="goal">There are a few ways to play with other people here. Here’s how they fit together.</p>' +
      '<h3>Your PIN</h3><p>Your PIN is your account. Sign in with it on any phone or tablet and your games, high scores and Lorcana decks are all there. You’ll need one to link players or to play Chess or Lorcana online. Playing as a guest works fine, but nothing leaves that device.</p>' +
      '<h3>Linking players</h3><ul>' +
        '<li>Your code is on this screen, with a QR code of it. Point the other phone’s camera at the QR code, tap <b>Share</b> to send the code, or just read it out.</li>' +
        '<li>To link someone, tap the scan button at the top of the home screen, then scan their QR code or type their code.</li>' +
        '<li>After that, their avatar comes from their own phone, games you play together show up in both histories, and you each see the other’s best arcade scores.</li>' +
        '<li>One code is enough: when you link someone, their phone asks them first. Once they accept, it works both ways; if they decline, nothing is linked.</li></ul>' +
      '<h3>Playing on one phone</h3><p>Just pass the phone around. Pick everyone at the start, and when the game ends it’s saved here, with a copy sent to anyone you’ve linked. If someone has <b>Ask before adding games</b> turned on, they get to look it over first, and can tap <b>Not me</b> if it wasn’t them.</p>' +
      '<h3>Playing on separate phones</h3><ul>' +
        '<li><b>Chess</b> and <b>Lorcana</b>: each of you signs in with your own PIN on your own device. One opens a table, and the other joins from the list or types in its 4-letter code.</li>' +
        '<li>These don’t have to be finished in one sitting. Leave a game going for days or weeks and pick it up on any device with your PIN. The home screen lets you know when it’s your move.</li>' +
        '<li><b>Centipede</b> is played live, with 2 or 3 people at once. It works without a PIN, and friends can jump into a game that’s already going.</li>' +
        '<li>If someone you’ve linked has a table open, it shows up first with their avatar, so you don’t have to ask for the code.</li></ul>' +
      '</div>', actions: [{ label: 'Got it', primary: true }] });
  }
  // How Game Night works (tour.js, loaded the first time it's asked for): topic opens that part of the guide, 'intro'
  // the overview. Falls back to the old Playing together sheet if it can't load.
  var tourP = null;
  function tour(topic, opts) {
    if (!tourP) tourP = (window.GameIcon ? Promise.resolve() : loadJs(rootPath() + 'game-icons.js').catch(function () {}))
      .then(function () { return window.Tour ? null : loadJs(rootPath() + 'tour.js'); });
    tourP.then(function () { if (topic === 'intro') Tour.intro(opts || { app: true }); else Tour.guide(topic || null, opts); }, function () { tourP = null; togetherSheet(); });
  }
  function loadJs(src) { return new Promise(function (res, rej) { var sc = doc.createElement('script'); sc.src = src; sc.onload = res; sc.onerror = rej; doc.head.appendChild(sc); }); }

  // ── Demos ─────────────────────────────────────────────────────────────────────────────────────────────────────
  // A game with `demo` in games.js has one: true is its play page opened with ?demo=1 (its script games/demos/<page>.js),
  // a string is a page of its own (Arvela's quick start). Kit.demo() opens it from the game's menu; the home screen's
  // game sheet has the round button. Watched demos are kept in gn_demo_seen (the button stops glowing).
  function hasDemo(g) { return !!(g && g.demo); }
  function demoSeen(id, mark) {
    var a = []; try { a = JSON.parse(lsGet('gn_demo_seen', '[]')) || []; } catch (e) {}
    if (!Array.isArray(a)) a = [];
    if (!mark) return a.indexOf(id) >= 0;
    if (a.indexOf(id) < 0 && !DEMO) { a.push(id); lsSet('gn_demo_seen', JSON.stringify(a.slice(-300))); }
    return true;
  }
  function demoHref(g, from) { if (!hasDemo(g)) return ''; var u = typeof g.demo === 'string' ? g.demo : (g.play || g.id) + '.html?demo=1'; return u + (from ? (u.indexOf('?') >= 0 ? '&' : '?') + 'from=' + from : ''); }
  function demo() {
    if (game) demoSeen(game.id, true);
    if (typeof opts.demo === 'function') { opts.demo(); return; }
    if (!hasDemo(game)) return;
    root.classList.add('k-going');
    location.href = typeof game.demo === 'string' ? game.demo : pageKey() + '.html?demo=1';
  }
  var demoQ = null;
  function demoScript(sc) { if (!DEMO) return; if (window.KitDemo) KitDemo.run(sc); else demoQ = sc; }
  if (DEMO) {
    var demoGo = function () {
      setTimeout(function () {
        loadJs(rootPath() + 'demo.js').then(function () { if (demoQ) KitDemo.run(demoQ); return loadJs('demos/' + pageKey() + '.js'); })
          .catch(function () { root.classList.remove('k-demo-boot'); toast('This game has no demo yet'); setTimeout(function () { location.replace(location.pathname); }, 1600); });
      }, 0);
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', demoGo); else demoGo();
  }
  // Your arcade initials: offered first (and filled in) when you make a high score; people who link you see your best scores
  function initialsSheet(onDone) {
    if (!linksOn()) { sheet({ title: 'Arcade initials', html: '<p class="muted">Sign in with a PIN to set your arcade initials.</p>', actions: [{ label: 'OK', cls: 'btn-soft' }] }); return; }
    var cur = FGHSync.initials() || lsGet('my_name', '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    var inp = el('input', { class: 'input lk-code', maxlength: 3, value: cur, placeholder: 'ABC', 'data-osk': 'letters', 'data-osk-space': 'off', enterkeyhint: 'done', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Your initials' });
    inp.addEventListener('input', function () { var v = inp.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); if (v !== inp.value) inp.value = v; });
    var node = el('div', { class: 'lk' }, [el('p', { class: 'muted', style: { margin: '0 0 10px' }, text: 'Three letters for arcade high scores. They’re filled in for you when you make the board, and people who link you see your best scores on theirs.' }), inp]), s;
    function go() {
      var v = inp.value.toUpperCase().replace(/[^A-Z]/g, '');
      if (v.length < 2) { inp.focus(); toast('Two or three letters'); return; }
      FGHSync.setInitials(v); s.close(); sfx('good'); toast('Initials saved'); if (onDone) onDone(v);
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    s = sheet({ title: 'Arcade initials', node: node, actions: [{ label: 'Save', primary: true, keep: true, onClick: go }, { label: 'Cancel', cls: 'btn-ghost' }] });
    setTimeout(function () { inp.focus(); inp.select(); }, 300);
  }

  // Someone linked you from their phone: accept (link back, under the name you choose) or decline.
  // Opened by the home screen when a request arrives, and from the row in Frequent players.
  function requestSheet(id, onDone) {
    if (!window.FGHSync || !FGHSync.linkReqs) return false;
    var r = FGHSync.linkReqs().filter(function (x) { return !id || x.id === id; })[0]; if (!r) return false;
    var s, name = r.name, av = avEl(name, 'lg', 'var(--surface-3)');
    var node = el('div', { class: 'lk' }, [
      el('div', { class: 'lk-top' }, [av, el('div', null, [el('b', { text: name }), el('small', { text: 'linked you from their phone' })])]),
      el('p', { class: 'muted', text: 'Accept and their avatar and best scores show here, and the games you play together go to both histories. Decline and nothing is linked, on either phone.' })
    ]);
    var inp = el('input', { class: 'input', maxlength: 14, value: name, 'data-osk': 'name', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': 'Their name here' });
    var hint = el('p', { class: 'lk-msg' });
    function check() {
      var v = inp.value.trim(), have = knownNames().some(function (n) { return n.toLowerCase() === v.toLowerCase(); }), lk = v && FGHSync.linkOf(v);
      hint.textContent = !v ? '' : lk && lk.code !== r.code ? 'You already have a ' + v + ' linked to someone else. Use another name.' : have ? 'Links your player ' + v : 'Adds ' + v + ' to your players';
    }
    inp.addEventListener('input', check); check();
    node.appendChild(el('label', { class: 'label', style: { display: 'block', margin: '12px 2px 4px' }, text: 'Their name here' }));
    node.appendChild(inp); node.appendChild(hint);
    // their avatar from their profile, once it loads
    FGHSync.linkReqInfo(r.code).then(function (d) {
      profAv(av, d);
    }).catch(function () {});
    function accept() {
      var v = inp.value.trim(); if (!v) { inp.focus(); return; }
      hint.textContent = 'Linking…';
      FGHSync.linkReqAccept(r.id, v).then(function () { s.close(); sfx('good'); avRefresh(); }).catch(function (e) { hint.textContent = (e && e.message) || 'Couldn’t link'; sfx('bad'); });
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') accept(); });
    s = sheet({ title: 'Link ' + name + '?', node: node, actions: [
      { label: 'Accept', primary: true, keep: true, onClick: accept },
      { label: 'Decline', cls: 'btn-ghost', onClick: function () { FGHSync.linkReqDecline(r.id).then(function () { if (onDone) onDone(); }); sfx('tap'); } }],
      onClose: function () { if (onDone) onDone(); } });
    return true;
  }
  function linkReqs() { try { return window.FGHSync && FGHSync.linkReqs ? FGHSync.linkReqs() : []; } catch (e) { return []; } }
  // rows for the requests waiting: in Frequent players and on the Share my profile screen
  function reqRows(onDone) {
    return linkReqs().map(function (r) {
      return el('button', { type: 'button', class: 'k-name k-req', onclick: function () { sfx('pop'); requestSheet(r.id, onDone); } }, [
        avEl(r.name, null, 'var(--surface-3)'),
        el('span', { class: 'grow' }, [el('span', { text: r.name }), el('small', { class: 'k-plays', text: 'wants to link with you' })]),
        el('span', { class: 'k-rev', text: 'Review' })
      ]);
    });
  }
  // Linked players: everyone you've linked to their own profile
  function linkedList() {
    if (!window.FGHSync || !FGHSync.links) return [];
    var o = FGHSync.links().others || {};
    return Object.keys(o).map(function (k) { return o[k]; }).filter(function (r) { return r && !r.off && r.code; })
      .sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
  }
  // Every finished game in this device's history (key, list, record)
  function histEach(fn) {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('gh_') === 0 && !GH_SKIP[k.slice(3)]) keys.push(k); }
    keys.forEach(function (k) {
      var list; try { list = JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return; }
      if (!Array.isArray(list)) return;
      var changed = false;
      list.forEach(function (e, i) { if (e && typeof e === 'object' && fn(k.slice(3), e, i)) changed = true; });
      if (changed) { lsSet(k, JSON.stringify(list)); try { if (window.FGHSync && FGHSync.noteWrite) FGHSync.noteWrite(k); } catch (e) {} }
    });
  }
  // Is this person in a game (by link, or by name anywhere in the record)?
  function hasPerson(e, name, code) {
    var k = avKey(name), hit = false;
    (function walk(v) {
      if (hit || v == null) return;
      if (typeof v === 'string') { if (v.trim().toLowerCase() === k) hit = true; return; }
      if (typeof v !== 'object') return;
      if (code && v.link === code) { hit = true; return; }
      for (var x in v) { if (x === '_from') continue; if (x.trim().toLowerCase() === k) { hit = true; return; } walk(v[x]); }
    })(e);
    return hit;
  }
  function gamesWith(name, code) {
    var n = 0; histEach(function (key, e) { if (hasPerson(e, name, code)) n++; return false; }); return n;
  }
  function reEsc(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // Swap a name everywhere in a record (values, keys, and inside text like the summary)
  function renameIn(v, from, to) {
    var re = new RegExp('(^|[^A-Za-z0-9])' + reEsc(from) + '(?![A-Za-z0-9])', 'gi');
    function fix(t) { return t.trim().toLowerCase() === from.toLowerCase() ? to : t.replace(re, function (m, a) { return a + to; }); }
    if (typeof v === 'string') return fix(v);
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) v[i] = renameIn(v[i], from, to); return v; }
    if (v && typeof v === 'object') {
      // rebuilt in place so the keys keep their order
      var pairs = Object.keys(v).map(function (x) {
        if (x === '_id' || x === '_from' || x === 'link') return [x, v[x]];
        return [x.trim().toLowerCase() === from.toLowerCase() ? to : x, renameIn(v[x], from, to)];
      });
      Object.keys(v).forEach(function (x) { delete v[x]; });
      pairs.forEach(function (pr) { v[pr[0]] = pr[1]; });
    }
    return v;
  }
  var ANON = ['Alex', 'Sam', 'Jordan', 'Riley', 'Casey', 'Morgan', 'Quinn', 'Avery', 'Rowan', 'Skyler', 'Jesse', 'Drew', 'Blake', 'Reese', 'Parker', 'Emerson', 'Harper', 'Sage', 'Logan', 'Charlie'];
  function anonName(name) {
    var used = {}; knownNames().forEach(function (n) { used[avKey(n)] = 1; }); used[avKey(name)] = 1; used[avKey(lsGet('my_name', ''))] = 1;
    var free = ANON.filter(function (n) { return !used[avKey(n)]; });
    return free.length ? free[Math.floor(Math.random() * free.length)] : 'Player ' + (10 + Math.floor(Math.random() * 90));
  }
  function forgetName(name) {
    fpWrite(fpRead().filter(function (x) { return avKey(x) !== avKey(name); }));
    hideName(name);
  }
  // Remove a linked player, and choose what happens to the games you played with them:
  // keep them as they are, keep them under a made-up name, or delete them.
  function unlinkAsk(name, onDone) {
    var r = FGHSync.linkOf(name), code = r ? r.code : null, n = gamesWith(name, code), s;
    var games = n + (n === 1 ? ' game' : ' games');
    function done(msg) { s.close(); sfx('good'); toast(msg); avRefresh(); if (onDone) onDone(); }
    function opt(ic, t, d, fn, cls) {
      return el('button', { type: 'button', class: 'lk-opt' + (cls ? ' ' + cls : ''), onclick: fn }, [el('span', { class: 'ic', html: icon(ic) }), el('span', { class: 'grow' }, [el('b', { text: t }), el('small', { text: d })])]);
    }
    var node = el('div', { class: 'lk' }, [
      el('div', { class: 'lk-top' }, [avEl(name, 'lg', 'var(--surface-3)'), el('div', null, [el('b', { text: name }), el('small', { text: n ? games + ' with ' + name + ' in your history' : 'No games with ' + name + ' in your history' })])]),
      el('div', { class: 'lk-opts' }, [
        opt('link', 'Just unlink', 'Keep the ' + (n ? games : 'games') + ' as they are. New games stop going to ' + poss(name) + ' history.', function () {
          histEach(function (key, e) { var ch = false; (Array.isArray(e.players) ? e.players : []).forEach(function (p) { if (p && p.link === code) { delete p.link; ch = true; } }); if (ch) e._ed = Date.now(); return ch; });
          FGHSync.linkRemove(name); done('Unlinked ' + name);
        }),
        opt('user', 'Unlink and hide their name', 'Keep the games, but ' + name + ' shows as a made-up name in them.', function () {
          var nn = anonName(name);
          histEach(function (key, e) {
            if (!hasPerson(e, name, code)) return false;
            (Array.isArray(e.players) ? e.players : []).forEach(function (p) { if (p && p.link === code) delete p.link; });
            renameIn(e, name, nn); e._ed = Date.now(); return true;
          });
          FGHSync.linkRemove(name); forgetName(name); forgetName(nn); done(n ? name + ' is now ' + nn + ' in past games' : 'Unlinked ' + name);
        }),
        opt('trash', 'Unlink and delete the games', n ? 'Delete all ' + games + ' with ' + name + ' from your history, on all your devices.' : 'There are no games to delete.', function () {
          if (!n) { FGHSync.linkRemove(name); forgetName(name); return done('Unlinked ' + name); }
          confirmSheet('Delete ' + games + ' with ' + name + '?', { ok: 'Delete', danger: true, body: 'This can’t be undone.' }).then(function (ok) {
            if (!ok) return;
            var by = {}, GH = window.GameHistory;
            histEach(function (key, e) { if (hasPerson(e, name, code)) (by[key] = by[key] || []).push(GH && GH.idOf ? GH.idOf(key, e) : e._id); return false; });
            if (GH && GH.remove) GH.remove(by);
            FGHSync.linkRemove(name); forgetName(name); done('Deleted ' + games);
          });
        }, 'danger')
      ])
    ]);
    s = sheet({ title: 'Remove ' + name, node: node, actions: [{ label: 'Cancel', cls: 'btn-ghost' }] });
  }
  // The Linked players list (account menu): tap someone to see their link, or remove them
  function linkedPanel(onChange) {
    var box = el('div', { class: 'lk-people' });
    function paint() {
      box.innerHTML = '';
      var list = linkedList();
      if (!list.length) { box.appendChild(el('button', { type: 'button', class: 'btn btn-soft btn-block', html: icon('qrscan') + '<span>Link a friend</span>', onclick: function () { friendSheet(); } })); return; }
      list.forEach(function (r) {
        box.appendChild(el('div', { class: 'lk-person' }, [
          el('button', { type: 'button', class: 'lk-who', onclick: function () { linkSheet(r.name, function () { paint(); if (onChange) onChange(); }); } }, [
            avEl(r.name, null, 'var(--surface-3)'),
            el('span', { class: 'grow' }, [el('b', { text: r.name }), el('small', { text: r.gone ? 'Their code stopped working' : !r.hs ? 'Waiting for them to accept' : (r.them && avKey(r.them) !== avKey(r.name) ? 'Their profile: ' + r.them : 'Linked') })])
          ]),
          el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Remove ' + r.name, title: 'Remove', html: icon('close'), onclick: function () { unlinkAsk(r.name, function () { paint(); if (onChange) onChange(); }); } })
        ]));
      });
    }
    paint();
    return box;
  }
  window.addEventListener('fghlinks', function () { Array.prototype.forEach.call(doc.querySelectorAll('.k-names[data-live]'), function (n) { if (n._paint) n._paint(); }); });
  // ── Family: parents and children ──
  // A parent manages a linked child's games from their own devices (sync.js: Parents): play time, sections and games
  // turned off, and the game timer, which starts on the child's devices within seconds. The child accepts first.
  function kidsMine() { return window.FGHSync && FGHSync.kids ? FGHSync.kids.list() : {}; }
  function pcRaw() { return window.FGHSync && FGHSync.parents ? FGHSync.parents.mine() : null; }
  function famBullets(name) {
    var you = !name;
    return el('div', { class: 'fam-can' }, [
      ['chart', you ? 'See your play time' : 'See ' + poss(name) + ' play time', 'Each day, and the time of day'],
      ['tiles', 'Turn games off', 'Whole sections or single games'],
      ['clock', you ? 'Set your game timer' : 'Set ' + poss(name) + ' game timer', 'It starts right away. Or cut games off now.']
    ].map(function (x) { return el('div', { class: 'fam-can-row' }, [el('span', { class: 'ic', html: icon(x[0]) }), el('span', { class: 'grow' }, [el('b', { text: x[1] }), el('small', { text: x[2] })])]); }));
  }
  function famPair(a, b) { return el('div', { class: 'lk-sent-pair fam-pair' }, [avEl(a, 'lg', 'var(--surface-3)'), el('span', { class: 'lk-sent-line' }, [el('i'), el('b', { html: icon('shield') })]), avEl(b, 'lg', 'var(--surface-3)')]); }
  // Family (profile menu): your parents, your children, and adding a child from your linked players
  function familySheet() {
    var node = el('div', { class: 'fam' }), s, pc = pcRaw(), kids = kidsMine(), me = lsGet('my_name', '').trim() || 'You';
    function row(ic, who, sub, fn, cls) { return el('button', { type: 'button', class: 'lk-who fam-row' + (cls ? ' ' + cls : ''), onclick: fn }, [avEl(who, null, 'var(--surface-3)'), el('span', { class: 'grow' }, [el('b', { text: who }), el('small', { text: sub })]), el('span', { class: 'chev', html: icon(ic || 'right') })]); }
    if (pc && Object.keys(pc.ask).length) {
      node.appendChild(el('div', { class: 'label k-sec', text: 'Waiting for you' }));
      Object.keys(pc.ask).forEach(function (c) { node.appendChild(row('right', pc.ask[c].name, 'wants to be your parent', function () { s.close(); setTimeout(function () { parentReqSheet(c); }, 320); }, 'hl')); });
    }
    if (pc && Object.keys(pc.parents).length) {
      node.appendChild(el('div', { class: 'label k-sec', text: 'Your parents' }));
      Object.keys(pc.parents).forEach(function (c) { node.appendChild(el('div', { class: 'lk-who fam-row still' }, [avEl(pc.parents[c].name, null, 'var(--surface-3)'), el('span', { class: 'grow' }, [el('b', { text: pc.parents[c].name }), el('small', { text: 'Can see your play time, turn games off and set your timer' })]), el('span', { class: 'chev', html: icon('shield') })])); });
    }
    var codes = Object.keys(kids);
    if (codes.length) {
      node.appendChild(el('div', { class: 'label k-sec', text: 'Your children' }));
      codes.forEach(function (c) { node.appendChild(row('right', kids[c].name, 'Play time, games and timer', function () { s.close(); setTimeout(function () { kidSheet(c); }, 320); })); });
    }
    var linked = linkedList().filter(function (r) { return r.hs && !kids[r.code] && !(pc && (pc.parents[r.code] || pc.ask[r.code])); });
    node.appendChild(el('div', { class: 'label k-sec', text: codes.length ? 'Add another child' : 'Add a child' }));
    if (!linked.length) node.appendChild(el('p', { class: 'muted fam-none', text: 'Link them first: in Frequent players, tap the link button next to their name. Then they show up here.' }));
    linked.forEach(function (r) { node.appendChild(row('plus', r.name, 'Linked player', function () { s.close(); setTimeout(function () { parentSetup(r.name, r.code); }, 320); })); });
    if (!codes.length && !(pc && Object.keys(pc.parents).length)) node.insertBefore(el('p', { class: 'muted', style: { margin: '0 0 6px' }, text: 'As a parent you can look after a child’s games from your own phone.' }), node.firstChild);
    s = sheet({ title: 'Family', node: node, actions: [{ label: 'Done', cls: 'btn-soft' }] });
  }
  function famStatus() {
    var pc = pcRaw(), n = Object.keys(kidsMine()).length;
    if (pc && Object.keys(pc.ask).length) return 'Request';
    if (pc && Object.keys(pc.parents).length) return 'Parent: ' + andList(Object.keys(pc.parents).map(function (c) { return pc.parents[c].name; }));
    return n ? n + (n === 1 ? ' child' : ' children') : '';
  }
  // Be their parent: their PIN (you can sign in to their account anyway) proves it; then they accept
  function parentSetup(name, code) {
    var me = lsGet('my_name', '').trim() || 'You', s;
    var inp = el('input', { class: 'input fam-pin', type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: '4', autocomplete: 'off', placeholder: '• • • •', 'aria-label': poss(name) + ' PIN' });
    var msg = el('p', { class: 'lk-msg' });
    var node = el('div', { class: 'lk fam' }, [famPair(me, name),
      el('p', { class: 'fam-lead', text: 'As ' + poss(name) + ' parent you can:' }), famBullets(name),
      el('label', { class: 'label', style: { display: 'block', margin: '14px 2px 4px' }, text: poss(name) + ' PIN' }), inp, msg,
      el('p', { class: 'muted fam-fine', text: name + ' accepts on their phone or tablet. If you’re signed in to ' + poss(name) + ' account somewhere, you can accept it there.' })]);
    function go() {
      if (!/^\d{4}$/.test(inp.value)) { msg.textContent = 'Type ' + poss(name) + ' 4-digit PIN'; inp.focus(); return; }
      msg.textContent = 'Checking…';
      FGHSync.kids.ask(code, inp.value, name).then(function (st) {
        s.close(); sfx('good'); haptic('success');
        setTimeout(function () { st === 'on' ? kidSheet(code) : toast('Sent. Waiting for ' + name + ' to accept'); }, 330);
      }).catch(function (e) { msg.textContent = (e && e.message) || 'Couldn’t reach ' + poss(name) + ' account. Try again.'; sfx('bad'); inp.select(); });
    }
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); msg.textContent = ''; });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    s = sheet({ title: 'Be ' + poss(name) + ' parent', node: node, actions: [{ label: 'Send request', primary: true, keep: true, onClick: go }, { label: 'Cancel', cls: 'btn-ghost' }] });
    setTimeout(function () { inp.focus(); }, 320);
  }
  // The child's side: a parent asked
  function parentReqSheet(code) {
    var pc = pcRaw(), a = pc && pc.ask[code]; if (!a) return;
    var me = lsGet('my_name', '').trim() || 'You', s;
    var node = el('div', { class: 'lk fam' }, [famPair(a.name, me),
      el('p', { class: 'fam-lead', text: 'They’ll be able to:' }), famBullets()]);
    function answer(yes) {
      return FGHSync.parents.answer(code, yes).then(function () { sfx(yes ? 'good' : 'tap'); if (yes) { haptic('success'); toast(a.name + ' is your parent here now'); } })
        .catch(function (e) { toast((e && e.message) || 'Couldn’t answer. Check your connection.'); sfx('bad'); });
    }
    s = sheet({ title: a.name + ' wants to be your parent', node: node, actions: [
      { label: 'Accept', primary: true, onClick: function () { answer(true); } },
      { label: 'Decline', cls: 'btn-ghost', onClick: function () { answer(false); } }] });
  }
  // A child's account, from their parent's device
  function kidSheet(code) {
    var K = kidsMine()[code]; if (!K) return;
    var name = K.name, me = lsGet('my_name', '').trim() || 'Parent', cur = null, s;
    var sub = el('small', { text: 'Loading…' }), body = el('div', { class: 'kd-body' });
    var node = el('div', { class: 'lk kd' }, [el('div', { class: 'lk-top' }, [avEl(name, 'lg', 'var(--surface-3)'), el('div', null, [el('b', { text: name }), sub])]), body]);
    function load() {
      FGHSync.kids.read(code).then(function (r) { cur = r; paint(); })
        .catch(function () { sub.textContent = 'Couldn’t reach ' + poss(name) + ' account'; body.innerHTML = ''; body.appendChild(el('button', { type: 'button', class: 'btn btn-soft btn-block', text: 'Try again', onclick: load })); });
    }
    function save(fn) {
      return FGHSync.kids.edit(code, fn).then(function (pc) { if (pc) cur.pc = pc; })
        .catch(function (e) { toast((e && e.message) || 'Couldn’t save. Check your connection.'); sfx('bad'); if (e && e.code === 'off') { cur.state = 'off'; } load(); });
    }
    function card(title, kids) { return el('section', { class: 'kd-card' }, [el('h3', { text: title })].concat(kids)); }
    function paint() {
      body.innerHTML = '';
      if (cur.state === 'pin') {
        sub.textContent = 'Their PIN changed';
        var inp = el('input', { class: 'input fam-pin', type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: '4', autocomplete: 'off', placeholder: '• • • •', 'aria-label': poss(name) + ' new PIN' }), msg = el('p', { class: 'lk-msg' });
        body.appendChild(el('p', { class: 'muted', text: 'Type ' + poss(name) + ' new PIN to keep looking after their games.' })); body.appendChild(inp); body.appendChild(msg);
        body.appendChild(el('button', { type: 'button', class: 'btn btn-primary btn-block', style: { marginTop: '10px' }, text: 'Continue', onclick: function () {
          msg.textContent = 'Checking…'; FGHSync.kids.ask(code, inp.value, name).then(function () { load(); }).catch(function (e) { msg.textContent = (e && e.message) || 'Try again'; sfx('bad'); });
        } }));
        return;
      }
      if (cur.state !== 'on') {
        sub.textContent = cur.state === 'ask' ? 'Waiting for ' + name + ' to accept' : name + ' said no';
        body.appendChild(el('p', { class: 'muted', text: cur.state === 'ask' ? 'Once ' + name + ' accepts on their phone or tablet, their play time, games and timer show up here.' : 'You’re not ' + poss(name) + ' parent here. You can ask again from Family.' }));
        body.appendChild(el('button', { type: 'button', class: 'btn btn-ghost btn-block', text: cur.state === 'ask' ? 'Take back the request' : 'Remove', onclick: function () { FGHSync.kids.end(code).then(function () { s.close(); toast(cur.state === 'ask' ? 'Request taken back' : 'Removed'); }); } }));
        return;
      }
      var pc = cur.pc, others = Object.keys(pc.parents).filter(function (c) { return pc.parents[c].name !== me; }).map(function (c) { return pc.parents[c].name; });
      sub.textContent = 'You’re their parent' + (others.length ? ', with ' + andList(others) : '');
      // play time: today, and the week at a glance (tap for the day-by-day screen)
      var U = usageOf(cur.prefs), d0 = new Date(), wk = 0, bars = el('span', { class: 'kd-spark', 'aria-hidden': 'true' }), vals = [];
      for (var i = 6; i >= 0; i--) { var v = sumDay(U[dayKey(new Date(d0.getTime() - i * 86400000))]); vals.push(v); wk += v; }
      var mx = Math.max(1800, Math.max.apply(null, vals)); vals.forEach(function (v, j) { bars.appendChild(el('i', { class: j === 6 ? 'now' : '', style: { height: (v ? Math.max(8, v / mx * 100) : 4) + '%' } })); });
      var G = gamesOf(cur.prefs), most = gamesTop(G, [dayKey(d0)]).slice(0, 2).map(function (x) { return gameLabel(G, x.id); });
      body.appendChild(el('button', { type: 'button', class: 'kd-time', onclick: function () { playTimeSheet(U, poss(name) + ' play time, all their devices', G); } }, [
        el('span', { class: 'grow' }, [el('small', { text: 'Today' }), el('b', { text: minsText(vals[6]) }), el('span', { text: most.length ? 'Mostly ' + andList(most) : 'This week ' + minsText(wk) })]), bars, el('span', { class: 'chev', html: icon('right') })]));
      // the timer: the same picker as your own, but it runs on their devices
      var tapi = { by: me, note: 'Starts on ' + poss(name) + ' devices right away. They see a countdown in the last two minutes, get one more minute to finish up, then games lock until you unlock them.',
        get: function () { var t = cur.pc && cur.pc.timer; if (!t || (!t.lock && Date.now() - t.end > 60000)) return null; var o = {}; for (var k in t) o[k] = t[k]; return o; },
        set: function (t) { cur.pc.timer = t; save(function (x) { x.timer = t; }); },
        lock: function () { return true; }, setLock: function () {},
        cut: function () { var now = Date.now(); tapi.set({ end: now, start: now, mins: 0, lock: true, cut: true, by: me }); toast(poss(name) + ' games are off'); } };
      body.appendChild(card('Game timer', [timerPanel(tapi)]));
      // games: whole sections, or single games
      var nCat = pc.cats.length, nGame = pc.games.length;
      var gl = el('div', { class: 'k-list' }, [
        el('button', { type: 'button', onclick: function () { kidCats(); } }, [el('span', { class: 'ic', html: icon('tiles') }), el('span', { text: 'Sections' }), el('span', { class: 'k-val', text: nCat ? nCat + ' off' : 'All on' })]),
        el('button', { type: 'button', onclick: function () { kidGames(); } }, [el('span', { class: 'ic', html: icon('gamepad') }), el('span', { text: 'Single games' }), el('span', { class: 'k-val', text: nGame ? nGame + ' off' : 'All on' })])]);
      body.appendChild(card('Games', [gl]));
      body.appendChild(el('button', { type: 'button', class: 'btn btn-ghost btn-block kd-end', text: 'Stop being ' + poss(name) + ' parent', onclick: function () {
        confirmSheet('Stop being ' + poss(name) + ' parent?', { ok: 'Stop', danger: true, body: others.length ? andList(others) + ' still looks after ' + poss(name) + ' games.' : 'Your timer and the games you turned off for ' + name + ' are lifted.' }).then(function (ok) {
          if (!ok) return; FGHSync.kids.end(code).then(function () { s.close(); toast('Done'); }).catch(function () { toast('Couldn’t reach ' + poss(name) + ' account'); });
        });
      } }));
    }
    function toggleList(arr, id) { var i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1); else arr.push(id); }
    var saveT = 0;
    function saveSoon() { clearTimeout(saveT); var cats = cur.pc.cats.slice(), games = cur.pc.games.slice(); saveT = setTimeout(function () { save(function (x) { x.cats = cats; x.games = games; }); }, 500); }
    function swRow(ic, title, small, on, fn, dis) {
      var b = el('button', { type: 'button', class: 'k-ord-sw', role: 'switch', 'aria-checked': String(on), 'aria-label': title, html: '<i class="sw"></i>', onclick: fn });
      if (dis) b.disabled = true;
      return el('div', { class: 'k-ord-row' + (on ? '' : ' off') }, [el('span', { class: 'ic' + (ic.indexOf('<') === 0 ? ' gic' : ''), html: ic.indexOf('<') === 0 ? ic : icon(ic) }), el('span', { class: 'grow' }, [el('b', { text: title })].concat(small ? [el('small', { text: small })] : [])), b]);
    }
    function kidCats() {
      var box = el('div', { class: 'k-ord' });
      function p() {
        box.innerHTML = '';
        (typeof GAME_CATS !== 'undefined' ? GAME_CATS : []).forEach(function (c) {
          var on = cur.pc.cats.indexOf(c.id) < 0;
          box.appendChild(swRow(c.id, c.name, on ? '' : 'Off for ' + name, on, function () { toggleList(cur.pc.cats, c.id); sfx('tap'); haptic('light'); p(); saveSoon(); }));
        });
      }
      p();
      sheet({ title: poss(name) + ' sections', node: el('div', null, [el('p', { class: 'muted', style: { margin: '0 0 6px' }, text: 'A section that’s off leaves ' + poss(name) + ' home screen, and its games won’t open.' }), box]), actions: [{ label: 'Done', cls: 'btn-soft' }], onClose: function () { paint(); } });
    }
    function kidGames() {
      var q = el('input', { class: 'input', type: 'search', placeholder: 'Find a game', autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Find a game' }), box = el('div', { class: 'k-ord kd-games' });
      var all = (typeof GAMES !== 'undefined' ? GAMES : []).filter(function (g) { return !g.hidden; });
      function p() {
        var t = q.value.trim().toLowerCase(); box.innerHTML = '';
        (typeof GAME_CATS !== 'undefined' ? GAME_CATS : [{ id: null, name: '' }]).forEach(function (c) {
          var gs = all.filter(function (g) { return (c.id == null || g.cat === c.id) && (!t || g.name.toLowerCase().indexOf(t) >= 0); }); if (!gs.length) return;
          var secOff = cur.pc.cats.indexOf(c.id) >= 0;
          box.appendChild(el('div', { class: 'label k-sec' }, [el('span', { text: c.name }), secOff ? el('small', { class: 'k-sec-off', text: 'This section is turned off' }) : null]));
          gs.forEach(function (g) {
            var on = !secOff && cur.pc.games.indexOf(g.id) < 0;
            box.appendChild(swRow(window.GameIcon ? GameIcon(g.id) : 'gamepad', g.name, secOff ? '' : on ? '' : 'Off for ' + name, on, function () { toggleList(cur.pc.games, g.id); sfx('tap'); haptic('light'); p(); saveSoon(); }, secOff));
          });
        });
        if (!box.firstChild) box.appendChild(el('p', { class: 'muted', text: 'No game called that.' }));
      }
      q.addEventListener('input', p); p();
      sheet({ title: poss(name) + ' games', node: el('div', null, [q, box]), actions: [{ label: 'Done', cls: 'btn-soft' }], onClose: function () { paint(); } });
    }
    s = sheet({ title: 'Parent controls', node: node, actions: [{ label: 'Done', cls: 'btn-soft' }] });
    load();
  }
  // a child answered, or a parent changed your controls: say so (on whatever screen)
  window.addEventListener('fghkids', function (e) { var d = e.detail || {}; if (!d.name) return; toast(d.yes ? d.name + ' accepted. You’re their parent here.' : d.name + ' said no'); if (d.yes) { sfx('good'); haptic('success'); } });
  // Games others recorded with you, waiting for your OK
  function reviewSheet(onDone) {
    var list = window.FGHSync && FGHSync.linkPending ? FGHSync.linkPending() : [], box = el('div', { class: 'lk-rev' }), s;
    function paint() {
      list = FGHSync.linkPending(); box.innerHTML = '';
      if (!list.length) { box.appendChild(el('p', { class: 'muted', text: 'Nothing waiting.' })); return; }
      list.forEach(function (it) {
        // (the game, then who won, who sent it and when, and each player with their score as a chip of its own)
        var g = findGameSafe(histGameId(it.key)), e = it.entry, ps = el('span', { class: 'lk-ps' }, (e.players || []).map(function (p) { return el('span', null, [el('span', { text: p.name }), p.score != null ? el('b', { text: String(p.score) }) : null]); }));
        box.appendChild(el('div', { class: 'lk-item' }, [
          el('div', { class: 'grow' }, [el('b', { text: g ? g.name : it.key }), e.winner ? el('small', { text: e.winner + ' won' }) : null, el('small', { text: 'From ' + it.from + ' on ' + fmtDate(e._date || it.at) }), ps]),
          el('div', { class: 'lk-btns' }, [
            el('button', { type: 'button', class: 'btn btn-primary btn-sm', text: 'Add', onclick: function () { FGHSync.linkAccept(it.id); sfx('good'); paint(); if (onDone) onDone(); } }),
            el('button', { type: 'button', class: 'btn btn-ghost btn-sm', text: 'Not me', onclick: function () { FGHSync.linkDecline(it.id); sfx('tap'); paint(); if (onDone) onDone(); } })])]));
      });
    }
    paint();
    s = sheet({ title: 'Games to review', node: box, actions: [{ label: 'Done', cls: 'btn-soft' }] });
  }
  // History keys that aren't game ids, and synced gh_ keys that aren't game results
  var GH_GAME = { sol: 'solitaire', fc: 'freecell', ht: 'hearts', sp: 'spades', gin: 'gin-rummy', rm: 'gin-rummy', eu: 'euchre',
    wz: 'wizard', f7: 'flip7', fivecrwns: 'five-crowns', rk: 'rook', p10: 'phase10', mg: 'minigolf', dond: 'dealornodeal',
    wof: 'wheeloffortune', c4: 'connectfour', cs_sc: 'scorecard', sc: 'scorecard', mj4: 'mahjong4' };
  var GH_SKIP = { casino_ledger: 1, dedup_v1: 1 };
  function histGameId(key) { return GH_GAME[key] || key; }

  // Originals of uploaded photos stay on this device (IndexedDB), so a photo can be cropped again from the whole
  // picture; only the small cropped circle (and where it was cut from) syncs.
  var avDB = null;
  function avStore() {
    if (avDB) return avDB;
    avDB = new Promise(function (ok, no) {
      try { var rq = indexedDB.open('fgh_avatar', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('orig'); }; rq.onsuccess = function () { ok(rq.result); }; rq.onerror = function () { no(rq.error); }; } catch (e) { no(e); }
    });
    return avDB;
  }
  function avOrig(id, blob) {
    return avStore().then(function (db) { return new Promise(function (ok) {
      var tx = db.transaction('orig', blob === undefined ? 'readonly' : 'readwrite'), st = tx.objectStore('orig');
      var rq = blob === undefined ? st.get(id) : blob === null ? st.delete(id) : st.put(blob, id);
      rq.onsuccess = function () { ok(blob === undefined ? rq.result || null : true); }; rq.onerror = function () { ok(null); };
    }); }).catch(function () { return null; });
  }

  // Crop a photo to a circle: drag to move it, pinch / scroll / the slider to zoom. Hands back a small square JPEG,
  // where it was cut from ({u, v, z}: the circle's centre as a fraction of the picture, and the zoom) and, for a new
  // upload (o.keep), a sized-down copy of the whole picture to crop again later.
  function avCrop(src, done, o) {
    o = o || {};
    var url = typeof src === 'string' ? src : URL.createObjectURL(src), own = typeof src !== 'string', img = new Image();
    img.onerror = function () { if (own) URL.revokeObjectURL(url); toast('That picture couldn’t be opened'); };
    img.onload = function () {
      var W = img.naturalWidth, H = img.naturalHeight; if (!W || !H) return img.onerror();
      var ov = el('div', { class: 'av-crop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Crop your photo' });
      var stage = el('div', { class: 'avc-stage' }), pic = el('img', { class: 'avc-img', src: url, alt: '', draggable: 'false' }), ring = el('div', { class: 'avc-ring' });
      var zoom = el('input', { type: 'range', min: '1', max: '4', step: '0.01', value: '1', 'aria-label': 'Zoom' });
      stage.appendChild(pic); stage.appendChild(ring);
      ov.appendChild(el('div', { class: 'avc-head', text: o.again ? 'Move and zoom to adjust' : 'Move and zoom to fit the circle' }));
      ov.appendChild(stage);
      ov.appendChild(el('div', { class: 'avc-zoom' }, [el('span', { html: icon('minus') }), zoom, el('span', { html: icon('plus') })]));
      var acts = el('div', { class: 'avc-acts' }, [
        el('button', { type: 'button', class: 'btn btn-ghost grow', text: 'Cancel', onclick: function () { finish(false); } }),
        el('button', { type: 'button', class: 'btn btn-primary grow', text: o.again ? 'Done' : 'Use photo', onclick: function () { finish(true); } })]);
      ov.appendChild(acts);
      doc.body.appendChild(ov);
      var S = 0, D = 0, base = 1, z = 1, x = 0, y = 0, placed = false;
      function measure() {
        var was = base;
        S = stage.clientWidth; D = S * 0.84; base = D / Math.min(W, H); pic.style.width = (W * base) + 'px'; pic.style.height = (H * base) + 'px';
        if (placed && was) { x *= base / was; y *= base / was; }   // the device turned: the same part of the picture stays in the circle
        if (!placed && o.init) { z = Math.max(1, Math.min(4, o.init.z || 1)); var sc = base * z; x = (W / 2 - o.init.u * W) * sc; y = (H / 2 - o.init.v * H) * sc; }
        placed = true; clamp(); draw();
      }
      function clamp() { var sc = base * z, mx = Math.max(0, (W * sc - D) / 2), my = Math.max(0, (H * sc - D) / 2); x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); }
      function draw() { pic.style.transform = 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) scale(' + z + ')'; zoom.value = String(z); }
      function setZ(nz) { z = Math.max(1, Math.min(4, nz)); clamp(); draw(); }
      zoom.addEventListener('input', function () { setZ(parseFloat(zoom.value) || 1); });
      stage.addEventListener('wheel', function (e) { e.preventDefault(); setZ(z * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
      var pts = {}, last = null, pinch = null;
      stage.addEventListener('pointerdown', function (e) { stage.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; last = { x: e.clientX, y: e.clientY }; pinch = null; });
      stage.addEventListener('pointermove', function (e) {
        if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var ids = Object.keys(pts);
        if (ids.length >= 2) {
          var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch) setZ(pinch.z * d / pinch.d); else pinch = { d: d || 1, z: z };
          return;
        }
        if (last) { x += e.clientX - last.x; y += e.clientY - last.y; clamp(); draw(); }
        last = { x: e.clientX, y: e.clientY };
      });
      function up(e) { delete pts[e.pointerId]; pinch = null; var ids = Object.keys(pts); last = ids.length ? pts[ids[0]] : null; }
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      window.addEventListener('resize', measure);
      requestAnimationFrame(function () { ov.classList.add('show'); measure(); });
      function finish(ok) {
        window.removeEventListener('resize', measure);
        var out = null, at = null;
        if (ok) {
          var sc = base * z, side = D / sc, cxI = W / 2 - x / sc, cyI = H / 2 - y / sc;
          var cv = el('canvas'); cv.width = cv.height = AV_PX;
          var cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(img, cxI - side / 2, cyI - side / 2, side, side, 0, 0, AV_PX, AV_PX);
          try { out = cv.toDataURL('image/jpeg', 0.82); } catch (e) { out = null; }
          at = { u: +(cxI / W).toFixed(4), v: +(cyI / H).toFixed(4), z: +z.toFixed(3) };
        }
        var keep = null;
        if (out && o.keep) {
          // the whole picture, at most 1600 px on its long side, for cropping again
          var k = Math.min(1, 1600 / Math.max(W, H)), kc = el('canvas'); kc.width = Math.round(W * k); kc.height = Math.round(H * k);
          kc.getContext('2d').drawImage(img, 0, 0, kc.width, kc.height);
          keep = new Promise(function (r) { try { kc.toBlob(function (b) { r(b); }, 'image/jpeg', 0.86); } catch (e) { r(null); } });
        }
        ov.classList.remove('show'); setTimeout(function () { ov.remove(); if (own) URL.revokeObjectURL(url); }, 250);
        if (out) done(out, at, keep);
      }
    };
    img.src = url;
  }

  handoff.close = function () { var c = doc.querySelector('.k-ho'); if (c) c.remove(); };


  // ── Kit.marquee: an ticker strip you can swipe ─────────────────────────────────────────────────────────────
  // Kit.marquee(host, {dir: -1 left (default) | 1 right, speed: px a second, make(item) -> element, id(item)})
  // menu: {title, options() -> [{id, label, sub, group, icon | img (imgSize [w, h]) | glyph, color, tone: 'up' | 'down' | 'live', dim: nothing in it now}], value() -> id, pick(id)}: a key at the strip's right end names what it shows
  // and opens a choice of what else it could (set its words with .label(text)).
  // -> {set(items, fresh), label(text)}. The strip runs on its own clock and is fed an item at a time at the edge it comes in from, so a
  // fresh list never restarts it: what's showing rolls on (redrawn with the new figures) and the new list follows.
  // A finger stops it and drags it; let go and it carries on with the swipe's speed, easing back to its own pace.
  var MQ = [], mqRaf = 0, mqLast = 0, mqStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function marquee(host, o) {
    o = o || {};
    var base = (o.dir === 1 ? 1 : -1) * (o.speed || 38), lead = base > 0, run = el('div', { class: 'k-mq-run' });
    var m = { host: host, x: -41, v: base, q: [], by: {}, i: 0, p: 0, key: null, drag: null, noClick: false };
    var idOf = o.id || function (it) { return it.id; };
    host.classList.add('k-mq'); host.insertBefore(run, host.firstChild);
    function make(id) { var it = m.by[id]; if (it == null) return null; var e = o.make(it); e._mq = id; return e; }
    // the next item at an end: the end it comes in from takes the list forwards, the other end backwards
    function next(atLead) {
      var n = m.q.length; if (!n) return null; var id;
      if (atLead) { id = m.q[m.i % n]; m.i = (m.i + 1) % n; } else { id = m.q[(m.p % n + n) % n]; m.p = (m.p - 1 + n) % n; }
      return make(id);
    }
    function gone(atLead) { var n = m.q.length; if (!n) return; if (atLead) m.i = (m.i - 1 + n) % n; else m.p = (m.p + 1) % n; }
    m.fill = function () {
      var W = host.clientWidth || innerWidth;
      for (var k = 0; k < 80; k++) {
        var first = run.firstChild, last = run.lastChild, rw = run.scrollWidth;
        if (m.x > -40) { var a = next(lead); if (!a) break; run.insertBefore(a, first); m.x -= a.offsetWidth; continue; }
        if (m.x + rw < W + 40) { var b = next(!lead); if (!b) break; run.appendChild(b); continue; }
        if (first && run.children.length > 1 && m.x + first.offsetWidth < -160) { m.x += first.offsetWidth; first.remove(); gone(lead); continue; }
        if (last && run.children.length > 1 && m.x + rw - last.offsetWidth > W + 160) { last.remove(); gone(!lead); continue; }
        break;
      }
      run.style.transform = 'translate3d(' + m.x.toFixed(1) + 'px,0,0)';
    };
    m.tick = function (dt) {
      if (!m.drag) {
        m.v += ((mqStill ? 0 : base) - m.v) * (1 - Math.exp(-dt / 0.55));   // a swipe's speed wears off into the strip's own
        m.x += m.v * dt;
      }
      m.fill();
    };
    // the finger: down stops it, sideways drags it (up and down still scroll the page), the swipe's speed carries on
    host.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      m.noClick = false; m.v = 0;
      if (m.still) return;
      m.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lx: e.clientX, moved: false, vs: [] };
    });
    host.addEventListener('pointermove', function (e) {
      var d = m.drag; if (!d || e.pointerId !== d.id) return;
      if (!d.moved) {
        var ax = Math.abs(e.clientX - d.x0), ay = Math.abs(e.clientY - d.y0);
        if (ay > ax && ay > 6) { m.drag = null; return; }
        if (ax < 6) return;
        d.moved = true; try { host.setPointerCapture(e.pointerId); } catch (er) {}
      }
      var dx = e.clientX - d.lx; d.lx = e.clientX;
      m.x += dx; d.vs.push([e.timeStamp, dx]); if (d.vs.length > 12) d.vs.shift();
      m.fill();
    });
    function up(e) {
      var d = m.drag; if (!d || e.pointerId !== d.id) return;
      m.drag = null;
      if (!d.moved) return;
      m.noClick = true;
      var now = e.timeStamp, sum = 0, t0 = now;
      d.vs.forEach(function (sm) { if (now - sm[0] < 100) { sum += sm[1]; t0 = Math.min(t0, sm[0]); } });
      m.v = now - t0 > 10 ? Math.max(-4000, Math.min(4000, sum / ((now - t0) / 1000))) : 0;
    }
    host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
    host.addEventListener('click', function (e) { if (m.noClick && !e.target.closest('.k-mq-tab')) { m.noClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
    var tab = null;
    if (o.menu) {
      tab = el('button', { type: 'button', class: 'k-mq-tab', 'aria-label': 'Choose what this strip shows' }, [el('span'), el('i', { html: icon('down') })]);
      // (its own: a press here neither stops nor drags the strip)
      ['pointerdown', 'pointermove', 'pointerup'].forEach(function (t) { tab.addEventListener(t, function (e) { e.stopPropagation(); }); });
      tab.addEventListener('click', function (e) {
        e.stopPropagation(); sfx('tap');
        // the choices as a little control board: grouped under caps headings, each tile with its mark (an icon, a
        // logo or a glyph), its name and an LED readout of what's in it now; the one on air lit
        var box = el('div', { class: 'k-mq-opts' }), cur = o.menu.value(), sh = null, groups = [], byG = {};
        o.menu.options().forEach(function (op) { var g = op.group || ''; if (!byG[g]) { byG[g] = []; groups.push(g); } byG[g].push(op); });
        groups.forEach(function (g) {
          var ops = byG[g], logos = ops.every(function (op) { return op.img; });
          // (three to a group: three across, standing tiles; otherwise two across, an odd last one the full width)
          var grid = el('div', { class: 'k-mq-g' + (logos ? ' logos' : ops.length === 3 ? ' three' : '') });
          if (g) box.appendChild(el('div', { class: 'k-mq-h', text: g }));
          ops.forEach(function (op) {
            var mark = op.img ? el('img', { src: op.img, alt: '' }) : el('span', { class: 'ic', style: op.color ? { background: op.color, color: '#fff' } : null, html: op.icon ? icon(op.icon) : esc(op.glyph || '') });
            if (op.img) mark.onerror = function () { mark.replaceWith(el('span', { class: 'ic', text: op.label.slice(0, 1) })); };
            // (a logo given its size sits in a slot of the same height in every tile, so the names line up)
            if (op.img && op.imgSize) { mark.style.width = op.imgSize[0] + 'px'; mark.style.height = op.imgSize[1] + 'px'; mark = el('span', { class: 'k-mq-slot' }, [mark]); }
            grid.appendChild(el('button', { type: 'button', class: 'k-mq-opt' + (logos ? ' k-mq-lg' : '') + (op.tone ? ' k-mq-' + op.tone : '') + (op.dim ? ' k-mq-dim' : '') + (op.id === cur ? ' on' : ''), onclick: function () {
              haptic('light'); sfx('pop'); if (sh) sh.close(); if (op.id !== cur) o.menu.pick(op.id);
            } }, [mark, el('span', { class: 'tx' }, [el('b', { text: op.label }), op.sub ? el('small', { text: op.sub }) : null])]));
          });
          box.appendChild(grid);
        });
        sh = sheet({ title: o.menu.title || 'Show on this strip', node: box });
      });
      host.appendChild(tab);
    }
    MQ.push(m);
    if (!mqRaf) mqRaf = requestAnimationFrame(function frame(t) {
      var dt = mqLast ? Math.min(0.1, (t - mqLast) / 1000) : 0; mqLast = t;
      MQ.forEach(function (q) { if (q.q.length && q.host.isConnected && q.host.offsetParent !== null) q.tick(dt); });
      mqRaf = requestAnimationFrame(frame);
    });
    return {
      speed: function () { return m.v; },   // (px a second now: tests)
      // its words, and a logo before them when there is one (a league)
      label: function (t, img, size) {
        if (!tab) return; var sp = tab.firstChild; sp.innerHTML = ''; sp.appendChild(el('b', { class: 't', text: t }));
        if (img) { var im = el('img', { src: img, alt: '', style: size ? { width: size[0] + 'px', height: size[1] + 'px', maxWidth: 'none' } : null }); im.onerror = function () { im.remove(); }; sp.insertBefore(im, sp.firstChild); }
      },
      // fresh: start over with these now (a different choice of what the strip shows), rather than roll them in
      // still: a single line that stands still at the start of the strip (a "nothing here" note is said once, not
      // repeated across it)
      set: function (items, fresh, still) {
        items = items || [];
        if (still) { m.still = true; m.q = []; m.key = null; m.by = {}; items.forEach(function (it) { m.by[idOf(it)] = it; });
          run.innerHTML = ''; var one = items[0] && make(idOf(items[0])); if (one) run.appendChild(one); m.x = 0; m.v = 0;
          run.style.transform = 'translate3d(0,0,0)'; host.classList.add('k-mq-still'); return; }
        if (m.still) { m.still = false; fresh = true; host.classList.remove('k-mq-still'); }
        if (fresh) { run.innerHTML = ''; m.x = -41; m.v = base; m.key = null; }
        var ids = items.map(idOf), key = ids.join('\u0001');
        m.by = {}; items.forEach(function (it, j) { m.by[ids[j]] = it; });
        if (key !== m.key) { m.key = key; m.q = ids; m.i = 0; m.p = ids.length - 1; }
        // what's showing, with the new figures (an item no longer listed rolls off as it was)
        [].slice.call(run.children).forEach(function (c) { var n = make(c._mq); if (n) c.replaceWith(n); });
        if (ids.length) m.fill(); else { run.innerHTML = ''; m.x = -41; }
      }
    };
  }

  // ── Kit.pull: pull down to check again ────────────────────────────────────────────
  // Tim, 2026-12-31: "where appropriate can we include pull to refresh like on the home page? to check for open tables, etc?"
  // Pulled down from the very top of a page, its content comes with the finger and a die rolls in the gap, turning gold once
  // letting go will check. Let go, it tumbles while the page asks the network, and lands on the answer: gold pips for how many
  // new things came in, a tick when nothing did, a gray crossed-out cloud when it couldn't reach anything, an arrow when a new
  // version is on its way. No words (a screen reader hears them).
  //   o: {on: element whose touches count (default the page), move: element(s) or fn that go down with the finger,
  //       can: fn -> bool, not: selector left alone, run: fn -> Promise<{n: new things, off: couldn't reach, up: new version}>,
  //       part: fn -> the same, for what has come in by then, late: how long it waits (ms)}
  // The die never waits past LATE: it lands on what part() says (or the cloud), and whatever comes in later is still shown.
  // Returns {stop}; it lets go of the page by itself once what it moves is gone.
  var PULL_PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function pullFace(v) {
    if (typeof v === 'number') return v > 6 ? '<b>' + (v > 99 ? 99 : v) + '</b>' : '<span>' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return PULL_PIPS[v].indexOf(i) >= 0 ? '<u></u>' : '<s></s>'; }).join('') + '</span>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + { ok: '<path d="M19 7 10 17l-5-5"/>', up: '<path d="M12 19V6M6 11.5 12 5.500l6 6"/>', off: '<path d="M17 18.500H9A6 6 0 0 1 5.3 7.700M10 5.800a6 6 0 0 1 5.3 4.700H17a4 4 0 0 1 3.3 6.200M4 3l16 18"/>' }[v] + '</svg>';
  }
  function pull(o) {
    var REST = 66, ARM = 58, MIN = 450, LATE = o.late || 5000, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var st = null, busy = false, dead = false, P = null, d = 0, raf = 0;
    if (DEMO || IN_SHEET) return { stop: function () {} };
    function moved() { var m = typeof o.move === 'function' ? o.move() : o.move; return [].concat(m || []).filter(function (n) { return n && n.isConnected; }); }
    // from the very top only: nothing under the finger, nor the page, is scrolled down
    function atTop(t) {
      for (var n = t; n && n.nodeType === 1 && n !== doc.documentElement; n = n.parentElement) if (n.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return false;
      return (window.scrollY || 0) <= 0;
    }
    function mount() {
      var m = moved()[0], r = m.getBoundingClientRect(), sides = [5, 2, 3, 4, 6];
      var cube = el('div', { class: 'k-pull-d' }, ['front', 'right', 'left', 'top', 'bottom', 'back'].map(function (s, i) { return el('i', { class: 'f-' + s, html: pullFace(i ? sides[i - 1] : 1) }); }));
      P = { el: el('div', { class: 'k-pull' + (calm ? ' calm' : ''), 'aria-hidden': 'true' }, [el('i', { class: 'k-pull-ring' }), el('div', { class: 'k-pull-h' }, [cube])]), cube: cube, rx: 0, ry: 0, y: Math.max(r.top + (parseFloat(getComputedStyle(m).paddingTop) || 0), 0), m: moved() };
      P.el.style.left = r.left + r.width / 2 + 'px'; doc.body.appendChild(P.el);
      root.classList.add('k-pulling');
    }
    function turn() { if (!calm) P.cube.style.transform = 'rotateX(-15deg) rotateY(-18deg) rotateX(' + P.rx.toFixed(1) + 'deg) rotateY(' + P.ry.toFixed(1) + 'deg)'; }
    function put(y, ease) {
      d = y;
      P.m.forEach(function (n) { n.style.transition = ease ? 'translate ' + ease : 'none'; n.style.translate = y ? '0 ' + y.toFixed(1) + 'px' : ease ? '0 0' : ''; });
      var k = Math.max(0, Math.min(1, (y - 12) / (ARM - 12)));
      P.el.style.transition = ease ? 'transform ' + ease + ',opacity .2s' : 'none';
      P.el.style.transform = 'translate(-50%,-50%) translateY(' + (P.y + y / 2 - 4).toFixed(1) + 'px) scale(' + (.35 + .65 * k).toFixed(3) + ')'; P.el.style.opacity = Math.min(1, k * 2.2).toFixed(2);
    }
    function away() {
      var p = P; if (!p) return;
      put(0, calm ? '.2s linear' : '.4s cubic-bezier(.2,.9,.25,1)');
      setTimeout(function () { p.m.forEach(function (n) { n.style.transition = ''; n.style.translate = ''; }); p.el.remove(); if (P === p) P = null; busy = false; root.classList.remove('k-pulling'); try { window.dispatchEvent(new CustomEvent('kit-pull-end')); } catch (e) {} }, 420);
    }
    function say(t) { var s = doc.getElementById('k-pull-say'); if (!s) { s = el('div', { id: 'k-pull-say', class: 'sr-only', role: 'status' }); doc.body.appendChild(s); } s.textContent = t; }
    function land(v) {
      cancelAnimationFrame(raf);
      var face = v.n > 0 ? v.n : v.off ? 'off' : v.up ? 'up' : 'ok', kind = v.n > 0 || (v.up && !v.off) ? 'new' : v.off ? 'off' : 'ok';
      P.cube.firstChild.innerHTML = pullFace(face); P.el.classList.remove('arm', 'go'); P.el.classList.add('is-' + kind);
      say(v.n > 0 ? v.n + ' new' : v.off ? 'Couldn’t check. Look at your connection.' : v.up ? 'A new version is on its way' : 'Nothing new');
      if (calm) turned(); else {
        // on from where the tumble has got to, forward, to the front face
        P.rx = -360 * Math.ceil((-P.rx + 200) / 360); P.ry = 360 * Math.ceil((P.ry + 120) / 360);
        P.cube.style.transition = 'transform .56s cubic-bezier(.2,1.25,.4,1)'; turn(); setTimeout(turned, 430);
      }
      function turned() { if (!P) return; P.el.classList.add('down'); haptic(kind === 'new' ? 'success' : kind === 'off' ? 'error' : 'light'); setTimeout(away, kind !== 'ok' ? 900 : calm ? 800 : 500); }
    }
    function check() {
      busy = true; P.el.classList.add('arm', 'go'); put(REST, calm ? '.15s linear' : '.32s cubic-bezier(.3,1.5,.5,1)'); sfx('roll'); haptic('medium'); say('Checking');
      var t0 = performance.now(), last = t0;
      if (!calm) (function spin(t) { var dt = Math.min(50, Math.max(0, (t || last) - last)); last = t || last; P.rx -= dt * .62; P.ry += dt * .37; turn(); raf = requestAnimationFrame(spin); })();
      var late = new Promise(function (r) { setTimeout(function () { r((o.part && o.part()) || { off: 1 }); }, LATE); });
      Promise.race([Promise.resolve().then(o.run), late]).catch(function (e) { console.warn('[pull]', e); return { off: 1 }; }).then(function (v) {
        setTimeout(function () { if (P) land(v || {}); }, Math.max(0, MIN - (performance.now() - t0)));
      });
    }
    function start(e) {
      st = null; if (dead) return;
      if (!moved().length) { if (!P && o.on == null) stop(); return; }
      var t = e.target; if (busy || P || e.touches.length > 1 || !t || !t.closest || (o.can && !o.can()) || t.closest('input,textarea,select,.k-scrim,.gbar' + (o.not ? ',' + o.not : '')) || doc.querySelector('.k-scrim')) return;
      // (on a page of its own: a finger on what it moves, or on the bare page round it)
      if (o.on == null && !moved().some(function (n) { return n.contains(t) || t.contains(n); })) return;
      st = { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false, arm: false };
    }
    function move(e) {
      if (!st) return;
      if (e.touches.length > 1 || !moved().length) { if (st.on) away(); st = null; return; }
      var dx = e.touches[0].clientX - st.x, dy = e.touches[0].clientY - st.y;
      if (!st.on) {
        if (Math.abs(dx) + Math.abs(dy) < 6) return;
        if (dy <= Math.abs(dx) * 1.2 || !atTop(e.target) || (o.can && !o.can())) { st = null; return; }
        st.on = true; st.y += dy; dy = 0; mount();
      }
      if (e.cancelable) e.preventDefault();
      var y = dy > 0 ? 132 * (1 - Math.exp(-dy / 172)) : 0, arm = y >= ARM;
      P.rx = -y * 2.7; P.ry = y * .15; turn(); put(y);
      if (arm !== st.arm) { st.arm = arm; P.el.classList.toggle('arm', arm); haptic('light'); if (arm) sfx('tick', .5); }
    }
    function end(e) {
      if (!st) return; var s = st; st = null;
      if (!s.on || !P) return;
      if (s.arm && e.type === 'touchend') check(); else { busy = true; away(); }
    }
    var on = o.on || doc;
    on.addEventListener('touchstart', start, { passive: true });
    on.addEventListener('touchmove', move, { passive: false });
    on.addEventListener('touchend', end); on.addEventListener('touchcancel', end);
    function stop() { dead = true; st = null; on.removeEventListener('touchstart', start); on.removeEventListener('touchmove', move); on.removeEventListener('touchend', end); on.removeEventListener('touchcancel', end); }
    return { stop: stop };
  }

  window.Kit = {
    seats: { open: seatsSheet, turn: seatTurn, again: seatAgain, marks: seatMarks, plan: seatPlan, reseat: reseat, strip: seatStrip, bar: seatBar },
    netTurns: netTurns, netQuit: netQuit, away: away, awayNote: awayNote, awayFace: awFace, awaySeat: awaySeat, turnsMark: turnsMark, turnBanner: turnBanner, turnBadge: turnBadge, badgeAsk: badgeAsk, notify: notifySheet, notifyStatus: notifyStatus, inbox: inboxSheet, inboxNew: inboxNew,
    pull: pull, marquee: marquee, glide: glide, init: init, keepAwake: keepAwake, setup: setup, cashOut: cashOutBtn, fitText: fitText, inkFor: inkFor, modes: modes, depth: depth, win: win, winClear: winPeekClear, sheet: sheet, confirm: confirmSheet, toast: toast, callout: callout, moment: moment,
    confetti: confetti, sfx: sfx, _sounds: soundsLoaded, haptic: haptic, card: card, joker: joker, cardFace: cardFace, die: die, color: playerColor, el: el, esc: esc, poss: poss, icon: icon, catName: catName, avatar: { el: avEl, fill: avFill, html: avHTML, color: avColor, edit: avatarEdit, has: function (n) { return !!avRec(n); } },
    defaults: { sheet: defaultsSheet, get: setupSaved }, setupPage: function (g) { return g && g.play && SETUP_PAGES.indexOf(g.play) >= 0 ? g.play : null; }, prefs: function () { defaultsSheet(); }, homeSheet: homeSheet, sortCat: sortCat, timerSheet: timerSheet, timerStatus: timerStatus, homeStatus: homeStatus, playTime: playTimeSheet, playToday: playToday, playing: playing, cats: catsOrdered, catOn: catOn, timer: { get: timerGet, set: timerSet }, dragGrip: dragGrip, gameOn: gameOn, family: familySheet, familyStatus: famStatus, kids: { open: kidSheet, setup: parentSetup, request: parentReqSheet },
    initials: { of: iniOf, set: iniSet }, player: curPlayer, players: function () { return curPlayers.slice(); },
    snap: { now: function () { snapS.id = snapS.id || (game && game.id); snapS.dirty = true; return snapTake(); }, target: function () { return snapTarget(); }, crop: function () { return snapCrop(snapTarget()); }, hide: function () { var l = snapHideOn(); l.forEach(function (e) { e.removeAttribute('data-ksh'); }); return l; }, busy: function () { return snapBusy(); }, moving: function () { return snapMoving(); } },
    tour: tour, demo: demo, demoScript: demoScript, hasDemo: hasDemo, demoSeen: demoSeen, demoHref: demoHref, inDemo: function () { return DEMO; }, inSheet: function () { return IN_SHEET; },
    sheetCarry: function (name, fn) { if (IN_SHEET) CARRY[name] = fn; },
    sheetTake: function (name) { if (!CARRIED || !CARRIED.v || !(name in CARRIED.v)) return null; var v = CARRIED.v[name]; delete CARRIED.v[name]; return v; }, links: { link: linkSheet, friend: friendSheet, profile: profileSheet, review: reviewSheet, fromUrl: linkFromUrl, request: requestSheet, on: linksOn, initials: initialsSheet, panel: linkedPanel, list: linkedList, remove: unlinkAsk }, histGame: histGameId, histSkip: GH_SKIP, fmtDur: fmtDur, cpuNameList: function () { return CPU_NAMES.slice(); },
    orientOk: function () { return orientOk; },
    orient: function (want, tablets) { orientGate(want, tablets); },
    theme: { list: THEME_LIST, get: themeGet, set: themeSet, name: function () { return themeRec(themeGet()).name; }, pick: themePick },
    spotifyOwns: spotifyOwns, music: spotifySheet, musicMini: spotifyMini, offline: offlineSheet, offlineTag: offlineTag,
    ways: WAYS, wayPic: wayPic, ticket: ticket, partyFaces: partyFaces, helpPair: helpPair, addPerson: addPerson, guests: guestNames,
    kept: { list: keptGames, keep: keepGame, take: takeGame, drop: dropGame, can: canKeep, keys: saveKeysOf },
    whoChips: whoChips, whoSaid: whoSaid, countStepper: countStepper, bubbleSwap: bubbleSwap, botFace: botFace,
    desk: deskShape, facts: facts, factParts: factParts, titleSwitch: titleSwitch, resume: resume, rules: rules, record: record, tickets: tickets, gameStart: gameStart, history: history, historyDetail: historyDetail, loadHistView: loadHistView, fmtDate: fmtDate, knownNames: knownNames, pickName: pickName, playersSheet: playersSheet, managePlayers: managePlayers, playersPanel: playersPanel, cpuNames: cpuNames, home: goHome, handoff: handoff, game: function () { return game; }
  };
  // A Google account may be the owner's, who answers people asking to use AI (ai-pass.js), wherever they are in Game Night
  function passLoad() {
    if (window.AIPass || IN_SHEET || window.top !== window || !window.FGHSync || !FGHSync.isGoogle || !FGHSync.isGoogle()) return;
    var sc = doc.createElement('script'); sc.src = rootPath() + 'ai-pass.js'; sc.async = true; doc.head.appendChild(sc);
  }
  if (doc.readyState === 'complete') setTimeout(passLoad, 1500); else window.addEventListener('load', function () { setTimeout(passLoad, 1500); });
  window.GN = window.GN || { _loaded: true, haptic: haptic, toast: toast, sheet: sheet, confirm: confirmSheet };
})();
