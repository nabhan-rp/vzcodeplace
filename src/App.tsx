import { useCallback, useEffect, useMemo, useState } from 'react';
import { Auth0Provider, useAuth0, type AppState } from '@auth0/auth0-react';
import { CodeplaceDashboard } from './components/CodeplaceDashboard';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { Footer } from './components/Footer';
import { HeroSearch } from './components/HeroSearch';
import { LiveDemoModal } from './components/LiveDemoModal';
import { ServiceModal } from './components/ServiceModal';
import { SsoModal } from './components/SsoModal';
import { SubmissionDrawer } from './components/SubmissionDrawer';
import { TopBar } from './components/TopBar';
import { getAuth0Config, isSafeReturnPath, type Auth0PortalConfig } from './config/auth0';
import { CODEPLACE_CATALOG, CODEPLACE_DOMAIN } from './data/codeplaceCatalog';
import {
  SEO_HOME_META,
  SEO_OG_IMAGE_URL,
  buildHomeJsonLd,
  buildItemJsonLd,
  findSeoCatalogItem,
} from './data/seoCatalog';
import type { CodeplaceItem } from './data/services';
import { useCodeplaceState } from './hooks/useCodeplaceState';
import { useLanguage } from './hooks/useLanguage';
import { useTheme } from './hooks/useTheme';

function resolveItemFromPathname(pathname: string): CodeplaceItem | null {
  const match = pathname.match(/^\/code\/([a-z0-9-]+)\/?$/i);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  return CODEPLACE_CATALOG.find((item) => item.slug === slug) ?? null;
}

interface AppShellProps {
  auth0Config: Auth0PortalConfig;
}

function AppShell({ auth0Config }: AppShellProps) {
  const { theme, setTheme } = useTheme();
  const { lang, setLang } = useLanguage();
  const { isLoading: isAuthLoading, isAuthenticated, user, error: authError } = useAuth0();
  const {
    bookmarkedIds,
    recentViewed,
    isBookmarked,
    toggleBookmark,
    recordView,
    clearRecent,
    addSubmission,
  } = useCodeplaceState();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<CodeplaceItem | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveItemFromPathname(window.location.pathname);
  });
  const [demoPreviewItem, setDemoPreviewItem] = useState<CodeplaceItem | null>(null);
  const [submitDrawerOpen, setSubmitDrawerOpen] = useState(false);
  const [submitPrefillItem, setSubmitPrefillItem] = useState<CodeplaceItem | null>(null);
  const [ssoOpen, setSsoOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    if (authError) {
      setSsoOpen(true);
    }
  }, [authError]);

  useEffect(() => {
    const onPopState = () => {
      setSelectedItem(resolveItemFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const origin = `https://${CODEPLACE_DOMAIN}`;
    const seoItem = selectedItem ? findSeoCatalogItem(selectedItem.slug) : null;
    const activeTitle = seoItem ? seoItem.title[lang] : SEO_HOME_META[lang].title;
    const activeDescription = seoItem ? seoItem.description[lang] : SEO_HOME_META[lang].description;
    const activeCanonical = seoItem ? `${origin}/code/${seoItem.slug}` : `${origin}/`;
    const activeOgAlt = seoItem
      ? `${seoItem.name} — VZ Codeplace (${seoItem.primaryDomain})`
      : SEO_HOME_META[lang].ogAlt;

    document.documentElement.lang = lang;
    document.title = activeTitle;

    const setMetaContent = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.content = content;
    };

    setMetaContent('meta[name="description"]', activeDescription);
    setMetaContent('meta[property="og:url"]', activeCanonical);
    setMetaContent('meta[property="og:locale"]', lang === 'id' ? 'id_ID' : 'en_US');
    setMetaContent('meta[property="og:title"]', activeTitle);
    setMetaContent('meta[property="og:description"]', activeDescription);
    setMetaContent('meta[property="og:image"]', SEO_OG_IMAGE_URL);
    setMetaContent('meta[property="og:image:alt"]', activeOgAlt);
    setMetaContent('meta[name="twitter:title"]', activeTitle);
    setMetaContent('meta[name="twitter:description"]', activeDescription);
    setMetaContent('meta[name="twitter:image"]', SEO_OG_IMAGE_URL);

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      canonical.href = activeCanonical;
    }

    const ldScript = document.getElementById('vz-structured-data');
    if (ldScript) {
      ldScript.textContent = JSON.stringify(
        seoItem ? buildItemJsonLd(seoItem, origin) : buildHomeJsonLd(origin)
      );
    }
  }, [lang, selectedItem]);

  const handleInspectItem = useCallback(
    (item: CodeplaceItem) => {
      recordView(item.id);
      setSelectedItem(item);
      if (typeof window !== 'undefined') {
        const nextPath = `/code/${item.slug}`;
        if (window.location.pathname !== nextPath) {
          window.history.pushState({ slug: item.slug }, '', nextPath);
        }
      }
    },
    [recordView]
  );

  const handleCloseSelectedItem = useCallback(() => {
    setSelectedItem(null);
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/code/')) {
      window.history.pushState({}, '', '/');
    }
  }, []);

  const handleLaunchDemo = useCallback(
    (item: CodeplaceItem) => {
      recordView(item.id);
      setDemoPreviewItem(item);
    },
    [recordView]
  );

  const handleOpenSubmitDrawer = useCallback((prefillItem?: CodeplaceItem) => {
    setSubmitPrefillItem(prefillItem ?? null);
    setSubmitDrawerOpen(true);
  }, []);

  const userDisplayName =
    user?.name ||
    user?.nickname ||
    user?.email ||
    (lang === 'id' ? 'Akun Pengguna' : 'Account');

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-slate-900 dark:bg-[#0B0D11] dark:text-slate-100">
      <TopBar
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onChangeTheme={setTheme}
        isAuthLoading={isAuthLoading}
        isAuthenticated={isAuthenticated}
        userDisplayName={userDisplayName}
        onOpenSubmitDrawer={() => handleOpenSubmitDrawer()}
        onOpenSso={() => setSsoOpen(true)}
      />

      <main className="flex-1">
        <HeroSearch
          lang={lang}
          onChangeLang={setLang}
          theme={theme}
          onChangeTheme={setTheme}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onOpenCommandPalette={() => setPaletteOpen(true)}
          onLaunchDemoPreview={handleLaunchDemo}
        />

        <CodeplaceDashboard
          lang={lang}
          searchQuery={searchQuery}
          bookmarkedIds={bookmarkedIds}
          recentViewed={recentViewed}
          isBookmarked={isBookmarked}
          onToggleBookmark={toggleBookmark}
          onClearRecent={clearRecent}
          onInspectItem={handleInspectItem}
          onLaunchDemo={handleLaunchDemo}
          onOpenSubmitDrawer={handleOpenSubmitDrawer}
          onOpenSso={() => setSsoOpen(true)}
        />
      </main>

      <Footer
        lang={lang}
        onOpenSso={() => setSsoOpen(true)}
        onOpenSubmitDrawer={() => handleOpenSubmitDrawer()}
      />

      <CommandPaletteModal
        isOpen={paletteOpen}
        lang={lang}
        isBookmarked={isBookmarked}
        onToggleBookmark={toggleBookmark}
        onInspectItem={handleInspectItem}
        onLaunchDemo={handleLaunchDemo}
        onOpenSubmitDrawer={() => handleOpenSubmitDrawer()}
        onOpenSso={() => setSsoOpen(true)}
        onClose={() => setPaletteOpen(false)}
      />

      <ServiceModal
        item={selectedItem}
        lang={lang}
        onClose={handleCloseSelectedItem}
        onLaunchDemo={handleLaunchDemo}
        onRequestLicense={(item) => handleOpenSubmitDrawer(item)}
      />

      <LiveDemoModal
        item={demoPreviewItem}
        lang={lang}
        onClose={() => setDemoPreviewItem(null)}
      />

      <SubmissionDrawer
        isOpen={submitDrawerOpen}
        lang={lang}
        prefillItem={submitPrefillItem}
        onAddSubmission={addSubmission}
        onClose={() => setSubmitDrawerOpen(false)}
      />

      <SsoModal
        isOpen={ssoOpen}
        lang={lang}
        auth0Domain={auth0Config.domain}
        accountPortalUrl={auth0Config.accountPortalUrl}
        onClose={() => setSsoOpen(false)}
      />
    </div>
  );
}

export default function App() {
  const auth0Config = useMemo(() => getAuth0Config(), []);

  const handleRedirectCallback = useCallback((appState?: AppState) => {
    if (typeof window === 'undefined') return;
    const targetPath = isSafeReturnPath(appState?.returnTo) ? appState.returnTo : '/';
    window.history.replaceState({}, document.title, targetPath);
  }, []);

  return (
    <Auth0Provider
      domain={auth0Config.domain}
      clientId={auth0Config.clientId}
      authorizationParams={{
        redirect_uri: auth0Config.redirectUri,
        scope: 'openid profile email',
      }}
      useRefreshTokens={true}
      cacheLocation="memory"
      onRedirectCallback={handleRedirectCallback}
    >
      <AppShell auth0Config={auth0Config} />
    </Auth0Provider>
  );
}
