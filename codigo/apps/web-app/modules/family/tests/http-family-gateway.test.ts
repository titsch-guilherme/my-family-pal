import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFetchHttpClient } from '@mfp/web-networking';
import { createFamilyUseCases } from '../src/application/family-use-cases.ts';
import { createHttpFamilyGateway } from '../src/adapters/outbound/http-family-gateway.ts';

const VALID = { state: 'valid', type: 'join', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Rui' };

const gatewayAnswering = (answers: readonly object[]) => {
  const left = [...answers];
  const request = vi.fn(async () => ({ status: 200, headers: new Headers(), data: left.length > 1 ? left.shift() : left[0], correlationId: 'c' }));
  return { request, gateway: createHttpFamilyGateway({ request } as never) };
};

describe('HTTP adapter: invite preview read before the projection catches up', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RF-IDF-CONVITE-009] C01 an invite opened right after it was created is read again and comes back valid', async () => {
    const { request, gateway } = gatewayAnswering([{ state: 'unavailable' }, VALID]);
    const result = gateway.getInvitePreview('token');
    await vi.runAllTimersAsync();
    expect(await result).toEqual(VALID);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('[RF-IDF-CONVITE-011] C01 an invite that stays unavailable is answered as unavailable within 2 seconds', async () => {
    const { request, gateway } = gatewayAnswering([{ state: 'unavailable' }]);
    const result = gateway.getInvitePreview('token');
    await vi.advanceTimersByTimeAsync(2000);
    expect(await result).toEqual({ state: 'unavailable' });
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('[RF-IDF-CONVITE-011] C01 a token outside the contract format is unavailable without calling the API (DIV-183)', async () => {
    const { request, gateway } = gatewayAnswering([VALID]);
    const { invitePreview } = createFamilyUseCases(gateway).queries;
    for (const bad of ['', 'nao-existe-e2e-01', 'a'.repeat(21), 'a'.repeat(129), 'com espaço 000000000000000']) expect(await invitePreview(bad)).toEqual({ state: 'unavailable' });
    expect(request).not.toHaveBeenCalled();
    expect(await invitePreview('a'.repeat(22))).toEqual(VALID);
  });

  it('[RF-IDF-CONVITE-009] C01 the invite opens while the session of who is signed in cannot be renewed: the route is public (DIV-2786)', async () => {
    const fetched = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(VALID), { headers: { 'content-type': 'application/json' } }));
    const session = { getAccessToken: vi.fn(() => Promise.reject(new Error('not renewed'))) };
    const gateway = createHttpFamilyGateway(createFetchHttpClient({ baseUrl: '', session, fetch: fetched }));
    expect(await gateway.getInvitePreview('token')).toEqual(VALID);
    expect(new Headers(fetched.mock.calls[0]![1]!.headers).has('authorization')).toBe(false);
    // What is of the account does not go without it.
    await expect(gateway.getFamily('f-1')).rejects.toMatchObject({ kind: 'network' });
    expect(fetched).toHaveBeenCalledTimes(1);
  });

  it('a valid invite is read only once', async () => {
    const { request, gateway } = gatewayAnswering([VALID]);
    expect(await gateway.getInvitePreview('token')).toEqual(VALID);
    expect(request).toHaveBeenCalledTimes(1);
  });
});

describe('HTTP adapter: reads after a command wait for the version it wrote (ADR-0078)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const behind = { status: 409, problem: { type: 'https://my-family-pal.com/errors/projection-behind', title: 'Conflict', status: 409, code: 'projection-behind' } };

  /** A client that answers each request with the next of `answers` (an `{ error }` is thrown as the HTTP error). */
  const client = (answers: ReadonlyArray<{ data?: object; error?: typeof behind }>) => {
    const left = [...answers];
    const request = vi.fn(async (_req: { path: string; query?: Record<string, string> }) => {
      const next = left.shift() ?? { data: {} };
      if (next.error) {
        const { HttpError } = await import('@mfp/web-networking');
        throw new HttpError({ kind: 'http', correlationId: 'c', ...next.error });
      }
      return { status: 200, headers: new Headers(), data: next.data, correlationId: 'c' };
    });
    return { request, gateway: createHttpFamilyGateway({ request } as never) };
  };

  it('[RF-APP-DADOS-006] the family is read with the version the rename wrote, again while behind, and the command counts as versioned', async () => {
    const { request, gateway } = client([
      { data: { commandId: 'c1', status: 'completed', versions: [{ aggregateId: 'F1', version: 7 }] } },
      { error: behind },
      { data: { familyId: 'F1', name: 'Casa Silva', adminMemberIds: [], activeMemberCount: 1 } },
      { data: { familyId: 'F1', name: 'Casa Silva', adminMemberIds: [], activeMemberCount: 1 } },
    ]);
    await gateway.renameFamily('F1', 'Casa Silva');
    expect(gateway.versionedCommands?.()).toBe(1);
    const read = gateway.getFamily('F1');
    await vi.advanceTimersByTimeAsync(1000);
    expect(await read).toMatchObject({ name: 'Casa Silva' });
    expect(request.mock.calls.slice(1, 3).map(([req]) => req.query?.['minVersion'])).toEqual(['7', '7']);
    // Once read, the version is forgotten: the next read goes as before.
    await gateway.getFamily('F1');
    expect(request.mock.calls[3]?.[0].query?.['minVersion']).toBeUndefined();
  });

  it('[RF-APP-DADOS-006] the context of a new account waits for its version instead of taking a 404 as "not registered"', async () => {
    const { request, gateway } = client([
      { data: { commandId: 'c1', status: 'completed', aggregateId: 'U1', versions: [{ aggregateId: 'U1', version: 1 }] } },
      { error: behind },
      { data: { userId: 'U1', displayName: 'Ana', family: null, guardianOf: [], termsAcceptedVersion: 't', termsAcceptedAt: null, currentTermsVersion: 't' } },
    ]);
    await gateway.registerUserAccount('t');
    const read = gateway.getMyContext();
    await vi.advanceTimersByTimeAsync(1000);
    expect(await read).toMatchObject({ userId: 'U1' });
    expect(request.mock.calls.slice(1).map(([req]) => req.query?.['minVersion'])).toEqual(['1', '1']);
  });

  it('[RF-APP-DADOS-006] a service without versions is read as before', async () => {
    const { request, gateway } = client([{ data: { commandId: 'c1', status: 'completed' } }, { data: { items: [] } }]);
    await gateway.removeMember('F1', 'M2');
    expect(gateway.versionedCommands?.()).toBe(0);
    await gateway.listPendingInvites('F1');
    expect(request.mock.calls[1]?.[0].query?.['minVersion']).toBeUndefined();
  });

  it('[RF-APP-DADOS-006] after accepting an invite, the context of an account registered elsewhere waits for its version instead of a 404', async () => {
    const { request, gateway } = client([
      { data: { commandId: 'c1', status: 'completed', result: { familyId: 'F1', memberId: 'M2' }, versions: [{ aggregateId: 'F1', version: 4 }, { aggregateId: 'U2', version: 2 }] } },
      { error: behind },
      { data: { userId: 'U2', displayName: 'Bruno', family: { familyId: 'F1' }, guardianOf: [], termsAcceptedVersion: 't', termsAcceptedAt: null, currentTermsVersion: 't' } },
    ]);
    expect(await gateway.acceptInvite('token')).toEqual({ familyId: 'F1', memberId: 'M2' });
    const read = gateway.getMyContext();
    await vi.advanceTimersByTimeAsync(1000);
    expect(await read).toMatchObject({ userId: 'U2' });
    expect(request.mock.calls.slice(1).map(([req]) => req.query?.['minVersion'])).toEqual(['2', '2']);
  });
});
