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

- Finished files go in `videos/` (tracked). `build/` and `out/` are gitignored.
- Spot-check a few frames of the final file before delivering.

Related: [QA gates](qa-gates.md), [music and mix](music-and-mix.md)
