"""The old engine's acting, ported to the Blender card rig (user, after rejecting motion capture: "the one we did on like the
nothing happened" = OP06, made with p3d/acts.js + art/paper2d.js). Pure python, no bpy.

What made it read well, and what this file reproduces:
  - a library of hand-designed key poses (POSE: upper-arm angle + elbow bend per arm, from paper2d.js), each with a whole-body
    attitude (BODYP: stance, hip/weight shift, lean, head tilt, squash) and a matching expression;
  - actions (ACTS, from acts.js) that expand into pose / leg / expression keys: anticipation, a SNAP into the pose with an
    overshoot (snapE), a hold, and a settle back to the pose the character had before;
  - life between actions: slow arm drift, a breathing bob, the weight rolling from leg to leg in calm poses, a dip through every
    pose change, nod beats, a laugh bounce, a shock hop, head pops when the face changes;
  - effects on the body: wobble lines (( )) when shaking or straining, glints, impact bursts and rings, shakes.
Angles: a = upper arm from hanging straight down, swinging OUT from the body; b = forearm relative to the upper arm (negative
folds it in toward the chest). Arm 0 = screen left (sd -1), arm 1 = screen right (sd +1). Pixels are the old 470 px-leg canvas.
"""
import math

PX = 1 / 212.0                      # old canvas px -> painter units (old leg 450 px ~ our 2.12-unit leg)
POSE = {'idle': [[.12, -.25], [.12, -.25]], 'hips': [[.85, -2.0], [.85, -2.0]], 'wave': [[2.55, .4], [.12, -.25]], 'point': [[1.5, -.05], [.12, -.25]],
        'up': [[2.7, .15], [2.7, .15]], 'cheer': [[2.65, .2], [.12, -.25]], 'fists': [[.35, -2.0], [.35, -2.0]], 'punch': [[1.6, 0], [.4, -2.1]],
        'cross': [[.3, -2.25], [.35, -2.15]], 'cheeks': [[.3, -2.65], [.3, -2.65]], 'chin': [[.25, -2.75], [.3, -2.1]], 'hold': [[.4, -1.25], [.12, -.25]],
        'show': [[1.1, -.7], [.12, -.25]], 'grab': [[1.3, -.25], [1.3, -.25]], 'strain': [[.3, .25], [.3, .25]], 'shrug': [[.9, 1.1], [.9, 1.1]],
        'sad': [[.04, -.1], [.04, -.1]], 'reach': [[1.65, -.1], [.12, -.25]], 'face': [[.25, -2.85], [.12, -.25]], 'hug': [[1.1, -1.5], [1.1, -1.5]],
        'straps': [[.06, -1.62], [.06, -1.62]], 'present': [[.75, .75], [.75, .75]], 'temple': [[.55, -2.95], [.2, -2.0]], 'offer': [[1.35, -.9], [.2, -2.05]],
        'lift': [[2.2, -.6], [.2, -2.05]], 'fall': [[1.9, .3], [1.6, .4]], 'shrugs': [[.75, 1.25], [.75, 1.25]], 'punchL': [[.4, -2.1], [1.6, 0]],
        'recoil': [[2.2, .4], [2.25, .3]], 'flail': [[2.6, .6], [1.9, -.5]], 'block': [[.95, -2.5], [1.05, -2.4]], 'claw': [[1.4, -.3], [.4, -2.1]],
        'clutch': [[.35, -1.3], [.4, -1.25]], 'hammer': [[2.9, -.2], [2.9, -.2]], 'dodge': [[.5, -2.2], [.25, .2]], 'uppercut': [[2.4, -1.1], [.4, -2.1]],
        'guard': [[.75, -2.45], [.85, -2.3]], 'windup': [[2.2, .7], [.6, .2]], 'balance': [[1.55, .1], [1.55, .1]], 'knees': [[.25, -.05], [.25, -.05]],
        'flex': [[1.45, 1.6], [1.45, 1.6]], 'stretch': [[1.57, 0], [.4, -.5]], 'pray': [[.45, -2.2], [.45, -2.2]],
        # added for this rig: one arm raised high, and a salute (hand to the brow)
        'raise': [[2.6, .25], [.12, -.25]], 'salute': [[2.05, 1.95], [.12, -.25]],
        # the reference creator's signature gestures (docs/ref/op09/creator_making, docs/ref/op10/creator_living_world):
        'tada': [[2.0, .25], [2.0, .25]],          # both arms thrown out wide ("ta-da", the gas-lab villain's reveal)
        'tadaup': [[2.45, .35], [2.45, .35]],      # both arms up and wide, celebrating
        'clasp': [[.35, -1.45], [.35, -1.45]],     # hands clasped in front at the waist, rubbing (scheming, "loved it")
        'palm': [[.12, -.25], [1.2, 1.95]],        # one open hand raised beside the head (the surgeon explaining)
        'side': [[.12, -.25], [1.15, .05]],        # one arm straight out to the side, presenting what is beside him
        'forehead': [[.12, -.25], [2.15, 2.05]]}   # a hand flung up to the forehead (the scientist)
POSE_EX = {'idle': None, 'wave': 'happy', 'cheer': 'laugh', 'up': 'excited', 'hips': 'confident', 'point': 'shout', 'fists': 'determined', 'punch': 'fierce',
           'cross': 'smug', 'cheeks': 'shock', 'chin': 'think', 'hold': 'smile', 'show': 'excited', 'grab': 'determined', 'strain': 'strain', 'shrug': 'awkward',
           'sad': 'sad', 'reach': 'worry', 'face': 'tired', 'guard': 'determined', 'windup': 'determined', 'knees': 'tired', 'flex': 'confident', 'stretch': 'shout',
           'tada': 'laugh', 'tadaup': 'laugh', 'clasp': 'smug', 'palm': None, 'side': None, 'forehead': 'shock', 'punchL': 'fierce', 'recoil': 'pain', 'flail': 'shock', 'block': 'grit', 'claw': 'snarl', 'clutch': 'pain', 'hammer': 'battlecry', 'uppercut': 'battlecry'}
LEGS = {'stand': dict(w=0, drop=0, lift=(0, 0), kx=(0, 0)), 'wide': dict(w=45, drop=20, lift=(0, 0), kx=(0, 0)), 'ready': dict(w=60, drop=70, lift=(0, 0), kx=(0, 0)),
        'crouch': dict(w=75, drop=160, lift=(0, 0), kx=(0, 0)), 'dip': dict(w=18, drop=85, lift=(0, 0), kx=(0, 0)), 'squat': dict(w=100, drop=240, lift=(0, 0), kx=(0, 0)),
        'jump': dict(w=15, drop=40, lift=(130, 130), kx=(0, 0)), 'tiptoe': dict(w=0, drop=-10, lift=(16, 16), kx=(0, 0)),
        'kickR': dict(w=10, drop=20, lift=(330, 0), kx=(150, 0)), 'kickL': dict(w=10, drop=20, lift=(0, 330), kx=(0, 150)),
        'stepR': dict(w=0, drop=10, lift=(80, 0), kx=(20, 0)), 'stepL': dict(w=0, drop=10, lift=(0, 80), kx=(0, 20)),
        'lunge': dict(w=70, drop=85, lift=(0, 0), kx=(55, -14)), 'lungeR': dict(w=70, drop=85, lift=(0, 0), kx=(-14, 55)),
        'brace': dict(w=85, drop=55, lift=(0, 0), kx=(0, 0)), 'slump': dict(w=-4, drop=34, lift=(0, 0), kx=(0, 0)), 'knock': dict(w=-22, drop=70, lift=(0, 0), kx=(-12, -12))}
BDEF = dict(st='stand', hip=0, lean=0, tw=0, tilt=0, sq=.7, hop=0)
BODYP = {'wave': dict(hip=20, lean=-.05, tw=-.15, tilt=-.08, sq=.8), 'point': dict(st='wide', hip=16, lean=-.07, tw=-.45, tilt=-.04, sq=1),
         'hips': dict(st='wide', hip=22, lean=.03, tilt=.08, sq=.7), 'cross': dict(hip=-20, lean=-.02, tw=.12, tilt=-.06), 'fists': dict(st='ready', sq=1),
         'punch': dict(st='lunge', hip=-22, lean=-.15, tw=-.5, sq=1.5), 'punchL': dict(st='lungeR', hip=22, lean=.15, tw=.5, sq=1.5),
         'cheer': dict(st='tiptoe', lean=-.05, tilt=.1, sq=1.3, hop=1), 'up': dict(st='tiptoe', tilt=-.1, sq=1.2), 'cheeks': dict(st='knock', lean=.03, tilt=.04, sq=1.3),
         'chin': dict(hip=18, lean=.02, tw=.18, tilt=.12), 'temple': dict(hip=-14, tw=.12, tilt=-.12), 'hold': dict(hip=10, tw=-.15),
         'show': dict(st='stepR', lean=-.06, tw=-.32, sq=.8), 'present': dict(st='wide', lean=.02, tilt=.05, sq=.9), 'shrug': dict(hip=14, tilt=.16, sq=1),
         'shrugs': dict(hip=-14, tilt=-.14, sq=1), 'sad': dict(st='slump', tilt=.05, sq=.5), 'reach': dict(st='lunge', hip=-18, lean=-.13, tw=-.4, sq=1.2),
         'claw': dict(st='ready', lean=-.09, tw=-.32, sq=1.2), 'offer': dict(st='stepR', lean=-.06, tw=-.28, sq=.9), 'lift': dict(st='tiptoe', lean=.02, tilt=-.06, sq=1.1),
         'fall': dict(st='brace', lean=.12, tilt=.1, sq=1.4), 'straps': dict(hip=14, tilt=.04), 'guard': dict(st='ready', sq=1), 'block': dict(st='brace', lean=.05, sq=1.2),
         'face': dict(st='knock', tilt=.1, sq=1), 'hug': dict(hip=8, tilt=.08), 'recoil': dict(st='brace', lean=.14, tilt=.12, sq=1.5), 'flail': dict(st='wide', lean=.06, tilt=.1, sq=1.3),
         'clutch': dict(st='knock', lean=.05, tilt=.08, sq=1), 'dodge': dict(st='lunge', hip=-30, lean=-.12, sq=1.2), 'pray': dict(tilt=.05), 'flex': dict(st='wide', sq=1.2),
         'knees': dict(st='crouch', lean=.04, sq=1), 'tada': dict(st='wide', lean=-.03, tilt=-.08, sq=1.3), 'tadaup': dict(st='tiptoe', tilt=-.1, sq=1.3),
         'clasp': dict(hip=12, lean=.04, tilt=.1, sq=.8), 'palm': dict(hip=14, tilt=.08, sq=.9), 'side': dict(st='wide', hip=-12, lean=.03, tilt=.05, sq=.9),
         'forehead': dict(st='knock', lean=.05, tilt=.1, sq=1.2), 'raise': dict(hip=16, lean=-.04, tilt=-.06, sq=.9), 'salute': dict(hip=-8, tilt=-.05, sq=.8), 'strain': dict(st='brace', sq=1.2)}
# old expressions -> this rig's faces (FACES in op09_render.py)
EXMAP = {'neutral': 'neutral', 'smile': 'kind', 'happy': 'happy', 'laugh': 'happy', 'excited': 'happy', 'smug': 'smug', 'confident': 'smug', 'determined': 'angry',
         'angry': 'angry', 'furious': 'rage', 'shout': 'shout', 'shock': 'shock', 'scared': 'shock', 'awkward': 'sad', 'tired': 'bored', 'think': 'bored',
         'fierce': 'rage', 'grit': 'rage', 'battlecry': 'shout', 'strain': 'rage', 'pain': 'pain', 'hurt': 'pain', 'worry': 'sad', 'sad': 'sad', 'closed': 'sleep',
         'snarl': 'angry', 'cry': 'sad', 'alert': 'alert'}
R = 'REST'


def body(n): b = dict(BDEF); b.update(BODYP.get(n.rstrip('~'), {})); return b
def mir(n): return n[:-1] if n.endswith('~') else n + '~'          # '~' = the same pose with the arms swapped (the other hand)
def pose(n):
    p = POSE.get(n.rstrip('~'), POSE['idle']); return [p[1], p[0]] if n.endswith('~') else p


def ACT(name, o):
    """acts.js, one action -> dict(dur, poses, legs, exprs, jump, shake, beats, lean, squash, fx, hold). Times are local."""
    L = o.get('len'); f = o.get('side', 0)
    if name == 'kick': return dict(dur=1.0, poses=[[0, 'guard', .14], [.2, 'balance', .09], [.78, R, .3]], legs=[[0, 'dip', .14], [.2, 'kickL' if f else 'kickR', .09], [.78, 'stand', .32]],
                                   exprs=[[0, 'determined'], [.2, 'fierce'], [.85, R]], fx=[dict(type='hit', at='foot', t=.29, size=1.2)], shake=[[.29, .5]])
    if name == 'punch': return dict(dur=.95, poses=[[0, 'windup~' if f else 'windup', .15], [.22, 'punchL' if f else 'punch', .07], [.78, R, .3]],
                                    legs=[[0, 'ready', .15], [.22, 'lungeR' if f else 'lunge', .08], [.78, 'stand', .34]], exprs=[[0, 'grit'], [.22, 'battlecry'], [.88, R]], shake=[[.29, .4]])
    if name == 'jump':
        H = o.get('h', .8); return dict(dur=1.0, poses=[[0, 'fists', .1], [.15, o.get('arms', 'up'), .1], [.78, R, .3]],
                                         legs=[[0, 'dip', .1], [.15, 'jump', .1], [.6, 'dip', .07], [.8, 'stand', .25]],
                                         exprs=[[0, o['expr']], [.9, R]] if o.get('expr') else None, jump=[[.15, 0], [.36, H], [.6, 0]], fx=[dict(type='ring', at='ground', t=.61, size=.9)])
    if name == 'cheer': return ACT('jump', dict(arms='cheer~' if f else 'cheer', expr='excited', h=o.get('h', .55)))
    if name == 'stomp': return dict(dur=.95, poses=[[0, 'fists', .12], [.26, 'fists', .06], [.8, R, .3]], legs=[[0, 'stepL' if f else 'stepR', .14], [.26, 'brace', .06], [.8, 'stand', .3]],
                                    exprs=[[0, 'grit'], [.26, 'battlecry'], [.85, R]], fx=[dict(type='ring', at='ground', t=.3, size=1.5), dict(type='wiggle', at='body', t0=.3, t1=.7)], shake=[[.3, .7]])
    if name == 'flex':
        L = L or 1.4; return dict(dur=L, poses=[[0, 'fists', .1], [.15, 'flex', .08], [L - .3, R, .3]], legs=[[0, 'dip', .1], [.15, 'wide', .1], [L - .3, 'stand', .3]],
                                  exprs=[[0, 'grit'], [.15, 'confident'], [L - .2, R]], fx=[dict(type='wiggle', at='body', t0=.16, t1=L - .35)])
    if name == 'charge':
        L = L or 1.2; return dict(dur=L, poses=[[0, 'fists', .1], [.12, 'strain', .1], [L - .25, R, .3]], legs=[[0, 'dip', .1], [.12, 'brace', .1], [L - .25, 'stand', .3]],
                                  exprs=[[0, 'grit'], [L - .15, R]], fx=[dict(type='wiggle', at='body', t0=.12, t1=L - .3)], shake=[[.12, .35], [.5, .35]])
    if name == 'point':
        L = L or 1.1; return dict(dur=L, poses=[[0, 'hold~' if f else 'hold', .1], [.12, 'point~' if f else 'point', .07], [L - .25, R, .35]],
                                  legs=[[.12, 'stepL' if f else 'stepR', .1], [L - .25, 'stand', .3]], exprs=[[.12, 'shout'], [L - .1, R]])
    if name == 'raise':
        L = L or 1.2; return dict(dur=L, poses=[[0, 'raise~' if f else 'raise', .12], [L - .25, R, .35]], exprs=[[0, 'excited'], [L - .1, R]], beats=[.1])
    if name == 'wave':
        L = L or 1.3; return dict(dur=L, poses=[[0, 'wave~' if f else 'wave', .12], [L - .25, R, .35]], exprs=[[0, 'happy'], [L - .1, R]])
    if name == 'doubletake': return dict(dur=1.2, poses=[[.32, 'recoil', .06], [1.0, R, .3]], legs=[[.32, 'jump', .06], [.58, 'brace', .07], [1.0, 'stand', .3]],
                                         exprs=[[0, 'neutral'], [.32, o.get('expr', 'shock')], [1.1, R]], jump=[[.32, 0], [.44, .32], [.58, 0]], fx=[dict(type='wiggle', at='head', t0=.34, t1=.85)])
    if name == 'hit': return dict(dur=1.0, poses=[[0, 'recoil', .05], [.8, R, .35]], legs=[[0, 'knock', .05], [.8, 'stand', .35]], exprs=[[0, 'pain'], [.9, R]],
                                  fx=[dict(type='wiggle', at='body', t0=.05, t1=.6)], shake=[[0, .8]], push=o.get('dir', 0))
    if name == 'laugh':
        L = L or 1.4; return dict(dur=L, poses=[[0, 'hips', .14], [L - .2, R, .35]], legs=[[0, 'wide', .14], [L - .2, 'stand', .35]], exprs=[[0, 'laugh'], [L - .1, R]],
                                  fx=[dict(type='wiggle', at='head', t0=.1, t1=L - .3)])
    if name == 'scared':
        L = L or 1.2; return dict(dur=L, poses=[[0, 'flail', .06], [L - .2, R, .35]], legs=[[0, 'brace', .06], [L - .2, 'stand', .35]], exprs=[[0, 'scared'], [L - .1, R]],
                                  fx=[dict(type='wiggle', at='body', t0=.05, t1=L - .3)], shake=[[0, .35]])
    if name == 'shrug': return dict(dur=1.0, poses=[[0, 'shrugs', .12], [.8, R, .3]], exprs=[[0, o.get('expr', 'awkward')], [.9, R]])
    if name in ('cross', 'hips', 'fists', 'straps', 'salute', 'guard', 'sad'):      # held poses (until the act's end time, if given)
        st = {'fists': 'ready', 'hips': 'wide'}.get(name, 'stand'); return dict(dur=.6, poses=[[0, name, .12]], legs=[[0, st, .12]], exprs=[[0, o['expr']]] if o.get('expr') else None, hold=1)
    if name == 'facepalm': return dict(dur=1.3, poses=[[0, 'face', .12], [1.1, R, .3]], exprs=[[0, 'tired'], [1.2, R]])
    if name == 'think':
        L = L or 1.6; return dict(dur=L, poses=[[0, 'chin', .2], [L - .25, R, .35]], exprs=[[0, 'think'], [L - .2, R]])
    if name == 'present':
        L = L or 1.3; return dict(dur=L, poses=[[0, 'show', .14], [.45, 'present', .16], [L - .2, R, .35]], legs=[[0, 'stepR', .14], [L - .2, 'stand', .3]])
    if name == 'showoff':
        L = L or 1.2; return dict(dur=L, poses=[[0, 'offer', .12], [L - .25, R, .3]], exprs=[[0, 'excited'], [L - .15, R]], beats=[.12], fx=[dict(type='glint', at='hand', t=.14)])
    if name == 'nod': return dict(dur=.6, beats=[0, .28])
    if name == 'bow':
        L = L or 1.4; return dict(dur=L, legs=[[0, 'dip', .2], [.3, 'stand', .3]], lean=[[0, o.get('deg', .5), .3], [L - .3, R, .35]], exprs=[[0, 'closed'], [L - .2, R]], beats=[.25])
    if name == 'stagger':
        L = L or 1.5; return dict(dur=L, poses=[[0, 'strain', .05], [.5, 'fists', .2]], legs=[[0, 'brace', .05], [.35, 'dip', .15], [.8, 'brace', .3]],
                                  lean=[[0, -.22, .06], [.3, .18, .2], [.8, .04, .4]], exprs=[[0, 'hurt'], [.6, 'strain']], squash=[[.3, .9, .1], [.6, 1, .3]],
                                  fx=[dict(type='wiggle', at='body', t0=.05, t1=L - .1)], shake=[[0, 1.0], [.35, .6]])
    if name == 'glint': return dict(dur=.5, fx=[dict(type='glint', at=o.get('at', 'hand'), t=0)])
    if name == 'stretch':
        L = L or 1.4; return dict(dur=L, poses=[[0, 'up', .25], [L - .3, R, .4]], legs=[[0, 'tiptoe', .25], [L - .3, 'stand', .35]], exprs=[[0, 'closed'], [L - .2, R]])
    if name == 'drop': return dict(dur=.9, poses=[[0, 'up', .05], [.32, 'fists', .06], [.75, R, .25]], legs=[[0, 'jump', .05], [.32, 'squat', .05], [.75, 'stand', .25]],
                                   jump=[[-.01, 0], [0, 3.0], [.32, 0]], fx=[dict(type='ring', at='ground', t=.33, size=1.4)], shake=[[.33, .6]])
    if name in ('tada', 'tadaup'):
        L = L or 1.4; return dict(dur=L, poses=[[0, 'clasp', .07], [.1, name, .1], [L - .25, R, .3]], legs=[[0, 'dip', .07], [.1, 'wide', .1], [L - .25, 'stand', .3]],
                                  exprs=[[.1, 'laugh'], [L - .1, R]], jump=[[.1, 0], [.24, .22], [.4, 0]], beats=[.1])
    if name == 'clasp':
        L = L or 1.4; return dict(dur=L, poses=[[0, 'clasp', .12], [L - .25, R, .3]], exprs=[[0, o.get('expr', 'smug')], [L - .1, R]])
    if name in ('palm', 'side', 'forehead'):
        L = L or 1.3; m = name + ('~' if f == 0 and name != 'forehead' else '')
        return dict(dur=L, poses=[[0, m, .09], [L - .25, R, .3]], beats=[.08], exprs=[[0, 'shock'], [L - .1, R]] if name == 'forehead' else None)
    if name == 'spin': return dict(dur=.5, spin=[[0, .45]], exprs=[[0, 'happy'], [.6, R]])
    if name == 'talk':                      # explaining: the hands take turns presenting, a beat on each new point
        L = L or 2.0; P = []; seq = ['show', 'present', 'hold~', 'show~', 'present', 'offer']; k = 0; t = 0.0
        while t < L - .3: P.append([t, seq[k % len(seq)], .14]); t += .72; k += 1
        P.append([L - .2, R, .3]); return dict(dur=L, poses=P, beats=[p[0] + .05 for p in P[:-1]])
    return None


# our shot act names -> old actions (OP10 acts: [name, t0, *args]; args are side/dir numbers and an optional end time)
def translate(acts, nsec):
    out, faces, extra = [], [], []
    for a in sorted(acts, key=lambda a: a[1]):
        k, t0, g = a[0], a[1], a[2:]
        nums = [x for x in g if isinstance(x, (int, float))]
        if k == 'face': faces.append((t0, a[2])); continue
        if k in ('headshake', 'turn', 'walk', 'snore', 'shiver', 'enter', 'exit', 'shake'): extra.append(a); continue
        o = {}
        if k in ('point', 'raise', 'wave', 'palm', 'side'):
            side = nums[0] if nums else 1; o['side'] = 1 if side == 1 else 0
            if k == 'raise' and len(nums) > 1 and nums[1] > t0: o['len'] = nums[1] - t0 + .3
        if k in ('punch', 'uppercut'): o['side'] = 1 if (len(nums) > 1 and nums[1] == 1) else 0; k = 'punch'
        if k == 'kick': o['side'] = 1 if (nums and nums[0] == 1) else 0
        if k == 'recoil': k = 'hit'; o['dir'] = nums[0] if nums else 0
        if k == 'cheer': o['side'] = 1
        if k == 'hop': k = 'jump'; o['h'] = .35; o['arms'] = 'up'
        if k == 'pocket': k = 'straps'
        if k == 'shock': k = 'doubletake'
        if k == 'upset': k = 'facepalm'
        until = nums[-1] if (k in ('cross', 'hips', 'fists', 'straps', 'salute', 'guard') and nums and nums[-1] > t0) else None
        out.append((t0, k, o, until))
    return out, faces, extra


def ease_io(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def snapE(x): return 1.0 if x >= 1 else 1 - math.exp(-6.5 * x) * math.cos(x * 7.2) * (1 - x) - x * math.exp(-6.5)
def softOut(x):
    x = min(1, max(0, x)); y = 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2; return y + .06 * math.sin(math.pi * x) * max(0, x - .45) * 2


class Old:
    def __init__(self, acts, default_face, seed, nsec, rest='idle'):
        self.ph = seed * 1.7; self.dface = default_face
        poses, legs, exprs = [[0, rest, None]], [[0, 'stand', None]], [[0, None]]
        self.jumpK, self.shakeK, self.beats, self.leanK, self.sqK, self.fx, self.push, self.spins = [], [], [], [], [], [], [], []
        def rest_at(tr, t):
            r = tr[0][1]
            for k in tr:
                if k[0] <= t + 1e-6: r = k[1]
            return r
        def merge(tr, keys, t0, t1, hold, rs):
            after = rest_at(tr, t1 - 1e-6)
            out = [k for k in tr if k[0] < t0 - 1e-6 or k[0] >= t1] + [[t0 + k[0], rs if k[1] == R else k[1]] + list(k[2:]) for k in keys if not (hold and k[1] == R)]
            if not hold and after != rs and after != R: out.append([t1, after, .3])
            return sorted(out, key=lambda k: k[0])
        tr, self.faces, self.extra = translate(acts, nsec); active = []
        for t0, k, o, until in tr:
            D = ACT(k, o)
            if not D: continue
            hold = bool(D.get('hold')); t1 = t0 + D['dur']
            rs = (rest_at(poses, t0), rest_at(legs, t0), rest_at(exprs, t0))
            for a0, a1, ars in active:                  # starting inside another action: return to what that one returns to
                if a0 <= t0 < a1: rs = ars
            if not hold: active.append((t0, t1, rs))
            else: active = [x for x in active if x[1] <= t0]
            if D.get('poses'): poses = merge(poses, D['poses'], t0, t1, hold, rs[0])
            if D.get('legs'): legs = merge(legs, D['legs'], t0, t1, hold, rs[1])
            if D.get('exprs'): exprs = merge(exprs, D['exprs'], t0, t1, hold, rs[2])
            if until:                                   # a held pose that ends: settle back to the plain stance
                poses = [p for p in poses if p[0] < until] + [[until, rest, .3]]; legs = [p for p in legs if p[0] < until] + [[until, 'stand', .3]]
            for dt, v in D.get('jump') or []: self.jumpK.append((t0 + dt, v))
            for dt, v in D.get('shake') or []: self.shakeK.append((t0 + dt, v))
            for dt in D.get('beats') or []: self.beats.append(t0 + dt)
            for kk in D.get('lean') or []: self.leanK.append((t0 + kk[0], 0 if kk[1] == R else kk[1], kk[2]))
            for kk in D.get('squash') or []: self.sqK.append((t0 + kk[0], kk[1], kk[2]))
            if D.get('push'): self.push.append((t0, D['push']))
            for dt, dur in D.get('spin') or []: self.spins.append((t0 + dt, dur))
            for f in D.get('fx') or []:
                f = dict(f)
                if 't' in f: f['t'] += t0
                if 't0' in f: f['t0'] += t0; f['t1'] += t0
                self.fx.append(f)
        self.poses, self.legs, self.exprs = poses, legs, exprs

    # ---- tracks ----
    def pose_at(self, tt):
        PL = self.poses; i = 0
        while i < len(PL) - 1 and tt >= PL[i + 1][0] - (PL[i + 1][2] * .25 if PL[i + 1][2] is not None else .12): i += 1
        cur = pose(PL[i][1])
        if i == 0: return cur, 1.0, PL[0][1], PL[0][1], 1.0
        sd = PL[i][2]; prv = pose(PL[i - 1][1]); t0 = PL[i][0] - (sd * .25 if sd is not None else .18); u = min(1, max(0, (tt - t0) / (sd or .62)))
        e = snapE(u) if sd is not None else softOut(u)
        Q = [[prv[j][m] + (cur[j][m] - prv[j][m]) * e for m in (0, 1)] for j in (0, 1)]
        return Q, u, PL[i - 1][1], PL[i][1], e

    def legs_at(self, tt, pn, cn, e):
        LL = self.legs; i = 0
        while i < len(LL) - 1 and tt >= LL[i + 1][0] - ((LL[i + 1][2] or .2) * .25): i += 1
        st = lambda n: LEGS.get(body(n)['st'], LEGS['stand'])
        def lv(n, pose_n): return st(pose_n) if n == 'stand' else LEGS.get(n, LEGS['stand'])     # no leg action: the pose's own stance
        if i == 0:
            a, b = st(pn), st(cn); return dict(w=a['w'] + (b['w'] - a['w']) * e, drop=a['drop'] + (b['drop'] - a['drop']) * e, lift=b['lift'], kx=b['kx'])
        cur = lv(LL[i][1], cn)
        sd = LL[i][2] or .25; prv = lv(LL[i - 1][1], pn); u = min(1, max(0, (tt - (LL[i][0] - sd * .25)) / sd)); e = snapE(u)
        return dict(w=prv['w'] + (cur['w'] - prv['w']) * e, drop=prv['drop'] + (cur['drop'] - prv['drop']) * e,
                    lift=tuple(prv['lift'][j] + (cur['lift'][j] - prv['lift'][j]) * e for j in (0, 1)), kx=tuple(prv['kx'][j] + (cur['kx'][j] - prv['kx'][j]) * e for j in (0, 1)))

    def expr_at(self, tt):
        nm, age = None, 9.0
        for k in self.exprs:
            if k[0] <= tt + 1e-6: nm, age = k[1], tt - k[0]
        for t0, f in self.faces:
            if t0 <= tt and (tt - t0) < age: nm, age = f, tt - t0
        return nm, age

    def keyed(self, K, tt, base=0.0):
        v = base; prev = base
        for t0, val, mv in sorted(K):
            if tt < t0: break
            u = min(1, (tt - t0) / (mv or .2)); v = prev + (val - prev) * snapE(u); prev = val
        return v

    def at(self, tt):
        ph = self.ph; P1Q, u, pn, cn, e = self.pose_at(tt); P2Q = self.pose_at(tt - .05)[0]          # the forearm drags a frame or two behind
        Q = [[P1Q[j][0] + .06 * math.sin(tt * .9 + ph + j * 2.1) + .025 * math.sin(tt * 2.3 + j), P2Q[j][1] + .09 * math.sin(tt * 1.3 + ph + j * 1.3) + .03 * math.sin(tt * 3.1 + j * 2)] for j in (0, 1)]
        beatP = 0.0
        for b in self.beats:
            d = tt - b
            if -.12 < d < .7: beatP = max(beatP, math.sin((d + .12) / .22 * math.pi / 2) if d < .1 else math.exp(-(d - .1) * 5))
        if beatP > 0:
            big = .5 if pn.rstrip('~') in ('idle', 'sad', 'straps', 'hips', 'cross') else 1; Q[0][0] += .16 * beatP * big; Q[0][1] -= .42 * beatP * big; Q[1][1] -= .12 * beatP
        nm = cn.rstrip('~')
        if nm == 'wave': j = 1 if cn.endswith('~') else 0; Q[j][1] += math.sin(tt * 9) * .4
        if nm in ('cheer', 'up', 'tadaup'): Q[0][0] += math.sin(tt * 7) * .12; Q[1][0] += math.sin(tt * 7 + 1) * .12
        if nm == 'clasp' and u >= 1: Q[0][1] += math.sin(tt * 15) * .09; Q[1][1] -= math.sin(tt * 15) * .09          # rubbing the hands
        spin = 1.0
        for t0, dur in self.spins:                       # a twirl: the card turns edge-on and round (1 -> 0 -> -1 -> 0 -> 1)
            if 0 <= tt - t0 < dur: spin = math.cos((tt - t0) / dur * 2 * math.pi)
        ex, exAge = self.expr_at(tt)
        if ex is None: ex = POSE_EX.get(nm) if u >= 1 or e > .5 else POSE_EX.get(pn.rstrip('~'))
        trans = math.sin(math.pi * u) if u < 1 else 0.0
        xBob = -16 * trans - 16 * beatP; xLean = .04 * trans * (-1 if Q[0][0] > 1 else 1) + .02 * beatP
        if ex in ('laugh', 'excited'): xBob -= abs(math.sin(tt * 10)) * 12
        if ex in ('shock', 'scared') and exAge < .8: xLean -= .07 * math.exp(-exAge * 3); xBob -= 30 * math.sin(min(1, exAge * 4) * math.pi)
        if ex in ('sad', 'cry', 'tired'): xLean += .05
        if ex in ('furious', 'strain'): xLean += math.sin(tt * 40) * .006
        pop = math.sin(exAge * 24) * math.exp(-exAge * 7) * .07 if exAge < .45 else 0.0
        headDown = .08 if ex in ('sad', 'cry') else (-.06 if ex == 'think' else 0)
        Ba, Bb = body(pn), body(cn); BD = {f: Ba[f] + (Bb[f] - Ba[f]) * e for f in ('hip', 'lean', 'tw', 'tilt', 'sq', 'hop')}
        calm = nm in ('idle', 'hold', 'cross', 'hips', 'chin', 'temple', 'straps', 'present', 'hug', 'show', 'sad', 'salute')
        wcyc = math.tanh(2.6 * math.sin(tt * .95 + ph * 1.7)) * 13 if calm else 0
        hipX = BD['hip'] + wcyc
        sqA = BD['sq']; SS = (sqA * (-.06 * math.sin(math.pi * u / .28) if u < .28 else .045 * math.sin(math.pi * (u - .28) / .72) * (1 - (u - .28) * .6)) if u < 1 else 0) - .028 * beatP * sqA
        Lg = self.legs_at(tt, pn, cn, e); w = Lg['w']; drop = Lg['drop']
        jump = 0.0; J = sorted(self.jumpK)
        for i in range(len(J) - 1):
            if J[i][0] <= tt < J[i + 1][0]: jump = J[i][1] + (J[i + 1][1] - J[i][1]) * ease_io((tt - J[i][0]) / (J[i + 1][0] - J[i][0]))
        shake = 0.0
        for t0, v in self.shakeK:
            if 0 <= tt - t0 < .3: shake = max(shake, v * (1 - (tt - t0) / .3))
        push = 0.0
        for t0, d in self.push:
            dt = tt - t0
            if dt >= 0: push += d * .28 * math.sin(min(1, dt / .55) * math.pi) * (1 if dt < .55 else 0)
        lean = self.keyed(self.leanK, tt)
        sqk = self.keyed(self.sqK, tt, 1.0)
        bob = math.sin(tt * 1.9 + ph) * 7
        return dict(Q=Q, lean=math.degrees(BD['lean'] + xLean + lean), tilt=math.degrees(BD['tilt'] + headDown) + pop * 57, hipX=hipX * PX,
                    w=w * PX, drop=(drop - xBob - bob) * PX, lift=(Lg['lift'][0] * PX, Lg['lift'][1] * PX), kx=(Lg['kx'][0] * PX, Lg['kx'][1] * PX),
                    jump=jump, shake=shake, squash=(1 + SS) * sqk, spin=spin, twist=BD['tw'], expr=EXMAP.get(ex) if ex else None, push=push, beat=beatP)


if __name__ == '__main__':
    o = Old([['cross', 0, 1.0], ['nod', .45, .5], ['fists', 1.15], ['point', 2.1, -1], ['laugh', 2.8]], 'angry', 2.0, 4.0)
    print('poses', o.poses); print('legs', o.legs); print('exprs', o.exprs)
    for t in (0, .3, 1.0, 1.2, 1.4, 2.0, 2.2, 2.5, 3.0):
        r = o.at(t); print(t, [[round(x, 2) for x in q] for q in r['Q']], 'lean %.1f tilt %.1f drop %.2f w %.2f sq %.2f' % (r['lean'], r['tilt'], r['drop'], r['w'], r['squash']), r['expr'])
