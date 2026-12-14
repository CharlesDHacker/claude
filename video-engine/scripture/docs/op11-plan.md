---
title: OP11 build plan (10 hours on the toilet)
date: 2026-12-14
tags: [op11, plan]
---
# OP11 "10 HOURS ON THE TOILET?!": build plan

Script and captions: `episodes/op11-toilet.lines.json` (11 lines, 205 words). Style: `docs/style-guide.md`. Naming rule
(`CLAUDE.md`): never write a real character, series or move name in code, comments, file names or on-screen text. The cast are
"the warden" (poison power) and "the surgeon" (room power).

## Cast: cut-out characters (new) in the Blender shot engine
- Engine: `tools/blender/op09_render.py` (shots from a timed.json; `SETS`, `CAMS`, `MOOD`, the per-shot `build()`).
- Cut-out rig reference implementation (single test scene): `tools/rick/cutout_scene.py`. Part folders:
  - `build/rick/warden2/` now, `build/rick/warden3/` when the simpler redraw lands (same contract): `wings`, `body`, `arm_l`,
    `arm_r`, `head_neutral|talk|shout|blink` PNGs, each with `NAME_sheet.json`, and `rig_sheet.json` (pivots, `char`).
  - `build/rick/gem/` the surgeon: `body`, `head` (one face), `arm_up` (viewer's right, drawn raised; rest angle -130),
    `arm_fist` (viewer's left; rest -20), `rig_sheet.json`. Props in the test scene: the 3D sword in his fist, the room dome.
- A cast entry in shots.json for a cut-out: `{"cut": "warden3", "x": 0, "y": 0, "s": 1, "acts": [...], "sink": 0, "props": [...]}`.
  `sink` lowers the whole figure (metres) so a set piece in front can hide his legs (sitting on the toilet, standing in a tub,
  behind a table).

## Sets (each in the mixed look: real Poly Haven textures tinted to vivid colour, glowing practical lights, a MOOD grade)
Staging contract for every set: the cast stand at the world origin facing the camera (camera at about y = -3 to -5 looking at
z = 1.45), ground at z = 0, back wall at about y = 2.5 to 3.5. Anything that must hide a character's legs sits at y = -0.35 to
-0.6. Timed events come from shot options with times in seconds from the shot start (the timeline resolves "@N07.2" strings).

| Set | What is in it | Timed options |
|---|---|---|
| `prison` | the warden's prison hall: teal-blue stone block walls, barred cell doors, wall torches with warm glow, stone floor, chains | `melt: t` a stone block (x = 1.3) sags and melts under purple goo; `bars: t` iron bars slam down in front (y = -0.6) |
| `toilet` | a tiled prison bathroom stall: pale teal tiles, an oversized white toilet facing the camera (bowl front at y = -0.45, rim at z = 0.95 so a figure sunk by about 1.0 m reads as sitting), a paper roll, a small barred window with a light shaft, a wall sign with a plain "OCCUPIED" | `shake: t` the stall rattles; `bars: t` prison bars slam down in front of the stall; `paper: t` the roll spins |
| `clock` | a prison wall with one giant round clock whose face is three coloured wedges (10 of 24 hours purple with a toilet icon, 8 hours navy with a moon, 4 hours yellow with a pen), a single hand sweeping | `w1: t`, `w2: t`, `w3: t` each wedge lights up and pops at its time |
| `fruit` | a dark vivid studio with a spotlight and a pedestal; a big swirl-patterned purple fruit with a curled stem floats and turns | `bite: t` a bite appears with stink fumes and flies; `bin: t` a dented bin pops up beside it |
| `tub` | a bright tiled bathroom with a full bathtub facing the camera (front wall at y = -0.45, rim at z = 0.62), taps, bubbles, a rubber duck | `drain: t` the water swirls and drops, the light dims a little |
| `dinner` | the prison mess: a heavy table in front (top at z = 0.95, front edge y = -0.6) with a big bowl of stew, a spoon, a small bottle marked with a skull | `pour: t` purple poison pours into the bowl and it bubbles and glows; `rumble: t` the table rattles |
| `home` | a bright ordinary kitchen (real life): counter, stove with a pot, a potted flower on a stool at x = 1.2, a door with a handle at x = -1.6 | `wilt: t` the flower turns purple and droops; `handle: t` the door handle melts; `pot: t` the pot erupts in purple bubbles |
| `tile` | exists (the surgeon's blue tiled room) | |

Props as helper functions usable from any set or the engine: `prop_fruit`, `prop_heart` (a red cartoon heart that beats),
`prop_strawhat`, `fx_poison` (purple blobs rising, drips), `fx_stink` (green fumes and flies).

## Shots (about 26, written after the voice is timed)
Hook: prison hero shot + title card, poison melts stone, cut to the toilet. Fruit rules: fruit, bite and bin, surgeon drained
in the tub. Worth it: surgeon, room dome, heart out and back. The warden: eats the fruit, poison aura, the hero's straw hat in
a purple puddle. Dinner: pours poison, stomach rumbles, the stall rattles. The clock: 10 / 8 / 4. Seventy hours: toilet with
a label. Real life: wilt, handle, pot. Callback: blocks the prison hall, then bars slam down on the toilet stall, title again.

Related: [style guide](style-guide.md), [narration analysis](narration-analysis.md), [motion analysis](motion-analysis.md)
