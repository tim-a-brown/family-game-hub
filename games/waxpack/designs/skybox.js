'use strict';
// SkyBox's baseball fronts, year by year (The Upper Deck Company's permission, 2026-11-28, covers SkyBox). designs.js
// has the format; WaxDesigns.kit has the parts. Each year is the set SkyBox put out under its own name that year, drawn
// from the real cards Tim gathered (Dropbox, Wax Pack refs/SkyBox, four cards a year with their backs); the cards and
// how sure each is are in games/waxpack/designs-notes.txt.
//   1997 E-X2000, 1998 Dugout Axcess, 1999 SkyBox Premium, 2000 SkyBox (2001 drawn as 2000: no card to compare).
(function (root) {
  var W = root.WaxDesigns, K = W && W.kit; if (!K) return;
  var def = K.def, P = K.P, B = K.B, T = K.T, V = K.V, MK = K.K, bk = K.bk;
  var HV = "'Helvetica Neue',Helvetica,'Wax F Arimo',Arial,sans-serif", HVF = 'font-family:' + HV;
  function sv(w, h, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }

  // 1997 E-X2000 (Frank Thomas, Kevin Appier, Andy Pettitte, Mark McGwire): a swirl of rainbow foil to every edge, its
  // main color changing card to card; a cream frame round a window of sky (a sunset, storm clouds, a blue sky); the
  // player cut out of his photograph and standing over the frame and the foil; the name in tall condensed gold
  // capitals and small letters with a dark keyline at the lower left, the E-X2000 mark at the lower right, and the team
  // and position in small spaced white capitals on a black strip at the foot
  var SWIRL = [{ a: '#3a3fb8', b: '#8a4fd6', c: '#2fb8d8', d: '#d84fa8' }, { a: '#e0901c', b: '#f2c84a', c: '#d8402a', d: '#8a4fd6' },
    { a: '#c8327a', b: '#f06aa8', c: '#7a3ad0', d: '#f2a040' }, { a: '#d82a4a', b: '#f05a9a', c: '#8a2ad0', d: '#f0a040' },
    { a: '#2a8a6a', b: '#4fd0a8', c: '#3a6ad8', d: '#d8c84a' }];
  var SKY = [
    // sunset
    'radial-gradient(ellipse 46% 7% at 64% 18%,rgba(255,170,70,.85),transparent 70%),radial-gradient(ellipse 40% 6% at 30% 30%,rgba(255,150,60,.8),transparent 70%),' +
    'radial-gradient(ellipse 55% 8% at 70% 44%,rgba(240,120,50,.75),transparent 70%),radial-gradient(ellipse 36% 5% at 24% 58%,rgba(255,180,90,.7),transparent 70%),' +
    'radial-gradient(ellipse 60% 9% at 50% 86%,rgba(255,150,40,.85),transparent 70%),linear-gradient(180deg,#4a2238,#7a3640 40%,#5a2c3c 70%,#a8502c)',
    // storm clouds
    'radial-gradient(ellipse 40% 16% at 26% 24%,rgba(240,240,236,.75),transparent 70%),radial-gradient(ellipse 30% 14% at 74% 40%,rgba(225,226,222,.7),transparent 70%),' +
    'radial-gradient(ellipse 50% 18% at 40% 70%,rgba(70,74,78,.85),transparent 70%),radial-gradient(ellipse 36% 12% at 80% 84%,rgba(210,212,208,.6),transparent 70%),' +
    'linear-gradient(180deg,#5c6266,#8a9094 40%,#4e5458 75%,#6e7478)',
    // a blue sky
    'radial-gradient(ellipse 44% 12% at 30% 26%,rgba(255,255,255,.9),transparent 70%),radial-gradient(ellipse 34% 10% at 76% 46%,rgba(255,255,255,.85),transparent 70%),' +
    'radial-gradient(ellipse 50% 14% at 46% 74%,rgba(250,250,255,.85),transparent 70%),linear-gradient(180deg,#3a6ec8,#6a9ae0 55%,#a8c8f0)'];
  def('skybox', 1997, { bg: 'radial-gradient(ellipse 60% 40% at 72% 18%,rgba(255,255,255,.35),transparent 70%),conic-gradient(from 200deg at 38% 62%,pk.a,pk.b,pk.c,pk.a,pk.d,pk.b,pk.a)',
    tex: ['gloss'], pal: SWIRL, pal2: SKY,
    ph: P(3, 3, 94, 128, { f: 'saturate(1.08) contrast(1.06)', cut: { bg: 'rgba(0,0,0,0)', edge: 1, cf: 'drop-shadow(0 .5cqw .8cqw rgba(0,0,0,.45))' } }),
    L: [B(11, 11.4, 78, 97.4, { bg: '#efe2d6', sh: 'inset 0 0 0 .3cqw #b9a898, 0 .4cqw 1cqw rgba(0,0,0,.35)', zi: 0 }),
      B(13.6, 14, 72.8, 92.2, { bg: 'pk2', sh: 'inset 0 0 0 .25cqw #8a7a6a', zi: 0 }),
      T('nm', 7, 113.4, 72, 15, { f: "'Wax F Pathway Gothic One','Wax Block',var(--cond)", w: 400, z: 12, c: '#e9c25a', kl: { w: .5, c: '#2a1d08' }, ts: '.3cqw .4cqw 0 rgba(0,0,0,.55)', lh: 1, ls: '-.01em' }),
      MK(78, 109, 20, 20),
      B(7, 130, 86, 5.2, { bg: '#111' }),
      T('{FT} • {PS}', 9, 130.2, 82, 4.8, { f: HV, w: 700, z: 2.7, c: '#fff', up: 1, ls: '.32em', al: 'c' })],
    bk: bk('white', {}), sure: 'a' });

  // 1998 Dugout Axcess (Thomas, Appier, Pettitte, Jason Giambi): the photograph to every edge with a streaky burst of
  // foil coming in from the top right and along the foot in colors that suit the club; a black swoosh like a ring laid
  // flat at the lower left; the name in heavy slab small letters on a white plate ruled in black, the club in white
  // bold italic small letters under it, the position in a small black pill joined to the plate by a thin black bracket,
  // and the Dugout Axcess mark over the plate at the right
  // the burst's colors by club, as the cards had it (orange for the White Sox, green and gold for the A's)
  var FIRE = { a: '#f2a02a', b: '#e0402a', c: '#f6d24a' }, LEAF = { a: '#3ab04a', b: '#e0b02a', c: '#9ad84a' }, SEA = { a: '#2a6ad8', b: '#5ad0f0', c: '#e8e8f0' };
  var FLAME = { OAK: LEAF, SEA: { a: '#1a9a8a', b: '#5ad0c0', c: '#e8e8f0' }, FLO: { a: '#1a9a8a', b: '#f2a02a', c: '#5ad0c0' }, COL: { a: '#7a3ad0', b: '#c8c8d8', c: '#b080f0' },
    KCA: SEA, LAN: SEA, TOR: SEA, NYA: SEA, NYN: { a: '#2a6ad8', b: '#f2802a', c: '#5ad0f0' }, TEX: SEA, MIN: SEA, MON: SEA, CHN: SEA, MIL: SEA, SDN: SEA, TBA: SEA, _: FIRE };
  function streaks() {
    var s = '', i, x, y, k;
    for (i = 0; i < 26; i++) {   // from the top right corner, raking down to the left
      x = 101 - (i % 6) * 1.8; y = (i * 5.3) % 46; k = ['a', 'b', 'c'][i % 3];
      s += '<path d="M' + (x + 4) + ' ' + (y - 3) + 'L' + (x - 9 - (i % 4) * 3) + ' ' + (y + 7 + (i % 5)) + '" stroke="{pk.' + k + '}" stroke-width="' + (.5 + (i % 4) * .35) + '" stroke-linecap="round" opacity="' + (.45 + (i % 3) * .18) + '"/>';
    }
    for (i = 0; i < 40; i++) {   // along the foot, rising to the right
      x = (i * 7.3) % 104 - 2; y = 140 - (i % 6) * 3.2; k = ['a', 'b', 'c'][i % 3];
      s += '<path d="M' + x + ' ' + y + 'L' + (x + 8 + (i % 3) * 3) + ' ' + (y - 9 - (i % 4) * 2) + '" stroke="{pk.' + k + '}" stroke-width="' + (.6 + (i % 4) * .4) + '" stroke-linecap="round" opacity="' + (.4 + (i % 3) * .2) + '"/>';
    }
    return '<defs><linearGradient id="sbd8" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="{pk.a}" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="sbf8" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{pk.a}" stop-opacity="0"/><stop offset="1" stop-color="{pk.b}" stop-opacity=".7"/></linearGradient></defs>' +
      '<path d="M70 0H100V44Q92 22 70 0Z" fill="url(#sbd8)"/><path d="M0 118Q50 112 100 104V140H0Z" fill="url(#sbf8)"/>' + s;
  }
  def('skybox', 1998, { bg: '#2a2a2a', tex: ['gloss'], pal: FLAME, ph: P(0, 0, 100, 140, { f: 'saturate(1.12) contrast(1.05)' }),
    L: [V(0, 0, 100, 140, sv(100, 140, streaks())),
      V(2, 104, 66, 22, sv(66, 22, '<path d="M64 4C40 -1 6 2 2 10C-1 16 18 20 40 19L40 15.6C20 16.4 6 14 7.4 10.4C9 5.6 36 3 64 4Z" fill="#141414"/>' +
        '<path d="M62 7.6C42 4 14 5.6 10 10" fill="none" stroke="#3a3a3a" stroke-width=".6"/>')),
      V(36, 116, 62, 20, sv(62, 20, '<rect x="1" y="1" width="60" height="10.6" fill="#fff" stroke="#141414" stroke-width="1.2"/>' +
        '<path d="M14 11.6V17H50" fill="none" stroke="#141414" stroke-width=".9"/><path d="M58 11.6V14.4" stroke="#141414" stroke-width=".9"/>')),
      T('nm', 38, 116.8, 58, 9.4, { f: "'Wax F Coustard',var(--slab),Georgia,serif", w: 800, z: 6.4, c: '#141414', lo: 1, al: 'c' }),
      B(85.4, 129.8, 12.6, 5.6, { bg: '#141414', rd: '2.8cqw', sh: '0 0 0 .3cqw rgba(255,255,255,.5)' }),
      T('PS', 85.4, 129.8, 12.6, 5.6, { f: HV, w: 900, z: 3, c: '#fff', al: 'c' }),
      T('ft', 3, 128.6, 62, 7.6, { f: HV, w: 900, it: 1, z: 4.8, c: '#fff', lo: 1, kl: { w: .45, c: '#141414' }, ts: '.3cqw .3cqw 0 rgba(0,0,0,.6)' }),
      MK(70, 96, 28, 19)],
    bk: bk('white', {}), sure: 'a' });

  // 1999 SkyBox Premium (Kenny Rogers, Orlando Hernandez, Jason Giambi, Bernie Williams): the photograph to every edge,
  // its background washed out in the club's colors and fading to white at the edges and the foot; a square of gold foil
  // at the top left with skybox small over it; his initials in a large gold script in the lower middle; the club and
  // the position in small gold capitals, and the name in large gold foil capitals at the foot
  def('skybox', 1999, { bg: '#f6f2e6', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: 'saturate(.85) contrast(.92) brightness(1.08)' }),
    L: [B(0, 0, 100, 140, { bg: 'radial-gradient(ellipse 52% 46% at 50% 44%,transparent 55%,color-mix(in srgb,var(--t1) 38%,transparent) 80%,color-mix(in srgb,var(--t2) 30%,transparent))' }),
      B(0, 0, 100, 140, { bg: 'linear-gradient(90deg,rgba(250,248,240,.55),transparent 14% 86%,rgba(250,248,240,.55)),linear-gradient(180deg,rgba(250,248,240,.35),transparent 10% 66%,rgba(250,248,240,.86) 88%,#faf8f0)' }),
      MK(4, 2.6, 20, 15),
      T('{FN0} {LN0}', 18, 98, 64, 22, { f: "'Wax F Pinyon Script','Wax Script',cursive", z: 15, c: '#c99a26', al: 'c', ts: '0 .2cqw .5cqw rgba(60,40,0,.45)', lh: 1 }),
      T('{FT} • {PF}', 6, 119.6, 88, 4.2, { f: HV, w: 900, z: 2.8, c: '#a87c14', up: 1, al: 'c', ls: '.04em', ts: '0 0 .6cqw rgba(255,252,240,.95)' }),
      T('NM', 4, 124, 92, 11, { f: HV, w: 900, z: 7.4, c: '#d9ad3a', up: 1, al: 'c', ls: '.08em', kl: { w: .2, c: '#8a6418' }, ts: '0 .2cqw 0 #f8e6a0' })],
    bk: bk('white', {}), sure: 'a' });

  // 2000 SkyBox (Tino Martinez, Orlando Hernandez, Johnny Damon, Tim Hudson): the photograph to every edge, its
  // background run into streaks; a small plate of dark silver foil lettered SKYBOX at the lower left; the first name in
  // small dark inscriptional capitals over the last name in large ones, its first letter larger; the club and the
  // position in spaced red capitals under them
  var S2000 = { bg: '#3a3c38', tex: ['gloss'], ph: P(0, 0, 100, 140, { f: 'saturate(1.04) contrast(1.06)' }),
    L: [B(0, 0, 100, 140, { bg: 'linear-gradient(90deg,rgba(255,255,255,.14),transparent 18% 82%,rgba(255,255,255,.14)),linear-gradient(180deg,transparent 58%,rgba(236,232,224,.42) 78%,rgba(236,232,224,.58))' }),
      MK(6, 90, 18, 8),
      T('FN', 24, 98.6, 52, 6.4, { f: 'cinz', w: 600, z: 5, c: '#262622', al: 'c', ls: '.06em', ts: '0 0 .8cqw rgba(255,255,255,.6)' }),
      T('{LN0}{LN1}', 3, 104, 94, 17, { f: 'cinz', w: 600, z: 11.6, c: '#262622', al: 'c', up: 1, rz: [1.28, 1], ts: '0 0 1cqw rgba(255,255,255,.55)', lh: 1 }),
      T('{FT} • {PS}', 6, 125, 88, 4.6, { f: 'cinz', w: 700, z: 3, c: '#d8452a', al: 'c', up: 1, ls: '.2em', ts: '0 0 .6cqw rgba(0,0,0,.5)' })],
    bk: bk('white', {}), sure: 'a' };
  def('skybox', 2000, S2000);
  def('skybox', 2001, Object.assign({}, S2000, { sure: 'c', note: "2000's design: no 2001 SkyBox base card could be found" }));
})(this);
