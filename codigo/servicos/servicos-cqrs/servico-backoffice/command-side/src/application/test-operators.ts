// Test operators of the E2E journeys (RF-BKO-ACESSO-009, DEC-1204). Only wired where the infrastructure turns them on.
import { DomainError, ValidationError } from '@mfp/service-kit/errors';
import { TEST_OPERATOR_PREFIX, isTestOperator, type OperatorRole } from '../domain/operator.ts';
import type { Clock, IdGenerator, TestOperatorDirectory } from '../ports/backoffice.ts';

export const MAX_TEST_OPERATORS = 20;
export const TEST_OPERATOR_MAX_AGE_MS = 24 * 60 * 60_000;

export interface TestOperatorDeps {
  readonly directory: TestOperatorDirectory;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

export interface CreateTestOperator {
  readonly password: string;
  readonly name: string;
  readonly roles: ReadonlyArray<OperatorRole>;
}

export const createTestOperatorHandlers = ({ directory, clock, ids }: TestOperatorDeps) => ({
  /** What earlier runs left behind goes first, so no schedule is needed to clean up. */
  async create({ password, name, roles }: CreateTestOperator): Promise<{ email: string; operatorId: string }> {
    const limit = clock.now().getTime() - TEST_OPERATOR_MAX_AGE_MS;
    const all = await directory.listTest();
    const old = all.filter((entry) => entry.createdAt.getTime() < limit);
    for (const { email } of old) await directory.deleteTest(email);
    if (all.length - old.length >= MAX_TEST_OPERATORS) {
      throw new DomainError('test-operator-limit', `Too many test operators (limit ${MAX_TEST_OPERATORS}); delete some.`, 429);
    }
    const email = `${TEST_OPERATOR_PREFIX}${ids.next().toLowerCase()}@my-family-pal.com`;
    const { operatorId } = await directory.createTest({ email, password, name, roles });
    return { email, operatorId };
  },

  async delete({ email }: { email: string }): Promise<{ deleted: boolean }> {
    if (!isTestOperator(email)) throw new ValidationError('Only test operators can be deleted here.', [{ pointer: '/email', detail: 'not a test operator' }]);
    return { deleted: await directory.deleteTest(email) };
  },
});

export type TestOperatorHandlers = ReturnType<typeof createTestOperatorHandlers>;
