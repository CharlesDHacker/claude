"""python3 cutout/timeline.py episodes/X.lines.json audio/<a> cutout/<out>.json : lays the aligned line clips on one clock.
Writes the json the page reads (lines with start, word times, loudness for the lips) and audio/<a>/voice.wav (the finished voice track)."""
import json, re, sys, wave, numpy as np
ep, au, out = sys.argv[1:4]; E = json.load(open(ep)); SR = 44100; t = .3; L = []; track = np.zeros(SR * 200, np.float64)
for i, l in enumerate(E['lines']):
    d = f"{au}/{E['takes'][l['who']]}"; ws = json.load(open(d + '/words.json'))[l['id']]; f = wave.open(f"{d}/{l['id']}.wav"); y = np.frombuffer(f.readframes(f.getnframes()), '<i2').astype(float) / 32768
    a = max(0, l.get('cut', ws[0][1] - .05)); b = min(len(y) / SR, ws[-1][2] + .14); y = y[int(a * SR):int(b * SR)].copy(); n = int(.012 * SR); y[:n] *= np.linspace(0, 1, n); m = int(.05 * SR); y[-m:] *= np.linspace(1, 0, m)
    t += l.get('pre', .14); s = int(t * SR); track[s:s + len(y)] += y; h = SR // 30; e = np.array([np.sqrt((y[k:k + h] ** 2).mean()) for k in range(0, len(y) - h, h)]); top = np.percentile(e, 95) or 1
    toks = re.sub(r'\[[^\]]*\]', '', l['say']).split(); W = []; k = 0
    for q in toks: n = len(re.findall(r"[a-z']+", q.lower().replace('-', ' '))); W.append([q, round(ws[k][1] - a + t, 3), round(ws[k + n - 1][2] - a + t, 3)]); k += n
    for i_, q in l.get('capw', {}).items(): W[int(i_)][0] = q  # caption says something else than the voice (naming rule)
    assert k == len(ws), l['id']; L.append(dict(id=l['id'], who=l['who'], t=round(t, 3), end=round(t + len(y) / SR, 3), words=W, env=[round(float(min(1, x / top) ** .7), 2) for x in e])); t += len(y) / SR
dur = round(t + E.get('tail', 1.0), 2); json.dump(dict(title=E['title'], dur=dur, lines=L), open(out, 'w')); track = track[:int(dur * SR)]
w = wave.open(au + '/voice.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(track, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
for l in L: print(l['id'], l['who'], l['t'], l['end'], ' '.join(f'{i}{w[0]}@{w[1]:.2f}' for i, w in enumerate(l['words'])))
print('dur', dur)
