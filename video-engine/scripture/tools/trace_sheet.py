#!/usr/bin/env python3
"""Trace the admiral character sheet (docs/design/iceSuit_target.webp) into a modular SVG.

Pixel-accurate: the sheet is upscaled 4x, every figure pixel is snapped to the sheet's own palette (k-means),
each colour region is traced with potrace into smooth Bezier paths, and regions are split into animatable
<g> groups (cape_back, cape_front, legs, torso, head, arms) with pivot points.
Usage: python3 tools/trace_sheet.py <sheet image> <out.svg>
"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from sklearn.cluster import KMeans
import potrace

SRC, OUT = sys.argv[1], sys.argv[2]
SC = 4
X0, Y0, X1, Y1 = 480, 290, 1470, 830          # figures only; labels and header are typeset
im = Image.open(SRC).convert('RGB')
W0, H0 = im.size
big = im.crop((X0, Y0, X1, Y1)).resize(((X1 - X0) * SC, (Y1 - Y0) * SC), Image.LANCZOS)
A = np.asarray(big).astype(np.float32)
H, W = A.shape[:2]
lum = A @ np.array([.299, .587, .114], np.float32)

# ---- figure mask: everything enclosed by the dark outline (background flood-filled from the borders) ----
barrier = ndi.binary_dilation(lum < 42, iterations=2)
lab, n = ndi.label(~barrier)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
bg = ndi.binary_dilation(bg, iterations=2) & ~(lum < 42)
fig = ~bg
fig = ndi.binary_opening(fig, iterations=1)
flab, fn = ndi.label(fig)
sizes = ndi.sum(fig, flab, range(1, fn + 1))
keep = [i + 1 for i, s in enumerate(sizes) if s > 20000]
fig = np.isin(flab, keep)
flab, fn = ndi.label(fig)

# ---- palette from the figures themselves ----
px = A[fig]
# cluster in a lightness + weighted-chroma space so tints (green band, purple, gold) never merge into greys
def feat(c): L = c @ np.array([.299, .587, .114]); return np.stack([L, 2.4 * (c[:, 0] - c[:, 1]), 2.4 * (c[:, 1] - c[:, 2]) * .9 + 1.2 * (c[:, 0] - c[:, 2]) * .3], 1)
F = feat(px)
km = KMeans(18, n_init=3, random_state=1).fit(F[::17])
lab0 = km.predict(F)
cent = np.array([px[lab0 == k].mean(0) if (lab0 == k).any() else [0, 0, 0] for k in range(18)])
labels = np.full((H, W), -1, np.int16)
labels[fig] = lab0
# smooth the label map (majority vote) so traced shapes are clean
# strong majority smoothing (removes the sheet's low-res stair-steps and speckle); outlines get a boost so thin lines survive
INKW = [1.35 if (c @ np.array([.299, .587, .114])) < 32 else 1.0 for c in cent]
votes = np.stack([ndi.gaussian_filter((labels == k).astype(np.float32), 3.0) * INKW[k] for k in range(len(cent))])
labels = np.where(fig, votes.argmax(0), -1).astype(np.int16)

def _ink_cleanup():
    # antialiased background pixels hugging the outline become ink, so no grey halo rings the silhouette
    band = fig & ~ndi.binary_erosion(fig, iterations=5)
    Ls = cent @ np.array([.299, .587, .114]); ink = int(np.argmin(Ls))
    darkish = np.isin(labels, [k for k in range(len(cent)) if Ls[k] < 105])
    labels[band & darkish] = ink
_ink_cleanup()
def cls(c):
    r, g, b = c; L = .299 * r + .587 * g + .114 * b
    if L < 30: return 'ink'
    if r > 140 and g > 110 and b < 120 and r > b + 50: return 'gold'
    if g > r + 4 and g > b and L > 70: return 'green'
    if r > g + 12 and g > b + 4 and r > 60: return 'skin'
    if r > g + 10 and g >= b and r > 40 and L < 80: return 'skin'   # dark brown fist/face lines
    if b > g + 14 and r > g and L < 90: return 'purple'
    if L > 165: return 'white'
    if L > 95: return 'grey'
    if L < 46: return 'dark'
    return 'mid'
CLS = [cls(c) for c in cent]
HEX = ['#%02x%02x%02x' % tuple(int(round(v)) for v in c) for c in cent]
print('palette', list(zip(HEX, CLS)))

# ---- body parts (polygons in sheet pixels; colour rules decide shared pixels) ----
P = json.load(open(__file__.replace('.py', '_parts.json')))
def polymask(pts):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([((x - X0) * SC, (y - Y0) * SC) for x, y in pts], fill=1); return np.asarray(m).astype(bool)
yy = (np.arange(H)[:, None] / SC + Y0) * np.ones((1, W))
clsmap = np.full((H, W), '', object)
for k, c in enumerate(CLS): clsmap[labels == k] = c
ORDER = ['cape_back', 'cape_front', 'right_leg', 'left_leg', 'torso', 'head', 'right_arm', 'left_arm']
part = np.full((H, W), '', object)
poses = []
for pose in P['poses']:
    cx = (pose['x0'] - X0) * SC, (pose['x1'] - X0) * SC
    # a pose = the connected figure blobs whose centre lies in its column (neighbouring capes overlap columns)
    ids = [i for i in range(1, fn + 1) if cx[0] <= ndi.center_of_mass(flab == i)[1] < cx[1]]
    pm = np.isin(flab, ids)
    free = pm & (part == '')
    def take(mask, name):
        global part
        m = mask & free; part[m] = pose['id'] + ':' + name; free[m] = False
    hm = polymask(pose['head'])
    collar = np.isin(clsmap, ['white', 'grey']) & (yy > pose['collarY']) | (clsmap == 'purple') & (yy > pose['collarY'] + 15) | (clsmap == 'gold')
    take(hm & ~collar, 'head')
    for side in ('right_arm', 'left_arm'):
        take(polymask(pose[side]) & np.isin(clsmap, ['purple', 'skin', 'ink']), side)
    for side in ('right_leg', 'left_leg'):
        lm = polymask(pose[side])
        dark = np.isin(clsmap, ['dark', 'mid'])
        take(lm & (~dark | (yy > pose['shoeY'])), side)
    take(polymask(pose['torso']) & ~np.isin(clsmap, ['dark', 'mid']) | (hm & collar), 'torso')  # cape lining stays with the cape
    take(np.isin(clsmap, ['white', 'grey']), 'cape_front')
    take(pm, 'cape_back')
    poses.append(pose)

# ---- tracing ----
def trace(mask, dil=0):
    if dil: mask = ndi.binary_dilation(mask, iterations=dil)
    if mask.sum() < 30: return ''
    plist = potrace.Bitmap(~mask).trace(turdsize=60, alphamax=1.3, opticurve=True, opttolerance=.6)
    f = lambda p: '%.1f %.1f' % (X0 + p.x / SC, Y0 + p.y / SC)
    d = []
    for c in plist:
        d.append('M' + f(c.start_point))
        for s in c.segments:
            d.append(('L%s L%s' % (f(s.c), f(s.end_point))) if s.is_corner else ('C%s %s %s' % (f(s.c1), f(s.c2), f(s.end_point))))
        d.append('Z')
    return ''.join(d)

def group(pid, name, pivot):
    pmask = part == pid + ':' + name
    if not pmask.any(): return ''
    ks = [k for k in range(len(cent)) if (pmask & (labels == k)).sum() > 60]
    ks.sort(key=lambda k: -(pmask & (labels == k)).sum())
    out = []
    dom = [k for k in ks if CLS[k] != 'ink']
    base = HEX[dom[0]] if dom else HEX[ks[0]]
    if name == 'cape_back':
        under = np.zeros_like(pmask)
        for nm in ('right_arm', 'left_arm', 'right_leg', 'left_leg', 'torso'): under |= part == pid + ':' + nm
        dk = [k for k in ks if CLS[k] == 'dark']
        # only inside the coat's outline: a raised arm against the sky must not leave a dark ghost behind
        coat = np.zeros_like(pmask)
        for nm in ('cape_back', 'cape_front'): coat |= part == pid + ':' + nm
        # the coat's area = on every row, everything between its leftmost and rightmost pixel (limbs held out stay outside)
        span = np.zeros_like(coat)
        for r in np.nonzero(coat.any(1))[0]:
            c = np.nonzero(coat[r])[0]; span[r, c[0]:c[-1] + 1] = True
        coat = span
        out.append('<path class="behind" fill="%s" d="%s"/>' % (base, trace(ndi.binary_dilation(under, iterations=3) & coat)))
    # parts painted earlier spread a little under the later ones (fills the antialias seam); front parts do not spread
    # ...but only into parts painted LATER (they cover the spill); never over parts already painted (that made the seam lines)
    spread = {'cape_back': 4, 'cape_front': 3, 'right_leg': 3, 'left_leg': 3, 'torso': 3}.get(name, 0)
    later = np.zeros_like(pmask)
    for nm in ORDER[ORDER.index(name) + 1:]: later |= part == pid + ':' + nm
    lim = pmask | (ndi.binary_dilation(pmask, iterations=spread) & later) if spread else pmask
    out.append('<path fill="%s" d="%s"/>' % (base, trace(lim)))  # overlaps neighbours a little: no seams
    for k in dom[1:]:
        col = HEX[k]
        if name == 'head' and (cent[k] @ np.array([.299, .587, .114])) < 80 and CLS[k] not in ('skin', 'green', 'purple'):
            col = '#%02x%02x%02x' % tuple(int(v) for v in (cent[k] * .45 + np.array([16, 15, 24]) * .55))  # soft hair sheen, not blotches
        out.append('<path fill="%s" d="%s"/>' % (col, trace(ndi.binary_dilation(pmask & (labels == k), iterations=2) & lim)))
    for k in ks:
        if CLS[k] == 'ink': out.append('<path fill="%s" d="%s"/>' % (HEX[k], trace(pmask & (labels == k))))
    px_, py_ = pivot
    import re
    out = [re.sub(r'fill="(#[0-9a-f]{6})"', r'fill="\1" stroke="\1"', o) for o in out]
    return ('<g id="%s_%s" class="part %s" data-pivot="%g %g" style="transform-origin:%gpx %gpx">\n  ' % (pid, name, name, px_, py_, px_, py_)) + '\n  '.join(o for o in out if 'd=""' not in o) + '\n</g>'

svg = []
for pose in poses:
    pid = pose['id']; body = []
    sx, sy, srx, sry = pose['shadow']
    body.append('<ellipse class="shadow" cx="%g" cy="%g" rx="%g" ry="%g" fill="#2c2d3a" opacity=".85"/>' % (sx, sy, srx, sry))
    for name in ORDER: body.append(group(pid, name, pose['pivots'][name]))
    svg.append('<g id="%s" class="pose">\n%s\n</g>' % (pid, '\n'.join(b for b in body if b)))
open(OUT, 'w').write('\n'.join(svg))
print('wrote', OUT)
