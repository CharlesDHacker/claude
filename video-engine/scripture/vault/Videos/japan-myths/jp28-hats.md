---
title: "JP28: HE GAVE HATS TO ROCKS?!"
date: 2026-12-28
tags: [video, jp, published]
aliases: ["HE GAVE HATS TO ROCKS?!"]
---

# JP28: HE GAVE HATS TO ROCKS?!

*New Year's Eve: the old man, five hats and six stone statues*

| | |
|---|---|
| Series | Japanese Myths |
| Status | published |
| Source | The folk tale of the hat statues (Kasa Jizo), told on New Year's Eve; checked 2026-12-28 through search summaries of en.wikipedia.org/wiki/Kasa_Jizo, web-japan.org/kidsweb/folk/kasajizo, hiraganatimes.com, gov-online.go.jp (Highlighting Japan, December 2014). Versions differ: five or six statues, one hat short so he gives his own hat or towel. The statues bring rice cakes and food at night and are seen walking away. The small statues are the guardian of children, often drawn child-like. The scarf and the snowman are our joke. |
| Voices | mio (Nggzl2QAXh3OijoXD116), kon (N2lVS1w4EtoT3dr4eOWO) |
| Video | `videos/jp28b-tiktok.mp4` (81.0 s, 53 MB) |
| Script | `episodes/jp28-hats.lines.json` |

## Script (24 lines, 199 words)

- **L01** (mio): Kon! It's midnight, and something's stomping to the door!
- **L02** (kon): Relax. It's just the rocks.
- **L03** (mio): The ROCKS?!
- **L04** (kon): New Year's Eve. An old man's so poor, he can't even buy rice cakes. So he makes straw hats, and walks to town to sell them.
- **L05** (mio): And he sells them all!
- **L06** (kon): He sells zero.
- **L07** (mio): Oh no.
- **L08** (kon): So he walks home in a blizzard. And there's six kids by the road, with snow on their heads.
- **L09** (mio): Get them inside!
- **L10** (kon): They're statues.
- **L11** (mio): Oh. So he keeps walking.
- **L12** (kon): No. He says sorry about the cold. And he gives them his hats.
- **L13** (mio): He gave hats to rocks?!
- **L14** (kon): But he's got five hats. And six statues.
- **L15** (mio): So who gets nothing?
- **L16** (kon): Him. He takes the hat off his own head.
- **L17** (mio): That's the nicest thing anyone's done for a rock.
- **L18** (kon): So they go to bed hungry. Then, at midnight. Boom. Boom. Boom.
- **L19** (mio): Don't open it!
- **L20** (kon): They open it. And there's a mountain of rice, and fish, and rice cakes. And six little statues, walking off in the snow. Wearing his hats.
- **L21** (mio): The rocks said thank you!
- **L22** (kon): So be nice this New Year. Even to rocks.
- **L23** (mio): I gave my scarf to a snowman! Kon? Who's knocking?
- **L24** (kon): How big was the snowman?

## Production notes

Page `cutout/jp28.html` (42 shots), cast `cutout/jp28cast.js`, places `cutout/jp28sets.js`, sound `cutout/jp28.sfx.json`.

- One stone statue, six versions, each with its own face, height and bib. Snow, a hat or a scarf goes on through settings, so the same figure is bare, buried or dressed.
- The voice splitter put words in the wrong gaps. `tools/words_split.py` cuts by the voice service's own word times instead; `tools/cutcheck.py` then says OK.
- The feast sits on one cart drawing that is reused from the delivery to the doorstep.
- Overlapping see-through shapes show seams. Put them in one path and fill it once.

**Second version (2026-12-29): 3D worlds, same voice.** Page `cutout/jp28b.html` (42 shots), places and things `cutout/w3snow.js`, side and back views `cutout/turn2.js`, sound `cutout/jp28b.sfx.json`, video `videos/jp28b-tiktok.mp4`.

- Eight bright places: host room, front door, poor hut, New Year street, statue road, the same road on a light violet evening, hut yard, sunrise hill.
- The shadow on the paper door is a live drawing on the paper, so it stomps and grows; the door slides open on the giant snowman.
- Robes follow the legs (`skirt`), and walking speed comes from the distance covered.
- First sheets cut Kon off at the right edge: both hosts now stand at x -0.42 and 0.46 with the camera about 4 away.
- The snowman, hats, sled, food and the stomping stone foot are 3D things; all people and the six statues are flat.

Related: [series index](INDEX.md), [previous: jp27-santa](jp27-santa.md), [next: jp29-luckycat](jp29-luckycat.md), [pipeline](../../Pipeline/pipeline-overview.md)
