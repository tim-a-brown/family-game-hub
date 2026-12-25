// The Flashcards AI workflow's test after a deploy: signs in a test Google-style account with a custom token (made
// with the deploy service account's own key, so it needs no extra roles), then asks the deployed function to check
// that sign-in ({op: 'check'}, no AI call). Fails the run if the function refuses it.
// Run from the repo root: GOOGLE_APPLICATION_CREDENTIALS=<sa.json> node scripts/flashcards-smoke.js
'use strict';
const path = require('path');
const admin = require(path.join(__dirname, '..', 'functions', 'node_modules', 'firebase-admin'));
const API_KEY = 'AIzaSyDmZ4AXZz1MJLiQi1sygbvigrpR5JcWkrQ';   // the site's public web key (sync.js)
const URL = 'https://us-central1-familygames-da3e5.cloudfunctions.net/flashcardsAi';
const UID = 'flashcards-deploy-test';

(async () => {
  admin.initializeApp({ credential: admin.credential.cert(require(process.env.GOOGLE_APPLICATION_CREDENTIALS)), projectId: 'familygames-da3e5' });
  const custom = await admin.auth().createCustomToken(UID);
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, {
    method: 'POST', headers: { 'content-type': 'application/json', referer: 'https://games.timbrown.xyz/' },
    body: JSON.stringify({ token: custom, returnSecureToken: true })
  });
  const j = await r.json();
  if (!j.idToken) { console.log('::warning::Could not sign in the test account:', JSON.stringify(j.error || j).slice(0, 300)); return; }
  for (let i = 0; i < 4; i++) {
    const f = await fetch(URL, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://games.timbrown.xyz' },
      body: JSON.stringify({ op: 'check', acct: 'g:' + UID, idToken: j.idToken }) });
    const out = await f.text();
    console.log('Function answered', f.status, out.slice(0, 300));
    if (f.ok) {
      // nothing that costs money runs for this account or for nobody at all, and asking gives no one an OK of their own
      const me = { acct: 'g:' + UID, idToken: j.idToken };
      const ask = async (say, want, b) => {
        const l = await fetch(URL, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://games.timbrown.xyz' }, body: JSON.stringify(b) });
        const t = (await l.text()).slice(0, 160), ok = l.status === want[0] && (!want[1] || t.includes('"' + want[1] + '"'));
        console.log(ok ? 'ok  ' : 'BAD ', say, l.status, t); if (!ok) process.exitCode = 1;
      };
      const paid = [['board', { op: 'board', photo: 'abcd' }], ['draft', { op: 'draft', who: 'claude', request: 'test', count: 4, job: 'smoketest1' }], ['judge', { op: 'judge', request: 'test', count: 4, job: 'smoketest1', drafts: {} }], ['spell', { op: 'spell', audio: 'abcd', mime: 'audio/webm' }]];
      for (const [n, b] of paid) { await ask(n + ', signed out:', [401], b); await ask(n + ', no OK:', [403, 'locked'], Object.assign({ owner: true }, me, b)); }
      await ask('asks:', [200, 'wait'], Object.assign({ op: 'ask', what: 'board' }, me));
      await ask('allows itself:', [403, 'owner'], Object.assign({ op: 'grant', id: me.acct, to: 'always' }, me));
      await ask('reads the list:', [403, 'owner'], Object.assign({ op: 'passes' }, me));
      await ask('board, waiting:', [403, 'locked'], Object.assign({ op: 'board', photo: 'abcd' }, me));
      await ask('takes it back:', [200, 'ask'], Object.assign({ op: 'unask' }, me));
      return;
    }
    if (f.status === 401) { process.exitCode = 1; return; }
    await new Promise((res) => setTimeout(res, 10000));   // a new revision can take a moment
  }
  process.exitCode = 1;
})().catch((e) => { console.log('Test failed:', e.message); process.exitCode = 1; });
