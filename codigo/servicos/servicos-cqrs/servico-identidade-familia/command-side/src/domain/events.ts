// Domain events of servico-identidade-familia. `data` follows `codigo/contratos/family/events/<Name>.v1.json`
// (thin events: ids and enums, no personal data except what the contract carries). The CloudEvent envelope is
// built by the outbox adapter.

import type { InviteType, McpAccessCause, MemberKind, MemberRole } from './model.ts';
import type { PreferenceField } from './preferences.ts';
import type { Reveal } from './reveal.ts';

/** `familyid` of the account events, which belong to no family (the envelope requires the attribute). */
export const NO_FAMILY = 'none';

/** An account, and the family it is in when it is in one. */
export interface AccountInFamily {
  readonly userId: string;
  readonly familyId?: string | undefined;
  readonly memberId?: string | undefined;
}

/** The member an access to the MCP is of. */
interface McpAccessMember {
  readonly familyId: string;
  readonly memberId: string;
  readonly userId: string;
}

export interface EventDataMap {
  readonly UserAccountRegistered: { readonly userId: string };
  readonly UserTermsAccepted: { readonly userId: string; readonly termsVersion: string };
  readonly UserAccountDeleted: { readonly userId: string };
  readonly UserDataExportRequested: { readonly exportId: string; readonly userId: string };
  readonly UserPreferencesUpdated: { readonly userId: string; readonly changedFields: ReadonlyArray<PreferenceField> };
  readonly UserBlocked: AccountInFamily;
  readonly UserUnblocked: AccountInFamily;
  readonly UserSessionsEnded: { readonly userId: string };
  readonly FamilyBlocked: { readonly familyId: string };
  readonly FamilyUnblocked: { readonly familyId: string };
  readonly FamilyCreated: { readonly familyId: string; readonly name: string; readonly createdBy: string };
  readonly FamilyRenamed: { readonly familyId: string; readonly name: string };
  readonly FamilyDeleted: { readonly familyId: string };
  readonly InviteCreated: {
    readonly inviteId: string;
    readonly type: InviteType;
    readonly targetMemberId: string;
    readonly invitedName: string;
    readonly expiresAt: string;
    readonly replacesInviteId?: string;
  };
  readonly InviteAccepted: { readonly inviteId: string; readonly acceptedByUserId: string };
  readonly InviteRevoked: { readonly inviteId: string; readonly type: InviteType; readonly targetMemberId: string };
  readonly InviteExpired: { readonly inviteId: string; readonly type: InviteType; readonly targetMemberId: string };
  readonly DependentAdded: { readonly memberId: string; readonly guardianMemberIds: ReadonlyArray<string> };
  readonly MemberJoined: {
    readonly memberId: string;
    readonly kind: MemberKind;
    readonly role?: MemberRole;
    readonly userId?: string;
  };
  readonly AccountLinkedToMember: { readonly memberId: string; readonly userId: string };
  readonly AccountUnlinkedFromMember: { readonly memberId: string };
  readonly DependentConvertedToAdult: { readonly memberId: string; readonly userId: string };
  readonly MemberProfileUpdated: { readonly memberId: string; readonly changedFields: ReadonlyArray<'displayName'> };
  readonly MemberRoleChanged: { readonly memberId: string; readonly role: MemberRole };
  readonly MemberRemoved: { readonly memberId: string; readonly kind: MemberKind };
  readonly MemberLeft: { readonly memberId: string; readonly kind: MemberKind };
  readonly SensitiveDataRevealed: Reveal;
  readonly McpNoticeAccepted: McpAccessMember & { readonly noticeVersion: number };
  readonly McpNoticeWithdrawn: McpAccessMember;
  readonly McpClientConnected: McpAccessMember & { readonly connectionId: string };
  readonly McpClientAllowed: McpAccessMember & { readonly connectionId: string };
  readonly McpClientDisconnected: McpAccessMember & { readonly connectionId: string; readonly cause: 'member' | 'refused' | 'notice_withdrawn' | 'access_revoked' };
  readonly MemberMcpAccessGranted: McpAccessMember;
  readonly MemberMcpAccessRevoked: McpAccessMember & { readonly cause: McpAccessCause };
}

export type EventName = keyof EventDataMap;

export interface DomainEvent<N extends EventName = EventName> {
  readonly type: N;
  /** Contract major (`mfp.family.<Name>.v1`). */
  readonly major: 1;
  readonly eventId: string;
  /** `family/<id>` or `user/<id>`: the CloudEvent `subject`. */
  readonly subject: string;
  readonly aggregateId: string;
  /** Family partition of the outbox; `NO_FAMILY` for account events. */
  readonly familyId: string;
  readonly occurredAt: string;
  readonly data: EventDataMap[N];
  /** A consequence that nobody asked for: it goes out as done by the system, whoever sent the command. */
  readonly actor?: 'system' | undefined;
}

export type AnyDomainEvent = { [N in EventName]: DomainEvent<N> }[EventName];
