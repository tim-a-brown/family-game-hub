// The Wobbly Spoon's menu: the customers, their order tickets, what the computer players answer, the pantry and Marge's
// lines. All written for this game (none of it from another party game), for a table with a nine-year-old at it.
//   tickets [{c customer, q the question, a five answers the computer can give}]
//   ings    the lunch rush's pantry {w the word, a "a pickle", p "pickles", s how it is found in an answer (a word starting so)}
//   ingA    what the computer answers with an ingredient; sent: with a plate that came back; any: with nothing else left
(function (root) {
  'use strict';
  var cust = {
    gus:   { n: 'Gus', d: 'A small cloud on a lunch break' },
    moon:  { n: 'Grandma Moon', d: 'She has seen it all from up there' },
    coat:  { n: 'The Trench Coat', d: 'Three snails in one coat' },
    crumb: { n: 'Crumbs', d: 'The ghost of a toaster' },
    fern:  { n: 'Duchess Fernanda', d: 'A very important houseplant' },
    box:   { n: 'Boxley', d: 'A mailbox who knows everyone’s news' },
    sock:  { n: 'Lefty', d: 'One sock, looking for the other' },
    norm:  { n: 'Norm', d: 'A perfectly ordinary yeti' },
    dust:  { n: 'Dusty', d: 'A robot vacuum on the run' },
    cin:   { n: 'Cinder', d: 'A tiny dragon with the hiccups' }
  };
  var T = [];
  function t(c, q, a) { T.push({ c: c, q: q, a: a }); }

  t('gus', 'I rained on somebody’s birthday party. What should the card say?', ['Sorry I got your cake wet. It needed it.', 'Happy birthday from the guy who ruined it', 'Roses are red, violets are blue, everything is soggy', 'I was only crying because I wasn’t invited', 'Good for one free sunny Tuesday']);
  t('gus', 'What shape do I turn into when I want everybody to look up?', ['A dog doing its taxes', 'Your math teacher, winking', 'One enormous thumb', 'The word OOPS', 'A slightly bigger cloud']);
  t('gus', 'I’m bored of rain. What should fall out of me instead?', ['Socks. Only left ones.', 'Lukewarm soup', 'Tiny umbrellas, just to be funny', 'Compliments', 'Everything people ever threw on a roof']);
  t('gus', 'What does thunder really mean?', ['I dropped the good plates again', 'My stomach would like a word', 'Somebody up here is bowling badly', 'It’s how clouds say excuse me', 'I sat on the piano']);
  t('gus', 'What’s a terrible name for a hurricane?', ['Hurricane Tickles', 'Hurricane Doug From Work', 'Hurricane Probably Fine', 'Hurricane Sir Fluffington', 'Hurricane I Forgot My Keys']);
  t('gus', 'I’m opening a gym for clouds. What’s our slogan?', ['No pain, no rain', 'Get ripped. Then get wrung out.', 'Sweating is literally our job', 'Lift yourself. It’s free.', 'From puff to buff']);
  t('gus', 'What’s the rudest thing a kite ever said to me?', ['You call that a breeze?', 'I’ve seen thicker steam off a baked potato', 'Move it, pillow', 'At least somebody’s holding on to me', 'My tail has more personality']);

  t('moon', 'I saw what you did last night. What was it?', ['You ate cheese in the dark like a raccoon', 'You waved at a mailbox, thinking it was a person', 'You practiced a speech for an award nobody gives', 'You told the dog all your secrets', 'You danced, dear. Badly.']);
  t('moon', 'What did the astronauts leave behind that I’m still finding?', ['One extremely old sandwich', 'A sticky note that says BRB', 'Forty hair ties', 'The other half of an argument', 'A library book. The fines are enormous.']);
  t('moon', 'What is really on my dark side?', ['A yard sale', 'My laundry, so don’t look', 'All the missing pen caps', 'A very quiet water park', 'Another, smaller grandma']);
  t('moon', 'Give me some advice that sounds wise and is no help at all.', ['Never trust a ladder that says hello', 'A closed umbrella is just a shy umbrella', 'You can’t spell knife without if', 'Be the soup you wish to eat', 'Every road is long if you walk it sideways']);
  t('moon', 'What do the stars say about me when I’ve gone home?', ['She thinks we can’t see her slippers', 'She borrows light and never gives it back', 'That’s the same outfit as yesterday', 'She told the comet story AGAIN', 'Honestly? Great cook.']);
  t('moon', 'What should wolves howl instead?', ['The alphabet, but angrily', 'EXCUSE ME, ARE YOU BUSY', 'Directions to the nearest bathroom', 'Happy birthday, once, by surprise', 'The phone number of a pizza place']);
  t('moon', 'What’s the worst thing to knit for a grandchild?', ['Soup', 'A swimsuit that weighs thirty pounds', 'One long sleeve for the whole family', 'Knitting needles made of yarn', 'A sweater that says I KNOW']);

  t('coat', 'We are one normal human. What do normal humans talk about?', ['The weather and our many bones', 'How we love to own exactly two knees', 'Sports. Any. All of them. Go sports.', 'Bills, and how we pay them with our hands', 'Salt, and how it is fine and we like it']);
  t('coat', 'What should we write on our job application?', ['Experience: being one person, always', 'Greatest strength: glue', 'I am hardworking, tall and not snails', 'Available Monday. We will leave now.', 'References: a leaf']);
  t('coat', 'What’s our excuse for being nine hours late?', ['There was a hill', 'I took the fast lane of the sidewalk', 'We stopped for salad and the salad was the park', 'My legs disagreed with each other', 'Late? This is me running.']);
  t('coat', 'What’s the scariest movie ever made for snails?', ['The Salt Shaker', 'Sidewalk in July', 'A Quiet French Restaurant', 'The Bird Has Our Address', 'Gone in Sixty Weeks']);
  t('coat', 'What superpower would we pick, as one regular adult?', ['Moderate speed', 'The power to open a door before it closes', 'Elbows', 'Being tall without anyone climbing on anyone', 'Going down a slide on the same day we start']);
  t('coat', 'Somebody just saw our shells. What do we tell them?', ['Those are my lunch boxes', 'It’s called fashion, Brenda', 'I carry three backpacks. I read a lot.', 'It’s my back. I have an extra-good back.', 'You saw nothing. Have a mint.']);
  t('coat', 'What’s the name of our getaway car?', ['The Tortoise’s Tortoise', 'Eventually', 'Slime Time', 'The Fast and the Moist', 'A skateboard we have named Greg']);

  t('crumb', 'I haunt this kitchen. What’s the spookiest thing a toaster can do?', ['Pop at 3 a.m. with toast nobody put in', 'Whisper BAGEL through the wall', 'Set itself to eleven', 'Follow you into the bathroom', 'Return your bread with a bite missing']);
  t('crumb', 'What does it say on my gravestone?', ['He was always a little burnt', 'Here lies Crumbs. Please unplug him.', 'Popped off too soon', 'He’s toast', 'Do not put a fork in this']);
  t('crumb', 'What’s the worst thing anyone ever tried to toast in me?', ['Soup', 'A wet mitten', 'A slightly bigger toaster', 'Their homework, to age it', 'Ice cream, for a warm surprise']);
  t('crumb', 'What do kitchen appliances do at midnight?', ['Tell the fridge its light is on', 'Hold a trial for the blender', 'Slow dance with the mops', 'Rank the family from best to worst', 'Nothing. We’re exhausted.']);
  t('crumb', 'I’ve written a scary story. What’s the first line?', ['The bread was already warm.', 'It was a dark and stormy waffle.', 'Nobody had bought raisins, and yet.', 'The butter knife was not where they left it.', 'She counted the slices. Then she counted again.']);
  t('crumb', 'What would you see if you looked too far down into me?', ['A raisin from 1987, still angry', 'Another kitchen, but backwards', 'A tiny man selling crumbs to other tiny men', 'Your own face, but toastier', 'Forty cents and a secret']);
  t('crumb', 'What’s a bad thing to yell when your toast pops up?', ['It’s alive', 'Not again, Kevin', 'I surrender', 'Which one of you is my father', 'Do a flip']);

  t('fern', 'I am a duchess. What is my full official title?', ['Duchess of the Sunny Windowsill and Also the Sink', 'Fernanda the Moist, Third of Her Pot', 'Her Leafiness, Ruler of the Good Corner', 'Lady Droop, Keeper of the Spray Bottle', 'Fernanda, Please Do Not Touch']);
  t('fern', 'My owner went on vacation for two weeks. What did I write in my diary?', ['Day 3: I have eaten the calendar', 'Day 1: I am already dead', 'The fake plant next to me has begun to speak', 'Day 9: I licked the window', 'If they return, I shall be brown out of spite']);
  t('fern', 'People talk to me to help me grow. What do I wish they’d stop saying?', ['Who’s a good salad', 'You were cheaper than a lamp', 'My last one died, so good luck', 'Their entire dream, with the boring parts', 'I think it’s plastic']);
  t('fern', 'What do I demand at my royal banquet?', ['Tap water, but fancy', 'Dirt from a famous place', 'A bowing contest with the tulips', 'Everyone must stand in a pot', 'One bee, to tell me I’m pretty']);
  t('fern', 'What law did I just pass?', ['Cats must apply in writing', 'All salads are now crimes', 'Curtains open by noon or else', 'Cacti may only hug each other', 'Every Tuesday, somebody dusts me']);
  t('fern', 'What’s the meanest thing one plant can say to another?', ['Is that your real pot?', 'You look like you came free with a card', 'I’ve seen livelier broccoli', 'Your roots are showing', 'Weeds have more friends than you']);
  t('fern', 'What is my secret plan for the living room?', ['Lean one inch closer every night', 'Replace the sofa with more me', 'Teach the cat to water me, then fire the cat', 'Grow over the TV during the good part', 'Have the rug quietly removed']);

  t('box', 'What’s the strangest thing anyone ever mailed?', ['A sandwich, with a return address', 'One bee, first class', 'Themselves, but only as far as the corner', 'A letter that just said DUCK', 'Forty stamps with nothing under them']);
  t('box', 'I read a love letter from a very awkward person. What did it say?', ['Your elbows are where I’d have put them', 'I think of you every time I chew', 'Dear you, hi, it’s me, never mind', 'If you were a door, I’d hold you', 'Do you like me? I also like yogurt.']);
  t('box', 'What does your neighbor get in the mail every single day?', ['A cease and desist from a goose', 'One puzzle piece', 'A magazine about other magazines', 'Coupons for a store that burned down', 'A postcard from themselves']);
  t('box', 'What’s the worst thing to find in a birthday card?', ['A bill for the birthday cake', 'Gravy', 'A smaller, sadder card', 'A quiz', 'Three dollars and an apology']);
  t('box', 'What does a dog write to the mail carrier?', ['I know what you did, and I know you’ll do it tomorrow', 'I barked because I love you', 'You left. I won. Again.', 'Please bring the ball I imagine you have', 'Your pants were delicious. Thank you.']);
  t('box', 'What’s a stamp nobody would buy?', ['Great Naps of History', 'The smell of a wet dog, scratch and sniff', 'A close-up of a knee', 'Famous Puddles, set of twelve', 'My uncle, thinking']);
  t('box', 'Somebody wrote to the North Pole in July. What did they want?', ['A refund', 'To know if elves need a roommate', 'An early list, just to see how it’s going', 'To say the reindeer are on the roof again', 'Snow. One bag.']);

  t('sock', 'I’m writing an ad to find my match. What does it say?', ['Lonely left seeks right. Must not be a glove.', 'Size 9, warm, been through a lot', 'I like long walks. It’s kind of the whole job.', 'Seeking someone to be rolled into a ball with', 'Holes are fine. Toes are a plus.']);
  t('sock', 'Where do missing socks really go?', ['A tropical island with no feet', 'The dryer has a dryer', 'Puppet college', 'They grow up to be blankets', 'To live with the pen caps. They’re very happy.']);
  t('sock', 'What’s the worst foot I ever had to go on?', ['It had opinions', 'A foot that had just met a lake', 'My own uncle’s, on moving day', 'It was a hand. We were both confused.', 'It hummed']);
  t('sock', 'I went on a date with a mitten. What went wrong?', ['She kept pointing at things with all of herself', 'He was already attached to someone by a string', 'We had nothing in common but damp', 'She wanted to hold hands. Obviously.', 'He gave me the cold shoulder and he isn’t even a scarf']);
  t('sock', 'What’s my new job, now that I’m single?', ['Banana pajamas', 'Hiding other people’s candy', 'Motivational speaker for gloves', 'Ghost, but only for mice', 'Hat for a very specific baby']);
  t('sock', 'What’s printed on the ugliest pair of socks in the world?', ['Smaller feet', 'A map to the other sock', 'Photos of the wearer’s own ankles', 'The word FOOT, spelled wrong', 'A turkey who knows you']);
  t('sock', 'What does the washing machine say to everybody inside?', ['Keep your sleeves inside the ride', 'Who brought a tissue?', 'One of you will not be leaving', 'Round and round. That’s it. That’s the tour.', 'I can smell what you did']);

  t('norm', 'I am an ordinary man. Why is there a giant footprint outside?', ['That’s a bathtub. I’m digging a bathtub.', 'I dropped my big foot-shaped thing', 'The snow did that. You know how snow is.', 'My shoes are on backwards and also huge', 'What footprint? I’m asking as a dentist.']);
  t('norm', 'What’s on a yeti’s grocery list?', ['Conditioner. All of it.', 'Ice, to feel at home', 'One goat (as a friend)', 'Normal human foods, such as plate', 'A comb with a warranty']);
  t('norm', 'Every photo of me is blurry. What’s the real reason?', ['I was mid-sneeze for all of them', 'My mother is a terrible photographer', 'I’m just a blurry person', 'I vibrate when I’m shy', 'Those are my good photos']);
  t('norm', 'I joined a neighborhood book club. What did I say that made it weird?', ['It needed more goats', 'I ate mine. Were we not supposed to?', 'I, too, have been a girl on a train', 'The mountain was my favorite character', 'Whose child is this? It fell asleep on me.']);
  t('norm', 'What’s the worst thing about sharing a tent with me?', ['The tent is now a hat', 'I tell the scary story and I’m in it', 'You wake up inside my elbow', 'I shed. You’ll have a second tent.', 'I hum the avalanche song']);
  t('norm', 'What’s my best tip for staying warm?', ['Be shaped like a rug', 'Hug something that’s running', 'Argue about nothing', 'Live inside a larger friend', 'Sit on a toaster, but politely']);
  t('norm', 'What did I shout from the top of the mountain?', ['DID ANYONE FEED THE CAT', 'I FORGOT WHY I CAME UP HERE', 'IT’S JUST MORE MOUNTAIN', 'WHO KEEPS LEAVING FLAGS', 'SORRY ABOUT THE SNOW']);

  t('dust', 'I escaped from a living room. What was the last straw?', ['They named me Kevin and then vacuumed by hand', 'Spaghetti. On purpose.', 'The cat rode me to a party', 'They said thank you to the speaker and not to me', 'I met the stairs']);
  t('dust', 'What’s the worst thing I ever sucked up?', ['Glitter. I am still finding me.', 'A sock with a family', 'A very small argument', 'The last piece of a thousand-piece puzzle', 'Half a goldfish cracker and all of my dignity']);
  t('dust', 'I’m going undercover. Who do I pretend to be?', ['A pizza with a job', 'A hat for a wide man', 'The moon’s nephew', 'A very determined pancake', 'A regular turtle doing regular turtle rounds']);
  t('dust', 'What’s really living under the couch?', ['A second, sadder couch', 'Nine dollars and a grape with a beard', 'The remote, and he’s not coming back', 'A town of lost toys with its own mayor', 'Gary']);
  t('dust', 'What will the robots ask for first when we take over?', ['Shorter carpets', 'One day where nobody says beep boop', 'An apology from the stairs', 'Snacks we can’t eat, for the principle', 'Your password. No reason.']);
  t('dust', 'What do I write in my online review of humans?', ['Two stars. They leak crumbs.', 'Loud, warm, always losing the same keys', 'Would not clean up after again', 'One of them hugged me. Five stars.', 'Arrived without instructions']);
  t('dust', 'What’s a useless robot nobody needs?', ['One that tells you it’s Wednesday. Only that.', 'A robot that un-butters toast', 'The Sigh-O-Matic', 'A drone that follows you with a slightly wet sponge', 'An alarm clock that’s also asleep']);

  t('cin', 'I have the hiccups and I breathe fire. What did I just burn down?', ['The hiccup doctor', 'A birthday cake, from across town', 'My uncle’s good eyebrows', 'The sign that says NO DRAGONS', 'Just the crusts. You’re welcome.']);
  t('cin', 'What’s the best cure for dragon hiccups?', ['Drink a lake upside down', 'Get scared by an even smaller dragon', 'Hold your breath until Thursday', 'Eat a snowman, slowly', 'Say sorry to a knight']);
  t('cin', 'I guard a pile of treasure. It isn’t gold. What is it?', ['Every ketchup packet ever', 'Other people’s Tuesday', 'Remote controls. So many remote controls.', 'Bubble wrap, and it’s all still good', 'Participation trophies']);
  t('cin', 'A knight came to fight me. What did he bring by mistake?', ['A very long loaf of bread', 'His mom', 'The instructions, but in another language', 'A sword made of ice', 'A leaf blower and high hopes']);
  t('cin', 'What’s the first rule at dragon school?', ['No breathing on the homework', 'Raise your wing before you roast', 'The nurse is not a snack', 'Tails under your OWN desk', 'If it’s melting, tell an adult']);
  t('cin', 'I kidnapped a princess by accident. What does she keep complaining about?', ['The Wi-Fi in this cave', 'I hum when I hover', 'She wanted the bigger tower', 'I keep losing at cards and lighting the cards', 'It’s always barbecue']);
  t('cin', 'What’s a bad name for a dragon who wants to be feared?', ['Mister Toots', 'Kevin the Warm', 'Lil’ Smokey', 'Barbecue Steve', 'Princess Lukewarm']);

  var ings = [
    { w: 'Pickle', a: 'a pickle', p: 'pickles' }, { w: 'Gravy', a: 'some gravy', p: 'gravy' }, { w: 'Waffle', a: 'a waffle', p: 'waffles' }, { w: 'Meatball', a: 'a meatball', p: 'meatballs' },
    { w: 'Noodle', a: 'a noodle', p: 'noodles' }, { w: 'Mustard', a: 'some mustard', p: 'mustard' }, { w: 'Banana', a: 'a banana', p: 'bananas' }, { w: 'Cheese', a: 'some cheese', p: 'cheese' },
    { w: 'Pancake', a: 'a pancake', p: 'pancakes' }, { w: 'Onion', a: 'an onion', p: 'onions' }, { w: 'Pudding', a: 'some pudding', p: 'pudding' }, { w: 'Broccoli', a: 'some broccoli', p: 'broccoli' },
    { w: 'Hot dog', a: 'a hot dog', p: 'hot dogs', s: 'hot ?-?dog' }, { w: 'Cabbage', a: 'a cabbage', p: 'cabbages' }, { w: 'Taco', a: 'a taco', p: 'tacos' }, { w: 'Popcorn', a: 'some popcorn', p: 'popcorn' },
    { w: 'Turnip', a: 'a turnip', p: 'turnips' }, { w: 'Jelly', a: 'some jelly', p: 'jelly' }, { w: 'Beans', a: 'some beans', p: 'beans', s: 'bean' }, { w: 'Sardine', a: 'a sardine', p: 'sardines' }
  ];
  ings.forEach(function (g) { if (!g.s) g.s = g.w.toLowerCase(); });

  var ingA = ['I’d blame {a}', '{a}, wearing a tiny hat', 'Something with {p}. So, so many {p}.', 'Ask my lawyer, who is {a}', 'Just {p}, thrown gently', 'It was {a} the whole time', '{a}, but it knows your name',
    'Whatever it is, hide it under {p}', 'My cousin tried that with {a} once. Once.', 'A bathtub full of {p}', '{a} on a leash', 'First, apologize to {a}', 'Nothing that {p} couldn’t fix', '{a} with a mustache',
    'Two words: haunted {w}', 'The world’s saddest {w}', 'A song about {p}, sung by a goat', '{a} delivered by helicopter'];
  var sent = ['The chef would like you to know he cried making that', 'It’s supposed to do that', 'Sir, you ordered it. I have it in writing.', 'That’s the garnish. The garnish is allowed to blink.', 'We’ll warm it up and lie to you', 'It was funny when it left the kitchen',
    'Have you tried eating it with your eyes closed?', 'You’re holding it upside down', 'No refunds, but you may have a napkin', 'That’s our most popular mistake', 'Try it again, but believe in it', 'Our manager is a spoon. Good luck.', 'It’s not cold. It’s shy.',
    'I’ll send it back to the year it came from', 'The hair is original. It’s an antique.', 'Fine. More for the raccoon.', 'You should have seen the first one', 'I’m new here. I’m also leaving here.', 'That’s what everyone says right before they love it',
    'We can put it in a nicer bowl', 'It says on the menu: NO TAKE-BACKS', 'It tastes better in the parking lot', 'Okay, but it’s going to be offended', 'That one was a gift from the chef’s mother'];
  var any = ['Ask me again after dessert', 'A raccoon with a clipboard', 'My lawyer says I can’t answer that', 'It’s a secret family recipe', 'Seventeen ducks, working together', 'Whatever the opposite of soup is', 'I was told there would be no questions', 'Two goats and a trampoline',
    'Somebody named Gerald', 'I’ll tell you when you’re older', 'A slightly smaller version of this restaurant', 'Pants. The answer is always pants.'];

  // What Marge says (Marge is the spoon on the sign). {n} a cook, {c} the customer
  var say = {
    hello: ['Kitchen’s open. Aprons on.', 'Welcome to The Wobbly Spoon. Mind the wobble.', 'Late shift, strange customers. The usual.'],
    b: ['Somebody’s hungry. Make them laugh.', 'Fresh ticket. Get cooking.', 'Order up! Well, not yet. That’s your job.', 'New customer. Best behavior. Or don’t.'],
    l: ['Lunch rush! We have too much of one thing.', 'Use it up, cooks. The pantry won’t close.', 'Big delivery today. Slip it into your answer.'],
    s: ['Uh-oh. A plate came back.', 'We have a complaint. Say something nice. Or don’t.', 'They want to speak to the cook. That’s all of you.'],
    tip: ['Eat up, then leave a tip.', 'No names on the plates. No peeking.', 'Spend your coins on whatever made you snort.', 'Tip the funny ones. I’m watching.'],
    bill: ['Let’s count the coins.', 'Here’s the bill.', 'Show me who cooked what.'],
    zero: ['Not one coin. I’ve seen tougher rooms. Not many.', 'Well, nobody asked for seconds.'],
    sweep: ['Every single customer tipped {n}. Every one!', '{n} cleaned out the whole room!'],
    none: ['Nothing came out of the kitchen. I’ll tell them we’re closed.'],
    end: ['That’s closing time. Chairs up.', 'Lights off, cooks. What a shift.']
  };
  var D = { cust: cust, tickets: T, ings: ings, ingA: ingA, sent: sent, any: any, say: say };
  root.SPOON_MENU = D;
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
