---
title: "JP20: FUJI IS A BREAKUP LETTER?!"
date: 2026-12-18
tags: [video, jp, in-progress]
aliases: ["FUJI IS A BREAKUP LETTER?!"]
---

# JP20: FUJI IS A BREAKUP LETTER?!

*The moon princess from the bamboo*

| | |
|---|---|
| Series | Japanese Myths |
| Status | in-progress |
| Source | Taketori Monogatari (The Tale of the Bamboo Cutter, 10th century, Japan's oldest surviving narrative): the old bamboo cutter Taketori no Okina finds a tiny girl in a shining stalk (about three inches tall) and gold in later stalks; she is grown in three months; five noble suitors are set impossible tasks (the Buddha's stone bowl, a jewelled branch from Horai, a fire-rat robe, a dragon's neck jewel, a swallow's cowrie) and all fail (Prince Kuramochi's fake branch is exposed when the craftsmen come for their pay; Otomo no Miyuki's ship is caught in a storm); the emperor courts her; she weeps at the moon and reveals she is from it; the emperor posts 2,000 soldiers; the moon people descend on a cloud and the guards lose their strength; she leaves the emperor a letter and an elixir of immortality and forgets earthly cares when the feather robe is put on her; he has both burned on the mountain nearest to heaven, named Fuji (read as 'fushi', no death, in the tale's wordplay), whose smoke is said to rise still. |
| Voices | mio (Nggzl2QAXh3OijoXD116), kon (N2lVS1w4EtoT3dr4eOWO) |
| Video | not rendered yet |
| Renderer | 3D hybrid (p3d) |
| Shots | 46 |
| Sets | fujiToday, fujiNight, bamboo, hut, court, stormSea, courtNight |
| Cast | mio, kon, jp20Potion, emperor, bambooCutter, moonPrincess, oldWife, princeA, princeB, princeC, princeD, princeE, jp20Jewel, archer3 |
| Music cues | koto, hush, legend, kototaiko, kotodread, taiko |
| Script | `episodes/jp20-kaguya.lines.json` |
| Shot generator | `episodes/gen/genjp20.py` |
| Shots file | `episodes/jp20-kaguya.shots.json` |

## Script (17 lines, 213 words)

- **L01** (mio): Kon, is it true Mount Fuji is named after a potion?
- **L02** (kon): A potion of eternal life, and the man who owned it burned it.
- **L03** (kon): A thousand years ago, a bamboo cutter found a glowing stalk with a tiny girl inside, the size of his thumb.
- **L04** (kon): In three months, Kaguya was Japan's most beautiful woman.
- **L05** (mio): Three months?!
- **L06** (kon): Five princes proposed, and she asked each for something impossible, like a dragon's jewel.
- **L07** (kon): One faked it and got caught. One sailed into a storm. All of them failed.
- **L08** (mio): She turned dating into a boss rush.
- **L09** (kon): Then the emperor fell for her, but every night she cried at the moon, because she was from there.
- **L10** (kon): On the full moon her people came to take her home. The emperor sent two thousand soldiers.
- **L11** (kon): The moon people floated down on a cloud, and every soldier froze.
- **L12** (kon): Before she left, she gave the emperor a letter and the potion, then put on a feather robe and forgot the Earth.
- **L13** (mio): So he drank it, right?
- **L14** (kon): He didn't want forever without her, so he burned it on the mountain closest to the moon.
- **L15** (kon): They named it Fuji, which sounds like no death, and its smoke still rises.
- **L16** (mio): So Japan's most famous mountain is a breakup letter?
- **L17** (kon): The most expensive one ever sent.

## Production notes

_Nothing logged yet. Add notes here; the build script keeps this section._

Related: [series index](INDEX.md), [previous: jp19-iwato](jp19-iwato.md), [pipeline](../../Pipeline/pipeline-overview.md)
- Story: the bamboo cutter finds a thumb-sized girl in a shining stalk; five princes fail her impossible tasks; the emperor; the moon people's cloud; the letter, the elixir and the feather robe; the emperor burns the elixir on the mountain closest to the moon (Fuji, "no death").
- Built: 7 sets (`p3d/kitsets20.js`: bamboo, hut, court, courtNight with the moon people's cloud, stormSea, fujiNight with fire and smoke column, fujiToday), 11 paper guests plus 7 extra guard variants (`art/jp20paper.js`), 4 drawn props (elixir jar, letter that burns, dragon's jewel and its cracking fake, feather robe). 46 shots from `episodes/gen/genjp20.py` with the JP19 host acting keys.
- Fixes after storyboard stills: stalk hidden by the cutter, head crops, fake jewel too small, cloud invisible against the moon glow and later behind the roof (now drifts down beside the moon), envoys washed out inside the cloud, oversized flash on the robe, dotted smoke (now 90 soft sprites). User note mid-build: crowds should not be identical, so guards and princes were varied.
- QA: motioncheck 0 fails (1.53 acts/s), frame_fit and storyboard checked. Render 2,606 frames in 45 min (3 workers, a few page crashes retried). Final 86.9 s, 77.7 MB, -14.3 LUFS, no black frames.
- Audio: ElevenLabs eleven_v4, Kon = Callum, Mio = Candy, 1,404 characters; music cc0_hot-spring-town via mix3.
