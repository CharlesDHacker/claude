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
