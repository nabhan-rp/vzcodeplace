import type { PagesFunction } from './types';
import { SEO_CATALOG_ITEMS } from '../src/data/seoCatalog';

export const onRequestGet: PagesFunction = async (context) => {
  const domain = context.env.CODEPLACE_DOMAIN || 'codeplace.vz.gay';
  const origin = `https://${domain}`;

  const itemUrls = SEO_CATALOG_ITEMS.map(
    (item) => `  <url>
    <loc>${origin}/code/${item.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>${item.status === 'live' ? '0.9' : '0.7'}</priority>
  </url>`
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
${itemUrls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
