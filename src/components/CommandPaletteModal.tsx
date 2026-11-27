import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Gamepad2,
  Globe,
  LayoutGrid,
  Search,
  Send,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  APP_HUB_URL,
  CODEPLACE_CATALOG,
  MAIN_PORTAL_URL,
  PLAY_HUB_URL,
} from '../data/codeplaceCatalog';
import { UI_COPY, type Language } from '../data/i18n';
import type { CodeplaceItem } from '../data/services';
import { ServiceIcon } from './ServiceIcon';

interface CommandPaletteModalProps {
  isOpen: boolean;
  lang: Language;
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (id: string) => void;
  onInspectItem: (item: CodeplaceItem) => void;
  onLaunchDemo: (item: CodeplaceItem) => void;
  onOpenSubmitDrawer: () => void;
  onOpenSso: () => void;
  onClose: () => void;
}

type PaletteEntry =
  | {
      kind: 'command';
      id: string;
      label: string;
      meta: string;
      icon: 'submit' | 'portal' | 'app' | 'play' | 'sso';
      external?: boolean;
      run: () => void;
    }
  | {
      kind: 'item';
      id: string;
      item: CodeplaceItem;
    };

export function CommandPaletteModal({
  isOpen,
  lang,
  isBookmarked,
  onToggleBookmark,
  onInspectItem,
  onLaunchDemo,
  onOpenSubmitDrawer,
  onOpenSso,
  onClose,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    setQuery('');
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = prevOverflow;
      window.cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  const results = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();

    const commands: PaletteEntry[] = [
      {
        kind: 'command',
        id: 'cmd-submit',
        label: t.palette.openSubmission,
        meta: 'codeplace.vz.gay',
        icon: 'submit',
        run: () => {
          onClose();
          onOpenSubmitDrawer();
        },
      },
      {
        kind: 'command',
        id: 'cmd-portal',
        label: t.palette.openMainPortal,
        meta: 'vz.gay',
        icon: 'portal',
        external: true,
        run: () => {
          window.open(MAIN_PORTAL_URL, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        kind: 'command',
        id: 'cmd-app',
        label: t.palette.openAppHub,
        meta: 'app.vz.gay',
        icon: 'app',
        external: true,
        run: () => {
          window.open(APP_HUB_URL, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        kind: 'command',
        id: 'cmd-play',
        label: t.palette.openPlayHub,
        meta: 'play.vz.gay',
        icon: 'play',
        external: true,
        run: () => {
          window.open(PLAY_HUB_URL, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        kind: 'command',
        id: 'cmd-sso',
        label: t.palette.openSso,
        meta: 'accounts.vz.gay',
        icon: 'sso',
        run: () => {
          onClose();
          onOpenSso();
        },
      },
    ];

    const matchedItems = CODEPLACE_CATALOG.filter((item) => {
      if (!q) return true;
      const haystack = [
        item.name[lang],
        item.primaryDomain,
        item.shortType[lang],
        item.description[lang],
        ...item.stackTags.map((s) => t.catalog.stacks[s]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
      .sort((a, b) => {
        const aStar = isBookmarked(a.id) ? 1 : 0;
        const bStar = isBookmarked(b.id) ? 1 : 0;
        if (aStar !== bStar) return bStar - aStar;
        const aLive = a.status === 'live' ? 1 : 0;
        const bLive = b.status === 'live' ? 1 : 0;
        return bLive - aLive;
      })
      .map<PaletteEntry>((item) => ({
        kind: 'item',
        id: item.id,
        item,
      }));

    const matchedCommands = q
      ? commands.filter(
          (cmd) =>
            cmd.kind === 'command' &&
            `${cmd.label} ${cmd.meta}`.toLowerCase().includes(q)
        )
      : commands;

    return [...matchedItems, ...matchedCommands];
  }, [
    query,
    lang,
    isBookmarked,
    t.catalog.stacks,
    t.palette,
    onOpenSubmitDrawer,
    onOpenSso,
    onClose,
  ]);

  useEffect(() => {
    if (activeIndex >= results.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, results.length]);

  const executeEntry = useCallback(
    (entry: PaletteEntry) => {
      if (entry.kind === 'command') {
        entry.run();
        return;
      }
      onClose();
      if (entry.item.status === 'live') {
        onLaunchDemo(entry.item);
      } else {
        onInspectItem(entry.item);
      }
    },
    [onClose, onLaunchDemo, onInspectItem]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
        return;
      }
      if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        executeEntry(results[activeIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, activeIndex, executeEntry, onClose]);

  if (!isOpen) return null;

  const renderCommandIcon = (icon: 'submit' | 'portal' | 'app' | 'play' | 'sso') => {
    switch (icon) {
      case 'submit':
        return <Send className="w-4 h-4" />;
      case 'portal':
        return <Globe className="w-4 h-4" />;
      case 'app':
        return <LayoutGrid className="w-4 h-4" />;
      case 'play':
        return <Gamepad2 className="w-4 h-4" />;
      case 'sso':
        return <ShieldCheck className="w-4 h-4" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.hero.cmdKLabel}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#262C3A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-[#232732]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={t.palette.placeholder}
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.detailModal.close}
            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto divide-y divide-slate-100 dark:divide-[#1E232D]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.palette.noResults}
            </div>
          ) : (
            results.map((entry, idx) => {
              const isSelected = idx === activeIndex;
              if (entry.kind === 'command') {
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeEntry(entry)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-500/12'
                        : 'hover:bg-slate-50 dark:hover:bg-[#171B24]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#1C212D] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                        {renderCommandIcon(entry.icon)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                          {entry.label}
                        </div>
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate">
                          {entry.meta}
                        </div>
                      </div>
                    </div>
                    {entry.external ? (
                      <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              }

              const { item } = entry;
              const bookmarked = isBookmarked(item.id);
              const statusClass =
                item.status === 'live'
                  ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                  : item.status === 'development'
                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                    : 'text-violet-700 dark:text-violet-400 font-medium';

              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-500/12'
                      : 'hover:bg-slate-50 dark:hover:bg-[#171B24]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => executeEntry(entry)}
                    className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <ServiceIcon name={item.iconName} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.name[lang]}
                        </span>
                        <span className="font-mono text-xs text-blue-600 dark:text-blue-400 truncate">
                          {item.primaryDomain}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span className={statusClass}>{t.catalog.statuses[item.status]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.shortType[lang]}</span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(item.id);
                      }}
                      aria-pressed={bookmarked}
                      aria-label={
                        bookmarked ? t.shelf.unbookmarkAction : t.shelf.bookmarkAction
                      }
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        bookmarked
                          ? 'text-amber-500 hover:text-amber-600'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                    </button>
                    {item.status === 'live' ? (
                      <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-[#232732] bg-slate-50 dark:bg-[#0E1117] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4 font-mono">
            <span>↑↓ {t.palette.hintNavigate}</span>
            <span>Enter {t.palette.hintLaunch}</span>
            <span>Esc {t.palette.hintClose}</span>
          </div>
          <span className="font-mono text-[11px] tabular-nums">
            {CODEPLACE_CATALOG.length} items
          </span>
        </div>
      </div>
    </div>
  );
}
