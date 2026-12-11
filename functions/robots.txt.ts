import type { PagesFunction } from './types';

export const onRequestGet: PagesFunction = async (context) => {
  const domain = context.env.CODEPLACE_DOMAIN || 'codeplace.vz.gay';
  const origin = `https://${domain}`;
  const body = `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /internal/\n\nSitemap: ${origin}/sitemap.xml\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
