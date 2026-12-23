# HO01 sound: mastered voices in a dark house, quiet real-world sounds, long silences, an eerie drone under it all, no tunes. python3 ink3d/ho01_audio.py -> build/ho01.mix.wav
import numpy as np, subprocess, json, sys, os, hashlib
TX = json.load(open('ink3d/ho01.words.json')); LN = {l['id']: l for l in TX['lines']}; END = TX['end']; SR = 44100; N = int(END * SR); rng = np.random.default_rng(11)
fx = np.zeros((N, 2)); wet = np.zeros((N, 2)); vo = {k: np.zeros((N, 2)) for k in ('nar_b', 'man', 'cop')}; w = lambda i, k: LN[i]['w'][k][1]; L = lambda i: LN[i]['t']; T = lambda d: np.arange(int(d * SR)) / SR
raw = lambda p, mx=600.: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-t', str(mx), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def save(a, p): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=a.astype(np.float32).tobytes(), check=True)
def put(a, t, pan=0., send=.35, to=None):
    a = a if a.ndim == 2 else np.stack([a, a], 1); i = int(t * SR)
    if i < 0: a = a[-i:]; i = 0
    if i >= N: return
    a = a[:N - i] * [1 - max(0, pan), 1 + min(0, pan)]; (fx if to is None else to)[i:i + len(a)] += a
    if to is None: wet[i:i + len(a)] += a * send
def filt(x, lo, hi):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); H = (1 / (1 + (f / hi) ** 6)) * (1 - 1 / (1 + (f / max(lo, 1)) ** 6)); return np.fft.irfft(X * (H[:, None] if x.ndim == 2 else H), len(x), axis=0)
def avg(x, n): c = np.cumsum(np.r_[0., x]); i = np.arange(len(x)); a, b = np.maximum(i - n // 2, 0), np.minimum(i + n // 2 + 1, len(x)); return (c[b] - c[a]) / n
norm = lambda x: x / max(1e-9, np.abs(x).max()); nz = lambda d, ch=1: rng.standard_normal((int(d * SR), 2) if ch == 2 else int(d * SR))
def fade(x, a, b): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n) if x.ndim == 1 else np.linspace(0, 1, n)[:, None]; x[-m:] *= np.linspace(1, 0, m) if x.ndim == 1 else np.linspace(1, 0, m)[:, None]; return x
def reson(x, fs): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); H = sum(g / (1 + ((f - c) / b) ** 2) for c, b, g in fs); return np.fft.irfft(X * H, len(x))
def creak(t, d=.7, g=.3, f0=38, f1=70, pan=0.):       # wood under load: grains that stick and slip, ringing through a board
    x = np.zeros(int(d * SR)); p = 0.
    while p < d - .02:
        u = p / d; f = f0 + (f1 - f0) * np.sin(np.pi * u) ** .7 + rng.normal(0, 6); x[int(p * SR)] = (.4 + .6 * rng.random()) * np.sin(np.pi * u) ** .5; p += 1 / max(18, f)
    x = reson(x, [(410, 40, 1), (690, 50, .9), (1130, 70, .7), (1870, 120, .45), (2900, 200, .2)]) + .15 * filt(nz(d)[:len(x)], 300, 2500) * np.abs(x).max(); put(fade(norm(x) * g, .01, .08), t, pan, .5)
def thud(t, g=.4, f=52, d=.35, pan=0.): q = T(d); put(np.sin(2 * np.pi * (f * q + 1.6 * (1 - np.exp(-q * 30)))) * np.exp(-q * 13) * g + filt(nz(d), 60, 500) * np.exp(-q * 30) * g * .35, t, pan, .4)
def step(t, g=.12, pan=0.): q = T(.16); put((np.sin(2 * np.pi * 78 * q) * np.exp(-q * 32) + filt(nz(.16), 90, 900) * np.exp(-q * 45) * .8) * g, t, pan, .35)
def breath(t, d=.9, g=.07, pan=0., hi=2600): q = T(d); put(norm(filt(nz(d), 380, hi)) * np.sin(np.pi * q / d) ** 1.6 * g, t, pan, .15)
def heart(a, b, g=.2, bpm=74):
    t = a
    while t < b: [put(np.sin(2 * np.pi * 47 * T(.16)) * np.exp(-T(.16) * 26) * g * k, t + o, 0, .05) for o, k in ((0, 1), (.2, .7))]; t += 60 / bpm
def tick(a, b, g=.035):
    t = a; k = 0
    while t < b: put(norm(filt(nz(.03), 1800, 5200)) * np.exp(-T(.03) * 190) * g, t, .3, .3); t += .5; k += 1
def knock(t, g=.5): q = T(.22); x = norm(reson(np.r_[np.hanning(60), np.zeros(len(q) - 60)], [(165, 30, 1), (290, 40, .8), (520, 60, .4)])) * np.exp(-q * 16); put(x * g, t, -.2, .45)
def metal(t, g=.12, fs=(1240, 2170, 3380), k=26, d=.3, pan=0.): q = T(d); put(norm(sum(np.sin(2 * np.pi * f * q + f) * np.exp(-q * (k + 9 * i)) for i, f in enumerate(fs))) * g, t, pan, .3)
def cloth(t, d=.4, g=.05): q = T(d); put(norm(filt(nz(d), 500, 5200)) * (np.sin(np.pi * q / d) * (.6 + .4 * np.sin(q * 60) ** 2)) * g, t, 0, .1)
def wind(a, b, g=.05): x = norm(filt(nz(b - a, 2), 120, 620)) * (.6 + .4 * np.sin(T(b - a) * 1.7))[:, None] * g; put(fade(x, .3, .4), a, 0, 0)
def swell(t, d=1.1, g=.22): q = T(d); put(fade(norm(filt(nz(d, 2), 35, 240)) * ((q / d) ** 3)[:, None] * g, .02, .02), t - d, 0, .2)          # air pressure rising, cut dead
def siren(a, b, g=.05, far=900): q = T(b - a); f = 620 + 260 * np.sin(2 * np.pi * q / 3.2 - 1); x = np.sin(2 * np.pi * np.cumsum(f) / SR); put(fade(filt(x + .3 * np.sign(x), 200, far) * g, .35, .35), a, .25, .8)
def hum(a, b, g=.035): q = T(b - a); put(fade((np.sin(2 * np.pi * 60 * q) + .6 * np.sin(2 * np.pi * 120 * q) + .25 * np.sin(2 * np.pi * 180 * q)) * g, .08, .08), a, 0, 0)
def sub(t, g=.5, d=1.3): q = T(d); put(np.sin(2 * np.pi * np.cumsum(30 + 26 * np.exp(-q * 5)) / SR) * np.exp(-q * 3) * g, t, 0, .15)
for l in TX['lines']: put(raw(f"audio/ho01/{l['who']}/{l['id']}.wav"), l['t'], to=vo[l['who']])

MK = TX['marks']; E = lambda i: LN[i]['t'] + LN[i]['d']; EN = MK['black']
# ---- the attic, the bed
sub(.0, .4); wind(0, L('N02'), .05); creak(E('N01') + .02, .5, .2, pan=.15); breath(1.2, .8, .05); swell(w('N01b', 4), .9, .15); cloth(w('N01b', 5), .4, .05); breath(w('N01b', 6) + .35, .6, .1)
tick(L('N02') - .1, L('N04') - .1); cloth(L('N02') + .5, .6, .05); creak(E('N03b') + .05, .6, .15, 30, 52, .2); sub(w('N03b', 2), .25)
hum(L('N04') - .1, L('N05') - .1, .05); [cloth(L('N04') + .1 + i * .33, .2, .05) for i in range(3)]; sub(w('N04', 5), .35); breath(w('N04', 5) + .35, .7, .05)
metal(L('N05') + .05, .05, (2100, 3300, 4700), 18); metal(L('N05') + .5, .03, (2100, 3300, 4700), 18); sub(w('N05', 4), .3); creak(E('N05') + .02, .4, .08, 26, 44)
# ---- creak, in silence
k = MK['creak']; creak(k, .72, .5, 30, 72, .1); thud(k + .45, .26, 46); breath(k - .6, .5, .06); creak(E('N07') + .02, .55, .16, 28, 50, .1)
heart(L('N08'), L('N09'), .2, 70); breath(E('N09') + .02, .5, .1, .1); creak(w('N10', 5), .6, .1, 26, 46); q = L('N10b') - .02; swell(q, .9, .32)
[(metal(q + o, .06, (180, 361, 720), 9), sub(q + o + .02, .28 + .13 * i, .8)) for i, o in enumerate((0, .55, 1.15))]; [step(q + .1 + i * .55, .1) for i in range(3)]
cloth(L('N11') - .3, .3, .06); breath(E('N11') + .25, 1.0, .07, .2); creak(E('N11') + .7, .6, .1, 24, 40, .2); heart(E('N11') + 1.3, L('N12'), .24, 84); sub(E('N11') + 1.65, .4)
# ---- the phone
heart(L('N12'), L('N12c') - .1, .15, 84); breath(E('N12c') - .02, .5, .08, -.2); creak(E('N12c') + .02, .4, .08, 24, 40); [put(norm(filt(nz(.02), 900, 5000)) * np.exp(-T(.02) * 260) * .07, L('N13') + .1 + i * .08, 0, .1) for i in range(12)]; put(fade(filt(nz(.22), 60, 210) * .12, .01, .03), L('N13') + 1.27, 0, .05)
siren(L('N14') - .1, L('N15') - .15, .03, 1500); put(fade(norm(filt(nz(2.0, 2), 50, 600)) * (np.sin(np.pi * T(2.0) / 2.0) ** 2)[:, None] * .07, .05, .05), L('N14') - .05, 0, 0)
k = w('N15b', 2) - .2; metal(L('N15') + .3, .06, (640, 1310, 2480), 14); creak(L('N15') + .35, .5, .16, 22, 50); creak(E('N15b') + .02, 1.1, .4, 22, 62); thud(E('N15b') + 1.1, .3, 44); wind(L('N15'), E('M1') + .6, .05)
breath(L('M1') - .75, .6, .1); breath(L('M1') + .62, .45, .08); swell(L('N16') - .06, .9, .22)
# ---- the choice
sub(L('N16'), .4); heart(L('N16') + .2, L('N17'), .17, 88); [step(L('N17') + .15 + i * .7, .09, (-1) ** i * .15) for i in range(4)]; creak(E('N17') + .02, .5, .16, 26, 50); swell(L('N18') - .04, .6, .22)
metal(w('N18', 4) + .02, .08, (1240, 2170, 3380), 30); wind(L('N18b'), L('N19'), .07); [step(L('N19') + .1 + i * .62, .07, -.2) for i in range(4)]; creak(E('N19b') + .03, .5, .14, 30, 62, .3); breath(E('N19b') + .3, .5, .05, .25); heart(L('N19'), L('N20'), .15, 92)
metal(w('N20', 0) + .02, .14, (1240, 2170, 3380), 24); thud(w('N20', 0) + .02, .12, 90, .15); breath(E('N20'), .6, .1)
k = w('N21', 2) - .1; [metal(k + i * .17, .06 + .02 * i, (860, 1530, 2900), 30, .2) for i in range(5)]; metal(k + 1.12, .12, (720, 1430, 2600), 20); [knock(L('M2') - 1.11 + i * .16, .55) for i in range(3)]; heart(L('M2') + .1, L('N22'), .16, 96)
breath(E('N22') - .05, .4, .1); put(fade(filt(nz(.3), 60, 210) * .15, .01, .03), L('N23') - .32, 0, .05); tick(L('N24') - .1, L('N24'), .02); heart(L('N24'), L('N25') - .5, .2, 100)
breath(L('N25') - .55, .5, .1, -.2); creak(E('N25') - .1, .8, .18, 24, 44); sub(L('N25') - .45, .5); swell(L('N26') - .06, .7, .34)
# ---- out: no words, only running
R0 = MK['run']; thud(L('N26') - .05, .22, 88, .2); metal(L('N26'), .05, (520, 1170, 2300), 16); cloth(L('N26b'), .4, .14); thud(R0 - .05, .36, 60); wind(L('N26'), L('N29') - .1, .11); [step(R0 + .12 + i * .23, .2, (-1) ** i * .15) for i in range(8)]; [breath(R0 + .1 + i * .46, .34, .17) for i in range(6)]; siren(R0, L('N28') - .2, .07, 900); siren(L('N28') - .2, L('N28b') + 1.2, .025, 900); heart(R0, L('N28') - .3, .2, 130)
[step(L('N28') + .1 + i * .45, .08, .2 - .2 * (i % 3)) for i in range(4)]; metal(L('N28') + .5, .04, (2600, 3900, 5200), 22); sub(w('N28b', 3), .4); [creak(L('N29') + .2 + i * .7, .4, .1, 48, 82) for i in range(3)]; creak(E('N29') + .03, .35, .16, 40, 70); breath(E('N29') + .4, .8, .06); wind(L('C1') - .15, L('N30') - .1, .09); sub(E('C1') + .05, .5)
# ---- the second bed, the third officer
wind(L('N30') - .1, L('N32') - .1, .04); creak(E('N30') - .05, .4, .12, 26, 46, .2); sub(w('N30', 3), .4); breath(E('N31') + .02, .8, .07, .3)
wind(L('N32') - .1, EN, .06); [put(fade(np.sign(np.sin(2 * np.pi * 172 * T(.32))) * .05 + filt(nz(.32), 60, 260) * .14, .02, .04), w('N32', 3) - .02 + i * .5, .1, .05) for i in range(2)]; swell(w('N33', 3), .8, .2); sub(w('N33', 3) + .05, .5)
[sub(E('N33') + o, g, .9) for o, g in ((.45, .35), (.9, .4), (2.0, .75))]; heart(E('N33') + .3, L('N34') - .1, .2, 76); swell(E('N33') + 2.0, .9, .3); breath(E('N33') + 2.1, .5, .1, .3); breath(E('N34') + .05, .9, .12, .35); swell(EN, 1.05, .62); creak(E('N34') + .1, .8, .1, 24, 44, .3); fx[int(EN * SR):] = 0; wet[int(EN * SR):] = 0; sub(EN + .35, .6, 1.6); sub(EN + 1.1, .4, 1.0)

# ---- the bed of sound: one recorded drone, levelled, looped and stretched, a thin high layer an octave up; it breathes up in the silences and climbs with the story
def bed():
    d = raw('audio/ho01/raw/drone.mp3'); e = np.sqrt(avg((d ** 2).mean(1), 2 * SR)) + 1e-4; d = d * (np.clip(.12 / e, .3, 6))[:, None]; f = int(3 * SR); win = np.ones(len(d)); win[:f] = np.sin(np.linspace(0, np.pi / 2, f)); win[-f:] = np.cos(np.linspace(0, np.pi / 2, f)); d *= win[:, None]
    out = np.zeros((N, 2)); hi = np.zeros((N, 2)); at = lambda r: np.stack([np.interp(np.arange(0, len(d), r), np.arange(len(d)), d[:, c]) for c in (0, 1)], 1); h = filt(at(2.0), 300, 3800)
    for tgt, x, i0 in ((out, d, -4), (hi, h, -2)):
        i = i0 * SR
        while i < N: a, b = max(i, 0), min(i + len(x), N); tgt[a:b] += x[a - i:b - i]; i += len(x) - (f if x is d else f // 2)
    q = np.arange(N) / SR; pts = [(0, .8), (5, .6), (MK['creak'] - 1.2, .55), (MK['creak'] - .5, .12), (MK['creak'] + .8, .3), (L('N10b'), .9), (L('N12'), .55), (L('N15'), .8), (L('M1') - .6, .35), (L('N16'), .8), (L('N20'), .95), (L('N21') + 1.4, .3), (L('N22'), .3), (L('N23'), .5), (L('N25') - .7, 1.0), (L('N25'), .45), (E('N25'), .45), (MK['run'], 1.35), (L('N28'), .9), (L('N30'), .55), (L('N32'), .75), (L('N33') + 1.5, .9), (L('N34') - .5, .9), (L('N34'), .4), (E('N34'), .4), (EN - .02, 1.7), (EN, 0), (EN + .3, .0), (EN + .6, .5), (END, 0)]
    g = np.interp(q, [p[0] for p in pts], [p[1] for p in pts]); hg = np.interp(q, [0, L('N10'), L('N10b'), L('N12'), L('N15'), L('N20'), L('N25'), MK['run'], L('N28'), L('N33'), L('N34'), EN], [.1, .25, .6, .2, .35, .6, .8, .9, .3, .5, .7, 1.6]); return (out / .12 * .1 * g[:, None] + hi / .12 * .1 * (g * hg)[:, None])

# ---- voices: each mastered, then placed (close / in the room above / behind the door)
ir = lambda d, k, hi: filt(nz(d, 2) * np.exp(-T(d) * k)[:, None], 180, hi)
def room(x, h, g): n = len(x) + len(h); y = np.fft.irfft(np.fft.rfft(x, n, axis=0) * np.fft.rfft(h / np.sqrt((h ** 2).sum()) * 1.4, n, axis=0), n, axis=0)[:N]; return y * g
def master(k):      # only the stretch that holds speech goes through the chain
    on = np.where(np.abs(vo[k]).max(1) > 1e-4)[0]; a, b = max(0, on[0] - SR // 2), min(N, on[-1] + SR // 2); f0, tag = f'build/ho01.{k}.wav', f'build/ho01.{k}.tag'; h = hashlib.md5(vo[k][a:b].tobytes()).hexdigest()
    if not (os.path.exists(f0) and os.path.exists(tag) and open(tag).read() == h): save(vo[k][a:b], f'build/ho01.{k}.0.wav'); subprocess.run([sys.executable, 'tools/voice_master.py', f'build/ho01.{k}.0.wav', f0], check=True); open(tag, 'w').write(h)
    x = raw(f'build/ho01.{k}.wav')[:b - a]; out = np.zeros((N, 2)); out[a:a + len(x)] = x; return out
from concurrent.futures import ThreadPoolExecutor
nar, man, cop = ThreadPoolExecutor(3).map(master, ('nar_b', 'man', 'cop')); small, big = ir(.5, 11, 3600), ir(1.6, 3.4, 2800)
split = int((L('M2') - .4) * SR); BED = bed(); BED = BED * .85 + filt(BED, 170, 5000) * 1.5; up, dr = man.copy(), man.copy(); up[split:] = 0; dr[:split] = 0
voice = nar + room(nar, small, .11) + up * 1.05 + room(up, big, .42) + filt(dr, 90, 1500) * 1.05 + room(dr, small, .22) + cop * .92 + room(cop, small, .1)
q = np.arange(N) / SR; air = norm(filt(nz(END, 2)[:N], 40, 380)); air = np.pad(air, ((0, N - len(air)), (0, 0))) * (.7 + .3 * np.sin(q * .5))[:, None] * .03
effects = fx + room(wet, big, .5); talk = avg(np.abs(voice[:, 0]) > .02, 4410); effects *= (1 - .68 * np.clip(talk * 2.2, 0, 1))[:, None]; FX, BG = .85, .85
lvl = avg(np.abs(voice).mean(1), 13230); BED *= (1 - .58 * np.clip(lvl / .02, 0, 1))[:, None]; air = air + BED * BG; save(BED * BG, 'build/ho01.bed.wav'); save(effects * FX + air, 'build/ho01.fx.wav'); save(voice, 'build/ho01.vo.wav'); save(np.tanh(voice * 1.02 + effects * FX + air), 'build/ho01.pre.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/ho01.pre.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'build/ho01.mix.wav'], check=True); print('mix', round(END, 2), 's; effects peak', round(np.abs(effects).max(), 2))
