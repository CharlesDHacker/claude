"""Master a dry narration take: rumble and mud out, presence and air in, esses tamed, levels evened, a little room.
Usage: python3 tools/voice_master.py in.(mp3|wav) out.wav        (same length as the input, so word times stay valid)"""
import sys, subprocess
src, out = sys.argv[1:3]
chain = ("highpass=f=75:poles=2,"
 "equalizer=f=115:t=q:w=1.0:g=1.5,equalizer=f=260:t=q:w=1.1:g=-4.5,equalizer=f=480:t=q:w=1.2:g=-3,"
 "equalizer=f=2900:t=q:w=0.9:g=5,equalizer=f=5200:t=q:w=1.2:g=3,treble=g=6:f=9000:t=q:w=0.7,"
 "deesser=i=0.35:m=0.5:f=0.45,"
 "acompressor=threshold=-24dB:ratio=3:attack=6:release=110:makeup=4dB:knee=5,"
 "aexciter=amount=1.6:drive=6:blend=0:freq=6500:ceil=16000,"
 "acompressor=threshold=-12dB:ratio=5:attack=1:release=60:makeup=2dB,"
 "alimiter=limit=0.89:level=false,loudnorm=I=-15:TP=-1.5:LRA=5:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", chain, "-ar", "44100", "-c:a", "pcm_s16le", out], check=True)
