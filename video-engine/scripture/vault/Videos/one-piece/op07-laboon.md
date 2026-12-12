---
title: "OP07: 50 YEARS FOR A PROMISE?!"
date: 2026-12-10
tags: [video, op, in-progress]
aliases: ["50 YEARS FOR A PROMISE?!"]
---

# OP07: 50 YEARS FOR A PROMISE?!

*Why Laboon hits the Red Line*

| | |
|---|---|
| Series | One Piece Explained |
| Status | in-progress |
| Source | One Piece: Laboon arc (ch. 102-105), Thriller Bark (ch. 487-488, the Rumbar Pirates and Binks' Sake). |
| Voices | nar (Clancy) |
| Video | not rendered yet |
| Renderer | 3D hybrid (p3d) |
| Shots | 48 |
| Sets | redline, capes, searumbar, rumbardeck, capesShip, florian, seaghost, sunnydeck, seasunny |
| Cast | laboon, crocus, brook, yorki, brookAlive, rumbar2, rumbar1, rumbar3, rumbar4, luffy@rm, luffy@tb, zoro@tb, sanji@tb |
| Music cues | emotional |
| Script | `episodes/op07-laboon.lines.json` |
| Shot generator | `episodes/gen/genop07.py` |
| Shots file | `episodes/op07-laboon.shots.json` |

## Script (12 lines, 195 words)

- **N01** (nar): A whale has been smashing his head into a mountain for fifty years, because he's the only one still keeping a promise.
- **N02** (nar): As a baby, Laboon followed the Rumbar Pirates into the Grand Line.
- **N03** (nar): It was too dangerous for him, so they left him at the Twin Capes and promised to come back in two or three years.
- **N04** (nar): They never came. So Laboon started ramming the Red Line, trying to break through and find them himself.
- **N05** (nar): Then the twist: they didn't abandon him. The crew was wiped out in the Florian Triangle by poisoned weapons.
- **N06** (nar): Only Brook came back, with the Revive-Revive Fruit, as a skeleton, and drifted alone for fifty years.
- **N07** (nar): Before they died, they recorded one last song for Laboon, so it could still reach him.
- **N08** (nar): Then Luffy fought Laboon and painted a Jolly Roger on his head, promising a rematch, so Laboon finally stopped hitting the wall.
- **N09** (nar): And Brook joined that same crew, so the ship sailing back to Laboon is carrying the man who made him that promise.
- **N10** (nar): Laboon waited fifty years for one crew to come back.
- **N11** (nar): Now one ship is bringing both promises home.
- **N12** (nar): Follow for more anime, explained.

## Production notes

- **Status**: delivered as `videos/op07-laboon-50-years.mp4` (59.3 s, 61 MB).
- **Script**: 195 words, 12 lines; title card "50 YEARS FOR A PROMISE?!" / "WHY LABOON HITS THE RED LINE".
- **Voice**: Clancy, one take `audio/op07/raw/nar_a.mp3` (59.7 s), 1,087 credits; aligned to `audio/op07/nar_a/`, all 12 lines OK.
- **Music**: beatgen 62 s, seed 11, emotional; musicbed mix, voice -20.9 LUFS, music 9 dB under.
- **Built**: `art/oplaboon.js` (Laboon as a drawn card with keyed scars, Jolly Roger wipe, jaw, squash, tears, a blue fountain spout and a waterline splash; Brook, young Brook, Yorki, four Rumbar crewmen, Crocus, pre-timeskip Luffy), `p3d/laboonsets.js` (Twin Capes, Red Line, Rumbar deck, Florian Triangle, Thousand Sunny lawn, three open-sea sets), props violin, Tone Dial and paint brush, generator `episodes/gen/genop07.py` (48 shots).
- **User feedback**: baby Laboon sat on the pink rock ("Isnt on land / In water*"). Fixed: every whale now swims a third under the waterline with a splash ring, the rock ledge moved left, the Twin Capes shots put Laboon in open water beside the cape, and a beach umbrella that stood in front of him was moved away.
- **QA**: motioncheck 0 fails (density 1.64 acts/s, 48 shots); stagecheck 0; framecheck only intentional OFF on the whale's centre when the camera frames his head. Storyboard re-rendered twice; motion contact sheet of the RAM beat sent before the render.
- **Render**: 1,777 frames at 30 fps, 2 workers; the container restarted at frame 1,008 and `--dir` resumed it (the remaining frames took about 15 minutes).

Related: [series index](INDEX.md), [previous: op06-kuma](op06-kuma.md), [next: op08-free](op08-free.md), [pipeline](../../Pipeline/pipeline-overview.md)
