---
title: "OP10: GROWN AS KIDS?!"
date: 2026-12-13
tags: [video, op, in-progress]
aliases: ["GROWN AS KIDS?!"]
---

# OP10: GROWN AS KIDS?!

*The government's clone soldiers*

| | |
|---|---|
| Series | One Piece Explained |
| Status | in-progress |
| Source | One Piece: Reverie (ch. 956) ends the Warlords; Seraphim ch. 1059-1065, Egghead arc ch. 1061-1120. |
| Voices | nar (Clancy) |
| Video | not rendered yet |
| Renderer | 2D canvas |
| Shots | 30 |
| Script | `episodes/op10-clones.lines.json` |
| Shots file | `episodes/op10-clones.shots.json` |

## Script (10 lines, 191 words)

- **N01** (nar): The World Government lost its seven strongest pirates, so it grew new ones, as little kids.
- **N02** (nar): The Warlords were seven pirates the government paid to fight on its side, until the world's kings voted to end the whole system.
- **N03** (nar): But Dr. Vegapunk had already found a way to copy a person from their lineage factor, the One Piece version of DNA.
- **N04** (nar): So he cloned the Warlords as children: S-Hawk from Mihawk, S-Snake from Hancock, S-Shark from Jinbe, and S-Bear from Kuma.
- **N05** (nar): And because a Devil Fruit's power lives in that same lineage factor, every clone got the original's power for free.
- **N06** (nar): Then he went further and mixed in the blood of the Lunarians, a race everyone thought was extinct, so the kids grew black wings, burst into flames, and became almost impossible to hurt.
- **N07** (nar): Here's the catch: they don't obey a captain, they obey whoever holds the highest authority chip.
- **N08** (nar): At Egghead, control of them changed hands in the middle of the fight, until one of the Five Elders arrived, outranked everyone, and took them straight back.
- **N09** (nar): Most governments recruit their soldiers. This one grew them.
- **N10** (nar): Follow for more anime, explained.

## Production notes

- **Built in Blender** (`tools/blender/op09_render.py`): 30 shots, 61.5 s, 24 fps, rendered at half size with 6 samples. New looks painted in `tools/rickcard.py` (four clone kids, the scientist, elder silhouettes).
- **User feedback this round:** detailed clothes and sets, never low poly; wings redrawn with layered feathers; fire behind their backs, not on the hair; the girl gets a feminine face, parted hair, star eyes and snake earrings; no cheek "smile lines" on the swordsman; his real sword as a 3D model carried over his shoulder; no backpack on the scientist; legs joined to the body; detailed hero buildings instead of generic filler.
- **Atmosphere pass** from the reference creator (`docs/creator-atmosphere.md`): per-set colour finish (haze from the mist pass, bloom, colour balance, vignette, shallow depth of field) and a living world: buildings bounce and light up on the beat, rings spin, traffic lights cycle, lab capsules pulse and bubble.
- **Render:** two workers, then a fix-up pass re-rendered the 9 shots done before the 3D sword landed. **Encode:** 51 MB.
- **Voice:** one ElevenLabs take, 1,119 credits.

Related: [series index](INDEX.md), [previous: op09-duel](op09-duel.md), [next: op11-toilet](op11-toilet.md), [pipeline](../../Pipeline/pipeline-overview.md)
