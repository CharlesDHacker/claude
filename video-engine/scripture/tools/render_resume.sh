#!/bin/bash
# Restart whatever render is unfinished after a container restart: OP11 first, then OP12 (queued by op12_chain.sh).
cd /home/user/claude/video-engine/scripture
conv() { for f in build/$1_frames/*.png; do [ -e "$f" ] && python3 -c "
from PIL import Image;import sys;p=sys.argv[1]
try: Image.open(p).convert('RGB').save(p.replace('_frames','_jpg')[:-4]+'.jpg',quality=94,subsampling=0)
except Exception as e: print('bad',p,e)" "$f"; rm -f "$f"; done; }
if ! grep -q RENDERDONE build/op11_render.log; then
  if ! pgrep -f "op09_render.py -- build/op11" >/dev/null; then
    conv op11; cat build/op11_render.log >> build/op11_render1.log
    nohup bash -c "OP09_DONEJPG=build/op11_jpg OP09_FAST=1 PYTHONPATH=build/pybpy python3 tools/blender/op09_render.py -- build/op11.timed.json build/op11_frames 75 16 > build/op11_render.log 2>&1; echo RENDERDONE >> build/op11_render.log" >/dev/null 2>&1 &
    sleep 2; pgrep -f "jpgwatch.py build/op11" >/dev/null || nohup python3 build/jpgwatch.py build/op11_frames build/op11_jpg build/op11_render.log > build/op11_jpg.log 2>&1 &
  fi
fi
if ! grep -q RENDERDONE build/op12_render.log; then
  if ! pgrep -f "op09_render.py -- build/op12.timed.json build/op12_frames" >/dev/null && ! pgrep -f op12_chain >/dev/null; then pkill -f "jpgwatch.py build/op12" 2>/dev/null; conv op12; nohup build/op12_chain.sh >/dev/null 2>&1 & fi
  sleep 1; if grep -q RENDERDONE build/op11_render.log && ! pgrep -f "jpgwatch.py build/op12" >/dev/null; then nohup python3 build/jpgwatch.py build/op12_frames build/op12_jpg build/op12_render.log > build/op12_jpg.log 2>&1 & fi
fi
sleep 2; pgrep -fa "op09_render.py --|jpgwatch|op12_chain" | cut -c1-90
