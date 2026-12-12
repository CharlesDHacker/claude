"""OP04 post-pass on build/op04.timed.json (idempotent):
- word-accent beats: every on-screen paper actor (not walking) gets a gesture pulse on the stressed words said during its shot
  (coloured words and long content words), so bodies move with the narration instead of holding a pose
- creator-style faces, low base bloom
"""
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else 'build/op04.timed.json'
e = json.load(open(P))
e.pop('rickFace', None); e['bloom'] = .25
STOP = {'the', 'a', 'an', 'and', 'but', 'so', 'his', 'it', 'was', 'that', 'he', 'of', 'to', 'for', 'in', 'on', 'into', 'with', 'had', 'they', 'will', 'one', 'own', 'whose', 'until', 'called', 'each'}
words = [(w[0].lower().strip('.,!?'), w[1], w[2]) for l in e['lines'] for c in l['caps'] for w in c['words']]
n = 0
for s in e['shots']:
    o = s.get('o') or {}
    acts = [a for a in o.get('actors', []) if a.get('type') in ('paper', 'draw') and not a.get('walk')]
    if not acts: continue
    ws = [t - s['t0'] for (w, col, t) in words if s['t0'] - .05 <= t < s['t1'] - .15 and (col != 'base' or (len(w) > 4 and w not in STOP))]
    beats = []
    for t in ws:
        if not beats or t - beats[-1] >= .38: beats.append(round(max(0, t), 2))
    for i, a in enumerate(acts):
        a['beats'] = [round(b + .04 * i, 2) for b in beats]; n += 1
json.dump(e, open(P, 'w'), indent=0)
print('ok', n, 'actors with beats')
