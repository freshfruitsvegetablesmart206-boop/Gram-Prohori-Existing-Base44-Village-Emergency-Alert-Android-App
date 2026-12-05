# Gram Prohori Firebase Setup (বাংলা)

এই সেটআপ Cloudflare Worker-কে Firebase Firestore থেকে active member ও alert যাচাই করতে এবং Firebase Cloud Messaging HTTP v1 দিয়ে topic notification পাঠাতে অনুমতি দেয়।

## Project details
- Project ID: `gen-lang-client-0432524673`
- Firestore database ID: `ai-studio-f94c887e-3d83-4cd3-ab0b-bd17f25e7e50`
- Android package: `com.gramprohori.app`
- FCM topic: `gram_prohori_active`

## Google Cloud-এ করণীয়
1. https://console.cloud.google.com/ খুলে উপরের Project ID-র project নির্বাচন করুন।
2. APIs & Services > Library থেকে Cloud Firestore API এবং Firebase Cloud Messaging API enabled আছে কি না নিশ্চিত করুন।
3. IAM & Admin > Service Accounts > Create Service Account খুলুন।
4. নাম দিন `gram-prohori-cloudflare-push`।
5. Service Account-কে প্রয়োজনীয় ন্যূনতম permission দিন:
   - Firestore document read করার জন্য উপযুক্ত Firestore/Datastore read permission (যেমন Cloud Datastore Viewer)।
   - FCM HTTP v1 message পাঠানোর জন্য Firebase Cloud Messaging API Admin permission।
6. Service Account > Keys > Add Key > Create new key > JSON নির্বাচন করে JSON key নিজের কম্পিউটারে সংরক্ষণ করুন।

## Cloudflare-এ Secret যোগ
Cloudflare Dashboard > Workers & Pages > old-term-4a0a > Settings > Variables and Secrets:

Plaintext variables:
- `FIREBASE_PROJECT_ID` = `gen-lang-client-0432524673`
- `FIRESTORE_DATABASE_ID` = `ai-studio-f94c887e-3d83-4cd3-ab0b-bd17f25e7e50`

Secret:
- `FIREBASE_SERVICE_ACCOUNT_JSON` = JSON key ফাইলের সম্পূর্ণ contents (ফাইলের text খুলে কপি করে Secret field-এ paste করুন)।

**গুরুত্বপূর্ণ:** JSON key কখনো GitHub repository, Base44 prompt, screenshot, বা ChatGPT message-এ দেবেন না। Cloudflare Secret-এ রাখুন। কাজ শেষ হলে কম্পিউটারে key-টি নিরাপদে রাখুন; হারিয়ে গেলে নতুন key তৈরি করতে হবে।

## Free plan সতর্কতা
Firebase Spark-এ Cloud Functions deploy করা যায় না; এই পদ্ধতিতে Worker Cloudflare-এ চলে। Google API permission ও Cloudflare Free limits প্রযোজ্য। Google Cloud-এ billing prompt এলে Blaze/paid billing enable করবেন না; থামুন এবং আগে খরচ/সীমা যাচাই করুন।

## শেষ যাচাই
- Worker deploy করার পর GET `/health`-এ `status: missing-config` এলে প্রয়োজনীয় variables/secret অনুপস্থিত; `status: configured` এলে শুধু এগুলো উপস্থিত আছে বোঝায়—Service Account key সঠিক, Firestore permission কার্যকর, বা FCM delivery সফল হয়েছে—এটি প্রমাণ করে না।
- GitHub-এর `cloudflare/worker.js` পরিবর্তন Cloudflare Worker `old-term-4a0a`-এ আলাদাভাবে Deploy করতে হবে; GitHub-এ কোড থাকা মানেই Cloudflare-এ Deploy হওয়া নয়।
- বাস্তব Push পরীক্ষা করার আগে দুই বা ততোধিক নিয়ন্ত্রিত Android ডিভাইসে একই FCM topic-এ subscribe হয়েছে নিশ্চিত করুন।
- Android-এর নতুন APK ইনস্টল করতে হবে; active profile হলে app FCM topic subscribe করবে।
- অন্তত দুইটি ফোনে test alert পাঠিয়ে app closed ও screen locked অবস্থায় notification এসেছে কি না দেখতে হবে।
