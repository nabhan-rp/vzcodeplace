import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Download,
  Lock,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { SUPPORT_EMAIL, SUPPORT_PORTAL_URL } from '../data/codeplaceCatalog';
import { UI_COPY, type Language } from '../data/i18n';
import type { CodeplaceItem, CodeplaceStack } from '../data/services';
import type { CodeplaceSubmission, SubmissionType } from '../hooks/useCodeplaceState';

interface SubmissionDrawerProps {
  isOpen: boolean;
  lang: Language;
  prefillItem: CodeplaceItem | null;
  submissions: CodeplaceSubmission[];
  onAddSubmission: (submission: CodeplaceSubmission) => void;
  onClose: () => void;
}

interface AdminD1Row {
  id: string;
  submission_type: string;
  project_title: string;
  contact_email: string;
  primary_stack: string;
  demo_or_repo_url: string;
  license_model: string;
  notes: string;
  created_at: string;
}

type DrawerTab = 'form' | 'queue';

const STACK_OPTIONS: CodeplaceStack[] = [
  'react_ts',
  'cloudflare_edge',
  'nextjs_fullstack',
  'php_laravel',
];

function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SubmissionDrawer({
  isOpen,
  lang,
  prefillItem,
  submissions,
  onAddSubmission,
  onClose,
}: SubmissionDrawerProps) {
  const t = UI_COPY[lang];
  const copy = t.submissionDrawer;

  const [drawerTab, setDrawerTab] = useState<DrawerTab>('form');
  const [mode, setMode] = useState<SubmissionType>('submit_code');
  const [projectTitle, setProjectTitle] = useState('');
  const [email, setEmail] = useState('');
  const [stack, setStack] = useState<CodeplaceStack>('react_ts');
  const [demoOrRepoUrl, setDemoOrRepoUrl] = useState('');
  const [licenseModel, setLicenseModel] = useState('Commercial Team');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastDelivery, setLastDelivery] = useState<{
    mode: 'edge' | 'local';
    savedToD1: boolean;
    channels: string[];
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin D1 Queue state (Bearer token strictly kept in memory, never localStorage)
  const [adminToken, setAdminToken] = useState('');
  const [adminRows, setAdminRows] = useState<AdminD1Row[] | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [isLoadingQueue, setIsLoadingQueue] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setAdminToken('');
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    setDrawerTab('form');
    if (prefillItem) {
      setMode('custom_request');
      setProjectTitle(prefillItem.name[lang]);
      setStack(prefillItem.stackTags[0] ?? 'react_ts');
      setDemoOrRepoUrl(prefillItem.launchUrl);
      setLicenseModel(prefillItem.licenseTiers[1]?.name[lang] ?? 'Commercial Team');
      setNotes(
        lang === 'id'
          ? `Permintaan lisensi / kustomisasi untuk ${prefillItem.name[lang]} (${prefillItem.primaryDomain}).`
          : `License / customization inquiry for ${prefillItem.name[lang]} (${prefillItem.primaryDomain}).`
      );
    } else {
      setErrorMsg(null);
    }
    setLastDelivery(null);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, prefillItem, lang, onClose]);

  const mailtoHref = useMemo(() => {
    const subjectTitle = projectTitle.trim() || 'VZ Codeplace Submission';
    const subject = `[VZ Codeplace] ${mode === 'custom_request' ? 'Custom Request' : 'Code Listing'}: ${subjectTitle}`;
    const bodyLines = [
      `Type: ${mode}`,
      `Project: ${projectTitle.trim() || '-'}`,
      `Contact Email: ${email.trim() || '-'}`,
      `Stack: ${t.catalog.stacks[stack]}`,
      `License: ${licenseModel}`,
      `Demo/Repo URL: ${demoOrRepoUrl.trim() || '-'}`,
      '',
      'Notes:',
      notes.trim() || '-',
    ];
    const recipient = SUPPORT_EMAIL.replace(/[\r\n\s]+/g, '');
    return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
  }, [projectTitle, mode, email, stack, licenseModel, demoOrRepoUrl, notes, t.catalog.stacks]);

  const exportRows = useMemo(() => {
    if (adminRows && adminRows.length > 0) {
      return adminRows.map((r) => ({
        id: r.id,
        type: r.submission_type,
        projectTitle: r.project_title,
        email: r.contact_email,
        stack: r.primary_stack,
        demoOrRepoUrl: r.demo_or_repo_url,
        licenseModel: r.license_model,
        notes: r.notes,
        timestamp: r.created_at,
      }));
    }
    return submissions.map((s) => ({
      id: s.id,
      type: s.type,
      projectTitle: s.projectTitle,
      email: s.email,
      stack: s.stack,
      demoOrRepoUrl: s.demoOrRepoUrl,
      licenseModel: s.licenseModel,
      notes: s.notes,
      timestamp: new Date(s.submittedAt).toISOString(),
    }));
  }, [adminRows, submissions]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLastDelivery(null);

    const trimmedTitle = projectTitle.trim();
    const trimmedEmail = email.trim();
    const trimmedUrl = demoOrRepoUrl.trim();
    const trimmedNotes = notes.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (trimmedTitle.length < 3 || !emailRegex.test(trimmedEmail) || trimmedNotes.length < 10) {
      setErrorMsg(copy.validationError);
      return;
    }

    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol !== 'https:') {
          setErrorMsg(copy.urlValidationError);
          return;
        }
      } catch {
        setErrorMsg(copy.urlValidationError);
        return;
      }
    }

    setIsSubmitting(true);
    let syncedToEdge = false;
    let savedToD1 = false;
    let notifiedChannels: string[] = [];

    const payload = {
      type: mode,
      projectTitle: trimmedTitle,
      email: trimmedEmail,
      stack,
      demoOrRepoUrl: trimmedUrl,
      licenseModel,
      notes: trimmedNotes,
    };

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          savedToD1?: boolean;
          notifiedChannels?: string[];
        };
        syncedToEdge = true;
        savedToD1 = Boolean(data.savedToD1);
        notifiedChannels = Array.isArray(data.notifiedChannels) ? data.notifiedChannels : [];
      }
    } catch {
      // Static preview fallback without edge backend
    }

    const entry: CodeplaceSubmission = {
      id: `sub-${Date.now()}`,
      ...payload,
      submittedAt: Date.now(),
      syncedToEdge,
      savedToD1,
      notifiedChannels,
    };

    onAddSubmission(entry);
    setIsSubmitting(false);
    setLastDelivery({
      mode: syncedToEdge ? 'edge' : 'local',
      savedToD1,
      channels: notifiedChannels,
    });
    setProjectTitle('');
    setDemoOrRepoUrl('');
    setNotes('');
  };

  const handleLoadAdminQueue = async (e: FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    const trimmedToken = adminToken.trim();
    if (!trimmedToken) {
      setAdminError(copy.adminUnauthorized);
      return;
    }

    setIsLoadingQueue(true);
    try {
      const res = await fetch('/api/submissions', {
        headers: {
          Authorization: `Bearer ${trimmedToken}`,
        },
      });
      if (!res.ok) {
        setAdminError(copy.adminUnauthorized);
        setAdminRows(null);
      } else {
        const data = (await res.json()) as { submissions?: AdminD1Row[] };
        setAdminRows(Array.isArray(data.submissions) ? data.submissions : []);
      }
    } catch {
      setAdminError(copy.adminUnauthorized);
    } finally {
      setIsLoadingQueue(false);
    }
  };

  const handleExportJson = () => {
    triggerFileDownload(
      `vz-codeplace-submissions-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(exportRows, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleExportCsv = () => {
    const header = [
      'id',
      'type',
      'projectTitle',
      'email',
      'stack',
      'demoOrRepoUrl',
      'licenseModel',
      'notes',
      'timestamp',
    ];
    const lines = [
      header.join(','),
      ...exportRows.map((row) =>
        [
          sanitizeCsvCell(row.id),
          sanitizeCsvCell(row.type),
          sanitizeCsvCell(row.projectTitle),
          sanitizeCsvCell(row.email),
          sanitizeCsvCell(row.stack),
          sanitizeCsvCell(row.demoOrRepoUrl),
          sanitizeCsvCell(row.licenseModel),
          sanitizeCsvCell(row.notes),
          sanitizeCsvCell(row.timestamp),
        ].join(',')
      ),
    ];
    triggerFileDownload(
      `vz-codeplace-submissions-${new Date().toISOString().slice(0, 10)}.csv`,
      lines.join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full overflow-y-auto bg-white dark:bg-[#101319] border-l border-slate-200 dark:border-[#232732] shadow-2xl p-5 sm:p-7 flex flex-col justify-between gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-[#232732]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h2
                  id="submission-drawer-title"
                  className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                >
                  {copy.title}
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {copy.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Tabs: Form vs Queue & Export */}
          <div
            role="tablist"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#171B24] border border-slate-200/80 dark:border-[#242A38]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={drawerTab === 'form'}
              onClick={() => setDrawerTab('form')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                drawerTab === 'form'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {copy.tabForm}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={drawerTab === 'queue'}
              onClick={() => setDrawerTab('queue')}
              className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                drawerTab === 'queue'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{copy.tabQueue}</span>
              <span className="font-mono text-[11px] opacity-70 tabular-nums">
                {exportRows.length}
              </span>
            </button>
          </div>

          {drawerTab === 'form' ? (
            <>
              {/* Mode Toggle */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#171B24] border border-slate-200/80 dark:border-[#242A38]">
                <button
                  type="button"
                  onClick={() => setMode('submit_code')}
                  aria-pressed={mode === 'submit_code'}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'submit_code'
                      ? 'bg-white dark:bg-[#242A37] text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {copy.modeSubmit}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('custom_request')}
                  aria-pressed={mode === 'custom_request'}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'custom_request'
                      ? 'bg-white dark:bg-[#242A37] text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {copy.modeRequest}
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs sm:text-sm text-rose-800 dark:text-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              {lastDelivery && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-1.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold">{copy.successBannerTitle}</div>
                      <div className="mt-0.5 text-xs opacity-90">
                        {lastDelivery.mode === 'edge'
                          ? copy.successBannerEdge
                          : copy.successBannerLocal}
                      </div>
                    </div>
                  </div>
                  {lastDelivery.mode === 'edge' && (
                    <div className="pl-6 text-xs font-mono opacity-90 space-y-0.5">
                      <div>
                        {copy.deliveryD1Label}: {lastDelivery.savedToD1 ? 'OK' : 'Local fallback'}
                      </div>
                      <div>
                        {copy.deliveryChannelsLabel}:{' '}
                        {lastDelivery.channels.length > 0
                          ? lastDelivery.channels.join(', ')
                          : copy.deliveryNoneLabel}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="sub-project-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    {copy.fieldProjectTitle}
                  </label>
                  <input
                    id="sub-project-title"
                    type="text"
                    required
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder={copy.fieldProjectPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sub-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    {copy.fieldEmail}
                  </label>
                  <input
                    id="sub-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.fieldEmailPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="sub-stack"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      {copy.fieldStack}
                    </label>
                    <select
                      id="sub-stack"
                      value={stack}
                      onChange={(e) => setStack(e.target.value as CodeplaceStack)}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                    >
                      {STACK_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {t.catalog.stacks[opt]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="sub-license"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      {copy.fieldLicense}
                    </label>
                    <select
                      id="sub-license"
                      value={licenseModel}
                      onChange={(e) => setLicenseModel(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-xl bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                    >
                      <option value="Personal / Self-Hosted">Personal / Self-Hosted</option>
                      <option value="Commercial Team">Commercial Team</option>
                      <option value="Extended / Agency">Extended / Agency</option>
                      <option value="Custom Build">Custom Build</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sub-url"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    {copy.fieldUrl}
                  </label>
                  <input
                    id="sub-url"
                    type="url"
                    value={demoOrRepoUrl}
                    onChange={(e) => setDemoOrRepoUrl(e.target.value)}
                    placeholder={copy.fieldUrlPlaceholder}
                    className="w-full px-3.5 py-2.5 font-mono text-xs sm:text-sm rounded-xl bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sub-notes"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    {copy.fieldNotes}
                  </label>
                  <textarea
                    id="sub-notes"
                    rows={4}
                    required
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={copy.fieldNotesPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-xl transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? copy.submitting : copy.submitButton}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-5">
              {/* Export Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#232732]">
                <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {copy.recentSubmissionsTitle}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={exportRows.length === 0}
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A303E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C212D] disabled:opacity-40 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{copy.exportCsvBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={exportRows.length === 0}
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A303E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C212D] disabled:opacity-40 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{copy.exportJsonBtn}</span>
                  </button>
                </div>
              </div>

              {exportRows.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {copy.queueEmpty}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {exportRows.map((row) => (
                    <div
                      key={row.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232732] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white truncate">
                          {row.projectTitle}
                        </span>
                        <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400 shrink-0">
                          {row.type === 'custom_request' ? copy.modeRequest : copy.modeSubmit}
                        </span>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">
                        {row.email} · {row.stack} · {row.licenseModel}
                      </div>
                      {row.demoOrRepoUrl && (
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {row.demoOrRepoUrl}
                        </div>
                      )}
                      <p className="text-slate-500 dark:text-slate-400 line-clamp-2">
                        {row.notes}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Admin D1 Queue Loader */}
              <div className="pt-4 border-t border-slate-200 dark:border-[#232732] space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{copy.adminQueueTitle}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {copy.adminQueueHint}
                </p>

                {adminError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200"
                  >
                    {adminError}
                  </div>
                )}

                <form onSubmit={handleLoadAdminQueue} className="flex items-center gap-2">
                  <input
                    type="password"
                    value={adminToken}
                    onChange={(e) => setAdminToken(e.target.value)}
                    placeholder={copy.adminTokenPlaceholder}
                    autoComplete="off"
                    className="flex-1 min-w-0 px-3 py-2 font-mono text-xs rounded-lg bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="submit"
                    disabled={isLoadingQueue}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isLoadingQueue ? copy.loadingQueueBtn : copy.loadQueueBtn}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Direct Fallback Links: support.vz.gay + mailto: */}
        <div className="pt-4 border-t border-slate-200 dark:border-[#232732] space-y-2.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {copy.directFallbackTitle}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={SUPPORT_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A303E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C212D] transition-colors whitespace-nowrap"
            >
              <span>{copy.openSupportBtn}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={mailtoHref}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A303E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C212D] transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{copy.openMailtoBtn}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
