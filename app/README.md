# عيادة دبي التمريضية: Android app

- `www/` pages of the app, `content.json` what the clinic can change (services, offers, phone, address).
- Installed apps read `app/content.json` from the default branch (and the working branch) and use the copy with the highest `rev`.
- The owner edits in the app: five taps on the logo in the top bar. Publishing uses the owner's own fine-grained GitHub token, kept only on that phone.
- Chat (`www/chat.js`) runs on the clinic's own Firebase project; `firebase-rules.json` lets a customer read only their own chat and the owner's email read all. It is off until `chatKey` and `chatDb` are published.
- Client files stay on the owner's phone behind the phone lock and are never published.
- `sh build.sh` builds the signed APK with Gradle. The signing key and the clinic photo `www/clinic.jpg` are not in the repository.
- Push: a customer's phone puts its address in `index/<uid>/push`; the app of the owner or admin who answers sends through Firebase Cloud Messaging with the send-only key in `pushkey` (loaded by the owner in the app, never in this repository).

- Public PDFs are stored in `files/`; PDFs of clients are kept in the phone and, once the current `firebase-rules.json` is published, in the clinic's database (`files`, `pdfs`), readable by the founder and admins only. App content edited in the app then goes to `content` / `pubdocs` there; the newer of that and `content.json` is shown. `www/lib` is Mozilla pdf.js 3.11 (Apache 2.0).
- Installed apps (1.2 and later) also fetch new pages by themselves: `sh publish.sh`, commit, push. A version that fails to draw twice is dropped.
- A customer's profile and readings are kept with their account (`www/sync.js`, database node `mine`, readable by that account only) and merged when they sign in again. It needs the current `firebase-rules.json` published; until then they stay on the phone and the page says so.
- Daily accounts (`www/fin.js`, database node `fin`, one record per day): income, salaries, expenses and notes in Iraqi dinars, for the founder and the admins only; what is left is always calculated. The founder's panel shows the rules button again whenever the published rules lack `fin`.
- Photos and case films on the home page: `www/ads.js`, files in `web/ad` (served at `/app/ad/` of the site, for the app too; not part of the update).
- Staff (`www/emp.js`): attendance and income per person by day, month and year, for the founder and the admins only. Stored in the existing `files` node as `emplist` and `empYYYYMM`, so it needs no new rules. The names are typed in the app, never in this public repository.
- Push on the website and the iPhone (`web/push.js`, `web/sw.js`): the browser's push address is registered with FCM and its token kept as `pushw` in `index`; offered after the founder has loaded the key.
- Notifications (`www/ntf.js`): the bell in the header with the number of unseen conversations, its page, the strip that slides in while the app or the site is open, and the emojis on chat messages. A reaction is an ordinary message: the emoji followed by the key of its message in zero-width signs (`rkey`/`rread` in `chat.js`), so no new rules are needed.
- Visitors (`www/vis.js`): everybody who signed in, with name, number and last visit, for the founder and the admins only. It reads the existing `index` node, so no new rules are needed: `t` there is the customer's last visit (sent by `role()` in `chat.js`, at most every 10 minutes), and `last` marks the rows that are conversations.
- iPhone / browser version: `web/` + `www/` are built into `../docs` by `publish.sh` and served by GitHub Pages (Settings > Pages > this branch, `/docs`). The panel works there too; whoever signed in stays signed in until they sign out, and a cookie carries the sign-in to the home-screen app (`web/web.js`).js`).
- The address given to customers is https://dubai-nursing-clinic.github.io. After `publish.sh`, `sh web/site.sh` copies `docs/` to that site's own repository.

## Accounts, admins and notifications (app 1.3)

- When the chat is connected, a customer signs up once with name, mobile number and password (`GATE` in `www/chat.js`). The number is not checked by SMS. Forgotten password: delete the account in Firebase (Authentication, Users) and the customer signs up again.
- The founder signs in with the Firebase email ("دخول صاحب العيادة") and gets the control panel. "الأدمنية" adds an admin by mobile number. An admin sees only the customers' messages and can answer them. The database rules enforce this: publish `firebase-rules.json` with the founder's email in place of `OWNER_EMAIL`.
- Notifications are in the Android app only: founder and admins have a live connection (`WatchService`), customers a check every 15 minutes (`CheckJob`). Message text is not shown in a notification.

## Download page

https://dubai-nursing-clinic.github.io/download (the address to give out) and /app/ come from `web/app/`. After building a new APK, copy it to `web/app/Dubai-Nursing-Clinic.apk` and run `python3 web/build.py`.
Installed apps older than that APK offer it: `publish.sh` writes its versionCode to `update.json` as `apk`. Publish the site first, then push the branch. From 1.4 on the app downloads and installs it itself (`Installer.java`).
From 1.7 on the app looks for new pages at https://dubai-nursing-clinic.github.io/app/update.json first (live within a minute of `site.sh`), then in the repository (up to 5 minutes behind).
- A photo or PDF added on the new-client page is read on the phone (`www/scan.js`, tesseract.js 7 with Arabic and English) and fills the form. The reader's files are only in the site repository, in `ocr/`; `site.sh` leaves them alone.
