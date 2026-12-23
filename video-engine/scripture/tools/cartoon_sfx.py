"""Old-cartoon sound effects (recorded CC0 files from audio/sfx4, synthesized fallbacks, no credits): slide-whistle zips, boings, bonks, pops, harp glissandos, rubber-band
twangs, a balloon deflating, an awooga horn, whooshes, creaks, squeaks, zaps. Laid over an episode's mix from each shot's
'sfx' list ([t, name, gain_dB], t in seconds into the shot; tools/timeline.py resolves "@N05.2" tokens).
Usage: python3 tools/cartoon_sfx.py build/X.timed.json build/X.mix.wav build/X.mixfx.wav"""
import sys, json, math
import numpy as np, soundfile as sf
SR = 44100
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.08):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def sweep(f0, f1, d, shape=1.0, wave='sine', vib=0.0, vr=6.0):
    t = t_(d); u = (t / d) ** shape; f = f0 * (f1 / f0) ** u * (1 + vib * np.sin(2 * math.pi * vr * t)); ph = 2 * math.pi * np.cumsum(f) / SR
    return np.sin(ph) if wave == 'sine' else (np.sign(np.sin(ph)) * .6 + np.sin(ph) * .4 if wave == 'sq' else 2 * (ph / (2 * math.pi) % 1) - 1)
def lp(x, k=.15):
    y = np.zeros_like(x); a = 0.0
    for i in range(len(x)): a += k * (x[i] - a); y[i] = a
    return y
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def bp_noise(d, f0, f1):
    """Noise swept through a resonant band (a whoosh): FFT-filtered in chunks."""
    x = noise(d); out = np.zeros_like(x); n = 2048
    for s in range(0, len(x), n // 2):
        seg = x[s:s + n]
        if len(seg) < 16: break
        u = s / len(x); fc = f0 * (f1 / f0) ** u; F = np.fft.rfft(seg * np.hanning(len(seg))); fr = np.fft.rfftfreq(len(seg), 1 / SR)
        F *= np.exp(-((fr - fc) / (fc * .35)) ** 2); out[s:s + len(seg)] += np.fft.irfft(F, len(seg))
    return out / (np.abs(out).max() + 1e-9)

def boing(): d = .7; t = t_(d); f = 180 + 260 * np.exp(-6 * t) * (1 + .5 * np.sin(2 * math.pi * 18 * t)); return np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-4 * t)
def bonk():
    d = .5; t = t_(d); x = .9 * np.sin(2 * math.pi * np.cumsum(420 * np.exp(-9 * t) + 140) / SR) * np.exp(-9 * t) + .5 * np.sin(2 * math.pi * 920 * t) * np.exp(-14 * t)
    x[:int(.012 * SR)] += noise(.012) * .9; return x
def pop(): d = .12; t = t_(d); return (np.sin(2 * math.pi * np.cumsum(900 * np.exp(-30 * t) + 300) / SR) * np.exp(-28 * t) + noise(d) * .3 * np.exp(-60 * t))
def harp():
    out = np.zeros(int(1.3 * SR))
    for k, n in enumerate([0, 4, 7, 12, 16, 19, 24, 28, 31, 36]):
        f = 330 * 2 ** (n / 12); t = t_(.9); s = int(k * .07 * SR); v = (np.sin(2 * math.pi * f * t) + .3 * np.sin(4 * math.pi * f * t)) * np.exp(-3.5 * t)
        out[s:s + len(v)] += v[:len(out) - s] * .5
    return out
def twang(): d = .55; t = t_(d); f = 110 * (1 + .25 * np.exp(-8 * t)); return lp(sweep(110, 90, d, wave='saw'), .25) * np.exp(-5 * t) * (1 + .5 * np.sin(2 * math.pi * 7 * t))
def whoosh(): d = .35; return bp_noise(d, 500, 2400) * np.sin(np.linspace(0, math.pi, int(d * SR))) ** 1.5
def deflate():                                       # the balloon let go: a fast warbling whistle sliding down, a raspberry under it
    d = 1.3; t = t_(d); w = sweep(1400, 380, d, .8, vib=.18, vr=11); r = lp(sweep(70, 55, d, wave='sq'), .3) * (1 + .6 * np.sin(2 * math.pi * 31 * t))
    return (.7 * w + .45 * r) * env(len(t), .01, .15)
def blow(): d = .45; t = t_(d); return bp_noise(d, 900, 1600) * .6 * np.sin(np.linspace(0, math.pi, len(t))) + .3 * sweep(300, 520, d) * np.sin(np.linspace(0, math.pi, len(t)))
def awooga():
    d = .9; t = t_(d); f = np.where(t < .45, 220 * (1 + .35 * np.clip(t / .45, 0, 1)), 300 * (1 - .3 * np.clip((t - .45) / .45, 0, 1)))
    x = np.sin(2 * math.pi * np.cumsum(f) / SR); x = np.sign(x) * np.abs(x) ** .4; return lp(x, .3) * env(len(t), .02, .1)
def creak(): d = .6; t = t_(d); return lp(sweep(160, 260, d, wave='saw', vib=.08, vr=24), .2) * .6 * env(len(t), .03, .1)
def squeak(): d = .35; return sweep(1600, 2300, d, vib=.12, vr=19) * env(int(d * SR), .01, .08) * .5
def zap(): d = .3; t = t_(d); return (sweep(2000, 300, d, wave='sq') * .4 + noise(d) * .3) * np.exp(-5 * t)
FX = dict(boing=boing, bonk=bonk, pop=pop, harp=harp, twang=twang, whoosh=whoosh, deflate=deflate, blow=blow, awooga=awooga, creak=creak, squeak=squeak, zap=zap)

# recorded CC0 effects (audio/sfx4, sources in its SOURCES.md) take over from the synthesized ones; any file there can be
# named directly ('slidewhistle_up', 'drum_big', ...). Only the awooga horn is still synthesized (no recording found).
import os
SFXDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'sfx4')
ALIAS = dict(boing='boing_spring', bonk='bonk_1', pop='cartoon_popup', harp='harp_gliss', twang='rubber_wop', whoosh='whoosh_medium',
             deflate='balloon_deflate', blow='balloon_inflate', creak='grow_creak', squeak='squeak_pop', zap='thunder_crack')
def load_fx(name, dur=None):
    p = os.path.join(SFXDIR, ALIAS.get(name, name) + '.wav')
    if not os.path.exists(p): return FX[name]()
    x, r = sf.read(p); x = x.mean(1) if x.ndim == 2 else x
    if r != SR: x = np.interp(np.arange(int(len(x) * SR / r)) * r / SR, np.arange(len(x)), x)
    if dur: n = int(dur * SR); x = x[:n].copy(); f = min(len(x), int(.08 * SR)); x[-f:] *= np.linspace(1, 0, f)
    return x

if __name__ == '__main__':
    T = json.load(open(sys.argv[1])); mix, sr = sf.read(sys.argv[2]); assert sr == SR
    lay = np.zeros(len(mix)); n = 0
    cues = [(sh['t0'] + float(c[0]), *c[1:]) for sh in T['shots'] for c in (sh.get('sfx', []) or [])] + [tuple(c) for c in T.get('sfx_global', [])]
    for c in cues:                       # (time in the episode, name, gain dB[, max duration s])
        t, name, g = c[:3]; x = load_fx(name, c[3] if len(c) > 3 else None); x = x / (np.abs(x).max() + 1e-9) * 10 ** (g / 20) * .5; s = int(float(t) * SR)
        if s < len(lay): lay[s:s + len(x)] += x[:len(lay) - s]; n += 1
    out = mix + (lay[:, None] if mix.ndim == 2 else lay); pk = np.abs(out).max()
    if pk > .98: out *= .98 / pk
    sf.write(sys.argv[3], out, SR); print('laid', n, 'effects')
