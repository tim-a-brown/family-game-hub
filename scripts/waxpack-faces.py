# Finds the faces in the Wax Pack photos (scripts/build-waxpack-photos-tag.js faces), once, at build time.
# python3 scripts/waxpack-faces.py <yunet.onnx> <out.json> <image> ...    (or a folder in place of the images)
# yunet.onnx is OpenCV's YuNet face detector (opencv_zoo, models/face_detection_yunet/face_detection_yunet_2023mar.onnx);
# needs opencv-python-headless and numpy. For each picture: its size and every face found with a score of .7 or more,
# as [x, y, w, h, score] in pixels, the largest first. A picture already in out.json is skipped, so a run can resume.
import cv2, json, os, sys
model, out, args = sys.argv[1], sys.argv[2], sys.argv[3:]
# --again: look again, larger, at the pictures where no face was found (a far-off figure in a full-length photo)
again = '--again' in args; args = [a for a in args if a != '--again']
files = []
for a in args:
    if os.path.isdir(a): files += [os.path.join(a, f) for f in sorted(os.listdir(a)) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
    else: files.append(a)
R = json.load(open(out)) if os.path.exists(out) else {}
det = cv2.FaceDetectorYN.create(model, '', (320, 320), 0.7, 0.3, 5000)
n = 0
for f in files:
    k = os.path.basename(f)
    if k in R and not (again and R[k] and not R[k]['f'] and not R[k].get('x2')): continue
    im = cv2.imread(f, cv2.IMREAD_COLOR)
    if im is None: R[k] = None; continue
    h, w = im.shape[:2]
    # small faces in a large group photo need the picture large; YuNet works at any size, so up to 640 on the long side
    s = min(1.0, 640 / max(h, w)) if max(h, w) > 640 else (2.0 if max(h, w) < 200 else 1.0)
    im2 = cv2.resize(im, (int(w * s), int(h * s))) if s != 1.0 else im
    det.setInputSize((im2.shape[1], im2.shape[0]))
    _, faces = det.detect(im2)
    if faces is None and max(h, w) <= 1000:
        # none at that size: twice as large (YuNet misses faces under about 10 pixels)
        s = s * 2; im2 = cv2.resize(im, (int(w * s), int(h * s))); det.setInputSize((im2.shape[1], im2.shape[0])); _, faces = det.detect(im2)
    L = []
    if faces is not None:
        for x in faces: L.append([round(x[0] / s), round(x[1] / s), round(x[2] / s), round(x[3] / s), round(float(x[14]), 2)])
    L.sort(key=lambda b: -b[2] * b[3])
    R[k] = {'w': w, 'h': h, 'f': L, 'x2': 1} if again else {'w': w, 'h': h, 'f': L}
    n += 1
    if n % 500 == 0: json.dump(R, open(out, 'w')); print(n, flush=True)
json.dump(R, open(out, 'w'))
print('faces', n, 'pictures', len(R))
