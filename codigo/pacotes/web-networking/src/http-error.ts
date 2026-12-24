import type { ProblemDetails } from '@mfp/contracts';

/**
 * - `http`: non-2xx response (with an RFC 9457 `problem`, real or synthesized);
 * - `network`: network/CORS/DNS failure;
 * - `timeout`: the client timeout ran out;
 * - `aborted`: cancelled by the caller (e.g. TanStack Query unmounted);
 * - `invalid-response`: 2xx with a body that is not valid JSON.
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

  /** 4xx: repeating the same request does not help (except 408/429). */
  get isClientError(): boolean {
    return this.status !== undefined && this.status >= 400 && this.status < 500 && this.status !== 408 && this.status !== 429;
  }

  /** The account, or its family, is blocked (RN-IDF-AUTH-013). Any other 403 is about the action asked for. */
  get isAccountBlocked(): boolean {
    return this.status === 403 && this.problem?.code === 'account-blocked';
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

export const isHttpError = (value: unknown): value is HttpError => value instanceof HttpError;

function describe(init: HttpErrorInit): string {
  if (init.kind === 'http') {
    // No `detail`: it may hold personal data; the title is generic by contract.
    return `HTTP ${init.status ?? '?'}: ${init.problem?.title ?? 'erro'}`;
  }
  return `HTTP ${init.kind}`;
}

export function isProblemDetails(value: unknown): value is ProblemDetails {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v['title'] === 'string' && typeof v['status'] === 'number';
}
