#!/usr/bin/env python3
"""data/swipe-words.js: the words the Kit keyboard can swipe (osk-swipe.js), each with how common it is.

The words come from data/words-en.js (SCOWL, American, offensive words already out), a few more are dropped below, and
the short words, contractions, everyday new words, first names and places it doesn't have are added here. How common a
word is comes from wordfreq (Robyn Speer, github.com/rspeer/wordfreq, data CC BY-SA 4.0). First names: the 1990 US
Census lists (public domain) as packed in the `names` Python package.

    pip install wordfreq
    pip download names --no-deps, unpack it, and give its folder with dist.male.first in it:
    python3 scripts/build-swipe-words.py <folder>

Packed: words sorted, each <letters shared with the word before, 0-9 then A-E><the rest><A-Z how common, in steps of 0.2>
and a + after a name, which always has its capital. Words that need an apostrophe carry it; a swipe skips it.
"""
import os, re, sys
from wordfreq import zipf_frequency

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLOOR = 2.3   # (about one word in 5 million: "aardvark" is in, the oddest dictionary words are out)

def unpack(s):
    out, prev = [], ''
    for n, rest in re.findall(r'(\d)([a-z]+)', s):
        prev = prev[:int(n)] + rest
        out.append(prev)
    return out

src = open(os.path.join(ROOT, 'data', 'words-en.js')).read()
lists = [unpack(m) for m in re.findall(r"var [CE] = '([^']+)'", src)]
assert len(lists) == 2 and len(lists[0]) > 30000, 'words-en.js has changed shape'
base = set(lists[0]) | set(lists[1])

# not on a family's keyboard as a guess (a player can still tap them out)
DROP = re.compile(r'^(erotic\w*|fag\w*|spastics?|cripples?|fetish\w*|bondage|strippers?|thongs?|panties|intercourse|perver[ts]\w*|raped?|rapist\w*|rapes|raping|nazis?|sluts?|whor\w+|porn\w*|penis\w*|vagina\w*|boobs?|orgasm\w*|bastards?|bitch\w*|queers?|retard\w*|genital\w*|incest\w*|molest\w*|prostitut\w*|brothels?|sexual\w*|homosexual\w*|cunts?|dildos?|testicles?|lynch\w*|heroin|cocaine|suicid\w+|damn\w*|crap\w*|piss\w*)$')
base = {w for w in base if not DROP.match(w) and zipf_frequency(w, 'en') >= FLOOR}

SHORT = '''a am an as at be by do go ha he hi ho if in is it me my no of oh ok on or ow so to uh um up us we ye yo aw ah eh ew hm pa ma
tv ad ax bio pro app ape apps mom dad mama nana papa dada bro sis hmm nah yay yum yep nope hey huh wow ugh aha ooh gym pop pug zoo zap'''.split()
MORE = '''email emails website websites online offline internet wifi video videos selfie selfies emoji emojis texting texted blog vlog podcast
podcasts smartphone laptop laptops google youtube netflix tiktok facebook instagram pizza sushi taco tacos burrito nacho nachos quesadilla
guacamole ramen boba latte espresso cappuccino smoothie smoothies cupcake cupcakes brownie brownies s'mores fart farts farted farting fartsy poop
poops pooped booger boogers superhero superheroes supervillain ninja ninjas zombie zombies wizard robot robots dinosaur dinosaurs t-rex unicorn
unicorns pickleball skateboard skateboarding snowboard snowboarding minivan jetpack lightsaber hoverboard frisbee popsicle popsicles
babysitter backyard barbecue bbq yoga pilates karaoke sudoku lego legos trampoline goldendoodle labradoodle chihuahua hedgehog axolotl capybara
meme memes awesome yikes oops whoops yummy yucky eww boo haha hehe lol okay alright gonna wanna gotta kinda sorta dunno grandma grandpa
grandmas grandpas granny mommy daddy auntie uncle doggy kitty kiddo dude dudes weirdo dork nerd nerds nerdy geek geeky cringe epic lame
intro remix turbo macho indie learnt themed messaging storytelling fundraising superpower superpowers binge binged binging playlist playlists
screenshot touchscreen livestream esports gamer gamers gaming nintendo playstation xbox minecraft roblox fortnite pokemon barbie disney disneyland
batman superman spiderman'''.split()
MORE = [w for w in MORE if re.fullmatch(r"[a-z']+", w)]
APOS = '''i'm i'll i've i'd you're you'll you've you'd he's he'll he'd she's she'll she'd it's it'll it'd we're we'll we've we'd they're they'll
they've they'd that's that'll that'd there's there'll here's what's what'll what're who's who'll who'd who've where's when's how's why's let's
don't doesn't didn't can't couldn't won't wouldn't shouldn't isn't aren't wasn't weren't haven't hasn't hadn't ain't mustn't needn't
could've should've would've might've must've o'clock y'all ma'am c'mon mom's dad's someone's everyone's somebody's nobody's
today's tonight's tomorrow's grandma's grandpa's'''.split()
PLACES = '''alabama alaska arizona arkansas california colorado connecticut delaware florida georgia hawaii idaho illinois indiana iowa kansas kentucky
louisiana maine maryland massachusetts michigan minnesota mississippi missouri montana nebraska nevada ohio oklahoma oregon pennsylvania
tennessee texas utah vermont virginia washington wisconsin wyoming denver boulder chicago boston dallas houston austin seattle portland phoenix
atlanta miami orlando tampa detroit cleveland cincinnati pittsburgh philadelphia baltimore nashville memphis minneapolis milwaukee omaha tucson
sacramento oakland vegas brooklyn manhattan queens bronx hollywood america american americans canada canadian mexico mexican england english
britain british scotland scottish ireland irish wales france french germany german italy italian spain spanish portugal portuguese greece greek
sweden swedish norway norwegian denmark danish finland finnish iceland poland polish russia russian ukraine turkey china chinese japan japanese
korea korean india indian thailand thai vietnam vietnamese philippines indonesia australia australian zealand brazil brazilian argentina chile
peru colombia cuba jamaica egypt egyptian morocco kenya nigeria ethiopia israel iran iraq africa african asia asian europe european antarctica
london paris rome venice florence milan madrid barcelona lisbon amsterdam brussels berlin munich vienna prague athens istanbul dublin edinburgh
moscow tokyo kyoto beijing shanghai toronto montreal vancouver sydney melbourne cairo atlantic pacific arctic caribbean mediterranean
monday tuesday wednesday thursday friday saturday sunday mondays fridays saturdays sundays january february april june july august september
october november december christmas halloween thanksgiving easter hanukkah kwanzaa valentine jesus bible jupiter saturn venus neptune uranus
pluto earth mars nfl nba nhl mlb nasa usa broncos cowboys packers steelers yankees lakers santa rudolph shakespeare einstein picasso mozart
beethoven elvis beyonce godzilla frankenstein dracula tarzan cinderella rapunzel pinocchio aladdin elsa simba nemo gandalf hogwarts voldemort
dumbledore hermione sherlock leonardo michelangelo'''.split()
NEWER = '''aiden jayden jaden kayden brayden liam noah mason logan ethan oliver lucas jackson landon hunter caleb owen wyatt luke isaac gavin
connor cameron cam evan aaron chase cole blake brody parker asher hudson easton carson cooper colton miles leo ezra levi eli max finn jace
olivia emma ava sophia isabella mia charlotte amelia harper evelyn abigail emily ella chloe zoe zoey lily layla riley aubrey hannah addison
nora hazel violet aurora savannah brooklyn bella claire skylar lucy paisley anna caroline kennedy samantha maya willow kinsley naomi aaliyah
elena sarah ariana allison gabriella alice madelyn cora ruby eva autumn adeline hailey sadie quinn piper peyton mackenzie kaylee kylie kyle
tim tommy timmy jimmy bobby billy johnny danny kenny mikey joey charlie freddy teddy eddie jamie ali scott brooks ray ann'''.split()

ACRO = {'nfl', 'nba', 'nhl', 'mlb', 'nasa', 'usa', 'tv', 'ok', 'bbq'}
def rate(w):
    z = zipf_frequency(w, 'en')
    return z

words = {}
for w in base: words[w] = (rate(w), '')
for w in SHORT + MORE: words[w] = (max(rate(w), 3.0), '')
for w in APOS: words[w] = (max(rate(w), 3.4), '')
def add_name(w, floor):
    if w in words: return            # "will", "mark", "rose": the word; a name box writes its capital anyway
    z = rate(w)
    if z >= floor: words[w] = (z, '+')
for w in PLACES: add_name(w, 0)
for w in NEWER: add_name(w, 0)
pdir = sys.argv[1]
for f, top in (('dist.male.first', 420), ('dist.female.first', 700)):
    for line in open(os.path.join(pdir, f)).read().split('\n')[:top]:
        w = line.split()[0].lower() if line.strip() else ''
        if len(w) > 2: add_name(w, 3.1)
for w in ACRO:
    if w in words and w not in ('bbq',): words[w] = (words[w][0], '=')   # all capitals
words.pop('i', None); words['i'] = (rate('i'), '+')
for w in list(words):
    if w.startswith("i'"): words[w] = (words[w][0], '+')

out, prev = [], ''
D = '0123456789ABCDE'
for w in sorted(words):
    z, flag = words[w]
    n = 0
    while n < min(len(w), len(prev), 14) and w[n] == prev[n]: n += 1
    if n == len(w): n -= 1
    out.append(D[n] + w[n:] + chr(65 + max(0, min(25, round((z - 2.2) / 0.2)))) + flag)
    prev = w
s = ''.join(out).replace("'", "\\'")
head = '''// The words the Kit keyboard can swipe (osk-swipe.js), each with how common it is. %d words, built by
// scripts/build-swipe-words.py from data/words-en.js (SCOWL), with how common each is from wordfreq (Robyn Speer,
// github.com/rspeer/wordfreq, CC BY-SA 4.0). Loaded the first time the keyboard opens for a box that takes words.
''' % len(words)
open(os.path.join(ROOT, 'data', 'swipe-words.js'), 'w').write(head + "window.SwipeWords = '" + s + "';\n")
print(len(words), 'words,', len(s), 'characters')
