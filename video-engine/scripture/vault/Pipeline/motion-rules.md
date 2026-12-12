---
title: "Motion rules"
date: 2026-12-10
tags: [pipeline, motion, rules]
---

# Motion rules

The user's bar: characters must move as fluidly and actively as the reference creator's. "We can keep our artstyle, the issue is character movements." The rules live in `video-engine/scripture/CLAUDE.md` and `docs/motion-analysis.md`; enforced by `tools/motioncheck.py`.

1. **Act out the narration on the word**: `acts: [["@kicked", "kick"]]`. A new action every 0.5-1 s on screen.
2. **Repeat for as long as the phrase lasts**: `{"n": 3}` or `{"until": 2.4}`.
3. **Characters fill 60-80% of frame height.** Wides only as `establish` shots, at most 25% of shots.
4. **Turn and enter**: `turn`, `look`, `turnaway`, `enter`, `drop`, `exit`. Fighters square up in profile (`sideOK: 1`, `face: "<other actor>"`).
5. **Act with props and the body**: hold, lift, bite, offer; stretch, grow, squash.
6. **Big impacts**: screen-size gold and white bursts, smears, wobble lines.
7. **The camera always travels a little and cuts about every 1-2 s** (changed 2026-12-11 after the creator's upgraded videos, `docs/ref/up2`): a slow push-in, arc, crane or low hero push in every shot (up to 40% of its distance), shallow focus (`o.dof`) on close shots, and a whip-blur transition when the place changes (about one per 12 s). The old rule (hold still, at most 2 whips) is retired.
8. **Paper characters always use `skel: 1`**, or bent knees splay like a frog.
9. **Something always moves** (`lively` is on by default).
10. **Cinematic light**: every set has a mood (night navy, burning sunset, dusk), a warm or cold key with a contrasting rim, bloom on fire and VFX, and a strong grade with a vignette (`EP.look`).

Acts available (`p3d/acts.js`): kick punch jump cheer stomp flex point doubletake hit slam laugh scared shrug cross facepalm think present chomp nod eat grow bonk glint showoff turnaway sheepish look turn enter drop exit bow grab stagger.

Related: [QA gates](qa-gates.md), [engine](engine-p3d.md)
