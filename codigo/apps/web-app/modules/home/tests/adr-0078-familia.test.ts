// ADR-0078, DIV-2346: right after "Criar família" the context may still come without the family. The Home
// waits for the version that command wrote on the shared API client.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { expect, it } from 'vitest';
import { createHttpHomeGateway } from '../src/adapters/outbound/http-home-gateway.ts';

it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: logo depois de criar a família, o Início abre com ela (DIV-2346)', async () => {
  const asked: unknown[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      const answer = (data: unknown) => ({ status: 200, headers: new Headers(), data: data as T, correlationId: 'c' });
      if (!request.path.endsWith('GetMyContext')) return answer({ items: [] });
      const minVersion = request.query?.minVersion;
      asked.push(minVersion);
      // The projection has the account but not its family yet; it catches up before the third read.
      if (asked.length === 1) return answer({ userId: 'u-1', family: null });
      if (asked.length === 2) throw new HttpError({ kind: 'http', status: 409, problem: { code: 'projection-behind' } as never, correlationId: 'c' });
      return answer({ userId: 'u-1', family: { familyId: 'f-1', name: 'Família', memberId: 'm-1', kind: 'adult', role: 'admin' } });
    },
  };
  readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 1 }, { aggregateId: 'u-1', version: 2 }]);
  expect(await createHttpHomeGateway(http).myContext()).toMatchObject({ family: { familyId: 'f-1' } });
  expect(asked).toEqual([undefined, 2, 2]);
});

it('[RF-IA-MCP-010] C02 Aviso no Início: lê os pedidos depois da resposta da pessoa, só com o nome; sem a liberação, nenhum', async () => {
  const asked: unknown[] = [];
  let data: unknown = { access: 'granted', requests: [{ connectionId: 'c-1', name: 'Muse', site: 'agent.meta.ai', requestedAt: '2026-12-08T12:38:00Z' }] };
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      asked.push([request.path, request.query]);
      return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
    },
  };
  const gateway = createHttpHomeGateway(http);
  expect(await gateway.mcpRequests('u-1')).toEqual([{ connectionId: 'c-1', name: 'Muse' }]);
  readYourWritesOf(http).record([{ aggregateId: 'u-1', version: 5 }]);
  data = { access: 'not_granted' };
  expect(await gateway.mcpRequests('u-1')).toEqual([]);
  expect(asked).toEqual([['/api/family/v1/queries/GetMyMcpAccess', {}], ['/api/family/v1/queries/GetMyMcpAccess', { minVersion: 5 }]]);
});
