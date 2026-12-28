// Who may use the app through an AI client of their own (RF-BKO-MCPMEM-001 to -003). Never what they asked for.
import type { TwoStepActions } from './confirmed-action.ts';
import type { Reason } from './family-assistant.ts';
import type { Channel } from './settings.ts';

export type McpChangeCause = 'operator' | 'member-left' | 'member-removed' | 'account-deleted' | 'user-blocked';

export interface McpChange {
  readonly at: Date;
  readonly change: 'granted' | 'revoked';
  readonly cause: McpChangeCause;
  /** `null` when it ended by itself, and then there is no reason nor channel either. */
  readonly by: string | null;
  readonly reason: string | null;
  readonly channel: Channel | null;
}

export interface McpMember {
  readonly familyId: string;
  readonly familyName: string;
  readonly memberId: string;
  readonly userId: string;
  readonly name: string;
  readonly granted: { readonly by: string; readonly at: Date } | null;
  readonly lastUsedAt: Date | null;
  readonly connectedClients: number;
}

export interface McpMemberRecord extends McpMember {
  /** Most recent first. */
  readonly history: readonly McpChange[];
}

export interface McpMembersPage {
  readonly members: readonly McpMember[];
  readonly nextCursor: string | null;
}

/** The person whose record is open. `reason` is the one the operator gave to open it. */
export interface OpenUser {
  readonly userId: string;
  readonly name: string;
  readonly dependent: boolean;
  readonly blocked: boolean;
  readonly reason: Reason;
}

export interface McpAccessAction {
  readonly type: 'grant' | 'revoke';
  readonly familyId: string;
  readonly memberId: string;
  readonly name: string;
  readonly reason: Reason;
}

export type McpMemberRef = { readonly userId: string } | { readonly memberId: string };

/** Port: the access of the members to the MCP. */
export interface McpAccess extends TwoStepActions<McpAccessAction> {
  /** Only who has it. */
  granted(options?: { readonly cursor?: string | undefined; readonly signal?: AbortSignal }): Promise<McpMembersPage>;
  /** Granted or not; `null` for who is not an active member with an account. */
  member(ref: McpMemberRef, options?: { readonly signal?: AbortSignal }): Promise<McpMemberRecord | null>;
}

/** The member right after the change: the lists of the service take a moment to show it. */
export const afterChange = (member: McpMemberRecord, { type, reason }: McpAccessAction, by: string, at: Date): McpMemberRecord => ({
  ...member,
  granted: type === 'grant' ? { by, at } : null,
  lastUsedAt: null,
  connectedClients: 0,
  history: [{ at, change: type === 'grant' ? 'granted' : 'revoked', cause: 'operator', by, reason: reason.text, channel: 'web' }, ...member.history],
});
