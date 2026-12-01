#!/usr/bin/env python3
"""Adds every other real card of a player in a set to Wax Pack's checklists (Tim, 2026-12-01: "two cards of the same
person in a set are allowed if they're real, distinctly different cards"). build-waxpack-backs.py keeps one number a
player a set (`no`, his own card); this finds the others in Baseball Almanac's checklists and writes them

  - into games/waxpack/backs/*.json as `nx: {"topps:1988": [[386, "as"], [2, "rb"]]}` (the other cards, in the order
    of their numbers; a printing of a number carries the checklist's note third: [98, "cor", "Kevin Romine
    Pictured"]), and `nk: {"topps:1975": "hl"}` where the card `no` names is itself one of the kinds below (a player
    whose only card in a set is his All-Star card), or `nk: {"fleer:1989": ["err", "Randy Kutcher Pictured"]}` where
    his own number was printed more than one way (the first printing is the one `no` names, the others are in `nx`
    under the same number), and
  - into games/waxpack/pool.json, one entry a card (a player can be in a set's list more than once, so `c` may hold
    0 deltas; his own card comes first among his, then the others by number) with a parallel `k` list a set: the
    card's kind, 0 for his own card (a set where every card is 0 has a bare 0 in place of its list). The file's `v`
    is 3, and `t` (an object a set, or 0) holds the note of each printing by its place in the set's lists.

  python3 scripts/build-waxpack-extra.py <lahman parquet dir> <work dir>

Run it after build-waxpack-backs.py and build-waxpack-pool.py (both rewrite their files whole; build-waxpack-pool.py
reads `nx` and `nk` back out of the backs, so a pool rebuilt after this keeps the extra cards). It patches both files
in place and can be run again: the pool's own cards (kind 0) are kept, and every extra card is worked out afresh.

The work dir holds what was downloaded from www.baseball-almanac.com, one request at a time a second or more apart,
with the User-Agent "FamilyGameHub/1.0 (private family app)" (2026-12-01):
  mk/<Maker>.html  baseball_cards/baseball_card_sets.php?m=<Maker>: the maker's sets by year, each with its code
  ba/<code>.html   baseball_cards/baseball_cards_oneset.php?s=<code>: the set's checklist, every card linked to the
                   player's own id (the same as Lahman's playerID), with a note for a subset card ("A.L. All-Star")
The set read for each of the pool's maker-years is the one titled with the maker's name alone ("Topps (792 Cards)"),
or the one named in HAND.

What counts as another card: a separately numbered card in the set that names this one player only. Every printing of one number that
the checklist letters ("98 (a)", "98 (b)") is a card of its own (Tim, 2026-12-01: "A corrected version of an error card,
numbered the same as the error should be a second card"), and so are the famous errors it doesn't letter (FAMOUS). Not
counted: a card that names several players (Rookie Stars,
league leaders), and the cards the pool doesn't treat as player cards: team leaders, checklists, team cards, manager's
cards, and Donruss's Diamond Kings (they are the pool's own `dk:` sets). A player's cards are counted only where the
pool already has him in that set and his own card's number is on this checklist (so the numbering agrees).

The kinds (`k` in the pool, the second item of each `nx` pair):
  0     his own card in the set (the backs' `no`)
  as    an All-Star card               rb   a Record Breaker card         hl   a season highlight
  ps    a postseason card (World Series, playoffs)                     tbc  Turn Back the Clock
  ia    an In Action card              aw   an award card (MVP, Cy Young, Rookie of the Year, Silver Slugger)
  rs    the second series of a set that printed each player twice (1938 Goudey's 265 to 288)
  alt   another card of his the checklist gives no note, or notes as a traded card (1933 Goudey's four Babe Ruths,
        1981 Donruss, a traded player's card in a later series, an unnoted subset such as 1991 Score's)
  sub   a card of a noted subset not above (Super Veteran, Dream Team, Star Power, Boyhood Photos)
  err   the error printing of a number, cor its corrected printing (1989 Fleer's Kevin Romine with Randy Kutcher
        pictured, then with himself; 1989 Fleer's Billy Ripken by hand)
  va, vb, vc  printings of one number the checklist tells apart by a note but not as error and correction (1949
        Bowman's name on the front or not, 1954 Bowman's traded line), by the checklist's letter
A few unnoted subsets are named by number (BYNO: 1958 and 1961 Topps' All-Stars, 1961 Topps' MVPs, 1968 Topps'
All-Stars, 1938 Goudey's second series).
"""
import sys, os, re, json, glob, html, collections, unicodedata
import pyarrow.parquet as pq

LAH, WORK = sys.argv[1], sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
G = os.path.join(ROOT, 'games', 'waxpack')
def W(p): return os.path.join(WORK, p)
def skey(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    s = re.sub('[̀-ͯ]', '', s)
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', s)).strip()

# ── the players: Lahman's id -> the game's id, as build-waxpack-pool.py makes it ────────────────────────────────
def T(n): return pq.read_table(os.path.join(LAH, n + '.parquet')).to_pydict()
def rows(d):
    ks = list(d.keys())
    for i in range(len(d[ks[0]])): yield {k: d[k][i] for k in ks}
people, bat, pit = T('People'), T('Batting'), T('Pitching')
yrs = collections.defaultdict(list)
for r in rows(bat):
    if (r['AB'] or 0) > 0: yrs[r['playerID']].append(r['yearID'])
for r in rows(pit):
    if (r['IPOuts'] or 0) > 0: yrs[r['playerID']].append(r['yearID'])
pidOf = {}
for r in rows(people):
    if yrs.get(r['playerID']):
        pidOf[r['playerID']] = skey(r['nameLast']).replace(' ', '') + '-' + skey(r['nameFirst']).replace(' ', '') + '-' + str(min(yrs[r['playerID']]))

# ── the pool as it stands: its own cards (kind 0) ───────────────────────────────────────────────────────────────
PF = os.path.join(G, 'pool.json')
pool = json.load(open(PF))
BASE = {}   # key -> {pid: number}
for si, key in enumerate(pool['s']):
    pi = 0
    d = BASE.setdefault(key, {})
    for j, dl in enumerate(pool['c'][si]):
        pi += dl
        # a player's own card comes first among his; the rest are extra cards from an earlier run, worked out afresh
        if j and not dl: continue
        d[pool['p'][pi]] = pool['n'][si][j]

# ── the sets: Baseball Almanac's code for each of the pool's maker-years ───────────────────────────────────────
NAME = {'topps': ['Topps'], 'bowman': ['Bowman'], 'donruss': ['Donruss'], 'opc': ['O-Pee-Chee'], 'fleer': ['Fleer'],
        'upperdeck': ['Upper Deck'], 'ultra': ['Ultra', 'Fleer Ultra'], 'sp': ['Upper Deck SP', 'SP'], 'leaf': ['Leaf'],
        'score': ['Score'], 'studio': ['Studio', 'Leaf Studio'], 'pinnacle': ['Pinnacle'], 'flair': ['Flair'],
        'pacific': ['Pacific', 'Pacific Crown Collection'], 'select': ['Select'],
        'cc': ["Upper Deck Collector's Choice", "Collector's Choice"], 'sportflics': ['Sportflics'],
        'skybox': ['Skybox', 'SkyBox'], 'goudey': ['Goudey'], 'playball': ['Play Ball'], 'crackerjack': ['Cracker Jack']}
HAND = {'crackerjack:1914': ['1914cra01'], 'crackerjack:1915': ['1915cra01'], 'goudey:1936': ['1936gou02'],
        'goudey:1938': ['1938gou01'], 'goudey:1941': ['1941gou01'], 'topps:1951': ['1951top01', '1951top02'],
        'bowman:1953': ['1953bow02', '1953bow01'], 'fleer:1998': ['1998fle01'], 'topps:2009': ['2009top01', '2009top02']}
SETS = collections.defaultdict(list)   # year -> [(code, title)]
for f in sorted(glob.glob(W('mk/*.html'))):
    s = open(f, encoding='utf8', errors='ignore').read()
    for c, t in re.findall(r"href='baseball_cards_oneset.php\?s=([^']+)'[^>]*>(.*?)</a>", s, re.S):
        SETS[int(c[:4])].append((c, re.sub(r'\s*\(\d+ Cards\)', '', re.sub('<[^>]+>', '', html.unescape(t))).strip()))
CODES = {}
for key in pool['s']:
    mk, y = key.split(':'); y = int(y)
    if key in HAND: CODES[key] = HAND[key]; continue
    c = [code for code, t in SETS.get(y, []) if mk in NAME and t in NAME[mk]]
    if len(c) == 1: CODES[key] = c

def baRows(path):
    s = open(path, encoding='utf8', errors='ignore').read(); out = []
    for no, rest in re.findall(r"<td class='datacolBlueR middle'>([^<]*)</td>(.*?)</tr>", s, re.S):
        cells = re.findall(r"<td[^>]*>(.*?)</td>", rest, re.S)
        if not cells: continue
        ids = re.findall(r"player\.php\?p=([a-z0-9.]+)", cells[0])
        note = ' '.join(re.sub('<[^>]+>', '', html.unescape(x)).strip() for x in cells[1:]).strip()
        out.append((no.strip(), ids, note))
    return out

# ── what a note says the card is ─────────────────────────────────────────────────────────────────────────────
OUT = re.compile(r'checklist|leaders?\b|manager|coach|team (card|photo)|diamond kings?', re.I)
KINDS = [('alt', r'traded'), ('rb', r'record (breaker|setter)'), ('tbc', r'turn back the clock'), ('as', r'all.?star'),
         ('ps', r'world series|playoff|post.?season|championship series|\bALCS\b|\bNLCS\b'),
         ('hl', r'highlight|unforgettable|magic moments|golden memories'), ('ia', r'in action'),
         ('aw', r'\bmvps?\b|cy young|rookie of the year|award|silver slugger|gold glove')]
PLAIN = re.compile(r'on card$|^rookie( card)?$|^rc$|^(no )?name on (front|back)|^(script|print) (name )?on back|'
                   r'^rookie / |^(no )?traded line|error|corrected|^portrait|variation|'
                   # a rookie's or prospect's own card, a short print, 1998 Select's star tiers: his card in the base set
                   r'rookie|prospect|draft pick|future stars?|diamond debuts|short print|^\d-star$', re.I)
def kindOf(note):
    if not note or PLAIN.search(note): return 0
    if OUT.search(note): return None
    for k, rx in KINDS:
        if re.search(rx, note, re.I): return k
    return 'sub'
# subsets the checklist leaves unnoted, by number
BYNO = {'topps:1958': [(476, 495, 'as')], 'topps:1961': [(471, 486, 'aw'), (566, 589, 'as')],
        'topps:1968': [(361, 380, 'as')], 'goudey:1938': [(265, 288, 'rs')]}
def num(no):
    m = re.match(r'^(\d+)', no)
    return int(m.group(1)) if m else None
def letter(no):   # "4 (a)", "98(b)": the lettered printing of a number, '' for a plain one
    m = re.match(r'^\d+\s*\(?([a-z])\)?$', no.strip())
    return m.group(1) if m else ''
# The printings of one number (Tim, 2026-12-01: "A corrected version of an error card, numbered the same as the error
# should be a second card"): the checklist letters them, "98 (a)" and "98 (b)", each with its note. An error printing
# is 'err', its corrected printing 'cor'; a pair that is neither (1949 Bowman's name on the front or not, a traded line
# added) is 'va', 'vb', 'vc' by letter. The note is kept as the checklist says it, less its [ERR]/(Corrected) tag.
def varKinds(L):   # L: [(letter, note)] of one player's one number -> [(letter, kind, note)]
    ERR = re.compile(r'\berr(or)?\b|reverse negative|wrong (photo|name)', re.I)
    COR = re.compile(r'\bcor(rect(ed|ion)?)?\b', re.I)
    out = []
    for lt, note in L:
        k = 'err' if ERR.search(note) and not COR.search(note) else 'cor' if COR.search(note) else ''
        out.append([lt, k, note])
    if any(x[1] for x in out):   # one side of an error and its correction names itself: the other is the other side
        for x in out:
            if not x[1]: x[1] = 'cor' if any(y[1] == 'err' for y in out) else 'err'
    else:
        for x in out: x[1] = 'v' + x[0]
    for x in out:
        x[2] = re.sub(r'\s*[\[(](err|cor|error|corrected|correction)[\])]\s*', ' ', x[2], flags=re.I)
        x[2] = re.sub(r'^(error|correction|corrected)\s*\|\s*', '', x[2], flags=re.I).strip()
    return out
# A famous error the checklist doesn't letter: the error printing and the corrected printing of the same number
# (cards.js FAMOUS_ERR says the same cards in words)
FAMOUS = {('fleer:1989', 'ripken-billy-1987', 616): 'Words written on the knob of his bat',
          ('topps:1990', 'thomas-frank-1990', 414): 'No name on the front',
          ('upperdeck:1989', 'murphy-dale-1976', 357): 'Photo printed backward'}

ADD = collections.defaultdict(dict)   # key -> {pid: [(number, kind)]}
BK = collections.defaultdict(dict)    # key -> {pid: kind of his own card}
STAT = collections.Counter(); missing = []
for key, codes in sorted(CODES.items()):
    have = [c for c in codes if os.path.exists(W('ba/%s.html' % c))]
    if not have: missing.append(key); continue
    mine = collections.defaultdict(dict)   # pid -> {number: kind}
    lett = collections.defaultdict(lambda: collections.defaultdict(list))   # pid -> number -> [(letter, note)]
    for c in have:
        for no, ids, note in baRows(W('ba/%s.html' % c)):
            if len(ids) != 1 or ids[0] not in pidOf: continue
            n = num(no); pid = pidOf[ids[0]]
            if n is None or pid not in BASE.get(key, {}): continue
            if letter(no): lett[pid][n].append((letter(no), note))
            k = kindOf(note)
            if key.startswith('donruss:') and 1982 <= int(key[-4:]) <= 1991 and n <= 26: k = None   # Diamond Kings
            for a, b, kk in BYNO.get(key, []):
                if a <= n <= b and k == 0: k = kk
            was = mine[pid].get(n, 'none')
            if was == 'none' or was is None or (k == 0 and was != 0): mine[pid][n] = k
    for (fk, fp, fn), fnote in FAMOUS.items():
        if fk == key and BASE[key].get(fp) == fn and fn in mine.get(fp, {}) and not lett[fp][fn]:
            lett[fp][fn] = [('a', fnote + ' (error)'), ('b', 'Corrected')]
    for pid, d in mine.items():
        own = BASE[key][pid]
        if own not in d: STAT['his own number is not on the checklist'] += bool(len(d) > 1); continue
        V = {n: varKinds(lett[pid][n]) for n in d if len(lett[pid][n]) > 1}
        if own in V:   # his own card is printed more than one way: the first printing is the pool's, the rest extra
            BK[key][pid] = [V[own][0][1], V[own][0][2]]; STAT['printing ' + V[own][0][1]] += 1
        elif d[own] not in (0, None): BK[key][pid] = d[own]
        L = []
        for n in sorted(d):
            k = d[n]
            if n in V:
                for i, (lt, vk, note) in enumerate(V[n]):
                    if n == own and i == 0: continue
                    L.append((n, vk, note)); STAT['printing ' + vk] += 1
                continue
            if n == own or k is None: continue
            if k == 0: k = 'alt'
            L.append((n, k, '')); STAT[k] += 1
        if L: ADD[key][pid] = L

# ── write the backs ──────────────────────────────────────────────────────────────────────────────────────────
byPid = collections.defaultdict(dict); byPidK = collections.defaultdict(dict)
for key, d in ADD.items():
    for pid, L in d.items(): byPid[pid][key] = [[n, k, t] if t else [n, k] for n, k, t in L]
for key, d in BK.items():
    for pid, k in d.items(): byPidK[pid][key] = k
def bucket(pid): return (re.sub('[^a-z0-9]', '', pid.split('-')[0]) + '__')[:3]
files = collections.defaultdict(set)
for pid in set(byPid) | set(byPidK): files[bucket(pid)].add(pid)
nb = 0
for f in glob.glob(os.path.join(G, 'backs', '*.json')):
    if os.path.basename(f).startswith('_'): continue
    d = json.load(open(f)); ch = False
    for pid, e in d.items():
        for fld, src in (('nx', byPid), ('nk', byPidK)):
            v = src.get(pid)
            if v and e.get(fld) != v: e[fld] = dict(sorted(v.items())); ch = True
            elif not v and fld in e: del e[fld]; ch = True
    if ch: json.dump(d, open(f, 'w'), separators=(',', ':'), ensure_ascii=False); nb += 1

# ── write the pool: every card an entry, the kinds alongside ──────────────────────────────────────────────────
pids = sorted(set(pool['p']))
ix = {p: i for i, p in enumerate(pids)}
C, N, K, T = [], [], [], []
for key in pool['s']:
    # a player's own card first, then his other cards by number
    def bk(p):
        v = BK.get(key, {}).get(p, 0)
        return (v[0], v[1]) if isinstance(v, list) else (v, '')
    L = [(ix[p], 0, no) + bk(p) for p, no in BASE[key].items()]
    L += [(ix[p], 1, n, k, t) for p, A in ADD.get(key, {}).items() for n, k, t in A]
    L.sort(key=lambda x: (x[0], x[1], x[2]))
    d, prev = [], 0
    for x in L: d.append(x[0] - prev); prev = x[0]
    C.append(d); N.append([x[2] or 0 for x in L]); K.append([x[3] for x in L] if any(x[3] for x in L) else 0)
    T.append({str(i): x[4] for i, x in enumerate(L) if x[4]} or 0)
before = sum(len(BASE[k]) for k in pool['s'])
json.dump({'v': 3, 's': pool['s'], 'p': pids, 'c': C, 'n': N, 'k': K, 't': T}, open(PF, 'w'), separators=(',', ':'))
after = sum(len(x) for x in C)
print('waxpack extra cards: %d checklists read, %d players with more than one card, %d cards added (pool %d -> %d), '
      '%d backs files changed, %.0f KB' % (len(CODES) - len(missing), len(byPid), after - before, before, after, nb,
                                          os.path.getsize(PF) / 1e3))
print('by kind', dict(STAT))
print('sets with more than one card for some players:', ' '.join('%s %d' % (k, len(ADD[k])) for k in sorted(ADD, key=lambda k: (int(k[-4:]), k))))
VS = collections.Counter(k for k, d in ADD.items() for L in d.values() for x in L if x[1] in ('err', 'cor', 'va', 'vb', 'vc'))
print('printings of one number added, by set:', dict(VS))
if missing: print('no checklist downloaded for:', ' '.join(missing))
