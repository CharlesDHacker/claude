#!/usr/bin/env python3
"""Paint a Rick's-clips character card (PNG + normal map) following docs/ref/rick-style-short/characters.md.

Spec used (head units, R = 1, origin = head centre, y DOWN):
  head    oval rx 1, ry 1.04 with harmonic wobble (not a circle), white radial fill #fdf7f1 -> #efe1d8, ONE soft lilac
          shade crescent on the side away from the light, ink 0.065
  body    bean, top y 0.78, height 2.05, half-width 0.62, offset x +0.08; a black copy scaled 1.03 and shifted (-0.1, 0.04)
          sits behind it, so the outline is thick on one side; clothing is painted INSIDE the one body outline
  limbs   black ink sticks (arm r 0.068, leg r 0.078), hands = white discs r 0.14, feet = dark ellipses 0.22 x 0.085
  ink     #1b1622, brush weight light on the top-left, heavy on the bottom-right (x0.55 .. x1.9)
  face    eyes = black half-ovals under thick slanted lid lines (half closed by default), heavy wedge brows
  lines   no straight lines on a character; supersampled 4x, Lanczos down
The card is lit later by the scene (normal map from the blurred silhouette); no light direction is painted in.
Usage: python3 tools/rickcard.py iceAdm out_dir [R_px]
"""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

INK = (27, 22, 34, 255)
LOOK, OUT = sys.argv[1], sys.argv[2]
BASE, _, POSE = LOOK.partition('_')        # e.g. iceAdm_nap = the ice admiral, napping pose
RIG = POSE.endswith('rig')                 # rig parts: body card without limbs or head, + LOOK_head (+ LOOK_prop); limbs are posed in Blender
NAP = 'nap' in POSE; SIDE = 'side' in POSE; FACE_PAINT = not RIG; EXTRA = {}      # rig heads are painted WITHOUT eyes, brows and mouth: the scene animates those
VAR = POSE.replace('_rig', '').replace('rig', '')
R0 = int(sys.argv[3]) if len(sys.argv) > 3 else 160
SS = 4; R = R0 * SS
W, H = int(8 * R), int(9.6 * R)            # canvas 8R x 9.6R, head centre at (W/2, 3.2R)
CX, CY = W / 2, 3.2 * R
os.makedirs(OUT, exist_ok=True)

def P(x, y): return (CX + x * R, CY + y * R)
def layer(): return Image.new('RGBA', (W, H), (0, 0, 0, 0))
def poly_of(fn, n=180): return [P(*fn(i / n)) for i in range(n)]
def blob(cx, cy, rx, ry, wob=(), rot=0.0, n=180):
    pts = []
    for i in range(n):
        a = i / n * 2 * math.pi; k = 1 + sum(amp * math.cos(m * a + ph) for m, amp, ph in wob)
        x, y = math.cos(a) * rx * k, math.sin(a) * ry * k
        pts.append(P(cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)))
    return pts
def spline(pts, n=24, closed=True):
    """Catmull-Rom through head-unit points -> smooth polygon (no straight lines)."""
    out = []; m = len(pts); rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        if not closed: p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, m - 1)]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append(P(*[.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)]))
    return out
def mask_of(poly):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(poly, fill=255); return m
def fill(img, poly, col):
    l = layer(); ImageDraw.Draw(l).polygon(poly, fill=col); img.alpha_composite(l)
def inked(img, poly, col, w=0.055, heavy=(0.045, 0.06)):
    """Brush-weight outline: a black back-shape shifted toward the bottom-right (heavy side) + a thin even line.
    Rig parts get an EVEN line instead (user: the outlining looked off next to the old videos, which had one bold even line)."""
    if RIG: heavy = (0, 0); w = max(w, .075)
    m = mask_of(poly); a = np.asarray(m) > 0
    back = ndi.shift(a.astype(np.float32), (heavy[1] * R, heavy[0] * R), order=1) > .5
    grow = ndi.binary_dilation(a, iterations=max(1, int(w * .45 * R)))
    ink = Image.fromarray(((back | grow) * 255).astype(np.uint8)); l = layer(); l.paste(Image.new('RGBA', (W, H), INK), (0, 0), ink); img.alpha_composite(l)
    fill(img, poly, col)
def clip_paint(img, clip_poly, draw_fn):
    """Paint inside a shape only (clothing IS the body)."""
    l = layer(); draw_fn(ImageDraw.Draw(l), l); m = mask_of(clip_poly)
    a = np.asarray(l).copy(); a[..., 3] = (a[..., 3].astype(np.float32) * (np.asarray(m) / 255)).astype(np.uint8); img.alpha_composite(Image.fromarray(a))
def clip_paint_m(img, m, draw_fn):
    l = layer(); draw_fn(ImageDraw.Draw(l), l); a = np.asarray(l).copy(); a[..., 3] = (a[..., 3] * (m > 0)).astype(np.uint8); img.alpha_composite(Image.fromarray(a))
def dashes(d, pts, col, w, on=.06, off=.05):
    """Stitching: a dashed line along a head-unit polyline."""
    c = spline(pts, n=30, closed=False); acc = 0; draw = True; seg = [c[0]]
    for a, b in zip(c, c[1:]):
        acc += math.dist(a, b) / R; seg.append(b)
        if acc > (on if draw else off):
            if draw: d.line(seg, fill=col, width=w)
            draw = not draw; acc = 0; seg = [b]
def soft(img, poly, col, blur, alpha, clip=None):
    l = layer(); ImageDraw.Draw(l).polygon(poly, fill=col); l = l.filter(ImageFilter.GaussianBlur(blur * R))
    a = np.asarray(l).copy(); a[..., 3] = (a[..., 3] * alpha).astype(np.uint8)
    if clip is not None: a[..., 3] = (a[..., 3].astype(np.float32) * (np.asarray(mask_of(clip)) / 255)).astype(np.uint8)
    img.alpha_composite(Image.fromarray(a))
def stick(img, pts, r):
    """Black ink limb: a rounded bent tube through 3 points."""
    pl = spline(pts, n=30, closed=False) + [P(*pts[-1])]; d = ImageDraw.Draw(img)
    w = int(2 * r * R); d.line(pl, fill=INK, width=w, joint='curve')
    for q in (pl[0], pl[-1]): d.ellipse([q[0] - w / 2, q[1] - w / 2, q[0] + w / 2, q[1] + w / 2], fill=INK)
def tube(img, pts, r, col, ink=.035):
    """A clothed limb: one smooth outlined shape (ink rim + cloth colour) along a bent centre line, rounded ends."""
    c = np.array(spline(pts, n=40, closed=False) + [P(*pts[-1])], dtype=np.float64)
    t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9; nrm = np.stack([-t[:, 1], t[:, 0]], 1)
    d = ImageDraw.Draw(img); m = Image.new('L', (W, H), 0); dm = ImageDraw.Draw(m)
    for rr, colr in (((r + ink) * R, INK), (r * R, col)):
        left = c + nrm * rr; right = c - nrm * rr
        d.polygon([tuple(p) for p in np.vstack([left, right[::-1]])], fill=colr)
        for q in (c[0], c[-1]): d.ellipse([q[0] - rr, q[1] - rr, q[0] + rr, q[1] + rr], fill=colr)
    rr = r * R; left = c + nrm * rr; right = c - nrm * rr; dm.polygon([tuple(p) for p in np.vstack([left, right[::-1]])], fill=255)
    for q in (c[0], c[-1]): dm.ellipse([q[0] - rr, q[1] - rr, q[0] + rr, q[1] + rr], fill=255)
    return np.asarray(m) > 0
def disc(img, x, y, r, col):
    inked(img, blob(x, y, r, r * .95, ((3, .03, .4),)), col, w=.035, heavy=(.02, .025))

LIGHT = (-.62, -.78)          # the scene sun comes from the upper left (behind him): rims there, shade on the lower right
SHADE, RIM = (.70, .64, .86), (255, 168, 96)
def shade(img, part, k, rim=.032, tone=SHADE, rimcol=RIM, rim_a=.85):
    """Cel colouring on one part: a hard cool shadow shape on the side away from the light (the part minus a copy of
    itself moved toward the light) and a thin warm sunset rim on the lit edge."""
    if RIG: rim_a = 0          # no rim line inside the outline on rig parts: the scene adds the cream border and orange edge outside it
    a = mask_of(part) if isinstance(part, list) else part
    a = np.asarray(a) > 0 if not isinstance(a, np.ndarray) else a
    lit = ndi.shift(a.astype(np.float32), (LIGHT[1] * k * R, LIGHT[0] * k * R), order=0) > .5
    sh = ndi.gaussian_filter((a & ~lit).astype(np.float32), .006 * R) * a
    edge = ndi.shift(a.astype(np.float32), (-LIGHT[1] * rim * R, -LIGHT[0] * rim * R), order=0) > .5
    rm = ndi.gaussian_filter((a & ~edge).astype(np.float32), .004 * R) * a
    px = np.asarray(img).astype(np.float32).copy(); rgb = px[..., :3]
    rgb *= 1 - sh[..., None] * (1 - np.array(tone, np.float32))
    rgb += (np.array(rimcol, np.float32) - rgb) * (rm * rim_a)[..., None]
    px[..., :3] = np.clip(rgb, 0, 255); img.paste(Image.fromarray(px.astype(np.uint8), 'RGBA'))

HEAD_WOB = ((4, .028, math.pi), (3, .02, math.pi / 2), (5, .006, .9))

SKIN = (152, 98, 66, 255)

def squeeze(im, cx, k):
    """Turn a front body toward profile: squeeze it sideways about x = cx (head units)."""
    r = im.resize((int(W * k), H), Image.LANCZOS); out = layer(); out.alpha_composite(r, (int(P(cx, 0)[0] * (1 - k)), 0)); return out
def side_head(kind):
    """A head in side profile, facing screen right: nose forward, one eye, the ear, hair or cap seen from the side."""
    hl = layer(); SKc = {'ice': (152, 98, 66, 255), 'magma': (200, 146, 104, 255)}.get(kind, (214, 160, 120, 255)); HAIR = (30, 26, 38, 255); MG = kind == 'magma'
    if kind == 'ice':   # the afro: a big mass behind and over the skull
        curls = [(math.cos(a) * 1.12 - .28, -.2 + math.sin(a) * 1.1, .36 + .05 * (i % 3)) for i, a in enumerate(np.linspace(math.pi * .5, math.pi * 2.02, 16))] + [(-.35, -.2, .9)]
        hb = layer(); dh = ImageDraw.Draw(hb)
        for x, y, r in curls: q = P(x, y); dh.ellipse([q[0] - (r + .05) * R, q[1] - (r + .05) * R, q[0] + (r + .05) * R, q[1] + (r + .05) * R], fill=INK)
        for x, y, r in curls: q = P(x, y); dh.ellipse([q[0] - r * R, q[1] - r * R, q[0] + r * R, q[1] + r * R], fill=HAIR)
        for x, y, r in curls[:-1]: q = P(x - r * .15, y - r * .1); dh.arc([q[0] - r * .55 * R, q[1] - r * .55 * R, q[0] + r * .55 * R, q[1] + r * .55 * R], 200, 300, fill=(70, 64, 88, 255), width=int(.035 * R))
        hl.alpha_composite(hb); shade(hl, np.asarray(hb)[..., 3] > 0, .0, rim=.045, rimcol=(138, 120, 196), rim_a=.7)
    head = spline([(-.86, -.6), (-.95, .1), (-.76, .74), (-.2, 1.02), (.42, .96), (.76, .66), (.84, .4), (1.1, .34), (1.16, .16), (.9, .0), (.9, -.5), (.5, -.95), (-.3, -.98)], n=12)
    inked(hl, head, SKc, w=.065, heavy=(.05, .06)); shade(hl, head, .34, rim=.03, tone=(.66, .56, .64), rim_a=.45)
    ear = blob(-.22, .12, .15, .21, ((2, .06, .4),)); inked(hl, ear, tuple(int(c * .9) for c in SKc[:3]) + (255,), w=.035, heavy=(.015, .02))
    d = ImageDraw.Draw(hl); ex, ey = .5, -.04
    if kind == 'ice':
        clip_paint(hl, head, lambda d_, l: d_.polygon(spline([(-1.3, -1.4), (1.3, -1.4), (1.0, -.62), (0, -.74), (-.7, -.5), (-.62, .5), (-1.3, .7)], n=10), fill=HAIR))
        band = spline([(-1.0, -.7), (1.0, -.74), (1.0, -.42), (-1.0, -.38)], n=6); hm = np.asarray(mask_of(head)) > 0; bm_ = hm & (np.asarray(mask_of(band)) > 0)
        clip_paint_m(hl, bm_, lambda d_, l: d_.polygon(band, fill=(92, 172, 118, 255)))
        clip_paint_m(hl, bm_, lambda d_, l: [d_.line([P(i * .2, -.85), P(i * .2 + .32, -.3)], fill=(56, 104, 70, 255), width=int(.028 * R)) or d_.line([P(i * .2, -.3), P(i * .2 + .32, -.85)], fill=(56, 104, 70, 255), width=int(.028 * R)) for i in range(-7, 7)])
        q = P(.55, -.57); d.ellipse([q[0] - .13 * R, q[1] - .08 * R, q[0] + .13 * R, q[1] + .08 * R], fill=(246, 244, 234, 255), outline=INK, width=int(.022 * R)); d.ellipse([q[0] - .035 * R, q[1] - .035 * R, q[0] + .035 * R, q[1] + .035 * R], fill=INK)
        if FACE_PAINT: w0, w1 = P(ex - .15, ey - .06), P(ex + .15, ey + .14); d.chord([w0[0], w0[1] - .02 * R, w1[0], w1[1] + .04 * R], 0, 180, fill=(246, 240, 232, 255))
        if FACE_PAINT: a_, b_ = P(ex - .05, ey), P(ex + .15, ey + .16); d.pieslice([a_[0], a_[1] - .08 * R, b_[0], b_[1] - .08 * R], 0, 180, fill=INK)
        if FACE_PAINT: d.line([P(ex - .17, ey), P(ex + .17, ey)], fill=INK, width=int(.07 * R)); d.polygon([P(ex - .2, ey - .3), P(ex + .2, ey - .24), P(ex + .2, ey - .17), P(ex - .2, ey - .23)], fill=INK)
        if FACE_PAINT: d.line(spline([(.5, .5), (.7, .49), (.84, .5)], n=6, closed=False), fill=INK, width=int(.055 * R))
    else:
        clip_paint(hl, head, lambda d_, l: d_.polygon(spline([(-1.2, -.7), (-.4, -.66), (-.42, .0), (-.7, .3), (-1.2, .3)], n=6), fill=(22, 18, 26, 255)))       # short hair at the back and the sideburn
        scar = blob(.12, .32, .2, .26, ((3, .12, .5), (5, .06, 1.3)), rot=.3)
        if MG: clip_paint(hl, head, lambda d_, l: (d_.polygon(scar, fill=(168, 104, 80, 255)), [d_.ellipse([P(x_ - .035, y_ - .025), P(x_ + .035, y_ + .025)], fill=(222, 176, 146, 255)) for x_, y_ in ((.06, .22), (.18, .4))]))
        if FACE_PAINT: w0, w1 = P(ex - .15, ey - .06), P(ex + .15, ey + .14); d.chord([w0[0], w0[1] - .02 * R, w1[0], w1[1] + .04 * R], 0, 180, fill=(246, 240, 232, 255))
        if FACE_PAINT: a_, b_ = P(ex - .05, ey), P(ex + .15, ey + .16); d.pieslice([a_[0], a_[1] - .08 * R, b_[0], b_[1] - .08 * R], 0, 180, fill=INK)
        if FACE_PAINT: d.line([P(ex - .17, ey - .03), P(ex + .17, ey + .04)], fill=INK, width=int(.07 * R)); d.polygon([P(ex - .22, ey - .32), P(ex + .2, ey - .17), P(ex + .2, ey - .09), P(ex - .22, ey - .24)], fill=INK)   # glare: brow slants down to the nose
        if FACE_PAINT: teeth = [(.46, .47), (.88, .45), (.86, .6), (.48, .61)]; d.polygon([P(*q) for q in teeth], fill=(244, 240, 228, 255)); d.line([P(*q) for q in teeth] + [P(*teeth[0])], fill=INK, width=int(.03 * R))
        for x_ in ((.58, .7, .8) if FACE_PAINT else ()): d.line([P(x_, .47), P(x_, .6)], fill=(120, 110, 104, 255), width=int(.014 * R))                                                # gritted teeth
        if MG: clip_paint(hl, blob(.2, .2, 1.3, 1.3), lambda d_, l: d_.polygon(spline([(.3, .72), (.74, .7), (.72, .9), (.54, 1.12), (.32, .94)], n=8), fill=(18, 14, 20, 255)))  # goatee
        crown = spline([(-.96, -.4), (-.96, -1.0), (-.46, -1.3), (.5, -1.3), (.92, -1.02), (.96, -.4)], n=10)
        inked(hl, crown, (244, 242, 236, 255), w=.05, heavy=(.03, .03)); shade(hl, crown, .2, tone=(.74, .74, .86))
        clip_paint(hl, crown, lambda d_, l: d_.polygon(spline([(-1.1, -.7), (1.1, -.7), (1.1, -.42), (-1.1, -.42)], n=4), fill=(58, 168, 154, 255)))
        clip_paint(hl, crown, lambda d_, l: d_.line(spline([(.3, -.72), (.36, -1.05), (.34, -1.4)], n=8, closed=False), fill=(46, 70, 140, 255), width=int(.07 * R)))
        brim = blob(.62, -.36, .95, .13, ((2, .03, 0),)); inked(hl, brim, (42, 138, 126, 255), w=.04, heavy=(.02, .03)); shade(hl, brim, .05, tone=(.7, .7, .8))
    HS, DY = .72, .3; h2 = hl.resize((int(W * HS), int(H * HS)), Image.LANCZOS); out = layer(); out.alpha_composite(h2, (int(CX - CX * HS), int(CY - CY * HS + DY * R))); return out


def ice_fist(img, cx, cy, r):
    """Ice wrapped round a fist: ONE chunky faceted block hugging the hand like a frozen glove, with three stubby points
    (user: no loose shard in the hand while fighting, the ice wraps the hand)."""
    rs_ = np.random.RandomState(int(r * 1000) + 7); n = 9
    ang = [k * 2 * math.pi / n + rs_.uniform(-.14, .14) - .5 for k in range(n)]; rad = [r * (1.0 if k % 3 == 0 else rs_.uniform(.74, .84)) for k in range(n)]
    out = [(cx + math.cos(a) * q, cy + math.sin(a) * q * .94) for a, q in zip(ang, rad)]; inner = [(cx + (x - cx) * .5 - r * .05, cy + (y - cy) * .5 - r * .06) for x, y in out]
    poly = [P(*q) for q in out]; inked(img, poly, (186, 230, 255, 255), w=.05, heavy=(.0, .0))
    def paint(d, l):
        for k in range(n):                                    # one flat tone per facet: light on the upper left, deeper blue on the lower right
            a, b = out[k], out[(k + 1) % n]; lit = math.cos(math.atan2((a[1] + b[1]) / 2 - cy, (a[0] + b[0]) / 2 - cx) - math.radians(225))
            d.polygon([P(*a), P(*b), P(*inner[(k + 1) % n]), P(*inner[k])], fill=(242, 252, 255, 255) if lit > .35 else (204, 236, 255, 255) if lit > -.35 else (146, 202, 244, 255))
        d.polygon([P(*q) for q in inner], fill=(224, 245, 255, 255)); lw = max(2, int(.02 * R))
        for k in range(n): d.line([P(*out[k]), P(*inner[k])], fill=(104, 176, 234, 255), width=lw)
        d.line([P(*q) for q in inner + inner[:1]], fill=(104, 176, 234, 255), width=lw)
        d.polygon([P(cx - r * .34, cy - r * .3), P(cx - r * .06, cy - r * .4), P(cx - r * .14, cy - r * .1)], fill=(255, 255, 255, 255))      # glint
        d.line([P(cx + r * .08, cy + r * .16), P(cx + r * .3, cy + r * .3)], fill=(255, 255, 255, 255), width=lw)
    clip_paint(img, poly, paint)

def ice_crystals(img):
    for (cx, cy, ln, wd, rot) in ((-1.18, .38, .62, .13, 0), (-1.42, .62, .4, .1, -.55), (-.94, .6, .42, .1, .5), (-1.26, .78, .26, .08, -.2), (-1.06, .8, .24, .08, .3)):
        pts = [(0, -ln), (wd, -ln * .55), (wd, ln * .45), (0, ln * .6), (-wd, ln * .45), (-wd, -ln * .55)]
        pp = [(cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)) for x, y in pts]
        poly = [P(*q) for q in pp]; inked(img, poly, (196, 238, 255, 255), w=.03, heavy=(.02, .02))
        clip_paint(img, poly, lambda d, l, pp=pp: d.polygon([P(*pp[0]), P(*pp[1]), P(*pp[2]), P((pp[0][0] + pp[3][0]) / 2, (pp[0][1] + pp[3][1]) / 2)], fill=(240, 252, 255, 255)))

def ice_admiral():
    img = layer()
    WHITE, WSH, PURP, GOLD, GOLDD, CAPE, LIN = (247, 244, 251, 255), (205, 200, 222, 255), (98, 58, 162, 255), (232, 192, 70, 255), (176, 132, 38, 255), (247, 245, 250, 255), (36, 32, 78, 255)
    bx = .08; top, bh, hw = .78, 2.25, .66            # tall lanky: a slightly longer, wider bean
    # ---- coat worn as a cape, hung BEHIND the legs (the "tails" part), with a tall stand-up collar
    cape = spline([(bx - .62, top + .12), (bx + .7, top + .12), (bx + 1.06, top + 1.4), (bx + 1.22, 4.05), (bx + .4, 4.18), (bx - .3, 4.2), (bx - 1.12, 4.02), (bx - .98, top + 1.4)])
    if POSE == 'quit':   # coat off: folded over his shoulder, hanging down his back on the left
        coat = spline([(-.75, .95), (-.35, .95), (-.42, 1.8), (-.6, 2.75), (-1.0, 2.8), (-1.08, 1.8)], n=10); inked(img, coat, CAPE); shade(img, coat, .15)
        clip_paint(img, coat, lambda d, l: d.line(spline([(-.6, 1.0), (-.78, 1.9), (-.86, 2.7)], n=8, closed=False), fill=(190, 184, 210, 255), width=int(.025 * R)))
        cape = None
    if cape is not None: inked(img, cape, CAPE)
    if cape is not None: clip_paint(img, cape, lambda d, l: d.polygon(spline([(bx - .55, top + .9), (bx + .62, top + .9), (bx + .86, 4.1), (bx - .2, 4.25), (bx - .9, 4.05)]), fill=LIN))
    lin_edge = spline([(bx - .55, top + .9), (bx + .62, top + .9), (bx + .86, 4.1), (bx - .2, 4.25), (bx - .9, 4.05)])
    if cape is not None: clip_paint(img, cape, lambda d, l: d.line(lin_edge + [lin_edge[0]], fill=GOLD, width=int(.03 * R))); shade(img, cape, .32)
    # ---- legs: black sticks to the dark shoes (white trousers would hide the stick style; the stick IS the leg)
    hips = [(-.2 + bx * .5, 2.86), (.38 + bx * .5, 2.86)]
    for lg in (() if RIG else ([hips[0], (-.26, 3.95), (-.32, 4.98)], [hips[1], (.46, 3.95), (.5, 4.98)])):
        lm = tube(img, lg, .15, WHITE)
        clip_paint_m(img, lm, lambda d, l, lg=lg: (d.line(spline([(lg[0][0] + .02, lg[0][1] + .3), (lg[1][0] + .02, lg[1][1]), (lg[2][0] + .02, lg[2][1] - .1)], n=12, closed=False), fill=(196, 188, 222, 255), width=int(.02 * R)),
                                                  d.line([P(lg[2][0] - .16, lg[2][1] - .08), P(lg[2][0] + .16, lg[2][1] - .1)], fill=(176, 166, 204, 255), width=int(.022 * R))))
        shade(img, lm, .12)
    for x, s in (() if RIG else ((-.32, -1), (.5, 1))):
        sh_ = blob(x + s * .1, 5.1, .24, .095, ((2, .05, .3),)); inked(img, sh_, (36, 30, 44, 255), w=.03, heavy=(.02, .02))
        clip_paint(img, sh_, lambda d, l, x=x, s=s: (d.rectangle([P(x + s * .1 - .3, 5.15), P(x + s * .1 + .3, 5.3)], fill=(86, 78, 98, 255)), d.ellipse([P(x + s * .1 - .1, 5.03), P(x + s * .1 + .02, 5.07)], fill=(150, 144, 170, 255))))
    # ---- back arm (right): hand shoved in the trouser pocket (the hand disappears behind the hip)
    if not NAP and not RIG: shade(img, tube(img, [(.5 + bx, top + .42), (.98, 1.95), (.6, 2.75)], .12, PURP), .09, tone=(.6, .55, .75))
    if not NAP and not RIG: dd = ImageDraw.Draw(img); [dd.arc([P(.98 + o_ - .1, 1.95 - .1), P(.98 + o_ + .1, 1.95 + .1)], 120, 200, fill=(50, 26, 90, 255), width=int(.022 * R)) for o_ in (0, .05)]
    # ---- body bean = the white vest suit (clothing inside the one outline)
    body = spline([(bx, top - .02), (bx + hw * .78, top + .05), (bx + hw * 1.0, top + .55), (bx + hw * 1.02, top + 1.5), (bx + hw * .9, top + bh - .2), (bx + hw * .45, top + bh + .02), (bx - hw * .4, top + bh + .03), (bx - hw * .92, top + bh - .2), (bx - hw * 1.02, top + 1.5), (bx - hw * .98, top + .55), (bx - hw * .76, top + .05)])
    inked(img, body, WHITE, w=.055, heavy=(.1, .04))
    def suit(d, l):
        # three tones: light on the left, middle, dark on the right (the hat-free mask band runs the other way)
        # purple shirt V, yellow tie, lapel folds, a stitched pocket, purple buttons on the left panel, pointed vest hem
        d.polygon(spline([(bx - .28, top - .05), (bx + .3, top - .05), (bx + .02, top + .62)], n=6), fill=PURP)
        d.polygon(spline([(bx - .06, top), (bx + .07, top), (bx + .1, top + .5), (bx + .01, top + .6), (bx - .09, top + .5)], n=6), fill=(242, 198, 60, 255))
        for s in (-1, 1): d.line(spline([(bx + s * .3, top - .02), (bx + s * .12, top + .5), (bx + s * .02, top + .66)], n=10, closed=False), fill=(150, 140, 175, 255), width=int(.03 * R))
        for k in range(4): x, y = P(bx - .16, top + .85 + k * .33); d.ellipse([x - .05 * R, y - .05 * R, x + .05 * R, y + .05 * R], fill=(58, 30, 92, 255))
        x0, y0 = P(bx + .2, top + 1.1); d.rounded_rectangle([x0, y0, x0 + .3 * R, y0 + .24 * R], radius=.05 * R, outline=(150, 140, 175, 255), width=int(.025 * R))
        d.line(spline([(bx - hw, top + bh - .35), (bx, top + bh - .08), (bx + hw, top + bh - .38)], n=12, closed=False), fill=(150, 140, 175, 255), width=int(.03 * R))
        LIL = (176, 166, 204, 255); sw = int(.018 * R)
        # shirt collar points inside the V, a tie knot and diagonal tie stripes
        for s_ in (-1, 1): d.polygon([P(bx + s_ * .26, top - .04), P(bx + s_ * .04, top + .02), P(bx + s_ * .12, top + .2)], fill=(64, 36, 116, 255))
        d.polygon([P(bx - .07, top - .02), P(bx + .08, top - .02), P(bx + .05, top + .09), P(bx - .04, top + .09)], fill=(214, 168, 40, 255))
        for k in range(3): d.line([P(bx - .08, top + .16 + k * .12), P(bx + .09, top + .1 + k * .12)], fill=(200, 150, 36, 255), width=int(.022 * R))
        # stitching along both lapel folds, side darts, a double hem line
        for s_ in (-1, 1): dashes(d, [(bx + s_ * .36, top + .02), (bx + s_ * .18, top + .5), (bx + s_ * .08, top + .7)], LIL, sw)
        for s_ in (-1, 1): d.line(spline([(bx + s_ * .48, top + .5), (bx + s_ * .42, top + 1.3), (bx + s_ * .46, top + bh - .3)], n=12, closed=False), fill=LIL, width=sw)
        dashes(d, [(bx - hw, top + bh - .47), (bx, top + bh - .2), (bx + hw, top + bh - .5)], LIL, sw)
        # pocket square peeking out of the chest pocket, a welt pocket low on the left, shine on the buttons
        d.polygon([P(bx + .24, top + 1.1), P(bx + .3, top + .98), P(bx + .36, top + 1.06), P(bx + .43, top + .96), P(bx + .47, top + 1.1)], fill=(116, 72, 186, 255))
        d.line([P(bx - .5, top + 1.75), P(bx - .26, top + 1.78)], fill=LIL, width=int(.025 * R))
        for k in range(4): x, y = P(bx - .175, top + .835 + k * .33); d.ellipse([x - .016 * R, y - .016 * R, x + .016 * R, y + .016 * R], fill=(170, 140, 220, 255))
    clip_paint(img, body, suit); shade(img, body, .3)
    # ---- collar points standing up beside the head
    for s in (-1, 1): cp = spline([(bx + s * .32, top + .05), (bx + s * .82, .32), (bx + s * .9, top + .2), (bx + s * .72, top + .35)], n=10); inked(img, cp, CAPE, w=.04); shade(img, cp, .09)
    # ---- gold fringe epaulettes on the shoulder ends
    for s, x in ((-1, bx - .55), (1, bx + .6)):
        d = ImageDraw.Draw(img)
        for i in range(8):
            fx = x - .2 + i * .057; d.line([P(fx, top + .2), P(fx + s * .02, top + .62)], fill=INK, width=int(.06 * R)); d.line([P(fx, top + .2), P(fx + s * .02, top + .6)], fill=GOLDD, width=int(.035 * R))
        ep = blob(x, top + .18, .3, .11, ((2, .04, .5),), rot=s * .25); inked(img, ep, GOLD, w=.035, heavy=(.02, .025)); shade(img, ep, .06, tone=(.78, .62, .6))
        soft(img, blob(x - .05, top + .13, .14, .035, rot=s * .25), (255, 246, 200, 255), .02, .8)
        disc(img, x - s * .2, top + .17, .05, GOLDD)
    body_img, img = img, layer()
    # ---- hair back: a big black curly blob behind the head (to the jaw)
    curls = [(math.cos(a) * 1.18, -.18 + math.sin(a) * 1.08, .34 + .06 * ((i * 7) % 3)) for i, a in enumerate(np.linspace(math.pi * .78, math.pi * 2.22, 17))]
    hb = layer(); dh = ImageDraw.Draw(hb)
    for x, y, r in curls: q = P(x, y); dh.ellipse([q[0] - (r + .05) * R, q[1] - (r + .05) * R, q[0] + (r + .05) * R, q[1] + (r + .05) * R], fill=INK)
    for x, y, r in curls: q = P(x, y); dh.ellipse([q[0] - r * R, q[1] - r * R, q[0] + r * R, q[1] + r * R], fill=(30, 26, 38, 255))
    for x, y, r in curls: q = P(x - r * .15, y - r * .1); dh.arc([q[0] - r * .55 * R, q[1] - r * .55 * R, q[0] + r * .55 * R, q[1] + r * .55 * R], 200, 300, fill=(70, 64, 88, 255), width=int(.035 * R))
    img.alpha_composite(hb); shade(img, np.asarray(hb)[..., 3] > 0, .0, rim=.045, rimcol=(138, 120, 196), rim_a=.7)
    # ---- head: white wonky oval (NOT a circle), one lilac shade crescent, ink heavier bottom-right
    head = blob(0, 0, 1.0, 1.04, HEAD_WOB)
    inked(img, head, SKIN, w=.065, heavy=(.05, .06))
    shade(img, head, .34, rim=.035, tone=(.66, .56, .64), rim_a=.5)     # skin shading first, so nothing paints over the hair
    # hair front: one solid mass over the top of the head down under the band (no skin gap), curl arcs for texture
    HAIRC = (30, 26, 38, 255)
    def hair_front(d, l):
        d.polygon(spline([(-1.3, -1.4), (1.3, -1.4), (1.12, -.58), (.5, -.7), (0, -.76), (-.5, -.7), (-1.12, -.58)], n=12), fill=HAIRC)
        for x, y in ((-.62, -.86), (-.22, -.96), (.2, -.96), (.6, -.86)):
            q = P(x, y); d.arc([q[0] - .17 * R, q[1] - .17 * R, q[0] + .17 * R, q[1] + .17 * R], 200, 320, fill=(70, 64, 88, 255), width=int(.035 * R))
    clip_paint(img, head, hair_front)
    # green sleep-mask band: fill and diamond print stay inside the head outline
    BD = .58 if NAP else 0     # napping: the mask is pulled down over his eyes
    band = spline([(-1.04, -.66 + BD), (0, -.8 + BD), (1.04, -.66 + BD), (1.02, -.36 + BD), (0, -.48 + BD), (-1.02, -.36 + BD)], n=10)
    hm = np.asarray(mask_of(head)) > 0; bm_ = hm & (np.asarray(mask_of(band)) > 0)
    clip_paint_m(img, bm_, lambda d, l: d.polygon(band, fill=(92, 172, 118, 255)))
    clip_paint_m(img, bm_, lambda d, l: [d.line([P(i * .2, -.85 + BD), P(i * .2 + .32, -.3 + BD)], fill=(56, 104, 70, 255), width=int(.028 * R)) or d.line([P(i * .2, -.3 + BD), P(i * .2 + .32, -.85 + BD)], fill=(56, 104, 70, 255), width=int(.028 * R)) for i in range(-7, 7)])
    clip_paint_m(img, bm_, lambda d, l: [d.line(spline([(-1.1, y + BD), (0, y + BD - .14), (1.1, y + BD)], n=12, closed=False), fill=(40, 80, 54, 255), width=int(.035 * R)) for y in (-.66, -.37)])
    for s in ((-1, 1) if not NAP else ()):
        q = P(s * .3, -.56 + BD); d = ImageDraw.Draw(img); d.ellipse([q[0] - .14 * R, q[1] - .08 * R, q[0] + .14 * R, q[1] + .08 * R], fill=(246, 244, 234, 255), outline=INK, width=int(.022 * R)); d.ellipse([q[0] - .035 * R, q[1] - .035 * R, q[0] + .035 * R, q[1] + .035 * R], fill=INK)
    # face: half-closed eyes (black half-oval under a thick slanted lid), heavy wedge brows, small flat mouth
    d = ImageDraw.Draw(img)
    for (ex, ey), s in ((((-.27, -.02), -1), ((.25, -.04), 1)) if not (NAP or RIG) else ()):
        w0, w1 = P(ex - .15, ey - .06), P(ex + .15, ey + .14); d.chord([w0[0], w0[1] - .02 * R, w1[0], w1[1] + .04 * R], 0, 180, fill=(246, 240, 232, 255))
        a, b = P(ex - .11, ey + .0), P(ex + .11, ey + .16); d.pieslice([a[0], a[1] - .08 * R, b[0], b[1] - .08 * R], 0, 180, fill=INK)
        d.line([P(ex - .17, ey + .01 + s * .0), P(ex + .17, ey - .01)], fill=INK, width=int(.07 * R))
        d.polygon([P(ex - s * .2, ey - .3), P(ex + s * .14, ey - .26), P(ex + s * .16, ey - .19), P(ex - s * .2, ey - .24)], fill=INK)
    if NAP and FACE_PAINT:
        q = P(.02, .5); d.ellipse([q[0] - .07 * R, q[1] - .06 * R, q[0] + .07 * R, q[1] + .06 * R], fill=(70, 30, 36, 255), outline=INK, width=int(.03 * R))   # snoring
        for s in (-1, 1): d.polygon([P(s * .46, -.24), P(s * .1, -.2), P(s * .1, -.14), P(s * .46, -.18)], fill=INK)                          # relaxed brows
    elif FACE_PAINT: d.line(spline([(-.2, .47), (0, .45), (.2, .48)], n=8, closed=False), fill=INK, width=int(.055 * R))
    HS, DY = .72, .3                                  # head at 72 % size, sitting down on the collar
    hl = img.resize((int(W * HS), int(H * HS)), Image.LANCZOS); out = layer()
    out.alpha_composite(hl, (int(CX - CX * HS), int(CY - CY * HS + DY * R)))
    if RIG:
        EXTRA['head'] = side_head('ice') if SIDE else out; pr = layer(); soft(pr, blob(0, 0, .5, .5), (150, 230, 255, 255), .18, .5); ice_fist(pr, 0, 0, .27); EXTRA['prop'] = pr; return squeeze(body_img, bx, .6) if SIDE else body_img
    body_img.alpha_composite(out)
    img = body_img
    if NAP:   # arms folded across his chest
        for s_ in (1, -1):
            shade(img, tube(img, [(bx + s_ * .52, top + .42), (bx + s_ * .62, 1.75), (bx - s_ * .3, 1.62)], .12, PURP), .09, tone=(.6, .55, .75))
            disc(img, bx - s_ * .4, 1.6, .15, SKIN)
        return img
    if POSE == 'quit':  # hand up at the shoulder, holding the coat that hangs down his back
        shade(img, tube(img, [(bx - .6, top + .4), (-1.0, 1.75), (-.66, 1.08)], .12, PURP), .09, tone=(.6, .55, .75))
        disc(img, -.66, 1.0, .16, SKIN)
        return img
    # ---- front arm (left): raised, palm up, a big ice crystal forming over the hand (held props ~2x real size)
    shade(img, tube(img, [(bx - .6, top + .4), (-1.32, 1.72), (-1.18, 1.1)], .12, PURP), .09, tone=(.6, .55, .75))
    dd = ImageDraw.Draw(img); [dd.arc([P(-1.32 + o_ - .1, 1.72 - .1), P(-1.32 + o_ + .1, 1.72 + .1)], 300, 20, fill=(50, 26, 90, 255), width=int(.022 * R)) for o_ in (0, .05)]
    cf = tube(img, [(-1.2, 1.18), (-1.23, 1.34)], .135, (66, 36, 118, 255), ink=.03); shade(img, cf, .05, tone=(.6, .55, .75))
    for yy_ in (1.24, 1.32): disc(img, -1.09, yy_, .028, GOLD)
    soft(img, blob(-1.18, .45, .62, .75), (150, 230, 255, 255), .22, .75)
    hd = blob(-1.18, 1.04, .17, .17 * .95, ((3, .03, .4),)); disc(img, -1.18, 1.04, .17, SKIN); shade(img, hd, .07, tone=(.66, .56, .64), rimcol=(190, 240, 255))
    for (cx, cy, ln, wd, rot) in ((-1.18, .38, .62, .13, 0), (-1.42, .62, .4, .1, -.55), (-.94, .6, .42, .1, .5), (-1.26, .78, .26, .08, -.2), (-1.06, .8, .24, .08, .3)):
        pts = [(0, -ln), (wd, -ln * .55), (wd, ln * .45), (0, ln * .6), (-wd, ln * .45), (-wd, -ln * .55)]
        pp = [(cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)) for x, y in pts]
        poly = [P(*q) for q in pp]; inked(img, poly, (196, 238, 255, 255), w=.03, heavy=(.02, .02))
        clip_paint(img, poly, lambda d, l, pp=pp: d.polygon([P(*pp[0]), P(*pp[1]), P(*pp[2]), P((pp[0][0] + pp[3][0]) / 2, (pp[0][1] + pp[3][1]) / 2)], fill=(240, 252, 255, 255)))
    return img


GLOW = None     # L-mode layer: what glows on its own (lava); saved as LOOK_glow.png for the scene's emission
LRED, LORA, LYEL, LINK = (222, 58, 30, 255), (255, 128, 34, 255), (255, 214, 84, 255), (112, 18, 14, 255)
def lava_tex(m, rp, seed):
    """Cel-shaded molten lava over a bool mask m (rp = pixels per head unit): long downward strands shaded in bands
    (dark red at the edges -> red -> orange -> yellow-hot), dark contour lines between the bands, a few white glints."""
    h_, w_ = m.shape; rs_ = np.random.RandomState(seed)
    fl = ndi.gaussian_filter(rs_.rand(h_, w_).astype(np.float32), (.2 * rp, .04 * rp)); fl = (fl - fl.mean()) / (fl.std() + 1e-6)
    fl2 = ndi.gaussian_filter(rs_.rand(h_, w_).astype(np.float32), .05 * rp); fl2 = (fl2 - fl2.mean()) / (fl2.std() + 1e-6)
    dist = ndi.distance_transform_edt(m) / rp                                   # hotter toward the middle of the flow
    v = .75 * fl + .15 * fl2 + np.clip(dist / .09, 0, 1) * 1.6 - .9
    band = np.digitize(v, [-.7, .05, .75, 1.45])
    pal = np.array([(140, 22, 16), (214, 52, 28), (246, 100, 30), (255, 156, 44), (255, 226, 110)], np.float32)
    col = pal[band]
    cont = (band != np.roll(band, 1, 0)) | (band != np.roll(band, 1, 1))
    col[cont & (np.minimum(band, np.roll(band, 1, 0)) < 2)] = (112, 18, 14)
    pk = (fl2 > 2.1) & (band >= 3); col[ndi.binary_dilation(pk, iterations=max(1, int(.008 * rp)))] = (255, 248, 214)
    return col
def lava_flecks(d, x0_, y0_, x1_, y1_, n, seed, big=.05):
    """Flame-shaped flecks pointing up: orange teardrops with yellow hearts (the cel look of molten lava)."""
    rs_ = np.random.RandomState(seed)
    for _ in range(n):
        x_, y_ = rs_.uniform(x0_, x1_), rs_.uniform(y0_, y1_); w_ = rs_.uniform(.5, 1) * big; h_ = w_ * rs_.uniform(1.8, 3)
        for col_, k_ in ((LORA, 1.0), (LYEL, .5)):
            d.polygon([P(x_, y_ - h_ * k_), P(x_ + w_ * k_, y_ - h_ * k_ * .2), P(x_ + w_ * k_ * .7, y_ + w_ * k_ * .5), P(x_, y_ + w_ * k_ * .8), P(x_ - w_ * k_ * .7, y_ + w_ * k_ * .5), P(x_ - w_ * k_, y_ - h_ * k_ * .2)], fill=col_)
def lava_mask(img, m, seed, glow=150):
    """Paint a molten-lava region (bool mask): dark-red ink rim + banded lava texture; mark it in GLOW."""
    back = ndi.binary_dilation(m, iterations=max(1, int(.022 * R))) | (ndi.shift(m.astype(np.float32), (.03 * R, .025 * R), order=0) > .5)
    l = layer(); l.paste(Image.new('RGBA', (W, H), LINK), (0, 0), Image.fromarray((back * 255).astype(np.uint8))); img.alpha_composite(l)
    ys_, xs_ = np.nonzero(m); y0_, y1_, x0_, x1_ = ys_.min(), ys_.max() + 1, xs_.min(), xs_.max() + 1
    sub = m[y0_:y1_, x0_:x1_]; col = lava_tex(sub, R, seed)
    px = np.zeros((y1_ - y0_, x1_ - x0_, 4), np.uint8); px[..., :3] = col.astype(np.uint8); px[..., 3] = sub * 255
    l = layer(); l.paste(Image.fromarray(px, 'RGBA'), (int(x0_), int(y0_))); img.alpha_composite(l)
    g = np.asarray(GLOW).copy(); g[m] = np.maximum(g[m], glow); GLOW.paste(Image.fromarray(g))
def lava(img, poly, core=None):
    lava_mask(img, np.asarray(mask_of(poly)) > 0, len(poly))
def lava_fist(img, cx, cy, r, drips=()):
    """A fist turned into a lumpy mass of lava: a cluster of bubbles, with drips running off the bottom."""
    soft(img, blob(cx, cy, r * 1.9, r * 1.9), (255, 96, 30, 255), .2, .3)
    rs_ = np.random.RandomState(int(abs(cx) * 100)); m = np.asarray(mask_of(blob(cx, cy, r * .9, r * .8))) > 0
    for k in range(7):
        a_ = k / 7 * 2 * math.pi + rs_.uniform(-.3, .3); rr = r * rs_.uniform(.42, .62); dd = r * rs_.uniform(.5, .75)
        m |= np.asarray(mask_of(blob(cx + math.cos(a_) * dd, cy + math.sin(a_) * dd * .85, rr, rr * .9))) > 0
    for dx, ln in drips:
        m |= np.asarray(mask_of(spline([(cx + dx - .045, cy + r * .6), (cx + dx + .045, cy + r * .6), (cx + dx + .02, cy + r + ln * .6), (cx + dx + .05, cy + r + ln * .85), (cx + dx, cy + r + ln + .05), (cx + dx - .05, cy + r + ln * .85), (cx + dx - .02, cy + r + ln * .6)], n=8))) > 0
    lava_mask(img, m, int(abs(cy) * 100))

def magma_admiral():
    global GLOW
    img = layer(); GLOW = Image.new('L', (W, H), 0)
    MAR, MARD, RED, WHITE, GOLD, GOLDD, LIN = (142, 30, 36, 255), (100, 20, 28, 255), (206, 62, 44, 255), (247, 245, 250, 255), (232, 192, 70, 255), (176, 132, 38, 255), (214, 206, 196, 255)
    SK = (200, 146, 104, 255)
    bx = .06; top, bh, hw = .78, 2.15, .8           # broad and heavy: a wider bean
    cape = spline([(bx - .74, top + .12), (bx + .8, top + .12), (bx + 1.2, top + 1.4), (bx + 1.36, 4.05), (bx + .4, 4.2), (bx - .4, 4.22), (bx - 1.3, 4.04), (bx - 1.14, top + 1.4)])
    inked(img, cape, WHITE)
    le = spline([(bx - .65, top + .9), (bx + .7, top + .9), (bx + 1.0, 4.1), (bx - .2, 4.27), (bx - 1.05, 4.06)])
    clip_paint(img, cape, lambda d, l: (d.polygon(le, fill=LIN), d.line(le + [le[0]], fill=GOLD, width=int(.03 * R))))
    shade(img, cape, .34)
    # legs: maroon trousers in a wide power stance, black shoes
    hips = [(-.26 + bx * .5, 2.84), (.42 + bx * .5, 2.84)]
    for lg in (() if RIG else ([hips[0], (-.38, 3.95), (-.48, 4.98)], [hips[1], (.56, 3.95), (.66, 4.98)])):
        lm = tube(img, lg, .17, MAR)
        clip_paint_m(img, lm, lambda d, l, lg=lg: (d.line(spline([(lg[0][0], lg[0][1] + .3), (lg[1][0], lg[1][1]), (lg[2][0], lg[2][1] - .1)], n=12, closed=False), fill=(140, 44, 56, 255), width=int(.02 * R)),
                                                  d.line([P(lg[2][0] - .18, lg[2][1] - .08), P(lg[2][0] + .18, lg[2][1] - .1)], fill=MARD, width=int(.024 * R))))
        shade(img, lm, .13, tone=(.62, .52, .62))
    for x, s_ in (() if RIG else ((-.48, -1), (.66, 1))):
        sh_ = blob(x + s_ * .1, 5.1, .27, .1, ((2, .05, .3),)); inked(img, sh_, (26, 22, 30, 255), w=.03, heavy=(.02, .02))
        clip_paint(img, sh_, lambda d, l, x=x, s_=s_: (d.rectangle([P(x + s_ * .1 - .32, 5.15), P(x + s_ * .1 + .32, 5.3)], fill=(70, 64, 80, 255)), d.ellipse([P(x + s_ * .1 - .1, 5.03), P(x + s_ * .1 + .02, 5.07)], fill=(130, 124, 150, 255))))
    # back arm (screen right): hanging at his side, the fist melting into lava
    arm2 = [(bx + .72, top + .42), (1.16, 1.9), (1.1, 2.55)]
    if not RIG: shade(img, tube(img, arm2, .14, MAR), .1, tone=(.62, .52, .62))
    # body bean: maroon jacket over an open red floral shirt
    body = spline([(bx, top - .02), (bx + hw * .8, top + .05), (bx + hw * 1.02, top + .55), (bx + hw * 1.04, top + 1.4), (bx + hw * .92, top + bh - .2), (bx + hw * .45, top + bh + .02), (bx - hw * .42, top + bh + .03), (bx - hw * .94, top + bh - .2), (bx - hw * 1.04, top + 1.4), (bx - hw * 1.0, top + .55), (bx - hw * .78, top + .05)])
    inked(img, body, MAR, w=.055, heavy=(.1, .04))
    def jacket(d, l):
        V = [(bx - .4, top - .05), (bx + .42, top - .05), (bx + .04, top + 1.2)]
        d.polygon(spline(V, n=8), fill=RED)
        d.polygon(spline([(bx - .2, top - .05), (bx + .22, top - .05), (bx + .02, top + .42)], n=6), fill=SK)    # open collar: bare chest
        for k in range(3): d.line(spline([(bx - .06 - k * .05, top + .36 - k * .02), (bx - .14 - k * .05, top + .16), (bx - .07 - k * .05, top - .02)], n=8, closed=False), fill=(110, 70, 170, 255), width=int(.026 * R))   # purple flame tattoo
        rs_ = np.random.RandomState(9)
        for _ in range(14):   # orange flowers on the shirt
            u, v = rs_.uniform(-.32, .32), rs_.uniform(.35, 1.1)
            if abs(u) > .4 * (1.2 - v) + .02: continue
            x_, y_ = P(bx + u, top + v)
            for a_ in range(5): ox, oy = math.cos(a_ * 1.256) * .045 * R, math.sin(a_ * 1.256) * .045 * R; d.ellipse([x_ + ox - .03 * R, y_ + oy - .03 * R, x_ + ox + .03 * R, y_ + oy + .03 * R], fill=(244, 160, 60, 255))
            d.ellipse([x_ - .022 * R, y_ - .022 * R, x_ + .022 * R, y_ + .022 * R], fill=(255, 224, 120, 255))
        for s_ in (-1, 1):   # wide lapels with stitching
            lap = [(bx + s_ * .44, top - .04), (bx + s_ * .62, top + .1), (bx + s_ * .3, top + .55), (bx + s_ * .1, top + 1.1), (bx + s_ * .05, top + 1.18), (bx + s_ * .3, top + .45)]
            d.polygon(spline(lap, n=6), fill=MARD); dashes(d, [(bx + s_ * .52, top + .08), (bx + s_ * .28, top + .55), (bx + s_ * .1, top + 1.05)], (150, 60, 70, 255), int(.018 * R))
        for k in range(3):
            for s_ in (-1, 1):
                x_, y_ = P(bx + s_ * .4, top + 1.35 + k * .3); d.ellipse([x_ - .055 * R, y_ - .055 * R, x_ + .055 * R, y_ + .055 * R], fill=GOLD, outline=INK, width=int(.015 * R))
                d.ellipse([x_ - .02 * R, y_ - .03 * R, x_ + .005 * R, y_ - .005 * R], fill=(255, 240, 190, 255))
        for s_ in (-1, 1): d.line([P(bx + s_ * .3, top + 1.95), P(bx + s_ * .62, top + 1.92)], fill=MARD, width=int(.03 * R))     # pocket flaps
        d.line(spline([(bx - hw, top + bh - .3), (bx, top + bh - .06), (bx + hw, top + bh - .32)], n=12, closed=False), fill=MARD, width=int(.03 * R))
    clip_paint(img, body, jacket); shade(img, body, .3, tone=(.62, .52, .62))
    # pink rose pinned on his lapel
    rx_, ry_ = bx + .44, top + .5
    for k in range(5): a_ = k * 1.256; inked(img, blob(rx_ + math.cos(a_) * .07, ry_ + math.sin(a_) * .07, .075, .07), (236, 160, 196, 255), w=.02, heavy=(.01, .01))
    inked(img, blob(rx_, ry_, .055, .05), (206, 112, 156, 255), w=.018, heavy=(.01, .01))
    for s_ in (-1, 1): cp = spline([(bx + s_ * .36, top + .05), (bx + s_ * .9, .3), (bx + s_ * 1.0, top + .2), (bx + s_ * .8, top + .36)], n=10); inked(img, cp, WHITE, w=.04); shade(img, cp, .09)
    for s_, x in ((-1, bx - .66), (1, bx + .7)):
        d = ImageDraw.Draw(img)
        for i in range(9):
            fx = x - .22 + i * .055; d.line([P(fx, top + .2), P(fx + s_ * .02, top + .64)], fill=INK, width=int(.06 * R)); d.line([P(fx, top + .2), P(fx + s_ * .02, top + .62)], fill=GOLDD, width=int(.035 * R))
        ep = blob(x, top + .18, .33, .12, ((2, .04, .5),), rot=s_ * .25); inked(img, ep, GOLD, w=.035, heavy=(.02, .025)); shade(img, ep, .06, tone=(.78, .62, .6))
        disc(img, x - s_ * .22, top + .17, .05, GOLDD)
    # ---- head (painted at full size, then scaled like the ice admiral's)
    body_img, img = img, layer(); glow_body, GLOW_save = GLOW, None
    head = blob(0, .02, 1.0, 1.02, ((4, .03, .2), (3, .025, 1.2), (2, .02, 1.6)))
    inked(img, head, SK, w=.065, heavy=(.05, .06)); shade(img, head, .34, rim=.035, tone=(.66, .56, .62), rim_a=.5)
    d = ImageDraw.Draw(img)
    for s_ in (-1, 1): clip_paint(img, head, lambda d_, l, s_=s_: d_.polygon(spline([(s_ * 1.1, -.6), (s_ * .78, -.62), (s_ * .82, -.1), (s_ * 1.1, -.05)], n=6), fill=(22, 18, 26, 255)))   # short black sideburns
    clip_paint(img, head, lambda d_, l: d_.rectangle([P(-1.2, -.5), P(1.2, -.3)], fill=(150, 96, 70, 160)))   # the cap's shadow on his brow
    # face in the house style (like the ice admiral's): half-lidded eyes under lids tilted into a cool glare, clean wedge
    # brows angled down to the nose, a small set mouth, the black goatee, a simple burn scar on his left cheek (screen left)
    scar = blob(-.6, .22, .2, .3, ((3, .12, .5), (5, .06, 1.3)), rot=.3)
    clip_paint(img, head, lambda d_, l: d_.polygon(scar, fill=(168, 104, 80, 255)))
    clip_paint(img, head, lambda d_, l: [d_.ellipse([P(x_ - .035, y_ - .025), P(x_ + .035, y_ + .025)], fill=(222, 176, 146, 255)) for x_, y_ in ((-.66, .1), (-.56, .3), (-.64, .38))])
    for s_ in ((-1, 1) if FACE_PAINT else ()):
        ex, ey = s_ * .27, -.02
        w0, w1 = P(ex - .15, ey - .06), P(ex + .15, ey + .14); d.chord([w0[0], w0[1] - .02 * R, w1[0], w1[1] + .04 * R], 0, 180, fill=(246, 240, 232, 255))
        a_, b_ = P(ex - .11, ey + .0), P(ex + .11, ey + .16); d.pieslice([a_[0], a_[1] - .08 * R, b_[0], b_[1] - .08 * R], 0, 180, fill=INK)
        d.line([P(ex + s_ * .17, ey - .03), P(ex - s_ * .17, ey + .03)], fill=INK, width=int(.07 * R))              # lid tilted down toward the nose
        d.polygon([P(ex + s_ * .2, ey - .3), P(ex - s_ * .16, ey - .2), P(ex - s_ * .17, ey - .12), P(ex + s_ * .2, ey - .22)], fill=INK)   # wedge brow
    if FACE_PAINT: d.line(spline([(-.18, .5), (0, .47), (.18, .5)], n=8, closed=False), fill=INK, width=int(.055 * R))
    clip_paint(img, head, lambda d_, l: d_.polygon(spline([(-.26, .7), (0, .66), (.26, .7), (.2, .88), (0, 1.06), (-.2, .88)], n=8), fill=(18, 14, 20, 255)))   # black goatee (user reference)
    # white cap with a teal band, a blue emblem and a teal brim (sits over the head, not clipped)
    crown = spline([(-.98, -.5), (-.96, -1.02), (-.5, -1.32), (.5, -1.32), (.96, -1.02), (.98, -.5)], n=10)
    inked(img, crown, (244, 242, 236, 255), w=.05, heavy=(.03, .03)); shade(img, crown, .2, tone=(.74, .74, .86))
    clip_paint(img, crown, lambda d_, l: d_.polygon(spline([(-1.1, -.78), (1.1, -.78), (1.1, -.5), (-1.1, -.5)], n=4), fill=(58, 168, 154, 255)))
    clip_paint(img, crown, lambda d_, l: [d_.line(spline([(x_ - .06, -.8), (x_, -1.1), (x_ + .02, -1.4)], n=8, closed=False), fill=(46, 70, 140, 255), width=int(.07 * R)) for x_ in (-.12, .12)])   # two navy stripes over the crown
    disc(img, 0, -1.02, .13, (42, 106, 160, 255))
    brim = blob(0, -.46, 1.12, .14, ((2, .03, 0),)); inked(img, brim, (42, 138, 126, 255), w=.04, heavy=(.02, .03)); shade(img, brim, .05, tone=(.7, .7, .8))
    HS, DY = .72, .3
    hl = img.resize((int(W * HS), int(H * HS)), Image.LANCZOS); out = layer()
    out.alpha_composite(hl, (int(CX - CX * HS), int(CY - CY * HS + DY * R)))
    if RIG:
        EXTRA['head'] = side_head('magma') if SIDE else out; gb = GLOW; GLOW = Image.new('L', (W, H), 0); pr = layer(); lava_fist(pr, 0, 0, .23, drips=((-.08, .22), (.06, .34))); EXTRA['prop'] = (pr, GLOW); GLOW = gb; return squeeze(body_img, bx, .6) if SIDE else body_img
    body_img.alpha_composite(out); img = body_img
    lava_fist(img, 1.1, 2.68, .2, drips=((-.06, .3), (.08, .18)))
    # front arm (screen left): raised, the fist a ball of magma beside his head
    arm1 = [(bx - .72, top + .42), (-1.5, 1.75), (-1.32, 1.1)]
    shade(img, tube(img, arm1, .14, MAR), .1, tone=(.62, .52, .62))
    cf = tube(img, [(-1.34, 1.2), (-1.37, 1.36)], .15, MARD, ink=.03)
    lava_fist(img, -1.32, .98, .23, drips=((-.08, .22), (.06, .34)))
    return img


# ======================= generic figure builder for the supporting cast =======================
WHT = (247, 245, 250, 255); GLD, GLDD = (232, 192, 70, 255), (176, 132, 38, 255)
def g_cape(img, bx, top, col=WHT, lining=(214, 206, 196, 255), wide=1.0, trim=GLD):
    cape = spline([(bx - .68 * wide, top + .12), (bx + .74 * wide, top + .12), (bx + 1.12 * wide, top + 1.4), (bx + 1.28 * wide, 4.05), (bx + .4, 4.2), (bx - .35, 4.22), (bx - 1.2 * wide, 4.04), (bx - 1.05 * wide, top + 1.4)])
    inked(img, cape, col); le = spline([(bx - .6 * wide, top + .9), (bx + .66 * wide, top + .9), (bx + .92 * wide, 4.1), (bx - .2, 4.26), (bx - .96 * wide, 4.05)])
    clip_paint(img, cape, lambda d, l: (d.polygon(le, fill=lining), trim and d.line(le + [le[0]], fill=trim, width=int(.03 * R))))
    shade(img, cape, .33)
def g_legs(img, col, shoe=(30, 26, 36, 255), spread=1.0, crease=None):
    if RIG: return
    hips = [(-.24 * spread + .04, 2.86), (.4 * spread + .04, 2.86)]
    for lg in ([hips[0], (-.3 * spread, 3.95), (-.38 * spread, 4.98)], [hips[1], (.5 * spread, 3.95), (.56 * spread, 4.98)]):
        lm = tube(img, lg, .15, col)
        if crease: clip_paint_m(img, lm, lambda d, l, lg=lg: d.line(spline([(lg[0][0], lg[0][1] + .3), (lg[1][0], lg[1][1]), (lg[2][0], lg[2][1] - .1)], n=12, closed=False), fill=crease, width=int(.02 * R)))
        shade(img, lm, .12, tone=(.68, .62, .8))
    for x, s_ in ((-.38 * spread, -1), (.56 * spread, 1)):
        sh_ = blob(x + s_ * .1, 5.1, .25, .095, ((2, .05, .3),)); inked(img, sh_, shoe, w=.03, heavy=(.02, .02))
        clip_paint(img, sh_, lambda d, l, x=x, s_=s_: d.ellipse([P(x + s_ * .1 - .1, 5.03), P(x + s_ * .1 + .02, 5.07)], fill=(130, 124, 150, 255)))
def g_body(img, col, bx=.06, top=.78, bh=2.15, hw=.7, detail=None, tone=(.7, .64, .82)):
    body = spline([(bx, top - .02), (bx + hw * .8, top + .05), (bx + hw * 1.02, top + .55), (bx + hw * 1.04, top + 1.4), (bx + hw * .92, top + bh - .2), (bx + hw * .45, top + bh + .02), (bx - hw * .42, top + bh + .03), (bx - hw * .94, top + bh - .2), (bx - hw * 1.04, top + 1.4), (bx - hw * 1.0, top + .55), (bx - hw * .78, top + .05)])
    inked(img, body, col, w=.055, heavy=(.1, .04))
    if detail: clip_paint(img, body, detail)
    shade(img, body, .3, tone=tone); return body
def g_arm(img, kind, s_, col, hand, bx=.06, top=.78, hw=.7):
    """s_ = -1 screen-left arm, +1 screen-right arm."""
    if RIG: return (0, 0)
    sx = bx + s_ * (hw - .1); tone = (.66, .6, .78)
    pts = {'down': [(sx, top + .42), (sx + s_ * .2, 1.95), (sx + s_ * .16, 2.72)],
           'pocket': [(sx, top + .42), (sx + s_ * .36, 1.95), (sx + s_ * .02, 2.75)],
           'clasp': [(sx, top + .42), (sx + s_ * .22, 1.9), (bx + s_ * .1, 2.35)],
           'cross': [(sx, top + .42), (sx + s_ * .14, 1.75), (bx - s_ * .3, 1.62)],
           'shake': [(sx, top + .42), (sx + s_ * .5, 1.8), (sx + s_ * 1.05, 1.72)],
           'salute': [(sx, top + .42), (sx + s_ * .55, 1.0), (bx + s_ * .45, .45)],
           'cane': [(sx, top + .42), (sx + s_ * .24, 1.9), (sx + s_ * .3, 2.55)],
           'bars': [(sx, top + .42), (sx + s_ * .42, 1.45), (sx + s_ * .52, 1.2)]}[kind]
    shade(img, tube(img, pts, .12, col), .09, tone=tone)
    if kind != 'pocket' and hand: hd = blob(pts[-1][0], pts[-1][1] + .02, .15, .14); inked(img, hd, hand, w=.03, heavy=(.02, .025)); shade(img, hd, .06, tone=(.68, .58, .64))
    return pts[-1]
def g_epaulettes(img, bx=.06, top=.78, hw=.7, big=1.0):
    for s_, x in ((-1, bx - (hw - .06)), (1, bx + (hw - .06))):
        d = ImageDraw.Draw(img)
        for i in range(9):
            fx = x - .22 * big + i * .055 * big; d.line([P(fx, top + .2), P(fx + s_ * .02, top + .2 + .44 * big)], fill=INK, width=int(.06 * R)); d.line([P(fx, top + .2), P(fx + s_ * .02, top + .18 + .44 * big)], fill=GLDD, width=int(.035 * R))
        ep = blob(x, top + .18, .32 * big, .12, ((2, .04, .5),), rot=s_ * .25); inked(img, ep, GLD, w=.035, heavy=(.02, .025)); shade(img, ep, .06, tone=(.78, .62, .6))
def g_collar_points(img, bx=.06, top=.78, col=WHT):
    for s_ in (-1, 1): cp = spline([(bx + s_ * .34, top + .05), (bx + s_ * .86, .3), (bx + s_ * .96, top + .2), (bx + s_ * .76, top + .36)], n=10); inked(img, cp, col, w=.04); shade(img, cp, .09)
def g_suit(shirt=(240, 238, 246, 255), tie=(40, 36, 60, 255), lapel=None, bx=.06, top=.78, open_collar=False, buttons=3):
    def det(d, l):
        d.polygon(spline([(bx - .3, top - .05), (bx + .32, top - .05), (bx + .03, top + .85)], n=8), fill=shirt)
        if not open_collar: d.polygon(spline([(bx - .05, top + .02), (bx + .07, top + .02), (bx + .09, top + .7), (bx + .01, top + .8), (bx - .07, top + .7)], n=6), fill=tie)
        for s_ in (-1, 1): d.line(spline([(bx + s_ * .36, top - .02), (bx + s_ * .18, top + .55), (bx + s_ * .04, top + .9)], n=10, closed=False), fill=lapel or INK, width=int(.025 * R))
        for k in range(buttons): x_, y_ = P(bx + .02, top + 1.05 + k * .3); d.ellipse([x_ - .04 * R, y_ - .04 * R, x_ + .04 * R, y_ + .04 * R], fill=(20, 18, 26, 255))
    return det
def g_face(img, d, mood='calm', ex_y=-.02):
    """House face with real variety. mood: calm | kind | alert | smug | weary | shut (serene) | stern | angry."""
    lid = {'calm': .5, 'kind': .35, 'alert': 0, 'smug': .55, 'weary': .65, 'stern': .5, 'angry': .5}
    brow = {'calm': (.3, .3), 'kind': (.27, .34), 'alert': (.4, .42), 'smug': (.26, .36), 'weary': (.24, .33), 'shut': (.28, .32), 'stern': (.31, .24), 'angry': (.33, .15)}[mood]
    for s_ in (-1, 1):
        ex, ey = s_ * .27, ex_y
        if mood == 'shut': d.arc([P(ex - .13, ey - .08), P(ex + .13, ey + .1)], 20, 160, fill=INK, width=int(.05 * R))
        else:
            d.ellipse([P(ex - .15, ey - .13), P(ex + .15, ey + .15)], fill=(246, 240, 232, 255), outline=INK, width=int(.025 * R))
            d.ellipse([P(ex - .07, ey - .04), P(ex + .07, ey + .1)], fill=INK)
            if lid[mood]: d.chord([P(ex - .16, ey - .15), P(ex + .16, ey + .17)], 180, 360, fill=INK) if False else d.rectangle([P(ex - .17, ey - .16), P(ex + .17, ey - .16 + .3 * lid[mood])], fill=INK)
        if mood == 'smug' and s_ == 1: brow_ = (brow[0] + .08, brow[1] + .08)
        else: brow_ = brow
        d.polygon([P(ex + s_ * .2, ey - brow_[0]), P(ex - s_ * .16, ey - brow_[1]), P(ex - s_ * .17, ey - brow_[1] + .07), P(ex + s_ * .2, ey - brow_[0] + .07)], fill=INK)
    mouth = {'calm': [(-.16, .48), (0, .48), (.16, .48)], 'kind': [(-.2, .44), (0, .52), (.2, .44)], 'alert': [(-.1, .47), (0, .5), (.1, .47)], 'smug': [(-.18, .47), (.05, .5), (.24, .4)],
             'weary': [(-.16, .5), (0, .48), (.16, .52)], 'shut': [(-.16, .46), (0, .5), (.16, .46)], 'stern': [(-.18, .5), (0, .47), (.18, .5)], 'angry': [(-.2, .53), (0, .45), (.2, .53)]}[mood]
    d.line(spline(mouth, n=8, closed=False), fill=INK, width=int(.055 * R))
def g_head(img, skin, mood='calm', back=None, front=None, hat=None, face_extra=None, shape=None, shade_k=.34, tone=(.66, .56, .62)):
    """Paint a head at full size on its own layer: back (behind the head), the head, front (hair over the head, clipped), face, hat."""
    hl = layer()
    if back: back(hl)
    head = shape or blob(0, .02, 1.0, 1.03, HEAD_WOB)
    inked(hl, head, skin, w=.065, heavy=(.05, .06)); shade(hl, head, shade_k, rim=.03, tone=tone, rim_a=.45)
    if front: clip_paint(hl, head, front)
    d = ImageDraw.Draw(hl)
    if mood and FACE_PAINT: g_face(hl, d, mood)
    if face_extra: face_extra(hl, d, head)
    if hat: hat(hl)
    return hl
def g_place_head(body_img, hl, HS=.72, DY=.3):
    h2 = hl.resize((int(W * HS), int(H * HS)), Image.LANCZOS); out = layer(); out.alpha_composite(h2, (int(CX - CX * HS), int(CY - CY * HS + DY * R)))
    if RIG: EXTRA['head'] = side_head(BASE) if (SIDE and BASE == 'marine') else out; return      # marines also come in profile (they walk across the yard)
    body_img.alpha_composite(out)
def HU(x, y, HS=.72, DY=.3): return (x * HS, y * HS + DY)      # head units -> body units (after the head is scaled down)
def cap_marine(band=(58, 168, 154, 255), stripes=True, low=-.42):
    def f(hl):
        crown = spline([(-1.0, low - .02), (-.98, -1.0), (-.5, -1.3), (.5, -1.3), (.98, -1.0), (1.0, low - .02)], n=10)
        inked(hl, crown, (244, 242, 236, 255), w=.05, heavy=(.03, .03)); shade(hl, crown, .2, tone=(.74, .74, .86))
        if stripes: clip_paint(hl, crown, lambda d_, l: [d_.line(spline([(x_ - .06, -.75), (x_, -1.05), (x_ + .02, -1.4)], n=8, closed=False), fill=(46, 70, 140, 255), width=int(.07 * R)) for x_ in (-.12, .12)])
        clip_paint(hl, crown, lambda d_, l: d_.polygon(spline([(-1.1, low - .3), (1.1, low - .3), (1.1, low), (-1.1, low)], n=4), fill=band))
        brim = blob(0, low + .06, 1.12, .14, ((2, .03, 0),)); inked(hl, brim, (240, 238, 232, 255), w=.04, heavy=(.02, .03)); shade(hl, brim, .05, tone=(.7, .7, .8))
    return f

def marine():
    img = layer(); bx, top, hw = .06, .78, .66
    g_legs(img, WHT, crease=(200, 196, 220, 255))
    if POSE != 'shake': g_arm(img, 'down', 1, WHT, (214, 160, 120, 255), hw=hw)
    def det(d, l):   # sailor collar + blue neckerchief, a row of buttons
        d.polygon(spline([(bx - .4, top - .05), (bx + .42, top - .05), (bx + .03, top + .7)], n=8), fill=(226, 224, 234, 255))
        d.polygon([P(bx - .3, top + .02), P(bx + .32, top + .02), P(bx + .02, top + .5)], fill=(44, 86, 188, 255))
        d.polygon([P(bx - .02, top + .42), P(bx - .2, top + .95), P(bx - .02, top + .85), P(bx + .1, top + .97), P(bx + .08, top + .42)], fill=(44, 86, 188, 255))
        for k in range(3): x_, y_ = P(bx - .25, top + 1.1 + k * .32); d.ellipse([x_ - .035 * R, y_ - .035 * R, x_ + .035 * R, y_ + .035 * R], fill=(200, 196, 214, 255), outline=(150, 146, 170, 255))
    g_body(img, WHT, hw=hw, detail=det)
    hl = g_head(img, (214, 160, 120, 255), 'alert', hat=cap_marine(stripes=True))
    g_place_head(img, hl)
    if POSE == 'shake': g_arm(img, 'shake', 1, WHT, (214, 160, 120, 255), hw=hw)
    g_arm(img, 'down', -1, WHT, (214, 160, 120, 255), hw=hw)
    return img

def fleet_admiral():
    img = layer(); bx, top, hw = .06, .78, .78
    g_cape(img, bx, top, lining=(52, 34, 86, 255), wide=1.08)
    g_legs(img, WHT, crease=(200, 196, 220, 255))
    def det(d, l):
        for k in range(4):
            for s_ in (-1, 1): x_, y_ = P(bx + s_ * .26, top + .45 + k * .36); d.ellipse([x_ - .045 * R, y_ - .045 * R, x_ + .045 * R, y_ + .045 * R], fill=GLD[:3] + (255,), outline=INK, width=int(.012 * R))
        d.polygon([P(bx + .62, top + .2), P(bx + .8, top + .35), P(bx - .5, top + 1.9), P(bx - .68, top + 1.72)], fill=(128, 24, 58, 255))    # maroon sash
        for (mx, my, mc) in ((.42, .62, (230, 150, 50)), (.36, .95, (200, 60, 70)), (.5, 1.2, (150, 90, 200))):              # medals
            d.regular_polygon((P(bx + mx, top + my), .08 * R), 8, fill=mc + (255,), outline=INK); d.ellipse([P(bx + mx - .03, top + my - .03), P(bx + mx + .03, top + my + .03)], fill=(250, 220, 90, 255))
        d.line(spline([(bx - .6, top + .25), (bx - .52, top + .7), (bx - .36, top + 1.0)], n=8, closed=False), fill=GLD, width=int(.04 * R))   # gold rope
    g_arm(img, 'pocket', 1, WHT, None, hw=hw)
    g_body(img, WHT, hw=hw, detail=det)
    g_arm(img, 'pocket', -1, WHT, None, hw=hw)
    hcol = (214, 158, 118, 255)
    def back(hl):   # big black hair puffing out from under the cap on both sides
        for s_ in (-1, 1): inked(hl, blob(s_ * .92, -.2, .42, .55, ((4, .08, .3),)), (24, 20, 28, 255), w=.04, heavy=(.02, .02))
    def extra(hl, d, head):
        for s_ in (-1, 1):   # round glasses
            q = P(s_ * .27, .03); d.ellipse([q[0] - .2 * R, q[1] - .17 * R, q[0] + .2 * R, q[1] + .17 * R], outline=INK, width=int(.04 * R))
        d.line([P(-.07, .0), P(.07, .0)], fill=INK, width=int(.035 * R))
        d.polygon([P(-.4, .5), P(-.05, .38), P(.05, .38), P(.4, .5), P(.3, .56), P(0, .46), P(-.3, .56)], fill=(24, 20, 28, 255))    # moustache
    def hat(hl):
        cap_marine(band=(240, 238, 232, 255), stripes=False, low=-.38)(hl)
        gull = spline([(-.05, -1.25), (-.5, -1.6), (-.62, -1.52), (-.2, -1.3), (0, -1.42), (.2, -1.3), (.62, -1.52), (.5, -1.6), (.05, -1.25), (0, -1.1)], n=8)   # a gull perched on top
        inked(hl, gull, (248, 248, 244, 255), w=.035, heavy=(.02, .02)); ImageDraw.Draw(hl).ellipse([P(.06, -1.36), P(.12, -1.31)], fill=INK)
    hl = g_head(img, hcol, 'kind', back=back, face_extra=extra, hat=hat)
    g_epaulettes(img, hw=hw, big=1.15); g_collar_points(img)
    g_place_head(img, hl)
    # the long braided beard falls from his chin down over the uniform
    cx_, cy_ = HU(0, .62)
    for k in range(9):
        y_ = cy_ + .1 + k * .13; inked(img, blob(cx_ + .02 * math.sin(k), y_, .075, .07, ((2, .05, .2),)), (24, 20, 28, 255), w=.02, heavy=(.01, .01))
    disc(img, cx_, cy_ + .1 + 9 * .13, .05, (60, 170, 160, 255))
    inked(img, spline([(cx_ - .07, cy_ + 1.36), (cx_ + .07, cy_ + 1.36), (cx_, cy_ + 1.62)], n=6), (24, 20, 28, 255), w=.02, heavy=(.01, .01))
    return img

ELDERS = {
 'blond': dict(suit=(78, 22, 34, 255), skin=(222, 172, 126, 255), mood='smug', hair=(222, 196, 120, 255), beard=(222, 196, 120, 255), arms=('down', 'pocket'), open_collar=True),
 'robe':  dict(suit=(240, 236, 226, 255), skin=(222, 180, 150, 255), mood='shut', hair=None, beard=None, arms=('down', 'clasp'), robe=True, sword=True),
 'stache': dict(suit=(26, 24, 34, 255), skin=(214, 150, 120, 255), mood='angry', hair=None, beard=None, stache=True, arms=('clasp', 'clasp'), mark=True),
 'tall':  dict(suit=(30, 34, 70, 255), skin=(224, 180, 146, 255), mood='calm', hair=(236, 234, 236, 255), longhair=True, beard=(236, 234, 236, 255), longbeard=True, arms=('pocket', 'pocket')),
 'wig':   dict(suit=(22, 20, 28, 255), skin=(210, 150, 120, 255), mood='weary', hair=(236, 234, 236, 255), wig=True, beard=(236, 234, 236, 255), arms=('cane', 'down'), scar=True),
}
def elder():
    E_ = ELDERS[VAR]; img = layer(); bx, top, hw = .06, .78, .68
    g_legs(img, E_['suit'] if not E_.get('robe') else (236, 230, 216, 255), shoe=(20, 18, 24, 255))
    g_arm(img, E_['arms'][1], 1, E_['suit'], E_['skin'], hw=hw)
    if E_.get('robe'):
        det = lambda d, l: (d.polygon([P(bx - .3, top - .05), P(bx + .34, top - .05), P(bx - .1, top + 1.2)], fill=E_['skin']), d.line([P(bx + .34, top - .05), P(bx - .14, top + 1.25)], fill=(170, 164, 150, 255), width=int(.03 * R)),
                            d.rectangle([P(bx - .8, top + 1.3), P(bx + .8, top + 1.48)], fill=(120, 84, 52, 255)))
    else: det = g_suit(shirt=(240, 238, 246, 255), tie=(26, 22, 34, 255), lapel=(60, 56, 70, 255), open_collar=E_.get('open_collar', False))
    g_body(img, E_['suit'], hw=hw, detail=det, tone=(.66, .62, .78))
    def back(hl):
        if E_.get('longhair'): inked(hl, spline([(-1.05, -.6), (1.05, -.6), (1.0, 1.6), (.6, 1.8), (-.6, 1.8), (-1.0, 1.6)], n=10), E_['hair'], w=.04, heavy=(.02, .02))
        if E_.get('wig'):
            for s_ in (-1, 1):
                for k in range(4): inked(hl, blob(s_ * (.95 + .05 * (k % 2)), -.3 + k * .3, .22, .16), E_['hair'], w=.03, heavy=(.02, .02))
    def front(d, l):
        if E_.get('hair') and not E_.get('wig'): d.polygon(spline([(-1.2, -1.3), (1.2, -1.3), (1.1, -.55), (0, -.7), (-1.1, -.55)], n=10), fill=E_['hair'])
        if E_.get('wig'): d.polygon(spline([(-1.2, -1.3), (1.2, -1.3), (1.1, -.62), (0, -.8), (-1.1, -.62)], n=10), fill=E_['hair'])
        if E_.get('mark'): d.ellipse([P(.25, -.85), P(.55, -.6)], fill=(170, 80, 70, 255))
    def extra(hl, d, head):
        if E_.get('beard'):
            ln = 1.75 if E_.get('longbeard') else 1.12
            clip_paint(hl, blob(0, .5, 1.3, 1.8), lambda d_, l: d_.polygon(spline([(-.6, .55), (-.3, .66), (.3, .66), (.6, .55), (.4, .9), (0, ln), (-.4, .9)], n=8), fill=E_['beard']))
        if E_.get('stache'): d.polygon(spline([(-.85, .5), (-.4, .32), (0, .38), (.4, .32), (.85, .5), (.5, .58), (0, .47), (-.5, .58)], n=8), fill=(246, 244, 240, 255))
        if E_.get('scar'): d.line([P(.22, -.32), P(.4, .22)], fill=(170, 60, 60, 255), width=int(.04 * R))
        if E_.get('robe'):
            for s_ in (-1, 1): d.ellipse([P(s_ * .27 - .17, -.13), P(s_ * .27 + .17, .17)], outline=INK, width=int(.03 * R))
    hl = g_head(img, E_['skin'], E_['mood'], back=back, front=front, face_extra=extra)
    g_place_head(img, hl)
    if E_.get('sword') and not RIG:   # long sword held upright in front of him
        sw = spline([(-.92, .6), (-.84, .6), (-.8, 4.2), (-.92, 4.2)], n=4); inked(img, sw, (214, 178, 70, 255), w=.025, heavy=(.015, .015))
        inked(img, blob(-.88, 1.5, .14, .04), (60, 50, 40, 255), w=.02, heavy=(.01, .01))
    hand = g_arm(img, E_['arms'][0], -1, E_['suit'] if not E_.get('robe') else (236, 230, 216, 255), E_['skin'], hw=hw)
    if E_['arms'][0] == 'cane' and not RIG:   # a twisted wooden cane
        cane = spline([(hand[0] - .04, hand[1]), (hand[0] + .04, hand[1]), (hand[0] + .02, 5.05), (hand[0] - .06, 5.05)], n=4); inked(img, cane, (140, 96, 60, 255), w=.025, heavy=(.015, .015))
    return img

def ice_back():
    """The ice admiral from behind, riding the bicycle away (the bike itself is 3D in the scene)."""
    img = layer(); bx, top, hw = .08, .78, .66; PURP = (98, 58, 162, 255)
    for s_ in (() if POSE == 'ride' else (-1, 1)):   # legs bent down to the pedals (the 'ride' variant leaves them off: the scene pedals real legs)
        lm = tube(img, [(bx + s_ * .26, 2.8), (bx + s_ * .36, 3.55), (bx + s_ * .3, 4.3)], .15, WHT); shade(img, lm, .12)
        inked(img, blob(bx + s_ * .3, 4.42, .17, .1), (36, 30, 44, 255), w=.03, heavy=(.02, .02))
    g_arm(img, 'bars', -1, PURP, (141, 92, 62, 255), bx=bx, hw=hw); g_arm(img, 'bars', 1, PURP, (141, 92, 62, 255), bx=bx, hw=hw)
    g_body(img, WHT, bx=bx, hw=hw, bh=1.95, detail=lambda d, l: d.line(spline([(bx, top + .1), (bx + .02, top + 1.2), (bx, top + 1.9)], n=8, closed=False), fill=(200, 194, 220, 255), width=int(.025 * R)))
    def back(hl): pass
    hl = layer()
    curls = [(math.cos(a) * 1.0, -.1 + math.sin(a) * 1.0, .38) for a in np.linspace(0, 2 * math.pi, 14, endpoint=False)] + [(0, -.1, .8)]
    for x, y, r in curls: q = P(x, y); ImageDraw.Draw(hl).ellipse([q[0] - (r + .05) * R, q[1] - (r + .05) * R, q[0] + (r + .05) * R, q[1] + (r + .05) * R], fill=INK)
    for x, y, r in curls: q = P(x, y); ImageDraw.Draw(hl).ellipse([q[0] - r * R, q[1] - r * R, q[0] + r * R, q[1] + r * R], fill=(30, 26, 38, 255))
    band = spline([(-1.1, -.5), (1.1, -.5), (1.1, -.25), (-1.1, -.25)], n=4)
    clip_paint(hl, blob(0, -.1, 1.35, 1.35), lambda d_, l: d_.polygon(band, fill=(92, 172, 118, 255)))
    shade(hl, np.asarray(hl)[..., 3] > 0, .0, rim=.045, rimcol=(138, 120, 196), rim_a=.7)
    g_place_head(img, hl)
    return img


# ======================= OP10: the clone kids (winged, flaming, white-haired) and the scientist =======================
# Built from docs/ref/op10/clones_closeup.jpg, clones_ref.webp and genius_ref.webp. User: "add details to the clothing,
# they shouldn't ever be low poly": every garment gets seams, folds, stitching, trims and buttons.
LUNA_SKIN = (150, 96, 64, 255); LUNA_HAIR = (246, 244, 236, 255); WING = (30, 30, 44, 255); WING_MID = (48, 48, 66, 255); WING_HI = (86, 86, 112, 255)
def ln(d, pts, col, w=.022, n=12): d.line(spline(pts, n=n, closed=False), fill=col, width=max(1, int(w * R)))
def button(d, x, y, r, col=(250, 250, 250, 255), edge=(120, 116, 130, 255)):
    d.ellipse([P(x - r, y - r), P(x + r, y + r)], fill=col, outline=edge, width=max(1, int(.012 * R)))
    d.ellipse([P(x - r * .35 - .012, y - .012), P(x - r * .35 + .012, y + .012)], fill=edge); d.ellipse([P(x + r * .35 - .012, y - .012), P(x + r * .35 + .012, y + .012)], fill=edge)
def feather(img, base, ang, length, width, col, vane=WING_HI):
    ca, sa = math.cos(ang), math.sin(ang); px, py = -sa, ca
    pts = [(base[0] + ca * length * t + px * width * w, base[1] + sa * length * t + py * width * w) for t, w in ((0, -.6), (.35, -1), (.8, -.75), (1, 0), (.8, .75), (.35, 1), (0, .6))]
    f = spline(pts, n=8); inked(img, f, col, w=.035, heavy=(0, 0))
    clip_paint(img, f, lambda d, l: (d.line([P(base[0] + ca * length * .05, base[1] + sa * length * .05), P(base[0] + ca * length * .9, base[1] + sa * length * .9)], fill=vane, width=max(1, int(.022 * R))),
                                     d.polygon([P(base[0] + px * width * .9, base[1] + py * width * .9), P(base[0] + ca * length * .7 + px * width * .55, base[1] + sa * length * .7 + py * width * .55), P(base[0] + ca * length * .6, base[1] + sa * length * .6), P(base[0], base[1])], fill=WING_MID)))
def wings(img, bx, top, span=1.0, h=1.0):
    """Black wings folded behind the back (docs/ref/op10/clones_closeup.jpg): a clear wing shape whose leading edge rises above the
    shoulder, rows of feathers with scalloped tips (coverts, secondaries, long primaries), a cool sheen along the top edge."""
    for s_ in (-1, 1):
        X = lambda u: bx + s_ * u * span; Y = lambda v: top + v * h
        sil = spline([(X(.4), Y(.25)), (X(.6), Y(-.35)), (X(.95), Y(-.62)), (X(1.3), Y(-.45)), (X(1.52), Y(.2)), (X(1.62), Y(1.0)), (X(1.5), Y(1.85)), (X(1.25), Y(2.35)), (X(1.0), Y(2.05)), (X(.78), Y(1.4)), (X(.55), Y(.8))], n=14)
        m = np.asarray(mask_of(sil)) > 0
        tips = [(X(1.52 - .1 * k), Y(1.55 + .2 * k - .02 * k * k)) for k in range(6)]
        for (tx, ty) in tips: m |= np.asarray(mask_of(blob(tx, ty, .16 * span, .26 * h))) > 0
        ink_mask(img, m, WING, .05)
        l = layer(); d = ImageDraw.Draw(l)
        for k in range(7):    # long primaries: overlapping, tips scalloped along the bottom edge
            cx_, cy_ = X(1.45 - .11 * k), Y(1.0 + .18 * k); d.ellipse([P(cx_ - .2 * span, cy_ - .75 * h), P(cx_ + .2 * span, cy_ + .78 * h)], fill=(36, 36, 52, 255), outline=(16, 16, 24, 255), width=max(1, int(.02 * R)))
            d.arc([P(cx_ - .16 * span, cy_ + .2 * h), P(cx_ + .16 * span, cy_ + .74 * h)], 20, 160, fill=WING_HI, width=max(1, int(.02 * R)))
        for k in range(6):    # secondaries
            cx_, cy_ = X(1.32 - .12 * k), Y(.55 + .15 * k); d.ellipse([P(cx_ - .2 * span, cy_ - .42 * h), P(cx_ + .2 * span, cy_ + .45 * h)], fill=(44, 44, 62, 255), outline=(16, 16, 24, 255), width=max(1, int(.02 * R)))
            d.arc([P(cx_ - .15 * span, cy_ + .1 * h), P(cx_ + .15 * span, cy_ + .42 * h)], 20, 160, fill=WING_HI, width=max(1, int(.018 * R)))
        for row in range(2):  # coverts: two rows of small overlapping scallops along the top of the wing
            for k in range(8):
                cx_, cy_ = X(.68 + .11 * k + .05 * row), Y(-.28 + .05 * k + .22 * row + .015 * k * k)
                d.chord([P(cx_ - .1 * span, cy_ - .12 * h), P(cx_ + .1 * span, cy_ + .14 * h)], 0, 180, fill=(50 + 8 * row, 50 + 8 * row, 72 + 8 * row, 255), outline=(16, 16, 24, 255), width=max(1, int(.014 * R)))
                d.arc([P(cx_ - .07 * span, cy_ - .02 * h), P(cx_ + .07 * span, cy_ + .11 * h)], 30, 150, fill=(106, 112, 146, 255), width=max(1, int(.012 * R)))
        d.line([P(X(.55), Y(-.3)), P(X(.95), Y(-.55)), P(X(1.28), Y(-.4)), P(X(1.47), Y(.1))], fill=(120, 130, 170, 255), width=max(1, int(.035 * R)))      # sheen along the leading edge
        a = np.asarray(l).copy(); a[..., 3] = (a[..., 3] * m).astype(np.uint8); img.alpha_composite(Image.fromarray(a))
def flames(img, pts, scale=1.0, glow=None):
    """Lunarian fire: a red-orange tongue, an orange tongue and a yellow heart, each flame with two side licks and embers."""
    for (x, y, k) in pts:
        k *= scale
        for (sx_, sy_, kk) in ((-.22, .05, .55), (.24, .03, .6), (0, 0, 1.0)):
            cx, cy, kq = x + sx_ * k, y + sy_ * k, k * kk
            def tongue(sc):
                q = kq * sc; return spline([(cx - .3 * q, cy + .05 * q), (cx - .34 * q, cy - .42 * q), (cx - .16 * q, cy - .3 * q), (cx - .08 * q, cy - .95 * q), (cx + .1 * q, cy - .45 * q), (cx + .24 * q, cy - .7 * q), (cx + .32 * q, cy - .12 * q), (cx + .18 * q, cy + .1 * q)], n=10)
            o = tongue(1.0); inked(img, o, (230, 74, 28, 255), w=.025, heavy=(0, 0)); fill(img, tongue(.78), (255, 150, 38, 255)); fill(img, tongue(.5), (255, 226, 96, 255)); fill(img, tongue(.24), (255, 250, 214, 255))
            if glow is not None: ImageDraw.Draw(glow).polygon([tuple(q) for q in tongue(.85)], fill=150); ImageDraw.Draw(glow).polygon([tuple(q) for q in tongue(.45)], fill=255)
        d = ImageDraw.Draw(img)
        for (ex, ey) in ((-.4, -.9), (.45, -1.05), (.1, -1.3)): d.ellipse([P(x + ex * k - .03, y + ey * k - .03), P(x + ex * k + .03, y + ey * k + .03)], fill=(255, 200, 80, 255))
def hair_strands(hl, poly, col=(196, 196, 204, 255), n=10, top=-1.6, bot=-.4, spread=1.0):
    clip_paint(hl, poly, lambda d, l: [ln(d, [(-1.0 * spread + 2.0 * spread * k / (n - 1), top + .1), (-1.0 * spread + 2.0 * spread * k / (n - 1) + .06, (top + bot) / 2), (-1.0 * spread + 2.0 * spread * k / (n - 1) - .02, bot)], col, .018, 8) for k in range(n)])
def ink_mask(img, m, col, w=.045):
    """Fill a boolean mask with an even ink line round it."""
    grow = ndi.binary_dilation(m, iterations=max(1, int(w * .45 * R))); l = layer(); l.paste(Image.new('RGBA', (W, H), INK), (0, 0), Image.fromarray((grow * 255).astype(np.uint8))); img.alpha_composite(l)
    l = layer(); l.paste(Image.new('RGBA', (W, H), col), (0, 0), Image.fromarray((m * 255).astype(np.uint8))); img.alpha_composite(l)
def messy_hair(hl, tall=1.0, wide=1.0, seed=3, bangs=False):
    """Short white hair as loose pointed locks fanning from the crown (not a band): one inked mass, shadow under the locks."""
    rs_ = np.random.RandomState(seed); m = np.asarray(mask_of(blob(0, -.78, .96 * wide, .4))) > 0; locks = []
    for k in range(13):
        a = math.radians(192 + k * 156 / 12 + rs_.uniform(-5, 5)); L_ = rs_.uniform(.5, .82) * (tall if 220 < math.degrees(a) < 320 else .8)
        bxp, byp = math.cos(a) * .78 * wide, -.62 + math.sin(a) * .5; tx, ty = bxp + math.cos(a) * L_ * wide, byp + math.sin(a) * L_ * 1.05; nx, ny = -math.sin(a) * .2, math.cos(a) * .2
        lk = spline([(bxp - nx, byp - ny), ((bxp + tx) / 2 - nx * .6 + rs_.uniform(-.06, .06), (byp + ty) / 2 - ny * .6), (tx, ty), ((bxp + tx) / 2 + nx * .5, (byp + ty) / 2 + ny * .5), (bxp + nx, byp + ny)], n=6)
        m |= np.asarray(mask_of(lk)) > 0; locks.append((bxp, byp, tx, ty))
    if bangs:            # longer locks falling over the forehead, one across, and sideburns in front of the ears
        for (x0, x1, yb) in ((-.75, -.35, -.38), (-.4, .05, -.3), (-.02, .38, -.42), (.32, .72, -.36)): m |= np.asarray(mask_of(spline([(x0, -.9), (x1, -.9), ((x0 + x1) / 2 + .08, yb)], n=6))) > 0
        for s_ in (-1, 1): m |= np.asarray(mask_of(spline([(s_ * .78, -.7), (s_ * .98, -.68), (s_ * .95, .05), (s_ * .85, -.2)], n=6))) > 0
    for s_ in (-1, 1):   # bangs dipping onto the forehead and locks down past the ears
        m |= np.asarray(mask_of(spline([(s_ * .12, -.85), (s_ * .5, -.86), (s_ * .3, -.55)], n=6))) > 0
        m |= np.asarray(mask_of(spline([(s_ * .8 * wide, -.75), (s_ * 1.06 * wide, -.6), (s_ * 1.02 * wide, -.12), (s_ * .9 * wide, -.4)], n=6))) > 0
    ink_mask(hl, m, LUNA_HAIR); shade(hl, m, .12, tone=(.8, .8, .9))
    l = layer(); d = ImageDraw.Draw(l)
    for (bxp, byp, tx, ty) in locks: d.line([P(bxp * .6, byp + .05), P((bxp + tx) / 2, (byp + ty) / 2), P(tx * .92 + bxp * .08, ty * .92 + byp * .08)], fill=(190, 190, 202, 255), width=max(1, int(.02 * R)))
    a = np.asarray(l).copy(); a[..., 3] = (a[..., 3] * m).astype(np.uint8); hl.alpha_composite(Image.fromarray(a))
CLONES = {
 'cloneShark': dict(skin=(184, 128, 92, 255), body=(214, 222, 228, 255), hw=1.12, bh=2.36),
 'cloneHawk':  dict(skin=LUNA_SKIN, body=(248, 248, 250, 255), hw=.62, bh=2.32),
 'cloneSnake': dict(skin=LUNA_SKIN, body=(236, 246, 246, 255), hw=.6, bh=2.32),
 'cloneBear':  dict(skin=(116, 80, 62, 255), body=(26, 26, 40, 255), hw=1.08, bh=2.35),
}
def place_layer(lay, HS, DY=.3):
    """The same scale and offset g_place_head gives a head, for a layer painted in head space (the head's glow)."""
    mode = lay.mode; h2 = lay.resize((int(W * HS), int(H * HS)), Image.LANCZOS); out = Image.new(mode, (W, H), 0); out.paste(h2, (int(CX - CX * HS), int(CY - CY * HS + DY * R))); return out
def clone():
    global GLOW
    C = CLONES[BASE]; img = layer(); bx, top, hw, bh = .06, .78, C['hw'], C['bh']; GLOW = Image.new('L', (W, H), 0)
    big = BASE in ('cloneShark', 'cloneBear')     # the Lunarian fire burns BEHIND the back (user), rising past the shoulders and up behind the head
    wings(img, bx, top, span=1.15 if big else .85, h=1.25 if big else 1.0)
    flames(img, [(bx - hw * .82, top + .35, 1.9 if big else 1.55), (bx + hw * .82, top + .35, 1.9 if big else 1.55), (bx - hw * .35, top - .1, 1.7 if big else 1.4), (bx + hw * .35, top - .1, 1.7 if big else 1.4), (bx, top - .3, 2.5 if big else 2.2)], glow=GLOW)   # in front of the wings, behind the body and head
    SH_ = tuple(int(c * .8) for c in C['body'][:3]) + (255,); FOLD = tuple(int(c * .72) for c in C['body'][:3]) + (255,)
    if BASE == 'cloneShark':     # a pale grey-blue gi: crossed lapels with stitching, a black belt tied in a knot, the jacket skirt, folds
        def det(d, l):
            d.polygon([P(bx - .5, top - .05), P(bx + .55, top - .05), P(bx - .05, top + 1.15)], fill=C['skin'])
            for s_, x0 in ((1, bx + .62), (-1, bx - .55)):
                band = [P(x0, top - .08), P(x0 - s_ * .2, top - .08), P(bx - s_ * .1 - s_ * .2, top + 1.55), P(bx - s_ * .1, top + 1.55)]
                d.polygon(band, fill=(200, 210, 218, 255)); dashes(d, [(x0 - s_ * .03, top), (bx - s_ * .1 - s_ * .03, top + 1.5)], (150, 160, 172, 255), max(1, int(.012 * R)), .05, .04)
            for (a, b) in (((bx - .9, top + .35), (bx - .45, top + 1.4)), ((bx + .95, top + .4), (bx + .55, top + 1.45)), ((bx - 1.0, top + .9), (bx - .75, top + 1.45)), ((bx + 1.0, top + 1.0), (bx + .8, top + 1.5))): ln(d, [a, ((a[0] + b[0]) / 2 + .05, (a[1] + b[1]) / 2), b], FOLD, .022)
            d.rectangle([P(bx - 1.25, top + 1.55), P(bx + 1.25, top + 1.78)], fill=(36, 34, 40, 255)); ln(d, [(bx - 1.25, top + 1.66), (bx + 1.25, top + 1.66)], (70, 68, 78, 255), .012, 2)
            for s_ in (-1, 1): d.polygon([P(bx, top + 1.62), P(bx + s_ * .34, top + 1.5), P(bx + s_ * .34, top + 1.86), P(bx, top + 1.72)], fill=(46, 44, 52, 255), outline=INK)            # the bow of the knot
            d.ellipse([P(bx - .1, top + 1.56), P(bx + .1, top + 1.8)], fill=(56, 54, 62, 255), outline=INK)
            for s_ in (-1, 1): d.polygon([P(bx + s_ * .05, top + 1.76), P(bx + s_ * .22, top + 2.3), P(bx + s_ * .08, top + 2.32), P(bx - s_ * .04, top + 1.8)], fill=(46, 44, 52, 255), outline=INK)   # hanging ends
            ln(d, [(bx - .2, top + 1.8), (bx - .25, top + bh)], FOLD, .02); ln(d, [(bx - .9, top + 1.85), (bx - 1.0, top + bh - .1)], FOLD, .02); ln(d, [(bx + .85, top + 1.85), (bx + .95, top + bh - .1)], FOLD, .02)
            for s_ in (-1, 1): ln(d, [(bx + s_ * 1.0, top + .25), (bx + s_ * .88, top + .52), (bx + s_ * 1.05, top + .7)], FOLD, .02)          # shoulder seams
    elif BASE == 'cloneHawk':    # a white shirt with a tall popped collar, open neck, button placket, chest pocket; brown belt, gold buckle; black shorts
        def det(d, l):
            d.polygon([P(bx - .26, top - .05), P(bx + .3, top - .05), P(bx + .03, top + .78)], fill=C['skin']); ln(d, [(bx - .05, top + .15), (bx + .04, top + .5)], (120, 76, 50, 255), .015)
            for s_ in (-1, 1): d.polygon([P(bx + s_ * .26, top - .05), P(bx + s_ * .06, top + .72), P(bx + s_ * .2, top + .55), P(bx + s_ * .45, top + .1)], fill=(238, 238, 244, 255), outline=(176, 176, 192, 255))      # open placket edges
            ln(d, [(bx + .03, top + .78), (bx + .05, top + 1.55)], (200, 200, 212, 255), .02); [button(d, bx + .1, top + .95 + k * .2, .045) for k in range(3)]
            for s_ in (-1, 1): ln(d, [(bx + s_ * .55, top + .05), (bx + s_ * .6, top + .4)], (206, 206, 220, 255), .02)
            d.rectangle([P(bx - .45, top + .55), P(bx - .15, top + .85)], outline=(196, 196, 210, 255), width=max(1, int(.015 * R)))
            for (a, b) in (((bx - .5, top + .3), (bx - .25, top + 1.4)), ((bx + .55, top + .3), (bx + .35, top + 1.3)), ((bx - .55, top + 1.1), (bx - .4, top + 1.5)), ((bx + .55, top + 1.0), (bx + .45, top + 1.5))): ln(d, [a, ((a[0] + b[0]) / 2 - .04, (a[1] + b[1]) / 2), b], (206, 206, 220, 255), .02)
            d.rectangle([P(bx - .9, top + 1.25), P(bx + .9, top + bh + .2)], fill=(28, 26, 32, 255))                       # black shorts below the belt
            ln(d, [(bx + .05, top + 1.45), (bx + .1, top + 1.85)], (70, 68, 80, 255), .018); ln(d, [(bx - .5, top + 1.45), (bx - .38, top + 1.7)], (70, 68, 80, 255), .018); ln(d, [(bx + .55, top + 1.45), (bx + .45, top + 1.7)], (70, 68, 80, 255), .018)
            d.rectangle([P(bx - .9, top + 1.22), P(bx + .9, top + 1.42)], fill=(150, 98, 48, 255)); dashes(d, [(bx - .9, top + 1.25), (bx + .9, top + 1.25)], (96, 60, 26, 255), max(1, int(.01 * R)), .04, .03); dashes(d, [(bx - .9, top + 1.39), (bx + .9, top + 1.39)], (96, 60, 26, 255), max(1, int(.01 * R)), .04, .03)
            for x_ in (bx - .55, bx + .6): d.rectangle([P(x_ - .04, top + 1.19), P(x_ + .04, top + 1.45)], fill=(120, 76, 36, 255), outline=INK)      # belt loops
            d.rectangle([P(bx - .12, top + 1.18), P(bx + .2, top + 1.46)], fill=(222, 182, 72, 255), outline=INK, width=max(1, int(.015 * R))); d.rectangle([P(bx - .05, top + 1.25), P(bx + .13, top + 1.39)], fill=(150, 98, 48, 255))
    elif BASE == 'cloneSnake':   # a sleeveless white dress: round neck, a little ribbon at the chest, a seam under the bodice, pleats and a hem trim
        def det(d, l):
            d.chord([P(bx - .3, top - .25), P(bx + .34, top + .25)], 0, 180, fill=C['skin'])
            for s_ in (-1, 1): d.polygon([P(bx + .02, top + .3), P(bx + s_ * .12, top + .85), P(bx + s_ * .05, top + .86), P(bx, top + .35)], fill=(222, 236, 236, 255), outline=(150, 170, 174, 255))
            d.ellipse([P(bx - .05, top + .26), P(bx + .09, top + .36)], fill=(222, 236, 236, 255), outline=(150, 170, 174, 255))
            ln(d, [(bx - .6, top + .95), (bx + .02, top + 1.05), (bx + .65, top + .95)], (180, 200, 204, 255), .02)
            for k in range(-3, 4): ln(d, [(bx + k * .14, top + 1.1), (bx + k * .24, top + bh)], (196, 214, 218, 255), .018)
            ln(d, [(bx - .9, top + bh - .12), (bx + .9, top + bh - .12)], (170, 194, 198, 255), .02); dashes(d, [(bx - .9, top + bh - .06), (bx + .9, top + bh - .06)], (170, 194, 198, 255), max(1, int(.012 * R)), .05, .04)
    else:                        # black jacket: ribbed tall collar, a zip, a bevelled yellow star, yellow side bars, white paw prints, a ribbed hem
        def det(d, l):
            for k in range(3): d.rectangle([P(bx - .62, top - .05 + k * .13), P(bx + .66, top + .07 + k * .13)], fill=(36, 36, 52, 255), outline=(66, 66, 88, 255))
            ln(d, [(bx + .02, top + .35), (bx + .02, top + bh)], (90, 90, 110, 255), .025, 2)
            for k in range(26): y_ = top + .4 + k * .08; d.line([P(bx - .02, y_), P(bx + .06, y_)], fill=(130, 130, 150, 255), width=max(1, int(.012 * R)))
            st = [(bx + .7 * math.cos(math.radians(-90 + 36 * k)) * (1 if k % 2 == 0 else .42), top + 1.05 + .7 * math.sin(math.radians(-90 + 36 * k)) * (1 if k % 2 == 0 else .42)) for k in range(10)]
            d.polygon([P(*q) for q in st], fill=(214, 172, 40, 255)); d.polygon([P(bx + (q[0] - bx) * .78 - .02, top + 1.05 + (q[1] - top - 1.05) * .78 - .02) for q in st], fill=(242, 206, 74, 255)); d.line([P(*q) for q in st + st[:1]], fill=INK, width=max(1, int(.03 * R)))
            for s_ in (-1, 1):
                d.polygon([P(bx + s_ * .58, top + .9), P(bx + s_ * 1.05, top + .86), P(bx + s_ * 1.05, top + 1.05), P(bx + s_ * .62, top + 1.08)], fill=(232, 196, 64, 255), outline=INK)
                for j in range(2): d.line([P(bx + s_ * (.78 + j * .12), top + .9), P(bx + s_ * (.78 + j * .12), top + 1.04)], fill=INK, width=max(1, int(.015 * R)))
                cx_ = bx + s_ * .52; d.ellipse([P(cx_ - .17, top + 1.72), P(cx_ + .17, top + 1.98)], fill=(248, 248, 248, 255), outline=INK)
                for (ox, oy) in ((-.14, 1.6), (0, 1.55), (.14, 1.6)): d.ellipse([P(cx_ + ox - .05, top + oy - .05), P(cx_ + ox + .05, top + oy + .05)], fill=(248, 248, 248, 255), outline=INK)
                ln(d, [(bx + s_ * .98, top + .4), (bx + s_ * 1.02, top + bh - .2)], (56, 56, 76, 255), .02)
            for k in range(14): x_ = bx - 1.0 + k * .155; d.line([P(x_, top + bh - .22), P(x_, top + bh)], fill=(60, 60, 82, 255), width=max(1, int(.015 * R)))
    if BASE == 'cloneHawk':      # the tall popped collar, standing up behind the jaw on both sides
        for s_ in (-1, 1):
            cl = spline([(bx + s_ * .3, top + .15), (bx + s_ * .52, top - .55), (bx + s_ * .9, top - .42), (bx + s_ * .78, top + .18)], n=8); inked(img, cl, (244, 244, 250, 255), w=.04, heavy=(0, 0)); shade(img, cl, .1, tone=(.78, .78, .88))
            clip_paint(img, cl, lambda d, l, s_=s_: ln(d, [(bx + s_ * .55, top - .4), (bx + s_ * .62, top + .1)], (200, 200, 214, 255), .016))
    if BASE == 'cloneSnake':     # long straight hair hanging down the back, behind the body
        HSn = .8; q = lambda x, y: (x * HSn, y * HSn + .3)
        hp = spline([q(-1.12, -.3), q(1.12, -.3), q(1.16, 1.3), q(1.08, 1.95), q(.95, 2.3), q(.55, 2.15), q(.2, 2.35), q(-.2, 2.15), q(-.55, 2.35), q(-.95, 2.2), q(-1.1, 1.9), q(-1.16, 1.3)], n=14)
        inked(img, hp, (222, 234, 228, 255), w=.045, heavy=(0, 0)); shade(img, hp, .1, tone=(.78, .82, .88))
        clip_paint(img, hp, lambda d, l: [ln(d, [q(-1.1 + .22 * k, -.2), q(-1.12 + .23 * k, 1.0), q(-1.15 + .24 * k + .05 * math.sin(k), 2.3)], (170, 192, 190, 255), .016) for k in range(11)])
    g_body(img, C['body'], hw=hw, bh=bh, detail=det, tone=(.66, .64, .8))
    hg = Image.new('L', (W, H), 0)
    def back(hl):
        if BASE == 'cloneSnake':   # the crown of the long hair behind the head, down to the jaw (the rest hangs behind the body)
            hp = spline([(-1.1, -.55), (-.8, -1.25), (0, -1.42), (.8, -1.25), (1.1, -.55), (1.18, .55), (-1.18, .55)], n=14); inked(hl, hp, (222, 234, 228, 255), w=.045, heavy=(0, 0)); shade(hl, hp, .14, tone=(.78, .82, .88))
        if BASE == 'cloneBear':    # round bear ears on the hat
            for s_ in (-1, 1): inked(hl, blob(s_ * .74, -1.25, .32, .3), (246, 246, 246, 255), w=.04, heavy=(0, 0)); inked(hl, blob(s_ * .74, -1.25, .17, .15), (40, 40, 48, 255), w=.02, heavy=(0, 0))
    def front(d, l):
        if BASE == 'cloneSnake':   # a centre parting, the two halves sweeping down and out over the forehead, strands following the sweep and a shine band
            for s_ in (-1, 1):
                sw = [(s_ * .03, -1.5), (s_ * .03, -.98), (s_ * .3, -.86), (s_ * .62, -.7), (s_ * .95, -.42), (s_ * 1.25, -.2), (s_ * 1.25, -1.5)]
                d.polygon(spline(sw, n=12), fill=(222, 234, 228, 255))
                for k in range(5): t = k / 4; ln(d, [(s_ * (.08 + .05 * t), -1.4 + .1 * t), (s_ * (.3 + .3 * t), -1.1 + .1 * t), (s_ * (.62 + .25 * t), -.82 + .2 * t), (s_ * (.92 + .2 * t), -.5 + .18 * t)], (170, 192, 190, 255), .015, 10)
                ln(d, [(s_ * .2, -1.25), (s_ * .5, -1.08), (s_ * .78, -.82)], (252, 255, 254, 255), .045, 8)
            ln(d, [(0, -1.5), (0, -.98)], (170, 186, 186, 255), .022, 4)

        if BASE == 'cloneShark':   # two small white marks on the forehead
            for s_ in (-1, 1): d.ellipse([P(s_ * .16 - .07, -.62), P(s_ * .16 + .07, -.46)], fill=(250, 250, 250, 255), outline=INK)
    def hat(hl):
        if BASE == 'cloneShark': messy_hair(hl, tall=.7, wide=1.05, seed=5)
        if BASE == 'cloneHawk': messy_hair(hl, tall=.85, wide=.98, seed=3, bangs=True)
        if BASE == 'cloneBear':    # a white hat with black spots, pulled low, a seam and a brim band
            cr = spline([(-1.05, -.25), (-1.0, -1.05), (-.5, -1.35), (.5, -1.35), (1.0, -1.05), (1.05, -.25)], n=10); inked(hl, cr, (246, 246, 246, 255), w=.05, heavy=(0, 0)); shade(hl, cr, .12, tone=(.8, .8, .9))
            clip_paint(hl, cr, lambda d_, l: ([d_.ellipse([P(x_ - .13 * w_, y_ - .1 * w_), P(x_ + .13 * w_, y_ + .1 * w_)], fill=(30, 30, 38, 255)) for x_, y_, w_ in ((-.6, -.72, 1), (-.1, -1.05, .9), (.45, -.66, 1.1), (.75, -1.0, .7), (-.35, -.42, .8), (.2, -.38, .7), (-.85, -1.0, .6), (.15, -.8, .5))],
                                                d_.rectangle([P(-1.1, -.42), P(1.1, -.25)], fill=(226, 226, 232, 255)), ln(d_, [(0, -1.35), (0, -.42)], (196, 196, 206, 255), .015)))
            for s_ in (-1, 1): inked(hl, spline([(s_ * .95, -.3), (s_ * 1.25, -.2), (s_ * 1.2, .9), (s_ * .95, 1.0)], n=6), (220, 224, 230, 255), w=.03, heavy=(0, 0))
    def extra(hl, d, head):
        if BASE == 'cloneSnake':   # long side locks framing the face, tapering, with a soft wave at the ends
            for s_ in (-1, 1):
                lk = spline([(s_ * .8, -.62), (s_ * 1.12, -.5), (s_ * 1.18, .3), (s_ * 1.12, 1.0), (s_ * 1.2, 1.5), (s_ * 1.06, 1.85), (s_ * 1.0, 1.5), (s_ * .9, 1.0), (s_ * .86, .3)], n=12)
                inked(hl, lk, (222, 234, 228, 255), w=.035, heavy=(0, 0)); shade(hl, lk, .06, tone=(.78, .82, .88))
                clip_paint(hl, lk, lambda d_, l, s_=s_: ([ln(d_, [(s_ * (.9 + .08 * k), -.5), (s_ * (.95 + .07 * k), .5), (s_ * (.98 + .06 * k), 1.2), (s_ * (1.06 + .03 * k), 1.75)], (170, 192, 190, 255), .014, 10) for k in range(3)], ln(d_, [(s_ * 1.0, -.35), (s_ * 1.05, .2)], (252, 255, 254, 255), .03, 6)))
        if BASE == 'cloneShark':   # two lower tusks
            for s_ in (-1, 1): d.polygon([P(s_ * .46, .66), P(s_ * .3, .66), P(s_ * .4, .34)], fill=(250, 248, 240, 255), outline=INK)
        if BASE == 'cloneSnake':   # golden snake earrings: a U-shaped snake body hanging from the lobe, its head curling up at the front (snakegirl_ref.jpg)
            for s_ in (-1, 1):
                x0 = s_ * 1.02; u = [(x0, .18), (x0 + s_ * .02, .5), (x0 - s_ * .06, .78), (x0 - s_ * .22, .82), (x0 - s_ * .3, .62), (x0 - s_ * .28, .42)]
                ln(d, u, INK, .1, 14); ln(d, u, (232, 186, 56, 255), .065, 14); ln(d, u[1:4], (255, 230, 140, 255), .02, 8)
                hx, hy = x0 - s_ * .28, .36; d.ellipse([P(hx - .1, hy - .09), P(hx + .1, hy + .09)], fill=(232, 186, 56, 255), outline=INK, width=max(1, int(.015 * R)))
                d.ellipse([P(hx - .03, hy - .04), P(hx + .01, hy)], fill=INK); d.arc([P(hx - .07, hy - .02), P(hx + .07, hy + .07)], 10, 170, fill=INK, width=max(1, int(.012 * R)))
    hl = g_head(img, C['skin'], 'calm', back=back, front=front, hat=hat, face_extra=extra)
    HS = .8 if BASE in ('cloneHawk', 'cloneSnake') else .72
    g_place_head(img, hl, HS=HS)
    hgp = place_layer(hg, HS)
    if RIG: EXTRA['head'] = (EXTRA['head'], hgp)
    else: GLOW = Image.fromarray(np.maximum(np.asarray(GLOW), np.asarray(hgp)))
    if RIG and BASE == 'cloneHawk':   # the long black blade with white diagonal bands, a gold guard and a wrapped grip
        pr = layer(); bl = spline([(-.07, -2.7), (.07, -2.75), (.09, .0), (-.09, .0)], n=4); inked(pr, bl, (36, 38, 52, 255), w=.025, heavy=(0, 0))
        clip_paint(pr, bl, lambda d_, l: [d_.polygon([P(-.2, y_), P(.2, y_ - .12), P(.2, y_ - .04), P(-.2, y_ + .08)], fill=(226, 232, 244, 255)) for y_ in np.arange(-2.6, -.1, .32)])
        inked(pr, blob(0, 0, .3, .08), (222, 182, 72, 255), w=.02, heavy=(0, 0))
        gp = spline([(-.06, 0), (.06, 0), (.06, .55), (-.06, .55)], n=4); inked(pr, gp, (238, 238, 240, 255), w=.02, heavy=(0, 0))
        clip_paint(pr, gp, lambda d_, l: [d_.line([P(-.08, y_), P(.08, y_ + .06)], fill=(150, 150, 160, 255), width=max(1, int(.015 * R))) for y_ in np.arange(.05, .55, .09)])
        EXTRA['prop'] = pr
    return img
def genius():
    """The scientist (docs/ref/op10/genius_ref.webp): a very tall bald wrinkled head, wild white side hair, a pink ball nose, a white
    moustache, a long tongue, an apple hat floating on a stick; a lab coat over a pink polka-dot shirt (no backpack: user, that was one scene only)."""
    global GLOW
    img = layer(); bx, top, hw = .06, .78, .74; COAT = (248, 248, 252, 255); GLOW = Image.new('L', (W, H), 0)
    def det(d, l):
        d.polygon(spline([(bx - .42, top - .05), (bx + .44, top - .05), (bx + .3, top + 1.6), (bx - .28, top + 1.6)], n=8), fill=(236, 132, 150, 255))
        for (x_, y_) in ((-.2, .15), (.15, .25), (-.05, .5), (.25, .62), (-.25, .78), (.08, .95), (-.12, 1.2), (.22, 1.3)): d.ellipse([P(bx + x_ - .07, top + y_ - .07), P(bx + x_ + .07, top + y_ + .07)], fill=(196, 52, 70, 255))
        for s_ in (-1, 1):
            d.polygon([P(bx + s_ * .42, top - .05), P(bx + s_ * .75, top), P(bx + s_ * .48, top + .9), P(bx + s_ * .32, top + 1.7)], fill=(236, 236, 244, 255), outline=(180, 180, 196, 255))     # lapels
            button(d, bx + s_ * .5, top + 1.75, .055, (246, 246, 250, 255), (150, 150, 170, 255)); button(d, bx + s_ * .48, top + 2.05, .055, (246, 246, 250, 255), (150, 150, 170, 255))
            ln(d, [(bx + s_ * .75, top + .05), (bx + s_ * .95, top + .45)], (206, 206, 220, 255), .02)                                                                                     # shoulder seam
            d.rectangle([P(bx + min(s_ * .55, s_ * .95), top + 1.55), P(bx + max(s_ * .55, s_ * .95), top + 1.95)], outline=(186, 186, 200, 255), width=max(1, int(.018 * R)))              # coat pockets
        ln(d, [(bx - .65, top + 1.0), (bx - .55, top + 2.1)], (206, 206, 220, 255), .02); ln(d, [(bx + .7, top + 1.0), (bx + .6, top + 2.1)], (206, 206, 220, 255), .02)
    g_body(img, COAT, hw=hw, bh=2.3, detail=det)
    shape = spline([(-.82, .5), (-.9, -.4), (-.84, -1.3), (-.64, -1.9), (-.3, -2.12), (.3, -2.12), (.64, -1.9), (.84, -1.3), (.9, -.4), (.82, .5), (.45, .95), (-.45, .95)], n=14)
    def back(hl):
        for s_ in (-1, 1):   # wild white hair puffing out at the sides
            m = np.zeros((H, W), bool)
            for k, a in enumerate(np.linspace(-1.4, 1.4, 9)): m |= np.asarray(mask_of(blob(s_ * (.9 + .32 * math.cos(a)), -1.0 + .95 * math.sin(a), .3 + .04 * (k % 3), .24, ((5, .12, k),)))) > 0
            ink_mask(hl, m, (244, 244, 246, 255), .035); shade(hl, m, .1, tone=(.8, .8, .9))
            l = layer(); dd = ImageDraw.Draw(l); [dd.arc([P(s_ * (.9 + .32 * math.cos(a)) - .18, -1.0 + .95 * math.sin(a) - .12), P(s_ * (.9 + .32 * math.cos(a)) + .18, -1.0 + .95 * math.sin(a) + .12)], 200, 330, fill=(196, 196, 210, 255), width=max(1, int(.018 * R))) for a in np.linspace(-1.4, 1.4, 9)]
            a_ = np.asarray(l).copy(); a_[..., 3] = (a_[..., 3] * m).astype(np.uint8); hl.alpha_composite(Image.fromarray(a_))
        st = spline([(-.04, -2.08), (.04, -2.08), (.04, -2.55), (-.04, -2.55)], n=4); inked(hl, st, (130, 80, 50, 255), w=.02, heavy=(0, 0))                                                # the stick and the apple hat
        ap = spline([(-.72, -2.5), (-.82, -2.82), (-.48, -3.08), (0, -2.92), (.48, -3.08), (.82, -2.82), (.72, -2.5)], n=12); inked(hl, ap, (214, 46, 62, 255), w=.04, heavy=(0, 0)); shade(hl, ap, .15, tone=(.78, .6, .66))
        clip_paint(hl, ap, lambda d_, l: (d_.rectangle([P(-1, -2.62), P(1, -2.5)], fill=(150, 80, 40, 255)), d_.ellipse([P(-.5, -2.95), P(-.25, -2.82)], fill=(255, 150, 160, 255))))
        lf = blob(.3, -3.08, .2, .08, rot=-.4); inked(hl, lf, (90, 180, 70, 255), w=.02, heavy=(0, 0)); inked(hl, spline([(-.02, -2.92), (.03, -2.92), (.05, -3.12), (.0, -3.12)], n=4), (110, 70, 40, 255), w=.015, heavy=(0, 0))
    def front(d, l):
        for k in range(5): ln(d, [(-.45, -1.55 + k * .2), (0, -1.6 + k * .2), (.45, -1.55 + k * .2)], (200, 160, 130, 255), .018)                                                  # forehead wrinkles
        for s_ in (-1, 1): ln(d, [(s_ * .12, -1.0), (s_ * .16, -.3), (s_ * .1, .05)], (206, 168, 138, 255), .018)
    def extra(hl, d, head):
        for s_ in (-1, 1): d.ellipse([P(s_ * .52 - .16, .08), P(s_ * .52 + .16, .26)], fill=(240, 150, 150, 255))                                                                  # blush
        tg = spline([(-.15, .52), (.15, .52), (.2, 1.25), (0, 1.45), (-.2, 1.25)], n=10); inked(hl, tg, (236, 110, 130, 255), w=.03, heavy=(0, 0)); clip_paint(hl, tg, lambda d_, l: ln(d_, [(0, .6), (0, 1.25)], (196, 70, 96, 255), .02))
        ms = spline([(-.75, .5), (-.4, .3), (0, .36), (.4, .3), (.75, .5), (.5, .58), (0, .5), (-.5, .58)], n=8); inked(hl, ms, (246, 246, 248, 255), w=.03, heavy=(0, 0))
        inked(hl, blob(0, .18, .2, .18), (240, 130, 150, 255), w=.03, heavy=(0, 0)); d.ellipse([P(-.08, .08), P(0, .15)], fill=(255, 210, 220, 255))                                 # ball nose
    hl = g_head(img, (240, 212, 178, 255), 'calm', back=back, front=front, face_extra=extra, shape=shape)
    g_place_head(img, hl)
    return img

def warden():
    """The poison warden (OP11) in the duel video's style (like the admirals): a huge man in a long black double-breasted
    coat, bat wings, a tall turned-up collar, a maroon inner collar with yellow badges and a black tie, grey buttons, a brown
    belt, a gold cord from his shoulder; head: black peaked cap with a gold winged badge, two big curved horns with white
    stripes, black hair, pointed ears, a full black beard round the jaw, blue tear marks under the eyes. Limbs, hands and the
    face's eyes, brows and mouth come from the rig (op09_render RIGS['warden'])."""
    img = layer(); bx, top, hw = .06, .78, .86
    COAT, COATL, MAROON, YEL, BUT, BELT, CORD = (38, 38, 54, 255), (64, 66, 92, 255), (132, 36, 62, 255), (240, 196, 56, 255), (150, 152, 168, 255), (122, 78, 42, 255), (222, 200, 128, 255)
    WING = (44, 34, 62, 255)
    for s_ in (-1, 1):            # bat wings behind everything: three scalloped points, two ribs
        wing = spline([(bx + s_ * .5, top + .25), (bx + s_ * 1.3, top - .25), (bx + s_ * 2.15, top - .05), (bx + s_ * 2.3, top + .9), (bx + s_ * 2.0, top + .7),
                       (bx + s_ * 1.85, top + 1.45), (bx + s_ * 1.55, top + 1.12), (bx + s_ * 1.3, top + 1.85), (bx + s_ * 1.02, top + 1.45), (bx + s_ * .62, top + 1.7)], n=12)
        inked(img, wing, WING); shade(img, wing, .25, tone=(.72, .66, .84))
        clip_paint(img, wing, lambda d, l, s_=s_: [d.line(spline([(bx + s_ * 1.25, top - .2), (bx + s_ * x_, top + y_)], n=4, closed=False), fill=(70, 58, 96, 255), width=int(.03 * R)) for x_, y_ in ((1.85, 1.4), (1.3, 1.8))])
    for s_ in (-1, 1):            # the tall turned-up coat collar, standing behind the head
        cp = spline([(bx + s_ * .3, top + .1), (bx + s_ * .62, top - .55), (bx + s_ * .98, top - .62), (bx + s_ * .95, top + .25), (bx + s_ * .6, top + .45)], n=10)
        inked(img, cp, COAT); shade(img, cp, .12, tone=(.7, .66, .84))
    g_legs(img, (30, 30, 44, 255), shoe=(20, 18, 26, 255), spread=1.15)
    def det(d, l):
        d.polygon(spline([(bx - .46, top - .05), (bx + .48, top - .05), (bx + .03, top + .78)], n=8), fill=MAROON)            # maroon inner collar
        d.polygon(spline([(bx - .07, top + .05), (bx + .09, top + .05), (bx + .1, top + .62), (bx + .01, top + .74), (bx - .08, top + .62)], n=6), fill=(26, 24, 34, 255))   # black tie
        for s_ in (-1, 1):
            q = P(bx + s_ * .3, top + .16); d.rectangle([q[0] - .085 * R, q[1] - .085 * R, q[0] + .085 * R, q[1] + .085 * R], fill=YEL, outline=INK, width=int(.016 * R))
            d.line([P(bx + s_ * .3, top + .1), P(bx + s_ * .3, top + .23)], fill=INK, width=int(.02 * R)); d.line([P(bx + s_ * .26, top + .14), P(bx + s_ * .34, top + .14)], fill=INK, width=int(.02 * R))
            d.line(spline([(bx + s_ * .5, top - .04), (bx + s_ * .3, top + .5), (bx + s_ * .06, top + .82)], n=10, closed=False), fill=COATL, width=int(.04 * R))   # lapel edge
        for k in range(5):        # two columns of grey buttons
            for s_ in (-1, 1):
                x_, y_ = P(bx + s_ * .3, top + 1.0 + k * .34); d.ellipse([x_ - .065 * R, y_ - .065 * R, x_ + .065 * R, y_ + .065 * R], fill=BUT, outline=INK, width=int(.014 * R))
                d.ellipse([x_ - .03 * R, y_ - .035 * R, x_, y_ - .01 * R], fill=(214, 216, 228, 255))
        by = top + 1.6; d.rectangle([P(bx - 1.2, by - .09), P(bx + 1.2, by + .09)], fill=BELT)                              # belt, buckle
        for k in range(-5, 6): d.line([P(bx + k * .19, by - .09), P(bx + k * .19, by + .09)], fill=(84, 52, 28, 255), width=int(.02 * R))
        bq = P(bx + .02, by); d.rectangle([bq[0] - .13 * R, bq[1] - .11 * R, bq[0] + .13 * R, bq[1] + .11 * R], fill=YEL, outline=INK, width=int(.018 * R))
        d.rectangle([bq[0] - .06 * R, bq[1] - .04 * R, bq[0] + .06 * R, bq[1] + .04 * R], fill=BELT)
        d.line([P(bx + .02, top + .82), P(bx + .02, by - .09)], fill=(22, 20, 30, 255), width=int(.02 * R)); d.line([P(bx + .02, by + .09), P(bx + .02, top + 2.8)], fill=(22, 20, 30, 255), width=int(.02 * R))
        for k, dy in enumerate((0, .16)):   # the gold cord, looped twice from his right shoulder (screen left) across the chest
            d.line(spline([(bx - .66, top + .18 + dy * .3), (bx - .5, top + .7 + dy), (bx - .2, top + .86 + dy), (bx - .1, top + .7 + dy * .5)], n=12, closed=False), fill=INK, width=int(.075 * R))
            d.line(spline([(bx - .66, top + .18 + dy * .3), (bx - .5, top + .7 + dy), (bx - .2, top + .86 + dy), (bx - .1, top + .7 + dy * .5)], n=12, closed=False), fill=CORD, width=int(.045 * R))
        for s_ in (-1, 1): d.line(spline([(bx + s_ * .7, top + 1.9), (bx + s_ * .74, top + 2.6), (bx + s_ * .78, top + 3.3)], n=8, closed=False), fill=(24, 24, 36, 255), width=int(.025 * R))   # coat folds
        d.line([P(bx + .02, by + .09), P(bx + .02, top + 3.5)], fill=(22, 20, 30, 255), width=int(.02 * R))
    g_body(img, COAT, bx=bx, top=top, bh=3.55, hw=hw, detail=det, tone=(.66, .64, .82))      # the long coat reaches his shins
    SK = (230, 196, 150, 255); HAIR = (22, 20, 30, 255)
    def back(hl):                 # black hair puffing out at the sides, and pointed ears
        for s_ in (-1, 1):
            inked(hl, blob(s_ * .9, -.05, .4, .62, ((4, .07, .3),)), HAIR, w=.04, heavy=(.02, .02))
            ear = spline([(s_ * .92, -.05), (s_ * 1.45, -.42), (s_ * 1.18, .22), (s_ * .95, .3)], n=8); inked(hl, ear, SK, w=.05, heavy=(.02, .02)); shade(hl, ear, .08, tone=(.7, .58, .6))
    def extra(hl, d, head):
        beard = spline([(-1.0, .1), (-.78, .42), (-.48, .66), (-.22, .72), (0, .7), (.22, .72), (.48, .66), (.78, .42), (1.0, .1), (1.04, .62), (.82, 1.0), (.5, 1.2), (.22, 1.14), (0, 1.3), (-.22, 1.14), (-.5, 1.2), (-.82, 1.0), (-1.04, .62)], n=10)      # a band along the jaw, the mouth left clear
        inked(hl, beard, HAIR, w=.05, heavy=(.02, .02))
        clip_paint(hl, beard, lambda d_, l: [d_.line(spline([(x_, .82), (x_ + .04, 1.0), (x_, 1.14)], n=6, closed=False), fill=(48, 44, 62, 255), width=int(.025 * R)) for x_ in (-.55, -.3, .3, .55)])
        for s_ in (-1, 1):        # blue tear marks under the eyes
            drop = spline([(s_ * .27, .14), (s_ * .31, .28), (s_ * .29, .4), (s_ * .25, .4), (s_ * .23, .28)], n=6); inked(hl, drop, (110, 176, 232, 255), w=.03, heavy=(.01, .01))
    def hat(hl):
        for s_ in (-1, 1):        # horns curving up and out from the sides of the cap, white stripes at the base
            horn = spline([(s_ * .8, -.62), (s_ * 1.2, -.62), (s_ * 1.68, -.82), (s_ * 2.02, -1.3), (s_ * 2.1, -1.88), (s_ * 1.84, -1.4), (s_ * 1.5, -1.08), (s_ * 1.0, -.98), (s_ * .78, -.95)], n=10)      # out to the side, then up
            inked(hl, horn, (34, 32, 46, 255), w=.05, heavy=(.02, .02)); shade(hl, horn, .1, tone=(.72, .7, .86))
            clip_paint(hl, horn, lambda d_, l, s_=s_: [d_.line([P(s_ * (1.08 + k * .2), -.5 - k * .06), P(s_ * (1.0 + k * .2), -1.12 - k * .08)], fill=(240, 240, 246, 255), width=int(.08 * R)) for k in range(3)])
        crown = spline([(-.98, -.42), (-1.02, -.95), (-.62, -1.38), (.62, -1.38), (1.02, -.95), (.98, -.42)], n=10)
        inked(hl, crown, (34, 34, 48, 255), w=.05, heavy=(.03, .03)); shade(hl, crown, .18, tone=(.7, .7, .86))
        clip_paint(hl, crown, lambda d_, l: d_.line([P(-1.1, -.62), P(1.1, -.62)], fill=(214, 172, 60, 255), width=int(.04 * R)))
        d_ = ImageDraw.Draw(hl)   # gold winged badge
        for s_ in (-1, 1): inked(hl, spline([(s_ * .08, -.98), (s_ * .48, -1.08), (s_ * .38, -.95), (s_ * .1, -.9)], n=6), (240, 196, 56, 255), w=.03, heavy=(.01, .01))
        disc(hl, 0, -.96, .11, (240, 196, 56, 255))
        brim = blob(0, -.4, 1.1, .13, ((2, .03, 0),)); inked(hl, brim, (26, 26, 38, 255), w=.04, heavy=(.02, .03))
    hl = g_head(img, SK, 'angry', back=back, face_extra=extra, hat=hat)
    g_place_head(img, hl, HS=.8, DY=.22)
    return img

def surgeon():
    """The surgeon with the room power (OP11) in the duel video's style: an open long navy coat over a yellow top with the black
    grinning emblem, cream trousers, dark sideburns, a small goatee, two gold rings in each ear, tired lines under the eyes, and
    the white spotted fur hat with its fur band. The long sword is a 3D prop from the rig (RIGS['surgeon'] sword3d)."""
    img = layer(); bx, top, hw = .06, .78, .7
    NAVY, NAVYL, YEL, BLK = (34, 48, 128, 255), (120, 144, 226, 255), (240, 188, 34, 255), (24, 22, 34, 255)
    for s_ in (-1, 1):            # the coat's back panels hang behind, longer than the body
        tail = spline([(bx + s_ * .2, top + 1.4), (bx + s_ * .86, top + 1.3), (bx + s_ * .98, top + 3.1), (bx + s_ * .2, top + 3.2)], n=8)
        inked(img, tail, (24, 32, 92, 255)); shade(img, tail, .14, tone=(.7, .66, .84))
    g_legs(img, (232, 212, 170, 255), shoe=(26, 22, 30, 255))
    def det(d, l):
        d.polygon(spline([(bx - .34, top - .06), (bx + .36, top - .06), (bx + .32, top + 1.95), (bx - .3, top + 1.95)], n=6), fill=YEL)     # the yellow top in the opening
        d.polygon(spline([(bx - .3, top - .06), (bx + .32, top - .06), (bx + .26, top + .22), (bx - .24, top + .22)], n=4), fill=BLK)        # black neck
        d.rectangle([P(bx - .4, top + 1.95), P(bx + .42, top + 2.3)], fill=BLK)                                                                  # black shorts band
        lx, ly = bx + .01, top + .95                                                                                                              # the grinning emblem
        for a_ in (0.55, 2.59, 3.69, 5.73): d.line([P(lx, ly), P(lx + math.cos(a_) * .3, ly + math.sin(a_) * .3)], fill=BLK, width=int(.05 * R)); q = P(lx + math.cos(a_) * .32, ly + math.sin(a_) * .32); d.ellipse([q[0] - .045 * R, q[1] - .045 * R, q[0] + .045 * R, q[1] + .045 * R], fill=BLK)
        for r_, c_ in ((.19, BLK), (.155, YEL), (.135, BLK), (.11, YEL)): q = P(lx, ly); d.ellipse([q[0] - r_ * R, q[1] - r_ * R, q[0] + r_ * R, q[1] + r_ * R], fill=c_)
        for s_ in (-1, 1): q = P(lx + s_ * .04, ly - .03); d.ellipse([q[0] - .015 * R, q[1] - .022 * R, q[0] + .015 * R, q[1] + .022 * R], fill=BLK)
        d.arc([P(lx - .07, ly - .04), P(lx + .07, ly + .07)], 20, 160, fill=BLK, width=int(.025 * R))
        for s_ in (-1, 1):        # coat edges with the light trim
            d.line(spline([(bx + s_ * .36, top - .04), (bx + s_ * .36, top + 1.2), (bx + s_ * .42, top + 2.4)], n=8, closed=False), fill=NAVYL, width=int(.035 * R))
    def body_fn():
        return g_body(img, NAVY, bx=bx, top=top, bh=2.7, hw=hw, detail=det, tone=(.68, .64, .84))
    body_fn()
    for s_ in (-1, 1):            # the turned-up coat collar
        cp = spline([(bx + s_ * .28, top + .02), (bx + s_ * .78, top - .2), (bx + s_ * .86, top + .3), (bx + s_ * .5, top + .4)], n=8); inked(img, cp, (44, 60, 150, 255), w=.04); shade(img, cp, .08)
    SK = (232, 190, 150, 255); HAIR = (26, 24, 44, 255)
    def back(hl):
        for s_ in (-1, 1): inked(hl, blob(s_ * .86, .02, .34, .56, ((4, .06, .3),)), HAIR, w=.04, heavy=(.02, .02))
    def extra(hl, d, head):
        clip_paint(hl, head, lambda d_, l: d_.polygon(spline([(-.1, .86), (.12, .86), (.07, 1.12), (.0, 1.16), (-.06, 1.1)], n=6), fill=HAIR))      # goatee
        for s_ in (-1, 1):
            d.line(spline([(s_ * .14, .2), (s_ * .27, .24), (s_ * .4, .2)], n=6, closed=False), fill=(170, 120, 120, 255), width=int(.022 * R))   # tired lines
            for dy in (.18, .36):
                q = P(s_ * 1.02, dy); d.ellipse([q[0] - .07 * R, q[1] - .08 * R, q[0] + .07 * R, q[1] + .08 * R], outline=INK, width=int(.05 * R)); d.ellipse([q[0] - .07 * R, q[1] - .08 * R, q[0] + .07 * R, q[1] + .08 * R], outline=(230, 186, 60, 255), width=int(.028 * R))
    def hat(hl):                  # the white spotted fur hat: a tall dome, dark spots, a band of fur puffs
        dome = spline([(-1.0, -.44), (-1.08, -1.0), (-.9, -1.5), (-.4, -1.78), (.3, -1.8), (.86, -1.56), (1.08, -1.04), (1.0, -.44)], n=10)
        inked(hl, dome, (246, 246, 250, 255), w=.05, heavy=(.03, .03)); shade(hl, dome, .2, tone=(.74, .74, .88))
        rs_ = np.random.RandomState(3)
        for (x_, y_) in ((-.5, -1.5), (.15, -1.56), (.62, -1.3), (-.78, -1.02), (-.2, -1.08), (.4, -.92), (.85, -.8), (-.55, -.7)):
            clip_paint(hl, dome, lambda d_, l, x_=x_, y_=y_: d_.polygon(blob(x_, y_, .16, .11, ((3, .15, rs_.rand() * 3),)), fill=(30, 24, 34, 255)))
        for k in range(11):
            u = k / 10; inked(hl, blob(-1.02 + u * 2.04, -.46 + .08 * math.sin(u * math.pi), .14, .15, ((3, .05, k),)), (246, 246, 250, 255), w=.035, heavy=(.02, .02))
    hl = g_head(img, SK, 'smug', back=back, face_extra=extra, hat=hat)
    g_place_head(img, hl)
    return img

def straw_hat(low=-.56, tilt=0.0):
    """The straw hat: a low yellow dome, a red band, a wide brim with a few straw strokes."""
    def f(hl):
        STRAW, STRAWD, RED = (246, 206, 92, 255), (196, 150, 52, 255), (204, 36, 44, 255)
        crown = spline([(-.92, low), (-.9, low - .5), (-.55, low - .86), (.5, low - .88), (.9, low - .52), (.94, low)], n=10)
        inked(hl, crown, STRAW, w=.05, heavy=(.03, .03)); shade(hl, crown, .18, tone=(.78, .66, .6))
        clip_paint(hl, crown, lambda d_, l: d_.polygon(spline([(-1.0, low - .26), (1.0, low - .28), (1.0, low + .02), (-1.0, low + .02)], n=4), fill=RED))
        brim = blob(0, low + .06, 1.62, .24, ((2, .03, 0),), rot=tilt); inked(hl, brim, STRAW, w=.045, heavy=(.02, .03)); shade(hl, brim, .07, tone=(.74, .62, .56))
        clip_paint(hl, brim, lambda d_, l: [d_.line([P(x_, low - .1), P(x_ * 1.04, low + .2)], fill=STRAWD, width=int(.02 * R)) for x_ in (-1.3, -1.0, -.7, .7, 1.0, 1.3)])
    return f

HAIRL = [None]; FRINGEL = [None]
def rubber_kid(white=False, old=False):
    """The rubber hero, built like the warden card: ONE outline from the collar to the knees (vest or shirt, sash and shorts
    inside it, every detail painted within), a bold single hair shape, the hat behind or on the head; no loose pieces.
    Normal: open red vest with a dark lining and gold buttons, bare chest with the big X scar and abs, yellow sash with its knot,
    blue knee shorts with a white rolled cuff, shaggy black hair, straw hat, stitched scar under his left eye.
    white=True (docs/ref/op12/white_form_full_ref.jpg): white open shirt with gold buttons and a lace tie, short puffy sleeves,
    purple sash knotted at his left hip with a long tail flying out, white frilled shorts, white hair in one big mass of flame
    curls with swirls, the straw hat hanging behind his head (the smoke round him is a scene effect). Eyes, brows, mouth, arms,
    shins and sandals come from the rig (RIGS['rubberWhite'] gives the red ring eyes). old=True: shrivelled after it ends."""
    img = layer(); bx, top = .06, .8; hw = .6 if old else .72
    SK = (222, 188, 160, 255) if old else (240, 194, 146, 255); SKD = (204, 146, 108, 255)
    WH, LAV, LAVD = (252, 252, 255, 255), (214, 204, 244, 255), (160, 144, 214, 255)
    if white: TOP_, TOPD, LIN_ = WH, LAV, (226, 218, 248, 255)
    else: TOP_, TOPD, LIN_ = ((180, 56, 58, 255), (120, 30, 36, 255), (130, 30, 38, 255)) if old else ((222, 36, 44, 255), (150, 18, 30, 255), (140, 16, 28, 255))
    SASH, SASHD = ((150, 100, 204, 255), (104, 66, 160, 255)) if white else ((250, 204, 56, 255), (204, 152, 30, 255))
    SH_, SHD = (WH, LAV) if white else (((84, 102, 158, 255), (58, 72, 120, 255)) if old else ((48, 94, 200, 255), (28, 60, 146, 255)))
    HAIR = WH if white else ((204, 204, 212, 255) if old else (22, 20, 32, 255)); GOLD = (242, 198, 64, 255)
    bh = 3.0                                    # knee-length shorts: less bare leg, a sturdier figure
    if white:                                   # the sash tail flies out from his left hip (screen right), behind the body
        tail = spline([(bx + .55, top + 1.48), (bx + 1.1, top + 1.5), (bx + 1.6, top + 1.7), (bx + 2.1, top + 1.72), (bx + 2.5, top + 1.95), (bx + 2.2, top + 2.12), (bx + 2.45, top + 2.4), (bx + 1.95, top + 2.42), (bx + 1.5, top + 2.2), (bx + 1.0, top + 2.15), (bx + .6, top + 1.95)], n=10)
        inked(img, tail, SASH); shade(img, tail, .3, tone=(.7, .62, .86))
        clip_paint(img, tail, lambda d_, l: [d_.line(spline([(bx + .7, top + 1.58 + j * .14), (bx + 1.5, top + 1.6 + j * .14), (bx + 2.3, top + 1.56 + j * .14)], n=8, closed=False), fill=SASHD, width=int(.024 * R)) for j in range(3)])
        for s_ in (-1, 1):                      # short puffy sleeves standing out at the shoulders
            sl = spline([(bx + s_ * .4, top + .02), (bx + s_ * .98, top + .08), (bx + s_ * 1.14, top + .55), (bx + s_ * 1.02, top + .86), (bx + s_ * .6, top + .72)], n=8)
            inked(img, sl, TOP_); shade(img, sl, .22, tone=(.78, .72, .96))
            clip_paint(img, sl, lambda d_, l, s_=s_: d_.line(spline([(bx + s_ * .7, top + .2), (bx + s_ * .86, top + .5), (bx + s_ * .8, top + .78)], n=6, closed=False), fill=TOPD, width=int(.024 * R)))
    def det(d, l):
        # shorts: the lower part of the one shape, a centre seam, folds, a cuff band along the bottom
        d.rectangle([P(bx - 1.4, top + 1.8), P(bx + 1.4, top + bh + .2)], fill=SH_)
        d.line([P(bx + .02, top + 1.85), P(bx + .02, top + bh - .5)], fill=SHD, width=int(.035 * R))
        for s_ in (-1, 1):
            for a, b in ((.25, 0), (.5, .1)): d.line(spline([(bx + s_ * a, top + 1.95 + b), (bx + s_ * (a + .06), top + 2.2 + b), (bx + s_ * (a + .02), top + 2.42)], n=6, closed=False), fill=SHD, width=int(.024 * R))
        cuff = WH if white else (246, 246, 250, 255)
        for k in range(15):                     # the frilled / rolled cuff: a row of soft scallops at each leg's hem
            x_ = bx - 1.0 + k * .145
            if abs(x_ - bx) < .2: continue
            d.ellipse([P(x_ - .1, top + bh - .2), P(x_ + .1, top + bh + .02)], fill=cuff, outline=LAVD if white else (180, 186, 210, 255), width=int(.014 * R))
        # the open vest / shirt over the chest
        d.rectangle([P(bx - 1.4, top - .2), P(bx + 1.4, top + 1.48)], fill=TOP_)
        d.polygon(spline([(bx - .3, top - .1), (bx + .34, top - .1), (bx + .42, top + .7), (bx + .38, top + 1.48), (bx - .34, top + 1.48), (bx - .38, top + .7)], n=6), fill=SK)
        for s_ in (-1, 1):                      # pecs, abs
            d.arc([P(bx + s_ * .2 - .2, top + .34), P(bx + s_ * .2 + .2, top + .6)], 10, 170, fill=SKD, width=int(.026 * R))
            for k in range(3): d.arc([P(bx + s_ * .12 - .1, top + .76 + k * .2), P(bx + s_ * .12 + .1, top + .9 + k * .2)], 0, 180, fill=SKD, width=int(.02 * R))
        d.line([P(bx + .02, top + .7), P(bx + .02, top + 1.42)], fill=SKD, width=int(.02 * R))
        sc, scl = (212, 116, 110, 255), (240, 172, 158, 255)              # the big X scar
        for (a, b) in (((-.3, .1), (.36, .84)), ((.34, .1), (-.3, .84))):
            d.line([P(bx + a[0], top + a[1]), P(bx + b[0], top + b[1])], fill=sc, width=int(.11 * R)); d.line([P(bx + a[0], top + a[1]), P(bx + b[0], top + b[1])], fill=scl, width=int(.034 * R))
        if old:
            for k in range(4): d.line(spline([(bx - .25, top + .95 + k * .12), (bx, top + .99 + k * .12), (bx + .25, top + .95 + k * .12)], n=6, closed=False), fill=(176, 136, 116, 255), width=int(.02 * R))
        for s_ in (-1, 1):                      # lining along the open edges, cloth folds
            d.line(spline([(bx + s_ * .34, top - .06), (bx + s_ * .43, top + .7), (bx + s_ * .39, top + 1.48)], n=8, closed=False), fill=LIN_, width=int(.075 * R))
            for k in range(2): d.line(spline([(bx + s_ * (.66 + k * .16), top + .3 + k * .12), (bx + s_ * (.72 + k * .16), top + .9), (bx + s_ * (.66 + k * .18), top + 1.4)], n=6, closed=False), fill=TOPD, width=int(.024 * R))
        for k in range(4):                      # gold buttons
            q = P(bx - .52, top + .3 + k * .27); d.ellipse([q[0] - .056 * R, q[1] - .056 * R, q[0] + .056 * R, q[1] + .056 * R], fill=GOLD, outline=INK, width=int(.013 * R))
            d.ellipse([q[0] - .026 * R, q[1] - .032 * R, q[0], q[1] - .006 * R], fill=(255, 242, 186, 255))
        if white:                               # the lace tie
            d.line(spline([(bx - .26, top), (bx + .02, top + .18), (bx + .3, top)], n=6, closed=False), fill=(234, 230, 246, 255), width=int(.03 * R))
            for s_ in (-1, 1): d.ellipse([P(bx + .02 + s_ * .1 - .07, top + .13), P(bx + .02 + s_ * .1 + .07, top + .25)], outline=(196, 186, 230, 255), width=int(.024 * R))
            for dx in (-.07, .09): d.line([P(bx + .02, top + .2), P(bx + dx, top + .48)], fill=(234, 230, 246, 255), width=int(.024 * R))
            for k in range(11):                 # the shirt's frilled hem above the sash
                x_ = bx - .95 + k * .19
                if abs(x_ - bx) > .3: d.ellipse([P(x_ - .1, top + 1.32), P(x_ + .1, top + 1.5)], fill=WH, outline=LAVD, width=int(.014 * R))
        # the sash wound round the waist, knotted at his left hip
        d.polygon(spline([(bx - 1.4, top + 1.44), (bx + 1.4, top + 1.38), (bx + 1.4, top + 1.86), (bx - 1.4, top + 1.9)], n=4), fill=SASH)
        for j in range(3): d.line(spline([(bx - 1.1, top + 1.52 + j * .12), (bx, top + 1.5 + j * .13), (bx + 1.1, top + 1.46 + j * .12)], n=6, closed=False), fill=SASHD, width=int(.022 * R))
        kn = blob(bx + .56, top + 1.64, .17, .2, ((3, .08, 1),)); d.polygon(kn, fill=SASHD); d.arc([P(bx + .44, top + 1.5), P(bx + .68, top + 1.78)], 200, 340, fill=SASH, width=int(.03 * R))
        if not white:                           # the yellow sash's short tail hanging from the knot
            d.polygon(spline([(bx + .5, top + 1.78), (bx + .68, top + 1.78), (bx + .72, top + 2.25), (bx + .56, top + 2.3)], n=6), fill=SASH)
            d.line([P(bx + .6, top + 1.84), P(bx + .64, top + 2.22)], fill=SASHD, width=int(.02 * R))
    R_ = [(.92, -.02), (1.1, .3), (1.04, .9), (.9, 1.42), (1.0, 1.86), (1.24, bh - .12), (1.16, bh + .02)]      # right side, top to hem: shoulder, chest, waist, hip, shorts flaring to the hem
    crotch = [(bx + .17, top + bh + .02), (bx + .05, top + bh - .55), (bx - .05, top + bh - .55), (bx - .17, top + bh + .02)]
    if RIG:      # rigged (every form): only the seat of the shorts is on the body; each shorts leg is a tube on the thigh (RIGS 'shorts'), so bent knees take the shorts along
        R_ = [(.92, -.02), (1.1, .3), (1.04, .9), (.9, 1.42), (1.0, 1.86), (1.06, 2.3), (.96, 2.52)]
        crotch = [(bx + .3, top + 2.58), (bx + .06, top + 2.44), (bx - .06, top + 2.44), (bx - .3, top + 2.58)]
    shape = spline([(bx, top - .04)] + [(bx + hw * x_, top + y_) for x_, y_ in R_] + crotch
                   + [(bx - hw * x_, top + y_) for x_, y_ in reversed(R_)], n=10)
    if not white and not old:                  # the straw hat hangs on his back by its cord: the brim shows past both shoulders behind him
        STRAW = (246, 206, 92, 255); brimb = blob(bx + .1, top + .3, 1.22, .36, ((2, .03, 0),), rot=-.1); inked(img, brimb, STRAW, w=.045, heavy=(.02, .03))
        clip_paint(img, brimb, lambda d_, l: [d_.line([P(bx + x_, top - .1), P(bx + x_ * 1.05, top + .3)], fill=(196, 150, 52, 255), width=int(.02 * R)) for x_ in (-1.05, 1.15)])
    inked(img, shape, TOP_, w=.055, heavy=(.1, .04)); clip_paint(img, shape, det); shade(img, shape, .3, tone=(.8, .74, .96) if white else (.64, .56, .74))
    def back(hl):
        if white:                               # the straw hat hanging behind his head (brim and crown peeking out)
            hairl = layer() if RIG else hl                      # rig: the hair is its own card so the scene can make it flow
            # the hair: ONE big mass of flame curls, its edge a run of rounded tongues that curl up and outward
            pts = []; TG = 7; creases = []
            for k in range(TG):
                a_ = math.pi * (1.03 + .94 * (k + .5) / TG); da = math.pi * .94 / TG / 2; side = -1 if k < TG / 2 - .5 else (1 if k > TG / 2 - .5 else 0)
                r0 = 1.5; r1 = 1.72 + .3 * (1 - abs(k - (TG - 1) / 2) / ((TG - 1) / 2)) + .1 * (k % 2); hook = -side * .12 + (.04 if k % 2 else -.04)
                XY = lambda a, r: (math.cos(a) * r * 1.06, -.2 + math.sin(a) * r * 1.12)
                pts += [XY(a_ - da * .98, r0), XY(a_ - da * .8 + hook * .2, r0 + (r1 - r0) * .55), XY(a_ - da * .3 + hook * .7, r1 - .06), XY(a_ + hook * 1.05, r1), XY(a_ + da * .35 + hook * .95, r1 - .2), XY(a_ + da * .7 + hook * .5, r0 + (r1 - r0) * .45)]
                creases.append((XY(a_ - da * .2, r0 - .25), XY(a_ + hook * .5, r0 + (r1 - r0) * .45), XY(a_ + hook * .95, r1 - .25)))
            pts = [(-.86, .72), (-1.32, .46)] + pts + [(1.32, .46), (.86, .72)]
            mass = spline(pts, n=7); inked(hairl, mass, HAIR, w=.055, heavy=(.03, .03)); shade(hairl, mass, .12, tone=(.8, .75, .98))
            for cr in creases: clip_paint(hairl, mass, lambda d_, l, cr=cr: d_.line(spline(list(cr), n=8, closed=False), fill=LAV, width=int(.035 * R)))
            for k, (x_, y_, r_) in enumerate(((-1.1, -.95, .2), (-.42, -1.5, .22), (.48, -1.55, .22), (1.15, -1.0, .2))):
                clip_paint(hairl, mass, lambda d_, l, x_=x_, y_=y_, r_=r_, k=k: d_.line(spline([(x_ + r_ * math.cos(t_ * .6 + k) * (1 - t_ / 17), y_ + r_ * math.sin(t_ * .6 + k) * (1 - t_ / 17)) for t_ in range(17)], n=3, closed=False), fill=LAVD, width=int(.03 * R)))
            if RIG: HAIRL[0] = hairl
        else:                                   # the donut-guy video's mop (op01): a round mass of black spikes radiating all round the head, no hat on it
            pts = []; NS = 12
            for k in range(NS + 1):
                a = math.radians(196 + 148 * k / NS); r_out = 1.42 + .1 * ((k * 5) % 3) + (.1 if k in (4, 7) else 0); r_in = 1.1
                pts += [(math.cos(a) * r_in * 1.04, -.12 + math.sin(a) * r_in), (math.cos(a + .1) * r_out * 1.06, -.12 + math.sin(a + .1) * r_out)]
            for s_ in (1, -1):                  # the mop runs down past the ears in two more spikes each side
                side = [(s_ * 1.22, .05), (s_ * 1.5, .22), (s_ * 1.16, .3), (s_ * 1.34, .55), (s_ * 1.0, .5)]
                pts = (pts + side) if s_ > 0 else ([(x, y) for x, y in reversed(side)] + pts)
            mop = spline(pts, n=2); inked(hl, mop, HAIR, w=.05, heavy=(.03, .04))
            clip_paint(hl, mop, lambda d_, l: [d_.line([P(math.cos(math.radians(a)) * 1.15, -.12 + math.sin(math.radians(a)) * 1.15), P(math.cos(math.radians(a + 3)) * 1.42, -.12 + math.sin(math.radians(a + 3)) * 1.42)], fill=(62, 70, 128, 255), width=int(.026 * R)) for a in range(208, 340, 16)])
    def front(d, l):
        if white: pass                          # the white hair's fringe is painted over the head instead (hair_cap), so no head outline shows through it
        else:
            d.polygon(spline([(-1.2, -1.3), (1.2, -1.3), (1.2, -.12), (0, -.2), (-1.2, -.12)], n=4), fill=(214, 160, 120, 255))     # the fringe's shadow on his forehead
            pts = [(-1.2, -1.4), (1.2, -1.4), (1.16, -.1)]                  # the fringe: big uneven spikes pointing down and out over the forehead
            for k, (x_, y_) in enumerate(((.86, -.02), (.55, -.22), (.27, .02), (-.02, -.26), (-.3, -.04), (-.58, -.2), (-.86, .02))):
                pts += [(x_ + .1, -.46 - .08 * (k % 2)), (x_, y_)]
            pts += [(-1.16, -.42), (-1.2, -.1)]; d.polygon(spline(pts, n=2), fill=HAIR)
            for x_ in (.68, .4, .12, -.16, -.44, -.72): d.line([P(x_ + .06, -.62), P(x_, -.34)], fill=(62, 70, 128, 255), width=int(.024 * R))
    def extra(hl, d, head):
        if not white and not old:
            d.line(spline([(-.46, .25), (-.32, .3), (-.18, .27)], n=6, closed=False), fill=(150, 70, 64, 255), width=int(.03 * R))
            for k in range(3): x_ = -.42 + k * .11; d.line([P(x_, .22), P(x_ + .01, .34)], fill=(150, 70, 64, 255), width=int(.02 * R))
        if old:
            for s_ in (-1, 1):
                for k in range(3): d.arc([P(s_ * .5 - .24, .12 + k * .1), P(s_ * .5 + .24, .3 + k * .1)], 20, 160, fill=(170, 130, 120, 255), width=int(.02 * R))
                d.line(spline([(s_ * .25, .62), (s_ * .4, .82), (s_ * .32, 1.0)], n=6, closed=False), fill=(170, 130, 120, 255), width=int(.022 * R))
            for k in range(3): d.line(spline([(-.4, -.42 + k * .1), (0, -.46 + k * .1), (.4, -.42 + k * .1)], n=6, closed=False), fill=(176, 140, 126, 255), width=int(.018 * R))
    def hair_cap(hl):                           # white form: the front of the hair. Flame locks sweep from a centre part over the forehead and
        # temples and run straight into the big mass behind: same white, no edge where it leaves the head, no hood shape
        d_ = ImageDraw.Draw(hl); SKSH = (212, 160, 122, 255); head = blob(0, .02, 1.0, 1.03, HEAD_WOB)
        tips = [(.97, -.24, .18), (.62, -.58, .24), (.24, -.68, .22), (-.1, -.54, .28), (-.5, -.66, .22), (-.84, -.52, .22), (-1.0, -.22, .15)]      # (x, y of each lock's tip, its width), right to left
        def fringe(dy=0.0):
            pts = [(-1.2, -.3), (-1.3, -.8), (-.98, -1.2), (-.4, -1.32), (.4, -1.32), (.98, -1.2), (1.3, -.8), (1.2, -.3)]
            for k, (tx, ty, w_) in enumerate(tips):
                pts += [(tx + w_ * .9, ty - .34 + dy), (tx + w_ * .25, ty - .1 + dy), (tx, ty + dy), (tx - w_ * .55, ty - .26 + dy)]
            return spline(pts, n=5)
        clip_paint(hl, head, lambda dd, l: dd.polygon(fringe(.09), fill=SKSH))          # the hair's soft shadow on his forehead
        if RIG: hl = FRINGEL[0] = layer(); d_ = ImageDraw.Draw(hl)                       # rig: the locks are their own card in front of the face (no head outline under them)
        cp = fringe(); fill(hl, cp, HAIR)
        for k, (tx, ty, w_) in enumerate(tips):         # each lock: a thin plum edge along its lower side only where it lies on the face, a lavender crease running up into the hair
            edge = spline([(tx + w_ * .9, ty - .34), (tx + w_ * .25, ty - .1), (tx, ty), (tx - w_ * .55, ty - .26)], n=8, closed=False)
            clip_paint(hl, head, lambda dd, l, edge=edge: dd.line(edge, fill=(96, 84, 150, 255), width=int(.03 * R)))
            d_.line(spline([(tx - w_ * .5, ty - .3), (tx - w_ * .2, ty - .62), (tx * .9 + .1, ty - .95)], n=8, closed=False), fill=LAV, width=int(.024 * R))
        for k, (x_, y_, r_) in enumerate(((-.55, -1.05, .17), (.15, -1.2, .19), (.8, -.95, .16))):
            d_.line(spline([(x_ + r_ * math.cos(t_ * .6 + k) * (1 - t_ / 17), y_ + r_ * math.sin(t_ * .6 + k) * (1 - t_ / 17)) for t_ in range(17)], n=3, closed=False), fill=LAVD, width=int(.026 * R))
    hshape = blob(0, .06, .88, 1.08, ((4, .05, math.pi), (2, .05, 0))) if old else None
    hl = g_head(img, SK, 'kind', back=back, front=front, face_extra=extra, hat=hair_cap if white else (straw_hat() if old else None), shape=hshape,
                **(dict(shade_k=.16, tone=(.86, .74, .74)) if not old else {}))
    HSW, DYW = (.84, .2) if old else (1.0, .04)          # a bigger chibi head (base and awakened forms), chin still on the collar
    g_place_head(img, hl, HS=HSW, DY=DYW)
    if RIG and white:                           # the white smoke band: up from behind both hips, round behind his head, scalloped like cloud, lavender underneath
        sm = layer(); cxs, cys = bx, top + .55
        def band(u, g=0.0):
            a_ = math.pi * (.02 + .96 * u); rr = 2.5; cx, cy = cxs - math.cos(a_) * rr * 1.0, cys - math.sin(a_) * rr * 1.08; nx, ny = -math.cos(a_), -math.sin(a_)
            w = (.03 + .24 * math.sin(u * math.pi) ** .6) * (1 + .38 * abs(math.sin(u * 26)) + .08 * math.sin(u * 11)) + g
            return (cx + nx * w, cy + ny * w * 1.05), (cx - nx * w * .75, cy - ny * w * .75)
        for g, col in ((.05, (222, 214, 248, 255)), (0, (253, 253, 255, 255))):
            P2 = [band(k / 80, g) for k in range(81)]; poly = [P(*q[0]) for q in P2] + [P(*q[1]) for q in reversed(P2)]
            if g: inked(sm, poly, col, w=.04, heavy=(.02, .02))
            else: fill(sm, [P(*band(k / 80)[0]) for k in range(81)] + [P(*((band(k / 80)[0][0] * .25 + band(k / 80)[1][0] * .75), (band(k / 80)[0][1] * .25 + band(k / 80)[1][1] * .75) + .0)) for k in range(80, -1, -1)], col)
        dsm = ImageDraw.Draw(sm)
        for k in range(11):
            (ox, oy), (ix, iy) = band(.08 + k * .084); cx, cy, r_ = ox * .6 + ix * .4, oy * .6 + iy * .4, .11
            dsm.line(spline([(cx + r_ * math.cos(t_ * .62 + k) * (1 - t_ / 15), cy + r_ * math.sin(t_ * .62 + k) * (1 - t_ / 15)) for t_ in range(15)], n=3, closed=False), fill=(176, 164, 226, 255), width=int(.022 * R))
        # EXTRA['smoke'] = sm      (tried: behind the hair it merged into one white blob; the smoke is a scene effect instead)
    if RIG:                                      # the sash on its own card in front of the shorts legs, so their tops tuck under it with no seam
        sl = layer(); band = spline([(bx - hw * .9, top + 1.4), (bx, top + 1.37), (bx + hw * .92, top + 1.36), (bx + hw * 1.02, top + 1.88), (bx, top + 1.9), (bx - hw * 1.02, top + 1.92)], n=6)
        inked(sl, band, SASH, w=.04, heavy=(.02, .02)); shade(sl, band, .25, tone=(.7, .62, .86))
        clip_paint(sl, band, lambda d_, l: [d_.line(spline([(bx - .8, top + 1.5 + j * .12), (bx, top + 1.48 + j * .13), (bx + .8, top + 1.46 + j * .12)], n=6, closed=False), fill=SASHD, width=int(.022 * R)) for j in range(3)])
        kn = blob(bx + .56, top + 1.64, .17, .2, ((3, .08, 1),)); inked(sl, kn, SASHD, w=.03); ImageDraw.Draw(sl).arc([P(bx + .44, top + 1.5), P(bx + .68, top + 1.78)], 200, 340, fill=SASH, width=int(.03 * R))
        if not white:                            # the base sash's short tail hanging from the knot
            tl = spline([(bx + .5, top + 1.78), (bx + .68, top + 1.78), (bx + .72, top + 2.25), (bx + .56, top + 2.3)], n=6); inked(sl, tl, SASH, w=.03)
        EXTRA['sash'] = sl
    if RIG and white and HAIRL[0] is not None:   # the hair card, scaled and placed exactly like the head
        HS_, DY_ = HSW, DYW
        for nm_, L_ in (('hair', HAIRL[0]), ('fringe', FRINGEL[0])):
            if L_ is None: continue
            h2 = L_.resize((int(W * HS_), int(H * HS_)), Image.LANCZOS); out = layer(); out.alpha_composite(h2, (int(CX - CX * HS_), int(CY - CY * HS_ + DY_ * R))); EXTRA[nm_] = out
    return img

def fish_knight(look='casual'):
    """The fish knight (UT01), from the official art in docs/ref/ut01/: bright blue skin, red fins on both sides of the head,
    a tall red ponytail tied high with bangs swept to one side, a black eyepatch over her right eye (screen left), one yellow
    slit eye and a fanged underbite grin (both from the rig: RIGS one_eye, eye_col, slit, fangs). look: 'casual' (black tank
    top, blue jeans, red boots), 'armour' (dark plate, big round shoulder plates, heart emblem, spear) or 'undying' (spiked
    armour, white heart, trident-spiked hair, no eyepatch: the empty socket shoots a spear of light, the body drips)."""
    img = layer(); bx, top = .06, .8; arm = look in ('armour', 'undying'); und = look == 'undying'
    BLUE = (70, 136, 226, 255); RED, REDD, REDL = (222, 52, 70, 255), (160, 26, 46, 255), (250, 118, 126, 255)
    FIN, FIND = (238, 96, 112, 255), (178, 46, 68, 255); BLK = (34, 30, 44, 255)
    STEEL, STEELD, STEELL = (84, 88, 108, 255), (52, 54, 70, 255), (150, 156, 182, 255)
    JEAN = (58, 92, 176, 255); hw = .74 if arm else .62
    if arm:                                    # big rounded shoulder plates, behind the head line, standing out past the torso
        for s_ in (-1, 1):
            pd = spline([(bx + s_ * .2, top + .02), (bx + s_ * .78, top - .22), (bx + s_ * 1.22, top + .18), (bx + s_ * 1.12, top + .7), (bx + s_ * .62, top + .62)], n=10)
            inked(img, pd, STEEL); shade(img, pd, .2, tone=(.7, .68, .86))
            clip_paint(img, pd, lambda d, l, s_=s_: d.line(spline([(bx + s_ * .45, top - .04), (bx + s_ * .86, top - .12), (bx + s_ * 1.1, top + .25)], n=8, closed=False), fill=STEELL, width=int(.05 * R)))
            if und:
                for k in range(3):
                    sp = [(bx + s_ * (.62 + k * .2), top - .12 + k * .06), (bx + s_ * (.74 + k * .26), top - .62 + k * .1), (bx + s_ * (.86 + k * .2), top - .02 + k * .08)]
                    inked(img, spline(sp, n=3), STEELL, w=.03, heavy=(.01, .01))
    def det(d, l):
        if arm:
            d.polygon(spline([(bx + .05, top - .1), (bx + 1.2, top - .1), (bx + 1.2, top + 2.6), (bx + .05, top + 2.6)], n=4), fill=STEELD)      # the shadow side of the plate
            for k in range(3): d.line([P(bx - 1, top + 1.5 + k * .2), P(bx + 1, top + 1.5 + k * .2)], fill=(40, 42, 56, 255), width=int(.03 * R))   # waist plates
            heart = spline([(bx, top + 1.1), (bx - .42, top + .64), (bx - .3, top + .36), (bx, top + .5), (bx + .3, top + .36), (bx + .42, top + .64)], n=8)
            if und: d.polygon(heart, fill=(255, 255, 255, 255)); d.line(heart + [heart[0]], fill=INK, width=int(.03 * R))
            else: d.line(heart + [heart[0]], fill=STEELL, width=int(.05 * R))
            d.rectangle([P(bx - 1, top + 1.95), P(bx + 1, top + 2.1)], fill=(40, 34, 40, 255))
            if und:                            # determination melting through the armour
                for x_, ln_ in ((-.42, .5), (-.1, .8), (.3, .45)): d.polygon(spline([(bx + x_ - .05, top + 1.2), (bx + x_ + .05, top + 1.2), (bx + x_ + .05, top + 1.2 + ln_), (bx + x_, top + 1.28 + ln_), (bx + x_ - .05, top + 1.2 + ln_)], n=4), fill=(46, 96, 190, 255))
        else:
            d.polygon(spline([(bx - .42, top - .1), (bx + .42, top - .1), (bx + .3, top + .2), (bx, top + .3), (bx - .3, top + .2)], n=8), fill=BLUE)   # the scoop neck of the tank top
            for s_ in (-1, 1): d.polygon(spline([(bx + s_ * .42, top - .1), (bx + s_ * .74, top - .1), (bx + s_ * .74, top + .2), (bx + s_ * .55, top + .16)], n=4), fill=BLUE)   # bare shoulders
            d.polygon(spline([(bx + .05, top + .1), (bx + 1.1, top + .1), (bx + 1.1, top + 1.5), (bx + .05, top + 1.5)], n=4), fill=(20, 18, 28, 255))       # the shadow side of the top
            d.rectangle([P(bx - 1, top + 1.42), P(bx + 1, top + 2.4)], fill=JEAN)                                                                         # jeans from the hips
            d.rectangle([P(bx - 1, top + 1.42), P(bx + 1, top + 1.54)], fill=(36, 60, 128, 255))
            d.line([P(bx + .02, top + 1.54), P(bx + .02, top + 2.4)], fill=(36, 60, 128, 255), width=int(.03 * R))
    g_body(img, STEEL if arm else BLK, bx=bx, top=top, bh=2.3, hw=hw, detail=det, tone=(.7, .66, .86))
    def back(hl):
        if und:                                # hair spiked up like a trident
            for x_, h_ in ((-.55, -2.1), (0, -2.55), (.55, -2.1)):
                inked(hl, spline([(x_ - .3, -.6), (x_ * 1.2, h_), (x_ + .3, -.6)], n=4), RED, w=.05, heavy=(.02, .02))
            tail = spline([(.2, -.9), (1.0, -1.25), (1.9, -1.0), (2.3, -.4), (1.6, -.7), (.5, -.4)], n=8); inked(hl, tail, RED, w=.05, heavy=(.02, .02))
        else:                                  # the tall ponytail: up from the crown, arching over to her left and falling
            tail = spline([(-.1, -.85), (.05, -1.65), (.55, -2.25), (1.3, -2.25), (1.85, -1.7), (2.0, -.9), (1.85, -.25), (1.6, -.85), (1.38, -1.55), (.9, -1.82), (.45, -1.55), (.42, -.85)], n=10)
            inked(hl, tail, RED, w=.055, heavy=(.03, .03)); shade(hl, tail, .2, tone=(.72, .6, .78))
            clip_paint(hl, tail, lambda d, l: [d.line(spline([(.15 + k * .1, -1.3 - k * .12), (.8, -2.0 + k * .1), (1.55 + k * .05, -1.6 + k * .2)], n=8, closed=False), fill=REDD, width=int(.03 * R)) for k in range(3)])
            clip_paint(hl, tail, lambda d, l: d.line(spline([(.25, -1.8), (.9, -2.12), (1.5, -1.95)], n=8, closed=False), fill=REDL, width=int(.05 * R)))
        for s_ in (-1, 1):                     # fins: three spikes fanning out from the side of the head, ribbed
            fin = spline([(s_ * .86, -.38), (s_ * 1.72, -.92), (s_ * 1.4, -.38), (s_ * 1.9, -.12), (s_ * 1.42, .1), (s_ * 1.7, .52), (s_ * .92, .4)], n=6)
            inked(hl, fin, FIN, w=.05, heavy=(.02, .02)); shade(hl, fin, .12, tone=(.72, .58, .7))
            clip_paint(hl, fin, lambda d, l, s_=s_: [d.line([P(s_ * .95, -.05 + k * .12), P(s_ * (1.55 - k * .05), -.75 + k * .55)], fill=FIND, width=int(.028 * R)) for k in range(3)])
    def front(d, l):                           # bangs: one red mass across the crown, swept down over her right eye side (screen left)
        if und: return
        d.polygon(spline([(-1.2, -1.4), (1.2, -1.4), (1.1, -.72), (.6, -.82), (.15, -.66), (-.3, -.4), (-.62, -.06), (-.8, -.3), (-1.1, -.2)], n=8), fill=RED)
        d.line(spline([(-.9, -.6), (-.35, -.95), (.4, -1.05), (.9, -.95)], n=10, closed=False), fill=REDL, width=int(.05 * R))
        d.line(spline([(-.5, -.25), (-.1, -.6), (.5, -.78)], n=8, closed=False), fill=REDD, width=int(.03 * R))
    def extra(hl, d, head):
        if und:                                # the empty socket shooting a spear of light
            inked(hl, blob(-.3, -.02, .2, .17), BLK, w=.03, heavy=(.01, .01))
            for w_, col in ((.12, (90, 220, 255, 255)), (.05, (225, 252, 255, 255))):
                d.polygon([P(-.3, -.02 - w_ / 2), P(-1.35, -.62), P(-.3, -.02 + w_ / 2)], fill=col)
        else:                                  # eyepatch and its strap
            d.line(spline([(-1.0, -.42), (0, -.5), (1.0, -.46)], n=10, closed=False), fill=BLK, width=int(.05 * R))
            ep = blob(-.3, -.02, .23, .2, ((2, .03, .2),)); inked(hl, ep, BLK, w=.03, heavy=(.01, .01))
            clip_paint(hl, ep, lambda d_, l: d_.ellipse([P(-.42, -.14), P(-.32, -.08)], fill=(80, 76, 96, 255)))
    def hat(hl):                               # the hair tie at the base of the ponytail
        if not und: inked(hl, blob(.14, -.95, .2, .14, ((2, .04, 0),)), BLK, w=.03, heavy=(.01, .01))
    hl = g_head(img, BLUE, 'grin', back=back, front=front, face_extra=extra, hat=hat, shape=blob(0, .04, 1.0, .98, ((2, .04, 0),)))
    g_place_head(img, hl, HS=.86, DY=.18)
    return img

def dragon_emperor():
    """The dragon emperor (human form), from docs/ref/op12/dragon_emperor_ref.webp, built like the warden card: a huge shaggy
    navy-purple fur cape behind him to the ankles; a massive bare muscular torso (pecs, eight-pack, a ragged burn scar on his
    right chest, red-orange dragon-scale tattoo over his left shoulder); a thick white twisted rope belt with zigzag paper
    streamers, a magenta fringe skirt and a purple cloth under it, gold chains looping at the hips, baggy grey-green trousers
    (the rig's shins and black boots below); wild black dreadlocks radiating round his head, two long pale horns rising
    straight up, a short beard and two long thin whiskers hanging to his belt. Arms: bare, the left one in the scale tattoo,
    black spiked wristbands (RIGS['dragonEmp'])."""
    img = layer(); bx, top, hw = .06, .62, 1.12
    SK, SKD, SKL = (214, 166, 128, 255), (166, 118, 88, 255), (234, 190, 152, 255)     # light tan, as in the reference
    FUR, FURD, FURL = (54, 50, 110, 255), (34, 30, 78, 255), (92, 88, 158, 255)
    PANTS, PANTSD = (74, 84, 78, 255), (50, 58, 54, 255); HAIR = (22, 18, 26, 255)
    # ---- the fur cape behind: wide shoulders, a jagged shaggy hem and edges
    pts = [(bx - .5, top - .55), (bx + .5, top - .55)]
    for k in range(13): u = k / 12; pts.append((bx + 1.55 + .75 * u + (.14 if k % 2 else -.04), top - .35 + 4.9 * u))
    for k in range(15): u = k / 14; pts.append((bx + 2.3 - 4.6 * u, top + 4.6 + (.25 if k % 2 else -.05)))
    for k in range(13): u = 1 - k / 12; pts.append((bx - 1.55 - .75 * u - (.14 if k % 2 else -.04), top - .35 + 4.9 * u))
    cape = spline(pts, n=3); inked(img, cape, FUR); shade(img, cape, .3, tone=(.7, .66, .88))
    clip_paint(img, cape, lambda d_, l: [d_.line([P(bx + x_, top + y_), P(bx + x_ + .06, top + y_ + .45)], fill=FURL if j % 3 else FURD, width=int(.03 * R)) for j, (x_, y_) in enumerate([(sx * (1.4 + .3 * (k % 3)), .2 + k * .3) for k in range(14) for sx in (-1, 1)])])
    def det(d, l):
        # torso
        d.rectangle([P(bx - 2, top - .3), P(bx + 2, top + 2.05)], fill=SK)
        for s_ in (-1, 1):                      # pecs, deltoid lines, the eight-pack, obliques
            d.arc([P(bx + s_ * .45 - .45, top + .25), P(bx + s_ * .45 + .45, top + .9)], 0, 180, fill=SKD, width=int(.04 * R))
            d.arc([P(bx + s_ * .9 - .3, top - .1), P(bx + s_ * .9 + .3, top + .6)], 200 if s_ < 0 else 250, 290 if s_ < 0 else 340, fill=SKD, width=int(.03 * R))
            for k in range(4): d.rounded_rectangle([P(bx + s_ * .2 - .17 + (.02 if s_ > 0 else -.02), top + 1.0 + k * .25), P(bx + s_ * .2 + .17, top + 1.2 + k * .25)], radius=int(.06 * R), outline=SKD, width=int(.028 * R))
            d.line(spline([(bx + s_ * .62, top + .95), (bx + s_ * .56, top + 1.5), (bx + s_ * .48, top + 2.0)], n=6, closed=False), fill=SKD, width=int(.03 * R))
            q = P(bx + s_ * .5, top + .62); d.ellipse([q[0] - .04 * R, q[1] - .03 * R, q[0] + .04 * R, q[1] + .03 * R], fill=SKD)
        d.line([P(bx, top + .95), P(bx, top + 2.0)], fill=SKD, width=int(.03 * R))
        scar = spline([(bx - .9, top + .7), (bx - .5, top + .95), (bx - .2, top + .9), (bx - .05, top + 1.25), (bx - .35, top + 1.4), (bx - .7, top + 1.3), (bx - .95, top + 1.05)], n=6)   # ragged burn scar, his right chest
        d.polygon(scar, fill=(206, 122, 108, 255)); d.line(scar + scar[:1], fill=(150, 80, 70, 255), width=int(.02 * R))
        rs_ = np.random.RandomState(5)               # dragon scales over his left shoulder (screen right)
        for row in range(6):
            for col in range(4):
                cx_, cy_ = bx + .62 + col * .2 + (.1 if row % 2 else 0), top - .2 + row * .17
                if (cx_ - bx - 1.0) ** 2 / .5 + (cy_ - top - .3) ** 2 / .5 < 1:
                    d.chord([P(cx_ - .12, cy_ - .1), P(cx_ + .12, cy_ + .14)], 0, 180, fill=(196, 62, 44, 255), outline=(244, 150, 40, 255), width=int(.022 * R))
        # the rope belt, streamers, fringe skirt, purple cloth, trousers
        d.rectangle([P(bx - 2, top + 2.3), P(bx + 2, top + 3.4)], fill=PANTS)
        for s_ in (-1, 1):
            for a, b in ((.3, 0), (.65, .1)): d.line(spline([(bx + s_ * a, top + 2.6 + b), (bx + s_ * (a + .08), top + 2.95 + b), (bx + s_ * (a + .04), top + 3.3)], n=6, closed=False), fill=PANTSD, width=int(.03 * R))
        d.line([P(bx, top + 2.6), P(bx, top + 3.4)], fill=PANTSD, width=int(.03 * R))
        d.polygon(spline([(bx - 1.25, top + 2.0), (bx + 1.25, top + 2.0), (bx + 1.1, top + 2.75), (bx + .6, top + 2.55), (bx, top + 2.7), (bx - .6, top + 2.55), (bx - 1.1, top + 2.75)], n=6), fill=(132, 92, 170, 255))   # purple cloth
        for k in range(15): x_ = bx - .75 + k * .107; d.line([P(x_, top + 2.15), P(x_, top + 2.52)], fill=(150, 40, 90, 255), width=int(.05 * R))   # magenta fringe
        for k in range(9):                      # the thick twisted white rope
            x_ = bx - 1.15 + k * .29; d.ellipse([P(x_ - .2, top + 1.92), P(x_ + .2, top + 2.22)], fill=(244, 244, 250, 255), outline=(176, 176, 196, 255), width=int(.02 * R))
        for x_ in (-.32, .38):                  # zigzag paper streamers
            zz = []
            for k in range(5): zz += [(bx + x_ + (.1 if k % 2 else -.06), top + 2.22 + k * .16)]
            for k in range(4, -1, -1): zz += [(bx + x_ + (.2 if k % 2 else .04), top + 2.22 + k * .16)]
            d.polygon([P(*q) for q in zz], fill=(250, 250, 255, 255), outline=(150, 150, 170, 255))
        for s_ in (-1, 1):                      # gold chains looping at the hips
            for k in range(7):
                u = k / 6; x_ = bx + s_ * (.55 + .5 * u); y_ = top + 2.4 + .45 * math.sin(u * math.pi)
                d.ellipse([P(x_ - .08, y_ - .055), P(x_ + .08, y_ + .055)], outline=(214, 182, 60, 255), width=int(.035 * R))
    shape = spline([(bx, top - .04), (bx + hw * .85, top - .04), (bx + hw * 1.08, top + .4), (bx + hw * 1.04, top + 1.2), (bx + hw * .9, top + 1.95), (bx + hw * 1.08, top + 2.4), (bx + hw * 1.0, top + 3.42),
                    (bx + .12, top + 3.42), (bx, top + 2.95), (bx - .12, top + 3.42), (bx - hw * 1.0, top + 3.42), (bx - hw * 1.08, top + 2.4), (bx - hw * .9, top + 1.95), (bx - hw * 1.04, top + 1.2), (bx - hw * 1.08, top + .4), (bx - hw * .85, top - .04)], n=10)
    inked(img, shape, SK, w=.055, heavy=(.1, .04)); clip_paint(img, shape, det); shade(img, shape, .3, tone=(.66, .6, .8))
    for s_ in (-1, 1):                          # the two long whiskers hanging down to the belt
        wh = spline([(bx + s_ * .1, top - .55), (bx + s_ * .35, top + .2), (bx + s_ * .2, top + .9), (bx + s_ * .42, top + 1.5), (bx + s_ * .3, top + 2.05)], n=10, closed=False)
        d0 = ImageDraw.Draw(img); d0.line(wh, fill=INK, width=int(.07 * R)); d0.line(wh, fill=HAIR, width=int(.04 * R))
    def back(hl):
        for k in range(17):                     # wild dreadlocks radiating round the head
            a_ = math.pi * (.92 + 1.16 * k / 16); r0, r1 = .9, 1.65 + .35 * (k % 3) / 2
            w_ = .16
            lk = spline([(math.cos(a_ - .12) * r0, math.sin(a_ - .12) * r0 * 1.05), (math.cos(a_) * r1 + .1 * math.sin(k), math.sin(a_) * r1 * 1.05), (math.cos(a_ + .12) * r0, math.sin(a_ + .12) * r0 * 1.05)], n=6)
            inked(hl, lk, HAIR, w=.035, heavy=(.015, .015))
        for s_ in (-1, 1):                      # long pale horns rising straight up from the top of the head
            hn = spline([(s_ * .35, -.75), (s_ * .78, -.82), (s_ * 1.08, -1.6), (s_ * 1.12, -2.5), (s_ * .95, -3.2), (s_ * .88, -2.5), (s_ * .78, -1.7), (s_ * .42, -1.05)], n=10)
            inked(hl, hn, (226, 224, 214, 255), w=.05, heavy=(.03, .03)); shade(hl, hn, .3, tone=(.7, .7, .74))
    def front(d, l):
        d.polygon(spline([(-1.2, -1.3), (1.2, -1.3), (1.12, -.55), (.6, -.72), (.2, -.6), (-.2, -.72), (-.6, -.6), (-1.12, -.55)], n=6), fill=HAIR)
        for x_ in (-.5, .5): d.line([P(x_, -.55), P(x_ * .9, -.1)], fill=HAIR, width=int(.07 * R))     # a few locks falling over the brow
    def extra(hl, d, head):
        bd = spline([(-.5, .75), (.5, .75), (.4, 1.2), (0, 1.38), (-.4, 1.2)], n=8); inked(hl, bd, HAIR, w=.04, heavy=(.02, .02))     # short beard
        d.line(spline([(-.36, .56), (-.15, .5), (0, .54), (.15, .5), (.36, .56)], n=6, closed=False), fill=HAIR, width=int(.06 * R))   # moustache roots
        for s_ in (-1, 1): d.line(spline([(s_ * .14, -.42), (s_ * .3, -.3), (s_ * .45, -.4)], n=4, closed=False), fill=SKD, width=int(.025 * R))   # furrowed brow
    hl = g_head(img, SK, 'angry', back=back, front=front, face_extra=extra)
    g_place_head(img, hl, HS=.66, DY=.0)
    return img

LOOKS = {'fishKnight': fish_knight, 'fishKnightArm': lambda: fish_knight('armour'), 'fishKnightUnd': lambda: fish_knight('undying'), 'rubberKid': rubber_kid, 'rubberWhite': lambda: rubber_kid(white=True), 'rubberOld': lambda: rubber_kid(old=True), 'dragonEmp': dragon_emperor,
         'surgeon': surgeon, 'warden': warden, 'iceAdm': ice_admiral, 'magmaAdm': magma_admiral, 'marine': marine, 'fleetAdm': fleet_admiral, 'elder': elder, 'iceBack': ice_back, 'cloneShark': clone, 'cloneHawk': clone, 'cloneSnake': clone, 'cloneBear': clone, 'genius': genius}
img = LOOKS[BASE]()
if RIG and SIDE and BASE == 'marine': img = squeeze(img, .06, .6)
def emit(NAME, img, KIND, GLOWP):
    a = np.asarray(img)[..., 3]; ys, xs = np.nonzero(a > 12); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    pad = 6 * SS; x0, y0 = max(0, x0 - pad), max(0, y0 - pad); x1, y1 = min(W - 1, x1 + pad), min(H - 1, y1 + pad)
    img = img.crop((x0, y0, x1 + 1, y1 + 1)); w, h = img.size
    out = img.resize((w // SS, h // SS), Image.LANCZOS); out.save(os.path.join(OUT, NAME + '.png'))
    # ---- frost that grows over him in the scene: a frost colour layer (with ice spikes past the outline) + an arrival map
    def frost_layers(base, x0, y0, kind='ice'):
        if kind == 'none':   # no power on this character: empty layers so the scene's material still finds its files
            Image.new('RGBA', base.size, (0, 0, 0, 0)).save(os.path.join(OUT, NAME + '_power.png'))
            Image.fromarray(np.full((base.size[1], base.size[0]), 65535, np.uint16)).save(os.path.join(OUT, NAME + '_grow.png')); return
        bw, bh = base.size; al = np.asarray(base)[..., 3].astype(np.float32) / 255; Rp = R0
        U = lambda x, y: ((CX + x * R - x0) / SS, (CY + y * R - y0) / SS)
        yy, xx = np.mgrid[0:bh, 0:bw].astype(np.float32); rs = np.random.RandomState(4)
        nz = ndi.gaussian_filter(rs.rand(bh, bw).astype(np.float32), .09 * Rp); nz = (nz - nz.mean()) / (nz.std() + 1e-6)
        fy = U(0, 5.15)[1]; hx, hy = U(-1.18, 1.0)
        if kind == 'ice': grow = np.minimum(np.clip(fy - yy, 0, None) / Rp / 3.2, np.hypot(xx - hx, yy - hy) / Rp / 2.4) + .07 * nz
        else:             # molten flow: pours down from the upper chest in drip fingers, and climbs the arms from the fists
            (ax, ay), (bx_, by_) = U(-1.32, .98), U(1.1, 2.68); ys_src = U(0, 1.25)[1]
            n1 = ndi.gaussian_filter1d(rs.rand(bw).astype(np.float32), .035 * Rp); n1 = (n1 - n1.min()) / (np.ptp(n1) + 1e-6)
            n2 = ndi.gaussian_filter1d(rs.rand(bw).astype(np.float32), .08 * Rp); n2 = (n2 - n2.min()) / (np.ptp(n2) + 1e-6)
            ysx = ys_src + (n2 - .5) * .35 * Rp                       # wavy top edge where his chest starts to melt
            on_body = np.abs(xx - U(.06, 0)[0]) < .78 * Rp            # the pour stays on the jacket, not the cape
            g1 = np.where((yy >= ysx[None, :]) & on_body, (yy - ysx[None, :]) / Rp / (2.4 * (.35 + 1.0 * n1[None, :])), 9)
            grow = np.minimum(g1, np.minimum(np.hypot(xx - ax, yy - ay) / 2.0, np.hypot(xx - bx_, yy - by_) / 1.1) / Rp) + .025 * nz
        hcx, hcy = U(0, .3); grow = np.where(np.hypot(xx - hcx, (yy - hcy) * 1.05) < .98 * Rp, 9, grow)   # his face stays clear
        if kind == 'ice': ccx, ccy = U(-1.18, .52); grow = np.where(np.hypot(xx - ccx, yy - ccy) < .5 * Rp, 9, grow)   # the crystal stays a crystal
        # crystalline cells: nearest-seed labels -> white crack lines on the cell edges, two ice tones per cell
        seeds = np.zeros((bh, bw), bool); pts = rs.randint(0, [bh, bw], size=(int(bw * bh / 1100), 2)); seeds[pts[:, 0], pts[:, 1]] = True
        _, (iy, ix) = ndi.distance_transform_edt(~seeds, return_indices=True); lab = iy * bw + ix
        edge = (lab != np.roll(lab, 1, 0)) | (lab != np.roll(lab, 1, 1))
        tone = (np.sin(lab * 12.9898) * 43758.5453) % 1
        col = np.zeros((bh, bw, 3), np.float32); col[:] = (150, 204, 240); col[tone > .6] = (118, 180, 232); col[tone < .2] = (186, 226, 250)
        col[ndi.binary_dilation(edge)] = (255, 255, 255)
        if kind == 'magma':   # cel lava: red body, vertical orange flame shapes with yellow hearts, dark-red edges round the flames
            col = lava_tex(al > .5, Rp, 11)
        sh = ndi.shift(al, (-.03 * Rp, -.03 * Rp), order=0) > .5; col[(al > .5) & ~sh & (kind == 'ice')] = (92, 150, 214)   # cool shade on the lower right
        # ice spikes standing out from the outline where the frost reaches (legs, cape hem, the raised arm)
        sp = Image.new('L', (bw * 2, bh * 2), 0); dsp = ImageDraw.Draw(sp)
        sm = ndi.gaussian_filter(al, 2.0); gy, gx = np.gradient(sm); rim_ = (al > .5) & (ndi.binary_dilation(al <= .5, iterations=1))
        ys, xs = np.nonzero(rim_); order = rs.permutation(len(ys)); taken = []
        for k in order:
            y, x = ys[k], xs[k]
            if kind != 'ice' or grow[y, x] > .5 or any(abs(y - ty) + abs(x - tx) < .075 * Rp for ty, tx in taken): continue
            g = np.array([gx[y, x], gy[y, x]]); n = np.linalg.norm(g)
            if n < 1e-4: continue
            o = -g / n; t = np.array([-o[1], o[0]]); L_ = rs.uniform(.1, .22) * Rp; wd = rs.uniform(.03, .05) * Rp
            b = np.array([x, y], np.float32) - o * 2; tip = b + o * L_ + t * rs.uniform(-.3, .3) * L_
            dsp.polygon([tuple(2 * (b + t * wd)), tuple(2 * tip), tuple(2 * (b - t * wd))], fill=255); taken.append((y, x))
            if len(taken) > 90: break
        spa = np.asarray(sp.resize((bw, bh), Image.LANCZOS)).astype(np.float32) / 255
        spike_grow = ndi.grey_dilation(np.where(rim_, grow, 9), size=int(.18 * Rp)) + .02
        # ink lines (outline, buttons, face) show through the ice
        rgb0 = np.asarray(base)[..., :3].astype(np.float32); ink = ndi.gaussian_filter(((rgb0.sum(-1) < 170) & (al > .3)).astype(np.float32), .6)
        a = np.clip(np.maximum(al * (.78 if kind == 'ice' else .97) * (1 - ink * (kind == 'ice')), spa), 0, 1)
        if kind == 'magma': a = a * (rgb0.mean(-1) < 160)          # lava stays off the white cape
        g2 = np.where(al > .5, grow, np.where(spa > 0, spike_grow, 9))
        col[(spa > .05) & (al < .5)] = (176, 222, 250)
        Image.fromarray(np.dstack([col.astype(np.uint8), (a * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, NAME + '_power.png'))
        Image.fromarray((np.clip(g2, 0, 1) * 65535).astype(np.uint16)).save(os.path.join(OUT, NAME + '_grow.png'))
    frost_layers(out, x0, y0, KIND)
    gl_out = (GLOWP.crop((x0, y0, x1 + 1, y1 + 1)).resize((w // SS, h // SS), Image.LANCZOS) if GLOWP is not None else Image.new('L', (w // SS, h // SS), 0))
    gl_out.save(os.path.join(OUT, NAME + '_glow.png'))
    # normal map ("painted roundness"): blur the silhouette, use it as a height field, gradient -> tangent-space OpenGL normal
    al = np.asarray(out)[..., 3].astype(np.float32) / 255; sig = max(1.0, .08 * R0 / 2)
    hgt = ndi.gaussian_filter(al, sig) * 3 * sig; gy, gx = np.gradient(hgt)
    n = np.dstack([-gx, gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(np.dstack([((n + 1) * 127.5).astype(np.uint8), (al * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, NAME + '_n.png'))
    feet_y = (5.15 * R - (y0 - (CY - 0))) / SS if False else ((CY + 5.15 * R) - y0) / SS
    meta = {'w': out.size[0], 'h': out.size[1], 'R': R0, 'feet_x': ((CX + .09 * R) - x0) / SS, 'feet_y': ((CY + 5.15 * R) - y0) / SS, 'head_units_tall': (5.2 + 1.3)}
    json.dump(meta, open(os.path.join(OUT, NAME + '.json'), 'w')); print(meta)

emit(LOOK, img, {'iceAdm': 'ice', 'magmaAdm': 'magma'}.get(BASE, 'none'), GLOW)
for k_, v_ in EXTRA.items():
    if isinstance(v_, tuple): emit(LOOK + '_' + k_, v_[0], 'none', v_[1])
    else: emit(LOOK + '_' + k_, v_, 'none', None)
