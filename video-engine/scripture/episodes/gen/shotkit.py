"""Shared helpers for p3d shot-list generators (episodes/gen/genXX.py): keyed values, the 9:16 auto camera fit, shot and actor builders.
Usage: from shotkit import *; NIGHT.update({"riverDusk"}); J(...); ... ; save("episodes/X.shots.json", title=..., gaps=...)"""
import json
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
import math
def _num(v):
    if isinstance(v, (int, float)): return v
    if isinstance(v, dict): return v.get("a") if "a" in v else v["k"][0][1] if not isinstance(v["k"][0][1], list) else v["k"][0][1]
    return 0
def fit_cam(d, margin=1.04):
    """Dolly each camera key back along its view line until every actor fits the 9:16 frame sideways (same rule as tools/frame_fit.py)."""
    C = d["cam3"]; hh = math.tan(math.radians(C["fov"] / 2)) * 9 / 16
    for end in range(len(C["p"])):
        p = [_num(x) for x in C["p"][end]]; l = [_num(x) for x in C["l"][end]]
        f = [l[k] - p[k] for k in range(3)]; n = math.hypot(*f); f = [x / n for x in f]; r = [f[2], 0, -f[0]]; rn = math.hypot(*r) or 1; r = [-x / rn for x in r]
        need = 0
        for a in d["o"]["actors"]:
            q = [_num(x) for x in a["p"]]; h = _num(a.get("h", 1.6)); w = {"kon": .55, "mio": .35}.get(a["type"], .3) * h / 1.6 * (1.6 if a["type"] == "kon" else 1)
            dd = [q[k] - p[k] for k in range(3)]; z = sum(dd[k] * f[k] for k in range(3)); x = sum(dd[k] * r[k] for k in range(3))
            if z > .3: need = max(need, (abs(x) + w) * margin / hh - z)
        if need > 0: C["p"][end] = [round(p[k] - f[k] * need, 3) for k in range(3)]
S = []
NIGHT = set()   # set names that get the low night bloom; an episode adds its own
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, o=None, **kw):
    oo = {"set": set_, "actors": actors, "bloom": .2 if set_ in NIGHT else .26}; oo.update(o or {})   # modest bloom keeps the picture crisp
    d = {"at": at, "scene": "p3d", "o": oo, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    fit = kw.pop("fit", True); d.update(kw)
    if fit: fit_cam(d)
    S.append(d)
def C(c, x, z=0, h=1.7, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h, "skel": 1}, **k)
def D(fn, x, y, z, h=1.0, **k): return dict({"type": "draw", "fn": fn, "k": k.pop("k", fn), "p": [x, y, z], "h": h}, **k)
def MIO(x, z, poses=None, ek=None, ak=None, look=(1, 0), h=1.1, **k):
    d = {"type": "mio", "p": [x, 0, z], "h": h, "snap": 1, "look": list(look), "poses": poses or [[0, "down"]], "ek": ek or [[0, "neutral"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
def KON(x, z, ek=None, ak=None, look=(-1, -.2), h=.72, flip=True, **k):
    d = {"type": "kon", "p": [x, 0, z], "h": h, "flip": flip, "look": list(look), "ek": ek or [[0, "calm"]]}
    if ak: d["ak"] = ak
    d.update(k); return d

def save(path, **kw):
    d = {"hostSnap": 1, "lead": .05, "tail": .7, "start": .2, "loop": True}; d.update(kw); d["shots"] = S
    json.dump(d, open(path, "w"), indent=0); print(len(S), "shots")
