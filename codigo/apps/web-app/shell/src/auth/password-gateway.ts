// Commands of the e-mail and password sign-in in servico-identidade-familia (ADR-0071). Public: there is no session yet.
import { isHttpError, type HttpClient } from '@mfp/web-networking';

export type PasswordProblem =
  | 'not-invited'
  | 'too-many-attempts'
  | 'password-length'
  | 'password-equals-email'
  | 'password-common'
  | 'email-invalid'
  | 'code-mismatch'
  | 'code-expired'
  /** Network, service down, toggle off in the meantime: nothing the person can fix on the form. */
  | 'failed';

export class PasswordGatewayError extends Error {
  readonly problem: PasswordProblem;

  constructor(problem: PasswordProblem) {
    super(`password sign-in: ${problem}`);
    this.name = 'PasswordGatewayError';
    this.problem = problem;
  }
}

export interface NewAccount {
  readonly displayName: string;
  readonly email: string;
  readonly password: string;
  /** Language of the code's e-mail (RN-IDF-SENHA-006). */
  readonly locale: string;
}

/** Every method rejects with `PasswordGatewayError`. None of them says whether the e-mail has an account. */
export interface PasswordGateway {
  signUp(account: NewAccount): Promise<void>;
  resendSignUpCode(email: string): Promise<void>;
  requestPasswordCode(email: string): Promise<void>;
  confirmPasswordReset(reset: { readonly email: string; readonly code: string; readonly password: string }): Promise<void>;
}

const BY_CODE: Readonly<Record<string, PasswordProblem>> = {
  'dev-not-invited': 'not-invited',
  'too-many-attempts': 'too-many-attempts',
  'password-length': 'password-length',
  'password-equals-email': 'password-equals-email',
  'password-common': 'password-common',
  'code-mismatch': 'code-mismatch',
  'code-expired': 'code-expired',
};

export function passwordProblem(error: unknown): PasswordProblem {
  if (error instanceof PasswordGatewayError) return error.problem;
  if (!isHttpError(error)) return 'failed';
  const known = BY_CODE[error.problem?.code ?? ''];
  if (known) return known;
  if (error.status === 429) return 'too-many-attempts';
  return error.problem?.errors?.some((e) => e.pointer === '/email') ? 'email-invalid' : 'failed';
}

export function createHttpPasswordGateway(api: HttpClient): PasswordGateway {
  const send = async (command: string, body: object): Promise<void> => {
    try {
      await api.request({ method: 'POST', path: `/api/family/v1/commands/${command}`, authenticated: false, body });
    } catch (error) {
      throw new PasswordGatewayError(passwordProblem(error));
    }
  };
  return {
    signUp: ({ email, ...account }) => send('SignUpWithPassword', { ...account, email: email.trim(), displayName: account.displayName.trim() }),
    resendSignUpCode: (email) => send('ResendSignUpCode', { email: email.trim() }),
    requestPasswordCode: (email) => send('RequestPasswordCode', { email: email.trim() }),
    confirmPasswordReset: ({ email, code, password }) => send('ConfirmPasswordReset', { email: email.trim(), code: code.trim(), password }),
  };
}
