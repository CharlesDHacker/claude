"""Procedural background beat in the vibe of the reference creator's One Piece explainers (measured from the
Vegapunk upload: ~108 BPM, A minor, sliding 808 bass walking C -> A -> B -> E every 4 bars (Cmaj7 - Am9 - Bm7b5 - E7),
soft sustained pad under the voice, a sparse bell/pluck line around C6-E6, light trap drums with 16th hats and rolls).
Original composition: only the genre traits are shared, not their melody.

usage: python3 tools/beatgen.py out.wav [seconds=72] [seed=1] [bpm=108]
Sections: 4-bar intro (pad + bells), main loop with drums, a 4-bar breakdown every 16 bars, main again; ends on a tail.
"""
import sys, numpy as np, wave

out = sys.argv[1]; SECS = float(sys.argv[2]) if len(sys.argv) > 2 else 72; SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 1
BPM = float(sys.argv[4]) if len(sys.argv) > 4 else 108
SR = 44100; rng = np.random.default_rng(SEED); BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4
N = int(SECS * SR); L = np.zeros(N); R = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def put(sig, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N: return
    s = sig[:N - i] * g; L[i:i + len(s)] += s * np.sqrt(.5 * (1 - pan)); R[i:i + len(s)] += s * np.sqrt(.5 * (1 + pan))

def onepole(x, fc):  # simple low-pass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); z = 0.0
    for i in range(len(x)): z = (1 - a) * x[i] + a * z; y[i] = z
    return y

def env(n, a, d, sus=0.0, rel=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)); e *= sus + (1 - sus) * np.exp(-np.maximum(0, t - a) / d)
    if rel: e *= np.clip((n / SR - t) / rel, 0, 1)
    return e

# ---- instruments ----
def bass808(m, dur, glide_from=None):
    n = int(dur * SR); t = np.arange(n) / SR; f1 = hz(m)
    f = f1 * (1 + 1.2 * np.exp(-t / .012))  # punchy pitch drop at the attack
    if glide_from is not None: f = f * 2 ** ((glide_from - m) / 12 * np.exp(-t / .07))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .18 * np.sin(2 * ph)
    x = np.tanh(2.2 * x) / np.tanh(2.2); return x * env(n, .003, dur * .9, .0, .05)

def kick():
    n = int(.35 * SR); t = np.arange(n) / SR; f = 48 + 140 * np.exp(-t / .03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .12); x[:200] += rng.normal(0, .3, 200) * np.linspace(1, 0, 200); return x

def clap():
    n = int(.3 * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n)
    nz = nz - onepole(nz, 900); nz = onepole(nz, 6000)
    e = np.zeros(n)
    for k, o in enumerate([0, .011, .022]): e += (t >= o) * np.exp(-np.maximum(0, t - o) / (.012 if k < 2 else .11))
    return nz * e * .9

def hat(open_=False):
    n = int((.22 if open_ else .05) * SR); t = np.arange(n) / SR; nz = rng.normal(0, 1, n); nz = nz - onepole(nz, 7000)
    return nz * np.exp(-t / (.06 if open_ else .012)) * .5

def pad(notes, dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notes:
        for d in (-.09, 0, .09):  # detuned saw stack
            f = hz(m) * 2 ** (d / 12); x += (2 * ((t * f + rng.random()) % 1) - 1)
    x = onepole(onepole(x / (3 * len(notes)), 1400), 1400)
    return x * env(n, .6, 99, 1, .5)

def bell(m, dur=1.4):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    mod = 2.2 * np.exp(-t / .25) * np.sin(2 * np.pi * f * 3.5 * t)  # FM: glassy attack mellowing out
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / .55) + .25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .2)
    return x * env(n, .002, 99, 1, .1)

def pluck(m, dur=.5):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m); x = 2 * ((t * f) % 1) - 1
    x = onepole(x, 2600) * np.exp(-t / .16); return x

# ---- harmony: Cmaj7 | Am9 | Bm7b5 | E7(b9), one chord per bar ----
PROG = [(36, [60, 64, 67, 71]), (33, [57, 60, 64, 71]), (35, [57, 62, 65, 69]), (40, [56, 59, 62, 65])]
# bell motifs (MIDI, 16th-step, length in 16ths) per chord; two variants alternate
MOT = [[[(76, 0), (74, 3), (72, 6), (71, 10)], [(79, 0), (76, 4), (74, 8)]],
       [[(72, 0), (76, 2), (74, 6), (72, 9), (69, 12)], [(76, 0), (72, 4), (71, 7)]],
       [[(74, 0), (72, 3), (69, 6), (71, 10)], [(77, 0), (74, 4), (72, 8), (71, 12)]],
       [[(71, 0), (68, 4), (71, 8), (74, 11)], [(76, 0), (74, 2), (71, 6), (68, 10)]]]

bars = int(np.ceil(SECS / BAR)); last_root = None
for b in range(bars):
    t0 = b * BAR; root, ch = PROG[b % 4]; cyc = b // 4
    intro = b < 4; breakdown = (b % 16) >= 12 and b > 4; drums = not intro and not breakdown
    put(pad(ch, BAR + .5), t0, 0, .22 if drums else .3)
    # 808: downbeat, a pickup on the "and" of 3, a slide into the next chord's root at the end of the bar
    if not intro:
        put(bass808(root, BEAT * 2.4, glide_from=last_root), t0, 0, .55)
        put(bass808(root, BEAT * .9), t0 + 2.5 * BEAT, 0, .42)
        if b % 2 == 1: put(bass808(root + 12, BEAT * .5, glide_from=root), t0 + 3.5 * BEAT, 0, .32)
    last_root = root
    # bells (sparser under the intro and breakdown) + a soft pluck echo of the chord
    mot = MOT[b % 4][cyc % 2]
    for m, st in mot: put(bell(m), t0 + st * S16, .25 * (1 if st % 2 else -1), .13 if drums else .17)
    for k, m in enumerate(ch[1:]): put(pluck(m + 12), t0 + (6 + 4 * k) * S16, -.4 + .4 * k, .06)
    if drums:
        for st in (0, 10): put(kick(), t0 + st * S16, 0, .6)
        if b % 4 == 3: put(kick(), t0 + 14 * S16, 0, .45)
        for st in (4, 12): put(clap(), t0 + st * S16, .05, .42)
        roll = b % 4 == 3
        for st in range(16):
            if st % 2 == 0 or (roll and st >= 12): put(hat(), t0 + st * S16, .3, .22 if st % 4 == 0 else .15)
        if roll:
            for k in range(4): put(hat(), t0 + (13 + k * .5) * S16, .3, .1)  # 32nd roll into the next bar
        if b % 2 == 0: put(hat(True), t0 + 14 * S16, -.3, .12)

# light sidechain duck of the whole bed on kicks, a reverb (decaying-noise IR), master glue and fade
def verb(x, secs=2.2, mix=.22):
    n = int(secs * SR); ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR / (secs / 5)); ir = onepole(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    k = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, k) * np.fft.rfft(ir, k), k)[:len(x)]
    return x + mix * y
L, R = verb(L), verb(R)
fade = np.ones(N); fi = int(1.5 * SR); fade[:int(.05 * SR)] = np.linspace(0, 1, int(.05 * SR)); fade[-fi:] = np.linspace(1, 0, fi)
st = np.stack([L, R], 1) * fade[:, None]; st = np.tanh(1.4 * st / np.max(np.abs(st))) ; st /= np.max(np.abs(st)) * 1.12
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print(f'{out}: {SECS:.0f}s, {BPM:.0f} BPM, A minor, Cmaj7-Am9-Bm7b5-E7, seed {SEED}')
