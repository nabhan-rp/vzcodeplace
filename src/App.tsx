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
import { CODEPLACE_DOMAIN } from './data/codeplaceCatalog';
import type { CodeplaceItem } from './data/services';
import { useCodeplaceState } from './hooks/useCodeplaceState';
import { useLanguage } from './hooks/useLanguage';
import { useTheme } from './hooks/useTheme';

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
  const [selectedItem, setSelectedItem] = useState<CodeplaceItem | null>(null);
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
    document.title =
      lang === 'id'
        ? 'VZ Codeplace (codeplace.vz.gay) — Kode Sumber, Skrip & Demo *.code.vz.gay'
        : 'VZ Codeplace (codeplace.vz.gay) — Source Code, Scripts & *.code.vz.gay Demos';

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      canonical.href = `https://${CODEPLACE_DOMAIN}/`;
    }
  }, [lang]);

  const handleInspectItem = useCallback(
    (item: CodeplaceItem) => {
      recordView(item.id);
      setSelectedItem(item);
    },
    [recordView]
  );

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
        onClose={() => setSelectedItem(null)}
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
