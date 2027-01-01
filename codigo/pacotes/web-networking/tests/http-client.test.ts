import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HttpError,
  TRACEPARENT_PATTERN,
  command,
  createFetchHttpClient,
  createTraceparent,
  query,
  retryRead,
  type RequestIdGenerator,
} from '../src/index.ts';

const fixedIds: RequestIdGenerator = {
  correlationId: () => 'corr-1',
  traceparent: () => '00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01',
  idempotencyKey: () => 'idem-generated',
};

function jsonResponse(body: unknown, status = 200, contentType = 'application/json'): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': contentType } });
}

function setup(response: Response | (() => Promise<Response>), token: string | null = 'tok-123') {
  const fetchMock = vi.fn<typeof fetch>(async () => (typeof response === 'function' ? response() : response));
  const client = createFetchHttpClient({
    baseUrl: 'https://dev.my-family-pal.com/',
    session: { getAccessToken: async () => token },
    fetch: fetchMock,
    ids: fixedIds,
  });
  const lastCall = () => {
    const call = fetchMock.mock.calls.at(-1);
    if (!call) throw new Error('fetch not called');
    const [url, init] = call;
    return { url: String(url), init: init as RequestInit, headers: new Headers((init as RequestInit).headers) };
  };
  return { client, fetchMock, lastCall };
}

describe('createFetchHttpClient', () => {
  it('injeta Authorization, X-Correlation-Id, traceparent e accept', async () => {
    const { client, lastCall } = setup(jsonResponse({ ok: true }));
    const res = await client.request<{ ok: boolean }>({ method: 'GET', path: '/api/family/v1/queries/X' });

    const { url, headers } = lastCall();
    expect(url).toBe('https://dev.my-family-pal.com/api/family/v1/queries/X');
    expect(headers.get('authorization')).toBe('Bearer tok-123');
    expect(headers.get('x-correlation-id')).toBe('corr-1');
    expect(headers.get('traceparent')).toBe(fixedIds.traceparent());
    expect(headers.get('accept')).toContain('application/problem+json');
    expect(headers.has('idempotency-key')).toBe(false);
    expect(res.data).toEqual({ ok: true });
    expect(res.correlationId).toBe('corr-1');
  });

  it('does not send Authorization without a session or when authenticated=false', async () => {
    const { client, lastCall } = setup(jsonResponse({}), null);
    await client.request({ method: 'GET', path: '/x' });
    expect(lastCall().headers.has('authorization')).toBe(false);

    const second = setup(jsonResponse({}));
    await second.client.request({ method: 'GET', path: '/x', authenticated: false });
    expect(second.lastCall().headers.has('authorization')).toBe(false);
  });

  it('converte ProblemDetails (RFC 9457) em HttpError tipado', async () => {
    const problem = { type: 'https://my-family-pal.com/problems/forbidden', title: 'Forbidden', status: 403, code: 'NOT_A_MEMBER' };
    const { client } = setup(jsonResponse(problem, 403, 'application/problem+json'));
    const error = await client.request({ method: 'GET', path: '/x' }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpError);
    const httpError = error as HttpError;
    expect(httpError.kind).toBe('http');
    expect(httpError.status).toBe(403);
    expect(httpError.problem?.code).toBe('NOT_A_MEMBER');
    expect(httpError.isClientError).toBe(true);
    expect(httpError.correlationId).toBe('corr-1');
  });

  it('synthesizes ProblemDetails when the error body is not RFC 9457 and reports 401', async () => {
    const onUnauthorized = vi.fn();
    const client = createFetchHttpClient({
      baseUrl: '',
      fetch: async () => new Response('nope', { status: 401, statusText: 'Unauthorized' }),
      ids: fixedIds,
      onUnauthorized,
    });
    const error = (await client.request({ method: 'GET', path: '/x' }).catch((e: unknown) => e)) as HttpError;
    expect(error.problem).toEqual({ type: 'about:blank', title: 'Unauthorized', status: 401 });
    expect(error.isUnauthorized).toBe(true);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('classifica falha de rede e cancelamento', async () => {
    const network = setup(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(network.client.request({ method: 'GET', path: '/x' })).rejects.toMatchObject({ kind: 'network' });

    const controller = new AbortController();
    controller.abort();
    const aborted = setup(() => Promise.reject(new DOMException('aborted', 'AbortError')));
    await expect(aborted.client.request({ method: 'GET', path: '/x', signal: controller.signal })).rejects.toMatchObject({
      kind: 'aborted',
    });
  });
});

describe('the session could not be renewed now (DIV-2786)', () => {
  const unrenewed = (signal?: AbortSignal) => {
    const fetchMock = vi.fn<typeof fetch>(async () => jsonResponse({ title: 'Unauthorized', status: 401 }, 401));
    const client = createFetchHttpClient({ baseUrl: '', session: { getAccessToken: () => Promise.reject(new Error('not renewed')) }, fetch: fetchMock, ids: fixedIds });
    return { client, fetchMock, request: { method: 'GET', path: '/x', ...(signal ? { signal } : {}) } as const };
  };

  it('[RF-IDF-AUTH-006] C01 nothing is sent, and it counts as a network failure, which a read asks again', async () => {
    const { client, fetchMock, request } = unrenewed();
    const error = await client.request(request).catch((e: unknown) => e);
    expect(error).toMatchObject({ name: 'HttpError', kind: 'network', correlationId: 'corr-1' });
    expect(retryRead(0, error as Error)).toBe(true);
    await expect(client.stream(request)[Symbol.asyncIterator]().next()).rejects.toMatchObject({ kind: 'network' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a request given up meanwhile is a cancelled one', async () => {
    const { client, request } = unrenewed(AbortSignal.abort());
    await expect(client.request(request)).rejects.toMatchObject({ kind: 'aborted' });
  });
});

describe('command() e query()', () => {
  it('command does a POST to the commandPath with Idempotency-Key and a JSON body', async () => {
    const { client, lastCall } = setup(jsonResponse({ commandId: 'c1', status: 'accepted' }, 202));
    const result = await command(client, {
      service: 'family',
      name: 'CreateInvite',
      body: { role: 'member' },
      idempotencyKey: 'idem-attempt-1',
    });

    const { url, init, headers } = lastCall();
    expect(url).toBe('https://dev.my-family-pal.com/api/family/v1/commands/CreateInvite');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"role":"member"}');
    expect(headers.get('content-type')).toBe('application/json');
    expect(headers.get('idempotency-key')).toBe('idem-attempt-1');
    expect(result.status).toBe('accepted');
  });

  it('command generates an Idempotency-Key when not given', async () => {
    const { client, lastCall } = setup(jsonResponse({ commandId: 'c1', status: 'completed' }));
    await command(client, { service: 'nutrition', major: 2, name: 'CreateRecipe', body: {} });
    expect(lastCall().url).toContain('/api/nutrition/v2/commands/CreateRecipe');
    expect(lastCall().headers.get('idempotency-key')).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('query does a GET to the queryPath with parameters in the query string', async () => {
    const { client, lastCall } = setup(jsonResponse({ items: [] }));
    await query(client, { service: 'family', name: 'ListFamilyMembers', params: { status: 'active', page: 2, skip: undefined, tag: ['a', 'b'] } });
    const { url, init, headers } = lastCall();
    expect(init.method).toBe('GET');
    expect(url).toBe('https://dev.my-family-pal.com/api/family/v1/queries/ListFamilyMembers?status=active&page=2&tag=a&tag=b');
    expect(headers.has('idempotency-key')).toBe(false);
  });
});

describe('DIV-2125 Command recusado pelo gateway por excesso de pedidos', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const throttled = () => jsonResponse({ message: 'Too Many Requests' }, 429);
  const accepted = () => jsonResponse({ commandId: 'c1', status: 'accepted' }, 202);
  /** Answers `refusals` times with `refusal`, then accepts. */
  const after = (refusals: number, refusal = throttled) => {
    let calls = 0;
    return setup(async () => (++calls <= refusals ? refusal() : accepted()));
  };
  const create = (client: Parameters<typeof command>[0], signal?: AbortSignal) =>
    command(client, { service: 'nutrition', name: 'CreateRecipe', body: { name: 'Bolo' }, ...(signal ? { signal } : {}) }).catch((e: unknown) => e);

  it('goes again with the same Idempotency-Key and body until accepted', async () => {
    const { client, fetchMock } = after(3);
    const result = create(client);
    await vi.runAllTimersAsync();
    expect(await result).toMatchObject({ status: 'accepted' });
    expect(fetchMock).toHaveBeenCalledTimes(4);
    const sent = fetchMock.mock.calls.map(([, init]) => [new Headers(init!.headers).get('idempotency-key'), init!.body]);
    expect(sent[0]![0]).toMatch(/^[0-9a-f-]{36}$/);
    expect(new Set(sent.map(String)).size).toBe(1);
  });

  it('waits at least 250 ms before going again, and gives up after three more tries, within 3.5 s', async () => {
    const { client, fetchMock } = after(Infinity);
    const result = create(client);
    await vi.advanceTimersByTimeAsync(249);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(3251);
    expect(await result).toMatchObject({ kind: 'http', status: 429 });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('a 429 of the service is an answer: it does not go again', async () => {
    const { client, fetchMock } = after(1, () => jsonResponse({ type: 'x', title: 'Too many', status: 429, code: 'too-many-attempts' }, 429, 'application/problem+json'));
    expect(await create(client)).toMatchObject({ status: 429, problem: { code: 'too-many-attempts' } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('a query leaves it to the rule of whoever reads', async () => {
    const { client, fetchMock } = after(1);
    expect(await query(client, { service: 'nutrition', name: 'GetRecipe' }).catch((e: unknown) => e)).toMatchObject({ status: 429 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('other failures of a command do not go again: the service may have seen it', async () => {
    const { client, fetchMock } = after(1, () => jsonResponse({}, 503));
    expect(await create(client)).toMatchObject({ status: 503 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('who gives up during the wait gets a cancelled request at once', async () => {
    const controller = new AbortController();
    const { client, fetchMock } = after(1);
    fetchMock.mockImplementation(async (_, init) => {
      init!.signal!.throwIfAborted();
      return throttled();
    });
    const result = create(client, controller.signal);
    await vi.advanceTimersByTimeAsync(100);
    controller.abort();
    expect(await result).toMatchObject({ kind: 'aborted' });
  });
});

describe('createTraceparent', () => {
  it('generates a valid W3C traceparent, different on each call', () => {
    const a = createTraceparent();
    const b = createTraceparent();
    expect(a).toMatch(TRACEPARENT_PATTERN);
    expect(a).not.toBe(b);
  });
});
