// That's the Spot!: the scales. All written for Game Night.
//   write: what to name | the nose's end | the tail's end | clue=where it lies (0 to 100), the computer players' clues
//   draw:  what to draw | the nose's end | the tail's end
//   things: the last round puts any two of these at the ends of the dog
//   botDraw, botMash: what the computer players know how to draw (doodles.js): [doodle, what, nose, tail] and [doodle, nose, tail]
(function (root) {
  'use strict';
  var W = `
Name a smell|Heavenly|Run!|Warm bread=5|A new book=22|A library sock=55|Wet dog in a hot car=80|The fridge after vacation=97
Name a food|Baby food|Eats you back|Applesauce=3|Plain noodles=14|A taco with “medium” sauce=48|Ghost pepper wings=88|Live lobster, angry=96
Name a pet|Cuddly|Call the police|A sleepy bunny=4|A cat, on its terms=33|A parrot that knows things=52|A goose=74|A tiger named Princess=96
Write a text from your mom|Sweet|You’re in trouble|Love you, eat something=5|Call me when you can=38|Who left this here?=64|We need to talk=86|Your full name, nothing else=99
Name a job|A nap|Pure chaos|Mattress tester=3|Librarian=18|Bus driver=52|Kindergarten teacher=80|Rodeo clown=96
Name a sport|Snoozy|Terrifying|Chess, seated=5|Golf=16|Tennis=42|Hockey=70|Wingsuit flying=98
Name a present|Best ever|Give it back|A puppy with a bow=3|Concert tickets=15|A nice candle=45|Socks, again=70|A used toothbrush=99
Name a place to sleep|Cloud nine|My poor back|A fancy hotel bed=4|Grandma’s couch=30|A tent on a slope=68|An airport chair=84|A pile of forks=99
Name something in a haunted house|Not scary|Never sleeping again|A dusty lamp=7|A squeaky stair=30|A portrait that watches you=64|A rocking chair, rocking=80|A doll that says your name=97
Name an excuse for being late|Believable|Come on|Traffic=6|I overslept=15|My shoes disagreed=70|A bear took my turn=85|Time isn’t real=96
Name a superpower|Useless|Unstoppable|Smelling the color beige=3|Very fast blinking=12|Talking to pigeons=36|Turning invisible=76|Stopping time=97
Name a noise|Soothing|Make it stop|Gentle rain=4|A cat purring=9|A ticking clock=40|A car alarm=84|Forks on a plate, forever=97
Name a hat|Sensible|Look at me!|A wool beanie=6|A baseball cap=14|A cowboy hat=50|A top hat with a bird in it=88|A hat on fire, on purpose=99
Name a vacation|Relaxing|I need a vacation from it|A quiet beach=4|A cabin by a lake=14|A city bus tour=46|Camping with toddlers=84|A theme park on spring break=92
Name something a toddler says|Aww|Uh-oh|I love you, Moon=4|One more story=20|Why?=46|I fixed your phone=84|Guess what’s in the toilet=97
Name a car|Grandma approves|Midlife crisis|A beige sedan=4|A minivan=12|A nice pickup=40|A convertible=78|A purple car with flames=98
Name a vegetable|Dessert, basically|Punishment|Sweet corn=8|Carrots=24|Broccoli=52|Brussels sprouts=72|Boiled okra=94
Name a chore|Kind of fun|The absolute worst|Watering plants=8|Folding warm towels=20|Dishes=52|Scooping the litter box=84|Cleaning the gutters in the rain=95
Name a movie title|Baby’s first movie|Hide the kids|The Sleepy Duck=3|Pirate Summer Camp=26|The Last Train Home=54|It Knows My Name=88|Dentist of the Dead=97
Name a way to say hello|Whisper|Whole block heard it|A tiny nod=3|Hey, you=24|HI, NEIGHBOR!=66|An air horn=93|A marching band=99
Name a thing you’d find in a pocket|Normal|I have questions|Keys=3|Gum wrapper=9|A tiny spoon=48|One live frog=88|Someone else’s pocket=99
Name a dance move|Barely moving|Call an ambulance|A slow nod=3|The two-step=22|The sprinkler=50|The worm, on gravel=88|A backflip off the couch=97
Name an animal by its speed|Did it move?|Whoosh!|A sea sponge=1|A snail=5|A cow with plans=38|A horse=76|A cheetah late for work=98
Name something cold|Refreshing|I can’t feel my face|A glass of lemonade=8|The other side of the pillow=14|A swimming pool in May=54|A snowball down your shirt=80|A polar bear’s basement=97
Name something you’d say to a crying friend|So helpful|Making it worse|I’m here for you=3|Want some soup?=20|It could be raining=58|I never liked them anyway=70|Can I have your fries?=93
Name a drink|Good for you|Pure sugar|Water, room temperature=1|Carrot juice=14|Orange juice=36|Cherry soda=80|Melted ice cream with syrup=98
Name a costume|Two minutes|Two months|A bedsheet ghost=3|A cat with drawn whiskers=12|A robot made of boxes=44|A dragon that breathes smoke=88|A working lighthouse=98
Name a bug|Adorable|Burn the house down|A ladybug=4|A firefly=9|A moth in your sweater=44|A cockroach with wings=92|A spider with a purse=80
Name a thing to spend money on|Smart|What were you thinking?|A savings bond=3|A good raincoat=14|A second air fryer=56|A gold-plated spoon=84|A solid ice car=99
Name a way to travel|Slow and steady|Hold on to your hat|A canoe=8|A bicycle=26|A train=52|A race car=86|Shot out of a cannon=98
Name a breakfast|Healthy|It’s just candy|Plain oatmeal=3|Eggs and toast=22|Pancakes=56|A donut the size of a hat=86|Frosting, with a spoon=98
Name a thing people collect|Classy|Concerning|Stamps=8|Vinyl records=16|Garden gnomes=52|Toenails=98|Dolls with no eyes=92
Name a ride|For babies|I want my mom|The teacups, off=4|A carousel=10|Bumper cars=42|A wooden roller coaster=74|A drop tower over sharks=99
Name something in space|Tiny|Enormous|A lost screw=2|An astronaut’s sandwich=6|The Moon=36|Jupiter=70|The whole Milky Way=97
Name a thing you’d whisper|Boring|Huge secret|It’s Tuesday=3|I like your shoes=14|I ate the last cookie=50|I’m not really from Ohio=82|I know where the king is buried=97
Name something old|Yesterday|Dinosaurs knew it|Last night’s pizza=3|A flip phone=24|Grandpa’s recliner=36|A castle=68|A fossil=97
Name a weather report|Picnic!|Get in the basement|Sunny with a breeze=3|A few clouds=16|Drizzle all day=44|Hail like golf balls=84|Raining cows=99
Name a thing to do on a Friday night|Bed by eight|Legendary|Early bath and a puzzle=4|Movie on the couch=24|Bowling with friends=50|Karaoke till two=82|Accidentally joining a circus=99
Name a teacher|Everyone’s favorite|Please, no more homework|Extra recess every day=3|Tells great stories=14|Checks for gum=52|Quiz every Monday=80|Assigns homework on birthdays=96
Name a sound a car makes|Brand new|Falling apart|A quiet hum=4|A little squeak=30|Clunk, but only on turns=62|Bang, then silence=88|The door fell off, politely=97
Name something sticky|Barely|Stuck forever|A Post-it, day three=8|A peeled orange=28|Pancake syrup=60|Gum in your hair=84|Superglue handshake=99
Name a birthday party|Tasteful|Neighbors complained|Tea for four=5|Cake at the park=22|Bouncy castle=58|Two bouncy castles, racing=80|Fireworks and a llama=96
Name something you’d wear to a wedding|Perfect|Asked to leave|A nice suit=4|A flowery dress=8|Jeans, but the good ones=50|A bathrobe=88|A bigger wedding dress=98
Name a thing a pirate says|Polite|Walk the plank!|After you, matey=6|Lovely ship, this=16|Arrr=50|Hand over the biscuits=72|Feed him to the squid=96
Name a door|Come on in|Do not enter|A bakery door=4|The neighbor’s screen door=22|A door marked “Staff”=54|A bank vault=86|A door with claw marks inside=97
Name something you’d do for a hundred dollars|Easy money|No way|Take a nap=2|Eat a pickle=12|Sing at the grocery store=48|Hold a tarantula=78|Lick the subway=98
Name a magic trick|A toddler could do it|How?!|Got your nose=3|Pick a card=22|Rabbit from a hat=50|Sawing a man in half=78|Making Nebraska disappear=99
Name a thing with teeth|Harmless|Do not touch|A comb=2|A zipper=8|A hamster=30|An alligator=92|A very hungry shark=97
Name a time to wake up|Luxury|Cruel|Noon, by choice=3|Nine-thirty=16|Seven=44|Five, for the gym=80|Three, for a goose=97
Name a hairdo|Office friendly|How is it standing up?|A neat side part=4|A ponytail=10|A big curly perm=52|A foot-tall mohawk=88|A birdhouse, occupied=98
Name something to bring camping|Essential|Why did you bring that?|A tent=1|A flashlight=5|Folding chairs=26|A waffle iron=76|A grand piano=99
Name a thing to put on a hot dog|Classic|Arrest that person|Mustard=2|Sauerkraut=18|Coleslaw=34|Peanut butter=74|Toothpaste=99
Name something you’d hear at the dentist|Phew|Oh no|No cavities!=2|Rinse, please=22|You’ll feel a pinch=62|Hmm, that’s new=82|Hand me the big one=95
Name a gift for a teacher|Thoughtful|They’re moving schools|A handwritten note=4|An apple=16|Mug number forty=46|A framed photo of you=72|A live rooster=97
Name something that floats|Barely|To the moon|A bar of soap=12|A rubber duck=20|A soap bubble=60|A birthday balloon=74|A hot air balloon with no rope=95
Name a snack|Tiny nibble|That’s a meal|One raisin=2|A cracker=8|A bag of popcorn=40|Nachos, extra everything=80|A whole rotisserie chicken=97
Name a thing you’d say to a robot|Friendly|It’ll remember this|Thank you, toaster=5|Turn left, please=28|You missed a spot=58|I could do your job=82|I’m pulling the plug, Gary=98
Name a pillow|Hug me|Ow|Goose feather, extra fluffy=3|A folded sweatshirt=32|A backpack=60|A loaf of old bread=76|A brick with a smile on it=98
Name something you’d find under the couch|Expected|Call someone|A quarter=3|Popcorn=8|A birthday card from 2009=46|A second, smaller couch=84|A man named Phil=99
Name a way to ask for a raise|Professional|Security!|A meeting and a plan=4|A nice email=12|Leaving the calculator on the boss’s desk=48|A song and dance=78|From the ceiling, on a rope=97
Name an ice cream flavor|Plain|Wild|Vanilla=1|Strawberry=12|Rocky road=42|Birthday cake with pop rocks=78|Pickle and lightning=98
Name something round|Tiny|Gigantic|A poppy seed=1|A marble=6|A basketball=30|A Ferris wheel=66|The sun=99
Name a thing your phone does|Helpful|I hate it here|Finds the way home=4|Reminds you about lunch=14|Updates at midnight=52|Dies at nine percent=84|Calls your ex, by itself=98
Name a doorbell sound|Pleasant|Moving out|A soft chime=4|Ding-dong=12|A buzzer=48|A barking dog, recorded=66|A full pipe organ=92
Name a thing a cat does|Angelic|Pure evil|Sleeps on your lap=4|Purrs at dawn=20|Stares at nothing=50|Pushes a glass off the table=84|Judges you, then sneezes in your soup=94
Name a puddle|Hop over it|Bring a boat|A spilled teaspoon=2|A sidewalk puddle=22|A whole parking space=50|A flooded street=82|Lake Michigan=99
Name something said at Thanksgiving|Grateful|Dinner is over|I’m thankful for you all=3|Pass the rolls=18|Who made the lumpy ones?=56|So, when’s the wedding?=78|I’m selling the lake house=95
Name a way to open a jar|Gently|With violence|A little twist=3|Hot water on the lid=18|A rubber glove and a grunt=46|Banging it on the counter=74|A bulldozer=99
Name a thing with wheels|Slow|Speeding ticket|A shopping cart=14|A tricycle=10|A school bus=46|A motorcycle=82|A rocket sled=99
Name a joke you’d tell|Tell it at church|Grounded|Why did the duck smile?=5|A good knock-knock=14|The one about the farmer=58|The one with the burp in it=70|The one Uncle Ray tells=95
Name something you can balance on|Easy|Hospital|A sidewalk=2|A curb=12|A log over a creek=48|A beach ball=76|A flagpole, in wind=98
Name something on a farm|Quiet|Loud|A fence post=1|A pumpkin=3|A few chickens=50|A tractor=78|A rooster with a grudge=96
Name a thing that’s hard to draw|A stick figure can do it|Art school|A circle=5|A house=16|A bicycle=62|A horse=78|Two hands shaking hands=96
Name something you’d do with a giant spoon|Practical|Unhinged|Stir a big soup=6|Dig a garden=24|Row a boat=52|Fight a goose=80|Marry it=99
Name a review for a hotel|Five stars|One star|I live here now=3|Lovely pillows=12|The pool was shut=54|The bed was a different bed’s bones=86|I was the breakfast=98
Name a puppet|Charming|It moved by itself|A sock with buttons=6|A felt frog=10|A wooden clown=62|One with real teeth=90|The one in the attic, smiling=97
Name something in a soup|Yum|Waiter!|Noodles=3|Carrots=8|A bay leaf you bit=48|A hair=80|A second, smaller waiter=98
Name something you’d hear from the backseat|Peaceful|Pull over right now|Snoring=4|Look, cows!=14|Are we there yet?=54|She’s on my side=68|I feel... swirly=95
Name a creature in a lake|Say hi|Sell the boat|A baby duck=3|A little turtle=8|A catfish with a mustache=44|A snapping turtle=74|A long neck, watching=95
Name a haircut request|Just a trim|Goodbye, job|Half an inch, please=3|Clean up the sides=12|Bangs, at midnight=70|A lightning bolt=78|Surprise me, Kevin=92
Name a thing you’d put on a pizza|Everyone’s happy|You eat alone|Pepperoni=3|Mushrooms=24|Pineapple=52|Gummy worms=88|Another, wetter pizza=95
Name a thing said by a pilot|Smooth flight|Kiss me goodbye|Enjoy the view=3|A few bumps ahead=38|Has anyone seen the map?=78|Does anybody here fly?=94|Oops=88
Name something you’d win at a fair|Treasure|Trash by Monday|A giant panda=10|A goldfish=40|A plastic comb=78|Half a balloon=94|A real bicycle=3
Name a way to eat spaghetti|Manners|Hose him down|Twirled on a fork=3|Cut with a knife=24|Slurped, eyes closed=54|With both hands=86|From someone’s hair=98
Name something tall|Short, really|Touches the clouds|A garden gnome=6|A mailbox=14|A giraffe on a ladder=44|The Eiffel Tower=80|Mount Everest=98
Name something you’d do in the rain|Stay dry|Swim home|Watch from the window=2|Umbrella and boots=16|Jump in one puddle=46|Forget the umbrella and dance=70|Backstroke down Main Street=96
Name a neighbor|Bakes us pies|We’re building a wall|Waters our plants=4|Waves from the porch=12|Practices drums on Sundays=70|Owns eleven roosters=90|Borrows, never returns=58
Name a wizard’s spell|Handy|Oh no, what have you done|Clean the dishes=5|Find my keys=9|Turn tea into hot chocolate=20|Make the broom angry=66|Everyone is a frog now=95
`;
  var R = `
Draw a monster|Would hug you|Would eat you
Draw a house|Cozy|Haunted
Draw a dog|Tiny|Enormous
Draw a hat|Plain|Outrageous
Draw a bug|Cute|Nightmare
Draw a boat|Unsinkable|Already sinking
Draw a hairdo|Tidy|Out of control
Draw a sandwich|A snack|Needs a crane
Draw a face|Bored|Losing its mind
Draw a cat|Skinny|Extremely fluffy
Draw a car|Slow|Blink and it’s gone
Draw a tree|Neat|Wild
Draw a bird|Graceful|Should not be flying
Draw a birthday cake|One year old|A hundred and ten
Draw a robot|Helpful|Taking over
Draw a fish|Goldfish|Sea monster
Draw a mustache|Barely there|Its own zip code
Draw a mountain|A little hill|Nobody has come back
Draw a shoe|Comfy|Impossible to walk in
Draw a nose|Dainty|Colossal
Draw a chair|A stool|A throne
Draw a snowman|Just built|Mostly puddle
Draw a sun|Pleasant|Way too hot
Draw a spider|Friendly neighbor|Move out tonight
Draw a dinosaur|Vegetarian|You’re lunch
Draw a rocket|Built by a toddler|Built by experts
Draw a smile|Polite|Alarming
Draw a cloud|Fluffy|Furious
Draw a chicken|Regular|Could beat you up
Draw a bed|For a mouse|For a giant
Draw a clown|Party fun|Under the stairs
Draw a pizza|Plain|Everything on it
Draw a king|Poor|Ridiculously rich
Draw a garden|Perfect rows|Jungle
Draw a dragon|Baby|Final boss
Draw a dancer|Shy|Nobody can stop them
Draw a wave|A ripple|Surf’s up, everybody run
Draw a pair of glasses|Reading|Rock star
Draw a tooth|Sparkling|Call the dentist
Draw a balloon|Sad and saggy|About to pop
Draw a plant|Thriving|Needs a funeral
Draw a road|Straight|I’m carsick
Draw a bridge|Safe|You go first
Draw a superhero|Beginner|Legend
Draw a baby|Angel|Tornado
Draw a kitchen|Spotless|What happened here
Draw a ghost|Lost and shy|Actually terrifying
Draw a bike|Tricycle|Stunt machine
Draw a slice of cheese|Fresh|Growing its own hair
Draw a fight|Pillow fight|Volcano fight
Draw a phone|Stone Age|From the future
Draw a snake|A noodle|A fire hose
Draw a fence|Hop over it|Keeps out giants
Draw a pig|Clean|Best mud day ever
Draw a storm|Drizzle|End of the world
Draw a sweater|Tasteful|Grandma went too far
Draw a hole|A pinhole|Goes to China
Draw a campfire|One lonely match|Call the rangers
Draw a tower|Solid|Any second now
Draw a muscle|Noodle arm|Lifts buildings
Draw a doctor|Trust them|Is that a real doctor?
Draw a ladder|Three steps|To the moon
Draw a crowd|Two people|Stadium
Draw a sleeping person|Quietly|Sprawled across everything
Draw a cup of coffee|A sip|A swimming pool
Draw a goose|Peaceful|Coming right at you
Draw a gift|Beautifully wrapped|Wrapped in the dark
Draw a cactus|Few spines|Do not hug
Draw a museum painting|Masterpiece|My nephew did it
Draw a splash|A drip|Cannonball
Draw a fancy party|Bring your own cup|Chandeliers on the chandeliers
Draw a crab|Itsy-bitsy|Eats ships
Draw a race|Very close|Not even close
Draw a map|Easy to follow|We live here now
Draw a hand|Normal|Too many fingers
Draw a train|On time|Off the rails
Draw an elephant|Calm|Saw a mouse
Draw an alien|Looks like us|Nothing like us
Draw a jump|Off a curb|Over a house
Draw a haircut|Professional|Did it himself
Draw a sneeze|Tiny achoo|Knocks down a wall
Draw a knot|A bow|Cut the shoelace
Draw a picnic|Lovely|The ants have won
Draw a wizard|First day|Has seen everything
Draw a truck|Toy|Crushes other trucks
Draw a beard|Three hairs|Birds live in it
Draw a hug|Side hug|Can’t breathe
Draw a volcano|Asleep|Having the worst day
Draw an ice cream cone|One scoop|Physics has left
Draw a turtle|Slow|Rocket-powered
`;
  var T = 'Shark|Grandma|Toaster|Banana|Giraffe|Bicycle|Snowman|Cactus|Teapot|Octopus|Pirate|Lawn mower|Penguin|Pizza|Dragon|Couch|Lighthouse|Hamster|Submarine|Birthday cake|Cowboy|Vacuum cleaner|Butterfly|School bus|Spider|Ballerina|Cheeseburger|Robot|Mermaid|Cow|Helicopter|Pineapple|Vampire|Guitar|Elephant|Roller skate|Hot dog|Wizard|Snail|Refrigerator|Owl|Cannon|Jellyfish|Clown|Umbrella|Dinosaur|Bathtub|Chicken|Rocket|Mailbox|Unicorn|Sandwich|Frog|Tractor|Ghost|Ice cream cone|Moose|Piano|Baby|Volcano|Duck|Skateboard|Mummy|Broccoli|Crab|Telephone|Knight|Sock|Whale|Alarm clock|Beaver|Castle|Peacock|Spaghetti|Astronaut|Trash can|Turtle|Hair dryer|Bee|Santa|Kangaroo|Tent|Flamingo|Truck|Alien|Mustache|Porcupine|Popcorn|King|Swing set|Bat|Lamp|Pig|Tuba|Zombie|Doughnut|Lobster|Tree|Sloth|Chainsaw|Goldfish|Football player|Rooster|Canoe|Caterpillar|Watermelon|Bear|Ladder|Queen|Pickle|Swan|Fire truck|Llama|Shoe|Bigfoot|Hot air balloon|Cupcake|Rhino|Washing machine|Skunk|Corn dog|Superhero|Wheelbarrow|Goose|Taco|Mosquito|Bagpipes|Seahorse|Gumball machine|Raccoon|Monster truck|Bowling pin|Camel|Fire hydrant|Dolphin|Blender|Troll|Pretzel|Armadillo|Drum set|Pumpkin|Hedgehog|Stapler|Cruise ship|Yeti'.split('|');
  function rows(s) { return s.trim().split('\n').map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); }); }
  var D = {
    write: rows(W).map(function (r) { return r.slice(0, 3).concat(r.slice(3).map(function (c) { var k = c.lastIndexOf('='); return [c.slice(0, k), +c.slice(k + 1)]; })); }),
    draw: rows(R), things: T,
    botDraw: [['monster', 'Draw a monster', 'Would hug you', 'Would eat you'], ['house', 'Draw a house', 'Cozy', 'Haunted'], ['sandwich', 'Draw a sandwich', 'A snack', 'Needs a crane'],
      ['hair', 'Draw a hairdo', 'Tidy', 'Out of control'], ['face', 'Draw a face', 'Bored', 'Losing its mind'], ['cloud', 'Draw a cloud', 'Fluffy', 'Furious'], ['snowman', 'Draw a snowman', 'Just built', 'Mostly puddle'],
      ['cactus', 'Draw a cactus', 'Few spines', 'Do not hug'], ['cake', 'Draw a birthday cake', 'One year old', 'A hundred and ten'], ['tower', 'Draw a tower', 'Solid', 'Any second now'], ['spider', 'Draw a spider', 'Friendly neighbor', 'Move out tonight'], ['fish', 'Draw a fish', 'Goldfish', 'Sea monster']],
    botMash: [['catpot', 'Cat', 'Teapot'], ['snowcactus', 'Snowman', 'Cactus'], ['fishbike', 'Fish', 'Bicycle'], ['robohouse', 'Robot', 'House'], ['duckboat', 'Duck', 'Pirate ship'], ['bugbus', 'Caterpillar', 'School bus'], ['owlclock', 'Owl', 'Alarm clock'], ['spiderlamp', 'Spider', 'Lamp']]
  };
  if (typeof module === 'object' && module.exports) module.exports = D; else root.SPOT_DATA = D;
})(typeof self !== 'undefined' ? self : this);
