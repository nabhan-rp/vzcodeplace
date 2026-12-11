import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  decodeJwtPayload,
  derivePkceChallengeS256,
  generateRandomBase64Url,
  isSafeReturnPath,
  resolveOidcEndpoints,
  type VzAuthConfig,
  type VzUserProfile,
} from '../config/vzAuth';

const OIDC_TX_STORAGE_KEY = 'vz_codeplace_oidc_tx';
const TX_TTL_MS = 10 * 60 * 1000;

interface StoredOidcTransaction {
  state: string;
  nonce: string;
  codeVerifier: string;
  returnTo: string;
  redirectUri: string;
  tokenEndpoint: string;
  userinfoEndpoint?: string;
  endSessionEndpoint?: string;
  createdAt: number;
}

interface TokenEndpointResponse {
  access_token?: string;
  id_token?: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  error?: string;
  error_description?: string;
}

interface InMemorySession {
  accessToken: string;
  idToken?: string;
  refreshToken?: string;
  expiresAt: number;
  tokenEndpoint: string;
  endSessionEndpoint?: string;
}

export interface LoginRedirectOptions {
  returnTo?: string;
  screenHint?: 'signup';
}

export interface VzAuthContextValue {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: VzUserProfile | null;
  error: Error | null;
  config: VzAuthConfig;
  loginWithRedirect: (options?: LoginRedirectOptions) => Promise<void>;
  logout: () => void;
  getAccessToken: () => Promise<string | null>;
}

const VzAuthContext = createContext<VzAuthContextValue | null>(null);

function pickString(val: unknown): string | undefined {
  return typeof val === 'string' && val.trim() ? val.trim() : undefined;
}

function buildUserProfile(claims: Record<string, unknown>): VzUserProfile | null {
  const sub = pickString(claims.sub);
  if (!sub) return null;

  const primaryEmail =
    pickString(claims.primaryEmail) ??
    pickString(claims.primary_email) ??
    pickString(claims.email);
  const vzMail =
    pickString(claims.vzMail) ??
    pickString(claims.vz_mail) ??
    (primaryEmail?.toLowerCase().endsWith('@vz.gay') ? primaryEmail : undefined);

  return {
    sub,
    legacySub: pickString(claims.legacy_sub) ?? pickString(claims.legacySub),
    email: primaryEmail ?? vzMail,
    primaryEmail,
    vzMail,
    emailVerified: Boolean(claims.email_verified ?? claims.emailVerified ?? false),
    name: pickString(claims.name),
    nickname: pickString(claims.nickname) ?? pickString(claims.preferred_username),
    picture: pickString(claims.picture),
  };
}

function saveOidcTransaction(tx: StoredOidcTransaction): void {
  try {
    sessionStorage.setItem(OIDC_TX_STORAGE_KEY, JSON.stringify(tx));
  } catch {
    // Ignore storage unavailability
  }
}

function consumeOidcTransaction(): StoredOidcTransaction | null {
  try {
    const raw = sessionStorage.getItem(OIDC_TX_STORAGE_KEY);
    sessionStorage.removeItem(OIDC_TX_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredOidcTransaction;
    if (!parsed.state || !parsed.codeVerifier || Date.now() - parsed.createdAt > TX_TTL_MS) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface VzAuthProviderProps {
  config: VzAuthConfig;
  children: ReactNode;
}

export function VzAuthProvider({ config, children }: VzAuthProviderProps) {
  const [isLoading, setIsLoading] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return Boolean((params.get('code') && params.get('state')) || params.get('error'));
  });
  const [user, setUser] = useState<VzUserProfile | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const sessionRef = useRef<InMemorySession | null>(null);
  const callbackStartedRef = useRef(false);

  const clearCallbackQuery = useCallback((returnTo?: string) => {
    if (typeof window === 'undefined') return;
    const targetPath = isSafeReturnPath(returnTo) ? returnTo : '/';
    window.history.replaceState({}, document.title, targetPath);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || callbackStartedRef.current) return;

    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const oauthError = params.get('error');
    const oauthErrorDesc = params.get('error_description');

    if (!code && !oauthError) {
      return;
    }

    callbackStartedRef.current = true;

    const handleCallback = async () => {
      setIsLoading(true);
      const tx = consumeOidcTransaction();

      if (oauthError) {
        clearCallbackQuery(tx?.returnTo);
        setError(new Error(oauthErrorDesc || oauthError));
        setIsLoading(false);
        return;
      }

      if (!code || !state || !tx || state !== tx.state) {
        clearCallbackQuery(tx?.returnTo);
        setError(new Error('Invalid or expired authentication state.'));
        setIsLoading(false);
        return;
      }

      try {
        const body = new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: config.clientId,
          code,
          redirect_uri: tx.redirectUri,
          code_verifier: tx.codeVerifier,
        });

        const tokenRes = await fetch(tx.tokenEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
          body: body.toString(),
        });

        const tokenData = (await tokenRes.json()) as TokenEndpointResponse;
        if (!tokenRes.ok || !tokenData.access_token) {
          throw new Error(
            tokenData.error_description ||
              tokenData.error ||
              'Token exchange could not be completed.'
          );
        }

        let mergedClaims: Record<string, unknown> = {};
        if (tokenData.id_token) {
          const idClaims = decodeJwtPayload<Record<string, unknown>>(tokenData.id_token);
          if (idClaims) {
            if (typeof idClaims.nonce === 'string' && idClaims.nonce !== tx.nonce) {
              throw new Error('Authentication nonce mismatch.');
            }
            const iss = pickString(idClaims.iss)?.replace(/\/+$/, '');
            if (iss && iss !== config.issuer) {
              throw new Error('Authentication issuer mismatch.');
            }
            mergedClaims = { ...mergedClaims, ...idClaims };
          }
        }

        if (tx.userinfoEndpoint) {
          try {
            const uiRes = await fetch(tx.userinfoEndpoint, {
              headers: {
                Authorization: `Bearer ${tokenData.access_token}`,
                Accept: 'application/json',
              },
            });
            if (uiRes.ok) {
              const uiClaims = (await uiRes.json()) as Record<string, unknown>;
              mergedClaims = { ...mergedClaims, ...uiClaims };
            }
          } catch {
            // Keep ID token claims if /userinfo is unavailable
          }
        }

        const profile = buildUserProfile(mergedClaims);
        if (!profile) {
          throw new Error('User identity claims were not present in token response.');
        }

        const expiresIn = typeof tokenData.expires_in === 'number' ? tokenData.expires_in : 3600;
        sessionRef.current = {
          accessToken: tokenData.access_token,
          idToken: tokenData.id_token,
          refreshToken: tokenData.refresh_token,
          expiresAt: Date.now() + expiresIn * 1000,
          tokenEndpoint: tx.tokenEndpoint,
          endSessionEndpoint: tx.endSessionEndpoint,
        };

        setUser(profile);
        setError(null);
        clearCallbackQuery(tx.returnTo);
      } catch (err) {
        sessionRef.current = null;
        setUser(null);
        setError(err instanceof Error ? err : new Error('Authentication failed.'));
        clearCallbackQuery(tx.returnTo);
      } finally {
        setIsLoading(false);
      }
    };

    void handleCallback();
  }, [clearCallbackQuery, config.clientId, config.issuer]);

  const loginWithRedirect = useCallback(
    async (options?: LoginRedirectOptions) => {
      setError(null);
      const { doc } = await resolveOidcEndpoints(config.issuer);
      const codeVerifier = generateRandomBase64Url(64);
      const codeChallenge = await derivePkceChallengeS256(codeVerifier);
      const state = generateRandomBase64Url(32);
      const nonce = generateRandomBase64Url(32);
      const returnTo = isSafeReturnPath(options?.returnTo) ? options.returnTo : '/';

      saveOidcTransaction({
        state,
        nonce,
        codeVerifier,
        returnTo,
        redirectUri: config.redirectUri,
        tokenEndpoint: doc.token_endpoint,
        userinfoEndpoint: doc.userinfo_endpoint,
        endSessionEndpoint: doc.end_session_endpoint,
        createdAt: Date.now(),
      });

      const authUrl = new URL(doc.authorization_endpoint);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('client_id', config.clientId);
      authUrl.searchParams.set('redirect_uri', config.redirectUri);
      authUrl.searchParams.set('scope', 'openid profile email');
      authUrl.searchParams.set('state', state);
      authUrl.searchParams.set('nonce', nonce);
      authUrl.searchParams.set('code_challenge', codeChallenge);
      authUrl.searchParams.set('code_challenge_method', 'S256');
      if (options?.screenHint === 'signup') {
        authUrl.searchParams.set('screen_hint', 'signup');
      }

      window.location.assign(authUrl.toString());
    },
    [config.clientId, config.issuer, config.redirectUri]
  );

  const logout = useCallback(() => {
    const activeEndSession = sessionRef.current?.endSessionEndpoint;
    const idToken = sessionRef.current?.idToken;
    sessionRef.current = null;
    setUser(null);
    setError(null);

    if (activeEndSession) {
      const logoutUrl = new URL(activeEndSession);
      logoutUrl.searchParams.set('client_id', config.clientId);
      logoutUrl.searchParams.set('post_logout_redirect_uri', config.redirectUri);
      if (idToken) {
        logoutUrl.searchParams.set('id_token_hint', idToken);
      }
      window.location.assign(logoutUrl.toString());
    }
  }, [config.clientId, config.redirectUri]);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const active = sessionRef.current;
    if (!active) return null;

    if (Date.now() + 60_000 < active.expiresAt) {
      return active.accessToken;
    }

    if (!active.refreshToken) {
      return active.accessToken;
    }

    try {
      const body = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: config.clientId,
        refresh_token: active.refreshToken,
      });
      const res = await fetch(active.tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: body.toString(),
      });
      if (!res.ok) {
        return null;
      }
      const data = (await res.json()) as TokenEndpointResponse;
      if (!data.access_token) {
        return null;
      }
      const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 3600;
      sessionRef.current = {
        ...active,
        accessToken: data.access_token,
        idToken: data.id_token ?? active.idToken,
        refreshToken: data.refresh_token ?? active.refreshToken,
        expiresAt: Date.now() + expiresIn * 1000,
      };
      return data.access_token;
    } catch {
      return null;
    }
  }, [config.clientId]);

  const value = useMemo<VzAuthContextValue>(
    () => ({
      isLoading,
      isAuthenticated: Boolean(user),
      user,
      error,
      config,
      loginWithRedirect,
      logout,
      getAccessToken,
    }),
    [isLoading, user, error, config, loginWithRedirect, logout, getAccessToken]
  );

  return <VzAuthContext.Provider value={value}>{children}</VzAuthContext.Provider>;
}

export function useVzAuth(): VzAuthContextValue {
  const ctx = useContext(VzAuthContext);
  if (!ctx) {
    throw new Error('useVzAuth must be used inside VzAuthProvider');
  }
  return ctx;
}
