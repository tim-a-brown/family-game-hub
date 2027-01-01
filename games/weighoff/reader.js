// Weigh In: how a computer player reads a clue. It is given only what everybody at the table can see (what was asked, the two
// ends and the clue's own words) and never the notch, so it is as much in the dark as anybody (Tim, 2026-12-31: "confirm that
// the ai isn't tipped off to the correct value on the scale from human players"; core.js bot()). It knows a few hundred words by how mild
// or how wild they are, and how the game's own clues with those words were rated; the game's own clue itself, when another
// computer player hands it in, is left out, or it would only be looking the answer up. A drawing it can't see at all.
//   WeighRead.score(ask, a, b, text) -> [where it thinks the clue lies (0 to 100), how much it had to go on (0 none, 1 plenty)]
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./data.js')); else root.WeighRead = make(root.WEIGH_DATA); })(typeof self !== 'undefined' ? self : this, function (D) {
  'use strict';
  var KNOWS = [
    // hardly anything
    [8, 'nap sleep sleepy rest relax calm quiet peace peaceful gentle soft tiny small little cozy blanket pillow slipper pajamas tea milk water rice oatmeal toast bread plain vanilla beige bland boring dull slow snail turtle bunny rabbit kitten puppy lamb duckling hamster baby feather cotton cloud breeze whisper hum lullaby book library read knit yarn garden flower rose daisy butterfly ladybug sunshine rainbow smile hug kiss thanks thank please sorry love sweet kind nice lovely pretty clean fresh safe easy simple normal basic regular common free penny nickel cheap sock mitten button pebble leaf grass butter honey cookie cupcake muffin applesauce banana pudding grandma grandmother teacher librarian church prayer yoga bath bubble candle lamp chair couch sofa pencil paper stamp crossword checkers chess bingo mild cool fine okay polite hello hi good great perfect best heaven heavenly dream smooth warm wag purr picnic mom sit stroll walk nod wave'],
    [30, 'cat dog fish chicken apple carrot salad soup sandwich egg cereal pasta noodle cheese coffee juice shirt jeans sweater hat coat bike bicycle bus train car van minivan drive golf bowling swim jog dance sing piano guitar movie tv radio phone text email letter card game puzzle toy ball doll balloon park beach lake pond hike camp campfire neighbor friend cousin uncle aunt kid child school homework class store shop mall market chore dish dishes laundry vacuum sweep mop fold rain cloudy snow chilly cool birthday party cake cow horse sheep pig goat squirrel robin owl frog office desk job work meeting dinner lunch breakfast picnic ticket map backpack umbrella'],
    [68, 'loud noisy big large heavy hot spicy pepper salsa chili garlic onion cabbage fast race running sprint sweat sweaty climb jump storm wind thunder traffic crowd airport dentist doctor hospital needle tax taxes bill boss lawyer police cop ticket goose raccoon skunk rat mouse wasp bee spider snake bat wolf fox coyote dirty mud messy smelly stink stinky garbage trash diaper gym locker cheese drum trumpet tuba siren alarm karaoke crying cry angry mad argue fight lie liar cheat broken broke lost late cold ice freezing frozen toddler toddlers teenager teenagers monday roller coaster haunted ghost mask clown wrestling hockey football boxing motorcycle truck sold expensive fancy diamond gold rich mansion yacht king queen crown weird strange odd wrong bad awful gross ugly mean rude never worst hate'],
    [92, 'fire flames burning burn lava volcano explosion explode exploding explodes bomb dynamite rocket missile cannon chainsaw axe sword knife knives shark sharks bear bears lion tiger alligator crocodile dragon dinosaur trex monster demon devil hell curse cursed zombie zombies vampire werewolf alien aliens tornado hurricane earthquake tsunami flood avalanche meteor asteroid apocalypse doom death dead die dying kill killer murder grave coffin corpse skeleton funeral poison toxic radioactive nuclear acid venom scorpion cobra piranha tarantula cockroach cockroaches maggot maggots rotten rotting vomit puke barf poop toilet sewer dumpster roadkill blood bloody bite bites scream screaming scary terrifying horror nightmare evil jail prison arrested crash wreck disaster emergency ambulance wingsuit skydiving parachute cliff bungee naked divorce lawsuit bankrupt million billion trillion infinity universe galaxy planet moon space spaceship extreme insane crazy wild chaos giant huge enormous gigantic massive hundred thousand everything everyone forever everest marathon ultramarathon electric chair lightning wasps bees snakes spiders ghost'],
  ];
  var SKIP = {}; 'a an the of in on at to and or for with your my you i it is be s t that this one own into from by up out its his her their but not no are was me we our as so if all just im ill'.split(' ').forEach(function (w) { SKIP[w] = 1; });
  function stem(w) { return w.length > 4 ? w.replace(/(ing|ies|ed|es|s|ly|y)$/, '') : w.replace(/s$/, ''); }
  function words(t) { return String(t).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(function (w) { return w && !SKIP[w]; }).map(stem); }
  var dict = null;
  function learn() {
    dict = Object.create(null); function add(w, v, n, p, t) { (dict[w] = dict[w] || []).push([v, n, p, t]); }
    KNOWS.forEach(function (k) { k[1].split(' ').forEach(function (w) { add(stem(w), k[0], 1.6); }); });
    D.write.forEach(function (s) { s.slice(3).forEach(function (x) { words(x[0]).forEach(function (w) { add(w, x[1], 1, s[0], x[0]); }); }); });
  }
  function score(ask, a, b, text) {
    if (!dict) learn(); var sum = 0, sure = 0, A = words(a), B = words(b), seen = {}, t = String(text || '');
    words(t).forEach(function (w) {
      if (seen[w]) return; seen[w] = 1; var m = 0, n = 0;
      (dict[w] || []).forEach(function (e) { if (e[3] === t && e[2] === ask) return; var k = e[2] === ask ? 2 : e[1]; m += (e[0] - 50) * k; n += k; });
      if (A.indexOf(w) >= 0) { m -= 40 * 3; n += 3; } if (B.indexOf(w) >= 0) { m += 40 * 3; n += 3; }
      if (n) { sum += m / (n + 1.2); sure += Math.min(1, n / 3); }
    });
    sum += Math.min(18, (t.length - 13) * .9); if (/!/.test(t)) sum += 12; if (/[A-Z]{3}/.test(t)) sum += 14; if (/\d{3}/.test(t)) sum += 10;
    return [Math.max(3, Math.min(97, 50 + sum * 1.05)), Math.min(1, Math.abs(sum) / 34) * Math.min(1, sure / 1.2 + .2)];
  }
  return { score: score };
});
