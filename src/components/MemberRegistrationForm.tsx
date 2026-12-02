import React, { useState } from 'react';
import { Language, SCHEMA_LIMITS } from '../types';
import { translations } from '../i18n';
import {
  registerMember,
  validateRegistrationInput,
} from '../services/gramProhoriService';

interface MemberRegistrationFormProps {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  defaultName: string;
  lang: Language;
  onToggleLang: () => void;
  onSignOut: () => Promise<void>;
  onRegistered: () => Promise<void>;
}

export const MemberRegistrationForm: React.FC<MemberRegistrationFormProps> = ({
  uid,
  email,
  emailVerified,
  defaultName,
  lang,
  onToggleLang,
  onSignOut,
  onRegistered,
}) => {
  const t = translations[lang];
  const [displayName, setDisplayName] = useState(defaultName || '');
  const [village, setVillage] = useState('');
  const [ward, setWard] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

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

    setSubmitting(true);
    try {
      await registerMember(uid, email, emailVerified, payload);
      await onRegistered();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : t.errorTitle);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <span className="text-lg font-bold text-slate-900 whitespace-nowrap shrink-0">
            {t.appName}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {t.signOut}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8 sm:py-12">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-slate-900">{t.registerTitle}</h1>
            <p className="text-sm text-slate-600">{t.registerSubtitle}</p>
            {email && (
              <p className="text-xs text-slate-500 pt-1">{email}</p>
            )}
          </div>

          {errorText && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {errorText}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="block text-sm font-semibold text-slate-800">
              {t.fieldFullName}
            </label>
            <input
              id="reg-name"
              type="text"
              required
              maxLength={SCHEMA_LIMITS.displayNameMax}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t.fieldFullNamePlaceholder}
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-village" className="block text-sm font-semibold text-slate-800">
                {t.fieldVillage}
              </label>
              <input
                id="reg-village"
                type="text"
                required
                maxLength={SCHEMA_LIMITS.villageMax}
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder={t.fieldVillagePlaceholder}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-ward" className="block text-sm font-semibold text-slate-800">
                {t.fieldWard}
              </label>
              <input
                id="reg-ward"
                type="text"
                required
                maxLength={SCHEMA_LIMITS.wardMax}
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder={t.fieldWardPlaceholder}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-phone" className="block text-sm font-semibold text-slate-800">
              {t.fieldPhone}
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              maxLength={SCHEMA_LIMITS.phoneMax}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.fieldPhonePlaceholder}
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <p className="text-xs text-slate-500">{t.fieldPhonePrivacyHint}</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-slate-900 text-white font-semibold text-base hover:bg-slate-800 transition-colors disabled:opacity-60"
          >
            {submitting ? t.saving : t.saveRegistration}
          </button>
        </form>
      </main>
    </div>
  );
};
