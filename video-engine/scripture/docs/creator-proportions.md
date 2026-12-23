# Reference creator: body proportions

Measured on a grid from `docs/ref/up2/ref.mp4` (frames at 28, 32, 42 and 60 s), in head heights (H). Chart:
`docs/creator-proportions.png`. **Decision (user):** keep **Rick's structure** (big wobbly head about a third of the height, the bean body, short build)
and take the creator's **clothing and limbs** (noodle sleeves with mitten fists, legs shaped by the clothes, flat-soled
shoes, clothes printed on the body). The bean is drawn wide enough (about the head's width) that it never reads thinner
than the arms, legs or coat. The creator numbers below are reference, not the target height.

| | Rick spec (old) | Creator adult (suit) | Creator kid (vest, shorts) | Creator heavy |
|---|---|---|---|---|
| Total height | 3 H | about 4.1 H | 3 to 3.5 H | about 4.2 H |
| Head | tall oval, 0.96 H wide | round, about 1 H wide, flat chin | round, 1.05 H wide | round, 1 H wide |
| Torso height | 1 H | 1.0 to 1.1 H | 1.2 to 1.3 H | 1.9 H |
| Torso width | **0.6 x head** | **1.3 to 1.5 x head** at the shoulders | 1.1 to 1.25 x head, flares at the hem | about 2 x head, egg shape, widest at the bottom |
| Legs | 1 H, dark tubes | 2 H, straight trouser columns 0.38 H wide, nearly touching | 1.2 H incl. shorts, bare stick legs 0.14 H wide | 1.1 H, wide trouser columns |
| Arms | 0.2 H tubes | 0.25 H tubes, reach the hips | 0.25 H tubes | 0.3 H tubes |
| Fists | 0.24 H | **0.4 H** (1.5x the arm thickness) | 0.4 H | 0.45 H |

Rules that come out of it:
1. **The torso is at least as wide as the head**, usually wider. The Rick bean (0.6x) is what made our characters look
   like a big head on a skinny body. Torso = a straight-sided block with rounded shoulders, slightly flared at the hem.
2. **No neck.** The head sits straight on the torso and overlaps the collar.
3. **Build varies by width, not height.** Kids, adults and big characters are all 3 to 4.2 H tall; what changes is the
   torso width (1.1x, 1.4x, 2x head) and the leg thickness (sticks, columns, pillars).
4. **Fists are big**: about 0.4 H, half again as thick as the arm tube.
5. **Leg width follows the clothes, not the build** (user). Bare skin legs are thin sticks (0.14 H); clothed legs take the
   shape of the clothing: trousers are straight columns about 0.38 H wide that nearly touch, shorts are wide tubes over
   sticks. In `art/rickman.js`: `legs: 'pants' | 'shorts' | 'bare'`, `legW`, `stickW`.
6. Everything is a flat cut-out with a visible card edge, dark outline and a coloured rim light.

## Clothing is the body, not layers (user: "clothes feel layered")
Studied on coat and suit characters (frames at 9.5, 10.5, 33 and 46 s): a long coat is simply the body shape made longer
(down past the hips), with **one outline**. Shirt, tie, vest and lapels are flat colour patches inside it with thin or no
lines. Nothing is drawn as a separate outlined layer on top or behind (no stacked cape, collar or vest pieces).
Sleeves are thick, about a third of the body's width, and fists are big and round (wider than the wrist).
In `art/rickman.js`: `coatDrop` lengthens the body; a look's `body()` hook draws inside a clip of the body outline.
