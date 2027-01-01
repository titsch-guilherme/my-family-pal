import { applyFamilyEvent, mainSk, occurrenceKey, type AnyDoc, type FamilyDirectory, type TaskSeries } from '@mfp/servico-tarefas-e-calendario-shared';
import { itemOf } from '@mfp/servico-tarefas-e-calendario-shared/dynamodb';
import type { StoredItem } from '@mfp/service-kit/data-erasure';
import { leaveShared, withoutMember } from '../src/application/member-erasure.ts';
import { FAMILY, members, setup } from './helpers.ts';

/** The family and the erasure of a member as the Lambda does it: the commits first, and then item by item. */
export const family = async () => {
  const t = await setup();
  let ids = 0;
  const leave = leaveShared({ repo: t.repo, directory: t.members, clock: { now: t.now }, ids: { next: () => `N${String((ids += 1)).padStart(25, '0')}` } });
  const gone = async (memberId: string) => {
    const before = (await t.members.get(FAMILY)) as FamilyDirectory;
    t.members.families.set(FAMILY, applyFamilyEvent(before, 'MemberRemoved', { memberId }, t.now().toISOString()) as FamilyDirectory);
  };
  const erase = async (memberId: string) => {
    await leave(FAMILY, memberId);
    for (const [key, doc] of t.repo.docs) {
      const item = itemOf(doc, mainSk(doc.kind, doc.id)) as unknown as StoredItem;
      const left = withoutMember(item, memberId);
      if (!left) t.repo.docs.delete(key);
      else if (left !== item) {
        const { PK: _pk, SK: _sk, entity: _entity, ...next } = left;
        t.repo.docs.set(key, next as unknown as AnyDoc);
      }
    }
  };
  const doc = <D extends AnyDoc>(kind: D['kind'], id: string) => t.repo.docs.get(`${FAMILY}|${kind}|${id}`) as D | undefined;
  const key = (seriesId: string, date: string | null, memberId: string | null) => occurrenceKey({ seriesId, date, memberId, dayPart: null });
  return { ...t, erase, leave: async (memberId: string) => (await gone(memberId), erase(memberId)), gone, task: (id: string) => doc<TaskSeries>('TASK', id) as TaskSeries, doc, key };
};

export const chore = (title: string, more: object = {}) => ({ title, assignment: members('theo'), ...more });
