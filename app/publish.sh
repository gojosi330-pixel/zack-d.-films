#!/bin/sh
# Sends the current pages to every installed app: sh publish.sh, then commit and push. No APK needed.
# Fonts, pdf.js and the clinic photo come from the installed APK. Changes to java/ need a new APK.
set -e; cd "$(dirname "$0")"; V=$(($(cat version) + 1)); echo $V > version; # every script index.html loads goes into the update: one left out would be missing in the installed apps
JS=$(grep -o '<script src="[^"/]*\.js"' www/index.html | cut -d'"' -f2); for f in $JS; do test "$f" = content.js || node --check "www/$f"; done
# WEBV is the counter the updater compares; WEBN is the name people see (51 = 1.1.6)
{ printf 'window.CONTENT='; cat content.json; printf ';window.RULES='; cat firebase-rules.json; printf ';window.WEBV=%s;window.WEBN="1.1.%s";' $V $((V - 45)); } > www/content.js; echo $V > www/version.txt
rm -rf updates; mkdir updates; (cd www; python3 -m zipfile -c ../updates/$V.zip index.html app.css $JS version.txt logo.svg)
# apk = the app version behind the download link: older apps offer to install it
A=$(aapt dump badging web/app/Dubai-Nursing-Clinic.apk | sed -n "s/^package:.*versionCode='\([0-9]*\)'.*/\1/p"); test -n "$A"
printf '{"v":%s,"shell":1,"sha256":"%s","apk":%s}\n' $V "$(sha256sum updates/$V.zip | cut -d' ' -f1)" $A > update.json; cat update.json
python3 web/build.py
