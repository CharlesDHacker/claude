import json, math
# JP15 Kiyohime, hybrid 2D/3D: shock title, hosts in the story world, every beat acted out with a matching face,
# ~1-1.5 s cuts with emotional holds, 2D serpent, loop back to the opening crane.
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def O(c, a, hz, ph=0): return {"osc": [c, a, hz, ph]}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=40, e="io", hand=.03, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {})); d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    if any(x.get("type") in ("mio", "kon") for x in actors) and "bloom" not in o: o["bloom"] = .26   # white fur must not bloom out
    d.update(kw); S.append(d)
MIO = lambda x=-.6, z=4.4, y=0, **k: dict({"type": "mio", "p": [x, y, z], "h": 1.1}, **k)
KON = lambda x=.75, z=4.6, y=0, **k: dict({"type": "kon", "p": [x, y, z], "h": .72, "flip": True}, **k)
T = lambda c, x, y, z, h=1.62, **k: dict({"type": "toon", "c": c, "p": [x, y, z], "h": h}, **k)
KIYO = lambda x, y, z, h=1.56, **k: T("kiyohime", x, y, z, h, **k)
ANCH = lambda x, y, z, h=1.7, **k: T("anchin", x, y, z, h, **k)
CRANE = [[1.6, 6.2, 17], [.4, 1.5, 9.6]]   # the opening crane; the last shot returns to its first point for the loop
HOP = K([0, 0], [.16, .32], [.34, 0], e="o")  # a little leap, in metres

# ================= cold open: the temple, now =================
J("L01", "temple", [MIO(x=A(-1.6, -.6, 0, 1.2, "o"), walk=A(1, 0, 1.1, 1.3), walkRate=9, expr="happy", hands="up", look=[1, -.3]), KON(expr="calm", look=[-1, -.1])], CRANE, [[0, 3, 0], [0, 1.9, 2]], fov=40, music="koto", sfx=[["bell", 0.2]])
J("@L01.1", "temple", [MIO(expr="happy", hands="cheeks", hop=1, look=[0, 0]), KON(expr="smile", look=[-1, -.2])], [[-.25, .9, 6.6], [-.3, .88, 6.2]], [[-.5, .75, 4.4], [-.5, .75, 4.4]], fov=36, tr="whip", sfx=[["whoosh", 0]])
J("@L01.2", "temple", [MIO(expr="happy", hands="point", look=[1, -1]), KON(expr="wide", look=[-1, -.4])], [[-1.5, .55, 7.6], [-1.35, .6, 7.1]], [[-.2, 2.3, 1.2], [-.2, 2.5, 1.2]], fov=48, tr="whip", sfx=[["whoosh", 0]])
# Kon leaps in front of her
J("L02", "temple", [MIO(expr="shock", hands="chest", look=[1, 0]), KON(x=A(1.5, .05, 0, .34, "o"), y=HOP, z=4.85, expr="serious", look=[-1, -.2])], [[1.5, .8, 8.0], [1.35, .78, 7.6]], [[.05, .55, 4.6], [.05, .55, 4.6]], fov=40, tr="whip", kicks=[0.32], music="kotodread", sfx=[["whoosh", 0], ["boom", 0.32]])
J("@L02.1", "temple", [], [[.4, 1.0, 3.4], [.2, 1.1, 2.6]], [[0, 3.7, 0], [0, 3.7, 0]], fov=44, o={"bloom": .7})

# ================= 1,000 years ago: the inn =================
STAFF = dict(hold="staff", arms="cane", kasa=True)
J("L03", "road", [ANCH(0, 0, A(-2, 2.2, 0, 1.3, "lin"), walk=1, walkRate=3, expr="smile", **STAFF)], [[0, 1.1, 6.6], [0, 1.15, 7.2]], [[0, 1.1, 0], [0, 1.2, 2]], fov=40, tr="flash", music="kotohope", o={"label": "1,000 YEARS AGO", "labelAt": .2})
J("@L03.1", "road", [ANCH(0, 0, A(1, -1.4, 0, 1.8, "lin"), walk=1, walkRate=3, view="side", flip=True, expr="smile", look=[1, -.1], **STAFF)], [[3.1, 1.3, A(1.4, -1.0, 0, 1.8, "lin")]] * 2, [[0, 1.15, A(1, -1.4, 0, 1.8, "lin")]] * 2, fov=40, e="lin", tr="whip", sfx=[["whoosh", 0]])
J("@L03.2", "inn", [ANCH(A(3.2, .8, 0, 1.2, "o"), 0, -.2, walk=A(1, 0, 1.0, 1.2), sideWalk=True, flip=True, expr="smile", **STAFF)], [[0, 1.4, 5.2], [0, 1.35, 4.6]], [[0, 1.1, -1], [0, 1.1, -1]], fov=40, tr="whip", sfx=[["whoosh", 0]])
# she peeks out from behind the gold screen
J("@L03.3", "inn", [KIYO(-2.55, 0, -3.1, expr="wide", arms="clasp", flip=True, look=[1, 0], lean=A(-.02, .08, 0, .5, "o")), ANCH(.8, 0, -.2, expr="smile", look=[-1, -.1], **STAFF)], [[-1.0, 1.42, -.2], [-1.15, 1.42, -.6]], [[-2.55, 1.35, -3.1], [-2.55, 1.35, -3.1]], fov=34, tr="whip", sfx=[["whoosh", 0], ["sparkle", .3]])
J("L04", "inn", [KIYO(-.8, 0, 0, expr="smile", arms="clasp", flip=True, look=[1, 0], tilt=O(0, .05, .5)), ANCH(.8, 0, -.2, expr="neutral", hold="staff", arms="cane")], [[-.6, 1.38, 1.7], [-.65, 1.4, 1.35]], [[-.8, 1.34, 0], [-.8, 1.36, 0]], fov=36, tr="whip", sfx=[["whoosh", 0]], o={"label": "KIYOHIME", "labelAt": .4})
J("@L04.1", "inn", [KIYO(-.8, 0, 0, expr="happy", arms="clasp", flip=True, look=[1, -.2], hearts=True, hop=.25), ANCH(.8, 0, -.2, expr="neutral", hold="staff", arms="cane")], [[-.75, 1.42, 1.25], [-.78, 1.42, 1.0]], [[-.8, 1.4, 0], [-.8, 1.4, 0]], fov=34, kicks=[0.05], sfx=[["sparkle", 0.05]])
J("@L04.2", "inn", [KIYO(-.8, 0, 0, expr="happy", arms="clasp", flip=True, look=[1, -.2], hearts=True), ANCH(.8, 0, -.2, expr="worry", sweat=True, look=[-1, 0], hold="staff", arms="cane")], [[.1, 1.3, 5.9], [.1, 1.32, 5.4]], [[0, 1.0, -.1], [0, 1.0, -.1]], fov=40)
# "Will you come back for me?" -- she reaches out to him
J("L05", "inn", [KIYO(-.8, 0, 0, expr="worry", arms="clasp", arms2="offer", mix=A(0, 1, .15, .9), flip=True, look=[1, -.2], headDown=A(0, -.04, .2, 1)), ANCH(.8, 0, -.2, expr="neutral", hold="staff", arms="cane")], [[1.4, 1.45, 1.6], [1.25, 1.45, 1.35]], [[-.8, 1.32, 0], [-.8, 1.32, 0]], fov=34, tr="whip", sfx=[["whoosh", 0]], hand=.015)
# "Of course. On my way home. I promise." -- sweating, glancing at the door, then a hand to his heart
J("L06", "inn", [KIYO(-.8, 0, 0, expr="worry", arms="offer", flip=True), ANCH(.8, 0, -.2, expr="worry", arms="chest", sweat=True, look=[1, .2])], [[-.4, 1.5, 1.4], [-.25, 1.48, 1.15]], [[.8, 1.45, -.2], [.8, 1.45, -.2]], fov=34, tr="whip", sfx=[["whoosh", 0]])
J("@L06.1", "inn", [ANCH(.8, 0, -.2, expr="smile", arms="gesture", sweat=True, look=[K([0, 1], [.6, -1], [1.4, 1]), 0])], [[-.1, 1.5, 1.3], [0, 1.5, 1.1]], [[.8, 1.48, -.2], [.8, 1.48, -.2]], fov=34, hand=.02)
J("@L06.2", "inn", [KIYO(-.8, 0, 0, expr="happy", arms="clasp", flip=True, hearts=True, look=[1, -.1]), ANCH(.8, 0, -.2, expr="smile", arms="chest", sweat=True, look=[-1, 0])], [[.1, 1.3, 5.8], [.1, 1.3, 5.3]], [[0, 1.0, -.1], [0, 1.0, -.1]], fov=40, sfx=[["sparkle", 0.1]])

# ================= he lied =================
J("L07", "inn", [KIYO(0, 0, 0, expr="sad", arms="clasp", look=[0, -.2], headDown=A(0, .06, 0, 1.4))], [[0, 1.4, 5.0], [0, 1.35, 3.4]], [[0, 1.1, 0], [0, 1.2, 0]], fov=40, tr="fade", music="sorrow", hand=.01)
J("@L07.1", "road", [ANCH(0, 0, A(3, -2.4, 0, 1.3, "lin"), walk=1, walkRate=4, view="side", flip=True, expr="worry", sweat=True, look=[K([0, 1], [.4, -1], [.9, 1]), 0], **STAFF)], [[3.1, 1.3, A(3.2, -2.2, 0, 1.3, "lin")]] * 2, [[0, 1.1, A(3, -2.4, 0, 1.3, "lin")]] * 2, fov=40, e="lin", tr="whip", sfx=[["whoosh", 0]], o={"impact": {"text": "DIFFERENT ROAD", "at": .45, "y": 760, "s": 1.0, "d": .85}})
J("L08", "temple", [MIO(expr="angry", hands="fists", shake=.5, hop=A(.6, 0, 0, .6)), KON(expr="calm", look=[-1, -.2])], [[-.9, .95, 6.0], [-.85, .95, 5.7]], [[-.6, .8, 4.4], [-.6, .8, 4.4]], fov=36, tr="whip", kicks=[0.15], music="koto", sfx=[["whoosh", 0], ["hit", .15]])

# ================= the chase =================
J("L09", "road", [], [[0, 3, 10], [0, 3, 10]], [[0, 1, 0], [0, 1, 0]], fov=40, tr="whip", music="taiko", o={"ov": {"type": "map", "k": A(0, .62, .1, 1.5, "io")}}, sfx=[["whoosh", 0]])
J("@L09.1", "road", [KIYO(0, 0, A(5, -1, 0, .9, "lin"), walk=1, walkRate=10, view="side", flip=True, expr="cry", arms="down")], [[3.3, .55, A(5.3, -.7, 0, .9, "lin")]] * 2, [[0, .45, A(5, -1, 0, .9, "lin")]] * 2, fov=40, e="lin", tr="whip", sfx=[["whoosh", 0]], o={"impact": {"text": "BAREFOOT", "at": .15, "y": 700, "s": 1.1, "d": .7}})
J("@L09.2", "road", [KIYO(0, 0, A(-6, 1.8, 0, 1.1, "lin"), walk=1, walkRate=10, expr="cry", arms="open")], [[0, .6, A(5.6, 6.4, 0, 1.1, "lin")]] * 2, [[0, 1.1, A(0, 2.2, 0, 1.1, "lin")]] * 2, fov=44, e="lin", tr="whip", sfx=[["whoosh", 0]])
J("L10", "road", [KIYO(0, 0, 0, expr="shout", arms="offer", shake=.35)], [[.3, 1.42, 1.5], [.25, 1.42, 1.2]], [[0, 1.36, 0], [0, 1.36, 0]], fov=36, tr="whip", kicks=[.05], sfx=[["whoosh", 0]])
# far down the road he hears her, looks back, and bolts
J("@L10.1", "road", [ANCH(0, 0, A(-14, -19, .25, .8, "i"), walk=A(0, 1, .2, .3), walkRate=9, expr="shock", look=[0, -.2], flip=True, **STAFF), KIYO(-.7, 0, 3, expr="shout", arms="offer", flip=True)], [[-1.6, 1.3, 6.5], [-1.4, 1.3, 6.0]], [[0, 1.1, -10], [0, 1.1, -10]], fov=34, tr="whip", sfx=[["whoosh", 0]])

# ================= the river =================
BZ = A(2.8, -4.5, 0, 1.45, "io")
J("L11", "river", [ANCH(1.0, .5, A(1.8, -5.5, 0, 1.45, "io"), h=1.6, expr="worry", look=[1, .2], **STAFF), T("ferryman", 1.0, .5, A(4.0, -3.3, 0, 1.45, "io"), 1.5, expr="neutral", arms="cane", hold="staff", holdRot=.35, lean=O(.04, .05, .9))],
  [[5.8, 2.0, 7.5], [5.0, 1.8, 1.0]], [[1, 1.0, 2.6], [1, 1.0, -4.2]], fov=40, tr="flash", music="kotodread", o={"label": "HIDAKA RIVER", "labelAt": .2, "boatZ": BZ, "boatRot": math.pi / 2}, sfx=[["wind", 0], ["splash", .4]])
J("@L11.1", "river", [ANCH(1.0, .5, -5.5, h=1.6, expr="serious", arms="gesture", look=[-1, 0], flip=True, **{k: v for k, v in STAFF.items() if k != "arms"}), T("ferryman", 1.0, .5, -3.3, 1.5, expr="neutral", arms="hold", look=[1, 0])],
  [[1.8, 1.8, -1.0], [1.7, 1.78, -1.3]], [[.8, 1.4, -5.5], [.8, 1.4, -5.5]], fov=38, tr="whip", sfx=[["whoosh", 0]], o={"boatZ": -4.5, "boatRot": math.pi / 2})
J("@L11.2", "river", [T("ferryman", 1.0, .5, -3.3, 1.5, expr="serious", arms="hold", look=[-1, 0], headDown=K([0, 0], [.4, .12], [.7, 0], [1.0, .12], [1.3, 0]))],
  [[2.2, 1.85, -2.0], [2.15, 1.85, -2.2]], [[1.0, 1.6, -3.3], [1.0, 1.6, -3.3]], fov=34, tr="whip", sfx=[["whoosh", 0]], o={"boatZ": -4.5, "boatRot": math.pi / 2})
# she reaches the empty bank -- no boat for her
J("L12", "river", [KIYO(A(-4, -2, 0, .7, "o"), .38, 9.2, walk=A(1, 0, .6, .75), walkRate=9, view="side", expr="sad", arms="down", look=[-1, 0])], [[2.5, 1.2, 14.5], [1.6, 1.1, 13]], [[-2, 1.1, 8], [-2, 1.1, 8]], fov=40, tr="whip", hand=.01, sfx=[["whoosh", 0]], o={"boatZ": -4.5, "boatRot": math.pi / 2})
J("@L12.1", "river", [KIYO(-2, .38, 9.2, expr="fierce", arms="down", shake=.2, look=[-1, -.1])], [[-2.4, 1.6, 10.4], [-2.35, 1.6, 10.2]], [[-2, 1.48, 9.2], [-2, 1.48, 9.2]], fov=32, kicks=[.05], sfx=[["hit", .05]], o={"boatZ": -4.5, "boatRot": math.pi / 2})
J("L13", "river", [KIYO(A(-2, -2.8, 0, 1.8, "lin"), A(.38, -1.3, 0, 1.8, "i"), A(9.2, 7.4, 0, 1.8, "lin"), walk=1, walkRate=1.6, view="side", flip=True, expr="fierce", arms="down")], [[2.0, .9, 14], [1.6, .7, 13]], [[-2.4, .8, 8], [-2.4, .5, 8]], fov=40, sfx=[["splash", 1.2]], o={"boatZ": -4.5, "boatRot": math.pi / 2})
J("@L13.1", "river", [], [[0, .5, 6], [0, .48, 5.6]], [[0, .4, 0], [0, .4, 0]], fov=40, tr="whip", o={"ov": {"type": "scales", "k": A(0, 1, .1, 2.0, "io")}, "bloom": .9, "boatX": 12}, sfx=[["whoosh", 0], ["riser", 0.1]])
# what came out the other side
SR = {"mode": "rise", "x": -2.4, "z": 0}
J("L14", "river", [], [[1.5, .4, 9], [1.3, .45, 8.5]], [[-2.4, 1.2, 0], [-2.4, 1.6, 0]], fov=46, tr="flash", o={"serp2": dict(SR, k=A(0, .3, 0, .66, "lin")), "bloom": .8, "boatX": 12}, sfx=[["splash", 0.1]])
J("@L14.1", "river", [], [[1.3, .45, 8.5], [1.0, .5, 7.6]], [[-2.4, 1.8, 0], [-2.4, 3.0, 0]], fov=46, o={"serp2": dict(SR, k=A(.3, .9, 0, 1.17, "o"), lean=O(0, .3, .8)), "bloom": .8, "boatX": 12}, sfx=[["splash", 0.1], ["riser", 0]])
J("@L14.2", "river", [], [[.4, 3.4, 7.0], [.2, 3.6, 6.4]], [[-2.4, 4.9, 0], [-2.4, 5.0, 0]], fov=44, kicks=[.05], o={"serp2": dict(SR, k=1, roar=1), "impact": {"text": "SERPENT", "at": .05, "y": 720}, "bloom": 1.0, "boatX": 12}, sfx=[["roar", .05], ["boom", .05]])

# ================= the bell =================
J("L15", "temple", [ANCH(A(-.4, .2, 0, 1.4, "lin"), 0, A(15, 5.2, 0, 1.4, "o"), walk=1, walkRate=10, expr="scared", arms="open", sweat=True)], [[0, 1.4, 10.6], [0, 1.4, 10.0]], [[0, 1.85, 4], [0, 1.85, 4]], fov=40, tr="whip", music="taiko", o={"label": "DŌJŌ-JI", "labelAt": .3}, sfx=[["whoosh", 0]])
# the monks wave him in under the bell
MONKS = lambda ar="gesture", lk=[-1, 0]: [T("monkOld", .98, .6, 1.25, 1.66, expr="serious", arms=ar, look=lk), T("monkYoung", -.98, .6, 1.2, 1.76, expr="worry", arms=ar, flip=True, look=[1, 0])]
J("@L15.1", "temple", MONKS() + [ANCH(A(.9, 0, 0, .9, "o"), A(0, .6, .2, .6, "o"), A(3.4, .1, 0, .9, "o"), walk=A(1, 0, .8, .95), walkRate=9, expr="scared", arms="chest", shake=.3, headDown=A(0, .14, .6, 1.2))],
  [[0, 1.7, 6.6], [0, 1.75, 6.2]], [[0, 1.5, .8], [0, 1.5, .8]], fov=42, tr="whip", sfx=[["whoosh", 0]], o={"bellY": 2.45})
J("@L15.2", "temple", MONKS("up", [-.4, -1]) + [ANCH(0, .6, .1, h=1.6, expr="scared", arms="chest", shake=.3, headDown=.16)],
  [[0, 2.0, 5.6], [0, 1.9, 5.2]], [[0, 2.0, 0], [0, 1.6, 0]], fov=44, o={"bellY": A(2.45, .6, .05, .95, "i")}, kicks=[.95], sfx=[["boom", .95]])
J("@L15.3", "temple", MONKS("clasp", [-.3, .2]), [[.2, 1.9, 4.2], [.2, 1.95, 3.9]], [[0, 1.7, 0], [0, 1.75, 0]], fov=46, kicks=[.05], o={"bellY": .6, "bloom": .7}, sfx=[["bell", 0.05]])
# she finds it, and coils seven times
J("L16", "temple", [], [[0, 1.1, 11], [0, 1.2, 9.6]], [[0, .9, 4], [0, 1.1, 2]], fov=44, tr="whip", o={"bellY": .6, "serp2": {"mode": "slither", "k": A(0, 1, 0, 1.4), "x": 0, "z": 4.5, "w": 6.5, "y": 3.05}}, sfx=[["whoosh", 0], ["roar", 0.7]])
J("@L16.1", "temple", [], [[0, 2.2, 7.4], [0, 2.25, 6.8]], [[0, 1.85, 0], [0, 1.85, 0]], fov=44, tr="whip", o={"bellY": .6, "serp2": {"mode": "coil", "k": A(.15, .7, 0, 1.26, "io")}}, sfx=[["whoosh", 0]])
J("@L16.2", "temple", [], [[0, 2.4, 6.4], [0, 2.45, 6.0]], [[0, 2.0, 0], [0, 2.0, 0]], fov=46, kicks=[0.1], o={"bellY": .6, "serp2": {"mode": "coil", "k": A(.7, 1, 0, .6, "o")}, "impact": {"text": "×7", "at": .1, "y": 760, "s": 2.2}}, sfx=[["boom", 0.1]])
J("L17", "temple", [], [[0, 2.0, 7.2], [0, 2.1, 6.0]], [[0, 2.0, 0], [0, 2.0, 0]], fov=44, tr="whip", music="kotodread", o={"bellY": .6, "serp2": {"mode": "coil", "k": 1}, "bellHeat": A(0, .8, .2, 1.75, "io"), "bloom": A(.5, 1.1, .2, 1.75)}, sfx=[["whoosh", 0], ["riser", 0.3]])
J("@L17.2", "temple", [], [[0, 2.9, 5.8], [0, 2.95, 5.4]], [[0, 3.0, 0], [0, 3.1, 0]], fov=48, o={"bellY": .6, "serp2": {"mode": "coil", "k": 1, "roar": 1}, "bellHeat": 1, "bloom": 1.3}, kicks=[0.2], sfx=[["roar", 0.2]])

# ================= the cost =================
J("L18", "temple", [MIO(expr="scared", hands="mouth", look=[1, -.6], shake=.15), KON(expr="sad", look=[-1, -.3])], [[-.85, .95, 5.9], [-.8, .95, 5.75]], [[-.6, .82, 4.4], [-.6, .82, 4.4]], fov=34, tr="fade", music="sorrow", hand=.008)
# the bell cools, and when it is lifted there is only ash
J("L19", "temple", MONKS("up", [-.3, -1]), [[0, 2.0, 6.6], [0, 1.8, 5.8]], [[0, 1.6, 0], [0, 1.2, 0]], fov=40, e="lin", hand=.008, o={"bellY": A(.6, 2.2, .5, 2.2, "io"), "bellHeat": A(.35, 0, 0, 1.0, "o"), "ash": A(.7, 1, .5, 1.5), "bloom": .6})
J("@L19.1", "temple", MONKS("clasp", [-.3, .3]), [[.3, 1.7, 3.4], [.25, 1.6, 3.1]], [[0, .8, 0], [0, .75, 0]], fov=44, e="lin", hand=.006, o={"bellY": 2.2, "ash": 1})
# present day: an old monk unrolls the story scroll for Mio and Kon
J("@L19.2", "temple", [T("monkOld", 1.0, 0, 4.1, 1.66, expr="smile", arms="hold", hold="scroll", unroll=A(.1, 1, .1, 1.1, "o"), look=[-1, .1]), MIO(x=-.5, expr="wide", hands="chest", look=[1, -.2]), KON(x=.2, expr="calm", look=[1, -.2], flip=False)],
  [[.25, 1.2, 10.6], [.28, 1.2, 10.1]], [[.25, .95, 4.3], [.25, .95, 4.3]], fov=40, tr="whip", sfx=[["whoosh", 0]], o={"bloom": .3})
J("@L19.3", "temple", [T("monkOld", .95, 0, 4.1, 1.66, expr="smile", arms="gesture", look=[-1, .1]), MIO(x=-.65, expr="sad", hands="chest", look=[1, -.6]), KON(x=.15, expr="calm", look=[-1, -.4])],
  [[.2, 2.4, 12], [.3, 1.9, 10.5]], [[0, 1.8, 1], [0, 1.6, 1.5]], fov=40, e="lin", hand=.008)

# ================= the callback, and back to the crane for the loop =================
J("L20", "temple", [MIO(expr="worry", hands="chest", look=[1, -.3]), KON(expr="smug", look=[-1, -.3])], [[1.6, .72, 6.3], [1.5, .72, 6.0]], [[.75, .5, 4.6], [.75, .5, 4.6]], fov=38, tr="whip", music="koto", sfx=[["whoosh", 0]])
J("@L20.2", "temple", [MIO(expr="scared", hands="chest", sweat=True, look=[1, -1], shake=.15), KON(expr="smug", look=[-1, -.3])], [[-.85, .95, 5.95], [-.8, .95, 5.8]], [[-.6, .82, 4.4], [-.6, .82, 4.4]], fov=34, tr="whip", sfx=[["whoosh", 0]])
J("L21", "temple", [MIO(x=A(-.6, 1.25, 0, .5, "o"), z=A(4.4, 4.05, 0, .5, "o"), expr="scared", hands="cheeks", hop=O(0, .4, 1.6), walk=A(1, 0, .45, .55)), KON(expr="annoyed", look=[1, -.2])], [[.4, 1.5, 9.6], CRANE[0]], [[0, 1.6, 2], [0, 3, 0]], fov=40, e="io", sfx=[["whoosh", 0.4]])
ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "SHE CHASED HIM...", "sub": "AND BECAME A SERPENT?!", "until": "L02"},
      "gaps": dict({f"L{i:02d}": 0.12 for i in range(1, 22)}, L05=0.35, L07=0.3, L14=0.3, L17=0.3, L18=0.5, L19=0.45), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/jp15-kiyohime.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
