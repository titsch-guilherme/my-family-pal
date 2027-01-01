import { Headers as HeaderNames } from '@mfp/contracts';
import { eventsOf } from './event-stream.ts';
import type { AccessTokenSource, HttpRequest, HttpResponse, QueryParams, RequestIdGenerator, StreamingHttpClient } from './http-client.ts';
import { HttpError, isProblemDetails } from './http-error.ts';
import { defaultRequestIds } from './ids.ts';
import { gatewayRefused, waitForTurn } from './retry.ts';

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
  /** Called when a service refuses the request because the account is blocked (RF-IDF-AUTH-012). */
  readonly onAccountBlocked?: () => void;
}

const JSON_TYPES = ['application/json', 'application/problem+json'];

export function createFetchHttpClient(options: FetchHttpClientOptions): StreamingHttpClient {
  const doFetch = options.fetch ?? ((input: RequestInfo | URL, init?: RequestInit) => globalThis.fetch(input, init));
  const ids = options.ids ?? defaultRequestIds;
  const timeoutMs = options.timeoutMs ?? 15_000;
  const base = options.baseUrl.replace(/\/+$/, '');

  /** Sends the request and gives the answer once it is known to be a success; the body is still to be read. */
  async function open(request: HttpRequest, accept: string, timeout: AbortSignal): Promise<{ readonly response: Response; readonly correlationId: string }> {
    const correlationId = ids.correlationId();
    const headers = new Headers(options.defaultHeaders);
    for (const [name, value] of Object.entries(request.headers ?? {})) headers.set(name, value);
    headers.set('accept', accept);
    headers.set(HeaderNames.correlationId, correlationId);
    headers.set(HeaderNames.traceparent, ids.traceparent());
    if (request.idempotencyKey !== undefined) headers.set(HeaderNames.idempotencyKey, request.idempotencyKey);

    if (request.authenticated !== false && options.session) {
      // Sent without a token, the request would come back refused (401), and nobody asks a refusal again (DIV-2786).
      const token = await options.session.getAccessToken().catch((cause: unknown) => {
        throw connectionError(request, timeout, correlationId, cause);
      });
      if (token) headers.set(HeaderNames.authorization, `Bearer ${token}`);
    }

    let body: string | undefined;
    if (request.body !== undefined) {
      headers.set('content-type', 'application/json');
      body = JSON.stringify(request.body);
    }

    const signal = request.signal ? AbortSignal.any([request.signal, timeout]) : timeout;
    const init: RequestInit = { method: request.method, headers, signal, credentials: 'same-origin' };
    if (body !== undefined) init.body = body;

    let response: Response;
    try {
      response = await doFetch(buildUrl(base, request.path, request.query), init);
    } catch (cause) {
      throw connectionError(request, timeout, correlationId, cause);
    }
    if (!response.ok) {
      const payload = await readBody(response, correlationId);
      if (response.status === 401) options.onUnauthorized?.();
      const problem = isProblemDetails(payload)
        ? payload
        : { type: 'about:blank', title: response.statusText || 'HTTP error', status: response.status };
      const error = new HttpError({ kind: 'http', status: response.status, problem, correlationId });
      if (error.isAccountBlocked) options.onAccountBlocked?.();
      throw error;
    }
    return { response, correlationId };
  }

  /**
   * A command the gateway refused for too many requests goes again, with the same `Idempotency-Key`, after each wait: the
   * service never saw it, and the limit is of everybody together (DIV-2125). Reads have the query's own rule.
   */
  async function inTurn(request: HttpRequest, send: () => ReturnType<typeof open>) {
    for (let refusals = 0; ; refusals++) {
      try {
        return await send();
      } catch (error) {
        if (request.idempotencyKey === undefined || !gatewayRefused(error) || !(await waitForTurn(refusals, request.signal))) throw error;
      }
    }
  }

  return {
    async request<T>(request: HttpRequest): Promise<HttpResponse<T>> {
      const { response, correlationId } = await inTurn(request, () => open(request, JSON_TYPES.join(', '), AbortSignal.timeout(timeoutMs)));
      const payload = await readBody(response, correlationId);
      return { status: response.status, headers: response.headers, data: payload as T, correlationId };
    },

    async *stream<T>(request: HttpRequest): AsyncGenerator<T, void, undefined> {
      // The time runs between one event and the next: an answer may be long, a silence may not.
      const silence = new AbortController();
      let timer: ReturnType<typeof setTimeout> | undefined;
      const wait = () => {
        clearTimeout(timer);
        timer = setTimeout(() => silence.abort(), timeoutMs);
      };
      try {
        const { response, correlationId } = await inTurn(request, async () => {
          wait();
          try {
            return await open(request, ['text/event-stream', JSON_TYPES[1]].join(', '), silence.signal);
          } catch (error) {
            // The wait for a new turn is not a silence of the answer.
            clearTimeout(timer);
            throw error;
          }
        });
        if (!response.body || !(response.headers.get('content-type') ?? '').includes('text/event-stream')) {
          throw new HttpError({ kind: 'invalid-response', status: response.status, correlationId });
        }
        try {
          for await (const data of eventsOf(response.body)) {
            wait();
            let event: T;
            try {
              event = JSON.parse(data) as T;
            } catch (cause) {
              throw new HttpError({ kind: 'invalid-response', status: response.status, correlationId, cause });
            }
            yield event;
            wait();
          }
        } catch (cause) {
          throw cause instanceof HttpError ? cause : connectionError(request, silence.signal, correlationId, cause);
        }
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

function connectionError(request: HttpRequest, timeout: AbortSignal, correlationId: string, cause: unknown): HttpError {
  if (request.signal?.aborted) return new HttpError({ kind: 'aborted', correlationId, cause });
  return new HttpError({ kind: timeout.aborted ? 'timeout' : 'network', correlationId, cause });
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
