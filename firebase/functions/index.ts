import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';

initializeApp();

const DATABASE_ID = 'ai-studio-f94c887e-3d83-4cd3-ab0b-bd17f25e7e50';
const db = getFirestore(DATABASE_ID);
const messaging = getMessaging();

/**
 * Dispatches high-priority data-only FCM push alerts to every active registered member
 * whenever a new emergency alert document is created.
 * Data-only payloads ensure Android's EmergencyMessagingService.onMessageReceived()
 * runs even when the app is terminated or the phone screen is locked.
 */
export const broadcastEmergencyAlert = onDocumentCreated(
  {
    document: 'alerts/{alertId}',
    database: DATABASE_ID,
    region: 'asia-south1',
  },
  async (event) => {
    const alert = event.data?.data();
    if (!alert || alert.status !== 'active') return;

    const membersSnap = await db
      .collection('members')
      .where('status', '==', 'active')
      .get();

    const tokenRefs: Array<{ token: string; ref: FirebaseFirestore.DocumentReference }> = [];

    for (const memberDoc of membersSnap.docs) {
      if (memberDoc.id === alert.reporterUid) continue;
      const tokensSnap = await memberDoc.ref.collection('fcmTokens').get();
      for (const tokenDoc of tokensSnap.docs) {
        const token = tokenDoc.get('token');
        if (typeof token === 'string' && token.length >= 20) {
          tokenRefs.push({ token, ref: tokenDoc.ref });
        }
      }
    }

    if (tokenRefs.length === 0) return;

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

      const deletions: Array<Promise<unknown>> = [];
      response.responses.forEach((res, idx) => {
        if (!res.success && res.error) {
          const code = res.error.code;
          if (
            code === 'messaging/registration-token-not-registered' ||
            code === 'messaging/invalid-registration-token'
          ) {
            deletions.push(chunk[idx].ref.delete());
          }
        }
      });
      await Promise.all(deletions);
    }
  }
);
