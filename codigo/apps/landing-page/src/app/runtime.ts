import type { Analytics, ConsentStore } from '@mfp/web-consent';
import { createCookieConsentStore } from '@mfp/web-consent';
import { parseRuntimeConfig, type RuntimeConfig } from '@mfp/web-config';
import { createFetchHttpClient, type HttpClient } from '@mfp/web-networking';
import { createConsoleTelemetry, noopTelemetry, type Telemetry } from '@mfp/web-telemetry';
import { createRumTelemetryFromConfig } from '@mfp/web-telemetry/rum';
import { createFakeInvitePreviewGateway, createHttpInvitePreviewGateway, type InvitePreviewGateway } from '../modules/invite-fallback/index.ts';
import { createFakeWaitlistGateway, createHttpWaitlistGateway, type WaitlistGateway } from '../modules/waitlist/index.ts';
import { analyticsFor, deferredAnalytics } from './analytics.ts';
import { settingsFromConfig, type LandingSettings } from './settings.ts';

export const CONFIG_URL = '/config.json';

export interface LandingRuntime {
  /** Resolvem sem bloquear a hidratação; se o `config.json` falhar, usam padrões seguros (mesma origem, sem telemetria). */
  readonly http: HttpClient;
  readonly telemetry: Telemetry;
  readonly settings: Promise<LandingSettings>;
  readonly consentStore: ConsentStore;
  readonly analytics: Analytics;
  readonly waitlist: WaitlistGateway;
  /** QRY-GetInvitePreview; the fake with `dev.fakeAdapters`. Absent (pre-render, tests): HTTP over `http`. */
  readonly invitePreview?: InvitePreviewGateway;
}

async function loadConfig(fetchImpl: typeof fetch): Promise<RuntimeConfig | null> {
  try {
    const response = await fetchImpl(CONFIG_URL, { cache: 'no-store' });
    return response.ok ? parseRuntimeConfig(await response.json()) : null;
  } catch {
    return null;
  }
}

/** Local token that confirms with the fake gateway (`/waitlist/confirm#t=local-confirm-token-0001`). */
export const FAKE_CONFIRM_TOKEN = 'local-confirm-token-0001';

/** Local invite of the canonical sample data (Guilherme invited Pedro), valid with the fake gateway (`/invite/<token>`). */
export const FAKE_INVITE_TOKEN = 'token-pedro-0000000000000';
const fakeInvites = createFakeInvitePreviewGateway({ preview: { state: 'valid', familyName: 'Família de Guilherme', inviterFirstName: 'Guilherme', invitedName: 'Pedro' } });
const unavailable = createFakeInvitePreviewGateway();

/**
 * A landing não tem sessão nem React Query: só HTTP anônimo (QRY-GetInvitePreview, CMD-*Waitlist*), telemetria e
 * consentimento. Config de runtime (`/config.json`, gerado por ambiente) é lida no cliente depois da hidratação.
 */
export function createLandingRuntime(fetchImpl: typeof fetch = (...args) => fetch(...args)): LandingRuntime {
  const config = loadConfig(fetchImpl);
  const settings = config.then(settingsFromConfig);
  const httpReady = config.then((c) => createFetchHttpClient({ baseUrl: c?.apiBaseUrl ?? '', fetch: fetchImpl }));
  const http: HttpClient = { request: async (request) => (await httpReady).request(request) } as HttpClient;
  const telemetryReady = config.then((c): Telemetry => {
    if (c?.telemetry.sink === 'console') return createConsoleTelemetry();
    // CloudWatch RUM (ADR-0012): technical, no cookies; the SDK is only downloaded when config.json has the app monitor.
    if (c?.telemetry.sink === 'rum') return createRumTelemetryFromConfig(c, 'landing-page', 'dev') ?? noopTelemetry;
    return noopTelemetry;
  });
  const waitlistReady = settings.then((s) => (s.fakeAdapters ? createFakeWaitlistGateway({ validTokens: [FAKE_CONFIRM_TOKEN] }) : createHttpWaitlistGateway(http)));
  const inviteReady = settings.then((s): InvitePreviewGateway =>
    s.fakeAdapters ? { getPreview: (token) => (token === FAKE_INVITE_TOKEN ? fakeInvites : unavailable).getPreview(token) } : createHttpInvitePreviewGateway(http),
  );
  return {
    http,
    settings,
    invitePreview: { getPreview: async (token) => (await inviteReady).getPreview(token) },
    consentStore: createCookieConsentStore(document, { secure: window.location.protocol === 'https:' }),
    analytics: deferredAnalytics(settings.then(analyticsFor)),
    waitlist: {
      join: async (request) => (await waitlistReady).join(request),
      confirm: async (token) => (await waitlistReady).confirm(token),
      leave: async (token) => (await waitlistReady).leave(token),
    },
    telemetry: {
      event: (name, attrs) => void telemetryReady.then((t) => t.event(name, attrs)),
      error: (error, attrs) => void telemetryReady.then((t) => t.error(error, attrs)),
      pageView: (route, attrs) => void telemetryReady.then((t) => t.pageView(route, attrs)),
      measure: (name, value, attrs) => void telemetryReady.then((t) => t.measure(name, value, attrs)),
    },
  };
}
