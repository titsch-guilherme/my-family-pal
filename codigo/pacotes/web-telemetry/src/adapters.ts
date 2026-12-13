import { describeError, sanitizeAttributes } from './sanitize.ts';
import type { Telemetry, TelemetryAttributes } from './telemetry.ts';

export interface ConsoleTelemetryOptions {
  readonly console?: Pick<Console, 'info' | 'warn'>;
  /** Atributos fixos (ex.: `{ app: 'web-app', environment: 'dev' }`). */
  readonly context?: TelemetryAttributes;
}

/** Dev adapter: writes to the console already sanitized (shows exactly what would go to RUM). */
export function createConsoleTelemetry(options: ConsoleTelemetryOptions = {}): Telemetry {
  const out = options.console ?? globalThis.console;
  const ctx = options.context ?? {};
  const attrs = (a?: TelemetryAttributes) => sanitizeAttributes({ ...ctx, ...a });
  return {
    event: (name, a) => out.info('[telemetry] event', name, attrs(a)),
    error: (error, a) => out.warn('[telemetry] error', describeError(error), attrs(a)),
    pageView: (route, a) => out.info('[telemetry] page_view', route, attrs(a)),
    measure: (name, value, a) => out.info('[telemetry] measure', name, value, attrs(a)),
  };
}

/**
 * Subset of the CloudWatch RUM client (`aws-rum-web`, `AwsRum` class) that we need.
 * The SDK is not a dependency of this package: the app creates the client (the app monitor config comes from
 * config.json) and passes it here. See ADR-0012.
 */
export interface RumClientLike {
  recordEvent(eventType: string, eventData: object): void;
  recordError(error: unknown): void;
  recordPageView(pageId: string): void;
}

export interface RumTelemetryOptions {
  readonly context?: TelemetryAttributes;
  /** Prefix of the custom events. Default `mfp.`. */
  readonly eventPrefix?: string;
}

export function createRumTelemetry(client: RumClientLike, options: RumTelemetryOptions = {}): Telemetry {
  const prefix = options.eventPrefix ?? 'mfp.';
  const ctx = options.context ?? {};
  const attrs = (a?: TelemetryAttributes) => sanitizeAttributes({ ...ctx, ...a });
  return {
    event: (name, a) => client.recordEvent(`${prefix}${name}`, attrs(a)),
    // Sends a synthetic Error with metadata only: the original message may hold personal data.
    error: (error, a) => {
      const d = describeError(error);
      const synthetic = new Error([d.kind, d.status, d.code].filter((x) => x !== undefined).join(' ') || d.name);
      synthetic.name = d.name;
      client.recordError(synthetic);
      client.recordEvent(`${prefix}error`, { ...attrs(a), ...d });
    },
    pageView: (route) => client.recordPageView(route),
    measure: (name, value, a) => client.recordEvent(`${prefix}measure`, { ...attrs(a), name, value }),
  };
}
