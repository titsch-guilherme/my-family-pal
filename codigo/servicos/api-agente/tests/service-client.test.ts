import { describe, expect, it } from 'vitest';
import { HttpMemberContextReader } from '../src/adapters/outbound/tools/http-member-context-reader.ts';
import { ServiceClient } from '../src/adapters/outbound/tools/service-client.ts';
import type { Caller } from '../src/ports/caller.ts';

const caller: Caller = { userId: 'user-1', downstreamToken: () => 'the-token', timeZone: 'America/Sao_Paulo', platform: 'web' as const, correlationId: 'corr-1', traceparent: 'tp' };

/** Answers in order; `undefined` is a network failure. The preferences are asked at the same time, and have their own answer. */
const services = (...answers: Array<[number, unknown?] | undefined>) => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const preferences: { answer: readonly [status: number, body?: unknown] } = { answer: [200] };
  const client = new ServiceClient('https://api.example.com/ignored', (url, init) => {
    if (url.endsWith('/GetMyPreferences')) return Promise.resolve(Response.json(preferences.answer[1] ?? {}, { status: preferences.answer[0] }));
    calls.push({ url, init });
    const answer = answers[calls.length - 1];
    return answer ? Promise.resolve(Response.json(answer[1] ?? {}, { status: answer[0] })) : Promise.reject(new TypeError('network'));
  });
  return { calls, preferences, members: new HttpMemberContextReader(client) };
};

const context = (family: object | null) => ({ userId: 'user-1', displayName: 'Lia', family, guardianOf: [] });
const family = { familyId: 'fam-1', name: 'F', memberId: 'lia', kind: 'adult', role: 'member' };

describe('calls to the services (ADR-0017)', () => {
  it("go to the published contract with the user's own token, and never follow a redirect", async () => {
    const { calls, members } = services([200, context(family)]);
    expect(await members.read(caller)).toEqual({ familyId: 'fam-1', familyName: 'F', memberId: 'lia', displayName: 'Lia', role: 'member' });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe('https://api.example.com/api/family/v1/queries/GetMyContext');
    expect(calls[0]?.init).toMatchObject({
      redirect: 'error',
      headers: { authorization: 'Bearer the-token', 'x-correlation-id': 'corr-1', traceparent: 'tp' },
    });
  });

  it('a dependent is a dependent whatever the role says', async () => {
    const { members } = services([200, context({ ...family, kind: 'dependent', role: null })]);
    expect((await members.read(caller))?.role).toBe('dependent');
  });

  it('has the units of the account, and never guesses them', async () => {
    const units = { bodyWeight: 'lb', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'metric' };
    const chosen = services([200, context(family)], [200, context(family)], [200, context(null)]);
    chosen.preferences.answer = [200, { units: { value: units, updatedAt: '2026-12-08T12:00:00.000Z' } }];
    expect((await chosen.members.read(caller))?.units).toEqual(units);
    // Out of the air, a number without a unit could be recorded wrong. It does not matter to who is in no family.
    chosen.preferences.answer = [500];
    await expect(chosen.members.read(caller)).rejects.toMatchObject({ status: 503 });
    expect(await chosen.members.read(caller)).toBeUndefined();

    const back = services([200, context(family)]);
    back.preferences.answer = [200, { units: { value: null, updatedAt: '2026-12-08T12:00:00.000Z' } }];
    expect(await back.members.read(caller)).not.toHaveProperty('units');
  });

  it('no family and no account yet are both "no family"', async () => {
    expect(await services([200, context(null)]).members.read(caller)).toBeUndefined();
    expect(await services([404]).members.read(caller)).toBeUndefined();
  });

  it('repeats once on a temporary error, and then gives up with 503', async () => {
    const recovered = services(undefined, [200, context(family)]);
    expect((await recovered.members.read(caller))?.memberId).toBe('lia');
    const down = services([500], [503], [200, context(family)]);
    await expect(down.members.read(caller)).rejects.toMatchObject({ status: 503, code: 'service-unavailable' });
    expect(down.calls).toHaveLength(2);
  });

  it('a conflict of the repetition says nothing about the first one, which may have been made', async () => {
    const sent = (...statuses: number[]) => new ServiceClient('https://api.example.com', () => Promise.resolve(new Response(null, { status: statuses.shift() as number }))).send(caller, 'health', 'CreateWorkout', { body: {}, idempotencyKey: 'key', conversationId: 'c' });
    expect(await sent(504, 409)).toEqual({ state: 'failed' });
    expect(await sent(409)).toEqual({ state: 'refused', status: 409 });
  });

  it('treats a cut body like any temporary error', async () => {
    const answers = [new Response('{"userId":'), Response.json(context(family)), new Response('{'), new Response('{')];
    const members = new HttpMemberContextReader(new ServiceClient('https://api.example.com', (url) => Promise.resolve(url.endsWith('/GetMyPreferences') ? Response.json({}) : (answers.shift() as Response))));
    expect((await members.read(caller))?.memberId).toBe('lia');
    await expect(members.read(caller)).rejects.toMatchObject({ status: 503, code: 'service-unavailable' });
  });

  it.each([401, 403])('does not repeat a %i', async (status) => {
    const { calls, members } = services([status]);
    await expect(members.read(caller)).rejects.toMatchObject({ status });
    expect(calls).toHaveLength(1);
  });
});
