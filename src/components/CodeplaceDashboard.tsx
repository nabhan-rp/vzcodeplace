import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Code2,
  Eye,
  Gamepad2,
  Globe,
  LayoutGrid,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import {
  APP_HUB_URL,
  CODEPLACE_CATALOG,
  MAIN_PORTAL_URL,
  PLAY_HUB_URL,
} from '../data/codeplaceCatalog';
import { UI_COPY, type Language } from '../data/i18n';
import type {
  CodeplaceCategory,
  CodeplaceItem,
  CodeplaceStack,
  ServiceStatus,
} from '../data/services';
import type { RecentViewedEntry } from '../hooks/useCodeplaceState';
import { DeveloperGuideSection } from './DeveloperGuideSection';
import { ServiceIcon } from './ServiceIcon';

export type CatalogCategoryFilter = 'all' | CodeplaceCategory;
export type CatalogStackFilter = 'all' | CodeplaceStack;
export type CatalogStatusFilter = 'all' | ServiceStatus;

interface CodeplaceDashboardProps {
  lang: Language;
  searchQuery: string;
  bookmarkedIds: string[];
  recentViewed: RecentViewedEntry[];
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (id: string) => void;
  onClearRecent: () => void;
  onInspectItem: (item: CodeplaceItem) => void;
  onLaunchDemo: (item: CodeplaceItem) => void;
  onOpenSubmitDrawer: (prefillItem?: CodeplaceItem) => void;
  onOpenSso: () => void;
}

const CATEGORY_ORDER: CatalogCategoryFilter[] = [
  'all',
  'ai_automation',
  'commerce_marketplace',
  'saas_starters',
  'creative_media',
  'developer_utilities',
];

const STACK_ORDER: CatalogStackFilter[] = [
  'all',
  'react_ts',
  'cloudflare_edge',
  'nextjs_fullstack',
  'php_laravel',
];

export function CodeplaceDashboard({
  lang,
  searchQuery,
  bookmarkedIds,
  recentViewed,
  isBookmarked,
  onToggleBookmark,
  onClearRecent,
  onInspectItem,
  onLaunchDemo,
  onOpenSubmitDrawer,
  onOpenSso,
}: CodeplaceDashboardProps) {
  const t = UI_COPY[lang];
  const [categoryFilter, setCategoryFilter] = useState<CatalogCategoryFilter>('all');
  const [stackFilter, setStackFilter] = useState<CatalogStackFilter>('all');
  const [statusFilter, setStatusFilter] = useState<CatalogStatusFilter>('all');

  const itemById = useMemo(() => {
    const map = new Map<string, CodeplaceItem>();
    for (const item of CODEPLACE_CATALOG) {
      map.set(item.id, item);
    }
    return map;
  }, []);

  const featuredDemos = useMemo(
    () => CODEPLACE_CATALOG.filter((item) => item.featuredDemo && item.status === 'live'),
    []
  );

  const bookmarkedItems = useMemo(
    () =>
      bookmarkedIds
        .map((id) => itemById.get(id))
        .filter((x): x is CodeplaceItem => Boolean(x)),
    [bookmarkedIds, itemById]
  );

  const recentItems = useMemo(
    () =>
      recentViewed
        .map((entry) => {
          const item = itemById.get(entry.id);
          return item ? { item, viewedAt: entry.viewedAt } : null;
        })
        .filter((x): x is { item: CodeplaceItem; viewedAt: number } => Boolean(x)),
    [recentViewed, itemById]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesCategoryStackAndQuery = useMemo(() => {
    return CODEPLACE_CATALOG.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (stackFilter !== 'all' && !item.stackTags.includes(stackFilter)) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        item.name[lang],
        item.primaryDomain,
        ...(item.altDomains ?? []),
        item.shortType[lang],
        item.description[lang],
        ...item.stackTags.map((s) => t.catalog.stacks[s]),
        t.catalog.categories[item.category],
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [categoryFilter, stackFilter, normalizedQuery, lang, t.catalog.stacks, t.catalog.categories]);

  const statusCounts = useMemo(() => {
    let live = 0;
    let development = 0;
    let coming_soon = 0;
    for (const item of matchesCategoryStackAndQuery) {
      if (item.status === 'live') live += 1;
      else if (item.status === 'development') development += 1;
      else coming_soon += 1;
    }
    return {
      all: matchesCategoryStackAndQuery.length,
      live,
      development,
      coming_soon,
    };
  }, [matchesCategoryStackAndQuery]);

  const filteredItems = useMemo(() => {
    const base =
      statusFilter === 'all'
        ? matchesCategoryStackAndQuery
        : matchesCategoryStackAndQuery.filter((item) => item.status === statusFilter);

    const statusRank = (s: ServiceStatus) => (s === 'live' ? 3 : s === 'development' ? 2 : 1);
    return [...base].sort((a, b) => statusRank(b.status) - statusRank(a.status));
  }, [matchesCategoryStackAndQuery, statusFilter]);

  const statusTabs: { id: CatalogStatusFilter; label: string; count: number }[] = [
    { id: 'all', label: t.catalog.statuses.all, count: statusCounts.all },
    { id: 'live', label: t.catalog.statuses.live, count: statusCounts.live },
    {
      id: 'development',
      label: t.catalog.statuses.development,
      count: statusCounts.development,
    },
    {
      id: 'coming_soon',
      label: t.catalog.statuses.coming_soon,
      count: statusCounts.coming_soon,
    },
  ];

  const getStatusTextClass = (status: ServiceStatus) => {
    if (status === 'live') return 'text-emerald-700 dark:text-emerald-400 font-medium';
    if (status === 'development') return 'text-amber-700 dark:text-amber-400 font-medium';
    return 'text-violet-700 dark:text-violet-400 font-medium';
  };

  const formatTime = (ts: number) => {
    try {
      return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return '';
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-12">
      {/* 1. Featured Live Demos */}
      <section id="live-demos" className="scroll-mt-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            {t.featuredDemos.title}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            {t.featuredDemos.subtitle}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredDemos.map((demo) => {
            const bookmarked = isBookmarked(demo.id);
            const primaryStack = t.catalog.stacks[demo.stackTags[0]];

            return (
              <article
                key={demo.id}
                className="flex flex-col justify-between p-6 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] hover:border-slate-300 dark:hover:border-[#343B4C] transition-colors duration-150"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <ServiceIcon name={demo.iconName} />
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(demo.id)}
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
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                    {demo.name[lang]}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-blue-600 dark:text-blue-400 truncate">
                    {demo.primaryDomain}
                  </p>

                  {/* Zero-pill metadata */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className={getStatusTextClass(demo.status)}>
                      {t.catalog.statuses[demo.status]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{primaryStack}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">v{demo.version}</span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {demo.description[lang]}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#1E232D] flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onLaunchDemo(demo)}
                    className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.featuredDemos.previewBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectItem(demo)}
                    className="font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {t.featuredDemos.specsBtn}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. Saved Bookmarks & Recently Viewed Shelf */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          className={`${
            recentItems.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
          } p-5 sm:p-6 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732]`}
        >
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-[#1E232D]">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                {t.shelf.savedTitle}
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {bookmarkedItems.length}
            </span>
          </div>

          {bookmarkedItems.length === 0 ? (
            <p className="mt-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t.shelf.savedEmpty}
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bookmarkedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-lg bg-[#FAFAFA] dark:bg-[#0E1117] border border-slate-200 dark:border-[#232732] flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onInspectItem(item)}
                    className="flex-1 min-w-0 flex items-center gap-3 group text-left cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <ServiceIcon name={item.iconName} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                        {item.name[lang]}
                      </div>
                      <div className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.primaryDomain}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(item.id)}
                    aria-label={t.shelf.unbookmarkAction}
                    className="p-1.5 text-amber-500 hover:text-amber-600 rounded-md cursor-pointer shrink-0"
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {recentItems.length > 0 && (
          <div className="lg:col-span-5 p-5 sm:p-6 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732]">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-[#1E232D]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                  {t.shelf.recentTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClearRecent}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.shelf.clearRecent}</span>
              </button>
            </div>

            <div className="mt-3 divide-y divide-slate-100 dark:divide-[#1E232D]">
              {recentItems.map(({ item, viewedAt }) => (
                <button
                  key={`${item.id}-${viewedAt}`}
                  type="button"
                  onClick={() => onInspectItem(item)}
                  className="w-full py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3 group text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ServiceIcon
                      name={item.iconName}
                      className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                      {item.name[lang]}
                    </span>
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 truncate hidden sm:inline">
                      {item.primaryDomain}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                      {formatTime(viewedAt)}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. Full Source Code & Template Catalog */}
      <section id="catalog" className="scroll-mt-20">
        <div className="pb-5 border-b border-slate-200 dark:border-[#232732] space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                {t.catalog.title}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                {t.catalog.subtitle}
              </p>
            </div>

            {/* Status Segmented Filter */}
            <div
              role="group"
              aria-label={t.catalog.statusLabel}
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#151922] border border-slate-200/80 dark:border-[#232732] self-start"
            >
              {statusTabs.map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#232938] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[11px] opacity-70 tabular-nums">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Category & Stack Selects */}
          <div className="grid grid-cols-1 sm:hidden gap-2.5">
            <div>
              <label htmlFor="codeplace-category-select" className="sr-only">
                {t.catalog.categoryLabel}
              </label>
              <select
                id="codeplace-category-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CatalogCategoryFilter)}
                className="w-full px-3.5 py-2.5 text-sm font-medium rounded-xl bg-white dark:bg-[#151922] border border-slate-300 dark:border-[#282E3D] text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              >
                {CATEGORY_ORDER.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.catalog.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="codeplace-stack-select" className="sr-only">
                {t.catalog.stackLabel}
              </label>
              <select
                id="codeplace-stack-select"
                value={stackFilter}
                onChange={(e) => setStackFilter(e.target.value as CatalogStackFilter)}
                className="w-full px-3.5 py-2.5 text-sm font-medium rounded-xl bg-white dark:bg-[#151922] border border-slate-300 dark:border-[#282E3D] text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              >
                {STACK_ORDER.map((stack) => (
                  <option key={stack} value={stack}>
                    {t.catalog.stacks[stack]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Desktop Category Tabs + Tech Stack Filters */}
          <div className="hidden sm:flex flex-col gap-3">
            <div
              role="tablist"
              aria-label={t.catalog.categoryLabel}
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#151922] border border-slate-200/80 dark:border-[#232732] self-start"
            >
              {CATEGORY_ORDER.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#232938] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t.catalog.categories[cat]}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                {t.catalog.stackLabel}
              </span>
              <div
                role="group"
                aria-label={t.catalog.stackLabel}
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#151922] border border-slate-200/80 dark:border-[#232732]"
              >
                {STACK_ORDER.map((stack) => {
                  const active = stackFilter === stack;
                  return (
                    <button
                      key={stack}
                      type="button"
                      onClick={() => setStackFilter(stack)}
                      aria-pressed={active}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-[#232938] text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t.catalog.stacks[stack]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Empty State or Listing Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 p-10 rounded-xl border border-slate-200 dark:border-[#232732] bg-white dark:bg-[#13161C] text-center">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t.catalog.emptyTitle}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {t.catalog.emptyDesc}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setStackFilter('all');
                  setStatusFilter('all');
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors cursor-pointer"
              >
                {t.catalog.resetFilters}
              </button>
              {normalizedQuery && (
                <a
                  href={`https://search.vz.gay/search?q=${encodeURIComponent(searchQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-[#1D222E] dark:hover:bg-[#252C3B] rounded-lg transition-colors"
                >
                  <span>{t.catalog.searchWebFallback}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const bookmarked = isBookmarked(item.id);
              const isLive = item.status === 'live';
              const stackText = item.stackTags.map((s) => t.catalog.stacks[s]).join(' / ');
              const startingPrice = item.licenseTiers[0]?.priceLabel[lang] ?? '';

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between p-6 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] hover:border-slate-300 dark:hover:border-[#343B4C] transition-colors duration-150"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          isLive
                            ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : 'bg-slate-100 dark:bg-[#1C202B] text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <ServiceIcon name={item.iconName} />
                      </div>

                      <div className="flex items-center gap-2">
                        {startingPrice && (
                          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                            {startingPrice}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(item.id)}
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
                      </div>
                    </div>

                    <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                      {item.name[lang]}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-blue-600 dark:text-blue-400 truncate">
                      {item.primaryDomain}
                    </p>

                    {/* Zero-pill unboxed metadata */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className={getStatusTextClass(item.status)}>
                        {t.catalog.statuses[item.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.catalog.categories[item.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{stackText}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">v{item.version}</span>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description[lang]}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#1E232D] flex items-center justify-between gap-3 text-xs">
                    {isLive ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onLaunchDemo(item)}
                          className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t.catalog.cardLaunchDemo}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onInspectItem(item)}
                          className="font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {t.catalog.cardViewDetails}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onInspectItem(item)}
                          className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          <span>{t.catalog.cardViewDetails}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenSubmitDrawer(item)}
                          className="font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {t.catalog.cardRequestQuote}
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Public Developer Guide */}
      <DeveloperGuideSection
        lang={lang}
        onOpenSubmitDrawer={() => onOpenSubmitDrawer()}
        onOpenSso={onOpenSso}
      />

      {/* 5. Developer Submission Banner & Ecosystem Gateways */}
      <section className="pt-8 border-t border-slate-200 dark:border-[#232732] space-y-6">
        <div className="p-6 sm:p-7 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-1.5">
            <div className="font-mono text-xs text-blue-600 dark:text-blue-400 font-medium">
              *.code.vz.gay · Developer Program
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {t.gateways.submitTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.gateways.submitDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenSubmitDrawer()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            <Send className="w-4 h-4" />
            <span>{t.gateways.submitCta}</span>
          </button>
        </div>

        <div>
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {t.gateways.ecosystemTitle}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {t.gateways.ecosystemDesc}
          </p>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href={MAIN_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-5 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] hover:border-blue-500/60 dark:hover:border-blue-400/60 transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#1C202B] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xs text-blue-600 dark:text-blue-400">vz.gay</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {lang === 'id' ? 'Portal Utama Ekosistem' : 'Main Ecosystem Portal'}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />
            </a>

            <a
              href={APP_HUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-5 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] hover:border-blue-500/60 dark:hover:border-blue-400/60 transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#1C202B] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xs text-blue-600 dark:text-blue-400">
                    app.vz.gay
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {lang === 'id' ? 'VZ App Hub (*.app.vz.gay)' : 'VZ App Hub (*.app.vz.gay)'}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />
            </a>

            <a
              href={PLAY_HUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-5 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] hover:border-blue-500/60 dark:hover:border-blue-400/60 transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#1C202B] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xs text-blue-600 dark:text-blue-400">
                    play.vz.gay
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {lang === 'id' ? 'VZ Play (*.game.vz.gay)' : 'VZ Play (*.game.vz.gay)'}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
