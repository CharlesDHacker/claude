import json, math, random
# JP17 The Divine Wind: the Mongol invasions of Japan (1274, 1281) and the typhoon. Hosts at Hakata Bay today with living crowds.
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}
def O(c, a, hz, ph=0): return {"osc": [c, a, hz, ph]}
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}
S = []
def J(at, set_, actors, p, l, fov=40, e="io", hand=.03, **kw):
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    if any(x.get("type") in ("mio", "kon") for x in actors) and "bloom" not in o: o["bloom"] = .26
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
MIO = lambda x=0, z=.75, y=0, **k: dict({"type": "mio", "p": [x, y, z], "h": 1.1}, **k)
KON = lambda x=.05, z=-.25, y=0, **k: dict({"type": "kon", "p": [x, y, z], "h": .72, "flip": True}, **k)
T = lambda c, x, y, z, h=1.7, **k: dict({"type": "toon", "c": c, "p": [x, y, z], "h": h}, **k)
HOP = K([0, 0], [.16, .3], [.34, 0], e="o")

# ---------- living crowds: people doing what fits the place (walk, chat, photograph, play, sell) ----------
ADULTS = ["exM1", "exM2", "exM3", "exM4", "exF1", "exF2", "exF3", "exF4"]; KIDS = ["exK1", "exK2"]
def crowd(seed, n_toward=4, n_cross=3, pairs=2, kids=2, photo=True, wave=False, windy=False):
    # staged for the along-the-beach view (camera at +x looking down -x): wall on the left (z~2), sea on the right (z<-3)
    r = random.Random(seed); out = []; i = 0
    def key(): nonlocal i; i += 1; return f"x{seed}_{i}"
    ln = .07 if windy else None
    for n in range(n_toward):   # people strolling or jogging toward the camera along the beach
        z = r.uniform(-2.3, 1.5); x0 = -r.uniform(9, 26); sp = r.choice([1.0, 1.2, 1.4, 2.4])
        out.append(T(r.choice(ADULTS), A(x0, x0 + sp * 8, 0, 8, "lin"), 0, z, r.uniform(1.62, 1.8), k=key(), walk=1, walkRate=6 if sp < 2 else 11, expr=r.choice(["smile", "happy", "neutral"]), lean=ln, ph=r.uniform(0, 6)))
    for n in range(n_cross):    # people crossing the beach between the promenade and the water
        d = r.choice([-1, 1]); x = -r.uniform(5, 18); z0 = 1.4 if d < 0 else -2.4
        out.append(T(r.choice(ADULTS), x, 0, A(z0, z0 + d * 1.1 * 8, 0, 8, "lin"), r.uniform(1.62, 1.8), k=key(), walk=1, walkRate=6, view="side", flip=d > 0, expr=r.choice(["smile", "neutral"]), lean=ln, ph=r.uniform(0, 6)))
    for n in range(pairs):      # two people chatting, facing each other, taking turns
        x = -r.uniform(5, 15); z = r.uniform(-1.8, 1.0); a, b = r.sample(ADULTS, 2); ph = r.uniform(0, 6)
        out.append(T(a, x, 0, z + .45, r.uniform(1.6, 1.78), k=key(), look=[-1, 0], chatter=1, ph=ph, arms="relaxed", arms2="gesture", mix=O(.5, .5, .4, ph), expr="smile", lean=ln))
        out.append(T(b, x - .15, 0, z - .45, r.uniform(1.6, 1.78), k=key(), look=[1, 0], chatter=1, ph=ph + 1.6, arms="relaxed", expr="happy", lean=ln))
    if photo: out.append(T(r.choice(["exF2", "exM4"]), -6.5, 0, 1.25, 1.68, k=key(), hold="phone", arms="raise", look=[-1, -1], expr="smile"))
    for n in range(kids):       # kids playing at the water's edge
        x = -3.4 - n * 1.6; out.append(T(KIDS[n % 2], x, 0, A(-2.0, -2.6, 0, 1.2, "io") if n % 2 else -2.3, 1.15, k=key(), hop=.7 if n % 2 == 0 else 0, walk=1 if n % 2 else 0, walkRate=10, view="side" if n % 2 else None, expr="happy", hands="up" if n % 2 == 0 else "down"))
    if wave: out.append(T("exM3", -8.5, 0, 1.5, 1.62, k=key(), arms="wave", expr="happy", look=[1, 0]))
    return out
CROWD_A = crowd(11); CROWD_B = crowd(23, n_toward=5, n_cross=3, pairs=2, kids=2, wave=True); CROWD_W = crowd(37, n_toward=5, n_cross=3, pairs=1, kids=2, windy=True)
CRANE = [[9, 6.5, -10], [4.4, 1.15, .25]]; CRANE_L = [[-10, 1, 0], [-20, 1.0, .25]]

# ================= cold open: Hakata Bay today =================
J("L01", "hakata", CROWD_A + [MIO(x=A(-2.5, 0, 0, 1.3, "o"), walk=A(1, 0, 1.2, 1.4), walkRate=8, expr="wide", hands="point", look=[-1, -1]), KON(expr="calm", look=[-1, -.2])], CRANE, CRANE_L, fov=46, music="koto", sfx=[["wind", 0]])
J("@L01.1", "hakata", CROWD_A + [MIO(expr="wide", hands="point", look=[0, -1])], [[.6, .5, -1.6], [.62, .5, -1.75]], [[-.4, 2.0, 3.2], [-.4, 2.1, 3.2]], fov=50, tr="whip", sfx=[["whoosh", 0]], o={"fg": {"side": "tr", "k": .9}})
J("L02", "hakata", CROWD_A + [MIO(expr="worry", hands="chest", look=[1, 0]), KON(expr="serious", look=[-1, -.2])], [[4.4, 1.0, .5], [4.1, 1.0, .45]], [[-20, .9, .25], [-20, .9, .25]], fov=44, tr="whip", music="kotodread", sfx=[["whoosh", 0]])
J("@L02.2", "hakata", CROWD_A + [MIO(expr="shock", hands="mouth"), KON(expr="serious", look=[0, -.1])], [[1.6, .6, -.3], [1.5, .6, -.28]], [[.05, .5, -.25], [.05, .5, -.25]], fov=36, kicks=[.05], sfx=[["boom", .05]])

# ================= 1274: the empire wants Japan =================
J("L03", "bay1274", [], [[0, 2.4, 14], [0, 2.0, 12]], [[0, 3, -30], [0, 2.6, -30]], fov=50, tr="flash", music="taiko", o={"label": "1274", "labelAt": .2}, sfx=[["horn", .1]])
KHAN = lambda **k: T("khan", 0, .9, -5.55, 1.78, **k); GUARDS = [T("mongolA", -2.4, 0, -3.4, 1.72, hold="spear", arms="cane", expr="fierce", k="g1"), T("mongolB", 2.4, 0, -3.4, 1.75, hold="spear", arms="cane", flip=True, expr="fierce", k="g2")]
J("@L03.1", "yuan", GUARDS + [KHAN(expr="smug", arms="relaxed")], [[0, 1.9, 5.5], [0, 2.0, 4.4]], [[0, 2.2, -6], [0, 2.3, -6]], fov=44, tr="whip", o={"label": "KUBLAI KHAN", "labelAt": .2, "bloom": .6}, sfx=[["whoosh", 0], ["boom", .1]])
J("@L03.2", "yuan", GUARDS + [KHAN(expr="smug", arms="open")], [[-2.6, .7, 1.6], [-2.2, .75, 1.2]], [[0, 2.6, -6], [0, 2.6, -6]], fov=46, sfx=[["march", 0]])
J("@L03.3", "yuan", [KHAN(expr="fierce", arms="point", look=[1, 0])], [[.5, 2.3, -3.0], [.45, 2.3, -3.25]], [[0, 2.35, -5.6], [0, 2.35, -5.6]], fov=36, kicks=[.05], sfx=[["hit", .05]])
J("L04", "yuan", [KHAN(expr="fierce", arms="gesture", look=[0, -.2])], [[.2, 1.3, -2.6], [.15, 1.35, -3.0]], [[0, 2.5, -5.6], [0, 2.5, -5.6]], fov=40, hand=.012, sfx=[["heartbeat", 0]])
J("@L04.1", "yuan", [KHAN(expr="fierce", arms="gesture")], [[0, 2.5, -4.1], [0, 2.5, -4.4]], [[0, 2.48, -5.6], [0, 2.48, -5.6]], fov=32, kicks=[.4], o={"bloom": .7}, sfx=[["boom", .4]])

# ================= the first invasion =================
SUE = lambda x=0, z=4, y=0, h=1.74, **k: T("suenaga", x, y, z, h, **k)
J("L05", "bay1274", [SUE(0, 4.5, expr="fierce", arms="chest", hold="katana", look=[0, -1]), T("samuraiB", -.8, 0, 5.2, 1.76, expr="fierce", arms="cane", hold="katana", k="sb"), T("samuraiC", .8, 0, 5.1, 1.7, expr="worry", arms="relaxed", k="sc")],
  [[0, 1.4, 10.6], [0, 1.4, 10.2]], [[0, 1.2, 3], [0, 1.2, 3]], fov=44, tr="whip", sfx=[["whoosh", 0]])
J("@L05.1", "bay1274", [], [[0, .6, 2.0], [0, .65, 1.4]], [[0, 3.2, -40], [0, 3.4, -40]], fov=50, o={"impact": {"text": "900 SHIPS", "at": .15, "y": 760}}, kicks=[.15], sfx=[["boom", .15], ["horn", .2]])
J("@L05.2", "bay1274", [], [[-30, 7, 2], [-22, 5.5, 0]], [[0, 3, -36], [6, 3, -36]], fov=46, e="lin", sfx=[["wind", 0]])
J("L06", "bay1274", [SUE(A(-1, .2, 0, 1.6, "lin"), A(6, 3.2, 0, 1.6, "lin"), walk=1, walkRate=11, expr="shout", arms="raise", hold="katana"), T("samuraiB", A(-2.6, -1.4, 0, 1.6, "lin"), 0, A(7, 4.2, 0, 1.6, "lin"), 1.76, walk=1, walkRate=11, expr="fierce", arms="raise", hold="katana", k="sb"), T("samuraiC", A(1.8, 2.4, 0, 1.6, "lin"), 0, A(7.5, 4.6, 0, 1.6, "lin"), 1.7, walk=1, walkRate=11, expr="shout", arms="open", k="sc")],
  [[.2, .7, 1.0], [.2, .75, 1.3]], [[0, 1.3, 8], [0, 1.4, 6]], fov=50, tr="whip", sfx=[["whoosh", 0], ["march", .1]])
MONGOLS = [T(c, x, 0, z, 1.72, hold=hd, arms="cane" if hd == "spear" else "hold", expr=e, k=f"m{i}", flip=x > 0) for i, (c, x, z, hd, e) in enumerate([("mongolA", -1.5, -1.6, "spear", "smug"), ("mongolB", -.75, -2.2, "bow", "fierce"), ("mongolC", 0, -1.8, "spear", "smug"), ("mongolA", .75, -2.3, "bow", "fierce"), ("mongolB", 1.5, -1.7, "spear", "smug")])]
J("@L06.1", "bay1274", MONGOLS + [SUE(.1, 2.6, expr="fierce", arms="cane", hold="katana", view="side")], [[5, 1.3, 4.2], [4.4, 1.3, 3.9]], [[0, 1.2, .3], [0, 1.2, .3]], fov=44, tr="whip", sfx=[["whoosh", 0]])
J("@L06.2", "bay1274", MONGOLS + [SUE(.1, 2.6, expr="fierce", arms="raise", hold="katana")], [[0, 1.2, 7.2], [0, 1.25, 6.8]], [[0, 1.2, 0], [0, 1.2, 0]], fov=42, o={"impact": {"text": "1 vs ARMY", "at": .3, "y": 720, "s": 1.2, "d": 1.0}}, sfx=[["hit", .3]])
J("L07", "bay1274", [SUE(.1, 2.6, expr="shout", arms="raise", hold="katana", shake=.2)], [[0, 1.55, 4.0], [0, 1.55, 3.7]], [[.1, 1.6, 2.6], [.1, 1.62, 2.6]], fov=40, tr="whip", kicks=[.1], sfx=[["whoosh", 0]])
J("L08", "bay1274", MONGOLS, [[0, 1.2, 3.6], [0, 1.25, 3.2]], [[0, 1.3, -2], [0, 1.3, -2]], fov=44, tr="whip", sfx=[["whoosh", 0]])
J("@L08.1", "bay1274", MONGOLS[:2] + [SUE(.1, 2.6, expr="shock", arms="open", shake=A(0, .6, .2, .5), lean=A(0, -.25, .25, .6, "o"))], [[1.4, 1.3, 7.4], [1.6, 1.4, 7.8]], [[0, 1.1, 1.5], [0, 1.1, 1.5]], fov=46, kicks=[.2, .7],
  o={"blasts": [[-1.0, 0, 2.2, .2], [1.4, 0, 1.6, .7]], "impact": {"text": "BOOM", "at": .2, "y": 700, "s": 1.5, "d": .8}}, sfx=[["boom", .2], ["boom", .7], ["crack", .21]])
J("L09", "hakata", CROWD_B + [MIO(expr="shock", hands="cheeks", shake=.3), KON(expr="calm", look=[-1, -.2])], [[2.2, .95, 1.1], [2.05, .95, 1.05]], [[-12, .8, .6], [-12, .8, .6]], fov=40, tr="whip", sfx=[["whoosh", 0]])
J("L10", "bay1274", [], [[-1.5, 1.6, 9.5], [1.0, 2.2, 7.2]], [[-4, 2.6, -30], [3, 3.0, -30]], fov=48, e="lin", tr="whip", sfx=[["whoosh", 0]], o={"bloom": .4})
J("@L10.1", "bay1274", [SUE(0, 4.5, expr="wide", arms="relaxed", hold="katana", look=[0, -1]), T("samuraiB", -.8, 0, 5.2, 1.76, expr="shock", arms="relaxed", k="sb")], [[0, 1.3, 9.6], [0, 1.3, 9.2]], [[0, 1.1, 3], [0, 1.1, 3]], fov=44)
J("@L10.2", "bay1274", [], [[0, 3, 6], [0, 3.4, 6]], [[0, 8, -40], [0, 9, -40]], fov=52, e="lin", sfx=[["wind", 0]], o={"bloom": .5})
J("@L10.3", "bay1274", [SUE(0, 4.5, expr="smile", arms="hips", hold=None), T("samuraiC", .8, 0, 5.1, 1.7, expr="happy", arms="up", k="sc", hop=.4)], [[0, 1.3, 8.6], [0, 1.3, 8.3]], [[.3, 1.1, 3], [.3, 1.1, 3]], fov=44, sfx=[["sparkle", .1]])

# ================= 1281: the return =================
J("L11", "bay1281", [], [[0, 3.2, 12], [0, 2.6, 10]], [[0, 3, -40], [0, 3, -40]], fov=52, tr="flash", music="taiko", o={"label": "1281", "labelAt": .2}, sfx=[["horn", .1]])
J("@L11.2", "bay1281", [], [[0, 1.7, 1.4], [0, 1.75, 1.0]], [[0, 3.6, -50], [0, 3.8, -50]], fov=54, kicks=[.1], o={"bloom": .3, "impact": {"text": "4,000+ SHIPS", "at": .1, "y": 760, "s": 1.25}}, sfx=[["boom", .1], ["horn", .15]])
ARCHERS = [T(c, x, 2.2, 3.2, 1.72, hold="bow", arms="hold", draw=O(.5, .5, .7, i), expr="fierce", k=f"a{i}") for i, (c, x) in enumerate([("samuraiB", -1.5), ("suenaga", -.5), ("samuraiC", .5), ("samuraiB", 1.5)])]
J("L12", "bay1281", ARCHERS, [[0, 2.6, 9.2], [0, 2.8, 8.6]], [[0, 3.2, 0], [0, 3.4, -2]], fov=48, tr="whip", sfx=[["whoosh", 0], ["march", .2]])
J("L13", "night1281", [], [[0, 3, 10], [0, 2.6, 9]], [[0, 2.5, -20], [0, 2.4, -20]], fov=50, tr="fade", music="kotodread", sfx=[["wind", 0]])
J("@L13.1", "night1281", [SUE(-3, -2.2, y=.28, h=1.7, expr="fierce", arms="cane", hold="torch"), T("samuraiC", 2.5, .28, -1.4, 1.66, expr="worry", arms="hold", hold="katana", k="sc"), T("samuraiB", -1, .28, 1.5, 1.72, expr="fierce", arms="relaxed", k="sb")],
  [[0, 1.6, 6.4], [0, 1.5, 5.8]], [[0, 1, -2], [0, 1, -3]], fov=48, tr="whip", sfx=[["splash", .2]])
J("@L13.2", "night1281", [SUE(.2, z=-5.0, y=A(.6, 3.6, 0, 1.8, "io"), expr="fierce", arms="up", hold="katana", shake=.1)], [[1.2, 1.4, -.6], [1.0, 2.0, -1.0]], [[.2, 2.4, -5], [.2, 3.6, -5]], fov=46, sfx=[["hit", .3], ["hit", .9]])
J("@L13.3", "night1281", [], [[-2.5, .5, -1.4], [-2.6, .55, -1.6]], [[0, 5, -8], [0, 5.4, -8]], fov=52, o={"bloom": .6})
J("L14", "night1281", [SUE(.2, z=-5.0, y=4.6, expr="shout", arms="raise", hold="katana", shake=.2)], [[.5, 4.9, -2.9], [.45, 4.95, -3.1]], [[.2, 5.4, -5], [.2, 5.4, -5]], fov=40, tr="whip", kicks=[.1], sfx=[["whoosh", 0], ["hit", .1]])
J("L15", "bay1281", [SUE(-.6, .6, expr="fierce", arms="raise", hold="katana", shake=.15), T("mongolA", .7, 0, .2, 1.72, hold="spear", arms="cane", expr="angry", k="m0", flip=True, shake=.15)], [[1.0, 1.3, -3.4], [.8, 1.3, -3.0]], [[0, 1.3, .6], [0, 1.3, .6]], fov=44, tr="whip",
  o={"blasts": [[1.8, 0, 1.6, .5]]}, kicks=[.5], sfx=[["whoosh", 0], ["boom", .5]])
PRAY = [T("priest", 0, 0, -2.2, 1.66, hold="gohei", arms="hold", expr="serious", k="pr"), T("suenaga", -1.4, 0, -.6, 1.74, arms="clasp", headDown=.12, expr="sad", k="p1"), T("samuraiB", 1.4, 0, -.5, 1.76, arms="clasp", headDown=.12, expr="sad", k="p2"),
        T("taro", -.7, 0, .4, 1.62, arms="clasp", headDown=.1, expr="sad", k="p3"), T("villagerOld", .7, 0, .5, 1.5, arms="clasp", headDown=.15, expr="sad", k="p4"), T("kiyohime", 0, 0, 1.0, 1.56, arms="clasp", headDown=.1, expr="sad", k="p5")]
J("@L15.1", "shrine", PRAY, [[0, 1.5, 6.8], [0, 1.45, 6.2]], [[0, 1.2, -1], [0, 1.2, -1]], fov=44, tr="fade", o={"label": "HAKOZAKI SHRINE", "labelAt": .2}, sfx=[["bell", .1], ["choir", .2]])
J("@L15.2", "shrine", PRAY[:1], [[0, 1.6, .2], [0, 1.6, -.1]], [[0, 1.55, -2.2], [0, 1.55, -2.2]], fov=36, hand=.01)

# ================= the divine wind =================
J("L16", "typhoon", [], [[0, 3, 8], [0, 2.8, 7]], [[0, 4, -30], [0, 5, -30]], fov=50, tr="whip", music="hush", o={"rain": A(0, .5, 0, 1.2), "bloom": .4}, sfx=[["wind", 0]])
J("@L16.1", "typhoon", [], [[0, 1.4, 6], [0, 1.6, 5]], [[0, 3, -20], [0, 3.4, -20]], fov=52, kicks=[.2, .9], o={"rain": 1, "lightning": [.2, .9], "bloom": .8}, sfx=[["crack", .2], ["boom", .22], ["crack", .9]])
J("@L16.2", "typhoon", [], [[-4, 2.2, 2], [4, 2.6, 1]], [[0, 2, -14], [2, 2, -14]], fov=46, e="lin", kicks=[.3, .8], o={"rain": 1, "lightning": [.5], "bloom": .7}, sfx=[["boom", .3], ["crack", .5], ["roar", .8]])
J("L17", "typhoon", [], [[0, 2, 7], [0, 2.4, 6]], [[0, 6, -30], [0, 7, -30]], fov=50, kicks=[.1], o={"rain": .8, "lightning": [.1], "impact": {"text": "神風  KAMIKAZE", "at": .15, "y": 740, "col": "#ffd23f", "s": 1.0, "d": 1.6}, "bloom": .9}, sfx=[["crack", .1], ["choir", .2]])
J("@L17.1", "typhoon", [], [[0, 4, 10], [0, 6, 12]], [[0, 10, -40], [0, 14, -40]], fov=54, o={"rain": A(.8, .2, 0, 1.4), "bloom": 1.1}, sfx=[["choir", 0]])
J("L18", "hakata", CROWD_B + [MIO(expr="wide", hands="chest", look=[0, -1]), KON(expr="calm", look=[-1, -.4])], [[1.7, .95, .9], [1.6, .95, .88]], [[-14, .85, .7], [-14, .85, .7]], fov=36, tr="fade", music="kotohope", hand=.008)

# ================= the scroll, and the callback =================
J("L19", "hakata", CROWD_B, [[4, 1.2, .2], [4, 1.2, .2]], [[-20, 1.0, .2], [-20, 1.0, .2]], fov=44, o={"ov": {"type": "scroll", "k": A(0, 1, 0, 4.6, "lin")}}, sfx=[["riser", .2]])
J("L20", "hakata", CROWD_B + [MIO(expr="worry", hands="chest", look=[1, -.1]), KON(expr="smug", look=[-1, -.3])], [[4.2, 1.0, .3], [3.9, 1.0, .28]], [[-20, .9, .25], [-20, .9, .25]], fov=44, tr="whip", music="koto", sfx=[["whoosh", 0]])
J("L21", "hakata", CROWD_W + [MIO(expr="scared", hands="cheeks", shake=.2, look=[1, -.3]), KON(expr="wide", look=[0, -1])], [[4.0, 1.1, .3], CRANE[0]], [[-20, .9, .25], CRANE_L[0]], fov=44, e="io", kicks=[.3], o={"rain": A(0, 1, 0, .8)}, sfx=[["wind", 0], ["whoosh", .3]])
ep = {"lead": 0.05, "tail": 0.6, "start": 0.2, "loop": True, "title": {"text": "THE BIGGEST ARMY ON EARTH...", "sub": "DESTROYED BY THE SKY?!", "until": "L02"},
      "gaps": dict({f"L{i:02d}": 0.12 for i in range(1, 22)}, L04=0.25, L08=0.2, L15=0.3, L16=0.2, L17=0.4, L18=0.4), "shots": S}
json.dump(ep, open("/home/user/claude/video-engine/scripture/episodes/jp17-kamikaze.shots.json", "w"), indent=1, ensure_ascii=False); print(len(S), "shots")
