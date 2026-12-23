# AV00 "The Observer": the hand-off from Kon & Mio to the new series. Kon starts explaining at a shrine, a UFO rips across the sky,
# a green portal swallows the screen, and we are in Zib's ship: the stern alien walks past holograms of Earth's storytellers (our own
# cast as clear holograms; other storytellers only as generic glowing silhouettes), decides to go and see the past himself, and
# wakes Rivet, the little blue droid. A green time portal opens behind them.
# Run: python3 episodes/gen/genav00.py && python3 tools/timeline.py episodes/av00-observer.lines.json episodes/av00-observer.shots.json audio/av00/lines build/av00.timed.json build/av00.voice.wav
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from shotkit import *
NIGHT.update({"shipDeck"})
PY = .32   # hologram pedestal top
def ZIB(x, z, poses=None, ek=None, ak=None, look=(1, 0), h=1.1, **k):
    d = {"type": "mio", "toon": "zib", "who": "zib", "k": k.pop("k", "zib"), "p": [x, 0, z], "h": h, "snap": 1, "look": list(look), "poses": poses or [[0, "down"]], "ek": ek or [[0, "neutral"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
def RIVET(x, z, ek=None, ak=None, look=(-1, 0), h=1.65, **k):
    d = {"type": "draw", "fn": "avDroid", "tall": 1, "who": "rivet", "k": k.pop("k", "rivet"), "p": [x, 0, z], "h": h, "look": list(look), "ek": ek or [[0, "neutral"]], "poses": [[0, "down"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
def HOLO(a, kind=1, ph=0): a = dict(a); a["holo"] = kind; a["ph"] = ph; return a
def MIOH(x, z, **k):
    a = MIO(x, z, [[0, "point"]], [[0, "smile"]], look=(1, 0), h=.8, k="hm"); a["p"][1] = PY; return HOLO(a, 1, .3)
def KONH(x, z, **k):
    a = KON(x, z, [[0, "calm"]], look=(-1, -.2), h=.52, k="hk"); a["p"][1] = PY; return HOLO(a, 1, 1.1)
ACTS = ["point", "present", "nod", "shrug", "cheer", "think", "point", "laugh"]   # holograms replay a recorded gesture on a loop
def SIL(c, x, z, h, ph=0, **k): return HOLO(C(c, x, z, h, y=PY, k=k.pop("k", c), acts=[[.15 * ph % 1, ACTS[ph % len(ACTS)], {"n": 4}]], **k), "sil", ph)
# the hologram gallery (pedestals of the shipDeck set)
GAL = [MIOH(-.28, -2.0), KONH(.32, -2.0),
       SIL("silBoy", -2.05, -3.4, .9, 1), SIL("silSiren", -1.55, -3.4, 1.05, 2),
       SIL("silKid", 1.55, -3.4, .9, 3), HOLO(D("avRaven", 2.05, PY + .55, -3.4, .7, k="rv"), "sil", 4),
       SIL("silGirl", -3.85, -2.6, .9, 5), SIL("silJackal", -3.3, -2.6, 1.3, 6),
       SIL("silPonytail", 3.35, -2.6, .85, 7), SIL("silGranny", 3.85, -2.6, 1.1, 8),
       HOLO(C("kappa", -2.6, .4, .9, y=PY, k="hkp", expr="smug", acts=[[.2, "bow", {"n": 4}]]), 1, 9), HOLO(C("momotaro", 2.45, .4, 1.15, y=PY, k="hmo", expr="determined", acts=[[.1, "flex", {"n": 4}]]), 1, 10), HOLO(D("jp22Dog", 2.95, PY, .45, .6, k="hdg"), 1, 11)]
def gal(*keys): return [a for a in GAL if a["k"] in keys] if keys else GAL

# ---------------- Kon & Mio at the shrine; Kon starts explaining
J("L01", "ropeShrine", [KON(.32, 2.6, [[0, "smug"]], [[0, "paw", 1.6], [2.2, "wag", 1.4]], look=(-1, -.2), flip=True), MIO(-.45, 2.4, [[0, "chin"], [2.0, "down"]], [[0, "neutral"], [2.4, "smile"]], look=(.6, -.1))],
  [[.2, .9, 6.6], [.1, .85, 6.0]], [[0, .75, 2.5], [0, .75, 2.5]], 40, music="koto", o={"dof": .2})
# the UFO rips across the sky
J("@L01.2", "ropeShrine", [D("avUFO", A(-9, 9, 0, 1.1, "lin"), K([0, 8.4], [1.1, 7.4]), -10, 5.8, streak=1, k="ufo"),
      KON(.32, 2.6, [[0, "wide"]], [[.2, "shrink", 1.0]], look=(0, -1), flip=True), MIO(-.45, 2.4, [[0, "cover"]], [[0, "shock"]], [[.2, "jump", .5]], look=(0, -1))],
  [[0, .3, 6.4], [0, .3, 6.0]], [[0, 5.6, -8], [0, 6.0, -9]], 64, hand=.05, tr="flash", sfx=[["whoosh", .1], ["boom", .45]], o={"hits": [[.5, [1, 7.8, -10], .9, "#a8ffb8", "soft"]]}, fit=False)
J("L02", "ropeShrine", [MIO(-.3, 2.6, [[0, "point"]], [[0, "shock"]], [[0, "jump", .55]], look=(0, -1)), KON(.4, 2.8, [[0, "wide"]], [[0, "shiver", 1.4]], look=(0, -1), flip=True),
      D("avUFO", 1.4, 10.2, -12, 6.2, k="ufo")],
  [[0, .4, 6.8], [0, .4, 6.4]], [[.4, 4.6, -6], [.7, 5.6, -9]], 62, hand=.04, sfx=[["boing", 0], ["sting", .4]], fit=False)

# ---------------- a green portal out of the UFO -> Zib's ship
J("L03", "shipDeck", [*GAL, ZIB(A(-3.0, -1.2, 0, 4.0, "lin"), 1.6, [[0, "down"]], [[0, "neutral"]], walk=1, look=(1, 0))],
  [[-.6, 1.6, 7.4], [-.2, 1.4, 6.6]], [[-.6, .9, -1], [-.4, .9, -1]], 50, tr="portal", portal={"on": "ufo", "hy": .3, "r": 90, "shape": "goo", "dur": .9, "rim": "#8aff3a", "swirl": "#4ad82a", "goo": 1},
  music="hush", sfx=[["hum", 0]], o={"establish": 1, "label": "OBSERVATION LOG #1204", "labelAt": .4}, fit=False)
J("@L03.1", "shipDeck", [*gal("silGirl", "silJackal", "hkp"), ZIB(A(-3.0, -2.3, 0, 1.6, "lin"), 1.6, [[0, "down"]], [[0, "neutral"]], walk=1, look=(1, 0), k="zibw0")],
  [[-2.4, 1.1, 4.4], [-2.2, 1.1, 4.0]], [[-2.8, .9, .6], [-2.5, .9, .6]], 40, o={"establish": 1}, fit=False)
J("L04", "shipDeck", [*gal("hm", "hk"), ZIB(A(-1.4, -.6, 0, 2.6, "lin"), 1.6, [[0, "down"]], [[0, "neutral"]], walk=1, look=(1, 0))],
  [[-.4, 1.2, 4.4], [-.2, 1.2, 4.0]], [[-.9, 1.0, 1.6], [-.6, 1.0, 1.6]], 40, o={"label": "ZIB", "labelAt": .2})
J("@L04.2", "shipDeck", [*GAL], [[-1.0, 1.5, 3.4], [.9, 1.5, 3.4]], [[-1.0, .9, -1.6], [.9, .9, -1.6]], 50, e="io", o={"establish": 1}, fit=False)
J("@L04.3", "shipDeck", [*gal("hm", "hk")], [[0, 1.0, .9], [0, 1.0, .5]], [[0, .8, -2.0], [0, .8, -2.0]], 40, sfx=[["chime", .05]], o={"label": "A FOX AND A GIRL", "labelAt": 0}, fit=False)
J("@L04.4", "shipDeck", [*gal("silBoy", "silSiren")], [[-1.8, 1.1, -.6], [-1.8, 1.1, -1.0]], [[-1.8, .9, -3.4], [-1.8, .9, -3.4]], 40, sfx=[["chime", .05]], fit=False)
J("@L04.5", "shipDeck", [*gal("silKid", "rv")], [[1.8, 1.0, -.7], [1.8, 1.0, -1.1]], [[1.8, .85, -3.4], [1.8, .85, -3.4]], 40, sfx=[["chime", .05]], fit=False)
J("@L04.6", "shipDeck", [*gal("silGirl", "silJackal", "silPonytail", "silGranny")], [[-3.5, 1.3, .3], [-3.3, 1.3, -.1]], [[-3.55, 1.0, -2.6], [-3.55, 1.0, -2.6]], 40, sfx=[["chime", .05]], fit=False)
J("L05", "shipDeck", [*gal("hkp", "hmo", "hdg"), ZIB(-.1, 1.6, [[0, "down"], ["@L05.1", "raise"], ["@L05.2", "point"]], [[0, "smug"], ["@L05.2", "serious"]], [["@L05.2", "lean", 1.0, {"a": .1}]], look=(0, 0))],
  [[0, 1.0, 4.4], [0, 1.0, 3.9]], [[0, .85, 1.6], [0, .85, 1.6]], 40, o={"dof": .25}, fit=False)
J("@L05.2", "shipDeck", [*gal("hkp", "hmo", "hdg"), ZIB(-.1, 1.6, [[0, "point"]], [[0, "serious"]], look=(.3, 0), k="zib2")],
  [[1.6, 1.3, 3.6], [1.3, 1.25, 3.2]], [[-.1, 1.0, 1.6], [-.1, 1.0, 1.6]], 38, o={"dof": .25}, fit=False)
J("L06", "shipDeck", [ZIB(.9, -4.6, [[0, "down"]], [[0, "neutral"]], look=(0, -1), k="zibw")],
  [[-.6, 1.3, -.4], [-.2, 1.5, -1.6]], [[1.6, 2.6, -6.1], [1.8, 3.0, -6.1]], 46, o={"label": "STORIES DRIFT", "labelAt": .1}, fit=False)
J("@L06.2", "shipDeck", [*[dict(a, alpha=K([0, .8], [.4 + i * .06, .8], [.7 + i * .06, 0])) for i, a in enumerate(GAL)], ZIB(0, 1.6, [[0, "down"]], [[0, "serious"]], look=(0, 0))],
  [[0, 1.6, 6.4], [0, 1.4, 5.6]], [[0, .9, -.6], [0, .9, -.6]], 48, sfx=[["power_down", .2]], o={"establish": 1}, fit=False)
# ---------------- Rivet wakes up
J("@L06.3", "shipDeck", [ZIB(0, 1.6, [[0, "point"], [.5, "raise"]], [[0, "smug"]], [[.4, "hop", .4]], look=(0, 0), k="zibv")],
  [[.3, 1.0, 3.8], [.2, 1.0, 3.4]], [[0, .9, 1.6], [0, .9, 1.6]], 38, sfx=[["shine", .1]], o={"hits": [[.5, [.4, 1.6, 1.7], .6, "#7aff8a", "soft"]]}, fit=False)
J("L07", "shipDeck", [ZIB(-.5, 1.8, [[0, "point"]], [[0, "smug"]], look=(1, 0)), RIVET(.45, 1.6, [[0, "sleep"]], look=(-1, 0))],
  [[0, 1.0, 5.9], [0, 1.0, 5.5]], [[0, .85, 1.7], [0, .85, 1.7]], 40, o={"label": "RIVET", "labelAt": .1}, fit=False)
J("L08", "shipDeck", [RIVET(0, 1.6, [[0, "sleep"], [.12, "wide"], [.6, "happy"]], [[.15, "hop", .5], [1.3, "spin", .8], ["@L08.1", "jump", .5]], look=(0, 0))],
  [[0, .9, 4.0], [0, .9, 3.6]], [[0, .8, 1.6], [0, .8, 1.6]], 40, tr="flash", sfx=[["riser", 0], ["boing", .2], ["pop", "@L08.1"]], o={"hits": [[.1, [0, 1.2, 1.7], .7, "#5af0ff", "soft"]]})
J("L09", "shipDeck", [D("avVortex", 0, -.3, -1.2, 3.0, tall=1, open=K([0, 0], [.6, 1], e="o"), k="vx"),
      ZIB(-.55, 1.7, [[0, "down"]], [[0, "smug"]], look=(1, 0)), RIVET(.55, 1.6, [[0, "wide"], [.8, "happy"]], [[.6, "bounce", 1.2]], look=(-1, 0))],
  [[0, 1.1, 6.0], [0, 1.3, 5.2]], [[0, 1.1, .4], [0, 1.4, .4]], 46, sfx=[["whoosh", .1], ["riser", .2]], music="hush",
  o={"bloom": .5, "impact": {"text": "ZIB'S TIME TOURS", "at": 1.0, "s": 1.25, "y": 520, "col": "#7aff8a", "d": 2.2}}, fit=False)

save("episodes/av00-observer.shots.json", title=None, gaps={"L02": .05, "L03": .35, "L05": .3, "L06": .3, "L07": .25, "L08": .2, "L09": .1}, tail=1.6)
