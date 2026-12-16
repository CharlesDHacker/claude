"""OP12 v2 music bed, cut from one CC0 track (audio/music/cc0_power-of-the-beat.mp3, ~123 BPM) to the narration:
drop 1 under the hook, the lighter middle under the history lines, a tape-stop on "heart stopped" (silence for the
heartbeat drums, laid as effects), drop 2 on "his hair turned white", the track's own break on "he grows giant" so the beat
slams back on "swings the dragon", a second tape-stop on "shrivels up", and drop 1 again for the ending.
Every cut starts on a kick (measured onsets) with a short crossfade.
Usage: python3 tools/op12_music.py OUT.wav [TOTAL_SECONDS]"""
import sys, subprocess, numpy as np, soundfile as sf
SR = 44100; OUT = sys.argv[1]; TOTAL = float(sys.argv[2]) if len(sys.argv) > 2 else 58.182
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/music/cc0_power-of-the-beat.mp3', '-ac', '2', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
M = np.frombuffer(raw, '<i2').astype(np.float32).reshape(-1, 2) / 32768
# (video start, video end, track start, tape-stop at the end?) ; times in seconds
SEGS = [(0.0, 6.53, 31.079, False),        # N01 hook: drop 1
        (6.53, 17.45, 61.829, True),       # N02-N04: the lighter middle, stopped dead on "heart stopped"
        (21.39, 33.107, 123.898, False),   # N05: drop 2 on "his hair turned white" (6 bars)
        (33.107, 49.55, 139.583, True),    # the track's break lands on "grows giant", the beat returns on "swings"; stopped on "shrivels"
        (51.69, TOTAL, 31.079, False)]     # N11: drop 1 again (the ending calls back to the opening)
TAPE, XF = .62, .03
out = np.zeros((int(TOTAL * SR) + SR, 2), np.float32)
for v0, v1, t0, stop in SEGS:
    n = int((v1 - v0) * SR); a = M[int(t0 * SR): int(t0 * SR) + n + int(TAPE * SR) * 2].copy()
    seg = a[:n].copy()
    if stop:                                   # tape stop: the playback rate falls from 1 to 0 over TAPE seconds
        k = int(TAPE * SR); rate = np.linspace(1, 0, k) ** 1.4; pos = n + np.cumsum(rate)
        tail = np.stack([np.interp(pos, np.arange(len(a)), a[:, c]) for c in (0, 1)], 1) * np.linspace(1, .2, k)[:, None]
        seg = np.concatenate([seg, tail])
    f = int(XF * SR); seg[:f] *= np.linspace(0, 1, f)[:, None]
    if not stop: seg[-f:] *= np.linspace(1, 0, f)[:, None]
    s = int(v0 * SR); out[s:s + len(seg)] += seg[:len(out) - s]
end = int(TOTAL * SR); fo = int(.9 * SR); out[end - fo:end] *= np.linspace(1, 0, fo)[:, None] ** 1.5
sf.write(OUT, out[:end], SR); print('music bed', OUT, round(TOTAL, 2), 's')
