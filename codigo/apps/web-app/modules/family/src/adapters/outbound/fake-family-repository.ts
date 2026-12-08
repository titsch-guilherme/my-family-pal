// Adaptador fake (dev local, standalone e testes). Nomes fictícios; nenhum dado real.

import type { FamilyMember } from '../../domain/family-member.ts';
import type { FamilyRepository } from '../../domain/family-repository.ts';

export const SAMPLE_MEMBERS: readonly FamilyMember[] = [
  { id: 'm-3', displayName: 'Lia', kind: 'dependent', role: null, status: 'active' },
  { id: 'm-1', displayName: 'Marina Souza', kind: 'adult', role: 'admin', status: 'active' },
  { id: 'm-4', displayName: 'Rafa', kind: 'adult', role: 'member', status: 'pending' },
  { id: 'm-2', displayName: 'Bruno Souza', kind: 'adult', role: 'member', status: 'active' },
];

export function createFakeFamilyRepository(members: readonly FamilyMember[] = SAMPLE_MEMBERS, delayMs = 150): FamilyRepository {
  return {
    async listMembers() {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return members;
    },
  };
}
