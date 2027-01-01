import { applyFamilyEvent as applyToMembers } from '@mfp/service-kit/family-members';
import type { DirectoryMember, FamilyDirectory } from './model.ts';

/**
 * Members of the family from the identity events (`mfp.family.*`), whatever the order they arrive in. Same rules as the
 * projections of the other services, plus the date a member left, which the rotation needs.
 */
export const applyFamilyEvent = (directory: FamilyDirectory, name: string, data: Readonly<Record<string, unknown>>, at: string): FamilyDirectory | 'unchanged' => {
  const next = applyToMembers<DirectoryMember, FamilyDirectory>(directory, name, data, at);
  if (next === 'unchanged' || (name !== 'MemberLeft' && name !== 'MemberRemoved')) return next;
  return { ...next, members: next.members.map((m) => (m.memberId === data['memberId'] && m.status === 'removed' ? { ...m, removedOn: at.slice(0, 10) } : m)) };
};
