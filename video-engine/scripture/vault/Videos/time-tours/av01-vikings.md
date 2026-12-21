---
title: "AV01: VIKINGS NEVER WORE HORNS?!"
date: 2026-12-20
tags: [video, av, in-progress]
aliases: ["VIKINGS NEVER WORE HORNS?!"]
---

# AV01: VIKINGS NEVER WORE HORNS?!

*Zib's Time Tours 1: the horned helmet (Zib the alien expert, Rivet the robot learner)*

| | |
|---|---|
| Series | Zib's Time Tours |
| Status | in-progress |
| Source | Viking-age helmets were rounded iron caps, some with nose or spectacle guards; the Gjermundbu helmet (Norway, 10th century, found 1943) is the only reasonably complete Viking-age helmet found, with no horns. Horned helmets on 'Vikings' spread through 19th-century Romantic art and illustration (e.g. Gustav Malmström's Frithiof's Saga illustrations, 1820s) and became iconic with Carl Emil Doepler's costumes for the first Bayreuth staging of Richard Wagner's Der Ring des Nibelungen (1876), which used horned and winged helmets. Real horned helmets from Scandinavia date to the Nordic Bronze Age (the Veksø helmets, c. 900 BC), used ritually, roughly 1,700-2,000 years before the Viking Age (c. 793-1066). |
| Voices | zib (Xb7hH8MSUJpSbSDYk0k2), rivet (FGY2WhTYpPnrIDTdsKH5) |
| Video | not rendered yet |
| Renderer | 3D hybrid (p3d) |
| Shots | 43 |
| Sets | shipDeck, fjord, museum, atelier, operaStage, bronzeBog |
| Cast | avDroid, mio, av01Helmet, av01X, av01Media, avVortex, raider, hornedRaider, archaeologist, painter, av01Canvas, tenor, soprano, designer |
| Music cues | hush, viking, koto, opera, ritual |
| Script | `episodes/av01-vikings.lines.json` |
| Shot generator | `episodes/gen/genav01.py` |
| Shots file | `episodes/av01-vikings.shots.json` |

## Script (15 lines, 172 words)

- **L01** (rivet): I'm ready for the Vikings! Look, I made horns!
- **L02** (zib): Correction. Take those off. Vikings never wore horned helmets.
- **L03** (rivet): What?! But every cartoon, every movie, every sports team has them!
- **L04** (zib): Real Viking helmets were plain iron caps. In a sword fight, horns are just handles for your enemy.
- **L05** (zib): Archaeologists have found only one nearly complete Viking helmet, in Norway, in 1943. No horns.
- **L06** (rivet): Then who gave them horns?
- **L07** (zib): Painters started it in the eighteen hundreds. Then an opera made it stick.
- **L08** (zib): In 1876, Wagner's costume designer put horns and wings on his Viking heroes, so they'd look wild on stage.
- **L09** (zib): Audiences loved it. Then books copied it, then movies, then cartoons, and now, you.
- **L10** (rivet): So the Viking look came from a theater costume?!
- **L11** (zib): And real horned helmets did exist up north, about two thousand years before the Vikings, for ceremonies.
- **L12** (rivet): So the horns are older than the Vikings?
- **L13** (zib): By a lot. A Viking would've laughed at you.
- **L14** (rivet): Fine. I'll take them off.
- **L15** (zib): Keep them. You look exactly like an opera singer from 1876.

## Production notes

_Nothing logged yet. Add notes here; the build script keeps this section._

Related: [series index](INDEX.md), [previous: av00-observer](av00-observer.md), [pipeline](../../Pipeline/pipeline-overview.md)
- Re-render (user: "When it mentions 1943 it bugs", "The clapping gets anno", "Alot of the audio is screwed up", "just give me only the tiktok copy"): `align_split.py` drops digits, so "1943" and "1876" were missing from the alignment text and the cuts slipped: "No horns." ended up at the start of L07 and L15 lost "1876". Re-split with the numbers spelled out, merged the number words back into one caption token ("1943", "1876", "2,000") so captions line up, replaced the three quick cuts round "1943" with one steady helmet shot ("NO HORNS" on Rivet's drooping horns), removed the helmet glow (it rendered as a dark smudge), and cut the crowd cheers from five to one quiet one. The first re-render crashed at frame 1083 with 3 workers; resumed from the saved frames with 2 workers. Final 75.1 s, -14.2 LUFS, TikTok copy 22 MB.
- Rule for later: spell numbers out in the alignment text (or use number words in `say`) before running `align_split.py`; deliver only the TikTok copy from now on.
