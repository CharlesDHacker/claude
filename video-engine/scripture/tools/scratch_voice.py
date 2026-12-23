"""Stand-in voice for an animatic before the real narration is recorded (no credits, no TTS model on disk).
Each line becomes a soft buzzing "babble" clip: one voiced burst per word, its length from the word's syllables at the
reference pace (~2.9 words/s), a short gap between words and a longer one at each caption break, so tools/timeline.py
places lines, splits caption chunks and drives lip flap as it would on a real take. Also writes words.json.
Usage: python3 tools/scratch_voice.py episodes/X.lines.json audio/<ep>/scratch [words_per_sec]
When the real take exists, split it into audio/<ep>/lines and rerun the timeline: shots keyed to "@L05.2" words follow it."""
import sys, os, json, re, wave, numpy as np
lines_p, out = sys.argv[1:3]; WPS = float(sys.argv[3]) if len(sys.argv) > 3 else 2.9; SR = 22050
os.makedirs(out, exist_ok=True); E = json.load(open(lines_p)); WORDS = {}
syl = lambda w: max(1, len(re.findall(r"[aeiouy]+", w.lower().rstrip("e"))))
for ln in E["lines"]:
    chunks = [re.sub(r"\{\w+:([^}]*)\}", r"\1", c) for c in ln["cap"]]; y = []; t = 0.0; W = []
    base = 1.0 / WPS
    for ci, c in enumerate(chunks):
        ws = re.findall(r"[A-Za-z0-9',]+", c)
        for wi, w in enumerate(ws):
            d = base * (.55 + .3 * syl(w)) * .78; n = int(d * SR); tt = np.arange(n) / SR
            f0 = 150 + 30 * np.sin(2 * np.pi * 1.3 * tt) + (20 if ln["who"] == "mio" else -30)
            ph = 2 * np.pi * np.cumsum(f0) / SR; env = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** .6
            sig = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * env * .25
            W.append([w.strip(",").lower(), round(t, 3), round(t + d, 3)]); y.append(sig); t += d
            gap = .06 + (.12 if w.endswith(",") else 0); y.append(np.zeros(int(gap * SR))); t += gap
        if ci < len(chunks) - 1: y.append(np.zeros(int(.2 * SR))); t += .2
    a = np.concatenate(y); a = np.concatenate([np.zeros(int(.03 * SR)), a])
    with wave.open(os.path.join(out, ln["id"] + ".wav"), "w") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((a * 32767).astype("<i2").tobytes())
    WORDS[ln["id"]] = W
json.dump(WORDS, open(os.path.join(out, "words.json"), "w"))
print(f"{len(E['lines'])} scratch lines -> {out} ({sum(w[-1][2] for w in WORDS.values()):.1f} s of speech)")
