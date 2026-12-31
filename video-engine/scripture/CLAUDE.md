# Video engine: standing rules

## APPROVED CHARACTER LOOK (2026-12-23): `cutout/`, overrides every older character rule below
User on `docs/design/cutout_cast_v1.jpg`: "HOLY SHIT THIS IS AMAZING ITS EXACTLY WHAT I WANTED". All new characters are built
with `cutout/` (read `cutout/README.md`): flat 2D paper cards drawn on canvas, one lean build for everyone, big only for visibly
big people, sleeves as their own cloth. Mio and Kon live in `cutout/hosts.js`, acting in `cutout/act.js`, a finished example
scene in `cutout/talk.html` (approved too: "Fucking AMAZING"; match its acting, camera and captions), render with `node cutout/film.js <page> <dir>`. The older notes on image-model parts sheets and 3D
paper figures are history; the motion, pacing, sound and horror rules still apply.

**Faces: calm (user, 2026-12-29: "we just spam facial expressions and its quite corny").** Replaces the old "new expression on every beat"
rule. One quiet face per shot (`calm`, `bored`, `smug`, `happy` with a small mouth), held. At most one big face in a scene, on the punch
moment. No sweat, vein, star or steam marks (`fx: null`) unless the joke is the mark itself. The body, the turn and the camera do the acting.

**Turning (user, 2026-12-29: "make characters turn at times").** People are seen from the front, the side and the back: `view: [[t, 'back'],
[t, 'left'], [t, 'front']]` on `actor()`. They walk in side view. New characters get `side` and `back` drawings in `cutout/turn.js`.

**Robes walk in step (user, 2026-12-29: "Mios rob should walk in sync").** A long robe or skirt is drawn with `skirt(...)` in `cutout/turn2.js`: the hem
reaches from the back leg to the front leg with the same step maths as the legs, the folds and sash tails follow. Never widen a robe on its own timer.
Walk speed comes from the ground covered (`gait(who, distance, scale)` in `jp28b.html`), so feet never slide. Check 8 phases of a step side by side.

More body options: `p.bow` (radians) tips the upper body forward in side view; `len: 0` on a short sleeve and `side.short: 2` give bare arms; `CAST.x.side.draw` replaces the whole side view (animals: `tama`, `horse` in `jp29cast.js`).
`use()` overwrites the position of the mesh it gets: wrap a mesh that needs its own offset or scale in `G(...)`.

**3D world, flat people (user, 2026-12-29).** Backgrounds, items and now and then a body part (a giant fist, a stretched arm) are real 3D;
the people stay flat cut-outs, never 3D models. Kit: `cutout/w3.js` (light, ink, camera, figures), `cutout/w3sets.js` (places),
`cutout/w3kit.js` (things), first test page `cutout/w3clip.html`. The look: hard two-tone light, slanted shadow bands, fine wood or stone
grain, thin ink lines, sets full of things. **Bright daylight, clean colours. No dark lighting, no dark corners** (user: "We dont need that
dark lighting"), also not for evening scenes: use a light, colourful evening. First try was plain blocks in plastic colours: "these suck alot".

**Rich, clear, full worlds (user, 2026-12-29: "so hazy and solid colors", "It looks quite empty too spice things up", then "MUCH BETTER on the backgrounds").**
Every surface has a painted texture: pass `kind` to `mat`/`M` (wood, paint, panel, metal, cloth, rock, leaf, ice, sand, lava, rope, soft). No depth blur,
no glow, no haze, no dark corners; daylight. No bare set: dress it with `cutout/w3dress.js` (houses, palms, bunting, washing, gulls, crabs, boats, crates,
drifting petals) and people walking past in the back (`pass` in `op18b.html`). Floors need something too (stars, footprints, an emblem, cracks).
Places so far: quay, deck, cabin (`w3sets.js`); cove, base, ndeck, dock, war, floes, isleSea (`w3sets2.js`). tea (Mio & Kon's room), door, hut, street, road, moonroad,
yard, dawn (`w3snow.js`, snowy old Japan; `{sp:1}` for spring), `w3peach.js` (spring village: river, road, war boat, demon fort, schoolroom, peaches). `w3cat.js` (lucky-cat shop, temple poor / rich, hill of a thousand cats, 3D lucky cat `neko3`, `inst()` for many copies of one thing). Whole videos to copy from: `op18b.html`, `jp28b.html`, `jp22b.html`, `jp29.html`. Call `fly`/`aim` before the first `use()` in a shot.
Portrait frames are narrow (Mio & Kon together: x -0.42 and 0.46, camera 3.9 to 4.2 away): keep two people within x -0.6 to 0.6 and the camera about 5 away. Only 3 places stay in memory; never run more than 2 boards at once.
`capfix.js` is too slow for 3D pages: check captions on the finished contact sheet instead.

**Captions (user, 2026-12-23: "raise it so it sits comfortably and not be infront of text make sure of it").** Bottom edge above y 1436
(TikTok covers the last 484 px), at most 800 px wide, one steady height (baseline 1400), never over other words or a face, and only one
caption at a time. After `timeline.py` and the final shots run `node cutout/capfix.js <page>`: it measures every caption, saves the
heights and lists what still touches. Move the sign or tag until it lists no WORDS, then render.

## Our style (from 2026-12-14, overrides the character-drawing parts of rules 12-13 below)
Read `docs/style-guide.md` first. In short: an image model draws each character as a parts sheet on green (head, arms with
hands, body, props) plus a face sheet (blink, talk, smirk, shout) in Kael's construction (big wide head straight on the
collar, square shoulders, thick coloured sleeves, drawn hands, thick outer outline, soft gradient shading, a tall build).
Claude cuts it (`tools/rick/cutout_parts.py`), rigs and acts it (`tools/rick/cutout_scene.py`: cards on pivots, anticipation,
overshoot, settle, always alive), and builds the lit 3D world, the 3D props and the effects. Never draw characters in code
again, and never make limbs look like 3D tubes.
Sets mix both looks (user: "Mix both"): Rick's real textures, hard sun and real shadows, tinted to Kael's vivid colours,
with glowing practical lights, a deep blue fill, and `tools/rick/grade.py` for saturation, bloom and vignette. This replaces
rule 13's "no photo textures" line.

## Character motion (applies to every new video and every re-render)
The user's bar: characters must move as fluidly and actively as the reference creator's
(One Piece explainer shorts in docs/ref + the uploads studied in docs/motion-analysis.md).
Read `docs/motion-analysis.md` before writing shots. In short:

1. **Act out the narration, on the word.** Every phrase gets a physical action that matches
   it, timed to the spoken word: `acts: [["@kicked", "kick"], ["@laughed", "laugh"]]`
   (p3d/acts.js). Aim for a new action every 0.5-1 s on screen.
2. **Repeat actions for as long as the phrase lasts.** "every kick" = a flurry:
   `["@every", "kick", {"n": 3}]` or `{"until": 2.4}`. Chewing, stretching and straining loop.
3. **Characters fill the frame**: 60-80% of frame height. Wides only as `o.establish` shots
   (max 25% of shots).
4. **Characters turn and enter.** Use `turn`, `look`, `turnaway`, `enter`, `drop`, `exit`.
   Fighters square up in profile (`sideOK: 1`, `face: "<other actor key>"`).
5. **Act with props and the body.** Hold, lift, bite, offer things. Show changes on the body
   (stretch, grow, squash). Things that land on a character make it squash, with stars and a ring.
6. **Big impacts.** Kicks, punches and landings make screen-size gold and white bursts.
   Smears on fast limbs. Wobble lines on strain, laughing and shaking.
7. **The camera always travels a little and cuts about every 1-2 s** (updated from the creator's upgraded
   videos, `docs/ref/up2`): a slow push-in, arc, crane or low hero push in every shot (up to 40% of its
   distance), shallow focus on close shots, and a whip-blur transition when the place changes (about one per 12 s).
8. **Paper characters always use `skel: 1`** (3D-skeleton legs). Without it, any knee bend
   splays the legs out like a frog.
8b. **Match-cut zoom transitions** (user, 2026-12-19: "if a cow licks ice the camera zooms into that ice which holds the next scene").
   When a scene has an object that can hold the next one (ice, a dish of water, an eye, a window, a cup, a mirror, a coin, a mouth,
   a crack of light), go INTO it: give the next shot `"tr": "portal", "portal": {"on": "<actor key>", "hy": .9}` (or `"at": [x, y, z]`)
   with `shape` circle | ellipse (+`aspect`) | drop | diamond | rect, `r` (start radius px), `dur` (.6-.9 s), `rim` colour. The camera
   pushes into the object and the next scene opens out of its outline (p3d/engine3d.js `drawPortal`). Use it at least for the first
   place change after the cold open, and wherever an object links two scenes.
   **Vary them** (user: "It shouldnt be just one transition tho"): mix in `reveal` (the old scene shrinks into an object of the new one:
   `"reveal": {"on" | "at", "shape", "r"}`), `swipe` (something sweeps across the lens: `"swipe": {"kind": "cloud" | "leaves" | "wing" |
   "ink" | "smoke", "dir": 1 | -1}`), `spin` (camera roll with blur; pair with a twirl on screen), `flash` and `whip`. No two place
   changes in a row with the same kind; about one special transition per 6-8 s.
9. **Something is always moving**: breathing, sway, bobbing (`lively`, on by default).
10. **Cinematic light** (upgraded reference): every set has a mood, not daylight. Deep coloured skies (night navy,
    burning sunset, dusk), a warm or cold key with a contrasting rim on the characters, bloom on fire and VFX,
    a strong grade with a vignette (`EP.look`), and embers or particles in the air.
11. **Act the emotion, not just the motion** (user feedback on the mocap test). Faces match the stakes: in war nobody
    smiles, background fighters included (anger, strain, fear). A rescue run is a faster sprint with a worried,
    desperate face. Actions that chain (run into a blow, get hit) are one continuous motion with no stop or reset in
    between. Powers show on the attacking body (a lava fist is lava).
12. **Characters: 2D cards in a lit 3D Blender world** (user, 2026-12-12, after rejecting paper dolls, traced sheets and
    code-drawn styles: the Rick's-clips approach in `docs/ref/rick-style-short/` won). Each character is a flat painted card
    (`tools/rickcard.py`: bean body, stick limbs as clean tubes, clothes inside one outline, brush ink heavier on the shadow
    side, cel shadow shapes plus a warm rim per part, half-closed eyes, a modest head, not a bobblehead) with a normal map from its blurred silhouette. The card stands
    in a stylised Cycles world (`tools/blender/rick_test_shot.py`: painted sky, flat-toned ground, faceted cel rocks with ink; one hard low sun plus a cool
    shadowless fill; a shadow twin facing the sun; three depth levels; a camera that always pushes or arcs). Powers are 3D
    VFX in the world (ice shards with ink hulls, frost spreading, mist, glitter). Never 3D character models.
13. **Follow the creator's notes and video, do not improvise around them** (user, 2026-12-13: "didnt i teach you on animation...
    or did you just forget everything", "I see nothing changed just lighting poses"). Before building a set or a character,
    re-read `docs/ref/rick-style-short/characters.md` + `animation.md` and study `build/creator_making.mp4`. In
    `tools/blender/op09_render.py`:
    - **Characters are RIGS, never one painted pose**: body card + head card + 2-bone IK tube limbs + hands, posed every
      frame (`toon()`, `acting()`; parts from `tools/rickcard.py LOOK_rig`). Two characters facing each other are drawn in
      **side profile** (`"face": 1 / -1`, parts from `LOOK_siderig`).
    - **Motion is the old engine's acting, as in OP06 "nothing happened"** (user: "The one we did on like the nothing happened";
      motion capture was tried and rejected: "unnatural when they just do random movements", "i dont like this new motion
      thingy"). `tools/blender/oldacts.py` ports `p3d/acts.js` + `art/paper2d.js` onto `toon()`: named key poses with their own
      stance, weight shift, lean, tilt and face; actions snap into a pose with an overshoot, hold, then settle back; idle drift,
      breathing bob, weight shifts, nod beats; wobble lines, glints, ground rings. Acts are the shot acts (talk, point, raise,
      wave, cheer, laugh, shrug, cross, hips, fists, pocket, salute, punch, recoil, hop, charge, flex, nod, shock...), a new one
      every 0.6-1 s, chosen for the words. Motion capture stays only as an opt-in (`"mocap": 1`).
    - **Characters are flat; only props are 3D** (user: "Who told you to make it 3d", "I said only the sword was 3d"). To match
      the anime creator's drawing use `tools/crcard.py` (measured on their frames: round face, hard cel shadow, heavy lash
      line, hat wider than the face, thick navy ink, no sticker border) and put swords and similar props in the scene as
      3D models (`tools/blender/cr3d.py` shows the layering: card, prop in front, gripping fist card in front of the prop).
    - **Faces act**: heads are painted with no face; eyes, lids, pupils, brows and mouth are separate animated parts
      (`FACES`, `face_at()`). Every action carries an expression; faces swap in 2 frames; blinks are automatic.
    - **Motion is fluid**: every channel goes through a spring (overshoot, settle, head lag) with a pre-roll; a new action
      every 0.5-1 s; nothing eases into a pose and freezes.
    - **The world is flat, vivid cartoon colour, not realism** ("their colors are more vibrant... not just realism slop"):
      `sh_cel` two-tone toon shading, ink outlines, Standard view transform, clean gradient skies, flat cyan sea with wave
      ticks, puff clouds and smoke, cut-out flames. No photo textures, no HDRI skies, no AgX.
    - **Stage it like the creator**: a distinct visual for every phrase, intro labels, signature props (giant fists clash,
      warning board), silhouettes for shadowy figures.
    - **Outlines are the old videos' four layers** (user: "the outlining looks off compared to our old videos"; measured, as
      fractions of head width): even part ink 0.033 (head 0.039); the rim-light band laid OVER the ink on the lit side (shift
      0.0257 across, 0.011 up); an even dark contour 0.0166; an even cream sticker border 0.018. Constants: `OL`. Keep
      `transparent_max_bounces` high (96): stacked see-through layers otherwise render as black bars.
    - **Background people move** (user: "have the soldiers walking in the background so it's active"): patrols walk across base
      shots in side profile; never leave a crowd that only stands.
    - **Named places come from the user's reference, with detail** ("you have an image of how the base looks like", "add detail to
      the dirt too and buildings"): the base is `docs/ref/op09/base_ref.png` (stone keep with the sign, castle top, round towers,
      town, peaks with lookouts). No blank ground (path, patches, pebbles, cracks, tufts) and no blank walls (masonry, windows).
      Build set pieces with bmesh/data API helpers (`box`, `cyl`, `ball`), never `bpy.ops` in a loop (minutes per shot).
    - **Powers wrap the body part** (user: no ice shard held in the hand): the ice is a block round the fist, the lava is the fist.
    - **Show a moving test clip** (mp4 of one key beat) to the user before any long render. Stills hide dead poses.
    - **Atmosphere like the creator** (`docs/creator-atmosphere.md`): every set gets a `MOOD` (colour grade, haze into distance,
      bloom, pushed saturation and contrast, dark vignette) and shallow focus on the cast; impacts throw a shockwave ring, debris and sparks.
      Characters' looks come from their usual design (not a one-off scene), and sets are filled only with detailed reference-style pieces.
    - **Report progress** on long jobs: a short status with a time estimate at every step ("give me constant updates").

**Gate:** `python3 tools/motioncheck.py build/X.timed.json` must report 0 fails before any
full render. Also run `tools/framecheck.py` and `tools/stagecheck.py`. Show the user a
contact sheet of motion (every 2nd frame over ~1.3 s of a key beat) before a full render.

## Naming rule (anime and other franchise videos)
Real character, series and signature-move names are allowed **only** in the ElevenLabs narration script (the
`text` sent to TTS). Everywhere else (code, PAPER keys, file names, effect names, comments, image or video prompts,
overlay words and burned-in captions) use consistent visual descriptions instead (for example "fireHat", "the giant").
Captions transcribe the audio, so swap names one word for one word (he, the giant, the admiral) to keep caption timing.

## Pipeline reminders
- p3d episodes render with `node p3d/render3d.js build/X.timed.json out.mp4 --audio mix.wav --workers 2 --dir build/X_frames`
  (`--dir` makes a crashed render resumable; a full render takes ~10 s per frame per worker).
- Final encode under 100 MB: `ffmpeg -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k`.
- Music: none of our own (user, 2026-12-23: "Our music sucks ngl dont use"). No `beatgen.py`, no `musicbed.py`, no synth tunes. Voice, effects on the word
  and a very quiet room tone carry the video, final mix -14 LUFS. Master every narration take with `python3 tools/voice_master.py in out`
  (clears mud, adds presence and air, evens the level) and check that effects stay at least 6 dB under every word.
- ink3d look: bright by default. New pages call `inker(R, W, H, cam, 1)` and set a `LOOK` per mood (see `ink3d/es03.html`): saturated sets, faces in light,
  soft far background, coloured edge light, a comic burst behind the cast on punch words. No grey-green walls, no faces in shadow.
- **Horror scenarios (series HO, from `ink3d/ho01.html`) override the bright and busy rules above** (user, 2026-12-23: "Make the videos feel more
  eerie instead of your classic comedy", "all the like sun rays in the back cut it out", "the man upstairs should have more dull clothes"):
  `inker(R, W, H, cam, 1, 1)` (cold, dark, desaturated, grain, vignette) with a tint per `LOOK`; no bursts, stickers, bouncing, waving or cartoon sounds;
  a slow drifting camera with plain cuts and dips to black; quiet Oswald lettering; the villain in faded, stained clothes, mostly standing still and staring.
  Sound is real-world only: creaks, breath, a clock, knocks, long quiet. Second person, present tense, threat in the first two seconds, RULE cards,
  a clock, a YOU CHOOSE moment, a twist, and a cliffhanger that makes people want part 2 (open question, then a black PART 2 card; no loop).
  Host: Nick, a normal guy in a red hoodie, labelled NICK. Pace is slow on purpose (user: "Pacing of the video is a bit fast"): short sentences recorded in one
  take, cut apart, with .3 to 1 s between thoughts and 1 to 3 s of silence at scares. Narrator: a storyteller, not a deeper voice (CJ). Never leave the narrator
  alone ("the narrator voice alone is just dry"): an eerie recorded drone runs under everything, clearly audible in the pauses, about 13 dB under the words,
  falling away before a scare and rising into it. That drone is a sound effect, not home-made music.
- Narration: follow `docs/narration-analysis.md` (measured from the reference creator): paradox hook + matching "?!" title
  card, one question answered as a so/but/then chain, ~195 words at ~3 words/s, no pause tags or "..." breaks, hard
  numbers, a turn phrase at the twist, and a two-line callback ending that flips the hook. Dry and quick, not trailer voice.
- ElevenLabs credits are scarce: never repeat a generation to retry.

## Obsidian vault (keep it current with every video)
`vault/` is the user's Obsidian vault for these videos (home: `vault/INDEX.md`). For every new or re-rendered video:
1. Run `python3 tools/vault_build.py` (regenerates `vault/Videos/<series>/<ep>.md` from lines, shots and videos;
   text under each note's "## Production notes" heading is kept).
2. Write that video's production notes there: what was built, fixes, QA results, audio, render time, user feedback.
3. Log new user feedback in `vault/Log/feedback-and-decisions.md`, update `vault/Log/ideas-backlog.md`, and update
   `vault/Pipeline/*` when a rule, tool or credit balance changes.
4. Lint: `python3 <obsidian-notes skill>/scripts/vault_lint.py vault` must show 0 errors.

## Picking a topic
- Famous face, story people don't know. The story is the niche part, never the character (user on OP17: "WAY too niche i have no idea who tf he is"). If a casual viewer wouldn't know them from one picture, drop it.
