// ADR-0078, DIV-2346: right after "Criar família" the context may still come without the family. Tarefas
// waits for the version that command wrote on the shared API client.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { expect, it } from 'vitest';
import { createHttpTasksGateway } from '../src/adapters/outbound/http-tasks-gateway.ts';

it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: logo depois de criar a família, Tarefas abre com ela (DIV-2346)', async () => {
  const asked: unknown[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      const answer = (data: unknown) => ({ status: 200, headers: new Headers(), data: data as T, correlationId: 'c' });
      if (!request.path.endsWith('GetMyContext')) return answer({ items: [], nextToken: null });
      const minVersion = request.query?.minVersion;
      asked.push(minVersion);
      // The projection has the account but not its family yet; it catches up before the third read.
      if (asked.length === 1) return answer({ userId: 'u-1', family: null });
      if (asked.length === 2) throw new HttpError({ kind: 'http', status: 409, problem: { code: 'projection-behind' } as never, correlationId: 'c' });
      return answer({ userId: 'u-1', family: { familyId: 'f-1', name: 'Família', memberId: 'm-1', kind: 'adult', role: 'admin' } });
    },
  };
  readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 1 }, { aggregateId: 'u-1', version: 2 }]);
  expect(await createHttpTasksGateway(http).getContext()).toMatchObject({ familyId: 'f-1' });
  expect(asked).toEqual([undefined, 2, 2]);
});
