#!/usr/bin/env python3
"""Creator-style character cards: a painter matched to the anime-explainer creator's own frames
(docs/ref/op10/creator_living_world.mp4, docs/ref/op09/creator_making/creator_video.mp4), not to the Rick notes.

What their characters look like, measured on close-ups:
  - a big wide rounded-square head (about as wide as the body), flat skin with only a whisper of shading;
  - ONE thick dark-navy ink line round every shape (about 0.06 of the head half-width), no sticker border, no gold rim;
  - drawn faces: almond eyes under a heavy lash line with flicked lashes, grey irises, a lower-lid line, a small smirk;
  - clothes as flat colour planes with a lighter trim line on edges, a darker underside, logos and collars;
  - thick coloured sleeve tubes (about a quarter of the head wide) with their own ink, and mitten hands with four fingers;
  - hats and hair as chunky shapes with soft grey-blue shading and bead / spot details.
Units: head half-width = 1, origin = head centre, y down. Output: PNG with alpha, cropped, plus a small json.
Usage: python3 tools/crcard.py surgeon OUT.png
"""
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

R = 300; SS = 2; K = R * SS                       # px per unit on the working canvas
X0, X1, Y0, Y1 = -2.7, 2.7, -2.4, 5.6
W, H = int((X1 - X0) * K), int((Y1 - Y0) * K)
INK = (22, 20, 45)


DY = [0.0]                                          # a vertical shift for the parts being painted (the body tucks up under the head)
def P(x, y): return ((x - X0) * K, (y + DY[0] - Y0) * K)
def blank(): return Image.new('L', (W, H), 0)
def arr(m): return np.asarray(m, dtype=np.float32) / 255
def poly(pts, smooth=0.0):
    m = blank(); ImageDraw.Draw(m).polygon([P(*p) for p in pts], fill=255); a = arr(m)
    if smooth: a = (ndi.gaussian_filter(a, smooth * K) > .5).astype(np.float32)        # rounds every corner
    return a
def ell(cx, cy, rx, ry, rot=0.0):
    n = 72; pts = [(cx + math.cos(t) * rx * math.cos(rot) - math.sin(t) * ry * math.sin(rot), cy + math.cos(t) * rx * math.sin(rot) + math.sin(t) * ry * math.cos(rot)) for t in [i / n * 2 * math.pi for i in range(n)]]
    return poly(pts)
def squircle(cx, cy, rx, ry, n=3.2):
    pts = []
    for i in range(120):
        t = i / 120 * 2 * math.pi; c, s = math.cos(t), math.sin(t)
        pts.append((cx + rx * abs(c) ** (2 / n) * (1 if c >= 0 else -1), cy + ry * abs(s) ** (2 / n) * (1 if s >= 0 else -1)))
    return poly(pts)
def spline(pts, n=14):
    """Catmull-Rom through the points: every drawn line is a curve, never a zig-zag."""
    if len(pts) < 3: return pts
    q = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(n):
            t = k / n; out.append(tuple(.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]
def tube(pts, w, w1=None):
    """A thick line with round ends (a sleeve, a leg, a blade); w1 tapers the far end."""
    pts = spline(pts); m = blank(); d = ImageDraw.Draw(m); L = [0.0]
    for i in range(len(pts) - 1): L.append(L[-1] + math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]))
    tot = L[-1] or 1e-6; wmin = min(w, w1 if w1 is not None else w)
    for i in range(len(pts) - 1):
        (xa, ya), (xb, yb) = pts[i], pts[i + 1]; steps = max(1, int((L[i + 1] - L[i]) / (wmin * .2)) + 1)
        for s in range(steps + 1):
            u = (L[i] + (L[i + 1] - L[i]) * s / steps) / tot; ww = w + ((w1 if w1 is not None else w) - w) * u; x = xa + (xb - xa) * s / steps; y = ya + (yb - ya) * s / steps
            px, py = P(x, y); r = ww / 2 * K; d.ellipse([px - r, py - r, px + r, py + r], fill=255)
    return arr(m)
def grow(a, r):
    if r <= 0: return a
    ys, xs = np.where(a > .5)
    if not len(ys): return a
    pad = int(r * K) + 4; y0, y1, x0, x1 = max(0, ys.min() - pad), min(H, ys.max() + pad), max(0, xs.min() - pad), min(W, xs.max() + pad)
    sub = a[y0:y1, x0:x1] > .5; d = ndi.distance_transform_edt(~sub); out = np.zeros_like(a); out[y0:y1, x0:x1] = (d <= r * K); return out


class Card:
    def __init__(self): self.rgb = np.zeros((H, W, 3), np.float32); self.a = np.zeros((H, W), np.float32)
    def put(self, m, col):
        ys, xs = np.where(m > 0)
        if not len(ys): return
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        c = np.array(col, np.float32) / 255 if not isinstance(col, np.ndarray) else col[y0:y1, x0:x1]
        m3 = m[y0:y1, x0:x1, None]; self.rgb[y0:y1, x0:x1] = self.rgb[y0:y1, x0:x1] * (1 - m3) + (c if c.ndim == 3 else c[None, None, :]) * m3
        self.a[y0:y1, x0:x1] = np.maximum(self.a[y0:y1, x0:x1], m[y0:y1, x0:x1])
    def shape(self, m, col, ink=.06, shade=.12, light=(-.6, -.8), clip=None, cel=None):
        """Their recipe for one shape: an ink line all round, a flat fill, the faintest light-to-dark drift across it."""
        if clip is not None: m = m * clip
        if ink: self.put(grow(m, ink) if clip is None else grow(m, ink) * grow(clip, ink), INK)
        c = np.array(col, np.float32) / 255; ys, xs = np.where(m > .5)
        if not len(ys): return
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        fill = np.zeros((H, W, 3), np.float32); sub = np.zeros((y1 - y0, x1 - x0, 3), np.float32) + c
        if shade:
            cy, cx = ys.mean(), xs.mean(); hh, ww = max(1, y1 - y0), max(1, x1 - x0)
            yy, xx = np.mgrid[y0:y1, x0:x1]; g = ((xx - cx) / ww * light[0] + (yy - cy) / hh * light[1]) * 2    # + toward the light
            g = np.clip(g, -1, 1)[..., None]; cool = np.array([.88, .92, 1.08], np.float32)
            sub = np.where(g > 0, sub * (1 + shade * .6 * g), sub * (1 + shade * g) * (1 + (cool - 1) * (-g)))
        fill[y0:y1, x0:x1] = np.clip(sub, 0, 1); self.put(m, fill)
        if cel:                                              # their shading: one flat darker tone with a hard edge, on the side away from the light
            dx, dy, sc = cel; sh = m * (1 - np.roll(np.roll(m, int(dx * K), axis=1), int(dy * K), axis=0)); self.put(sh, sc)
    def line(self, pts, w, col=INK, w1=None): self.put(tube(pts, w, w1), col)
    def save(self, path):
        rgba = np.dstack([np.clip(self.rgb, 0, 1), self.a]); im = Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').resize((W // SS, H // SS), Image.LANCZOS)
        bb = im.getbbox(); im.crop(bb).save(path)
        json.dump(dict(R=R, head=[(0 - X0) * R - bb[0], (0 - Y0) * R - bb[1]], w=bb[2] - bb[0], h=bb[3] - bb[1]), open(path[:-4] + '.json', 'w'))
        print(path, bb[2] - bb[0], bb[3] - bb[1])


def eye(c, cx, cy, s=1.0, flip=1):
    """Their eye: a low sleepy almond. A heavy, nearly flat upper lash line that droops at the outer corner and flicks out,
    a big dark grey iris half hidden under it, a thin lower lid and a tired line beneath."""
    w, h = .27 * s, .1 * s
    white = poly([(cx - w * 1.0, cy + .01), (cx - w * .5, cy - h * .75), (cx + w * .4, cy - h * .8), (cx + w * 1.0, cy - h * .1), (cx + w * .5, cy + h * .8), (cx - w * .4, cy + h * .85)] if flip > 0 else
                 [(cx + w * 1.0, cy + .01), (cx + w * .5, cy - h * .75), (cx - w * .4, cy - h * .8), (cx - w * 1.0, cy - h * .1), (cx - w * .5, cy + h * .8), (cx + w * .4, cy + h * .85)], .03)
    c.put(white, (236, 236, 246))
    c.put(ell(cx + .03 * flip, cy - .03, h * 1.35, h * 1.35) * white, (70, 74, 100)); c.put(ell(cx + .03 * flip, cy - .02, h * .75, h * .75) * white, (24, 22, 38))
    c.line([(cx - w * flip * 1.08, cy + .04), (cx - w * flip * .45, cy - h * .78), (cx + w * flip * .45, cy - h * .86), (cx + w * flip * 1.12, cy - h * .12)], .085, INK, .06)   # heavy upper lid
    c.line([(cx + w * flip * 1.05, cy - h * .2), (cx + w * flip * 1.3, cy - h * .7), (cx + w * flip * 1.5, cy - h * 1.6)], .05, INK, .012)                               # lash flick
    c.line([(cx + w * flip * .8, cy - h * .7), (cx + w * flip * 1.05, cy - h * 1.9)], .04, INK, .01)
    c.line([(cx - w * flip * .75, cy + h * .9), (cx, cy + h * 1.1), (cx + w * flip * .9, cy + h * .55)], .028, INK, .018)                                               # lower lid
    c.line([(cx - w * flip * .7, cy + h * 2.0), (cx, cy + h * 2.3), (cx + w * flip * .6, cy + h * 2.05)], .022, (176, 126, 112), .012)                                   # tired line


def hand_open(c, cx, cy, s=1.0, skin=(247, 214, 170)):
    """Mitten palm with four round fingers standing up and a thumb."""
    for k, (dx, hgt) in enumerate(((-.3, .34), (-.1, .43), (.1, .42), (.3, .33))):
        c.shape(tube([(cx + dx * s, cy - .05 * s), (cx + dx * s * 1.15, cy - (.12 + hgt) * s)], .17 * s), skin, ink=.045, shade=.06)
    c.shape(tube([(cx - .3 * s, cy + .12 * s), (cx - .52 * s, cy - .12 * s)], .17 * s), skin, ink=.045, shade=.06)
    c.shape(ell(cx, cy + .1 * s, .4 * s, .33 * s), skin, ink=.045, shade=.08)
    for dx in (-.14, 0, .14): c.put(ell(cx + dx * s, cy + .04 * s, .03 * s, .03 * s), (70, 80, 120))
    c.line([(cx - .16 * s, cy + .2 * s), (cx, cy + .13 * s), (cx + .16 * s, cy + .2 * s)], .028 * s, (70, 80, 120))


def blob(cx, cy, rx, ry, seed):
    """An irregular blotch (the hat's spots): a wobbly ellipse."""
    pts = []
    for i in range(40):
        t = i / 40 * 2 * math.pi; w = 1 + .07 * math.sin(3 * t + seed) + .04 * math.sin(5 * t + seed * 2.3); pts.append((cx + math.cos(t) * rx * w, cy + math.sin(t) * ry * w))
    return poly(pts, .015)
def eye2(c, cx, cy, sx):
    """Their eye, measured on a close-up: a heavy, nearly flat lash line with three flicks at the outer corner, a grey iris
    half hidden under it with a dark pupil and a glint, a faint lower lid, and a purple arc under the eye."""
    wh = poly([(cx - sx * .3, cy + .03), (cx - sx * .13, cy - .04), (cx + sx * .15, cy - .045), (cx + sx * .32, cy + .005), (cx + sx * .13, cy + .07), (cx - sx * .13, cy + .072)], .012)
    c.put(wh, (226, 228, 238)); ix = cx + sx * .02
    c.put(ell(ix, cy + .005, .118, .124) * wh, (118, 124, 142)); c.put(ell(ix, cy + .005, .062, .066) * wh, (26, 24, 40)); c.put(ell(ix - .06, cy - .05, .03, .03) * wh, (250, 250, 255))
    c.line([(cx - sx * .33, cy + .04), (cx - sx * .15, cy - .06), (cx + sx * .13, cy - .078), (cx + sx * .34, cy - .005)], .066, INK, .058)
    for (ax, ay, bx, by, w) in ((.33, -.01, .44, -.085, .034), (.26, -.05, .36, -.145, .03), (.17, -.072, .24, -.165, .028)): c.line([(cx + sx * ax, cy + ay), (cx + sx * bx, cy + by)], w, INK, .012)
    c.line([(cx - sx * .24, cy + .095), (cx, cy + .118), (cx + sx * .24, cy + .085)], .018, (40, 30, 60), .012)
    c.line([(cx - sx * .28, cy + .19), (cx - sx * .02, cy + .25), (cx + sx * .26, cy + .19)], .024, (122, 72, 122), .014)


def surgeon(part='body'):
    """The surgeon with the spotted fur hat as a FLAT card in the creator's drawing, measured on their frame
    (docs/ref/op10/creator_living_world.mp4 at 18.4 s; 1 unit = the face's half-width). His sword is a 3D model in the
    scene, so it is not painted here; the fist that grips it is its own small card ('fist') that sits in front of the sword."""
    c = Card(); SKIN, SKIN_S = (247, 214, 170), (214, 170, 140); NAVY, NAVY2, TRIM = (30, 44, 118), (19, 26, 76), (120, 146, 232); YEL = (246, 192, 22); BLK = (24, 22, 38)
    WHITE, LAV = (242, 242, 250), (184, 186, 222)
    DY[0] = -.26
    if part == 'fist':
        c.shape(ell(-1.2, 3.35, .31, .29), SKIN, ink=.055, shade=0, cel=(-.07, -.05, SKIN_S))
        for k in range(3): c.line([(-1.34 + k * .13, 3.2), (-1.32 + k * .13, 3.4)], .022, (130, 100, 92))
        DY[0] = 0.0; return c
    # the back of the coat and the legs
    c.shape(poly([(-1.25, 1.5), (1.25, 1.5), (1.5, 5.6), (-1.5, 5.6)], .08), NAVY2, shade=0)
    for sx in (-1, 1): c.shape(poly([(sx * .13, 3.8), (sx * .6, 3.8), (sx * .58, 5.6), (sx * .17, 5.6)], .04), SKIN, ink=.05, shade=0, cel=(.1, 0, SKIN_S))
    # torso: black collar and shorts, yellow top with the grinning roundel
    c.shape(poly([(-.64, .75), (.64, .75), (.64, 3.95), (-.64, 3.95)], .1), BLK, shade=0)
    c.shape(poly([(-.49, 1.95), (.49, 1.95), (.49, 3.67), (-.49, 3.67)], .03), YEL, ink=0, shade=0, cel=(.12, 0, (214, 150, 16)))
    c.line([(-.36, 1.25), (0, 1.45), (.36, 1.25)], .02, (96, 92, 118))
    lx, ly = 0.0, 2.3
    for a in (0.5, 2.64, 3.64, 5.78): c.line([(lx, ly), (lx + math.cos(a) * .43, ly + math.sin(a) * .43)], .07, BLK); c.put(ell(lx + math.cos(a) * .45, ly + math.sin(a) * .45, .06, .06), BLK)
    c.put(ell(lx, ly, .27, .27), BLK); c.put(ell(lx, ly, .2, .2), YEL)
    for sx in (-1, 1): c.put(ell(lx + sx * .075, ly - .05, .028, .04), BLK)
    c.line([(lx - .11, ly + .03), (lx - .05, ly + .1), (lx + .05, ly + .1), (lx + .11, ly + .03)], .03, BLK)
    # the coat: two round-shouldered panels hanging open, darker toward the outside, a light trim down the opening
    for sx in (-1, 1):
        pan = poly([(sx * .5, 1.2), (sx * 1.0, 1.12), (sx * 1.34, 1.6), (sx * 1.52, 5.6), (sx * .64, 5.6), (sx * .5, 2.6)], .1)
        c.shape(pan, NAVY, ink=.055, shade=0, cel=(-sx * .16, 0, NAVY2))
        c.line([(sx * .54, 1.7), (sx * .52, 2.8), (sx * .66, 5.55)], .034, TRIM); c.line([(sx * .95, 2.6), (sx * 1.02, 4.0), (sx * 1.08, 5.5)], .02, NAVY2)
    c.line([(-1.5, 2.6), (-1.56, 4.0), (-1.58, 5.5)], .03, TRIM)
    for sx in (-1, 1):                                                                                       # the turned collar with its jagged edge
        c.shape(poly([(sx * .34, .88), (sx * 1.18, 1.08), (sx * 1.24, 1.42), (sx * 1.02, 1.3), (sx * .92, 1.62), (sx * .74, 1.42), (sx * .62, 1.86), (sx * .44, 1.5)], .012),
                (44, 62, 150), ink=.05, shade=0, cel=(-sx * .08, -.04, (30, 44, 118)))
    # the raised arm (screen right), a thick sleeve
    arm = tube([(1.22, 1.32), (1.52, .5), (1.8, -.36)], .58, .5)
    c.shape(arm, NAVY, ink=.055, shade=0, cel=(.12, -.03, NAVY2)); c.line([(1.2, .7), (1.38, .1), (1.56, -.42)], .028, TRIM)
    DY[0] = 0.0
    # hair, then the face: a round ball, shadowed down the screen-left side
    c.shape(ell(0, -.04, 1.13, 1.05), (22, 20, 38), ink=.045, shade=0)
    c.shape(ell(0, -.02, .97, 1.0), SKIN, ink=.035, shade=0, cel=(.13, -.03, SKIN_S))
    c.put(poly([(-.13, .76), (.13, .76), (.05, .95), (-.05, .95)], .012), BLK)                                # goatee
    c.line([(-.17, .46), (-.04, .52), (.1, .5), (.24, .4)], .052, INK, .04)                                   # the smirk
    eye2(c, -.5, -.03, -1); eye2(c, .5, -.03, 1)
    # the hat: a wide lumpy white dome with dark blotches, and a rope of fur beads over the brow
    dome = poly([(-1.34, -.46), (-1.42, -1.05), (-1.22, -1.58), (-.72, -1.94), (0, -2.04), (.72, -1.94), (1.22, -1.58), (1.42, -1.05), (1.36, -.46)], .2)
    c.shape(dome, WHITE, ink=.065, shade=0, cel=(.1, -.16, LAV))
    for k, (bx, by, rx, ry) in enumerate(((-.32, -1.72, .19, .11), (.28, -1.72, .19, .11), (-.84, -1.34, .22, .15), (-.22, -1.36, .25, .16), (.4, -1.36, .24, .16), (.95, -1.32, .2, .15),
                                         (-1.02, -.92, .2, .14), (-.44, -.94, .26, .15), (.18, -.95, .26, .15), (.8, -.93, .23, .15), (1.24, -.9, .1, .12))):
        b = blob(bx, by, rx, ry, k * 1.7) * dome; c.put(b, (30, 24, 38)); c.put(ell(bx - rx * .35, by - ry * .4, rx * .26, ry * .18) * b, (78, 70, 96))
    n = 11
    for i in range(n):
        u = i / (n - 1); bx = -1.36 + u * 2.42; by = -.47 + .07 * math.sin(u * math.pi) - .03 * u
        c.shape(ell(bx, by, .17, .2, .3), WHITE, ink=.05, shade=0, cel=(.03, -.09, LAV)); c.line([(bx - .09, by - .1), (bx - .01, by + .02), (bx + .04, by + .15)], .03, INK, .012)
    c.shape(ell(1.33, -.52, .24, .23), WHITE, ink=.055, shade=0, cel=(.05, -.1, LAV))
    for sx in (-1, 1):                                                                                       # two gold rings in each ear
        for k in (0, 1):
            ring = ell(sx * 1.14 + sx * .02 * k, .16 + .15 * k, .082, .082); c.put(grow(ring, .028), INK); c.put(ring, (242, 190, 40)); c.put(ell(sx * 1.14 + sx * .02 * k, .16 + .15 * k, .038, .038), (20, 18, 34))
    DY[0] = -.26
    # the hanging arm (screen left): a round shoulder bulging out past the coat
    c.shape(tube([(-1.32, 1.4), (-1.74, 2.3), (-1.32, 3.12)], .62, .52), NAVY, ink=.055, shade=0, cel=(-.14, .0, NAVY2))
    c.line([(-1.96, 1.95), (-2.02, 2.35), (-1.9, 2.8)], .028, TRIM)
    hand_open(c, 1.9, -.84, .84, (246, 236, 230))
    DY[0] = 0.0; return c


LOOKS = {'surgeon': surgeon, 'surgeon_fist': lambda: surgeon('fist')}
if __name__ == '__main__':
    LOOKS[sys.argv[1]]().save(sys.argv[2])
