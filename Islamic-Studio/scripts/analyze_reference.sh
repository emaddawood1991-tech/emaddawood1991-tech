#!/usr/bin/env bash
# Usage: analyze_reference.sh <video-file-or-URL> <name>  -> references/<name>/
set -euo pipefail
cd "$(dirname "$0")/.."
in=$1; out=references/$2; mkdir -p "$out/frames"
if [[ $in == http* ]]; then
  command -v yt-dlp >/dev/null || { echo "Cannot fetch URLs here (yt-dlp missing). Send the video file instead."; exit 2; }
  yt-dlp -q -o "$out/source.%(ext)s" "$in" || { echo "Link not accessible. Do not describe it; ask for the video file."; exit 2; }
  in=$(ls "$out"/source.* | head -1)
fi
ffprobe -v error -show_format -show_streams -of json "$in" > "$out/info.json"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
# scene changes and motion timeline
ffmpeg -i "$in" -vf "select='gt(scene,0.2)',showinfo" -an -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$out/scene-changes.txt" || true
ffmpeg -v error -y -i "$in" -vf "fps=1,scale=360:-2" "$out/frames/sec-%04d.jpg"
ffmpeg -v error -y -i "$in" -vf "fps=16/$dur,scale=270:-2,tile=4x4" -frames:v 1 "$out/contact-sheet.jpg"
ffmpeg -v error -y -i "$in" -vf "fps=1,scale=160:-2,palettegen=max_colors=8:reserve_transparent=0" -frames:v 1 "$out/palette.png"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$in" | grep -q .; then
  ffmpeg -v error -y -i "$in" -vn -ac 1 -ar 16000 "$out/audio.wav"
  ffmpeg -i "$in" -af silencedetect=n=-35dB:d=0.4,ebur128=framelog=verbose -vn -f null - 2>&1 | grep -E 'silence_(start|end)|I:|LRA:' > "$out/audio-notes.txt" || true
fi
{ echo "# Reference: $2"; echo; echo "Duration: ${dur}s"; echo; echo "| Time (s) | What happens | Camera | Text / animation | Audio |"; echo "|---|---|---|---|---|"; echo "| 0 | | | | |"; while read -r t; do echo "| $t | | | | |"; done < "$out/scene-changes.txt"; echo; echo "## Technique to rebuild in Al Andalus identity"; } > "$out/breakdown.md"
echo "Wrote $out/ (view contact-sheet.jpg and frames, then fill breakdown.md)"
