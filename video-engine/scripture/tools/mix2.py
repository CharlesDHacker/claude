"""Continuous score + ambience + story SFX + voice for a timed episode. Nothing ever drops to silence.
Usage: python3 mix2.py build/X.timed.json build/X.voice.wav build/X.mix.wav
Shot keys used: "music" (warm|legend|dread|battle|hope|glory, carried forward), "sfx" [[name, t]], "amb" (fire), "tr" (whip -> big whoosh),
scene (elah -> brook + birds; stage -> wind). Everything sits on one 92 bpm grid so moods change without the beat stumbling."""
import sys, json, subprocess, numpy as np
from scipy.signal import lfilter
ep = json.load(open(sys.argv[1])); voice_p, out_p = sys.argv[2], sys.argv[3]
SR = 44100; TAU = 2 * np.pi; R = np.random.default_rng(11); total = ep["total"]; N = int((total + 2) * SR)
BPM = 92; BEAT = 60 / BPM
def tt(d): return np.arange(int(d * SR)) / SR
def noise(n): return R.standard_normal(n)
def lp(x, fc): a = np.exp(-TAU * fc / SR); return lfilter([1 - a], [1, -a], lfilter([1 - a], [1, -a], x))
def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi): return hp(lp(x, hi), lo)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def place(buf, at, sig, g=1.0):
    a = int(at * SR)
    if a < 0: sig = sig[-a:]; a = 0
    n = min(len(sig), len(buf) - a)
    if n > 0: buf[a:a + n] += sig[:n] * g
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<i2").astype(np.float64) / 32768
# ---------------- instruments ----------------
_pl = {}
def pluck(m, d=1.8, damp=.996):
    key = (m, d, damp)
    if key not in _pl:
        n = int(d * SR); p = max(2, int(SR / mtof(m))); buf = R.uniform(-1, 1, p); out = np.zeros(n); k = 0
        for i in range(n): out[i] = buf[k]; nk = (k + 1) % p; buf[k] = .5 * (buf[k] + buf[nk]) * damp; k = nk
        _pl[key] = lp(out, 3500) * np.exp(-tt(d) * 1.6)
    return _pl[key]
def taiko(big=1.0):
    t = tt(1.2); f = 46 + 70 * np.exp(-t * 18)
    return norm(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 3.2) + lp(noise(len(t)), 900) * np.exp(-t * 30) * .5) * big
def tom(f0=110):
    t = tt(.5); f = f0 + 60 * np.exp(-t * 25); return norm(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 9) + bp(noise(len(t)), 200, 2000) * np.exp(-t * 40) * .3)
def tak():
    t = tt(.12); return norm(bp(noise(len(t)), 1500, 6000) * np.exp(-t * 70) + np.sin(TAU * 900 * t) * np.exp(-t * 60) * .5)
def shaker():
    t = tt(.09); return norm(hp(noise(len(t)), 5000) * np.sin(np.pi * t / .09) ** 2)
def frame_drum(low=True):
    t = tt(.6); f = (75 if low else 190) + 50 * np.exp(-t * 30)
    return norm(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * (8 if low else 18)) + bp(noise(len(t)), 300, 3000) * np.exp(-t * 50) * (.25 if low else .6))
def saw(f, t): ph = (f * t) % 1; return 2 * ph - 1
def brass(m, d):
    t = tt(d); f = mtof(m); s = saw(f, t) + saw(f * 1.004, t) + .5 * saw(f / 2, t)
    env = np.minimum(t / .06, 1) * np.exp(-t * .8) * np.clip((d - t) / .08, 0, 1)
    out = np.zeros(len(t)); cut = 400 + 2600 * np.exp(-t * 4)
    # crude moving cutoff: blend two filtered copies
    a, b = lp(s, 500), lp(s, 2600); w = (cut - 400) / 2600; out = a * (1 - w) + b * w
    return out * env
def pad(notes, d, bright=900):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        f = mtof(m)
        for det in (-.12, .12): s += saw(f * (1 + det / 100), t + R.uniform(0, 1)) * .5 + np.sin(TAU * f * t)
    return lp(s, bright) / len(notes)
def choir(notes, d):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        f = mtof(m); ph = TAU * np.cumsum(f * (1 + .006 * np.sin(TAU * 5.1 * t + R.uniform(0, 6)))) / SR
        s += sum(np.sin(k * ph) / k for k in range(1, 12))
    return norm(bp(s, 300, 1300) + .5 * bp(s, 2100, 3200))
def drone(m, d): t = tt(d); f = mtof(m); return lp(saw(f, t) + saw(f * 1.003, t) + .7 * np.sin(TAU * f / 2 * t), 300)
# ---------------- moods ----------------
HIJAZ = [62, 63, 66, 67, 69, 70, 72, 74]
MOODS = {
    "warm":   dict(pad=[50, 57, 62, 66, 69], bright=1100, arp=[62, 66, 69, 74, 69, 66], arpEvery=.5, drum="frame", shaker=True, bass=38, lvl=1.0),
    "legend": dict(pad=[50, 57, 62], bright=800, arp=[62, 63, 66, 67, 69, 67, 66, 63], arpEvery=.5, drum="frame", shaker=True, bass=38, drone=38, lvl=1.0),
    "dread":  dict(pad=[38, 45, 51, 56], bright=420, arp=[50, 51, 50, 51], arpEvery=.25, drum="taiko2", shaker=False, bass=26, drone=26, lvl=1.05),
    "battle": dict(pad=[38, 45, 50, 57], bright=900, arp=[50, 50, 57, 50, 51, 50, 57, 55], arpEvery=.25, drum="battle", shaker=True, bass=26, brass=[50, 50, 53, 55], lvl=1.15),
    "hope":   dict(pad=[50, 57, 62, 66, 69, 74], bright=1300, arp=[74, 69, 66, 62], arpEvery=1.0, drum="soft", shaker=False, bass=38, choir=[62, 66, 69], lvl=.9),
    "glory":  dict(pad=[50, 57, 62, 66, 69, 74, 78], bright=2200, arp=[74, 78, 81, 86], arpEvery=.5, drum="glory", shaker=True, bass=26, brass=[62, 66, 69, 74], choir=[62, 66, 69, 74], lvl=1.2),
}
MOODS["sorrow"] = dict(pad=[45, 52, 57, 60, 64], bright=650, arp=[69, 64, 60, 64], arpEvery=1.0, drum=None, shaker=False, bass=33, drone=33, lvl=.8)   # minor, no drums
MOODS["hush"] = dict(pad=[45, 52], bright=320, arp=[57], arpEvery=2.0, drum=None, shaker=False, drone=33, lvl=.4)   # held breath before a hit
MOODS["koto"] = dict(pad=[50, 57, 62, 69], bright=1000, arp=[62, 63, 67, 69, 70, 69, 67, 63], arpEvery=.5, drum="soft", shaker=False, bass=38, drone=38, lvl=1.0)     # miyako-bushi
MOODS["kotodread"] = dict(pad=[38, 45, 51, 56], bright=420, arp=[62, 63, 62, 58], arpEvery=.25, drum="taiko2", shaker=False, bass=26, drone=26, lvl=1.05)
MOODS["taiko"] = dict(pad=[38, 45, 50, 57], bright=900, arp=[62, 63, 67, 69, 70, 74, 70, 67], arpEvery=.25, drum="battle", shaker=False, bass=26, lvl=1.15)
MOODS["kotohope"] = dict(pad=[50, 57, 62, 66, 69, 74], bright=1300, arp=[74, 69, 67, 64, 62, 64, 67, 69], arpEvery=.5, drum="soft", shaker=False, bass=38, choir=[62, 66, 69], lvl=.95)   # yo scale
MOODS["kotoglory"] = dict(pad=[50, 57, 62, 66, 69, 74, 78], bright=2000, arp=[74, 76, 79, 81, 86, 81, 79, 76], arpEvery=.5, drum="glory", shaker=False, bass=26, choir=[62, 66, 69, 74], lvl=1.15)
ALIAS = {"story": "legend", "tense": "dread", "wonder": "hope"}
for _s in ep["shots"]:
    if "music" in _s: _s["music"] = ALIAS.get(_s["music"], _s["music"])
shots = ep["shots"]; segs = []; mood = None
for s in shots:
    m = s.get("music", mood or "warm")
    if m != mood: segs.append([m, s["t0"]]); mood = m
for i, sg in enumerate(segs): sg.append(segs[i + 1][1] if i + 1 < len(segs) else total + 1)
music = np.zeros(N)
for mood, a, b in segs:
    M = MOODS[mood]; d = b - a + .8; buf = np.zeros(int((d + 2) * SR)); base = a - .3
    buf[:int(d * SR)] += pad(M["pad"], d, M["bright"]) * .55
    if "drone" in M: buf[:int(d * SR)] += drone(M["drone"], d) * .35
    if "choir" in M: buf[:int(d * SR)] += choir(M["choir"], d) * .12
    k0 = int(np.ceil(base / (BEAT / 4))); k1 = int(b / (BEAT / 4))
    for k in range(k0, k1 + 1):  # 16th-note grid, global so it never stumbles between moods
        T = k * BEAT / 4; rel = T - base; q = k % 16  # q: 16th within the bar
        if rel < 0: continue
        if q % int(M["arpEvery"] / .25) == 0 if M["arpEvery"] >= .25 else True:
            idx = (k // max(1, int(M["arpEvery"] / .25))) % len(M["arp"]); place(buf, rel, pluck(M["arp"][idx]), .22 if q % 4 else .3)
        if q == 0 and "bass" in M: place(buf, rel, pluck(M["bass"], 2.4, .998), .7); place(buf, rel, lp(saw(mtof(M["bass"]), tt(BEAT * 3.5)), 200) * np.exp(-tt(BEAT * 3.5) * .8), .28)
        dr = M["drum"]
        if dr == "frame":
            if q in (0, 10): place(buf, rel, frame_drum(True), .5)
            if q in (4, 12): place(buf, rel, frame_drum(False), .35)
            if q in (7, 14): place(buf, rel, frame_drum(False), .2)
        elif dr == "soft":
            if q in (0, 8): place(buf, rel, frame_drum(True), .3)
        elif dr == "taiko2":
            if q in (0, 8): place(buf, rel, taiko(), .7)
            if q % 2 == 1: place(buf, rel, tak(), .06)
        elif dr == "battle":
            if q in (0, 3, 6, 8, 11): place(buf, rel, taiko(), .75 if q in (0, 8) else .45)
            if q in (4, 12): place(buf, rel, tom(150), .45)
            if q in (14, 15): place(buf, rel, tom(110), .35)
            if q % 2 == 0: place(buf, rel, tak(), .12)
        elif dr == "glory":
            if q in (0, 8): place(buf, rel, taiko(), .8)
            if q in (6, 14): place(buf, rel, tom(120), .4)
        if M.get("shaker") and q % 2 == 0: place(buf, rel, shaker(), .08 if q % 4 else .12)
        if "brass" in M and q % 8 == 0: place(buf, rel, brass(M["brass"][(k // 8) % len(M["brass"])], BEAT * 1.9), .22)
    env = np.ones(len(buf)); fi, fo = int(.35 * SR), int(.6 * SR); env[:fi] = np.linspace(0, 1, fi); e1 = int(d * SR); env[e1 - fo:e1] = np.linspace(1, 0, fo); env[e1:] = 0
    place(music, base, buf * env * M["lvl"])
# ---------------- ambience: never silent ----------------
amb = np.zeros(N)
for s in shots:
    a, b = s["t0"], s["t1"]; d = b - a + .6; t = tt(d); env = np.minimum(t / .3, 1) * np.clip((d - t) / .3, 0, 1)
    if s["scene"] == "elah":
        w = bp(noise(len(t)), 600, 4000) * (0.6 + .4 * np.abs(np.sin(TAU * 1.3 * t) * np.sin(TAU * .37 * t)))
        place(amb, a - .3, w * env * .25)
        for _ in range(int(d * .8)):
            at = R.uniform(0, d - .4); tc = tt(.12); f0 = R.uniform(2800, 4200); place(amb, a + at, np.sin(TAU * np.cumsum(f0 + 900 * np.sin(TAU * 18 * tc)) / SR) * np.exp(-tc * 25), .08)
    else:
        wnd = lp(noise(len(t)), 350) * (.6 + .4 * np.sin(TAU * .15 * t + a)); place(amb, a - .3, wnd * env * .5)
    if s.get("amb") == "storm":
        st = lp(noise(len(t)), 900) * (.7 + .3 * np.sin(TAU * .3 * t)) + hp(noise(len(t)), 4000) * .25
        place(amb, a - .3, st * env * 1.4)
    if s.get("amb") == "belly":
        place(amb, a - .3, lp(noise(len(t)), 120) * (1 + .5 * np.sin(TAU * 1.1 * t)) * env * 1.2)
    if s["scene"] == "beach":
        surf = lp(noise(len(t)), 1200) * (0.4 + .6 * np.clip(np.sin(TAU * .14 * t + a), 0, 1) ** 2); place(amb, a - .3, surf * env * .8)
    if s.get("amb") == "fire":
        c = np.zeros(len(t))
        for _ in range(int(d * 18)): k = int(R.uniform(0, len(t) - 600)); c[k:k + 400] += bp(noise(400), 1200, 6000) * np.exp(-np.arange(400) / 50) * R.uniform(.2, 1)
        place(amb, a - .3, (c + lp(noise(len(t)), 200) * .4) * env * .5)
# ---------------- sfx ----------------

# future sight: a reversed shimmer swelling into a glassy ping over a low thrum (plays as the frame drains to gray)
def foresight(d=1.3):
    t = tt(d); sw = bp(noise(len(t)), 2500, 9000) * (t / d) ** 3 * (t < d * .55); sw = sw / (np.abs(sw).max() + 1e-9)
    p0 = int(d * .55 * SR); ping = np.zeros(len(t)); tp = t[p0:] - t[p0]; ping[p0:] = sum(np.sin(TAU * f * tp) * np.exp(-tp * k) for f, k in [(1760, 3.5), (2637, 5), (3520, 7)]) * .5
    thr = np.sin(TAU * 55 * t) * np.sin(np.pi * t / d) * .5; return norm(sw * .8 + ping + thr)
# rubber stretch: a falling twang (Luffy's arm firing out)
def rubber(): t = tt(.45); f = 520 * np.exp(-t * 4) + 90; return norm(np.sin(TAU * np.cumsum(f) / SR) * (1 + .6 * np.sin(TAU * 28 * t)) * np.exp(-t * 6) + bp(noise(len(t)), 800, 4000) * np.exp(-t * 30) * .3)
# a heavy body punch: low thump + slap
def punch(): t = tt(.45); return norm(np.sin(TAU * np.cumsum(70 + 160 * np.exp(-t * 30)) / SR) * np.exp(-t * 14) * 1.4 + bp(noise(len(t)), 1200, 7000) * np.exp(-t * 45))
def whoosh(d=.45, big=False):
    t = tt(d); n = bp(noise(len(t)), 300, 6000 if big else 3500); return norm(n * np.sin(np.pi * t / d) ** 3)
def boom(): t = tt(2.6); f = 30 + 45 * np.exp(-t * 5); return norm(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 1.5) + lp(noise(len(t)), 180) * np.exp(-t * 2.5) * .5)
def braam():
    t = tt(2.2); s = sum(lp(saw(mtof(m), t), 700) for m in (26, 33, 38)); return norm(s * np.minimum(t / .04, 1) * np.exp(-t * 1.1))
def crack(): t = tt(.35); return norm(bp(noise(len(t)), 800, 8000) * np.exp(-t * 35) + np.sin(TAU * np.cumsum(180 + 400 * np.exp(-t * 40)) / SR) * np.exp(-t * 18))
def hit(): t = tt(.5); return norm(bp(noise(len(t)), 500, 5000) * np.exp(-t * 40) + np.sin(TAU * np.cumsum(90 + 90 * np.exp(-t * 40)) / SR) * np.exp(-t * 12) * 1.3)
def clash():
    t = tt(1.4); s = sum(np.sin(TAU * f * t + R.uniform(0, 6)) * np.exp(-t * (3 + i * 1.5)) for i, f in enumerate([1820, 2730, 3910, 5230, 6480]))
    return norm(s + bp(noise(len(t)), 2000, 9000) * np.exp(-t * 25) * 2)
def crowd(d=2.6):
    t = tt(d); s = np.zeros(len(t))
    for _ in range(12): f = R.uniform(140, 320); s += bp(saw(f * (1 + .02 * np.sin(TAU * R.uniform(3, 6) * t)), t), 400, 2200) * R.uniform(.5, 1)
    s += bp(noise(len(t)), 300, 2500) * 1.5
    return norm(s * np.minimum(t / .5, 1) * np.clip((d - t) / 1.2, 0, 1))
def horn(d=1.8):
    t = tt(d); f = mtof(57) * (1 + .5 * np.minimum(t / .25, 1) - .5) + 0; f = mtof(57) * 2 ** (np.minimum(t / .3, 1) * 5 / 12)
    ph = TAU * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k ** .8 for k in range(1, 14)); s = bp(s, 200, 3000)
    return norm(s * np.minimum(t / .08, 1) * np.clip((d - t) / .4, 0, 1))
def roar(d=1.8):
    t = tt(d); f = 70 + 30 * np.sin(np.pi * t / d); ph = TAU * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 20)) + bp(noise(len(t)), 200, 1500) * 1.2
    s = bp(s, 150, 1400) * (1 + .4 * np.sin(TAU * 23 * t)); return norm(s * np.minimum(t / .15, 1) * np.clip((d - t) / .6, 0, 1))
def stomp(): t = tt(1.0); return norm(np.sin(TAU * np.cumsum(38 + 50 * np.exp(-t * 20)) / SR) * np.exp(-t * 5) + lp(noise(len(t)), 300) * np.exp(-t * 9) * .7)
def heartbeat():
    out = np.zeros(int(.9 * SR)); t = tt(.25)
    for at, g in ((0, 1), (.28, .7)): place(out, at, np.sin(TAU * np.cumsum(50 + 30 * np.exp(-t * 30)) / SR) * np.exp(-t * 18), g)
    return norm(out)
def riser(d=1.4): t = tt(d); s = bp(noise(len(t)), 800, 8000) * (t / d) ** 2 + np.sin(TAU * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2 * .4; return norm(s)
def thunder(d=3.0): t = tt(d); s = lp(noise(len(t)), 600) * (np.exp(-t * 1.5) + .5 * np.exp(-((t - .4) / .3) ** 2)); s += bp(noise(len(t)), 1000, 6000) * np.exp(-t * 20) * .4; return norm(s)
def clank(): t = tt(.8); return norm(sum(np.sin(TAU * f * t) * np.exp(-t * 6) for f in (620, 1480, 2210)) + bp(noise(len(t)), 1000, 5000) * np.exp(-t * 40))
def tickn(n=6, d=2.0):
    out = np.zeros(int((d + .4) * SR)); t = tt(.3)
    for i in range(n): place(out, i * d / n, (np.sin(TAU * mtof(74 + [0, 2, 4, 7, 9, 12][i % 6]) * t) * np.exp(-t * 14)), 1)
    return norm(out)
def sparkle():
    out = np.zeros(int(2.2 * SR)); t = tt(1.2)
    for i, m in enumerate([86, 90, 93, 98, 102]): place(out, i * .08, np.sin(TAU * mtof(m) * t) * np.exp(-t * 4), 1)
    return norm(out)
def sling(d=2.4):
    t = tt(d); s = bp(noise(len(t)), 400, 3000) * (np.abs(np.sin(TAU * 2.6 * t)) ** 4); return norm(s * np.minimum(t / .3, 1))
def march(d=2.8):
    out = np.zeros(int(d * SR))
    for k in range(int(d / (BEAT / 2))): place(out, k * BEAT / 2, stomp(), .5); place(out, k * BEAT / 2, bp(noise(int(.15 * SR)), 300, 2000) * np.exp(-tt(.15) * 30), .4)
    return norm(out)
def splash(d=1.4): t = tt(d); return norm(bp(noise(len(t)), 300, 7000) * np.exp(-t * 4) * np.minimum(t / .02, 1) + lp(noise(len(t)), 200) * np.exp(-t * 6) * .8)
def gulp(): t = tt(.7); f = 140 * np.exp(-t * 3); return norm(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 4) + lp(noise(len(t)), 300) * np.exp(-t * 5) * .6)
def spit(): t = tt(.8); return norm(bp(noise(len(t)), 200, 3000) * np.exp(-t * 6) * np.minimum(t / .05, 1) + np.sin(TAU * np.cumsum(90 + 200 * np.exp(-t * 8)) / SR) * np.exp(-t * 5))
def thump(): t = tt(.7); return norm(np.sin(TAU * np.cumsum(55 + 50 * np.exp(-t * 20)) / SR) * np.exp(-t * 8) + lp(noise(len(t)), 400) * np.exp(-t * 12) * .6)
def moo(d=1.6): t = tt(d); f = 140 - 30 * (t / d); ph = TAU * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 12)); return norm(bp(s, 200, 1500) * np.minimum(t / .2, 1) * np.clip((d - t) / .5, 0, 1))
def snore(d=2.4): t = tt(d); return norm(bp(noise(len(t)), 100, 900) * np.clip(np.sin(TAU * t / 2.4), 0, 1) ** 2)
def underwater(d=4.5): t = tt(d); return norm(lp(noise(len(t)), 250) * (1 + .3 * np.sin(TAU * .5 * t)) * np.minimum(t / .5, 1) * np.clip((d - t) / .5, 0, 1))
def stone_roll(d=1.8): t = tt(d); return norm(lp(noise(len(t)), 300) * (1 + np.sin(TAU * 7 * t) * .5) * np.minimum(t / .2, 1) * np.clip((d - t) / .4, 0, 1))
LIB = dict(splash=(splash, .7), gulp=(gulp, .9), spit=(spit, .7), thump=(thump, .7), moo=(moo, .55), snore=(snore, .3), underwater=(underwater, .6), stone=(stone_roll, .7),
           boom=(boom, 1.0), braam=(braam, .8), crack=(crack, .8), hit=(hit, .8), clash=(clash, .6), crowd=(crowd, .35), horn=(horn, .45), roar=(roar, .65), stomp=(stomp, .75),
           heartbeat=(heartbeat, .8), riser=(riser, .4), thunder=(thunder, .7), clank=(clank, .5), tick6=(tickn, .35), sparkle=(sparkle, .3), sling=(sling, .4), march=(march, .45),
           whoosh=(whoosh, .5), foresight=(foresight, .55), rubber=(rubber, .45), punch=(punch, .85), choir=(lambda: choir([62, 66, 69, 74], 4.0) * np.minimum(tt(4.0) / .8, 1) * np.clip((4.0 - tt(4.0)) / 1.5, 0, 1), .35))
def oink(): t = tt(.5); f = 300 + 80 * np.sin(TAU * 18 * t); ph = TAU * np.cumsum(f) / SR; return norm(bp(sum(np.sin(k * ph) / k for k in range(1, 10)) + noise(len(t)) * .4, 300, 2500) * np.exp(-t * 6) * np.minimum(t / .02, 1))
def stomach(d=1.4): t = tt(d); f = 70 + 40 * np.sin(TAU * 1.5 * t); return norm(lp(np.sin(TAU * np.cumsum(f) / SR) + noise(len(t)) * .3, 300) * np.sin(np.pi * t / d) ** 2)
def wind(d=4.0): t = tt(d); return norm(bp(noise(len(t)), 200, 1200) * (0.6 + .4 * np.sin(TAU * .4 * t)) * np.minimum(t / .6, 1) * np.clip((d - t) / .8, 0, 1))
def stamp(): t = tt(.5); return norm(lp(noise(len(t)), 900) * np.exp(-t * 30) + np.sin(TAU * np.cumsum(120 + 80 * np.exp(-t * 40)) / SR) * np.exp(-t * 18))
def lionroar(d=2.4):
    t = tt(d); f = 95 + 35 * np.sin(np.pi * t / d) - 20 * (t / d); ph = TAU * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 26)) + bp(noise(len(t)), 150, 2000) * 1.6
    s = bp(s, 80, 1800) * (1 + .5 * np.sin(TAU * 31 * t)); return norm(s * np.minimum(t / .12, 1) * np.clip((d - t) / .9, 0, 1) ** 1.5)
LIB.update(oink=(oink, .55), stomach=(stomach, .5), wind=(wind, .4), stamp=(stamp, .7))
LIB["roar"] = (lionroar, .8)
def smash():  # clay jar shattering: sharp crack + ceramic clinks + debris
    t = tt(.9); o = bp(noise(len(t)), 1500, 9000) * np.exp(-t * 28) * 1.2 + lp(noise(len(t)), 600) * np.exp(-t * 18) * .8
    for k in range(9):
        at = int((.02 + R.random() * .35) * SR); f = 1800 + R.random() * 3500; d = int(.12 * SR); tk = np.arange(d) / SR
        o[at:at + d] += np.sin(TAU * f * tk) * np.exp(-tk * 40) * (.6 - k * .04)
    return norm(o)
def smashes(n=14, spread=.9):  # many jars at once
    out = np.zeros(int((spread + 1) * SR))
    for k in range(n): place(out, R.random() * spread * (.3 if k < n // 2 else 1), smash(), .5)
    return norm(out)
LIB.update(smash=(smash, .8), smashes=(smashes, .9))
def bellring(d=2.2):  # boxing bell: bright inharmonic partials, long ring, struck twice
    t = tt(d); one = sum(np.sin(TAU * f * t) * np.exp(-t * dk) * w for f, dk, w in ((1180, 2.2, 1), (2950, 3.5, .5), (4210, 5, .3), (620, 1.8, .4)))
    one = one * np.minimum(t / .002, 1); out = np.zeros(int((d + .3) * SR)); place(out, 0, one, 1); place(out, .22, one, .8); return norm(out)
def bpop(): t = tt(.18); return norm(np.sin(TAU * np.cumsum(500 + 900 * np.exp(-t * 30)) / SR) * np.exp(-t * 26))
def honk(d=.7):
    t = tt(d); s = np.sign(np.sin(TAU * 350 * t)) * .5 + np.sign(np.sin(TAU * 440 * t)) * .5; return norm(lp(s, 2500) * np.minimum(t / .02, 1) * np.clip((d - t) / .08, 0, 1))
LIB.update(bell=(bellring, .7), pop=(bpop, .5), honk=(honk, .45))
def rooster():  # recorded-style crow (ElevenLabs sound effect), audio/sfx/rooster.wav
    import wave, os
    w = wave.open(os.path.join(os.path.dirname(__file__), "..", "audio", "sfx", "rooster.wav")); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
    if w.getframerate() != SR: x = np.interp(np.arange(int(len(x) * SR / w.getframerate())) * w.getframerate() / SR, np.arange(len(x)), x)
    return norm(x)
def waves(d=4.0): t = tt(d); return norm(lp(noise(len(t)), 700) * (.55 + .45 * np.sin(TAU * .3 * t) ** 2) * np.minimum(t / .8, 1) * np.clip((d - t) / .8, 0, 1))
LIB.update(rooster=(rooster, 1.0), waves=(waves, .35))
# ---- JP06: bamboo flute phrase, arrow volley, wing beats, galloping hooves ----
def flute(d=3.2):  # shinobue-style: breathy sine with vibrato and grace-note scoops, miyako-bushi phrase
    notes = [(74, .0, .5), (75, .5, .3), (79, .8, .7), (81, 1.5, .4), (79, 1.9, .3), (75, 2.2, 1.0)]; t = tt(d); out = np.zeros(len(t))
    for m, t0, du in notes:
        i0, i1 = int(t0 * SR), min(len(t), int((t0 + du + .08) * SR)); tl = t[: i1 - i0]; f = 440 * 2 ** ((m - 69) / 12)
        scoop = np.exp(-tl * 30) * -0.06; vib = .012 * np.sin(TAU * 5.5 * tl) * np.minimum(tl / .25, 1); ph = TAU * np.cumsum(f * (1 + scoop + vib)) / SR
        env = np.minimum(tl / .04, 1) * np.clip((du + .08 - tl) / .1, 0, 1); tone = np.sin(ph) + .25 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
        out[i0:i1] += (tone + bp(noise(len(tl)), f * .8, f * 2.2) * .35) * env
    return norm(out)
def volley(d=1.6):  # dozens of shafts hissing past, then a patter of hits
    t = tt(d); out = np.zeros(len(t))
    for k in range(18):
        a0 = R.uniform(0, .5); w = whoosh(.35); i0 = int(a0 * SR); out[i0:i0 + len(w)] += w[: len(out) - i0] * R.uniform(.3, .7)
    for k in range(10):
        a0 = R.uniform(.7, 1.4); tl = tt(.12); hit = bp(noise(len(tl)), 600, 3000) * np.exp(-tl * 60) + np.sin(TAU * 180 * tl) * np.exp(-tl * 40) * .5; i0 = int(a0 * SR); out[i0:i0 + len(hit)] += hit[: len(out) - i0] * R.uniform(.4, .9)
    return norm(out)
def wings(d=1.4):  # big feathered flaps
    t = tt(d); out = np.zeros(len(t))
    for k in range(4):
        i0 = int(k * .33 * SR); tl = tt(.3); fl = lp(noise(len(tl)), 700) * np.sin(np.pi * np.clip(tl / .3, 0, 1)) ** 2; out[i0:i0 + len(fl)] += fl[: len(out) - i0]
    return norm(out)
def gallop(d=2.4):  # three-beat hoof pattern on hard ground
    t = tt(d); out = np.zeros(len(t)); beat = .36
    for k in range(int(d / beat)):
        for j, off in enumerate((0, .07, .15)):
            i0 = int((k * beat + off) * SR); tl = tt(.12); h = (np.sin(TAU * np.cumsum(90 + 120 * np.exp(-tl * 50)) / SR) + lp(noise(len(tl)), 1200) * .6) * np.exp(-tl * 34); out[i0:i0 + len(h)] += h[: len(out) - i0] * (1 - j * .2)
    return norm(out)
LIB.update(flute=(flute, .5), volley=(volley, .8), wings=(wings, .55), gallop=(gallop, .6))
# ---- JP08: the nue's night whistle (thin, falling, lonely) and its shriek ----
def nuecall(d=3.4):
    t = tt(d); out = np.zeros(len(t))
    for t0, f0, f1, du in ((0.0, 2650, 2450, 1.2), (1.7, 2250, 2150, 1.3)):
        i0 = int(t0 * SR); tl = tt(du); f = np.linspace(f0, f1, len(tl)) * (1 + .004 * np.sin(TAU * 6 * tl)); env = np.minimum(tl / .25, 1) * np.clip((du - tl) / .5, 0, 1) ** 1.5
        sig = (np.sin(TAU * np.cumsum(f) / SR) + bp(noise(len(tl)), f0 * .9, f0 * 1.1) * .15) * env; out[i0:i0 + len(sig)] += sig[: len(out) - i0]
    wet = np.zeros(len(out))
    for dl, gn in ((.11, .35), (.23, .22), (.41, .12)): k = int(dl * SR); wet[k:] += out[:-k] * gn
    return norm(out + wet)
def shriek(d=1.3):
    t = tt(d); f = 900 + 700 * np.sin(TAU * 7 * t) * np.exp(-t * 2) + 400 * np.exp(-t * 3); ph = TAU * np.cumsum(f) / SR
    sig = np.tanh(3 * (np.sin(ph) + .5 * np.sin(2.01 * ph))) * .6 + bp(noise(len(t)), 1200, 4000) * .5
    return norm(sig * np.minimum(t / .03, 1) * np.exp(-t * 1.6))
LIB.update(nuecall=(nuecall, .55), shriek=(shriek, .75))
# ---- JP07: biwa phrase (plucked, buzzing, falling) and slow ghostly applause ----
def biwa(d=3.0):
    t = tt(d); out = np.zeros(len(t))
    for t0, m in ((0, 52), (.35, 57), (.7, 59), (1.3, 64), (1.6, 62), (2.1, 57)):
        f = 440 * 2 ** ((m - 69) / 12); n = int(SR / f); buf = R.uniform(-1, 1, n); i0 = int(t0 * SR); L = min(int(1.6 * SR), len(out) - i0); y = np.zeros(L)
        for i in range(L): y[i] = buf[i % n]; buf[i % n] = .996 * .5 * (buf[i % n] + buf[(i + 1) % n])
        y = np.tanh(y * 2.2) * np.exp(-np.arange(L) / SR * 2.2); out[i0:i0 + L] += y
    return norm(out)
def claps(d=3.0):
    t = tt(d); out = np.zeros(len(t))
    for k in range(int(d / .55)):
        for j in range(3):
            i0 = int((k * .55 + R.uniform(0, .06)) * SR); tl = tt(.08); c = bp(noise(len(tl)), 900, 3500) * np.exp(-tl * 70); out[i0:i0 + len(c)] += c[: len(out) - i0] * R.uniform(.4, .9)
    wet = np.zeros(len(out))
    for dl, gn in ((.07, .4), (.16, .25), (.3, .12)): k = int(dl * SR); wet[k:] += out[:-k] * gn
    return norm(out + wet)
LIB.update(biwa=(biwa, .6), claps=(claps, .5))


# ---- MR02 (A Quiet Place) ----
def feedback(d=2.2):  # hearing-aid / speaker feedback: a piercing squeal that wavers and swells
    t = tt(d); f = 2900 + 240 * np.sin(TAU * 5.5 * t) + 600 * (t / d); ph = TAU * np.cumsum(f) / SR
    s = np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3.01 * ph); env = np.minimum(t / .25, 1) * np.clip((d - t) / .2, 0, 1) * (.75 + .25 * np.sin(TAU * 9 * t))
    return norm(s * env + bp(noise(len(t)), 2000, 6000) * env * .08)
def gunshot(): t = tt(1.6); return norm(bp(noise(len(t)), 300, 9000) * np.exp(-t * 28) * 1.6 + np.sin(TAU * np.cumsum(55 + 90 * np.exp(-t * 25)) / SR) * np.exp(-t * 5) + lp(noise(len(t)), 300) * np.exp(-t * 3) * .5)
def pump(): s = np.zeros(int(.5 * SR)); c = clank()[:int(.15 * SR)] * .6; place(s, 0, bp(noise(int(.08 * SR)), 800, 5000) * .7); place(s, .02, c); place(s, .22, clank()[:int(.15 * SR)]); return norm(s)
def beeps(d=1.4):  # a cheap toy: square-wave beeps and a whirr
    t = tt(d); f = np.where((t * 6) % 1 < .5, 1400, 1800); sq = np.sign(np.sin(TAU * np.cumsum(f) / SR)); return norm(lp(sq, 4000) * ((t * 6) % 1 < .8) * np.clip((d - t) / .2, 0, 1))
def firework(d=2.6):
    t = tt(d); s = np.sin(TAU * np.cumsum(900 + 1400 * (t / .7)) / SR) * (t < .7) * .25 * np.minimum(t / .1, 1)
    b = np.zeros(len(t)); place(b, .75, boom()[:int(1.6 * SR)] * .8); cr = bp(noise(len(t)), 2000, 9000) * np.clip(t - .8, 0, 1) * np.exp(-(t - .8) * 2) * (np.random.default_rng(3).random(len(t)) < .02) * 4
    return norm(s + b + cr)
def clicks(d=1.4):  # the creature's clicking: fast dry ticks
    t = tt(d); s = np.zeros(len(t)); r = np.random.default_rng(5)
    for k in np.cumsum(r.uniform(.035, .09, 40)):
        if k < d: place(s, k, bp(noise(int(.012 * SR)), 1500, 7000) * np.exp(-np.arange(int(.012 * SR)) / SR * 400))
    return norm(s)
LIB.update(screech=(feedback, .5), gunshot=(gunshot, 1.0), pump=(pump, .7), beeps=(beeps, .4), firework=(firework, .7), clicks=(clicks, .5))

LIB.update(sword=LIB["clash"], shimmer=LIB["sparkle"], crunch=LIB["hit"])  # names used by episode 1
sfx = np.zeros(N)
for i, s in enumerate(shots):
    if i: place(sfx, s["t0"] - .22, whoosh(.5, s.get("tr") == "whip"), .55 if s.get("tr") == "whip" else .18)
    if s.get("tr") == "flash": place(sfx, s["t0"], hit(), .35)
    for name, at in s.get("sfx", []):
        fn, g = LIB[name]; place(sfx, s["t0"] + at, fn(), g)
# ---------------- mix ----------------
voice = load(voice_p); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2) + 1e-12)
vr = rms(voice)
music *= vr / rms(music) * 10 ** (-9.5 / 20)
amb *= vr / rms(amb) * 10 ** (-22 / 20)
sfx *= vr / (np.percentile(np.abs(sfx[np.abs(sfx) > 1e-3]), 99.5) + 1e-9) * 10 ** (4 / 20)
env = lfilter([1 - .9995], [1, -.9995], np.abs(voice)); env = env / (env.max() + 1e-9); duck = 1 - .35 * np.clip(env * 6, 0, 1)
mix = voice + music * duck + amb + sfx * (1 - .25 * np.clip(env * 6, 0, 1))
if ep.get("loop"):  # seamless loop: the score and ambience that would play past the end are folded back over the start,
    # so the bed runs continuously through the wrap (the voice is untouched; it never crosses the end)
    T0, n = int(total * SR), int(1.2 * SR); bed = mix - voice; tail = bed[T0:T0 + n]; n = len(tail); r = np.linspace(0, 1, n)
    mix = mix[:T0].copy(); mix[:n] = voice[:n] + bed[:n] * r + tail * (1 - r)
else:
    mix = mix[:int(total * SR)]
if ep.get("loop"):
    pass   # (no fades on a loop)
else:
    fo = int(.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo); mix[:int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.6) * .92  # gentle saturation glues the bed
tmp = out_p + ".pre.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=(mix * 32767).astype("<i2").tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.2:LRA=9", "-ar", str(SR), "-ac", "2", out_p], check=True)
import os; os.remove(tmp)
# report silence: share of 100 ms windows quieter than -45 dBFS
y = mix[:int(total * SR)]; w = int(.1 * SR); lv = [20 * np.log10(np.sqrt(np.mean(y[i:i + w] ** 2)) + 1e-9) for i in range(0, len(y) - w, w)]
print(f"mix {out_p} {total:.1f}s  moods {[(m, round(a, 1)) for m, a, _ in segs]}  quiet windows: {sum(l < -45 for l in lv)}/{len(lv)}")
