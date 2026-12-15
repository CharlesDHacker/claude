"""OP12: paint the dragon's head as a flat card in the house style (thick plum ink, flat colour, one cel shadow per shape),
side view, facing LEFT. The first dragon was a 3D model: next to the flat drawn cast it read as a blocky toy (user: "That dragon
model looks bad"). The scene (tools/blender/op12_rubber.py fx_dragon) puts this card at the head of a flat-coloured ribbon body.
Usage: python3 tools/op12_dragon_card.py OUT_DIR   -> OUT_DIR/dragon_head.png + dragon_head.json (neck point, size)"""
import sys, os, json, math
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]; SS = 2; W, H = 1500 * SS, 1100 * SS
INK = (30, 22, 44, 255); BLUE, BLUED, BLUEL = (40, 108, 236, 255), (24, 62, 168, 255), (104, 168, 255, 255)
CREAM, CREAMD = (252, 230, 164, 255), (222, 186, 110, 255); GOLD = (250, 190, 44, 255); RED, PINK = (190, 30, 44, 255), (246, 130, 140, 255)
img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
P = lambda x, y: (x * SS, y * SS)
def spline(pts, n=14, closed=True):
    out = []; m = len(pts); rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        if not closed: p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, m - 1)]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append(P(*[.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)]))
    if not closed: out.append(P(*pts[-1]))
    return out
def mask(poly): m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(poly, fill=255); return m
def inked(poly, col, w=9):
    m = mask(poly); big = m.filter(ImageFilter.MaxFilter(2 * w * SS + 1)); img.paste(Image.new('RGBA', (W, H), INK), (0, 0), big); img.paste(Image.new('RGBA', (W, H), col), (0, 0), m); return m
def clip(m, fn):
    l = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(l)); a = l.split()[3]; from PIL import ImageChops; l.putalpha(ImageChops.multiply(a, m)); img.alpha_composite(l)
def stroke(pts, w0, w1, col, ink=6):
    """A tapered brush stroke (whisker): width w0 at the start to w1 at the end, with an ink edge."""
    q = spline(pts, 16, closed=False); n = len(q); L, Rr = [], []
    for i, (x, y) in enumerate(q):
        a, b = q[max(0, i - 1)], q[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d, dx / d
        w = (w0 + (w1 - w0) * i / (n - 1)) * SS / 2; L.append((x + nx * w, y + ny * w)); Rr.append((x - nx * w, y - ny * w))
    return inked(L + Rr[::-1], col, ink)

# ---- behind everything: the mane (cream flame tufts streaming back), then the far horn
tufts = [(905, 250)]
for k, (x, y, dx, dy) in enumerate(((1010, 170, 150, -70), (1090, 290, 190, -30), (1120, 420, 220, 10), (1110, 545, 215, 60), (1070, 660, 190, 110), (1000, 760, 140, 150))):
    tufts += [(x, y), (x + dx, y + dy), (x - 20, y + 62)]
tufts += [(900, 800), (860, 520)]
mm = inked(spline(tufts, 6), CREAM); clip(mm, lambda d: d.polygon(spline([(860, 560), (1330, 640), (1330, 1000), (860, 1000)], 4), fill=CREAMD))
clip(mm, lambda d: [d.line(spline([(930, 300 + k * 95), (1040, 300 + k * 100), (1150, 280 + k * 118)], 8, closed=False), fill=CREAMD, width=7 * SS) for k in range(5)])
def horn(dx, dy, col):
    main = spline([(760 + dx, 330 + dy), (880 + dx, 250 + dy), (1040 + dx, 150 + dy), (1230 + dx, 70 + dy), (1090 + dx, 190 + dy), (950 + dx, 290 + dy), (830 + dx, 385 + dy)], 10)
    br = spline([(960 + dx, 215 + dy), (1010 + dx, 120 + dy), (1035 + dx, 30 + dy), (1060 + dx, 130 + dy), (1035 + dx, 230 + dy)], 8)
    inked(br, col); m = inked(main, col); clip(m, lambda d: d.polygon(spline([(800 + dx, 400 + dy), (960 + dx, 300 + dy), (1240 + dx, 80 + dy), (1240 + dx, 400 + dy)], 6), fill=CREAMD))
horn(70, -25, CREAMD); horn(0, 0, CREAM)
# ---- the neck stub (the ribbon body joins on its right edge) with the cream throat
neck = spline([(880, 400), (1100, 395), (1330, 430), (1340, 720), (1100, 760), (880, 740)], 8)
nm = inked(neck, BLUE); clip(nm, lambda d: d.polygon(spline([(860, 640), (1100, 650), (1350, 610), (1350, 800), (860, 800)], 6), fill=CREAM))
clip(nm, lambda d: [d.line([P(960 + k * 90, 655), P(950 + k * 90, 760)], fill=CREAMD, width=6 * SS) for k in range(5)])
# ---- lower jaw (open), mouth, teeth, tongue
mouth = spline([(330, 560), (560, 575), (800, 590), (820, 660), (600, 700), (380, 690)], 8); inked(mouth, RED)
tong = spline([(470, 665), (600, 640), (720, 655), (640, 690), (500, 695)], 8); inked(tong, PINK, 5)
jaw = spline([(360, 700), (560, 715), (790, 690), (870, 640), (900, 720), (800, 800), (560, 805), (400, 770), (330, 730)], 10)
jm = inked(jaw, CREAM); clip(jm, lambda d: d.polygon(spline([(300, 770), (900, 760), (900, 840), (300, 840)], 4), fill=CREAMD))
for k in range(5): x = 400 + k * 82; inked([P(x, 712), P(x + 26, 650 - (16 if k == 0 else 0)), P(x + 52, 714)], (255, 255, 250, 255), 5)
# ---- skull and snout: one blue shape, cel shadow underneath, a lighter band along the top
head = spline([(215, 455), (235, 395), (300, 372), (380, 392), (520, 372), (640, 318), (760, 292), (880, 318), (950, 420), (955, 560), (900, 640), (780, 612), (600, 590), (420, 572), (290, 560), (225, 520)], 10)
hm = inked(head, BLUE)
clip(hm, lambda d: d.polygon(spline([(200, 520), (420, 512), (640, 540), (820, 560), (980, 520), (980, 700), (200, 700)], 8), fill=BLUED))
clip(hm, lambda d: d.line(spline([(300, 392), (420, 408), (540, 390), (650, 340), (760, 312)], 10, closed=False), fill=BLUEL, width=14 * SS))
clip(hm, lambda d: [d.arc([P(790 + k * 44, 420 + j * 46 + (k % 2) * 22), P(840 + k * 44, 470 + j * 46 + (k % 2) * 22)], 20, 160, fill=BLUED, width=6 * SS) for k in range(3) for j in range(3)])
for k in range(6): x = 330 + k * 78; inked([P(x, 566), P(x + 24, 632 + (22 if k in (0, 3) else 0)), P(x + 50, 570)], (255, 255, 250, 255), 5)     # upper fangs
inked(spline([(228, 392), (262, 352), (322, 348), (350, 388), (300, 410)], 8), BLUE)                                                          # the nose bump
d0 = ImageDraw.Draw(img); d0.ellipse([P(262, 388), P(292, 412)], fill=INK)
# ---- eye and the heavy angry brow
eye = spline([(640, 430), (700, 398), (770, 420), (750, 470), (680, 478)], 10); em = inked(eye, (255, 222, 60, 255), 6)
clip(em, lambda d: d.polygon([P(700, 400), P(716, 400), (P(712, 480)[0], P(712, 480)[1]), P(696, 480)], fill=INK)); clip(em, lambda d: d.ellipse([P(716, 412), P(734, 428)], fill=(255, 255, 255, 255)))
inked(spline([(600, 432), (690, 372), (800, 352), (850, 372), (800, 402), (700, 410), (630, 452)], 10), BLUED, 7)
# ---- cheek fin behind the jaw hinge, the beard, the two long whiskers
fin = spline([(860, 560), (960, 500), (1040, 520), (990, 580), (1050, 610), (980, 650), (1010, 700), (900, 690)], 8); fm = inked(fin, BLUEL); clip(fm, lambda d: [d.line([P(880, 600 + k * 30), P(1000, 560 + k * 46)], fill=BLUE, width=6 * SS) for k in range(3)])
inked(spline([(430, 790), (470, 900), (520, 800), (570, 930), (620, 802), (680, 900), (720, 796)], 6), CREAM)
stroke([(300, 470), (180, 520), (110, 640), (160, 780), (300, 860), (420, 960)], 26, 5, CREAM)
stroke([(330, 440), (200, 380), (90, 260), (120, 130), (250, 60), (400, 40)], 24, 5, CREAM)
out = img.resize((W // SS, H // SS), Image.LANCZOS)
bb = out.getbbox(); out = out.crop(bb); os.makedirs(OUT, exist_ok=True); out.save(os.path.join(OUT, 'dragon_head.png'))
json.dump(dict(w=out.size[0], h=out.size[1], neck_x=1335 - bb[0], neck_y=575 - bb[1], neck_h=330, facing='left'), open(os.path.join(OUT, 'dragon_head.json'), 'w'))
print(out.size, bb)
