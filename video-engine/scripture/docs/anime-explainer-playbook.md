# Anime-explainer playbook (from the reference short)

What the reference does, and how our pipeline now does the same thing.

## Storytelling
- **Ironic hook first.** The first line states the most shocking contradiction ("the weapon that wiped a kingdom off the map was powered by one man's dream"). The title card rides over it.
- **One idea per caption chunk.** Every 2–4 word chunk gets its own literal picture: when the narrator says "brain", a brain appears; when he says "apple", we see the apple.
- **Name cards on first mention.** When a character, place or thing is named, the name slams in with a ring and sparkles (`o.names`).
- **A turn at about 60%.** The story flips from wonder to threat ("But York…").
- **The ending calls back the hook,** reversed ("the man whose invention erased a kingdom spent his last breath trying to save the world").

## Camera
- **It never stops.** Every shot dollies, trucks or cranes (`SH(..., dx, dz, dy)`), with handheld drift (`hand`).
- **Cuts land every 1–2.5 s,** on caption chunks (`"@N05.2"`).
- **Shot sizes alternate:** wide → waist → face. Wide shots set a new place; face shots land the emotion.
- **Transitions:**
  - `tr: "whip"` for a change of topic;
  - `tr: "flash"` for an impact or a reveal;
  - `o.punch` for a snap zoom on the key word;
  - `trOut: "whip"` to whip out of a shot.

## Motion
- **No held idle poses.** Each actor has keyed poses (`poses`) that change on the words. Pose changes ease over 0.6 s (softOut).
- **The post pass adds `beats`** on every stressed word: a forearm flick, a body bob and a head nod.
- **Bodies keep moving:** weight-shift sway, breathing, head-tilt drift, and two-harmonic arm drift (never random flapping).
- **Hands flap with the voice only when the speaker is on screen** (`talkHands`).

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
- **Views**: |angle| < 1.12 rad front/3-4 (torso narrows, face and ears slide, eyes squeeze together);
  1.12–2.0 profile (hands off to the side-view drawing); ≥ 2.0 back (hair cap, hat, no face details).
- **Arms**: each pose also has a forward pitch (`ARMF` table: punch and point reach toward where the
  character faces, cross and hips fold in). Shoulder → elbow → wrist are 3D and projected, so a punch toward the
  opponent foreshortens in 3/4. Arms that end up behind the body are drawn before the torso.
- **Legs**: hips and ankles are 3D points with knee IK (`LEGZ` gives each stance its foot depth, so a lunge puts one
  foot forward in depth, not just sideways). Walking moves the feet in depth too; the far leg is drawn first.
- **Expressions (Rick-clip)**: changing `exprs` blends brows, lids, pupils and mouth over 0.22 s
  instead of popping; eye shapes swap halfway through, hidden by a blink. Eyes follow the head turn (gaze).
- Seated characters (`legs: "seat"`) stay in the old 2D mode. The six Egghead satellites (`type: "draw"`) don't use the
  skeleton yet.
- Test scene: `build/skq/t.json` (turnaround, facing pair with an orbiting camera, walk and run).
