import { GoogleGenAI } from '@google/genai';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { defineSecret } from 'firebase-functions/params';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

initializeApp();

const DATABASE_ID = 'ai-studio-f94c887e-3d83-4cd3-ab0b-bd17f25e7e50';
const SUPER_ADMIN_EMAIL = 'freshfruitsvegetablesmart206@gmail.com';
const REGION = 'asia-south1';
const AI_MODEL = 'gemini-4-hydrogen';

const geminiApiKey = defineSecret('GEMINI_API_KEY');

const db = getFirestore(DATABASE_ID);
const adminAuth = getAuth();
const messaging = getMessaging();

function buildAiSystemInstruction(lang: 'bn' | 'en', isSuperAdmin: boolean): string {
  const roleLabel = isSuperAdmin
    ? 'Verified Super Admin (single authorized admin account)'
    : 'Verified Village Member (ordinary member, NO admin permissions)';
  const replyLang =
    lang === 'bn'
      ? 'Respond primarily in clear, simple Bengali (বাংলা) appropriate for rural Bangladesh residents (you may keep exact UI button names in English/Bengali together if helpful).'
      : 'Respond in clear, concise English (you may include exact Bengali button labels alongside English where helpful).';

  return [
    'You are "Gram Prohori AI Assistant", the built-in support and troubleshooting assistant for the Gram Prohori (গ্রাম প্রহরী) rural community emergency alert app (Madan Mohan Pur, Sholla, Nawabganj, Dhaka, Bangladesh).',
    replyLang,
    `Caller Role: ${roleLabel}.`,
    '',
    'App Facts you can reference accurately:',
    '- Three large zero-text one-tap emergency buttons: Theft / Robbery (চোর / ডাকাত), Fire (আগুন), and Medical / Other (অসুস্থ / অন্যান্য).',
    '- Emergency Call hotlines on the home screen: Fire Service 102, Police 999, Ambulance 999, plus verified Nawabganj local numbers updated only by the Super Admin.',
    '- New members start in Pending status until the single Super Admin approves them. Once active, they can broadcast alerts and receive high-priority FCM push alarms even when the app is closed or the screen is locked.',
    '- Android push/lock-screen troubleshooting steps: enable Notifications (POST_NOTIFICATIONS on Android 13+), enable Lock-Screen Full-Screen Alarm Permission (Android 14+), set Battery usage to Unrestricted / disable battery optimization (critical on Xiaomi/Redmi/Realme/Oppo/Vivo), ensure the member account status is Active, and verify Location (GPS) permission is granted.',
    '- Technical Issue Reporting: Users can submit a structured technical issue report inside this Gram Prohori AI Assistant screen so the Super Admin can review and resolve it.',
    '',
    'STRICT SECURITY RULES (NEVER VIOLATE):',
    '1. NEVER bypass, weaken, or claim to override Super Admin authorization.',
    '2. NEVER reveal, fabricate, or access private member phone numbers, UIDs, emails, API keys, passwords, or database credentials.',
    isSuperAdmin
      ? '3. The caller IS verified as Super Admin: you may help diagnose Admin workflows (approving/rejecting/suspending/deleting members, reviewing FCM delivery health, updating Nawabganj local contacts, and checking Firebase Cloud Functions deployment).'
      : '3. The caller is NOT Super Admin: if they ask to approve/reject/suspend/delete members, view private phone numbers, delete alerts, or edit app settings/contacts, politely refuse and explain that only the Super Admin can perform those actions.',
  ].join('\n');
}

/**
 * Enforces server-side Firebase Auth custom claims so ONLY the verified
 * Super Admin email receives { superAdmin: true, role: 'super_admin' }.
 * Any other caller is explicitly stamped with { superAdmin: false, role: 'member' }.
 */
export const syncSuperAdminClaim = onCall(
  { region: REGION },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }
    const uid = request.auth.uid;
    const email = (request.auth.token.email || '').toLowerCase();
    const emailVerified = request.auth.token.email_verified === true;

    const isAllowedSuperAdmin =
      emailVerified && email === SUPER_ADMIN_EMAIL.toLowerCase();

    const claims = isAllowedSuperAdmin
      ? { superAdmin: true, role: 'super_admin' }
      : { superAdmin: false, role: 'member' };

    await adminAuth.setCustomUserClaims(uid, claims);
    return claims;
  }
);

/**
 * Server-side Gram Prohori AI Assistant callable for Android & Web clients.
 * Uses Firebase Auth ID token verification and derives Super Admin role strictly
 * on the backend. Never exposes GEMINI_API_KEY or private member PII to callers.
 */
export const gramProhoriAiAssistant = onCall(
  {
    region: REGION,
    secrets: [geminiApiKey],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Sign in to use Gram Prohori AI Assistant.');
    }
    if (request.auth.token.email_verified !== true) {
      throw new HttpsError('permission-denied', 'Email verification is required.');
    }

    const payload = (request.data ?? {}) as Record<string, unknown>;
    const rawQuestion = typeof payload.question === 'string' ? payload.question.trim() : '';
    const lang: 'bn' | 'en' = payload.lang === 'en' ? 'en' : 'bn';
    const rawDiagnostics =
      typeof payload.diagnostics === 'string' ? payload.diagnostics.trim().slice(0, 400) : '';

    if (rawQuestion.length < 2 || rawQuestion.length > 800) {
      throw new HttpsError(
        'invalid-argument',
        'Question must be between 2 and 800 characters.'
      );
    }

    const apiKey = geminiApiKey.value().trim();
    if (!apiKey) {
      throw new HttpsError(
        'failed-precondition',
        'GEMINI_API_KEY secret is not configured in Firebase Functions.'
      );
    }

    const email = (request.auth.token.email || '').toLowerCase();
    const isSuperAdmin =
      request.auth.token.email_verified === true &&
      email === SUPER_ADMIN_EMAIL.toLowerCase();

    const ai = new GoogleGenAI({ apiKey });
    const promptParts = [
      `User Question: ${rawQuestion}`,
      rawDiagnostics ? `Sanitized Device Diagnostics: ${rawDiagnostics}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: AI_MODEL,
      contents: promptParts,
      config: {
        systemInstruction: buildAiSystemInstruction(lang, isSuperAdmin),
        temperature: 0.4,
        maxOutputTokens: 700,
      },
    });

    const answer = response.text?.trim();
    if (!answer) {
      throw new HttpsError('internal', 'AI Assistant returned an empty response.');
    }

    return {
      answer,
      role: isSuperAdmin ? 'super_admin' : 'member',
      model: AI_MODEL,
    };
  }
);

/**
 * Automatically deletes registered FCM tokens when a member is suspended
 * or reverted to pending approval.
 */
export const onMemberStatusChanged = onDocumentUpdated(
  {
    document: 'members/{uid}',
    database: DATABASE_ID,
    region: REGION,
  },
  async (event) => {
    const beforeStatus = event.data?.before?.get('status');
    const afterStatus = event.data?.after?.get('status');
    if (beforeStatus === afterStatus) return;

    if (afterStatus === 'suspended' || afterStatus === 'pending') {
      const tokensSnap = await event.data!.after.ref.collection('fcmTokens').get();
      await Promise.all(tokensSnap.docs.map((docSnap) => docSnap.ref.delete()));
    }
  }
);

/**
 * Dispatches high-priority data-only FCM push alerts to every approved active member
 * and the Super Admin whenever a new emergency alert document is created.
 * Data-only payloads ensure Android's EmergencyMessagingService.onMessageReceived()
 * wakes locked devices and triggers LockScreenAlertActivity even when the app is closed.
 */
export const broadcastEmergencyAlert = onDocumentCreated(
  {
    document: 'alerts/{alertId}',
    database: DATABASE_ID,
    region: REGION,
  },
  async (event) => {
    const alert = event.data?.data();
    if (!alert || alert.status !== 'active') return;

    // Verify reporter is an active approved member or the Super Admin
    const reporterUid = String(alert.reporterUid || '');
    if (!reporterUid) return;
    const reporterSnap = await db.collection('members').doc(reporterUid).get();
    if (!reporterSnap.exists || reporterSnap.get('status') !== 'active') {
      return;
    }

    const membersSnap = await db
      .collection('members')
      .where('status', '==', 'active')
      .get();

    const seenTokens = new Set<string>();
    const tokenRefs: Array<{ token: string; ref: FirebaseFirestore.DocumentReference }> = [];

    for (const memberDoc of membersSnap.docs) {
      // Include the reporter's device too. This guarantees the Super Admin
      // receives the alert even when the Admin is the person who raised it,
      // and gives every sender an on-device confirmation of the broadcast.
      const tokensSnap = await memberDoc.ref.collection('fcmTokens').get();
      for (const tokenDoc of tokensSnap.docs) {
        const token = tokenDoc.get('token');
        if (typeof token === 'string' && token.length >= 20 && !seenTokens.has(token)) {
          seenTokens.add(token);
          tokenRefs.push({ token, ref: tokenDoc.ref });
        }
      }
    }

    if (tokenRefs.length === 0) {
      console.info(
        `[broadcastEmergencyAlert] alert=${event.params.alertId} activeMembers=${membersSnap.size} targetTokens=0`
      );
      return;
    }

    const dataPayload: Record<string, string> = {
      alertId: String(alert.id || event.params.alertId),
      type: String(alert.type || 'MEDICAL_OTHER'),
      reporterName: String(alert.reporterName || ''),
      village: String(alert.village || ''),
      ward: String(alert.ward || ''),
      latitude: String(alert.latitude ?? 0),
      longitude: String(alert.longitude ?? 0),
      hasGpsFix: String(Boolean(alert.hasGpsFix)),
      createdAtMs: String(Date.now()),
    };

    let successCount = 0;
    let failureCount = 0;
    let deletedTokens = 0;

    const chunkSize = 500;
    for (let i = 0; i < tokenRefs.length; i += chunkSize) {
      const chunk = tokenRefs.slice(i, i + chunkSize);
      const response = await messaging.sendEachForMulticast({
        tokens: chunk.map((c) => c.token),
        data: dataPayload,
        android: {
          priority: 'high',
          ttl: 120000,
        },
      });

      successCount += response.successCount;
      failureCount += response.failureCount;

      const deletions: Array<Promise<unknown>> = [];
      response.responses.forEach((res, idx) => {
        if (!res.success && res.error) {
          const code = res.error.code;
          if (
            code === 'messaging/registration-token-not-registered' ||
            code === 'messaging/invalid-registration-token'
          ) {
            deletedTokens += 1;
            deletions.push(chunk[idx].ref.delete());
          }
        }
      });
      await Promise.all(deletions);
    }

    console.info(
      `[broadcastEmergencyAlert] alert=${event.params.alertId} activeMembers=${membersSnap.size} tokens=${tokenRefs.length} sent=${successCount} failed=${failureCount} cleaned=${deletedTokens}`
    );
  }
);
