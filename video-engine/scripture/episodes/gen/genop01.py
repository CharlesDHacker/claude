import json
# OP01 prototype: "He stabbed himself" - Katakuri vs Luffy (Whole Cake Island). Paper-doll characters, toon 3D props, narration only.
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def C(c, x, z=0, h=1.45, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h}, **k)
LU = lambda x=-.7, z=.5, **k: C("luffy@wci", x, z, 1.45, k=k.pop("k", "lu"), **k)
KA = lambda x=.9, z=-.7, **k: C("katakuri", x, z, 3.2, k=k.pop("k", "ka"), **k)
FL = lambda x=0, z=0, **k: C("flampe", x, z, 1.15, k=k.pop("k", "fl"), **k)
WIDE = [[[0, 1.7, 7.4], [0, 1.6, 6.8]], [[0, 1.5, 0], [0, 1.5, 0]]]

# ===== N01 cold open: he stabs himself, mid-fight
J("N01", "mirro", [KA(x=.2, z=0, hold="mogura", holdAng=1.2, poses=[[0, "hold"], [1.0, "stab"]], exprs=[[0, "determined"], [1.0, "hurt"]])], [[.6, 2.3, 4.2], [.4, 2.4, 3.6]], [[0, 2.6, 0], [0, 2.7, 0]], fov=46,
  music="battle", kicks=[1.05], o={"slashes": [[1.05, 600, 1100, 240, -1.2, .6, "#ff6a6a"]], "impact": {"text": "?!", "at": 1.1, "y": 600, "s": 1.6, "d": .8}}, sfx=[["hit", 1.05], ["boom", 1.07]])
J("@N01.3", "mirro", [LU(x=0, z=0, expr="shock", arms="cheeks", legs="ready")], [[0, 1.0, 2.6], [0, 1.0, 2.3]], [[0, .95, 0], [0, .95, 0]], fov=44, tr="whip", sfx=[["whoosh", 0]])

# ===== N02 who he is
J("N02", "chateau", [], [[0, 2.5, 18], [0, 3.5, 12]], [[0, 9, -40], [0, 11, -40]], fov=50, tr="flash", o={"label": "WHOLE CAKE ISLAND", "labelAt": .2}, sfx=[["sparkle", .1]])
J("@N02.1", "mirro", [KA(x=0, z=0, hold="mogura", arms="hold", expr="serious")], [[0, .8, 5.2], [0, .9, 4.6]], [[0, 2.8, 0], [0, 2.9, 0]], fov=48, tr="whip", o={"label": "CHARLOTTE KATAKURI", "labelAt": .1}, sfx=[["whoosh", 0], ["boom", .1]])
J("@N02.2", "mirro", [KA(x=0, z=0, hold="mogura", arms="hold", expr="smug")], [[0, 2.6, 3.4], [0, 2.7, 3.1]], [[0, 2.9, 0], [0, 2.9, 0]], fov=42, kicks=[.1], o={"impact": {"text": "1 BILLION+ BOUNTY", "at": .1, "y": 760, "s": 1.0, "col": "#ffd23f"}}, sfx=[["hit", .1]])
J("@N02.3", "mirro", [KA(x=0, z=0, arms="cross", expr="confident")], [[1.6, 1.2, 5.6], [1.2, 1.3, 5.2]], [[0, 2.2, 0], [0, 2.2, 0]], fov=46, o={"impact": {"text": "NEVER ON HIS BACK", "at": .3, "y": 760, "s": .95}}, sfx=[["boom", .3]])

# ===== N03 the mouth nobody has seen
J("N03", "mirro", [KA(x=0, z=0, arms="idle", expr="serious")], [[0, 3.0, 2.6], [0, 3.0, 1.9]], [[0, 2.95, 0], [0, 2.95, 0]], fov=40, hand=.01, o={"bloom": .3}, sfx=[["heartbeat", 0]])
# ===== N03b mocked as a kid; the scarf
KIDS = [C("base", -.9, .3, 1.05, k="b1", arms="point", expr="laugh", ph=1), C("base", .9, .2, 1.0, k="b2", arms="cheer", expr="laugh", ph=2.3)]
J("N03b", "snackroom", KIDS + [C("katakuri", 0, -.4, 1.25, k="kid", unmask=1, arms="sad", expr="cry")], [[0, 1.0, 4.2], [0, 1.0, 3.8]], [[0, .7, 0], [0, .7, 0]], fov=46, tr="fade", music="sorrow", o={"drawn": 1, "bloom": .2}, sfx=[["riser", .5]])
J("@N03b.2", "snackroom", [C("katakuri", 0, 0, 1.25, k="kid2", poses=[[0, "sad"], [.6, "face"], [1.4, "fists"]], exprs=[[0, "sad"], [1.4, "determined"]])], [[0, .95, 2.4], [0, .95, 2.1]], [[0, .9, 0], [0, .9, 0]], fov=44, sfx=[["whoosh", .6]])
J("@N03b.4", "mirro", [KA(x=0, z=0, arms="fists", expr="angry")], [[0, 2.2, 4.0], [0, 2.4, 3.6]], [[0, 2.6, 0], [0, 2.7, 0]], fov=44, kicks=[.2], o={"impact": {"text": "NEVER WEAK", "at": .2, "y": 760}}, sfx=[["boom", .2]])

# ===== N04 trapped in the Mirror World
J("N04", "mirro", [LU(x=A(-1.5, -.6, 0, .6, "o"), z=.5, legPoses=[[0, "jump"], [.5, "crouch"], [1.0, "ready"]], jump=K([0, .6], [.45, 0]), poses=[[0, "up"], [.5, "knees"], [1.0, "fists"]], exprs=[[0, "surprised"], [1.0, "determined"]]), KA(arms="cross", expr="serious")],
  WIDE[0], WIDE[1], fov=48, tr="whip", music="battle", o={"label": "MIRRO-WORLD", "labelAt": .3}, sfx=[["whoosh", 0], ["hit", .5]])
# ===== N05 future sight
J("N05", "mirro", [LU(x=-.5, z=.3, legPoses=[[0, "ready"]], poses=[[0, "fists"], [.3, "punch"], [1.0, "fists"]], stretch=K([0, 1], [.35, 1], [.5, 2.4], [.9, 1]), haki="arms", expr="shout"),
  KA(x=A(.2, 1.0, .25, .5, "o"), z=-.4, arms="cross", expr="smug", observe=1), KA(x=1.2, z=-.45, k="ghost", arms="cross", expr="smug", observe=1, alpha=K([0, 0], [.1, .4], [.4, .4], [.55, 0]))], [[0, 1.6, 6.4], [0, 1.6, 6.0]], [[.3, 1.5, 0], [.3, 1.5, 0]], fov=46,
  o={"impact": {"text": "FUTURE SIGHT", "at": .5, "y": 700, "col": "#d880ff"}}, sfx=[["whoosh", .4], ["sparkle", .5]])
J("@N05.3", "mirro", [LU(x=0, z=0, legPoses=[[0, "ready"]], poses=[[0, "punch"], [.35, "fists"], [.7, "punch"], [1.05, "strain"]], stretch=K([0, 1], [.15, 2.2], [.35, 1], [.75, 2.2], [1.0, 1]), haki="arms", exprs=[[0, "shout"], [1.05, "strain"]])], [[-.4, 1.0, 3.0], [-.3, 1.0, 2.7]], [[.3, .95, 0], [.3, .95, 0]], fov=44, tr="whip", sfx=[["whoosh", .1], ["whoosh", .7]])

# ===== N06 hiding; the secret
J("N06", "mirro", [LU(x=A(-2.2, -.2, 0, 2.6, "lin"), z=-4.0, view="side", walk=1, walkRate=6, lean=.18, arms="hold", expr="worry")], [[1.2, 1.2, 0], [.8, 1.1, -.6]], [[-1, .8, -4], [0, .8, -4.5]], fov=46, sfx=[["whoosh", .2]])
J("@N06.2", "snackroom", [LU(x=-1.1, z=1.0, arms="cheeks", expr="surprised", legs="crouch", k="lu6")], [[-1.8, 1.0, 3.6], [-1.6, 1.0, 3.3]], [[0, .9, -1], [0, .9, -1]], fov=46, tr="whip", sfx=[["sparkle", .1]])

# ===== N07 on his back, mouth open, donuts
KLIE = lambda **k: C("katakuri", .1, -.45, 2.9, y=-.98, k="klie", unmask=1, roll=1.5, **k)
J("N07", "snackroom", [KLIE(arms="eat", hold="donut", expr="munch")], [[0, 2.6, 3.6], [0, 2.4, 3.2]], [[0, .9, -1], [0, .9, -1]], fov=48, music="warm", o={"impact": {"text": "ON HIS BACK", "at": .3, "y": 560, "col": "#ffd23f", "s": 1.0}}, sfx=[["sparkle", .2]])
J("@N07.2", "snackroom", [KLIE(arms="eat", hold="donut", expr="munch")], [[-.6, 1.4, .9], [-.5, 1.45, .75]], [[-.6, .95, -1], [-.6, .95, -1]], fov=44, kicks=[.2], sfx=[["hit", .2]])
J("@N07.4", "snackroom", [KLIE(arms="eat", hold="donut", expr="munch"), LU(x=-2.4, z=.8, arms="cheeks", expr="shock", legs="crouch", k="lu7")], [[0, 1.8, 4.4], [0, 1.8, 4.1]], [[-.6, .9, -.6], [-.6, .9, -.6]], fov=46, o={"impact": {"text": "DONUTS", "at": .2, "y": 640, "col": "#f27aa8"}}, sfx=[["boom", .2]])
# ===== N08 the perfect man was an act
J("N08", "snackroom", [KLIE(arms="cheeks", expr="shock", sweat=1)], [[-.4, 1.6, 1.4], [-.4, 1.6, 1.2]], [[-.5, .9, -1], [-.5, .9, -1]], fov=44, kicks=[.6], o={"impact": {"text": "AN ACT", "at": .7, "y": 700, "s": 1.3}}, sfx=[["boom", .7]])

# ===== N09 Flampe's needles
J("N09", "mirro", [FL(x=0, z=0, arms="point", expr="evil"), C("base", -.7, -.4, 1.4, k="sn1", arms="point", expr="evil"), C("base", .7, -.5, 1.4, k="sn2", arms="point", expr="smug")], [[0, 1.0, 3.6], [0, 1.0, 3.2]], [[0, .8, 0], [0, .8, 0]], fov=46, tr="whip", music="dread", o={"label": "FLAMPE", "labelAt": .1}, sfx=[["whoosh", 0]])
J("@N09.2", "mirro", [LU(x=0, z=0, legPoses=[[0, "ready"], [.3, "crouch"]], poses=[[0, "fists"], [.3, "strain"]], exprs=[[0, "determined"], [.3, "hurt"]], lean=K([0, 0], [.35, .12]))], [[0, 1.1, 2.8], [0, 1.1, 2.6]], [[0, .9, 0], [0, .9, 0]], fov=44, kicks=[.3, .6],
  o={"slashes": [[.28, 300, 700, 900, -.1, .05, "#c8f0ff"], [.55, 900, 640, 900, 3.2, 3.05, "#c8f0ff"]]}, sfx=[["hit", .3], ["hit", .6]])
J("@N09.4", "mirro", [FL(x=0, z=0, arms="cheer", expr="laugh")], [[0, .9, 2.2], [0, .9, 2.0]], [[0, .7, 0], [0, .7, 0]], fov=44)

# ===== N10 he sees it, and he's furious at her
J("N10", "mirro", [KA(x=0, z=0, arms="idle", expr="serious", hold="mogura")], [[0, 2.9, 2.6], [0, 2.95, 2.3]], [[0, 2.95, 0], [0, 2.95, 0]], fov=40, music="battle", sfx=[["heartbeat", 0]])
J("@N10.2", "mirro", [KA(x=0, z=0, arms="fists", expr="furious", hold="mogura", shake=.3)], [[0, 2.9, 2.2], [0, 2.95, 2.0]], [[0, 2.95, 0], [0, 2.95, 0]], fov=40, kicks=[.1], o={"impact": {"text": "FURIOUS", "at": .1, "y": 720}}, sfx=[["boom", .1]])
J("@N10.3", "mirro", [FL(x=0, z=0, arms="cheeks", expr="scared")], [[0, .9, 2.0], [0, .9, 1.8]], [[0, .7, 0], [0, .7, 0]], fov=44, tr="whip", sfx=[["whoosh", 0]])
# ===== N11 his own spear into himself
J("N11", "mirro", [KA(x=0, z=0, hold="mogura", holdAng=1.2, poses=[[0, "hold"], [.9, "stab"]], exprs=[[0, "determined"], [.9, "hurt"]]), LU(x=-1.4, z=.8, arms="cheeks", expr="shock", legs="ready")], WIDE[0], WIDE[1], fov=48, kicks=[.95],
  o={"slashes": [[.95, 620, 1080, 220, -1.2, .6, "#ff5a5a"]], "blasts": [[.3, 2.0, .2, .95]]}, sfx=[["hit", .95], ["boom", .97]])
J("@N11.2", "mirro", [KA(x=0, z=0, hold="mogura", holdAng=1.2, arms="stab", expr="serious")], [[.5, 2.6, 3.4], [.4, 2.6, 3.1]], [[0, 2.5, 0], [0, 2.5, 0]], fov=42, o={"impact": {"text": "FAIR AGAIN", "at": .3, "y": 760}}, sfx=[["boom", .3]])

# ===== N12 Luffy learns future sight
J("N12", "mirro", [LU(x=0, z=0, legPoses=[[0, "crouch"], [1.0, "ready"]], poses=[[0, "strain"], [1.0, "fists"]], exprs=[[0, "strain"], [1.0, "determined"]], observe=K([0, 0], [1.3, 0], [1.4, 1])), LU(x=.25, z=-.05, k="lghost", legs="ready", arms="fists", expr="determined", observe=1, alpha=K([0, 0], [1.4, 0], [1.8, .4], [2.6, .4], [3.0, 0]))], [[0, 1.1, 3.0], [0, 1.1, 2.6]], [[0, 1.0, 0], [0, 1.0, 0]], fov=44, o={"bloom": .6}, sfx=[["riser", .2], ["sparkle", 1.6]])

# ===== N13 Gear Fourth, Snakeman, King Cobra
J("N13", "mirro", [LU(x=-.4, z=0, legPoses=[[0, "ready"], [1.6, "wide"]], gear="snakeman", poses=[[0, "fists"], [1.2, "windup"], [1.8, "punch"]], stretch=K([0, 1], [1.8, 1], [2.05, 5.0]), exprs=[[0, "fierce"], [1.8, "shout"]])],
  [[0, 1.1, 3.8], [.3, 1.1, 3.4]], [[-.3, 1.0, 0], [.2, 1.0, 0]], fov=48, kicks=[1.9, 2.0], tr="flash",
  o={"speed": {"k": K([0, 0], [1.8, 0], [1.9, 1], [2.6, 1]), "cx": 540, "cy": 900}, "impact": {"text": "KING COBRA!", "at": 1.9, "y": 640, "col": "#ff3a26", "s": 1.4, "d": 1.2}, "bloom": .7}, sfx=[["roar", 1.8], ["boom", 1.95], ["boom", 2.1]])
# ===== N14 he finally lies on his back
J("N14", "mirro", [C("katakuri", 0, 0, 3.2, y=K([0, 0], [1.6, -1.75]), k="kfall", unmask=0, arms="idle", expr="hurt", roll=K([0, 0], [1.6, 1.5], e="io"))], [[0, 2.0, 6.4], [0, 2.0, 5.8]], [[0, 1.4, 0], [0, 1.2, 0]], fov=46, music="hope", kicks=[1.6], o={"blasts": [[0, .3, 0, 1.65]]}, sfx=[["boom", 1.65]])
# ===== N15 he'd rather lose fair (callback to the opening)
J("N15", "mirro", [C("katakuri", 0, -.2, 3.2, y=-1.75, k="kfall2", roll=1.5, arms="idle", expr="closed"), LU(x=-1.4, z=.8, arms="hips", expr="smile", legs="wide", k="lu15")], WIDE[0], WIDE[1], fov=48, sfx=[["sparkle", .3]])
J("@N15.3", "mirro", [KA(x=.2, z=0, hold="mogura", holdAng=1.2, arms="stab", expr="hurt", k="ka_end")], [[.6, 2.3, 4.2], [.5, 2.35, 3.9]], [[0, 2.6, 0], [0, 2.65, 0]], fov=46)

ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "HE STABBED HIMSELF...", "sub": "IN A FIGHT HE WAS WINNING?!", "until": "N02"},
      "gaps": dict({l: 0.12 for l in ["N01", "N02", "N03", "N03b", "N04", "N05", "N06", "N07", "N08", "N09", "N10", "N11", "N12", "N13", "N14", "N15"]}, N03b=.3, N08=.25, N13=.3, N14=.35), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/op01-katakuri.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
