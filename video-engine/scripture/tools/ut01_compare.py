#!/usr/bin/env python3
"""Checking sheets for a code-painted fish knight (UT01), so every painter and judge looks at the same comparisons.
  python3 tools/ut01_compare.py OUT_DIR
Reads OUT_DIR/preview.png (and head_grin.png if present). Writes:
  compare.png   the preview beside the style target (docs/ref/kael/surgeon_parts_sheet.jpg) and the official art, one height
  phone.png     the preview at phone size (360 px wide), to judge the silhouette and whether the face still reads
  zoom_head.png the grin head at 2x on the preview background, to judge curves, line weights and the face up close"""
import os, sys
from PIL import Image
out = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
prev = Image.open(os.path.join(out, 'preview.png')).convert('RGB'); H = 1300
def fit(im, h=H): return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
tiles = [fit(prev)]
for rel in ('docs/ref/kael/surgeon_parts_sheet.jpg', 'docs/ref/ut01/Undyne_artwork_Nendoroid.png', 'docs/ref/ut01/Undyne_artwork_Steam_card.jpg'):
    im = Image.open(os.path.join(ROOT, rel)).convert('RGBA'); bg = Image.new('RGB', im.size, (60, 60, 70)); bg.paste(im, (0, 0), im)
    tiles.append(fit(bg, H if 'Steam' not in rel else H // 2))
W = sum(t.width + 16 for t in tiles); c = Image.new('RGB', (W, H), (24, 24, 30)); x = 0
for t in tiles: c.paste(t, (x, 0)); x += t.width + 16
if c.width > 4200: c = c.resize((4200, round(c.height * 4200 / c.width)), Image.LANCZOS)
c.save(os.path.join(out, 'compare.png'))
fit(prev, round(prev.height * 360 / prev.width)).save(os.path.join(out, 'phone.png'))
hg = os.path.join(out, 'head_grin.png')
if os.path.exists(hg):
    h = Image.open(hg).convert('RGBA'); bb = h.getbbox() or (0, 0) + h.size; h = h.crop(bb)
    k = min(2.0, 2200 / max(h.size)); h = h.resize((round(h.width * k), round(h.height * k)), Image.LANCZOS)
    bg = Image.new('RGB', (h.width + 80, h.height + 80), (239, 227, 208)); bg.paste(h, (40, 40), h); bg.save(os.path.join(out, 'zoom_head.png'))
print('wrote compare.png, phone.png' + (', zoom_head.png' if os.path.exists(hg) else ''))
