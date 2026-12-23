# Painter brief: the fish knight (UT01)

You are painting one character **in code** for a short vertical explainer video. The user has rejected two quick attempts
("Wow that design is horrible", then "Jesus Christ that's even worse") and then said: **"Try with code but really try."**
This brief is everything you need. Naming rule for this repo: in code, file names and comments call her **the fish knight**
(never the character's or the game's real name).

## 1. What "good" means here

Our house style is the level of abstraction of **`docs/ref/kael/surgeon_parts_sheet.jpg`** (open it first, and keep
comparing with it). From `docs/style-guide.md`:

- **Chibi proportion:** the head is 36-40% of the figure's height, as wide as or wider than the shoulders. Compact body,
  short legs, big hands. The head sits straight on the collar (little or no neck).
- **Head:** wide, with a broad rounded bottom (full cheeks, a soft wide chin). Her official head is wider at the brow and
  narrows to a firm chin: keep that character, inside our wide chibi shape.
- **Line:** a very thick dark plum-black outer outline (about 2.5% of the head's width) around every part, and only a few
  thin inner lines (about a third of that weight). One outline around clustered shapes (a mass of hair, a fin).
- **Shading:** flat colour with ONE gentle gradient per shape. Edge lights are flat lighter stripes. No airbrushed rims, no
  gloss, no modelled 3D volume, no texture, no scales drawn one by one.
- **Face:** no nose (she has none in the official design either). Each eye is a simple shape under one thick upper-lid
  stroke with one thin line beneath. Few lines, bold shapes.
- **Hands:** chunky flat shapes with two or three curved lines (see the surgeon's fist and open hand).
- **Colour:** rich and saturated; darks are deep navy or plum, never grey-black.
- **Flat, not 3D:** arms and legs are drawn shapes, never tubes or capsules.

Taste references (what the user has liked and disliked):
- LIKED: `docs/ref/kael/surgeon_parts_sheet.jpg` (the target), `docs/ref/ut01/taste/kael_character_frame.jpg` (the same
  creator's character in a finished video: huge head, big eyes, huge open grin), `docs/ref/ut01/taste/liked_op01_paper_cast.jpg`
  (our own earlier big-head cast the user asked us to go back to).
- TOO REALISTIC ("loses our touch and identity"): `docs/ref/ut01/taste/too_realistic_code_warden.jpg` (nose, wrinkles,
  airbrushed volume, small features). Do not go there.
- REJECTED attempts at this character: `docs/ref/ut01/rejected/v1_quick_painter.jpg` (boxy head, a red beret instead of
  hair, crude flat polygons, eyepatch on the wrong side, no charm) and `docs/ref/ut01/rejected/v2_card_in_scene.jpg`
  (a plain ball head with tiny features, everything blue on a blue set, ugly loop ponytail, stick body). Understand why
  each is bad before you start.

The bar: it should look like the same artist who drew the surgeon sheet drew her, and a fan should know who she is at
a glance at phone size. Appealing, confident, a bit goofy.

## 2. Who she is (checked against the game's wiki; official art is in this folder)

Open: `undyne_sprites_big.png` (the game's own sprites, enlarged: battle, face close-up, colour overworld, armour),
`Undyne_artwork_Nendoroid.png` (official chibi figure: the best guide for a big-head version),
`Undyne_artwork_Steam_card.jpg`, `Undyne_tarot.png`, `Undyne_tarot_Undying.png`, `Undyne_artwork_concept.png`,
`undyne_refs.jpg` (contact sheet).

- A fish woman, head of the Royal Guard: fierce, loud, passionate, always grinning; flustered and dorky off duty.
- **Skin:** blue. Use a clear medium blue that leans a little to cyan (figure: about #3d9bd8; sprite: about #5a9bc8), not
  a dark royal blue: she must separate from dark blue cave backgrounds.
- **Hair:** red, a long ponytail tied high on the crown that streams out and down like a banner (in the sprites it flies
  out to one side), plus a mass of bangs that sweeps across the forehead. It is hair: give it locks and a few lines.
- **Fins:** one on each side of the head where ears would be: webbed fans with three or four pointed rays, red and blue
  (blue with red stripes on the figure, red with blue on the sprite).
- **Eyes:** yellow sclera, black vertical slit pupil, **red eyeshadow**, strong angry brow. **A black eyepatch covers HER
  LEFT eye, which is on the VIEWER'S RIGHT in a front view** (both rejected attempts had it on the wrong side). The patch
  is large and has a strap running up across the forehead into the hair.
- **No nose.**
- **Mouth:** a huge toothy grin: a row of sharp **yellow** teeth, with a pair of longer protruding fangs that still show
  when the mouth is closed.
- **Casual look:** black tank top, blue jeans, red boots with a yellow band. Lean, strong arms (bare, blue).
- **Royal Guard armour:** plate armour in light and dark greys (keep the darks navy-plum), big shoulder plates, gauntlets,
  plated boots, a segmented waist; her head is bare (no helmet). Weapon: a glowing cyan magic spear with an arrow-shaped
  head.
- **Undying form (later, not in the first pass):** eyepatch gone, black sclera with a white pupil, the empty socket shoots
  a spear-shaped flash of light, hair spiked like a trident, spikier armour with a heart on the chest, body starting to melt.

## 3. What to produce

Paint with **HTML5 Canvas 2D in headless Chromium through Playwright**, exactly the way `tools/rick/chars/warden_head.js`
and `tools/rick/chars/warden_body.js` do (read both for the helper patterns: smooth bezier paths, gradients, clipping,
thick outer stroke with thin inner lines, 2x supersampling, part layers, the `NAME.png` + `NAME_sheet.json` +
`rig_sheet.json` output that `tools/rick/cutout_scene.py` reads). `require('playwright')` works from any directory and
`chromium.launch()` needs no options. Run as `node YOUR_FILE.js OUT_DIR`.

Shared sheet space (so parts from different painters can be combined): a 2400 x 2400 sheet, the figure's centre line at
x = 1200, the soles of the boots at y = 2250, the top of the skull (not counting the ponytail) at y = 250, so the figure
is 2000 px tall. Paint at 2x and reduce.

Parts (each a transparent PNG in sheet space with its `_sheet.json`):
- `hair_back` : the ponytail, its own part so it can swing (pivot at the hair tie).
- `head_neutral` (confident closed-mouth smirk, fangs showing), `head_grin` (her signature huge toothy grin),
  `head_shout` (battle cry: mouth wide open, eye wide, brow down), `head_blink` (eye shut, same mouth as neutral),
  `head_fluster` (blushing, wobbly mouth, sweat drop, brow up). Each head includes the fins, the bangs and the eyepatch.
- `body_casual` : torso, legs and boots as one part (tank top, jeans, red boots), a short neck stub under the head.
- `arm_l_casual`, `arm_r_casual` : bare blue arms hanging at rest, one ending in a fist and one in an open hand, the
  shoulder end shaped so it tucks behind the body with no visible cut.
- `body_armour`, `arm_l_armour`, `arm_r_armour` : the Royal Guard armour (shoulder plates belong to the arms or the body,
  your choice, but they must not leave gaps when an arm rotates up to 150 degrees).
- `spear` : the cyan magic spear, drawn vertical, about as tall as she is.
- `rig_sheet.json` : pivots for head, hair_back, arm_l, arm_r (sheet pixels) and `char` (feet, top).

Previews (the judges look at these, so make them honest and well presented):
- `preview.png` : on a flat warm background `#efe3d0`: the casual figure assembled with `head_grin`; the armour figure
  assembled with `head_shout` holding the spear; then the five heads in a row at a larger size.
- `on_dark.png` : the casual figure with `head_neutral` on the cave colour `#1b2550` (does she still read?).
- then run `python3 tools/ut01_compare.py OUT_DIR` : it writes `compare.png` (your preview beside the surgeon sheet and
  the official art at one height), `phone.png` (your preview at phone size) and `zoom_head.png` (the grin head at 2x).

## 4. How to work (this is the part that failed before: one unchecked pass)

Do **at least six** render-look-fix rounds, and more if it is not there yet. In every round:
1. Render. Open `preview.png`, `zoom_head.png`, `compare.png` and `phone.png` with the Read tool and really look.
2. Write down, for yourself, the five worst things: wrong likeness, ugly or lumpy curves, parts that do not connect,
   weak silhouette, line weights off, shading that is flat-and-dead or too airbrushed, features too small, anything
   boxy or geometric, anything that would make a fan say "that's not her" or the user say "horrible".
3. Fix those, then render again.
Spend most of your effort on the head: the head shape, the hair mass, the fins, the eye, the eyepatch and the grin are
where both likeness and charm live. Check that shapes are drawn with flowing bezier curves, not polygons, and that the
figure holds together as one design at phone size.

Do not run git commands (the orchestrator commits). Do not touch other painters' files. Keep everything inside the
file and output folder you were given.

Related: [design brief](design-brief.md), [style guide](../../style-guide.md)
