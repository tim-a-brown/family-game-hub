# The announcer in the couch games (Wisecrackers and Weigh Off)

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

## Tarquin, for Wisecrackers (written, not recorded)

Tim picked "Tarquin" (Posh & English RP, voice id `7cOBG34AiHrAzs842Rdi`) on 2026-12-31 for the Big Cheese. Weigh Off keeps Ed. The script is
`scripts/wisecrackers-tarquin.js`: 240 lines, about 9,200 characters, so about 4,600 credits. The plan renews around January 10. Until every
clip is there, Wisecrackers keeps Ed's lines and clips, so nobody hears two voices in one game.

1. Record and cut as above, with Tarquin, into the same `games/couch/voice/` folder (the ids come from the words, and no line is shared with Ed's script).
2. In `lines.js`, put the script in as `wisecrackers` and move what is now `all` into `weighoff` (its own lines first, as `voice.js` joins them), leaving `all` empty.
   `tell1` to `tell3` are played by number, one with each picture, so keep their order.
3. Delete the clips nothing uses any more, run `node scripts/couch-sim.js voice`, listen to a whole show, and take this section out.
