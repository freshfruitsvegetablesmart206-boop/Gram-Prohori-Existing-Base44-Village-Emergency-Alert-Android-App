# Gram Prohori Android build

This directory contains the Android application source.

The GitHub Actions workflow at `.github/workflows/android-apk.yml` builds debug and release APK artifacts on pushes to Android source paths.

Firebase Android configuration is validated against project `gen-lang-client-0432524673` and package `com.gramprohori.app`.

Do not commit Firebase service-account private keys, Android signing keystores, or passwords. Configure these as repository or deployment secrets.
