import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  Bell,
  Bot,
  Clock,
  Ban,
  ShieldCheck,
  User as UserIcon,
  Languages,
  LogOut,
  MailCheck,
} from 'lucide-react';
import { auth, googleProvider } from './firebase';
import {
  AppSettings,
  DEFAULT_EMERGENCY_CONTACTS,
  EmergencyAlert,
  EmergencyContactItem,
  EmergencyContactsConfig,
  GpsReading,
  Language,
  MemberPublicProfile,
  SUPER_ADMIN_EMAIL,
} from './types';
import { translations } from './i18n';
import {
  getAppSettings,
  getMemberProfile,
  subscribeAlerts,
  subscribeEmergencyContacts,
  subscribeEmergencyContactsList,
  subscribeOwnProfile,
} from './services/gramProhoriService';
import { captureCurrentLocation } from './utils/location';
import { startEmergencySiren, stopEmergencySiren } from './utils/siren';
import { AuthLanding } from './components/AuthLanding';
import { MemberRegistrationForm } from './components/MemberRegistrationForm';
import { EmergencyPanel } from './components/EmergencyPanel';
import { EmergencyContactsSection } from './components/EmergencyContactsSection';
import { AlertFeed } from './components/AlertFeed';
import { ProfileView } from './components/ProfileView';
import { AdminDashboard } from './components/AdminDashboard';
import { AiAssistantPanel } from './components/AiAssistantPanel';

type ActiveTab = 'emergency' | 'alerts' | 'profile' | 'ai' | 'admin';

export default function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);
  const [profile, setProfile] = useState<MemberPublicProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [tab, setTab] = useState<ActiveTab>('emergency');
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [sirenMuted, setSirenMuted] = useState(true);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    id: 'appSettings',
    communityName: 'গ্রাম প্রহরী (Gram Prohori)',
    sirenEnabled: true,
    defaultLang: 'bn',
  });
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContactsConfig>(
    DEFAULT_EMERGENCY_CONTACTS
  );
  const [dynamicContacts, setDynamicContacts] = useState<EmergencyContactItem[]>([]);
  const [hasRemoteDynamicContacts, setHasRemoteDynamicContacts] = useState(false);
  const [gps, setGps] = useState<GpsReading>({
    latitude: 0,
    longitude: 0,
    accuracyMeters: 0,
    hasGpsFix: false,
  });
  const [gpsLoading, setGpsLoading] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setEmailVerified(Boolean(firebaseUser?.emailVerified));
      setVerifyFeedback(null);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setAlerts([]);
        stopEmergencySiren();
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user || !emailVerified) {
      setProfile(null);
      return undefined;
    }
    setProfileLoading(true);
    void getAppSettings().then((cfg) => setAppSettings(cfg));
    const unsubContacts = subscribeEmergencyContacts((nextContacts) => {
      setEmergencyContacts(nextContacts);
    });
    const unsubDynamicContacts = subscribeEmergencyContactsList((items, hasRemote) => {
      setDynamicContacts(items);
      setHasRemoteDynamicContacts(hasRemote);
    });
    const unsub = subscribeOwnProfile(user.uid, (nextProfile) => {
      setProfile(nextProfile);
      if (nextProfile?.preferredLang) {
        setLang(nextProfile.preferredLang);
      }
      setProfileLoading(false);
    });
    return () => {
      unsub();
      unsubContacts();
      unsubDynamicContacts();
    };
  }, [authReady, user, emailVerified]);

  const refreshGps = useCallback(async () => {
    setGpsLoading(true);
    try {
      const reading = await captureCurrentLocation(7000);
      setGps(reading);
      return reading;
    } finally {
      setGpsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user && emailVerified && profile && profile.status === 'active') {
      void refreshGps();
      const unsub = subscribeAlerts((nextAlerts) => {
        setAlerts(nextAlerts);
      });
      return () => {
        unsub();
        stopEmergencySiren();
      };
    }
    setAlerts([]);
    stopEmergencySiren();
    return undefined;
  }, [authReady, user, emailVerified, profile, refreshGps]);

  const activeAlerts = alerts.filter((a) => a.status === 'active');

  useEffect(() => {
    if (activeAlerts.length > 0 && appSettings.sirenEnabled && !sirenMuted) {
      startEmergencySiren();
    } else {
      stopEmergencySiren();
    }
    return () => stopEmergencySiren();
  }, [activeAlerts.length, appSettings.sirenEnabled, sirenMuted]);

  const handleSignInGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignInEmail = async (email: string, password: string, isSignUp: boolean) => {
    if (isSignUp) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(cred.user);
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  };

  const handleRefreshVerification = async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    const verified = Boolean(auth.currentUser.emailVerified);
    setEmailVerified(verified);
    setVerifyFeedback(verified ? null : t.verifyEmailNotYet);
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
    setVerifyFeedback(t.verifyEmailSent);
  };

  const handleSignOut = async () => {
    stopEmergencySiren();
    await signOut(auth);
  };

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  if (!authReady || (user && emailVerified && profileLoading && !profile)) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="text-sm font-semibold text-slate-600">{t.appName}...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthLanding
        lang={lang}
        onToggleLang={toggleLanguage}
        onSignInGoogle={handleSignInGoogle}
        onSignInEmail={handleSignInEmail}
      />
    );
  }

  if (!emailVerified) {
    return (
      <div className="min-h-screen bg-stone-50 text-slate-900 flex flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <span className="text-lg font-bold text-slate-900">{t.appName}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
              >
                {lang === 'bn' ? 'English' : 'বাংলা'}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                {t.signOut}
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center">
              <MailCheck className="w-6 h-6 text-slate-800" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">{t.verifyEmailTitle}</h1>
            <p className="text-sm text-slate-600">
              {t.verifyEmailDesc} ({user.email})
            </p>
            {verifyFeedback && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                {verifyFeedback}
              </div>
            )}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => void handleRefreshVerification()}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                {t.verifyEmailRefresh}
              </button>
              <button
                type="button"
                onClick={() => void handleResendVerification()}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50"
              >
                {t.verifyEmailResend}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!profile) {
    return (
      <MemberRegistrationForm
        uid={user.uid}
        email={user.email}
        emailVerified={emailVerified}
        defaultName={user.displayName || ''}
        lang={lang}
        onToggleLang={toggleLanguage}
        onSignOut={handleSignOut}
        onRegistered={async () => {
          const p = await getMemberProfile(user.uid);
          setProfile(p);
        }}
      />
    );
  }

  const isSuperAdmin =
    profile.role === 'super_admin' &&
    emailVerified &&
    user.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  if (profile.status === 'pending' || profile.status === 'suspended') {
    const isPending = profile.status === 'pending';
    return (
      <div className="min-h-screen bg-stone-50 text-slate-900 flex flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <span className="text-lg font-bold text-slate-900">{t.appName}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
              >
                {lang === 'bn' ? 'English' : 'বাংলা'}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                {t.signOut}
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                isPending ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
              }`}
            >
              {isPending ? <Clock className="w-6 h-6" /> : <Ban className="w-6 h-6" />}
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              {isPending ? t.pendingTitle : t.suspendedTitle}
            </h1>
            <p className="text-sm text-slate-600">
              {isPending ? t.pendingDesc : t.suspendedDesc}
            </p>
            <div className="pt-2 text-xs text-slate-500">
              {profile.displayName} · {profile.village}, {profile.ward}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900 flex flex-col pb-20 md:pb-8">
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setTab('emergency')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {appSettings.communityName || t.appName}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setTab('emergency')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                tab === 'emergency' ? 'text-slate-900 underline underline-offset-8' : ''
              }`}
            >
              {t.navEmergency}
            </button>
            <button
              type="button"
              onClick={() => setTab('alerts')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                tab === 'alerts' ? 'text-slate-900 underline underline-offset-8' : ''
              }`}
            >
              {t.navAlerts} ({activeAlerts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                tab === 'profile' ? 'text-slate-900 underline underline-offset-8' : ''
              }`}
            >
              {t.navProfile}
            </button>
            <button
              type="button"
              onClick={() => setTab('ai')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                tab === 'ai' ? 'text-emerald-800 underline underline-offset-8' : ''
              }`}
            >
              {t.navAiAssistant}
            </button>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setTab('admin')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                  tab === 'admin' ? 'text-slate-900 underline underline-offset-8' : ''
                }`}
              >
                {t.navAdmin}
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="whitespace-nowrap shrink-0 text-slate-500 hover:text-slate-900 transition-colors"
            >
              {t.signOut}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {tab === 'emergency' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6">
                <EmergencyPanel
                  profile={profile}
                  lang={lang}
                  gps={gps}
                  gpsLoading={gpsLoading}
                  onRefreshGps={refreshGps}
                />
              </div>
              <div className="lg:col-span-6">
                <AlertFeed
                  alerts={alerts}
                  profile={profile}
                  isSuperAdmin={isSuperAdmin}
                  lang={lang}
                  sirenMuted={sirenMuted}
                  onToggleMuteSiren={() => setSirenMuted((m) => !m)}
                />
              </div>
            </div>

            <EmergencyContactsSection
              contacts={emergencyContacts}
              dynamicContacts={dynamicContacts}
              hasRemoteDynamicContacts={hasRemoteDynamicContacts}
              lang={lang}
            />
          </div>
        )}

        {tab === 'alerts' && (
          <AlertFeed
            alerts={alerts}
            profile={profile}
            isSuperAdmin={isSuperAdmin}
            lang={lang}
            sirenMuted={sirenMuted}
            onToggleMuteSiren={() => setSirenMuted((m) => !m)}
          />
        )}

        {tab === 'profile' && (
          <div className="space-y-4">
            <ProfileView
              profile={profile}
              email={user.email}
              lang={lang}
              onLangChange={setLang}
              onProfileSaved={async () => {
                const p = await getMemberProfile(user.uid);
                setProfile(p);
              }}
            />
            <div className="md:hidden">
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.signOut}</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <AiAssistantPanel
            profile={profile}
            isSuperAdmin={isSuperAdmin}
            lang={lang}
            gpsHasFix={gps.hasGpsFix}
          />
        )}

        {tab === 'admin' && isSuperAdmin && (
          <AdminDashboard
            currentAdminUid={profile.uid}
            alerts={alerts}
            lang={lang}
            onSettingsUpdated={setAppSettings}
            onContactsUpdated={setEmergencyContacts}
          />
        )}
      </main>

      {/* Mobile bottom thumb-zone tab bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div
          className={`h-full grid ${isSuperAdmin ? 'grid-cols-5' : 'grid-cols-4'} items-center`}
        >
          <button
            type="button"
            onClick={() => setTab('emergency')}
            className={`h-full flex flex-col items-center justify-center gap-1 ${
              tab === 'emergency' ? 'text-red-700 font-bold' : 'text-slate-600 font-medium'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">{t.navEmergency}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('alerts')}
            className={`h-full flex flex-col items-center justify-center gap-1 ${
              tab === 'alerts' ? 'text-slate-900 font-bold' : 'text-slate-600 font-medium'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">
              {t.navAlerts} ({activeAlerts.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`h-full flex flex-col items-center justify-center gap-1 ${
              tab === 'profile' ? 'text-slate-900 font-bold' : 'text-slate-600 font-medium'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">{t.navProfile}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('ai')}
            className={`h-full flex flex-col items-center justify-center gap-1 ${
              tab === 'ai' ? 'text-emerald-800 font-bold' : 'text-slate-600 font-medium'
            }`}
          >
            <Bot className="w-5 h-5" />
            <span className="text-[11px] leading-none whitespace-nowrap">
              {lang === 'bn' ? 'এআই সহায়ক' : 'AI Assistant'}
            </span>
          </button>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setTab('admin')}
              className={`h-full flex flex-col items-center justify-center gap-1 ${
                tab === 'admin' ? 'text-slate-900 font-bold' : 'text-slate-600 font-medium'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[11px] leading-none whitespace-nowrap">{t.navAdmin}</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
