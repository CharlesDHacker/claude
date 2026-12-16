#!/bin/bash
# OP12 v2 final assembly once every frame is a JPEG in build/op12v2_jpg (1,396 frames): post pass (whip cuts, rubber screen,
# pause, old-cartoon film, low battery, rubber iris), the music bed cut to the story, recorded CC0 effects, rubber captions,
# encode under 100 MB.
set -e
cd /home/user/claude/video-engine/scripture
n=$(ls build/op12v2_jpg | wc -l); [ "$n" -ge 1396 ] || { echo "only $n frames"; exit 1; }
rm -rf build/op12v2_whip; python3 tools/whipcut.py build/op12v2.timed.json build/op12v2_jpg build/op12v2_whip
python3 tools/op12_music.py build/op12v2.music.wav
python3 tools/musicbed.py build/op12v2.voice.wav build/op12v2.music.wav build/op12v2.mix.wav
python3 tools/cartoon_sfx.py build/op12v2.timed.json build/op12v2.mix.wav build/op12v2.mixfx.wav
python3 tools/op09_ass.py build/op12v2.timed.json build/op12v2.ass episodes/op12-rubber.lines.json
ffmpeg -y -v error -framerate 24 -start_number 0 -i build/op12v2_whip/f%05d.jpg -i build/op12v2.mixfx.wav \
  -vf "scale=1080:1920:flags=lanczos,ass=build/op12v2.ass" -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -shortest videos/op12-rubber.mp4
ls -la videos/op12-rubber.mp4
