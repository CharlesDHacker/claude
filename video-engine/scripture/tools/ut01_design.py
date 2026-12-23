"""UT01 design sheet: the fish knight in our house style (thick plum ink, flat colour, one cel shadow per shape, big goofy head),
from the official art in docs/ref/ut01/. Row 1: casual / armour / undying. Row 2: expressions (grin, shout, flustered, melting).
Naming rule: no character names in code; she is 'the fish knight'.
Usage: python3 tools/ut01_design.py OUT.png"""
import sys, os, math
from PIL import Image, ImageDraw, ImageFont, ImageChops
OUT = sys.argv[1]; SS = 2
INK = (30, 20, 44, 255)
BLUE, BLUED, BLUEL = (66, 132, 222, 255), (40, 88, 170, 255), (128, 186, 246, 255)
RED, REDD, REDL = (222, 52, 70, 255), (160, 26, 46, 255), (250, 112, 120, 255)
FIN, FIND = (236, 92, 108, 255), (176, 44, 66, 255)
YEL, TOOTH = (255, 214, 64, 255), (255, 226, 110, 255)
BLACK, BLACKL = (34, 30, 44, 255), (70, 66, 86, 255)
STEEL, STEELD, STEELL = (78, 82, 100, 255), (48, 50, 64, 255), (138, 144, 168, 255)
JEAN, JEAND = (58, 92, 176, 255), (36, 62, 130, 255)
BOOT, BOOTD = (214, 48, 48, 255), (150, 28, 34, 255)
CYAN, CYANL = (80, 220, 255, 255), (210, 250, 255, 255)
WHITE = (255, 255, 255, 255); PINK = (255, 150, 170, 255)
FONT = os.path.join(os.path.dirname(__file__), '..', 'fonts', 'nunito-900.ttf')


class Canvas:
    def __init__(s, w, h, bg): s.W, s.H = w * SS, h * SS; s.img = Image.new('RGBA', (s.W, s.H), bg)
    def P(s, x, y): return (x * SS, y * SS)
    def spline(s, pts, n=10, closed=True):
        out = []; m = len(pts); rng = range(m) if closed else range(m - 1)
        for i in rng:
            p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
            if not closed: p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, m - 1)]
            for k in range(n):
                t = k / n; t2, t3 = t * t, t * t * t
                out.append(s.P(*[.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)]))
        if not closed: out.append(s.P(*pts[-1]))
        return out
    def mask(s, poly): m = Image.new('L', (s.W, s.H), 0); ImageDraw.Draw(m).polygon(poly, fill=255); return m
    def inked(s, poly, col, w=7):
        d = ImageDraw.Draw(s.img); ww = int(2 * w * SS)
        if w > 0:
            d.line(list(poly) + [poly[0], poly[1]], fill=INK, width=ww, joint='curve')
            for x, y in poly[::3]: d.ellipse([x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2], fill=INK)
        d.polygon(poly, fill=col); return s.mask(poly)
    def clip(s, m, fn):
        l = Image.new('RGBA', (s.W, s.H), (0, 0, 0, 0)); fn(ImageDraw.Draw(l)); l.putalpha(ImageChops.multiply(l.split()[3], m)); s.img.alpha_composite(l)
    def shadow(s, m, poly_pts, col):          # a cel shadow shape, clipped to the part
        s.clip(m, lambda d: d.polygon(s.spline(poly_pts, 6), fill=col))
    def stroke(s, pts, w0, w1, col, ink=6):
        q = s.spline(pts, 12, closed=False); n = len(q); L, R = [], []
        for i, (x, y) in enumerate(q):
            a, b = q[max(0, i - 1)], q[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d, dx / d
            w = (w0 + (w1 - w0) * i / (n - 1)) * SS / 2; L.append((x + nx * w, y + ny * w)); R.append((x - nx * w, y - ny * w))
        return s.inked(L + R[::-1], col, ink)
    def text(s, x, y, t, size=34, col=(255, 255, 255, 255)):
        try: f = ImageFont.truetype(FONT, size * SS)
        except Exception: f = ImageFont.load_default()
        d = ImageDraw.Draw(s.img); w = d.textlength(t, font=f); d.text((x * SS - w / 2, y * SS), t, font=f, fill=col, stroke_width=4 * SS, stroke_fill=INK)


def head(c, hx, hy, look='casual', face='grin', HR=150):
    """The big goofy head: blue, red fins, the high red ponytail, eyepatch, one fierce yellow eye, a fanged underbite grin."""
    und = look == 'undying'; melt = face == 'melt'
    # --- behind: ponytail (or the undying trident spikes), then fins
    if und:
        for dx, top in ((-70, -150), (0, -235), (70, -150)):
            c.stroke([(hx + dx * .4, hy - HR + 20), (hx + dx * .8, hy - HR - 60), (hx + dx, hy - HR + top + 60)], 90, 6, RED)
        c.stroke([(hx + 30, hy - HR + 10), (hx + 150, hy - HR - 40), (hx + 260, hy - HR - 10), (hx + 330, hy - HR + 60)], 70, 8, RED)
    else:
        m = c.stroke([(hx + 10, hy - HR + 10), (hx + 40, hy - HR - 110), (hx + 120, hy - HR - 170), (hx + 230, hy - HR - 120), (hx + 270, hy - HR - 10), (hx + 250, hy - HR + 90)], 120, 16, RED)
        c.clip(m, lambda d: [d.line(c.spline([(hx + 40 + k * 25, hy - HR - 60 - k * 18), (hx + 140 + k * 20, hy - HR - 130 + k * 10), (hx + 220 + k * 6, hy - HR - 60 + k * 25)], 6, closed=False), fill=REDD, width=6 * SS) for k in range(3)])
        c.inked(c.spline([(hx - 15, hy - HR - 40), (hx + 45, hy - HR - 60), (hx + 55, hy - HR - 10), (hx - 5, hy - HR + 5)], 6), BLACK, 5)      # the hair tie
    for sd in (-1, 1):
        fx = lambda x: hx + sd * x
        fin = c.spline([(fx(HR - 20), hy - 40), (fx(HR + 95), hy - 110), (fx(HR + 50), hy - 50), (fx(HR + 115), hy - 15), (fx(HR + 55), hy + 8), (fx(HR + 95), hy + 60), (fx(HR - 10), hy + 50)], 5)
        fm = c.inked(fin, FIN); c.clip(fm, lambda d, fx=fx: [d.line([c.P(fx(HR), hy - 10 + k * 14), c.P(fx(HR + 70 - k * 8), hy - 90 + k * 60)], fill=FIND, width=5 * SS) for k in range(3)])
    # --- the head: wide jaw, cel shadow under, light band on top
    hd = c.spline([(hx - HR, hy - 30), (hx - HR * .8, hy - HR * .9), (hx, hy - HR * 1.05), (hx + HR * .8, hy - HR * .9), (hx + HR, hy - 30), (hx + HR * .95, hy + HR * .6), (hx + HR * .5, hy + HR * .98), (hx - HR * .5, hy + HR * .98), (hx - HR * .95, hy + HR * .6)], 10)
    hm = c.inked(hd, BLUE, 8)
    c.shadow(hm, [(hx - HR - 10, hy + HR * .45), (hx + HR + 10, hy + HR * .3), (hx + HR + 10, hy + HR + 10), (hx - HR - 10, hy + HR + 10)], BLUED)
    c.clip(hm, lambda d: d.line(c.spline([(hx - HR * .6, hy - HR * .72), (hx, hy - HR * .9), (hx + HR * .6, hy - HR * .72)], 8, closed=False), fill=BLUEL, width=14 * SS))
    if melt:                                   # determination melting her: drips running down from the jaw and cheeks
        for x_, ln in ((-95, 70), (-40, 110), (30, 80), (85, 120), (120, 60)):
            c.inked(c.spline([(hx + x_ - 14, hy + HR * .75), (hx + x_ + 14, hy + HR * .75), (hx + x_ + 12, hy + HR * .75 + ln), (hx + x_, hy + HR * .75 + ln + 18), (hx + x_ - 12, hy + HR * .75 + ln)], 5), BLUED, 4)
    # --- bangs: a red swoop over the brow on the eyepatch side
    bang = c.spline([(hx - HR * .95, hy - 40), (hx - HR * .9, hy - HR * .85), (hx - HR * .2, hy - HR * 1.1), (hx + HR * .6, hy - HR * .95), (hx + HR * .2, hy - HR * .7), (hx - HR * .25, hy - HR * .5), (hx - HR * .7, hy - HR * .25)], 8)
    if not und: bm = c.inked(bang, RED, 6); c.clip(bm, lambda d: d.line(c.spline([(hx - HR * .8, hy - HR * .6), (hx - HR * .2, hy - HR * .9), (hx + HR * .4, hy - HR * .88)], 8, closed=False), fill=REDL, width=8 * SS))
    lx, rx, ey = hx - HR * .42, hx + HR * .42, hy - 10
    # --- the left eye (her right): eyepatch; on the undying form an empty socket shooting a spear of light
    if und:
        c.inked(c.spline([(lx - 40, ey - 25), (lx + 40, ey - 30), (lx + 42, ey + 25), (lx - 40, ey + 28)], 6), BLACK, 5)
        c.stroke([(lx, ey), (lx - 120, ey - 70), (lx - 230, ey - 120)], 30, 4, CYAN, 4); c.stroke([(lx, ey), (lx - 120, ey - 70), (lx - 220, ey - 116)], 10, 2, CYANL, 0)
    else:
        d = ImageDraw.Draw(c.img); d.line([c.P(hx - HR * .98, ey - 48), c.P(hx + HR * .98, ey - 62)], fill=INK, width=9 * SS)     # strap
        c.inked(c.spline([(lx - 48, ey - 30), (lx + 44, ey - 34), (lx + 46, ey + 26), (lx - 44, ey + 32)], 6), BLACK, 6)
        c.clip(c.mask(c.spline([(lx - 48, ey - 30), (lx + 44, ey - 34), (lx + 46, ey + 26), (lx - 44, ey + 32)], 6)), lambda d: d.ellipse([c.P(lx - 30, ey - 24), c.P(lx - 6, ey - 10)], fill=BLACKL))
    # --- the right eye (her left): yellow almond, slit pupil, heavy angled brow
    if face == 'fluster':
        ImageDraw.Draw(c.img).arc([c.P(rx - 40, ey - 20), c.P(rx + 40, ey + 30)], 200, 340, fill=INK, width=9 * SS)
    else:
        sclera = BLACK if und else YEL; pup = WHITE if und else INK
        big = 1.25 if face == 'shout' else 1.0
        em = c.inked(c.spline([(rx - 46 * big, ey + 4), (rx - 10, ey - 30 * big), (rx + 44 * big, ey - 18 * big), (rx + 40 * big, ey + 22 * big), (rx, ey + 30 * big)], 8), sclera, 6)
        c.clip(em, lambda d: d.ellipse([c.P(rx - 4, ey - 26), c.P(rx + 14, ey + 26)], fill=pup))
        if not und: c.clip(em, lambda d: d.ellipse([c.P(rx + 16, ey - 20), c.P(rx + 28, ey - 8)], fill=WHITE))
        bw = (-26 if face == 'shout' else -16)
        c.inked(c.spline([(rx - 60, ey - 40 + bw * .2), (rx + 50, ey - 62 + bw), (rx + 56, ey - 46 + bw), (rx - 56, ey - 26)], 4), REDD, 5)
    # --- cheeks / sweat when flustered
    if face == 'fluster':
        for x_ in (lx - 10, rx + 10): ImageDraw.Draw(c.img).ellipse([c.P(x_ - 34, ey + 40), c.P(x_ + 34, ey + 62)], fill=PINK)
        c.inked(c.spline([(hx + HR * .85, hy - HR * .5), (hx + HR * .95, hy - HR * .3), (hx + HR * .85, hy - HR * .2), (hx + HR * .75, hy - HR * .3)], 6), (190, 230, 255, 255), 4)
    # --- the mouth: wide fanged underbite grin / huge shout / wobbly flustered line
    my = hy + HR * .42
    if face == 'fluster':
        ImageDraw.Draw(c.img).line(c.spline([(hx - 50, my), (hx - 25, my - 10), (hx, my + 4), (hx + 25, my - 10), (hx + 50, my)], 6, closed=False), fill=INK, width=7 * SS)
        for x_ in (-34, 26): c.inked([c.P(hx + x_, my + 2), c.P(hx + x_ + 8, my - 22), c.P(hx + x_ + 16, my + 2)], TOOTH, 4)
    else:
        oh = 95 if face == 'shout' else 52
        mouth = c.spline([(hx - 100, my - 12), (hx, my - 4), (hx + 100, my - 14), (hx + 70, my + oh * .8), (hx, my + oh), (hx - 70, my + oh * .8)], 8)
        mm = c.inked(mouth, (70, 14, 40, 255), 7)
        if face == 'shout': c.clip(mm, lambda d: d.ellipse([c.P(hx - 50, my + oh * .45), c.P(hx + 50, my + oh + 20)], fill=(240, 90, 110, 255)))     # tongue
        for k in range(7):                     # small sharp top teeth
            x_ = hx - 84 + k * 27; c.inked([c.P(x_, my - 10), c.P(x_ + 13, my + 16), c.P(x_ + 26, my - 10)], TOOTH, 3)
        for x_ in (-66, 46):                   # two big fangs jutting UP from the lower jaw (underbite)
            c.inked([c.P(hx + x_, my + oh * .78), c.P(hx + x_ + 11, my + (oh * .1 if face == 'shout' else -14)), c.P(hx + x_ + 22, my + oh * .78)], TOOTH, 4)


def body(c, cx, fy, look):
    """Body below the head: neck at fy-560. Casual: tank top, jeans, red boots. Armour: dark plate, pauldrons, heart. Undying: spikes, white heart."""
    arm = look in ('armour', 'undying'); und = look == 'undying'
    top = fy - 560
    # legs
    for sd in (-1, 1):
        x = cx + sd * 48
        if arm:
            lg = c.spline([(x - 42, top + 330), (x + 42, top + 330), (x + 46, fy - 70), (x - 46, fy - 70)], 4); m = c.inked(lg, STEEL)
            c.clip(m, lambda d, x=x: [d.line([c.P(x - 46, top + 400 + k * 50), c.P(x + 46, top + 400 + k * 50)], fill=STEELD, width=6 * SS) for k in range(3)])
            c.shadow(m, [(x + sd * 10, top + 320), (x + sd * 60, top + 320), (x + sd * 60, fy), (x + sd * 10, fy)], STEELD)
            bt = c.spline([(x - 52, fy - 80), (x + 52, fy - 80), (x + 60 + sd * 14, fy - 4), (x - 60 + sd * 14, fy - 4)], 4); c.inked(bt, STEELD)
        else:
            lg = c.spline([(x - 40, top + 320), (x + 40, top + 320), (x + 40, fy - 90), (x - 40, fy - 90)], 4); m = c.inked(lg, JEAN)
            c.shadow(m, [(x + sd * 8, top + 320), (x + sd * 60, top + 320), (x + sd * 60, fy), (x + sd * 8, fy)], JEAND)
            bt = c.spline([(x - 50, fy - 110), (x + 50, fy - 110), (x + 56 + sd * 16, fy - 4), (x - 56 + sd * 16, fy - 4)], 4); bm = c.inked(bt, BOOT)
            c.clip(bm, lambda d, x=x: d.rectangle([c.P(x - 70, fy - 100), c.P(x + 70, fy - 78)], fill=YEL)); c.shadow(bm, [(x - 80, fy - 30), (x + 90, fy - 30), (x + 90, fy), (x - 80, fy)], BOOTD)
    # arms (behind the torso edges), hands
    for sd in (-1, 1):
        sx = cx + sd * 112
        col = STEEL if arm else BLUE
        a = c.stroke([(sx, top + 70), (sx + sd * 26, top + 190), (sx + sd * 30, top + 300)], 58, 50, col)
        if arm: c.clip(a, lambda d, sx=sx: d.line([c.P(sx - 40, top + 240), c.P(sx + 40, top + 236)], fill=STEELD, width=8 * SS))
        hd = c.inked(c.spline([(sx + sd * 30 - 34, top + 290), (sx + sd * 30 + 34, top + 290), (sx + sd * 30 + 36, top + 350), (sx + sd * 30, top + 368), (sx + sd * 30 - 36, top + 350)], 6), BLACK if arm else BLUE, 6)
    # torso
    ts = c.spline([(cx - 120, top + 40), (cx + 120, top + 40), (cx + 104, top + 230), (cx + 96, top + 340), (cx - 96, top + 340), (cx - 104, top + 230)], 6)
    if arm:
        tm = c.inked(ts, STEEL, 8); c.shadow(tm, [(cx + 10, top + 30), (cx + 140, top + 30), (cx + 140, top + 360), (cx + 10, top + 360)], STEELD)
        c.clip(tm, lambda d: [d.line([c.P(cx - 110, top + 250 + k * 32), c.P(cx + 110, top + 250 + k * 32)], fill=STEELD, width=7 * SS) for k in range(3)])
        heart = c.spline([(cx, top + 210), (cx - 70, top + 140), (cx - 50, top + 95), (cx, top + 120), (cx + 50, top + 95), (cx + 70, top + 140)], 6)
        if und: c.inked(heart, WHITE, 6)
        else: ImageDraw.Draw(c.img).line(heart + [heart[0]], fill=STEELL, width=10 * SS, joint='curve')
        for sd in (-1, 1):                     # big rounded shoulder plates
            pd = c.inked(c.spline([(cx + sd * 50, top + 20), (cx + sd * 150, top - 20), (cx + sd * 200, top + 60), (cx + sd * 160, top + 120), (cx + sd * 70, top + 90)], 8), STEEL, 7)
            c.clip(pd, lambda d, sd=sd: d.line(c.spline([(cx + sd * 70, top + 20), (cx + sd * 150, top - 5), (cx + sd * 185, top + 55)], 6, closed=False), fill=STEELL, width=10 * SS))
            if und:
                for k in range(3): c.inked([c.P(cx + sd * (110 + k * 30), top - 5 + k * 18), c.P(cx + sd * (135 + k * 40), top - 75 + k * 25), c.P(cx + sd * (150 + k * 30), top + 10 + k * 18)], STEELL, 4)
        if und:                                # melting drips on the armour
            for x_, ln in ((-70, 80), (-10, 120), (60, 70)): c.inked(c.spline([(cx + x_ - 10, top + 250), (cx + x_ + 10, top + 250), (cx + x_ + 8, top + 250 + ln), (cx + x_ - 8, top + 250 + ln)], 4), BLUED, 4)
    else:
        neckm = c.inked(c.spline([(cx - 36, top - 30), (cx + 36, top - 30), (cx + 36, top + 50), (cx - 36, top + 50)], 4), BLUE, 6)
        tm = c.inked(ts, BLACK, 8); c.shadow(tm, [(cx + 10, top + 30), (cx + 140, top + 30), (cx + 140, top + 360), (cx + 10, top + 360)], (20, 18, 28, 255))
        c.clip(tm, lambda d: d.polygon(c.spline([(cx - 60, top + 38), (cx, top + 78), (cx + 60, top + 38), (cx + 60, top + 30), (cx - 60, top + 30)], 4), fill=BLUE))
        c.inked(c.spline([(cx - 100, top + 330), (cx + 100, top + 330), (cx + 102, top + 360), (cx - 102, top + 360)], 4), JEAND, 5)      # belt line
    if arm:                                    # the spear, cyan magic, held across her right hand
        c.stroke([(cx - 300, fy - 40), (cx + 150, top + 60), (cx + 260, top - 90)], 18, 14, CYAN, 5)
        c.inked([c.P(cx + 240, top - 70), c.P(cx + 330, top - 190), c.P(cx + 250, top - 40)], CYANL, 5)


def figure(c, cx, fy, look, face='grin'):
    body(c, cx, fy, look); head(c, cx, fy - 760, look, face)


W, H = 1920, 1860
c = Canvas(W, H, (34, 40, 72, 255))
ImageDraw.Draw(c.img).rectangle([0, 0, c.W, 1200 * SS], fill=(28, 50, 96, 255))
for k, (look, label) in enumerate((('casual', 'CASUAL'), ('armour', 'ROYAL GUARD ARMOUR'), ('undying', 'UNDYING (DARK ROUTE)'))):
    cx = 330 + k * 630; figure(c, cx, 1130, look, 'grin' if look != 'undying' else 'grin'); c.text(cx, 1140, label, 34)
for k, (face, label) in enumerate((('grin', 'GRIN'), ('shout', 'NGAHH!'), ('fluster', 'FLUSTERED'), ('melt', 'MELTING'))):
    hx = 250 + k * 470; head(c, hx, 1520, 'casual', face, HR=125); c.text(hx, 1760, label, 32)
c.text(W / 2, 14, 'THE FISH KNIGHT  -  DESIGN SHEET v1', 40)
out = c.img.resize((W, H), Image.LANCZOS).convert('RGB'); out.save(OUT, quality=92); print(OUT, out.size)
