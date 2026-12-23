# OP12: the rubber awakening (plan)

Naming rule: real names only in the narration text sent to TTS. Here and everywhere else: the hero (normal look `rubberKid`),
the white form (`rubberWhite`), the shrivelled hero (`rubberOld`), the dragon emperor (`dragonEmp`), the dragon.

## User direction (2026-12-14)
- "Try hard": rubber surfaces, bouncy texture, mimic the show.
- Character quality must match the warden card (one outline, details inside, judged lit in the scene).
- The white form laughs a lot and is all jumbled: constant rubbery bounce (`jelly`), grin, many laugh / hop / spin acts.
- His powers must be creative, cartoon gimmicks, including grabbing the captions.
- The dragon emperor is about 2.5x the hero's height, light tan skin (reference `docs/ref/op12/dragon_emperor_ref.webp`).

## Gimmick list (fourth wall and cartoon physics)
| # | Gimmick | How |
|---|---------|-----|
| 1 | Grabs a caption word, stretches it like taffy, lets it snap back | that word rendered as 3D text in the scene (hand-held, stretched with the arm), its ASS event dropped for those frames |
| 2 | Bounces on the title card like a trampoline | title as 3D text on a rubber plane; it sags under him and flings him up |
| 3 | Pulls the edge of the screen like a rubber sheet | compositor displace with an animated radial map pinned to his hand |
| 4 | Floor turns to rubber: ripples, trampoline stretch, peeled up as a shield | `op12_rubber.py` ripple / pull / peel |
| 5 | Grabs a lightning bolt and it bends into a rope | `bolt` effect |
| 6 | Grows giant and swings the dragon as a jump rope | `dragon:t:rope`, cast scale 3+ |
| 7 | Eyes pop out of the dragon emperor's head, jaw drops to the floor | `pop` act (eyes on springs) and a jaw drop |
| 8 | Inflates like a balloon, then deflates and zips around the frame | cast scale and squash keys, a squeaky zip path |
| 9 | Stretches the dragon emperor's face like dough | per-part scale on the other character |
| 10 | Heartbeat drums: white rings pulsing out of his chest | `drums` effect |
| 11 | Steam pours off him as he shrivels into the old man | `steam` effect, `rubberOld` |
| 12 | Stretch punch: arm shoots across the frame, rubber snap back | arm stretch act |

## Script (draft, awaiting the user's okay; ~1,450 ElevenLabs credits = one take)
1. His fruit was called the weakest in the world. Then it woke up, and the whole world turned to rubber.
2. For eight hundred years, the government hid its real name: the fruit of the Sun God.
3. They renamed it the rubber fruit, so nobody would look twice.
4. But on that rooftop, his heart stopped, and then it started beating like a drum.
5. His hair turned white, his clothes turned white, and a ring of cloud wrapped his neck.
6. So now the rubber isn't just his body. He grabs the ground, and it stretches like a trampoline.
7. The dragon breathes fire, so he peels the floor up like a rubber sheet and bounces it back.
8. He grabs a bolt of lightning, and it bends like a rope.
9. He grows giant, swings the dragon like a jump rope, and makes its eyes pop out like an old cartoon.
10. But here's the catch: it burns his stamina so fast that when it ends, he shrivels up like an old man.
11. So the weakest fruit was never weak. It was hiding the funniest god in the world.

Related: [style guide](style-guide.md)
