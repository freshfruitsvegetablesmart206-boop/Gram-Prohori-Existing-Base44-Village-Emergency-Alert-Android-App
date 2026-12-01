import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trash2, Ban, CheckCircle2, Phone } from 'lucide-react';
import { EmergencyAlert, Language, MemberWithAdminPii } from '../types';
import { translations } from '../i18n';
import {
  deleteMemberByAdmin,
  fetchAllMembersForSuperAdmin,
  updateMemberStatusByAdmin,
} from '../services/gramProhoriService';

interface AdminDashboardProps {
  currentAdminUid: string;
  alerts: EmergencyAlert[];
  lang: Language;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentAdminUid,
  alerts,
  lang,
}) => {
  const t = translations[lang];
  const [members, setMembers] = useState<MemberWithAdminPii[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [confirmDeleteMember, setConfirmDeleteMember] = useState<MemberWithAdminPii | null>(null);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllMembersForSuperAdmin();
      setMembers(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const handleToggleStatus = async (member: MemberWithAdminPii) => {
    setBusyUid(member.uid);
    try {
      const nextStatus = member.status === 'active' ? 'suspended' : 'active';
      await updateMemberStatusByAdmin(member.uid, nextStatus);
      await loadMembers();
    } finally {
      setBusyUid(null);
    }
  };

  const handleDeleteMember = async () => {
    if (!confirmDeleteMember) return;
    setBusyUid(confirmDeleteMember.uid);
    try {
      await deleteMemberByAdmin(confirmDeleteMember.uid);
      setConfirmDeleteMember(null);
      await loadMembers();
    } finally {
      setBusyUid(null);
    }
  };

  const activeAlertsCount = alerts.filter((a) => a.status === 'active').length;

  return (
    <section className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t.adminTitle}</h1>
            <p className="text-sm text-slate-600">{t.adminSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadMembers()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-50 min-h-[42px] whitespace-nowrap self-start sm:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.gpsRetry}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-stone-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">{t.adminMembersCount}</div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
              {members.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-stone-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">{t.adminActiveAlertsCount}</div>
            <div className="text-2xl sm:text-3xl font-bold text-red-700 tabular-nums mt-1">
              {activeAlertsCount}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-stone-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4 sm:px-6">{t.adminColMember}</th>
                <th className="py-3.5 px-4">{t.adminColLocation}</th>
                <th className="py-3.5 px-4">{t.adminColPhone}</th>
                <th className="py-3.5 px-4">{t.adminColStatus}</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">{t.adminColActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {members.map((member) => {
                const isSelf = member.uid === currentAdminUid;
                const isActive = member.status === 'active';

                return (
                  <tr key={member.uid} className="hover:bg-stone-50/60">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="font-semibold text-slate-900">{member.displayName}</div>
                      <div className="text-xs text-slate-500">
                        {member.role === 'super_admin' ? t.roleSuperAdmin : t.roleMember}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-700">
                      {member.village}, {member.ward}
                    </td>
                    <td className="py-4 px-4">
                      <div className="inline-flex items-center gap-1.5 font-mono-tabular text-slate-900">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{member.phone || t.adminPhoneHidden}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-xs font-bold ${
                          isActive ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isActive ? t.statusMemberActive : t.statusMemberSuspended}
                      </span>
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right">
                      {!isSelf && (
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyUid === member.uid}
                            onClick={() => void handleToggleStatus(member)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 min-h-[36px] whitespace-nowrap"
                          >
                            {isActive ? (
                              <>
                                <Ban className="w-3.5 h-3.5 text-orange-700" />
                                <span>{t.adminSuspend}</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                                <span>{t.adminActivate}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={busyUid === member.uid}
                            onClick={() => setConfirmDeleteMember(member)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 min-h-[36px] whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.adminDeleteMember}</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {confirmDeleteMember && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full bg-white rounded-2xl p-6 space-y-4 border border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">{t.adminConfirmDeleteTitle}</h2>
            <p className="text-sm text-slate-600">
              {confirmDeleteMember.displayName} ({confirmDeleteMember.village}) —{' '}
              {t.adminConfirmDeleteBody}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMember(null)}
                disabled={busyUid === confirmDeleteMember.uid}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.confirmCancel}
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteMember()}
                disabled={busyUid === confirmDeleteMember.uid}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-700 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
              >
                {t.adminDeleteMember}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
