---
title: "OP18: HE GOT ON THE WRONG BOAT?!"
date: 2026-12-28
tags: [video, op, published]
aliases: ["HE GOT ON THE WRONG BOAT?!"]
---

# OP18: HE GOT ON THE WRONG BOAT?!

*The crybaby cabin boy who only wanted to go fishing, and became the navy's hero*

| | |
|---|---|
| Series | One Piece Explained |
| Status | published |
| Source | The pirate manga's fan wiki, checked 2026-12-28 (the pink-haired hero's page, the club captain's page, the visor friend's page). At 14, on a fishing trip, he boarded a pirate ship by accident and was their chore boy for two years; punished if he did not call the captain the most beautiful; built an escape boat in secret and lost the courage to use it; found the rubber boy in a barrel; joined in the insults and was freed; joined the navy as a chore boy; scared off the navy's guns with his own to save his friend, held hostage by his father, which impressed the vice admiral; punched battleships every night for lack of talent; at the war he screamed for both sides to stop, the pause let the rubber boy's submarine dive, and the lava admiral tried to kill him; later called Hero, broke a hand the size of a mountain made from an island, 500,000,000 bounty. The lost fish is our joke. |
| Voices | nar (Clancy) |
| Video | `videos/op18b-tiktok.mp4` (84.9 s, 56 MB) |
| Script | `episodes/op18-boat.lines.json` |

## Script (16 lines, 242 words)

- **N01** (nar): This kid just wanted to go fishing. But he got on the wrong boat. A pirate boat.
- **N02** (nar): So for two years, he scrubs floors. And every day, the captain asks, who's the prettiest woman on the sea? Wrong answer? Club.
- **N03** (nar): So he secretly builds an escape boat. Then he's too scared to use it.
- **N04** (nar): But one day, he finds a barrel. Inside? Rubber boy! Who says he'll be king of the pirates, or die trying.
- **N05** (nar): And the crybaby goes, wait. You can do that?
- **N06** (nar): So he looks his captain in the eye, and yells, you're the ugliest thing on this ocean!
- **N07** (nar): She swings. Rubber. Pow! He's free!
- **N08** (nar): So he joins the navy. And they hand him a mop.
- **N09** (nar): Then his only buddy gets kidnapped, by his own dad. The navy aims its cannons at both. So he pulls a gun on the navy.
- **N10** (nar): And the scariest grandpa alive goes, I like this kid.
- **N11** (nar): So grandpa trains him. With his fists. But the kid has zero talent. So every night, he punches a battleship.
- **N12** (nar): Then comes the biggest war ever. So the crybaby jumps in front of a lava admiral, and screams, stop!
- **N13** (nar): And everybody stops. For a few seconds. And in those seconds, rubber boy escapes.
- **N14** (nar): So the kid rubber boy saved, just saved rubber boy.
- **N15** (nar): Now they call him the Hero. He punches islands. And there's five hundred million on his head.
- **N16** (nar): All because he got on the wrong boat. He never even got the fish.

## Production notes

Page `cutout/op18.html` (45 shots), cast `cutout/op18cast.js` (from the fan wiki's official art), places `cutout/op18sets.js`, sound `cutout/op18.sfx.json`.

- First video under the "famous face, story people don't know" rule. The rubber boy appears early on purpose: he is the face everyone knows.
- The hero has three looks: bowl-cut kid with round glasses, chore boy with a neckerchief, grown navy hero with the goggles pushed up. The mop comes back twice as a running gag.
- The fish ending is our own joke. The rest was checked on the fan wiki.
- Figures now take `sq` (squash, 1 = normal) in `fig(...)`: used for the club hit and the rubber head.
- A `clip` on a figure is in picture coordinates, not body coordinates. That is how people stand inside a boat or a hatch.
- `tint` takes the colour first, then the blend mode.
- Signs count as words: keep them out of the caption band (y 1300 to 1436), or the captions jump up.
- Real names are only in the voice; captions, signs and notes describe the person.

### Second version (2026-12-29): 3D worlds

Page `cutout/op18b.html` (45 shots), same voice, sound `cutout/op18b.sfx.json`, places `cutout/w3sets.js` and `cutout/w3sets2.js`, dressing `cutout/w3dress.js`, video `videos/op18b-tiktok.mp4`. The first version stays as `videos/op18-tiktok.mp4`.

- Asked for by the user after the test clip looked "so hazy and solid colors" and "quite empty". After the fix: "MUCH BETTER on the backgrounds".
- Nine places in daylight: harbour, pirate deck, cabin, island beach, navy base, warship deck, dry dock, frozen war bay, open sea with the giant rock hand.
- 3D things carry the gags: the cage that drops on the buddy, the crown and coins over the rubber boy, the gravestone "(maybe)", the talent sign with a 0, the breaking heart, the wanted poster.
- 3D body parts only on hits: the rubber boy's fist, grandpa's three fists, the lava fist, the hero's punch.
- User: "Instead of islands make it the rock hand". The voice still says "islands", so the hand is made out of an island: grass, palms and a house on the fingertips. It cracks and falls apart in 22 chunks (`rockHand` in `cutout/w3sets2.js`).
- "Everybody stops" is a true freeze: the whole world stands still and only the camera moves around it.
- One calm face per shot; people come in from behind or the side and turn.

Related: [series index](INDEX.md), [previous: op17-breathe](op17-breathe.md), [pipeline](../../Pipeline/pipeline-overview.md)
