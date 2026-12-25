// Fake adapter (local dev, audit captures and tests): the synthetic people of the approved prototypes.
import type { AccountDirectory } from '../../domain/account-search.ts';
import { hitOf, type AccountDto } from './http-account-directory.ts';

const today = (hour: number, minute: number): string => {
  const at = new Date();
  at.setHours(hour, minute, 0, 0);
  return at.toISOString();
};

const accounts = (): readonly AccountDto[] => [
  { kind: 'user', id: 'usr_GU1L', name: 'Guilherme', email: 'guilherme@exemplo.com', familyId: 'fam_7Q2K', familyName: 'Família de Guilherme', familyRole: 'admin', status: 'active', lastAccessAt: today(8, 12) },
  { kind: 'family', id: 'fam_7Q2K', name: 'Família de Guilherme', memberCount: 5, createdAt: '2026-12-02T12:00:00Z', status: 'active', lastAccessAt: today(8, 12) },
  { kind: 'user', id: 'usr_G5OU', name: 'Guilherme Souza', email: 'g.souza@exemplo.com', familyId: 'fam_S0UZ', familyName: 'Família Souza', familyRole: 'member', status: 'blocked', lastAccessAt: '2026-11-28T20:00:00-03:00' },
];

export function createFakeAccountDirectory(): AccountDirectory {
  return {
    async search({ term, filter }) {
      const text = term.toLowerCase();
      const items = accounts()
        .filter((a) => (text.includes('@') ? a.email === text : a.id === term || a.name.toLowerCase().includes(text)))
        .filter((a) => filter === 'all' || (filter === 'blocked' ? a.status === 'blocked' : a.kind === (filter === 'users' ? 'user' : 'family')));
      return { hits: items.map(hitOf), nextCursor: null };
    },
  };
}
