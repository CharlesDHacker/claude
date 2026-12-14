# Motion analysis: their videos vs ours (frame by frame)

Method: every frame (30 fps) of 2 s windows from the One Piece creator's videos
(6b495ade Sanji/Jabra, 0f879305 Luffy eating, 0f6a2c2a gentle-face story), against
the same length of OP05. Sheet: `motion_theirs_vs_ours.jpg`.

## What they do

1. **The character performs the verb being said, while it is being said.**
   "every kick" = Sanji kicks 3 times in 1.3 s. "kept stretching" = Luffy keeps chewing
   and inflating for the whole phrase. "got laughed at" = he shrinks, crosses his arms,
   turns his head away. A new action lands on nearly every phrase (about every 0.5 to 1 s).
2. **Actions loop for the length of the phrase**, not one pose and hold. Kick cycle ~14
   frames (0.45 s): knee chamber 5f, snap out 3f with a crescent smear, impact, retract.
   Chewing cycle ~8 frames.
3. **Characters turn.** Fighters are in profile facing each other. Reacting characters
   tilt and turn the head away, rotate to 3/4. Not everyone faces the camera.
4. **Entrances.** Luffy walks in and drops to sit inside the shot; characters aren't
   simply standing there when the shot opens.
5. **Effects are big.** Impact rings grow to bigger than both characters over ~10 frames
   (gold + white), a crack burst on the target, white speed lines. Smears are as long
   as the leg.
6. **Every frame changes**: breathing, sway, sleeves and hair swinging, rain, and wobble
   lines are redrawn constantly.
7. **The camera mostly holds still during an action** and cuts to a new angle for the
   next beat (side, then top-down for the spin). Slow push-in on quiet beats.
8. **Close-ups of a body part** with an effect building on it (leg wrapped in haki and
   fire, over ~2 s).

## What we do (OP05)

- Characters stand front-on in one pose; 0-1 arm gestures per shot.
- Most of the motion on screen is the camera: whip pans between characters, rings
  around name tags.
- No looping actions, no turning, no entrances. Effects are small and rare.

## Changes

- Acts keyed to narration words (verbs), with `loop` so an act repeats for the phrase.
- Turn and facing on acts (profile for fights, turn-away for embarrassment).
- Entrances: walk in, drop in, sit down.
- Ring size scaled to the character (1.5x height), gold tint, crack burst on target.
- Constant idle: breathing, sway, head bob.
- Shot grammar: camera holds still while a character acts; cut instead of whip-pan.

## Vegapunk reference (c31efe5e) vs our OP04, same story beats

Sheet: `vegapunk_theirs_vs_ours.jpg`.

9. **The character fills the frame.** Vegapunk is 60-80% of frame height almost the whole
   video; the set is backdrop. Ours: often a small figure in the middle of a big set.
10. **Props are acted with.** He holds the fruit, lifts it, bites, chews, with the other hand
    on his hip, head bobbing. Ours: an icon bubble and a static close-up.
11. **The body changes on the beat.** "made it bigger" = his head stretches taller in steps,
    a ring and spark at the top each time, knees dip. The story is shown on the body.
12. **Things land on characters.** "capped his head" = the apple drops on him: stars, ring,
    he squashes down with eyes popped and mouth open, then recovers into a flex and points at it.
13. **Glints on the thing being named** (sparkle and ring on the antenna on "antenna").
14. **Angle changes inside one scene every ~1 s** (wide, then low close, then medium),
    each angle mostly still.


## The creator's upgraded videos (docs/ref/up2, December 2026)

The user flagged that the creator has upgraded visuals, camera angles and animation. What changed, frame by frame:

- **Light and grade.** Every scene has a strong colour mood: deep navy or purple nights, sunset gradients, warm
  window light. Characters are lit by the scene, with a tinted key, a contrasting rim and a soft gradient. Bloom
  makes glowing VFX (orbs, auras, lightning) bleed light, and a vignette darkens the edges.
- **Camera.** It is never fully still. The opening is a crane that pulls from top-down to eye level in about
  1.5 s while the crowd reacts. Slow pushes and arcs run under the acting. Hero shots come from low angles
  (giants seen from their knees), with extreme close-ups and over-the-shoulder framings. Wides are high-angle,
  with the character small on a lit floor.
- **Transitions.** Whip pans with heavy horizontal motion blur carry the viewer from place to place, about one
  every 10-15 s.
- **Depth.** Foreground crowds and props are out of focus, and background lights become bokeh.
- **Crowds.** Packed crowds of varied chibi characters fill the frame edge to edge in opening and ending shots.
- **Graphics.** Glowing 3D meters and orbs. Name tags appear with an RGB-split glitch and then settle inside a
  thin ellipse ring. The end card has an animated subscribe button.
- **Animation.** Characters keep bouncing and raising arms. VFX bursts (rings, zigzag shock outlines, sparks)
  land on the beat.

Applied first in OP08: set moods (`MOODS` in `p3d/op08sets.js`), `EP.look` grade settings, the camera moves in
`genop08.py` `CAM`, and the motioncheck limits.

## The creator's character movements, frame by frame (Dec 2026, user: "copy their characters movements")

Studied at 6 fps: `docs/ref/op09/creator_making/creator_video.mp4` (scientist 8-10 s, gas-lab villain 10-13 s and 51-55 s,
fleet admiral 22-26 s) and `docs/ref/op10/creator_living_world.mp4` (lightning god 0-4 s, surgeon 16-20 s, bear 39-43 s).

- **Clear key poses, snapped in 3-4 frames, then held 1-1.5 s** with only a small bob. No drifting, no fidgeting.
- **Their gesture vocabulary:** both arms thrown out wide ("ta-da" reveal), both arms up and wide (celebrating), hands
  clasped and rubbed at the waist (scheming, "loved it"), one open hand raised beside the head (explaining), one arm out
  to the side (presenting what is beside him), a hand flung to the forehead, one arm up pointing at the sky.
- **Spins and turns:** a character is shown from behind or the side and twirls round to face us on his intro.
- **Faces swap with the gesture:** a squint-eyed grin or a shout lands on the same frame as the pose.
- **Props are acted with** (the fleet admiral hangs up his coat), and floating or idle bodies keep a gentle bob.
Implemented in `tools/blender/oldacts.py` (poses `tada`, `tadaup`, `clasp`, `palm`, `side`, `forehead`; acts of the same
names plus `spin`) on top of the old engine's snap-and-hold timing.

## The creator's coat (user: "look at the way his coat moves"), `creator_living_world.mp4` 17.5-22 s

- The coat is its own layer over the body: two front panels hanging from the shoulders, open down the middle, and the
  sleeves belong to the coat (same colour as the panels).
- **It follows the arm.** When the arm snaps up, that side's panel is pulled up and out from the armpit: the outer edge
  swings wide and the hem flares. On the first frame after the snap the coat is at its widest (overshoot), then it
  narrows and settles over about 6-8 frames.
- **It lags the body.** On a lean, a hop or a step the panels trail by a frame or two and swing past before settling.
- **The cuff hangs.** With the forearm raised (hand to chin), a lighter-lined cuff flap hangs straight down from the
  wrist and swings.
- From a high camera the hem reads wider than the shoulders, so the coat has real depth in the scene.
To build: coat panels and cuff flaps as separate spring-driven parts in the rig (pinned at the shoulder / wrist, target
angle from the arm's lift, lag from body velocity, 10% overshoot, settle in 6-8 frames).
