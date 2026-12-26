#!/usr/bin/env bash
# Full build: frames, mix, final video -> ../out/dubai-clinic-ad.mp4
# Needs Node, Python 3 with numpy, ffmpeg and Playwright. Interrupted renders resume; delete fr/ after changing a scene.
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
pids=(); for i in 0 1 2 3; do node render.cjs all $i 4 & pids+=($!); done; for p in "${pids[@]}"; do wait "$p"; done
python3 audio.py; mkdir -p ../out
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg -i mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:a aac -b:a 256k -t 70.5 -movflags +faststart ../out/dubai-clinic-ad.mp4
echo "Saved out/dubai-clinic-ad.mp4"
