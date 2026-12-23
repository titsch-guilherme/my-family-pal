import { describe, expect, it } from 'vitest';
import type { MemberContextReader } from '../../src/ports/member-context.ts';
import { contractErrors } from '../contract.ts';
import { as, makeApp } from '../helpers.ts';

const START = '/agent/v1/queries/GetAssistantStart';

describe('RF-IA-CONVERSA-001 Acesso ao assistente', () => {
  it('[RF-IA-CONVERSA-001] C02 Sem sessão ou sem família', async () => {
    let reads = 0;
    const members: MemberContextReader = {
      read: () => {
        reads += 1;
        return Promise.resolve(undefined);
      },
    };
    const { app } = await makeApp({ members });

    const noSession = await app.inject({ url: START });
    expect(noSession.statusCode).toBe(401);
    expect(noSession.json()).toMatchObject({ code: 'unauthenticated' });
    expect(reads).toBe(0);

    const noFamily = await app.inject({ url: START, headers: as('user-1') });
    expect(noFamily.statusCode).toBe(403);
    expect(noFamily.json()).toMatchObject({ code: 'not-a-family-member' });
  });

  it('says on whose behalf the assistant acts, as the contract defines', async () => {
    const { app } = await makeApp({ availability: { read: () => Promise.resolve({ state: 'available' }) } });
    const response = await app.inject({ url: START, headers: as('user-1') });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ availability: 'available', actingAs: { memberId: 'guilherme', displayName: 'Guilherme' } });
    expect(contractErrors('GetAssistantStart', response.json())).toEqual([]);
  });

  it('is unavailable while there is no conversation loop', async () => {
    const { app } = await makeApp();
    const body = (await app.inject({ url: START, headers: as('user-1') })).json();
    expect(body.availability).toBe('unavailable');
  });

  it.each([
    [{ state: 'limit_reached', resetsOn: '2027-01-01' } as const, { availability: 'limit_reached', limitResetsOn: '2027-01-01' }],
    [{ state: 'paused', until: '2026-12-20' } as const, { availability: 'paused', pausedUntil: '2026-12-20' }],
    [{ state: 'paused' } as const, { availability: 'paused' }],
  ])('%o: no suggestions, and the date when there is one', async (current, expected) => {
    const { app } = await makeApp({ availability: { read: () => Promise.resolve(current) } });
    const body = (await app.inject({ url: START, headers: as('user-1') })).json();
    expect(body).toEqual({ ...expected, actingAs: { memberId: 'guilherme', displayName: 'Guilherme' }, suggestions: [], photoInput: false });
    expect(contractErrors('GetAssistantStart', body)).toEqual([]);
  });
});
