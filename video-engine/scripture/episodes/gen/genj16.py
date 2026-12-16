import json, math
# JP16 Urashima Taro. Hybrid drawn 2.5D. Hosts at the festival street (cold open + callback), story on the beach, under the sea,
# and the same beach 300 years later. Every beat acted out; ~1-1.5 s cuts with emotional holds; loops to the opening crane.
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def O(c, a, hz, ph=0): return {"osc": [c, a, hz, ph]}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=40, e="io", hand=.03, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    if any(x.get("type") in ("mio", "kon") for x in actors) and "bloom" not in o: o["bloom"] = .26
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
MIO = lambda x=-1.2, z=5.4, y=0, **k: dict({"type": "mio", "p": [x, y, z], "h": 1.1}, **k)
KON = lambda x=-.1, z=5.7, y=0, **k: dict({"type": "kon", "p": [x, y, z], "h": .72, "flip": True}, **k)
T = lambda c, x, y, z, h=1.62, **k: dict({"type": "toon", "c": c, "p": [x, y, z], "h": h}, **k)
TARO = lambda x, y, z, **k: T("taro", x, y, z, k.pop("h", 1.62), **k)
OLD = lambda x, y, z, **k: T("taroOld", x, y, z, k.pop("h", 1.5), **k)
OTO = lambda x, y, z, **k: T("otohime", x, y, z, k.pop("h", 1.56), **k)
TUR = lambda x, y, z, h=.55, **k: dict({"type": "draw", "fn": "turtle2D", "p": [x, y, z], "h": h}, **k)
KID = lambda c, x, z, **k: T(c, x, 0, z, k.pop("h", 1.0), **k)
HOP = K([0, 0], [.16, .3], [.34, 0], e="o")
CRANE = [[1.6, 5.2, 15.5], [-.6, 1.2, 9.4]]; CRANE_L = [[-.4, 2.6, -12], [-1.0, .95, 5.2]]
NOBOX = {"boxVis": False}

# ================= cold open: the festival street, now =================
J("L01", "town", [MIO(x=A(-.2, -1.25, 0, 1.0, "o"), walk=A(1, 0, .9, 1.05), walkRate=9, expr="happy", hands="point", look=[-1, -.3]), KON(expr="calm", look=[-1, -.1])], CRANE, CRANE_L, fov=44, music="koto", sfx=[["bell", 0.2]])
J("@L01.1", "town", [MIO(expr="happy", hands="chest", hold="tamatebako", boxS=1.2, hop=.8, look=[1, -.2]), KON(expr="wide", look=[-1, -.3])], [[-.5, .75, 7.6], [-.55, .78, 7.2]], [[-1.15, .72, 5.4], [-1.15, .74, 5.4]], fov=38, tr="whip", sfx=[["whoosh", 0], ["sparkle", .2]], o=dict(NOBOX, fg={"side": "tr", "k": .9}))
J("L02", "town", [MIO(expr="shock", hands="chest", hold="tamatebako", boxS=1.2, look=[1, 0]), KON(x=A(.6, -.55, 0, .34, "o"), y=HOP, z=5.95, expr="serious", look=[-1, -.2])], [[.9, .8, 8.6], [.8, .78, 8.3]], [[-.8, .55, 5.6], [-.8, .55, 5.6]], fov=40, tr="whip", kicks=[.32], music="kotodread", sfx=[["whoosh", 0], ["boom", .32]], o=NOBOX)
J("@L02.1", "town", [], [[-1.5, 1.35, 5.8], [-1.55, 1.3, 5.6]], [[-2.15, 1.05, 4.45], [-2.15, 1.05, 4.45]], fov=40, o={"bloom": .9})

# ================= long ago: the beach =================
J("L03", "beach", [TARO(A(-3.5, -1.2, 0, 1.4, "lin"), 0, 3.2, walk=1, walkRate=3.2, view="side", hold="rod", arms="cane", expr="smile")], [[-1.6, 1.3, 8.8], [-.9, 1.3, 8.6]], [[-2.6, 1.1, -2], [-1.2, 1.1, -2]], fov=46, tr="flash", music="kotohope", o={"label": "LONG AGO", "labelAt": .2}, sfx=[["wind", 0]])
J("@L03.1", "beach", [TARO(-1.2, 0, 3.2, hold="rod", arms="cane", expr="smile", look=[1, -.1])], [[-1.0, 1.25, 5.3], [-1.02, 1.28, 5.0]], [[-1.2, 1.35, 3.2], [-1.2, 1.38, 3.2]], fov=38, tr="whip", sfx=[["whoosh", 0]], o={"label": "URASHIMA TARO", "labelAt": .15, "fg": {"side": "bl", "k": .8}})
J("@L03.2", "beach", [TUR(0, 0, 2.6, expr="sad", look=-1), KID("kidA", -.95, 2.9, hold="stick", arms="point", expr="smug"), KID("kidB", .95, 2.8, hold="stick", arms="up", expr="happy", hop=.5), KID("kidC", .35, 2.15, expr="happy", hands="fists", shake=.3)],
  [[0, .85, 7.6], [0, .82, 7.2]], [[0, .5, 2.7], [0, .5, 2.7]], fov=46, tr="whip", sfx=[["whoosh", 0], ["hit", .4], ["hit", .9]])
J("@L03.3", "beach", [TARO(A(2.8, 1.5, 0, .5, "o"), 0, 3.4, walk=A(1, 0, .45, .55), walkRate=9, expr="angry", arms="open", look=[-1, 0]), TUR(0, 0, 2.6, expr="sad"),
  KID("kidA", A(-.95, -3.2, .3, 1.2, "i"), 2.9, walk=A(0, 1, .3, .35), walkRate=10, view="side", flip=True, expr="scared"), KID("kidB", A(.95, -2.6, .4, 1.3, "i"), 2.8, walk=A(0, 1, .4, .45), walkRate=10, view="side", flip=True, expr="shock"), KID("kidC", A(.1, -2.9, .35, 1.3, "i"), 3.6, walk=A(0, 1, .35, .4), walkRate=10, view="side", flip=True, expr="scared")],
  [[.9, 1.1, 8.4], [.8, 1.05, 8.1]], [[.9, .7, 3], [.9, .7, 3]], fov=44, tr="whip", kicks=[.1], sfx=[["whoosh", 0], ["hit", .1]])
J("L04", "beach", [TUR(-.4, 0, 2.6, expr="happy", headUp=O(0, .08, 1.2)), TARO(.55, 0, 3.0, expr="smile", arms="relaxed", look=[-1, -.3])], [[.1, .75, 6.9], [.05, .75, 6.6]], [[.1, .55, 2.8], [.1, .6, 2.8]], fov=44, tr="whip", sfx=[["whoosh", 0], ["sparkle", .4]])
J("@L04.1", "beach", [TUR(A(-1.2, .5, 0, .75, "io"), A(0, -.25, .3, .75, "i"), A(1.0, -.9, 0, .75, "io"), .9, swim=1, expr="happy"), TARO(A(-1.3, .4, 0, .75, "io"), A(.42, .17, .3, .75, "i"), A(.95, -.95, 0, .75, "io"), h=1.45, expr="happy", arms="up")],
  [[-1.6, 1.3, 6.6], [-1.3, 1.2, 6.3]], [[-.7, .7, .4], [-.1, .55, -.4]], fov=44, tr="whip", sfx=[["whoosh", 0], ["splash", .55]])
J("@L04.2", "ryugu", [TUR(A(-1.7, 1.5, 0, 1.2, "lin"), A(4.3, 3.3, 0, 1.2, "lin"), 8, .95, swim=1, swimRate=6, bubbles=True, expr="happy"), TARO(A(-1.8, 1.4, 0, 1.2, "lin"), A(4.72, 3.72, 0, 1.2, "lin"), 7.95, h=1.45, expr="wide", arms="up")],
  [[0, 4.2, 13.5], [0, 3.7, 13.2]], [[0, 3.8, 8], [0, 3.5, 8]], fov=44, e="lin", tr="flash", music="kotoglory", sfx=[["splash", 0], ["riser", .2]])

# ================= the Dragon Palace =================
J("L05", "ryugu", [TUR(A(-.6, -.3, 0, 1.2), 1.3, A(2, -1, 0, 1.2), .95, swim=1, expr="happy"), TARO(A(-.7, -.4, 0, 1.2), 1.72, A(1.95, -1.05, 0, 1.2), h=1.45, expr="wide", arms="open")],
  [[0, 7.5, 15], [0, 3.2, 9.2]], [[0, 4, -13], [0, 3.6, -13]], fov=48, tr="whip", o={"label": "RYŪGŪ-JŌ", "labelAt": .3, "bloom": .6}, sfx=[["whoosh", 0], ["choir", .2]])
J("@L05.2", "ryugu", [OTO(0, 0, 1.0, expr="smile", arms="clasp", look=[0, 0], alpha=A(0, 1, 0, .35))], [[0, 1.45, 3.4], [0, 1.45, 3.15]], [[0, 1.4, 1.0], [0, 1.42, 1.0]], fov=36, tr="flash", o={"label": "OTOHIME", "labelAt": .25, "bloom": .55}, sfx=[["sparkle", 0]])
J("L06", "ryugu", [OTO(-.6, 0, 1.4, expr="smile", arms="clasp", arms2="offer", mix=A(0, 1, .2, 1.0), look=[1, -.1]), TARO(.65, 0, 1.6, expr="wide", arms="relaxed", look=[-1, -.1], hearts=A(0, 1, 1.4, 1.5) and True)],
  [[0, 1.3, 7.3], [0, 1.32, 6.8]], [[0, 1.1, 1.4], [0, 1.1, 1.4]], fov=40, tr="whip", sfx=[["whoosh", 0]])
J("@L06.2", "ryugu", [OTO(-.6, 0, 1.4, expr="smile", arms="offer", look=[1, 0], tilt=O(0, .04, .5)), TARO(.65, 0, 1.6, expr="happy", arms="relaxed")], [[.4, 1.48, 3.1], [.35, 1.48, 2.85]], [[-.6, 1.42, 1.4], [-.6, 1.42, 1.4]], fov=34, hand=.015)
J("L07", "ryugu", [OTO(-.6, 0, 1.4, expr="happy", arms="open", hop=.3), TARO(.65, 0, 1.6, expr="happy", arms="up", hop=O(.4, .2, .5)), TUR(1.6, 1.8, .4, .7, swim=1, expr="happy")],
  [[-1.0, 1.0, 7.6], [1.0, 1.1, 7.6]], [[0, 1.4, 1], [0, 1.4, 1]], fov=44, e="lin", tr="whip", o={"impact": {"text": "3 DAYS", "at": .15, "y": 760, "col": "#ffd23f", "s": 1.3, "d": 1.2}}, sfx=[["whoosh", 0], ["sparkle", .2]])
J("@L07.2", "ryugu", [TARO(0, 1.25, -6.5, expr="sad", arms="chest", look=[0, -1], headDown=A(0, -.12, 0, 1.0))], [[1.8, 2.0, -3.0], [1.7, 1.95, -3.3]], [[0, 2.6, -6.5], [0, 2.7, -6.5]], fov=40, music="sorrow", hand=.01)
J("L08", "ryugu", [OTO(-.55, 0, 1.4, expr="sad", arms="clasp", look=[1, 0]), TARO(.6, 0, 1.6, expr="worry", arms="chest", look=[-1, .1], flip=False)], [[-1.3, 1.5, 3.4], [-1.25, 1.5, 3.2]], [[.6, 1.42, 1.6], [.6, 1.42, 1.6]], fov=36, tr="whip", sfx=[["whoosh", 0]])
J("L09", "ryugu", [OTO(-.55, 0, 1.4, expr="sad", arms="offer", hold="tamatebako", boxS=.9, look=[1, -.1]), TARO(.6, 0, 1.6, expr="worry", arms="relaxed")], [[0, 1.3, 6.4], [0, 1.3, 6.0]], [[0, 1.1, 1.5], [0, 1.1, 1.5]], fov=40, tr="whip", sfx=[["whoosh", 0]])
J("@L09.1", "ryugu", [OTO(-.55, 0, 1.4, expr="fierce", arms="offer", hold="tamatebako", boxS=.9, look=[1, 0])], [[-.4, 1.48, 2.9], [-.42, 1.48, 2.7]], [[-.55, 1.42, 1.4], [-.55, 1.42, 1.4]], fov=34, kicks=[.1], hand=.012, sfx=[["heartbeat", 0]])
J("@L09.2", "ryugu", [OTO(-.55, 0, 1.4, expr="fierce", arms="offer", hold="tamatebako", boxS=.9)], [[-.3, 1.06, 2.55], [-.3, 1.05, 2.35]], [[-.32, .98, 1.4], [-.32, .98, 1.4]], fov=32, o={"bloom": .9}, sfx=[["boom", .05]])
J("L10", "town", [MIO(expr="annoyed", hands="hips", hold=None, look=[1, -.2]), KON(expr="calm", look=[-1, -.3])], [[-.85, .95, 6.9], [-.8, .95, 6.65]], [[-1.2, .8, 5.4], [-1.2, .8, 5.4]], fov=36, tr="whip", music="koto", sfx=[["whoosh", 0]], o=NOBOX)

# ================= home, three hundred years later =================
J("L11", "beachLater", [TUR(A(.6, 2.6, .2, 1.4, "i"), A(-.3, -.6, .3, 1.4, "i"), A(1.2, -3.0, .2, 1.4, "i"), .9, swim=1, expr="sad"), TARO(A(.4, -.6, 0, 1.4, "lin"), 0, A(1.8, 3.0, 0, 1.4, "lin"), walk=1, walkRate=3, expr="smile", arms="chest", hold="tamatebako", boxS=.8)],
  [[.6, 1.4, 9.2], [.3, 1.35, 8.6]], [[0, 1.1, -2], [0, 1.0, 0]], fov=44, tr="flash", music="sorrow", sfx=[["wind", 0], ["splash", .3]])
J("@L11.1", "beachLater", [TARO(-.6, 0, 3.0, view="side", expr="worry", arms="chest", hold="tamatebako", boxS=.8, look=[1, 0])], [[-1.6, 1.6, 1.0], [-1.0, 1.7, .6]], [[1, 1.8, 14], [-1, 1.8, 14]], fov=50, e="lin", tr="whip", sfx=[["whoosh", 0]])
J("@L11.2", "beachLater", [TARO(-.6, 0, 3.0, expr="shock", arms="chest", hold="tamatebako", boxS=.8)], [[-.55, 1.5, 4.6], [-.56, 1.5, 4.35]], [[-.6, 1.48, 3.0], [-.6, 1.48, 3.0]], fov=34, kicks=[.05], sfx=[["hit", .05]])
J("L12", "beachLater", [TARO(A(-.6, 1.2, 0, 1.2), 0, 3.0, walk=1, walkRate=10, expr="scared", arms="open", shake=.4)], [[A(-.2, 1.4, 0, 1.2), 1.1, 7.2]] * 2, [[A(-.6, 1.2, 0, 1.2), 1.0, 3]] * 2, fov=42, tr="whip", kicks=[.6], sfx=[["whoosh", 0]])
J("L13", "beachLater", [TARO(-.5, 0, 3.0, expr="shock", arms="chest", hold="tamatebako", boxS=.8, look=[1, 0]), T("villagerOld", .75, 0, 3.2, 1.5, expr="worry", arms="relaxed", look=[-1, 0], tilt=O(0, .05, .4))],
  [[0, 1.25, 8.4], [0, 1.25, 8.0]], [[.1, 1.0, 3], [.1, 1.0, 3]], fov=40, tr="whip", sfx=[["whoosh", 0]])
J("@L13.2", "beachLater", [TARO(-.5, 0, 3.0, expr="shock", arms="chest", hold="tamatebako", boxS=.8, shake=.3)], [[-.42, 1.5, 4.2], [-.45, 1.5, 3.85]], [[-.5, 1.48, 3.0], [-.5, 1.48, 3.0]], fov=34, kicks=[.05], o={"impact": {"text": "300 YEARS", "at": .05, "y": 760}}, sfx=[["boom", .05]])
J("L14", "beachLater", [], [[0, 1.4, 8], [0, 1.4, 8]], [[0, 1.2, 0], [0, 1.2, 0]], fov=40, tr="whip", o={"ov": {"type": "years", "mode": "days", "k": A(0, 1, .05, 4.0, "lin")}}, sfx=[["whoosh", 0], ["riser", 2.0]])

# ================= the box =================
J("L15", "beachLater", [OLD(-.3, 0, 2.0, alpha=0), TARO(-.3, 0, 2.0, expr="sad", arms="chest", hold="tamatebako", boxS=.8, headDown=.1, look=[0, -1])], [[2.5, 1.0, 9.5], [2.0, 1.0, 8.6]], [[-.3, 1.0, 1], [-.3, 1.0, 1]], fov=40, music="hush", hand=.008, sfx=[["wind", 0]])
J("@L15.1", "beachLater", [TARO(-.3, 0, 2.0, expr="sad", arms="chest", hold="tamatebako", boxS=.8, boxOpen=A(0, .7, .3, 1.2, "o"), look=[0, -1])], [[-.3, 1.08, 3.05], [-.3, 1.08, 2.85]], [[-.36, .98, 2.0], [-.36, .98, 2.0]], fov=34, o={"bloom": A(.5, 1.4, .3, 1.2)}, sfx=[["riser", .1], ["sparkle", .4]])
J("L16", "beachLater", [TARO(-.3, 0, 2.0, expr="shock", arms="open", hold="tamatebako", boxS=.8, boxOpen=1, shake=.5, alpha=K([0, 1], [1.5, 1], [1.7, 0])), OLD(-.3, 0, 2.0, expr="shock", arms="open", shake=.3, alpha=K([0, 0], [1.6, 0], [1.8, 1]))],
  [[0, 1.3, 6.4], [0, 1.35, 6.8]], [[-.3, 1.1, 2.0], [-.3, 1.2, 2.0]], fov=42, kicks=[.05], o={"smoke": {"x": -.3, "y": .9, "z": 2.0, "k": A(0, 1, 0, 1.4, "o"), "fade": A(0, 1, 2.0, 2.4), "r": 1.6, "h": 2.6, "s": 1.25, "n": 26}, "bloom": A(1.4, .6, 0, 1.6)}, sfx=[["boom", .05], ["wind", .1]])
J("@L16.2", "beachLater", [OLD(-.3, 0, 2.0, expr="sad", arms="chest", shake=.12, look=[0, -.4])], [[-.2, 1.42, 3.6], [-.22, 1.42, 3.3]], [[-.3, 1.36, 2.0], [-.3, 1.36, 2.0]], fov=34, hand=.008, o={"smoke": {"x": -.3, "y": .9, "z": 2.0, "k": 1, "fade": A(.6, 1, 0, .8), "r": 1.6, "h": 2.6, "s": 1.25, "n": 26}}, sfx=[["bell", .3]])
J("L17", "town", [MIO(expr="sad", hands="chest", hold=None, look=[0, -.3]), KON(expr="sad", look=[-1, -.3])], [[-.85, .95, 6.6], [-.8, .95, 6.45]], [[-1.2, .82, 5.4], [-1.2, .82, 5.4]], fov=34, tr="fade", hand=.008, o=NOBOX)

# ================= Ine today =================
J("L18", "beach", [], [[-12, 6, 6], [-8, 4.5, 4]], [[2, 2, -26], [6, 2, -26]], fov=50, e="lin", tr="fade", music="kotohope", o={"label": "INE, KYOTO", "labelAt": .3})
J("@L18.1", "beach", [], [[4.2, 1.6, -7.6], [4.4, 1.55, -8.2]], [[7, 2.0, -14], [7, 2.1, -14]], fov=40, e="lin", sfx=[["bell", .2]])
J("@L18.2", "beach", [], [[0, 1.4, 8], [0, 1.4, 8]], [[0, 1.2, 0], [0, 1.2, 0]], fov=40, o={"ov": {"type": "years", "mode": "timeline", "k": A(0, 1, 0, 3.2, "lin")}}, sfx=[["riser", .4]])

# ================= the callback, back to the crane =================
J("L19", "town", [MIO(expr="worry", hands="chest", hold="tamatebako", boxS=1.2, look=[1, -.2]), KON(expr="smug", look=[-1, -.3])], [[.6, .78, 7.6], [.5, .78, 7.3]], [[-.3, .55, 5.6], [-.3, .55, 5.6]], fov=38, tr="whip", music="koto", sfx=[["whoosh", 0]], o=NOBOX)
J("L20", "town", [MIO(x=A(-1.2, -.85, 0, .4, "o"), expr="scared", hands="point", hold="tamatebako", boxS=1.2, sweat=True, look=[1, 0]), KON(expr="annoyed", look=[-1, -.2])], [[-.4, .95, 7.6], [-.38, .95, 7.4]], [[-.6, .75, 5.5], [-.6, .75, 5.5]], fov=40, tr="whip", sfx=[["whoosh", 0]], o=NOBOX)
J("L21", "town", [MIO(x=-.85, expr="scared", hands="chest", hold="tamatebako", boxS=1.2, sweat=True), KON(expr="annoyed", look=[1, -.2])], [[.4, 1.2, 8.6], CRANE[0]], [[-.5, .8, 5.6], CRANE_L[0]], fov=44, e="io", sfx=[["whoosh", .3]], o=NOBOX)
ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "HE OPENED A BOX...", "sub": "AND AGED 300 YEARS?!", "until": "L02"},
      "gaps": dict({f"L{i:02d}": 0.12 for i in range(1, 22)}, L07=0.3, L10=0.2, L14=0.3, L15=0.3, L16=0.45, L17=0.45), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/jp16-urashima.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
