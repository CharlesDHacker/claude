---
title: "Narration rules"
date: 2026-12-10
tags: [pipeline, narration, rules]
---

# Narration rules

Measured from the reference creator's One Piece shorts (full study: `docs/narration-analysis.md`). In force since OP06.

- **Paradox hook**: line 1 states the strangest true fact as a contradiction ("Zoro's most famous moment was a test, and Kuma only chose it because he'd already passed it himself").
- **Matching title card** ending in "?!" ("NOTHING HAPPENED… TWICE?!", "50 YEARS FOR A PROMISE?!").
- **One question, answered as a chain** of so / but / then. No lists of trivia.
- **About 195 words at about 3 words per second**, so roughly 60-65 s.
- **No pause tags and no "..." breaks.** Dry and quick, not trailer voice.
- **Hard numbers** (chapter 1097, fifty years, two or three years).
- **A turn phrase at the twist**: "Then the twist:".
- **Two-line callback ending** that flips the hook, then "Follow for more anime, explained."
- **Captions**: 2-5 words per chunk; `{y:}` yellow, `{r:}` red, `{o:}` orange highlight markup.
- **Caption place** (user, 2026-12-23): raised to sit at the waist, bottom edge above y 1436 so TikTok's own text never covers it, at most 800 px wide, never over other words or a face. Cut-out pages: `node cutout/capfix.js <page>` measures and sets it.

Related: [voices and credits](voices-and-credits.md), [feedback and decisions](../Log/feedback-and-decisions.md)
