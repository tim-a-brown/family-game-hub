// Weigh Off: the scales. All written for Game Night.
//   write: what to name | the 1 end | the 10 end | clue=where it lies (0 to 100), the computer players' clues
//   draw:  what to draw | the 1 end | the 10 end
//   WG, RG: the same for grown-ups, only in a show with Family friendly switched off (after the first nW and nR)
//   things: the last round puts any two of these at the ends of the scale
//   botDraw, botMash: what the computer players know how to draw (doodles.js): [doodle, what, end, end] and [doodle, end, end]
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
Name something in a clown’s suitcase|Any traveler has it|Only a clown|A toothbrush=3|Striped socks=30|A water-squirting daisy=62|Forty red noses=84|A tiny car, folded up=96
Name a shower song volume|Humming|Neighbors know the words|Lips closed, barely a note=3|A soft whistle=20|Singing the good part=48|Full voice, shampoo microphone=76|Opera with the window open=95
Name something to say after a burp|Refined|Proud of it|I beg your pardon=4|Excuse me=14|That was the chair=46|Top that=74|Thank you, thank you, encore?=93
Write a thank-you note for ugly socks|Loves them|Hates them|I’ll wear them to the gym=28|They match my whole house!=5|They are certainly socks=52|My feet asked me why=75|I’ve mailed them back=95
Name a sidewalk snack for a pigeon|Pigeon diet|Pigeon feast|One seed=3|A bread crumb=12|Half a cracker=30|A dropped French fry=58|A whole wedding cake=98
Name a sandwich|Lunchbox classic|Dare food|Turkey and cheese=4|Tuna with potato chips=30|Peanut butter and pickle=55|Sardines and jelly=80|Hot sauce on hot sauce=94
Name a noise from next door|Quiet neighbor|Neighbor has a hobby|A page turning, maybe=3|Muffled TV=22|Somebody practicing scales=48|Furniture moving at midnight=70|A live rodeo=96
Name a candle scent|Buy ten|Blow it out|Vanilla sugar=4|Fresh pine=16|Rainy sidewalk=44|Gym bag=88|Hot tuna morning=95
Write a text from a teenager|Chatty|One letter|Let me tell you all about it=3|I’m on my way home now=26|ok fine=66|ok=82|k=97
Name something shiny|Dull as dirt|Need sunglasses|A potato=3|A wooden spoon=16|A clean apple=48|A new bike bell=66|A disco ball at noon=97
Name a thing to say when you lose a game|Good sport|Flipped the table|Well played!=3|You got lucky, friend=32|Best of three?=46|The dice hate me=62|This game never existed=88
Name a bell|Fairy|Whole city wakes up|One on a kitten’s collar=5|A bike bell=20|The school bell=52|A ship’s bell=68|A cathedral bell, inside it=96
Name a place to leave your shoes|Very tidy|Mom is yelling|In the box they came in=3|On the shoe rack=12|Near the door, sort of=45|Middle of the stairs=77|In the dishwasher=97
Name a hobby by how loud it is|Neighbors love you|Neighbors moved|Stamp collecting=2|Bird calls=34|Woodworking=58|Learning the drums=84|Cannon restoration=97
Name a rock band|Plays at naptime|Shatters windows|The Soft Blankets=4|Three Mild Uncles=22|Electric Pickle=52|Garage Tornado=76|Screaming Bulldozer=95
Write the last line of a campfire story|Everybody hugs|Nobody sleeps|And they all had marshmallows=4|It was only the wind=20|The tent was empty=54|The scratching came from inside=76|He’s sitting in this circle=95
Name something you’d put on a pancake|Breakfast|Leave this kitchen|Butter=2|Blueberries=10|Whipped cream=28|A fried egg=48|Shrimp and ketchup=94
Write a knock on the door as a sound|Mouse|Giant|Tik=3|Tap tap=22|Knock knock=46|BAM BAM=74|The door is gone now=98
Name a part in a car from 1955|Fits right in|Time traveler!|A paper map=6|A crank window=12|A seat belt=46|A backup camera=82|A robot asking for directions=96
Name a troll’s price to cross a bridge|What a bargain|Turn around|One nickel=4|Three good riddles=30|Your left shoe=48|All your snacks, forever=74|Your house, and he moves in=95
Name a mug|Fancy tea|Garage|Thin china with a gold rim=4|Matching set of four=18|A souvenir from the lake=46|Chipped, holds pencils=70|Full of screws, still used=93
Name a bandage|Tiny scratch|Mummy|A round dot for a pinprick=3|A strip with cartoon stars=12|A big square on the knee=36|A whole leg in a cast=74|Everything but the eyes=97
Write a warning label for a trampoline|Calm advice|Terrified lawyer|Have fun!=3|One jumper at a time=22|No shoes, no forks=50|Do not aim for the roof=77|We begged them not to sell this=95
Name something a king would demand|Reasonable|Mad with power|More blankets=5|A taller chair=28|A parade for his birthday=52|His face on every cookie=77|Everyone must walk backward=95
Quote someone talking to their pillow|Good night|We need to talk|See you in dreamland=4|Fluff up, old friend=20|Why are you so hot?=52|You had one job=70|I’m seeing another pillow=92
Quote a tour guide|Knows everything|Making it all up|Built in 1788, by hand=4|That’s the original door=16|This is, um, a big one=54|Some king lived here, probably=76|A dragon was born on that bench=95
Name something to say when you break a lamp|Honest|Total fib|I broke it. I’m sorry=2|It fell while I was near it=30|The wind is strong today=60|We never had a lamp=80|The lamp wanted this=94
Name an animal by its lunch|One bite|Clears the buffet|A butterfly=3|A mouse=10|A house cat=26|A gorilla=68|A blue whale=98
Write a unicorn’s complaint|Tiny gripe|Royal tantrum|Glitter in the hay=8|Hats never fit right=30|People asking for rides=52|Being called a pointy horse=78|My rainbow is LATE=95
Name a belt|Just holds up pants|Won by wrestling|Plain brown leather=5|A braided one from Grandpa=22|One with a turquoise buckle=50|A buckle shaped like a bull=72|Gold, dinner plate in front=95
Name a reason to skip gym class|Doctor’s note|Nice try|A broken arm=3|A sore ankle=20|Forgot my shoes=48|Allergic to dodgeballs=76|My legs are on vacation=96
Name a move in a staring contest|Fair play|Cheater!|Just looking=3|A tiny smile=20|Wiggling your ears=44|Blowing on their eyes=78|Drawing eyes on your eyelids=92
Name a pair of socks|Still has the tag|Museum piece|Never been on a foot=4|Washed once=16|A little thin at the heel=48|One toe says hello=70|Mostly a memory of a sock=95
Name a surprise in a cave|Go right in|Back out slowly|A cool breeze=6|Pretty crystals=12|Old drawings of a deer=34|Forty sleeping bats=66|Something breathing. Something big=96
Name a use for one lonely sock|Clever|Put it down|A dust rag=5|A hand puppet=18|A phone case=44|A very small scarf=60|A coffee filter=96
Name a thing inside a time machine|Looks brand new|Been everywhere|Plastic still on the seat=5|Clean floor mats=14|A Roman sandal=58|Caveman crumbs=70|A dinosaur in the back seat=90
Quote a bus driver on the speaker|On schedule|Everybody off|Next stop, Maple Street=4|Please sit down back there=22|I missed a turn. Or five=60|Whose chicken is this?=74|We’re a boat now=96
Name a hiding spot|Found right away|Still in there|Behind a skinny lamp=4|Under a blanket, giggling=16|The laundry hamper=48|The attic crawl space=74|The neighbor’s attic=94
Name a food by how long it takes|Already eating it|See you tomorrow|A banana=3|Cereal=10|Grilled cheese=26|A baked potato=54|Brisket, low and slow=93
Quote a cowboy at the salon|Gentle cowboy|Rough cowboy|Lavender rinse, if y’all have it=4|A little off the sideburns=22|My horse goes here too=46|Use the big scissors=66|Just rope it and yank=94
Quote a coach at halftime|Gentle|Neck veins|Lovely effort, everyone=4|Drink some water=20|We can still do this=46|What was THAT?=74|I ate my own clipboard=96
Name an animal by its manners|Pinkies up|Raised in a barn|A swan=6|A polite old hound=20|A parrot at brunch=46|A pig at a buffet=78|A seagull near your fries=95
Name a thing a toddler puts in a purse|Useful, actually|Whose is this?|A tissue=6|Your sunglasses=22|One wet cracker=46|The TV remote=60|Somebody’s hamster=93
Write the label on a moving box|Labeled neatly|Mystery box|“Plates, kitchen, fragile”=4|“Books, heavy”=14|“Cords???”=50|“Misc. and one shoe”=70|A box that says “no”=92
Name something slippery|Good grip|Whoops!|Sandpaper=2|A wooden step=22|A wet sidewalk=50|A bar of soap=74|An eel dipped in butter=98
Name something fuzzy|Smooth as glass|Needs a haircut|A marble floor=2|A peach=32|A tennis ball=48|A bath mat=60|A sheep who skipped barber day=95
Name a thing in a giant’s kitchen|Human size|Giant size|A normal egg=5|A soup spoon you can swim in=48|A bathtub for a mug=66|A ladder to reach the salt=74|A whale in the cookie jar=97
Name a mistake at the grocery store|Oopsie|Can’t shop there now|Bought the wrong beans=5|Forgot the one thing=18|Took somebody else’s cart=48|Pulled the bottom orange=72|Drove the scooter into the melons=94
Write a line of a robot’s love poem|Very sweet|Very robot|You light up my morning=6|My heart beeps for you=52|I dream of you while charging=64|Your eyes are two eyes=80|ERROR: FEELINGS FULL=94
Name a way to use a cardboard box|Sensible|Best day ever|Ship a sweater=4|Hold old books=14|A cat bed=38|A race car=74|A spaceship with a snack hatch=94
Name a fib about your weekend|I’d believe that|Not one word|I cleaned my whole room=10|I read three books=26|I ate forty tacos=50|I taught a whale to wave=76|I was on the Moon until six=94
Name a trophy to win|Truly earned it|Everybody gets one|Fastest in the state=4|Best Chili, whole county=18|Second Place, Three-Legged Race=40|Most Improved Napper=70|You Were Here=95
Quote a tourist talking to an elf|Elf smiles|Elf quits|Love your work=4|Nice bells=16|Is this a full-size chair for you?=60|So, what do you do all July?=52|I like the store-bought toys=92
Name a hole in your clothes|Nobody can see it|All hole, no clothes|A pinprick in a sock=4|Inside a pocket=14|One big toe out=36|The knee is gone=60|Just sleeves=95
Name a way to get someone’s attention|Barely noticed|Heads turned in Ohio|A small cough=4|A wave=20|A tap on the shoulder=30|A whistle with two fingers=68|A trumpet, straight to the ear=95
Name something you’d write in wet cement|Sweet|You’ll hear about it|A little heart=5|Your initials=22|Your dog’s paw, by accident=42|Your sister’s phone number=78|I REGRET NOTHING=88
Name something you’d need for a desert island|Survival|Beach party|Fresh water=2|A fishing net=12|A hammock=48|A ukulele=68|A slushy machine and a DJ=95
Name a way to cross a creek|Dry socks|Soaked to the ears|A nice wide bridge=3|Careful hops on big rocks=25|One wobbly log=50|A rope swing, almost=78|Walking along the bottom=97
Name a sleeping bag|Toasty|Popsicle by morning|Goose down, extra thick=4|Flannel with a zipper=16|A borrowed one with a hole=52|A big bath towel=74|A mesh laundry bag=94
Name a leftover in a wizard’s fridge|Regular leftovers|Do not open|Mustard=3|Half a birthday pie=16|Milk that glows a bit=52|A jar of whispers=78|An egg that knocks back=95
Name a present to wrap|Four neat corners|Just use a bag|A book=2|A shoebox=8|A teddy bear=46|A bicycle=78|A live octopus=97
Name a sound from a marching band|One little flute|Ears are ringing|One kid with a triangle=5|A soft drum tap=18|Clarinets warming up=42|All the trombones=78|The tuba fell on the cymbals=95
Name something to wear to the beach|Ready to swim|Ready for snow|Goggles and flippers=3|Shorts and a T-shirt=22|Jeans and sneakers=48|A wool sweater=74|A full ski suit=98
Quote a grandparent on the phone|Short call|Cancel your plans|Hello? Wrong button=4|Just checking you ate=24|Let me find my glasses=48|Here’s what the doctor said=75|Let me start from 1962=96
Write a slogan for an umbrella shop|Bright side|Storm’s coming|Hello, sunshine! Just in case=6|For the odd sprinkle=24|Sooner or later, it’ll pour=52|You’ll be back, dripping=70|IT IS ALREADY TOO LATE=94
Name a prize in a cereal box|Threw it out|Bought ten more boxes|A coupon for the cereal=5|A plastic whistle=30|A sticker of a tiger=22|A decoder ring=62|A live pony, folded=95
Name a stain on a white shirt|Wipes right off|Buy a new shirt|Water=3|Lemonade=18|Grape juice=52|Spaghetti sauce=70|A whole jar of ink=95
Name a nap|A blink|Missed the holidays|Eyes shut at a red light=3|Ten minutes on the bus=18|One hour, shoes on=46|Woke up and it was dark=74|Woke up and had a beard=96
Name a reason to run|Light jog|RUN!|Nice day for it=4|The crosswalk is blinking=24|The ice cream truck is leaving=50|The dog has your homework=66|The statue just moved=94
Name something an ant would lift for fun|Ant warm-up|Ant superstar|A crumb=6|A sunflower seed=18|A whole potato chip=42|A french fry, one-handed=66|The picnic basket and the dog=96
Name a first-day-of-school outfit|Blend in|Principal took a photo|Jeans and a gray shirt=6|A new striped shirt=20|Light-up sneakers=48|A cape=74|A tuxedo with a matching lunchbox=93
Write an apology note|So sorry|Not sorry at all|It was my fault completely=4|I feel bad about the vase=26|I’m sorry you got upset=57|Sorry you own ugly vases=78|I’d break it again=97
Write the inside of a birthday card|Heartfelt|Didn’t even try|You make my whole year=4|Have a wonderful day=30|Happy birthday, you=52|From, us=78|HB=95
Name a wish for a genie|Small potatoes|Universe is nervous|A cold glass of milk=4|My sock back=10|A swimming pool=42|My own island=70|Be in charge of gravity=95
Name a field trip|Learned a lot, sadly|Told everyone at dinner|The stapler factory=5|City water department=20|A pioneer village=44|The aquarium=74|A candy factory with samples=95
Write a team name for bowling|Adorable|Terrifying|The Tiny Pins=5|The Gutter Buddies=22|The Spare Parts=48|The Lane Wreckers=73|Doom Rolls Slowly=95
Name a street to live on|Birds are singing|Don’t slow down|Honeysuckle Lane=4|Maple Court=14|Exit 9=48|Old Quarry Road=66|Doom Hollow Drive=94
Name something heavy to carry upstairs|One hand|Call ten friends|A sock=2|A full laundry basket=27|A big TV=52|A mattress in a windy stairwell=74|A piano with someone playing it=97
Name a thing people argue about|Friendly chat|Slammed doors|Is a tomato a fruit?=8|Which way is faster=36|Who left the light on=52|The thermostat=72|A board game with fake money=95
Name a thing to hear from the school nurse|Back to class|Call your parents|You’re fine, sweetie=4|Here’s an ice pack=26|Let me see that tongue again=54|How long has it been purple?=74|I’m going to need a taller bed=90
Name something people wait for|Blink and it’s here|Bring a sleeping bag|A traffic light=8|Popcorn in the microwave=22|A pizza delivery=45|Your birthday=74|The next ice age=99
Name a boat|Rubber ducky’s friend|Sinks other boats|Little Dipper=6|Sunday Drifter=20|Salty Potato=48|Wavebreaker=72|The Iron Kraken=95
Name a password|Guessed in one second|Nobody gets in|1234=2|Your dog’s name=16|Your dog’s middle name=44|Spaghetti spelled backward=70|Forty letters and a drum solo=97
Name a holiday tradition|One minute|Takes all month|Kiss a cheek at midnight=5|Hang a stocking=12|Carve a pumpkin=34|Cook the whole turkey=62|Untangle the lights=88
Name a wild animal to share a tent with|Cozy|I’ll sleep outside|A sleepy chipmunk=5|A very quiet deer=28|A family of beavers=52|A skunk with hiccups=80|A rhino who snores=95
Quote a magic mirror|Flattering|Cover it up|You’re the fairest=3|Nice teeth=16|You look a bit sleepy=46|Is that what you’re wearing?=70|I miss your sister=92
Name a chair at the kids’ table|Comfy|Medical attention|A squishy beanbag=4|A regular folding chair=40|A piano bench with a cousin=56|An upside-down bucket=74|A stack of wet phone books=93
Name an invention|The world needs it|Please stop inventing|Socks that never get lost=4|A self-stirring mug=30|An umbrella for your dog=52|Glow-in-the-dark butter=78|A hammer that screams=96
Name something at the bottom of a backpack|Fine, normal|Call the science lab|A pencil=2|Crumbs=20|A permission slip from fall=46|A banana, now black=78|A sandwich with a heartbeat=97
Name something to say at a garage sale|Polite shopper|Banned from the driveway|What a lovely lamp=4|Would you take three dollars?=32|Does it still work?=46|I’ll give you a button for it=74|How much for the garage?=88
Name something to shout in a snowball fight|Mercy|No mercy|I surrender! My mittens are wet!=5|Time out for cocoa=20|You missed me!=48|Aim for the hats!=70|BRING OUT THE BIG SHOVEL=94
Name a camp activity|Peaceful|Parents signed a form|Bird watching=5|Friendship bracelets=14|Canoeing=44|Archery, blindfolded=82|Bear tickling=97
Write a wanted poster|Small crime|Whole county is hiding|WANTED: took two mints=5|WANTED: hums off-key=16|WANTED: cow thief=55|WANTED: robbed three trains=78|WANTED: stole the sheriff=94
Write a message on a cake|Loving|Awkward|We love you, Nana=4|Happy Birthday=16|Good Try=54|Sorry About Your Fence=78|Is Your Name Todd?=88
Write an answer to “How was school?”|Tells you nothing|Tells you everything|Fine=2|Good, I guess=12|We had a sub=38|Lunch got interesting=52|Sit down, I made slides=96
Name a food by how loud it is|Silent|WHAT? WHAT?|Yogurt=2|A soft bun=8|Buttered toast=44|A crisp apple=62|Tortilla chips in a library=94
Name a jacket|Light breeze|Climbing Everest|A raincoat with no lining=12|A thin windbreaker=5|A jean jacket=30|A puffy winter coat=72|A sleeping bag with sleeves=93
Quote someone looking for their keys|Relaxed|Tearing up the floor|They’re in my other coat=6|I just had them=26|Nobody leave this room=68|Check the freezer again=77|I’ll live here now, outside=95
Name a costume for a goldfish|Subtle|Fish on Broadway|A slightly different bubble=5|A tiny bow tie=26|A pirate eye patch=48|A cape with sequins=78|Full opera gown and a fog machine=97
Name something that wakes up a teenager|Wouldn’t work|Straight out of bed|Birds singing=4|A normal alarm=16|Your third warning=36|The smell of bacon=74|The Wi-Fi went out=97
Write a slogan for a bank|Total trust|Use a mattress instead|Safe since 1890=4|We count it twice=16|We remember most of it=60|Your money, our boat=82|Finders keepers=94
Write a note left on the fridge|Loving|Somebody’s in trouble|Good luck on your test!=4|We’re out of milk=30|Who ate the good cheese?=62|I counted the cookies=80|We know. Sit down.=97
Name a font for a birthday sign|Quiet library|Fireworks|Tiny neat typing=4|Nice cursive=22|Fat bubble letters=54|Letters made of balloons=74|Letters on actual fire=95
Name something at a science fair|C-minus|The army showed up|A sick-looking bean in a cup=6|A poster about clouds=20|A baking soda volcano=42|A robot that does homework=74|A hole where the gym was=97
Name something you’d see in a parade|One man waving|Whole town came|A man with a small flag=6|Two scouts and a wagon=20|The high school band=46|A dancing horse and a big balloon=70|Confetti, elephants, a jet flyover=95
Quote a waiter|Great service|Let’s leave|Right this way, my friends=4|The pie just came out=14|We’re out of forks=54|The chef quit, so I tried=77|You’ll want to eat fast=90
Quote a bee|Busy but nice|You’ve made a mistake|After you, on the daisy=5|Mind the hive, please=20|That’s MY tulip=52|I only get to do this once=76|We are nine thousand strong=95
Write a sign for a lemonade stand|Shy|Shouting|Lemonade, if you want=4|Fresh and cold, 50 cents=26|Best on this street!=54|STOP YOUR CAR=80|DRINK IT NOW, ALL OF IT=97
Name something you’d say at a spelling bee|Confident|Oh, I’m doomed|C, A, T. Cat=5|May I hear it again?=30|Is that a real word?=58|I think there’s a Q=74|Can I phone my grandma?=92
Name a flavor of bubble gum|Tastes great|Spit it out|Strawberry=4|Cinnamon=20|Buttered toast=52|Pond=88|Old rubber boot=96
Name a chore for a dragon|Good helper|House is gone|Lighting birthday candles=5|Toasting marshmallows=14|Drying the laundry=48|Babysitting the hay barn=80|Dusting, by sneezing=94
Name a rock|Skips on a pond|Named on maps|A pebble in your shoe=4|One that fits your palm=16|One you’d sit on for lunch=46|A boulder blocking the road=72|A cliff with its own gift shop=94
Quote two kids in the next room|Innocent|Guilty!|Your turn with the blue one=4|Can I use the big scissors?=38|Quick, get a towel=64|Mom can never know=80|Is it supposed to smoke?=95
Write a pet snail’s report card|Straight A’s|See me after class|A joy, always early=5|Shares his lettuce=18|Slow to start=48|Left slime on three desks=70|Still arriving from September=88
Name a thing you’d put wheels on|Smart idea|Who did this?|A trash can=6|A heavy toolbox=14|A desk chair=22|Your bed=54|A bowl of hot chili=90
Write a letter to a mosquito|Polite|War|Excuse me, that’s my ear=8|Please go outside=22|Shoo=44|I see you on that wall=66|This swatter has your name on it=94
Name a horse in a race|Coming in last|Already finished|Maybe Later=5|Heavy Lunch=14|Mister Trots=44|Quick Biscuit=68|Blink, It’s Over=94
Name something you can make with yarn|One afternoon|Your whole winter|A bracelet=5|A bookmark=12|A scarf=40|A blanket=72|A sweater for a giraffe=95
Quote a vet|Wag, wag|Everybody hide|What a healthy girl!=3|Up on the scale, please=20|He ate how many socks?=60|Hold on to his good end=74|The snake is loose=95
Name something in a doll’s house|Cute|Lock the closet|A thimble bathtub=5|A tiny rug=14|A teeny photo of your family=54|A light that turned on alone=82|A smaller you, waving=97
Name something to yell from a mountaintop|Sensible|Avalanche|Is my hat up here?=5|Hello down there!=24|I should have packed lunch!=48|I am the king of rocks!=74|EVERYBODY SNEEZE!=97
Name a ring|Vending machine|Guarded by a dragon|A plastic spider=5|One that turns your finger green=20|Silver from the beach shop=42|Grandma’s diamond=74|One that turns you invisible=96
Name a thing you’d race down a hill|Slowpoke|Hold on!|A beanbag chair=6|A watermelon=34|A cardboard box=46|A sled=74|A bathtub on greased skis=96
Quote someone talking to a fern|Encouraging|Rude|Look at you grow!=3|I brought you some sun=14|You’re a bit droopy today=46|The cactus is doing better=72|You’re compost, pal=96
Write a review of a sandbox|Paradise|Never again|I brought my whole bucket=4|Good sand, fair shade=22|A bit gritty=50|Cat has been here=78|I am still finding it in my ears=92
Name some cargo for a sled|Rides just fine|Bad idea all around|A kid in a puffy coat=4|Two kids and a dog=20|Firewood=34|Your aunt, holding a cake=74|A grandfather clock=88
Write a caption for a school photo|Frame it|Burn the negatives|A smile for Grandma=5|Eyes almost open=40|Mid-sneeze=66|The collar won=54|Ask me what I sat in=90
Name a pool toy|Totally safe|Lifeguard stood up|Water wings=4|A foam noodle=16|A giant floating pizza slice=44|A slide off the roof=88|An inflatable shark that hums=70
Name a discovery on Mars|Scientists expected it|Scientists fainted|Red dust=2|Ice=20|A lost mitten=62|A footprint with six toes=78|A gift shop, open late=95
Name something you’d find in a lost and found|Someone will be back|Nobody is claiming that|A phone=4|One blue mitten=20|A single roller skate=50|A set of false teeth=72|A pie with a boot in it=95
Quote somebody in a submarine|All is well|We’re sinking|Dinner’s ready below=6|Ping=28|Is it damp in here?=60|Why is there a fish in my bunk?=76|Who opened a window?=93
Name a room by how messy it gets|Museum|Bring a shovel|The dining room nobody uses=4|A guest bedroom=18|The kitchen after pancakes=54|The garage=70|A twelve-year-old’s bedroom=94
Quote a kid asking for dessert|Angelic|Tiny dictator|May I please, if there’s extra?=4|I ate all my peas=24|Is there cake or not?=52|Cake. Now=78|Bring the cake and leave us=94
Write a compliment|Made my week|Wait, was that mean?|You make every room brighter=4|I love that color on you=14|You look rested=46|Your hair is really trying=74|You’re brave to wear that=90
Quote a goalie after the game|Perfect game|A disaster|Nothing got past me=3|I only missed one=24|The sun was in my eyes=50|The net is too big=74|I scored on myself. Twice=95
Write a rumor about the substitute|Probably true|That can’t be true|She has a cat=5|He used to coach soccer=18|She was on a game show=46|He’s three kids in a coat=80|She taught dinosaurs=94
Name an animal for a babysitter|You’re hired|We’ll stay home|A golden retriever=4|A mama kangaroo with pockets=16|A cat who’s seen it all=46|An octopus, all arms, no rules=68|A crocodile with a soft voice=93
Name a sound in a library|Pin drop|Kicked out|A page turning=5|A tiny cough=24|Someone chewing chips=54|A ringtone with trumpets=80|A drumline in aisle four=97
Name something a tortoise does for a thrill|Mild thrill|Wild tortoise|Eats a new kind of leaf=5|Crosses the yard=22|Naps on a hill=30|Rides a skateboard=76|Shell first off the high dive=95
Name something stuck in a tree|Happens a lot|How? Just how?|A kite=3|A cat=12|One sneaker=34|A trombone=62|A canoe, still paddling=97
Name a monster under the bed|Bring it cookies|Bring a lawyer|A dust bunny with eyes=8|A small one who’s scared of you=16|One that borrows your slippers=38|One that knows your schedule=76|One that’s also IN the bed=94
Name an item in Bigfoot’s wallet|Regular guy|Bigfoot confirmed|A library card=6|Four dollars=14|A coupon for shampoo=46|A blurry photo ID=74|A receipt for size 90 boots=86
Name a handshake|Limp noodle|Bone crusher|Two fingertips, barely=5|A quick, damp one=24|Firm, with eye contact=50|Double pump and a squeeze=72|My hand is a pancake now=95
Name a thing that comes in the mail|Straight to the trash|Best day ever|A flyer for gutters=5|A bill=16|A seed catalog=40|A postcard from a friend=66|A box with airholes=94
Name an answer to “Are you awake?”|Wide awake|Fast asleep|Yes! Pancakes?=4|I’m just resting my eyes=48|Five more minutes=66|Mrrf=84|Zzzz=98
Name something you’d see at a dog show|Best in show|Escorted out|A perfect trot=4|Brushed, fluffy ears=12|A yawn during judging=44|Judge’s sandwich, gone=76|A cat in a dog suit=90
Write a school rule|Makes sense|Who wrote this?|No running in the halls=4|Hats off inside=24|Only blue pencils=54|No humming before noon=76|Left shoes on Fridays only=95
Name a job for a robot|Dull|Dream job|Sorting paper clips=4|Vacuuming the hall=16|Making toast=40|Drummer in a rock band=78|Hugging penguins on the ice=94
Name something a plumber might find|No big deal|News crew|A clump of hair=5|A wedding ring=40|A nest of forks=56|A very lost turtle=76|Another plumber, from 1985=96
Name an activity for a museum trip|Educational|Alarms going off|Read the little cards=4|Sketch a statue=16|Take a nap on the bench=48|Try on the armor=82|Ride the dinosaur=95
Write a bumper sticker for a slow truck|Friendly|Do not honk|Enjoying the view!=6|Go around, neighbor=28|I brake for turtles=46|This IS my fast=66|Honk and I’ll go slower=90
Write a cow’s protest sign|Mild moo|Angry moo|More shade, please=8|Fewer flies, more fans=28|Knock before milking=52|We have four stomachs. FEED THEM=74|GRASS IS NOT ENOUGH=86
Name a place to eat lunch|Classy|Ants join you|A table with candles=4|The school cafeteria=42|A park bench=56|The back of a pickup=70|Inside a hollow log=95
Name a crown|Dollar store|Whole kingdom kneels|A paper one from lunch=4|Plastic with stickers=22|Shiny brass, a bit dented=48|Silver with one ruby=70|Gold, needs a neck helper=95
Name a dog by how tough its name is|Marshmallow|Runs the junkyard|Buttons=4|Biscuit=14|Max=46|Diesel=78|Bonecrusher=95
Name something you’d carve into a pumpkin|Beginner|Museum quality|Two triangles and a line=8|A single dot=2|A cat’s face=36|A witch on a broom=66|Your whole family at dinner=95
Write a sign on a kid’s bedroom door|Welcome!|Moat and crocodiles|Come in, I have snacks=4|Knock first, please=28|Genius at work=48|KEEP OUT. YES, YOU=78|Beware of floor=88
Name a snack for a long drive|Clean seats|Sell the car|Grapes=8|Pretzels=36|Powdered doughnuts=66|A bucket of ribs=84|Hot fondue=96
Name a brave thing to do at the pool|One toe in|Legend of the pool|Dip a pinkie toe=3|Blow bubbles=16|Jump in, holding your nose=40|Go down the tallest slide=64|High dive, backward=93
Name a vegetable by its looks|Beautiful|Dug up by mistake|A shiny red pepper=6|A fresh ear of corn=18|A cucumber=36|A bumpy squash=66|Celery root=92
Name a school subject|Wake me after|Best class ever|How to Sharpen Things=5|Long division=20|Spelling=36|Art with clay=74|Recess Science=94
Write a note about a late library book|One day late|A hundred years late|No trouble at all, dear=5|That’s ten cents, please=22|We’ve begun to miss it=45|You owe us a bookshelf=72|Your great-grandma borrowed it=94
Name a way to wake up Grandpa|Gently|He’ll never forgive you|A hand on the shoulder=4|Opening the curtains=20|Turning off his TV show=52|A cold spoon on the neck=80|Cymbals=94
Name a sleepover snack|Dentist approved|Up until sunrise|Celery sticks=4|Cheese and crackers=20|Popcorn=40|Gummy worms by the pound=80|Cookie dough and cola=94
Name a sound that means dinner|Lovely dinner|Order takeout|Gentle sizzling=4|A timer going ding=16|Somebody scraping a pan=52|The smoke alarm=80|A fork snapping in half=90
Name a game by how long it takes|One minute|We live here now|Rock, paper, scissors=2|Tic-tac-toe=6|Go Fish=28|Mini golf=52|A 5,000-piece puzzle=95
Name a school lunch|Trade it for anything|Not trading, back off|Plain crackers and a sigh=6|A cold hot dog=22|A cheese sandwich=44|Leftover pizza=74|Tacos and a brownie=94
Name a shortcut|Saved ten minutes|Never seen again|Through the parking lot=6|The alley by the bakery=16|Across the muddy field=52|A road with grass growing on it=74|Through the bear cave=95
Name a thing that could happen tomorrow|Sure thing|One in a billion|The sun comes up=1|It rains a little=26|You find ten dollars=52|You meet an astronaut=76|A moose delivers your mail=96
Name something you’d say to a police horse|Respectful|Now you’re in jail|Good morning, officer=4|Nice shoes, all four=26|Do you get a tiny badge?=50|Giddyup=73|Race you to the bank=95
Name a bubble|Teeny|We live inside it|One in a glass of seltzer=3|One from dish soap=14|One from a wand=34|A bubblegum one, over your face=62|One with a cow inside=88
Name a mess in the kitchen|One wipe|Move away|A drip of juice=4|Flour on the counter=24|Cracked egg on the floor=42|Blender with no lid=78|Spaghetti on the ceiling fan=94
Name an item on a pirate’s to-do list|Chores|Pure piracy|Wash the good socks=4|Feed the parrot=20|Polish the hook=43|Find an island=68|Steal the moon=95
Name a clock|Never wrong|Only good for decoration|An atomic clock=1|The one on the oven=20|A sundial at dusk=66|Grandpa’s, ten minutes fast=44|One painted on a wall=94
Name a thing you’d do for a cookie|Hardly try|Move mountains|Say please=5|Walk to the kitchen=16|Clean my room=50|Climb onto the counter=62|Swim to Norway and back=97
Name a wallpaper|Restful|Can’t sleep in here|Plain cream=4|Thin blue stripes=16|Big orange flowers=52|Staring owls=78|Your own face, five hundred times=94
Name a thing in a mad scientist’s lab|Regular lab|Mad!|A microscope=4|Rubber gloves=12|A bubbling green beaker=46|A brain in a cookie jar=80|Half cow, half couch=95
Name a cookie|Gone first|Left on the plate|Warm chocolate chip=3|Snickerdoodle=20|Oatmeal raisin=56|Plain wheat=78|One made with fish flour=96
Name an item in a robot’s lunch box|Kid lunch|Robot lunch|A peanut butter sandwich=3|Alphabet noodles, sorted=30|Metal straws, no drink=56|A nice bowl of bolts=78|Motor oil with a cherry on it=95
Name something to stand on to reach a shelf|Safety first|Oh, please get down|A sturdy step stool=3|A kitchen chair=22|A stack of books=54|A rolling office chair=80|Your brother, on a skateboard=95
Name a way to get down the stairs|Holding the rail|Ambulance, please|One step at a time=4|Two steps at a time=28|On your bottom, bump bump=46|Down the banister=70|On a cafeteria tray=92
Name a thing in a yeti’s house|Cozy cabin|Definitely a yeti|A teakettle=4|A crackling fire=12|Size 60 slippers=46|An ice bed=78|Hair in every single drain=94
Name a clue in a detective story|Case closed|Even more confused|He’s holding the cookie jar=3|Crumbs on her sleeve=18|A muddy boot print=40|A left glove, two thumbs=76|The butler is a hologram=92
Name a rule for a tree house|Everybody in!|Go away!|Bring a friend=4|Wipe your feet=18|Say the secret word=50|No one over nine years old=68|The ladder is gone=95
Quote a guard at a castle gate|Come on in|Boiling oil is ready|Welcome, traveler=4|Wipe your boots, sir=20|Who goes there?=52|The king isn’t home. Ever=72|RELEASE THE SWANS=92
Name an animal by its haircut|Bald|Never met a barber|A hippo=6|A dolphin=1|A tiger=30|A lion=74|A yak=94
Name an answer to “Did you brush?”|True|Not even close|Two whole minutes, plus floss=3|Yes, but fast=24|I did yesterday=56|My teeth said no thanks=78|I licked the toothpaste=84
Name an outfit for walking the dog|Pajamas|Red carpet|A robe and one slipper=5|Jeans=22|A nice coat=48|A suit, and the dog has one too=80|A ball gown and long gloves=96
Name a sound from the attic|Just the house|Not the house|A creak=4|Wind in the vent=14|A small scratching=46|Slow footsteps=74|Someone practicing the tuba=94
Name something a sleepwalker does|Back in bed soon|Woke up in Nebraska|Sits up and says “peas”=6|Walks to the bathroom=14|Eats cereal in the dark=36|Mows the lawn=70|Boards a train=88
Name a job at the zoo|Smells fine|Shower twice|Selling balloons=8|Taking tickets=3|Feeding the parrots=34|Washing the camel=70|Elephant cleanup, morning shift=95
Name a thing to say to a baby|Coochie coo|Baby has a meeting|Who’s got tiny toes?=3|Yum, mashed peas=14|You need a nap, sir=42|Let’s discuss your spending=80|I’ll need that report by noon=95
Name a thing to say on a roller coaster|Relaxed|Wants off NOW|Ooh, I can see our car=8|Here we go=28|My hat!=50|I have changed my mind=78|TELL MY CAT I LOVED HIM=96
Name a gift for a dinosaur|He loves it|He eats you|A tree, extra leaves=6|A mud bath=16|A scarf, very long=40|Tiny gloves for tiny arms=72|A book about meteors=95
Name something hard to say with a full mouth|No crumbs|Crumbs everywhere|Mmm=2|Yes=10|Pass the peas=42|Philharmonic=76|Peter picked six thick biscuits=95
Name a rumor about the new neighbors|Sounds right|You made that up|They have two kids=4|They own a boat=20|They won a big raffle=44|They only come out at night=72|They’re the same guy, very fast=95
Name a thing to bring to a potluck|Gone in a flash|Nobody touched it|Homemade mac and cheese=4|A decent fruit salad=30|A bag of ice=48|Napkins, used=88|One warm shrimp=96
Name something wet|Bone dry|Dripping|A cracker=2|A raisin=16|A cold glass, outside=44|A dog who found the hose=78|The entire Pacific=99
Name a toy by how much it hurts to step on|Like a cloud|Heard by astronauts|A stuffed bunny=2|A foam ball=8|A wooden puzzle piece=48|A metal toy truck=74|One plastic brick, at night=96
Write a fancy way to say “I’m hungry”|Caveman|Royalty|ME EAT=3|Gimme food=20|I’m starving=42|Might we dine soon?=74|One’s royal tummy rumbles=95
Quote a ventriloquist’s dummy|Cute|I’m the boss here|Hello, boys and girls!=5|My feet can’t reach the floor=22|His lips are moving=50|I write all the jokes=74|He’s the wooden one=94
Name a job at the circus|Grandma can do it|Sign this first|Selling popcorn=5|Sewing the sequins=16|Walking on stilts=52|Human cannonball=88|Lion’s dentist=95
Write a horse’s diary entry|Lovely day|Horse has had it|Dear diary, apples again!=4|Trotted. It was nice=16|He called me “the brown one”=54|The hat man sat on me AGAIN=78|Tonight I open the gate=94
Name a balloon animal|Beginner|Balloon genius|A snake=2|A dog=20|A giraffe=46|A lobster=72|A horse, with saddle and rider=95
Quote someone when the lights go out|Calm|Full panic|Oh, how cozy=4|I’ll find a candle=16|Who’s holding my hand?=60|Nobody move, I heard something=74|IT HAS BEGUN=95
Write an excuse for no homework|Teacher believes you|Straight to the office|I was in the hospital=3|The power went out=18|The dog really did eat it=46|I’m saving it for a special day=76|What’s homework?=92
Write a message in a bottle|No rush|Hurry!|Having a nice trip=5|Hello from a boat=14|Please send a sandwich=46|I am down to one coconut=74|THE COCONUT IS GONE=94
Name something a bear might do|Real bear|Cartoon bear|Sleep all winter=3|Catch a fish=12|Steal a cooler=46|Wear a little vest=78|Drive the picnic home=96
Name something you’d wear to dig for treasure|Ready to dig|Wrong shoes, captain|Boots and work gloves=4|An old hat=16|Your good sweater=52|White pants=74|Ice skates=93
Write a text sent to the wrong person|No harm done|Move away|On my way!=4|Can you grab eggs?=16|I love you, Pumpkin=54|The party’s a surprise, hush=74|Boss thinks I’m sick. Fishing?=94
Name somebody to lose an arm-wrestling match to|Embarrassing|No shame in that|A baby=3|Your little cousin=18|The gym teacher=50|A kangaroo=74|Three gorillas=96
Name something a statue thinks about|Statue is content|Statue wants to leave|Nice breeze today=6|I like this park=14|My arm is getting tired=52|Pigeons. Always pigeons=72|One night, I run=95
Name a secret ingredient for brownies|Delicious|Put the fork down|Real vanilla=4|Black coffee=24|Mashed banana=40|Mayonnaise=66|Garlic powder=92
Write a complaint from your shadow|Barely minds|Shadow quits|Cloudy days are dull=8|You walk too fast=28|You dragged me through mud=52|You sat on me at lunch=68|I’m always on the floor=86
Name a thing made of chocolate|One polite bite|Bring a chain saw|A chocolate chip=2|A candy bar=20|A chocolate bunny=42|A chocolate bowling ball=74|A chocolate pickup truck=96
Name a workout at a hamster gym|Light workout|Hamster beast mode|One slow stretch=5|The wheel, walking speed=18|The wheel, full speed=48|Two peanuts on a toothpick=70|Bench-pressing the water bottle=95
Quote a parrot who hears everything|Harmless|Sell the parrot|Pretty bird=3|What’s for dinner?=25|Dad’s phone voice=46|All of Mom’s passwords=78|Every secret since March=95
Name an umbrella|Keeps you dry|Completely useless|A big golf umbrella=4|The one from the car=26|One with a bent arm=52|The paper one from a drink=80|A fork with a napkin on it=96
Name something you’d hand to a juggler|A breeze|Back up, everyone|Three scarves=4|Four tennis balls=26|Bowling pins=48|Raw eggs=64|Flaming cactuses=96
Name a wrestler|Hugs you|Folds you in half|Cuddles McGee=5|The Gentle Hammer=26|The Mailman of Pain=56|Doctor Avalanche=78|The Human Garage Door=92
Name a thing to do on the Moon|Astronaut stuff|Tourist stuff|Collect rock samples=3|Plant a flag=14|Hit a golf ball=46|Build a sandcastle, no water=72|Ask for the bathroom code=95
Quote someone at a vending machine|Kind words|This means war|Take your time, buddy=6|E7, please=22|Come on, come on=52|You owe me a dollar=74|I will tip you over=95
Quote a dad fixing the sink|Under control|Call a plumber|This’ll take five minutes=6|Hand me the other wrench=26|Hm. There’s a leftover piece=52|Where’s the water shutoff?=78|Everybody upstairs, NOW=95
Name something you do slowly|Lightning fast|Glacier|Grab the last cookie=5|Tie your shoes=26|Get out of a warm bed=58|Walk to the principal’s office=77|Grow a beard to your knees=96
Name a sneeze|Bless you|Bless this whole town|A kitten’s sneeze=3|One into a sleeve=16|Three in a row=42|One that blew out candles=70|One that set off car alarms=95
Name something people brag about|Humble|Oh, please|I made my bed today=6|My tomatoes came in nicely=24|I finished the whole puzzle=47|My baby reads French=78|I invented Wednesdays=96
Name a thing to buy, by its price|Couch change|Sell the house|A gumball=2|A sandwich=15|A bicycle=42|A new car=68|A castle with a moat=95
Name something for a dragon’s birthday|Dragon loves it|Village in flames|A cave full of gold=3|A big juicy roast=16|A nice sweater=52|A fire extinguisher=78|A sword with a bow on it=95
Name something that breaks easily|Bounces fine|Don’t even breathe|A tennis ball=2|A plastic cup=20|A dinner plate=54|A Christmas ornament=76|A tower of soap bubbles=98
Name a job for a ghost|Very alive|Very ghost|Selling running shoes=6|Crossing guard=22|Night watchman=50|Opening creaky doors for a living=80|Portrait with moving eyes=92
Name something in Santa’s glove box|Very Santa|Very suspicious|A map of chimneys=5|Spare mittens=12|Half a carrot=26|Forty parking tickets=74|Your cookies, already eaten=92
Name something your grandma has|Super modern|Very grandma|A drone=4|A giant TV=25|A drawer of batteries=52|A bowl of hard candy=78|A doily under a doily=96
Quote a ghost at your front door|Friendly ghost|Moving vans, please|Sorry, is this a bad time?=5|Nice curtains=20|Boo. Is that all right?=46|I used to live here=70|You used to live here=96
Name a thing to do in an elevator|Totally normal|Take the stairs|Look at the numbers=3|Hum along with the music=27|Face the wrong way=55|Greet each floor by name=76|Set up a tent=97
Name a deposit in a piggy bank|Pocket change|Break it open|A penny=2|Two quarters=14|A five-dollar bill=40|A winning raffle ticket=74|The deed to a castle=97
Name an excuse for eating the last slice|Fair enough|Sleep outside|I hadn’t eaten all day=6|Nobody had a name on it=24|It was looking at me=52|I was protecting you from it=70|What slice?=92
Name a doorstop|Works great|The door laughed|A brick=4|A heavy boot=16|A stack of cookbooks=30|A pinecone=66|A grape=92
Name a thing to say after falling on ice|Dignified|All dignity gone|I meant to sit here=30|I’m quite all right, thanks=8|Did anyone see that?=56|Did anyone film that?=68|Just roll me home=90
Name a way to eat corn on the cob|Neat|Corn everywhere|Cut off with a knife first=6|Row by row, like a typewriter=20|Round and round=44|No hands=76|Attached to a power drill=96
Name a drawer in a witch’s kitchen|Spoons|Spoons that bite|Clean forks=4|Dish towels with moons on them=22|Dried toads, by size=60|Loose fog=74|The drawer that opens you=96
Name something you’d find on a fishing hook|Dinner!|Cut the line|A big fat trout=3|A tiny perch=22|A clump of weeds=42|A boot=60|A bigger hook=84
Name a thing to put on a cat|Cat allows it|You will pay|A gentle hand=6|A soft collar=24|A bow tie=52|Four tiny socks=80|A bath towel, during a bath=95
Name a thing for show and tell|Kids yawned|Teacher called someone|A beige rock=5|My sticker album=22|My lost tooth=46|My uncle, he’s a firefighter=64|A beehive, still busy=95
Name a thing to put in a time capsule|Boring in 100 years|Museum treasure|A grocery list=6|A nickel=24|A school photo=50|A phone, fully charged=72|Letters from everyone in town=95
Quote a tailor|Fits like a glove|Buttons are flying|Perfect, don’t change it=4|Just a tiny hem=20|Take a deep breath in=52|Did you eat in these?=74|Everybody duck=95
Name a town|Move there tomorrow|Turn the car around|Pleasant Falls=4|Pie Junction=10|Medium City=48|Last Gas=70|Screaming Rock, population 1=95
Name something in a junk drawer|Used every day|What IS that?|Scissors=4|Tape=12|A key to something=53|Half a yo-yo=74|A bent metal thing, humming=96
Name a cheese|Mild and polite|Open a window|String cheese=4|Cheddar=22|Swiss=32|Blue cheese=72|One that hid behind the stove=96
Name a bad time to laugh|It’s fine, really|Everyone turned around|During cartoons=2|In the lunch line=12|While brushing your teeth=36|During the piano solo=70|When the judge trips=93
Name something that itches|Barely notice|Please help me|A new T-shirt=8|A tag in your collar=30|A wool turtleneck=54|One hundred mosquito bites=82|A sweater made of hay=95
Write a fortune cookie|Good news|Hide under the bed|A friend will bring you cake=3|You will find a nickel=22|Someone is thinking of socks=48|Check behind you=78|The cookie knew=88
Write a headline about a squirrel|Slow news day|Drop everything|Squirrel Sits on Branch=3|Squirrel Finds Second Nut=24|Squirrel Rides City Bus=52|Squirrel Wins Spelling Bee=76|Squirrel Elected Mayor Again=96
Name an item on a spaceship’s dashboard|Handy|Never press it|Headlights=4|Cup holder=14|Horn=30|Lever marked “sideways”=66|Red button under two locks=95
Name a thing floating in a moat|Fine for a dip|Stay on the bridge|Lily pads=6|Minnows=14|A lost helmet=44|A cranky crocodile=80|Two crocodiles sharing a map=93
Name a thing to do with a leaf blower|What it’s for|Why, though?|Blow leaves=2|Clear a dusty garage=20|Dry the car=42|Dry your hair=70|Blow out birthday candles=94
Name a thing that’s hard to hide|Fits in a sock|Impossible|A button=3|A birthday card=22|A puppy=54|A bouncy castle=78|A singing elephant=97
Name something people do when nobody’s home|Boring|Can’t tell a soul|Read a book=4|Eat over the sink=26|Sing to the houseplants=50|Slide down the hall in socks=60|Hold a press conference=90
Name something a dog would buy|Smart dog|Very silly dog|A warmer bed=5|A case of bacon=26|Four matching boots=50|A cat, to chase at home=74|Every stick in the forest=95
Name something to find in a piñata|Kids cheer|Kids cry|Chocolate coins=4|Little toy cars=12|Loose peppermints=34|Dental floss=72|Spelling worksheets=90
Name something that takes practice|Got it first try|Your whole life|Clapping=3|Whistling=24|Juggling three oranges=50|Playing the violin=78|Folding a fitted sheet=96
Name a way to deliver a pizza|Cold by the time|Still sizzling|By rowboat=4|By an unhurried mule=16|By bicycle=48|By motorcycle=74|By rocket, through the window=97
Write the first line of a bedtime story|Nighty night|Never sleeping now|The lamb yawned=3|A quiet boat drifted home=20|The door was open a crack=56|The toys began to count=76|It was already in your room=98
Name a pair of pants|Church|Couch|Pressed gray slacks=4|Khakis=18|Jeans=46|Sweatpants=76|The sweatpants with the hole=93
Name something you could build in a day|Five minutes|Five years|A paper airplane=2|A blanket fort=18|A birdhouse=36|A tree house=66|A castle, with plumbing=97
Name an entry in a pie contest|Blue ribbon|Judges are crying|Warm apple with a braided crust=3|Cherry, a bit runny=22|Pumpkin from a can=40|Pea and marshmallow=80|Mud, with real worms=94
`;
  var WG = `
Quote someone at a job interview|Hired|Escorted out|I love a deadline=4|I work best alone=28|What does this company do?=60|Are the naps paid?=80|Which one of you is the weak one?=97
Name an excuse to skip a wedding|Airtight|The bride knows|I’m having a baby that day=3|My passport expired=22|The dog has a thing=52|I’ll catch the next one=78|I plan to be on my couch=95
Name a hangover cure|Doctor approved|Makes it worse|Water and sleep=3|Dry toast=16|A greasy diner breakfast=42|Another round=78|A roller coaster=97
Write a text to your ex|Mature|Block me immediately|Hope you’re doing well=4|Found your sweater=26|Your mom still calls me=56|u up?=82|Look outside=98
Write a line for a dating profile|Swipe right|Run|I cook and I listen=4|Long walks, short emails=28|Fluent in sarcasm=54|My mom picks my dates=80|Recently released=96
Name a wedding gift|On the registry|Straight to the attic|The good stand mixer=3|Nice towels=15|A third toaster=50|A painting of the two of you=76|A singing bass=94
Quote a best man|Happy tears|Mic taken away|She made him a better man=3|We met in third grade=20|He finally bought real pants=48|Let me tell you about Cancún=76|I give it two years=96
Quote a mother-in-law|Warm|Declaring war|I’m so glad you found each other=2|You look rested for once=36|Oh, you painted=56|So that’s how YOU do it=76|The first wife could cook=97
Name a thing to say to brand-new parents|Bless you|I’ll remember that|I brought dinner=2|Look at those tiny feet=22|Is it always this loud?=54|You two look exhausted=70|Oh. Was it planned?=94
Write an email sign-off|Professional|HR has questions|Kind regards=3|Cheers=22|Stay weird=52|Hugs=72|Kisses, Accounting=97
Name something in the office fridge|Still fresh|Evacuate the floor|Today’s salad=3|Monday’s sandwich=28|Yogurt from last quarter=60|Uncovered tuna=78|Something with a pulse=98
Name a reason to call in sick|Legit|They’ll laugh|Food poisoning=4|A sore throat=24|I slept on my neck funny=48|My dog seems sad=76|It’s gorgeous outside=95
Name something to order at a bar|Designated driver|Carry me home|Club soda=1|A light beer=24|A margarita=48|Three shots of tequila=80|The drink that’s on fire=95
Name a purchase after a divorce|Healthy choice|Someone stop them|A new mattress=5|Dance lessons=22|A leather jacket=52|A motorcycle=74|Half a nightclub=97
Name a home repair|Do it yourself|Just sell the house|A squeaky hinge=4|A dripping faucet=24|New bathroom tile=50|Rewiring the kitchen=78|The foundation is leaving=98
Quote a contractor|Reassuring|There goes the savings|We’re ahead of schedule=2|Just a little patch=22|Huh=52|Who did this wiring?=74|Do you NEED this wall?=95
Name a reason for an HOA letter|Fair enough|Drunk with power|A couch on the lawn=5|Trash cans out all week=24|A purple front door=50|Wind chimes=66|Waving incorrectly=97
Quote a teenager|Proud parent|Where did we fail?|I did the dishes=2|Can I borrow the car?=34|Whatever=56|You’re not my real Wi-Fi=74|I quit school to do magic=97
Name a birthday gift for your spouse|Romantic|Enjoy the couch|A surprise weekend away=3|Tickets to their favorite band=16|A gift card=50|A new vacuum=80|“You said you wanted nothing”=96
Name a trip with the in-laws|Lovely time|Never speaking again|Same city, separate hotels=5|A weekend at the lake=30|A week, one kitchen=56|Ten days in an RV=84|A shared tent, in rain=97
Name something on a parent’s shirt|Precious|Burn the shirt|A star sticker=4|Cracker crumbs=22|A yogurt handprint=48|Somebody’s gum=70|We don’t know. It’s warm=97
Name a Valentine’s Day plan|Swoon|Single by morning|Dinner by the ocean=3|Cooking together at home=20|A movie and nachos=46|Splitting a gas station hot dog=76|Inviting your ex along=98
Name something that makes you feel old|Barely|Practically a fossil|One gray hair=10|The music is too loud=34|Groaning at a couch=54|Your doctor looks twelve=74|Your prom dress is in a museum=98
Quote someone in couples therapy|Breakthrough!|Bring your lawyer|I hear you, and I’m sorry=3|I just want us to talk more=16|It’s about the dishes=48|She started it=70|My girlfriend disagrees=98
Write a wine label|From the cellar|Comes with a straw|Grand Estate Reserve=3|Old Oak Hill=18|The Laughing Goat=52|Mom’s Timeout=76|Grape Stuff, Large=95
Write a slogan for a divorce lawyer|Dignified|Ruthless|A gentle way forward=4|Fair for both sides=16|You deserve the couch=48|Get the house=74|We’ll take the teeth, too=98
Quote someone at a funeral|Comforting|Please leave|She was so loved=2|He’d have liked the music=18|Good turnout=48|He still owed me money=80|Who’s up for karaoke?=95
Name a thing to do at karaoke|Wallflower|Owns the stage|Clap politely=4|Hum from the booth=22|A duet with a friend=48|Both halves of a duet=74|Standing on the bar, shoes off=95
Name a way to get over a breakup|Very mature|Friends are worried|Long walks=4|A dramatic haircut=36|Ice cream for dinner=50|Calling his mom to chat=80|Moving in next door=98
Name a snack to eat during a meeting|Silent|Everyone’s staring|A mint=2|Grapes=16|An apple=48|Chips, one at a time=74|Crab legs=98
Quote someone on a video call|Adds value|Should have been muted|We hit all our numbers=3|Can everyone see my screen?=34|Sorry, you go. No, you=50|Honey, where are my pants?=80|God, he’s still talking=97
Name a tattoo|Tasteful|Lasers, please|One tiny wave=5|Mom, in a heart=26|A wolf in sunglasses=60|Your ex’s full name=84|Your boss, smiling=97
Name a bachelor party activity|Tea with Grandma|Never speak of it|Birdwatching=5|Golf=24|Wings and bowling=42|Casino night=64|Waking up in another state=95
Name a parenting method|By the book|Whatever works|A chart with gold stars=6|Counting to three=30|Bribing with cookies=56|Screens until college=84|Let the dog handle it=96
Quote a kid in a very quiet restaurant|Adorable|We’re moving|Thank you for my noodles=3|I’m this many!=24|Is that lady his mom?=54|Dad cried in the car=76|You’re the lady Mom hates=97
Write the subject of an email from school|Delete|Call a lawyer|Spirit Week is coming!=5|Picture day is Friday=20|Lice, again=52|A note about your son=74|The fire was small=95
Quote a parent-teacher conference|Delightful|Banned from the PTA|How can we help at home?=3|She loves your class=12|He gets that from me=42|I did that homework. A C?=78|Let’s settle this outside=98
Name a midlife hobby|Sounds nice|Spouse is concerned|Gardening=4|Baking bread=18|Triathlons=54|Learning the drums=70|Building a catapult=96
Name something you bought online at 2 a.m.|Practical|Who was I?|Batteries=4|New socks=24|A karaoke machine=56|Boots, two sizes off=74|A suit of armor=98
Quote someone mid-breakup|Gentle|Scorched earth|You’re going to be okay=5|I need some space=26|This was never working=50|I’m keeping the dog=70|Your sister says hi=97
Name something to call your spouse|Newlyweds|Separate bedrooms|My angel=3|Babe=20|Old goat=54|Roommate=74|The defendant=98
Name something you do on date night|Third date|Thirtieth year|Dancing till dawn=3|Holding hands at dinner=20|Splitting a dessert=44|Discussing the gutters=74|Asleep before the appetizer=96
Write a confession for wine night|Cute|Friendship over|I cry at commercials=5|I’ve always hated brunch=24|I regifted your candle=48|I told everyone your secret=78|Your ex and I are engaged=97
Quote a doctor at your checkup|Go celebrate|You should sit down|Your blood pressure’s perfect=2|A few more vegetables=26|We’ll keep an eye on that=50|Huh, that’s a new one=74|Can my students see this?=92
Name a use for a tax refund|Very responsible|Broke by Monday|Paying off the card=3|New tires=16|A weekend away=46|A giant TV=66|All of it on red=98
Name a wedding theme|Classic|Guests left early|White roses and candles=3|A rustic barn=22|Masquerade ball=46|Renaissance fair=68|The dentist’s office=97
Name a way to tell your boss no|Diplomatic|Cleaning out your desk|Let me check my calendar=5|I’m at capacity=24|That’s not my job=54|Laughing until they leave=80|Laptop, meet lake=98
Name what a neighbor does at 6 a.m.|Considerate|I’m calling the cops|Yoga on the porch=4|Walks the dog=22|Warms up the truck=50|Runs the leaf blower=80|Trumpet, shirtless=97
Quote someone in therapy|Doing great|Cancel my lunch|It’s been a nice week=3|Work is stressful=24|My mother called again=48|I still talk to my ex’s plant=74|I followed you home once=98
Name an activity by how your back feels|No problem|Call the chiropractor|Reading in bed=3|Loading the dishwasher=30|Weeding the garden=54|Moving a couch=80|The limbo=96
Name a question for a blind date|Charming|Check, please|What makes you laugh?=3|Where did you grow up?=16|How do you feel about kids?=46|How much do you make?=74|Can you sign this?=96
Name something your spouse does in bed|Lovable|Guest room|Kisses your forehead=3|Reads by a tiny light=24|Steals the blanket=52|Snores like a tractor=78|Eats ribs=97
Quote a real estate listing|Buy it now|Keep driving|Fully renovated=3|Walk to the park=12|Cozy=46|Lots of potential=70|Sold as is. No questions=95
Name something a roommate does|Saint|Break the lease|Does your dishes=3|Labels the milk=36|Practices the banjo=62|Eats your leftovers=76|Sells your shoes=97
Name something to bring to a dinner party|Invited back|Lock the door|A very good bottle of wine=3|Flowers=8|A bag of chips=44|Your own dinner=70|Eleven friends=96
Quote someone when the check arrives|Generous|Wow, cheap|It’s on me, everybody=2|Let’s split it evenly=36|I only had the salad=62|I forgot my wallet=82|Ow, my leg! Go without me=97
Name a reason to wake up your spouse|Good reason|Sleep on the lawn|The house is on fire=1|I think it’s baby time=6|I heard a noise=38|I had a weird dream=66|Who was that actor?=92
Name a New Year’s resolution|Done by lunch|Never happening|Drink one glass of water=3|Call my sister=26|Floss every day=54|Run a marathon=80|Inbox zero, forever=97
Name a charge on a wedding bill|Worth it|Highway robbery|The open bar=5|The photographer=22|Chair covers=58|A cake-cutting fee=80|Doves, by the hour=95
Name a topic for a family dinner|Safe|Someone leaves crying|The weather=2|How good the food is=8|Your new haircut=42|Who Mom likes best=78|Grandpa’s will=96
Name a retirement plan|Golden years|Working until 90|A paid-off beach house=3|A pension and a garden=12|A condo and a part-time job=48|Moving in with the kids=70|Lottery tickets=95
Quote someone getting pulled over|Have a nice day|Hands on the car|Good evening, officer=3|Was I speeding?=30|I know the mayor=62|Nice costume=82|You’ll have to catch me first=97
Name a place to hide from your kids|Found in seconds|They’ll never look|Behind a curtain=5|The bathroom=12|The garage=46|The laundry room=76|Behind the vegetables=96
Name something to hide from your spouse|Harmless|Pack your bags|The good chocolate=4|A parking ticket=24|A dent in the car=50|A second credit card=80|A second spouse=99
Name a workout|Barely counts|Can’t feel my legs|Stretching in a chair=3|A walk around the block=24|A spin class=54|A hundred push-ups=78|Pulling a truck uphill=98
Name something to wear to the office|Boardroom|Sent home|A navy suit=2|Slacks and a sweater=18|Jeans on a Friday=40|Flip-flops=70|A towel=98
Name a nickname for your boss|To their face|Only at the bar|Chief=4|Coach=26|Captain Meeting=54|The Sigher=70|Satan’s Intern=97
Quote someone in a crowded elevator|Polite|Taking the stairs|Which floor?=3|Nice weather=22|Is that your perfume?=48|We’re over, Todd=76|The rash is spreading=97
Quote a friend after two drinks|Totally normal|Who invited them?|This is good cheese=4|I love this song=24|I love you guys SO much=50|I could wrestle a bear=76|We’re buying a vineyard. NOW=95
Name something couples fight about|Over by dessert|Over, period|Which movie to watch=4|The thermostat=24|Directions=40|Money=68|Who’s Vanessa?=98
Name a bad habit|Quirky|Deal breaker|Humming=5|Leaving cabinets open=26|Talking during movies=52|Clipping nails at dinner=84|Forgetting they’re married=98
Name something to win in a divorce|Who cares?|Worth a fortune|The ironing board=4|The bread maker=16|The good knives=38|The car=64|The beach house=96
Name a baby name|Timeless|Future therapy bill|Elizabeth=3|Jack=10|River=44|Blade=76|Invoice=98
Name a thing you paid too much for|No regrets|I was robbed|A good mattress=4|Concert tickets=26|A nineteen-dollar salad=54|Airport parking=76|A gym I’ve never seen=94
Name a reaction to a surprise party|Delighted|Never do that again|Happy tears=3|A big laugh=12|A polite smile=46|Turning around and leaving=78|Swinging a lamp=96
Name a sign that the party is over|Stay a while|Get out|The host opens more wine=4|The music gets quieter=34|Someone starts the dishes=56|The host is in pajamas=80|The host is asleep on your coat=96
Write “I love you” after 20 years together|Poetry|Barely a grunt|A letter by candlelight=3|You’re still my favorite=20|I warmed up your car=44|Text me when you land=62|Mmph=98
Name something to take home from the office|Nobody cares|Prison|A pen=2|A few tea bags=16|A ream of paper=40|The good chair=70|The payroll=99
Quote someone trying to hang up the phone|Smooth|Obvious lie|This was so nice=3|Well, I’ll let you go=26|I’m driving into a tunnel=54|The dog needs the phone=82|I just died=98
Name a drink for the kids’ soccer game|Perfectly fine|Everyone can tell|Water=1|Coffee=20|“Coffee”=54|A wine slushie=76|A pitcher of sangria=97
Name something you’d find in a hotel room|What an upgrade|I want a refund|A chocolate on the pillow=4|Little shampoos=24|A view of a wall=54|Someone else’s sock=78|Someone else=98
Name a package from your ex|Thoughtful|Do not open|A kind letter=4|Your books, dusted=22|An old mixtape=46|One left shoe=72|It’s ticking=99
Quote a customer at a bar|Easy night|Cut them off|One beer, please=3|Rough day=26|Surprise me=46|I used to be a gymnast=74|Which of you is my wife?=96
Name a family reunion activity|Wholesome|Someone’s in the ER|Looking at old photos=4|A potato salad contest=20|Horseshoes=46|Touch football with uncles=74|Trampoline after beers=97
Quote someone at a high school reunion|Sweet|I need another drink|You haven’t changed at all=3|How are the kids?=12|Still living in town?=40|Didn’t we date?=60|So what went wrong?=96
Quote a landlord|On my way|Good luck, pal|I’ll be there in ten=2|I’ll send a guy=20|Have you tried a towel?=56|That’s how sinks are=78|Who gave you this number?=97
Name a babysitter|Practically family|Cancel date night|Grandma=2|The teacher next door=20|A teen with good reviews=44|A cousin between jobs=70|A man called Snake=97
Name a breakfast in bed your kids made you|Actually good|Fake a swallow|Buttered toast=6|Fruit salad=14|Burnt pancakes=46|Cereal in orange juice=78|A raw egg and a flower=96
Name a reason to open the good wine|Special occasion|It’s Monday|A fiftieth anniversary=2|A new job=18|It’s finally Friday=50|The kids are asleep=72|The cork looked lonely=96
Name something you’d find on a nightstand|Tidy grown-up|Seek help|One good book=4|A glass of water=22|Six glasses of water=50|Half a burrito=78|A framed photo of yourself=96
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
Draw a cow|Dozing|Heard music
Draw a leaf|Whole|A bug had lunch
Draw a giant’s footprint|Barely sank in|It’s a lake now
Draw an iceberg|Tip only|All of it
Draw a hamburger|Bun and a patty|Taller than your head
Draw a rabbit|Sitting nicely|Too much sugar
Draw an icicle|One drip|Teeth of the house
Draw a flamingo|Perfect balance|Going down
Draw a lunch box|Packed by a parent|Packed by the kid
Draw a scarecrow|Birds are scared|Birds live there
Draw a witch’s hat|Store-bought|Survived a crash
Draw a finish line|Nobody there yet|Photo finish
Draw a carrot|Straight as a ruler|Seems to have legs
Draw a pair of ears|Close to the head|Could fly with them
Draw a peacock|Being modest|Look at me. LOOK
Draw the Moon|Thin sliver|Full and glowing
Draw a leopard|One spot|Ran out of room
Draw a drum|Tap it gently|Foot went through it
Draw a snowball|Fits in a mitten|Rolling toward the town
Draw a brick wall|Every brick in place|A truck-shaped hole
Draw a genie|Stuck in the lamp|Fills the sky
Draw a cauldron|Gently bubbling|Something climbed out
Draw a pile of laundry|One sock|Hides a cat
Draw a piñata|Not a scratch|Candy storm
Draw a picture on a wall|Perfectly level|Drives you crazy
Draw a kite|Way up there|Hugging a tree
Draw a door|Wide open|Nine locks
Draw a jellyfish|Floating gently|Zap zap zap
Draw a pancake stack|Just one|Hits the ceiling
Draw a puppy and a shoe|Shoe is fine|What shoe?
Draw a wedding cake|Standing tall|Sliding off the table
Draw a stick figure|Relaxed|On a trampoline
Draw an astronaut|Feet on the Moon|Floating away, bye
Draw a treasure chest|One button|Too much gold
Draw a parrot|Quiet for once|Yelling your secrets
Draw a toy box|Lid closes|Toys won the war
Draw a bear|Hibernating|Found your cooler
Draw a birdhouse|Vacant|Rent is too low
Draw a waiter with a tray|One glass|Forty plates, one hand
Draw a taco|Tidy|All over the floor
Draw a vampire|Forgot his teeth|Mostly teeth
Draw a castle|Drawbridge down|Go away forever
Draw a lion|Kitten energy|King of everything
Draw a butterfly|Plain white|Stained glass window
Draw a seesaw|Perfectly even|Catapult
Draw a park bench|Nobody|Eight people, one tuba
Draw a caterpillar|Two feet|Shoes cost a fortune
Draw a sock|Fresh pair|More hole than sock
Draw a snowball fight|One snowball|It’s all snowballs
Draw a tree house|One plank|Has an elevator
Draw a pie|Whole pie|Somebody ate the pie
Draw a pillow fort|Two pillows|Has a west wing
Draw a dog on a leash|Walking nicely|Walking the owner
Draw a flat tire|A bit low|Pancake
Draw a pea pod|One pea|Pea family reunion
Draw a chef|Has it under control|Pan is on fire
Draw a line at the bakery|No waiting|Around the block
Draw a necktie|Sharp|Dipped in gravy
Draw a paper airplane|Folded by an expert|Crumpled ball
Draw a leaky pipe|Plip|Bring a snorkel
Draw a windy day|A leaf wiggles|There goes the dog
Draw a milkshake|Neatly poured|Blender had no lid
Draw a street|No cars|Honk! Honk! Honk!
Draw a face after a joke|Didn’t get it|Fell off the chair
Draw a waterfall|A dribble|Barrel, anyone?
Draw a giraffe|Neck of a horse|Neck of a skyscraper
Draw an apple|Untouched|Just the core
Draw a rain shower|Three drops|Build an ark
Draw a cape|Dragging on the floor|Flapping heroically
Draw a surprised face|Oh, neat|Eyebrows have left
Draw a surfer|Riding high|Board only
Draw a mosquito|Hungry|Just ate, can’t fly
Draw a banana|Bright yellow|Bread by tomorrow
Draw a sandcastle|Just a lump|Has its own king
Draw a pirate ship|One rowboat|Forty cannons
Draw a helicopter|Parked|Blowing hats off
Draw a crown|Three points|Way too many jewels
Draw a slice of toast|Still bread|Charcoal
Draw a fishing trip|Caught a twig|Fish caught him
Draw a tightrope walker|Steady|Hanging by a toe
Draw a comb|Every tooth|Two teeth left
Draw a pumpkin|Smiling|Even pumpkins run
Draw a race car|Out of gas|On fire, still winning
Draw a beehive|Quiet morning|RUN
Draw a candle|Never lit|A lake of wax
Draw a merry-go-round|Slow and sweet|Horses flying off
Draw a sleepy face|One yawn|Face in the oatmeal
Draw a night sky|One star|All stars, no dark
Draw a fire truck|In the garage|Woo-woo, coming through!
Draw an angry face|A little grumpy|Steam from the ears
Draw a trash can|Empty|Stomp it down
Draw a flower|Tight little bud|Showing off
Draw an octopus|Arms folded|Arms everywhere
Draw a marching band|One flute|Trombones to the horizon
Draw a submarine|Just under the water|Lower than the fish
Draw an egg|Not a crack|Omelet now
Draw a purse|Holds a coin|Holds a kitchen sink
Draw a barn|Solid as a rock|One sneeze left
Draw a teapot|Cold tea|Whistling like a train
Draw a loud singer|Humming|Broke the windows
Draw a maze|One turn|Bring snacks
Draw a suitcase|Zipped flat|Sat on, still open
Draw a classroom|Hands folded|Teacher stepped out
Draw a UFO|Parked nicely|Taking the cow
Draw a nail in a board|Straight in|Hit nine times wrong
Draw a staircase|Gentle|Better pack a lunch
Draw a canoe|Right side up|Hat floating by
Draw some bubble bath|One bubble|Where’s the kid?
Draw a pair of pants|Fits just right|Fits three people
Draw a ring|Bare band|Blinding diamond
Draw a cupcake|No frosting|Frosting mountain
Draw a jigsaw puzzle|One piece missing|One piece found
Draw a werewolf|Needs a shave|Full moon
Draw a bat|Hanging around|In your hair
Draw a river|Straight|Lost its way
Draw a couch|Nobody’s sat on it|It ate somebody
Draw a refrigerator|Bare|Door won’t close
Draw a beach|Just me|Can’t see the sand
Draw a toothbrush|Fresh from the pack|Scrubbed a driveway
Draw a pineapple|Neat hairdo|Rock concert hairdo
Draw a trampoline jump|Two inches up|Waving at airplanes
Draw a unicycle rider|Balanced|Heading for the lake
Draw a hot dog|Plain|Where’s the hot dog?
Draw a pool|No swimmers|Every cousin at once
Draw a watermelon|Whole|Dropped off a truck
Draw a report card|All A’s|Bury it
Draw a slide|Toddler size|Bring a parachute
Draw a dog’s tail|Droopy|Helicopter
Draw a closet|Two hangers|Don’t open it!
Draw a bathtub|One inch of water|Water’s in the hallway
Draw a pair of boots|Polished|Found the mud
Draw a guitar player|Plucking softly|Smoke from the strings
Draw a nest|One egg|Eggs for miles
Draw a pickle|Slick|Bumpy as a toad
Draw a dinner table|Set for one|All the cousins came
Draw a firework|Fizzled|Woke up the state
Draw a bunch of grapes|One lonely grape|Grape avalanche
Draw a hamster|Napping|Running the wheel off
Draw a unicorn|A pony, really|Sparkles in your eyes
Draw a duck|Sailing calmly|Duck in a hurricane
Draw a whale|Underwater, probably|Landing on the dock
Draw a penguin|Formal|Belly slide champion
Draw a broom|Brand new|Three bristles left
Draw a scarf|Goes around once|Goes around the block
Draw a bowl of cereal|All milk|All marshmallows
Draw a Ferris wheel|Nice slow spin|Rolling through town
Draw a cave|Light at the entrance|Eyes. So many eyes
Draw a zombie|Just tired|Arms falling off
Draw a bar of soap|Big brick|See-through sliver
Draw a clothesline|One shirt|A whole soccer team’s
Draw a piano|Every key works|Fell off a building
Draw an owl|Barely awake|Saw everything
Draw a camel|No humps|Hump, hump, hump, hump
Draw a backpack|Flat|Kid is tipping backward
Draw a face eating a lemon|Just a lick|Inside out
Draw a sink|Sparkling|Dishes to the ceiling
Draw a frog|Resting|Mid-leap over a barn
Draw a weightlifter|Lifting a feather|Lifting a bus
Draw a pencil|Just sharpened|Chewed by a beaver
Draw a worm|Straight|Tied itself in knots
Draw a lamp|Lights the room|Dog knocked it over
Draw a monkey|Behaving|Loose in the store
Draw a snowflake|Six lines|Grandma’s lace
Draw a hammer and a thumb|Missed the thumb|Bigger thumb now
Draw a swimmer|Toe in|Deep with the squid
Draw a trumpet|Short and simple|Pipes going everywhere
Draw a scorpion|Waving hello|Waving goodbye
Draw a gumball machine|Down to one|Glass is cracking
Draw a grocery cart|One lemon|Needs a second driver
Draw a tree in fall|Every leaf|One brave leaf
Draw a camping tent|Tight and tidy|Fell on Dad
Draw a doughnut|No sprinkles|Only sprinkles
Draw a desert|Only sand|Cactus party
Draw a kangaroo|Nobody in the pouch|Whole class in there
Draw a haunted tree|Just a tree|It’s reaching for you
Draw a parachute|Wide open|Uh, any second now
Draw a sidewalk|Flat|Tree roots won
Draw a tube of toothpaste|Full|Rolled up flat
Draw a statue|Noble|Covered in pigeons
Draw an anthill|Nobody home|Ant New Year’s Eve
Draw a mailbox|No mail|Stuffed since spring
Draw a birthday balloon bunch|Just one|Kid is lifting off
Draw a magician’s hat|Nothing in it|Rabbits on rabbits
Draw a fried egg|Sunny and round|Stuck to everything
Draw a pair of eyebrows|Two thin lines|Fighting caterpillars
Draw a lawn|Golf course|Lost a car
Draw a hair dryer|Soft breeze|Wind tunnel
Draw an alarm clock|Snoozing|Hopping off the shelf
Draw an airplane|Smooth landing|Doing loops
Draw a crayon|New and pointy|Peeled little nub
Draw a knight|Shiny|Dented soda can
Draw a rowing team|In perfect time|Hitting each other
Draw a window|Crystal clear|Baseball was here
Draw a skeleton|All in order|Bones in a pile
Draw a dentist’s patient|Relaxed|Climbing the lamp
Draw a pirate|Scared of parrots|Terror of the seas
Draw a school bus|One quiet kid|Arms out every window
Draw a baby’s dinner|In the bowl|On the baby
Draw a rainbow|One stripe|Ran out of crayons
Draw a freckled face|One freckle|Connect the dots
Draw a handwritten letter A|Straight from a book|Written on a horse
Draw a mushroom|Safe on pizza|Definitely glowing
Draw a sleeping dog|Curled up small|Whole bed is his
Draw a cookie|Nobody touched it|One crumb left
Draw a sunburn|Pale|Tomato
Draw a Halloween mask|Friendly|Nobody opened the door
Draw a squirrel|No acorns|All the acorns
Draw a zebra|One stripe|Dizzy to look at
Draw a bookshelf|One book|Buckling in the middle
Draw a cat in a box|Lots of room|Mostly outside the box
Draw a kid on a swing|Barely moving|Over the top bar
Draw a troll|Cute under a bridge|IS the bridge
Draw a mitten|Matches its pair|Knitted in the dark
Draw a tractor|Just washed|Mostly mud
Draw a painter|Clean shirt|Painted the cat too
Draw a teacher’s desk|One apple|Paper blizzard
Draw a human pyramid|One person|Top guy sees Canada
Draw a traffic jam|One polite car|Get out and walk
Draw a basketball shot|Nothing but net|Through a window
Draw a bus stop|Nobody waiting|Bus is hours late
Draw a princess|Tea party|Riding the dragon
Draw a paint can|Lid on|Tipped down the stairs
Draw a chili pepper|Sweet and mild|Breathing fire
Draw a guilty face|Innocent|Crumbs everywhere
Draw a wig|Combed|It might be alive
Draw a sheep|Fresh haircut|Where is the sheep?
Draw a clown car|Just the driver|How many clowns?!
Draw a toaster|Warming up|Toast in orbit
Draw a porcupine|Pet it|Pop the balloons
Draw a sword|Butter knife|Splits mountains
Draw a roller coaster|Little bump|Loops inside loops
Draw a spider web|Just started|Caught the mailman
Draw a bee|Smelling flowers|Has a target
Draw a juggler|One ball|Twelve plates, one cat
Draw a bunch of flowers|Fresh|Forgot to water them
Draw a snail|Out for a stroll|Leaving smoke behind
Draw a marshmallow on a stick|Golden|Torch
Draw a jack-in-the-box|Still closed|BOING
Draw a palm tree|Straight up|Hurricane season
Draw a trophy|Participation|Needs a forklift
Draw a face in a cold wind|Pink nose|Solid ice
Draw a pile of homework|One page|Send help and pencils
Draw a lightning bolt|A static shock|Split a tree
Draw a plate of spaghetti|One noodle|Noodle flood
Draw a fishbowl|One fish|Standing room only
Draw a proud face|Shrug|Needs a trophy case
Draw a tornado|Spins a leaf|Spinning cows
Draw a yo-yo|Going smoothly|String is a disaster
Draw a cat on a curtain|Looking at it|Riding it down
Draw a mummy|One bandage|Used the whole roll
Draw a cowboy|New hat, no horse|Wild, wild West
Draw a mermaid|Mostly person|Mostly fish
Draw a skier|Gliding|Hugging a pine tree
Draw a parking job|Between the lines|On a mailbox
Draw a shipwreck|Small scratch|Fish live in it
Draw a teddy bear|Fresh from the store|Loved for forty years
Draw a sled|Sitting still|Airborne
Draw an island|One palm tree|Has an airport
Draw a soccer goalie|Got it|Watching it go by
Draw a horse|Standing still|Won’t be caught
Draw a goat|On the grass|On the roof
Draw a tug-of-war|Dead even|Everyone in the mud
Draw a hot air balloon|Still on the ground|Bumping the Moon
Draw a bag of popcorn|All kernels|Exploding
Draw an ice skater|Twirling|Sitting on the ice
`;
  var RG = `
Draw a glass of wine|A polite pour|The whole bottle
Draw a guest the morning after|Fresh as a daisy|Asleep in a hedge
Draw a mother-in-law|Brought cookies|Brought opinions
Draw your boss|Supportive|Breathing fire
Draw a wedding cake|City hall|Royal family
Draw a morning commute|Breezy|Raising kids in traffic
Draw a desk at work|Spotless|A cry for help
Draw a new parent|Glowing|Hasn’t slept since May
Draw a couple sharing a blanket|Fair and square|One burrito, one victim
Draw someone picking up a sock|Like a teenager|Stuck there forever
Draw a bachelorette party|Quiet brunch|Banned from Nashville
Draw a wedding dance floor|Nobody yet|Grandpa’s doing splits
Draw your ex|Still friends|Horns and a tail
Draw a blind date|Soulmates|Climbing out the window
Draw a midlife crisis|New socks|Speedboat in the kitchen
Draw a home repair|Nailed it|New indoor pool
Draw someone with a mortgage|A light backpack|Flattened by a house
Draw a hot tub|Room for one|Too many neighbors
Draw a cocktail|Just a glass|Fruit, fire, umbrella
Draw a family minivan|Showroom new|Crumbs on wheels
Draw a karaoke singer|Hiding behind the mic|Shoeless, on the bar
Draw a Monday face|Had coffee|Has not had coffee
Draw a dad at the grill|Master chef|Eyebrows are gone
Draw a loaded dishwasher|By an engineer|By my spouse
Draw a family road trip|First ten minutes|Hour nine
Draw the kids at bedtime|Sleeping angels|Prison riot
Draw a tattoo|Tasteful|Never drink with Dave
Draw a bridesmaid dress|Wear it again|Ruffles are attacking
Draw a couch in a divorce|Shared nicely|Sawed in half
Draw a meeting|Two minutes|Skeletons in chairs
Draw a hangover|One small cloud|Marching band in skull
Draw a groom at the altar|Overjoyed|Already running
Draw your trip to the gym|Just stretching|Under the barbell
Draw a nap on the couch|Dignified|A puddle of drool
Draw a kiss|Peck on the cheek|Get a room
Draw a laundry pile|One sock|Visible from space
Draw a purse|Phone and keys|Packed for doomsday
Draw recycling day|One lonely can|“We had people over”
Draw a kitchen remodel|New doorknob|There is no kitchen
Draw a toddler at a restaurant|Tiny gentleman|Spaghetti on the fan
Draw a wedding toast|Short and sweet|Fell into the cake
Draw a bathrobe|Fancy spa|Day six
Draw a cupcake for the bake sale|Pastry chef|Made at midnight
Draw a neighbor’s lawn|Golf course|Car lost in there
Draw a teenager’s bedroom|Suspiciously clean|Send a search party
Draw the in-laws’ luggage|Just one night|They’re moving in
Draw a date night outfit|Candlelit dinner|Sweatpants again
Draw a poker face|Gives nothing away|Everybody folds
Draw a wallet after the holidays|Doing fine|One moth, crying
Draw a delivery from the stork|One sleepy baby|Oh no, there’s more
Draw a couple building a shelf|Teamwork|Calling their lawyers
Draw someone getting out of bed|Age 20|Age 50
Draw a garage|The car fits|What car?
Draw someone quitting a job|Firm handshake|Desk out the window
Draw an engagement ring|Is that a ring?|Has its own bodyguard
Draw someone snoring|A gentle whistle|Curtains are moving
Draw a babysitter at 11 p.m.|Reading quietly|Tied to a chair
Draw the office holiday party|Punch and cookies|Someone’s on the copier
Draw a bridesmaid’s shoes|Start of the wedding|End of the wedding
Draw a parent at a recital|Front row, beaming|Asleep on a stranger
`;
  var T = 'Shark|Grandma|Toaster|Banana|Giraffe|Bicycle|Snowman|Cactus|Teapot|Octopus|Pirate|Lawn mower|Penguin|Pizza|Dragon|Couch|Lighthouse|Hamster|Submarine|Birthday cake|Cowboy|Vacuum cleaner|Butterfly|School bus|Spider|Ballerina|Cheeseburger|Robot|Mermaid|Cow|Helicopter|Pineapple|Vampire|Guitar|Elephant|Roller skate|Hot dog|Wizard|Snail|Refrigerator|Owl|Cannon|Jellyfish|Clown|Umbrella|Dinosaur|Bathtub|Chicken|Rocket|Mailbox|Unicorn|Sandwich|Frog|Tractor|Ghost|Ice cream cone|Moose|Piano|Baby|Volcano|Duck|Skateboard|Mummy|Broccoli|Crab|Telephone|Knight|Sock|Whale|Alarm clock|Beaver|Castle|Peacock|Spaghetti|Astronaut|Trash can|Turtle|Hair dryer|Bee|Santa|Kangaroo|Tent|Flamingo|Truck|Alien|Mustache|Porcupine|Popcorn|King|Swing set|Bat|Lamp|Pig|Tuba|Zombie|Doughnut|Lobster|Tree|Sloth|Chainsaw|Goldfish|Football player|Rooster|Canoe|Caterpillar|Watermelon|Bear|Ladder|Queen|Pickle|Swan|Fire truck|Llama|Shoe|Bigfoot|Hot air balloon|Cupcake|Rhino|Washing machine|Skunk|Corn dog|Superhero|Wheelbarrow|Goose|Taco|Mosquito|Bagpipes|Seahorse|Gumball machine|Raccoon|Monster truck|Bowling pin|Camel|Fire hydrant|Dolphin|Blender|Troll|Pretzel|Armadillo|Drum set|Pumpkin|Hedgehog|Stapler|Cruise ship|Yeti|Pie|Roller coaster|Snowflake|Turkey|Yo-yo|Playing card|Question mark|Starfish|Birdbath|Broom|Treasure map|Crayon|Snake|Saxophone|Wishing well|Ballet slipper|Anchor|Opossum|Poodle|Potted plant|Light bulb|Dalmatian|Calculator|Airplane|Shovel|Sunglasses|Vulture|Haunted house|Life jacket|Dartboard|Gingerbread man|Rolling pin|Weather vane|Spinning top|Pitchfork|Mad scientist|Magnet|Bed|Harmonica|Apple|Hand|Flying saucer|Artichoke|Vending machine|Comb|Centaur|Honey jar|Pear|Juice box|Basketball hoop|Water balloon|Bird nest|Bacon|Rainbow|Santa sleigh|Cassette tape|Detective|Rabbit|Mountain|Trophy|Tombstone|Limousine|Pinecone|Squirt gun|Pinball machine|Jigsaw puzzle|Toilet|Coin|Lollipop|Soda can|Marshmallow|Football helmet|Pirate hat|Jump rope|Garbage truck|Baseball bat|Bird cage|Necklace|Mammoth|Sandbox|Burrito|Pyramid|Microphone|Iceberg|Dumbbell|Sheriff badge|Triangle|Telescope|Gondola|Bandage|Ice cream sundae|Skyscraper|Popsicle|Pacifier|Toothbrush|Water tower|Scarecrow|Wrecking ball|Wolf|Boom box|Ladybug|Strawberry|Megaphone|Venus flytrap|Lava lamp|Throne|Train|Shrimp|Toolbox|Bow tie|Coffee mug|Candy cane|Key|Leprechaun|Moon|Rocking chair|Microwave|Chandelier|Dog bowl|Medusa|Laptop|Beehive|Teddy bear|Sword|Frying pan|Hammer|Rocking horse|Crocodile|Hourglass|Butterfly net|Cheese wedge|Motorcycle|Lily pad|Surfboard|Bucket|Tiger|Wooden shoe|Lightning bolt|Palm tree|Eyeball|Burglar|Scissors|Anteater|Satellite|Skeleton|Scuba diver|Hay bale|Remote control|Ruler|Ostrich|Cauldron|Jetpack|Safe|Dachshund|Sleeping bag|Nesting dolls|Lasso|Bobsled|Ski lift|Coat rack|Paintbrush|Anglerfish|Rubber duck|Fork|Witch|Picket fence|Brain|Goat|Bridge|Cookie jar|Spider web|Cardboard box|Music box|Gift box|Ferris wheel|Pocket watch|Geyser|Koala|Dentures|Kite|Pirate ship|Tooth|Hamster wheel|Parachute|Envelope|Safety pin|Park bench|Tap shoes|Pencil|Picnic basket|Doghouse|Bulldozer|Binoculars|Cement mixer|Cotton candy|Sewing machine|Game controller|Corn cob|Ice skate|Oven mitt|Mouth|Sea monster|Slide|Pancakes|Fish hook|Planet Saturn|Panda|Wedding cake|Stingray|Cuckoo clock|Sunflower|Peanut|Rake|Cheese grater|Drumstick|Compass|Metal detector|Paper airplane|Cash register|Saw|Triceratops|Power plug|Punching bag|Golf club|Chess piece|Ketchup bottle|Feather|Sushi|Headphones|Mars rover|Chalkboard|Dice|Hummingbird|Viking|Flag|Fishing rod|Snowplow|Mousetrap|Shower|Gong|Foam finger|House|Cowbell|Bowling ball|Microscope|Snorkel|Eye patch|Ice cube|Battery|Carrot|Maracas|Lion|Barn|Flashlight|Whisk|Race car|Seal|Stop sign|Steak|Camper van|Fireworks|Soap bubbles|Sandcastle|Traffic cone|Hang glider|Mohawk|Sled|Otter|Bride|Garden hose|Salt shaker|Ant|Dragonfly|Covered wagon|Foot|Sprinkler|Holiday wreath|Human cannonball|Crystal ball|Lantern|Tree house|Staircase|Blanket fort|Meteor|Trojan horse|Snowshoe|Backpack|Ninja|Lemon|Yarn ball|Smiley face|Ambulance|Tricycle|Typewriter|Book|Camera|Gravy boat|Pillow|Violin|Phoenix|Manatee|Toy soldier|Feather duster|Nail|Record player|Hair curlers|Bib|Paper clip|Caveman|Log cabin|Purse|Woodpecker|Scorpion|Snowmobile|Jukebox|Earmuffs|Hammock|Baseball cap|Treasure chest|Disco ball|Mop|Axe|Barrel|Piñata|Waterfall|Tomato|Sun|Merry-go-round|Chimney|Thermometer|Seesaw|Top hat|Claw machine|Paw print|Balloon dog|Tambourine|Maze|Christmas tree|Stegosaurus|Croissant|Avocado|Pterodactyl|Hard hat|Platypus|Steamroller|Party hat|Tree stump|Lumberjack|Fried egg|Dustpan|Grill|Snow globe|Horseshoe|Outhouse|Shopping cart|Birdhouse|Igloo|Diaper|Stethoscope|Ping-pong paddle|Accordion|Sock puppet|Diving board|Zip line|Clam|Escalator|Saddle|Walkie-talkie|Narwhal|Boomerang|Trapeze|Campfire|Star|Mouse|Cherry|Water slide|Horse|Waffle|Elevator|Laundry basket|Fishbowl|Phone booth|Easter egg|Footprint|Dandelion|Clipboard|Tiki torch|Bone|Magician|Xylophone|Eggplant|Calendar|Sailboat|Tire swing|Grapes|Island|Catapult|Werewolf|Zebra|Spoon|Railroad track|Flip-flop|Treadmill|Cookie|Fortune cookie|Shield|Squirrel|Jester|Mitten|Football|Padlock|Bow and arrow|Mushroom|Telephone pole|Spinning wheel|Onion|Chameleon|Ceiling fan|Unicycle|Heart|High heel|Cat|Pot of gold|Soccer ball|Leaf|Cowboy boot|Tape measure|Garden gnome|Tightrope walker|Three-headed dog|Tornado|Paddle boat|Trumpet|Chili pepper|Tea bag|Puffer fish|Drawbridge|Reindeer|Cowboy hat|Praying mantis|Beach ball|Gorilla|Monkey|Shipwreck|Fox|Ant farm|Fireplace|Domino|Diamond ring|Piggy bank|Toilet paper|Suitcase|Monocle|Goalpost|Sundial|Gas pump|Nose|Stroller|Windmill|Tire|Blimp|French fries|Cyclops|Chef hat|Bookshelf|Rose|Ironing board|Fountain|Candle|Whistle|Chariot|Gummy bear|Mime|Traffic light|Fly swatter|Clothesline|Parrot|Mirror|Snowball|Harp|Sphinx|Cable car|Skull|Trampoline|Sheep|Hockey stick|Milkshake|Television|Tennis racket|Jack-in-the-box|Bongo drums|Plunger|Slingshot|Wrench|Bathroom scale|Coconut|Periscope|Scarf|Crown|Pogo stick|Boxing glove|Hula hoop|Kebab|Cloud|Anvil|Genie lamp|Gargoyle|Fairy|Zipper|Bunny slippers|Tidal wave|Acorn|Door|Stork|Watering can|Walrus|Juggler|Pelican'.split('|');
  function rows(s) { return s.split('\n').filter(function (l) { return l.trim(); }).map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); }); }
  var D = {
    nW: rows(W).length, nR: rows(R).length,
    write: rows(W + WG).map(function (r) { return r.slice(0, 3).concat(r.slice(3).map(function (c) { var k = c.lastIndexOf('='); return [c.slice(0, k), +c.slice(k + 1)]; })); }),
    draw: rows(R + RG), things: T,
    botDraw: [['monster', 'Draw a monster', 'Would hug you', 'Would eat you'], ['house', 'Draw a house', 'Cozy', 'Haunted'], ['sandwich', 'Draw a sandwich', 'A snack', 'Needs a crane'],
      ['hair', 'Draw a hairdo', 'Tidy', 'Out of control'], ['face', 'Draw a face', 'Bored', 'Losing its mind'], ['cloud', 'Draw a cloud', 'Fluffy', 'Furious'], ['snowman', 'Draw a snowman', 'Just built', 'Mostly puddle'],
      ['cactus', 'Draw a cactus', 'Few spines', 'Do not hug'], ['cake', 'Draw a birthday cake', 'One year old', 'A hundred and ten'], ['tower', 'Draw a tower', 'Solid', 'Any second now'], ['spider', 'Draw a spider', 'Friendly neighbor', 'Move out tonight'], ['fish', 'Draw a fish', 'Goldfish', 'Sea monster']],
    botMash: [['catpot', 'Cat', 'Teapot'], ['snowcactus', 'Snowman', 'Cactus'], ['fishbike', 'Fish', 'Bicycle'], ['robohouse', 'Robot', 'House'], ['duckboat', 'Duck', 'Pirate ship'], ['bugbus', 'Caterpillar', 'School bus'], ['owlclock', 'Owl', 'Alarm clock'], ['spiderlamp', 'Spider', 'Lamp']]
  };
  if (typeof module === 'object' && module.exports) module.exports = D; else root.WEIGH_DATA = D;
})(typeof self !== 'undefined' ? self : this);
