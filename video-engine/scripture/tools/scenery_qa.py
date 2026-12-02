#!/usr/bin/env python3
"""Scenery QA: measure how "full" and "drawn" a frame's scenery is, against targets learned from the reference creator.

Usage:
  python3 tools/scenery_qa.py stats  <frames_dir_or_glob> [--json out.json]   # per-frame + summary metrics
  python3 tools/scenery_qa.py video  <video.mp4> [--every 1.0]                 # sample a video and score it vs targets
  python3 tools/scenery_qa.py frames <a.jpg,b.jpg,...>                        # score stills vs targets

Metrics (frame scaled to 270x480, captions band 52-68% height ignored):
  detail_top / detail_mid / detail_bot : share of pixels on an ink/texture edge in each third (busy, drawn surfaces score high)
  empty_top   : share of the top third that is flat (no edges in a 9x9 neighbourhood): big empty sky/roof reads as unfinished
  sat         : mean saturation;  val_spread : spread (p90-p10) of brightness, i.e. value structure
  hues        : number of hue families covering >=6% of coloured pixels (a colour key has 2-4)
  dark        : share of near-black pixels (crushed shadows read as CG, drawn shadows are coloured)
"""
import sys, glob, json, os, subprocess, tempfile
import numpy as np
from PIL import Image

# targets: medians and comfortable bands measured from 225 frames of the reference creator (see docs/04-scenery-playbook.md)
TARGETS = None
TFILE = os.path.join(os.path.dirname(__file__), 'scenery_targets.json')


def load(path):
    im = Image.open(path).convert('RGB').resize((270, 480))
    return np.asarray(im).astype(np.float32) / 255.


def metrics(a):
    H = a.shape[0]
    keep = np.ones(H, bool); keep[int(H * .52):int(H * .68)] = False  # skip the caption band
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(2), a.min(2); val = mx; sat = np.where(mx > 1e-3, (mx - mn) / np.maximum(mx, 1e-3), 0)
    lum = .299 * r + .587 * g + .114 * b
    gx = np.abs(np.diff(lum, axis=1, prepend=lum[:, :1])); gy = np.abs(np.diff(lum, axis=0, prepend=lum[:1]))
    edge = (gx + gy) > .09
    # flatness: no edge within a 9x9 window
    from numpy.lib.stride_tricks import sliding_window_view as sw
    pad = np.pad(edge, 4); near = sw(pad, (9, 9)).any(axis=(2, 3))
    t = [slice(0, H // 3), slice(H // 3, 2 * H // 3), slice(2 * H // 3, H)]
    def share(mask, sl): m = mask[sl]; k = keep[sl]; return float(m[k].mean())
    hue = np.zeros_like(lum); d = np.maximum(mx - mn, 1e-6)
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6.
    col = (sat > .25) & (val > .2) & keep[:, None]
    hist = np.histogram(hue[col], bins=12, range=(0, 1))[0]; hist = hist / max(1, hist.sum())
    v = val[keep]
    return dict(detail_top=share(edge, t[0]), detail_mid=share(edge, t[1]), detail_bot=share(edge, t[2]),
                empty_top=share(~near, t[0]), sat=float(sat[keep].mean()), val_spread=float(np.percentile(v, 90) - np.percentile(v, 10)),
                hues=int((hist >= .06).sum()), dark=float((v < .08).mean()))


def summary(rows):
    keys = rows[0].keys(); return {k: dict(p25=float(np.percentile([r[k] for r in rows], 25)), med=float(np.median([r[k] for r in rows])), p75=float(np.percentile([r[k] for r in rows], 75))) for k in keys}


def score(rows):
    T = json.load(open(TFILE)); s = summary(rows); out = []
    for k, v in s.items():
        lo, hi = T[k]['p25'], T[k]['p75']; m = v['med']
        flag = 'OK' if lo <= m <= hi else ('LOW' if m < lo else 'HIGH')
        out.append(f"  {k:11s} ours {m:7.3f}   reference band {lo:7.3f} .. {hi:7.3f}   {flag}")
    return '\n'.join(out)


def sample_video(path, every):
    d = tempfile.mkdtemp(prefix='sqa-'); subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps=1/{every},scale=270:480', '-q:v', '3', f'{d}/f_%04d.jpg'], check=True)
    return sorted(glob.glob(f'{d}/*.jpg'))


if __name__ == '__main__':
    mode, arg = sys.argv[1], sys.argv[2]
    if mode == 'stats':
        fs = sorted(glob.glob(os.path.join(arg, '*.jpg')) if os.path.isdir(arg) else glob.glob(arg)); rows = [metrics(load(f)) for f in fs]
        s = summary(rows); print(json.dumps(s, indent=1))
        if '--json' in sys.argv: json.dump(s, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
    else:
        fs = sample_video(arg, float(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 1.0) if mode == 'video' else arg.split(',')
        rows = [metrics(load(f)) for f in fs]; print(f"{len(rows)} frames"); print(score(rows))
