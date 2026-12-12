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
    """Brush-weight outline: a black back-shape shifted toward the bottom-right (heavy side) + a thin even line."""
    m = mask_of(poly); a = np.asarray(m) > 0
    back = ndi.shift(a.astype(np.float32), (heavy[1] * R, heavy[0] * R), order=1) > .5
    grow = ndi.binary_dilation(a, iterations=max(1, int(w * .45 * R)))
    ink = Image.fromarray(((back | grow) * 255).astype(np.uint8)); l = layer(); l.paste(Image.new('RGBA', (W, H), INK), (0, 0), ink); img.alpha_composite(l)
    fill(img, poly, col)
def clip_paint(img, clip_poly, draw_fn):
    """Paint inside a shape only (clothing IS the body)."""
    l = layer(); draw_fn(ImageDraw.Draw(l), l); m = mask_of(clip_poly)
    a = np.asarray(l).copy(); a[..., 3] = (a[..., 3].astype(np.float32) * (np.asarray(m) / 255)).astype(np.uint8); img.alpha_composite(Image.fromarray(a))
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
def ice_admiral():
    img = layer()
    WHITE, WSH, PURP, GOLD, GOLDD, CAPE, LIN = (247, 244, 251, 255), (205, 200, 222, 255), (98, 58, 162, 255), (232, 192, 70, 255), (176, 132, 38, 255), (247, 245, 250, 255), (36, 32, 78, 255)
    bx = .08; top, bh, hw = .78, 2.25, .66            # tall lanky: a slightly longer, wider bean
    # ---- coat worn as a cape, hung BEHIND the legs (the "tails" part), with a tall stand-up collar
    cape = spline([(bx - .62, top + .12), (bx + .7, top + .12), (bx + 1.06, top + 1.4), (bx + 1.22, 4.05), (bx + .4, 4.18), (bx - .3, 4.2), (bx - 1.12, 4.02), (bx - .98, top + 1.4)])
    inked(img, cape, CAPE)
    clip_paint(img, cape, lambda d, l: d.polygon(spline([(bx - .55, top + .9), (bx + .62, top + .9), (bx + .86, 4.1), (bx - .2, 4.25), (bx - .9, 4.05)]), fill=LIN))
    shade(img, cape, .32)
    # ---- legs: black sticks to the dark shoes (white trousers would hide the stick style; the stick IS the leg)
    hips = [(-.2 + bx * .5, 2.86), (.38 + bx * .5, 2.86)]
    for lg in ([hips[0], (-.26, 3.95), (-.32, 4.98)], [hips[1], (.46, 3.95), (.5, 4.98)]): shade(img, tube(img, lg, .15, WHITE), .12)
    for x, s in ((-.32, -1), (.5, 1)): inked(img, blob(x + s * .1, 5.1, .24, .095, ((2, .05, .3),)), (36, 30, 44, 255), w=.03, heavy=(.02, .02))
    # ---- back arm (right): hand shoved in the trouser pocket (the hand disappears behind the hip)
    shade(img, tube(img, [(.5 + bx, top + .42), (.98, 1.95), (.6, 2.75)], .12, PURP), .09, tone=(.6, .55, .75))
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
    # hair front clipped to the head (curls over the top), green sleep mask band with printed eyes
    clip_paint(img, head, lambda d, l: [d.ellipse([P(x, y)[0] - r * R, P(x, y)[1] - r * R, P(x, y)[0] + r * R, P(x, y)[1] + r * R], fill=(30, 26, 38, 255)) for x, y, r in [(-.7, -.82, .32), (-.35, -.95, .32), (0, -1.0, .32), (.35, -.95, .32), (.7, -.82, .32)]])
    band = spline([(-1.02, -.66), (0, -.8), (1.02, -.66), (1.0, -.36), (0, -.48), (-1.0, -.36)], n=10)
    clip_paint(img, blob(0, 0, 1.06, 1.1, HEAD_WOB), lambda d, l: d.polygon(band, fill=(92, 172, 118, 255)))
    clip_paint(img, band, lambda d, l: [d.line([P(i * .2, -.85), P(i * .2 + .32, -.3)], fill=(56, 104, 70, 255), width=int(.028 * R)) or d.line([P(i * .2, -.3), P(i * .2 + .32, -.85)], fill=(56, 104, 70, 255), width=int(.028 * R)) for i in range(-7, 7)])
    for s in (-1, 1):
        q = P(s * .3, -.56); d = ImageDraw.Draw(img); d.ellipse([q[0] - .14 * R, q[1] - .08 * R, q[0] + .14 * R, q[1] + .08 * R], fill=(246, 244, 234, 255), outline=INK, width=int(.022 * R)); d.ellipse([q[0] - .035 * R, q[1] - .035 * R, q[0] + .035 * R, q[1] + .035 * R], fill=INK)
    # face: half-closed eyes (black half-oval under a thick slanted lid), heavy wedge brows, small flat mouth
    d = ImageDraw.Draw(img)
    for (ex, ey), s in (((-.27, -.02), -1), ((.25, -.04), 1)):
        w0, w1 = P(ex - .15, ey - .06), P(ex + .15, ey + .14); d.chord([w0[0], w0[1] - .02 * R, w1[0], w1[1] + .04 * R], 0, 180, fill=(246, 240, 232, 255))
        a, b = P(ex - .11, ey + .0), P(ex + .11, ey + .16); d.pieslice([a[0], a[1] - .08 * R, b[0], b[1] - .08 * R], 0, 180, fill=INK)
        d.line([P(ex - .17, ey + .01 + s * .0), P(ex + .17, ey - .01)], fill=INK, width=int(.07 * R))
        d.polygon([P(ex - s * .2, ey - .3), P(ex + s * .14, ey - .26), P(ex + s * .16, ey - .19), P(ex - s * .2, ey - .24)], fill=INK)
    d.line(spline([(-.2, .47), (0, .45), (.2, .48)], n=8, closed=False), fill=INK, width=int(.055 * R))
    shade(img, head, .34, rim=.05, tone=(.66, .56, .64))
    HS, DY = .72, .3                                  # head at 72 % size, sitting down on the collar
    hl = img.resize((int(W * HS), int(H * HS)), Image.LANCZOS); out = layer()
    out.alpha_composite(hl, (int(CX - CX * HS), int(CY - CY * HS + DY * R)))
    body_img.alpha_composite(out)
    img = body_img
    # ---- front arm (left): raised, palm up, a big ice crystal forming over the hand (held props ~2x real size)
    shade(img, tube(img, [(bx - .6, top + .4), (-1.32, 1.72), (-1.18, 1.1)], .12, PURP), .09, tone=(.6, .55, .75))
    soft(img, blob(-1.18, .45, .62, .75), (150, 230, 255, 255), .22, .75)
    hd = blob(-1.18, 1.04, .17, .17 * .95, ((3, .03, .4),)); disc(img, -1.18, 1.04, .17, SKIN); shade(img, hd, .07, tone=(.66, .56, .64), rimcol=(190, 240, 255))
    for (cx, cy, ln, wd, rot) in ((-1.18, .38, .62, .13, 0), (-1.42, .62, .4, .1, -.55), (-.94, .6, .42, .1, .5), (-1.26, .78, .26, .08, -.2), (-1.06, .8, .24, .08, .3)):
        pts = [(0, -ln), (wd, -ln * .55), (wd, ln * .45), (0, ln * .6), (-wd, ln * .45), (-wd, -ln * .55)]
        pp = [(cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)) for x, y in pts]
        poly = [P(*q) for q in pp]; inked(img, poly, (196, 238, 255, 255), w=.03, heavy=(.02, .02))
        clip_paint(img, poly, lambda d, l, pp=pp: d.polygon([P(*pp[0]), P(*pp[1]), P(*pp[2]), P((pp[0][0] + pp[3][0]) / 2, (pp[0][1] + pp[3][1]) / 2)], fill=(240, 252, 255, 255)))
    return img

LOOKS = {'iceAdm': ice_admiral}
img = LOOKS[LOOK]()
a = np.asarray(img)[..., 3]; ys, xs = np.nonzero(a > 12); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
pad = 6 * SS; x0, y0 = max(0, x0 - pad), max(0, y0 - pad); x1, y1 = min(W - 1, x1 + pad), min(H - 1, y1 + pad)
img = img.crop((x0, y0, x1 + 1, y1 + 1)); w, h = img.size
out = img.resize((w // SS, h // SS), Image.LANCZOS); out.save(os.path.join(OUT, LOOK + '.png'))
# ---- frost that grows over him in the scene: a frost colour layer (with ice spikes past the outline) + an arrival map
def frost_layers(base, x0, y0):
    bw, bh = base.size; al = np.asarray(base)[..., 3].astype(np.float32) / 255; Rp = R0
    U = lambda x, y: ((CX + x * R - x0) / SS, (CY + y * R - y0) / SS)
    yy, xx = np.mgrid[0:bh, 0:bw].astype(np.float32); rs = np.random.RandomState(4)
    nz = ndi.gaussian_filter(rs.rand(bh, bw).astype(np.float32), .09 * Rp); nz = (nz - nz.mean()) / (nz.std() + 1e-6)
    fy = U(0, 5.15)[1]; hx, hy = U(-1.18, 1.0)
    grow = np.minimum(np.clip(fy - yy, 0, None) / Rp / 3.2, np.hypot(xx - hx, yy - hy) / Rp / 2.4) + .07 * nz
    hcx, hcy = U(0, .3); grow = np.where(np.hypot(xx - hcx, (yy - hcy) * 1.05) < .98 * Rp, 9, grow)   # his face stays clear
    ccx, ccy = U(-1.18, .52); grow = np.where(np.hypot(xx - ccx, yy - ccy) < .5 * Rp, 9, grow)          # the crystal stays a crystal
    # crystalline cells: nearest-seed labels -> white crack lines on the cell edges, two ice tones per cell
    seeds = np.zeros((bh, bw), bool); pts = rs.randint(0, [bh, bw], size=(int(bw * bh / 1100), 2)); seeds[pts[:, 0], pts[:, 1]] = True
    _, (iy, ix) = ndi.distance_transform_edt(~seeds, return_indices=True); lab = iy * bw + ix
    edge = (lab != np.roll(lab, 1, 0)) | (lab != np.roll(lab, 1, 1))
    tone = (np.sin(lab * 12.9898) * 43758.5453) % 1
    col = np.zeros((bh, bw, 3), np.float32); col[:] = (150, 204, 240); col[tone > .6] = (118, 180, 232); col[tone < .2] = (186, 226, 250)
    col[ndi.binary_dilation(edge)] = (255, 255, 255)
    sh = ndi.shift(al, (-.03 * Rp, -.03 * Rp), order=0) > .5; col[(al > .5) & ~sh] = (92, 150, 214)   # cool shade on the lower right
    # ice spikes standing out from the outline where the frost reaches (legs, cape hem, the raised arm)
    sp = Image.new('L', (bw * 2, bh * 2), 0); dsp = ImageDraw.Draw(sp)
    sm = ndi.gaussian_filter(al, 2.0); gy, gx = np.gradient(sm); rim_ = (al > .5) & (ndi.binary_dilation(al <= .5, iterations=1))
    ys, xs = np.nonzero(rim_); order = rs.permutation(len(ys)); taken = []
    for k in order:
        y, x = ys[k], xs[k]
        if grow[y, x] > .5 or any(abs(y - ty) + abs(x - tx) < .075 * Rp for ty, tx in taken): continue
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
    a = np.clip(np.maximum(al * .78 * (1 - ink), spa), 0, 1); g2 = np.where(al > .5, grow, np.where(spa > 0, spike_grow, 9))
    col[(spa > .05) & (al < .5)] = (176, 222, 250)
    Image.fromarray(np.dstack([col.astype(np.uint8), (a * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, LOOK + '_frost.png'))
    Image.fromarray((np.clip(g2, 0, 1) * 65535).astype(np.uint16)).save(os.path.join(OUT, LOOK + '_grow.png'))
frost_layers(out, x0, y0)
# normal map ("painted roundness"): blur the silhouette, use it as a height field, gradient -> tangent-space OpenGL normal
al = np.asarray(out)[..., 3].astype(np.float32) / 255; sig = max(1.0, .08 * R0 / 2)
hgt = ndi.gaussian_filter(al, sig) * 3 * sig; gy, gx = np.gradient(hgt)
n = np.dstack([-gx, gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
Image.fromarray(np.dstack([((n + 1) * 127.5).astype(np.uint8), (al * 255).astype(np.uint8)]), 'RGBA').save(os.path.join(OUT, LOOK + '_n.png'))
feet_y = (5.15 * R - (y0 - (CY - 0))) / SS if False else ((CY + 5.15 * R) - y0) / SS
meta = {'w': out.size[0], 'h': out.size[1], 'R': R0, 'feet_x': ((CX + .09 * R) - x0) / SS, 'feet_y': ((CY + 5.15 * R) - y0) / SS, 'head_units_tall': (5.2 + 1.3)}
json.dump(meta, open(os.path.join(OUT, LOOK + '.json'), 'w')); print(meta)
