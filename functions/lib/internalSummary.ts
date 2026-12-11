import type { CloudflareEnv } from '../types';
import { timingSafeEqual } from './vzAuth';

interface SubmissionAggRow {
  total_count: number | string;
  published_count?: number | string | null;
  last_created_at?: string | null;
}

interface LatestSubmissionRow {
  project_title?: string | null;
  submission_type?: string | null;
  status?: string | null;
  created_at?: string | null;
}

export interface InternalUserSummaryResponse {
  serviceId: 'codeplace';
  hasActivity: boolean;
  summaryId: string;
  summaryEn: string;
  highlights: Array<{
    labelId: string;
    labelEn: string;
    value: string;
  }>;
  lastActivityAt: string | null;
}

function jsonNoStore(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function toIsoTimestamp(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const isoCandidate = trimmed.includes('T')
    ? trimmed
    : `${trimmed.replace(' ', 'T')}Z`;
  const parsed = new Date(isoCandidate);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function normalizeEmail(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) ? cleaned : null;
}

function dedupeValues(values: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const val of values) {
    if (!val) continue;
    const trimmed = val.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function buildEmptySummary(): InternalUserSummaryResponse {
  return {
    serviceId: 'codeplace',
    hasActivity: false,
    summaryId: 'Belum ada proyek dikirim di VZ Codeplace',
    summaryEn: 'No submitted projects on VZ Codeplace yet',
    highlights: [
      {
        labelId: 'Proyek dikirim',
        labelEn: 'Submitted projects',
        value: '0',
      },
    ],
    lastActivityAt: null,
  };
}

function formatStatusLabel(status: string | null | undefined): string {
  switch ((status || '').toLowerCase()) {
    case 'published':
      return 'Published';
    case 'in_review':
      return 'In review';
    case 'archived':
      return 'Archived';
    default:
      return 'Submitted';
  }
}

export async function handleInternalUserSummary(
  request: Request,
  env: Pick<CloudflareEnv, 'DB' | 'INTERNAL_RPC_SECRET'>
): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonNoStore({ error: 'Method Not Allowed' }, 405);
  }

  const configuredSecret = (env.INTERNAL_RPC_SECRET || '').trim();
  if (!configuredSecret) {
    return jsonNoStore({ error: 'Internal RPC secret is not configured.' }, 503);
  }

  const providedSecret = (request.headers.get('X-VZ-Internal-Secret') || '').trim();
  if (!providedSecret || !timingSafeEqual(providedSecret, configuredSecret)) {
    return jsonNoStore({ error: 'Unauthorized' }, 401);
  }

  const url = new URL(request.url);
  const requestedServiceId = (url.searchParams.get('serviceId') || 'codeplace').trim().toLowerCase();
  if (requestedServiceId && requestedServiceId !== 'codeplace') {
    return jsonNoStore({ error: 'Unsupported serviceId' }, 400);
  }

  if (!env.DB) {
    return jsonNoStore(buildEmptySummary(), 200);
  }

  const userSub = (request.headers.get('X-VZ-User-Sub') || '').trim() || null;
  const legacySub = (request.headers.get('X-VZ-Legacy-Sub') || '').trim() || null;
  const primaryEmail = normalizeEmail(request.headers.get('X-VZ-User-Email'));
  const vzMail = normalizeEmail(request.headers.get('X-VZ-Mail'));

  const emails = dedupeValues([primaryEmail, vzMail]);
  const subs = dedupeValues([userSub, legacySub]);

  if (emails.length === 0 && subs.length === 0) {
    return jsonNoStore(buildEmptySummary(), 200);
  }

  let totalCount = 0;
  let publishedCount = 0;
  let lastCreatedAt: string | null = null;
  let latestRow: LatestSubmissionRow | null = null;

  try {
    // Primary STRICTLY READ-ONLY SELECT supporting owner_sub + lower(contact_email) IN (...)
    const predicates: string[] = [];
    const params: string[] = [];

    if (emails.length > 0) {
      predicates.push(`lower(contact_email) IN (${emails.map(() => '?').join(', ')})`);
      params.push(...emails);
    }
    if (subs.length > 0) {
      predicates.push(`owner_sub IN (${subs.map(() => '?').join(', ')})`);
      params.push(...subs);
    }

    const whereClause = predicates.join(' OR ');

    const agg = await env.DB.prepare(
      `SELECT
         COUNT(*) AS total_count,
         SUM(CASE WHEN lower(COALESCE(status, '')) = 'published' THEN 1 ELSE 0 END) AS published_count,
         MAX(created_at) AS last_created_at
       FROM codeplace_submissions
       WHERE ${whereClause}`
    )
      .bind(...params)
      .first<SubmissionAggRow>();

    totalCount = Number(agg?.total_count ?? 0) || 0;
    publishedCount = Number(agg?.published_count ?? 0) || 0;
    lastCreatedAt = agg?.last_created_at ?? null;

    if (totalCount > 0) {
      latestRow = await env.DB.prepare(
        `SELECT project_title, submission_type, status, created_at
         FROM codeplace_submissions
         WHERE ${whereClause}
         ORDER BY created_at DESC
         LIMIT 1`
      )
        .bind(...params)
        .first<LatestSubmissionRow>();
    }
  } catch {
    // Fallback STRICTLY READ-ONLY SELECT for pre-migration schemas without owner_sub/status
    if (emails.length === 0) {
      return jsonNoStore(buildEmptySummary(), 200);
    }

    try {
      const emailPlaceholders = emails.map(() => '?').join(', ');
      const agg = await env.DB.prepare(
        `SELECT COUNT(*) AS total_count, MAX(created_at) AS last_created_at
         FROM codeplace_submissions
         WHERE lower(contact_email) IN (${emailPlaceholders})`
      )
        .bind(...emails)
        .first<SubmissionAggRow>();

      totalCount = Number(agg?.total_count ?? 0) || 0;
      publishedCount = 0;
      lastCreatedAt = agg?.last_created_at ?? null;

      if (totalCount > 0) {
        latestRow = await env.DB.prepare(
          `SELECT project_title, submission_type, created_at
           FROM codeplace_submissions
           WHERE lower(contact_email) IN (${emailPlaceholders})
           ORDER BY created_at DESC
           LIMIT 1`
        )
          .bind(...emails)
          .first<LatestSubmissionRow>();
      }
    } catch {
      return jsonNoStore(buildEmptySummary(), 200);
    }
  }

  if (totalCount === 0) {
    return jsonNoStore(buildEmptySummary(), 200);
  }

  const lastActivityAt = toIsoTimestamp(latestRow?.created_at ?? lastCreatedAt);
  const summaryId =
    publishedCount > 0
      ? `${publishedCount} proyek terbit di VZ Codeplace`
      : `${totalCount} pengajuan proyek di VZ Codeplace`;
  const summaryEn =
    publishedCount > 0
      ? `${publishedCount} ${publishedCount === 1 ? 'project' : 'projects'} published on VZ Codeplace`
      : `${totalCount} submitted ${totalCount === 1 ? 'project' : 'projects'} on VZ Codeplace`;

  const highlights: InternalUserSummaryResponse['highlights'] = [
    {
      labelId: 'Proyek dikirim',
      labelEn: 'Submitted projects',
      value: String(totalCount),
    },
    {
      labelId: 'Proyek terbit',
      labelEn: 'Published projects',
      value: String(publishedCount),
    },
  ];

  if (latestRow?.project_title) {
    const statusText = formatStatusLabel(latestRow.status);
    highlights.push({
      labelId: 'Publikasi terakhir',
      labelEn: 'Latest submission',
      value: `${latestRow.project_title} (${statusText})`,
    });
  }

  return jsonNoStore(
    {
      serviceId: 'codeplace',
      hasActivity: true,
      summaryId,
      summaryEn,
      highlights,
      lastActivityAt,
    } satisfies InternalUserSummaryResponse,
    200
  );
}
