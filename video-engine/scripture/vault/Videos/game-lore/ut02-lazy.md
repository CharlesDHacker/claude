---
title: "UT02: THE LAZIEST BOSS IS THE HARDEST?!"
date: 2026-12-23
tags: [video, ut, published]
aliases: ["THE LAZIEST BOSS IS THE HARDEST?!"]
---

# UT02: THE LAZIEST BOSS IS THE HARDEST?!

*How a skeleton in slippers became impossible to beat*

| | |
|---|---|
| Series | Game Lore |
| Status | published |
| Source | The pixel role-playing game's fan wiki, checked 2026-12-23 (the lazy skeleton's page, his battle page, his brother's page). Listed as the easiest enemy: 1 health, 1 attack, 1 defense. Naps at his posts; his brother tells him he gets lazier every day. Final boss only on the route where the player has wiped out everybody. Unlike the other fights he attacks first, with his strongest attack. He dodges every swing (more than twenty). His hits take 1 health per frame. Halfway he offers mercy; accepting it kills you. When you come back he counts how often you died. His special attack is doing nothing: he never ends his turn, until he falls asleep. The player pushes the box to the FIGHT button, he dodges that swing too, and the next one ends it in a single hit. |
| Voices | nar (Clancy) |
| Video | `videos/ut02-lazy-tiktok.mp4` (66.6 s, 20 MB) |
| Script | `episodes/ut02-lazy.lines.json` |

## Script (14 lines, 200 words)

- **N01** (nar): This skeleton is the weakest enemy in his game, and he's also the hardest boss in the entire game.
- **N02** (nar): One health. One attack. One defense. A sneeze could end him.
- **N03** (nar): And he's so lazy, he naps at work, and his brother yells at him every single day.
- **N04** (nar): But if you wipe out everyone he loves, he finally gets up. And he cheats.
- **N05** (nar): Every other boss lets you go first. He opens with his strongest attack.
- **N06** (nar): So you swing back, and he just steps aside. Who does that?
- **N07** (nar): And sure, his hits only do one damage. Thirty times a second.
- **N08** (nar): Halfway through, he gets tired, so he offers to be friends. Say yes, and you're dead.
- **N09** (nar): And when you come back, he's counting your deaths. To your face.
- **N10** (nar): But if you survive all that, he finally uses his special attack. Nothing. He does nothing.
- **N11** (nar): It's his turn, and he's never going to end it. So you both just stand there. For minutes.
- **N12** (nar): Until he falls asleep. So you sneak over to the fight button, and swing. He still dodges it!
- **N13** (nar): So you swing again. One hit. That's all it takes.
- **N14** (nar): The hardest boss ever, beaten by a nap. His brother did warn him.

## Production notes

First game video in the cut-out look, narrator only. Page `cutout/ut02.html` (33 shots), cast `cutout/ut02cast.js` (from the fan wiki's official art), sets `cutout/ut02sets.js`, sound `cutout/ut02.sfx.json`.

- Skeleton faces have their own painter (`bface` in the cast file): black sockets with a white dot, bone lids for the mood, teeth that always show. Eyes: calm, half, sleepy, closed, happy, wink, squint, wide, empty, glow.
- Hands in pockets: pose `POCK` (`pk: 1`); every other pose of his must set `pk: 0`, which the `z()` helper does.
- Three new transitions in `stage.js`: `box` (the white-bordered battle box opens on the next scene), `slash` (a sword cut splits the old picture), `blink` (eyelids close and open).
- The first portal opens out of his glowing eye. The kid flying past covered that eye at first, so the kid now leaves the picture earlier.
- The big joke is the hard cut from the special attack to nothing: no transition, no movement, one cricket.
- Real names are only in the voice (`capw` swaps the caption words).

Related: [series index](INDEX.md), [previous: ut01-undyne](ut01-undyne.md), [next: ut03-puff](ut03-puff.md), [pipeline](../../Pipeline/pipeline-overview.md)
