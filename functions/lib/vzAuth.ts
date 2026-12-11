import type { CloudflareEnv } from '../types';

export interface VerifiedVzIdentity {
  sub: string;
  legacySub: string | null;
  primaryEmail: string | null;
  vzMail: string | null;
  emailVerified: boolean;
  name: string | null;
  picture: string | null;
}

interface JwkKey extends JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
}

interface JwksResponse {
  keys?: JwkKey[];
}

interface CachedJwks {
  issuer: string;
  keys: JwkKey[];
  fetchedAt: number;
}

const DEFAULT_VZ_ISSUER = 'https://accounts.vz.gay';
const JWKS_CACHE_TTL_MS = 5 * 60 * 1000;
let jwksCache: CachedJwks | null = null;

export function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

function normalizeIssuer(raw?: string): string {
  const val = (raw || DEFAULT_VZ_ISSUER).trim().replace(/\/+$/, '');
  return val || DEFAULT_VZ_ISSUER;
}

function decodeBase64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function parseJsonSegment<T>(segment: string): T | null {
  try {
    const bytes = decodeBase64UrlToBytes(segment);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

async function fetchJwks(
  issuer: string,
  env: Pick<CloudflareEnv, 'VZACCOUNTS'>,
  forceRefresh = false
): Promise<JwkKey[]> {
  const now = Date.now();
  if (!forceRefresh && jwksCache && jwksCache.issuer === issuer && now - jwksCache.fetchedAt < JWKS_CACHE_TTL_MS) {
    return jwksCache.keys;
  }

  const jwksUrl = `${issuer}/.well-known/jwks.json`;
  const response = env.VZACCOUNTS
    ? await env.VZACCOUNTS.fetch(jwksUrl, {
        headers: { Accept: 'application/json' },
      })
    : await fetch(jwksUrl, {
        headers: { Accept: 'application/json' },
      });

  if (!response.ok) {
    throw new Error(`Failed to fetch JWKS (${response.status})`);
  }

  const data = (await response.json()) as JwksResponse;
  const keys = Array.isArray(data.keys) ? data.keys : [];
  jwksCache = { issuer, keys, fetchedAt: now };
  return keys;
}

function selectSigningAlgorithm(alg: string, key: JwkKey): RsaHashedImportParams | EcKeyImportParams | null {
  if (alg === 'RS256' || (key.kty === 'RSA' && (!alg || alg === 'RS256'))) {
    return { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  }
  if (alg === 'ES256' || (key.kty === 'EC' && (!alg || alg === 'ES256'))) {
    return { name: 'ECDSA', namedCurve: key.crv || 'P-256' };
  }
  return null;
}

function selectVerifyParams(alg: string): AlgorithmIdentifier | EcdsaParams {
  if (alg === 'ES256') {
    return { name: 'ECDSA', hash: 'SHA-256' };
  }
  return 'RSASSA-PKCS1-v1_5';
}

function normalizeEmailClaim(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
}

function extractIdentityFromClaims(claims: Record<string, unknown>): VerifiedVzIdentity | null {
  const sub = typeof claims.sub === 'string' ? claims.sub.trim() : '';
  if (!sub) return null;

  const legacySubRaw = claims.legacy_sub ?? claims.legacySub;
  const legacySub = typeof legacySubRaw === 'string' && legacySubRaw.trim() ? legacySubRaw.trim() : null;

  const primaryEmail =
    normalizeEmailClaim(claims.primaryEmail) ??
    normalizeEmailClaim(claims.primary_email) ??
    normalizeEmailClaim(claims.email);

  const vzMail =
    normalizeEmailClaim(claims.vzMail) ??
    normalizeEmailClaim(claims.vz_mail) ??
    (primaryEmail && primaryEmail.endsWith('@vz.gay') ? primaryEmail : null);

  return {
    sub,
    legacySub,
    primaryEmail,
    vzMail,
    emailVerified: Boolean(claims.email_verified ?? claims.emailVerified ?? false),
    name: typeof claims.name === 'string' && claims.name.trim() ? claims.name.trim() : null,
    picture: typeof claims.picture === 'string' && claims.picture.trim() ? claims.picture.trim() : null,
  };
}

async function verifyViaServiceBindingUserinfo(
  token: string,
  issuer: string,
  env: Pick<CloudflareEnv, 'VZACCOUNTS'>
): Promise<VerifiedVzIdentity | null> {
  if (!env.VZACCOUNTS) return null;
  const endpoints = [`${issuer}/userinfo`, `${issuer}/oauth/userinfo`];
  for (const url of endpoints) {
    try {
      const res = await env.VZACCOUNTS.fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      if (res.ok) {
        const claims = (await res.json()) as Record<string, unknown>;
        return extractIdentityFromClaims(claims);
      }
    } catch {
      // Try next endpoint
    }
  }
  return null;
}

export async function verifyVzAccessToken(
  token: string,
  env: Pick<CloudflareEnv, 'VZACCOUNTS' | 'VZ_ACCOUNTS_ISSUER' | 'VZ_CLIENT_ID'>
): Promise<VerifiedVzIdentity | null> {
  const trimmed = token.trim();
  if (!trimmed) return null;

  const issuer = normalizeIssuer(env.VZ_ACCOUNTS_ISSUER);
  const parts = trimmed.split('.');

  if (parts.length !== 3) {
    return verifyViaServiceBindingUserinfo(trimmed, issuer, env);
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = parseJsonSegment<{ alg?: string; kid?: string; typ?: string }>(headerB64);
  const payload = parseJsonSegment<Record<string, unknown>>(payloadB64);
  if (!header || !payload) return null;

  const alg = typeof header.alg === 'string' ? header.alg : '';
  if (alg !== 'RS256' && alg !== 'ES256') {
    return null;
  }

  const tokenIssuer = typeof payload.iss === 'string' ? payload.iss.trim().replace(/\/+$/, '') : '';
  if (tokenIssuer !== issuer) {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const exp = typeof payload.exp === 'number' ? payload.exp : 0;
  if (!exp || exp + 60 < nowSeconds) {
    return null;
  }
  if (typeof payload.nbf === 'number' && payload.nbf - 60 > nowSeconds) {
    return null;
  }

  let keys: JwkKey[];
  try {
    keys = await fetchJwks(issuer, env, false);
  } catch {
    return verifyViaServiceBindingUserinfo(trimmed, issuer, env);
  }

  const findCandidates = (keyList: JwkKey[]) =>
    keyList.filter((k) => {
      if (header.kid && k.kid && k.kid !== header.kid) return false;
      if (k.use && k.use !== 'sig') return false;
      return true;
    });

  let candidates = findCandidates(keys);
  if (candidates.length === 0 && header.kid) {
    try {
      keys = await fetchJwks(issuer, env, true);
      candidates = findCandidates(keys);
    } catch {
      return null;
    }
  }

  let signingData: ArrayBuffer;
  let signatureData: ArrayBuffer;
  try {
    const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const signatureBytes = decodeBase64UrlToBytes(signatureB64);
    const signingCopy = new Uint8Array(signingInput.byteLength);
    signingCopy.set(signingInput);
    signingData = signingCopy.buffer;
    const sigCopy = new Uint8Array(signatureBytes.byteLength);
    sigCopy.set(signatureBytes);
    signatureData = sigCopy.buffer;
  } catch {
    return null;
  }

  for (const jwk of candidates) {
    const importAlg = selectSigningAlgorithm(alg, jwk);
    if (!importAlg) continue;
    try {
      const cryptoKey = await crypto.subtle.importKey('jwk', jwk, importAlg, false, ['verify']);
      const valid = await crypto.subtle.verify(
        selectVerifyParams(alg),
        cryptoKey,
        signatureData,
        signingData
      );
      if (valid) {
        return extractIdentityFromClaims(payload);
      }
    } catch {
      // Try next JWK candidate
    }
  }

  return null;
}

export async function authenticateBearerRequest(
  request: Request,
  env: Pick<CloudflareEnv, 'VZACCOUNTS' | 'VZ_ACCOUNTS_ISSUER' | 'VZ_CLIENT_ID'>
): Promise<VerifiedVzIdentity | null> {
  const authHeader = request.headers.get('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  const token = match ? match[1].trim() : '';
  if (!token) return null;
  return verifyVzAccessToken(token, env);
}
