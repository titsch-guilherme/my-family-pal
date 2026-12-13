/** Base of the web-app on the domain (`my-family-pal.com/app/`). web-admin-app and landing use `/`. */
export const DEFAULT_BASE_PATH = '/app/';

/** Ensures a slash at the start and at the end: `app` → `/app/`, `/` → `/`. */
export function normalizeBasePath(basePath: string): string {
  const trimmed = basePath.replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}/` : '/';
}

/** `/family` + `/app/` → `/app/family`. */
export function withBasePath(path: string, basePath: string = DEFAULT_BASE_PATH): string {
  const base = normalizeBasePath(basePath);
  const rel = path.replace(/^\/+/, '');
  return rel ? `${base}${rel}` : base;
}

/** `/app/family` → `/family`; `null` if the path is outside the base. */
export function stripBasePath(pathname: string, basePath: string = DEFAULT_BASE_PATH): string | null {
  const base = normalizeBasePath(basePath);
  if (base === '/') return pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (pathname === base.slice(0, -1)) return '/';
  if (!pathname.startsWith(base)) return null;
  return `/${pathname.slice(base.length)}`;
}

export interface DeepLinkOptions {
  /** Origens aceitas, ex.: `['https://my-family-pal.com']`. Vazio/omitido = qualquer origem. */
  readonly origins?: readonly string[];
  readonly basePath?: string;
}

/**
 * Converts a received link (apex universal link or URL of the app itself) into an app path.
 * `https://my-family-pal.com/invite/abc` → `/invite/abc` (ADR-0023);
 * `https://my-family-pal.com/app/family` → `/family`.
 */
export function parseDeepLink(link: string | URL, options: DeepLinkOptions = {}): string | null {
  let url: URL;
  try {
    url = typeof link === 'string' ? new URL(link) : link;
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (options.origins && options.origins.length > 0 && !options.origins.includes(url.origin)) return null;
  if (/^\/invite\/[^/]+\/?$/.test(url.pathname)) return url.pathname.replace(/\/$/, '');
  const inApp = stripBasePath(url.pathname, options.basePath ?? DEFAULT_BASE_PATH);
  return inApp === null ? null : `${inApp}${url.search}`;
}
