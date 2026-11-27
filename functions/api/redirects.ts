import type { PagesFunction } from '../types';

export const onRequestGet: PagesFunction = async (context) => {
  if (context.env.DB) {
    try {
      const { results } = await context.env.DB.prepare(
        'SELECT id, source_host, target_url, service_id FROM redirect_rules'
      ).all();
      return new Response(JSON.stringify({ redirects: results }), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      });
    } catch {
      // Fall through to defaults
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
          source_host: 'lensastudio.code.vz.gay',
          target_url: 'https://lensastudio.code.vz.gay/',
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
};
