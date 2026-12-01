import React, { useState } from 'react';
import {
  Flame,
  HeartPulse,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  Trash2,
  ExternalLink,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EmergencyAlert, EmergencyType, Language, MemberPublicProfile } from '../types';
import { getEmergencyLabel, translations } from '../i18n';
import { deleteEmergencyAlert, resolveEmergencyAlert } from '../services/gramProhoriService';

interface AlertFeedProps {
  alerts: EmergencyAlert[];
  profile: MemberPublicProfile;
  lang: Language;
  sirenMuted: boolean;
  onToggleMuteSiren: () => void;
}

type FilterMode = 'all' | 'active' | 'resolved';

function formatAlertTime(ts: unknown, lang: Language, justNowText: string): string {
  if (!ts || typeof ts !== 'object' || !('toDate' in ts)) {
    return justNowText;
  }
  const date = (ts as { toDate: () => Date }).toDate();
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function getTypeIcon(type: EmergencyType) {
  switch (type) {
    case 'THEFT_ROBBERY':
      return <ShieldAlert className="w-5 h-5 text-orange-700 shrink-0" />;
    case 'FIRE':
      return <Flame className="w-5 h-5 text-red-700 shrink-0" />;
    case 'MEDICAL_OTHER':
      return <HeartPulse className="w-5 h-5 text-teal-700 shrink-0" />;
  }
}

export const AlertFeed: React.FC<AlertFeedProps> = ({
  alerts,
  profile,
  lang,
  sirenMuted,
  onToggleMuteSiren,
}) => {
  const t = translations[lang];
  const [filter, setFilter] = useState<FilterMode>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const isSuperAdmin = profile.role === 'super_admin';
  const activeCount = alerts.filter((a) => a.status === 'active').length;

  const visibleAlerts = alerts.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  const handleResolve = async (alertId: string) => {
    setBusyId(alertId);
    try {
      await resolveEmergencyAlert(alertId, profile.uid);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (alertId: string) => {
    setBusyId(alertId);
    try {
      await deleteEmergencyAlert(alertId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-xl font-bold text-slate-900">{t.feedTitle}</h2>
          <p className="text-xs text-slate-500 tabular-nums">
            {activeCount} {t.statusActive} · {alerts.length} {t.feedFilterAll}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onToggleMuteSiren}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 min-h-[36px] whitespace-nowrap"
            >
              {sirenMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-slate-500" />
                  <span>{t.unmuteSiren}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-red-700" />
                  <span>{t.muteSiren}</span>
                </>
              )}
            </button>
          )}

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.feedFilterAll}
            </button>
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === 'active'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.feedFilterActive}
            </button>
            <button
              type="button"
              onClick={() => setFilter('resolved')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === 'resolved'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.feedFilterResolved}
            </button>
          </div>
        </div>
      </div>

      {visibleAlerts.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 border-t border-slate-100">
          {t.feedEmpty}
        </div>
      ) : (
        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {visibleAlerts.map((alert) => {
            const isActive = alert.status === 'active';
            const canResolve =
              isActive && (isSuperAdmin || alert.reporterUid === profile.uid);

            return (
              <article
                key={alert.id}
                className={`py-4 space-y-2.5 ${isActive ? 'bg-red-50/40 -mx-5 sm:-mx-6 px-5 sm:px-6' : ''}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {getTypeIcon(alert.type)}
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {getEmergencyLabel(alert.type, lang)}
                    </h3>
                  </div>

                  <span
                    className={`text-xs font-bold ${
                      isActive ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    {isActive ? t.statusActive : t.statusResolved}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                  <span>
                    {t.reportedBy}: <strong className="text-slate-800">{alert.reporterName}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {alert.village}, {alert.ward}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatAlertTime(alert.createdAt, lang, t.justNow)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                    {alert.hasGpsFix ? (
                      <>
                        <span className="font-mono-tabular">
                          {alert.latitude.toFixed(5)}, {alert.longitude.toFixed(5)} (±{alert.accuracyMeters}m)
                        </span>
                        <a
                          href={`https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-slate-900 underline underline-offset-2 hover:text-red-700"
                        >
                          <span>{t.openInMaps}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </>
                    ) : (
                      <span>
                        {t.locationLabel}: {alert.village}, {alert.ward}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {canResolve && (
                      <button
                        type="button"
                        disabled={busyId === alert.id}
                        onClick={() => void handleResolve(alert.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 min-h-[36px] whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{t.markResolved}</span>
                      </button>
                    )}
                    {isSuperAdmin && (
                      <button
                        type="button"
                        disabled={busyId === alert.id}
                        onClick={() => void handleDelete(alert.id)}
                        aria-label={t.deleteAlert}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 min-h-[36px] whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.deleteAlert}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
