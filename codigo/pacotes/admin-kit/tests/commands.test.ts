// Commands of a service through the kit: with two steps and with one, as each contract says (DEC-181, RN-BKO-MCP-004).
import AdminBlockFamily from '@mfp/contracts/family/admin/commands/AdminBlockFamily.v1.json' with { type: 'json' };
import AdminRemoveMember from '@mfp/contracts/family/admin/commands/AdminRemoveMember.v1.json' with { type: 'json' };
import AdminRevealSensitiveData from '@mfp/contracts/family/admin/commands/AdminRevealSensitiveData.v1.json' with { type: 'json' };
import AdminSubmitCatalogBatch from '@mfp/contracts/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json' with { type: 'json' };
import { ConflictError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import type { AdminCommand, TwoStepCommand } from '../src/core.ts';
import { LOCAL_MCP_CLIENT } from '../src/local/index.ts';
import { MINUTE, REASON, makeSide } from './helpers.ts';

interface Family { readonly familyId: string }

/** No contract in one step asks for a reason today, so this one is a real contract without its second step. */
const { dryRun: _dryRun, confirmationId: _confirmationId, ...oneStepProperties } = AdminRevealSensitiveData.properties;
const ONE_STEP = { ...AdminRevealSensitiveData, properties: oneStepProperties, 'x-admin': { ...AdminRevealSensitiveData['x-admin'], confirmation: 'none' } };

const makeCommands = (clientId?: string) => {
  const side = makeSide('command', undefined, clientId);
  const done: string[] = [];
  const act = (name: string): TwoStepCommand<Family, { blocked: boolean }> => ({
    preview: async ({ familyId }) => ({ effect: 'A família perde o acesso.', target: { type: 'family', id: familyId, label: 'Família Souza' } }),
    async execute({ familyId }, session, { ctx, idempotency }) {
      if (familyId === 'gone') throw new ConflictError('Já bloqueada.', 'already_blocked');
      if (familyId === 'broken') throw new Error('table down');
      expect(ctx.correlationId).toBeTruthy();
      expect(idempotency).toBeDefined();
      done.push(`${name} ${familyId} by ${session.operator.operatorId}`);
      return { result: { blocked: true }, changes: [{ field: 'blocked', before: false, after: true }], target: { type: 'family', id: familyId, label: 'Família Souza' } };
    },
  });
  const reveal: AdminCommand<Family> = { execute: async ({ familyId }) => { done.push(`reveal ${familyId}`); return { result: {} }; } };
  const subject = ({ familyId }: Family) => ({ target: { type: 'family' as const, id: familyId }, familyId });
  side.admin.command(AdminBlockFamily, act('block'), subject);
  side.admin.command(AdminRemoveMember, act('remove'), subject);
  side.admin.command(ONE_STEP, reveal, subject);
  /** Both steps, as the frontend does them. */
  const confirm = async (as: string, name: string, body: object) => {
    const preview = await side.command(as, name, { ...body, dryRun: true });
    return side.command(as, name, { ...body, confirmationId: preview.json().result.confirmationId });
  };
  return { ...side, done, confirm };
};

describe('a command with two steps', () => {
  const body = { familyId: 'fam-1', reason: REASON };

  it('says the effect first, then acts once, and records before and after with what changed', async () => {
    const api = makeCommands();
    const preview = (await api.command('bia', 'AdminBlockFamily', { ...body, dryRun: true })).json().result;
    expect(preview).toMatchObject({ effect: 'A família perde o acesso.', target: { label: 'Família Souza' }, recentPasskeyRequired: false });
    expect([api.done, api.trail.records]).toEqual([[], []]);
    const confirmed = { ...body, confirmationId: preview.confirmationId };
    const answer = (await api.command('bia', 'AdminBlockFamily', confirmed)).json();
    expect([answer.result, 'changes' in answer, 'target' in answer]).toEqual([{ blocked: true }, false, false]);
    expect((await api.command('bia', 'AdminBlockFamily', confirmed)).json().code).toBe('confirmation_mismatch');
    expect(api.done).toEqual(['block fam-1 by bia']);
    const common = { operation: 'AdminBlockFamily', target: { type: 'family', id: 'fam-1' }, familyId: 'fam-1', reason: REASON };
    expect(api.trail.records).toMatchObject([
      { ...common, result: 'requested' },
      { ...common, target: { ...common.target, label: 'Família Souza' }, result: 'done', changes: [{ field: 'blocked', before: false, after: true }] },
      { ...common, result: 'refused', code: 'confirmation_mismatch' },
    ]);
  });

  it('asks for the reason and for the confirmation', async () => {
    const api = makeCommands();
    expect((await api.command('bia', 'AdminBlockFamily', { familyId: 'fam-1', dryRun: true })).json().code).toBe('reason_required');
    expect((await api.command('bia', 'AdminBlockFamily', body)).json().code).toBe('confirmation_required');
    expect(api.done).toEqual([]);
  });

  it('asks for a recent sign-in where the contract does, keeps the confirmation for it and records that it had one', async () => {
    const api = makeCommands();
    const remove = { ...body, memberId: 'm-1' };
    expect((await api.confirm('rafa', 'AdminRemoveMember', remove)).statusCode).toBe(200);
    expect(api.trail.records.at(-1)).toMatchObject({ result: 'done', recentPasskey: true });
    api.clock.advance(5 * MINUTE);
    expect((await api.confirm('rafa', 'AdminRemoveMember', remove)).json().code).toBe('reauth_required');
    expect((await api.confirm('rafa', 'AdminBlockFamily', body)).statusCode).toBe(200);
  });

  it.each([['[pwd otp mfa]', 'reauth_required'], ['', 'reauth_required'], ['[hwk]', undefined]])(
    'counts only a passkey as recent, not the password with the code (RN-BKO-ACESSO-005): %s',
    async (amr, code) => {
      const api = makeCommands();
      api.login.amr = amr;
      const answer = await api.confirm('rafa', 'AdminRemoveMember', { ...body, memberId: 'm-1' });
      expect(answer.json().code).toBe(code);
      expect(api.done).toHaveLength(code ? 0 : 1);
      expect((await api.confirm('rafa', 'AdminBlockFamily', body)).statusCode).toBe(200);
    },
  );

  it('[RF-BKO-MCP-004] C03 in the MCP needs the approval of that action, and never takes the sign-in for it (DEC-1460)', async () => {
    const api = makeCommands(LOCAL_MCP_CLIENT);
    const remove = { ...body, memberId: 'm-1' };
    const preview = async () => (await api.command('rafa', 'AdminRemoveMember', { ...remove, dryRun: true })).json().result;
    const [first, other] = [await preview(), await preview()];
    expect(first.recentPasskeyRequired).toBe(true);
    const confirm = (confirmationId: string, over = {}) => api.command('rafa', 'AdminRemoveMember', { ...remove, ...over, confirmationId });

    expect((await confirm(first.confirmationId)).json().code).toBe('reauth_required');
    expect(api.trail.records.at(-1)).toMatchObject({ result: 'refused', channel: 'mcp', code: 'reauth_required' });
    const { approval } = (await api.confirmations.find(first.confirmationId, 'rafa', api.clock.now())) ?? {};
    expect(approval).toEqual({
      clientId: LOCAL_MCP_CLIENT, operation: 'AdminRemoveMember', effect: 'A família perde o acesso.', target: { type: 'family', id: 'fam-1', label: 'Família Souza' },
      reason: REASON, requestedAt: api.clock.now(), approved: false,
    });

    expect(await api.confirmations.approve(first.confirmationId, 'rafa', api.clock.now())).toBe(true);
    // Neither another action nor other parameters go with it.
    expect((await confirm(other.confirmationId)).json().code).toBe('reauth_required');
    expect((await confirm(first.confirmationId, { memberId: 'm-2' })).json().code).toBe('confirmation_mismatch');
    expect(api.done).toEqual([]);
    expect((await confirm(first.confirmationId)).statusCode).toBe(200);
    expect(api.trail.records.slice(-2)).toMatchObject([{ result: 'requested', recentPasskey: true }, { result: 'done', recentPasskey: true }]);
    expect((await confirm(first.confirmationId)).json().code).toBe('confirmation_mismatch');
    expect(api.done).toHaveLength(1);
  });

  it('in the MCP keeps no approval of what does not need the passkey', async () => {
    const api = makeCommands(LOCAL_MCP_CLIENT);
    const { confirmationId } = (await api.command('rafa', 'AdminBlockFamily', { ...body, dryRun: true })).json().result;
    expect(await api.confirmations.find(confirmationId, 'rafa', api.clock.now())).not.toHaveProperty('approval');
    expect(await api.confirmations.approve(confirmationId, 'rafa', api.clock.now())).toBe(false);
    expect((await api.command('rafa', 'AdminBlockFamily', { ...body, confirmationId })).statusCode).toBe(200);
  });

  it('expires the approval with the confirmation', async () => {
    const api = makeCommands(LOCAL_MCP_CLIENT);
    const remove = { ...body, memberId: 'm-1' };
    const { confirmationId } = (await api.command('rafa', 'AdminRemoveMember', { ...remove, dryRun: true })).json().result;
    await api.confirmations.approve(confirmationId, 'rafa', api.clock.now());
    api.clock.advance(5 * MINUTE);
    expect((await api.command('rafa', 'AdminRemoveMember', { ...remove, confirmationId })).json().code).toBe('confirmation_mismatch');
    expect(api.done).toEqual([]);
  });

  it('records a refusal of the service and a failure', async () => {
    const api = makeCommands();
    expect((await api.confirm('bia', 'AdminBlockFamily', { ...body, familyId: 'gone' })).json().code).toBe('already_blocked');
    expect((await api.confirm('bia', 'AdminBlockFamily', { ...body, familyId: 'broken' })).statusCode).toBe(500);
    expect(api.trail.records.map((r) => [r.result, r.code])).toEqual([
      ['requested', undefined], ['refused', 'already_blocked'],
      ['requested', undefined], ['failed', 'internal-error'],
    ]);
  });

  it('is refused at the start when the service forgets the preview', () => {
    expect(() => makeSide('command').admin.command(AdminBlockFamily, { execute: async () => ({ result: {} }) })).toThrow('has no preview');
  });
});

describe('a command with one step', () => {
  it('acts at once, still with the reason and the trail, and has no preview to ask for', async () => {
    const api = makeCommands();
    const body = { familyId: 'fam-1', memberId: 'm-1' };
    expect((await api.command('bia', 'AdminRevealSensitiveData', body)).json().code).toBe('reason_required');
    expect((await api.command('bia', 'AdminRevealSensitiveData', { ...body, reason: REASON, dryRun: true })).json().code).toBe('validation-failed');
    expect((await api.command('bia', 'AdminRevealSensitiveData', { ...body, reason: REASON })).statusCode).toBe(200);
    expect(api.done).toEqual(['reveal fam-1']);
    expect(api.trail.records.slice(-2).map((r) => r.result)).toEqual(['requested', 'done']);
  });

  it('refuses a body that breaks a choice between fields of the contract', async () => {
    const side = makeSide('command');
    const seen: unknown[] = [];
    const body = { reason: REASON };
    side.admin.command(AdminSubmitCatalogBatch, { execute: async (given: object) => { seen.push(given); return { result: {} }; } });
    const answer = await side.command('caio', 'AdminSubmitCatalogBatch', body);
    expect([answer.statusCode, answer.json().code]).toEqual([400, 'validation-failed']);
    expect((await side.command('caio', 'AdminSubmitCatalogBatch', { ...body, uploadId: 'upload-1' })).statusCode).toBe(200);
    expect(seen).toHaveLength(1);
  });
});
