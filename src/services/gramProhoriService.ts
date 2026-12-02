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
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AiAssistantResponse,
  AppSettings,
  BD_PHONE_REGEX,
  COMMUNITY_ID,
  DEFAULT_DYNAMIC_EMERGENCY_CONTACTS,
  DEFAULT_EMERGENCY_CONTACTS,
  DYNAMIC_EMERGENCY_PHONE_REGEX,
  EMERGENCY_PHONE_REGEX,
  EmergencyAlert,
  EmergencyContactCategory,
  EmergencyContactItem,
  EmergencyContactsConfig,
  EmergencyType,
  GpsReading,
  IssueCategory,
  IssueReport,
  IssueStatus,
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

export function subscribeOwnProfile(
  uid: string,
  onProfile: (profile: MemberPublicProfile | null) => void
): Unsubscribe {
  const path = `members/${uid}`;
  return onSnapshot(
    doc(db, 'members', uid),
    (snap) => {
      onProfile(snap.exists() ? (snap.data() as MemberPublicProfile) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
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
  emailVerified: boolean,
  input: RegistrationPayload
): Promise<void> {
  const validation = validateRegistrationInput(input);
  if (!validation.valid) {
    throw new Error(validation.errorKey || 'Invalid registration data');
  }

  const isSuperAdminAccount =
    emailVerified &&
    Boolean(email) &&
    email!.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  const batch = writeBatch(db);
  const memberRef = doc(db, 'members', uid);
  const contactRef = doc(db, 'members', uid, 'private', 'contact');

  batch.set(memberRef, {
    uid,
    displayName: clampString(input.displayName, SCHEMA_LIMITS.displayNameMax),
    village: clampString(input.village, SCHEMA_LIMITS.villageMax),
    ward: clampString(input.ward, SCHEMA_LIMITS.wardMax),
    role: isSuperAdminAccount ? 'super_admin' : 'member',
    status: isSuperAdminAccount ? 'active' : 'pending',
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

export async function getAppSettings(): Promise<AppSettings> {
  const path = 'config/appSettings';
  try {
    const snap = await getDoc(doc(db, 'config', 'appSettings'));
    if (!snap.exists()) {
      return {
        id: 'appSettings',
        communityName: 'গ্রাম প্রহরী (Gram Prohori)',
        sirenEnabled: true,
        defaultLang: 'bn',
      };
    }
    return snap.data() as AppSettings;
  } catch {
    return {
      id: 'appSettings',
      communityName: 'গ্রাম প্রহরী (Gram Prohori)',
      sirenEnabled: true,
      defaultLang: 'bn',
    };
  }
}

export async function saveAppSettingsByAdmin(settings: AppSettings): Promise<void> {
  const path = 'config/appSettings';
  const cleanName = clampString(settings.communityName, 100);
  if (cleanName.length < 2) {
    throw new Error('Community name must be at least 2 characters');
  }
  try {
    await setDoc(doc(db, 'config', 'appSettings'), {
      id: 'appSettings',
      communityName: cleanName,
      sirenEnabled: Boolean(settings.sirenEnabled),
      defaultLang: settings.defaultLang === 'en' ? 'en' : 'bn',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getEmergencyContacts(): Promise<EmergencyContactsConfig> {
  try {
    const snap = await getDoc(doc(db, 'config', 'emergencyContacts'));
    if (!snap.exists()) {
      return DEFAULT_EMERGENCY_CONTACTS;
    }
    return {
      ...DEFAULT_EMERGENCY_CONTACTS,
      ...(snap.data() as Partial<EmergencyContactsConfig>),
      id: 'emergencyContacts',
    };
  } catch {
    return DEFAULT_EMERGENCY_CONTACTS;
  }
}

export function subscribeEmergencyContacts(
  onContacts: (contacts: EmergencyContactsConfig) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'config', 'emergencyContacts'),
    (snap) => {
      if (!snap.exists()) {
        onContacts(DEFAULT_EMERGENCY_CONTACTS);
        return;
      }
      onContacts({
        ...DEFAULT_EMERGENCY_CONTACTS,
        ...(snap.data() as Partial<EmergencyContactsConfig>),
        id: 'emergencyContacts',
      });
    },
    () => {
      onContacts(DEFAULT_EMERGENCY_CONTACTS);
    }
  );
}

export async function saveEmergencyContactsByAdmin(
  contacts: EmergencyContactsConfig
): Promise<void> {
  const path = 'config/emergencyContacts';
  const phones = [
    contacts.policeStationPhone.trim(),
    contacts.fireStationPhone.trim(),
    contacts.ambulancePhone.trim(),
    contacts.secondaryAmbulancePhone.trim(),
  ];
  if (phones.some((p) => !EMERGENCY_PHONE_REGEX.test(p))) {
    throw new Error('adminContactsInvalidPhone');
  }

  try {
    await setDoc(doc(db, 'config', 'emergencyContacts'), {
      id: 'emergencyContacts',
      villageAddressBn: clampString(
        contacts.villageAddressBn || DEFAULT_EMERGENCY_CONTACTS.villageAddressBn,
        160
      ),
      villageAddressEn: clampString(
        contacts.villageAddressEn || DEFAULT_EMERGENCY_CONTACTS.villageAddressEn,
        160
      ),
      policeStationLabel: clampString(
        contacts.policeStationLabel || DEFAULT_EMERGENCY_CONTACTS.policeStationLabel,
        100
      ),
      policeStationPhone: clampString(contacts.policeStationPhone, 20),
      fireStationLabel: clampString(
        contacts.fireStationLabel || DEFAULT_EMERGENCY_CONTACTS.fireStationLabel,
        100
      ),
      fireStationPhone: clampString(contacts.fireStationPhone, 20),
      ambulanceLabel: clampString(
        contacts.ambulanceLabel || DEFAULT_EMERGENCY_CONTACTS.ambulanceLabel,
        100
      ),
      ambulancePhone: clampString(contacts.ambulancePhone, 20),
      secondaryAmbulancePhone: clampString(contacts.secondaryAmbulancePhone, 20),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function validateDynamicEmergencyPhone(phone: string): boolean {
  const clean = phone.trim();
  return clean.length >= 3 && clean.length <= 20 && DYNAMIC_EMERGENCY_PHONE_REGEX.test(clean);
}

export function extractTimestampMillis(ts: unknown): number {
  return getTimestampMillis(ts);
}

export function subscribeEmergencyContactsList(
  onList: (items: EmergencyContactItem[], hasRemoteDocs: boolean) => void
): Unsubscribe {
  const q = query(collection(db, 'emergencyContacts'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as EmergencyContactItem);
      items.sort((a, b) => {
        const orderDiff = (a.displayOrder ?? 100) - (b.displayOrder ?? 100);
        if (orderDiff !== 0) return orderDiff;
        return getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt);
      });
      onList(items, !snapshot.empty);
    },
    () => {
      onList([], false);
    }
  );
}

export async function createEmergencyContactByAdmin(input: {
  id?: string;
  name: string;
  phone: string;
  category: EmergencyContactCategory;
  location: string;
  displayOrder?: number;
}): Promise<string> {
  const name = clampString(input.name, 100);
  const phone = clampString(input.phone, 20);
  const location = clampString(input.location, 120);
  if (name.length < 2 || location.length < 2) {
    throw new Error('adminContactInvalidFields');
  }
  if (!validateDynamicEmergencyPhone(phone)) {
    throw new Error('adminContactInvalidPhone');
  }
  const order = Math.max(0, Math.min(1000, Math.round(Number(input.displayOrder ?? 10))));
  const contactId =
    input.id && /^[a-zA-Z0-9_-]{4,128}$/.test(input.id)
      ? input.id
      : `ec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `emergencyContacts/${contactId}`;
  try {
    await setDoc(doc(db, 'emergencyContacts', contactId), {
      id: contactId,
      name,
      phone,
      category: input.category,
      location,
      displayOrder: order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return contactId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEmergencyContactByAdmin(
  contactId: string,
  input: {
    name: string;
    phone: string;
    category: EmergencyContactCategory;
    location: string;
    displayOrder: number;
  }
): Promise<void> {
  const name = clampString(input.name, 100);
  const phone = clampString(input.phone, 20);
  const location = clampString(input.location, 120);
  if (name.length < 2 || location.length < 2) {
    throw new Error('adminContactInvalidFields');
  }
  if (!validateDynamicEmergencyPhone(phone)) {
    throw new Error('adminContactInvalidPhone');
  }
  const order = Math.max(0, Math.min(1000, Math.round(Number(input.displayOrder ?? 10))));
  const path = `emergencyContacts/${contactId}`;
  try {
    await updateDoc(doc(db, 'emergencyContacts', contactId), {
      name,
      phone,
      category: input.category,
      location,
      displayOrder: order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEmergencyContactByAdmin(contactId: string): Promise<void> {
  const path = `emergencyContacts/${contactId}`;
  try {
    await deleteDoc(doc(db, 'emergencyContacts', contactId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultEmergencyContactsByAdmin(): Promise<void> {
  const batch = writeBatch(db);
  for (const item of DEFAULT_DYNAMIC_EMERGENCY_CONTACTS) {
    batch.set(doc(db, 'emergencyContacts', item.id), {
      id: item.id,
      name: item.name,
      phone: item.phone,
      category: item.category,
      location: item.location,
      displayOrder: item.displayOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'emergencyContacts');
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
    if (status !== 'active') {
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

export async function createIssueReport(params: {
  uid: string;
  reporterName: string;
  category: IssueCategory;
  summary: string;
  details: string;
  diagnostics: string;
}): Promise<string> {
  const summary = clampString(params.summary, 120);
  const details = clampString(params.details, 1000);
  if (summary.length < 5) {
    throw new Error('Summary must be at least 5 characters.');
  }
  if (details.length < 5) {
    throw new Error('Details must be at least 5 characters.');
  }

  const reportId = `issue_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `issueReports/${reportId}`;
  try {
    await setDoc(doc(db, 'issueReports', reportId), {
      id: reportId,
      reporterUid: params.uid,
      reporterName: clampString(params.reporterName || 'Member', 80),
      category: params.category,
      platform: 'web',
      summary,
      details,
      diagnostics: clampString(params.diagnostics, 500),
      status: 'open',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeOwnIssueReports(
  uid: string,
  onReports: (reports: IssueReport[]) => void
): Unsubscribe {
  const path = 'issueReports';
  const q = query(
    collection(db, 'issueReports'),
    where('reporterUid', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as IssueReport);
      items.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onReports(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function fetchAllIssueReportsForAdmin(): Promise<IssueReport[]> {
  const path = 'issueReports';
  try {
    const snap = await getDocs(query(collection(db, 'issueReports'), limit(100)));
    const items = snap.docs.map((d) => d.data() as IssueReport);
    items.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateIssueReportByAdmin(
  reportId: string,
  status: IssueStatus,
  adminNote: string
): Promise<void> {
  const path = `issueReports/${reportId}`;
  try {
    await updateDoc(doc(db, 'issueReports', reportId), {
      status,
      adminNote: clampString(adminNote, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteIssueReportByAdmin(reportId: string): Promise<void> {
  const path = `issueReports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'issueReports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function askGramProhoriAiAssistant(params: {
  question: string;
  lang: Language;
  diagnostics: string;
}): Promise<AiAssistantResponse> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required.');
  }
  const idToken = await currentUser.getIdToken();
  const res = await fetch('/api/ai/assistant', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      question: params.question.trim().slice(0, 800),
      lang: params.lang,
      diagnostics: params.diagnostics.trim().slice(0, 400),
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<AiAssistantResponse> & {
    error?: string;
  };
  if (!res.ok || !data.answer) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as AiAssistantResponse;
}
