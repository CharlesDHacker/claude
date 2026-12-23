---
title: "Pipeline overview"
date: 2026-12-10
tags: [pipeline]
---

# Pipeline overview

All paths are relative to `video-engine/scripture/`. The full handoff doc is `docs/05-pipeline-handoff.md`.

## Files

| Path | What's there |
|---|---|
| `scripts/<ep>.txt` | Plain-text script draft |
| `episodes/<ep>.lines.json` | Narration lines, speakers, caption chunks, title card, sources |
| `episodes/gen/gen<a>.py` | Shot generator (Python) for newer episodes |
| `episodes/<ep>.shots.json` | Shot list (generated, or hand-written for older episodes) |
| `audio/<a>/raw/` | Raw ElevenLabs takes |
| `audio/<a>/nar_a/` | Per-line clips after alignment |
| `build/` | Timed JSON, voice/music/mix WAVs, frames, debug stills (gitignored) |
| `videos/` | Finished MP4s, under 100 MB |
| `art/` | 2D characters (paper doll specs, hooks, drawn props) |
| `p3d/` | 3D hybrid engine: `engine3d.js`, `acts.js`, `props3d.js`, sets, `render3d.js` |
| `tools/` | Alignment, timeline, music, mix, QA and this vault's builder |
| `docs/` | Long-form research and playbooks |

## Stages

```
script -> ElevenLabs take -> align_split -> lines clips
gen<a>.py -> shots.json
timeline.py -> timed.json + tvoice.wav
voice_master + effects -> mix.wav (no music since 2026-12-23)
motioncheck / framecheck / stagecheck -> contact sheet -> render3d.js -> ffmpeg -> videos/
```

## Two renderers

- **2D canvas** (`render.js`, `player.html`): Bible EP01-EP08 and JP01-JP14.
- **3D hybrid** (`p3d/`): JP15 onward, the movie recaps and all One Piece videos. three.js toon sets with ink outlines; the characters are paper dolls drawn in 2D onto cards in the 3D scene. All new work uses this one.

Related: [new video checklist](new-video-checklist.md), [engine](engine-p3d.md), [render and encode](render-and-encode.md)
