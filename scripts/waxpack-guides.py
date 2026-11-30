# The Spalding and Reach guides' player photos for Wax Pack (scripts/build-waxpack-photos-guides.js says the whole run).
# Needs opencv-python-headless and numpy, and OpenCV's YuNet face detector (face_detection_yunet_2023mar.onnx).
#   python3 scripts/waxpack-guides.py look <work> <yunet.onnx> <out.jpg> <id:n> ...
#       each page (fetched from archive.org once, into <work>/pg) with its faces as lettered boxes, in reading order,
#       side by side, to read which caption number each face is; the faces go to <work>/ann/<id>-<n>.json
#   python3 scripts/waxpack-guides.py cut <work> <out.jpg> <id:n> ...
#       for each page in <work>/map.json ("A1 B2 ...": face letter, caption number), a crop round each face into
#       <work>/crop/<id>-<n>-<num>.png with where the face lies in it (.json), and a sheet of the crops labeled with the
#       caption's name and the player matched, to check by eye before anything goes in
import cv2, json, os, sys, subprocess, numpy as np
UA = 'FamilyGameHub/1.0 (private family app)'

def page(work, idn, n):
    # the page pageindex counts as n is the book reader's n-1
    p = f'{work}/pg/{idn}-{n}.jpg'
    if not os.path.exists(p):
        os.makedirs(f'{work}/pg', exist_ok=True)
        subprocess.run(['curl', '-s', '-f', '-L', '-m', '120', '-A', UA, '-o', p, f'https://archive.org/download/{idn}/page/n{n-1}.jpg'])
    return cv2.imread(p)

def iou(a, b):
    x0 = max(a[0], b[0]); y0 = max(a[1], b[1]); x1 = min(a[0] + a[2], b[0] + b[2]); y1 = min(a[1] + a[3], b[1] + b[3])
    return max(0, x1 - x0) * max(0, y1 - y0) / min(a[2] * a[3], b[2] * b[3])

def look(work, model, out, pages):
    os.makedirs(f'{work}/ann', exist_ok=True)
    det = cv2.FaceDetectorYN.create(model, '', (320, 320), 0.5, 0.3, 5000); T = []
    for arg in pages:
        idn, n = arg.split(':'); n = int(n); im = page(work, idn, n)
        if im is None: print('no page', arg); continue
        H, W = im.shape[:2]; B = []
        # a halftone hides faces from the detector at full size: smaller and softened, at three sizes, merged
        for tw in (600, 800, 1000):
            s = tw / W; a = cv2.GaussianBlur(cv2.resize(im, (tw, int(H * s)), interpolation=cv2.INTER_AREA), (3, 3), 0)
            det.setInputSize((a.shape[1], a.shape[0])); _, f = det.detect(a)
            for x in ([] if f is None else f): B.append([x[0] / s, x[1] / s, x[2] / s, x[3] / s, float(x[14])])
        B.sort(key=lambda b: -b[4]); K = []
        for b in B:
            if all(iou(b, k) < 0.3 for k in K): K.append(b)
        K = [[int(v) for v in k[:4]] for k in K]
        K.sort(key=lambda b: b[1] + b[3] / 2); rows = []
        for b in K:
            if rows and abs((b[1] + b[3] / 2) - np.mean([r[1] + r[3] / 2 for r in rows[-1]])) < b[3] * 0.6: rows[-1].append(b)
            else: rows.append([b])
        K = [b for r in rows for b in sorted(r, key=lambda b: b[0])]
        json.dump({'W': W, 'H': H, 'f': K}, open(f'{work}/ann/{idn}-{n}.json', 'w'))
        k = 1000 / H; a = cv2.resize(im, (int(W * k), 1000))
        for i, (x, y, w, h) in enumerate(K):
            L = chr(65 + i) if i < 26 else chr(97 + i - 26); x, y, w, h = [int(v * k) for v in (x, y, w, h)]
            cv2.rectangle(a, (x, y), (x + w, y + h), (0, 0, 255), 2)
            cv2.putText(a, L, (x + 2, y + h - 4), 0, 0.9, (0, 0, 255), 3); cv2.putText(a, L, (x + 2, y + h - 4), 0, 0.9, (255, 255, 255), 1)
        cv2.putText(a, f'{idn[:16]} {n}', (5, 995), 0, 0.5, (0, 0, 200), 1); T.append(a); print(arg, 'faces', len(K))
    cv2.imwrite(out, np.hstack([cv2.copyMakeBorder(t, 0, 0, 0, 8, cv2.BORDER_CONSTANT, value=(255, 255, 255)) for t in T]), [cv2.IMWRITE_JPEG_QUALITY, 78])

def cut(work, out, pages):
    os.makedirs(f'{work}/crop', exist_ok=True)
    MAP = json.load(open(f'{work}/map.json')); P = {f"{p['id']}:{p['n']}": p for p in json.load(open(f'{work}/pages.json'))}; tiles = []
    for arg in pages:
        idn, n = arg.split(':'); A = json.load(open(f'{work}/ann/{idn}-{n}.json')); im = page(work, idn, int(n)); H, W = im.shape[:2]
        who = {w[0]: w for w in P[arg]['who']}
        for tok in MAP[arg].split():
            L, num = tok[0], int(tok[1:]); i = ord(L) - 65 if L.isupper() else ord(L) - 97 + 26
            x, y, w, h = A['f'][i]; cw, ch = w * 2.3, h * 3.1; cx = x + w / 2
            x0 = int(max(0, cx - cw / 2)); x1 = int(min(W, cx + cw / 2)); y0 = int(max(0, y - h * 0.85)); y1 = int(min(H, y0 + ch))
            c = im[y0:y1, x0:x1]; base = f'{work}/crop/{idn}-{n}-{num}'
            cv2.imwrite(base + '.png', c)
            json.dump({'x': round((cx - x0) / (x1 - x0) * 100), 'y': round((y + h / 2 - y0) / (y1 - y0) * 100), 'h': round(h / (y1 - y0) * 100)}, open(base + '.json', 'w'))
            t = cv2.resize(c, (150, int(150 * c.shape[0] / c.shape[1])))[:200]
            t = cv2.copyMakeBorder(t, 0, 200 - t.shape[0] + 34, 0, 0, cv2.BORDER_CONSTANT, value=(255, 255, 255))
            wv = who.get(num, [num, '?', None])
            cv2.putText(t, f'{num} {wv[1][:14]}', (2, 216), 0, 0.42, (0, 0, 0), 1); cv2.putText(t, (wv[2] or 'NO MATCH')[:20], (2, 230), 0, 0.36, (0, 0, 180), 1)
            tiles.append(t)
    rows = [np.hstack(tiles[i:i + 10] + [np.full_like(tiles[0], 255)] * (10 - len(tiles[i:i + 10]))) for i in range(0, len(tiles), 10)]
    cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80]); print('crops', len(tiles))

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'look': look(a[1], a[2], a[3], a[4:])
    elif a[0] == 'cut': cut(a[1], a[2], a[3:])
    else: print(__doc__ if __doc__ else 'look | cut')
