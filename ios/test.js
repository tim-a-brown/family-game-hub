// Run in the app by ios/build.sh test, in two simulators at once: 'who' is A (opens a table) or B (sits down at it). They play a
// whole game of Connect Four over the app's own link and each says what it saw.
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (what, f, ms = 40000) => { const t = Date.now(); while (Date.now() - t < ms) { try { const x = await f(); if (x) return x; } catch (e) {} await wait(150); } throw new Error(who + ' gave up waiting for ' + what + ' ' + JSON.stringify({ near: !!window.Nearby, people: window.Nearby && Nearby.people(), page: location.href })); };
if (localStorage.my_name !== who) { localStorage.clear(); localStorage.my_name = who; localStorage.fgh_mode = 'guest'; location.reload(); return who + ' set up'; }
const t0 = Date.now();
await until('the other device', () => Nearby.people().length > 0);
const linked = Date.now() - t0;
if (who === 'B') await until('A’s table', () => Nearby.tables('connectfour').length);
(await until('the Nearby button', () => document.querySelector('.k-near'))).click();
await until('both seated', () => TurnNet._t.d && TurnNet._t.d.seats.length === 2);
if (who === 'A') { await wait(800); document.querySelector('.olt button.btn-primary').click(); }
await until('the game', () => TurnNet._t.d.status === 'playing');
await wait(2500);
const col = who === 'A' ? 3 : 2;
while (TurnNet._t.d.status === 'playing') {
  await until('my turn', () => TurnNet._t.d.status !== 'playing' || TurnNet.net.myTurn());
  if (TurnNet._t.d.status !== 'playing') break;
  const seq = TurnNet._t.seq; let last = 0;
  await until('my move to land', () => { if (TurnNet._t.seq > seq) return true; if (Date.now() - last > 600) { last = Date.now(); [...document.querySelectorAll('button.col')][col].click(); } }); await wait(700);   // (a tap while a disc is still falling is ignored)
}
return JSON.stringify({ who, linkedMs: linked, status: TurnNet._t.d.status, moves: TurnNet._t.seq - 1, won: TurnNet._t.d.result && TurnNet._t.d.result.win, secure: window.isSecureContext, origin: location.origin, standalone: navigator.standalone, sw: 'serviceWorker' in navigator });
