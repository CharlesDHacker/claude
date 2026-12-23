"""Split a batch take into one clip per line using a word-timed transcript (ElevenLabs scribe words.json),
cutting at the [long pause] markers and squeezing internal pauses so the narration flows like the reference.
Usage: python3 tools/split_by_words.py take.mp3 take.words.json episodes/X.lines.json SPEAKER OUT_DIR [max_pause=0.28] [dots_pause=0.42]
Writes OUT_DIR/<id>.wav (44.1k mono) and OUT_DIR/words.json with real per-word timings."""
import sys, os, json, re, subprocess, numpy as np, soundfile as sf
take, wp, lines_p, who, out = sys.argv[1:6]
MP = float(sys.argv[6]) if len(sys.argv) > 6 else .28
DP = float(sys.argv[7]) if len(sys.argv) > 7 else .42
os.makedirs(out, exist_ok=True)
SR = 44100
y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", take, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, "<i2").astype(np.float64) / 32768
W = json.load(open(wp))["words"]
E = json.load(open(lines_p)); L = [l for l in E["lines"] if l["who"] == who]
# group transcript words into lines at "[long" markers; drop bracket tags
groups, cur, skip = [], [], False
for w in W:
    t = w["text"]
    if w.get("type", "word") != "word": continue
    if t.startswith("[long"): groups.append(cur); cur = []; skip = True; continue
    if skip and t.startswith("pause]"): skip = False; continue
    skip = False
    if t.startswith("["): continue
    cur.append(w)
groups.append(cur); groups = [g for g in groups if g]
if len(groups) != len(L): sys.exit(f"{len(groups)} groups vs {len(L)} lines")
env = np.convolve(np.abs(y), np.ones(441) / 441, "same"); thr = env.max() * .012
def voiced_end(t0, t1):
    """end of voicing: the start of the first silence of 0.12s+ after t0 (else t1)"""
    a, b = int(t0 * SR), min(len(y), int(t1 * SR)); q = env[a:b] > thr; n = int(.12 * SR); i = 0
    while i < len(q):
        if not q[i]:
            j = i
            while j < len(q) and not q[j]: j += 1
            if j - i >= n or j >= len(q): return (a + i) / SR
            i = j
        else: i += 1
    return t1
def voiced_start(t0, t1):
    a, b = int(t0 * SR), min(len(y), int(t1 * SR)); v = np.where(env[a:b] > thr)[0]
    return (a + v[0]) / SR if len(v) else t0
words = {}
for k, (l, g) in enumerate(zip(L, groups)):
    # real word spans: scribe stretches a word's end across a trailing pause, so clamp ends to voiced energy
    spans = []
    for i, w in enumerate(g):
        s = voiced_start(w["start"] - .08, w["end"])
        nxt = g[i + 1]["start"] if i + 1 < len(g) else w["end"] + .4
        e = voiced_end(s, min(w["end"] + .05, nxt))
        spans.append([w["text"], s, max(e, s + .06)])
    # rebuild audio: keep each word, cap the silence between words
    segs, outw, t = [], [], 0.0
    pre = .05
    a0 = spans[0][1] - pre
    for i, (tx, s, e) in enumerate(spans):
        if i == 0: start = a0
        else:
            gap = s - spans[i - 1][2]; cap = DP if spans[i - 1][0].endswith(("...", ".", ",")) and gap > .5 else MP
            if spans[i - 1][0].endswith("...") : cap = DP
            keep = min(gap, cap); start = s - keep
            # if keeping full gap, take audio contiguously from previous end
            start = max(start, spans[i - 1][2])
        seg = y[int(start * SR):int(e * SR)]
        if segs:
            xf = min(int(.012 * SR), len(seg), len(segs[-1])); r = np.linspace(0, 1, xf)
            segs[-1] = np.concatenate([segs[-1][:len(segs[-1]) - xf], segs[-1][len(segs[-1]) - xf:] * (1 - r) + seg[:xf] * r]); seg = seg[xf:]; t -= xf / SR
        ws = t + (s - start); segs.append(seg); t += len(seg) / SR
        outw.append([re.sub(r"[^a-z0-9'\- ]", "", tx.lower()).replace("-", " ").strip(), round(ws, 3), round(t, 3)])
    tail = y[int(spans[-1][2] * SR):int((spans[-1][2] + .12) * SR)]
    z = np.concatenate(segs + [tail * np.linspace(1, 0, len(tail))])
    z[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR))
    sf.write(os.path.join(out, l["id"] + ".wav"), z.astype(np.float32), SR, subtype="PCM_16")
    # split hyphen words like "brain brain" into separate word entries
    fw = []
    for tx, a, b in outw:
        parts = tx.split()
        for j, p in enumerate(parts): fw.append([p, round(a + (b - a) * j / len(parts), 3), round(a + (b - a) * (j + 1) / len(parts), 3)])
    words[l["id"]] = fw
    print(f"{l['id']}  {(g[-1]['end'] - g[0]['start']):5.2f}s -> {len(z) / SR:5.2f}s  {' '.join(w['text'] for w in g)[:60]}")
json.dump(words, open(os.path.join(out, "words.json"), "w"))
