# living streets for any city set: townsfolk strolling across at different depths, and reunion crowds
# all characters are original townsfolk designs; pass a seed to vary who walks where
import random
TOWN = [f"citizen{i}" for i in range(1, 13)] + ["kid1", "kid2"]
HT = {"kid1": 1.0, "kid2": .95}
def _C(c, x, z, h, **k): return dict({"type": "paper", "c": c, "p": [x, 0, z], "h": h}, **k)
def _A(a, b, t0, t1): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": "lin"}
def strollers(n=8, x=(-7, 7), z=(-9, 2), dur=3.0, seed=1, skip=(), tag="st", speed=(.8, 1.3)):
    """n people walk across the frame in both directions at different depths; the engine keeps them out of fountains and tables"""
    r = random.Random(seed); out = []; pool = [c for c in TOWN if c not in skip]
    for i in range(n):
        c = pool[i % len(pool)] if i < len(pool) else r.choice(pool); zz = z[0] + (z[1] - z[0]) * (i + r.random() * .6) / n; d = 1 if i % 2 else -1; v = r.uniform(*speed)
        x0 = r.uniform(x[0], x[1]); x1 = x0 + d * v * dur; h = HT.get(c, r.uniform(1.55, 1.72))
        out.append(_C(c, _A(x0, x1, 0, dur), round(zz, 2), round(h, 2), k=f"{tag}{i}", view="side", flip=d < 0, walk=1, walkRate=round(4 + v * 2, 2), ph=round(r.random() * 6, 2), expr=r.choice(["smile", "neutral", "happy"])))
    return out
def reunion(pairs, t_shock=.15, t_joy=.75):
    """pairs = [(personA, personB, x, z), ...]: two people find each other; shock, then joy, and they reach for each other's hand"""
    out = []
    for i, (a, b, x, z) in enumerate(pairs):
        for j, (c, dx) in enumerate([(a, -.28), (b, .28)]):
            out.append(_C(c, x + dx, z, HT.get(c, 1.62 - .05 * j), k=f"ru{i}{j}", view="side", flip=j == 1, poses=[[0, "idle"], [t_shock, "cheeks"], [t_joy, "reach"]], exprs=[[0, "neutral"], [t_shock, "shock"], [t_joy, "cry" if (i + j) % 3 == 0 else "laugh"]], ph=i + j))
    return out
