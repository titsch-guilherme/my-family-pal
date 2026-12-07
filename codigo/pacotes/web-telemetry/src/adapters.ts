import { describeError, sanitizeAttributes } from './sanitize.ts';
import type { Telemetry, TelemetryAttributes } from './telemetry.ts';

export interface ConsoleTelemetryOptions {
  readonly console?: Pick<Console, 'info' | 'warn'>;
  /** Atributos fixos (ex.: `{ app: 'web-app', environment: 'dev' }`). */
  readonly context?: TelemetryAttributes;
}

/** Adaptador para dev: escreve no console já saneado (mostra exatamente o que iria para o RUM). */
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
 * Subconjunto do cliente do CloudWatch RUM (`aws-rum-web`, classe `AwsRum`) de que precisamos.
 * O SDK não é dependência deste pacote: o app cria o cliente (config do app monitor vem do
 * config.json) e o passa aqui. Ver ADR-0012.
 */
export interface RumClientLike {
  recordEvent(eventType: string, eventData: object): void;
  recordError(error: unknown): void;
  recordPageView(pageId: string): void;
}

export interface RumTelemetryOptions {
  readonly context?: TelemetryAttributes;
  /** Prefixo dos eventos customizados. Padrão `mfp.`. */
  readonly eventPrefix?: string;
}

export function createRumTelemetry(client: RumClientLike, options: RumTelemetryOptions = {}): Telemetry {
  const prefix = options.eventPrefix ?? 'mfp.';
  const ctx = options.context ?? {};
  const attrs = (a?: TelemetryAttributes) => sanitizeAttributes({ ...ctx, ...a });
  return {
    event: (name, a) => client.recordEvent(`${prefix}${name}`, attrs(a)),
    // Envia um Error sintético só com metadados: a mensagem original pode ter dados pessoais.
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
