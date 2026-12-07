# MR03: Home Alone, the whole movie. Hosts: Ollie (usher) and Kernel (popcorn bucket), in the paper-doll style.
# Lobby -> Kernel boops the poster -> they're sucked in and land in the crowded house the night before the trip, then watch the story from hiding
# (behind the couch, in the attic, by the snowman, at the roadside, next door). Kernel sobs "IT'S CHRISTMAS" so hard the movie spits them back out.
# Staging rules (stagecheck.py): people who get hurt go DOWN in pain and stay hurt; real strikes, not frozen poses; nobody runs unless the line says they move.
import json, math
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=42, e="io", hand=.025, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)

def P(c, x, z, h=1.74, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h}, **k)
def OL(x, z, y=0, **k): return P("ollieP", x, z, 1.8, y, who="ollie", k=k.pop("k", "ollie"), **k)
def KN(x, z, y=0, **k): return dict({"type": "draw", "fn": "kernel2D", "who": "kern", "p": [x, y, z], "h": .82, "k": k.pop("k", "kern")}, **k)
def mk(c, h, key):
    return lambda x, z, y=0, **k: P(c, x, z, h, y, k=k.pop("k", key), **k)
KV = mk("kevinP", 1.28, "kv"); KVJ = mk("kevinPJ", 1.28, "kvj"); KVC = mk("kevinCoat", 1.28, "kvc")
BZ = mk("buzzP", 1.74, "bz"); KT = mk("kateP", 1.68, "kt"); PT = mk("peterP", 1.84, "pt")
AU = mk("auntP", 1.66, "au"); UN = mk("uncleP", 1.8, "un"); C1 = mk("cousinP", 1.3, "c1"); C2 = mk("cousin2P", 1.36, "c2"); NB = mk("neighborP", 1.26, "nb")
HA = mk("harryP", 1.7, "ha"); MV = mk("marvP", 1.96, "mv"); MVB = mk("marvBare", 1.96, "mvb")
ML = mk("marleyP", 1.8, "ml"); SN = mk("sonP", 1.82, "sn"); GD = mk("granddaughterP", 1.08, "gd")
GU = mk("gusP", 1.74, "gu"); BD = mk("bandP", 1.76, "bd"); CP = mk("copP", 1.82, "cp"); AG = mk("agentP", 1.68, "ag")
LIE = lambda h: -h * .46     # y offset for someone lying flat (roll ~1.5)

# ---------- auto-framing (same as MR01/MR02) ----------
def _vals(v):
    if isinstance(v, dict) and "a" in v: return [v["a"], v["b"]]
    if isinstance(v, dict) and "k" in v: return [x[1] for x in v["k"] if isinstance(x[1], (int, float))]
    return [v]
def _wid(a):
    h = a.get("h", 1.7)
    return h * (.62 if a.get("fn") == "kernel2D" else .3)
def FIT(focus, dirv=(0, 0, 1), fov=42, elev=0.0, pad=1.15, push=.07, ylook=.55):
    dx, dz = dirv[0], dirv[2]; n = math.hypot(dx, dz) or 1; dx, dz = dx / n, dz / n; rx, rz = dz, -dx
    pts = []
    for a in focus:
        h = a.get("h", 1.7); w = _wid(a)
        for x in _vals(a["p"][0]):
            for z in _vals(a["p"][2]):
                for y in _vals(a["p"][1]): pts.append((x, y, z, h, w))
    xs = [q[0] for q in pts]; zs = [q[2] for q in pts]; cx, cz = (min(xs) + max(xs)) / 2, (min(zs) + max(zs)) / 2
    y0 = min(q[1] for q in pts); y1 = max(q[1] + q[3] for q in pts); cy = y0 + (y1 - y0) * ylook
    hw = max(abs((q[0] - cx) * rx + (q[2] - cz) * rz) + q[4] for q in pts); hh = (y1 - y0) / 2
    near = max((q[0] - cx) * dx + (q[2] - cz) * dz for q in pts)
    vt = math.tan(math.radians(fov) / 2); d = max(hw / (vt * 9 / 16), hh / vt) * pad + max(0, near)
    P_ = lambda k: [round(cx + dx * d * k, 3), round(cy + elev, 3), round(cz + dz * d * k, 3)]
    return [P_(1 + push), P_(1)], [[round(cx, 3), round(cy, 3), round(cz, 3)]] * 2
def JF(at, set_, actors, focus=None, dirv=(0, 0, 1), fov=42, elev=0.0, pad=1.15, push=.07, ylook=.55, **kw):
    p, l = FIT(focus if focus is not None else actors, dirv, fov, elev, pad, push, ylook); J(at, set_, actors, p, l, fov, **kw)
def CU(at, set_, actors, x, y, z, d=1.6, dirv=(0, 0, 1), fov=38, dy=.05, drift=.15, **kw):
    dx, dz = dirv[0], dirv[2]; n = math.hypot(dx, dz) or 1; dx, dz = dx / n, dz / n
    J(at, set_, actors, [[x + dx * (d + drift), y + dy, z + dz * (d + drift)], [x + dx * d, y + dy, z + dz * d]], [[x, y, z], [x, y, z]], fov, **kw)

# ---------- the hosts, hiding in each place ----------
def HS(x, z, y=0, oe="serious", oa="idle", ke="whisper", ka="idle", sx=1, ol=None, kn=None):
    return [OL(x - .55 * sx, z, y, expr=oe, arms=oa, **(ol or {})), KN(x + .5 * sx, z + .15, y, expr=ke, arms=ka, **(kn or {}))]
SPOT = {"houseDay": (5.6, 3.9, (-.2, 0, 1)), "houseNight": (5.6, 3.9, (-.2, 0, 1)), "attic": (2.5, .7, (0, 0, 1)), "atticDay": (2.5, .7, (0, 0, 1)),
        "streetNight": (-6.5, 5.3, (0, 0, 1)), "streetDay": (-6.5, 5.3, (0, 0, 1)), "road": (-3.0, 6.6, (0, 0, 1)), "nextDoor": (-5.2, 3.4, (.2, 0, 1)), "church": (-2.9, 4.9, (0, 0, 1))}
def hosts(at, set_, oe, oa, ke, ka, ol=None, kn=None, o=None, **kw):
    x, z, dv = SPOT[set_]; sx = 1 if dv[2] >= 0 else -1
    a = HS(x, z, 0, oe, oa, ke, ka, sx, ol, kn); f = HS(x, z, 0, sx=sx)
    JF(at, set_, a, focus=f, dirv=dv, fov=40, pad=1.25, push=.06, ylook=.62, o=dict({"dof": .005}, **(o or {})), **kw)

# the staircase inside the house: step i (0..11) sits at x = 1.0 - .55 i, its tread at y = .283 (i + 1), z -4.35
def STEP(i): return round(1.0 - .55 * i, 3), round(.2833 * (i + 1), 3)
# the front door landing outside: the door at x 0, z -3.47; the landing tread at y .68, z -3.0; steps down to the walk at z -2.2
DOOR = (0.0, -3.47)

# ===================== HOOK =====================
FAMH = [PT(-1.3, 0.4, expr="shock", arms="point"), KT(-.4, 0.5, expr="worry", arms="hold"), UN(.6, 0.4, expr="neutral", arms="hips"), AU(1.5, 0.5, expr="shock"),
        BZ(-1.7, 1.6, expr="smug", arms="cross"), C2(-.85, 1.8, expr="excited", arms="up"), C1(.15, 1.9, expr="happy", arms="wave"), KV(1.0, 1.9, expr="sad", arms="idle")]
JF("H01", "streetDawn", FAMH, dirv=(0, 0, 1), fov=44, pad=1.05, elev=.4, music="legend", o={"dof": .003, "label": "THE McCALLISTERS", "labelAt": .1}, sfx=[["bell", 0]])
RUSH = [f(x0, A(-1.6 + dz, 6.0 + dz, 0, 1.6, "lin"), run=1, walkRate=10, expr=ex, arms=ar, k=f"{key}r") for f, x0, dz, ex, ar, key in
        [(PT, -.6, 0, "shock", "run", "pt"), (KT, .5, -.6, "worry", "run", "kt"), (BZ, -1.3, -1.4, "neutral", "run", "bz"), (AU, 1.1, -2.0, "shock", "run", "au"), (C1, .1, -2.6, "excited", "run", "c1")]]
LATE = [PT(-1.4, 6.6, expr="yell", arms="point"), KT(-.4, 6.9, expr="shock", arms="flail"), BZ(.7, 6.4, expr="shock", arms="hold"), AU(1.7, 6.8, expr="yell", arms="up"), C1(2.6, 7.1, expr="shock", arms="flail")]
J("@H01.1", "streetDawn", LATE, [[.6, 1.5, 1.4], [.6, 1.5, 1.8]], [[.6, 1.1, 7.2], [.6, 1.1, 7.2]], fov=46, o={"vans": 1, "dof": .003, "label": "8:00 AM?!", "labelAt": .1}, sfx=[["bell", 0]])
JF("@H01.2", "houseDay", [KVJ(.4, -.6, expr="confused", arms="idle")], dirv=(0, 0, 1), fov=42, pad=3.4, ylook=.75, o={"dof": .002})
CU("@H01.3", "houseDay", [KVJ(-7.0, 3.0, expr="sad", arms="sad")], -7.2, 1.2, 3.2, d=3.0, dirv=(1, 0, .45), fov=40, o={"dof": .006})
J("@H01.4", "streetNight", [], [[3, 3.2, 20], [2, 3.4, 18]], [[0, 4.0, -8], [0, 4.4, -8]], fov=46, sfx=[["sparkle", .1]])

# ===================== LOBBY =====================
HL = lambda oe, oa, ke, ka, **k: [OL(-.62, -1.6, expr=oe, arms=oa, **k.get("ol", {})), KN(.62, -1.4, expr=ke, arms=ka, **k.get("kn", {}))]
JF("H02", "lobbyH", HL("tired", "idle", "excited", "up"), fov=42, pad=1.2, push=.1, ylook=.6, music="warm", tr="flash", o={"dof": .004}, sfx=[["pop", .3]])
J("H03", "lobbyH", HL("tired", "point", "excited", "idle"), [[-.3, 1.55, .7], [-.32, 1.55, .6]], [[-.62, 1.45, -1.6], [-.62, 1.45, -1.6]], fov=40, o={"dof": .008})
J("H04", "lobbyH", HL("tired", "cross", "sneaky", "fists"), [[.5, .8, .65], [.5, .8, .55]], [[.62, .6, -1.4], [.62, .6, -1.4]], fov=38, o={"dof": .008})
JF("H05", "lobbyH", HL("tired", "shrug", "smug", "hips", kn={"look": -1}), fov=42, pad=1.25, push=-.12, ylook=.62, o={"dof": .004})
J("@H05.2", "lobbyH", HL("serious", "point", "whisper", "idle"), [[-.1, 1.3, .9], [-.1, 1.3, .8]], [[0, 1.1, -1.5], [0, 1.1, -1.5]], fov=42, o={"dof": .006})
J("@H05.3", "lobbyH", [OL(-.62, -1.6, expr="serious", arms="point"), KN(A(.62, .1, 0, .9), A(-1.4, -4.2, 0, .9), expr="sneaky", arms="point", walk=1)], [[1.1, 1.3, 1.4], [1.0, 1.3, 1.1]], [[0, 1.3, -3.6], [0, 1.4, -4]], fov=46)
J("H05B", "lobbyH", [OL(-.62, -1.6, expr="shock", arms="reach"), KN(.1, -4.2, expr="sneaky", arms="point")], [[.8, 1.2, -1.4], [.7, 1.2, -1.7]], [[0, 1.4, -4.4], [0, 1.4, -4.4]], fov=44, sfx=[["pop", .25]])
J("@H05B.1", "lobbyH", [OL(A(-.62, 0, .1, .9, "i"), A(-1.6, -4.9, .1, .9, "i"), y=A(0, 1.6, .1, .9, "i"), expr="shock", arms="flail", roll=A(0, 9, .1, .9, "i"), alpha=A(1, 0, .7, .95)),
                       KN(A(.1, 0, 0, .7, "i"), A(-4.2, -4.9, 0, .7, "i"), y=A(0, 1.7, 0, .7, "i"), expr="panic", arms="up", roll=A(0, -10, 0, .7, "i"), alpha=A(1, 0, .5, .75), spill=1)],
  [[0, 1.6, 1.8], [0, 1.9, -2.4]], [[0, 1.9, -4.9], [0, 1.95, -4.9]], fov=46, e="i", o={"vortex": A(0, 1, 0, .4), "speed": {"k": A(0, 1, .1, .8), "cx": 540, "cy": 760}, "bloom": .7}, sfx=[["sparkle", 0], ["riser", .05], ["whoosh", .35]], kicks=[.35])

# ===================== THE NIGHT BEFORE THE TRIP =====================
HX, HZ, _ = SPOT["houseDay"]
DROP = [OL(HX - .55, HZ, A(4, 0, 0, .32, "i"), roll=A(1.2, 0, 0, .32), expr="shock", arms="flail"), KN(HX + .5, HZ + .15, A(5, 0, 0, .4, "i"), roll=A(-2, 0, 0, .4), expr="panic", arms="up")]
JF("H06", "houseNight", DROP, focus=HS(HX, HZ), dirv=(-.2, 0, 1), fov=44, pad=1.45, push=.05, ylook=.6, tr="flash", music="story", kicks=[.32, .4], sfx=[["thump", .32], ["thump", .4]],
   o={"dof": .004, "label": "CHICAGO", "labelAt": .1})
CROWD = [PT(-1.5, -1.0, expr="smile", arms="point"), KT(-.6, -.8, expr="worry", arms="hold"), UN(.4, -1.1, expr="laugh", arms="hips"), AU(1.3, -.9, expr="smile", arms="show"),
         C1(-1.1, .3, expr="excited", arms="wave"), C2(-.2, .4, expr="happy", arms="up"), BZ(.8, .2, expr="smug", arms="cross")]
JF("@H06.1", "houseNight", CROWD, dirv=(0, 0, 1), fov=46, pad=1.08, elev=.4, o={"dof": .003, "label": "FLYING TO PARIS", "labelAt": .1})
CU("@H06.2", "houseNight", [KV(1.0, 1.0, expr="confused", arms="idle")], 1.0, .95, 1.0, d=1.6, dirv=(.1, 0, 1), fov=40, o={"dof": .008, "label": "KEVIN", "labelAt": .05})
JF("@H06.3", "houseNight", [BZ(.1, .5, expr="laugh", arms="point"), UN(-.75, .2, expr="laugh", arms="hips"), KV(1.0, 1.0, expr="sad", arms="idle", look=[-1, 0])], dirv=(.1, 0, 1), fov=42, pad=1.15, o={"dof": .004})
CU("@H06.4", "houseNight", [KV(1.0, 1.0, expr="sad", arms="sad")], 1.0, .9, 1.0, d=1.3, dirv=(-.1, 0, 1), fov=38, o={"dof": .01})

# ===================== THE PIZZA, THE ATTIC, THE WISH =====================
TX, TZ = -3.2, 1.4    # the dinner table
CU("H08", "houseNight", [BZ(TX + .2, TZ - .95, expr="smug", arms="hips")], TX + .2, 1.45, TZ - .95, d=2.2, dirv=(.1, 0, 1), fov=40, o={"pizza": 1, "dof": .007, "label": "BUZZ", "labelAt": .05})
JF("@H08.1", "houseNight", [BZ(TX + .2, TZ - .95, expr="happy", arms="eat", hold="pizzaSlice"), KV(TX + 1.3, TZ - .9, expr="shock", arms="reach")], dirv=(.1, 0, 1), fov=42, pad=1.4, o={"pizza": 1, "dof": .005, "label": "THE LAST CHEESE PIZZA", "labelAt": .1})
# the tackle: Kevin charges and swings at Buzz, Buzz stumbles back into the table, milk everywhere
TACK = [KV(A(TX + 1.6, TX + .75, 0, .25, "i"), TZ - .9, view="side", flip=True, legs="lunge", expr="fierce", poses=[[0, "windup"], [.22, "punch"], [.42, "punchL"], [.6, "punch"], [.85, "punchL"]]),
        BZ(A(TX + .1, TX - .8, .25, .8, "o"), TZ - .95, view="side", legPoses=[[0, "stand"], [.25, "hit"], [.6, "fall"]], expr="shock", arms="recoil", roll=A(0, -.5, .3, .8), y=A(0, -.25, .5, .8))]
J("@H08.2", "houseNight", TACK, [[TX + .1, 1.4, TZ + 3.9], [TX + .1, 1.35, TZ + 3.6]], [[TX - .1, .95, TZ - .9], [TX - .1, .95, TZ - .9]], fov=44, music="battle",
  o={"pizza": 1, "things": [{"k": "milk", "p": [TX - .2, .03, TZ - .5], "s": A(.01, 1, .3, .7)}], "hits": [[.24, [TX + .25, 1.25, TZ - .9], .55, "#ffffff"], [.44, [TX + .1, 1.1, TZ - .9], .5, "#ffffff"], [.62, [TX - .1, 1.0, TZ - .9], .6, "#ffffff"]]},
  sfx=[["punch", .24], ["punch", .44], ["smash", .62]], kicks=[.24, .62])
# sent upstairs: Kevin trudges up the stairs while Mom points
sx3, sy3 = STEP(1); sx8, sy8 = STEP(7)
J("@H08.3", "houseNight", [KT(2.2, -3.2, expr="fierce", arms="point"), KV(A(sx3, sx8, 0, 1.4, "lin"), -4.35, A(sy3, sy8, 0, 1.4, "lin"), view="side", flip=True, walk=1, walkRate=3.5, expr="fierce")],
  [[.6, 2.2, 1.4], [-.2, 2.5, 1.1]], [[-.2, 1.5, -4.0], [-1.2, 1.9, -4.0]], fov=50, music="sorrow", o={"dof": .002, "label": "TO THE ATTIC", "labelAt": .2})
JF("@H08.4", "attic", [KVJ(0, -.72, .2, legs="seat", expr="fierce", arms="cross")], dirv=(0, 0, 1), fov=42, pad=2.1, ylook=.6, o={"storm": 1, "dof": .004}, sfx=[["thunder", .2]])
CU("@H08.5", "attic", [KVJ(0, -.72, .2, legs="seat", exprs=[[0, "fierce"], [.6, "determined"]], arms="fists")], 0, 1.05, -.72, d=1.4, fov=38, o={"storm": 1, "dof": .01, "label": "I WISH THEY'D ALL DISAPPEAR", "labelAt": .3}, sfx=[["thunder", .5]])
hosts("H10", "attic", "serious", "cross", "shock", "cheeks", o={"storm": 1})
J("@H10.1", "attic", HS(SPOT["attic"][0], SPOT["attic"][1], 0, "tired", "idle", "panic", "up", kn={"shake": .25}), [[2.9, .9, 2.6], [2.9, .9, 2.4]], [[3.0, .5, .85], [3.0, .5, .85]], fov=40, o={"storm": 1, "dof": .008})

# ===================== THE POWER CUT, THE RUSH, THE COUNT =====================
J("H11", "streetNight", [], [[4, 3.0, 16], [3.4, 3.1, 15]], [[0, 3.8, -8], [0, 3.8, -8]], fov=46, music="tense", o={"dark": K((0, 0), (.55, 0), (.6, 1), e="lin")}, sfx=[["wind", 0], ["clank", .55]])
J("@H11.1", "houseDay", [KT(-6.4, -3.2, 3.42, expr="yell", arms="flail"), PT(-7.4, -3.4, 3.42, expr="shock", arms="up")], [[-4.2, 3.6, 2.6], [-4.4, 3.7, 2.2]], [[-6.9, 4.3, -3.3], [-6.9, 4.3, -3.3]], fov=46,
  o={"dof": .004, "label": "THEY OVERSLEPT", "labelAt": .1}, sfx=[["bell", 0]])
J("@H11.2", "streetDawn", RUSH, [[0, 3.3, 11.6], [0, 3.1, 11.2]], [[0, 1.0, 2.6], [0, 1.0, 3.6]], fov=46, o={"vans": 1})
LINE = [NB(-1.4, 8.0, expr="happy", arms="wave"), C1(-.5, 8.0, expr="smile"), C2(.4, 8.0, expr="neutral"), BZ(1.4, 7.9, expr="smug", arms="cross")]
CNT = [[0, "point"], [.25, "idle"], [.35, "point"], [.6, "idle"], [.7, "point"], [.95, "idle"], [1.05, "point"]]
J("@H11.3", "streetDawn", LINE + [PT(-2.2, 7.2, expr="serious", poses=CNT)], [[-.8, 1.6, 1.6], [-.8, 1.6, 2.0]], [[-.8, 1.1, 8], [-.8, 1.1, 8]], fov=48, o={"vans": 1, "dof": .003})
CU("@H11.4", "streetDawn", LINE[:2] + [PT(-2.4, 7.2, expr="smile", arms="point")], -1.4, .95, 8.0, d=2.3, dirv=(-.15, 0, -1), fov=40, o={"vans": 1, "dof": .008, "label": "NOT KEVIN", "labelAt": .2})

# ===================== ALONE =====================
JF("H13", "atticDay", [KVJ(0, -.72, .2, legs="seat", exprs=[[0, "tired"], [.6, "confused"]], arms="idle")], dirv=(0, 0, 1), fov=42, pad=2.1, ylook=.6, music="hope", o={"dof": .004})
JF("@H13.1", "houseDay", [KVJ(.4, -.6, expr="confused", arms="cheeks")], dirv=(0, 0, 1), fov=46, pad=3.6, ylook=.8, o={"dof": .002, "label": "NOBODY HOME", "labelAt": .1})
CU("@H13.2", "houseDay", [KVJ(.4, -.6, exprs=[[0, "surprised"], [.5, "happy"]], arms="up")], .4, .95, -.6, d=1.5, fov=40, o={"dof": .009}, sfx=[["sparkle", .4]])
hosts("H14", "houseDay", "tired", "cross", "excited", "up")
J("@H14.2", "houseDay", HS(HX, HZ, K((0, 0), (.15, .45), (.3, 0), (.45, .45), (.6, 0)), "tired", "idle", "happy", "up", ol={"p": [HX - .55, 0, HZ]}), *FIT(HS(HX, HZ), (-.2, 0, 1), 40, 0, 1.4, .05, .62), fov=40, o={"dof": .005})
JUMP = K((0, .6), (.22, 1.25), (.44, .6), (.66, 1.25), (.88, .6), (1.1, 1.25), (1.32, .6))
JF("H15", "atticDay", [KVJ(0, -1.3, JUMP, legs="jump", expr="laugh", arms="up")], focus=[KVJ(0, -1.3, 1.25), KVJ(0, -1.3, .6)], dirv=(0, 0, 1), fov=44, pad=1.6, o={"dof": .004}, sfx=[["rubber", .2], ["rubber", .64], ["rubber", 1.08]])
JF("@H15.1", "houseDay", [KV(TX + .3, TZ - .95, expr="happy", arms="eat", hold="pizzaSlice")], dirv=(.1, 0, 1), fov=42, pad=1.8, ylook=.6, o={"pizza": 1, "dof": .005}, sfx=[["crunch", .2]])
J("@H15.2", "houseDay", [KV(6.0, 2.6, view="side", expr="excited", arms="idle")], [[3.4, 1.5, 5.6], [3.6, 1.5, 5.2]], [[6.8, 1.15, 2.6], [6.8, 1.15, 2.6]], fov=44, o={"tv": 1, "dof": .004})
CU("@H15.3", "houseDay", [KV(6.0, 2.8, expr="scared", arms="block", shake=.15)], 6.0, .95, 2.8, d=1.4, dirv=(-.6, 0, 1), fov=40, o={"tv": 1, "dof": .009}, sfx=[["shriek", .1]])

# ===================== THE PLANE =====================
SEAT = lambda f, x, z, **k: f(x, z + .3, .12, legs="seat", **k)
PL = [SEAT(KT, -1.2, 0, expr="closed", arms="idle"), SEAT(PT, -1.75, 0, expr="closed", arms="idle"), SEAT(BZ, 1.2, -1, expr="closed"), SEAT(AU, 1.75, -1, expr="closed")]
J("H16", "plane", PL, [[0, 2.2, 4.6], [0, 2.2, 4.2]], [[-.5, 1.0, -.5], [-.5, 1.0, -.5]], fov=46, music="tense", o={"dof": .003})
CU("@H16.1", "plane", [SEAT(KT, -1.2, 0, exprs=[[0, "closed"], [.35, "think"], [.75, "shock"]], arms="idle"), SEAT(PT, -1.75, 0, expr="closed")], -1.2, 1.0, 0, d=1.5, dirv=(.25, 0, 1), fov=40, o={"dof": .008})
CU("@H16.2", "plane", [SEAT(KT, -1.2, 0, expr="yell", arms="flail", shake=.3), SEAT(PT, -1.75, 0, exprs=[[0, "closed"], [.3, "shock"]])], -1.2, 1.05, 0, d=1.25, dirv=(.25, 0, 1), fov=40,
   o={"dof": .009, "label": "KEVIN!", "labelAt": .0}, sfx=[["braam", 0]], kicks=[0])

# ===================== THE BURGLARS =====================
BV = {"bvan": 1}
J("H17", "streetNight", [HA(-9.2, 7.6, expr="sneaky", arms="cross"), MV(-8.0, 7.8, expr="sneaky", arms="idle")], [[-7.6, 1.6, 3.9], [-7.8, 1.6, 4.2]], [[-8.6, 1.3, 7.8], [-8.6, 1.3, 7.8]], fov=44, music="dread", o=dict(BV, dof=.004))
J("@H17.1", "streetNight", [HA(-9.2, 7.6, expr="smug", arms="hips"), MV(-8.0, 7.8, expr="laugh", arms="point")], [[-8.0, 1.6, 4.6], [-8.1, 1.6, 4.9]], [[-8.6, 1.4, 7.8], [-8.6, 1.4, 7.8]], fov=40,
  o=dict(BV, dof=.007, label="HARRY & MARV", labelAt=.05))
JF("@H17.2", "nextDoor", [HA(-1.0, .2, expr="sneaky", arms="hold", hold="crowbar"), MV(.3, .5, expr="laugh", arms="carry")], dirv=(.1, 0, 1), fov=44, pad=1.4, o={"dof": .004, "label": "EMPTY HOUSES", "labelAt": .1})
J("@H17.3", "streetNight", [HA(-2.4, 8.0, expr="sneaky", arms="point", look=[1, 0]), MV(-1.3, 8.2, expr="happy", arms="idle")], [[-2.4, 1.8, 14.0], [-2.3, 1.85, 13.4]], [[-.6, 2.6, -2], [-.6, 2.6, -2]], fov=46, o=dict(BV, dof=.003))

# ===================== THE FAKE PARTY =====================
J("H18", "streetNight", [HA(-2.6, 9.3, expr="confused", arms="chin"), MV(-1.5, 9.5, expr="surprised", arms="idle")], [[-1.2, 2.6, 17.0], [-1.2, 2.6, 16.4]], [[-.6, 2.4, -3], [-.6, 2.4, -3]], fov=46,
  music="story", o=dict(BV, party=1, dof=.003))
JF("@H18.1", "houseNight", [KV(3.2, -.8, legs="crouch", expr="determined", arms="grab")], dirv=(.2, 0, 1), fov=42, pad=1.9, o={"train": 1, "tv": 1, "dof": .004,
   "things": [{"k": "cutout", "p": [1.9, 0, -1.2], "r": [0, 0, K((0, -.1), (.4, .12), (.8, -.1), (1.2, .12))]}, {"k": "cutout", "p": [4.4, 0, -1.0], "r": [0, 0, K((0, .1), (.4, -.12), (.8, .1), (1.2, -.12))]}]})
J("@H18.2", "houseNight", [], [[5.4, 1.5, 2.8], [5.2, 1.4, 2.4]], [[5.2, .4, -1.4], [5.2, .4, -1.4]], fov=50, o={"train": 1, "dof": .004})
J("@H18.3", "streetNight", [], [[-6, 1.6, 16], [-7, 1.7, 16.5]], [[-12, 1.2, 10.4], [-18, 1.2, 10.4]], fov=46, o=dict(BV, party=1, bvanX=A(0, -16, .1, 1.4, "i")), sfx=[["whoosh", .4]])
hosts("H19", "streetNight", "think", "chin", "excited", "point", o={"party": 1})

# ===================== MOM'S WAY HOME =====================
AIR = [KT(-.7, -1.0, expr="worry", arms="reach"), AG(.7, -2.75, expr="sad", arms="idle")]
JF("H20", "airport", AIR, dirv=(0, 0, 1), fov=42, pad=1.0, ylook=.6, music="warm", o={"dof": .004})
J("@H20.1", "airport", AIR, [[0, 2.6, 4.4], [0, 2.7, 4.0]], [[0, 2.9, -2.6], [0, 2.9, -2.6]], fov=40, o={"dof": .004, "label": "SOLD OUT", "labelAt": .1})
JF("@H20.2", "airport", [KT(-.7, -1.0, exprs=[[0, "sad"], [.6, "smile"]], arms="idle"), GU(.6, -.7, expr="laugh", arms="show"), BD(1.6, -1.0, expr="happy", arms="wave")], dirv=(0, 0, 1), fov=42, pad=1.2,
   o={"dof": .004, "label": "A POLKA BAND", "labelAt": .1})
J("@H20.3", "road", [], [[-6, 1.4, 7], [8, 1.6, 7]], [[-4, 1.2, 0], [10, 1.2, 0]], fov=44, o={"vanX": A(-10, 6, 0, 2.0, "lin")}, sfx=[["honk", .3]])
hosts("H21", "road", "tired", "cross", "happy", "hug", o={"vanX": A(-14, 10, 0, 1.9, "lin")})

# ===================== CHRISTMAS EVE: the plan, the church =====================
J("H22", "streetNight", [], [[-6, 2.4, 18], [-5, 2.6, 16.5]], [[0, 3.2, -6], [0, 3.4, -6]], fov=46, music="story", o=dict(BV, label="CHRISTMAS EVE", labelAt=.1), sfx=[["bell", .1]])
PLAN = [[0, "point"], [.5, "chin"], [1.0, "point"], [1.4, "show"]]
J("@H22.1", "streetNight", [HA(-1.6, 8.2, expr="sneaky", poses=PLAN), MV(-.6, 8.4, expr="laugh", arms="idle"), KVC(-4.2, 6.0, legs="crouch", expr="scared", arms="face")],
  [[1.6, 1.5, 13.6], [1.4, 1.5, 13.2]], [[-2.2, 1.0, 7.0], [-2.2, 1.0, 7.0]], fov=48, o=dict(BV, dof=.002))
PEW = lambda f, x, **k: f(x, -6.32, .08, legs="seat", **k)     # the front pew at z -6 (seat top .53); the camera looks back from the altar
JF("@H22.2", "church", [PEW(KVC, 1.6, expr="sad", arms="idle")], dirv=(0, 0, -1), fov=44, pad=2.8, elev=.4, music="warm", o={"dof": .003, "label": "CHURCH", "labelAt": .1}, sfx=[["choir", 0]])
J("@H22.3", "church", [PEW(KVC, 1.6, expr="scared", arms="idle", look=[1, 0]), PEW(ML, 2.6, expr="smile", arms="idle")], [[2.1, 1.25, -9.45], [2.1, 1.22, -9.15]], [[2.1, .9, -6.32], [2.1, .9, -6.32]], fov=50, o={"dof": .004})
J("@H22.4", "streetNight", [ML(-2.4, 16.6, expr="serious", arms="hold", hold="shovel")], [[-2.4, 1.3, 11.4], [-2.4, 1.35, 12.0]], [[-2.4, 1.6, 16.6], [-2.4, 1.6, 16.6]], fov=40,
  o={"dof": .005, "gray": .35, "label": "THE SCARY NEIGHBOR", "labelAt": .1})
CU("@H22.5", "church", [PEW(ML, 2.6, expr="sad", arms="idle")], 2.6, 1.15, -6.32, d=1.9, dirv=(0, 0, -1), fov=38, o={"dof": .009})
J("@H22.6", "church", [PEW(KVC, 1.6, expr="sad", arms="idle", look=[1, 0]), PEW(ML, 2.6, expr="cry", arms="idle", tears=1)], [[2.1, 1.25, -9.45], [2.1, 1.22, -9.15]], [[2.1, .9, -6.32], [2.1, .9, -6.32]], fov=50, o={"dof": .006, "label": "HE MISSES HIS SON", "labelAt": .1})
J("H24", "church", [PEW(KVC, 1.6, expr="determined", poses=[[0, "show"], [.6, "point"], [1.0, "show"]], look=[1, 0]), PEW(ML, 2.6, expr="think", arms="chin")], [[2.1, 1.25, -9.45], [2.1, 1.22, -9.15]], [[2.1, .9, -6.32], [2.1, .9, -6.32]], fov=50, o={"dof": .006})
CU("@H24.1", "church", [PEW(ML, 2.6, exprs=[[0, "think"], [.4, "smile"]], arms="idle")], 2.6, 1.15, -6.32, d=1.8, dirv=(0, 0, -1), fov=38, o={"dof": .009})
J("@H24.2", "streetNight", [KVC(A(-7.0, -3.4, 0, 1.4, "lin"), 7.4, view="side", walk=1, walkRate=4, expr="determined")], [[-5.0, 1.0, 12.4], [-4.6, 1.0, 12.2]], [[-5.0, .9, 7.4], [-4.6, .9, 7.4]], fov=42, o={"dof": .004})
JF("@H24.3", "houseNight", [KV(-1.6, .2, expr="determined", arms="fists")], dirv=(0, 0, 1), fov=42, pad=2.2, o={"dof": .004, "label": "THE PLAN", "labelAt": .1,
   "things": [{"k": "paintCan", "p": [-2.6, .13, .6]}, {"k": "paintCan", "p": [-2.2, .13, .9]}, {"k": "iron", "p": [-.6, .05, .7], "r": [0, .4, 0]}, {"k": "ornaments", "p": [-.9, 0, 1.4]}, {"k": "shovel", "p": [-3.2, 0, -.2], "r": [0, 0, .3]}]})
hosts("H25", "houseNight", "worry", "cross", "sneaky", "fists", sfx=[["sparkle", .2]])

# ===================== THE TRAPS =====================
J("H26", "streetNight", [], [[5, 2.4, 14], [4.4, 2.5, 13]], [[0, 2.8, -6], [0, 2.8, -6]], fov=46, music="battle", o=dict(BV, label="9:00 PM", labelAt=.05), sfx=[["bell", .05]])
KNOB = {"k": "knob", "p": [.38, 1.6, -3.32], "s": .7}
J("@H26.1", "streetNight", [], [[.5, 1.65, -1.6], [.45, 1.62, -1.9]], [[.38, 1.6, -3.32], [.38, 1.6, -3.32]], fov=40, o=dict(BV, things=[KNOB], dof=.01))
HB = [HA(1.0, -2.55, .68, expr=None, exprs=[[0, "sneaky"], [.3, "hurt"]], poses=[[0, "reach"], [.3, "recoil"], [.6, "clutch"]], legPoses=[[0, "stand"], [.6, "squat"]], shake=A(0, .35, .3, .35))]
J("@H26.2", "streetNight", HB, [[3.4, 1.7, 1.6], [3.2, 1.7, 1.3]], [[.6, 1.5, -2.8], [.6, 1.4, -2.8]], fov=44, o=dict(BV, things=[KNOB], dof=.004, hits=[[.3, [.38, 1.6, -3.3], 1.0, "#ffb070"]]), sfx=[["hit", .3], ["shriek", .35]], kicks=[.3])
# icy steps: Marv steps onto the ice and goes flat on his back
MS = MV(-.5, A(-2.4, -1.6, 0, .4, "i"), A(.6, 0, .2, .5, "i"), view="side", expr=None, exprs=[[0, "sneaky"], [.25, "shock"], [.55, "hurt"]], arms="flail",
        roll=A(0, -1.5, .2, .55, "i"))
MS["p"][1] = K((0, .6), (.2, .6), (.55, LIE(1.96)))
J("H27", "streetNight", [MS], [[3.4, 1.4, 1.8], [3.2, 1.3, 1.5]], [[-.4, .9, -2.0], [-.4, .7, -1.9]], fov=46, o=dict(BV, things=[{"k": "ice", "p": [-.4, .7, -3.0]}, {"k": "ice", "p": [-.4, .1, -1.6]}], dof=.003,
  hits=[[.55, [-.5, .3, -1.7], .7, "#ffffff"]]), sfx=[["whoosh", .2], ["thump", .55]], kicks=[.55])
# the BB gun: Harry at a window takes a pellet, staggers back and sits down hard in the snow
J("@H27.1", "streetNight", [HA(-4.2, -2.0, expr=None, exprs=[[0, "sneaky"], [.25, "hurt"]], poses=[[0, "idle"], [.25, "face"]], legPoses=[[0, "stand"], [.5, "sit"]], shake=A(0, .3, .25, .3))],
  [[-2.6, 1.6, 1.6], [-2.8, 1.55, 1.2]], [[-4.2, 1.5, -2.2], [-4.2, 1.3, -2.2]], fov=42, o=dict(BV, dof=.005, hits=[[.25, [-4.15, 1.62, -1.95], .7, "#ffffff"]]), sfx=[["sling", .1], ["hit", .25]], kicks=[.25])
# the iron: Marv yanks a cord at the foot of the stairs and the iron drops onto his face
IRN = {"k": "iron", "p": [2.25, K((0, 5.8), (.4, 1.85), (.55, 2.3), (.75, .2)), -1.95], "r": [0, .3, K((0, 0), (.4, .4), (.75, 1.6))]}
J("@H27.2", "houseNight", [MV(2.3, -2.1, expr=None, exprs=[[0, "confused"], [.4, "hurt"]], arms="reach", roll=A(0, 1.5, .45, .8, "i"), y=A(0, LIE(1.96), .45, .8, "i"))],
  [[3.6, 1.5, 2.6], [3.4, 1.4, 2.3]], [[2.3, 1.4, -2.0], [2.3, .8, -2.0]], fov=46, o={"things": [IRN], "dof": .003, "hits": [[.4, [2.25, 1.85, -1.95], 1.3, "#ffffff"]]}, sfx=[["clank", .4], ["thump", .8]], kicks=[.4, .8])
# the nail: barefoot Marv on the stairs steps on it, hops, and drops onto the step clutching his foot
s4x, s4y = STEP(2)
J("@H27.3", "houseNight", [MVB(s4x, -4.3, view="side", flip=True, exprs=[[0, "sneaky"], [.2, "hurt"]], arms="clutch", legPoses=[[0, "stand"], [.2, "knee"], [.55, "kneel"]], y=K((0, s4y), (.25, s4y + .2), (.55, s4y - .3)), shake=A(0, .3, .2, .25))],
  [[s4x + .5, s4y + 3.4, -2.4], [s4x + .45, s4y + 3.3, -2.6]], [[s4x, s4y + .9, -4.35], [s4x, s4y + .8, -4.35]], fov=46, o={"dof": .004, "hits": [[.2, [s4x + .1, s4y + .05, -4.2], .8, "#ffffff"]]}, sfx=[["hit", .2], ["shriek", .25]], kicks=[.2])
# the blowtorch: a jet from the door gap sets Harry's hat on fire; he drops to his knees in the snow
TORCH = [{"k": "flame", "p": [-.15, 2.2, -3.3], "r": [0, 0, -1.57], "s": A(.01, 1, .05, .2)}, {"k": "flame", "p": [1.0, 2.35, -2.55], "s": A(.01, .8, .3, .45), "on": A(0, 1, .29, .3)}]
J("@H27.4", "streetNight", [HA(1.0, -2.55, .68, exprs=[[0, "confused"], [.3, "yell"]], arms="flail", legPoses=[[0, "stand"], [.8, "squat"]], shake=A(0, .3, .3, .35))],
  [[3.0, 2.0, 1.6], [2.8, 1.9, 1.2]], [[.6, 1.9, -2.8], [.6, 1.7, -2.8]], fov=44, o=dict(BV, things=TORCH, dof=.003), sfx=[["whoosh", .05], ["shriek", .35]], kicks=[.3])
hosts("H29", "houseNight", "worry", "cross", "scared", "cheeks", kn={"shake": .25})

# paint cans: a can on a rope swings down the stairs into Harry's face; he tumbles to the bottom and lies there
hx_, hy_ = STEP(3); PIV = (hx_, hy_ + 1.55 + 4.13); R_ = 4.13
def swing(a0, t0, t1, n=8):
    px, py = PIV; kx, ky, kr = [], [], []
    for i in range(n + 1):
        f = i / n; a = a0 * math.cos(f * math.pi / 2); t = round(t0 + (t1 - t0) * f, 3)
        kx.append((t, round(px + R_ * math.sin(a), 3))); ky.append((t, round(py - R_ * math.cos(a), 3))); kr.append((t, round(a, 3)))
    kx.append((t1 + .4, round(px + R_ * math.sin(-a0 * .3), 3))); ky.append((t1 + .4, round(py - R_ * math.cos(-a0 * .3), 3))); kr.append((t1 + .4, round(-a0 * .3, 3)))
    return {"k": "paintCan", "p": [K(*kx, e="lin"), K(*ky, e="lin"), -4.3], "r": [0, 0, K(*kr, e="lin")]}
HPC = HA(A(hx_, 2.4, .9, 1.4, "o"), -4.0, K((0, hy_), (.9, hy_), (1.15, hy_ + .3), (1.4, LIE(1.7))), view="side", flip=True, exprs=[[0, "sneaky"], [.85, "hurt"]], arms="recoil", roll=A(0, 1.5, .9, 1.4, "i"))
J("H30", "houseNight", [HPC], [[1.0, 2.6, 4.6], [1.1, 2.4, 4.2]], [[.4, 1.8, -4.1], [1.0, 1.2, -4.1]], fov=50, o={"things": [swing(-1.2, .3, .88)], "dof": .002, "hits": [[.88, [hx_ + .05, hy_ + 1.5, -4.0], .6, "#ffffff"]]},
  sfx=[["whoosh", .45], ["clank", .88], ["thump", 1.4]], kicks=[.88, 1.4])
CU("@H30.2", "houseNight", [MV(-3.0, .2, exprs=[[0, "confused"], [.2, "yell"]], arms="flail", shake=.3)], -3.0, 1.45, .2, d=2.3, fov=40,
   o={"things": [{"k": "spider", "p": [-3.0, 1.18, .32], "r": [1.5, 0, 0], "s": .55}], "dof": .008}, sfx=[["shriek", .2]])
J("@H30.3", "houseNight", [KV(A(4.6, -3.6, 0, 1.0, "lin"), -.6, view="side", flip=True, run=1, walkRate=11, expr="determined", arms="run"),
                         HA(A(7.6, -.6, .2, 1.2, "lin"), -.3, view="side", flip=True, run=1, walkRate=10, expr="fierce", arms="run"), MV(A(8.8, .8, .25, 1.25, "lin"), -.2, view="side", flip=True, run=1, walkRate=9, expr="fierce", arms="run")],
  [[2.8, 1.2, 4.4], [-.8, 1.2, 4.4]], [[2.6, 1.0, -.5], [-1.6, 1.0, -.5]], fov=46, o={"dof": .002})
ZA, ZB = (3.5, 8.0, -4.0), (9.6, 5.6, -.8)
ZP = lambda i: A(ZA[i] + (ZB[i] - ZA[i]) * .3 - (1.45 if i == 1 else 0), ZB[i] - (1.45 if i == 1 else 0), 0, 1.5, "i")   # starts clear of the roof eave
J("@H30.4", "streetNight", [KVC(ZP(0), ZP(2), ZP(1), expr="laugh", arms="up", legs="jump")], [[6.0, 4.6, 7.0], [7.2, 4.4, 7.6]], [[5.6, 6.2, -2.8], [8.8, 5.0, -1.2]], fov=46, o=dict(BV, dof=.002), sfx=[["whoosh", .1]])

# ===================== CAUGHT, AND THE SHOVEL =====================
GRAB = lambda **k: [HA(-.5, .5, expr="smug", arms="grab", **k.get("ha", {})), KVC(.2, .7, .4, expr="scared", arms="flail", **k.get("kv", {})), MV(1.2, .4, expr="laugh", arms="hips", **k.get("mv", {}))]
JF("H31", "nextDoor", GRAB(), dirv=(.1, 0, 1), fov=42, pad=1.0, music="dread", o={"dof": .004})
JF("@H31.1", "nextDoor", GRAB(), dirv=(.25, 0, 1), fov=46, pad=1.35, elev=.4, o={"dof": .002, "label": "NEXT DOOR", "labelAt": .05})
MLR = lambda x, **k: ML(x, .1, expr="determined", hold="shovel", **k)
JF("@H31.2", "nextDoor", GRAB() + [MLR(-1.7, arms="overhead")], dirv=(.1, 0, 1), fov=44, pad=.95, o={"dof": .003})
BONK1 = [MLR(-1.6, poses=[[0, "overhead"], [.12, "chop"]], legs="ready"),
         HA(A(-.5, -.1, .14, .5, "o"), .5, K((0, 0), (.14, 0), (.5, LIE(1.7))), exprs=[[0, "smug"], [.14, "pain"]], arms="flail", roll=A(0, -1.5, .14, .5, "i")),
         KVC(.2, .7, A(.4, 0, .14, .35, "i"), expr="surprised", arms="flail"), MV(1.2, .4, expr="shock", arms="flail")]
JF("@H31.3", "nextDoor", BONK1, focus=GRAB() + [MLR(-1.7)], dirv=(.1, 0, 1), fov=44, pad=.95, o={"dof": .003, "hits": [[.14, [-.5, 1.6, .55], .9, "#ffffff"]]}, sfx=[["clank", .14]], kicks=[.14])
DOWN_H = HA(-.1, .5, LIE(1.7), expr="pain", arms="flail", roll=-1.5)
BONK2 = [MLR(A(-1.6, .4, 0, .35), poses=[[0, "hold"], [.3, "overhead"], [.45, "chop"]], legPoses=[[0, "stand"], [.2, "ready"]]), DOWN_H, KVC(-.6, 1.3, expr="surprised", arms="idle"),
         MV(A(1.2, 1.6, .47, .8, "o"), .4, K((0, 0), (.47, 0), (.8, LIE(1.96))), exprs=[[0, "shock"], [.47, "pain"]], arms="flail", roll=A(0, 1.5, .47, .8, "i"))]
JF("@H31.4", "nextDoor", BONK2, focus=GRAB() + [MLR(-1.7)], dirv=(.1, 0, 1), fov=44, pad=.95, music="glory", o={"dof": .003, "hits": [[.47, [1.2, 1.9, .45], .9, "#ffffff"]]}, sfx=[["clank", .47]], kicks=[.47])
WIN = [MLR(.4, arms="hold"), DOWN_H, KVC(-.6, 1.3, expr="happy", arms="idle", look=[1, 0]), MV(1.6, .4, LIE(1.96), expr="pain", roll=1.5, arms="flail")]
JF("@H31.5", "nextDoor", WIN, dirv=(.1, 0, 1), fov=44, pad=.95, o={"dof": .003, "label": "OLD MARLEY", "labelAt": .05})
hosts("H33", "nextDoor", "surprised", "point", "excited", "up")

# ===================== BUSTED =====================
J("H34", "nextDoor", [MV(-1.0, -.4, expr="laugh", arms="hips")], [[-.6, 1.5, 5.2], [-.7, 1.4, 4.8]], [[-1.0, 1.0, -.4], [-1.0, .9, -.4]], fov=46, music="story",
  o={"flood": A(0, 1, 0, 1.4), "dof": .004, "label": "HIS CALLING CARD", "labelAt": .2}, sfx=[["splash", .2]])
J("@H34.1", "streetNight", [], [[10, 3.0, 12], [12, 3.2, 12]], [[20, .6, -2], [24, .6, -2]], fov=46, o={"puddles": 1, "dof": .002})
COPS = [CP(1.4, 7.6, expr="serious", arms="grab"), HA(2.2, 7.8, expr="pain", arms="sad"), CP(3.4, 7.6, expr="serious", arms="grab"), MV(4.2, 7.9, expr="pain", arms="sad")]
J("@H34.2", "streetNight", COPS, [[2.8, 1.5, 2.6], [2.8, 1.5, 3.0]], [[2.8, 1.2, 8.6], [2.8, 1.2, 8.6]], fov=46, o={"siren": 1, "dof": .003}, sfx=[["horn", 0]])
JF("@H34.3", "streetNight", COPS[1:2] + COPS[3:], dirv=(0, 0, -1), fov=40, pad=1.25, o={"siren": 1, "dof": .007})

# ===================== CHRISTMAS MORNING =====================
JF("H35", "houseDay", [KV(4.6, -.8, expr="sad", arms="idle")], dirv=(0, 0, 1), fov=44, pad=2.6, ylook=.7, music="hope", o={"dof": .003, "label": "CHRISTMAS MORNING", "labelAt": .1})
J("@H35.1", "houseDay", [KT(A(1.4, 3.5, 0, 1.3, "o"), -.8, view="side", walk=1, walkRate=4, expr="cry", tears=1), KV(4.5, -.8, exprs=[[0, "sad"], [.6, "surprised"]], arms="idle", look=[-1, 0])],
  [[3.5, 1.3, 5.4], [3.7, 1.3, 5.0]], [[3.5, 1.0, -.8], [3.8, 1.0, -.8]], fov=44, o={"dof": .003})
FAMB = [KT(-.4, .3, legs="crouch", expr="cry", arms="hug", tears=1), KV(.3, .4, expr="happy", arms="hug"), PT(-1.3, -.6, expr="happy", arms="wave"), BZ(1.2, -.5, expr="smile", arms="idle"),
        AU(-.5, -.9, expr="happy"), UN(.5, -1.0, expr="laugh", arms="hips"), C1(1.6, .5, expr="excited", arms="up"), C2(-1.4, .6, expr="happy", arms="wave")]
JF("@H35.2", "houseDay", FAMB, dirv=(0, 0, 1), fov=46, pad=1.0, elev=.3, o={"dof": .003})
J("@H35.3", "streetDay", [ML(-2.4, 17.0, expr="worry", arms="idle", look=[1, 0])], [[-1.6, 1.6, 12.6], [-1.7, 1.6, 13.0]], [[-2.4, 1.5, 17.0], [-2.4, 1.5, 17.0]], fov=42, o={"dof": .006})
J("@H35.4", "streetDay", [ML(-2.4, 17.0, expr="cry", arms="hug", tears=1), SN(-1.7, 17.1, expr="cry", arms="hug"), GD(-.8, 16.8, expr="happy", arms="wave")],
  [[-1.6, 1.5, 12.0], [-1.6, 1.5, 12.4]], [[-1.7, 1.2, 17.0], [-1.7, 1.2, 17.0]], fov=42, o={"dof": .005})
hosts("H37", "houseDay", "tired", "idle", "cry", "hug", kn={"tears": 1, "shake": .2})
J("@H37.1", "houseDay", [OL(HX - .55, HZ, expr="shock", arms="flail", alpha=A(1, 0, .7, .9), y=A(0, 1.2, .3, .9, "i"), roll=A(0, 4, .3, .9, "i")),
                        KN(A(HX + .5, HX - .3, 0, .3), HZ + .15, A(0, 1.3, .3, .9, "i"), expr="cry", arms="up", tears=1, alpha=A(1, 0, .6, .85), roll=A(0, -5, .3, .9, "i"))],
  *FIT(HS(HX, HZ), (-.2, 0, 1), 40, 0, 1.25, .06, .62), fov=40, o={"vortex": A(0, 1, .1, .6), "bloom": .6}, sfx=[["riser", 0], ["whoosh", .4]])

# ===================== SPAT OUT =====================
LP, LL = FIT(HL("tired", "idle", "smug", "idle"), (0, 0, 1), 44, 0, 1.25, .05, .6)
J("H38", "lobbyH", [OL(A(0, -.62, 0, .5, "o"), A(-4.6, -1.6, 0, .5, "o"), y=A(1.6, 0, 0, .5, "i"), roll=A(4, 0, 0, .5), expr="shock", arms="flail"),
                    KN(A(0, .62, .1, .6, "o"), A(-4.6, -1.4, .1, .6, "o"), y=A(1.7, 0, .1, .6, "i"), roll=A(-4, 0, .1, .6), expr="cry", arms="up", tears=1, spill=1)],
  LP, LL, fov=44, tr="flash", music="warm", o={"vortex": A(1, 0, 0, .8)}, kicks=[.5, .6], sfx=[["whoosh", 0], ["thump", .5], ["thump", .6]])
J("@H38.1", "lobbyH", HL("tired", "point", "cry", "hug", kn={"spill": 1, "tears": 1}), [[.5, .8, .65], [.5, .8, .55]], [[.62, .6, -1.4], [.62, .6, -1.4]], fov=38, o={"dof": .008})
J("@H38.2", "lobbyH", HL("tired", "cross", "sad", "hug", kn={"spill": 1}), [[-.3, 1.55, .7], [-.32, 1.55, .6]], [[-.62, 1.45, -1.6], [-.62, 1.45, -1.6]], fov=40, o={"dof": .008})
JF("@H38.4", "lobbyH", HL("tired", "point", "smug", "hug", kn={"spill": 1}), fov=44, pad=1.3, push=-.1, ylook=.6, sfx=[["pop", .2]])

S = [s for s in S if s]
ids = ["H01", "H02", "H03", "H04", "H05", "H05B", "H06", "H08", "H10", "H11", "H13", "H14", "H15", "H16", "H17", "H18", "H19", "H20", "H21", "H22", "H24", "H25", "H26", "H27", "H29", "H30",
       "H31", "H33", "H34", "H35", "H37", "H38"]
ep = {"lead": 0.05, "tail": 0.8, "start": 0.2, "loop": True, "title": {"text": "HOME ALONE", "sub": "THE WHOLE MOVIE, EXPLAINED", "until": "H02"},
      "gaps": dict({l: 0.1 for l in ids}, H01=.3, H05B=.5, H06=.2, H08=.2, H11=.2, H16=.25, H18=.2, H22=.2, H25=.2, H27=.2, H31=.25, H33=.2, H35=.25, H37=.3), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/mr03-home.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
