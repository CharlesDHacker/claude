"""Procedural background beat in the vibe of the reference creator's One Piece explainers (measured from the
Vegapunk upload: ~108 BPM, A minor, sliding 808 bass walking C -> A -> B -> E every 4 bars (Cmaj7 - Am9 - Bm7b5 - E7),
soft sustained pad under the voice, a bell line around C6-E6, light trap drums with 16th hats and rolls).
Original composition: only the genre traits are shared, not their melody. User notes: no clap/snare; the bed always
sits well under the narrator (mix it with tools/musicbed.py, which measures and enforces the gap).

usage: python3 tools/beatgen.py out.wav [seconds=72] [seed=1] [bpm=0 (mood default)] [mood=chill|emotional|hype|mystery]
Pick the mood that fits the video's story (Kuma backstory = emotional, a fight = hype, a secret/lore reveal = mystery).
Sections: 4-bar intro (pad, keys, bells), main with drums, a 4-bar breakdown every 16 bars, main again; fades out.
"""
import sys, numpy as np, wave

out = sys.argv[1]; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 72; SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 1
MOOD = sys.argv[5] if len(sys.argv) > 5 else 'chill'
# mood presets: tempo, harmony (bass root, pad chord, keys voicing per bar), how busy the drums are, which lead plays
MOODS = {
  'chill':     dict(bpm=108, drums=1.0, lead='bell', bass='808', keysg=1.0, padg=1.0),
  'emotional': dict(bpm=80, drums=.35, lead='piano', bass='sub', keysg=1.4, padg=1.35,
                    prog=[(33, [57, 60, 64, 71]), (29, [57, 60, 64, 65]), (36, [55, 60, 64, 62]), (40, [56, 59, 62, 64])],
                    keys=[[57, 64, 67, 71], [57, 60, 64, 65], [55, 60, 62, 67], [56, 59, 64, 62]]),
  'hype':      dict(bpm=128, drums=1.6, lead='bell', bass='808', keysg=.7, padg=.8,
                    prog=[(33, [57, 60, 64, 69]), (29, [57, 60, 65, 69]), (31, [55, 59, 62, 67]), (40, [56, 59, 62, 64])],
                    keys=[[57, 60, 64, 69], [57, 60, 65, 69], [55, 59, 62, 67], [56, 59, 64, 68]]),
  'mystery':   dict(bpm=96, drums=.6, lead='bell', bass='808', keysg=.8, padg=1.2,
                    prog=[(33, [57, 60, 64, 71]), (34, [58, 62, 65, 69]), (33, [57, 60, 64, 67]), (40, [56, 59, 62, 65])],
                    keys=[[57, 60, 64, 71], [58, 62, 65, 69], [57, 60, 64, 67], [56, 59, 62, 65]])}
MD = MOODS[MOOD]
BPM = float(sys.argv[4]) if len(sys.argv) > 4 and float(sys.argv[4]) > 0 else MD['bpm']
SR = 44100; rng = np.random.default_rng(SEED); BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4
N = int(SECS * SR); L = np.zeros(N); R = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def put(sig, t, pan=0.0, g=1.0):
    """sig: mono array or (left, right) pair"""
    i = int(t * SR)
    if i >= N: return
    if isinstance(sig, tuple): l, r = sig
    else: l = sig * np.sqrt(.5 * (1 - pan)); r = sig * np.sqrt(.5 * (1 + pan))
    l = l[:N - i] * g; r = r[:N - i] * g; L[i:i + len(l)] += l; R[i:i + len(r)] += r

def lp(x, fc):  # one-pole low-pass, fc may be an array (filter sweeps)
    fc = np.broadcast_to(np.asarray(fc, float), x.shape); a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); z = 0.0
    for i in range(len(x)): z = (1 - a[i]) * x[i] + a[i] * z; y[i] = z
    return y

def env(n, a, d, sus=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)); e *= sus + (1 - sus) * np.exp(-np.maximum(0, t - a) / d)
    if rel: e *= np.clip((n / SR - t) / rel, 0, 1)
    return e

# ---- instruments ----
def bass808(m, dur, glide_from=None):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m) * (1 + .6 * np.exp(-t / .01))
    if glide_from is not None: f = f * 2 ** ((glide_from - m) / 12 * np.exp(-t / .08))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .12 * np.sin(2 * ph)
    return np.tanh(1.6 * x) / np.tanh(1.6) * env(n, .004, dur * .8, .0, .06)

def kick():  # soft and round, sits with the 808
    n = int(.3 * SR); t = np.arange(n) / SR; f = 50 + 110 * np.exp(-t / .025)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .1)

def hat(open_=False):
    n = int((.2 if open_ else .045) * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n); nz = nz - lp(nz, 7500)
    return nz * np.exp(-t / (.055 if open_ else .011)) * .5

def shaker():
    n = int(.09 * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n); nz = lp(nz - lp(nz, 4000), 9000)
    return nz * np.sin(np.pi * np.minimum(1, t / .09)) ** 2 * .35

def pad(notes, dur, bright=1.0):
    """warm stereo pad: detuned saw stack per side, a slow opening filter, long attack"""
    n = int(dur * SR); t = np.arange(n) / SR; sides = []
    for side in (0, 1):
        x = np.zeros(n)
        for m in notes:
            for d in ((-.11, .05) if side == 0 else (-.05, .11)):
                f = hz(m) * 2 ** (d / 12); x += 2 * ((t * f + rng.random()) % 1) - 1
        cut = (500 + 900 * bright * (1 - np.exp(-t / 1.2))) * (1 + .15 * np.sin(2 * np.pi * .23 * t + side))
        sides.append(lp(lp(x / (2 * len(notes)), cut), cut) * env(n, .9, 99, 1, .7))
    return tuple(sides)

def keys(notes, dur=1.6):
    """electric-piano chord: sine tone + a short bright tine, gentle tremolo"""
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k, m in enumerate(notes):
        f = hz(m); tine = .6 * np.exp(-t / .05) * np.sin(2 * np.pi * f * 7 * t)
        x += np.sin(2 * np.pi * f * t + tine) * np.exp(-t / (.9 - .08 * k))
    x *= 1 + .18 * np.sin(2 * np.pi * 4.2 * t)
    return lp(x / len(notes), 2200) * env(n, .004, 99, 1, .15)

def bell(m, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    mod = 1.6 * np.exp(-t / .2) * np.sin(2 * np.pi * f * 3.5 * t)
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / .6) + .2 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .18)
    return x * env(n, .003, 99, 1, .12)

# ---- harmony: Cmaj7 | Am9 | Bm7b5 | E7, one chord per bar ----
PROG = [(36, [60, 64, 67, 71]), (33, [57, 60, 64, 71]), (35, [57, 62, 65, 69]), (40, [56, 59, 62, 64])]
KEYS = [[52, 59, 64, 67], [52, 57, 60, 64], [53, 57, 62, 64], [52, 56, 59, 62]]
# an 8-bar theme: phrase A (4 bars) and answer B (4 bars); (16th step, midi), played an octave up on bells
THEME = [[[(0, 76), (4, 74), (6, 76), (8, 79)], [(0, 76), (4, 72), (8, 71), (10, 72)], [(0, 74), (4, 72), (6, 69), (8, 71)], [(0, 68), (4, 71), (8, 74), (12, 76)]],
         [[(0, 79), (4, 76), (8, 74), (12, 76)], [(0, 72), (6, 76), (8, 74), (12, 72)], [(0, 77), (4, 74), (8, 72), (10, 71)], [(0, 71), (6, 68), (8, 64)]]]
KEYHITS = [[0, 6, 12], [0, 6, 10], [0, 6, 12], [0, 4, 10, 14]]

if 'prog' in MD: PROG, KEYS = MD['prog'], MD['keys']
def gen_theme(seed):  # chord-tone melody for the non-chill moods: rhythm cells + mostly stepwise motion between chord tones
    r = np.random.default_rng(seed); cells = [[0, 4, 8], [0, 6, 8, 12], [0, 3, 6, 10], [0, 8], [0, 4, 6, 12]]; out = []; last = 76
    for root, ch in PROG:
        tones = sorted({m + 12 * k for m in ch for k in (0, 1) if 69 <= m + 12 * k <= 83}) or [76]; bar = []
        for st in cells[r.integers(len(cells))]:
            near = sorted(tones, key=lambda m: abs(m - last) + r.random() * 3); last = near[0] if r.random() < .75 else near[min(1, len(near) - 1)]; bar.append((st, last))
        out.append(bar)
    return out
if MOOD != 'chill': THEME = [gen_theme(SEED), gen_theme(SEED + 7)]
def piano(m, dur=2.2):  # felt-piano lead: a few decaying partials, soft hammer
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m); x = np.zeros(n)
    for k, a in enumerate([1, .45, .22, .1]): x += a * np.sin(2 * np.pi * f * (k + 1) * (1 + .0004 * k * k) * t) * np.exp(-t / (1.1 / (1 + k * .7)))
    return lp(x, 3000) * env(n, .006, 99, 1, .2)
def sub(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * hz(m) * t) * env(n, .08, 99, 1, .3)
DR = MD['drums']
bars = int(np.ceil(SECS / BAR)); last_root = None
for b in range(bars):
    t0 = b * BAR; root, ch = PROG[b % 4]; cyc = b // 4
    intro = b < 4; breakdown = (b % 16) >= 12 and b > 4; drums = not intro and not breakdown
    put(pad(ch, BAR + 1.2, .7 if not drums else 1), t0, g=.2 * MD['padg'])
    for st in KEYHITS[b % 4]: put(keys(KEYS[b % 4], 1.4), t0 + st * S16, -.15, (.09 if drums else .11) * MD['keysg'])
    if not intro and MD['bass'] == 'sub': put(sub(root + 12, BAR + .2), t0, 0, .22)
    elif not intro:
        put(bass808(root, BEAT * 2.4, glide_from=last_root), t0, 0, .3)
        put(bass808(root, BEAT * .9), t0 + 2.5 * BEAT, 0, .21)
        if b % 2 == 1: put(bass808(root + 12, BEAT * .5, glide_from=root), t0 + 3.5 * BEAT, 0, .16)
    last_root = root
    if not intro or b >= 2:   # the theme enters halfway through the intro
        for st, m in THEME[cyc % 2][b % 4]: put(piano(m, 2.4) if MD['lead'] == 'piano' else bell(m + 12, 1.8), t0 + st * S16, .25 if st % 8 else -.2, .16 if MD['lead'] == 'piano' else .1)
    if drums and DR < .5:   # sparse: a soft kick on 1 and quiet off-beat hats
        put(kick(), t0, 0, .35)
        for st in (4, 12): put(hat(), t0 + st * S16, .3, .07)
    elif drums:
        for st in ((0, 6, 10) if DR > 1.2 else (0, 10)): put(kick(), t0 + st * S16, 0, .5)
        if b % 4 == 3: put(kick(), t0 + 14 * S16, 0, .35)
        roll = b % 4 == 3
        for st in range(16):
            if st % 2 == 0 or DR > 1.2: put(hat(), t0 + st * S16, .3, (.17 if st % 4 == 0 else .11) * (.8 if DR < 1 else 1))
            elif roll and st >= 12: put(hat(), t0 + st * S16, .3, .09)
            if st % 4 == 2: put(shaker(), t0 + st * S16, -.35, .1)
        if roll:
            for k in range(4): put(hat(), t0 + (13 + k * .5) * S16, .3, .07)
        if b % 2 == 0: put(hat(True), t0 + 14 * S16, -.3, .08)

def verb(x, secs=2.6, mix=.25):
    n = int(secs * SR); ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR / (secs / 5)); ir = lp(ir, 4500); ir /= np.sqrt(np.sum(ir ** 2))
    k = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, k) * np.fft.rfft(ir, k), k)[:len(x)]
    return x + mix * y
L, R = verb(L), verb(R)
L, R = L - lp(L, 28), R - lp(R, 28)   # clear sub rumble below the 808
fade = np.ones(N); fi = int(2 * SR); fade[:int(.05 * SR)] = np.linspace(0, 1, int(.05 * SR)); fade[-fi:] = np.linspace(1, 0, fi)
st = np.stack([L, R], 1) * fade[:, None]; st = np.tanh(1.2 * st / np.max(np.abs(st))); st /= np.max(np.abs(st)) * 1.12
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print(f'{out}: {SECS:.0f}s, {BPM:.0f} BPM, mood {MOOD}, seed {SEED}')
