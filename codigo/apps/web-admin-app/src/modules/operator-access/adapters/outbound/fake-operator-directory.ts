import type { Operator } from '../../domain/operator.ts';
import type { OperatorDirectory } from '../../domain/operator-directory.ts';

const EIGHT_HOURS_MS = 8 * 60 * 60_000;

/** In the tab, for the audit captures: `inactive` is an account without access; the others, an operator with that role only. */
const ACCESS_KEY = 'mfp.fake.operator-access';

/** Persona of the approved prototypes: synthetic data. */
export function createFakeOperatorDirectory(operator: Partial<Operator> = {}): OperatorDirectory {
  const sessionExpiresAt = new Date(Date.now() + EIGHT_HOURS_MS);
  return {
    async current() {
      const access = sessionStorage.getItem(ACCESS_KEY);
      if (access === 'inactive') return { status: 'inactive' };
      if (access === 'support') return { status: 'active', operator: { name: 'Bia', roles: ['support'], sessionExpiresAt } };
      if (access === 'catalog-curator') return { status: 'active', operator: { name: 'Caio', roles: ['catalog-curator'], sessionExpiresAt } };
      if (access === 'read-only') return { status: 'active', operator: { name: 'Dani', roles: ['read-only'], sessionExpiresAt } };
      return { status: 'active', operator: { name: 'Rafa', roles: ['platform-admin'], sessionExpiresAt, ...operator } };
    },
  };
}
