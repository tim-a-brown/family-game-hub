// ═══════════════════════════════════════════════════════════════════════════
// Game icons: flat badges built from two layers.
//   1. A base shape for the game's category (playing card, game board, die,
//      jigsaw piece, letter tile, speech bubble, poker chip, arcade screen,
//      clipboard) drawn in white on a tile of the game's colour.
//   2. A small mark for the game itself, drawn inside the base.
// GameIcon(id) returns an <svg> string. Marks are authored on a 24×24 grid.
// ═══════════════════════════════════════════════════════════════════════════
var GameIcon = (function () {
  var K = '#231a47', W = '#ffffff', R = '#e5263f', Y = '#ffc22e', G = '#22b866', B = '#2f7dff',
      O = '#ff7a29', P = '#8b55ff', S = '#a9a3c2', CREAM = '#fff6e2';
  var uid = 0;

  function txt(t, size, fill, y, x) {
    return '<text x="' + (x || 12) + '" y="' + (y || 12) + '" text-anchor="middle" dominant-baseline="central" ' +
      'font-family="Lilita One, ui-rounded, system-ui, sans-serif" font-size="' + size + '" fill="' + fill + '">' + t + '</text>';
  }
  function circ(x, y, r, f, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function rect(x, y, w, h, rx, f, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function path(d, f, extra) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (extra || '') + '/>'; }
  function line(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }

  // Rook & Rally's double R (Tim's sign, 2027-01-01), on the sign's own grid: a the navy bands, b the red ones over them
  var RR = { a: 'M348,100H636C736,100 813,172 813,270C813,374 738,462 622,480C698,446 742,388 742,322C742,246 692,191 616,190L424,189C366,189 326,192 288,207ZM78,653L150,530C206,434 252,362 432,362C480,362 516,364 553,367C442,386 366,432 325,496C293,546 274,602 248,653ZM464,440C500,408 545,384 599,370L640,390C630,430 600,470 556,484C528,466 496,452 464,440Z',
    b: 'M266,256C292,245 318,241 350,241H552C630,241 676,288 676,347C676,418 630,475 563,487L548,477C584,464 604,428 604,393C604,358 584,338 544,337L420,332C332,332 272,338 199,380ZM464,440C500,452 535,469 563,487C640,536 714,596 777,657H650C580,600 500,543 415,489C430,470 447,453 464,440ZM390,533C452,567 514,612 566,657H470C436,634 398,618 359,606C366,580 377,555 390,533Z' };

  var HEART = 'M12 21s-8.5-5.3-8.5-11.2A4.6 4.6 0 0 1 12 7.1a4.6 4.6 0 0 1 8.5 2.7C20.5 15.7 12 21 12 21z';
  var SPADE = 'M12 2.5s-8.2 6.4-8.2 11a4.1 4.1 0 0 0 7.1 2.8c-.2 1.8-.9 3.4-2.3 5.2h6.8c-1.4-1.8-2.1-3.4-2.3-5.2a4.1 4.1 0 0 0 7.1-2.8c0-4.6-8.2-11-8.2-11z';

  // ── Category bases: [svg for the base, transform that places the 24×24 mark]
  var BASE = {
    cards: function () {
      return [rect(16, 8, 21, 30, 3.5, W, ' opacity=".45" transform="rotate(12 26 24)"') +
              rect(11, 8.5, 22, 31, 3.5, W, ' transform="rotate(-7 22 24)"'),
              'rotate(-7 22 24) translate(12.4 14.4) scale(.8)'];
    },
    specialty: function () { return BASE.cards(); },
    board: function () {
      return [rect(8, 8, 32, 32, 6, W) + rect(8, 8, 16, 16, 0, K, ' opacity=".05"') + rect(24, 24, 16, 16, 0, K, ' opacity=".05"') +
              rect(8, 8, 32, 32, 6, 'none', ' stroke="' + K + '" stroke-opacity=".12" stroke-width="1.5"'),
              'translate(12 12)'];
    },
    dice: function () {
      return [rect(9, 11, 30, 30, 8, K, ' opacity=".22"') + rect(9, 8.5, 30, 30, 8, W), 'translate(12.5 11.5) scale(.96)'];
    },
    puzzle: function () {
      return [rect(9, 12, 26, 26, 5, W) + circ(22, 12, 4.6, W) + circ(35, 25, 4.6, W), 'translate(11 14) scale(.92)'];
    },
    words: function () {
      return [rect(9, 10, 30, 30, 5, '#e2c995') + rect(9, 8, 30, 29, 5, CREAM), 'translate(12 10.5)'];
    },
    party: function () {
      return [path('M13 8h22a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6H22l-7.5 6.5V33H13a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z', W), 'translate(14 10.5) scale(.83)'];
    },
    casino: function (c) {
      var notches = '';
      for (var i = 0; i < 8; i++) notches += rect(22.2, 6.6, 3.6, 5.5, 1, c, ' transform="rotate(' + (i * 45) + ' 24 24)"');
      return [circ(24, 24, 17.5, W) + notches + circ(24, 24, 11, W, ' stroke="' + c + '" stroke-width="1.6" stroke-dasharray="2.5 2.5"'), 'translate(15 15) scale(.75)'];
    },
    arcade: function () {
      return [rect(7, 8, 34, 28, 6, W) + rect(10, 11, 28, 22, 3, K) + rect(19, 36, 10, 4, 1.5, W), 'translate(14 12) scale(.83)'];
    },
    sign: function () {   // Rook & Rally: the sign itself, a cream panel in a worn blue frame, over the whole tile
      return [rect(0, 0, 48, 48, 13, '#1f5f92') + rect(1, 1, 46, 46, 12, 'none', ' stroke="#5d9cc8" stroke-opacity=".55" stroke-width="1"') + rect(4.4, 4.4, 39.2, 39.2, 8.8, '#f4ecda'), 'translate(5.2 5.2) scale(1.567)'];
    },
    console: function () {   // a cartridge: the shell, with a label for the mark
      return [path('M10 7h28v28a3 3 0 0 1-3 3h-4v4H17v-4h-4a3 3 0 0 1-3-3z', W) + rect(13, 33, 22, 2, 1, K, ' opacity=".12"') + rect(13, 36, 22, 1.4, .7, K, ' opacity=".1"'), 'translate(13 9.5) scale(.92)'];
    },
    tools: function () {
      return [rect(11, 10, 26, 31, 4, W) + rect(18, 7, 12, 6, 2, K, ' opacity=".55"'), 'translate(13 15.5) scale(.92)'];
    }
  };

  // ── Game marks (24×24). c = the game's colour.
  var MARK = {
    // Cards
    hearts: function () { return path(HEART, R); },
    spades: function () { return path(SPADE, K); },
    pinochle: function (c) {   // the pinochle itself: the queen of spades over the jack of diamonds
      return rect(2.5, 4, 11, 15.5, 2, W, ' stroke="' + K + '" stroke-width="1.2" transform="rotate(-10 8 12)"') + txt('Q', 8.5, K, 10, 7.4) + rect(10.5, 4.5, 11, 15.5, 2, W, ' stroke="' + R + '" stroke-width="1.2" transform="rotate(10 16 12)"') + txt('J', 8.5, R, 11, 16.5);
    },
    gofish: function (c) {   // a fish leaping over a fanned pair of cards
      return rect(3, 9, 9, 12.5, 1.6, W, ' stroke="' + K + '" stroke-width="1.1" transform="rotate(-14 7.5 15)"') + rect(11.5, 9.5, 9, 12.5, 1.6, W, ' stroke="' + K + '" stroke-width="1.1" transform="rotate(12 16 16)"') +
        '<g transform="translate(-1.8 -2.4) scale(1.42)">' + path('M4.5 6.2c2.6-3 7.6-3.4 10.6-.6l2.2-1.8-.5 3 .6 2.9-2.3-1.6c-3.1 2.6-7.9 2.2-10.6-.8z', c, ' stroke="' + K + '" stroke-width=".7" stroke-linejoin="round"') + circ(7.4, 6.1, .6, K) + '</g>';
    },
    war: function (c) {   // two cards turned up against each other, a spark where they meet
      return rect(1.5, 6, 10, 14, 2, W, ' stroke="' + K + '" stroke-width="1.2" transform="rotate(-16 6.5 13)"') + txt('K', 8, K, 12.6, 6.2) +
        rect(12.5, 6, 10, 14, 2, W, ' stroke="' + R + '" stroke-width="1.2" transform="rotate(16 17.5 13)"') + txt('K', 8, R, 12.6, 17.8) +
        path('M12 1.5l1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 7.7 9.5 9.1l.6-2.8L8 4.4l2.8-.3z', Y, ' stroke="' + K + '" stroke-width=".8" stroke-linejoin="round"');
    },
    canasta: function (c) {   // a canasta squared up: a pile of cards, a red seven on top
      return rect(4.5, 7, 11, 15, 2, K, ' opacity=".28"') + rect(6.8, 5.3, 11, 15, 2, K, ' opacity=".5"') + rect(9, 3.5, 11, 15, 2, R) + txt('7', 9.5, W, 11.3, 14.5);
    },
    bridge: function (c) { return rect(3, 6, 10.5, 7.5, 1.6, W, ' stroke="' + K + '" stroke-width="1.2"') + txt('1', 7, K, 9.9, 6.2) + path('M10.6 8.2s-1.6 1.2-1.6 2.1a.8.8 0 0 0 1.4.5l-.4 1h1.2l-.4-1a.8.8 0 0 0 1.4-.5c0-.9-1.6-2.1-1.6-2.1z', K) + rect(9.5, 11, 11.5, 8, 1.6, R) + txt('NT', 6.2, W, 15.2, 15.2); },
    euchre: function (c) { return txt('J', 19, c, 11) + path('M12 17.5l2 2.5-2 2.5-2-2.5z', R); },
    cribbage: function (c) {
      var h = ''; for (var i = 0; i < 5; i++) h += circ(5 + i * 3.5, 14, .9, K, ' opacity=".35"');
      return rect(2, 10.5, 20, 7, 3.5, c) + h + rect(7.2, 5, 2.4, 9.5, 1.2, R) + rect(14.2, 6.5, 2.4, 8, 1.2, B);
    },
    'gin-rummy': function (c) {   // two melds: a fan of three black cards above a fan of three red
      function fan(cy, col) { var s = ''; [-26, 0, 26].forEach(function (a) { s += rect(8.4, cy - 11.5, 7.2, 10.6, 1.2, col, ' stroke="' + W + '" stroke-width=".9" transform="rotate(' + a + ' 12 ' + cy + ')"'); }); return s; }
      return fan(11.4, K) + fan(24.6, R);
    },
    crazy8s: function (c) {   // a wild 8 with the four suits round it
      return txt('8', 19, c, 12.6) + path(HEART, R, ' transform="translate(15.6 1.2) scale(.3)"') + path(SPADE, K, ' transform="translate(1.6 1.4) scale(.28)"') +
        path('M12 2 19 12 12 22 5 12z', R, ' transform="translate(15.9 15.4) scale(.3)"') + circ(4.1, 17.6, 1.35, K) + circ(6.3, 17.6, 1.35, K) + circ(5.2, 15.8, 1.35, K) + rect(4.75, 17.4, .9, 3, .3, K);
    },
    wizard: function () { return path('M12 2 6.5 17h11z', P) + rect(3, 16.5, 18, 3.6, 1.8, P) + path('M12.5 8.5l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z', Y); },
    flip7: function (c) { return txt('7', 24, c, 12.5); },
    'five-crowns': function () { return path('M3 18 2 7l5.5 4.5L12 4l4.5 7.5L22 7l-1 11z', Y, ' stroke="' + K + '" stroke-width="1.2" stroke-linejoin="round"') + rect(3, 18, 18, 3, 1, Y, ' stroke="' + K + '" stroke-width="1.2"'); },
    rook: function () { return path('M5 15c0-4 3-7.5 7.5-7.5 1.4 0 2.5-1.6 4.2-1.6 1.6 0 2.8 1.3 2.8 2.9l2.5 1-2.6 1C19 15.5 15.5 19 11 19H4l2.5-2.2z', K) + circ(16.8, 8.4, .9, W); },
    spanishone: function () {   // UNO (its id stays spanishone): the name in yellow on a tilted red oval with a yellow rim
      return '<g transform="rotate(-16 12 12)"><ellipse cx="12.4" cy="12.8" rx="11.4" ry="7.4" fill="' + K + '"/><ellipse cx="12" cy="12" rx="11.4" ry="7.4" fill="#e3242b" stroke="' + Y + '" stroke-width="1"/>' +
        '<text x="12.3" y="12.9" text-anchor="middle" dominant-baseline="central" font-family="Schibsted Grotesk, system-ui, sans-serif" font-weight="800" font-size="8.6" fill="' + K + '" transform="skewX(-8)" style="transform-box:fill-box;transform-origin:center">UNO</text>' +
        '<text x="12" y="12.4" text-anchor="middle" dominant-baseline="central" font-family="Schibsted Grotesk, system-ui, sans-serif" font-weight="800" font-size="8.6" fill="' + Y + '" stroke="' + K + '" stroke-width=".9" paint-order="stroke" transform="skewX(-8)" style="transform-box:fill-box;transform-origin:center">UNO</text></g>';
    },
    phase10: function (c) { return txt('10', 18, c, 12.5); },
    solitaire: function () { return txt('A', 18, K, 9.5) + path('M12 14s-3.6 2.8-3.6 4.8a1.8 1.8 0 0 0 3.1 1.2l-.9 2.3h2.8l-.9-2.3a1.8 1.8 0 0 0 3.1-1.2C15.6 16.8 12 14 12 14z', K); },
    freecell: function (c) { return rect(2, 3, 9, 8, 2, 'none', ' stroke="' + c + '" stroke-width="2"') + rect(13, 3, 9, 8, 2, c) + rect(2, 13, 9, 8, 2, c) + rect(13, 13, 9, 8, 2, 'none', ' stroke="' + c + '" stroke-width="2"'); },
    pyramid: function (c) { return rect(9, 2, 6, 6, 1.2, c) + rect(5.5, 9, 6, 6, 1.2, c) + rect(12.5, 9, 6, 6, 1.2, R) + rect(2, 16, 6, 6, 1.2, R) + rect(9, 16, 6, 6, 1.2, c) + rect(16, 16, 6, 6, 1.2, c); },
    pokersquares: function (c) { var s = ''; for (var i = 0; i < 9; i++) s += rect(2 + (i % 3) * 7, 2 + Math.floor(i / 3) * 7, 6, 6, 1.4, i % 2 ? R : c); return s; },
    anoria: function () {   // Arvela's mark, drawn: the gilt A inside its ring, the armillary sphere where the A's bar would be
      var g = '#b07a16', d = '#6e4a0e';
      return path('M4.4 16.6A8.6 8.6 0 1 1 19.6 16.6', 'none', ' stroke="' + d + '" stroke-width="1.6" stroke-linecap="round"') +   // the ring, open under the A
        path('M12 .9l1.1 1.9-1.1 1-1.1-1z', g) + path('M2 11.4l1.9-.9.9 .9-.9.9z', g) + path('M22 11.4l-1.9-.9-.9.9.9.9z', g) +   // its finials, top and either side
        line('M5.1 21.4 12 3.6l6.9 17.8', g, 2.9) + line('M3.6 21.5h3.2M17.2 21.5h3.2', d, 1.2) +   // the A on its two feet
        circ(12, 14.6, 3.3, '#fff', ' stroke="' + d + '" stroke-width="1.3"') +   // the sphere
        '<ellipse cx="12" cy="14.6" rx="3.1" ry="1.1" fill="none" stroke="' + g + '" stroke-width=".8" transform="rotate(-24 12 14.6)"/>' +
        '<ellipse cx="12" cy="14.6" rx="1.2" ry="3.1" fill="none" stroke="' + g + '" stroke-width=".8" transform="rotate(-24 12 14.6)"/>' + circ(12, 14.6, .9, d);
    },
    lorcana: function () { return path('M12 1.5c.8 5.7 3.8 8.7 9.5 9.5-5.7.8-8.7 3.8-9.5 9.5-.8-5.7-3.8-8.7-9.5-9.5 5.7-.8 8.7-3.8 9.5-9.5z', P) + path('M19.5 15.5c.3 2 1.2 3 3 3.2-1.8.3-2.7 1.2-3 3.2-.3-2-1.2-2.9-3-3.2 1.8-.2 2.7-1.2 3-3.2z', Y); },

    // Board
    chess: function () { return path('M12 2.5a3 3 0 0 0-1.7 5.5C8.6 9 7.8 10.6 7.8 12h8.4c0-1.4-.8-3-2.5-4A3 3 0 0 0 12 2.5zM9.2 13l-1.2 5.5h8l-1.2-5.5zM5.5 19.5h13v2.8h-13z', K); },
    xiangqi: function () {   // a boxwood piece with the red General's character carved in a ring
      return circ(12, 13.4, 10.6, '#8a5a2a') + circ(12, 12, 10.6, '#f1d6a2') + circ(12, 12, 8.4, 'none', ' stroke="#b3121b" stroke-width="1.3"') +
        '<text x="12" y="12.4" text-anchor="middle" dominant-baseline="central" font-family="Kaiti TC, STKaiti, PingFang TC, Hiragino Sans, Noto Sans CJK TC, WenQuanYi Zen Hei, serif" font-weight="700" font-size="11" fill="#b3121b">帥</text>';
    },
    checkers: function () { return '<ellipse cx="12" cy="16" rx="9" ry="4.2" fill="#a51428"/>' + rect(3, 11, 18, 5, 0, '#a51428') + '<ellipse cx="12" cy="11" rx="9" ry="4.2" fill="' + R + '"/>' + '<ellipse cx="12" cy="11" rx="5.5" ry="2.4" fill="none" stroke="#ff8b99" stroke-width="1.3"/>'; },
    connectfour: function () { var s = rect(1, 3, 22, 19, 3, B); var cols = [[0, R, Y], [Y, R, R], [R, Y, Y]]; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) s += circ(5.5 + c * 6.5, 7.5 + r * 6, 2.4, cols[r][c] || '#173c8a'); return s; },
    tictactoe: function () { return line('M9 3v18M15 3v18M3 9h18M3 15h18', K, 1.6) + line('M3.8 3.8l3.4 3.4M7.2 3.8 3.8 7.2', R, 2.2) + circ(18, 18, 2.4, 'none', ' stroke="' + B + '" stroke-width="2.2"') + line('M10.3 16.3l3.4 3.4M13.7 16.3l-3.4 3.4', R, 2.2); },
    linesofaction: function () {   // three stones joined by a line of play, one white stone across it
      return line('M5 18.5 12 11.5 19 4.5', '#ffd75a', 1.6) + circ(5, 18.5, 3.6, K) + circ(12, 11.5, 3.6, K) + circ(19, 4.5, 3.6, K) + circ(17.5, 17, 3.6, W, ' stroke="' + K + '" stroke-width="1.6"') + circ(4, 6, 2.6, W, ' stroke="' + K + '" stroke-width="1.4"');
    },
    abalone: function () {   // three black marbles and three white ones inside the hexagon of the board
      var s = path('M7 3.2h10l5 8.8-5 8.8H7L2 12z', 'none', ' stroke="' + K + '" stroke-opacity=".28" stroke-width="1.4" stroke-linejoin="round"');
      [[6.4, 12], [10.8, 12], [8.6, 16.2]].forEach(function (q) { s += circ(q[0], q[1], 2.5, K); });
      [[15.2, 12], [19.6, 12], [13, 7.8]].forEach(function (q) { s += circ(q[0], q[1], 2.5, W, ' stroke="' + K + '" stroke-width="1.1"'); });
      return s;
    },
    boku: function () {   // a line of black marbles across the hexagon, and under it two white ones trapped between two black
      var s = path('M6 2.2h12l5.4 9.8L18 21.8H6L.6 12z', 'none', ' stroke="' + K + '" stroke-opacity=".28" stroke-width="1.3" stroke-linejoin="round"') + line('M4 7.6h16', '#ffd75a', 1.4);
      [4.6, 9.5, 14.4, 19.3].forEach(function (x) { s += circ(x, 7.6, 2.5, K); });
      return s + circ(4.6, 16.4, 2.5, K) + circ(9.5, 16.4, 2.4, W, ' stroke="' + K + '" stroke-width="1.1"') + circ(14.4, 16.4, 2.4, W, ' stroke="' + K + '" stroke-width="1.1"') + circ(19.3, 16.4, 2.5, K);
    },
    twixt: function () {   // three red pegs joined by two links, a black peg's link across the way
      return line('M4.5 19.5 8.5 11.5 16.5 7.5', '#c42a20', 2.6) + line('M13.5 18 18.5 14 21 20', K, 2.4) +
        circ(4.5, 19.5, 2.6, R) + circ(8.5, 11.5, 2.6, R) + circ(16.5, 7.5, 2.6, R) + circ(13.5, 18, 2.4, K) + circ(18.5, 14, 2.4, K) + circ(21, 20, 2.4, K);
    },
    blokus: function () {   // four pieces of three squares, one in each color, round the board's middle
      var sq = function (r, c, f) { return rect(1.3 + c * 5.4, 1.3 + r * 5.4, 5, 5, 1.1, f, ' stroke="' + K + '" stroke-opacity=".4" stroke-width=".7"'); };
      return sq(0, 0, '#2f74e0') + sq(0, 1, '#2f74e0') + sq(1, 0, '#2f74e0') + sq(0, 3, '#f2c418') + sq(1, 3, '#f2c418') + sq(1, 2, '#f2c418') +
        sq(3, 3, '#e2382c') + sq(3, 2, '#e2382c') + sq(2, 3, '#e2382c') + sq(3, 0, '#2fa152') + sq(2, 0, '#2fa152') + sq(3, 1, '#2fa152');
    },
    entropy: function () {   // chips of many colors in a grid, a palindrome across the middle outlined in gold
      var s = rect(2.2, 9.1, 19.6, 5.8, 2.9, 'none', ' stroke="#ffd75a" stroke-width="1.3"');
      [[5, 4.8, '#2f9a4c'], [12, 4.8, '#8a4fd0'], [19, 4.8, Y], [5, 12, R], [12, 12, B], [19, 12, R], [5, 19.2, Y], [12, 19.2, K], [19, 19.2, '#2f9a4c']].forEach(function (q) { s += circ(q[0], q[1], 2.7, q[2]); });
      return s;
    },
    kamisado: function () {   // a corner of the board's colored squares, with a black tower and a white one, each with its jewel
      var s = '', ink = ['#dd7a26', '#2a5fb5', '#6a3c9e', '#d0628e', '#b52d2b', '#dd7a26', '#e3b52f', '#2f8a4b', '#2a5fb5'];
      for (var i = 0; i < 9; i++) s += rect(1.5 + (i % 3) * 7, 1.5 + Math.floor(i / 3) * 7, 6.4, 6.4, 1.2, ink[i]);
      return s + circ(8.2, 15.2, 4.4, K, ' stroke="#f2c94c" stroke-width="1"') + circ(8.2, 15.2, 1.7, '#b52d2b') + circ(15.2, 8.2, 4.4, W, ' stroke="' + K + '" stroke-width="1"') + circ(15.2, 8.2, 1.7, '#2a5fb5');
    },
    pacru: function () {   // a corner of the board split into borderlands, a red chevron and a black one, and markers
      var s = rect(1.5, 1.5, 21, 21, 2.4, '#e9dcc0') + line('M12 1.5v21M1.5 12h21', '#4a2c18', 1.6);
      s += rect(13, 13, 8.5, 8.5, 1.2, 'rgba(210,58,47,.3)') + circ(17.2, 17.2, 2, '#d23a2f') + circ(6.5, 17.5, 2, '#2c2f37');
      return s + path('M17 3.2l4.2 7.6-1.8.6-2.4-3.2-2.4 3.2-1.8-.6z', '#d23a2f') + path('M3.2 7.5l7.6-4.2.6 1.8-3.2 2.4 3.2 2.4-.6 1.8z', '#2c2f37');
    },
    continuo: function () {   // one card's 4 by 4 squares: red corners, yellow and blue Ls, green corners
      var g = [0, 1, 3, 2, 1, 1, 3, 3, 3, 3, 1, 1, 2, 3, 1, 0], ink = ['#d9363e', '#f2c12e', '#2e9a57', '#2f62c8'], s = rect(1, 1, 22, 22, 3, K);
      for (var i = 0; i < 16; i++) s += rect(2 + (i % 4) * 5.1, 2 + Math.floor(i / 4) * 5.1, 4.6, 4.6, 1, ink[g[i]]);
      return s;
    },
    othello: function () { return circ(8, 13, 7, K) + circ(16, 11, 7, W, ' stroke="' + K + '" stroke-width="1.8"'); },
    backgammon: function (c) { var t = ''; for (var i = 0; i < 4; i++) { var x = 1 + i * 5.6; t += path('M' + x + ' 1h5l-2.5 9.5z', i % 2 ? K : c) + path('M' + x + ' 23h5l-2.5-9.5z', i % 2 ? c : K); } return t + circ(9, 12, 2.2, R) + circ(15, 12, 2.2, W, ' stroke="' + K + '" stroke-width="1.2"'); },
    battleship: function () { return path('M2 13h20l-3 6H5z', K) + rect(8, 9, 8, 4, 1, S) + rect(11, 5.5, 2, 4, .6, K) + line('M2 21.5c2 0 2-1.2 4-1.2s2 1.2 4 1.2 2-1.2 4-1.2 2 1.2 4 1.2 2-1.2 4-1.2', B, 1.6); },
    dotsboxes: function (c) { var s = rect(4, 4, 8, 8, 0, c, ' opacity=".55"') + line('M4 4h16M4 4v16M4 12h8M12 4v8', c, 2.2); for (var i = 0; i < 9; i++) s += circ(4 + (i % 3) * 8, 4 + Math.floor(i / 3) * 8, 1.8, K); return s; },
    scrabble: function () {   // two maple letter tiles with their points: W 4 leaning on O 1
      function tile(x, y, a, L, v) {
        return '<g transform="rotate(' + a + ' ' + (x + 5.5) + ' ' + (y + 5.5) + ')">' + rect(x, y + 1, 11, 11, 2, '#b07f42') + rect(x, y, 11, 11, 2, '#f3d9a2') + rect(x + .8, y + .6, 9.4, 3, 1.4, W, ' opacity=".35"') +
          txt(L, 8, '#2a1a0c', y + 5.4, x + 5.2) + txt(v, 3.3, '#2a1a0c', y + 9, x + 9) + '</g>';
      }
      return tile(1, 4.5, -9, 'W', '4') + tile(12, 8, 7, 'O', '1');
    },
    monopoly: function () {   // a green house beside a red hotel, with their shadows
      return '<ellipse cx="12" cy="20.6" rx="11" ry="1.6" fill="#00000026"/>' +
        path('M2 20.5V12l4.5-4.5L11 12v8.5z', G, ' stroke="' + K + '" stroke-width="1.1" stroke-linejoin="round"') + path('M1 12.6l5.5-5.5 5.5 5.5', 'none', ' stroke="#127a3f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"') + rect(5.1, 15.5, 2.8, 5, .4, '#127a3f') +
        path('M10.5 20.5V9.5h12v11z', R, ' stroke="' + K + '" stroke-width="1.1" stroke-linejoin="round"') + path('M9.8 9.8l2.2-3.6h9.2l2 3.6z', '#ff6b78', ' stroke="' + K + '" stroke-width="1.1" stroke-linejoin="round"') +
        rect(12.6, 12, 2, 2, .3, W) + rect(15.6, 12, 2, 2, .3, W) + rect(18.6, 12, 2, 2, .3, W) + rect(12.6, 15.6, 2, 2, .3, W) + rect(18.6, 15.6, 2, 2, .3, W) + rect(15.4, 15.8, 2.4, 4.7, .3, '#8a0f1d');
    },
    mancala: function (c) { var s = rect(1, 6, 22, 12, 6, c); for (var i = 0; i < 3; i++) { s += circ(7.5 + i * 4.5, 9.8, 1.7, '#00000040') + circ(7.5 + i * 4.5, 14.2, 1.7, '#00000040'); } return s + '<ellipse cx="3.6" cy="12" rx="1.6" ry="3.6" fill="#00000040"/><ellipse cx="20.4" cy="12" rx="1.6" ry="3.6" fill="#00000040"/>' + circ(7.5, 9.8, .9, Y) + circ(12, 14.2, .9, G) + circ(16.5, 9.8, .9, B); },
    chinesecheckers: function (c) { return path('M12.0 1.0L15.2 6.5L21.5 6.5L18.4 12.0L21.5 17.5L15.2 17.5L12.0 23.0L8.8 17.5L2.5 17.5L5.7 12.0L2.5 6.5L8.8 6.5z', c, ' opacity=".85"') + circ(12, 4.2, 1.7, R) + circ(18.8, 16, 1.7, Y) + circ(5.2, 16, 1.7, G) + circ(12, 12, 1.7, B) + circ(8.6, 10, 1.4, W) + circ(15.4, 10, 1.4, W); },
    marbles: function (c) { var t = rect(1.5, 1.5, 21, 21, 5, c, ' opacity=".85"'); [[6,6],[12,6],[18,6],[6,12],[18,12],[6,18],[12,18],[18,18]].forEach(function (p) { t += circ(p[0], p[1], 1.3, '#00000040'); }); return t + circ(12, 12, 2.6, K) + circ(6, 6, 2, R) + circ(18, 12, 2, Y) + circ(12, 18, 2, G) + circ(6, 18, 2, B); },
    // a jester's head: three-point cap with bells, white face, a grin (Balatro's joker)
    jokerrun: function () { var o = ' stroke="' + K + '" stroke-width="1.1" stroke-linejoin="round"'; return path('M7 11.2C5.6 8.4 4.1 6.9 2.2 6.4 4.9 4.9 8.7 6.4 11.3 10.4z', R, o) + path('M17 11.2c1.4-2.8 2.9-4.3 4.8-4.8-2.7-1.5-6.5 0-9.1 4z', R, o) + path('M8.2 10.8C9 6.6 10.4 3.6 12 2.2c1.6 1.4 3 4.4 3.8 8.6z', B, o) + circ(2.3, 6.4, 1.35, Y, o) + circ(21.7, 6.4, 1.35, Y, o) + circ(12, 2.1, 1.35, Y, o) + circ(12, 15.7, 5.4, CREAM, o) + rect(6.4, 9.7, 11.2, 2.5, 1.25, Y, o) + circ(10, 14.7, .85, K) + circ(14, 14.7, .85, K) + circ(8.9, 16.9, .75, R, ' opacity=".55"') + circ(15.1, 16.9, .75, R, ' opacity=".55"') + line('M9.7 17.4q2.3 2.3 4.6 0', K, 1.2); },
    codebreaker: function (c) { var t = rect(2, 3, 20, 18, 3, c, ' opacity=".85"'); [[R,B,Y,G],[G,R,B,W]].forEach(function (row, j) { row.forEach(function (col, i) { t += circ(5.5 + i * 4.3, 8 + j * 7, 1.8, col); }); }); return t + circ(20, 8, .8, K) + circ(20, 15, .8, W); },
    slidepuzzle: function (c) { var t = rect(2, 2, 20, 20, 3, K); for (var i = 0; i < 9; i++) { if (i === 8) continue; t += rect(3.2 + (i % 3) * 6.3, 3.2 + Math.floor(i / 3) * 6.3, 5.6, 5.6, 1.2, i % 2 ? W : c); } return t; },
    horserace: function (c) {   // racing horseshoe, toes down, with nail holes and a winner's star
      var shoe = '<path d="M5 2.6C1.8 9.4 2 16.2 6.2 20c3.3 3 8.3 3 11.6 0 4.2-3.8 4.4-10.6 1.2-17.4" fill="none" stroke="' + K + '" stroke-width="5.4" stroke-linecap="square"/>';
      var holes = [[4.2, 8.6], [4, 13.4], [6, 17.8], [19.8, 8.6], [20, 13.4], [18, 17.8]].map(function (p) { return circ(p[0], p[1], .9, W); }).join('');
      return shoe + holes + path('M12 6.4l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 14.6l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z', R);
    },
    cubehopper: function (c) { function cube(x, y, top) { return path('M' + x + ' ' + y + 'l4 -2.3 4 2.3 -4 2.3z', top) + path('M' + x + ' ' + y + 'l4 2.3v4.6l-4 -2.3z', K, ' opacity=".55"') + path('M' + (x + 8) + ' ' + y + 'l-4 2.3v4.6l4 -2.3z', K, ' opacity=".3"'); } return cube(8, 6, Y) + cube(4, 12.6, c) + cube(12, 12.6, Y) + circ(12, 3.2, 1.8, O); },
    paddleball: function (c) { return rect(2.5, 6, 3, 12, 1.5, W) + rect(18.5, 6, 3, 12, 1.5, c) + rect(11.5, 2, 1, 20, .5, W, ' opacity=".35"') + rect(13, 9, 3.4, 3.4, .6, W); },
    sandlot: function () {   // Rook & Rally's double R
      return '<g transform="translate(-1.37 .64) scale(.03)">' + path(RR.a, '#14284b') + path(RR.b, '#c1202c') + '</g>';
    },
    axisallies: function (c) {   // a plastic tank piece with a white star, over a strip of map
      var star = 'M12 6.1l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z';
      return rect(2.5, 13.2, 19, 5.6, 2.8, K) + circ(5.4, 16, 1.5, S) + circ(9.1, 16, 1.5, S) + circ(12.8, 16, 1.5, S) + circ(16.5, 16, 1.5, S) + circ(19.4, 16, 1.2, S) +
        rect(3.6, 10.2, 16.8, 3.8, 1.4, c, ' stroke="' + K + '" stroke-width="1"') +
        path('M7.6 10.4c0-3 2-4.9 4.4-4.9s4.4 1.9 4.4 4.9z', c, ' stroke="' + K + '" stroke-width="1"') +
        rect(15.6, 6.9, 7, 1.7, .85, K) + path(star, W);
    },
    lrc: function (c) {   // the L, C and R dice fanned out, and a chip being passed left and right
      function die(x, y, rot, t, tc) { return '<g transform="rotate(' + rot + ' ' + (x + 3.7) + ' ' + (y + 3.7) + ')">' + rect(x, y, 7.4, 7.4, 1.7, W, ' stroke="' + K + '" stroke-width="1"') + txt(t, 6.2, tc, y + 3.9, x + 3.7) + '</g>'; }
      var arrow = ' stroke="' + K + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
      return die(0.9, 7.6, -14, 'L', K) + die(15.7, 7.6, 14, 'R', K) + die(8.3, 3.2, 0, 'C', R) +
        circ(12, 19.4, 2.7, c, ' stroke="' + K + '" stroke-width="1"') + circ(12, 19.4, 1.3, W) +
        path('M6.6 17.5 4.4 19.4 6.6 21.3M4.6 19.4H8', null, arrow) + path('M17.4 17.5 19.6 19.4 17.4 21.3M19.4 19.4H16', null, arrow);
    },
    farkle: function (c) { return rect(2, 8, 11, 11, 2.4, W, ' stroke="' + K + '" stroke-width="1.2" transform="rotate(-10 7.5 13.5)"') + circ(5, 11, 1.2, K) + circ(7.5, 13.5, 1.2, K) + circ(10, 16, 1.2, K) + rect(11, 3, 11, 11, 2.4, c, ' transform="rotate(12 16.5 8.5)"') + circ(16.5, 8.5, 1.4, W); },
    go: function () {   // a corner of a Go board with black and white stones
      var t = rect(1.5, 1.5, 21, 21, 2, '#e3b46a', ' stroke="' + K + '" stroke-width="1"');
      for (var i = 0; i < 4; i++) t += line('M' + (5 + i * 4.67) + ' 4.5v15M4.5 ' + (5 + i * 4.67) + 'h15', '#6b4a1f', .8);
      return t + circ(9.67, 9.67, 3.2, K) + circ(14.33, 14.33, 3.2, W, ' stroke="' + K + '" stroke-width=".9"') + circ(14.33, 9.67, 3.2, K) + circ(9.6, 8.6, .9, W, ' opacity=".35"');
    },
    shogi: function () {   // two wedge-shaped pieces of boxwood, the front one with the King's 王 in ink
      var wood = '#f1cf8a', edge = ' stroke="' + K + '" stroke-width="1.2" stroke-linejoin="round"';
      return path('M15.5 2.2l5.2 2.1 1.6 11.5h-13.6l1.6-11.5z', '#e2b468', edge + ' transform="rotate(14 15.5 9)" opacity=".9"') +
        path('M11 4.2l6.4 2.6 2 15.2H2.6l2-15.2z', wood, edge) +
        line('M7.2 10.6h7.6M7.6 14.6h6.8M6.6 18.8h8.8M11 10.6v8.2', K, 1.7);
    },
    marblesolitaire: function (c) {   // the cross-shaped peg board with one empty hole in the middle
      var t = path('M8 1.5h8v6.5h6.5v8H16v6.5H8V16H1.5V8H8z', '#b07a3e', ' stroke="' + K + '" stroke-width="1"');
      var cells = [[10,4],[14,4],[10,8],[14,8],[4,10],[8,10],[16,10],[20,10],[4,14],[8,14],[16,14],[20,14],[10,16],[14,16],[10,20],[14,20]];
      cells.forEach(function (p, i) { t += circ(p[0] + .0, p[1] + .0, 1.7, [B, R, Y, G][i % 4]); });
      return t + circ(12, 12, 1.6, '#00000055');
    },
    mahjong4: function () { return rect(4, 1.5, 16, 21, 2.5, CREAM, ' stroke="' + K + '" stroke-width="1.4"') + txt('中', 13, R, 12.5); },

    // Dice & luck
    // the Whammy's grinning head (the same drawing as games/pressyourluck/art.js)
    pressyourluck: function () {
      return '<g transform="translate(12 13.4) scale(.27)">' + '<path d="M-27-14 L-38-26 L-33-8z M27-14 L38-26 L33-8z" fill="#ffe23a" stroke="#140a0c" stroke-width="2.6" stroke-linejoin="round"/><path d="M-24-18 L-32-30 L-20-28 L-22-42 L-10-31 L-6-46 L1-32 L9-45 L11-30 L22-40 L20-26 L32-29 L25-16z" fill="#e3262c" stroke="#140a0c" stroke-width="2.6" stroke-linejoin="round"/><path d="M0-30 C18-30 27-20 28-8 C30 4 34 12 30 20 C24 30 10 32 0 32 C-10 32-24 30-30 20 C-34 12-30 4-28-8 C-27-20-18-30 0-30z" fill="#e3262c" stroke="#140a0c" stroke-width="2.6" stroke-linejoin="round"/><path d="M-18-24 C-10-28 0-29 8-27" fill="none" stroke="#ff5a52" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M-29-15 C-20-21-8-20 0-17 C8-20 20-21 29-15 C30-9 26-1 18-2 C10-3 6-8 0-7 C-6-8-10-3-18-2 C-26-1-30-9-29-15z" fill="#ffe23a" stroke="#140a0c" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="-12" cy="-11" rx="6.5" ry="7" fill="#fff" stroke="#140a0c" stroke-width="2"/><circle cx="-11" cy="-10" r="2.8" fill="#140a0c"/><ellipse cx="12" cy="-11" rx="6.5" ry="7" fill="#fff" stroke="#140a0c" stroke-width="2"/><circle cx="13" cy="-10" r="2.8" fill="#140a0c"/><path d="M-29-1 C-24 26 24 26 29-1 C16 5-16 5-29-1z" fill="#fff" stroke="#140a0c" stroke-width="2.6" stroke-linejoin="round"/><path d="M-23.9 9.6 C-12 13 12 13 23.9 9.6" fill="none" stroke="#140a0c" stroke-width="1.7"/><path d="M-19 3.4 L-18.6 13.6 M-9.5 4.6 L-9.4 17.8 M0 4.9 L0 19 M9.5 4.6 L9.4 17.8 M19 3.4 L18.6 13.6" stroke="#140a0c" stroke-width="1.7" stroke-linecap="butt"/><circle cx="0" cy="-3" r="5.8" fill="#e3262c" stroke="#140a0c" stroke-width="2.2"/><circle cx="-1.8" cy="-4.8" r="1.6" fill="#fff" opacity=".55"/>' + '</g>';
    },
    yahtzee: function () { return circ(6, 6, 2.4, K) + circ(18, 6, 2.4, K) + circ(12, 12, 2.4, R) + circ(6, 18, 2.4, K) + circ(18, 18, 2.4, K); },
    plinko: function (c) { var s = ''; [[12, 5], [8, 10], [16, 10], [4, 15], [12, 15], [20, 15]].forEach(function (p) { s += circ(p[0], p[1], 1.5, K); }); return s + circ(14, 7.7, 2.6, c) + rect(2, 19.5, 20, 2.5, 1, c, ' opacity=".5"'); },
    wheeloffortune: function () {
      var cols = [R, Y, B, G, P, O], s = '';
      for (var i = 0; i < 6; i++) {
        var a1 = i * Math.PI / 3, a2 = (i + 1) * Math.PI / 3;
        s += path('M12 12L' + (12 + 10 * Math.cos(a1)).toFixed(2) + ' ' + (12 + 10 * Math.sin(a1)).toFixed(2) + 'A10 10 0 0 1 ' + (12 + 10 * Math.cos(a2)).toFixed(2) + ' ' + (12 + 10 * Math.sin(a2)).toFixed(2) + 'z', cols[i]);
      }
      return s + circ(12, 12, 2.6, W) + path('M9.6 0h4.8L12 3.8z', K);   // the pointer, pointing down into the wheel
    },
    dealornodeal: function (c) { return path('M8.5 7V5.2A1.7 1.7 0 0 1 10.2 3.5h3.6a1.7 1.7 0 0 1 1.7 1.7V7', 'none', ' stroke="' + K + '" stroke-width="2"') + rect(2, 7, 20, 13.5, 2.5, c) + rect(2, 11.5, 20, 2.2, 0, K, ' opacity=".25"') + rect(10.4, 10.5, 3.2, 4.2, .8, Y); },
    // a fortune cookie with its paper slip peeking out
    fortune: function (c) {
      return path('M2.4 17.4C1.6 11.2 5.9 5.6 12 5.4c6.1.2 10.4 5.8 9.6 12-1.5-1.3-3.7-2-5.4-1.6-1.6.5-3 1.9-4.2 3.8-1.2-1.9-2.6-3.3-4.2-3.8-1.7-.4-3.9.3-5.4 1.6z', c) +
        path('M5 12.6c1.2-2.7 3.4-4.6 5.6-5.1', 'none', ' stroke="' + W + '" stroke-width="1.3" stroke-linecap="round" opacity=".55"') +
        path('M12 19c-.9-2.6-1-5.6-.2-8.6', 'none', ' stroke="' + K + '" stroke-width="1.2" stroke-linecap="round" opacity=".45"') +
        path('M2.4 17.4c1.5-1.3 3.7-2 5.4-1.6 1.6.5 3 1.9 4.2 3.8 1.2-1.9 2.6-3.3 4.2-3.8 1.7-.4 3.9.3 5.4 1.6', 'none', ' stroke="' + K + '" stroke-width="1" opacity=".3"') +
        rect(16.2, 14.2, 7.4, 2.6, .5, W, ' stroke="' + K + '" stroke-width=".9" transform="rotate(-14 16.2 15.5)"') +
        path('M17.6 15.2h3.8', 'none', ' stroke="' + R + '" stroke-width=".9" transform="rotate(-14 16.2 15.5)"');
    },
    shellgame: function (c) { return path('M1.5 16a4.2 4.2 0 0 1 8.4 0z', c) + path('M14.1 16a4.2 4.2 0 0 1 8.4 0z', c) + path('M7.8 12a4.2 4.2 0 0 1 8.4 0z', K) + circ(12, 15.6, 2.2, R) + rect(1, 17.5, 22, 1.6, .8, K, ' opacity=".2"'); },

    // Puzzles
    '2048': function (c) { return rect(1.5, 5, 21, 14, 3, c) + txt('2048', 8.6, W, 12.4); },
    sudoku: function (c) { return rect(2, 2, 20, 20, 2, 'none', ' stroke="' + K + '" stroke-width="1.8"') + line('M8.7 2v20M15.3 2v20M2 8.7h20M2 15.3h20', K, 1) + txt('9', 7.5, c, 5.6, 5.4) + txt('3', 7.5, c, 12, 12) + txt('7', 7.5, R, 18.6, 18.6); },
    arrowjam: function () {   // three chunky arrows jammed together: one bent, one leaving to the right
      var o = ' stroke-linecap="round" stroke-linejoin="round"';
      function ar(d, col, w) { return path(d, 'none', ' stroke="' + col + '" stroke-width="' + (w || 3.4) + '"' + o); }
      return ar('M4 21V12.5a3 3 0 0 1 3-3h5', R) + path('M12 6.2l4.2 3.3-4.2 3.3z', R, ' stroke="' + R + '" stroke-width="1.4"' + o) +
        ar('M4.5 3.5h7', Y) + path('M11.5 0.6l3.9 2.9-3.9 2.9z', Y, ' stroke="' + Y + '" stroke-width="1.4"' + o) +
        ar('M10.5 16.5h7.5', B) + path('M18 13.4l4 3.1-4 3.1z', B, ' stroke="' + B + '" stroke-width="1.4"' + o);
    },
    mazes: function () {   // a tiny printed maze, in at the top and out at the bottom, with the red pen line through it
      return line('M5.3 .8V12H12V5.3h6.7V23.2', R, 2.3) +
        line('M8.7 2H22V22M15.3 22H2V2M8.7 2v6.7M15.3 8.7V22M8.7 15.3h6.6', K, 2);
    },
    hotdogstand: function () {   // on the arcade screen: a hot dog in its bun, mustard down the middle
      return path('M1.5 13.5c0-3 4.5-5 10.5-5s10.5 2 10.5 5c0 2.6-4.5 4.6-10.5 4.6S1.5 16.1 1.5 13.5z', '#e3a458') +
        rect(.6, 9.6, 22.8, 5.6, 2.8, '#c8432c') + rect(2, 10.4, 20, 1.3, .65, '#ec8a6a') +
        line('M3.4 12.4c1.4-1.3 2.4 1.3 3.8 0s2.4 1.3 3.8 0 2.4 1.3 3.8 0 2.4 1.3 3.8 0 1.6.9 2.4.3', Y, 1.3) +
        path('M1.5 13.5c0 2.6 4.5 4.6 10.5 4.6s10.5-2 10.5-4.6c0 3.6-4.5 6.4-10.5 6.4S1.5 17.1 1.5 13.5z', '#b8742f');
    },
    oregon: function () {   // on the arcade screen: the covered wagon on the trail, west to the left
      return rect(0, 19.5, 24, 1.6, 0, '#a85a1e') +
        path('M7.5 13.5C7.5 6.6 10 4.5 14.5 4.5S22 6.6 22 13.5z', W) + line('M12 5.4v8M16.6 4.8v8.6', S, 1.1) +
        rect(6.6, 13, 16.2, 3.6, .6, '#8a4a1c') + line('M6.6 14.8h16', '#5e2f10', .8) +
        circ(9.6, 18.4, 2.6, K) + circ(9.6, 18.4, 1.3, '#c98a4a') + circ(19.4, 17.8, 3.2, K) + circ(19.4, 17.8, 1.7, '#c98a4a') +
        line('M6.6 15.2L2.5 16.5', K, 1.1) + rect(.4, 14.4, 4.6, 3.4, 1.4, '#8a4a1c') + path('M.6 14.4l-.4-1.6M3.8 14.4l.6-1.6', 'none', ' stroke="' + CREAM + '" stroke-width=".9" stroke-linecap="round"');
    },
    minesweeper: function () {   // on the arcade screen: covered squares, a flag, numbers, and the mine in the middle
      var g = '', open = { 1: '2', 3: '1', 4: '', 5: '1' };
      for (var i = 0; i < 9; i++) { var x = .5 + (i % 3) * 7.8, y = .5 + Math.floor(i / 3) * 7.8; g += rect(x, y, 7.2, 7.2, 1.3, i in open ? '#26304a' : '#6f7fa6'); }
      return g + txt('2', 6, '#86efac', 4.4, 12) + txt('1', 6, '#7dd3fc', 12, 4.4) + txt('1', 6, '#7dd3fc', 12, 19.6) +
        line('M3 17.4v4.6', W, 1.1) + path('M3.4 17.2l3.8 1.5-3.8 1.5z', R) + line('M1.8 22h3.4', W, 1) +
        line('M12 8.6v6.8M8.6 12h6.8M9.6 9.6l4.8 4.8M14.4 9.6l-4.8 4.8', W, 1.2) + circ(12, 12, 2.6, W) + circ(11.1, 11.1, .8, '#26304a');
    },
    memorymatch: function (c) { return rect(1.5, 4, 10, 15, 2, c) + rect(12.5, 4, 10, 15, 2, W, ' stroke="' + K + '" stroke-width="1.6"') + txt('?', 11, W, 11.5, 6.5) + path('M17.5 7.5l1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4z', Y); },
    mahjong: function () { return rect(6, 1.5, 15, 19, 2.5, '#d9cba6') + rect(3, 3.5, 15, 19, 2.5, CREAM, ' stroke="' + K + '" stroke-width="1.3"') + line('M8 8v10M10.5 8v10M13 8v10', G, 1.8) + line('M7 12.5h7.5', G, 1.2); },
    carmen: function () {   // the red fedora and trench coat against a globe
      return circ(17.5, 15.5, 6.5, B) + path('M13.5 12.6c1.8-.4 3 .6 2.6 2.2-.4 1.4.8 2.2 2.2 1.8 1.3-.4 2.4.6 2.2 2.2l-.8 1.6', 'none', ' stroke="' + G + '" stroke-width="2.2" stroke-linecap="round"') +
        path('M2.5 24 5 13.6 9 11h5l3.6 2.6L20 24z', R) + path('M9 11l2.5 4.4L14 11z', '#8a1020') + rect(9.6, 6.6, 3.8, 4.6, .8, '#f0c09a') +
        '<ellipse cx="11.5" cy="6.6" rx="8" ry="1.7" fill="' + R + '"/>' + path('M8 6.5c0-3.1 1.5-4.6 3.5-4.6s3.5 1.5 3.5 4.6z', R) + rect(8, 4.8, 7, 1.2, 0, '#2a0a0a');
    },
    candymatch: function () {   // one wrapped peppermint: red and white pinwheel, clear twisted wrapper ends
      var sw = ''; for (var i = 0; i < 8; i++) sw += path('M12 12Q14.6 8.4 12 3.6A8.4 8.4 0 0 1 15.4 4.3Q16 8.6 12 12z', R, ' transform="rotate(' + (i * 45) + ' 12 12)"');
      var wr = ' fill-opacity=".9" stroke="#9fd0f2" stroke-width=".7" stroke-linejoin="round"';
      return path('M5 12-.6 7.2l1.6 2.4-1.8 2.4 1.8 2.4-1.6 2.4z', '#e6f4ff', wr) + path('M19 12l5.6-4.8-1.6 2.4 1.8 2.4-1.8 2.4 1.6 2.4z', '#e6f4ff', wr) +
        circ(12, 12, 9.2, '#e6f4ff', ' fill-opacity=".55" stroke="#9fd0f2" stroke-width=".6"') + circ(12, 12, 8.4, W) + sw + circ(12, 12, 1.5, W);
    },
    mathpuzzles: function (c) { return line('M6.5 3v7M3 6.5h7', c, 2.4) + line('M15 4l5 5M20 4l-5 5', R, 2.4) + line('M3 17.5h7', K, 2.4) + line('M14 17.5h7', B, 2.4) + circ(17.5, 14.5, 1.2, B) + circ(17.5, 20.5, 1.2, B); },

    // Words (letter tile base)
    flashcards: function () {   // a blocky stack of cards, the top one turned to its answer
      return rect(6, 2, 16, 12, 1.6, B, ' stroke="' + K + '" stroke-width="1.4"') + rect(4, 5.5, 16, 12, 1.6, Y, ' stroke="' + K + '" stroke-width="1.4"') + rect(2, 9, 16, 12, 1.6, W, ' stroke="' + K + '" stroke-width="1.6"') + txt('A', 8, R, 17.6, 10);
    },
    wordle: function () { return rect(1, 1, 10, 10, 2, G) + rect(13, 1, 10, 10, 2, Y) + rect(1, 13, 10, 10, 2, S) + rect(13, 13, 10, 10, 2, G) + txt('W', 7.5, W, 6.3, 6) + txt('O', 7.5, '#5a3b00', 6.3, 18) + txt('R', 7.5, W, 18.3, 6) + txt('D', 7.5, W, 18.3, 18); },
    mysteries: function () { return circ(10, 10, 6.2, CREAM) + line('M10 3.8a6.2 6.2 0 1 1 0 12.4a6.2 6.2 0 1 1 0-12.4z', K, 2.4) + line('M14.6 14.6l6 6', K, 3.4) + line('M7 8.6a3.4 3.4 0 0 1 3-2.4', S, 1.6); },
    logicgrid: function () { return rect(3, 3, 18, 18, 2.5, CREAM) + line('M9 3v18M15 3v18M3 9h18M3 15h18', S, 1.3) + line('M4.6 6.2l1.4 1.4 2.4-2.8', G, 1.9) + line('M10.7 10.7l2.6 2.6M13.3 10.7l-2.6 2.6M16.7 4.7l2.6 2.6M19.3 4.7l-2.6 2.6', R, 1.7) + line('M16.4 18l1.4 1.4 2.4-2.8', G, 1.9); },
    truthlies: function () { return path('M2.5 4.5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-5l-3 2.6v-2.6h-2a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z', W) + line('M5.2 9.2l1.6 1.6 3-3.4', G, 2) + path('M11.5 10h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2v2.6l-3-2.6h-5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z', Y) + line('M15 12.8l3.4 3.4M18.4 12.8L15 16.2', R, 2); },
    ciphers: function () { return line('M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10', S, 2.6) + rect(4.5, 10, 15, 11.5, 2.5, Y) + txt('A1', 6.6, K, 15.9); },
    riddles: function () { return rect(4.5, 1.5, 15, 21, 3.2, '#e9d3a0', ' stroke="#a9813f" stroke-width="1.3"') + rect(6.5, 3.5, 11, 17, 2, 'none', ' stroke="#c9a96a" stroke-width=".8"') + txt('?', 15, '#5a3a12', 12.1, 12.3); },
    spellingbee: function () { return path('M12 1.5l9 5.2v10.6l-9 5.2-9-5.2V6.7z', Y, ' stroke="#c78c00" stroke-width="1.2"') + txt('B', 12, K, 12.4); },
    crossword: function () { var s = ''; for (var i = 0; i < 9; i++) { var x = 2 + (i % 3) * 6.8, y = 2 + Math.floor(i / 3) * 6.8; s += rect(x, y, 6.8, 6.8, 0, (i === 2 || i === 6) ? K : W, ' stroke="' + K + '" stroke-width="1"'); } return s + txt('C', 5.5, B, 5.6, 5.5) + txt('A', 5.5, B, 12.4, 12.3) + txt('T', 5.5, B, 19.2, 19.1); },
    boggle: function () { var L = ['B', 'O', 'G', 'L'], s = ''; for (var i = 0; i < 4; i++) { var x = 1.5 + (i % 2) * 11, y = 1.5 + Math.floor(i / 2) * 11; s += rect(x, y, 10, 10, 2.4, i === 1 ? O : K) + txt(L[i], 7.5, W, y + 5.2, x + 5); } return s; },
    hangman: function () { return line('M3 22h10M6 22V2.5h9.5v3', K, 2) + circ(15.5, 8.5, 2.6, 'none', ' stroke="' + R + '" stroke-width="1.8"') + line('M15.5 11v5.5M12.5 13.5h6M15.5 16.5l-2.5 3.5M15.5 16.5l2.5 3.5', R, 1.8); },
    wordscramble: function (c) { return txt('A', 9, K, 7, 5) + txt('B', 9, c, 6, 12) + txt('C', 9, K, 7, 19) + path('M4 15.5c2.5 5 13.5 5 16 0', 'none', ' stroke="' + c + '" stroke-width="2" stroke-linecap="round"') + path('M20.5 12.5l.3 4.2-4 .3', 'none', ' stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'); },
    wordsearch: function (c) { var s = '<rect x="0" y="9" width="27" height="6" rx="3" fill="' + c + '" opacity=".45" transform="rotate(-45 12 12)"/>'; var L = 'WQEXRZOTD'; for (var i = 0; i < 9; i++) s += txt(L[i], 6, K, 4 + Math.floor(i / 3) * 8, 4 + (i % 3) * 8); return s; },

    // Party (speech bubble base)
    trivia: function (c) { return txt('?', 24, c, 12.5); },
    wouldyourather: function (c) { return txt('A', 15, c, 12.5, 6) + line('M12 4v16', K, 1.5) + txt('B', 15, P, 12.5, 18); },
    applestoapples: function () {   // a shiny red apple with its stem and a leaf
      return path('M12 7.6c-1.5-1.2-4-1.5-5.8.1-2.2 2-2.1 6.1-.4 9.2 1.3 2.3 3.1 4.3 4.7 4 .6-.1 1-.4 1.5-.4s.9.3 1.5.4c1.6.3 3.4-1.7 4.7-4 1.7-3.1 1.8-7.2-.4-9.2-1.8-1.6-4.3-1.3-5.8-.1z', R) +
        path('M12 7.8c0-2 .6-3.6 1.8-4.8', 'none', ' stroke="#5a3418" stroke-width="1.7" stroke-linecap="round"') + path('M13.4 5c1-1.9 3-2.7 5.1-2.3-.6 2.1-2.6 3.3-5.1 2.3z', G) +
        '<ellipse cx="8.3" cy="11.6" rx="1.3" ry="2.4" fill="' + W + '" opacity=".5" transform="rotate(22 8.3 11.6)"/>';
    },
    mindmeld: function () {   // Hive Mind (the id says mindmeld): a comic speech bubble with a Mind pawn standing in it
      return path('M2.5 4.6a2.6 2.6 0 0 1 2.6-2.6h13.8a2.6 2.6 0 0 1 2.6 2.6v9.2a2.6 2.6 0 0 1-2.6 2.6H11l-5 4.4v-4.4h-.9a2.6 2.6 0 0 1-2.6-2.6z', W, ' stroke="' + K + '" stroke-width="1.4" stroke-linejoin="round"') +
        path('M8.6 14.2c0-1.1 1.2-1.6 2-2.2.7-.6.9-2 1-3.4h.8c.1 1.4.3 2.8 1 3.4.8.6 2 1.1 2 2.2 0 .7-1.5 1.1-3.4 1.1s-3.4-.4-3.4-1.1z', B, ' stroke="' + K + '" stroke-width="1.1" stroke-linejoin="round"') +
        circ(12, 6.4, 2.5, B, ' stroke="' + K + '" stroke-width="1.1"') + circ(11.2, 5.6, .8, W, ' opacity=".7"') +
        circ(20.6, 19.6, 1.3, W, ' stroke="' + K + '" stroke-width="1"') + circ(22.4, 22, .8, W, ' stroke="' + K + '" stroke-width=".9"');
    },
    wisecrackers: function () {   // a square snack cracker with a wavy edge, laughing at its own joke (Tim's pick, 2026-12-31)
      var d = 'M3 3', i, q = 'A2.52 2.52 0 0 1 ';
      for (i = 1; i <= 4; i++) d += q + (3 + 4.5 * i) + ' 3'; for (i = 1; i <= 4; i++) d += q + '21 ' + (3 + 4.5 * i);
      for (i = 1; i <= 4; i++) d += q + (21 - 4.5 * i) + ' 21'; for (i = 1; i <= 4; i++) d += q + '3 ' + (21 - 4.5 * i);
      return path(d + 'Z', '#f4b84e', ' stroke="' + K + '" stroke-width="1.5" stroke-linejoin="round"') + circ(8.3, 8.6, 1.7, K) + circ(15.7, 8.6, 1.7, K) +
        path('M6 12.4h12c0 4.2-2.5 6.6-6 6.6s-6-2.4-6-6.6z', K) + path('M8.6 17.7c1.8-1.7 5-1.7 6.8 0-1.9 1.7-4.9 1.7-6.8 0z', R);
    },
    weighoff: function () {   // a pin on the notched beam, with the number it is on (Tim's pick, 2026-12-31)
      var s = ' stroke="' + K + '" stroke-width="1.5" stroke-linejoin="round"';
      return rect(.8, 17.2, 22.4, 5.2, 2.2, Y, s) + line('M4.6 19v1.6M8.2 19v1.6M19.4 19v1.6', K, 1.3) +
        path('M14 18.6C10.6 14.6 7.4 12 7.4 8a6.6 6.6 0 0 1 13.2 0c0 4-3.2 6.6-6.6 10.6z', R, s) + txt('7', 9, W, 8.3, 14);
    },
    madlibs: function (c) { return line('M3 6h18M3 12h7M3 18h12', K, 2) + line('M12.5 12.5h8', c, 2.6) + path('M16.5 21.5l1-3.4 4.6-4.6a1.5 1.5 0 0 1 2.1 2.1l-4.6 4.6z', O); },
    riddlestories: function (c) { return circ(10, 10, 6.5, 'none', ' stroke="' + K + '" stroke-width="2.4"') + line('M15 15l6.5 6.5', K, 3) + txt('?', 9, c, 10.3, 10); },
    conversation: function (c) { return circ(5, 12, 2.6, c) + circ(12, 12, 2.6, c) + circ(19, 12, 2.6, c); },
    minigolf: function () { return '<ellipse cx="12" cy="20.5" rx="8" ry="2.5" fill="' + K + '" opacity=".25"/>' + line('M10 20V2.5', K, 1.8) + path('M10.8 2.5l9 3.5-9 3.5z', R) + circ(16, 19.5, 1.9, W, ' stroke="' + K + '" stroke-width="1"'); },

    // Casino (chip base)
    blackjack: function () {   // a red card with a bold serif 21
      return rect(3.6, .8, 16.8, 22.4, 2.6, R, ' stroke="' + K + '" stroke-width="1.2"') +
        '<text x="12" y="16.9" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-weight="700" font-size="12.5" letter-spacing="-.6" fill="' + W + '">21</text>';
    },
    poker: function () {   // pocket aces: the ace of spades and the ace of hearts
      function ace(x, y, rot, suit, col) {
        return '<g transform="rotate(' + rot + ' ' + (x + 5.8) + ' ' + (y + 8.3) + ')">' + rect(x, y, 11.6, 16.6, 1.8, W, ' stroke="' + K + '" stroke-width="1"') +
          '<text x="' + (x + 5.8) + '" y="' + (y + 9) + '" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-weight="700" font-size="8.6" fill="' + col + '">A</text>' +
          path(suit, col, ' transform="translate(' + (x + 2.9) + ' ' + (y + 9.6) + ') scale(.245)"') + '</g>';
      }
      return ace(0.8, 4.6, -15, SPADE, K) + ace(11.4, 3.2, 12, HEART, R);
    },
    roulette: function () { var s = ''; for (var i = 0; i < 10; i++) { var a1 = i * Math.PI / 5, a2 = (i + 1) * Math.PI / 5; s += path('M12 12L' + (12 + 10 * Math.cos(a1)).toFixed(2) + ' ' + (12 + 10 * Math.sin(a1)).toFixed(2) + 'A10 10 0 0 1 ' + (12 + 10 * Math.cos(a2)).toFixed(2) + ' ' + (12 + 10 * Math.sin(a2)).toFixed(2) + 'z', i % 2 ? K : R); } return s + circ(12, 12, 4, '#1d7a4a') + circ(12, 12, 1.5, Y); },
    slots: function () {   // a pair of cherries, the classic slot symbol
      return line('M7 13C8.4 8.6 11.4 5.4 15.6 3', '#2f8a3a', 2.2) + line('M16.8 13.4C16.6 9.6 16.6 6.4 15.6 3', '#2f8a3a', 2.2) +
        path('M15.6 3c2.8-2 6-1.6 7.8.4-2.6 1.8-5.6 1.8-7.8-.4z', G) +
        circ(7, 17.6, 5.4, R) + circ(17, 18.2, 5.4, R) +
        circ(5.2, 15.8, 1.5, W, ' opacity=".8"') + circ(15.2, 16.4, 1.5, W, ' opacity=".8"');
    },
    craps: function () { return '<g transform="rotate(-12 7 11.5)">' + rect(1.5, 6, 11, 11, 2.5, R) + circ(4.3, 8.8, 1.05, W) + circ(9.7, 8.8, 1.05, W) + circ(7, 11.5, 1.05, W) + circ(4.3, 14.2, 1.05, W) + circ(9.7, 14.2, 1.05, W) + '</g>' + rect(11.5, 7, 11, 11, 2.5, K, ' transform="rotate(10 17 12.5)"') + circ(15, 10.4, 1.1, W) + circ(19.2, 14.6, 1.1, W); },
    stocks: function () {   // a rising market line with a green candle and a red one
      return rect(5, 12, 3.4, 7, .8, R) + line('M6.7 9.6v11.8', R, 1) + rect(14.2, 6, 3.4, 8, .8, G) + line('M15.9 3.4v13', G, 1) +
        line('M2.6 19.4 8.6 13.6l4.6 3.4 8.4-10.4', K, 2.4) + path('M17.6 6.4h4.2v4.2', 'none', ' stroke="' + K + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"');
    },
    sportsbook: function () {   // a football with white laces, a baseball tucked behind it
      return circ(17.4, 17.2, 5.2, W, ' stroke="' + K + '" stroke-opacity=".18" stroke-width=".8"') +
        line('M13.6 14.2c1.5 1.6 1.5 4.4 0 6M21.2 14.2c-1.5 1.6-1.5 4.4 0 6', R, 1) +
        '<ellipse cx="10" cy="10.4" rx="9.2" ry="5.6" fill="#8a4a22" transform="rotate(-35 10 10.4)"/>' +
        line('M3.9 13.6 5.6 12.4M14.4 6.2l1.7-1.2', W, 1.1) +
        line('M7.2 13.4l5.6-6', W, 1.3) + line('M8.4 9.6l1.2 1.2M9.6 8.4l1.2 1.2M10.8 7.2 12 8.4M7.2 10.8l1.2 1.2', W, 1.1);
    },
    baccarat: function () {   // a natural nine: an elegant gold 9 on a dark card with diamond pips
      return rect(3.6, .8, 16.8, 22.4, 2.6, K, ' stroke="' + Y + '" stroke-width="1.2"') +
        '<text x="12" y="18.4" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-style="italic" font-weight="700" font-size="18.5" fill="' + Y + '">9</text>';
    },
    threecardpoker: function (c) { return rect(2, 5, 9, 14, 1.8, c, ' transform="rotate(-16 6 12)"') + rect(7.5, 4, 9, 14, 1.8, K) + rect(13, 5, 9, 14, 1.8, R, ' transform="rotate(16 17 12)"'); },
    paigow: function () {   // Pai Gow means "make nine": a red seal with a gold 九
      return rect(2.5, 2.5, 19, 19, 4, R, ' stroke="' + K + '" stroke-width="1.2"') + rect(4.6, 4.6, 14.8, 14.8, 2.4, 'none', ' stroke="' + Y + '" stroke-width="1"') +
        '<text x="12" y="16.6" text-anchor="middle" font-family="\'Songti SC\',\'STSong\',\'Noto Serif CJK SC\',\'Noto Serif SC\',serif" font-weight="700" font-size="14.5" fill="' + Y + '">九</text>';
    },
    dominoes: function () {   // a classic ivory domino, tilted: three | five
      var t = rect(.6, 6.2, 22.8, 11.6, 2.6, CREAM, ' stroke="' + K + '" stroke-width="1.4"') + line('M12 7.6v8.8', K, 1.2);
      [[3.6, 9], [6.3, 12], [9, 15]].forEach(function (p) { t += circ(p[0], p[1], 1.25, K); });
      [[15, 9], [21, 9], [18, 12], [15, 15], [21, 15]].forEach(function (p) { t += circ(p[0], p[1], 1.25, p[0] === 18 ? R : K); });
      return '<g transform="rotate(-24 12 12)">' + t + '</g>';
    },

    // Arcade (screen base; bright marks)
    tetris: function () { var q = function (x, y, c) { return rect(x, y, 4.6, 4.6, 1, c); }; return q(4, 2, P) + q(9, 2, P) + q(14, 2, P) + q(9, 7, P) + q(4, 13, O) + q(4, 18, O) + q(9, 18, O) + q(14, 13, Y) + q(19, 13, Y) + q(14, 18, Y) + q(19, 18, Y); },
    tetrinet: function () {   // a stack with a special block (its letter) and a second field beside it
      var q = function (x, y, c) { return rect(x, y, 4.6, 4.6, 1, c); };
      return q(2, 18, O) + q(7, 18, P) + q(2, 13, B) + q(12, 18, Y) + rect(7, 13, 4.6, 4.6, 1, G) + txt('N', 4.4, W, 15.4, 9.3) +
        rect(17, 7, 5, 16, 1.2, W, ' opacity=".18"') + q(17.2, 18.2, R) + q(17.2, 13.4, P) + q(9, 3, Y) + q(9, 7.8, Y) + q(4.2, 7.8, Y);
    },
    snake: function () { return rect(2, 15, 4, 4, 1, '#3ddc84') + rect(6, 15, 4, 4, 1, '#3ddc84') + rect(10, 15, 4, 4, 1, '#3ddc84') + rect(10, 11, 4, 4, 1, '#3ddc84') + rect(10, 7, 4, 4, 1, '#3ddc84') + rect(14, 7, 4, 4, 1, '#7dffb3') + circ(19.5, 17, 2.4, R); },
    donkeykong: function () {   // a barrel rolling down a red sloped girder, with a ladder beside it
      var g = '#e5263f', h = '#7a1424';
      return path('M1 15.5 23 12v3.4L1 19z', g) + path('M3 17.6l3-2.6M8 16.8l3-2.6M13 16l3-2.6M18 15.2l3-2.6', 'none', ' stroke="' + h + '" stroke-width=".9"') +
        rect(16.6, 2, 1.1, 10.6, .4, '#3fd0e8') + rect(21.2, 2, 1.1, 10, .4, '#3fd0e8') + rect(16.6, 4.2, 5.7, .9, .3, '#3fd0e8') + rect(16.6, 7.2, 5.7, .9, .3, '#3fd0e8') + rect(16.6, 10.2, 5.7, .9, .3, '#3fd0e8') +
        circ(8.5, 10.2, 4.6, '#c8752c') + circ(8.5, 10.2, 3.2, '#e8a050') + path('M5.5 8l6 4.4M11.5 8l-6 4.4', 'none', ' stroke="#6b3410" stroke-width="1.1"');
    },
    // Consoles (cartridge base; each system's own controller)
    nes: function () {   // the NES pad: black D-pad, Select/Start, two red buttons
      return rect(1, 6, 22, 12, 2, '#2b2a2e') + rect(9, 8, 6, 8, 1, '#d7d4cf') + path('M4 10.6h1.6V9h1.6v1.6h1.6v1.6H7.2v1.6H5.6v-1.6H4z', '#111') +
        rect(9.8, 12.2, 1.8, .9, .4, '#3a393d') + rect(12.4, 12.2, 1.8, .9, .4, '#3a393d') + circ(17.2, 13, 1.6, '#d0262b') + circ(20.6, 11.4, 1.6, '#d0262b');
    },
    snes: function () {   // the four face buttons in their diamond
      return circ(12, 5.5, 3.4, '#2f63c8') + circ(5.5, 12, 3.4, '#2b9b4b') + circ(18.5, 12, 3.4, '#d22a35') + circ(12, 18.5, 3.4, '#e7b81e');
    },
    genesis: function () {   // three big buttons, A B C, rising across the pad
      return path('M2 9h20v6a7 7 0 0 1-7 6H9a7 7 0 0 1-7-6z', '#141416') + circ(7, 15.5, 2.6, '#3a3a40') + circ(12, 13.5, 2.6, '#3a3a40') + circ(17, 11.5, 2.6, '#3a3a40') +
        txt('A', 3.2, '#cfcfd8', 15.6, 7) + txt('B', 3.2, '#cfcfd8', 13.6, 12) + txt('C', 3.2, '#cfcfd8', 11.6, 17);
    },
    atari2600: function () {   // the joystick: square black base, the stick, and the red fire button in its corner
      return rect(3, 9, 18, 13, 2.4, '#1c1a19') + rect(4.2, 10.2, 15.6, 10.6, 1.6, '#2a2726') + circ(14, 15.6, 3.6, '#121110') +
        rect(13.1, 4, 1.8, 11.6, .9, '#0c0b0b') + circ(14, 4.2, 2.3, '#262423') + circ(7.4, 13, 2.2, '#c9271d') + circ(6.9, 12.4, .7, '#ff8f80');
    },
    pacman: function () { return path('M12 12 20 7.5A9 9 0 1 0 20 16.5z', Y, ' transform="translate(-4 0)"') + circ(18, 12, 1.4, W) + circ(22.5, 12, 1.4, W); },
    breakout: function () { return rect(1, 2, 7, 3, .8, R) + rect(8.5, 2, 7, 3, .8, O) + rect(16, 2, 7, 3, .8, Y) + rect(1, 6, 7, 3, .8, O) + rect(16, 6, 7, 3, .8, '#3ddc84') + circ(13, 14, 1.8, W) + rect(7, 20, 10, 2.4, 1.2, '#7aa8ff'); },
    flappybird: function () { return rect(17, 0, 5, 7, 1, '#3ddc84') + rect(17, 15, 5, 9, 1, '#3ddc84') + circ(9, 12, 5.5, Y) + circ(11, 10.4, 1.6, W) + circ(11.5, 10.4, .8, K) + path('M13.5 12.5h4l-2 2z', O) + '<ellipse cx="7" cy="13.5" rx="3" ry="1.8" fill="#ffe08a"/>'; },
    willycrash: function () {   // the stunt cannon: a red barrel with gold bands on a big wheel
      return '<g transform="rotate(-35 10 15)">' + rect(3, 11, 17, 7.5, 2.4, R) + rect(7.5, 11, 1.8, 7.5, 0, Y) + rect(13, 11, 1.8, 7.5, 0, Y) + rect(18.5, 10.2, 2.6, 9.1, .9, Y) + rect(4.5, 12.2, 13, 1.4, .7, W, ' opacity=".35"') + '</g>' +
        rect(2.5, 20.5, 19, 2, 1, S) + circ(9, 17.5, 4.6, Y) + circ(9, 17.5, 3.1, K) + circ(9, 17.5, 1.3, Y) + circ(20, 4.5, 1.5, W, ' opacity=".7"') + circ(22, 2.6, 1, W, ' opacity=".5"');
    },
    galaga: function () {   // the fighter, pixel for pixel: white, red tips, blue at the cockpit
      var rows = ['.....W.....', '.....W.....', '....WWW....', '.R..WWW..R.', '.W.WWWWW.W.', 'RWWBWRWBWWR', 'WWWWRRRWWWW', 'WWW.WRW.WWW', 'WW..R.R..WW'], cols = { W: '#ffffff', R: '#ff2a1e', B: '#2a5cff' }, out = '';
      rows.forEach(function (r, y) { for (var x = 0; x < 11; x++) { var ch = r.charAt(x); if (ch !== '.') out += rect(1 + x * 2, 3 + y * 2, 2, 2, 0, cols[ch]); } });
      return out;
    },
    goblindefenders: function () {   // the crossbow tower: a wooden cart on stubby legs, iron straps, the bow drawn and a bolt aimed up and right
      return rect(4, 17.5, 2.6, 4, .6, '#5a2c10') + rect(17.4, 17.5, 2.6, 4, .6, '#5a2c10') + rect(2.5, 13.5, 19, 5, 1.4, '#c9773a') + rect(2.5, 13.5, 19, 1.4, .7, '#e8a062') +
        rect(4.5, 13.5, 1.6, 5, 0, '#5a6068') + rect(17.9, 13.5, 1.6, 5, 0, '#5a6068') + circ(12, 13.5, 2.6, '#3d4148') +
        '<g transform="rotate(-40 12 11)">' + rect(5.5, 9.6, 13, 2.8, 1.2, '#a85a24') + path('M16.5 3.2 Q22 11 16.5 18.8', 'none', ' stroke="#3d4148" stroke-width="2" stroke-linecap="round"') +
        line('M16.5 3.4 L8.5 11 L16.5 18.6', '#f2e6c8', .7) + rect(8.5, 10.4, 12, 1.2, .6, '#f2e6c8') + path('M20.5 9.6 L23.4 11 L20.5 12.4z', '#cfd6de') + '</g>';
    },
    junglehunt: function () {   // Sir Dudley hanging from his vine, pixel for pixel from the cartridge (Atari pixels are wide)
      var rows = ['...V.....', '...V.....', '...W.WWW.', '...WWWWWW', '...P..PP.', '.P.P.PPP.', '.PPP.PP..', '..PP..PP.', '...WWWWW.', '...WWWWW.', '...W.WWW.',
        '..W..WWW.', '..W......', '..W..WWW.', '..W..WWW.', '.WW..WWW.', '.PPPPPP..', '.PPP.....', '.P.......', '.v.......', 'v........'];
      var cols = { W: '#ffffff', P: '#d77a99', V: '#ca9242', v: '#d5c353' }, out = '';
      rows.forEach(function (r, y) { for (var x = 0; x < 9; x++) { var ch = r.charAt(x); if (ch !== '.') out += rect(3.6 + x * 1.9, 1.5 + y * 1.0, 1.9, 1.0, 0, cols[ch]); } });
      // on the cartridge's label, as on the real one: the game's logo across the top, Sir Dudley under it
      return '<image href="/img/consoles/logos/junglehunt.png" x="-3" y="-0.5" width="30" height="7.2" preserveAspectRatio="xMidYMid meet"/>' +
        rect(-1.5, 7.6, 27, 16.6, 1.6, '#24702c') + rect(-1.5, 20.4, 27, 3.8, 0, '#1a5321') +
        '<g transform="translate(5.2 7.9) scale(.75)">' + out + '</g>';
    },
    invaders: function () {   // one classic invader (the crab), pixel for pixel
      var rows = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], d = '';
      rows.forEach(function (r, y) { for (var x = 0; x < 11; x++) if (r.charAt(x) === '#') d += 'M' + (1 + x * 2) + ' ' + (4 + y * 2) + 'h2v2h-2z'; });
      return path(d, '#4dff7c');
    },
    centipede: function () {   // the centipede: green body segments winding to a yellow head
      var segs = [[3, 16.5], [6.4, 13.8], [10, 12.6], [13.6, 13.6], [16.6, 11.6]], s = '';
      segs.forEach(function (p) { s += line('M' + (p[0] - 1.6) + ' ' + (p[1] - 3.2) + 'l1.6 3.2 1.6-3.2M' + (p[0] - 1.6) + ' ' + (p[1] + 3.2) + 'l1.6-3.2 1.6 3.2', '#3dff7a', .9); });
      segs.forEach(function (p) { s += circ(p[0], p[1], 2.5, '#3dff7a') + circ(p[0] - .7, p[1] - .8, .8, '#b6ffcc'); });
      return s + circ(20, 10.2, 2.9, '#e4ff3d') + circ(21, 9.3, .8, K) + circ(21.3, 11.3, .8, K) + line('M21.3 7.6l1.6-2.8M22.4 9.4l1.4-1.4', '#e4ff3d', .9);
    },
    crazytower: function () { return line('M2.5 3h19', Y, 1.3) + rect(13, 5.4, 8.5, 3.4, .8, '#ff5cc8') + line('M9.6 7.1h2', '#ff9be0', 1.1) + rect(7.5, 9.8, 7.5, 3.4, .8, '#b26bff') + rect(6.8, 13.8, 8.6, 3.4, .8, '#7a7dff') + rect(6, 17.8, 10, 3.4, .8, '#38e1ff') + rect(17.6, 15.2, 3, 3, .6, '#b26bff', ' transform="rotate(28 19.1 16.7)"'); },
    crossyroad: function () {   // the boxy voxel chicken
      return rect(5, 7, 13, 12, 1.2, W) + rect(5, 15.5, 13, 3.5, 1, '#d9dde6') + rect(3, 11, 3, 5, .8, '#e9ecf2') + rect(17, 11, 3, 5, .8, '#e9ecf2') +
        rect(9, 3.5, 4, 3.5, .6, R) + rect(18, 10, 4, 2.6, .5, O) + rect(18, 12.6, 2.6, 1.8, .4, R) + rect(14.2, 9.2, 1.9, 1.9, .3, K) +
        rect(8, 19, 2.2, 3, .4, O) + rect(13, 19, 2.2, 3, .4, O);
    },
    asteroids: function () { return path('M7 20 12 4l5 16-5-3.5z', 'none', ' stroke="' + W + '" stroke-width="1.8" stroke-linejoin="round"') + path('M18 2.5l3.5 1.5.5 3.5-3 2-3-1.5-.5-3z', S) + path('M2 9l2.5-.5 1.5 2-1 2.5-2.5-.5z', S); },
    peggle: function () { return circ(5, 15, 2.2, O) + circ(11, 18.5, 2.2, '#7aa8ff') + circ(17, 15, 2.2, O) + circ(20.5, 20, 2.2, O) + circ(3.5, 20.5, 2.2, '#7aa8ff') + line('M12 1.5c0 4 .5 6.5 2.5 9', W, 1.4) + circ(14.8, 11, 1.8, W); },
    boardwalk: function () {   // the alley's target: rings and the 50 cup over a lane, with the ball on its way up
      return path('M7 23 9.5 13h5L17 23z', '#d9a86a') + line('M12 22.5v-8', '#b98747', .6) +
        '<ellipse cx="12" cy="8.6" rx="8.6" ry="6.6" fill="#2d6cdf"/><ellipse cx="12" cy="9" rx="6.2" ry="4.7" fill="#13a89e"/><ellipse cx="12" cy="9.4" rx="3.8" ry="2.9" fill="#ffc22e"/><ellipse cx="12" cy="9.7" rx="1.8" ry="1.4" fill="#ff7a29"/>' +
        circ(12, 2.4, 1.6, '#e5263f') + circ(4.4, 2.6, 1.2, '#b26bff') + circ(19.6, 2.6, 1.2, '#b26bff') + circ(12, 18.6, 2.1, '#7a4422') + circ(11.4, 18, .7, '#c98a5a');
    },
    pinball: function () { return line('M2 3.5v15.5l7 3.5M22 3.5v15.5l-7 3.5', S, 1.4) + line('M5.2 17.6l4.6 2.4M18.8 17.6l-4.6 2.4', '#ff5cc8', 2.4) + circ(8, 8, 2.6, '#38e1ff') + circ(16, 7, 2.6, '#38e1ff') + circ(12, 12.5, 2.6, '#ffc22e') + circ(15.5, 15.5, 2, '#c9d1e0') + circ(14.9, 14.8, .8, W); },

    // Tools (clipboard base)
    scorecard: function (c) { return line('M3 4h8M3 10h8M3 16h8', K, 1.8) + line('M14 2.5v5M16.5 2.5v5M19 2.5v5M21.5 2.5v5M13 7l9.5-4', c, 1.6) + txt('12', 8, c, 13, 17.5) + txt('7', 8, c, 19, 17.5); },
    'dice-roller': function (c) { return path('M12 1.5 21.5 7v10L12 22.5 2.5 17V7z', c) + path('M12 1.5 21.5 7 12 9.5 2.5 7z', W, ' opacity=".35"') + txt('20', 8, W, 15); },
    randomtools: function (c) { return path('M2 17h2.5c1.6 0 3-.8 4-2.1l5-7c1-1.3 2.4-2.1 4-2.1H21', 'none', ' stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"') + path('M18 3l3 2.8-3 2.8', 'none', ' stroke="' + c + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"') + path('M2 7h2.5c1.6 0 3 .8 4 2.1M21 17h-3.5c-1.6 0-3-.8-4-2.1', 'none', ' stroke="' + K + '" stroke-width="2.4" stroke-linecap="round"') + path('M18 14.2l3 2.8-3 2.8', 'none', ' stroke="' + K + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'); },
    bingo: function (c) { return circ(12, 12, 10, c) + circ(12, 12, 6, W) + txt('B', 9, K, 12.6); },
    ranker: function (c) { return rect(8.5, 6, 7, 16, 1.2, Y) + rect(1.5, 11, 7, 11, 1.2, S) + rect(15.5, 14, 7, 8, 1.2, O) + txt('1', 7, K, 10, 12); },
    hiscores: function (c) { return path('M6.5 2.5h11v6.5a5.5 5.5 0 0 1-11 0z', c) + line('M6.5 5H3.5v1.2a3.3 3.3 0 0 0 3.3 3.3M17.5 5h3v1.2a3.3 3.3 0 0 1-3.3 3.3', K, 1.8) + rect(10.6, 14, 2.8, 4.2, .4, K) + rect(7, 18.4, 10, 3.2, 1, K) + txt('1', 7, K, 8.6, 12); },
    history: function (c) { return circ(12, 12, 9.5, c) + line('M12 6.8V12l3.8 2.4', K, 2.6) + line('M3.2 6.5 2.5 3.4M3.2 6.5l3.2-.6', K, 2); },
    players: function (c) { return circ(8, 7.5, 3.6, K) + path('M1.5 21c0-4 2.9-7 6.5-7s6.5 3 6.5 7z', K) + circ(16.5, 9, 3.2, c) + path('M10.5 21.5c.3-3.6 2.8-6 6-6s5.8 2.4 6 6z', c); }
  };

  // Games whose tile shows a picture instead of a drawn base and mark (the picture fills the tile)
  var PIC = { monopoly: '/img/monopoly-man.webp' };
  // Games played from a console cartridge (games.js CONSOLE_NATIVE): the icon is the cartridge itself, as the home
  // screen and the console's shelf show it: Atari's paper label with its logo, the red title band and the game's
  // picture (the cartridge art found for it on the shelf, else its logo on the jungle's dark green)
  var CART = { junglehunt: { name: 'Jungle Hunt', logo: '/img/consoles/logos/junglehunt.png', art: '/img/consoles/art/junglehunt.jpg' } };
  function cartArt(id) {
    try {
      var idx = JSON.parse(localStorage.getItem('gn_console_idx') || '[]') || [];
      for (var i = 0; i < idx.length; i++) if (idx[i] && idx[i].art && window.consoleNative && consoleNative(idx[i]) === id) return idx[i].art;
    } catch (e) {}
    return CART[id].art;
  }
  function cartIcon(id, opts) {
    var k = CART[id], cid = 'gc' + (++uid), art = cartArt(id), esc = function (u) { return String(u).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); };
    var pic = art ? '<image href="' + esc(art) + '" x="9" y="19.6" width="30" height="16.8" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + cid + ')"/>'
      : '<rect x="9" y="19.6" width="30" height="16.8" fill="#1f4a24"/><image href="' + k.logo + '" x="9.6" y="23.6" width="28.8" height="8.8" preserveAspectRatio="xMidYMid meet"/>';
    return '<svg class="gicon' + (opts.cls ? ' ' + opts.cls : '') + '" viewBox="0 0 48 48" role="img" aria-label="' + k.name + '">' +
      '<defs><clipPath id="' + cid + '"><rect x="9" y="19.6" width="30" height="16.8"/></clipPath></defs>' +
      rect(2.5, 1.5, 43, 45, 4.2, '#232227') + rect(3.2, 2.2, 41.6, 43.6, 3.6, 'none', ' stroke="#fff" stroke-opacity=".1" stroke-width=".6"') +
      rect(5.6, 4.2, 36.8, 39.4, 1.6, '#efe9dd') +
      '<image href="/img/consoles/atari2600.svg" x="15" y="5.6" width="18" height="6.6" preserveAspectRatio="xMidYMid meet"/>' +
      rect(5.6, 12.8, 36.8, 5.2, 0, '#c4343b') +
      '<text x="24" y="16.6" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-weight="800" font-size="3.3" fill="#fff">' + k.name + '</text>' +
      pic + rect(9, 19.6, 30, 16.8, 0, 'none', ' stroke="#000" stroke-opacity=".25" stroke-width=".4"') +
      rect(10, 38.6, 28, .5, .25, '#cfc7b8') + rect(10, 40.3, 28, .5, .25, '#cfc7b8') + '</svg>';
  }

  function lighten(hex, amt) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)); }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }

  function render(id, opts) {
    opts = opts || {};
    if (CART[id]) return cartIcon(id, opts);
    var g = (typeof findGame === 'function' && findGame(id)) || { id: id, cat: 'tools', color: '#8b55ff' };
    var c = g.color, gid = 'gi' + (++uid);
    var base = (BASE[g.base || g.cat] || BASE.tools)(c);
    var mk = MARK[g.mark || g.id], mark = mk ? mk(c) : txt(g.name.charAt(0), 18, c, 12.5);
    // On a coloured tile the picture fills it; on the home screen (bare) it sits on the category's white card like the other marks
    if (PIC[g.id]) { var pb = opts.bare ? [13.5, 21] : [9.3, 29.4]; mark = '<image href="' + PIC[g.id] + '" x="' + pb[0] + '" y="' + pb[0] + '" width="' + pb[1] + '" height="' + pb[1] + '" preserveAspectRatio="xMidYMid meet"/>'; base = [opts.bare ? base[0] : '', '']; }
    return '<svg class="gicon' + (opts.cls ? ' ' + opts.cls : '') + '" viewBox="0 0 48 48" role="img" aria-label="' + g.name + '">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + lighten(c, .18) + '"/><stop offset="1" stop-color="' + lighten(c, -.18) + '"/></linearGradient></defs>' +
      (opts.bare ? '' : '<rect width="48" height="48" rx="13" fill="url(#' + gid + ')"/>' +
      '<rect x="1" y="1" width="46" height="46" rx="12" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1"/>') +
      base[0] + '<g transform="' + base[1] + '">' + mark + '</g></svg>';
  }
  // ── The mark as a sticker, for the home screen's small tiles (Tim, 2026-12-30: "adjust icons appropriately so that the
  // distinctive shapes and logos can be seen"): the game's own mark alone, drawn as large as its box allows, with a white
  // edge cut round it (an arcade game's is dark, as its screen was) in place of the category's card, board or chip. A mark
  // that is only half there without its base (the pips of a die) keeps it.
  // BOX: where each mark's ink lies on its 24 by 24 grid, left, top, right, bottom, strokes included (a new game's mark
  // with no box takes the whole grid).
  var BOX = {
    hearts: [3.4, 4.8, 20.6, 21], spades: [3.8, 2.4, 20.2, 21.6], pinochle: [0.8, 2.8, 23, 21.2], euchre: [7.6, 4.4, 15.8, 22.4], bridge: [2.4, 5.4, 21, 19], cribbage: [2, 5, 22, 17.6],
    gofish: [1.4, 2.4, 23.4, 23.2], war: [-0.4, 1, 24.4, 21.4], canasta: [4.4, 3.4, 20, 22], 'gin-rummy': [3.6, -0.6, 20.4, 25.4], crazy8s: [2.6, 2, 21.8, 22], wizard: [3, 2, 21, 20.2],
    flip7: [6.4, 4.2, 17.6, 21.2], 'five-crowns': [1.4, 3.4, 22.6, 21.6], rook: [4, 5.8, 22, 19], spanishone: [0.2, 3.6, 23.8, 20.6], phase10: [2.8, 6, 20.8, 19], solitaire: [6.4, 3.2, 17.8, 22.4],
    freecell: [1, 2, 23, 22], pyramid: [1.8, 2, 22.2, 22.2], jokerrun: [0.4, 0.2, 23.6, 21.8], pokersquares: [1.8, 1.8, 22.2, 22.2], sandlot: [1, 3.6, 23, 20.4], lorcana: [2.6, 1.6, 22.4, 21.8],
    anoria: [2, 1, 22, 23], chess: [5.4, 2.4, 18.6, 22.4], xiangqi: [1.4, 1.4, 22.6, 24], checkers: [3, 6.8, 21, 20.2], connectfour: [1, 3, 23, 22], tictactoe: [2.2, 2.2, 21.8, 21.8],
    chinesecheckers: [2.4, 1, 21.6, 23], codebreaker: [2, 3, 22, 21], dominoes: [-0.6, 2.2, 24.6, 21.8], marbles: [1.4, 1.4, 22.6, 22.6], axisallies: [2.4, 5, 22.6, 18.8], go: [1, 1, 23, 23],
    linesofaction: [0.6, 0.8, 22.6, 22.2], shogi: [2, 1.8, 22.4, 22.6], abalone: [1.2, 2.4, 22.8, 21.6], twixt: [1.8, 4.8, 23.4, 22.4], blokus: [0.8, 0.8, 23, 23], boku: [0, 1.6, 24, 22.4],
    pacru: [0.6, 0.6, 23.4, 23.4], continuo: [1, 1, 23, 23], kamisado: [1.4, 1.4, 22, 22], entropy: [1.4, 2, 22.6, 22], othello: [1, 3, 24, 20], backgammon: [1, 1, 22.8, 23],
    battleship: [1.2, 5.4, 22.8, 22.4], dotsboxes: [2.2, 2.2, 21.8, 21.8], mancala: [1, 6, 23, 18], mahjong4: [3.2, 0.8, 20.8, 23.2], monopoly: [0.2, 5.6, 23.8, 22.2], scrabble: [0.4, 4, 23.4, 20.4],
    yahtzee: [3.6, 3.6, 20.4, 20.4], plinko: [2, 3.4, 22, 22], wheeloffortune: [2, 0, 22, 22], dealornodeal: [2, 2.4, 22, 20.6], pressyourluck: [1.4, 0.6, 22.6, 22.4], shellgame: [1, 7.8, 23, 19.2],
    farkle: [0.8, 2.4, 22.6, 20.2], lrc: [0, 2.6, 24, 22.6], fortune: [2, 5.4, 24, 20.4], '2048': [1.4, 5, 22.6, 19], marblesolitaire: [1, 1, 23, 23], slidepuzzle: [2, 2, 22, 22],
    sudoku: [1, 1, 23, 23], memorymatch: [1.4, 3.2, 23.4, 19.8], mahjong: [2.2, 1.4, 21, 23.2], mathpuzzles: [1.8, 1.8, 22.2, 21.8], mazes: [1, -0.4, 23, 24.4], mysteries: [2.6, 2.6, 22.4, 22.4],
    logicgrid: [2.4, 2.4, 21.6, 21.6], truthlies: [0.4, 4.4, 23.6, 21.6], ciphers: [4.4, 1.6, 19.6, 21.6], riddles: [3.8, 0.8, 20.2, 23.2], flashcards: [1.2, 1.2, 22.8, 21.8], wordle: [1, 1, 23, 23],
    spellingbee: [2.4, 0.8, 21.6, 23.2], crossword: [1.4, 1.4, 23, 23], boggle: [1.4, 1.4, 22.6, 22.6], hangman: [2, 1.4, 19.4, 23], wordscramble: [2.2, 2.8, 21.8, 20.4], wordsearch: [1.2, 0.4, 23.6, 22.4],
    arrowjam: [2.2, -0.2, 22.8, 22.8], trivia: [6.6, 3.8, 17.4, 21.4], wouldyourather: [1.4, 3.2, 22.2, 20.8], applestoapples: [4.4, 2, 19.6, 21], mindmeld: [1.8, 1.2, 23.8, 23.4], wisecrackers: [0.3, 0.3, 23.7, 23.7],
    weighoff: [0, 0.6, 24, 23.2], madlibs: [2, 5, 24.6, 21.6], bingo: [2, 2, 22, 22], riddlestories: [2.2, 2.2, 23, 23], conversation: [2.4, 9.4, 21.6, 14.6], minigolf: [4, 1.6, 20, 23],
    blackjack: [3, 0.2, 21, 23.8], poker: [-1.4, 2, 24.8, 22.6], roulette: [2, 2, 22, 22], slots: [1.6, 1.6, 23.4, 23.6], craps: [0.8, 5.4, 23, 18.6], baccarat: [3, 0.2, 21, 23.8],
    horserace: [0, -1, 24, 25], stocks: [1.4, 2.8, 23, 22], sportsbook: [1.8, 3.4, 23, 22.8], threecardpoker: [0.6, 4, 23.4, 19.8], paigow: [1.8, 1.8, 22.2, 22.2], tetris: [3.8, 1.8, 23.6, 22.6],
    tetrinet: [1.8, 3, 22, 23], snake: [2, 7, 22, 19.4], pacman: [-0.8, 3, 24, 21], donkeykong: [1, 2, 23, 19], breakout: [1, 1.8, 23, 22.4], flappybird: [3.4, 0, 22, 24],
    crossyroad: [3, 3.4, 22.2, 22.2], willycrash: [2.4, 1.6, 23, 22.6], crazytower: [1.8, 2.2, 22.2, 21.2], centipede: [0.4, 4.2, 24.2, 20.2], junglehunt: [-3, -0.6, 27, 24.8], goblindefenders: [2.4, 1, 21.6, 21.6],
    galaga: [1, 3, 23, 21], invaders: [1, 4, 23, 20], asteroids: [2, 2.4, 22, 21], peggle: [1.2, 0.8, 22.8, 22.8], cubehopper: [4, 1.4, 20, 19.6], paddleball: [2.4, 2, 21.6, 22],
    pinball: [1.2, 2.8, 22.8, 23.2], boardwalk: [3.2, 0.6, 20.8, 23], minesweeper: [0.4, 0.4, 23.4, 23.4], carmen: [2.4, 1.8, 24, 24], hotdogstand: [0.6, 8.4, 23.4, 20], oregon: [-0.2, 4.2, 24, 21.2],
    candymatch: [-1.2, 2.4, 25.2, 21.6], nes: [1, 6, 23, 18], snes: [2, 2, 22, 22], genesis: [2, 8.8, 22, 21], atari2600: [3, 1.8, 21, 22], scorecard: [2, 1.6, 23.4, 22],
    'dice-roller': [2.4, 1.4, 21.6, 22.6], randomtools: [0.8, 1.8, 22.2, 21], ranker: [1.4, 6, 22.6, 22], players: [1.4, 3.8, 22.6, 21.6], history: [1.4, 2.4, 21.6, 21.6], hiscores: [2.6, 2.4, 21.4, 21.8]
  };
  // marks that keep their category's base, and the part of the 48 by 48 icon that shows
  var BASED = { yahtzee: [8, 7.5, 40, 42], conversation: [6, 7, 42, 40.5] };
  // the few whose own mark is too fine at this size: the same idea in fewer, larger shapes, and its box
  var SMALL = {
    plinko: [function () { return [[4, 19], [12, 19], [20, 19], [8, 12], [16, 12]].map(function (p) { return circ(p[0], p[1], 2.3, K); }).join('') + circ(12, 4.6, 3.6, R) + circ(12, 4.6, 1.5, W); }, [1.7, 1, 22.3, 21.3]],
    peggle: [function () { return circ(3.6, 18.6, 3.1, O) + circ(12, 18.6, 3.1, '#7aa8ff') + circ(20.4, 18.6, 3.1, O) + circ(7.8, 11.4, 3.1, '#7aa8ff') + circ(16.2, 11.4, 3.1, O) + circ(12, 4, 3.3, W); }, [.5, .7, 23.5, 21.7]],
    crazytower: [function () { return rect(9.5, 1, 9.5, 4.6, 1, '#ff5cc8') + rect(5, 6.6, 10.5, 4.6, 1, Y) + rect(8, 12.2, 10, 4.6, 1, '#38e1ff') + rect(4.5, 17.8, 14, 4.6, 1, '#b28bff'); }, [4.5, 1, 19, 22.4]],
    abalone: [function () { return path('M6.6 2h10.8L23 12l-5.6 10H6.6L1 12z', '#8a4b1f') + circ(12, 7.4, 3.9, W) + circ(7.7, 14.8, 3.9, K) + circ(16.3, 14.8, 3.9, K); }, [1, 2, 23, 22]],
    boku: [function () { return [[3.4, 20], [7.7, 16], [12, 12], [16.3, 8], [20.6, 4]].map(function (q, i) { return circ(q[0], q[1], 3, i === 2 ? Y : K); }).join(''); }, [.4, 1, 23.6, 23]],
    wordsearch: [function () { var s = rect(.5, 12.4, 23, 9.8, 4.9, Y); 'QXKHEY'.split('').forEach(function (l, i) { s += txt(l, 8.8, i < 3 ? '#1273b8' : K, i < 3 ? 6 : 17.4, 4.9 + i % 3 * 7.1); }); return s; }, [.5, 1.8, 23.5, 22.2]],
    marblesolitaire: [function () { return path('M8 1h8v7h7v8h-7v7H8v-7H1V8h7z', '#8a4b1f') + circ(12, 12, 2.3, '#4a2508') + circ(12, 4.9, 2.9, R) + circ(4.9, 12, 2.9, '#3ddc84') + circ(19.1, 12, 2.9, Y) + circ(12, 19.1, 2.9, '#4db8ff'); }, [1, 1, 23, 23]],
    paddleball: [function () { return rect(1.5, 3, 4.6, 13, 2, W) + circ(12, 11, 2.7, Y) + rect(17.9, 8, 4.6, 13, 2, '#38e1ff'); }, [1.5, 3, 22.5, 21]]
  };
  var STK = {};
  function edge(svg, col, w) {
    var st = [1], num = function (t) { var m = /scale\((-?[\d.]+)/.exec(t); return m ? Math.abs(+m[1]) || 1 : 1; };
    return svg.replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g, function (all, end, tag, at, self) {
      if (tag === 'g') { if (end) st.pop(); else st.push(st[st.length - 1] * num(at)); return all.replace(/ opacity="[^"]*"/, ''); }
      if (end) return all;
      if (tag === 'image' || tag === 'defs') return '';
      var k = st[st.length - 1] * num((/transform="([^"]*)"/.exec(at) || [0, ''])[1]), none = /fill="none"/.test(at) || /fill="null"/.test(at), sw = / stroke="(?!none)/.test(at) ? +(/stroke-width="([\d.]+)"/.exec(at) || [0, 1])[1] : 0;
      if (none && !sw) return tag === 'text' ? all : '<g>' + (self ? '</g>' : '');
      at = at.replace(/ (fill|stroke|stroke-width|stroke-opacity|opacity|paint-order|stroke-linejoin|stroke-linecap|stroke-dasharray)="[^"]*"/g, '');
      return '<' + tag + at + ' fill="' + (none ? 'none' : col) + '" stroke="' + col + '" stroke-width="' + (sw + 2 * w / k).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round"' + self + '>';
    });
  }
  render.sticker = function (id) {
    if (STK[id]) return STK[id];
    if (CART[id]) return STK[id] = cartIcon(id, {});
    var g = (typeof findGame === 'function' && findGame(id)) || { id: id, cat: 'tools', color: '#8b55ff', name: id }, key = g.mark || g.id;
    var open = function (b) { return '<svg class="gicon stk" viewBox="' + [b[0], b[1], b[2] - b[0], b[3] - b[1]].map(function (v) { return +v.toFixed(2); }).join(' ') + '" aria-hidden="true">'; };
    if (PIC[g.id]) return STK[id] = open([0, 0, 24, 24]) + '<image href="' + PIC[g.id] + '" width="24" height="24" preserveAspectRatio="xMidYMid meet"/></svg>';
    var sm = SMALL[key], mk = sm ? sm[0] : MARK[key], c = g.color, mark = mk ? mk(c) : txt(g.name.charAt(0), 18, c, 12.5), cat = g.base || g.cat;
    if (BASED[key]) {
      var ba = BASE[cat](c); return STK[id] = open(BASED[key]) + ba[0] + '<g transform="' + ba[1] + '">' + mark + '</g></svg>';
    }
    var b = sm ? sm[1] : BOX[key] || [1, 1, 23, 23], w = 1.7, dark = cat === 'arcade';
    return STK[id] = open([b[0] - w, b[1] - w, b[2] + w, b[3] + w]) + edge(mark, dark ? K : W, w) + mark + '</svg>';
  };
  // Just the game's own mark, large, on a plain white tile (no category shape): small places where the mark has to
  // read at a glance (High Scores)
  render.solo = function (id) {
    var g = (typeof findGame === 'function' && findGame(id)) || { id: id, cat: 'tools', color: '#8b55ff', name: id };
    var c = g.color, mk = MARK[g.mark || g.id], mark = mk ? mk(c) : txt(g.name.charAt(0), 18, c, 12.5);
    if (PIC[g.id]) mark = '<image href="' + PIC[g.id] + '" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>';
    return '<svg class="gicon solo" viewBox="0 0 48 48" role="img" aria-label="' + g.name + '"><rect width="48" height="48" rx="12" fill="#fff"/>' +
      '<rect x=".75" y=".75" width="46.5" height="46.5" rx="11.3" fill="none" stroke="' + lighten(c, -.2) + '" stroke-opacity=".35" stroke-width="1.5"/>' +
      '<g transform="translate(5 5) scale(1.583)">' + mark + '</g></svg>';
  };
  // Just the game's mark, as a standalone 24×24 SVG (used as a faint
  // silhouette in the middle of the game table).
  render.mark = function (id) {
    var g = (typeof findGame === 'function' && findGame(id)) || null;
    if (!g || !MARK[g.mark || g.id]) return '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + MARK[g.mark || g.id](g.color) + '</svg>';
  };
  render.RR = RR;
  return render;
})();
