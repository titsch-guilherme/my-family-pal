// Analytics port and the GA4 adapter. GA4 is the ONLY third-party script allowed and it is injected only after
// the visitor accepts (RN-LND-COOKIES-002): nothing from Google is requested, set or run before that.
// Events carry no personal, health or dependent data and no invite token; callers pass route templates
// (`/invite/:token`) as paths (RN-LND-COOKIES-006).

import { cookieString, type CookieJar } from './store.ts';

export type AnalyticsParams = Readonly<Record<string, string | number | boolean>>;

export interface Analytics {
  /** Starts measuring (loads GA4 the first time). */
  enable(): void;
  /** Stops measuring and deletes the analytics cookies of the domain (RN-LND-COOKIES-005). */
  disable(): void;
  /** Page view with a route template, never a raw URL with identifiers. */
  pageView(routeTemplate: string): void;
  event(name: string, params?: AnalyticsParams): void;
  readonly enabled: boolean;
}

export const noopAnalytics: Analytics = { enable() {}, disable() {}, pageView() {}, event() {}, enabled: false };

export const GA4_SCRIPT_ORIGIN = 'https://www.googletagmanager.com';
const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/;
export const isMeasurementId = (value: unknown): value is string => typeof value === 'string' && MEASUREMENT_ID.test(value);

interface GtagWindow {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [disableKey: `ga-disable-${string}`]: boolean | undefined;
}

export interface Ga4Environment {
  readonly window: GtagWindow & { readonly location: { readonly origin: string; readonly hostname: string } };
  readonly document: CookieJar & {
    readonly title: string;
    readonly referrer?: string;
    createElement(tag: 'script'): HTMLScriptElement;
    readonly head: { appendChild(node: Node): unknown };
  };
}

/** Names of the GA4 cookies currently set (`_ga`, `_ga_<container>`). */
export function analyticsCookieNames(cookies: string): string[] {
  return cookies
    .split(';')
    .map((part) => part.split('=')[0]?.trim() ?? '')
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
}

/** Domains GA4 may have used for its cookies: the host and every parent (`dev.my-family-pal.com`, `.my-family-pal.com`). */
export function cookieDomains(hostname: string): string[] {
  const labels = hostname.split('.');
  const domains: string[] = [];
  for (let i = 0; i < labels.length - 1; i += 1) domains.push(labels.slice(i).join('.'));
  return domains;
}

export function createGa4Analytics(measurementId: string, env: Ga4Environment): Analytics {
  if (!isMeasurementId(measurementId)) throw new Error('invalid GA4 measurement id');
  const { window: win, document: doc } = env;
  let loaded = false;
  let enabled = false;
  /** Last route template seen, even before consent, so the first hit after "Accept" already has it. */
  let route = '/';
  const gtag = (...args: unknown[]) => win.gtag?.(...args);
  const pageLocation = () => `${win.location.origin}${route}`;

  /**
   * Every hit (our events and GA4's automatic ones: user_engagement and, if the property turns on enhanced
   * measurement, scroll and outbound clicks) takes `page_location` and `page_referrer` from here, never from
   * `document.location.href`, which may carry an invite token or query parameters (cr01 LND-001).
   */
  function setPage() {
    gtag('set', { page_location: pageLocation(), page_referrer: originOf(doc.referrer), page_title: doc.title });
  }

  function load() {
    win.dataLayer = win.dataLayer ?? [];
    const layer = win.dataLayer;
    win.gtag = function gtagShim() {
      // gtag.js reads the `arguments` object, not an array.
      layer.push(arguments);
    };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    setPage();
    gtag('config', measurementId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: pageLocation() });
    const script = doc.createElement('script');
    script.async = true;
    script.src = `${GA4_SCRIPT_ORIGIN}/gtag/js?id=${encodeURIComponent(measurementId)}`;
    doc.head.appendChild(script);
    loaded = true;
  }

  return {
    get enabled() {
      return enabled;
    },
    enable() {
      win[`ga-disable-${measurementId}`] = false;
      if (!loaded) load();
      else gtag('consent', 'update', { analytics_storage: 'granted' });
      enabled = true;
    },
    disable() {
      enabled = false;
      win[`ga-disable-${measurementId}`] = true;
      if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
      for (const name of analyticsCookieNames(doc.cookie)) {
        doc.cookie = cookieString(name, '', { maxAgeSeconds: 0, secure: false });
        for (const domain of cookieDomains(win.location.hostname)) doc.cookie = cookieString(name, '', { maxAgeSeconds: 0, secure: false, domain });
      }
    },
    pageView(routeTemplate) {
      route = routeTemplate;
      if (!enabled) return;
      setPage();
      gtag('event', 'page_view', { page_location: pageLocation(), page_title: doc.title });
    },
    event(name, params) {
      if (enabled) gtag('event', name, params ?? {});
    },
  };
}

/** Only the origin of the previous page: a same-site referrer may be `/invite/<token>`. */
function originOf(referrer: string | undefined): string {
  if (!referrer) return '';
  try {
    return `${new URL(referrer).origin}/`;
  } catch {
    return '';
  }
}
