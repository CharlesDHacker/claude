#!/bin/bash
# Final assembly for OP10: frames (rendered at half size) + burned captions/labels/title + voice-and-music mix -> videos/op10-clones.mp4
cd "$(dirname "$0")/.." || exit 1
n=$(ls build/op10_frames2 | wc -l); echo "frames: $n"
ffmpeg -y -loglevel error -framerate 24 -start_number 0 -i build/op10_frames2/f%05d.png -i build/op10.mix.wav \
  -vf "scale=1080:1920:flags=lanczos,subtitles=build/op10.ass:fontsdir=build/fonts" \
  -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -shortest videos/op10-clones.mp4 && ls -la videos/op10-clones.mp4
