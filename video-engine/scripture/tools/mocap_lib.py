#!/usr/bin/env python3
"""Build the acting motion library for the Blender rig (mocap/lib/*.json + mocap/lib/index.json).

Each entry: a CMU motion-capture take converted by tools/bvh2mo.py (whole take, 30 fps, leg length = 1, body frame),
plus the usable range (the calibration T-pose at the start and end trimmed off) and the acts it serves.
Usage: python3 tools/mocap_lib.py [CMU_DATA_DIR]     (default /home/user/una-dinosauria/cmu-mocap/data)
Source: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), free for all uses.
"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bvh2mo

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, 'mocap', 'lib'); bvh2mo.MODIR = OUT
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/user/una-dinosauria/cmu-mocap/data'
# name: (take, acts it serves)
LIB = {
 'explainA': ('018/18_08', 'talk explain'), 'explainB': ('019/19_08', 'talk explain'), 'teach': ('080/80_14', 'talk explain point'),
 'quarrelA': ('018/18_10', 'angry talk argue'), 'quarrelB': ('019/19_10', 'angry argue'), 'argue': ('080/80_48', 'angry argue talk'),
 'accuse': ('022/22_21', 'point angry'), 'happy': ('080/80_43', 'happy cheer'), 'veryhappy': ('079/79_69', 'cheer happy'),
 'laughA': ('079/79_70', 'laugh'), 'laughB': ('013/13_14', 'laugh'), 'laughC': ('014/14_17', 'laugh'),
 'sad': ('079/79_71', 'sad'), 'scared': ('079/79_73', 'shock scared'), 'upset': ('079/79_74', 'facepalm upset angry'),
 'flex': ('079/79_94', 'flex charge proud'), 'cold': ('079/79_68', 'shiver'), 'trafficA': ('013/13_27', 'point wave raise'),
 'trafficB': ('014/14_24', 'point wave raise'), 'shrug': ('111/111_25', 'shrug'), 'wave': ('111/111_37', 'wave'),
 'bow': ('111/111_02', 'bow nod'), 'stretch': ('111/111_32', 'stretch bored'), 'stand': ('077/77_02', 'idle'),
 'lookaround': ('077/77_01', 'idle look'), 'waitbus': ('040/40_10', 'idle bored'), 'standwalk': ('082/82_08', 'idle walk'),
 'confident': ('082/82_09', 'walk proud'), 'coolwalk': ('091/91_23', 'walk'), 'machowalk': ('091/91_33', 'walk proud'),
 'boxing': ('014/14_01', 'fists punch'), 'kickpunch': ('086/86_01', 'kick punch uppercut'), 'think': ('013/13_04', 'think'),
 'sword': ('002/02_07', 'sword'), 'vignette': ('056/56_02', 'fists stretch angry'),
}

def usable(P, fps):
    """First and last time the figure is NOT in the calibration T-pose (both hands out level with the shoulders)."""
    LA, LH, RA, RH = 13, 15, 17, 19
    def tp(fr):
        return all(abs(fr[h][1] - fr[s][1]) < .12 and abs(fr[h][0] - fr[s][0]) > .42 for s, h in ((LA, LH), (RA, RH)))
    n = len(P); a = 0
    while a < n and tp(P[a]): a += 1
    b = n - 1
    while b > a and tp(P[b]): b -= 1
    return round(a / fps + .4, 2), round(b / fps - .4, 2)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); idx = {}
    for name, (take, acts) in LIB.items():
        src = os.path.join(SRC, take + '.bvh')
        bvh2mo.convert(src, name, fps=30)
        d = json.load(open(os.path.join(OUT, name + '.json'))); P = np.array(d['pose']).reshape(d['n'], -1, 3)
        a, b = usable(P, 30); idx[name] = dict(take=take, dur=round(d['n'] / 30, 2), use=[a, b], acts=acts.split())
    json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'), indent=1); print(len(idx), 'clips ->', OUT)
