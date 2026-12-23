"""Cut a preview from chosen shots of a timed episode: their frames (PNG or JPEG, global numbering f%05d), the matching
slices of the mix (with sound effects) and the captions moved onto the shortened timeline, plus the post pass
(rubber screen, iris) from tools/whipcut.py.
Usage: python3 tools/preview_cut.py build/X.timed.json FRAMES_DIR MIX.wav build/X.ass OUT.mp4 5 7 16 18"""
import sys, os, json, re, subprocess, shutil, tempfile, math
import numpy as np, soundfile as sf
from PIL import Image
TJ, FD, MIX, ASS, OUT = sys.argv[1:6]; SHOTS = [int(v) for v in sys.argv[6:]]; FPS = 24
T = json.load(open(TJ)); SH = T['shots']
tmp = tempfile.mkdtemp(dir=os.path.dirname(OUT) or '.'); mix, sr = sf.read(MIX); audio = []; segs = []; k = 0; tl = 0.0
src = open(os.path.join(os.path.dirname(__file__), 'whipcut.py')).read(); src = src[src.index('import numpy as np'):src.index('def whip(')]
from PIL import ImageChops
g = {'SH': SH, 'FPS': FPS, 'math': math, 'Image': Image, 'T': T, 'os': os, 'np': np, 'ImageChops': ImageChops}; exec(src, g)          # jelly() and irisout() with their frame tables
for i in SHOTS:
    g0 = round(SH[i]['t0'] * FPS); g1 = round(SH[i + 1]['t0'] * FPS) if i + 1 < len(SH) else round(T['total'] * FPS)
    last = None
    for f in range(g0, g1):
        p = next((os.path.join(FD, 'f%05d.%s' % (f, e)) for e in ('png', 'jpg') if os.path.exists(os.path.join(FD, 'f%05d.%s' % (f, e)))), None)
        im = Image.open(p).convert('RGB') if p else last
        if im is None: continue
        last = im
        if f in g['pause']: im = g['paused'](FD, f, *g['pause'][f])
        if f in g['oldt']: im = g['oldtoon'](im, f)
        if f in g['lowb']: im = g['lowbatt'](im, f, g['lowb'][f])
        if f in g['jel']: im = g['jelly'](im, g['jel'][f])
        if f in g['iris']: im = g['irisout'](im, *g['iris'][f])
        im.save(os.path.join(tmp, 'p%05d.jpg' % k), quality=92); k += 1
    a0, a1 = int(g0 / FPS * sr), int(g1 / FPS * sr); audio.append(mix[a0:a1]); segs.append((g0 / FPS, g1 / FPS, tl)); tl += (g1 - g0) / FPS
sf.write(os.path.join(tmp, 'a.wav'), np.concatenate(audio), sr)
def ts(t): t = max(0, t); return '%d:%02d:%05.2f' % (t // 3600, t % 3600 // 60, t % 60)
def tsec(s): h, m, x = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(x)
out = []
for line in open(ASS):
    m = re.match(r'(Dialogue: \d+,)([^,]+),([^,]+),(.*)', line)
    if not m: out.append(line); continue
    a, b = tsec(m.group(2)), tsec(m.group(3))
    for s0, s1, o in segs:
        if b > s0 and a < s1: out.append('%s%s,%s,%s\n' % (m.group(1), ts(max(a, s0) - s0 + o), ts(min(b, s1) - s0 + o), m.group(4)))
open(os.path.join(tmp, 'p.ass'), 'w').writelines(out)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '24', '-i', os.path.join(tmp, 'p%05d.jpg'), '-i', os.path.join(tmp, 'a.wav'),
                '-vf', 'scale=1080:1920:flags=lanczos,ass=' + os.path.join(tmp, 'p.ass'), '-c:v', 'libx264', '-crf', '23', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
                '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-shortest', OUT], check=True)
shutil.rmtree(tmp); print(OUT, k, 'frames', round(tl, 2), 's')
