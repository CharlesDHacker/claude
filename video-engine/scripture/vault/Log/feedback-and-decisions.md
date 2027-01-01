---
title: "Feedback and decisions"
date: 2026-12-10
tags: [log, feedback]
---

# Feedback and decisions

Newest first. Add an entry whenever the user asks for or corrects something.

## 2026-12

- **The creator upgraded his visuals, camera and animations** (2026-12-11; new reference video saved as `docs/ref/up2/ref.mp4`). Matched in OP08: mood lighting per set (sunset war, navy night, dusk), stronger grade with bloom and vignette, a moving camera in every shot (push, arc, crane, low hero push) with shallow focus, and whip-blur transitions on changes of place. The old-look render was stopped at 267 frames and redone. Motion rule 7 and the motioncheck camera limits changed to match. Not yet copied: packed foreground crowds, glowing auras, glitch name tags, animated subscribe end card.
- **OP08 naming rule**: no character, series or move names anywhere except the ElevenLabs narration script. Code, keys, file names, effect names, prompts and burned-in captions use visual descriptions instead. Applied in OP08: files renamed (`art/op08cast.js`, `p3d/op08sets.js`, `episodes/op08-free.lines.json`) and captions say "he", "the giant", "the admiral", "his brother".
- **OP08 cast must look like the real characters** ("who tf are those guys"): the first stand-in designs were rejected. The user sent 6 reference images (crescent fortress island, white castle HQ with kanji, the giant captain, the sacrifice, the magma admiral, the kneeling fire youth). The cast and fortress were rebuilt to match them ([op08-free](../Videos/one-piece/op08-free.md)).
- **OP08 brief**: "an amazing video, something that would take all night to finish while being in exceptional quality". Picked: Ace's death at Marineford, 2-minute epic (about 110 shots, new cast, battle VFX, 60 fps).
- **OP07 Laboon must be in the water** (on the test sheet, baby Laboon sat on the pink rock: "Isnt on land / In water*"). Fix: whales now always swim with about a third of the body under the waterline and a splash ring at the water; the rock ledge moved left so no whale overlaps it; the spout was redrawn as a blue water fountain.
- **OP07 references sent**: Twin Capes lighthouse, the Red Line and canal, the Rumbar Pirates on deck, Crocus, Brook with violin, baby Laboon, scarred Laboon with Luffy's Jolly Roger. Saved in `docs/ref/op07/`.
- **Vault on phone**: the user opened an empty "Animations" vault in Obsidian on iPhone; the notes are delivered as a zip (Animation-Notes.zip) to unzip into that folder. Send a fresh zip after each video.
- **Obsidian vault**: "write notes on our animation videos from now on. Add all our data to it." This vault is the answer; update it with every video.
- **OP07 picked**: idea 3, Laboon (Why Laboon hits the Red Line).
- **OP06 title**: the user asked for a title; options were given with the delivery.
- **Narration style**: "Analyze the narration style of the other creators videos then see how we can improve ours." Result: [narration rules](../Pipeline/narration-rules.md).
- **New narrator**: "Our narrator is kinda mid / sucks, find a better one, I got more credits." Switched to Clancy.
- **Music**: no clapping sound; similar vibe to the reference creator's background track; quieter than the narrator but "loud enough to hear"; the audio should give off a vibe. Result: beatgen moods + musicbed at -9 dB ([music and mix](../Pipeline/music-and-mix.md)).
- **OP06 topic**: "do 2", Kuma's "nothing happened". Use real 3D models for Zoro's swords. Reference images sent: Sorbet church, Thriller Bark, Kuma, young Kuma with Bonney, Luffy's Thriller Bark outfit.
- **Motion overhaul**: "We can keep our artstyle, the issue is character movements." Characters must move as fluidly as the reference creator's. Rules made permanent: [motion rules](../Pipeline/motion-rules.md).
- **Process**: show a motion contact sheet before every full render.

- **Poses switched together, one set per scene.** The user said the movements look like poses switched together and every
  scene plays on one set, and asked for a live view while characters act (the world moving behind them and a camera that
  follows them: "Both"). Decision: retarget real motion capture onto the paper rig, put a fighting crowd, runners and
  blasts behind the hero, follow the hero with the camera, and change place every shot. A 10 s test comes first.

- **Mocap test: "sick", but no feeling in the run.** The user liked the 10 s motion-capture test but felt nothing as he ran.
  Realism rules from the user: a brother about to be punched runs faster with a worried, desperate face; nobody smiles
  in a war (background fighters included); stepping in front of the punch must be one fluid motion, running straight into
  it and being hit at once, with no stop first; the punch must show the lava. Then asked for new video ideas and the cast needed.

## After the mocap test: OP09 direction, narrator, Rick style
- The reference creator's appeal is in the **arms**: noodle-like, thick and flexible. Built `art/rickman.js`: a Rick-style base person (wobbly off-white front-on head, dark bean body, ink noodle legs) with one-width curved tube arms and mitten fists, driven by mocap joints.
- Blender is for **worlds only**, never 3D character models. First world: `worlds/duelIsle.glb` (split fire and ice island for OP09), built by `tools/blender/duel_isle.py`.
- The narrator sounded **muffled, like a phone**. Measured: the raw ElevenLabs take itself is dark above 6 kHz, our chain does not dull it. `tools/musicbed.py` now brightens the voice (high-shelf, presence, de-esser, light compression); `VOICE_EQ=0` turns it off.

## Rick-style base person: structure vs clothing
- First pass put the creator's thick arms and a wide coat on Rick's narrow bean: "the body is so much more slimmer than
  everything else". The creator's characters were measured (`docs/creator-proportions.md`): torso 1.1 to 1.5x head width.
- Legs are only thin where skin shows; clothed legs take the clothing's shape (trouser columns, shorts over sticks).
- Final direction: **Rick's structure** (head, bean body, short build) with the **creator's clothing and limbs**. Keep the
  bean, but wide; feet are flat-soled shoes, not round blobs.

## 2026-12-12: characters are never 3D
- After the redo of the curly-haired admiral on the flat Rick-style renderer, the user said: "I never want it in 3d NEVER".
- Decision: characters are pure flat 2D. One flat colour per shape and an ink outline. No soft or gradient shading,
  no blurred light bands, no 3D models. `flat2d: true` on a look switches the flat renderer to this mode. Only the
  world may be 3D (matches the earlier "No 3d models just the world itself").
- Added as rule 12 in `video-engine/scripture/CLAUDE.md`. Design sheet: `docs/design/iceSuit_flat_v2.jpg`.
- Then: "You were on track going in the direction now you're reusing styles ive already said i didnt like". The flat-actor
  look in `rick/lib/flat.js` had already been rejected on 2026-12-09. Back to `art/rickman.js` (the "getting closer" version):
  coat, collar and suit drawn as one silhouette (shared outline, inner lines thin and soft), thicker sleeves (armW .56),
  bigger fists, no gradients. Sheet: `docs/design/iceSuit_rick_v3.png`. Rule 12 updated to name the right base.

## 2026-12-12: the user's improved admiral sheet
- The user sent an improved version of our sheet ("this is an improved look"), saved as `docs/design/iceSuit_target.webp`.
- Matched in `art/rickman.js`: rounded-square head lifted clear of the shoulders, big round afro, green sleep mask with a
  diamond print and two printed eyes, tall stand-up coat collar in front of the hair, coat worn as a cape with white front
  edges and a dark inside, straight white vest with collar points, purple shirt V, yellow tie and dark buttons, gold oval
  epaulettes with long flared fringe, dark purple sleeves, big fists, dark flat shoes, no rim light, no gradients.
- Side-by-side: `docs/design/iceSuit_rick_v4.png`.
- User: "how do you manage to make it worse?" / "Why cant you replicate it without?" Cause: shapes were eyeballed and
  pushed through generic proportion knobs. Fix (method to keep): measure the reference on a grid in head-half-width units,
  sample its colours, draw every shape at those coordinates (`RICK_LOOKS.iceSuit.draw` in `art/rickman.js`), and check by
  overlaying the drawing on the reference at 55%. Arms and legs still follow mocap joints. Sheet: `docs/design/iceSuit_traced_v5.jpg`.
- User: "ours is more squared and stiff, theirs is more circular and looks so much more appealing". Every part redrawn with
  curves: round head, bumpy round afro, vest with round shoulders, bowed sides and a curved hem, bowed cape edges with round
  corners, tapered round-ended sleeves and trousers, dome shoes, round fists with curled fingers, curved collar blades,
  swinging epaulette fringe and a breathing bob. Rule of thumb: no straight edge or hard corner anywhere on a character.
  Sheet: `docs/design/iceSuit_round_v6.jpg`.
- User asked for the sheet recreated 1:1 as modular SVG (groups per part with pivots, all three poses, labels, no
  improvisation). Built `tools/trace_sheet.py`: 4x upscale, figure mask from the outline, tint-weighted k-means palette
  (30 colours from the sheet itself), majority-smoothed regions traced with potrace into Bezier paths, split into
  cape_back / cape_front / legs / torso / head / arms by per-pose polygons (`tools/trace_sheet_parts.json`) plus colour
  rules; back parts spread under front ones (no seams) and the lining is filled in behind limbs so rotating one leaves no
  hole. `tools/trace_sheet_assemble.py` adds the frame (title, swatches, rules, notes, labels). Output
  `docs/design/admiral_sheet.svg` (3.1 MB), mean pixel difference 7/255 vs the sheet. Left out: the anime reference art,
  the portrait inset and the franchise subtitle (naming rule), and the kid.
- User on the traced SVG: "Alot more like it". Decision: character art comes from a reference sheet traced with
  `tools/trace_sheet.py` (not hand-coded shapes). Next characters follow the same path: sheet -> parts JSON -> trace.
- "make him move first": `tools/svg_motion_test.js` animates the traced parts about their pivots (idle breathing, head
  sway, wave, arm pumps, jab, fighting-stance bob, cape lag) and swaps poses with squash and stretch. Video:
  `videos/admiral-motion-test.mp4` (6.4 s). Known limit: big rotations expose cut edges, since nothing hidden behind a
  limb exists in a single drawing.
- User (phone screenshots): "When you traced it there's flaws". Fixed in the tracer: stair-stepped edges (stronger
  majority smoothing, sigma 3 at 4x, outlines weighted to survive), speckled muddy patches (18 colours instead of 30,
  bigger speck removal, smoother curves), seam lines (parts only spread under parts painted later; every path also strokes
  its own colour 0.45 px; the torso no longer grabs cape lining), the grey hole behind a moving arm (lining fill now spans
  the coat's full width on every row), blotchy hair highlights (softened toward the hair colour). SVG now 1 MB.
- User: "disregard this just go back to the old one". Reverted the tracer, SVG and motion test to the first traced
  version (commit 4bc555d): the cleanup pass made it look worse to the user. Keep the original trace detail.
- Then: "Not the traced i mean just go back to our original ones". Decision: back to the original paper-doll cast style
  (OP08). Added `iceSuit` to `art/op08cast.js` (afro with new `span`/`size` options in `art/paper2d.js` so the curls sit
  behind the head, sleepMask hat with printed eyes, purple shirt and tie, white vest, white coat with epaulettes,
  `iceSuit@ice` frosted hands). Lineup still beside the magma admiral: `docs/design/op09_cast_paper.jpg`. Rule 12 rewritten.
- User: the paper ice admiral looked off; "Clothes should look layered". Rebuilt as three outlined layers like the
  reference: purple long-sleeved shirt -> white sleeveless vest (small V, purple buttons, narrow yellow tie) -> long white
  coat over the shoulders to the shins (coat `len` counts up from the feet: .2 = shins, .95 = hips) with epaulettes.
  Bored half-lidded face (`expr: tired`). Note: in the paper style the user WANTS visible clothing layers.
- User: "Jesus that's awful redesign both". New file `art/op09cast.js` (OP08 untouched): `iceAdm` and `magmaAdm` with
  smaller heads, adult proportions, coats worn as real capes (`S.cape` with stand-up collar and lining) instead of boxy
  coat panels, epaulettes on the shoulders, magma admiral's open floral collar, gold buttons and rose over the maroon
  jacket. Still: `docs/design/op09_cast_paper_v2.jpg`.
- User: "pants shouldnt have folds, buttons are legit floating". Fix: no `legLow` on trousers (it adds a second
  outlined lower-leg piece = a knee "fold"), so each leg is one clean shape; buttons now sit on the vest/jacket front
  panels beside the opening (x = opening edge + 16 px) and only between the V and the hem. Rule: never place buttons
  in the open middle of a jacket. Still: `docs/design/op09_cast_paper_v3.jpg`.
- User: "I just hate our style bro" (about the paper-doll style). Open decision: the only character art the user called
  better this session was their own improved sheet (`docs/design/iceSuit_target.webp`, traced: "Alot more like it").
- Decision (user picked it): the user's sheet style is the house style. Characters = sheet -> trace -> animate.
  ElevenLabs balance 2026-12-12: 5,414 of 10,000 credits left (free tier), kept for narration.
- User: "Make an entire fresh new look" -> "Nothing eleven lab generated" (no AI images). Three code-drawn style
  directions (`docs/design/fresh_styles_v1.png`): "worse than our old designs, make it better". Next: the sheet-traced
  admiral (`RICK_LOOKS.iceSuit.draw`) with a rich finish (`o.rich`): soft blurred core shadow and a cool rim on every
  shape, lit stage. Still: `docs/design/admiral_polished_v1.png`.
- User: "How is that improved?" then "trace the anime creator's design but then use it to actually make the thing out of
  code" and "there are similarities between his designs and ricks". Measured the creator's suited character
  (`docs/ref/up2/ref.mp4` @31.6 s): round head 2.1R x 1.86R, no neck; one jacket block 2.5R tall, ~2.85R wide, the arms
  are round sleeve bulges forming its sides with mitten fists at the hips; long thin legs (~1.8 heads); ~4 heads tall;
  dark outline + warm rim light. Rebuilt in code as `art/creatorman.js` (`creatorMan`, look `iceSuit`), compared side by
  side with the creator frame: `docs/design/creator_built_v1.png`.
- User: "No where near close". Lifted the creator character's exact outlines from the frame (GrabCut silhouette, colour
  regions, simplified to spline points in head units) into `art/creatorshapes.js`; overlay confirms the silhouette.
  User: "The silhouette matches sure but whats rendered sucks". Added the creator's render: cut-out card thickness (light
  edge band + warm hot line), thick stamped outer outline, multiply shadow mass and scene tint, soft-light grain.
  Comparison (creator | code replica | admiral on the same construction): `docs/design/creator_render_v2.png`.
- User: "Holy shit this is still ass bro". Conclusion: hand-coded vector drawing does not reach the creator's painted
  look no matter how it is measured. Open question to the user: source art from an image model (then cut into parts and
  animate in code), or from a sheet the user supplies.
- User pasted the transcript of the Rick's-clips breakdown video (six keys: composition, characters, textures and models,
  light and colour, camera, sound). Its skill is already in `docs/ref/rick-style-short/` (SKILL.md, characters.md,
  world.md, camera.md, animation.md, research.md; the `kit/` code folder is NOT in the repo). Key finding: the characters
  are deliberately loose 2D cards (white wonky heads, light lilac shade crescent, brush ink thick on the shadow side,
  clothing inside one outline, black stick limbs); the look comes from the 3D world they stand in (Blender Cycles,
  normal-mapped cards taking the scene light, shadow twins, one warm sun + rim, Poly Haven sky/ground/props, three-level
  composition, a camera that never stops). Judging characters alone on flat backgrounds was the core mistake.
- "Yea" to the six-keys test: one 5 s shot of the ice admiral as a card in a Blender world (Poly Haven sky, ground and
  boulders; network access to Poly Haven approved). Then "add sleeves and pants and coloring" (purple sleeves, white
  trousers, brown skin), then "make it 1000x cooler, it looks like a bobblehead": head cut to 72% and set lower, a raised
  hand with a glowing ice crystal, the other hand in his pocket, dusk sunset sky, a low backlight sun with long shadows,
  ice shards erupting behind him (glassy, ink outline), frost cracking across the ground, ankle mist, drifting glitter,
  a lower and harder camera push. CLAUDE.md rule 12 now names this card-in-3D approach as the house style.
- "His coloring needs work and the environment is a bit too hyper realistic": the card now gets hand-painted cel colouring
  (`shade()` in `tools/rickcard.py`: a hard cool lilac shadow shape on the side away from the sun and a thin warm sunset
  rim on the lit edge, per part), richer purple, cleaner skin, and the card is mostly self-lit so its colours read true.
  The world went stylised: a painted procedural dusk sky with flat clouds and a sun glow (the photo HDRI only lights the
  scene), flat three-tone ground, faceted low-poly rocks with toon shading and ink outlines (the scanned boulder looked
  speckled). A Kuwahara paint filter on the world was tried and dropped (blocky smears).
- "Its not bad just looks grainy it needs better visuals and try making frost appear on his body". Grain came from no
  denoiser in apt Blender 4.0 plus a 50 % render upscaled. Fix: Blender 5.3 as a Python module (`pip install --target
  build/pybpy bpy==5.3.1`, has OIDN), full 1080x1920 at 20 samples (~40 s/frame), bloom only on the brightest highlights.
  Frost on his body: `tools/rickcard.py` writes `iceAdm_frost.png` (ice-blue crystal cells, white cracks, spikes past the
  outline) and `iceAdm_grow.png` (arrival time from his boots and from the crystal hand; face and crystal kept clear);
  the card material reveals it as a keyframed threshold rises, with a dark-blue leading edge, and ink lines show through.
  Found on the way: the scene read the card from `build/rickshot/` while the repaint went to `build/rickshot/card/`, so
  the earlier clip still had the old colouring.
- (screenshot, circled the top-left of his head) "Fix here add more details to clothes and do the magma man". Fixed: the
  head's warm rim was painted after the hair and drew an orange arc over it; the band and its print spilled past the head;
  a skin gap showed between hair and band. Skin shading now goes first, the hair is one mass down under the band, the band
  is clipped to the head. Clothes: shirt collar points, tie knot and stripes, lapel stitching, darts, double hem, pocket
  square, button shine, purple cuffs with gold buttons, elbow creases, trouser creases and hems, shoe soles, gold cape
  piping, epaulette buttons. Magma admiral card built the same way (`magma_admiral()`: stern face, white cap with teal
  band, maroon double-breasted jacket over a red floral shirt, pink rose, lava fists with drips) plus a magma world
  (`LOOK=magmaAdm`: burning sky, black crust with spreading glowing cracks, lava-veined basalt spires, smoke, embers,
  fist lights); magma veins spread up his arms the way the frost does on the ice admiral.
- "after this you can push with the video itself. Tell me who you'll need": go-ahead for OP09 production.
- (reference frame, saved as `docs/design/magma_ref_user.webp`) "Magma looks a bit much try to make it more like this".
  Magma is now flat cel lava like the reference: red body, vertical orange flame shapes with yellow hearts, dark-red
  edges; it pours down from his chest in drip fingers (wavy melt line, stays on the jacket) and climbs his arms from the
  fists; fists are lumpy bubble masses with drips, no white-hot cores; glow, crack and vein emission all lowered; smoke
  is rose-brown. Suit a truer red; two navy stripes over the cap crown.
- OP09 go-ahead ("go on with the actual video") with references for the fleet admiral, the split island, the five elders,
  the bicycle exit, marines and the magma admiral's face (`docs/ref/op09/`). Feedback on the way: "Improve the look of the
  lava" (banded cel lava with contour lines, pours from the chest in drips); "You dont need to alter his entire face"
  then "the stern one isnt appealing, keep his goatee maybe the scar" (house-style half-lidded glare + goatee + small
  scar); "his eyes should not be visible with his mask down" (printed eyes dropped in the nap pose); "are all their facial
  expressions just anger" (face template now has calm, kind, alert, smug, weary, serene, stern, angry; only one elder is
  angry); "Hurry up with blender" (video renders at 50 % size, 12 samples, about 5 s a frame, denoised, then upscaled).
- OP09 pipeline: `tools/blender/op09_render.py` renders every shot from `build/op09.timed.json` (sets: ice, magma, duel,
  hq, elders, sea, island; card moves; powers; impact flashes); captions and title via `tools/op09_ass.py` (ASS, burned
  in with ffmpeg); music `beatgen` hype seed 9.
- "The world should look more fuller" then "Didnt i give you a video on the creator making a video like this?" and the
  creator's own video of this story (`build/creator_making.mp4`, 69 s). Lesson logged: follow `docs/ref/rick-style-short/world.md`,
  not my own shortcut. Sets now use Poly Haven textures as luminance x our colour (`sh_tex`/`tex_mat`), Poly Haven props
  (`kit`/`put`: boulders, cannons, crates, barrels, street lamps, ships, armchair thrones, chandeliers, busts, dead trees),
  graded puresky HDRIs, ranks of marines, mountain ranges, shard fields, lava pools.
- "didnt i teach you on animation. Why is magma guy and ice guy in one singular pose": single painted pose per card was
  wrong. Now the creator's rig (`characters.md` section 4): `tools/rickcard.py LOOK_rig` paints body, head and prop as
  separate cards; `toon()` in `tools/blender/op09_render.py` adds 2-bone IK tube arms and legs, hand discs and feet on a
  camera-facing plane, posed every frame from acting channels (`acting()`: pocket, raise, point, fists, cross, salute, hips,
  punch with anticipation, recoil, walk, shake, nod, snore, hop, drop, enter, exit) plus always-on sway and head tilt.
  Still missing versus the creator: face changes per beat (one painted face per head), 3/4 and side views, lip flap.
- (circled bow legs) "Yo wth is this. Notice when characters look at each other we see their side profile": side-profile
  heads and narrowed bodies for both admirals (`LOOK_siderig`), mirrored rig without negative scale, fighting stance,
  straight-boned limbs with a rounded joint (no hooked bezier noodles).
- "I still dislike the backgrounds", "their backgrounds mog ours", "Their colors are more vibrant... not just realism slop",
  "We have dull colors": the world is now FLAT VIVID CEL like the creator's (`sh_cel`, Standard view transform, clean gradient
  skies, flat cyan sea with white wave ticks, puff clouds/smoke/snow trees, cut-out flames, fat orange lava cracks). Photo
  textures, HDRI skies and the AgX grade are out. This reverses the Poly Haven texture step taken earlier the same day.
- "Make the buildings look better. And have the elders be silhouettes, explain more about the island too": tiered fortress
  with hip roofs, window-grid walls, gate house, ramparts and towers; the five elders are dark silhouettes with glowing eyes
  in a dark hall with light shafts; two new narration lines about the island (green lab island, chemical weapon, sealed off;
  the lake that splits it) with new shots (lab domes, purple gas, KEEP OUT board, lake). Add-on take: 310 credits.
- "Did you even learn anything from their structures? I see nothing changed just lighting poses. In our old style we
  actually had expressiveness, fluid movements": the biggest miss of the day. Fixed with (1) a face rig: heads painted with no
  face, then eyes, lids, pupils, brows and mouth as separate animated parts with 13 expressions that the acts drive (punch =
  rage then shout, hit = pain, hop = shock) plus blinks; (2) springs on hands, feet, lean, head and squash so every move
  overshoots and settles, with a 12-frame pre-roll; (3) more acts (charge, kick, uppercut, cheer, shrug, wave, talk, laugh,
  facepalm, headshake); (4) the creator's staging: intro labels, the giant ice fist vs lava fist clash, a visual per phrase.
  Rule: show a MOVING test clip of a key beat before any long render (stills hide dead poses).
- "I think the outlining looks off compared to our old videos" (2026-12-13): the Blender rig had a thin painted line, a
  facing-ratio ink trick on the limbs and no sticker border. Audited the old engine (`p3d/engine3d.js` `finish()`,
  `art/paper2d.js`) and ten old frames. The old look is four layers, as fractions of head width: an even part ink line
  0.033 (head 0.039); a rim-light band cut as the silhouette minus itself shifted (0.0257, 0.011) toward the light and painted
  OVER the ink on the lit side, leaving a 0.007 hairline; an even dark contour ring 0.0166; an even cream sticker border
  about 0.018 beyond it. No dark edge outside the cream. Rebuilt in `tools/blender/op09_render.py` (`OL`, `outline_card`,
  `limb`, `blobpart`): cards get their ink fattened to that weight plus a rim band overlay, limbs and hands are stacks of flat
  tubes and discs, and the contour and cream sit behind the whole figure. Bug found on the way: where many see-through layers
  stack (two characters overlapping) Cycles ran out of transparent bounces and drew black bars; the limit is now 96.
- "He doesn't need an ice shard in his hand while fighting, just make it wrap around his hand" (2026-12-13): the ice
  admiral's power prop is now one faceted ice block hugging each fist (`ice_fist` in `tools/rickcard.py`), on both hands.
- "Have the soldiers walking in the background so it's active. And you have an image of how the base looks like" + the
  reference picture of the base + "Add detail to the dirt too and buildings" (2026-12-13): the base set (`set_hq`) is rebuilt
  from the picture (`docs/ref/op09/base_ref.png`): a pale stone keep with leaning sides, the brush sign with the gull emblem,
  cannon ports and a red rail along its top, a red-and-white castle of dark curved roofs above it, round white towers with
  green tops, a town of little houses on three terraces, stairs up the middle, a grey-blue brick wall with black dome
  cannons, tan rock peaks with red lookouts and flags, white clouds. Walls are painted masonry (`brick_mat`), the yard has a
  worn flagstone path, dirt patches, cracks, pebbles and grass tufts (`yard_detail`). Two files of marines patrol the yard in
  side profile with the walk cycle (`marine_siderig`), plus a standing rank of guards. Rules: background people move; no
  blank ground and no blank walls; build named places from the user's reference, not from a generic idea of them.
  Speed lesson: building a detailed set with `bpy.ops` primitives took 3 minutes a shot (every operator re-evaluates the
  scene); the same set built through bmesh and the data API takes about 8 seconds.
- "Give me constant updates on when the video will be done" (2026-12-13): post a short status with a time estimate at
  every step of a long job, and render in chunks so each chunk end is an update.
- "Those designs suck. I told you to add details to the clothing, they shouldn't ever be low poly. Same for the background" (OP10,
  2026-12-13), with references (`docs/ref/op10/`: the clone kids close-up, the future city, the cloud with the lab dome, the
  scientist, the cloning lab). Rebuilt: every garment has seams, folds, stitching, trims, buttons, buckles; folded feathered
  wings in three rows; layered glowing flames; loose hair locks; the scientist from his reference (tall wrinkled head, apple hat,
  side puffs, ball nose, tongue, polka-dot shirt, gold pack). Sets are smooth (48-segment, smooth-shaded) and built from the
  references: glass domes on gold saucers on barber poles, blue domed towers with portholes, a pink bulb tower, a block tower,
  a controller sign, gold ring chains, palms with leaflet fronds; the lab with egg capsules on hose feet, hazard-striped
  machines, a bolted porthole, a robot arm, pipes and mist. Rule: no blank garments and no low-poly props, ever; build each
  place from the user's reference images.
- OP10 round 2 (2026-12-13): "improve on all the wings", "the background still looks empty", the swordsman's design "needs major
  improvements", "the old guy doesn't wear a backpack, that's just for that specific scene", "improve on the girl's hair", then
  "the fire is behind their backs, not on their hair", "make her face look more feminine", "the legs get separated", and "the
  quality of the buildings back then was so much better, why is this crappy now". Done: folded feathered wings (leading edge,
  scalloped rows, sheen); the fire moved off the hair to blaze up from behind the back, in front of the wings; bangs, sideburns
  and a popped collar for the swordsman; rolled cuffs and glowing green armbands; a parted, side-locked hairdo for the girl and a
  feminine face option in the rig (`fem`: thin brows, lashes, blush, rose lips); clothing lengthened to the hip so legs join it;
  the scientist's backpack removed; generic filler buildings and the monorail replaced by more of the detailed reference
  buildings. Rules: a character's look comes from their usual design, not a one-off scene; never fill a set with generic
  blocks, only with detailed pieces of the reference style.
- **OP10 delivered, then: "characters just have like one pose and all you do is animate it switching around... in actual
  animations characters have all this freedom of movement... We previously went over this in our last style."** Right: the
  Blender rig only moved hands between about 25 preset targets, and each shot gave a character 1-2 acts. The old style's fix
  was real motion capture, so the Blender rig now plays it too: a 35-take CMU acting library (`mocap/lib`, built by
  `tools/mocap_lib.py`: explaining gestures, arguing, teaching, laughing, pointing, waving, shrugging, scared, sad, flexing,
  boxing, waiting, looking around, confident walks) retargeted onto the card rig by `tools/blender/mocap_rig.py`. Legs, hips,
  weight shifts, lean and head always play captured motion; arms do too unless an act places a hand on purpose (salute,
  crossed arms, hands on hips, timed punches). Each actor gets its own base take at its own offset, so no two move alike;
  point/raise/wave windows are found in the takes and land on the word. OP10's acting was rewritten to 1.16 acts/s per character.
  Rule: never drive a character from a handful of preset poses; captured motion underneath, acts on top.
- **"The clip looks unnatural when they just do random movements."** The first mocap pass played whole takes, so characters
  fidgeted with gestures nobody asked for. Rebuilt as the creator's pose-to-pose acting (`docs/ref/rick-style-short/animation.md`
  1.9, 2.1, 2.6): a calm idle layer (the stillest stretch of a standing take, arms damped toward rest) runs the whole shot;
  each act plays ONE gesture, a short wind-up into the take's most expressive key pose, then holds it as a moving hold and
  settles back when the beat ends; talking is a new held gesture about every .9 s. Rule: motion only where the narration asks for it.
- **"Yeaah i dont like this new motion thingy" / "The one we did on like the nothing happened"** (OP06, old p3d engine). Motion
  capture is dropped (kept only as an opt-in, `"mocap": 1`). The Blender rig now runs the OP06 acting, ported in
  `tools/blender/oldacts.py` from `p3d/acts.js` and `art/paper2d.js`: about 45 hand-designed key poses (upper-arm angle + elbow
  bend) each with its own stance, weight shift, lean, head tilt and expression; actions that snap into a pose with an overshoot
  (snapE), hold, and settle back to the pose before; slow arm drift, breathing bob, weight rolling between legs in calm poses,
  a dip through every pose change, nod beats, laugh bounce, shock hop; wobble lines (( )), glints and ground rings.
  Rule: the OP06 acting is the house motion.
- **Matching the anime creator's art style** ("how accurate can you replicate the anime creators art style like near 1:1";
  "Theirs isnt made by an artist its used with claude... similar [to Rick's clips] but it doesnt mean its the exact same").
  First flat test was "still off, by alot. The eyes, head shape, shape of the body, the sword is 3d i think". I then wrongly
  rebuilt the whole character as a 3D model: "Who told you to make it 3d", "I said only the sword was 3d". Corrected:
  characters stay FLAT painted cards; only props like the sword are 3D models in the scene. New painter `tools/crcard.py`
  works from measurements of their frame (1 unit = the face's half-width): round ball face with a hard-edged cel shadow,
  dark hair ring, heavy flat lash line with three flicks, grey half-hidden iris, purple under-eye arc, hat much wider than
  the face (1.38) with fur beads, thick navy ink (no sticker border, no gold rim), flat two-tone clothes with a light trim
  line, thick coloured sleeves, fingered hands. Test scene `tools/blender/cr3d.py` (card + 3D sword + fist card in front).
  Side-by-sides: `docs/design/creator_style_test_v2.jpg`, `_v3.jpg`. Also noted how their coat moves (docs/motion-analysis.md).
  Rule: do only what was asked; when the user names one thing as 3D, nothing else becomes 3D.
- **"Its still very off" / "The head shape is off the body is off the hands it all feels rigid."** My shapes were
  symmetric and mathematical (circle head, mirrored coat halves, upright body). Stopped guessing: `tools/crtrace.py` traces
  their frame into regions (hat, face, hair, hand) and the body outline is digitised by hand off a gridded enlargement
  (`docs/design/trace_surgeon/`); `tools/crcard.py traced()` repaints those shapes in our clean drawing. What the trace
  showed: the head leans about 12 degrees, the hat is a lumpy rounded box, the head is about as tall as the torso, the
  hanging arm is one big rounded bulge, the raised sleeve is a curved banana, the hand has four thin fanned fingers inside
  a thick dark-blue outline, the fur rope sags along a curve, lines are thin (about .022 of the face half-width) and shading
  is soft gradient. Side-by-side: `docs/design/creator_style_test_v5.jpg`. Rule: when matching a reference, measure or
  trace it; pose every character with a lean and asymmetry, never mirrored halves.
- **"In terms of structure theyre similar"** (Rick's clips and the anime creator). I put the surgeon drawing onto our rig
  in one go; the first still was **"heavily off"** (old pipeline's low camera and heavy grade, stubby arms, disc hands, a
  blob of a coat). The user stopped that and asked for a simpler first step: **"create ricks clips structure/body just with
  sleeves pants and a skin tone."** Built `rickBase` (`tools/crcard.py rick_base`, rig entry in `op09_render.py`): Rick's
  wobbly oval head in a skin tone, his off-centre bean body as a shirt with a pants band and belt, sleeves and pant legs
  drawn live, skin hands, dark shoes, one dark-plum line, no sticker layers, the acting face on top. New rig options:
  `head_s`, `head_dy`, `hip_y`, `hip_w`, `leg_len`, `arm_len`, `arm_w`, `leg_w`, `hand_k`, `ink_w`, `ink_col`. Sheet:
  `docs/design/rick_base_body.jpg`. Rule: build the plain base first and get it approved before adding a costume.
- **"Not his structure dawg"** then **"Dont adjust just start from scratch."** The user sent a Rick's clips tutorial video
  (`docs/ref/rick/`); its transcript says his look comes from real textures, real light and shadows and a moving camera.
  Built a new character system from scratch, apart from the old rig: `tools/rick/paint.py` (head, egg body with shirt,
  belt and pants, face cards per expression) and `tools/rick/scene.py` (painted cards on his skeleton, thin coloured
  sleeve and pant tubes with a line behind, real plank and dirt textures, one hard sun, shadow twins behind the cards,
  a camera that glides in and lands, keyed acting with anticipation and settle, breathing, sway, blinks). Proportions
  measured on his frame. Sheet: `docs/design/rick_scratch_v1.jpg`.
- **"Sleeves shouldn't wrap around its body"**, **"is the sleeves supposed to be 3d? Arms and limbs i mean"**: in Rick's
  rig the limbs are 3D curve tubes with a flat ink material, so they read as drawn lines. Ours were lit like solid objects and
  their shoulders sat at the body's edge, so they bowed round its side. Now: flat unlit limbs with the line just behind them;
  shoulders inside the body, arms hanging over its front.
- **"The entire point of this was so you have a base... turn the character into the guy whos ability is room"**, then
  **"Yikes that's bad bro"** on the first try (a tiny toy in the frame, washed-out skin, a coat skirt that hid the egg,
  a dome of glare). Then: **"Take inspiration from the anime creator who i'll now be calling kaels designs and how he puts
  the limbs body and head shape together."** Rebuilt as `tools/rick/kael.py` from Kael's own frame of the surgeon
  (`docs/design/trace_surgeon/frame.png`): a big wide head straight on a black turtleneck (no neck, no egg), square
  shoulders as wide as the head, the long open coat as its own shape with the yellow top showing, THICK coloured sleeves
  and big drawn hands (open palm, fist round the sword), short sturdy legs, his lash-wing eyes and brush smirk, the tall
  spotted hat with the bead band. It runs on the Rick machinery (`tools/rick/scene.py` reads the build's `rig.json`): a lit
  plank room, the sword as the only 3D prop, the room as a pale-blue dome bursting from the raised palm.
  Sheet: `docs/design/room_surgeon_kael_v1.jpg`. Name the anime creator "Kael" from now on.
- **"He looks feminine i hate how the arms and legs are 3d and his overall body just looks short"**, **"So much errors here bro"**:
  the lash flicks, round face and pink under-eye blush read female; the tube limbs read 3D; the legs were stubby. Now: a longer
  face with a narrowing jaw, plain heavy-lidded eyes (straight lid line, no flicks), straight brows, two dark lines under each
  eye, a nose stroke; limbs are FLAT drawn strips (`Ribbon` in `tools/rick/scene.py`: colour strip tapering to the wrist or
  ankle, round ends, an ink strip just behind), never 3D tubes; long legs and arms, coat below the knee; resting arms hang
  almost straight. Sheet: `docs/design/room_surgeon_kael_v2.jpg`.
- **Asked whether I could draw and animate the characters instead**, then passed on a rendering brief from Gemini: smooth
  bezier paths, multi-stop gradient fills, soft blurred shadows clipped inside shapes, a thick outer silhouette with thin
  inner lines, layered eyes. Built `tools/rick/canvas_paint.js`: the parts painted with real HTML5 Canvas 2D in headless
  Chromium, saved as the same part files, so the rig and scene use them unchanged (`rig.json` `painted`: the card shows its
  own shading with a little scene light). Kept the user's own calls where the brief disagreed: the tall build (the brief asked
  for a chibi head at 45% of the height) and flat limbs (the brief asked for rounded shaded limbs). Still:
  `docs/design/room_surgeon_canvas_v1.png`. A fully drawn approach (one outline per frame, tweened between key poses) is
  offered as the next test.
- **"His head shape is off anaylze the other creators one and get that head shape a 1:1"** (measured: Kael's face is wide with
  a broad rounded bottom, wider than tall below the hat band; ours was a long narrow oval), then the user sent a parts sheet
  Gemini drew in Kael's style: **"Gemini was able to easily recreate that style"**. Decision: an image model draws the art,
  Claude cuts, rigs, lights, animates and adds the effects. `docs/ref/kael/surgeon_parts_sheet.jpg` (head with hat, two arms
  with hands, body, sword, on green) -> `tools/rick/cutout_parts.py` (green key, despill, parts, pivots) ->
  `tools/rick/cutout_scene.py` (cut-out rig: body hinged at the feet, head on the neck, arms rotating from behind the coat's
  shoulders with anticipation, overshoot and settle; the 3D sword kept upright in the fist; the room dome from the raised
  palm; the Rick world and camera). Stills: `docs/design/room_surgeon_cutout_v1.jpg`. The sheet has one face, so faces
  need drawn variants (blink, talk, smirk) from the same source.
- **"What can you take away from this to make this our style from now on"**: written up as `docs/style-guide.md` and put at
  the top of `CLAUDE.md`: image-model parts sheets in Kael's construction, cut and rigged by Claude in a lit 3D world, 3D
  props and effects only. Open question for the user: Kael's vivid flat-colour sets or Rick's realistic textured sets.
- **"Mix both"** (Kael's sets or Rick's): real textures, sun and shadows from Rick, in Kael's colour: textures tinted vivid,
  deep blue fill, glowing practical lights (window, neon), and a finish of saturation, bloom and vignette
  (`tools/rick/grade.py`). `MOOD=mix` in `tools/rick/cutout_scene.py`; stills `docs/design/room_surgeon_mixed_set_v1.jpg`.
- **"Now try making a new person"**: the poison warden for the next video, from the wiki's description (huge, mandrill-like face
  with sharp teeth and a thick beard, devil horns over short black twintails, bat wings, black many-buttoned suit over a red
  shirt, rope over the right shoulder, staff cap). One image from ElevenLabs (Gemini image model, 204 credits, prompt in
  words only): `docs/ref/kael/warden_parts_sheet.jpg`. Cut and rigged with the same tools (`tools/rick/rigs/warden.json`:
  pivots, arm scale .78 because the sheet drew the arms too big, arms in front over the drawn shoulder sockets). Stills:
  `docs/design/warden_cutout_v1.jpg`. Lesson: described in words only, the style came out as a gritty detailed illustration,
  not Kael's chunky soft look; the next sheet should pass the surgeon sheet as a style reference.
- **"Wtf is that"** (the image-model warden: a gorilla monster in a gritty style), **"Couldnt you have made that with code??"**, then
  the user chose code and sent the real design reference: **"PLEASE TRY WITH EXCELLENT QUALITY"**. Method that worked far better
  than every earlier code drawing: several independent painters (Canvas 2D in headless Chromium), each forced to render, zoom
  in and compare with the reference and the surgeon sheet for six rounds. Working warden = painter A's head on painter B's
  body (`tools/rick/chars/warden_a.js`, `warden_b.js`, `warden_build.py`), with four swappable heads (stern, talk, shout,
  blink) and wings: `docs/design/warden_code_v1.jpg`. Also: **"U don't need to render an animation"** (stills are enough for
  a character check) and **"hurry up so we can get to the video"**.
- **"No it looks way too realistic and loses our touch and identity"** (on seeing the warden in the textured mixed set). Added a
  flat cartoon set (`MOOD=flat`: flat vivid colour, no photo textures, a blob shadow, no shallow focus, the drawing shown
  exactly as painted): `docs/design/warden_set_textured_vs_flat.jpg`. Waiting for the user to say whether the set or the
  drawing was the problem.
- **"His design"** (what was too realistic): the warden's drawing, not the set. He had a nose, wrinkles, modelled airbrushed
  volume, shine and many small details; the surgeon sheet has none of that. Rule added to `docs/style-guide.md` ("Keep it
  simple"): no nose or creases, flat colour with one gentle gradient, flat edge stripes instead of rim lights, a very thick
  outline with few inner lines, chunky simple hands, chibi proportions. The warden is being redrawn to that rule
  (`tools/rick/chars/warden_head.js`, `warden_body.js`).

## 2026-12-14: OP11 preview approved
- After rejecting an image-model warden, a detailed code paint and a chibi cutout, the user asked for the warden "in the style we did for magma admiral and ice admiral" and approved it ("Yea"). Characters for One Piece videos stay in the duel style: `tools/rickcard.py` looks rigged in `tools/blender/op09_render.py`.
- The first 29 s of OP11 (warden, surgeon, fruit stage, tub, prison, dinner) got "This is good keep it up". Keep this look for the rest of the video and the next ones.
- The user wants speed: no test animations before a full render once the storyboard is right, and a partial preview while the rest renders.

## 2026-12-14/15: OP12 rubber awakening, character rounds
- "you gotta try hard on this one. Rubber surfaces, bouncy texture, mimic how it is in the show": the world itself turns to rubber (ripples, trampoline stretch, peeled floor, jiggle).
- First cast pass rejected ("Wtf is that bro", "Our video on the warden mogs that so hard in terms of design", "Thats awful holy"): loose puffs and separate pieces. Fix: build it like the warden, one outline with the details inside, and judge it lit in the scene.
- White form notes, in order: shorts must sit on properly (legs come out under the cuffs, never drawn over the shorts); no outline across his head; show his feet; the dragon emperor is far larger (about 2.5x) and light tan, not dark; hair must move; a different pose each time, not one pose; "It should really look like a cartoon"; "not every character needs a unibrow" (two separate brows); "He looks expressionless" (big grin by default); ring eyes "make him look psychotic"; use Kael's eyes; "I dont want it to be dots"; front hair "should fit into his hair" (no cap shape); give him sleeves.
- "I really want his powers to be all creative": fourth-wall gags, such as grabbing a caption word and stretching it.
- Check a face close-up before sending any character: eyes, brows and hairline are what the user looks at first.

## 2026-12-15: OP12 dragon, acting and the creator's own white-form video
- "Those red black and yellow things in the background what's their use?": background props that only read as coloured dots are removed.
- "That dragon model looks bad": the 3D dragon is gone. Monsters are drawn flat like the cast (`tools/op12_dragon_card.py`: painted head, scaled body tile laid along a ribbon, claws and flame clouds), from the user's reference (blue scales, gold belly, black flame mane, branching horns, whiskers).
- "if the floor like lifts up he should be pulling it, most the rubberization comes from actions or something he interacts": world deformation is always caused by his hands or feet (`grip` act on the lifted ground, ripples on landings).
- "When he does that he should actually face that direction": `turnto` act (head, features and lean turn toward what he acts on).
- "And utilize facial expressions": new faces `effort` (gritted teeth), `wow`, `cocky`; the white form no longer grins through everything; every beat gets a face.
- The user sent the creator's own video on this topic (notes: `docs/ref/op12/creator-white-form-video.md`) and asked to study its camera angles, effects and animation. Taken: moonlit navy roof, stamina battery gag, whip-blur cuts between places (`tools/whipcut.py`), rubber-hose curved arms (`hose`).
- "when he bends his legs his shorts should follow too": `shorts` rig option, a shorts leg on each thigh that swings with the knee.
- Follow-up (screenshot of the shorts breaking into boxes on bent knees): the white body card now paints only the seat of the
  shorts; the hip joints moved up into the seat (hip_y 3.0, leg_len .99) and two wide shorts legs (`shorts`, width 1.8) carry
  the rest; the sash is its own card in front (`_rig_sash`) so the shorts legs tuck under it with no seam.
- "eyes dont have to copy theirs": no eye pops on him and a milder `wow` face; his eyes stay the Kael-style ones.
- "I want our video to be more creative than theirs": study the creator for craft, then go further with our own gags. Ours:
  he plays with the video itself (grabs and stretches the caption word, stomps the WEAKEST word, the whole picture squashes
  like rubber on big landings (`screen` shot option, `tools/whipcut.py`), captions land with a rubber squash and stretch
  (`cap_style: rubber`), he wrings the stamina battery like a towel until the energy drips out).
- "Yknow how you inflate a balloon let go and it like zips around add that" and "add looney tunes level stuff": classic
  cartoon gags with cartoon sound, every one tied to a narration line:
  - balloon zip (`zip` act: inflated, let go, two full spins in the picture plane while flailing and deflating, a cloud
    trail that wraps round his neck as the "ring of cloud", `zipcloud` fx);
  - his soul with a halo and wings floats out when his heart stops and is yanked back like a rubber band (`soul` fx);
  - a hammerspace mallet pancakes the word WEAKEST (`mallet` fx, capword `squish` now flattens at the hit and stays flat);
  - an iris-out ending (`iris` shot option, `tools/whipcut.py`);
  - synthesized cartoon sound effects, no credits (`tools/cartoon_sfx.py`: slide-whistle deflate, boing, bonk, pop, harp,
    twang, whoosh, awooga, creak, squeak, zap), placed per shot with `sfx`.
- Engine notes from this round: acts other than the KEEP list never reached `acting()` when the old engine drives the pose
  (the earlier `inflate` never showed); keys that round to the same frame overwrite each other (start invisible keys
  .06 s early).

## 2026-12-16: references come from the wiki, not the user's uploads
- "Why haven't you just always done this, saves me storage": pull official character art from the franchise's fandom wiki
  before asking the user for references. The wiki API on *.fandom.com may be blocked, but the images live on
  static.wikia.nocookie.net (allowed): the file URL is `https://static.wikia.nocookie.net/<wiki>/images/<h0>/<h0h1>/<File_name>`
  where `h = md5(File_name)` with spaces as underscores (file names are listed in the page's wikitext, or guess the usual
  patterns: "<Name> overworld.png", "<Name> battle.gif", "<Name> artwork Nendoroid.png", "<Name> tarot.png").
  Ask the user only for angles or scenes the wiki lacks. First used for UT01 (docs/ref/ut01/).

## 2026-12-16: OP12 v1 rejected, v2 remake
- "This is bad lots of stuff need work... His base hair design is awful... This was bare minimum to the quality and goofiness I
  actually wanted. Kaels video mogs ours to death. The sound in our video sucks too. Just improve everything only the dragons
  design was good." Follow-ups: "See how we can have our video outperform kaels", "We dont need to copy their gimmicks we need
  to make it better", "His legs overlap his shorts", "the skin tone of the arms should match the face".
- Characters: both hero forms get a bigger chibi head (chin on the collar), a light face shadow (the old one read as a beard),
  big eyes (`eye_k`), a tall open grin (`grin_h`), a `joy` face (joy-arc eyes over the grin) for laughs; the white form's front
  locks are their own card in front of the face, so no outline draws a helmet rim across the hair. Rig face parts now match
  the head art's scale (they were drawn at 0.72 on 0.84 art). Limb skin warmed to render the same tone as the face.
- Sound: real recorded CC0 effects (`audio/sfx4`, sources in its SOURCES.md) replace the synthesized ones; a CC0 track cut to the
  story (`tools/op12_music.py`): drops on the hook and the awakening, tape-stops on "heart stopped" and "shrivels", heartbeat
  drums in the silence, the track's break on "grows giant" so the beat slams back on "swings the dragon".
- Pacing: 34 shots (v1: 20), a cut about every 1.7 s, new close-up, high and giant cameras.
- Our own screen gags (post, `tools/whipcut.py`): the video pauses when his heart stops and each heartbeat thumps the frozen
  frame; "like an old cartoon" turns into a scratchy 1930s rubber-hose film; "burns his stamina" makes the video itself run
  low (pixelates, drains, low-battery icon); the ending iris-out is yanked back open like rubber.

## 2026-12-16: UT01 design direction
- Two code-painted designs of the game's fish knight were rejected ("Wow that design is horrible", "Jesus Christ that's even
  worse"). Decision: we do not paint well-known franchise characters ourselves; the series gets an original host (the
  Lorekeeper, `tools/rick/chars/lorekeeper.js`) and story beats use generic silhouettes and props, names only in the narration.
- The note in `docs/ref/ut01/design-brief.md` about the eyepatch side is wrong (see the official art in that folder).

## 2026-12-16: OP12 paused, JP19 Kon and Mio episode
- "Hey stop here keep this on hold. Using all the info and improvements you've gathered lets do a kon and mio video." OP12 v2
  is paused with 760 of 1,396 frames kept in `build/op12v2_jpg` (resume: the chain skips finished JPEGs).
- Voice credits: 431 left until January 9; the user chose a new full episode with the voice recorded after the reset. JP19
  (the sun goddess hides in the Heavenly Rock Cave; a party gets her back) is built and timed on a stand-in track
  (`tools/scratch_voice.py`) until then.
- "You dont gotta change their look just improve animation quality visuals backgrounds etc", "I meant character designs",
  "All i wanted was an improvement in everything else". Decision: Kon and Mio keep their drawings exactly (art/toon.js);
  everything around them is upgraded: host acting layer (pose keys on a spring with anticipation and overshoot, squash and
  stretch, jump, laugh, dance, spin, paw, tail wag, word-timed expressions), seven new lit sets with moods, guest gods, fast
  cutting, recorded effects. A redesign attempt in the Blender painted style was dropped before it was shown.
- Staging for 9:16: at 5 m only about +-1.2 m of the world is in frame. `tools/frame_fit.py` flags actors outside the frame.

## 2026-12-18: the spinning-sphere anime video (AN01) scrapped
- The user asked for a video on the blue spinning sphere from a ninja anime. Built: script and Clancy narration (66 s), the
  sphere as a 3D effect (solid blue body, tangled light strands, the four-bladed wind version, a dark beast bomb), training
  props, sets, a 37-shot list.
- Characters: paper-doll stand-ins ("Wow their models need work only minatos is decent", "It's still bad"); the image model
  refused the parts sheet (ElevenLabs moderation; nothing charged) and the user asked "why r u using eleven labs"; then
  hand-painted parts in Kael's construction (`tools/rick/chars/an01_cast.js`), then the same in our character look
  ("Okay now concert that into our style" -> "That bad just scrap it and lets do mio and kon"). Lesson: for well-known anime
  characters our code-painted stand-ins have not met the bar; the user prefers Kon and Mio episodes.
- Files stay in the repo (`episodes/an01-sphere.*`, `p3d/an01sets.js`, `art/an01paper.js`, `tools/rick/chars/an01_cast.js`).

## 2026-12-18: JP20, the moon princess and Mount Fuji
- Kon and Mio, same designs and acting layer as JP19. Topic: the Tale of the Bamboo Cutter; hook: Fuji is named for the
  potion of eternal life an emperor burned on it.

## Standing decisions

- Final MP4s under 100 MB, -14 LUFS.
- ElevenLabs: one generation per take, never retry.
- One Piece videos follow the reference creator's format: one narrator, captions, paradox hook, "?!" title.

## 2026-12-24 and 25: farting bride and the man in the box

- User: "Do another 2", then "No do something different from cake", "No no ut / I wanted a op one", and about the undead musician "Nothing on him do something more niche".
- So: [JP26](../Videos/japan-myths/jp26-bride.md) (folk tale) and [OP15](../Videos/one-piece/op15-chest.md) (one-episode side character). [UT03](../Videos/game-lore/ut03-puff.md) and [UT04](../Videos/game-lore/ut04-shed.md) are shelved; don't bring them back unasked.
- Both finished and delivered as TikTok copies: `videos/op15-tiktok.mp4` (82.9 s) and `videos/jp26-tiktok.mp4` (90.5 s), both about -14 LUFS, no black or frozen parts. Waiting for the user's reaction, above all to the home-made fart sounds.
- Lesson: for the pirate page, pick side characters that hardly anyone covers, not crew members.

Related: [narration rules](../Pipeline/narration-rules.md), [motion rules](../Pipeline/motion-rules.md), [music and mix](../Pipeline/music-and-mix.md)

## 2026-12-18: background people do not all need the same design
User on JP20: "The peoples models dont always have to be the exact same design". Crowds are no longer clones of one doll:
the palace guards are eight variants (`archer`, `archer1`..`archer7` in `art/jp20paper.js`) with their own build, head size,
skin, hair (helmet or bare head), beard or scar and coat colour; the five princes differ in build, hair, face and beard as
well as robe colour. Do the same for every future crowd: one shared kit, but each person their own body and face.
User, same day: "Also the outfits dont gotta be straight recolors of each other". Crowd outfits now differ in cut, not just colour:
JP20's princes wear a flower robe, a riding jacket with a cape, a heavy belted robe, a warrior vest with an armour skirt and
headband, and a long robe with a train; the eight guards mix armour coats, bare-armed vests, short archer's jackets, an officer's
cape, shoulder plates, armour skirts, headbands and quiver straps. Note: the paper doll `scarf` option draws a face mask, not a
neck scarf; use `necklace`, a collar or `headband` instead.
User, same day, after the re-render: "Theyre still just reskins of each other snd their builds look weird asf", then "No you can
keep the current peopel artstyle just have diversity", "When it says 'size of his thumb' have kaguya actually be on his hand",
"Fix the blurry lighting in some scenes", and a subtitle bug at "3 months". Done in the paper style: builds stay natural
(0.95-1.12; extreme build/head values made boxes and planks) and the difference comes from archetypes: JP20's princes are a
tall dandy with a cape, a short round rich man in gold, a stocky sailor in a straw hat, a bare-armed warrior with a sword and a
thin scholar with a monocle; guards differ in kit, height, belly, shoulders, headgear and weapon (spears, a sword). Kaguya
stands on the cutter's hand. Blur came from bloom, shallow focus, a soft-edged moon texture, a strong light inside the moon
people's cloud and soft glow sprites: night sets now run bloom 0.2, focus blur 0.22, a crisp moon disc, cartoon puff smoke,
and no soft glows on drawn props (a cut-out card gives them a dark rim). The "3 months" caption bug was a bad alignment: the
start of Mio's next line had been split onto it.

## 2026-12-19: match-cut zoom transitions ("portal")
User: "Improve our transitions at the start of our videos" then "Not for that video but in general. Siren uses transitions like
for example if a cow licks ice the camera zooms into that ice which holds the next scene". Built a general `portal` transition in
`p3d/engine3d.js`: during the last 0.6-0.9 s of a shot the next shot's first frame is rendered too, the camera pushes into an
object (anchored to an actor with `on` + `hy`, or a world point `at`), and the next scene opens out of the object's outline
(circle, ellipse that opens round, drop, diamond, rounded rect) with a glowing rim, settling to full frame on the cut. The
mixer adds a rising whoosh and a sparkle. Rule 8b in `CLAUDE.md`: use it for the first place change after every cold open and
wherever an object can hold the next scene. Demo: the kappa's dish of water opening into the river (JP21 material).

## 2026-12-20: new series, Zib's Time Tours (alien + robot)
User wanted a new series ("Like aliens?" then "Alien Visits History"), then shaped it: the alien is serious and intelligent and the robot learns; no ties to Japan; the launch starts with Kon about to explain something, a UFO zips past, a green portal covers the screen, and the alien walks his ship past holograms of storytellers he has observed. Other creators' characters (the user named several channels and sent screenshots) are shown only as generic glowing silhouettes, not redrawn. Design notes: "the human should be like a robot" -> full robot; "Zib needs a suit too"; "They look like theyre wearing kimonos" -> fitted suit; "the robot shoul resemble r2d2" -> an original rolling droid, then "make the robot blue", "the robot looks way too bold", "it looks like he has 2 arms", "his character feels blurry", "When the robot moves have its wheels spin"; "The alien should look more stern"; "His legs and torso suck" -> redesigned space suit; "Portal should resemble" a goopy green vortex; "Make the ufo a bit more bigger".

## 2026-12-21: AV01 audio and delivery
"When it mentions 1943 it bugs", "The clapping gets anno", "Alot of the audio is screwed up": digits were dropped by the aligner so the line cuts slipped; re-split with numbers spelled out, cheers cut to one. "Btw just give me only the tiktok copy": send only the TikTok copy from now on.

## 2026-12-21: what Kael's style really is
"That isnt kaels artstyle btw i gave you videos of his", "The warden isnt even remotely accurate to the style btw". The surgeon and warden
parts sheets (`docs/ref/kael/`) are NOT Kael's style and must not be used as his reference. His style, from his own videos
(`docs/ref/up2/ref.mp4`, `docs/ref/op10/creator_living_world.mp4`): chibi figures that read as soft 3D toys (big round heads, tiny blocky
bodies, small limbs), minimal faces (shut-eye arcs, dot eyes, a small mouth), smooth soft shading with a thin outline and coloured rim light,
plain colour-block clothes; stylized clean 3D sets, deep navy or bright day, neon glow bars, rings and auras, heavy motion blur and whips.

## 2026-12-22: the ink3d look, and a new series "How you'd escape"
After rejecting the code-drawn 2D characters ("Jesus thats horrible bro"), the user sent a new reference (naturally proportioned 3D people, flat paint tones, black ink lines) and asked for "just a character recreated in that exact style". The sculpted figure in `ink3d/` got "Not bad actually", so this is the look for the new series (not for Zib: "Not for zib").
Niche: "how you would escape is alot better". The host keeps the "time traveler archeologist" flavour as "our own identity": wrist countdown timer, brass goggles, white streak, nose plaster. "Have him change outfits depending on the setting": costumes live in `FITS` in `ink3d/escape.js` (tomb, Alcatraz, Titanic, Pompeii, avalanche); the four signature items and something mustard yellow never change.
Motion test: `ink3d/tombrun.html` (tomb sprint, timer check, slide under a closing door), rendered with `ink3d/rec.js`, sound from `ink3d/tombrun_audio.py`. Lessons: a sprint needs a clear forward lean and high fists; dust must be many small puffs inked only round the outside, or it looks like eggs and boulders.

Tomb run v2 (all five fixes) got "Very nice". ES01 script was too long for the credits left: "Cut the script". Going 852 characters, one take, no retries.
How ES01 is built: `ink3d/es01.html` (shot list keyed to word times), `sets.js` (the rooms), `cast.js` (extras), `poses.js` (acting), `es01ui.js` (captions, signs, map), `es01_audio.py` (sound).
Lessons: in a portrait frame a sloped passage needs the camera rolled so the slope runs corner to corner; torch glow cards must fade near the camera or they wash the shot out; keep face shine almost off or it paints white blobs by the eyes; signs go above the head, never over it.

## 2026-12-22: ES02 avalanche, profile picture and banner
User swapped to a new ElevenLabs account ("I have it") for ES02. Also asked "What should the name of the guy be ?" (suggested Skip; backups Dodge and Nick O'Time; not picked yet), "Make a pfp for him" (`brand/escape-guy-pfp.png`) and "a tiktok banner" (`brand/how-youd-escape-banner.jpg`).

## 2026-12-22: picking a topic is the go-ahead
"Obviously when i said alcatraz i want you to lock it in": when the user picks a topic, check the facts, write the script, record it and finish the video without stopping for a script OK.

## 2026-12-22: ES03 Alcatraz, picture and sound built before the voice
The recording service refused the narration run twice with a server error (code 411); nothing was made or charged. The picture (`ink3d/es03.html`, 43 shots) and the sound (`ink3d/es03_audio.py`) are built on stand-in word times (`ink3d/es03.words.json`, marked `standin`). Swap in the real word times and both re-time themselves. The user approved a third run ("yes run the voice again") and it worked: one take, 1,125 credits. Real word times are in.

## 2026-12-23: ES03 Alcatraz finished
Delivered the TikTok copy only (`videos/es03-alcatraz-tiktok.mp4`, 62.3 s, 19 MB, -14.1 LUFS, no black or frozen stretches). Voice sits above the effects on every word by measurement; nobody has listened to it yet.

## 2026-12-23: no home-made music, better voice, brighter picture
"Our music sucks ngl dont use improve the quality of the voice as well as visuals. Our video looks very dull". Rules for every video from now on:
- No music of our own. The synth accordion went too; the buddy's accordion is now short honks from real reed samples (`audio/sfx4/squeezebox_*.wav`, MIT licensed harmonium samples).
- Every narration take goes through `tools/voice_master.py`.
- ink3d pages use the second look (`inker(..., 1)`): lifted shadows, glow, soft far background, coloured edge light, halftone corners, a comic burst on punch words, small zoom punches on key words, and a colour script per mood.
Why it looked dull: grey-green walls, greyish clothes, faces in the shadow step, one weak light, a heavy dark vignette and empty backgrounds.
Bug found on the way: a switched-off crumble effect (`stream(-9)`) left its stones frozen in mid-air. Fixed.

Version 2 rendered and delivered (62.3 s, 19 MB, -14.1 LUFS, no black or frozen stretches). Effects stay at least 6 dB under every word.

## 2026-12-23: the host is Nick, and a horror scenario series
"Our next video should be like these horror scenarios. Its pulled videos well over millions of views can you try replicating them in our like style" and "Change the guys design to be more normal for this video but still label him as nick". So the host's name is Nick. HO01 is our own story (a man living in the attic), not a copy of the reference videos.
What the references do: second person, present tense; the threat inside two seconds; numbered rules; a clock; "you choose" moments where one choice kills you; a fake rescue; an ending that loops.

Feedback on the first, bright version:
- "I feel like the man upstairs should have more dull clothes": faded, stained mustard hoodie, grimy trousers, old shoes.
- "Also all the like sun rays in the back cut it out. The coloring should like fit this type of video": no bursts; cold, dark, low-colour grade.
- "Make the videos feel more eerie instead of your classic comedy": no stickers, waving, bouncing or cartoon sounds. Slow camera, stillness, quiet.
These are standing rules for every horror video (see `CLAUDE.md`).

HO01 finished and delivered (`videos/ho01-attic-tiktok.mp4`, 74.9 s, 22 MB, -14.0 LUFS). Waiting for the user's reaction.

Feedback on HO01 version 1:
- "Pacing of the video is a bit fast the goal it to create a hook that'll leave viewers wondering abt a part 2": 75 s became 107 s with nearly the same number of words; real silences; the loop ending became a cliffhanger (only two officers were sent, a third one stands next to Nick) and a PART 2 card.
- "The narrator maybe needs a change" and "I dont want a deeper narrator i want one more built for storytelling": narrator is now CJ, a storyteller voice with a wider pitch range, not a deeper one.
- "we do need some sorta sound playing becuase the narrator voice alone is just dry": an eerie recorded drone now runs under the whole video. Home-made music stays banned.
- "The goal is keeping the viewer's attention on our video": this is the test for every choice.

HO01 version 2 finished and delivered (`videos/ho01-attic-tiktok.mp4`, 106.6 s, 32 MB, -14.3 LUFS). Waiting for the user's reaction. Part 2 (who the third officer is) is not started.

## 2026-12-23: Kael's character construction, from scratch, 2D
"Starting from scrath replicate Kaels's character designs. It isn't in 3d but utilizes inspirations from ricks clips", "Characters height are usually consistent but obviously characters who are visibly bigger should be bigger/fatter", "Characters usually share the same leanish build not too tall not to short", "sleeves dont just wrap around the arms".
New system in `cutout/` (no old character code). What the old tries missed, seen in full-size frames: every part is a thick paper card (dark edge on one side, bright edge on the other), scissor-cut corners, straight column legs with flat wedge feet, sleeves that are their own wide cloth with a square shoulder cut and an open cuff. Six characters of our own: one lean build for five, a big build only for the blacksmith. Sheets: `docs/design/cutout_cast_v1.jpg`, `docs/design/cutout_nick_poses_v1.jpg`. Waiting for the user's reaction.

User's verdict on the cut-out cast: "HOLY SHIT THIS IS AMAZING ITS EXACTLY WHAT I WANTED". `cutout/` is now the approved character look for all new videos (`CLAUDE.md`).

## 2026-12-23: Mio and Kon in the cut-out look
"Utilizing this new style lets do mio and kon". Same characters, new construction (`cutout/hosts.js`); every identifying feature kept. Sheets: `docs/design/cutout_mio_kon_v1.jpg`, `docs/design/cutout_mio_kon_faces_v1.jpg`. A 12-second moving test with their JP10 lines (no credits spent): `docs/design/cutout_mio_kon_talk_v1.mp4`. User's verdict on the sheets and the moving test: "Fucking AMAZING". Approved: Mio and Kon use `cutout/hosts.js` from now on, and `cutout/talk.html` is the bar for acting, camera and captions. Next: the user picks the topic of their first full episode in this look.

User's verdict on the Mio and Kon test: "Fucking AMAZING". Then: "Yes make the One-Inch Boy episode".

## 2026-12-23: JP23 One-Inch Boy, first cut-out episode
Made without stopping, as offered: script from the older tale (he frames the princess with rice), voices, side-view walk, full video. Notes: [JP23](../Videos/japan-myths/jp23-issun.md).

JP23 finished and delivered (`videos/jp23-issun-tiktok.mp4`, 82.6 s, 24 MB, -13.9 LUFS). Waiting for the user's reaction.
"Audio glitches on villain": fixed (bad cut, not a bad recording). "After this do another": JP24 is Kachi-kachi Yama, the rabbit's revenge.

## 2026-12-23: JP24 Kachi-kachi Yama
Finished and delivered (`videos/jp24-kachikachi-tiktok.mp4`, 77.9 s, 23 MB, -14.0 LUFS). Notes: [JP24](../Videos/japan-myths/jp24-kachikachi.md). Waiting for the user's reaction.

## 2026-12-23: OP13, the clown emperor
"Hey can you try another OP vid?": topic picked without stopping, first of this series in the cut-out look.

First cast sheet used our own designs. User: "Fucking amazing use the wiki for designs tho". Decision: characters of this series follow the fan wiki's official art, painted in our paper style. This replaces the old rule that we never paint well-known characters ourselves (that rule came from the old 3D look). Notes: [OP13](../Videos/one-piece/op13-clown.md).

Finished and delivered (`videos/op13-clown-tiktok.mp4`, 65.8 s, 20 MB, -14.0 LUFS). Waiting for the user's reaction.

User's verdict on OP13: "The quality of our videos is fucking amazing bro keep it up so whats next?" Approved: wiki designs in the cut-out look are the bar for this series.

## 2026-12-23: UT02, the laziest boss
First four ideas (the pirate who can't die and others): "Hmm no". Second, goofier batch: "Sure lets do the first", the laziest boss. Made without stopping: script, voice, video. Looks follow the fan wiki's official art, in the cut-out look.

Finished and delivered (`videos/ut02-lazy-tiktok.mp4`, 66.6 s, 20 MB, -14.0 LUFS). Notes: [UT02](../Videos/game-lore/ut02-lazy.md). Waiting for the user's reaction.

## 2026-12-23: three pages, three videos a day

- User: "Im thinking we do 3 videos for 3 new tiktok pages", then "one for mio and kon another for yknow and then one for this. 3 videos a day". Pages: Mio and Kon, the pirate series (my reading of "yknow", not corrected), game bosses.
- The always-lost swordsman was turned down as not niche enough ("something more niche"). Replaced by the stranger with the bad wanted poster; the user said "Yeah thats good".
- Scripts written, not voiced: [JP25](../Videos/japan-myths/jp25-teapot.md), [OP14](../Videos/one-piece/op14-poster.md), [UT03](../Videos/game-lore/ut03-puff.md). About 3,630 credits for all three.
- Waiting on voice credits. Accounts seen so far, all free, 10,000 a month: A (used until December 17, 431 left) resets January 9, 2027 at 15:19 UTC; B (December 18 to 22, 12 left) January 15 at 13:58 UTC; C (since December 22, 547 left) January 22 at 03:13 UTC.
- Captions: "For captions raise it so it sits comfortably and not be infront of text make sure of it", then "You dont gotta regenerate videos". From the next video on: raised to the waist (baseline 1400), clear of TikTok's own text, never over other words or a face, one at a time. Built into `cutout/stage.js`; `cutout/capfix.js` measures and places every caption before the render. The finished videos keep their old captions.
- Characters: "for characters add more facial expressions. And see how we could improve animation". Built 38 named expressions with marks (sweat, anger vein, tears and so on) and a new acting engine: face first, then body, then hands, curved hand paths, eyes lead the head, hair drags, talking keeps the mood and follows the vowels. Shown as an old/new clip and a sheet (`docs/design/expressions_v1.jpg`). Finished videos untouched. Waiting for the user's reaction.

## 2026-12-24: teapot and bad drawing

- User: "Do a mio and kon video and another op one". A new voice account was connected. Both scripts were already approved, so both went straight to voice, pictures and sound: [JP25](../Videos/japan-myths/jp25-teapot.md), [OP14](../Videos/one-piece/op14-poster.md).
- First two videos with the 38 expressions, the new acting engine and the raised captions.
- Both finished and delivered as TikTok copies: `videos/jp25-tiktok.mp4` (76.9 s) and `videos/op14-tiktok.mp4` (81.5 s), both about -14 LUFS. Waiting for the user's reaction.
- Sound: at 160 kbit/s the encoder pushed the peak to +0.2 dB although the mix peaked at -2.4. `cutout/finish.sh` now uses 256 kbit/s.
- Captions: after `capfix.js`, look for one height that differs from its neighbours. A single caption over a scene change can jump; set it back and redraw only those frames (`film.js page dir 30 4 first last`).

## 2026-12-25: Christmas and the trash king

- User: "Okay do something christmas related for mio and kon and mention to say thanks for 3k followers. For another op uhh do anything i guess".
- So: [JP27](../Videos/japan-myths/jp27-santa.md) (Japan's first Santa was dressed as a samurai, with the 3,000 followers thank-you) and [OP16](../Videos/one-piece/op16-trash.md) (a beaten king whose comeback was told only on title pages).
- About 44 voice credits are left until January 24, 2027. The next video needs another voice account or has to wait.
- Both finished and delivered as TikTok copies: `videos/jp27-tiktok.mp4` (68.4 s) and `videos/op16-tiktok.mp4` (74.5 s), both about -14 LUFS. Waiting for the user's reaction.

## 2026-12-28: hat statues and the breathless priest

- User: "Another op and kon".
- So: [JP28](../Videos/japan-myths/jp28-hats.md) (the New Year's Eve folk tale of the man who gave his hats to stone statues, out in time for December 31) and [OP17](../Videos/one-piece/op17-breathe.md) (a forgetful sky priest whose happy ending was told only on title pages).
- Both finished and delivered as TikTok copies: `videos/jp28-tiktok.mp4` (81.0 s) and `videos/op17-tiktok.mp4` (76.3 s), both about -14 LUFS. Waiting for the user's reaction.
- Found and fixed: the expression option is `eyes`, not `eye`, and there is no `scream` mouth. JP27 and OP16 passed the wrong names, so a few faces there show the plain version. They stay as they are (no re-renders).

## 2026-12-28: the priest was too niche

- User, on OP17: "Our op video is WAY too niche i have no idea who tf he is".
- New rule for pirate topics: a famous face with a story people don't know. The niche part is the story, never the character. Test: would someone who only watched the show casually know them from one picture? If not, drop it.
- Offered instead: the ice admiral on a bicycle, the pink-haired navy hero, the snake empress. Waiting for the pick. No re-render of OP17.

## 2026-12-28: the wrong boat

- User picked "2": the pink-haired navy hero with the glasses.
- So: [OP18](../Videos/one-piece/op18-boat.md), first video under the new topic rule. A face most viewers know, a backstory most forgot: he only wanted to go fishing.
- Finished and delivered as a TikTok copy: `videos/op18-tiktok.mp4` (84.9 s, -14 LUFS). Waiting for the user's reaction.
- The voice account is empty (about 11 credits). No new voice until about January 28, 2027, or another account.

## 2026-12-29: calm faces, 3D world, turning

- User: "we just spam facial expressions and its quite corny", and wants 3D mixed in like the reference creator: backgrounds, items, sometimes body parts.
- First 3D stills (plain blocks, plastic colours): "these suck alot". Second try with evening and night light: "We dont need that dark lighting".
- Also: "You should also make characters turn at times".
- Now: bright daylight sets with fine wood, shadow bands and thin ink; flat characters with one calm face per shot; front, side and back views that turn like a page. Rules are in `CLAUDE.md`.
- An 18 s test clip was made from the finished voice of [OP18](../Videos/one-piece/op18-boat.md). Finished videos stay as they are. Waiting for the user's reaction.

## 2026-12-29: OP18 again, in rich 3D worlds

- User on the test clip: "Imptove on the look of things its so hazy and solid colors", "Especially the background worlds", "It looks quite empty too spice things up".
- Fix: painted texture on every surface, no blur, no glow, sharp figures, and sets full of houses, flags, washing, birds, crabs, crates and people walking by. Reaction: "MUCH BETTER on the backgrounds".
- User: "You have the old recording no? So re do the video". So [OP18](../Videos/one-piece/op18-boat.md) was made again from start to end with the old voice (no credits used).
- This is the look for new videos. Rules are in `CLAUDE.md`. Other finished videos stay as they are.
- User during the render: "Instead of islands make it the rock hand". Done, and the finished copy was sent: `videos/op18b-tiktok.mp4` (84.9 s, -14 LUFS). Waiting for the reaction.

## 2026-12-29: Mio and Kon in the same rich 3D look

- User: "Do the same for mio and kon". The newest one, [the hat statues](../Videos/japan-myths/jp28-hats.md), was made again from start to end with the old voice (no credits used).
- User on the walk test: "Mios rob should walk in sync". The robe now follows the legs step by step. Rule is in `CLAUDE.md`.
- The finished copy was sent: `videos/jp28b-tiktok.mp4` (81 s, -13.9 LUFS). Waiting for the reaction.

## 2026-12-29: Peach Boy again, an older Mio and Kon video

- User: "Wanna re do one of our older videos?", "For mio and kon like redo a video in our older videos". Picked [the Peach Boy](../Videos/japan-myths/jp22-momotaro.md): well-known hero, older version few people know, clean old voice.
- User during the work: "Do you have its old voice?". Yes, all 15 lines; used as they are (no credits).
- The finished copy was sent: `videos/jp22b-tiktok.mp4` (68.6 s, -13.9 LUFS). Waiting for the reaction.

## 2026-12-31: a brand-new Mio and Kon episode, the lucky cat

- User: "Do another mio", then "No a new one". The started second version of the kappa video is parked: cast drawn (`cutout/jp21cast.js`), old voice mastered, no shots yet. Do not go on with it unasked.
- New episode: [the lucky cat](../Videos/japan-myths/jp29-luckycat.md). Well-known statue, little-known story; new voice (1,223 credits).
- The finished copy was sent: `videos/jp29-tiktok.mp4` (80.1 s, -13.9 LUFS). Waiting for the reaction.
