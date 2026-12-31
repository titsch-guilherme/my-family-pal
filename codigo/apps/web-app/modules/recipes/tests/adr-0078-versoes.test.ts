// ADR-0078 (DEC-900): the versions an accepted command answers are recorded on the shared API client, not on the wrapper
// of this module, so a read of another module (the Home, DIV-210) waits for what was written here.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttpRecipesGateway } from '../src/adapters/outbound/http-recipes-gateway.ts';

const versions = [{ aggregateId: 'recipe/r-1', version: 2 }];
const answering = (body: object): HttpClient => ({ request: async <T>() => ({ status: 200, headers: new Headers(), data: body as T, correlationId: 'c' }) });
const recorded = (http: HttpClient) => readYourWritesOf(http, 'nutrition').readMany(() => true, async (pending) => pending);

describe('[RF-APP-DADOS-006] ADR-0078 nos comandos do módulo recipes no web', () => {
  it('[RF-APP-DADOS-006] guarda no cliente da API a versão que o comando devolveu', async () => {
    const http = answering({ status: 'completed', versions });
    await createHttpRecipesGateway(http).deleteRecipe('f-1', 'r-1');
    expect(await recorded(http)).toEqual(versions);
  });
  it('[RF-APP-DADOS-006] um serviço que ainda não devolve versões segue como antes', async () => {
    const http = answering({ status: 'completed' });
    await createHttpRecipesGateway(http).deleteRecipe('f-1', 'r-1');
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

describe('[RNF-CQRS-CONS-001] ADR-0078 nas leituras do módulo recipes no web', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RNF-CQRS-CONS-001] a receita lida depois de salvar leva a versão gravada e repete enquanto a projeção está atrás', async () => {
    const { http, queriesOf } = service(1);
    readYourWritesOf(http, 'nutrition').record([{ aggregateId: 'recipe/r-1', version: 4 }, { aggregateId: 'entry/e-1', version: 1 }]);
    const gateway = createHttpRecipesGateway(http);
    const read = (async () => { await gateway.getRecipe('f-1', 'r-1'); })();
    await vi.runAllTimersAsync();
    await read;
    // Only the kinds the query reads go; caught up, they are forgotten and the next read goes out plainly.
    expect(queriesOf('GetRecipe')).toEqual(['recipe/r-1:4', 'recipe/r-1:4']);
    await gateway.getRecipe('f-1', 'r-1');
    expect(queriesOf('GetRecipe').at(-1)).toBeUndefined();
  });
});
