import type { InvokeCommand } from '@aws-sdk/client-lambda';
import { describe, expect, it } from 'vitest';
import { IdentityMemberAccess, type LambdaClientLike } from '../src/adapters/outbound/identity/identity-member-access.ts';

const CONNECTION = { personId: 'u-1', connectionId: 'J1', clientName: 'Claude', signedInAt: new Date('2026-12-28T15:00:00.000Z') };

const asking = (answer: unknown, FunctionError?: string) => {
  const sent: InvokeCommand['input'][] = [];
  const client: LambdaClientLike = { send: async ({ input }) => (sent.push(input), { FunctionError, Payload: Buffer.from(JSON.stringify(answer) ?? '') }) };
  return { sent, access: new IdentityMemberAccess(client, 'the-gate') };
};

describe('the access, asked to the family service', () => {
  it('says who, by which login and from when, and nothing about the call', async () => {
    const { sent, access } = asking({ state: 'granted', familyId: 'f1', timeZone: 'America/Manaus' });
    expect(await access.check(CONNECTION)).toEqual({ state: 'granted', familyId: 'f1', timeZone: 'America/Manaus' });
    expect(sent.map(({ FunctionName }) => FunctionName)).toEqual(['the-gate']);
    expect(JSON.parse(Buffer.from(sent[0]?.Payload as Uint8Array).toString())).toEqual({ userId: 'u-1', connectionId: 'J1', clientName: 'Claude', signedInAt: 1_798_470_000 });
  });

  it.each(['not_granted', 'consent_required', 'ended'] as const)('gives back %s', async (state) => {
    expect(await asking({ state }).access.check(CONNECTION)).toEqual({ state });
  });

  it.each([
    ['the function failed', { errorMessage: 'u-1 of the family f1' }, 'Unhandled'],
    ['the state is another', { state: 'sure' }, undefined],
    ['the family is missing', { state: 'granted' }, undefined],
    ['there is no answer', null, undefined],
  ])('lets nobody in when %s, and does not repeat what came', async (_why, answer, error) => {
    const refused = asking(answer, error).access.check(CONNECTION);
    await expect(refused).rejects.toThrow('did not say');
    await expect(refused).rejects.not.toThrow('u-1');
  });
});
