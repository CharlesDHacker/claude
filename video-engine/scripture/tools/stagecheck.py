"""Staging linter for p3d episodes: does the acting match what the narration says? (framecheck.py covers framing/overlap.)
Reads the words spoken during each shot and flags shots whose actors don't act it out:
  RUN-IN-PLACE  an actor has a run/walk cycle but barely moves (< 0.6 m) -> stand them still, or actually move them
  RUN?          an actor runs in a shot whose narration has no movement in it -> probably should be standing/reacting
  STUNG         narration says stung/stabbed/shot/collapses but nobody is down (lying, kneeling, sitting, crouched) in a pain face
  CARRY         narration says drags/carries/helps but nobody has an arm over a shoulder next to a limp partner
  TOO-FRESH     narration says they survived / walked out / made it, but a named character looks fine (smile/neutral face, or standing upright)
  FIGHT         narration says fight/punch/attack but nobody throws an actual sequence of strikes (a frozen punch pose doesn't count)
Usage: python3 tools/stagecheck.py build/X.timed.json"""
import json, re, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
d = json.load(open(sys.argv[1]))

def av(v, t):
    if isinstance(v, dict):
        if "a" in v: x = min(1, max(0, (t - v["t0"]) / ((v["t1"] - v["t0"]) or 1e-6))); return v["a"] + (v["b"] - v["a"]) * x
        if "k" in v:
            k = v["k"]
            if t <= k[0][0]: return k[0][1]
            for i in range(len(k) - 1):
                if t < k[i + 1][0]:
                    a, b = k[i][1], k[i + 1][1]
                    return a if not isinstance(a, (int, float)) else a + (b - a) * (t - k[i][0]) / (k[i + 1][0] - k[i][0])
            return k[-1][1]
        if "osc" in v: return v["osc"][0]
    return v

def words(t0, t1, ctx=0):
    out = []; t0 -= ctx
    for l in d["lines"]:
        for c in l.get("caps", []):
            if c["t1"] > t0 + .05 and c["t0"] < t1 - .05: out.append(re.sub(r"\{\w+:([^}]*)\}", r"\1", c["text"]))
    return " ".join(out).lower()

MOVE = r"\b(goes|go home|sent to|run|runs|running|runner|runners|ran|race|races|chase|chases|chased|flee|flees|escape|escapes|sprint|hunt|hunts|lures?|follow|follows|followed|burst|bursts|charge|charges|pour|pours|map|maps|rush|rushes|dash|dashes|walk|walks|drags?|jumps?|fly|flies|walking|hurr(y|ies)|downstairs|coming|climbs?|crashes|touch|away|into the maze|right before)\b"
STUNG = r"\b(stung|sting|stings|stabs?|stabbed|shot|fires|wounded|collapses?|dies|dying|doesn't make it|bitten|nail|steps on|badly hurt|blasts?)\b"
CARRY = r"\b(drags?|dragged|carr(y|ies|ied)|helps? (him|her)|hauls?|limps?)\b"
AFTER = r"\b(alive|survived?|walk out|walks out|made it|make it out|escaped)\b"
FIGHT = r"\b(fight|fights|fighting|punch(es)?(?! in)|brawl|attacks?|tackles?|beats? up|battle)\b"
DOWN_LEGS = {"knee", "knees", "kneel", "sit", "crouch", "lie", "fall"}
PAIN = {"hurt", "strain", "cry", "pain", "scared", "shock", "grit"}
FRESH = {"happy", "laugh", "smile", "excited", "neutral", "smug", "confident", "love", None}
STRIKE = {"punch", "jab", "straight", "hook", "uppercut", "swing", "slash", "chop", "hammer", "stab", "kick", "throw", "overhead", "windup"}
CARRY_ARMS = {"carry", "shoulder", "support"}
CROWD = re.compile(r"^(g\d|glader|crowd|extra)", re.I)

def strikes(a):  # a real exchange: a poses track with at least two strikes (a single frozen punch pose doesn't count)
    return sum(1 for _, p in a.get("poses", []) or [] if p in STRIKE) >= 2 or bool(a.get("hits"))

def exprs(a, dur):
    if a.get("exprs"): return {e for _, e in a["exprs"]}
    e = a.get("expr")
    return {av(e, dur * .5) if isinstance(e, dict) else e}

issues = 0
for si, sh in enumerate(d["shots"]):
    o = sh.get("o", {}); acts = [a for a in o.get("actors", []) if isinstance(a, dict)]; dur = sh["t1"] - sh["t0"]
    if not acts: continue
    txt = words(sh["t0"], sh["t1"]); ctx = words(sh["t0"], sh["t1"], .6); found = []
    named = [a for a in acts if a.get("type") == "paper" and not CROWD.match(str(a.get("k", ""))) and not a.get("crowd") and a.get("c") not in ("ollieP",)]
    for a in acts:
        key = a.get("k", a.get("c", a.get("fn")))
        if a.get("run") or a.get("walk"):
            P0 = [av(q, 0) for q in a["p"]]; P1 = [av(q, dur) for q in a["p"]]
            mv = sum((P1[i] - P0[i]) ** 2 for i in (0, 2)) ** .5
            if mv < .6: found.append(f"RUN-IN-PLACE {key} ({mv:.1f}m)")
            elif not re.search(MOVE, ctx) and not CROWD.match(str(key)): found.append(f"RUN? {key}")
    down = lambda a: (a.get("legs") in DOWN_LEGS) or bool(a.get("legPoses") and a["legPoses"][-1][1] in DOWN_LEGS) or (a.get("roll") and abs(av(a["roll"], dur * .5)) > .8)
    if re.search(STUNG, txt) and not any(down(a) and (exprs(a, dur) & PAIN or a.get("roll")) for a in acts):
        found.append("STUNG nobody down in pain")
    if re.search(CARRY, txt) and not any(a.get("arms") in CARRY_ARMS or a.get("carry") for a in acts):
        found.append("CARRY no arm-over-shoulder")
    if re.search(AFTER, txt):
        for a in named:
            lean = abs(av(a.get("lean", 0) or 0, dur * .5) or 0) + abs(av(a.get("tilt", 0) or 0, dur * .5) or 0)
            spent = lean > .1 or a.get("legs") in DOWN_LEGS or a.get("arms") in CARRY_ARMS | {"face", "knees"} or a.get("limp") or a.get("carry")
            if exprs(a, dur) & FRESH: found.append(f"TOO-FRESH {a.get('k')} face ({'/'.join(str(e) for e in exprs(a, dur))})")
            elif not spent: found.append(f"TOO-FRESH {a.get('k')} upright (needs slump/lean/limp/leaning on someone)")
    if re.search(FIGHT, txt) and not any(strikes(a) for a in acts):
        found.append("FIGHT no punch exchange (needs a poses track with strikes + hit reactions)")
    if found:
        issues += len(found); print(f"{si:2d} {sh.get('atc', sh['at']):8s} \"{txt[:46]}\"  " + "; ".join(found))
print("staging issues:", issues)
