---
title: "ES03: LOCKED IN ALCATRAZ?!"
date: 2026-12-22
tags: [video, es, published]
aliases: ["LOCKED IN ALCATRAZ?!"]
---

# ES03: LOCKED IN ALCATRAZ?!

| | |
|---|---|
| Series | How You'd Escape |
| Status | published |
| Voices | nar (Clancy) |
| Video | `videos/es03-alcatraz-tiktok.mp4` (62.3 s, 19 MB) |
| Script | `episodes/es03-alcatraz.lines.json` |

## Script (12 lines, 206 words)

- **L01** (nar): You're locked up on Alcatraz, and the wall is the easiest part of getting out.
- **L02** (nar): First, you dig around your air vent with sharpened spoons from the cafeteria.
- **L03** (nar): Too slow? Build a drill out of a broken vacuum cleaner, and have your buddy play accordion over the noise.
- **L04** (nar): Guards check the beds all night, so leave them a head. Plaster, paint, and real human hair.
- **L05** (nar): Then squeeze through the wall, climb to the roof, and sneak down to the water with a raft made of prison raincoats.
- **L06** (nar): One guy couldn't get his vent open in time, so he got left behind, and told the FBI the whole plan.
- **L07** (nar): Sharks? The ones in that bay aren't interested in you. The fifty-four degree water is.
- **L08** (nar): Then the twist: what saves you is the clock. Scientists simulated the tides, and if you launch too early, you're dragged out into the Pacific.
- **L09** (nar): Leave right before midnight, and you could wash up by the Golden Gate Bridge.
- **L10** (nar): Nobody ever found the three men who tried it. But six months later, another prisoner really did swim to shore.
- **L11** (nar): Some teenagers found him half frozen, and he got sent right back.
- **L12** (nar): So getting off Alcatraz was possible. Staying off was the hard part.

## Production notes

- Look: ink3d. Page `ink3d/es03.html` (43 shots keyed to `ink3d/es03.words.json`), prison, roof, sea and bridge sets plus props in `ink3d/rock.js`, new poses in `ink3d/poses.js`, plain people in `ink3d/cast.js` (`kind: 'plain'`). Rendered with `node ink3d/rec.js es03.html <dir> --secs 62.34 --workers 4`, sound from `ink3d/es03_audio.py` (no music).
- Version 2 (2026-12-23), after "Our video looks very dull": second ink3d look, mastered voice, music removed. See the [feedback log](../../Log/feedback-and-decisions.md).
- Facts and how sure we are of each: `episodes/es03-alcatraz.script.md`. The real prisoners are not named, and the video never says the three made it.
- Voice: one Clancy take, 1,125 credits. Two earlier runs were refused by the server and cost nothing.
- Built on stand-in word times first, so the picture was ready before the voice. The real word times went in without changing a shot.
- Lessons: a light near the lens burns out a face that stands closer than the set, so turn it down per shot; cut a few bars out of a grille when a face must read through it; a sign needs clear sky above the hair, also at the top of a jump.

Related: [series index](INDEX.md), [previous: es02-avalanche](es02-avalanche.md), [pipeline](../../Pipeline/pipeline-overview.md)
