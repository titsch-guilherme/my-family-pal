// CloudWatch RUM (ADR-0012, ADR-0014): desempenho e erros técnicos dos frontends web. O SDK é importado sob
// demanda (fora do bundle inicial). Sem cookies, sem X-Ray, sem replay e sem page view automático: a página é
// registrada pela porta de telemetria com a rota-modelo (`/invite/*`), nunca com a URL real (tokens, ids).
import { createRumTelemetry, type RumClientLike } from '../adapters.ts';
import { createDeferredTelemetry, type Telemetry } from '../telemetry.ts';

/** Requisições que nunca vão para o RUM: carregam tokens na URL (convite, OAuth do Cognito). */
export const RUM_EXCLUDED_URLS: readonly RegExp[] = [/GetInvitePreview/i, /\/invite\//i, /\/oauth2\//i, /amazoncognito\.com/i, /[?&](code|state|token)=/i];

export interface RumClientOptions {
  readonly applicationId: string;
  readonly version: string;
  readonly region: string;
  readonly sessionSampleRate: number;
  readonly endpoint?: string;
}

/** Configuração do AwsRum: só telemetria técnica, nada que identifique a pessoa. */
export function rumClientConfig(options: RumClientOptions) {
  return {
    sessionSampleRate: options.sessionSampleRate,
    allowCookies: false,
    enableXRay: false,
    signing: false,
    disableAutoPageView: true,
    endpoint: options.endpoint ?? `https://dataplane.rum.${options.region}.amazonaws.com`,
    telemetries: [
      'errors',
      'performance',
      ['http', { recordAllRequests: false, addXRayTraceIdHeader: false, urlsToExclude: [...RUM_EXCLUDED_URLS] }],
    ],
  };
}

export type RumClientFactory = (options: RumClientOptions) => Promise<RumClientLike>;

/** Cria o cliente real a partir do pacote `aws-rum-web`. */
export const loadAwsRum: RumClientFactory = async (options) => {
  const { AwsRum } = await import('aws-rum-web');
  return new AwsRum(options.applicationId, options.version, options.region, rumClientConfig(options) as never);
};

/** Subconjunto do `RuntimeConfig` (@mfp/web-config) que o RUM lê. */
export interface RumRuntimeConfig {
  readonly environment: string;
  readonly telemetry: {
    readonly sampleRate: number;
    readonly rum?: { readonly applicationId: string; readonly region: string; readonly endpoint?: string };
  };
}

/** Telemetria RUM do app; `undefined` se o config não tiver o app monitor. */
export function createRumTelemetryFromConfig(
  config: RumRuntimeConfig,
  app: string,
  version: string,
  factory: RumClientFactory = loadAwsRum,
): Telemetry | undefined {
  const rum = config.telemetry.rum;
  if (!rum?.applicationId || !rum.region) return undefined;
  const client = factory({
    applicationId: rum.applicationId,
    version,
    region: rum.region,
    sessionSampleRate: config.telemetry.sampleRate,
    ...(rum.endpoint ? { endpoint: rum.endpoint } : {}),
  });
  return createDeferredTelemetry(client.then((c) => createRumTelemetry(c, { context: { app, environment: config.environment } })));
}
