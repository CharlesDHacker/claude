# MR01: The Maze Runner, the whole movie. Hosts: Ollie (usher) and Kernel (popcorn bucket), in the paper-doll style.
# They start in a cinema lobby, Kernel boops the poster, they're sucked in, drop onto the top of the Glade's wall and watch the story from inside it,
# then get spat back out into the lobby for the last lines.
import json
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
def GR(x, z, y=0, h=2.6, **k): return dict({"type": "draw", "fn": "griever2D", "p": [x, y, z], "h": h, "k": k.pop("k", "gr")}, **k)
TH = lambda x, z, **k: P("thomasP", x, z, 1.76, k=k.pop("k", "th"), **k)
TE = lambda x, z, **k: P("teresaP", x, z, 1.68, k=k.pop("k", "te"), **k)
GA = lambda x, z, **k: P("gallyP", x, z, 1.82, k=k.pop("k", "ga"), **k)
CH = lambda x, z, **k: P("chuckP", x, z, 1.38, k=k.pop("k", "ch"), **k)
AL = lambda x, z, **k: P("albyP", x, z, 1.82, k=k.pop("k", "al"), **k)
MI = lambda x, z, **k: P("minhoP", x, z, 1.78, k=k.pop("k", "mi"), **k)
BE = lambda x, z, **k: P("benP", x, z, 1.76, k=k.pop("k", "be"), **k)
SC = lambda x, z, y=0, **k: P("scientistP", x, z, 1.66, y, k=k.pop("k", "sc"), **k)
SO = lambda x, z, i=0, **k: P("soldierP", x, z, 1.84, k=f"so{i}", **k)
G = lambda i, x, z, **k: P(f"glader{i}P", x, z, [1.74, 1.7, 1.72, 1.8, 1.66, 1.82][i - 1], k=k.pop("k", f"g{i}"), ph=i * 1.3, **k)


# ---------- auto-framing: put the camera at the distance that fits the focus actors in a 9:16 frame ----------
import math
def _vals(v):
    if isinstance(v, dict) and "a" in v: return [v["a"], v["b"]]
    if isinstance(v, dict) and "k" in v: return [x[1] for x in v["k"] if isinstance(x[1], (int, float))]
    return [v]
def _wid(a):
    h = a.get("h", 1.7)
    return h * (1.0 if a.get("fn") == "griever2D" else .62 if a.get("fn") == "kernel2D" else .3)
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
    P = lambda k: [round(cx + dx * d * k, 3), round(cy + elev, 3), round(cz + dz * d * k, 3)]
    return [P(1 + push), P(1)], [[round(cx, 3), round(cy, 3), round(cz, 3)]] * 2
def JF(at, set_, actors, focus=None, dirv=(0, 0, 1), fov=42, elev=0.0, pad=1.15, push=.07, ylook=.55, **kw):
    p, l = FIT(focus if focus is not None else actors, dirv, fov, elev, pad, push, ylook); J(at, set_, actors, p, l, fov, **kw)
def crowd2(cx, cz, n=6, dirv=(0, 0, 1), r=2.4, spread=3.0, expr="neutral", arms="idle", seed=0, **k):
    dx, dz = dirv[0], dirv[2]; m = math.hypot(dx, dz) or 1; dx, dz = dx / m, dz / m; rx, rz = dz, -dx; out = []
    for j in range(n):
        i = (j + seed) % 6 + 1; sdv = ((j / max(1, n - 1)) - .5) * 2 * spread; dep = r + (j % 2) * 1.1
        out.append(G(i, round(cx - dx * dep + rx * sdv, 2), round(cz - dz * dep + rz * sdv, 2), expr=expr, arms=arms, k=f"g{i}c{seed}", **k))
    return out

# ---------- hosts on the Glade's south wall (top at y 24, wall centre z 32); they stand left of the door gap ----------
WY, WZ = 24.0, 31.4
def HOSTS_WALL(oe="tired", oa="idle", ke="smug", ka="idle", **k):
    a, b = OL(-8.55, WZ, WY, expr=oe, arms=oa, shadow=False), KN(-7.5, WZ - .1, WY, expr=ke, arms=ka, shadow=False)
    for d, ov in ((a, k.get("ol", {})), (b, k.get("kn", {}))):
        ov = dict(ov)
        if "y" in ov: d["p"][1] = ov.pop("y")
        d.update(ov)
    return [a, b]
WALLCAM = dict(p=[[-7.9, 25.0, 28.6], [-7.95, 25.0, 29.0]], l=[[-8.0, 24.9, WZ], [-8.0, 24.9, WZ]], fov=40)
def wall(at, setn, oe, oa, ke, ka, **kw):
    J(at, setn, HOSTS_WALL(oe, oa, ke, ka), WALLCAM["p"], WALLCAM["l"], fov=40, o=dict({"dof": .006}, **kw.pop("o", {})), **kw)

# the Glade crowd: varied gladers around a point
def crowd(cx, cz, n=6, r=2.6, expr="neutral", arms="idle", seed=0, face=None):
    out = []
    for j in range(n):
        i = (j + seed) % 6 + 1; import math; a = (j / n) * math.pi * 1.6 + .9 + seed * .4
        out.append(G(i, cx + math.cos(a) * r, cz + math.sin(a) * r * .55 - .4, expr=expr, arms=arms, k=f"g{i}c{seed}"))
    return out

# ===================== HOOK: the cage =====================
JF("M01", "box", [TH(0, -.3, legs="crouch", arms="guard", expr="scared", shake=.2)], dirv=(.5, 0, 1), fov=44, elev=.15, pad=1.35, music="dread", o={"rise": 1.8, "dof": .004}, sfx=[["riser", 0], ["clank", .4]])
J("@M01.3", "box", [TH(0, -.3, legs="crouch", arms="face", expr="confused")], [[.55, 1.1, 1.7], [.5, 1.1, 1.5]], [[0, .95, -.3], [0, .95, -.3]], fov=38, o={"rise": 1.8, "dof": .008})

# ===================== LOBBY =====================
HL = lambda oe, oa, ke, ka, **k: [OL(-.62, -1.6, expr=oe, arms=oa, **k.get("ol", {})), KN(.62, -1.4, expr=ke, arms=ka, **k.get("kn", {}))]
JF("M02", "lobby", HL("tired", "idle", "excited", "up"), fov=42, pad=1.2, push=.1, ylook=.6, music="warm", tr="flash", o={"dof": .004}, sfx=[["pop", .3]])
J("M03", "lobby", HL("tired", "cross", "excited", "idle"), [[-.3, 1.55, .7], [-.32, 1.55, .6]], [[-.62, 1.45, -1.6], [-.62, 1.45, -1.6]], fov=40, o={"dof": .008})
J("M04", "lobby", HL("tired", "cross", "sneaky", "cheeks"), [[.5, .8, .7], [.5, .8, .6]], [[.62, .6, -1.4], [.62, .6, -1.4]], fov=40, o={"dof": .008})
JF("M05", "lobby", HL("tired", "shrug", "smug", "hips", kn={"look": -1}), fov=42, pad=1.25, push=-.12, ylook=.62, o={"dof": .004})
J("M05A", "lobby", [OL(-.62, -1.6, expr="serious", arms="point"), KN(A(.62, .1, 0, .9), A(-1.4, -4.2, 0, .9), expr="sneaky", arms="point", walk=1)], [[1.1, 1.3, 1.4], [1.0, 1.3, 1.1]], [[0, 1.3, -3.6], [0, 1.4, -4]], fov=46)
J("M05B", "lobby", [OL(A(-.62, 0, .55, 1.3, "i"), A(-1.6, -4.9, .55, 1.3, "i"), y=A(0, 1.6, .55, 1.3, "i"), expr="shock", arms="flail", roll=A(0, 9, .55, 1.3, "i"), alpha=A(1, 0, 1.1, 1.35)),
                    KN(A(.1, 0, .3, 1.1, "i"), A(-4.2, -4.9, .3, 1.1, "i"), y=A(0, 1.7, .3, 1.1, "i"), expr="panic", arms="up", roll=A(0, -10, .3, 1.1, "i"), alpha=A(1, 0, .9, 1.15), spill=1)],
  [[0, 1.6, 1.8], [0, 1.9, -2.4]], [[0, 1.9, -4.9], [0, 1.95, -4.9]], fov=46, e="i", o={"vortex": A(0, 1, 0, .6), "speed": {"k": A(0, 1, .3, 1.2), "cx": 540, "cy": 760}, "bloom": .7}, sfx=[["sparkle", 0], ["riser", .1], ["whoosh", .5]], kicks=[.5])

# ===================== THE GLADE: they drop onto the wall; the cage arrives =====================
WALLF = HOSTS_WALL("tired", "idle", "smug", "idle")
def wall(at, setn, oe, oa, ke, ka, **kw):
    JF(at, setn, HOSTS_WALL(oe, oa, ke, ka), focus=WALLF, dirv=(.25, 0, -1), fov=40, pad=1.25, push=.06, ylook=.62, o=dict({"dof": .005}, **kw.pop("o", {})), **kw)
wp, wl = FIT(WALLF, (.25, 0, -1), 44, 0, 1.4, .1, .62)
J("M06", "gladeDay", HOSTS_WALL("shock", "flail", "panic", "up", ol={"y": A(34, WY, 0, .55, "i"), "roll": A(1.2, 0, 0, .55)}, kn={"y": A(36, WY, 0, .7, "i"), "roll": A(-2, 0, 0, .7)}),
  wp, [[wl[0][0], wl[0][1] + .8, wl[0][2]], wl[1]], fov=44, tr="flash", music="hope", kicks=[.55, .7], sfx=[["stomp", .55], ["thump", .7]], o={"dof": .004})
J("@M06.1", "gladeDay", crowd2(0, 0, 8, (0, 0, 1), r=-2.6, spread=3.2, expr="surprised", seed=1) + [TH(0, 0, y=A(-1.6, 0, 0, 1.2), expr="scared", arms="guard")],
  [[-7.6, 25.4, 30.2], [-6.6, 24.4, 29.0]], [[0, .8, 0], [0, .8, 0]], fov=30, o={"hatch": A(.3, 1, 0, .6), "label": "THE GLADE", "labelAt": .4})
JF("@M06.3", "gladeDay", crowd2(0, .4, 6, (0, 0, 1), r=1.8, spread=2.2, expr="surprised", seed=2) + [TH(0, .6, expr="scared", arms="guard", legs="crouch")], focus=[TH(0, .6)], dirv=(.3, 0, 1), fov=44, elev=.3, pad=2.4, o={"hatch": 1, "dof": .003})
J("@M06.4", "gladeDay", [TH(0, 2.6, expr="surprised", arms="idle", look=[0, 1])], [[0, .55, 5.4], [0, .5, 5.2]], [[0, 8, -30], [0, 12, -32]], fov=60, o={"hatch": 1})
J("M07", "gladeDay", [MI(A(21, 30, 0, 3.4), -.8, view="side", run=1, walkRate=9), BE(A(20, 29.5, .3, 3.6), 1.0, view="side", run=1, walkRate=9)],
  [[13, 1.5, 3], [14, 1.6, 2.6]], [[32, 6, 0], [32, 6.5, 0]], fov=52, music="legend", o={"doors": A(1, 0, 0, 1.6)}, sfx=[["stone", 0]])
C73 = crowd2(24, 0, 5, (-1, 0, .2), r=1.4, spread=2.2, expr="worry", seed=3)
JF("@M07.3", "gladeDusk", C73, dirv=(-1, 0, .25), fov=50, elev=.4, pad=1.2, o={"doors": A(0, 1, .1, 1.6)}, sfx=[["stone", .1], ["boom", 1.6]], kicks=[1.6])
wall("M08", "gladeDusk", "tired", "cross", "scared", "hug", music="dread")
J("M09", "mazeNight", [GR(.6, -34, alpha=.85, walk=1, flip=True, p=[A(1.2, -.8, 0, 3.5), 0, -34])], [[0, 1.6, 8], [0, 1.6, 3]], [[0, 3, -40], [0, 2.5, -40]], fov=46, o={"label": "THE MAZE", "labelAt": .2}, sfx=[["heartbeat", .2]])
J("M10", "mazeDay", [MI(A(-6, 6, 0, 4.2, "lin"), -40, view="side", run=1, walkRate=10), BE(A(-7.6, 4.4, .3, 4.5, "lin"), -40.6, view="side", run=1, walkRate=10)], [[0, 1.3, -32], [0, 1.4, -33]], [[0, 1.4, -40], [0, 1.5, -40]], fov=48, music="legend", sfx=[["whoosh", .6]])
R102 = [MI(-.55, 4, expr="tired", arms="knees", legs="crouch"), BE(.55, 4.2, expr="tired", arms="hips")]
JF("@M10.2", "gladeDusk", R102 + crowd2(0, 4.1, 4, (0, 0, 1), r=1.8, spread=1.8, expr="sad", seed=4), focus=R102, fov=42, pad=1.5, o={"dof": .003})
F11 = [GA(-5.75, 13, view="side", arms="punch", expr="smug"), TH(-4.35, 13, view="side", flip=True, expr="hurt", legs="lunge", lean=-.3)]
JF("M11", "gladeNight", F11 + crowd2(-5, 13, 6, (0, 0, 1), r=2.0, spread=2.8, expr="excited", arms="cheer", seed=5), focus=F11, fov=44, pad=1.45, elev=.2, music="battle", o={"hits": [[.9, [-4.7, 1.4, 13], 1, "#ffffff"]]}, sfx=[["hit", .9], ["crowd", .2]])
J("@M11.4", "gladeNight", [TH(-4.4, 13, expr="shock", arms="idle", legs="crouch")], [[-4.35, 1.15, 14.7], [-4.38, 1.15, 14.5]], [[-4.4, 1.05, 13], [-4.4, 1.05, 13]], fov=40, tr="flash", o={"dof": .008, "bloom": .5, "speed": {"k": .6, "cx": 540, "cy": 760}}, sfx=[["sparkle", 0]])

# ===================== BEN =====================
J("M12", "mazeDay", [BE(A(1.0, -.2, 0, 1.5), A(-30, -22, 0, 1.5), run=1, expr="scared", arms="run"), GR(-1.4, -27, lunge=A(0, 1, .6, 1.2), sting=A(0, 1, .9, 1.5), flip=False)], [[1.4, 1.6, -14], [1.2, 1.6, -15]], [[0, 1.6, -26], [0, 1.4, -26]], fov=46, music="dread", o={"hits": [[1.3, [-.2, 1.3, -24], 1.2, "#c8ff8a"]]}, sfx=[["roar", .5], ["hit", 1.3]], kicks=[1.3])
JF("@M12.4", "gladeDay", [BE(-.7, 3, expr="furious", arms="claw", shake=.6), TH(.7, 3.2, expr="scared", arms="block", legs="ready")], fov=44, pad=1.15, sfx=[["roar", .1]])
B125 = [BE(28.4, 0, expr="scared", arms="block", shake=.5)] + [G(i, 25.6 - (i % 2) * .5, -2.6 + i * 1.15, hold="spearM", arms="guard", expr="serious", view="side") for i in range(1, 5)]
JF("@M12.5", "gladeDusk", B125, dirv=(-1, 0, .35), fov=48, elev=.3, pad=1.1, o={"doors": A(.2, .9, 0, 2.6)}, sfx=[["stone", .2]])
wall("M13", "gladeDusk", "serious", "cross", "shock", "cheeks")

# ===================== ALBY, THE NIGHT IN THE MAZE =====================
J("M14", "mazeDay", [AL(A(-.5, -.4, 0, 3), A(-30, -20, 0, 3), expr="hurt", arms="clutch", lean=.25), MI(A(.5, .6, 0, 3), A(-30, -20, 0, 3), expr="strain", arms="carry", walk=1, walkRate=8)],
  [[1.4, 1.5, -12], [1.3, 1.5, -13]], [[0, 1.3, -24], [0, 1.3, -22]], fov=44, music="dread")
D144 = [TH(25.8, .4, expr="scared", arms="reach"), CH(24.6, -.8, expr="scared", arms="face")] + [G(i, 23.4, j, expr="worry") for i, j in ((2, 1.6), (4, -2.0))]
JF("@M14.4", "gladeDusk", D144, dirv=(-1, 0, .3), fov=46, elev=.4, pad=1.15, o={"doors": A(.3, .7, 0, 2)}, sfx=[["stone", 0]])
J("M15", "gladeDusk", [TH(A(25, 31.6, 0, 1.8, "i"), .4, view="side", run=1, walkRate=10, expr="determined", alpha=A(1, 0, 1.7, 2.0))], [[20, 1.6, 5.5], [21, 1.6, 5]], [[29, 2.6, 0], [30, 3, 0]], fov=50,
  o={"doors": A(.7, 1, .4, 2.2)}, sfx=[["stone", 0], ["boom", 2.2]], kicks=[2.2])
wall("M16", "gladeNight", "tired", "face", "panic", "up", o={"doors": 1})
N17 = [AL(-2.6, -50, y=8, expr="closed", arms="idle", roll=.12, shadow=False), TH(.6, -48.5, expr="scared", arms="guard"), MI(-.6, -48, expr="serious", arms="point")]
JF("M17", "mazeNight", N17, dirv=(.35, 0, 1), fov=48, elev=-.8, pad=1.1, music="dread", o={"dof": .002})
J("@M17.2", "mazeNight", [GR(.2, A(-46, -38, 0, 2.6), walk=1, walkRate=4), TH(1.9, -33, expr="scared", arms="face", legs="crouch")], [[2.6, .9, -29], [2.5, .9, -29.5]], [[0, 1.2, -42], [.4, 1.2, -40]], fov=46, sfx=[["heartbeat", 0], ["roar", 1.2]])
J("M18", "mazeNight", [TH(0, A(-67, -58, 0, 1.6), run=1, walkRate=11, expr="determined", arms="run"), GR(0, A(-74, -64.2, 0, 1.6), walk=1, walkRate=8, crushed=A(0, 1, 2.0, 2.4), lunge=A(0, 1, 1.2, 1.7))],
  [[2.4, 1.6, -50], [2.2, 2.2, -52]], [[0, 1.6, -62], [0, 1.8, -63]], fov=50, music="battle", o={"crush": A(0, 1, 1.5, 2.4, "i"), "hits": [[2.4, [0, 1.6, -64], 2.2, "#c8ff8a"]], "speed": {"k": A(0, .8, 0, 1), "cx": 540, "cy": 800}}, sfx=[["stone", 1.5], ["smash", 2.4]], kicks=[2.4])
wall("M19", "gladeNight", "smile", "cross", "shock", "cheeks", o={"doors": 1})
W20 = [TH(A(30, 27, 0, 3), -.5, expr="tired", walk=1), MI(A(30.4, 27.4, 0, 3), .6, expr="tired", walk=1), AL(A(30.8, 27.8, 0, 3), 1.5, expr="hurt", walk=1, lean=.2)]
JF("M20", "gladeDay", W20 + [G(i, 24.2 - (i % 2) * .6, z, expr="happy", arms="cheer", k=f"g{i}m20") for i, z in ((1, -3.2), (2, -2.2), (3, 3.2), (5, 4.2))], focus=W20, dirv=(-1, 0, .2), fov=46, elev=.3, pad=1.45, music="hope", o={"doors": A(1, 0, 0, 1.4)}, sfx=[["stone", 0], ["crowd", 1.6]])

# ===================== TERESA =====================
H21 = [TH(-2.6, 2.2, expr="surprised")] + crowd2(0, .5, 6, (0, 0, 1), r=-1.6, spread=2.6, expr="surprised", seed=7)
JF("M21", "gladeDay", H21, dirv=(0, 0, 1), fov=46, elev=2.2, pad=1.0, o={"hatch": A(0, 1, 0, .8)}, sfx=[["clank", .2]])
JF("@M21.2", "box", [TE(0, -.2, legs="sit", expr="closed", arms="hold", hold="note", tilt=.1)], dirv=(.4, 0, 1), fov=44, elev=1.1, pad=1.6, o={"open": 1, "rise": 0, "bloom": .5})
J("@M21.4", "box", [TE(0, -.2, legs="sit", expr="closed", arms="show", hold="note")], [[.5, 1.05, 1.5], [.45, 1.05, 1.35]], [[0, .8, -.2], [0, .8, -.2]], fov=38, o={"open": 1, "rise": 0, "dof": .008, "label": "\"SHE'S THE LAST ONE. EVER.\"", "labelAt": .2})
JF("M22", "gladeDay", [TE(-.55, 2.4, expr="surprised", arms="point"), TH(.6, 2.6, expr="confused", arms="idle")], fov=42, pad=1.15, o={"dof": .004})
I22 = [AL(-12.2, -5.4, y=-.72, roll=1.5, expr="closed", shadow=False, k="al"), TE(-11.3, -4.8, expr="determined", arms="stab", hold="syringe"), CH(-13.0, -4.6, expr="worry", arms="face")]
JF("@M22.2", "gladeDay", I22, dirv=(.3, 0, 1), fov=44, elev=.4, pad=1.15, o={"dof": .004})
wall("M23", "gladeDay", "tired", "idle", "happy", "hug", o={"doors": 0})

# ===================== THE KEY, THE ATTACK =====================
K24 = [TH(1.0, -61.6, expr="determined", arms="show", hold="device"), MI(-.6, -61.2, expr="surprised", arms="idle")]
JF("M24", "mazeDay", K24 + [GR(-.4, -64.5, dead=1, crushed=.6, k="grd")], focus=K24, dirv=(.25, 0, 1), fov=44, pad=1.35, music="legend", o={"dof": .003}, sfx=[["tick6", .4]])
J("@M24.3", "mazeDay", [TH(.8, -112, expr="determined", hold="device", arms="show"), MI(-.8, -112.4, expr="serious")], [[0, 1.6, -100], [0, 1.6, -104]], [[0, 2.4, -124], [0, 2.4, -124]], fov=46, o={"label": "THE EXIT", "labelAt": .5})
C25 = crowd2(21, 0, 5, (-1, 0, .15), r=-1.0, spread=2.2, expr="scared", seed=8)
JF("M25", "gladeNight", C25, dirv=(-1, 0, .15), fov=48, elev=.6, pad=1.15, music="battle", o={"doors": 0}, sfx=[["wind", 0], ["heartbeat", .3]])
A253 = [GR(A(31, 24, 0, 1.4), -1.2, walk=1, walkRate=7, lunge=A(0, 1, .8, 1.3), k="gra"), GR(A(32, 27, .3, 1.8), 2.4, walk=1, walkRate=7, k="grb")] + [G(i, A(22 - i * .6, 18 - i * .6, 0, 1.6), -2.6 + i * 1.5, view="side", flip=True, run=1, walkRate=10, expr="scared") for i in range(1, 5)]
JF("@M25.3", "gladeNight", A253, dirv=(-1, 0, .55), fov=50, elev=.6, pad=1.0, o={"doors": 0, "hits": [[1.2, [22, 1.4, -1], 1.4, "#c8ff8a"]]}, sfx=[["roar", .1], ["crowd", .2], ["hit", 1.2]], kicks=[1.2])
JF("@M25.5", "gladeNight", [AL(-1, 3, hold="spearM", arms="guard", expr="determined"), GR(1.9, 2.2, lunge=A(0, 1, .3, 1.0), sting=A(0, 1, .5, 1.1), flip=True, k="gra")], dirv=(-.2, 0, 1), fov=44, pad=1.05,
  o={"doors": 0, "gray": A(0, .75, .6, 1.4)}, sfx=[["roar", .3], ["braam", .9]])
J("M26", "gladeNight", [TH(-4, 7.4, expr="strain", arms="stab", hold="stinger")], [[-3.85, 1.4, 9.8], [-3.88, 1.4, 9.6]], [[-4, 1.3, 7.4], [-4, 1.3, 7.4]], fov=40, music="dread", o={"dof": .008, "doors": 1})
J("@M26.4", "gladeNight", [TH(-4, 7.4, expr="shock", arms="idle")], [[-3.9, 1.5, 9.1], [-3.92, 1.5, 9.0]], [[-4, 1.4, 7.4], [-4, 1.4, 7.4]], fov=38, tr="flash", o={"dof": .009, "bloom": .6, "doors": 1}, sfx=[["sparkle", 0]])
JF("M27", "office", [TH(-.8, -2.6, expr="neutral", arms="idle"), TE(.4, -2.4, expr="neutral", arms="idle"), SC(1.6, -3.2, expr="smug", arms="hips")], fov=44, pad=1.15, o={"gray": .65, "label": "A MEMORY", "labelAt": .1}, sfx=[["braam", .1]])
wall("M28", "gladeNight", "shock", "idle", "shock", "cheeks", o={"doors": 1})
G29 = [GA(-3.9, 8.6, expr="furious", arms="point", shake=.3), TH(-2.7, 8.2, expr="worry", arms="idle"), TE(-1.6, 8.4, expr="worry")]
JF("M29", "gladeNight", G29 + crowd2(-2.8, 8.5, 4, (0, 0, 1), r=1.6, spread=2.0, expr="worry", seed=9), focus=G29, fov=44, pad=1.2, o={"doors": 1})
MAR = [(TH, 0, 0), (TE, -1.1, -.7), (MI, -2.2, .7), (CH, -3.2, -.3)]
M293 = [f(A(10 + dx, 15 + dx, 0, 3.0, "lin"), dz, view="side", walk=1, expr="determined", **({"hold": "spearM"} if f is MI else {})) for f, dx, dz in MAR] + [G(i, A(5.6 - i * 1.0, 10.6 - i * 1.0, 0, 3.0, "lin"), (i % 3 - 1) * .8, view="side", walk=1, **({"hold": "spearM"} if i % 2 else {})) for i in range(1, 4)]
J("@M29.3", "gladeNight", M293, [[9, 2.4, 13], [12.5, 2.4, 13]], [[8.5, 1.1, 0], [12, 1.1, 0]], fov=50, music="battle", o={"doors": 0})

# ===================== THE ESCAPE =====================
J("M30", "mazeNight", [MI(-.9, -76, hold="spearM", arms="stab", expr="battlecry", legs="lunge"), G(4, .9, -75.6, hold="spearM", arms="stab", expr="fierce"), GR(0, -81, lunge=A(0, 1, .2, .8), k="grc")],
  [[0, 1.6, -68], [.4, 1.7, -69]], [[0, 1.6, -79], [0, 1.6, -79]], fov=48, o={"hits": [[.7, [-.2, 1.6, -78], 1.6, "#c8ff8a"], [1.3, [.6, 1.4, -78.6], 1.2, "#ffffff"]]}, sfx=[["clash", .7], ["roar", .2], ["hit", 1.3]], kicks=[.7, 1.3])
E302 = [TH(1.3, -122.0, expr="determined", arms="reach", hold="device"), TE(.1, -121.4, expr="worry", arms="idle"), CH(-.9, -121.0, expr="scared", arms="face")]
JF("@M30.2", "mazeNight", E302, dirv=(.15, 0, 1), fov=44, pad=1.2, elev=.2, o={"dof": .004}, sfx=[["tick6", .1]])
E305 = [TH(.7, -121.4, expr="surprised", arms="idle"), TE(-.5, -121.0, expr="surprised"), CH(-1.5, -120.4, expr="surprised"), MI(1.8, -120.6, expr="surprised", hold="spearM")]
JF("@M30.5", "mazeNight", E305, fov=46, pad=1.35, elev=.6, ylook=.75, o={"exit": A(0, 1, .1, 1.2), "bloom": A(.3, .9, .2, 1.2)}, sfx=[["clank", .1], ["choir", .5]])
L31 = [TH(-.9, 3.2, expr="scared", arms="idle"), TE(.2, 3.5, expr="worry"), MI(1.2, 3.3, expr="serious", hold="spearM"), CH(2.2, 3.8, expr="scared", arms="face")]
JF("M31", "lab", L31, dirv=(.45, 0, 1), fov=48, pad=1.2, elev=.3, music="hush", tr="flash", o={"screen": 0}, sfx=[["wind", 0]])
J("@M31.4", "lab", [SC(0, -6.55, y=.7, expr="neutral", arms="idle", shadow=False)], [[0, 1.8, -1.4], [0, 1.9, -2.2]], [[0, 2.2, -6.7], [0, 2.3, -6.7]], fov=46, o={"screen": A(0, 1, 0, .4)}, sfx=[["clank", 0]])

# the recording
J("M32", "lab", [SC(0, -6.55, y=.7, expr="serious", arms="idle", shadow=False)], [[0, 2.15, -3.4], [0, 2.15, -3.8]], [[0, 2.05, -6.7], [0, 2.05, -6.7]], fov=40, o={"screen": 1})
J("@M32.1", "scorch", [], [[0, 18, 30], [8, 16, 26]], [[0, 10, -120], [6, 10, -120]], fov=52, o={"heli": -400}, sfx=[["wind", 0]])
J("@M32.3", "lab", [SC(0, -6.55, y=.7, expr="worry", arms="idle", shadow=False)], [[.3, 2.1, -4.2], [.25, 2.1, -4.4]], [[0, 2.05, -6.7], [0, 2.05, -6.7]], fov=40, o={"screen": 1, "gray": .3})
L325 = [TH(-.9, -1.2, expr="surprised"), TE(.2, -1.0, expr="surprised"), MI(1.2, -.8, expr="serious", hold="spearM"), CH(-1.9, -.6, expr="worry")]
JF("@M32.5", "lab", L325, fov=44, pad=1.15, o={"screen": 1, "dof": .003})
J("@M32.6", "lab", [SC(0, -6.55, y=.7, expr="smug", arms="idle", shadow=False)], [[0, 2.1, -4.6], [0, 2.1, -4.9]], [[0, 2.05, -6.7], [0, 2.05, -6.7]], fov=38, o={"screen": 1, "dof": .007})
JF("M33", "lab", [TH(-.9, -1.2, expr="shock"), TE(.2, -1.0, expr="horror", arms="face"), CH(1.2, -.6, expr="scared", arms="face")], fov=42, pad=1.15, o={"screen": A(1, 0, 1.0, 1.1)}, sfx=[["braam", 1.0]])
J("M34", "lab", [GA(-7.4, 4.6, expr="evil", arms="point", hold="pistol", shake=.25)], [[-5.2, 1.6, 2.4], [-5.4, 1.6, 2.6]], [[-7.4, 1.4, 4.6], [-7.4, 1.4, 4.6]], fov=40, music="battle", o={"screen": 0, "dof": .006, "gray": .2}, sfx=[["heartbeat", 0]])
C343 = [TH(-.6, -1, expr="scared", arms="block"), CH(A(.9, -.3, .5, 1.1, "o"), -.3, legPoses=[[0, "stand"], [.5, "jump"]], arms="reach", expr="determined", view="side", flip=True, y=A(0, .3, .5, .9))]
JF("@M34.3", "lab", C343, fov=44, pad=1.2, o={"screen": 0, "hits": [[1.0, [-.3, 1.1, -.3], 1.4, "#ffffff"]]}, sfx=[["crack", 1.0]], kicks=[1.0])
JF("M35", "lab", [OL(6.7, 5.6, expr="sad", arms="idle"), KN(7.6, 5.4, expr="cry", arms="hug")], fov=40, pad=1.2, ylook=.62, music="sorrow", o={"screen": 0, "dof": .005})
JF("M36", "lab", [MI(3.6, 1, expr="furious", arms="throw", view="side", flip=True, legs="lunge")], dirv=(.4, 0, 1), fov=42, pad=1.4, o={"screen": 0}, sfx=[["whoosh", .5]])
D362 = [CH(-.7, -.6, y=-.3, roll=1.35, expr="closed", shadow=False), TH(-.1, -1.0, legs="crouch", arms="reach", expr="sad", tears=1)]
JF("@M36.2", "lab", D362, dirv=(.3, 0, 1), fov=40, elev=.25, pad=1.2, o={"screen": 0, "gray": .35, "dof": .006})
S37 = [SO(-4.6, 2.4, 1, arms="guard", hold="flashlight", expr="serious"), SO(-5.6, 3.2, 2, arms="guard", hold="flashlight", expr="serious"), TH(-2.4, 1.4, expr="surprised"), TE(-1.4, 1.8, expr="surprised")]
JF("M37", "lab", S37, dirv=(.5, 0, 1), fov=48, pad=1.15, elev=.3, music="legend", o={"screen": 0}, sfx=[["clank", .1], ["march", .2]])
J("@M37.2", "scorch", [], [[-34, 34, 14], [24, 33, 12]], [[-26, 30, -20], [30, 30, -20]], fov=50, o={"heli": A(-30, 28, 0, 3.4, "lin"), "heliY": 30, "heliZ": -20}, sfx=[["wind", 0]])
J("M38", "office", [SC(0, -3.2, expr="serious", arms="idle")], [[0, 1.6, 3], [0, 1.6, 1.6]], [[0, 1.6, -3.2], [0, 1.6, -3.2]], fov=42, music="dread", o={"dof": .005, "label": "WCKD HQ", "labelAt": .3})
J("@M38.4", "office", [SC(0, -3.2, expr="smug", arms="hips")], [[.2, 1.6, -1.0], [.15, 1.6, -1.2]], [[0, 1.5, -3.2], [0, 1.5, -3.2]], fov=40, o={"dof": .008}, sfx=[["braam", .8]])

# ===================== SPAT BACK OUT =====================
LP, LL = FIT(HL("tired", "idle", "smug", "idle"), (0, 0, 1), 44, 0, 1.25, .05, .6)
J("M39", "lobby", [OL(A(0, -.62, 0, .5, "o"), A(-4.6, -1.6, 0, .5, "o"), y=A(1.6, 0, 0, .5, "i"), roll=A(4, 0, 0, .5), expr="shock", arms="flail"), KN(A(0, .62, .1, .6, "o"), A(-4.6, -1.4, .1, .6, "o"), y=A(1.7, 0, .1, .6, "i"), roll=A(-4, 0, .1, .6), expr="whisper", arms="hug")],
  LP, LL, fov=44, tr="flash", music="hush", o={"vortex": A(1, 0, 0, .8)}, kicks=[.5, .6], sfx=[["whoosh", 0], ["thump", .5], ["thump", .6]])
J("M40", "lobby", HL("tired", "point", "shock", "idle"), [[-.25, 1.55, .8], [-.27, 1.55, .7]], [[-.62, 1.45, -1.6], [-.62, 1.45, -1.6]], fov=40, music="warm", o={"dof": .008})
JF("M41", "lobby", HL("tired", "cross", "panic", "up", kn={"spill": 1}), fov=44, pad=1.3, push=-.1, ylook=.6, sfx=[["pop", .2]])

ep = {"lead": 0.05, "tail": 0.8, "start": 0.2, "loop": True, "title": {"text": "THE MAZE RUNNER", "sub": "THE WHOLE MOVIE, EXPLAINED", "until": "M02"},
      "gaps": dict({l: 0.1 for l in ["M%02d" % i for i in range(1, 42)] + ["M05A", "M05B"]}, M01=.3, M05B=.5, M06=.2, M09=.25, M18=.3, M25=.25, M33=.35, M36=.3, M38=.3), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/mr01-maze.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
