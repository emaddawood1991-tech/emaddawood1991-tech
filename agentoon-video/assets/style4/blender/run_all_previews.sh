#!/bin/bash
# Build and render every Style 4 · Emad v2 approval preview (stills first, then the 10 s speaking/gesture animation).
cd "$(dirname "$0")/.." || exit 1
PY=/tmp/bpyenv/bin/python
$PY blender/mh_base.py -- emad2 && $PY blender/mh_look.py -- emad2 hair=1 views=none samples=24 || exit 1
for st in front_neutral front_smile tq_smile tq_neutral side full_stand full_present full_alpha bg; do
  $PY blender/mh_pose.py -- emad2 still=$st samples=48 2>&1 | grep -E "PROJ|Error|Trace" | sed "s/^/$st /"
done
echo STILLS_DONE
$PY blender/mh_pose.py -- emad2 anim=120 samples=20 2>&1 | grep -E "Error|Trace"
echo ANIM_DONE
