---
title: "HO01: THERE'S A MAN IN YOUR ATTIC"
date: 2026-12-23
tags: [video, ho, published]
aliases: ["THERE'S A MAN IN YOUR ATTIC"]
---

# HO01: THERE'S A MAN IN YOUR ATTIC

| | |
|---|---|
| Series | Horror Scenarios |
| Status | published |
| Voices | nar_b (CJ - Dark and Dramatic Storyteller), man (Callum), cop (Eric) |
| Video | `videos/ho01-attic-tiktok.mp4` (106.6 s, 32 MB) |
| Script | `episodes/ho01-attic.lines.json` |

## Script (48 lines, 195 words)

- **N01** (nar_b): There's a man living in your attic.
- **N01b** (nar_b): And he just heard you wake up.
- **N02** (nar_b): It's two fifteen AM.
- **N03** (nar_b): You're Nick.
- **N03b** (nar_b): You live alone.
- **N04** (nar_b): So who's been eating your leftovers?
- **N05** (nar_b): And where is your yellow hoodie?
- **N07** (nar_b): He's right above your bed.
- **N08** (nar_b): Rule one.
- **N08b** (nar_b): Don't look up.
- **N09** (nar_b): He's watching you through the vent.
- **N10** (nar_b): If he knows that you know...
- **N10b** (nar_b): he comes down.
- **N11** (nar_b): So pretend you're asleep.
- **N12** (nar_b): Rule two.
- **N12b** (nar_b): Don't call.
- **N12c** (nar_b): He'll hear you.
- **N13** (nar_b): Text nine one one.
- **N14** (nar_b): They're eight minutes away.
- **N15** (nar_b): Then...
- **N15b** (nar_b): the attic opens.
- **M1** (man): Nick... are you asleep?
- **N16** (nar_b): You choose.
- **N16b** (nar_b): The front door...
- **N16c** (nar_b): or the bathroom?
- **N17** (nar_b): The front door means walking right under him.
- **N18** (nar_b): The bathroom has a lock.
- **N18b** (nar_b): And a window.
- **N19** (nar_b): So you go.
- **N19b** (nar_b): Slowly.
- **N20** (nar_b): Lock it.
- **N21** (nar_b): Then the handle turns.
- **M2** (man): Nick? Police. Open up.
- **N22** (nar_b): Finally.
- **N23** (nar_b): But look at your phone.
- **N24** (nar_b): The police are still four minutes away.
- **N25** (nar_b): That's not the police.
- **N26** (nar_b): Window.
- **N26b** (nar_b): Now!
- **N28** (nar_b): Two officers drag him out.
- **N28b** (nar_b): He's wearing your hoodie.
- **N29** (nar_b): Then another one comes down from your attic.
- **C1** (cop): Sir... who else lives here?
- **N30** (nar_b): There are two beds up there.
- **N31** (nar_b): And one of them is still warm.
- **N32** (nar_b): Then your phone buzzes.
- **N33** (nar_b): They only sent two officers.
- **N34** (nar_b): So who is standing next to you?

## Production notes

- Look: ink3d, horror grade (`inker(..., 1, 1)`). Page `ink3d/ho01.html` keyed to `ink3d/ho01.words.json`, house in `ink3d/home.js`, Nick, the man and the officers in `ink3d/night.js`, poses in `ink3d/poses.js`. Render: `node ink3d/rec.js ho01.html <dir> --secs 106.66 --workers 4` (3,200 frames, 78 minutes). Sound: `ink3d/ho01_audio.py` (recorded drone, no music).
- Version 1 (74.9 s, Clancy) was bright and comic at first, then redone dark. The user found it too fast, the narrator wrong and the sound dry. See the [feedback log](../../Log/feedback-and-decisions.md).
- Version 2: 106.6 s with nearly the same number of words, the extra time is silence. Storyteller narrator CJ. An eerie drone runs under everything and drops out before a scare. The loop ending became a cliffhanger.
- Twist: only two officers were sent. The third one (pale, no badge, old brown shoes) stands next to Nick and grins too wide. Card: WHO IS THE THIRD OFFICER? PART 2.
- Voices: version 1 cost 1,331 credits, version 2 cost 1,263 (narration and drone; the man and the officer were reused).
- Delivered 2026-12-23 (TikTok copy only): 106.6 s, 32 MB, -14.3 LUFS, peak -1.6 dBFS, no frozen stretches. Drone about 13 dB under the voice. Checked by picture and measurement; nobody has listened to it yet.
- Lessons: hanging hair must leave the pupils clear, or the stare is lost; per-pixel grain needs a good hash or it weaves a pattern; a creak must land just before its word, not under it; name tags need clear space from captions; check that the last line is audible in the mix (a 99 s reader limit had silenced it); AAC encoding raises peaks by about 1 dB, so limit to -2.4 dB before encoding.

Related: [series index](INDEX.md), [pipeline](../../Pipeline/pipeline-overview.md)
