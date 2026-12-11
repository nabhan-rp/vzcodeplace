import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Scale,
  Send,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { UI_COPY, type Language } from '../data/i18n';
import { SEO_FAQ_ENTRIES } from '../data/seoCatalog';

type GuideTab = 'quickstart' | 'sso' | 'licensing' | 'submission';

interface DeveloperGuideSectionProps {
  lang: Language;
  onOpenSubmitDrawer: () => void;
  onOpenSso: () => void;
}

const QUICKSTART_SNIPPET = `npm install
cp .env.example .env
npm run dev -- --port 3000 --strictPort
npm run build`;

const SSO_SNIPPET = `const ISSUER = import.meta.env.VITE_VZ_ACCOUNTS_ORIGIN || 'https://accounts.vz.gay';
const CLIENT_ID = import.meta.env.VITE_VZ_CLIENT_ID || 'codeplace';

export async function startVzLogin() {
  const res = await fetch(\`\${ISSUER}/.well-known/openid-configuration\`);
  const oidc = await res.json();

  // Generate high-entropy code_verifier & SHA-256 code_challenge (S256)
  const verifierBytes = crypto.getRandomValues(new Uint8Array(64));
  const codeVerifier = btoa(String.fromCharCode(...verifierBytes))
    .replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
  const codeChallenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');

  const url = new URL(oidc.authorization_endpoint);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', CLIENT_ID);
  url.searchParams.set('redirect_uri', window.location.origin);
  url.searchParams.set('scope', 'openid profile email');
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  window.location.assign(url.toString());
}`;

export function DeveloperGuideSection({
  lang,
  onOpenSubmitDrawer,
  onOpenSso,
}: DeveloperGuideSectionProps) {
  const t = UI_COPY[lang].developerGuide;
  const [activeTab, setActiveTab] = useState<GuideTab>('quickstart');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
        copyTimerRef.current = null;
      }, 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const tabItems: { id: GuideTab; label: string; icon: typeof Terminal }[] = [
    { id: 'quickstart', label: t.tabs.quickstart, icon: Terminal },
    { id: 'sso', label: t.tabs.sso, icon: ShieldCheck },
    { id: 'licensing', label: t.tabs.licensing, icon: Scale },
    { id: 'submission', label: t.tabs.submission, icon: FileCheck2 },
  ];

  return (
    <section
      id="developer-guide"
      className="scroll-mt-20 pt-8 border-t border-slate-200 dark:border-[#232732] space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400">
            <BookOpen className="w-3.5 h-3.5" />
            <span>*.code.vz.gay · Docs</span>
          </div>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            {t.title}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            {t.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.title}
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#151922] border border-slate-200/80 dark:border-[#232732] self-start"
        >
          {tabItems.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#232938] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-6 sm:p-7 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] space-y-6">
        {activeTab === 'quickstart' && (
          <div className="space-y-6">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {t.quickstart.intro}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {t.quickstart.steps.map((step) => (
                <div
                  key={step.title}
                  className="p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#0E1117] border border-slate-200 dark:border-[#232732] space-y-2"
                >
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t.quickstart.snippetTitle}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('quickstart', QUICKSTART_SNIPPET)}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {copiedId === 'quickstart' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-2 p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                {QUICKSTART_SNIPPET}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'sso' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t.sso.intro}
              </p>
              <button
                type="button"
                onClick={onOpenSso}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t.sso.testSsoBtn}</span>
              </button>
            </div>

            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {t.sso.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{bullet}</span>
                </li>
              ))}
            </ul>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t.sso.snippetTitle}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('sso', SSO_SNIPPET)}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {copiedId === 'sso' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-2 p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                {SSO_SNIPPET}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'licensing' && (
          <div className="space-y-5">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {t.licensing.intro}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {t.licensing.tiers.map((tier) => (
                <div
                  key={tier.name}
                  className="p-5 rounded-xl bg-[#FAFAFA] dark:bg-[#0E1117] border border-slate-200 dark:border-[#232732] space-y-2.5"
                >
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {tier.name}
                  </div>
                  <div className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                    {tier.price}
                  </div>
                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {tier.limit}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tier.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'submission' && (
          <div className="space-y-6">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {t.submission.intro}
            </p>

            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {t.submission.checklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>

            <div>
              <button
                type="button"
                onClick={onOpenSubmitDrawer}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{t.submission.ctaBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Visible FAQ Block (Synced with FAQPage JSON-LD) */}
      <div className="pt-2 space-y-4">
        <div className="max-w-2xl">
          <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.faq.title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {t.faq.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEO_FAQ_ENTRIES.map((faq) => (
            <article
              key={faq.question.en}
              className="p-5 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] space-y-2"
            >
              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                {faq.question[lang]}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {faq.answer[lang]}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
