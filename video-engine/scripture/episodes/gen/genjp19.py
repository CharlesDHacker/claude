# JP19 shot list: the sun goddess hides in the Heavenly Rock Cave and a party gets her back.
# Hosts act inside every scene with the JP19 host acting keys (poses snap on a spring, ek expressions, ak body actions);
# guests are paper dolls on 3D-skeleton legs with acts. Timing tokens "@L05.2" = caption chunk 2 of line L05 (tools/timeline.py).
# Run: python3 episodes/gen/genjp19.py && python3 tools/timeline.py episodes/jp19-iwato.lines.json episodes/jp19-iwato.shots.json audio/jp19/scratch build/jp19.timed.json build/jp19.voice.wav
import json
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, o=None, **kw):
    oo = {"set": set_, "actors": actors, "bloom": .3}; oo.update(o or {})
    d = {"at": at, "scene": "p3d", "o": oo, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def C(c, x, z=0, h=1.7, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h, "skel": 1}, **k)
def MIO(x, z, poses=None, ek=None, ak=None, look=(1, 0), h=1.1, **k):
    d = {"type": "mio", "p": [x, 0, z], "h": h, "snap": 1, "look": list(look), "poses": poses or [[0, "down"]], "ek": ek or [[0, "neutral"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
def KON(x, z, ek=None, ak=None, look=(-1, -.2), h=.72, flip=True, **k):
    d = {"type": "kon", "p": [x, 0, z], "h": h, "flip": flip, "look": list(look), "ek": ek or [[0, "calm"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
CROWD = lambda zs, seed=0, acts=None, xs=(-6, 6): [C("god" + "ABCD"[(i + seed) % 4], xs[0] + (xs[1] - xs[0]) * ((i * 7 + seed * 3) % 11) / 10, z, 1.6 + .1 * ((i + seed) % 3), k=f"g{i}{seed}",
                                                   expr=["happy", "laugh", "excited", "smile"][(i + seed) % 4], acts=acts(i) if acts else None, ph=i * .7) for i, z in enumerate(zs)]

# ---------------- cold open: the party outside the cave (title over it)
J("L01", "caveParty", [C("dancer", 3.4, -3.2, 1.55, y=.8, expr="excited", acts=[[0, "cheer", {"n": 4}]]),
      *CROWD([-1, -1.5, -2, 0, -.5, -2.5, -1.2], 0, lambda i: [[.2 * i, "laugh", {"n": 3}]], xs=(-2.4, 2.4)),
      MIO(-.55, 5.2, [[0, "down"], ["@L01.1", "point"], ["@L01.2", "raise"]], [[0, "smile"], ["@L01.1", "wide"]], [["@L01.1", "hop", .4]]),
      KON(.6, 5.4, [[0, "smile"]], [[.6, "wag", 2]])],
  [[.3, 1.6, 11.6], [.1, 1.2, 9.4]], [[.8, 1.9, -4], [0, 1.3, 0]], 46, music="taiko", sfx=[["crowd", 0], ["drum", .2]], o={"dof": .5})
J("@L01.1", "ropeShrine", [MIO(-.25, 3.6, [[0, "point"], ["@L01.2", "raise"]], [[0, "wide"]], [["@L01.2", "jump", .5]], look=(0, -1))],
  [[0, .6, 7.2], [0, .7, 6.2]], [[0, 4.4, -8], [0, 4.6, -8]], 50, sfx=[["whoosh", 0]])
J("L02", "ropeShrine", [KON(.35, 2.6, [[0, "smug"], ["@L02.2", "smile"]], [[0, "paw", 1.2], ["@L02.2", "hop", .45]], look=(1, -.3), flip=False),
      MIO(-.55, 2.0, [[0, "down"], ["@L02.1", "gasp"], ["@L02.2", "cheer"]], [[0, "neutral"], ["@L02.1", "shock"], ["@L02.2", "happy"]], [["@L02.2", "jump", .5]])],
  [[.4, .8, 6.8], [.2, .8, 6.0]], [[-.1, .8, 0], [-.1, .9, 0]], 40, sfx=[["pop", "@L02.2"]])
# ---------------- heaven: the sun goddess and her brother
J("L03", "heaven", [C("sunGoddess", 0, -2, 1.75, halo=1, expr="smile", acts=[[.2, "present"]]), *CROWD([-6, -8, -10], 1, xs=(-3, 3)),
      MIO(-.7, 3.4, [[0, "present"]], [[0, "smile"]], look=(0, -.5)), KON(.7, 3.6, [[0, "calm"]], [[.4, "wag", 1.5]])],
  [[0, 3.6, 10.5], [0, 1.6, 8.6]], [[0, 4.0, -20], [0, 1.6, -2]], 46, e="o", music="koto", sfx=[["chime", .1]], o={"label": "THE HIGH PLAIN OF HEAVEN", "labelAt": .2})
J("@L03.1", "heaven", [C("sunGoddess", -.9, -1, 1.75, halo=1, expr="worry", look=[1, 0]), C("stormGod", .7, -.6, 1.95, expr="angry", acts=[[0, "enter", {"from": 1}], [.6, "stomp"]], face="cs")],
  [[0, 1.4, 6.2], [.2, 1.3, 5.4]], [[0, 1.5, -1], [0, 1.5, -1]], 44, sfx=[["thunder", .5]], o={"label": "HER BROTHER, THE STORM GOD", "labelAt": .3})
J("@L03.3", "heavenStorm", [C("stormGod", 0, 0, 1.95, k="sg", expr="rage", acts=[[0, "flex"], [.7, "stomp"]]),
      MIO(-.5, 2.6, [[0, "cover"]], [[0, "scared"]], [[0, "shrink", 1.4]]), KON(.45, 2.8, [[0, "wide"]], [[0, "shiver", 1.4]])],
  [[0, .7, 7.0], [0, .6, 6.2]], [[0, 1.6, 0], [0, 1.7, 0]], 42, music="kotodread", sfx=[["thunder", .1], ["braam", .7]])
J("L04", "heavenStorm", [C("stormGod", -1.5, -14, 2.2, expr="rage", acts=[[0, "stomp", {"n": 3}], ["@L04.0+0.5", "slam"]]), *CROWD([-20, -22], 2, xs=(-4, 2))],
  [[4, 2.4, -4], [3, 1.6, -7]], [[-1.5, 1.2, -14], [-1.5, 1.0, -14]], 44, sfx=[["smash", .3], ["thunder", .9]], o={"hits": [[.7, [-1.5, .4, -14], 1.4, "#ffd8a0"], [1.1, [-1.5, .4, -14], 1.2, "#c8b8ff"]]})
J("@L04.1", "heavenStorm", [{"type": "draw", "fn": "jp19Horse", "k": "horse", "p": [.5, K([0, 10], [1.1, 7.0], e="i"), -26], "h": 3.4, "roll": K([0, -.3], [1.1, .4]), "panic": 1}],
  [[.4, 5.0, -18.5], [.4, 5.2, -19.5]], [[.5, 8, -26], [.5, 7.2, -26]], 44, sfx=[["whistle_fall", 0], ["crash", "@L04.2"]], o={"hits": [["@L04.2", [.5, 7.2, -26], 1.6, "#ffd8a0"]]})
J("L05", "heaven", [MIO(-.2, 3.0, [[0, "gasp"]], [[0, "shock"]], [[0, "jump", .55]], look=(0, 0)), KON(.4, 2.0, [[0, "wide"]], [[.2, "hop", .4]])],
  [[0, 1.0, 5.8], [0, 1.0, 5.2]], [[0, 1.0, 0], [0, 1.0, 0]], 40, sfx=[["boing", 0]])
# ---------------- she hides; the world goes dark
J("L06", "caveDay", [C("sunGoddess", -.4, -6.4, 1.75, halo=1, expr="cry", walk=1, walkRate=6, k="sg2", p=[A(-3, -.2, 0, 1.2), 0, -6.4]), MIO(-.05, 4.6, [[0, "chest"]], [[0, "sad"]]), KON(1.05, 4.8, [[0, "calm"]])],
  [[.6, 2.4, 11.5], [.5, 2.0, 9.6]], [[.6, 2.4, -8], [.5, 2.2, -8]], 50, o={"roll": ["@L06.1", "@L06.2", 5.2, 0]}, sfx=[["rumble", "@L06.1"], ["boom", "@L06.2"]], music="hush")
J("@L06.3", "darkWorld", [MIO(-.5, 3.4, [[0, "hug"]], [[0, "scared"]], [[0, "shiver", 2]]), KON(.4, 3.6, [[0, "wide"]], [[0, "shrink", 2]], look=(0, 0))],
  [[0, 1.6, 8.4], [0, 1.2, 7.0]], [[0, 1.4, -10], [0, 1.0, 0]], 48, sfx=[["boom", 0], ["wind", .2]], music="kotodread")
J("L07", "darkWorld", [MIO(-.38, 1.6, [[0, "cover"], ["@L07.2", "hug"]], [[0, "worry"], ["@L07.2", "scared"]], [["@L07.2", "jump", .4]]),
      KON(.32, 1.8, [[0, "serious"], ["@L07.2", "wide"]], [["@L07.2", "shrink", 1.2]])],
  [[.3, .9, 5.8], [.2, .8, 5.0]], [[0, .8, -6], [0, .9, -6]], 42, sfx=[["growl", "@L07.2"]])
# ---------------- eight million gods and the plan
J("L08", "caveParty", [*CROWD([-2, -1, -3, 0, -2.5, 1, -1.5, .5, -3.5, -.8, 1.8, -4.2, 2.4, -1.2], 3, lambda i: [[.15 * i, "nod"]], xs=(-2.8, 2.8))],
  [[0, 6.5, 12], [0, 4.2, 9.6]], [[0, .6, -1], [0, .9, -1]], 50, e="o", music="legend", sfx=[["crowd", 0]], o={"label": "8,000,000 GODS", "labelAt": .2})
J("@L08.2", "caveEmpty", [KON(.2, 4.0, [[0, "smug"]], [[0, "paw", 1.0]], look=(-.5, -.2), flip=False, h=.8), MIO(-.42, 3.4, [[0, "chin"]], [[0, "worry"]], [[0, "lean", 1.2, {"a": .14}]])],
  [[.2, .7, 7.4], [.1, .7, 6.7]], [[0, .7, 0], [0, .7, 0]], 38, sfx=[["tick", 0]])
J("@L08.3", "caveParty", [*CROWD([-1, -2, 0, -1.5, -3, .5], 2, lambda i: [[.1 * i, "cheer", {"n": 2}]], xs=(-2.6, 2.6)),
      MIO(-.6, 5.0, [[0, "cheer"]], [[0, "happy"]], [[0, "bounce", 1.6]]), KON(.6, 5.2, [[0, "smile"]], [[0, "hop", .4], [.6, "wag", 1.2]])],
  [[0, 1.2, 10.4], [0, 1.6, 9.4]], [[0, 1.6, -2], [0, 2.0, -6]], 48, sfx=[["cheer", 0], ["drum", .1]], music="taiko")
J("@L08.5", "caveParty", [], [[1, 1.6, 2], [.4, 2.0, 0]], [[0, 2.4, -9], [0, 2.4, -9]], 44, sfx=[["whoosh", 0]])
J("L09", "caveParty", [{"type": "draw", "fn": "jp19Rooster", "k": "r1", "p": [-.5, 0, -1.5], "h": 2.4, "crow": [.1, 1.0]},
      {"type": "draw", "fn": "jp19Rooster", "k": "r2", "p": [.6, 0, -2.6], "h": 2.2, "crow": [.4], "flip": True, "ph": 2},
      {"type": "draw", "fn": "jp19Rooster", "k": "r3", "p": [.05, 0, -3.8], "h": 2.2, "crow": [.25, 1.1], "ph": 4}],
  [[0, .7, 2.6], [0, .7, 2.0]], [[0, .55, -2], [0, .6, -2]], 46, sfx=[["rooster", .1], ["rooster", .4]])
J("@L09.1", "caveParty", [], [[-2.6, 1.9, 1.0], [-3.0, 1.9, .2]], [[-4.45, 1.8, -2.9], [-4.45, 1.8, -2.9]], 38, sfx=[["shine", .1]])
J("@L09.2", "caveParty", [C("dancer", 3.4, -3.2, 1.55, y=.8, expr="excited", acts=[[0, "jump"], [.6, "showoff"], [1.2, "cheer", {"n": 3}]]), *CROWD([-1, -1.6], 1, xs=(2.6, 4.2))],
  [[2.4, 1.4, 2.6], [2.8, 1.6, 1.6]], [[3.4, 1.8, -3.2], [3.4, 2.0, -3.2]], 42, sfx=[["drum", 0], ["drum", .5]], o={"label": "THE DANCER", "labelAt": .3})
J("@L09.4", "caveParty", [C("dancer", 3.4, -3.2, 1.55, y=.8, expr="excited", acts=[[0, "cheer", {"n": 4}], [.3, "showoff"]], shake=.6)],
  [[3.4, 1.0, -.6], [3.4, .9, -1.0]], [[3.4, 1.9, -3.2], [3.4, 2.0, -3.2]], 40, hand=.04, sfx=[["drum", 0], ["drum", .25], ["drum", .5]])
J("@L09.5", "caveParty", [*CROWD([-1, -1.5, -2, 0, -.5, -2.5, -1.2, .4], 0, lambda i: [[.08 * i, "laugh", {"n": 4}]], xs=(-2.6, 2.6)),
      MIO(-.5, 4.8, [[0, "laugh"]], [[0, "laugh"]], [[0, "laugh", 1.8]]), KON(.45, 5.0, [[0, "laugh"]], [[0, "laugh", 1.8]])],
  [[0, 1.4, 9.2], [0, 1.2, 8.0]], [[0, 1.2, -1], [0, 1.2, -1]], 48, sfx=[["laugh_crowd", 0]])
J("L10", "caveParty", [MIO(-.35, 4.2, [[0, "dance"]], [[0, "laugh"]], [[0, "dance", 2.4]], look=(.5, 0)), KON(.38, 4.4, [[0, "smile"]], [[0, "wag", 2.4], [.8, "spin", .5]])],
  [[0, .8, 8.0], [0, .8, 7.4]], [[0, .8, 0], [0, .8, 0]], 40, sfx=[["drum", 0]])
# ---------------- inside the cave: curiosity, the crack, the mirror
J("L11", "caveInside", [C("sunGoddess", 0, 0, 1.75, halo=1, expr="sad", acts=[[0, "think"], ["@L11.1", "doubletake"]])],
  [[.6, 1.3, 4.4], [.3, 1.3, 3.6]], [[0, 1.3, -1], [0, 1.3, -1]], 42, music="hush", sfx=[["laugh_crowd_far", 0]])
J("@L11.2", "caveCrack", [C("sunGoddess", -2.0, -8.6, 1.75, halo=1, expr="worry", acts=[[0, "look"]])],
  [[-1.6, 1.7, -5.2], [-1.8, 1.7, -5.9]], [[-2.0, 1.6, -8.6], [-2.0, 1.6, -8.6]], 40, sfx=[["rumble", 0], ["shine", .2]], o={"roll": [0, .5, 0, .9]})
J("L12", "caveCrack", [C("dancer", .2, -4.6, 1.55, expr="smug", acts=[[0, "point"], ["@L12.2", "showoff"]], face="cam"), MIO(-.45, -1.2, [[0, "cover"]], [[0, "smug"]]), KON(.32, -1.0, [[0, "smug"]])],
  [[0, 1.3, 2.6], [.2, 1.3, 2.0]], [[.1, 1.2, -4.6], [.1, 1.2, -4.6]], 44)
J("@L12.2", "caveCrack", [C("sunGoddess", -2.1, -8.4, 1.75, halo=1.2, expr="angry", acts=[[0, "doubletake"]])],
  [[-1.6, 1.8, -5.6], [-1.8, 1.8, -6.2]], [[-2.1, 1.8, -8.4], [-2.1, 1.8, -8.4]], 38, sfx=[["sting", 0]])
J("L13", "caveCrack", [C("sunGoddess", -2.2, -7.6, 1.75, halo=1.3, expr="worry", acts=[[0, "look"]], lean=.2), MIO(-.9, -2.4, [[0, "cover"]], [[0, "wide"]], [[.4, "lean", 1.0]])],
  [[.6, 1.4, 1.0], [.2, 1.4, .2]], [[-1.8, 1.5, -6], [-1.9, 1.5, -6]], 42)
J("@L13.1", "caveCrack", [C("sunGoddess", -3.4, -5.4, 1.75, halo=1.4, expr="shock", face=[-4.45, -2.9], acts=[[0, "doubletake"]])], [[1.6, 1.8, -1.5], [1.2, 1.8, -1.9]], [[-3.9, 1.8, -4.15], [-3.9, 1.8, -4.15]], 50, sfx=[["shine", 0]], o={"hits": [[.1, [-4.6, 2.2, -3.3], .9, "#fff4c8", "soft"]]})
# ---------------- out she comes; the rope; the brother
J("L14", "caveCrack", [C("strongGod", 1.2, -6.2, 2.3, expr="determined", acts=[[0, "flex"], [.7, "showoff"]], face="cam")],
  [[1.6, .9, -1.2], [1.5, .8, -1.8]], [[1.2, 1.8, -6.2], [1.2, 2.0, -6.2]], 40, sfx=[["braam", .3]], o={"label": "THE STRONGEST GOD", "labelAt": .3})
J("@L14.1", "caveOpen", [C("strongGod", 1.0, -5.6, 2.3, expr="battlecry", acts=[[0, "grab"]], face="sg3", k="tg"), C("sunGoddess", -.6, -6.4, 1.8, halo=1.5, expr="shock", k="sg3", p=[A(-.9, -.2, 0, .5, "o"), 0, -6.4], acts=[[0, "stagger"]]),
      ],
  [[0, 1.6, 4.8], [0, 1.5, 4.0]], [[0, 2.0, -6], [0, 2.0, -6]], 46, music="kotohope", sfx=[["whoosh", 0], ["sunburst", .25]], o={"hits": [[.25, [0, 2.2, -7], 2.2, "#fff2c0", "soft"]], "bloom": .6})
J("@L14.2", "caveOpen", [C("godC", -1.4, -6.6, 1.7, expr="determined", acts=[[0, "grab"], [.6, "nod"]]), C("godA", 1.5, -6.4, 1.7, expr="happy", acts=[[.2, "cheer"]])],
  [[0, 1.4, 1.6], [0, 1.6, .8]], [[0, 2.4, -8.1], [0, 2.8, -8.1]], 46, sfx=[["rope", .2]])
J("@L14.4", "caveOpen", [C("sunGoddess", 0, -5.2, 1.8, halo=1.6, expr="smile", acts=[[0, "present"]]), *CROWD([-2, -1.5, -2.5, -1], 0, lambda i: [[.1 * i, "cheer", {"n": 2}]], xs=(-2.4, 2.4)),
      MIO(-.6, 4.6, [[0, "cheer"]], [[0, "happy"]], [[0, "jump", .55], [.9, "bounce", 1]]), KON(.45, 4.8, [[0, "smile"]], [[0, "hop", .45], [.6, "wag", 1.5]])],
  [[0, .9, 9.6], [0, 1.4, 8.6]], [[0, 1.4, -2], [0, 2.4, -5]], 48, e="o", sfx=[["cheer", 0], ["chime", .2]], o={"bloom": .55})
J("L15", "ropeShrine", [MIO(-.55, 2.4, [[0, "point"]], [[0, "smile"]], look=(0, -1)), KON(.42, 2.6, [[0, "calm"]], [[0, "paw", 1.2]], look=(0, -1))],
  [[0, .9, 7.6], [0, 1.4, 6.6]], [[0, 3.6, -8], [0, 3.0, -8]], 46, music="koto", sfx=[["bell", .1]], o={"label": "EVERY SHRINE TODAY", "labelAt": .2})
J("@L15.2", "heaven", [C("stormGod", 0, -2, 1.95, expr="shock", k="sgk", p=[K([0, 0], [.45, 0], [2.4, .8], e="o"), K([0, 0], [.45, 0], [1.2, 3.2], [2.4, 7], e="o"), K([0, -2], [.45, -2], [2.4, -16], e="o")], roll=K([0, 0], [.45, 0], [2.4, 4])),
      C("strongGod", -.6, -1.0, 2.3, expr="battlecry", acts=[[.2, "kick"]], face="sgk")],
  [[0, 1.3, 5.2], [0, 1.8, 4.6]], [[0, 1.6, -2], [0, 3.6, -8]], 50, sfx=[["kick", .35], ["whistle_up", .5]], o={"hits": [[.35, [0, 1.4, -2], 1.3, "#ffd8a0"]]})
J("L16", "ropeShrine", [MIO(-.15, 3.2, [[0, "point"], ["@L16.2", "raise"], ["@L16.3", "laugh"]], [[0, "smug"], ["@L16.3", "laugh"]], [["@L16.3", "laugh", 1.2]], look=(.4, -.6))],
  [[.1, .8, 6.0], [0, .8, 5.5]], [[-.15, 1.0, 0], [-.15, 1.0, 0]], 40)
J("L17", "ropeShrine", [KON(.1, 3.0, [[0, "smug"]], [[0, "paw", .8], ["@L17.1", "lean", 1.2]], look=(1, -.2), flip=False, h=.8)],
  [[.1, .6, 5.6], [.1, .6, 5.1]], [[.1, .6, 0], [.1, .6, 0]], 36)
J("@L17.2", "heaven", [*CROWD([-4, -5, -6, -4.5, -5.5], 3, lambda i: [[.1 * i, "cheer", {"n": 3}]], xs=(-1.5, 3)),
      C("stormGod", 4.2, 1.2, 1.95, expr="sad", k="sgo", acts=[[0, "look"]], face=[0, -5])],
  [[6.0, 1.4, 5.4], [5.6, 1.4, 4.6]], [[2, 1.4, -3], [2, 1.4, -3]], 44, sfx=[["crowd_far", 0], ["sadtrombone", "@L17.3"]], music="koto")

json.dump({"hostSnap": 1, "lead": .05, "tail": .6, "start": .2, "loop": True, "hostSnap": 1,
           "title": {"text": "THE SUN WAS SAVED", "sub": "BY A PARTY?!", "until": "L02"},
           "gaps": {"L05": .1, "L06": .25, "L08": .3, "L10": .15, "L11": .3, "L14": .2, "L15": .3, "L16": .2, "L17": .15},
           "shots": S}, open("episodes/jp19-iwato.shots.json", "w"), indent=0)
print(len(S), "shots")
