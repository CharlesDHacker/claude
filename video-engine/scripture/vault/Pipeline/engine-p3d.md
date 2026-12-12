---
title: "Engine (p3d)"
date: 2026-12-10
tags: [pipeline, engine, p3d]
---

# Engine (p3d)

## Actors

- `paper`: a 2D paper doll on a 3D card. Always `skel: 1`. Common fields: `c` (character key), `p` [x, y, z], `h` height, `wide: 1`, `face: 'cam'`, `expr`, `arms`, `acts`, `hold`, `hip`.
- `draw`: a hand-drawn canvas function (`tall: 1`), called as `window[fn](g, {x, y, s, t, ...})`. Example: `pawBubble` in `art/opkuma.js`.

## Paper specs (`window.PAPER[key]`)

skin, build, vshape, armS, legS, headS, legH, hair {col, style, jag}, face {iris, brow, beard, lashes, noBlush, curlyBrow, goatee, cig, scar, nose}, layers [{type: bare/shirt/coat/jacket, col, open, len, sleeve, cuffCol, buttons}], bottom {col, pat, pat2}, cape, sash, sashTail, sashY, shoes, sandals, cuffs, hat (3D prop), hip (3D prop name or an array of names), earrings.

Hooks for custom drawing: `hat2d`, `torso2d`, `back2d`, registered in `window.HAT2D`, `window.TORSO2D`, `window.BACK2D`.

Cast files: `art/opkuma.js` (Kuma, priest Kuma, Zoro, hurt Zoro, Luffy, Sanji in Thriller Bark outfits, Sorbet elders), loaded from `p3d/player3d.html`.

## 3D props (`p3d/props3d.js`)

Slots: hat, held (`hold`), mask, hip. Katanas wado, kitetsu, shusui (plus sheathed `S` versions, fanned on the hip when given as an array), bible, and more.

## Sets

Registered in `p3d/kitsets.js`. OP06 added `p3d/kumasets.js`: `thrillerbark`, `tbblood` (patchy blood pools), `sorbet` (church, metal house, palms, fence). Keep rubble out of the camera's foreground.

## Look and light (added for OP08)

- Episode-level grade: `EP.look = {sat, con, vig, warm, cool}` plus `bloom` and `bloomT`, passed from the generator through `tools/timeline.py` into `timed.json`. OP08 uses sat 1.3, con .36, vig .6, bloom .5, threshold .9.
- Set moods in `p3d/op08sets.js` (`MOODS.calm`, `war`, `grim`): fog, sky gradient, sun, lights, character tint, rim and shade colours in one place.
- Camera moves come from the generator's `CAM()` helper: push, arcL, crane, arcR and low, rotated shot by shot, with `o.dof` on close shots.
- Acts `hit`, `stagger` and `punch` take `size` (0 = no burst) and `hit`/`stagger` take `at: 'body'`, so bursts can stay off faces.

## Motion capture (added after OP08)

Real captured motion replaces hand-made pose switching for runs, fights, falls and kneels.
- Source: the CMU Graphics Lab Motion Capture Database (free for any use), cloned blobless; fetch one file with
  `git checkout HEAD -- data/XXX/YY_ZZ.bvh`.
- Convert: `python3 tools/bvh2mo.py SRC.bvh NAME --from S --to S [--sheet out.png]`, then `python3 tools/bvh2mo.py --bundle`
  (writes `mocap/clips.js`, loaded by the player). `--sheet` draws front and side stick figures to pick clean segments.
- Clips so far: `run` (one stride cycle, loop it with `{"from":0,"to":.733,"loop":1}`), `box` (guard and full punches,
  right punch peaks at 3.43 s), `punch` (short jabs), `stumble`, `kneel`, `fallface`, `idle` (standing until ~1.4 s, then a crouch).
- Use on any paper actor with `skel: 1`: `mo: [[t, clip, {from, to, speed, loop, mirror, blend, travel, turn}], ...]`
  with a numeric `face` (radians, 0 = toward +z). The actor travels and turns with the capture.
  `travel: 0` plays in place; a negative travel knocks the actor backwards.
- Profiles: put `sideOK: 1` on fighters and keep them near the frame centre. The side view needs the angle to the camera
  between 1.12 and 2.0 rad, so an actor far off-centre switches to the front view.
- Tracking camera: `cam3.follow = actor key` (with `followK` < 1 to lag) moves the camera with the actor's capture travel.
- Live battle behind the hero: pairs of soldiers boxing and punching with different clip offsets, runners crossing, and
  `o.blasts` every ~1 s. See `episodes/gen/genmotest.py`.

## Expressions and arm poses

- Expressions: awkward closed confident cry determined eat excited fierce happy hurt laugh neutral sad scared shock shout smile smug strain think tired worry.
- Arms: idle hips wave point up cheer fists punch cross cheeks chin hold show sword slash grab strain shrug sad eat reach face hug.

## Gotchas

- An inline `//` comment on a minified line can swallow code. Check ES modules by copying to a `.mjs` file and running `node --check`.
- A prop that seems missing may just be off-frame (the Bible on Kuma).

Related: [motion rules](motion-rules.md), [series and cast](series-and-cast.md)
