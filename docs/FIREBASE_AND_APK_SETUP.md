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

## 3. Build the Release APK in GitHub Actions (Free Cloud Runner)
1. Push this repository to GitHub (the workflow runs free on GitHub's `ubuntu-latest` runner).
2. Open the **Actions** tab → **Build Gram Prohori Release APK** → click **Run workflow**.
3. When the job succeeds, scroll down to **Artifacts** and download **`gram-prohori-release-apk`** (contains `app-release.apk`).

---

## 4. Deploy the FCM Push Notification Cloud Function
Before running `firebase deploy`, note:
- **Cost Explanation**: Firebase Cloud Messaging (FCM) push delivery itself is **100% free**. However, deploying **Cloud Functions (2nd gen)** (`firebase/functions/index.ts`) requires upgrading the Firebase project (`gen-lang-client-0432524673`) from the Spark plan to the **Blaze (pay-as-you-go)** plan because Google Cloud Functions v2 provisions Cloud Run and Artifact Registry containers behind the scenes. Under the Blaze free-tier quota, the first **2,000,000 function invocations per month** are free (a typical village community uses only a few dozen to a few hundred invocations per month).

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
Use **Phone A** (sender) and **Phone B** (receiver), ideally on different mobile networks or Wi-Fi:

1. **Install APK on Both Phones**:
   - Transfer `app-release.apk` to Phone A and Phone B, allow "Install unknown apps" when prompted, and install.
2. **Sign In & Register Different Accounts**:
   - On **Phone A**, sign in with the Super Admin Google account (`freshfruitsvegetablesmart206@gmail.com`) and complete registration (Name, Village, Ward, Phone).
   - On **Phone B**, sign in with a **different** Google account (ordinary member) and complete registration.
3. **Verify Phone-Number Privacy & Super Admin Isolation**:
   - Confirm **Phone B** sees **only** Emergency and Alerts tabs — **no Admin tab** and **no other member's phone number**.
   - Confirm **Phone A** (Super Admin) sees the **Admin** tab, can view Phone B's private phone number, and can Suspend/Activate/Delete Phone B.
4. **Grant Lock-Screen & Battery Permissions on Phone B**:
   - Grant **Location** and **Notifications** permissions when prompted.
   - If running Android 14+, tap **"Enable Lock-Screen Alarm Permission (Settings)"** inside the app if shown and turn it ON.
   - In Android **Settings → Apps → Gram Prohori → Battery**, choose **Unrestricted** (important on Xiaomi/Redmi, Realme, Oppo, and Vivo devices so background FCM is not killed).
5. **Test Closed-App + Locked-Screen Emergency Alert**:
   - On **Phone B**, swipe Gram Prohori completely out of Recent Apps (**app closed**) and press the power button (**screen locked**).
   - Wait 15 seconds, then on **Phone A** tap one of the three emergency buttons (e.g., **আগুন / Fire** or **চোর / ডাকাত**) and confirm.
   - **Expected Result on Phone B**: Phone B's screen turns on over the lock screen, plays the alarm ringtone + vibrates, and displays `LockScreenAlertActivity` showing the emergency type, village/ward, reporter name, and GPS coordinates with an **Open Location on Map** button.
6. **Test Resolution & Suspension**:
   - On Phone A, mark the alert **Resolved** and verify it updates on Phone B.
   - On Phone A's Admin tab, **Suspend** Phone B and verify Phone B can no longer submit alerts.
