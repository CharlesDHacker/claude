# The reference creator's atmosphere, lighting, visuals and effects

Studied from `build/creator_making.mp4` (contact sheet: `docs/ref/op10/creator_sheet.png`, one frame every 3 s) on 2026-12-13,
after the user asked: "analyze how the creator does his video atmosphere, lighting, visuals, and effects and apply it to our videos".

## What he does

1. **Every scene has a mood colour.** The whole frame is tinted by its light: a purple lab, an orange-red magma scene, a cool
   navy night office, a golden afternoon. Characters take the tint too. Nothing is evenly lit.
2. **Depth through haze and soft focus.** Distant things fade toward the sky colour and lose contrast; backgrounds are a little
   blurred behind the characters, so the cast always pops.
3. **Dark vignette.** Corners fall off to dark; there is a pool of light behind or on the characters.
4. **Glow.** Lava, fire, screens, labels and other bright things bloom.
5. **Effects that sell every beat.** Impacts throw a white shockwave ring, debris chunks and sparks; powers get spinning rings
   round the character; gas gets god rays; smoke columns and floating particles keep the air alive.
6. **Saturation and contrast are pushed**, but whites stay clean (no grey wash).

## How we apply it (tools/blender/op09_render.py)

- `MOOD[set]` per set: lift/gamma/gain colour balance, haze colour and strength, mist start/depth, saturation, contrast, vignette
  and bloom. The compositor chain is: render -> haze from the mist pass -> bloom -> colour balance -> saturation -> contrast ->
  blurred-ellipse vignette. Sets without a `MOOD` entry keep the plain bloom finish.
- Shallow focus (f/2.2) on character shots in moody sets, focused on the cast.
- `burst()` impacts add a white shockwave ring and ten debris chunks and sparks flying out.
- Keep the haze light on daytime sky (it greyed a blue sky at full strength): haze colour close to the sky colour.

Related: [motion analysis](motion-analysis.md), [narration analysis](narration-analysis.md)
