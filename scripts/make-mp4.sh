#!/usr/bin/env bash
# Optional H.264 fallback for Safari (needs ffmpeg with libx264).
# After running, add an mp4 <source> after the webm one in src/components/LoopVideo.jsx.
set -euo pipefail
for layout in desktop mobile; do
  ffmpeg -y -i "public/assets/$layout/loop.webm" -c:v libx264 -pix_fmt yuv420p -crf 20 -preset slow -movflags +faststart -an "public/assets/$layout/loop.mp4"
done
