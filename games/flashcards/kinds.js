// ═══════════════════════════════════════════════════════════════════════════
// Flashcards: the kinds of card beyond plain words (games/flashcards.html).
//   A picture card     c.p is where the picture comes from ("Koala" is a Wikipedia article whose lead picture is used,
//                      "File:Ohio in United States.svg" a Wikimedia Commons file; " || " separates fallbacks), and once
//                      found c.u is the picture's address and c.cr its credit {h: the file's page, l: the license}.
//                      c.nx marks a picture that could not be found.
//   An element card    c.k 'el', c.f the symbol: the front is a periodic-table tile drawn from ELS, never from the AI.
//   A book card        c.k 'book', c.f the question, c.b the title, c.bk {a: author, say: how the author's name is said,
//                      q: quote, cx: the scene around it, pg: page, ch: chapter, ed: edition, src: a source address}.
//   A spelling card    c.k 'sp', c.b the word: both sides are drawn from FCSpell (spelling.js), a bee's study card.
//   Any card           c.n a note under the answer (a worked step, a fact, a capital).
// A set may have three grades in place of two: s.gr = ['Missed', 'Title only', 'Both'].
// Pictures come from Wikipedia and Wikimedia Commons through the MediaWiki API (anonymous CORS, origin=*), so
// nothing here needs the AI or a key.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  var ELS = 'H|Hydrogen|1.008|nm He|Helium|4.0026|ng Li|Lithium|6.94|am Be|Beryllium|9.0122|ae B|Boron|10.81|md C|Carbon|12.011|nm N|Nitrogen|14.007|nm O|Oxygen|15.999|nm F|Fluorine|18.998|hl Ne|Neon|20.180|ng Na|Sodium|22.990|am Mg|Magnesium|24.305|ae Al|Aluminum|26.982|pt Si|Silicon|28.085|md P|Phosphorus|30.974|nm S|Sulfur|32.06|nm Cl|Chlorine|35.45|hl Ar|Argon|39.95|ng K|Potassium|39.098|am Ca|Calcium|40.078|ae Sc|Scandium|44.956|tm Ti|Titanium|47.867|tm V|Vanadium|50.942|tm Cr|Chromium|51.996|tm Mn|Manganese|54.938|tm Fe|Iron|55.845|tm Co|Cobalt|58.933|tm Ni|Nickel|58.693|tm Cu|Copper|63.546|tm Zn|Zinc|65.38|tm Ga|Gallium|69.723|pt Ge|Germanium|72.630|md As|Arsenic|74.922|md Se|Selenium|78.971|nm Br|Bromine|79.904|hl Kr|Krypton|83.798|ng Rb|Rubidium|85.468|am Sr|Strontium|87.62|ae Y|Yttrium|88.906|tm Zr|Zirconium|91.224|tm Nb|Niobium|92.906|tm Mo|Molybdenum|95.95|tm Tc|Technetium|[98]|tm Ru|Ruthenium|101.07|tm Rh|Rhodium|102.91|tm Pd|Palladium|106.42|tm Ag|Silver|107.87|tm Cd|Cadmium|112.41|tm In|Indium|114.82|pt Sn|Tin|118.71|pt Sb|Antimony|121.76|md Te|Tellurium|127.60|md I|Iodine|126.90|hl Xe|Xenon|131.29|ng Cs|Cesium|132.91|am Ba|Barium|137.33|ae La|Lanthanum|138.91|ln Ce|Cerium|140.12|ln Pr|Praseodymium|140.91|ln Nd|Neodymium|144.24|ln Pm|Promethium|[145]|ln Sm|Samarium|150.36|ln Eu|Europium|151.96|ln Gd|Gadolinium|157.25|ln Tb|Terbium|158.93|ln Dy|Dysprosium|162.50|ln Ho|Holmium|164.93|ln Er|Erbium|167.26|ln Tm|Thulium|168.93|ln Yb|Ytterbium|173.05|ln Lu|Lutetium|174.97|ln Hf|Hafnium|178.49|tm Ta|Tantalum|180.95|tm W|Tungsten|183.84|tm Re|Rhenium|186.21|tm Os|Osmium|190.23|tm Ir|Iridium|192.22|tm Pt|Platinum|195.08|tm Au|Gold|196.97|tm Hg|Mercury|200.59|tm Tl|Thallium|204.38|pt Pb|Lead|207.2|pt Bi|Bismuth|208.98|pt Po|Polonium|[209]|pt At|Astatine|[210]|hl Rn|Radon|[222]|ng Fr|Francium|[223]|am Ra|Radium|[226]|ae Ac|Actinium|[227]|ac Th|Thorium|232.04|ac Pa|Protactinium|231.04|ac U|Uranium|238.03|ac Np|Neptunium|[237]|ac Pu|Plutonium|[244]|ac Am|Americium|[243]|ac Cm|Curium|[247]|ac Bk|Berkelium|[247]|ac Cf|Californium|[251]|ac Es|Einsteinium|[252]|ac Fm|Fermium|[257]|ac Md|Mendelevium|[258]|ac No|Nobelium|[259]|ac Lr|Lawrencium|[266]|ac Rf|Rutherfordium|[267]|tm Db|Dubnium|[268]|tm Sg|Seaborgium|[269]|tm Bh|Bohrium|[270]|tm Hs|Hassium|[269]|tm Mt|Meitnerium|[278]|uk Ds|Darmstadtium|[281]|uk Rg|Roentgenium|[282]|uk Cn|Copernicium|[285]|tm Nh|Nihonium|[286]|uk Fl|Flerovium|[289]|uk Mc|Moscovium|[290]|uk Lv|Livermorium|[293]|uk Ts|Tennessine|[294]|uk Og|Oganesson|[294]|uk';
  var CAT = {
    am: ['Alkali metals', '#ff8a7a'], ae: ['Alkaline earth metals', '#ffb366'], tm: ['Transition metals', '#ffd84d'],
    pt: ['Post-transition metals', '#9ee6a0'], md: ['Metalloids', '#5fe0c4'], nm: ['Other nonmetals', '#7cc6ff'],
    hl: ['Halogens', '#b9a3ff'], ng: ['Noble gases', '#ff9cc8'], ln: ['Lanthanides', '#ffc4a8'], ac: ['Actinides', '#e8a8ff'],
    uk: ['Properties not yet known', '#d3d6e0']
  };
  var EL = [], BY = {};
  ELS.split(' ').forEach(function (r, i) {
    var p = r.split('|'), z = i + 1;
    var e = { z: z, sym: p[0], name: p[1], m: p[2], cat: p[3] };
    // period and group from where the element sits in the table (the f-block has no group)
    var ends = [2, 10, 18, 36, 54, 86, 118], per = 0; while (z > ends[per]) per++; e.per = per + 1;
    var k = z - (per ? ends[per - 1] : 0) - 1, len = ends[per] - (per ? ends[per - 1] : 0);
    if (len === 2) e.grp = k ? 18 : 1;
    else if (len === 8) e.grp = k < 2 ? k + 1 : k + 11;
    else if (len === 18) e.grp = k + 1;
    else e.grp = k < 2 ? k + 1 : k < 17 ? 0 : k - 13;
    EL.push(e); BY[e.sym.toLowerCase()] = e; BY[e.name.toLowerCase()] = e; BY[String(z)] = e;
  });
  // how each name is said, the stressed part in capitals, as American dictionaries give it (Tim, 2026-12-11)
  var SAY = 'HY-dro-jen|HEE-lee-um|LITH-ee-um|bur-IL-ee-um|BOR-on|KAR-bon|NY-tro-jen|OK-sih-jen|FLOOR-een|NEE-on|SO-dee-um|mag-NEE-zee-um|uh-LOO-mih-num|SIL-ih-kon|FOSS-for-us|SUL-fur|KLOR-een|AR-gon|po-TASS-ee-um|KAL-see-um|SKAN-dee-um|ty-TAY-nee-um|vuh-NAY-dee-um|KRO-mee-um|MANG-guh-neez|EYE-urn|KO-balt|NIK-ul|KOP-ur|ZINK|GAL-ee-um|jur-MAY-nee-um|AR-sih-nik|suh-LEE-nee-um|BRO-meen|KRIP-ton|ruh-BID-ee-um|STRON-shee-um|IT-ree-um|zur-KO-nee-um|ny-O-bee-um|muh-LIB-dih-num|tek-NEE-shee-um|roo-THEE-nee-um|RO-dee-um|puh-LAY-dee-um|SIL-vur|KAD-mee-um|IN-dee-um|TIN|AN-tih-mo-nee|tuh-LOO-ree-um|EYE-uh-dine|ZEE-non|SEE-zee-um|BAIR-ee-um|LAN-thuh-num|SEE-ree-um|pray-zee-o-DIM-ee-um|nee-o-DIM-ee-um|pro-MEE-thee-um|suh-MAIR-ee-um|yoo-RO-pee-um|gad-uh-LIN-ee-um|TUR-bee-um|dis-PRO-zee-um|HOL-mee-um|UR-bee-um|THOO-lee-um|ih-TUR-bee-um|loo-TEE-shee-um|HAF-nee-um|TAN-tuh-lum|TUNG-stun|REE-nee-um|OZ-mee-um|ih-RID-ee-um|PLAT-ih-num|GOLD|MUR-kyuh-ree|THAL-ee-um|LED|BIZ-muth|puh-LO-nee-um|AS-tuh-teen|RAY-don|FRAN-see-um|RAY-dee-um|ak-TIN-ee-um|THOR-ee-um|pro-tak-TIN-ee-um|yoo-RAY-nee-um|nep-TOO-nee-um|ploo-TOE-nee-um|am-uh-RISH-ee-um|KYUR-ee-um|bur-KEE-lee-um|kal-ih-FOR-nee-um|eye-in-STY-nee-um|FUR-mee-um|men-duh-LEE-vee-um|no-BEE-lee-um|law-REN-shee-um|ruh-thur-FOR-dee-um|DOOB-nee-um|see-BOR-ghee-um|BOR-ee-um|HASS-ee-um|myt-NEER-ee-um|darm-STAHT-ee-um|rent-JEN-ee-um|ko-pur-NISH-ee-um|nee-HO-nee-um|fluh-RO-vee-um|mos-KO-vee-um|liv-ur-MOR-ee-um|TEN-uh-seen|o-guh-NESS-on'.split('|');
  EL.forEach(function (e, i) { e.say = SAY[i]; });
  BY.aluminium = BY.aluminum; BY.sulphur = BY.sulfur; BY.caesium = BY.cesium;
  function el(x) { return x == null ? null : BY[String(x).trim().toLowerCase()] || null; }
  function catOf(e) { return CAT[e.cat]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ONE = { am: 'An alkali metal', ae: 'An alkaline earth metal', tm: 'A transition metal', pt: 'A post-transition metal', md: 'A metalloid',
    nm: 'A nonmetal', hl: 'A halogen', ng: 'A noble gas', ln: 'A lanthanide', ac: 'An actinide', uk: 'A superheavy element' };
  function elWhere(e) { return ONE[e.cat] + ' in period ' + e.per + (e.grp ? ', group ' + e.grp : '') + '.'; }
  function tile(e) {
    return '<span class="elt" style="--ec:' + catOf(e)[1] + '"><i class="ez">' + e.z + '</i><b class="es">' + esc(e.sym) + '</b><i class="em">' + esc(e.m) + '</i></span>';
  }

  // ── Pictures ───────────────────────────────────────────────────────────────
  var API = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1';
  var W = 640;
  function q(params) {
    return fetch(API + '&' + params).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function strip(h) { var d = document.createElement('div'); d.innerHTML = String(h || ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  // titles -> {title: {u, file}} for those that have a picture
  function lookup(titles) {
    var out = {}, chunks = [];
    for (var i = 0; i < titles.length; i += 40) chunks.push(titles.slice(i, i + 40));
    return Promise.all(chunks.map(function (ch) {
      return q('prop=pageimages|imageinfo&piprop=thumbnail|name&pithumbsize=' + W + '&iiprop=url&iiurlwidth=' + W + '&titles=' + encodeURIComponent(ch.join('|'))).then(function (j) {
        var qq = j.query || {}, map = {};
        ch.forEach(function (t) { map[t] = t; });
        (qq.normalized || []).forEach(function (n) { Object.keys(map).forEach(function (k) { if (map[k] === n.from) map[k] = n.to; }); });
        (qq.redirects || []).forEach(function (n) { Object.keys(map).forEach(function (k) { if (map[k] === n.from) map[k] = n.to; }); });
        var pages = {}; (qq.pages || []).forEach(function (p) { pages[p.title] = p; });
        ch.forEach(function (t) {
          var p = pages[map[t]]; if (!p || p.missing || p.invalid) return;
          if (p.imageinfo && p.imageinfo[0]) { var ii = p.imageinfo[0]; out[t] = { u: ii.thumburl || ii.url, file: p.title }; }
          else if (p.thumbnail && p.thumbnail.source) out[t] = { u: p.thumbnail.source, file: 'File:' + p.pageimage };
        });
      }).catch(function () {});
    })).then(function () { return out; });
  }
  function credits(files) {
    var out = {}, chunks = [];
    for (var i = 0; i < files.length; i += 40) chunks.push(files.slice(i, i + 40));
    return Promise.all(chunks.map(function (ch) {
      return q('prop=imageinfo&iiprop=extmetadata|url&iiextmetadatafilter=LicenseShortName|Artist&titles=' + encodeURIComponent(ch.join('|'))).then(function (j) {
        var qq = j.query || {}, map = {}; ch.forEach(function (t) { map[t] = t; });
        (qq.normalized || []).forEach(function (n) { Object.keys(map).forEach(function (k) { if (map[k] === n.from) map[k] = n.to; }); });
        var pages = {}; (qq.pages || []).forEach(function (p) { pages[p.title] = p; });
        ch.forEach(function (t) {
          var p = pages[map[t]], ii = p && p.imageinfo && p.imageinfo[0], md = ii && ii.extmetadata || {};
          out[t] = { h: ii && ii.descriptionurl || 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')),
            l: strip(md.LicenseShortName && md.LicenseShortName.value).slice(0, 40), a: strip(md.Artist && md.Artist.value).slice(0, 60) };
        });
      }).catch(function () {});
    })).then(function () { return out; });
  }
  // Finds the picture for every card that has c.p and no c.u yet; tries each fallback in turn.
  function pictures(cards) {
    var todo = cards.filter(function (c) { return c.p && !c.u && !c.nx && !stateOf(c); });
    if (!todo.length) return Promise.resolve(cards);
    var alts = todo.map(function (c) { return String(c.p).split(/\s*\|\|\s*/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 3); });
    function round(r) {
      var want = [];
      todo.forEach(function (c, i) { if (!c.u && alts[i][r] && want.indexOf(alts[i][r]) < 0) want.push(alts[i][r]); });
      if (!want.length) return Promise.resolve();
      return lookup(want).then(function (got) {
        todo.forEach(function (c, i) { var g = !c.u && got[alts[i][r]]; if (g) { c.u = g.u; c._f = g.file; } });
        return r < 2 ? round(r + 1) : null;
      });
    }
    return round(0).then(function () {
      var files = []; todo.forEach(function (c) { if (c._f && files.indexOf(c._f) < 0) files.push(c._f); });
      return credits(files);
    }).then(function (cr) {
      todo.forEach(function (c) { if (c.u) { if (cr[c._f]) c.cr = cr[c._f]; } else c.nx = 1; delete c._f; });
      return cards;
    }, function () { return cards; });
  }

  // ── A drawing on a card (the AI's "svg": a shape, an angle, a graph) ─────────
  // Only plain shapes and words are kept, so nothing in a drawing can run or load anything; '' when there is nothing safe to draw.
  var FIG_EL = { svg: 1, g: 1, line: 1, polyline: 1, polygon: 1, rect: 1, circle: 1, ellipse: 1, path: 1, text: 1, tspan: 1, defs: 1, marker: 1 };
  var FIG_AT = /^(viewBox|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|dx|dy|width|height|points|d|fill|stroke|stroke-width|stroke-dasharray|stroke-linecap|stroke-linejoin|fill-opacity|stroke-opacity|opacity|font-size|font-weight|font-style|text-anchor|dominant-baseline|transform|marker-start|marker-mid|marker-end|markerWidth|markerHeight|refX|refY|orient|markerUnits|id)$/;
  var figMemo = {};
  function figure(src) {
    if (!src) return '';
    if (figMemo[src] != null) return figMemo[src];
    var out = '';
    try {
      var doc = new DOMParser().parseFromString(String(src), 'image/svg+xml'), root = doc.documentElement;
      if (root && root.nodeName === 'svg' && !doc.getElementsByTagName('parsererror').length) {
        (function walk(n) {
          [].slice.call(n.children).forEach(function (k) {
            if (!FIG_EL[k.nodeName]) { k.remove(); return; }
            [].slice.call(k.attributes).forEach(function (a) {
              var v = a.value;
              if (!FIG_AT.test(a.name) || /javascript:|expression|@import/i.test(v) || /url\(/i.test(v) && !/^url\(#[\w-]+\)$/.test(v.trim())) k.removeAttribute(a.name);
            });
            walk(k);
          });
        })({ children: [root] });
        if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', '0 0 200 200');
        root.setAttribute('width', '100%'); root.setAttribute('height', '100%');
        root.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        if (!root.getAttribute('font-family')) root.setAttribute('style', 'font-family:inherit');
        out = new XMLSerializer().serializeToString(root);
      }
    } catch (e) { out = ''; }
    return (figMemo[src] = out);
  }

  // ── What goes on each side ─────────────────────────────────────────────────
  // The front side (the side showing c.f) and the back side (c.b), as HTML for the words box, plus a picture.
  function spw(c) { return c.k === 'sp' && window.FCSpell ? window.FCSpell.of(c) : null; }
  function frontHTML(c, md) {
    if (c.k === 'el') { var e = el(c.f); if (e) return tile(e); }
    var w = spw(c); if (w) return window.FCSpell.front(w);
    return md(c.f);
  }
  function backHTML(c, md) {
    var h = '', w = spw(c);
    if (w) return window.FCSpell.back(w);
    if (c.k === 'el') {
      var e = el(c.f) || el(c.b);
      h = '<b class="bn">' + md(c.b) + '</b>';
      // how the name is said, unless it is said just as it is spelled (Tin, Gold)
      if (e && e.say && e.say.toLowerCase() !== e.name.toLowerCase()) h += '<span class="bs">' + esc(e.say) + '</span>';
      if (e) h += '<span class="nt">' + esc(c.n || elWhere(e)) + '</span>';
      else if (c.n) h += '<span class="nt">' + md(c.n) + '</span>';
      return h;
    }
    if (c.k === 'book') {
      var b = c.bk || {};
      h = '<b class="bn">' + md(c.b) + '</b>';
      if (b.a) h += '<span class="ba">' + esc(b.a) + '</span>';
      if (b.say) h += '<span class="bs">' + esc(b.say) + '</span>';
      if (b.q) h += '<q class="bq">' + esc(b.q) + '</q>';
      if (b.cx) h += '<span class="bc">' + esc(b.cx) + '</span>';
      var at = [b.pg ? (/[–-]/.test(b.pg) ? 'Pages ' : 'Page ') + b.pg : '', b.ch ? (/^\d+$/.test(b.ch) ? 'Chapter ' + b.ch : b.ch) : ''].filter(Boolean).join(', ');
      if (at || b.ed) h += '<span class="bp">' + esc(at ? at + (b.ed ? ', in ' + b.ed : '') : b.ed) + '</span>';
      if (b.cf) h += '<span class="bp">Not checked against the book yet. Confidence ' + (+b.cf || 0) + '%</span>';
      if (c.n) h += '<span class="nt">' + md(c.n) + '</span>';
      // the source the AI was sure of, or else a search of the book's text for the quote, so it can be checked
      var src = /^https:\/\/[^\s"<>]+$/.test(b.src || '') ? b.src : '';
      if (src) h += '<a class="bl" href="' + esc(src) + '" target="_blank" rel="noopener">' + (b.vf ? 'Checked on ' : 'Source: ') + esc(src.replace(/^https:\/\/(www\.)?/, '').split('/')[0]) + '</a>';
      else if (b.q) h += '<a class="bl" href="https://www.google.com/search?tbm=bks&q=' + encodeURIComponent('"' + b.q.split(/\s+/).slice(0, 12).join(' ') + '"') + '" target="_blank" rel="noopener">Find this passage in the book</a>';
      return h;
    }
    h = c.n ? '<b class="bn">' + md(c.b) + '</b><span class="nt">' + md(c.n) + '</span>' : md(c.b);
    return h;
  }
  function plain(c) { return c.k === 'sp' ? c.b : c.k === 'el' ? (el(c.f) ? el(c.f).sym : c.f) : c.f; }

  // ── A state on the map of the US (usmap.js), drawn on the device ───────────
  // A US states card is k 'st' with the state's name on its back; a card made before 2026-12-11 named its map as a Commons
  // file ("File:Ohio in United States.svg"), which many phones never loaded, so it is read the same way.
  function stateOf(c) {
    var M = window.FCUSMap; if (!M || !c) return null;
    if (c.k === 'st' && M[c.b]) return c.b;
    var m = /^File:(.+?) in United States\.svg/.exec(c.p || '');
    return m && M[m[1]] ? m[1] : null;
  }
  var stMemo = {};
  function stateMap(name) {
    var M = window.FCUSMap; if (!M || !M[name]) return '';
    if (stMemo[name]) return stMemo[name];
    var me = M[name], o = '';
    for (var k in M) if (k !== name) o += '<path d="' + M[k][0] + '"/>';
    // a small state also gets a ring round it, so it can be found at a glance
    var ring = me[3] < 50 ? '<circle class="sr" cx="' + me[1] + '" cy="' + me[2] + '" r="' + Math.max(26, me[3] * .9) + '"/>' : '';
    return (stMemo[name] = '<svg class="usm" viewBox="-4 -4 983 618" role="img" aria-label="A state highlighted on a map of the United States">' +
      '<g class="so">' + o + '</g><path class="sm" d="' + me[0] + '"/>' + ring + '</svg>');
  }

  // ── Ready-made sets (no AI needed) ─────────────────────────────────────────
  var STATES = 'Northeast:Connecticut/Hartford,Maine/Augusta,Massachusetts/Boston,New Hampshire/Concord,Rhode Island/Providence,Vermont/Montpelier,New Jersey/Trenton,New York/Albany,Pennsylvania/Harrisburg;' +
    'Midwest:Illinois/Springfield,Indiana/Indianapolis,Michigan/Lansing,Ohio/Columbus,Wisconsin/Madison,Iowa/Des Moines,Kansas/Topeka,Minnesota/Saint Paul,Missouri/Jefferson City,Nebraska/Lincoln,North Dakota/Bismarck,South Dakota/Pierre;' +
    'South:Delaware/Dover,Florida/Tallahassee,Georgia/Atlanta,Maryland/Annapolis,North Carolina/Raleigh,South Carolina/Columbia,Virginia/Richmond,West Virginia/Charleston,Alabama/Montgomery,Kentucky/Frankfort,Mississippi/Jackson,Tennessee/Nashville,Arkansas/Little Rock,Louisiana/Baton Rouge,Oklahoma/Oklahoma City,Texas/Austin;' +
    'West:Arizona/Phoenix,Colorado/Denver,Idaho/Boise,Montana/Helena,Nevada/Carson City,New Mexico/Santa Fe,Utah/Salt Lake City,Wyoming/Cheyenne,Alaska/Juneau,California/Sacramento,Hawaii/Honolulu,Oregon/Salem,Washington/Olympia';
  function states() {
    var out = [];
    STATES.split(';').forEach(function (g) {
      var reg = g.split(':')[0];
      g.split(':')[1].split(',').forEach(function (x) {
        var s = x.split('/')[0], cap = x.split('/')[1];
        out.push({ k: 'st', f: 'Name the state and its capital', b: s, n: 'Capital: ' + cap, t: [reg] });
      });
    });
    return out;
  }
  var MARS = [
    ['Koala', 'Koala', 'Koalas eat almost nothing but eucalyptus leaves and sleep up to 20 hours a day.', 'Australia'],
    ['Red kangaroo', 'Red kangaroo', 'The largest living marsupial. It can cover about 25 feet in one hop.', 'Australia'],
    ['Eastern gray kangaroo', 'Eastern grey kangaroo', 'The second-largest marsupial, common in the grasslands and forests of eastern Australia.', 'Australia'],
    ['Common wombat', 'Common wombat', 'Wombats leave cube-shaped droppings.', 'Australia'],
    ['Tasmanian devil', 'Tasmanian devil', 'The largest living meat-eating marsupial, found in the wild only on Tasmania.', 'Australia'],
    ['Sugar glider', 'Sugar glider', 'It glides between trees on a flap of skin stretched from its front legs to its back legs.', 'Australia and New Guinea'],
    ['Virginia opossum', 'Virginia opossum', 'The only marsupial that lives north of Mexico.', 'The Americas'],
    ['Quokka', 'Quokka', 'A small wallaby from Rottnest Island, famous for looking like it is smiling.', 'Australia'],
    ['Numbat', 'Numbat', 'It eats termites, as many as 20,000 a day, with a long sticky tongue.', 'Australia'],
    ['Greater bilby', 'Greater bilby', 'A desert burrower with long ears, and Australia’s Easter Bilby.', 'Australia'],
    ['Common brushtail possum', 'Common brushtail possum', 'It often moves into roofs and attics in Australian towns.', 'Australia'],
    ['Lumholtz’s tree-kangaroo', 'Lumholtz\'s tree-kangaroo', 'A kangaroo that lives up in the rainforest trees of northern Queensland.', 'Australia'],
    ['Red-necked wallaby', 'Red-necked wallaby', 'A medium-sized wallaby of eastern Australia and Tasmania.', 'Australia'],
    ['Spotted-tailed quoll', 'Spotted-tailed quoll', 'The largest quoll, a spotted hunter of the forests of eastern Australia.', 'Australia'],
    ['Thylacine', 'Thylacine', 'The Tasmanian tiger. The last known one died in a zoo in 1936.', 'Australia'],
    ['Monito del monte', 'Monito del monte', 'A tiny marsupial from the forests of Chile and Argentina.', 'The Americas'],
    ['Honey possum', 'Honey possum', 'One of the very few mammals that lives almost entirely on nectar and pollen.', 'Australia'],
    ['Common spotted cuscus', 'Common spotted cuscus', 'A slow-moving tree dweller of New Guinea and the tip of Queensland.', 'Australia and New Guinea'],
    ['Water opossum', 'Water opossum', 'The only marsupial in which both the female and the male have a pouch.', 'The Americas'],
    ['Southern brown bandicoot', 'Southern brown bandicoot', 'It digs small cone-shaped holes as it hunts for insects and fungi.', 'Australia'],
    ['Brush-tailed rock-wallaby', 'Brush-tailed rock-wallaby', 'It lives on rocky cliffs and leaps from ledge to ledge.', 'Australia'],
    ['Feathertail glider', 'Feathertail glider', 'The smallest gliding mammal, about the size of a mouse.', 'Australia'],
    ['Fat-tailed dunnart', 'Fat-tailed dunnart', 'A mouse-sized hunter that stores fat in its tail.', 'Australia'],
    ['Red-legged pademelon', 'Red-legged pademelon', 'A small forest wallaby of Queensland and New Guinea.', 'Australia and New Guinea']
  ];
  var PRESETS = [
    { id: 'spelling', title: 'Spelling bee words', sub: 'All 374 words of the 2026-2027 school study list, in One, Two and Three Bee and by grade from 5th to 8th, with each word said aloud', icon: 'pencil', col: { p: 'sky' },
      make: function () { return window.FCSpell ? window.FCSpell.cards() : []; } },
    { id: 'botb', title: 'Battle of the Books', sub: '256 questions, 20 or more on each of ten books, scored as Missed, Title only or Both', icon: 'book', col: { p: 'cherry' }, gr: ['Missed', 'Title only', 'Both'],
      need: function () { return window.FCBotb ? window.FCBotb.need : []; },
      make: function () { return window.FCBotb ? window.FCBotb.cards() : []; } },
    { id: 'states', title: 'US states and capitals', sub: 'A map of each state, with its capital on the back', icon: 'flag', col: { p: 'ocean' }, gr: ['Missed', 'State only', 'Both'],
      make: states },
    { id: 'elements', title: 'The periodic table', sub: 'All 118 elements, filterable by family and period', icon: 'bolt', col: { p: 'lime' },
      make: function () { return EL.map(function (e) { return { k: 'el', f: e.sym, b: e.name, t: [CAT[e.cat][0], 'Period ' + e.per] }; }); } },
    { id: 'marsupials', title: 'Marsupials', sub: 'A picture of each, with a fact on the back', icon: 'paw', col: { p: 'tang' },
      make: function () { return MARS.map(function (m) { return { f: 'Which marsupial is this?', b: m[0], n: m[2], t: [m[3]], p: m[1] }; }); } }
  ];

  window.FCKinds = { el: el, EL: EL, CAT: CAT, tile: tile, elWhere: elWhere, pictures: pictures, figure: figure, stateOf: stateOf, stateMap: stateMap, frontHTML: frontHTML, backHTML: backHTML, plain: plain, PRESETS: PRESETS };
})();
