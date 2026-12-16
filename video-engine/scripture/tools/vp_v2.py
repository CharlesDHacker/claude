# builds build/vp_v2.timed.json: OP04's Brain-Brain Fruit stretch re-acted with the motion rules (CLAUDE.md, docs/motion-analysis.md)
import json
E = json.load(open('build/vp_before.timed.json')); E['lively'] = True
S = E['shots']
def find(t):  # shot whose window contains segment time t
    return next(i for i, s in enumerate(S) if s['t0'] <= t < s['t1'])
def acts(t, c, *A):
    sh = S[find(t)]; a = next(a for a in sh['o'].get('actors', []) if a.get('c') == c); a['acts'] = [list(x) for x in A]; a.pop('poses', None); return sh
for s in S:
    if s.get('tr') == 'whip': s.pop('tr')
    for a in s['o'].get('actors', []):
        if a.get('type', '').startswith('paper'): a['skel'] = 1   # 3D-skeleton legs: knees bend toward the camera, not outward
acts(.1, 'stella', [0.0, 'showoff', {'item': 'fruit', 'len': .45}])                      # "He ate the": holds up the fruit, glint
acts(.6, 'stella', ['@brain', 'eat', {'item': 'fruit', 'n': 1}])                          # "Brain-Brain Fruit": bites it twice
acts(1.5, 'stella', ['@brain', 'glint', {'at': 'head'}], ['@hold', 'flex', {'len': 1.0}])  # "so his brain could hold"
acts(7.0, 'stella', ['@for', 'grow', {'n': 3, 'to': 1.35}], ['@head', 'sheepish', {'len': .6}])   # "for his own head"
acts(8.4, 'stella', ['@cut', 'slam'], ['@out', 'look', {'yaw': -.6, 'len': .7, 'expr': 'excited'}])  # "So he cut it out"
acts(9.6, 'stella', ['@giant', 'point', {'len': .9}])                                    # "stored it in a giant lab"
acts(12.3, 'stella', ['@capped', 'bonk'])                                                # "and capped his head"
acts(13.2, 'stella', ['@apple', 'flex', {'len': .8}], ['@apple+.1', 'glint', {'at': 'head'}])  # "with an apple": flex and the antenna glints
import math
def frame(t, c, frac=.62, hold=True, up=.52):
    """keep the camera's direction, move it so character c fills frac of the frame height, camera still for the shot"""
    sh = S[find(t)]; a = next(a for a in sh['o']['actors'] if a.get('c') == c); C = sh['cam3']
    P = [v if isinstance(v, (int, float)) else v['k'][-1][1] for v in a['p']]; h = a.get('h', 1.65)
    p1, l1 = C['p'][-1], C['l'][-1]; d = [l1[i] - p1[i] for i in range(3)]; n = math.sqrt(sum(x * x for x in d)) or 1; d = [x / n for x in d]
    L = [P[0], P[1] + h * up, P[2]]; dist = h / (frac * 2 * math.tan(math.radians(C.get('fov', 42)) / 2))
    cp = [L[i] - d[i] * dist for i in range(3)]; C['p'] = [cp, cp] if hold else [C['p'][0], cp]; C['l'] = [L, L]
for t in (.1, .6, 1.5, 8.4, 9.6, 12.3, 13.2): frame(t, 'stella')
frame(7.0, 'stella', frac=.4, up=.75)
json.dump(E, open('build/vp_v2.timed.json', 'w')); print('ok')
