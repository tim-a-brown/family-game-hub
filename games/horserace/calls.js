// Horse Race's race caller: the horses' names and every line the caller says, shared by the page (games/horserace.html)
// and the script that records them (scripts/build-horserace-calls.js). Each line is a recorded clip in one excited
// English voice: games/horserace/call/<id>.mp3. A call is one clip or two played back to back ("Lucky Pickle breaks
// on top!" then "Hay Fever right alongside!"), so a line with a name in it is recorded once for every horse.
// Renaming a horse or rewording a line needs its clips recorded again (the Horse Race calls Action does it).
(function (root) {
  var NAMES = ['Copper Kettle', 'Mudpie Express', 'Sir Trots-a-Lot', 'Biscuit Bandit', 'Thunder Pants', 'Lucky Pickle', 'Moonbeam Molly', 'Hay Fever',
    'Oatmeal Rocket', 'Dandelion Dash', 'Mister Whiskers', 'Captain Cornflake', 'Velvet Hammer', 'Pepper Pot', 'Starlight Sally', 'Rhubarb Pie',
    'Sneaky Pete', 'Jellybean Jet', 'Buttercup Blitz', 'Noodle Doodle', 'Rocket Sauce', 'Pancake Parade', 'Tumbleweed Tom', 'Marshmallow Moon',
    'Hot Cocoa', 'Banjo Billy', 'Paper Kite', 'Clover Patch', 'Haystack Hero', 'Puddle Jumper', 'Midnight Muffin', 'Zippity Zoom', 'Gingersnap',
    'Thimble Thunder', 'Chocolate Chip', 'Fiddlesticks', 'Mighty Meatball', 'Whirlwind Wendy', 'Saddle Up Sam', 'Tater Tot', 'Popcorn Party',
    'Waffle Iron', 'Lemon Drop', 'Cinnamon Swirl', 'Rumble Strip', 'Kettle Corn', 'Doodlebug', 'Pinwheel', 'Firefly Fling', 'Snickerdoodle',
    'Bumblebee Boogie', 'Gumdrop Gallop', 'Sunday Funday', 'Bubble Trouble', 'Applesauce', 'Hayride Harry', 'Pocket Rocket', 'Cookie Jar',
    'Wobbly Wizard', 'Polka Dot Pony', 'Thunderclap', 'Maple Syrup', 'Penny Whistle', 'Crumpet', 'Sockhop Sue', 'Turbo Turnip', 'Breezy Bea',
    'Sir Neighs-a-Lot', 'Pickle Juice', 'Dust Bunny', 'Lollygagger', 'Hush Puppy', 'Butterscotch', 'Rattlesnake Rita', 'Biscuits And Gravy'];
  // A line for every horse (# is the name). One that runs on into another clip ends without a full stop.
  var PER = {
    brk: '# breaks on top!', along: '# right alongside!', leads: '# leads by', turn: 'Into the far turn, # still in front!',
    ontu: '# takes the lead on the turn!', surge: '# surges to the front!', front: '# goes to the front.',
    fly: '# flying on the outside!', clear: '# is drawing clear!', digs: '# digs in,', chase: '# giving chase!',
    wins: '# wins it by', gets: '# gets up by'
  };
  var FIXED = { gate: 'The horses are in the gate.', off: "And they're off!", stretch: 'Down the stretch they come!', photo: 'Photo finish!' };
  // Margins, as written on the screen and as said
  var LENS = [['a nose', 'a nose'], ['a head', 'a head'], ['a neck', 'a neck'], ['half a length', 'half a length'],
    ['three-quarters of a length', 'three-quarters of a length'], ['a length', 'a length']];
  var WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  for (var h = 1.5; h <= 10; h += 0.5) {
    var w = Math.floor(h), half = h > w;
    LENS.push([w + (half ? '½' : '') + ' lengths', WORD[w] + (half ? ' and a half' : '') + ' lengths']);
  }
  function lenIdx(L) {
    if (L < 0.08) return 0; if (L < 0.2) return 1; if (L < 0.4) return 2; if (L < 0.65) return 3; if (L < 0.9) return 4;
    var h = Math.round(L * 2) / 2;
    return h <= 1 ? 5 : Math.min(LENS.length - 1, 5 + Math.round((h - 1) * 2));
  }
  // (the screen's words for a margin: past 10 lengths the clip says ten, the screen the real number)
  function lenText(L) {
    var i = lenIdx(L);
    if (i < LENS.length - 1 || L < 10.25) return LENS[i][0];
    var h = Math.round(L * 2) / 2, w = Math.floor(h);
    return w + (h - w ? '½' : '') + ' lengths';
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  // Every clip: id, the words to say, and how worked up the caller is (0 calm in the gate, 1 at the wire)
  function all() {
    var out = [];
    Object.keys(FIXED).forEach(function (k) { out.push({ id: k, t: FIXED[k], heat: k === 'gate' ? 0 : k === 'off' ? 0.6 : 0.9 }); });
    LENS.forEach(function (l, i) {
      out.push({ id: 'back-' + i, t: l[1] + ' down the backstretch.', heat: 0.45, tail: 1 });
      out.push({ id: 'by-' + i, t: l[1] + '!', heat: 1, tail: 1 });
    });
    var HEAT = { brk: 0.6, along: 0.6, leads: 0.45, turn: 0.55, ontu: 0.75, surge: 0.85, front: 0.5, fly: 0.9, clear: 0.9, digs: 0.9, chase: 0.9, wins: 1, gets: 1 };
    NAMES.forEach(function (n) {
      Object.keys(PER).forEach(function (k) { out.push({ id: slug(n) + '-' + k, t: PER[k].replace('#', n), heat: HEAT[k], name: n, runs: /[a-z,]$/.test(PER[k]) }); });
    });
    return out;
  }
  root.HRCalls = { NAMES: NAMES, PER: PER, FIXED: FIXED, LENS: LENS, lenIdx: lenIdx, lenText: lenText, slug: slug, all: all,
    id: function (name, k) { return slug(name) + '-' + k; } };
})(typeof window !== 'undefined' ? window : globalThis);
