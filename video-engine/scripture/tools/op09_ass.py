"""Write burned-in captions + the title card for OP09 as an ASS file from the timed episode.
Usage: python3 tools/op09_ass.py build/op09.timed.json build/op09.ass  (video 1080x1920)"""
import sys, json, re
D = json.load(open(sys.argv[1])); L = json.load(open(sys.argv[3] if len(sys.argv) > 3 else 'episodes/op09-duel.lines.json'))
COL = {'base': '&H00FFFFFF', 'y': '&H003AE2FF', 'r': '&H00463CFF', 'o': '&H002E9AFF'}
def ts(t): t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f'{h}:{m:02d}:{s:05.2f}'
def body(text):
    out = ''
    for m in re.finditer(r'\{(\w+):([^}]*)\}|([^{]+)', text):
        key, b = (m.group(1), m.group(2)) if m.group(1) else ('base', m.group(3))
        out += '{\\c' + COL[key] + '&}' + b.upper()
    return out.strip()
ev = []
for l in D['lines']:
    for c in l['caps']:
        pop = ('\\fscx150\\fscy55\\t(0,70,\\fscx82\\fscy124)\\t(70,140,\\fscx110\\fscy92)\\t(140,220,\\fscx100\\fscy100)' if L.get('cap_style') == 'rubber'      # rubber captions: they land squashed, spring tall, settle
               else '\\fscx80\\fscy80\\t(0,90,\\fscx100\\fscy100)')
        ev.append(f"Dialogue: 0,{ts(c['t0'])},{ts(c['t1'])},Cap,,0,0,0,,{{{pop}}}{body(c['text'])}")
title = L['title'].replace('?!', '?!')
for sh, nxt in zip(D['shots'], D['shots'][1:] + [dict(t0=D['total'])]):
    if 'label' in sh:
        a_ = sh['t0'] + sh['label'][0]; b_ = min(a_ + sh['label'][1], D['total'])
        ev.append(f"Dialogue: 1,{ts(a_)},{ts(b_)},Label,,0,0,0,,{{\\fscx50\\fscy50\\t(0,110,\\fscx100\\fscy100)}}{sh['label'][2]}")
    if 'title' in sh:
        a = sh['t0'] + sh['title'][0]; b = min(a + sh['title'][1], D['total'])
        TS = L.get('title_style', {})      # per-episode title size and top margin (a close-up needs a smaller title above the head)
        fs_ = ('\\fs%d' % TS['fs']) if 'fs' in TS else ''
        ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},Title,,0,0,{TS.get('marginv', 0)},,{{{fs_}\\fscx60\\fscy60\\t(0,120,\\fscx100\\fscy100)\\frz-4}}{title}")
open(sys.argv[2], 'w').write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Nunito Black,78,&H00FFFFFF,&H00FFFFFF,&H00140C10,&H96000000,-1,0,0,0,100,100,0,0,1,7,3,2,60,60,470,1
Style: Label,Nunito Black,96,&H002E9AFF,&H00FFFFFF,&H00140C10,&H96000000,-1,0,0,0,100,100,2,0,1,8,4,8,50,50,230,1
Style: Title,Nunito Black,128,&H003AE2FF,&H00FFFFFF,&H00140C10,&H96000000,-1,0,0,0,100,100,0,0,1,10,5,8,50,50,300,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + '\n'.join(ev) + '\n')
print(len(ev), 'events')
