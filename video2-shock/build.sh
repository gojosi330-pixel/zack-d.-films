#!/usr/bin/env bash
# Builds the finished video: models, 3D frames, sound effects, narration, final mix.
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
for m in heart brain body hands; do [ -f $m.bin ] || python3 mesh.py $m; done
# First sentence from hook.mp3, the rest from voice.mp3, the closing line from video 1.
ffmpeg -v error -y -i hook.mp3 -i voice.mp3 -ss 47.75 -i ../video1-cannula/voice.mp3 -filter_complex "[0:a]volume=-1.5dB,aresample=48000,aformat=channel_layouts=mono,atrim=0:4.6[h];[1:a]aresample=48000,aformat=channel_layouts=mono,volume=0:enable='lt(t,4.62)'[a];[2:a]aresample=48000,aformat=channel_layouts=mono,adelay=46500[b];[h][a][b]amix=inputs=3:normalize=0,apad=whole_dur=51[o]" -map "[o]" -t 51 vo.wav
python3 audio.py
pids=()
for i in 0 1 2 3; do node render.cjs all $i 4 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
mkdir -p ../out
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg -i sfx.wav -i vo.wav -filter_complex "[2:a]loudnorm=I=-15:TP=-2,aresample=48000,apad=whole_dur=51,asplit[v][k];[1:a]volume=0.9[m];[m][k]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=250[d];[v][d]amix=inputs=2:normalize=0,alimiter=limit=0.85:level=0,aformat=channel_layouts=stereo[a]" -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -t 51 -metadata title="Does a shock restart a stopped heart?" -metadata artist="Murtadha Hussein" -metadata copyright="© 2026 Murtadha Hussein. All rights reserved." -movflags +faststart ../out/shock.mp4
echo "Saved out/shock.mp4"
