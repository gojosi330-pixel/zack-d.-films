# عيادة دبي التمريضية: Android app

- `www/` pages of the app, `content.json` what the clinic can change (services, offers, phone, address).
- Installed apps read `app/content.json` from the default branch (and the working branch) and use the copy with the highest `rev`.
- The owner edits in the app: five taps on the logo in the top bar. Publishing uses the owner's own fine-grained GitHub token, kept only on that phone.
- `sh build.sh` builds the signed APK. The signing key and the clinic photo `www/clinic.jpg` are not in the repository.
