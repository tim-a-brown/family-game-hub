#!/usr/bin/env node
// Records every word of Flashcards' Spelling bee set (games/flashcards/spelling.js) as an MP3 in one natural voice,
// so a word sounds the same on every device: games/flashcards/say/<slug>.mp3, where the slug is FCSpell.slug(word).
// Uses OpenAI's speech model with the word's own respelling as guidance. Words already recorded are skipped
// (FORCE=1 records them all again; ONLY=word,word records just those).
// Runs in the Spelling audio Action (.github/workflows/spelling-audio.yml), which has OPENAI_API_KEY.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync, spawnSync } = require('child_process');
global.window = {}; global.document = { createElement: () => ({ canPlayType: () => '' }) };
require('../games/flashcards/spelling.js');
const S = window.FCSpell;
const OUT = path.join(__dirname, '..', 'games', 'flashcards', 'say');
const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.TTS_MODEL || 'gpt-4o-mini-tts', VOICE = process.env.TTS_VOICE || 'cedar';
if (!KEY) { console.error('OPENAI_API_KEY is not set'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const only = (process.env.ONLY || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
const todo = S.ALL.filter(w => (!only.length || only.includes(w.w.toLowerCase())) &&
  (process.env.FORCE || only.length || !fs.existsSync(path.join(OUT, S.slug(w.w) + '.mp3'))));
console.log(todo.length + ' of ' + S.ALL.length + ' words to record');
function instructions(w) {
  return 'You are the pronouncer at a school spelling bee. Say the word exactly once, clearly and naturally, at a calm, ' +
    'unhurried pace, in a warm, standard American voice, with nothing before or after it. ' +
    'It is pronounced like this respelling: ' + w.say + ' (the syllable in capital letters is stressed). ' +
    (w.v ? 'Say it as "' + w.v + '". ' : '') + 'It is a ' + w.pos + ' meaning: ' + w.d + '.';
}
async function one(w) {
  for (let t = 1; t <= 4; t++) {
    try {
      const r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL, voice: VOICE, input: w.w, instructions: instructions(w), response_format: 'mp3', speed: 0.95 })
      });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 2000 || buf.length > 200000) throw new Error('odd size ' + buf.length);
      // the model now and then returns silence: hear it, then trim the quiet at each end so the word starts at once
      const raw = path.join(os.tmpdir(), S.slug(w.w) + '-raw.mp3'), out = path.join(OUT, S.slug(w.w) + '.mp3');
      fs.writeFileSync(raw, buf);
      const vol = String(spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'volumedetect', '-f', 'null', '-']).stderr || '');
      const max = +((/max_volume: (-?[\d.]+) dB/.exec(vol) || [])[1]);
      if (!(max > -30)) throw new Error('silent (' + max + ' dB)');
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse',
        '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '5', out]);
      return;
    } catch (e) { console.log('retry', w.w, t, e.message); await new Promise(z => setTimeout(z, 2000 * t)); }
  }
  throw new Error('could not record ' + w.w);
}
(async () => {
  let i = 0, bad = [];
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (i < todo.length) { const w = todo[i++]; try { await one(w); } catch (e) { bad.push(w.w); } }
  }));
  console.log('recorded ' + (todo.length - bad.length) + (bad.length ? ', failed: ' + bad.join(', ') : ''));
  if (bad.length) process.exit(1);
})();
