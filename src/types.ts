export type Language = 'bn' | 'en';

export type EmergencyType = 'THEFT_ROBBERY' | 'FIRE' | 'MEDICAL_OTHER';

export type MemberRole = 'member' | 'super_admin';

export type MemberStatus = 'pending' | 'active' | 'suspended';

export type AlertStatus = 'active' | 'resolved';

export interface AppSettings {
  id: 'appSettings';
  communityName: string;
  sirenEnabled: boolean;
  defaultLang: Language;
  updatedAt?: unknown;
}

export interface EmergencyContactsConfig {
  id: 'emergencyContacts';
  villageAddressBn: string;
  villageAddressEn: string;
  policeStationLabel: string;
  policeStationPhone: string;
  fireStationLabel: string;
  fireStationPhone: string;
  ambulanceLabel: string;
  ambulancePhone: string;
  secondaryAmbulancePhone: string;
  updatedAt?: unknown;
}

export const DEFAULT_EMERGENCY_CONTACTS: EmergencyContactsConfig = {
  id: 'emergencyContacts',
  villageAddressBn: 'গ্রাম: মদন মোহন পুর, ইউনিয়ন: শোল্লা, উপজেলা: নবাবগঞ্জ, জেলা: ঢাকা, বাংলাদেশ',
  villageAddressEn: 'Village: Madan Mohan Pur, Union: Sholla, Upazila: Nawabganj, District: Dhaka, Bangladesh',
  policeStationLabel: 'নবাবগঞ্জ থানা (ওসি) / Nawabganj Police Station (OC)',
  policeStationPhone: '01320089507',
  fireStationLabel: 'ঢাকা ফায়ার সার্ভিস কন্ট্রোল রুম / Fire Service Control Room',
  fireStationPhone: '02223355555',
  ambulanceLabel: 'নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স অ্যাম্বুলেন্স / Nawabganj Health Complex',
  ambulancePhone: '01701248485',
  secondaryAmbulancePhone: '01730324403',
};

export type EmergencyContactCategory =
  | 'POLICE_STATION'
  | 'FIRE_SERVICE'
  | 'AMBULANCE'
  | 'HOSPITAL'
  | 'OTHER';

export interface EmergencyContactItem {
  id: string;
  name: string;
  phone: string;
  category: EmergencyContactCategory;
  location: string;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const DYNAMIC_EMERGENCY_PHONE_REGEX = /^\+?[0-9][0-9\-\s]{2,19}$/;

export const DEFAULT_DYNAMIC_EMERGENCY_CONTACTS: EmergencyContactItem[] = [
  {
    id: 'contact_nawabganj_police',
    name: 'নবাবগঞ্জ থানা (ওসি) / Nawabganj Police Station (OC)',
    phone: '01320089507',
    category: 'POLICE_STATION',
    location: 'নবাবগঞ্জ থানা, ঢাকা / Nawabganj, Dhaka',
    displayOrder: 1,
  },
  {
    id: 'contact_fire_control',
    name: 'ঢাকা ফায়ার সার্ভিস কন্ট্রোল রুম / Fire Service Control Room',
    phone: '02223355555',
    category: 'FIRE_SERVICE',
    location: 'নবাবগঞ্জ ও ঢাকা কন্ট্রোল রুম / Nawabganj & Dhaka',
    displayOrder: 2,
  },
  {
    id: 'contact_nawabganj_ambulance',
    name: 'নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স অ্যাম্বুলেন্স / Nawabganj Health Complex Ambulance',
    phone: '01701248485',
    category: 'AMBULANCE',
    location: 'নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স / Nawabganj, Dhaka',
    displayOrder: 3,
  },
  {
    id: 'contact_nawabganj_hospital',
    name: 'নবাবগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স জরুরি বিভাগ / Nawabganj Hospital Emergency',
    phone: '01730324403',
    category: 'HOSPITAL',
    location: 'নবাবগঞ্জ, ঢাকা / Nawabganj, Dhaka',
    displayOrder: 4,
  },
];

export interface MemberPublicProfile {
  uid: string;
  displayName: string;
  village: string;
  ward: string;
  role: MemberRole;
  status: MemberStatus;
  preferredLang: Language;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface MemberPrivateContact {
  uid: string;
  phone: string;
  updatedAt: unknown;
}

export interface MemberWithAdminPii extends MemberPublicProfile {
  phone?: string;
}

export interface EmergencyAlert {
  id: string;
  communityId: 'gram_prohori_bd';
  type: EmergencyType;
  reporterUid: string;
  reporterName: string;
  village: string;
  ward: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  hasGpsFix: boolean;
  status: AlertStatus;
  resolvedByUid: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface GpsReading {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  hasGpsFix: boolean;
}

export type IssueCategory =
  | 'PUSH_NOTIFICATION'
  | 'LOGIN_APPROVAL'
  | 'LOCATION_GPS'
  | 'CONTACTS_DIALER'
  | 'UI_BUG'
  | 'OTHER';

export type IssueStatus = 'open' | 'resolved';

export interface IssueReport {
  id: string;
  reporterUid: string;
  reporterName: string;
  category: IssueCategory;
  platform: 'android' | 'web';
  summary: string;
  details: string;
  diagnostics: string;
  status: IssueStatus;
  adminNote: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface AiAssistantResponse {
  answer: string;
  role: MemberRole;
  model: string;
}

export const SUPER_ADMIN_EMAIL = 'freshfruitsvegetablesmart206@gmail.com';
export const COMMUNITY_ID = 'gram_prohori_bd' as const;

export const BD_PHONE_REGEX = /^(\+?880|0)?1[3-9][0-9]{8}$/;
export const EMERGENCY_PHONE_REGEX = /^\+?[0-9-]{0,20}$/;

export const SCHEMA_LIMITS = {
  displayNameMin: 2,
  displayNameMax: 80,
  villageMin: 2,
  villageMax: 100,
  wardMin: 1,
  wardMax: 40,
  phoneMin: 10,
  phoneMax: 16,
} as const;
