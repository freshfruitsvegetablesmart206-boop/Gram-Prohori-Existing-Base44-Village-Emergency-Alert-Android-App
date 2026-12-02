import React, { useEffect, useState } from 'react';
import { Bot, Send, ShieldAlert, Wrench, CheckCircle2, Clock } from 'lucide-react';
import {
  IssueCategory,
  IssueReport,
  Language,
  MemberPublicProfile,
} from '../types';
import { translations } from '../i18n';
import {
  askGramProhoriAiAssistant,
  createIssueReport,
  subscribeOwnIssueReports,
} from '../services/gramProhoriService';

interface AiAssistantPanelProps {
  profile: MemberPublicProfile;
  isSuperAdmin: boolean;
  lang: Language;
  gpsHasFix: boolean;
}

interface ChatTurn {
  id: string;
  sender: 'user' | 'assistant' | 'error';
  text: string;
}

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({
  profile,
  isSuperAdmin,
  lang,
  gpsHasFix,
}) => {
  const t = translations[lang];
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const [category, setCategory] = useState<IssueCategory>('PUSH_NOTIFICATION');
  const [summary, setSummary] = useState('');
  const [details, setDetails] = useState('');
  const [submittingIssue, setSubmittingIssue] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [issueSuccess, setIssueSuccess] = useState(false);
  const [ownReports, setOwnReports] = useState<IssueReport[]>([]);

  useEffect(() => {
    const unsub = subscribeOwnIssueReports(profile.uid, (items) => {
      setOwnReports(items);
    });
    return () => unsub();
  }, [profile.uid]);

  const sanitizedDiagnostics = `platform=web,status=${profile.status},gpsFix=${gpsHasFix},lang=${lang}`;

  const quickPrompts =
    lang === 'bn'
      ? [
          'লক স্ক্রিনে জরুরি পুশ অ্যালার্ম না এলে কী করব?',
          'নতুন সদস্য অনুমোদন ও জরুরি বাটন কীভাবে কাজ করে?',
          ...(isSuperAdmin
            ? ['সুপার অ্যাডমিন হিসেবে FCM ও নতুন সদস্য সমস্যা কীভাবে যাচাই করব?']
            : []),
        ]
      : [
          'How do I fix delayed lock-screen push notifications on Android?',
          'How do emergency alerts and member approval work?',
          ...(isSuperAdmin
            ? ['As Super Admin, how do I diagnose FCM delivery or member registration issues?']
            : []),
        ];

  const handleAsk = async (promptText?: string) => {
    const textToSend = (promptText ?? question).trim();
    if (textToSend.length < 2 || asking) return;

    setAsking(true);
    if (!promptText) {
      setQuestion('');
    }

    const userTurnId = `u_${Date.now()}`;
    setTurns((prev) => [...prev, { id: userTurnId, sender: 'user', text: textToSend }]);

    try {
      const res = await askGramProhoriAiAssistant({
        question: textToSend,
        lang,
        diagnostics: sanitizedDiagnostics,
      });
      setTurns((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, sender: 'assistant', text: res.answer },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.errorTitle;
      setTurns((prev) => [...prev, { id: `e_${Date.now()}`, sender: 'error', text: msg }]);
    } finally {
      setAsking(false);
    }
  };

  const handleSubmitIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssueError(null);
    setIssueSuccess(false);
    setSubmittingIssue(true);
    try {
      await createIssueReport({
        uid: profile.uid,
        reporterName: profile.displayName,
        category,
        summary,
        details,
        diagnostics: sanitizedDiagnostics,
      });
      setSummary('');
      setDetails('');
      setIssueSuccess(true);
    } catch (err) {
      setIssueError(err instanceof Error ? err.message : t.errorTitle);
    } finally {
      setSubmittingIssue(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* AI Assistant Conversation Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Bot className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-slate-900">{t.aiTitle}</h1>
              <p className="text-sm text-slate-600">{t.aiSubtitle}</p>
            </div>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1.5 rounded-lg self-start ${
              isSuperAdmin
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            {isSuperAdmin ? t.aiRoleAdminBadge : t.aiRoleMemberBadge}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{t.aiSecurityNotice}</span>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500">{t.aiQuickPromptsLabel}</div>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={asking}
                onClick={() => void handleAsk(prompt)}
                className="text-left text-xs font-semibold px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50/60 text-emerald-900 hover:bg-emerald-100 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {turns.length > 0 && (
          <div className="space-y-3 max-h-96 overflow-y-auto p-3 rounded-xl bg-stone-50 border border-slate-200">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`p-3.5 rounded-xl text-sm whitespace-pre-wrap ${
                  turn.sender === 'user'
                    ? 'bg-slate-900 text-white ml-6'
                    : turn.sender === 'error'
                      ? 'bg-red-50 border border-red-200 text-red-900 mr-6'
                      : 'bg-white border border-slate-200 text-slate-800 mr-6'
                }`}
              >
                {turn.text}
              </div>
            ))}
            {asking && (
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-500 mr-6">
                {t.aiThinking}
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAsk();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={800}
            placeholder={t.aiInputPlaceholder}
            className="flex-1 min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
          <button
            type="submit"
            disabled={asking || question.trim().length < 2}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{asking ? t.aiThinking : t.aiSendBtn}</span>
          </button>
        </form>
      </div>

      {/* Technical Issue Report Submission + Own History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmitIssue}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-slate-700" />
            <h2 className="text-lg font-bold text-slate-900">{t.issueSectionTitle}</h2>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="issue-cat" className="block text-sm font-semibold text-slate-800">
              {t.issueCategoryLabel}
            </label>
            <select
              id="issue-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as IssueCategory)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="PUSH_NOTIFICATION">Push Notification / Lock-Screen Alarm</option>
              <option value="LOGIN_APPROVAL">Login / Email Verification / Approval</option>
              <option value="LOCATION_GPS">Location / GPS</option>
              <option value="CONTACTS_DIALER">Emergency Contacts / Dialer</option>
              <option value="UI_BUG">Screen Layout / Language Issue</option>
              <option value="OTHER">Other Technical Issue</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="issue-sum" className="block text-sm font-semibold text-slate-800">
              {t.issueSummaryLabel}
            </label>
            <input
              id="issue-sum"
              type="text"
              required
              minLength={5}
              maxLength={120}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={t.issueSummaryPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="issue-det" className="block text-sm font-semibold text-slate-800">
              {t.issueDetailsLabel}
            </label>
            <textarea
              id="issue-det"
              required
              minLength={5}
              maxLength={1000}
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={t.issueDetailsPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          {issueError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
              {issueError}
            </div>
          )}

          {issueSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
              {t.issueSubmittedSuccess}
            </div>
          )}

          <button
            type="submit"
            disabled={submittingIssue}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            {submittingIssue ? t.saving : t.issueSubmitBtn}
          </button>
        </form>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">{t.issueOwnHistoryTitle}</h2>
          {ownReports.length === 0 ? (
            <p className="text-sm text-slate-500">{t.issueEmpty}</p>
          ) : (
            <div className="space-y-3">
              {ownReports.map((item) => {
                const isResolved = item.status === 'resolved';
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{item.summary}</span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                          isResolved ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isResolved ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{isResolved ? t.issueStatusResolved : t.issueStatusOpen}</span>
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{item.category}</div>
                    <p className="text-xs text-slate-700">{item.details}</p>
                    {item.adminNote && (
                      <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                        {item.adminNote}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
