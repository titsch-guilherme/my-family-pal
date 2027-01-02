// Reads of the panel (RN-INI-PAINEL-011, ADR-0078): one aggregated query per module, in the device's time zone, waiting
// for what this session wrote.
import { readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpHomeGateway } from '../src/adapters/outbound/http-home-gateway.ts';

function service(answer: (request: HttpRequest) => unknown = () => ({ items: [], members: [] })) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      return { status: 200, headers: new Headers(), data: answer(request) as T, correlationId: 'c' };
    },
  };
  return { http, calls, gateway: createHttpHomeGateway(http) };
}
const period = { date: '2026-12-08', from: '2026-09-08' };

describe('[RF-INI-PAINEL-011] leitura do painel', () => {
  it('[RF-INI-PAINEL-011] uma consulta por módulo, com o período e o fuso do aparelho', async () => {
    const { calls, gateway } = service();
    await gateway.nutritionSummary('f-1', period);
    await gateway.healthSummary('f-1', period);
    expect(calls.map((c) => c.path)).toEqual(['/api/nutrition/v1/queries/GetHomeNutritionSummary', '/api/health/v1/queries/GetHomeHealthSummary']);
    for (const call of calls) {
      expect(call.query).toEqual({ familyId: 'f-1', ...period });
      expect(call.headers?.['X-Time-Zone']).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  });

  it('[RF-ONB-MODULOS-007] C02 há treino em andamento quando o serviço tem uma sessão aberta da pessoa', async () => {
    const open = service(() => ({ session: { sessionId: 's-1', workoutId: null } }));
    expect(await open.gateway.trainingNow('f-1', 'm-1')).toBe(true);
    expect(open.calls.map(({ path, query }) => ({ path, query }))).toEqual([{ path: '/api/health/v1/queries/GetActiveWorkoutSession', query: { familyId: 'f-1', memberId: 'm-1' } }]);
    expect(await service(() => ({ session: null })).gateway.trainingNow('f-1', 'm-1')).toBe(false);
  });

  it('[RF-INI-PAINEL-002] a refeição recém-registrada vai na leitura de Alimentação, e só nela', async () => {
    const { http, calls, gateway } = service();
    readYourWritesOf(http, 'nutrition').record([{ aggregateId: 'entry/e-1', version: 1 }, { aggregateId: 'menu/m-1', version: 4 }]);
    await gateway.nutritionSummary('f-1', period);
    expect(calls[0]?.query?.versions).toBe('entry/e-1:1,menu/m-1:4');
  });

  it('[RF-INI-PAINEL-005] a refeição recém-registrada não segura a leitura de Saúde, que também tem `entry` (DIV-2112)', async () => {
    const { http, calls, gateway } = service();
    readYourWritesOf(http, 'nutrition').record([{ aggregateId: 'entry/e-1', version: 1 }]);
    await gateway.healthSummary('f-1', period);
    expect(calls[0]?.query?.versions).toBeUndefined();
    readYourWritesOf(http).record([{ aggregateId: 'entry/progress-1', version: 1 }]);
    await gateway.nutritionSummary('f-1', period);
    expect(calls[1]?.query?.versions).toBe('entry/e-1:1');
  });

  it('[RF-INI-PAINEL-005] o treino recém-salvo vai na leitura de Saúde', async () => {
    const { http, calls, gateway } = service();
    readYourWritesOf(http).record([{ aggregateId: 'session/s-1', version: 2 }]);
    await gateway.healthSummary('f-1', period);
    expect(calls[0]?.query?.versions).toBe('session/s-1:2');
  });

  it('[RF-INI-PAINEL-010] a lista de membros vem inteira, página a página, na ordem da Família', async () => {
    const { calls, gateway } = service((r) => (r.query?.nextToken ? { items: [{ memberId: 'b' }], nextToken: null } : { items: [{ memberId: 'a' }], nextToken: 'p2' }));
    expect((await gateway.members('f-1')).map((m) => m.memberId)).toEqual(['a', 'b']);
    expect(calls).toHaveLength(2);
  });
});

describe('[RF-INI-RESUMO-002] avisos e contexto esperam o que foi gravado (ADR-0078)', () => {
  it('[RF-INI-RESUMO-002] C04 os convites com falha esperam a versão da família', async () => {
    const { http, calls, gateway } = service();
    readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 7 }]);
    await gateway.failedInvites('f-1');
    expect(calls[0]?.query?.minVersion).toBe(7);
  });

  it('[RF-INI-RESUMO-001] o contexto espera a versão da própria conta, depois que ela é conhecida', async () => {
    const { http, calls, gateway } = service(() => ({ userId: 'u-1' }));
    await gateway.myContext();
    readYourWritesOf(http).record([{ aggregateId: 'u-1', version: 3 }]);
    await gateway.myContext();
    expect(calls.map((c) => c.query?.minVersion)).toEqual([undefined, 3]);
  });
});
