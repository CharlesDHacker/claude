# composite a transparent character render over a background with the reference's light halo around the ink
import sys
from PIL import Image, ImageFilter, ImageChops
def halo(ch, r=7, col=(250, 244, 230), op=.85):
    a = ch.split()[3]; big = a.filter(ImageFilter.MaxFilter(2 * r + 1)).filter(ImageFilter.GaussianBlur(1.2))
    h = Image.new('RGBA', ch.size, col + (0,)); h.putalpha(big.point(lambda v: int(v * op))); return h
def bg(size, top=(236, 196, 206), bot=(150, 118, 160)):
    w, h = size; g = Image.new('RGB', (1, 256))
    for y in range(256): t = y / 255; g.putpixel((0, y), tuple(int(top[i] * (1 - t) + bot[i] * t) for i in range(3)))
    return g.resize(size).convert('RGBA')
def comp(path, out, back=None):
    ch = Image.open(path).convert('RGBA'); b = Image.open(back).convert('RGBA').resize(ch.size) if back else bg(ch.size)
    b.alpha_composite(halo(ch)); b.alpha_composite(ch); b.convert('RGB').save(out, quality=92); return out
if __name__ == '__main__': comp(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
