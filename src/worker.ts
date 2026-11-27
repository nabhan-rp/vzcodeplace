import { handleSubmissionsGet, handleSubmissionsPost } from '../functions/lib/submissions';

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

export interface AssetsFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface WorkerEnv {
  ASSETS: AssetsFetcher;
  DB?: D1Database;
  CODEPLACE_KV?: KVNamespace;
  CODEPLACE_ASSETS?: R2Bucket;
  CODEPLACE_DOMAIN?: string;
  MAIN_PORTAL_DOMAIN?: string;
  APP_DOMAIN?: string;
  PLAY_DOMAIN?: string;
  AUTH0_DOMAIN?: string;
  ACCOUNT_DASHBOARD_URL?: string;
  SPONSOR_DOMAIN?: string;
  DISCORD_WEBHOOK_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  BREVO_API_KEY?: string;
  BREVO_FROM_EMAIL?: string;
  SUBMISSION_NOTIFY_EMAIL?: string;
  ADMIN_SUBMISSIONS_TOKEN?: string;
}

function getCanonicalOrigin(env: WorkerEnv): string {
  const domain = env.CODEPLACE_DOMAIN || 'codeplace.vz.gay';
  return `https://${domain}`;
}

async function handleApiHub(env: WorkerEnv): Promise<Response> {
  const codeplaceDomain = env.CODEPLACE_DOMAIN || 'codeplace.vz.gay';

  return new Response(
    JSON.stringify({
      portal: 'codeplace',
      activeDomain: codeplaceDomain,
      domains: {
        codeplace: codeplaceDomain,
        portal: env.MAIN_PORTAL_DOMAIN || 'vz.gay',
        app: env.APP_DOMAIN || 'app.vz.gay',
        play: env.PLAY_DOMAIN || 'play.vz.gay',
      },
    }),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}

async function handleApiServices(env: WorkerEnv): Promise<Response> {
  const cacheKey = 'codeplace:services:v1';

  if (env.CODEPLACE_KV) {
    try {
      const cached = await env.CODEPLACE_KV.get(cacheKey, 'json');
      if (cached) {
        return new Response(JSON.stringify({ services: cached }), {
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'public, max-age=60, s-maxage=300',
          },
        });
      }
    } catch {
      // Fallback
    }
  }

  if (env.DB) {
    try {
      const { results } = await env.DB.prepare(
        'SELECT * FROM services ORDER BY sort_order ASC'
      ).all();

      if (results.length > 0 && env.CODEPLACE_KV) {
        await env.CODEPLACE_KV.put(cacheKey, JSON.stringify(results), {
          expirationTtl: 300,
        });
      }

      return new Response(JSON.stringify({ services: results }), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60, s-maxage=300',
        },
      });
    } catch {
      // Fallback
    }
  }

  return new Response(JSON.stringify({ services: [] }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function handleApiRedirects(env: WorkerEnv): Promise<Response> {
  if (env.DB) {
    try {
      const { results } = await env.DB.prepare(
        'SELECT id, source_host, target_url, service_id FROM redirect_rules'
      ).all();
      return new Response(JSON.stringify({ redirects: results }), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      });
    } catch {
      // Fallback
    }
  }

  return new Response(
    JSON.stringify({
      redirects: [
        {
          id: 'redir-code-omnipostai',
          source_host: 'omnipostai.code.vz.gay',
          target_url: 'https://omnipostai.code.vz.gay/',
          service_id: 'omnipostai',
        },
        {
          id: 'redir-code-lensastudio',
          source_host: 'lensastudio.vz.gay',
          target_url: 'https://lensastudio.vz.gay/',
          service_id: 'lensastudio',
        },
        {
          id: 'redir-code-jajanan',
          source_host: 'demo.jajanan.online',
          target_url: 'https://demo.jajanan.online/',
          service_id: 'jajanan-selfhosted',
        },
        {
          id: 'redir-code-wiyataxlms',
          source_host: 'wiyataxlms.code.vz.gay',
          target_url: 'https://wiyataxlms.orgz.top/',
          service_id: 'wiyataxlms',
        },
      ],
    }),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      },
    }
  );
}

async function handleApiAssets(pathname: string, env: WorkerEnv): Promise<Response> {
  const objectKey = pathname.replace(/^\/api\/assets\/?/, '');
  if (!objectKey || !env.CODEPLACE_ASSETS) {
    return new Response('Not Found', { status: 404 });
  }

  const object = await env.CODEPLACE_ASSETS.get(objectKey);
  if (!object) {
    return new Response('Not Found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');

  return new Response(object.body, { headers });
}

function handleDynamicRobots(origin: string): Response {
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

function handleDynamicSitemap(origin: string): Response {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${origin}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const origin = getCanonicalOrigin(env);

    if (pathname === '/api/hub') {
      return handleApiHub(env);
    }
    if (pathname === '/api/services') {
      return handleApiServices(env);
    }
    if (pathname === '/api/submissions') {
      if (request.method === 'POST') {
        return handleSubmissionsPost(request, env);
      }
      if (request.method === 'GET') {
        return handleSubmissionsGet(request, env);
      }
      return new Response('Method Not Allowed', { status: 405 });
    }
    if (pathname === '/api/redirects') {
      return handleApiRedirects(env);
    }
    if (pathname.startsWith('/api/assets/')) {
      return handleApiAssets(pathname, env);
    }

    if (pathname === '/robots.txt') {
      return handleDynamicRobots(origin);
    }
    if (pathname === '/sitemap.xml') {
      return handleDynamicSitemap(origin);
    }

    let assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status === 404 && !pathname.includes('.')) {
      const indexUrl = new URL('/index.html', url.origin);
      assetResponse = await env.ASSETS.fetch(new Request(indexUrl.toString(), request));
    }

    return assetResponse;
  },
};
