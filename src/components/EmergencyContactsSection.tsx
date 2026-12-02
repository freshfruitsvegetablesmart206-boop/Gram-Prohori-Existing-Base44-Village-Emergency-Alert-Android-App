import React from 'react';
import { Clock, Flame, Hospital, MapPin, PhoneCall, Shield, Siren } from 'lucide-react';
import {
  DEFAULT_DYNAMIC_EMERGENCY_CONTACTS,
  EmergencyContactCategory,
  EmergencyContactItem,
  EmergencyContactsConfig,
  Language,
} from '../types';
import { translations } from '../i18n';
import { extractTimestampMillis } from '../services/gramProhoriService';

interface EmergencyContactsSectionProps {
  contacts: EmergencyContactsConfig;
  dynamicContacts: EmergencyContactItem[];
  hasRemoteDynamicContacts: boolean;
  lang: Language;
}

interface DialCardProps {
  badge?: string;
  title: string;
  subtitle: string;
  phone: string;
  updatedLabel?: string;
  callLabel: string;
  accentBg: string;
  accentText: string;
  btnClasses: string;
  icon: React.ReactNode;
}

function formatDateTime(ms: number, lang: Language): string {
  if (!ms) return '';
  try {
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

function getCategoryStyle(
  category: EmergencyContactCategory,
  lang: Language
): {
  label: string;
  accentBg: string;
  accentText: string;
  btnClasses: string;
  icon: React.ReactNode;
} {
  const t = translations[lang];
  switch (category) {
    case 'POLICE_STATION':
      return {
        label: t.contactsCatPolice,
        accentBg: 'bg-blue-50',
        accentText: 'text-blue-800',
        btnClasses: 'bg-slate-900 text-white hover:bg-slate-800',
        icon: <Shield className="w-5 h-5" />,
      };
    case 'FIRE_SERVICE':
      return {
        label: t.contactsCatFire,
        accentBg: 'bg-red-50',
        accentText: 'text-red-800',
        btnClasses: 'bg-red-800 text-white hover:bg-red-900',
        icon: <Flame className="w-5 h-5" />,
      };
    case 'AMBULANCE':
      return {
        label: t.contactsCatAmbulance,
        accentBg: 'bg-teal-50',
        accentText: 'text-teal-800',
        btnClasses: 'bg-teal-800 text-white hover:bg-teal-900',
        icon: <Siren className="w-5 h-5" />,
      };
    case 'HOSPITAL':
      return {
        label: t.contactsCatHospital,
        accentBg: 'bg-emerald-50',
        accentText: 'text-emerald-800',
        btnClasses: 'bg-emerald-700 text-white hover:bg-emerald-800',
        icon: <Hospital className="w-5 h-5" />,
      };
    default:
      return {
        label: t.contactsCatOther,
        accentBg: 'bg-amber-50',
        accentText: 'text-amber-800',
        btnClasses: 'bg-amber-700 text-white hover:bg-amber-800',
        icon: <PhoneCall className="w-5 h-5" />,
      };
  }
}

const DialContactCard: React.FC<DialCardProps> = ({
  badge,
  title,
  subtitle,
  phone,
  updatedLabel,
  callLabel,
  accentBg,
  accentText,
  btnClasses,
  icon,
}) => {
  const cleanTel = phone.trim();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start gap-3">
        <div
          className={`w-11 h-11 rounded-xl ${accentBg} ${accentText} flex items-center justify-center shrink-0`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          {badge && (
            <div className={`text-[11px] font-bold uppercase tracking-wide ${accentText}`}>
              {badge}
            </div>
          )}
          <div className="text-base font-bold text-slate-900 leading-snug">{title}</div>
          <div className="text-xs text-slate-500">{subtitle}</div>
          <div className="text-lg font-extrabold tracking-wide text-slate-900 font-mono-tabular pt-0.5">
            {cleanTel}
          </div>
          {updatedLabel && (
            <div className="text-[11px] text-slate-400 flex items-center gap-1 pt-0.5">
              <Clock className="w-3 h-3 shrink-0" />
              <span>{updatedLabel}</span>
            </div>
          )}
        </div>
      </div>

      <a
        href={`tel:${cleanTel.replace(/\s+/g, '')}`}
        className={`w-full min-h-[50px] px-4 py-3 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors ${btnClasses}`}
      >
        <PhoneCall className="w-5 h-5 shrink-0" />
        <span>
          {callLabel} ({cleanTel})
        </span>
      </a>
    </div>
  );
};

export const EmergencyContactsSection: React.FC<EmergencyContactsSectionProps> = ({
  contacts,
  dynamicContacts,
  hasRemoteDynamicContacts,
  lang,
}) => {
  const t = translations[lang];
  const villageAddress = lang === 'bn' ? contacts.villageAddressBn : contacts.villageAddressEn;

  const visibleDynamic = hasRemoteDynamicContacts
    ? dynamicContacts
    : DEFAULT_DYNAMIC_EMERGENCY_CONTACTS;

  const latestMs = Math.max(
    extractTimestampMillis(contacts.updatedAt),
    ...visibleDynamic.map((item) => extractTimestampMillis(item.updatedAt))
  );
  const formattedLastUpdated = formatDateTime(latestMs, lang);

  return (
    <section
      aria-labelledby="emergency-contacts-heading"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="space-y-2">
          <h2 id="emergency-contacts-heading" className="text-xl font-bold text-slate-900">
            {t.contactsTitle}
          </h2>
          <div className="inline-flex items-start gap-2 text-sm text-slate-700 bg-stone-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
            <MapPin className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 block text-xs uppercase tracking-wide">
                {t.contactsAddressHeading}
              </span>
              <span className="font-medium">{villageAddress}</span>
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-stone-50 border border-slate-200 rounded-xl px-3 py-2 self-start">
          <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>
            {formattedLastUpdated
              ? `${t.contactsLastUpdatedLabel}: ${formattedLastUpdated}`
              : t.contactsDefaultSyncedNote}
          </span>
        </div>
      </div>

      {/* Primary National Emergency Hotlines */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DialContactCard
          title={t.contactsFireHotlineTitle}
          subtitle={t.contactsFireHotlineSub}
          phone="102"
          callLabel={t.contactsCallNow}
          accentBg="bg-red-50"
          accentText="text-red-700"
          btnClasses="bg-red-700 text-white hover:bg-red-800"
          icon={<Flame className="w-6 h-6" />}
        />

        <DialContactCard
          title={t.contactsPoliceHotlineTitle}
          subtitle={t.contactsPoliceHotlineSub}
          phone="999"
          callLabel={t.contactsCallNow}
          accentBg="bg-blue-50"
          accentText="text-blue-700"
          btnClasses="bg-blue-700 text-white hover:bg-blue-800"
          icon={<Shield className="w-6 h-6" />}
        />

        <DialContactCard
          title={t.contactsAmbulanceHotlineTitle}
          subtitle={t.contactsAmbulanceHotlineSub}
          phone="999"
          callLabel={t.contactsCallNow}
          accentBg="bg-teal-50"
          accentText="text-teal-700"
          btnClasses="bg-teal-700 text-white hover:bg-teal-800"
          icon={<Hospital className="w-6 h-6" />}
        />
      </div>

      {/* Live Firestore Dynamic Emergency Contacts */}
      <div className="space-y-3 pt-1">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
          {t.contactsVerifiedLocalTitle}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleDynamic.map((item) => {
            const style = getCategoryStyle(item.category, lang);
            const itemUpdatedMs = extractTimestampMillis(item.updatedAt);
            const itemUpdatedText = itemUpdatedMs ? formatDateTime(itemUpdatedMs, lang) : '';
            return (
              <DialContactCard
                key={item.id}
                badge={style.label}
                title={item.name}
                subtitle={item.location}
                phone={item.phone}
                updatedLabel={itemUpdatedText}
                callLabel={t.contactsCallNow}
                accentBg={style.accentBg}
                accentText={style.accentText}
                btnClasses={style.btnClasses}
                icon={style.icon}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
