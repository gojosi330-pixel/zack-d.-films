node render.cjs test "$@"; cd test; n=$#; h=$(((n+1)/2)); i=0; in=""; f=""; r1=""; r2=""
for t in "$@"; do in="$in -i $t.jpg"; f="$f[$i]scale=380:-1[a$i];"; [ $i -lt $h ] && r1="$r1[a$i]" || r2="$r2[a$i]"; i=$((i+1)); done
ffmpeg -v error -y $in -filter_complex "$f${r1}hstack=$h[x];${r2}hstack=$h[y];[x][y]vstack" sheet.png
