import json, sys
# OP08 "He Was Free?!" — the fire warrior's last stand at the great naval battle.
# Original character visual keys only — no copyrighted character names in this file.
# Characters: fireHat (young fire warrior), crescentGiant (massive elder captain),
#             magmaSuit (navy antagonist), strawKid (compact fighter/rescuer),
#             marine1/2/3 (generic navy grunts), con1/2/3 (generic escaped prisoners).
# ElevenLabs narration uses the actual character names — only code is name-free.
# Sets from op08sets.js: plazaWar, plazaGrim, plazaEmpty, top, bay, bayWar, banaro, skyfall.
# Effects from op08cast.js: fireBlast, flames, magma, quake, fallShip.
# Motion rules: 1 act every 0.5-1s, 60-80% frame height, max 25% wides, skel:1 always.
# Gates: python3 tools/motioncheck.py build/op08.timed.json  → 0 fails required.

ROOT = "/home/user/claude/video-engine/scripture"
WD = json.load(open(ROOT + "/audio/op08/nar_a/words.json"))

def W(l, i, off=0.0):
    t = WD[l][i][1] + off; sign = "+" if t >= 0 else ""; return "@%s.0%s%.2f" % (l, sign, t)
def WI(l, w, k=0):
    hits = [i for i, x in enumerate(WD[l]) if x[0].lower() == w.lower()]
    if not hits: raise ValueError("Word '%s' not found in line %s" % (w, l))
    return hits[k]
def WT(l, w, off=0.0, k=0): return W(l, WI(l, w, k), off)
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}

S = []

def J(at, set_, actors, p, l, fov=40, hand=.015, **kw):
    for a in actors:  # a bare line id ("N14") as an act time means "at the cut"
        for ac in a.get("acts", []):
            if isinstance(ac[0], str) and not ac[0].startswith("@"): ac[0] = 0.0
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o,
         "cam3": {"p": p, "l": l, "fov": fov, "e": kw.pop("e", "io"), "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)

# camera grammar from the creator's upgraded videos: the camera is always travelling a little (push-in, arc, crane, low hero
# push), close shots get a shallow focus, and scene changes cut with a whip
MOVES = ["push", "arcL", "crane", "arcR", "low"]
CAMI = [0]
def CAM(at, set_, actors, tgt, d, fov=40, push=.11, dx=0., dy=0., ly=0., sx=0., move=None, dof=None, **kw):
    x, y, z = tgt
    mv = move or MOVES[CAMI[0] % len(MOVES)]; CAMI[0] += 1
    ax = {"arcL": -.32 * d, "arcR": .32 * d}.get(mv, 0.) + dx
    y0, y1 = y + dy, y + dy
    if mv == "crane": y0, y1 = y + dy - .16 * d, y + dy + .06 * d
    if mv == "low": y0 = y1 = y + dy - .2 * d
    o = kw.pop("o", {})
    if dof is None: dof = .006 if d < 1.5 * 1.85 else .0035 if d < 2.0 * 1.85 else 0
    if dof and "dof" not in o: o = dict(o, dof=dof)
    J(at, set_, actors,
      [[x+sx-ax/2, y0, z+d*(1+push)], [x+sx+ax/2, y1, z+d*(1-push)]],
      [[x-ax*.15, y+ly, z], [x+ax*.15, y+ly, z]], fov, o=o, **kw)

def FACE(at, set_, actors, x, y0, z, h, **kw):
    CAM(at, set_, actors, (x, y0+.84*h, z), 1.3*h, **kw)
def WAIST(at, set_, actors, x, y0, z, h, **kw):
    CAM(at, set_, actors, (x, y0+.7*h, z), 1.75*h, **kw)
def FULL(at, set_, actors, x, y0, z, h, **kw):
    CAM(at, set_, actors, (x, y0+.52*h, z), 2.35*h, **kw)

def A(c, x, z=0., h=1.8, y=0., **k):
    return dict({"type":"paper","c":c,"skel":1,"p":[x,y,z],"h":h,
                 "k":k.pop("k",c),"wide":1,"face":k.pop("face","cam")}, **k)

def DFX(fn, x, y, z, h, **k):
    return dict({"type":"draw","tall":1,"fn":fn,"p":[x,y,z],"h":h,"k":k.pop("k",fn)}, **k)

# ---- character heights and factories ----
FY_H, GF_H, MO_H, YR_H, MN_H = 1.85, 3.1, 2.0, 1.65, 1.78

def FY(**k):
    c = k.pop("c","fireHat")
    return A(c, k.pop("x",0), k.pop("z",0), FY_H, k=k.pop("k","fy"), **k)
def GF(**k):
    c = k.pop("c","crescentGiant")
    return A(c, k.pop("x",0), k.pop("z",0), GF_H, k=k.pop("k","gf"), **k)
def MO(**k):
    c = k.pop("c","magmaSuit")
    return A(c, k.pop("x",0), k.pop("z",0), MO_H, k=k.pop("k","mo"), **k)
def YR(**k):
    c = k.pop("c","strawKid")
    return A(c, k.pop("x",0), k.pop("z",0), YR_H, k=k.pop("k","yr"), **k)
def MA(n, x, z, **k):
    return A("marine%d"%n, x, z, MN_H, k=k.pop("k","ma%d%d"%(n,abs(int(x*10))%9)), **k)
def CN(n, x, z, **k):
    return A("con%d"%n, x, z, MN_H, k=k.pop("k","cn%d%d"%(n,abs(int(x*10))%9)), **k)

GOLD, RED, ORNG, WHITE, BLUE, GRY = "#ffd23f","#ff4a36","#ffa23a","#ffffff","#8ad8ff","#c8c4c0"

# ===== N01 hook: free for a moment, one insult changed everything =====
# Title card over bayWar wide
J("N01", "bayWar", [],
  [[0,10,20],[0,10,19]], [[0,2,-42],[0,2,-42]], 50,
  o={"establish":1,
     "words":[[0,"HE WAS FREE?!",540,440,195,GOLD,0,"stamp"],
              [.6,"Why he turned back",540,650,88,WHITE,0]],
     "wash":[0,[1,.96,.82],.3]},
  kicks=[.55], music="emotional")

# Top set: the fire warrior in shackles on the execution platform
FULL(WT("N01","already",-.8), "top",
     [FY(c="fireHat@cuffed", arms="knees", expr="defiant"),
      MA(1,-1.9,0.6,arms="guard",expr="stern"), MA(2,1.9,0.6,arms="guard",expr="stern")],
     0, 0, 0, FY_H, fov=44)

# Top: face close-up — the cuffed warrior, resolve in his eyes
FACE(WT("N01","already",-.25), "top",
     [FY(c="fireHat@cuffed", acts=[[WT("N01","already"),  "look",{"yaw":.5}]],
         expr="defiant")],
     0, 0, 0, FY_H)

# Top: cuffs breaking — bright flash hit
FACE(WT("N01","free",-.05), "top",
     [FY(c="fireHat@cuffed",
         acts=[[WT("N01","free"), "doubletake"]],
         expr="shock"),
      YR(x=.6, z=.3, arms="fists", expr="excited")],
     0, 0, 0, FY_H,
     o={"hits":[[WT("N01","free"), [0.0, FY_H*.75, 0.1], 1.1, GOLD, "soft"],
                [WT("N01","free",.08), [0.0, FY_H*.75, 0.1], .7, WHITE, "soft"]]},
     kicks=[0.0])

# Top: freed — both cheering
WAIST(WT("N01","free",.2), "top",
      [FY(arms="cheer", acts=[[WT("N01","free",.2),"cheer"]],
          expr="happy"),
       YR(x=.55, z=.25, arms="fists", acts=[[WT("N01","free",.25),"jump"]],
          expr="excited")],
      .2, 0, .1, FY_H)

# Top face: fire warrior running free, laughing
FACE(WT("N01","chains",-.0), "top",
     [FY(arms="run", acts=[[WT("N01","chains"),"laugh",{"len":.6}]], expr="happy")],
     0, 0, 0, FY_H)

# plaza face: strawKid sprinting ahead
FACE(WT("N01","open",-.0), "plaza",
     [YR(arms="run", acts=[[WT("N01","open"),"cheer",{"len":.6}]], expr="excited")],
     0, 0, 2, YR_H)

# Top: wide — both running off the platform
FULL(WT("N01","insult",-.9), "top",
     [FY(arms="run", acts=[[WT("N01","insult",-.9),"exit",{"to":"R","run":True}]], expr="happy"),
      YR(x=-.5, arms="run", acts=[[WT("N01","insult",-.9),"exit",{"to":"R","run":True,"d":2.0}]],
         expr="happy")],
     0, 0, 0, FY_H, fov=50, o={"establish":1})

# Face: fire warrior running — head starts to slow, then stops
FACE(WT("N01","insult",-.3), "plazaWar",
     [FY(arms="run", acts=[[WT("N01","insult",-.1),"stagger",{"len":.5}]],
         expr="anger")],
     0, 0, 3, FY_H)

# Face: the warrior stopped, turning around — the moment
FACE(WT("N01","turn",-.05), "plazaWar",
     [FY(acts=[[WT("N01","turn"),"turn",{"yaw":-1.4}]],
         expr="anger")],
     0, 0, 3, FY_H)

# ===== N02: captured by a villain, handed over to the navy =====
# banaro — aftermath: the fire warrior on the ground (no captor shown)
FULL("N02", "banaro",
     [FY(c="fireHat@cuffed", arms="knees", y=-.05,
         acts=[["N02","scared",{"len":1.2}]],
         expr="scared")],
     0, 0, 1.5, FY_H, fov=44,
     o={"establish":1,"names":[[.1,"A DEAL WAS STRUCK","Navy + Warlord seat",540,300,GOLD]]})

# banaro face: the fire warrior looking up, defiant
FACE(WT("N02","captured",-.1), "banaro",
     [FY(c="fireHat@cuffed", acts=[["@captured","cross",{"expr":"anger"}]],
         expr="anger")],
     0, 0, 1.5, FY_H)

# plazaWar: the prisoner marched in by marines
WAIST(WT("N02","traded",-.4), "plazaWar",
      [FY(c="fireHat@cuffed", arms="knees",
          acts=[[WT("N02","traded",-.3),"stagger",{"len":.8}]],
          expr="defiant"),
       MA(1,-1.5,.5,arms="guard",expr="stern"),
       MA(2,1.5,.5,arms="guard",expr="stern")],
      0, 0, 2, FY_H,
      o={"establish":1})

# plazaWar wide: the naval assembly
J(WT("N02","Navy",-.2), "plazaWar",
  [MA(1,-2.5,2,arms="guard",acts=[[WT("N02","Navy"),"stomp"]]),
   MA(2,0,3,arms="sword",acts=[[WT("N02","Navy",.3),"flex"]]),
   MA(3,2.5,2,arms="guard",acts=[[WT("N02","Navy",.5),"flex"]]),
   FY(c="fireHat@cuffed",x=0,z=0,arms="knees",expr="defiant")],
  [[0,4.5,16],[0,4.5,15.4]],[[0,1.5,-20],[0,1.5,-20]], 46,
  o={"establish":1})

# plazaWar: fire warrior re-chained on the platform (looking straight ahead)
WAIST(WT("N02","seat",-.05), "top",
      [FY(c="fireHat@cuffed", arms="knees",
          acts=[[WT("N02","seat",-.05),"nod",{"expr":"defiant"}]],
          expr="defiant"),
       MA(1,-1.8,.5,arms="guard")],
      0, 0, .5, FY_H)

# ===== N03: the public execution is announced =====
# Top: fire warrior on the platform under heavy guard
FULL("N03", "top",
     [FY(c="fireHat@cuffed", arms="knees", expr="defiant"),
      MA(1,-2,.5,arms="guard",expr="stern"), MA(2,2,.5,arms="guard",expr="stern"),
      MA(3,0,-1.5,arms="guard",expr="stern")],
     0, 0, 1, FY_H, fov=44)

# plazaWar wide: the naval announcement — tens of thousands assembled
J(WT("N03","announced",-.05), "plazaWar",
  [MA(1,-1.5,1,arms="guard"), MA(2,0,1.5,arms="guard"), MA(3,1.5,1,arms="guard"),
   FY(c="fireHat@cuffed",x=0,z=-3,arms="knees")],
  [[0,8,18],[0,8,17.4]], [[0,2,-28],[0,2,-28]], 50,
  o={"establish":1,
     "words":[[WT("N03","execution"),  "PUBLIC EXECUTION",540,460,145,RED,0,"stamp"]]})

# Top face: the fire warrior receives the news
FACE(WT("N03","execution",-.1), "top",
     [FY(c="fireHat@cuffed",
         acts=[[WT("N03","execution"),"scared",{"len":.8}],
               [WT("N03","execution",.85),"cross",{"expr":"defiant"}]],
         expr="defiant")],
     0, 0, 0, FY_H)

# plazaWar: a wash shot — brief sepia for the father's legacy
J(WT("N03","father",-.15), "plazaWar",
  [FY(c="fireHat@cuffed",x=0,z=-2,arms="knees",expr="defiant",
      acts=[[WT("N03","father"),"nod"]])],
  [[0,4,10],[0,4,9.5]],[[0,2,-6],[0,2,-6]], 46,
  o={"establish":1,
     "wash":[0,[1.0,.88,.72],.2],
     "words":[[WT("N03","father"),"HIS FATHER'S NAME",540,580,120,GOLD,0,"stamp"]]})

# Top: the fire warrior looking up — unbroken
FACE(WT("N03","father",.5), "top",
     [FY(c="fireHat@cuffed",
         acts=[[WT("N03","father",.5),"look",{"yaw":-.4,"expr":"defiant"}]],
         expr="defiant")],
     0, 0, 0, FY_H)

# ===== N04: 43 ships vs 100,000 marines =====
# bayWar establish — the fleet on the horizon
J("N04", "bayWar", [],
  [[0,12,22],[0,12,21.4]], [[0,2,-50],[0,2,-50]], 55,
  o={"establish":1,
     "words":[[0,"43 SHIPS",540,440,160,GOLD,0,"stamp"]]})

# bayWar: crescentGiant commanding from the deck
WAIST(WT("N04","ships",-.05), "bayWar",
      [GF(x=0, z=-5, arms="cheer",
          acts=[[WT("N04","ships"),"point",{"yaw":-.3}]],
          expr="confident")],
      0, 0, -5, GF_H, fov=38)

# plazaWar: marine ranks filling the plaza
J(WT("N04","Navy",-.1), "plazaWar",
  [MA(1,-2.5,2,acts=[[WT("N04","Navy"),"stomp",{"n":2}]]),
   MA(2,0,3,acts=[[WT("N04","Navy",.2),"flex"]]),
   MA(3,2.5,2,acts=[[WT("N04","Navy",.4),"stomp",{"n":2}]]),
   MA(1,-2.5,-1,k="ma1b",acts=[[WT("N04","Navy",.1),"flex"]]),
   MA(2,0,-1,k="ma2b"), MA(3,2.5,-1,k="ma3b")],
  [[0,6,16],[0,6,15.4]], [[0,2,-28],[0,2,-28]], 50,
  o={"establish":1,
     "words":[[WT("N04","hundred"),"100,000 MARINES",540,440,145,ORNG,0,"stamp"]]})

# plazaWar: WAIST of two marine generals
WAIST(WT("N04","marines",-.05), "plazaWar",
      [MA(2,-.42,.5, arms="guard",
          acts=[[WT("N04","marines"),"flex"]],
          expr="stern"),
       MA(1,.42,.3, arms="guard",
          acts=[[WT("N04","marines",.3),"stomp"]],
          expr="stern")],
      0, 0, .5, MN_H)

# bayWar: crescentGiant face — determined
FACE(WT("N04","admirals",-.2), "bayWar",
     [GF(x=0, z=-5,
         acts=[[WT("N04","admirals"),"stagger",{"len":.4}],
               [WT("N04","admirals",.5),"flex",{"len":.8}]],
         expr="confident")],
     0, 0, -5, GF_H, fov=38)

# bayWar wide: opposing fleets face off
J(WT("N04","Warlords",-.2), "bayWar", [],
  [[0,10,20],[0,10,19.4]], [[0,3,-45],[0,3,-45]], 54,
  o={"establish":1,
     "words":[[WT("N04","Warlords"),"THE GREATEST WAR",540,450,140,WHITE,0,"stamp"]]},
  kicks=[.1])

# ===== N05: the rescuer falls from the sky =====
# skyfall — the falling battleship
J("N05", "skyfall",
  [DFX("fallShip", 0, -8, -40, 12, amt=K([0,.2],[1,1],e="o"), k="ship1")],
  [[0,2,6],[0,2,5.4]], [[0,-12,-50],[0,-12,-50]], 55,
  o={"establish":1,
     "words":[[0,"FELL FROM THE SKY",540,420,145,BLUE,0,"stamp"]]},
  kicks=[.3,.85])

# skyfall face: the strawKid falling in
FULL(WT("N05","sky",-.05), "skyfall",
     [YR(x=0, y=.5, z=-5,
         acts=[[WT("N05","sky",.02),"drop",{"h":3.5}]],
         expr="excited")],
     0, .5, -5, YR_H, fov=48)

# plazaWar: strawKid crashes in with prisoners
J(WT("N05","battleship",-.1), "plazaWar",
  [YR(x=0, z=1,
      acts=[[WT("N05","battleship"),"slam"]],
      expr="excited"),
   CN(1,-1.5,2,arms="fists",acts=[[WT("N05","battleship",.3),"cheer"]]),
   CN(2,1.5,2,arms="fists",acts=[[WT("N05","battleship",.5),"jump"]]),
   CN(3,.5,3,arms="fists")],
  [[0,4,14],[0,4,13.4]], [[0,2,-12],[0,2,-12]], 48,
  o={"establish":1,
     "hits":[[WT("N05","battleship"),[0,YR_H*.5,0],1.4,GOLD]],
     "names":[[.05,"AN ARMY OF PRISONERS","the great prison breakout",540,300,BLUE]]},
  kicks=[0])

# plazaWar: prisoners charging
WAIST(WT("N05","prisoners",-.05), "plazaWar",
      [CN(1,-1.4,.5, arms="fists",
          acts=[[WT("N05","prisoners"),"cheer"]],
          expr="excited"),
       CN(2,.0,.2, arms="fists",
          acts=[[WT("N05","prisoners",.2),"jump"]],
          expr="excited"),
       YR(x=1.3,z=.4, arms="fists",
          acts=[[WT("N05","prisoners",.1),"punch"]],
          expr="excited")],
      0, 0, .4, MN_H)

# plazaWar: strawKid punching through marines
WAIST(WT("N05","broken",-.3), "plazaWar",
      [YR(x=0,
          acts=[[WT("N05","broken",-.3),"punch",{"n":2}]],
          expr="excited"),
       MA(1,-1.5,.5, acts=[[WT("N05","broken",-.2),"hit"]], expr="shock"),
       MA(2,1.5,.5, acts=[[WT("N05","broken",-.1),"stagger"]], expr="shock")],
      0, 0, .5, YR_H,
      o={"hits":[[WT("N05","broken",-.3),[-.8,YR_H*.7,.5],.8,WHITE,"soft"],
                 [WT("N05","broken",-.1),[.8,YR_H*.7,.5],.8,WHITE,"soft"]]})

# ===== N06: punched across the plaza, climbed, unlocked the cuffs =====
# plazaWar: strawKid sprinting across
FULL("N06", "plazaWar",
     [YR(x=-1.5, z=1,
         acts=[["N06","enter",{"from":"L","run":True,"d":3}]],
         expr="excited"),
      MA(1,.5,1, arms="guard",
         acts=[["N06","hit"]],
         expr="shock"),
      MA(2,2,1.5, arms="guard",
         acts=[["N06","stagger"]],
         expr="shock")],
     0, 0, 1, YR_H, fov=48,
     o={"hits":[["N06",[.5,YR_H*.7,1],.9,WHITE,"soft"]]})

# plazaWar: strawKid full sprint — camera follows
WAIST(WT("N06","punched",-.0), "plazaWar",
      [YR(x=0, arms="run",
          acts=[[WT("N06","punched"),"punch",{"n":3}]],
          expr="excited"),
       MA(1,-2,1, arms="sword",
          acts=[[WT("N06","punched",.2),"hit"]],
          expr="shock")],
      0, 0, 1, YR_H)

# top: strawKid climbs the execution platform
FULL(WT("N06","climbed",-.1), "top",
     [YR(x=0, y=0,
         acts=[[WT("N06","climbed"),"jump"],
               [WT("N06","climbed",.55),"nod",{"expr":"excited"}]],
         expr="excited"),
      FY(c="fireHat@cuffed",x=.5,z=.5,arms="knees",expr="hope")],
     0, 0, 2, YR_H, fov=46)

# top face: fire warrior looking at the rescuer — hope
FACE(WT("N06","platform",-.05), "top",
     [FY(c="fireHat@cuffed",
         acts=[[WT("N06","platform"),"doubletake"]],
         expr="excited")],
     0, 0, 0, FY_H)

# top: the cuffs unlocking — big impact
WAIST(WT("N06","unlocked",-.05), "top",
      [FY(c="fireHat@cuffed",
          acts=[[WT("N06","unlocked"),"bonk"]],
          expr="shock"),
       YR(x=.55, z=.3, arms="grab",
          acts=[[WT("N06","unlocked"),"glint",{"at":"hand"}]],
          expr="excited")],
      .2, 0, .1, FY_H,
      o={"hits":[[WT("N06","unlocked"),[0,FY_H*.8,.1],1.3,GOLD,"soft"],
                 [WT("N06","unlocked",.1),[0,FY_H*.8,.1],.8,WHITE,"soft"]]},
      kicks=[0])

# ===== N07: free — brothers run; the elder stays =====
# plaza: both running side by side
FULL("N07", "plaza",
     [FY(x=-.6, arms="run",
         acts=[["N07","enter",{"from":"L","run":True,"d":2.5}]],
         expr="happy"),
      YR(x=.6, arms="run",
         acts=[["N07","enter",{"from":"L","run":True,"d":2.0}]],
         expr="happy")],
     0, 0, 2.5, FY_H, fov=46, o={"establish":1})

# face: fire warrior running free
FACE(WT("N07","free",.15), "plaza",
     [FY(arms="run",
         acts=[[WT("N07","free",.15),"laugh",{"len":.8}]],
         expr="happy")],
     0, 0, 3, FY_H)

# plazaWar: crescentGiant pointing everyone home — sync to "ran"
WAIST(WT("N07","brothers",-.1), "plazaWar",
      [GF(x=0, z=-5,
          acts=[[WT("N07","brothers"),"point",{"yaw":-.4,"until":1.8}],
                [WT("N07","ran"),"nod",{"n":2}],
                [WT("N07","ships"),"present",{"len":.8}]],
          expr="confident")],
      0, 0, -5, GF_H, fov=38)

# plazaWar: crescentGiant face close-up — a moment of peace
FACE(WT("N07","side",-.05), "plazaWar",
     [GF(x=0, z=-5,
         acts=[[WT("N07","side"),"nod",{"n":3}]],
         expr="smile")],
     0, 0, -5, GF_H, fov=35)

# plazaWar: crescentGiant face — calm and proud
FACE(WT("N07","home",-.05), "plazaWar",
     [GF(x=0, z=-5,
         acts=[[WT("N07","home"),"bow",{"len":.6}]],
         expr="smile")],
     0, 0, -5, GF_H, fov=35)

# plazaWar: crescentGiant stays behind — turns to face the enemy
WAIST(WT("N07","stayed",-.2), "plazaWar",
      [GF(x=0, z=-4,
          acts=[[WT("N07","stayed",-.1),"turnaway",{"dir":-1,"len":1.0}]],
          expr="confident")],
      0, 0, -4, GF_H, fov=36)

# plazaWar: crescentGiant from behind — back to us, facing the battle
J(WT("N07","behind",-.1), "plazaWar",
  [GF(x=0, z=-5, face="away",
      acts=[[WT("N07","behind"),"flex",{"len":.7}]],
      expr="confident")],
  [[0,3.5,4],[0,3.5,3.4]], [[0,2,-28],[0,2,-28]], 48)

# plaza: the two brothers running toward the ships (distant)
J(WT("N07","behind",.4), "plaza",
  [FY(x=-.8, z=-3, arms="run",
      acts=[[WT("N07","behind",.4),"exit",{"to":"R","run":True,"d":2.5}]],
      expr="happy"),
   YR(x=.6, z=-3, arms="run",
      acts=[[WT("N07","behind",.5),"exit",{"to":"R","run":True,"d":2.0}]],
      expr="happy")],
  [[0,3.5,10],[0,3.5,9.5]], [[0,2,-30],[0,2,-30]], 50,
  o={"establish":1})

# ===== N08: "That should have been the ending." =====
# plazaWar quiet — a brief wide pause
J("N08", "plazaWar", [],
  [[0,7,16],[0,7,15.5]], [[0,2,-35],[0,2,-35]], 52,
  o={"establish":1,
     "words":[[.1,"THAT SHOULD HAVE BEEN THE ENDING.",540,520,100,WHITE,0]]})

# crescentGiant face — calm and proud
FACE(WT("N08","ending",-.05), "plazaWar",
     [GF(x=0, z=-5,
         acts=[[WT("N08","ending"),"bow",{"len":.9}]],
         expr="smile")],
     0, 0, -5, GF_H, fov=35)

# ===== N09: the insult — "loser from a dead era" =====
# plazaGrim: magmaSuit enters
FULL("N09", "plazaGrim",
     [MO(x=0, z=1,
         acts=[["N09","enter",{"from":"R","d":1.0}]],
         expr="contemptuous")],
     0, 0, 1.5, MO_H, fov=44,
     o={"names":[[.2,"THE MAGMA ADMIRAL","Navy's most feared weapon",540,300,RED]]})

# plazaGrim: "THEN THE TWIST" — magmaSuit face close-up
FACE(WT("N09","twist",-.05), "plazaGrim",
     [MO(x=0, z=1,
         acts=[[WT("N09","twist"),"doubletake"]],
         expr="contemptuous")],
     0, 0, 1.5, MO_H)

# plazaGrim: magmaSuit speaking — point at crescentGiant
WAIST(WT("N09","loser",-.1), "plazaGrim",
      [MO(x=0, z=1,
          acts=[[WT("N09","loser",-.1),"point",{"yaw":-.3}],
                [WT("N09","loser",.5),"flex",{"len":.6}]],
          expr="contemptuous")],
      0, 0, 1.5, MO_H)

# stamp word card
J(WT("N09","loser"), "plazaGrim",
  [MO(x=0, z=1, arms="point",
      acts=[[WT("N09","loser"),"flex",{"len":.5}],
            [WT("N09","era",-.1),"cross",{"expr":"contemptuous"}]],
      expr="contemptuous")],
  [[0,3,10],[0,3,9.5]], [[0,2,-5],[0,2,-5]], 46,
  o={"establish":1,"words":[[WT("N09","loser"),"A LOSER FROM A DEAD ERA",540,480,118,RED,0,"stamp"]]},
  kicks=[0])

# plazaGrim: crescentGiant reacts — doubletake
WAIST(WT("N09","era",-.05), "plazaGrim",
      [GF(x=0, z=-5,
          acts=[[WT("N09","era"),"doubletake"],
                [WT("N09","era",.55),"cross",{"expr":"anger"}]],
          expr="anger")],
      0, 0, -5, GF_H, fov=36)

# plazaGrim: crescentGiant face — jaw tight
FACE(WT("N09","relic",-.05), "plazaGrim",
     [GF(x=0, z=-5,
         acts=[[WT("N09","relic"),"stagger",{"len":.4}],
               [WT("N09","relic",.5),"flex",{"len":.7}]],
         expr="anger")],
     0, 0, -5, GF_H, fov=34)

# plazaGrim: magmaSuit contemptuous laugh
FACE(WT("N09","more",-.1), "plazaGrim",
     [MO(x=0, z=1,
         acts=[[WT("N09","more",-.1),"laugh",{"len":.8}]],
         expr="contemptuous")],
     0, 0, 1.5, MO_H)

# ===== N10: the fire warrior stops and turns back =====
# plaza: the fire warrior running — feet slowing
WAIST("N10", "plaza",
      [FY(x=0, arms="run",
          acts=[["N10","enter",{"from":"R","run":True,"d":2}],
                [WT("N10","running",.2),"stagger",{"len":.5}]],
          expr="happy")],
      0, 0, 2, FY_H)

# plazaGrim: fire warrior stopped — back turned to us
J(WT("N10","stopped",-.05), "plazaGrim",
  [FY(x=0, z=1, arms="fists", face="away",
      acts=[[WT("N10","stopped"),"look",{"yaw":.6,"len":.5}]],
      expr="anger")],
  [[0,2.8,8],[0,2.8,7.5]], [[0,2,-15],[0,2,-15]], 46,
  o={"establish":1})

# plazaGrim face: fire warrior turning — the decision
FACE(WT("N10","turned",-.05), "plazaGrim",
     [FY(x=0, z=1,
         acts=[[WT("N10","turned"),"turn",{"yaw":-1.5}]],
         expr="anger")],
     0, 0, 1, FY_H)

# plazaGrim: fire warrior walking back
WAIST(WT("N10","back",-.05), "plazaGrim",
      [FY(x=0, z=1, arms="fists",
          acts=[[WT("N10","back"),"enter",{"from":"R","d":1.5}],
                [WT("N10","fight"),"punch"]],
          expr="anger"),
       MO(x=0, z=-3, arms="cross", expr="contemptuous")],
      0, 0, 1, FY_H, fov=44)

# stamp: "HE TURNED BACK"
J(WT("N10","magma",-.2), "plazaGrim",
  [FY(x=0, z=1, arms="fists", expr="anger"),
   MO(x=0, z=-3, arms="cross", expr="contemptuous")],
  [[0,4,14],[0,4,13.5]], [[0,2,-15],[0,2,-15]], 48,
  o={"establish":1,"words":[[WT("N10","magma",-.2),"HE TURNED BACK",540,460,140,RED,0,"stamp"]]},
  kicks=[0])

# plazaGrim: fire warrior face — fierce
FACE(WT("N10","magma",-.0), "plazaGrim",
     [FY(x=0, z=1,
         acts=[[WT("N10","magma"),"flex",{"len":.6}],
               [WT("N10","magma",.65),"glint",{"at":"head"}]],
         expr="anger")],
     0, 0, 1, FY_H)

# ===== N11: fire cannot touch magma =====
# plazaGrim: fighter vs magma officer — profile showdown
FULL(WT("N11","burns",-.5), "plazaGrim",
     [FY(x=-.9, z=.5, sideOK=1, face="mo",
         acts=[[WT("N11","burns",-.5),"kick",{"n":2}]],
         expr="anger"),
      MO(x=.9, z=.5, sideOK=1, face="fy", k="mo",
         acts=[[WT("N11","burns",-.3),"cross",{"expr":"contemptuous"}]],
         expr="contemptuous")],
     .0, 0, .5, FY_H, fov=44)

# plazaGrim: fire warrior launches fireBlast
WAIST(WT("N11","fire",-.05), "plazaGrim",
      [FY(x=-.9, z=.5, sideOK=1, face="mo", arms="windup",
          acts=[[WT("N11","fire"),"punch"]],
          expr="anger"),
       DFX("fireBlast", -.9, 0, .5, 2.4, amt=K([0,.0],[WT("N11","fire"),.0],[WT("N11","fire",.05),1],[WT("N11","fire",.7),.8],[WT("N11","flames",-.05),.0],e="io"), k="ff1")],
      -.4, 0, .5, FY_H, fov=44)

# plazaGrim: magmaSuit untouched — fire washes off
WAIST(WT("N11","flames",-.05), "plazaGrim",
      [MO(c="magmaSuit@magma", x=.9, z=.5, sideOK=1, face="fy",
          acts=[[WT("N11","flames"),"shrug",{"expr":"contemptuous"}]],
          expr="contemptuous")],
      .9, 0, .5, MO_H)

# plazaGrim: fire warrior shocked — stagger
FACE(WT("N11","touch",-.1), "plazaGrim",
     [FY(x=0,
         acts=[[WT("N11","touch",-.1),"stagger",{"len":.6}],
               [WT("N11","touch",.5),"scared",{"len":.5}]],
         expr="scared")],
     0, 0, .5, FY_H)

# plazaGrim: magmaSuit arm grows magma
WAIST(WT("N11","touch",.2), "plazaGrim",
      [MO(c="magmaSuit@magma", x=.5, z=1,
          acts=[[WT("N11","touch",.2),"flex",{"len":.7}]],
          expr="contemptuous"),
       DFX("magma", .5, 0, 1, 2.4,
           mode="fist",
           amt=K([0,.0],[WT("N11","touch",.25),.0],[WT("N11","touch",.3),.8],[WT("N11","touch",.8),1],e="io"),
           k="mg1")],
      .5, 0, 1, MO_H, fov=44)

# ===== N12: the sacrifice =====
# plazaGrim: magmaSuit lunges toward strawKid
FULL(WT("N12","went",-.05), "plazaGrim",
     [MO(c="magmaSuit@magma", x=.5, z=1,
         acts=[[WT("N12","went"),"enter",{"from":"R","d":2,"run":True}]],
         expr="anger"),
      YR(x=-1, z=.5, arms="scared",
         acts=[[WT("N12","instead",-.1),"scared",{"len":.7}]],
         expr="scared")],
     -.3, 0, .8, MO_H, fov=46)

# plazaGrim: strawKid backing away
WAIST(WT("N12","instead",-.05), "plazaGrim",
      [YR(x=0, z=1, arms="scared",
          acts=[[WT("N12","instead"),"stagger",{"len":.5}]],
          expr="scared")],
      0, 0, 1, YR_H)

# plazaGrim: the fire youth dashes in from the left to cover his brother
WAIST(WT("N12","ace",-.1), "plazaGrim",
      [FY(x=0, z=1, arms="run",
          acts=[[WT("N12","ace",-.1),"enter",{"from":"L","run":True,"d":.45}],
                [WT("N12","threw"),"doubletake"],
                [WT("N12","himself"),"flex"]],
          expr="anger")],
      0, 0, 1, FY_H)

# plazaGrim three-shot: brother cowering left, fire youth bracing in the middle, admiral punching from the right;
# the lava arm comes in at chest height on "taking a magma fist" and goes straight through
FULL(WT("N12","front",-.05), "plazaGrim",
     [YR(x=-.95, z=.7, arms="scared",
         acts=[[WT("N12","front"),"scared",{"len":.7}],
               [WT("N12","fist"),"doubletake"]],
         expr="scared"),
      FY(x=-.25, z=1,
         acts=[[WT("N12","front"),"flex"],
               [WT("N12","fist"),"hit",{"at":"body","size":1.0}],
               [WT("N12","straight"),"stagger",{"len":.5,"size":0}]],
         expr="anger"),
      MO(c="magmaSuit@magma", x=.85, z=.8, sideOK=1, face="fy", k="mo",
         acts=[[WT("N12","taking"),"punch",{"size":0}],
               [WT("N12","through"),"flex",{"len":.4}]],
         expr="anger"),
      DFX("magma", .27, .5, 1.12, 1.0,
          mode="fist", flip=True, yo=-80,
          amt=K([0,0],[WT("N12","taking",.05),0],[WT("N12","magma",.1),1],[WT("N12","chest",.3),1],e="io"),
          k="mg2")],
     .1, 0, .9, FY_H, fov=46,
     o={"hits":[[WT("N12","fist"),[-.18,1.1,1.15],1.8,ORNG],
                [WT("N12","fist",.06),[-.18,1.1,1.15],1.1,WHITE]]},
     kicks=[0])

# plazaGrim: the impact — the burned hole, close
WAIST(WT("N12","chest",-.05), "plazaGrim",
      [FY(c="fireHat@hurt", x=0, z=1, arms="scared",
          acts=[[WT("N12","chest"),"hit",{"size":0}],[WT("N12","chest",.4),"stagger",{"len":.6,"size":0}]],
          expr="scared")],
      0, 0, 1, FY_H,
      o={"hits":[[WT("N12","chest"),[520,1130],2.0,ORNG,"soft"],
                 [WT("N12","chest",.08),[520,1130],1.2,WHITE,"soft"]]},
      kicks=[0,.12])

# ===== N13: the death — in his brother's arms =====
# plazaGrim: fire warrior falling back
FULL(WT("N13","died",-.1), "plazaGrim",
     [FY(c="fireHat@hurt", x=0, z=1,
         acts=[[WT("N13","died"),"bow",{"len":.8}],
               [WT("N13","died",.8),"stagger",{"len":.9,"size":0}]],
         expr="scared"),
      YR(x=.6, z=1.2,
         acts=[[WT("N13","died",.1),"scared",{"len":.7}]],
         expr="scared")],
     .2, 0, 1, FY_H, fov=44)

# plazaGrim: strawKid catches the fire warrior
WAIST(WT("N13","little",-.0), "plazaGrim",
      [YR(x=.3, z=1,
          acts=[[WT("N13","little"),"bow",{"len":.8}]],
          expr="scared"),
       FY(c="fireHat@hurt", x=-.2, z=1.2, arms="knees",
          acts=[[WT("N13","little",.1),"bow",{"len":.5}]],
          expr="scared")],
      0, 0, 1.1, YR_H)

# plazaGrim: strawKid holds the fire warrior — the hug
WAIST(WT("N13","arms",-.05), "plazaGrim",
      [YR(x=.1, z=1, arms="hug",
          acts=[[WT("N13","arms"),"bow",{"deg":.4,"len":.8}]],
          expr="scared"),
       FY(c="fireHat@hurt", x=-.3, z=1.3, arms="knees",
          acts=[[WT("N13","arms",.1),"bow",{"len":.5}]],
          expr="sad")],
      -.1, 0, 1.2, YR_H)

# plazaGrim face: fire warrior dying
FACE(WT("N13","words",-.1), "plazaGrim",
     [FY(c="fireHat@hurt", x=0, z=1,
         acts=[[WT("N13","words"),"nod",{"expr":"sad"}]],
         expr="sad")],
     0, 0, 1, FY_H)

# stamp: "THANK YOU"
J(WT("N13","thank",-.05), "plazaGrim",
  [YR(x=.1, z=1, arms="hug",
      acts=[[WT("N13","thank"),"bow",{"deg":.3,"len":.7}],
            [WT("N13","loving"),"nod"]],
      expr="scared"),
   FY(c="fireHat@hurt", x=-.3, z=1.3, arms="knees", expr="sad")],
  [[0,2.5,10],[0,2.5,9.5]], [[0,1.5,-8],[0,1.5,-8]], 44,
  o={"establish":1,
     "words":[[WT("N13","thank"),"THANK YOU FOR LOVING ME",540,480,112,WHITE,0,"stamp"],
              [WT("N13","loving"),"20 YEARS OLD",540,640,88,GRY,0]],
     "wash":[WT("N13","thank"),[.95,.88,.95],.2]},
  kicks=[0])

# plazaGrim wide: strawKid cradling, desolate
J(WT("N13","loving",.4), "plazaGrim",
  [YR(x=0, z=1, arms="hug", expr="scared"),
   FY(c="fireHat@hurt", x=-.4, z=1.3, y=-.3, arms="knees", expr="sad")],
  [[0,4,14],[0,4,13.5]], [[0,1.5,-20],[0,1.5,-20]], 46,
  o={"establish":1})

# ===== N14: the elder fights on alone, dies standing =====
# plazaGrim: crescentGiant@hurt wading through marines — quake effect
FULL("N14", "plazaGrim",
     [GF(c="crescentGiant@hurt", x=0, z=-3,
         acts=[["N14","enter",{"from":"L","d":2,"run":False}],
               [WT("N14","fought",.1),"slam"]],
         expr="anger"),
      DFX("quake", 0, 0, -3, 4.5,
          amt=K([0,.0],["N14",.0],[WT("N14","fought"),.0],[WT("N14","fought",.1),1],[WT("N14","fought",1.0),.4],e="io"),
          ring=K([0,.0],[WT("N14","fought",.1),.0],[WT("N14","fought",.15),1],[WT("N14","fought",.5),.0],e="io"),
          k="qk1")],
     0, 0, -3, GF_H, fov=40,
     o={"hits":[["N14",[0,GF_H*.4,-3],1.6,GOLD]],
        "words":[["N14","HE FOUGHT ON ALONE",540,420,118,WHITE,0]]})

# plazaGrim: crescentGiant@hurt face — still defiant
FACE(WT("N14","alone",-.05), "plazaGrim",
     [GF(c="crescentGiant@hurt", x=0, z=-3,
         acts=[[WT("N14","alone"),"flex",{"len":.7}],
               [WT("N14","alone",.75),"stagger",{"len":.4}]],
         expr="anger")],
     0, 0, -3, GF_H, fov=34)

# plazaGrim: marines swarming crescentGiant@hurt
WAIST(WT("N14","standing",-.2), "plazaGrim",
      [GF(c="crescentGiant@hurt", x=0, z=-3,
          acts=[[WT("N14","standing",-.2),"slam"],
                [WT("N14","standing",.4),"flex",{"len":.6}]],
          expr="anger"),
       MA(1,-1.6,-2, arms="sword",
          acts=[[WT("N14","standing",-.1),"hit"]],
          expr="stern"),
       MA(2,1.6,-2, arms="sword",
          acts=[[WT("N14","standing"),"hit"]],
          expr="stern")],
      0, 0, -3, GF_H, fov=36)

# stamp: "267 SWORD CUTS"
J(WT("N14","sword",-.05), "plazaGrim",
  [GF(c="crescentGiant@hurt", x=0, z=-3, arms="fists",
      acts=[[WT("N14","sword"),"slam"],
            [WT("N14","cuts"),"flex",{"len":.7}],
            [WT("N14","wound",-.1),"stagger",{"len":.4}]],
      expr="anger")],
  [[0,4,12],[0,4,11.5]], [[0,2,-18],[0,2,-18]], 44,
  o={"establish":1,
     "words":[[WT("N14","sword"),"267 SWORD CUTS",540,460,148,ORNG,0,"stamp"],
              [WT("N14","wound"),"NOT ONE WOUND ON HIS BACK",540,650,90,WHITE,0,"stamp"]]},
  kicks=[0,.08])

# plazaGrim: crescentGiant@hurt face — unbroken
FACE(WT("N14","wound",-.1), "plazaGrim",
     [GF(c="crescentGiant@hurt", x=0, z=-3,
         acts=[[WT("N14","wound",-.1),"flex",{"len":.7}],
               [WT("N14","wound",.6),"nod"]],
         expr="anger")],
     0, 0, -3, GF_H, fov=34)

# plazaGrim: crescentGiant from BEHIND — no wound on the back (the great reveal)
J(WT("N14","back",-.1), "plazaGrim",
  [GF(c="crescentGiant@hurt", x=0, z=-3, face="away", arms="fists",
      acts=[[WT("N14","back",-.05),"bow",{"deg":.2}]],
      expr="anger")],
  [[0,3,4],[0,3,3.5]], [[0,2,-30],[0,2,-30]], 46)

# plazaGrim: crescentGiant@hurt — final stand, dies standing
J(WT("N14","back",.7), "plazaGrim",
  [GF(c="crescentGiant@hurt", x=0, z=-3, arms="fists",
      acts=[[WT("N14","back",.7),"stagger",{"len":.6}],
            [WT("N14","back",1.3),"flex",{"len":.4}]],
      expr="anger")],
  [[0,4,14],[0,4,13.5]], [[0,2,-20],[0,2,-20]], 44,
  o={"establish":1})

# ===== N15: could not catch him with 100,000 marines =====
# plazaEmpty: magmaSuit walking alone through the aftermath
FULL("N15", "plazaEmpty",
     [MO(x=0, z=1,
         acts=[["N15","enter",{"from":"R","d":1.5}]],
         expr="contemptuous")],
     0, 0, 1, MO_H, fov=44)

# plazaEmpty: magmaSuit face — cold
FACE(WT("N15","catch",-.05), "plazaEmpty",
     [MO(x=0, z=1,
         acts=[[WT("N15","catch"),"look",{"yaw":-.3,"len":.6}],
               [WT("N15","catch",.65),"nod"]],
         expr="contemptuous")],
     0, 0, 1, MO_H)

# plazaEmpty wide: the empty plaza aftermath
J(WT("N15","marines",-.1), "plazaEmpty", [],
  [[0,10,20],[0,10,19.5]], [[0,2,-42],[0,2,-42]], 54,
  o={"establish":1})

# stamp: "ONE SENTENCE"
J(WT("N15","sentence",-.1), "plazaEmpty",
  [MO(x=0, z=1, arms="cross",
      acts=[[WT("N15","sentence",-.1),"flex",{"len":.5}],
            [WT("N15","caught",-.2),"nod",{"expr":"contemptuous"}]],
      expr="contemptuous")],
  [[0,3,10],[0,3,9.5]], [[0,2,-10],[0,2,-10]], 46,
  o={"establish":1,
     "words":[[WT("N15","sentence",-.1),"ONE SENTENCE",540,470,160,RED,0,"stamp"]]},
  kicks=[0])

# plazaGrim callback: a flash of the fire warrior turning back
J(WT("N15","caught",-.1), "plazaGrim",
  [FY(x=0, z=1, arms="fists",
      acts=[[WT("N15","caught",-.1),"turn",{"yaw":-1.5,"len":.4}],
            [WT("N15","caught",.3),"flex",{"len":.5}]],
      expr="anger")],
  [[0,3.5,10],[0,3.5,9.5]], [[0,2,-8],[0,2,-8]], 44,
  o={"establish":1,"wash":[0,[1,.88,.82],.15]})

# ===== N16: could not run while someone insulted the father he chose =====
# plaza callback: memory of running free
FULL("N16", "plaza",
     [FY(x=0, z=2, arms="run",
         acts=[["N16","enter",{"from":"L","run":True,"d":.35}],
               [WT("N16","run"),"cheer",{"len":.6}],
               [WT("N16","navy"),"laugh",{"len":.7}],
               [WT("N16","run",-.05,1),"stagger",{"len":.4}]],
         expr="happy")],
     0, 0, 2, FY_H, fov=46,
     o={"wash":[0,[.95,.92,.85],.2]})

# plazaGrim: fire warrior stopped
FACE(WT("N16","run",0.0,1), "plazaGrim",
     [FY(x=0, z=1,
         acts=[[WT("N16","run",0.0,1),"stagger",{"len":.5}],
               [WT("N16","run",.55,1),"cross",{"expr":"anger"}]],
         expr="anger")],
     0, 0, 1, FY_H)

# plazaEmpty: the empty battlefield
J(WT("N16","insulted",-.1), "plazaEmpty", [],
  [[0,8,18],[0,8,17.5]], [[0,2,-38],[0,2,-38]], 52,
  o={"establish":1})

# stamp: "THE FATHER HE CHOSE"
J(WT("N16","father",-.05), "plazaEmpty",
  [FY(c="fireHat@hurt", x=0, z=1, arms="knees",
      acts=[[WT("N16","father",-.05),"nod",{"expr":"sad"}],
            [WT("N16","chose",-.1),"bow",{"deg":.2,"len":.6}]],
      expr="sad")],
  [[0,2.5,10],[0,2.5,9.5]], [[0,1.5,-8],[0,1.5,-8]], 44,
  o={"establish":1,
     "words":[[WT("N16","father",-.05),"THE FATHER HE CHOSE",540,480,138,GOLD,0,"stamp"]]})

# plazaGrim face: fire warrior@hurt — his last look
FACE(WT("N16","chose",-.1), "plazaGrim",
     [FY(c="fireHat@hurt", x=0, z=1,
         acts=[[WT("N16","chose",-.1),"nod",{"expr":"sad"}]],
         expr="sad")],
     0, 0, 1, FY_H,
     o={"wash":[0,[.9,.82,.78],.2]})

# ===== N17: outro =====
# bayWar final wide
J("N17", "bayWar", [],
  [[0,10,20],[0,10,19.5]], [[0,2,-45],[0,2,-45]], 54,
  o={"establish":1})

# Title repeat stamp: "HE WAS FREE?!"
J(WT("N17","follow",0.0), "plazaEmpty", [],
  [[0,8,18],[0,8,17.5]], [[0,2,-35],[0,2,-35]], 52,
  o={"words":[[WT("N17","follow"),"HE WAS FREE?!",540,440,195,GOLD,0,"stamp"],
              [WT("N17","follow",.5),"Follow for more",540,650,88,WHITE,0]],
     "wash":[0,[1,.96,.82],.3]})

# ---- save ----
import os; os.makedirs(ROOT + "/build", exist_ok=True)
lines = ["N%02d" % i for i in range(1, 18)]
# gaps between narration lines (seconds of silence between consecutive lines)
gaps = {l: 0.18 for l in lines}
gaps.update({"N01": 0.30, "N02": 0.22, "N03": 0.22, "N07": 0.28, "N08": 0.45,
             "N09": 0.22, "N12": 0.22, "N13": 0.28, "N14": 0.28, "N17": 0.20})
# a whip transition on every change of place (the reference cuts scene to scene with a blurred whip)
PLACE = lambda st: "plaza" if st.startswith("plaza") or st == "top" else "bay" if st.startswith("bay") else st
last = -9
for i in range(2, len(S)):
    if PLACE(S[i]["o"]["set"]) != PLACE(S[i-1]["o"]["set"]) and "tr" not in S[i] and i - last >= 4: S[i]["tr"] = "whip"; last = i
ep = {
    "lead": 0.05, "tail": 1.8, "start": 0.4,
    "title": {"text": "HE WAS FREE?!", "sub": "THE FIRE WARRIOR'S LAST STAND", "until": "N01"},
    "gaps": gaps,
    "look": {"sat": 1.3, "con": .36, "vig": .6, "warm": [1.08, 1.0, .9], "cool": [.9, .95, 1.12]},
    "bloom": .5, "bloomT": .9,
    "shots": S
}
out = ROOT + "/build/op08.shots.json"
open(out, "w").write(json.dumps(ep, indent=1, ensure_ascii=False))
print(f"Generated {len(S)} shots → build/op08.shots.json")
