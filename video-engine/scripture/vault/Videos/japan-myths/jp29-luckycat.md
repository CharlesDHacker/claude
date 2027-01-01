---
title: "JP29: THE LUCKY CAT ISN'T WAVING?!"
date: 2026-12-31
tags: [video, jp, published]
aliases: ["THE LUCKY CAT ISN'T WAVING?!"]
---

# JP29: THE LUCKY CAT ISN'T WAVING?!

*Where the beckoning cat comes from: a poor temple, a great lord and a lightning strike*

| | |
|---|---|
| Series | Japanese Myths |
| Status | published |
| Source | Legend of Gotoku-ji temple in Setagaya, Tokyo, about the origin of the maneki-neko (beckoning cat). A poor temple; the priest shared his food with his cat; a feudal lord (Ii Naotaka, coming back from falconry) sheltering from the weather was beckoned in by the cat's raised paw; lightning struck the spot he had just left (some versions only have a thunderstorm); in thanks he became the temple's patron and it was rebuilt in 1633; a statue was made after the cat died, and people leave figures there in thanks, over a thousand of them. Left paw is said to bring customers, right paw money (varies by place). The Japanese come-here gesture is palm down and looks like waving to Westerners. Rival origin stories exist. The one fish, 'go bring us some money' in these words, and the robbery are our jokes. Checked 2026-12-31 via search summaries of gotokuji.jp, en.wikipedia.org (Goutoku-ji, Maneki-neko), toyokeizai.net, en.japantravel.com, tokyu.co.jp, allabout.co.jp, san-tatsu.jp, nationalgeographic.com, mymodernmet.com. |
| Voices | mio (Nggzl2QAXh3OijoXD116), kon (N2lVS1w4EtoT3dr4eOWO) |
| Video | `videos/jp29-tiktok.mp4` (80.1 s, 53 MB) |
| Script | `episodes/jp29-luckycat.lines.json` |

## Script (23 lines, 208 words)

- **L01** (mio): Kon! The lucky cat is waving at me!
- **L02** (kon): He's not waving. He's giving you an order.
- **L03** (mio): An order?
- **L04** (kon): In Japan, that paw means, come here. Right now.
- **L05** (mio): Come here for what?
- **L06** (kon): Long ago, there was a temple so poor, the priest had to share his dinner with his cat. And dinner was one fish.
- **L07** (mio): One fish?!
- **L08** (kon): So he told the cat, if you love me, go bring us some money.
- **L09** (mio): You can't tell a CAT to get a job!
- **L10** (kon): But the cat sat down by the gate, and waited. Then a great lord rode by, and stopped under a tree, to hide from the rain.
- **L11** (kon): And the cat lifted one paw. Come here.
- **L12** (mio): And he listened to a cat?
- **L13** (kon): No cat had ever bossed him around before. So he walked over.
- **L14** (kon): And right behind him. Boom. Lightning hit the tree.
- **L15** (mio): The cat SAVED him?!
- **L16** (kon): So the lord made that temple rich. And they never ran out of fish again.
- **L17** (mio): And the cat?
- **L18** (kon): He got a statue. Then another. Now that temple has over a thousand of them.
- **L19** (kon): Left paw up brings customers. Right paw up brings money.
- **L20** (mio): What if he puts both paws up?
- **L21** (kon): Then it's a robbery.
- **L22** (mio): Kon? Why is YOUR paw up?
- **L23** (kon): Come here. Bring fish.

## Production notes

Page `cutout/jp29.html` (40 shots), cast `cutout/jp29cast.js`, places and things `cutout/w3cat.js`, sound `cutout/jp29.sfx.json`, checks `cutout/sheet29.html` and `cutout/cattest.html`.

- New flat cast: Tama the temple cat (sits, beckons with either paw, walks, back view, robber mask), the priest (poor and rich robe), the lord in red, his horse.
- The lucky cats are 3D items (`neko3`): left, right or both paws up, many colours. `inst()` draws hundreds of them in a few draw calls.
- The temple is one place in two states (poor, rich), so it can switch inside one shot behind puffs.
- The rain is a bright sunshower, never dark.
- A head that lands in the caption band (y 1345 to 1400): tilt the camera down, which lifts everybody.
- Jokes of ours: one fish on a giant plate, the exact words of the priest, the hard hat, the robbery. Which paw means what differs by region.

Related: [series index](INDEX.md), [previous: jp28-hats](jp28-hats.md), [pipeline](../../Pipeline/pipeline-overview.md)
