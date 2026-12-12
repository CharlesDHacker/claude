# Anime-explainer playbook (from the reference short)

What the reference does, and how our pipeline now does the same thing.

## Storytelling
- **Ironic hook first.** The first line states the most shocking contradiction ("the weapon that wiped a kingdom off the map was powered by one man's dream"). The title card rides over it.
- **One idea per caption chunk.** Every 2–4 word chunk gets its own literal picture: when the narrator says "brain", a brain appears; when he says "apple", we see the apple.
- **Name cards on first mention.** When a character, place or thing is named, the name slams in with a ring and sparkles (`o.names`).
- **A turn at about 60%.** The story flips from wonder to threat ("But York…").
- **The ending calls back the hook,** reversed ("the man whose invention erased a kingdom spent his last breath trying to save the world").

## Camera (revised 2026-12 after a frame-by-frame study, docs/motion-analysis.md)
- **The characters move, not the camera.** While someone acts, the camera holds still (a slight push at most). The old rule ("every shot dollies") made our videos feel like a slideshow with a moving camera.
- **Cut to a new angle about every 1–2 s** inside a scene (wide, then low close-up, then medium), on caption chunks (`"@N05.2"`). Every angle mostly still.
- **Characters fill 60–80% of frame height.** Wides are `o.establish` shots only (max 25%).
- **Transitions:** hard cuts by default. `tr: "flash"` for an impact or a reveal. `o.punch` for a snap zoom on the key word. `tr: "whip"` at most twice per video.

## Motion (revised 2026-12; enforced by tools/motioncheck.py)
- **Act out every phrase on its word** with `acts` (p3d/acts.js): `["@ate", "chomp"]`, `["@kicked", "kick", {"n": 3}]`. One new action every 0.5–1 s; density gate 0.8 acts/s, reference 1–2.
- **Actions repeat for the length of the phrase** (kick flurries, chewing, stretching).
- **Snap timing:** a wind-up the other way, a fast move (0.07–0.15 s) with overshoot, a hold, a settle. Never the old 0.6 s ease.
- **Turns, entrances and exits:** `turn`, `look`, `turnaway`, `sheepish`, `enter`, `drop`, `exit`. Fighters in profile facing each other.
- **Props and the body tell the story:** hold, lift, bite, offer; stretch, grow, squash. Things that land on a character make it squash, with stars and a ring.
- **Effects at the reference's scale:** screen-size gold and white impact bursts, smears as long as the limb, wobble lines on strain and laughing, glints on named objects.
- **Something always moves:** breathing, sway, bob (`lively`, default on), `beats` on stressed words, and hands with the voice (`talkHands`).

## VFX (p3d/fx2.js)
- `o.names` — label with shockwave rings, a held ellipse and twinkles
- `o.words` — `pop`, `stamp` or `chalk` styles
- `o.icons` — literal icon pops: brain, apple, flame, skull, globe, bolt, warn, eye, wave, knife, copy, cross, snail
- `o.sparkles` and `o.twinkle` — 4-point star twinkles
- `o.hex` — hex scan for science beats
- `o.glitch` — RGB slice glitch for betrayal and data
- `o.flare` — lens flare
- `o.rays` — radial rays behind a reveal
- `o.wash` — colour wash for mood

## Audio (tools/mix3.py)
- **Real samples only:** an ElevenLabs score and an SFX library (`audio/sfx3`). No synthesized hiss.
- **Every sample is loudness-matched** before placing; the raw library spans 25 dB.
- **SFX are auto-placed from what is on screen:**
  - cut → soft whoosh;
  - whip → whip;
  - flash → impact;
  - name → ding;
  - icon or pop word → pop;
  - stamp word → impact;
  - glitch → glitch;
  - sparkles → sparkle.
- **Narration:** tight 0.1 s gaps between lines. The voice chain is a high-pass, a presence lift and light compression.
- **Music:** the score is ducked about 5 dB under speech, and softened in sorrow or dread shots.
- **Final stage:** a limiter, then loudnorm to -14 LUFS.

## Music target for the next video (measured from the reference short, build/ref5)
- **One track for the whole video.** It stays in the same key and never changes mood; ours changes mood every few shots.
- **Upbeat and driving:** about 150 bpm, felt as a 76 bpm half-time groove. Ours is 96 bpm.
- **Steady drums under everything,** including the pauses between lines.
- **Playful, sneaky melody:** short plucked notes (pizzicato, mallet or synth) on a creeping half-step riff (F#–G–G#–A).
- **Little sub-bass and soft hi-hats.** Most of the music sits in the mids, so it stays clear on a phone speaker.
- **Mix:** turn the music down about 6–8 dB while someone talks, never more, so the groove is always heard. Reveals get hits and risers on top of the track instead of a different song.

## Where OP04 still falls short of the reference (fix list for the next video)
1. **Music:** see above.
2. **Characters interacting:** in the reference, characters touch, sit together, fire at and fight each other in the same shot. Ours mostly stand alone or in lineups and present to the camera.
3. **Illustrated props in the world:** the reference draws a crown or robe popping in beside the character, and chalk writing on a board. We use round icon badges and floating name rings.
4. **Lighting and depth:** the reference has warm window light, sun shafts, cast shadows and background blur. Our sets look flat and evenly bright, especially the white lab.
5. **Camera angles:** the reference shoots from behind and over the shoulder, from low angles, and has characters enter the frame. Ours is nearly always face-on.
6. **One art style:** the reference cast shares one chibi build and line weight. Ours mixes Stella's paper doll, the satellites' separate style, and simpler Kizaru and Saturn.
7. **Comic acting:** the reference has small gags (scratching a head, eating, double-takes). Ours relies on poses plus expressions.
8. **Text inside the set:** the reference puts labels on the set itself (PX-1 tags, a chalkboard). Ours floats labels over the frame.
9. **Whole-body movement:** reference characters move their entire body, not just the arms. They step, shift weight, bend the knees, twist the hips and torso, lean into a gesture, turn their head and shoulders, walk toward the camera, and turn around. Every pose has a body line, not only an arm angle. Our rigs mostly swing the arms over a body that barely moves.
   - **Rig needs:**
     - legs: step, crouch, kick, sit, a wide stance
     - hips: twist and shift
     - torso: lean and bend
     - head and shoulders: turn
     - squash and stretch on anticipation and impact
     - three-quarter and back views
   - **Shot needs:** every pose keyframe sets the legs and torso as well as the arms.

## Whole-body rig (paper2d.js)
Every arm pose now drives the whole body through `BODYP`. Each pose sets:
- a stance;
- a hip shift, which puts the weight on one leg; the other knee bends and that hip drops;
- a torso lean, with the shoulders counter-tilted against the hips;
- a twist: the chest narrows and slides, the face turns, and the far shoulder tucks in;
- a head tilt;
- squash and stretch: the body squashes into a new pose, stretches out of it, and squashes a little on each beat.

When the stance changes, the feet step: each foot lifts in turn on its way to its new spot. In calm poses the weight rolls from leg to leg every few seconds.

**Shot options**
- `views: [[t, 'front'|'back'|'side'], ...]` — turn the character around mid-shot. The card squeezes through edge-on at each switch.
  - In the back view the arms are drawn behind the body.
  - The head shows the back of the hair, or the hat for bald characters.
  - Front details are hidden (buttons, ties, open coats).
  - A backpack is drawn on top.
- `twist` (-1..1) and `turn` — extra torso twist and extra head turn.
- `bodyK` — scales the body acting (0.5 for subtler, 1.5 for bigger).
- `noBody: 1` — switches the body layer off.
- Setting `legs` or `legPoses` keeps your own leg choreography. The lean, twist and tilt still apply on top.

## 3D skeleton mode (`skel: 1`) — our art style on the Rick-clip skeleton
Same paper-doll characters (clothes, faces, ink), but the body is posed as a 3D skeleton and projected from the
camera every frame, like the Rick-clip engine. Turn it on per actor with `"skel": 1` (or `window.SKEL3D = true` globally).
- **Facing**: `face` sets which way the character points in the world: a yaw in radians (0 = toward +z / the default
  camera, π/2 = toward +x), an actor key (`"face": "b"` turns toward actor b), a point `[x, z]`, or `"cam"`.
  It can be keyframed (`{"k": [[0,0],[6,6.283]], "e": "lin"}` = a full turn). The engine works out the
  view angle from the camera (`A.__view`), so an orbiting camera shows front → 3/4 → profile → back automatically.
- **Views (Rick rule: the body turns, the face never does)**: the face always stays front-on and centred; only the
  pupils look toward where the body points. The body narrows as it turns (capped at `turnMax`, default 1.0 rad). A
  character seen from behind is mirrored to the front at the same screen direction, so no back-of-head views. The old
  profile drawing is used only if the actor sets `sideOK: 1`.
- **Arms**: each pose also has a forward pitch (`ARMF` table: punch and point reach toward where the
  character faces, cross and hips fold in). Shoulder → elbow → wrist are 3D and projected, so a punch toward the
  opponent foreshortens in 3/4. Arms that end up behind the body are drawn before the torso.
- **Legs**: hips and ankles are 3D points with knee IK (`LEGZ` gives each stance its foot depth, so a lunge puts one
  foot forward in depth, not just sideways). Walking moves the feet in depth too; the far leg is drawn first.
- **Expressions (Rick-clip)**: changing `exprs` snaps over about 0.09 s (2-3 frames), the way Rick's faces swap;
  longer melts read as choppy. Eyes follow the head turn (gaze).
- Seated characters (`legs: "seat"`) stay in the old 2D mode. The six Egghead satellites (`type: "draw"`) don't use the
  skeleton yet.
- Test scene: `build/skq/t.json` (turnaround, facing pair with an orbiting camera, walk and run).

## Rules taken from the user's "Cartoon Shorts" kit (docs/ref/rick-style-short)
The full notes are in `docs/ref/rick-style-short/` (system, research, camera, animation, characters, world). The parts that
apply to our three.js engine:
- **Faces stay front-on and centred, always.** Bodies and legs can turn; turning is never a visible rotation of the face.
- **Expressions snap** over the last 2-3 frames before a key. Mouths change every 2-3 frames while talking.
- **Never a dead frame**: breathing 1-2 %, sway, head drift 1-3°, blinks every 2-5 s (never in sync between characters).
- **Poses**: one key pose per idea, landing 2-4 frames before the stressed word, held at least 0.5 s. Changes take 6-12
  frames with an anticipation the other way (10-30 % of the move). Overlap: head 2 f, hat 4 f, loose parts 6 f behind the body.
  No more than 3 pose changes a second. Arms never cross more than 40 % of the body width.
- **Takes**: 4 f anticipation (squash down) → 7 f accent (stretch, eyes huge) → 7 f settle, then hold the reaction 0.75-1.5 s.
- **Gags**: setup held at least 1 s, 6-12 f pause, payoff in 4-10 f, reaction held 18-36 f. Subject is 25-50 % of frame height.
  The camera has landed before the payoff and does not move during it.
- **Walks**: the step phase comes from distance travelled, not time, so feet never slide; a stop ends on a contact pose.
- **Camera: move, land, hold.** Typical travel 0.04-0.08 frame widths a second, normal moves at most 0.3, swoops at most
  0.6. Ease at least 12 frames, land 6-12 frames before the word, hold at least 1 s. One continuous path per beat, eye level
  or slightly above, never a low look-up. Framings average about 2 s. Pushes end on a readable size (MS / insert / MCU).
- **Transitions**: clean cuts on the voice beat, or a 1-2 frame push through a texture (eye, window, screen). Time passing
  = one locked shot relit day → night. No whip smears.
- **Story**: a true story about a real person doing one strange physical thing; open on the act (about 12 words in 3 s,
  speech from frame 0); mockery; "You see," + stakes; escalation; reveal; the last word is the payoff, hold about 0.6 s, no outro.
  55-66 s at about 3.7 words a second; 1-5 concrete numbers. Frame 0 is the thumbnail.
- **Sound**: voice at -14 LUFS, one music bed under it (the kit uses about -31 LUFS; our anime reference ducks less, so pick per series),
  one quiet real sound per visible action, no whooshes or meme sounds.

## Sharpness (fixed after OP04)
The soft, hazy look in OP03/OP04 came mostly from the bloom pass: its threshold (0.86) let every white coat, wall and face
glow, which put a haze over the whole frame. Bloom now only catches real light sources (threshold 1.0, radius 0.35);
override per shot with `bloom` (strength) and `bloomT` (threshold). Character cards also stopped sampling blended mipmaps
when they're near screen size (that halved the drawing's resolution); mips are used only when a character is small on screen.
