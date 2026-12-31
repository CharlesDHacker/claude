---
title: "Voices and credits"
date: 2026-12-10
tags: [pipeline, voice, elevenlabs]
---

# Voices and credits

- **Narrator (One Piece, from OP06)**: Clancy, voice id `FLpz0UhC9a7CIfUSBo6S`, model eleven_v4, `generations_count 1`. Chosen after the user said the old narrator "sucks" and isn't entertaining.
- Earlier narrators are stored in each episode's `voices` field (see the episode notes).
- **Never repeat a generation to retry.** Every call spends credits. Keep the best usable take.
- Record the whole script as one take, then split it with `tools/align_split.py` (PocketSphinx forced alignment). Add new proper nouns to its EXTRA dictionary (kuma, zoro, sorbet, laboon, rumbar, florian, revive, brook so far).
- Download host that works: elevenlabsusercontent.com and storage.googleapis.com. `api.us.elevenlabs.io` is blocked.

## Credit log

| When | Spent | Balance after |
|---|---|---|
| Before OP06 voice | | 1,714 used of 10,000 |
| OP07 narration take | 1,087 | about 7,200 left |
| OP08 narration take (316 words, 98 s) | 1,785 | about 5,400 left |
| OP09 narration take (210 words, 65.4 s) | 1,183 | 4,231 left |
| OP09 island add-on take (56 words, 17.4 s) | 310 | 3,921 left |
| OP10 narration take (192 words, 59.2 s) | 1,119 | 2,802 left |
| Image tests for the warden (rejected) | about 200 | about 2,600 left |
| OP11 narration take (205 words, 61.7 s) | 1,149 | 1,449 left |
| OP12 narration take (175 words, 54.3 s) | 1,018 | about 430 left (resets about January 10) |
| New account (2026-12-18), JP19 Kon + Mio takes | 1,401 | about 8,600 left |
| ES01 sealed pyramid, Clancy, one take (852 characters, 48.2 s) | 852 | about 12 left (resets January 15, 2027) |
| New account (2026-12-22), ES02 avalanche, Clancy, one take (1,038 characters, 61.8 s) | 1,038 | about 8,960 left of 10,000 |
| ES03 Alcatraz, Clancy, one take (1,125 characters, 63.4 s). Two earlier runs were refused with server error 411 and cost nothing | 1,125 | about 7,840 left of 10,000 |
| HO01 attic: Clancy (1,171), Callum as the man (117), Eric as the officer (43), one take each | 1,331 | about 6,500 left of 10,000 |
| HO01 version 2: CJ storyteller narration, one take (1,163), 30 s eerie drone (100). The man and the officer reuse the first take | 1,263 | about 5,240 left of 10,000 |
| JP23 One-Inch Boy: Kon (985) and Mio (245), one take each | 1,230 | about 4,010 left of 10,000 |
| JP24 Kachi-kachi Yama: Kon (898) and Mio (280), one take each | 1,178 | about 2,835 left of 10,000 |
| OP13 clown emperor: narrator (Clancy), one take | 1,204 | about 1,631 left of 10,000 |
| UT02 laziest boss: narrator (Clancy), one take | 1,084 | about 547 left of 10,000 |
| New account (2026-12-24; 1,087 were already used). JP25 living teapot: Mio (292) and Kon (832), one take each | 1,124 | about 7,789 left of 10,000 |
| OP14 bad drawing: narrator (Clancy), one take | 1,347 | about 6,442 left of 10,000 (resets January 24, 2027) |
| JP26 farting bride: Mio (328) and Kon (978), one take each | 1,306 | about 5,136 left of 10,000 |
| UT04 shed jail: narrator (Clancy), one take. Not used, the video was shelved | 1,358 | about 3,778 left of 10,000 |
| OP15 man in a treasure chest: narrator (Clancy), one take | 1,476 | about 2,302 left of 10,000 (resets January 24, 2027) |
| JP27 samurai Santa + 3,000 followers: Mio (474) and Kon (555), one take each | 1,029 | about 1,273 left of 10,000 |
| OP16 king who ate trash: narrator (Clancy), one take | 1,229 | about 44 left of 10,000 (resets January 24, 2027), so no new voice before then |
| New account (2026-12-28; 6,172 were already used). JP28 hat statues: Mio (468) and Kon (801), one take each | 1,269 | about 2,559 left of 10,000 |
| OP17 priest who forgets to breathe: narrator (Clancy), one take | 1,285 | about 1,274 left of 10,000 (resets about January 28, 2027) |
| OP18 the boy on the wrong boat: narrator (Clancy), one take | 1,263 | about 11 left of 10,000 (resets about January 28, 2027) |
| New account (2026-12-31; 4,203 were already used). JP29 lucky cat: Mio (334) and Kon (889), one take each | 1,223 | about 4,574 left of 10,000 (resets about January 30, 2027) |

Related: [narration rules](narration-rules.md), [environment limits](../Log/environment-limits.md)
