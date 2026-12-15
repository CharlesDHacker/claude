#!/bin/bash
# start the OP12 full render as soon as the OP11 render is finished
cd /home/user/claude/video-engine/scripture
until grep -q RENDERDONE build/op11_render.log; do sleep 30; done
nohup python3 build/jpgwatch.py build/op12_frames build/op12_jpg build/op12_render.log > build/op12_jpg.log 2>&1 &
OP09_DONEJPG=build/op12_jpg OP09_FAST=1 PYTHONPATH=build/pybpy python3 tools/blender/op09_render.py -- build/op12.timed.json build/op12_frames 75 16 > build/op12_render.log 2>&1
echo RENDERDONE >> build/op12_render.log
