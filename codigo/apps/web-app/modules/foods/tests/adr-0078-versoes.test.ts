// ADR-0078 (DEC-900): the versions an accepted command answers are recorded on the shared API client, not on the wrapper
// of this module, so a read of another module (the Home, DIV-210) waits for what was written here.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttpFoodsGateway } from '../src/adapters/outbound/http-foods-gateway.ts';

const versions = [{ aggregateId: 'food/a-1', version: 2 }];
const answering = (body: object): HttpClient => ({ request: async <T>() => ({ status: 200, headers: new Headers(), data: body as T, correlationId: 'c' }) });
const recorded = (http: HttpClient) => readYourWritesOf(http, 'nutrition').readMany(() => true, async (pending) => pending);

describe('[RF-APP-DADOS-006] ADR-0078 nos comandos do módulo foods no web', () => {
  it('[RF-APP-DADOS-006] guarda no cliente da API a versão que o comando devolveu', async () => {
    const http = answering({ status: 'completed', versions });
    await createHttpFoodsGateway(http).deleteFood('f-1', 'a-1');
    expect(await recorded(http)).toEqual(versions);
  });
  it('[RF-APP-DADOS-006] um serviço que ainda não devolve versões segue como antes', async () => {
    const http = answering({ status: 'completed' });
    await createHttpFoodsGateway(http).deleteFood('f-1', 'a-1');
    expect(await recorded(http)).toEqual([]);
  });
});

const behind = () =>
  new HttpError({ kind: 'http', correlationId: 'c', status: 409, problem: { type: 'https://my-family-pal.com/errors/projection-behind', title: 'Conflict', status: 409, code: 'projection-behind' } });

/** The nutrition service: a read that waits answers 409 `behindFor` times, then the document. */
function service(behindFor = 0) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      if (request.query?.versions && behindFor > 0) {
        behindFor -= 1;
        throw behind();
      }
      return { status: 200, headers: new Headers(), data: { items: [], favorites: [], recent: [], nextCursor: null, entries: [] } as T, correlationId: 'c' };
    },
  };
  const queriesOf = (name: string) => calls.filter((c) => c.path.endsWith(`/${name}`)).map((c) => c.query?.versions);
  return { http, queriesOf };
}

describe('[RNF-CQRS-CONS-001] ADR-0078 nas leituras do módulo foods no web', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RNF-CQRS-CONS-001] o alimento lido depois de salvar leva a versão gravada e repete enquanto a projeção está atrás', async () => {
    const { http, queriesOf } = service(1);
    readYourWritesOf(http, 'nutrition').record([{ aggregateId: 'food/a-1', version: 3 }]);
    const gateway = createHttpFoodsGateway(http);
    const read = (async () => { await gateway.getFood('f-1', 'a-1'); })();
    await vi.runAllTimersAsync();
    await read;
    // Only the kinds the query reads go; caught up, they are forgotten and the next read goes out plainly.
    expect(queriesOf('GetFood')).toEqual(['food/a-1:3', 'food/a-1:3']);
    await gateway.getFood('f-1', 'a-1');
    expect(queriesOf('GetFood').at(-1)).toBeUndefined();
  });

  it('[RNF-CQRS-CONS-001] o diário lido depois de registrar leva a versão do registro', async () => {
    const { http, queriesOf } = service(1);
    readYourWritesOf(http, 'nutrition').record([{ aggregateId: 'entry/e-1', version: 1 }, { aggregateId: 'recipe/r-1', version: 2 }]);
    const gateway = createHttpFoodsGateway(http);
    const read = (async () => { await gateway.getFoodDiary('f-1', 'm-1', '2026-12-24'); })();
    await vi.runAllTimersAsync();
    await read;
    // Only the kinds the query reads go; caught up, they are forgotten and the next read goes out plainly.
    expect(queriesOf('GetFoodDiary')).toEqual(['entry/e-1:1', 'entry/e-1:1']);
    await gateway.getFoodDiary('f-1', 'm-1', '2026-12-24');
    expect(queriesOf('GetFoodDiary').at(-1)).toBeUndefined();
  });
});
