// ═══════════════════════════════════════════════════════════════════════════
// Flashcards: the ready-made Battle of the Books set (games/flashcards.html, kinds.js PRESETS).
// Tim's rules (2026-12-11): every question asks "In which book", the answer is the title and author, and every card is
// checked against the book's own words. Accuracy comes before the number of cards: a book whose text could not be read
// gets no questions and is listed in FCBotb.need instead. Each card's quote was read word for word in the publisher's
// own excerpt (its address is the card's source), so the questions come from the books' first chapters only, except
// Charlotte's Web (NPR's licensed excerpt of the TERRIFIC chapter) and Inspector Flytrap (the book's words as its
// educator's guide quotes them, with the guide's page numbers; those cards say Source, not Checked). Page
// numbers are given only where the excerpt shows them (Lunch Money's Google Books preview of the Aladdin paperback);
// Garlic & the Vampire, a graphic novel, prints none. Pronunciations: Dahl from Wikipedia's note, DiCamillo and Choldenko
// from their own TeachingBooks recordings, Kadono from the Japanese reading (no stressed syllable). Stays loadable in
// Node with window = {}.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  var BOOKS = {
    cc: { t: 'Charlie and the Chocolate Factory', a: 'Roald Dahl', say: 'Roald Dahl: ROH-uhld DAHL',
      src: 'https://www.penguin.co.uk/discover/childrens-articles/charlie-and-the-chocolate-factory-extract', ch: 'Chapter 1, Here Comes Charlie' },
    kk: { t: 'Kiki’s Delivery Service', a: 'Eiko Kadono, translated by Emily Balistrieri', say: 'Eiko Kadono: ay-koh kah-doh-noh, every syllable said evenly',
      src: 'https://www.penguinrandomhouse.com/books/234874/kikis-delivery-service-by-eiko-kadono-illustrated-by-yuta-onoda/9781984896674/', ed: 'Emily Balistrieri’s translation (Delacorte, 2020)' },
    fe: { t: 'Ferris', a: 'Kate DiCamillo', say: 'DiCamillo: dee-kuh-MEL-oh',
      src: 'https://www.penguinrandomhouse.com/books/746868/ferris-by-kate-dicamillo/9781536231052', ch: 'The opening pages' },
    rh: { t: 'The Rhino in Right Field', a: 'Stacy DeKeyser',
      src: 'https://www.simonandschuster.com/books/The-Rhino-in-Right-Field/Stacy-DeKeyser/Washington-Park-Stories/9781534406278', ch: 'Chapter 1' },
    dt: { t: 'Dogtown', a: 'Katherine Applegate and Gennifer Choldenko', say: 'Choldenko: “Chol” rhymes with mole, “den” with hen, “ko” with dough',
      src: 'https://us.macmillan.com/books/9781250811608/dogtown/' },
    lm: { t: 'Lunch Money', a: 'Andrew Clements', ed: 'Aladdin paperback (Simon & Schuster)',
      src: 'https://books.google.com/books?id=7oZAjnnWOmkC&pg=PA1', ch: 'Chapter 1, Talent' },
    gv: { t: 'Garlic & the Vampire', a: 'Bree Paulsen', ed: 'HarperAlley, 2021 (a graphic novel with no printed page numbers)',
      src: 'https://books.google.com/books?id=2ksREAAAQBAJ', ch: 'Chapter one' },
    cw: { t: 'Charlotte’s Web', a: 'E. B. White',
      src: 'https://www.npr.org/2011/07/05/93100398/excerpt-charlottes-web' },
    // no excerpt of the book itself could be read: these quotes are the book's words as an educator's guide quotes them,
    // with its page numbers, so the card says Source, not Checked (nv)
    fl: { t: 'Inspector Flytrap', a: 'Tom Angleberger', nv: 1,
      ed: 'Pages as given in the Inspector Flytrap Educator’s Guide (Tara Bardeen, 2018)',
      src: 'https://media.btsb.com/TitleLessonPlans/3052.pdf' }
  };
  // [book, question, quote (word for word), what is happening there, chapter if not the book's own]
  var Q = [
    ['cc', 'In which book does a father spend his workday screwing little caps onto tubes after they have been filled?',
      'screwed the little caps on to the tops of the tubes of toothpaste after the tubes had been filled',
      'The narrator explains why the family is so poor: a cap screwer is never paid very much.'],
    ['cc', 'In which book does a family eat bread and margarine for breakfast and cabbage soup for supper, every single day?',
      'bread and margarine for breakfast, boiled potatoes and cabbage for lunch, and cabbage soup for supper',
      'These are the only meals the family can afford.'],
    ['cc', 'In which book does a family look forward to Sundays because everyone gets a second helping of the very same food?',
      'They all looked forward to Sundays because then, although they had exactly the same, everyone was allowed a second helping.',
      'The narrator describes the family’s meals, which are the same every day of the week.'],
    ['cc', 'In which book does a boy keep his one birthday treat in a small wooden box and make it last for more than a month?',
      'he would place it carefully in a small wooden box that he owned, and treasure it as though it were a bar of solid gold',
      'Each birthday the whole family saves up so the boy can have one small treat, and he only looks at it for days, then takes one tiny nibble a day until it has lasted more than a month.'],
    ['cc', 'In which book does the narrator ask readers to count the six grown-ups who share a two-room house?',
      'the six grown-ups (count them) and little Charlie Bucket – live together in a small wooden house on the edge of a great town',
      'The family is introduced: four grandparents share the only bed, and the rest sleep on mattresses on the floor.'],
    ['cc', 'In which book do freezing cold draughts blow across the floor all night long in winter?',
      'in the winter, freezing cold draughts blew across the floor all night long, and it was AWFUL',
      'The parents and their son sleep on mattresses on the floor of the house’s second room.'],

    ['kk', 'In which book are the roofs of a little town the color of dark slices of toast?',
      'its roofs the color of dark slices of toast all in a row',
      'The book opens by describing an ordinary town between a deep forest and grassy hills.', 'The Beginning of the Story'],
    ['kk', 'In which book do silver bells hang from the tops of tall trees and sometimes ring when it isn’t even storming?',
      'silver bells hung from the tops of tall trees',
      'When the bells ring, the townspeople smile at each other, because they know who has gotten caught in them again.', 'The Beginning of the Story'],
    ['kk', 'In which book does a sign on a gate pillar advertise sneeze medicine?',
      'On a gate pillar facing the road hung a sign that read sneeze medicine, right next to a big green gate that sat wide open.',
      'The sign hangs outside the family’s house, which has a garden of herbs.', 'The Beginning of the Story'],
    ['kk', 'In which book does a family hang two brooms on the living room wall instead of paintings or family photographs?',
      'Instead of paintings or family photographs as you’d expect, two brooms made of bundled branches hung there, a big one and a little one.',
      'The narrator looks into the house from the kitchen, by the copper pot.', 'The Beginning of the Story'],
    ['kk', 'In which book is the father a folklorist who studies legends and tales about spirits and magic?',
      'As a folklorist, he studied legends and tales about spirits and magic.',
      'The mother comes from a long line of witches, and the father is human.', 'The Beginning of the Story'],
    ['kk', 'In which book does a girl run into a power line because she is busy thinking about her itchy new underwear?',
      'One time she was so busy thinking about the itchy new underwear she was wearing that she ran into a power line!',
      'Her broom broke into pieces, and she ended up with bumps on her nose and both kneecaps.', 'The Beginning of the Story'],
    ['kk', 'In which book does a girl fly only about ten feet above the rooftop the first time, and call it love at first flight?',
      'It was love at first flight.',
      'She was only about ten feet above the rooftop, but it felt incredible, and she decided then what she would become.', 'Kiki Comes of Age'],
    ['kk', 'In which book does a girl claim her cat thinks a black cat riding an old broom would be mistaken for a rain cloud?',
      'He says a black cat riding that broom will get mistaken for a rain cloud, but on a willow broom, he’ll look like a prince in a glass carriage.',
      'A girl argues for a brand-new willow broom instead of her mother’s old one.', 'Kiki Comes of Age'],
    ['kk', 'In which book does a cat complain, “Don’t talk about it like you’re going to cook me”?',
      'Fresh cat? Don’t talk about it like you’re going to cook me.',
      'The cat’s owner has just promised to brush his fur until it shines so he will be all fresh for their journey.', 'Kiki Comes of Age'],

    ['fe', 'In which book does an uncle leave his wife and move into a family’s basement to paint a history of the world?',
      'Uncle Ted left Aunt Shirley and moved into the Wilkey basement to paint a history of the world',
      'The book opens by listing everything that happened one summer.'],
    ['fe', 'In which book does a best friend play a piano piece called “Mysterious Barricades” over and over again?',
      'played a song called “Mysterious Barricades” over and over again on the piano',
      'The friend loves music, and his very first sentence to the main character was about the piano music he hears in his head.'],
    ['fe', 'In which book does a boy wear glasses attached to his head with a strap?',
      'His glasses were attached to his head with a strap',
      'She holds his hand while he explains the piano music in his head, and knows right away she never wants to lose hold of him.'],
    ['fe', 'In which book does a ghost stand in a doorway wringing and squeezing a handkerchief?',
      'She’s wearing a long dress. She has a handkerchief in her hand, and she wrings and squeezes it.',
      'A grandmother describes the ghost who has been appearing in her room.'],
    ['fe', 'In which book is a family pet said to be part sheepdog, part German shepherd and part woolly mammoth?',
      'He was part sheepdog and part German shepherd and also, according to Ferris’s father, part woolly mammoth.',
      'Nobody is sure what kind of dog he is, only that he is enormous and furry.'],
    ['fe', 'In which book does a dog catch a baby squirrel, drop it, and creep into the house devastated by shame and regret?',
      'he had dropped it immediately and crept into the house with his tail between his legs—devastated by shame and regret',
      'It is the one time the dog has ever managed to catch anything.'],
    ['fe', 'In which book does a seventy-three-year-old grandmother say she isn’t afraid of ghosts, only of Indignities?',
      '“Indignities,” said Charisse.',
      'Asked what she is afraid of, if not ghosts, the grandmother answers with one word.'],
    ['fe', 'In which book does a girl read to her grandmother from the Bible and from a battered paperback of Leaves of Grass?',
      'reading to her from the Bible and also from a battered paperback copy of Walt Whitman’s Leaves of Grass',
      'The girl has spent more than half her life in her grandmother’s room, talking, listening and playing gin rummy.'],
    ['fe', 'In which book does a mother paste stamps into books to save up for a toaster oven?',
      'Her mother was pasting Green Stamps into an S&H Green Stamps book. She was working on filling enough books to get a toaster oven.',
      'The mother is a practical high school math teacher.'],

    ['rh', 'In which book does a billboard say to call King’s Motors at Hopkins 5800 for genuine Packard parts?',
      '(CALL KING’S MOTORS AT HOPKINS 5800. YOUR SOURCE FOR GENUINE PACKARD PARTS!)',
      'The team’s last baseball has just landed on the wrong side of the fence, next to an animal snoozing in the billboard’s shade.'],
    ['rh', 'In which book is a ballpark’s outfield fence a stone wall topped with a chest-high chain-link fence?',
      'a stone wall topped with a chest-high chain-link fence would be enough of a reminder',
      'The narrator explains that the fence keeps a stumpy-legged animal in but is useless at keeping a twelve-year-old out.'],
    ['rh', 'In which book does a boy figure he can hop a fence, grab a ball and get back in “six seconds, tops”?',
      'hop the fence, grab the ball, and back to safety. Six seconds, tops.',
      'His teammates are calling him chicken while he decides whether to go after the team’s last baseball.'],
    ['rh', 'In which book does a team’s rule make anything hit into a neighboring animal pen an automatic out?',
      'You know the rules. Anything hit into the rhino pen is an automatic out.',
      'The batter thinks he has hit a home run to make it four to three, until the outfielder reminds him of the rules.'],
    ['rh', 'In which book does a boy hand back a filthy baseball and tell the batter, “that ain’t mud”?',
      'And by the way—that ain’t mud.',
      'He has just climbed back over the fence holding the ball, with torn pants and something smelling really bad.'],

    ['dt', 'In which book does the narrator admit, “I’m not American Kennel Club material”?',
      'So, I’m not American Kennel Club material. Big deal.',
      'The narrator introduces herself and is proud of the white patch over her eye.', 'Chapter 1, Three-Legged Dog'],
    ['dt', 'In which book does the narrator say three is a lucky number, like three acts in a play and three legs in a stool?',
      'Three acts in a play. Three legs in a stool. Three times a charm and all of that.',
      'Being lucky matters, she explains, because of a card game the people in charge love.', 'Chapter 2, Chance'],
    ['dt', 'In which book does the management of a shelter play a lot of poker?',
      'And since Management at Dogtown plays a lot of poker, being lucky is pretty darn lucky.',
      'The narrator explains why a lucky number is worth having.', 'Chapter 2, Chance'],
    ['dt', 'In which book does the narrator ask if you have ever petted a stapler, hugged a toaster or cuddled a bag of doorknobs?',
      'Ever petted a stapler? Hugged a toaster? Cuddled a bag of doorknobs?',
      'This is what it is like, she says, to have a pet made entirely of metal.', 'Chapter 3, A Place for Homeless Dogs'],

    ['lm', 'In which book does a boy’s greatest talent turn out to be money?',
      'But as good as he was at all these things, Greg’s greatest talent had always been money.',
      'The book opens by listing the many things the boy is good at.', null, '1'],
    ['lm', 'In which book does a little boy in a grocery cart watch his mother drop a metal disk into a red machine and get a handful of M&M’s?',
      'Then she’d turned the crank, and a handful of M&M’s had rattled out into her hand.',
      'This is his earliest memory of money: a coin goes in, and candy comes out.', null, '2'],
    ['lm', 'In which book is a boy paid ten cents for making a bed and three cents for each used towel he hangs up?',
      'making a bed, ten cents; putting dirty clothes in the laundry, five cents; putting clean clothes away, two cents; and hanging up used towels, three cents each.',
      'His parents pay for chores, and he makes more than two hundred dollars between the ages of four and six.', null, '2–3'],
    ['lm', 'In which book does a boy shine his parents’ dress shoes for fifty cents a pair?',
      'He shined his dad’s and mom’s dress shoes for fifty cents a pair.',
      'It is one of the many small jobs he does around the house for money.', null, '4'],
    ['lm', 'In which book does a boy dig up dandelions at four for a nickel and pick Japanese beetles off the shrubs for a penny a bug?',
      'He dug dandelions out of the lawn at the rate of four for a nickel. And he picked Japanese beetles off the shrubs for a penny a bug.',
      'He finds jobs in the yard as well as in the house.', null, '4'],
    ['lm', 'In which book does a boy keep twenty-seven dollar coins hidden in a sock in the bottom drawer of his dresser?',
      'He had collected twenty-seven of them, which he kept hidden in a sock in the bottom drawer of his dresser.',
      'He loves to look at money closely, and the coins are his favorite.', null, '5'],

    ['gv', 'In which book does a roommate leave a note saying “I tried to wake you so it’s your fault if you’re late today”?',
      'I tried to wake you so it’s your fault if you’re late today.',
      'The note is beside the bed when the main character finally wakes up, late again.'],
    ['gv', 'In which book does someone oversleep and cry “Market day. It’s always on market day!”?',
      'Market day. It’s always on market day!',
      'Running late, she spills her basket on the path and worries about hearing the end of it from her friend.'],
    ['gv', 'In which book does a friend admit, “To be honest, I thought you’d died”?',
      'To be honest, I thought you’d died.',
      'The friend explains knocking, shouting and shaking her, and getting only a mutter back.'],
    ['gv', 'In which book does a witch greet a latecomer with “I see you have joined us”?',
      'I see you have joined us.',
      'The latecomer had just hoped the witch hadn’t noticed she was late for market.'],

    ['cw', 'In which book does a spider write a message in dry thread, because sticky thread would catch every bug and spoil the effect?',
      'If I write the word ‘Terrific’ with sticky thread, every bug that comes along will get stuck in it and spoil the effect.',
      'She is working far into the night, ripping out a few lines of her web to make room for a new word.'],
    ['cw', 'In which book does someone go over every line twice, saying it will show up better with double lines?',
      'It will show up better if I make the whole thing with double lines.',
      'She has just made the upright part of the letter T and is not satisfied with a single line.'],
    ['cw', 'In which book does a spider cheer herself on with “Up we go! Attach! Descend! Pay out line!”?',
      'Now for the R! Up we go! Attach! Descend! Pay out line! Whoa! Attach! Good!',
      'Anyone sitting quietly in the barn cellar that evening would have heard her talking to herself as she worked.'],
    ['cw', 'In which book does a spider finish a hard night’s work by eating a small bug she had been saving?',
      'When it was completed, she felt hungry. She ate a small bug that she had been saving. Then she slept.',
      'She has just finished spelling out a whole word in her web.'],
    ['cw', 'In which book does the hired man bring breakfast and find a word woven in block letters over the pig?',
      'there was the handsome pig, and over him, woven neatly in block letters, was the word TERRIFIC. Another miracle.',
      'Drops of dew, catching the morning sun, make the web stand out clearly.'],
    ['cw', 'In which book does news spread from the hired man to the farmer, to his wife, and by telephone to the neighbors, who hurry over in their truck?',
      'Mrs. Zuckerman ran to the phone and called the Arables. The Arables climbed into their truck and hurried over.',
      'Everyone wants to see the new word in the web.'],

    ['fl', 'In which book does an art museum show a statue of an elephant covered in zebra stripes, called “Enigma II”?',
      'Enigma II',
      'The educator’s guide points readers to the artwork shown on pages 12 and 13.', null, '12'],
    ['fl', 'In which book does someone say “Big deal,” and the detective is about to say it was a big deal when the phone rings?',
      'I was about to tell her that it was a big deal when the phone rang.',
      'The guide notes that the word “was” is printed in italics.', null, '52'],
    ['fl', 'In which book does a detective find a tiny clump of black stuff on the floor that turns out to be a clue?',
      'tiny clump of black stuff on the floor',
      'The guide asks what the clump turns out to be.', null, '72'],
    ['fl', 'In which book does a lumpy metal thing found on a sidewalk turn out to be an important clue?',
      'sort of lumpy metal thing that was on the sidewalk',
      'The guide links it to a metal pickle mentioned earlier in the book.', null, '78'],
    ['fl', 'In which book does a detective call someone “it,” and she answers, “I am a ‘she’”?',
      'I am a ‘she.’',
      'At first the detective calls Wanda “it.”', null, '80'],
    ['fl', 'In which book does a detective feel gravity take over, pulling him down, down, down, faster and faster?',
      'felt gravity take over, pulling us down, down, down. Faster and faster!',
      'The guide quotes this line in a lesson about gravity.', null, '92'],
    ['fl', 'In which book does someone look for a phone in a goat-proof phone aisle?',
      'goat-proof phone aisle',
      'The guide asks how the detective describes the phones he finds there.'],
    ['fl', 'In which book does the detective end the story with “And we lived happily ever after”?',
      'And we lived happily ever after.',
      'It is the book’s last line.']
  ];
  // the books whose text could not be read: no questions until their text is in hand
  var NEED = [
    ['Sea Legs', 'Jules Bakes']
  ];
  function cards() {
    return Q.map(function (r) {
      var b = BOOKS[r[0]], bk = { a: b.a, q: r[2], cx: r[3], src: b.src };
      if (!b.nv) bk.vf = 1;
      if (b.say) bk.say = b.say;
      if (r[4] || b.ch) bk.ch = r[4] || b.ch;
      if (b.ed) bk.ed = b.ed;
      if (r[5]) bk.pg = r[5];
      return { k: 'book', f: r[1], b: b.t, t: [b.t], bk: bk };
    });
  }
  window.FCBotb = { cards: cards, books: BOOKS, need: NEED, Q: Q };
})();
