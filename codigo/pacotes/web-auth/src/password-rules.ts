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
