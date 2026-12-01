#!/bin/bash
# Uso: ./render_all.sh key1 key2 ...  → renders/webp/<key>.webp (1660×300, 20 fps, loop)
cd "$(dirname "$0")"; mkdir -p renders/mp4 renders/webp
for k in "$@"; do
  s=$(date +%s)
  npx --yes hyperframes@0.8.140 render --variables "{\"tema\":\"$k\"}" -o renders/mp4/$k.mp4 --quality delivery --quiet >renders/mp4/$k.log 2>&1 || { echo "$k RENDER_FAIL"; continue; }
  ffmpeg -v error -y -i renders/mp4/$k.mp4 -vf fps=20 -c:v libwebp_anim -lossless 0 -quality 70 -compression_level 4 -loop 0 renders/webp/$k.webp || { echo "$k WEBP_FAIL"; continue; }
  echo "$k ok $(( $(date +%s) - s ))s $(du -k renders/webp/$k.webp | cut -f1)KB"
done
