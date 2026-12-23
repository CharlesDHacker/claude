"""Framing + overlap linter for p3d episodes. Projects every actor into the shot camera at several times and reports:
OFF (centre outside frame), CUT (head or feet cut while the body is mostly in frame), TINY (smaller than 4% of frame height),
OVERLAP (two actors' screen boxes overlap > 45% of the smaller one at similar depth), BEHIND (actor behind the camera).
Usage: python3 tools/framecheck.py build/X.timed.json [--all]"""
import json, sys, math
d = json.load(open(sys.argv[1])); ALL = "--all" in sys.argv
def ease(e, x): return x if e == "lin" else x * x if e == "i" else 1 - (1 - x) ** 2 if e == "o" else (2 * x * x if x < .5 else 1 - (-2 * x + 2) ** 2 / 2)
def av(v, t):
    if isinstance(v, dict):
        if "a" in v: x = min(1, max(0, (t - v["t0"]) / ((v["t1"] - v["t0"]) or 1e-6))); return v["a"] + (v["b"] - v["a"]) * ease(v.get("e", "io"), x)
        if "k" in v:
            k = v["k"]
            if t <= k[0][0]: return k[0][1]
            for i in range(len(k) - 1):
                if t < k[i + 1][0]:
                    a, b = k[i][1], k[i + 1][1]
                    if not isinstance(a, (int, float)): return a
                    return a + (b - a) * ease(v.get("e", "io"), (t - k[i][0]) / (k[i + 1][0] - k[i][0]))
            return k[-1][1]
        if "osc" in v: c, a, hz, ph = (v["osc"] + [0])[:4]; return c + a * math.sin(t * hz * 2 * math.pi + ph)
    return v
def cam(sh, t):
    C = sh["cam3"]; dur = sh["t1"] - sh["t0"]; kk = ease(C.get("e", "io"), min(1, max(0, t / dur)))
    def pts(arr):
        arr = [[av(q, t) for q in p] for p in arr]
        if len(arr) == 2: return [arr[0][i] + (arr[1][i] - arr[0][i]) * kk for i in range(3)]
        f = kk * (len(arr) - 1); i = min(int(f), len(arr) - 2); u = f - i; return [arr[i][j] + (arr[i + 1][j] - arr[i][j]) * u for j in range(3)]
    return pts(C["p"]), pts(C["l"]), av(C.get("fov", 42), t)
def sub(a, b): return [a[i] - b[i] for i in range(3)]
def dot(a, b): return sum(a[i] * b[i] for i in range(3))
def cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def norm(a): n = math.sqrt(dot(a, a)) or 1; return [x / n for x in a]
ASP = 9 / 16
def project(P, p, l, fov):
    f = norm(sub(l, p)); r = norm(cross(f, [0, 1, 0])); u = cross(r, f); v = sub(P, p); z = dot(v, f)
    if z <= .05: return None
    th = math.tan(math.radians(fov) / 2); return (dot(v, r) / (z * th * ASP), dot(v, u) / (z * th), z)
WID = {"paper": .34, "draw": .5, "toon": .3, "mio": .35, "kon": .5}
issues = 0
for si, sh in enumerate(d["shots"]):
    name = sh.get("atc", sh["at"]); dur = sh["t1"] - sh["t0"]; found = set()
    for frac in (.15, .5, .85):
        t = dur * frac; p, l, fov = cam(sh, t); boxes = []
        for a in sh["o"].get("actors", []):
            if av(a.get("alpha", 1), t) is not None and isinstance(av(a.get("alpha", 1), t), (int, float)) and av(a.get("alpha", 1), t) < .1: continue
            P = [av(q, t) for q in a["p"]]; h = av(a.get("h", 1.65), t); kind = a.get("type", "toon"); w = h * WID.get(kind, .3)
            if a.get("fn") == "griever2D": w = h * 1.0
            if a.get("fn") == "kernel2D": w = h * .7
            if a.get("roll") and abs(av(a["roll"], t)) > .8: w, h = h * .5, w * 1.2
            ft = project(P, p, l, fov); hd = project([P[0], P[1] + h, P[2]], p, l, fov); key = a.get("k", a.get("c", a.get("fn")))
            if not ft or not hd: found.add(f"BEHIND {key}"); continue
            x, yb, z = ft; _, yt, _ = hd; hw = w / (z * math.tan(math.radians(fov) / 2) * ASP); hgt = yt - yb
            if abs(x) > 1 + hw * .2 or yt < -1 or yb > 1: found.add(f"OFF {key}"); continue
            if hgt < .08 and not ALL: continue
            if abs(x) + hw > 1.0 and abs(x) < 1: found.add(f"EDGE {key} x={x:+.2f}")
            if yt > 1.02 and hgt < 1.6 and yb > -1: found.add(f"HEADCUT {key}")
            boxes.append((key, x - hw, x + hw, yb, yt, z))
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                A_, B_ = boxes[i], boxes[j]
                ox = max(0, min(A_[2], B_[2]) - max(A_[1], B_[1])); oy = max(0, min(A_[4], B_[4]) - max(A_[3], B_[3]))
                area = lambda b: (b[2] - b[1]) * (b[4] - b[3]); small = min(area(A_), area(B_)) or 1
                if ox * oy / small > .45 and abs(A_[5] - B_[5]) < 1.2: found.add(f"OVERLAP {A_[0]}/{B_[0]}")
    if found: issues += len(found); print(f"{si:2d} {name:8s} " + "; ".join(sorted(found)))
print("issues:", issues)
