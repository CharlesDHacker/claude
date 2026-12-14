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
        c.shape(tube([(cx + dx * s, cy - .05 * s), (cx + dx * s * 1.15, cy - (.12 + hgt) * s)], .17 * s), skin, ink=.024, shade=.1)
    c.shape(tube([(cx - .3 * s, cy + .12 * s), (cx - .52 * s, cy - .12 * s)], .17 * s), skin, ink=.024, shade=.1)
    c.shape(ell(cx, cy + .1 * s, .4 * s, .33 * s), skin, ink=.024, shade=.12)
    for dx in (-.14, 0, .14): c.put(ell(cx + dx * s, cy + .04 * s, .03 * s, .03 * s), (70, 80, 120))
    c.line([(cx - .16 * s, cy + .2 * s), (cx, cy + .13 * s), (cx + .16 * s, cy + .2 * s)], .028 * s, (70, 80, 120))


def blob(cx, cy, rx, ry, seed):
    """An irregular blotch (the hat's spots): a slightly wobbly ellipse."""
    pts = []
    for i in range(40):
        t = i / 40 * 2 * math.pi; w = 1 + .07 * math.sin(3 * t + seed) + .04 * math.sin(5 * t + seed * 2.3); pts.append((cx + math.cos(t) * rx * w, cy + math.sin(t) * ry * w))
    return poly(pts, .015)
def brush(pts, wmax, wmin=.012):
    """A brush stroke: fat in the middle, tapering to a point at both ends (their mouth and lash lines)."""
    q = spline(pts, 16); m = blank(); d = ImageDraw.Draw(m); n = len(q)
    for i in range(n - 1):
        for s_ in range(9):
            u = (i + s_ / 8) / (n - 1); w = wmin + (wmax - wmin) * math.sin(math.pi * min(1, max(0, u))) ** .7
            x = q[i][0] + (q[i + 1][0] - q[i][0]) * s_ / 8; y = q[i][1] + (q[i + 1][1] - q[i][1]) * s_ / 8; px, py = P(x, y); r = w / 2 * K; d.ellipse([px - r, py - r, px + r, py + r], fill=255)
    return arr(m)
def eye3(c, cx, cy, sx):
    """Their eye, from the zoomed frame: a bold black wing (thick in the middle, rising to the outer corner, three flicks),
    a grey iris hanging under it with a dark pupil, only a sliver of white, and a short soft arc beneath."""
    wh = ell(cx + sx * .02, cy + .03, .23, .075, -sx * .12); c.put(wh, (206, 210, 226))
    iris = ell(cx + sx * .03, cy + .025, .105, .1); c.put(iris * grow(wh, .03), (120, 126, 148)); c.put(ell(cx + sx * .03, cy + .03, .055, .058), (26, 24, 40)); c.put(ell(cx + sx * .03 - .045, cy - .005, .022, .022), (236, 238, 250))
    wing = poly([(cx - sx * .3, cy + .03), (cx - sx * .2, cy - .06), (cx + sx * .02, cy - .105), (cx + sx * .26, cy - .11), (cx + sx * .4, cy - .07),
                 (cx + sx * .28, cy - .02), (cx + sx * .05, cy - .005), (cx - sx * .16, cy + .03)], .014)
    c.put(wing, INK)
    for (ax, ay, bx, by, w) in ((.36, -.085, .47, -.15, .034), (.28, -.095, .37, -.19, .03), (.18, -.09, .24, -.185, .026)): c.line([(cx + sx * ax, cy + ay), (cx + sx * bx, cy + by)], w, INK, .01)
    c.put(brush([(cx - sx * .2, cy + .15), (cx + sx * .02, cy + .19), (cx + sx * .24, cy + .14)], .024), (170, 112, 108))


def surgeon(part='body'):
    """The surgeon with the spotted fur hat as a FLAT card in the creator's drawing, corrected against zoomed crops of their
    frame (docs/ref/op10/creator_living_world.mp4 at 18.4 s; 1 unit = the face's half-width, about 210 px at 1080 wide).
    Their look: THIN ink (about .022 units), soft gradients instead of hard shadow shapes, deep colours, a brush-drawn face.
    His sword is a 3D model in the scene (not painted here); the fist that holds it is its own card ('fist'), behind the sword."""
    c = Card(); SKIN = (242, 206, 164); NAVY, NAVY2, TRIM = (26, 38, 108), (14, 20, 64), (128, 150, 236); YEL = (238, 180, 16); BLK = (22, 20, 36)
    WHITE = (244, 244, 252); T = .024                                                    # their line weight
    DY[0] = -.26
    if part == 'fist':
        c.shape(ell(-1.2, 3.38, .37, .33), SKIN, ink=T, shade=.14, light=(.5, -.8))
        c.shape(ell(-.98, 3.2, .13, .11, -.5), SKIN, ink=T, shade=.1)
        for k in range(3): c.line([(-1.4 + k * .15, 3.28), (-1.38 + k * .15, 3.5)], .016, (150, 112, 100))
        DY[0] = 0.0; return c
    # the back of the coat and the legs
    c.shape(poly([(-1.25, 1.5), (1.25, 1.5), (1.5, 5.6), (-1.5, 5.6)], .08), NAVY2, ink=T, shade=0)
    for sx in (-1, 1): c.shape(poly([(sx * .14, 3.8), (sx * .62, 3.8), (sx * .6, 5.6), (sx * .2, 5.6)], .04), (232, 198, 150), ink=T, shade=.16, light=(.8, -.4))
    # torso: black turtleneck and shorts, yellow top with the grinning roundel
    c.shape(poly([(-.64, .75), (.64, .75), (.64, 3.95), (-.64, 3.95)], .1), BLK, ink=T, shade=0)
    c.shape(poly([(-.5, 1.95), (.5, 1.95), (.5, 3.67), (-.5, 3.67)], .03), YEL, ink=0, shade=.16, light=(.5, -.8))
    c.line([(-.4, 1.2), (0, 1.42), (.4, 1.2)], .014, (110, 106, 134))
    lx, ly = 0.02, 2.3
    for a in (0.55, 2.59, 3.69, 5.73): c.line([(lx, ly), (lx + math.cos(a) * .46, ly + math.sin(a) * .46)], .045, BLK); c.put(ell(lx + math.cos(a) * .48, ly + math.sin(a) * .48, .05, .05), BLK)
    c.put(ell(lx, ly, .27, .27), BLK); c.put(ell(lx, ly, .225, .225), YEL); c.put(ell(lx, ly, .2, .2), BLK); c.put(ell(lx, ly, .175, .175), YEL)
    for sx in (-1, 1): c.put(ell(lx + sx * .065, ly - .05, .024, .034), BLK)
    c.put(brush([(lx - .1, ly + .03), (lx, ly + .1), (lx + .1, ly + .03)], .034, .02), BLK)
    # the coat: two round-shouldered panels hanging open, deep navy, darker toward the hem, a thin light trim down the opening
    for sx in (-1, 1):
        pan = poly([(sx * .5, 1.2), (sx * 1.0, 1.12), (sx * 1.34, 1.6), (sx * 1.52, 5.6), (sx * .64, 5.6), (sx * .5, 2.6)], .1)
        c.shape(pan, NAVY, ink=T, shade=.3, light=(.2 * sx, -1.0))
        c.line([(sx * .53, 1.7), (sx * .52, 2.8), (sx * .66, 5.55)], .02, TRIM); c.line([(sx * .95, 2.4), (sx * 1.0, 4.0), (sx * 1.05, 5.5)], .014, NAVY2)
    for sx in (-1, 1):                                                                   # the turned collar: jagged, with their light edge along the top
        col = poly([(sx * .3, .86), (sx * 1.22, 1.06), (sx * 1.3, 1.46), (sx * 1.04, 1.32), (sx * .94, 1.66), (sx * .74, 1.44), (sx * .6, 1.92), (sx * .42, 1.5)], .01)
        c.shape(col, (34, 48, 128), ink=T, shade=.2, cel=(0, .035, (150, 172, 240)))
    # the raised arm (screen right): a sleeve tube with a soft light along its upper edge
    c.shape(tube([(1.22, 1.32), (1.52, .5), (1.8, -.36)], .56, .48), NAVY, ink=T, shade=.3, light=(-.7, -.5), cel=(.022, .01, (70, 92, 190)))
    DY[0] = 0.0
    # hair: a thick dark mass round the face; face: a wide round jaw, the faintest shade toward the lower left
    c.shape(squircle(0, -.06, 1.17, 1.04, 2.4), (20, 18, 34), ink=T, shade=0)
    c.shape(squircle(0, 0, .98, .97, 2.5), SKIN, ink=.018, shade=.1, light=(.6, -.7))
    c.put(poly([(-.07, .82), (.07, .82), (.035, .97), (-.035, .97)], .01), BLK)           # the small goatee on the chin line
    c.put(brush([(-.1, .56), (.02, .64), (.16, .61), (.3, .47)], .066), INK)               # the smirk: one brush stroke
    eye3(c, -.44, .14, -1); eye3(c, .44, .14, 1)
    # the hat: a wide mushroom dome, soft lavender toward the lower left, big dark blotches
    dome = poly([(-1.3, -.42), (-1.43, -.95), (-1.3, -1.45), (-.86, -1.85), (-.2, -2.02), (.46, -2.0), (1.02, -1.76), (1.37, -1.3), (1.43, -.85), (1.3, -.42)], .16)
    c.shape(dome, WHITE, ink=.028, shade=.34, light=(.55, -.85))
    for k, (bx, by, rx, ry) in enumerate(((-.42, -1.8, .2, .11), (.24, -1.82, .2, .1), (-.82, -1.42, .23, .16), (-.2, -1.44, .26, .17), (.44, -1.42, .25, .16),
                                         (-1.06, -1.0, .21, .16), (-.48, -1.0, .27, .17), (.12, -1.0, .27, .17), (.74, -1.0, .24, .17))):
        b = blob(bx, by, rx, ry, k * 1.7) * dome; c.put(b, (24, 18, 30)); c.put(brush([(bx + rx * .35, by - ry * .5), (bx + rx * .6, by - ry * .1)], .02, .006) * b, (120, 112, 140))
    # a scalloped black fringe under the fur, then the rope of fur beads sagging across the brow
    for i in range(9): c.put(ell(-.84 + i * .21, -.25, .12, .08), (20, 18, 34))
    n = 12
    for i in range(n):
        u = i / (n - 1); bx = -1.33 + u * 2.5; by = -.54 + .16 * math.sin(u * math.pi); rr = .17 + .02 * math.sin(i * 2.3)
        c.shape(ell(bx, by, rr, rr * 1.2, .35), WHITE, ink=T, shade=.22, light=(.3, -.9))
        c.put(brush([(bx + .02, by - rr * 1.05), (bx + rr * .85, by + .02), (bx + .04, by + rr * 1.1)], .05, .008), INK)      # the crescent on each bead
        c.put(brush([(bx - rr * .5, by + rr * .2), (bx - rr * .1, by + rr * .55)], .014, .006), (150, 150, 180))
    c.shape(ell(1.4, -.62, .24, .23), WHITE, ink=T, shade=.3, light=(.4, -.8))
    for sx in (-1, 1):                                                                   # two gold rings in each ear
        for k in (0, 1):
            cx_, cy_ = sx * 1.16 + sx * .02 * k, .16 + .15 * k; c.put(grow(ell(cx_, cy_, .085, .085), .018), INK); c.put(ell(cx_, cy_, .085, .085), (240, 186, 36)); c.put(ell(cx_, cy_, .045, .045), (20, 18, 34))
    DY[0] = -.26
    # the hanging arm (screen left): a big round shoulder forward of the coat, a light edge along its outside
    c.shape(tube([(-1.3, 1.42), (-1.74, 2.3), (-1.34, 3.12)], .64, .52), NAVY, ink=T, shade=.3, light=(.6, -.6), cel=(.022, .012, (70, 92, 190)))
    hand_open(c, 1.9, -.84, .84, (238, 232, 236))
    DY[0] = 0.0; return c


LOOKS = {'surgeon': surgeon, 'surgeon_fist': lambda: surgeon('fist')}
if __name__ == '__main__':
    LOOKS[sys.argv[1]]().save(sys.argv[2])
