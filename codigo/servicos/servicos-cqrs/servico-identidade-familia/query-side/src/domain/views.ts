// Read model of servico-identidade-familia (table `-read`, ADR-0020). Built by the projector from the events and the
// state they announce; never written by commands. One document per family (families are small), one per account and
// one per open invite token (public preview, RN-IDF-CONVITE-015).

export type MemberKind = 'adult' | 'dependent';
export type MemberRole = 'admin' | 'member';

export interface MemberView {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: MemberKind;
  readonly role: MemberRole | null;
  readonly status: 'pending' | 'active';
  readonly accountLink: 'none' | 'pending' | 'linked';
  readonly userId?: string | undefined;
  readonly createdAt: string;
  readonly joinedAt?: string | undefined;
}

export interface InviteView {
  readonly inviteId: string;
  readonly type: 'join' | 'link';
  readonly targetMemberId: string;
  readonly invitedName: string;
  readonly tokenHash: string;
  /** The token encrypted with the service's KMS key (ADR-0041); only `GetInviteShareLink` decrypts it. */
  readonly tokenCiphertext?: string | undefined;
  readonly createdByMemberId: string;
  readonly createdAt: string;
  readonly expiresAt: string;
  readonly status: 'open' | 'accepted' | 'revoked' | 'expired' | 'replaced';
}

/** Set while an operator keeps the account or the family blocked. */
export interface BlockView {
  readonly since: string;
  readonly by: string;
  readonly reasonCategory: string;
}

/** How an account gets in: with Google, with e-mail and password, or with both once they are linked (ADR-0071). */
export type LoginProvider = 'google' | 'password';

/** Last time an app client of the user pool got a token for the account (at least once an hour while in use). */
export interface AccessView {
  readonly userId: string;
  readonly clientId: string;
  readonly lastUsedAt: string;
  /** Missing in what was kept before the record of a user needed it. */
  readonly loginProviders?: ReadonlyArray<LoginProvider> | undefined;
}

/** Access of the account to the MCP server of the families, as the command side stores it (ADR-0084). */
export interface McpAccessView {
  readonly grantId: string;
  readonly grantedAt: string;
  readonly grantedBy: string;
  readonly clients: ReadonlyArray<{ readonly connectionId: string; readonly name: string; readonly connectedAt: string; readonly clientId?: string | undefined }>;
  /** What the person said of each AI client (ADR-0093). */
  readonly approvals?:
    | ReadonlyArray<{
        readonly clientId: string;
        readonly connectionId: string;
        readonly name: string;
        readonly site?: string | undefined;
        readonly requestedAt: string;
        readonly worksUntil?: string | undefined;
        readonly status: 'waiting' | 'allowed' | 'closed';
      }>
    | undefined;
}

export interface McpAccessChangeView {
  readonly at: string;
  readonly change: 'granted' | 'revoked';
  readonly cause: 'operator' | 'member-left' | 'member-removed' | 'account-deleted' | 'user-blocked';
  readonly by: string | null;
  readonly reason: { readonly category: string; readonly text: string } | null;
  readonly channel: 'web' | 'api' | 'mcp' | null;
}

/** Last call a client connected to the MCP server made for the account. */
export interface McpUseView {
  readonly userId: string;
  readonly connectionId: string;
  readonly lastUsedAt: string;
}

export interface FamilyView {
  readonly familyId: string;
  readonly name: string;
  /** Missing in a document projected before the backoffice needed it, until the events are replayed. */
  readonly createdAt?: string | undefined;
  readonly block?: BlockView | undefined;
  /** Version of the family aggregate already reflected (ordering, idempotency, `asOfVersion`). */
  readonly version: number;
  readonly members: ReadonlyArray<MemberView>;
  readonly invites: ReadonlyArray<InviteView>;
}

export interface DataExportView {
  readonly exportId: string;
  readonly exportedAt: string;
  readonly number: string;
  readonly receivedAt: string;
  readonly dueAt?: string | undefined;
}

export interface UserView {
  readonly userId: string;
  readonly email: string;
  readonly displayName: string;
  /** As in `FamilyView`. */
  readonly createdAt?: string | undefined;
  readonly block?: BlockView | undefined;
  readonly pictureUrl?: string | undefined;
  readonly termsAcceptedVersion: string;
  /** When the version above was accepted (RN-IDF-AUTH-011; shown in About the app, RN-IDF-SOBRE-004). */
  readonly termsAcceptedAt?: string | undefined;
  readonly familyId?: string | undefined;
  readonly memberId?: string | undefined;
  /** Family someone else removed this person from, until they create or join another (RF-IDF-FAMILIA-006 C01). */
  readonly removedFromFamilyName?: string | undefined;
  /** The account owner's preferences (ADR-0070), as the command side stores them; only `GetMyPreferences` reads them. */
  readonly preferences?: PreferencesView | undefined;
  /** An operator ended every session open until then (RF-BKO-ACAO-003). */
  readonly sessionsEndedAt?: string | undefined;
  /** Copies of the data the holder asked for (RF-BKO-ACAO-007). */
  readonly dataExports?: ReadonlyArray<DataExportView> | undefined;
  readonly mcpAccess?: McpAccessView | undefined;
  readonly mcpNotice?: { readonly version: number; readonly acceptedAt: string } | undefined;
  /** Newest last; only the backoffice shows it (RF-BKO-MCPMEM-003). */
  readonly mcpAccessHistory?: ReadonlyArray<McpAccessChangeView> | undefined;
  readonly version: number;
}

interface TimedView<T> {
  readonly value: T;
  readonly updatedAt: string;
}

export interface PreferencesView {
  readonly navigationOrder?: TimedView<ReadonlyArray<string> | null> | undefined;
  readonly homeShortcuts?: TimedView<ReadonlyArray<string> | null> | undefined;
  readonly firstStepsDismissed?: TimedView<boolean> | undefined;
  readonly language?: TimedView<'en-US' | 'pt-BR' | null> | undefined;
  readonly units?:
    | TimedView<{
        readonly bodyWeight: 'kg' | 'lb';
        readonly bodyMeasures: 'cm' | 'in';
        readonly trainingLoad: 'kg' | 'lb';
        readonly food: 'metric' | 'us';
      } | null>
    | undefined;
  readonly restSound?: TimedView<'classic' | 'low' | null> | undefined;
  readonly homeBestStreak?: TimedView<number> | undefined;
  readonly notices?: ReadonlyArray<{ readonly key: string; readonly dismissed: boolean; readonly updatedAt: string }> | undefined;
}

/** Result of QRY-GetMyPreferences: only the fields ever chosen, and the dismissed notice keys, most recent first. */
export const myPreferences = (p: PreferencesView | undefined) => ({
  ...(p?.navigationOrder ? { navigationOrder: { value: p.navigationOrder.value, updatedAt: p.navigationOrder.updatedAt } } : {}),
  ...(p?.homeShortcuts ? { homeShortcuts: { value: p.homeShortcuts.value, updatedAt: p.homeShortcuts.updatedAt } } : {}),
  ...(p?.firstStepsDismissed
    ? { firstStepsDismissed: { value: p.firstStepsDismissed.value, updatedAt: p.firstStepsDismissed.updatedAt } }
    : {}),
  ...(p?.language ? { language: { value: p.language.value, updatedAt: p.language.updatedAt } } : {}),
  ...(p?.units ? { units: { value: p.units.value, updatedAt: p.units.updatedAt } } : {}),
  ...(p?.restSound ? { restSound: { value: p.restSound.value, updatedAt: p.restSound.updatedAt } } : {}),
  ...(p?.homeBestStreak ? { homeBestStreak: { value: p.homeBestStreak.value, updatedAt: p.homeBestStreak.updatedAt } } : {}),
  dismissedNotices: (p?.notices ?? []).filter((n) => n.dismissed).map((n) => ({ key: n.key, dismissedAt: n.updatedAt })),
});

/** What the public acceptance page may show before login (RN-IDF-CONVITE-015), keyed by the token hash. */
export interface InvitePreviewView {
  readonly tokenHash: string;
  readonly familyId: string;
  readonly inviteId: string;
  readonly type: 'join' | 'link';
  readonly familyName: string;
  readonly inviterFirstName: string;
  readonly invitedName: string;
  readonly expiresAt: string;
}

export const isAdmin = (member: MemberView): boolean =>
  member.kind === 'adult' && member.status === 'active' && member.role === 'admin';

export const isActiveAdult = (member: MemberView): boolean => member.kind === 'adult' && member.status === 'active';

/** Every active adult (admin or member) is guardian of every dependent (RN-IDF-MEMBRO-004, revised by DIV-015). */
export const isGuardianOf = (viewer: MemberView, target: MemberView): boolean => isActiveAdult(viewer) && target.kind === 'dependent';

export const firstName = (displayName: string): string => displayName.trim().split(/\s+/)[0] ?? displayName;

/** Open and within its validity (7 days, RN-IDF-CONVITE-007). */
export const inviteState = (invite: { status: string; expiresAt: string }, now: Date): 'open' | 'expired' | 'closed' => {
  if (invite.status === 'expired') return 'expired';
  if (invite.status !== 'open') return 'closed';
  return new Date(invite.expiresAt).getTime() > now.getTime() ? 'open' : 'expired';
};
