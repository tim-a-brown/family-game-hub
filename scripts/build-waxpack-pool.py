#!/usr/bin/env python3
"""Builds games/waxpack/pool.json: every real card a box of cards can deal, one entry a card, for Wax Pack's box deal
(ui.js dealBox). Each entry is a player, a maker, a year and the card's number in the set's checklist (none for a set
that printed no numbers: T206, T205, T207, Old Judge, American Caramel). A box draws among these cards at even odds,
so a T206 Honus Wagner is as likely as a 1988 Topps Billy Ripken or a 1988 Donruss Billy Ripken.

  python3 scripts/build-waxpack-pool.py <lahman parquet dir> <work dir> [<backs work dir>]

Only sets the game can draw (designs.js, read through node) and only players in the record book (mlb.json) are kept.
A player's own card in the set's base set: team cards, checklists, leaders and the like are not player cards; a card
shared by several players (Rookie Stars) counts once for each named player where he has no card of his own, as the
backs' numbers do. Where the sets come from:
  games/waxpack/backs/*.json  `no`: the numbers build-waxpack-backs.py read from Baseball Almanac's, Cardboard
                              Connection's and Baseballcardpedia's checklists (most of the numbered sets)
  <work>/bcp/<maker>-<y>.html Baseballcardpedia's page of a set the backs had no checklist for (Pinnacle, Pacific,
                              Studio, later Donruss, Leaf 1990s, Sportflics, Select 1998, 1951 Topps, SP 2010, Diamond
                              Kings, 1934-36 Diamond Stars, 1887-90 Old Judge), baseballcardpedia.com/index.php/<Year>_<Set>
  <work>/ba/<code>.html       Baseball Almanac's checklists, joined by the player's own id: American Caramel (E90, E91,
                              E121), T207 (1912bro01), Diamond Stars (1934dia01, 1935dia01, 1936dia01)
  <work>/loc-all.json         the Library of Congress's Benjamin K. Edwards collection (loc.gov/collections/baseball-
                              cards, fo=json): its lots 13163-05 (Old Judge), -18 (T206), -25 (T205), -30 (T207)
  <backs work>/ba/donruss-<y>.html  the Donruss checklists, for the Diamond Kings of 1982 to 1991 (cards 1 to 26)
  and, by hand, the two T206 cards the Library of Congress lacks (Honus Wagner and Eddie Plank).
Not covered (no checklist that this session could read): The Sporting News M101 (1916-17), American Caramel
from 1912 to 1920, Goudey 1935 (four-in-one), 1937, 1939 and 1940, SkyBox 1997, 1998 and 2001, SP 2010, Diamond Kings 2014,
and Leaf Metal 2011 on. A box never deals them; a card a person logs still can be one.
A set issued over several years (T206 1909-11, Old Judge 1887-90, E90-1 1909-11) is filed under the first of its years
whose season before it he played for the team on the card (or played at all, where the card names no team).

A player's other real cards in a set (an All-Star card, a Record Breaker, 1938 Goudey's second series: Tim, 2026-12-01,
"two cards of the same person in a set are allowed if they're real, distinctly different cards") come from the backs'
`nx` and `nk`, which scripts/build-waxpack-extra.py adds; that script also patches pool.json in place, so it runs after
this one (or this one after it: the backs keep what it found).

The file: {"v":3, "s":[set keys "topps:1988"], "p":[player ids], "c":[a list a set: player index deltas, sorted; a
player with more than one card in the set is there once a card, so a delta can be 0], "n":[a list a set: the card
numbers in the same order, 0 for none], "k":[a list a set: each card's kind, 0 for the player's own card, else a code
from build-waxpack-extra.py ("as" All-Star, "rb" Record Breaker, "err" and "cor" an error card and its corrected
card under one number...); a bare 0 for a set of own cards only], "t":[an object a set, or 0: the checklist's note on a
printing of a number, by its place in the set's lists {"5": "Randy Kutcher Pictured"}]}.
"""
import sys, os, re, json, glob, html, collections, unicodedata, subprocess
import pyarrow.parquet as pq

LAH, WORK = sys.argv[1], sys.argv[2]
BWORK = sys.argv[3] if len(sys.argv) > 3 else None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
G = os.path.join(ROOT, 'games', 'waxpack')
def W(p): return os.path.join(WORK, p)
def skey(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    s = re.sub('[̀-ͯ]', '', s)
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', s)).strip()

# ── the sets the game draws: designs.js and its year files, read as the page reads them ─────────────────────────
JS = r'''
const vm=require('vm'),fs=require('fs');global.window=global;
global.document={createElement:()=>({style:{},setAttribute(){},appendChild(){}}),getElementById:()=>1,head:{appendChild(){}},body:{appendChild(){}}};
const G=process.argv[1]+'/';const page=fs.readFileSync(G+'../waxpack.html','utf8');
const files=[...page.matchAll(/<script src="waxpack\/(designs[^"]*\.js)"/g)].map(m=>m[1]);
for(const f of files)vm.runInThisContext(fs.readFileSync(G+f,'utf8'),{filename:f});
console.log(JSON.stringify(Object.keys(global.WaxDesigns.D)));
'''
DRAW = set(json.loads(subprocess.run(['node', '-e', JS, G], capture_output=True, text=True, check=True).stdout))

# ── the record book (mlb.json), each player's id exactly as engine.js makes it ──────────────────────────────────
mlb = json.load(open(os.path.join(G, 'mlb.json')))
PL = {}   # pid -> {'f','l','seasons': {year: set(team)}}
def lastYear(s): return int(s[s.rfind(';') + 1:][:4]) if s else 0
for row in mlb['p']:
    a = row.split('|'); f, l, hs, ps = a[0], a[1], a[4], a[5]
    y0 = min(int(hs[:4]) if hs else 9999, int(ps[:4]) if ps else 9999)
    pid = skey(l).replace(' ', '') + '-' + skey(f).replace(' ', '') + '-' + str(y0)
    S = collections.defaultdict(set)
    for part in (hs, ps):
        for x in (part.split(';') if part else []):
            b = x.split(','); S[int(b[0])].add(b[1])
    PL[pid] = {'f': f, 'l': l, 'S': S}
byName, byLast = collections.defaultdict(list), collections.defaultdict(list)
for pid, p in PL.items():
    byName[skey(p['f'] + ' ' + p['l'])].append(pid); byLast[skey(p['l'])].append(pid)

# ── Lahman: each player's own id (Baseball Almanac links it), and team names by year (the Library of Congress's) ──
def T(n): return pq.read_table(os.path.join(LAH, n + '.parquet')).to_pydict()
def rows(d):
    ks = list(d.keys())
    for i in range(len(d[ks[0]])): yield {k: d[k][i] for k in ks}
people, bat, pit, teams = T('People'), T('Batting'), T('Pitching'), T('Teams')
yrs = collections.defaultdict(list)
for r in rows(bat):
    if (r['AB'] or 0) > 0: yrs[r['playerID']].append(r['yearID'])
for r in rows(pit):
    if (r['IPOuts'] or 0) > 0: yrs[r['playerID']].append(r['yearID'])
pidOf = {}
for r in rows(people):
    lid = r['playerID']
    if not yrs.get(lid): continue
    pid = skey(r['nameLast']).replace(' ', '') + '-' + skey(r['nameFirst']).replace(' ', '') + '-' + str(min(yrs[lid]))
    if pid in PL: pidOf[lid] = pid
# a team as a card names it: its city and nickname, matched to the franchise by any name it went by (the Library of
# Congress writes "Washington Nationals" and "New York Yankees" for Lahman's Senators and Highlanders of those years)
ALIAS = {'nationals': {'senators'}, 'senators': {'nationals'}, 'yankees': {'highlanders'}, 'highlanders': {'yankees'},
         'rustlers': {'doves', 'braves', 'beaneaters'}, 'doves': {'rustlers', 'braves'}, 'braves': {'rustlers', 'doves'},
         'dodgers': {'superbas', 'trolley dodgers'}, 'superbas': {'dodgers'}, 'naps': {'indians', 'blues'},
         'whites': {'white sox'}, 'statesmen': {'nationals'}, 'nationals ': set(), 'pilgrims': {'americans', 'red sox'}, 'americans': {'pilgrims', 'red sox'}}
fnames = collections.defaultdict(set)   # franchID -> every name it went by, as words
tf = {}   # (teamID, year) -> (franchID, city words, nickname)
for r in rows(teams):
    nm = skey(r['name']); fnames[r['franchID']].add(nm); tf[(r['teamID'], r['yearID'])] = r['franchID']
def teamKey(team):
    w = skey(team).split(' ')
    for k in (2, 1):   # "Red Sox", "White Sox": the nickname is two words
        if len(w) > k and ' '.join(w[-k:]) in ('red sox', 'white sox', 'blue jays', 'red stockings', 'white stockings', 'trolley dodgers'):
            return ' '.join(w[:-k]), ' '.join(w[-k:])
    return ' '.join(w[:-1]), w[-1]
def sameTeam(fr, team):
    city, nick = teamKey(team)
    if not city or nick in ('team',): return False
    for n in fnames[fr]:
        c2, n2 = teamKey(n)
        if (c2 == city or c2.startswith(city) or city.startswith(c2)) and (n2 == nick or n2 in ALIAS.get(nick, ())): return True
    return False
TEAMQ = {}
def active(pid, y0, y1): return any(y0 <= y <= y1 for y in PL[pid]['S'])
def onTeam(pid, team, y0, y1):   # he played for the team so named in one of those years
    for y, ts in PL[pid]['S'].items():
        if not y0 <= y <= y1: continue
        for t in ts:
            fr = tf.get((t, y))
            if fr is None: continue
            k = (fr, team)
            if k not in TEAMQ: TEAMQ[k] = sameTeam(fr, team)
            if TEAMQ[k]: return True
    return False
def who(nm, y0, y1, team=None):
    """One name on a card: the player, among those who played y0 to y1 (for the team, when one is given), by whole
    name, the name with its nickname or initials dropped, or the last name and first initial; None unless one fits."""
    nm = re.sub(r'\s*\b(Jr|Sr|II|III|IV)\.?$', '', nm.strip().strip(',').strip())
    alts = [nm]
    m = re.search(r'\(([^)]+)\)|"([^"]+)"', nm)
    if m: alts += [(m.group(1) or m.group(2)) + ' ' + nm[m.end():].strip(), re.sub(r'\s*\([^)]*\)|\s*"[^"]*"', ' ', nm)]
    def ok(c):
        c = [p for p in c if active(p, y0, y1)]
        if team is not None: c = [p for p in c if onTeam(p, team, y0, y1)]
        return c
    for a in alts:
        c = ok(byName.get(skey(a), []))
        if len(c) == 1: return c[0]
    w = skey(alts[-1]).split(' ')
    if not w or not w[0]: return None
    for k in (2, 1):
        if len(w) < k: continue
        c0 = ok(byLast.get(' '.join(w[-k:]), [])); c = c0
        if len(w) > k:   # a first name or initial given: it must agree
            fst = w[0]; c = [p for p in c if skey(PL[p]['f'])[:1] == fst[:1]]
        if len(c) == 1: return c[0]
    if team is not None:   # with the club on the card: the one man of that last name on it ("Robert Harmon" is Bob)
        c = ok(byLast.get(w[-1], []))
        if len(c) == 1: return c[0]
    return None

# ── the pool: (maker:year) -> {pid: (rank, number)}; rank 0 his own card, 1 a subset card, 2 shared ─────────────
POOL = collections.defaultdict(dict)
STAT = collections.Counter(); UNM = []
def put(key, pid, no, rank=0, src=''):
    if key not in DRAW or pid not in PL: STAT['dropped ' + src] += 1; return
    was = POOL[key].get(pid)
    if was is None or (rank, 0 if no else 1) < (was[0], 0 if was[1] else 1): POOL[key][pid] = (rank, no)
    STAT[src] += 1
def yearOf(pid, years, team=None):
    """The year a card issued over several years is filed under: the first whose season before it he played (for the
    team on the card), else the first he played in at all."""
    for y in years:
        if team is not None and onTeam(pid, team, y - 1, y - 1): return y
    for y in years:
        if team is not None and onTeam(pid, team, y, y): return y
    for y in years:
        if active(pid, y - 1, y - 1): return y
    for y in years:
        if active(pid, y, y): return y
    return years[0]

# 1. the backs' numbers, and a player's other cards in the set (`nx`, `nk`: build-waxpack-extra.py)
XTRA = collections.defaultdict(dict)   # key -> {pid: (number of his own card, its kind, [[number, kind]])}
for f in glob.glob(os.path.join(G, 'backs', '*.json')):
    if os.path.basename(f).startswith('_'): continue
    for pid, e in json.load(open(f)).items():
        for k, no in (e.get('no') or {}).items():
            if k.startswith('dk:'): continue
            put(k, pid, no, 0, 'backs')
            if (e.get('nx') or {}).get(k) or (e.get('nk') or {}).get(k):
                XTRA[k][pid] = (no, (e.get('nk') or {}).get(k, 0), (e.get('nx') or {}).get(k, []))

# 2. Baseballcardpedia's pages: the base set's lines (and, for Diamond Kings, the Diamond Kings lines)
BFLAG = set('RC DP SP SSP XRC UER ERR COR VAR RCL FOIL 1ST FY KRC SR FW FS PROS ROOK TP FDP OLY USA DD AU FUT PR RR P PRO II III IV JR'.split())
BLEAD = set('LL TL LDR TC CL CHECKLIST HR RBI SO W ERA AVG SB SV K BA L13 STAT STARS TEAM HL AS RB MVP WS PB TBC DK'.split())
BOUT = re.compile(r'Parallel|Insert|Promo|Autograph|Relic|Game.?Used|Variation|Error|Pre.?Production|Mirror|Test|Box|Patch|Bonus|Sticker|Update|Traded|Sample|Mini|Material|Proof|Short.?Print|Photo', re.I)
def bcpLines(path, want):
    """(number or None, text, in a subset list) for the lines of the sections `want` says yes to (its H2 or H3 id)."""
    s = open(path, encoding='utf8', errors='ignore').read()
    i = s.find('id="Checklist"')
    if i < 0: return []
    j = s.find('<h1', i + 10); s = s[i:j if j > 0 else None]
    s = re.sub(r'<h2 id="([^"]+)"[^>]*>', r'\n@@H2 \1\n', s); s = re.sub(r'<h3 id="([^"]+)"[^>]*>', r'\n@@H3 \1\n', s)
    s = re.sub(r'<(li|p|br|tr|div|ul|ol)[^>]*>|</(li|p|tr|div|ul|ol)>', '\n', s)
    out, h2, h3 = [], '', ''
    for x in html.unescape(re.sub(r'<[^>]+>', '', s)).split('\n'):
        x = x.replace('\xa0', ' ').strip()
        if not x: continue
        if x.startswith('@@H2 '): h2, h3 = x[5:], ''; continue
        if x.startswith('@@H3 '): h3 = x[5:]; continue
        if not want(h2, h3): continue
        m = re.match(r'^([A-Z]{0,3}-?\d{1,4})[A-Za-z]?\.?\s+(\S.*)$', x)
        if m: out.append((m.group(1), m.group(2), bool(h3)))
    return out
def bcpSet(path, key, y, want, numbered=True, years=None, teamOf=None):
    best = {}
    for no, rest, insub in bcpLines(path, want):
        rest = re.sub(r'\s+(UER|ERR|COR)\b.*$', '', rest)
        team = None
        if teamOf: rest, team = teamOf(rest)
        tags = []
        while True:
            m = re.search(r'\s+\(?([A-Z0-9][A-Za-z0-9\-]{0,5})\)?$', rest)
            if not m or not re.match(r'^([A-Z0-9\-]+|1st)$', m.group(1)): break
            tags.append(m.group(1).upper()); rest = rest[:m.start()]
        if any(t in BLEAD for t in tags) and not key.startswith('dk:'): continue
        if re.search(r'checklist|team card|leaders|highlights|record breaker|world series|in action|all.?star|\bteam\b', rest, re.I): continue
        parts = [w for w in re.split(r'\s*/\s*|\s+&\s+|\s+and\s+', re.sub(r'^.*? - ', '', rest)) if w.strip()]
        y0, y1 = ((years[0] - 1, years[-1]) if years else (y - 2, y))
        ids = [who(w, y0, y1, team) for w in parts]
        ids = [p for p in ids if p]
        rank = (1 if insub else 0) if len(parts) == 1 else 2
        num = (int(no) if no.isdigit() else no) if numbered else 0
        for pid in ids:
            b = best.get(pid)
            if b is None or rank < b[0]: best[pid] = (rank, num, team)
    for pid, (rank, num, team) in best.items():
        k = key
        if years: k = key.split(':')[0] + ':' + str(yearOf(pid, years, team))
        put(k, pid, num, rank, 'bcp')
def base(h2, h3): return bool(re.match(r'(Base|Series|Set)', h2 or 'Base')) and not BOUT.search(h2 + ' ' + h3)
for f in sorted(glob.glob(W('bcp/*-*.html'))):
    k = os.path.basename(f)[:-5]; mk, yr = k.rsplit('-', 1); yr = int(yr)
    if mk == 'oldjudge':
        # "56 Black Jack Burdock: Boston-Brooklyn": the catalog's numbers, not printed on the cards; the clubs are short
        bcpSet(f, 'oldjudge:1887', 1887, base, numbered=False, years=[1887, 1888, 1889, 1890],
               teamOf=lambda r: (re.sub(r':.*$', '', r), None))
    elif mk == 'diamondstars':
        bcpSet(f, 'diamondstars:1934', 1934, base, years=[1934, 1935, 1936])
    elif mk == 'donruss' and yr in (1992, 1993, 1994, 1995, 1996, 1997, 1998):
        bcpSet(f, 'donruss:%d' % yr, yr, base)
        bcpSet(f, 'dk:%d' % yr, yr, lambda h2, h3: 'Diamond_Kings' in (h2 + h3))
    elif mk == 'dk':
        bcpSet(f, 'dk:%d' % yr, yr, lambda h2, h3: h2.startswith('Base') and not h3)
    elif mk == 'topps' and yr == 1951:
        bcpSet(f, 'topps:1951', 1951, lambda h2, h3: h2 in ('Red_Backs', 'Blue_Backs'))
    else:
        bcpSet(f, '%s:%d' % (mk, yr), yr, base)

# 3. Baseball Almanac, joined by the player's own id
def baRows(path):
    s = open(path, encoding='utf8', errors='ignore').read(); out = []
    for no, rest in re.findall(r"<td class='datacolBlueR middle'>([^<]*)</td>(.*?)</tr>", s, re.S):
        cells = re.findall(r"<td[^>]*>(.*?)</td>", rest, re.S)
        if not cells: continue
        ids = re.findall(r"player\.php\?p=([a-z0-9.]+)", cells[0])
        note = ' '.join(re.sub('<[^>]+>', '', x).strip() for x in cells[1:]).strip()
        no = no.strip(); out.append((int(no) if no.isdigit() else 0, ids, note))
    return out
BA = {'1909ame01': ('amcaramel', [1909]), '1910ame01': ('amcaramel', [1910]), '1910ame02': ('amcaramel', [1910]),
      '1910ame03': ('amcaramel', [1910]), '1911ame01': ('amcaramel', [1909, 1910, 1911]),
      '1922ame01': ('amcaramel', [1921, 1922]), '1912bro01': ('t207', [1912]),
      '1934dia01': ('diamondstars', [1934]), '1935dia01': ('diamondstars', [1935]), '1936dia01': ('diamondstars', [1936])}
for code, (mk, years) in BA.items():
    p = W('ba/%s.html' % code)
    if not os.path.exists(p): continue
    numbered = mk == 'diamondstars'
    for no, ids, note in baRows(p):
        if len(ids) != 1 or ids[0] not in pidOf: continue
        pid = pidOf[ids[0]]
        put('%s:%d' % (mk, yearOf(pid, years)), pid, no if numbered else 0, 0, 'ba')
# Diamond Kings of 1982 to 1991: the first 26 cards of each Donruss set
if BWORK:
    for y in range(1982, 1992):
        p = os.path.join(BWORK, 'ba', 'donruss-%d.html' % y)
        if not os.path.exists(p): continue
        for no, ids, note in baRows(p):
            if 1 <= no <= 26 and len(ids) == 1 and ids[0] in pidOf: put('dk:%d' % y, pidOf[ids[0]], no, 0, 'ba-dk')

# 4. the Library of Congress: "[Black Jack Burdock, Boston Beaneaters, baseball card portrait]"
LOTS = {'LOT 13163-05': ('oldjudge', [1887, 1888, 1889, 1890]), 'LOT 13163-18': ('t206', [1909, 1910, 1911]),
        'LOT 13163-25': ('t205', [1911]), 'LOT 13163-30': ('t207', [1912])}
if os.path.exists(W('loc-all.json')):
    for r in json.load(open(W('loc-all.json'))):
        it = r.get('item') or {}; cn = it.get('call_number') or ['']
        cn = cn[0] if isinstance(cn, list) else cn
        lot = re.sub(r', no\..*', '', cn)
        if lot not in LOTS: continue
        mk, years = LOTS[lot]
        m = re.match(r'^\[(.+?), (.+?), baseball card', r.get('title') or '')
        if not m: continue
        nm, team = m.group(1), m.group(2)
        if '/' in nm or ' and ' in nm: continue
        for tm in team.split('/'):
            pid = who(nm, years[0] - 1, years[-1], tm)
            if pid: put('%s:%d' % (mk, yearOf(pid, years, tm)), pid, 0, 0, 'loc'); break
        else: STAT['loc unmatched'] += 1; UNM.append((mk, nm, team))

# 5. T206 cards the Library of Congress's collection lacks, from the set's standard checklist: Honus Wagner
# (Pittsburgh) and Eddie Plank (Philadelphia Athletics), the set's two famous rarities
for key, pid in (('t206:1909', 'wagner-honus-1897'), ('t206:1909', 'plank-eddie-1901')): put(key, pid, 0, 0, 'checklist')

# ── write ────────────────────────────────────────────────────────────────────────────────────────────────────
keys = sorted(POOL, key=lambda k: (int(k.split(':')[1]), k))
pids = sorted(set(p for k in keys for p in POOL[k]))
ix = {p: i for i, p in enumerate(pids)}
C, N, K, T = [], [], [], []
for k in keys:
    # a player's own card first, then his other cards in the set by number (only where the pool's number for him is
    # the backs' own, so the checklists agree)
    # (`nk` is a kind, or [kind, note] for a printing of his own number; an `nx` item is [number, kind] or [number,
    # kind, note])
    L = []
    for p, v in POOL[k].items():
        x = XTRA[k].get(p)
        same = x is not None and x[0] == v[1]
        b = x[1] if same else 0
        L.append((ix[p], 0, v[1]) + ((b[0], b[1]) if isinstance(b, list) else (b, '')))
        if same: L += [(ix[p], 1, it[0], it[1], it[2] if len(it) > 2 else '') for it in x[2]]
    L.sort(key=lambda x: (x[0], x[1], x[2]))
    d, prev = [], 0
    for x in L: d.append(x[0] - prev); prev = x[0]
    C.append(d); N.append([x[2] if x[2] else 0 for x in L]); K.append([x[3] for x in L] if any(x[3] for x in L) else 0)
    T.append({str(i): x[4] for i, x in enumerate(L) if x[4]} or 0)
out = os.path.join(G, 'pool.json')
json.dump({'v': 3, 's': keys, 'p': pids, 'c': C, 'n': N, 'k': K, 't': T}, open(out, 'w'), separators=(',', ':'))
tot = sum(len(x) for x in C)
print('waxpack pool: %d cards of %d players in %d sets, %.0f KB' % (tot, len(pids), len(keys), os.path.getsize(out) / 1e3))
print('by source', dict(STAT))
miss = sorted(DRAW - set(keys), key=lambda k: (int(k.split(':')[1]), k))
print('sets the game draws with no checklist here (%d):' % len(miss), ' '.join(miss))
if os.environ.get('POOL_DEBUG'): json.dump(UNM, open(W('unmatched.json'), 'w'), indent=0)
