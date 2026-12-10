#!/bin/bash
# Composite sheets for owner approval: photo-vs-render comparison and Emad beside the original Agentoon.ai robot.
set -e
cd "$(dirname "$0")/../emad2"
UP=/root/.claude/uploads/58331f15-78b8-52a1-98a2-b82d589a758d
[ -f /tmp/s4/robot/robot60.png ] || { echo "robot still missing"; exit 1; }
# photo vs render (neutral studio portrait / smiling selfie)
ffmpeg -v error -y -i $UP/0c7c96c8-image.png -vf "crop=1300:1300:350:150,scale=540:540" /tmp/s4/c_photo1.png
ffmpeg -v error -y -i $UP/c65770bd-image.jpg -vf "crop=w=iw*0.7:h=iw*0.7:x=iw*0.2:y=ih*0.45-iw*0.35,scale=540:540" /tmp/s4/c_photo2.png
ffmpeg -v error -y -i p_front_neutral.png -vf "crop=1080:1080:0:190,scale=540:540" /tmp/s4/c_r1.png
ffmpeg -v error -y -i p_front_smile.png -vf "crop=810:810:0:140,scale=540:540" /tmp/s4/c_r2.png
ffmpeg -v error -y -i /tmp/s4/c_photo1.png -i /tmp/s4/c_r1.png -i /tmp/s4/c_photo2.png -i /tmp/s4/c_r2.png -filter_complex "[0][1][2][3]hstack=4" compare_photos_vs_render.png
# Emad beside the robot (robot scaled to 1.2 m next to a 1.73 m man; feet on the same floor line)
read FX FY < <(grep -h "full_stand PROJ feet" /tmp/s4/approval.log | awk '{print $4,$5}')
read HX HY < <(grep -h "full_stand PROJ head" /tmp/s4/approval.log | awk '{print $4,$5}')
HPX=$((FY-HY)); RH=$(( HPX*1200/1727 )); SC=$(awk "BEGIN{print $RH/735}")
RW=$(awk "BEGIN{printf \"%d\", 540*$SC}"); RX=$((FX+130-RW/2)); RY=$(awk "BEGIN{printf \"%d\", $FY+6-735*$SC}")
ffmpeg -v error -y -i p_full_stand.png -i /tmp/s4/robot/robot60.png -filter_complex "[1]scale=${RW}:-1[r];[0][r]overlay=${RX}:${RY}" p_with_robot.png
echo "robot overlay at $RX,$RY width $RW (feet $FY, man height ${HPX}px)"
