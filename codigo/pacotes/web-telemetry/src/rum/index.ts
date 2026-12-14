// CloudWatch RUM (ADR-0012, ADR-0014): performance and technical errors of the web frontends. The SDK is imported on
// demand (out of the initial bundle). No cookies, no X-Ray, no replay and no automatic page view: the page is recorded
// by the telemetry port with the route template (`/invite/*`), never with the real URL (tokens, ids).
import { createRumTelemetry, type RumClientLike } from '../adapters.ts';
import { createDeferredTelemetry, type Telemetry } from '../telemetry.ts';

/** Requests that never go to RUM: they carry tokens in the URL (invite, Cognito OAuth). */
export const RUM_EXCLUDED_URLS: readonly RegExp[] = [/GetInvitePreview/i, /\/invite\//i, /\/oauth2\//i, /amazoncognito\.com/i, /[?&](code|state|token)=/i];

export interface RumClientOptions {
  readonly applicationId: string;
  readonly version: string;
  readonly region: string;
  readonly sessionSampleRate: number;
  readonly endpoint?: string;
}

/** AwsRum configuration: technical telemetry only, nothing that identifies the person. */
export function rumClientConfig(options: RumClientOptions) {
  return {
    sessionSampleRate: options.sessionSampleRate,
    allowCookies: false,
    enableXRay: false,
    signing: false,
    disableAutoPageView: true,
    endpoint: options.endpoint ?? `https://dataplane.rum.${options.region}.amazonaws.com`,
    telemetries: [
      // The plugin's own window listeners would send each uncaught error's message and stack, which may hold personal
      // data (TRV-014): they are ignored, and `installUncaughtErrorTelemetry` sends them through the port instead. The
      // plugin stays because the port's `recordError` goes through it.
      ['errors', { ignore: () => true, stackTraceLength: 0 }],
      'performance',
      ['http', { recordAllRequests: false, addXRayTraceIdHeader: false, urlsToExclude: [...RUM_EXCLUDED_URLS] }],
    ],
  };
}

export type RumClientFactory = (options: RumClientOptions) => Promise<RumClientLike>;

/** Creates the real client from the `aws-rum-web` package. */
export const loadAwsRum: RumClientFactory = async (options) => {
  const { AwsRum } = await import('aws-rum-web');
  return new AwsRum(options.applicationId, options.version, options.region, rumClientConfig(options) as never);
};

/** Subset of the `RuntimeConfig` (@mfp/web-config) that RUM reads. */
export interface RumRuntimeConfig {
  readonly environment: string;
  readonly telemetry: {
    readonly sampleRate: number;
    readonly rum?: { readonly applicationId: string; readonly region: string; readonly endpoint?: string };
  };
}

/** Something that dispatches `error` and `unhandledrejection` (the window). */
export interface ErrorEventSource {
  addEventListener(type: 'error' | 'unhandledrejection', listener: (event: Event) => void): void;
}

/**
 * Uncaught errors and unhandled rejections go to the telemetry port, which sends their name, kind, status and code,
 * never the message nor the stack (ADR-0014, TRV-014).
 */
export function installUncaughtErrorTelemetry(telemetry: Telemetry, target: ErrorEventSource): void {
  target.addEventListener('error', (event) => telemetry.error((event as ErrorEvent).error ?? event, { source: 'uncaught' }));
  target.addEventListener('unhandledrejection', (event) => telemetry.error((event as PromiseRejectionEvent).reason, { source: 'unhandled_rejection' }));
}

/** RUM telemetry of the app; `undefined` when the config has no app monitor. */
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
  const telemetry = createDeferredTelemetry(client.then((c) => createRumTelemetry(c, { context: { app, environment: config.environment } })));
  if (typeof window !== 'undefined') installUncaughtErrorTelemetry(telemetry, window);
  return telemetry;
}
