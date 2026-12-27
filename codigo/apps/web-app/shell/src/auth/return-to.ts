import { routes } from '@mfp/web-navigation';

/** Só caminhos internos (evita open redirect via `returnTo`). */
export function safeReturnTo(value: string | null | undefined): string {
  // A backslash or control character can turn the path into another host once the URL is parsed (`/\evil.com`).
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value) || value.startsWith('/auth/')) {
    return routes.account.start();
  }
  return value;
}
