import { handleSubmissionsGet, handleSubmissionsPost } from '../lib/submissions';
import type { PagesFunction } from '../types';

export const onRequestGet: PagesFunction = async (context) => {
  return handleSubmissionsGet(context.request, context.env);
};

export const onRequestPost: PagesFunction = async (context) => {
  return handleSubmissionsPost(context.request, context.env);
};
