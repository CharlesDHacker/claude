# Video pipeline handoff

This doc explains how every short in this repo is made, end to end: the script, the voice, the timing, the shots, the characters, the 3D sets, the music and sound effects, the render, the encode and the QA. It is written for whoever (or whatever tool) picks the project up next.

All paths are relative to `video-engine/scripture/` unless noted, and every command runs from that folder.

---

## 0. Repo layout

| Path | What's there |
|---|---|
| `episodes/<ep>.lines.json` | Script: narration lines, speakers and caption chunks |
| `episodes/<ep>.shots.json` | Shot list. Hand-written for older episodes; written by a generator for newer ones. |
| `episodes/gen/gen<ep>.py` | Shot generators (Python), one per newer episode |
| `episodes/gen/citylife.py` | Street-life helpers: `strollers()` and `reunion()` |
| `audio/<ep>/raw/` | Raw ElevenLabs takes as downloaded |
| `audio/<ep>/<take dir>/` | Per-line takes, for example `nar_a/N01.wav` |
| `audio/<ep>/lines/` | Final per-line WAVs that the timeline reads |
| `build/` | Intermediate files: timed JSON, voice WAV, mix WAV, raw renders, logs |
| `videos/` | Finished MP4s (kept under 100 MB so they can be pushed) |
| `art/` | Character drawing code: 2D rigs, cast files and props |
| `p3d/` | 3D hybrid engine: three.js sets, player page and headless renderer |
| `render.js`, `player.html` | Older pure-2D renderer, used by the first Bible episodes |
| `tools/` | Voice, timing, mixing and QA scripts |
| `docs/` | Reference breakdown, series bible, scripts, scenery playbook and this doc |
| `fonts/`, `branding/` | Caption fonts (Nunito, Inter Display), channel art |

---

## 1. The two renderers

| Renderer | Used by | How it works |
|---|---|---|
| **2D** (`render.js` + `player.html`) | Bible EP01–EP08 and JP01–JP11 | Pure canvas. Scenes are composed in JSON from sky presets, backdrops and drawn actors. Shot extras are described in `README.md`. |
| **3D hybrid** (`p3d/render3d.js` + `p3d/player3d.html` + `p3d/engine3d.js`) | JP15 and later, OP episodes | three.js toon-shaded 3D sets with ink outlines. 2D paper-doll characters are drawn onto canvases and billboarded into the scene as cards. Includes depth of field, bloom, shadows, particles, fog, god rays and camera moves. |

New work should use the 3D hybrid renderer. The rest of this doc describes it unless it says otherwise.

---

## 2. Pipeline at a glance

```
lines.json ──► ElevenLabs/Kokoro ──► audio/<ep>/lines/*.wav ──┐
gen<ep>.py ──► shots.json ────────────────────────────────────┼─► timeline.py ─► build/<ep>.timed.json ─┬─► render3d.js ─► build/<ep>-raw.mp4 ─┐
                                                              │                 build/<ep>.voice.wav ──┴─► mix2.py ─► build/<ep>.mix.wav ──┼─► ffmpeg ─► videos/<ep>.mp4
```

### Full command sequence (copy and edit)

```bash
cd video-engine/scripture
EP=op02-usopp; A=op02                     # EP = file stem, A = short audio/build name

# 1) shots
python3 episodes/gen/gen${A}.py           # writes episodes/$EP.shots.json

# 2) timing: captions, lip-sync envelopes, shot times, the voice track
python3 tools/timeline.py episodes/$EP.lines.json episodes/$EP.shots.json audio/$A/lines build/$A.timed.json build/$A.voice.wav

# 3) score + ambience + sound effects + voice
python3 tools/mix2.py build/$A.timed.json build/$A.voice.wav build/$A.mix.wav

# 4) QA stills first (section 10), then the full picture (about 52 s of rendering per second of video with 4 workers)
node p3d/render3d.js build/$A.timed.json build/$A-raw.mp4 --workers 4 --audio build/$A.mix.wav > build/$A-render.log 2>&1

# 5) final encode, loudness −14 LUFS
ffmpeg -y -loglevel error -i build/$A-raw.mp4 -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k videos/$EP.mp4
ls -la videos/$EP.mp4                     # must be < 100 MB; if not, re-encode with a higher crf (22–24)
```

### Requirements

- **Node 22** with Playwright and Chromium. The renderer launches Chromium with SwiftShader, so no GPU is needed.
- **three.js 0.160**, installed in `p3d/node_modules` (`cd p3d && npm install`).
- **Python 3** with numpy and scipy. Pillow is needed for contact sheets and librosa only for the analysis tools.
- **ffmpeg** on the PATH.
- **Kokoro**, only for offline voices: `pip install kokoro-onnx soundfile`, plus `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub releases.

---

## 3. The script: `episodes/<ep>.lines.json`

```json
{
  "title": "GOD USOPP",
  "subtitle": "one-line subtitle",
  "source": "where every fact comes from (arc, chapters, episodes, wiki pages)",
  "voices": { "nar": { "name": "Revenant", "voice_id": "b3tuFWghbXYRa9Cs9MJf" } },
  "takes":  { "nar": "nar_a" },
  "lines": [
    { "id": "N01", "who": "nar",
      "say": "[intense] Spoken text. Bracketed ElevenLabs v3/v4 audio tags steer the delivery.",
      "cap": ["Caption chunk one", "chunk {o:orange word}", "most {r:important} officers..."] }
  ]
}
```

### Line fields

- **`id`:** a unique id. Shots attach to it.
- **`who`:** a speaker key that exists in `voices`.
- **`say`:** what the voice says. Audio tags such as `[intense]`, `[whispers]`, `[excited]`, `[sad]` and `[long pause]` shape delivery.
- **`cap`:** caption chunks shown one after another while the line plays. The timeline splits a line's audio at its longest internal pauses, one split per chunk boundary.
  - Highlight markup: `{o:word}` orange, `{r:word}` red, `{g:word}` gold, `{pop:BIG WORD}` punch-in word.
  - Keep each chunk to 2–5 words. Captions sit in the middle-lower third.
- **`voices[who].voice_id`:** the ElevenLabs voice. Narrator voices used so far are stored in each episode's lines file.
- **`takes`:** maps a speaker to the take folder that `voice_lines.py` reads (`audio/<ep>/<take>/<id>.wav`).

### Writing rules that work

- **Hook:** line 1 states the most shocking fact of the story in one sentence ("X beat Y… by making a face.").
- **Shape:** around 30 lines and 60–90 s in total, with about one visual beat per second. Use a three-act build: setup, then escalating stakes and a twist, then the payoff line, then a closing line that lands the meaning or a callback.
- **Accuracy:** research everything (names, places, order of events, abilities, designs) and record the sources in `source`.

---

## 4. Voice

### ElevenLabs (preferred)

1. Generate **one clip per line** with the episode's narrator `voice_id`. The `say` text, audio tags included, is the prompt.
2. Save each clip as `audio/<ep>/<take>/<id>.wav` (or `.mp3`, then convert it).
3. Generate each line once. Every generation spends credits, so don't regenerate to retry; pick the best usable take.
4. Batch alternative: record a whole speaker in one take, with lines joined by `[long pause]`, then split it.
   - `python3 -I tools/align_split.py audio/<ep>/raw/<take>.mp3 episodes/<ep>.lines.json <who> audio/<ep>/<take>` splits by forced alignment.
   - `python3 -I tools/split_takes.py audio/<ep>/raw/<file>.mp3 audio/<ep>/<take> L01 L03 …` splits by silence, in the order given.

### Per-line WAVs for the timeline

- `python3 -I tools/voice_lines.py episodes/<ep>.lines.json audio/<ep> /path/to/kokoro`
  - Uses an ElevenLabs take wherever one exists on disk.
  - Synthesises any missing lines with Kokoro, shaped per character (pitch, pace, reverb).
  - Writes `audio/<ep>/lines/<id>.wav`.
- Clean-up helpers:
  - `tools/tighten.py` trims long silences inside clips.
  - `tools/dereverb.py` removes room tone.
  - `tools/split_by_silence.py` and `tools/split_by_gaps.py` are other ways to cut takes.
  - `tools/clipstats.py` prints loudness and length per clip.
  - `tools/voice_budget.py` estimates ElevenLabs character cost.

---

## 5. Timing: `tools/timeline.py`

```
python3 tools/timeline.py episodes/X.lines.json episodes/X.shots.json audio/<ep>/lines OUT.timed.json OUT.voice.wav
```

- **Line placement:** each line follows the previous one plus a gap. The gap defaults to 0.32 s and can be overridden per line with shots.json `"gaps": {"N05": 0.6}`. The episode starts at `"start"` (default 0.35 s).
- **Lead:** a shot's `"lead"` (default 0.35 s, or the top-level `"lead"`) opens extra room before its first line, so the picture changes before the voice.
- **Captions:** chunks are timed from the line's own pauses.
- **Lip flap:** mouth envelopes (30 fps, 0–1) per line drive the characters' mouths.
- **Option values:** any value written as `"@L15.1+0.35"` resolves to the start of chunk 1 of line L15 plus 0.35 s, relative to the shot start. Use this to land an effect exactly on a word.
- **Outputs:**
  - `OUT.timed.json`, shaped `{total, title, lines, shots[{…, t0, t1}], loop}`. This is what the renderer reads.
  - `OUT.voice.wav`, the voice track on its own.

---

## 6. Shots: the generator DSL (`episodes/gen/gen<ep>.py`)

Newer episodes generate `shots.json` with a short Python script. These helpers are copied at the top of every generator:

```python
import json
def A(a, b, t0, t1, e="io"): return {"a": a, "b": b, "t0": t0, "t1": t1, "e": e}   # tween a→b between t0 and t1 (shot-local seconds)
def K(*kv, e="io"): return {"k": [list(x) for x in kv], "e": e}                    # keyframes: K([t, v], [t, v], …)
S = []
def J(at, set_, actors, p, l, fov=44, e="io", hand=.02, **kw):                     # one shot
    o = {"set": set_, "actors": actors}; o.update(kw.pop("o", {}))
    d = {"at": at, "scene": "p3d", "o": o, "cam3": {"p": p, "l": l, "fov": fov, "e": e, "hand": hand}}
    if at.startswith("@"): d["at"] = at[1:].split(".")[0]; d["atc"] = at
    d.update(kw); S.append(d)
def C(c, x, z=0, h=1.6, y=0, **k): return dict({"type": "paper", "c": c, "p": [x, y, z], "h": h}, **k)   # one paper actor
# … shots …
json.dump({"shots": S}, open("episodes/<ep>.shots.json", "w"), indent=0)
```

Easings for `e` are `io` (in-out), `i`, `o` and `lin`.

### `J(at, set, actors, p, l, fov, …)`

- **`at`:** which line the shot starts on.
  - `"N05"` starts with line N05.
  - `"@N05.2"` cuts in at chunk 2 of N05. Add `+0.1` or `-0.1` to nudge it.
  - Several shots per line give the fast cutting the style needs, about one cut per second.
- **`set`:** a set name (section 8).
- **`actors`:** a list of `C(...)`. Use `[]` for an empty scenery shot.
- **Camera:**
  - `p` (position) and `l` (look-at) are `[[x,y,z], [x,y,z]]`. The camera eases from the first point to the second over the shot.
  - Lists of more than two points become a smooth path.
  - Any coordinate can itself be `K(...)`.
  - `fov` is in degrees: 40–46 for close-ups, 48–55 for wides, 34 for long-lens views of distant subjects.
  - `hand` adds handheld drift: .02 is calm, .03 is documentary.
- **World scale:** metres. Adults are 1.6–1.75 m, kids about 1.0 m. Eye-level camera height is about 1.2–1.6 m.

### Shot-level kwargs

- **`music`:** sets the mood until another shot changes it.
  - Moods: `warm`, `legend`, `dread`, `battle`, `hope`, `glory`, `sorrow`, `hush`, `koto`, `kotodread`, `taiko`, `kotohope`, `kotoglory`.
  - Aliases: `story`→legend, `tense`→dread, `wonder`→hope.
- **`sfx`:** `[["name", t], …]`, with t in shot-local seconds. Valid names are listed in section 9.
- **`kicks`:** `[t, …]` adds a camera shake hit (about 0.4 s decay) at those times.
- **`tr`:** the transition into the shot. `"whip"` is a whip pan with a big whoosh; `"flash"` is a white flash.
- **`lead`:** extra time before the shot's first line (see section 5).

### Shot effects in `o={…}`

| Key | Effect |
|---|---|
| `dof` | Depth of field (focus blur) strength. Use .003 for wides and .006–.009 for close-ups. |
| `bloom` | Glow on bright areas, 0–1 (≈ .3–.8) |
| `gray` | Desaturation 0–1. Can be keyframed for memories, curses spreading or flashbacks, e.g. `K([0, 0], [.4, .85])`. |
| `hits` | `[[t, [x,y,z], size, "#color"], …]`: an impact burst at a world point. It also shakes the camera. |
| `speed` | `{"k": K(...), "cx": 540, "cy": 900}`: anime speed lines toward a screen point (1080×1920 pixel space), with strength `k` |
| `beam` | `{"k": .6, "x": 540}`: a shaft of light from above at screen x |
| `focus`, `grade`, `smoke`, `rain`, `lightning`, `ash`, `fg`, `streaks`, `slashes`, `blasts`, `impact`, `label`, `labelAt`, `poster` | Further effects supported by `engine3d.js`. Read the code in `frame()` for each one's parameters before using it. |
| set-specific keys | Sets receive the whole shot, so they can read their own options, e.g. `o={"rig": {"pull": K(...), "fly": K(...), "to": [x,y,z]}}` in the plateau set |

### Actor options: `C(char, x, z, h, y=0, **k)`

| Key | Meaning |
|---|---|
| `x, z, y` | World position. Any of them can be `A(...)` or `K(...)` to move the actor. `y` lifts them off the ground (chairs, ledges, jumps). |
| `h` | Height in metres. The card is scaled so the figure is this tall. |
| `k` | Unique card id. Reuse the same id across consecutive shots for the same person. |
| `view`, `flip` | `"front"` (default) or `"side"` profile; `flip=True` faces left. Use `view="side"` for anyone walking across the frame. |
| `walk=1, walkRate=4..8`, `run=1` | Walking or running gait. Pair it with a moving `x` or `z`. |
| `ph` | Phase offset (0–6) so a crowd doesn't move in lockstep |
| `arms` or `poses=[[t, pose], …]` | Front-view arm poses: idle, hips, wave, point, up, cheer, fists, punch, punchL, cross, cheeks, chin, hold, show, sword, slash, grab, strain, shrug, sad, eat, reach, face, hug, twohand, overhead, chop, run, balance, guard, windup, throw, carry, knees, flex, stretch, pray, stab, recoil, flail, block, claw, clutch, hammer, dodge, uppercut. Side-view extras: jab, straight, pullback, thrust, reachback, gatling, slam. Poses cross-fade over 0.35 s. |
| `legs` or `legPoses=[[t, legs], …]` | stand, wide, ready, crouch, squat, sit (cross-legged on the floor), **seat** (on a chair: lap toward camera, shins dangling and swinging, feet off the floor, no floor shadow; put the actor at the chair's front edge with `y` ≈ seat height − 0.2), jump, tiptoe, kickR, kickL, stepR, stepL, cross. Side view: stand, ready, lunge, crouch, jump, kick, knee. |
| `expr` or `exprs=[[t, e], …]` | neutral, smile, happy, laugh, excited, smug, confident, determined, angry, furious, shout, shock, surprised, scared, worry, sad, cry, strain, hurt, think, confused, awkward, embarrassed, tired, serious, love, evil, closed, eat, dots, munch, fierce, snarl, grit, battlecry, pain, cheeky, horror, faint, dazed |
| `tears`, `sweat` | 0–1 or keyframes |
| `shake` | Body tremble (0–1, keyframes). Use it for fear, effort or rage. |
| `alpha` | Fade in or out. Use it for ghosts, swaps or disappearing people. |
| `look`, `tilt`, `lean`, `roll` | Eye direction, head tilt, body lean, card roll |
| `hold="prop"` | Hand prop drawn with the character (see `art/weapons.js` and the props in the cast files). `holdAlong` adjusts the grip position. |
| `shadow=False` | No floor shadow |
| `noBlock=True` | The actor may enter set collision areas (normally they are pushed out) |
| `wide=True` | A wider card, for big stretches and sweeping attacks |

### Street-life helpers (`episodes/gen/citylife.py`)

```python
import sys; sys.path.insert(0, "episodes/gen"); from citylife import strollers, reunion
strollers(n=10, x=(-6, 6), z=(-8, 3), dur=3.0, seed=3, tag="st")      # side-view townsfolk crossing both ways at varied depths and speeds
reunion([("citizen9", "citizen1", -2.2, 1.0), ("kid1", "citizen11", .9, 1.4)], t_shock=.15, t_joy=.75)
# each pair faces each other: neutral → shock (hands to cheeks) → joy (laugh or tears) and they reach for each other's hands
```

Add the result to any shot's actor list.
- Change `seed` per shot so the crowd isn't identical.
- Use `skip=` to keep a specific townsperson out.
- Use distinct `tag` values when a shot has two crowds.

---

## 7. Characters: the paper-doll rig (`art/paper2d.js`)

### How it draws

- **Front view:**
  - A big round head (about a third of the height) on a short body, with a simple face low on the head.
  - Clothes drawn in layers from inner to outer. Each layer has its own outline and casts a soft shadow on the one beneath.
  - Arms use a two-bone setup (shoulder angle and elbow bend per pose); legs use hip-knee-ankle IK, so feet stay planted.
- **Side view:** a profile head and face, hair seen from the side, a narrower torso, near and far limbs (the far ones darker and behind), and a real stride with heel-to-toe feet.
- **Faces:** about 40 expressions. The lip flap is driven by the voice envelope.
- **Rendering:** the engine draws each character to a canvas every frame, uploads it as a texture and billboards it toward the camera.

### Defining a character (in a cast file, e.g. `art/oppaper.js`)

```js
const GB = PAPER.base;
const CZ = (o) => Object.assign({}, GB, { belt: '#5a3a22', wraps: null, shoes: '#4a3424' }, o);
PAPER.myTownsman = CZ({
  skin: '#d8a880',            // any hex
  build: 1.15,                // body width (≈ .8 slim … 1.45 big)
  headS: 1, legH: 470,        // head scale, leg length in rig px (kids ≈ 350)
  hair: { col: '#2a1a12', style: 'short' },
  face: { iris: '#3a2a1a', lashes: false, goatee: '#2a1a12', freckles: false, scar: false, blush: false },
  layers: [ { type: 'shirt', col: '#e8e0cc', sleeve: 'short', collar: true, cuffRoll: true },
            { type: 'jacket', col: '#6a5a3a', open: .5, sleeve: 'none' } ],
  bottom: { col: '#3a4a6a' }, shoes: '#4a3424', scarf: '#a83a3a', headband: '#d8c8a8'
});
```

- **Hair styles:** short, buzz, swept, curly, spiky, tied, wild, long (with `len`), longBangs, bun, bob, afro, twintail, flame, flare. A few more are character-specific; see `paper2d.js`.
- **Layer types:** `bare`, `shirt`, `jacket`, `vest`, `coat`.
  - `sleeve`: short or none; leave it out for full-length sleeves.
  - `open`: 0–1 for jackets and coats.
  - `len`: coat length.
  - `pat` and `pat2`: pattern and second colour.
  - `cuffRoll`: `true` uses the shirt colour, or give a hex.
- **Optional extras:** cape, tail, feathers, horns, hats and headgear, patterned bottoms, `legLow`, `shinW`/`thighW`, `wraps`, `sandals`, `cuffs`, and battle damage. Search `paper2d.js` for `S.<key>` to see what each one draws.
- **Ready-made generic townsfolk:** `citizen1`–`citizen12` (men and women of varied ages, skin tones, builds and everyday clothes), plus `kid1` and `kid2`.
- **Testing a design without a scene** (Playwright):

```js
// load art/lib.js, art/stick2d.js, art/paper2d.js and your cast file into a page with a <canvas>, then:
window.paper2D(ctx, { c: 'myTownsman', x: 300, y: 1500, s: .9, t: 1, view: 'front', arms: 'wave', legs: 'stand', expr: 'happy' });
```

### Lessons learned on characters

- Check the side view of every new design. Rolled sleeves used to crash it; that's fixed now.
- Crowds must be varied: different skin, build, height, hair and clothes. Never reuse one design for a whole mob.
- Seated people use `legs="seat"`, so legs and shoes are visible and kids' feet dangle above the floor.
- Keep faces readable: props in front of a face are the most common QA failure.

---

## 8. Sets (three.js)

### Registered sets

| Map (file) | Set names |
|---|---|
| `SETS` (`p3d/sets3d.js`) | Core sets plus shared helpers |
| `KITSETS` (`p3d/kitsets.js`) | hakata, yuan, bay1274, bay1281, night1281, typhoon, shrine, beach, beachLater, ryugu |
| `SETS18` (`p3d/kitsets18.js`) | kyoto, heianRain, heianDusk, kitanoNight, tsunaHouse, kitano |
| `OPSETS` (`p3d/opsets.js`) | mirro, snackroom, chateau, wedding, dressrosa (Mediterranean plaza: carved fountain, café terrace, benches, trees, lamps, aqueduct, colosseum), toyroom, plateau, palaceroom, void, palacegarden, toyhouse, officerroom, underport, oldplateau |

### Building blocks

- **From `sets3d.js`:**
  - `M(color, {map, emissive, …})`: a toon material.
  - `mesh(parent, geometry, material, x, y, z, {ink, rx, ry, rz, s, cast})`: adds a mesh. `ink:true` gives it an outline; `s` is a scale (number or `[x,y,z]`); `cast` controls shadow casting.
  - `inst(parent, geometry, material, [[x,y,z, ry, rx, scale, rz, color], …], {cast})`: instancing for hundreds of houses, trees or rocks.
  - Sky and atmosphere: `skyDome(scene, gradientStops, {sun})`, `clouds(scene, list, top, belly)`, `godRays(scene, from, to, width, color, alpha, seed)`, `mist(...)`.
  - `particles(scene, n, [x0,x1, y0,y1, z0,z1], color, size, seed, {fall, dx, wind, add})` returns an `update(t)` function. Use it for snow, petals, sparks, spray or confetti.
  - `lights(scene, {sky, ground, hemi, sunCol, sun, sunP:[x,y,z], box})`: a hemisphere fill plus a shadow-casting sun.
  - `ctex`, `occReset` and `occAdd` (occlusion helpers so characters aren't hidden behind props), and `rnd(seed)`.
- **From `p3d/drawtex.js`:** procedural canvas textures, including `stones(base, rows, [repX, repY], seed)`, `roofTiles(base, [repX, repY], seed)` and `cloud(...)`.
- **Other kits:** `p3d/kit.js` (bunting, lantern strings, crates, barrels, light pools) and `p3d/kit18.js` (Japanese props).
- **`opsets.js` building library:**
  - `terraHouse` (plastered townhouse with quoins, cornices, shutters, balconies, a door and awning)
  - `kingsPlateau`, `aqueduct`, `colosseum`
  - `townBelow` (instanced town spread below a viewpoint)
  - café tables, benches, planters, trees in grates and lamp posts, inside the plaza set
  - `RoundedBoxGeometry` and `LatheGeometry` for anything that should look carved or turned rather than blocky

### A set's contract

```js
function mySet() {
  occReset(); const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf8e8d0, 40, 160);
  skyDome(scene, …); lights(scene, …);
  // … geometry …
  const spray = particles(…);
  const block = [[0, -3, 3.0]];                 // solid footprints [x, z, radius]: standing actors are pushed outside them
  scene.userData.occ = occReset();
  return { scene, block, tint: 0xfff8f0, rim: 'rgba(255,230,200,.6)', rimDir: 1,
           update(t, shot, localT) { spray(t); } };   // called every frame with the current shot, so sets can read shot.o
}
```

Register the function in the file's exported map, for example `OPSETS.mySet = mySet`. Every set is built once at load time.

### Set-building rules (from viewer feedback)

- No low poly: use rounded boxes, lathe profiles, trim, quoins, cornices, window frames, balconies and real roof tiles.
- Fill places like real places: houses, shops, terraces, furniture where people would actually use it, trees, lamps and background depth such as distant towns, aqueducts, mountains and clouds.
- Never arrange props in symmetrical rings or rows for no reason.
- Lighting: a key sun plus a hemisphere fill, with fog for depth. Night sets need warm practical lights. If a shot comes out too dark, move it to a brighter set rather than stacking lights.
- Research the real location's look (aerial images, wiki pages, screenshots) and match its shapes and colours.
- Add `block` footprints for anything solid that characters stand near.

---

## 9. Mix: `tools/mix2.py`

```
python3 tools/mix2.py build/X.timed.json build/X.voice.wav build/X.mix.wav
```

- **Score:** a continuous synthesized score on one 92 bpm grid, so mood changes never stumble and the music never drops to silence. The mood comes from each shot's `music` (section 6).
- **Ambience:** comes from the scene (for example `amb: "fire"`, brook and birds, or wind).
- **`tr: "whip"`** adds a big whoosh.
- **Sound effects:** valid `sfx` names are splash, gulp, spit, thump, moo, snore, underwater, stone, boom, braam, crack, hit, clash, crowd, horn, roar, stomp, heartbeat, riser, thunder, clank, tick6, sparkle, sling, march, whoosh, foresight, rubber, punch, choir, oink, stomach, wind, stamp, smash, smashes, bell, pop, honk and rooster. An unknown name raises a KeyError. To add one, write a generator function and register it in the `LIB = dict(...)` table along with its gain.
- **Ducking:** the voice is ducked over the music.
- **Loudness:** the older `tools/mix.py` targets −16 LUFS. The final encode normalises to −14 LUFS.

---

## 10. Render and QA

### The renderer (`p3d/render3d.js`)

```
node p3d/render3d.js build/X.timed.json OUT.mp4 [--audio mix.wav] [--workers 4] [--frames t1,t2,…]
```

- **How it runs:** it serves the repo over local HTTP, opens `p3d/player3d.html` in headless Chromium (SwiftShader, 540×960 viewport at 2× = 1080×1920) and calls `window.__load(timed)` then `window.__frame(t)` for each frame at 30 fps.
- **Full render:** frames are split across `--workers` pages, saved as JPEG, then joined by ffmpeg (x264 crf 18) with the audio.
- **Speed:** about 4,400 s for an 86 s video with 4 workers. Run it in the background and log to a file.
- **`--frames`:** renders only those timestamps as `OUT_<t>.jpg` stills.
- **Errors:** page errors are printed as `PAGE ERROR` and fail the run. If a still comes out empty, render one timestamp on its own and read the first error.

### QA routine (every time)

1. Pick 1–3 timestamps per shot. Shot start times come from `t0` in the timed JSON, and `atc` names the shot.
2. Render the stills and paste them into a contact sheet (Pillow, 270×480 per frame, 6 per row) with the shot label on each.
3. Check every frame for these:
   - Faces are visible and not covered by props, captions or other actors.
   - Nobody is standing inside a fountain, wall or table.
   - Feet are on the ground, or dangling on a seat, never floating or standing on furniture.
   - The scene is bright enough, with no black frames (except the intentional ~0.6 s hook silhouette at the very start).
   - Crowds are varied, with no clones side by side.
   - Set dressing makes sense, with no random rows of props.
   - The camera frames the action, and the subject isn't cut off by the caption area.
   - Designs, settings and story beats match the research.
   - **The acting matches the narration** (from viewer feedback on MR01; `tools/stagecheck.py` flags most of these automatically):
     - **Stung / stabbed / shot / dying:** the victim drops: knees, lying down (`roll`), or crouched and clutching the wound, with a pain face (`pain`, `hurt`, `cry`). Never left standing with a scared look. Since MR02 the negative faces have their own eyes so they can't read as laughing or derpy: `squeeze` (`> <` shut tight: `pain`, `hurt`, `silent`), `fear` (wide white eye, small iris, raised lid: `scared`, `horror`, `shock`, `yell`), `teary` (wet glossy eye, droopy lid: `sad`, `cry`); lid `droop` on `worry`. Mouths: `tremble` (small gasp, corners down), `clench` (pressed lips, holding in a sound), `wail`, `grimace`, `scream` (fits inside the chin). `shout`/`grin`/`laugh` use the D-shaped open mouth, which reads as happy: use `yell` for a terrified/anguished scream, `hurt` for screaming in pain, `silent` for holding a scream in. Front view has no kneel: use side-view `legs: "kneel"`, or front `squat` for close-ups.
     - **Dragging / carrying / helping someone:** one character has the other's arm over their shoulder and holds them up; the injured one is limp, leaning on them, feet dragging. Never two people standing side by side.
     - **Aftermath (survived, made it out, walk out alive):** they look spent. Slumped (`lean`), limping, holding each other up, tired or strained faces, dirt and wear turned up. No smiles, no upright posture, no cheering from the people who went through it.
     - **Fights:** an actual exchange of blows, using a `poses` track with jabs, hooks and blocks, hit reactions (`hits`, knockback, a flinch face), and footwork. A single frozen punch pose isn't a fight.
     - **Running only when the story moves:** run/walk cycles only when the line is about chasing, fleeing, racing or travelling, and the character has to cover real ground. Never run in place. If the line is a reaction or exposition, they stand, react, or turn.
4. Run `python3 tools/framecheck.py build/X.timed.json` (framing, overlaps) and `python3 tools/stagecheck.py build/X.timed.json` (acting vs narration). Fix every flag or confirm by eye that it's deliberate.
5. Fix, re-render the stills, then run the full render.
6. Before the encode, spot-check 3 frames from the finished file with `ffmpeg -ss <t> -i video.mp4 -frames:v 1 out.jpg`.

---

## 11. Delivery checklist

- [ ] `videos/<ep>.mp4` is under 100 MB, 1080×1920, 30 fps, AAC audio at −14 LUFS
- [ ] Committed and pushed. Large MP4s are fine below 100 MB.
- [ ] Title (punchy, under 60 characters, with an emoji)
- [ ] Description (2–3 sentences that tease the twist)
- [ ] Tags (topic, characters or places, explainer and genre tags)
- [ ] Sources list (wiki pages, articles and episode or chapter numbers used for the facts)

---

## 12. Style rules viewers responded to

- **Narration and cutting:** narration only, cut roughly every second, and give faces a reaction on every beat.
- **Story accuracy:** research the real story, settings and designs from sources. Don't rely on memory or on the uploader sending pictures.
- **Locations:** believable, full and well lit: realistic buildings and furniture, crowds of different people, and depth in the background.
- **Effects:** short and readable, landing on the voice beat: impact bursts, speed lines, gray-out for memories, light beams for revelations.
- **Poses:** match the source moment. For example, a sniper's shot needs a braced stance with a slingshot set on a ledge and aimed; a seated child needs visible legs dangling above the floor.
