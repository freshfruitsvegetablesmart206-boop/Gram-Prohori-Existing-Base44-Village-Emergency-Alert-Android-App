import React, { useState } from 'react';
import {
  Flame,
  HeartPulse,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Ban,
  CheckCircle2,
  X,
} from 'lucide-react';
import { EmergencyType, GpsReading, Language, MemberPublicProfile } from '../types';
import { getEmergencyLabel, translations } from '../i18n';
import { captureCurrentLocation } from '../utils/location';
import { createEmergencyAlert } from '../services/gramProhoriService';

interface EmergencyPanelProps {
  profile: MemberPublicProfile;
  lang: Language;
  gps: GpsReading;
  gpsLoading: boolean;
  onRefreshGps: () => Promise<GpsReading>;
}

export const EmergencyPanel: React.FC<EmergencyPanelProps> = ({
  profile,
  lang,
  gps,
  gpsLoading,
  onRefreshGps,
}) => {
  const t = translations[lang];
  const [pendingType, setPendingType] = useState<EmergencyType | null>(null);
  const [confirmGps, setConfirmGps] = useState<GpsReading>(gps);
  const [capturingConfirmGps, setCapturingConfirmGps] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const isSuspended = profile.status === 'suspended';

  const handleOpenConfirm = async (type: EmergencyType) => {
    if (isSuspended) return;
    setSentNotice(null);
    setSendError(null);
    setPendingType(type);
    setConfirmGps(gps);
    setCapturingConfirmGps(true);
    const fresh = await captureCurrentLocation(5500);
    setConfirmGps(fresh.hasGpsFix ? fresh : gps);
    setCapturingConfirmGps(false);
  };

  const handleConfirmBroadcast = async () => {
    if (!pendingType || isSuspended) return;
    setSending(true);
    setSendError(null);
    try {
      await createEmergencyAlert(profile, pendingType, confirmGps);
      setSentNotice(
        `${getEmergencyLabel(pendingType, lang)} — ${t.alertSentSuccess}`
      );
      setPendingType(null);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : t.errorTitle);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {t.emergencySectionTitle}
            </h1>
            <p className="text-sm text-slate-600">{t.emergencySectionHint}</p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600 shrink-0">
            <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="font-medium">
              {gps.hasGpsFix ? (
                <span className="font-mono-tabular">
                  {gps.latitude.toFixed(4)}, {gps.longitude.toFixed(4)}
                </span>
              ) : (
                t.gpsUnavailable
              )}
            </span>
            <button
              type="button"
              onClick={() => void onRefreshGps()}
              disabled={gpsLoading}
              aria-label={t.gpsRetry}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors min-h-[36px] whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
              <span>{t.gpsRetry}</span>
            </button>
          </div>
        </div>

        {isSuspended && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-900"
          >
            <Ban className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-bold text-sm">{t.suspendedTitle}</div>
              <p className="text-xs text-red-800">{t.suspendedDesc}</p>
            </div>
          </div>
        )}

        {sentNotice && (
          <div
            role="status"
            className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-emerald-900"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />
            <span className="text-sm font-semibold">{sentNotice}</span>
          </div>
        )}

        {/* Strictly THREE oversized emergency buttons — zero text input */}
        <div className="grid grid-cols-1 gap-4">
          <button
            type="button"
            disabled={isSuspended}
            onClick={() => void handleOpenConfirm('THEFT_ROBBERY')}
            className="w-full min-h-[104px] p-5 sm:p-6 rounded-2xl bg-orange-700 hover:bg-orange-800 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none text-white text-left transition-all flex items-center gap-5 shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
          >
            <div className="w-14 h-14 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="text-xl sm:text-2xl font-bold leading-snug">
                {t.btnTheftTitle}
              </div>
              <div className="text-sm text-orange-100 leading-snug">
                {t.btnTheftSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={isSuspended}
            onClick={() => void handleOpenConfirm('FIRE')}
            className="w-full min-h-[104px] p-5 sm:p-6 rounded-2xl bg-red-700 hover:bg-red-800 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none text-white text-left transition-all flex items-center gap-5 shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-300"
          >
            <div className="w-14 h-14 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Flame className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="text-xl sm:text-2xl font-bold leading-snug">
                {t.btnFireTitle}
              </div>
              <div className="text-sm text-red-100 leading-snug">
                {t.btnFireSub}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={isSuspended}
            onClick={() => void handleOpenConfirm('MEDICAL_OTHER')}
            className="w-full min-h-[104px] p-5 sm:p-6 rounded-2xl bg-teal-700 hover:bg-teal-800 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none text-white text-left transition-all flex items-center gap-5 shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-300"
          >
            <div className="w-14 h-14 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <HeartPulse className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="text-xl sm:text-2xl font-bold leading-snug">
                {t.btnMedicalTitle}
              </div>
              <div className="text-sm text-teal-100 leading-snug">
                {t.btnMedicalSub}
              </div>
            </div>
          </button>
        </div>

        <p className="text-xs text-slate-500 pt-1">
          {t.emergencyNoTextRule} · {profile.village}, {profile.ward}
        </p>
      </div>

      {/* Zero-text confirmation modal */}
      {pendingType && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 space-y-5 border border-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">
                  {t.confirmModalTitle}
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {getEmergencyLabel(pendingType, lang)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPendingType(null)}
                disabled={sending}
                aria-label={t.confirmCancel}
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-1.5 text-sm">
              <div className="font-semibold text-slate-800">
                {t.confirmModalLocationLabel}
              </div>
              <div className="text-slate-700">
                {profile.village}, {profile.ward}
              </div>
              <div className="text-xs text-slate-600 font-mono-tabular">
                {capturingConfirmGps
                  ? t.confirmModalCapturingGps
                  : confirmGps.hasGpsFix
                    ? `${t.confirmModalGpsReady} (${confirmGps.latitude.toFixed(5)}, ${confirmGps.longitude.toFixed(5)})`
                    : t.confirmModalGpsFallback}
              </div>
            </div>

            {sendError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {sendError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPendingType(null)}
                disabled={sending}
                className="min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50"
              >
                {t.confirmCancel}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmBroadcast()}
                disabled={sending}
                className="min-h-[48px] px-4 py-3 rounded-xl bg-red-700 text-white font-bold text-sm hover:bg-red-800 disabled:opacity-60"
              >
                {sending ? t.sendingAlert : t.confirmSendNow}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
