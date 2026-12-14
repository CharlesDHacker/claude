#!/usr/bin/env python3
"""The surgeon (the room ability) built the way the anime creator (the user calls him Kael) puts a character together, on the
Rick machinery in this folder (painted camera-facing cards, live-drawn limbs, swapped face cards, 3D props in a lit world).
User: "Take inspiration from ... kaels designs and how he puts the limbs body and head shape together."

Measured on his frame (docs/design/trace_surgeon/frame.png; 1 unit = the face's half-width, y down, origin = face centre):
  head   big and wide (rx 1, ry .93), sitting straight on a black turtleneck: no neck, no egg; dark hair behind the face
         showing at both sides down to the jaw; two gold rings in each ear; a small goatee below the chin
  hat    a tall spotted dome wider than the face (half-width 1.43, top -2.0), a band of fur beads sagging across the brow
  torso  square-shouldered, about as wide as the head (shoulders +-1.05), down to black shorts at y 3.0; the yellow top with
         the grinning emblem in the middle; the long open coat over it as its own shape down past the knee
  arms   THICK coloured sleeves (radius .21, about a quarter of the face's width) with a thin dark line; big hands drawn as
         cards with fingers (open palm, or a fist round the sword)
  legs   short sturdy cream legs (radius .19) under the coat, black shoes
  face   his eye: a bold black lash wing with three flicks, a grey iris hanging under it, a sliver of white, heavy lids;
         a one-stroke brush smirk
Thin even dark-navy line (.024). Parts are saved with a rig.json that tools/rick/scene.py reads.
  python3 tools/rick/kael.py OUT_DIR
"""
import json, math, os, sys
import numpy as np
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__))
from paint import Canvas, spline, mix, K

LINE_C = (26, 24, 48); T = .024
SKIN, HAIR, NAVY, NAVY2, TRIM, YEL, BLK, CREAM, WHITE, GOLD = (226, 178, 138), (30, 28, 52), (36, 52, 132), (22, 30, 84), (132, 152, 234), (240, 186, 30), (26, 24, 38), (228, 204, 164), (246, 245, 242), (228, 184, 62)


def shade(c, m, col, light=(-.5, -.8), amt=.16, lite=.06):
    """His soft gradient fill: a little lighter toward the light, a little deeper away from it (no hard cel edge)."""
    yy, xx = np.mgrid[0:c.H, 0:c.W]; ys, xs = np.nonzero(m > .5)
    if len(xs) == 0: return
    cx, cy = xs.mean(), ys.mean(); sz = max(np.ptp(xs), np.ptp(ys)) / 2 + 1
    u = np.clip(((xx - cx) * light[0] + (yy - cy) * light[1]) / sz, -1, 1)
    hi, lo = np.array(mix(col, (255, 255, 255), lite), np.float32), np.array(mix(col, (20, 18, 50), amt), np.float32)
    f = np.where(u[..., None] > 0, np.array(col, np.float32) + (hi - np.array(col)) * u[..., None], np.array(col, np.float32) + (lo - np.array(col)) * (-u[..., None])) / 255
    c.rgb = c.rgb * (1 - m[..., None]) + f * m[..., None]; c.a = np.maximum(c.a, m)
def part(c, m, col, ink=T, **kw):
    if ink: c.put(c.grow(m, ink), LINE_C)
    shade(c, m, col, **kw)
def sq(c, cx, cy, rx, ry, e=2.4, taper=0.0):
    pts = []
    for i in range(160):
        t = i / 160 * 2 * math.pi; x = math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)); y = math.copysign(abs(math.sin(t)) ** (2 / e), math.sin(t))
        pts.append((cx + x * rx * (1 - taper * max(0, y)), cy + y * ry))
    return c.poly(pts, .01)
def blob(c, bx, by, rx, ry, seed):
    return c.poly([(bx + math.cos(t) * rx * (1 + .14 * math.sin(3 * t + seed) + .08 * math.cos(5 * t + seed * 2)), by + math.sin(t) * ry * (1 + .12 * math.cos(2 * t + seed))) for t in [i / 60 * 2 * math.pi for i in range(60)]], .01)


def head(out):
    c = Canvas(-1.4, 1.4, -1.3, 1.25)
    hair = c.poly([(-1.12, -.7), (1.12, -.7), (1.16, .1), (1.06, .52), (.9, .66), (-.9, .66), (-1.06, .52), (-1.16, .1)], .06)
    part(c, hair, HAIR, amt=.1, lite=.04)
    face = sq(c, 0, .02, 1.0, .92, 2.3, taper=.1)
    part(c, face, SKIN, ink=.02, light=(.6, -.7), amt=.13)
    for sx in (-1, 1):
        for dy in (.22, .4):
            ring = c.ell(sx * 1.04, dy, .075, .085) * (1 - c.ell(sx * 1.04, dy, .042, .05)); c.put(c.grow(ring, .014), LINE_C); c.put(ring, GOLD)
    gt = c.poly([(-.12, .86), (.14, .86), (.08, 1.08), (.0, 1.13), (-.07, 1.06)], .012); c.put(gt, HAIR)
    for ex in (-.42, .42):                                                       # soft shadows under the eyes
        c.put(ndi.gaussian_filter(c.stroke([(ex - .2, .3), (ex, .35), (ex + .2, .29)], .06, taper=True), .016 * K) * face * .55, mix(SKIN, (120, 96, 130), .45))
    c.save(os.path.join(out, 'head'))


def eye(c, cx, cy, sx, lid=1.0):
    """His eye (crcard.eye3, measured on the zoomed frame): white sliver, grey iris under a bold black lash wing with flicks.
    lid < 1 lowers the wing over the iris (heavier lids); lid 0 = shut (a curved wing only)."""
    if lid <= 0:
        c.put(c.stroke([(cx - sx * .26, cy + .02), (cx, cy + .07), (cx + sx * .3, cy - .01)], .07, .03), LINE_C)
        c.put(c.stroke([(cx + sx * .27, cy), (cx + sx * .38, cy - .06)], .03, taper=True), LINE_C); return
    drop = (1 - lid) * .07
    wh = c.ell(cx + sx * .02, cy + .04, .24, .085, -sx * .1); c.put(wh, (214, 218, 232))
    iris = c.ell(cx + sx * .03, cy + .04, .11, .105) * c.grow(wh, .03); c.put(iris, (118, 124, 150)); c.put(c.ell(cx + sx * .03, cy + .045, .055, .058), (26, 24, 40))
    c.put(c.ell(cx + sx * .03 - .045, cy + .005, .022, .022), (238, 240, 250))
    lidm = c.poly([(cx - sx * .34, cy - .3), (cx + sx * .46, cy - .3), (cx + sx * .42, cy - .07 + drop), (cx + sx * .02, cy - .09 + drop * 1.6), (cx - sx * .3, cy + .02 + drop * .6)], .01)
    c.put(lidm * c.grow(wh, .06), SKIN)                                         # the lid covers the top of the eye
    wing = c.poly([(cx - sx * .31, cy + .03 + drop * .6), (cx - sx * .2, cy - .05 + drop), (cx + sx * .02, cy - .09 + drop * 1.6), (cx + sx * .26, cy - .1 + drop), (cx + sx * .41, cy - .06 + drop * .5),
                   (cx + sx * .28, cy - .01 + drop), (cx + sx * .05, cy + .01 + drop * 1.4), (cx - sx * .16, cy + .04 + drop * .6)], .012)
    c.put(wing, LINE_C)
    for (ax, ay, bx, by, w) in ((.36, -.075, .47, -.14, .032), (.28, -.085, .37, -.17, .028)): c.put(c.stroke([(cx + sx * ax, cy + ay + drop * .5), (cx + sx * bx, cy + by + drop * .5)], w, w * .3), LINE_C)
    c.put(c.stroke([(cx - sx * .18, cy + .16), (cx + sx * .02, cy + .19), (cx + sx * .22, cy + .15)], .02, taper=True), (176, 120, 112))


FACES = {'cool': dict(lid=.55, mouth='flat'), 'smug': dict(lid=.5, mouth='smirk'), 'talk': dict(lid=.6, mouth='open'),
         'grin': dict(lid=.45, mouth='grin'), 'blink': dict(lid=0, mouth='flat'), 'focus': dict(lid=.75, mouth='flat')}
def face(out, name, f):
    c = Canvas(-1.4, 1.4, -1.3, 1.25)
    for sx, ex in ((-1, -.42), (1, .42)): eye(c, ex, .1, sx, f['lid'])
    m = f['mouth']
    if m == 'flat': c.put(c.stroke([(-.18, .6), (.02, .62), (.2, .58)], .05, .03), LINE_C)
    elif m == 'smirk': c.put(c.stroke([(-.12, .56), (.02, .63), (.17, .6), (.32, .47)], .066, .03), LINE_C)    # one brush stroke, the right corner up
    elif m == 'open':
        mo = c.poly(spline([(-.16, .56), (0, .55), (.2, .52), (.14, .66), (0, .7), (-.13, .64), (-.16, .56)], 6), .01); c.put(c.grow(mo, .024), LINE_C); c.put(mo, (60, 26, 40))
    elif m == 'grin':
        mo = c.poly(spline([(-.26, .52), (0, .56), (.32, .44), (.22, .64), (0, .72), (-.2, .64), (-.26, .52)], 6), .01); c.put(c.grow(mo, .024), LINE_C); c.put(mo, (60, 26, 40))
        c.put(c.poly([(-.22, .53), (.3, .46), (.27, .54), (-.2, .6)], .005) * mo, (250, 248, 244))
    c.save(os.path.join(out, 'face_' + name), relief=False)


def hat(out):
    c = Canvas(-1.75, 1.75, -2.25, -.15)
    dome = c.poly([(-1.3, -.42), (-1.43, -.95), (-1.3, -1.45), (-.86, -1.85), (-.2, -2.02), (.46, -2.0), (1.02, -1.76), (1.37, -1.3), (1.43, -.85), (1.3, -.42)], .16)
    part(c, dome, WHITE, ink=.028, light=(-.55, -.85), amt=.2, lite=0)
    for k, (bx, by, rx, ry) in enumerate(((-.42, -1.8, .2, .11), (.24, -1.82, .2, .1), (-.82, -1.42, .23, .16), (-.2, -1.44, .26, .17), (.44, -1.42, .25, .16),
                                         (-1.06, -1.0, .21, .16), (-.48, -1.0, .27, .17), (.12, -1.0, .27, .17), (.74, -1.0, .24, .17))):
        c.put(blob(c, bx, by, rx, ry, k * 1.7) * dome, (24, 18, 30))
    for i in range(9): c.put(c.ell(-.84 + i * .21, -.36, .12, .08), HAIR)        # a dark scalloped fringe under the fur
    n = 12
    for i in range(n):                                                           # the fur beads sagging across the brow, a crescent on each
        u = i / (n - 1); bx = -1.33 + u * 2.66; by = -.56 + .16 * math.sin(u * math.pi); rr = .17 + .02 * math.sin(i * 2.3)
        b = c.ell(bx, by, rr, rr * 1.2, .35); part(c, b, WHITE, ink=T, light=(-.3, -.9), amt=.18, lite=0)
        c.put(c.stroke([(bx + rr * .25, by - rr * .95), (bx + rr * .8, by + .02), (bx + rr * .25, by + rr * 1.0)], .03, taper=True) * b, (150, 150, 178))
    c.save(os.path.join(out, 'hat'))


def body(out):
    """Torso and coat front (depth 0) and the coat's back panel (its own card, behind the legs)."""
    c = Canvas(-1.6, 1.6, .5, 4.2)
    torso = c.poly(spline([(-.98, 1.12), (-.7, .86), (0, .8), (.7, .86), (.98, 1.12), (1.0, 2.2), (.92, 3.02), (0, 3.06), (-.92, 3.02), (-1.0, 2.2), (-.98, 1.12)], 8), .03)
    part(c, torso, YEL, light=(.4, -.8))
    c.put(torso * c.poly([(-3, 0), (3, 0), (3, 1.22), (-3, 1.26)]), BLK)                                 # the turtleneck
    c.put(c.stroke([(-.38, 1.12), (0, 1.3), (.38, 1.12)], .016) * torso, (90, 86, 120))
    c.put(torso * c.poly([(-3, 2.62), (3, 2.6), (3, 9), (-3, 9)]), BLK)                                  # black shorts
    lx, ly = .02, 1.85                                                                                      # the grinning emblem
    for a in (0.55, 2.59, 3.69, 5.73): c.put(c.stroke([(lx, ly), (lx + math.cos(a) * .4, ly + math.sin(a) * .4)], .05), BLK); c.put(c.ell(lx + math.cos(a) * .43, ly + math.sin(a) * .43, .05, .05), BLK)
    c.put(c.ell(lx, ly, .25, .25), BLK); c.put(c.ell(lx, ly, .21, .21), YEL); c.put(c.ell(lx, ly, .185, .185), BLK); c.put(c.ell(lx, ly, .16, .16), YEL)
    for sx in (-1, 1): c.put(c.ell(lx + sx * .06, ly - .045, .022, .032), BLK)
    c.put(c.stroke([(lx - .09, ly + .03), (lx, ly + .09), (lx + .09, ly + .03)], .032, taper=True), BLK)
    for sx in (-1, 1):                                                           # the open coat: a panel each side from the shoulder past the knee
        pan = c.poly(spline([(sx * .42, .9), (sx * 1.0, .98), (sx * 1.16, 1.3), (sx * 1.2, 2.6), (sx * 1.28, 4.0), (sx * .5, 4.02), (sx * .46, 2.8), (sx * .4, 1.6), (sx * .42, .9)], 6), .04)
        part(c, pan, NAVY, light=(-.3 * sx, -1), amt=.3, lite=.08)
        c.put(c.stroke([(sx * .45, 1.0), (sx * .44, 2.6), (sx * .52, 3.98)], .026) * c.grow(pan, .01), TRIM)
        c.put(c.stroke([(sx * .95, 2.3), (sx * 1.0, 3.2), (sx * 1.06, 3.95)], .018, taper=True) * pan, NAVY2)
        col = c.poly([(sx * .36, .7), (sx * .78, .8), (sx * .96, 1.12), (sx * .66, 1.06), (sx * .5, 1.5), (sx * .4, 1.04)], .01)      # the lapel, turned up by the jaw
        part(c, col, mix(NAVY, (255, 255, 255), .06), light=(.2 * sx, -1), amt=.25); c.put(c.stroke([(sx * .38, .74), (sx * .78, .83)], .024) * c.grow(col, .01), TRIM)
    c.save(os.path.join(out, 'body'))
    b = Canvas(-1.6, 1.6, 2.0, 4.2)                                              # the coat's back panel, seen between the legs
    back = b.poly([(-1.1, 2.3), (1.1, 2.3), (1.24, 4.0), (-1.24, 4.0)], .05); part(b, back, NAVY2, amt=.2, lite=.04)
    b.save(os.path.join(out, 'tails'))


def hands(out):
    """Big drawn hands, wrist at the origin, fingers pointing DOWN (+y): the rig turns them along the forearm."""
    c = Canvas(-.6, .6, -.12, 1.1)                                             # open: a palm, four fingers, a thumb, the small grin tattoo
    m = c.ell(0, .3, .25, .24)
    for k, (fx, ang) in enumerate(((-.17, -.16), (-.06, -.05), (.06, .05), (.17, .16))):
        L = .4 - abs(k - 1.5) * .05; m = np.maximum(m, c.stroke([(fx, .34), (fx + math.sin(ang) * L, .34 + math.cos(ang) * L)], .105))
    m = np.maximum(m, c.stroke([(.2, .2), (.4, .42)], .11))
    part(c, m, SKIN, light=(.5, -.6), amt=.12)
    for fx in (-.11, 0, .11): c.put(c.stroke([(fx, .48), (fx, .56)], .012) * m, mix(SKIN, LINE_C, .4))
    c.put(c.ell(0, .3, .07, .07) * (1 - c.ell(0, .3, .05, .05)), LINE_C); c.put(c.stroke([(-.03, .32), (0, .34), (.03, .32)], .012), LINE_C)
    c.save(os.path.join(out, 'hand_open'))
    c = Canvas(-.45, .45, -.12, .7)                                              # fist: round, knuckle creases, the thumb over the front
    m = c.ell(0, .3, .27, .25); part(c, m, SKIN, light=(.5, -.6), amt=.14)
    for fx in (-.13, -.02, .09): c.put(c.stroke([(fx, .36), (fx + .02, .5)], .016) * m, mix(SKIN, LINE_C, .5))
    th = c.ell(.12, .2, .16, .09, -.5); part(c, th, SKIN, light=(.5, -.6), amt=.1)
    c.save(os.path.join(out, 'hand_fist'))


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    head(out); hat(out); body(out); hands(out)
    for nm, f in FACES.items(): face(out, nm, f)
    json.dump(dict(shirt=NAVY, pants=CREAM, skin=SKIN, look='surgeon'), open(os.path.join(out, 'colors.json'), 'w'))
    json.dump(dict(HIP=[0, 2.9], NECK=[0, .95], SHOULDER={'-1': [-.9, 1.3], '1': [.9, 1.3]}, HIPJ={'-1': [-.4, 2.85], '1': [.4, 2.85]},
                   A=[.96, .9], L=[.86, .84], ARM_R=.21, LEG_R=.19, LINE=.026, FEET=4.62, TOP=-.93, HEIGHT=1.8, hands='cards',
                   foot=[.32, .15], depth=dict(arm=.12, leg=-.12, tails=-.7, hat=.028, foot=.12)),
              open(os.path.join(out, 'rig.json'), 'w'))
    print('painted', out)
