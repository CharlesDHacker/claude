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

## Expressions and arm poses

- Expressions: awkward closed confident cry determined eat excited fierce happy hurt laugh neutral sad scared shock shout smile smug strain think tired worry.
- Arms: idle hips wave point up cheer fists punch cross cheeks chin hold show sword slash grab strain shrug sad eat reach face hug.

## Gotchas

- An inline `//` comment on a minified line can swallow code. Check ES modules by copying to a `.mjs` file and running `node --check`.
- A prop that seems missing may just be off-frame (the Bible on Kuma).

Related: [motion rules](motion-rules.md), [series and cast](series-and-cast.md)
