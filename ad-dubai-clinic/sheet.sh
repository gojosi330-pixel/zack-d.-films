#!/usr/bin/env bash
# Preview moments: bash sheet.sh 1 7 15 ...   Result: test/sheet.jpg
cd "$(dirname "$0")"; pids=(); n=0; A=("" "" ""); for t in "$@"; do A[$((n%3))]+=" $t"; n=$((n+1)); done
for w in 0 1 2; do [ -n "${A[$w]}" ] && { node render.cjs test ${A[$w]} & pids+=($!); }; done; for p in "${pids[@]}"; do wait $p; done
f=(); for t in "$@"; do f+=(-i test/$t.jpg); done
c=$(( n<5?n:5 )); l=""; for((i=0;i<n;i++)); do l+="[$i:v]scale=400:-1[v$i];"; done; lay=""; for((i=0;i<n;i++)); do l+="[v$i]"; lay+="$((i%c*400))_$((i/c*711))|"; done
ffmpeg -v error -y "${f[@]}" -filter_complex "${l}xstack=inputs=$n:layout=${lay%|}:fill=black" -frames:v 1 test/sheet.jpg
