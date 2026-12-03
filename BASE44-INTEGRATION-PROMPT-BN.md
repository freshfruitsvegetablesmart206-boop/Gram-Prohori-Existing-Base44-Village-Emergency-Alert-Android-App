# Base44-এর জন্য Gram Prohori চূড়ান্ত সংযোগ নির্দেশনা

এই নির্দেশনা বিদ্যমান Gram Prohori Base44 অ্যাপে প্রয়োগ করুন। নতুন অ্যাপ বানাবেন না; বর্তমান UI, Firebase Auth, Firestore schema, Admin panel এবং existing user data অক্ষত রাখুন।

## জরুরি শর্ত
- Android APK-ই লক্ষ্য; iOS নয়।
- জরুরি বাটন ঠিক তিনটি: চোর / ডাকাত, আগুন, অসুস্থ / অন্যান্য।
- জরুরি flow-তে কোনো text input বা report description যোগ করবেন না।
- Alert-এ reporter name, village/ward/location ও incident type দেখান; সাধারণ সদস্যকে অন্য সদস্যের phone number দেখাবেন না।
- একমাত্র verified Super Admin email: freshfruitsvegetablesmart206@gmail.com. Role কখনো client-side editable নয়।
- নতুন member status pending; শুধুমাত্র Super Admin approve করলে active।
- Admin ছাড়া কেউ member approve/delete, alert delete বা app config edit করতে পারবে না।
- phone number private contact document-এ থাকবে; শুধুমাত্র owner ও Super Admin পড়তে পারবে।
- সব Firestore query বিদ্যমান firestore.rules-এর constraints মেনে লিখুন।

## Push notification integration
Cloudflare Worker endpoint:
https://old-term-4a0a.freshfruitsvegetablesmart206.workers.dev/v1/alerts

Firebase project:
gen-lang-client-0432524673

FCM topic:
gram_prohori_active

Android active member profile status active এবং email verified হলে Firebase Messaging SDK দিয়ে `gram_prohori_active` topic-এ subscribe করুন। Pending/suspended/sign-out অবস্থায় topic থেকে unsubscribe করুন (sign-out এ unsubscribe best-effort)।

নতুন alert Firestore-এ সফলভাবে তৈরি হওয়ার পর current Firebase user-এর fresh ID token নিন এবং Worker endpoint-এ POST করুন:
Authorization: Bearer <Firebase ID token>
Content-Type: application/json
Body: {"alertId":"<Firestore alert document id>"}

Worker response-এ ok:true না এলে UI-তে “জরুরি সতর্কতা জমা হয়েছে, কিন্তু নোটিফিকেশন পাঠানো নিশ্চিত হয়নি” দেখান। সফল response-এও “সব ফোনে পৌঁছেছে” দাবি করবেন না; কেবল “Push gateway-তে পাঠানো হয়েছে” বলুন। Worker ব্যর্থ হলেও Firestore alert document মুছবেন না।

## Required testing
1. pending member cannot send alert and cannot subscribe.
2. active member can send alert.
3. wrong Firebase token rejected.
4. another member's alertId rejected.
5. Admin can receive own alert.
6. two Android devices receive data-only high-priority FCM when app backgrounded/closed and screen locked (OEM battery restrictions may apply).
7. Android 13+ notification permission and Android 14+ full-screen intent permission checked.
8. Ordinary member cannot see other phone numbers or Admin controls.

কোনো feature বাদ দেবেন না, backend permission bypass করবেন না, fake success দেখাবেন না। Changes শেষে changed files, unresolved setup steps এবং test evidence দিন।