import type { Connection } from './member-authenticator.ts';

export type Access =
  | {
      readonly state: 'granted';
      readonly familyId: string;
      /** IANA time zone of the device where the person accepted the notice: a client does not say its own. */
      readonly timeZone?: string;
    }
  /** `ended`: the person or the team ended this connection, or it was signed in before the access was granted. */
  | { readonly state: 'not_granted' | 'consent_required' | 'approval_required' | 'ended' };

/** Asked on every call, never kept: taking the access away is worth on the next one (RNF-MCPMEM-SEG-001). */
export interface MemberAccess {
  check(connection: Connection): Promise<Access>;
}
