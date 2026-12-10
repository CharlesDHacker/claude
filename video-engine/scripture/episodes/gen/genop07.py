import json
# OP07 "50 years for a promise?!": why Laboon rams the Red Line (Twin Capes, ch. 102-105 / anime 62-63) and how Brook (ch. 442-489,
# anime 337-381) closes the loop. Built to the standing motion rules (CLAUDE.md): every phrase acted out on its word, actions repeated
# while the phrase lasts, characters filling the frame, the camera holding while they act and cutting every 1-2 s, no whip pans,
# all paper actors on the skeleton rig. Laboon is a drawn card (art/oplaboon.js) whose rams, squash, jaw and paint are keyed.
ROOT = "/home/user/claude/video-engine/scripture"
WD = json.load(open(ROOT + "/audio/op07/nar_a/words.json"))
def W(l, i, off=0.0): return "@%s.0+%.2f" % (l, WD[l][i][1] + off)
def WI(l, w, k=0):
    hits = [i for i, x in enumerate(WD[l]) if x[0] == w]; return hits[k]
def WT(l, w, off=0.0, k=0): return W(l, WI(l, w, k), off)
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=40, hand=.015, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": kw.pop("e", "io"), "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def CAM(at, set_, actors, tgt, d, fov=40, push=.03, dx=0., dy=0., ly=0., sx=0., **kw):
    x, y, z = tgt; J(at, set_, actors, [[x + sx - dx / 2, y + dy, z + d * (1 + push)], [x + sx + dx / 2, y + dy, z + d * (1 - push)]], [[x - dx * .2, y + ly, z], [x + dx * .2, y + ly, z]], fov, **kw)
def FACE(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .84 * h, z), 1.3 * h, **kw)
def WAIST(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .7 * h, z), 1.75 * h, **kw)
def FULL(at, set_, actors, x, y0, z, h, **kw): CAM(at, set_, actors, (x, y0 + .52 * h, z), 2.35 * h, **kw)
def A(c, x, z=0., h=1.8, y=0., **k): return dict({"type": "paper", "c": c, "skel": 1, "p": [x, y, z], "h": h, "k": k.pop("k", c), "wide": 1, "face": k.pop("face", "cam")}, **k)
# Laboon swims about a third under the waterline (every whale set has its sea at y = -1.2); y=None sinks him to that depth and
# moves the drawn splash up to the waterline
WY = -1.2
def LB(x, y, z, h, **k):
    if y is None: y = WY - (.2 if k.get("baby") else .17) * h
    k.setdefault("foamY", round(-(WY - y) * 1000 / h + 30))
    return dict({"type": "draw", "tall": 1, "fn": "laboon", "p": [x, y, z], "h": h, "k": k.pop("k", "lab")}, **k)
GOLD, RED, ORNG, BLUE, WHITE, TEAL = "#ffd23f", "#ff4a36", "#ffa23a", "#8ad8ff", "#ffffff", "#7affc8"

# ---- cast heights and marks ----
BH, YB, LH, CH, YH = 2.66, 2.6, 1.68, 1.75, 1.95
BR = lambda **k: A("brook", k.pop("x", 0), k.pop("z", 0), BH, k=k.pop("k", "brook"), **k)
YBK = lambda **k: A("brookAlive", k.pop("x", 0), k.pop("z", 0), YB, k=k.pop("k", "ybrook"), **k)
LU = lambda **k: A(k.pop("c", "luffy@rm"), k.pop("x", 0), k.pop("z", 0), LH, k=k.pop("k", "luffy"), **k)
CR = lambda **k: A("crocus", k.pop("x", 0), k.pop("z", 0), CH, k=k.pop("k", "crocus"), **k)
YO = lambda **k: A("yorki", k.pop("x", 0), k.pop("z", 0), YH, k=k.pop("k", "yorki"), **k)
RB = lambda n, x, z, **k: A("rumbar%d" % n, x, z, k.pop("h", [1.85, 1.86, 1.78, 1.82][n - 1]), k=k.pop("k", "rb%d" % n), **k)
CREW = lambda **k: [RB(2, -1.05, -1.9, **k.get("a2", {})), RB(1, .85, -1.9, **k.get("a1", {})), RB(3, 1.25, -3.3, **k.get("a3", {})), RB(4, -1.2, -3.5, **k.get("a4", {}))]

# Laboon ramming the Red Line (redline set: the cliff face sits at about x = -6). Impacts at the given absolute word refs.
WALLX = -6.0
def ram(hits_at, h=9.0, z=-6.0, back=2.8, y=None, lead=.45, **k):
    # hits_at: [(line, word, offset)]; every time is a word ref so the impacts land on the spoken word
    y = WY - .17 * h if y is None else y; L = 1.24 * h; xin = WALLX + L / 2 + .2; px, sq, hits = [[0, xin + back]], [[0, 0]], []
    for (l, w, off) in hits_at:
        t = WT(l, w, off); px += [[WT(l, w, off - lead), xin + back, "o"], [t, xin, "i"], [WT(l, w, off + .4), xin + back * .7, "o"]]
        sq += [[WT(l, w, off - .05), 0], [t, 1], [WT(l, w, off + .3), 0]]
        hits.append([t, [WALLX + .3, y + h * .55, z], 2.2, GOLD]); hits.append([WT(l, w, off + .04), [WALLX + .3, y + h * .55, z], 1.4, WHITE])
    return LB(K(*px), y, z, h, squash=K(*sq), **k), hits
def RCAM(at, actors, hits, d=15, fov=50, ly=2.4, kicks=None, o=None, **kw):
    oo = {"hits": hits}; oo.update(o or {}); J(at, "redline", actors, [[6.5, 3.2, -6 + d], [6.2, 3.2, -6 + d * .97]], [[-.5, ly, -6], [-.5, ly, -6]], fov, o=oo, kicks=kicks or [], **kw)

# ===== N01 hook: a whale smashing his head into a mountain for fifty years, keeping a promise
lab, hh = ram([("N01", "smashing", .1), ("N01", "head", .05)], scars=1, mouth=K([0, .1], [.6, .4]))
RCAM("N01", [lab], hh, kicks=[.9, 1.6], music="emotional")
J("@N01.2", "redline", [ram([("N01", "mountain", .1)], h=9, scars=1)[0]], [[24, 9, 30], [23.5, 9, 29.4]], [[-8, 12, -20], [-8, 12, -20]], 50,
  o={"establish": 1, "hits": [[WT("N01", "mountain", .1), [-5.7, 2.8, -6], 1.8, GOLD]]}, kicks=[.35])
FACE("@N01.3", "capes", [CR(acts=[["@fifty", "nod", {"n": 2}], ["@years", "think", {"len": 1.0}]], expr="sad")], 0, 0, 0, CH, dy=-.1,
     o={"words": [[WT("N01", "fifty", -.05), "50 YEARS", 540, 520, 150, GOLD, -.06, "stamp"]]})
J("@N01.4", "redline", [LB(.6, None, -6, 7.5, scars=1, cry=K([0, 0], [.6, .8]), mouth=.05)], [[1.0, 2.2, 3.6], [.9, 2.2, 3.4]], [[-1.2, 2.0, -6], [-1.2, 2.0, -6]], 40)
FACE("@N01.5", "capes", [BR(hold="violin", arms="hold", acts=[["@still", "nod"], ["@promise", "glint", {"at": "head"}]], expr="smile")], 0, 0, 0, BH, dy=-.1, ly=.12,
     o={"words": [[WT("N01", "promise", -.05), "A PROMISE", 540, 560, 130, GOLD, -.08, "stamp"]]})

# ===== N02 as a baby, Laboon followed the Rumbar Pirates into the Grand Line
J("N02", "searumbar", [LB(K([0, -2.2], [1.6, -1.6]), None, 4.0, 3.8, baby=1, flip=1, mouth=K([0, .2], [.5, .6], [1.0, .3], [1.5, .6]), spout=K([0, 0], [.8, 0], [1.2, 1]))],
  [[-2.4, 1.6, 12.5], [-2.2, 1.6, 12.1]], [[0, 1.4, -2], [0, 1.4, -2]], 48, o={"names": [[.15, "LABOON", "AS A BABY", 540, 300, BLUE]]})
WAIST("@N02.2", "rumbardeck", [YO(x=-.35, z=.2, acts=[["@rumbar", "cheer"]], expr="happy"), YBK(x=.6, z=-.5, hold="violin", arms="hold", acts=[["@pirates", "laugh", {"len": 1.0}]], expr="happy")] + CREW(a2={"acts": [["@pirates", "cheer"]], "expr": "happy"}),
      .15, 0, -.2, YH, dy=-.2, fov=50, o={"names": [[.1, "RUMBAR PIRATES", "CAPTAIN YORKI", 540, 300, GOLD]]})
FACE("@N02.3", "rumbardeck", [YO(acts=[["@grand", "point"], ["@line", "showoff", {"len": .8}]], expr="confident")], 0, 0, 0, YH, dy=-.15)

# ===== N03 too dangerous for him, so they left him at the Twin Capes and promised to come back in two or three years
FACE("N03", "rumbardeck", [YO(acts=[["@too", "cross", {"expr": "worry"}], ["@him", "shrug", {"expr": "sad"}]])], 0, 0, 0, YH, dy=-.15, sx=.2)
J("@N03.2", "capesShip", [LB(-1.2, None, 2.5, 3.6, baby=1, cry=K([0, 0], [.8, .9]), mouth=K([0, .4], [.6, .05]))], [[-1.0, 1.5, 11], [-.9, 1.5, 10.6]], [[2.4, 1.6, -14], [2.4, 1.6, -14]], 46)
J("@N03.3", "capes", [CR(x=2.6, z=.3, arms="wave", acts=[["@twin", "look", {"yaw": -.6, "len": 1.0}]], expr="neutral"), LB(6.2, None, -3.5, 3.0, baby=1, mouth=K([0, .1], [.6, .5], [1.2, .2]), k="lb2")],
  [[3.4, 2.2, 9.5], [3.4, 2.2, 9.1]], [[4.3, 1.2, -2], [4.3, 1.2, -2]], 48, o={"establish": 1, "names": [[.1, "TWIN CAPES", "ENTRANCE TO THE GRAND LINE", 540, 300, GOLD]]})
WAIST("@N03.4", "rumbardeck", [YO(acts=[["@promised", "point"], ["@back", "flex"]], expr="confident"), RB(1, .85, -1.2, acts=[["@come", "cheer"]], expr="happy")], .2, 0, 0, YH, dy=-.2, fov=48)
FACE("@N03.5", "rumbardeck", [YBK(hold="violin", arms="hold", acts=[["@two", "nod", {"n": 3}]], expr="smile")], 0, 0, 0, YB, dy=-.1, ly=.12,
     o={"words": [[WT("N03", "two", -.05), "2-3 YEARS", 540, 560, 140, GOLD, -.06, "stamp"]]})

# ===== N04 they never came; so Laboon started ramming the Red Line, trying to break through and find them himself
FACE("N04", "capes", [CR(acts=[["@they", "look", {"yaw": -.7, "len": .8}], ["@came", "shrug", {"expr": "sad"}]], expr="worry")], 0, 0, 0, CH, dy=-.1,
     o={"words": [[WT("N04", "never", -.05), "THEY NEVER CAME.", 540, 520, 100, RED, -.04, "stamp"]]})
J("@N04.1", "redline", [LB(.8, None, -6, 7.5, scars=K([0, .3], [1, .6]), flip=0, mouth=K([0, 0], [.3, .9], [.9, .6]))], [[1.6, 2.0, 4.2], [1.5, 2.0, 3.9]], [[-.6, 2.2, -6], [-.6, 2.2, -6]], 42, kicks=[.3])
lab, hh = ram([("N04", "ramming", .1), ("N04", "red", .2)], scars=.7, mouth=.3)
RCAM("@N04.2", [lab], hh, d=13, fov=50, kicks=[.5, 1.2], o={"words": [[WT("N04", "ramming", 0), "RAM!", 540, 620, 150, WHITE, -.1, "stamp"]]})
lab, hh = ram([("N04", "break", .1), ("N04", "through", .15)], h=9, scars=.85, mouth=.2, back=2.0)
J("@N04.3", "redline", [lab], [[-.5, 2.6, 4.5], [-.6, 2.6, 4.2]], [[-4.2, 1.0, -6], [-4.2, 1.0, -6]], 44, o={"hits": hh}, kicks=[.3, .7])
J("@N04.4", "redline", [LB(1.2, None, -6, 7.5, scars=1, cry=K([0, .2], [.6, .9]), spout=K([0, 0], [.5, 1]), mouth=.05)], [[3.0, 2.4, 5.5], [2.9, 2.4, 5.2]], [[-.4, 2.6, -6], [-.4, 2.6, -6]], 44)

# ===== N05 the twist: they didn't abandon him; the crew was wiped out in the Florian Triangle by poisoned weapons
FACE("N05", "florian", [BR(acts=[["@twist", "doubletake"]], expr="shock")], 0, 0, 0, BH, dy=-.1, ly=.12,
     o={"words": [[WT("N05", "twist", -.05), "THE TWIST", 540, 540, 130, ORNG, -.06, "stamp"]]})
WAIST("@N05.1", "rumbardeck", [YO(acts=[["@didn't", "look", {"yaw": .8, "len": 1.2, "expr": "sad"}]]), YBK(x=.8, z=-.6, hold="violin", arms="hold", acts=[["@abandon", "turnaway", {"expr": "sad", "len": 1.0}]])],
      .2, 0, -.2, YH, dy=-.2, fov=48, o={"words": [[WT("N05", "abandon", -.1), "NOT ABANDONED", 540, 360, 100, GOLD, -.03, "stamp"]]})
FULL("@N05.2", "florian", [RB(2, -.65, -1.1, acts=[["@wiped", "stagger", {"len": 1.0}]], expr="hurt"), YO(x=.2, acts=[["@crew", "scared", {"len": .9}], ["@out", "stagger", {"len": .8}]], expr="hurt"), RB(3, .8, -1.4, acts=[["@wiped", "stagger", {"len": 1.1}]], expr="hurt")],
     .1, 0, -.3, YH, dy=-.2, o={"hits": [[WT("N05", "wiped", .05), [540, 900], 2.0, "#9a5aff", "soft"]]})
J("@N05.3", "seaghost", [], [[10, 3.5, 15], [9.6, 3.5, 14.4]], [[0, 3, -6], [0, 3, -6]], 46, o={"names": [[.1, "FLORIAN TRIANGLE", "THE SEA OF GHOSTS", 540, 300, "#c8b4ff"]]})
FACE("@N05.4", "florian", [YO(acts=[["@poisoned", "stagger", {"len": 1.0}], ["@weapons", "facepalm", {"expr": "hurt"}]], expr="hurt")], 0, 0, 0, YH, dy=-.1,
     o={"hits": [[WT("N05", "poisoned", .05), [540, 760], 1.8, TEAL, "soft"]], "words": [[WT("N05", "poisoned", -.05), "POISON", 540, 520, 140, TEAL, -.06, "stamp"]]})

# ===== N06 only Brook came back, with the Revive-Revive Fruit, as a skeleton, and drifted alone for fifty years
FULL("N06", "florian", [BR(acts=[["@brook", "enter", {"from": "R", "d": 2.2}], ["@back", "turn", {"yaw": 0}]], expr="neutral")], 0, 0, 0, BH, dy=-.3,
     o={"names": [[.2, "BROOK", "THE CREW'S MUSICIAN", 540, 300, GOLD]]})
FACE("@N06.1", "florian", [YBK(hold="fruit", arms="hold", acts=[["@revive", "present"], ["@fruit", "chomp", {"n": 2}]], expr="determined")], 0, 0, 0, YB, dy=-.1, ly=.12,
     o={"words": [[WT("N06", "revive", -.05), "REVIVE-REVIVE FRUIT", 540, 520, 84, "#c8a8ff", -.04, "stamp"]]})
FACE("@N06.2", "florian", [BR(acts=[["@skeleton", "laugh", {"len": 1.0}]], expr="laugh")], 0, 0, 0, BH, dy=-.1, ly=.12, kicks=[.05], tr="flash",
     o={"words": [[WT("N06", "skeleton", 0), "A SKELETON", 540, 560, 130, WHITE, -.06, "stamp"]]})
J("@N06.3", "seaghost", [], [[-8, 2.5, 13], [-7.7, 2.5, 12.6]], [[0, 3.2, -6], [0, 3.2, -6]], 44)
WAIST("@N06.4", "florian", [BR(hold="violin", arms="hold", acts=[["@fifty", "turnaway", {"expr": "sad", "len": 1.4}]], expr="sad")], 0, 0, 0, BH, dy=-.3,
      o={"words": [[WT("N06", "fifty", -.05), "50 YEARS ALONE", 540, 360, 100, GOLD, -.04, "stamp"]]})

# ===== N07 before they died, they recorded one last song for Laboon, so it could still reach him
WAIST("N07", "florian", [YO(x=-.5, hold="toneDial", arms="hold", acts=[["@recorded", "present"]], expr="smile"), RB(1, .6, -1.2, acts=[["@before", "nod", {"n": 3}]], expr="smile"), RB(3, -1.1, -2.0, acts=[["@they", "laugh", {"len": 1.2}]], expr="happy")],
      -.15, 0, -.3, YH, dy=-.2, fov=50)
FACE("@N07.2", "florian", [YBK(hold="violin", arms="hold", acts=[["@one", "nod", {"n": 3}], ["@song", "glint", {"at": "hand"}]], expr="closed")], 0, 0, 0, YB, dy=-.1, ly=.12,
     o={"words": [[WT("N07", "one", -.05), "ONE LAST SONG", 540, 520, 120, GOLD, -.06, "stamp"]]})
FACE("@N07.3", "sunnydeck", [BR(hold="toneDial", arms="hold", acts=[["@for", "present", {"len": 1.0}]], expr="smile")], 0, 0, 0, BH, dy=-.4, ly=-.25)
J("@N07.4", "capes", [LB(12.0, None, -12, 12, scars=1, mouth=.05, spout=K([0, 0], [.6, .8]), cry=.5)], [[6.0, 1.6, 8], [6.1, 1.6, 7.6]], [[6.5, 1.4, -12], [6.5, 1.4, -12]], 44)

# ===== N08 then Luffy fought Laboon and painted a Jolly Roger on his head, promising a rematch, so Laboon finally stopped hitting the wall
WAIST("N08", "capes", [LU(acts=[["@luffy", "punch"], ["@fought", "punch", {"n": 2}]], expr="fierce")], 0, 0, 0, LH, dy=-.1, kicks=[.6, 1.0],
      o={"hits": [[WT("N08", "fought", .1), [540, 820], 2.2, GOLD], [WT("N08", "fought", .45), [540, 820], 1.6, WHITE]]})
J("@N08.1", "capes", [LB(11.3, None, -10, 11, scars=1, jolly=K([0, 0], [WT("N08", "painted", .05), 0], [WT("N08", "roger", .3), 1], e="lin"), mouth=.05),
                      LU(x=1.2, z=2.0, face="lab", sideOK=1, hold="paintBrush", arms="hold", acts=[["@painted", "point", {"n": 3}]], expr="excited")], [[.2, 1.4, 6.6], [.25, 1.4, 6.4]], [[4.5, 1.3, -8], [4.5, 1.3, -8]], 44)
J("@N08.2", "capes", [LB(11.3, None, -10, 11, scars=1, jolly=1, mouth=K([0, .05], [.5, .4]), spout=K([0, 0], [.3, 1])), LU(x=1.6, z=1.0, hold="paintBrush", arms="hold", acts=[["@head", "cheer"]], expr="laugh")],
  [[.6, 1.8, 8.5], [.65, 1.8, 8.2]], [[5.0, 1.4, -8], [5.0, 1.4, -8]], 46, o={"establish": 1})
FACE("@N08.3", "capes", [LU(acts=[["@promising", "point"], ["@rematch", "flex"]], expr="excited")], 0, 0, 0, LH, dy=-.05,
     o={"words": [[WT("N08", "rematch", -.05), "REMATCH!", 540, 540, 150, GOLD, -.08, "stamp"]]})
J("@N08.4", "redline", [LB(1.6, None, -6, 7.5, scars=1, jolly=1, mouth=K([0, .05], [1.0, .3]), spout=K([0, 0], [.9, 0], [1.3, 1]), squash=0)], [[3.2, 2.6, 6.5], [3.1, 2.6, 6.1]], [[-.2, 2.6, -6], [-.2, 2.6, -6]], 46,
  o={"words": [[WT("N08", "stopped", -.05), "STOPPED.", 540, 440, 130, WHITE, -.05, "stamp"]]})

# ===== N09 and Brook joined that same crew, so the ship sailing back to Laboon is carrying the man who made him that promise
FULL("N09", "sunnydeck", [BR(x=.6, z=-.4, hold="violin", arms="hold", acts=[["@brook", "enter", {"from": "R", "d": 2.0}], ["@joined", "laugh", {"len": .8}]]), LU(c="luffy@tb", x=-.6, z=.5, acts=[["@joined", "cheer"]], expr="laugh")],
     0, 0, 0, BH, dy=-.3, fov=46)
FULL("@N09.1", "sunnydeck", [LU(c="luffy@tb", x=-.65, z=.5, acts=[["@same", "cheer"]], expr="laugh"), A("zoro@tb", -.2, -.5, 1.8, k="zoro", acts=[["@crew", "nod"]], expr="smug"),
                              A("sanji@tb", .4, -.4, 1.8, k="sanji", acts=[["@crew", "point"]], expr="smile"), BR(x=.85, z=-.9, hold="violin", arms="hold", acts=[["@same", "laugh", {"len": 1.0}]], expr="laugh")],
      .1, 0, -.3, 1.8, dy=-.1, fov=52, o={"words": [[WT("N09", "same", -.05), "SAME CREW", 540, 330, 110, GOLD, -.05, "stamp"]]})
J("@N09.2", "seasunny", [], [[12, 4, 16], [11.6, 4, 15.4]], [[0, 3.5, -6], [0, 3.5, -6]], 46)
J("@N09.3", "capes", [LB(12.0, None, -12, 12, scars=1, jolly=1, mouth=K([0, .05], [.8, .35]), spout=K([0, 0], [.4, .9]))], [[7.0, 1.6, 8], [6.9, 1.6, 7.6]], [[7.5, 1.6, -12], [7.5, 1.6, -12]], 44,
  o={"words": [[WT("N09", "laboon", -.05), "BACK TO LABOON", 540, 330, 96, BLUE, -.04, "stamp"]]})
FACE("@N09.4", "sunnydeck", [BR(hold="violin", arms="hold", acts=[["@carrying", "showoff", {"len": .9}], ["@man", "glint", {"at": "head"}]], expr="smile")], 0, 0, 0, BH, dy=-.1, ly=.12)
J("@N09.5", "capes", [YBK(x=3.0, z=.2, arms="wave", acts=[["@made", "nod", {"n": 2}], ["@promise", "cheer"]], expr="smile"), LB(7.0, None, -3.0, 3.6, baby=1, mouth=K([0, .2], [.4, .6], [.8, .3]), k="lb2")],
  [[2.4, 1.8, 7.6], [2.5, 1.8, 7.3]], [[4.4, 1.3, -1.5], [4.4, 1.3, -1.5]], 44, o={"words": [[WT("N09", "promise", -.05), "THAT PROMISE", 540, 330, 110, GOLD, -.05, "stamp"]]})

# ===== N10 / N11 the callback: Laboon waited fifty years for one crew to come back; now one ship is bringing both promises home
J("N10", "capes", [CR(x=2.3, z=1.0, acts=[["@waited", "look", {"yaw": .8, "len": 1.2}], ["@years", "nod"]], expr="sad"), LB(11.3, None, -10, 11, scars=1, jolly=1, mouth=.05, cry=.6)],
  [[1.4, 1.5, 5.6], [1.45, 1.5, 5.4]], [[5.0, 1.4, -8], [5.0, 1.4, -8]], 44, o={"words": [[WT("N10", "fifty", -.05), "50 YEARS", 540, 330, 130, GOLD, -.06, "stamp"]]})
WAIST("@N10.1", "rumbardeck", [YO(x=-.35, z=.2, arms="wave", acts=[["@one", "cheer"], ["@back", "cheer"]], expr="happy"), YBK(x=.6, z=-.5, arms="wave", acts=[["@crew", "laugh", {"len": .9}]], expr="happy")] + CREW(a1={"acts": [["@come", "cheer"]], "expr": "happy"}),
      .15, 0, -.2, YH, dy=-.2, fov=50)
J("N11", "seasunny", [], [[-10, 3.5, 12], [-9.7, 3.5, 11.6]], [[0, 3.5, -6], [0, 3.5, -6]], 44, o={"words": [[WT("N11", "one", -.05), "ONE SHIP", 540, 330, 130, GOLD, -.06, "stamp"]]})
WAIST("@N11.2", "sunnydeck", [LU(c="luffy@tb", x=-.55, z=.4, acts=[["@both", "cheer"], ["@home", "point"]], expr="laugh"), BR(x=.6, z=-.3, hold="violin", arms="hold", acts=[["@promises", "laugh", {"len": 1.0}]], expr="laugh")],
      0, 0, 0, BH, dy=-.4, fov=44, o={"words": [[WT("N11", "both", -.05), "BOTH PROMISES", 540, 330, 110, GOLD, -.05, "stamp"]]})

# ===== N12 outro card: Brook on the rock, Laboon behind with the Jolly Roger
J("N12", "capes", [BR(x=2.0, z=1.0, hold="violin", arms="hold", acts=[[0.1, "nod", {"n": 2}], ["@anime", "glint", {"at": "head"}]], expr="smile"), LB(11.3, None, -10, 11, scars=1, jolly=1, mouth=.3, spout=.8)],
  [[1.0, 2.0, 7.8], [1.05, 2.0, 7.5]], [[5.0, 2.4, -8], [5.0, 2.4, -8]], 46,
  o={"words": [[.1, "50 YEARS", 540, 300, 110, WHITE, -.03, "stamp"], [.45, "FOR A PROMISE?!", 540, 420, 96, GOLD, -.06, "stamp"]]})

CAPN = {"N01": 6, "N02": 4, "N03": 6, "N04": 5, "N05": 5, "N06": 5, "N07": 5, "N08": 6, "N09": 6, "N10": 3, "N11": 3, "N12": 2}
for d in S:
    if "atc" in d and "+" not in d["atc"]:
        n = int(d["atc"].split(".")[1]); assert n < CAPN[d["at"]], d["atc"]
lines = [f"N{i:02d}" for i in range(1, 13)]
ep = {"lead": 0.05, "tail": 1.4, "start": 0.2, "loop": True, "title": {"text": "50 YEARS FOR A PROMISE?!", "sub": "WHY LABOON HITS THE RED LINE", "until": "N01"},
      "gaps": dict({l: 0.12 for l in lines}, N01=.2, N04=.15, N05=.2, N09=.15, N10=.3, N11=.15), "shots": S}
json.dump(ep, open(ROOT + "/episodes/op07-laboon.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
