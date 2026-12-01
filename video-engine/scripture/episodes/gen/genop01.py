import json
# OP01 prototype: "He stabbed himself" - Katakuri vs Luffy (Whole Cake Island). Paper-doll characters, toon 3D props, narration only.
# Fight grammar taken from the reference at 20 fps: anticipation (0.15-0.4 s) -> strike in 1-2 frames with a smear -> 1-2 frame inverted impact frame
# -> starburst, rings, radial lines, debris -> hold the follow-through -> cut to the victim's reaction. Cuts land every ~1 s.
# Future sight = the frame drains to gray with the 'foresight' sound. No big words on screen; the captions carry the text.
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
KA = lambda x=.9, z=-.7, **k: C("katakuri", x, z, 3.2, k=k.pop("k", "ka"), **{"hold": "mogura", **k})          # he always has Mogura
FL = lambda x=0, z=0, **k: C("flampe", x, z, 1.15, k=k.pop("k", "fl"), **k)
# side-view fighters on wide cards (room for rubber stretches): Luffy faces right, Katakuri faces left
LUS = lambda x=-.8, z=0, **k: C("luffy@wci", x, z, 1.45, k=k.pop("k", "lus"), view="side", wide=True, **k)
KAS = lambda x=1.15, z=-.2, **k: C("katakuri", x, z, 3.2, k=k.pop("k", "kas"), view="side", flip=True, wide=True, **{"hold": "mogura", "holdAlong": 1, **k})
TWO = [[[.2, 1.7, 8.6], [.1, 1.7, 8.2]], [[.2, 1.55, 0], [.1, 1.55, 0]]]          # side two-shot
LOWTWO = [[[-.2, .7, 6.4], [0, .75, 6.0]], [[.2, 1.6, 0], [.2, 1.7, 0]]]          # low two-shot (Katakuri towers)
KFACE = [.95, 2.78, -.2]; LBODY = [-.75, .95, 0]; LBACK = [-1.0, .95, 0]
WIDE = [[[0, 1.7, 7.4], [0, 1.6, 6.8]], [[0, 1.5, 0], [0, 1.5, 0]]]

# ===== N01 cold open: he stabs himself, mid-fight
J("N01", "mirro", [KA(x=.2, z=0, hold="mogura", holdAng=1.2, poses=[[0, "hold"], [.75, "windup"], [1.0, "stab"]], exprs=[[0, "determined"], [.75, "grit"], [1.02, "pain"]], dmg=K([1.0, 0], [1.1, .55]), shake=K([1.0, 0], [1.05, .4], [1.6, 0]))],
  [[.6, 2.3, 4.2], [.4, 2.4, 3.5]], [[0, 2.6, 0], [0, 2.7, 0]], fov=46, music="battle",
  o={"hits": [[1.02, [.15, 1.7, .1], .9, "#ff4a4a"]], "dof": .003}, sfx=[["whoosh", .8], ["punch", 1.02], ["boom", 1.04]])
J("@N01.1", "mirro", [LUS(poses=[[0, "jab"]], legs="lunge", haki="arms", stretch=1.6, exprs=[[0, "fierce"], [.25, "shock"]], dmg=.3),
  KAS(arms="clutch", legs="hit", expr="pain", dmg=.55)], TWO[0], TWO[1], fov=44, tr="whip", o={"gray": K([0, .6], [.3, 0])}, sfx=[["whoosh", 0]])
J("@N01.3", "mirro", [KA(x=0, z=0, arms="clutch", hold="mogura", holdAng=1.2, exprs=[[0, "pain"], [.5, "grit"]], dmg=.55)], [[-.3, 1.9, 2.4], [-.25, 2.0, 2.2]], [[0, 2.75, 0], [0, 2.78, 0]], fov=40, o={"dof": .007}, sfx=[["heartbeat", .1]])

# ===== N02 who he is
J("N02", "chateau", [], [[0, 2.5, 18], [0, 3.5, 12]], [[0, 9, -40], [0, 11, -40]], fov=50, tr="flash", sfx=[["sparkle", .1]])
J("@N02.1", "mirro", [KA(x=0, z=0, hold="mogura", poses=[[0, "hold"], [.35, "hammer"], [.85, "chop"]], exprs=[[0, "serious"], [.85, "angry"]])], [[0, .5, 5.4], [0, .6, 4.8]], [[0, 2.8, 0], [0, 2.9, 0]], fov=50, tr="whip",
  o={"hits": [[.9, [.9, .1, .5], 1.0, "#ffe14a"]]}, sfx=[["whoosh", .6], ["punch", .9], ["boom", .92]])
J("@N02.2", "mirro", [KA(x=0, z=0, arms="hold", exprs=[[0, "serious"], [1.1, "smug"]])], [[2.2, 1.6, 5.0], [1.0, 2.0, 4.4]], [[0, 2.4, 0], [0, 2.6, 0]], fov=44, o={"dof": .003}, sfx=[["sparkle", .3]])
J("@N02.3", "mirro", [KA(x=0, z=0, arms="hold", legs="wide", expr="confident")], [[0, 1.6, 9.0], [0, 1.7, 8.0]], [[0, 1.8, 0], [0, 1.8, 0]], fov=46)
J("@N02.4", "mirro", [KA(x=0, z=0, arms="hold", legs="wide", exprs=[[0, "confident"], [.7, "smug"]])], [[.4, .25, 3.2], [.3, .3, 2.9]], [[0, 1.5, 0], [0, 1.7, 0]], fov=54, kicks=[.6], sfx=[["stomp", .6]])

# ===== N03 the mouth nobody has seen: a close face with small glances
J("N03", "mirro", [KA(x=0, z=0, arms="idle", exprs=[[0, "serious"], [1.1, "tired"], [1.9, "serious"]], look=K([0, 0], [.9, 0], [1.1, -.8], [1.9, -.8], [2.1, .4]))], [[0, 2.95, 2.4], [0, 2.95, 1.8]], [[0, 2.92, 0], [0, 2.92, 0]], fov=40, hand=.01, o={"bloom": .3, "dof": .008}, sfx=[["heartbeat", 0]])
# ===== N03b mocked as a kid; the scarf
KIDS = [C("base", -.9, .3, 1.05, k="b1", arms="point", expr="laugh", ph=1), C("base", .9, .2, 1.0, k="b2", arms="cheer", expr="laugh", ph=2.3)]
J("N03b", "snackroom", KIDS + [C("katakuri", 0, -.4, 1.25, k="kid", unmask=1, poses=[[0, "sad"], [.9, "face"]], exprs=[[0, "sad"], [.9, "cry"]])], [[0, 1.0, 4.2], [0, 1.0, 3.8]], [[0, .7, 0], [0, .7, 0]], fov=46, tr="fade", music="sorrow", o={"drawn": 1, "bloom": .2}, sfx=[["riser", .5]])
J("@N03b.2", "snackroom", [C("katakuri", 0, 0, 1.25, k="kid2", poses=[[0, "sad"], [.6, "face"], [1.4, "fists"]], exprs=[[0, "sad"], [1.4, "determined"]])], [[0, .95, 2.4], [0, .95, 2.1]], [[0, .9, 0], [0, .9, 0]], fov=44, o={"dof": .005}, sfx=[["whoosh", .6]])
J("@N03b.4", "mirro", [KA(x=0, z=0, poses=[[0, "idle"], [.25, "fists"]], exprs=[[0, "serious"], [.25, "angry"]], shake=K([.25, 0], [.3, .25], [.8, 0]))], [[0, 2.2, 4.0], [0, 2.4, 3.6]], [[0, 2.6, 0], [0, 2.7, 0]], fov=44, kicks=[.25], sfx=[["boom", .25]])

# ===== N04 trapped in the Mirror World
J("N04", "mirro", [LU(x=A(-1.5, -.6, 0, .6, "o"), z=.5, legPoses=[[0, "jump"], [.5, "crouch"], [.9, "ready"]], jump=K([0, .8], [.48, 0]), roll=K([0, -.6], [.45, 0]), poses=[[0, "flail"], [.5, "knees"], [.9, "fists"]], exprs=[[0, "shock"], [.5, "strain"], [.9, "determined"]])],
  [[0, 1.2, 5.0], [0, 1.1, 4.6]], [[-.6, .9, 0], [-.6, .9, 0]], fov=48, tr="whip", music="battle", o={"hits": [[.5, [-.6, .05, .5], .55, "#ffffff"]]}, sfx=[["whoosh", 0], ["stomp", .5]])
J("@N04.1", "mirro", [KA(x=0, z=0, arms="hold", exprs=[[0, "closed"], [.35, "serious"]], look=-.3)], [[-.5, 1.4, 3.4], [-.4, 1.6, 3.1]], [[0, 2.7, 0], [0, 2.8, 0]], fov=44, o={"dof": .005}, sfx=[["heartbeat", .2]])
J("@N04.2", "mirro", [LUS(legs="ready", arms="guard", bounce=.7, expr="determined"), KAS(legs="ready", arms="guard", expr="serious")],
  [[1.5, 2.6, 9.6], [.2, 1.8, 8.6]], TWO[1], fov=46, sfx=[["whoosh", .1]])

# ===== N05 future sight: gray vision of the next seconds, then reality catches up
J("N05", "mirro", [KA(x=0, z=0, arms="guard", exprs=[[0, "serious"], [.5, "determined"]])], [[0, 2.85, 1.9], [0, 2.85, 1.6]], [[0, 2.82, 0], [0, 2.82, 0]], fov=38,
  o={"gray": K([0, 0], [.35, 0], [.6, 1]), "dof": .008}, sfx=[["foresight", .1]])
J("@N05.1", "mirro", [LUS(poses=[[0, "guard"]], legs="ready", haki="arms", expr="fierce"), KAS(legs="ready", arms="guard", expr="serious"),
  KAS(k="kghost", legPoses=[[0, "ready"], [.2, "hit"]], poses=[[0, "guard"], [.2, "dodge"]], x=K([0, 1.15], [.4, 1.7]), lean=K([0, 0], [.3, -.15]), alpha=.4, expr="smug")], TWO[0], TWO[1], fov=44, o={"gray": 1}, sfx=[["whoosh", .2]])
J("@N05.2", "mirro", [LUS(poses=[[0, "guard"], [.12, "jab"], [.6, "guard"]], legPoses=[[0, "ready"], [.12, "lunge"], [.6, "ready"]], haki="arms", stretch=K([.1, 1], [.2, 2.6], [.5, 2.6], [.65, 1]), exprs=[[0, "fierce"], [.4, "shock"]]),
  KAS(legPoses=[[0, "ready"], [.1, "hit"]], poses=[[0, "guard"], [.1, "dodge"]], x=K([0, 1.15], [.25, 1.7]), lean=K([0, 0], [.2, -.15]), exprs=[[0, "serious"], [.2, "smug"]])],
  TWO[0], TWO[1], fov=44, o={"gray": K([0, 1], [.1, 0]), "hits": [[.22, [1.8, 1.25, -2.5], .5, "#ffffff"]]}, sfx=[["rubber", .12], ["whoosh", .18]])
J("@N05.3", "mirro", [LUS(poses=[[0, "guard"], [.1, "gatling"]], legPoses=[[0, "ready"], [.1, "lunge"]], haki="arms", gatling=K([0, 0], [.12, 1], [.85, 1]), exprs=[[0, "fierce"], [.1, "battlecry"]]),
  KAS(legs="ready", poses=[[0, "dodge"], [.25, "guard"], [.45, "dodge"], [.65, "guard"]], lean=K([0, 0], [.2, -.18], [.35, .05], [.55, -.2], [.75, 0]), x=K([0, 1.6], [.2, 1.75], [.4, 1.55], [.6, 1.8]), expr="smug")],
  [[-1.9, 1.3, 5.6], [-1.6, 1.3, 5.2]], [[.5, 1.5, 0], [.5, 1.5, 0]], fov=46, sfx=[["rubber", .1], ["whoosh", .2], ["whoosh", .4], ["whoosh", .6], ["whoosh", .8]])
J("@N05.3+0.9", "mirro", [KA(x=0, z=0, arms="hold", hole=K([0, 0], [.15, 1], [.6, 1], [.8, 0]), expr="smug")], [[0, 2.2, 5.0], [0, 2.2, 4.6]], [[0, 2.1, 0], [0, 2.1, 0]], fov=44,
  o={"streaks": [[.18, -200, 1020, 1300, 1000, 110, "#1c1418"], [.2, -200, 960, 1300, 950, 16, "#ffffff"], [.22, -200, 1090, 1300, 1080, 16, "#ffffff"]], "speed": {"k": K([0, 0], [.15, .8], [.6, 0]), "cx": 540, "cy": 1000}}, sfx=[["whoosh", .15]])
J("@N05.4", "mirro", [LUS(poses=[[0, "jab"], [.42, "recoil"]], legPoses=[[0, "lunge"], [.42, "hit"]], haki="arms", x=K([.42, -.8], [.8, -1.75], e="o"), roll=K([.42, 0], [.7, .3]), exprs=[[0, "fierce"], [.42, "pain"]], dmg=K([.4, .3], [.45, .6])),
  KAS(poses=[[0, "guard"], [.15, "pullback"], [.38, "thrust"], [.9, "guard"]], legPoses=[[0, "ready"], [.38, "lunge"]], aim=1.75, stretch=K([.35, 1], [.42, 1.9], [.8, 1.9], [1.0, 1]), exprs=[[0, "serious"], [.38, "angry"]])],
  TWO[0], TWO[1], fov=44, o={"hits": [[.42, LBODY, 1.0, "#ffe14a"]]}, sfx=[["whoosh", .3], ["punch", .42], ["boom", .44]])

# ===== N06 he runs; tumbles into the secret room
J("N06", "mirro", [LU(x=A(-2.2, 1.4, 0, 1.4, "lin"), z=-1.0, view="side", run=1, lean=.1, k="lurun", dmg=.6, expr="worry")], [[0, 1.3, 4.6], [.5, 1.25, 4.2]], [[-.5, 1.0, -1], [.8, 1.0, -1]], fov=46, tr="whip", sfx=[["whoosh", .2]])
J("@N06.1", "snackroom", [LU(x=A(-2.6, -1.1, 0, .9, "o"), z=1.0, k="lu6r", legPoses=[[0, "jump"], [.8, "crouch"]], jump=K([0, .5], [.4, .7], [.8, 0]), roll=K([0, 0], [.8, -6.28]), poses=[[0, "flail"], [.8, "knees"]], exprs=[[0, "shock"], [.8, "dazed"]], dmg=.6)],
  [[-1.8, 1.1, 4.2], [-1.6, 1.0, 3.8]], [[-1, .8, -1], [-1, .8, -1]], fov=48, tr="whip", o={"hits": [[.82, [-1.1, .05, 1.0], .5, "#ffffff"]]}, sfx=[["whoosh", .1], ["stomp", .82]])
J("@N06.2", "snackroom", [LU(x=-1.1, z=1.0, poses=[[0, "knees"], [.5, "cheeks"]], exprs=[[0, "dazed"], [.5, "surprised"]], legs="crouch", k="lu6", dmg=.6, look=K([0, 0], [.5, .8]))], [[-1.8, 1.0, 3.6], [-1.6, 1.0, 3.3]], [[0, .9, -1], [0, .9, -1]], fov=46, o={"dof": .004}, sfx=[["sparkle", .5]])

# ===== N07 on his back, mouth open, donuts
KLIE = lambda **k: C("katakuri", .1, -.45, 2.9, y=-.98, k="klie", unmask=1, roll=1.5, **k)
J("N07", "snackroom", [KLIE(arms="eat", hold="donut", expr="munch")], [[0, 2.6, 3.6], [0, 2.4, 3.2]], [[0, .9, -1], [0, .9, -1]], fov=48, music="warm", sfx=[["sparkle", .2]])
J("@N07.2", "snackroom", [KLIE(arms="eat", hold="donut", expr="munch")], [[-.6, 1.4, .9], [-.5, 1.45, .75]], [[-.6, .95, -1], [-.6, .95, -1]], fov=44, kicks=[.2], o={"dof": .006}, sfx=[["hit", .2]])
J("@N07.4", "snackroom", [KLIE(arms="eat", hold="donut", expr="munch"), LU(x=-2.4, z=.8, poses=[[0, "knees"], [.3, "cheeks"]], exprs=[[0, "surprised"], [.3, "shock"]], legs="crouch", k="lu7", dmg=.6)], [[0, 1.8, 4.4], [0, 1.8, 4.1]], [[-.6, .9, -.6], [-.6, .9, -.6]], fov=46, sfx=[["boom", .3]])
# ===== N08 the perfect man was an act
J("N08", "snackroom", [KLIE(arms="eat", hold="donut", exprs=[[0, "munch"], [.9, "shock"]], sweat=K([0, 0], [.9, 1]), look=K([0, 0], [.9, -.9]))], [[-.4, 1.6, 1.4], [-.4, 1.6, 1.2]], [[-.5, .9, -1], [-.5, .9, -1]], fov=44, kicks=[.9], o={"dof": .006}, sfx=[["boom", .9]])

# ===== N09 Flampe's needles
J("N09", "mirro", [FL(x=0, z=0, poses=[[0, "hips"], [.6, "point"]], exprs=[[0, "smug"], [.6, "evil"]])], [[0, 1.0, 2.6], [0, 1.0, 2.3]], [[0, .85, 0], [0, .85, 0]], fov=44, tr="whip", music="dread", o={"dof": .006}, sfx=[["whoosh", 0]])
J("@N09.1", "mirro", [FL(x=0, z=0, arms="point", expr="evil"), C("base", -.7, -.4, 1.4, k="sn1", arms="throw", expr="evil"), C("base", .7, -.5, 1.4, k="sn2", arms="throw", expr="smug")], [[0, 1.0, 3.6], [0, 1.0, 3.2]], [[0, .8, 0], [0, .8, 0]], fov=46,
  o={"streaks": [[.3, 200, 820, 1200, 700, 14, "#f4f4ff"], [.45, 880, 800, -100, 680, 14, "#f4f4ff"], [.6, 260, 900, 1200, 860, 14, "#f4f4ff"], [.75, 820, 880, -100, 760, 14, "#f4f4ff"]]}, sfx=[["sling", .3], ["sling", .55], ["sling", .8]])
J("@N09.2", "mirro", [LUS(poses=[[0, "jab"], [.25, "recoil"], [.75, "clutch"]], legPoses=[[0, "lunge"], [.25, "hit"], [.75, "kneel"]], haki="arms", stretch=K([0, 1.8], [.2, 1]), exprs=[[0, "fierce"], [.25, "pain"], [.75, "grit"]], dmg=K([.2, .6], [.3, .8]), shake=K([.25, 0], [.3, .5], [.9, 0])),
  KAS(legs="ready", poses=[[0, "dodge"], [.8, "guard"]], exprs=[[0, "serious"], [.6, "shock"]])],
  TWO[0], TWO[1], fov=44, o={"hits": [[.22, LBACK, .45, "#ff8ad8"], [.34, [-1.05, 1.05, 0], .4, "#ff8ad8"], [.46, [-1.0, .8, 0], .4, "#ff8ad8"]]}, sfx=[["hit", .22], ["hit", .34], ["hit", .46]])
J("@N09.3", "mirro", [KAS(x=.3, legs="ready", arms="guard", exprs=[[0, "shock"], [.3, "serious"]], look=K([0, 0], [.3, 1]))], [[-.8, 2.6, 3.4], [-.7, 2.7, 3.1]], [[.3, 2.7, 0], [.3, 2.75, 0]], fov=42, o={"dof": .006})
J("@N09.4", "mirro", [FL(x=0, z=0, poses=[[0, "point"], [.3, "cheer"]], exprs=[[0, "evil"], [.3, "laugh"]])], [[0, .9, 2.2], [0, .9, 2.0]], [[0, .7, 0], [0, .7, 0]], fov=44, o={"dof": .005})

# ===== N10 he sees it, and he's furious at her
J("N10", "mirro", [KA(x=0, z=0, arms="guard", hold="mogura", exprs=[[0, "shock"], [.7, "serious"]], look=K([0, .8], [.6, .8], [.9, 0]))], [[0, 2.9, 2.6], [0, 2.95, 2.2]], [[0, 2.95, 0], [0, 2.95, 0]], fov=40, music="battle", o={"dof": .007}, sfx=[["heartbeat", 0]])
J("@N10.1", "mirro", [KA(x=0, z=0, poses=[[0, "guard"], [.3, "fists"]], hold="mogura", exprs=[[0, "angry"], [.3, "furious"]], conqueror=K([0, 0], [.3, 1]), shake=K([.3, 0], [.35, .35]))], [[0, 2.7, 3.2], [0, 2.8, 2.6]], [[0, 2.85, 0], [0, 2.9, 0]], fov=42, kicks=[.3], sfx=[["boom", .3], ["thunder", .35]])
J("@N10.2", "mirro", [LU(x=0, z=0, arms="clutch", legs="crouch", exprs=[[0, "pain"], [.5, "confused"]], dmg=.8, k="lu10")], [[0, 1.0, 2.6], [0, 1.0, 2.3]], [[0, .8, 0], [0, .8, 0]], fov=44, o={"dof": .005})
J("@N10.3", "mirro", [FL(x=0, z=0, arms="cheeks", expr="scared", shake=.2)], [[0, .9, 2.0], [0, .9, 1.8]], [[0, .7, 0], [0, .7, 0]], fov=44, tr="whip", o={"dof": .005}, sfx=[["whoosh", 0]])

# ===== N11 his own spear into himself
J("N11", "mirro", [KA(x=0, z=0, hold="mogura", holdAng=1.2, poses=[[0, "hold"], [.85, "windup"], [1.1, "stab"]], exprs=[[0, "determined"], [.85, "grit"], [1.12, "pain"]], dmg=K([1.1, .3], [1.2, .7]), shake=K([1.1, 0], [1.15, .4], [1.6, 0])),
  LU(x=-1.4, z=.8, poses=[[0, "clutch"], [1.15, "cheeks"]], exprs=[[0, "pain"], [1.15, "shock"]], legs="crouch", dmg=.8, k="lu11")], WIDE[0], WIDE[1], fov=48,
  o={"hits": [[1.12, [.15, 1.7, .1], 1.0, "#ff4a4a"]]}, sfx=[["whoosh", .9], ["punch", 1.12], ["boom", 1.14]])
J("@N11.1", "mirro", [KA(x=0, z=0, arms="clutch", hold="mogura", holdAng=1.2, exprs=[[0, "pain"], [.5, "grit"]], dmg=.7)], [[.3, 1.9, 2.2], [.25, 2.0, 2.0]], [[0, 2.7, 0], [0, 2.75, 0]], fov=40, o={"dof": .008}, sfx=[["heartbeat", .1]])
J("@N11.2", "mirro", [LUS(legPoses=[[0, "kneel"], [.6, "ready"]], poses=[[0, "clutch"], [.6, "guard"]], haki="arms", exprs=[[0, "grit"], [.6, "determined"]], dmg=.8),
  KAS(legs="ready", arms="guard", exprs=[[0, "grit"], [.4, "serious"]], dmg=.7)], LOWTWO[0], LOWTWO[1], fov=48, sfx=[["stomp", .6]])

# ===== N12 Luffy learns future sight
J("N12", "mirro", [LU(x=0, z=0, arms="guard", exprs=[[0, "closed"]], dmg=.8, k="lu12")], [[0, 1.42, 1.5], [0, 1.42, 1.3]], [[0, 1.4, 0], [0, 1.4, 0]], fov=40, o={"dof": .009}, sfx=[["heartbeat", .1]])
J("@N12.1", "mirro", [LUS(poses=[[0, "guard"], [.25, "recoil"], [.55, "guard"], [.75, "recoil"]], legPoses=[[0, "ready"], [.25, "hit"], [.55, "ready"], [.75, "skid"]], haki="arms", x=K([0, -.8], [.3, -1.1], [.75, -1.1], [1.1, -1.7]), exprs=[[0, "grit"], [.25, "pain"], [.55, "grit"], [.75, "pain"]], dmg=.85),
  KAS(poses=[[0, "guard"], [.18, "thrust"], [.45, "guard"], [.68, "thrust"], [1.0, "guard"]], legPoses=[[0, "ready"], [.18, "lunge"], [.45, "ready"], [.68, "lunge"]], aim=1.8, stretch=K([.15, 1], [.25, 1.8], [.4, 1], [.65, 1], [.75, 1.6], [.95, 1]), expr="angry")],
  TWO[0], TWO[1], fov=44, o={"hits": [[.25, LBODY, .8, "#ffe14a"], [.75, [-1.05, 1.1, 0], .9, "#ffe14a"]]}, sfx=[["punch", .25], ["punch", .75], ["boom", .77]])
J("@N12.2", "mirro", [LU(x=0, z=0, arms="guard", exprs=[[0, "closed"], [.35, "determined"]], dmg=.85, k="lu12")], [[0, 1.42, 1.3], [0, 1.42, 1.15]], [[0, 1.4, 0], [0, 1.4, 0]], fov=40, o={"gray": K([0, 0], [.3, 1]), "dof": .009}, sfx=[["foresight", 0]])
J("@N12.3", "mirro", [LUS(poses=[[0, "guard"], [.25, "dodge"], [.55, "jab"], [.95, "guard"]], legPoses=[[0, "ready"], [.25, "crouch"], [.55, "lunge"]], haki="arms", aim=2.0, stretch=K([.5, 1], [.6, 2.2], [.85, 2.2], [1.0, 1]), lean=K([.2, 0], [.3, -.15], [.5, 0]), exprs=[[0, "determined"], [.55, "battlecry"]], dmg=.85),
  LUS(k="lghost", poses=[[0, "dodge"]], legs="crouch", haki="arms", alpha=K([0, .45], [.25, 0]), lean=-.15, dmg=.85),
  KAS(poses=[[0, "guard"], [.2, "thrust"], [.6, "recoil"]], legPoses=[[0, "ready"], [.2, "lunge"], [.6, "hit"]], aim=1.65, stretch=K([.18, 1], [.28, 1.9], [.5, 1]), x=K([.6, 1.15], [.9, 1.6], e="o"), exprs=[[0, "angry"], [.6, "shock"]], dmg=K([.58, .7], [.65, .85]))],
  TWO[0], TWO[1], fov=44, o={"gray": K([0, 1], [.25, 1], [.35, 0]), "hits": [[.6, KFACE, 1.0, "#ffe14a"]]}, sfx=[["whoosh", .25], ["rubber", .55], ["punch", .6], ["boom", .62]])

# ===== N13 Gear Fourth: the transformation, then Snakeman's King Cobra
J("N13", "mirro", [LU(x=0, z=0, k="lu13", poses=[[0, "guard"], [.2, "face"]], exprs=[[0, "grit"], [.2, "snarl"]], dmg=.85, alpha=K([0, 1], [.42, 1], [.45, 0])),
  LU(x=0, z=0, k="lu13s", gear="snakeman", arms="claw", alpha=K([0, 0], [.42, 0], [.45, 1]), shake=K([.45, .5], [.9, 0]))], [[0, 1.45, 2.2], [0, 1.5, 1.9]], [[0, 1.35, 0], [0, 1.4, 0]], fov=42,
  o={"hits": [[.44, [0, 1.3, 0], 1.6, "#ffffff"]], "dof": .006}, kicks=[.45], sfx=[["riser", 0], ["boom", .45]])
J("@N13.1", "mirro", [LU(x=0, z=0, k="lu13s", gear="snakeman", poses=[[0, "claw"], [.6, "guard"]], legs="wide", exprs=[[0, "snarl"], [.6, "battlecry"]])], [[.4, .45, 2.6], [.3, .55, 2.3]], [[0, 1.2, 0], [0, 1.3, 0]], fov=50, o={"dof": .004, "bloom": .6}, sfx=[["roar", .6]])
J("@N13.2", "mirro", [LUS(x=-.7, k="luss", gear="snakeman", poses=[[0, "guard"], [.12, "pullback"], [.45, "kingcobra"]], legPoses=[[0, "ready"], [.12, "crouch"], [.45, "lunge"]], aim=2.34, stretch=K([.4, 1], [.52, 11], [1.1, 11], [1.3, 1]), exprs=[[0, "snarl"], [.45, "battlecry"]]),
  KAS(x=K([.55, 1.1], [1.0, 2.2], e="o"), legPoses=[[0, "ready"], [.55, "hit"]], poses=[[0, "guard"], [.55, "recoil"]], lean=K([.55, 0], [.9, -.3]), exprs=[[0, "shock"], [.55, "pain"]], dmg=K([.53, .85], [.6, 1]))],
  [[.3, 1.5, 8.0], [.3, 1.7, 7.4]], [[.3, 1.7, 0], [.3, 1.8, 0]], fov=46, kicks=[.55], o={"hits": [[.55, KFACE, 1.5, "#ff5a2a"]], "speed": {"k": K([.45, 0], [.55, 1], [1.2, 0]), "cx": 760, "cy": 640}, "bloom": .7},
  sfx=[["rubber", .45], ["punch", .55], ["boom", .57], ["boom", .7]])

# ===== N14 he finally lies on his back
J("N14", "mirro", [C("katakuri", 0, 0, 3.2, y=K([0, 0], [1.6, -1.75]), k="kfall", arms="flail", expr="dazed", dmg=1, roll=K([0, 0], [1.6, 1.5], e="io"))], [[0, 2.0, 6.4], [0, 2.0, 5.8]], [[0, 1.4, 0], [0, 1.2, 0]], fov=46, music="hope", kicks=[1.6],
  o={"blasts": [[0, .3, 0, 1.65]], "hits": [[1.62, [0, .1, 0], 1.3, "#ffffff"]]}, sfx=[["boom", 1.65]])
J("@N14.2", "mirro", [C("katakuri", 0, -.2, 3.2, y=-1.75, k="kfall2", roll=1.5, arms="idle", expr="closed", dmg=1)], [[0, 2.4, 2.2], [0, 2.2, 1.9]], [[0, .4, -.2], [0, .35, -.2]], fov=44, o={"dof": .006})
# ===== N15 he'd rather lose fair (callback to the opening)
J("N15", "mirro", [C("katakuri", 0, -.2, 3.2, y=-1.75, k="kfall2", roll=1.5, arms="idle", expr="closed", dmg=1), LU(x=-1.4, z=.8, arms="knees", exprs=[[0, "tired"], [1.4, "smile"]], legs="crouch", k="lu15", dmg=.9)], WIDE[0], WIDE[1], fov=48, sfx=[["sparkle", .3]])
J("@N15.3", "mirro", [KA(x=.2, z=0, hold="mogura", holdAng=1.2, arms="stab", expr="pain", dmg=.55, k="ka_end")], [[.6, 2.3, 4.2], [.5, 2.35, 3.9]], [[0, 2.6, 0], [0, 2.65, 0]], fov=46, o={"dof": .003})

ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "HE STABBED HIMSELF...", "sub": "IN A FIGHT HE WAS WINNING?!", "until": "N02"},
      "gaps": dict({l: 0.12 for l in ["N01", "N02", "N03", "N03b", "N04", "N05", "N06", "N07", "N08", "N09", "N10", "N11", "N12", "N13", "N14", "N15"]}, N03b=.3, N08=.25, N13=.3, N14=.35), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/op01-katakuri.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
