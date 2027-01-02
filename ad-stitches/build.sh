#!/bin/sh
# frames: cd ../ad-dubai-clinic && AD=stitches node case.cjs all <worker> <workers>   |   sound: python3 audio.py
set -e
N=$(ffmpeg -hide_banner -i out/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$N" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
A="loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg -i out/mix.wav -af "$A" -ar 48000 -c:v libx264 -preset fast -crf 18 -maxrate 7000k -bufsize 14M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -t 60 out/stitches-case.mp4 &
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg -i out/mix.wav -af "$A" -ar 48000 -vf scale=720:-2 -c:v libx264 -preset fast -crf 23 -maxrate 1900k -bufsize 3800k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -t 60 out/stitches-case-whatsapp.mp4 &
wait; ls -la out
