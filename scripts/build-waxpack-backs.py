#!/usr/bin/env python3
"""Builds games/waxpack/backs/<xxx>.json: what a real card back prints for every Major League player, for Wax Pack's
card backs. mlb.json (build-waxpack-mlb.py) stays what the game needs to deal and play; this is read only when a back
is shown, one small file at a time (`xxx` is the first three letters of
the player's last name in his id, padded with _, so about 2,000 files of about 12 KB).

  python3 scripts/build-waxpack-backs.py <lahman parquet dir> <work dir>

The work dir holds what was downloaded, each step optional (a missing one leaves its fields out):
  chad/people-*.csv   the Chadwick register (raw.githubusercontent.com/chadwickbureau/register/master/data/): name
                      suffixes (Jr., Sr., III) and MLBAM ids, joined to Lahman exactly by Baseball-Reference id
  box/*.EB[ANF]       Retrosheet's box score files (raw.githubusercontent.com/chadwickbureau/retrosheet, seasons/<y>/),
                      every game it has: dated game highlights and game-winning RBI (1980 to 1988)
  api/draft-<y>.json  statsapi.mlb.com/api/v1/draft/<y> (the June draft, 1965 on)
  api/tr-<y>-<m>.json statsapi.mlb.com/api/v1/transactions?startDate&endDate (full from about 2005, thin before)
  api/teams.json      statsapi.mlb.com/api/v1/teams?sportId=1 (MLB's team ids, for the two above)
  rs/tran.txt         Retrosheet's transactions (www.retrosheet.org/transactions/tranDB.zip, its readme.txt the format):
                      every amateur draft phase with the pick he signed, and every trade, purchase, waiver claim, free
                      agent signing, Rule 5 and expansion pick back to the 1870s
  rs/biofile0.csv     Retrosheet's biographical file (raw.githubusercontent.com/chadwickbureau/retrosheet, reference/):
                      height, weight, bats, throws, birth date and place where Lahman has none
  cl/<maker>-<y>.html cardboardconnection.com's checklist of the set (the card numbers); cls/<maker>-<y>-s1.html, -s2
                      the same a series at a time (series 2 numbered on from series 1). The pages' addresses vary
                      (2011-topps-baseball, 2012-topps-series-2-baseball): the site's year indexes list them
                      (/sports-cards-sets/mlb-baseball-cards/<y>-baseball-cards, 1980-89-baseball, 1990-99-baseball)
  ba/<maker>-<y>.html Baseball Almanac's checklist (ba/<maker>-<y>-s1.html for one series), joined by player id
  bcp/<maker>-<y>.html Baseballcardpedia's page of the set, baseballcardpedia.com/index.php/<Year>_<Set> (never www.:
                      its certificate doesn't cover it). The set's title is the first of these the site has, from its
                      title search (api.php?action=query&list=prefixsearch&pssearch=<year>): Topps, Bowman, Fleer or
                      Fleer Tradition, Ultra, Flair or Flair Showcase, SP or SP Authentic, Upper Deck, Collector's
                      Choice, Skybox or Skybox Premium, O-Pee-Chee, Goudey, Play Ball, 1914-15 Cracker Jack. Fetched one
                      at a time a second apart with the User-Agent "FamilyGameHub/1.0 (private family app)"

A player's entry (every field optional except b or p):
  g    given name ("George Kenneth"), x the suffix ("Jr."), m his MLBAM id
  ht   height in inches, wt weight in pounds, bt bats and throws ("LL"), bd birth date "1969-11-21",
       bp birthplace "Donora, PA" (a country after the city outside the US: "Santo Domingo, D.R."), db debut date
  b    batting, a row per stint, oldest first: [year, team, league, G, AB, R, H, 2B, 3B, HR, RBI, SB, CS, BB, SO,
       IBB, HBP, SH, SF, GIDP]
  p    pitching, a row per stint: [year, team, league, W, L, G, GS, CG, SHO, SV, IPouts, H, R, ER, HR, BB, SO, HBP,
       WP, BK, GF, BFP]
       (a missing number in the source is null)
  lb, lp  league leaders by "year league" ("1980 AL"): the columns he led in, "*" after a column led in a tie:
       "AB R H 3B* AVG". Batting AVG, SLG, OBP and pitching ERA, WHIP, PCT count only qualified players.
  gw   game-winning RBI by year {"1983": 12} (an official stat 1980 to 1988)
  hl   his best games by year, real and dated, most notable first, three and up to five where the others are notable:
       {"1983": ["Pitched 6 innings for Win vs. Twins, 5-19-83", ...]}; runs of games too ("Hit safely in his 30th
       straight game vs. ...", "Struck out 41 in 3 straight games, ending vs. ...") in seasons Retrosheet has whole;
       a season with no notable game has his one best lesser game ("Homered vs. ...", "Earned save vs. ...", "Got first
       major league hit vs. ...", "Made major league debut vs. ...")
  sp   the season split by opponent, 1988-1990 (Bowman's TEAM BREAKDOWN, 1989-1991): {"1989": {"b": {"BAL": [G, AB,
       H, R, RBI, BB, SO, 2B, HR, SB, 3B], ...}, "p": {"BAL": [G, IPouts, H, ER, BB, SO, GS, W, L, CG, SV, SHO]}}},
       zeros at the end left off; batting for a man with 20 at-bats or more or who didn't pitch
  dr   drafts: [[year, month, round, overall pick, team code, team name, phase, signed]]: MLB's June regular phase
       (1965 on) and Retrosheet's every phase (month 1 January, 6 June, 8 American Legion; phase '' regular, S secondary,
       A secondary active, L Legion; signed 1 the draft he signed from, 0 one he didn't), the last two only where
       Retrosheet has the pick
  aq   how he came to each stint's club by the card's season: {"1988 KCA": [kind, "yyyy-mm-dd" or "", from team code
       or ""]}, kind one of draft, trade, free agent, waivers, rule 5, purchase, expansion, signed. Only from records:
       Retrosheet's transactions (seasons before 2005) or MLB's (2005 on), or the draft when the draft team is the only
       club he had played for. A key is written only where the answer changes: a later season with the same club reads
       back to the last key for that club at or before it, and [] means the record no longer knows.
  no   card numbers in the sets' real checklists: {"topps:1984": 82}, his own card in each set (one a set)
  nx, nk  his other real cards in a set and what kind each is (`nx`: {"topps:1988": [[386, "as"], [2, "rb"]]}), and
       the kind of the card `no` names where it is one ({"topps:1975": "hl"}, or ["err", "the checklist's note"] for one
       printing of a number printed more than one way; an `nx` item then has the note third): written by
       scripts/build-waxpack-extra.py, not here. This script rewrites every file, so run that one again after it.
"""
import sys, os, re, json, glob, html, math, collections, unicodedata
import pyarrow.parquet as pq

LAH, WORK = sys.argv[1], sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'games', 'waxpack', 'backs')
def T(n): return pq.read_table(os.path.join(LAH, n + '.parquet')).to_pydict()
def rows(d):
    ks = list(d.keys())
    for i in range(len(d[ks[0]])): yield {k: d[k][i] for k in ks}
def n(x):
    try: return int(x or 0)
    except (TypeError, ValueError): return 0
def nn(x):   # a number, or None where the source has none
    if x is None: return None
    try:
        if x != x: return None
    except Exception: pass
    try: return int(x)
    except (TypeError, ValueError): return None
def W(p): return os.path.join(WORK, p)

# ── the player's id, exactly as engine.js makes it ───────────────────────────────────────────────────────────
def skey(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    s = re.sub('[̀-ͯ]', '', s)
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', s)).strip()

people, bat, pit, teams = T('People'), T('Batting'), T('Pitching'), T('Teams')

# team names by year, and nicknames the way the game says them (engine.js nick)
tyear, retro2lah, fran = {}, {}, {}
for r in rows(teams):
    tyear[(r['teamID'], r['yearID'])] = r['name']; fran[(r['teamID'], r['yearID'])] = r['franchID']
    if r.get('teamIDretro'): retro2lah[(r['teamIDretro'], r['yearID'])] = r['teamID']
def nick(code, y):
    nm = tyear.get((code, y)) or ''
    m = re.search(r'(Red Sox|White Sox|Blue Jays)$', nm)
    if m: return m.group(1)
    return nm.split(' ')[-1] if nm else code
games_lg = collections.defaultdict(list)
for r in rows(teams): games_lg[(r['yearID'], r['lgID'])].append(n(r['G']))
def lgGames(y, lg):
    g = games_lg.get((y, lg)) or [0]
    return max(g)

# ── the rows, a row per stint ───────────────────────────────────────────────────────────────────────────────
BK = ['G', 'AB', 'R', 'H', '2B', '3B', 'HR', 'RBI', 'SB', 'CS', 'BB', 'SO', 'IBB', 'HBP', 'SH', 'SF', 'GIDP']
PK = ['W', 'L', 'G', 'GS', 'CG', 'SHO', 'SV', 'IPOuts', 'H', 'R', 'ER', 'HR', 'BB', 'SO', 'HBP', 'WP', 'BK', 'GF', 'BFP']
B, P = collections.defaultdict(list), collections.defaultdict(list)
for r in rows(bat): B[r['playerID']].append((r['yearID'], n(r['stint']), [r['yearID'], r['teamID'], r['lgID']] + [nn(r.get(k)) for k in BK]))
for r in rows(pit): P[r['playerID']].append((r['yearID'], n(r['stint']), [r['yearID'], r['teamID'], r['lgID']] + [nn(r.get(k)) for k in PK]))
for d in (B, P):
    for k in d: d[k] = [x[2] for x in sorted(d[k], key=lambda x: (x[0], x[1]))]
def z(v): return v or 0

# ── league leaders, by each league's season, against his whole season in that league ─────────────────────────
def qualBat(y, lg, s):
    g = lgGames(y, lg)
    pa = z(s['AB']) + z(s['BB']) + z(s['HBP']) + z(s['SF']) + z(s['SH'])
    if y >= 1957: return pa >= 3.1 * g        # 3.1 plate appearances a team game (the rule since 1957)
    if y >= 1950: return z(s['AB']) >= 2.6 * g # 2.6 at-bats a team game, 1950 to 1956
    if y >= 1920: return z(s['G']) >= 100       # 100 games, 1920 to 1949
    return z(s['G']) >= 0.6 * g                 # before 1920 (no fixed rule then): 60% of the games
def qualPit(y, lg, s):
    g = lgGames(y, lg)
    return z(s['IPOuts']) >= 3 * g              # an inning a team game
def leaders(D, keys, rates):
    tot = collections.defaultdict(lambda: collections.defaultdict(dict))   # (y, lg) -> pid -> season
    for pid, rs in D.items():
        for r in rs:
            y, lg = r[0], r[2]
            s = tot[(y, lg)].setdefault(pid, {k: 0 for k in keys})
            for i, k in enumerate(keys): s[k] += z(r[3 + i])
    out = collections.defaultdict(lambda: collections.defaultdict(list))   # pid -> "y lg" -> [cols]
    for (y, lg), S in tot.items():
        if not lg: continue
        cols = {}
        for k in keys:
            if k in ('IBB', 'HBP', 'SH', 'SF', 'GF', 'BFP', 'WP', 'BK'): continue
            cols[k] = {p: s[k] for p, s in S.items()}
        for name, (fn, qual, low, dp) in rates.items():
            cols[name] = {p: rnd(fn(s), dp) for p, s in S.items() if qual(y, lg, s) and fn(s) is not None}
            cols[name]['__low'] = low
        for name, vals in cols.items():
            low = vals.pop('__low', False)
            if not vals: continue
            best = min(vals.values()) if low else max(vals.values())
            if not low and best <= 0: continue
            who = [p for p, v in vals.items() if v == best]
            for p in who: out[p]['%d %s' % (y, lg)].append(name.replace('IPOuts', 'IP') + ('*' if len(who) > 1 else ''))
    return out
def rnd(v, dp): return math.floor(v * 10 ** dp + 0.5 + 1e-9) / 10 ** dp   # as printed: half up
def avg(s): return s['H'] / s['AB'] if s['AB'] else None
def slg(s): return (s['H'] + s['2B'] + 2 * s['3B'] + 3 * s['HR']) / s['AB'] if s['AB'] else None
def obp(s):
    d = s['AB'] + s['BB'] + s['HBP'] + s['SF']
    return (s['H'] + s['BB'] + s['HBP']) / d if d else None
def era(s): return s['ER'] * 27 / s['IPOuts'] if s['IPOuts'] else None
def whip(s): return (s['H'] + s['BB']) * 3 / s['IPOuts'] if s['IPOuts'] else None
def pct(s): return s['W'] / (s['W'] + s['L']) if s['W'] + s['L'] else None
LB = leaders(B, BK, {'AVG': (avg, qualBat, False, 3), 'SLG': (slg, qualBat, False, 3), 'OBP': (obp, qualBat, False, 3)})
LP = leaders(P, PK, {'ERA': (era, qualPit, True, 2), 'WHIP': (whip, qualPit, True, 2),
                     'PCT': (pct, lambda y, lg, s: s['W'] + s['L'] >= 15, False, 3)})

# ── the Chadwick register: suffixes and MLBAM ids, by Baseball-Reference id ──────────────────────────────────
def csv(line):
    o, c, q, i = [], '', False, 0
    while i < len(line):
        ch = line[i]
        if q:
            if ch == '"':
                if i + 1 < len(line) and line[i + 1] == '"': c += '"'; i += 1
                else: q = False
            else: c += ch
        elif ch == '"': q = True
        elif ch == ',': o.append(c); c = ''
        else: c += ch
        i += 1
    o.append(c); return o
chad = {}
for f in sorted(glob.glob(W('chad/people-*.csv'))):
    L = open(f, encoding='utf8').read().split('\n'); H = csv(L[0]); ix = {k: i for i, k in enumerate(H)}
    for line in L[1:]:
        if not line: continue
        a = csv(line)
        if a[ix['key_bbref']]: chad[a[ix['key_bbref']]] = (a[ix['name_suffix']], a[ix['key_mlbam']])

# Retrosheet's biographical file (rs/biofile0.csv, raw.githubusercontent.com/chadwickbureau/retrosheet, reference/):
# height, weight, bats, throws and the birth date and place where Lahman has none, joined by Retrosheet id
RBIO = {}
if os.path.exists(W('rs/biofile0.csv')):
    import csv as _csv0
    for r in _csv0.DictReader(open(W('rs/biofile0.csv'), encoding='utf8', errors='ignore')): RBIO[r['id']] = r
USST = dict(zip('Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware Florida Georgia Hawaii Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana Maine Maryland Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada New_Hampshire New_Jersey New_Mexico New_York North_Carolina North_Dakota Ohio Oklahoma Oregon Pennsylvania Rhode_Island South_Carolina South_Dakota Tennessee Texas Utah Vermont Virginia Washington West_Virginia Wisconsin Wyoming District_of_Columbia'.replace('_', '~').split(),
    'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split()))
USST = {k.replace('~', ' '): v for k, v in USST.items()}
bioFill = collections.Counter()
def rbio(e, rid):
    r = RBIO.get(rid or '')
    if not r: return
    if not e.get('ht') and (r.get('height') or '').isdigit(): e['ht'] = int(r['height']); bioFill['ht'] += 1
    if not e.get('wt') and (r.get('weight') or '').isdigit(): e['wt'] = int(r['weight']); bioFill['wt'] += 1
    bt = list(e.get('bt', '??'))
    for i, k in ((0, 'bats'), (1, 'throws')):
        v = (r.get(k) or '').strip()[:1]
        if bt[i] == '?' and v in ('R', 'L', 'B'): bt[i] = v; bioFill[k] += 1
    e['bt'] = ''.join(bt)
    b = r.get('birthdate') or ''
    if re.match(r'^\d{8}$', b) and b[4:6] != '00' and b[6:] != '00' and len(e.get('bd', '')) < 10 and (not e.get('bd') or e['bd'][:4] == b[:4]):
        e['bd'] = b[:4] + '-' + b[4:6] + '-' + b[6:]; bioFill['bd'] += 1
    if not e.get('bp') and r.get('birthcity') and r.get('birthcountry') == 'USA' and USST.get(r.get('birthstate')):
        e['bp'] = r['birthcity'] + ', ' + USST[r['birthstate']]; bioFill['bp'] += 1

# ── who goes in: the same players mlb.json has, with the same ids ────────────────────────────────────────────
ent, pidOf, retroOf, mlbamOf = {}, {}, {}, {}
for r in rows(people):
    lid = r['playerID']
    first, last = (r['nameFirst'] or '').strip(), (r['nameLast'] or '').strip()
    if not last: continue
    hy = [x[0] for x in B.get(lid, []) if z(x[4]) > 0]; py = [x[0] for x in P.get(lid, []) if z(x[10]) > 0]
    if not hy and not py: continue
    y0 = min(hy + py)
    pid = skey(last).replace(' ', '') + '-' + skey(first).replace(' ', '') + '-' + str(y0)
    e = {}
    if r.get('nameGiven'): e['g'] = r['nameGiven'].strip()
    sx, mlbam = chad.get(r.get('bbrefID') or '', ('', ''))
    if sx: e['x'] = sx
    if mlbam: e['m'] = int(mlbam); mlbamOf[int(mlbam)] = pid
    if nn(r.get('height')): e['ht'] = nn(r['height'])
    if nn(r.get('weight')): e['wt'] = nn(r['weight'])
    e['bt'] = (r.get('bats') or '?')[:1] + (r.get('throws') or '?')[:1]
    by, bm, bd = nn(r.get('birthYear')), nn(r.get('birthMonth')), nn(r.get('birthDay'))
    if by: e['bd'] = '%04d' % by + ('-%02d' % bm if bm else '') + ('-%02d' % bd if bm and bd else '')
    city, st, co = (r.get('birthCity') or '').strip(), (r.get('birthState') or '').strip(), (r.get('birthCountry') or '').strip()
    if city or st or co: e['bp'] = ', '.join(x for x in [city, st if co in ('USA', 'CAN', '') else '', '' if co in ('USA', 'CAN') else co] if x)
    if r.get('debut'): e['db'] = str(r['debut'])[:10]
    rbio(e, r.get('retroID'))
    if lid in B: e['b'] = B[lid]
    if lid in P: e['p'] = P[lid]
    if lid in LB: e['lb'] = {k: ' '.join(v) for k, v in sorted(LB[lid].items())}
    if lid in LP: e['lp'] = {k: ' '.join(v) for k, v in sorted(LP[lid].items())}
    ent[pid] = e; pidOf[lid] = pid
    if r.get('retroID'): retroOf[r['retroID']] = pid

# ── Retrosheet's box scores: game-winning RBI and the best games of each season ──────────────────────────────
def ip(o): return str(o // 3) + ([''] + [' 1/3', ' 2/3'])[o % 3]
def dstr(d): return '%d-%d-%s' % (int(d[4:6]), int(d[6:8]), d[2:4])
def dayOf(g): return ' (%s game)' % ('1st' if g['num'] == '1' else '2nd') if g['num'] in ('1', '2') else ''
HL = collections.defaultdict(lambda: collections.defaultdict(list))    # pid -> y -> [(rank, text)]
GW = collections.defaultdict(collections.Counter)
firstHR, firstW, firstSV, firstH, debuted = set(), set(), set(), set(), set()
def boxes():   # every game Retrosheet has, a year at a time, in the order they were played
    for y in sorted(set(int(os.path.basename(f)[:4]) for f in glob.glob(W('box/*.EB[ANF]')))):
        G = []
        for f in sorted(glob.glob(W('box/%d.EB[ANF]' % y))):
            g = None
            for line in open(f, encoding='latin-1'):
                a = line.rstrip('\n\r').split(',')
                if a[0] == 'id':
                    if g: G.append(g)
                    g = {'id': a[1], 'num': '0', 'b': [], 'p': [], 'info': {}}
                elif a[0] == 'info' and g is not None:
                    g['info'][a[1]] = a[2] if len(a) > 2 else ''
                    if a[1] == 'number': g['num'] = a[2]
                elif a[0] == 'stat' and g is not None and a[1] in ('bline', 'pline'):
                    g['b' if a[1] == 'bline' else 'p'].append(a[2:])
            if g: G.append(g)
        G.sort(key=lambda g: ((g['info'].get('date') or ''), g['num']))
        for g in G: yield y, g
# how much of each season Retrosheet has (a "first" is claimed only when every season of his until then is whole)
teamG = collections.Counter()
for r in rows(teams): teamG[r['yearID']] += n(r['G'])
boxG = collections.Counter()
for f in glob.glob(W('box/*.EB[ANF]')):
    boxG[int(os.path.basename(f)[:4])] += sum(1 for line in open(f, encoding='latin-1') if line.startswith('id,'))
whole = {y for y in teamG if teamG[y] and boxG[y] * 2 >= 0.995 * teamG[y]}
debut = {}
for pid, e in ent.items():
    ys = [r[0] for r in e.get('b', []) + e.get('p', [])]
    if ys: debut[pid] = min(ys)
debutOn = {pid: e['db'].replace('-', '') for pid, e in ent.items() if len(e.get('db', '')) == 10}   # his debut's date, as the box scores write it
def allWhole(pid, y): return pid in debut and all(x in whole for x in range(debut[pid], y + 1))
def iv(x):
    try: v = int(x)
    except ValueError: return None
    return v if v >= 0 else None
# the team splits Bowman printed in 1989-1991 (the season before), every opponent, from the same box scores
SPLIT_YEARS = {1988, 1989, 1990}
SPB = collections.defaultdict(lambda: collections.defaultdict(lambda: [0] * 11))   # (pid, y) -> opp -> batting
SPP = collections.defaultdict(lambda: collections.defaultdict(lambda: [0] * 12))   # (pid, y) -> opp -> pitching
GL = collections.defaultdict(list)   # (pid, y) -> his games in order: ('b', h, hr, pa, ab, sf, tail) or ('p', so, tail)
def ordn(k): return str(k) + ('th' if 10 < k % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(k % 10, 'th'))
def add(pid, y, rank, text, kind=None, game=None):
    HL[pid][y].append((rank, text, kind or text.split(' vs. ')[0], game or text.split(' vs. ')[-1]))
if glob.glob(W('box/*')):
    for y, g in boxes():
        I = g['info']; d = (I.get('date') or '').replace('/', '')
        if len(d) != 8: continue
        tm = [I.get('visteam'), I.get('hometeam')]
        def opp(side):
            o = tm[1 - int(side)]; return nick(retro2lah.get((o, y), o), y)
        def oppT(side):
            o = tm[1 - int(side)]; return retro2lah.get((o, y), o)
        tail = lambda side: ' vs. ' + opp(side) + ', ' + dstr(d) + dayOf(g)
        if I.get('gwrbi') and I['gwrbi'] in retroOf: GW[retroOf[I['gwrbi']]][y] += 1
        bat = collections.OrderedDict()   # a man's lines in this game added up (one who changed his place in the order has two)
        for b in g['b']:
            pid = retroOf.get(b[0])
            if not pid: continue
            v = [iv(x) for x in b[4:]]
            if v[2] is None: continue
            if pid not in bat: bat[pid] = (b[1], [0] * 17)
            s = bat[pid][1]
            for i in range(min(17, len(v))): s[i] += v[i] or 0
        for pid, (side, v) in bat.items():
            ab, r, h, d2, d3, hr, rbi = v[0:7]; sh, sf, hbp, bb, k, sb = v[7], v[8], v[9], v[10], v[12], v[13]
            if hr and pid not in firstHR:
                firstHR.add(pid)
                if allWhole(pid, y): add(pid, y, 70, 'Hit first major league homer' + tail(side))
            if h - d2 - d3 - hr >= 1 and d2 >= 1 and d3 >= 1 and hr >= 1: add(pid, y, 95, 'Hit for the cycle' + tail(side))
            if hr >= 3: add(pid, y, 90 + hr, 'Hit %d homers' % hr + tail(side))
            elif hr == 2: add(pid, y, 40 + rbi, 'Hit 2 homers' + tail(side))
            if h >= 5: add(pid, y, 80 + h, 'Had %d hits' % h + tail(side))
            elif h == 4: add(pid, y, 45 + rbi / 10, 'Had 4 hits' + tail(side))
            if rbi >= 6: add(pid, y, 75 + rbi, 'Drove in %d runs' % rbi + tail(side))
            elif rbi == 5: add(pid, y, 44, 'Drove in 5 runs' + tail(side))
            if sb >= 4: add(pid, y, 60 + sb, 'Stole %d bases' % sb + tail(side))
            elif sb == 3: add(pid, y, 35, 'Stole 3 bases' + tail(side))
            if h == 3 and rbi >= 3: add(pid, y, 20 + rbi, 'Had 3 hits, %d RBI' % rbi + tail(side))
            # lesser games, kept only for a season with nothing above (a back prints a line for every man)
            if h and pid not in firstH:
                firstH.add(pid)
                if allWhole(pid, y): add(pid, y, 9, 'Got first major league hit' + tail(side), 'fb:first')
            if hr == 1: add(pid, y, 7 + rbi / 10, 'Homered' + tail(side), 'fb:hr')
            if 3 <= rbi <= 4: add(pid, y, 6 + rbi / 10, 'Drove in %d runs' % rbi + tail(side), 'fb:rbi')
            if h == 3 and rbi < 3: add(pid, y, 5 + rbi / 10, 'Had 3 hits' + tail(side), 'fb:h3')
            if h == 2: add(pid, y, 3 + rbi / 10 + d2 / 20 + d3 / 10, 'Had 2 hits' + (', %d RBI' % rbi if rbi >= 2 else '') + tail(side), 'fb:h2')
            if sb == 2: add(pid, y, 3, 'Stole 2 bases' + tail(side), 'fb:sb')
            if d3: add(pid, y, 2.5, ('Tripled' if d3 == 1 else 'Hit %d triples' % d3) + tail(side), 'fb:3b')
            if d2 and h == d2: add(pid, y, 1.5, 'Doubled' + tail(side), 'fb:2b')
            if h == 1: add(pid, y, 1 + rbi / 10, 'Had a hit' + (', %d RBI' % rbi if rbi >= 2 else ' and drove in a run' if rbi == 1 else '') + tail(side), 'fb:h1')
            if debutOn.get(pid) == d and pid not in debuted: debuted.add(pid); add(pid, y, 0.5, 'Made major league debut' + tail(side), 'fb:debut')
            GL[(pid, y)].append(('b', h, hr, ab + bb + hbp + sh + sf, ab, sf, tail(side)))
            if y in SPLIT_YEARS:
                a = SPB[(pid, y)][oppT(side)]
                for i, x in enumerate([1, ab, h, r, rbi, bb, k, d2, hr, sb, d3]): a[i] += x
        sides = collections.defaultdict(list)
        for p in g['p']: sides[p[1]].append(p)
        for side, ps in sides.items():
            for p in ps:
                pid = retroOf.get(p[0])
                if not pid: continue
                v = [iv(x) for x in p[3:]]
                outs, h, r, er, bb, so = v[0], v[3], v[7], v[8], v[9], v[11]
                if outs is None: continue
                alone = len(ps) == 1
                win, sv = I.get('wp') == p[0], I.get('save') == p[0]
                if win and pid not in firstW:
                    firstW.add(pid)
                    if allWhole(pid, y): add(pid, y, 68, 'Won first major league game' + tail(side))
                if sv and pid not in firstSV:
                    firstSV.add(pid)
                    if allWhole(pid, y): add(pid, y, 50, 'Earned first major league save' + tail(side))
                sho = alone and r == 0 and outs >= 27 and h is not None
                if alone and outs >= 27 and h == 0: add(pid, y, 100, 'Pitched no-hitter' + tail(side))
                elif sho: add(pid, y, 85 if h == 1 else 75 - 2 * h, 'Pitched %d-hit shutout' % h + tail(side))
                if win and alone and so and so >= 10 and h is not None and h <= 5 and not sho:
                    add(pid, y, (88.5 + so / 10) if so >= 15 else 52 + so, 'Struck out %d in %d-hit win' % (so, h) + tail(side))
                if so and so >= 15: add(pid, y, 88 + so / 10, 'Struck out %d' % so + tail(side))
                elif so and so >= 11: add(pid, y, 50 + so, 'Struck out %d' % so + tail(side))
                if win and outs >= 15: add(pid, y, 10 + outs / 3 - z(er), 'Pitched %s innings for Win' % ip(outs) + tail(side))
                if sv and outs >= 6 and r == 0: add(pid, y, 12 + outs / 3 + (0.5 if outs > 9 else 0), 'Pitched %s scoreless innings for Save' % ip(outs) + tail(side))
                if sv and not (outs >= 6 and r == 0): add(pid, y, 8 + outs / 30, 'Earned save' + tail(side), 'fb:sv')
                if win and outs < 15: add(pid, y, 7.5 + outs / 30, ('Earned win in relief' if not p[2] == '1' else 'Earned win') + tail(side), 'fb:w')
                if not win and not sv and r == 0 and outs >= 6: add(pid, y, 6 + outs / 30, 'Pitched %s scoreless innings' % ip(outs) + tail(side), 'fb:zero')
                if so and 5 <= so <= 10: add(pid, y, 4 + so / 10, 'Struck out %d' % so + tail(side), 'fb:so')
                if not win and not sv and r == 0 and 3 <= outs < 6: add(pid, y, 2 + outs / 30, ('Pitched a scoreless inning' if outs == 3 else 'Pitched %s scoreless innings' % ip(outs)) + tail(side), 'fb:zero')
                if debutOn.get(pid) == d and pid not in debuted: debuted.add(pid); add(pid, y, 0.5, 'Made major league debut' + tail(side), 'fb:debut')
                GL[(pid, y)].append(('p', so or 0, tail(side)))
                if y in SPLIT_YEARS:
                    a = SPP[(pid, y)][oppT(side)]
                    first = p[2] == '1'
                    for i, x in enumerate([1, outs, z(h), z(er), z(bb), z(so), 1 if first else 0, 1 if win else 0, 1 if I.get('lp') == p[0] else 0,
                                           1 if alone and first else 0, 1 if sv else 0, 1 if alone and first and r == 0 else 0]): a[i] += x
    # runs of games, in seasons Retrosheet has whole (a game missing from the record would break "straight")
    for (pid, y), L in GL.items():
        if y not in whole: continue
        B_ = [x for x in L if x[0] == 'b']; P_ = [x for x in L if x[0] == 'p']
        best, run = None, 0   # hit safely in N straight games (a game of walks, hit-by-pitches and sacrifice bunts alone leaves it running; a sacrifice fly ends it)
        for x in B_:
            if x[1] > 0: run += 1; best = (run, x[6]) if run >= 20 and (not best or run >= best[0]) else best
            elif x[3] == 0 or (x[4] == 0 and x[5] == 0): continue
            else: run = 0
        if best: add(pid, y, 58 + best[0] - 20, 'Hit safely in his %s straight game' % ordn(best[0]) + best[1], 'hstreak', 'h' + best[1])
        best, run = None, 0   # homered in N straight games
        for x in B_:
            if x[3] == 0: continue
            if x[2] > 0: run += 1; best = (run, x[6]) if run >= 3 and (not best or run >= best[0]) else best
            else: run = 0
        if best: add(pid, y, 40 if best[0] == 3 else 55 + 5 * (best[0] - 4), 'Homered in his %s straight game' % ordn(best[0]) + best[1], 'hrstreak', 'r' + best[1])
        best = None   # strikeouts in two or three straight games he pitched
        for n_, need, base in ((3, 35, 60), (2, 28, 55)):
            for i in range(len(P_) - n_ + 1):
                t = sum(x[1] for x in P_[i:i + n_])
                if t >= need:
                    rk = base + t / 5
                    if not best or rk > best[0]: best = (rk, 'Struck out %d in %d straight games, ending' % (t, n_) + P_[i + n_ - 1][2])
        if best: add(pid, y, best[0], best[1], 'kstreak', 'k' + best[1])
    for pid in HL:
        e = ent.get(pid)
        if not e: continue
        hl = {}
        for y, L in HL[pid].items():
            L.sort(key=lambda x: -x[0]); seen, keep = set(), []
            if any(not k.startswith('fb:') for _, _, k, _ in L): L = [x for x in L if not x[2].startswith('fb:')]
            else: L = L[:1]   # a season with no notable game: his best lesser one, alone
            for rank, t, kind, game in L:
                if kind in seen or game in seen: continue   # one line a game, one line of a kind
                if len(keep) >= 3 and rank < 50: break        # past three, only the notable ones, up to five (1960 Topps printed five)
                seen.add(kind); seen.add(game); keep.append(t)
                if len(keep) == 5: break
            hl[str(y)] = keep
        e['hl'] = hl
    for pid, c in GW.items():
        if pid in ent: ent[pid]['gw'] = {str(y): v for y, v in sorted(c.items()) if 1980 <= y <= 1988}
    # the splits a back can print: batting for a man who batted (20 at-bats or more, or never pitched that season),
    # pitching for one who pitched; each opponent's numbers with zeros at the end left off
    def trim(a):
        a = list(a)
        while a and not a[-1]: a.pop()
        return a
    for (pid, y), S in list(SPB.items()) + [((k[0], k[1]), None) for k in SPP if k not in SPB]:
        e = ent.get(pid)
        if not e: continue
        o = {}
        pitched = (pid, y) in SPP
        if S and (not pitched or sum(a[1] for a in S.values()) >= 20): o['b'] = {t: trim(a) for t, a in sorted(S.items())}
        if pitched: o['p'] = {t: trim(a) for t, a in sorted(SPP[(pid, y)].items())}
        if o: e.setdefault('sp', {})[str(y)] = o

# ── statsapi: the draft and the transactions ─────────────────────────────────────────────────────────────────
mlbTeam = {}   # MLB team id -> franchID
cur = {}
for r in rows(teams):
    if r['yearID'] == max(teams['yearID']): cur[r['name']] = r['franchID']
cur.update({'Cleveland Guardians': 'CLE', 'Athletics': 'OAK', 'Oakland Athletics': 'OAK'})
if os.path.exists(W('api/teams.json')):
    for t in json.load(open(W('api/teams.json')))['teams']:
        f = cur.get(t['name']) or cur.get(t.get('teamName', ''))
        if not f:
            for nm, fr in cur.items():
                if nm.endswith(t.get('teamName', '~~')): f = fr
        if f: mlbTeam[t['id']] = f
def clubIn(fr, y):   # the franchise's teamID and name in a year (the nearest year it played)
    best = None
    for (tid, yy), ff in fran.items():
        if ff == fr and (best is None or abs(yy - y) < abs(best[1] - y)): best = (tid, yy)
    return best
clubC = {}
def club(fr, y):
    if (fr, y) not in clubC: clubC[(fr, y)] = clubIn(fr, y)
    return clubC[(fr, y)]
drafts = collections.defaultdict(list)
for f in sorted(glob.glob(W('api/draft-*.json'))):
    d = json.load(open(f)).get('drafts', {})
    for rd in d.get('rounds', []):
        for p in rd.get('picks', []):
            per = p.get('person') or {}; pid = mlbamOf.get(per.get('id'))
            if not pid or not p.get('isDrafted', True) or p.get('isPass'): continue
            y = int(p.get('year') or d.get('draftYear')); fr = mlbTeam.get((p.get('team') or {}).get('id'))
            c = club(fr, y) if fr else None
            drafts[pid].append([y, 6, str(p.get('pickRound') or rd.get('round')), p.get('pickNumber'), c[0] if c else '', tyear.get(c) if c else (p.get('team') or {}).get('name', '')])
KIND = {'TR': 'trade', 'SFA': 'free agent', 'SGN': 'signed', 'CLW': 'waivers', 'R5': 'rule 5', 'PUR': 'purchase', 'SE': 'rule 5'}
trans = collections.defaultdict(list)
for f in sorted(glob.glob(W('api/tr-*.json'))):
    for t in json.load(open(f)).get('transactions', []):
        k = KIND.get(t.get('typeCode'))
        if not k: continue
        pid = mlbamOf.get((t.get('person') or {}).get('id'))
        to = mlbTeam.get((t.get('toTeam') or {}).get('id'))
        if not pid or not to: continue
        if k == 'rule 5' and 'Rule 5' not in (t.get('description') or ''): continue
        fr = mlbTeam.get((t.get('fromTeam') or {}).get('id'), '')
        trans[pid].append((t.get('date') or '', k, to, fr))
# Retrosheet's transactions (rs/tran.txt, www.retrosheet.org/transactions/tranDB.zip; the format in its readme.txt):
# every phase of the amateur draft (January and June, the regular and secondary phases, whether he signed), and how
# he came to every club, back to the 1870s
RLAH = {}
for (rt, yy), tid in retro2lah.items(): RLAH.setdefault(rt, {})[yy] = tid
def rlah(code, y):   # a Retrosheet club code in a year (or the nearest season it played: an expansion club drafts before its first)
    Y = RLAH.get(code)
    if not Y: return ''
    return Y.get(y) or Y[min(Y, key=lambda yy: (abs(yy - y), yy))]
RACQ = {'T': 'trade', 'Tp': 'trade', 'C': 'trade', 'F': 'free agent', 'P': 'purchase', 'W': 'waivers', 'Wf': 'waivers', 'D': 'rule 5',
        'Da': 'draft', 'Df': 'draft', 'Dm': 'draft', 'Ds': 'draft', 'X': 'expansion', 'Xe': 'expansion', 'Xm': 'expansion', 'Xp': 'expansion',
        'Fa': 'signed', 'Fo': 'signed', 'Fb': 'signed', 'J': 'signed'}
RRET = {'Tr', 'Pr', 'Wr', 'Dr', 'Cr', 'Xr', 'Lr', 'Jr'}                       # back to the club he came from: as if he never left
RVOID = {'Tv': 'T', 'Pv': 'P', 'Wv': 'W', 'Fv': 'F', 'Dv': 'Da'}
rdr = collections.defaultdict(list); rtr = collections.defaultdict(list); rvoid = collections.defaultdict(list)
if os.path.exists(W('rs/tran.txt')):
    import csv as _csv
    for r in _csv.reader(open(W('rs/tran.txt'), encoding='latin-1')):
        if len(r) < 15: continue
        pid = retroOf.get(r[6].strip()); ty = r[7].strip()
        if not pid or not re.match(r'^\d{8}$', r[0]): continue
        y, mo, da = int(r[0][:4]), int(r[0][4:6]), int(r[0][6:8])
        key = (r[0] if mo else r[0][:4] + '0200') + (r[1] or '0') + '%07d' % int(r[5] or 0)
        date = '%04d-%02d-%02d' % (y, mo, da) if mo and da and not r[2].strip() else ''
        to = r[10].strip(); tid = rlah(to, y) if re.match(r'^[A-Z0-9]{3}$', to) else ''
        frm = r[8].strip(); ftid = rlah(frm, y) if re.match(r'^[A-Z0-9]{3}$', frm) else ''
        if ty in ('Da', 'Dn') and tid:
            rd_ = r[13].strip(); pk = int(r[14]) if r[14].strip().isdigit() else None
            rdr[pid].append([y, 1 if mo <= 3 else 8 if mo == 8 else 6, rd_, pk, tid, tyear.get((tid, y)) or tyear.get(club(fran.get((tid, y)) or '', y) or ('', 0), ''),
                             r[12].strip(), 1 if ty == 'Da' else 0])
        if ty in RVOID: rvoid[pid].append((key, RVOID[ty], fran.get((tid, y)) if tid else ''))
        elif (ty in RACQ or ty in RRET) and tid and fran.get((tid, y), fran.get((tid, y + 1), fran.get((tid, y - 1)))):
            rtr[pid].append((key, date, RACQ.get(ty, 'return'), fran.get((tid, y)) or fran.get((tid, y + 1)) or fran.get((tid, y - 1)), ftid, ty, y))
    for pid, V in rvoid.items():   # a voided move never happened
        for key, base, fv in V:
            L = [t for t in rtr[pid] if t[5] == base and t[0] <= key and (not fv or t[3] == fv)]
            if L: rtr[pid].remove(max(L))
def mergeDrafts(api, rs):
    # MLB's list (every June regular pick, overall numbers) and Retrosheet's (every phase, and the one he signed from)
    out = [list(x) for x in api]
    for x in rs:
        m = [o for o in out if o[0] == x[0] and o[1] == x[1] and str(o[2]) == str(x[2]) and (o[6] if len(o) > 6 else '') == x[6]
             and (fran.get((o[4], o[0])) or o[4]) == (fran.get((x[4], x[0])) or x[4])]
        if m:
            o = m[0]
            while len(o) < 8: o.append('' if len(o) == 6 else None)
            o[7] = x[7] if o[7] is None else max(o[7], x[7])
            if o[3] is None: o[3] = x[3]
        else: out.append(list(x))
    for o in out:   # [y, month, round, pick, club, club name] (+ [phase, 1 signed | 0 didn't] where Retrosheet says)
        while len(o) > 6 and (o[-1] is None or (len(o) == 7 and o[-1] == '')): o.pop()
    return sorted(out, key=lambda o: (o[0], o[1], -(o[7] if len(o) > 7 else 0)))
def stintOrder(e):   # every stint in the order he played them: (year, its place that year, franchise)
    seen, out = set(), []
    for rs_ in (e.get('b', []), e.get('p', [])):
        k = collections.Counter()
        for r in rs_:
            k[r[0]] += 1
            if (r[0], r[1]) in seen: continue
            seen.add((r[0], r[1])); out.append((r[0], k[r[0]], fran.get((r[1], r[0])), r[1]))
    return sorted(out)
def rsAcq(pid, e, y, fr, cut, order, me):
    # how he came to the club as of the card's season: the last move that brought him there before the next season,
    # where re-signing with the club he was already with (granted free agency, then signed again) is not a new way
    # in, nor a return after a voided or conditional move
    S = order
    def otherBetween(X, y0, y1): return any(f != X and y0 < s <= y1 for s, _, f, _ in S)
    aqOf, last = {}, None
    for t in sorted(rtr.get(pid, [])):
        if t[0][:8] >= cut: break
        X = t[3]
        if t[2] == 'return':
            if X in aqOf: last = X
            continue
        if t[2] == 'free agent' and X == last and X in aqOf and not otherBetween(X, aqOf[X][6], t[6]): continue
        aqOf[X] = t; last = X
    A = aqOf.get(fr)
    if not A: return None
    # the move must stand: no club in between that the record has him playing for and no move for
    if any(f != fr and s > A[6] and (s, k) < me for s, k, f, _ in S): return None
    return [A[2], A[1] if A[2] not in ('draft',) else '', A[4] or '']
cover = collections.Counter()
for pid, e in ent.items():
    dr_ = mergeDrafts(drafts.get(pid, []), rdr.get(pid, []))
    if dr_: e['dr'] = dr_
    T_ = sorted(set(trans.get(pid, [])))
    order = stintOrder(e)
    stints = [(r[0], r[1]) for r in e.get('b', []) + e.get('p', [])]
    aq = {}
    for y, k, fr, tid in order:
        if not fr or '%d %s' % (y, tid) in aq: continue
        cut = '%d-04-01' % (y + 1)
        api = None
        got = [t for t in T_ if t[2] == fr and t[0] < cut]
        if got:
            t = got[-1]; fc = club(t[3], int(t[0][:4])) if t[3] else None
            api = [t[1], t[0], fc[0] if fc else '']
        rs_ = rsAcq(pid, e, y, fr, '%d0401' % (y + 1), order, (y, k))
        # MLB's own list where it is whole (2005 on), Retrosheet's before
        pick = (api or rs_) if y >= 2005 else (rs_ or api)
        if pick: aq['%d %s' % (y, tid)] = pick; cover['rs' if pick is rs_ else 'api'] += 1; continue
        # the draft, only where the draft team is every club he had played for through this season
        dr = [x for x in e.get('dr', []) if x[4] and fran.get((x[4], x[0])) == fr]
        before = set(fran.get((s[1], s[0])) for s in stints if s[0] <= y)
        if dr and before == {fr} and not [t for t in T_ if t[0] < cut]:
            aq['%d %s' % (y, tid)] = ['draft', '', '']; cover['draft only'] += 1
    # kept small: a key only where the answer changes, the club's later seasons reading back to it (cardface.js
    # backData takes the last key at or before the card's season); [] where it changes to unknown
    small, prev = {}, {}
    for y, k, fr, tid in order:
        key = '%d %s' % (y, tid)
        if key in small or fr is None: continue
        v = aq.get(key, [])
        if prev.get(tid, []) != v: small[key] = v
        prev[tid] = v
    if small: e['aq'] = small
print('acquired, by source:', dict(cover))
print('bio facts filled from Retrosheet:', dict(bioFill))

# ── card numbers from the sets' checklists ───────────────────────────────────────────────────────────────────
KEEP = set()   # tags that are part of a name, none so far
SUBSET = re.compile(r'\b(HL|AS|RB|LL|TL|IA|KP|SV|DK|TR|UER|ERR|COR|MVP|WS|PB|FS|TBC|CL|CHECKLIST|LEADERS|HIGHLIGHTS|RECORD|BREAKER|ROOKIES|PROSPECTS|PROSPECT|STARS|DRAFT PICK|DP|FDP|TOP PROSPECT|FUTURE STARS|POST)\b')
CL = collections.defaultdict(dict); clstat = {}
names = collections.defaultdict(list)   # skey(first last) -> [pid]
for r in rows(people):
    pid = pidOf.get(r['playerID'])
    if pid: names[skey((r['nameFirst'] or '') + ' ' + (r['nameLast'] or ''))].append(pid)
def teamsIn(pid, y):
    e = ent[pid]; return set(tyear.get((r[1], r[0]), '') for r in e.get('b', []) + e.get('p', []) if r[0] in (y - 1, y))
# a set's page (cl/<maker>-<year>.html), or one page a series (cls/<maker>-<year>-s1.html, -s2: numbered on from series 1)
CLF = [(os.path.basename(f)[:-5], f, False) for f in sorted(glob.glob(W('cl/*.html')))]
CLF += [(re.sub(r'-s\d$', '', os.path.basename(f)[:-5]), f, True) for f in sorted(glob.glob(W('cls/*-s[0-9].html')))]
for key, f, series in CLF:
    mk, yr = key.rsplit('-', 1); yr = int(yr)
    s = open(f, encoding='utf8', errors='ignore').read()
    L = [x.strip() for x in html.unescape(re.sub(r'<[^>]+>', '\n', s)).split('\n') if x.strip()]
    # the base set: the longest run of "N Name - Club" lines counting up from 1 (the club may be missing) (a series 2 page after series 1 goes
    # on counting)
    lines = [(int(m.group(1)), m.group(2)) for x in L for m in [re.match(r'^(\d{1,4})\.?[ \t]+([A-Z].+)$', x)] if m]
    got = []
    for i, (k, _) in enumerate(lines):
        if k != 1 and not (series and k > 1 and k < 1000 and (i == 0 or lines[i - 1][0] != k - 1)): continue
        run, want = [], k
        for k2, r2 in lines[i:]:
            if k2 == want or (want > 1 and want < k2 <= want + 3): run.append((k2, r2)); want = k2 + 1
            elif k2 == 1 and len(run) > 50: break
        if len(run) > len(got): got = run
    if not got or (series and len(got) < 50): clstat[key + ('-' + f[-7:-5] if series else '')] = (0, 0); continue
    hit = 0
    for no, rest in got:
        nm, _, tm = rest.partition(' - ')
        nm, tm = nm.strip(), tm.strip()
        if '/' in nm or '&' in nm: continue
        sub = False
        for part in ('nm', 'tm'):
            while True:
                v = nm if part == 'nm' else tm
                m = re.search(r'\s+([A-Z]{2,4}|[A-Z]{2,4}-[A-Z]{1,4})$', v)
                if not m: break
                tag = m.group(1)
                if tag not in KEEP and not re.match(r'^(RC|SP|SSP|XRC|UER|ERR|COR|VAR|FS|SR)$', tag): sub = True
                v = v[:m.start()]
                if part == 'nm': nm = v
                else: tm = v
        if sub: continue
        cands = names.get(skey(re.sub(r'\s+(Jr|Sr|II|III|IV)\.?$', '', nm)), [])
        pick = [p for p in cands if tm and tm in teamsIn(p, yr)] or ([p for p in cands if any(r[0] in (yr - 2, yr - 1, yr) for r in ent[p].get('b', []) + ent[p].get('p', []))] if len(cands) > 1 else cands)
        if len(pick) != 1: continue
        if mk + ':' + str(yr) in CL[pick[0]]: continue
        CL[pick[0]][mk + ':' + str(yr)] = no; hit += 1
    clstat[key + ('-' + f[-7:-5] if series else '')] = (len(got), hit)
diffs = []
agree = collections.Counter()   # where both sources number a card: do they agree
# Baseball Almanac's checklists (ba/<maker>-<year>.html): each card links the player's own id, the same as Lahman's,
# so these join exactly; they come first, cardboardconnection's (matched by name and club) fill in the rest
for f in sorted(glob.glob(W('ba/*-*.html'))):
    key = os.path.basename(f)[:-5]; m_ = re.match(r'^(.+)-(\d{4})(-s\d)?$', key)   # -s1, -s2: one series of the set
    if not m_: continue
    mk, yr = m_.group(1), m_.group(2)
    s = open(f, encoding='utf8', errors='ignore').read(); seen = collections.defaultdict(list); n0 = 0
    for no, rest in re.findall(r"<td class='datacolBlueR middle'>([^<]*)</td>(.*?)</tr>", s, re.S):
        cells = re.findall(r"<td[^>]*>(.*?)</td>", rest, re.S)
        if not cells: continue
        ids = re.findall(r"player\.php\?p=([a-z0-9.]+)", cells[0]); n0 += 1
        if len(ids) != 1 or ids[0] not in pidOf: continue
        note = ' '.join(re.sub('<[^>]+>', '', x).strip() for x in cells[1:]).strip()
        no = no.strip(); no = int(no) if no.isdigit() else no
        seen[pidOf[ids[0]]].append((no, note))
    hit = 0
    for pid, L in seen.items():
        # his own card: the one with no note (All-Star, Highlight, Record Breaker, Leaders are noted; "Doc Gooden on
        # Card" only says how his name is printed), or a rookie's; of two such (1958 Topps had its All-Stars unnoted),
        # the one cardboardconnection's checklist names too, else the lower number (the sets' subsets come after)
        plain = [x for x in L if not x[1] or re.search(r'on card$', x[1], re.I)] or [x for x in L if re.search(r'rookie|^rc$', x[1], re.I)] or L
        other = CL[pid].get(mk + ':' + yr)
        both = [x for x in plain if x[0] == other]
        plain = both or sorted(plain, key=lambda x: (not isinstance(x[0], int), x[0] if isinstance(x[0], int) else 0))[:1]
        plain = [plain[0], plain[0]]
        k2 = mk + ':' + yr
        if k2 in CL[pid]:
            agree[CL[pid][k2] == plain[-1][0]] += 1
            if CL[pid][k2] != plain[-1][0]: diffs.append((k2, pid, CL[pid][k2], plain[-1][0], L))
        CL[pid][k2] = plain[-1][0]; hit += 1
    clstat['ba:' + key] = (n0, hit)

# Baseballcardpedia's checklists (bcp/<maker>-<year>.html): only where the two above have no number for the player.
# The Checklist part of the page, its Base Set (or Series) sections only, a line a card: "708 Dale Murphy / Lance
# Parrish / Bo Diaz / Ernie Whitt RC". A player's own card is a single name whose tags only flag it (RC, DP, SP...),
# outside a short subset list (the first list under a subset heading: Record Breakers); then a subset card of his own
# (an All-Star, In Action, a manager's card), then a card he shares with others (Rookie Stars): every named player gets
# its number. Leaders' and team cards never count. Names join by first and last name, or a nickname in the name
# ("Arthur (Dazzy) Vance"), else by last name and first initial; either only where one player fits who played the two
# seasons before the set's year or that year.
BFLAG = set('RC DP SP SSP XRC UER ERR COR VAR RCL FOIL 1ST FY KRC SR FW FS PROS ROOK TP FDP OLY USA DD AU FUT PR '
            'RR P PRO II III IV JR SR'.split())
BLEAD = set('LL TL LDR TC CL CHECKLIST HR RBI SO W ERA AVG SB SV K BA L13 STAT STARS TEAM'.split())
BOUT = re.compile(r'Parallel|Insert|Promo|Autograph|Relic|Game.?Used|Variation|Error|Pre.?Production|Mirror|Test|Box|Patch|Bonus|Sticker|Update|Traded|Sample', re.I)
last = collections.defaultdict(list)   # skey(last name) -> [(pid, first, given)]
for r in rows(people):
    pid = pidOf.get(r['playerID'])
    if pid: last[skey(r['nameLast'] or '')].append((pid, skey(r['nameFirst']), skey(r['nameGiven'])))
def active(p, yr): return any(r[0] in (yr - 2, yr - 1, yr) for r in ent[p].get('b', []) + ent[p].get('p', []))
def bcpWho(nm, yr):   # one name on a card: the player's id, and how surely: 'n' by name, 'l' by last name and initial
    nm = nm.strip().strip(',').strip(); sx = re.search(r',?\s+(Jr|Sr|II|III|IV)\.?$', nm)
    if sx: nm = nm[:sx.start()]
    def bysx(c):   # Ken Griffey Jr. and Sr. both played in 1990: the suffix on the card says which
        return [p for p in c if (ent[p].get('x') or '').rstrip('.') == sx.group(1)] if sx and len(c) > 1 else c
    alts = [re.sub(r'\s*\([^)]*\)|\s*"[^"]*"', ' ', nm)]
    m = re.search(r'\(([^)]+)\)|"([^"]+)"', nm)
    if m: alts.insert(0, (m.group(1) or m.group(2)) + ' ' + nm[m.end():].strip())
    for a in alts:
        c = names.get(skey(a), [])
        pick = bysx([p for p in c if active(p, yr)] if len(c) > 1 else c)
        if len(pick) == 1: return pick[0], 'n'
    w = skey(alts[-1]).split(' ')
    if len(w) < 2: return None, None
    for k in (2, 1):   # a two-word last name first (Van Slyke)
        if len(w) <= k: continue
        fst = w[0]; pick = [p for p, f1, g in last.get(' '.join(w[-k:]), []) if active(p, yr) and f1[:1] == fst[:1]
                              and (f1.startswith(fst) or fst.startswith(f1) or fst in g.split(' '))]
        pick = bysx(pick)
        if len(pick) == 1: return pick[0], 'l'
    return None, None
bcpHow = collections.Counter(); bagree = collections.Counter(); bdiffs, bloose, bfix = [], [], collections.Counter()
for f in sorted(glob.glob(W('bcp/*-*.html'))):
    key = os.path.basename(f)[:-5]; mk, yr = key.rsplit('-', 1); yr = int(yr); k2 = mk + ':' + str(yr)
    s = open(f, encoding='utf8', errors='ignore').read()
    i = s.find('id="Checklist"'); j = s.find('<h1', i + 10)
    if i < 0: continue
    s = s[i:j if j > 0 else None]
    s = re.sub(r'<h2 id="([^"]+)"[^>]*>', r'\n@@H2 \1\n', s); s = re.sub(r'<h3 id="([^"]+)"[^>]*>', r'\n@@H3 \1\n', s)
    s = re.sub(r'</?(ul|ol|table)[^>]*>', '\n@@UL\n', s); s = re.sub(r'<(li|p|br|tr|div)[^>]*>|</(li|p|tr|div)>', '\n', s)
    L = [x.replace('\xa0', ' ').strip() for x in html.unescape(re.sub(r'<[^>]+>', '', s)).split('\n')]
    out, h2ok, sub, grp = [], True, False, []
    def flush():
        global sub
        for no, rest in grp: out.append((no, rest, sub and len(grp) < 40))
        if grp: sub = False
        grp.clear()
    for x in L:
        if not x: continue
        if x.startswith('@@'):
            flush()
            if x.startswith('@@H2 '): h2ok = not BOUT.search(x[5:]); sub = False
            elif x.startswith('@@H3 '): sub = True
            continue
        m = re.match(r'^(\d{1,4})[A-Za-z]?\.?\s+(\S.*)$', x)
        if not m or not h2ok: flush(); continue
        grp.append((int(m.group(1)), m.group(2)))
    flush()
    if len(out) < 50: clstat['bcp:' + key] = (len(out), 0); continue
    cards = collections.defaultdict(list)   # pid -> [(rank, no, how)]
    for no, rest, insub in out:
        rest = re.sub(r'\s+(UER|ERR|COR)\b.*$', '', rest)
        tags = []
        while True:
            m = re.search(r'\s+\(?([A-Z0-9][A-Za-z0-9\-]{0,5})\)?$', rest)
            if not m or not re.match(r'^([A-Z0-9\-]+|1st)$', m.group(1)): break
            tags.append(m.group(1).upper()); rest = rest[:m.start()]
        if any(t in BLEAD for t in tags): continue
        plain = all(t in BFLAG or t.isdigit() for t in tags)
        # "Rookie Stars - Lou Piniella/Richie Scheinblum": the part of the line that names players
        parts = [[w for w in re.split(r'\s*/\s*|\s+&\s+', q) if w.strip()] for q in rest.split(' - ')]
        parts = [[(w, bcpWho(w, yr)) for w in q] for q in parts]
        who = max(parts, key=lambda q: sum(1 for _, r in q if r[0]))
        if len(who) > 1 and not plain: continue
        rank = (0 if not insub else 1) if plain and len(who) == 1 else 2 if len(who) == 1 else 3
        for w, (pid, how) in who:
            if pid: cards[pid].append((rank, no, how))
    # a player on two plain cards: the one among other players' only cards, not in a run of cards of players found
    # again elsewhere in the set (an untagged subset: Upper Deck's team checklists, 1996 Topps' Star Power)
    twice = set(x[1] for L in cards.values() if len(set(x[1] for x in L if x[0] == 0)) > 1 for x in L if x[0] == 0)
    def crowd(no): return sum(1 for d in range(-5, 6) if d and no + d in twice)
    best = {pid: min(L, key=lambda x: (x[0], crowd(x[1]) if x[0] == 0 else 0, x[1])) for pid, L in cards.items()}
    atNo = collections.defaultdict(set)   # number -> the players its card names, as his own card (rank 0) or not
    for pid, L in cards.items():
        for r, no, _ in L: atNo[no].add((pid, r == 0))
    hit = 0
    for pid, (rank, no, how) in best.items():
        if k2 in CL[pid]:
            if rank == 0:
                was = CL[pid][k2]; bagree[was == no] += 1
                if was != no: bdiffs.append((k2, pid, was, no))
                # the other checklists' number is not his own card here (another player's, a card he shares, or past
                # the set's end: 1980 and 1986 O-Pee-Chee read with Topps' numbers), and this page has one card of
                # his own: this page's number
                one = len(set(x[1] for x in cards[pid] if x[0] == 0)) == 1
                if was != no and one and how == 'n' and (pid, True) not in atNo.get(was, ()):
                    CL[pid][k2] = no; bfix[k2] += 1
            continue
        CL[pid][k2] = no; hit += 1; bcpHow[('own', 'own', 'subset', 'shared')[rank] + ' ' + how] += 1
        if how == 'l' or rank > 1: bloose.append((k2, pid, no, rank, how))
    clstat['bcp:' + key] = (len(out), hit)
print('Baseballcardpedia: numbers added by kind of card and match', dict(bcpHow), '; where another checklist numbers his own card too:', dict(bagree))
print('Baseballcardpedia: numbers put right (the other checklist named a card not his own)', sum(bfix.values()), dict(bfix.most_common(12)))
for pid, d in CL.items(): ent[pid]['no'] = d

# ── write ────────────────────────────────────────────────────────────────────────────────────────────────────
def bucket(pid): return (re.sub('[^a-z0-9]', '', pid.split('-')[0]) + '__')[:3]   # cardface.js backs() reads the same
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(OUT, '*.json')): os.remove(f)
buck = collections.defaultdict(dict)
for pid, e in ent.items(): buck[bucket(pid)][pid] = e
tot = 0
for k, d in sorted(buck.items()):
    p = os.path.join(OUT, k + '.json')
    json.dump(d, open(p, 'w'), separators=(',', ':'), ensure_ascii=False); tot += os.path.getsize(p)
# each league's longest season in team games, for the leaders' qualifying (check-waxpack-backs.js reads it)
json.dump({'g': {'%d %s' % k: lgGames(*k) for k in sorted(games_lg) if k[1]}}, open(os.path.join(OUT, '_lg.json'), 'w'), separators=(',', ':'))
json.dump(diffs, open(os.path.join(WORK, 'cl-diffs.json'), 'w'))
json.dump({'differ': bdiffs, 'added': bloose, 'fixed': bfix}, open(os.path.join(WORK, 'bcp-diffs.json'), 'w'))
json.dump({'sets': clstat}, open(os.path.join(WORK, 'checklists.json'), 'w'), indent=0)
print('waxpack backs: %d players in %d files, %.1f MB in all, the largest %.0f KB' % (len(ent), len(buck), tot / 1e6,
      max(os.path.getsize(os.path.join(OUT, k + '.json')) for k in buck) / 1e3))
print('card numbers in both checklists: %d agree, %d differ (Baseball Almanac kept)' % (agree[True], agree[False]))
print('highlights for %d players, drafts %d, acquired %d, card numbers %d' % (sum('hl' in e for e in ent.values()),
      sum('dr' in e for e in ent.values()), sum('aq' in e for e in ent.values()), sum('no' in e for e in ent.values())))
