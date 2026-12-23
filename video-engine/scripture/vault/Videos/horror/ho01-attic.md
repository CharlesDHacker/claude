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
| Voices | nar_a (Clancy), man (Callum), cop (Eric) |
| Video | `videos/ho01-attic-tiktok.mp4` (74.9 s, 22 MB) |
| Script | `episodes/ho01-attic.lines.json` |

## Script (35 lines, 207 words)

- **N01** (nar_a): There's a man living in your attic, and he just heard you wake up.
- **N02** (nar_a): It's two fifteen AM.
- **N03** (nar_a): You're Nick, and you live alone.
- **N04** (nar_a): So who ate your leftovers?
- **N05** (nar_a): And where's your yellow hoodie?
- **N06** (nar_a): Creak.
- **N07** (nar_a): Right above your bed.
- **N08** (nar_a): Rule one: don't look up.
- **N09** (nar_a): He's watching you through the vent.
- **N10** (nar_a): If he knows that you know, he comes down.
- **N11** (nar_a): So yawn. Stretch. Roll over.
- **N12** (nar_a): Rule two: don't call. He'll hear you.
- **N13** (nar_a): Text nine one one.
- **N14** (nar_a): Police are eight minutes away.
- **N15** (nar_a): Then the attic opens.
- **M1** (man): Nick... are you asleep?
- **N16** (nar_a): You choose: the front door, or the bathroom?
- **N17** (nar_a): The front door means walking right under him.
- **N18** (nar_a): The bathroom has a lock, and a window.
- **N19** (nar_a): So you go. Slowly.
- **N20** (nar_a): Lock it.
- **N21** (nar_a): Now the handle turns.
- **M2** (man): Nick? Police. Open up.
- **N22** (nar_a): Finally!
- **N23** (nar_a): Except, look at your phone.
- **N24** (nar_a): The police are still four minutes away.
- **N25** (nar_a): That's not the police.
- **N26** (nar_a): Window. Now!
- **N27** (nar_a): Don't stop until you reach the streetlight.
- **N28** (nar_a): The real cops drag him out, and he's wearing your hoodie.
- **N29** (nar_a): But then one of them comes down from your attic, looking pale.
- **C1** (cop): Sir... who else lives here?
- **N30** (nar_a): Because there are two beds up there.
- **N31** (nar_a): And one of them is still warm.
- **N32** (nar_a): So tonight, if you hear a creak above your bed, don't look up.

## Production notes

- Look: ink3d, horror grade (`inker(..., 1, 1)`). Page `ink3d/ho01.html` (51 shots keyed to `ink3d/ho01.words.json`), house in `ink3d/home.js`, Nick and the man in `ink3d/night.js`, new poses in `ink3d/poses.js`. Render: `node ink3d/rec.js ho01.html <dir> --secs 74.95 --workers 4`. Sound: `ink3d/ho01_audio.py` (no music).
- First version was bright and comic. The user asked for duller clothes on the man, no sun rays, fitting colours and an eerie feel, so the look, staging, lettering and sound were redone. See the [feedback log](../../Log/feedback-and-decisions.md).
- Voices: one take each, 1,331 credits (Clancy, Callum, Eric). The man is heard through the hall, then muffled through the door.
- Delivered 2026-12-23 (TikTok copy only): 74.9 s, 22 MB, -14.0 LUFS, no frozen stretches. Effects at least 4.8 dB under every word. Checked by picture and measurement; nobody has listened to it yet.
- Twist: there are two men. The second face (grey-green hoodie) only appears in the last shot; all earlier shots are the first man.
- Lessons: hanging hair must leave the pupils clear, or the stare is lost; per-pixel grain needs a good hash or it weaves a pattern; a creak must land just before the word it belongs to, not under it; name tags need clear space from captions.

Related: [series index](INDEX.md), [pipeline](../../Pipeline/pipeline-overview.md)
