import { QueryClient } from '@tanstack/react-query';
import { createCognitoSessionProvider, type SessionProvider } from '@mfp/web-auth';
import type { RuntimeConfig } from '@mfp/web-config';
import { createFetchHttpClient, retryRead, type HttpClient, type StreamingHttpClient } from '@mfp/web-networking';
import { createConsoleTelemetry, noopTelemetry, type Telemetry } from '@mfp/web-telemetry';
import { createRumTelemetryFromConfig, type RumClientFactory } from '@mfp/web-telemetry/rum';
import { localDevSession } from './dev-session.local.ts';

/** Tudo de que uma árvore React de app/módulo precisa, criado uma vez por carregamento de página. */
export interface WebRuntime {
  readonly config: RuntimeConfig;
  readonly session: SessionProvider;
  readonly http: { readonly api: HttpClient; readonly agent: StreamingHttpClient };
  readonly telemetry: Telemetry;
  readonly queryClient: QueryClient;
}

export interface CreateWebRuntimeOptions {
  /** Nome do app para a telemetria (`web-app`, `web-admin-app`, `landing-page`). */
  readonly app: string;
  /** Origem atual (para montar redirect/logout absolutos). Padrão `location.origin`. */
  readonly origin?: string;
  readonly fetch?: typeof globalThis.fetch;
  /** Substituições (testes, RUM criado pelo app, sessão customizada). */
  readonly session?: SessionProvider;
  readonly telemetry?: Telemetry;
  readonly queryClient?: QueryClient;
  /** Deployed version of the app (RUM release). */
  readonly version?: string;
  /** RUM client factory (tests). Default: `aws-rum-web` imported on demand. */
  readonly rumClientFactory?: RumClientFactory;
}

export function createWebRuntime(config: RuntimeConfig, options: CreateWebRuntimeOptions): WebRuntime {
  const origin = options.origin ?? globalThis.location?.origin ?? '';
  const session = options.session ?? createSession(config, origin, options.fetch);
  const telemetry = options.telemetry ?? createTelemetry(config, options);
  const httpOptions = {
    session,
    onUnauthorized: () => telemetry.event('session.unauthorized'),
    // Only people of the web-app have an account that the backoffice can block (RF-IDF-AUTH-012).
    ...(options.app === 'web-app' ? { onAccountBlocked: () => session.block() } : {}),
    ...(options.fetch ? { fetch: options.fetch } : {}),
  };
  return {
    config,
    session,
    telemetry,
    http: {
      api: createFetchHttpClient({ baseUrl: config.apiBaseUrl, ...httpOptions }),
      agent: createFetchHttpClient({ baseUrl: config.agentBaseUrl, timeoutMs: 60_000, ...httpOptions }),
    },
    queryClient: options.queryClient ?? createDefaultQueryClient(),
  };
}

function createSession(config: RuntimeConfig, origin: string, fetchImpl?: typeof globalThis.fetch): SessionProvider {
  if (config.auth.mode === 'dev') {
    // Only the local build carries the simulated session (ADR-0067); a published bundle refuses the mode.
    if (!localDevSession) throw new Error('auth.mode "dev" only exists in the local build');
    return localDevSession();
  }
  const { auth } = config;
  return createCognitoSessionProvider({
    domain: auth.domain,
    clientId: auth.clientId,
    redirectUri: new URL(auth.redirectPath, origin).toString(),
    logoutUri: new URL(auth.logoutPath, origin).toString(),
    scopes: auth.scopes,
    ...(auth.identityProvider ? { identityProvider: auth.identityProvider } : {}),
    ...(auth.tokenHandlerPath ? { tokenHandlerUrl: new URL(auth.tokenHandlerPath, origin).toString() } : {}),
    ...(fetchImpl ? { fetch: fetchImpl } : {}),
  });
}

function createTelemetry(config: RuntimeConfig, options: CreateWebRuntimeOptions): Telemetry {
  const context = { app: options.app, environment: config.environment };
  switch (config.telemetry.sink) {
    case 'console':
      return createConsoleTelemetry({ context });
    case 'rum':
      return createRumTelemetryFromConfig(config, options.app, options.version ?? 'dev', options.rumClientFactory) ?? noopTelemetry;
    default:
      return noopTelemetry;
  }
}

/**
 * Padrões do TanStack Query para o projeto: dados "frescos" por 30 s (consistência eventual das
 * projeções CQRS), sem retentativa em erro 4xx e no máximo 2 retentativas no resto.
 */
export function createDefaultQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: retryRead,
      },
      mutations: { retry: false },
    },
  });
}
