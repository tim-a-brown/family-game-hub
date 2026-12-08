'use strict';
// Goudey 1938 Heads-Up: each player's own head, cut out of his photo and fitted to the drawn body by hand
// (cardface.js headsUp). Built by the scratchpad's hu/build.py from the photos in photos/index.json.
//   D: the eye distance the heads were cut at, in their pixels; k: the eye distance as a share of the collar's opening
//   B: each body's collar, in its picture's pixels: o the opening [x0, y0, x1, y1], c the collar's front drawn again
//      over the neck (collar-<pose>.webp) [x, y, w, h], s a size for heads on this body (the fielder's wide body is
//      seen closer, so his head is drawn smaller)
//   p: {pid: {z: [w, h] of heads/<pid>.webp, a: the neck's foot [x, y] as fractions of it, s: a size (1), x, y: a nudge
//      in collar openings, r: a turn in degrees, k: where the photo came from (c Commons, l Library of Congress,
//      m MLB, b Baseball-Reference)}}
// A player not listed here has his photo cut out live, as before.
(function (root) {
  root.WaxHeads38 = { D: 60, k: 0.95, B: {"bat":{"o":[112,114,174,131],"c":[91,122,104,43]},"swing":{"o":[149,11,222,34],"c":[124,22,123,52]},"pitch":{"o":[151,73,212,93],"c":[130,83,103,43]},"field":{"o":[238,11,349,63],"c":[200,37,187,87],"s":0.84},"catch":{"o":[176,9,265,37],"c":[145,23,151,62],"s":0.92},"reach":{"o":[134,135,175,147],"c":[120,141,69,28]}}, p: {
    "werber-billy-1930": {"z":[145,200],"a":[0.582,0.9625],"k":"b"},
    "demaree-frank-1932": {"z":[143,208],"a":[0.4416,0.9799],"k":"b"},
    "solters-moose-1934": {"z":[125,195],"a":[0.5803,0.9658],"k":"c"},
    "bonura-zeke-1934": {"z":[135,206],"a":[0.5098,0.9798],"k":"b"},
    "fox-pete-1933": {"z":[141,209],"a":[0.5555,0.9801],"k":"c"},
    "radcliff-rip-1934": {"z":[139,208],"a":[0.5041,0.9799],"k":"b"},
    "vosmik-joe-1930": {"z":[139,213],"a":[0.4619,0.9805],"k":"b"},
    "york-rudy-1934": {"z":[137,218],"a":[0.4571,0.9809],"k":"c"},
    "greenberg-hank-1930": {"z":[128,214],"a":[0.512,0.9805],"k":"m"},
    "dimaggio-joe-1936": {"z":[123,216],"a":[0.5555,0.9807],"k":"c"},
    "medwick-joe-1932": {"z":[137,208],"a":[0.4781,0.98],"k":"m"},
    "owen-marv-1931": {"z":[129,222],"a":[0.4851,0.9812],"k":"b"},
    "gehringer-charlie-1924": {"z":[133,192],"a":[0.4277,0.974],"k":"c"},
    "kennedy-vern-1934": {"z":[137,216],"a":[0.482,0.9807],"k":"b"},
    "pytlak-frankie-1932": {"z":[142,217],"a":[0.5092,0.9808],"k":"b"},
    "foxx-jimmie-1925": {"z":[152,220],"a":[0.468,0.9773],"k":"m"},
    "mungo-van-1931": {"z":[133,211],"a":[0.5343,0.9881],"k":"b"},
    "hadley-bump-1926": {"z":[128,203],"a":[0.482,0.9795],"k":"b"},
    "lombardi-ernie-1931": {"z":[146,208],"a":[0.6226,0.984],"s":0.9,"k":"m"},
    "bartell-dick-1927": {"z":[136,215],"a":[0.5062,0.9806],"k":"b"},
    "feller-bob-1936": {"z":[126,205],"a":[0.4538,0.9797],"k":"m"},
    "kuhel-joe-1930": {"z":[140,222],"a":[0.4544,0.9812],"k":"b"},
    "lopez-al-1928": {"z":[139,210],"a":[0.441,0.9603],"k":"b"},
    "doerr-bobby-1937": {"z":[158,217],"a":[0.5499,0.9769],"k":"m"}
  } };
})(typeof window !== 'undefined' ? window : this);
