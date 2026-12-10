import { routes, withBasePath } from '@mfp/web-navigation';
import type { InviteToken } from '../../../domain/invite-token.ts';

/** Accept on the web (ADR-0023): `/app/invite/{token}`. */
export function webAcceptPath(token: InviteToken): string {
  return withBasePath(routes.family.acceptInvite(token));
}
