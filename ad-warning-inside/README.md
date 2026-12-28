# The warning inside — 60 s vertical ad (animated)
1. `python3 fix/upscale.py explain:1.18:140 welcome:1:62 glucose:1.45:64 shake:1:62 walk:1:62 bp:1.3:62` (clips in `clips/`, model `fix/a.onnx` = realesr-general-x4v3)
2. `python3 fix/meter.py <c2 frames from 6.08 s> fr/g2` — meter reading
3. `python3 captions.py && (cd ../ad-dubai-clinic && node warning.cjs all 0 1)` — clinic badge, captions, end card
4. `python3 cut.py 0 1439` — picture edit; `python3 audio.py` — sound mix; then encode with `build.sh`
