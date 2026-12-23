---
title: Our style (from 2026-12-14)
date: 2026-12-14
tags: [style, characters, pipeline]
---
# Our style: drawn parts, rigged in a lit 3D world

> **Replaced for characters on 2026-12-23** by the 2D cut-out cast in `cutout/` (user: "ITS EXACTLY WHAT I WANTED"). See `cutout/README.md`. The rest of this page is kept as history.

Settled after a long day of tests on the room surgeon (`vault/Log/feedback-and-decisions.md`, 2026-12-14). What worked:
a parts sheet drawn by an image model (`docs/ref/kael/surgeon_parts_sheet.jpg`; NOTE 2026-12-21, user: this sheet and the warden are NOT Kael's style; his real look is in his videos, `docs/ref/up2/ref.mp4`), cut and rigged by us
(`docs/design/room_surgeon_cutout_v1.jpg`). What failed every time: characters drawn in code (traced cards, egg bodies,
canvas painting). The image model draws; Claude cuts, rigs, acts, lights, films and adds the effects.

## 1. Who does what

| Job | Who | Tool |
|---|---|---|
| Character art (parts sheet, face sheet) | Image model (Gemini, or ElevenLabs image if credits allow) | prompt template below |
| Cutting the parts, pivots | Claude | `tools/rick/cutout_parts.py` |
| Rig, acting, sets, light, camera, 3D props, VFX, render | Claude | `tools/rick/cutout_scene.py` |

Code-painted characters are allowed only by the checked method in section 2 ("Keep it simple"); never geometric primitives or tube limbs.

## 2. The look of the characters (Kael's construction)

- **Head:** big, about as tall as the torso. The face is wide with a broad rounded bottom: full cheeks, a soft wide chin.
  Hair frames it at the sides. The head sits straight on the collar, with no visible neck.
- **Body:** square shoulders about as wide as the head, the costume as its own shapes (coat panels, collar, logo), and legs
  long enough that the figure reads tall rather than stubby.
- **Arms:** thick coloured sleeves that match the costume, ending in big drawn hands with fingers (an open palm and a fist).
- **Line:** a thick dark outer outline with thinner inner lines, and one outline around clustered shapes (a fur band,
  hair tufts).
- **Shading:** soft gradient shading on everything, a soft shadow under hat brims and the chin, and deep folds in cloth.
- **Faces:** half-lidded eyes with an iris, and a brush-stroke mouth. A face must read as the right sex at a glance: men get
  a plain heavy lid line, straight brows and no lash flicks.
- **Flat, not 3D:** limbs are part of the drawing. Nothing on a character looks like a 3D tube or a plastic toy.

### Keep it simple (user, on a detailed code-painted warden: "way too realistic and loses our touch and identity")
Our identity is the level of abstraction of `docs/ref/kael/surgeon_parts_sheet.jpg`. Every character is drawn at that level:
- **Face:** no nose, no wrinkles or creases. Each eye is a simple shape under one thick upper-lid stroke with one thin line
  beneath, and a shut mouth is one thick stroke.
- **Shading:** flat colour with one gentle gradient per shape. Edge lights are flat lighter stripes (the sleeve, the coat
  trims), never airbrushed rims, gloss or modelled 3D volume.
- **Line:** a very thick dark plum-black outer outline (about 2.5% of the head's width) and only a few thin inner lines.
- **Detail:** few and bold. Hands are chunky flat shapes with two or three curved lines. Nothing is segmented, stitched or
  textured.
- **Proportion:** chibi. The head is 36-40% of the height, the body compact, the legs short, the hands big.
- **Colour:** rich and saturated, with darks in deep navy or plum, not grey-black.

Characters may be painted in code (Canvas 2D, `tools/rick/chars/`) when independent painters render, zoom in and compare with
the surgeon sheet over several rounds; a single unchecked pass in code is what failed before.

## 3. The parts sheet (what to ask the image model for)

Per character, two sheets on flat pure green (#00FF00), same scale, front view, at least 2048 px tall:

1. **Body sheet:** the head with its hat and hair, each arm as a separate piece (shoulder end cut off cleanly, the hand
   included), the body with legs and shoes, and each prop. Parts must not touch.
2. **Face sheet:** the same head, same size and angle, in several versions: neutral, blink (eyes shut), talking (mouth
   open), smirk or grin, shout, shocked. These swap on the rig for blinks, lip sync and acting.
3. Optional: extra arm poses (pointing, a fist raised, hands on hips) and a side view of the head and body.

Prompt template (naming rule: describe the character, never name the character, the series or the move):
> A cut-out puppet parts sheet of [visual description: e.g. a tall young man with a white spotted fur hat with a fur brim,
> dark sideburns, goatee, gold hoop earrings, open long navy coat over a yellow top with a black grinning emblem, cream
> trousers, black shoes]. Chunky cartoon style: big head, thick dark outer outline, thin inner lines, soft airbrushed
> gradient shading. Separate pieces, not touching, on a flat pure green background: the head with hat; the left arm with a
> fist; the right arm with an open hand; the body with legs and shoes; [props]. Front view, even lighting, no text.

## 4. Rig and acting (Claude)

- **Cards on pivots:** the body is hinged at the feet (lean, breathing), the head on the neck (tilt, bob), and each arm at
  its shoulder, tucked behind the costume so the cut end never shows. Face cards swap in 1-2 frames.
- **Pose to pose on the words:** anticipation (a small move the other way), a quick move with an overshoot, then a settle.
  Never ease into a pose and freeze.
- **Always alive:** breathing, sway, head tilt and arm drift on every frame, and a blink every 2-3 s.
- **Arms hang beside the body** at rest, never wrapped round it.
- **Only props and effects are 3D:** swords and similar props are 3D models held in the drawn fist (the fist covers the
  grip). Powers are 3D effects in the world (the room is a pale-blue dome with a bright edge, bursting from the palm with
  a camera kick).

## 5. World and camera

- Each character card stands in a lit 3D set: one hard sun and a cool fill, real shadows from a shadow twin turned toward
  the sun, and shallow focus on the cast.
- The camera glides in, lands and holds. On impacts and powers it kicks and pulls back so the effect reads. Cut every 1-2 s
  on the voice.
- **Sets mix both (user: "Mix both"):** Rick's real things in Kael's colour.
  - From Rick: real textures (Poly Haven wood, dirt, stone), one hard low sun, real cast shadows, set pieces that sit in
    the light.
  - From Kael: textures tinted to vivid painted colours (a strong blue wall, warm orange wood trim), a deep blue shadow
    fill, glowing practical lights in every set (lit windows, neon or screens) that also light the cast, then the finish
    in `tools/rick/grade.py` (saturation and contrast pushed, bloom round lights and powers, a dark vignette).
  - Example: `MOOD=mix` in `tools/rick/cutout_scene.py`; stills in `docs/design/room_surgeon_mixed_set_v1.jpg`.

## 6. Quality gates

- **Moving test first:** before any long render, show a 4-second moving clip of one key beat.
- **Full resolution for delivery:** the art must be at least as sharp as the frame. Ask for sheets at 2048 px or more.
- **Never deliver:** cut ends showing, green fringes, a hand detached from its arm, a limb crossing the face, or a frozen
  character.

Related: [the creator and Rick compared](creator-vs-rick.md), [motion analysis](motion-analysis.md),
[Rick's skill notes](ref/rick-style-short/START_HERE.md)
