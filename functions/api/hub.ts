import type { PagesFunction } from '../types';

export const onRequestGet: PagesFunction = async (context) => {
  const codeplaceDomain = context.env.CODEPLACE_DOMAIN || 'codeplace.vz.gay';

  return new Response(
    JSON.stringify({
      portal: 'codeplace',
      activeDomain: codeplaceDomain,
      domains: {
        codeplace: codeplaceDomain,
        portal: context.env.MAIN_PORTAL_DOMAIN || 'vz.gay',
        app: context.env.APP_DOMAIN || 'app.vz.gay',
        play: context.env.PLAY_DOMAIN || 'play.vz.gay',
      },
    }),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
};
