import { describe, expect, it, vi } from 'vitest';
import { createProjectorHandler } from '../src/adapters/inbound/sqs/projector-handler.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('projector (idempotent, reads the state announced by the event)', () => {
  it('redelivery and swapped order converge to the same state', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    await h.sync();
    const before = structuredClone(h.views.families.get(familyId));
    const events = [...h.commands.repo.outbox].reverse();
    await h.sync(events);
    expect(h.views.families.get(familyId)).toEqual(before);
    expect(await h.container.project({ ...events[0]!, type: 'mfp.nutrition.Other.v1' })).toBe('ignored');
  });

  it('DIV-2960: a projection that stopped between the family and the invite previews finishes them on redelivery', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    await h.sync();
    const invite = await h.commands.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    const inviteToken = h.commands.tokenOf(invite.url);
    const created = h.commands.repo.outbox.slice(-1);

    const putPreview = vi.spyOn(h.views, 'putPreview').mockRejectedValueOnce(new Error('throttled'));
    await expect(h.sync(created)).rejects.toThrow('throttled');
    putPreview.mockRestore();
    expect(await h.read(null, 'GetInvitePreview', { inviteToken })).toEqual({ state: 'unavailable' });

    await h.sync(created);
    expect(await h.read(null, 'GetInvitePreview', { inviteToken })).toMatchObject({ state: 'valid', invitedName: 'Pedro' });

    await h.commands.ok(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId: invite.inviteId });
    const revoked = h.commands.repo.outbox.slice(-1);
    const deletePreview = vi.spyOn(h.views, 'deletePreview').mockRejectedValueOnce(new Error('throttled'));
    await expect(h.sync(revoked)).rejects.toThrow('throttled');
    deletePreview.mockRestore();
    await h.sync(revoked);
    expect(await h.read(null, 'GetInvitePreview', { inviteToken })).toEqual({ state: 'unavailable' });
  });

  it('DIV-2960: a family older than the projected one leaves the invite previews alone', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    const invite = await h.commands.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.sync();
    const stale = structuredClone(h.source.families.get(familyId)!);
    const event = h.commands.repo.outbox.at(-1)!;
    await h.commands.ok(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId: invite.inviteId });
    await h.sync();
    h.source.families.set(familyId, stale);
    await h.container.project(event);
    expect(h.views.previews.size).toBe(0);
  });

  it('a deleted family leaves the projection, including the invite previews and the account links', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    const invite = await h.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.sync();
    expect(h.views.previews.size).toBe(1);
    await h.commands.ok(PEOPLE.marina, 'LeaveFamily', { familyId });
    await h.commands.ok(PEOPLE.guilherme, 'LeaveFamily', { familyId });
    await h.sync();
    expect(h.views.families.has(familyId)).toBe(false);
    expect(h.views.previews.size).toBe(0);
    expect(h.views.users.get(PEOPLE.guilherme.userId)?.familyId).toBeUndefined();
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: h.commands.tokenOf(invite.url) })).toEqual({ state: 'unavailable' });
  });

  it('a deleted account leaves the projection', async () => {
    const h = await makeHarness();
    await h.commands.familyWithMembers();
    await h.commands.ok(PEOPLE.marina, 'DeleteUserAccount', {}, { authTime: Math.floor(h.commands.clock.current.getTime() / 1000) });
    await h.sync();
    expect(h.views.users.has(PEOPLE.marina.userId)).toBe(false);
  });

  it('SQS adapter: reads the CloudEvent from `detail` and reports only the failed messages', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.outsider);
    h.source.users.set(PEOPLE.outsider.userId, h.commands.repo.users.get(PEOPLE.outsider.userId) as never);
    const handler = createProjectorHandler(h.container.project);
    const event = h.commands.repo.outbox[0];
    const result = await handler({
      Records: [
        { messageId: 'ok', body: JSON.stringify({ 'detail-type': event?.type, detail: event }) },
        { messageId: 'junk', body: 'not json' },
      ],
    });
    expect(result.batchItemFailures).toEqual([{ itemIdentifier: 'junk' }]);
    expect(h.views.users.has(PEOPLE.outsider.userId)).toBe(true);
  });
});
