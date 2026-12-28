// DIV-2346: the own context right after "Criar família" waits for the version of the account (ADR-0078).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError, readMyContext, readYourWritesOf, type HttpClient, type HttpRequest } from '../src/index.ts';

interface Context {
  readonly userId: string;
  readonly family: string | null;
}
const alone: Context = { userId: 'u-1', family: null };
const inFamily: Context = { userId: 'u-1', family: 'f-1' };
const behind = () => new HttpError({ kind: 'http', status: 409, problem: { code: 'projection-behind' } as never, correlationId: 'c' });

function client(answers: Array<Context | (() => Context)>) {
  const asked: unknown[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      asked.push(request.query?.minVersion);
      const next = answers.shift()!;
      return { status: 200, headers: new Headers(), data: (typeof next === 'function' ? next() : next) as T, correlationId: 'c' };
    },
  };
  return { http, asked, written: readYourWritesOf(http) };
}
const late = () => {
  throw behind();
};

describe('readMyContext (ADR-0078)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RF-APP-DADOS-006] with nothing written, one plain read: "no family" is the answer', async () => {
    const { http, asked } = client([alone]);
    expect(await readMyContext<Context>(http)).toEqual(alone);
    expect(asked).toEqual([undefined]);
  });

  it('[RF-APP-DADOS-006] waits for the version of the account a command wrote', async () => {
    const { http, asked, written } = client([alone, late, late, inFamily]);
    written.record([{ aggregateId: 'u-1', version: 2 }]);
    const read = readMyContext<Context>(http);
    await vi.runAllTimersAsync();
    expect(await read).toEqual(inFamily);
    expect(asked).toEqual([undefined, 2, 2, 2]);
  });

  it('[RF-APP-DADOS-006] a version of another aggregate does not cost a second read', async () => {
    const { http, asked, written } = client([alone]);
    written.record([{ aggregateId: 'f-9', version: 2 }]);
    await readMyContext<Context>(http);
    expect(asked).toEqual([undefined]);
  });

  it('[RF-APP-DADOS-006] reads again when another read waited for the version and forgot it while the first one travelled', async () => {
    const setup = client([
      () => {
        void setup.written.read('u-1', async () => inFamily);
        return alone;
      },
      inFamily,
    ]);
    setup.written.record([{ aggregateId: 'u-1', version: 2 }]);
    expect(await readMyContext<Context>(setup.http)).toEqual(inFamily);
  });

  it('[RF-APP-DADOS-006] reads again when the command lands while the first read travels', async () => {
    const setup = client([
      () => {
        setup.written.record([{ aggregateId: 'u-1', version: 2 }]);
        return alone;
      },
      inFamily,
    ]);
    expect(await readMyContext<Context>(setup.http)).toEqual(inFamily);
    expect(setup.asked).toEqual([undefined, 2]);
  });

  it('[RF-APP-DADOS-006] once the account is known, the first read already carries the version', async () => {
    const { http, asked, written } = client([alone, inFamily]);
    await readMyContext<Context>(http);
    written.record([{ aggregateId: 'u-1', version: 2 }]);
    expect(await readMyContext<Context>(http)).toEqual(inFamily);
    expect(asked).toEqual([undefined, 2]);
  });

  it('[RF-APP-DADOS-006] another account signed in on the same client waits for its own version', async () => {
    const other: Context = { userId: 'u-2', family: null };
    const { http, asked, written } = client([alone, other, other, { ...other, family: 'f-2' }]);
    await readMyContext<Context>(http);
    written.record([{ aggregateId: 'u-1', version: 2 }, { aggregateId: 'u-2', version: 5 }]);
    expect(await readMyContext<Context>(http)).toEqual({ userId: 'u-2', family: 'f-2' });
    expect(asked).toEqual([undefined, 2, undefined, 5]);
  });
});
