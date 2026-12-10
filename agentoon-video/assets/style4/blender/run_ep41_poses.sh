#!/bin/bash
cd /home/user/emaddawood1991-tech/agentoon-video/assets/style4
for n in e_idle e_talk e_point e_smile e_listen e_talk2; do
  /tmp/bpyenv/bin/python blender/mh_pose.py -- emad2 still=$n samples=28 res=2 2>&1 | grep -E "PROJ|Error|Traceback" 
  echo "DONE $n"
done
echo POSES_DONE
