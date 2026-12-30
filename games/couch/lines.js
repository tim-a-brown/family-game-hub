// Everything the announcer says in the TV party games, by the moment. Each line is a recorded clip (voice/, named by a short
// hash of its own words: couch.js voiceId) and is written in the host's bubble while it plays, so nothing is only heard. A
// line never comes back in the same game while its moment still has one that hasn't been said. After changing a line, record
// it again (scripts/couch-voice.md) or it is only shown. No line names a player or reads out a prompt.
(function (root) {
  'use strict';
  var ALL = {   // said in both games
    // somebody joined
    join: ['Look who found the couch.', 'Oh good, another genius.', 'Welcome in. Touch nothing.', 'There’s a face. Sort of.', 'Another one! Who keeps sending these?', 'Scoot over, everybody.', 'And they brought their own phone.', 'Hello, hello. Wipe your feet.', 'We’ve been expecting somebody taller.', 'That seat’s still warm. Sorry.', 'Ooh, competition.', 'Now it’s a party. Technically.', 'Come in, come in. Don’t feed the host.', 'I like this one already. No reason.'],
    // nobody has started yet
    lobby: ['Point your phone at the square. No, the other end of the phone.', 'Four letters stand between you and glory.', 'I’ll wait. I’m paid by the hour.', 'Plenty of room. Bring an uncle.', 'Take your seats. Or somebody else’s.', 'First one in gets to press Start. That’s real power.', 'If you can read this, sit down and join.', 'We can’t start until somebody presses the big button.', 'Phones out, dignity away.'],
    // everybody is writing or drawing
    go: ['Phones up. Thinking caps on.', 'Clock’s running. No pressure. Some pressure.', 'Make something you can deny later.', 'Be brilliant. Or be quick.', 'Eyes on your own phone.', 'Go on, impress your mother.', 'Do your worst. I’ve seen your best.', 'Get to it, you beautiful weirdos.'],
    nag: ['Take your time. The rest of us will just get older.', 'I can hear somebody thinking. It’s squeaky.', 'Somebody is writing a novel over there.', 'Remember, spelling is only a suggestion.', 'No peeking. I saw that.', 'Some of you are done. Some of you are a mystery.', 'It’s so quiet, I can hear the couch.', 'First thought, best thought. Second thought, lunch.', 'Whoever’s left, we’re all staring at you.', 'Don’t overthink it. Or underthink it. Or stop.', 'I’d help, but I’m a television.', 'Somewhere, a turtle just finished.'],
    hurry: ['Ten seconds! Panic, but quietly.', 'Wrap it up, Shakespeare.', 'Time’s almost up! Type like the wind!', 'Going, going...', 'Hurry! I have a pie in the oven.', 'Last chance to be a legend.', 'Tick, tock. That’s the clock, not me.', 'Finish that thought! Any thought!', 'Faster! Your thumbs have trained for this.', 'Ten seconds. That’s forever for a hummingbird.'],
    // somebody let the clock run out
    missed: ['Somebody was too scared to answer. Or asleep. Or dead.', 'One of you sent nothing. Bold. Very bold.', 'We got one blank. I’ll frame it.', 'Somebody’s phone is having a nice nap.', 'Nothing? Not even a typo?', 'An empty page. So brave. So lazy.', 'Somebody went for snacks and never came home.', 'Would somebody check that person for a pulse?', 'Silence. The coward’s poem.', 'I’m told the dog ate somebody’s thumbs.', 'One of you is just here for the chips.', 'No answer. We’ll notify the family.', 'Somebody froze. Get them a blanket.', 'We waited. We hoped. We got nothing.'],
    // the next one goes up
    next: ['Here’s the next one.', 'Check this one out.', 'Next up.', 'Feast your eyes on this.', 'All right, what have we here?', 'Ooh, I’ve been waiting for this one.', 'Let’s see the next one.', 'Moving on, before anybody cries.', 'And now, for something completely ridiculous.', 'Get a load of this.', 'Here comes another one.', 'Oh, you’ll like this.', 'I don’t even know what to say about this one.', 'Put your glasses on for this.', 'Somebody actually sent this in.', 'Brace yourselves.', 'Okay, okay, settle down. Here’s the next.', 'Let’s all judge this together.', 'This one smells like trouble.', 'Keep an open mind. Wide open.', 'Straight from somebody’s phone to your eyeballs.', 'Next! Don’t shove.', 'You’re not ready. Here it is anyway.', 'Behold.'],
    last: ['Last one! Make it count.', 'And finally, because all things must end.', 'One more, and then we count the damage.', 'Here’s the last of them. Be strong.'],
    tie: ['It’s a tie! Nobody’s happy!', 'Dead even. How very polite of you.', 'A tie. Settle it in the driveway.', 'Split right down the middle, like a cheap pair of pants.', 'Too close to call, so I won’t.', 'You’re all equally right. Disgusting.'],
    // the scores
    scores: ['Let’s look at the damage.', 'Numbers never lie. They do hurt.', 'Somebody’s winning. Somebody’s you.', 'Here’s who to be jealous of.', 'If you’re at the bottom, you’re holding everybody up. Thank you.', 'Oh, that’s going on the refrigerator.', 'The top is lonely. The bottom’s got snacks.', 'It’s still anybody’s game. Well, not anybody’s.'],
    crown: ['We have a winner! Everybody else was also here.', 'All that glory, and it doesn’t pay a dime.', 'Bow down. Or at least sit lower.', 'Somebody will be unbearable at breakfast.', 'Take a picture. This won’t happen again.', 'A champion! Now go do the dishes.', 'Well played. Suspiciously well.'],
    crowns: ['Two winners? Fine. Take turns with the crown.', 'It’s a tie at the top! Start arguing.', 'You’ll have to share. I know. It’s awful.'],
    again: ['Go again? You know you want to.', 'One more? The night is young. You’re not.', 'Same time tomorrow? Same time now?'],
    // everybody has gone quiet, or a phone has dropped off
    gone: ['We lost one. Keep a candle in the window.', 'Somebody’s phone has left the building.', 'Phone down! I repeat, phone down!'],
    back: ['They’re back! They were barely missed.', 'Look who crawled out of the Wi-Fi.']
  };
  var WISE = {
    lobby: ['I’m the Big Cheese. You may applaud.', 'I was aged eighteen months for this.', 'Nobody’s stale here. Yet.', 'Every great joke starts with a snack.'],
    r1: ['Round one! Shake off the crumbs.', 'Round one! Everybody to the counter.', 'Round one! Look alive, snacks.'],
    r2: ['Round two! Same kitchen, twice the cheese.', 'Round two! Everything’s worth double.', 'Round two! Pile it high this time.'],
    r3: ['The Big Dip! Goggles on, everybody.', 'The Big Dip! One pot. No mercy.', 'The Big Dip! It’s hot in there. Trust me.'],
    tell1: ['You’ll get a setup. Write the punchline.', 'Two of you get the same setup, and your crackers go head to head.', 'Everybody else throws cheese at the one they like.'],
    tell2: ['Write two more, just like before.', 'Every slice pays double now, so be twice as funny.'],
    tell3: ['One setup, and all of you answer it.', 'Then hand out a gold slice, a silver, and a bronze.', 'And no, you can’t feed yourself.'],
    next: ['Two crackers enter. One leaves with a friend.', 'Fresh from the oven.', 'Order up!', 'Next on the plate.', 'Somebody toasted this one.', 'Same setup, two punchlines. Go.', 'Who ordered this?', 'Serve it while it’s hot.', 'Chew on this.', 'The kitchen would like to apologize for this one.'],
    nag: ['If it makes you snort, send it.', 'I’ve seen moldier jokes win.', 'Think of your grandmother. Now think of mine.', 'You’re all doing gouda.'],
    vote: ['Cheese the one you like!', 'Slices out, snacks!', 'Vote with your stomach.', 'Be honest. Be hungry.', 'One slice each. Don’t lick it first.', 'Pick your favorite. You can’t hurt their feelings. You can.', 'Throw some cheese!'],
    win: ['Delicious.', 'Now that had bite.', 'Crisp. Very crisp.', 'I’d top that.', 'My rind is tingling.', 'That one had seasoning.', 'I laughed. On the inside. There’s mold in there.', 'Put that one on the menu.', 'Give that cracker a raise.'],
    close: ['Ooh, a thin slice of victory.', 'Neck and neck! Do crackers have necks?', 'The kitchen is divided.', 'Won by a crumb.', 'That was closer than my last haircut.'],
    sweep: ['Total crumble! Somebody get a broom!', 'Total crumble! They never stood a chance.', 'Total crumble! That’ll be in the carpet for years.', 'Total crumble! Call their mother.', 'Total crumble! I felt that one in my rind.', 'Total crumble! Don’t look, kids.'],
    jinx: ['The same joke? In my kitchen?', 'Jinx! Get out of each other’s heads.', 'Two brains, one crumb.', 'Jinx! Nobody wins. Everybody sweeps.'],
    none: ['No cheese for anybody? Tough room.', 'Not one slice. I’ve seen warmer funerals.', 'Nobody voted. I’ll just eat this myself.'],
    walk: ['Nobody at the other plate. You win by breathing.', 'No contest. Literally.'],
    dipwin: ['Straight out of the pot and into my heart.', 'The best of the batch!', 'Gold! Solid, sticky gold!'],
    crown: ['All hail the new Big Cheese!', 'I can’t lose the hat. That’s my best hat!', 'I’m retiring. To a nice, warm sandwich.']
  };
  var WEIGH = {
    lobby: ['I’m Half-Ton Hal. The other half’s in the truck.', 'Grab a hook. Not that hook. That’s my hook.', 'It’s perfectly safe. That’s what the sign used to say.', 'I built this myself. You can tell.', 'She creaks. So do I.', 'I lifted a piano once. It lifted back.'],
    r1: ['Round one! Say it.', 'Round one! Use your words.', 'Round one! Into the cannon, everybody.'],
    r2: ['Round two! Draw it.', 'Round two! Everybody’s an artist now. I’m so sorry.', 'Round two! Put your fingers to work.'],
    r3: ['Round three! Mash it.', 'Round three! Two things walk in. One thing walks out.', 'Round three! Everything pays double. Hold on.'],
    tell1: ['You get a secret notch. Write something that belongs there.', 'Everybody else hangs on the number they think it is.', 'The closer you hang, the more you score.'],
    tell2: ['Same scale, no words. Draw something that belongs on your notch.', 'Then everybody weighs your masterpiece.', 'Feeling sure? Bet on it. I always do.'],
    tell3: ['There’s a thing at each end. Draw how much of each you’ve got.', 'They guess the mix, from all of one to all of the other.'],
    nag: ['Don’t tell the scale. It’s nervous.', 'A good clue carries its weight.', 'Take your time. I’m flexing.', 'Only you know your notch. Act natural.'],
    next: ['How heavy is this one?', 'Weigh this.', 'Hoist it up!', 'Up goes another.', 'Where would you hang this?', 'Next on the hook.', 'Careful, this one’s fresh.', 'Somebody’s got a secret number. Here’s your only hint.', 'Read it and weep. Then weigh it.', 'Who wants to weigh in on this?'],
    draw: ['It’s... well, it’s definitely a drawing.', 'Is it upside down? It might be upside down.', 'I’ve seen worse. Not today, but I have.', 'Somewhere, an art teacher just sat up in bed.', 'I’d hang that. Facing the wall.', 'It speaks to me. It’s saying help.', 'A masterpiece. From one of their pieces.', 'My nephew draws like that. He’s a horse.', 'Don’t ask what it is. Just feel it.', 'That’s art, folks. You can tell, because nobody understands it.'],
    guess: ['Pick a notch, any notch.', 'Hang it somewhere sensible.', 'Go with your gut. Mine’s enormous.', 'Drag your weight, folks.', 'Think heavy thoughts.', 'Sure about it? Bet on it.', 'One to ten. You’ve got fingers. Use them.'],
    bull: ['Right on the notch!', 'On the nose! And I have a big nose.', 'Perfect balance. Unlike me.', 'Dead on! Somebody’s been in your head.', 'Nailed it. I’m getting misty. That’s the tusks.', 'That’s spooky. Do it again.', 'Bullseye! Wrong sport, right idea.', 'You two should start a band.'],
    near: ['Ooh, so close I could smell it.', 'One notch! One lousy notch!', 'Close enough for government work.', 'Nearly. The saddest word there is.', 'You could reach out and touch it. You didn’t.', 'That was within a whisker. I have forty.'],
    lost: ['Not even in the neighborhood.', 'Was anybody listening to that clue?', 'I’ve seen blind darts land closer.', 'Wow. Different scale entirely.', 'That clue sent everybody to the wrong house.', 'Somebody owes somebody an explanation.', 'You all missed. Together. It’s almost beautiful.', 'Well, you hung somewhere. That’s nice.'],
    betwin: ['Confident, and correct. Insufferable.', 'The bet pays! What a show-off.', 'So sure, and so right. I hate it.', 'That’s how you do it! Loudly!'],
    betlose: ['So sure. So very wrong.', 'Confidence is a wonderful thing. Points are better.', 'Down they go! Pride first.', 'They bet on it. They’ll be in the basement.'],
    flock: ['Everybody on one hook? How cozy.', 'One hook, all of you? I only built it for two.'],
    crown: ['Our heavyweight champion of the world! Of this room!', 'The scale has spoken. It mostly creaked.', 'Lift with your legs, champ.', 'I’m not crying. It’s chalk.']
  };
  var L = { all: ALL, wisecrackers: WISE, weighoff: WEIGH };
  if (typeof module === 'object' && module.exports) module.exports = L; else root.CouchLines = L;
})(typeof self !== 'undefined' ? self : this);
