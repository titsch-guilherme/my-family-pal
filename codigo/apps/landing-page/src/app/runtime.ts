import { parseRuntimeConfig, type RuntimeConfig } from '@mfp/web-config';
import { createFetchHttpClient, type HttpClient } from '@mfp/web-networking';
import { createConsoleTelemetry, noopTelemetry, type Telemetry } from '@mfp/web-telemetry';

export const CONFIG_URL = '/config.json';

export interface LandingRuntime {
  /** Resolvem sem bloquear a hidratação; se o `config.json` falhar, usam padrões seguros (mesma origem, sem telemetria). */
  readonly http: HttpClient;
  readonly telemetry: Telemetry;
}

async function loadConfig(fetchImpl: typeof fetch): Promise<RuntimeConfig | null> {
  try {
    const response = await fetchImpl(CONFIG_URL, { cache: 'no-store' });
    return response.ok ? parseRuntimeConfig(await response.json()) : null;
  } catch {
    return null;
  }
}

/**
 * A landing não tem sessão nem React Query: só HTTP anônimo (QRY-GetInvitePreview) e telemetria.
 * Config de runtime (`/config.json`, gerado por ambiente) é lida no cliente depois da hidratação.
 */
export function createLandingRuntime(fetchImpl: typeof fetch = (...args) => fetch(...args)): LandingRuntime {
  const config = loadConfig(fetchImpl);
  const http = config.then((c) => createFetchHttpClient({ baseUrl: c?.apiBaseUrl ?? '', fetch: fetchImpl }));
  const telemetry = config.then((c) => (c?.telemetry.sink === 'console' ? createConsoleTelemetry() : noopTelemetry));
  return {
    http: { request: async (request) => (await http).request(request) } as HttpClient,
    telemetry: {
      event: (name, attrs) => void telemetry.then((t) => t.event(name, attrs)),
      error: (error, attrs) => void telemetry.then((t) => t.error(error, attrs)),
      pageView: (route, attrs) => void telemetry.then((t) => t.pageView(route, attrs)),
      measure: (name, value, attrs) => void telemetry.then((t) => t.measure(name, value, attrs)),
    },
  };
}
