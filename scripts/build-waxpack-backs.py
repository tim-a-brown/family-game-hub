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
  cl/<maker>-<y>.html cardboardconnection.com's checklist of the set (the card numbers)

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
  hl   his best games by year, real and dated, most notable first: {"1983": ["Pitched 6 innings for Win vs.
       Twins, 5-19-83", ...]}
  dr   drafts: [[year, month, round, overall pick, team code, team name]] (the June draft only)
  aq   how he came to each stint's club by the card's season: {"1988 KCA": [kind, "yyyy-mm-dd" or "", from team code
       or ""]}, kind one of draft, trade, free agent, waivers, rule 5, purchase, signed. Only from records: a dated
       transaction, or the draft when the draft team is the only club he had played for.
  no   card numbers in the sets' real checklists: {"topps:1984": 82}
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
firstHR, firstW, firstSV = set(), set(), set()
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
def allWhole(pid, y): return pid in debut and all(x in whole for x in range(debut[pid], y + 1))
def iv(x):
    try: v = int(x)
    except ValueError: return None
    return v if v >= 0 else None
if glob.glob(W('box/*')):
    for y, g in boxes():
        I = g['info']; d = (I.get('date') or '').replace('/', '')
        if len(d) != 8: continue
        tm = [I.get('visteam'), I.get('hometeam')]
        def opp(side):
            o = tm[1 - int(side)]; return nick(retro2lah.get((o, y), o), y)
        tail = lambda side: ' vs. ' + opp(side) + ', ' + dstr(d) + dayOf(g)
        if I.get('gwrbi') and I['gwrbi'] in retroOf: GW[retroOf[I['gwrbi']]][y] += 1
        for b in g['b']:
            pid = retroOf.get(b[0])
            if not pid: continue
            side = b[1]; v = [iv(x) for x in b[4:]]
            ab, r, h, d2, d3, hr, rbi = v[0:7]; sb = v[13] if len(v) > 13 else None
            if h is None: continue
            k = (pid, y)
            if hr and pid not in firstHR:
                firstHR.add(pid)
                if allWhole(pid, y): HL[pid][y].append((70, 'Hit first major league homer' + tail(side)))
            if d2 is not None and d3 is not None and hr is not None and h - d2 - d3 - hr >= 1 and d2 >= 1 and d3 >= 1 and hr >= 1:
                HL[pid][y].append((95, 'Hit for the cycle' + tail(side)))
            if hr and hr >= 3: HL[pid][y].append((90 + hr, 'Hit %d homers' % hr + tail(side)))
            elif hr == 2: HL[pid][y].append((40 + z(rbi), 'Hit 2 homers' + tail(side)))
            if h >= 5: HL[pid][y].append((80 + h, 'Had %d hits' % h + tail(side)))
            elif h == 4: HL[pid][y].append((45 + z(rbi) / 10, 'Had 4 hits' + tail(side)))
            if rbi and rbi >= 6: HL[pid][y].append((75 + rbi, 'Drove in %d runs' % rbi + tail(side)))
            elif rbi == 5: HL[pid][y].append((44, 'Drove in 5 runs' + tail(side)))
            if sb and sb >= 4: HL[pid][y].append((60 + sb, 'Stole %d bases' % sb + tail(side)))
            elif sb == 3: HL[pid][y].append((35, 'Stole 3 bases' + tail(side)))
            if h == 3 and (rbi or 0) >= 3: HL[pid][y].append((20 + rbi, 'Had 3 hits, %d RBI' % rbi + tail(side)))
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
                    if allWhole(pid, y): HL[pid][y].append((68, 'Won first major league game' + tail(side)))
                if sv and pid not in firstSV:
                    firstSV.add(pid)
                    if allWhole(pid, y): HL[pid][y].append((50, 'Earned first major league save' + tail(side)))
                if alone and outs >= 27 and h == 0: HL[pid][y].append((100, 'Pitched no-hitter' + tail(side)))
                elif alone and r == 0 and outs >= 27 and h is not None:
                    HL[pid][y].append(((85 if h == 1 else 70 - 3 * h), ('Pitched %d-hit shutout' % h if h <= 3 else 'Pitched shutout') + tail(side)))
                if so and so >= 15: HL[pid][y].append((88 + so / 10, 'Struck out %d' % so + tail(side)))
                elif so and so >= 11: HL[pid][y].append((50 + so, 'Struck out %d' % so + tail(side)))
                if win and outs >= 15: HL[pid][y].append((10 + outs / 3 - z(er), 'Pitched %s innings for Win' % ip(outs) + tail(side)))
                if sv and outs >= 6 and r == 0: HL[pid][y].append((12 + outs / 3, 'Pitched %s scoreless innings for Save' % ip(outs) + tail(side)))
    for pid in HL:
        e = ent.get(pid)
        if not e: continue
        hl = {}
        for y, L in HL[pid].items():
            L.sort(key=lambda x: -x[0]); seen, keep = set(), []
            for _, t in L:
                kind, game = t.split(' vs. ')[0], t.split(' vs. ')[-1]
                if kind in seen or game in seen: continue   # one line a game, one line of a kind
                seen.add(kind); seen.add(game); keep.append(t)
                if len(keep) == 3: break
            hl[str(y)] = keep
        e['hl'] = hl
    for pid, c in GW.items():
        if pid in ent: ent[pid]['gw'] = {str(y): v for y, v in sorted(c.items()) if 1980 <= y <= 1988}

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
for pid, e in ent.items():
    if pid in drafts: e['dr'] = sorted(drafts[pid])
    T_ = sorted(set(trans.get(pid, [])))
    stints = [(r[0], r[1]) for r in e.get('b', []) + e.get('p', [])]
    aq = {}
    for y, tid in sorted(set(stints)):
        fr = fran.get((tid, y))
        if not fr: continue
        cut = '%d-04-01' % (y + 1)
        got = [t for t in T_ if t[2] == fr and t[0] < cut]
        if got:
            t = got[-1]; fc = club(t[3], int(t[0][:4])) if t[3] else None
            aq['%d %s' % (y, tid)] = [t[1], t[0], fc[0] if fc else '']
            continue
        # the draft, only where the draft team is every club he had played for through this season
        dr = [x for x in e.get('dr', []) if x[4] and fran.get((x[4], x[0])) == fr]
        before = set(fran.get((s[1], s[0])) for s in stints if s[0] <= y)
        if dr and before == {fr} and not [t for t in T_ if t[0] < cut]:
            aq['%d %s' % (y, tid)] = ['draft', '', '']
    if aq: e['aq'] = aq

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
for f in sorted(glob.glob(W('cl/*.html'))):
    key = os.path.basename(f)[:-5]; mk, yr = key.rsplit('-', 1); yr = int(yr)
    s = open(f, encoding='utf8', errors='ignore').read()
    L = [x.strip() for x in html.unescape(re.sub(r'<[^>]+>', '\n', s)).split('\n') if x.strip()]
    # the base set: the longest run of "N Name - Club" lines counting up from 1 (the club may be missing) (a series 2 page after series 1 goes
    # on counting)
    lines = [(int(m.group(1)), m.group(2)) for x in L for m in [re.match(r'^(\d{1,4})\.? ([A-Z].+)$', x)] if m]
    got = []
    for i, (k, _) in enumerate(lines):
        if k != 1: continue
        run, want = [], 1
        for k2, r2 in lines[i:]:
            if k2 == want or (want > 1 and want < k2 <= want + 3): run.append((k2, r2)); want = k2 + 1
            elif k2 == 1 and len(run) > 50: break
        if len(run) > len(got): got = run
    if not got: clstat[key] = (0, 0); continue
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
    clstat[key] = (len(got), hit)
diffs = []
agree = collections.Counter()   # where both sources number a card: do they agree
# Baseball Almanac's checklists (ba/<maker>-<year>.html): each card links the player's own id, the same as Lahman's,
# so these join exactly; they come first, cardboardconnection's (matched by name and club) fill in the rest
for f in sorted(glob.glob(W('ba/*-*.html'))):
    key = os.path.basename(f)[:-5]; mk, yr = key.rsplit('-', 1)
    if not yr.isdigit(): continue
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
json.dump({'sets': clstat}, open(os.path.join(WORK, 'checklists.json'), 'w'), indent=0)
print('waxpack backs: %d players in %d files, %.1f MB in all, the largest %.0f KB' % (len(ent), len(buck), tot / 1e6,
      max(os.path.getsize(os.path.join(OUT, k + '.json')) for k in buck) / 1e3))
print('card numbers in both checklists: %d agree, %d differ (Baseball Almanac kept)' % (agree[True], agree[False]))
print('highlights for %d players, drafts %d, acquired %d, card numbers %d' % (sum('hl' in e for e in ent.values()),
      sum('dr' in e for e in ent.values()), sum('aq' in e for e in ent.values()), sum('no' in e for e in ent.values())))
