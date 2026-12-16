# MR02: A Quiet Place, the whole movie. Hosts: Ollie (usher) and Kernel (popcorn bucket), in the paper-doll style.
# Lobby -> Kernel boops the poster -> they're sucked in and drop into an abandoned store on Day 89, then watch the story from hiding
# (the store aisle, the edge of the cornfield, a rock by the waterfall, a corner of the basement). Kernel yells "LET'S GO" in the basement,
# the monster hears it, and they get spat back out into the lobby.
# Staging rules (stagecheck.py): people who get hurt go DOWN in pain; nobody runs unless the line says they move; the hurt stay hurt.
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
def ST(x, z, y=0, **k): return dict({"type": "draw", "fn": "stalker2D", "p": [x, y, z], "h": 2.7, "k": k.pop("k", "st")}, **k)
LE = lambda x, z, y=0, **k: P("leeP", x, z, 1.84, y, k=k.pop("k", "le"), **k)
EV = lambda x, z, y=0, **k: P("evelynP", x, z, 1.68, y, k=k.pop("k", "ev"), **k)
EVP = lambda x, z, y=0, **k: P("evelynPreg", x, z, 1.68, y, k=k.pop("k", "evp"), **k)
RE = lambda x, z, y=0, **k: P("reganP", x, z, 1.5, y, k=k.pop("k", "re"), **k)
MA = lambda x, z, y=0, **k: P("marcusP", x, z, 1.42, y, k=k.pop("k", "ma"), **k)
BO = lambda x, z, y=0, **k: P("beauP", x, z, 1.08, y, k=k.pop("k", "bo"), **k)
OM = lambda x, z, y=0, **k: P("oldmanP", x, z, 1.76, y, k=k.pop("k", "om"), **k)
OW = lambda x, z, y=0, **k: P("oldwomanP", x, z, 1.62, y, k=k.pop("k", "ow"), **k)

# ---------- auto-framing (same as MR01) ----------
def _vals(v):
    if isinstance(v, dict) and "a" in v: return [v["a"], v["b"]]
    if isinstance(v, dict) and "k" in v: return [x[1] for x in v["k"] if isinstance(x[1], (int, float))]
    return [v]
def _wid(a):
    h = a.get("h", 1.7)
    return h * (.75 if a.get("fn") == "stalker2D" else .62 if a.get("fn") == "kernel2D" else .3)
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
def CU(at, set_, actors, x, y, z, d=1.6, dirv=(0, 0, 1), fov=38, dy=.05, drift=.15, **kw):  # close-up on a point
    dx, dz = dirv[0], dirv[2]; n = math.hypot(dx, dz) or 1; dx, dz = dx / n, dz / n
    J(at, set_, actors, [[x + dx * (d + drift), y + dy, z + dz * (d + drift)], [x + dx * d, y + dy, z + dz * d]], [[x, y, z], [x, y, z]], fov, **kw)

# ---------- the hosts, hiding and whispering in each place ----------
def HS(x, z, y=0, oe="serious", oa="idle", ke="whisper", ka="idle", sx=1, ol=None, kn=None):
    return [OL(x - .55 * sx, z, y, expr=oe, arms=oa, **(ol or {})), KN(x + .5 * sx, z + .15, y, expr=ke, arms=ka, **(kn or {}))]
SPOT = {"store": (4.1, 3.0, (0, 0, 1)), "farmDay": (-4.5, 7.4, (0, 0, -1)), "farmDusk": (-4.5, 7.4, (0, 0, -1)), "farmNight": (-4.5, 7.4, (0, 0, -1)),
        "falls": (-4.6, 3.4, (.25, 0, 1)), "basement": (1.6, 1.5, (-.2, 0, 1))}
def hosts(at, set_, oe, oa, ke, ka, ol=None, kn=None, o=None, **kw):
    x, z, dv = SPOT[set_]; sx = 1 if dv[2] >= 0 else -1
    a = HS(x, z, 0, oe, oa, ke, ka, sx, ol, kn); f = HS(x, z, 0, sx=sx)
    JF(at, set_, a, focus=f, dirv=dv, fov=40, pad=1.25, push=.06, ylook=.62, o=dict({"dof": .005}, **(o or {})), **kw)

# ===================== HOOK: the barefoot walk =====================
FAM = [(LE, 0), (BO, 1.0), (RE, 2.0), (MA, 3.0), (EV, 4.0)]
WALK1 = [f(0, A(8 + dz, 5.6 + dz, 0, 3.6, "lin"), view="side", walk=1, walkRate=4.5, expr="serious", k=f"{f('x',0)['k']}w") for f, dz in FAM]
JF("Q01", "bridgeDay", WALK1, dirv=(1, 0, .4), fov=40, elev=.3, pad=.8, push=.05, music="dread", o={"dof": .003}, sfx=[["wind", 0]])
J("@Q01.1", "bridgeDay", [f(0, A(7.4 + dz, 6.0 + dz, 0, 2.2, "lin"), view="side", walk=1, walkRate=4.5, k=f"{f('x',0)['k']}w") for f, dz in FAM],
  [[2.6, .32, 8.0], [2.6, .3, 7.4]], [[0, .25, 8.2], [0, .25, 7.6]], fov=40, o={"dof": .01})
J("@Q01.2", "bridgeDay", [LE(-.3, 5.6, expr="serious", arms="chin"), RE(.5, 6.0, expr="worry")], [[.2, 1.55, 8.6], [.2, 1.55, 8.3]], [[0, 1.4, 5.7], [0, 1.4, 5.7]], fov=38, o={"dof": .008})
J("@Q01.3", "bridgeDay", [ST(-5.2, -9, pose="listen")], [[-1.2, 1.6, -1.5], [-1.4, 1.7, -2.2]], [[-5.2, 1.9, -9], [-5.2, 2.0, -9]], fov=42, o={"dof": .004}, sfx=[["clicks", .2]])
J("@Q01.4", "bridgeDay", [ST(A(-5.2, -2.6, 0, .5, "i"), A(-9, -5, 0, .5, "i"), pose="lunge", flare=1)], [[-1.4, 1.7, -2.2], [-1.5, 1.7, -2.4]], [[-4, 1.6, -7], [-3, 1.5, -6]], fov=46,
  o={"hits": [[.45, [-2.8, 1.6, -5.2], 1.6, "#ff8aa8"]]}, sfx=[["roar", 0], ["braam", .4]], kicks=[.45])

# ===================== LOBBY =====================
HL = lambda oe, oa, ke, ka, **k: [OL(-.62, -1.6, expr=oe, arms=oa, **k.get("ol", {})), KN(.62, -1.4, expr=ke, arms=ka, **k.get("kn", {}))]
JF("Q02", "lobbyQ", HL("tired", "idle", "excited", "up"), fov=42, pad=1.2, push=.1, ylook=.6, music="warm", tr="flash", o={"dof": .004}, sfx=[["pop", .3]])
J("Q03", "lobbyQ", HL("tired", "point", "excited", "idle"), [[-.3, 1.55, .7], [-.32, 1.55, .6]], [[-.62, 1.45, -1.6], [-.62, 1.45, -1.6]], fov=40, o={"dof": .008})
J("@Q03.2", "lobbyQ", HL("tired", "point", "sneaky", "cheeks"), [[.5, .8, .7], [.5, .8, .6]], [[.62, .6, -1.4], [.62, .6, -1.4]], fov=40, o={"dof": .008})
J("Q04", "lobbyQ", HL("tired", "cross", "whisper", "cheeks"), [[.5, .8, .65], [.5, .8, .55]], [[.62, .6, -1.4], [.62, .6, -1.4]], fov=38, o={"dof": .008})
JF("Q05", "lobbyQ", HL("tired", "shrug", "smug", "hips", kn={"look": -1}), fov=42, pad=1.25, push=-.12, ylook=.62, o={"dof": .004})
J("@Q05.2", "lobbyQ", HL("serious", "chin", "whisper", "idle"), [[-.1, 1.3, .9], [-.1, 1.3, .8]], [[0, 1.1, -1.5], [0, 1.1, -1.5]], fov=42, o={"dof": .006})
J("Q05A", "lobbyQ", [OL(-.62, -1.6, expr="serious", arms="point"), KN(A(.62, .1, 0, .9), A(-1.4, -4.2, 0, .9), expr="sneaky", arms="point", walk=1)], [[1.1, 1.3, 1.4], [1.0, 1.3, 1.1]], [[0, 1.3, -3.6], [0, 1.4, -4]], fov=46)
J("Q05B", "lobbyQ", [OL(A(-.62, 0, .55, 1.3, "i"), A(-1.6, -4.9, .55, 1.3, "i"), y=A(0, 1.6, .55, 1.3, "i"), expr="shock", arms="flail", roll=A(0, 9, .55, 1.3, "i"), alpha=A(1, 0, 1.1, 1.35)),
                     KN(A(.1, 0, .3, 1.1, "i"), A(-4.2, -4.9, .3, 1.1, "i"), y=A(0, 1.7, .3, 1.1, "i"), expr="panic", arms="up", roll=A(0, -10, .3, 1.1, "i"), alpha=A(1, 0, .9, 1.15), spill=1)],
  [[0, 1.6, 1.8], [0, 1.9, -2.4]], [[0, 1.9, -4.9], [0, 1.95, -4.9]], fov=46, e="i", o={"vortex": A(0, 1, 0, .6), "speed": {"k": A(0, 1, .3, 1.2), "cx": 540, "cy": 760}, "bloom": .7}, sfx=[["sparkle", 0], ["riser", .1], ["whoosh", .5]], kicks=[.5])

# ===================== DAY 89: the store =====================
SX, SZ, _ = SPOT["store"]
DROP = [OL(SX - .55, SZ, A(4, 0, 0, .32, "i"), roll=A(1.2, 0, 0, .32), expr="shock", arms="flail"), KN(SX + .5, SZ + .15, A(5, 0, 0, .4, "i"), roll=A(-2, 0, 0, .4), expr="panic", arms="up")]
JF("Q06", "store", DROP, focus=HS(SX, SZ), dirv=(0, 0, 1), fov=44, pad=1.45, push=.05, ylook=.6, tr="flash", music="dread", kicks=[.32, .4], sfx=[["thump", .32], ["thump", .4]],
   o={"dof": .004, "label": "DAY 89", "labelAt": .1})
J("@Q06.1", "farmNight", [ST(1.2, 12.6, pose="stalk", flare=.3)], [[4.4, 1.0, 19.6], [4.0, 1.1, 19.0]], [[1.0, 2.0, 12.6], [1.0, 2.0, 12.6]], fov=44, o={"dof": .003}, sfx=[["clicks", .3]])
J("@Q06.3", "farmNight", [ST(1.2, 12.6, pose="listen", flare=.2)], [[4.2, 2.6, 18.4], [3.9, 2.6, 17.9]], [[1.4, 2.6, 12.6], [1.4, 2.6, 12.6]], fov=40, o={"dof": .003})
J("@Q06.4", "farmNight", [ST(1.2, 12.6, pose="listen", flare=A(.2, 1, 0, .4))], [[3.6, 2.9, 16.9], [3.4, 2.9, 16.4]], [[1.5, 2.9, 12.6], [1.5, 2.9, 12.6]], fov=40, o={"dof": .004}, sfx=[["clicks", 0], ["braam", .3]])
FST = [LE(-.5, 1.4, expr="serious", arms="idle"), EV(.5, 1.5, expr="worry"), MA(-1.05, 2.8, expr="worry"), RE(.05, 2.9, expr="neutral"), BO(1.05, 3.1, expr="happy")]
JF("Q07", "store", FST, dirv=(0, 0, 1), fov=44, pad=1.15, elev=.3, o={"dof": .003, "label": "THE ABBOTTS", "labelAt": .2})
SIGN = [[0, "show"], [.5, "chin"], [1.0, "point"], [1.5, "show"]]
JF("@Q07.1", "store", [LE(-.4, 2.0, expr="serious", poses=SIGN), MA(.45, 2.3, expr="worry", poses=[[0, "idle"], [.8, "show"], [1.3, "chin"]])], fov=38, pad=1.3, ylook=.68, o={"dof": .006})
J("@Q07.2", "bridgeDay", [f(0, A(9.6 + dz, 6.8 + dz, 0, 3.2, "lin"), view="side", walk=1, walkRate=4.5, k=f"{f('x',0)['k']}w") for f, dz in FAM],
  [[4.2, .55, 11.0], [4.2, .55, 10.2]], [[0, .5, 10.6], [0, .5, 9.8]], fov=42, o={"dof": .004})
J("@Q07.3", "bridgeDay", [EV(-.35, 6.0, expr="serious", arms="chin"), BO(.4, 6.2, expr="neutral")], [[.1, 1.2, 9.4], [.1, 1.2, 9.0]], [[0, 1.0, 6.0], [0, 1.0, 6.0]], fov=40, o={"dof": .006})

JF("Q08", "store", [BO(-1.3, 0, expr="happy", arms="reach")], dirv=(.4, 0, 1), fov=40, pad=1.9, ylook=.6, o={"dof": .004})
CU("@Q08.1", "store", [BO(-1.3, 0, expr="excited", arms="show", hold="toyRocket")], -1.3, .82, 0, d=1.5, dirv=(.3, 0, 1), fov=40, o={"dof": .008})
T82 = [LE(-.9, .3, legs="crouch", expr="serious", arms="show", hold="toyRocket"), BO(-.05, .45, expr="sad", arms="idle")]
JF("@Q08.2", "store", T82, dirv=(.2, 0, 1), fov=40, pad=1.3, ylook=.55, o={"dof": .005})
J("@Q08.3", "store", [LE(-.9, .3, legs="crouch", expr="serious", arms="chin"), BO(-.05, .45, expr="sad", arms="idle")], [[-.75, 1.05, 2.0], [-.75, 1.05, 1.9]], [[-.9, 1.0, .3], [-.9, 1.0, .3]], fov=38, o={"dof": .008})
JF("Q09", "store", [RE(-.6, 1.6, expr="smile", arms="show", hold="toyRocket", legs="crouch"), BO(.25, 1.8, expr="surprised", arms="reach")], dirv=(-.2, 0, 1), fov=40, pad=1.3, o={"dof": .005})
CU("@Q09.2", "store", [BO(.25, 1.8, expr="cheeky", arms="hold", hold="toyRocket", look=[1, 0])], .25, .78, 1.8, d=1.4, dirv=(.25, 0, 1), fov=40, o={"dof": .009}, sfx=[["clicks", .4]])
hosts("Q10", "store", "worry", "face", "panic", "cheeks", kn={"shake": .3})

# ===================== THE BRIDGE =====================
FB = [(LE, 0), (EV, 1.4), (MA, 2.6), (RE, 3.8), (BO, 6.0)]
B11 = [f(0, A(-3.6 + dz, -5.6 + dz, 0, 2.6, "lin"), .97 if -3.6 + dz < 4.5 else 0, view="side", walk=1, walkRate=4, expr="tired", k=f"{f('x',0)['k']}b") for f, dz in FB]
JF("Q11", "bridgeDusk", B11, dirv=(1, 0, .45), fov=42, elev=.5, pad=.72, push=.05, music="dread", o={"dof": .002})
CU("@Q11.2", "bridgeDusk", [BO(0, 3.4, expr="surprised", arms="show", hold="toyRocket")], 0, .7, 3.4, d=1.6, dirv=(.6, 0, 1), fov=40, o={"dof": .008}, sfx=[["beeps", .1]])
R12 = [LE(0, A(-3.2, 1.6, 0, 1.0, "i"), .97, view="side", flip=True, run=1, walkRate=11, expr="horror", arms="run"), ST(A(-7.5, -1.8, .35, .9, "i"), 3.0, pose="lunge", flare=1)]
JF("Q12", "bridgeDusk", R12 + [BO(0, 3.4, expr="scared", arms="show", hold="toyRocket", alpha=A(1, 0, .85, .9))], focus=[R12[0], BO(0, 3.4)], dirv=(1, 0, .1), fov=48, pad=1.05, elev=.4,
  tr="flash", o={"hits": [[.88, [-.3, 1.0, 3.2], 2.2, "#ffffff"]]}, sfx=[["beeps", 0], ["roar", .4], ["smash", .88]], kicks=[.88])
JF("@Q12.1", "bridgeDusk", [LE(0, 1.4, .97, view="side", flip=True, legs="kneel", arms="reach", expr="sad", tears=1)], dirv=(1, 0, .25), fov=40, pad=1.6, elev=.2, o={"gray": .35, "dof": .006})

# ===================== A YEAR LATER: the farm =====================
J("Q13", "farmDay", [], [[30, 18, 44], [24, 15, 40]], [[0, 3, -6], [0, 3, -8]], fov=48, music="legend", o={"label": "A YEAR LATER", "labelAt": .2}, sfx=[["wind", 0]])
J("@Q13.1", "farmDay", [], [[-20, 26, 30], [-14, 24, 30]], [[0, 2, -8], [2, 2, -10]], fov=46)
J("@Q13.2", "farmDay", [], [[1.0, .5, 4.0], [.8, .6, 1.0]], [[0, .1, 9], [0, .1, 6]], fov=44, o={"dof": .006})
J("@Q13.3", "basement", [], [[-2.6, 2.4, 5.6], [-2.2, 2.2, 5.0]], [[1.2, 1.2, -2], [1.2, 1.2, -2]], fov=50, o={"label": "SOUNDPROOF", "labelAt": .1})
J("@Q13.4", "farmDusk", [], [[6, 2.0, 10], [5, 2.2, 8]], [[0, 2.8, -2], [0, 2.9, -3]], fov=46, o={"red": A(0, 1, 0, .4)}, sfx=[["clank", .3]])
J("@Q13.5", "farmDusk", [], [[.6, 2.6, -.2], [.35, 2.68, -1.0]], [[0, 2.7, -2.0], [0, 2.7, -2.0]], fov=40, o={"red": 1, "dof": .01}, sfx=[["braam", .3]])

JF("Q14", "farmDay", [EVP(1.5, -6.3, .62, expr="smile", arms="hold")], dirv=(.2, 0, 1), fov=40, pad=2.0, ylook=.55, o={"dof": .004})
CU("@Q14.1", "farmDay", [EVP(1.5, -6.3, .62, expr="smile", arms="hold")], 1.5, 1.45, -6.3, d=2.3, dirv=(.25, 0, 1), fov=40, o={"dof": .007, "label": "PREGNANT", "labelAt": .2})
JF("@Q14.2", "farmDay", [LE(.75, -6.1, .62, expr="worry", arms="cross"), EVP(1.9, -6.3, .62, expr="worry", arms="hold")], dirv=(.15, 0, 1), fov=42, pad=1.25, o={"dof": .005})
CU("@Q14.3", "farmDay", [EVP(1.5, -6.3, .62, expr="worry", arms="hold")], 1.5, 2.05, -6.3, d=1.3, dirv=(.25, 0, 1), fov=38, o={"dof": .009}, sfx=[["heartbeat", 0]])
hosts("Q15", "farmDay", "serious", "chin", "shock", "up")

# ===================== REGAN, MARCUS, THE WATERFALL =====================
JF("Q16", "farmDusk", [RE(-13, -8.6, expr="sad", arms="hold", look=[0, -1])], dirv=(.3, 0, 1), fov=42, pad=1.8, ylook=.6, o={"dof": .004})
CU("@Q16.1", "farmDusk", [RE(-13, -8.6, expr="cry", arms="hold", tears=1)], -13, 1.3, -8.6, d=1.3, dirv=(.3, 0, 1), fov=38, o={"dof": .009})
JF("@Q16.2", "basement", [LE(.8, -2.5, expr="think", arms="hold")], dirv=(-.15, 0, 1), fov=42, pad=1.7, ylook=.6, o={"dof": .004}, sfx=[["clank", .4]])
CU("@Q16.3", "basement", [LE(.8, -2.5, expr="determined", arms="show")], .8, 1.5, -2.5, d=1.3, dirv=(-.15, 0, 1), fov=38, o={"dof": .009})
CU("@Q16.4", "farmDusk", [RE(-13, -8.6, expr="sad", arms="idle")], -13, 1.3, -8.6, d=1.2, dirv=(-.5, 0, 1), fov=36, o={"dof": .01})

JF("Q17", "falls", [LE(-.6, 3.0, expr="neutral"), MA(.45, 3.2, expr="scared", arms="hold")], dirv=(.1, 0, 1), fov=44, pad=1.25, music="hope", o={"dof": .002})
J("@Q17.1", "falls", [LE(-.6, 3.0), MA(.45, 3.2, expr="worry")], [[5, 1.6, 18], [3.6, 1.8, 16]], [[0, 5, -9], [0, 5.5, -9]], fov=46, o={"label": "THE WATERFALL", "labelAt": .1}, sfx=[["waves", 0]])
JF("@Q17.3", "falls", [LE(-.6, 3.0, expr="smile", arms="show"), MA(.45, 3.2, expr="surprised", arms="idle")], dirv=(.2, 0, 1), fov=42, pad=1.2, o={"dof": .004})
JF("@Q17.4", "falls", [LE(-.6, 3.0, expr="shout", arms="up"), MA(.45, 3.2, expr="shout", arms="up")], dirv=(.2, 0, 1), fov=42, pad=1.15, o={"dof": .004})
hosts("Q18", "falls", "smile", "point", "excited", "up")

# ===================== THE OLD MAN =====================
W19 = [OW(-14.9, -14.4, y=-.78, roll=1.5, expr="closed", shadow=False), OM(-14.0, -14.0, expr="sad", arms="sad", tears=1)]
JF("Q19", "bridgeDay", W19, dirv=(.3, 0, 1), fov=44, pad=1.3, elev=.4, music="dread", o={"dof": .004})
JF("@Q19.1", "bridgeDay", W19 + [LE(-11.6, -11.4, expr="serious"), MA(-10.8, -11.1, expr="scared")], dirv=(1, 0, -.55), fov=46, pad=1.05, elev=.3, o={"dof": .002})
CU("@Q19.2", "bridgeDay", [OM(-14.0, -14.0, expr="shock", arms="sad")], -14.0, 1.55, -14.0, d=1.5, dirv=(.6, 0, 1), fov=38, o={"dof": .009})

CU("@Q19.3", "bridgeDay", [OM(-14.0, -14.0, expr="yell", arms="flail", shake=.4)], -14.0, 1.5, -14.0, d=1.9, dirv=(.6, 0, 1), fov=40, o={"dof": .007}, sfx=[["shriek", 0]])
JF("@Q19.4", "bridgeDay", [OM(-14.0, -14.0, expr="yell", arms="flail", alpha=A(1, 0, .45, .5)), ST(A(-18, -14.8, 0, .45, "i"), -14.6, pose="lunge", flare=1), LE(-11.6, -11.4, expr="horror", arms="hug"), MA(-11.0, -11.1, expr="scared", arms="face")],
  focus=W19 + [LE(-11.6, -11.4), MA(-10.8, -11.1)], dirv=(1, 0, -.55), fov=48, pad=1.05, elev=.3, tr="flash", o={"hits": [[.46, [-14.0, 1.4, -14.2], 2.4, "#ffffff"]]}, sfx=[["roar", 0], ["smash", .46]], kicks=[.46])
# ===================== LABOR, THE NAIL =====================
JF("Q20", "farmDay", [EVP(1.5, -6.3, .62, expr="pain", arms="clutch", legs="crouch", shake=.15)], dirv=(.2, 0, 1), fov=40, pad=1.5, o={"dof": .004, "label": "LABOR", "labelAt": .3})
STEP = lambda i: (1.2 - i * .36, .34 + i * .32)
z7, y7 = STEP(6); z3, y3 = STEP(3)
J("@Q20.2", "basement", [EVP(-4.15, A(z7, z3, 0, 1.0, "lin"), A(y7, y3, 0, 1.0, "lin"), view="side", walk=1, walkRate=4, expr="pain", arms="clutch")], [[-.8, 2.0, 4.0], [-1.0, 1.9, 3.6]], [[-4.1, 2.3, -.2], [-4.1, 2.1, .1]], fov=50, o={"dof": .002})
CU("@Q20.3", "basement", [EVP(-4.15, z3, y3 - .35, legs="sit", expr="pain", arms="clutch", shake=.3)], -4.15, y3 + .45, z3, d=2.4, dirv=(.8, 0, 1), fov=42, o={"dof": .006, "hits": [[.1, [-4.0, y3 - .2, z3 + .25], .6, "#ffffff"]]}, sfx=[["crack", .1]], kicks=[.1])
hosts("Q21", "basement", "worry", "face", "cry", "cheeks", ol={"shake": .1})
CU("Q22", "basement", [EVP(-4.15, z3, y3 - .35, legs="sit", expr="scared", arms="reach")], -4.15, y3 + .4, z3, d=2.6, dirv=(.8, 0, 1), fov=44, o={"dof": .005, "hits": [[.6, [-3.4, .1, 1.7], .9, "#ffffff"]]}, sfx=[["smash", .6]], kicks=[.6])
J("@Q22.1", "farmDusk", [ST(.6, -3.6, pose="listen", flip=True)], [[-3.0, 1.3, 3.6], [-2.7, 1.35, 3.1]], [[.4, 1.6, -3.6], [.4, 1.6, -3.6]], fov=44, music="dread", o={"dof": .004}, sfx=[["clicks", .1]])
CU("@Q22.2", "basement", [EVP(-4.15, z3, y3 - .35, legs="sit", expr="scared", arms="reach")], -4.15, y3 + .45, z3, d=1.4, dirv=(.8, 0, 1), fov=38, o={"dof": .009})
J("@Q22.3", "farmDusk", [], [[6, 2.0, 10], [5, 2.2, 8]], [[0, 2.8, -2], [0, 2.9, -3]], fov=46, o={"red": A(0, 1, .1, .3)}, sfx=[["clank", .1]])

# ===================== FIREWORKS =====================
L23 = [LE(-.5, 23.2, expr="shock", arms="idle"), MA(.55, 23.4, expr="scared", arms="idle")]
JF("Q23", "farmDusk", L23, dirv=(0, 0, 1), fov=42, pad=1.5, elev=.4, ylook=.6, o={"red": 1})
JF("@Q23.1", "farmDusk", [MA(.2, 28.2, expr="determined", legs="crouch", arms="show", hold="flare")], dirv=(.3, 0, 1), fov=40, pad=1.9, o={"red": 1, "dof": .004}, sfx=[["crack", .3]])
J("@Q23.3", "farmDusk", [MA(.2, 28.2, expr="surprised", arms="idle", look=[0, 1]), ST(A(4.5, 2.2, 0, 1.8, "lin"), 16, pose="stalk", walk=1, walkRate=5)], [[-1.6, 1.3, 33.5], [-1.8, 1.4, 33.8]], [[1, 5.5, 18], [1, 6.5, 18]], fov=54,
  o={"red": 1, "works": [[0, -3, 13, 16], [.45, 6, 15, 14], [.9, -8, 12, 12]]}, sfx=[["firework", 0], ["firework", .45], ["clicks", 1.0]])

# ===================== THE BATHTUB =====================
TUB = lambda ex, ar, **k: EVP(.2, -1.3, .2, legs="sit", expr=ex, arms=ar, **k)
JF("Q24", "bath", [TUB("silent", "clutch", shake=.15)], dirv=(.2, 0, 1), fov=42, pad=1.9, ylook=.4, o={"red": 1, "dof": .004})
J("@Q24.1", "bath", [TUB("silent", "clutch", shake=.15), ST(-2.05, -1.5, h=2.35, pose="listen")], [[.9, 1.5, 5.4], [.8, 1.5, 5.1]], [[-.85, 1.25, -1.3], [-.85, 1.25, -1.3]], fov=50, o={"red": 1, "dof": .003}, sfx=[["clicks", .2]])
CU("@Q24.2", "bath", [TUB("silent", "clutch", shake=.2)], .2, 1.25, -1.3, d=1.35, fov=38, o={"red": 1, "dof": .01}, sfx=[["heartbeat", 0]])
hosts("Q25", "farmNight", "serious", "idle", "cry", "hug", o={"red": 1})

# ===================== THE SILO =====================
J("Q26", "farmNight", [RE(15.4, -12.4, 13.75, expr="determined", arms="idle"), MA(16.4, -12.2, 13.7, expr="scared", arms="idle")], [[6, 4, 6], [7, 5, 4]], [[16, 11, -13], [16, 12, -13]], fov=46,
  music="dread", o={"red": 1, "fire": 1, "label": "THE SILO", "labelAt": .2})
J("@Q26.2", "siloIn", [MA(.3, -.3, A(9, .1, 0, .7, "i"), expr="shock", arms="flail", roll=A(.8, 0, 0, .7))], [[0, 1.4, 2.6], [0, 1.3, 2.4]], [[0, 2.4, -.4], [0, 1.2, -.4]], fov=58, e="o",
  o={"hatch": A(0, 1, 0, .8, "i")}, sfx=[["clank", 0], ["thump", .7]], kicks=[.7])
J("@Q26.3", "siloIn", [MA(.3, -.3, A(0, -.75, 0, 1.4), expr="horror", arms="up", shake=.2)], [[0, 1.0, 2.4], [0, .9, 2.2]], [[.3, .6, -.3], [.3, .4, -.3]], fov=50, o={"hatch": 1, "flow": 1, "dof": .004})
PULL = [RE(-.5, -.5, .05, legs="crouch", expr="strain", arms="grab"), MA(.3, -.3, A(-.75, -.05, 0, 1.3), expr="strain", arms="reach")]
J("Q27", "siloIn", PULL, [[0, 1.3, 2.4], [0, 1.25, 2.3]], [[-.1, .7, -.4], [-.1, .7, -.4]], fov=52, o={"hatch": 1, "dof": .004})
J("@Q27.1", "siloIn", [RE(-1.1, .5, .05, legs="crouch", expr="scared", arms="hug"), MA(-.4, .7, .05, legs="crouch", expr="scared", arms="face"), ST(.5, -1.5, A(6, 0, 0, .5, "i"), pose="crouch")],
  [[.6, 1.3, 2.9], [.55, 1.3, 2.8]], [[-.1, 1.4, -1.0], [-.1, 1.3, -1.0]], fov=60, o={"hatch": 1}, sfx=[["smash", .45], ["roar", .6]], kicks=[.48])
CU("@Q27.2", "siloIn", [RE(-.7, -.6, .05, legs="crouch", expr="confused", arms="idle")], -.7, 1.0, -.6, d=1.1, dirv=(-.2, 0, 1), fov=38, o={"hatch": 1, "dof": .01, "hits": [[.2, [-.55, 1.12, -.55], .5, "#ff8ad8"], [.8, [-.55, 1.12, -.55], .7, "#ff8ad8"]]}, sfx=[["screech", 0]])
J("@Q27.3", "siloIn", [ST(.5, -1.5, A(0, 7, 1.0, 1.6, "i"), pose="pain", flare=1), RE(-1.1, .5, .05, legs="crouch", expr="surprised", arms="idle")], [[.6, 1.3, 2.9], [.6, 1.5, 2.8]], [[-.1, 1.6, -1.0], [0, 2.6, -1.0]], fov=60,
  o={"hatch": 1, "hits": [[.1, [-.95, 1.1, .55], .8, "#ff8ad8"]]}, sfx=[["screech", 0], ["roar", .3]])
hosts("Q28", "farmNight", "surprised", "idle", "shock", "point", o={"red": 1})

# ===================== THE TRUCK, LEE =====================
def TK(lx, lz): c, s_ = math.cos(-.5), math.sin(-.5); return round(7 + lx * c + lz * s_, 2), round(20 - lx * s_ + lz * c, 2)
rx_, rz_ = TK(-.45, -1.2); mx_, mz_ = TK(.45, -1.3)
KIDS = lambda ex, ar, mex=None, mar=None, **k: [RE(rx_, rz_, 1.0, legs="crouch", expr=ex, arms=ar, **k), MA(mx_, mz_, 1.0, legs="crouch", expr=mex or ex, arms=mar or ar, **k)]
JF("Q29", "farmNight", KIDS("scared", "hug", "scared", "face"), dirv=(.878, 0, .479), fov=42, pad=2.6, elev=1.0, o={"red": 1, "dof": .004})
FT = [LE(3.6, 17.2, view="side", hold="axe", expr="battlecry", legs="lunge", poses=[[0, "guard"], [.25, "overhead"], [.55, "chop"], [.95, "overhead"], [1.2, "chop"]]),
      ST(A(6.3, 5.4, 0, 1.4), 16.6, pose="lunge", flip=True, flare=1)]
J("@Q29.1", "farmNight", FT, [[4.6, 1.8, 24.8], [4.7, 1.8, 24.4]], [[4.8, 1.4, 17], [4.8, 1.4, 17]], fov=50, music="battle",
  o={"red": 1, "hits": [[.6, [4.6, 1.6, 16.9], 1.2, "#ffffff"], [1.25, [4.4, 1.5, 16.9], 1.4, "#ffffff"]]}, sfx=[["clash", .6], ["roar", .9], ["hit", 1.25]], kicks=[.6, 1.25])
HURT = lambda ex, ar, **k: LE(3.4, 17.2, view="side", legs="kneel", expr=ex, arms=ar, **k)
JF("@Q29.2", "farmNight", [HURT("pain", "clutch", shake=.15)], dirv=(.3, 0, 1), fov=40, pad=1.7, elev=.1, o={"red": 1, "dof": .004})
CU("Q30", "farmNight", [LE(3.4, 17.2, legs="squat", expr="sad", tears=1, poses=[[0, "idle"], [.6, "chin"], [1.3, "hug"], [2.2, "point"], [3.0, "hug"]])], 3.4, 1.15, 17.2, d=2.1, dirv=(.25, 0, 1), fov=38, music="sorrow", o={"red": 1, "dof": .008})
JF("@Q30.2", "farmNight", KIDS("cry", "idle", "cry", "idle", tears=1), dirv=(.878, 0, .479), fov=40, pad=1.25, elev=.3, o={"red": 1, "dof": .007})
CU("@Q30.3", "farmNight", [LE(3.4, 17.2, legs="squat", expr="sad", arms="hug", tears=1)], 3.4, 1.15, 17.2, d=1.8, dirv=(.25, 0, 1), fov=36, o={"red": 1, "dof": .009})
CU("Q31", "farmNight", [LE(3.4, 17.2, legs="squat", expr="hurt", arms="flail", shake=.25)], 3.4, 1.1, 17.2, d=2.6, dirv=(.25, 0, 1), fov=42, o={"red": 1, "dof": .006}, sfx=[["shriek", 0]])
J("@Q31.1", "farmNight", [HURT("yell", "up"), ST(A(6.8, 4.6, .2, .9, "i"), 15.8, pose="lunge", flip=True, flare=1)], [[3.6, 1.9, 23], [3.6, 1.9, 22.6]], [[4.6, 1.4, 16.6], [4.4, 1.4, 16.6]], fov=46,
  tr="flash", o={"red": 1, "hits": [[.9, [3.6, 1.2, 17.1], 2.6, "#ffffff"]]}, sfx=[["roar", .2], ["smash", .9]], kicks=[.9])
JF("@Q31.2", "farmNight", KIDS("horror", "face", "horror", "face"), dirv=(.878, 0, .479), fov=40, pad=1.25, elev=.3, o={"red": 1, "gray": .3, "dof": .007})
hosts("Q32", "farmNight", "sad", "idle", "cry", "hug", o={"red": 1})

# ===================== THE WORKSHOP: she figures it out =====================
JF("Q33", "basement", [RE(-1.6, -1.2, expr="sad", arms="idle")], dirv=(.3, 0, 1), fov=44, pad=2.0, ylook=.6, music="hope", o={"dof": .004})
J("@Q33.1", "basement", [RE(-.6, -2.2, expr="sad", arms="hold")], [[.1, 1.7, .2], [0, 1.7, 0]], [[-.5, 1.2, -3.0], [-.5, 1.2, -3.0]], fov=42, o={"dof": .003})
J("@Q33.2", "basement", [RE(-.6, -2.2, expr="sad", arms="show")], [[.3, 1.7, .2], [.25, 1.65, -.2]], [[-.5, 1.1, -3.1], [-.5, 1.1, -3.1]], fov=40, o={"dof": .002, "label": "EVERY HEARING AID", "labelAt": .1})
CU("@Q33.3", "basement", [RE(-.6, -2.2, exprs=[[0, "think"], [.8, "surprised"]], arms="hold")], -.6, 1.22, -2.2, d=1.2, dirv=(-.1, 0, 1), fov=38, o={"dof": .01}, sfx=[["sparkle", .8]])

MIC = [RE(1.7, -2.4, expr="determined", arms="reach"), EV(-1.0, -1.4, expr="scared", arms="hold", hold="baby"), MA(-.1, -1.0, expr="scared", arms="face")]
JF("Q34", "basement", MIC, dirv=(.3, 0, 1), fov=46, pad=1.15, elev=.3, music="battle", o={"dof": .003})
JF("@Q34.2", "basement", [ST(-3.3, 2.0, pose="pain", flare=1)], dirv=(.8, 0, 1), fov=46, pad=1.0, ylook=.5,
  o={"screech": 1, "red": .6}, sfx=[["screech", 0], ["roar", .3]])
CU("@Q34.3", "basement", [ST(-3.3, 2.0, pose="pain", crack=A(0, 1, 0, .8), flare=1)], -3.1, 1.6, 2.0, d=3.4, dirv=(.8, 0, 1), fov=42, o={"screech": 1, "red": .6, "dof": .006}, sfx=[["screech", 0], ["crack", .5]])
BLAST = [EV(-.3, 2.6, view="side", flip=True, expr="fierce", arms="twohand", hold="shotgun"), ST(-3.3, 2.0, A(0, -.6, .35, .8, "i"), pose="pain", crack=1, roll=A(0, 1.3, .3, .8, "i"))]
J("Q35", "basement", BLAST, [[-1.6, 1.6, 9.2], [-1.7, 1.6, 8.8]], [[-1.75, 1.3, 2.3], [-1.75, 1.3, 2.3]], fov=50, o={"screech": .4, "red": .6, "hits": [[.3, [-1.0, 1.4, 2.6], 1.2, "#ffd890"], [.36, [-3.1, 1.6, 2.0], 1.8, "#ffffff"]]},
  sfx=[["gunshot", .3], ["roar", .4]], kicks=[.3])
J("Q36", "farmNight", [ST(-.4, A(20, 15, 0, 2.2, "lin"), pose="stalk", walk=1, walkRate=5, k="sta"), ST(2.6, A(25, 20.5, 0, 2.2, "lin"), pose="stalk", walk=1, walkRate=5, ph=1.3, k="stb")],
  [[1.2, 1.6, 6.4], [1.1, 1.6, 6.8]], [[1, 2.4, 20], [1, 2.4, 18]], fov=48, o={"red": 1}, sfx=[["clicks", .2]])
LOOK = [EV(-.6, .4, expr="determined", arms="hold", hold="shotgun"), RE(.5, .55, expr="determined", arms="idle")]
JF("@Q36.2", "basement", LOOK, dirv=(.1, 0, 1), fov=40, pad=1.3, ylook=.7, o={"dof": .006, "red": .6})
CU("@Q36.3", "basement", [EV(-.6, .4, expr="determined", poses=[[0, "hold"], [.3, "twohand"], [.6, "hold"]], hold="shotgun")], -.6, 1.35, .4, d=1.6, fov=38, o={"dof": .009, "red": .6}, sfx=[["pump", .35]], kicks=[.4])
J("@Q36.4", "basement", LOOK, [[0, 1.6, 4.6], [0, 1.7, 6.0]], [[0, 1.3, 0], [0, 1.4, 0]], fov=46, o={"red": .6, "label": "THE END", "labelAt": .1}, sfx=[["braam", 0]])

# ===================== LET'S GO -> spat out =====================
hosts("Q37", "basement", "horror", "flail", "excited", "up", kn={"shake": .2}, o={"red": .6}, sfx=[["pop", 0]])
J("Q38", "basement", [ST(-3.4, 1.4, pose="listen", flare=A(.2, 1, 0, .3), flip=True)], [[-.4, 1.8, 7.4], [-.6, 1.8, 6.9]], [[-3.1, 1.6, 1.4], [-3.1, 1.6, 1.4]], fov=46, o={"red": .6}, sfx=[["clicks", 0]])
LP, LL = FIT(HL("tired", "idle", "smug", "idle"), (0, 0, 1), 44, 0, 1.25, .05, .6)
J("@Q38.1", "lobbyQ", [OL(A(0, -.62, 0, .5, "o"), A(-4.6, -1.6, 0, .5, "o"), y=A(1.6, 0, 0, .5, "i"), roll=A(4, 0, 0, .5), expr="shock", arms="flail"),
                       KN(A(0, .62, .1, .6, "o"), A(-4.6, -1.4, .1, .6, "o"), y=A(1.7, 0, .1, .6, "i"), roll=A(-4, 0, .1, .6), expr="shock", arms="up")],
  LP, LL, fov=44, tr="flash", music="warm", o={"vortex": A(1, 0, 0, .8)}, kicks=[.5, .6], sfx=[["whoosh", 0], ["thump", .5], ["thump", .6]])
J("Q39", "lobbyQ", HL("tired", "cross", "whisper", "fists"), [[.5, .8, .65], [.5, .8, .55]], [[.62, .6, -1.4], [.62, .6, -1.4]], fov=38, o={"dof": .008})
JF("Q40", "lobbyQ", HL("tired", "point", "smug", "hug", kn={"spill": 1}), fov=44, pad=1.3, push=-.1, ylook=.6, sfx=[["pop", .2]])

S = [s for s in S if s]
ids = ["Q%02d" % i for i in range(1, 41)] + ["Q05A", "Q05B"]
ep = {"lead": 0.05, "tail": 0.8, "start": 0.2, "loop": True, "title": {"text": "A QUIET PLACE", "sub": "THE WHOLE MOVIE, EXPLAINED", "until": "Q02"},
      "gaps": dict({l: 0.1 for l in ids}, Q01=.3, Q05B=.5, Q06=.2, Q12=.35, Q13=.2, Q19=.25, Q22=.2, Q31=.35, Q32=.25, Q35=.2, Q36=.3, Q38=.2), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/mr02-quiet.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
