// node scripts/flashcards-parse-test.js : checks games/flashcards/parse.js on every format it reads
const P = require('../games/flashcards/parse.js');
const assert = require('assert');
function t(name, text, fn) { const r = P.parse(text); try { fn(r); console.log('ok  ', name); } catch (e) { console.log('FAIL', name, JSON.stringify(r)); process.exitCode = 1; } }
t('separators', 'cat :: gato\ndog\tperro\nhouse = casa\nred - rojo\nblue: azul', r => { assert.equal(r.cards.length, 5); assert.equal(r.cards[3].b, 'rojo'); });
t('title and groups', '# Spanish\n## Animals\ncat :: gato\n## Colors\n- red: rojo #easy', r => { assert.equal(r.title, 'Spanish'); assert.deepEqual(r.cards[1].t, ['Colors', 'easy']); });
t('table', '| Word | Meaning | Tags |\n|---|---|---|\n| big | large | Tier_1 |\n| vast | very large | Tier 2 |', r => { assert.equal(r.cards.length, 2); assert.deepEqual(r.cards[0].t, ['Tier 1']); });
t('Q/A', 'Q: What is 2+2?\nA: 4\n\nQ: Capital of France?\nA: Paris', r => { assert.equal(r.cards.length, 2); assert.equal(r.cards[1].b, 'Paris'); });
t('blocks', 'Photosynthesis\nHow plants make food from light\n\nMitosis\nCell division\ninto two cells', r => { assert.equal(r.cards.length, 2); assert.equal(r.cards[1].b, 'Cell division\ninto two cells'); });
t('csv', '"necessary","The word with one c and two s","Tier 3"\nbecause,why', r => { assert.equal(r.cards.length, 2); assert.deepEqual(r.cards[0].t, ['Tier 3']); });
t('numbered', '1. sun — sol\n2. moon — luna', r => { assert.equal(r.cards[1].f, 'moon'); });
t('time not split', 'Lunch time\n12:30 pm', r => { assert.equal(r.cards.length, 1); assert.equal(r.cards[0].b, '12:30 pm'); });
