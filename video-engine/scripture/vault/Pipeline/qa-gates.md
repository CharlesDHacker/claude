---
title: "QA gates"
date: 2026-12-10
tags: [pipeline, qa]
---

# QA gates

Run all of these before a full render:

- `python3 tools/motioncheck.py build/<a>.timed.json`: **must report 0 fails**. Checks action density, looping, framing, `skel: 1`, camera rules. OP06 passed at 1.12 acts/s over 50 shots. Since 2026-12-11 the camera check allows moves up to 40% of the shot distance (CAMMOVE) and whips up to one per 12 s of runtime (WHIP), to match the creator's upgraded videos.
- `python3 tools/framecheck.py build/<a>.timed.json`: OFF and EDGE framing. EDGE on close-ups is acceptable.
- `python3 tools/stagecheck.py build/<a>.timed.json`: staging words vs action (it flags "battle" without a fight; accepted in OP06 N05.1 on purpose).
- **Storyboard**: one still per shot midpoint, combined into contact sheets.
- **Motion contact sheet**: every 2nd frame over about 1.3 s of a key beat. Show it to the user before the full render.
- Console warning `acts: word not found in shot` means an `@word` act didn't resolve; fix it.

Related: [motion rules](motion-rules.md), [render and encode](render-and-encode.md)
