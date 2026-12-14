# The anime creator vs Rick's clips: what they share, and where they differ

User (2026-12-14): "these videos do utilize some components of ricks clips style. Find the similarities between each."
Compared: the Rick's clips notes in `docs/ref/rick-style-short/` (characters, world, camera, animation) against frames of the
anime creator's videos (`docs/ref/op09/creator_making/creator_video.mp4`, `docs/ref/op10/creator_living_world.mp4`,
`docs/ref/up2/ref.mp4`). The anime creator's side is what I can see in the frames; I have no notes on how they build it.

## Shared components (use the Rick method for these)

| Component | Rick's clips (from the notes) | Anime creator (seen in frames) |
|---|---|---|
| Flat characters in a 3D world | Painted cards that always face the camera, standing in a lit 3D set | Same: flat drawn characters in 3D rooms, streets and islands |
| 3D props held by flat characters | Hands "really hold props": the prop is a 3D object at its true depth; Rick's horse and cows are 3D toon models | The surgeon's sword is a 3D rod crossing in front of the flat body; crates, doors, signs are 3D |
| Turning = a card swap | "Turning a flat card is never a visible rotation": swap over 1-2 frames, hidden by a squash | Characters appear from behind and from the front as different drawings (the gas-lab villain's back view) |
| Pose-to-pose acting | Named key poses on the voiceover words, a 6-12 frame change, then a moving hold of at least 0.5 s | Snap into a clear pose in 3-4 frames, hold 1-1.5 s with a small bob |
| Faces swap, never melt | Face painted per frame; expressions change in 1-2 frames | A grin or a shout lands on the same frame as the pose |
| Never a dead still | Breathing, sway, head tilt, blinks on every character for the whole shot | Idle bob, blinks, floating characters keep drifting |
| Clothes follow the body | Coat tails are a separate part on a spring: lag behind velocity, sway, settle | The surgeon's coat is its own layer: pulled by the arm, flares, overshoots, settles in 6-8 frames; a cuff flap hangs and swings |
| Hats follow the head | Hat on a spring off the head's rotation | Hats and fur bands tilt with the head |
| Camera: move, land, hold | Push in, land on a readable size, hold while the character acts; framings about 1.75 s | Push-ins that stop on the character, a new framing every 1-2 s |
| Show what the voice names | 99% of framings show what the VO is talking about; 16% are inserts of a prop or detail | A visual per phrase: the no-ship sign, the fuel can, the globe, the coat rack |
| Out-and-back reveal | Pull off the subject to show the whole place on the big noun, then come back | City aerials and island aerials between character shots |
| Depth and focus | Shallow focus on the subject, layers separated along the camera axis | Blurred backgrounds behind sharp characters |
| Built in code | Blender scripts, painter scripts, no hand drawing | The user says theirs is made with Claude too |

## Where the anime creator differs (do NOT copy Rick here)

| | Rick's clips | Anime creator |
|---|---|---|
| Limbs | Black ink stick limbs, plain hand discs | Thick coloured sleeves that match the costume; hands with fingers inside a heavy dark outline |
| Head | Off-white wobbly oval, modest size | Big head, about as tall as the torso, tilted; skin-coloured; character hair and hats |
| Body | Narrow dark bean, clothes clipped inside one outline | Full costumes with their own shapes: coats, collars, logos; asymmetric, posed |
| Face | Half-lidded dot eyes under a lid line, heavy wedge brows, toothy crescent mouth | Anime-style eyes (lash wing with flicks, iris), a brush smirk |
| Line | Brush ink that is heavier on the shadow side | Thin even dark-navy line (about 0.022 of the face half-width) |
| World | Realistic textures, HDRI sky, one hard sun, muted | Flat vivid colour, glowing windows and screens, bloom, deep blue shadows, a dark vignette |
| On-screen text | None on characters | Big labels for names and powers, highlighted caption words, impact stars |

## What this means for us
Keep the Rick machinery we already have (camera-facing cards, live-drawn limbs, face parts, springs, 3D props, camera rules,
pose-to-pose with moving holds). Change the drawing on top of it to the anime creator's: `tools/crcard.py` (thin navy line,
big tilted head, costume shapes, coloured sleeves, fingered hands) and their lighting (glow, bloom, vignette). The coat
needs the Rick "tails" treatment: a separate spring-driven part.

Related: [motion analysis](motion-analysis.md), [creator atmosphere](creator-atmosphere.md)
