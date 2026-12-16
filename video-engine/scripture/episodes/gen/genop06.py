import json
# OP06 "Nothing happened... twice?!": why Kuma tested Zoro at Thriller Bark (ch. 485) and how ch. 1097 shows he had done the same thing
# for the elderly of the Sorbet Kingdom. Built to the standing motion rules (CLAUDE.md): every phrase acted out on its word, actions
# repeated while the phrase lasts, characters filling the frame, the camera holding still while they act and cutting to a new angle
# every 1-2 s, no whip pans. All paper actors on the skeleton rig.
ROOT = "/home/user/claude/video-engine/scripture"
WD = json.load(open(ROOT + "/audio/op06/nar_a/words.json"))
def W(l, i, off=0.0): return "@%s.0+%.2f" % (l, WD[l][i][1] + off)
def WI(l, w, k=0):  # index of the k-th occurrence of word w in line l
    hits = [i for i, x in enumerate(WD[l]) if x[0] == w]; return hits[k]
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=40, hand=.015, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": kw.pop("e", "io"), "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
# the camera holds (a slow 3% drift at most) and the cut does the work
def CAM(at, set_, actors, tgt, d, fov=40, push=.03, dx=0., dy=0., ly=0., sx=0., **kw):
    x, y, z = tgt; J(at, set_, actors, [[x + sx - dx / 2, y + dy, z + d * (1 + push)], [x + sx + dx / 2, y + dy, z + d * (1 - push)]], [[x - dx * .2, y + ly, z], [x + dx * .2, y + ly, z]], fov, **kw)
def FACE(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .86 * h, z), 1.05 * h, **kw)
def WAIST(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .7 * h, z), 1.75 * h, **kw)
def FULL(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .52 * h, z), 2.35 * h, **kw)
def A(c, x, z=0., h=1.8, y=0., **k): return dict({"type": "paper", "c": c, "skel": 1, "p": [x, y, z], "h": h, "k": k.pop("k", c), "wide": 1, "face": k.pop("face", "cam")}, **k)
def PAW(x, z, h=5.6, **k): return dict({"type": "draw", "tall": 1, "fn": "pawBubble", "p": [x, 0, z], "h": h, "k": k.pop("k", "paw"), "pain": .8}, **k)
GOLD, RED, ORNG, PINK, WHITE = "#ffd23f", "#ff4a36", "#ffa23a", "#ff8ac8", "#ffffff"

# ---- Thriller Bark cast marks: Zoro centre, Kuma behind-right, Luffy down on the left ----
KH, ZH = 3.4, 1.8
KU = lambda **k: A("kuma", k.pop("x", 1.7), k.pop("z", -.7), k.pop("h", KH), k=k.pop("k", "kuma"), hold=k.pop("hold", "bible"), **k)
ZO = lambda **k: A(k.pop("c", "zoro@tb"), k.pop("x", 0), k.pop("z", 0), ZH, k=k.pop("k", "zoro"), **k)
LU = lambda **k: A("luffy@tb", k.pop("x", -1.5), k.pop("z", .3), 1.68, k=k.pop("k", "luffy"), **k)
SA = lambda **k: A("sanji@tb", k.pop("x", -1.4), k.pop("z", .5), 1.8, k=k.pop("k", "sanji"), **k)
# ---- Sorbet cast marks: young Kuma at the church gate, the elderly coming up the path ----
PH = 3.2
PR = lambda **k: A("kumaPriest", k.pop("x", .2), k.pop("z", -2.4), k.pop("h", PH), k=k.pop("k", "priest"), **k)
EL = lambda n, x, z, **k: A("elder%d" % n, x, z, k.pop("h", [1.62, 1.55, 1.5][n - 1]), k=k.pop("k", "el%d" % n), **k)

# ===== N01 hook: Zoro in the blood, then the test, then the priest who passed it first
WAIST("N01", "tbblood", [ZO(c="zoro@hurt", acts=[[0.1, "cross", {"expr": "determined"}], ["@famous", "glint", {"at": "head"}]])], 0, 0, 0, ZH, dy=-.15, music="emotional")
FACE("@N01.1", "thrillerbark", [KU(acts=[["@test", "point"]], expr="neutral")], 1.7, 0, -.7, KH, dy=-.4, ly=.1,
     o={"words": [[W("N01", WI("N01", "test"), -.05), "A TEST", 540, 560, 140, GOLD, -.08, "stamp"]]})
WAIST("@N01.2", "thrillerbark", [KU(x=0, z=0, acts=[["@chose", "showoff", {"len": 1.0}]], expr="neutral")], 0, 0, 0, KH, dy=-.3)
WAIST("@N01.3", "sorbet", [PR(acts=[["@already", "nod"], ["@himself", "glint", {"at": "head"}]], expr="smile")], .2, 0, -2.4, PH, dy=-.2)

# ===== N02 Kuma comes for Luffy; Zoro bows and offers his own head
FULL("N02", "thrillerbark", [KU(x=1.25, acts=[["@kuma", "enter", {"from": "R", "d": 2.2}]]), ZO(expr="determined"), LU(x=-1.15, legs="slump", expr="tired")], .05, 0, -.2, KH, dy=-.3, fov=50,
     o={"establish": 1, "names": [[.2, "THRILLER BARK", "AFTER MORIA FELL", 540, 300, GOLD]]})
CAM("@N02.2", "thrillerbark", [KU(x=.6, z=-.6, arms="up", acts=[["@head", "point", {"side": "L"}]], expr="fierce"), LU(x=-.5, z=.6, legs="slump", expr="tired")], (.2, 1.5, -.2), 4.4, dy=-1.1, ly=.6, fov=48)
WAIST("@N02.3", "thrillerbark", [ZO(acts=[["@bowed", "bow", {"len": 1.6, "hold": 1}]])], 0, 0, 0, ZH, dy=-.1)
CAM("@N02.4", "thrillerbark", [ZO(lean=.5, expr="closed", acts=[["@offered", "nod"]]), KU(x=1.3, z=-.9, acts=[["@own", "look", {"yaw": -.5, "len": 1.2, "expr": "shock"}]])], (.6, 1.6, -.4), 4.2, sx=-.4, dy=-.2, fov=44)

# ===== N03 the pain pushed out into a paw-shaped bubble
WAIST("N03", "thrillerbark", [KU(x=0, z=0, hold=None, acts=[["@pushed", "punch"], ["@all", "glint", {"at": "hand"}]], expr="determined")], 0, 0, 0, KH, dy=-.3,
      o={"hits": [[W("N03", WI("N03", "pushed"), .25), [540, 900], 1.2, PINK, "soft"]]})
FACE("@N03.1", "thrillerbark", [LU(x=0, z=0, legs="slump", acts=[["@pain", "stagger", {"len": 1.3}]], expr="tired")], 0, 0, 0, 1.68, dy=-.1)
CAM("@N03.3", "thrillerbark", [PAW(-.2, -1.6, h=K([0, .4], [.9, 5.6], e="o"), pain=K([0, .2], [1.2, .9])), LU(x=1.0, z=.4, legs="slump", expr="tired", acts=[["@body", "scared", {"len": .9}]])], (0, 1.9, -.6), 7.0, dy=-.4, fov=46,
    o={"establish": 1})
CAM("@N03.5", "thrillerbark", [PAW(-.3, -1.8), ZO(x=.5, z=.8, acts=[["@paw", "look", {"yaw": .6, "len": 1.4, "expr": "shock"}]]), KU(x=2.6, z=-.4, hold=None, acts=[["@bubble", "present"]])], (.4, 2.2, -.6), 8.2, dy=-.5, fov=48,
    o={"establish": 1, "words": [[W("N03", WI("N03", "paw"), 0), "PAW-SHAPED BUBBLE", 540, 330, 92, PINK, -.04, "stamp"]]})

# ===== N04 "Touch it, and you take every bit of it"
FACE("N04", "thrillerbark", [KU(x=0, z=0, acts=[["@touch", "point"], ["@said", "nod"]], expr="neutral")], 0, 0, 0, KH, dy=-.5, ly=.15)
FACE("@N04.1", "thrillerbark", [PAW(-.6, -2.6, k="paw"), ZO(acts=[["@take", "look", {"yaw": .35, "len": 1.0, "expr": "determined"}]])], 0, 0, 0, ZH, dy=-.05)
CAM("@N04.2", "thrillerbark", [PAW(0, -1.8, pain=K([0, .6], [.4, 1], [.8, .6], [1.2, 1])), ZO(x=.3, z=.9, acts=[["@every", "nod", {"n": 3}]], expr="determined")], (.1, 1.8, -.4), 6.6, dy=-.4, fov=46,
    o={"establish": 1})

# ===== N05 Zoro grabs it; Luffy's whole battle hits him at once
GI = WI("N05", "grabbed")
WAIST("N05", "thrillerbark", [PAW(-.2, -1.0, h=4.8, pop=K([0, 0], [W("N05", GI, .35), 0], [W("N05", GI, .95), 1])), ZO(z=.6, acts=[["@grabbed", "grab", {"len": 1.4}]])], 0, 0, .6, ZH, dy=0, fov=46)
FACE("@N05.1", "thrillerbark", [ZO(acts=[[0.0, "stagger", {"n": 2, "len": .9}]])], 0, 0, 0, ZH, dy=0, kicks=[.05, .5],
     o={"hits": [[.02, [540, 760], 2.4, "#bfe6ff"], [.5, [540, 820], 1.8, "#ffffff"]], "speed": {"k": .8}, "flare": {"x": 540, "y": 700, "k": K([0, 1], [.6, .2])}}, tr="flash")
FULL("@N05.2", "thrillerbark", [ZO(acts=[["@hit", "stagger", {"len": 1.5, "hold": 1}]])], 0, 0, 0, ZH, dy=-.1, kicks=[.1],
     o={"hits": [[W("N05", WI("N05", "hit"), 0), [0, 1.2, 0], 2.0, "#ffffff"]]})

# ===== N06 Sanji finds him: standing in a pool of his own blood, "nothing happened"
FULL("N06", "tbblood", [ZO(c="zoro@hurt", arms="cross", expr="tired"), SA(acts=[["@sanji", "enter", {"from": "L", "run": 1, "d": 2.6}]])], -.6, 0, .2, ZH, dy=0, fov=44)
J("@N06.1", "tbblood", [ZO(c="zoro@hurt", acts=[["@standing", "cross", {"expr": "tired"}]]), SA(x=-1.3, z=1.4, view="side", arms="idle", acts=[["@standing", "look", {"yaw": 1.2, "len": 2.0, "expr": "shock"}]])],
  [[2.4, 9.5, 7.5], [2.3, 9.3, 7.2]], [[0, 0, 0], [0, 0, 0]], 40, o={"establish": 1})
WAIST("@N06.2", "tbblood", [ZO(c="zoro@hurt", acts=[["@blood", "stagger", {"len": 1.1}]], arms="cross")], 0, 0, 0, ZH, dy=-.6, ly=-.25)
FACE("@N06.3", "tbblood", [SA(x=0, z=0, acts=[["@said", "doubletake"]])], 0, 0, 0, 1.8, dy=-.05)
FACE("@N06.4", "tbblood", [ZO(c="zoro@hurt", acts=[["@nothing", "cross", {"expr": "determined"}], ["@happened", "glint", {"at": "head"}]])], 0, 0, 0, ZH, dy=-.15,
     o={"words": [[W("N06", WI("N06", "nothing"), -.05), "\"NOTHING HAPPENED.\"", 540, 360, 96, WHITE, -.03, "stamp"]]})

# ===== N07 the twist: chapter 1097, Kuma did it first
FACE("N07", "thrillerbark", [KU(x=0, z=0, acts=[["@twist", "look", {"yaw": .7, "len": 1.2, "expr": "think"}]])], 0, 0, 0, KH, dy=-.5, ly=.15,
     o={"words": [[W("N07", WI("N07", "chapter"), 0), "CHAPTER 1097", 540, 360, 120, GOLD, -.06, "stamp"]]})
FULL("@N07.2", "sorbet", [PR(acts=[["@doing", "present"]], expr="smile"), EL(1, -1.5, -1.0, expr="hurt"), EL(2, 1.7, -1.1, expr="sad")], .2, 0, -1.8, PH, dy=-.4, fov=46, o={"establish": 1})
WAIST("@N07.3", "sorbet", [PR(x=.4, acts=[["@exact", "grab", {"len": 1.2}]]), EL(1, -.7, -1.2, acts=[["@same", "cheer"]], expr="hurt")], 0, 0, -2.0, PH, dy=-.3)
FACE("@N07.4", "sorbet", [PR(acts=[["@years", "nod"]], expr="smile")], .2, 0, -2.4, PH, dy=-.4, ly=.1)

# ===== N08 the Sorbet Kingdom: a gentle priest, the elderly come to him in pain
J("N08", "sorbet", [PR(z=-3.4, arms="hold", hold="bible", expr="smile", acts=[["@sorbet", "glint", {"at": "head"}]])], [[0, 2.4, 9.5], [0, 2.4, 9.1]], [[.6, 3.6, -6], [.6, 3.6, -6]], 48,
  o={"establish": 1, "names": [[.3, "SORBET KINGDOM", "YEARS EARLIER", 540, 300, GOLD]]})
WAIST("@N08.2", "sorbet", [PR(hold="bible", acts=[["@gentle", "showoff", {"len": 1.2}]], expr="smile")], .2, 0, -2.4, PH, dy=-.2)
FULL("@N08.3", "sorbet", [EL(1, -.6, 0, acts=[["@elderly", "enter", {"from": "L", "d": 1.4}]], expr="hurt"), EL(2, .05, -.3, acts=[["@elderly+0.35", "enter", {"from": "R", "d": 1.4}]], expr="sad"), EL(3, .65, .2, expr="hurt")], .05, 0, 0, 1.6, dy=-.05)
FACE("@N08.4", "sorbet", [EL(3, 0, 0, acts=[["@pain", "stagger", {"len": 1.1}]], expr="hurt")], 0, 0, 0, 1.5, dy=-.05)

# ===== N09 he pulls their pain out as bubbles, and takes it into his own body
WAIST("N09", "sorbet", [PR(x=.5, z=-1.6, acts=[["@pulled", "present", {"len": 1.2}]], expr="determined"), EL(1, -.6, -.6, acts=[["@pain", "look", {"yaw": .5, "len": 1.0, "expr": "shock"}]], expr="hurt"),
                        PAW(-.1, -1.3, h=K([0, .05], [W("N09", WI("N09", "pulled"), .15), .05], [W("N09", WI("N09", "pulled"), .9), 1.6], e="o"), k="pawA")], .2, 0, -1.2, PH, dy=-.4)
CAM("@N09.1", "sorbet", [PAW(-.9, -1.2, h=1.3, k="pb1", p=[-.9, K([0, .2], [2, 1.0]), -1.2]), PAW(.1, -1.6, h=1.1, k="pb2", p=[.1, K([0, .5], [2, 1.4]), -1.6]), PAW(1.0, -1.1, h=1.2, k="pb3", p=[1.0, K([0, .1], [2, .9]), -1.1]),
                        EL(1, -1.0, .3, acts=[["@bubbles", "cheer"]], expr="happy"), EL(2, .15, .5, expr="smile", acts=[["@bubbles", "nod"]]), EL(3, 1.15, .3, expr="happy")], (.1, 1.3, 0), 4.6, dy=-.1, fov=46)
WAIST("@N09.3", "sorbet", [PR(hold=None, acts=[["@throwing", "shrug", {"expr": "smile"}]])], .2, 0, -2.4, PH, dy=-.2)
FACE("@N09.4", "sorbet", [PR(hold=None, acts=[["@took", "grab", {"len": 1.4}]]), PAW(1.3, -1.6, h=1.6, k="pbt", pop=K([0, 0], [.35, 0], [.9, 1]))], .2, 0, -2.4, PH, dy=-.3, ly=-.2, kicks=[.4])
WAIST("@N09.5", "sorbet", [PR(hold=None, acts=[["@body", "stagger", {"len": 1.3}]])], .2, 0, -2.4, PH, dy=-.2, kicks=[.05],
      o={"hits": [[W("N09", WI("N09", "body"), 0), [.2, 2.2, -2.4], 1.4, PINK, "soft"]]})

# ===== N10 he kept it secret; nobody knew what it cost him
WAIST("N10", "sorbet", [PR(acts=[["@kept", "nod", {"n": 3}]], expr="smile"), EL(2, 1.4, -1.2, expr="happy")], .4, 0, -2.0, PH, dy=-.2)
FULL("@N10.1", "sorbet", [EL(1, -.6, 0, acts=[["@nobody", "cheer"]], expr="happy"), EL(2, .05, -.2, acts=[["@knew", "laugh", {"len": 1.0}]]), EL(3, .65, .2, acts=[["@nobody", "nod", {"n": 2}]], expr="happy")], .05, 0, 0, 1.6, dy=-.05)
FACE("@N10.2", "sorbet", [PR(acts=[["@cost", "turnaway", {"expr": "sad", "arms": "strain", "len": 1.6}]])], .2, 0, -2.4, PH, dy=-.4, ly=.1)

# ===== N11 that's why he tested Zoro: he knew the agony, so Zoro's standing proved the loyalty
WAIST("N11", "thrillerbark", [KU(x=0, z=0, acts=[["@why", "think", {"len": 1.4}]])], 0, 0, 0, KH, dy=-.3)
FACE("@N11.2", "thrillerbark", [KU(x=0, z=0, acts=[["@agony", "stagger", {"len": 1.2}]])], 0, 0, 0, KH, dy=-.5, ly=.15)
FULL("@N11.3", "tbblood", [ZO(c="zoro@hurt", acts=[["@stayed", "stomp"], ["@standing", "cross", {"expr": "determined"}]])], 0, 0, 0, ZH, dy=-.2)
CAM("@N11.5", "tbblood", [ZO(c="zoro@hurt", arms="cross", expr="determined", acts=[["@loyalty", "nod"]]), KU(x=1.5, z=-1.0, acts=[["@knew", "look", {"yaw": -.5, "len": 1.4}], ["@real", "nod"]])], (.6, 1.7, -.4), 4.6, sx=-.5, dy=-.3, fov=44)
FULL("@N11.7", "thrillerbark", [KU(x=0, z=-.4, acts=[["@let", "turn", {"yaw": -1.5}], ["@crew", "exit", {"to": "R", "d": 3.0}]])], 0, 0, -.4, KH, dy=-.6, fov=46)

# ===== N12 / N13 the callback: one man's pain and "nothing happened"; everyone's, and never a word
FACE("N12", "tbblood", [ZO(c="zoro@hurt", acts=[["@took", "cross", {"expr": "determined"}], ["@pain", "stagger", {"len": .8}]])], 0, 0, 0, ZH, dy=-.15)
FACE("@N12.2", "tbblood", [ZO(c="zoro@hurt", arms="cross", acts=[["@nothing", "nod"]], expr="closed")], 0, 0, 0, ZH, dy=-.05, sx=.2)
FULL("N13", "sorbet", [PR(acts=[["@everyone", "present", {"len": .8, "n": 2}]], expr="smile"), EL(1, -1.0, -1.4, expr="happy"), EL(3, 1.35, -1.5, expr="happy")], .2, 0, -2.4, PH, dy=-.3)
FACE("@N13.1", "sorbet", [PR(acts=[["@never", "nod"], ["@said", "look", {"yaw": .4, "len": 1.0}]], expr="smile")], .2, 0, -2.4, PH, dy=-.4, ly=.1)
J("@N13.2", "sorbet", [PR(z=-3.4, hold="bible", arms="hold", expr="smile", acts=[["@anything", "nod"]]), EL(1, -1.4, -2.2, acts=[["@all", "cheer"]], expr="happy"), EL(2, 1.8, -2.4, expr="happy")],
  [[0, 2.2, 6.5], [0, 2.4, 7.0]], [[.4, 2.6, -4], [.4, 2.8, -4]], 46, o={"establish": 1})

# ===== N14 outro card over Zoro, standing
FULL("N14", "tbblood", [ZO(c="zoro@hurt", acts=[[0.1, "cross", {"expr": "determined"}], ["@follow", "nod"]]), KU(x=-1.6, z=-1.6, acts=[["@anime", "look", {"yaw": .4, "len": 1.2}]])], 0, 0, 0, ZH, dy=-.1, fov=48,
     o={"words": [[.1, "NOTHING HAPPENED…", 540, 300, 96, WHITE, -.03, "stamp"], [.5, "TWICE?!", 540, 420, 140, GOLD, -.06, "stamp"]]})

CAPN = {"N01": 5, "N02": 5, "N03": 6, "N04": 3, "N05": 3, "N06": 5, "N07": 5, "N08": 5, "N09": 6, "N10": 3, "N11": 8, "N12": 3, "N13": 3, "N14": 2}
for d in S:
    if "atc" in d and "+" not in d["atc"]:
        n = int(d["atc"].split(".")[1]); assert n < CAPN[d["at"]], d["atc"]
lines = [f"N{i:02d}" for i in range(1, 15)]
ep = {"lead": 0.05, "tail": 1.4, "start": 0.2, "loop": True, "title": {"text": "NOTHING HAPPENED… TWICE?!", "sub": "WHY KUMA TESTED ZORO", "until": "N01"},
      "gaps": dict({l: 0.12 for l in lines}, N01=.2, N06=.25, N07=.15, N11=.2, N12=.15, N13=.3), "shots": S}
json.dump(ep, open(ROOT + "/episodes/op06-kuma.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
