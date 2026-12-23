#!/bin/bash
# OP12 pass 3 (night roof, 2D dragon, faces, facing, shorts legs + sash card, hose arms, stamina wring): two renders side by side into one frame folder
cd /home/user/claude/video-engine/scripture
mkdir -p build/op12_frames; : > build/op12_render.log
nohup python3 build/jpgwatch.py build/op12_frames build/op12_jpg build/op12_render.log > build/op12_jpg.log 2>&1 &
R() { OP09_DONEJPG=build/op12_jpg OP09_FAST=1 PYTHONPATH=build/pybpy python3 tools/blender/op09_render.py -- build/op12.timed.json build/op12_frames 75 16 $1 > build/op12_render_$2.log 2>&1; }
R 0-10 a & R 11-19 b & wait
echo RENDERDONE >> build/op12_render.log
