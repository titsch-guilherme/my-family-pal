import { TEST_OPERATOR_PREFIX, isTestOperator, type Operator, type Session } from '@mfp/admin-kit/core';
import { ValidationError } from '@mfp/service-kit/errors';
import type { OperatorReader } from '../ports/backoffice.ts';

/**
 * RN-BKO-ACESSO-011: a test operator only reaches test operators, and a real one only real ones. To each group the
 * other does not exist, also when the last administrator is counted.
 */
export const teamOf = (operators: OperatorReader, { operator }: Session): Pick<OperatorReader, 'find' | 'list'> => {
  const test = isTestOperator(operator.email);
  const sameGroup = (other: Operator): boolean => isTestOperator(other.email) === test;
  return {
    async find(operatorId) {
      const found = await operators.find(operatorId);
      return found && sameGroup(found) ? found : undefined;
    },
    list: async () => (await operators.list()).filter(sameGroup),
  };
};

export const assertSameGroup = (email: string, { operator }: Session): void => {
  const test = isTestOperator(email);
  // The whole prefix is reserved, also in an address the pattern of the test operators does not take.
  const reserved = email.toLowerCase().startsWith(TEST_OPERATOR_PREFIX);
  if (test === reserved && test === isTestOperator(operator.email)) return;
  throw new ValidationError('Este e-mail não pode ser convidado por este operador.', [{ pointer: '/email', detail: 'reserved for test operators' }]);
};

