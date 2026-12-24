// ADR-0078, RN-APP-DADOS-008: this module reads the members of the family (the "De quem são" picker of Objetivos and Medidas). Whoever was just added
// in Família shows here at once, because the read waits for the version that command wrote on the shared API client.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { expect, it } from 'vitest';
import { createHttpHealthGateway } from '../src/adapters/outbound/http-health-gateway.ts';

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

it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: quem acabou de entrar na família aparece em "De quem são"', async () => {
  const { http, asked } = familyBehind();
  readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 2 }]);
  expect((await createHttpHealthGateway(http).getHousehold()).members.map((m) => m.displayName)).toEqual(['Guilherme', 'Leo']);
  expect(asked).toEqual(['2', '2']);
});

it('[RF-APP-DADOS-006] o que se grava aqui fica anotado para as leituras dos outros módulos, como o objetivo no Início (DIV-379)', async () => {
  const versions = [{ aggregateId: 'entry/e-1', version: 1 }, { aggregateId: 'goal/g-1', version: 2 }];
  const http: HttpClient = {
    request: async <T>(request: HttpRequest) => ({
      status: 200,
      headers: new Headers(),
      data: (request.path.endsWith('GetMyContext')
        ? { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } }
        : request.path.endsWith('ListFamilyMembers')
          ? { items: [guilherme], nextToken: null }
          : { commandId: 'c-1', status: 'accepted', aggregateId: 'e-1', result: {}, versions }) as T,
      correlationId: 'c',
    }),
  };
  await createHttpHealthGateway(http).recordProgress({ memberId: 'm-1', measureId: 'body-weight', value: 84, unit: 'kg' } as never);
  expect(versions.map((v) => readYourWritesOf(http).minVersion(v.aggregateId))).toEqual([1, 2]);
});
