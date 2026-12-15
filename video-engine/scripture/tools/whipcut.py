"""Whip-pan transitions in post, the creator's cut between places: the last 3 frames before a cut and the first 3 after it
smear sideways (a directional motion blur that peaks on the cut) and the image slides with the whip, so the two shots read as
one fast camera swing. Only cuts where the set changes get a whip; same-place cuts stay hard.
Usage: python3 tools/whipcut.py build/X.timed.json IN_DIR OUT_DIR   (JPEG frames f%05d.jpg; untouched frames are hard-linked)"""
import sys, os, json
from PIL import Image, ImageChops
TJ, IN, OUT = sys.argv[1:4]; FPS = 24
T = json.load(open(TJ)); SH = T['shots'] if isinstance(T, dict) else T
os.makedirs(OUT, exist_ok=True)
amt = {}                                   # frame -> (blur strength 0..1, direction)
for i in range(1, len(SH)):
    if SH[i].get('set') == SH[i - 1].get('set'): continue
    c = round(SH[i]['t0'] * FPS); d = 1 if i % 2 else -1
    for k, w in ((-3, .25), (-2, .55), (-1, 1.0), (0, 1.0), (1, .6), (2, .3)): amt[c + k] = (w, d)

def whip(im, w, d):
    W, H = im.size; n = 14; span = int(W * .16 * w); acc = None
    for k in range(n):
        dx = int(span * (k / (n - 1) - .5)) + int(d * W * .08 * w)
        sh = ImageChops.offset(im, dx, 0)
        acc = sh if acc is None else Image.blend(acc, sh, 1 / (k + 1))
    return acc

done = 0
for f in sorted(os.listdir(IN)):
    if not f.endswith('.jpg'): continue
    n = int(f[1:6]); src, dst = os.path.join(IN, f), os.path.join(OUT, f)
    if os.path.exists(dst): os.remove(dst)
    if n in amt:
        w, d = amt[n]; whip(Image.open(src).convert('RGB'), w, d).save(dst, quality=94); done += 1
    else: os.link(src, dst)
print('whipped', done, 'frames at', len(amt) // 6, 'cuts')
