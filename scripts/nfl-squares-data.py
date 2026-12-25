#!/usr/bin/env python3
"""Every NFL game's scoring since 2015, packed small for the Sportsbook's Squares (games/sportsbook/squares.js).

Source: nflverse's free play-by-play files (github.com/nflverse/nflverse-data, one a season). Each game keeps only when
each side scored and how much; a touchdown and its extra point are one score. Writes games/sportsbook/nfl-scores.js.
Run it once a season (it downloads about 230 MB):  python3 scripts/nfl-squares-data.py [folder for the downloads]
"""
import csv, gzip, os, sys, tempfile, urllib.request

FIRST, LAST = 2015, 2026          # (2015: the extra point moved back to the 15, which changed the scores games end on)
URL = 'https://github.com/nflverse/nflverse-data/releases/download/pbp/play_by_play_%d.csv.gz'
AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%()*+,-./:;=?@[]^_{}'
PTS = [1, 2, 3, 6, 7, 8]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'games', 'sportsbook', 'nfl-scores.js')
COLS = ('game_id', 'qtr', 'quarter_seconds_remaining', 'total_away_score', 'total_home_score', 'away_score', 'home_score', 'season_type')


def slot(q, qs, otlen):
    """Ten-second steps: 0 to 360 is regulation time left (180 and up is the first half), past 360 is overtime played."""
    if q <= 2: return max(180, min(360, -(-((2 - q) * 900 + qs) // 10) + 180))
    if q <= 4: return max(0, min(179, ((4 - q) * 900 + qs) // 10))
    return 361 + min(180, ((q - 5) * 900 + otlen - qs) // 10)


def season(path, year):
    games = {}
    with gzip.open(path, 'rt', errors='replace') as fh:
        rows = csv.reader(fh); head = next(rows); ix = [head.index(c) for c in COLS]
        for r in rows:
            gid, q, qs, a, h, fa, fh_, st = [r[i] for i in ix]
            try: q, a, h, fin = int(float(q)), int(float(a)), int(float(h)), (int(float(fa)), int(float(fh_)))
            except ValueError: continue
            otlen = 600 if st == 'REG' and year >= 2017 else 900
            g = games.setdefault(gid, {'fin': fin, 's': [0, 0], 'e': [], 'q': 0, 'qs': 900, 'ot': False})
            if q != g['q']: g['q'], g['qs'] = q, otlen if q > 4 else 900
            if qs not in ('', 'NA'): g['qs'] = int(float(qs))
            if q > 4: g['ot'] = True
            for side, now in ((0, a), (1, h)):
                d = now - g['s'][side]; g['s'][side] = now
                if d > 0: g['e'].append([slot(q, g['qs'], otlen), side, d])
                elif d < 0:                                  # (a score taken off the board)
                    for k in range(len(g['e']) - 1, -1, -1):
                        if g['e'][k][1] == side:
                            g['e'][k][2] += d
                            if g['e'][k][2] <= 0: g['e'].pop(k)
                            break
    out = []
    for gid, g in games.items():
        ev = []
        for t, side, p in g['e']:
            last = ev[-1] if ev else None
            if last and last[1] == side and last[2] == 6 and p in (1, 2) and abs(last[0] - t) <= 2 and (last[0] >= 180) == (t >= 180): last[2] += p
            else: ev.append([t, side, p])
        if tuple(sum(p for _, s, p in ev if s == k) for k in (0, 1)) != g['fin'] or any(p not in PTS for _, _, p in ev):
            print('left out', gid); continue
        out.append(('~' if g['ot'] else '') + ''.join(AL[v // len(AL)] + AL[v % len(AL)] for v in (t * 12 + s * 6 + PTS.index(p) for t, s, p in ev)))
    return out


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()
    games = []
    for y in range(FIRST, LAST + 1):
        path = os.path.join(folder, 'pbp_%d.csv.gz' % y)
        if not os.path.exists(path): urllib.request.urlretrieve(URL % y, path)
        got = season(path, y); print(y, len(got)); games += got
    with open(OUT, 'w') as f:
        f.write('// Made by scripts/nfl-squares-data.py from nflverse play-by-play: when and how each side scored in every\n// NFL game from %d to %d, for the Sportsbook\'s Squares.\n' % (FIRST, LAST))
        f.write("window.NFL_SCORES={from:%d,to:%d,al:'%s',g:'%s'};\n" % (FIRST, LAST, AL, '|'.join(games)))
    print(len(games), 'games', os.path.getsize(OUT), 'bytes')


if __name__ == '__main__': main()
