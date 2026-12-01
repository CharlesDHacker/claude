import json
# OP02 "God Usopp" - Usopp vs Sugar (Dressrosa). Paper-doll characters, toon 3D props, narration only. Same grammar as OP01: cut every ~1 s, faces react, effects land on the beat.
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def C(c, x, z=0, h=1.6, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h}, **k)
US = lambda x=0, z=0, **k: C("usopp@dr", x, z, 1.75, k=k.pop("k", "us"), **k)
SU = lambda x=0, z=0, **k: C("sugar", x, z, 1.15, k=k.pop("k", "su"), **k)
DF = lambda x=0, z=0, **k: C("doflamingo", x, z, 3.0, k=k.pop("k", "df"), **k)
TS = lambda x=0, z=0, **k: C("toysoldier", x, z, k.pop("h", 1.3), k=k.pop("k", "ts"), **k)
TT = lambda x=0, z=0, c="tontatta", **k: C(c, x, z, .45, k=k.pop("k", "tt" + c[-1]), **k)
def DWARVES(dz=0, mood="excited", tag="d"):
    return [TT(-.5, .6 + dz, "tontatta", arms="cheer", expr=mood, k=tag + "1", ph=.3), TT(-.1, .8 + dz, "tontatta2", arms="point", expr=mood, k=tag + "2", ph=1.1), TT(.35, .7 + dz, "tontatta3", arms="wave", expr=mood, k=tag + "3", ph=2)]
def SWAP(x, z, toy_k, human, t, human_h=1.6, **hk):   # a toy turns back into a person at t: white flash, the toy fades out, the person fades in
    return [TS(x, z, k=toy_k, alpha=K([t - .05, 1], [t, 0]), expr="sad"), C(human, x, z, human_h, k=toy_k + "h", alpha=K([t - .05, 0], [t, 1]), **hk)]
SUGAR_ROOM = lambda **k: SU(-.4, -1.75, y=.5, legs="sit", **k)
# ===== N01 hook
J("N01", "oldplateau", [US(x=.3, z=1, hold="kabuto", holdAlong=0, poses=[[0, "idle"], [.6, "hips"]], exprs=[[0, "determined"], [.6, "confident"]])], [[1.2, 1.2, 4.0], [1.0, 1.3, 3.4]], [[.3, 1.3, 1], [.3, 1.35, 1]], fov=46, music="warm", o={"dof": .005}, sfx=[["whoosh", .1]])
J("@N01.1", "dressrosa", [DF(x=0, z=0, poses=[[0, "idle"], [.3, "hips"]], exprs=[[0, "smug"], [.4, "evil"]])], [[0, .6, 4.6], [0, .7, 4.0]], [[0, 2.6, 0], [0, 2.7, 0]], fov=52, tr="whip", music="dread", o={"dof": .003}, sfx=[["braam", .1]])
J("@N01.2", "officerroom", [SUGAR_ROOM(arms="eat", exprs=[[0, "smug"], [.5, "evil"]])], [[-.2, 1.2, 1.0], [-.3, 1.2, .7]], [[-.4, 1.05, -1.75], [-.4, 1.05, -1.75]], fov=42, o={"dof": .007}, sfx=[["sparkle", .2]])
J("@N01.3", "officerroom", [US(x=0, z=0, k="ush", expr="horror", shake=.35, arms="cheeks")], [[0, 1.62, 1.3], [0, 1.62, 1.05]], [[0, 1.58, 0], [0, 1.58, 0]], fov=40, kicks=[.05], o={"hits": [[.05, [0, 1.58, 0], 1.0, "#ff9a2a"]], "bloom": .8}, sfx=[["boom", .05], ["roar", .1]])
# ===== N02 Dressrosa, toys among people
J("N02", "dressrosa", [], [[0, 7, 16], [0, 3.5, 10]], [[0, 2.5, -6], [0, 2.2, -4]], fov=52, tr="flash", music="warm", sfx=[["sparkle", .1]])
J("@N02.2", "dressrosa", [TS(-1.6, 1.0, k="ts1", walk=1, walkRate=5), TS(1.2, -.4, k="ts2", walk=1, walkRate=4.5, ph=1.2), C("guest1", .2, .6, 1.6, k="p1", walk=1, walkRate=4, ph=.4), C("guest4", -.6, -1.4, 1.65, k="p2", arms="wave", expr="happy")],
  [[0, 1.4, 6.4], [.4, 1.4, 5.8]], [[0, 1.0, -1], [.2, 1.0, -1]], fov=48)
J("@N02.4", "dressrosa", [TS(-.45, .4, k="ts3", arms="wave", expr="happy"), C("guest3", .5, .4, 1.55, k="p3", arms="wave", expr="laugh")], [[0, 1.1, 3.4], [0, 1.1, 3.0]], [[0, .95, .4], [0, .95, .4]], fov=46, o={"dof": .004})
# ===== N03 every toy was a person; Sugar's touch
J("N03", "dressrosa", [TS(0, 0, k="tsc", arms="idle", exprs=[[0, "neutral"], [.6, "sad"]], tears=K([0, 0], [.8, 1]))], [[0, 1.18, 1.6], [0, 1.18, 1.35]], [[0, 1.12, 0], [0, 1.12, 0]], fov=40, music="sorrow", o={"dof": .008})
J("@N03.1", "dressrosa", [TS(0, 0, k="tsc", arms="idle", expr="sad"), C("guest2", .02, -.05, 1.6, k="ghost1", alpha=K([0, 0], [.3, .45], [1.0, .3]), expr="smile")], [[0, 1.2, 2.2], [0, 1.2, 2.0]], [[0, 1.1, 0], [0, 1.1, 0]], fov=42, o={"bloom": .7, "gray": .5}, sfx=[["riser", .1]])
J("@N03.2", "officerroom", [SUGAR_ROOM(arms="eat", exprs=[[0, "smug"]], look=K([0, 0], [.5, .6]))], [[-.4, 1.15, .6], [-.4, 1.15, .45]], [[-.4, 1.12, -1.75], [-.4, 1.12, -1.75]], fov=40, o={"dof": .009})
J("@N03.3", "dressrosa", [SU(-.7, .2, view="side", poses=[[0, "idle"], [.5, "reach"]], exprs=[[0, "smug"], [.5, "evil"]], k="sut"), C("guest2", .55, .2, 1.6, k="vic", view="side", flip=True, arms="cheeks", expr="scared", alpha=K([1.1, 1], [1.15, 0])),
  TS(.55, .2, k="vict", alpha=K([1.1, 0], [1.15, 1]), arms="idle", expr="dots")], [[0, 1.0, 3.6], [0, 1.0, 3.2]], [[0, .9, .2], [0, .9, .2]], fov=46, o={"hits": [[1.12, [.55, 1.0, .2], .9, "#c8a8ff"]]}, sfx=[["sparkle", 1.1], ["hit", 1.12]])
J("@N03.5", "dressrosa", [SU(0, 0, k="suf", arms="point", expr="evil")], [[.25, .85, 1.5], [.2, .85, 1.3]], [[0, .8, 0], [0, .8, 0]], fov=40, o={"dof": .008}, sfx=[["sparkle", .2]])
# ===== N04 the world forgets
J("N04", "dressrosa", [TS(-.6, .3, k="tsdad", arms="wave", expr="happy"), C("guest1", .4, .3, 1.6, k="mom", arms="idle", expr="neutral"), C("guest3", .9, .6, 1.05, k="kid", arms="idle", expr="neutral")], [[0, 1.2, 4.0], [0, 1.2, 3.6]], [[0, .9, .3], [0, .9, .3]], fov=46)
J("@N04.1", "dressrosa", [TS(-.6, .3, k="tsdad", arms="wave", exprs=[[0, "happy"], [.5, "worry"]]), C("guest1", .4, .3, 1.6, k="mom", arms="idle", expr="dots"), C("guest3", .9, .6, 1.05, k="kid", arms="idle", expr="dots")], [[0, 1.2, 3.6], [0, 1.2, 3.3]], [[0, .9, .3], [0, .9, .3]], fov=46, o={"gray": K([0, 0], [.4, .85])}, sfx=[["riser", 0]])
J("@N04.2", "dressrosa", [TS(-.6, .3, k="tsdad", arms="idle", expr="sad"), C("guest1", A(.4, 2.6, 0, 1.2, "lin"), .3, 1.6, k="mom", walk=1, walkRate=4, view="side", expr="neutral"), C("guest3", A(.9, 3.0, 0, 1.2, "lin"), .6, 1.05, k="kid", walk=1, walkRate=5, view="side", expr="neutral")], [[0, 1.2, 3.6], [.4, 1.2, 3.4]], [[0, .9, .3], [.6, .9, .3]], fov=46, o={"gray": .85})
J("@N04.3", "dressrosa", [TS(0, 0, k="tsc2", arms="idle", expr="cry", tears=1)], [[0, 1.18, 1.5], [0, 1.18, 1.3]], [[0, 1.12, 0], [0, 1.12, 0]], fov=40, o={"gray": .6, "dof": .008}, sfx=[["heartbeat", .2]])
# ===== N05 the one weakness
J("N05", "officerroom", [SUGAR_ROOM(arms="eat", expr="smug")], [[0, 1.6, 4.6], [0, 1.5, 4.0]], [[-.2, 1.0, -1.5], [-.2, 1.0, -1.5]], fov=48, music="dread")
J("@N05.2", "officerroom", [SUGAR_ROOM(arms="idle", exprs=[[0, "tired"], [.4, "closed"]], tilt=K([0, 0], [.8, .25]))], [[-.4, 1.15, .7], [-.4, 1.15, .55]], [[-.4, 1.1, -1.75], [-.4, 1.1, -1.75]], fov=40, o={"gray": .7, "dof": .008})
J("@N05.4", "dressrosa", SWAP(0, 0, "tsw", "guest4", .5, arms="cheer", expr="excited"), [[0, 1.2, 2.6], [0, 1.2, 2.4]], [[0, 1.1, 0], [0, 1.1, 0]], fov=44, o={"hits": [[.5, [0, 1.0, 0], 1.0, "#fff2a0"]], "gray": K([0, .6], [.5, 0])}, sfx=[["sparkle", .45]])
# ===== N06 the Tontatta pick their legend
J("N06", "dressrosa", DWARVES(), [[0, .35, 2.4], [0, .35, 2.1]], [[0, .3, .7], [0, .3, .7]], fov=46, music="warm", sfx=[["sparkle", .2]])
J("@N06.1", "dressrosa", DWARVES(mood="love", tag="e") + [US(0, -.8, k="us6", arms="hips", expr="confident")], [[0, .3, 2.6], [0, .4, 2.3]], [[0, 1.0, 0], [0, 1.1, 0]], fov=52)
J("@N06.2", "dressrosa", [US(0, 0, k="us7", poses=[[0, "hips"], [.4, "up"]], exprs=[[0, "confident"], [.4, "excited"]])], [[.3, .5, 3.0], [.3, .6, 2.6]], [[0, 1.3, 0], [0, 1.4, 0]], fov=50, o={"beam": {"k": .6, "x": 540}, "bloom": .8}, sfx=[["choir", .1]])
J("@N06.4", "dressrosa", [US(0, 0, k="us8", arms="hips", expr="smug")], [[0, 1.6, 1.4], [0, 1.6, 1.25]], [[0, 1.56, 0], [0, 1.56, 0]], fov=40, o={"dof": .008})
J("@N06.5", "dressrosa", [US(0, 0, k="us8", arms="hips", exprs=[[0, "smug"], [.3, "awkward"]], sweat=1, look=K([0, 0], [.4, -.8]))], [[0, 1.6, 1.4], [0, 1.6, 1.3]], [[0, 1.56, 0], [0, 1.56, 0]], fov=40, o={"dof": .008}, sfx=[["sparkle", .3]])
# ===== N07 the plan
J("N07", "underport", [US(-1.2, 2.0, k="us9", view="side", walk=1, walkRate=3, arms="hold", expr="worry", sweat=1)] + [TT(-2.0 - i * .45, 2.3, ["tontatta", "tontatta2", "tontatta3"][i], view="side", walk=1, walkRate=6, expr="determined", k=f"tw{i}") for i in range(3)],
  [[-.4, 1.2, 6.4], [-.1, 1.3, 5.8]], [[-1.4, 1.6, -4], [-1.0, 2.0, -6]], fov=50, music="dread", sfx=[["tick6", 0]])
J("@N07.1", "underport", [US(0, 2, k="us10", hold="tatab", arms="show", expr="worry", sweat=1)], [[.2, 1.25, 2.9], [.2, 1.25, 2.75]], [[.15, 1.2, 2], [.15, 1.2, 2]], fov=40, o={"dof": .009}, sfx=[["sparkle", .1]])
J("@N07.2", "underport", [US(0, 2, k="us10", hold="tatab", arms="show", exprs=[[0, "worry"], [.3, "scared"]], sweat=1)] + DWARVES(1.8, "scared", "f"), [[0, .9, 4.4], [0, .9, 4.2]], [[0, .8, 2], [0, .8, 2]], fov=46)
J("@N07.3", "officerroom", [SUGAR_ROOM(arms="eat", expr="smug")], [[1.2, 1.0, -.2], [1.1, 1.0, -.4]], [[1.4, .9, -1.6], [1.2, .95, -1.7]], fov=42, o={"dof": .006})
# ===== N08 caught; it ends up in his mouth
J("N08", "officerroom", [SU(-.6, -.4, k="su8", view="side", poses=[[0, "idle"], [.2, "reach"]], exprs=[[0, "angry"], [.2, "evil"]])] + [TT(.1 + i * .3, -.2, ["tontatta", "tontatta2", "tontatta3"][i], view="side", flip=True, expr="shock", k=f"tc{i}", alpha=K([.3 + i * .1, 1], [.35 + i * .1, 0])) for i in range(3)]
  + [TS(.1 + i * .3, -.2, k=f"tsd{i}", h=.45, alpha=K([.3 + i * .1, 0], [.35 + i * .1, 1]), expr="dots") for i in range(3)], [[0, .9, 3.0], [0, .9, 2.7]], [[0, .6, -.3], [0, .6, -.3]], fov=46, kicks=[.3],
  o={"hits": [[.3 + i * .1, [.1 + i * .3, .3, -.2], .45, "#c8a8ff"] for i in range(3)]}, sfx=[["sparkle", .3], ["sparkle", .4], ["sparkle", .5]])
J("@N08.1", "officerroom", [US(.7, .1, k="us11", view="side", flip=True, legs="kneel", arms="clutch", expr="pain", dmg=.8), SU(-.1, 0, k="su8b", view="side", hold="tatab", poses=[[0, "show"], [.35, "reach"]], exprs=[[0, "evil"], [.35, "cheeky"]])], [[.3, 1.0, 3.0], [.3, 1.0, 2.7]], [[.3, .8, 0], [.3, .8, 0]], fov=46, sfx=[["gulp", .5]])
J("@N08.3", "officerroom", [US(0, 0, k="us12", arms="eat", exprs=[[0, "eat"], [.4, "shock"]], dmg=.8, shake=K([.4, 0], [.5, .3]))], [[0, 1.6, 1.0], [0, 1.6, .85]], [[0, 1.58, 0], [0, 1.58, 0]], fov=40, o={"dof": .009})
# ===== N09 the face
J("N09", "officerroom", [US(0, 0, k="ush", expr="horror", shake=.35, arms="cheeks")], [[0, 1.6, 1.9], [0, 1.6, 1.5]], [[0, 1.55, 0], [0, 1.55, 0]], fov=42, kicks=[.05], music="battle", o={"hits": [[.05, [0, 1.58, 0], 1.2, "#ff9a2a"]], "bloom": .8, "speed": {"k": .7, "cx": 540, "cy": 760}}, sfx=[["boom", .05], ["roar", .1]])
J("@N09.1", "officerroom", [US(0, 0, k="ush", expr="horror", shake=.5, arms="cheeks")], [[0, 1.62, .95], [0, 1.62, .8]], [[0, 1.6, 0], [0, 1.6, 0]], fov=40, o={"bloom": .9, "speed": {"k": 1, "cx": 540, "cy": 760}}, sfx=[["braam", 0]])
J("@N09.2", "officerroom", [SU(0, 0, k="su9", arms="up", expr="horror", shake=.6)], [[0, .85, 1.4], [0, .85, 1.2]], [[0, .8, 0], [0, .8, 0]], fov=40, kicks=[.05], o={"dof": .008}, sfx=[["crack", .05]])
J("@N09.3", "officerroom", [SU(0, -.2, k="su10", arms="flail", expr="faint", roll=K([0, 0], [.7, 1.45], e="i"), y=K([0, 0], [.7, -.45], e="i"))], [[0, 1.0, 3.0], [0, 1.0, 2.7]], [[0, .55, -.2], [0, .5, -.2]], fov=46, kicks=[.72], o={"hits": [[.72, [0, .1, -.2], .8, "#ffffff"]]}, sfx=[["thump", .72]])
# ===== N10 everyone returns; memories flood back
J("N10", "dressrosa", [], [[0, 9, 18], [0, 8, 14]], [[0, 1, -6], [0, 1, -6]], fov=52, tr="flash", music="hope", o={"hits": [[.3, [0, 3, -4], 2.5, "#fff2a0"]], "bloom": 1.0}, sfx=[["choir", 0]])
J("@N10.1", "dressrosa", SWAP(-1.0, .3, "sw1", "guest2", .3, arms="cheer", expr="shock") + SWAP(.2, -.3, "sw2", "guest5", .45, arms="cheeks", expr="surprised") + SWAP(1.2, .4, "sw3", "guest6", .6, arms="up", expr="excited"),
  [[0, 1.3, 4.6], [0, 1.3, 4.2]], [[0, 1.0, 0], [0, 1.0, 0]], fov=48, o={"hits": [[.3, [-1.0, 1, .3], .7, "#fff2a0"], [.45, [.2, 1, -.3], .7, "#fff2a0"], [.6, [1.2, 1, .4], .7, "#fff2a0"]]}, sfx=[["sparkle", .3], ["sparkle", .45], ["sparkle", .6]])
J("@N10.3", "dressrosa", [C("guest4", -.35, 0, 1.65, k="dad", arms="hug", exprs=[[0, "surprised"], [.4, "cry"]]), C("guest3", .35, .1, 1.05, k="kid2", arms="hug", exprs=[[0, "surprised"], [.4, "cry"]], tears=1)], [[0, 1.1, 2.6], [0, 1.1, 2.3]], [[0, 1.0, 0], [0, 1.0, 0]], fov=44, o={"dof": .005, "bloom": .7})
J("@N10.5", "dressrosa", [C(c, x, z, 1.6, k=f"cr{i}", arms=a, expr=e, ph=i * .6) for i, (c, x, z, a, e) in enumerate([("guest1", -1.6, -.5, "cheer", "cry"), ("guest2", -.6, -1.0, "up", "laugh"), ("guest5", .6, -.8, "cheer", "happy"), ("guest6", 1.6, -.4, "wave", "cry"), ("guest4", 0, .4, "up", "excited")])],
  [[0, 1.6, 5.6], [0, 2.0, 5.0]], [[0, 1.3, -.4], [0, 1.4, -.4]], fov=50, o={"bloom": .7}, sfx=[["crowd", 0]])
# ===== N11 God Usopp
J("N11", "dressrosa", DWARVES(.6, "love", "g") + [C("guest2", -1.2, -.4, 1.6, k="w1", arms="pray", expr="cry"), C("guest6", 1.2, -.3, 1.6, k="w2", arms="wave", expr="love"), C("guest3", .1, -1.4, 1.55, k="w3", arms="cheer", expr="laugh")], [[0, 1.0, 4.4], [0, 1.0, 3.8]], [[0, 1.0, -.5], [0, 1.05, -.5]], fov=48, o={"dof": .004})
J("@N11.1", "underport", [US(0, -.5, k="us13", arms="idle", expr="faint", tilt=.2)] + DWARVES(.8, "love", "h"), [[0, .6, 3.4], [0, .7, 3.0]], [[0, 1.2, -.5], [0, 1.3, -.5]], fov=50, o={"beam": {"k": K([0, 0], [.4, 1]), "x": 540}, "bloom": .9}, sfx=[["choir", 0]])
J("@N11.2", "underport", [US(0, -.5, k="us13", arms="idle", expr="faint", tilt=.2)], [[0, 1.0, 2.6], [0, 1.4, 2.0]], [[0, 1.4, -.5], [0, 1.6, -.5]], fov=48, o={"beam": {"k": 1, "x": 540}, "bloom": 1.0})
MOB = lambda t0=0: [C(c, K([0, x], [3, x - 1.2]), z, 1.6, k=f"mob{i}", walk=1, walkRate=5, view="side", flip=True, expr=e, ph=i * .5) for i, (c, x, z, e) in enumerate([("citizen1", 4.5, 2.5, "angry"), ("citizen4", 5.4, 3.4, "furious"), ("citizen3", 6.2, 2.0, "angry"), ("citizen7", 5.0, 4.2, "evil"), ("citizen2", 6.8, 3.6, "furious")])]
FMOB = lambda: [C(c, x, K([0, z], [1.4, z - 1.6]), 1.6 + (i % 4) * .06 - .06, k=f"fm{i}", walk=1, walkRate=6, arms="up", expr=e, ph=i * .4) for i, (c, x, z, e) in enumerate([("citizen1", -1.5, 1.2, "angry"), ("citizen2", 1.6, 1.8, "furious"), ("citizen3", -.7, 3.2, "angry"), ("citizen4", .9, 3.8, "evil"), ("citizen5", 2.4, 3.0, "furious"), ("citizen6", -2.3, 2.8, "angry"), ("citizen7", -.2, 4.6, "furious"), ("citizen8", 1.7, 4.8, "angry")])]
# ===== N12 revived, Sugar goes after Luffy and Law in the Castle Garden; Usopp's Observation Haki awakens on the old King's Plateau
LUD = lambda x=1.0, z=0, **k: C("luffy@dr", x, z, 1.45, k=k.pop("k", "lud"), **k)
LAW = lambda x=-1.0, z=0, **k: C("law", x, z, 1.9, k=k.pop("k", "law"), **{"hold": "kikoku", **k})
J("N12", "palacegarden", [SU(0, .2, k="su12", arms="idle", exprs=[[0, "closed"], [.6, "tired"]])], [[0, .95, 1.4], [0, .95, 1.25]], [[0, .92, .2], [0, .92, .2]], fov=40, music="dread", o={"dof": .009}, sfx=[["heartbeat", .2]])
J("@N12.1", "palacegarden", [SU(0, .2, k="su12", arms="idle", exprs=[[0, "tired"], [.4, "cheeky"]])], [[0, .95, 1.1], [0, .95, 1.0]], [[0, .92, .2], [0, .92, .2]], fov=40, o={"dof": .009})
J("@N12.2", "oldplateau", [US(.15, -4.75, k="us14", view="side", poses=[[0, "pullback"]], legs="lunge", expr="determined")] + MOB(), [[2.3, 1.9, -.4], [2.1, 1.9, -1.0]], [[-2.2, .9, -12], [-2.3, .9, -12]], fov=46, music="battle", o={"rig": {"pull": K([0, .3], [1.4, .95])}}, sfx=[["wind", 0], ["rubber", .4]])
J("@N12.3", "oldplateau", [US(0, 0, k="us15", arms="idle", expr="serious")], [[0, 1.6, .9], [0, 1.6, .8]], [[0, 1.6, 0], [0, 1.6, 0]], fov=36, o={"gray": K([0, 0], [.4, 1]), "dof": .009}, sfx=[["foresight", 0]])
J("@N12.4", "oldplateau", [US(0, 0, k="us15", arms="idle", expr="fierce")], [[0, 1.6, .9], [0, 1.6, .75]], [[0, 1.6, 0], [0, 1.6, 0]], fov=36, kicks=[.05], o={"gray": 1, "hits": [[.05, [0, 1.6, 0], 1.0, "#ffffff"]]}, sfx=[["boom", .05]])
J("@N12.5", "void", [C("luffy@dr", -1.4, 0, 1.45, k="v1", legs="crouch", hat2d="straw", aura=1, auraCol="#7ae8ff", finish=False), C("sugar", 0, .3, 1.15, k="v2", arms="up", aura=1, auraCol="#7ae8ff", finish=False), C("law", 1.5, 0, 1.9, k="v3", aura=1, auraCol="#7ae8ff", finish=False)],
  [[0, 1.2, 6.2], [0, 1.2, 5.8]], [[0, 1.0, 0], [0, 1.0, 0]], fov=48, o={"bloom": 1.4})
J("@N12.6", "palacegarden", [LAW(-1.0, -.2, arms="hold", expr="tired", dmg=.5), LUD(1.0, -.2, legs="crouch", arms="idle", exprs=[[0, "tired"], [.5, "surprised"]], dmg=.6), SU(0, K([0, 1.4], [1.2, .9]), k="su13", poses=[[0, "idle"], [.3, "up"]], expr="cheeky")],
  [[0, 1.4, 4.4], [0, 1.4, 4.0]], [[0, 1.1, -.2], [0, 1.1, -.2]], fov=48)
# ===== N13 the Long Range Bagworm: Kuro Kabuto grown huge, the copied face flies right past her
J("N13", "oldplateau", FMOB() + [US(0, -4.7, k="us16", arms="pray", exprs=[[0, "grit"], [.55, "battlecry"]], shake=K([0, .15], [.5, .25], [.56, 0]))], [[.1, 1.9, -10.6], [.05, 1.9, -10.1]], [[0, 1.35, -4.6], [0, 1.35, -4.6]], fov=42, kicks=[.58],
  o={"rig": {"pull": K([0, 1], [.56, 1.05], [.6, 0]), "fly": K([0, -1], [.56, -1], [.57, 0], [1.4, .02])}, "speed": {"k": K([.55, 0], [.62, .9], [1.2, 0]), "cx": 540, "cy": 900}}, sfx=[["rubber", 0], ["whoosh", .58], ["sling", .58]])
J("@N13.1", "oldplateau", [], [[.6, 2.3, -9.0], [.2, 2.0, -12.0]], [[-30, 2, -118], [-32, 2, -119]], fov=34, o={"rig": {"pull": 0, "fly": K([0, .02], [1.0, 1.0]), "to": [-34, 3.5, -114]}}, sfx=[["whoosh", .05]])
J("@N13.2", "palacegarden", [SU(0, .3, k="su14", arms="up", exprs=[[0, "cheeky"], [.35, "horror"]], shake=K([.35, 0], [.4, .5])), US(K([0, -4], [.6, 4]), .9, y=.4, k="face", expr="horror", headOnly=True, roll=K([0, -.3], [.6, .3]))],
  [[0, 1.1, 2.6], [0, 1.1, 2.4]], [[0, 1.0, .3], [0, 1.0, .3]], fov=46, o={"speed": {"k": K([0, 0], [.2, .9], [.6, .2]), "cx": 540, "cy": 800}}, sfx=[["whoosh", .2], ["crack", .35]])
J("@N13.3", "palacegarden", [SU(0, .4, k="su15", arms="flail", expr="faint", roll=K([0, 0], [.6, 1.45], e="i"), y=K([0, 0], [.6, -.45], e="i")), LAW(-1.2, -.4, arms="hold", expr="surprised"), LUD(1.2, -.4, legs="crouch", expr="shock")],
  [[0, 1.2, 4.0], [0, 1.2, 3.6]], [[0, .7, -.2], [0, .7, -.2]], fov=48, kicks=[.62], o={"hits": [[.62, [0, .1, .4], .8, "#ffffff"]]}, sfx=[["thump", .62]])
# ===== N14 the bounty
J("N14", "dressrosa", [US(0, 0, k="us17", arms="hips", exprs=[[0, "confident"], [2.2, "excited"]])], [[0, 1.35, 2.4], [0, 1.35, 2.2]], [[0, 1.3, 0], [0, 1.3, 0]], fov=44, music="hope",
  o={"poster": {"k": K([0, 0], [.4, 1]), "name": "GOD USOPP", "from": "30,000,000", "to": "200,000,000", "flip": K([0, 0], [1.9, 0], [2.3, 1])}}, sfx=[["sparkle", .3], ["boom", 2.1]])
# ===== N15 the liar becomes the hero
J("N15", "dressrosa", [US(0, -.4, k="us18", arms="hips", exprs=[[0, "smug"], [.6, "awkward"]], sweat=1)] + DWARVES(.6, "love", "k"), [[0, .7, 3.4], [0, .8, 3.0]], [[0, 1.1, -.4], [0, 1.2, -.4]], fov=48)
J("@N15.2", "oldplateau", [US(0, 0, k="us19", hold="kabuto", poses=[[0, "idle"], [.4, "hips"]], exprs=[[0, "determined"], [.4, "confident"]])], [[1.4, .9, 3.6], [1.0, 1.1, 3.0]], [[0, 1.3, 0], [0, 1.4, 0]], fov=48, o={"dof": .004, "bloom": .7})
J("@N15.3", "oldplateau", [US(0, 0, k="us19", hold="kabuto", arms="hips", expr="happy")], [[0, 1.6, 1.3], [0, 1.6, 1.15]], [[0, 1.56, 0], [0, 1.56, 0]], fov=40, o={"dof": .008})

ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "HE BEAT HER WITH HIS FACE", "sub": "HOW USOPP BECAME A GOD", "until": "N02"},
      "gaps": dict({l: 0.12 for l in [f"N{i:02d}" for i in range(1, 16)]}, N05=.2, N09=.25, N11=.3, N13=.25), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/op02-usopp.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
