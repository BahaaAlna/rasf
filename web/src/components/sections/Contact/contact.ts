/*
  Contact's small behaviours. Markup and styles live in Contact.astro.

  The form: sending it posts to `/api/contact` (a Cloudflare Pages Function),
  which checks Turnstile, rate-limits by IP, validates the fields, and saves
  the message into Firestore for the dashboard's Messages. Required fields
  are checked first; a hidden field catches simple bots before any request.
  If it can't be sent, the page says so and points to the email address.

  The copy button: puts the studio's email on the clipboard and says so
  for a moment — or, where the clipboard is refused, selects it.

  The wheel: starts just under the location line. CSS alone can't place
  the section's own edge-to-edge layer level with a line inside the
  column, so its top is measured here and handed over as --wheel-top.
*/

interface TurnstileAPI {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      language?: string;
      theme?: 'light' | 'dark' | 'auto';
      appearance?: 'always' | 'execute' | 'interaction-only';
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    },
  ): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileAPI;
  }
}

const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let turnstileLoader: Promise<TurnstileAPI | null> | null = null;

function loadTurnstile(): Promise<TurnstileAPI | null> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileLoader) return turnstileLoader;

  turnstileLoader = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.turnstile ?? null), { once: true });
      existing.addEventListener('error', () => {
        turnstileLoader = null;
        resolve(null);
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.turnstile ?? null);
    script.onerror = () => {
      turnstileLoader = null;
      resolve(null);
    };
    document.head.appendChild(script);
  });

  return turnstileLoader;
}

/*
  Set up on every page load, not once: the ClientRouter swaps the whole
  document, and the previous page's listeners go with it.
*/
export function initContact() {
  const stop = new AbortController();
  document.addEventListener('astro:before-swap', () => stop.abort(), { once: true, signal: stop.signal });

  sendMessage(stop.signal);
  copyEmail(stop.signal);
  placeWheel(stop.signal);
}

function placeWheel(signal: AbortSignal) {
  const section = document.querySelector<HTMLElement>('#contact');
  const line = section?.querySelector<HTMLElement>('[data-wheel-start]');
  if (!section || !line) return;

  // offsetTop is laid-out position, so the reveal's rise doesn't skew it.
  // It counts from the nearest offsetParent, which may sit inside the
  // section, so add them up until the section itself.
  const place = () => {
    let top = line.offsetHeight;
    for (let el: HTMLElement | null = line; el && el !== section; el = el.offsetParent as HTMLElement | null) {
      top += el.offsetTop;
    }
    section.style.setProperty('--wheel-top', `${top}px`);
  };
  const watch = new ResizeObserver(place);
  watch.observe(section);
  signal.addEventListener('abort', () => watch.disconnect());
}

interface TurnstileController {
  enabled: boolean;
  getToken(): Promise<string>;
  reset(): void;
}

function setupTurnstile(form: HTMLFormElement, signal: AbortSignal): TurnstileController {
  const container = form.querySelector<HTMLElement>('[data-turnstile]');
  const sitekey = container?.dataset.sitekey?.trim() ?? '';
  if (!container || !sitekey) {
    return { enabled: false, getToken: async () => '', reset: () => {} };
  }

  let widgetId: string | null = null;
  let token = '';
  let mounted = false;
  const waiters: Array<(value: string) => void> = [];

  const flushWaiters = (value: string) => {
    while (waiters.length) waiters.shift()?.(value);
  };

  const mount = async () => {
    if (mounted || signal.aborted) return;
    mounted = true;
    const api = await loadTurnstile();
    if (!api || signal.aborted) {
      mounted = false;
      flushWaiters('');
      return;
    }
    widgetId = api.render(container, {
      sitekey,
      action: 'contact',
      language: container.dataset.locale === 'en' ? 'en' : 'ar',
      theme: 'light',
      appearance: 'interaction-only',
      callback: (value) => {
        token = value;
        flushWaiters(value);
      },
      'expired-callback': () => {
        token = '';
      },
      'error-callback': () => {
        token = '';
        flushWaiters('');
      },
    });
  };

  // Load lazily once the contact section is close to view, or immediately on focus.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        void mount();
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(form);
    signal.addEventListener('abort', () => io.disconnect());
  } else {
    void mount();
  }

  form.addEventListener('focusin', () => void mount(), { once: true, signal });
  signal.addEventListener('abort', () => {
    flushWaiters('');
    if (widgetId) {
      try {
        window.turnstile?.remove(widgetId);
      } catch {
        // Widget may already be detached by a router swap.
      }
      widgetId = null;
    }
  });

  return {
    enabled: true,
    async getToken() {
      if (token) return token;
      await mount();
      if (token) return token;
      return new Promise<string>((resolve) => {
        let settled = false;
        const done = (value: string) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve(value);
        };
        const timer = window.setTimeout(() => done(''), 4000);
        waiters.push(done);
      });
    },
    reset() {
      token = '';
      if (widgetId) {
        try {
          window.turnstile?.reset(widgetId);
        } catch {
          // Ignore if Turnstile hasn't finished initializing.
        }
      }
    },
  };
}

function sendMessage(signal: AbortSignal) {
  const form = document.querySelector<HTMLFormElement>('[data-brief]');
  const status = form?.querySelector<HTMLElement>('[data-status]');
  if (!form || !status) return;

  const turnstile = setupTurnstile(form, signal);

  const say = (state: 'sending' | 'sent' | 'failed' | null, message?: string) => {
    if (state) form.dataset.state = state;
    else delete form.dataset.state;
    status.textContent = message ?? (state ? (form.dataset[state] ?? '') : '');
  };

  form.addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();
      if (form.dataset.state === 'sending') return;
      // Show what's missing, and stop there, until the form is complete.
      form.dataset.tried = '';
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const text = (key: string) => String(data.get(key) ?? '').trim();

      // Only bots fill the hidden field: thank them, and send nothing.
      if (text('website')) {
        form.reset();
        say('sent');
        return;
      }

      say('sending');

      const turnstileToken = await turnstile.getToken();
      if (turnstile.enabled && !turnstileToken) {
        say('failed', form.dataset.verify || form.dataset.failed);
        return;
      }

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: text('name'),
            email: text('email'),
            needs: data.getAll('need').map(String),
            message: text('message'),
            locale: form.dataset.locale === 'en' ? 'en' : 'ar',
            website: text('website'),
            turnstileToken,
          }),
          signal: AbortSignal.timeout(15000),
        });

        const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
        if (!response.ok || !payload?.ok) {
          if (response.status === 429) {
            say('failed', form.dataset.rateLimited || form.dataset.failed);
          } else if (payload?.error === 'turnstile_failed' || payload?.error === 'missing_turnstile') {
            say('failed', form.dataset.verify || form.dataset.failed);
          } else {
            say('failed');
          }
          turnstile.reset();
          return;
        }

        form.reset();
        delete form.dataset.tried;
        turnstile.reset();
        say('sent');
      } catch {
        turnstile.reset();
        say('failed');
      }
    },
    { signal },
  );

  // Typing again clears an old "sent" or "failed".
  form.addEventListener(
    'input',
    () => {
      if (form.dataset.state === 'sent' || form.dataset.state === 'failed') say(null);
    },
    { signal },
  );
}

function copyEmail(signal: AbortSignal) {
  const button = document.querySelector<HTMLButtonElement>('[data-copy]');
  if (!button) return;
  const label = button.textContent ?? '';
  let timer = 0;

  button.addEventListener(
    'click',
    async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
      } catch {
        // No clipboard (an insecure page, or refused): select the address
        // beside the button instead, so one keystroke copies it.
        const address = button.parentElement?.querySelector('a');
        if (address) window.getSelection()?.selectAllChildren(address);
        return;
      }
      button.textContent = button.dataset.copiedText ?? label;
      button.dataset.done = '';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        button.textContent = label;
        delete button.dataset.done;
      }, 1800);
    },
    { signal },
  );
}
