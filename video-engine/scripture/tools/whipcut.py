"""Rubber screen + whip-pan transitions in post.
Rubber screen (OP12, our own gag): a shot's 'screen' list of [t, strength] makes the whole picture squash down from the bottom
edge, spring up tall, and settle with a wobble running through it, as if the video itself were rubber (the big landings).
Whip-pan transitions, the creator's cut between places: the last 3 frames before a cut and the first 3 after it
smear sideways (a directional motion blur that peaks on the cut) and the image slides with the whip, so the two shots read as
one fast camera swing. Only cuts where the set changes get a whip; same-place cuts stay hard.
OP12 v2 screen gags: 'pause' (the video pauses, heartbeats thump it), 'oldtoon' (1930s film), 'lowbatt' (the video runs out of
stamina), iris [t, cx, cy, 1] (the closed iris is yanked back open like rubber).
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
        t, cx, cy = sh['iris'][:3]; back = len(sh['iris']) > 3 and sh['iris'][3]; f0 = round((sh['t0'] + t) * FPS)
        for k in range(int((2.6 if back else 2.5) * FPS)): iris[f0 + k] = (k / FPS, cx, cy, back)

def irisout(im, u, cx, cy, back=False):
    W, H = im.size; R0 = math.hypot(W, H); ax = 1.0
    if u < .55: r = R0 + (170 - R0) * (1 - (1 - u / .55) ** 2)
    elif u < .9: r = 170 + 8 * math.sin((u - .55) * 30)
    elif not back or u < 1.3: r = max(0.0, 170 * (1 - (u - .9) / .15))
    else:                                   # rubber: the closed iris gets yanked back open, overshoots and wobbles like a stretched band
        v = u - 1.3; r = R0 * (1 - math.exp(-6 * v) * math.cos(11 * v)); ax = 1 + .35 * math.exp(-4 * v) * math.sin(13 * v)
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([cx * W - r * ax, cy * H - r / ax, cx * W + r * ax, cy * H + r / ax], fill=255)
    return Image.composite(im, Image.new('RGB', (W, H), (0, 0, 0)), m)

# ---- OP12 v2 screen gags (all in post) ----
from PIL import ImageDraw, ImageFilter, ImageOps, ImageEnhance
TOTAL = T.get('total', 60.0) if isinstance(T, dict) else 60.0
pause, oldt, lowb = {}, {}, {}
for sh in SH:
    if sh.get('pause'):                    # 'pause': [t0, t1, [thump times]]: the video itself pauses (his heart stopped); drum hits thump it
        p_ = sh['pause']; f0, f1 = round((sh['t0'] + p_[0]) * FPS), round((sh['t0'] + p_[1]) * FPS); th = [sh['t0'] + float(v) for v in (p_[2] if len(p_) > 2 else [])]
        for f in range(f0, f1): pause[f] = (f0, th)
    if sh.get('oldtoon'):                  # 'oldtoon': [t0, t1]: a scratchy 1930s rubber-hose film
        a_, b_ = sh['oldtoon']
        for f in range(round((sh['t0'] + a_) * FPS), round((sh['t0'] + b_) * FPS)): oldt[f] = 1
    if sh.get('lowbatt'):                  # 'lowbatt': [t0, t1, k0, k1]: the video runs out of stamina (pixelates, drains, low battery)
        a_, b_, k0, k1 = sh['lowbatt']; g0, g1 = round((sh['t0'] + a_) * FPS), round((sh['t0'] + b_) * FPS)
        for f in range(g0, g1): lowb[f] = k0 + (k1 - k0) * (f - g0) / max(1, g1 - g0)

def paused(src_dir, f, f0, th):
    p = os.path.join(src_dir, 'f%05d.jpg' % f0); im = Image.open(p).convert('RGB'); W, H = im.size; t = f / FPS
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.18)).enhance(.72)
    k = max([math.exp(-14 * (t - h)) for h in th if t >= h] + [0])                 # thump: the frozen picture kicks like a heartbeat
    if k > .01:
        z = 1 + .05 * k; im2 = im.resize((int(W * z), int(H * z)), Image.BILINEAR); im = im2.crop(((im2.width - W) // 2, (im2.height - H) // 2, (im2.width - W) // 2 + W, (im2.height - H) // 2 + H))
    d = ImageDraw.Draw(im); cx, cy, r = W / 2, H * .44, W * .13 * (1 + .12 * k)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(20, 16, 30)); bw, bh = r * .22, r * .9
    for sx in (-1, 1): d.rounded_rectangle([cx + sx * r * .3 - bw / 2, cy - bh / 2, cx + sx * r * .3 + bw / 2, cy + bh / 2], radius=bw * .3, fill=(255, 255, 255))
    y = H * .93; x0, x1 = W * .05, W * .95; d.rounded_rectangle([x0, y - 5, x1, y + 5], radius=5, fill=(120, 120, 130))
    xf = x0 + (x1 - x0) * min(1, t / TOTAL); d.rounded_rectangle([x0, y - 5, xf, y + 5], radius=5, fill=(235, 40, 50)); d.ellipse([xf - 14, y - 14, xf + 14, y + 14], fill=(235, 40, 50))
    return im

def oldtoon(im, f):
    W, H = im.size; rnd = np.random.default_rng(f)
    g = np.asarray(ImageOps.grayscale(im)).astype(np.float32)
    g = (g - 128) * 1.25 + 128 + rnd.normal(0, 14, g.shape)                          # contrast + film grain
    g *= 1 + .07 * math.sin(f * 2.3) + rnd.uniform(-.04, .04)                        # flicker
    yy, xx = np.mgrid[0:H, 0:W]; v = 1 - .75 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.4; g *= np.clip(v, 0, 1)
    for _ in range(rnd.integers(1, 4)):                                             # scratches and dust
        x = int(rnd.uniform(.05, .95) * W); g[:, max(0, x - 1):x + 2] = np.clip(g[:, max(0, x - 1):x + 2] + rnd.uniform(-90, 90), 0, 255)
    for _ in range(6):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(2, 7); g[int(max(0, y - r)):int(y + r), int(max(0, x - r)):int(x + r)] = rnd.choice([10, 240])
    g = np.clip(g, 0, 255); rgb = np.dstack([g * 1.0, g * .92, g * .76]).astype(np.uint8)       # warm sepia
    out = Image.fromarray(rgb); dx, dy = int(rnd.integers(-3, 4)), int(rnd.integers(-4, 5)); out = ImageChops.offset(out, dx, dy)
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).rounded_rectangle([W * .03, H * .02, W * .97, H * .98], radius=int(W * .09), fill=255)
    return Image.composite(out, Image.new('RGB', (W, H), (8, 6, 4)), m)

def lowbatt(im, f, k):
    W, H = im.size; b = 1 + int(40 * k ** 1.6)
    if b > 1: im = im.resize((max(1, W // b), max(1, H // b)), Image.BILINEAR).resize((W, H), Image.NEAREST)
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(1 - .85 * k)).enhance(1 - .3 * k)
    d = ImageDraw.Draw(im); x0, y0, w, h = W * .7, H * .05, W * .22, H * .055
    if not (k > .7 and (f // 4) % 2):                                              # the battery blinks when nearly empty
        d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=10, outline=(255, 255, 255), width=7); d.rectangle([x0 + w, y0 + h * .3, x0 + w + 12, y0 + h * .7], fill=(255, 255, 255))
        fw = (w - 22) * max(.06, 1 - k); col = (60, 220, 90) if k < .45 else ((250, 200, 40) if k < .7 else (240, 50, 50))
        d.rounded_rectangle([x0 + 11, y0 + 11, x0 + 11 + fw, y0 + h - 11], radius=5, fill=col)
    return im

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
    if n in amt or n in jel or n in iris or n in pause or n in oldt or n in lowb:
        im = paused(IN, n, *pause[n]) if n in pause else Image.open(src).convert('RGB')
        if n in oldt: im = oldtoon(im, n)
        if n in lowb: im = lowbatt(im, n, lowb[n])
        if n in jel: im = jelly(im, jel[n])
        if n in amt: im = whip(im, *amt[n])
        if n in iris: im = irisout(im, *iris[n])
        im.save(dst, quality=94); done += 1
    else: os.link(src, dst)
print('whipped', done, 'frames at', len(amt) // 6, 'cuts')
