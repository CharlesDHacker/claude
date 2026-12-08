import json
# OP03 "Tony Tony Chopper" - Drum Island. Paper-doll cast over hand-painted backdrops (p3d/paintsets.js); the camera pans across each painting.
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
S = []
def J(at, set_, actors, p, l, fov=44, hand=.02, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": "io", "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def C(c, x, z=0, h=1.7, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h}, **k)
CH = lambda x=0, z=0, **k: C(k.pop("c", "chopper"), x, z, k.pop("h", 1.0), k=k.pop("k", "ch"), **k)
CH0 = lambda x=0, z=0, **k: CH(x, z, c="chopper0", **k)
HI = lambda x=0, z=0, **k: C("hiriluk", x, z, 2.15, k=k.pop("k", "hi"), **k)
KU = lambda x=0, z=0, **k: C("kureha", x, z, 1.75, k=k.pop("k", "ku"), **k)
LU = lambda x=0, z=0, **k: C("luffy@drum", x, z, 1.72, k=k.pop("k", "lu"), **k)
WA = lambda x=0, z=0, **k: C("wapol", x, z, 2.0, k=k.pop("k", "wa"), **k)
SO = lambda x, z, k, **kk: C("drumsoldier", x, z, 1.78, k=k, **kk)
RD = lambda x, z, k, **kk: dict({"type": "draw", "fn": "drawReindeer", "p": [x, 0, z], "h": kk.pop("h", 1.5), "k": k}, **kk)
def cam(x, y, d, tx=None, ty=None, dx=0, dz=-.3): tx = x if tx is None else tx; ty = y - .15 if ty is None else ty; return [[x, y, d], [x + dx, y, d + dz]], [[tx, ty, 0], [tx + dx, ty, 0]]
def SH(at, set_, actors, x, y, d, fov=44, tx=None, ty=None, dx=0, dz=-.3, **kw):
    p, l = cam(x, y, d, tx, ty, dx, dz); J(at, set_, actors, p, l, fov, **kw)
# ===== N01 hook
SH("N01", "dvillage", [CH(2.0, 0, arms="wave", exprs=[[0, "happy"], [.8, "excited"]])], 2.0, .75, 2.2, fov=42, dz=-.25, music="warm", o={"dof": .006}, sfx=[["sparkle", .2]])
SH("@N01.2", "dforest", [RD(-1.6, -.6, "r1", fur="#8a5a32"), RD(-.6, -1.2, "r2", fur="#9a6438"), RD(1.6, .3, "rc", blue=1, sad=1, h=1.1, flip=1)], .2, 1.2, 5.4, dx=.4, sfx=[["braam", .1]])
# ===== N02 blue nose, left behind
SH("N02", "dforest", [RD(.2, 0, "rc", blue=1, h=1.1, flip=1)], .9, .75, 1.7, fov=40, o={"dof": .008}, sfx=[["sparkle", .3]])
SH("@N02.2", "dforest", [RD(A(-1.0, -4.5, 0, 2.2, "lin"), -1.0, "r1", fur="#8a5a32", walk=1, flip=1), RD(A(-.2, -3.8, 0, 2.2, "lin"), -1.6, "r2", fur="#9a6438", walk=1, flip=1), RD(1.4, .3, "rc", blue=1, sad=1, h=1.1, flip=1)], .2, 1.2, 5.0, music="sorrow", o={"gray": .25})
# ===== N03 the Human-Human Fruit
SH("N03", "dforest", [RD(0, 0, "rc", blue=1, h=1.1, flip=1, alpha=K([0, 1], [.9, 1], [.95, 0])), CH0(0, 0, k="chA", alpha=K([0, 0], [.9, 0], [.95, 1]), arms="idle", exprs=[[0, "dots"], [1.3, "excited"]])], -1.0, .8, 2.6,
   o={"hits": [[.92, [-1, .6, 0], 1.2, "#fff6d8"]], "bloom": .8}, sfx=[["riser", 0], ["sparkle", .9]])
SH("@N03.1", "dforest", [CH0(-1.6, 0, k="chA", arms="cheer", expr="excited")], -1.6, .75, 1.9, fov=42, music="warm", o={"dof": .007}, sfx=[["sparkle", .1]])
SH("@N03.3", "dforest", [CH0(-1.6, 0, k="chA", view="side", arms="wave", expr="happy")], -1.2, .9, 3.0, dx=.3)
# ===== N04 people saw a monster
SH("N04", "dvillage", [C("villager1", -2.6, -.2, 1.75, k="v1", arms="cheeks", expr="horror"), C("villager2", -1.9, -.6, 1.65, k="v2", arms="cheeks", expr="scared"), CH0(-.6, .3, k="chB", view="side", flip=True, arms="wave", expr="happy")], -1.6, 1.1, 4.2, music="dread", sfx=[["braam", .1]])
SH("@N04.3", "dvillage", [CH0(-.6, 0, k="chB", arms="cheeks", exprs=[[0, "horror"]], shake=.4)], -.6, .72, 1.6, fov=40, kicks=[.05], o={"hits": [[.05, [-.6, .7, .3], 1.0, "#ffffff"]], "dof": .008}, sfx=[["boom", .05], ["hit", .1]])
# ===== N05 too human, too much of a monster
SH("N05", "dforest", [CH0(2.6, 0, k="chC", legs="sit", arms="idle", exprs=[[0, "sad"], [1.2, "cry"]], tears=K([0, 0], [1.2, 1]))], 2.6, 1.0, 4.2, tx=2.6, ty=.5, music="sorrow", o={"gray": .35}, sfx=[["heartbeat", .3]])
SH("@N05.2", "dcliff", [CH0(-6, 0, k="chC", legs="sit", arms="idle", expr="cry", tears=1)], -6, .6, 1.6, fov=40, o={"dof": .008, "gray": .3})
# ===== N06 Hiriluk saves him
SH("N06", "dforest", [CH0(1.2, .2, k="chC", legs="sit", arms="idle", expr="tired"), HI(A(4.2, 2.2, 0, 1.6), -.2, view="side", flip=True, walk=K([0, 1], [1.6, 1], [1.7, 0]), walkRate=3.5, expr="worry")], 2.0, 1.3, 5.0, music="warm")
SH("@N06.3", "dforest", [HI(1.9, -.1, arms="reach", expr="smile"), CH0(1.0, .3, k="chC", legs="sit", arms="cheeks", expr="scared")], 1.5, 1.4, 3.2, tx=1.5, ty=1.1, o={"dof": .005})
# ===== N07 a name and a pink hat
SH("N07", "dhut", [HI(-.6, -.3, arms="point", exprs=[[0, "happy"], [1.0, "laugh"]]), CH0(.7, .2, k="chD", arms="idle", expr="dots")], .1, 1.4, 4.2, sfx=[["whoosh", .2]])
SH("@N07.3", "dhut", [CH(.7, .2, k="chE", arms="cheeks", exprs=[[0, "excited"], [.6, "love"]], hearts=1)], .7, .78, 1.8, fov=40, o={"dof": .008, "hits": [[.05, [.7, 1.0, .2], .8, "#ffd0e0"]]}, sfx=[["sparkle", .05]])
# ===== N08 the dream: cherry blossoms on a frozen island
SH("N08", "dvillage", [HI(3.4, -.2, arms="cheer", exprs=[[0, "excited"]]), CH(4.4, .3, k="chF", arms="idle", expr="happy")], 3.9, 1.3, 4.4, tx=3.9, ty=1.2, music="hope")
SH("@N08.3", "dpink", [], 0, 1.6, 5.0, tx=0, ty=2.0, dz=-.5, o={"bloom": .7}, sfx=[["sparkle", .2]])
# ===== N09 heal a country's broken heart
SH("N09", "dnight", [C("villager1", -3.4, -.3, 1.75, k="v3", arms="idle", expr="sad"), C("villager2", -2.6, -.6, 1.65, k="v4", arms="idle", expr="sad"), HI(-1.4, .2, arms="hips", expr="determined")], -2.4, 1.3, 4.6)
SH("@N09.3", "dnight", [HI(-1.4, .2, arms="cheer", expr="happy")], -1.4, 1.75, 2.2, fov=40, o={"dof": .007})
# ===== N10 dying
SH("N10", "dhut", [HI(-1.0, -.2, arms="cheeks", expr="tired", shake=.15), CH(.3, .3, k="chG", arms="cheeks", expr="horror")], -.4, 1.3, 3.8, music="sorrow", sfx=[["heartbeat", .2]])
# ===== N11 the mushroom in the book, the climb
SH("N11", "dhut", [CH(-2.6, 0, k="chH", arms="reach", exprs=[[0, "worry"], [.9, "excited"]])], -2.6, .8, 2.0, fov=40, o={"dof": .007})
SH("@N11.3", "dcliff", [CH(A(-7.8, -5.2, 0, 3.0, "lin"), 0, k="chI", view="side", walk=1, walkRate=3.5, expr="determined")], -6.4, 1.1, 4.0, dx=.6, music="dread", sfx=[["whoosh", .1]])
# ===== N12 the skull meant poison
SH("N12", "dhut", [CH(-.2, .2, k="chJ", arms="cheer", expr="excited"), HI(-1.4, -.2, arms="idle", exprs=[[0, "happy"], [.8, "worry"]])], -.8, 1.5, 4.6, o={"hits": [[1.2, [-1.4, 1.9, -.2], .7, "#ff3a3a"]], "gray": K([0, 0], [1.1, 0], [1.4, .5])}, sfx=[["braam", 1.2]])
# ===== N13 he ate it anyway
SH("N13", "dhut", [HI(-1.4, -.2, k="hi2", arms="eat", exprs=[[0, "worry"], [1.0, "smile"]], tears=K([0, 0], [1.4, 1])), CH(-.2, .2, k="chJ", arms="idle", expr="happy")], -.8, 1.5, 4.6, music="sorrow")
SH("@N13.3", "dhut", [HI(-1.4, -.2, k="hi2", arms="eat", expr="smile", tears=1)], -1.4, 1.82, 1.6, fov=40, o={"dof": .008})
# ===== N14 Wapol's lie
SH("N14", "dnight", [WA(5.0, -.4, arms="hips", exprs=[[0, "smug"], [.8, "evil"]]), SO(3.8, -.8, "s1", arms="idle", expr="neutral"), SO(6.2, -.8, "s2", arms="idle", expr="neutral")], 5.0, 1.4, 5.0, music="dread", sfx=[["braam", .1]])
SH("@N14.3", "dnight", [WA(5.0, -.4, arms="point", expr="evil")], 5.0, 1.72, 2.0, fov=40, o={"dof": .007})
# ===== N15 he walks in knowing it is a trap
SH("N15", "dnight", [HI(A(-.8, 1.6, 0, 2.2, "lin"), 0, view="side", walk=K([0, 1], [2.2, 1], [2.3, 0]), walkRate=3.2, expr="determined"), SO(3.0, -.6, "s3", arms="point", expr="neutral"), SO(4.0, -.3, "s4", arms="point", expr="neutral")], 1.6, 1.3, 5.6)
SH("@N15.3", "dnight", [HI(1.6, 0, arms="hips", expr="determined")], 1.6, 1.85, 2.0, fov=40, o={"dof": .008})
# ===== N16 when does a person die?
SH("N16", "dnight", [HI(1.6, 0, arms="point", expr="determined")], 1.4, 1.8, 2.6, fov=42, music="sorrow")
SH("@N16.1", "dnight", [SO(3.0, -.6, "s3", arms="point", expr="neutral"), SO(4.0, -.3, "s4", arms="point", expr="worry")], 3.5, 1.4, 3.4, o={"gray": .4})
SH("@N16.4", "dhut", [HI(-1.0, -.2, k="hi3", arms="cheeks", expr="tired")], -1.0, 1.4, 3.4, o={"gray": .55})
# ===== N17 when they are forgotten
SH("N17", "dnight", [HI(1.6, 0, arms="idle", expr="smile", tears=1)], 1.6, 1.88, 1.35, fov=38, o={"dof": .01}, sfx=[["heartbeat", .1]])
# ===== N18 on his own terms, smiling (cut away)
SH("N18", "dnight", [HI(1.6, 0, arms="cheer", expr="laugh")], 1.6, 1.4, 4.6, tx=1.6, ty=1.6, o={"hits": [[1.6, [1.6, 2.0, 0], 2.0, "#ffffff"]], "bloom": .8}, sfx=[["boom", 1.6]])
SH("@N18.2", "dforest", [CH(.4, 0, k="chK", legs="sit", arms="cheeks", expr="cry", tears=1)], .4, .7, 1.8, fov=40, o={"dof": .008, "gray": .3})
# ===== N19 Kureha
SH("N19", "dhut", [KU(1.6, -.2, arms="hips", expr="smug"), CH(.4, .3, k="chL", arms="reach", exprs=[[0, "cry"], [1.4, "determined"]])], 1.0, 1.3, 3.8, music="hope")
SH("@N19.3", "dhut", [KU(1.6, -.2, arms="point", expr="laugh")], 1.6, 1.55, 2.0, fov=40, o={"dof": .007})
# ===== N20 six years
SH("N20", "dhut", [CH(-2.6, 0, k="chM", arms="reach", expr="determined")], -2.6, .85, 2.4, fov=40, dx=.5, o={"dof": .006}, sfx=[["whoosh", .2]])
SH("@N20.3", "dhut", [CH(-.4, .3, k="chM2", arms="hips", expr="confident")], -.4, .78, 1.6, fov=40, o={"dof": .008, "hits": [[.1, [-.4, .9, .3], .6, "#fff2c0"]]}, sfx=[["sparkle", .1]])
# ===== N21 the boy in the straw hat
SH("N21", "dcliff", [LU(A(-8.0, -5.6, 0, 2.6, "lin"), 0, view="side", walk=1, walkRate=3.4, expr="determined")], -6.6, 1.2, 4.4, dx=.5, music="warm")
SH("@N21.4", "dnight", [LU(-.6, 0, arms="point", expr="excited"), CH(.8, .3, k="chN", arms="cheeks", expr="horror")], .1, 1.2, 3.6)
# ===== N22 he couldn't, he was a monster
SH("N22", "dnight", [CH(.8, .3, k="chO", arms="cheeks", expr="cry", tears=1)], .8, .78, 1.7, fov=40, music="sorrow", o={"dof": .008})
SH("@N22.2", "dnight", [LU(-.6, 0, arms="hips", expr="happy"), CH(.8, .3, k="chO", arms="cheeks", expr="cry", tears=1)], .1, 1.25, 3.4, dx=.3)
# ===== N23 "Shut up! Let's go!"
SH("N23", "dnight", [LU(-.6, 0, arms="cheer", expr="excited", shake=.25)], -.6, 1.55, 1.9, fov=40, kicks=[.6], music="hope", o={"dof": .007, "hits": [[.6, [-.6, 1.5, 0], 1.0, "#fff2c0"]]}, sfx=[["boom", .6]])
SH("@N23.3", "dnight", [CH(.8, .3, k="chP", arms="cheer", exprs=[[0, "cry"], [.4, "laugh"]], tears=1)], .8, .78, 1.8, fov=40, o={"dof": .008})
# ===== N24 the cannons, Hiriluk's research
SH("N24", "dnight", [KU(-3.0, -.2, arms="point", expr="smile")], -3.0, 1.45, 3.4, tx=-2.4, ty=2.2, o={"hits": [[1.6, [-1, 5.5, -6], 1.6, "#ff9ac0"], [2.3, [1, 6.5, -7], 1.6, "#ff9ac0"], [3.0, [3, 6, -7], 1.6, "#ff9ac0"]], "bloom": .9}, sfx=[["boom", 1.6], ["boom", 2.3], ["boom", 3.0]])
# ===== N25 the snow turned pink
SH("N25", "dpink", [], -3.0, 1.6, 5.0, tx=-2.0, ty=2.0, dx=2.4, dz=-.6, music="warm", o={"bloom": .8}, sfx=[["sparkle", .2]])
SH("@N25.2", "dpink", [CH(2.4, .3, k="chQ", arms="idle", look=K([0, .4]), expr="cry", tears=1), LU(1.0, 0, arms="hips", expr="happy")], 1.7, 1.2, 3.8, tx=1.7, ty=1.4, o={"bloom": .6})
# ===== N26 the dream came true; he never died
SH("N26", "dpink", [CH(2.4, .3, k="chR", arms="idle", exprs=[[0, "cry"], [1.0, "smile"]], tears=1)], 2.4, .8, 1.8, fov=40, o={"dof": .008, "bloom": .6})
SH("@N26.3", "dpink", [HI(-.4, -1.2, k="hig", arms="wave", expr="laugh", alpha=K([0, 0], [.8, .55])), CH(1.2, .5, k="chR", arms="wave", expr="smile", tears=1)], .3, 1.5, 4.8, tx=.3, ty=1.4, dz=-.6, o={"bloom": .7, "fadeOut": 1})
CAPN = {"N01": 3, "N02": 4, "N03": 4, "N04": 4, "N05": 3, "N06": 4, "N07": 3, "N08": 4, "N09": 3, "N10": 2, "N11": 5, "N12": 2, "N13": 4, "N14": 3, "N15": 4, "N16": 3, "N17": 1, "N18": 2, "N19": 3, "N20": 4, "N21": 5, "N22": 3, "N23": 3, "N24": 3, "N25": 3, "N26": 4}
for d in S:
    if "atc" in d:
        n = int(d["atc"].split(".")[1]); d["atc"] = "@%s.%d" % (d["at"], min(n, CAPN[d["at"]] - 1))
lines = [f"N{i:02d}" for i in range(1, 27)]
ep = {"lead": 0.05, "tail": 1.2, "start": 0.2, "loop": True, "title": {"text": "HIS OWN HERD HATED HIM?!", "sub": "TONY TONY CHOPPER", "until": "N02"},
      "gaps": dict({l: 0.18 for l in lines}, N05=.35, N09=.3, N13=.4, N17=.6, N18=.5, N23=.25, N24=.3, N25=.4), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/op03-chopper.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
