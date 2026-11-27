import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  FileCode2,
  Link2,
  Scale,
  Terminal,
  X,
} from 'lucide-react';
import { CODEPLACE_DOMAIN } from '../data/codeplaceCatalog';
import { UI_COPY, type Language } from '../data/i18n';
import type { CodeplaceItem } from '../data/services';
import { ServiceIcon } from './ServiceIcon';

type DetailTab = 'overview' | 'readme' | 'license';

interface ServiceModalProps {
  item: CodeplaceItem | null;
  lang: Language;
  onClose: () => void;
  onLaunchDemo: (item: CodeplaceItem) => void;
  onRequestLicense: (item: CodeplaceItem) => void;
}

export function ServiceModal({
  item,
  lang,
  onClose,
  onLaunchDemo,
  onRequestLicense,
}: ServiceModalProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    setCopiedText(null);
    setActiveTab('overview');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    if (!item) return;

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
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [item, onClose]);

  if (!item) return null;

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedText(value);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedText(null);
        copyTimerRef.current = null;
      }, 1500);
    } catch {
      // Ignore clipboard error
    }
  };

  const isLive = item.status === 'live';
  const showStatusNotice = item.status === 'development' || item.status === 'coming_soon';
  const stackText = item.stackTags.map((s) => t.catalog.stacks[s]).join(' · ');
  const itemShareUrl = `https://${CODEPLACE_DOMAIN}/code/${item.slug}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="codeplace-detail-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#262C3A] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-slate-200 dark:border-[#232732] space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-[#1D222E] text-slate-800 dark:text-slate-100 flex items-center justify-center shrink-0">
                <ServiceIcon name={item.iconName} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2
                  id="codeplace-detail-title"
                  className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white"
                >
                  {item.name[lang]}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span
                    className={`font-medium ${
                      item.status === 'coming_soon'
                        ? 'text-violet-700 dark:text-violet-400'
                        : item.status === 'live'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {t.catalog.statuses[item.status]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{stackText}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-700 dark:text-slate-200 tabular-nums">
                    v{item.version}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.detailModal.close}
              className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Tab Switcher */}
          <div
            role="tablist"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#191D26] border border-slate-200/80 dark:border-[#262B38]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>{t.detailModal.tabs.overview}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'readme'}
              onClick={() => setActiveTab('readme')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'readme'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>{t.detailModal.tabs.readme}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'license'}
              onClick={() => setActiveTab('license')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'license'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{t.detailModal.tabs.license}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {activeTab === 'overview' && (
            <>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {item.description[lang]}
              </p>

              {showStatusNotice && (
                <div
                  className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed ${
                    item.status === 'coming_soon'
                      ? 'bg-violet-50/70 dark:bg-violet-950/25 border-violet-200 dark:border-violet-900/60 text-violet-950 dark:text-violet-200'
                      : 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900/60 text-amber-950 dark:text-amber-200'
                  }`}
                >
                  {item.status === 'coming_soon'
                    ? t.detailModal.comingSoonNotice
                    : t.detailModal.devNotice}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-[#232732]">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.detailModal.primaryDomainLabel}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm text-slate-900 dark:text-white truncate">
                      {item.primaryDomain}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.primaryDomain)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
                    >
                      {copiedText === item.primaryDomain ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{t.detailModal.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.detailModal.copy}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-[#232732]">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.detailModal.deploymentLabel}
                  </div>
                  <div className="mt-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    {item.deploymentTargets.join(' · ')}
                  </div>
                </div>

                {item.altDomains && item.altDomains.length > 0 && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-[#232732] sm:col-span-2">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.detailModal.altDomainsLabel}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                      {item.altDomains.join(' · ')}
                    </div>
                  </div>
                )}

                {item.sponsor && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-[#232732] sm:col-span-2">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.detailModal.sponsorLabel}
                    </div>
                    <a
                      href={`https://${item.sponsor}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-mono text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <span>{item.sponsor}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.detailModal.architectureLabel}
                </h3>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item.architectureNotes[lang]}
                </p>
              </div>

              {item.highlights.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.detailModal.highlightsLabel}
                  </h3>
                  <div className="mt-2 space-y-2.5">
                    {item.highlights.map((hl, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232732]"
                      >
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {hl.label[lang]}
                        </div>
                        <div className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {hl.value[lang]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {item.clientDomainPatterns && item.clientDomainPatterns.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.detailModal.patternsLabel}
                  </h3>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.clientDomainPatterns.map((pattern) => (
                      <div
                        key={pattern}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232732]"
                      >
                        <span className="font-mono text-xs text-slate-800 dark:text-slate-200 break-all">
                          {pattern}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(pattern)}
                          className="text-xs text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer shrink-0"
                          aria-label={`${t.detailModal.copy} ${pattern}`}
                        >
                          {copiedText === pattern ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'readme' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.detailModal.readmeOverviewTitle}
                </h3>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {item.readme.overview[lang]}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.detailModal.readmeRequirementsTitle}
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {item.readme.requirements.map((req) => (
                    <li key={req} className="font-mono text-xs">
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.detailModal.readmeEnvTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.readme.envTemplate)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    {copiedText === item.readme.envTemplate ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{t.detailModal.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.detailModal.copy}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-2 p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                  {item.readme.envTemplate}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.detailModal.readmeQuickstartTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.readme.quickstartCommands)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    {copiedText === item.readme.quickstartCommands ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{t.detailModal.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.detailModal.copy}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-2 p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                  {item.readme.quickstartCommands}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'license' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.detailModal.licenseIntro}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {item.licenseTiers.map((tier) => (
                  <div
                    key={tier.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-[#0E1117] border border-slate-200 dark:border-[#232732] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {tier.name[lang]}
                      </div>
                      <div className="mt-1 font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                        {tier.priceLabel[lang]}
                      </div>
                      <div className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {tier.projectsLimit[lang]}
                      </div>
                      <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {tier.summary[lang]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequestLicense(item);
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors cursor-pointer"
                >
                  {t.detailModal.requestLicenseBtn}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:px-6 border-t border-slate-200 dark:border-[#232732] bg-slate-50 dark:bg-[#0E1117] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleCopy(itemShareUrl)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white hover:bg-slate-100 dark:bg-[#161B24] dark:hover:bg-[#1E2430] border border-slate-200 dark:border-[#2A303E] rounded-lg transition-colors cursor-pointer"
          >
            {copiedText === itemShareUrl ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.detailModal.linkCopied}</span>
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5" />
                <span>{t.detailModal.copyLink}</span>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white hover:bg-slate-100 dark:bg-[#1E232F] dark:hover:bg-[#272D3C] border border-slate-200 dark:border-[#2A303E] rounded-lg transition-colors cursor-pointer"
            >
              {t.detailModal.close}
            </button>

          {isLive && (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchDemo(item);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-200/80 hover:bg-slate-200 dark:bg-[#1D222F] dark:hover:bg-[#262D3E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>{t.detailModal.previewDemoBtn}</span>
              </button>

              <a
                href={item.launchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.detailModal.openExternalBtn}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
