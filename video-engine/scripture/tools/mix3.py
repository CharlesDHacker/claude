"""Audio v3: real produced music + a recorded SFX library, placed from what is on screen.
Usage: python3 mix3.py build/X.timed.json build/X.voice.wav audio/music/score.mp3 build/X.mix.wav [sfx_dir=audio/sfx3]
- voice: high-pass, presence lift, gentle compression (cleaner, closer narration; no added noise)
- music: the score loops with a crossfade under the whole video, side-chain ducked under the voice, softened in "sorrow"/"dread" shots
- sfx: every sample is loudness-matched first (the raw library ranges over 25 dB), then placed:
    cut -> soft whoosh, tr whip -> whip, tr flash -> impact, o.names -> ding, o.icons / pop words -> pop, stamp words -> impact,
    o.glitch -> glitch, o.twinkle / o.sparkles -> sparkle (once per shot), plus each shot's explicit "sfx" [[name, t]]
"""
import sys, os, json, subprocess, numpy as np
from scipy.signal import lfilter
ep = json.load(open(sys.argv[1])); voice_p, music_p, out_p = sys.argv[2], sys.argv[3], sys.argv[4]; SFXD = sys.argv[5] if len(sys.argv) > 5 else "audio/sfx3"
SR = 44100; total = ep["total"]; N = int((total + 2) * SR)
def load(p, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", p] + (["-af", af] if af else []) + ["-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, "<i2").astype(np.float64) / 32768
def place(buf, at, sig, g=1.0):
    a = int(at * SR)
    if a < 0: sig = sig[-a:]; a = 0
    n = min(len(sig), len(buf) - a)
    if n > 0: buf[a:a + n] += sig[:n] * g
def lp(x, fc): a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def loud(x):  # loudness of the loud part: RMS over the top 20% of 50 ms windows
    w = int(.05 * SR); r = np.array([np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, max(1, len(x) - w), w)]); r = np.sort(r)[::-1]
    return np.mean(r[:max(1, len(r) // 5)]) + 1e-9
# ---------- voice ----------
voice = load(voice_p, "highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-1.5,acompressor=threshold=-22dB:ratio=2.8:attack=6:release=90:makeup=2")
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]; VL = loud(voice)
# ---------- music bed ----------
m = load(music_p); xf = int(1.5 * SR); bed = m.copy()
while len(bed) < N:  # loop with a crossfade
    r = np.linspace(0, 1, xf); bed = np.concatenate([bed[:-xf], bed[-xf:] * (1 - r) + m[:xf] * r, m[xf:]])
bed = bed[:N] / loud(m) * VL * 10 ** (-11 / 20)
env = lfilter([1 - .9993], [1, -.9993], np.abs(voice)); env /= env.max() + 1e-9
duck = 1 - .45 * np.clip(env * 7, 0, 1)   # about -5 dB under speech, back up in the gaps
mood = np.ones(N); cur = "warm"
for s in ep["shots"]:
    cur = s.get("music", cur); a, b = int(s["t0"] * SR), int(s["t1"] * SR)
    if cur in ("sorrow", "dread"): mood[a:b] = .7
k = int(.6 * SR); c = np.cumsum(np.concatenate([np.full(k, mood[0]), mood])); mood = (c[k:] - c[:-k]) / k  # smooth the level steps
music = bed * duck * mood
# ---------- sfx ----------
_c = {}
def S(name):
    if name not in _c:
        p = os.path.join(SFXD, name + ".mp3")
        if not os.path.exists(p): p = os.path.join("audio/sfx4", REC.get(name, name) + ".wav")      # the recorded CC0 library (audio/sfx4/SOURCES.md)
        if not os.path.exists(p): _c[name] = None
        else:
            x = load(p); x = x[:int(4 * SR)] if name not in ("waves", "hum", "riser") else x[:int(6 * SR)]
            fo = int(.08 * SR); x[-fo:] *= np.linspace(1, 0, fo); _c[name] = x / loud(x)
    return _c[name]
GAIN = dict(whoosh=-9, whip=-4, pop=-6, sparkle=-9, impact=-2, boom=0, riser=-6, ding=-7, ui=-10, scan=-8, laser=-4, glitch=-7, braam=-3, hum=-10, waves=-6, clone=-5, heart=-5, radio=-8, chime=-6)
ALIAS = dict(hit="impact", heartbeat="heart", shimmer="sparkle", stamp="impact")
# shot sfx names -> recorded files in audio/sfx4 (used when audio/sfx3 has no such sound)
REC = dict(crowd="crowd_cheer", cheer="crowd_cheer", crowd_far="crowd_cheer", drum="drum_big", whistle_fall="slidewhistle_down", whistle_up="slidewhistle_up",
           crash="crash_cymbal", boing="boing_spring", rumble="impact_deep", thunder="thunder_crack", smash="impact_heavy", kick="impact_medium", growl="dragon_roar_2",
           tick="rimshot", shine="wink_sparkle", laugh_crowd="laugh_1", laugh_crowd_far="laugh_1", sting="impact_medium", sunburst="harp_gliss", rope="squeak_wood",
           bell="gong", sadtrombone="wahwah_horn", wind="whoosh_slow", rooster="slidewhistle_risefall", fire="fire_breath_2", freeze="power_down")
GAIN.update(crowd=-8, cheer=-6, crowd_far=-16, drum=-4, whistle_fall=-6, whistle_up=-6, crash=-6, boing=-5, rumble=-3, thunder=-4, smash=-2, kick=-3, growl=-8, tick=-8,
            shine=-8, laugh_crowd=-6, laugh_crowd_far=-16, sting=-4, sunburst=-6, rope=-8, bell=-8, sadtrombone=-4, wind=-10, fire=-6, freeze=-6)
ev = []
def add(name, t, extra=0):
    name = ALIAS.get(name, name)
    if any(n == name and abs(t - t2) < .25 for n, t2, _ in ev): return
    ev.append((name, t, extra))
for i, s in enumerate(ep["shots"]):
    o, t0 = s.get("o") or {}, s["t0"]
    if i:
        if s.get("tr") == "whip": add("whip", t0 - .12)
        elif s.get("tr") == "flash": add("impact", t0)
        elif s.get("tr") == "portal": add("whoosh", t0 - (s.get("portal") or {}).get("dur", .7) * .85, 2); add("sparkle", t0 - .05, -2)
        else: add("whoosh", t0 - .2, -4)
    for nm in o.get("names", []): add("ding", t0 + nm[0])
    for ic in o.get("icons", []): add("pop", t0 + ic[0], -3)
    for w in o.get("words", []): add("impact" if (len(w) > 7 and w[7] == "stamp") else "pop", t0 + w[0])
    for g in o.get("glitch", []): add("glitch", t0 + g[0])
    if o.get("twinkle") or o.get("sparkles"): add("sparkle", t0 + (o["sparkles"][0][0] if o.get("sparkles") else .1), -3)
    for name, at in s.get("sfx", []): add(name, t0 + at)
sfx = np.zeros(N)
for name, t, extra in ev:
    x = S(name)
    if x is None: print("missing sfx", name); continue
    place(sfx, t, x, VL * 10 ** ((GAIN.get(name, -6) + extra) / 20))
sfx *= 1 - .3 * np.clip(env * 6, 0, 1)
# ---------- mix ----------
if os.environ.get("MIX_NOVOICE"): voice = voice * 0      # animatic: music and effects levelled against the stand-in voice, which is left out
mix = voice + music + sfx
T0 = int(total * SR)
if ep.get("loop"):  # fold the bed that runs past the end back over the start so the loop is seamless
    n = int(1.2 * SR); bedm = mix - voice; tail = bedm[T0:T0 + n]; n = len(tail); r = np.linspace(0, 1, n)
    mix = mix[:T0].copy(); mix[:n] = voice[:n] + bedm[:n] * r + tail * (1 - r)
else:
    mix = mix[:T0]; fo = int(.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
mix = mix / (np.abs(mix).max() + 1e-9) * .95
tmp = out_p + ".pre.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp], input=(mix * 32767).astype("<i2").tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "alimiter=limit=0.9:attack=3:release=60,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "2", out_p], check=True)
os.remove(tmp)
from collections import Counter
print(f"mix {out_p} {total:.1f}s  sfx events {len(ev)} {dict(Counter(n for n, _, _ in ev))}")
