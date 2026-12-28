"""Split a take by known word times instead of forced alignment (use when align_split puts a word in the wrong gap).
Usage: python3 tools/words_split.py take.wav episodes/X.lines.json SPEAKER OUT_DIR times.json      times.json: [[word, start, end], ...] for every spoken word, in order (no [tags]).
Cuts sit in the quietest spot between two lines; words.json has the same shape as align_split's."""
import sys, os, json, re, wave, numpy as np
take, lp, who, out, tp = sys.argv[1:6]; os.makedirs(out, exist_ok=True); f = wave.open(take); SR = f.getframerate(); y = np.frombuffer(f.readframes(f.getnframes()), '<i2').astype(float) / 32768
if f.getnchannels() == 2: y = y.reshape(-1, 2).mean(1)
T = json.load(open(tp)); k = 0; L = []; n = int(len(y) / SR * 200); e = np.array([np.sqrt((y[int(i * SR / 200):int((i + 1) * SR / 200)] ** 2).mean()) for i in range(n)])
for l in json.load(open(lp))['lines']:
    if l['who'] != who: continue
    W = re.findall(r"[a-z']+", re.sub(r'\[[^\]]*\]', ' ', l['say']).lower().replace('-', ' ')); t = T[k:k + len(W)]; k += len(W)
    assert [re.sub(r"[^a-z']", '', w[0].lower()) for w in t] == W, (l['id'], W, t); L.append((l['id'], t))
assert k == len(T)
quiet = lambda a, b: (int(a * 200) + int(np.argmin(np.convolve(np.pad(e, 4, 'edge'), np.ones(9) / 9, 'valid')[int(a * 200):max(int(a * 200) + 1, int(b * 200))]))) / 200
cut = [0] + [quiet(L[i][1][-1][2] - .02, L[i + 1][1][0][1] + .02) for i in range(len(L) - 1)] + [len(y) / SR]; J = {}
for i, (id_, t) in enumerate(L):
    a, b = cut[i], cut[i + 1]; E = e[int(a * 200):int(b * 200)]; on = np.where(E > max(.012, E.max() * .06))[0]; s, z = on[0] / 200, on[-1] / 200 + .005; J[id_] = [[w, round(p - a, 3), round(q - a, 3)] for w, p, q in t]; J[id_][0][1] = round(max(0, s - .01), 3); J[id_][-1][2] = round(z, 3)
    w = wave.open(f'{out}/{id_}.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y[int(a * SR):int(b * SR)] * 32767).astype('<i2').tobytes()); w.close(); print(id_, f'{a:.2f}-{b:.2f} sound {s:.2f}..{z:.2f}', ' '.join(q[0] for q in t))
json.dump(J, open(out + '/words.json', 'w'))
