export interface ApiRequest {
  readonly method: 'GET' | 'POST';
  readonly path: string;
  readonly query?: Readonly<Record<string, unknown>>;
  /** Parameters that go in the `X-Mfp-Admin-Params` header. */
  readonly headerParams?: Readonly<Record<string, unknown>>;
  readonly body?: Readonly<Record<string, unknown>>;
  readonly idempotencyKey?: string;
  readonly accessToken: string;
  readonly correlationId: string;
  readonly traceparent: string;
}

export interface ApiAnswer {
  readonly status: number;
  /** `undefined` when the body is not JSON. */
  readonly body: unknown;
  readonly retryAfterSeconds: number | undefined;
}

export interface ManagementApi {
  /** `undefined` when there was no answer (network, timeout). */
  send(request: ApiRequest): Promise<ApiAnswer | undefined>;
}
