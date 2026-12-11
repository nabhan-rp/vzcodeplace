export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface KVNamespace {
  get(key: string, type?: 'text' | 'json'): Promise<unknown>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface R2ObjectBody {
  body: ReadableStream;
  httpEtag: string;
  writeHttpMetadata(headers: Headers): void;
}

export interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
}

export interface ServiceBindingFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface CloudflareEnv {
  DB?: D1Database;
  CODEPLACE_KV?: KVNamespace;
  CODEPLACE_ASSETS?: R2Bucket;
  VZACCOUNTS?: ServiceBindingFetcher;
  CODEPLACE_DOMAIN?: string;
  MAIN_PORTAL_DOMAIN?: string;
  APP_DOMAIN?: string;
  PLAY_DOMAIN?: string;
  VZ_ACCOUNTS_ISSUER?: string;
  VZ_CLIENT_ID?: string;
  ACCOUNT_DASHBOARD_URL?: string;
  SPONSOR_DOMAIN?: string;
  DISCORD_WEBHOOK_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  BREVO_API_KEY?: string;
  BREVO_FROM_EMAIL?: string;
  SUBMISSION_NOTIFY_EMAIL?: string;
  ADMIN_SUBMISSIONS_TOKEN?: string;
  INTERNAL_RPC_SECRET?: string;
}

export interface PagesContext {
  request: Request;
  env: CloudflareEnv;
  params: Record<string, string | string[]>;
  next: () => Promise<Response>;
}

export type PagesFunction = (context: PagesContext) => Promise<Response>;
