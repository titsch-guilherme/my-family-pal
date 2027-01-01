import { describe, expect, it } from 'vitest';
import { applyFamilyEvent, hasLeft, type FamilyMember, type FamilyMembers } from '../src/family-members.ts';

type Family = FamilyMembers<FamilyMember>;
type Event = readonly [name: string, data: Record<string, unknown>, at: string];

const EMPTY: Family = { familyId: 'F1', members: [] };
const at = (day: number): string => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;
const after = (events: ReadonlyArray<Event>, family: Family = EMPTY): Family =>
  events.reduce((directory, event) => {
    const next = applyFamilyEvent(directory, ...event);
    return next === 'unchanged' ? directory : next;
  }, family);
const memberOf = (events: ReadonlyArray<Event>, family?: Family) => after(events, family).members[0];
const orders = <T>(items: ReadonlyArray<T>): T[][] => (items.length < 2 ? [[...items]] : items.flatMap((item, i) => orders([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])));

const leo = { memberId: 'leo' };
const joined: Event = ['MemberJoined', { ...leo, kind: 'dependent' }, at(1)];
const linked: Event = ['AccountLinkedToMember', { ...leo, userId: 'U-LEO' }, at(2)];
const unlinked: Event = ['AccountUnlinkedFromMember', leo, at(3)];

describe('members of a family from the identity events (RN-IDF-MEMBRO-012, DIV-1261)', () => {
  it.each([
    ['an account that was taken back', [joined, linked, unlinked], { kind: 'dependent', userId: null, status: 'active' }],
    ['a dependent who grew up and runs the family', [joined, linked, ['DependentConvertedToAdult', { ...leo, userId: 'U-LEO' }, at(4)], ['MemberRoleChanged', { ...leo, role: 'admin' }, at(5)]], { kind: 'adult', role: 'admin', userId: 'U-LEO', status: 'active' }],
    ['a blocked account', [joined, linked, ['UserBlocked', { ...leo, userId: 'U-LEO' }, at(4)]], { userId: 'U-LEO', access: { blocked: true, updatedAt: at(4) } }],
    ['a dependent with a blocked account who grew up', [joined, linked, ['UserBlocked', { ...leo, userId: 'U-LEO' }, at(3)], ['DependentConvertedToAdult', { ...leo, userId: 'U-LEO' }, at(4)]], { kind: 'adult', role: 'member', userId: 'U-LEO', access: { blocked: true, updatedAt: at(3) } }],
    ['a block taken back after growing up', [joined, linked, ['UserBlocked', { ...leo, userId: 'U-LEO' }, at(3)], ['DependentConvertedToAdult', { ...leo, userId: 'U-LEO' }, at(4)], ['UserUnblocked', { ...leo, userId: 'U-LEO' }, at(5)]], { kind: 'adult', userId: 'U-LEO', access: { blocked: false, updatedAt: at(5) } }],
    ['the same account linked again after a block', [joined, linked, ['UserBlocked', { ...leo, userId: 'U-LEO' }, at(3)], ['AccountUnlinkedFromMember', leo, at(4)], ['AccountLinkedToMember', { ...leo, userId: 'U-LEO' }, at(5)]], { userId: 'U-LEO', access: undefined }],
    ['another account after a blocked one', [joined, linked, ['UserBlocked', { ...leo, userId: 'U-LEO' }, at(3)], ['AccountUnlinkedFromMember', leo, at(4)], ['AccountLinkedToMember', { ...leo, userId: 'U-NEW' }, at(5)]], { userId: 'U-NEW', access: undefined }],
    ['somebody who left', [joined, linked, unlinked, ['AccountLinkedToMember', { ...leo, userId: 'U-LEO' }, at(4)], ['MemberRemoved', { ...leo, kind: 'dependent' }, at(5)]], { userId: null, status: 'removed' }],
  ] as ReadonlyArray<readonly [string, ReadonlyArray<Event>, object]>)('%s: every order of delivery, also with all of it twice, ends the same way', (_what, events, expected) => {
    const inOrder = memberOf(events);
    expect({ access: undefined, ...inOrder }).toMatchObject(expected);
    for (const order of orders(events)) {
      expect(memberOf(order)).toEqual(inOrder);
      expect(memberOf([...order, ...order])).toEqual(inOrder);
    }
  });

  it('nobody is in the family before they join, whatever came first', () => {
    for (const event of [linked, unlinked, ['UserBlocked', { ...leo, userId: 'U-LEO' }, at(3)], ['MemberRoleChanged', { ...leo, role: 'admin' }, at(3)]] as Event[]) expect(memberOf([event])?.status).toBe('removed');
  });

  it('tells who left from who is still to join', () => {
    const left: Event = ['MemberLeft', { ...leo, kind: 'dependent' }, at(4)];
    const isGone = (events: ReadonlyArray<Event>, family?: Family) => hasLeft(memberOf(events, family) as FamilyMember);
    expect([[linked], [joined], [left], [left, linked], [joined, left]].map((events) => isGone(events as Event[]))).toEqual([false, false, true, true, true]);
    // Written before the parts had their own times.
    expect(hasLeft({ status: 'removed' })).toBe(true);
  });

  it('a member written before the parts had their own times takes an event again as no change', () => {
    const stored: Family = { familyId: 'F1', members: [{ memberId: 'leo', kind: 'dependent', role: null, userId: 'U-LEO', status: 'active', updatedAt: at(2) }] };
    expect(applyFamilyEvent(stored, ...joined)).toBe('unchanged');
    expect(applyFamilyEvent(stored, ...linked)).toEqual(stored);
    expect(memberOf([unlinked], stored)).toMatchObject({ userId: null, status: 'active' });
  });

  it('leaves alone what says nothing about the members', () => {
    expect(applyFamilyEvent(EMPTY, 'FamilyRenamed', {}, at(1))).toBe('unchanged');
    expect(applyFamilyEvent(EMPTY, 'MemberProfileUpdated', leo, at(1))).toBe('unchanged');
  });
});
