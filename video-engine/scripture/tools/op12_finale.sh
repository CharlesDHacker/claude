#!/bin/bash
# second worker on the last shot: renders the frames the first worker has not reached (the second half), then stops the first
# worker once every frame exists and marks the render done
cd /home/user/claude/video-engine/scripture
OP09_DONEJPG=build/op12_half OP09_FAST=1 PYTHONPATH=build/pybpy python3 tools/blender/op09_render.py -- build/op12.timed.json build/op12_frames 75 16 19-19 > build/op12_render_c.log 2>&1
until [ $(ls build/op12_jpg | wc -l) -ge 1396 ]; do sleep 20; done
sleep 10; pkill -f "op09_render.py -- build/op12.timed.json build/op12_frames 75 16 11-19"; sleep 5
grep -q RENDERDONE build/op12_render.log || echo RENDERDONE >> build/op12_render.log
