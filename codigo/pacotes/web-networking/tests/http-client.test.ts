import { describe, expect, it, vi } from 'vitest';
import {
  HttpError,
  TRACEPARENT_PATTERN,
  command,
  createFetchHttpClient,
  createTraceparent,
  query,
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
    if (!call) throw new Error('fetch não chamado');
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

  it('não envia Authorization sem sessão ou quando authenticated=false', async () => {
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

  it('sintetiza ProblemDetails quando o corpo de erro não é RFC 9457 e avisa 401', async () => {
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

describe('command() e query()', () => {
  it('command faz POST no commandPath com Idempotency-Key e corpo JSON', async () => {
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

  it('command gera Idempotency-Key quando não informada', async () => {
    const { client, lastCall } = setup(jsonResponse({ commandId: 'c1', status: 'completed' }));
    await command(client, { service: 'nutrition', major: 2, name: 'CreateRecipe', body: {} });
    expect(lastCall().url).toContain('/api/nutrition/v2/commands/CreateRecipe');
    expect(lastCall().headers.get('idempotency-key')).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('query faz GET no queryPath com parâmetros na query string', async () => {
    const { client, lastCall } = setup(jsonResponse({ items: [] }));
    await query(client, { service: 'family', name: 'ListFamilyMembers', params: { status: 'active', page: 2, skip: undefined, tag: ['a', 'b'] } });
    const { url, init, headers } = lastCall();
    expect(init.method).toBe('GET');
    expect(url).toBe('https://dev.my-family-pal.com/api/family/v1/queries/ListFamilyMembers?status=active&page=2&tag=a&tag=b');
    expect(headers.has('idempotency-key')).toBe(false);
  });
});

describe('createTraceparent', () => {
  it('gera traceparent W3C válido e distinto a cada chamada', () => {
    const a = createTraceparent();
    const b = createTraceparent();
    expect(a).toMatch(TRACEPARENT_PATTERN);
    expect(a).not.toBe(b);
  });
});
