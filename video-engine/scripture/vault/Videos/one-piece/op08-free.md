---
title: "OP08: HE WAS FREE?!"
date: 2026-12-11
tags: [video, op, in-progress]
aliases: ["HE WAS FREE?!"]
---

# OP08: HE WAS FREE?!

*Why Ace turned back*

| | |
|---|---|
| Series | One Piece Explained |
| Status | in-progress |
| Source | One Piece: Marineford arc (ch. 550-580, anime 459-489); Banaro Island (ch. 440-441); Impel Down (ch. 525-548). |
| Voices | nar (Clancy) |
| Video | not rendered yet |
| Script | `episodes/op08-free.lines.json` |

## Script (17 lines, 316 words)

- **N01** (nar): Ace was already free at Marineford, his chains off and the escape wide open, and he still died, because one insult made him turn around.
- **N02** (nar): Ace was the second commander of the Whitebeard Pirates, until Blackbeard captured him and traded him to the Navy for a Warlord seat.
- **N03** (nar): So the Navy announced his public execution, because his real father was Gol D. Roger, the Pirate King.
- **N04** (nar): Whitebeard brought forty-three ships to take his son back, and the Navy answered with a hundred thousand marines, three admirals and the Seven Warlords.
- **N05** (nar): Then Luffy fell out of the sky on a battleship, with an army of prisoners he had just broken out of Impel Down.
- **N06** (nar): He punched his way across the whole plaza, climbed the execution platform, and finally unlocked Ace's handcuffs.
- **N07** (nar): Ace was free, so the brothers ran for the ships side by side, and Whitebeard ordered everyone home while he stayed behind.
- **N08** (nar): That should have been the ending.
- **N09** (nar): Then the twist: Admiral Akainu called Whitebeard a loser from a dead era, a relic who would never be anything more.
- **N10** (nar): And Ace, who had been running, stopped, turned around, and went back to fight a man made of magma.
- **N11** (nar): But magma burns hotter than fire, so Ace's flames could not even touch him.
- **N12** (nar): Then Akainu went for Luffy instead, and Ace threw himself in front, taking a magma fist straight through his chest.
- **N13** (nar): He died in his little brother's arms at twenty years old, and his last words were thank you for loving me.
- **N14** (nar): So Whitebeard fought on alone, and he died standing, with two hundred sixty-seven sword cuts and not one wound on his back.
- **N15** (nar): Akainu could not catch Ace with a hundred thousand marines, so he caught him with one sentence.
- **N16** (nar): Ace could run from the whole Navy, but he could not run while someone insulted the father he chose.
- **N17** (nar): Follow for more anime, explained.

## Production notes

- **Built:** 94 shots, 98.9 s, rendered at 60 fps. Paper-doll cast on 3D cards (`art/op08cast.js`) and fortress sets (`p3d/op08sets.js`): plaza, war plaza, grim plaza, execution platform, bay, desert island, sky.
- **Cast rebuilt from the user's reference images.** The first stand-in cast was unrecognisable ("who are those guys"). The new looks: fire youth with an orange hat with two face badges, red beads and a lettered belt buckle; a giant captain with a white crescent moustache, black bandana, gold epaulettes and chest scars; a magma admiral with a teal-banded cap, maroon suit, black gloves and a rose; a straw-hat kid in a yellow vest and red shorts.
- **Fortress restyled from the references:** a tiered white castle with dark upturned roofs, a brush-kanji sign, and rocky peaks with red lookouts.
- **Naming rule:** no character names in code, keys, file names, effect names or burned-in captions. Captions use "he", "the giant", "the admiral" and "his brother", swapped one word for one word where possible so caption timing holds. The narration audio (ElevenLabs) keeps the real names.
- **Fixes:**
  - Sacrifice shot restaged: he shields his brother facing the camera, and the lava fist lands on his chest.
  - `hit` and `stagger` acts take `at` and `size` options. `size: 0` gives the jolt with no burst, so bursts no longer cover faces.
  - Card bursts carry across cuts, so a burst in one shot can land in the next one's frame.
  - Dropped a 0.25 s near-duplicate close-up (jump cut).
  - Overlay words auto-fit to 1000 px.
  - Two off-frame shots fixed (the marines pair and the giant's burst).
- **QA:**
  - motioncheck: 0 fails, 1.56 acts/s.
  - framecheck: 114 advisory.
  - stagecheck: 2 advisory FIGHT notes on the N10 turn-back shots.
  - Motion contact sheet of the sacrifice beat reviewed before the full render.
- **Upgraded look (user: "The creator has upgraded his visuals, camera angles, and animations").** Studied the new reference (`docs/ref/up2`), stopped the old-look render at 267 frames and rebuilt:
  - set moods: war sunset for the battle, deep navy night after the death, dusk for the opening;
  - grade: saturation 1.3, contrast .36, vignette .6, bloom .5 so fire and magma glow;
  - camera: push, arc, crane or low push in every shot, shallow focus on close shots, 5 whip-blur cuts on changes of place;
  - the admiral's punch no longer flashes a burst over the fire youth's face (`punch` `size: 0`).
- **Render:** 3 workers at 60 fps, 5,931 frames in 1 h 56 min (one browser crash on frame 1815, retried automatically).
- **Post-render fix:** the 0.5 s close-up of the straw-hat kid falling (29.75-30.24 s) was empty: he was placed behind the camera. Moved him to the camera target with a timed drop and landing ring, re-rendered only those 30 frames and spliced them in during the final encode.
- **Encode:** the standard CRF 20 encode came out at 125 MB at 60 fps, so the final is a two-pass encode at 7.4 Mbps video: 90 MB, -14.6 LUFS. For future 60 fps videos over about 90 s, use two-pass with a bitrate target instead of CRF 20.

Related: [series index](INDEX.md), [previous: op07-laboon](op07-laboon.md), [next: op09-duel](op09-duel.md), [pipeline](../../Pipeline/pipeline-overview.md)
