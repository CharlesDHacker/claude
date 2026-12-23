# HO01 sound: mastered voices in a dark house, quiet real-world sounds, long silences, no music. python3 ink3d/ho01_audio.py -> build/ho01.mix.wav
import numpy as np, subprocess, json, sys
TX = json.load(open('ink3d/ho01.words.json')); LN = {l['id']: l for l in TX['lines']}; END = TX['end'] + .5; SR = 44100; N = int(END * SR); rng = np.random.default_rng(11)
fx = np.zeros((N, 2)); wet = np.zeros((N, 2)); vo = {k: np.zeros((N, 2)) for k in ('nar_a', 'man', 'cop')}; w = lambda i, k: LN[i]['w'][k][1]; L = lambda i: LN[i]['t']; T = lambda d: np.arange(int(d * SR)) / SR
raw = lambda p, mx=99.: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-t', str(mx), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def save(a, p): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=a.astype(np.float32).tobytes(), check=True)
def put(a, t, pan=0., send=.35, to=None):
    a = a if a.ndim == 2 else np.stack([a, a], 1); i = int(t * SR)
    if i < 0: a = a[-i:]; i = 0
    if i >= N: return
    a = a[:N - i] * [1 - max(0, pan), 1 + min(0, pan)]; (fx if to is None else to)[i:i + len(a)] += a
    if to is None: wet[i:i + len(a)] += a * send
def filt(x, lo, hi):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); H = (1 / (1 + (f / hi) ** 6)) * (1 - 1 / (1 + (f / max(lo, 1)) ** 6)); return np.fft.irfft(X * (H[:, None] if x.ndim == 2 else H), len(x), axis=0)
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

# ---- the attic, the bed
sub(.0, .4); wind(0, 3.9); creak(.45, .8, .16, pan=.15); breath(1.55, .7, .05); swell(w('N01', 10) + .02, .8, .14); cloth(w('N01', 11), .3, .04); breath(w('N01', 12) + .1, .45, .1)
tick(L('N02') - .1, L('N04') - .1); metal(L('N02'), .02, (980, 1960), 40); cloth(L('N02') + .3, .5, .05); creak(w('N03', 5) + .05, .9, .13, 30, 52, .2); sub(w('N03', 5), .22)
hum(L('N04') - .1, L('N05') - .1, .05); [cloth(L('N04') + .1 + i * .27, .16, .05) for i in range(3)]; sub(w('N04', 4), .35); breath(w('N04', 4) + .2, .6, .05)
metal(L('N05') + .05, .05, (2100, 3300, 4700), 18); metal(L('N05') + .35, .03, (2100, 3300, 4700), 18); [creak(w('N05', 3) + i * .55, .45, .07, 26, 44) for i in range(2)]; sub(w('N05', 3), .3)
# ---- creak
creak(L('N06') - .47, .62, .42, 34, 78, .1); thud(L('N06') + .32, .3, 46); [step(L('N06') + .4 + i * .06, .02) for i in range(3)]; creak(L('N07') + .45, .8, .18, 28, 50, .1); breath(L('N07') + .55, .8, .06)
heart(L('N08'), L('N09'), .2, 78); breath(L('N09') + .1, 1.1, .1, .1); breath(L('N09') + 1.15, .5, .06, .1); creak(w('N10', 3), .7, .12, 26, 46); swell(w('N10', 6) - .04, .9, .3)
[(metal(w('N10', 6) - .06 + i * .42, .06, (180, 361, 720), 9), sub(w('N10', 6) - .04 + i * .42, .3 + .14 * i, .6)) for i in range(3)]; tick(L('N11'), L('N12') - .1, .03)
breath(w('N11', 1) - .1, .75, .1, 0, 1900); cloth(w('N11', 2) - .05, .6, .07); creak(w('N11', 2) + .3, .35, .06, 50, 80); cloth(w('N11', 3) - .02, .6, .1); creak(w('N11', 3) + .1, .5, .07, 44, 70, -.2); heart(w('N11', 3) + .4, L('N12'), .16, 88)
# ---- the phone
heart(L('N12'), w('N12', 4) - .1, .15, 88); cloth(w('N12', 3), .3, .05); breath(w('N12', 4) + .05, .7, .08, -.2); creak(w('N12', 4), .6, .1, 24, 40); [put(norm(filt(nz(.02), 900, 5000)) * np.exp(-T(.02) * 260) * .07, L('N13') + .1 + i * .052, 0, .1) for i in range(12)]; put(fade(filt(nz(.22), 60, 210) * .12, .01, .03), L('N13') + .85, 0, .05)
siren(L('N14') - .1, L('N15') - .35, .07, 1500); put(fade(norm(filt(nz(1.7, 2), 50, 600)) * (np.sin(np.pi * T(1.7) / 1.7) ** 2)[:, None] * .16, .05, .05), L('N14') - .05, 0, 0)
k = w('N15', 3) - .25; metal(L('N15') + .05, .06, (640, 1310, 2480), 14); creak(L('N15') + .3, .4, .16, 22, 50); creak(LN['N15']['w'][3][2] - .02, 1.0, .42, 22, 70); thud(k + 1.0, .28, 44); wind(L('N15'), L('M1') + 2.9, .05); breath(L('M1') - .45, .5, .08); breath(L('M1') + .62, .5, .1); swell(L('N16') - .06, 1.0, .22); creak(L('M1') + .62, .45, .07, 26, 44)
# ---- the choice
sub(L('N16'), .4); heart(L('N16') + .2, L('N17'), .17, 92); [step(L('N17') + .15 + i * .62, .1, (-1) ** i * .15) for i in range(3)]; creak(w('N17', 5) - .1, .8, .15, 26, 50); breath(w('N17', 6), .6, .1); swell(L('N18') - .04, .7, .24)
metal(w('N18', 4) + .02, .1, (1240, 2170, 3380), 30); wind(w('N18', 5), L('N19'), .07); [step(L('N19') + .1 + i * .56, .075, -.2) for i in range(4)]; creak(L('N19') + .75, .5, .1, 44, 82, -.2); breath(L('N19') + 1.0, .7, .05, .25); creak(w('N19', 3) + .25, .7, .09, 24, 40, .3); heart(L('N19'), L('N20'), .15, 96)
metal(w('N20', 0), .16, (1240, 2170, 3380), 24); thud(w('N20', 0), .12, 90, .15); breath(w('N20', 1) + .1, .5, .09)
k = w('N21', 2) - .1; [metal(k + i * .14, .07 + .02 * i, (860, 1530, 2900), 30, .2) for i in range(5)]; creak(k, .9, .1, 70, 120, -.1); metal(k + 1.12, .12, (720, 1430, 2600), 20); [knock(L('M2') - .46 + i * .16, .5) for i in range(3)]; heart(L('M2') + .3, L('N22'), .16, 100)
breath(L('N22') + .25, .7, .13); put(fade(filt(nz(.25), 60, 210) * .14, .01, .03), w('N23', 2), 0, .05); swell(L('N24') + .02, .7, .2); sub(L('N24') + .02, .5); heart(L('N24'), L('N25') - .35, .2, 104)
breath(L('N25') - .2, .6, .1, -.2); creak(w('N25', 1) - .1, .9, .16, 24, 44); sub(w('N25', 1), .55); swell(L('N26') - .1, .7, .32)
# ---- out
thud(L('N26') - .05, .22, 88, .2); metal(L('N26'), .05, (520, 1170, 2300), 16); cloth(w('N26', 1), .4, .14); thud(w('N26', 1) + .52, .34, 60); wind(L('N26'), L('N29') - .1, .1); [step(L('N27') + i * .21, .13, (-1) ** i * .15) for i in range(6)]; [breath(L('N27') + .1 + i * .42, .3, .1) for i in range(4)]; siren(L('N27'), L('N28') + 1.4, .045, 800)
[step(L('N28') + .1 + i * .4, .08, .2 - .2 * (i % 3)) for i in range(4)]; metal(L('N28') + .5, .04, (2600, 3900, 5200), 22); sub(w('N28', 9), .4); [creak(L('N29') + .15 + i * .55, .4, .13, 48, 82) for i in range(3)]; breath(w('N29', 10), .7, .08); wind(L('C1') - .15, L('N30') - .1, .09); sub(w('C1', 4) + .3, .5)
# ---- the second bed
wind(L('N30') - .1, L('N32') - .1, .04); creak(w('N30', 3), .7, .1, 26, 46, .2); sub(w('N30', 4), .4); breath(L('N31') + .5, 1.0, .05, .3); swell(L('N32') - .12, .9, .22); tick(L('N32'), w('N32', 6) - .05, .04)
creak(w('N32', 6) - .45, .62, .34, 34, 78, .1); heart(w('N32', 7), w('N32', 11), .2, 80); metal(w('N32', 10) + .33, .07, (640, 1310, 2480), 14); breath(w('N32', 11) - .1, .4, .1); swell(END - .02, 1.0, .5); sub(w('N32', 12), .5)

# ---- voices: each mastered, then placed (close / in the room above / behind the door)
ir = lambda d, k, hi: filt(nz(d, 2) * np.exp(-T(d) * k)[:, None], 180, hi)
def room(x, h, g): n = len(x) + len(h); y = np.fft.irfft(np.fft.rfft(x, n, axis=0) * np.fft.rfft(h / np.sqrt((h ** 2).sum()) * 1.4, n, axis=0), n, axis=0)[:N]; return y * g
def master(k): save(vo[k], f'build/ho01.{k}.0.wav'); subprocess.run([sys.executable, 'tools/voice_master.py', f'build/ho01.{k}.0.wav', f'build/ho01.{k}.wav'], check=True); a = raw(f'build/ho01.{k}.wav')[:N]; return np.pad(a, ((0, N - len(a)), (0, 0)))
nar, man, cop = master('nar_a'), master('man'), master('cop'); small, big = ir(.5, 11, 3600), ir(1.6, 3.4, 2800)
split = int((L('M2') - .4) * SR); up, dr = man.copy(), man.copy(); up[split:] = 0; dr[:split] = 0
voice = nar + room(nar, small, .11) + up * 1.05 + room(up, big, .42) + filt(dr, 90, 1500) * 1.05 + room(dr, small, .22) + cop * .92 + room(cop, small, .1)
q = np.arange(N) / SR; air = norm(filt(nz(END, 2)[:N], 40, 380)); air = np.pad(air, ((0, N - len(air)), (0, 0))) * (.7 + .3 * np.sin(q * .5))[:, None] * .03
effects = fx + room(wet, big, .5); talk = np.convolve(np.abs(voice[:, 0]) > .02, np.ones(4410) / 4410, 'same'); effects *= (1 - .45 * np.clip(talk * 2, 0, 1))[:, None]; FX = .85
save(effects * FX + air, 'build/ho01.fx.wav'); save(voice, 'build/ho01.vo.wav'); save(np.tanh(voice * 1.02 + effects * FX + air), 'build/ho01.pre.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/ho01.pre.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'build/ho01.mix.wav'], check=True); print('mix', round(END, 2), 's; effects peak', round(np.abs(effects).max(), 2))
