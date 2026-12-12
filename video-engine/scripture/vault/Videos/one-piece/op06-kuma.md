---
title: "OP06: NOTHING HAPPENED… TWICE?!"
date: 2026-12-10
tags: [video, op, published]
aliases: ["NOTHING HAPPENED… TWICE?!"]
---

# OP06: NOTHING HAPPENED… TWICE?!

*Why Kuma tested Zoro*

| | |
|---|---|
| Series | One Piece Explained |
| Status | published |
| Source | One Piece: Thriller Bark (ch. 485, anime ep. 377, 'nothing happened'); ch. 1097 (Kuma's past in the Sorbet Kingdom). |
| Voices | nar (Clancy) |
| Video | `videos/op06-kuma-nothing-happened.mp4` (63.6 s, 68 MB) |
| Renderer | 3D hybrid (p3d) |
| Shots | 50 |
| Sets | tbblood, thrillerbark, sorbet |
| Cast | zoro@hurt, kuma, kumaPriest, zoro@tb, luffy@tb, pawBubble, sanji@tb, elder1, elder2, elder3 |
| Music cues | emotional |
| Script | `episodes/op06-kuma.lines.json` |
| Shot generator | `episodes/gen/genop06.py` |
| Shots file | `episodes/op06-kuma.shots.json` |

## Script (14 lines, 210 words)

- **N01** (nar): Zoro's most famous moment was a test, and Kuma only chose it because he'd already passed it himself.
- **N02** (nar): At Thriller Bark, Kuma came for Luffy's head, so Zoro bowed and offered his own instead.
- **N03** (nar): Kuma pushed all of Luffy's pain and exhaustion out of his body, into one giant paw-shaped bubble.
- **N04** (nar): Touch it, he said, and you take every bit of it.
- **N05** (nar): Zoro grabbed it, and Luffy's whole battle hit him at once.
- **N06** (nar): When Sanji found him, he was standing in a pool of his own blood, and all he said was: nothing happened.
- **N07** (nar): Then the twist: chapter ten ninety-seven shows Kuma doing the exact same thing, years earlier.
- **N08** (nar): Back in the Sorbet Kingdom, he was a gentle priest, and the elderly came to him in pain.
- **N09** (nar): So he pulled their pain out as bubbles, and instead of throwing it away, he took it into his own body.
- **N10** (nar): And he kept it secret, so nobody knew what it cost him.
- **N11** (nar): That's why he tested Zoro with it: he knew that agony, so when Zoro stayed standing, Kuma knew his loyalty was real and let the crew go.
- **N12** (nar): Zoro took one man's pain and said nothing happened.
- **N13** (nar): Kuma took everyone's, and never said anything at all.
- **N14** (nar): Follow for more anime, explained.

## Production notes

- **Delivered** 2026-12: 63.6 s, 68 MB. Render took 2,768 s for 1,907 frames (2 workers).
- **New cast** in `art/opkuma.js`: Kuma (spotted cap, cross emblem on the coat), priest Kuma, Zoro with haramaki and three real 3D katanas on the hip, hurt Zoro (blood streaks, torn rag), Luffy and Sanji in their Thriller Bark outfits, three Sorbet elders. Drawn paw bubble `pawBubble` with pain glow and pop.
- **New sets** in `p3d/kumasets.js`: `thrillerbark`, `tbblood` (patchy blood pools, not a red carpet), `sorbet` (church with bell tower and dome, metal house, palms, gate).
- **New acts**: `bow`, `grab`, `stagger`, plus a `lean` track.
- **Fixes along the way**: haramaki missing then too tall; Kuma's emblem oversized; foreground rubble blocked Zoro; keyed `h` crashed framecheck; `@came` didn't resolve, so `@elderly+0.35` was used instead.
- **QA**: motioncheck 0 fails at 1.12 acts/s; framecheck EDGE warnings only on close-ups; stagecheck FIGHT on "battle" in N05.1 accepted (pain landing, no fight).
- **Audio**: Clancy narrator (first video with him); beatgen emotional, seed 6; voice -22.9 LUFS, music -31.9.
- **User feedback**: asked for a title after delivery, then for the next idea.

Related: [series index](INDEX.md), [previous: op05-beasts](op05-beasts.md), [next: op07-laboon](op07-laboon.md), [pipeline](../../Pipeline/pipeline-overview.md)
