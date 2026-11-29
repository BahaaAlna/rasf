import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateContactPayload } from '../src/lib/contactPayload.ts';
import { onRequestPost } from '../functions/api/contact.ts';

function makeRequest(body: unknown, headers: Record<string, string> = {}, url = 'https://rasf.studio/api/contact') {
  return new Request(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://rasf.studio',
      'CF-Connecting-IP': '203.0.113.10',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function generateTestPem(): Promise<string> {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  );
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  const b64 = Buffer.from(pkcs8).toString('base64').match(/.{1,64}/g)?.join('\n') ?? '';
  return `-----BEGIN PRIVATE KEY-----\n${b64}\n-----END PRIVATE KEY-----`;
}

test('validateContactPayload accepts a clean message and deduplicates needs', () => {
  const result = validateContactPayload({
    name: '  Bahaa\u0000 ',
    email: 'bahaa@example.com',
    needs: ['Web', 'Design', 'Web'],
    message: 'Hello\nWorld\u0007',
    locale: 'ar',
    turnstileToken: 'tok-123',
  });
  assert.equal(result.kind, 'ok');
  assert.deepEqual(result.message, {
    name: 'Bahaa',
    email: 'bahaa@example.com',
    needs: ['Web', 'Design'],
    message: 'Hello\nWorld',
    locale: 'ar',
  });
  assert.equal(result.turnstileToken, 'tok-123');
});

test('validateContactPayload catches honeypot submissions', () => {
  const result = validateContactPayload({
    name: 'Bot',
    email: 'bot@example.com',
    website: 'https://spam.example',
  });
  assert.deepEqual(result, { kind: 'honeypot' });
});

test('validateContactPayload blocks mailto injection and oversized needs', () => {
  assert.equal(
    validateContactPayload({ name: 'A', email: 'victim@x.com?bcc=evil@y.com', locale: 'en' }).kind,
    'invalid',
  );
  assert.equal(
    validateContactPayload({ name: 'A', email: 'a@b.com&body=x', locale: 'en' }).kind,
    'invalid',
  );
  assert.equal(
    validateContactPayload({ name: 'A', email: 'a@b.com', needs: ['x'.repeat(81)], locale: 'en' }).kind,
    'invalid',
  );
  assert.equal(
    validateContactPayload({ name: 'A', email: 'a@b.com', needs: Array(13).fill('ok'), locale: 'en' }).kind,
    'invalid',
  );
  assert.equal(
    validateContactPayload({ name: 'A', email: 'a@b.com', needs: [123], locale: 'en' }).kind,
    'invalid',
  );
});

test('onRequestPost rejects cross-origin, oversized, and non-JSON requests', async () => {
  const badOrigin = await onRequestPost({
    request: makeRequest({ name: 'A', email: 'a@b.com' }, { Origin: 'https://evil.example' }),
    env: {},
  });
  assert.equal(badOrigin.status, 403);

  const badType = await onRequestPost({
    request: makeRequest('name=A', { 'Content-Type': 'text/plain' }),
    env: {},
  });
  assert.equal(badType.status, 415);

  const huge = await onRequestPost({
    request: makeRequest({ name: 'A', email: 'a@b.com', message: 'x'.repeat(20_000) }),
    env: {},
  });
  assert.equal(huge.status, 413);
});

test('onRequestPost silently absorbs honeypot without calling Turnstile or Firestore', async () => {
  const res = await onRequestPost({
    request: makeRequest({ name: 'Bot', email: 'bot@x.com', website: 'http://spam.test' }),
    env: {},
  });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test('onRequestPost enforces rate limiting and fails closed without Turnstile secret', async () => {
  const limited = await onRequestPost({
    request: makeRequest({ name: 'A', email: 'a@b.com', locale: 'en', turnstileToken: 't' }),
    env: {
      CONTACT_LIMITER: { limit: async () => ({ success: false }) },
    },
  });
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get('Retry-After'));

  const missingSecret = await onRequestPost({
    request: makeRequest({ name: 'A', email: 'a@b.com', locale: 'en', turnstileToken: 't' }),
    env: {},
  });
  assert.equal(missingSecret.status, 503);
});

test('onRequestPost verifies Turnstile and writes to Firestore with service account token', async () => {
  const privateKey = await generateTestPem();
  const calls: Array<{ url: string; auth: string | null }> = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const headers = new Headers(init?.headers);
    calls.push({ url, auth: headers.get('authorization') });

    if (url.includes('turnstile/v0/siteverify')) {
      return new Response(JSON.stringify({ success: true, hostname: 'rasf.studio', action: 'contact' }), { status: 200 });
    }
    if (url.includes('oauth2.googleapis.com/token')) {
      return new Response(JSON.stringify({ access_token: 'ya29.test-token', expires_in: 3600 }), { status: 200 });
    }
    if (url.includes('firestore.googleapis.com')) {
      const body = JSON.parse(String(init?.body)) as { writes: Array<{ update: { fields: Record<string, unknown> } }> };
      assert.equal(body.writes.length, 1);
      assert.deepEqual(body.writes[0].update.fields.read, { booleanValue: false });
      return new Response(JSON.stringify({ writeResults: [{}] }), { status: 200 });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  }) as typeof fetch;

  try {
    const res = await onRequestPost({
      request: makeRequest({
        name: 'Sarah',
        email: 'sarah@example.com',
        needs: ['Branding'],
        message: 'New identity project',
        locale: 'en',
        turnstileToken: 'valid-token',
      }),
      env: {
        TURNSTILE_SECRET_KEY: 'secret-key',
        FIREBASE_SERVICE_ACCOUNT: JSON.stringify({
          project_id: 'rasf-437ae',
          client_email: 'contact-writer@rasf-437ae.iam.gserviceaccount.com',
          private_key: privateKey,
        }),
      },
    });
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { ok: true });
    assert.equal(calls.length, 3);
    assert.equal(calls[2].auth, 'Bearer ya29.test-token');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
