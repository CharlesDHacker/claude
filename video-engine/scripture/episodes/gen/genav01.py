# AV01 "Vikings never wore horns?!": Zib's Time Tours 1. Rivet rolls in wearing home-made cardboard horns; Zib (the expert) corrects him
# and takes him through time: a Viking village at dusk (plain iron caps; horns are handles in a fight), the museum with the one nearly
# complete Viking helmet (Norway, found 1943), an 1820s painter's studio, the 1876 opera stage where the costume designer added horns and
# wings, the audiences and the copies, the Bronze Age ceremony with real horned helmets 2,000 years earlier, the Vikings laughing at
# Rivet, and the callback: Rivet keeps the horns and lands on the 1876 stage.
# Transitions vary (rule 8b): portal into the green vortex, a reveal out of the museum helmet, an ink swipe into the studio, a portal into
# the painting, a spin to the Bronze Age, a smoke swipe back to the Vikings, a whip to the stage.
# Run: python3 episodes/gen/genav01.py && python3 tools/timeline.py episodes/av01-vikings.lines.json episodes/av01-vikings.shots.json audio/av01/lines build/av01.timed.json build/av01.voice.wav
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from shotkit import *
NIGHT.update({"shipDeck", "museum", "bronzeBog", "operaStage"})
AY = -.6   # the audience floor on operaStage (the stage top is y = 0)
def ZIB(x, z, poses=None, ek=None, ak=None, look=(1, 0), h=1.1, y=0, **k):
    d = {"type": "mio", "toon": "zib", "who": "zib", "k": k.pop("k", "zib"), "p": [x, y, z], "h": h, "snap": 1, "look": list(look), "poses": poses or [[0, "down"]], "ek": ek or [[0, "serious"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
def RIVET(x, z, ek=None, ak=None, look=(-1, 0), h=1.65, y=0, horns=1, **k):
    d = {"type": "draw", "fn": "avDroid", "tall": 1, "who": "rivet", "k": k.pop("k", "rivet"), "p": [x, y, z], "h": h, "look": list(look), "ek": ek or [[0, "neutral"]], "poses": [[0, "down"]], "horns": horns}
    if ak: d["ak"] = ak
    d.update(k); return d
def HOLO(a, kind=1, ph=0): a = dict(a); a["holo"] = kind; a["ph"] = ph; return a
def RAIDER(x, z, **k): return C("raider", x, z, 1.95, k=k.pop("k", "rd"), **k)
def MAID(x, z, **k): return C("shieldMaiden", x, z, 1.9, k=k.pop("k", "sm"), **k)
def JARL(x, z, **k): return C("oldJarl", x, z, 1.75, k=k.pop("k", "jl"), **k)
def TENOR(x, z, **k): return C("tenor", x, z, 2.0, k=k.pop("k", "tn"), **k)
def SOPR(x, z, **k): return C("soprano", x, z, 1.9, k=k.pop("k", "sp"), **k)
PY = .32   # hologram pedestal top on shipDeck

# ---------------- cold open: Rivet rolls in with home-made horns (title over it)
J("L01", "shipDeck", [RIVET(A(1.7, .15, 0, 1.0, "o"), 1.6, [[0, "happy"], ["@L01.2", "laugh"]], [[0, "bounce", .5], ["@L01.1", "hop", .4], ["@L01.2", "jump", .55]], look=(-.6, 0), walk=1),
      ZIB(-.6, 1.3, [[0, "down"], [1.2, "cross"]], [[0, "neutral"], [1.0, "serious"]], look=(1, 0))],
  [[.3, 1.0, 5.4], [.1, .95, 4.8]], [[0, .85, 1.4], [0, .85, 1.4]], 42, music="hush", sfx=[["boing", .2], ["pop", "@L01.2"]], o={"dof": .2, "hits": [["@L01.2", [.15, 2.25, 1.7], .5, "#fff4c8", "soft"]]}, fit=False)
J("@L01.2", "shipDeck", [RIVET(0, 1.6, [[0, "laugh"]], [[0, "jump", .5], [.7, "spin", .6]], look=(0, 0), k="rv2")],
  [[0, 1.6, 3.4], [0, 1.65, 3.0]], [[0, 1.55, 1.6], [0, 1.6, 1.6]], 40, sfx=[["sparkle", .1]], o={"hits": [[.2, [-.5, 2.3, 1.7], .5, "#fff4c8", "soft"], [.3, [.5, 2.3, 1.7], .5, "#fff4c8", "soft"]]}, fit=False)
# Zib: "Correction."
J("L02", "shipDeck", [ZIB(0, 1.6, [[0, "cross"], ["@L02.1", "point"]], [[0, "serious"], ["@L02.1", "serious"]], [["@L02.1", "lean", .8, {"a": .1}]], look=(.3, 0))],
  [[.2, 1.0, 3.9], [.15, 1.0, 3.5]], [[0, .85, 1.6], [0, .85, 1.6]], 38, tr="flash", sfx=[["tick", .05]], o={"dof": .25}, fit=False)
J("@L02.2", "shipDeck", [HOLO(D("av01Helmet", 0, PY, -2.0, 1.5, horns=1, k="hh"), 1, .4), D("av01X", 0, PY + .05, -1.9, 1.5, prog=K([0, 0], [.35, 0], [.75, 1], e="o"), k="x"),
      ZIB(-1.0, -.6, [[0, "point"]], [[0, "serious"]], look=(1, -.5), k="zib2"), RIVET(1.0, -.4, [[0, "wide"]], [[.5, "shiver", 1.0]], look=(-1, -.5), k="rv3")],
  [[0, 1.3, 3.2], [0, 1.25, 2.7]], [[0, .9, -1.6], [0, .9, -1.6]], 42, sfx=[["chime", .05], ["smash", .4]], o={"label": "NEVER", "labelAt": .45}, fit=False)
# Rivet: "WHAT?! every cartoon, every movie, every sports team"
J("L03", "shipDeck", [RIVET(0, 1.6, [[0, "shock"]], [[0, "jump", .5], [.6, "shiver", .8]], look=(0, 0), k="rv4")],
  [[0, 1.2, 3.6], [0, 1.2, 3.2]], [[0, 1.0, 1.6], [0, 1.0, 1.6]], 40, hand=.06, tr="spin", sfx=[["sting", 0]], fit=False)
J("@L03.1", "shipDeck", [HOLO(D("av01Media", -.1, PY, -2.0, 1.6, kind="tv", pop=K([0, 0], [.35, 1], e="o"), k="m1"), 1, .2), RIVET(1.0, -.9, [[0, "wide"]], [[0, "bounce", .6]], look=(-1, -.4), k="rv5")],
  [[.3, 1.1, 1.4], [.1, 1.1, 1.0]], [[0, .85, -2.0], [0, .85, -2.0]], 40, sfx=[["pop", .05]], fit=False)
J("@L03.2", "shipDeck", [HOLO(D("av01Media", 1.8, PY, -3.4, 1.7, kind="poster", pop=K([0, 0], [.35, 1], e="o"), k="m2"), 1, .5)],
  [[1.6, 1.3, -.8], [1.7, 1.3, -1.2]], [[1.8, 1.05, -3.4], [1.8, 1.05, -3.4]], 40, sfx=[["pop", .05]], fit=False)
J("@L03.3", "shipDeck", [HOLO(D("av01Media", -1.8, PY, -3.4, 1.7, kind="pennant", pop=K([0, 0], [.35, 1], e="o"), k="m3"), 1, .8), RIVET(-.7, -1.6, [[0, "happy"]], [[0, "bounce", .5], [.6, "hop", .4]], look=(-1, -.3), k="rv6")],
  [[-1.4, 1.3, .2], [-1.5, 1.3, -.2]], [[-1.6, 1.0, -3.0], [-1.6, 1.0, -3.0]], 40, sfx=[["pop", .05]], fit=False)

# ---------------- Zib opens the green vortex -> the Viking village
J("L04", "shipDeck", [D("avVortex", 0, -.3, -1.4, 3.0, tall=1, open=K([0, 0], [.7, 1], e="o"), k="vx"),
      ZIB(-.5, 1.4, [[0, "point"]], [[0, "serious"]], look=(1, -.3)), RIVET(.6, 1.3, [[0, "wide"]], [[.3, "bounce", .8]], look=(-1, -.3), k="rv7")],
  [[0, 1.2, 5.6], [0, 1.3, 4.8]], [[0, 1.2, .2], [0, 1.4, .2]], 46, sfx=[["whoosh", .05], ["riser", .1]], o={"bloom": .45}, fit=False)
J("@L04.1", "fjord", [RAIDER(.1, 1.2, expr="serious", acts=[[0, "look"], ["@caps", "point"]], hold=None), RIVET(.75, 2.4, [[0, "wide"]], [[0, "bounce", .6]], look=(-1, -.2), h=1.2, k="rv8")],
  [[0, 1.6, 4.8], [0, 1.7, 4.1]], [[0, 1.6, 1.2], [0, 1.75, 1.2]], 42, tr="portal", portal={"on": "vx", "hy": .36, "r": 120, "shape": "goo", "dur": .85, "rim": "#8aff3a", "swirl": "#4ad82a", "goo": 1},
  music="viking", sfx=[["drum", .3]], o={"label": "PLAIN IRON CAPS", "labelAt": .3, "dof": .2}, fit=False)
J("@L04.2", "fjord", [RAIDER(-.75, .6, expr="fierce", acts=[[0, "stomp"], [.6, "punch"]], face="hr"), C("hornedRaider", .75, .4, 1.9, k="hr", expr="angry", acts=[[.1, "flex"], [.7, "hit"]], face="rd")],
  [[0, 1.4, 4.6], [0, 1.35, 4.0]], [[0, 1.2, .5], [0, 1.2, .5]], 42, hand=.04, sfx=[["bonk_metal", .6]], o={"hits": [[.65, [.5, 1.6, .5], 1.0, "#ffd8a0"]], "label": "IN A SWORD FIGHT", "labelAt": 0, "establish": 1})
J("@L04.3", "fjord", [RAIDER(-.55, .6, expr="smug", acts=[[0, "grab"], [.6, "grab"]], face="hr", hold=None), C("hornedRaider", .45, .5, 1.9, k="hr", expr="pain", acts=[[.15, "stagger"], [.8, "stagger"]], face="rd")],
  [[.2, 1.75, 3.2], [.1, 1.8, 2.8]], [[.1, 1.75, .5], [.1, 1.8, .5]], 40, hand=.05, sfx=[["boing", .2], ["punch_swish", .7]], o={"impact": {"text": "HANDLES!", "at": .35, "s": 1.1, "y": 480, "col": "#ffd84a", "d": 1.4}})

# ---------------- reveal out of the museum helmet: the one nearly complete Viking helmet
J("L05", "museum", [D("av01Helmet", 0, 1.03, -.6, .95, k="helm"), ZIB(-.62, .9, [[0, "point"]], [[0, "serious"]], look=(1, -.4)), RIVET(.68, 1.0, [[0, "wide"]], [[.2, "lean", 1.0]], look=(-1, -.4), k="rv9")],
  [[0, 1.2, 4.4], [0, 1.2, 3.8]], [[0, 1.1, -.6], [0, 1.15, -.6]], 42, tr="reveal", reveal={"on": "helm", "hy": .22, "r": 80, "shape": "circle", "dur": .8}, music="hush", sfx=[["chime", .2]], o={"dof": .15}, fit=False)
J("@L05.1", "museum", [D("av01Helmet", 0, 1.03, -.6, .95, k="helm")],
  [[.3, 1.35, .9], [.15, 1.3, .6]], [[0, 1.25, -.6], [0, 1.25, -.6]], 38, sfx=[["shine", .05]], o={"impact": {"text": "ONLY 1", "at": .1, "s": 1.2, "y": 520, "col": "#fff0c0", "d": 1.4}}, fit=False)
J("@L05.3", "museum", [C("archaeologist", -.75, -.1, 1.8, k="ar", expr="happy", acts=[[0, "present"], [.5, "point"]], face=[0, -.6]), D("av01Helmet", .05, 1.03, -.6, .95, k="helm")],
  [[-.55, 1.4, 3.4], [-.4, 1.35, 3.0]], [[-.35, 1.2, -.4], [-.3, 1.2, -.45]], 42, sfx=[["tick", .1]], o={"label": "NORWAY, 1943", "labelAt": 0}, fit=False)
J("@L05.3+0.95", "museum", [D("av01Helmet", -.15, 1.03, -.6, .95, k="helm"), RIVET(.62, .3, [[0, "wide"], ["@L05.4", "sad"]], [[0, "lean", .9], ["@L05.4", "shiver", .5]], look=(-1, -.2), droop=K([0, 0], [1.2, 0], [1.9, .8], e="o"), k="rv10")],
  [[.35, 1.45, 2.6], [.3, 1.4, 2.2]], [[.2, 1.2, -.3], [.2, 1.2, -.3]], 40, sfx=[["balloon_deflate", "@L05.4"]],
  o={"impact": {"text": "NO HORNS", "at": "@L05.4", "s": 1.1, "y": 520, "col": "#ff5a5a", "d": 1.0}}, fit=False)
# Rivet: "Then who gave them horns?"
J("L06", "museum", [RIVET(0, .9, [[0, "worry"]], [[0, "lean", .8], [1.0, "shiver", .5]], look=(0, 0), droop=.5, k="rv11"), ZIB(-1.0, .3, [[0, "cross"]], [[0, "serious"]], look=(1, 0), k="zib4")],
  [[.2, 1.1, 3.6], [.1, 1.1, 3.2]], [[0, .9, .8], [0, .9, .8]], 40, sfx=[["tick", .1]], fit=False)

# ---------------- an ink swipe into the 1820s studio: the painters
J("L07", "atelier", [C("painter", .75, -.4, 1.75, k="pt", expr="happy", acts=[[0, "present"], [1.4, "point"], [2.2, "flex"]], face=[-.4, -.6]), D("av01Canvas", -.45, 0, -.8, 2.2, kind="viking", paint=K([0, .1], [2.4, 1], e="lin"), k="cv"),
      RIVET(1.05, 2.2, [[0, "wide"]], [[.6, "bounce", .6]], look=(-1, -.3), h=1.3, k="rv12")],
  [[0, 1.5, 5.6], [0, 1.45, 5.0]], [[0, 1.2, -.4], [0, 1.2, -.4]], 44, tr="swipe", swipe={"kind": "ink", "dir": 1}, music="koto", sfx=[["swish", .2]], o={"label": "1800s PAINTERS", "labelAt": .2, "establish": 1}, fit=False)
J("@L07.1", "atelier", [D("av01Canvas", -.45, 0, -.8, 2.2, kind="viking", k="cv"), C("painter", .65, -.3, 1.75, k="pt", expr="smug", acts=[[0, "showoff"]], face=[-.4, -.6])],
  [[-.3, 1.4, 1.6], [-.4, 1.35, 1.3]], [[-.45, 1.25, -.8], [-.45, 1.25, -.8]], 40, sfx=[["shine", .1]], fit=False)
# portal INTO the painting -> the 1876 opera stage
J("@L07.2", "operaStage", [TENOR(0, .2, expr="grin", acts=[[0, "flex"], [.9, "showoff"]])],
  [[0, 1.3, 5.2], [0, 1.3, 4.6]], [[0, 1.3, .2], [0, 1.35, .2]], 42, tr="portal", portal={"on": "cv", "hy": .56, "r": 90, "shape": "rect", "aspect": 1.2, "dur": .8, "rim": "#f2c86a"},
  music="opera", sfx=[["braam", .2]], o={"label": "AN OPERA", "labelAt": .1, "bloom": .32})
J("@L07.3", "operaStage", [TENOR(-.7, .2, expr="grin", acts=[[0, "cheer"], [.6, "flex"]]), SOPR(.75, .1, expr="happy", acts=[[.2, "cheer"]])],
  [[0, 1.6, 5.6], [0, 1.55, 5.0]], [[0, 1.3, .2], [0, 1.3, .2]], 44, o={"label": "MADE IT STICK", "labelAt": 0, "establish": 1})

# ---------------- 1876: the costume designer adds horns and wings
J("L08", "operaStage", [TENOR(-1.2, -.6, expr="happy", acts=[[0, "nod"]]), SOPR(1.2, -.7, expr="happy", acts=[[.3, "bow"]]), C("designer", 0, .6, 1.8, k="ds", expr="smug", acts=[[0, "bow"], [.9, "present"]])],
  [[0, 1.7, 6.2], [0, 1.6, 5.5]], [[0, 1.2, -.2], [0, 1.2, -.2]], 46, sfx=[["tick", .1]], o={"label": "1876", "labelAt": 0, "establish": 1})
J("@L08.1", "operaStage", [C("designer", -.55, .4, 1.8, k="ds", expr="happy", acts=[[0, "present"], [.8, "point"]], face=[.4, .3]), D("av01Canvas", .55, 0, .3, 1.7, kind="sketch", k="sk")],
  [[0, 1.4, 3.8], [0, 1.4, 3.4]], [[0, 1.2, .3], [0, 1.2, .3]], 40, o={"label": "THE COSTUME DESIGNER", "labelAt": 0, "dof": .2})
J("@L08.2", "operaStage", [TENOR(-.5, .2, expr="grin", acts=[[0, "flex"]], k="tn2"), SOPR(.55, .2, expr="happy", acts=[[.2, "showoff"]], k="sp2")],
  [[0, 2.2, 2.7], [0, 2.25, 2.4]], [[0, 2.0, .2], [0, 2.05, .2]], 40, sfx=[["shine", .05], ["shine", .35]], o={"hits": [[.05, [-.5, 2.5, .3], .5, "#fff4c8", "soft"], [.35, [.55, 2.4, .3], .5, "#fff4c8", "soft"]], "label": "HORNS + WINGS", "labelAt": 0})
J("@L08.3", "operaStage", [TENOR(-.6, .2, expr="grin", acts=[[0, "cheer"]], k="tn2"), SOPR(.6, .1, expr="happy", acts=[[.1, "cheer"]], k="sp2")],
  [[-.4, 1.2, 4.6], [.4, 1.2, 4.4]], [[0, 1.3, .2], [0, 1.3, .2]], 44, sfx=[["shine", .1]])
J("@L08.4", "operaStage", [TENOR(-.55, .2, expr="laugh", acts=[[0, "laugh", {"n": 2}]], k="tn3"), SOPR(.6, .1, expr="laugh", acts=[[.2, "flex"], [.9, "cheer"]], k="sp3")],
  [[0, .7, 3.6], [0, .6, 3.2]], [[0, 1.5, .2], [0, 1.6, .2]], 44, hand=.04, sfx=[["braam", .05]], o={"label": "WILD ON STAGE", "labelAt": .1, "bloom": .4})

# ---------------- the audiences loved it, then the copies
J("L09", "operaStage", [C("gent", -1.1, 4.6, 1.8, y=AY, k="g1", expr="happy", acts=[[0, "cheer"], [.9, "cheer"]], face=[0, 0]), C("lady", -.37, 4.6, 1.7, y=AY, k="l1", expr="laugh", acts=[[.2, "cheer"], [1.1, "laugh"]], face=[0, 0]),
      C("lady2", .37, 4.6, 1.6, y=AY, k="l2", expr="happy", acts=[[.1, "laugh"], [.9, "cheer"]], face=[0, 0]), C("gent", 1.1, 4.6, 1.85, y=AY, k="g2", expr="laugh", acts=[[.3, "cheer", {"n": 2}]], face=[0, 0], bandCol="#2a2a6a"),
      ZIB(-.3, 5.7, [[0, "cross"]], [[0, "serious"]], look=(0, -1), y=AY, k="zib6"), RIVET(.35, 5.7, [[0, "happy"]], [[0, "bounce", .8]], look=(0, -1), y=AY, k="rv13")],
  [[0, 1.4, 1.2], [0, 1.4, 1.7]], [[0, .9, 6], [0, .9, 6]], 46, sfx=[["crowd_far", 0]], o={"label": "AUDIENCES LOVED IT", "labelAt": 0, "establish": 1}, fit=False)
J("@L09.1", "operaStage", [D("av01Media", 0, 0, .3, 1.6, kind="book", pop=K([0, 0], [.3, 1], e="o"), k="bk")],
  [[0, 1.0, 3.0], [0, 1.0, 2.6]], [[0, .6, .3], [0, .6, .3]], 40, sfx=[["pop", .05]], o={"label": "BOOKS", "labelAt": 0}, fit=False)
J("@L09.2", "operaStage", [D("av01Media", .1, 0, .3, 1.5, kind="poster", pop=K([0, 0], [.3, 1], e="o"), k="ps")],
  [[.2, 1.0, 3.2], [.1, 1.0, 2.8]], [[.1, .9, .3], [.1, .9, .3]], 40, sfx=[["pop", .05]], o={"label": "MOVIES", "labelAt": 0}, fit=False)
J("@L09.3", "operaStage", [D("av01Media", 0, 0, .3, 1.6, kind="tv", pop=K([0, 0], [.3, 1], e="o"), k="tv")],
  [[-.2, 1.0, 3.0], [-.1, 1.0, 2.6]], [[0, .75, .3], [0, .75, .3]], 40, sfx=[["pop", .05]], o={"label": "CARTOONS", "labelAt": 0}, fit=False)
J("@L09.4", "operaStage", [RIVET(0, 4.7, [[0, "shock"]], [[0, "jump", .5]], look=(0, 1), y=AY, k="rv14"), C("gent", -1.0, 5.1, 1.8, y=AY, k="g1", expr="shock", acts=[[.1, "doubletake"]], face=[0, 4.7])],
  [[0, .8, 7.6], [0, .75, 7.0]], [[0, .2, 4.7], [0, .2, 4.7]], 40, hand=.05, sfx=[["sting", 0]], o={"label": "...AND YOU", "labelAt": 0}, fit=False)

# ---------------- Rivet: "So the Viking look came from a theater costume?!"
J("L10", "operaStage", [RIVET(.32, 4.7, [[0, "laugh"]], [[0, "laugh", 1.6], [1.6, "bounce", .8]], look=(-1, 0), y=AY, k="rv15"), ZIB(-.42, 4.9, [[0, "cross"]], [[0, "serious"]], look=(1, 0), y=AY, k="zib7")],
  [[0, .7, 7.4], [0, .7, 6.9]], [[0, .25, 4.8], [0, .25, 4.8]], 40, sfx=[["laugh_crowd", .2]], fit=False)

# ---------------- a spin back 2,000 years earlier: the Bronze Age ceremony
J("L11", "bronzeBog", [C("bronzePriest", -1.3, -2.4, 1.9, k="bp", expr="serious", acts=[[0, "bow"], [1.2, "cheer"]], face=[0, -5.2]), C("lurPlayer", 1.4, -2.6, 1.85, k="lp", expr="serious", acts=[[.2, "flex"], [1.4, "nod"]], face=[0, -5.2]), D("av01Lur", 1.55, 1.4, -2.55, 1.3, blow=1, k="lur"),
      C("bronzePriestess", .05, -3.1, 1.8, k="bs", expr="serious", acts=[[.4, "present"], [1.6, "bow"]])],
  [[0, 1.6, 4.6], [0, 1.7, 3.8]], [[0, 1.5, -3], [0, 1.6, -3]], 46, tr="spin", music="ritual", sfx=[["whoosh", 0], ["braam", .4]], o={"label": "REAL HORNED HELMETS", "labelAt": .2, "establish": 1})
J("@L11.2", "bronzeBog", [C("bronzePriest", -.1, -2.4, 1.9, k="bp", expr="serious", acts=[[0, "look"], [.7, "nod"]])],
  [[0, 1.9, .5], [0, 2.0, .2]], [[0, 1.75, -2.4], [0, 1.85, -2.4]], 40, sfx=[["drum", .1]], o={"impact": {"text": "~900 BC", "at": .1, "s": 1.15, "y": 500, "col": "#ffd27a", "d": 1.6}, "dof": .2})
J("@L11.3", "bronzeBog", [C("bronzePriestess", .4, -2.4, 1.8, k="bs", expr="serious", acts=[[0, "bow"]]), C("bronzePriest", -.6, -2.6, 1.9, k="bp", expr="serious", acts=[[.3, "cheer"]])],
  [[0, 1.4, 2.6], [0, 1.5, 2.1]], [[0, 1.5, -2.5], [0, 1.55, -2.5]], 42, o={"impact": {"text": "2,000 YEARS BEFORE", "at": 0, "s": 1.0, "y": 500, "col": "#fff0c0", "d": 1.6}})
J("@L11.4", "bronzeBog", [C("lurPlayer", .2, -2.6, 1.85, k="lp", expr="serious", acts=[[0, "nod"], [.8, "nod"]]), D("av01Lur", .33, 1.4, -2.55, 1.3, blow=1, k="lur")],
  [[.6, 1.5, 1.6], [.5, 1.5, 1.2]], [[.4, 1.9, -2.6], [.4, 2.0, -2.6]], 42, sfx=[["braam", .05]], o={"label": "FOR CEREMONIES", "labelAt": 0, "bloom": .4})
# Rivet whispers from behind a standing stone
J("L12", "bronzeBog", [RIVET(.25, .6, [[0, "wide"]], [[0, "lean", 1.0], [1.4, "shiver", .6]], look=(-1, -.4), k="rv16"), ZIB(-.45, .4, [[0, "down"]], [[0, "serious"]], look=(1, -.4), k="zib8")],
  [[.4, 1.0, 3.6], [.3, 1.0, 3.2]], [[0, .9, .5], [0, .9, .5]], 40, sfx=[["tick", .1]], o={"dof": .25}, fit=False)
J("L13", "bronzeBog", [ZIB(0, .5, [[0, "raise"], [.8, "down"]], [[0, "smug"]], [[.2, "lean", .6, {"a": .08}]], look=(.4, 0), k="zib9")],
  [[0, 1.0, 3.0], [0, 1.0, 2.7]], [[0, .9, .5], [0, .9, .5]], 38, o={"impact": {"text": "BY A LOT", "at": .1, "s": 1.0, "y": 520, "col": "#ffd27a", "d": 1.0}}, fit=False)

# ---------------- a smoke swipe back to the Vikings: they would have laughed at Rivet
J("@L13.1", "fjord", [RAIDER(-.95, -.2, expr="laugh", acts=[[0, "laugh", {"n": 2}], [.9, "point"]], face=[.9, 1.6], hold=None), MAID(.0, -.6, expr="laugh", acts=[[.1, "laugh", {"n": 2}]], face=[.9, 1.6], hold=None),
      JARL(-1.5, -.9, expr="laugh", acts=[[.3, "laugh", {"n": 2}]], face=[.9, 1.6]), RIVET(1.0, 1.6, [[0, "shock"]], [[.2, "shiver", .9]], look=(-1, -.4), k="rv17")],
  [[.6, 1.5, 5.8], [.5, 1.45, 5.2]], [[-.2, 1.2, .2], [-.2, 1.2, .2]], 44, tr="swipe", swipe={"kind": "smoke", "dir": -1}, music="viking", sfx=[["laugh_crowd", .1]], fit=False)
J("L14", "fjord", [RIVET(0, 1.6, [[0, "sad"]], [[0, "lean", 1.2]], look=(0, 0), droop=K([0, .2], [1.0, 1.0], e="o"), k="rv18")],
  [[0, 1.0, 4.0], [0, 1.0, 3.6]], [[0, .9, 1.6], [0, .9, 1.6]], 40, sfx=[["balloon_deflate", .2]], music="hush", fit=False)
J("L15", "fjord", [ZIB(-.42, 1.6, [[0, "raise"], ["@L15.1", "point"]], [[0, "serious"], ["@L15.1", "smug"]], look=(1, 0), k="zib10"), RIVET(.45, 1.6, [[0, "sad"], [.8, "wide"]], [[.7, "hop", .4]], look=(-1, 0), droop=K([0, 1.0], [.8, 0], e="o"), k="rv19")],
  [[0, 1.0, 4.6], [0, 1.0, 4.2]], [[0, .9, 1.6], [0, .9, 1.6]], 40, fit=False)
# whip to the 1876 stage: Rivet takes a bow between the opera singers
J("@L15.2", "operaStage", [RIVET(0, .5, [[0, "happy"]], [[0, "jump", .5], [.7, "spin", .6]], look=(0, 0), k="rv20"), TENOR(-.85, .1, expr="laugh", acts=[[0, "cheer"], [.9, "laugh"]], k="tn4"), SOPR(.85, .0, expr="happy", acts=[[.2, "cheer"]], k="sp4")],
  [[0, 1.3, 5.0], [0, 1.25, 4.5]], [[0, 1.1, .3], [0, 1.15, .3]], 44, tr="whip", music="opera", sfx=[["braam", .3]], o={"bloom": .4}, fit=False)
J("@L15.3", "operaStage", [RIVET(.05, .5, [[0, "laugh"]], [[0, "bounce", .8], [1.0, "hop", .5], [1.8, "bounce", .8]], look=(0, 0), k="rv21"), TENOR(-.75, .2, expr="laugh", acts=[[0, "laugh", {"n": 2}], [1.4, "cheer"]], k="tn5"), SOPR(.8, .1, expr="happy", acts=[[.3, "bow"], [1.3, "cheer"]], k="sp5")],
  [[-.6, 1.0, 3.4], [.5, 1.05, 3.3]], [[0, 1.1, .3], [0, 1.15, .3]], 42, sfx=[["shine", .1]], o={"impact": {"text": "OPERA SINGER, 1876", "at": .1, "s": 1.0, "y": 500, "col": "#ffd84a", "d": 2.2}, "bloom": .4}, fit=False)

save("episodes/av01-vikings.shots.json", title={"text": "VIKINGS NEVER", "sub": "WORE HORNS?!", "until": "L02"},
     gaps={"L02": .05, "L04": .3, "L05": .3, "L07": .3, "L11": .3, "L13": .05, "L14": .2, "L15": .15}, tail=1.6)
