// The Wobbly Spoon's drawings, all made for this game: its ten customers and Marge, the spoon on the sign.
// Each sits behind the counter: a 200 by 200 picture cut off by the counter at its foot. Parts that move are classed
// (.eye blinks, .bob breathes, .m the mouth, and each one's own bit of business) and moved in wobblyspoon.html's styles.
//   SpoonArt.face(id) an SVG string; SpoonArt.marge(); SpoonArt.bg(id) the color behind them
(function (root) {
  'use strict';
  var K = '#1d1733', O = ' stroke="' + K + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  function p(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + O + (x || '') + '/>'; }
  function q(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }   // (no outline: shading, marks)
  function l(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || K) + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function c(x, y, r, f, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (o === 0 ? '' : O) + '/>'; }
  function e(x, y, a, b, f, o, t) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (o === 0 ? '' : O) + (t ? ' transform="' + t + '"' : '') + '/>'; }
  function r(x, y, w, h, n, f, x2) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + n + '" fill="' + f + '"' + O + (x2 || '') + '/>'; }
  // a pair of eyes: whites with a pupil that looks (dx, dy)
  function eyes(x1, x2, y, R, dx, dy, w) { function one(x) { return '<g class="eye">' + c(x, y, R, w || '#fff') + c(x + (dx || 0), y + (dy || 0), R * 0.48, K, 0) + c(x + (dx || 0) - R * 0.16, y + (dy || 0) - R * 0.2, R * 0.16, '#fff', 0) + '</g>'; } return one(x1) + one(x2); }
  function dots(x1, x2, y, R) { return '<g class="eye">' + c(x1, y, R, K, 0) + c(x1 - R * .3, y - R * .35, R * .32, '#fff', 0) + '</g><g class="eye">' + c(x2, y, R, K, 0) + c(x2 - R * .3, y - R * .35, R * .32, '#fff', 0) + '</g>'; }
  function m(s) { return '<g class="m">' + s + '</g>'; }
  function cheeks(x1, x2, y, f) { return e(x1, y, 10, 6, f || '#ff8f9c', 0) + e(x2, y, 10, 6, f || '#ff8f9c', 0); }

  var F = {
    gus: { bg: '#7fb6ff', d: function () {   // a cloud in a clip-on tie, rain dripping off him
      return '<g class="drip">' + ['58,168', '96,176', '142,168'].map(function (s) { var a = s.split(','); return q('M' + a[0] + ' ' + a[1] + 'c-6 9-8 12-8 16a8 8 0 0 0 16 0c0-4-2-7-8-16z', '#3f7fe0'); }).join('') + '</g>' +
        '<g class="bob" transform="translate(1 8) scale(.93)">' + p('M46 158c-22 0-32-15-30-31 2-15 13-23 26-24-2-25 14-43 36-45 10-19 34-26 53-16 14 7 21 19 22 33 21 1 34 16 33 34 14 4 20 14 17 27-3 14-14 22-31 22z', '#f4f8ff') +
        q('M46 155c-19 0-28-12-27-25 8 11 20 14 34 11 9 9 30 9 42 0 13 9 32 8 43-1 16 6 34 4 48-8 1 14-10 23-28 23z', '#c9dcf7') +
        eyes(82, 122, 104, 14, 2, 3) + l('M68 82c6-6 14-7 21-4M116 78c8-3 15-1 20 5', 5) + m(p('M88 128c8 9 22 9 30 0', 'none')) + cheeks(62, 142, 122) +
        p('M94 150l9 7 9-7v14l-9-6-9 6z', '#e84a5f') + p('M99 160h8l6 26-10 12-10-12z', '#e84a5f') + '</g>'; } },
    moon: { bg: '#4b3f8f', d: function () {   // a round old moon with a bun, spectacles on a chain and a shawl
      return '<g class="bob">' + p('M24 206c4-34 34-48 76-48s72 14 76 48z', '#c55a8a') + l('M44 184l14-14M70 178l12-14M102 176v-14M132 178l-10-14M158 186l-14-15', 4, '#ffd1e6') +
        c(100, 36, 21, '#e9e4d2') + l('M88 28c8 6 18 7 26 1M86 40c9 6 20 6 28 0', 3, '#b3aa8c') + c(100, 98, 66, '#fff3bf') + q('M100 32a66 66 0 1 0 60 93c-34 22-92 6-92-44 0-23 13-41 32-49z', '#f3dc8a', ' transform="matrix(-1 0 0 1 200 0)"') +
        c(56, 66, 8, '#e8cd74', 0) + c(143, 128, 9, '#e0c263', 0) + c(128, 52, 6, '#ecd684', 0) + c(58, 132, 6, '#e8cd74', 0) +
        '<g class="eye">' + c(76, 98, 5.5, K, 0) + '</g><g class="eye">' + c(124, 98, 5.5, K, 0) + '</g>' +
        '<g fill="rgba(255,255,255,.45)"' + O + '><circle cx="76" cy="98" r="19"/><circle cx="124" cy="98" r="19"/></g>' + l('M95 95c3-4 7-4 10 0M57 96l-20-6M143 96l20-6', 4.5) + l('M37 90c-6 20-2 44 10 62M163 90c6 20 2 44-10 62', 2.5, '#ffd166') +
        l('M62 72c8-6 18-7 26-3M112 69c8-4 18-3 26 3', 4.5) + m(l('M80 133c12 9 28 9 40 0', 5)) + cheeks(54, 146, 118, '#ffab8a') + '</g>'; } },
    coat: { bg: '#e2a45c', d: function () {   // three snails: one looking out from under the hat, one between the buttons, one holding the hem
      return '<g class="bob">' + p('M30 206l10-70c4-18 18-24 34-26h52c16 2 30 8 34 26l10 70z', '#b88a4c') + p('M74 110l26 34 26-34 14 8-22 50-18-20-18 20-22-50z', '#a0743a') + l('M100 150v56', 4) + c(88, 184, 5, '#6b4a1f') + c(88, 204, 5, '#6b4a1f') +
        // the middle one, peeping out where a button should be
        '<g class="peek">' + e(122, 178, 17, 12, '#9fd27a') + l('M116 168l-3-13M128 168l3-13', 4) + c(113, 153, 4.5, '#fff') + c(131, 153, 4.5, '#fff') + c(113, 153, 1.8, K, 0) + c(131, 153, 1.8, K, 0) + l('M116 182c4 3 8 3 12 0', 3) + '</g>' +
        // the top one: the head, its shell for a very large hairdo
        c(142, 74, 27, '#e8745a') + l('M142 74m-1 0a7 7 0 1 1 7 7c-10 2-18-6-16-16 2-10 14-14 23-9', 4.5) +
        p('M60 118c-4-34 8-56 38-58 24-2 40 14 38 40-1 12-8 20-20 22z', '#b7e08c') + '<g class="stalk">' + l('M82 62l-10-20M106 60l4-22', 7) + l('M82 62l-10-20M106 60l4-22', 3, '#b7e08c') + eyes(71, 111, 38, 11, 2, 2) + '</g>' +
        p('M44 60c14-10 78-16 96-8 6 3 5 9-2 10-28 5-60 8-90 8-9 0-11-6-4-10z', '#5a4630', ' transform="rotate(-3 92 60) translate(0 14)"') + p('M62 72c-2-22 8-26 30-28 20-2 30 2 32 22-18 6-42 8-62 6z', '#6b543a', ' transform="translate(0 4)"') + q('M62 73c20 2 44 0 62-6v8c-20 6-42 8-61 6z', '#e84a5f') +
        m(l('M78 108c8 5 18 4 25-2', 4.5)) + l('M66 98l-24-5M66 103l-24 4M118 96l20-8M119 101l22 0', 3) + '</g>'; } },
    crumb: { bg: '#5fc6c0', d: function () {   // a see-through toaster with a sheet's hem, toast half up
      return '<g class="bob" opacity=".96"><g class="toast">' + p('M66 66V38c-8-3-8-20 6-22h22c14 2 14 19 6 22v28z', '#e2a75a') + p('M106 66V44c-8-3-8-18 6-20h20c14 2 14 17 6 20v22z', '#d08f43') + q('M74 60V34c-3-3-2-9 4-10h12c6 1 7 7 4 10v26z', '#f6d59a') + '</g>' +
        p('M30 190V92c0-22 10-32 30-32h80c20 0 30 10 30 32v98c-8 10-16 10-23 0-8 10-16 10-24 0-8 10-16 10-23 0-8 10-16 10-24 0-7 10-15 10-23 0-8 10-16 10-23 0z', '#e8fbff') + q('M158 72c8 5 9 12 9 22v94c-5 7-11 7-17 0V96c0-12-2-18-8-24z', '#b5e3ea') +
        l('M50 74h100', 4, '#9fd0d8') + p('M170 104h14v18h-14', '#ffd166') +
        eyes(78, 124, 112, 16, -2, 2) + m(p('M86 144c0-7 30-7 30 0 0 16-30 16-30 0z', '#51326b') + q('M92 151c4-4 14-4 18 0-3 5-15 5-18 0z', '#ff8f9c')) + cheeks(56, 146, 136) + '</g>'; } },
    fern: { bg: '#f2a7c3', d: function () {   // a fern in a gilt pot, a small crown, one eyebrow up
      var leaf = function (d, f) { return p(d, f); };
      return '<g class="leaves">' + leaf('M92 100C60 92 30 66 20 30c34 4 66 28 80 62z', '#3fa35b') + leaf('M108 100c32-8 62-34 72-70-34 4-66 28-80 62z', '#3fa35b') + leaf('M84 112C52 118 24 108 8 84c28-8 62 0 82 18z', '#57bf6d') + leaf('M116 112c32 6 60-4 76-28-28-8-62 0-82 18z', '#57bf6d') + leaf('M100 104C76 78 76 40 100 12c24 28 24 66 0 92z', '#6fd585') +
        l('M34 42c18 14 40 32 54 50M166 42c-18 14-40 32-54 50M24 90c20 2 42 8 58 16M176 90c-20 2-42 8-58 16M100 30v60', 3, '#23703a') + '</g>' +
        '<g class="bob">' + p('M40 104h120l-14 102H54z', '#f7f0dc') + p('M34 94h132v22H34z', '#ffd166') + q('M150 118h7l-11 88h-10z', '#d9cda8') +
        p('M76 94l-6-26 16 12 14-18 14 18 16-12-6 26z', '#ffc233') + c(100, 82, 4.5, '#e84a5f') +
        '<g class="eye">' + c(80, 144, 12, '#fff') + c(82, 146, 5.5, K, 0) + '</g><g class="eye">' + c(120, 144, 12, '#fff') + c(122, 146, 5.5, K, 0) + '</g>' + p('M66 140c4-9 24-9 28 0z', '#e6a6c8') + p('M106 140c4-9 24-9 28 0z', '#e6a6c8') + l('M66 130c8-4 16-4 24 0M108 127c8-6 18-6 26 0', 5) +
        m(p('M88 172c6-7 9-5 12-2 3-3 6-5 12 2-6 9-18 9-24 0z', '#d63d5c')) + c(134, 166, 3, K, 0) + '</g>'; } },
    box: { bg: '#ffcf5a', d: function () {   // a mailbox with its door for a jaw, full of other people's letters
      return '<g class="bob">' + r(88, 170, 24, 40, 2, '#8a5a34') + p('M28 172V98c0-34 26-56 62-56h34c34 0 50 22 50 56v74z', '#3f6fd8') + q('M124 45c32 0 47 20 47 53v71h-22V98c0-32-8-48-25-53z', '#2c51a8') +
        '<g class="flag">' + r(166, 60, 9, 52, 3, '#e84a5f') + r(166, 52, 28, 22, 3, '#e84a5f') + '</g>' + eyes(64, 112, 84, 16, 3, 1) + l('M46 62c6-8 18-10 27-5M102 57c10-5 21-2 27 6', 5) +
        '<g class="mail">' + r(58, 112, 54, 34, 3, '#fffdf4', ' transform="rotate(-9 84 128)"') + l('M58 117l28 16 23-24', 3.5) + r(84, 118, 44, 28, 3, '#ffe1ec', ' transform="rotate(8 106 132)"') + '</g>' +
        m(p('M40 140h108c2 0 4 2 4 4v22c0 8-5 12-13 12H49c-8 0-13-4-13-12v-22c0-2 2-4 4-4z', '#6a94f0')) + r(84, 152, 20, 8, 4, '#ffd166') + '</g>'; } },
    sock: { bg: '#ff9d6e', d: function () {   // a striped sock standing on its toe with a lonely patch
      return '<g class="bob">' + p('M62 34h70c4 0 7 3 7 7v80c0 14 12 20 28 26 20 8 24 26 18 42-2 6-6 12-12 17H92c-22-6-36-22-36-46V41c0-4 2-7 6-7z', '#fff6e6') + q('M59 74h77v18H59zM59 112h77c0 7 2 12 6 17H59z', '#4fb3a9') + p('M56 34c0-12 4-18 12-18h58c9 0 13 6 13 18v14H56z', '#e84a5f') + l('M72 22v20M86 22v20M100 22v20M114 22v20M127 22v20', 3.5, '#a82a3f') +
        q('M150 141c26 5 38 14 38 32 0 14-5 24-13 30h-22c9-20 9-42-3-62z', '#e84a5f') + p('M62 160l24-5 5 22-24 5z', '#ffd166') + l('M66 156l3 8M76 153l2 8M69 176l3 8M80 174l2 8', 3) +
        eyes(80, 118, 96, 15, 2, -2) + l('M62 76c6-1 12-4 16-8M120 68c4 4 10 7 16 8', 5) + m(l('M86 132c8-7 20-7 27 0', 5)) + '<g class="tear">' + q('M66 114c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z', '#6cc3ff') + '</g></g>'; } },
    norm: { bg: '#9bd3e6', d: function () {   // a yeti in a false mustache, a small hat and a tie: nothing to see here
      return '<g class="bob">' + p('M8 206c0-30 8-52 24-64-8-46 12-104 68-104s76 58 68 104c16 12 24 34 24 64z', '#f4fbff') + q('M168 142c14 12 21 34 21 61h-30c2-22-2-44-12-60 14-22 14-54 4-78 14 20 20 48 17 77z', '#c5dfea') + l('M26 160l-8 14M34 178l-10 14M174 160l8 14M166 178l10 14', 4) +
        p('M58 92c0-24 18-34 42-34s42 10 42 34c0 28-16 46-42 46s-42-18-42-46z', '#8fb8d4') + dots(82, 118, 90, 8) + l('M68 74c6-5 14-6 22-2M110 72c8-4 16-3 22 2', 6) + e(100, 104, 9, 6, '#48637c') +
        '<g class="stache">' + p('M100 114c-8-8-20-4-24 4-3 6-10 7-14 4 4 14 28 16 38 4 10 12 34 10 38-4-4 3-11 2-14-4-4-8-16-12-24-4z', '#6b3f1f') + '</g>' + m('') +
        p('M66 44h68l-4 10H70z', '#2f2747') + p('M78 44l3-28h38l3 28z', '#3c3260') + q('M80 34h40l1 8H79z', '#e84a5f') + p('M90 152l10 8 10-8v16l-10-7-10 7z', '#ffc233') + p('M96 162h8l8 32-12 14-12-14z', '#ffc233') + l('M94 180l12 6M92 190l14 7', 3.5) + '</g>'; } },
    dust: { bg: '#b79af2', d: function () {   // a robot vacuum in dark glasses and a paper bag of belongings on a stick
      return '<g class="bob">' + l('M150 158l28-78', 7) + l('M150 158l28-78', 3, '#a8713c') + p('M160 58c10-10 26-10 34 0 6 10 0 26-8 30-10 4-22 2-28-6-4-8-4-18 2-24z', '#e84a5f') + c(172, 66, 3, '#fff', 0) + c(184, 74, 3, '#fff', 0) + c(172, 80, 3, '#fff', 0) +
        e(94, 150, 80, 44, '#3b3a52') + e(94, 138, 80, 44, '#e9ecf5') + e(94, 132, 60, 29, '#c4cadd') + '<g class="lamp">' + c(94, 116, 7, '#5dff9b') + '</g>' +
        p('M38 128c16-5 34-5 50 0v7c0 12-8 19-23 19s-26-8-27-19z', '#1d1733') + p('M100 128c16-5 34-5 50 0-1 18-10 26-27 26-15 0-23-7-23-19z', '#1d1733') + l('M86 130c5-3 11-3 16 0', 6) + l('M48 134l10 8M112 134l10 8', 4, '#8fa0ff') +
        m(l('M78 166c10 5 24 5 33-1', 5)) + '<g class="bris">' + l('M24 172l-12 10M22 164l-14 4M30 180l-8 14M160 176l10 12', 4) + '</g></g>'; } },
    cin: { bg: '#ff7f6e', d: function () {   // a small dragon mid-hiccup, a puff of smoke going up
      return '<g class="puff">' + c(152, 52, 9, '#d9d4ea', 0) + c(166, 38, 12, '#ebe7f6', 0) + c(182, 20, 8, '#f6f3fc', 0) + '</g><g class="bob">' +
        p('M40 206c-26-14-34-40-26-62 12 4 20 12 26 22z', '#ffb03a') + p('M160 206c26-14 34-40 26-62-12 4-20 12-26 22z', '#ffb03a') + p('M46 206c-4-34 14-56 54-56s58 22 54 56z', '#58b368') + p('M76 206c-2-24 6-38 24-38s26 14 24 38z', '#ffe9a8') + l('M82 184h36M80 197h40', 3, '#d9b95a') +
        p('M56 58l-14-32c14 2 24 8 32 20zM144 58l14-32c-14 2-24 8-32 20z', '#ffe9a8') + p('M86 40l14-22 14 22z', '#ffb03a') + p('M36 98c0-38 26-60 64-60s64 22 64 60c0 16-6 26-16 34-10 18-28 26-48 26s-38-8-48-26c-10-8-16-18-16-34z', '#6cc97c') + q('M146 60c10 9 15 22 15 38 0 15-6 24-15 32-9 16-25 24-43 25 26-14 48-44 43-95z', '#4aa65c') +
        eyes(74, 126, 86, 18, 0, -1) + c(88, 116, 3.5, K, 0) + c(112, 116, 3.5, K, 0) + m(p('M84 132c0-5 32-5 32 0 0 14-32 14-32 0z', '#7a2038') + '<g class="flame">' + q('M100 134c-9 7-12 14-8 21 2 5 6 7 8 7s6-2 8-7c4-7 1-14-8-21z', '#ffc233') + q('M100 143c-4 4-5 8-3 11 2 3 4 3 6 0 2-3 1-7-3-11z', '#ff6b3d') + '</g>') + cheeks(54, 146, 108, '#ff9d8a') + '</g>'; } }
  };
  // Marge: a serving spoon with a bend in her handle, cat-eye glasses, a paper hat and a pencil
  function marge() {
    return '<g class="bob">' + p('M90 206c-2-22 10-28 8-48h20c4 22-12 28-8 48z', '#c9cfe0') + p('M100 22c34 0 52 28 52 62 0 38-22 78-52 78S48 122 48 84c0-34 18-62 52-62z', '#e6eaf5') + q('M118 27c22 8 31 32 31 57 0 36-20 73-46 75 22-24 34-84 15-132z', '#b7bfd6') + q('M66 60c4-12 10-18 18-20-6 8-10 18-11 30-4 1-9-3-7-10z', '#fff') +
      p('M58 46c14-30 70-32 86 0l-6 8c-20-10-54-10-74 0z', '#fff6e6') + q('M62 48c18-11 60-11 78 0l-3 5c-20-9-52-9-72 0z', '#e84a5f') +
      '<g class="eye">' + c(79, 88, 5.5, K, 0) + '</g><g class="eye">' + c(121, 88, 5.5, K, 0) + '</g><g fill="rgba(255,255,255,.35)" stroke="#d63d5c" stroke-width="5" stroke-linejoin="round"><path d="M56 74l12 1c12-1 26 2 26 13 0 9-7 15-17 15s-15-8-16-16z"/><path d="M144 74l-12 1c-12-1-26 2-26 13 0 9 7 15 17 15s15-8 16-16z"/></g>' + l('M94 86c4-3 8-3 12 0', 4.5, '#d63d5c') +
      m(p('M82 122c12 6 26 6 37-2-2 16-10 22-19 22s-17-7-18-20z', '#c22f50') + q('M88 126c8 3 18 3 26-2v5c-8 4-17 4-25 1z', '#fff')) + cheeks(64, 137, 114) + '<g>' + l('M146 58l20-26', 8) + l('M146 58l20-26', 4, '#ffc233') + '</g></g>';
  }
  function svg(inner, cls) { return '<svg class="wa ' + (cls || '') + '" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + inner + '</svg>'; }
  root.SpoonArt = {
    face: function (id, cls) { var f = F[id]; return svg(f ? f.d() : marge(), 'c-' + id + ' ' + (cls || '')); },
    marge: function (cls) { return svg(marge(), 'c-marge ' + (cls || '')); },
    bg: function (id) { return F[id] ? F[id].bg : '#ffd166'; },
    ids: Object.keys(F)
  };
})(window);
