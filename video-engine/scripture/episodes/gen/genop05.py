import json
# OP05 "The Beasts Pirates": Kaido's crew explained as a pyramid. Built on the OP04 grammar (a new literal visual on every caption chunk,
# a camera that never stops, whip/flash cuts, name labels, icons and stamps on nouns) and the user's Cartoon Shorts kit rules
# (faces front-on, poses land just before the word, hook -> "You see" turn -> payoff as the last word). All actors on the skeleton rig.
ROOT = "/home/user/claude/video-engine/scripture"
WD = json.load(open(ROOT + "/audio/op05/lines/words.json"))
def W(l, i, off=0.0): return "@%s.0+%.2f" % (l, WD[l][i][1] + off)
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
def P(*seq): return [[t, p] for t, p in seq]
S = []
def J(at, set_, actors, p, l, fov=42, hand=.03, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": kw.pop("e", "io"), "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def CAM(at, set_, actors, tgt, d, fov=40, push=.08, dx=0., dy=0., ly=0., **kw):
    x, y, z = tgt; J(at, set_, actors, [[x - dx / 2, y + dy, z + d * (1 + push)], [x + dx / 2, y + dy * .5, z + d * (1 - push)]], [[x - dx * .3, y + ly, z], [x + dx * .3, y, z]], fov, **kw)
# framing on a subject standing at (x, y0, z) with height h
def FACE(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .9 * h, z), 1.15 * h, **kw)
def WAIST(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .74 * h, z), 2.0 * h, **kw)
def FULL(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .55 * h, z), 3.0 * h, **kw)
def A(c, x, z=0., h=2.0, y=0., **k): return dict({"type": "paper", "c": c, "skel": 1, "p": [x, y, z], "h": h, "k": k.pop("k", c), "wide": 1, "face": k.pop("face", "cam")}, **k)
GOLD, RED, ORNG, PURP, CYAN, PINK, WHITE = "#ffd23f", "#ff4a36", "#ffa23a", "#c89aff", "#7ef0ff", "#ff8ac8", "#ffffff"

# ---- the pyramid set: tier tops y = 2/4/6/8, actors stand just behind each front edge; the cast at diagram scale ----
TY = {0: 0, 1: 2, 2: 4, 3: 6, 4: 8}; TZ = {0: 12.6, 1: 9.4, 2: 6.9, 3: 4.4, 4: 2.4}
PYR = {  # key: (char, tier, x, h)
    "kaido": ("kaido", 4, 0, 2.6),
    "king": ("king", 3, -2.6, 2.0), "queen": ("queen", 3, 0, 2.0), "jack": ("jack", 3, 2.7, 2.4),
    "whoswho": ("whoswho", 2, -5.2, 1.5), "maria": ("maria", 2, -3.2, 2.0), "sasaki": ("sasaki", 2, -1.4, 1.45), "ulti": ("ulti", 2, 1.5, 1.05), "pageone": ("pageone", 2, 3.0, 1.3), "drake": ("drake", 2, 4.7, 1.4),
    "holdem": ("holdem", 1, -5.5, 1.6), "hl2": ("whoswho", 1, 5.6, 1.3),
    "pl0": ("pleasure0", 0, -6.5, 1.1), "pl1": ("pleasure1", 0, -4.2, 1.1), "gf0": ("gifter0", 0, -2.0, 1.1), "gf1": ("gifter1", 0, 2.1, 1.1), "gf2": ("gifter2", 0, 4.2, 1.1), "wt0": ("waiter0", 0, 6.4, 1.0),
}
def PA(key, **k):
    c, tr, x, h = PYR[key]; return A(c, x, TZ[tr], h, TY[tr], k=k.pop("k", "p_" + key), **k)
def PYRALL(over=None, keys=None, fall=None):
    over = over or {}; out = []
    for key in (keys or PYR):
        k = dict(over.get(key, {})); c, tr, x, h = PYR[key]
        if fall is not None and tr > 0:  # ride the falling tier down (same curve as the set: k = clamp(f*1.6 - (3 - i)*.2), y -= k^2 * (6 + 3i))
            i = tr - 1; f0, f1 = fall; ks = []
            for n in range(0, 13):
                t = f0 + (f1 - f0) * n / 12; f = n / 12; q = max(0, min(1, f * 1.6 - (3 - i) * .2)); ks.append([round(t, 2), round(TY[tr] - q * q * (6 + i * 3), 2)])
            k.setdefault("poses", P((0, "idle"), (f0 + .2, "flail"))); k.setdefault("expr", "scared")
            out.append(dict(PA(key, **k), p=[x, {"k": ks, "e": "lin"}, TZ[tr]])); continue
        out.append(PA(key, **k))
    return out
def PFACE(at, key, actors=None, kind="face", **kw):
    c, tr, x, h = PYR[key]; f = {"face": FACE, "waist": WAIST, "full": FULL}[kind]; f(at, "pyramid", actors or PYRALL(kw.pop("over", None)), x, TY[tr], TZ[tr], h, **kw)
PYRWIDE = dict(p=[[0, 9.5, 31], [0, 9, 28]], l=[[0, 6.5, 4], [0, 6.5, 4]])

# ---- the hall: Kaido on the dais (y 1, z -10.5), the troops on the floor ----
KD = lambda **k: A("kaido", 0, -10.5, 4.0, 1.0, k=k.pop("k", "kd"), **k)
GR = lambda c, x, z, **k: A(c, x, z, k.pop("h", 2.0), k=k.pop("k", c + str(x)), **k)

# ===== N01 cold open: the fake fruits
WAIST("N01", "livefloor", [KD(poses=P((0, "idle"), (.3, "offer")), exprs=[[0, "smug"]]), GR("waiter0", -1.4, -6.5, poses=P((0, "idle"), (.6, "reach")), expr="happy"), GR("waiter1", 1.5, -6.2, expr="excited")],
      0, 1.0, -10.5, 4.0, dy=-.3, music="dread", o={"icons": [[.35, "smileF", 760, 760, 80]], "party": .2})
CAM("@N01.1", "livefloor", [GR("waiter0", 0, 0, poses=P((0, "hold"), (.5, "eat")), exprs=[[0, "happy"], [.55, "excited"]])], (0, 1.75, 0), 2.3, tr="whip",
    o={"icons": [[.05, "smileF", 540, 620, 110]], "words": [[W("N01", 5, -.05), "FAKE", 540, 420, 140, RED, -.1, "stamp"]]})
FACE("@N01.2", "livefloor", [KD(poses=P((0, "cross")), exprs=[[0, "smug"], [.6, "confident"]])], 0, 1.0, -10.5, 4.0, o={"red": .15, "wash": {"col": "90,20,30", "k": .25}}, sfx=[["braam", .1]])
CAM("@N01.3", "livefloor", [GR("pleasure0", 0, 0, poses=P((0, "idle"), (.05, "cheeks")), exprs=[[0, "shock"]], shake=.3)], (0, 1.75, 0), 2.1, push=.15, tr="flash", kicks=[.05],
    o={"glitch": [[.0, .25]], "gray": .3, "words": [[.08, "CURSED", 540, 380, 130, RED, -.06, "stamp"]]})
CAM("@N01.4", "livefloor", [GR("pleasure0", -1.1, .2, expr="laugh", poses=P((0, "cheeks"), (.2, "up"))), GR("pleasure1", 0, -.4, expr="laugh", poses=P((0, "cheeks"))), GR("pleasure2", 1.1, .1, expr="laugh", poses=P((0, "fists"), (.25, "cheer")))],
    (0, 1.55, 0), 4.0, dx=.6, o={"words": [[W("N01", 14, -.07), "HA HA HA", 540, 360, 110, ORNG, -.08, "pop"]], "gray": .25})
# ===== N02 that's Kaido; strongest creature; built like a pyramid
CAM("N02", "livefloor", [KD(hold="kanabo", arms="hold", poses=P((0, "hold"), (.25, "hips")), exprs=[[0, "confident"]])], (0, 3.2, -10.5), 8.2, push=.12, dy=-1.4, tr="whip", kicks=[W("N02", 1, -.1)],
    o={"names": [[W("N02", 1, -.05), "KAIDO", "KING OF THE BEASTS", 540, 330, GOLD]], "rays": {"x": 540, "y": 900, "k": .5}}, sfx=[["boom", W("N02", 1, -.05)]])
J("@N02.1", "onigashima", [], [[0, 8, 38], [-4, 12, 30]], [[0, 26, -40], [-6, 34, -40]], 55, music="dread",
  o={"serpent": {"mode": "sky", "style": "kaido", "x": K([0, 22], [2.0, -14], e="lin"), "y": 44, "z": -22, "dir": -1, "len": 40, "r": 2.2, "roar": 1}, "words": [[.4, "#1", 540, 360, 170, GOLD, -.1, "pop"]]}, sfx=[["braam", .1]])
J("@N02.3", "pyramid", PYRALL(), [[0, 2.5, 20], [0, 9.5, 30]], [[0, 3, 6], [0, 6.5, 4]], 50, e="o", o={"names": [[W("N02", 14, -.1), "THE BEASTS PIRATES", None, 540, 300, RED]]}, sfx=[["riser", 0]])
# ===== N03 at the top: Kaido; a dragon; can't die
J("N03", "pyramid", PYRALL(), [[0, 7, 20], [0, 11.5, 11]], [[0, 6, 4], [0, 9.8, 2.4]], 46, o={"icons": [[W("N03", 2, -.05), "crown", 540, 500, 90]]})
PFACE("@N03.1", "kaido", over={"kaido": {"exprs": [[0, "smug"]], "poses": P((0, "cross"))}}, o={"names": [[.05, "KAIDO", "CAPTAIN", 540, 330, GOLD, 99, .8]]})
PFACE("@N03.2", "kaido", kind="waist", over={"kaido": {"exprs": [[0, "angry"], [.5, "shout"]], "poses": P((0, "fists"), (.4, "up")), "aura": K([0, 0], [.8, .7]), "auraCol": "#5a8aff", "shake": .2}}, o={"bloom": .5})
J("@N03.3", "onigashima", [], [[-6, 41, 2], [-8, 42.5, -1]], [[4, 44.2, -22], [0, 44.8, -22]], 50, tr="flash", kicks=[.05],
  o={"serpent": {"mode": "sky", "style": "kaido", "x": K([0, 6], [1.5, -2]), "y": 44, "z": -22, "dir": -1, "len": 34, "r": 2.2, "roar": 1}, "words": [[.15, "DRAGON", 540, 1420, 130, CYAN, -.06, "pop"]], "flare": {"x": 760, "y": 700, "k": .6}}, sfx=[["boom", .05]])
PFACE("@N03.4", "kaido", kind="full", over={"kaido": {"poses": P((0, "guard"), (.5, "hips")), "exprs": [[0, "smug"], [.55, "laugh"]]}}, kicks=[.15, .4],
      o={"hits": [[.15, [-.4, 9.6, 2.6], .8, "#fff2c0"], [.4, [.4, 10.2, 2.6], .8, "#fff2c0"]], "words": [[.5, "IMMORTAL?!", 540, 380, 110, RED, .06, "stamp"]]}, sfx=[["impact", .15], ["impact", .4]])
# ===== N04 the All-Stars
J("N04", "pyramid", PYRALL(), [[0, 10, 13], [0, 8.6, 15]], [[0, 9.2, 2.4], [0, 7.2, 4.4]], 46, o={})
J("@N04.1", "pyramid", PYRALL({"king": {"poses": P((0, "cross"))}, "queen": {"expr": "laugh"}, "jack": {"poses": P((0, "fists"))}}), [[-1.2, 7.6, 12.5], [1.2, 7.4, 11.8]], [[0, 7.2, 4.4], [0, 7.2, 4.4]], 44,
  o={"names": [[.05, "ALL-STARS", "THE THREE DISASTERS", 540, 330, RED]]}, sfx=[["braam", .05]])
PFACE("@N04.2", "king", kind="waist", over={"king": {"poses": P((0, "cross"), (.3, "hips"))}}, tr="whip", o={"names": [[.05, "KING", "1,390,000,000", 540, 330, PURP]], "flare": {"x": 540, "y": 640, "k": .5}})
PFACE("@N04.3", "queen", kind="waist", over={"queen": {"poses": P((0, "idle"), (.2, "point")), "exprs": [[0, "laugh"]]}}, tr="whip", o={"names": [[.05, "QUEEN", "1,320,000,000", 540, 330, ORNG]]})
PFACE("@N04.4", "jack", kind="waist", over={"jack": {"poses": P((0, "fists"), (.2, "flex")), "exprs": [[0, "angry"]], "shake": .1}}, tr="whip", kicks=[.1], o={"names": [[.05, "JACK", "1,000,000,000", 540, 330, GOLD]]})
J("@N04.5", "pyramid", PYRALL({"king": {"poses": P((0, "hips"))}, "queen": {"expr": "laugh", "poses": P((0, "cheer"))}, "jack": {"poses": P((0, "flex"))}}), [[0, 7.5, 11], [0, 7.3, 10]], [[0, 7.2, 4.4], [0, 7.2, 4.4]], 44,
  o={"icons": [[W("N04", 11), "coin", 260, 520, 70], [W("N04", 11, .12), "coin", 820, 480, 80], [W("N04", 11, .24), "coin", 540, 420, 90]],
     "words": [[W("N04", 11), "1 BILLION+", 540, 1420, 120, GOLD, -.06, "pop"]], "sparkles": [[.3, 300, 600, 50, GOLD], [.45, 800, 560, 44, GOLD]]})
# ===== N05 the Tobi Roppo; one was a spy
J("N05", "pyramid", PYRALL(), [[0, 7.2, 14], [0, 6.2, 19]], [[0, 6.4, 4.4], [0, 5.4, 5.5]], 46, e="io")
J("@N05.1", "pyramid", PYRALL({"maria": {"exprs": [[0, "smug"]]}, "sasaki": {"expr": "confident"}, "ulti": {"expr": "angry"}}), [[-4.4, 5.2, 12.6], [4.2, 5.1, 12.6]], [[-4.4, 4.9, 6.9], [4.2, 4.9, 6.9]], 44,
  o={"names": [[.05, "TOBI ROPPO", "THE FLYING SIX", 540, 330, ORNG]], "words": [[W("N05", 5), "x6", 540, 1440, 150, ORNG, -.1, "pop"]]}, sfx=[["braam", .05]])
J("@N05.3", "pyramid", PYRALL({k: {"exprs": [[0, "angry"]], "face": "p_king"} for k in ("whoswho", "maria", "sasaki", "ulti", "pageone", "drake")}), [[-3.2, 4.5, 11.4], [-2.8, 4.4, 10.8]], [[-1.2, 6.4, 4], [-1.2, 6.8, 4]], 50,
  o={"wash": {"col": "120,20,30", "k": .2}})
J("@N05.4", "pyramid", PYRALL({k: {"exprs": [[0, "angry"]], "poses": P((0, "point"))} for k in ("whoswho", "sasaki", "ulti")}), [[0, 5.2, 15], [0, 5.8, 17.5]], [[0, 6.0, 5], [0, 6.2, 5]], 46,
  o={"icons": [[.15, "crown", 540, 640, 80]]})
PFACE("@N05.5", "drake", over={"drake": {"exprs": [[0, "neutral"], [.6, "smug"]], "poses": P((0, "idle"), (.5, "chin"))}}, o={"names": [[.05, "X DRAKE", None, 540, 330, ORNG, 99, .8]], "gray": .2})
PFACE("@N05.6", "drake", kind="waist", over={"drake": {"exprs": [[0, "confident"]], "poses": P((0, "hips"), (.2, "point"))}}, tr="flash", kicks=[.05],
      o={"words": [[.08, "MARINE SPY", 540, 380, 110, CYAN, -.06, "stamp"]], "icons": [[.3, "eye", 820, 620, 60]], "glitch": [[0, .2]]})
# ===== N06 the Headliners
PFACE("N06", "holdem", kind="waist", over={"holdem": {"poses": P((0, "hips"), (.5, "point")), "exprs": [[0, "angry"]]}}, tr="whip", o={"names": [[W("N06", 2, -.0), "HEADLINERS", "HOLDEM AND OTHERS", 540, 330, RED]]})
CAM("@N06.1", "livefloor", [GR("holdem", -1.4, -1.5, h=2.8, poses=P((0, "point"), (.6, "fists")), exprs=[[0, "shout"]]), GR("pleasure0", .8, 1.0, walk=1, expr="laugh"), GR("gifter0", 2.0, .6, walk=1, expr="angry"), GR("pleasure1", 3.2, .2, walk=1, expr="laugh")],
    (.6, 1.8, 0), 6.4, dx=1.2, o={"words": [[W("N06", 4), "MARCH!", 760, 380, 110, RED, .06, "pop"]]})
# ===== N07 "You see": the SMILE fruit
FACE("N07", "livefloor", [KD(poses=P((0, "cross"), (.3, "chin")), exprs=[[0, "smug"]])], 0, 1.0, -10.5, 4.0, music="hope", o={"twinkle": 2})
WAIST("@N07.1", "livefloor", [KD(poses=P((0, "idle"), (.2, "offer")), exprs=[[0, "confident"]]), GR("waiter0", -1.5, -6.5, poses=P((0, "idle"), (.4, "reach")), expr="excited"), GR("waiter1", 1.6, -6.2, poses=P((0, "idle"), (.5, "cheer")), expr="happy")],
      0, 1.0, -10.5, 4.0, dy=-.4, o={"icons": [[.3, "smileF", 700, 820, 60]]})
J("@N07.2", "livefloor", [], [[0, 3.2, 3], [0, 3.4, 2.4]], [[0, 3, -6], [0, 3.1, -6]], 44, tr="whip", o={"icons": [[.05, "fruit", 340, 760, 120], [.2, "smileF", 740, 760, 120]], "rays": {"x": 540, "y": 760, "k": .7}})
J("@N07.3", "livefloor", [], [[0, 3.2, 2.4], [0, 3.3, 2.0]], [[0, 3.1, -6], [0, 3.2, -6]], 42, kicks=[.05],
  o={"icons": [[0, "smileF", 540, 820, 190]], "names": [[.05, "SMILE", "ARTIFICIAL DEVIL FRUIT", 540, 380, PINK]], "sparkles": [[.15, 300, 760, 60], [.3, 790, 700, 50, PINK]]})
# ===== N08 it worked: Gifters
CAM("N08", "livefloor", [GR("waiter0", 0, 0, poses=P((0, "hold"), (.2, "eat")), exprs=[[0, "excited"]])], (0, 1.75, 0), 2.2, o={"icons": [[.05, "smileF", 700, 640, 70, .6]]})
CAM("@N08.1", "livefloor", [GR("gifter1", 0, 0, poses=P((0, "idle"), (.15, "cheer")), exprs=[[0, "excited"]])], (0, 1.75, 0), 2.4, tr="flash", kicks=[.05], o={"sparkles": [[.05, 330, 560, 70, GOLD], [.15, 760, 500, 60]], "words": [[.1, "POOF!", 540, 360, 120, GOLD, -.1, "pop"]]}, sfx=[["clone", .02]])
CAM("@N08.2", "livefloor", [GR("holdem", 0, 0, h=2.8, poses=P((0, "hips")), exprs=[[0, "smug"]])], (0, 1.2, 0), 2.6, o={"words": [[.3, "LION!", 820, 520, 100, ORNG, .08, "pop"]]})
CAM("@N08.3", "livefloor", [GR("gifter0", -1.1, -.2, poses=P((0, "fists")), expr="angry"), GR("gifter1", 0, .2, poses=P((0, "cheer")), expr="excited"), GR("gifter2", 1.1, -.1, poses=P((0, "hips")), expr="smug")], (0, 1.5, 0), 4.0, dx=.5,
    o={"names": [[W("N08", 11, -.1), "GIFTERS", "~500 OF THEM", 540, 330, GOLD]]})
# ===== N09 it failed: Pleasures
CAM("N09", "livefloor", [GR("waiter1", 0, 0, poses=P((0, "hold"), (.15, "eat"), (.7, "clutch")), exprs=[[0, "excited"], [.7, "shock"]])], (0, 1.75, 0), 2.2, music="sorrow", kicks=[.75], o={"glitch": [[.7, .25]], "gray": K([0, 0], [.7, .5])})
CAM("@N09.1", "livefloor", [GR("pleasure3", 0, 0, poses=P((0, "clutch"), (.3, "cheeks")), exprs=[[0, "scared"], [W("N09", 6, -.1), "laugh"]])], (0, 1.75, 0), 2.0, push=.12, o={"gray": .5})
CAM("@N09.2", "livefloor", [GR("pleasure3", 0, 0, poses=P((0, "cheeks")), exprs=[[0, "laugh"]], tears=1)], (0, 1.82, 0), 1.6, o={"gray": .55, "words": [[.05, "HA", 300, 500, 110, ORNG, -.1, "pop"], [.25, "HA", 780, 460, 110, ORNG, .1, "pop"], [.45, "HA", 540, 360, 130, ORNG, -.04, "pop"]]})
CAM("@N09.3", "livefloor", [GR("pleasure3", 0, 0, poses=P((0, "sad")), exprs=[[0, "laugh"]], tears=1)], (0, 1.6, 0), 3.0, push=-.1, o={"gray": .7, "words": [[.1, "FOREVER", 540, 1440, 110, RED, -.04, "stamp"]]}, sfx=[["heart", .1]])
CAM("@N09.4", "livefloor", [GR("pleasure0", -1.2, .2, expr="laugh", poses=P((0, "cheer"))), GR("pleasure1", -.1, -.3, expr="laugh", poses=P((0, "fists"))), GR("pleasure2", 1.0, .1, expr="laugh", poses=P((0, "up"))), GR("pleasure3", 2.0, -.6, expr="laugh", tears=1)],
    (.4, 1.5, 0), 4.4, dx=.6, o={"names": [[W("N09", 11, -.1), "PLEASURES", "SMILING FOREVER", 540, 330, ORNG]], "gray": .3})
# ===== N10 Waiters
CAM("N10", "livefloor", [GR("waiter0", -.9, 0, poses=P((0, "idle"), (.4, "chin")), expr="worry"), GR("waiter1", .9, -.2, poses=P((0, "hold")), expr="tired", k="wt1")], (0, 1.3, 0), 5.6, dx=-.6, music="warm",
    o={"icons": [[W("N10", 4, -.0 - .04), "smileF", 540, 560, 60]], "words": [[W("N10", 3, -.04), "?", 860, 520, 140, WHITE, .1, "pop"]]})
CAM("@N10.2", "livefloor", [GR("waiter0", -1.15, 0, expr="worry", k="w0"), GR("waiter1", 0, -.2, expr="tired", k="w1"), GR("waiter0", 1.15, .1, expr="sad", k="w2")], (0, 1.25, 0), 7.0, o={"names": [[.05, "WAITERS", "STILL NO FRUIT", 540, 330, CYAN]]})
# ===== N11 Numbers; 20,000; skull island
J("N11", "livefloor", [GR("numbers", 0, -6, h=8.0, poses=P((0, "fists"), (.6, "up")), exprs=[[0, "shout"]], shake=.15), GR("waiter0", -1.4, 3, h=1.8, expr="scared", poses=P((0, "cheeks")))],
  [[0, .8, 9], [0, 1.0, 7.5]], [[0, 6, -6], [0, 7, -6]], 52, music="dread", kicks=[.6], o={"words": [[W("N11", 1, -.04), "x10", 540, 1460, 160, PINK, -.1, "pop"]]}, sfx=[["boom", .6]])
J("@N11.1", "livefloor", [GR("numbers", 0, -6, h=8.0, poses=P((0, "flex")), exprs=[[0, "laugh"]])], [[0, 5.5, 5], [0, 6.2, 3.6]], [[0, 7.2, -6], [0, 7.4, -6]], 46, o={"names": [[.05, "NUMBERS", "TEN GIANTS", 540, 330, PINK]]})
J("@N11.2", "pyramid", PYRALL(), [[0, 9.5, 24], [0, 10.5, 33]], [[0, 6.5, 4], [0, 6.5, 4]], 52, o={"words": [[W("N11", 8), "20,000", 540, 1440, 160, GOLD, -.06, "pop"]]})
J("@N11.4", "onigashima", [], [[0, 3, 46], [0, 9, 36]], [[0, 18, -40], [0, 24, -40]], 55, tr="whip", o={"eyes": K([0, 0], [.4, 1]), "names": [[W("N11", 13), "ONIGASHIMA", "THE SKULL ISLAND", 540, 330, ORNG]]}, sfx=[["braam", .2]])
# ===== N12 how do you beat that? you beat the top
J("N12", "pyramid", PYRALL({k: {"exprs": [[0, "smug"]]} for k in PYR}), [[0, 4, 34], [0, 6, 28]], [[0, 6.5, 4], [0, 7.5, 4]], 54, music="dread", o={"red": .1})
PFACE("@N12.2", "kaido", dy=-.45, ly=-.45, over={"kaido": {"exprs": [[0, "laugh"]], "poses": P((0, "hips"))}}, tr="flash", kicks=[.05], o={"words": [[.08, "YOU DON'T.", 540, 1440, 110, RED, -.05, "stamp"]], "wash": {"col": "90,20,30", "k": .3}})
J("@N12.3", "pyramid", PYRALL(), [[0, 2.5, 22], [0, 11, 9]], [[0, 4, 6], [0, 9.8, 2.4]], 46, e="io", o={"icons": [[W("N12", 16, -.05), "crown", 540, 560, 100]], "rays": {"x": 540, "y": 640, "k": K([0, 0], [1.2, .8])}}, sfx=[["riser", 0]])
# ===== N13 a rubber man punches the dragon out of the sky; the pyramid falls
J("N13", "onigashima", [], [[0, 6, 40], [-6, 10, 34]], [[0, 26, -40], [-6, 34, -40]], 55, music="hope",
  o={"serpent": {"mode": "sky", "style": "kaido", "x": K([0, 16], [2.5, -4], e="lin"), "y": 22, "z": 6, "dir": -1, "len": 40, "r": 2.4}})
LUF = lambda **k: A("luffy@wano", 0, -14, 2.0, k.pop("y", 38), k="luffy", **k)
CAM("@N13.1", "onigashima", [LUF(y=K([0, 37.4], [.5, 38.5]), poses=P((0, "up"), (.5, "pullback")), exprs=[[0, "determined"]])], (0, 39.6, -14), 3.6, dy=-1.2, ly=1,
    o={"names": [[.05, "MONKEY D. LUFFY", "A RUBBER MAN", 540, 330, RED]], "speed": {"k": .6}})
J("@N13.2", "onigashima", [LUF(y=38.5, poses=P((0, "pullback"), (.25, "straight")), exprs=[[0, "shout"]], flip=True)], [[-1.5, 39, -8], [-1.6, 39.1, -8.4]], [[1.2, 39.6, -14], [1.2, 39.6, -14]], 46, tr="flash", kicks=[.3, .35],
  o={"serpent": {"mode": "sky", "style": "kaido", "x": 4.0, "y": 39.2, "z": -14.5, "dir": -1, "len": 30, "r": 2.0, "roar": 1}, "hits": [[.3, [2.2, 39.6, -14], 2.5, "#fff2c0"]], "words": [[.3, "BOOM!", 540, 420, 160, RED, -.1, "stamp"]], "bloom": .6}, sfx=[["impact", .3], ["boom", .32]])
J("@N13.3", "onigashima", [], [[0, 6, 44], [0, 4, 40]], [[0, 28, -40], [0, 18, -40]], 55, kicks=[.9, 1.0],
  o={"serpent": {"mode": "sky", "style": "kaido", "x": 6, "y": K([0, 44], [1.0, 6], e="i"), "z": -20, "dir": 1, "len": 36, "r": 2.2, "dive": K([0, 0], [1.0, -.8])}, "eyes": K([0, 1], [1.0, .2]), "flare": {"x": 540, "y": 1300, "k": K([0, 0], [.95, 0], [1.05, 1], [1.6, .3])}}, sfx=[["boom", .95]])
J("@N13.4", "pyramid", PYRALL(fall=(.5, 2.6)), [[0, 9.5, 30], [0, 8.5, 32]], [[0, 6.5, 4], [0, 4, 4]], 52, kicks=[.6, 1.2],
  o={"fall": K([0, 0], [.5, 0], [2.6, 1], e="lin"), "words": [[.6, "CRACK", 540, 400, 110, RED, -.06, "stamp"]]}, sfx=[["boom", .55], ["impact", 1.2]])

CAPN = {"N01": 5, "N02": 5, "N03": 5, "N04": 8, "N05": 7, "N06": 3, "N07": 4, "N08": 5, "N09": 6, "N10": 3, "N11": 6, "N12": 5, "N13": 6}
for d in S:
    if "atc" in d and "+" not in d["atc"]:
        n = int(d["atc"].split(".")[1]); assert n < CAPN[d["at"]], d["atc"]
lines = [f"N{i:02d}" for i in range(1, 14)]
ep = {"lead": 0.05, "tail": 1.6, "start": 0.2, "loop": True, "title": {"text": "THE BEASTS PIRATES", "sub": "KAIDO'S CREW, EXPLAINED", "until": "N01"},
      "gaps": dict({l: 0.12 for l in lines}, N01=.25, N02=.15, N06=.15, N11=.2, N12=.3), "shots": S}
json.dump(ep, open(ROOT + "/episodes/op05-beasts.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
