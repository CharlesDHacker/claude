"""Lay a music bed under a narration track, always well under the voice.
Measures both with EBU R128, sets the music GAP dB below the voice (default 9: clearly audible, voice always on top), ducks it ~2-3 dB more
while the narrator talks, then normalises the mix to -14 LUFS. Prints the measured levels so the gap is checked.

usage: python3 tools/musicbed.py voice.wav music.wav out.wav [gap_db=9]
"""
import sys, json, subprocess

voice, music, out = sys.argv[1:4]; GAP = float(sys.argv[4]) if len(sys.argv) > 4 else 9.0

def lufs(path, extra=''):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', (extra + ',' if extra else '') + 'loudnorm=print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex('{'):r.rindex('}') + 1])['input_i'])

v, m = lufs(voice), lufs(music)
gain = (v - GAP) - m
fc = (f"[1:a]aformat=channel_layouts=stereo,volume={gain:.2f}dB[m];[0:a]aformat=channel_layouts=stereo,asplit[v][key];"
      f"[m][key]sidechaincompress=threshold=0.05:ratio=2:attack=40:release=450:makeup=1[d];"
      f"[v][d]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', voice, '-i', music, '-filter_complex', fc, '-ar', '44100', out], check=True)
mb = lufs(music, f'volume={gain:.2f}dB')
print(f'voice {v:.1f} LUFS | music bed {mb:.1f} LUFS before ducking ({v - mb:.1f} dB under the voice, more while talking) | mix -> -14 LUFS: {out}')
