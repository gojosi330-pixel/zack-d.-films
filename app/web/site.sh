#!/bin/sh
# Copies ../docs to the clinic's own address, https://dubai-nursing-clinic.github.io, and publishes it (that site is served from main).
# Needs a clone of dubai-nursing-clinic/dubai-nursing-clinic.github.io beside this repository. Run after publish.sh.
set -e; cd "$(dirname "$0")/../../docs"; W=${SITE:-../../dubai-nursing-clinic.github.io}; test -d "$W/.git"; git -C "$W" pull -q --ff-only
rm -rf "$W/fonts" "$W/lib" "$W/app/updates"; cp -r . "$W/"; git -C "$W" add -A
git -C "$W" diff --cached --quiet && { echo "site: nothing new"; exit 0; }
git -C "$W" commit -q -m "Clinic app, version $(cat version.txt)" ${TRAILER:+-m "$TRAILER"}; git -C "$W" push -q origin HEAD:main; echo "site: version $(cat version.txt) published"
