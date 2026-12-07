// Porta HttpClient: o que os adaptadores de saída (outbound/http) dos módulos usam.
// Não conhece React nem a origem do token: recebe uma AccessTokenSource (porta de sessão).

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParamValue = string | number | boolean | null | undefined;
export type QueryParams = Readonly<Record<string, QueryParamValue | ReadonlyArray<string | number | boolean>>>;

export interface HttpRequest {
  readonly method: HttpMethod;
  /** Caminho absoluto a partir da base do cliente, ex.: `/api/family/v1/queries/ListFamilyMembers`. */
  readonly path: string;
  readonly query?: QueryParams;
  /** Serializado como JSON quando presente. */
  readonly body?: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  /** Enviado em `Idempotency-Key`. Commands devem sempre ter um (ver `command()`). */
  readonly idempotencyKey?: string;
  readonly signal?: AbortSignal;
  /** Padrão `true`: injeta `Authorization: Bearer <token>` se houver sessão. */
  readonly authenticated?: boolean;
}

export interface HttpResponse<T> {
  readonly status: number;
  readonly headers: Headers;
  readonly data: T;
  /** `X-Correlation-Id` enviado na requisição (para logs e suporte). */
  readonly correlationId: string;
}

export interface HttpClient {
  request<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>>;
}

/** Porta de sessão mínima de que o cliente precisa. `SessionProvider` de `@mfp/web-auth` a satisfaz. */
export interface AccessTokenSource {
  getAccessToken(): Promise<string | null>;
}

/** Geradores de identificadores por requisição (injetáveis nos testes). */
export interface RequestIdGenerator {
  correlationId(): string;
  traceparent(): string;
  idempotencyKey(): string;
}
