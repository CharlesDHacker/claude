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
| Shots | 42 |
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
- First real tour. Rivet rolls in with home-made cardboard horns; Zib corrects him and opens the green vortex. Stops: a Viking village on a fjord at dusk (plain iron caps with nose guards; a horned fighter gets grabbed by the horns: "HANDLES!"), the museum case with the one nearly complete Viking-age helmet (Norway, found 1943, spectacle guard, no horns), an 1820s painter's studio, the 1876 opera stage (the costume designer, a tenor in a horned helmet, a soprano in a winged one), the audience and the copies (book, movie poster, cartoon), the Bronze Age ceremony about 900 BC (horned bronze helmets with eye bosses, a lur), then the Vikings laughing at Rivet, and the callback on the 1876 stage.
- Audio: the script was recorded before the rename (expert = Alice, learner = Laura). The expert lines became Zib's, the learner lines Rivet's; "Vera!" was cut from the start of L01 in the silent gap before "I'm". No new ElevenLabs credits used.
- Built: `art/av01paper.js` (raider, shieldMaiden, oldJarl, hornedRaider, archaeologist, painter, tenor, soprano, designer, gent, lady, lady2, bronzePriest, bronzePriestess, lurPlayer; hats ironCap, hornHelm, operaHorns, wingHelm, veksoHelm, furCap, flatCap, beret, topHat, bonnet with thick tapered horns via `fatHorn`; props av01Helmet, av01X, av01Media, av01Canvas, av01Lur), `p3d/kitsetsav01.js` (fjord, museum, atelier, operaStage, bronzeBog), avDroid `horns` / `droop`.
- Fixes before the render: horns first drew as thin antlers (rebuilt as thick tapered horns); the lur on the player's back clipped above the card (made a separate prop at the mouth); the shield hid behind the body; several shots pushed Zib or Rivet out of frame.
- Transitions: flash, spin, portal into the vortex, reveal out of the museum helmet, ink swipe, portal into the painting, spin, smoke swipe, whip.
- QA: motioncheck 0 fails (42 shots, 1.67 acts/s); render 2,247 frames in 27 min (a few page crashes retried); final 74.9 s, 60 MB, -14.1 LUFS, no black frames; TikTok copy 22 MB. Music: cc0_happy-adventure.
