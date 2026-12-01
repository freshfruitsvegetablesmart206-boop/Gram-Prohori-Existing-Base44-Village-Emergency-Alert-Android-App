import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertTriangle,
  Bell,
  ShieldCheck,
  User as UserIcon,
  Languages,
  LogOut,
} from 'lucide-react';
import { auth, googleProvider } from './firebase';
import {
  EmergencyAlert,
  GpsReading,
  Language,
  MemberPublicProfile,
  SUPER_ADMIN_EMAIL,
} from './types';
import { translations } from './i18n';
import {
  getMemberProfile,
  subscribeAlerts,
} from './services/gramProhoriService';
import { captureCurrentLocation } from './utils/location';
import { startEmergencySiren, stopEmergencySiren } from './utils/siren';
import { AuthLanding } from './components/AuthLanding';
import { MemberRegistrationForm } from './components/MemberRegistrationForm';
import { EmergencyPanel } from './components/EmergencyPanel';
import { AlertFeed } from './components/AlertFeed';
import { ProfileView } from './components/ProfileView';
import { AdminDashboard } from './components/AdminDashboard';

type ActiveTab = 'emergency' | 'alerts' | 'profile' | 'admin';

export default function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<MemberPublicProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [tab, setTab] = useState<ActiveTab>('emergency');
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [sirenMuted, setSirenMuted] = useState(true);
  const [gps, setGps] = useState<GpsReading>({
    latitude: 0,
    longitude: 0,
    accuracyMeters: 0,
    hasGpsFix: false,
  });
  const [gpsLoading, setGpsLoading] = useState(false);

  const t = translations[lang];

  const loadUserProfile = useCallback(async (uid: string) => {
    setProfileLoading(true);
    try {
      const p = await getMemberProfile(uid);
      setProfile(p);
      if (p?.preferredLang) {
        setLang(p.preferredLang);
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadUserProfile(firebaseUser.uid);
      } else {
        setProfile(null);
        setAlerts([]);
        stopEmergencySiren();
      }
    });
    return () => unsub();
  }, [loadUserProfile]);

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
    if (authReady && user && profile) {
      void refreshGps();
      const unsub = subscribeAlerts((nextAlerts) => {
        setAlerts(nextAlerts);
      });
      return () => {
        unsub();
        stopEmergencySiren();
      };
    }
    return undefined;
  }, [authReady, user, profile, refreshGps]);

  const activeAlerts = alerts.filter((a) => a.status === 'active');

  useEffect(() => {
    if (activeAlerts.length > 0 && !sirenMuted) {
      startEmergencySiren();
    } else {
      stopEmergencySiren();
    }
    return () => stopEmergencySiren();
  }, [activeAlerts.length, sirenMuted]);

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    stopEmergencySiren();
    await signOut(auth);
  };

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  if (!authReady || (user && profileLoading && !profile)) {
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
        onSignIn={handleSignIn}
      />
    );
  }

  if (!profile) {
    return (
      <MemberRegistrationForm
        uid={user.uid}
        email={user.email}
        defaultName={user.displayName || ''}
        lang={lang}
        onToggleLang={toggleLanguage}
        onSignOut={handleSignOut}
        onRegistered={() => loadUserProfile(user.uid)}
      />
    );
  }

  const isSuperAdmin =
    profile.role === 'super_admin' &&
    user.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900 flex flex-col pb-20 md:pb-8">
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setTab('emergency')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {t.appName}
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
                lang={lang}
                sirenMuted={sirenMuted}
                onToggleMuteSiren={() => setSirenMuted((m) => !m)}
              />
            </div>
          </div>
        )}

        {tab === 'alerts' && (
          <AlertFeed
            alerts={alerts}
            profile={profile}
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
              onProfileSaved={() => loadUserProfile(user.uid)}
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

        {tab === 'admin' && isSuperAdmin && (
          <AdminDashboard
            currentAdminUid={profile.uid}
            alerts={alerts}
            lang={lang}
          />
        )}
      </main>

      {/* Mobile bottom thumb-zone tab bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div
          className={`h-full grid ${isSuperAdmin ? 'grid-cols-4' : 'grid-cols-3'} items-center`}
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
