# Gram Prohori (গ্রাম প্রহরী) — Firebase, GitHub Actions APK Build & Real-Device Test Guide

## 1. Securely Configure `google-services.json` (Never Commit Secrets to Git)
1. Open the [Firebase Console](https://console.firebase.google.com/) and select project **`gen-lang-client-0432524673`**.
2. Click **Add app → Android**:
   - **Android package name**: `com.gramprohori.app`
   - **App nickname**: `Gram Prohori Android`
   - **Debug / Release SHA-1**: Paste the SHA-1 fingerprint from your release keystore (Step 2 below). *Google Sign-In will fail with error `10` (`DEVELOPER_ERROR`) if the APK signing SHA-1 is not registered in Firebase Console.*
3. Download `google-services.json`. Do **not** commit it to your repository (`.gitignore` already excludes `android/app/google-services.json`).
4. Base64-encode it locally:
   - **macOS / Linux**: `base64 -w 0 google-services.json` (or `base64 -i google-services.json | tr -d '\n'`)
   - **Windows PowerShell**: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("google-services.json"))`
5. In your GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret** and add:
   - Name: `GOOGLE_SERVICES_JSON_BASE64`
   - Value: *(the base64 string)*

---

## 1b. Enable Authentication Providers & Super Admin Account in Firebase Console
1. In [Firebase Console](https://console.firebase.google.com/) for **`gen-lang-client-0432524673`**, open **Authentication → Sign-in method**.
2. Keep **Google** enabled and enable **Email/Password** (so the Super Admin and members can also sign in with email and password configured directly in Firebase Auth — never stored in code).
3. Under **Authentication → Users**, ensure the Super Admin account **`freshfruitsvegetablesmart206@gmail.com`** exists with a verified email (either via Google Sign-In or email verification).

---

## 2. Create a Permanent Release Keystore & Add GitHub Signing Secrets
1. Generate a permanent release keystore once on your computer (keep a secure backup of this `.keystore` file and passwords):
   ```bash
   keytool -genkeypair -v -keystore gram-prohori-release.keystore \
     -alias gramprohori -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Print its SHA-1 and SHA-256 fingerprints and add **both** in Firebase Console → Project Settings → Your Android App:
   ```bash
   keytool -list -v -keystore gram-prohori-release.keystore -alias gramprohori
   ```
3. Base64-encode `gram-prohori-release.keystore` and add these 4 GitHub Actions secrets:
   - `ANDROID_KEYSTORE_BASE64` = *(base64 of `gram-prohori-release.keystore`)*
   - `ANDROID_KEYSTORE_PASSWORD` = *(keystore password)*
   - `ANDROID_KEY_ALIAS` = `gramprohori`
   - `ANDROID_KEY_PASSWORD` = *(key password)*

---

## 3. Build the Signed Release APK & Publish Future Updates
1. Push this repository to GitHub (the workflow runs free on GitHub's `ubuntu-latest` runner).
2. Open the **Actions** tab → **Build Gram Prohori Release APK** → click **Run workflow**.
3. When the job succeeds, scroll down to **Artifacts** and download **`gram-prohori-debug-apk`** (for quick test installs) or **`gram-prohori-release-apk`** (`app-release.apk`).
4. **Releasing Future Updates Cleanly**:
   - Keep the exact same permanent `ANDROID_KEYSTORE_*` secrets configured in GitHub Actions so newer APKs install seamlessly over older versions on members' phones.
   - Increment `versionCode` in `android/app/build.gradle.kts` (or pass `version_code` in **Run workflow**), then push a version tag such as `git tag v1.2.0 && git push origin v1.2.0` — GitHub Actions automatically compiles the signed APK and attaches it to a GitHub Release.

---

## 4. Deploy Cloud Functions (FCM Push, Super Admin Claims & AI Assistant)
Before running `firebase deploy`, note:
- **Cost Explanation**: Firebase Cloud Messaging (FCM) push delivery itself is **100% free**. However, deploying **Cloud Functions (2nd gen)** (`firebase/functions/index.ts`) requires upgrading the Firebase project (`gen-lang-client-0432524673`) from the Spark plan to the **Blaze (pay-as-you-go)** plan because Google Cloud Functions v2 provisions Cloud Run and Artifact Registry containers behind the scenes. Under the Blaze free-tier quota, the first **2,000,000 function invocations per month** are free (a typical village community uses only a few dozen to a few hundred invocations per month).
- **AI Assistant Secret (`GEMINI_API_KEY`)**: The `gramProhoriAiAssistant` Cloud Function requires setting your Gemini API key securely in Firebase Functions Secrets (never stored in the Android APK or GitHub):
  ```bash
  firebase functions:secrets:set GEMINI_API_KEY
  ```

Deploy from your local terminal after authenticating with `firebase login`:
```bash
cd firebase/functions
npm install
npm run build
cd ..
firebase use gen-lang-client-0432524673
firebase deploy --only functions
```

---

## 5. Step-by-Step Real-Device Testing on Two Android Phones
Use **Phone A** (Super Admin) and **Phone B** (Regular Member), ideally on different mobile networks or Wi-Fi:

1. **Install APK on Both Phones**:
   - Transfer `app-release.apk` to Phone A and Phone B, allow "Install unknown apps" when prompted, and install.
2. **Sign In & Register Two Separate Accounts**:
   - On **Phone A**, sign in with the verified Super Admin account (`freshfruitsvegetablesmart206@gmail.com`) and complete registration (Name, Village, Ward, Phone).
   - On **Phone B**, sign in with a **different** verified account (ordinary member) and complete registration. Confirm Phone B enters **Awaiting Super Admin Approval** (`pending`) and cannot send alerts or see Admin controls.
3. **Approve / Reject / Suspend & Verify Super Admin Isolation**:
   - On **Phone A** (Super Admin → Admin tab), verify Phone B's private phone number is visible only to Phone A, and test **Approve / অনুমোদন** (and verify **Reject / প্রত্যাখ্যান**, **Suspend / স্থগিত**, **Activate / সক্রিয়**, and **Delete**).
   - Confirm **Phone B** automatically unlocks Home, Member, Alert History, and More tabs — with **no Admin tab**, **no delete-alert button**, and **no other member's phone number**.
4. **Verify Notification, Lock-Screen & Battery Readiness on Phone B**:
   - Grant **Location** and **Notifications** permissions when prompted.
   - Check the **More / আরও** tab → **Push Alarm & Battery Readiness** card (or yellow/red banners on Home) and ensure:
     - **Notification Permission** = `OK`
     - **Battery Unrestricted Mode** = `OK` (tap **Configure** to set Battery to Unrestricted — critical on Xiaomi/Redmi, Realme, Oppo, Vivo)
     - **Lock-Screen Full Alarm** = `OK` (Android 14+)
5. **Test Closed-App + Locked-Screen Emergency Alert**:
   - On **Phone B**, swipe Gram Prohori completely out of Recent Apps (**app closed**) and press the power button (**screen locked**).
   - Wait 15 seconds, then on **Phone A** tap one of the three emergency buttons (e.g., **আগুন / Fire** or **চোর / ডাকাত**) and confirm.
   - **Expected Result on Phone B**: Phone B's screen turns on over the lock screen, plays the alarm ringtone + vibrates, and displays `LockScreenAlertActivity` showing the emergency type, village/ward, reporter name, and GPS coordinates with an **Open Location on Map** button. Repeat in reverse (Phone B sends alert -> Phone A receives alarm).
6. **Test Gram Prohori AI Assistant & Issue Reporting**:
   - Open **More / আরও → Gram Prohori AI Assistant** on both Phone A and Phone B.
   - Verify Phone B receives helpful Bengali/English troubleshooting answers and can submit a Technical Issue Report, while Phone B **cannot** bypass Admin permissions or read other members' phone numbers.
   - Verify Phone A sees Phone B's submitted Technical Issue Report in the **Admin** tab and can mark it Resolved with a note.
7. **Test Dynamic Emergency Contacts Live Sync**:
   - On **Phone A** (Super Admin → Admin tab → **Dynamic Emergency Contacts Manager**), click **Load Verified Nawabganj Defaults**, edit a phone number (e.g., Police Station or Hospital), and add a new contact.
   - Without updating or restarting the APK on **Phone B**, open Home / **More (আরও)** on **Phone B** and verify the updated number and Last Updated timestamp appear automatically and the **CALL NOW** button dials the new number.
