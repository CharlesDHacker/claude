---
title: "OP09: A JOB INTERVIEW?!"
date: 2026-12-12
tags: [video, op, in-progress]
aliases: ["A JOB INTERVIEW?!"]
---

# OP09: A JOB INTERVIEW?!

*Why half an island is on fire*

| | |
|---|---|
| Series | One Piece Explained |
| Status | in-progress |
| Source | One Piece: post-Marineford timeskip (ch. 593-597 cover facts, revealed ch. 664-704 Punk Hazard arc; ch. 905/1081 for the ice admiral's later path). |
| Voices | nar (Clancy) |
| Video | not rendered yet |
| Renderer | 2D canvas |
| Shots | 41 |
| Script | `episodes/op09-duel.lines.json` |
| Shots file | `episodes/op09-duel.shots.json` |

## Script (14 lines, 265 words)

- **N01** (nar): There's an island in One Piece that's on fire on one side and frozen solid on the other, and it isn't the weather, it was a job interview.
- **N02** (nar): After Marineford, Fleet Admiral Sengoku retired and picked his replacement: Aokiji, the lazy ice admiral who naps in a sleep mask.
- **N03** (nar): But the World Government's leaders wanted Akainu, the magma admiral who believes in absolute justice and nothing else.
- **N04** (nar): So the Navy's two strongest men settled it with a duel on Punk Hazard, an empty island where only they could get hurt.
- **N04b** (nar): Punk Hazard used to be a green island where Doctor Vegapunk ran the Government's biggest lab, until a chemical weapon exploded, poisoned everything, and got the whole island sealed off.
- **N05** (nar): It didn't last ten minutes, it lasted ten straight days of ice against magma, with no break.
- **N06** (nar): Then the twist: they hit so hard the island's climate changed for good, half burning wasteland, half frozen tundra.
- **N07** (nar): Two years later, when the Straw Hats landed there, it still hadn't cooled down.
- **N07b** (nar): Today a lake sits right where they clashed, and it splits the island into a volcano on one side and a blizzard on the other.
- **N08** (nar): Akainu won and became Fleet Admiral, but kept the burn scars on his face.
- **N09** (nar): And Aokiji refused to take orders from the man who beat him, so he quit the Navy for good.
- **N10** (nar): Then he rode a bicycle straight across the ocean, freezing a road under the wheels.
- **N11** (nar): Most job interviews end with a handshake. This one ended with an island that's still on fire.
- **N12** (nar): Follow for more anime, explained.

## Production notes

- **Built in Blender** (`tools/blender/op09_render.py`): 41 shots, 85.1 s, 24 fps, rendered at half size with 6 samples and upscaled. Characters are rigs (body and head cards, IK tube limbs, animated face parts, springs); sets are flat cel-shaded worlds.
- **User feedback this round:** outlines matched to the old videos (four measured layers: part ink, rim over the ink on the lit side, dark contour, cream border); ice wrapped round the ice admiral's fists instead of a held shard; marines walking in the background; the base rebuilt from the user's picture (`docs/ref/op09/base_ref.png`) with detailed ground and buildings; constant progress updates.
- **Fixes found on the way:** black bars where see-through layers stacked (transparent bounces 12 -> 96); set building moved off `bpy.ops` (3 min -> 8 s per base shot); the walk-in shot was an empty landscape (restaged); the bike rider now pedals.
- **Independent review** (3 reviewers + a skeptic) confirmed: outline rings sliding off outer edges (layers moved within millimetres of their parts), fighters knocked out of frame (wider fight camera, smaller knock-back), bursts at frame centre (now on the hit), a stray ring under the lava fist, pose reset at a cut, flat foreground and missing town/crags on the base, blank hall floor. All fixed before the final render.
- **Render:** two workers, about 1 h 30 min for the final pass. **Encode:** CRF 20, 74 MB, -14 LUFS target.
_Nothing logged yet. Add notes here; the build script keeps this section._

Related: [series index](INDEX.md), [previous: op08-free](op08-free.md), [next: op10-clones](op10-clones.md), [pipeline](../../Pipeline/pipeline-overview.md)
