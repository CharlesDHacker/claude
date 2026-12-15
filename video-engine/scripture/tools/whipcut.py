"""Rubber screen + whip-pan transitions in post.
Rubber screen (OP12, our own gag): a shot's 'screen' list of [t, strength] makes the whole picture squash down from the bottom
edge, spring up tall, and settle with a wobble running through it, as if the video itself were rubber (the big landings).
Whip-pan transitions, the creator's cut between places: the last 3 frames before a cut and the first 3 after it
smear sideways (a directional motion blur that peaks on the cut) and the image slides with the whip, so the two shots read as
one fast camera swing. Only cuts where the set changes get a whip; same-place cuts stay hard.
Usage: python3 tools/whipcut.py build/X.timed.json IN_DIR OUT_DIR   (JPEG frames f%05d.jpg; untouched frames are hard-linked)"""
import sys, os, json, math
from PIL import Image, ImageChops
TJ, IN, OUT = sys.argv[1:4]; FPS = 24
T = json.load(open(TJ)); SH = T['shots'] if isinstance(T, dict) else T
os.makedirs(OUT, exist_ok=True)
amt = {}                                   # frame -> (blur strength 0..1, direction)
for i in range(1, len(SH)):
    if SH[i].get('set') == SH[i - 1].get('set'): continue
    c = round(SH[i]['t0'] * FPS); d = 1 if i % 2 else -1
    for k, w in ((-3, .25), (-2, .55), (-1, 1.0), (0, 1.0), (1, .6), (2, .3)): amt[c + k] = (w, d)

import numpy as np
jel = {}                                   # frame -> list of (seconds since the hit, strength)
for sh in SH:
    for ev in sh.get('screen', []) or []:
        t, a = (ev[0], ev[1]) if isinstance(ev, list) else (ev, .1); t = sh['t0'] + float(t)
        for k in range(int(.8 * FPS)): jel.setdefault(round(t * FPS) + k, []).append((k / FPS, float(a)))

def jelly(im, evs):
    A = np.asarray(im).astype(np.float32); H, W = A.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); sx = np.zeros_like(xx); sy = np.zeros_like(yy)
    for u, a in evs:
        e = a * math.exp(-4.5 * u) * math.cos(17 * u)                          # squash (+) then stretch (-), dying away
        sy += (yy - H) * e                                                       # anchored on the bottom edge: the top drops on a squash
        sx += (xx - W / 2) * (-.55 * e)                                         # and it bulges out sideways to keep its volume
        sx += W * .025 * a * math.exp(-4 * u) * np.sin(yy / H * 2 * math.pi * 1.4 - u * 22)     # a wave running up through it
    X = np.clip(xx + sx, 0, W - 1).astype(np.int32); Y = np.clip(yy + sy, 0, H - 1).astype(np.int32)
    return Image.fromarray(A[Y, X].astype(np.uint8))

iris = {}                                  # the old-cartoon ending: a black circle closes on his face, holds a beat, snaps shut
for sh in SH:
    if sh.get('iris'):
        t, cx, cy = sh['iris']; f0 = round((sh['t0'] + t) * FPS)
        for k in range(int(2.5 * FPS)): iris[f0 + k] = (k / FPS, cx, cy)

def irisout(im, u, cx, cy):
    W, H = im.size; R0 = math.hypot(W, H)
    if u < .55: r = R0 + (170 - R0) * (1 - (1 - u / .55) ** 2)
    elif u < .9: r = 170 + 8 * math.sin((u - .55) * 30)
    else: r = max(0.0, 170 * (1 - (u - .9) / .15))
    from PIL import ImageDraw
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([cx * W - r, cy * H - r, cx * W + r, cy * H + r], fill=255)
    return Image.composite(im, Image.new('RGB', (W, H), (0, 0, 0)), m)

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
    if n in amt or n in jel or n in iris:
        im = Image.open(src).convert('RGB')
        if n in jel: im = jelly(im, jel[n])
        if n in amt: im = whip(im, *amt[n])
        if n in iris: im = irisout(im, *iris[n])
        im.save(dst, quality=94); done += 1
    else: os.link(src, dst)
print('whipped', done, 'frames at', len(amt) // 6, 'cuts')
