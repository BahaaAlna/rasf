/*
  POST /api/contact — Cloudflare Pages Function for the website's contact form.

  Replaces direct browser writes to Firestore with a hardened server-side gate:
    1. Enforces same-origin requests and JSON body size limits.
    2. Validates and sanitizes every field (`needs` length/count, email format, lengths).
    3. Rate-limits by visitor IP (`CF-Connecting-IP`) via an optional Cloudflare Rate
       Limiting binding (`CONTACT_LIMITER`) and an edge Cache API fallback.
    4. Verifies a Cloudflare Turnstile token (`TURNSTILE_SECRET_KEY`).
    5. Writes to Firestore using a Google Cloud Service Account OAuth2 bearer token
       so `dashboard/firestore.rules` can set `allow create: if false;` for public clients.

  Required Cloudflare Pages secrets (Workers & Pages -> rasf-web -> Settings -> Variables):
    - TURNSTILE_SECRET_KEY: Secret key from the Turnstile widget.
    - FIREBASE_SERVICE_ACCOUNT: Full JSON of a Firebase/GCP service account with
      Cloud Datastore User (or Firebase Admin) role — OR set both
      FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY individually.
*/

import { MAX_BODY_BYTES, validateContactPayload, type ContactMessage } from '../../src/lib/contactPayload.ts';
import { PROJECT_ID as DEFAULT_PROJECT_ID } from '../../src/lib/firebaseProject.ts';

interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  FIREBASE_SERVICE_ACCOUNT?: string;
  FIREBASE_CLIENT_EMAIL?: string;
  FIREBASE_PRIVATE_KEY?: string;
  FIREBASE_PROJECT_ID?: string;
  CONTACT_LIMITER?: RateLimitBinding;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface ServiceAccount {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

interface CachedToken {
  accessToken: string;
  expiresAt: number;
  clientEmail: string;
}

const RATE_WINDOW_SEC = 10 * 60;
const RATE_MAX_REQUESTS = 5;
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const FIRESTORE_SCOPE = 'https://www.googleapis.com/auth/datastore';

let cachedToken: CachedToken | null = null;

function json(body: Record<string, unknown>, status: number, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function isAllowedOrigin(request: Request, url: URL): boolean {
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return false;
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site') return false;
  return true;
}

async function readLimitedJson(request: Request): Promise<{ ok: true; data: unknown } | { ok: false; status: number }> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    return { ok: false, status: 415 };
  }

  const declaredLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413 };
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413 };
  }

  try {
    return { ok: true, data: JSON.parse(raw) as unknown };
  } catch {
    return { ok: false, status: 400 };
  }
}

/**
 * Per-IP rate limiting. Uses the native Cloudflare Rate Limiting binding if
 * configured, plus a per-edge-PoP Cache API counter as a zero-config fallback.
 */
async function checkRateLimit(ip: string, env: Env): Promise<{ allowed: boolean; retryAfter: number }> {
  if (env.CONTACT_LIMITER) {
    try {
      const { success } = await env.CONTACT_LIMITER.limit({ key: ip });
      if (!success) return { allowed: false, retryAfter: RATE_WINDOW_SEC };
    } catch (error) {
      console.error('CONTACT_LIMITER failed:', String(error));
    }
  }

  if (ip === 'unknown' || typeof caches === 'undefined') return { allowed: true, retryAfter: 0 };

  try {
    const cache = (caches as CacheStorage & { default?: Cache }).default;
    if (!cache) return { allowed: true, retryAfter: 0 };

    const nowSec = Math.floor(Date.now() / 1000);
    const bucket = Math.floor(nowSec / RATE_WINDOW_SEC);
    const remaining = Math.max(1, (bucket + 1) * RATE_WINDOW_SEC - nowSec);
    const cacheKey = new Request(`https://rate-limit.rasf.internal/contact/${encodeURIComponent(ip)}/${bucket}`);

    const existing = await cache.match(cacheKey);
    const count = existing ? Number(await existing.text()) || 0 : 0;
    if (count >= RATE_MAX_REQUESTS) {
      return { allowed: false, retryAfter: remaining };
    }

    await cache.put(
      cacheKey,
      new Response(String(count + 1), {
        headers: { 'Cache-Control': `public, max-age=${remaining}` },
      }),
    );
  } catch (error) {
    console.error('Cache rate limiter skipped:', String(error));
  }

  return { allowed: true, retryAfter: 0 };
}

interface TurnstileOutcome {
  success?: boolean;
  hostname?: string;
  action?: string;
  'error-codes'?: string[];
}

async function verifyTurnstile(secret: string, token: string, ip: string, expectedHost: string): Promise<boolean> {
  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (ip !== 'unknown') form.set('remoteip', ip);

  const response = await fetch(TURNSTILE_VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return false;

  const outcome = (await response.json()) as TurnstileOutcome;
  if (!outcome.success) return false;
  if (expectedHost === 'rasf.studio' && outcome.hostname && outcome.hostname !== expectedHost) return false;
  if (outcome.action && outcome.action !== 'contact') return false;
  return true;
}

function loadServiceAccount(env: Env): ServiceAccount | null {
  if (env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const parsed = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT) as Record<string, unknown>;
      const clientEmail = typeof parsed.client_email === 'string' ? parsed.client_email : '';
      const privateKey = typeof parsed.private_key === 'string' ? parsed.private_key : '';
      const projectId =
        env.FIREBASE_PROJECT_ID || (typeof parsed.project_id === 'string' ? parsed.project_id : DEFAULT_PROJECT_ID);
      if (clientEmail && privateKey) return { projectId, clientEmail, privateKey };
    } catch (error) {
      console.error('Invalid FIREBASE_SERVICE_ACCOUNT JSON:', String(error));
      return null;
    }
  }

  if (env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) {
    return {
      projectId: env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }

  return null;
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToDer(pem: string): ArrayBuffer {
  const body = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function getAccessToken(account: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.clientEmail === account.clientEmail && cachedToken.expiresAt - 60 > now) {
    return cachedToken.accessToken;
  }

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: account.clientEmail,
      sub: account.clientEmail,
      aud: GOOGLE_TOKEN_URL,
      scope: FIRESTORE_SCOPE,
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${payload}`;

  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToDer(account.privateKey),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const assertion = `${unsigned}.${base64UrlEncode(new Uint8Array(signature))}`;

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Google OAuth token exchange failed: ${response.status}`);
  }

  const tokenData = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!tokenData.access_token) throw new Error('Google OAuth response missing access_token');

  cachedToken = {
    accessToken: tokenData.access_token,
    expiresAt: now + (tokenData.expires_in ?? 3600),
    clientEmail: account.clientEmail,
  };
  return tokenData.access_token;
}

const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 20);
const str = (value: string) => ({ stringValue: value });

async function saveMessage(account: ServiceAccount, message: ContactMessage): Promise<void> {
  const accessToken = await getAccessToken(account);
  const endpoint = `https://firestore.googleapis.com/v1/projects/${account.projectId}/databases/(default)/documents:commit`;
  const docName = `projects/${account.projectId}/databases/(default)/documents/messages/${newId()}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: docName,
            fields: {
              name: str(message.name),
              email: str(message.email),
              needs: { arrayValue: { values: message.needs.map(str) } },
              message: str(message.message),
              locale: str(message.locale),
              read: { booleanValue: false },
            },
          },
          updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
          currentDocument: { exists: false },
        },
      ],
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Firestore commit failed: ${response.status}`);
  }
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  const url = new URL(request.url);
  if (!isAllowedOrigin(request, url)) {
    return json({ ok: false, error: 'forbidden_origin' }, 403);
  }

  const parsed = await readLimitedJson(request);
  if (!parsed.ok) {
    return json({ ok: false, error: parsed.status === 413 ? 'payload_too_large' : 'invalid_request' }, parsed.status);
  }

  const validated = validateContactPayload(parsed.data);
  if (validated.kind === 'honeypot') {
    return json({ ok: true }, 200);
  }
  if (validated.kind === 'invalid') {
    return json({ ok: false, error: validated.error }, 400);
  }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const rate = await checkRateLimit(ip, env);
  if (!rate.allowed) {
    return json({ ok: false, error: 'rate_limited' }, 429, { 'Retry-After': String(rate.retryAfter) });
  }

  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('Missing TURNSTILE_SECRET_KEY secret');
    return json({ ok: false, error: 'service_unavailable' }, 503);
  }
  if (!validated.turnstileToken) {
    return json({ ok: false, error: 'missing_turnstile' }, 400);
  }

  let human = false;
  try {
    human = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, validated.turnstileToken, ip, url.hostname);
  } catch (error) {
    console.error('Turnstile verification error:', String(error));
    return json({ ok: false, error: 'verification_unavailable' }, 502);
  }
  if (!human) {
    return json({ ok: false, error: 'turnstile_failed' }, 403);
  }

  const account = loadServiceAccount(env);
  if (!account) {
    console.error('Missing Firebase service account credentials');
    return json({ ok: false, error: 'service_unavailable' }, 503);
  }

  try {
    await saveMessage(account, validated.message);
  } catch (error) {
    console.error('Failed to save contact message:', String(error));
    return json({ ok: false, error: 'save_failed' }, 502);
  }

  return json({ ok: true }, 201);
}
