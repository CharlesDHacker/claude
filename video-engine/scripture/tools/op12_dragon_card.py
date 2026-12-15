"""OP12: paint the dragon as flat 2D art in the house style (thick plum ink, flat colour, one cel shadow per shape), drawn
from the user's reference: blue scales, a gold plated belly, a black flame mane down the spine, branching golden-brown horns,
long thin black whiskers, blue claws with a spiked cuff, riding orange flame clouds. (History: a glowing tube, then a 3D model:
"That dragon model looks bad".) Side view, facing LEFT. The scene (tools/blender/op12_rubber.py fx_dragon) lays the body tile
along a ribbon, puts the head card at its front and hangs the claw and flame-cloud cards off it.
Usage: python3 tools/op12_dragon_card.py OUT_DIR
  -> dragon_head.png (+ .json: neck point, neck height), dragon_body.png (tiles sideways; + .json), dragon_claw.png, dragon_flame.png"""
import sys, os, json, math
from PIL import Image, ImageDraw, ImageChops
OUT = sys.argv[1]; SS = 2
INK = (26, 20, 40, 255); BLUE, BLUED, BLUEL = (40, 118, 226, 255), (22, 66, 164, 255), (96, 184, 246, 255)
GOLD, GOLDD, LIME = (250, 196, 60, 255), (214, 140, 34, 255), (176, 206, 70, 255)
HORN, HORND = (226, 160, 66, 255), (168, 104, 36, 255); MANE, MANEL = (24, 20, 34, 255), (74, 62, 118, 255)
RED, PINK, WHITE = (176, 26, 40, 255), (246, 130, 140, 255), (255, 255, 250, 255)
FL1, FL2, FL3 = (255, 150, 44, 255), (255, 208, 84, 255), (255, 246, 200, 255)


class Canvas:
    def __init__(s, w, h): s.W, s.H = w * SS, h * SS; s.img = Image.new('RGBA', (s.W, s.H), (0, 0, 0, 0))
    def P(s, x, y): return (x * SS, y * SS)
    def spline(s, pts, n=12, closed=True):
        out = []; m = len(pts); rng = range(m) if closed else range(m - 1)
        for i in rng:
            p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
            if not closed: p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, m - 1)]
            for k in range(n):
                t = k / n; t2, t3 = t * t, t * t * t
                out.append(s.P(*[.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)]))
        if not closed: out.append(s.P(*pts[-1]))
        return out
    def inked(s, poly, col, w=8, ink=INK):
        """Fill a shape with an even ink line round it (a thick round-jointed stroke under the fill: fast, no filters)."""
        d = ImageDraw.Draw(s.img); ww = int(2 * w * SS)
        if w > 0:
            d.line(list(poly) + [poly[0], poly[1]], fill=ink, width=ww, joint='curve')
            for x, y in poly[::3]: d.ellipse([x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2], fill=ink)
        d.polygon(poly, fill=col); m = Image.new('L', (s.W, s.H), 0); ImageDraw.Draw(m).polygon(poly, fill=255); return m
    def clip(s, m, fn):
        l = Image.new('RGBA', (s.W, s.H), (0, 0, 0, 0)); fn(ImageDraw.Draw(l)); l.putalpha(ImageChops.multiply(l.split()[3], m)); s.img.alpha_composite(l)
    def stroke(s, pts, w0, w1, col, ink=5, inkc=INK, n=14):
        """A tapered brush stroke (whisker, flame lick): width w0 at the start to w1 at the end."""
        q = s.spline(pts, n, closed=False); m = len(q); L, R = [], []
        for i, (x, y) in enumerate(q):
            a, b = q[max(0, i - 1)], q[min(m - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d, dx / d
            w = (w0 + (w1 - w0) * (i / (m - 1)) ** .8) * SS / 2; L.append((x + nx * w, y + ny * w)); R.append((x - nx * w, y - ny * w))
        return s.inked(L + R[::-1], col, ink, inkc)
    def lick(s, x, y, ang, ln, w, col=MANE, hi=MANEL, curl=1, ink=4, inkc=INK):
        """One flame lick of the mane: a fat tapered stroke that leans along ang and hooks over at its tip."""
        ca, sa = math.cos(ang), math.sin(ang); px, py = -sa * curl, ca * curl
        pts = [(x, y), (x + ca * ln * .4 - px * ln * .10, y + sa * ln * .4 - py * ln * .10), (x + ca * ln * .78 + px * ln * .02, y + sa * ln * .78 + py * ln * .02),
               (x + ca * ln + px * ln * .2, y + sa * ln + py * ln * .2), (x + ca * ln * .96 + px * ln * .36, y + sa * ln * .96 + py * ln * .36)]
        m = s.stroke(pts, w, 2, col, ink, inkc)
        if hi: s.clip(m, lambda d: d.line(s.spline([(pts[0][0] + px * w * .2, pts[0][1] + py * w * .2), (pts[1][0] + px * w * .16, pts[1][1] + py * w * .16), pts[2]], 8, closed=False), fill=hi, width=int(5 * SS)))
        return m
    def save(s, name, crop=True):
        out = s.img.resize((s.W // SS, s.H // SS), Image.LANCZOS); bb = out.getbbox() if crop else (0, 0) + out.size
        out = out.crop(bb); out.save(os.path.join(OUT, name)); return out, bb


def scales(c, m, x0, x1, y0, y1, sw=60, shh=44):
    """Rows of overlapping scallop scales: a dark lower rim and a light spot on each."""
    def fn(d):
        j = 0; y = y0
        while y < y1 + shh:
            x = x0 - sw + (sw / 2 if j % 2 else 0)
            while x < x1 + sw:
                d.arc([c.P(x, y - shh), c.P(x + sw, y + shh * .2)], 10, 170, fill=BLUED, width=int(5 * SS))
                d.ellipse([c.P(x + sw * .34, y - shh * .52), c.P(x + sw * .62, y - shh * .3)], fill=BLUEL)
                x += sw
            y += shh * .8; j += 1
    c.clip(m, fn)


def head():
    c = Canvas(1700, 1250); P = c.P; OX, OY = 120, 150
    q = lambda pts: [(x + OX, y + OY) for x, y in pts]
    # ---- behind: the black flame mane streaming back off the skull and neck, then the far horn
    for x, y, a, ln, w in ((960, 330, -.95, 250, 92), (1060, 350, -.75, 300, 104), (1160, 380, -.6, 290, 100), (1250, 410, -.5, 250, 92), (900, 300, -1.2, 210, 80),
                           (1010, 700, .55, 210, 84), (1130, 730, .45, 200, 78), (900, 760, .8, 170, 70)):
        c.lick(x + OX, y + OY, a, ln, w, curl=-1 if a < 0 else 1)
    def horn(dx, dy, col, cold):
        mn = c.spline(q([(770 + dx, 322 + dy), (860 + dx, 230 + dy), (980 + dx, 120 + dy), (1120 + dx, 30 + dy), (1250 + dx, -40 + dy), (1150 + dx, 80 + dy), (1030 + dx, 190 + dy), (930 + dx, 290 + dy), (850 + dx, 372 + dy)]), 10)
        t1 = c.spline(q([(955 + dx, 190 + dy), (960 + dx, 70 + dy), (930 + dx, -60 + dy), (1010 + dx, 40 + dy), (1040 + dx, 150 + dy)]), 8)
        t2 = c.spline(q([(1060 + dx, 120 + dy), (1150 + dx, 110 + dy), (1270 + dx, 150 + dy), (1160 + dx, 190 + dy), (1040 + dx, 196 + dy)]), 8)
        for tn in (t1, t2): c.inked(tn, col)
        m = c.inked(mn, col); c.clip(m, lambda d: d.polygon(c.spline(q([(820 + dx, 400 + dy), (960 + dx, 300 + dy), (1270 + dx, -20 + dy), (1300 + dx, 420 + dy)]), 6), fill=cold))
        c.clip(m, lambda d: [d.line([P(840 + dx + OX + k * 62, 250 + dy + OY - k * 58), P(890 + dx + OX + k * 62, 300 + dy + OY - k * 58)], fill=cold, width=int(6 * SS)) for k in range(6)])
    horn(90, -10, HORND, (128, 78, 30, 255)); horn(0, 0, HORN, HORND)
    # ---- neck stub: its right edge (x = 1335) is the body tile's cross-section, so the ribbon joins on cleanly
    neck = c.spline(q([(880, 400), (1100, 398), (1335, 410), (1345, 560), (1335, 720), (1100, 752), (880, 740)]), 8)
    nm = c.inked(neck, BLUE); scales(c, nm, 860 + OX, 1360 + OX, 430 + OY, 640 + OY)
    c.clip(nm, lambda d: d.polygon(c.spline(q([(850, 628), (1100, 640), (1360, 622), (1360, 800), (850, 800)]), 6), fill=LIME))
    c.clip(nm, lambda d: d.polygon(c.spline(q([(850, 650), (1100, 662), (1360, 644), (1360, 800), (850, 800)]), 6), fill=GOLD))
    c.clip(nm, lambda d: d.polygon(c.spline(q([(850, 716), (1100, 728), (1360, 706), (1360, 800), (850, 800)]), 6), fill=GOLDD))
    c.clip(nm, lambda d: [d.line(c.spline(q([(950 + k * 80, 652), (938 + k * 80, 700), (950 + k * 80, 760)]), 6, closed=False), fill=GOLDD, width=int(6 * SS)) for k in range(6)])
    # ---- the open mouth, tongue, lower jaw with its teeth
    c.inked(c.spline(q([(330, 560), (560, 575), (800, 590), (830, 668), (600, 712), (380, 700)]), 8), RED)
    c.inked(c.spline(q([(450, 672), (560, 632), (690, 640), (760, 668), (640, 700), (500, 704)]), 8), PINK, 5)
    jaw = c.spline(q([(352, 708), (560, 722), (790, 694), (872, 640), (906, 724), (806, 806), (560, 812), (400, 780), (326, 742)]), 10)
    jm = c.inked(jaw, BLUEL); c.clip(jm, lambda d: d.polygon(c.spline(q([(300, 772), (900, 760), (920, 850), (300, 850)]), 4), fill=BLUE))
    for k in range(6): x = 384 + k * 72 + OX; c.inked([P(x, 718 + OY), P(x + 22, 654 + OY - (20 if k in (0, 2) else 0)), P(x + 46, 720 + OY)], WHITE, 4)
    # ---- skull and snout: one blue shape, cel shadow below, a light band along the top, scales on the cheek
    hd = c.spline(q([(212, 458), (226, 396), (290, 366), (372, 384), (520, 366), (640, 312), (760, 286), (884, 314), (952, 420), (958, 560), (902, 642), (780, 614), (600, 592), (420, 574), (290, 562), (222, 524)]), 10)
    hm = c.inked(hd, BLUE)
    scales(c, hm, 800 + OX, 980 + OX, 400 + OY, 640 + OY, 52, 40)
    c.clip(hm, lambda d: d.polygon(c.spline(q([(200, 524), (420, 512), (640, 540), (820, 566), (980, 540), (980, 700), (200, 700)]), 8), fill=BLUED))
    c.clip(hm, lambda d: d.line(c.spline(q([(292, 388), (420, 402), (540, 384), (650, 334), (764, 306)]), 10, closed=False), fill=BLUEL, width=int(16 * SS)))
    c.clip(hm, lambda d: [d.line(c.spline(q([(420 + k * 56, 418), (446 + k * 56, 432), (470 + k * 56, 418)]), 5, closed=False), fill=BLUED, width=int(5 * SS)) for k in range(3)])   # snout wrinkles
    for k in range(7): x = 322 + k * 70 + OX; c.inked([P(x, 568 + OY), P(x + 22, 634 + OY + (30 if k in (0, 3) else 0)), P(x + 46, 572 + OY)], WHITE, 4)      # upper fangs
    c.inked(c.spline(q([(222, 396), (254, 346), (322, 340), (356, 386), (300, 412)]), 8), BLUEL)                                                          # the nose bump
    ImageDraw.Draw(c.img).ellipse([P(258 + OX, 384 + OY), P(292 + OX, 410 + OY)], fill=INK)
    # ---- the eye: a yellow slit eye ringed red under a heavy black brow that runs back into the mane
    em = c.inked(c.spline(q([(628, 436), (700, 394), (782, 418), (760, 474), (680, 484)]), 10), (255, 214, 50, 255), 6)
    c.clip(em, lambda d: d.ellipse([P(628 + OX, 420 + OY), P(790 + OX, 520 + OY)], outline=(236, 110, 30, 255), width=int(9 * SS)))
    c.clip(em, lambda d: d.polygon([P(704 + OX, 396 + OY), P(722 + OX, 396 + OY), P(716 + OX, 486 + OY), P(700 + OX, 486 + OY)], fill=INK))
    c.clip(em, lambda d: d.ellipse([P(724 + OX, 410 + OY), P(742 + OX, 426 + OY)], fill=WHITE))
    c.inked(c.spline(q([(584, 440), (680, 372), (800, 340), (900, 330), (860, 372), (800, 398), (700, 410), (624, 458)]), 10), MANE, 5)
    # ---- cheek fin, black chin beard, and the two long black whiskers streaming back over the head
    fin = c.spline(q([(858, 560), (962, 496), (1046, 516), (994, 580), (1056, 612), (984, 652), (1014, 704), (900, 694)]), 8)
    fm = c.inked(fin, BLUEL); c.clip(fm, lambda d: [d.line([P(880 + OX, 600 + OY + k * 30), P(1000 + OX, 560 + OY + k * 46)], fill=BLUE, width=int(6 * SS)) for k in range(3)])
    for x, ln in ((470, 150), (560, 190), (650, 160), (730, 120)): c.lick(x + OX, 800 + OY, 1.35, ln, 62, curl=-1)
    c.stroke(q([(300, 440), (214, 404), (168, 318), (214, 226), (330, 172), (470, 176), (590, 222)]), 20, 4, MANE, 4)
    c.stroke(q([(280, 480), (160, 540), (120, 680), (210, 840), (420, 940), (700, 960), (940, 900)]), 20, 4, MANE, 4)
    out, bb = c.save('dragon_head.png')
    json.dump(dict(w=out.size[0], h=out.size[1], neck_x=1335 + OX - bb[0], neck_y=565 + OY - bb[1], neck_h=320, facing='left'), open(os.path.join(OUT, 'dragon_head.json'), 'w'))
    print('head', out.size)


def body():
    """The body tile (repeats sideways; the head end is on the left). Rows: mane licks, ink, blue scales, a lime seam, gold belly plates."""
    TW, TH = 640, 512; Y0, Y1 = 176, 496; c = Canvas(TW, TH); P = c.P; d = ImageDraw.Draw(c.img)
    for k in range(-1, 5):                                           # mane licks leaning back toward the tail, every 160 px (wrapping)
        for dx, ln, w, a in ((0, 170, 86, -.62), (84, 128, 70, -.8)): c.lick(k * 160 + dx + 30, Y0 + 26, a, ln, w, curl=-1)
    d.rectangle([P(-4, Y0), P(TW + 4, Y1)], fill=INK)
    m = Image.new('L', (c.W, c.H), 0); ImageDraw.Draw(m).rectangle([P(-4, Y0 + 9), P(TW + 4, Y1 - 9)], fill=255)
    c.clip(m, lambda dd: dd.rectangle([P(-4, Y0), P(TW + 4, Y1)], fill=BLUE))
    BY = Y0 + (Y1 - Y0) * .70
    def sc(dd):
        j = 0; y = Y0 + 50; sw, shh = 64, 48
        while y < BY + 10:
            x = -sw + (sw / 2 if j % 2 else 0)
            while x < TW + sw:
                dd.arc([P(x, y - shh), P(x + sw, y + shh * .2)], 10, 170, fill=BLUED, width=int(5 * SS)); dd.ellipse([P(x + sw * .34, y - shh * .52), P(x + sw * .62, y - shh * .3)], fill=BLUEL); x += sw
            y += shh * .8; j += 1
    c.clip(m, sc)
    c.clip(m, lambda dd: dd.line([P(-4, Y0 + 22), P(TW + 4, Y0 + 22)], fill=BLUEL, width=int(10 * SS)))
    c.clip(m, lambda dd: dd.rectangle([P(-4, BY), P(TW + 4, Y1)], fill=LIME)); c.clip(m, lambda dd: dd.rectangle([P(-4, BY + 14), P(TW + 4, Y1)], fill=GOLD))
    c.clip(m, lambda dd: dd.rectangle([P(-4, Y1 - 40), P(TW + 4, Y1)], fill=GOLDD))
    c.clip(m, lambda dd: [dd.line(c.spline([(k * 80 + 20, BY + 16), (k * 80 + 8, (BY + Y1) / 2), (k * 80 + 20, Y1 - 6)], 6, closed=False), fill=GOLDD, width=int(6 * SS)) for k in range(-1, 9)])
    out, _ = c.save('dragon_body.png', crop=False)
    json.dump(dict(w=TW, h=TH, y0=Y0, y1=Y1), open(os.path.join(OUT, 'dragon_body.json'), 'w')); print('body', out.size)


def flame(c, cx, cy, s=1.0, licks=True):
    """A flame cloud: an orange swirl mass with yellow and pale cores and curled licks."""
    q = lambda x, y: (cx + x * s, cy + y * s)
    if licks:
        for x, y, a, ln, w in ((-150, -20, -2.5, 170, 70), (-60, -70, -1.9, 190, 76), (60, -70, -1.2, 200, 80), (150, -10, -.5, 170, 70), (170, 60, .3, 130, 56), (-170, 60, 2.8, 130, 56)):
            c.lick(*q(x, y), a, ln * s, w * s, col=FL1, hi=None, curl=1 if a > -1.6 else -1)
    blob = [q(180 * math.cos(t) * (1 + .16 * math.sin(5 * t)), 96 * math.sin(t) * (1 + .2 * math.sin(4 * t + 1))) for t in [k / 14 * 2 * math.pi for k in range(14)]]
    m = c.inked(c.spline(blob, 8), FL1)
    c.clip(m, lambda d: d.polygon(c.spline([q(130 * math.cos(t) * (1 + .2 * math.sin(4 * t)), 10 + 64 * math.sin(t)) for t in [k / 10 * 2 * math.pi for k in range(10)]], 8), fill=FL2))
    c.clip(m, lambda d: d.polygon(c.spline([q(74 * math.cos(t), 22 + 34 * math.sin(t)) for t in [k / 8 * 2 * math.pi for k in range(8)]], 8), fill=FL3))
    for x in (-96, 96):                                              # the cloud's swirl marks
        c.clip(m, lambda d, x=x: d.arc([c.P(*q(x - 44, -40)), c.P(*q(x + 44, 44))], 200 if x < 0 else -20, 420 if x < 0 else 200, fill=FL1, width=int(7 * SS * s)))


def claw():
    """A forearm with the spiked black cuff and a four-talon claw gripping a flame cloud. The shoulder is at the top."""
    c = Canvas(760, 900); P = c.P
    flame(c, 380, 720, 1.25)
    arm = c.spline([(300, 30), (420, 40), (470, 220), (450, 420), (330, 430), (300, 230)], 10)
    am = c.inked(arm, BLUE); scales(c, am, 260, 500, 60, 430, 56, 42); c.clip(am, lambda d: d.polygon(c.spline([(290, 20), (350, 30), (340, 440), (280, 440)], 4), fill=BLUED))
    for k, (x, a) in enumerate(((286, 2.0), (350, 1.7), (420, 1.4), (478, 1.05))):      # four fingers, each ending in a pale talon
        ca, sa = math.cos(a), math.sin(a); L1 = 150
        c.stroke([(x, 470), (x + ca * 80, 470 + sa * 80), (x + ca * L1, 470 + sa * L1)], 62, 48, BLUE, 6)
        tx, ty = x + ca * L1, 470 + sa * L1; c.stroke([(tx, ty), (tx + ca * 50 - sa * 6, ty + sa * 50 + ca * 6), (tx + ca * 92 - sa * 34, ty + sa * 92 + ca * 34)], 40, 3, (220, 240, 255, 255), 5)
    hand = c.spline([(270, 400), (390, 380), (500, 410), (520, 500), (390, 540), (262, 506)], 10); hm = c.inked(hand, BLUE); c.clip(hm, lambda d: d.polygon(c.spline([(250, 480), (540, 470), (540, 560), (250, 560)], 4), fill=BLUED))
    cuff = c.spline([(296, 330), (390, 318), (476, 330), (484, 400), (390, 416), (290, 404)], 8); c.inked(cuff, MANE, 6)
    for x in (318, 390, 458): c.inked([P(x - 22, 372), P(x, 318 - 46), P(x + 22, 372)], (236, 236, 244, 255), 4)
    out, bb = c.save('dragon_claw.png'); json.dump(dict(w=out.size[0], h=out.size[1], top_x=360 - bb[0], top_y=40 - bb[1]), open(os.path.join(OUT, 'dragon_claw.json'), 'w')); print('claw', out.size)


def flame_card():
    c = Canvas(700, 520); flame(c, 350, 300, 1.3); out, _ = c.save('dragon_flame.png'); print('flame', out.size)


def soul():
    """The heart-stop gag: his little ghost (white, see-through, a wavy tail, sleepy happy eyes, the straw hat, a halo and stubby
    wings) that floats out of him. Canvas 600 x 560, its centre at (300, 260)."""
    c = Canvas(600, 560); P = c.P; GH, GHD = (250, 252, 255, 225), (206, 214, 250, 225)
    for s_ in (-1, 1):                                   # stubby wings
        w = c.spline([(300 + s_ * 120, 250), (300 + s_ * 230, 170), (300 + s_ * 270, 220), (300 + s_ * 240, 260), (300 + s_ * 262, 300), (300 + s_ * 200, 320), (300 + s_ * 130, 300)], 8)
        c.inked(w, (255, 255, 255, 235), 5); c.clip(Image.new('L', (c.W, c.H), 0) if False else c.inked(w, (255, 255, 255, 235), 5), lambda d, s_=s_: [d.line([P(300 + s_ * 150, 260 + k * 18), P(300 + s_ * (220 - k * 10), 220 + k * 30)], fill=GHD, width=int(4 * SS)) for k in range(3)])
    body_ = c.spline([(300, 90), (400, 130), (430, 260), (420, 380), (440, 470), (395, 440), (360, 500), (320, 450), (280, 510), (245, 445), (205, 495), (180, 420), (172, 300), (200, 140)], 10)
    m = c.inked(body_, GH, 6); c.clip(m, lambda d: d.polygon(c.spline([(390, 120), (470, 300), (450, 520), (350, 520), (400, 330)], 6), fill=GHD))
    for s_ in (-1, 1): c.clip(m, lambda d, s_=s_: d.arc([P(300 + s_ * 52 - 26, 222), P(300 + s_ * 52 + 26, 262)], 200, 340, fill=INK, width=int(7 * SS)))   # happy closed eyes
    c.clip(m, lambda d: d.arc([P(270, 268), P(330, 312)], 20, 160, fill=INK, width=int(7 * SS)))                                                   # a sleepy smile
    for s_ in (-1, 1): c.clip(m, lambda d, s_=s_: d.ellipse([P(300 + s_ * 92 - 18, 280), P(300 + s_ * 92 + 18, 300)], fill=(255, 176, 190, 200)))     # cheeks
    brim = c.spline([(170, 128), (300, 104), (430, 128), (420, 150), (300, 138), (180, 150)], 8); crown = c.spline([(225, 128), (240, 60), (300, 48), (360, 60), (375, 128)], 8)
    c.inked(crown, (246, 214, 96, 255), 6); c.clip(c.inked(crown, (246, 214, 96, 255), 6), lambda d: d.rectangle([P(220, 104), P(380, 126)], fill=(210, 40, 44, 255))); c.inked(brim, (246, 214, 96, 255), 6)
    halo = c.spline([(300 + 92 * math.cos(a), 26 + 20 * math.sin(a)) for a in [k / 16 * 2 * math.pi for k in range(16)]], 4)
    ImageDraw.Draw(c.img).line(halo + [halo[0]], fill=(255, 220, 70, 255), width=int(14 * SS), joint='curve')
    out, _ = c.save('soul.png', crop=False); print('soul', out.size)


os.makedirs(OUT, exist_ok=True)
if len(sys.argv) > 2: [globals()[n]() for n in sys.argv[2:]]
else: head(); body(); claw(); flame_card(); soul()
