#!/bin/bash
# Style 4 · Emad v2: render the full approval set (stills at neutral studio lighting, then the 10 s speaking/facial test).
cd "$(dirname "$0")/.." || exit 1
PY=/tmp/bpyenv/bin/python
$PY blender/mh_look.py -- emad2 hair=1 views=none samples=16 || exit 1
rm -rf emad2/anim
$PY blender/mh_pose.py -- emad2 still=front_neutral samples=96 res=2 2>&1 | grep -E "Error|Trace"
for st in front_smile tq_neutral tq_neutral_r tq_smile tq_smile_r side; do $PY blender/mh_pose.py -- emad2 still=$st samples=64 res=1.5 2>&1 | grep -E "Error|Trace"; done
for st in full_stand full_present; do $PY blender/mh_pose.py -- emad2 still=$st samples=64 res=1.5 2>&1 | grep -E "PROJ|Error|Trace" | sed "s/^/$st /"; done
echo STILLS_DONE
$PY blender/mh_pose.py -- emad2 anim=120 samples=24 2>&1 | grep -E "Error|Trace"
echo ANIM_DONE
