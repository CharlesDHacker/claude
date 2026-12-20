---
title: "AV00: THE OBSERVER"
date: 2026-12-20
tags: [video, av, in-progress]
aliases: ["THE OBSERVER"]
---

# AV00: THE OBSERVER

*Zib's Time Tours, launch: the alien who watched Earth's storytellers*

| | |
|---|---|
| Series | Zib's Time Tours |
| Status | in-progress |
| Source | Series launch: original characters. Zib (alien, serious and intelligent) and Rivet (robot, curious learner). |
| Voices | kon (N2lVS1w4EtoT3dr4eOWO), mio (Nggzl2QAXh3OijoXD116), zib (Xb7hH8MSUJpSbSDYk0k2), rivet (FGY2WhTYpPnrIDTdsKH5) |
| Video | not rendered yet |
| Renderer | 3D hybrid (p3d) |
| Shots | 19 |
| Sets | ropeShrine, shipDeck |
| Cast | kon, mio, avUFO, silBoy, silSiren, silKid, avRaven, silGirl, silJackal, silPonytail, silGranny, kappa, momotaro, jp22Dog |
| Music cues | koto, hush |
| Script | `episodes/av00-observer.lines.json` |
| Shot generator | `episodes/gen/genav00.py` |
| Shots file | `episodes/av00-observer.shots.json` |

## Script (9 lines, 91 words)

- **L01** (kon): Okay Mio, so the reason foxes guard every shrine in Japan is
- **L02** (mio): Kon, what was THAT?!
- **L03** (zib): Observation log, entry one thousand two hundred and four.
- **L04** (zib): For years I have studied Earth through its storytellers. A fox and a girl. A boy and a siren. A raven. A jackal god.
- **L05** (zib): They all agree on one thing. The past is stranger than anyone remembers.
- **L06** (zib): Stories drift with every retelling. Tonight, I stop listening and start visiting.
- **L07** (zib): Rivet. Wake up.
- **L08** (rivet): Hello! I am awake! What is a Viking?
- **L09** (zib): You are about to find out.

## Production notes

_Nothing logged yet. Add notes here; the build script keeps this section._

Related: [series index](INDEX.md), [next: av01-vikings](av01-vikings.md), [pipeline](../../Pipeline/pipeline-overview.md)
- The hand-off from Kon & Mio to the new series. Kon starts explaining fox shrines, a UFO streaks over the shrine, a goopy green portal opens out of it, and inside the ship Zib (stern alien in a space suit, bubble helmet) walks past holograms of Earth's storytellers: our own cast as clear holograms (Mio & Kon, the kappa, Momotaro and his dog), other storytellers only as generic glowing silhouettes (boy and winged siren, kid and raven, girl and jackal-headed god, girl and grandma), each replaying a gesture. He decides to go and see the past himself and wakes Rivet, an original little blue rolling droid; a green vortex opens behind them with the "ZIB'S TIME TOURS" title.
- Design history (user): roles flipped (the alien is serious and smart, the robot learns); the robot went from a human guide to a full robot to a rolling droid (blue, no arms, high-res card so it is not blurry, lighter lines, wheels that spin with distance); Zib went from kid-in-a-suit to a full alien with a stern face, a real space suit (shell chest with a heartbeat screen, waist ring, padded legs, strapped moon boots) and no kimono-like cut; no ties to Japan in the series itself; goopy green vortex portals.
- Built: `art/avcast.js` (Zib and Rivet), `art/avpaper.js` (hologram silhouettes, UFO, vortex, raven), `p3d/kitsetsav.js` (shipDeck); engine: hologram mode (`holo: 1` tinted, `'sil'` silhouette, flicker, scanlines), portal `swirl`/`goo`, toon `fitted`/`puffy`/`spacesuit`/`plainBelt`/`torsoX`/`glove`; host cards on Mio's rig via `toon: '<look>'` (each needs its own `k`).
- QA: motioncheck 0 fails (19 shots); render 1,357 frames in 19 min; final 45.2 s, 34.1 MB, -14.4 LUFS, no black frames; TikTok copy 13.2 MB. Music: koto bed crossfading into a spacier track at the portal.
- Audio: Kon (Callum), Mio (Candy), Zib (Alice), Rivet (Laura); 601 characters. The Vikings episode (AV01) voices are already recorded (expert lines become Zib's, the curious lines Rivet's).
