"""python3 cutout/mix.py cutout/jp23.json audio/jp23 out.wav cutout/jp23.sfx.json : voice track + effects, no music.
Effects list: [time or "L05:15+0.1" (line:word+offset), file in audio/sfx4 or audio/sfx, seconds to keep, level vs. voice in dB]. Voice ends at -14 LUFS."""
import json, re, subprocess, sys, numpy as np, wave
tl, au, out, ev = sys.argv[1:5]; D = json.load(open(tl)); SR = 48000; L = {l['id']: l for l in D['lines']}; N = int(D['dur'] * SR)
def load(p, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
def loud(x):  # loudest 0.2 s, dB rms
    h = SR // 5; r = [np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, max(1, len(x) - h // 2), h // 4)]; return 20 * np.log10(max(max(r), 1e-6))
def when(q):
    if not isinstance(q, str): return q
    a, b, o = re.fullmatch(r'([LN]\d+):(\d+)([+-][\d.]+)?', q).groups(); return L[a]['words'][int(b)][1] + float(o or 0)
v = load(f'{au}/voice.wav')[:N]; v = np.pad(v, (0, N - len(v))); act = np.abs(v) > 1e-3; vr = loud(v) ; E = np.zeros(N)
spk = np.convolve((np.abs(v) > .02).astype(float), np.ones(SR // 10), 'same') > SR * .004
for q, f, keep, db in json.load(open(ev)):
    t = when(q); x = load(f if '/' in f else f'audio/sfx4/{f}.wav'); nz = np.argmax(np.abs(x) > .02 * np.abs(x).max()); x = x[nz:nz + int(keep * SR)].copy(); m = min(len(x), int(.35 * keep * SR)); x[-m:] *= np.linspace(1, 0, m) ** 1.5; x *= 10 ** ((vr + db - loud(x)) / 20)
    x = np.tanh(x * 1.0); s = max(0, int(t * SR)); x = x[:N - s]; E[s:s + len(x)] += x
duck = np.convolve(spk.astype(float), np.hanning(SR // 6) / np.hanning(SR // 6).sum(), 'same'); E *= 1 - .3 * duck
def w(p, x):
    f = wave.open(p, 'w'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); f.close()
w(out + '.tmp.wav', (v + E) * .7)
j = subprocess.run(['ffmpeg', '-v', 'info', '-i', out + '.tmp.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-[\d.]+) LUFS', j)[-1]); g = -14 - (I + 3) + .1  # mono file played on two channels reads 3 LU louder
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out + '.tmp.wav', '-af', f'pan=stereo|c0=c0|c1=c0,volume={g}dB,aresample=192000,alimiter=limit=0.76:level=false:attack=3:release=60,aresample=48000', out], check=True)
on = spk; print('voice loudest', round(vr, 1), 'dB; words vs effects while speaking:', round(10 * np.log10((v[on] ** 2).mean() / max((E[on] ** 2).mean(), 1e-9)), 1), 'dB; loudness before', I)
