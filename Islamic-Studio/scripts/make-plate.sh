#!/usr/bin/env bash
# make-plate.sh <environment> : renders public/plates/<env>.mp4, a seamless 20 s loop for long dhikr counts.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/plates renders/_tmp
echo "{\"name\":\"$1\",\"period\":600}" > renders/_tmp/plate.json
node scripts/render.mjs plate --props renders/_tmp/plate.json --out "renders/_tmp/plate-$1.mp4"
ffmpeg -v error -y -i "renders/_tmp/plate-$1.mp4" -filter_complex \
  "[0]split=3[a][b][c];[a]trim=start_frame=600:end_frame=630,setpts=PTS-STARTPTS,fps=30[tail];[b]trim=start_frame=0:end_frame=30,setpts=PTS-STARTPTS,fps=30[head];[tail][head]xfade=transition=fade:duration=1:offset=0[x];[c]trim=start_frame=30:end_frame=600,setpts=PTS-STARTPTS,fps=30[rest];[x][rest]concat=n=2:v=1,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 17 -g 30 "public/plates/$1.mp4"
