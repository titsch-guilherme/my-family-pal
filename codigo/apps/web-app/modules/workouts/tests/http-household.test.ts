// The family behind the "De quem são" picker of Saúde. It used to be kept for the life of the tab: whoever joined after the
// first read did not show until a reload (E2E journey 00 of the web against dev, 2026-12-17).
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';

const guilherme = { memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' };
const theo = { memberId: 'm-2', displayName: 'Theo', kind: 'dependent', status: 'active' };

function family() {
  const state = { members: [guilherme], failure: null as Error | null, calls: 0 };
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      state.calls++;
      if (state.failure) throw state.failure;
      const data = request.path.endsWith('GetMyContext') ? { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } } : { items: state.members, nextToken: null };
      return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
    },
  };
  return { state, household: createHttpHousehold(http) };
}
const names = async (h: ReturnType<typeof createHttpHousehold>) => (await h.getHousehold()).members.map((m) => m.displayName);

describe('HTTP household', () => {
  it('shows who joined the family after the first read', async () => {
    const { state, household } = family();
    expect(await names(household)).toEqual(['Guilherme']);
    state.members = [guilherme, theo];
    expect(await names(household)).toEqual(['Guilherme', 'Theo']);
  });

  it('keeps the last family while the service cannot answer, and not when it refuses', async () => {
    const { state, household } = family();
    expect((await household.getHousehold()).stale).toBeUndefined();
    const failure = (init: { kind: 'network' } | { kind: 'http'; status: number }) => (state.failure = new HttpError({ ...init, correlationId: 'c' }));
    failure({ kind: 'network' });
    expect(await names(household)).toEqual(['Guilherme']);
    // Marked, so that a screen asked for someone it does not have waits for a new read (DIV-2144).
    expect((await household.getHousehold()).stale).toBe(true);
    for (const status of [429, 500, 503]) {
      failure({ kind: 'http', status });
      expect(await names(household)).toEqual(['Guilherme']);
    }
    for (const status of [401, 403]) await expect((failure({ kind: 'http', status }), household.getHousehold())).rejects.toBe(state.failure);
  });

  it('reads the family id once', async () => {
    const { state, household } = family();
    await household.familyId();
    const calls = state.calls;
    expect(await household.familyId()).toBe('f-1');
    expect(state.calls).toBe(calls);
  });
});
