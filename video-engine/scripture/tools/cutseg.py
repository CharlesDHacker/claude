"""Cut a time window out of a timed episode, shifted to start at 0 (for demos and A/B renders).
Usage: python3 tools/cutseg.py build/X.timed.json T0 T1 OUT.timed.json"""
import json, sys
E = json.load(open(sys.argv[1])); T0, T1 = float(sys.argv[2]), float(sys.argv[3])
sh = [dict(s, t0=max(0, s["t0"] - T0), t1=min(T1, s["t1"]) - T0) for s in E["shots"] if s["t1"] > T0 + .02 and s["t0"] < T1 - .02]
for s in sh:   # keep shot-local time unchanged for shots cut at the front
    pass
def shift_line(l):
    l = dict(l, t0=l["t0"] - T0, t1=l["t1"] - T0, caps=[dict(c, t0=c["t0"] - T0, t1=c["t1"] - T0, words=[[w[0], w[1], w[2] - T0] + w[3:] for w in c["words"]]) for c in l["caps"]])
    k = int(max(0, -l["t0"]) * 30); l["env"] = l["env"][k:]; l["t0"] = max(l["t0"], 0) if k else l["t0"]; return l
E2 = dict(E, shots=sh, lines=[shift_line(l) for l in E["lines"] if l["t1"] > T0 and l["t0"] < T1], total=round(T1 - T0, 3), loop=False)
if E.get("title"): E2["title"] = dict(E["title"], t0=-5, t1=-4)
E2.pop("endCard", None)
json.dump(E2, open(sys.argv[4], "w")); print(len(sh), "shots", E2["total"], "s")
