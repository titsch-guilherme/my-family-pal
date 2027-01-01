// HttpClient port: what the modules' outbound adapters (outbound/http) use.
// Knows neither React nor where the token comes from: it receives an AccessTokenSource (session port).

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParamValue = string | number | boolean | null | undefined;
export type QueryParams = Readonly<Record<string, QueryParamValue | ReadonlyArray<string | number | boolean>>>;

export interface HttpRequest {
  readonly method: HttpMethod;
  /** Absolute path from the client base, e.g. `/api/family/v1/queries/ListFamilyMembers`. */
  readonly path: string;
  readonly query?: QueryParams;
  /** Serialized as JSON when present. */
  readonly body?: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  /** Sent in `Idempotency-Key`. Commands must always have one (see `command()`). */
  readonly idempotencyKey?: string;
  readonly signal?: AbortSignal;
  /** Default `true`: injects `Authorization: Bearer <token>` if there is a session. */
  readonly authenticated?: boolean;
}

export interface HttpResponse<T> {
  readonly status: number;
  readonly headers: Headers;
  readonly data: T;
  /** `X-Correlation-Id` sent in the request (for logs and support). */
  readonly correlationId: string;
}

export interface HttpClient {
  request<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>>;
}

/** Client that also reads an answer that arrives in parts (`text/event-stream`). Only the `agent` one has it (ADR-0056). */
export interface StreamingHttpClient extends HttpClient {
  /**
   * The `data` of each event, parsed. Nothing is sent before the first `next()`. Fails with `HttpError`, before or after
   * the first event; leaving the loop closes the connection. An answer that just ends is not an error here: whoever reads
   * knows which event is the last one.
   */
  stream<T = unknown>(request: HttpRequest): AsyncIterable<T>;
}

/** Minimal session port the client needs. `SessionProvider` from `@mfp/web-auth` satisfies it. */
export interface AccessTokenSource {
  /** `null` without a session. Rejects when there is one but its token could not be renewed now: a network failure. */
  getAccessToken(): Promise<string | null>;
}

/** Per-request identifier generators (injectable in tests). */
export interface RequestIdGenerator {
  correlationId(): string;
  traceparent(): string;
  idempotencyKey(): string;
}
