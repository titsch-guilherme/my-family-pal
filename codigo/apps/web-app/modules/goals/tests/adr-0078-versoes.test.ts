// ADR-0078, DEC-901: what Objetivos and Medidas write is recorded on the shared API client, so the reads of the other
// modules wait for it. Without it the Home showed the goal as it was before the measure just saved (DIV-379).
import { readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { expect, it } from 'vitest';
import { createHttpHealthGateway } from '../src/adapters/outbound/http-health-gateway.ts';

it('[RF-INI-PAINEL-006] C01 o andamento do objetivo no Início espera o registro que acabou de ser salvo aqui: as versões ficam anotadas (DIV-379)', async () => {
  const versions = [{ aggregateId: 'entry/e-1', version: 1 }, { aggregateId: 'goal/g-1', version: 2 }];
  const http: HttpClient = {
    request: async <T>(request: HttpRequest) => ({
      status: 200,
      headers: new Headers(),
      data: (request.path.endsWith('GetMyContext')
        ? { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } }
        : request.path.endsWith('ListFamilyMembers')
          ? { items: [], nextToken: null }
          : { commandId: 'c-1', status: 'accepted', aggregateId: 'e-1', result: {}, versions }) as T,
      correlationId: 'c',
    }),
  };
  await createHttpHealthGateway(http).recordProgress({ memberId: 'm-1', measureId: 'body-weight', value: 84, unit: 'kg' } as never);
  expect(versions.map((v) => readYourWritesOf(http).minVersion(v.aggregateId))).toEqual([1, 2]);
});
