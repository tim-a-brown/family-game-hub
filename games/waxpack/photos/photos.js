'use strict';
// Real photographs of the players (WaxPhotos), from four places (index.json, built by scripts/build-waxpack-photos.js
// for Wikimedia Commons, scripts/build-waxpack-photos-mlb.js for the rest and scripts/build-waxpack-photos-tag.js for
// what each photo shows). The device loads the picture when a card is drawn and the browser keeps it; a player with
// none keeps the game's painting. (MLB's action photos and minor league headshots were tried and left out: the action
// photo is a wide picture with the man anywhere in it, or a team's stadium, and the minor league headshot of an older
// player is his photo as a coach.)
// index.json: {v, p: {pid: "1954-1976~entry;entry;..."}, fd: {m, b}}: the player's years in the majors, then his photos:
//   a/ab/File.jpg|width|year|teams|flags|face
//                    a photo on Wikimedia Commons: its width, the year its name, words or date give (0 when none), the
//                    player's own teams its name or words name (Lahman codes, comma-separated, '' when none), what it
//                    is besides a photo of the man alone in his playing days (g a group or an occasion, k a card, a
//                    magazine or a drawing, x not his major league self or after his last season, n its name and title
//                    don't name him, w a wide picture) and where his face is (x,y,h: the middle of the face across
//                    and down and its height, in hundredths of the picture; '-' when looked for and not found, '' when
//                    not looked for)
//   m:121578|teams|face   MLB's headshot of the man (img.mlbstatic.com, by his MLBAM id), with the team the headshot
//                    shows: '!' and the club he is with now for a man who played past 2015 (MLB's statsapi; the
//                    headshot is his latest), else a guess (the one he played for longest, and his last as well when he
//                    played past 2008: MLB keeps a curated photo for older players)
//   b:1/120cf380_sabr     a photo on his Baseball-Reference page (SABR's, Davis's...: 120 by 180, the only size kept)
//   l:ggbain/26800/26800v|year|teams|face   a Library of Congress photo (most of them the Bain News Service's, about
//                    1910 to 1925), with the year and the team its title names and where the face is, as for Commons
//   s:wagner-honus-1897-1909|year|teams|face|ia:spaldingsbasebal10chic/n120
//                    a player's photo cut from a numbered page of team photos in a Spalding or Reach guide (public domain,
//                    the guides on archive.org; scripts/build-waxpack-photos-guides.js), kept here as
//                    photos/guides/<file>.webp: the season the page shows, its team, where the face is, and the guide
//                    and page it came from
//   f:3178/2660540736_af9582aba0|year|teams|face|owner|license|author
//                    a Flickr photo under CC BY, CC BY-SA, CC0 or the public domain mark (found through Openverse;
//                    scripts/build-waxpack-photos-flickr.js): its server and file on live.staticflickr.com, the year and
//                    team its title and tags name, where the face is, the photographer's Flickr id (for the photo's page),
//                    the license (by-2.0, by-sa-2.0, cc0-1.0, pdm-1.0) and the author's name (URI-encoded), for the credit
// fd: where the face is on MLB's and Baseball-Reference's headshots when the photo has none of its own (x,y,h)
// The order for a card: the right man in the right uniform at the right age first. Each photo is weighed by its team
// against the card's (the team its words name, else his team in the year it was taken, else MLB's likely team), by how
// many years lie between it and the card's season, and by its kind (a clean studio headshot ahead of a small one), and a
// group, an occasion, a card or magazine, or the man out of his major league days goes last.
(function (root) {
  var IDX = null, FD = {}, WAIT = null;
  function load() {
    if (IDX || WAIT) return WAIT || Promise.resolve(IDX);
    WAIT = fetch(BASE + 'photos/index.json').then(function (r) { return r.ok ? r.json() : { p: {} }; })
      .then(function (j) { IDX = j.p || {}; FD = j.fd || {}; return IDX; }).catch(function () { IDX = {}; return IDX; });
    return WAIT;
  }
  var BASE = (function () { var d = root.document, s = d && d.currentScript && d.currentScript.src; return s ? s.replace(/photos\/photos\.js.*$/, '') : '/games/waxpack/'; })();
  var STEPS = [330, 500, 960];
  var MLB = 'https://img.mlbstatic.com/mlb-photos/image/upload/', BR = 'https://www.baseball-reference.com/req/202610290/images/headshots/';
  function kindOf(e) { var m = /^([mblsf]):/.exec(e); return m ? m[1] : 'c'; }
  function url(e, want) {
    var step = STEPS.filter(function (s) { return s >= want; })[0] || 960, k = kindOf(e), id = e.slice(2).split('|')[0];
    if (k === 'm') return MLB + 'w_' + Math.min(step, 640) + ',q_auto:best/v1/people/' + id + '/headshot/67/current';
    if (k === 'b') return BR + id + '.jpg';
    if (k === 'l') return 'https://tile.loc.gov/storage-services/service/pnp/' + (step <= 500 ? id.replace(/v$/, 'r') : id) + '.jpg';
    if (k === 's') return BASE + 'photos/guides/' + id + '.webp';
    if (k === 'f') return 'https://live.staticflickr.com/' + id + (step <= 330 ? '_n' : step <= 500 ? '_z' : '_b') + '.jpg';
    var parts = e.split('|'), path = parts[0], w = +parts[1] || 0, file = path.slice(path.lastIndexOf('/') + 1);
    if (w && w <= step) return 'https://upload.wikimedia.org/wikipedia/commons/' + path;
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + path + '/' + step + 'px-' + file + (/\.(tiff?|pdf|webm)$/i.test(file) ? '.jpg' : '');
  }
  // Never a picture of a thing in place of the man: a jersey, a signed ball, a card back, a plaque, a statue, a grave.
  var NOTMAN = /(retired_?flag|retiredflag|[_\W]flag[_.(]|[_\W]banner[_.(]|[_\W]jersey|autograph|signed|plaque|statue|sculpture|[_\W]grave[_.(]|[_\W]tomb[_.(]|headstone|memorial|mural|bobblehead|cartoon|card[_\W]back|glove(\.|_\()|logo|baseball[_\W]bat[_.])/i;
  // the player's teams by year, from the game's own register (WaxEngine) when the page has it
  var TY = {};
  function teamsOf(pid) {
    if (TY[pid]) return TY[pid];
    var E = root.WaxEngine, pl = E && E.byId && E.byId(pid), o = {};
    if (!pl) return null;
    ['h', 'p'].forEach(function (r) { (E.seasons(pl, r) || []).forEach(function (s) { (o[s.y] = o[s.y] || {})[s.t] = 1; }); });
    return (TY[pid] = o);
  }
  function inter(a, b) { for (var k in a) if (b[k]) return true; return false; }
  function set(list) { var o = {}; (list || []).forEach(function (t) { if (t) o[t] = 1; }); return o; }
  function order(pid, v, sy, ct) {
    var y0 = 0, y1 = 0, m = /^(\d{4})-(\d{4})~/.exec(v); if (m) { y0 = +m[1]; y1 = +m[2]; v = v.slice(m[0].length); }
    var TYS = teamsOf(pid), CT = ct ? set([].concat(ct)) : (TYS && sy && TYS[sy]) || null;
    var L = v.split(';').map(function (e, i) {
      var k = kindOf(e), p = e.split('|');
      var yt = k === 'l' || k === 's' || k === 'f';
      return { e: e, i: i, k: k, w: k === 'c' ? +p[1] || 0 : 0, y: k === 'c' ? +p[2] || 0 : yt ? +p[1] || 0 : 0,
        t: k === 'c' ? p[3] || '' : k === 'm' ? p[1] || '' : yt ? p[2] || '' : '', f: k === 'c' ? p[4] || '' : '' };
    });
    L = L.filter(function (o) {
      // the licensed-content switch (licensed.js): a build for sale uses Commons and Library of Congress photos only
      if ((o.k === 'm' || o.k === 'b' || o.k === 's' || o.k === 'f') && root.WaxLic && !root.WaxLic.ok({ m: 'mlb', b: 'bbref', s: 'guides', f: 'flickr' }[o.k])) return false;
      if (o.k !== 'c') return true;
      if (NOTMAN.test(decodeURIComponent(o.e.split('|')[0].split('/').pop()))) return false;
      // a photo dated far outside his playing years is the man retired (a ceremony, a manager): never used
      return !y1 || !o.y || (o.y >= y0 - 3 && o.y <= y1 + 2);
    });
    L.forEach(function (o) {
      // the team the photo shows: the one its words name, else his team the year it was taken, else MLB's likely team
      var PT = null, soft = false;
      if (o.t) { soft = o.k === 'm' && o.t.charAt(0) !== '!'; PT = set(o.t.replace('!', '').split(',')); }
      else if (o.y && TYS && TYS[o.y]) PT = TYS[o.y];
      var team = !CT || !PT ? 1.5 : inter(PT, CT) ? (soft ? 0.7 : 0) : soft ? 2.5 : 4;
      // the years between the photo and the card's season (MLB's: his latest, for a man who played on past 2015)
      var age = !sy ? 0 : o.y ? Math.min(Math.abs(o.y - sy), 12) * 0.2 : o.k === 'm' ? (y1 >= 2016 ? Math.min(Math.abs(y1 - sy), 12) * 0.15 : 0.75) : 1.5;
      // what kind of picture: MLB's studio headshot is always the man alone, a little ahead of a candid photo (which can
      // hold others round him); a small one, the Library of Congress's and Baseball-Reference's (120 by 180) behind
      // a guide's photo is a small halftone, sure of its team and season; a Flickr photo a candid one, as Commons'
      var kind = o.k === 'c' || o.k === 'f' ? 0.6 + (o.w && o.w < 260 ? 1 : 0) - (o.i === 0 && !o.y ? 0.3 : 0) : o.k === 'm' ? 0 : o.k === 'l' || o.k === 's' ? 0.9 : 1.4;
      // an undated photo of a man whose career ended between 1950 and 2004 is more often him later in life, unless its
      // words name a team of his
      if (o.k === 'c' && !o.y && !o.t && y1 >= 1950 && y1 < 2005) kind += 1.5;
      // how large his face is, where it was measured: a far-off figure in an action photo, or no face at all, reads
      // poorly on a card's portrait
      var fs = o.k === 'c' ? o.e.split('|')[5] || '' : o.k === 'l' || o.k === 's' || o.k === 'f' ? o.e.split('|')[3] || '' : '', fh = +(fs.split(',')[2] || 0);
      if (fs === '-') kind += 1; else if (fh && fh < 8) kind += 1.5; else if (fh && fh < 15) kind += 0.6;
      // a wide picture (w): the man is seldom large in it, unless his face says so
      if (/w/.test(o.f) && !(fh >= 15)) kind += 0.9;
      // a photo its name calls a play (stealing third, a slide, at bat): the man small in it, a card's portrait wants him close
      if (o.k === 'c' && !fh && /(steal|slid|at[_ ]bat|batting|swing|pitching|throwing|fielding|catching|running|in[_ ]action)/i.test(o.e.split('|')[0])) kind += 0.4;
      // a face measured large enough to read: a portrait, sure to be the man and close
      if (fh >= 15 && fh <= 70) kind -= 0.5;
      var bad = (/g/.test(o.f) ? 8 : 0) + (/k/.test(o.f) ? 6 : 0) + (/x/.test(o.f) ? 5 : 0) + (/n/.test(o.f) ? 2 : 0);
      o.r = team + age + kind + bad;
    });
    return L.sort(function (a, b) { return a.r - b.r || a.i - b.i; });
  }
  // the file a photo is, whatever its size or crop ("X_(cropped).jpg" is X.jpg), so a card never shows one photo twice
  function same(a, b) {
    var f = function (o) { return decodeURIComponent(o.e.split('|')[0].split('/').pop()).toLowerCase().replace(/[_ ]*\(cropped\)|[_ ]cropped/g, '').replace(/\.\w+$/, ''); };
    return a.e.split('|')[0] === b.e.split('|')[0] || (a.k === 'c' && b.k === 'c' && f(a) === f(b));
  }
  // an action photo: a Commons or Library of Congress photo of him alone whose face box says the face is small in it
  // (a full or half figure: the face 14% of its height or less), never a studio headshot or a
  // head-and-shoulders portrait
  function action(o) {
    if (o.k !== 'c' && o.k !== 'l' && o.k !== 'f') return false;
    if (/[gk]/.test(o.f)) return false;
    var fs = o.e.split('|')[o.k === 'c' ? 5 : 3] || '', h = +(fs.split(',')[2] || 0);
    return !!h && h <= 14;
  }
  // alt: the second picture of a card with two: 'action' (a full or half figure; a round inset frames its face), 'head'
  // (any other photo but an action one), or true (either). Never the first photo again; null when there is no such
  // photo, and the design shows its own ground there.
  function pick(pid, v, alt, sy, ct) {
    // a group, or a photo named first for another man, is never a card's picture: the painting stands in sooner
    var L = order(pid, v, sy, ct).filter(function (o) { return !/g/.test(o.f); }); if (!L.length) return null;
    if (!alt) return L[0];
    var R = L.slice(1).filter(function (o) { return !same(o, L[0]) && o.r < 6; });
    if (alt === 'action') return R.filter(action)[0] || null;
    if (alt === 'head') return R.filter(function (o) { return !action(o); })[0] || null;
    for (var i = 0; i < R.length; i++) if (R[i].k !== L[0].k && R[i].r < 5) return R[i];
    return R[0] && R[0].r < 5 ? R[0] : null;
  }
  // where the face is in a picture the page was given (x, y: its middle; h: its height; fractions of the picture)
  var FACE = {};
  function faceOf(o) {
    var p = o.e.split('|'), s = o.k === 'c' ? p[5] : o.k === 'm' ? p[2] : o.k === 'l' || o.k === 's' || o.k === 'f' ? p[3] : '';
    if (!s && (o.k === 'm' || o.k === 'b')) s = FD[o.k];
    var a = (s || '').split(',').map(Number);
    return a.length === 3 && a[2] ? { x: a[0] / 100, y: a[1] / 100, h: a[2] / 100 } : null;
  }
  root.WaxPhotos = {
    // a promise of the picture's address for a player, or null. sy: the card's season; ct: the card's team (a Lahman
    // code; when left out, his team that season in the game's register)
    get: function (pid, want, alt, sy, ct) {
      return load().then(function (I) {
        var v = I[pid]; if (!v) return null; var o = pick(pid, v, alt, sy, ct); if (!o) return null;
        var u = url(o.e, want || 500), f = faceOf(o); if (f) FACE[u] = f; return u;
      });
    },
    has: function (pid) { return !!(IDX && IDX[pid]); },
    // what kind of picture an address is: 'head' for a tight studio headshot (MLB's, Baseball-Reference's), else ''
    kind: function (u) { return /mlbstatic\.com\/.*\/headshot\/|baseball-reference\.com\/.*\/headshots\//.test(u || '') ? 'head' : ''; },
    // where the face is in a picture get() gave ({x, y, h}, fractions of the picture), or null when not known
    face: function (u) { return FACE[u] || null; },
    // an object-position that sets the face at (fx, fy) of a frame of aspect fa (width over height) when the picture,
    // of natural size nw by nh, fills the frame by object-fit: cover; null when the face isn't known
    pos: function (u, nw, nh, fa, fx, fy) {
      var f = FACE[u]; if (!f || !nw || !nh || !fa) return null;
      fx = fx == null ? 0.5 : fx; fy = fy == null ? 0.38 : fy;
      var ia = nw / nh, px = 50, py = 50;
      if (ia > fa) { var sw = ia / fa; px = sw > 1 ? Math.max(0, Math.min(100, (f.x * sw - fx) / (sw - 1) * 100)) : 50; }   // wider: slide across
      else { var sh = fa / ia; py = sh > 1 ? Math.max(0, Math.min(100, (f.y * sh - fy) / (sh - 1) * 100)) : 50; }          // taller: slide down
      return px.toFixed(1) + '% ' + py.toFixed(1) + '%';
    },
    // how much closer (a transform scale, 1 to 3) to come so the face is fh of the frame's height, for a picture of
    // natural size nw by nh filling a frame of aspect fa by object-fit: cover; 1 when the face is already that large
    // or isn't known (a photo can't be drawn smaller than its frame)
    zoom: function (u, nw, nh, fa, fh) {
      var f = FACE[u]; if (!f || !nw || !nh || !fa) return 1;
      var hn = Math.max(1, fa / (nw / nh));   // the picture's height in frame heights
      return Math.max(1, Math.min(3, (fh || 0.45) / (f.h * hn)));
    },
    // where the picture for a card comes from (its page), for credit
    page: function (pid, sy, ct) {
      var o = IDX && IDX[pid] && pick(pid, IDX[pid], false, sy, ct); if (!o) return null;
      var id = o.e.slice(2).split('|')[0];
      if (o.k === 'm') return 'https://www.mlb.com/player/' + id;
      if (o.k === 'b') return url(o.e, 0);
      if (o.k === 'l') return url(o.e, 960);
      if (o.k === 's') { var g = (o.e.split('|')[4] || '').replace(/^ia:/, '').split('/'); return 'https://archive.org/details/' + g[0] + (g[1] ? '/page/' + g[1] : ''); }
      if (o.k === 'f') return 'https://www.flickr.com/photos/' + o.e.split('|')[4] + '/' + id.split('/')[1].split('_')[0];
      var p = o.e.split('|')[0]; return 'https://commons.wikimedia.org/wiki/File:' + p.slice(p.lastIndexOf('/') + 1);
    },
    // the credit a card's picture needs, where its license asks for one: {by, license, page} (Flickr's), {by, page} (a
    // guide's: the publisher and year); null for the others, whose page holds it
    credit: function (pid, sy, ct) {
      var o = IDX && IDX[pid] && pick(pid, IDX[pid], false, sy, ct); if (!o) return null;
      var page = root.WaxPhotos.page(pid, sy, ct), p = o.e.split('|');
      if (o.k === 'f') return { by: decodeURIComponent(p[6] || p[4] || ''), license: (p[5] || '').toUpperCase().replace(/^(BY(-SA)?)-/, 'CC $1 ').replace(/^CC0-/, 'CC0 ').replace(/^PDM-.*/, 'Public domain'), page: page };
      if (o.k === 's') return { by: /reach/.test(p[4] || '') ? 'Reach Official American League Guide' : "Spalding's Official Base Ball Guide", page: page };
      return null;
    },
    // the photos of a player in the order a card of season sy takes them (for tests and the build): [{e, r}]
    order: function (pid, sy, ct) { var v = IDX && IDX[pid]; return v ? order(pid, v, sy, ct).map(function (o) { return { e: o.e, r: +o.r.toFixed(2) }; }) : []; },
    load: load
  };
  if (root.fetch && root.document) load();
})(typeof window !== 'undefined' ? window : this);
