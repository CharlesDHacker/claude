#!/usr/bin/env python3
"""BVH motion capture -> compact clip for the paper-doll rig (mocap/clips.js).

Usage:
  python3 tools/bvh2mo.py SRC.bvh NAME [--from S] [--to S] [--fps 60] [--sheet out.png]
  python3 tools/bvh2mo.py --bundle            # rebuild mocap/clips.js from mocap/*.json

Output (mocap/NAME.json):
  fps, n, joints (names), root [[x, z, yaw], ...] and pose [J*3 floats per frame].
  Units: leg length (hip to ankle) = 1, y up, character faces +z when yaw = 0.
  root x/z: the hips' ground position; yaw: smoothed facing (so pelvis twist stays in the pose).
  pose: joints in the body frame (root x/z removed, rotated by -yaw); y keeps the real height.
Source data: CMU Graphics Lab Motion Capture Database (free for all uses), BVH conversion by B. Hahne.
"""
import json, math, os, re, sys, glob
import numpy as np

OUT = ["Hips", "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase", "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase",
       "Spine1", "Neck", "Head", "HeadEnd", "LeftArm", "LeftForeArm", "LeftHand", "LeftHandEnd", "RightArm", "RightForeArm", "RightHand", "RightHandEnd"]
ALIAS = {"LeftHandEnd": "LeftHandIndex1", "RightHandEnd": "RightHandIndex1"}
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODIR = os.path.join(HERE, "mocap")


def parse(path):
    txt = open(path).read()
    head, motion = txt.split("MOTION")
    toks = re.findall(r"[{}]|[^\s{}]+", head)
    joints = []  # (name, parent, offset, channels)
    stack, i, last = [], 0, None
    while i < len(toks):
        t = toks[i]
        if t in ("ROOT", "JOINT"):
            joints.append([toks[i + 1], stack[-1] if stack else -1, None, []]); last = len(joints) - 1; i += 2; continue
        if t == "End":
            par = stack[-1]; joints.append([joints[par][0] + "End", par, None, []]); last = len(joints) - 1; i += 2; continue
        if t == "{": stack.append(last); i += 1; continue
        if t == "}": stack.pop(); i += 1; continue
        if t == "OFFSET": joints[last][2] = np.array([float(x) for x in toks[i + 1:i + 4]]); i += 4; continue
        if t == "CHANNELS": n = int(toks[i + 1]); joints[last][3] = toks[i + 2:i + 2 + n]; i += 2 + n; continue
        i += 1
    lines = motion.strip().split("\n")
    nf = int(lines[0].split(":")[1]); ft = float(lines[1].split(":")[1])
    data = np.array([[float(x) for x in l.split()] for l in lines[2:2 + nf]])
    return joints, data, ft


def rot(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    if axis == "X": return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == "Y": return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def fk(joints, row):
    pos, R = [None] * len(joints), [None] * len(joints); ci = 0
    for j, (name, par, off, ch) in enumerate(joints):
        lr, lt = np.eye(3), off.copy()
        for c in ch:
            v = row[ci]; ci += 1
            if c.endswith("position"): lt[["X", "Y", "Z"].index(c[0])] = v if par < 0 else lt[["X", "Y", "Z"].index(c[0])]
            else: lr = lr @ rot(c[0], v)
        if par < 0: R[j] = lr; pos[j] = lt
        else: R[j] = R[par] @ lr; pos[j] = pos[par] + R[par] @ lt
    return pos


def convert(src, name, t0=None, t1=None, fps=60, sheet=None):
    joints, data, ft = parse(src)
    idx = {j[0]: k for k, j in enumerate(joints)}
    legL = sum(np.linalg.norm(joints[idx[n]][2]) for n in ("LeftLeg", "LeftFoot"))
    T = len(data) * ft; t0 = t0 or 0; t1 = min(t1 or T, T - ft)
    ts = np.arange(t0, t1, 1 / fps)
    P = []
    for t in ts:
        f = t / ft; a = int(f); b = min(a + 1, len(data) - 1); w = f - a
        row = data[a] * (1 - w) + data[b] * w  # fine for slowly varying euler angles at 120 Hz
        p = fk(joints, row); P.append(np.array([p[idx[ALIAS.get(n, n)]] for n in OUT]))
    P = np.array(P) / legL  # frames x J x 3
    l = P[:, 1] - P[:, 5]; l[:, 1] = 0
    f = np.cross(l, np.array([0, 1, 0]))  # forward = left x up
    yaw = np.unwrap(np.arctan2(f[:, 0], f[:, 2]))
    k = max(1, int(fps * .25)); ker = np.exp(-.5 * (np.arange(-3 * k, 3 * k + 1) / k) ** 2); ker /= ker.sum()
    yp = np.pad(yaw, 3 * k, mode="edge"); ys = np.convolve(yp, ker, mode="valid")
    root = P[:, 0, [0, 2]].copy()
    loc = P.copy(); loc[:, :, 0] -= root[:, None, 0]; loc[:, :, 2] -= root[:, None, 1]
    c, s = np.cos(-ys), np.sin(-ys)
    x, z = loc[:, :, 0].copy(), loc[:, :, 2].copy()
    loc[:, :, 0] = c[:, None] * x + s[:, None] * z; loc[:, :, 2] = -s[:, None] * x + c[:, None] * z
    # floor: lowest toe over the clip sits at y = 0
    floor = min(loc[:, 4, 1].min(), loc[:, 8, 1].min()); loc[:, :, 1] -= floor
    out = dict(fps=fps, n=len(ts), joints=OUT, src=os.path.basename(src), t0=round(t0, 3),
               root=[[round(float(a), 4), round(float(b), 4), round(float(y), 4)] for (a, b), y in zip(root, ys)],
               pose=[[round(float(v), 3) for v in fr.flatten()] for fr in loc])
    os.makedirs(MODIR, exist_ok=True)
    json.dump(out, open(os.path.join(MODIR, name + ".json"), "w"), separators=(",", ":"))
    print(f"{name}: {len(ts)} frames ({t1 - t0:.2f}s) from {os.path.basename(src)} [{t0:.2f}-{t1:.2f}], travel {np.linalg.norm(root[-1] - root[0]):.2f} legs, turn {math.degrees(ys[-1] - ys[0]):.0f} deg")
    if sheet: draw_sheet(loc, root, ys, sheet, fps, t0)


def draw_sheet(loc, root, ys, path, fps, t0, cols=12, rows=4):
    from PIL import Image, ImageDraw
    W, H = 160, 240; im = Image.new("RGB", (W * cols, H * rows), "white"); d = ImageDraw.Draw(im)
    n = len(loc); B = [(0, 1), (1, 2), (2, 3), (3, 4), (0, 5), (5, 6), (6, 7), (7, 8), (0, 9), (9, 10), (10, 11), (11, 12), (10, 13), (13, 14), (14, 15), (15, 16), (10, 17), (17, 18), (18, 19), (19, 20)]
    for k in range(cols * rows):
        i = int(k * (n - 1) / (cols * rows - 1)); ox, oy = (k % cols) * W, (k // cols) * H
        for side, xo in ((0, W * .3), (2, W * .72)):  # front view (x) and side view (z)
            pts = [(ox + xo + p[side] * 40, oy + H - 20 - p[1] * 40) for p in loc[i]]
            for a, b in B: d.line([pts[a], pts[b]], fill=(200, 40, 40) if b in (1, 2, 3, 4, 13, 14, 15, 16) else (40, 40, 200) if b in (5, 6, 7, 8, 17, 18, 19, 20) else (0, 0, 0), width=2)
        d.text((ox + 4, oy + 4), f"{t0 + i / fps:.2f}s", fill="black"); d.line([(ox, oy + H - 20), (ox + W, oy + H - 20)], fill=(180, 180, 180))
    im.save(path); print("sheet", path)


def bundle():
    parts = ["// generated by tools/bvh2mo.py --bundle. Motion capture from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu).",
             "window.MOCAP = window.MOCAP || {};"]
    for f in sorted(glob.glob(os.path.join(MODIR, "*.json"))):
        parts.append(f"MOCAP[{json.dumps(os.path.basename(f)[:-5])}] = {open(f).read()};")
    open(os.path.join(MODIR, "clips.js"), "w").write("\n".join(parts) + "\n"); print("bundle", len(parts) - 2, "clips")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "--bundle": bundle(); sys.exit()
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    convert(a[0], a[1], float(opt("--from", 0)) or None, float(opt("--to", 0)) or None, int(opt("--fps", 60)), opt("--sheet"))
