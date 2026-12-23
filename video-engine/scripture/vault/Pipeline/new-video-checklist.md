---
title: "New video checklist"
date: 2026-12-10
tags: [pipeline, checklist]
---

# New video checklist

1. **Pick the topic** from the [ideas backlog](../Log/ideas-backlog.md) and research it. Record the chapters, episodes and wiki pages in `source`.
2. **Ask for reference images** of each character, outfit and place. The user sends them.
3. **Write the script** to the [narration rules](narration-rules.md): `scripts/<ep>.txt`, then `episodes/<ep>.lines.json` with caption chunks.
4. **Record one narrator take** (Clancy, eleven_v4, one generation; see [voices and credits](voices-and-credits.md)), then align it: `python3 -I tools/align_split.py audio/<a>/raw/nar_a.mp3 episodes/<ep>.lines.json nar audio/<a>/nar_a`. Add new names to the EXTRA dictionary in `tools/align_split.py`.
5. **Build the cast and sets**: paper specs in `art/op<name>.js`, sets in `p3d/<name>sets.js`, props in `p3d/props3d.js`. See [engine](engine-p3d.md).
6. **Write the shot generator** `episodes/gen/gen<a>.py` following the [motion rules](motion-rules.md), then run it.
7. **Run the timeline**: `python3 tools/timeline.py episodes/<ep>.lines.json episodes/<ep>.shots.json audio/<a>/nar_a build/<a>.timed.json build/<a>.tvoice.wav`.
8. **Master the voice and mix** it with the effects, no music of our own (see [music and mix](music-and-mix.md)).
9. **Pass the [QA gates](qa-gates.md)**: motioncheck 0 fails, framecheck, stagecheck, storyboard stills.
10. **Show the user a motion contact sheet** before the full render.
11. **Render and encode** under 100 MB into `videos/` ([render and encode](render-and-encode.md)).
12. **Update this vault**: `python3 tools/vault_build.py`, write production notes in the video's note, log feedback. Then commit and push.

Related: [pipeline overview](pipeline-overview.md), [QA gates](qa-gates.md)
