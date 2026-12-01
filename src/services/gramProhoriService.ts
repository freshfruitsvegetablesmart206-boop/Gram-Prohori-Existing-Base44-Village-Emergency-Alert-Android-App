import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BD_PHONE_REGEX,
  COMMUNITY_ID,
  EmergencyAlert,
  EmergencyType,
  GpsReading,
  Language,
  MemberPrivateContact,
  MemberPublicProfile,
  MemberStatus,
  MemberWithAdminPii,
  SCHEMA_LIMITS,
  SUPER_ADMIN_EMAIL,
} from '../types';

export interface RegistrationPayload {
  displayName: string;
  village: string;
  ward: string;
  phone: string;
  preferredLang: Language;
}

function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function validateRegistrationInput(input: RegistrationPayload): {
  valid: boolean;
  errorKey?: 'errNameLength' | 'errVillageLength' | 'errWardLength' | 'errPhoneFormat';
} {
  const name = input.displayName.trim();
  const village = input.village.trim();
  const ward = input.ward.trim();
  const phone = input.phone.trim();

  if (name.length < SCHEMA_LIMITS.displayNameMin || name.length > SCHEMA_LIMITS.displayNameMax) {
    return { valid: false, errorKey: 'errNameLength' };
  }
  if (village.length < SCHEMA_LIMITS.villageMin || village.length > SCHEMA_LIMITS.villageMax) {
    return { valid: false, errorKey: 'errVillageLength' };
  }
  if (ward.length < SCHEMA_LIMITS.wardMin || ward.length > SCHEMA_LIMITS.wardMax) {
    return { valid: false, errorKey: 'errWardLength' };
  }
  if (
    phone.length < SCHEMA_LIMITS.phoneMin ||
    phone.length > SCHEMA_LIMITS.phoneMax ||
    !BD_PHONE_REGEX.test(phone)
  ) {
    return { valid: false, errorKey: 'errPhoneFormat' };
  }
  return { valid: true };
}

export async function getMemberProfile(uid: string): Promise<MemberPublicProfile | null> {
  const path = `members/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'members', uid));
    if (!snap.exists()) return null;
    return snap.data() as MemberPublicProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getPrivateContact(uid: string): Promise<MemberPrivateContact | null> {
  const path = `members/${uid}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'members', uid, 'private', 'contact'));
    if (!snap.exists()) return null;
    return snap.data() as MemberPrivateContact;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function registerMember(
  uid: string,
  email: string | null | undefined,
  input: RegistrationPayload
): Promise<void> {
  const validation = validateRegistrationInput(input);
  if (!validation.valid) {
    throw new Error(validation.errorKey || 'Invalid registration data');
  }

  const isSuperAdminAccount =
    Boolean(email) && email!.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  const batch = writeBatch(db);
  const memberRef = doc(db, 'members', uid);
  const contactRef = doc(db, 'members', uid, 'private', 'contact');

  batch.set(memberRef, {
    uid,
    displayName: clampString(input.displayName, SCHEMA_LIMITS.displayNameMax),
    village: clampString(input.village, SCHEMA_LIMITS.villageMax),
    ward: clampString(input.ward, SCHEMA_LIMITS.wardMax),
    role: isSuperAdminAccount ? 'super_admin' : 'member',
    status: 'active',
    preferredLang: input.preferredLang,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(contactRef, {
    uid,
    phone: clampString(input.phone, SCHEMA_LIMITS.phoneMax),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `members/${uid}`);
  }
}

export async function updateMemberProfile(
  uid: string,
  input: RegistrationPayload
): Promise<void> {
  const validation = validateRegistrationInput(input);
  if (!validation.valid) {
    throw new Error(validation.errorKey || 'Invalid profile data');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'members', uid), {
    displayName: clampString(input.displayName, SCHEMA_LIMITS.displayNameMax),
    village: clampString(input.village, SCHEMA_LIMITS.villageMax),
    ward: clampString(input.ward, SCHEMA_LIMITS.wardMax),
    preferredLang: input.preferredLang,
    updatedAt: serverTimestamp(),
  });

  batch.set(
    doc(db, 'members', uid, 'private', 'contact'),
    {
      uid,
      phone: clampString(input.phone, SCHEMA_LIMITS.phoneMax),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `members/${uid}`);
  }
}

export async function createEmergencyAlert(
  profile: MemberPublicProfile,
  type: EmergencyType,
  gps: GpsReading
): Promise<string> {
  const alertId = `alert_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `alerts/${alertId}`;

  const safeLat = Math.max(-90, Math.min(90, Number.isFinite(gps.latitude) ? gps.latitude : 0));
  const safeLng = Math.max(-180, Math.min(180, Number.isFinite(gps.longitude) ? gps.longitude : 0));
  const safeAcc = Math.max(
    0,
    Math.min(50000, Number.isFinite(gps.accuracyMeters) ? Math.round(gps.accuracyMeters) : 0)
  );

  try {
    await setDoc(doc(db, 'alerts', alertId), {
      id: alertId,
      communityId: COMMUNITY_ID,
      type,
      reporterUid: profile.uid,
      reporterName: clampString(profile.displayName, SCHEMA_LIMITS.displayNameMax),
      village: clampString(profile.village, SCHEMA_LIMITS.villageMax),
      ward: clampString(profile.ward, SCHEMA_LIMITS.wardMax),
      latitude: safeLat,
      longitude: safeLng,
      accuracyMeters: safeAcc,
      hasGpsFix: Boolean(gps.hasGpsFix),
      status: 'active',
      resolvedByUid: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return alertId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function getTimestampMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function subscribeAlerts(
  onAlerts: (alerts: EmergencyAlert[]) => void
): Unsubscribe {
  const path = 'alerts';
  const q = query(
    collection(db, 'alerts'),
    where('communityId', '==', COMMUNITY_ID),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as EmergencyAlert);
      items.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onAlerts(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function resolveEmergencyAlert(
  alertId: string,
  resolverUid: string
): Promise<void> {
  const path = `alerts/${alertId}`;
  try {
    await updateDoc(doc(db, 'alerts', alertId), {
      status: 'resolved',
      resolvedByUid: resolverUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEmergencyAlert(alertId: string): Promise<void> {
  const path = `alerts/${alertId}`;
  try {
    await deleteDoc(doc(db, 'alerts', alertId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllMembersForSuperAdmin(): Promise<MemberWithAdminPii[]> {
  const path = 'members';
  try {
    const snap = await getDocs(collection(db, 'members'));
    const members = snap.docs.map((d) => d.data() as MemberPublicProfile);

    const enriched = await Promise.all(
      members.map(async (member) => {
        try {
          const contactSnap = await getDoc(doc(db, 'members', member.uid, 'private', 'contact'));
          const phone = contactSnap.exists()
            ? (contactSnap.data() as MemberPrivateContact).phone
            : undefined;
          return { ...member, phone };
        } catch {
          return { ...member, phone: undefined };
        }
      })
    );

    enriched.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
    return enriched;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMemberStatusByAdmin(
  uid: string,
  status: MemberStatus
): Promise<void> {
  const path = `members/${uid}`;
  try {
    await updateDoc(doc(db, 'members', uid), {
      status,
      updatedAt: serverTimestamp(),
    });
    if (status === 'suspended') {
      const tokenSnap = await getDocs(collection(db, 'members', uid, 'fcmTokens'));
      await Promise.all(tokenSnap.docs.map((t) => deleteDoc(t.ref)));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMemberByAdmin(uid: string): Promise<void> {
  const path = `members/${uid}`;
  try {
    const tokenSnap = await getDocs(collection(db, 'members', uid, 'fcmTokens'));
    await Promise.all(tokenSnap.docs.map((t) => deleteDoc(t.ref)));

    await deleteDoc(doc(db, 'members', uid, 'private', 'contact')).catch(() => undefined);
    await deleteDoc(doc(db, 'members', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
