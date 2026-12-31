// ADR-0078 on the Home (DEC-900, DIV-210): what the person wrote in another module is recorded on the shared API
// client, and the reads of the Home send the versions of the documents they read and read again while the service
// answers 409 `projection-behind`. A read only carries the kinds it reads; with nothing written it goes out as before.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttpHomeGateway } from '../src/adapters/outbound/http-home-gateway.ts';

const behind = () =>
  new HttpError({ kind: 'http', correlationId: 'c', status: 409, problem: { type: 'https://my-family-pal.com/errors/projection-behind', title: 'Conflict', status: 409, code: 'projection-behind' } });

/** `behindFor`: how many times each query answers 409 to a read that carries versions, before it has the document. */
function service(behindFor: Record<string, number> = {}) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if ((request.query?.versions || request.query?.minVersion) && (behindFor[name] ?? 0) > 0) {
        behindFor[name]! -= 1;
        throw behind();
      }
      return { status: 200, headers: new Headers(), data: { items: [{ memberId: 'm-2', status: 'active' }], menu: null } as T, correlationId: 'c' };
    },
  };
  const queriesOf = (name: string) => calls.filter((c) => c.path.endsWith(`/${name}`)).map((c) => c.query);
  return { http, queriesOf };
}

const PERIOD = { date: '2026-12-08', from: '2026-09-08' };

describe('[RF-INI-PASSOS-004] a volta ao Início espera o que foi gravado (ADR-0078)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RF-INI-PASSOS-004] a leitura do guia de Alimentação leva a versão gravada e repete enquanto a projeção está atrás', async () => {
    const { http, queriesOf } = service({ GetHomeNutritionSummary: 1 });
    readYourWritesOf(http, 'nutrition').record([{ aggregateId: 'recipe/r-1', version: 1 }]);
    const read = createHttpHomeGateway(http).nutritionSummary('f-1', PERIOD);
    await vi.runAllTimersAsync();
    await read;
    expect(queriesOf('GetHomeNutritionSummary').map((q) => q?.versions)).toEqual(['recipe/r-1:1', 'recipe/r-1:1']);
  });

  it('[RF-INI-PASSOS-004] a leitura do guia de Saúde leva a versão gravada e repete enquanto a projeção está atrás', async () => {
    const { http, queriesOf } = service({ GetHomeHealthSummary: 1 });
    readYourWritesOf(http).record([{ aggregateId: 'workout/w-1', version: 1 }]);
    const read = createHttpHomeGateway(http).healthSummary('f-1', PERIOD);
    await vi.runAllTimersAsync();
    await read;
    expect(queriesOf('GetHomeHealthSummary').map((q) => q?.versions)).toEqual(['workout/w-1:1', 'workout/w-1:1']);
  });

  it('[RF-INI-PASSOS-004] cada leitura leva só os documentos que ela lê, e nada quando nada foi gravado', async () => {
    const { http, queriesOf } = service();
    const gateway = createHttpHomeGateway(http);
    await gateway.nutritionSummary('f-1', PERIOD);
    readYourWritesOf(http).record([{ aggregateId: 'workout/w-1', version: 1 }]);
    await gateway.nutritionSummary('f-1', PERIOD);
    expect(queriesOf('GetHomeNutritionSummary').map((q) => q?.versions)).toEqual([undefined, undefined]);
  });

  it('[RF-INI-PASSOS-004] a leitura dos membros espera a versão da família', async () => {
    const { http, queriesOf } = service({ ListFamilyMembers: 1 });
    readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 3 }]);
    const read = createHttpHomeGateway(http).members('f-1');
    await vi.runAllTimersAsync();
    await read;
    expect(queriesOf('ListFamilyMembers').map((q) => q?.minVersion)).toEqual([3, 3]);
  });
});
