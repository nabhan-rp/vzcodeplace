export interface VzAuthConfig {
  issuer: string;
  domain: string;
  clientId: string;
  redirectUri: string;
  accountPortalUrl: string;
}

export interface VzOidcDiscovery {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  userinfo_endpoint?: string;
  end_session_endpoint?: string;
}

export interface VzUserProfile {
  sub: string;
  legacySub?: string;
  email?: string;
  primaryEmail?: string;
  vzMail?: string;
  emailVerified: boolean;
  name?: string;
  nickname?: string;
  picture?: string;
}

const DEFAULT_VZ_ACCOUNTS_ORIGIN = 'https://accounts.vz.gay';
const DEFAULT_CODEPLACE_CLIENT_ID = 'codeplace';
const DEFAULT_ACCOUNT_PORTAL_URL = 'https://myaccount.vz.gay';

function normalizeHttpsOrigin(raw: string, fallback: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return fallback;
  const candidate = trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return parsed.origin;
    }
  } catch {
    // Fallback
  }
  return fallback;
}

export function getVzAuthConfig(): VzAuthConfig {
  const rawIssuer = import.meta.env.VITE_VZ_ACCOUNTS_ORIGIN || DEFAULT_VZ_ACCOUNTS_ORIGIN;
  const issuer = normalizeHttpsOrigin(rawIssuer, DEFAULT_VZ_ACCOUNTS_ORIGIN);
  const domain = new URL(issuer).host;
  const clientId = (import.meta.env.VITE_VZ_CLIENT_ID || DEFAULT_CODEPLACE_CLIENT_ID).trim();
  const accountPortalUrl = normalizeHttpsOrigin(
    import.meta.env.VITE_ACCOUNT_PORTAL_URL || DEFAULT_ACCOUNT_PORTAL_URL,
    DEFAULT_ACCOUNT_PORTAL_URL
  );
  const redirectUri =
    typeof window !== 'undefined' ? window.location.origin : 'https://codeplace.vz.gay';

  return {
    issuer,
    domain,
    clientId,
    redirectUri,
    accountPortalUrl,
  };
}

export function isSafeReturnPath(path: unknown): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');
}

export function isSafeHttpsUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function generateRandomBase64Url(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

export async function derivePkceChallengeS256(codeVerifier: string): Promise<string> {
  const data = new TextEncoder().encode(codeVerifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(new Uint8Array(digest));
}

export function decodeJwtPayload<T = Record<string, unknown>>(token: string): T | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

let cachedDiscovery: { issuer: string; doc: VzOidcDiscovery; discoveredFromServer: boolean } | null = null;

function isTrustedEndpoint(url: unknown, issuerOrigin: string): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.origin === issuerOrigin && (parsed.protocol === 'https:' || parsed.hostname === 'localhost');
  } catch {
    return false;
  }
}

export async function resolveOidcEndpoints(issuer: string): Promise<{
  doc: VzOidcDiscovery;
  discoveredFromServer: boolean;
}> {
  if (cachedDiscovery && cachedDiscovery.issuer === issuer) {
    return {
      doc: cachedDiscovery.doc,
      discoveredFromServer: cachedDiscovery.discoveredFromServer,
    };
  }

  const fallback: VzOidcDiscovery = {
    issuer,
    authorization_endpoint: `${issuer}/oauth/authorize`,
    token_endpoint: `${issuer}/oauth/token`,
    userinfo_endpoint: `${issuer}/userinfo`,
    end_session_endpoint: `${issuer}/oauth/logout`,
  };

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`${issuer}/.well-known/openid-configuration`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as Partial<VzOidcDiscovery>;
      if (
        isTrustedEndpoint(json.authorization_endpoint, issuer) &&
        isTrustedEndpoint(json.token_endpoint, issuer)
      ) {
        const doc: VzOidcDiscovery = {
          issuer,
          authorization_endpoint: json.authorization_endpoint,
          token_endpoint: json.token_endpoint,
          userinfo_endpoint: isTrustedEndpoint(json.userinfo_endpoint, issuer)
            ? json.userinfo_endpoint
            : `${issuer}/userinfo`,
          end_session_endpoint: isTrustedEndpoint(json.end_session_endpoint, issuer)
            ? json.end_session_endpoint
            : undefined,
        };
        cachedDiscovery = { issuer, doc, discoveredFromServer: true };
        return { doc, discoveredFromServer: true };
      }
    }
  } catch {
    // Discovery endpoint offline or blocked during local pre-deploy state
  }

  return { doc: fallback, discoveredFromServer: false };
}
