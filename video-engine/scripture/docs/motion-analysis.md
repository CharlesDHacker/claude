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
