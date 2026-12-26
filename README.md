# zack-d.-films

Short vertical 3D nursing-education videos in Arabic, for @nurs_osis96.

© 2026 Murtadha Hussein. All rights reserved.

| Folder | Video |
| --- | --- |
| `video1-cannula` | Does the needle stay in your vein after a cannula? (older teal theme) |
| `video2-shock` | Does a shock restart a stopped heart? (green theme) |
| `ad-dubai-clinic` | Glass motion-graphics ad for Dubai Nursing Clinic (70 s). `./ad-dubai-clinic/build.sh` gives `out/dubai-clinic-ad.mp4`. Its photos (`img/`) hold patients, so they are not in the repository |

## Build a video

Needs Node 20+, Python 3, ffmpeg, and Playwright with Chromium (`npm i -g playwright && npx playwright install chromium`).

```sh
pip install -r requirements.txt
./video2-shock/build.sh      # result: out/shock.mp4
```

A full build renders about 1,500 frames, roughly 10 minutes on 4 cores.

To preview a few moments, run `npm install` in the video's folder, then
`bash sheet.sh 3 10 25 40` (seconds, an even number of them, four or more). The result is `test/sheet.png`.
Video 2 needs its models first: `for m in heart brain body hands; do python3 mesh.py $m; done`

## Files in each video folder

- `scene.js`, `index.html`: the 3D scenes, captions, timing and branding
- `mesh.py`, `lib.js`: generate and load the organ models (video 2)
- `audio.py`: original music and sound effects
- `voice.mp3`, `hook.mp3`: Arabic narration
- `render.cjs`, `build.sh`: frame renderer and full build

## Identity for new videos

- On screen: "Murtadha Hussein" / "NURSE". Ending: "تابعنا على @nurs_osis96" and the English copyright line. No medical-consultation disclaimer line.
- 1080x1920, 30 fps, green theme: dark green background, accent `#3ddc68`, keywords `#ffe14a`, alerts `#ff4d5e`, Cairo Black font, ECG progress line at the top.
- Voice: Higgsfield preset "Holden" (`3c9d6053-6334-592c-8997-4e325286af3f`), model `text2speech_v2`, variant `elevenlabs`. Keep the narration at its original speed and time the scenes to it.
- In video 2 the first sentence (`hook.mp3`) is a different ElevenLabs voice, also called Holden, used to fix the word "تُشغّل".
