// Shared by every screen that asks for a new password (shell and account module).
// Rules of RF-IDF-SENHA-005 checked before sending (RN-IDF-SENHA-004). The service checks them again, and only it knows
// the list of common passwords.

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 64;

/** Characters as the person counts them: an emoji is one, as in the service. */
export const passwordLength = (password: string): number => [...password].length;

export type PasswordRefusal = 'length' | 'equals-email';

export function checkPassword(password: string, email: string): PasswordRefusal | null {
  const length = passwordLength(password);
  if (length < PASSWORD_MIN || length > PASSWORD_MAX) return 'length';
  const typed = password.toLowerCase();
  const address = email.trim().toLowerCase();
  return typed === address || typed === address.split('@')[0] ? 'equals-email' : null;
}

export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export interface PasswordHintTexts {
  /** Shown before typing. */
  readonly passwordHelp: string;
  readonly passwordLength: string;
  readonly lengthOk: string;
  readonly lengthMissing: (missing: string) => string;
}

/** Says whether the size is right while the person types, without a strength meter (RF-IDF-SENHA-005 C05). */
export function passwordHint(password: string, texts: PasswordHintTexts): string {
  const length = passwordLength(password);
  if (length === 0) return texts.passwordHelp;
  if (length < PASSWORD_MIN) return texts.lengthMissing(String(PASSWORD_MIN - length));
  return length > PASSWORD_MAX ? texts.passwordLength : texts.lengthOk;
}
