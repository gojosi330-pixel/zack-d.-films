#!/usr/bin/env bash
# Builds the finished video: 3D frames, sound effects, narration, final mix.
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
ffmpeg -v error -y -i voice.mp3 vo.wav
python3 audio.py
pids=()
for i in 0 1 2 3; do node render.cjs all $i 4 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
mkdir -p ../out
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg -i sfx.wav -i vo.wav -filter_complex "[2:a]aresample=48000,aformat=channel_layouts=mono,loudnorm=I=-15:TP=-2,aresample=48000,apad=whole_dur=51.5,asplit[v][k];[1:a]volume=0.9[m];[m][k]sidechaincompress=threshold=0.04:ratio=5:attack=20:release=300[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.85:level=0,aformat=channel_layouts=stereo[a]" -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -t 51.5 -metadata artist="Murtadha Hussein" -metadata copyright="© 2026 Murtadha Hussein. All rights reserved." -movflags +faststart ../out/cannula.mp4
echo "Saved out/cannula.mp4"
