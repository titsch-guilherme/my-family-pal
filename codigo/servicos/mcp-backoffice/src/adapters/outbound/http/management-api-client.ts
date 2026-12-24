import type { ApiAnswer, ApiRequest, ManagementApi } from '../../../ports/management-api.ts';

/** Below the 29 s of the API Gateway, so the client gets an answer it can act on. */
const TIMEOUT_MS = 20_000;

const queryString = (query: Readonly<Record<string, unknown>> = {}): string => {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : [value]) if (item !== undefined && item !== null) params.append(name, typeof item === 'object' ? JSON.stringify(item) : String(item));
  }
  return params.size > 0 ? `?${params}` : '';
};

const secondsIn = (header: string | null): number | undefined => {
  const seconds = Number(header);
  return header !== null && Number.isFinite(seconds) && seconds >= 0 ? Math.max(1, Math.ceil(seconds)) : undefined;
};

/** Calls the management API, the only host that receives the operator's token (RN-BKO-MCP-001). */
export class ManagementApiClient implements ManagementApi {
  readonly #baseUrl: string;
  readonly #fetch: typeof fetch;

  constructor(baseUrl: string, fetcher: typeof fetch = fetch) {
    this.#baseUrl = baseUrl.replace(/\/$/, '');
    this.#fetch = fetcher;
  }

  async send(request: ApiRequest): Promise<ApiAnswer | undefined> {
    const headerParams = Object.keys(request.headerParams ?? {}).length > 0 ? request.headerParams : undefined;
    try {
      const response = await this.#fetch(`${this.#baseUrl}${request.path}${queryString(request.query)}`, {
        method: request.method,
        headers: {
          accept: 'application/json',
          authorization: `Bearer ${request.accessToken}`,
          'x-correlation-id': request.correlationId,
          traceparent: request.traceparent,
          ...(headerParams ? { 'x-mfp-admin-params': Buffer.from(JSON.stringify(headerParams)).toString('base64url') } : {}),
          ...(request.idempotencyKey ? { 'idempotency-key': request.idempotencyKey } : {}),
          ...(request.body ? { 'content-type': 'application/json' } : {}),
        },
        ...(request.body ? { body: JSON.stringify(request.body) } : {}),
        // A redirect would take the token to another address.
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const text = await response.text();
      return { status: response.status, body: parse(text), retryAfterSeconds: secondsIn(response.headers.get('retry-after')) };
    } catch (error) {
      if (error instanceof TypeError || (error instanceof DOMException && error.name === 'TimeoutError')) return undefined;
      throw error;
    }
  }
}

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
};
