import { describe, expect, it, vi } from 'vitest';
import { createProjectorHandler } from '../src/adapters/inbound/sqs/projector-handler.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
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

  describe('DIV-2961: what changes while a delivery is writing is not undone by it', () => {
    /** An invite whose projection is caught right before `write`, while `meanwhile` happens and is projected whole. */
    const caughtAt = async (write: 'putFamilyIfNewer' | 'putPreview', meanwhile: (h: Awaited<ReturnType<typeof makeHarness>>, familyId: string, inviteId: string) => Promise<void>) => {
      const h = await makeHarness();
      const { familyId } = await h.commands.familyWithMembers();
      await h.sync();
      const invite = await h.commands.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
      const real = h.views[write].bind(h.views) as (view: never) => Promise<never>;
      const spy = vi.spyOn(h.views, write).mockImplementationOnce(async (view: unknown) => {
        spy.mockRestore();
        await meanwhile(h, familyId, invite.inviteId);
        await h.sync();
        return real(view as never);
      });
      await h.sync();
      return { h, familyId };
    };
    const everyoneLeaves = async (h: Awaited<ReturnType<typeof makeHarness>>, familyId: string) => {
      await h.commands.ok(PEOPLE.marina, 'LeaveFamily', { familyId });
      await h.commands.ok(PEOPLE.guilherme, 'LeaveFamily', { familyId });
    };

    it('an invite cancelled meanwhile has no preview', async () => {
      const { h } = await caughtAt('putPreview', async (h, familyId, inviteId) => {
        await h.commands.ok(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId });
      });
      expect(h.views.previews.size).toBe(0);
    });

    it.each(['putFamilyIfNewer', 'putPreview'] as const)('a family deleted meanwhile leaves nothing behind (%s)', async (write) => {
      const { h, familyId } = await caughtAt(write, everyoneLeaves);
      expect(h.views.previews.size).toBe(0);
      expect(h.views.families.has(familyId)).toBe(false);
    });

    it('decides from consistent reads of the projection: DynamoDB may not show yet what this very delivery wrote', async () => {
      const reads: unknown[] = [];
      const table = new DynamoReadModel({ send: async (command) => void reads.push((command as { input: unknown }).input) }, 'table');
      const h = await makeHarness();
      const { familyId } = await h.commands.familyWithMembers();
      await h.sync();
      const getFamily = vi.spyOn(h.views, 'getFamily');
      const getUser = vi.spyOn(h.views, 'getUser');
      await everyoneLeaves(h, familyId);
      await h.commands.ok(PEOPLE.marina, 'DeleteUserAccount', {}, { authTime: Math.floor(h.commands.clock.current.getTime() / 1000) });
      await h.sync();
      expect(getFamily).toHaveBeenCalled();
      expect(getUser).toHaveBeenCalled();
      for (const args of getFamily.mock.calls) await table.getFamily(...args);
      for (const args of getUser.mock.calls) await table.getUser(...args);
      for (const input of reads) expect(input).toMatchObject({ ConsistentRead: true });
    });

    it('an account deleted meanwhile does not come back', async () => {
      const h = await makeHarness();
      await h.commands.familyWithMembers();
      await h.sync();
      h.views.users.delete(PEOPLE.marina.userId);
      const real = h.views.putUserIfNewer.bind(h.views);
      const spy = vi.spyOn(h.views, 'putUserIfNewer').mockImplementation(async (view) => {
        if (view.userId !== PEOPLE.marina.userId) return real(view);
        spy.mockRestore();
        await h.commands.ok(PEOPLE.marina, 'DeleteUserAccount', {}, { authTime: Math.floor(h.commands.clock.current.getTime() / 1000) });
        await h.sync();
        return real(view);
      });
      await h.sync(h.commands.repo.outbox.slice(-1));
      expect(h.views.users.has(PEOPLE.marina.userId)).toBe(false);
    });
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
