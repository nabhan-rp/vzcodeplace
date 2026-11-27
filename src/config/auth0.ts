export interface Auth0PortalConfig {
  domain: string;
  clientId: string;
  redirectUri: string;
  accountPortalUrl: string;
}

const DEFAULT_AUTH0_DOMAIN = 'accounts.vz.gay';
const DEFAULT_CODEPLACE_CLIENT_ID = 'PqjsixbM2v5m1x9BWakveyXx8GuXj0Im';
const DEFAULT_ACCOUNT_PORTAL_URL = 'https://myaccount.vz.gay';

export function getAuth0Config(): Auth0PortalConfig {
  const domain = (import.meta.env.VITE_AUTH0_DOMAIN || DEFAULT_AUTH0_DOMAIN).trim();
  const clientId = (
    import.meta.env.VITE_AUTH0_CODEPLACE_CLIENT_ID ||
    import.meta.env.VITE_AUTH0_APP_CLIENT_ID ||
    DEFAULT_CODEPLACE_CLIENT_ID
  ).trim();
  const accountPortalUrl = (
    import.meta.env.VITE_ACCOUNT_PORTAL_URL || DEFAULT_ACCOUNT_PORTAL_URL
  ).trim();

  const redirectUri =
    typeof window !== 'undefined' ? window.location.origin : 'https://codeplace.vz.gay';

  return {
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
