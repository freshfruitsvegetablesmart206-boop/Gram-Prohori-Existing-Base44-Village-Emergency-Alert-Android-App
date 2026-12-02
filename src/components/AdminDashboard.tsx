import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trash2, Ban, CheckCircle2, Phone, Settings, PhoneCall, Wrench, Plus, Pencil } from 'lucide-react';
import {
  AppSettings,
  DEFAULT_EMERGENCY_CONTACTS,
  EmergencyAlert,
  EmergencyContactCategory,
  EmergencyContactItem,
  EmergencyContactsConfig,
  IssueReport,
  Language,
  MemberWithAdminPii,
} from '../types';
import { translations } from '../i18n';
import {
  createEmergencyContactByAdmin,
  deleteEmergencyContactByAdmin,
  deleteIssueReportByAdmin,
  deleteMemberByAdmin,
  extractTimestampMillis,
  fetchAllIssueReportsForAdmin,
  fetchAllMembersForSuperAdmin,
  getAppSettings,
  getEmergencyContacts,
  saveAppSettingsByAdmin,
  saveEmergencyContactsByAdmin,
  seedDefaultEmergencyContactsByAdmin,
  subscribeEmergencyContactsList,
  updateEmergencyContactByAdmin,
  updateIssueReportByAdmin,
  updateMemberStatusByAdmin,
} from '../services/gramProhoriService';

interface AdminDashboardProps {
  currentAdminUid: string;
  alerts: EmergencyAlert[];
  lang: Language;
  onSettingsUpdated?: (next: AppSettings) => void;
  onContactsUpdated?: (next: EmergencyContactsConfig) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentAdminUid,
  alerts,
  lang,
  onSettingsUpdated,
  onContactsUpdated,
}) => {
  const t = translations[lang];
  const [members, setMembers] = useState<MemberWithAdminPii[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [confirmDeleteMember, setConfirmDeleteMember] = useState<MemberWithAdminPii | null>(null);

  const [settings, setSettings] = useState<AppSettings>({
    id: 'appSettings',
    communityName: 'গ্রাম প্রহরী (Gram Prohori)',
    sirenEnabled: true,
    defaultLang: 'bn',
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [contacts, setContacts] = useState<EmergencyContactsConfig>(DEFAULT_EMERGENCY_CONTACTS);
  const [savingContacts, setSavingContacts] = useState(false);
  const [contactsSaved, setContactsSaved] = useState(false);
  const [contactsError, setContactsError] = useState<string | null>(null);

  const [dynamicContacts, setDynamicContacts] = useState<EmergencyContactItem[]>([]);
  const [hasRemoteDynamic, setHasRemoteDynamic] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [contactCategory, setContactCategory] = useState<EmergencyContactCategory>('POLICE_STATION');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactLocation, setContactLocation] = useState('Madan Mohan Pur / Nawabganj, Dhaka');
  const [contactOrder, setContactOrder] = useState('10');
  const [savingDynamicContact, setSavingDynamicContact] = useState(false);
  const [dynamicContactMsg, setDynamicContactMsg] = useState<string | null>(null);
  const [dynamicContactErr, setDynamicContactErr] = useState<string | null>(null);

  const [issueReports, setIssueReports] = useState<IssueReport[]>([]);
  const [issueNotes, setIssueNotes] = useState<Record<string, string>>({});
  const [busyIssueId, setBusyIssueId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [list, loadedSettings, loadedContacts, loadedIssues] = await Promise.all([
        fetchAllMembersForSuperAdmin(),
        getAppSettings(),
        getEmergencyContacts(),
        fetchAllIssueReportsForAdmin(),
      ]);
      setMembers(list);
      setSettings(loadedSettings);
      setContacts(loadedContacts);
      setIssueReports(loadedIssues);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    const unsubDynamic = subscribeEmergencyContactsList((items, hasRemote) => {
      setDynamicContacts(items);
      setHasRemoteDynamic(hasRemote);
    });
    return () => unsubDynamic();
  }, [loadData]);

  const handleSetStatus = async (
    member: MemberWithAdminPii,
    nextStatus: 'active' | 'suspended'
  ) => {
    setBusyUid(member.uid);
    try {
      await updateMemberStatusByAdmin(member.uid, nextStatus);
      await loadData();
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
      await loadData();
    } finally {
      setBusyUid(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSaved(false);
    try {
      await saveAppSettingsByAdmin(settings);
      onSettingsUpdated?.(settings);
      setSettingsSaved(true);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContacts(true);
    setContactsSaved(false);
    setContactsError(null);
    try {
      await saveEmergencyContactsByAdmin(contacts);
      onContactsUpdated?.(contacts);
      setContactsSaved(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.errorTitle;
      setContactsError(msg === 'adminContactsInvalidPhone' ? t.adminContactsInvalidPhone : msg);
    } finally {
      setSavingContacts(false);
    }
  };

  const resetDynamicContactForm = () => {
    setEditingContactId(null);
    setContactCategory('POLICE_STATION');
    setContactName('');
    setContactPhone('');
    setContactLocation('Madan Mohan Pur / Nawabganj, Dhaka');
    setContactOrder(String(dynamicContacts.length + 1));
  };

  const handleSaveDynamicContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDynamicContact(true);
    setDynamicContactMsg(null);
    setDynamicContactErr(null);
    const parsedOrder = Number.parseInt(contactOrder, 10);
    const displayOrder = Number.isFinite(parsedOrder) ? parsedOrder : 10;

    try {
      if (editingContactId) {
        await updateEmergencyContactByAdmin(editingContactId, {
          name: contactName,
          phone: contactPhone,
          category: contactCategory,
          location: contactLocation,
          displayOrder,
        });
      } else {
        await createEmergencyContactByAdmin({
          name: contactName,
          phone: contactPhone,
          category: contactCategory,
          location: contactLocation,
          displayOrder,
        });
      }
      setDynamicContactMsg(t.adminContactSaved);
      resetDynamicContactForm();
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.errorTitle;
      if (msg === 'adminContactInvalidPhone') {
        setDynamicContactErr(t.adminContactInvalidPhone);
      } else if (msg === 'adminContactInvalidFields') {
        setDynamicContactErr(t.adminContactInvalidFields);
      } else {
        setDynamicContactErr(msg);
      }
    } finally {
      setSavingDynamicContact(false);
    }
  };

  const handleStartEditContact = (item: EmergencyContactItem) => {
    setEditingContactId(item.id);
    setContactCategory(item.category);
    setContactName(item.name);
    setContactPhone(item.phone);
    setContactLocation(item.location);
    setContactOrder(String(item.displayOrder ?? 10));
    setDynamicContactMsg(null);
    setDynamicContactErr(null);
  };

  const handleDeleteDynamicContact = async (contactId: string) => {
    setSavingDynamicContact(true);
    setDynamicContactMsg(null);
    setDynamicContactErr(null);
    try {
      await deleteEmergencyContactByAdmin(contactId);
      if (editingContactId === contactId) {
        resetDynamicContactForm();
      }
      setDynamicContactMsg(t.adminContactDeleted);
    } catch (err) {
      setDynamicContactErr(err instanceof Error ? err.message : t.errorTitle);
    } finally {
      setSavingDynamicContact(false);
    }
  };

  const handleSeedDefaultContacts = async () => {
    setSavingDynamicContact(true);
    setDynamicContactMsg(null);
    setDynamicContactErr(null);
    try {
      await seedDefaultEmergencyContactsByAdmin();
      setDynamicContactMsg(t.adminContactSaved);
    } catch (err) {
      setDynamicContactErr(err instanceof Error ? err.message : t.errorTitle);
    } finally {
      setSavingDynamicContact(false);
    }
  };

  const getCategoryLabel = (cat: EmergencyContactCategory): string => {
    switch (cat) {
      case 'POLICE_STATION':
        return t.contactsCatPolice;
      case 'FIRE_SERVICE':
        return t.contactsCatFire;
      case 'AMBULANCE':
        return t.contactsCatAmbulance;
      case 'HOSPITAL':
        return t.contactsCatHospital;
      default:
        return t.contactsCatOther;
    }
  };

  const pendingCount = members.filter((m) => m.status === 'pending').length;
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
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-50 min-h-[42px] whitespace-nowrap self-start sm:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.gpsRetry}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-stone-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">{t.adminMembersCount}</div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
              {members.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
            <div className="text-xs font-semibold text-amber-800">{t.adminPendingCount}</div>
            <div className="text-2xl sm:text-3xl font-bold text-amber-900 tabular-nums mt-1">
              {pendingCount}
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

      {/* Member Directory, Approvals & Private Phone Management */}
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
                const isPending = member.status === 'pending';
                const isActive = member.status === 'active';

                return (
                  <tr
                    key={member.uid}
                    className={isPending ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-stone-50/60'}
                  >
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
                          isActive
                            ? 'text-emerald-700'
                            : isPending
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {isActive
                          ? t.statusMemberActive
                          : isPending
                            ? t.statusMemberPending
                            : t.statusMemberSuspended}
                      </span>
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right">
                      {!isSelf && (
                        <div className="inline-flex items-center justify-end gap-2">
                          {isPending ? (
                            <>
                              <button
                                type="button"
                                disabled={busyUid === member.uid}
                                onClick={() => void handleSetStatus(member, 'active')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 min-h-[36px] whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{t.adminApprove}</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyUid === member.uid}
                                onClick={() => void handleSetStatus(member, 'suspended')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-300 bg-orange-50 text-xs font-semibold text-orange-800 hover:bg-orange-100 disabled:opacity-50 min-h-[36px] whitespace-nowrap"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                <span>{t.adminReject}</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={busyUid === member.uid}
                              onClick={() =>
                                void handleSetStatus(member, isActive ? 'suspended' : 'active')
                              }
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
                          )}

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

      {/* Super Admin App Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-700" />
          <h2 className="text-lg font-bold text-slate-900">{t.adminSettingsTitle}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="cfg-name" className="block text-sm font-semibold text-slate-800">
              {t.adminSettingsCommunityName}
            </label>
            <input
              id="cfg-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={settings.communityName}
              onChange={(e) => setSettings({ ...settings, communityName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-lang" className="block text-sm font-semibold text-slate-800">
              {t.adminSettingsDefaultLang}
            </label>
            <select
              id="cfg-lang"
              value={settings.defaultLang}
              onChange={(e) =>
                setSettings({ ...settings, defaultLang: e.target.value as 'bn' | 'en' })
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-3 text-sm font-medium text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.sirenEnabled}
            onChange={(e) => setSettings({ ...settings, sirenEnabled: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300"
          />
          <span>{t.adminSettingsSiren}</span>
        </label>

        {settingsSaved && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
            {t.adminSettingsSaved}
          </div>
        )}

        <button
          type="submit"
          disabled={savingSettings}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
        >
          {savingSettings ? t.saving : t.adminSettingsSave}
        </button>
      </form>

      {/* Super Admin Dynamic Emergency Contacts Manager */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-slate-900">{t.adminDynamicContactsTitle}</h2>
            </div>
            <p className="text-xs text-slate-600">{t.adminDynamicContactsSubtitle}</p>
          </div>

          {!hasRemoteDynamic && (
            <button
              type="button"
              disabled={savingDynamicContact}
              onClick={() => void handleSeedDefaultContacts()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-50 min-h-[40px] whitespace-nowrap self-start"
            >
              <Plus className="w-4 h-4" />
              <span>{t.adminContactSeedDefaultsBtn}</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSaveDynamicContact} className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="dc-cat" className="block text-xs font-bold text-slate-700">
                {t.adminContactCategoryLabel}
              </label>
              <select
                id="dc-cat"
                value={contactCategory}
                onChange={(e) => setContactCategory(e.target.value as EmergencyContactCategory)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
              >
                <option value="POLICE_STATION">{t.contactsCatPolice}</option>
                <option value="FIRE_SERVICE">{t.contactsCatFire}</option>
                <option value="AMBULANCE">{t.contactsCatAmbulance}</option>
                <option value="HOSPITAL">{t.contactsCatHospital}</option>
                <option value="OTHER">{t.contactsCatOther}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dc-name" className="block text-xs font-bold text-slate-700">
                {t.adminContactNameLabel}
              </label>
              <input
                id="dc-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dc-phone" className="block text-xs font-bold text-slate-700">
                {t.adminContactPhoneLabel}
              </label>
              <input
                id="dc-phone"
                type="tel"
                required
                minLength={3}
                maxLength={20}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="017XXXXXXXX / 02223355555"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular text-slate-900"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="dc-location" className="block text-xs font-bold text-slate-700">
                {t.adminContactLocationLabel}
              </label>
              <input
                id="dc-location"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={contactLocation}
                onChange={(e) => setContactLocation(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dc-order" className="block text-xs font-bold text-slate-700">
                {t.adminContactOrderLabel}
              </label>
              <input
                id="dc-order"
                type="number"
                min={0}
                max={1000}
                value={contactOrder}
                onChange={(e) => setContactOrder(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
              />
            </div>
          </div>

          {dynamicContactErr && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
              {dynamicContactErr}
            </div>
          )}

          {dynamicContactMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
              {dynamicContactMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={savingDynamicContact}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>
                {savingDynamicContact
                  ? t.saving
                  : editingContactId
                    ? t.adminContactSaveEditBtn
                    : t.adminContactAddBtn}
              </span>
            </button>

            {editingContactId && (
              <button
                type="button"
                onClick={resetDynamicContactForm}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.adminContactCancelEditBtn}
              </button>
            )}
          </div>
        </form>

        {dynamicContacts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dynamicContacts.map((item) => {
              const updatedMs = extractTimestampMillis(item.updatedAt);
              const updatedText = updatedMs ? new Date(updatedMs).toLocaleString() : '';
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                      {getCategoryLabel(item.category)} · #{item.displayOrder}
                    </div>
                    <div className="text-sm font-bold text-slate-900">{item.name}</div>
                    <div className="text-base font-extrabold font-mono-tabular text-slate-900">
                      {item.phone}
                    </div>
                    <div className="text-xs text-slate-500">{item.location}</div>
                    {updatedText && (
                      <div className="text-[11px] text-slate-400">
                        {t.contactsLastUpdatedLabel}: {updatedText}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEditContact(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 min-h-[36px]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{t.adminContactEditBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingDynamicContact}
                      onClick={() => void handleDeleteDynamicContact(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 min-h-[36px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.adminContactDeleteBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Super Admin Local Emergency Contacts Config */}
      <form
        onSubmit={handleSaveContacts}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <PhoneCall className="w-5 h-5 text-red-700" />
          <h2 className="text-lg font-bold text-slate-900">{t.adminContactsTitle}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ec-police-label" className="block text-sm font-semibold text-slate-800">
              {t.adminContactsPoliceLabel}
            </label>
            <input
              id="ec-police-label"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={contacts.policeStationLabel}
              onChange={(e) => setContacts({ ...contacts, policeStationLabel: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ec-police-phone" className="block text-sm font-semibold text-slate-800">
              {t.adminContactsPolicePhone}
            </label>
            <input
              id="ec-police-phone"
              type="tel"
              maxLength={20}
              value={contacts.policeStationPhone}
              onChange={(e) => setContacts({ ...contacts, policeStationPhone: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ec-fire-label" className="block text-sm font-semibold text-slate-800">
              {t.adminContactsFireLabel}
            </label>
            <input
              id="ec-fire-label"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={contacts.fireStationLabel}
              onChange={(e) => setContacts({ ...contacts, fireStationLabel: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ec-fire-phone" className="block text-sm font-semibold text-slate-800">
              {t.adminContactsFirePhone}
            </label>
            <input
              id="ec-fire-phone"
              type="tel"
              maxLength={20}
              value={contacts.fireStationPhone}
              onChange={(e) => setContacts({ ...contacts, fireStationPhone: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ec-amb-label" className="block text-sm font-semibold text-slate-800">
              {t.adminContactsAmbulanceLabel}
            </label>
            <input
              id="ec-amb-label"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={contacts.ambulanceLabel}
              onChange={(e) => setContacts({ ...contacts, ambulanceLabel: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ec-amb-phone" className="block text-sm font-semibold text-slate-800">
              {t.adminContactsAmbulancePhone}
            </label>
            <input
              id="ec-amb-phone"
              type="tel"
              maxLength={20}
              value={contacts.ambulancePhone}
              onChange={(e) => setContacts({ ...contacts, ambulancePhone: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="ec-amb2-phone" className="block text-sm font-semibold text-slate-800">
              {t.adminContactsSecondaryAmbulancePhone}
            </label>
            <input
              id="ec-amb2-phone"
              type="tel"
              maxLength={20}
              value={contacts.secondaryAmbulancePhone}
              onChange={(e) =>
                setContacts({ ...contacts, secondaryAmbulancePhone: e.target.value })
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        {contactsError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
            {contactsError}
          </div>
        )}

        {contactsSaved && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
            {t.adminContactsSaved}
          </div>
        )}

        <button
          type="submit"
          disabled={savingContacts}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
        >
          {savingContacts ? t.saving : t.adminContactsSave}
        </button>
      </form>

      {/* Super Admin Technical Issue Reports Moderation */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="w-5 h-5 text-slate-700" />
          <h2 className="text-lg font-bold text-slate-900">{t.adminIssuesTitle}</h2>
        </div>

        {issueReports.length === 0 ? (
          <p className="text-sm text-slate-500">{t.issueEmpty}</p>
        ) : (
          <div className="space-y-3">
            {issueReports.map((report) => {
              const isResolved = report.status === 'resolved';
              const noteDraft = issueNotes[report.id] ?? report.adminNote ?? '';
              return (
                <div
                  key={report.id}
                  className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{report.summary}</div>
                      <div className="text-xs text-slate-500">
                        {report.reporterName} · {report.platform} · {report.category}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        isResolved ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {isResolved ? t.issueStatusResolved : t.issueStatusOpen}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700">{report.details}</p>
                  {report.diagnostics && (
                    <div className="text-[11px] font-mono text-slate-500">
                      {report.diagnostics}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      maxLength={400}
                      value={noteDraft}
                      onChange={(e) =>
                        setIssueNotes((prev) => ({ ...prev, [report.id]: e.target.value }))
                      }
                      placeholder={t.adminIssueNotePlaceholder}
                      className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      disabled={busyIssueId === report.id}
                      onClick={() => {
                        setBusyIssueId(report.id);
                        void updateIssueReportByAdmin(
                          report.id,
                          isResolved ? 'open' : 'resolved',
                          noteDraft
                        )
                          .then(() => loadData())
                          .finally(() => setBusyIssueId(null));
                      }}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      {isResolved ? t.adminIssueReopenBtn : t.adminIssueResolveBtn}
                    </button>
                    <button
                      type="button"
                      disabled={busyIssueId === report.id}
                      onClick={() => {
                        setBusyIssueId(report.id);
                        void deleteIssueReportByAdmin(report.id)
                          .then(() => loadData())
                          .finally(() => setBusyIssueId(null));
                      }}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-red-200 bg-white text-red-700 text-xs font-semibold hover:bg-red-50 disabled:opacity-50 whitespace-nowrap"
                    >
                      {t.adminIssueDeleteBtn}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
