import type { ProblemDetails } from '@mfp/contracts';

/**
 * - `http`: resposta não-2xx (com `problem` RFC 9457, real ou sintetizado);
 * - `network`: falha de rede/CORS/DNS;
 * - `timeout`: estourou o tempo limite do cliente;
 * - `aborted`: cancelada por quem chamou (ex.: TanStack Query desmontou);
 * - `invalid-response`: 2xx com corpo que não é JSON válido.
 */
export type HttpErrorKind = 'http' | 'network' | 'timeout' | 'aborted' | 'invalid-response';

export interface HttpErrorInit {
  readonly kind: HttpErrorKind;
  readonly correlationId: string;
  readonly status?: number;
  readonly problem?: ProblemDetails;
  readonly cause?: unknown;
}

export class HttpError extends Error {
  readonly kind: HttpErrorKind;
  readonly status: number | undefined;
  readonly problem: ProblemDetails | undefined;
  readonly correlationId: string;

  constructor(init: HttpErrorInit) {
    super(describe(init), init.cause === undefined ? undefined : { cause: init.cause });
    this.name = 'HttpError';
    this.kind = init.kind;
    this.status = init.status;
    this.problem = init.problem;
    this.correlationId = init.correlationId;
  }

  /** 4xx: não adianta repetir a mesma requisição (exceto 408/429). */
  get isClientError(): boolean {
    return this.status !== undefined && this.status >= 400 && this.status < 500 && this.status !== 408 && this.status !== 429;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

export const isHttpError = (value: unknown): value is HttpError => value instanceof HttpError;

function describe(init: HttpErrorInit): string {
  if (init.kind === 'http') {
    // Sem `detail`: pode conter dado pessoal; o título é genérico por contrato.
    return `HTTP ${init.status ?? '?'}: ${init.problem?.title ?? 'erro'}`;
  }
  return `HTTP ${init.kind}`;
}

export function isProblemDetails(value: unknown): value is ProblemDetails {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v['title'] === 'string' && typeof v['status'] === 'number';
}
