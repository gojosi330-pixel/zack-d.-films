#!/bin/sh
# Needs: gradle 8, ANDROID_HOME with platforms;android-34 and build-tools;34.0.0 ; signing key: KEY=<file.p12> PASS=<password> (key name "app")
set -e; cd "$(dirname "$0")"; rm -rf out/b; mkdir -p out/b/assets; { printf 'window.CONTENT='; cat content.json; printf ';window.RULES='; cat firebase-rules.json; printf ';window.WEBV=%s;window.WEBN="1.1.%s";' "$(cat version)" $(($(cat version) - 47)); } > www/content.js; cp version www/version.txt; cp -r www out/b/assets/
ALIAS="${ALIAS:-app}" gradle --no-daemon -q assembleRelease
cp out/gradle/outputs/apk/release/*-release.apk out/dubai-clinic.apk
apksigner verify -v out/dubai-clinic.apk 2>/dev/null | head -5; ls -la out/*.apk
