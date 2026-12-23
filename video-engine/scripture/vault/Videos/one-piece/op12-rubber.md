---
title: "OP12: THE WEAKEST FRUIT WAS A GOD?!"
date: 2026-12-14
tags: [video, op, in-progress]
aliases: ["THE WEAKEST FRUIT WAS A GOD?!"]
---

# OP12: THE WEAKEST FRUIT WAS A GOD?!

*The rubber awakening*

| | |
|---|---|
| Series | One Piece Explained |
| Status | in-progress |
| Source | One Piece, Wano arc (ch. 1044-1049; anime ep. 1071-1076): the rubber fruit's real identity (Human-Human Fruit, Model: Nika) hidden by the World Government for 800 years and renamed; awakening on the Onigashima roof after his heart stops (drums of liberation); white hair and clothes, a ring of cloud; turns the ground to rubber, deflects the dragon's breath with it, grabs lightning, grows giant and uses the dragon as a jump rope (ch. 1045), cartoon eyes popping; after the form ends he shrivels like an old man. |
| Voices | nar (Clancy) |
| Video | not rendered yet |
| Renderer | 2D canvas |
| Shots | 34 |
| Script | `episodes/op12-rubber.lines.json` |
| Shots file | `episodes/op12-rubber.shots.json` |

## Script (11 lines, 184 words)

- **N01** (nar): Luffy's fruit was called the weakest in the world. Then it woke up, and the whole world turned to rubber.
- **N02** (nar): For eight hundred years, the World Government hid its real name: the fruit of the Sun God, Nika.
- **N03** (nar): They renamed it the Gum-Gum Fruit, so nobody would look twice.
- **N04** (nar): But on that rooftop, Luffy's heart stopped, and then it started beating like a drum.
- **N05** (nar): His hair turned white, his clothes turned white, and a ring of cloud wrapped his neck.
- **N06** (nar): Now the rubber isn't just his body. He grabs the ground, and it stretches like a trampoline.
- **N07** (nar): The dragon breathes fire, so Luffy peels the floor up like a rubber sheet and bounces it back.
- **N08** (nar): He grabs a bolt of lightning, and it bends like a rope.
- **N09** (nar): He grows giant, swings the dragon like a jump rope, and makes Kaido's eyes pop out like an old cartoon.
- **N10** (nar): But here's the catch: it burns his stamina so fast that when it ends, he shrivels up like an old man.
- **N11** (nar): So the weakest fruit was never weak. It was hiding the funniest god in the world.

## Production notes

- **Delivered** 2026-12-15 23:25 UTC: `videos/op12-rubber.mp4`, 58.2 s, 1080x1920, 24 fps, 43.8 MB, -14.2 LUFS, no black
  frames (only the iris-out at the end). Plan: `docs/op12-plan.md`; world and gags: `tools/blender/op12_rubber.py`;
  final assembly: `tools/op12_finish.sh`.
- **Look:** the roof is the creator's moonlit navy night (`moonnight` sky, moon, sparkles); the giant shots stay on a day
  cloud floor. Studied the creator's own video on this topic (`docs/ref/op12/creator-white-form-video.md`).
- **Cast:** the hero (base, white form, shrivelled) and the dragon emperor, built like the warden card. White form: Kael-style
  eyes, joy arcs, open grin, clenched-teeth effort face, wow and cocky faces; he turns to face what he works on (`turnto`);
  rubber-hose arms (`hose`); the body card paints only the seat of the shorts, two shorts legs follow the thighs and tuck
  under a separate sash card (`shorts`, `_rig_sash`).
- **Dragon:** drawn flat from the user's reference (`tools/op12_dragon_card.py`: painted head, scaled body tile along a ribbon,
  claws on flame clouds, drawn fire breath); the 3D model was rejected.
- **Gags (Looney level, each on its narration line):** caption word WEAKEST grabbed and stretched, then pancaked by a
  hammerspace mallet; his soul floats out when his heart stops and snaps back; balloon zip with a cloud trail that becomes
  the neck ring; trampoline roof he grabs and pulls; floor peeled up to bat the fire back; lightning skipping rope; dragon
  jump rope; the emperor's eyes pop out; stamina battery wrung like a towel; whole-picture rubber squash on big landings;
  rubber captions; iris-out ending.
- **Post:** `tools/whipcut.py` (whip-blur cuts at 12 place changes, rubber screen, iris), `tools/cartoon_sfx.py` (21
  synthesized cartoon sound effects, no credits), `tools/op09_ass.py` (rubber captions; a word hides from the caption while
  it is a 3D object).
- **Fixes on the way:** acts outside the KEEP list never reached `acting()` (inflate/zip); keys that round to one frame
  overwrote each other; coplanar eye discs z-fought into grey goggles on eye pops; a comment once swallowed the scale and
  keyframe calls (third time this pattern bit: never put code after a `#` on a joined line).
- **Render:** pass 3 took about 8.5 h on two workers (about 2.5 frames a minute together), plus a 13 s low-res gag preview.
- **Audio:** one narration take (1,018 credits); hype music bed at 128 BPM; sound effects laid in `build/op12.mixfx.wav`.

Related: [series index](INDEX.md), [previous: op11-toilet](op11-toilet.md), [next: op13-clown](op13-clown.md), [pipeline](../../Pipeline/pipeline-overview.md)
