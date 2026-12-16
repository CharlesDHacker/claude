---
title: "Music and mix"
date: 2026-12-10
tags: [pipeline, audio, music]
---

# Music and mix

- **Style**: like the reference creator's background music, no clap. The audio should carry a vibe that fits the story.
- **Generate**: `python3 tools/beatgen.py build/<a>.music.wav <secs> <seed> 0 <mood>`, mood = `emotional`, `hype`, `mystery` or `chill`.
- **Mix**: `python3 tools/musicbed.py build/<a>.tvoice.wav build/<a>.music.wav build/<a>.mix.wav`. Music sits 9 dB under the voice with sidechain ducking, then the mix is normalised to -14 LUFS.
- Always mix against the **tvoice** wav from `timeline.py`, because the timeline re-lays clips with gaps.
- **User's target**: "loud enough to hear but quiet enough to hear the voice."
- OP06: 64 s, seed 6, emotional. Voice measured -22.9 LUFS, music -31.9.
- OP07: 62 s, seed 11, emotional.

Related: [render and encode](render-and-encode.md), [feedback and decisions](../Log/feedback-and-decisions.md)
