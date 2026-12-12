import { CONSENT_COOKIE, CONSENT_MAX_AGE_SECONDS, isChoiceCurrent, parseChoice, serializeChoice, type ConsentChoice } from './consent.ts';

/** Where the choice lives. Returns only current choices: an expired or outdated one reads as `null`. */
export interface ConsentStore {
  read(): ConsentChoice | null;
  write(choice: ConsentChoice): void;
}

export interface CookieJar {
  cookie: string;
}

/** Reads one cookie from a `document.cookie` string. */
export function readCookie(cookies: string, name: string): string | null {
  for (const part of cookies.split(';')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index).trim() === name) {
      try {
        return decodeURIComponent(part.slice(index + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

export interface CookieOptions {
  readonly maxAgeSeconds: number;
  readonly secure: boolean;
  readonly domain?: string;
}

export function cookieString(name: string, value: string, options: CookieOptions): string {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', `Max-Age=${options.maxAgeSeconds}`, 'SameSite=Lax'];
  if (options.domain) parts.push(`Domain=${options.domain}`);
  if (options.secure) parts.push('Secure');
  return parts.join('; ');
}

/** First-party cookie `mfp_consent` (Path=/, SameSite=Lax, 12 months), the same for landing-page and web-app. */
export function createCookieConsentStore(jar: CookieJar, options: { readonly secure: boolean; readonly now?: () => Date }): ConsentStore {
  const now = options.now ?? (() => new Date());
  return {
    read() {
      const choice = parseChoice(readCookie(jar.cookie, CONSENT_COOKIE));
      return choice && isChoiceCurrent(choice, now()) ? choice : null;
    },
    write(choice) {
      jar.cookie = cookieString(CONSENT_COOKIE, serializeChoice(choice), { maxAgeSeconds: CONSENT_MAX_AGE_SECONDS, secure: options.secure });
    },
  };
}

/** In-memory store (tests, pre-rendering, browsers that refuse cookies: the notice comes back on the next page). */
export function createMemoryConsentStore(initial: ConsentChoice | null = null, now: () => Date = () => new Date()): ConsentStore & { readonly writes: ConsentChoice[] } {
  let current = initial;
  const writes: ConsentChoice[] = [];
  return {
    writes,
    read: () => (current && isChoiceCurrent(current, now()) ? current : null),
    write(choice) {
      current = choice;
      writes.push(choice);
    },
  };
}
