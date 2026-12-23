# JP22 shot list: Momotaro, the Peach Boy, and the older version where the old couple eats the peach and turns young.
# Transitions are varied on purpose (CLAUDE.md rule 8b): portal into the floating peach, reveal out of the peach on the cutting board,
# a spin into grown-up Momotaro, a portal into a dumpling, a leaf swipe, a pheasant-wing swipe, an ink-brush swipe onto the island,
# a cloud swipe, a flash for "young again", a whip to the schoolroom and a portal into the textbook picture.
# Run: python3 episodes/gen/genjp22.py && python3 tools/timeline.py episodes/jp22-momotaro.lines.json episodes/jp22-momotaro.shots.json audio/jp22/lines build/jp22.timed.json build/jp22.voice.wav
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from shotkit import *
NIGHT.update({"oniIsle"})
IY = 1.2   # the island's top surface on oniIsle
def MOMO(x, z, y=0, **k): return C("momotaro", x, z, 1.7, y=y, k=k.pop("k", "mt"), **k)

# ---------------- cold open: the river, a giant peach floating by (title over it)
J("L01", "village", [D("jp22Peach", A(-1.4, .5, 0, 3.6, "lin"), -.38, .4, 1.9, float=1, k="pch"),
      MIO(-.4, 4.4, [[0, "down"], ["@L01.0", "point"], ["@L01.2", "raise"]], [[0, "smile"], ["@L01.2", "wide"]], [["@L01.2", "hop", .4]], look=(-.6, -.3)),
      KON(.45, 4.6, [[0, "calm"]], [[.3, "wag", 1.6]], look=(-1, -.3))],
  [[.2, 1.0, 8.0], [0, .95, 7.2]], [[0, .55, 2.6], [0, .6, 2.6]], 44, music="koto", sfx=[["chime", .1]], o={"dof": .2, "establish": 1})
J("L02", "village", [KON(.15, 4.4, [[0, "smug"]], [[0, "paw", 1.2]], look=(1, -.3), flip=False, h=.8)],
  [[.1, .7, 6.6], [.15, .7, 6.2]], [[.1, .55, 4.4], [.1, .55, 4.4]], 38)
J("@L02.1", "village", [MIO(-.05, 4.4, [[0, "chin"]], [[0, "worry"]], [[0, "lean", 1.0, {"a": .14}]], look=(.6, -.2))],
  [[0, .85, 6.4], [0, .85, 6.0]], [[0, .8, 4.4], [0, .8, 4.4]], 38, sfx=[["tick", .1]])
J("@L02.2", "village", [D("jp22Peach", .2, -.38, 1.2, 1.9, float=1, k="pch")],
  [[.2, .8, 4.6], [.2, .6, 4.0]], [[.2, .3, 1.2], [.2, .25, 1.2]], 40, sfx=[["shine", .2]])
# portal INTO the floating peach -> the old woman at the river
J("L03", "village", [C("oldWoman", -.4, 4.2, 1.35, expr="smile", acts=[[0, "present", {"n": 2}], ["@L03.2", "look"]], k="ow")],
  [[0, .9, 7.0], [0, .85, 6.4]], [[0, .7, 4.2], [0, .7, 4.2]], 40, tr="portal", portal={"on": "pch", "hy": .4, "r": 110, "shape": "circle", "dur": .8, "rim": "#ffd0c8"},
  o={"label": "AN OLD WOMAN", "labelAt": .2})
J("@L03.1", "village", [C("oldWoman", 0, 3.9, 1.35, expr="happy", acts=[[0, "present", {"n": 3}]], k="ow")],
  [[.4, .9, 6.0], [.3, .85, 5.6]], [[0, .65, 3.9], [0, .65, 3.9]], 38, o={"ripple": [0, 3.2], "label": "WASHING CLOTHES", "labelAt": .1})
J("@L03.3", "village", [C("oldWoman", -.55, 3.9, 1.35, expr="shock", acts=[[0, "doubletake"], [.8, "point"]], k="ow", face=[1, 0]), D("jp22Peach", A(.9, .4, 0, 2.0), -.38, 2.2, 1.7, float=1, k="pch2")],
  [[0, .9, 6.8], [-.1, .85, 6.3]], [[0, .45, 3.2], [0, .45, 3.2]], 38, sfx=[["boing", .2]], o={"label": "A GIANT PEACH", "labelAt": .3})

# ---------------- reveal: the river shrinks into the peach on the cutting board -> the farmhouse
J("L04", "farmhouse", [D("jp22Peach", 0, .58, -.6, 1.0, cut=K([0, 0], ["@L04.1", 0], ["@L04.1+0.35", 1], e="o"), k="pk"),
      C("oldWoman", -1.15, -.3, 1.35, expr="excited", acts=[["@L04.1", "doubletake"]], k="ow", face=[1, -.6]), C("oldMan", 1.15, -.3, 1.75, expr="determined", acts=[[0, "present"], ["@L04.1", "slam"]], k="om", face=[-1, -.6])],
  [[0, 1.6, 4.8], [0, 1.5, 4.2]], [[0, .8, -.6], [0, .8, -.6]], 44, tr="reveal", reveal={"on": "pk", "hy": .5, "r": 80, "shape": "circle", "dur": .8, "rim": "#ffd0c8"},
  sfx=[["pop", "@L04.1"]], o={"establish": 1, "hits": [["@L04.1+0.3", [0, 1.0, -.5], 1.0, "#fff4c8", "soft"]]})
J("@L04.1", "farmhouse", [D("jp22Peach", 0, .58, -.6, 1.0, cut=K([0, 0], [.3, 1], e="o"), k="pk"), C("oldMan", .75, -.3, 1.75, expr="fierce", acts=[[0, "slam"]], k="om", face=[-1, -.6])],
  [[.3, 1.4, 2.4], [.25, 1.35, 2.1]], [[.2, 1.0, -.6], [.2, 1.0, -.6]], 40, sfx=[["smash", .15]], o={"hits": [[.2, [0, 1.0, -.5], 1.1, "#fff4c8"]]})
J("@L04.2", "farmhouse", [D("jp22Peach", 0, .58, -.6, 1.0, cut=1, k="pk"), C("babyMomo", 0, -.55, .62, y=K([0, .45], [.25, 1.0], [.6, .62], e="o"), expr="happy", acts=[[0, "cheer", {"n": 3}], ["@jumped", "jump"]], k="bb")],
  [[0, 1.2, 1.8], [0, 1.15, 1.5]], [[0, .95, -.6], [0, .95, -.6]], 40, sfx=[["boing", .05], ["sparkle", .1]], o={"hits": [[.1, [0, 1.1, -.5], .8, "#fff4c8"]], "dof": .2})
J("@L04.4", "farmhouse", [C("babyMomo", 0, -.55, .62, y=.62, expr="happy", acts=[[0, "cheer"]], k="bb"), C("oldWoman", -.8, -.3, 1.35, expr="happy", acts=[[.2, "cheer"]], k="ow"), C("oldMan", .85, -.3, 1.75, expr="happy", acts=[[.4, "nod"]], k="om")],
  [[0, 1.3, 4.0], [0, 1.25, 3.6]], [[0, .85, -.5], [0, .85, -.5]], 44, o={"label": "MOMOTARO = PEACH BOY", "labelAt": .1})

# ---------------- spin: the baby twirls into grown-up Momotaro
J("L05", "farmhouse", [MOMO(0, -.2, expr="determined", acts=[[0, "flex"], [1.0, "showoff"]])],
  [[0, 1.2, 3.6], [0, 1.2, 3.2]], [[0, 1.0, -.2], [0, 1.1, -.2]], 42, tr="spin", sfx=[["whoosh", 0], ["braam", .4]], o={"label": "GREW UP STRONG", "labelAt": .2})
J("@L05.1", "farmhouse", [MOMO(-.35, -.2, expr="happy", acts=[[0, "present"]]), D("jp22Dango", .3, .95, .1, .7, k="dg")],
  [[0, 1.2, 2.6], [0, 1.2, 2.3]], [[0, 1.05, -.1], [0, 1.05, -.1]], 40, o={"label": "MILLET DUMPLINGS", "labelAt": .1})
# portal INTO a dumpling -> the road
J("@L05.2", "peachRoad", [MOMO(A(-.6, .2, 0, 1.6, "lin"), 2.0, expr="determined", walk=1, walkRate=6), D("jp22Banner", A(-.15, .65, 0, 1.6, "lin"), 0, 1.9, 1.6, k="bn")],
  [[0, 1.0, 6.2], [0, 1.0, 5.6]], [[0, 1.0, 2], [0, 1.0, 2]], 44, tr="portal", portal={"on": "dg", "hy": .75, "r": 55, "shape": "circle", "dur": .7, "rim": "#f6d86a"}, sfx=[["drum", .2]])
J("@L05.3", "oniIsle", [C("oniRed", -.6, -3.0, 2.3, y=IY, expr="angry", acts=[[0, "stomp"], [.6, "slam"]], hold="kanabo"), C("oniGreen", .75, -3.4, 1.5, y=IY, expr="grin", acts=[[.2, "laugh", {"n": 2}]]),
      C("oniBlue", 1.6, -4.4, 2.2, y=IY, expr="sly", acts=[[.3, "point"]])],
  [[0, 2.4, 3.2], [0, 2.2, 2.6]], [[0, 2.6, -4], [0, 2.8, -4]], 46, tr="flash", music="kotodread", sfx=[["thunder", 0], ["growl", .3]], o={"label": "THE DEMONS OF ONIGASHIMA", "labelAt": "@L05.4", "establish": 1})

# ---------------- leaves swipe back to the road: the dog, the monkey, the pheasant
J("L06", "peachRoad", [MOMO(-.3, 2.2, expr="smile", acts=[[0, "point"]], face=[1, 2.2]), D("jp22Dog", A(.9, .4, 0, 1.2), 0, 2.4, .9, run=1, happy=1, flip=True, k="dog")],
  [[0, 1.0, 5.6], [0, 1.0, 5.1]], [[0, .85, 2.2], [0, .85, 2.2]], 40, tr="swipe", swipe={"kind": "leaves", "dir": 1}, music="koto", o={"label": "A DOG", "labelAt": "@L06.1"})
J("@L06.2", "peachRoad", [D("jp22Monkey", 0, 0, 2.4, 1.0, hop=1, wave=1, k="mk")],
  [[0, .7, 4.6], [0, .7, 4.2]], [[0, .45, 2.4], [0, .45, 2.4]], 40, sfx=[["boing", .1]], o={"label": "A MONKEY", "labelAt": 0})
J("@L06.3", "peachRoad", [D("jp22Pheasant", A(-1.0, .1, 0, 1.0, "o"), K([0, .9], [1.0, 0], e="o"), 2.8, 2.6, fly=1, k="ph")],
  [[0, .9, 5.0], [0, .8, 4.7]], [[0, .55, 2.8], [0, .45, 2.8]], 40, sfx=[["whoosh", 0]], o={"label": "A PHEASANT", "labelAt": 0})
J("@L06.4", "peachRoad", [MOMO(-.2, 2.2, expr="happy", acts=[[0, "present"]], face=[1, 2.2]), D("jp22Dango", .25, .9, 2.45, .5, n=K([0, 3], [1.0, 1], e="lin"), k="dg2"),
      D("jp22Dog", .9, 0, 2.6, .8, happy=1, flip=True, k="dog"), D("jp22Monkey", 1.5, 0, 2.0, .8, k="mk"), D("jp22Pheasant", -1.1, 0, 2.0, .8, k="ph")],
  [[0, 1.0, 6.4], [0, 1.0, 5.9]], [[.2, .75, 2.2], [.2, .75, 2.2]], 44, sfx=[["pop", .3], ["pop", .7]], o={"label": "1 DUMPLING EACH", "labelAt": "@L06.5", "establish": 1})
# a pheasant wing sweeps across -> Mio laughing
J("L07", "peachRoad", [MIO(-.3, 4.4, [[0, "laugh"], ["@L07.1", "point"]], [[0, "laugh"]], [[0, "laugh", 1.6]], look=(.4, 0)), KON(.42, 4.6, [[0, "smug"]], [[.3, "paw", 1.0]])],
  [[0, .85, 7.2], [0, .85, 6.7]], [[0, .8, 4.4], [0, .8, 4.4]], 40, tr="swipe", swipe={"kind": "wing", "dir": -1, "col": "#2a7a5a"}, sfx=[["laugh_crowd", .3]], o={"label": "AN ARMY FOR SNACKS", "labelAt": "@L07.1"})

# ---------------- an ink brush wipes onto the island: the battle
J("L08", "oniIsle", [MOMO(A(-1.6, -.4, 0, 1.0), 1.6, y=IY, expr="determined", run=1, acts=[[1.0, "showoff"]]), D("jp22Dog", A(-2.4, -.9, 0, 1.0), IY, 2.0, .8, run=1, k="dog"),
      D("jp22Monkey", A(-2.0, .2, 0, 1.0), IY, 1.2, .8, hop=1, k="mk"), D("jp22Pheasant", A(-2.6, .9, 0, 1.0), IY + 1.4, 1.4, .8, fly=1, k="ph")],
  [[0, 2.2, 6.2], [0, 2.0, 5.6]], [[0, 1.8, 0], [0, 1.9, 0]], 46, tr="swipe", swipe={"kind": "ink", "dir": 1}, music="taiko", sfx=[["drum", 0], ["crowd", .4]], o={"label": "STORMED THE ISLAND", "labelAt": "@L08.1", "establish": 1})
J("@L08.1", "oniIsle", [C("oniGreen", 0, -.4, 1.5, y=IY, expr="scared", acts=[[0, "scared", {"n": 2}]])],
  [[0, 2.0, 2.6], [0, 1.9, 2.3]], [[0, 1.9, -.4], [0, 1.9, -.4]], 40, hand=.05, sfx=[["sting", 0]])
J("@L08.2", "oniIsle", [MOMO(-.55, -.6, y=IY, expr="fierce", acts=[[0, "punch"], [.5, "kick"]], face="or"), C("oniRed", .6, -.9, 2.3, y=IY, expr="pain", acts=[[.1, "hit"], [.6, "stagger"]], k="or", face="mt"),
      D("jp22Monkey", 1.2, IY + 1.1, -.4, .6, hop=1, k="mk")],
  [[0, 2.2, 3.4], [0, 2.1, 3.0]], [[0, 2.2, -.7], [0, 2.2, -.7]], 44, hand=.05, sfx=[["kick", .1], ["smash", .55]], o={"hits": [[.1, [.5, 2.6, -.8], 1.1, "#ffd8a0"], [.55, [.5, 2.0, -.8], 1.2, "#ffffff"]]})
J("@L08.3", "oniIsle", [C("oniRed", -.7, -1.4, 2.3, y=IY, expr="cry", acts=[[0, "bow", {"n": 2}]], k="or"), C("oniGreen", .5, -1.0, 1.5, y=IY, expr="cry", acts=[[.2, "bow"]]),
      MOMO(1.3, .4, y=IY, expr="happy", acts=[[.4, "cheer"]]), D("jp22Treasure", -.1, IY, .6, 1.2, k="tr")],
  [[0, 2.4, 5.0], [0, 2.3, 4.5]], [[0, 1.9, -.4], [0, 1.9, -.4]], 46, sfx=[["shine", "@L08.4"], ["cheer", "@L08.4"]], o={"label": "TREASURE", "labelAt": "@L08.4", "establish": 1})

# ---------------- a cloud swipe -> Mio and Kon at the farmhouse
J("L09", "farmhouse", [MIO(-.3, 1.8, [[0, "chin"], ["@L09.1", "raise"]], [[0, "worry"], ["@L09.1", "neutral"]], [["@L09.1", "lean", 1.0, {"a": .12}]], look=(.4, -.2)), KON(.42, 2.0, [[0, "smug"]], [[.3, "paw", .8]])],
  [[0, .85, 4.6], [0, .85, 4.1]], [[0, .8, 1.8], [0, .8, 1.8]], 40, tr="swipe", swipe={"kind": "cloud", "dir": -1}, music="koto")
J("L10", "farmhouse", [D("jp22Peach", 0, .58, -.6, 1.0, k="pk"), C("oldWoman", -1.0, -.3, 1.35, expr="smile", acts=[["@L10.1", "nod"]], k="ow", face=[1, -.6]), C("oldMan", 1.0, -.3, 1.75, expr="think", acts=[["@L10.1", "cross"]], k="om", face=[-1, -.6])],
  [[0, 1.5, 4.6], [0, 1.4, 4.1]], [[0, .85, -.6], [0, .85, -.6]], 44, o={"gray": .55, "label": "THE OLDER VERSIONS", "labelAt": .1, "establish": 1})
J("@L10.1", "farmhouse", [C("oldMan", .1, -.3, 1.75, expr="serious", acts=[["@cuts", "cross"]], k="om")],
  [[0, 1.6, 2.4], [0, 1.55, 2.1]], [[0, 1.45, -.3], [0, 1.45, -.3]], 38, o={"gray": .55})
J("@L10.3", "farmhouse", [D("jp22Peach", 0, .58, -.6, 1.0, bite=K([0, 0], [.3, 1]), k="pk"), C("oldWoman", -.65, -.3, 1.35, expr="happy", acts=[[0, "eat", {"n": 2}]], k="ow"), C("oldMan", .7, -.3, 1.75, expr="happy", acts=[[.1, "eat", {"n": 2}]], k="om")],
  [[0, 1.3, 3.4], [0, 1.3, 3.0]], [[0, .95, -.5], [0, .95, -.5]], 42, sfx=[["pop", .2], ["pop", .6]], o={"gray": .4, "label": "THEY EAT IT", "labelAt": .1})
# a flash: young again (same clothes, young faces)
J("L11", "farmhouse", [C("youngWife", -.6, -.3, 1.6, expr="excited", acts=[[0, "doubletake"], [.6, "cheer", {"n": 2}]], k="yw", face=[1, -.3]), C("youngHusband", .7, -.3, 1.78, expr="excited", acts=[[0, "flex"]], k="yh", face=[-1, -.3])],
  [[0, 1.3, 4.0], [0, 1.3, 3.6]], [[0, 1.0, -.3], [0, 1.0, -.3]], 42, tr="flash", sfx=[["sparkle", 0], ["chime", .1]], o={"label": "YOUNG AGAIN", "labelAt": "@L11.1", "hits": [[.05, [0, 1.4, -.2], 1.6, "#fff4c8", "soft"]]})
J("@L11.2", "farmhouse", [C("youngWife", -.55, -.3, 1.6, expr="sheepish", acts=[[0, "sheepish"]], k="yw", face=[1, -.3]), C("youngHusband", .6, -.3, 1.78, expr="sheepish", acts=[[.2, "sheepish"]], k="yh", face=[-1, -.3]),
      C("babyMomo", 0, .1, .62, expr="happy", acts=[["@L11.3", "cheer", {"n": 2}]], k="bb")],
  [[0, 1.2, 3.8], [0, 1.2, 3.4]], [[0, .9, -.2], [0, .9, -.2]], 42, sfx=[["boing", "@L11.3"]], o={"hits": [[.2, [0, 2.1, -.2], .5, "#ff90b0", "soft"]]})
J("L12", "farmhouse", [MIO(-.05, 1.8, [[0, "gasp"]], [[0, "shock"]], [[0, "jump", .55]], look=(0, 0)), KON(.48, 1.4, [[0, "wide"]], [[0, "hop", .4]], look=(-1, 0))],
  [[0, .9, 4.8], [0, .9, 4.3]], [[0, .85, 1.6], [0, .85, 1.6]], 40, hand=.04, sfx=[["boing", 0]], o={"label": "A YOUTH POTION", "labelAt": .2})

# ---------------- whip to the schoolroom; portal into the textbook picture
J("L13", "classroom", [C("teacher", -1.6, -2.4, 1.75, expr="serious", acts=[[0, "point", {"n": 2}]], face=[1, -3.9]), C("pupilBoy", .2, 1.0, 1.15, expr="neutral", acts=[[.5, "nod"]]), C("pupilGirl", 1.9, 1.0, 1.1, expr="smile", acts=[[.8, "cheer"]])],
  [[.4, 2.2, 6.2], [.2, 2.0, 5.6]], [[0, 1.8, -2], [0, 1.9, -2]], 46, tr="whip", sfx=[["bell", .1]], o={"label": "THE LATE 1800s", "labelAt": .1, "establish": 1})
J("@L13.2", "classroom", [C("teacher", -.2, -1.8, 1.75, expr="smile", acts=[[0, "present"], [.6, "nod"]])],
  [[.3, 1.6, 1.0], [.25, 1.6, .6]], [[0, 1.45, -1.8], [0, 1.45, -1.8]], 38, o={"label": "SWAPPED", "labelAt": .1})
J("@L13.1", "classroom", [C("pupilGirl", -.45, 1.0, 1.1, expr="happy", acts=[[0, "present"]], k="pg"), D("jp22Book", .2, .66, 1.2, .9, k="bk")],
  [[0, 1.5, 3.4], [0, 1.45, 3.0]], [[0, .85, 1.1], [0, .85, 1.1]], 40, o={"label": "SCHOOL TEXTBOOKS", "labelAt": .1})
J("@L13.3", "farmhouse", [D("jp22Peach", 0, .58, -.6, 1.0, cut=1, k="pk"), C("babyMomo", 0, -.55, .75, y=.62, expr="happy", acts=[[0, "cheer", {"n": 3}]], k="bb")],
  [[0, 1.15, 1.35], [0, 1.1, 1.15]], [[0, .95, -.6], [0, .95, -.6]], 40, tr="portal", portal={"on": "bk", "hy": .45, "dx": -.12, "r": 60, "shape": "rect", "aspect": 1.2, "dur": .7, "rim": "#f6e6c0"},
  sfx=[["sparkle", .1]], o={"label": "KID FRIENDLY", "labelAt": "@L13.5"})
J("L14", "classroom", [MIO(-.35, 4.6, [[0, "laugh"], ["@L14.2", "cover"]], [[0, "laugh"], ["@L14.2", "smug"]], [[0, "laugh", 1.2]], look=(.4, -.2)), KON(.45, 4.8, [[0, "smug"]], [[.3, "paw", 1.0]])],
  [[0, .85, 7.4], [0, .85, 6.9]], [[0, .8, 4.6], [0, .8, 4.6]], 40, tr="swipe", swipe={"kind": "smoke", "dir": 1}, o={"label": "TOO SPICY FOR SCHOOL", "labelAt": "@L14.2"})
# a cloud swipe to the island: the demons blush
J("L15", "oniIsle", [C("oniRed", -.5, -.6, 2.3, y=IY, expr="sheepish", acts=[[0, "sheepish"]], k="or"), C("oniBlue", .7, -1.0, 2.2, y=IY, expr="sheepish", acts=[[.2, "turnaway"]])],
  [[0, 2.4, 3.6], [0, 2.4, 3.2]], [[0, 2.5, -.7], [0, 2.5, -.7]], 44, tr="swipe", swipe={"kind": "cloud", "dir": 1, "col": "#f6c8d0"}, sfx=[["sting", .5]],
  o={"hits": [[.3, [-.5, 3.2, -.5], .45, "#ff7a9a", "soft"], [.5, [.7, 3.0, -.9], .45, "#ff7a9a", "soft"]]})

save("episodes/jp22-momotaro.shots.json", title={"text": "MOMOTARO WASN'T", "sub": "BORN FROM A PEACH?!", "until": "L02"},
     gaps={"L03": .2, "L05": .2, "L06": .25, "L08": .2, "L09": .3, "L10": .2, "L11": .2, "L13": .3, "L14": .2, "L15": .15})
