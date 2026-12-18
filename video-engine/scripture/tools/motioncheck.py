"""Motion gate for p3d episodes: do the characters move like the reference animators' do?
Rules come from the frame-by-frame study in docs/motion-analysis.md. Run before any full render; fix every FAIL.
  STATIC    a shot >= 0.9 s with a visible character where nobody does anything (no act, pose change, walk, jump)
  UNSYNCED  the narration says an action verb ("kicks", "ate", "stretched"...) and no act starts on that word (-0.25..+0.35 s)
  NOLOOP    the narration says it repeats ("every", "kept", "again"...) but the act in that shot plays once (use {n} or {until})
  SMALL     the biggest character is under 40% of frame height (theirs: 60-80%); allowed only on o.establish shots, max 25% of shots
  WHIP      whip-pan transitions: the creator's upgraded videos (docs/ref/up2) whip between places, about one per 12 s; more is too many
  CAMMOVE   the camera travels far during a shot whose characters act; a slow push, arc or crane (up to 40% of its distance) is the
            upgraded reference's grammar, more turns the shot into a camera move instead of acting
  LONG      one camera angle held > 3.5 s on characters (they change angle about every 1-2 s inside a scene)
  DENSITY   acts per second of character screen time, whole video (theirs ~1-2/s; gate >= 0.8)
Usage: python3 tools/motioncheck.py build/X.timed.json [--words build/X.shots.json]"""
import json, sys, math, re
src = open(__file__.rsplit("/", 1)[0] + "/framecheck.py").read()
exec(src[:src.index("WID = ")])          # av(), cam(), project(), and d = the timed episode (same argv)
d = json.load(open(sys.argv[1]))
total_t = d.get("total") or (d["shots"][-1]["t1"] if d.get("shots") else 0)
VERB = re.compile(r"^(kick|punch|hit|smash|slam|strike|stomp|jump|leap|ate|eat|bite|chew|swallow|laugh|flex|point|scream|shout|"
                  r"fell|fall|drop|land|crash|run|ran|walk|arriv|enter|left|leav|turn|spin|spun|shrug|cut|slic|stab|throw|threw|grab|"
                  r"stretch|grew|grow|bigger|taller|cap|punch|swing|swung|dodg|block|cry|cried|sob|hug|bow|wave|clap|danc|explod|blew|blast)")
LOOPW = re.compile(r"^(every|kept|keeps|again|repeated|over|flurry|barrage|nonstop|endless)")
def words():
    for l in d["lines"]:
        for c in l.get("caps", []):
            for w in c.get("words", []): yield re.sub(r"[^a-z']", "", w[0].lower()), w[2]
W = list(words())
def acts_of(a):
    out = []
    for ac in a.get("acts", []) or []:
        t = ac[0]
        if isinstance(t, (int, float)): out.append((t, ac[1], ac[2] if len(ac) > 2 else {}))
        else: out.append((None, ac[1], ac[2] if len(ac) > 2 else {}))   # "@word" acts resolve at load time: they are synced by definition
    return out
def screen(sh, a, t):
    p, l, fov = cam(sh, t); P = [av(q, t) for q in a["p"]]; h = av(a.get("h", 1.65), t)
    ft = project(P, p, l, fov); hd = project([P[0], P[1] + h, P[2]], p, l, fov)
    if not ft or not hd: return 0
    x, yb, _ = ft; _, yt, _ = hd
    if abs(x) > 1.05 or yt < -1 or yb > 1: return 0
    return (min(yt, 1) - max(yb, -1)) / 2          # fraction of frame height actually on screen
fails, nshots, smallN, whips, act_n, char_time = [], 0, 0, 0, 0, 0.0
for si, sh in enumerate(d["shots"]):
    if sh.get("scene") != "p3d": continue
    nshots += 1; o = sh["o"]; dur = sh["t1"] - sh["t0"]; name = f"{si:2d} {sh.get('atc', sh.get('at', '')):6s}"
    actors = [a for a in o.get("actors", []) if a.get("type", "paper").startswith("paper") and "p" in a]
    vis = [(a, max(screen(sh, a, dur * f) for f in (.2, .5, .8))) for a in actors]
    vis = [(a, s) for a, s in vis if s > .12]
    if sh.get("tr") == "whip": whips += 1
    if not vis: continue
    char_time += dur
    big = max(s for _, s in vis)
    if big < .40:
        if o.get("establish"): smallN += 1
        else: fails.append(f"{name} SMALL biggest character {big:.0%} of frame (want >= 60%; mark o.establish for a deliberate wide)")
    moving = []
    for a, _ in vis:
        A = acts_of(a); act_n += len(A)
        if A or len(a.get("poses", []) or []) > 1 or a.get("walk") or a.get("run") or a.get("jump") or a.get("legPoses"): moving.append(a)
    if dur >= .9 and not moving: fails.append(f"{name} STATIC {dur:.1f}s, nobody on screen acts")
    sw = [(w, t - sh["t0"]) for w, t in W if sh["t0"] <= t < sh["t1"]]
    starts = [t for a, _ in vis for t, _, _ in acts_of(a) if t is not None]
    wordsync = any(t is None for a, _ in vis for t, _, _ in acts_of(a))
    for w, t in sw:
        if VERB.match(w) and not wordsync and not any(-.25 <= s - t <= .35 for s in starts):
            fails.append(f"{name} UNSYNCED \"{w}\" at {t:.2f}s has no act starting on it (key one: [\"@{w}\", ...])")
    if any(LOOPW.match(w) for w, _ in sw) and not any(op.get("n", 1) > 1 or "until" in op for a, _ in vis for _, _, op in acts_of(a)):
        fails.append(f"{name} NOLOOP narration repeats (\"{' '.join(w for w, _ in sw)}\") but no act loops")
    C = sh.get("cam3", {}); p0, l0, _ = cam(sh, 0); p1, _, _ = cam(sh, dur); travel = math.dist(p0, p1); dist = math.dist(p0, l0) or 1
    if moving and travel / dist > .40 and any(acts_of(a) for a in moving): fails.append(f"{name} CAMMOVE camera travels {travel:.1f} m ({travel / dist:.0%} of its distance) while characters act")
    if dur > 3.5: fails.append(f"{name} LONG one angle for {dur:.1f}s -> split into 2-3 angles")
if whips > max(2, round(total_t / 12)): fails.append(f"WHIP total {whips} (max {max(2, round(total_t / 12))}, one per 12 s)")
if nshots and smallN > .25 * nshots: fails.append(f"SMALL establishing wides {smallN}/{nshots} shots (max 25%)")
dens = act_n / char_time if char_time else 0
if dens < .8: fails.append(f"DENSITY {dens:.2f} acts/s of character time (gate 0.8, reference 1-2)")
for f in fails: print("FAIL", f)
print(f"motioncheck: {len(fails)} fails, density {dens:.2f} acts/s, {nshots} shots")
sys.exit(1 if fails else 0)
