// Adaptador fake (dev local e testes). Dados fictícios; nenhum dado real.

import type { FamilyDirectory } from '../../domain/family-directory.ts';
import type { FamilyRecord } from '../../domain/family-record.ts';

export const SAMPLE_FAMILIES: readonly FamilyRecord[] = [
  {
    id: 'fam_souza01',
    name: 'Família Souza',
    status: 'active',
    adultCount: 2,
    dependentCount: 1,
    pendingInviteCount: 1,
    createdAt: '2026-10-03T12:00:00Z',
    adminEmails: ['marina@example.com'],
  },
  {
    id: 'fam_lima002',
    name: 'Família Lima',
    status: 'blocked',
    adultCount: 1,
    dependentCount: 0,
    pendingInviteCount: 0,
    createdAt: '2026-11-20T09:30:00Z',
    adminEmails: ['paulo@example.com'],
  },
];

export function createFakeFamilyDirectory(families: readonly FamilyRecord[] = SAMPLE_FAMILIES, delayMs = 150): FamilyDirectory {
  return {
    async search(term) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      const needle = term.value.toLowerCase();
      return families.filter((f) => {
        if (term.kind === 'id') return f.id.toLowerCase() === needle;
        if (term.kind === 'email') return f.adminEmails.some((e) => e.toLowerCase() === needle);
        return f.name.toLowerCase().includes(needle);
      });
    },
  };
}
