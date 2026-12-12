// Cookie consent shared by the frontends on my-family-pal.com (landing-page and web-app, RN-LND-COOKIES-008).
// Two categories (RN-LND-COOKIES-001): necessary (always on: this choice and the language) and analytics (GA4).
// States (RN-LND-COOKIES-003): no choice (= rejected), accepted, rejected. Valid for 12 months or until the
// analytics purposes change (RN-LND-COOKIES-007).

export type ConsentStatus = 'accepted' | 'rejected';

export interface ConsentChoice {
  readonly status: ConsentStatus;
  /** ISO 8601 instant of the decision (shown back in the preferences panel). */
  readonly decidedAt: string;
  /** Version of the analytics purposes the visitor agreed to; a new version asks again. */
  readonly purposesVersion: number;
}

/** Essential cookie, `Path=/`, shared by every app on the origin. */
export const CONSENT_COOKIE = 'mfp_consent';
/** Bump when what GA4 measures changes in a way the visitor must agree to again. */
export const PURPOSES_VERSION = 1;
export const CONSENT_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

const SEPARATOR = '|';

/** Compact, cookie-safe value: `1|accepted|2026-12-08T10:00:00.000Z`. */
export function serializeChoice(choice: ConsentChoice): string {
  return [choice.purposesVersion, choice.status, choice.decidedAt].join(SEPARATOR);
}

export function parseChoice(raw: string | null | undefined): ConsentChoice | null {
  if (!raw) return null;
  const [version, status, decidedAt, ...rest] = raw.split(SEPARATOR);
  if (rest.length > 0 || (status !== 'accepted' && status !== 'rejected') || !decidedAt) return null;
  const purposesVersion = Number(version);
  if (!Number.isInteger(purposesVersion) || purposesVersion < 1 || Number.isNaN(Date.parse(decidedAt))) return null;
  return { status, decidedAt, purposesVersion };
}

/** A choice counts while it is younger than 12 months and made for the current purposes. */
export function isChoiceCurrent(choice: ConsentChoice, now: Date, purposesVersion: number = PURPOSES_VERSION): boolean {
  const age = now.getTime() - Date.parse(choice.decidedAt);
  return choice.purposesVersion === purposesVersion && age >= 0 && age < CONSENT_MAX_AGE_SECONDS * 1000;
}

/** Only an explicit, current "accepted" turns analytics on; no choice behaves as rejected. */
export const analyticsAllowed = (choice: ConsentChoice | null): boolean => choice?.status === 'accepted';

export function decide(status: ConsentStatus, now: Date, purposesVersion: number = PURPOSES_VERSION): ConsentChoice {
  return { status, decidedAt: now.toISOString(), purposesVersion };
}
