import json
# OP04 "Dr. Vegapunk" - built on the anime-explainer reference: a new literal visual for every caption chunk, a camera that never stops
# (dolly/truck/crane + punch-ins on the key word), whip/flash cuts, name labels with rings, icons and stamps on nouns, and a cast that is always acting.
ROOT = "/home/user/claude/video-engine/scripture"
WD = json.load(open(ROOT + "/audio/op04/lines/words.json"))
def W(l, i, off=0.0):  # time of word i of line l (as an "@" ref the timeline resolves, relative to the shot start)
    w = WD[l][i]; t = (w[1] if isinstance(w, list) else w["start"]) + off; return "@%s.0+%.2f" % (l, t)
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=44, hand=.03, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": kw.pop("e", "io"), "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def SH(at, set_, actors, x, y, d, fov=44, tx=None, ty=None, dx=0, dz=-.6, dy=0, z=0, **kw):   # z: depth of the subject
    tx = x if tx is None else tx; ty = y - .1 if ty is None else ty
    J(at, set_, actors, [[x, y, z + d], [x + dx, y + dy, z + d + dz]], [[tx, ty, z], [tx + dx * .8, ty + dy * .6, z]], fov, **kw)
def C(c, x, z=0, h=2.1, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h, "wide": 1}, **k)
VP = lambda x=0, z=0, **k: C("stella", x, z, k.pop("h", 1.35), k=k.pop("k", "vp"), **k)
# the six satellites are hand-drawn cards (art/opsats.js) at their canon heights; fy = face-centre height
SATD = {"good": ("drawShaka", 2.3, .852), "evil": ("drawLilith", 1.75, .872), "think": ("drawEdison", .9, .54), "wisdom": ("drawPythagoras", 2.6, .808), "violence": ("drawAtlas", 3.4, .748), "greed": ("drawYork", 2.4, .862)}
SFY = lambda n: SATD[n][1] * SATD[n][2]
def SAT(n, x, z=0, **k):
    fn, h, _ = SATD[n]; k.pop("view", None); return dict({"type": "draw", "tall": 1, "fn": fn, "p": [x, k.pop("y", 0), z], "h": k.pop("h", h), "k": k.pop("k", "s_" + n)}, **k)
KZ = lambda x=0, z=0, **k: C("kizaru", x, z, k.pop("h", 1.95), k=k.pop("k", "kz"), **k)
SA = lambda x=0, z=0, **k: C("saturn", x, z, k.pop("h", 2.05), k=k.pop("k", "sa"), **k)
CIT = lambda i, x, z=0, **k: C("citizen%d" % i, x, z, k.pop("h", 1.7), k="ct%d" % i, **k)
def P(*seq): return [[t, p] for t, p in seq]   # pose keyframes, times may be "@" refs
GOLD, PINK, RED, CYAN, ORNG = "#ffd23f", "#ff8ac8", "#ff4a36", "#7ef0ff", "#ffa23a"
# framing presets for Stella (h 2.1): face close-up, waist, full
# framing presets take the subject's face height fy (Stella, h 1.35: 1.27; a 2.3-tall standard rig: 1.98); distances scale with it
def FACE(at, set_, actors, x=0, fy=1.27, **kw): k = fy / 1.98; SH(at, set_, actors, x, fy, 2.5 * k, fov=kw.pop("fov", 40), ty=fy - .06 * k, dz=kw.pop("dz", -.35) * k, **kw)
def WAIST(at, set_, actors, x=0, fy=1.27, **kw): k = fy / 1.98; SH(at, set_, actors, x, 1.75 * k, 4.4 * k, fov=kw.pop("fov", 42), ty=1.6 * k, **kw)
def FULL(at, set_, actors, x=0, fy=1.27, **kw): k = fy / 1.98; SH(at, set_, actors, x, 1.55 * k, 7.4 * k, fov=kw.pop("fov", 44), ty=1.3 * k, **kw)

# ===== N01 cold open: the kingdom, the beam, gone
J("N01", "lulusia", [], [[-14, 9, 30], [-10, 7, 25]], [[0, 1.5, 0], [0, 1.2, 0]], 40, o={"strike": K([0, 0], [1.2, .35]), "bloom": .4}, sfx=[["riser", 0]])
J("@N01.1", "lulusia", [], [[6, 4, 18], [4, 3.6, 15]], [[0, 2, 0], [0, 2.4, 0]], 42, tr="flash", kicks=[.05], o={"strike": K([0, .7], [.25, 1]), "bloom": .7, "words": [[.15, "BOOM", 540, 520, 150, ORNG, -.1, "pop", 1.2]]}, sfx=[["boom", .02]])
J("@N01.2", "lulusia", [], [[0, 16, 26], [0, 22, 30]], [[0, 0, 0], [0, 0, 0]], 40, o={"strike": K([0, .6], [.6, 0]), "gone": K([0, .2], [1.2, 1]), "gray": .25, "words": [[.25, "ERASED", 540, 420, 130, RED, -.08, "stamp"]], "glitch": [[.05, .25]]}, sfx=[["braam", .05]])
J("@N01.3", "mflame", [], [[-2.2, 1.3, 6.5], [-.6, 1.9, 3.6]], [[0, 4.2, -7.5], [0, 4.5, -7.5]], 50, tr="whip", o={"flameK": K([0, .4], [1, 1]), "flare": {"x": 540, "y": 760, "k": K([0, 0], [.8, .7])}})
FULL("@N01.4", "elab", [VP(0, 0, arms="straps", poses=P((0, "straps"), (.5, "present")), exprs=[[0, "smile"], [.6, "happy"]])], 0, dz=-1.2, tr="whip",
     o={"sparkles": [[.3, 300, 560, 50], [.45, 790, 500, 44, GOLD], [.6, 620, 380, 36]], "twinkle": 2})
# ===== N02 who he is
SH("N02", "elab", [VP(K([0, -2.0], [1.2, -.6]), .2, walk=K([0, 1], [1.1, 1], [1.2, 0]), view="side", expr="happy")], -1.6, 1.6, 7.0, tx=-1.8, ty=1.35, dx=1.4, dz=-.4, o={})
WAIST("@N02.1", "elab", [VP(0, 0, poses=P((0, "straps"), (.35, "present")), exprs=[[0, "excited"]])], 0, dz=-.7, o={"punch": [[.05, .12]], "names": [[.05, "DR. VEGAPUNK", "WORLD'S GREATEST SCIENTIST", 540, 300, GOLD]], "rays": {"x": 540, "y": 700, "k": K([0, 0], [.4, .8])}}, sfx=[["chime", .05]])
FACE("@N02.2", "elab", [VP(0, 0, poses=P((0, "present"), (.2, "temple")), exprs=[[0, "smug"]])], 0, o={"icons": [[W("N02", 6), "brain", 230, 430, 80, 99, "#f4a2bc"]], "hex": {"k": K([0, 0], [.3, .5])}})
J("@N02.3", "egghead", [VP(0, 2, arms="present", expr="happy")], [[0, 1.2, 8.0], [0, 1.4, 6.6]], [[0, 2.2, 0], [0, 2.8, 0]], 46, o={"twinkle": 4, "words": [[.1, "#1", 540, 380, 170, GOLD, -.1, "pop"]]}, sfx=[["sparkle", .1]])
# ===== N03 the Brain-Brain Fruit
WAIST("N03", "elab", [VP(.2, 0, poses=P((0, "hold"), (.6, "eat")), exprs=[[0, "excited"], [.6, "happy"]])], .2, dx=-.3, o={"icons": [[.15, "brain", 760, 520, 70, 99, PINK]]})
FACE("@N03.1", "elab", [VP(0, 0, arms="eat", poses=P((0, "eat"), (.7, "cheer")), exprs=[[0, "happy"], [.7, "laugh"]])], 0, tr="whip", o={"punch": [[.05, .1]], "names": [[.05, "NOMI NOMI NO MI", "THE BRAIN-BRAIN FRUIT", 540, 300, PINK]], "twinkle": 2})
J("@N03.2", "precords", [VP(0, 1.5, arms="temple", poses=P((0, "temple"), (.8, "lift")), expr="think")], [[0, 1.2, 7.5], [0, 2.4, 6.6]], [[0, 1.5, 0], [0, 3.6, -3]], 46, o={"hex": {"k": .55}, "brainS": .8})
J("@N03.3", "elab", [], [[-4, 2.4, 3.5], [3.5, 2.6, 3.5]], [[-4, 2.5, -6], [3.5, 2.5, -6]], 46, e="lin", o={"twinkle": 5, "icons": [[.1, "eye", 230, 380, 60, 99], [.35, "bolt", 540, 330, 60, 99], [.6, "globe", 850, 380, 60, 99]], "rays": {"x": 540, "y": 900, "k": .5}}, sfx=[["scan", .05]])
# ===== N04 it kept growing
J("N04", "precords", [], [[0, 2.2, 13], [0, 2.6, 11.5]], [[0, 4.2, -4], [0, 4.4, -4]], 46, o={"brainS": K([0, .8], [2.2, 1.6]), "hex": {"k": .3}}, sfx=[["riser", 0]])
J("@N04.1", "precords", [], [[0, 1.4, 17], [0, 1.2, 15.5]], [[0, 4.5, -4], [0, 5.0, -4]], 54, kicks=[.4], o={"brainS": K([0, 1.6], [.8, 2.4]), "punch": [[.4, .12]], "red": .5}, sfx=[["boom", .4]])
FACE("@N04.2", "elab", [VP(0, 0, arms="temple", poses=P((0, "cheeks"), (.5, "temple")), exprs=[[0, "shock"], [.5, "pain"]], shake=.35)], 0, kicks=[.1], o={"words": [[.1, "TOO BIG!", 540, 330, 120, RED, .08, "pop"]]}, sfx=[["pop", .1]])
# ===== N05 he cut it out; Punk Records; the apple
WAIST("N05", "elab", [VP(0, 0, poses=P((0, "lift"), (W("N05", 3, -.1), "chop")), exprs=[[0, "determined"]])], 0, dz=-.5, kicks=[W("N05", 3)], o={"icons": [[.1, "knife", 790, 420, 70]], "words": [[W("N05", 3), "SNIP!", 300, 380, 120, "#ffffff", -.12, "pop"]]}, sfx=[["whip", W("N05", 3)]])
J("@N05.1", "precords", [VP(K([0, -1.2], [1.6, -.2]), 2.5, view="side", walk=1, expr="happy")], [[-6, 1.4, 9], [-3, 3.4, 9]], [[0, 2.5, -2], [0, 4.4, -4]], 48, e="lin", o={})
J("@N05.2", "egghead", [], [[5, .6, 7], [4, .8, 6]], [[-2, 46, -75], [-2, 54, -75]], 60, tr="whip", o={"names": [[.05, "PUNK RECORDS", "THE SHARED BRAIN", 540, 1000, CYAN]]}, sfx=[["scan", .1]])
FACE("@N05.3", "elab", [VP(0, 0, poses=P((0, "idle"), (.2, "temple")), expr="smile")], 0, dy=.5, dz=-.2, o={})
J("@N05.4", "elab", [VP(0, 0, poses=P((0, "temple"), (.4, "cheer")), exprs=[[0, "happy"], [.4, "laugh"]])], [[0, 1.62, 1.5], [0, 1.6, 1.25]], [[0, 1.58, 0], [0, 1.56, 0]], 38, o={"punch": [[.1, .18]], "icons": [[.1, "apple", 800, 380, 70]], "sparkles": [[.15, 380, 560, 60, "#ffffff"], [.3, 700, 520, 50, GOLD]]}, sfx=[["pop", .1]])
# ===== N06 six copies
WAIST("N06", "elab", [VP(0, 0, poses=P((0, "present"), (.8, "lift")), exprs=[[0, "determined"]], aura=K([0, 0], [1.0, .3]), auraCol="#7ef0ff")], 0, o={"rays": {"x": 540, "y": 760, "k": K([0, 0], [1.2, .7])}, "bloom": .35}, sfx=[["clone", .2]])
SATS = [("good", -2.6), ("evil", -1.7), ("think", -1.05), ("wisdom", .1), ("violence", 1.6), ("greed", 2.75)]
SZ = {"good": 0, "evil": .2, "think": .5, "wisdom": 0, "violence": -.2, "greed": .2}
J("@N06.1", "elab", [SAT(n, x, SZ[n], arms=["present", "cross", "temple", "chin", "fists", "hips"][i], expr=["happy", "evil", "think", "smile", "fierce", "smug"][i], alpha=K([0, 0], [.12 + i * .07, 0], [.3 + i * .07, 1])) for i, (n, x) in enumerate(SATS)],
  [[.1, 1.7, 13.8], [.1, 1.8, 12.6]], [[.1, 1.6, 0], [.1, 1.7, 0]], 46, tr="flash", o={"words": [[.1, "x6", 540, 330, 180, CYAN, -.1, "pop"]], "sparkles": [[.12 + i * .07, 540 + (x * 160), 900, 50] for i, (n, x) in enumerate(SATS)]}, sfx=[["clone", .05]])
J("@N06.2", "elab", [SAT(n, x, SZ[n], arms="idle", expr="neutral") for i, (n, x) in enumerate(SATS)], [[-3.4, 1.9, 5.2], [3.4, 2.1, 5.2]], [[-3.0, 1.8, 0], [3.0, 2.0, 0]], 42, e="lin", o={})
J("@N06.3", "precords", [], [[4, 2.6, 9.5], [-3, 3.2, 9.0]], [[0, 4.4, -4], [0, 4.6, -4]], 48, o={"brainS": 1.3, "icons": [[.1, "copy", 540, 330, 70]], "hex": {"k": .3}})
# ===== N07 good, evil, thinking, wisdom, violence, greed: each copy gets its own name card
def PAIR(at, a, b, la, lb, ta, tb, ca, cb, xa=-.75, xb=.75, ea=("happy", "evil"), pa=("present", "cross"), cy=1.75, cz=5.0):
    J(at, "elab", [SAT(a, xa, 0, arms=pa[0], poses=P((0, pa[0]), (ta, "wave")), expr=ea[0]), SAT(b, xb, 0, arms=pa[1], poses=P((0, "idle"), (tb, pa[1])), expr=ea[1])],
      [[-.6, cy, cz], [.6, cy, cz - .4]], [[-.5, cy - .15, 0], [.5, cy - .15, 0]], 42, kicks=[tb], o={"names": [[ta, la, None, 290, 300, ca, 99, .62], [tb, lb, None, 790, 420, cb, 99, .62]], "punch": [[tb, .08]]})
PAIR("N07", "good", "evil", "GOOD", "EVIL", .02, W("N07", 1), "#9ad8ff", RED, xa=-.8, xb=.8, cy=1.6, cz=5.4)
PAIR("@N07.1", "think", "wisdom", "THINKING", "WISDOM", .02, W("N07", 3), GOLD, "#8ad05a", ea=("think", "smile"), pa=("temple", "chin"), xa=-.9, xb=.6, cy=1.5, cz=5.8)
SH("@N07.2", "elab", [SAT("violence", 0, 0, poses=P((0, "fists"), (.15, "punch")), expr="fierce", shake=.2)], 0, 2.3, 5.6, ty=2.2, dz=-.9, tr="whip", kicks=[.18], o={"names": [[.05, "VIOLENCE", None, 540, 330, RED]], "hits": [[.18, [.6, 1.2, .3], 1.0, "#fff2c0"]], "speed": {"k": .8}}, sfx=[["impact", .18]])
SH("@N07.3", "elab", [SAT("greed", 0, 0, poses=P((0, "hips"), (.2, "cross")), exprs=[[0, "smug"], [.4, "evil"]])], 0, 2.0, 2.9, ty=1.95, dz=-.4, fov=40, o={"names": [[.05, "GREED", None, 540, 330, "#c89aff"]], "wash": {"col": "120,40,160", "k": .25}, "red": .2}, sfx=[["braam", .05]])
# ===== N08 the dream: Mother Flame
WAIST("N08", "elab", [VP(0, 0, poses=P((0, "idle"), (.3, "offer")), exprs=[[0, "smile"]])], 0, dx=.4, music="hope", o={"twinkle": 2})
J("@N08.1", "mflame", [], [[0, 1.2, 5.0], [0, 1.8, 2.0]], [[0, 4.4, -7.5], [0, 4.6, -7.5]], 52, o={"flameK": K([0, .5], [1, 1.2]), "rays": {"x": 540, "y": 800, "k": K([0, .2], [1, .9])}, "icons": [[.2, "bolt", 230, 420, 70], [.45, "bolt", 850, 460, 60]]}, sfx=[["hum", 0]])
J("@N08.2", "globe", [], [[-3, 3.4, 12], [3, 3.2, 11]], [[0, 3.2, -2], [0, 3.2, -2]], 40, o={"twinkle": 3, "flare": {"x": 760, "y": 640, "k": .5}})
FACE("@N08.3", "elab", [VP(0, 0, poses=P((0, "offer"), (.4, "present")), exprs=[[0, "happy"]])], 0, dx=-.3, o={})
J("@N08.4", "mflame", [], [[0, 4.3, -1.6], [0, 4.5, -3.4]], [[0, 4.6, -7.5], [0, 4.6, -7.5]], 50, tr="flash", o={"flameK": 1.3, "names": [[.05, "MOTHER FLAME", "ENDLESS ENERGY", 540, 330, ORNG]], "flare": {"x": 540, "y": 820, "k": .9}, "rays": {"x": 540, "y": 820, "k": 1}, "bloom": .7}, sfx=[["chime", .05]])
# ===== N09 York steals it and hands it to the World Government
SH("N09", "mflame", [SAT("greed", 1.6, 1.0, poses=P((0, "hips"), (.4, "cross")), exprs=[[0, "evil"]])], 1.6, 1.95, 4.8, ty=1.8, dx=-.3, tr="whip", music="dread", o={"names": [[.05, "YORK", "THE GREED SATELLITE", 540, 330, "#c89aff"]], "flameK": .8, "glitch": [[.0, .2]], "red": .3}, sfx=[["glitch", 0]])
FACE("@N09.1", "mflame", [SAT("greed", 1.6, 1.0, poses=P((0, "cross"), (.4, "claw")), exprs=[[0, "smug"], [.5, "evil"]])], 1.6, z=1.0, fy=SFY("greed"), o={"words": [[.1, "GREED", 540, 330, 130, "#c89aff", -.08, "stamp"]], "flameK": .8})
SH("@N09.2", "mflame", [SAT("greed", 1.7, .8, poses=P((0, "reach"), (.9, "hold")), flip=True, expr="evil")], 1.4, 1.7, 5.4, ty=1.6, dx=.4, o={"steal": K([0, 0], [1.2, 1]), "flameK": K([0, 1], [1.2, .6]), "glitch": [[.5, .25]]}, sfx=[["laser", .2]])
SH("@N09.3", "square", [SAT("greed", -.75, 0, poses=P((0, "hold"), (.4, "offer")), expr="smug"), SA(.95, -.4, alpha=.92, aura=.55, auraCol="#120a10", arms="cross", expr="evil")], 0, 1.7, 6.0, ty=1.5, dx=.3, o={"wash": {"col": "60,30,40", "k": .35}})
FACE("@N09.4", "square", [SA(0, 0, h=2.3, arms="cross", poses=P((0, "cross"), (.3, "hips")), expr="evil")], 0, fy=1.98, kicks=[.05], o={"names": [[.05, "WORLD GOVERNMENT", None, 540, 330, RED]], "red": .05, "wash": {"col": "60,20,30", "k": .3}}, sfx=[["braam", .05]])
# ===== N10 the weapon; Lulusia vanishes
J("N10", "lulusia", [], [[0, 40, 30], [0, 34, 26]], [[0, 0, 0], [0, 0, 0]], 40, o={"strike": K([0, 0], [1.3, .4]), "icons": [[.1, "warn", 540, 380, 80]], "red": .3}, sfx=[["riser", 0]])
J("@N10.1", "lulusia", [], [[-10, 3, 22], [-6, 3.4, 20]], [[0, 2, 0], [0, 2.2, 0]], 42, o={"names": [[.05, "LULUSIA KINGDOM", None, 540, 330, "#ffffff"]], "strike": .15})
J("@N10.2", "lulusia", [], [[0, 10, 26], [0, 16, 32]], [[0, 0, 0], [0, 0, 0]], 42, tr="flash", kicks=[.05, .4], o={"strike": K([0, 1], [.5, .6], [1.2, 0]), "gone": K([0, 0], [.3, .2], [1.4, 1]), "bloom": .8, "words": [[.35, "VANISHED", 540, 400, 120, RED, -.06, "stamp"]]}, sfx=[["boom", .02]])
# ===== N11 his first sin
WAIST("N11", "elab", [VP(0, 0, poses=P((0, "sad"), (.8, "face")), exprs=[[0, "sad"]])], 0, dz=-.3, music="sorrow", o={"gray": .55})
FACE("@N11.1", "elab", [VP(0, 0, arms="face", poses=P((0, "face"), (.6, "clutch")), exprs=[[0, "cry"]], tears=1)], 0, dz=-.25, o={"gray": .6, "words": [[.25, "FIRST SIN", 540, 330, 110, RED, -.05, "stamp"]]})
# ===== N12 he knew too much: an Admiral and an Elder are sent
J("N12", "precords", [], [[0, 3.4, 14], [0, 3.8, 12.5]], [[0, 4.6, -4], [0, 4.6, -4]], 46, music="dread", tr="whip", o={"brainS": 1.3, "icons": [[.1, "eye", 540, 330, 70]], "red": .3, "glitch": [[.4, .25]]}, sfx=[["glitch", .4]])
J("@N12.1", "egghead", [KZ(-1.0, 3, walk=1, view="side", flip=True, expr="smug"), SA(1.0, 2.4, walk=1, view="side", flip=True, expr="evil", aura=.5, auraCol="#120a10")], [[0, 1.6, 11], [0, 1.6, 9.5]], [[0, 1.6, 0], [0, 1.8, 0]], 44, o={})
FACE("@N12.2", "egghead", [KZ(0, 3, h=2.3, poses=P((0, "hips"), (.3, "point")), expr="smug")], 0, z=3, fy=1.98, tr="whip", o={"names": [[.05, "ADMIRAL KIZARU", None, 540, 330, GOLD]], "flare": {"x": 760, "y": 620, "k": .7}}, sfx=[["laser", .3]])
FACE("@N12.3", "egghead", [SA(0, 3, h=2.3, poses=P((0, "cross"), (.3, "hips")), expr="evil", aura=.25, auraCol="#120a10")], 0, z=3, fy=1.98, kicks=[.05], o={"names": [[.05, "SAINT SATURN", "ONE OF THE FIVE ELDERS", 540, 330, RED]], "red": .05}, sfx=[["braam", .05]])
WAIST("@N12.4", "elab", [VP(0, 0, poses=P((0, "cheeks"), (.4, "guard")), exprs=[[0, "scared"]], shake=.15)], 0, dz=-.8, o={"red": .1}, sfx=[["heart", .1]])
# ===== N13 struck down on Egghead
J("N13", "egghead", [], [[0, 15, 44], [0, 13, 38]], [[0, 34, -40], [0, 38, -40]], 55, o={"names": [[.1, "EGGHEAD", None, 540, 330, PINK]], "twinkle": 2})
FACE("@N13.1", "elab", [VP(0, 0, poses=P((0, "guard"), (.5, "idle")), exprs=[[0, "worry"]], look=K([0, .3]))], 0, dz=-.15, o={})
SH("@N13.2", "elab", [VP(0, 0, poses=P((0, "recoil"), (.35, "fall")), exprs=[[0, "pain"]], roll=K([0, 0], [.6, -.25]))], 0, 1.7, 4.6, ty=1.55, tr="flash", kicks=[.05], o={"beam": {"k": K([0, 1], [.4, 0]), "x": 540, "w": 120}, "hits": [[.05, [0, 1.3, .2], 1.3, "#fff6c8"]], "gray": K([0, 0], [.6, .7])}, sfx=[["laser", 0], ["impact", .05]])
# ===== N14 he saw it coming: the last broadcast
FACE("N14", "elab", [VP(0, 0, poses=P((0, "idle"), (.3, "temple")), exprs=[[0, "smile"], [.8, "smug"]])], 0, music="hope", o={"icons": [[.3, "eye", 820, 420, 60]], "sparkles": [[.4, 300, 520, 50]]})
WAIST("@N14.1", "elab", [VP(0, 0, poses=P((0, "present"), (.6, "offer")), exprs=[[0, "serious"]])], 0, dx=.3, o={"icons": [[.1, "snail", 790, 420, 70]]}, sfx=[["radio", .1]])
J("@N14.2", "square", [VP(0, -13.15, h=6.5, alpha=.9, aura=.3, auraCol="#7ef0ff", arms="present", expr="serious", y=6.2), CIT(0, -2.0, 3), CIT(1, -.8, 3.6), CIT(2, .7, 3.4), CIT(3, 2.0, 3.0)], [[0, 1.6, 9.5], [0, 2.2, 8.4]], [[0, 5, -6], [0, 6, -6]], 48, o={"holo": 1})
J("@N14.3", "globe", [], [[0, 3.2, 12.5], [0, 3.2, 10.5]], [[0, 3.2, -2], [0, 3.2, -2]], 42, o={"twinkle": 4, "icons": [[.1, "snail", 230, 400, 60], [.3, "snail", 860, 460, 60]]})
# ===== N15 the warning: the world will sink
J("N15", "square", [CIT(0, -1.4, 1.6, arms="cheeks", expr="horror"), CIT(1, -.4, 1.0, arms="cheeks", expr="scared"), CIT(2, .8, 1.4, arms="guard", expr="horror"), CIT(4, 1.8, .9, arms="cheeks", expr="scared")], [[0, 1.5, 5.6], [0, 1.6, 4.8]], [[0, 1.4, 0], [0, 1.6, 0]], 44, kicks=[.1], o={"holo": 1, "icons": [[.1, "warn", 540, 330, 80]], "red": .1}, sfx=[["braam", .05]])
J("@N15.1", "globe", [], [[0, 3.2, 13], [0, 3.2, 11]], [[0, 3.2, -2], [0, 3.2, -2]], 42, o={})
J("@N15.2", "globe", [], [[0, 3.2, 11], [0, 3.0, 9.5]], [[0, 3.2, -2], [0, 3.0, -2]], 42, kicks=[.2], o={"sink": K([0, 0], [1.5, 1]), "icons": [[.2, "wave", 540, 330, 80]], "red": .2}, sfx=[["waves", 0]])
# ===== N16 ending: the man who erased a kingdom tried to save the world
J("N16", "mflame", [], [[-1.8, 1.4, 6.0], [1.8, 1.8, 5.0]], [[0, 4.2, -7.5], [0, 4.4, -7.5]], 50, music="warm", o={"flameK": .9})
J("@N16.1", "lulusia", [], [[0, 18, 30], [0, 15, 26]], [[0, 0, 0], [0, 0, 0]], 40, o={"gone": 1, "gray": .5})
FACE("@N16.2", "elab", [VP(0, 0, poses=P((0, "sad"), (.5, "present")), exprs=[[0, "sad"], [.6, "smile"]])], 0, dz=-.25, o={"twinkle": 2})
J("@N16.3", "egghead", [VP(0, 4.2, arms="wave", expr="grin")] + [SAT(n, x, 2.2 + SZ[n], arms="wave", expr="happy") for n, x in SATS], [[0, 1.7, 11.4], [0, 1.75, 11.1], [0, 1.8, 10.9], [0, 2.4, 15.5]], [[0, 1.6, 0], [0, 1.7, 0], [0, 2.0, 0], [-1.2, 46, -75]], 48, o={"rays": {"x": 540, "y": 700, "k": .8}, "twinkle": 4, "bloom": .5, "fadeOut": 1})

CAPN = {"N01": 5, "N02": 4, "N03": 4, "N04": 3, "N05": 5, "N06": 4, "N07": 4, "N08": 5, "N09": 5, "N10": 3, "N11": 2, "N12": 5, "N13": 3, "N14": 4, "N15": 3, "N16": 4}
for d in S:
    if "atc" in d:
        n = int(d["atc"].split(".")[1]); assert n < CAPN[d["at"]], d["atc"]
lines = [f"N{i:02d}" for i in range(1, 17)]
ep = {"lead": 0.05, "tail": 1.4, "start": 0.2, "loop": True, "title": {"text": "DR. VEGAPUNK", "sub": "THE MAN WHO ERASED A KINGDOM?!", "until": "N01"},
      "gaps": dict({l: 0.1 for l in lines}, N01=.2, N04=.15, N09=.2, N10=.6, N11=.3, N13=.25, N15=.2), "shots": S}
json.dump(ep, open(ROOT + "/episodes/op04-vegapunk.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
