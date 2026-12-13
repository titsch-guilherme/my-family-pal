import { describe, expect, it } from 'vitest';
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
