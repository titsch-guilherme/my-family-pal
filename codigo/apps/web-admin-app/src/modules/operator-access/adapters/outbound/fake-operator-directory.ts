import type { Operator } from '../../domain/operator.ts';
import type { OperatorDirectory } from '../../domain/operator-directory.ts';

const EIGHT_HOURS_MS = 8 * 60 * 60_000;

/** In the tab, for the audit captures: `inactive` is an account without access; `support`, an operator without the area Operadores;
 * `catalog-curator`, one who only works on the base catalog; `no-passkey`, one who skipped the passkey in the first access; `read-only`, one who only reads. */
const ACCESS_KEY = 'mfp.fake.operator-access';

/** Persona of the approved prototypes: synthetic data. */
export function createFakeOperatorDirectory(operator: Partial<Operator> = {}): OperatorDirectory {
  const sessionExpiresAt = new Date(Date.now() + EIGHT_HOURS_MS);
  return {
    async current() {
      const access = sessionStorage.getItem(ACCESS_KEY);
      if (access === 'inactive') return { status: 'inactive' };
      if (access === 'support') return { status: 'active', operator: { id: 'op_bia', name: 'Bia', email: 'bia@my-family-pal.com', roles: ['support'], sessionExpiresAt, hasPasskey: true } };
      if (access === 'catalog-curator') return { status: 'active', operator: { id: 'op_caio', name: 'Caio', email: 'caio@my-family-pal.com', roles: ['catalog-curator'], sessionExpiresAt, hasPasskey: true } };
      if (access === 'read-only') return { status: 'active', operator: { id: 'op_dani', name: 'Dani', email: 'dani@my-family-pal.com', roles: ['read-only'], sessionExpiresAt, hasPasskey: true } };
      return { status: 'active', operator: { id: 'op_rafa', name: 'Rafa', email: 'rafa@my-family-pal.com', roles: ['platform-admin'], sessionExpiresAt, hasPasskey: access !== 'no-passkey', ...operator } };
    },
  };
}
