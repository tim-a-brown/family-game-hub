#!/usr/bin/env node
// Records Horse Race's race calls (games/horserace/calls.js) as MP3s in one excited British race caller's voice with
// ElevenLabs: games/horserace/call/<id>.mp3. Each call is one whole sentence in its own clip, said at its line's tier
// (TIER in calls.js: calm in the gate, shouting at the wire), so the call builds as the race goes on.
// Clips already recorded are skipped (FORCE=1 records them all again; ONLY=id,id, a horse's name or "fixed" records
// just those). Runs in the Horse Race calls Action (.github/workflows/horserace-calls.yml), which has ELEVENLABS_API_KEY.
// EL_VOICE picks the voice (default Daniel, a British male presenter), EL_MODEL the model (default eleven_v3, which
// reads the [excited] and [shouting] tags).
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync, spawnSync } = require('child_process');
require('../games/horserace/calls.js');
const C = globalThis.HRCalls;
const OUT = path.join(__dirname, '..', 'games', 'horserace', 'call');
const KEY = process.env.ELEVENLABS_API_KEY;
// TEMPO speeds every clip up without changing the pitch (Tim: the caller must keep up with the race).
const TEMPO = +(process.env.TEMPO || 1.3);
const VOICE = process.env.EL_VOICE || 'onwK4e9ZLuTAKqWW03F9', MODEL = process.env.EL_MODEL || 'eleven_v3';
if (!KEY) { console.error('ELEVENLABS_API_KEY is not set'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const only = (process.env.ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
const want = c => !only.length || only.some(o => o === c.id || (c.name && C.slug(o) === C.slug(c.name)) || (o === 'fixed' && !c.name));
const todo = C.all().filter(c => want(c) && (process.env.FORCE || only.length || !fs.existsSync(path.join(OUT, c.id + '.mp3'))));
console.log(todo.length + ' of ' + C.all().length + ' clips to record with ' + MODEL + ', voice ' + VOICE);
// the tier as the model's own audio tags and punctuation: a little more each step, shouting at the finish
const TAGS = ['[excited] ', '[excited] ', '[very excited] ', '[excited, loud] ', '[shouting] '];
function text(c) {
  let t = c.t;
  if (c.tier >= 4) t = t.replace(/!/g, '!!');
  return (/v3/.test(MODEL) ? TAGS[c.tier] : '') + t;
}
const SETTINGS = { stability: 0.0, similarity_boost: 0.8, style: 0.7, use_speaker_boost: true };
async function one(c) {
  for (let t = 1; t <= 4; t++) {
    try {
      const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + VOICE + '?output_format=mp3_44100_128', {
        method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text: text(c), model_id: MODEL, language_code: 'en', voice_settings: SETTINGS })
      });
      if (!r.ok) {
        const msg = (await r.text()).slice(0, 300);
        if (r.status === 401 || r.status === 403 || /quota|credits/i.test(msg)) { console.error('stopped: ' + r.status + ' ' + msg); process.exit(1); }
        throw new Error(r.status + ' ' + msg);
      }
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 2000 || buf.length > 600000) throw new Error('odd size ' + buf.length);
      // hear it (a silent clip is recorded again), then trim the quiet at each end so the call starts at once
      const raw = path.join(os.tmpdir(), c.id + '-raw.mp3'), out = path.join(OUT, c.id + '.mp3');
      fs.writeFileSync(raw, buf);
      const vol = String(spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'volumedetect', '-f', 'null', '-']).stderr || '');
      const max = +((/max_volume: (-?[\d.]+) dB/.exec(vol) || [])[1]);
      if (!(max > -30)) throw new Error('silent (' + max + ' dB)');
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,atempo=' + TEMPO + ',loudnorm=I=-16:TP=-1.5',
        '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '5', out]);
      return;
    } catch (e) { console.log('retry', c.id, t, e.message); await new Promise(z => setTimeout(z, 3000 * t)); }
  }
  throw new Error('could not record ' + c.id);
}
(async () => {
  let i = 0, bad = [];
  await Promise.all([0, 1, 2].map(async () => {
    while (i < todo.length) { const c = todo[i++]; try { await one(c); } catch (e) { bad.push(c.id); } }
  }));
  console.log('recorded ' + (todo.length - bad.length) + (bad.length ? ', failed: ' + bad.join(', ') : ''));
  if (bad.length) process.exit(1);
})();
