// Núcleo comum dos contratos CQRS (ADR-0018). Os tipos específicos de cada
// command/query/evento serão gerados a partir de <servico>/{commands,queries,events}/*.json.

/** Cabeçalhos obrigatórios/propagados entre clientes, serviços e api-agente. */
export const Headers = {
  authorization: 'authorization',
  idempotencyKey: 'idempotency-key',
  correlationId: 'x-correlation-id',
  traceparent: 'traceparent',
} as const;

/** Slugs de serviço usados nas rotas `/api/<slug>/v<major>/...`. */
export type ServiceSlug = 'family' | 'nutrition' | 'health' | 'waitlist';

/** Corpo de erro no formato RFC 9457 (application/problem+json). */
export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail?: string;
  readonly instance?: string;
  readonly code?: string;
  readonly correlationId?: string;
  /** Trace W3C da requisição que falhou: o código que o suporte pede (padroes-obrigatorios §2). */
  readonly traceId?: string;
  readonly errors?: ReadonlyArray<{ readonly pointer: string; readonly detail: string }>;
}

/** Resposta padrão de um command aceito (síncrono ou assíncrono). */
export interface CommandAccepted<TResult = unknown> {
  readonly commandId: string;
  readonly status: 'completed' | 'accepted';
  readonly aggregateId?: string;
  readonly result?: TResult;
}

/** Envelope CloudEvents 1.0 com as extensões do projeto (ADR-0018). */
export interface CloudEvent<TData = unknown> {
  readonly specversion: '1.0';
  readonly id: string;
  readonly source: string;
  /** `mfp.<servico>.<Evento>.v<major>` */
  readonly type: string;
  readonly time: string;
  readonly datacontenttype: 'application/json';
  readonly subject?: string;
  readonly familyid: string;
  readonly aggregateid: string;
  readonly correlationid: string;
  readonly causationid?: string;
  readonly actortype: 'user' | 'assistant' | 'admin' | 'system';
  readonly traceparent?: string;
  readonly data: TData;
}

export const commandPath = (service: ServiceSlug, major: number, command: string): string =>
  `/api/${service}/v${major}/commands/${command}`;

export const queryPath = (service: ServiceSlug, major: number, query: string): string =>
  `/api/${service}/v${major}/queries/${query}`;
