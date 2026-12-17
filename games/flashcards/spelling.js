// ═══════════════════════════════════════════════════════════════════════════
// Flashcards: the Spelling set (games/flashcards.html), from the Scripps 2026-2027 School Spelling Bee Study List
// (One Bee, Two Bee and Three Bee) as Tim photographed it on 2026-12-10. A card is laid out like a bee's study card:
// the part of speech and how the word is said, where it came from, what it means and a sentence with the word left
// out, and the player spells the word.
//   A row is 'word|alternate|part of speech|how it is said|origin|definition|sentence|what the voice says'.
//   alternate: 'fertiliser*' a British spelling the list also accepts, 'glycerine**' another accepted spelling.
//   origin: 'Latin>French' a path of languages ("Originally Latin, this word went through French before becoming
//   English."), 'Greek+' or 'Greek+Latin' a word made from parts of those languages, '!' a sentence of its own.
//   The sentence's ____ is where the word goes. The voice's words are for the device's own voice, where it would say
//   the word wrongly (lead, shar-pei); each word's recording (say/) is played first, and guided by the same words.
// A card in a set keeps only the word (c.k 'sp', c.b), and its words come from here, so a set stays small.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  var ROWS = {
    'One Bee': [
      'cabin||noun|KAB-in|Latin>French|a small, simple house, often made of wood|We stayed in a log ____ near the lake.',
      'carve||verb|KARV|Old English|to cut wood, stone or meat into a shape or into slices|Dad will ____ the turkey at dinner.',
      'earth||noun|ERTH|Old English|the planet we live on; also soil or dirt|The ____ travels around the sun once a year.',
      'half||noun|HAF|Old English|one of two equal parts of something|She gave her brother ____ of her sandwich.',
      'fear||noun|FEER|Old English|the feeling that danger or harm is near|The kitten trembled with ____ during the thunderstorm.',
      'riddle||noun|RID-ul|Old English|a puzzling question that takes clever thinking to answer|Can you solve this ____ about a clock?',
      'illness||noun|IL-nis|!The first part of this word comes from Old Norse, and its ending is English.|a sickness of the body or mind|She missed a week of school because of an ____.',
      'knit||verb|NIT|Old English|to make cloth by looping yarn together with long needles|Grandma will ____ me a scarf for winter.',
      'total||noun|TOH-tul|Latin>French|the whole amount, found by adding everything together|Add up the prices to find the ____.',
      'finish||verb|FIN-ish|Latin>French|to come to the end of something|Please ____ your homework before dinner.',
      'spiders||noun|SPY-durz|Old English|small animals with eight legs that often spin webs|The ____ spun webs in the corner of the barn.',
      'hospital||noun|HAH-spih-tul|Latin>French|a place where sick or hurt people are cared for|The ambulance raced to the ____.',
      'narrow||adjective|NAIR-oh|Old English|not wide|The ____ path wound between two tall rocks.',
      'foolish||adjective|FOO-lish|Latin>French|not wise; silly|It was ____ to go outside in the snow without a coat.',
      'charming||adjective|CHAR-ming|Latin>French|very pleasing or delightful|The village had ____ little shops along the river.',
      'beasts||noun|BEESTS|Latin>French|animals, especially large or wild ones with four feet|Lions and tigers are powerful ____.',
      'smoothly||adverb|SMOOTH-lee|Old English|in an even way, without bumps or trouble|The skater glided ____ across the ice.',
      'dangle||verb|DANG-gul|!This word probably comes from a Scandinavian language.|to hang loosely and swing|Her feet ____ from the tall stool.',
      'frazzled||adjective|FRAZ-uld|!This word was probably made in English by blending two older English words.|worn out and upset|After the long trip, Mom felt ____.',
      'darkness||noun|DARK-nis|Old English|the state of having little or no light|The owl hunted in the ____.',
      'shadows||noun|SHAD-ohz|Old English|dark shapes made where something blocks the light|The trees cast long ____ in the evening.',
      'friend||noun|FREND|Old English|a person you know well and like|My best ____ sits next to me at lunch.',
      'swift||adjective|SWIFT|Old English|moving very fast|The ____ deer leaped over the fence.',
      'thirsty||adjective|THUR-stee|Old English|needing or wanting something to drink|After soccer practice, I was very ____.',
      'voice||noun|VOYSS|Latin>French|the sound a person makes with the mouth when speaking or singing|She has a lovely singing ____.',
      'lead||verb|LEED|Old English|to show the way by going ahead|The guide will ____ us up the mountain trail.|leed',
      'cloak||noun|KLOHK|Latin>French|a loose coat without sleeves that hangs from the shoulders|The wizard wrapped his ____ around himself.',
      'indoors||adverb|in-DORZ|Old English|inside a building|We played ____ because it was raining.',
      'holiday||noun|HAH-luh-day|Old English|a special day of celebration, often a day off from school or work|Thanksgiving is my favorite ____.',
      'entire||adjective|in-TYRE|Latin>French|whole, with no part left out|He ate the ____ pizza by himself.',
      'mustard||noun|MUS-turd|Latin>French|a yellow, spicy sauce made from the seeds of a plant|I put ketchup and ____ on my hot dog.',
      'medium||adjective|MEE-dee-um|Latin|in the middle between small and large|I ordered a ____ drink, not a large one.',
      'afraid||adjective|uh-FRAYD|Latin>French|filled with fear|My little brother is ____ of the dark.',
      'source||noun|SORSS|Latin>French|the place something comes from or begins|The ____ of the river is high in the mountains.',
      'shivering||verb|SHIV-uh-ring|!This word comes from Middle English; its earlier history is not certain.|shaking because of cold or fear|We were ____ at the bus stop in the snow.',
      'cottage||noun|KAH-tij|!This word was formed in French from an English word for a small hut.|a small house, especially in the country|We rented a ____ by the sea for the summer.',
      'distance||noun|DIS-tunss|Latin>French|the amount of space between two places or things|The ____ from our house to school is two miles.',
      'bamboo||noun|bam-BOO|Malay>Dutch|a tall, woody grass with hollow stems|Pandas eat ____ almost all day long.',
      'always||adverb|AWL-wayz|Old English|at all times; every time|I ____ brush my teeth before bed.',
      'morning||noun|MOR-ning|Old English|the early part of the day, from sunrise to noon|The birds sing loudly in the ____.',
      'lovely||adjective|LUV-lee|Old English|beautiful or very pleasant|What a ____ garden you have!',
      'grandfather||noun|GRAN(D)-fah-thur|!The first part of this word came from Latin through French, and the second part is Old English.|the father of your mother or father|My ____ taught me how to fish.',
      'peer||verb|PEER|!This word may come from Low German.|to look closely or curiously|The children ____ through the fence at the puppies.',
      'peach||noun|PEECH|Latin>French|a round, juicy fruit with fuzzy skin and a large pit|The ripe ____ was sweet and juicy.',
      'groan||verb|GROHN|Old English|to make a long, low sound of pain or unhappiness|The students began to ____ when they heard about the test.',
      'parade||noun|puh-RAYD|Latin>Spanish>French|a march of people, bands and floats through the streets|We watched the ____ go down Main Street.',
      'trouble||noun|TRUB-ul|Latin>French|a problem, worry or difficulty|The car had engine ____ on the highway.',
      'safety||noun|SAYF-tee|Latin>French|the state of being safe from harm|Wear a helmet for ____ when you ride your bike.',
      'library||noun|LY-brair-ee|Latin>French|a place where books are kept for people to read or borrow|I borrowed three books from the ____.',
      'company||noun|KUMP-nee|Latin>French|guests or visitors; also a business|We cleaned the house because ____ was coming for dinner.',
      'pennies||noun|PEN-eez|Old English|coins worth one cent each|I saved my ____ in a jar.',
      'remember||verb|rih-MEM-bur|Latin>French|to bring back to mind; to not forget|Did you ____ to feed the dog?',
      'pearls||noun|PURLZ|Latin>French|smooth, shiny gems that form inside oyster shells|Her necklace was made of white ____.',
      'barge||noun|BARJ|Latin>French|a large boat with a flat bottom, used to carry goods on rivers|The ____ carried coal down the river.',
      'humble||adjective|HUM-bul|Latin>French|not proud; modest|Even after winning, she stayed ____.',
      'breeze||noun|BREEZ|!This word probably comes from Spanish.|a light, gentle wind|A cool ____ blew in from the ocean.',
      'sprout||verb|SPROWT|Old English|to begin to grow|The seeds will ____ in a few days.',
      'alive||adjective|uh-LYVE|Old English|living; not dead|The plant is still ____ even though it lost its leaves.',
      'return||verb|rih-TURN|Latin>French|to come or go back|Please ____ your library books by Friday.',
      'footprints||noun|FOOT-prints|!The first part of this word is Old English, and the second came from Latin through French.|marks made by feet|We followed the ____ in the snow.',
      'gentle||adjective|JEN-tul|Latin>French|kind and soft; not rough|Be ____ when you hold the baby bird.',
      'pancake||noun|PAN-kayk|!This word was formed in English from two older words, one from Old English and one from Old Norse.|a flat, round cake cooked in a hot pan|I had a ____ with syrup for breakfast.',
      'sloth||noun|SLAWTH|Old English|a slow-moving animal that hangs upside down in trees|The ____ hung from the branch all afternoon.',
      'whistle||verb|WIS-ul|Old English|to make a high sound by blowing air through the lips|Can you ____ a tune?',
      'relax||verb|rih-LAKS|Latin|to rest and become less tense|After school I like to ____ on the couch.',
      'stout||adjective|STOWT|Germanic>French|strong and thick, or heavy in body|The ____ oak tree stood through the storm.',
      'guide||noun|GYDE|Germanic>French|a person who shows others the way|Our ____ led us through the museum.',
      'ginger||noun|JIN-jur|!Originally from an ancient language of India, this word went through Greek, Latin and French before becoming English.|a plant root with a hot, spicy taste, used in cooking|The cookies were flavored with ____.',
      'hiking||verb|HY-king|!This word comes from an English dialect; its earlier history is not known.|taking a long walk, especially in the country or the mountains|We went ____ in the Rocky Mountains.',
      'result||noun|rih-ZULT|Latin|something that happens because of something else|The flood was the ____ of heavy rain.',
      'tangy||adjective|TANG-ee|Old Norse|having a sharp, strong taste|The lemonade was sweet and ____.',
      'grumpily||adverb|GRUM-pih-lee|!This word was made in English, probably imitating the sound of grumbling.|in a cranky, bad-tempered way|"I don\'t want to get up," he said ____.',
      'seventy||noun|SEV-un-tee|Old English|the number 70; seven times ten|My grandmother turned ____ this year.',
      'soared||verb|SORD|Latin>French|flew high in the air|The eagle ____ above the canyon.'
    ],
    'Two Bee': [
      'buttons||noun|BUT-unz|Germanic>French|small, round pieces used to fasten clothes|My coat has four big ____ down the front.',
      'clever||adjective|KLEV-ur|!This word comes from Middle English, perhaps from a Scandinavian language.|quick to learn and understand; smart|The ____ fox found a way into the henhouse.',
      'invite||verb|in-VYTE|Latin>French|to ask someone to come to an event or place|I want to ____ my whole class to my party.',
      'carefully||adverb|KAIR-fuh-lee|Old English|with close attention, so as not to make mistakes or cause harm|She ____ carried the eggs to the kitchen.',
      'permit||verb|pur-MIT|Latin|to allow|Our school does not ____ phones in class.',
      'lunar||adjective|LOO-nur|Latin|having to do with the moon|The astronauts studied ____ rocks.',
      'woven||adjective|WOH-vun|Old English|made by lacing threads or strips over and under one another|The basket was ____ from dry grass.',
      'granola||noun|gruh-NOH-luh|!This word was first a trade name, probably made in English from "granule," which comes from Latin.|a breakfast food of toasted oats, nuts and dried fruit|I sprinkled ____ on my yogurt.',
      'laughter||noun|LAF-tur|Old English|the sound or act of laughing|The room filled with ____ at the funny joke.',
      'lounge||verb|LOWNJ|!The origin of this word is not known.|to sit or lie in a lazy, relaxed way|On Saturdays we like to ____ by the pool.',
      'duration||noun|duh-RAY-shun|Latin>French|the length of time something lasts|We stayed inside for the ____ of the storm.',
      'examine||verb|ig-ZAM-in|Latin>French|to look at closely and carefully|The doctor will ____ your sore throat.',
      'tissues||noun|TISH-ooz|Latin>French|pieces of soft, thin paper used to wipe the nose|Please pass me the box of ____.',
      'compromise||noun|KAHM-pruh-myze|Latin>French|an agreement in which each side gives up part of what it wants|My sister and I reached a ____ about which show to watch.',
      'bifocals||noun|BY-foh-kulz|Latin+|eyeglasses whose lenses have two parts, one for seeing up close and one for seeing far away|Grandpa put on his ____ to read the menu.',
      'geologist||noun|jee-AH-luh-jist|Greek+|a scientist who studies rocks and the history of the earth|The ____ explained how the canyon was formed.',
      'atmosphere||noun|AT-muh-sfeer|Greek+|the layer of gases that surrounds the earth|The rocket climbed out of the earth\'s ____.',
      'helium||noun|HEE-lee-um|Greek+|a very light gas used to fill balloons|The party balloons were filled with ____.',
      'annoyance||noun|uh-NOY-unss|Latin>French|the feeling of being bothered or irritated|The buzzing fly was a constant ____.',
      'cuddle||verb|KUD-ul|!The origin of this word is not known.|to hold close in a loving way|I like to ____ with my puppy.',
      'basement||noun|BAYSS-mint|!This word was formed in English from "base," which came from Greek through Latin and French.|the part of a building below the ground floor|We keep our old toys in the ____.',
      'butterflies||noun|BUT-ur-flyze|Old English|insects with large, often colorful wings|The ____ fluttered around the flowers.',
      'sniffling||verb|SNIF-ling|!This word was made in English, probably imitating the sound of sniffing.|breathing in noisily through the nose, as when crying or having a cold|She was ____ because she had a cold.',
      'awning||noun|AW-ning|!The origin of this word is not known.|a cloth or metal cover stretched over a window or door to keep off sun or rain|We stood under the store\'s ____ until the rain stopped.',
      'boycotting||verb|BOY-kah-ting|!This word comes from the name of Charles Boycott, a land agent in Ireland whom his neighbors refused to deal with in 1880.|refusing to buy from or deal with someone as a protest|The town is ____ the store until it lowers its prices.',
      'proclaim||verb|proh-KLAYM|Latin>French|to announce publicly|The king will ____ a holiday for the whole kingdom.',
      'warrior||noun|WOR-ee-ur|Germanic>French|a person who fights in battles; a soldier|The ____ raised his shield.',
      'salary||noun|SAL-uh-ree|Latin>French|money paid regularly for work|Her new job pays a good ____.',
      'jovial||adjective|JOH-vee-ul|Latin>French|cheerful and full of good humor|The ____ baker greeted every customer with a joke.',
      'dictionary||noun|DIK-shuh-nair-ee|Latin|a book that lists words in alphabetical order and tells what they mean|Look up the word in the ____.',
      'versus||preposition|VUR-sus|Latin|against, as in a game or contest|Tonight\'s game is the Eagles ____ the Hawks.',
      'marlin||noun|MAR-lin|!This word was made in English from the name of a pointed sailor\'s tool shaped like the fish\'s long snout.|a large ocean fish with a long, pointed upper jaw|The fisherman caught a huge blue ____.',
      'incident||noun|IN-suh-dunt|Latin>French|something that happens; an event|The principal asked about the ____ on the playground.',
      'cutlery||noun|KUT-luh-ree|Latin>French|knives, forks and spoons used for eating|Please set the table with plates and ____.',
      'bellowed||verb|BEL-ohd|Old English|shouted in a loud, deep voice|The coach ____ at the players from the sideline.',
      'disappointment||noun|dis-uh-POYNT-mint|Latin>French|the sad feeling when something you hoped for does not happen|The canceled trip was a big ____.',
      'suggested||verb|sug-JES-tid|Latin|offered an idea for someone to think about|My friend ____ that we go to the park.',
      'interruption||noun|in-tuh-RUP-shun|Latin>French|something that stops an activity for a time|The phone call was an ____ in the middle of dinner.',
      'puffy||adjective|PUF-ee|!This word was made in English, probably imitating the sound of a puff of breath.|swollen, or soft and full of air|Her eyes were ____ after she woke up.',
      'burlap||noun|BUR-lap|!The origin of this word is not known.|a rough, heavy cloth used for making bags|The potatoes came in a ____ sack.',
      'kelp||noun|KELP|!This word comes from Middle English; its earlier history is not known.|a large brown seaweed|Sea otters wrap themselves in ____ while they sleep.',
      'beneath||preposition|bih-NEETH|Old English|under; below|The cat is hiding ____ the bed.',
      'fickle||adjective|FIK-ul|Old English|changing often and without reason|The ____ weather turned from sunny to rainy in minutes.',
      'molten||adjective|MOHL-tun|Old English|melted by great heat|Hot ____ lava flowed down the side of the volcano.',
      'thimble||noun|THIM-bul|Old English|a small cap worn on the finger to push the needle when sewing|Grandma wore a ____ while she sewed the quilt.',
      'rigid||adjective|RIJ-id|Latin|stiff; not able to bend|The board was too ____ to bend.',
      'disappear||verb|dis-uh-PEER|Latin>French|to go out of sight|Watch the magician make the coin ____.',
      'inferior||adjective|in-FEER-ee-ur|Latin|lower in quality or rank|This cheap glue is ____ to the kind we used before.',
      'business||noun|BIZ-nis|Old English|the work of making, buying and selling things; a company|My aunt runs a small baking ____.',
      'lullaby||noun|LUL-uh-by|!This word was made in English from soothing sounds sung to babies.|a soft song sung to help a baby fall asleep|Mom sang a ____ to the baby.',
      'Halloween||noun|hal-uh-WEEN|!This word was formed in Scotland from "All Hallows\' Eve," the evening before All Saints\' Day; its parts are Old English.|October 31, a holiday when children dress in costumes and go trick-or-treating|I dressed up as a pirate for ____.',
      'Japanese||adjective|jap-uh-NEEZ|!This word was formed in English from "Japan," which came from Chinese through Malay.|of or from Japan|We ate sushi at a ____ restaurant.',
      'chisel||noun|CHIZ-ul|Latin>French|a metal tool with a sharp edge, used to cut wood or stone|The sculptor used a ____ to shape the marble.',
      'organism||noun|OR-guh-niz-um|Greek>Latin>French|a living thing, such as a plant or an animal|A bacterium is a tiny ____ made of one cell.',
      'truant||noun|TROO-unt|Celtic>French|a student who stays away from school without permission|The ____ was caught skipping class.',
      'chimpanzees||noun|chim-pan-ZEEZ|!This word comes from a Bantu language of Africa.|African apes that are very intelligent and live in groups|The ____ used sticks to dig for termites.',
      'concentrate||verb|KAHN-sun-trayt|Latin|to focus your thoughts and attention|It\'s hard to ____ when the TV is on.',
      'tiptoed||verb|TIP-tohd|!This word was formed in English by joining two older English words.|walked quietly on the tips of the toes|I ____ past my sleeping brother\'s room.',
      'wetlands||noun|WET-landz|Old English|land, such as a marsh or swamp, that is soaked with water|Many birds nest in the ____.',
      'property||noun|PRAH-pur-tee|Latin>French|something that is owned, such as land or a house|The fence marks the edge of our ____.',
      'tractor||noun|TRAK-tur|Latin|a powerful vehicle used to pull farm machines|The farmer drove the ____ across the field.',
      'relief||noun|rih-LEEF|Latin>French|the good feeling when worry or pain goes away|It was a ____ to find my lost dog.',
      'elite||adjective|ay-LEET|Latin>French|among the best or most skilled|Only ____ athletes compete in the Olympics.',
      'custody||noun|KUS-tuh-dee|Latin|the care and keeping of someone or something; also being held by the police|The police took the thief into ____.',
      'fierce||adjective|FEERSS|Latin>French|wild, violent or very strong|The ____ wind knocked down the tree.',
      'hurdler||noun|HURD-lur|Old English|a runner who races while jumping over barriers|The ____ cleared every barrier in the race.',
      'December||noun|dih-SEM-bur|Latin>French|the twelfth month of the year|It snowed on the first day of ____.',
      'reinstate||verb|ree-in-STAYT|!This word was formed in English from parts that come from Latin.|to put back into an earlier job or place|The club voted to ____ him as president.',
      'opposite||noun|AH-puh-zit|Latin>French|something that is completely different from something else|The word "hot" is the ____ of "cold."',
      'compliment||noun|KAHM-pluh-mint|Latin>Spanish>Italian>French|words of praise|My teacher gave me a ____ on my neat handwriting.',
      'investment||noun|in-VEST-mint|Latin|money put into something in the hope of earning more money|Buying the house was a good ____.',
      'fundraiser||noun|FUND-ray-zur|!This word was formed in English from "fund," which comes from Latin, and "raise," which comes from Old Norse.|an event held to collect money for a cause|Our school held a bake sale as a ____.',
      'quail||noun|KWAYL|Germanic>Latin>French|a small, plump bird that lives on the ground|A ____ ran across the path with her chicks.',
      'pamphlet||noun|PAM-flit|!This word comes from "Pamphilus," the title of a popular short poem written in Latin in the 1100s.|a thin booklet with paper covers|The nurse gave us a ____ about healthy eating.',
      'desperate||adjective|DES-puh-rit|Latin|having little hope and willing to try anything|The ____ hikers searched the desert for water.',
      'piñata||noun|peen-YAH-tuh|Latin>Italian>Spanish|a decorated container filled with candy and toys that is broken open with a stick at parties|The children took turns swinging at the ____.',
      'territory||noun|TAIR-uh-tor-ee|Latin|an area of land, especially one that belongs to or is controlled by someone|The wolves guarded their ____.',
      'monorail||noun|MAH-nuh-rayl|!This word was formed in English from a Greek part meaning "one" and "rail," which came from Latin through French.|a railway that runs on a single rail|We rode the ____ around the amusement park.',
      'alphabetical||adjective|al-fuh-BET-ih-kul|Greek>Latin|arranged in the order of the letters of the alphabet|The names are listed in ____ order.',
      'prejudice||noun|PREJ-uh-dis|Latin>French|an unfair opinion about a person or group, formed without good reason|We should judge people by their actions, not by ____.',
      'cartridge||noun|KAR-trij|Latin>Italian>French|a small case that holds something, such as ink for a printer|The printer needs a new ink ____.',
      'fertilizer|fertiliser*|noun|FUR-tuh-ly-zur|Latin>French|a substance added to soil to help plants grow|The farmer spread ____ on the cornfield.',
      'sorceress||noun|SOR-suh-ris|Latin>French|a woman who uses magic; a witch|The ____ cast a spell on the castle.',
      'singularity||noun|sing-gyuh-LAIR-uh-tee|Latin>French|the state of being unusual or one of a kind; also the point inside a black hole where matter is crushed together|Scientists believe there is a ____ at the center of a black hole.',
      'battalion||noun|buh-TAL-yun|Latin>Italian>French|a large group of soldiers|The ____ marched across the field.',
      'perimeter||noun|puh-RIM-uh-tur|Greek>Latin|the distance around the outside of a shape or area|We measured the ____ of the garden to buy fencing.',
      'meticulous||adjective|muh-TIK-yuh-lus|Latin|very careful about small details|She is ____ about keeping her room neat.',
      'megahertz||noun|MEG-uh-hurts|!This word was formed in English from a Greek part meaning "great" and the name of the German scientist Heinrich Hertz.|a unit of frequency equal to one million cycles a second|The radio station broadcasts at 98.5 ____.',
      'insurrection||noun|in(t)-suh-REK-shun|Latin>French|an act of rising up against a government or another authority|The army was sent to put down the ____.',
      'fascism||noun|FASH-iz-um|Latin>Italian|a kind of government in which a dictator has total power and anyone who disagrees is crushed|Many countries fought against ____ in World War II.',
      'reservoir||noun|REZ-urv-wahr|Latin>French|a lake, often made by people, where water is stored|The town gets its drinking water from a ____.',
      'carrion||noun|KAIR-ee-un|Latin>French|the flesh of a dead animal|Vultures circled overhead looking for ____.',
      'elliptical||adjective|ih-LIP-tih-kul|Greek>Latin|shaped like an oval|The planets travel around the sun in ____ paths.',
      'cemetery||noun|SEM-uh-tair-ee|Greek>Latin|a place where the dead are buried|Flowers were placed on the graves in the ____.',
      'stragglers||noun|STRAG-lurz|!This word comes from Middle English; its earlier history is not known.|people or animals that fall behind the rest of a group|The teacher waited for the ____ to catch up.',
      'exploratory||adjective|ik-SPLOR-uh-tor-ee|Latin|done to find out more about something|The doctor ordered an ____ test to learn what was wrong.',
      'integrity||noun|in-TEG-ruh-tee|Latin>French|the quality of being honest and doing what is right|She showed ____ when she returned the wallet she found.',
      'solidarity||noun|sah-luh-DAIR-uh-tee|Latin>French|the unity of a group whose members share the same goals|The workers stood together in ____.',
      'segregation||noun|seg-rih-GAY-shun|Latin|the separation of people into groups, especially by race|Rosa Parks helped end ____ on city buses.',
      'apprentice||noun|uh-PREN-tis|Latin>French|a person who learns a trade by working with a skilled worker|The blacksmith\'s ____ learned to shape horseshoes.',
      'glamorous||adjective|GLAM-uh-rus|!This word comes from Scottish English, where "glamour" first meant a magic spell; "glamour" is an old form of the word "grammar."|exciting and attractive in a fancy way|The movie star wore a ____ gown.',
      'fictitious||adjective|fik-TISH-us|Latin|made up; not real|The story takes place in a ____ town in the mountains.',
      'collateral||noun|kuh-LAT-uh-rul|Latin|something valuable promised to a lender to make sure a loan is paid back|He used his car as ____ for the loan.',
      'precedent||noun|PRES-uh-dunt|Latin>French|an earlier action or decision used as an example for later ones|The judge\'s ruling set a ____ for future cases.',
      'haddock||noun|HAD-uk|!This word comes from Middle English; its earlier history is not known.|a food fish of the North Atlantic, related to the cod|We had fried ____ and chips for dinner.',
      'cosmodrome||noun|KAHZ-muh-drohm|!This word was formed in Russian from Greek parts meaning "world" and "racecourse."|a place from which spacecraft are launched, especially in Russia|The rocket lifted off from the ____ in Kazakhstan.',
      'regolith||noun|REG-uh-lith|Greek+|the layer of loose rock and dust that covers solid rock, as on the moon|The astronauts\' boots sank into the lunar ____.',
      'pheasants||noun|FEZ-unts|Greek>Latin>French|large birds with long tails, often hunted for food|The ____ ran through the tall grass.',
      'duende||noun|doo-EN-day|!This word comes from Spanish, where it first meant a spirit that lives in a house.|the power to deeply move people through art, especially in flamenco music and dance|The flamenco dancer performed with great ____.|doo en day',
      'matrilineal||adjective|ma-truh-LIN-ee-ul|Latin|tracing a family through the mother\'s side|In a ____ society, children belong to their mother\'s clan.',
      'glaucoma||noun|glaw-KOH-muh|Greek>Latin|an eye disease in which pressure inside the eye damages sight|The eye doctor tested Grandpa for ____.',
      'staccato||adverb|stuh-KAH-toh|Italian|played with short, sharp breaks between the notes|The pianist played the notes ____.',
      'dachshund||noun|DAHKS-hoont|German|a small dog with a long body and very short legs|Our ____ can barely climb the stairs.',
      'albino||noun|al-BY-noh|Latin>Portuguese|a person or animal born without the normal color in the skin, hair and eyes|The ____ deer had white fur and pink eyes.',
      'indigo||noun|IN-dih-goh|Greek>Latin>Spanish|a deep blue color, or the dye from a plant that makes it|The jeans were dyed ____.',
      'Oregon||noun|OR-ih-gun|!The origin of this state\'s name is not known for certain.|a state in the northwestern United States|Portland is the largest city in ____.',
      'calico||noun|KAL-ih-koh|!This word comes from Calicut, a city in India from which the cloth was shipped.|a cotton cloth printed with a small pattern; also a cat with white, black and orange patches|Our ____ cat has orange, black and white patches.',
      'tortillas||noun|tor-TEE-yuz|Latin>Spanish|thin, flat, round breads made from corn or flour|We wrapped the beans in warm ____.',
      'synthetic||adjective|sin-THET-ik|Greek|made by people from chemicals, not found in nature|The jacket is made of a ____ material that keeps out the rain.',
      'salamanders||noun|SAL-uh-man-durz|Greek>Latin>French|small animals that look like lizards but have smooth, moist skin|We found ____ under a log by the creek.',
      'convertible||noun|kun-VUR-tuh-bul|Latin>French|a car with a top that can be folded back or taken off|We drove the ____ with the top down.',
      'initiation||noun|ih-nish-ee-AY-shun|Latin|the act of starting something, or of being made a member of a group|The new members went through an ____ ceremony.',
      'materialize|materialise*|verb|muh-TEER-ee-uh-lyze|Latin>French|to appear suddenly; to become real|The bus seemed to ____ out of the fog.',
      'hypothermia||noun|hy-poh-THUR-mee-uh|Greek+|a dangerously low body temperature|The lost hikers were treated for ____ after a night in the cold.',
      'arthritis||noun|ar-THRY-tis|Greek>Latin|a disease that makes the joints swollen and painful|Grandma\'s ____ makes her knees ache.',
      'pentathlete||noun|pen-TATH-leet|Greek+|an athlete who competes in a contest of five different events|The ____ ran, swam, fenced, rode and shot in a single day.',
      'predecessor||noun|PRED-uh-ses-ur|Latin>French|a person who held a job or office before someone else|The new mayor thanked her ____ for his hard work.',
      'conscious||adjective|KAHN-shus|Latin|awake and aware of what is happening|The patient was ____ during the whole operation.',
      'piteously||adverb|PIT-ee-us-lee|Latin>French|in a way that makes people feel pity|The lost puppy whimpered ____ outside the door.',
      'iridium||noun|ih-RID-ee-um|Greek+|a hard, silvery-white metal that is a chemical element|The tip of the pen was made of ____.',
      'rendezvous||noun|RAHN-day-voo|French|a planned meeting at a certain time and place|The spies planned a midnight ____ at the bridge.',
      'ridiculous||adjective|rih-DIK-yuh-lus|Latin|so silly that it makes people laugh|The clown wore a ____ hat.',
      'bratwurst||noun|BRAHT-wurst|German|a German sausage made of pork|We grilled ____ at the picnic.',
      'rebuttal||noun|rih-BUT-ul|!This word was formed in English from "rebut," which came from French.|an argument that tries to prove another argument wrong|The debate team prepared a strong ____.',
      'sputnik||noun|SPUT-nik|Russian|a satellite, especially one of the first ones launched by the Soviet Union|The first ____ went into orbit in 1957.',
      'civilian||noun|suh-VIL-yun|Latin>French|a person who is not in the military or the police|After the war, the soldier went back to life as a ____.',
      'Caesar||noun|SEE-zur|Latin|a title of the Roman emperors, taken from the family name of Rome\'s most famous general; also a salad of romaine lettuce with a creamy dressing|Julius ____ was a famous leader of ancient Rome.',
      'suspension||noun|suh-SPEN-shun|Latin>French|the act of stopping something for a time; also the springs that hold up a car|The player got a two-game ____ for fighting.',
      'snarkiness||noun|SNAR-kee-nis|!This word was made in English, probably imitating the sound of a snort or a snarl.|a rude, sarcastic way of speaking|Her ____ made her brother roll his eyes.',
      'mascara||noun|mas-KAIR-uh|!This word comes from Spanish or Italian and may go back to Arabic.|makeup used to darken the eyelashes|She put on ____ before the dance.',
      'magnesium||noun|mag-NEE-zee-um|Greek>Latin|a light, silvery-white metal that burns with a bright white light|Our bodies need ____ to keep our muscles healthy.',
      'optometrist||noun|ahp-TAH-muh-trist|Greek+|a person who examines eyes and prescribes glasses|The ____ said I need glasses to read the board.',
      'schnauzer||noun|SHNOW-zur|German|a German dog with a wiry coat and a beard on its muzzle|Our ____ has bushy eyebrows and a beard.',
      'persnickety||adjective|pur-SNIK-uh-tee|!This word comes from a Scottish word, "pernickety"; where that came from is not known.|very fussy about small details|My cat is ____ about what food she eats.',
      'Senegal||noun|sen-ih-GAWL|!The country is named after the river that forms its northern border; where that name came from is not known for certain.|a country on the west coast of Africa|Dakar is the capital of ____.',
      'Polaroid||noun|POH-luh-royd|!This word was made in English as a trademark, from "polar" and a Greek ending meaning "like."|a camera that prints a photograph within minutes, or a photo it makes|We took a ____ at the party and watched it develop.',
      'arnica||noun|AR-nih-kuh|!This word comes from New Latin; its earlier history is not known.|a plant with yellow flowers, used in creams for bruises|Mom rubbed ____ cream on my bruised knee.',
      'adrenaline||noun|uh-DREN-uh-lin|Latin+|a hormone the body makes when a person is excited or afraid, which makes the heart beat faster|Riding the roller coaster gave me a rush of ____.',
      'romerillo||noun|roh-meh-REE-yoh|Latin>Spanish|a plant of the daisy family with small white flowers, found in warm parts of the Americas and used as a medicinal herb|In Cuba, ____ grows along roadsides and in gardens.|roh meh ree yoh',
      'Aeolus||noun|EE-uh-lus|Greek>Latin|the keeper of the winds in Greek mythology|In the Odyssey, ____ gives Odysseus a bag that holds the winds.'
    ],
    'Three Bee': [
      'newt||noun|NOOT|!This word comes from Old English, where it began with a vowel; an n moved over from the word "an" in front of it.|a small salamander that lives partly in water|We found a ____ in the pond.',
      'generosity||noun|jen-uh-RAH-suh-tee|Latin>French|the quality of being willing to give and share|Thank you for your ____ in giving to the food drive.',
      'wallowing||verb|WAH-loh-ing|Old English|rolling around in mud or water; also enjoying a feeling too much|The pigs were ____ in the mud.',
      'mewling||verb|MYOO-ling|!This word was made in English, imitating the cry of a kitten or a baby.|crying weakly, like a young kitten|We heard a kitten ____ under the porch.',
      'panoramic||adjective|pan-uh-RAM-ik|Greek+|giving a wide view in every direction|From the tower we had a ____ view of the city.',
      'gauntlets||noun|GAWNT-lits|Germanic>French|heavy gloves, often with long cuffs, once worn with armor|The knight wore steel ____.',
      'appetizing||adjective|AP-uh-ty-zing|Latin>French|looking or smelling good enough to eat|The fresh bread smelled very ____.',
      'prospective||adjective|pruh-SPEK-tiv|Latin|likely to become; expected|The ____ students toured the college campus.',
      'preconception||noun|pree-kun-SEP-shun|Latin|an opinion formed before having real knowledge|Meeting her changed my ____ about the new girl.',
      'hemisphere||noun|HEM-uh-sfeer|Greek>Latin|one half of the earth, as divided by the equator or by a line from pole to pole|Australia is in the Southern ____.',
      'reluctance||noun|rih-LUK-tunss|Latin|the feeling of not wanting to do something|He showed ____ to jump into the cold water.',
      'propeller||noun|pruh-PEL-ur|Latin|a device with turning blades that moves a boat or an airplane|The airplane\'s ____ began to spin.',
      'settee||noun|seh-TEE|Old English|a long seat with a back, for two or more people|Grandma sat on the ____ by the window.',
      'finesse||noun|fuh-NESS|French|delicate skill|The pianist played with great ____.',
      'curriculum||noun|kuh-RIK-yuh-lum|Latin|the courses of study offered by a school|Our school added coding to the ____.',
      'enigmatic||adjective|en-ig-MAT-ik|Greek>Latin|mysterious and hard to understand|The Mona Lisa has an ____ smile.',
      'hypothesis||noun|hy-PAH-thuh-sis|Greek|an idea that can be tested by experiments|My ____ is that plants grow faster with more light.',
      'thrummed||verb|THRUMD|!This word was made in English, imitating the sound of strumming.|made a steady humming or strumming sound|Rain ____ on the tin roof all night.',
      'burnished||adjective|BUR-nisht|Germanic>French|polished until shiny|The knight\'s ____ armor gleamed in the sun.',
      'imperial||adjective|im-PEER-ee-ul|Latin>French|having to do with an empire or an emperor|The ____ palace was home to the emperor.',
      'generator||noun|JEN-uh-ray-tur|Latin|a machine that makes electricity|When the power went out, we turned on the ____.',
      'Doberman||noun|DOH-bur-mun|!This word comes from the name of the German tax collector who first bred these dogs in the 1800s.|a large, strong dog with a smooth black-and-tan coat, often used as a guard dog|The ____ barked at the mail carrier.',
      'inanimate||adjective|in-AN-uh-mit|Latin|not alive|A rock is an ____ object.',
      'sentinels||noun|SEN-tuh-nulz|Latin>Italian>French|guards who keep watch|Two ____ stood guard at the castle gate.',
      'subscription||noun|sub-SKRIP-shun|Latin|an order to receive something regularly, paid for ahead of time|I have a ____ to a science magazine.',
      'procession||noun|pruh-SESH-un|Latin>French|a group of people moving forward in an orderly way|The wedding ____ moved slowly down the aisle.',
      'seminal||adjective|SEM-uh-nul|Latin>French|having a strong influence on later ideas or works|Darwin wrote a ____ book about evolution.',
      'consulate||noun|KAHN-suh-lit|Latin|the office of an official sent by a government to look after its citizens in a foreign city|She went to the ____ to renew her passport while she lived abroad.',
      'modish||adjective|MOH-dish|!This word was formed in English from "mode," which came from Latin through French.|fashionable; stylish|She wore a ____ hat to the party.',
      'unconscious||adjective|un-KAHN-shus|Latin|not awake or aware|The boxer was knocked ____.',
      'foliage||noun|FOH-lee-ij|Latin>French|the leaves of a plant or tree|The autumn ____ was red and gold.',
      'quizzically||adverb|KWIZ-ih-kuh-lee|!This word was formed in English from "quiz," whose origin is not known.|in a way that shows you are puzzled or questioning|The dog tilted its head and looked at me ____.',
      'increments||noun|IN-kruh-munts|Latin|small amounts by which something grows|The teacher made the problems harder in small ____.',
      'reassurance||noun|ree-uh-SHUR-unss|Latin>French|words or actions that take away fear or doubt|The nurse\'s smile gave me ____ before the shot.',
      'censers||noun|SEN-surz|Latin>French|containers in which incense is burned|The priests swung ____ during the ceremony.',
      'embankment||noun|im-BANK-mint|!This word was formed in English from "bank," which comes from Old Norse.|a raised bank of earth or stone, as along a river or a railroad|The train ran along a high ____.',
      'mortar||noun|MOR-tur|Latin>French|a mixture of cement, sand and water that holds bricks together|The mason spread ____ between the bricks.',
      'persistent||adjective|pur-SIS-tunt|Latin|keeping on firmly in spite of difficulty|The ____ puppy kept begging until I gave it a treat.',
      'dominion||noun|duh-MIN-yun|Latin>French|the power to rule; also the land that is ruled|The king had ____ over all the land.',
      'lemmings||noun|LEM-ingz|Norwegian|small, furry Arctic animals with short tails, related to mice|The ____ scurried across the tundra.',
      'frequency||noun|FREE-kwun-see|Latin|how often something happens|The ____ of earthquakes in the area has increased.',
      'blithely||adverb|BLYTHE-lee|Old English|in a happy, carefree way, without thinking about trouble|He ____ skipped down the road, ignoring the storm clouds.',
      'tenuous||adjective|TEN-yoo-us|Latin|weak or thin; not very strong|The climber kept a ____ grip on the rock.',
      'saxophone||noun|SAK-suh-fohn|!This word comes from the name of Adolphe Sax, the Belgian who invented the instrument, and a Greek part meaning "sound."|a curved metal wind instrument played with a reed|He played the ____ in the jazz band.',
      'canter||verb|KAN-tur|!This word is short for the name of an English cathedral city that pilgrims rode to at an easy pace.|to run at a smooth pace slower than a gallop|The horses began to ____ across the meadow.',
      'cuisine||noun|kwih-ZEEN|Latin>French|a style of cooking|Italian ____ is famous for its pasta.',
      'influenza||noun|in-floo-EN-zuh|Latin>Italian|a catching illness that causes fever, aches and a cough; the flu|Many students missed school because of ____.',
      'odorant|odourant*|noun|OH-duh-runt|Latin>French|a substance that gives off a smell|Gas companies add an ____ to natural gas so that leaks can be smelled.',
      'crocheted||verb|kroh-SHAYD|Germanic>French|made with yarn and a needle with a hook at its end|Grandma ____ a blanket for the baby.',
      'apologetic||adjective|uh-pah-luh-JET-ik|Greek>Latin>French|showing that you are sorry|He gave an ____ smile after he bumped into me.',
      'lapels||noun|luh-PELZ|!This word was formed in English from "lap," which comes from Old English.|the folded-back parts at the front of a coat or jacket|He pinned a flower to one of his jacket\'s ____.',
      'unrelenting||adjective|un-rih-LEN-ting|Latin>French|not stopping or easing up|The ____ heat lasted all summer.',
      'arsonists||noun|AR-suh-nists|Latin>French|people who set fire to property on purpose|The ____ were arrested for starting the warehouse fire.',
      'authority||noun|uh-THOR-uh-tee|Latin>French|the power to give orders and make decisions|The principal has the ____ to close the school.',
      'decisively||adverb|dih-SY-siv-lee|Latin>French|in a firm, clear way, with no doubt|The team won the game ____, 10 to 0.',
      'auditory||adjective|AW-duh-tor-ee|Latin|having to do with hearing|The ____ nerve carries sound signals to the brain.',
      'self-sufficient||adjective|self-suh-FISH-unt|!The first part of this word is Old English, and the second came from Latin through French.|able to take care of yourself without help from others|The farm family was ____ and grew all its own food.',
      'conspicuous||adjective|kun-SPIK-yoo-us|Latin|very easy to see or notice|His bright orange hat was ____ in the crowd.',
      'perpendicular||adjective|pur-pun-DIK-yuh-lur|Latin>French|meeting another line at a right angle|The two streets are ____ to each other.',
      'torrential||adjective|tor-EN-shul|Latin>French|falling or flowing fast and in great amounts|The ____ rain flooded the streets.',
      'sauntered||verb|SAWN-turd|!This word comes from Middle English; its earlier history is not known.|walked in a slow, relaxed way|The cat ____ across the room as if it owned the house.',
      'juniper||noun|JOO-nuh-pur|Latin|an evergreen shrub or tree with cones that look like berries|A ____ grew beside the trail.',
      'palazzo||noun|puh-LAHT-soh|Latin>Italian|a large, grand building such as a palace, especially in Italy|The tourists visited a ____ in Florence.',
      'irrelevant||adjective|ih-REL-uh-vunt|Latin|not connected to what is being talked about|His question was ____ to our science lesson.',
      'diplomatically||adverb|dip-luh-MAT-ih-kuh-lee|Greek>Latin>French|in a tactful way that avoids upsetting people|She ____ told her friend that the hat did not suit him.',
      'calibrate||verb|KAL-uh-brayt|!This word was formed in English from "caliber," which probably came from Arabic through Italian and French.|to adjust a measuring tool so that it reads correctly|We must ____ the scale before we weigh the samples.',
      'credenza||noun|krih-DEN-zuh|Latin>Italian|a long, low cabinet, often used for storage in an office or dining room|The printer sits on the ____ behind her desk.',
      'comprehensible||adjective|kahm-prih-HEN-suh-bul|Latin|able to be understood|The teacher made the hard lesson ____.',
      'trenchant||adjective|TREN-chunt|Latin>French|sharp, clear and forceful|The critic\'s ____ review pointed out every flaw.',
      'despondent||adjective|dih-SPAHN-dunt|Latin|very sad and without hope|He was ____ after his team lost the championship.',
      'echolocation||noun|ek-oh-loh-KAY-shun|Greek+Latin|finding things by sending out sounds and listening for their echoes|Bats use ____ to find insects in the dark.',
      'conflagration||noun|kahn-fluh-GRAY-shun|Latin|a very large, destructive fire|The ____ burned down half the city.',
      'thermotaxis||noun|thur-muh-TAK-sis|Greek+|the movement of a living thing toward or away from heat|The tiny worms showed ____ by moving toward the warm side of the dish.',
      'inaugurate||verb|ih-NAW-gyuh-rayt|Latin|to put into office with a formal ceremony; also to begin officially|The country will ____ a new president in January.',
      'bioluminescence||noun|by-oh-loo-muh-NES-unss|Greek+Latin|light given off by living things, such as fireflies|The waves glowed blue with ____.',
      'chickadee||noun|CHIK-uh-dee|!This word was made in English, imitating the bird\'s call.|a small gray bird with a black cap|A ____ landed on our bird feeder.',
      'asymmetric||adjective|ay-suh-MET-rik|Greek|not the same on both sides|The modern building had an ____ shape.',
      'shar-pei||noun|shar-PAY|!This word comes from Chinese words meaning "sand skin."|a Chinese dog with loose, wrinkled skin and a bristly coat|The ____ puppy was covered in wrinkles.|shar pay',
      'endothermy||noun|EN-duh-thur-mee|Greek+|the ability of an animal to keep its body warm by making its own heat|Birds and mammals stay warm in winter through ____.',
      'éclair||noun|ay-KLAIR|French|a long pastry filled with cream and topped with chocolate|I ate a chocolate ____ at the bakery.',
      'irascibility||noun|ih-ras-uh-BIL-uh-tee|Latin>French|the quality of getting angry easily|The old sailor was known for his ____.',
      'a cappella||adverb|ah-kuh-PEL-uh|Latin>Italian|sung without instruments|The choir sang the song ____.',
      'Amharic||noun|am-HAIR-ik|!This word comes from the name of a region of Ethiopia.|the main language of government and business in Ethiopia|Many people in Ethiopia\'s capital speak ____.',
      'Gloucester||noun|GLAH-stur|!This English place name comes from the Roman town of Glevum and an Old English word for a Roman fort.|a city in western England; also a fishing town in Massachusetts|The ship sailed home to ____, Massachusetts, with a hold full of fish.',
      'prosciutto||noun|proh-SHOO-toh|Latin>Italian|a thinly sliced Italian ham that is dried and not cooked|We wrapped melon in slices of ____.',
      'chitinous||adjective|KY-tuh-nus|Greek>French|made of chitin, the hard material in the shells of insects and crabs|The beetle\'s ____ shell protects its body.',
      'Krio||noun|KREE-oh|!This name comes from "Creole," a word that came from Portuguese through Spanish and French.|an English-based language spoken in Sierra Leone|In Freetown, many people speak ____.',
      'Addis Ababa||noun|AD-is AB-uh-buh|!This name comes from Amharic words meaning "new flower."|the capital city of Ethiopia|The capital of Ethiopia is ____.',
      'protectorate||noun|pruh-TEK-tuh-rit|Latin|a country protected and partly controlled by a stronger country|The island was once a British ____.',
      'pulmonary||adjective|PUL-muh-nair-ee|Latin|having to do with the lungs|The doctor treats ____ diseases such as asthma.',
      'approximation||noun|uh-prahk-suh-MAY-shun|Latin|an estimate that is close to the exact amount|The number 3 is a rough ____ of pi.',
      'glycerin|glycerine**|noun|GLIS-uh-rin|Greek>French|a sweet, thick, colorless liquid used in soaps and lotions|The soap was made with ____ to keep skin soft.',
      'alabaster||noun|AL-uh-bas-tur|Greek>Latin>French|a smooth, white stone used for carving|The statue was carved from ____.',
      'arugula||noun|uh-ROO-guh-luh|Latin>Italian|a leafy green with a peppery taste, eaten in salads|I like ____ in my salad.',
      'vibrometer||noun|vy-BRAH-muh-tur|Latin+Greek|an instrument that measures vibrations|The engineer used a ____ to check the bridge for shaking.',
      'mayonnaise||noun|MAY-uh-nayz|French|a creamy sauce made from egg yolks, oil and vinegar|I spread ____ on my sandwich.',
      'sputum||noun|SPYOO-tum|Latin|mucus coughed up from the lungs|The doctor tested a sample of ____ for germs.',
      'cerulean||adjective|suh-ROO-lee-un|Latin|deep sky blue|The lake was a beautiful ____ color.',
      'cul-de-sac||noun|KUL-dih-sak|French|a street closed at one end, with a circle for turning around|We play ball in the ____ in front of our house.',
      'electrolytes||noun|ih-LEK-truh-lytes|Greek+|substances, such as salts, that carry electric charges in the body and help it work|Sports drinks replace the ____ you lose when you sweat.',
      'ototoxic||adjective|oh-tuh-TAHK-sik|Greek+|harmful to the ears or to hearing|Some medicines are ____ and can damage hearing.',
      'Aphrodite||noun|af-ruh-DY-tee|Greek|the Greek goddess of love and beauty|In Greek myths, ____ rose from the foam of the sea.',
      'bogong moth||noun|BOH-gong MAWTH|!The first part of this name comes from an Aboriginal language of Australia, and "moth" is Old English.|a brown Australian moth that flies hundreds of miles to spend the summer in cool mountain caves|Each spring the ____ flies to the Australian Alps.',
      'yakuza||noun|yah-KOO-zuh|Japanese|a Japanese crime gang, or a member of one|The movie was about a ____ gang in Tokyo.',
      'sensilla||noun|sen-SIL-uh|Latin|small sense organs on insects, such as hairs that sense touch or smell|A butterfly tastes with ____ on its feet.',
      'eponymous||adjective|ih-PAH-nuh-mus|Greek|giving its name to something, or named after someone|The band\'s ____ first album was named after the band itself.',
      'Presbyterian||adjective|prez-buh-TEER-ee-un|Greek>Latin|of a Protestant church governed by elected elders|We went to a wedding at the ____ church.',
      'lactobacillus||noun|lak-toh-buh-SIL-us|Latin|a kind of bacteria that turns sugar into lactic acid and is used to make yogurt|Yogurt is made with helpful bacteria such as ____.',
      'spes phthisica||noun|SPEEZ TIZ-ih-kuh|!This phrase comes from Latin, and its second word came from Greek.|a hopeful, cheerful mood seen in some people with tuberculosis even as the disease grows worse|Doctors once wrote about ____, the strange hope of patients with tuberculosis.|speez tizz ick uh',
      'Delaware||noun|DEL-uh-wair|!This state is named after Lord De La Warr, an English governor of the Virginia colony.|a small state on the Atlantic coast of the United States|The first state to approve the U.S. Constitution was ____.',
      'undulating||adjective|UN-juh-lay-ting|Latin|moving or shaped in smooth waves|The prairie grass made ____ waves in the wind.',
      'phantasmal||adjective|fan-TAZ-mul|Greek>Latin>French|like a ghost; not real|A ____ shape floated across the dark hall.',
      'brazier|brasier**|noun|BRAY-zhur|French|a metal pan or stand that holds burning coals|We warmed our hands over the ____.',
      'arachnid||noun|uh-RAK-nid|Greek>Latin|an animal with eight legs, such as a spider, scorpion or tick|A scorpion is an ____, not an insect.',
      'pathologically||adverb|path-uh-LAH-jih-kuh-lee|Greek+|in a way that comes from disease or is beyond normal control|The character in the story was ____ afraid of germs.',
      'affinities||noun|uh-FIN-uh-teez|Latin>French|natural likings or attractions; close connections|The two friends share ____ for art and music.',
      'embodiment||noun|im-BAH-dee-mint|!This word was formed in English from "body," which comes from Old English.|a person or thing that is a perfect example of an idea or quality|The firefighter was the ____ of courage.',
      'porpoises||noun|POR-puh-siz|Latin>French|sea animals related to whales and dolphins, with blunt snouts|We watched ____ leap through the waves beside our boat.',
      'psychological||adjective|sy-kuh-LAH-jih-kul|Greek+|having to do with the mind|Stress can have ____ effects as well as physical ones.',
      'assemblage||noun|uh-SEM-blij|Latin>French|a collection of things or people gathered together; also art made from found objects|The artist made an ____ of old toys and bottle caps.',
      'leprosy||noun|LEP-ruh-see|Greek>Latin|a disease that damages the skin and nerves|Medicine can now cure ____.',
      'eureka||interjection|yoo-REE-kuh|Greek|a cry of joy at finding or discovering something|"____!" shouted Archimedes when he solved the problem.',
      'annelids||noun|AN-uh-lidz|Latin>French|worms whose bodies are made of rings, such as earthworms and leeches|Earthworms and leeches are ____.',
      'kerosene|kerosine**|noun|KAIR-uh-seen|Greek+|a thin oil burned as fuel in lamps and heaters|The old lantern burned ____.',
      'Pennsylvania||noun|pen-sul-VAY-nyuh|!This state is named after Admiral William Penn, the father of its founder, with a Latin word meaning "woods."|a state in the northeastern United States|The Liberty Bell is in Philadelphia, ____.',
      'ampulla||noun|am-PUL-uh|Latin|a small flask or bottle, especially one used in church; also a pouch-like swelling in the body|The priest poured oil from a small ____.',
      'solenodon||noun|suh-LEN-uh-dahn|Greek+|a rare, shrew-like animal of Cuba and Hispaniola with a long snout and a venomous bite|The ____ comes out at night to hunt insects.',
      'Sierra Leone||noun|see-AIR-uh lee-OHN|!This name comes from Portuguese words meaning "lion mountains."|a country on the west coast of Africa|Freetown is the capital of ____.',
      'Bildungsroman||noun|BIL-doongz-roh-mahn|German|a novel about a young person growing up|A story that follows a boy from childhood to adulthood is a ____.',
      'vibrissae||noun|vy-BRIS-ee|Latin|stiff hairs, such as a cat\'s whiskers, that help an animal sense things|A cat uses its ____ to feel its way in the dark.',
      'phenomenon||noun|fih-NAH-muh-nahn|Greek>Latin|an event or fact that can be seen or observed, especially an unusual one|A rainbow is a natural ____.',
      'alleviate||verb|uh-LEE-vee-ayt|Latin|to make pain or trouble easier to bear|An ice pack will ____ the swelling.',
      'legation||noun|lih-GAY-shun|Latin|a group of officials sent to represent a government in another country, or the building where they work|The ____ was smaller than an embassy.',
      'diffidence||noun|DIF-uh-dunss|Latin|shyness that comes from a lack of self-confidence|Her ____ kept her from raising her hand.',
      'butane||noun|BYOO-tayn|!This word was formed in English from "butyric acid," whose name comes from the Greek and Latin words for butter.|a gas used as fuel in lighters and camp stoves|The camp stove runs on ____.',
      'cataract||noun|KAT-uh-rakt|Greek>Latin|a cloudy area in the lens of the eye; also a large waterfall|Grandpa had surgery to remove a ____ from his eye.',
      'quiche||noun|KEESH|German>French|a pie filled with eggs, cream and cheese, and often meat or vegetables|We had spinach ____ for brunch.',
      'euphemism||noun|YOO-fuh-miz-um|Greek|a mild word used in place of one that may seem harsh, such as "passed away" for "died"|"Let go" is a ____ for being fired from a job.',
      'acolyte||noun|AK-uh-lyte|Greek>Latin>French|a helper, especially one who assists a priest during a church service|The ____ lit the candles before the service.',
      'innocuous||adjective|ih-NAHK-yoo-us|Latin|harmless|The snake looked scary but was ____.',
      'Tripoli||noun|TRIP-uh-lee|!This name comes from Greek words meaning "three cities."|the capital city of Libya|The capital of Libya is ____.',
      'neurological||adjective|noor-uh-LAH-jih-kul|Greek+|having to do with the nerves and the brain|The doctor ran ____ tests after the fall.',
      'mysticetes||noun|MIS-tuh-seets|Greek+|whales that have baleen plates instead of teeth, such as the blue whale|Blue whales and humpbacks are ____.',
      'Eritrea||noun|air-ih-TRAY-uh|!This name comes from the Latin name for the Red Sea, which came from Greek.|a country in northeast Africa on the Red Sea|Asmara is the capital of ____.',
      'forsythia||noun|fur-SITH-ee-uh|!This word comes from the last name of a Scottish gardener of the 1700s.|a shrub with bright yellow flowers that bloom in early spring|The ____ bloomed bright yellow in March.',
      'salicylic acid||noun|sal-uh-SIL-ik AS-id|!The first word was formed from the Latin word for willow, since this acid was first made from willow bark.|a substance used in medicines for pain and in creams for the skin|The acne cream contains ____.',
      'stomatopods||noun|stoh-MAT-uh-pahdz|Greek+|mantis shrimp and their relatives, sea animals with powerful striking claws|Some ____ strike hard enough to crack a crab\'s shell.',
      'frankincense||noun|FRANK-in-sens|!This word came from French, where it meant "pure incense"; "incense" comes from Latin.|a sweet-smelling resin from a tree, burned as incense|The wise men brought gold, ____ and myrrh.',
      'trichobothria||noun|trik-uh-BAH-three-uh|Greek+|long, very fine hairs on spiders and other arthropods that sense movement in the air|A spider feels the air move with its ____.',
      'Cappadocia||noun|kap-uh-DOH-shuh|!This name came through Greek and Latin and may go back to an older Persian name.|a region in central Turkey known for its towers of rock called fairy chimneys|We rode a hot air balloon over the rock towers of ____.'
    ]
  };
  // The grade pages of the same list (Tim's photos, 2026-12-17): the words Scripps picked as each grade's classroom bee
  // list, all of them among the words above. A word's grade is a filter of its own ('5th grade'), beside its Bee.
  var GRADES = {
    5: 'Halloween compliment compromise incident Japanese investment bifocals cutlery chisel fundraiser geologist bellowed organism quail atmosphere disappointment truant pamphlet helium suggested chimpanzees desperate annoyance interruption concentrate piñata territory stragglers albino ridiculous monorail exploratory indigo bratwurst alphabetical integrity Oregon rebuttal prejudice solidarity calico sputnik cartridge segregation tortillas civilian fertilizer apprentice synthetic Caesar',
    6: 'sorceress glamorous salamanders suspension singularity fictitious convertible snarkiness battalion collateral initiation mascara perimeter precedent materialize magnesium meticulous hypothermia optometrist haddock cosmodrome arthritis megahertz insurrection regolith schnauzer persnickety fascism pentathlete predecessor Senegal pheasants duende conscious reservoir carrion matrilineal Polaroid arnica elliptical piteously iridium adrenaline glaucoma staccato rendezvous cemetery dachshund Aeolus romerillo',
    7: 'newt thrummed embankment lapels generosity burnished mortar unrelenting wallowing imperial persistent arsonists mewling generator dominion authority panoramic Doberman lemmings decisively gauntlets inanimate frequency auditory appetizing sentinels blithely self-sufficient prospective subscription tenuous conspicuous preconception procession saxophone perpendicular hemisphere seminal canter torrential reluctance consulate cuisine sauntered propeller modish influenza juniper settee unconscious',
    8: 'odorant palazzo finesse foliage irrelevant curriculum quizzically crocheted diplomatically enigmatic increments apologetic calibrate hypothesis reassurance Delaware credenza comprehensible protectorate undulating phenomenon trenchant pulmonary brazier alleviate despondent approximation legation echolocation censers phantasmal diffidence conflagration pathologically arachnid butane thermotaxis glycerin affinities cataract inaugurate embodiment quiche bioluminescence alabaster porpoises euphemism chickadee arugula psychological acolyte asymmetric vibrometer assemblage innocuous shar-pei mayonnaise leprosy Tripoli endothermy sputum eureka neurological éclair cerulean annelids mysticetes irascibility cul-de-sac'
  };
  var GR = {};
  Object.keys(GRADES).forEach(function (g) { GRADES[g].split(' ').forEach(function (w) { GR[w.toLowerCase()] = g + 'th grade'; }); });
  // words whose spelling here changed since a set was made (the card keeps the word it was made with)
  var WAS = { sharpei: 'shar-pei' };
  var TIERS = Object.keys(ROWS), BY = {}, ALL = [];
  TIERS.forEach(function (tier) {
    ROWS[tier].forEach(function (r) {
      var p = r.split('|'), alt = p[1], w = { w: p[0], tier: tier, gr: GR[p[0].toLowerCase()] || '', pos: p[2], say: p[3], o: p[4], d: p[5], x: p[6], v: p[7] || '' };
      if (alt) { w.alt = alt.replace(/\*+$/, ''); w.br = /^[^*]+\*$/.test(alt); }
      BY[w.w.toLowerCase()] = w; ALL.push(w);
    });
  });
  function list(a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  // the origin as the study cards say it
  function origin(o) {
    if (!o) return '';
    if (o.charAt(0) === '!') return o.slice(1);
    if (/\+/.test(o)) {
      var parts = o.split('+').filter(Boolean);
      return 'This word was formed from ' + list(parts) + ' parts.';
    }
    var path = o.split('>');
    if (path.length === 1) return 'This word comes from ' + path[0] + '.';
    return 'Originally ' + path[0] + ', this word went through ' + list(path.slice(1)) + ' before becoming English.';
  }
  function of(c) { var k = c && String(c.b || '').trim().toLowerCase(); return k ? BY[k] || BY[WAS[k]] || null : null; }
  // the filters a word's card carries: its Bee, and its grade where a grade page lists it
  function tags(w) { return w.gr ? [w.tier, w.gr] : [w.tier]; }
  // the spellings a person may give: the word, and its alternate
  function accepts(w) { return w.alt ? [w.w, w.alt] : [w.w]; }
  // the cards of the ready-made set (the words' details stay here, so the set itself stays small)
  function cards() { return ALL.map(function (w) { return { k: 'sp', f: 'Spell the word', b: w.w, t: tags(w) }; }); }
  // the back of a card: the word, any other spelling the bee accepts, and the sentence with the word in it
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function front(w) {
    return '<span class="sph"><em>' + esc(w.pos) + '</em><span>/' + esc(w.say) + '/</span></span>' +
      '<span class="spk">Origin</span><span class="spt">' + esc(origin(w.o)) + '</span>' +
      '<span class="spk">Definition</span><span class="spt">' + esc(w.d) + '</span>' +
      '<span class="spd"></span><span class="sps">' + esc(w.x).replace(/_{3,}/g, '<span class="blank"></span>') + '</span>';
  }
  function back(w) {
    var h = '<b class="bn spw">' + esc(w.w) + '</b>';
    if (w.alt) h += '<span class="nt">' + (w.br ? 'The British spelling <b>' + esc(w.alt) + '</b> is right too.' : 'It can also be spelled <b>' + esc(w.alt) + '</b>.') + '</span>';
    h += '<span class="nt spx">' + esc(w.x).replace(/_{3,}/g, '<b>' + esc(w.w) + '</b>') + '</span>';
    return h;
  }

  // ── Hearing the word ───────────────────────────────────────────────────────
  // Every word is recorded once in one natural voice (games/flashcards/say/<slug>.mp3, made by
  // scripts/build-spelling-audio.js), so it sounds the same on every device. Only where a recording can't be played
  // (offline before it was ever heard) does the device's own voice say it. The files are trimmed to the word, so it starts at once.
  function slug(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var BASE = (function () { try { var sc = document.currentScript && document.currentScript.src; return sc ? sc.replace(/[^/]*$/, '') + 'say/' : 'flashcards/say/'; } catch (e) { return 'flashcards/say/'; } })();
  var player = null;
  function speak(text) {
    try {
      var sy = window.speechSynthesis; if (!sy) return false;
      sy.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .85;
      var vs = sy.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); });
      if (vs.length) u.voice = vs.filter(function (v) { return /premium|enhanced|natural/i.test(v.name); })[0] || vs.filter(function (v) { return v.localService; })[0] || vs[0];
      sy.speak(u); return true;
    } catch (e) { return false; }
  }
  // The recordings are played through Web Audio, not an <audio> element: Safari lets a page play an <audio> element
  // only straight from a tap, so the word said as a card comes up (a moment after the swipe) was often refused, and
  // Safari's media player asks for byte ranges, which saved copies of the files didn't answer. Here each file is fetched
  // whole and decoded once (the next cards' ahead of time), and played on a context that every tap wakes up.
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, bufs = {}, order = [], src = null;
  function ctx() {
    if (!AC) return null;
    if (!ac) { try { ac = new AC(); } catch (e) { AC = null; return null; } }
    if (ac.state !== 'running') { try { ac.resume(); } catch (e) {} }
    return ac;
  }
  // every tap or key wakes the context while it is still a tap (iPhone allows resuming audio only then)
  if (typeof window !== 'undefined' && window.addEventListener) ['pointerdown', 'touchend', 'keydown'].forEach(function (k) {
    window.addEventListener(k, function () { if (ac && ac.state !== 'running') { try { ac.resume(); } catch (e) {} } }, true);
  });
  // the word's recording, fetched and decoded (a promise of an AudioBuffer)
  function load(w) {
    var k = slug(w.w);
    if (bufs[k]) return bufs[k];
    var a = ctx(); if (!a || !window.fetch) return Promise.reject(new Error('no audio'));
    var p = bufs[k] = fetch(BASE + k + '.mp3').then(function (r) {
      if (!r.ok) throw new Error('missing ' + r.status);
      return r.arrayBuffer();
    }).then(function (ab) {
      return new Promise(function (res, rej) { var q = a.decodeAudioData(ab, res, rej); if (q && q.then) q.then(res, rej); });
    });
    p.catch(function () { if (bufs[k] === p) delete bufs[k]; });
    order.push(k);
    while (order.length > 40) { var old = order.shift(); if (old !== k) delete bufs[old]; }
    return p;
  }
  // fetch a word's recording ahead of time, so it starts the moment its card comes up
  function prime(w) { if (w) load(w).catch(function () {}); }
  var ticket = 0;
  function stopNow() {
    ticket++;
    if (src) { try { src.stop(); } catch (e) {} src = null; }
    if (player) { try { player.pause(); } catch (e) {} player = null; }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }
  // the ring/silent switch mutes Web Audio on an iPhone; a word asked for should still be heard
  function loudSession() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }
  // the judge's answer as a sound: a bright rising chime for a word spelled right, a single low bell's ding for a miss.
  // Drawn here on the same context as the words, which the page keeps awake, since the kit's own sounds can come back
  // silent on an iPhone just after the microphone lets go.
  function bell(a, f, t, len, vol) {
    var g = a.createGain(); g.connect(a.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    [[1, 1], [2.76, 0.28], [5.4, 0.1]].forEach(function (p) {   // a bell's partials, which aren't whole multiples
      var o = a.createOscillator(), og = a.createGain(); o.type = 'sine'; o.frequency.value = f * p[0]; og.gain.value = p[1];
      o.connect(og); og.connect(g); o.start(t); o.stop(t + len + 0.05);
    });
  }
  function cue(ok) {
    var a = ctx(); if (!a) return;
    loudSession();
    function go() {
      var t = a.currentTime + 0.02;
      if (ok) [1046.5, 1318.5, 1568, 2093].forEach(function (f, i) { bell(a, f, t + i * 0.085, 0.9 - i * 0.1, i === 3 ? 0.32 : 0.24); });
      else { bell(a, 523.25, t, 1.3, 0.34); bell(a, 392, t + 0.2, 1.4, 0.3); }
    }
    if (a.state === 'running') go(); else { var q = a.resume(); if (q && q.then) q.then(go, go); else go(); }
  }
  // say a word (w from of()); done() is told when it has started, or failed
  function say(w, done) {
    done = done || function () {};
    if (!w) return done('');
    stopNow();
    var my = ticket, a = ctx();
    function fall() { if (my !== ticket) return; ticket++; done(speak(w.v || w.w) ? 'voice' : ''); }
    if (!a) {
      // no Web Audio at all: the plain <audio> element
      var el = player = new Audio(BASE + slug(w.w) + '.mp3');
      el.addEventListener('error', fall);
      var pr = el.play(); if (pr && pr.then) pr.then(function () { done('rec'); }, fall); else done('rec');
      return;
    }
    load(w).then(function (b) {
      if (my !== ticket) return;
      loudSession();
      function go() {
        if (my !== ticket) return;
        var s = a.createBufferSource(); s.buffer = b; s.connect(a.destination);
        s.onended = function () { if (src === s) src = null; };
        src = s; s.start(); done('rec');
      }
      if (a.state === 'running') go();
      else {
        var t = setTimeout(fall, 900);   // the context couldn't be woken (no tap yet): the device's own voice
        Promise.resolve(a.resume()).then(function () { if (a.state === 'running') { clearTimeout(t); go(); } }, function () {});
      }
    }, fall);
  }
  // stop whatever is being said (the player is about to spell)
  function hush() { stopNow(); }
  // say the sentence the word is used in
  function saySentence(w) { if (w) { stopNow(); speak(w.x.replace(/_{3,}/g, w.v || w.w)); } }

  // ── Hearing a speller: the letters in what the listener wrote down, and whether they spell the word ──
  // The names a letter goes by when it is written out as a word ("bee", "double you"), so "Bee, ee, ay" still reads B-E-A.
  var NAMES = {
    a: 'a ay eh', b: 'b be bee', c: 'c see sea cee', d: 'd dee', e: 'e ee', f: 'f ef eff', g: 'g gee', h: 'h aitch haitch',
    i: 'i eye', j: 'j jay', k: 'k kay', l: 'l el ell', m: 'm em', n: 'n en', o: 'o oh owe', p: 'p pee pea', q: 'q cue queue',
    r: 'r are ar', s: 's es ess', t: 't tee tea', u: 'u you yu', v: 'v vee', w: 'w dubya', x: 'x ex', y: 'y why wy', z: 'z zee zed'
  };
  var LN = {}; Object.keys(NAMES).forEach(function (k) { NAMES[k].split(' ').forEach(function (n) { LN[n] = k; }); });
  function plainLetters(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''); }
  // the letters said, in order; a word said whole (the word before and after the spelling) is left out
  function heard(text) {
    var t = String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var tok = t.split(/[\s,.;:!?"()\u2013\u2014-]+/).filter(Boolean), out = [], dbl = 0;
    for (var i = 0; i < tok.length; i++) {
      var raw = tok[i].replace(/[^A-Za-z']/g, ''), w = raw.toLowerCase().replace(/'/g, '');
      if (!w) continue;
      if (w === 'double' || w === 'dbl') {
        var nx = (tok[i + 1] || '').toLowerCase().replace(/[^a-z]/g, '');
        if (nx === 'you' || nx === 'u') { out.push('w'); i++; continue; }
        dbl = 1; continue;
      }
      var L = null;
      if (w.length === 1) L = w;
      else if (LN[w]) L = LN[w];
      else if (raw.length > 1 && raw === raw.toUpperCase() && raw.replace(/[^A-Z]/g, '').length === raw.length) {
        // the letters run together in capitals (INSURECTION): every one of them was said
        raw.toLowerCase().split('').forEach(function (ch) { out.push(ch); });
        dbl = 0; continue;
      }
      if (!L) continue;
      out.push(L); if (dbl) out.push(L); dbl = 0;
    }
    return out.join('');
  }
  // was the word spelled right? (accents, spaces, hyphens and capitals aren't spelled out, so they don't count)
  function spelledRight(w, letters) {
    var said = plainLetters(letters);
    for (var i = 0, a = accepts(w); i < a.length; i++) if (plainLetters(a[i]) === said) return a[i];
    return null;
  }
  // the letters said and the nearest accepted spelling, each letter marked right or wrong (an edit-distance alignment):
  // {said: [{l, ok}], right: [{l, ok}], word} where a letter of the word is wrong when it was missed or said differently
  function marks(w, letters) {
    var said = plainLetters(letters), best = null;
    accepts(w).forEach(function (sp) {
      var t = plainLetters(sp), n = said.length, m = t.length, D = [], i, j;
      for (i = 0; i <= n; i++) { D[i] = [i]; for (j = 1; j <= m; j++) D[i][j] = i ? 0 : j; }
      for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (said[i - 1] === t[j - 1] ? 0 : 1));
      var a = [], b = []; i = n; j = m;
      while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (said[i - 1] === t[j - 1] ? 0 : 1)) { a[i - 1] = b[j - 1] = said[i - 1] === t[j - 1]; i--; j--; }
        else if (j > 0 && D[i][j] === D[i][j - 1] + 1) { b[j - 1] = false; j--; }
        else { a[i - 1] = false; i--; }
      }
      if (!best || D[n][m] < best.d) best = { d: D[n][m], a: a, b: b, t: t, word: sp };
    });
    return {
      said: said.split('').map(function (ch, k) { return { l: ch, ok: !!best.a[k] }; }),
      right: best.t.split('').map(function (ch, k) { return { l: ch, ok: !!best.b[k] }; }), word: best.word
    };
  }

  window.FCSpell = { ALL: ALL, TIERS: TIERS, of: of, origin: origin, accepts: accepts, cards: cards, front: front, back: back, say: say, saySentence: saySentence, slug: slug,
    tags: tags, heard: heard, spelledRight: spelledRight, marks: marks, hush: hush, prime: prime, cue: cue };
})();
