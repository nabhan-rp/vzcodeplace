import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Info,
  Monitor,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { UI_COPY, type Language } from '../data/i18n';
import type { CodeplaceItem } from '../data/services';

type ViewportSize = 'desktop' | 'tablet' | 'mobile';

interface LiveDemoModalProps {
  item: CodeplaceItem | null;
  lang: Language;
  onClose: () => void;
}

export function LiveDemoModal({ item, lang, onClose }: LiveDemoModalProps) {
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [copied, setCopied] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const t = UI_COPY[lang];

  useEffect(() => {
    setViewport('desktop');
    setCopied(false);
    setIframeLoaded(false);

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
    };
  }, [item, onClose]);

  if (!item) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(item.launchUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const frameWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-demo-modal-title"
      className="fixed inset-0 z-50 flex flex-col bg-black/70 backdrop-blur-xs p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1280px] h-full mx-auto flex flex-col rounded-2xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#262C3A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Launcher Toolbar */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-[#232732] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.demoLauncher.title}
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <h2
                id="live-demo-modal-title"
                className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate"
              >
                {item.name[lang]}
              </h2>
              <span className="font-mono text-xs text-blue-600 dark:text-blue-400 truncate hidden sm:inline">
                {item.primaryDomain}
              </span>
            </div>
          </div>

          {/* Viewport Switcher */}
          <div
            role="group"
            aria-label="Viewport"
            className="hidden md:inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#191D26] border border-slate-200/80 dark:border-[#262B38]"
          >
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-pressed={viewport === 'desktop'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewport === 'desktop'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>{t.demoLauncher.viewportDesktop}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              aria-pressed={viewport === 'tablet'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewport === 'tablet'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span>{t.demoLauncher.viewportTablet}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-pressed={viewport === 'mobile'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewport === 'mobile'
                  ? 'bg-white dark:bg-[#242A37] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{t.demoLauncher.viewportMobile}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-[#1E232F] dark:hover:bg-[#272D3C] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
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

            <a
              href={item.launchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.demoLauncher.openNewTab}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.demoLauncher.close}
              className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cross-Origin Frame Fallback Guidance */}
        <div className="px-4 sm:px-5 py-2 bg-slate-50 dark:bg-[#0E1117] border-b border-slate-200 dark:border-[#232732] flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <Info className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>{t.demoLauncher.frameNotice}</span>
        </div>

        {/* Interactive Viewport Area */}
        <div className="flex-1 bg-slate-100 dark:bg-[#0B0D11] p-3 sm:p-5 overflow-hidden flex items-stretch justify-center">
          <div
            className={`w-full ${frameWidthClass} h-full bg-white dark:bg-[#13161C] rounded-xl border border-slate-200 dark:border-[#262C3A] overflow-hidden relative transition-all duration-200`}
          >
            {!iframeLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pointer-events-none">
                <span>{t.demoLauncher.loadingText}</span>
              </div>
            )}
            <iframe
              title={`${item.name[lang]} (${item.primaryDomain})`}
              src={item.launchUrl}
              onLoad={() => setIframeLoaded(true)}
              className="w-full h-full border-0 relative z-10 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
