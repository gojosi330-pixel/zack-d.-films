#!/bin/sh
# Sends the current pages to every installed app: sh publish.sh, then commit and push. No APK needed.
# Fonts, pdf.js and the clinic photo come from the installed APK. Changes to java/ need a new APK.
set -e; cd "$(dirname "$0")"; V=$(($(cat version) + 1)); echo $V > version; for f in app chat pdf; do node --check www/$f.js; done
{ printf 'window.CONTENT='; cat content.json; printf ';window.RULES='; cat firebase-rules.json; printf ';window.WEBV=%s;' $V; } > www/content.js; echo $V > www/version.txt
rm -rf updates; mkdir updates; (cd www; python3 -m zipfile -c ../updates/$V.zip index.html app.css app.js chat.js pdf.js content.js version.txt logo.svg)
printf '{"v":%s,"shell":1,"sha256":"%s"}\n' $V "$(sha256sum updates/$V.zip | cut -d' ' -f1)" > update.json; cat update.json
python3 web/build.py
