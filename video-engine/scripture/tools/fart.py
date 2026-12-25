"""python3 tools/fart.py <outdir> : cartoon farts made from scratch (a flapping buzz through a soft resonance). Writes fart_*.wav, 44.1 kHz mono."""
import sys, wave, numpy as np
from scipy.signal import lfilter, butter
SR = 44100
def fart(dur, f0, f1, wet=.3, flap=.25, seed=1, res=(320, 760, 1500), rumble=0, end=.12, att=.01):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    slow = np.interp(t, np.linspace(0, dur, max(4, int(dur * 14))), r.uniform(-1, 1, max(4, int(dur * 14)))); f = (f0 + (f1 - f0) * u) * (1 + flap * slow)
    ph = np.cumsum(f) / SR; cyc = np.floor(ph).astype(int); jit = r.uniform(.45, 1, cyc.max() + 2)[cyc]; q = ph % 1
    pulse = np.exp(-q * 7) * np.sin(q * 6.283 * 2.2) * jit; noise = r.normal(size=n) * np.exp(-q * 5) * jit * wet; x = pulse + noise
    y = np.zeros(n)
    for k, fr in enumerate(res):
        bw = 130 + 90 * k; R = np.exp(-np.pi * bw / SR); a = [1, -2 * R * np.cos(2 * np.pi * fr / SR), R * R]; z = lfilter([1 - R], a, x); y += z / (np.abs(z).max() + 1e-9) * (1, .7, .35)[k]
    if rumble: b, a = butter(2, [35 / (SR / 2), 140 / (SR / 2)], 'band'); z = lfilter(b, a, r.normal(size=n)); y += rumble * z / np.abs(z).max(); b, a = butter(2, [500 / (SR / 2), 4200 / (SR / 2)], 'band'); z = lfilter(b, a, r.normal(size=n)); y += .45 * rumble * z / np.abs(z).max()
    e = np.minimum(1, t / att) * np.minimum(1, (dur - t) / end); y = np.tanh(1.6 * y / np.abs(y).max()) * e
    return y / np.abs(y).max() * .9
F = dict(fart_squeak=fart(.42, 330, 520, .12, .18, 3, (900, 1700, 2900)), fart_short=fart(.34, 105, 75, .35, .25, 5), fart_wet=fart(.85, 92, 60, .75, .45, 7), fart_long=fart(1.7, 120, 48, .35, .35, 11),
  fart_giant=np.concatenate([fart(1.55, 70, 44, .6, .4, 13, (180, 420, 1100), rumble=1.1, end=.25), fart(.5, 60, 30, .7, .6, 17)* .45]), fart_questions=fart(.6, 130, 260, .2, .12, 19, (420, 900, 1700)))
for k, y in F.items():
    w = wave.open(f'{sys.argv[1]}/{k}.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32000).astype('<i2').tobytes()); w.close(); c = np.abs(np.fft.rfft(y * np.hanning(len(y)))); fr = np.fft.rfftfreq(len(y), 1 / SR); print(k, round(len(y) / SR, 2), 's centre', int((c * fr).sum() / c.sum()), 'Hz')
