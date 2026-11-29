/*
  Validation and normalization for the contact form payload.

  Shared between the Cloudflare Pages Function (`functions/api/contact.ts`)
  and tests. Rejects oversized fields, control characters, malformed emails
  (including `mailto:` parameter injection like `?` or `&`), and unbounded
  `needs` entries before anything reaches Firestore.
*/

export const MAX_BODY_BYTES = 16 * 1024;
export const MAX_NAME = 200;
export const MAX_EMAIL = 320;
export const MAX_MESSAGE = 5000;
export const MAX_NEEDS = 12;
export const MAX_NEED_LENGTH = 80;
export const MAX_TURNSTILE_TOKEN = 2048;

/** Strict ASCII email pattern that also forbids `mailto:` injection characters (`?`, `&`, `#`, spaces). */
export const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export interface ContactMessage {
  name: string;
  email: string;
  needs: string[];
  message: string;
  locale: 'ar' | 'en';
}

export type ValidationResult =
  | { kind: 'honeypot' }
  | { kind: 'invalid'; error: string }
  | { kind: 'ok'; message: ContactMessage; turnstileToken: string };

const CONTROL_INLINE = /[\u0000-\u001F\u007F]/g;
const CONTROL_MULTILINE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const cleanInline = (value: string) => value.replace(CONTROL_INLINE, '').trim();
const cleanMultiline = (value: string) => value.replace(CONTROL_MULTILINE, '').trim();

export function validateContactPayload(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { kind: 'invalid', error: 'invalid_payload' };
  }

  const raw = input as Record<string, unknown>;

  // Hidden honeypot field: only bots fill it.
  if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return { kind: 'honeypot' };
  }

  if (typeof raw.name !== 'string') return { kind: 'invalid', error: 'invalid_name' };
  const name = cleanInline(raw.name);
  if (name.length === 0 || name.length > MAX_NAME) {
    return { kind: 'invalid', error: 'invalid_name' };
  }

  if (typeof raw.email !== 'string') return { kind: 'invalid', error: 'invalid_email' };
  const email = cleanInline(raw.email);
  if (email.length === 0 || email.length > MAX_EMAIL || !EMAIL_PATTERN.test(email)) {
    return { kind: 'invalid', error: 'invalid_email' };
  }

  let needs: string[] = [];
  if (raw.needs !== undefined) {
    if (!Array.isArray(raw.needs) || raw.needs.length > MAX_NEEDS) {
      return { kind: 'invalid', error: 'invalid_needs' };
    }
    const seen = new Set<string>();
    for (const item of raw.needs) {
      if (typeof item !== 'string') return { kind: 'invalid', error: 'invalid_needs' };
      const cleaned = cleanInline(item);
      if (cleaned.length === 0 || cleaned.length > MAX_NEED_LENGTH) {
        return { kind: 'invalid', error: 'invalid_needs' };
      }
      seen.add(cleaned);
    }
    needs = [...seen];
  }

  let message = '';
  if (raw.message !== undefined) {
    if (typeof raw.message !== 'string') return { kind: 'invalid', error: 'invalid_message' };
    message = cleanMultiline(raw.message);
    if (message.length > MAX_MESSAGE) {
      return { kind: 'invalid', error: 'invalid_message' };
    }
  }

  const locale = raw.locale === undefined ? 'ar' : raw.locale;
  if (locale !== 'ar' && locale !== 'en') {
    return { kind: 'invalid', error: 'invalid_locale' };
  }

  const turnstileToken = typeof raw.turnstileToken === 'string' ? raw.turnstileToken.trim() : '';
  if (turnstileToken.length > MAX_TURNSTILE_TOKEN) {
    return { kind: 'invalid', error: 'invalid_turnstile' };
  }

  return {
    kind: 'ok',
    message: { name, email, needs, message, locale },
    turnstileToken,
  };
}
