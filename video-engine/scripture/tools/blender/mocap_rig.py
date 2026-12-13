"""Real motion capture for the Blender toon rig (user: "characters just have like one pose... in actual animations characters
have all this freedom of movement"). The whole body plays captured human motion (CMU library, mocap/lib, built by
tools/mocap_lib.py): legs, hips, weight shifts, lean and head always; the arms too, unless an act places a hand on purpose
(salute, crossed arms, hands on hips, a timed punch).

Pure python + numpy (no bpy), so it can be tested outside Blender:  python3 tools/blender/mocap_rig.py
Director: each actor gets a timeline of segments. A base clip (idle, waiting, explaining...) plays under everything, at an
offset picked by the actor's seed so no two characters move alike; each act switches to a clip that performs it
(talk -> explaining gestures, laugh -> laughing, point -> a real point found in the take and timed to land on the word...),
then the base comes back. Segments crossfade over .3 s, so motion never stops or snaps.
Sampling returns, per frame, 2D bone directions in the camera plane (front view: body x; side profile: body z),
exaggerated a little for cartoon energy, plus lean, head tilt, hip drop and a foot-planting shift."""
import json, math, os, random
import numpy as np

LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'mocap', 'lib')
IDX = json.load(open(os.path.join(LIB, 'index.json')))
J = dict(hip=0, lhip=1, lknee=2, lank=3, rhip=5, rknee=6, rank=7, spine=9, neck=10, head=11, headend=12,
         lsh=13, lel=14, lwr=15, rsh=17, rel=18, rwr=19)
SWAP = [0, 5, 6, 7, 8, 1, 2, 3, 4, 9, 10, 11, 12, 17, 18, 19, 20, 13, 14, 15, 16]

# act -> clips that perform it. Acts not listed keep their hand-placed arms (the body still plays the capture).
ACTMAP = {
 'talk': ['explainA', 'explainB', 'teach', 'argue'], 'laugh': ['laughA', 'laughB', 'laughC'], 'cheer': ['veryhappy', 'happy'],
 'shrug': ['shrug'], 'wave': ['wave'], 'point': ['accuse', 'trafficA', 'trafficB', 'teach'], 'raise': ['trafficA', 'trafficB'],
 'fists': ['boxing', 'vignette'], 'charge': ['flex'], 'pocket': ['stand', 'waitbus', 'lookaround'], 'shock': ['scared'],
 'sad': ['sad'], 'upset': ['upset'], 'bow': ['bow'], 'stretch': ['stretch'], 'shiver': ['cold'], 'flex': ['flex'],
}
PEAK = {'point', 'raise', 'wave'}                     # acts whose clip window is chosen so the gesture peaks on the word
# the base layer by personality (the face mood a look wears by default)
BASE = {'angry': ['argue', 'quarrelB', 'waitbus'], 'rage': ['argue', 'quarrelA'], 'bored': ['waitbus', 'stand', 'lookaround'],
        'smug': ['happy', 'waitbus', 'stand'], 'happy': ['teach', 'explainA', 'explainB'], 'neutral': ['lookaround', 'waitbus', 'stand'],
        'alert': ['lookaround', 'stand'], 'kind': ['explainB', 'stand'], 'sleep': ['stand'], 'sad': ['sad', 'stand']}
FADE = .3
_C = {}


def clip(name):
    if name not in _C:
        d = json.load(open(os.path.join(LIB, name + '.json'))); P = np.array(d['pose'], dtype=float).reshape(d['n'], -1, 3)
        u0, u1 = IDX[name]['use']; a, b = int(u0 * d['fps']), int(u1 * d['fps'])
        _C[name] = dict(P=P, fps=d['fps'], n=d['n'], u0=u0, u1=u1, H0=float(np.median(P[a:b, 0, 1])),
                        F0=float(np.median((P[a:b, 3, 0] + P[a:b, 7, 0]) * .5)))
    return _C[name]


def pose(name, u, mirror=False):
    c = clip(name); f = min(max(u, 0), (c['n'] - 1) / c['fps']) * c['fps']; a = int(f); b = min(a + 1, c['n'] - 1); w = f - a
    P = c['P'][a] * (1 - w) + c['P'][b] * w
    if mirror: P = P[SWAP] * np.array([-1, 1, 1])
    return P


def peaks(name, kind):
    """Times (and hand side: +1 = the figure's left = screen right) where the take performs `kind`."""
    c = clip(name); P = c['P']; out = []
    for side, (s, e, w) in ((1, (J['lsh'], J['lel'], J['lwr'])), (-1, (J['rsh'], J['rel'], J['rwr']))):
        arm = np.linalg.norm(P[:, e] - P[:, s], axis=1) + np.linalg.norm(P[:, w] - P[:, e], axis=1)
        ext = np.linalg.norm(P[:, w] - P[:, s], axis=1) / np.maximum(arm, 1e-6)
        if kind == 'raise': sc = (P[:, w, 1] - P[:, J['headend'], 1]) * 4 + ext
        elif kind == 'wave': sc = (P[:, w, 1] - P[:, s, 1]) * 3 + .5 * ext
        else: sc = ext * 2 - np.abs(P[:, w, 1] - P[:, s, 1]) * 2           # point: arm straight out at shoulder height
        thr = np.percentile(sc, 92); gap = int(.8 * c['fps']); i = int((c['u0'] + .4) * c['fps'])
        while i < int((c['u1'] - .6) * c['fps']):
            if sc[i] >= thr and sc[i] == sc[max(0, i - gap):i + gap].max(): out.append((i / c['fps'], side)); i += gap
            else: i += 1
    return out


class Mo:
    """One actor's motion: segments [(t0, clip, u0, mirror)], each playing until the next one starts."""
    def __init__(self, acts, mood, seed, nsec, ex=1.35):
        R = random.Random(int(seed * 1000) + 17); self.ex = ex; segs = []
        base = BASE.get(mood, BASE['neutral']); self.base = base[R.randrange(len(base))]

        def add_base(t):
            c = clip(self.base); span = max(.1, c['u1'] - c['u0'] - (nsec - t) - .2)
            segs.append((t, self.base, c['u0'] + R.random() * span, R.random() < .5))
        add_base(-1.0)
        timed = sorted([a for a in acts if a[0] in ACTMAP], key=lambda a: a[1])
        for k, a in enumerate(timed):
            name, t0 = a[0], max(-.4, a[1]); g = a[2:]; cl = ACTMAP[name][R.randrange(len(ACTMAP[name]))]; c = clip(cl); mir = False
            if name in PEAK:
                side = g[0] if g and g[0] in (-1, 1) else 1; pk = peaks(cl, name) or [((c['u0'] + c['u1']) / 2, side)]
                pt, ps = pk[R.randrange(len(pk))]; u0 = max(c['u0'], pt - .45); mir = ps != side
            else:
                u0 = c['u0'] + R.random() * max(.05, c['u1'] - c['u0'] - 2.0)
            segs.append((t0, cl, u0, mir))
            nxt = timed[k + 1][1] if k + 1 < len(timed) else 1e9
            until = g[-1] if (g and isinstance(g[-1], (int, float)) and name not in PEAK and g[-1] > t0) else None
            end = min(nxt, t0 + (c['u1'] - u0), until if until else 1e9, t0 + (1.6 if name in PEAK or name in ('shrug', 'wave') else 1e9))
            if end < nxt - .05 and end < nsec: add_base(end)
        self.segs = segs

    def raw(self, t):
        S = self.segs; k = max(i for i, s in enumerate(S) if s[0] <= t) if t >= S[0][0] else 0
        t0, cl, u0, mir = S[k]; P = pose(cl, u0 + (t - t0), mir); c = clip(cl); H, F = c['H0'], c['F0'] * (-1 if mir else 1)
        if k > 0 and t - t0 < FADE:            # crossfade from the segment that was playing
            p0, pc, pu, pm = S[k - 1]; Q = pose(pc, pu + (t - p0), pm); w = (t - t0) / FADE; w = w * w * (3 - 2 * w); cq = clip(pc)
            P = Q * (1 - w) + P * w; H = cq['H0'] * (1 - w) + H * w; F = cq['F0'] * (-1 if pm else 1) * (1 - w) + F * w
        return P, H, F

    def at(self, t, side_view=False):
        """2D rig targets at time t. Bone directions carry their own foreshortening (length 1 = the bone seen side-on)."""
        P, H0, F0 = self.raw(t); ax = 2 if side_view else 0; ex = self.ex

        def d2(a, b):
            v = P[b] - P[a]; L = np.linalg.norm(v) or 1e-6; return np.array([v[ax], v[1]]) / L
        def rot(v, ang): c_, s_ = math.cos(ang), math.sin(ang); return np.array([v[0] * c_ - v[1] * s_, v[0] * s_ + v[1] * c_])
        def angdown(v): return math.atan2(v[0], -v[1])          # 0 = hanging straight down, + = swung toward +x
        sp = d2(J['hip'], J['neck']); lean = math.degrees(math.atan2(sp[0], sp[1])) * 1.5
        hd = d2(J['neck'], J['headend']); tilt = -(math.degrees(math.atan2(hd[0], hd[1])) * 1.4 - lean * .6) * .7
        out = dict(lean=max(-24, min(24, lean)), tilt=max(-22, min(22, tilt)), arm={}, leg={})
        for sd, (s, e, w) in ((1, (J['lsh'], J['lel'], J['lwr'])), (-1, (J['rsh'], J['rel'], J['rwr']))):
            u, v = d2(s, e), d2(e, w); a_u = angdown(u); a_v = angdown(v)
            nu = rot(u, (ex - 1) * a_u); nv = rot(v, (ex - 1) * a_u + (ex - 1) * .5 * (a_v - a_u))   # swing the whole arm further out
            out['arm'][sd] = (nu, nv)
        for sd, (h, k_, a) in ((1, (J['lhip'], J['lknee'], J['lank'])), (-1, (J['rhip'], J['rknee'], J['rank']))):
            out['leg'][sd] = (d2(h, k_), d2(k_, a))
        out['drop'] = P[J['hip'], 1] - H0                                   # leg lengths: + hips higher than standing
        fx = (P[J['lank'], ax] + P[J['rank'], ax]) * .5
        out['plant'] = -(fx - (0 if side_view else F0))                     # shift so the feet stay planted while the hips sway
        return out


if __name__ == '__main__':
    m = Mo([['talk', .5], ['point', 1.6, 1], ['laugh', 3.0], ['salute', 4.2]], 'angry', 3.4, 6.0)
    for s in m.segs: print('seg', [round(x, 2) if isinstance(x, float) else x for x in s])
    for t in (0, .5, .7, 1.6, 2.0, 3.1, 5.0):
        o = m.at(t); print(t, 'lean %.1f tilt %.1f drop %.3f plant %.3f' % (o['lean'], o['tilt'], o['drop'], o['plant']), 'L hand dir', np.round(o['arm'][1][1], 2))
