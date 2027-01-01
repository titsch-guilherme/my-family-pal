import { createFamilyErasure, isOfMember, type StoredItem } from '@mfp/service-kit/data-erasure';
import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

/** Table of a service with a record of each member, as the erasure reads and deletes it. */
const tableOf = (familyId: string, members: ReadonlyArray<string>, current: ReadonlyArray<string>) => {
  const directory = { PK: `FAMILY#${familyId}`, SK: 'DIRECTORY', members: current.map((memberId) => ({ memberId, status: 'active' })) };
  const items = new Map<string, StoredItem>(members.map((id) => [`PROFILE#${id}`, { PK: `FAMILY#${familyId}`, SK: `PROFILE#${id}`, memberId: id }]));
  const send = async (command: unknown): Promise<unknown> => {
    const { input } = command as { input: any };
    if (input.ExpressionAttributeValues?.[':sk'] === 'DIRECTORY') return { Items: [directory] };
    if ('KeyConditionExpression' in input) return { Items: input.ExpressionAttributeValues[':pk'] === `FAMILY#${familyId}` ? [...items.values()] : [] };
    for (const { DeleteRequest: { Key } } of Object.values(input.RequestItems).flat() as any[]) items.delete(Key.SK);
    return {};
  };
  return { items, client: { send } };
};

describe('[RNF-PRIV-006] the events that erase the data of a member (DEC-2741)', () => {
  it('every event of the family delivered again, twice and in any order, erases only who is not in it, also when they came back', async () => {
    const h = await makeHarness();
    const { familyId, guilhermeId, marinaId, liaId } = await h.familyWithMembers();
    const join = async () => {
      const invite = await h.ok<{ url: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Marina' });
      await h.ok(PEOPLE.marina, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
      return invite.memberId;
    };
    await h.ok(PEOPLE.marina, 'LeaveFamily', { familyId });
    const second = await join();
    await h.ok(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: second });
    const third = await join();
    await h.ok(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: liaId });
    const { memberId: liaAgain } = await h.ok<{ memberId: string }>(PEOPLE.guilherme, 'AddDependent', { familyId, displayName: 'Lia' });

    const everyone = [guilhermeId, marinaId, second, third, liaId, liaAgain];
    expect(new Set(everyone).size).toBe(6); // whoever comes back is another member
    const current = h.family(familyId)!.members.map((m) => m.memberId).sort();
    expect(current).toEqual([guilhermeId, third, liaAgain].sort());

    const { items, client } = tableOf(familyId, everyone, current);
    const erase = createFamilyErasure(client, { tables: ['t'], directoryTable: 't', withoutMember: (item, memberId) => (isOfMember(item, memberId) ? undefined : item) });
    const outcomes = [];
    for (const event of [...h.repo.outbox, ...h.repo.outbox.toReversed()]) outcomes.push(await erase(event));
    expect(outcomes.filter((outcome) => outcome === 'erased')).toHaveLength(6); // three who went, twice
    expect([...items.values()].map((item) => item['memberId']).sort()).toEqual(current);
  });
});
