"""Framing check for p3d shots in a 9:16 frame: for every actor, at the shot's first and last camera position, report
whether it sits outside the frame sideways, too far to read, or behind the camera.
Usage: python3 tools/frame_fit.py build/X.timed.json"""
import sys, json, math
T = json.load(open(sys.argv[1]))
num = lambda v, t=0: v if isinstance(v, (int, float)) else (v.get('a') if 'a' in v else v['k'][0][1]) if isinstance(v, dict) else 0
bad = 0
for i, s in enumerate(T['shots']):
    C = s['cam3']; fov = C.get('fov', 44); hv = math.tan(math.radians(fov / 2)); hh = hv * 9 / 16
    for end in (0, -1):
        p = [num(x) for x in C['p'][end]]; l = [num(x) for x in C['l'][end]]
        f = [l[k] - p[k] for k in range(3)]; n = math.hypot(*f); f = [x / n for x in f]
        r = [f[2], 0, -f[0]]; rn = math.hypot(*r) or 1; r = [-x / rn for x in r]
        for a in s['o']['actors']:
            a = dict(a, h=num(a.get('h', 1.6)))
            q = [num(x) for x in a['p']]; d = [q[k] - p[k] for k in range(3)]; z = sum(d[k] * f[k] for k in range(3)); x = sum(d[k] * r[k] for k in range(3))
            w = {'kon': .55, 'mio': .35}.get(a['type'], .3) * a.get('h', 1.6) / 1.6 * (1.6 if a['type'] == 'kon' else 1)
            nm = a.get('c') or a.get('fn') or a['type']; msg = None
            if z < .3: msg = 'behind camera'
            elif abs(x) + w > hh * z * 1.02: msg = f'off frame sideways (x {x:+.2f}, half width {hh * z:.2f} at {z:.1f} m)'
            elif a.get('h', 1.6) / (2 * hv * z) < .12 and a['type'] in ('mio', 'kon'): msg = f'host tiny ({a.get("h") / (2 * hv * z):.0%} of frame height)'
            if msg: bad += 1; print(f"shot {i:2d} {s.get('atc') or s['at']:8s} {'start' if end == 0 else 'end  '} {nm:11s} {msg}")
print(bad, 'issues')
