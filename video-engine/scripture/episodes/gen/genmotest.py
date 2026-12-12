# Motion-capture + live-world test (10 s): the fire youth runs across the frozen bay through a fighting crowd
# (tracking camera), then the sacrifice on the plaza with the battle still going behind them.
# Usage: python3 episodes/gen/genmotest.py build/motest.timed.json
import json, sys, math

PI2 = math.pi / 2
RUN = {"from": 0, "to": .733, "loop": 1}   # one clean stride cycle of the steady run clip

def A(c, x, z, h, k, **kw):
    return dict({"type": "paper", "c": c, "skel": 1, "p": [x, 0, z], "h": h, "k": k, "wide": 1, "sideOK": 1, "lively": 0}, **kw)

# a fighting pair: a navy soldier boxing and a convict punching, squared up in profile; seeds vary clip offsets
def pair(x, z, seed, flip=False):
    s = (seed * 7919) % 97 / 97.
    fa, fb = (PI2, -PI2) if not flip else (-PI2, PI2)
    dx = 1.2 if not flip else -1.2
    return [A("marine%d" % (1 + seed % 3), x, z, 1.78, "ma%d" % seed, face=fa,
              mo=[[0, "box", {"from": .5 + s * 6, "turn": .3}]]),
            A("con%d" % (1 + (seed + 1) % 3), x + dx, z, 1.78, "cn%d" % seed, face=fb,
              mo=[[0, "punch", {"from": .4 + s * 3.5, "turn": .3, "mirror": seed % 2}]])]

# a soldier sprinting across the background (the battle keeps moving behind the hero)
def runner(x, z, seed, face):
    return A("marine%d" % (1 + seed % 3), x, z, 1.78, "rn%d" % seed, face=face,
             mo=[[0, "run", dict(RUN, **{"from": (seed * .13) % .7})]])

shots = []
def S(t0, t1, set_, actors, p, l, fov=42, o=None, **kw):
    cam = {"p": p, "l": l, "fov": fov, "e": "io", "hand": .012}
    cam.update({k: kw.pop(k) for k in ("follow", "followK") if k in kw})
    sh = {"scene": "p3d", "t0": t0, "t1": t1, "o": dict({"set": set_, "actors": actors}, **(o or {})), "cam3": cam}
    sh.update(kw); shots.append(sh)

ORNG, WHITE = "#ffa23a", "#ffffff"

# 1) side tracking: he sprints left to right across the ice; fighting pairs behind him, one pair in the foreground
crowd = []
for i, (x, z) in enumerate([(-9, -3.5), (-4, -5.5), (0, -3.2), (4.5, -6), (8, -3.8), (12, -5), (-1, -9), (6, -10)]):
    crowd += pair(x, z, i + 1, flip=i % 2 == 1)
crowd += [runner(14, -7.5, 12, -PI2), runner(9, -9, 13, -PI2), runner(-12, -8, 14, PI2)]
S(0, 2.8, "bayWar",
  [A("fireHat", -6, 0, 1.85, "fy", face=PI2, expr="anger", mo=[[0, "run", RUN]])] + crowd,
  [[-6.3, 1.0, 4.4], [-5.7, 1.05, 4.0]], [[-6, 1.0, 0], [-6, 1.0, 0]], 42,
  o={"blasts": [[-2, 0, -11, .35], [6, 0, -14, 1.25], [10, 0, -8, 2.15]], "dof": .004},
  follow="fy", kicks=[.35, 1.25, 2.15])

# 2) head-on: he runs at the camera, which backs away with him; fighters on both sides of his path slide past
crowd = []
for i, (x, z) in enumerate([(-2.9, -6), (1.4, -8), (-2.7, -10.5), (1.6, -12.5), (-3, -15), (1.8, -17), (-2.6, -3), (1.3, -1.5), (-2.2, -19)]):
    crowd += pair(x, z, i + 21, flip=i % 2 == 0)
crowd += [runner(-7, -21, 31, PI2), runner(7, -16, 32, -PI2)]
S(2.8, 5.0, "bayWar",
  [A("fireHat", 0, -11, 1.85, "fy", face=0, expr="anger", mo=[[0, "run", RUN]])] + crowd,
  [[.7, .55, -6.6], [.5, .75, -6.9]], [[0, 1.15, -11], [0, 1.15, -11]], 44,
  o={"blasts": [[-4, 0, -20, .3], [5, 0, -24, 1.1], [-1, 0, -18, 1.8]], "dof": .004},
  follow="fy", followK=.95, kicks=[.3, 1.1, 1.8])

# 3) plaza: he dashes in front of his brother; the magma admiral throws a real punch; he doubles over and goes down
crowd = []
for i, (x, z) in enumerate([(-5, -3), (-1, -5), (3, -3.5), (6.5, -5.5), (-7.5, -6.5)]):
    crowd += pair(x, z, i + 41, flip=i % 2 == 0)
S(5.0, 7.4, "plazaGrim",
  [A("strawKid", -.95, .55, 1.65, "yr", face="cam", arms="scared", expr="scared", lively=1,
     acts=[[0, "scared", {"len": .7}], [1.7, "doubletake"]]),
   A("fireHat", -2.75, 1.0, 1.85, "fy", face=PI2, expr="anger",
     mo=[[0, "run", RUN], [.62, "idle", {"from": .05, "speed": .6, "blend": .3, "travel": 0}],
         [1.66, "stumble", {"from": .45, "travel": -.35, "blend": .08}], [2.1, "kneel", {"from": .5, "blend": .3}]]),
   A("magmaSuit@magma", .6, .85, 2.0, "mo", face=-PI2, expr="anger",
     mo=[[0, "idle", {"from": .5}], [1.2, "box", {"from": 2.95, "blend": .15}]]),
   ] + crowd,
  [[0, 1.05, 6.9], [-.1, 1.0, 6.0]], [[-.05, 1.0, .8], [-.05, 1.0, .8]], 46,
  o={"blasts": [[-6, 0, -12, .5], [7, 0, -16, 1.4]],
     "hits": [[1.68, [-.15, 1.25, 1.0], 1.8, ORNG], [1.74, [-.15, 1.25, 1.0], 1.1, WHITE]], "dof": .004},
  kicks=[.5, 1.4, 1.68], tr="whip")

# 4) side close: on his knees; his brother runs in from the right and drops beside him while the battle rages on
crowd = []
for i, (x, z) in enumerate([(-4, -3), (0, -4.5), (4, -3.2), (-1.5, -8), (6, -7)]):
    crowd += pair(x, z, i + 61, flip=i % 2 == 1)
S(7.4, 10.0, "plazaGrim",
  [A("fireHat@hurt", 0, 1, 1.85, "fy", face=PI2, expr="scared",
     mo=[[0, "kneel", {"from": 1.1, "speed": .6}]]),
   A("strawKid", 4.6, 1.25, 1.65, "yr", face=-PI2, expr="scared",
     mo=[[0, "idle", {"from": 5}], [.35, "run", RUN], [1.25, "kneel", {"from": .5, "blend": .35, "travel": .3}]])] + crowd,
  [[.25, 1.2, 5.7], [1.0, .9, 5.2]], [[.4, .75, 1], [.9, .7, 1]], 44,
  o={"blasts": [[-5, 0, -11, .3], [3, 0, -15, 1.2], [8, 0, -10, 2.1]], "dof": .005},
  kicks=[.3, 1.2, 2.1])

json.dump({"total": 10.0, "title": "", "lines": [], "shots": shots, "loop": False,
           "look": {"sat": 1.3, "con": .36, "vig": .6, "warm": [1.08, 1.0, .9], "cool": [.9, .95, 1.12]},
           "bloom": .5, "bloomT": .9}, open(sys.argv[1], "w"))
print("shots", len(shots), "actors", sum(len(s["o"]["actors"]) for s in shots))
