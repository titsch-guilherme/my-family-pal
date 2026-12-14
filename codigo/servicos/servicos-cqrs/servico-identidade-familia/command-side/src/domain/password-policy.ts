// Password rules of e-mail and password sign-in (RN-IDF-SENHA-004, ADR-0071): 10 to 64 characters of any kind, no
// composition rule, refused when equal to the e-mail or its local part, or when it is a common password. The pool
// policy enforces the length too; the rest only here (the apps repeat it to warn early).
import { DomainError } from '@mfp/service-kit/errors';

export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 64;

export type PasswordProblem = 'password-length' | 'password-equals-email' | 'password-common';

/**
 * Starter list of the most common passwords of 10+ characters (lower case, compared without case). Repeated characters
 * and plain keyboard or digit runs are refused by `isTrivial` as well.
 */
const COMMON_PASSWORDS: ReadonlySet<string> = new Set([
  '1234567890', '0123456789', '9876543210', '1234567891', '12345678910', '123456789a', '123456789q', '1234567890a',
  'qwertyuiop', 'qwertyuiop1', 'qwerty1234', 'qwerty12345', 'qwerty123456', '1q2w3e4r5t', '1q2w3e4r5t6y', 'q1w2e3r4t5',
  '1qaz2wsx3edc', 'zaq12wsxcde3', 'asdfghjkl1', 'asdfghjkl;', 'zxcvbnm123', 'zxcvbnmasd', 'qazwsxedcrfv', 'a1b2c3d4e5',
  'password12', 'password123', 'password1234', 'password12345', 'passw0rd123', 'p@ssw0rd123', 'passwordpassword', 'mypassword',
  'iloveyou12', 'iloveyou123', 'letmein123', 'welcome123', 'welcome1234', 'admin12345', 'administrator', 'changeme123',
  'trustno1234', 'football123', 'baseball123', 'basketball', 'starwars123', 'princess123', 'sunshine123', 'superman123',
  'abcdefghij', 'abcdefghijk', 'abc1234567', 'abcd123456', 'abcdef1234', 'aa12345678', 'computer123', 'internet123',
  'senha12345', 'senha123456', 'senhasenha', 'minhasenha', 'minhasenha1', 'mudar12345', 'mudar123456', 'trocar1234',
  'brasil1234', 'brasil12345', 'flamengo123', 'corinthians', 'palmeiras123', 'saopaulo123', 'teamo12345', 'familia123',
  'myfamilypal', 'myfamilypal1', 'myfamilypal123', 'familypal123',
]);

const KEYBOARD_RUNS = ['1234567890', '0987654321', 'qwertyuiop', 'poiuytrewq', 'asdfghjkl', 'lkjhgfdsa', 'zxcvbnm', 'mnbvcxz', 'abcdefghijklmnopqrstuvwxyz'];

/** One character repeated, or a slice of a keyboard row, the alphabet or the digits. */
const isTrivial = (lower: string): boolean => {
  if (new Set(lower).size <= 2) return true;
  return KEYBOARD_RUNS.some((run) => {
    const twice = run + run;
    return lower.length <= run.length + 1 && twice.includes(lower);
  });
};

/** Length in characters as the person sees them (code points: an emoji counts as one). */
export const passwordLength = (password: string): number => [...password].length;

export const passwordProblem = (password: string, email: string): PasswordProblem | undefined => {
  const length = passwordLength(password);
  if (length < MIN_PASSWORD_LENGTH || length > MAX_PASSWORD_LENGTH) return 'password-length';
  const lower = password.toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  const localPart = normalizedEmail.split('@')[0] ?? '';
  if (lower === normalizedEmail || (localPart.length > 0 && lower === localPart)) return 'password-equals-email';
  if (COMMON_PASSWORDS.has(lower) || isTrivial(lower)) return 'password-common';
  return undefined;
};

/** 400 with a stable code per rule; the apps map each code to its message (RN-IDF-SENHA, "Mensagens ao usuário"). */
export const assertPasswordAllowed = (password: string, email: string, pointer: string): void => {
  const problem = passwordProblem(password, email);
  if (problem) throw new DomainError(problem, 'The password does not meet the password rules.', 400, [{ pointer, detail: problem }]);
};
