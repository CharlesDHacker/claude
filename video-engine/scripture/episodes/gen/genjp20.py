# JP20 shot list: the moon princess from the bamboo (Tale of the Bamboo Cutter) and how Mount Fuji got its name.
# Same host acting layer as JP19 (snap poses, ek expressions, ak body actions); guests are paper dolls on 3D-skeleton legs;
# story props are 'draw' actors from art/jp20paper.js (jp20Potion, jp20Letter, jp20Jewel, jp20Robe).
# Run: python3 episodes/gen/genjp20.py && python3 tools/timeline.py episodes/jp20-kaguya.lines.json episodes/jp20-kaguya.shots.json audio/jp20/lines build/jp20.timed.json build/jp20.voice.wav
import json
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, o=None, **kw):
    oo = {"set": set_, "actors": actors, "bloom": .2 if set_ in ("courtNight", "fujiNight", "stormSea") else .28}; oo.update(o or {})   # night sets: less bloom so the moon and lanterns stay crisp
    d = {"at": at, "scene": "p3d", "o": oo, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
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
PR = "ABCDE"
def PRINCES(z, acts=None, expr="smile", xs=(-2.2, 2.2), **k):
    return [C("prince" + PR[i], xs[0] + (xs[1] - xs[0]) * i / 4, z - .5 * (i % 2), 1.7, k=f"p{PR[i]}", expr=expr if isinstance(expr, str) else expr[i],
              acts=acts(i) if acts else None, ph=i * .9, **k) for i in range(5)]
GW = ["spear", None, None, "katana", None, "spear", None, "spear"]   # the weapon each guard variant carries
def ARCHERS(rows, z0, acts=None, expr="determined", xs=(-3, 3), **k):
    out = []
    for r in range(rows):
        for i in range(6):
            x = xs[0] + (xs[1] - xs[0]) * (i + .5 * (r % 2)) / 6
            n = r * 6 + i; v = (n * 5 + 3) % 8; out.append(C("archer" + (str(v) if v else ""), x, z0 - r * 1.4, [1.72, 1.85, 1.62, 1.7, 1.6, 1.8, 1.66, 1.68][v], **({"hold": GW[v]} if GW[v] else {}), k=f"a{r}{i}", expr=expr, acts=acts(r * 6 + i) if acts else None, ph=(r * 6 + i) * .6, **k))
    return out

# ---------------- cold open: Fuji at sunset, the hook (title over it)
J("L01", "fujiToday", [MIO(-.38, 3.2, [[0, "down"], ["@L01.1", "point"], ["@L01.2", "chin"]], [[0, "neutral"], ["@L01.1", "wide"], ["@L01.2", "worry"]], [["@L01.1", "hop", .4]], look=(.4, -.6)),
      KON(.4, 3.4, [[0, "calm"]], [[.3, "wag", 1.6]], look=(-1, -.3))],
  [[.2, .6, 8.2], [0, .9, 7.3]], [[0, 2.2, -20], [0, 1.4, 0]], 46, music="koto", sfx=[["chime", .1]], o={"dof": .22})
J("@L01.1", "fujiToday", [], [[0, 1.2, 10], [0, 2.2, 6]], [[0, 18, -150], [0, 24, -150]], 40, e="o", sfx=[["whoosh", 0]], o={"label": "MOUNT FUJI", "labelAt": .1})
J("@L01.2", "fujiToday", [MIO(-.2, 3.0, [[0, "chin"]], [[0, "worry"]], [[0, "lean", 1.2, {"a": .12}]], look=(.6, -.2)),
      D("jp20Potion", .32, .55, 3.1, .9, glow=.7)],
  [[.2, .8, 6.0], [.05, .8, 5.5]], [[.15, .75, 0], [.15, .8, 0]], 40, sfx=[["shine", .1]])
J("L02", "fujiToday", [KON(.2, 3.0, [[0, "smug"], ["@L02.1", "serious"]], [[0, "paw", 1.2]], look=(1, -.3), flip=False, h=.8),
      D("jp20Potion", -.35, .5, 3.0, .9, glow=1)],
  [[-.1, .6, 6.2], [0, .6, 5.7]], [[0, .55, 0], [0, .6, 0]], 38, o={"label": "THE ELIXIR OF ETERNAL LIFE", "labelAt": .15})
J("@L02.1", "fujiNight", [C("emperor", 0, 0, 1.8, expr="sad", acts=[[0, "look"]], look=[0, 1])],
  [[.4, 1.0, 4.8], [.2, 1.2, 4.0]], [[0, 1.5, 0], [0, 1.6, 0]], 42, music="hush", sfx=[["wind", 0]])
J("@L02.2", "fujiNight", [C("emperor", -.5, 0, 1.8, expr="sad", acts=[[0, "nod"]], face=[0, -2.4]), D("jp20Potion", 0, .2, -2.4, .7, glow=.5, float=0)],
  [[1.0, 1.0, 4.0], [.8, 1.1, 3.5]], [[-.25, 1.1, -1.2], [-.25, 1.2, -1.2]], 42, sfx=[["fire", 0], ["boom", .05]], o={"fire": 1, "bloom": .26, "hits": [[.05, [0, 1, -2.4], 1.4, "#ffb060"]]})

# ---------------- the shining bamboo
J("L03", "bamboo", [MIO(-.4, 5.6, [[0, "present"]], [[0, "smile"]], look=(0, -1), h=1.0), KON(.45, 5.8, [[0, "calm"]], [[.4, "wag", 1.4]], h=.66)],
  [[0, 3.4, 13], [0, 2.0, 10.4]], [[0, 4.0, -12], [0, 2.0, -2]], 50, e="o", tr="whip", music="legend", sfx=[["wind", 0]], o={"label": "1,000 YEARS AGO", "labelAt": .1, "glow": .15})
J("@L03.1", "bamboo", [C("bambooCutter", A(1.5, .5, 0, 1.0), 1.0, 1.7, expr="calm", walk=1, walkRate=5, k="bc", face=[0, -2], acts=[["@cutter", "nod"]])],
  [[1.2, 1.3, 5.4], [.8, 1.3, 4.8]], [[.8, 1.3, 0], [.5, 1.3, 0]], 44, o={"label": "A BAMBOO CUTTER", "labelAt": .2, "glow": .2})
J("@L03.2", "bamboo", [C("bambooCutter", .75, .8, 1.7, expr="shock", acts=[[0, "doubletake"], [.7, "point"]], k="bc", face=[0, -2])],
  [[-.5, 1.1, 4.6], [-.4, 1.3, 4.0]], [[.3, 1.7, -1], [.3, 2.0, -1]], 46, sfx=[["shine", 0], ["sting", .1]], o={"glow": 1, "bloom": .26, "hits": [[.05, [0, 1.2, -1.8], 1.6, "#fff0a0", "soft"]]})
J("@L03.3", "bamboo", [C("moonPrincess", 0, -1.6, .42, y=.55, expr="happy", acts=[[0, "cheer"]], k="tiny"),
      MIO(-.35, .2, [[0, "gasp"], [.6, "hug"]], [[0, "wide"], [.6, "happy"]], [[0, "jump", .45]], look=(.6, -.6), h=.9)],
  [[0, 1.0, 3.0], [0, .9, 2.5]], [[0, .8, -1.6], [0, .8, -1.6]], 40, sfx=[["chime", 0]], o={"establish": 1, "glow": 1, "bloom": .26, "dof": .22, "label": "A TINY GIRL", "labelAt": .3})
J("@L03.4", "bamboo", [C("bambooCutter", -.2, .2, 1.7, expr="happy", arms="offer", k="bc"), C("moonPrincess", -.21, .36, .26, y=.93, expr="smile", k="tiny", acts=[[.2, "wave"]])],
  [[-.1, 1.5, 2.9], [-.12, 1.45, 2.4]], [[-.1, 1.42, .2], [-.12, 1.42, .2]], 40, o={"glow": .6, "dof": .22, "hits": [[.3, [-.21, 1.1, .4], .35, "#fff4c8", "soft"]]}, sfx=[["pop", .3]])
J("L04", "hut", [C("moonPrincess", .3, 0, K([0, .6], ["@L04.1", 1.75], e="o"), expr="smile", k="mp", acts=[["@L04.1", "showoff"]]),
      C("oldWife", -.95, -.6, 1.6, expr="happy", acts=[[0, "cheer", {"n": 2}]]), C("bambooCutter", 1.05, -.4, 1.7, expr="shock", acts=[["@L04.1", "doubletake"]], k="bc")],
  [[0, 1.2, 6.6], [0, 1.4, 5.8]], [[0, 1.0, 0], [0, 1.4, 0]], 44, tr="whip", sfx=[["boing", 0], ["whoosh", "@L04.1"]], o={"establish": 1, "label": "3 MONTHS LATER", "labelAt": .1})
J("@L04.2", "hut", [C("moonPrincess", 0, 0, 1.75, expr="smile", k="mp", acts=[[0, "present"], [.8, "sheepish"]], halo=.6, haloY=.85)],
  [[0, 1.6, 3.4], [0, 1.6, 2.9]], [[0, 1.55, 0], [0, 1.6, 0]], 40, sfx=[["shine", 0]], o={"label": "JAPAN'S MOST BEAUTIFUL WOMAN", "labelAt": .1, "dof": .22})
J("L05", "hut", [MIO(-.1, 3.0, [[0, "gasp"]], [[0, "shock"]], [[0, "jump", .55]], look=(0, 0)), KON(.38, 2.6, [[0, "smug"]], [[.3, "paw", 1]], look=(-1, 0), flip=True)],
  [[0, .9, 6.4], [0, .9, 5.8]], [[0, .9, 0], [0, .9, 0]], 40, hand=.04, sfx=[["boing", 0]])

# ---------------- five princes, five impossible tasks
J("L06", "court", [*PRINCES(-.6, lambda i: [[.15 * i, "bow"]], expr="smile", xs=(-1.5, 1.5)), C("moonPrincess", 0, 2.4, 1.75, expr="calm", k="mp", look=[0, -1], face=[0, -1])],
  [[0, 2.6, 7.6], [0, 2.2, 6.6]], [[0, 1.2, -1], [0, 1.2, -1]], 46, tr="whip", music="kototaiko", sfx=[["drum", 0]], o={"label": "FIVE PRINCES", "labelAt": .2})
J("@L06.1", "court", [C("moonPrincess", 0, 0, 1.75, expr="sly", k="mp", acts=[[0, "think"], [.9, "point"]])],
  [[.3, 1.6, 3.6], [.1, 1.6, 3.0]], [[0, 1.55, 0], [0, 1.6, 0]], 40, o={"dof": .22})
J("@L06.2", "court", [*PRINCES(-.2, lambda i: [[.06 * i, "doubletake"]], expr="shock", xs=(-1.1, 1.1))],
  [[0, 1.6, 5.8], [0, 1.5, 5.2]], [[0, 1.5, -.4], [0, 1.5, -.4]], 46, hand=.04, sfx=[["sting", 0]], o={"establish": 1, "label": "IMPOSSIBLE", "labelAt": .1})
J("@L06.3", "court", [D("jp20Jewel", 0, .4, 0, 1.4), C("princeA", -.55, -.6, 1.7, k="pA", expr="worry", acts=[[0, "look"], [.6, "scared"]], face=[0, 0])],
  [[.2, 1.2, 4.2], [0, 1.2, 3.7]], [[-.2, 1.2, 0], [-.2, 1.2, 0]], 42, sfx=[["shine", 0]], o={"label": "A DRAGON'S JEWEL", "labelAt": .1, "bloom": .26})
J("L07", "court", [C("princeB", -.5, 0, 1.7, k="pB", expr="sly", acts=[[0, "present"]]), D("jp20Jewel", .15, .85, .3, 1.25, fake=1, k="fake"),
      C("moonPrincess", .85, -.6, 1.75, k="mp", expr="calm", face="pB")],
  [[0, 1.3, 4.9], [.2, 1.3, 4.4]], [[.2, 1.2, 0], [.2, 1.2, 0]], 42)
J("@L07.1", "court", [C("princeB", -.5, 0, 1.7, k="pB", expr="shock", acts=[[0, "sheepish"]]), D("jp20Jewel", .15, .85, .3, 1.25, fake=1, crack=K([0, 0], [.3, 1]), paint=1, k="fake"),
      C("moonPrincess", .85, -.6, 1.75, k="mp", expr="angry", acts=[[0, "cross"]], face="pB")],
  [[.2, 1.3, 4.6], [.2, 1.3, 4.2]], [[.2, 1.2, 0], [.2, 1.2, 0]], 42, hand=.04, sfx=[["crash", .2], ["sting", .25]], o={"hits": [[.25, [.15, 1.5, .35], .7, "#ffffff"]], "label": "FAKE", "labelAt": .2})
J("@L07.2", "stormSea", [C("princeC", 1.6, -1.6, 1.7, y=-.55, k="pC", expr="scared", acts=[[0, "stagger"], [.5, "scared", {"n": 3}]], shake=.5)],
  [[0, 1.6, 5.2], [.4, 1.2, 4.2]], [[.6, .6, -3], [.8, .7, -3]], 46, tr="whip", music="kotodread", sfx=[["thunder", 0], ["wind", .1]], o={"establish": 1, "label": "INTO A STORM", "labelAt": .2})
J("@L07.3", "court", [*PRINCES(-.4, lambda i: [[.1 * i, "sheepish"]], expr=["cry", "sad", "cry", "sad", "cry"], xs=(-1.4, 1.4))],
  [[0, 2.0, 7.0], [0, 1.6, 6.2]], [[0, 1.2, -.6], [0, 1.0, -.6]], 46, tr="whip", sfx=[["sadtrombone", .1]], o={"establish": 1, "label": "0 / 5", "labelAt": .2})
J("L08", "court", [MIO(-.25, 3.0, [[0, "laugh"], ["@L08.1", "point"]], [[0, "laugh"], ["@L08.1", "smug"]], [[0, "laugh", 1.2]], look=(.4, 0)),
      KON(.36, 3.2, [[0, "smile"]], [["@L08.1", "laugh", 1.0]])],
  [[0, .8, 6.6], [0, .8, 6.1]], [[0, .8, 0], [0, .8, 0]], 40, music="kototaiko", sfx=[["boing", "@L08.1"]], o={"label": "BOSS RUSH", "labelAt": .9, "hits": [[.95, [0, 1.6, 2.8], .8, "#ffe080"]]})

# ---------------- the emperor; the moon
J("L09", "court", [C("emperor", A(-1.5, -.55, 0, .9), 0, 1.85, expr="smile", walk=1, walkRate=5, k="em", face="mp"), C("moonPrincess", .65, -.4, 1.75, k="mp", expr="worry", face="em")],
  [[0, 1.4, 5.8], [0, 1.4, 5.2]], [[0, 1.3, 0], [0, 1.3, 0]], 44, music="koto", sfx=[["bell", 0]], o={"label": "THE EMPEROR", "labelAt": .2})
J("@L09.1", "court", [C("emperor", -.42, 0, 1.85, expr="happy", k="em", acts=[[0, "present"]], face="mp"), C("moonPrincess", .42, -.2, 1.75, k="mp", expr="sad", acts=[[.3, "turnaway"]])],
  [[0, 1.6, 4.2], [0, 1.6, 3.7]], [[0, 1.5, 0], [0, 1.5, 0]], 40, o={"label": "LOVE AT FIRST SIGHT", "labelAt": .1, "dof": .22}, sfx=[["chime", .1]])
J("@L09.2", "courtNight", [C("moonPrincess", .4, -2, 1.75, k="mp", expr="sad", look=[0, 1], acts=[[0, "look", {"n": 2}]])],
  [[.4, .6, 2.6], [.4, .5, 2.0]], [[0, 6, -40], [0, 9, -60]], 52, music="hush", sfx=[["chime", 0]])
J("@L09.3", "courtNight", [C("moonPrincess", 0, 0, 1.75, k="mp", expr="cry", acts=[[0, "sheepish"]])],
  [[0, 1.6, 2.8], [0, 1.6, 2.4]], [[0, 1.6, 0], [0, 1.6, 0]], 40, o={"dof": .22})
J("@L09.5", "courtNight", [MIO(-.3, 3.0, [[0, "gasp"]], [[0, "shock"]], [[0, "jump", .5]], look=(0, -1)), KON(.34, 3.2, [[0, "wide"]], [[0, "hop", .4]], look=(0, -1))],
  [[0, .5, 6.6], [0, .4, 5.8]], [[0, 3.0, -20], [0, 6.0, -40]], 50, sfx=[["sting", 0]], o={"label": "SHE WAS FROM THE MOON", "labelAt": .2})

# ---------------- the full moon; the soldiers; the cloud
J("L10", "courtNight", [C("moonPrincess", 0, -2.4, 1.75, k="mp", expr="worry", look=[0, 1], acts=[[.1, "look"]])],
  [[0, 1.0, 9], [0, 2.4, 6]], [[0, 8, -40], [0, 14, -60]], 50, e="o", music="kotodread", sfx=[["wind", 0]], o={"establish": 1, "label": "THE FULL MOON", "labelAt": .1})
J("@L10.1", "courtNight", [C("moonPrincess", 0, -1.0, 1.75, k="mp", expr="scared", acts=[[0, "look"]], look=[0, 1])],
  [[0, 1.0, 4.4], [0, .9, 3.6]], [[0, 6, -30], [0, 8, -30]], 48, o={"cloud": {"p": K([0, [4, 31, -78]], [2.6, [-6, 25, -60]]), "s": 2.6}, "bloom": .26}, sfx=[["shine", .4]])
J("@L10.3", "courtNight", [C("emperor", 0, 1.4, 1.85, k="em", expr="determined", acts=[[0, "point"], [1.0, "flex"]]), *ARCHERS(2, -1.0, lambda i: [[.05 * i, "nod"]], xs=(-2.2, 2.2))],
  [[0, 2.2, 7.4], [0, 1.8, 6.2]], [[0, 1.2, -1], [0, 1.2, -1]], 48, music="taiko", sfx=[["drum", 0], ["drum", .3], ["crowd", "@L10.4"]], o={"label": "2,000 SOLDIERS", "labelAt": .9})
J("L11", "courtNight", [*ARCHERS(2, 1.0, lambda i: [[.1 + .07 * i, "scared"]], expr="scared", look=[0, 1], xs=(-1.8, 1.8)), C("moonEnvoy", -1.0, -4.1, 1.7, y=K([0, 9.6], [2.4, 3.6], e="o"), k="e1", expr="calm", acts=[[1.6, "present"]]), C("moonEnvoy", 1.1, -4.3, 1.65, y=K([0, 9.6], [2.4, 3.6], e="o"), k="e2", expr="calm", ph=1)],
  [[0, 1.4, 8], [0, 1.8, 7.0]], [[0, 7, -6], [0, 4, -6]], 50, sfx=[["shine", 0], ["chime", .6]], o={"establish": 1, "cloud": {"p": K([0, [0, 9, -6]], [2.4, [0, 3.0, -6]], e="o"), "s": 1.4}, "bloom": .26, "label": "THE MOON PEOPLE", "labelAt": .1})
J("@L11.2", "courtNight", [*ARCHERS(1, 0, lambda i: [[.05 * i, "doubletake", {"n": 2}]], expr="shock", lively=0, xs=(-1.4, 1.4)), MIO(-.35, 3.0, [[0, "hug"]], [[0, "scared"]], [[0, "shiver", 1.6]]), KON(.32, 3.2, [[0, "wide"]], [[0, "shiver", 1.6]])],
  [[0, 1.0, 7.2], [0, .9, 6.6]], [[0, 1.0, 0], [0, 1.0, 0]], 46, sfx=[["freeze", 0]], o={"establish": 1, "label": "FROZEN", "labelAt": .1, "hits": [[0, [0, 1.4, 0], 2.0, "#cfe6ff", "soft"]]})

# ---------------- the letter, the potion, the robe
J("L12", "courtNight", [C("moonPrincess", .45, 0, 1.75, k="mp", expr="sad", face="em", acts=[[.1, "sheepish"]]), C("emperor", -.5, .2, 1.85, k="em", expr="sad", face="mp", acts=[["@left", "look"]])],
  [[.2, 1.6, 4.9], [0, 1.5, 4.4]], [[0, 1.5, 0], [0, 1.5, 0]], 42, music="kotohope", o={"cloud": {"p": [0, 3.0, -6], "s": 1.4}, "dof": .22})
J("@L12.1", "courtNight", [C("moonPrincess", .45, 0, 1.75, k="mp", expr="sad", acts=[[0, "present"]], face="em"), C("emperor", -.5, .2, 1.85, k="em", expr="worry", face="mp"),
      D("jp20Letter", -.08, 1.2, .5, .8, glow=.6), D("jp20Potion", .25, 1.1, .5, .7, glow=1)],
  [[0, 1.4, 4.1], [0, 1.4, 3.7]], [[0, 1.3, 0], [0, 1.3, 0]], 40, sfx=[["chime", 0]], o={"label": "A LETTER + THE ELIXIR", "labelAt": "@L12.2", "dof": .22})
J("@L12.3", "courtNight", [C("moonPrincess", -.3, 0, 1.75, k="mp", expr="calm", acts=[[.5, "look"], [1.1, "present"]], face=[1, 0]), D("jp20Robe", .42, K([0, 2.6], [1.0, .55], e="o"), .2, 1.5)],
  [[0, 1.4, 4.2], [0, 1.6, 3.6]], [[0, 1.4, 0], [0, 1.5, 0]], 44, sfx=[["shine", .7]], o={"label": "THE FEATHER ROBE", "labelAt": .1, "bloom": .3})
J("@L12.4", "courtNight", [C("moonPrincess", 0, -6, 1.7, y=K([0, 0], [.4, 0], [2.2, 3.3], e="io"), k="mp", expr="neutral", halo=.5, haloY=.85),
      C("emperor", -.25, -1.2, 1.85, k="em", expr="cry", acts=[[0, "grab"]], face=[0, -6])],
  [[1.0, 1.0, 3.6], [.8, 2.0, 3.0]], [[0, 1.8, -6], [0, 3.4, -6]], 46, o={"cloud": {"p": [0, 3.0, -6], "s": 1.4}, "bloom": .26, "label": "SHE FORGOT THE EARTH", "labelAt": .3})
J("L13", "courtNight", [MIO(-.1, 3.0, [[0, "chin"]], [[0, "worry"]], [[0, "lean", 1.4, {"a": .14}]], look=(.6, -.2)), KON(.38, 3.2, [[0, "serious"]], look=(-1, -.2))],
  [[0, .8, 6.3], [0, .8, 5.8]], [[.1, .8, 0], [.1, .8, 0]], 40)
J("L14", "courtNight", [C("emperor", 0, 0, 1.85, k="em", expr="sad", acts=[[0, "look"], [1.2, "sheepish"]]), D("jp20Potion", .42, 1.05, .25, .6, glow=.5)],
  [[.2, 1.5, 3.2], [.1, 1.5, 2.8]], [[0, 1.5, 0], [0, 1.5, 0]], 40, music="hush", o={"dof": .22})
J("@L14.2", "fujiNight", [C("emperor", -.45, 0, 1.85, k="em", expr="sad", acts=[[0, "present"]], face=[0, -2.4]), D("jp20Letter", 0, .3, -2.4, .7, burn=K([0, 0], [1.6, .9]), float=0),
      D("jp20Potion", .45, .2, -2.4, .55, glow=.3, float=0, k="pot2")],
  [[.9, .9, 3.4], [.7, 1.0, 2.9]], [[-.2, 1.0, -1.2], [-.2, 1.1, -1.2]], 40, tr="whip", sfx=[["fire", 0], ["boom", .05]], o={"fire": 1, "bloom": .26, "hits": [[.05, [0, 1, -2.4], 1.4, "#ffb060"]]})
J("@L14.3", "fujiNight", [], [[0, 2, 8], [0, 4, 4]], [[4, 30, -140], [8, 32, -140]], 46, e="o", o={"fire": 1, "label": "CLOSEST TO THE MOON", "labelAt": .2})

# ---------------- the name and the smoke
J("L15", "fujiToday", [MIO(-.42, 3.6, [[0, "present"]], [[0, "smile"]], look=(0, -1)), KON(.38, 3.8, [[0, "calm"]], [[.3, "wag", 1.2]], look=(0, -1))],
  [[0, .7, 9], [0, 1.4, 7.4]], [[0, 10, -150], [0, 16, -150]], 44, e="o", tr="whip", music="koto", sfx=[["bell", .1]], o={"label": "FUJI", "labelAt": .2})
J("@L15.2", "fujiToday", [MIO(-.25, 3.0, [[0, "gasp"]], [[0, "wide"]], [[0, "hop", .4]], look=(.4, -.3)), KON(.36, 3.2, [[0, "smug"]], [[0, "paw", 1]])],
  [[0, .8, 6.6], [0, .8, 6.0]], [[.1, .8, 0], [.1, .8, 0]], 40, sfx=[["sting", 0]], o={"label": "FU-JI = NO DEATH", "labelAt": .05})
J("@L15.3", "fujiNight", [], [[0, 1.4, 6], [0, 1.2, 4]], [[0, 3, -6], [0, 20, -30]], 52, e="io", sfx=[["wind", 0]], o={"fire": 1, "bloom": .26, "label": "THE SMOKE STILL RISES", "labelAt": .5})
J("L16", "fujiToday", [MIO(-.2, 3.0, [[0, "point"], ["@L16.2", "laugh"]], [[0, "smug"], ["@L16.2", "laugh"]], [["@L16.2", "laugh", 1.4]], look=(.4, -.4)), D("jp20Letter", .38, .7, 3.0, .8, glow=.4)],
  [[.1, .8, 6.3], [0, .8, 5.7]], [[.1, .9, 0], [.1, .9, 0]], 40, o={"label": "A BREAKUP LETTER", "labelAt": "@L16.2"}, sfx=[["boing", "@L16.2"]])
J("L17", "fujiToday", [KON(0, 3.0, [[0, "smug"]], [[0, "paw", .8], ["@L17.1", "lean", 1.2]], look=(1, -.2), flip=False, h=.8)],
  [[.1, .6, 6.1], [0, .6, 5.6]], [[0, .6, 0], [0, .6, 0]], 36, sfx=[["sting", "@L17.1"]])

json.dump({"hostSnap": 1, "lead": .05, "tail": .7, "start": .2, "loop": True,
           "title": {"text": "FUJI IS A", "sub": "BREAKUP LETTER?!", "until": "L02"},
           "gaps": {"L03": .25, "L05": .1, "L06": .25, "L08": .1, "L09": .3, "L10": .2, "L12": .2, "L13": .1, "L14": .2, "L15": .3, "L16": .2, "L17": .15},
           "shots": S}, open("episodes/jp20-kaguya.shots.json", "w"), indent=0)
print(len(S), "shots")
