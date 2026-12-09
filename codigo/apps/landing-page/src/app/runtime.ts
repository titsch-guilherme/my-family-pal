import type { Analytics, ConsentStore } from '@mfp/web-consent';
import { createCookieConsentStore } from '@mfp/web-consent';
import { parseRuntimeConfig, type RuntimeConfig } from '@mfp/web-config';
import { createFetchHttpClient, type HttpClient } from '@mfp/web-networking';
import { createConsoleTelemetry, noopTelemetry, type Telemetry } from '@mfp/web-telemetry';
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

/**
 * A landing não tem sessão nem React Query: só HTTP anônimo (QRY-GetInvitePreview, CMD-*Waitlist*), telemetria e
 * consentimento. Config de runtime (`/config.json`, gerado por ambiente) é lida no cliente depois da hidratação.
 */
export function createLandingRuntime(fetchImpl: typeof fetch = (...args) => fetch(...args)): LandingRuntime {
  const config = loadConfig(fetchImpl);
  const settings = config.then(settingsFromConfig);
  const httpReady = config.then((c) => createFetchHttpClient({ baseUrl: c?.apiBaseUrl ?? '', fetch: fetchImpl }));
  const http: HttpClient = { request: async (request) => (await httpReady).request(request) } as HttpClient;
  const telemetryReady = config.then((c) => (c?.telemetry.sink === 'console' ? createConsoleTelemetry() : noopTelemetry));
  const waitlistReady = settings.then((s) => (s.fakeAdapters ? createFakeWaitlistGateway({ validTokens: [FAKE_CONFIRM_TOKEN] }) : createHttpWaitlistGateway(http)));
  return {
    http,
    settings,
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
