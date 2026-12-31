# عيادة دبي التمريضية: Android app

- `www/` pages of the app, `content.json` what the clinic can change (services, offers, phone, address).
- Installed apps read `app/content.json` from the default branch (and the working branch) and use the copy with the highest `rev`.
- The owner edits in the app: five taps on the logo in the top bar. Publishing uses the owner's own fine-grained GitHub token, kept only on that phone.
- Chat (`www/chat.js`) runs on the clinic's own Firebase project; `firebase-rules.json` lets a customer read only their own chat and the owner's email read all. It is off until `chatKey` and `chatDb` are published.
- Client files stay on the owner's phone behind the phone lock and are never published.
- `sh build.sh` builds the signed APK. The signing key and the clinic photo `www/clinic.jpg` are not in the repository.

- Public PDFs are stored in `files/`; PDFs of clients stay in the phone. `www/lib` is Mozilla pdf.js 3.11 (Apache 2.0).
- Installed apps (1.2 and later) also fetch new pages by themselves: `sh publish.sh`, commit, push. A version that fails to draw twice is dropped.
- iPhone / browser version: `web/` + `www/` are built into `../docs` by `publish.sh` and served by GitHub Pages (Settings > Pages > this branch, `/docs`). It is for customers only; the owner's panel stays in the Android app.
- The address given to customers is https://dubai-nursing-clinic.github.io. After `publish.sh`, `sh web/site.sh` copies `docs/` to that site's own repository.
