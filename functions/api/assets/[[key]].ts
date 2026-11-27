import type { PagesFunction } from '../../types';

export const onRequestGet: PagesFunction = async (context) => {
  const keyParam = context.params.key;
  const objectKey = Array.isArray(keyParam) ? keyParam.join('/') : keyParam;

  if (!objectKey || !context.env.CODEPLACE_ASSETS) {
    return new Response('Not Found', { status: 404 });
  }

  const object = await context.env.CODEPLACE_ASSETS.get(objectKey);
  if (!object) {
    return new Response('Not Found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');

  return new Response(object.body, { headers });
};
