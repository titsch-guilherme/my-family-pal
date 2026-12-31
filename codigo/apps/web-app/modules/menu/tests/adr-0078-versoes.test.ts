// ADR-0078 (DEC-900): the versions an accepted command answers are recorded on the shared API client, not on the wrapper
// of this module, so a read of another module (the Home, DIV-210) waits for what was written here.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttpMenuGateway } from '../src/adapters/outbound/http-menu-gateway.ts';

const versions = [{ aggregateId: 'menu/c-1', version: 2 }];
const answering = (body: object): HttpClient => ({ request: async <T>() => ({ status: 200, headers: new Headers(), data: body as T, correlationId: 'c' }) });
const recorded = (http: HttpClient) => readYourWritesOf(http, 'nutrition').readMany(() => true, async (pending) => pending);

describe('[RF-APP-DADOS-006] ADR-0078 nos comandos do módulo menu no web', () => {
  it('[RF-APP-DADOS-006] guarda no cliente da API a versão que o comando devolveu', async () => {
    const http = answering({ status: 'completed', versions });
    await createHttpMenuGateway(http).approveMenu('f-1', 'c-1');
    expect(await recorded(http)).toEqual(versions);
  });
  it('[RF-APP-DADOS-006] um serviço que ainda não devolve versões segue como antes', async () => {
    const http = answering({ status: 'completed' });
    await createHttpMenuGateway(http).approveMenu('f-1', 'c-1');
    expect(await recorded(http)).toEqual([]);
  });
});

const behind = () =>
  new HttpError({ kind: 'http', correlationId: 'c', status: 409, problem: { type: 'https://my-family-pal.com/errors/projection-behind', title: 'Conflict', status: 409, code: 'projection-behind' } });

/** The service: `GenerateWeeklyMenu` answers the version of the week; `GetWeeklyMenu` answers 409 `behindFor` times to a read that waits. */
function service(behindFor = 0) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if (name === 'GenerateWeeklyMenu') {
        return { status: 200, headers: new Headers(), data: { status: 'completed', versions: [{ aggregateId: 'menu/2026-12-21', version: 1 }], result: { menuId: 'c-1', warnings: [] } } as T, correlationId: 'c' };
      }
      if (request.query?.versions && behindFor > 0) {
        behindFor -= 1;
        throw behind();
      }
      return { status: 200, headers: new Headers(), data: { menu: null, items: [], nextCursor: null } as T, correlationId: 'c' };
    },
  };
  const queriesOf = (name: string) => calls.filter((c) => c.path.endsWith(`/${name}`)).map((c) => c.query?.versions);
  return { http, queriesOf };
}

describe('[RNF-CQRS-CONS-001] ADR-0078 nas leituras do módulo menu no web', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RNF-CQRS-CONS-001] a leitura da semana depois de Gerar leva a versão gravada e repete enquanto a projeção está atrás', async () => {
    const { http, queriesOf } = service(1);
    const gateway = createHttpMenuGateway(http);
    await gateway.generateMenu('f-1', '2026-12-21', { replaceExisting: false, includeLateSnack: false });
    const read = gateway.getWeeklyMenu('f-1', '2026-12-21');
    await vi.runAllTimersAsync();
    await read;
    expect(queriesOf('GetWeeklyMenu')).toEqual(['menu/2026-12-21:1', 'menu/2026-12-21:1']);
    // Caught up, the version is forgotten: the next read goes out as before.
    await gateway.getWeeklyMenu('f-1', '2026-12-21');
    expect(queriesOf('GetWeeklyMenu').at(-1)).toBeUndefined();
  });

  it('[RNF-CQRS-CONS-001] uma leitura que não lê o cardápio não leva a versão da semana', async () => {
    const { http, queriesOf } = service();
    const gateway = createHttpMenuGateway(http);
    await gateway.generateMenu('f-1', '2026-12-21', { replaceExisting: false, includeLateSnack: false });
    await gateway.getRestrictions('f-1', 'm-1');
    expect(queriesOf('GetDietaryRestrictions')).toEqual([undefined]);
  });

  it('[RNF-CQRS-CONS-001] ler a lista de compras depois de aprovar espera só a lista, e a semana ainda espera a versão dela', async () => {
    const sent: HttpRequest[] = [];
    const versions = [{ aggregateId: 'menu/2026-12-21', version: 2 }, { aggregateId: 'shopping/list', version: 5 }];
    const http: HttpClient = {
      async request<T>(request: HttpRequest) {
        sent.push(request);
        const data = request.path.endsWith('/ApproveWeeklyMenu') ? { status: 'completed', versions, result: {} } : { menu: null, ready: true, toBuy: [], checked: [] };
        return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
      },
    };
    const gateway = createHttpMenuGateway(http);
    await gateway.approveMenu('f-1', 'c-1');
    await gateway.getShoppingList('f-1');
    await gateway.getWeeklyMenu('f-1', '2026-12-21');
    expect(sent.slice(1).map((r) => r.query?.versions)).toEqual(['shopping/list:5', 'menu/2026-12-21:2']);
  });
});
