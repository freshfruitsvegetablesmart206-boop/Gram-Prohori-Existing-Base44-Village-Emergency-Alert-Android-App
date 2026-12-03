# Gram Prohori Cloudflare Push Gateway

This Worker is a server-side FCM HTTP v1 gateway. It verifies a Firebase ID token, checks that the caller is an active member, checks the matching active alert in Firestore, then sends a high-priority data-only FCM message to the topic `gram_prohori_active`.

## Important deployment requirements

- Firebase project: `gen-lang-client-0432524673`
- Firestore database: `ai-studio-f94c887e-3d83-4cd3-ab0b-bd17f25e7e50`
- FCM topic: `gram_prohori_active`
- Worker URL currently created by the owner: `https://old-term-4a0a.freshfruitsvegetablesmart206.workers.dev`

## Configure Cloudflare

1. Open the existing Worker `old-term-4a0a` and replace the Hello World contents with `worker.js`.
2. In Worker Settings > Variables and Secrets, add:
   - Variable `FIREBASE_PROJECT_ID` = `gen-lang-client-0432524673`
   - Variable `FIRESTORE_DATABASE_ID` = `ai-studio-f94c887e-3d83-4cd3-ab0b-bd17f25e7e50`
   - Secret `FIREBASE_SERVICE_ACCOUNT_JSON` = the entire JSON key for a service account from this same Firebase/Google Cloud project.
3. The service account must have permission to read Firestore documents and send Firebase Cloud Messaging messages. Never paste the JSON key into chat, Base44, or a public GitHub file.
4. Deploy the Worker. Check `GET /health`; this only confirms the Worker responds and does not prove push delivery.

## Android integration is also required

A member's Android app must subscribe to `gram_prohori_active` only after the app confirms that the signed-in, email-verified member profile has status `active`. When a new alert document has been written successfully, the app must POST `{"alertId":"<new-alert-id>"}` to `/v1/alerts` with the current Firebase ID token in the Authorization Bearer header.

The existing app currently writes the alert to Firestore but does not call this Worker and does not subscribe members to this topic. Therefore deploying this Worker alone will NOT deliver notifications. Android source changes and a new APK are mandatory.

## Security / operational notes

- The Worker never accepts a client-supplied FCM token or recipient list.
- It validates the Firebase ID token signature and claims, then checks the caller's active member record and the alert's reporter UID/status/community.
- Topic subscriptions are made by the Android Firebase Messaging SDK. The app must subscribe only after checking active status. Because client topic subscription is not a server-enforced authorization boundary, do not put private data in the topic payload.
- The Worker has not yet been deployed or tested against the user's live Firebase project. Test with at least two real Android devices before production use.
- Cloudflare Free plan limits apply. No paid plan is required by this source code, but usage limits and Google API/service-account permissions must be checked.
