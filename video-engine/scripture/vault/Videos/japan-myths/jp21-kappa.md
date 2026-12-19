---
title: "JP21: CUCUMBER SUSHI IS NAMED AFTER A MONSTER?!"
date: 2026-12-19
tags: [video, jp, in-progress]
aliases: ["CUCUMBER SUSHI IS NAMED AFTER A MONSTER?!"]
---

# JP21: CUCUMBER SUSHI IS NAMED AFTER A MONSTER?!

*The kappa, the river imp with a dish of water on its head*

| | |
|---|---|
| Series | Japanese Myths |
| Status | in-progress |
| Source | Japanese folklore of the kappa (kawatarō), a river yokai: child-sized, frog- or turtle-like with a shell and a water-filled dish (sara) on its head; pulls people and horses into rivers; said to take the shirikodama, a mythical ball inside the body; loses its power if the water in the dish spills, which happens when it returns a bow because kappa are compulsively polite; loves cucumbers, so offerings of cucumbers (in some customs inscribed with family names) were thrown into rivers to protect children; defeated kappa in legends promise to stop drowning people and teach bone-setting medicine; kappamaki (cucumber roll) is named after it; kappa warning signs stand by rivers and ponds in Japan today. |
| Voices | mio (Nggzl2QAXh3OijoXD116), kon (N2lVS1w4EtoT3dr4eOWO) |
| Video | not rendered yet |
| Renderer | 3D hybrid (p3d) |
| Shots | 42 |
| Sets | sushiBar, riverDusk, underwater, village, riverToday |
| Cast | chef, jp21Maki, mio, kon, kappa, swimBoy, jp21Orb, kappaDry, merchant, jp21Cucumber, mother, farmer, girl, grandma |
| Music cues | koto, kotodread |
| Script | `episodes/jp21-kappa.lines.json` |
| Shot generator | `episodes/gen/genjp21.py` |
| Shots file | `episodes/jp21-kappa.shots.json` |

## Script (16 lines, 183 words)

- **L01** (mio): Kon, why is cucumber sushi called a kappa roll?
- **L02** (kon): Because it's named after a river monster that drowns people.
- **L03** (kon): The kappa is a yokai the size of a child, green like a frog, with a turtle shell and a dish on its head full of water.
- **L04** (kon): It hides in rivers, grabs swimmers by the ankle, and drags them under.
- **L05** (mio): Why?!
- **L06** (kon): Legend says it wants a magic ball hidden inside your butt.
- **L07** (mio): My what?!
- **L08** (kon): But the kappa has one weakness. If the water in its dish spills, it loses all its strength.
- **L09** (kon): And kappa are extremely polite. So if you meet one, you bow.
- **L10** (kon): It bows back, the water pours out, and it collapses.
- **L11** (mio): You beat it with manners?!
- **L12** (kon): It also loves cucumbers more than people. So families carved their kids' names into cucumbers and threw them in the river.
- **L13** (kon): The kappa took the cucumber instead of the kid.
- **L14** (kon): That's why the cucumber roll is a kappa roll, and Japanese rivers still have kappa warning signs.
- **L15** (mio): So the best way to survive a monster is a bow and a snack?
- **L16** (kon): Works on me too.

## Production notes

_Nothing logged yet. Add notes here; the build script keeps this section._

Related: [series index](INDEX.md), [previous: jp20-kaguya](jp20-kaguya.md), [pipeline](../../Pipeline/pipeline-overview.md)
- Story: why cucumber sushi is a kappa roll. Cold open at a sushi bar; the kappa (child-sized, frog-green, turtle shell, a dish of water on its head) drags swimmers under for the mythical shirikodama; its weakness is manners (it returns a bow and the water spills); families threw cucumbers carved with their children's names into rivers; today: kappa-maki and kappa warning signs.
- Built: 5 sets (`p3d/kitsets21.js`: sushiBar, riverDusk with ripples and splashes, underwater, village with a cucumber trellis, riverToday with a カッパに注意 sign); cast in `art/jp21paper.js` (the kappa with custom dish, beak, shell and belly plate hooks, a dry empty-dish version, and seven distinct villagers); props jp21Maki, jp21Cucumber (carved names), jp21Orb. 42 shots from `episodes/gen/genjp21.py`, which now dollies every camera back automatically until everyone fits the 9:16 frame (frame_fit 0 issues).
- New act `collapse` in `p3d/acts.js` (limp arms, knees buckle to a squat, sag and hold): `drop` is an entrance from the sky, not a fall. The two collapse shots were re-rendered alone (139 frames) and spliced into the raw video.
- QA: motioncheck 0 fails; render 2,130 frames in 23 min; final 71.0 s, 75.9 MB, -14.3 LUFS, no black frames; TikTok copy 19.9 MB.
- Audio: ElevenLabs eleven_v4, Kon = Callum, Mio = Candy, 1,210 characters (about 4,500 left this month); "Why?!" timing fixed by hand after alignment.
