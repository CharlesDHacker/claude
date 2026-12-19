---
title: "JP22: MOMOTARO WASN'T BORN FROM A PEACH?!"
date: 2026-12-19
tags: [video, jp, in-progress]
aliases: ["MOMOTARO WASN'T BORN FROM A PEACH?!"]
---

# JP22: MOMOTARO WASN'T BORN FROM A PEACH?!

*Momotaro, the Peach Boy, and the older version*

| | |
|---|---|
| Series | Japanese Myths |
| Status | in-progress |
| Source | Momotaro (Peach Boy), Japanese folk tale. Standard version (fixed in Meiji-era school readers, late 19th century): an old woman washing clothes in a river finds a giant floating peach; at home the couple cut it open and a baby boy emerges; he grows strong and sets out with kibi-dango (millet dumplings) to fight the oni of Onigashima, recruiting a dog, a monkey and a pheasant with one dumpling each; they defeat the oni and return with treasure. Older Edo-period variants (the kaishun-gata, rejuvenation type) have the old couple eat the peach, become young again, and conceive Momotaro normally. |
| Voices | mio (Nggzl2QAXh3OijoXD116), kon (N2lVS1w4EtoT3dr4eOWO) |
| Video | not rendered yet |
| Renderer | 3D hybrid (p3d) |
| Shots | 37 |
| Sets | village, farmhouse, peachRoad, oniIsle, classroom |
| Cast | jp22Peach, mio, kon, oldWoman, oldMan, babyMomo, momotaro, jp22Dango, jp22Banner, oniRed, oniGreen, oniBlue, jp22Dog, jp22Monkey |
| Music cues | koto, kotodread, taiko |
| Script | `episodes/jp22-momotaro.lines.json` |
| Shot generator | `episodes/gen/genjp22.py` |
| Shots file | `episodes/jp22-momotaro.shots.json` |

## Script (15 lines, 182 words)

- **L01** (mio): Kon, Momotaro was born from a giant peach, right?
- **L02** (kon): In the version you know. The older one is way weirder.
- **L03** (kon): An old woman was washing clothes in a river, when a giant peach came floating by.
- **L04** (kon): At home they cut it open, and a baby boy jumped out. They named him Momotaro, Peach Boy.
- **L05** (kon): He grew up strong, packed millet dumplings, and set off to fight the demons of Onigashima.
- **L06** (kon): On the way, he hired a dog, a monkey, and a pheasant, and paid each of them one dumpling.
- **L07** (mio): He hired an army with snacks?!
- **L08** (kon): And it worked. They stormed the island, beat the demons, and sailed home with their treasure.
- **L09** (mio): So where's the weird part?
- **L10** (kon): In the older versions, nobody cuts the peach. The old couple eats it.
- **L11** (kon): And it makes them young again. Then they have a baby the normal way.
- **L12** (mio): The peach was a youth potion?!
- **L13** (kon): In the late eighteen hundreds, school textbooks swapped in the baby inside the peach, to keep it kid friendly.
- **L14** (mio): So the real Momotaro story was too spicy for school?
- **L15** (kon): Even the demons blushed.

## Production notes

_Nothing logged yet. Add notes here; the build script keeps this section._

Related: [series index](INDEX.md), [previous: jp21-kappa](jp21-kappa.md), [pipeline](../../Pipeline/pipeline-overview.md)
- Story: the famous Momotaro (giant peach, baby inside, millet dumplings hire a dog, a monkey and a pheasant, the oni of Onigashima beaten) and the twist: in older Edo versions the old couple eats the peach, turns young and has the baby the normal way; late-1800s school readers swapped in the peach birth.
- First episode built around the new match-cut transitions (`p3d/engine3d.js`): portal into the floating peach, reveal out of the peach on the cutting board, spin into grown-up Momotaro, portal into a dumpling, flash to the island, leaf swipe, pheasant-wing swipe, ink-brush swipe, cloud swipe, flash for "young again", whip to the schoolroom, portal into the textbook picture, smoke and cloud swipes: 14 special transitions, no two in a row the same.
- Built: 4 new sets (`p3d/kitsets22.js`: farmhouse, peachRoad, oniIsle, classroom; `road` was already taken by another set) plus JP21's village river; cast in `art/jp22paper.js` (old couple, the same couple young again in the same clothes, baby, Momotaro, four different oni, teacher, two pupils; drawn dog, monkey, pheasant; peach that cuts open and gets bitten, dumplings, treasure cart, textbook, banner). Shot helpers moved to `episodes/gen/shotkit.py` (auto 9:16 camera fit) for every new episode.
- QA: motioncheck 0 fails (37 shots, 1.09 acts/s); render 2,121 frames in 36 min; final 70.7 s, 66.4 MB, -13.9 LUFS, no black frames; TikTok copy 19.9 MB.
- Audio: ElevenLabs eleven_v4, Kon = Callum, Mio = Candy, 1,213 characters (about 3,280 left this month).
