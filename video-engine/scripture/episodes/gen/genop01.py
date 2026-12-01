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
# Katakuri dashes: the body slides along [t, x, z] keys with two fading afterimages trailing it
def KDASH(keys, ghosts=True, **k):
    out = [KAS(x=K(*[[t, x] for t, x, z in keys]), z=K(*[[t, z] for t, x, z in keys]), **k)]
    if ghosts:
        for g, (lag, al) in enumerate([(.06, .35), (.12, .18)]):
            kk = dict(k); kk.pop("exprs", None); kk.pop("dmg", None)
            out.append(KAS(x=K(*[[t + lag, x] for t, x, z in keys]), z=K(*[[t + lag, z] for t, x, z in keys]), k=f"kgh{g}", alpha=K(*[[t, 0 if i == 0 else al] for i, (t, x, z) in enumerate(keys)], [keys[-1][0] + .15, 0]), **kk))
    return out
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

# ===== N03c why they were fighting: the political wedding
SA = lambda x=0, z=0, **k: C("sanji@wci", x, z, 1.8, k=k.pop("k", "sa"), **k)
PU = lambda x=0, z=0, **k: C("pudding@wci", x, z, 1.6, k=k.pop("k", "pu"), **k)
# wedding guests: their faces follow the moment ("joy" at the ceremony, "awe" at Big Mom, "panic" when it blows up at t)
# guests sit on the benches either side of the aisle (two stand at the back); faces follow the moment: "joy" at the vows, "awe" at Big Mom, "panic" when it blows up at t
GPOS = [(-1.6, .62, "guest1", 1), (1.6, .62, "guest4", 1), (-1.65, -.68, "guest3", 1), (1.65, -.68, "guest6", 1), (-1.7, -1.98, "guest2", 1), (1.7, -1.98, "guest5", 1), (-1.0, -4.0, "guest2", 0), (1.0, -4.1, "guest1", 0)]
def GUESTS(mood, t=0, tag="g", n=8):
    out = []
    for i, (x, z, c, sit) in enumerate(GPOS[:n]):
        a = {"ph": i * .7, "k": f"{tag}{i}"}
        if sit: a.update(legs="sit")
        if mood == "joy": a.update(arms=["hold", "wave", "idle", "hold", "cheer", "hold", "idle", "cheer"][i], expr=["happy", "love", "smile", "love", "excited", "happy", "smile", "laugh"][i])
        elif mood == "awe": a.update(arms=["cheeks", "idle", "hold", "cheeks", "idle", "hold", "idle", "cheeks"][i], expr=["surprised", "worry", "scared", "surprised", "worry", "awkward", "scared", "worry"][i], look=K([0, 0], [.3, .4 * (1 if x < 0 else -1)]))
        elif mood == "panic":
            a.update(poses=[[0, "hold"], [t, ["cheeks", "flail", "cheeks", "flail", "cheeks", "flail", "flail", "cheeks"][i]]], exprs=[[0, "happy"], [t, ["shock", "scared", "cry", "shock", "scared", "shock", "cry", "scared"][i]]], shake=K([t, 0], [t + .1, .25]), xx=K([t + .25, x], [t + 1.4, x + (1.8 if x > 0 else -1.8)]))
            if sit: a.pop("legs"); a.update(legPoses=[[0, "sit"], [t + .1, "stand"]], yy=K([t, .24], [t + .25, 0]))
        out.append(C(c, a.pop("xx", x), z, 1.55 + (i % 3) * .1, y=a.pop("yy", .24 if sit else 0), **a))
    return out
BM = lambda x=0, z=0, **k: C("bigmom", x, z, 8.0, k=k.pop("k", "bm"), **k)
J("N03c", "mirro", [LUS(legs="ready", arms="guard", expr="determined"), KAS(legs="ready", arms="guard", expr="serious")], [[.2, 1.7, 8.6], [.2, 1.8, 7.6]], TWO[1], fov=44, tr="whip", music="dread", o={"gray": .85}, sfx=[["whoosh", 0]])
J("@N03c.2", "wedding", [BM(z=-6.5, arms="hips", exprs=[[0, "evil"], [.65, "laugh"]])] + GUESTS("awe", tag="ga"), [[0, .9, 3.2], [0, 1.2, 2.6]], [[0, 5.2, -6.5], [0, 5.5, -6.5]], fov=58, o={"dof": .002}, sfx=[["braam", .1]])
J("@N03c.3", "wedding", [SA(x=-.42, z=-1.9, view="side", arms="reach", exprs=[[0, "worry"], [.6, "tired"]], k="sav"), PU(x=.42, z=-1.9, view="side", flip=True, arms="reach", exprs=[[0, "smile"], [.5, "happy"]], k="puv")] + GUESTS("joy", tag="gj"), [[0, 1.25, 2.6], [0, 1.3, 2.2]], [[0, 1.2, -1.9], [0, 1.25, -1.9]], fov=50, o={"bloom": .25}, sfx=[["sparkle", .2]])
J("@N03c.4", "wedding", [SA(z=-1.9, arms="idle", exprs=[[0, "worry"], [.4, "tired"]], look=.8)], [[0, 1.7, -.5], [0, 1.7, -.65]], [[0, 1.64, -1.9], [0, 1.64, -1.9]], fov=40, o={"dof": .009, "bloom": .25})
J("@N03c.5", "wedding", [PU(z=-1.9, arms="hold", exprs=[[0, "smile"], [.4, "happy"]], look=-.8)], [[0, 1.5, -.6], [0, 1.5, -.75]], [[0, 1.46, -1.9], [0, 1.46, -1.9]], fov=40, o={"dof": .009, "bloom": .25})
J("@N03c.6", "chateau", [LU(x=A(-1.6, 1.2, 0, .85, "lin"), z=0, view="side", run=1, lean=.1, k="lurun2", expr="determined")], [[-.6, 1.2, 4.6], [.6, 1.2, 4.3]], [[-.6, 1.0, 0], [.7, 1.0, 0]], fov=46, tr="whip", sfx=[["whoosh", .1]])
J("@N03c.7", "chateau", [LU(x=0, z=0, poses=[[0, "fists"], [.35, "punch"]], stretch=K([.3, 1], [.42, 2.4]), legs="wide", exprs=[[0, "determined"], [.35, "shout"]], k="lu3c")], [[0, 1.2, 3.0], [0, 1.2, 2.6]], [[0, 1.0, 0], [0, 1.0, 0]], fov=46, sfx=[["rubber", .35]])
# ===== N03d the wedding becomes a hunt; why Katakuri fights
J("N03d", "wedding", [SA(x=-.6, z=-1.9, poses=[[0, "idle"], [.3, "guard"]], exprs=[[0, "worry"], [.3, "shock"]], k="sa2"), PU(x=.6, z=-1.9, poses=[[0, "hold"], [.3, "cheeks"]], exprs=[[0, "smile"], [.3, "shock"]], k="pu2", shake=K([.3, 0], [.35, .2]))] + GUESTS("panic", .3, tag="gp"), [[0, 1.6, 5.2], [0, 1.7, 4.6]], [[0, 1.2, -1.5], [0, 1.2, -1.5]], fov=50, kicks=[.3, .9],
  o={"blasts": [[-2.5, .5, -3, .25], [2.4, .5, -4, .8]], "hits": [[.3, [-1.8, 1.2, -2], 1.2, "#ffb04a"], [.85, [1.9, 1.4, -3], 1.2, "#ffb04a"]]}, sfx=[["boom", .3], ["boom", .85]])
SIBS = lambda dz=0: [C("sibA", -1.5, -.3 + dz, 2.4, k="s1", walk=1, walkRate=5, arms="fists", expr="angry"), C("sibC", -.5, -.8 + dz, 2.1, k="s2", walk=1, walkRate=5, arms="point", expr="evil", ph=.7),
  C("sibB", 1.5, -.3 + dz, 2.6, k="s3", walk=1, walkRate=5, arms="fists", expr="furious", ph=1.3), KA(x=.4, z=-1.5 + dz, k="s4", walk=1, walkRate=4, arms="hold", expr="serious")]
J("@N03d.2", "chateau", SIBS(), [[0, .6, 7.0], [0, .65, 6.2]], [[0, 1.8, 0], [0, 1.9, 0]], fov=50, sfx=[["stomp", .1], ["stomp", .5], ["stomp", .9]])
J("@N03d.3", "chateau", [LU(x=A(-.6, 1.6, 0, 1.3, "lin"), z=.5, view="side", run=1, lean=.12, k="lurun3", exprs=[[0, "worry"], [.5, "shock"]], look=-1), C("sibB", A(-3.4, -.8, 0, 1.3, "lin"), -.4, 2.6, k="s5", view="side", run=1, expr="furious"), C("sibA", A(-4.4, -1.8, 0, 1.3, "lin"), -.8, 2.4, k="s6", view="side", run=1, expr="angry", ph=.5)],
  [[0, 1.4, 6.0], [.6, 1.4, 5.6]], [[-.6, 1.2, 0], [.6, 1.2, 0]], fov=48, tr="whip", sfx=[["whoosh", .1]])
J("@N03d.4", "mirro", [KA(x=0, z=0, arms="hold", exprs=[[0, "serious"]], look=K([0, -.5], [.6, 0]))], [[0, 2.8, 2.6], [0, 2.8, 2.3]], [[0, 2.8, 0], [0, 2.8, 0]], fov=40, o={"dof": .007})
J("@N03d.5", "snackroom", [KA(x=0, z=-.6, arms="hold", expr="serious", k="ka5"), FL(x=-.9, z=.6, arms="cheer", expr="happy", k="fl5"), C("sibC", .9, .5, 1.3, k="s7", arms="wave", expr="happy")], [[0, 1.6, 6.4], [0, 1.7, 5.8]], [[0, 1.5, 0], [0, 1.6, 0]], fov=48, music="warm")
J("@N03d.6", "mirro", [KA(x=0, z=0, arms="hold", legs="wide", expr="confident")], [[.5, .35, 3.4], [.4, .4, 3.0]], [[0, 2.2, 0], [0, 2.4, 0]], fov=54, sfx=[["stomp", .2]])
J("@N03d.7", "snackroom", [KAS(x=.4, z=-.4, legs="ready", poses=[[0, "guard"], [.3, "block"]], expr="determined", k="kas7"), FL(x=-.9, z=.4, arms="cheeks", expr="scared", k="fl7")], [[0, 1.7, 6.6], [0, 1.7, 6.2]], [[0, 1.6, 0], [0, 1.6, 0]], fov=48,
  o={"hits": [[.35, [.1, 2.3, 0], .8, "#ffffff"]]}, sfx=[["clash", .35]])
J("@N03d.8", "mirro", [KA(x=0, z=0, arms="hold", exprs=[[0, "serious"], [.6, "closed"]])], [[0, 2.85, 2.7], [0, 2.85, 2.4]], [[0, 2.8, 0], [0, 2.8, 0]], fov=40, o={"dof": .009}, sfx=[["heartbeat", .2]])

# ===== N04 Luffy drags him into the Mirror World, away from his crew
J("N04", "chateau", [LUS(x=-1.0, poses=[[0, "guard"], [.15, "reach"]], legPoses=[[0, "ready"], [.15, "lunge"]], aim=1.75, stretch=K([.15, 1], [.35, 4.5], [.9, 4.5], [1.2, 2]), expr="battlecry", k="lus4"),
  KAS(x=K([0, 1.6], [.9, 1.6], [1.2, .6]), legPoses=[[0, "ready"], [.4, "hit"]], poses=[[0, "guard"], [.4, "flail"]], exprs=[[0, "serious"], [.4, "shock"]], k="kas4")],
  [[.3, 1.7, 8.8], [.3, 1.7, 8.2]], [[.3, 1.5, 0], [.3, 1.5, 0]], fov=46, tr="whip", music="battle", o={"hits": [[.38, [1.3, 2.3, -.2], .7, "#ffffff"]]}, sfx=[["rubber", .15], ["hit", .38], ["whoosh", .9]])
J("@N04.1", "mirro", [LU(x=A(-1.5, -.6, 0, .6, "o"), z=.5, legPoses=[[0, "jump"], [.5, "crouch"], [.9, "ready"]], jump=K([0, .8], [.48, 0]), roll=K([0, -.6], [.45, 0]), poses=[[0, "flail"], [.5, "knees"], [.9, "fists"]], exprs=[[0, "shock"], [.5, "strain"], [.9, "determined"]]),
  KA(x=1.2, z=-1.0, k="ka4l", legPoses=[[0, "jump"], [.55, "crouch"], [1.0, "stand"]], jump=K([0, .6], [.55, 0]), arms="hold", exprs=[[0, "shock"], [.6, "serious"]])],
  [[0, 1.8, 7.2], [0, 1.7, 6.6]], [[0, 1.6, 0], [0, 1.6, 0]], fov=48, tr="flash", o={"hits": [[.5, [-.6, .05, .5], .55, "#ffffff"], [.55, [1.2, .05, -1], .7, "#ffffff"]]}, sfx=[["stomp", .5], ["stomp", .56]])
J("@N04.2", "mirro", [LUS(legs="ready", arms="guard", bounce=.7, expr="determined")] + KDASH([[0, 2.8, -.6], [.35, 1.15, -.2]], legPoses=[[0, "lunge"], [.35, "skid"], [.6, "ready"]], arms="guard", expr="serious"), [[1.5, 2.6, 9.6], [.2, 1.8, 8.6]], TWO[1], fov=46, sfx=[["whoosh", .1]])
J("@N04.3", "mirro", [LU(x=0, z=0, arms="guard", exprs=[[0, "determined"], [.4, "smile"]], look=K([0, -1], [.5, 0]), dmg=.1, k="lu4c")], [[0, 1.42, 1.6], [0, 1.42, 1.4]], [[0, 1.4, 0], [0, 1.4, 0]], fov=40, o={"dof": .008})

# ===== N05 future sight: gray vision of the next seconds, then reality catches up
J("N05", "mirro", [KA(x=0, z=0, arms="guard", exprs=[[0, "serious"], [.5, "determined"]])], [[0, 2.85, 1.9], [0, 2.85, 1.6]], [[0, 2.82, 0], [0, 2.82, 0]], fov=38,
  o={"gray": K([0, 0], [.35, 0], [.6, 1]), "dof": .008}, sfx=[["foresight", .1]])
J("@N05.1", "mirro", [LUS(poses=[[0, "guard"]], legs="ready", haki="arms", expr="fierce"), KAS(legs="ready", arms="guard", expr="serious"),
  KAS(k="kghost", legPoses=[[0, "ready"], [.2, "hit"]], poses=[[0, "guard"], [.2, "dodge"]], x=K([0, 1.15], [.4, 1.7]), lean=K([0, 0], [.3, -.15]), alpha=.4, expr="smug")], TWO[0], TWO[1], fov=44, o={"gray": 1}, sfx=[["whoosh", .2]])
J("@N05.2", "mirro", [LUS(poses=[[0, "guard"], [.12, "jab"], [.6, "guard"]], legPoses=[[0, "ready"], [.12, "lunge"], [.6, "ready"]], haki="arms", stretch=K([.1, 1], [.2, 2.6], [.5, 2.6], [.65, 1]), exprs=[[0, "fierce"], [.4, "shock"]]),
  KAS(legPoses=[[0, "ready"], [.1, "hit"]], poses=[[0, "guard"], [.1, "dodge"]], x=K([0, 1.15], [.25, 1.7]), lean=K([0, 0], [.2, -.15]), exprs=[[0, "serious"], [.2, "smug"]])],
  TWO[0], TWO[1], fov=44, o={"gray": K([0, 1], [.1, 0]), "hits": [[.22, [1.8, 1.25, -2.5], .5, "#ffffff"]]}, sfx=[["rubber", .12], ["whoosh", .18]])
J("@N05.3", "mirro", [LUS(poses=[[0, "guard"], [.1, "gatling"]], legPoses=[[0, "ready"], [.1, "lunge"]], haki="arms", gatling=K([0, 0], [.12, 1], [.85, 1]), exprs=[[0, "fierce"], [.1, "battlecry"]])] + KDASH([[0, 1.6, -.2], [.18, 1.9, -1.1], [.38, 1.4, .3], [.58, 2.0, -.6], [.8, 1.7, .2]], legPoses=[[0, "ready"], [.18, "skid"], [.38, "jump"], [.5, "ready"], [.58, "skid"]], jump=K([.35, 0], [.45, .35], [.55, 0]),
    poses=[[0, "dodge"], [.25, "guard"], [.45, "dodge"], [.65, "guard"]], lean=K([0, 0], [.2, -.18], [.35, .05], [.55, -.2], [.75, 0]), expr="smug"),
  [[-1.9, 1.3, 5.6], [-1.6, 1.3, 5.2]], [[.5, 1.5, 0], [.5, 1.5, 0]], fov=46, sfx=[["rubber", .1], ["whoosh", .2], ["whoosh", .4], ["whoosh", .6], ["whoosh", .8]])
J("@N05.3+0.9", "mirro", [KA(x=0, z=0, arms="hold", hole=K([0, 0], [.15, 1], [.6, 1], [.8, 0]), expr="smug")], [[0, 2.2, 5.0], [0, 2.2, 4.6]], [[0, 2.1, 0], [0, 2.1, 0]], fov=44,
  o={"streaks": [[.18, -200, 1020, 1300, 1000, 110, "#1c1418"], [.2, -200, 960, 1300, 950, 16, "#ffffff"], [.22, -200, 1090, 1300, 1080, 16, "#ffffff"]], "speed": {"k": K([0, 0], [.15, .8], [.6, 0]), "cx": 540, "cy": 1000}}, sfx=[["whoosh", .15]])
J("@N05.4", "mirro", [LUS(poses=[[0, "jab"], [.42, "recoil"]], legPoses=[[0, "lunge"], [.42, "hit"]], haki="arms", x=K([.42, -.8], [.8, -1.75], e="o"), roll=K([.42, 0], [.7, .3]), exprs=[[0, "fierce"], [.42, "pain"]], dmg=K([.4, .3], [.45, .6])),
  KAS(x=K([0, 1.9], [.15, 1.9], [.38, 1.05], e="i"), poses=[[0, "guard"], [.15, "pullback"], [.38, "thrust"], [.9, "guard"]], legPoses=[[0, "ready"], [.15, "crouch"], [.38, "lunge"]], aim=1.75, stretch=K([.35, 1], [.42, 1.9], [.8, 1.9], [1.0, 1]), exprs=[[0, "serious"], [.38, "angry"]])],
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
  KAS(x=K([0, 1.6], [1.5, 1.0]), z=K([0, -1.0], [1.5, -.1]), legs="ready", arms="guard", exprs=[[0, "grit"], [.4, "serious"]], dmg=.7)], LOWTWO[0], LOWTWO[1], fov=48, sfx=[["stomp", .6]])

# ===== N12 Luffy learns future sight
J("N12", "mirro", [LU(x=0, z=0, arms="guard", exprs=[[0, "closed"]], dmg=.8, k="lu12")], [[0, 1.42, 1.5], [0, 1.42, 1.3]], [[0, 1.4, 0], [0, 1.4, 0]], fov=40, o={"dof": .009}, sfx=[["heartbeat", .1]])
J("@N12.1", "mirro", [LUS(poses=[[0, "guard"], [.25, "recoil"], [.55, "guard"], [.75, "recoil"]], legPoses=[[0, "ready"], [.25, "hit"], [.55, "ready"], [.75, "skid"]], haki="arms", x=K([0, -.8], [.3, -1.1], [.75, -1.1], [1.1, -1.7]), exprs=[[0, "grit"], [.25, "pain"], [.55, "grit"], [.75, "pain"]], dmg=.85),
  KAS(x=K([0, 1.6], [.18, 1.25], [.45, 1.3], [.68, .95], [1.0, 1.0], e="o"), z=K([0, -.2], [.45, -.6], [.68, -.1]), poses=[[0, "guard"], [.18, "thrust"], [.45, "guard"], [.68, "thrust"], [1.0, "guard"]], legPoses=[[0, "ready"], [.18, "lunge"], [.45, "ready"], [.68, "lunge"]], aim=1.8, stretch=K([.15, 1], [.25, 1.8], [.4, 1], [.65, 1], [.75, 1.6], [.95, 1]), expr="angry")],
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
# SNAKEMAN: the arm locks on and re-aims in hard, sharp turns - it tracks him through every dodge future sight finds, and it speeds up the longer it flies.
PX = lambda X, Y, lx=-.7: [round((X - lx - .02) * 690), round(-(Y - .97) * 690)]   # world point -> px from Luffy's shoulder (side card, h 1.45)
SNK = dict(x=-.7, k="luss", gear="snakeman", snakeSharp=1)
# A: foreseen and dodged; it turns hard down after him, he jumps it, it turns straight up at him
J("@N13.1", "mirro", [LUS(**SNK, poses=[[0, "guard"], [.08, "kingcobra"]], legPoses=[[0, "ready"], [.08, "lunge"]], snake=K([.08, 0], [1.0, 1], e="lin"),
    snakePts=[PX(-.2, 1.3), PX(1.0, 1.9), PX(1.0, 1.15), PX(1.6, 1.15), PX(1.62, 2.4)], exprs=[[0, "snarl"], [.08, "battlecry"]]),
  KAS(x=K([.12, 1.0], [.26, 1.6], e="o"), legPoses=[[0, "ready"], [.12, "hit"], [.52, "jump"]], jump=K([.5, 0], [.68, .55], [1.0, .6]), poses=[[0, "guard"], [.12, "dodge"], [.55, "flail"]], lean=K([.12, 0], [.25, -.2], [.5, 0]),
    exprs=[[0, "serious"], [.2, "smug"], [.55, "shock"]], sweat=K([.5, 0], [.6, 1]))],
  [[.5, 1.8, 9.2], [.5, 1.9, 8.9]], [[.5, 1.7, 0], [.5, 1.8, 0]], fov=46, o={"gray": K([0, 1], [.1, 1], [.18, 0])},
  sfx=[["foresight", 0], ["rubber", .08], ["whoosh", .32], ["whoosh", .52], ["whoosh", .72]])
# B: he opens a hole in his mochi body - it shoots through, then turns back on him
J("@N13.1+1.05", "mirro", [KA(x=0, z=0, arms="hold", hole=K([0, 0], [.1, 1], [.75, 1], [.92, 0]), exprs=[[0, "serious"], [.4, "shock"]], sweat=1, look=K([0, 0], [.25, .8], [.5, -.6], [.7, .3]), k="kahole")],
  [[0, 2.2, 5.0], [0, 2.2, 4.7]], [[0, 2.1, 0], [0, 2.1, 0]], fov=44,
  o={"streaks": [[.15, -200, 1020, 1300, 1000, 90, "#1c1418"], [.42, 1250, 980, 300, 300, 90, "#1c1418"], [.6, 280, 280, -200, 1250, 90, "#1c1418"], [.62, -150, 1290, 1300, 1500, 16, "#ffffff"]],
     "speed": {"k": K([0, 0], [.15, .7], [.8, .2]), "cx": 540, "cy": 1000}}, sfx=[["whoosh", .15], ["whoosh", .42], ["whoosh", .6]])
# C: he blocks it with Mogura - sparks - it turns over the shaft and misses his face by inches as he leans away
J("@N13.1+2.0", "mirro", [LUS(**SNK, poses=[[0, "kingcobra"]], legs="lunge", snake=K([0, 0], [.42, .55], [.9, 1], e="lin"), snakePts=[PX(.2, 1.1), PX(.55, 2.05), PX(.95, 1.98), PX(.75, 2.6), PX(1.3, 2.55)], expr="battlecry"),
  KAS(x=1.0, legs="ready", poses=[[0, "block"], [.6, "dodge"]], lean=K([.5, 0], [.75, -.32]), exprs=[[0, "determined"], [.45, "shock"]], sweat=1, dmg=.7)],
  [[.3, 1.9, 8.4], [.3, 2.0, 8.0]], [[.4, 1.9, 0], [.4, 2.0, 0]], fov=46, o={"hits": [[.42, [.95, 1.98, -.1], .6, "#ffffff"]]}, sfx=[["clash", .42], ["whoosh", .65]])
# D: future sight strains to keep up - the vision flickers
J("@N13.1+3.0", "mirro", [KA(x=0, z=0, arms="hold", exprs=[[0, "shock"], [.45, "grit"]], sweat=1, dmg=.7, look=K([0, -.7], [.15, .7], [.3, -.5], [.45, .6]), k="kaflick")], [[0, 2.85, 2.2], [0, 2.85, 1.9]], [[0, 2.82, 0], [0, 2.82, 0]], fov=38,
  o={"gray": K([0, 0], [.08, 1], [.16, 0], [.26, 1], [.34, 0], [.46, 1], [.6, 0]), "dof": .008}, sfx=[["foresight", 0], ["heartbeat", .3]])
# E: it zig-zags in faster than he can follow and finally lands in his gut
J("@N13.1+3.75", "mirro", [LUS(**SNK, poses=[[0, "kingcobra"]], legs="lunge", snake=K([0, 0], [.42, 1], e="i"), snakePts=[PX(-.1, .85), PX(.25, 2.0), PX(.55, .9), PX(.8, 2.1), PX(1.0, 1.55)], exprs=[[0, "battlecry"]]),
  KAS(x=K([.42, 1.0], [.8, 1.5], e="o"), legPoses=[[0, "ready"], [.42, "hit"]], poses=[[0, "dodge"], [.42, "clutch"]], lean=K([.42, 0], [.55, .25], [1.0, .15]), exprs=[[0, "shock"], [.42, "pain"]], sweat=1, dmg=K([.4, .7], [.45, .85]), shake=K([.42, 0], [.45, .4], [1.0, 0]))],
  [[.3, 1.7, 8.6], [.3, 1.7, 8.2]], [[.4, 1.6, 0], [.4, 1.6, 0]], fov=46, kicks=[.42], o={"hits": [[.42, [1.0, 1.55, -.2], 1.2, "#ffe14a"]]}, sfx=[["whoosh", .1], ["whoosh", .25], ["punch", .42], ["boom", .44]])
# KING COBRA: the cobra snaps in hard angles under his Mogura guard and rises into his chin, the fist swelling as it gains speed
J("N13k", "mirro", [LUS(**SNK, poses=[[0, "guard"], [.1, "pullback"], [.35, "kingcobra"]], legPoses=[[0, "ready"], [.1, "crouch"], [.35, "lunge"]], snake=K([.35, 0], [.62, 1], e="i"), snakeFist=K([.35, 1], [.62, 1.9]),
    snakePts=[PX(-.1, 1.1), PX(.5, .75), PX(.95, 1.15), PX(.85, 1.6), PX(1.05, 2.5)], exprs=[[0, "snarl"], [.35, "battlecry"]]),
  KAS(x=K([.63, 1.0], [1.1, 2.3], e="o"), legPoses=[[0, "ready"], [.63, "hit"]], poses=[[0, "clutch"], [.2, "block"], [.63, "flail"]], lean=K([.63, 0], [1.0, -.4]), roll=K([.63, 0], [1.2, .25]), exprs=[[0, "pain"], [.45, "shock"], [.63, "pain"]], dmg=K([.6, .85], [.66, 1]))],
  [[.4, 1.5, 8.4], [.4, 1.7, 7.8]], [[.5, 1.7, 0], [.5, 1.8, 0]], fov=46, kicks=[.63], o={"hits": [[.63, [1.05, 2.5, -.2], 1.7, "#ff5a2a"]], "speed": {"k": K([.35, 0], [.6, 1], [1.2, 0]), "cx": 780, "cy": 620}, "bloom": .7},
  sfx=[["rubber", .35], ["whoosh", .45], ["punch", .63], ["boom", .65], ["boom", .8]])

# ===== N14 he finally lies on his back
J("N14", "mirro", [C("katakuri", 0, 0, 3.2, y=K([0, 0], [1.6, -1.75]), k="kfall", arms="flail", expr="dazed", dmg=1, roll=K([0, 0], [1.6, 1.5], e="io"))], [[0, 2.0, 6.4], [0, 2.0, 5.8]], [[0, 1.4, 0], [0, 1.2, 0]], fov=46, music="hope", kicks=[1.6],
  o={"blasts": [[0, .3, 0, 1.65]], "hits": [[1.62, [0, .1, 0], 1.3, "#ffffff"]]}, sfx=[["boom", 1.65]])
J("@N14.2", "mirro", [C("katakuri", 0, -.2, 3.2, y=-1.75, k="kfall2", roll=1.5, arms="idle", expr="closed", dmg=1)], [[0, 2.4, 2.2], [0, 2.2, 1.9]], [[0, .4, -.2], [0, .35, -.2]], fov=44, o={"dof": .006})
# ===== N15 he'd rather lose fair (callback to the opening)
J("N15", "mirro", [C("katakuri", 0, -.2, 3.2, y=-1.75, k="kfall2", roll=1.5, arms="idle", expr="closed", dmg=1), LU(x=-1.4, z=.8, arms="knees", exprs=[[0, "tired"], [1.4, "smile"]], legs="crouch", k="lu15", dmg=.9)], WIDE[0], WIDE[1], fov=48, sfx=[["sparkle", .3]])
J("@N15.3", "mirro", [KA(x=.2, z=0, hold="mogura", holdAng=1.2, arms="stab", expr="pain", dmg=.55, k="ka_end")], [[.6, 2.3, 4.2], [.5, 2.35, 3.9]], [[0, 2.6, 0], [0, 2.65, 0]], fov=46, o={"dof": .003})

ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "HE STABBED HIMSELF...", "sub": "IN A FIGHT HE WAS WINNING?!", "until": "N02"},
      "gaps": dict({l: 0.12 for l in ["N01", "N02", "N03", "N03b", "N03c", "N03d", "N04", "N05", "N06", "N07", "N08", "N09", "N10", "N11", "N12", "N13", "N13k", "N14", "N15"]}, N03b=.3, N03d=.2, N08=.25, N13=4.0, N13k=.3, N14=.35), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/op01-katakuri.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
