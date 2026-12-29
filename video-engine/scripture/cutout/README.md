# Cut-out cast (2D)

New from scratch, 2026-12-23. Flat 2D drawing (canvas) for the people; since 2026-12-29 the world and the things can be 3D (`w3.js`, `w3sets.js`, `w3kit.js`, example `w3clip.html`). None of the older character code. Our own characters in the construction measured from Kael's videos.

- `core.js`: the card painter, cloth strips, hands, faces, hair strands. `cast.js`: builds, legs, sleeves, six characters, poses. `sheet.html` + `snap.js`: stills (`node cutout/snap.js m=line out.jpg m=act poses.jpg`).
- **Every part is a thick card**: dark edge lower left, thin bright edge upper right, bold ink line, a hard shadow band plus soft airbrush. Never one even outline.
- **Build**: everybody uses `STD` (lean, about 3.5 heads tall, rounded torso narrower than the head, straight column legs, flat wedge shoes). `BIG` only for visibly big people.
- **Sleeves are their own cloth**: square scissor cut at the shoulder, wider than the arm, folds at the elbow, open flared cuff with the lining and wrist showing. Types: `open` (coat, jacket), `hood` (gathered into a ribbed cuff), `bell` (robe, sags toward the ground), `short` (stiff square cut, thin arm out of it).
- Head: round flat disc, no ears or nose, hair is a separate card with a zigzag fringe and strand lines.

## Mio and Kon, and moving scenes

- `hosts.js`: Mio (`mio`) and Kon (`kon`, a sitting fox; `flip: 1` turns him, the light stays on the same side). Keep: Mio's two buns with red cords, straight fringe, pink flower, freckles, red kimono with white blossoms, teal sash with a gold cord and bead; Kon's three red-tipped tails, red-tipped ears, red brows and eyeliner, gold eyes, red scarf and bell.
- `act.js`: `act(who, keys, t, talk)` moves a figure between key poses (wind-up, overshoot, settle), blinks, breathes, and drives the lips from the loudness of the voice (`talk` 0 to 1).
- `talk.html`: example scene with set layers, shots, props, captions. `node cutout/film.js talk outdir` renders all frames; `tests/mix.sh` mixes its sound.
- Side views (walking) are not built yet.

## Expressions and movement (2026-12-23)

**Calm faces since 2026-12-29: one quiet face per shot, one big one per scene at most. See `CLAUDE.md`.**

- **38 named expressions**: `emo('smug')`, `emo('furious', { look: -1 })` from `act.js`, used as the `face` of a key. All of them: `docs/design/expressions_v1.jpg`, or `node cutout/snap.js faces out.jpg who=<name>`. They work on every character (the fox moves his ears with them, the skeletons get the closest skull version). `fx` adds marks: sweat, spray, tear, tears, vein, steam, flush, green, gloom, blush, hearts, stars, shine, bubble, drool, ask, bang.
- A new expression opens up over .16 s, brows slide from the old place to the new one, talking keeps the mood of the mouth and follows the vowels.
- Order inside one move: eyes, face, body, elbows, hands, wrist; hands travel in arcs; a sideways shift (`dx`) is a small hop; hair drags behind; weight goes from leg to leg while standing (`still: 1` turns that off).
- Characters with a fringe over the brows get `F.fringe: 1` so the brows show through.
- `acttest.html`: the test scene for any change to `act.js`.

## Making an episode
`timeline.py` (voice clips to one clock) → page like `jp23.html` built on `stage.js` → `capfix.js` (picks a height for every caption: above TikTok's own text, never over other words or faces) → `board.js` (contact sheet, two frames per shot, or given times) → `film.js` (frames; optional first and last frame) → `mix.py` (voice + effects list, -14 LUFS). Side views: `side(c, who, {ph, run})` in `jp23cast.js`; `ph` = distance / (stride) * 2π.

## Checks and finish (every episode)

- Voice: `python3 tools/cutcheck.py <master take.wav> audio/<a>/<take>` says whether any clip starts or ends inside a word, or loses a sound. Run it before the timeline.
- Contact sheet: `node cutout/board.js <page> sheet.jpg 12`. Then a second one with the times of every transition and strips of the fast actions.
- Finish: `bash cutout/finish.sh <framesdir> <mix.wav> videos/<name>-tiktok.mp4` encodes the TikTok copy and prints length, loudness, black and frozen parts.
- Scene changes in `stage.js` `mixShots`: whip, portal, spin, cloud, flash, fire (wall of flames), wave (wall of water), leaf (blown maple leaves). Never the same one twice in a row.
- `show.js` is the page kit: shot list renderer, title, common poses (`P.ptUp`, `P.cheeks`, `P.arms`, `P.ears`...), `smoke`, `jet`, `drop`, `sign`. New pages import it and only hold their shots (see `jp25.html`, `op14.html`).
- `places.html?js=<sets files>&s=<set names>&n=<columns>` with `snap.js`: every place of an episode on one picture.
- Shared shot pieces to copy: `cutout/jp24.html` (pot, rope, boats, book with a turning page, fists up close, shadow screen), `cutout/jp24sets.js` (mountain path that scrolls, field, hut, moon, green cave, lake; three of them by day and by night).
