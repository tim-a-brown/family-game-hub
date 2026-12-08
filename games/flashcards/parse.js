'use strict';
// Flashcards: reading pasted text or a file into cards. Runs in the page and in Node (scripts/flashcards-parse-test.js).
//
//   FlashParse.parse(text) -> {title, cards: [{f, b, t: [tags]}], groups: [names], skipped: [lines]}
//
// What it understands, mixed freely in one paste:
//   # Title                    the first top-level heading names the set (when nothing comes before it)
//   ## Group  /  ### Group     every card under it gets that tag (a filter in the set)
//   front :: back              also a tab, " | ", " = ", " - ", " – ", " — ", "front: back", "front; back"
//   | front | back | tags |    a Markdown table (its header row and the |---| row are skipped)
//   Q: question / A: answer    on two lines (also Front:/Back:, Term:/Definition:, Word:/Meaning:)
//   front line                 a blank-line separated block: its first line is the front,
//   back line(s)               the rest is the back
//   "front","back","tag"       CSV with quotes
//   ... #tag #Tier_2           tags at the end of a line (an underscore is a space)
// Bullets and numbers at the start of a line ("- ", "* ", "1. ") are dropped. **bold**, *italic* and `code` stay in
// the text; the cards draw them.
(function (root) {
  var SEPS = ['\t', ' :: ', '::', ' | ', ' = ', ' — ', ' – ', ' - ', ' -> ', ' => '];
  var PAIRS = [['q', 'a'], ['question', 'answer'], ['front', 'back'], ['term', 'definition'], ['word', 'meaning'], ['word', 'definition'], ['prompt', 'answer']];
  var HEAD = /^(front|back|term|definition|question|answer|word|meaning|prompt|q|a|side ?1|side ?2|tags?)$/i;

  function strip(s) { return String(s).replace(/^\s*(?:[-*+•]|\d{1,3}[.)])\s+/, '').trim(); }
  function tagsOf(s) {
    var t = [], m, re = /(?:^|\s)#([A-Za-z0-9][\w-]*)/g;
    while ((m = re.exec(s))) t.push(m[1].replace(/_/g, ' '));
    return { text: t.length ? s.replace(/(?:^|\s)#[A-Za-z0-9][\w-]*/g, '').trim() : s, tags: t };
  }
  function splitTags(s) { return String(s || '').split(/[,;]/).map(function (x) { return x.replace(/^#/, '').replace(/_/g, ' ').trim(); }).filter(Boolean); }

  function csvRow(line) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur);
    return out.map(function (x) { return x.trim(); });
  }

  function splitLine(line) {
    if (/^\|.*\|$/.test(line)) {
      var cells = line.slice(1, -1).split('|').map(function (x) { return x.trim(); });
      if (cells.every(function (c) { return /^:?-{2,}:?$/.test(c) || c === ''; })) return { skip: true };
      if (cells.length >= 2) return { f: cells[0], b: cells[1], t: splitTags(cells[2]), table: true };
    }
    if (/^".*",\s*"/.test(line)) { var r = csvRow(line); if (r.length >= 2) return { f: r[0], b: r[1], t: splitTags(r[2]) }; }
    for (var i = 0; i < SEPS.length; i++) {
      var k = line.indexOf(SEPS[i]);
      if (k > 0 && k < line.length - SEPS[i].length) return { f: line.slice(0, k), b: line.slice(k + SEPS[i].length) };
    }
    // "front: back" (one colon, not a time like 3:15, not a URL)
    var c = line.search(/:\s/);
    if (c > 0 && !/^https?$/i.test(line.slice(0, c))) return { f: line.slice(0, c), b: line.slice(c + 1) };
    var sc = line.indexOf('; ');
    if (sc > 0) return { f: line.slice(0, sc), b: line.slice(sc + 1) };
    // plain CSV without quotes: two or three fields
    var parts = line.split(',');
    if (parts.length === 2 || (parts.length === 3 && parts[2].trim().length < 30)) return { f: parts[0], b: parts[1], t: splitTags(parts[2]) };
    return null;
  }

  function pairLabel(line) {
    var m = /^\s*([A-Za-z][A-Za-z ]{0,12}?)\s*[:.)]\s+(.*)$/.exec(line);
    if (!m) return null;
    var k = m[1].toLowerCase().trim();
    for (var i = 0; i < PAIRS.length; i++) {
      if (k === PAIRS[i][0]) return { side: 'f', text: m[2] };
      if (k === PAIRS[i][1]) return { side: 'b', text: m[2] };
    }
    return null;
  }

  function parse(text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    var out = { title: '', cards: [], groups: [], skipped: [] };
    var group = null, block = [], pend = null, seenAny = false;
    function add(f, b, t) {
      var a = tagsOf(strip(f)), z = tagsOf(String(b).trim());
      f = a.text; b = z.text;
      if (!f || !b) return;
      var tags = (t || []).concat(a.tags, z.tags);
      if (group) tags.unshift(group);
      var seen = {}; tags = tags.filter(function (x) { var k = x.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; });
      out.cards.push({ f: f, b: b, t: tags });
      seenAny = true;
    }
    function flushBlock() {
      if (!block.length) return;
      if (block.length >= 2) add(block[0], block.slice(1).join('\n'));
      else out.skipped.push(block[0]);
      block = [];
    }
    function flushPend() { if (pend && pend.f && pend.b.length) add(pend.f, pend.b.join('\n')); else if (pend && pend.f) out.skipped.push(pend.f); pend = null; }

    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i], line = raw.trim();
      if (!line) { flushPend(); flushBlock(); continue; }
      var h = /^(#{1,6})\s+(.+)$/.exec(line);
      if (h) {
        flushPend(); flushBlock();
        var name = h[2].replace(/[#*_`]+/g, '').trim();
        if (h[1].length === 1 && !out.title && !seenAny) out.title = name;
        else { group = name; if (out.groups.indexOf(name) < 0) out.groups.push(name); }
        continue;
      }
      var pl = pairLabel(line);
      if (pl) {
        flushBlock();
        if (pl.side === 'f') { flushPend(); pend = { f: pl.text, b: [] }; }
        else if (pend) pend.b.push(pl.text);
        continue;
      }
      if (pend) { if (pend.b.length) pend.b.push(line); else pend.f += ' ' + line; continue; }
      var sp = splitLine(strip(line));
      if (sp && sp.skip) continue;
      if (sp && sp.table && HEAD.test(sp.f) && HEAD.test(sp.b)) continue;
      if (sp && !block.length) { add(sp.f, sp.b, sp.t); continue; }
      block.push(strip(line));
    }
    flushPend(); flushBlock();
    return out;
  }

  var api = { parse: parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FlashParse = api;
})(typeof window !== 'undefined' ? window : this);
