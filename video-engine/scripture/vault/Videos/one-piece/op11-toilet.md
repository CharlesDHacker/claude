---
title: "OP11: 10 HOURS ON THE TOILET?!"
date: 2026-12-14
tags: [video, op, in-progress]
aliases: ["10 HOURS ON THE TOILET?!"]
---

# OP11: 10 HOURS ON THE TOILET?!

*The worst power to have in real life*

| | |
|---|---|
| Series | One Piece Explained |
| Status | in-progress |
| Source | One Piece: Impel Down arc (ch. 525-549). Warden's schedule: about 10 hours a day in the bathroom from eating poisoned food, 8 hours asleep, about 4 hours of work (ch. 537, 544). His strongest poison corrodes stone and spreads to whatever it touches (ch. 547). Fruit rules: all taste terrible, users cannot swim, standing water such as a bath weakens them (SBS vol. 41). |
| Voices | nar (Clancy) |
| Video | not rendered yet |
| Renderer | 2D canvas |
| Shots | 23 |
| Script | `episodes/op11-toilet.lines.json` |
| Shots file | `episodes/op11-toilet.shots.json` |

## Script (11 lines, 205 words)

- **N01** (nar): The scariest prison warden in One Piece has poison that eats through stone, and he spends ten hours a day stuck on the toilet.
- **N02** (nar): Every Devil Fruit already comes with a terrible deal: it tastes like garbage, and you can never swim again, because even a bathtub drains your strength.
- **N03** (nar): But some powers are worth it, like the Op-Op Fruit, which lets Law pull out a beating heart and put it back.
- **N04** (nar): Then there's Magellan, who ate the Venom-Venom Fruit, so his whole body makes poison strong enough to beat Luffy in a single fight.
- **N05** (nar): He's immune to it, but here's the thing: he loves the taste, so he pours poison on every meal.
- **N06** (nar): His stomach hates it, so the warden of the world's greatest prison gets diarrhea every single day.
- **N07** (nar): That's ten hours on the toilet and eight hours asleep, leaving about four hours of actual work.
- **N08** (nar): Seventy hours a week in the bathroom is almost double a full-time job.
- **N09** (nar): And in real life it gets worse, because his poison spreads to anything it touches, so no handshakes, no pets, and no cooking for anyone.
- **N10** (nar): Magellan can stop any prisoner alive from escaping. He just can't escape the bathroom.
- **N11** (nar): Follow for more anime, explained.

## Production notes

- **Built:** the poison warden and the surgeon as duel-style cards (`tools/rickcard.py`, rigged in `tools/blender/op09_render.py`), after an image-model warden, a detailed code paint and a chibi cutout were all rejected. New sets in `tools/blender/op11_sets_a.py` and `op11_sets_b.py`: prison hall, toilet stall, schedule clock, fruit stage, bathtub, dinner table, home.
- **Audio:** one narration take (Clancy, 61.7 s, 1,149 credits), split by line; chill music bed at 108 BPM, 9 dB under the voice; final mix at -14 LUFS.
- **Render:** 1,511 frames at 75% resolution, 16 samples, about 15 to 36 s a frame. It took about 15 hours of wall time because the container was shut down six times.
- **Why it kept dying:** the cloud container stops a few minutes after a turn ends unless a background task is running. Keep a background wait running for the whole render and start a new one each time it hits its 2-hour limit. `build/resume.sh` restarts an unfinished render; frames already converted to JPEG count as done (`OP09_DONEJPG`).
- **Known flaw:** a comment swallowed the line that keys each character's size, hop and squash, so the first 1,152 frames have no hops or squash and ignore the cast scale. The last 359 frames were rendered after the fix. The user approved the look from previews of the first part.
- **QA:** contact sheet of the final file checked (20 frames), no black frames, 62.96 s, 36.5 MB, -14.2 LUFS.
- **User feedback:** "This is good keep it up", "This is great dawg keep up this quality".

Related: [series index](INDEX.md), [previous: op10-clones](op10-clones.md), [next: op12-rubber](op12-rubber.md), [pipeline](../../Pipeline/pipeline-overview.md)
