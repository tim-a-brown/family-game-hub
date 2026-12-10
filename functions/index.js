'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Game Night's server side: the AI flashcard maker (games/flashcards.html).
//
// The page never sees an API key. It calls this one function three times for a set:
//   {op: 'draft', who: 'claude'}   Claude drafts a set from the request
//   {op: 'draft', who: 'openai'}   OpenAI drafts a set from the same request (both at once)
//   {op: 'judge', drafts: {...}}   Claude compares the two drafts, fixes what is wrong and returns the better set
//   {op: 'check'}                  only checks the sign-in (the deploy workflow's test)
// The page decides which drafts to ask for: a request that is mostly pictures goes to OpenAI alone with no judge,
// anything else to both, judged once both are back (or the one that came back, if the other failed).
// Each call carries the account (a PIN, or a Google sign-in's ID token), which must be a real Game Night account,
// and each account has a daily allowance (AI_DAILY calls).
//
// The keys and model names come from the environment (functions/.env, written by .github/workflows/flashcards-api.yml
// from the repository's secrets): ANTHROPIC_API_KEY, OPENAI_API_KEY, and optionally CLAUDE_MODEL, JUDGE_MODEL,
// OPENAI_MODEL, AI_DAILY.
// ═══════════════════════════════════════════════════════════════════════════
const { onRequest } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'familygames-da3e5' });
const db = admin.firestore();

const CLAUDE_MODEL = () => process.env.CLAUDE_MODEL || 'claude-haiku-5-5';
const JUDGE_MODEL = () => process.env.JUDGE_MODEL || 'claude-sonnet-5-5';
const OPENAI_MODEL = () => process.env.OPENAI_MODEL || 'gpt-5.4-mini';
const DAILY = () => Math.max(1, +process.env.AI_DAILY || 90);

const ORIGINS = [
  /^https:\/\/games\.timbrown\.xyz$/,
  /^https:\/\/familygames-da3e5\.(web\.app|firebaseapp\.com)$/,
  /^https:\/\/familygames-da3e5--[a-z0-9-]+\.web\.app$/,   // preview channels
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
];

// ── What a set looks like, for both drafters and the judge ──────────────────
const SHAPE =
  'Reply with JSON only, no prose and no code fences, in exactly this shape:\n' +
  '{"title": "a short title for the set", "cards": [{"front": "...", "back": "...", "tags": ["..."]}]}\n' +
  'A card may also have these fields when they help: "note", "pic", "kind", and for a book card "author", "say", "quote", "context", ' +
  '"page", "chapter", "edition", "source".\n' +
  'If the request names books, subjects or things you do not know well enough to write correct cards about, add a top-level ' +
  '"needs": ["..."] listing them, and write no cards for them rather than guessing.\n' +
  'Rules for the cards:\n' +
  '- front is what the player sees first (a word, a question, a term, a problem); back is the answer, short enough to read at a glance.\n' +
  '- note is one short line under the answer: the worked steps of a math problem, why a science answer is so, a fact, a capital. ' +
  'Leave it out when the back says enough.\n' +
  '- For a spelling list, front is the word said in a short example sentence with the word itself written as "____", and back is the word.\n' +
  '- tags group the cards so a player can filter them: a topic, or a level. When the request asks for tiers, levels or ' +
  'difficulty, every card gets exactly one tag "Tier 1", "Tier 2", "Tier 3" (as many tiers as asked, easiest first). ' +
  'When cards come from different sports, subjects or books, the first tag names it ("Baseball", "Soccer"), so the player can study one at a time.\n' +
  '- Math: every problem has one right answer; work it out before writing it. Put the answer on back and the steps in note.\n' +
  '- Pictures: when the request is about recognizing something by sight (animals, plants, flags, maps, paintings, landmarks, people), ' +
  'give the card a pic: the exact title of the English Wikipedia article whose main picture shows that thing ("Koala", "Flag of France", ' +
  '"Mona Lisa"), or "File:" and an exact Wikimedia Commons file name when you are certain of it. For the shape of a US state use ' +
  '"File:<State> in United States.svg" (for example "File:Ohio in United States.svg"). The front then asks the question ' +
  '("Which marsupial is this?", "Which state is this?") and must not name the answer.\n' +
  '- Elements of the periodic table: "kind": "element", front is the element\'s symbol and back its name (the app draws the tile itself).\n' +
  '- Battle of the Books: "kind": "book". front is only the question, in the form "In which book did/does ...?", about a specific ' +
  'small detail, worded so the answer is the book and its author (never a character, object or event), and it must not give away ' +
  'the title, the author or a word of the title. back is the book\'s exact title, author its author or authors, say how the ' +
  'author\'s name is said, in plain respelling with the stressed syllables in capitals ("Kate dih-KAM-ih-loh"). context is one ' +
  'short sentence on the scene around the moment, from the reader\'s side. You cannot open the books or the web, so write ' +
  'questions only from what you know of each book with confidence. Give quote (word for word from the book, 40 words at most), ' +
  'page, chapter and edition only when you are certain of them, and source only as the address of a page you are certain exists ' +
  '(the publisher\'s page for the book or its excerpt); otherwise leave each one out. Never invent a quote, page, chapter or ' +
  'address. Spread the questions evenly across all the books named, in a mixed order, and tag each card with its book\'s title.\n' +
  '- Every fact must be correct. No duplicates. Plain text only (no markdown, no emoji). American spelling.\n';

function draftPrompt(req, n) {
  return 'Make a set of flashcards for this request:\n"""' + req + '"""\n' +
    'Make ' + n + ' cards unless the request says how many.\n\n' + SHAPE;
}

function judgePrompt(req, n, a, b) {
  return 'Two assistants each drafted flashcards for this request:\n"""' + req + '"""\n' +
    'The set should have about ' + n + ' cards unless the request says how many.\n\n' +
    'Draft A:\n' + JSON.stringify(a) + '\n\nDraft B:\n' + JSON.stringify(b) + '\n\n' +
    'Judge them as a careful teacher would: which follows the request more closely (age, level, tiers, topic), ' +
    'and which is more accurate? Then write the final set: start from the better draft, swap in better cards from ' +
    'the other, correct any card that is wrong, drop duplicates, and keep the tags consistent. Work every math problem out again ' +
    'and fix any wrong answer. Keep each card\'s note, pic, kind and its book fields (author, say, quote, context, page, chapter, ' +
    'edition, source); correct a pic that is not an exact Wikipedia article title. On a book card, check that the question does not give ' +
    'the book away and that it really happens in that book; remove any quote, page, chapter, edition or source you are not certain of, ' +
    'and drop any card about a book you do not know well enough, listing that book in needs.\n\n' +
    'Reply with JSON only, no prose and no code fences, in exactly this shape:\n' +
    '{"better": "A" or "B" or "tie", "why": "one or two plain sentences a parent would understand, calling the drafts Draft A and Draft B", ' +
    '"title": "...", "needs": ["..."], "cards": [{"front": "...", "back": "...", "tags": ["..."], "from": "A" or "B" or "fixed", and any of the card fields below}]}\n' +
    'from says which draft the card came from, or "fixed" when you corrected or wrote it.\n' + SHAPE.replace(/^Reply[^\n]*\n[^\n]*\n/, '');
}

// ── Calling the two services ────────────────────────────────────────────────
async function claude(model, prompt, maxTokens) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error('The Claude key is not set up yet.'), { status: 503 });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model, max_tokens: maxTokens || 16000, messages: [{ role: 'user', content: prompt }] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error('Claude: ' + ((j.error && j.error.message) || r.status)), { status: 502 });
  return (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
}

async function openai(prompt) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw Object.assign(new Error('The OpenAI key is not set up yet.'), { status: 503 });
  const r = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
    body: JSON.stringify({ model: OPENAI_MODEL(), input: prompt, reasoning: { effort: 'low' }, text: { format: { type: 'json_object' } } })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error('OpenAI: ' + ((j.error && j.error.message) || r.status)), { status: 502 });
  if (typeof j.output_text === 'string') return j.output_text;
  let out = '';
  (j.output || []).forEach((o) => (o.content || []).forEach((c) => { if (typeof c.text === 'string') out += c.text; }));
  return out;
}

// ── Reading and cleaning what comes back ────────────────────────────────────
function parseJSON(text) {
  const s = String(text || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(s); } catch (e) {}
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch (e) {} }
  throw Object.assign(new Error('The answer could not be read as a set of cards.'), { status: 502 });
}
const clip = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
// a request keeps its lines (a long one is often a list of rules); REQ_MAX is the page's limit plus room for an added set's cards
const REQ_MAX = 6200;
const clipReq = (s) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, REQ_MAX);
function cleanSet(o, judged) {
  const cards = (Array.isArray(o && o.cards) ? o.cards : []).slice(0, 80).map((c) => {
    const card = {
      front: clip(c && c.front, 400), back: clip(c && c.back, 600),
      tags: (Array.isArray(c && c.tags) ? c.tags : []).map((t) => clip(t, 30)).filter(Boolean).slice(0, 6)
    };
    if (c && c.note) card.note = clip(c.note, 300);
    if (c && c.pic) card.pic = clip(c.pic, 160).replace(/[<>{}|\[\]]/g, '');
    if (c && /^(element|book)$/.test(c.kind)) card.kind = c.kind;
    if (card.kind === 'book') {
      if (c.author) card.author = clip(c.author, 80);
      if (c.say) card.say = clip(c.say, 80);
      if (c.quote) card.quote = clip(c.quote, 400).replace(/^["\u201c]+|["\u201d]+$/g, '');
      if (c.context) card.context = clip(c.context, 300);
      if (c.page) card.page = clip(c.page, 12);
      if (c.chapter) card.chapter = clip(c.chapter, 80);
      if (c.edition) card.edition = clip(c.edition, 120);
      const src = clip(c.source, 300);
      if (/^https:\/\/[^\s"<>]+$/.test(src)) card.source = src;
    }
    if (judged) card.from = /^(A|B|fixed)$/.test(c && c.from) ? c.from : 'fixed';
    return card;
  }).filter((c) => c.front && c.back);
  if (!cards.length && !(Array.isArray(o && o.needs) && o.needs.length)) throw Object.assign(new Error('The answer had no cards in it.'), { status: 502 });
  const out = { title: clip(o.title, 80) || 'New set', cards };
  const needs = (Array.isArray(o && o.needs) ? o.needs : []).map((t) => clip(t, 80)).filter(Boolean).slice(0, 12);
  if (needs.length) out.needs = needs;
  if (judged) { out.better = /^(A|B|tie)$/.test(o.better) ? o.better : 'tie'; out.why = clip(o.why, 400); }
  return out;
}

// ── Who is asking ───────────────────────────────────────────────────────────
async function account(body) {
  const acct = String(body.acct || '');
  if (/^g:/.test(acct)) {
    if (!body.idToken) {
      console.warn('flashcardsAi: a Google account came without its sign-in token', acct);
      throw Object.assign(new Error('Sign in again to use AI.'), { status: 401, why: 'no-token' });
    }
    let t = null, why = '';
    try { t = await admin.auth().verifyIdToken(String(body.idToken)); } catch (e) { why = (e && (e.code || e.message)) || 'bad-token'; }
    if (t && 'g:' + t.uid !== acct) why = 'other-account';
    if (why) {
      console.warn('flashcardsAi: sign-in token refused', acct, why);
      throw Object.assign(new Error('Sign in again to use AI.'), { status: 401, why: String(why).slice(0, 80) });
    }
    return acct;
  }
  if (!/^[A-Za-z0-9_-]{3,40}$/.test(acct)) throw Object.assign(new Error('Sign in to use AI.'), { status: 401 });
  const d = await db.doc('pins/' + acct).get();
  if (!d.exists || (d.data() || {}).moved) throw Object.assign(new Error('Sign in to use AI.'), { status: 401 });
  return acct;
}
async function spend(acct) {
  const day = new Date().toISOString().slice(0, 10);
  const ref = db.doc('aiUse/' + acct.replace(/[^A-Za-z0-9_:-]/g, '_') + '_' + day);
  const n = await db.runTransaction(async (tx) => {
    const s = await tx.get(ref), used = (s.exists && s.data().n) || 0;
    if (used >= DAILY()) return -1;
    tx.set(ref, { n: used + 1, acct, day, ts: Date.now() }, { merge: true });
    return used + 1;
  });
  if (n < 0) throw Object.assign(new Error('That is all the AI sets for today. Try again tomorrow.'), { status: 429 });
  return DAILY() - n;
}

exports.flashcardsAi = onRequest({ region: 'us-central1', timeoutSeconds: 540, memory: '256MiB', maxInstances: 5, cors: ORIGINS }, async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return; }
  try {
    const body = typeof req.body === 'object' && req.body ? req.body : JSON.parse(req.body || '{}');
    const acct = await account(body);
    if (body.op === 'check') { res.json({ ok: true }); return; }   // the sign-in alone, no AI (the deploy's own test)
    const request = clipReq(body.request);
    const n = Math.min(60, Math.max(4, Math.round(+body.count || 20)));
    if (!request) throw Object.assign(new Error('Say what the cards should be about.'), { status: 400 });
    const left = await spend(acct);
    if (body.op === 'draft') {
      const p = draftPrompt(request, n);
      const text = body.who === 'openai' ? await openai(p) : await claude(CLAUDE_MODEL(), p);
      res.json({ set: cleanSet(parseJSON(text), false), model: body.who === 'openai' ? OPENAI_MODEL() : CLAUDE_MODEL(), left });
      return;
    }
    if (body.op === 'judge') {
      const d = body.drafts || {};
      const sets = ['a', 'b'].map((k) => { try { return cleanSet(d[k], false); } catch (e) { return null; } });
      if (!sets[0] && !sets[1]) throw Object.assign(new Error('There was no draft to judge.'), { status: 400 });
      const text = await claude(JUDGE_MODEL(), judgePrompt(request, n, sets[0] || { cards: [] }, sets[1] || { cards: [] }), 24000);
      res.json({ set: cleanSet(parseJSON(text), true), model: JUDGE_MODEL(), left });
      return;
    }
    throw Object.assign(new Error('Unknown request.'), { status: 400 });
  } catch (e) {
    if (!e.status) console.error('flashcardsAi:', e);
    res.status(e.status || 500).json({ error: e.message || 'Something went wrong.', why: e.why || undefined });
  }
});
