// Caso de uso: ver os membros da família (RF-IDF-FAMILIA-002; QRY-ListFamilyMembers).

import { sortMembers, type FamilyMember } from '../domain/family-member.ts';
import type { FamilyRepository } from '../domain/family-repository.ts';

export interface FamilyMembersView {
  readonly members: readonly FamilyMember[];
  readonly activeCount: number;
  readonly pendingCount: number;
}

export type ListFamilyMembers = (options?: { readonly signal?: AbortSignal }) => Promise<FamilyMembersView>;

export function createListFamilyMembers(deps: { readonly repository: FamilyRepository }): ListFamilyMembers {
  return async (options) => {
    const members = sortMembers(await deps.repository.listMembers(options));
    const pendingCount = members.filter((m) => m.status === 'pending').length;
    return { members, activeCount: members.length - pendingCount, pendingCount };
  };
}
