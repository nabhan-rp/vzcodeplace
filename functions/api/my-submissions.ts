import { handleMySubmissionsGet } from '../lib/submissions';
import type { PagesFunction } from '../types';

export const onRequestGet: PagesFunction = async (context) => {
  return handleMySubmissionsGet(context.request, context.env);
};
