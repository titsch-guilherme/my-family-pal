// Local-only gateway of the e-mail and password screens (ADR-0067): the memory profile has no service behind it. The
// production build swaps this file for `local-password-gateway.release.ts`.
import { useFlag } from '@mfp/web-config/react';
import { PasswordGatewayError, type PasswordGateway, type PasswordProblem } from './password-gateway.ts';

/** E-mails, passwords and codes refused here, one for each answer of the service. Any other one works. */
const REFUSED: Readonly<Record<string, PasswordProblem>> = {
  'limit@example.com': 'too-many-attempts',
  'offline@example.com': 'failed',
  'stranger@example.com': 'not-invited',
  'common password': 'password-common',
  '000000': 'code-mismatch',
  '111111': 'code-expired',
};

const answer = async (...values: readonly string[]): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  for (const value of values) {
    const problem = REFUSED[value];
    if (problem) throw new PasswordGatewayError(problem);
  }
};

const gateway: PasswordGateway = {
  signUp: ({ email, password }) => answer(email.trim(), password),
  resendSignUpCode: (email) => answer(email.trim()),
  requestPasswordCode: (email) => answer(email.trim()),
  confirmPasswordReset: ({ code, password }) => answer(code, password),
};

export const useLocalPasswordGateway = (): PasswordGateway | undefined => (useFlag('dev.fakeAdapters', false) ? gateway : undefined);
