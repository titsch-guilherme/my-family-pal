// Response headers of the web origins (landing and web-app), shared by the Amplify stopgap (PreviewStack) and the
// CloudFront edge (EdgeStack), so both serve the same policy (RNF-WEB-SEG-001, RNF-SEG-011; TRV-015, LND-014 of code
// review cr01).
import type { EnvConfig } from '../envs/_schema.ts';

/** Managed login of the environment's user pool (the web-app exchanges the code there). */
export const cognitoLoginOrigin = (config: EnvConfig): string => `https://${config.domain.cognitoPrefix}.auth.${config.region}.amazoncognito.com`;

/**
 * Content-Security-Policy of the landing and the web-app. Scripts only from the site itself (module federation loads
 * the remotes from `/app/remotes/`); calls to the same origin (API, token handler, config.json), the Cognito managed
 * login and API (code exchange and password sign-in, @mfp/web-auth) and CloudWatch RUM. Styles keep 'unsafe-inline'
 * while components set inline styles. GA4 (RN-LND-COOKIES-002) is not configured yet: when the landing gets its
 * measurement id, its origins go here. `agentOrigin`: API of the assistant while it has an origin of its own.
 */
export const contentSecurityPolicy = (config: EnvConfig, agentOrigin?: string): string =>
  [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self' ${cognitoLoginOrigin(config)} https://cognito-idp.${config.region}.amazonaws.com https://dataplane.rum.${config.region}.amazonaws.com${agentOrigin ? ` ${agentOrigin}` : ''}`,
    // A compression worker of the telemetry SDK starts from a blob URL.
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

/** Browser features no page of the site uses. */
export const PERMISSIONS_POLICY = 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()';

/** Outside prod nothing is indexed (RN-LND-LEGAL-002): the header covers every file, robots.txt covers the crawlers. */
export const noIndex = (config: EnvConfig): boolean => config.name !== 'prod';
export const NO_INDEX_HEADER = 'noindex, nofollow';
export const NO_INDEX_ROBOTS = 'User-agent: *\nDisallow: /\n';

/** Every header of the web origins, by name. */
export const webHeaders = (config: EnvConfig, agentOrigin?: string): Readonly<Record<string, string>> => ({
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': contentSecurityPolicy(config, agentOrigin),
  'Permissions-Policy': PERMISSIONS_POLICY,
  ...(noIndex(config) ? { 'X-Robots-Tag': NO_INDEX_HEADER } : {}),
});

/** `customHeaders` of an Amplify app (YAML). */
export const amplifyCustomHeaders = (config: EnvConfig, agentOrigin?: string): string =>
  [
    'customHeaders:',
    "  - pattern: '**'",
    '    headers:',
    ...Object.entries(webHeaders(config, agentOrigin)).flatMap(([key, value]) => [`      - key: ${key}`, `        value: ${JSON.stringify(value)}`]),
    '',
  ].join('\n');
