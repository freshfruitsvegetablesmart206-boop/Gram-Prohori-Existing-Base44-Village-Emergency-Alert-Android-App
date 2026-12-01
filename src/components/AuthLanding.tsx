import React, { useState } from 'react';
import { ShieldAlert, Flame, HeartPulse, Lock, MapPin, Languages } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n';

interface AuthLandingProps {
  lang: Language;
  onToggleLang: () => void;
  onSignIn: () => Promise<void>;
}

export const AuthLanding: React.FC<AuthLandingProps> = ({
  lang,
  onToggleLang,
  onSignIn,
}) => {
  const t = translations[lang];
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await onSignIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {t.appName}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Languages className="w-4 h-4 text-slate-600" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <section className="lg:col-span-7 space-y-6">
          <p className="text-sm font-semibold text-rose-700 tracking-tight">
            {t.appSubtitle}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-bold text-slate-900 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {t.authHeroTitle}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            {t.authHeroDesc}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <ShieldAlert className="w-5 h-5 text-orange-700" />
              <div className="font-bold text-slate-900">{t.btnTheftTitle}</div>
              <p className="text-xs text-slate-600">{t.btnTheftSub}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <Flame className="w-5 h-5 text-red-700" />
              <div className="font-bold text-slate-900">{t.btnFireTitle}</div>
              <p className="text-xs text-slate-600">{t.btnFireSub}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
              <HeartPulse className="w-5 h-5 text-teal-700" />
              <div className="font-bold text-slate-900">{t.btnMedicalTitle}</div>
              <p className="text-xs text-slate-600">{t.btnMedicalSub}</p>
            </div>
          </div>

          <div className="pt-2 space-y-2 text-sm text-slate-700">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
              <span>{t.authPrivacyNote}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
              <span>{t.authZeroTextNote}</span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">{t.appName}</h2>
              <p className="text-sm text-slate-600">{t.registerSubtitle}</p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogin}
              disabled={loading}
              className="w-full min-h-[52px] px-5 py-3.5 rounded-xl bg-slate-900 text-white font-semibold text-base hover:bg-slate-800 active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-3"
            >
              <span>{loading ? t.saving : t.signInWithGoogle}</span>
            </button>

            <p className="text-xs text-slate-500 leading-relaxed">
              {t.fieldPhonePrivacyHint}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
