#!/usr/bin/env python3
"""Wrap the traced figures (trace_sheet.py output) in the character-sheet frame: background, title, swatches, rules, labels."""
import sys
frag, out = sys.argv[1], sys.argv[2]
figs = open(frag).read()
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1672 941" width="1672" height="941">
<!-- Admiral character sheet, traced 1:1 from docs/design/iceSuit_target.webp.
     Each pose is a <g class="pose">; inside it every part is a <g class="part NAME"> with data-pivot="x y" and a matching
     CSS transform-origin, so `transform: rotate(..)` turns it about its joint. right_* = the character's right (viewer's left).
     Paint order (back to front): cape_back, cape_front, right_leg, left_leg, torso, head, right_arm, left_arm. -->
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262633"/><stop offset=".5" stop-color="#3d3e4c"/><stop offset="1" stop-color="#4f5261"/></linearGradient>
  <linearGradient id="sw5" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b6a4f"/><stop offset="1" stop-color="#3f5a44"/></linearGradient>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500&amp;family=Kanit:wght@700&amp;family=Patrick+Hand&amp;display=swap');
    .title {{ font: 700 64px 'Kanit', 'Arial Black', sans-serif; fill: #dcd9e1; letter-spacing: 2px; }}
    .label {{ font: 500 25px 'Barlow Semi Condensed', 'Arial Narrow', sans-serif; fill: #d4d6dd; letter-spacing: .5px; }}
    .note  {{ font: 21px 'Patrick Hand', 'Comic Sans MS', sans-serif; fill: #d2d2da; }}
    .part {{ transform-box: view-box; }}
    .part path {{ stroke-width: .45px; stroke-linejoin: round; }}
  </style>
</defs>
<rect width="1672" height="941" fill="url(#bg)"/>
<text class="title" x="32" y="74">ADMIRAL</text>
<line x1="33" y1="88" x2="1638" y2="88" stroke="#b3b3be" stroke-width="2"/>
<g id="palette">
  <rect x="1237" y="30" width="54" height="44" fill="#dedae2"/><rect x="1294" y="30" width="54" height="44" fill="#938da6"/>
  <rect x="1351" y="30" width="54" height="44" fill="#38244d"/><rect x="1408" y="30" width="54" height="44" fill="#ddb857"/>
  <rect x="1465" y="30" width="72" height="44" fill="url(#sw5)"/><rect x="1548" y="30" width="84" height="44" fill="#16151e"/>
</g>
<g id="notes"><text class="note" x="1460" y="155">- Calm, commanding</text><text class="note" x="1478" y="189">Strong presence</text>
  <text class="note" x="1460" y="189">-</text><text class="note" x="1460" y="223">- No-nonsense</text><text class="note" x="1460" y="257">- Admiral</text></g>
<g id="figures">
{figs}
</g>
<g id="labels" text-anchor="middle"><text class="label" x="663" y="855">STANDING</text><text class="label" x="986" y="855">ARMS RAISED</text><text class="label" x="1305" y="855">FISTS UP</text></g>
<line x1="33" y1="893" x2="1638" y2="893" stroke="#858693" stroke-width="2"/>
</svg>
'''
open(out, 'w').write(svg)
print('wrote', out, len(svg) // 1024, 'KB')
