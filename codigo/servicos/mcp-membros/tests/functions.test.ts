import type { InvokeCommand } from '@aws-sdk/client-lambda';
import { describe, expect, it } from 'vitest';
import type { LambdaClientLike } from '../src/adapters/outbound/functions/ask-function.ts';
import { AgentControls } from '../src/adapters/outbound/functions/agent-controls.ts';
import { IdentityMemberAccess } from '../src/adapters/outbound/functions/identity-member-access.ts';
import { IdentityServiceTokens } from '../src/adapters/outbound/functions/identity-service-tokens.ts';

const CONNECTION = { personId: 'u-1', connectionId: 'J1', clientId: 'https://claude.ai/c', clientName: 'Claude', clientSite: 'claude.ai', signedInAt: new Date('2026-12-28T15:00:00.000Z') };

const asking = (answer: unknown, FunctionError?: string) => {
  const sent: InvokeCommand['input'][] = [];
  const client: LambdaClientLike = { send: async ({ input }) => (sent.push(input), { FunctionError, Payload: Buffer.from(JSON.stringify(answer) ?? '') }) };
  return { sent, access: new IdentityMemberAccess(client, 'the-gate'), tokens: new IdentityServiceTokens(client, 'the-issuer'), controls: new AgentControls(client, 'the-controls') };
};

describe('the access, asked to the family service', () => {
  it('says who, by which login and from when, and nothing about the call', async () => {
    const { sent, access } = asking({ state: 'granted', familyId: 'f1', timeZone: 'America/Manaus' });
    expect(await access.check(CONNECTION)).toEqual({ state: 'granted', familyId: 'f1', timeZone: 'America/Manaus' });
    expect(sent.map(({ FunctionName }) => FunctionName)).toEqual(['the-gate']);
    expect(JSON.parse(Buffer.from(sent[0]?.Payload as Uint8Array).toString())).toEqual({ userId: 'u-1', connectionId: 'J1', clientId: 'https://claude.ai/c', clientName: 'Claude', site: 'claude.ai', signedInAt: 1_798_470_000 });
  });

  it.each(['not_granted', 'consent_required', 'approval_required', 'ended'] as const)('gives back %s', async (state) => {
    expect(await asking({ state }).access.check(CONNECTION)).toEqual({ state });
  });

  it.each([
    ['the function failed', { errorMessage: 'u-1 of the family f1' }, 'Unhandled'],
    ['the state is another', { state: 'sure' }, undefined],
    ['the family is missing', { state: 'granted' }, undefined],
    ['there is no answer', null, undefined],
  ])('lets nobody in when %s, and does not repeat what came', async (_why, answer, error) => {
    const refused = asking(answer, error).access.check(CONNECTION);
    await expect(refused).rejects.toThrow('did not answer');
    await expect(refused).rejects.not.toThrow('u-1');
  });
});

describe('the token for the services, from the family service', () => {
  const question = ({ Payload }: InvokeCommand['input']): unknown => JSON.parse(Buffer.from(Payload as Uint8Array).toString());

  it('is asked for this login, and to write only in the service of the tool', async () => {
    const { sent, tokens } = asking({ token: 'a.b.c' });
    expect(await tokens.issue(CONNECTION, {})).toBe('a.b.c');
    expect(await tokens.issue(CONNECTION, { writes: 'nutrition' })).toBe('a.b.c');
    const login = { userId: 'u-1', connectionId: 'J1', clientId: 'https://claude.ai/c', clientName: 'Claude', site: 'claude.ai', signedInAt: 1_798_470_000 };
    expect(sent.map(question)).toEqual([login, { ...login, writes: 'nutrition' }]);
    expect(sent.map(({ FunctionName }) => FunctionName)).toEqual(['the-issuer', 'the-issuer']);
  });

  it.each([[{ errorMessage: 'u-1' }, 'Unhandled'], [{}, undefined], [null, undefined]])('fails without one', async (answer, error) => {
    await expect(asking(answer, error).tokens.issue(CONNECTION, {})).rejects.toThrow('did not answer');
  });
});

describe('what the team set, from the assistant', () => {
  it('is asked for this person in this family', async () => {
    const { sent, controls } = asking({ paused: true, levels: { log_food: 'simple' } });
    expect(await controls.read({ familyId: 'f1', personId: 'u-1' })).toEqual({ paused: true, levels: { log_food: 'simple' } });
    expect(sent.map(({ FunctionName, Payload }) => [FunctionName, JSON.parse(Buffer.from(Payload as Uint8Array).toString())])).toEqual([['the-controls', { familyId: 'f1', personId: 'u-1' }]]);
  });

  it.each([[{ paused: false }, undefined], [{ levels: {} }, undefined], [{ paused: false, levels: { x: 'maybe' } }, undefined], [null, undefined], [{ paused: false, levels: {} }, 'Unhandled']])('goes no further without a clear answer', async (answer, error) => {
    await expect(asking(answer, error).controls.read({ familyId: 'f1', personId: 'u-1' })).rejects.toThrow('did not answer');
  });
});
