---
title: "Music and mix"
date: 2026-12-10
tags: [pipeline, audio, music]
---

# Music and mix

> [!IMPORTANT]
> Since 2026-12-23 we do not use our own music: "Our music sucks ngl dont use". Everything about `beatgen.py` and `musicbed.py` below is history.

- **Now**: mastered voice, effects on the word, a very quiet room tone. Final mix -14 LUFS.
- **Voice**: `python3 tools/voice_master.py in.wav out.wav` cuts rumble and mud, adds presence and air, tames esses and evens the level. The raw ES03 take had almost nothing above 2.5 kHz, which is why it sounded dull.
- **Check**: effects at least 6 dB under every spoken word.

## Before 2026-12-23

- **Style**: like the reference creator's background music, no clap. The audio should carry a vibe that fits the story.
- **Generate**: `python3 tools/beatgen.py build/<a>.music.wav <secs> <seed> 0 <mood>`, mood = `emotional`, `hype`, `mystery` or `chill`.
- **Mix**: `python3 tools/musicbed.py build/<a>.tvoice.wav build/<a>.music.wav build/<a>.mix.wav`. Music sits 9 dB under the voice with sidechain ducking, then the mix is normalised to -14 LUFS.
- Always mix against the **tvoice** wav from `timeline.py`, because the timeline re-lays clips with gaps.
- **User's target**: "loud enough to hear but quiet enough to hear the voice."
- OP06: 64 s, seed 6, emotional. Voice measured -22.9 LUFS, music -31.9.
- OP07: 62 s, seed 11, emotional.

Related: [render and encode](render-and-encode.md), [feedback and decisions](../Log/feedback-and-decisions.md)
