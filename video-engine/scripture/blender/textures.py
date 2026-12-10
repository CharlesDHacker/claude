# Hand-painted texture sheets for the Blender characters (drawn with PIL, 2x supersampled).
# Face sheets map onto the head's front by object coords: u = x/HW + .5, v = z/HH + .5.
import math, random, sys, os
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), 'tex')
INK = (27, 21, 40, 255)
SS = 2

def canvas(w, h): return Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0))
def done(im, name, blur=0):
    w, h = im.size; im = im.resize((w // SS, h // SS), Image.LANCZOS)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    im.save(os.path.join(OUT, name)); return im

def wobble_poly(pts, amp, rnd):
    out = []
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        n = max(2, int(math.dist(a, b) / 12))
        for k in range(n):
            t = k / n; out.append((a[0] + (b[0] - a[0]) * t + rnd.uniform(-amp, amp), a[1] + (b[1] - a[1]) * t + rnd.uniform(-amp, amp)))
    return out

def stroke(d, pts, w, col):
    for i in range(len(pts) - 1): d.line([pts[i], pts[i + 1]], fill=col, width=int(w))
    for p in pts: d.ellipse([p[0] - w / 2 + 1, p[1] - w / 2 + 1, p[0] + w / 2 - 1, p[1] + w / 2 - 1], fill=col)

def quad(a, c, b, n=16):  # quadratic bezier a->b with control c
    return [((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]) for t in [i / n for i in range(n + 1)]]

# ---------------- Luffy face ----------------
def luffy_face(expr='neutral', name=None):
    W, H = 1024, 922; im = canvas(W, H); d = ImageDraw.Draw(im); S = SS; rnd = random.Random(4)
    X = lambda u: u * W * S; Y = lambda v: v * H * S          # v measured from the TOP of the sheet
    # soft blush (separate layer, blurred)
    bl = Image.new('RGBA', im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(bl)
    for s in (-1, 1): bd.ellipse([X(.5 + s * .29) - 90 * S, Y(.7) - 38 * S, X(.5 + s * .29) + 90 * S, Y(.7) + 38 * S], fill=(236, 120, 118, 120))
    im.alpha_composite(bl.filter(ImageFilter.GaussianBlur(26 * S)))
    # fringe: jagged black bangs hanging from under the hat brim
    tips = [(.0, .5), (.06, .3), (.1, .46), (.17, .28), (.22, .43), (.29, .27), (.34, .41), (.41, .26), (.47, .4), (.53, .27), (.59, .41), (.66, .27), (.72, .43), (.79, .28), (.85, .45), (.9, .3), (.95, .5), (1, .32)]
    poly = [(X(-.02), Y(0)), (X(1.02), Y(0)), (X(1.02), Y(.36))]
    pts = []
    for i, (u, v) in enumerate(tips): pts.append((X(u), Y(v + (.03 if i % 2 else 0))))
    poly += list(reversed(pts)) + [(X(-.02), Y(.4))]
    d.polygon(wobble_poly(poly, 2.5 * S, rnd), fill=INK)
    # a couple of strand highlights in the bangs
    for u in (.3, .62): stroke(d, quad((X(u), Y(.08)), (X(u + .02), Y(.15)), (X(u + .01), Y(.21))), 5 * S, (70, 62, 96, 255))
    ex, ey, ew, eh = .17, .56, .064, .088
    for s in (-1, 1):
        cx, cy = X(.5 + s * ex), Y(ey)
        if expr == 'happy':
            stroke(d, quad((cx - ew * W * S, cy + 8 * S), (cx, cy - eh * H * S * 1.6), (cx + ew * W * S, cy + 8 * S)), 13 * S, INK); continue
        w, h = ew * W * S, eh * H * S
        # eye: dark rounded shape, the top cut flat and slanted (determined look)
        d.ellipse([cx - w, cy - h, cx + w, cy + h], fill=INK)
        cut = [(cx - w * 1.4, cy - h * (.45 if s < 0 else .78)), (cx + w * 1.4, cy - h * (.78 if s < 0 else .45)), (cx + w * 1.4, cy - h * 2), (cx - w * 1.4, cy - h * 2)]
        d.polygon(cut, fill=(0, 0, 0, 0))
        # heavy lid line along the cut
        stroke(d, [(cx - w * 1.2, cy - h * (.4 if s < 0 else .82)), (cx + w * 1.2, cy - h * (.82 if s < 0 else .4))], 13 * S, INK)
        d.ellipse([cx - w * .5, cy - h * .35, cx - w * .05, cy + h * .1], fill=(255, 255, 255, 255)); d.ellipse([cx + w * .25, cy + h * .35, cx + w * .5, cy + h * .6], fill=(255, 255, 255, 255))
        # brow: thick wedge, inner end low
        bi, bo = (cx - s * w * 1.0, Y(ey - .13) + 10 * S), (cx + s * w * 1.35, Y(ey - .17))
        d.polygon(wobble_poly([(bi[0], bi[1] - 8 * S), (bo[0], bo[1] - 10 * S), (bo[0], bo[1] + 6 * S), (bi[0], bi[1] + 12 * S)], 1.2 * S, rnd), fill=INK)
    # scar under his left eye (viewer's right): a short curved cut with two stitches
    sx, sy = X(.5 + ex + .015), Y(.69)
    stroke(d, quad((sx - 34 * S, sy + 4 * S), (sx, sy - 8 * S), (sx + 34 * S, sy + 2 * S)), 6 * S, (168, 40, 40, 255))
    for k in (-1, 1): stroke(d, [(sx + k * 13 * S - 4 * S, sy - 16 * S), (sx + k * 13 * S + 4 * S, sy + 14 * S)], 5 * S, (168, 40, 40, 255))
    # mouth
    my = Y(.83)
    if expr == 'happy': stroke(d, quad((X(.44), my - 6 * S), (X(.5), my + 22 * S), (X(.56), my - 6 * S)), 8 * S, INK)
    else: stroke(d, quad((X(.455), my + 4 * S), (X(.5), my - 6 * S), (X(.545), my + 4 * S)), 8 * S, INK)
    return done(im, name or f'luffy_face_{expr}.png')

# ---------------- Luffy vest front ----------------
def luffy_vest():
    W = H = 1024; im = canvas(W, H); d = ImageDraw.Draw(im); S = SS; rnd = random.Random(7)
    X = lambda u: u * W * S; Y = lambda v: v * H * S
    skin = (243, 199, 156, 255)
    # the open front: a wide V of bare chest down to the sash
    vp = [(X(.27), Y(-.02)), (X(.73), Y(-.02)), (X(.6), Y(1.02)), (X(.4), Y(1.02))]
    d.polygon(wobble_poly(vp, 1.5 * S, rnd), fill=skin)
    # painted shading on the chest: darker toward the vest edges
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    for s in (-1, 1): sd.polygon([(X(.5 + s * .23), Y(-.02)), (X(.5 + s * .15), Y(-.02)), (X(.5 + s * .07), Y(1.02)), (X(.5 + s * .1), Y(1.02))], fill=(200, 130, 100, 110))
    sh = sh.filter(ImageFilter.GaussianBlur(14 * S)); mask = Image.new('L', im.size, 0); ImageDraw.Draw(mask).polygon(vp, fill=255)
    im.paste(Image.alpha_composite(im, sh), (0, 0), mask)
    # pecs and the X scar
    for s in (-1, 1): stroke(d, quad((X(.5 + s * .02), Y(.47)), (X(.5 + s * .09), Y(.53)), (X(.5 + s * .17), Y(.44))), 5 * S, (150, 82, 60, 200))
    stroke(d, [(X(.5), Y(.5)), (X(.5), Y(.62))], 4 * S, (150, 82, 60, 150))
    sc = (206, 92, 80, 255)
    for a, b in (((.41, .12), (.59, .4)), ((.59, .12), (.41, .4))):
        stroke(d, [(X(a[0]), Y(a[1])), (X(b[0]), Y(b[1]))], 7 * S, sc)
    # vest edges (ink)
    stroke(d, [(X(.27), Y(-.02)), (X(.4), Y(1.02))], 9 * S, INK); stroke(d, [(X(.73), Y(-.02)), (X(.6), Y(1.02))], 9 * S, INK)
    # buttons on his right panel (viewer's left)
    for v in (.22, .47, .72):
        u = .27 + (.4 - .27) * v - .06; d.ellipse([X(u) - 20 * S, Y(v) - 20 * S, X(u) + 20 * S, Y(v) + 20 * S], fill=(242, 196, 58, 255), outline=INK, width=6 * S)
    return done(im, 'luffy_vest.png')

if __name__ == '__main__':
    luffy_face('neutral'); luffy_face('happy'); luffy_vest(); print('ok')


def luffy_face2(expr='neutral', name=None):
    W, H = 1024, 900; im = canvas(W, H); d = ImageDraw.Draw(im); S = SS; rnd = random.Random(4)
    X = lambda u: u * W * S; Y = lambda v: v * H * S
    bl = Image.new('RGBA', im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(bl)
    for s in (-1, 1): bd.ellipse([X(.5 + s * .3) - 80 * S, Y(.71) - 34 * S, X(.5 + s * .3) + 80 * S, Y(.71) + 34 * S], fill=(240, 110, 110, 150))
    im.alpha_composite(bl.filter(ImageFilter.GaussianBlur(22 * S)))
    # bangs
    tips = [(.0, .5), (.05, .33), (.1, .47), (.16, .3), (.22, .44), (.28, .29), (.34, .42), (.41, .27), (.47, .4), (.53, .27), (.59, .41), (.66, .28), (.72, .44), (.78, .29), (.85, .46), (.9, .32), (.95, .5), (1, .34)]
    poly = [(X(-.02), Y(0)), (X(1.02), Y(0)), (X(1.02), Y(.36))] + [(X(u), Y(v + (.03 if i % 2 else 0))) for i, (u, v) in reversed(list(enumerate(tips)))] + [(X(-.02), Y(.4))]
    d.polygon(wobble_poly(poly, 2 * S, rnd), fill=INK)
    ex, ey = .19, .58; ew, eh = .085 * W * S, .115 * H * S
    for s in (-1, 1):
        cx, cy = X(.5 + s * ex), Y(ey)
        if expr == 'happy':
            stroke(d, quad((cx - ew, cy + 10 * S), (cx, cy - eh * 1.5), (cx + ew, cy + 10 * S)), 16 * S, INK); continue
        # eye: big dark shape, the top edge flat and slanting down toward the nose (determined)
        inner_top, outer_top = cy - eh * .55, cy - eh * .95
        top_in = (cx - s * ew, inner_top); top_out = (cx + s * ew, outer_top)
        pts = [top_in] + [(cx + s * ew * math.cos(t), cy + eh * .1 + eh * .9 * math.sin(t)) for t in [i / 20 * math.pi for i in range(21)]][::(1 if s < 0 else 1)]
        eye = [top_in, top_out] + [(cx + s * ew * math.cos(t), cy + eh * .05 + eh * .85 * math.sin(t)) for t in [i / 24 * math.pi for i in range(25)]]
        d.polygon(eye, fill=(20, 16, 30, 255))
        # iris glint: dark blue-grey lower half, then highlights
        gl = Image.new('RGBA', im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(gl); gd.ellipse([cx - ew * .6, cy + eh * .1, cx + ew * .6, cy + eh * .85], fill=(70, 72, 110, 255))
        mk = Image.new('L', im.size, 0); ImageDraw.Draw(mk).polygon(eye, fill=255); im.paste(Image.alpha_composite(im, gl.filter(ImageFilter.GaussianBlur(8 * S))), (0, 0), mk); d = ImageDraw.Draw(im)
        d.ellipse([cx - s * ew * .55 - ew * .28, cy - eh * .45, cx - s * ew * .55 + ew * .28, cy - eh * .45 + ew * .56], fill=(255, 255, 255, 255))
        d.ellipse([cx + s * ew * .3 - ew * .13, cy + eh * .35, cx + s * ew * .3 + ew * .13, cy + eh * .35 + ew * .26], fill=(255, 255, 255, 255))
        # heavy upper lash with an outer flick, short lower lash
        stroke(d, [(top_in[0] - s * 6 * S, top_in[1] + 4 * S), (top_out[0] + s * 14 * S, top_out[1] - 2 * S), (top_out[0] + s * 30 * S, top_out[1] - 16 * S)], 15 * S, INK)
        stroke(d, quad((cx + s * ew * .2, cy + eh * 1.05), (cx + s * ew * .75, cy + eh * 1.0), (cx + s * ew * 1.05, cy + eh * .7)), 6 * S, INK)
        # brow: thick wedge, inner end pulled down
        bi, bo = (cx - s * ew * 1.0, Y(ey - .14)), (cx + s * ew * 1.25, Y(ey - .21))
        d.polygon(wobble_poly([(bi[0], bi[1] - 6 * S), (bo[0], bo[1] - 12 * S), (bo[0] + s * 10 * S, bo[1] + 4 * S), (bi[0], bi[1] + 14 * S)], 1 * S, rnd), fill=INK)
    # scar under his left eye (viewer's right)
    sx, sy = X(.5 + ex + .02), Y(.74)
    stroke(d, quad((sx - 40 * S, sy + 6 * S), (sx, sy - 10 * S), (sx + 40 * S, sy + 2 * S)), 7 * S, (178, 36, 40, 255))
    for k in (-1, 1): stroke(d, [(sx + k * 15 * S - 5 * S, sy - 18 * S), (sx + k * 15 * S + 5 * S, sy + 16 * S)], 6 * S, (178, 36, 40, 255))
    my = Y(.85)
    if expr == 'happy': stroke(d, quad((X(.43), my - 8 * S), (X(.5), my + 26 * S), (X(.57), my - 8 * S)), 10 * S, INK)
    else:
        stroke(d, quad((X(.45), my + 6 * S), (X(.5), my - 8 * S), (X(.55), my + 6 * S)), 10 * S, INK)
        stroke(d, [(X(.485), my + 20 * S), (X(.515), my + 20 * S)], 6 * S, INK)
    return done(im, name or f'luffy2_face_{expr}.png')

if __name__ == '__main__':
    luffy_face2('neutral'); luffy_face2('happy')
