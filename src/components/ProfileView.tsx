import React, { useEffect, useState } from 'react';
import { Lock, CheckCircle2, Smartphone } from 'lucide-react';
import { Language, MemberPublicProfile, SCHEMA_LIMITS } from '../types';
import { translations } from '../i18n';
import {
  getPrivateContact,
  updateMemberProfile,
  validateRegistrationInput,
} from '../services/gramProhoriService';

interface ProfileViewProps {
  profile: MemberPublicProfile;
  email: string | null;
  lang: Language;
  onLangChange: (next: Language) => void;
  onProfileSaved: () => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  email,
  lang,
  onLangChange,
  onProfileSaved,
}) => {
  const t = translations[lang];
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [village, setVillage] = useState(profile.village);
  const [ward, setWard] = useState(profile.ward);
  const [phone, setPhone] = useState('');
  const [loadingPhone, setLoadingPhone] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingPhone(true);
    void getPrivateContact(profile.uid)
      .then((contact) => {
        if (active && contact) {
          setPhone(contact.phone);
        }
      })
      .finally(() => {
        if (active) setLoadingPhone(false);
      });
    return () => {
      active = false;
    };
  }, [profile.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSavedBanner(false);

    const payload = {
      displayName,
      village,
      ward,
      phone,
      preferredLang: lang,
    };

    const validation = validateRegistrationInput(payload);
    if (!validation.valid && validation.errorKey) {
      setErrorText(t[validation.errorKey]);
      return;
    }

    setSaving(true);
    try {
      await updateMemberProfile(profile.uid, payload);
      await onProfileSaved();
      setSavedBanner(true);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t.errorTitle);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">{t.profileTitle}</h2>
          <p className="text-xs text-slate-500">
            {profile.role === 'super_admin' ? t.roleSuperAdmin : t.roleMember}
            <span aria-hidden="true"> · </span>
            {profile.status === 'active'
              ? t.statusMemberActive
              : profile.status === 'pending'
                ? t.statusMemberPending
                : t.statusMemberSuspended}
            {email ? ` · ${email}` : ''}
          </p>
        </div>

        {errorText && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
            {errorText}
          </div>
        )}

        {savedBanner && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{t.profileUpdated}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="prof-name" className="block text-sm font-semibold text-slate-800">
            {t.fieldFullName}
          </label>
          <input
            id="prof-name"
            type="text"
            required
            maxLength={SCHEMA_LIMITS.displayNameMax}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="prof-village" className="block text-sm font-semibold text-slate-800">
              {t.fieldVillage}
            </label>
            <input
              id="prof-village"
              type="text"
              required
              maxLength={SCHEMA_LIMITS.villageMax}
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prof-ward" className="block text-sm font-semibold text-slate-800">
              {t.fieldWard}
            </label>
            <input
              id="prof-ward"
              type="text"
              required
              maxLength={SCHEMA_LIMITS.wardMax}
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="prof-phone" className="block text-sm font-semibold text-slate-800">
            {t.profilePrivatePhoneTitle}
          </label>
          <input
            id="prof-phone"
            type="tel"
            required
            disabled={loadingPhone}
            maxLength={SCHEMA_LIMITS.phoneMax}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={loadingPhone ? '...' : t.fieldPhonePlaceholder}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 disabled:bg-slate-50"
          />
          <p className="text-xs text-slate-500 flex items-start gap-1.5">
            <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{t.profilePrivatePhoneDesc}</span>
          </p>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onLangChange('bn')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                lang === 'bn' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              English
            </button>
          </div>

          <button
            type="submit"
            disabled={saving || loadingPhone}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? t.saving : t.updateProfile}
          </button>
        </div>
      </form>

      <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit">
        <div className="flex items-center gap-2.5">
          <Smartphone className="w-5 h-5 text-slate-700 shrink-0" />
          <h3 className="text-base font-bold text-slate-900">{t.androidNoticeTitle}</h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">{t.androidNoticeBody}</p>
      </aside>
    </div>
  );
};
