#!/bin/bash
# OP12 final assembly once every frame is a JPEG in build/op12_jpg (1,396 frames):
# post pass (whip cuts between places, rubber screen on big landings, iris-out ending), cartoon sound effects over the mix,
# rubber captions, encode under 100 MB.
set -e
cd /home/user/claude/video-engine/scripture
n=$(ls build/op12_jpg | wc -l); [ "$n" -ge 1396 ] || { echo "only $n frames"; exit 1; }
rm -rf build/op12_whip; python3 tools/whipcut.py build/op12.timed.json build/op12_jpg build/op12_whip
python3 tools/cartoon_sfx.py build/op12.timed.json build/op12.mix.wav build/op12.mixfx.wav
python3 tools/op09_ass.py build/op12.timed.json build/op12.ass episodes/op12-rubber.lines.json
ffmpeg -y -v error -framerate 24 -start_number 0 -i build/op12_whip/f%05d.jpg -i build/op12.mixfx.wav \
  -vf "scale=1080:1920:flags=lanczos,ass=build/op12.ass" -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -shortest videos/op12-rubber.mp4
ls -la videos/op12-rubber.mp4
