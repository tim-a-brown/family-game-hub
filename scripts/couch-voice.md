# The announcer in the couch games (Wisecrackers and Weigh In)

Every line in `games/couch/lines.js` has a clip, `games/couch/voice/<id>.mp3`. The id is a short hash of the exact words
(`CouchVoice.id(text)` in a console on either game), so a line that is reworded needs a new clip and its old one deleted.
A line with no clip still shows in the host's bubble.

- Voice: ElevenLabs, "Ed" (Late Night Announcer), voice id `dHd5gvgSOzSfduK4CvEg`, Tim's pick on 2026-12-30. Model
  `eleven_v4`, about half a credit a character: the whole script is about 5,000 credits. Check what the plan has left first.
- Record 15 to 20 lines in one go, each on a line of its own with `...` on a line between them. Without that gap some
  lines run together and can't be cut apart.
- Cut by the word times ElevenLabs gives back, at the quietest 30 ms between two lines. Fade 8 ms in and 50 ms out, bring
  the loud half of every clip to about 0.13 RMS, and save as mono MP3, 48 kbps, 32 kHz.
- No line reads out a prompt or a name. Lines are lead-ins, reactions and directions. Keep them family friendly: they
  play whether the family-friendly switch is on or off.
- To see what's missing: `node scripts/couch-sim.js voice`.

## To record in January (written on 2026-12-31, when Tim asked to "triple the banter quotes")

`lines.js` keeps the lines without a clip in `WAIT`: 464 for Wisecrackers and 486 for Weigh In. Until they are recorded the host
says them in the bubble only, about one time in four. The plan renews around January 10 (33,000 credits), and both jobs
below come to about 20,500. Check what is left first, and buy nothing.

1. **Weigh In, Ed**: the 486 lines in `WAIT.weighoff`, about 8,100 credits. Record and cut as above, then move them up into `WEIGH`.
2. **Wisecrackers, Tarquin** ("Posh & English RP", voice id `7cOBG34AiHrAzs842Rdi`, Tim's pick on 2026-12-31 for the Big Cheese):
   everything the Big Cheese can say, 704 lines, about 12,400 credits. `node scripts/wisecrackers-tarquin.js` prints them.
   Some of them (`ALL`) are said in both games, and a clip is named by its words, so Tarquin's go in a folder of their own
   (`voice/tarquin/`) and `get()` in voice.js looks there for Wisecrackers. Until every one is there, Wisecrackers keeps Ed, so
   nobody hears two voices in one game. Then move `WAIT.wisecrackers` up into `WISE` and delete the clips nothing uses.
   `tell1` to `tell3` are played by number, one with each picture, so keep their order.
3. Run `node scripts/couch-sim.js voice`, listen to a whole show of each, and take this section out.
