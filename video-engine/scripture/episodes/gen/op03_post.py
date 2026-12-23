"""OP03 post-pass on build/op03.timed.json (idempotent):
- creator-style faces (no Rick faces)
- Dalton leads the castle guard in N14-N16
- acting: every standing actor cycles through gestures and related faces that fit their mood instead of holding one idle pose
"""
import json, sys, zlib
P = sys.argv[1] if len(sys.argv) > 1 else 'build/op03.timed.json'
e = json.load(open(P))
e.pop('rickFace', None); e['bloom'] = .2
MOOD = {
  'up':   (['cheer', 'wave', 'hips', 'fists', 'shrug', 'point'], {'happy': 'laugh', 'laugh': 'happy', 'excited': 'happy', 'smile': 'happy', 'cheer': 'laugh'}),
  'firm': (['hips', 'point', 'fists', 'cross', 'chin', 'show'], {'determined': 'serious', 'serious': 'determined', 'confident': 'smug', 'smug': 'confident', 'evil': 'smug'}),
  'down': (['sad', 'face', 'clutch', 'idle', 'hug'], {'sad': 'cry', 'cry': 'sad', 'tired': 'sad'}),
  'fear': (['cheeks', 'guard', 'clutch', 'flail', 'face'], {'scared': 'horror', 'horror': 'scared', 'worry': 'scared', 'shock': 'scared'}),
  'calm': (['idle', 'cross', 'chin', 'hips', 'shrug', 'point'], {'neutral': 'serious', 'dots': 'confused'}),
}
def mood(x):
  if x in ('happy', 'laugh', 'excited', 'smile', 'cheer', 'love'): return 'up'
  if x in ('determined', 'serious', 'confident', 'smug', 'evil', 'angry', 'fierce'): return 'firm'
  if x in ('sad', 'cry', 'tired'): return 'down'
  if x in ('scared', 'horror', 'worry', 'shock'): return 'fear'
  return 'calm'
for si, s in enumerate(e['shots']):
  o = s.get('o') or {}
  acts = [a for a in o.get('actors', []) if a.get('type') == 'paper']
  if s.get('at') in ('N14', 'N15', 'N16'):
    sold = [a for a in acts if a.get('c') == 'drumsoldier']
    if sold:
      d = next((a for a in sold if a.get('expr') == 'worry'), sold[0])
      d['c'] = 'dalton'; d['h'] = 1.98
      if d.get('expr') == 'neutral': d['expr'] = 'serious'
  dur = s['t1'] - s['t0']
  for ai, a in enumerate(acts):
    if a.get('walk') or a.get('run') or a.get('view') == 'side' or dur < 1.2: continue
    if a.get('noAct') or (a.get('poses') and not a.get('_auto')): continue
    ex0 = a.get('expr') or (a['exprs'][0][1] if a.get('exprs') else 'neutral')
    gest, alt = MOOD[mood(ex0)]
    if a.get('legs') == 'sit': gest = [g for g in gest if g in ('idle', 'sad', 'cheeks', 'face', 'clutch', 'chin', 'cross', 'wave', 'cheer')] or ['idle']
    h = zlib.crc32(f"{si}-{ai}-{a.get('c')}".encode())
    first = a.get('arms') or 'idle'
    poses, t, k, last = [[0, first]], 0.0, h % len(gest), first
    while True:
      t += 1.05 + ((h >> (k % 16)) % 5) * 0.12
      if t > dur - 0.5: break
      g = gest[k % len(gest)]; k += 1 + (h >> 3) % 2
      if g == last: g = gest[k % len(gest)]; k += 1
      poses.append([round(t, 2), g]); last = g
      if (h >> (k % 11)) % 3 == 0 and t + 1.2 < dur - 0.4: t += 0.9; poses.append([round(t, 2), first]); last = first   # come back to the authored pose
    if len(poses) > 1: a['poses'] = poses; a['_auto'] = 1
    if not a.get('exprs') and a.get('expr') in alt and dur > 2.2 and not (a.get('c') == 'hiriluk' and 'cry' in (a['expr'], alt[a['expr']])):
      x, y, tt, tr = a['expr'], alt[a['expr']], 0.0, [[0, a['expr']]]
      while tt + 1.6 < dur - 0.3: tt += 1.6 + (h % 7) * 0.1; x, y = y, x; tr.append([round(tt, 2), x])
      a['exprs'] = tr; a['_autoX'] = 1
json.dump(e, open(P, 'w'), indent=0)
print('ok', sum(1 for s in e['shots'] for a in s.get('o', {}).get('actors', []) if a.get('_auto')), 'actors acting')
