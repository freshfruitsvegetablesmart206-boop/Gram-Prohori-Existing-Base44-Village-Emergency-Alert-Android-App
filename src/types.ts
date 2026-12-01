export type Language = 'bn' | 'en';

export type EmergencyType = 'THEFT_ROBBERY' | 'FIRE' | 'MEDICAL_OTHER';

export type MemberRole = 'member' | 'super_admin';

export type MemberStatus = 'active' | 'suspended';

export type AlertStatus = 'active' | 'resolved';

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

export const SUPER_ADMIN_EMAIL = 'freshfruitsvegetablesmart206@gmail.com';
export const COMMUNITY_ID = 'gram_prohori_bd' as const;

export const BD_PHONE_REGEX = /^(\+?880|0)?1[3-9][0-9]{8}$/;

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
