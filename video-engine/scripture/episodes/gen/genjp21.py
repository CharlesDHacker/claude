# JP21 shot list: the kappa, the river imp with a dish of water on its head, and why cucumber sushi is called a kappa roll.
# Same host acting layer as JP19/JP20 (snap poses, ek expressions, ak body actions); guests are paper dolls on 3D-skeleton legs
# (art/jp21paper.js); props are 'draw' actors (jp21Maki, jp21Cucumber, jp21Orb). The river runs along x: water at y = -0.35
# between z = -3.2 and 3.2; people stand on the near bank (z > 3.6). A kappa in the water stands at a negative y.
# Run: python3 episodes/gen/genjp21.py && python3 tools/timeline.py episodes/jp21-kappa.lines.json episodes/jp21-kappa.shots.json audio/jp21/lines build/jp21.timed.json build/jp21.voice.wav
import json
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
import math
def _num(v):
    if isinstance(v, (int, float)): return v
    if isinstance(v, dict): return v.get("a") if "a" in v else v["k"][0][1] if not isinstance(v["k"][0][1], list) else v["k"][0][1]
    return 0
def fit_cam(d, margin=1.04):
    """Dolly each camera key back along its view line until every actor fits the 9:16 frame sideways (same rule as tools/frame_fit.py)."""
    C = d["cam3"]; hh = math.tan(math.radians(C["fov"] / 2)) * 9 / 16
    for end in range(len(C["p"])):
        p = [_num(x) for x in C["p"][end]]; l = [_num(x) for x in C["l"][end]]
        f = [l[k] - p[k] for k in range(3)]; n = math.hypot(*f); f = [x / n for x in f]; r = [f[2], 0, -f[0]]; rn = math.hypot(*r) or 1; r = [-x / rn for x in r]
        need = 0
        for a in d["o"]["actors"]:
            q = [_num(x) for x in a["p"]]; h = _num(a.get("h", 1.6)); w = {"kon": .55, "mio": .35}.get(a["type"], .3) * h / 1.6 * (1.6 if a["type"] == "kon" else 1)
            dd = [q[k] - p[k] for k in range(3)]; z = sum(dd[k] * f[k] for k in range(3)); x = sum(dd[k] * r[k] for k in range(3))
            if z > .3: need = max(need, (abs(x) + w) * margin / hh - z)
        if need > 0: C["p"][end] = [round(p[k] - f[k] * need, 3) for k in range(3)]
S = []
NIGHT = ("riverDusk", "underwater")
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, o=None, **kw):
    oo = {"set": set_, "actors": actors, "bloom": .2 if set_ in NIGHT else .26}; oo.update(o or {})   # modest bloom keeps the picture crisp
    d = {"at": at, "scene": "p3d", "o": oo, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); fit_cam(d); S.append(d)
def C(c, x, z=0, h=1.7, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h, "skel": 1}, **k)
def D(fn, x, y, z, h=1.0, **k): return dict({"type": "draw", "fn": fn, "k": k.pop("k", fn), "p": [x, y, z], "h": h}, **k)
def MIO(x, z, poses=None, ek=None, ak=None, look=(1, 0), h=1.1, **k):
    d = {"type": "mio", "p": [x, 0, z], "h": h, "snap": 1, "look": list(look), "poses": poses or [[0, "down"]], "ek": ek or [[0, "neutral"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
def KON(x, z, ek=None, ak=None, look=(-1, -.2), h=.72, flip=True, **k):
    d = {"type": "kon", "p": [x, 0, z], "h": h, "flip": flip, "look": list(look), "ek": ek or [[0, "calm"]]}
    if ak: d["ak"] = ak
    d.update(k); return d
KH = 1.25   # kappa height (child-sized)
def KAP(x, z, y=0, dry=False, **k): return C("kappaDry" if dry else "kappa", x, z, KH, y=y, k=k.pop("k", "kp"), **k)

# ---------------- cold open: the sushi bar (title over it)
J("L01", "sushiBar", [C("chef", .2, -2.0, 1.75, expr="smile", acts=[[0, "present"], ["@L01.1", "point"]]), D("jp21Maki", .2, 1.12, -1.05, .7, k="maki"),
      MIO(-.42, 1.4, [[0, "down"], ["@L01.0", "point"], ["@L01.1", "chin"]], [[0, "smile"], ["@L01.1", "worry"]], [["@L01.1", "lean", 1.2, {"a": .12}]], look=(.6, -.4)),
      KON(.5, 1.6, [[0, "calm"]], [[.4, "wag", 1.6]], look=(-1, -.3))],
  [[.2, 1.2, 6.4], [0, 1.1, 5.4]], [[0, 1.1, -.5], [0, 1.0, -.5]], 44, music="koto", sfx=[["chime", .1]], o={"dof": .2, "establish": 1})
J("@L01.1", "sushiBar", [D("jp21Maki", 0, 1.12, -1.05, .8, k="maki")],
  [[.3, 1.6, .6], [.1, 1.45, .2]], [[0, 1.2, -1.1], [0, 1.2, -1.1]], 40, sfx=[["pop", .1]], o={"label": "KAPPA-MAKI", "labelAt": .1})
J("L02", "sushiBar", [KON(.15, 1.6, [[0, "smug"], ["@L02.1", "serious"]], [[0, "paw", 1.2]], look=(1, -.3), flip=False, h=.8)],
  [[0, .7, 4.0], [0, .7, 3.5]], [[0, .55, 0], [0, .6, 0]], 38)
J("@L02.1", "riverDusk", [], [[0, 1.6, 6], [0, 1.2, 5]], [[0, -.3, 0], [0, -.3, 0]], 46, tr="whip", music="kotodread", sfx=[["wind", 0], ["growl", .3]], o={"ripple": [0, 0], "label": "A RIVER MONSTER", "labelAt": .1})
J("@L02.2", "riverDusk", [KAP(0, .6, y=K([0, -1.6], [1.0, -.55], e="o"), expr="angry", acts=[[.4, "glint"]])],
  [[0, .2, 3.4], [0, .3, 3.0]], [[0, .3, .6], [0, .4, .6]], 42, sfx=[["boom", .1]], o={"ripple": [0, .6], "splash": .1})

# ---------------- what a kappa is
J("L03", "riverDusk", [KAP(0, 4.2, expr="smug", acts=[[0, "jump"], [.7, "showoff"]])],
  [[0, 1.0, 7.6], [0, .9, 6.8]], [[0, .7, 4], [0, .7, 4]], 44, tr="whip", sfx=[["shine", .4]], o={"label": "THE KAPPA", "labelAt": .2})
J("@L03.1", "riverDusk", [KAP(-.4, 4.2, expr="smug", face=[1, 4.2]), C("swimBoy", .42, 4.3, 1.22, expr="shock", acts=[[.1, "doubletake"]], face=[-1, 4.2])],
  [[0, .8, 7.0], [0, .8, 6.6]], [[0, .65, 4.2], [0, .65, 4.2]], 40, o={"label": "CHILD-SIZED", "labelAt": .1})
J("@L03.2", "riverDusk", [KAP(0, 4.2, expr="grin", acts=[[0, "jump"], [.6, "jump"]])],
  [[0, .9, 6.4], [0, .9, 5.9]], [[0, .9, 4.2], [0, .9, 4.2]], 40, sfx=[["boing", .2], ["boing", .8]], o={"label": "FROG-GREEN", "labelAt": .05})
J("@L03.3", "riverDusk", [KAP(0, 4.2, expr="smug", acts=[[0, "turnaway"], [.9, "look"]])],
  [[.8, .8, 6.0], [.6, .8, 5.6]], [[0, .7, 4.2], [0, .7, 4.2]], 40, sfx=[["whoosh", 0]], o={"label": "A TURTLE SHELL", "labelAt": .1})
J("@L03.4", "riverDusk", [KAP(0, 4.2, expr="happy", acts=[[.2, "nod"]])],
  [[0, 2.0, 5.4], [0, 1.9, 5.0]], [[0, 1.15, 4.2], [0, 1.15, 4.2]], 40, sfx=[["shine", .2]], o={"label": "A DISH OF WATER", "labelAt": "@L03.5", "hits": [["@L03.5", [0, 1.3, 4.3], .3, "#bfe8ff", "soft"]]})

# ---------------- it drags swimmers under
J("L04", "riverDusk", [KAP(-.3, -.6, y=-1.05, expr="sly", acts=[[0, "look", {"n": 2}]]), C("swimBoy", .75, -1.8, 1.22, y=-.75, expr="happy", acts=[[.2, "cheer"]], k="sb")],
  [[.2, .35, 2.6], [.2, .3, 2.1]], [[.2, -.2, -1.2], [.2, -.2, -1.2]], 42, sfx=[["wind", 0]], o={"ripple": [-.3, -.6], "dof": .2, "establish": 1})
J("@L04.1", "riverDusk", [C("swimBoy", 0, -.4, 1.22, y=-.72, expr="happy", acts=[[0, "cheer", {"n": 2}]], k="sb")],
  [[0, .2, 2.4], [0, .15, 2.0]], [[0, .1, -.4], [0, .1, -.4]], 40, o={"ripple": [0, -.4]})
J("@L04.2", "riverDusk", [C("swimBoy", 0, -.4, 1.22, y=-.72, expr="scared", acts=[[0, "stagger"], [.3, "scared", {"n": 2}]], k="sb", shake=.6)],
  [[0, .15, 2.2], [0, .1, 1.9]], [[0, .1, -.4], [0, .1, -.4]], 40, hand=.05, sfx=[["sting", 0]], o={"ripple": [0, -.4], "splash": 0, "hits": [[0, [0, -.3, -.3], .9, "#e8f4ff"]]})
J("@L04.3", "underwater", [C("swimBoy", 0, 0, 1.22, y=K([0, 3.6], [1.4, 1.4], e="o"), expr="scared", acts=[[0, "scared", {"n": 3}]], k="sb"), KAP(.3, -.4, y=K([0, 1.0], [1.4, .1], e="o"), expr="angry", acts=[[0, "grab"]])],
  [[0, 2.4, 5.0], [0, 1.8, 4.4]], [[0, 2.4, 0], [0, 1.4, 0]], 46, sfx=[["whoosh", 0]], o={"label": "DRAGGED UNDER", "labelAt": .2, "establish": 1})
J("L05", "riverDusk", [MIO(-.05, 4.6, [[0, "gasp"]], [[0, "shock"]], [[0, "jump", .55]], look=(0, 0)), KON(.48, 4.0, [[0, "wide"]], [[0, "shrink", .8]], look=(-1, 0))],
  [[0, .9, 7.8], [0, .9, 7.2]], [[0, .85, 4.4], [0, .85, 4.4]], 40, hand=.04, sfx=[["boing", 0]])

# ---------------- the magic ball
J("L06", "riverDusk", [KON(.1, 4.4, [[0, "smug"], ["@L06.2", "smile"]], [[0, "paw", 1.0], ["@L06.2", "lean", 1.0]], look=(1, -.2), flip=False, h=.8)],
  [[0, .65, 7.0], [0, .65, 6.5]], [[0, .55, 4.4], [0, .55, 4.4]], 38)
J("@L06.1", "riverDusk", [D("jp21Orb", 0, .7, 4.4, 1.0)],
  [[0, 1.0, 6.6], [0, 1.0, 6.1]], [[0, 1.0, 4.4], [0, 1.0, 4.4]], 38, sfx=[["shine", .05]], o={"label": "THE SHIRIKODAMA", "labelAt": .05})
J("@L06.2", "riverDusk", [MIO(-.05, 4.6, [[0, "behind"]], [[0, "shock"]], [[0, "jump", .5], [.5, "shiver", 1.0]], look=(0, 0))],
  [[0, .8, 7.0], [0, .8, 6.6]], [[0, .8, 4.6], [0, .8, 4.6]], 38, hand=.04, sfx=[["boing", 0]])
J("L07", "riverDusk", [MIO(-.3, 4.6, [[0, "cheeks"]], [[0, "shock"]], [[0, "jump", .5]], look=(.4, 0)), KON(.42, 4.8, [[0, "laugh"]], [[0, "laugh", 1.2]])],
  [[0, .85, 7.4], [0, .85, 6.9]], [[0, .8, 4.6], [0, .8, 4.6]], 40, sfx=[["laugh_crowd", .2]])

# ---------------- the weakness
J("L08", "riverDusk", [KAP(0, 4.2, expr="smug", acts=[[0, "flex"]])],
  [[0, .9, 6.8], [0, .9, 6.2]], [[0, .8, 4.2], [0, .8, 4.2]], 40, sfx=[["braam", "@L08.1"]], o={"label": "ONE WEAKNESS", "labelAt": "@L08.1"})
J("@L08.2", "riverDusk", [KAP(0, 4.2, expr="worry", lean=K([0, 0], [.8, .35]), acts=[[0, "scared"]])],
  [[0, 1.9, 5.6], [0, 1.8, 5.2]], [[0, 1.1, 4.2], [0, 1.1, 4.2]], 40, sfx=[["whistle_fall", .4], ["pop", .8]], o={"hits": [[.8, [.25, 1.2, 4.3], .5, "#bfe8ff"], [.95, [.45, .9, 4.3], .35, "#bfe8ff", "soft"]]})
J("@L08.3", "riverDusk", [KAP(0, 4.2, dry=True, expr="pain", acts=[[0, "stagger"], [.8, "collapse"]])],
  [[0, .9, 6.6], [0, .7, 6.0]], [[0, .7, 4.2], [0, .5, 4.2]], 40, sfx=[["shrink", 0]], o={"hits": [[0, [0, 1.3, 4.3], .7, "#bfe8ff"]], "label": "NO STRENGTH", "labelAt": .3})

# ---------------- manners: the bow
J("L09", "village", [KAP(.2, 4.4, expr="happy", acts=[[0, "bow"], [1.0, "bow"]])],
  [[0, 1.0, 7.4], [0, .9, 6.8]], [[0, .7, 4.4], [0, .7, 4.4]], 42, tr="whip", music="koto", sfx=[["bell", .1]], o={"label": "EXTREMELY POLITE", "labelAt": "@L09.1"})
J("@L09.2", "village", [C("merchant", -.7, 4.6, 1.75, expr="scared", acts=[[0, "doubletake"]], face="kp2"), KAP(.6, 4.2, expr="sly", k="kp2", face=[-1, 4.6], acts=[[.3, "point"]])],
  [[0, 1.2, 8.4], [0, 1.1, 7.8]], [[0, .9, 4.4], [0, .9, 4.4]], 44, sfx=[["sting", 0]])
J("@L09.3", "village", [C("merchant", -.6, 4.6, 1.75, expr="calm", acts=[[0, "bow"]], face="kp2"), KAP(.6, 4.2, expr="shock", k="kp2", face=[-1, 4.6])],
  [[.4, .9, 7.6], [.3, .9, 7.2]], [[0, .85, 4.4], [0, .85, 4.4]], 42)
J("L10", "village", [C("merchant", -.6, 4.6, 1.75, expr="sly", face="kp2"), KAP(.6, 4.2, expr="happy", k="kp2", face=[-1, 4.6], acts=[[0, "bow"]])],
  [[.2, .9, 7.2], [.2, .9, 6.8]], [[.2, .8, 4.4], [.2, .8, 4.4]], 42)
J("@L10.1", "village", [KAP(0, 4.2, dry=True, expr="shock", lean=.5, acts=[[0, "doubletake"]], k="kp2")],
  [[0, 1.9, 5.8], [0, 1.8, 5.4]], [[0, .9, 4.2], [0, .9, 4.2]], 40, sfx=[["whistle_fall", 0]], o={"hits": [[0, [0, 1.0, 4.4], .9, "#bfe8ff"], [.2, [.2, .4, 4.5], .6, "#bfe8ff", "soft"]]})
J("@L10.2", "village", [KAP(.5, 4.2, dry=True, expr="pain", acts=[[0, "stagger"], [.4, "collapse"]], k="kp2"), C("merchant", -.6, 4.6, 1.75, expr="laugh", acts=[[.4, "cheer", {"n": 2}]], face="kp2")],
  [[0, 1.0, 7.6], [0, .9, 7.0]], [[0, .8, 4.4], [0, .7, 4.4]], 42, sfx=[["crash", .4]], o={"hits": [[.5, [.5, .2, 4.3], .8, "#ffd8a0"]]})
J("L11", "village", [MIO(-.3, 4.6, [[0, "clap"], ["@L11.1", "laugh"]], [[0, "happy"], ["@L11.1", "laugh"]], [[0, "bounce", 1.0], ["@L11.1", "laugh", 1.2]], look=(.4, 0)), KON(.42, 4.8, [[0, "smug"]], [[.3, "paw", 1.0]])],
  [[0, .85, 7.4], [0, .85, 6.9]], [[0, .8, 4.6], [0, .8, 4.6]], 40, o={"label": "MANNERS", "labelAt": "@L11.1"}, sfx=[["pop", "@L11.1"]])

# ---------------- cucumbers
J("L12", "riverDusk", [KAP(-.2, 4.2, expr="happy", acts=[[0, "eat", {"n": 3}]]), D("jp21Cucumber", .15, .55, 4.35, .7, rot=-1.2, k="cu0")],
  [[0, .9, 6.4], [0, .9, 5.9]], [[0, .8, 4.2], [0, .8, 4.2]], 40, tr="whip", music="koto", sfx=[["pop", .2]], o={"label": "CUCUMBERS", "labelAt": .1})
J("@L12.1", "riverDusk", [KAP(0, 4.2, expr="smug", acts=[[0, "turnaway"]]), C("swimBoy", -.8, 4.5, 1.22, expr="confused", acts=[[.2, "shrug"]], face="kp")],
  [[0, 1.0, 7.4], [0, 1.0, 7.0]], [[-.3, .75, 4.3], [-.3, .75, 4.3]], 42, sfx=[["sadtrombone", .3]], o={"label": "> PEOPLE", "labelAt": .1})
J("@L12.2", "village", [C("mother", -.5, 4.4, 1.62, expr="worry", acts=[[0, "think"]]), C("farmer", .55, 4.2, 1.82, expr="determined", acts=[[.3, "nod"]], face=[-1, 4.4])],
  [[0, 1.3, 8.2], [0, 1.2, 7.6]], [[0, 1.0, 4.3], [0, 1.0, 4.3]], 44)
J("@L12.3", "village", [D("jp21Cucumber", 0, .9, 4.4, 1.2, name="TARO", k="cu1")],
  [[0, 1.1, 5.8], [0, 1.1, 5.4]], [[0, 1.05, 4.4], [0, 1.05, 4.4]], 38, sfx=[["tick", .2]], o={"label": "THEIR KIDS' NAMES", "labelAt": .05})
J("@L12.4", "village", [C("mother", -.4, 4.4, 1.62, expr="smile", acts=[[0, "present"]]), C("girl", .35, 4.6, 1.05, expr="happy", acts=[[.2, "cheer"]]), D("jp21Cucumber", -.05, .95, 4.6, .55, name="HANA", k="cu2")],
  [[0, 1.0, 7.0], [0, 1.0, 6.5]], [[0, .85, 4.5], [0, .85, 4.5]], 40)
J("@L12.5", "village", [C("farmer", .2, 4.4, 1.82, expr="determined", acts=[[0, "present"]], face=[0, 0]), D("jp21Cucumber", A(.4, 0, 0, 1.2), A(1.4, -.3, 0, 1.2, "i"), A(4.2, .5, 0, 1.2), .5, name="TARO", k="cu3")],
  [[2.6, 1.2, 7.0], [2.2, 1.1, 6.4]], [[.2, .6, 2.0], [.2, .4, 1.5]], 46, sfx=[["whoosh", .1], ["pop", 1.2]], o={"ripple": [0, .5], "splash": 1.2, "label": "INTO THE RIVER", "labelAt": .2, "establish": 1})
J("L13", "riverDusk", [KAP(-.3, .2, y=K([0, -1.6], [.8, -.6], e="o"), expr="happy", acts=[[.8, "eat", {"n": 2}]]), D("jp21Cucumber", .15, -.3, .25, .5, name="TARO", float=1, k="cu3")],
  [[0, .4, 3.4], [0, .35, 3.0]], [[0, 0, .2], [0, 0, .2]], 40, sfx=[["pop", .8]], o={"ripple": [0, .2]})
J("@L13.2", "riverDusk", [C("girl", -.2, 4.4, 1.05, expr="happy", acts=[[0, "cheer", {"n": 2}]]), C("grandma", .5, 4.2, 1.35, expr="smile", acts=[[.3, "nod"]])],
  [[0, .9, 7.0], [0, .9, 6.5]], [[0, .7, 4.3], [0, .7, 4.3]], 40, o={"label": "SAFE", "labelAt": .1}, sfx=[["chime", .1]])

# ---------------- today
J("L14", "sushiBar", [C("chef", .2, -2.0, 1.75, expr="happy", acts=[[0, "present"]]), D("jp21Maki", .2, 1.12, -1.05, .7, k="maki"),
      MIO(-.42, 1.4, [[0, "gasp"], [.8, "point"]], [[0, "wide"], [.8, "happy"]], [[0, "hop", .4]], look=(.6, -.4)), KON(.5, 1.6, [[0, "smug"]], [[.4, "wag", 1.4]], look=(-1, -.3))],
  [[0, 1.2, 6.0], [0, 1.1, 5.2]], [[0, 1.05, -.5], [0, 1.0, -.5]], 44, tr="whip", music="koto", sfx=[["chime", 0]], o={"label": "KAPPA-MAKI", "labelAt": "@L14.1", "dof": .2, "establish": 1})
J("@L14.2", "riverToday", [MIO(-.6, 3.6, [[0, "point"]], [[0, "smile"]], look=(-.6, -.6)), KON(.35, 3.8, [[0, "calm"]], [[.3, "wag", 1.4]], look=(-1, -.4))],
  [[.8, 1.1, 8.0], [.5, 1.2, 7.0]], [[-1, 1.5, 2.6], [-1.2, 1.7, 2.6]], 46, tr="whip", sfx=[["bell", 0]])
J("@L14.3", "riverToday", [], [[-1.8, 2.1, 4.6], [-1.8, 2.2, 4.0]], [[-1.8, 2.2, 2.6], [-1.8, 2.2, 2.6]], 40, sfx=[["sting", .1]], o={"label": "KAPPA WARNING", "labelAt": .1})
J("L15", "riverToday", [MIO(-.25, 3.8, [[0, "chin"], ["@L15.2", "present"]], [[0, "smug"], ["@L15.2", "laugh"]], [["@L15.2", "lean", 1.0, {"a": .3}]], look=(.4, -.3)), D("jp21Cucumber", .35, .75, 3.9, .5, k="cu4")],
  [[0, .85, 6.6], [0, .85, 6.1]], [[0, .8, 3.8], [0, .8, 3.8]], 40, o={"label": "A BOW + A SNACK", "labelAt": "@L15.2"}, sfx=[["pop", "@L15.2"]])
J("L16", "sushiBar", [KON(.1, 1.6, [[0, "smug"], [.5, "smile"]], [[0, "paw", .6], [.6, "wag", .8]], look=(1, -.2), flip=False, h=.8), D("jp21Maki", -.35, .55, 1.5, .5, bite=2, k="maki2")],
  [[0, .65, 3.9], [0, .65, 3.5]], [[0, .55, 1.5], [0, .55, 1.5]], 36, sfx=[["sting", .7]])

json.dump({"hostSnap": 1, "lead": .05, "tail": .7, "start": .2, "loop": True,
           "title": {"text": "CUCUMBER SUSHI IS", "sub": "NAMED AFTER A MONSTER?!", "until": "L02"},
           "gaps": {"L03": .25, "L05": .1, "L06": .2, "L08": .3, "L09": .3, "L11": .1, "L12": .3, "L14": .3, "L15": .2, "L16": .15},
           "shots": S}, open("episodes/jp21-kappa.shots.json", "w"), indent=0)
print(len(S), "shots")
