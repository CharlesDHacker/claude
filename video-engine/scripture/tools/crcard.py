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
X0, X1, Y0, Y1 = -2.3, 2.5, -3.0, 5.5
W, H = int((X1 - X0) * K), int((Y1 - Y0) * K)
INK = (22, 20, 45)


def P(x, y): return ((x - X0) * K, (y - Y0) * K)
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
    def shape(self, m, col, ink=.06, shade=.12, light=(-.6, -.8), clip=None):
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


def surgeon():
    """The surgeon with the spotted fur hat, in the creator's drawing (their frame: docs/ref/op10/creator_living_world.mp4 at 18.4 s)."""
    c = Card(); SKIN = (247, 214, 170); NAVY, NAVY2, TRIM = (30, 42, 112), (22, 30, 84), (116, 140, 226); YEL = (246, 192, 22); BLK = (24, 22, 38)
    top = (-.5, -.86)
    # legs and the back of the coat
    c.shape(poly([(-1.2, 1.7), (1.15, 1.7), (1.3, 5.4), (-1.38, 5.4)], .08), NAVY2, shade=.1)
    for sx in (-1, 1): c.shape(poly([(sx * .12, 3.15), (sx * .58, 3.15), (sx * .56, 5.4), (sx * .16, 5.4)], .04), SKIN, ink=.05, shade=.1, light=(-.9, -.3))
    # torso: black collar, yellow top with the grinning roundel, black shorts
    c.shape(poly([(-.66, .6), (.66, .6), (.66, 3.3), (-.66, 3.3)], .1), BLK, shade=.0)
    c.shape(poly([(-.5, 1.34), (.5, 1.34), (.5, 3.0), (-.5, 3.0)], .03), YEL, ink=.0, shade=.1)
    c.line([(-.34, 1.02), (0, 1.2), (.34, 1.02)], .022, (96, 92, 118))
    lx, ly = 0.0, 1.9
    for a in (0.5, 2.64, 3.64, 5.78): c.line([(lx, ly), (lx + math.cos(a) * .44, ly + math.sin(a) * .44)], .07, BLK); c.put(ell(lx + math.cos(a) * .46, ly + math.sin(a) * .46, .06, .06), BLK)
    c.put(ell(lx, ly, .27, .27), BLK); c.put(ell(lx, ly, .2, .2), YEL)
    for sx in (-1, 1): c.put(ell(lx + sx * .075, ly - .05, .028, .04), BLK)
    c.line([(lx - .11, ly + .03), (lx - .05, ly + .1), (lx + .05, ly + .1), (lx + .11, ly + .03)], .03, BLK)
    # the long coat: two round-shouldered front panels, a lighter trim line down the opening, a turned collar, a lit outer edge
    for sx in (-1, 1):
        c.shape(poly([(sx * .5, .95), (sx * 1.0, .92), (sx * 1.28, 1.5), (sx * 1.36, 5.4), (sx * .56, 5.4), (sx * .48, 2.2)], .1), NAVY, shade=.16)
        c.line([(sx * .53, 1.4), (sx * .5, 2.4), (sx * .58, 5.35)], .034, TRIM)
        c.line([(sx * .9, 2.2), (sx * .95, 3.6), (sx * .98, 5.3)], .022, NAVY2)
        c.shape(poly([(sx * .42, .7), (sx * 1.08, .96), (sx * .86, 1.66), (sx * .5, 1.36)], .05), (40, 56, 140), ink=.045, shade=.1)
    c.line([(-1.36, 1.9), (-1.42, 3.6), (-1.44, 5.3)], .03, TRIM)
    # the raised arm (screen right): a thick sleeve tube up to an open hand
    c.shape(tube([(.98, 1.3), (1.26, .4), (1.52, -.5)], .56, .5), NAVY, ink=.06, shade=.16)
    c.line([(1.02, .9), (1.2, .3), (1.36, -.3)], .028, NAVY2)
    # hair framing the face, then the head: a wide rounded square
    c.shape(squircle(0, -.02, 1.17, .88, 3.6), (20, 18, 34), ink=.05, shade=0)
    c.shape(squircle(0, .02, 1.03, .8, 3.4), SKIN, ink=.045, shade=.07)
    c.put(poly([(-.17, .58), (.17, .58), (.03, .8), (-.03, .8)], .012), BLK)                                  # goatee
    c.line([(-.2, .36), (-.06, .44), (.1, .42), (.26, .3)], .045, INK, .032)                                  # the smirk: one smooth curve
    eye(c, -.47, -.02, 1.0, -1); eye(c, .47, -.05, 1.0, 1)
    # the hat: a wide flattened white dome with dark blotches, and a rope of fur beads round the brow
    dome = poly([(-1.22, -.4), (-1.26, -1.0), (-1.0, -1.5), (-.45, -1.72), (.35, -1.72), (.95, -1.48), (1.2, -1.0), (1.18, -.42)], .16)
    c.shape(dome, (238, 238, 248), ink=.065, shade=.24, light=(-.3, -1.0))
    for (bx, by, rx, ry, rot) in ((-.62, -1.3, .14, .1, .3), (-.1, -1.42, .18, .1, 0), (.46, -1.4, .16, .1, -.2), (-.9, -.92, .17, .12, .2), (-.36, -.98, .21, .13, .1),
                                  (.2, -1.02, .21, .13, -.05), (.74, -1.0, .18, .12, -.2), (-.62, -.62, .18, .1, 0), (-.05, -.64, .21, .11, 0), (.52, -.66, .2, .11, 0), (1.0, -.7, .1, .1, 0)):
        c.put(ell(bx, by, rx, ry, rot) * dome, (32, 26, 40)); c.put(ell(bx - rx * .3, by - ry * .35, rx * .3, ry * .2, rot) * dome, (74, 66, 90))
    n = 11
    for i in range(n):
        u = i / (n - 1); bx = -1.2 + u * 2.14; by = -.38 + .08 * math.sin(u * math.pi) - .05 * u
        c.shape(ell(bx, by, .15, .17, .25), (242, 242, 250), ink=.045, shade=.26, light=(-.3, -1.0))
        c.line([(bx - .07, by - .1), (bx + .02, by), (bx + .05, by + .12)], .028, INK, .012)
    c.shape(ell(1.16, -.5, .22, .21), (242, 242, 250), ink=.05, shade=.26, light=(-.3, -1.0))
    for sx, ex, ey in ((-1, -1.1, .1), (1, 1.06, .06)):                                                       # two gold rings in each ear
        for k in (0, 1):
            ring = ell(ex + sx * .02 * k, ey + .14 * k, .08, .08); c.put(grow(ring, .028), INK); c.put(ring, (242, 190, 40)); c.put(ell(ex + sx * .02 * k, ey + .14 * k, .036, .036), (20, 18, 34))
    # the sword: a long black scabbard with white crosses, gold guard, fur tuft, wrapped hilt
    sx_ = lambda y: -1.42 + (y + 1.17) * .095
    c.shape(tube([(sx_(-2.85), -2.85), (sx_(-1.2), -1.2)], .13), (232, 232, 240), ink=.04, shade=.1)
    for k in range(9): y = -2.75 + k * .17; c.line([(sx_(y) - .06, y), (sx_(y) + .06, y + .09)], .035, BLK)
    c.shape(tube([(sx_(-1.0), -1.0), (sx_(5.4), 5.4)], .16), (26, 24, 40), ink=.035, shade=0)
    for k in range(8):
        y = -.2 + k * .74; x = sx_(y)
        for a in (.78, -.78): c.line([(x - math.cos(a) * .045, y - math.sin(a) * .045), (x + math.cos(a) * .045, y + math.sin(a) * .045)], .02, (240, 240, 250))
    c.shape(tube([(-1.84, -1.2), (-1.04, -1.14)], .1), (240, 190, 40), ink=.04, shade=.15); c.shape(ell(sx_(-1.17), -1.17, .11, .1), (250, 214, 90), ink=.035, shade=.1)
    c.shape(poly([(-1.72, -.84), (-1.58, -.96), (-1.36, -.9), (-1.2, -.97), (-1.14, -.78), (-1.26, -.66), (-1.5, -.7), (-1.66, -.66)], .05), (242, 242, 250), ink=.045, shade=.22)
    # the hanging arm (screen left): a round shoulder bulging out, and its fist round the scabbard
    c.shape(tube([(-1.12, 1.32), (-1.42, 2.1), (-1.2, 2.9)], .64, .52), NAVY, ink=.06, shade=.18)
    c.line([(-1.62, 1.75), (-1.68, 2.2), (-1.56, 2.7)], .028, TRIM)
    c.shape(ell(-1.08, 3.05, .3, .27), SKIN, ink=.05, shade=.1)
    for k in range(3): c.line([(-1.24 + k * .13, 2.9), (-1.22 + k * .13, 3.08)], .022, (130, 100, 92))
    hand_open(c, 1.62, -.86, .82, (244, 234, 228))
    return c


LOOKS = {'surgeon': surgeon}
if __name__ == '__main__':
    LOOKS[sys.argv[1]]().save(sys.argv[2])
