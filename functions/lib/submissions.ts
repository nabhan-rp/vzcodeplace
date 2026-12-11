import type { CloudflareEnv } from '../types';
import { authenticateBearerRequest, timingSafeEqual } from './vzAuth';

export interface SubmissionEnv extends Pick<
  CloudflareEnv,
  | 'DB'
  | 'CODEPLACE_KV'
  | 'VZACCOUNTS'
  | 'VZ_ACCOUNTS_ISSUER'
  | 'VZ_CLIENT_ID'
  | 'DISCORD_WEBHOOK_URL'
  | 'TELEGRAM_BOT_TOKEN'
  | 'TELEGRAM_CHAT_ID'
  | 'BREVO_API_KEY'
  | 'BREVO_FROM_EMAIL'
  | 'SUBMISSION_NOTIFY_EMAIL'
  | 'ADMIN_SUBMISSIONS_TOKEN'
> {}

interface SubmissionPayload {
  type?: unknown;
  projectTitle?: unknown;
  email?: unknown;
  stack?: unknown;
  demoOrRepoUrl?: unknown;
  licenseModel?: unknown;
  notes?: unknown;
}

const ALLOWED_STACKS = new Set([
  'react_ts',
  'cloudflare_edge',
  'nextjs_fullstack',
  'php_laravel',
]);

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function isValidHttpsUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function checkRateLimit(request: Request, env: SubmissionEnv): Promise<boolean> {
  if (!env.CODEPLACE_KV) return true;
  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const key = `ratelimit:submissions:${ip}`;

  try {
    const existing = await env.CODEPLACE_KV.get(key, 'text');
    const count = existing ? Number.parseInt(String(existing), 10) || 0 : 0;
    if (count >= 10) {
      return false;
    }
    await env.CODEPLACE_KV.put(key, String(count + 1), { expirationTtl: 600 });
  } catch {
    // Allow request if KV temporarily fails
  }
  return true;
}

async function notifyDiscord(
  webhookUrl: string,
  record: {
    id: string;
    type: string;
    projectTitle: string;
    email: string;
    stack: string;
    demoOrRepoUrl: string;
    licenseModel: string;
    notes: string;
  }
): Promise<boolean> {
  try {
    const parsed = new URL(webhookUrl);
    if (
      parsed.protocol !== 'https:' ||
      (parsed.hostname !== 'discord.com' && parsed.hostname !== 'discordapp.com')
    ) {
      return false;
    }

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'VZ Codeplace',
        embeds: [
          {
            title: `[${record.type === 'custom_request' ? 'Custom Request' : 'Code Submission'}] ${record.projectTitle}`,
            color: 2450411,
            fields: [
              { name: 'ID', value: record.id, inline: true },
              { name: 'Stack', value: record.stack, inline: true },
              { name: 'License / Scope', value: record.licenseModel, inline: true },
              { name: 'Contact Email', value: record.email, inline: true },
              ...(record.demoOrRepoUrl
                ? [{ name: 'Demo / Repo', value: record.demoOrRepoUrl, inline: false }]
                : []),
              { name: 'Notes', value: record.notes.slice(0, 900), inline: false },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function notifyTelegram(
  botToken: string,
  chatId: string,
  record: {
    id: string;
    type: string;
    projectTitle: string;
    email: string;
    stack: string;
    demoOrRepoUrl: string;
    licenseModel: string;
    notes: string;
  }
): Promise<boolean> {
  try {
    const label = record.type === 'custom_request' ? 'Custom Request' : 'Code Submission';
    const message = [
      `<b>VZ Codeplace · ${escapeHtml(label)}</b>`,
      `<b>Project:</b> ${escapeHtml(record.projectTitle)}`,
      `<b>Email:</b> ${escapeHtml(record.email)}`,
      `<b>Stack:</b> ${escapeHtml(record.stack)} · <b>License:</b> ${escapeHtml(record.licenseModel)}`,
      record.demoOrRepoUrl ? `<b>URL:</b> ${escapeHtml(record.demoOrRepoUrl)}` : '',
      `<b>Notes:</b> ${escapeHtml(record.notes.slice(0, 1200))}`,
      `<code>${escapeHtml(record.id)}</code>`,
    ]
      .filter(Boolean)
      .join('\n');

    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function parseSenderAddress(raw: string | undefined): { name: string; email: string } {
  const fallbackName = 'VZ Codeplace';
  const fallbackEmail = 'noreply@vz.gay';
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { name: fallbackName, email: fallbackEmail };
  }

  const namedMatch = /^(.+?)\s*<([^<>@\s]+@[^<>@\s]+)>$/.exec(trimmed);
  if (namedMatch) {
    const cleanName = namedMatch[1].trim().replace(/^["']|["']$/g, '') || fallbackName;
    return { name: cleanName, email: namedMatch[2].trim() };
  }

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { name: fallbackName, email: trimmed };
  }

  return { name: fallbackName, email: fallbackEmail };
}

async function notifyEmail(
  env: SubmissionEnv,
  record: {
    id: string;
    type: string;
    projectTitle: string;
    email: string;
    stack: string;
    demoOrRepoUrl: string;
    licenseModel: string;
    notes: string;
  }
): Promise<boolean> {
  const apiKey = (env.BREVO_API_KEY || '').trim();
  const toEmail = (env.SUBMISSION_NOTIFY_EMAIL || '').trim();
  if (!apiKey || !toEmail) return false;

  const sender = parseSenderAddress(env.BREVO_FROM_EMAIL);
  const subject = `[VZ Codeplace] ${record.type === 'custom_request' ? 'Permintaan Kode' : 'Listing Kode'}: ${record.projectTitle}`;
  const textBody = [
    `ID: ${record.id}`,
    `Tipe: ${record.type}`,
    `Proyek: ${record.projectTitle}`,
    `Email Pengirim: ${record.email}`,
    `Tech Stack: ${record.stack}`,
    `Model Lisensi: ${record.licenseModel}`,
    `URL Demo/Repo: ${record.demoOrRepoUrl || '-'}`,
    '',
    'Catatan:',
    record.notes,
  ].join('\n');

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender,
        to: [{ email: toEmail }],
        replyTo: { email: record.email },
        subject,
        textContent: textBody,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function handleSubmissionsPost(
  request: Request,
  env: SubmissionEnv
): Promise<Response> {
  const allowed = await checkRateLimit(request, env);
  if (!allowed) {
    return jsonResponse({ error: 'Too many requests. Please wait a few minutes.' }, 429);
  }

  let body: SubmissionPayload;
  try {
    body = (await request.json()) as SubmissionPayload;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const verifiedUser = await authenticateBearerRequest(request, env);

  const type = body.type === 'custom_request' ? 'custom_request' : 'submit_code';
  const projectTitle = typeof body.projectTitle === 'string' ? body.projectTitle.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const rawStack = typeof body.stack === 'string' ? body.stack.trim() : 'react_ts';
  const stack = ALLOWED_STACKS.has(rawStack) ? rawStack : 'react_ts';
  const demoOrRepoUrl =
    typeof body.demoOrRepoUrl === 'string' ? body.demoOrRepoUrl.trim() : '';
  const licenseModel =
    typeof body.licenseModel === 'string'
      ? body.licenseModel.trim().slice(0, 80)
      : 'Commercial Team';
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    projectTitle.length < 3 ||
    projectTitle.length > 140 ||
    email.length > 180 ||
    !emailRegex.test(email) ||
    notes.length < 10 ||
    notes.length > 2000 ||
    demoOrRepoUrl.length > 500 ||
    !isValidHttpsUrl(demoOrRepoUrl)
  ) {
    return jsonResponse({ error: 'Validation failed' }, 400);
  }

  const id = `sub_${crypto.randomUUID()}`;
  const ownerSub = verifiedUser?.sub ?? null;
  let savedToD1 = false;

  if (env.DB) {
    try {
      const result = await env.DB.prepare(
        `INSERT INTO codeplace_submissions
          (id, submission_type, project_title, contact_email, owner_sub, status, primary_stack, demo_or_repo_url, license_model, notes)
         VALUES (?, ?, ?, ?, ?, 'submitted', ?, ?, ?, ?)`
      )
        .bind(id, type, projectTitle, email, ownerSub, stack, demoOrRepoUrl, licenseModel, notes)
        .run();
      savedToD1 = result.success !== false;
    } catch {
      // Fallback for pre-migration table without owner_sub/status columns
      try {
        const result = await env.DB.prepare(
          `INSERT INTO codeplace_submissions
            (id, submission_type, project_title, contact_email, primary_stack, demo_or_repo_url, license_model, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(id, type, projectTitle, email, stack, demoOrRepoUrl, licenseModel, notes)
          .run();
        savedToD1 = result.success !== false;
      } catch {
        savedToD1 = false;
      }
    }
  }

  const record = {
    id,
    type,
    projectTitle,
    email,
    stack,
    demoOrRepoUrl,
    licenseModel,
    notes,
  };

  const notifications: Array<{ channel: string; promise: Promise<boolean> }> = [];
  if (env.DISCORD_WEBHOOK_URL) {
    notifications.push({
      channel: 'discord',
      promise: notifyDiscord(env.DISCORD_WEBHOOK_URL.trim(), record),
    });
  }
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    notifications.push({
      channel: 'telegram',
      promise: notifyTelegram(
        env.TELEGRAM_BOT_TOKEN.trim(),
        env.TELEGRAM_CHAT_ID.trim(),
        record
      ),
    });
  }
  if (env.BREVO_API_KEY && env.SUBMISSION_NOTIFY_EMAIL) {
    notifications.push({
      channel: 'email',
      promise: notifyEmail(env, record),
    });
  }

  const settled = await Promise.allSettled(notifications.map((n) => n.promise));
  const notifiedChannels: string[] = [];
  settled.forEach((result, idx) => {
    if (result.status === 'fulfilled' && result.value) {
      notifiedChannels.push(notifications[idx].channel);
    }
  });

  return jsonResponse(
    {
      ok: true,
      id,
      receivedAt: new Date().toISOString(),
      savedToD1,
      notifiedChannels,
    },
    201
  );
}

export async function handleMySubmissionsGet(
  request: Request,
  env: SubmissionEnv
): Promise<Response> {
  const identity = await authenticateBearerRequest(request, env);
  if (!identity) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  if (!env.DB) {
    return jsonResponse({ submissions: [] }, 200);
  }

  const emails = Array.from(
    new Set([identity.primaryEmail, identity.vzMail].filter((v): v is string => Boolean(v)))
  );
  const subs = Array.from(
    new Set([identity.sub, identity.legacySub].filter((v): v is string => Boolean(v)))
  );

  if (emails.length === 0 && subs.length === 0) {
    return jsonResponse({ submissions: [] }, 200);
  }

  try {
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

    const { results } = await env.DB.prepare(
      `SELECT id, submission_type, project_title, contact_email, status, primary_stack, demo_or_repo_url, license_model, created_at
       FROM codeplace_submissions
       WHERE ${predicates.join(' OR ')}
       ORDER BY created_at DESC
       LIMIT 50`
    )
      .bind(...params)
      .all();

    return jsonResponse({ submissions: results }, 200);
  } catch {
    if (emails.length === 0) {
      return jsonResponse({ submissions: [] }, 200);
    }
    try {
      const placeholders = emails.map(() => '?').join(', ');
      const { results } = await env.DB.prepare(
        `SELECT id, submission_type, project_title, contact_email, primary_stack, demo_or_repo_url, license_model, created_at
         FROM codeplace_submissions
         WHERE lower(contact_email) IN (${placeholders})
         ORDER BY created_at DESC
         LIMIT 50`
      )
        .bind(...emails)
        .all();

      return jsonResponse({ submissions: results }, 200);
    } catch {
      return jsonResponse({ error: 'Failed to read submissions' }, 500);
    }
  }
}

export async function handleSubmissionsGet(
  request: Request,
  env: SubmissionEnv
): Promise<Response> {
  const configuredToken = (env.ADMIN_SUBMISSIONS_TOKEN || '').trim();
  if (!configuredToken) {
    return jsonResponse(
      { error: 'Admin review token is not configured on the edge server.' },
      503
    );
  }

  const authHeader = request.headers.get('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  const providedToken = match ? match[1].trim() : '';

  if (!providedToken || !timingSafeEqual(providedToken, configuredToken)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  if (!env.DB) {
    return jsonResponse({ submissions: [], d1Connected: false }, 200);
  }

  try {
    const { results } = await env.DB.prepare(
      `SELECT id, submission_type, project_title, contact_email, owner_sub, status, primary_stack, demo_or_repo_url, license_model, notes, created_at
       FROM codeplace_submissions
       ORDER BY created_at DESC
       LIMIT 100`
    ).all();

    return jsonResponse({ submissions: results, d1Connected: true }, 200);
  } catch {
    try {
      const { results } = await env.DB.prepare(
        `SELECT id, submission_type, project_title, contact_email, primary_stack, demo_or_repo_url, license_model, notes, created_at
         FROM codeplace_submissions
         ORDER BY created_at DESC
         LIMIT 100`
      ).all();

      return jsonResponse({ submissions: results, d1Connected: true }, 200);
    } catch {
      return jsonResponse({ error: 'Failed to read D1 submissions' }, 500);
    }
  }
}
