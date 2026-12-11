import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { useVzAuth } from '../auth/VzAuthProvider';
import { SUPPORT_EMAIL, SUPPORT_PORTAL_URL } from '../data/codeplaceCatalog';
import { UI_COPY, type Language } from '../data/i18n';
import type { CodeplaceItem, CodeplaceStack } from '../data/services';
import type { CodeplaceSubmission, SubmissionType } from '../hooks/useCodeplaceState';

interface SubmissionDrawerProps {
  isOpen: boolean;
  lang: Language;
  prefillItem: CodeplaceItem | null;
  onAddSubmission: (submission: CodeplaceSubmission) => void;
  onClose: () => void;
}

const STACK_OPTIONS: CodeplaceStack[] = [
  'react_ts',
  'cloudflare_edge',
  'nextjs_fullstack',
  'php_laravel',
];

export function SubmissionDrawer({
  isOpen,
  lang,
  prefillItem,
  onAddSubmission,
  onClose,
}: SubmissionDrawerProps) {
  const t = UI_COPY[lang];
  const copy = t.submissionDrawer;
  const { user, getAccessToken } = useVzAuth();

  const [mode, setMode] = useState<SubmissionType>('submit_code');
  const [projectTitle, setProjectTitle] = useState('');
  const [email, setEmail] = useState('');
  const [stack, setStack] = useState<CodeplaceStack>('react_ts');
  const [demoOrRepoUrl, setDemoOrRepoUrl] = useState('');
  const [licenseModel, setLicenseModel] = useState('Commercial Team');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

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
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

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
    setSubmittedSuccess(false);
  }, [isOpen, prefillItem, lang]);

  useEffect(() => {
    if (!isOpen || !user) return;
    const accountEmail = user.primaryEmail || user.vzMail || user.email || '';
    if (accountEmail) {
      setEmail((prev) => prev || accountEmail);
    }
  }, [isOpen, user]);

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

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedSuccess(false);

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
      const token = await getAccessToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!response.ok && response.status >= 400 && response.status < 500) {
        setErrorMsg(copy.validationError);
        setIsSubmitting(false);
        return;
      }
    } catch {
      // Offline / static preview fallback: record inquiry locally
    }

    const entry: CodeplaceSubmission = {
      id: `sub-${Date.now()}`,
      ...payload,
      submittedAt: Date.now(),
    };

    onAddSubmission(entry);
    setIsSubmitting(false);
    setSubmittedSuccess(true);
    setProjectTitle('');
    setDemoOrRepoUrl('');
    setNotes('');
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

          {submittedSuccess && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">{copy.successBannerTitle}</div>
                <div className="mt-0.5 text-xs opacity-90">{copy.successBannerMessage}</div>
              </div>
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
        </div>

        {/* Direct Contact Options */}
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
