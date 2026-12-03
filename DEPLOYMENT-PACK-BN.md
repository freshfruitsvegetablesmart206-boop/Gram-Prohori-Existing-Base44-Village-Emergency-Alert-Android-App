# Gram Prohori — একসাথে কোড ও আপলোড প্যাক

এই রিপোজিটরির এই পরিবর্তনগুলো একসঙ্গে ব্যবহার করুন:

1. Cloudflare Worker source: [cloudflare/worker.js](cloudflare/worker.js)
2. Cloudflare setup: [cloudflare/README.md](cloudflare/README.md)
3. Firebase setup (বাংলা): [FIREBASE-SETUP-BN.md](FIREBASE-SETUP-BN.md)
4. Base44 prompt (বাংলা): [BASE44-INTEGRATION-PROMPT-BN.md](BASE44-INTEGRATION-PROMPT-BN.md)
5. Android source integration:
   - `android/app/src/main/java/com/gramprohori/app/data/GramProhoriRepository.kt`
   - `android/app/src/main/java/com/gramprohori/app/ui/MainActivity.kt`

## আপনার Cloudflare Worker-এ কোন কোড দেবেন
বর্তমান `old-term-4a0a` Worker-এর Edit code-এ `cloudflare/worker.js`-এর সম্পূর্ণ contents বসান। Hello World কোড সম্পূর্ণ replace করুন। এরপর README অনুযায়ী Variables ও Secret যোগ করে Deploy করুন।

## GitHub
এই repository-র `main` branch-এ Android integration ও deployment files commit করা হয়েছে। GitHub Actions build সফল না হওয়া পর্যন্ত নতুন APK-কে ready বলবেন না।

## Base44
Base44 Editor-এ `BASE44-INTEGRATION-PROMPT-BN.md`-এর সম্পূর্ণ prompt Base44 AI-কে দিন। Base44 app-এর Firebase data schema/permissions নিজে থেকে বদলাতে দেবেন না; আগে diff ও test report চাইবেন।

## গুরুত্বপূর্ণ: এখনও বাকি
- Cloudflare Worker এখনো আপনার অ্যাকাউন্টে deploy করা হয়নি।
- Firebase Service Account secret আপনাকেই Cloudflare-এ যোগ করতে হবে।
- Worker-এর সঙ্গে বাস্তব FCM delivery test হয়নি।
- নতুন Android build compile ও install test পাস করতে হবে।
- Base44 Editor-এ prompt প্রয়োগ ও regression test বাকি।
- দুইটি বাস্তব Android ফোনে app closed/locked test বাকি।

এই প্যাকটি deployment source ও নির্দেশনা দেয়; একে deployed/production-ready বলে গণ্য করবেন না যতক্ষণ না উপরোক্ত পরীক্ষা সফল হয়।
