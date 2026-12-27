import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpError, createFetchHttpClient } from '../src/index.ts';

const encoder = new TextEncoder();
const REQUEST = { method: 'POST', path: '/agent/v1/commands/SendMessage', body: { text: 'oi' } } as const;

/** Answers with the given chunks; `after` says how the body ends. */
function answering(chunks: ReadonlyArray<string | Uint8Array>, after: 'close' | 'error' | 'silence' = 'close', contentType = 'text/event-stream; charset=utf-8') {
  const cancelled = vi.fn();
  const fetchMock = vi.fn<typeof fetch>(async (_url, init) => {
    // As the real `fetch`: a request whose time is already over is not sent.
    init?.signal?.throwIfAborted();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(typeof chunk === 'string' ? encoder.encode(chunk) : chunk);
        if (after === 'close') controller.close();
        init?.signal?.addEventListener('abort', () => controller.error(init.signal!.reason));
      },
      pull(controller) {
        if (after === 'error') controller.error(new TypeError('connection lost'));
      },
      cancel: cancelled,
    }, { highWaterMark: 0 });
    return new Response(body, { headers: { 'content-type': contentType } });
  });
  const client = createFetchHttpClient({ baseUrl: '', session: { getAccessToken: async () => 'tok' }, fetch: fetchMock, timeoutMs: 1000 });
  return { client, fetchMock, cancelled };
}

async function collect(events: AsyncIterable<unknown>) {
  const seen: unknown[] = [];
  let error: unknown;
  try {
    for await (const event of events) seen.push(event);
  } catch (caught) {
    error = caught;
  }
  return { seen, error };
}

afterEach(() => vi.useRealTimers());

describe('stream', () => {
  it('asks for events with the session token and gives each one parsed', async () => {
    const { client, fetchMock } = answering(['data: {"n":1}\n\n: ping\n\ndata: {"n":2}\n\n']);
    expect(await collect(client.stream(REQUEST))).toEqual({ seen: [{ n: 1 }, { n: 2 }], error: undefined });
    const headers = new Headers(fetchMock.mock.calls[0]![1]!.headers);
    expect(headers.get('accept')).toContain('text/event-stream');
    expect(headers.get('authorization')).toBe('Bearer tok');
  });

  it('joins events, line ends and letters split between chunks', async () => {
    const bytes = encoder.encode('data: {"t":"pão"}\r\n\r\n');
    const middle = bytes.indexOf(0xc3) + 1;
    const cr = bytes.length - 1;
    const { client } = answering([bytes.slice(0, middle), bytes.slice(middle, cr), bytes.slice(cr), 'data: {"t":2}\n\n']);
    expect((await collect(client.stream(REQUEST))).seen).toEqual([{ t: 'pão' }, { t: 2 }]);
  });

  it('drops an event the connection cut in half', async () => {
    const { client } = answering(['data: {"n":1}\n\ndata: {"n"']);
    expect(await collect(client.stream(REQUEST))).toEqual({ seen: [{ n: 1 }], error: undefined });
  });

  it('fails with the problem of a refusal before the first event', async () => {
    const problem = { type: 'about:blank', title: 'Bad request', status: 400 };
    const client = createFetchHttpClient({
      baseUrl: '',
      fetch: async () => new Response(JSON.stringify(problem), { status: 400, headers: { 'content-type': 'application/problem+json' } }),
    });
    expect((await collect(client.stream(REQUEST))).error).toMatchObject({ kind: 'http', status: 400, problem });
  });

  it('refuses an answer that is not a stream, or an event that is not JSON', async () => {
    expect((await collect(answering(['<html>'], 'close', 'text/html').client.stream(REQUEST))).error).toMatchObject({ kind: 'invalid-response' });
    expect((await collect(answering(['data: nope\n\n']).client.stream(REQUEST))).error).toMatchObject({ kind: 'invalid-response' });
  });

  it('keeps what arrived and reports the lost connection', async () => {
    const { seen, error } = await collect(answering(['data: {"n":1}\n\n'], 'error').client.stream(REQUEST));
    expect(seen).toEqual([{ n: 1 }]);
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({ kind: 'network' });
  });

  it('gives up on a silence, and tells it apart from the caller leaving', async () => {
    const silent = await collect(
      createFetchHttpClient({ baseUrl: '', fetch: answering(['data: {"n":1}\n\n'], 'silence').fetchMock, timeoutMs: 20 }).stream(REQUEST),
    );
    expect(silent.error).toMatchObject({ kind: 'timeout' });

    const abort = new AbortController();
    const left = collect(answering(['data: {"n":1}\n\n'], 'silence').client.stream({ ...REQUEST, signal: abort.signal }));
    setTimeout(() => abort.abort(), 5);
    expect((await left).error).toMatchObject({ kind: 'aborted' });
  });

  it('closes the connection when the reader leaves the loop', async () => {
    const { client, cancelled } = answering(['data: {"n":1}\n\n'], 'silence');
    for await (const event of client.stream(REQUEST)) {
      expect(event).toEqual({ n: 1 });
      break;
    }
    expect(cancelled).toHaveBeenCalledOnce();
  });

  describe('DIV-2125 Mensagem recusada pelo gateway por excesso de pedidos', () => {
    const MESSAGE = { ...REQUEST, idempotencyKey: 'message-1' };
    /** Refused `refusals` times by the gateway, before the answer; the client gives up on 1 s of silence. */
    const after = (refusals: number, body: object = { message: 'Too Many Requests' }) => {
      vi.useFakeTimers();
      const { client, fetchMock } = answering(['data: {"n":1}\n\n', 'data: {"n":2}\n\n']);
      for (let i = 0; i < refusals; i++) fetchMock.mockImplementationOnce(async () => new Response(JSON.stringify(body), { status: 429, headers: { 'content-type': 'application/problem+json' } }));
      return { client, fetchMock };
    };

    it('goes again with the same Idempotency-Key, and gives the answer once', async () => {
      const { client, fetchMock } = after(3);
      const answer = collect(client.stream(MESSAGE));
      await vi.advanceTimersByTimeAsync(3500);
      expect(await answer).toEqual({ seen: [{ n: 1 }, { n: 2 }], error: undefined });
      expect(fetchMock.mock.calls.map(([, init]) => new Headers(init!.headers).get('idempotency-key'))).toEqual(Array(4).fill('message-1'));
    });

    it('gives up after three more tries', async () => {
      const { client, fetchMock } = after(5);
      const answer = collect(client.stream(MESSAGE));
      await vi.advanceTimersByTimeAsync(3500);
      expect(await answer).toMatchObject({ seen: [], error: { kind: 'http', status: 429 } });
      expect(fetchMock).toHaveBeenCalledTimes(4);
    });

    it('a 429 of the service does not go again', async () => {
      const { client, fetchMock } = after(1, { type: 'x', title: 'Too many', status: 429, code: 'rate_limited' });
      expect((await collect(client.stream(MESSAGE))).error).toMatchObject({ status: 429, problem: { code: 'rate_limited' } });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});
