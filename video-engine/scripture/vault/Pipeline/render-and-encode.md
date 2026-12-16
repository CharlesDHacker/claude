---
title: "Render and encode"
date: 2026-12-10
tags: [pipeline, render]
---

# Render and encode

- **Debug stills**: `node p3d/render3d.js build/<a>.timed.json build/<a>dbg/s.jpg --frames 1.2,3.4` writes `<out>_<t>.jpg`.
- **Full render**: `node p3d/render3d.js build/<a>.timed.json build/<a>-raw.mp4 --audio build/<a>.mix.wav --workers 2 --dir build/<a>_frames`. `--dir` makes a crashed render resumable. About 10 s per frame per worker; OP06 took 2,768 s for 1,907 frames.
- **Final encode, under 100 MB**:

```
ffmpeg -y -i build/<a>-raw.mp4 -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k videos/<ep>-<slug>.mp4
```

- **60 fps over about 90 s**: CRF 20 overshoots (OP08: 125 MB). Use two-pass at a bitrate target instead, about `(95 MB × 8 / seconds) − 0.2` Mbps for video: `-b:v 7400k -pass 1 -an -f null /dev/null`, then the same with `-pass 2` and the audio options. OP08 came out at 90 MB.
- **Fixing a few frames after a full render**: render just those frame times with `--frames` (times `i/fps`), make a clip from the JPEGs, and overlay it in the final encode with `-itsoffset <start>` and `overlay=enable='between(t,a,b)'`. OP08 fixed a 30-frame shot this way without a new 2 h render.
- Finished files go in `videos/` (tracked). `build/` and `out/` are gitignored.
- Spot-check a few frames of the final file before delivering.

Related: [QA gates](qa-gates.md), [music and mix](music-and-mix.md)
