// Horse Race's race caller: the horses' names and every line the caller says, shared by the page (games/horserace.html)
// and the script that records them (scripts/build-horserace-calls.js). Each line is a recorded clip in one excited
// English voice: games/horserace/call/<id>.mp3. Every call is one whole sentence in one clip (the screen's line can
// say more, such as the margin or the horse giving chase), so a line with a name in it is recorded for every horse.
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
  // A whole sentence for every horse (# is the name), each its own clip, so every call is said in one breath
  var PER = {
    brk: '# breaks on top!', leads: '# leads them down the backstretch!', turn: "Into the far turn, and it's # still in front!",
    ontu: '# takes the lead on the turn!', surge: '# surges to the front!', front: '# goes to the front.',
    fly: '# is flying on the outside!', clear: '# is drawing clear!', digs: '# digs in down the stretch!',
    wins: '# wins it!', hold: '# just holds on! What a finish!', gets: '# gets up on the line!'
  };
  // How worked up the caller is on each line, so the call builds from the gate to the wire: 0 the gate, 4 the finish
  var TIER = { gate: 0, off: 1, brk: 1, leads: 1, front: 1, turn: 2, ontu: 2, surge: 3, stretch: 3, fly: 3, clear: 3, digs: 3,
    photo: 4, wins: 4, hold: 4, gets: 4 };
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
  // Every clip: id and the words to say
  function all() {
    var out = [];
    Object.keys(FIXED).forEach(function (k) { out.push({ id: k, t: FIXED[k], tier: TIER[k] }); });
    NAMES.forEach(function (n) {
      Object.keys(PER).forEach(function (k) { out.push({ id: slug(n) + '-' + k, t: PER[k].replace('#', n), name: n, tier: TIER[k] }); });
    });
    return out;
  }
  root.HRCalls = { NAMES: NAMES, PER: PER, FIXED: FIXED, TIER: TIER, LENS: LENS, lenIdx: lenIdx, lenText: lenText, slug: slug, all: all,
    id: function (name, k) { return slug(name) + '-' + k; } };
})(typeof window !== 'undefined' ? window : globalThis);
