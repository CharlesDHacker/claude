import json, random
# JP18 He Cut Off a Demon's Arm: Watanabe no Tsuna and Ibaraki-doji at Ichijo Modoribashi. Hosts Mio and Kon on the bridge today.
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def O(c, a, hz, ph=0): return {"osc": [c, a, hz, ph]}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=40, e="io", hand=.03, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    if any(x.get("type") == "kon" or x.get("c") == "mioP" for x in actors) and "bloom" not in o: o["bloom"] = .26
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
# ---------- paper-doll style: every person is a paper2d cut-out (Kon keeps his own fox rig) ----------
CMAP = dict(tsuna="tsunaP", nightLady="ladyP", ibaraki="ibarakiP", mashiba="auntP", miko="mikoP", akM1="citizen1", akM2="citizen3", akM3="citizen6", akM4="citizen5",
            akF1="citizen9", akF2="citizen10", akF3="citizen11", akF4="citizen12", akF5="citizen9", akK1="kid1", akK2="kid2")
ARMS = {"relaxed": "idle", "pocket": "idle", "raise": "up", "clasp": "pray", "offer": "show", "draw": "sword", "cutdown": "chop", "cane": "idle", "weep": "face", "cower": "block", "chest": "pray", "mouth": "face", "gesture": "show"}
EXPR = dict(roar="furious", calm="smile", wide="surprised", whisper="worry", sleep="closed", annoyed="angry")
HOLD = dict(tachi="katana", katana="katana")
def _paper(c, x, y, z, h, k):
    k = dict(k); out = {"type": "paper", "c": CMAP.get(c, c), "p": [x, y, z], "h": h}
    for key in ("chatter", "noScabbard", "mix", "arms2", "draw", "hop", "hands"): k.pop(key, None)
    if "arms" in k: k["arms"] = ARMS.get(k["arms"], k["arms"])
    if "expr" in k: k["expr"] = EXPR.get(k["expr"], k["expr"])
    if "hold" in k:
        hv = HOLD.get(k.pop("hold"))
        if hv: k["hold"] = hv
    if isinstance(k.get("look"), list): k["look"] = k["look"][0]
    if k.get("view") is None: k.pop("view", None)
    out.update(k); return out
def MIO(x=0, z=.75, y=0, **k):
    if "hands" in k: k["arms"] = ARMS.get(k["hands"], k["hands"])
    return _paper("mioP", x, y, z, 1.1, dict(k, k=k.get("k", "mio")))
KON = lambda x=.05, z=-.25, y=0, **k: dict({"type": "kon", "p": [x, y, z], "h": .72, "flip": True}, **k)
def T(c, x, y, z, h=1.7, **k): return _paper(c, x, y, z, h, k)
ARM = lambda x, y, z, h=.5, **k: dict({"type": "draw", "fn": "oniArm2D", "p": [x, y, z], "h": h}, **k)
TS = lambda x=0, y=0, z=0, **k: T("tsuna", x, y, z, 1.76, k=k.pop("k", "ts"), **k)
LADY = lambda x=0, y=0, z=0, **k: T("nightLady", x, y, z, 1.6, k=k.pop("k", "lady"), **k)
ONI = lambda x=0, y=0, z=0, **k: T("ibaraki", x, y, z, 2.5, k=k.pop("k", "oni"), **k)
AUNT = lambda x=0, y=0, z=0, **k: T("mashiba", x, y, z, 1.42, k=k.pop("k", "aunt"), **k)

# ---------- present-day Kyoto: people on the Horikawa street and the bridge (street runs along z, sidewalks at x = +-4.3) ----------
ADULTS = ["akM1", "akM2", "akM3", "akM4", "akF1", "akF2", "akF3", "akF4", "akF5"]; KIDS = ["akK1", "akK2"]
def crowd(seed, n_walk=6, pairs=1, kids=1, photo=False, z0=-30, z1=8):
    r = random.Random(seed); out = []; i = 0
    def key(): nonlocal i; i += 1; return f"c{seed}_{i}"
    for n in range(n_walk):     # people walking along the sidewalks, toward and away from camera
        x = r.choice([-1, 1]) * r.uniform(3.7, 4.8); zs = r.uniform(z0, z1); d = r.choice([-1, 1]); sp = r.uniform(1.0, 1.4)
        out.append(T(r.choice(ADULTS), x, 0, A(zs, zs + d * sp * 8, 0, 8, "lin"), r.uniform(1.6, 1.8), k=key(), walk=1, walkRate=6, view="side" if r.random() < .2 else None, expr=r.choice(["smile", "happy", "calm"]), ph=r.uniform(0, 6)))
    for n in range(pairs):      # two friends chatting by the railing
        x = r.choice([-1, 1]) * r.uniform(2.8, 3.4); z = r.uniform(-14, -4); a, b = r.sample(ADULTS, 2); ph = r.uniform(0, 6)
        out.append(T(a, x, 0, z + .4, r.uniform(1.6, 1.76), k=key(), look=[0, -1], chatter=1, ph=ph, arms="relaxed", expr="smile"))
        out.append(T(b, x, 0, z - .4, r.uniform(1.6, 1.76), k=key(), look=[0, 1], chatter=1, ph=ph + 1.6, arms="pocket", expr="happy"))
    if photo: out.append(T(r.choice(["akF2", "akM3"]), -3.6, 0, -6.5, 1.68, k=key(), hold="phone", arms="raise", look=[1, 1], expr="smile"))
    for n in range(kids): out.append(T(KIDS[n % 2], 3.9, 0, A(-9, -3, 0, 8, "lin"), 1.12, k=key(), walk=1, walkRate=9, expr="happy"))
    return out
CROWD_A = crowd(11); CROWD_B = crowd(29, n_walk=7, pairs=1, kids=2)
SHRINE = [T(c, x, 0, A(z, z + d * 6, 0, 8, "lin"), h, k=f"v{i}", walk=1, walkRate=5.5, expr=e, ph=i) for i, (c, x, z, d, h, e) in enumerate([("akF3", -1.2, -12, 1, 1.62, "smile"), ("akM2", 1.3, -4, -1, 1.76, "calm"), ("akF5", .6, -15, 1, 1.6, "happy"), ("akM4", -1.6, 2, -1, 1.72, "smile"), ("akK2", -.7, -10, 1, 1.1, "happy")])] + [T("miko", 3.0, 0, -12.5, 1.58, k="miko", hold="broom", arms="hold", expr="calm")]
HOSTS = lambda me="smile", mh="chest", ke="calm", **kw: [MIO(expr=me, hands=mh, look=[1, 0]), KON(expr=ke, look=[-1, -.2])]
TWO = [[0, .95, 2.7], [0, .95, 2.45]]; TWO_L = [[0, .75, 0], [0, .75, 0]]

# ================= cold open: Ichijo Modoribashi today =================
J("L01", "kyoto", CROWD_A + [MIO(x=A(-1.8, 0, 0, 1.2, "o"), walk=A(1, 0, 1.1, 1.3), walkRate=8, expr="wide", hands="point", look=[0, -1]), KON(expr="calm", look=[-1, -.2])],
  [[3.2, 3.6, 9], [1.0, 1.1, 3.0]], [[0, 1.2, -20], [0, .8, 0]], fov=48, music="koto", sfx=[["wind", 0]])
J("@L01.2", "kyoto", CROWD_A + [MIO(expr="wide", hands="point", look=[1, -.5])], [[.3, .9, 2.4], [.3, .9, 2.2]], [[0, .82, .75], [0, .82, .75]], fov=40, o={"dof": .007})
J("L02", "kyoto", CROWD_A + [KON(expr="serious", look=[0, -.2]), MIO(expr="worry", hands="chest", look=[1, -.2])], [[-1.3, .6, .9], [-1.2, .6, .8]], [[.05, .45, -.25], [.05, .45, -.25]], fov=38, music="kotodread", o={"dof": .008})
J("@L02.1", "kyoto", CROWD_A + HOSTS("shock", "mouth", "serious"), [[0, 3.4, 4.5], [0, 2.4, 3.2]], [[0, 0, -1], [0, 0, -1]], fov=46, kicks=[.05], sfx=[["boom", .05]])

# ================= a thousand years ago: the bridge in the rain =================
J("L03", "heianRain", [], [[0, 6, 22], [0, 3.2, 14]], [[0, 2, -30], [0, 2, -20]], fov=50, tr="flash", music="legend", o={"label": "HEIAN-KYO · 1,000 YEARS AGO", "labelAt": .2}, sfx=[["thunder", .2]])
J("@L03.2", "heianRain", [TS(0, 0, A(8, 4, 0, 3, "lin"), walk=1, walkRate=5, expr="serious", arms="relaxed")], [[1.4, 1.5, 11], [1.2, 1.5, 8]], [[0, 1.5, 6], [0, 1.5, 3]], fov=42, o={"label": "WATANABE NO TSUNA", "labelAt": .1})
J("@L03.4", "heianRain", [TS(0, 0, A(4, 2.5, 0, 2, "lin"), walk=1, walkRate=5, view="side", expr="serious")], [[.4, 1.3, 7.4], [.3, 1.3, 6.4]], [[0, 1.3, 2.4], [0, 1.3, 2.0]], fov=44)
J("L04", "heianRain", [TS(0, 0, 2.4, expr="serious", look=[0, -1]), LADY(0, 0, -3.5, alpha=A(0, 1, 0, .8), expr="sad", arms="clasp")], [[1.0, 1.5, 7.2], [.8, 1.5, 6.6]], [[0, 1.3, -1], [0, 1.3, -1]], fov=44, sfx=[["riser", 0]])
J("@L04.2", "heianRain", [LADY(0, 0, -3.5, expr="sad", arms="clasp", look=[0, 1])], [[.2, 1.4, -1.0], [.2, 1.4, -1.3]], [[0, 1.3, -3.5], [0, 1.3, -3.5]], fov=40, o={"dof": .008})
J("L05", "heianRain", [LADY(0, 0, -3.5, expr="sad", arms="offer", look=[0, 1])], [[-.3, 1.4, -1.1], [-.3, 1.4, -1.3]], [[0, 1.3, -3.5], [0, 1.3, -3.5]], fov=38, o={"dof": .009, "bloom": .4})
J("@L05.2", "heianRain", [TS(0, 0, 0, expr="smile", look=[0, -1]), LADY(0, 0, -1.2, expr="sad", look=[0, 1])], [[1.5, 1.55, 1.6], [1.4, 1.55, 1.4]], [[0, 1.35, -.6], [0, 1.35, -.6]], fov=42)
J("L06", "heianRain", [TS(-.35, 0, A(1, -3, 0, 3, "lin"), walk=1, walkRate=5, view="side", flip=True, expr="calm"), LADY(.35, 0, A(1, -3, 0, 3, "lin"), walk=1, walkRate=5, view="side", flip=True, expr="sad")], [[0, 1.7, 4.2], [0, 1.7, 2.6]], [[0, 1.3, -1.5], [0, 1.3, -3.0]], fov=46)
J("@L06.2", "heianRain", [LADY(0, 0, -2.0, expr="smug", look=[1, 0])], [[.2, 1.4, .4], [.2, 1.4, .2]], [[0, 1.3, -2.0], [0, 1.3, -2.0]], fov=38, music="kotodread", o={"gray": A(0, .5, 0, 1), "dof": .009}, sfx=[["heartbeat", 0]])

# ================= the demon =================
J("L07", "heianRain", [LADY(0, 0, -2.2, expr="smug", alpha=K([0, 1], [.3, 1], [.36, 0])), ONI(.5, 0, -2.6, alpha=K([0, 0], [.3, 0], [.36, 1]), expr="roar", arms="up"), TS(-.7, 0, 1.2, expr="shock", arms="guard", shake=.3)],
  [[.6, 1.3, 5.8], [.4, 1.2, 5.2]], [[0, 1.8, -2], [0, 2.1, -2]], fov=48, kicks=[.33], o={"hits": [[.33, [0, 1.6, -2.4], 1.4, "#c83a3a"]], "label": "IBARAKI-DOJI", "labelAt": .5, "bloom": .6}, sfx=[["braam", .3], ["thunder", .34]])
J("L08", "heianRain", [ONI(0, 0, -2.6, expr="roar", arms="claw" if False else "grab", shake=.15)], [[.4, 1.25, 2.4], [.3, 1.3, 1.9]], [[0, 2.3, -2.6], [0, 2.4, -2.6]], fov=46, kicks=[.2], o={"bloom": .6}, sfx=[["roar", .1]])
J("@L08.1", "heianRain", [ONI(0, 0, -2.6, expr="roar", arms="grab", shake=.15), TS(-.7, 0, 1.2, expr="scared", arms="guard", shake=.3)], [[-1.6, 1.4, 4.4], [-1.4, 1.4, 4.0]], [[0, 1.9, -1.6], [0, 2.0, -1.6]], fov=46, kicks=[.1], sfx=[["thunder", .1]])
J("L09", "heianRain", [ONI(0, A(0, 7, .2, 2.4), -2.2, expr="roar", arms="up"), TS(0, A(0, 6.2, .2, 2.4), -1.4, expr="shock", arms="up", shake=.4)], [[3.5, 1.2, 6], [3.5, 3.0, 7]], [[0, 1.8, -1.8], [0, 7, -1.8]], fov=50, sfx=[["whoosh", .2], ["wind", .3]])
J("L10", "kyoto", CROWD_A + HOSTS("shock", "cheeks", "calm"), TWO, TWO_L, fov=40, tr="whip", kicks=[.05], sfx=[["whoosh", 0]])

# ================= one slash =================
J("L11", "heianRain", [ONI(0, 8, -2.2, expr="roar", arms="up"), TS(0, 7.2, -1.4, expr="fierce", arms="draw", hold="tachi")], [[0, 7.4, 5.6], [0, 7.6, 5.1]], [[0, 8.7, -1.8], [0, 8.7, -1.8]], fov=48, music="taiko", o={"label": "HIGEKIRI", "labelAt": .4}, sfx=[["clank", .3]])
J("@L11.3", "heianRain", [ONI(0, 8, -2.2, expr="roar", arms="up", noArmR=K([0, 0], [.24, 0], [.26, 1])), TS(0, 7.2, -1.4, expr="shout", arms="cutdown", hold="tachi"), ARM(.6, A(8.6, 0, .26, 1.1, "i"), -2.0, alpha=K([0, 0], [.25, 0], [.26, 1]))],
  [[1.2, 7.9, 4.4], [1.1, 7.7, 4.2]], [[0, 8.6, -2], [0, 8.2, -2]], fov=46, kicks=[.25], o={"slashes": [[.18, 540, 820, 420, -2.4, .4, "#ffffff"]], "hits": [[.25, [.5, 8.6, -2.0], .8, "#ff5a3a"]], "bloom": .45}, sfx=[["whoosh", .15], ["crack", .25], ["roar", .27]])
J("L12", "heianRain", [TS(0, 7.2, -1.4, expr="shout", arms="slash", hold="tachi", shake=.2)], [[.2, 8.4, .4], [.2, 8.4, .1]], [[0, 8.5, -1.4], [0, 8.5, -1.4]], fov=38, kicks=[.1], o={"slashes": [[.05, 540, 900, 380, .3, -2.6, "#ffe8c8"]], "bloom": .7}, sfx=[["whoosh", .05], ["hit", .1]])
J("L13", "kitanoNight", [TS(0, A(9, 4.6, 0, .6, "i"), 0, expr="fierce", arms="guard", hold="tachi", legs="crouch"), ONI(A(0, -14, .6, 2.6), A(10, 18, .6, 2.6), -14, expr="cry", noArmR=1)],
  [[0, 5.4, 6.5], [0, 5.8, 6.0]], [[0, 5.2, 0], [-3, 7.5, -8]], fov=50, kicks=[.6], o={"label": "KITANO SHRINE", "labelAt": .8, "hits": [[.6, [0, 4.6, 0], 1.0, "#ffd8a0"]]}, sfx=[["thump", .6], ["roar", 1.0]])

# ================= the chest, and the aunt =================
J("L14", "tsunaHouse", [TS(-.8, 0, .4, expr="serious", arms="hold", look=[1, -1]), ARM(0, .55, -1.0, glow=.4)], [[.3, 1.9, 4.8], [.2, 1.8, 4.4]], [[0, .7, -1], [0, .7, -1]], fov=44, music="kotodread", sfx=[["clank", .5]])
J("@L14.2", "heianDusk", [AUNT(0, 0, A(-6, 1.5, 0, 4, "lin"), walk=1, walkRate=3.5, expr="smile", arms="clasp")], [[1.6, 1.0, 5.2], [1.5, 1.0, 4.6]], [[0, 1.0, -2], [0, 1.0, 0]], fov=44, sfx=[["wind", 0]])
J("L15", "tsunaHouse", [AUNT(0, 0, 1.4, expr="smile", arms="clasp", look=[-1, 0])], [[.4, 1.1, 3.0], [.4, 1.1, 2.8]], [[0, 1.05, 1.4], [0, 1.05, 1.4]], fov=38, o={"dof": .008})
J("@L15.2", "tsunaHouse", [TS(-.9, 0, .2, expr="worry", arms="relaxed", look=[1, 0]), AUNT(.9, 0, .4, expr="smile", arms="offer", look=[-1, 0])], [[0, 1.4, 5.4], [0, 1.4, 5.1]], [[0, 1.0, 0], [0, 1.0, 0]], fov=44)
J("L16", "tsunaHouse", [TS(-.9, 0, .2, expr="serious", arms="relaxed"), AUNT(.9, 0, .4, expr="smile", arms="reach", look=[-1, -1]), ARM(0, .55, -1.0, glow=A(.4, 1, 0, 1))], [[0, 2.0, 4.6], [0, 2.1, 4.3]], [[0, .7, -.6], [0, .7, -.6]], fov=42, sfx=[["riser", 0]])
J("@L16.2", "tsunaHouse", [AUNT(.9, 0, .4, expr="smug", arms="grab", look=[-1, -1], alpha=K([0, 1], [.35, 1], [.4, 0])), ONI(.9, 0, .2, expr="roar", arms="grab", noArmR=1, alpha=K([0, 0], [.35, 0], [.4, 1]))],
  [[2.2, 1.3, 3.2], [2.0, 1.3, 2.9]], [[.9, 1.4, .3], [.9, 1.6, .3]], fov=44, kicks=[.38], o={"gray": A(0, .5, 0, .35), "hits": [[.38, [.9, 1.3, .4], 1.1, "#c83a3a"]]}, sfx=[["braam", .36]])
J("L17", "tsunaHouse", [ONI(.4, 0, -.2, expr="roar", arms="up", noArmR=1, shake=.2)], [[.2, .7, 2.4], [.2, .75, 2.1]], [[.4, 2.4, -.2], [.4, 2.5, -.2]], fov=44, music="taiko", kicks=[.1], o={"bloom": .7}, sfx=[["roar", .05]])
J("L18", "tsunaHouse", [ONI(.4, A(0, 4.6, .3, 1.0, "i"), -.6, expr="roar", arms="up"), ARM(1.1, A(2.4, 7.0, .3, 1.0, "i"), -.5, h=.6), TS(-1.4, 0, .8, expr="shock", arms="guard", hold="tachi")], [[0, 1.2, 4.6], [0, 2.0, 4.4]], [[.2, 1.8, -.5], [.2, 3.6, -.5]], fov=50,
  kicks=[.7], o={"hits": [[.7, [.4, 3.6, -.6], 1.6, "#ffd8a0"]], "bloom": .6}, sfx=[["smash", .7], ["roar", .75]])
J("@L18.2", "heianDusk", [ONI(A(0, 6, 0, 1.6), A(6, 14, 0, 1.6), -20, expr="roar", arms="up"), ARM(A(.8, 6.8, 0, 1.6), A(8.4, 16.4, 0, 1.6), -19.9, h=.6)], [[0, 2, 8], [0, 2.4, 7]], [[0, 6, -20], [3, 10, -20]], fov=52, sfx=[["wind", 0]])

# ================= the sword is still here =================
J("L19", "kyoto", CROWD_B + HOSTS("worry", "chest", "calm"), [[-.35, .9, 1.9], [-.3, .9, 1.8]], [[0, .85, .75], [0, .85, .75]], fov=38, tr="whip", music="hush", o={"dof": .008}, sfx=[["whoosh", 0]])
J("L20", "kitano", SHRINE + [MIO(x=-.5, z=3.5, expr="wide", hands="chest", look=[0, -1]), KON(x=.4, z=3.3, expr="calm", look=[0, -1])], [[0, 2.6, 10], [0, 1.6, 7.5]], [[0, 2.4, -18], [0, 2.0, -18]], fov=48, tr="flash", music="kotohope", o={"label": "KITANO TENMANGU", "labelAt": .3}, sfx=[["bell", .2]])
J("@L20.3", "kitano", SHRINE + [MIO(x=-.5, z=3.5, expr="smile", hands="chest", look=[1, 0]), KON(x=.4, z=3.3, expr="smug", look=[-1, 0])], [[.6, .9, 5.6], [.5, .9, 5.3]], [[0, .8, 3.4], [0, .8, 3.4]], fov=40, o={"dof": .006})
J("L21", "kyoto", CROWD_B + HOSTS("worry", "chest", "smug"), [[-1.1, .7, 1.9], [-1.0, .7, 1.75]], [[.05, .5, -.25], [.05, .5, -.25]], fov=40, music="koto", tr="whip", o={"dof": .008}, sfx=[["whoosh", 0]])
J("L22", "kyoto", CROWD_B + [MIO(expr="scared", hands="chest", shake=.15, look=[1, -.3]), KON(expr="smug", look=[-1, -.2])], [[0, .95, 2.3], [0, 1.6, 4.6]], [[0, .75, 0], [0, .9, -2]], fov=42, sfx=[["wind", 0]])

ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "HE CUT OFF A DEMON'S ARM...", "sub": "AND IT CAME BACK FOR IT", "until": "L02"},
      "gaps": dict({f"L{i:02d}": 0.12 for i in range(1, 23)}, L02=0.25, L06=0.2, L08=0.25, L12=0.3, L13=0.25, L17=0.25, L18=0.35, L20=0.3), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/jp18-tsuna.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
