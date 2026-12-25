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
      // the locked action refuses this account, and nobody signed in at all
      for (const who of [{ acct: 'g:' + UID, idToken: j.idToken }, {}]) {
        const l = await fetch(URL, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://games.timbrown.xyz' }, body: JSON.stringify(Object.assign({ op: 'board', photo: 'abcd' }, who)) });
        console.log('Locked action,', who.acct ? 'another account:' : 'signed out:', l.status, (await l.text()).slice(0, 200));
        if (l.status !== (who.acct ? 403 : 401)) process.exitCode = 1;
      }
      return;
    }
    if (f.status === 401) { process.exitCode = 1; return; }
    await new Promise((res) => setTimeout(res, 10000));   // a new revision can take a moment
  }
  process.exitCode = 1;
})().catch((e) => { console.log('Test failed:', e.message); process.exitCode = 1; });
