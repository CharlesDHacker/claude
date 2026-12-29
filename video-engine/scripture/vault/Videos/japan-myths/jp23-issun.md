---
title: "JP23: JAPAN'S TINIEST HERO WAS A LIAR?!"
date: 2026-12-23
tags: [video, jp, published]
aliases: ["JAPAN'S TINIEST HERO WAS A LIAR?!"]
---

# JP23: JAPAN'S TINIEST HERO WAS A LIAR?!

*Issun-boshi, the One-Inch Boy, and the older version*

| | |
|---|---|
| Series | Japanese Myths |
| Status | published |
| Source | Issun-boshi, Japanese folk tale. Older written version: Otogizoshi (Muromachi to Edo period prose tales): an old couple pray at Sumiyoshi for a child; the boy never grows past one sun (about 3 cm), at twelve or thirteen his parents lament he is no better than a bakemono (monster) and he leaves with a needle sword, a bowl boat and a chopstick oar; in the capital he serves a minister, puts rice on the daughter's lips and says she ate it, and her father hands her over to him to be got rid of; wind carries their boat to a strange island; an oni swallows him and he comes out of its eye, again and again, until the oni think he is no ordinary being and flee, leaving the uchide no kozuchi (magic mallet); he grows to six shaku (about 180 cm), marries her and rises to chunagon (court counselor). Modern children's versions drop the rice trick and have him stab the oni's belly with the needle. Checked 2026-12-23 via search summaries of yokai.jp, ja.wikipedia.org (一寸法師), en.wikipedia.org and storymuseum.org.uk. |
| Voices | mio (Nggzl2QAXh3OijoXD116), kon (N2lVS1w4EtoT3dr4eOWO) |
| Video | `videos/jp23-issun-tiktok.mp4` (82.6 s, 24 MB) |
| Script | `episodes/jp23-issun.lines.json` |

## Script (19 lines, 214 words)

- **L01** (mio): Kon, the one-inch boy beat a giant ogre with a sewing needle, right?
- **L02** (kon): In the kids' version. In the old one, he frames a princess first.
- **L03** (mio): He WHAT?!
- **L04** (kon): An old couple prayed for a child, even a tiny one. The gods took that literally.
- **L05** (kon): Twelve years later, he was still one inch tall, and his parents called him a monster.
- **L06** (kon): So he left. Needle for a sword, rice bowl for a boat, chopstick for an oar.
- **L07** (mio): Okay, that's adorable.
- **L08** (kon): He sailed to Kyoto, worked for a rich lord, and fell for his daughter.
- **L09** (kon): One night, he stuck rice on her lips while she slept, then cried that she ate his food.
- **L10** (kon): Her father believed him, and kicked her out. With him.
- **L11** (mio): Kon! He's the VILLAIN!
- **L12** (kon): A storm threw their boat onto a strange island, and an ogre swallowed him whole.
- **L13** (kon): So he fought his way up, and climbed out of its eye. It swallowed him again. Out the eye again.
- **L14** (mio): Ew, ew, EW!
- **L15** (kon): The ogres decided he was cursed, and ran so fast, they dropped a magic hammer.
- **L16** (kon): One swing, and he was six feet tall. He married her, and became a lord himself.
- **L17** (kon): The kids' books kept the needle, and quietly dropped the rice.
- **L18** (mio): Wait. Why is there rice on MY face?
- **L19** (kon): Thief.

## Production notes

First full episode in the cut-out look (`cutout/`). Page `cutout/jp23.html` (35 shots), cast and side-view walk `cutout/jp23cast.js`, 11 sets `cutout/jp23sets.js`, shared stage (camera, figures, captions, effects, transitions) `cutout/stage.js`.

- Redo in order: `python3 cutout/timeline.py episodes/jp23-issun.lines.json audio/jp23 cutout/jp23.json`, `node cutout/board.js jp23 sheet.jpg 13` (two frames per shot), `node cutout/film.js jp23 framesdir 30 4 [first] [last+1]`, `python3 cutout/mix.py cutout/jp23.json audio/jp23 mix.wav cutout/jp23.sfx.json`.
- New: real side-view walk and run (`side()` in `cutout/jp23cast.js`), two-bone legs, arms against the legs.
- No music, 107 effects, about 14 dB under the words. `splash` and `rain_bed` are made from noise.
- The opening must already be moving on frame 0: no blink, no still pose. Check frames 0 to 15 of every new video.
- Captions sit lower (y 1620 to 1690) when legs matter in the shot.
- User: "Audio glitches on villain". The splitter cut L11 in the middle of "villain" and glued the rest onto L14. Re-cut from the same take, no credits. `tools/align_split.py` now warns and moves any cut that is not in silence; also audit every clip's edges before a render.
- Transition test: render the midpoint of every transition before a full render (a crash in the cloud wipe cost one restart).

Related: [series index](INDEX.md), [previous: jp22b-momotaro](jp22b-momotaro.md), [next: jp24-kachikachi](jp24-kachikachi.md), [pipeline](../../Pipeline/pipeline-overview.md)
