import { ValidationError } from '@mfp/service-kit/errors';
import type { AccessView, FamilyView, MemberView, UserView } from '../domain/views.ts';
import type { AccountDirectory } from '../ports/read-model.ts';
import { decodePageToken, encodePageToken } from './page-token.ts';

export const ADMIN_SEARCH_PAGE_SIZE = 20;
/** RN-BKO-VISAO-001: shorter terms would list half of the base. */
export const ADMIN_SEARCH_MIN_TERM = 3;

export interface AdminSearchParams {
  readonly term: string;
  readonly kind?: 'all' | 'user' | 'family' | undefined;
  readonly status?: 'any' | 'active' | 'blocked' | undefined;
  readonly cursor?: string | undefined;
}

export interface AdminSearchItem {
  readonly kind: 'user' | 'family';
  readonly id: string;
  readonly name: string;
  readonly email?: string;
  readonly familyId?: string | null;
  readonly familyName?: string | null;
  readonly familyRole?: 'admin' | 'member' | 'pending' | 'dependent' | null;
  readonly memberCount?: number;
  /** `null` for a document projected before the date existed. */
  readonly createdAt: string | null;
  readonly status: 'active' | 'blocked';
  readonly lastAccessAt: string | null;
}

interface Position {
  readonly createdAt: string;
  readonly item: Pick<AdminSearchItem, 'kind' | 'id'>;
}

interface Found extends Position {
  readonly item: AdminSearchItem;
}

/** Lower case and without accents, so "jose" finds "José". */
const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

export const earliest = (members: ReadonlyArray<MemberView>): string =>
  members.reduce((first, m) => (!first || m.createdAt < first ? m.createdAt : first), '');

export const adminFamilyRole = (member: MemberView): 'admin' | 'member' | 'pending' | 'dependent' => {
  if (member.status === 'pending') return 'pending';
  if (member.kind === 'dependent') return 'dependent';
  return member.role === 'admin' ? 'admin' : 'member';
};

export const statusOf = (view: { readonly block?: unknown }): 'active' | 'blocked' => (view.block ? 'blocked' : 'active');

/** The latest use among some accounts, `null` when there is none. */
export const lastAccess = (accesses: ReadonlyArray<AccessView>) => {
  const latest = new Map<string, string>();
  for (const { userId, lastUsedAt } of accesses) if (lastUsedAt > (latest.get(userId) ?? '')) latest.set(userId, lastUsedAt);
  return {
    of: (userIds: ReadonlyArray<string | undefined>): string | null =>
      userIds.reduce<string | null>((last, id) => {
        const at = id ? latest.get(id) : undefined;
        return at && at > (last ?? '') ? at : last;
      }, null),
  };
};
type LastAccess = ReturnType<typeof lastAccess>;

const familyFound = (family: FamilyView, accesses: LastAccess): Found => {
  const createdAt = family.createdAt ?? earliest(family.members);
  return {
    createdAt,
    item: {
      kind: 'family',
      id: family.familyId,
      name: family.name,
      memberCount: family.members.length,
      createdAt: createdAt || null,
      status: statusOf(family),
      lastAccessAt: accesses.of(family.members.map((m) => m.userId)),
    },
  };
};

const userFound = (user: UserView, family: FamilyView | undefined, member: MemberView | undefined, accesses: LastAccess): Found => ({
  // Only the order may guess: joining a family is not when the account was created, and the record says `null` too.
  createdAt: user.createdAt ?? member?.createdAt ?? '',
  item: {
    kind: 'user',
    id: user.userId,
    // The name the person sees in the app, as in GetMyContext.
    name: member?.displayName ?? user.displayName,
    email: user.email,
    familyId: family && member ? family.familyId : null,
    familyName: family && member ? family.name : null,
    familyRole: member ? adminFamilyRole(member) : null,
    createdAt: user.createdAt ?? null,
    status: statusOf(user),
    lastAccessAt: accesses.of([user.userId]),
  },
});

/** Most recent first; kind and id break ties, so the order is total and the cursor never skips or repeats. */
const compare = (a: Position, b: Position): number =>
  (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0) ||
  (a.item.kind < b.item.kind ? 1 : a.item.kind > b.item.kind ? -1 : 0) ||
  (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0);

const positionOf = (cursor: string): Position => {
  const token = decodePageToken(cursor);
  if (!token || typeof token.c !== 'string' || typeof token.i !== 'string' || (token.k !== 'user' && token.k !== 'family')) {
    throw new ValidationError('Invalid cursor.');
  }
  return { createdAt: token.c, item: { kind: token.k, id: token.i } };
};

/**
 * QRY-AdminSearchAccounts (RF-BKO-VISAO-001): an e-mail matches only the whole address; anything else matches a user,
 * family or member id, or part of a name. The cursor carries a position, never the term: it travels in the URL.
 */
export const createAdminSearch =
  (directory: Pick<AccountDirectory, 'listAccounts'>) =>
  async (params: AdminSearchParams): Promise<{ items: AdminSearchItem[]; nextCursor: string | null }> => {
    const id = params.term.trim();
    const text = fold(id);
    if (text.length < ADMIN_SEARCH_MIN_TERM) {
      throw new ValidationError(`The term needs at least ${ADMIN_SEARCH_MIN_TERM} characters.`);
    }
    const after = params.cursor ? positionOf(params.cursor) : undefined;
    const byEmail = text.includes('@');
    const email = id.toLowerCase();

    const { families, users, accesses: all } = await directory.listAccounts();
    const accesses = lastAccess(all);
    const familyById = new Map(families.map((f) => [f.familyId, f]));
    const matched: Found[] = [];

    if (params.kind !== 'user' && !byEmail) {
      for (const family of families) {
        if (family.familyId === id || family.members.some((m) => m.memberId === id) || fold(family.name).includes(text)) {
          matched.push(familyFound(family, accesses));
        }
      }
    }
    if (params.kind !== 'family') {
      for (const user of users) {
        const family = user.familyId ? familyById.get(user.familyId) : undefined;
        const member = family?.members.find((m) => m.memberId === user.memberId);
        const matches = byEmail
          ? user.email.toLowerCase() === email
          : user.userId === id ||
            member?.memberId === id ||
            fold(user.displayName).includes(text) ||
            (!!member && fold(member.displayName).includes(text));
        if (matches) matched.push(userFound(user, family, member, accesses));
      }
    }

    const wanted = params.status ?? 'any';
    const rest = matched
      .filter((f) => wanted === 'any' || f.item.status === wanted)
      .sort(compare)
      .filter((f) => !after || compare(f, after) > 0);
    const page = rest.slice(0, ADMIN_SEARCH_PAGE_SIZE);
    const last = page.at(-1);
    return {
      items: page.map((f) => f.item),
      nextCursor:
        last && rest.length > page.length ? encodePageToken({ c: last.createdAt, k: last.item.kind, i: last.item.id }) : null,
    };
  };

export type AdminSearch = ReturnType<typeof createAdminSearch>;
