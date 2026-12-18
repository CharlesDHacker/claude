# AN01 shot list: the spinning sphere was never finished. Visual descriptions only (docs/ref/an01/cast.md).
# Run: python3 episodes/gen/genan01.py && python3 tools/timeline.py episodes/an01-sphere.lines.json episodes/an01-sphere.shots.json audio/an01/lines build/an01.timed.json build/an01.voice.wav
import json
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def K(*kv): return {"k": [list(x) for x in kv]}
S = []
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, o=None, **kw):
    oo = {"set": set_, "actors": actors, "bloom": .3}; oo.update(o or {})
    d = {"at": at, "scene": "p3d", "o": oo, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def C(c, x, z=0, h=1.7, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h, "skel": 1}, **k)
KID, TEEN, DAD, SAGE, MASK, HEAL = "orangeKid", "orangeTeen", "yellowFather", "whiteSage", "maskedTeacher", "blondeHealer"
SPH = lambda p, r=.16, **k: dict({"p": p, "r": r}, **k)

# ---- N01 hook: the most famous move was never finished
J("N01", "anField", [C(KID, 0, 0, 1.4, expr="determined", acts=[[0, "punch"]], arms="punch")],
  [[.2, .55, 2.6], [.15, .7, 2.0]], [[.15, .85, 0], [.15, .9, 0]], 46, o={"sphere": SPH([.42, .9, .25], .14, grow=.5, t0=.1)}, sfx=[["riser", 0], ["whoosh", .2]])
J("@N01.3", "anRoof", [C(DAD, 0, 0, 1.75, expr="calm", acts=[[0, "present"]], arms="offer")],
  [[0, 1.2, 4.6], [0, 1.3, 3.8]], [[0, 1.3, 0], [0, 1.4, 0]], 44, o={"sphere": SPH([.34, 1.05, .3], .13), "label": "HIS FATHER", "labelAt": .1})
J("@N01.4", "anRoof", [C(DAD, 0, 0, 1.75, expr="worry", acts=[[0, "look"]], arms="offer")],
  [[.3, 1.15, 1.6], [.25, 1.15, 1.25]], [[.25, 1.2, 0], [.25, 1.2, 0]], 40, o={"sphere": SPH([.34, 1.05, .3], .13, mode="wobbly", t1=1.2)}, sfx=[["glitch", .9]])
# ---- N02 three years, copying a monster's beast bomb, no hand signs
J("N02", "anField", [C(DAD, 0, 0, 1.75, expr="determined", acts=[[0, "present"], [1.0, "flex"]], arms="offer")],
  [[1.2, 1.0, 4.0], [.8, 1.1, 3.4]], [[0, 1.2, 0], [0, 1.2, 0]], 44, o={"sphere": SPH([.34, 1.05, .3], .15, grow=1.6), "label": "3 YEARS", "labelAt": .2})
J("@N02.2", "anBeast", [], [[0, .6, 6], [0, 1.0, 5]], [[-3, 12, -66], [-3, 13, -66]], 50, o={"sphere": SPH([-3.2, 10.5, -64], 5.0, mode="dark", grow=.8), "hits": [[1.0, [-3.2, 10.5, -64], 2.0, "#b070ff", "soft"]]}, sfx=[["braam", .1], ["boom", 1.0]])
J("@N02.3", "anField", [C(DAD, 0, 0, 1.75, expr="smug", acts=[[0, "glint"]], arms="offer")],
  [[.2, 1.2, 2.2], [.15, 1.25, 1.8]], [[.2, 1.15, 0], [.2, 1.15, 0]], 40, o={"sphere": SPH([.34, 1.05, .3], .15), "label": "NO HAND SIGNS", "labelAt": .2})
# ---- N03 every direction at once; grinds through stone
J("N03", "anQuarry", [], [[0, 1.1, 1.6], [0, 1.1, 1.2]], [[0, 1.0, 0], [0, 1.0, 0]], 40, o={"sphere": SPH([0, 1.0, 0], .34, spin=1.6)}, sfx=[["whoosh", 0]])
J("@N03.2", "anQuarry", [C(DAD, -.9, .9, 1.75, expr="battlecry", acts=[[0, "punch"]], arms="punch", face=[0, -.2])],
  [[2.4, 1.0, 4.8], [2.2, 1.0, 4.4]], [[-.4, 1.0, 0], [-.4, 1.0, 0]], 46, o={"sphere": SPH(K([0, [-.45, 1.05, 1.0]], [.4, [-.1, 1.0, .9]]), .16), "grind": {"p": [0, 0, -.2], "t0": .4, "t1": 2.0}, "hits": [[.4, [0, 1.0, .7], 1.0, "#9ad8ff"]]}, sfx=[["impact", .4], ["rumble", .5]])
J("@N03.3", "anQuarry", [], [[.6, 1.1, 2.6], [.5, 1.05, 2.2]], [[0, 1.0, .7], [0, 1.0, .7]], 40, hand=.05, o={"sphere": SPH([0, 1.0, .85], .16), "grind": {"p": [0, 0, -.2], "t0": 0, "t1": 1.6}}, sfx=[["rumble", 0], ["crack", .4]])
# ---- N04 only step one: he wanted to mix his element in
J("N04", "anRoof", [C(DAD, 0, 0, 1.75, expr="think", acts=[[0, "think"]], arms="offer")],
  [[0, 1.3, 4.2], [.1, 1.35, 3.6]], [[0, 1.3, 0], [0, 1.35, 0]], 44, o={"sphere": SPH([.34, 1.05, .3], .13), "label": "STEP ONE", "labelAt": .2})
J("@N04.2", "anRoof", [C(DAD, 0, 0, 1.75, expr="strain", acts=[[0, "flex"]], arms="offer", shake=.4)],
  [[.2, 1.15, 1.9], [.15, 1.15, 1.5]], [[.25, 1.15, 0], [.25, 1.15, 0]], 40, hand=.04, o={"sphere": SPH([.34, 1.05, .3], .13, mode="wobbly")}, sfx=[["hum", 0]])
# ---- N05 never pulled it off; even the masked student failed and made a new move
J("N05", "anRoof", [C(DAD, 0, 0, 1.75, expr="sad", acts=[[.4, "facepalm"]], arms="offer")],
  [[0, 1.3, 4.0], [0, 1.3, 3.6]], [[0, 1.3, 0], [0, 1.3, 0]], 44, o={"sphere": SPH([.34, 1.05, .3], .13, mode="wobbly", t1=.35), "hits": [[.35, [.34, 1.05, .3], .6, "#9ad8ff", "soft"]]}, sfx=[["pop", .35], ["sadtrombone", .6]])
J("@N05.1", "anField", [C(MASK, 0, 0, 1.75, expr="determined", acts=[[0, "present"]], arms="offer")],
  [[0, 1.2, 4.2], [0, 1.25, 3.6]], [[0, 1.3, 0], [0, 1.3, 0]], 44, o={"sphere": SPH([.34, 1.05, .3], .14, mode="wobbly"), "label": "HIS MASKED STUDENT", "labelAt": .1,
  "hits": [[.3, [.34, 1.1, .3], .5, "#ffffff", "soft"], [.6, [.3, 1.0, .3], .5, "#d8f0ff", "soft"], [.9, [.38, 1.1, .3], .5, "#ffffff", "soft"]]}, sfx=[["zap", .3], ["zap", .6]])
J("@N05.3", "anField", [C(MASK, 0, 0, 1.75, expr="shock", acts=[[.1, "stagger"]], arms="offer")],
  [[.2, 1.2, 2.4], [.2, 1.2, 2.0]], [[.2, 1.2, 0], [.2, 1.2, 0]], 42, o={"sphere": SPH([.34, 1.05, .3], .14, mode="wobbly", t1=.1), "hits": [[.1, [.34, 1.05, .3], 1.0, "#ffffff"]]}, sfx=[["impact", .1]])
J("@N05.4", "anField", [C(MASK, 0, 0, 1.75, expr="smug", acts=[[0, "punch"]], arms="punch")],
  [[1.4, 1.0, 3.2], [1.2, 1.0, 2.8]], [[.2, 1.1, 0], [.2, 1.1, 0]], 44, o={"hits": [[k * .18, [.5, 1.0, .3], .7, "#e8f6ff", "soft"] for k in range(8)]}, sfx=[["zap", 0], ["zap", .4], ["zap", .8]])
# ---- N06 the father died; the half-finished ball passed to his son
J("N06", "anBeast", [C(DAD, 0, 1, 1.75, expr="serious", acts=[[0, "look"]], face=[0, -60])],
  [[.4, .9, 4.4], [.3, 1.0, 3.8]], [[0, 2.4, -10], [0, 2.6, -10]], 46, o={"label": "", "hits": [[1.2, [0, 1.2, 1], 1.5, "#ffffff", "soft"]]}, sfx=[["braam", 0]], music="sorrow")
J("@N06.1", "anDusk", [C(DAD, -.75, -.3, 1.75, expr="smile", alpha=.55, acts=[[0, "present"]], arms="offer"), C(KID, .7, 0, 1.2, expr="surprised", arms="offer", flip=True)],
  [[0, 1.1, 5.0], [0, 1.1, 4.6]], [[0, 1.0, 0], [0, 1.0, 0]], 44, o={"sphere": SPH(K([0, [-.45, 1.05, 0]], [1.4, [.48, .75, .2]]), .12)}, sfx=[["chime", .1]])
# ---- N07 the sage's three steps
J("N07", "anField", [C(SAGE, -.55, -.4, 1.9, expr="smug", acts=[[0, "showoff"]], face="k7"), C(KID, .55, .2, 1.4, k="k7", expr="excited", acts=[[.4, "jump"]])],
  [[0, 1.1, 5.0], [0, 1.15, 4.4]], [[0, 1.1, 0], [0, 1.1, 0]], 44, o={"label": "THE SAGE", "labelAt": .1})
J("@N07.2", "anField", [C(KID, 0, 0, 1.4, expr="strain", arms="offer", shake=.3)],
  [[.15, .9, 2.3], [.12, .9, 2.0]], [[.2, .85, 0], [.2, .85, 0]], 42, o={"props": [{"kind": "water", "p": [.34, .82, .3], "r": .13, "t0": 0, "pop": 1.0}], "label": "STEP 1", "labelAt": .05}, sfx=[["pop", 1.0]])
J("@N07.3", "anField", [C(KID, 0, 0, 1.4, expr="grit", arms="offer", shake=.4)],
  [[.15, .9, 2.3], [.12, .9, 2.0]], [[.2, .85, 0], [.2, .85, 0]], 42, o={"props": [{"kind": "rubber", "p": [.34, .82, .3], "r": .12, "t0": 0, "pop": .8}], "label": "STEP 2", "labelAt": .05, "hits": [[.8, [.34, .82, .3], .8, "#ff8a6a"]]}, sfx=[["pop", .8]])
J("@N07.4", "anField", [C(KID, 0, 0, 1.4, expr="strain", acts=[[0, "flex"]], arms="offer")],
  [[0, .9, 3.4], [0, .95, 3.0]], [[0, .9, 0], [0, .9, 0]], 44, o={"sphere": SPH([.34, .82, .3], .11, mode="wobbly")}, sfx=[["hum", 0]])
J("@N07.5", "anField", [], [[.34, .9, 1.9], [.34, .88, 1.6]], [[.34, .82, .3], [.34, .82, .3]], 40, o={"props": [{"kind": "balloon", "p": [.34, .82, .3], "r": .16}], "sphere": SPH([.34, .82, .3], .09), "label": "STEP 3", "labelAt": .05})
J("@N07.6", "anField", [C(KID, 0, 0, 1.4, expr="happy", acts=[[.3, "cheer"]], arms="offer")],
  [[0, .9, 3.0], [0, 1.0, 2.6]], [[0, .9, 0], [0, .95, 0]], 44, o={"props": [{"kind": "balloon", "p": [.34, .82, .3], "r": .16}], "sphere": SPH([.34, .82, .3], .09, t1=.3)}, sfx=[["chime", .3]])
# ---- N08 he couldn't spin and shape at once, so a clone did half
J("N08", "anField", [C(KID, 0, 0, 1.4, expr="confused", acts=[[.8, "stagger"]], arms="offer")],
  [[.6, 1.0, 3.2], [.4, 1.0, 2.8]], [[0, .9, 0], [0, .9, 0]], 44, o={"sphere": SPH([.34, .82, .3], .11, mode="wobbly", t1=.8), "hits": [[.8, [.34, .82, .3], .6, "#9ad8ff", "soft"]]}, sfx=[["pop", .8], ["boing", .9]])
J("@N08.3", "anField", [C(KID, 0, 0, 1.4, expr="sly", acts=[[0, "glint"]])],
  [[.1, 1.05, 1.9], [.05, 1.05, 1.6]], [[0, 1.05, 0], [0, 1.05, 0]], 40, sfx=[["shine", .1]])
J("@N08.4", "anField", [C(KID, -.35, 0, 1.4, expr="determined", arms="offer", k="k1"), C(KID, .4, .1, 1.4, expr="grit", arms="offer", flip=True, k="k2", alpha=A(0, 1, 0, .2))],
  [[0, .95, 3.4], [0, .95, 3.0]], [[0, .9, 0], [0, .9, 0]], 44, o={"sphere": SPH([.02, .82, .35], .14, grow=.8, t0=.3), "hits": [[0, [.4, .8, .1], 1.2, "#ffffff", "soft"]], "label": "A CLONE", "labelAt": .1}, sfx=[["poof", 0], ["whoosh", .3]])
# ---- N09 the twist: years later, he added wind
J("N09", "anDusk", [C(TEEN, 0, 0, 1.75, expr="determined", acts=[[.2, "look"]])],
  [[0, 1.6, 2.4], [0, 1.6, 2.0]], [[0, 1.55, 0], [0, 1.55, 0]], 40, tr="whip", o={"label": "YEARS LATER", "labelAt": .1}, sfx=[["whip", 0]], music="hype")
J("@N09.2", "anDusk", [C(DAD, -.5, -1.4, 1.75, expr="smile", alpha=.45), C(TEEN, .3, 0, 1.75, expr="determined", acts=[[0, "flex"]])],
  [[0, 1.3, 4.6], [0, 1.35, 4.0]], [[0, 1.4, -.6], [0, 1.4, -.6]], 44)
J("@N09.4", "anPlain", [C(TEEN, 0, 0, 1.75, expr="battlecry", acts=[[0, "cheer"]], arms="up")],
  [[0, .7, 4.2], [0, .6, 3.6]], [[0, 2.0, 0], [0, 2.2, 0]], 48, o={"sphere": SPH([.1, 2.35, .1], .22, mode="wind", grow=.6), "bloom": .45}, sfx=[["wind", 0], ["riser", .1]])
# ---- N10 millions of tiny blades
J("N10", "anPlain", [], [[0, 2.3, 1.4], [0, 2.3, 1.1]], [[0, 2.3, 0], [0, 2.3, 0]], 44, hand=.04, o={"sphere": SPH([0, 2.3, 0], .26, mode="wind", spin=1.5)}, sfx=[["wind", 0]])
J("@N10.2", "anPlain", [], [[0, 2.0, 9], [0, 2.4, 10]], [[0, 1.6, -6], [0, 1.8, -6]], 50, hand=.06, o={"sphere": SPH([0, 1.6, -6], 1.2, mode="wind", grow=.5), "hits": [[.4, [0, 1.6, -6], 2.4, "#ffffff"], [.7, [0, 1.6, -6], 2.0, "#d8f0ff", "soft"]]}, sfx=[["boom", .4], ["explosion", .45]])
# ---- N11 it shredded his own arm; the healer banned it; until he could throw it
J("N11", "anPlain", [C(TEEN, 0, 0, 1.75, expr="pain", acts=[[0, "stagger"]], arms="hurt")],
  [[0, 1.4, 3.4], [0, 1.4, 3.0]], [[0, 1.3, 0], [0, 1.3, 0]], 44, o={"hits": [[.2, [.3, 1.1, .2], .9, "#ff4a3a", "soft"], [.5, [.3, 1.0, .2], .7, "#ff4a3a", "soft"]]}, sfx=[["impact", .2]])
J("@N11.2", "anWard", [C(HEAL, -.45, -1, 1.75, expr="angry", acts=[[0, "point"]], face="t11"), C(TEEN, .5, -.6, 1.75, k="t11", expr="nervous", acts=[[.3, "sheepish"]], flip=True)],
  [[0, 1.4, 3.8], [0, 1.4, 3.3]], [[0, 1.4, -.8], [0, 1.4, -.8]], 44, o={"label": "BANNED", "labelAt": .2}, sfx=[["sting", .1]])
J("@N11.3", "anPlain", [C(TEEN, 0, 0, 1.75, expr="battlecry", acts=[[0, "punch"]], arms="punch")],
  [[1.0, 1.2, 3.4], [.8, 1.3, 3.0]], [[0, 1.4, -4], [0, 1.4, -8]], 50, o={"sphere": SPH(K([0, [.45, 1.25, .3]], [.3, [.5, 1.3, 0]], [1.2, [0, 1.6, -14]]), .2, mode="wind"), "hits": [[1.2, [0, 1.6, -14], 2.6, "#ffffff"]]}, sfx=[["whoosh", .3], ["boom", 1.2]])
# ---- N12 callback: unfinished homework, and the son turned it in
J("N12", "anDusk", [C(DAD, -.55, -.5, 1.75, expr="smile", alpha=.5, acts=[[.4, "nod"]]), C(TEEN, .5, 0, 1.75, expr="grin", acts=[[0, "showoff"]], arms="up")],
  [[0, 1.3, 4.6], [0, 1.4, 4.0]], [[0, 1.5, 0], [0, 1.6, 0]], 44, o={"sphere": SPH([.62, 2.35, .1], .18, mode="wind")}, music="kotohope")
J("@N12.3", "anDusk", [C(TEEN, 0, 0, 1.75, expr="grin", acts=[[0, "glint"]], arms="up")],
  [[0, 1.0, 3.0], [0, 1.2, 2.6]], [[0, 1.8, 0], [0, 1.9, 0]], 44, o={"sphere": SPH([.1, 2.35, .1], .2, mode="wind")}, sfx=[["shine", .1]])
J("@N12.5", "anField", [], [[0, 1.0, 1.4], [0, 1.0, 1.0]], [[0, 1.0, 0], [0, 1.0, 0]], 40, o={"sphere": SPH([0, 1.0, 0], .3, spin=1.2), "label": "NEVER FINISHED?!", "labelAt": .05})

json.dump({"lead": .05, "tail": .6, "start": .2, "loop": True, "title": {"text": "THE STRONGEST MOVE", "sub": "WAS NEVER FINISHED?!", "until": "N02"},
           "shots": S}, open("episodes/an01-sphere.shots.json", "w"), indent=0)
print(len(S), "shots")
