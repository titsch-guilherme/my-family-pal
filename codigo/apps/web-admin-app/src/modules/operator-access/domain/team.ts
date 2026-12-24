import type { OperatorRole } from './operator.ts';

export type MemberStatus = 'invited' | 'active' | 'deactivated';

/** An operator as the platform administrator sees it. */
export interface TeamMember {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly roles: readonly OperatorRole[];
  readonly status: MemberStatus;
  readonly hasPasskey: boolean;
  readonly hasAuthenticator: boolean;
  readonly lastAccessAt: Date | null;
  readonly inviteExpiresAt: Date | null;
}

export const inviteExpired = (member: TeamMember, now: Date): boolean =>
  member.status === 'invited' && member.inviteExpiresAt !== null && member.inviteExpiresAt <= now;

export type ReasonKind = 'support' | 'privacy' | 'abuse' | 'data-correction' | 'other';

/** Goes to the audit trail with the change (RN-BKO-VISAO-002). */
export interface Reason {
  readonly kind: ReasonKind;
  readonly text: string;
}

interface OnMember {
  readonly memberId: string;
  readonly name: string;
  readonly reason: Reason;
}
export interface InviteAction {
  readonly type: 'invite';
  readonly name: string;
  readonly email: string;
  readonly roles: readonly OperatorRole[];
  readonly reason: Reason;
}
export interface ChangeRolesAction extends OnMember {
  readonly type: 'change-roles';
  readonly roles: readonly OperatorRole[];
}
export interface ResetFactorsAction extends OnMember {
  readonly type: 'reset-factors';
}
export interface DeactivateAction extends OnMember {
  readonly type: 'deactivate';
}
/** All of them ask for a recent sign-in: they give access or take it away (RN-BKO-ACESSO-005). */
export type TeamAction = InviteAction | ChangeRolesAction | ResetFactorsAction | DeactivateAction;

/** The API's answer to the preview of an action: what the second step needs (RN-BKO-MCP-004). */
export interface Confirmation {
  readonly id: string;
  readonly expiresAt: Date;
  readonly signInNeeded: boolean;
}

/** `outcome-unknown`: the API may have made the change, but its answer never came. */
export type TeamRefusalReason = 'last-admin' | 'already-operator' | 'role-not-allowed' | 'sign-in-needed' | 'not-done' | 'outcome-unknown';

export class TeamRefusal extends Error {
  readonly reason: TeamRefusalReason;

  constructor(reason: TeamRefusalReason, options?: { readonly cause?: unknown }) {
    super(`team action refused: ${reason}`, options);
    this.name = 'TeamRefusal';
    this.reason = reason;
  }
}

/** Port: the operators of the environment. Actions reject with `TeamRefusal`. */
export interface OperatorTeam {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly TeamMember[]>;
  prepare(action: TeamAction): Promise<Confirmation>;
  execute(action: TeamAction, confirmationId: string): Promise<void>;
}

export interface PendingAction {
  readonly action: TeamAction;
  readonly confirmationId: string;
  readonly expiresAt: Date;
}

/** Port: the confirmed action, kept while the operator signs in again in the managed login, which leaves the page. */
export interface PendingActionStore {
  save(pending: PendingAction): void;
  /** Reads and forgets it. */
  take(): PendingAction | null;
}
