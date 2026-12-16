#!/usr/bin/env python3
"""Cut a green-screen parts sheet (a drawn character: head with hat, two arms, body, sword) into separate RGBA parts for
tools/rick/cutout_scene.py. Keys out the green, removes the green spill on the edges, finds each part as a connected region,
saves it at 2x (<name>.png + <name>_sheet.json with its place on the sheet), and writes rig_sheet.json: each part's pivot and
where it attaches, in sheet pixels (measured on docs/ref/kael/surgeon_parts_sheet.jpg).
  python3 tools/rick/cutout_parts.py SHEET.jpg OUT_DIR [names,left,to,right RIG.json]
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image

sheet, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
im = cv2.imread(sheet).astype(float); H, Wd = im.shape[:2]; b, g, r = im[..., 0], im[..., 1], im[..., 2]
alpha = 1 - np.clip((g - np.maximum(r, b) - 30) / 60, 0, 1)                    # how far from pure screen green
g2 = np.minimum(g, np.maximum(r, b) * 1.02 + 8)                                  # despill: no green fringe on the edges
n, lab, st, cen = cv2.connectedComponentsWithStats((alpha > .5).astype(np.uint8))
parts = sorted([i for i in range(1, n) if st[i, 4] > 5000], key=lambda i: -st[i, 4])
# name the parts by where they sit on this sheet: the biggest low one is the body, the top-centre one the head,
# the tall thin one the sword, the upper-right one the raised arm, the left one the arm with the fist
names = {}
if len(sys.argv) > 3:      # names given left to right (by each part's left edge), e.g. arm_fist,head,body,arm_up
    for i, nm in zip(sorted(parts, key=lambda i: st[i, 0]), sys.argv[3].split(',')): names[i] = nm
for i in ([] if names else parts):
    x, y, w, h, area = st[i]; cx, cy = cen[i]
    if h > 3 * w: names[i] = 'sword2d'
    elif cy > H * .6 and area > 100000: names[i] = 'body'
    elif cy < H * .3 and abs(cx - Wd / 2) < Wd * .15: names[i] = 'head'
    elif cx > Wd / 2: names[i] = 'arm_up'
    else: names[i] = 'arm_fist'
SC = 2
for i, nm in names.items():
    x, y, w, h, _ = st[i]; pad = 6; x0, y0 = max(0, x - pad), max(0, y - pad); x1, y1 = min(Wd, x + w + pad), min(H, y + h + pad)
    sel = cv2.dilate((lab == i).astype(np.uint8), np.ones((9, 9), np.uint8))[y0:y1, x0:x1]
    rgba = np.dstack([r[y0:y1, x0:x1], g2[y0:y1, x0:x1], b[y0:y1, x0:x1], alpha[y0:y1, x0:x1] * sel * 255]).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').resize(((x1 - x0) * SC, (y1 - y0) * SC), Image.LANCZOS).save(os.path.join(out, nm + '.png'))
    json.dump(dict(sheet_x0=int(x0), sheet_y0=int(y0), scale=SC), open(os.path.join(out, nm + '_sheet.json'), 'w'))
    print(nm, x0, y0, x1, y1)
# pivots (on the part) and attachment points (on the body), sheet pixels: the chin sits in the turtleneck, each arm's cut
# shoulder end tucks in behind the coat's shoulder
if len(sys.argv) > 4: rig = json.load(open(sys.argv[4]))      # a character's own pivots and settings (tools/rick/rigs/)
else: rig = dict(head=dict(pivot=(432, 429), at=(432, 500)), arm_fist=dict(pivot=(216.7, 436.9), at=(332, 540)), arm_up=dict(pivot=(596.5, 498.5), at=(538, 545)))
json.dump(rig, open(os.path.join(out, 'rig_sheet.json'), 'w'))
