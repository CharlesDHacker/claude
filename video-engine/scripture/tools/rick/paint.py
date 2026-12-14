#!/usr/bin/env python3
"""Rick's clips character parts, painted from scratch (user: "create ricks clips structure/body just with sleeves pants and a
skin tone", then "Dont adjust just start from scratch"). Sources: the free skill's notes, docs/ref/rick-style-short/
characters.md section 1-2 (his measurements), and frames of the video the user sent (docs/ref/rick/).

Units: head radius = 1, origin = head centre, y DOWN. Parts (each a PNG + normal map + json, cropped):
  head   wobbly hand-drawn oval (rx 1, ry 1.04), skin radial fill lit from the upper left, one soft shade crescent, NO face
  body   the narrow bean (top y .78, 2.05 tall, half-width .62, centred at x +.08): shirt, belt, pants band at the bottom,
         two soft side shades, a black copy behind it offset (-.1, .04) so the line is thick on one side
  face_* one transparent card per expression, the same canvas as the head: black eyes hanging under a lid line, heavy wedge
         brows, a wide crescent mouth with tooth tiles
Ink is #1b1622 and brush-weighted: thin on the top-left, heavy on the bottom-right. The rig draws sleeves, pant legs,
hands and shoes live in Blender.
  python3 tools/rick/paint.py OUT_DIR NAME [shirt r,g,b] [pants r,g,b] [skin r,g,b]
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

R = 200; SS = 2; K = R * SS
INK = (27, 22, 34)


class Canvas:
    def __init__(self, x0, x1, y0, y1):
        self.x0, self.y0 = x0, y0; self.W, self.H = int((x1 - x0) * K), int((y1 - y0) * K)
        self.rgb = np.zeros((self.H, self.W, 3), np.float32); self.a = np.zeros((self.H, self.W), np.float32)
    def P(self, x, y): return ((x - self.x0) * K, (y - self.y0) * K)
    def poly(self, pts, smooth=0.0):
        m = Image.new('L', (self.W, self.H), 0); ImageDraw.Draw(m).polygon([self.P(*p) for p in pts], fill=255); a = np.asarray(m, np.float32) / 255
        if smooth: a = (ndi.gaussian_filter(a, smooth * K) > .5).astype(np.float32)
        return a
    def ell(self, cx, cy, rx, ry, rot=0.0):
        n = 80; return self.poly([(cx + math.cos(t) * rx * math.cos(rot) - math.sin(t) * ry * math.sin(rot), cy + math.cos(t) * rx * math.sin(rot) + math.sin(t) * ry * math.cos(rot)) for t in [i / n * 2 * math.pi for i in range(n)]])
    def stroke(self, pts, w0, w1=None, taper=False):
        """A brush stroke through the points; taper = thin at both ends (Rick's open strokes)."""
        q = spline(pts); m = Image.new('L', (self.W, self.H), 0); d = ImageDraw.Draw(m); n = len(q)
        for i in range(n - 1):
            ns = max(7, int(math.dist(q[i], q[i + 1]) * K / max(1.0, min(w0, w1 if w1 is not None else w0) * K * .2)) + 1)      # dense enough that the stroke never scallops
            for s in range(ns):
                u = (i + s / ns) / max(1, n - 1); w = (w0 + ((w1 if w1 is not None else w0) - w0) * u) * ((math.sin(math.pi * u) ** .6) if taper else 1)
                x = q[i][0] + (q[i + 1][0] - q[i][0]) * s / ns; y = q[i][1] + (q[i + 1][1] - q[i][1]) * s / ns; px, py = self.P(x, y); r = max(.6, w / 2 * K); d.ellipse([px - r, py - r, px + r, py + r], fill=255)
        return np.asarray(m, np.float32) / 255
    def put(self, m, col):
        c = np.array(col, np.float32) / 255; m3 = m[..., None] if m.ndim == 2 else m
        self.rgb = self.rgb * (1 - m3) + (c if c.ndim == 3 else c[None, None, :]) * m3; self.a = np.maximum(self.a, m if m.ndim == 2 else m[..., 0])
    def grow(self, m, r): return (ndi.distance_transform_edt(m < .5) <= r * K).astype(np.float32)
    def shift(self, m, dx, dy): return ndi.shift(m, (dy * K, dx * K), order=0)
    def brush_ink(self, m, base=.03, heavy=.035):
        """His brush outline: an even thin line plus extra weight pushed toward the bottom-right."""
        return np.maximum(self.grow(m, base), self.shift(self.grow(m, base), heavy * .6, heavy * .8))
    def save(self, path, R_out=R, relief=True):
        rgba = np.dstack([np.clip(self.rgb, 0, 1), np.clip(self.a, 0, 1)]); im = Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').resize((self.W // SS, self.H // SS), Image.LANCZOS)
        im.save(path + '.png')
        if relief:            # painted roundness: a normal map from the blurred silhouette (skill notes: sigma = rad/2, rad = .08 R)
            al = np.asarray(im.split()[3], np.float32) / 255; sg = max(1.0, .08 * R_out / 2); h = ndi.gaussian_filter(al, sg) * 3 * sg; gy, gx = np.gradient(h)
            n = np.dstack([-gx, gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True); Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8), 'RGB').save(path + '_n.png')
        json.dump(dict(R=R_out, x0=self.x0, y0=self.y0, w=self.W // SS, h=self.H // SS), open(path + '.json', 'w'))


def spline(pts, n=10):
    if len(pts) < 3: return [tuple(pts[0][j] + (pts[-1][j] - pts[0][j]) * k / (n * 2) for j in (0, 1)) for k in range(n * 2 + 1)]
    q = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(n):
            t = k / n; out.append(tuple(.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]
def mix(a, b, k): return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))


HEAD_WOB = [(4, .012, math.pi), (3, .02, math.pi / 2), (5, .006, .9)]          # the notes' wobble, with the squaring harmonic halved: his heads read nearly round
def head_shape(c):
    pts = []
    for i in range(180):
        a = i / 180 * 2 * math.pi; k = 1 + sum(amp * math.cos(m * a + ph) for m, amp, ph in HEAD_WOB); pts.append((math.cos(a) * k, math.sin(a) * 1.04 * k))
    return c.poly(pts)


def paint_head(out, skin, look=None):
    c = Canvas(-1.25, 1.25, -1.3, 1.3); m = head_shape(c)
    c.put(c.brush_ink(m, .032, .03), INK)
    yy, xx = np.mgrid[0:c.H, 0:c.W]; cx, cy = c.P(-.3, -.35); r = np.hypot(xx - cx, yy - cy) / (1.5 * K)          # radial fill from the upper left
    lite, deep = mix(skin, (255, 255, 255), .08), mix(skin, (150, 100, 90), .14)
    fill = np.dstack([np.full((c.H, c.W), lite[i] / 255) * (1 - np.clip(r, 0, 1)) + deep[i] / 255 * np.clip(r, 0, 1) for i in range(3)]).astype(np.float32)
    c.put(m[..., None] * 0 + m[..., None], np.array([0, 0, 0], np.float32)) if False else None
    c.rgb = c.rgb * (1 - m[..., None]) + fill * m[..., None]; c.a = np.maximum(c.a, m)
    cres = c.ell(.42, .22, .75, .95) * (1 - c.ell(.2, .02, .8, .98)) * m; c.put(ndi.gaussian_filter(cres, .25 * K * .4) * .55 * m, mix(skin, (120, 80, 80), .22))
    if look == 'surgeon':
        HAIR = (30, 28, 48)
        for sx in (-1, 1):                                                       # dark sideburns under the hat, ending in two points
            c.put(c.poly([(sx * .6, -.6), (sx * 1.1, -.55), (sx * 1.06, .02), (sx * .99, .3), (sx * .93, .1), (sx * .88, .2), (sx * .82, -.08), (sx * .7, -.3)], .015) * m, HAIR)
        c.put(c.poly([(-.9, -.62), (.9, -.62), (.8, -.36), (.55, -.28), (.38, -.4), (.15, -.27), (-.08, -.4), (-.32, -.28), (-.55, -.4), (-.8, -.32)], .01) * m, HAIR)   # fringe under the brim
        for ex, ey in ((-.27, -.02), (.25, -.04)):                               # the tired rings under his eyes
            c.put(ndi.gaussian_filter(c.stroke([(ex - .12, ey + .2), (ex, ey + .25), (ex + .12, ey + .2)], .05, taper=True), .012 * K) * m * .6, mix(skin, (96, 88, 112), .4))
        c.put(c.poly([(-.08, .84), (.1, .84), (.06, .99), (-.03, .99)], .012) * m, HAIR)          # the small goatee
        for sx in (-1, 1):                                                       # two gold rings in each ear
            for dy in (.1, .27):
                ring = c.ell(sx * 1.01, dy, .065, .075) * (1 - c.ell(sx * 1.01, dy, .035, .045)); c.put(c.grow(ring, .012), INK); c.put(ring, (226, 184, 64))
    c.save(os.path.join(out, 'head'))


def paint_body(out, shirt, pants, bodyw=.9, bodyh=1.78, top=.8, bx=.04):      # measured on his frame: about as wide as the head, an egg
    c = Canvas(-1.4, 1.5, .4, 3.3); bot = top + bodyh; hw = bodyw
    # the bean: straight-ish sides, round shoulders and bottom (a superellipse, slightly wider low down)
    pts = []
    for i in range(200):
        t = i / 200 * 2 * math.pi; ct, st = math.cos(t), math.sin(t); e = 2.6
        x = abs(ct) ** (2 / e) * (1 if ct >= 0 else -1); y = abs(st) ** (2 / e) * (1 if st >= 0 else -1)
        w = hw * (1 + .12 * y); pts.append((bx + x * w, (top + bot) / 2 + y * bodyh / 2))                 # fuller low down
    bean = c.poly(pts, .02)
    back = c.shift(c.grow(bean, .03), -.1, .04); c.put(back, INK)                                      # the black back-shape, off centre
    c.put(c.brush_ink(bean, .028, .03), INK)
    c.put(bean, shirt)
    belt_y = bot - .36; pant = c.poly([(-3, belt_y), (3, belt_y - .02), (3, 9), (-3, 9)]) * bean; c.put(pant, pants)
    c.put(c.stroke([(bx - hw, belt_y), (bx, belt_y + .01), (bx + hw, belt_y - .02)], .07) * bean, mix(pants, (0, 0, 0), .45))
    c.put(c.ell(bx + .12, belt_y, .07, .05), (214, 172, 70)); c.put(c.stroke([(bx + .1, belt_y - .03), (bx + .14, belt_y + .03)], .015), mix(pants, (0, 0, 0), .45))
    c.put(c.stroke([(bx - .2, top + .1), (bx + .02, top + .34), (bx + .24, top + .1)], .035, taper=True) * bean, mix(shirt, INK, .55))       # collar V
    c.put(c.stroke([(bx + .02, top + .36), (bx + .02, belt_y - .1)], .02, taper=True) * bean, mix(shirt, INK, .35))                      # placket
    for k in range(3): c.put(c.ell(bx + .06, top + .55 + k * .32, .03, .03) * bean, mix(shirt, (255, 255, 255), .5))
    for (sx, op) in ((1, .3), (-1, .25)): c.put(ndi.gaussian_filter(c.ell(bx + sx * hw * .82, (top + bot) / 2, .2, bodyh * .48) * bean, .14 * K) * op * bean, INK)
    c.save(os.path.join(out, 'body'))


def blob(c, bx, by, rx, ry, seed):
    pts = [(bx + math.cos(t) * rx * (1 + .14 * math.sin(3 * t + seed) + .08 * math.cos(5 * t + seed * 2)), by + math.sin(t) * ry * (1 + .12 * math.cos(2 * t + seed))) for t in [i / 60 * 2 * math.pi for i in range(60)]]
    return c.poly(pts, .01)


def paint_hat(out):
    """The surgeon's spotted fur hat: a tall white dome about as wide as the head, dark blotches, a band of fur beads at the brim."""
    c = Canvas(-1.55, 1.55, -2.05, -.05); WHITE = (244, 242, 236); SPOT = (44, 34, 34); e = 2.5
    pts = [(1.1 * math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)), -.44 - 1.02 * abs(math.sin(t)) ** (2 / e)) for t in [i / 120 * math.pi for i in range(121)]]
    dome = c.poly(pts, .03); c.put(c.brush_ink(dome, .03, .03), INK)
    yy, xx = np.mgrid[0:c.H, 0:c.W]; cx, cy = c.P(-.35, -1.5); r = np.clip(np.hypot(xx - cx, yy - cy) / (1.7 * K), 0, 1)
    lite, deep = WHITE, (196, 196, 214); fill = np.dstack([(lite[i] * (1 - r) + deep[i] * r) / 255 for i in range(3)]).astype(np.float32)
    c.rgb = c.rgb * (1 - dome[..., None]) + fill * dome[..., None]; c.a = np.maximum(c.a, dome)
    for k, (bx, by, rx, ry) in enumerate(((-.3, -1.34, .17, .1), (.3, -1.33, .16, .1), (-.72, -1.05, .17, .12), (-.06, -1.08, .2, .13), (.6, -1.04, .18, .12),
                                         (-.42, -.78, .17, .1), (.28, -.78, .18, .1))):
        c.put(blob(c, bx, by, rx, ry, k * 1.7) * dome, SPOT)
    band = np.zeros_like(dome); n = 8                                            # the fur roll: soft lumps merged into one band, sagging a little at the brow
    for i in range(n):
        u = i / (n - 1); band = np.maximum(band, c.ell(-1.04 + u * 2.08, -.46 + .06 * math.sin(u * math.pi), .2, .17, .3 * math.sin(i * 1.9)))
    band = c.poly([(-1.24, -.6), (1.24, -.6), (1.24, -.34), (-1.24, -.34)]) * 0 + band
    c.put(c.brush_ink(band, .026, .02), INK); c.put(band, WHITE)
    for i in range(n - 1):                                                       # where the lumps meet: a short soft crease, and fur flicks
        u = (i + .5) / (n - 1); x = -1.04 + u * 2.08; y = -.46 + .06 * math.sin(u * math.pi)
        c.put(ndi.gaussian_filter(c.stroke([(x - .03, y - .12), (x + .02, y + .1)], .035, taper=True), .01 * K) * band * .8, (186, 186, 204))
    c.put(ndi.gaussian_filter(c.ell(.15, -.36, 1.1, .08), .05 * K) * band * .5, (186, 186, 204))
    c.save(os.path.join(out, 'hat'))


def paint_body_surgeon(out, bodyw=.9, bodyh=1.78, top=.8, bx=.04):
    """His body in the same egg: an open navy coat with a turned-up collar and tails down past the knees (split up the middle),
    the yellow top with the grinning emblem showing in the opening, black at the neck and at the shorts."""
    NAVY, TRIM, YEL, BLK = (38, 52, 128), (132, 152, 232), (238, 184, 32), (28, 26, 40)
    c = Canvas(-1.6, 1.7, .4, 3.8); bot = top + bodyh; hw = bodyw; pts = []
    for i in range(200):
        t = i / 200 * 2 * math.pi; ct, st = math.cos(t), math.sin(t); e = 2.6
        x = abs(ct) ** (2 / e) * (1 if ct >= 0 else -1); y = abs(st) ** (2 / e) * (1 if st >= 0 else -1); w = hw * (1 + .12 * y); pts.append((bx + x * w, (top + bot) / 2 + y * bodyh / 2))
    bean = c.poly(pts, .02)
    sil = bean
    c.put(c.shift(c.grow(sil, .03), -.1, .04), INK); c.put(c.brush_ink(sil, .028, .03), INK); c.put(sil, NAVY)
    opening = c.poly([(bx - .34, top - .1), (bx + .34, top - .1), (bx + .27, 2.42), (bx - .25, 2.42)], .02) * sil
    c.put(opening, YEL); c.put(opening * c.poly([(-3, 0), (3, 0), (3, 1.2), (-3, 1.24)]), BLK); c.put(opening * c.poly([(-3, 2.12), (3, 2.1), (3, 4), (-3, 4)]), BLK)
    c.put(c.poly([(-3, bot - .3), (3, bot - .32), (3, 9), (-3, 9)]) * sil * (1 - opening), mix(NAVY, INK, .25))           # the coat's lower edge, a shade darker
    lx, ly = bx + .01, 1.66                                                      # the grinning roundel with four bone stubs
    for a in (0.55, 2.59, 3.69, 5.73): c.put(c.stroke([(lx, ly), (lx + math.cos(a) * .27, ly + math.sin(a) * .27)], .035), BLK); c.put(c.ell(lx + math.cos(a) * .29, ly + math.sin(a) * .29, .035, .035), BLK)
    c.put(c.ell(lx, ly, .17, .17), BLK); c.put(c.ell(lx, ly, .14, .14), YEL); c.put(c.ell(lx, ly, .125, .125), BLK); c.put(c.ell(lx, ly, .105, .105), YEL)
    for sx in (-1, 1): c.put(c.ell(lx + sx * .04, ly - .03, .015, .022), BLK)
    c.put(c.stroke([(lx - .06, ly + .02), (lx, ly + .06), (lx + .06, ly + .02)], .022, taper=True), BLK)
    for sx, x0, x1 in ((-1, bx - .34, bx - .25), (1, bx + .34, bx + .27)):        # the light trim down each edge of the opening and the tails
        c.put(c.stroke([(x0, top + .15), (x1, 2.42)], .03) * sil, TRIM)
    for sx in (-1, 1):                                                           # side shades
        c.put(ndi.gaussian_filter(c.ell(bx + sx * hw * .85, 2.2, .22, 1.3) * sil, .14 * K) * (.32 if sx > 0 else .24) * sil, INK)
    for sx in (-1, 1):                                                           # the turned-up collar, jagged, a light edge along its top
        col = c.poly([(bx + sx * .22, top - .02), (bx + sx * .86, top + .1), (bx + sx * .96, top + .44), (bx + sx * .78, top + .34), (bx + sx * .7, top + .58), (bx + sx * .52, top + .4), (bx + sx * .4, top + .62), (bx + sx * .3, top + .3)], .01)
        c.put(c.grow(col, .026), INK); c.put(col, mix(NAVY, (255, 255, 255), .1)); c.put(c.stroke([(bx + sx * .24, top + .02), (bx + sx * .84, top + .13)], .03) * col, TRIM)
    c.save(os.path.join(out, 'body'))
    t = Canvas(-1.4, 1.5, 1.8, 3.7)                                              # the coat tails: their own card, hung BEHIND the legs, split up the middle
    tails = t.poly([(bx - .8, 2.0), (bx + .8, 2.0), (bx + .86, 3.36), (bx + .04, 3.4), (bx - .84, 3.34)], .07) * (1 - t.poly([(bx - .03, 2.5), (bx + .03, 2.5), (bx + .26, 3.6), (bx - .24, 3.6)], .01))
    t.put(t.brush_ink(tails, .028, .03), INK); t.put(tails, mix(NAVY, INK, .3))
    for sx in (-1, 1): t.put(t.stroke([(bx + sx * .05, 2.6), (bx + sx * .26, 3.36)], .03) * tails, TRIM)
    t.save(os.path.join(out, 'tails'))


FACES = {   # eo eye open, ew wide, arc (+ laugh squeeze), brow angle/lift, mouth: open, smile, wide, teeth
    'neutral': dict(eo=.8, ew=.15, arc=0, brow=0, lift=0, mo=.0, sm=.1, wd=.9, teeth=1),
    'smirk':   dict(eo=.62, ew=0, arc=0, brow=-.2, lift=.05, mo=.0, sm=.55, wd=.95, teeth=1),
    'grin':    dict(eo=.75, ew=.2, arc=0, brow=-.1, lift=.1, mo=.35, sm=.9, wd=1.2, teeth=1),
    'laugh':   dict(eo=0, ew=0, arc=1, brow=-.15, lift=.15, mo=.85, sm=.9, wd=1.25, teeth=1),
    'talk':    dict(eo=.8, ew=.2, arc=0, brow=0, lift=.08, mo=.55, sm=.3, wd=1.0, teeth=1),
    'shout':   dict(eo=1, ew=.8, arc=0, brow=.5, lift=-.05, mo=1, sm=-.2, wd=1.15, teeth=1),
    'shock':   dict(eo=1, ew=1, arc=0, brow=-.6, lift=.35, mo=.7, sm=-.4, wd=.55, teeth=0),
    'angry':   dict(eo=.7, ew=.1, arc=0, brow=.8, lift=-.12, mo=.2, sm=-.4, wd=1.0, teeth=1),
    'blink':   dict(eo=0, ew=0, arc=-1, brow=0, lift=0, mo=.0, sm=.1, wd=.9, teeth=1),
}
SURGEON_FACES = {   # heavy-lidded and unbothered: his eyes stay half shut, brows angled down at the middle, a one-sided smirk
    'cool':  dict(eo=.48, ew=0, arc=0, brow=.32, lift=-.04, mo=.0, sm=.0, wd=.72, teeth=1),
    'smug':  dict(eo=.42, ew=0, arc=0, brow=.2, lift=0, mo=.0, sm=.55, wd=.8, teeth=1, asym=.6),
    'talk':  dict(eo=.52, ew=0, arc=0, brow=.25, lift=0, mo=.5, sm=.15, wd=.85, teeth=1),
    'grin':  dict(eo=.45, ew=0, arc=0, brow=.15, lift=.04, mo=.3, sm=.85, wd=1.05, teeth=1, asym=.3),
    'blink': dict(eo=0, ew=0, arc=-1, brow=.25, lift=0, mo=.0, sm=.0, wd=.72, teeth=1),
}
def paint_face(out, name, f):
    c = Canvas(-1.25, 1.25, -1.3, 1.3)
    for sx, ex, ey in ((-1, -.27, -.02), (1, .25, -.04)):
        if f['arc']:                                                     # shut: a squeezed arc (laugh) or a flat line (blink)
            c.put(c.stroke([(ex - .13, ey + .02 * f['arc']), (ex, ey - .06 * f['arc']), (ex + .13, ey + .02 * f['arc'])], .045, taper=True), INK)
        else:                                                            # a black half-oval hanging under the lid line
            h = .09 + .09 * f['eo'] + .05 * f['ew']; w = .075 + .035 * f['ew']
            eye = c.ell(ex, ey + h * .35, w, h) * c.poly([(ex - 1, ey - .04 + (1 - f['eo']) * .1), (ex + 1, ey - .04 + (1 - f['eo']) * .1), (ex + 1, 3), (ex - 1, 3)])
            c.put(eye, INK); c.put(c.ell(ex - w * .3, ey + h * .15, w * .28, w * .28) * eye, (250, 246, 240))
            if f['eo'] < .7: c.put(c.stroke([(ex - .16, ey - .03 + (1 - f['eo']) * .1 + sx * .015), (ex + .16, ey - .03 + (1 - f['eo']) * .1 - sx * .015)], .05, taper=True), INK)
        a = f['brow'] * 1.7 * sx; by = ey - .3 - f['lift'] * 1.5      # heavy wedge: thick at the inner end, tapering out
        inner, outer = (ex - sx * .14, by + a * .08), (ex + sx * .2, by - a * .08)
        c.put(c.stroke([inner, ((inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 - .02), outer], .09, .02), INK)
    mx_, my_ = .02, .47; wd = .34 * f['wd']; sm = f['sm']; op = f['mo']
    if op < .08:                                                         # closed: a smile line with the tooth row peeking
        asy = f.get('asym', 0); c.put(c.stroke([(mx_ - wd, my_ - sm * .08 * (1 - asy)), (mx_, my_ + sm * .06 * (1 - asy * .5)), (mx_ + wd, my_ - sm * .1 * (1 + asy * 1.5))], .05, taper=True), INK)
    else:                                                                # open crescent: flat-ish top lip, deep U bottom, dark inside, tooth tiles along the top
        top = [(mx_ - wd, my_ - sm * .1), (mx_ - wd * .5, my_ - .02), (mx_, my_ - .03), (mx_ + wd * .5, my_ - .02), (mx_ + wd, my_ - sm * .12)]
        bot = [(mx_ + wd * .8, my_ + op * .18), (mx_, my_ + op * .34 + .04), (mx_ - wd * .8, my_ + op * .18)]
        mouth = c.poly(spline(top + bot + [top[0]], 8), .01); c.put(c.grow(mouth, .028), INK); c.put(mouth, (31, 26, 44))
        if f['teeth']:
            n = 5; tw = wd * 1.7 / n
            for k in range(n):
                x = mx_ - wd * .85 + (k + .5) * tw; c.put(c.poly([(x - tw * .44, my_ - .03), (x + tw * .44, my_ - .03), (x + tw * .4, my_ + .05 + op * .03), (x - tw * .4, my_ + .05 + op * .03)], .008) * mouth, (251, 248, 240))
        if op > .5: c.put(c.ell(mx_ + .03, my_ + op * .3, wd * .45, op * .1) * mouth, (216, 74, 92))       # tongue
    c.save(os.path.join(out, 'face_' + name), relief=False)


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    col = lambda i, d: tuple(int(v) for v in sys.argv[i].split(',')) if len(sys.argv) > i else d
    if sys.argv[2] == 'surgeon':        # the guy with the room ability: coat sleeves, cream pants, black boots
        shirt, pants, skin = (38, 52, 128), (222, 196, 154), (222, 172, 132)
        paint_head(out, skin, 'surgeon'); paint_hat(out); paint_body_surgeon(out)
        for nm, f in SURGEON_FACES.items(): paint_face(out, nm, f)
        json.dump(dict(shirt=shirt, pants=pants, skin=skin, look='surgeon'), open(os.path.join(out, 'colors.json'), 'w')); print('painted', out); sys.exit()
    shirt, pants, skin = col(3, (54, 140, 150)), col(4, (92, 70, 50)), col(5, (240, 204, 170))
    paint_head(out, skin); paint_body(out, shirt, pants)
    for nm, f in FACES.items(): paint_face(out, nm, f)
    json.dump(dict(shirt=shirt, pants=pants, skin=skin), open(os.path.join(out, 'colors.json'), 'w')); print('painted', out)
