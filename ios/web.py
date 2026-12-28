#!/usr/bin/env python3
"""Fills ios/web with the site's files, the ones the Offline menu saves (offline-files.json and the service worker's own
list), for the app to carry. Run by ios/build.sh before every build; ios/web is not in git."""
import json, os, re, shutil, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
subprocess.run(['python3', 'scripts/build-offline-list.py'], check=True)
sw = open('service-worker.js', encoding='utf-8').read()
want = set(re.findall(r"'(/[^']+)'", re.search(r"const PRECACHE_URLS = \[(.*?)\];", sw, re.S).group(1)))
want |= {x[0] for x in json.load(open('offline-files.json'))['files']} | {'/index.html', '/near.js', '/offline-files.json'}
want.discard('/')
out = os.path.join('ios', 'web'); keep, n, size, missing = set(), 0, 0, []
for p in sorted(want):
    f = p.lstrip('/').split('?')[0]
    if not os.path.isfile(f): missing.append(p); continue
    to = os.path.join(out, f); keep.add(os.path.normpath(to)); s = os.stat(f); n += 1; size += s.st_size
    if os.path.isfile(to) and os.stat(to).st_size == s.st_size and os.stat(to).st_mtime >= s.st_mtime: continue
    os.makedirs(os.path.dirname(to), exist_ok=True); shutil.copy2(f, to)
for d, _, fs in os.walk(out):
    for f in fs:
        p = os.path.normpath(os.path.join(d, f))
        if p not in keep: os.remove(p)   # (gone from the site)
v = re.search(r"CACHE_VERSION = '([^']+)'", sw).group(1)
print('ios/web: %d files, %.0f MB, %s' % (n, size / 1e6, v) + (', not found: ' + ', '.join(missing) if missing else ''))
