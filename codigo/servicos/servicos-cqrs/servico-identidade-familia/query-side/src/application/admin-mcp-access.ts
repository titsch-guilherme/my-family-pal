import { ValidationError } from '@mfp/service-kit/errors';
import type { FamilyView, McpUseView, UserView } from '../domain/views.ts';
import type { AccountDirectory } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

export const MCP_ACCESS_PAGE = 100;

export interface ListMemberMcpAccess {
  readonly memberId?: string | undefined;
  /** The record of a person knows their account, not the member. */
  readonly userId?: string | undefined;
  readonly cursor?: string | undefined;
}

interface Account {
  readonly user: UserView;
  readonly family: FamilyView;
  readonly memberId: string;
  readonly name: string;
}

/** Newest first; the account tells apart two granted at the same time. */
const keyOf = ({ user }: Account): string => `${user.mcpAccess?.grantedAt ?? ''}#${user.userId}`;

const positionOf = (cursor: string): string => {
  const after = decodePageToken(cursor)?.['after'];
  if (typeof after !== 'string') throw new ValidationError('Invalid cursor.', [{ pointer: '/cursor', detail: 'unknown cursor' }]);
  return after;
};

/** Only when it was used, never for what (RN-BKO-MCPMEM-005), and only since the access was granted. */
const lastUse = (uses: ReadonlyArray<McpUseView>, userId: string, grantedAt: string | undefined): string | null =>
  uses
    .filter((use) => grantedAt !== undefined && use.userId === userId && use.lastUsedAt >= grantedAt)
    .reduce<string | null>((last, { lastUsedAt }) => (last && last > lastUsedAt ? last : lastUsedAt), null);

const itemOf = ({ user, family, memberId, name }: Account, uses: ReadonlyArray<McpUseView>) => {
  const { userId, mcpAccess } = user;
  return {
    familyId: family.familyId,
    familyName: family.name,
    memberId,
    userId,
    memberName: name,
    status: mcpAccess ? ('granted' as const) : ('not_granted' as const),
    grantedBy: mcpAccess?.grantedBy ?? null,
    grantedAt: mcpAccess?.grantedAt ?? null,
    lastUsedAt: lastUse(uses, userId, mcpAccess?.grantedAt),
    connectedClients: mcpAccess?.clients.length ?? 0,
  };
};

/**
 * QRY-AdminListMemberMcpAccess (RF-BKO-MCPMEM-003): who has access to the MCP of the families, or one member with what
 * happened to their access. A member without an account of their own has none to show.
 */
export const createAdminMcpAccess =
  (directory: Pick<AccountDirectory, 'listAccounts' | 'getUser'>) =>
  async ({ memberId, userId, cursor }: ListMemberMcpAccess) => {
    const after = cursor ? positionOf(cursor) : undefined;
    const { families, users, mcpUses } = await directory.listAccounts();
    const byId = new Map(families.map((family) => [family.familyId, family]));
    const accounts = users.flatMap((user): Account[] => {
      const family = user.familyId ? byId.get(user.familyId) : undefined;
      const member = family?.members.find((m) => m.memberId === user.memberId);
      return family && member ? [{ user, family, memberId: member.memberId, name: member.displayName }] : [];
    });

    if (memberId || userId) {
      const account = accounts.find((a) => (!memberId || a.memberId === memberId) && (!userId || a.user.userId === userId));
      if (!account) return { items: [], nextCursor: null };
      const history = (await directory.getUser(account.user.userId))?.mcpAccessHistory ?? [];
      return { items: [{ ...itemOf(account, mcpUses), history: [...history].reverse() }], nextCursor: null };
    }

    const granted = accounts
      .filter((account) => account.user.mcpAccess && (!after || keyOf(account) < after))
      .sort((a, b) => (keyOf(a) < keyOf(b) ? 1 : -1));
    const page = granted.slice(0, MCP_ACCESS_PAGE);
    const last = page.at(-1);
    return { items: page.map((account) => itemOf(account, mcpUses)), nextCursor: last && granted.length > page.length ? encodePageToken({ after: keyOf(last) }) : null };
  };

export type AdminMcpAccess = ReturnType<typeof createAdminMcpAccess>;
