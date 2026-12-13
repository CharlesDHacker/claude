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


def score(name, kind):
    """Per-frame 'this is the gesture' score for a take: how far the arms are from hanging at rest (the most expressive key
    pose, pose-to-pose), or a specific shape for point / raise / wave."""
    key = (name, kind)
    if key in _S: return _S[key]
    c = clip(name); P = c['P']; sc = {}
    for side, (s, e, w) in ((1, (J['lsh'], J['lel'], J['lwr'])), (-1, (J['rsh'], J['rel'], J['rwr']))):
        arm = np.linalg.norm(P[:, e] - P[:, s], axis=1) + np.linalg.norm(P[:, w] - P[:, e], axis=1)
        ext = np.linalg.norm(P[:, w] - P[:, s], axis=1) / np.maximum(arm, 1e-6); up = P[:, w, 1] - P[:, s, 1]
        rest = P[:, s] + np.array([0, -1, 0]) * arm[:, None]; away = np.linalg.norm(P[:, w] - rest, axis=1) / np.maximum(arm, 1e-6)
        if kind == 'raise': v = (P[:, w, 1] - P[:, J['headend'], 1]) * 4 + ext
        elif kind == 'wave': v = up * 3 + .5 * ext
        elif kind == 'point': v = ext * 2 - np.abs(up) * 2
        else: v = away
        sc[side] = v
    both = (sc[1] + sc[-1]) * .5
    _S[key] = (sc, both); return _S[key]
_S = {}


def best(name, kind, R, side=None):
    """A key-pose time in the take (and the hand side it uses): one of the strongest local peaks of the score."""
    c = clip(name); sc, both = score(name, kind); fps = c['fps']; a, b = int((c['u0'] + .5) * fps), int((c['u1'] - .9) * fps); gap = int(.7 * fps)
    cand = []
    for sd in ((side,) if side in (-1, 1) and kind in PEAK else (1, -1)):
        v = sc[sd] if kind in PEAK else both
        for i in range(a, b):
            if v[i] == v[max(a, i - gap):i + gap].max(): cand.append((float(v[i]), i / fps, sd))
        if kind not in PEAK: break
    cand.sort(reverse=True); cand = cand[:4] or [(0, (c['u0'] + c['u1']) / 2, 1)]
    _, t, sd = cand[R.randrange(len(cand))]; return t, sd


def calm(name, nsec, R):
    """Start of the calmest stretch of an idle take (hands barely moving): the moving-hold layer."""
    c = clip(name); P = c['P']; fps = c['fps']; v = np.linalg.norm(np.diff(P[:, [15, 19]], axis=0), axis=2).sum(1)
    L = int((nsec + 1.5) * fps); a, b = int(c['u0'] * fps), int(c['u1'] * fps) - L
    if b <= a: return c['u0']
    cs = np.concatenate([[0], np.cumsum(v)]); cost = [(cs[i + L] - cs[i], i) for i in range(a, b, max(1, fps // 4))]; cost.sort()
    return cost[R.randrange(min(3, len(cost)))][1] / fps


IDLE = ['stand', 'waitbus', 'lookaround']
REST = {1: np.array([.16, -1.0]), -1: np.array([-.16, -1.0])}     # arms hanging relaxed, a little out from the body


class Mo:
    """Pose-to-pose acting on captured motion (docs/ref/rick-style-short/animation.md 1.9, 2.1, 2.6):
    an idle layer (the calmest stretch of a standing take: weight shifts, breathing, small head moves, arms damped) runs
    the whole shot; each act plays ONE gesture from a take that performs it, from a short wind-up into its most expressive
    key pose, then HOLDS that pose as a moving hold (the idle layer keeps the body alive) until the beat ends, and settles
    back. 'talk' becomes a new held gesture about every .9 s. Nothing plays that the narration did not ask for."""
    def __init__(self, acts, mood, seed, nsec, ex=1.3):
        R = random.Random(int(seed * 1000) + 17); self.ex = ex
        self.idle = IDLE[R.randrange(len(IDLE))]; self.iu = calm(self.idle, nsec, R); self.imir = R.random() < .5
        timed = sorted([a for a in acts if a[0] in ACTMAP], key=lambda a: a[1]); beats = []
        for k, a in enumerate(timed):
            name, t0 = a[0], max(-.3, a[1]); g = a[2:]
            nxt = timed[k + 1][1] if k + 1 < len(timed) else nsec + 1
            until = g[-1] if (g and isinstance(g[-1], (int, float)) and name not in PEAK and g[-1] > t0) else None
            end = min(nxt, until or 1e9, t0 + (1.7 if name != 'talk' else 9))
            ts = [t0]
            if name == 'talk':
                while ts[-1] + .9 < end - .35: ts.append(ts[-1] + .9)
            for n_, tb in enumerate(ts):
                cl = ACTMAP[name][R.randrange(len(ACTMAP[name]))]; side = g[0] if g and g[0] in (-1, 1) else None
                pk, ps = best(cl, name, R, side); mir = (side is not None and name in PEAK and ps != side)
                lead = .3 if name in ('point', 'raise', 'shrug', 'charge', 'fists') else .38
                te = ts[n_ + 1] if n_ + 1 < len(ts) else end
                beats.append(dict(t0=tb, te=te, cl=cl, u0=pk - lead, uh=pk + .06, mir=mir, live=name in ('laugh', 'fists', 'shiver', 'cheer')))
        self.beats = beats

    def idle_pose(self, t):
        return pose(self.idle, self.iu + t, self.imir), clip(self.idle)

    def at(self, t, side_view=False):
        ax = 2 if side_view else 0; ex = self.ex
        PI, ci = self.idle_pose(t)
        # which beat (if any) shapes the arms, and how strongly: in over the wind-up, held, out over .4 s after it ends
        PA, w, wprev = None, 0.0, None
        for k, b in enumerate(self.beats):
            if t < b['t0'] - .02 or t > b['te'] + .4: continue
            dt = t - b['t0']
            u = b['u0'] + dt if (b['live'] or b['u0'] + dt < b['uh']) else b['uh'] + .12 * math.sin(dt * 2.2)   # moving hold: a breath of drift
            if b['live'] and b['u0'] + dt > b['uh'] + 1.2: u = b['uh'] + 1.2 - .12 * math.sin(dt * 2.2)
            P = pose(b['cl'], u, b['mir'])
            win = 1.0 if dt > 0 else 0.0
            if k > 0 and self.beats[k - 1]['te'] >= b['t0'] - .05 and dt < .3:
                pass                                                            # chained beat: no settle back to idle in between
            elif dt < .3: win = (dt / .3) ** .6 if dt > 0 else 0.0
            wout = 1.0 if t <= b['te'] else 1 - (t - b['te']) / .4
            wb = max(0.0, min(win, wout)); wb = wb * wb * (3 - 2 * wb)
            if PA is None or wb >= w:
                if PA is not None and wb < 1: PA = P * wb + PA * (1 - wb); w = 1.0
                else: PA, w = P, wb
        def d2(P, a, b):
            v = P[b] - P[a]; L = np.linalg.norm(v) or 1e-6; return np.array([v[ax], v[1]]) / L
        def rot(v, ang): c_, s_ = math.cos(ang), math.sin(ang); return np.array([v[0] * c_ - v[1] * s_, v[0] * s_ + v[1] * c_])
        def angdown(v): return math.atan2(v[0], -v[1])
        def lerpd(a, b, k): v = a * (1 - k) + b * k; return v / (np.linalg.norm(v) or 1) * (np.linalg.norm(a) * (1 - k) + np.linalg.norm(b) * k)
        sp_i = d2(PI, J['hip'], J['neck']); lean = math.degrees(math.atan2(sp_i[0], sp_i[1])) * .9
        hd_i = d2(PI, J['neck'], J['headend']); tilt = -(math.degrees(math.atan2(hd_i[0], hd_i[1])) - lean) * .6
        out = dict(arm={}, leg={})
        if PA is not None and w > 0:
            sp_a = d2(PA, J['hip'], J['neck']); la = math.degrees(math.atan2(sp_a[0], sp_a[1])) * 1.4
            hd_a = d2(PA, J['neck'], J['headend']); ta = -(math.degrees(math.atan2(hd_a[0], hd_a[1])) * 1.3 - la * .6) * .7
            lean = lean * (1 - w) + la * w; tilt = tilt * (1 - w) + ta * w
        out['lean'] = max(-20, min(20, lean)); out['tilt'] = max(-18, min(18, tilt))
        for sd, (s, e, wr) in ((1, (J['lsh'], J['lel'], J['lwr'])), (-1, (J['rsh'], J['rel'], J['rwr']))):
            ui, vi = d2(PI, s, e), d2(PI, e, wr)
            if side_view: r = np.array([.05, -1.0]); r /= np.linalg.norm(r)
            else: r = REST[sd] / np.linalg.norm(REST[sd])
            ui, vi = lerpd(r * np.linalg.norm(ui), ui, .3), lerpd(r * np.linalg.norm(vi), vi, .3)   # idle arms: mostly at rest, a little sway
            if PA is not None and w > 0:
                ua, va = d2(PA, s, e), d2(PA, e, wr); a_u = angdown(ua); a_v = angdown(va)
                ua = rot(ua, (ex - 1) * a_u); va = rot(va, (ex - 1) * a_u + (ex - 1) * .5 * (a_v - a_u))
                ui, vi = lerpd(ui, ua, w), lerpd(vi, va, w)
            out['arm'][sd] = (ui, vi)
        for sd, (h, k_, a) in ((1, (J['lhip'], J['lknee'], J['lank'])), (-1, (J['rhip'], J['rknee'], J['rank']))):
            out['leg'][sd] = (d2(PI, h, k_), d2(PI, k_, a))
        out['drop'] = (PI[J['hip'], 1] - ci['H0']) * .8
        fx = (PI[J['lank'], ax] + PI[J['rank'], ax]) * .5
        out['plant'] = -(fx - (0 if side_view else ci['F0'] * (-1 if self.imir else 1)))
        return out


if __name__ == '__main__':
    m = Mo([['talk', .5], ['point', 1.6, 1], ['laugh', 3.0], ['salute', 4.2]], 'angry', 3.4, 6.0)
    for b in m.beats: print('beat', {k: (round(v, 2) if isinstance(v, float) else v) for k, v in b.items()})
    for t in (0, .5, .7, 1.6, 2.0, 3.1, 5.0):
        o = m.at(t); print(t, 'lean %.1f tilt %.1f drop %.3f plant %.3f' % (o['lean'], o['tilt'], o['drop'], o['plant']), 'L hand dir', np.round(o['arm'][1][1], 2))
