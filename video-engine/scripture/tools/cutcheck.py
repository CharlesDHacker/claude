"""python3 tools/cutcheck.py <take.wav> <clips dir>  (or: ... --words '[["Kon",.56,1.04],...]' ) : no clip may start or end inside a sound, no speech may be lost between clips.
Finds each clip in its take, prints the level at both edges and any sound left out between clips. Exit 1 on a problem. (JP23: "villain" was cut in half.)"""
import json, subprocess, sys, numpy as np
from scipy.signal import fftconvolve
SR = 22050; R = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
m = R(sys.argv[1]); D = sys.argv[2]; W = json.load(open(D + '/words.json')); fr = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same')); E = 20 * np.log10(fr(m) / fr(m).max() + 1e-6); bad = 0; pe = 0
for l in W:
    c = R(f'{D}/{l}.wav'); s = int(np.argmax(fftconvolve(m, c[::-1], 'valid'))); e = min(len(m) - 1, s + len(c)); a, b = E[min(len(m) - 1, s + 200)], E[e - 200]
    lost = (E[pe:s] > -22).sum() / SR if s > pe else 0; w = W[l]; ok = not (a > -24 and E[max(0, s - 400)] > -24) and not (b > -24 and E[min(len(m) - 1, e + 400)] > -24) and lost < .05
    # words the aligner squeezed or stretched are the sign of a wrong alignment
    odd = [q[0] for q in w if q[2] - q[1] < .035 or q[2] - q[1] > 1.1]; print(f"{l} {s / SR:6.2f}-{e / SR:6.2f}  edges {a:4.0f} {b:4.0f} dB  lost before {lost:.2f}s {'odd words: ' + ' '.join(odd) if odd else ''}{'' if ok else '  <<< CUT IN SOUND'}"); bad += not ok; pe = e
print('sound after the last clip: %.2fs' % ((E[pe:] > -22).sum() / SR)); print('OK' if not bad else f'{bad} BAD CUTS'); sys.exit(bool(bad))
