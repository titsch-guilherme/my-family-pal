// ADR-0078, RN-APP-DADOS-008: this module reads the members of the family (the servings and the coverage of the menu). Whoever was just added
// in Família shows here at once, because the read waits for the version that command wrote on the shared API client.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { expect, it } from 'vitest';
import { createHttpMenuGateway } from '../src/adapters/outbound/http-menu-gateway.ts';

const guilherme = { memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' };
const leo = { memberId: 'm-2', displayName: 'Leo', kind: 'dependent', status: 'active' };

/** The family service while its projection is one read behind the version 2 of the family. */
const familyBehind = () => {
  const asked: Array<string | undefined> = [];
  let reads = 0;
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      const answer = (data: unknown) => ({ status: 200, headers: new Headers(), data: data as T, correlationId: 'c' });
      if (request.path.endsWith('GetMyContext')) return answer({ family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult', role: 'admin' } });
      const minVersion = (request.query as Record<string, string | undefined> | undefined)?.['minVersion'];
      asked.push(minVersion);
      reads += 1;
      if (reads > 1) return answer({ items: [guilherme, leo], nextToken: null });
      if (minVersion === undefined) return answer({ items: [guilherme], nextToken: null });
      throw new HttpError({ kind: 'http', status: 409, problem: { code: 'projection-behind' } as never, correlationId: 'c' });
    },
  };
  return { http, asked };
};

it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: quem acabou de entrar na família aparece no cardápio', async () => {
  const { http, asked } = familyBehind();
  readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 2 }]);
  expect((await createHttpMenuGateway(http).getContext())?.members.map((m) => m.displayName)).toEqual(['Guilherme', 'Leo']);
  expect(asked).toEqual(['2', '2']);
});

it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: logo depois de criar a família, o Cardápio abre com ela (DIV-2346)', async () => {
  const asked: unknown[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      const answer = (data: unknown) => ({ status: 200, headers: new Headers(), data: data as T, correlationId: 'c' });
      if (!request.path.endsWith('GetMyContext')) return answer({ items: [guilherme], nextToken: null });
      const minVersion = request.query?.minVersion;
      asked.push(minVersion);
      // The projection has the account but not its family yet; it catches up before the third read.
      if (asked.length === 1) return answer({ userId: 'u-1', family: null });
      if (asked.length === 2) throw new HttpError({ kind: 'http', status: 409, problem: { code: 'projection-behind' } as never, correlationId: 'c' });
      return answer({ userId: 'u-1', family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult', role: 'admin' } });
    },
  };
  readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 1 }, { aggregateId: 'u-1', version: 2 }]);
  expect(await createHttpMenuGateway(http).getContext()).toMatchObject({ familyId: 'f-1' });
  expect(asked).toEqual([undefined, 2, 2]);
});
