import type { Operator } from '../../domain/operator.ts';
import type { OperatorDirectory } from '../../domain/operator-directory.ts';

const EIGHT_HOURS_MS = 8 * 60 * 60_000;

/** Set to `inactive` in the tab to see the refusal of an account without access (audit captures). */
const ACCESS_KEY = 'mfp.fake.operator-access';

/** Persona of the approved prototypes: synthetic data. */
export function createFakeOperatorDirectory(operator: Partial<Operator> = {}): OperatorDirectory {
  const sessionExpiresAt = new Date(Date.now() + EIGHT_HOURS_MS);
  return {
    async current() {
      if (sessionStorage.getItem(ACCESS_KEY) === 'inactive') return { status: 'inactive' };
      return { status: 'active', operator: { name: 'Rafa', roles: ['platform-admin'], sessionExpiresAt, ...operator } };
    },
  };
}
