import { Headers as HeaderNames } from '@mfp/contracts';
import type { AccessTokenSource, HttpClient, HttpRequest, HttpResponse, QueryParams, RequestIdGenerator } from './http-client.ts';
import { HttpError, isProblemDetails } from './http-error.ts';
import { defaultRequestIds } from './ids.ts';

export interface FetchHttpClientOptions {
  /** Origin/base of the routes. `''` = same origin (web-app default: `/api` and `/agent` on the same domain). */
  readonly baseUrl: string;
  readonly session?: AccessTokenSource;
  readonly fetch?: typeof globalThis.fetch;
  readonly ids?: RequestIdGenerator;
  /** Timeout per request. Default 15 s. */
  readonly timeoutMs?: number;
  readonly defaultHeaders?: Readonly<Record<string, string>>;
  /** Called on 401 responses (e.g. the session expired and the app must ask for login). */
  readonly onUnauthorized?: () => void;
}

const JSON_TYPES = ['application/json', 'application/problem+json'];

export function createFetchHttpClient(options: FetchHttpClientOptions): HttpClient {
  const doFetch = options.fetch ?? ((input: RequestInfo | URL, init?: RequestInit) => globalThis.fetch(input, init));
  const ids = options.ids ?? defaultRequestIds;
  const timeoutMs = options.timeoutMs ?? 15_000;
  const base = options.baseUrl.replace(/\/+$/, '');

  return {
    async request<T>(request: HttpRequest): Promise<HttpResponse<T>> {
      const correlationId = ids.correlationId();
      const headers = new Headers(options.defaultHeaders);
      for (const [name, value] of Object.entries(request.headers ?? {})) headers.set(name, value);
      headers.set('accept', JSON_TYPES.join(', '));
      headers.set(HeaderNames.correlationId, correlationId);
      headers.set(HeaderNames.traceparent, ids.traceparent());
      if (request.idempotencyKey !== undefined) headers.set(HeaderNames.idempotencyKey, request.idempotencyKey);

      if (request.authenticated !== false && options.session) {
        const token = await options.session.getAccessToken();
        if (token) headers.set(HeaderNames.authorization, `Bearer ${token}`);
      }

      let body: string | undefined;
      if (request.body !== undefined) {
        headers.set('content-type', 'application/json');
        body = JSON.stringify(request.body);
      }

      const timeout = AbortSignal.timeout(timeoutMs);
      const signal = request.signal ? AbortSignal.any([request.signal, timeout]) : timeout;
      const init: RequestInit = { method: request.method, headers, signal, credentials: 'same-origin' };
      if (body !== undefined) init.body = body;

      let response: Response;
      try {
        response = await doFetch(buildUrl(base, request.path, request.query), init);
      } catch (cause) {
        if (request.signal?.aborted) throw new HttpError({ kind: 'aborted', correlationId, cause });
        if (timeout.aborted) throw new HttpError({ kind: 'timeout', correlationId, cause });
        throw new HttpError({ kind: 'network', correlationId, cause });
      }

      const payload = await readBody(response, correlationId);
      if (!response.ok) {
        if (response.status === 401) options.onUnauthorized?.();
        const problem = isProblemDetails(payload)
          ? payload
          : { type: 'about:blank', title: response.statusText || 'HTTP error', status: response.status };
        throw new HttpError({ kind: 'http', status: response.status, problem, correlationId });
      }
      return { status: response.status, headers: response.headers, data: payload as T, correlationId };
    },
  };
}

export function buildUrl(base: string, path: string, query?: QueryParams): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) search.append(key, String(item));
    } else {
      search.append(key, String(value));
    }
  }
  const qs = search.toString();
  return `${base}${normalizedPath}${qs ? `?${qs}` : ''}`;
}

async function readBody(response: Response, correlationId: string): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return undefined;
  const contentType = response.headers.get('content-type') ?? '';
  const text = await response.text();
  if (text.length === 0) return undefined;
  if (!JSON_TYPES.some((t) => contentType.includes(t))) return text;
  try {
    return JSON.parse(text) as unknown;
  } catch (cause) {
    if (!response.ok) return undefined;
    throw new HttpError({ kind: 'invalid-response', status: response.status, correlationId, cause });
  }
}
