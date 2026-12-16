#!/usr/bin/env python3
"""The working poison warden: one painter's head (the better face) on another painter's body, arms and wings.
Both painters are code (tools/rick/chars/warden_a.js, warden_b.js; each run as  node FILE OUT_DIR ). This script takes their two
output folders and writes one rig folder for tools/rick/cutout_scene.py: the body painter's parts as they are, the head
painter's four heads scaled about the head pivot onto the body's head pivot, and rig_sheet.json with the character settings.
  python3 tools/rick/chars/warden_build.py HEAD_DIR BODY_DIR OUT_DIR [HEAD_SCALE HEAD_DROP]
Also writes preview.png (assembled, stern head) and compare.png (beside the surgeon sheet at the same height).
"""
import json, os, shutil, sys
from PIL import Image

hd, bd, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
K_HEAD = float(sys.argv[4]) if len(sys.argv) > 4 else 1.18      # head scale: a big head, as on the surgeon sheet (chin to cap top over a third of his height)
DY = float(sys.argv[5]) if len(sys.argv) > 5 else 30            # head drop in sheet pixels, so the beard sits in the collar
ra, rb = json.load(open(os.path.join(hd, 'rig_sheet.json'))), json.load(open(os.path.join(bd, 'rig_sheet.json')))
for n in ('wings', 'body', 'arm_l', 'arm_r'):
    for ext in ('.png', '_sheet.json'): shutil.copy(os.path.join(bd, n + ext), os.path.join(out, n + ext))
pa, pb = ra['head']['pivot'], rb['head']['pivot']; top = None
for e in ('neutral', 'talk', 'shout', 'blink'):
    j = json.load(open(os.path.join(hd, 'head_%s_sheet.json' % e))); im = Image.open(os.path.join(hd, 'head_%s.png' % e))
    im2 = im.resize((round(im.width * K_HEAD), round(im.height * K_HEAD)), Image.LANCZOS)
    x0, y0 = round(pb[0] - (pa[0] - j['sheet_x0']) * K_HEAD), round(pb[1] - (pa[1] - j['sheet_y0']) * K_HEAD + DY)
    im2.save(os.path.join(out, 'head_%s.png' % e)); json.dump(dict(sheet_x0=x0, sheet_y0=y0, scale=1), open(os.path.join(out, 'head_%s_sheet.json' % e), 'w'))
top = round(pb[1] - (pa[1] - ra['char']['top']) * K_HEAD + DY)
rig = dict(head=rb['head'], arm_l=rb['arm_l'], arm_r=rb['arm_r'], wings=rb['wings'],
           char=dict(feet=rb['char']['feet'], top=top, height=2.3, look_z=1.22, cam_dist=1.3, cam_z=1.1, arm_depth=.02, head_depth=.035, props=[], kick=999,
                     rest=dict(arm_l=0.0, arm_r=0.0), face='neutral',
                     beats=[[0, {}], [14, dict(arm_r=138.0, arm_l=-8.0, lean=1.5, tilt=-4, face='shout')], [60, dict(arm_r=0.0, arm_l=0.0, lean=0, tilt=2, face='talk')]]))
json.dump(rig, open(os.path.join(out, 'rig_sheet.json'), 'w'), indent=1); print('built', out, 'top', top)
# previews: the assembled figure, and the figure beside the style target at the same height
def part(n):
    j = json.load(open(os.path.join(out, n + '_sheet.json'))); return Image.open(os.path.join(out, n + '.png')).convert('RGBA'), j['sheet_x0'], j['sheet_y0']
ps = [part(n) for n in ('wings', 'body', 'arm_l', 'arm_r', 'head_neutral')]
x0 = min(p[1] for p in ps) - 40; y0 = min(p[2] for p in ps) - 40; x1 = max(p[1] + p[0].width for p in ps) + 40; y1 = max(p[2] + p[0].height for p in ps) + 40
c = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 255, 0, 255))
for im, x, y in ps: c.alpha_composite(im, (x - x0, y - y0))
c.convert('RGB').save(os.path.join(out, 'preview.png'))
ref = Image.open(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'docs', 'ref', 'kael', 'surgeon_parts_sheet.jpg')).convert('RGB'); H = 1400
a_ = c.convert('RGB').resize((round(c.width * H / c.height), H), Image.LANCZOS); b_ = ref.resize((round(ref.width * H / ref.height), H), Image.LANCZOS)
cmp_ = Image.new('RGB', (a_.width + b_.width, H)); cmp_.paste(a_, (0, 0)); cmp_.paste(b_, (a_.width, 0)); cmp_.save(os.path.join(out, 'compare.png'))
