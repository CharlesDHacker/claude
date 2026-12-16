# Scenery playbook (hybrid 2.5D episodes)

How to build sets that read like the reference creator's: a 3D world that looks drawn, full of life, and composed around the characters.
This was learned from 225 frames sampled across their five videos and checked against our JP15 Kiyohime renders.
Follow it for every new set; run the QA at the end.

## What makes their scenery work (observed)

1. **The drawing lives on the surfaces.**
   - Bricks, planks, tiles, bark, books and paving all carry ink linework and grain strokes in the texture itself.
   - The colour under it is flat. Shadows are hard, flat shapes in a cooler, purple-leaning tone, never black.
   - Highlights are painted white strokes, not reflections.
2. **One colour key per location.** Each place has two or three dominant hues plus one accent, held for the whole sequence:
   - candy town: pink, lilac and teal
   - jungle: green and ochre
   - night city: violet and navy, with neon accents
   - lava domain: black and orange
   - castle at night: blue-grey, with torch orange
3. **Three depth layers in nearly every shot.**
   - A foreground element near the lens at a frame edge (big leaves, a pillar, a crate, a shoulder).
   - The characters in the midground.
   - A receding background ending in a **landmark silhouette** (cake castle, pagoda gate, moon, tower).
4. **The top third is dressed, never empty sky alone:**
   - bunting
   - string lights
   - wires
   - vines and overhanging branches
   - banners
   - drawn clouds
   - a big moon
5. **The ground is always readable and busy near the characters.**
   - Tiles, cobbles or leaf litter with drawn edges.
   - Three to six props at the characters' feet (crates, rubble, rocks, leaves, puddles).
   - Long hard cast shadows across the ground.
6. **Streets and halls are built in one-point perspective.** A repeating architecture module lines both sides and converges on the landmark.
7. **Light is local.**
   - One strong key light.
   - God-rays through trees.
   - Warm light pools under every lamp or torch.
   - Rim light on characters.
8. **Something always moves in the air:** petals, leaves, embers, dust, rain streaks, fireflies, sparkles.
9. **Cameras.**
   - Heroes are shot from low, waist height or lower, looking slightly up, with a wide lens so architecture converges.
   - Establishing shots look down the street axis.
   - Close-ups keep a slice of the set visible behind the head.

## Rules for our sets

- Use the drawn textures in `p3d/drawtex.js` for every surface:
  - `planks`, `woodGrain`, `stones`, `roofTiles`, `ground` (with pebbles, tufts, leaves or scribbles)
  - `bark`, `foliage`, `rockTex`, `tatami`, `water`, `bronze`, `cloud`
- No PBR metal or realistic materials.
- Materials go through `M()` (3-step cel ramp). Colour comes from the texture; keep `M()`'s colour white or a light tint.
- Every set needs:
  - a colour key, written as a comment at the top of the builder
  - a landmark at the end of the main axis
  - overhead dressing
  - foot props near the blocking marks
  - at least one particle system
  - drawn clouds or a moon in the sky
  - light pools under the lamps
- Use the kit in `p3d/kit.js` instead of one-off geometry:
  - overhead: `bunting`, `shimenawa`, `lanternString`, `nobori`
  - foot props: `crate`, `barrel`, `sack`, `rubble`, `lightPool`
  - architecture: `machiya` and `street`, `torii`
  - landmark: `pagoda`
  - foreground framing: `fgLeafTex` (via the shot field `o.fg`)
- Register decor as an occluder (`occAdd` or `inst(..., { occ })`), so the engine hides anything that blocks the camera's view of the subject.
- Shadows should be coloured, not black. Raise the hemisphere light or add a fill if the `dark` metric is high.

## Shot recipe (per beat)

| Shot | Camera | Must show |
|---|---|---|
| Establishing | eye height 1.6–2.0, looking down the street or hall axis, fov ~50 | landmark at the vanishing point, overhead dressing, characters small in the lower third |
| Hero / reaction | low (0.5–0.9), 2–3 m away, slight upward tilt, fov 44–50 | overhead dressing behind the head, a foreground frame (`o.fg`) |
| Two-shot | 5–6 m back (the 9:16 frame is narrow), eye height 1.2 | both characters whole, props at their feet |
| Crane / overhead | 6+ m up, looking along the axis | rhythm of the repeating architecture, the landmark |

Foreground framing: use `o: { fg: { side: 'tl' | 'tr' | 'bl' | 'br', k: 0.8–1.2 } }` on about one shot in three. Never use it on two consecutive shots.

## QA (run before every full render)

```
python3 tools/scenery_qa.py frames a.jpg,b.jpg,...      # stills
python3 tools/scenery_qa.py video videos/x.mp4          # whole video, 1 frame/s
```

It compares against `tools/scenery_targets.json`, the reference creator's p25–p75 bands:

| metric | reference band | meaning |
|---|---|---|
| detail_top | 0.07 – 0.20 | drawn detail in the top third; LOW means an empty sky or roof |
| detail_mid | 0.13 – 0.26 | detail in the middle; HIGH means cluttered behind the faces |
| detail_bot | 0.05 – 0.16 | ground detail |
| empty_top | 0.34 – 0.70 | flat area in the top third; HIGH means unfinished |
| sat | 0.42 – 0.65 | saturation; LOW means washed out |
| val_spread | 0.42 – 0.71 | value structure |
| hues | 3 – 5 | hue families; fewer than 3 means a monotone set |
| dark | 0 – 0.01 | crushed blacks read as CG; drawn shadows are coloured |

Calibration:

| Render | Fails |
|---|---|
| JP15 v1 (plain 3D) | 5 of 8: detail_top LOW, detail_mid LOW, empty_top HIGH, hues LOW, dark HIGH |
| JP15 v2 (drawn) | none (8 of 8 pass) |

The numbers are guardrails. Always also look at a contact sheet next to two reference frames.

## Process for a new set

1. Pick the colour key and the landmark. Sketch the main axis: where the characters stand and where the landmark sits.
2. Block the set with kit modules. Dress the overhead, feet and air layers.
3. Render four stills from the standard cameras in the table above. Put them next to reference frames and run `scenery_qa.py`.
4. Fix in this order:
   - empty areas: add dressing
   - washed-out colour: commit to the key
   - clutter behind faces: simplify the mid band
   - crushed blacks: add fill light
5. Only then write the shots. Re-check the stills of each shot's mid-point before the full render.

The demo set is `town` in `p3d/kitsets.js`: a festival street at dusk, with machiya both sides, bunting and lanterns, banners, crates, light pools, and a torii and pagoda as the landmark.

## Characters (applies from the next episode)

- **Drawn finish on every card**, automatic in `p3d/engine3d.js` → `finish()`:
  - a hard cel shadow on the side away from the set's light (`set.rimDir`), tinted `set.shade`
  - a thin rim light on the lit side
  - a heavier outer ink contour
  - a thin light "sticker" rim, as in the references
  - Turn it off per actor with `finish: false`.
- **Keep the current proportions for everyone** (decided after the lineup test). Chunky big-head mode still exists in the engine (`chunky: true`) but stays off; don't use it unless asked.
- **Mio and Kon keep their designs.** Only the finish applies to them.

## Living places, furniture and extras (added for JP17)

- **Crowds in every host scene in a town, city or beach.** People do what fits the place:
  - strollers and joggers walking toward the camera
  - people crossing the frame
  - pairs chatting: `chatter: 1` makes their mouths move, and partners alternate via `ph`
  - a tourist photographing the landmark: `hold: 'phone'`
  - kids playing, someone waving
- **Staging the crowd.**
  - Shoot host scenes along the street or beach axis (one-point perspective), so the narrow 9:16 frame has depth to fill.
  - Use the `crowd()` helper in `episodes/gen/genj17.py`. Keep extras out of the hosts' immediate frame.
- **Background adults wear clothing for their setting.**
  - Modern summer seaside: short sleeves (`sleeve: 'short'`), `bottom: 'shorts'` / `'dress'`, sandals, sunglasses (`glasses: true, shades: true`), bags (`bag`) and hats (`capT`, `sunHatT`). No business suits on a beach.
  - Historical scenes: period dress (kimono, hakama, armour).
- **Anything a person sits or stands on must be detailed:**
  - thrones: `throne()` has a carved frame, dragon armrests, a lacquered dragon panel, a brocade cushion, a canopy, a footstool and a rug
  - boats: `fishingBoat()` has gunwales, rowing seats, ribs, oars, a rope coil and an optional lantern
  - war junks: `junk()` has railings, rigging, stern windows, a rudder and an anchor
  - benches: slats with iron frames
  - Never use a bare box as furniture.
