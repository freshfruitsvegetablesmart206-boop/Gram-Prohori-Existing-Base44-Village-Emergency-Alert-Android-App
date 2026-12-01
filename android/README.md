# Gram Prohori (গ্রাম প্রহরী) — Android Project

Native Kotlin + Jetpack Compose + Firebase Auth / Firestore / FCM Android application.

See `../docs/FIREBASE_AND_APK_SETUP.md` for:
- Configuring `google-services.json` securely via GitHub Secret `GOOGLE_SERVICES_JSON_BASE64`
- Building a signed release APK on GitHub Actions (`.github/workflows/android-apk.yml`)
- Deploying the FCM Cloud Function (`../firebase/functions/`)
- Testing lock-screen & closed-app push notifications on two physical Android phones
