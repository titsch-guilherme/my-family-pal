import { decodeJwtPayload } from './pkce.ts';
import type { Session } from './session.ts';

/** Whose token it is. `userId` is the same in every way of signing in; an old token may have only the `subject`. */
export interface Account {
  readonly userId?: string;
  readonly subject?: string;
}

export function accountOf(accessToken: string): Account {
  try {
    const { sub, 'mfp:uid': userId } = decodeJwtPayload(accessToken);
    return { ...(typeof userId === 'string' ? { userId } : {}), ...(typeof sub === 'string' ? { subject: sub } : {}) };
  } catch {
    return {};
  }
}

export const sameAccount = (a: Account, b: Account): boolean =>
  (a.userId !== undefined && a.userId === b.userId) || (a.subject !== undefined && a.subject === b.subject);

/** The account of a live session, also when its token cannot be read (the simulated session). */
export const accountOfSession = (session: Session): Account => ({ subject: session.user.subject, ...accountOf(session.accessToken) });
