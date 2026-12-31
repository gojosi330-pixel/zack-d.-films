#!/bin/sh
# apt-get install aapt apksigner zipalign dalvik-exchange ; SDK=<android-all-14-robolectric-10818077.jar from Maven Central (org.robolectric:android-all)> ; signing key: KEY=<file.p12> PASS=<password>
set -e; cd "$(dirname "$0")"; J="$SDK"; rm -rf out/b; mkdir -p out/b/c out/b/r out/b/assets; { printf 'window.CONTENT='; cat content.json; printf ';window.RULES='; cat firebase-rules.json; printf ';window.WEBV=%s;' "$(cat version)"; } > www/content.js; cp version www/version.txt; cp -r www out/b/assets/
aapt package -f -m -J out/b/r -M AndroidManifest.xml -S res -I "$J"
javac -nowarn --release 8 -cp "$J" -d out/b/c $(find java out/b/r -name '*.java') 2>&1 | grep -v -i "warning\|Picked\|^Note" || true
aapt package -f -M AndroidManifest.xml -S res -A out/b/assets -I "$J" -F out/b/u.apk
dalvik-exchange --dex --min-sdk-version=24 --output=out/b/classes.dex out/b/c; (cd out/b; aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 out/b/u.apk out/b/a.apk
apksigner sign --ks "$KEY" --ks-type PKCS12 --ks-pass "pass:$PASS" --min-sdk-version 24 --out out/dubai-clinic.apk out/b/a.apk
apksigner verify -v out/dubai-clinic.apk 2>/dev/null | head -5; ls -la out/*.apk
