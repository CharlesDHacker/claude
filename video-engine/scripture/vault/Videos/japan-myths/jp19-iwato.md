---
title: "JP19: THE SUN WAS SAVED BY A PARTY?!"
date: 2026-12-16
tags: [video, jp, in-progress]
aliases: ["THE SUN WAS SAVED BY A PARTY?!"]
---

# JP19: THE SUN WAS SAVED BY A PARTY?!

*Amaterasu and the Heavenly Rock Cave*

| | |
|---|---|
| Series | Japanese Myths |
| Status | in-progress |
| Source | Kojiki (712), Book 1, and Nihon Shoki (720): Susanoo's rampage, Amaterasu hides in Ama-no-Iwato, the eight million gods' plan (long-crowing birds, the mirror and jewels on a sakaki tree, Ame-no-Uzume's dance on an upturned tub, Ame-no-Tajikarao pulls her out, Futodama stretches the rope behind her), Susanoo expelled from heaven. Shimenawa and kagura are traditionally traced to this story; Amano Iwato Shrine in Takachiho, Miyazaki, worships the cave. |
| Voices | mio (Nggzl2QAXh3OijoXD116), kon (N2lVS1w4EtoT3dr4eOWO) |
| Video | not rendered yet |
| Renderer | 3D hybrid (p3d) |
| Shots | 37 |
| Sets | caveParty, ropeShrine, heaven, heavenStorm, caveDay, darkWorld, caveEmpty, caveInside, caveCrack, caveOpen |
| Cast | dancer, godA, godB, godC, godD, mio, kon, sunGoddess, stormGod, jp19Horse, jp19Rooster, strongGod |
| Music cues | taiko, koto, kotodread, hush, legend, kotohope |
| Script | `episodes/jp19-iwato.lines.json` |
| Shot generator | `episodes/gen/genjp19.py` |
| Shots file | `episodes/jp19-iwato.shots.json` |

## Script (17 lines, 214 words)

- **L01** (mio): Kon, why do shrines tie a giant rope across the door?
- **L02** (kon): Because the sun once ran away. And a party got her back.
- **L03** (kon): The sun goddess Amaterasu had a little brother, the storm god Susanoo. He was a nightmare.
- **L04** (kon): He smashed her rice fields, then dropped a horse through her roof.
- **L05** (mio): A horse?!
- **L06** (kon): So she hid in a cave behind a boulder, and the whole world went dark.
- **L07** (kon): No sun. No rice. Evil crawled out of the dark.
- **L08** (kon): Eight million gods met to fix it. Their plan? The loudest party in history, outside her door.
- **L09** (kon): Roosters crowed. A mirror hung on a tree. Then the goddess Uzume danced on a tub so wildly, every god fell over laughing.
- **L10** (mio): They beat darkness with a dance party?
- **L11** (kon): Inside, Amaterasu wondered why anyone was laughing, and opened the door a crack.
- **L12** (kon): Uzume said, there's a goddess out here brighter than you.
- **L13** (kon): She leaned out to look, and saw herself in the mirror.
- **L14** (kon): The strongest god pulled her out, and another tied a rope across the cave so she could never hide again.
- **L15** (kon): Shrines still hang that rope today. Her brother? Kicked out of heaven.
- **L16** (mio): So the rope is there to stop the sun running away again?
- **L17** (kon): Exactly. And nobody has invited her brother to a party since.

## Production notes

- **Status (2026-12-16):** built and timed on a stand-in track; waiting for the voice (ElevenLabs credits reset January 9).
  Script passes `tools/voice_budget.py` (1,401 characters, about 87 s). Animatic sent to the user (12 fps, music and effects, captions).
- **Kon and Mio keep their designs** (art/toon.js). New for them: the host acting layer in `p3d/engine3d.js` (`hostKeys`) and
  `art/toon.js` (`hostBody`): pose keys snap on a spring with anticipation and overshoot (`snap: 1`), `ek` word-timed expressions,
  `ak` body actions (jump, hop, laugh, dance, spin, shiver, lean, shrink, bounce; Kon: paw, wag), new gestures (gasp, laugh,
  present, shush, raise, facepalm, wave, cheer, dance, clap, cover, hug).
- **Sets** (`p3d/kitsets19.js`): heaven (gold sun, paddies, hall, cloud sea), heavenStorm (violet, rain, lightning, flattened
  paddies, roof hole), darkWorld (dead paddies and trees, broken huts, blinking eyes, wisps), caveParty / caveEmpty / caveDay /
  caveCrack / caveOpen (cliff, round stone that rolls with `o.roll`, sakaki tree with the mirror and jewels, tub stage, bonfires,
  sunlight blade, rope), caveInside (her halo and light seams), ropeShrine (a hall with a giant twisted rope and paper zigzags).
- **Guests** (`art/jp19paper.js`, JP18 guest style): sun goddess (gold halo via actor `halo`), storm god, dancer, strongest god,
  a four-scheme crowd; `jp19Rooster` (crows on `crow` keys) and `jp19Horse` (falling, panicking) as draw actors.
- **Shots:** `episodes/gen/genjp19.py`, 37 shots, mean 2.2 s. `tools/frame_fit.py` checks every actor against the 9:16 frame.
- **Sound:** `tools/mix3.py` now falls back to the recorded CC0 library (`audio/sfx4`, alias table `REC`); animatic bed
  cc0_hot-spring-town; `MIX_NOVOICE=1` leaves the stand-in voice out.
- **To finish:** record Kon (Callum) and Mio (Candy) as one take each, split into `audio/jp19/lines`, rerun the timeline with
  that folder, full render at 30 fps (`--workers 2`, memory), mix, encode under 100 MB.

Related: [series index](INDEX.md), [previous: jp18-tsuna](jp18-tsuna.md), [pipeline](../../Pipeline/pipeline-overview.md)
