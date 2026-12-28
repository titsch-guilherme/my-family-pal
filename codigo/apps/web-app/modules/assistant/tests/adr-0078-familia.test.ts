// ADR-0078, DIV-2346: right after "Criar família" the context may still come without the family. The invite and the
// workout of the assistant wait for the version that command wrote on the shared API client.
import { HttpError, readYourWritesOf, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { expect, it } from 'vitest';
import { createHttpAssistantGateway } from '../src/adapters/outbound/http-assistant-gateway.ts';
import { createHttpWorkoutGateway } from '../src/adapters/outbound/http-workout-gateway.ts';

const ANSWERS: Readonly<Record<string, unknown>> = {
  GetInviteShareLink: { url: 'https://dev.my-family-pal.com/invite/abc', expiresAt: '2026-12-31T00:00:00Z' },
  ListPendingInvites: { items: [{ inviteId: 'i-1', invitedName: 'Ana', type: 'join' }] },
  ListFamilyMembers: { items: [], nextToken: null },
  GetActiveWorkoutSession: { session: null },
};

/** The family service with the account projected but not its family yet; it catches up before the third read. */
const newFamily = () => {
  const asked: unknown[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      const answer = (data: unknown) => ({ status: 200, headers: new Headers(), data: data as T, correlationId: 'c' });
      const name = request.path.split('/').at(-1)!;
      if (name !== 'GetMyContext') return answer(ANSWERS[name]);
      asked.push(request.query?.minVersion);
      if (asked.length === 1) return answer({ userId: 'u-1', family: null });
      if (asked.length === 2) throw new HttpError({ kind: 'http', status: 409, problem: { code: 'projection-behind' } as never, correlationId: 'c' });
      return answer({ userId: 'u-1', family: { familyId: 'f-1', memberId: 'm-1' } });
    },
  };
  readYourWritesOf(http).record([{ aggregateId: 'f-1', version: 1 }, { aggregateId: 'u-1', version: 2 }]);
  return { http, asked };
};

it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: logo depois de criar a família, o convite do assistente abre com ela (DIV-2346)', async () => {
  const { http, asked } = newFamily();
  expect(await createHttpAssistantGateway({} as never, http).invite('i-1')).toMatchObject({ name: 'Ana' });
  expect(asked).toEqual([undefined, 2, 2]);
});

it('[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: logo depois de criar a família, o assistente procura o treino nela (DIV-2346)', async () => {
  const { http, asked } = newFamily();
  await createHttpWorkoutGateway(http).active();
  expect(asked).toEqual([undefined, 2, 2]);
});
