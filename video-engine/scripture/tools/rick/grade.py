#!/usr/bin/env python3
"""Kael's finish on rendered frames (our mix, docs/style-guide.md): pushed saturation and contrast, bloom round the bright
lights and the power effects, a dark vignette. In place or to OUT_DIR.
  python3 tools/rick/grade.py IN_DIR [OUT_DIR]
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

def grade(im):
    a = np.asarray(im.convert('RGB'), np.float32) / 255; h, w = a.shape[:2]
    lum = a @ np.array([.2126, .7152, .0722], np.float32)
    a = lum[..., None] + (a - lum[..., None]) * 1.22                       # saturation
    a = np.clip((a - .5) * 1.08 + .5, 0, 1)                                # contrast
    bright = np.clip((lum - .72) / .28, 0, 1)[..., None] * a                # bloom: blur what is bright, add it back
    s = max(h, w) / 1920
    bloom = sum(ndi.gaussian_filter(bright, (r * s, r * s, 0)) * k for r, k in ((6, .35), (22, .3), (60, .25)))
    a = 1 - (1 - a) * (1 - np.clip(bloom, 0, 1))                           # screen
    yy, xx = np.mgrid[0:h, 0:w]; d = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)) / 1.414
    a *= (1 - .42 * np.clip((d - .45) / .55, 0, 1) ** 1.6)[..., None]      # vignette
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

if __name__ == '__main__':
    src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else src; os.makedirs(dst, exist_ok=True)
    for f in sorted(os.listdir(src)):
        if f.endswith('.png'): grade(Image.open(os.path.join(src, f))).save(os.path.join(dst, f))
