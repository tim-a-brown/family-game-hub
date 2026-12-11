#!/usr/bin/env node
// Records Horse Race's race calls (games/horserace/calls.js) as MP3s in one excited English race caller's voice:
// games/horserace/call/<id>.mp3. Clips already recorded are skipped (FORCE=1 records them all again; ONLY=id,id or a
// horse's name records just those). Runs in the Horse Race calls Action (.github/workflows/horserace-calls.yml),
// which has OPENAI_API_KEY.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync, spawnSync } = require('child_process');
require('../games/horserace/calls.js');
const C = globalThis.HRCalls;
const OUT = path.join(__dirname, '..', 'games', 'horserace', 'call');
const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.TTS_MODEL || 'gpt-4o-mini-tts', VOICE = process.env.TTS_VOICE || 'cedar';
if (!KEY) { console.error('OPENAI_API_KEY is not set'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const only = (process.env.ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
const want = c => !only.length || only.some(o => o === c.id || (c.name && C.slug(o) === C.slug(c.name)) || (o === 'fixed' && !c.name));
const todo = C.all().filter(c => want(c) && (process.env.FORCE || only.length || !fs.existsSync(path.join(OUT, c.id + '.mp3'))));
console.log(todo.length + ' of ' + C.all().length + ' clips to record');
// One steady delivery for every clip, so the calls sound like one caller in one race
function instructions(c) {
  return 'Voice: a man, a seasoned British horse-racing commentator, with a natural, crisp southern English accent ' +
    '(received pronunciation), like a BBC racing commentator. ' +
    'Tone: excited and full of energy throughout, the same high level of excitement on every line, as if the race is ' +
    'thrilling from start to finish. ' +
    'Delivery: fluent and smooth, one continuous breath, natural English stress and phrasing as a real commentator says ' +
    'it, quick but clear, no odd pauses, no dramatic slowing, no emphasis on single words, no change of character. ' +
    (c.name ? 'The horse is named "' + c.name + '": say the name naturally, as an ordinary part of the sentence. ' : '') +
    'Say exactly these words once, with nothing before or after them.';
}
async function one(c) {
  for (let t = 1; t <= 4; t++) {
    try {
      const r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL, voice: VOICE, input: c.t, instructions: instructions(c), response_format: 'mp3', speed: 1.1 })
      });
      if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 200));
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 2000 || buf.length > 300000) throw new Error('odd size ' + buf.length);
      // the model now and then returns silence: hear it, then trim the quiet at each end so clips run on with no gap
      const raw = path.join(os.tmpdir(), c.id + '-raw.mp3'), out = path.join(OUT, c.id + '.mp3');
      fs.writeFileSync(raw, buf);
      const vol = String(spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'volumedetect', '-f', 'null', '-']).stderr || '');
      const max = +((/max_volume: (-?[\d.]+) dB/.exec(vol) || [])[1]);
      if (!(max > -30)) throw new Error('silent (' + max + ' dB)');
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse',
        '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '6', out]);
      return;
    } catch (e) { console.log('retry', c.id, t, e.message); await new Promise(z => setTimeout(z, 2000 * t)); }
  }
  throw new Error('could not record ' + c.id);
}
(async () => {
  let i = 0, bad = [];
  await Promise.all([0, 1, 2, 3, 4, 5].map(async () => {
    while (i < todo.length) { const c = todo[i++]; try { await one(c); } catch (e) { bad.push(c.id); } }
  }));
  console.log('recorded ' + (todo.length - bad.length) + (bad.length ? ', failed: ' + bad.join(', ') : ''));
  if (bad.length) process.exit(1);
})();
