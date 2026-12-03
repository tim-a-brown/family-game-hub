#!/usr/bin/env python3
"""Builds games/waxpack/shared.js: the cards Wax Pack can deal that name more than one player (Tim, 2026-12-03, of the
1968 Topps Nolan Ryan, really #177 Rookie Stars with Jerry Koosman: "keep it true to whatever the set had").

  python3 scripts/build-waxpack-shared.py <lahman parquet dir> <work dir>

The work dir is build-waxpack-extra.py's (Baseball Almanac's mk/ and ba/ pages). A shared card is a checklist number
whose row names several players (the page joins them under one number with rowspan); it is kept when the pool deals
it, that is when one of its players has that number as his card in the set (the pool gives such a card to each named
player who has no card of his own there). The file:
  window.WaxShared = {"topps:1968": {"177": {"p": [game ids, null for a man not in the record book], "n": [names as
  printed], "t": the checklist's note ("Rookie Card", "1967 NL Batting Leaders")}}}
cardface.js draws such a card with every player on it (sharedCard). Not covered: shared cards in sets Baseball Almanac
has no checklist for (the pool's Baseballcardpedia sets).
"""
import sys, os, re, json, html
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build-waxpack-extra.py')).read()
exec(src[:src.index('ADD = collections.defaultdict(dict)')])   # CODES, BASE, pidOf, W, num: as build-waxpack-extra.py has them

def baGroups(path):
    """A checklist's rows, a shared card's players gathered from the rows its number spans: [(number, ids, names, note)]"""
    s = open(path, encoding='utf8', errors='ignore').read(); out = []; cur = None; left = 0
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S):
        m = re.search(r"<td class='datacolBlueR middle'(?: rowspan=(\d+))?>([^<]*)</td>(.*)", tr, re.S)
        if m:
            cells = re.findall(r"<td[^>]*>(.*?)</td>", m.group(3), re.S)
            if not cells: cur = None; continue
            note = ' '.join(re.sub('<[^>]+>', '', html.unescape(x)).strip() for x in cells[1:]).strip()
            cur = [m.group(2).strip(), re.findall(r"player\.php\?p=([a-z0-9.]+)", cells[0]),
                   [re.sub('<[^>]+>', '', html.unescape(cells[0])).strip()], note]
            out.append(cur); left = int(m.group(1) or 1) - 1
        elif cur is not None and left > 0:
            cells = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
            if cells:
                cur[1] += re.findall(r"player\.php\?p=([a-z0-9.]+)", cells[0])
                cur[2].append(re.sub('<[^>]+>', '', html.unescape(cells[0])).strip())
            left -= 1
    return out

SH = {}
for key, codes in sorted(CODES.items()):
    for c in codes:
        f = W('ba/%s.html' % c)
        if not os.path.exists(f): continue
        for no, ids, nms, note in baGroups(f):
            n = num(no)
            if n is None or len(ids) < 2 or len(ids) != len(nms): continue
            pids = [pidOf.get(i) for i in ids]
            if not any(p and BASE.get(key, {}).get(p) == n for p in pids): continue
            SH.setdefault(key, {})[str(n)] = {'p': pids, 'n': nms, 't': note}
out = os.path.join(G, 'shared.js')
open(out, 'w').write("'use strict';\n// Built by scripts/build-waxpack-shared.py: the dealt cards that name more than one player (cardface.js sharedCard)\n"
                     "window.WaxShared = " + json.dumps(SH, separators=(',', ':'), ensure_ascii=False) + ";\n")
print('shared cards: %d in %d sets, %.0f KB' % (sum(len(v) for v in SH.values()), len(SH), os.path.getsize(out) / 1e3))
