// Screen state over TanStack Query: one query per contract, and `useAction` for commands (invalidates the
// module's cache now and once more shortly after, because projections are eventually consistent).

import { useSnackbar } from '@mfp/ui';
import { isHttpError, retryThrottled, tellMyFamily } from '@mfp/web-networking';
import { useQuery, useQueryClient, type Query, type QueryClient, type QueryKey } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { InvalidNameError } from '../../../application/family-use-cases.ts';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import { CURRENT_TERMS_VERSION } from '../../../domain/family.ts';
import type { InviteLink, MemberItem, MemberProfile, MyContext, PendingInvite } from '../../../domain/family.ts';
import type { TrainingDefaults } from '../../../domain/training-defaults.ts';
import { t } from './texts.ts';

/** An action tried without connection: nothing was sent and nothing is queued (RN-APP-DADOS-005). */
export class OfflineError extends Error {
  constructor() {
    super('offline');
  }
}

export const familyKeys = {
  all: ['family'] as const,
  context: ['family', 'context'] as const,
  family: (familyId: string) => ['family', familyId, 'summary'] as const,
  members: (familyId: string) => ['family', familyId, 'members'] as const,
  invites: (familyId: string) => ['family', familyId, 'invites'] as const,
  profile: (familyId: string, memberId: string) => ['family', familyId, 'profile', memberId] as const,
  training: (familyId: string, memberId: string) => ['family', familyId, 'training', memberId] as const,
  preview: (token: string) => ['family', 'invite-preview', token] as const,
};

/** `code` of the problem+json (or `network` / `invalid-name`). */
export const problemCode = (error: unknown): string | undefined => {
  if (error instanceof InvalidNameError) return 'invalid-name';
  if (isHttpError(error)) return error.kind === 'http' ? (error.problem?.code ?? String(error.status)) : 'network';
  return undefined;
};

/** The version of the terms in force, which the service tells in the 404 of who has no account yet (DIV-2765). */
export const termsWithoutAccount = (error: unknown): string => (isHttpError(error) && error.problem?.currentTermsVersion) || CURRENT_TERMS_VERSION;

export const httpStatus = (error: unknown): number | undefined => (isHttpError(error) ? error.status : undefined);

/**
 * The family a command has just put the viewer in (or `null`, out of any), until the context projection says the same.
 * CMD-CreateFamily and CMD-LeaveFamily answer before GetMyContext catches up: for a moment it still gives the family
 * just left, or none. Taken as read, that sent the person back to "Criar sua família" or listed the members of the
 * family that no longer exists, whose profiles then answered "Membro não encontrado" (E2E journey 01, 2026-12-14).
 */
const expectedFamily = new WeakMap<QueryClient, { readonly familyId: string | null; readonly until: number }>();
const EXPECTED_FAMILY_MS = 30_000;
const EXPECTED_FAMILY_RETRY_MS = 1_500;

const expectFamily = (client: QueryClient, familyId: string | null): void => {
  expectedFamily.set(client, { familyId, until: Date.now() + EXPECTED_FAMILY_MS });
};

/** The family the context last gave on this page. */
const lastFamily = new WeakMap<QueryClient, string | null>();

/**
 * Drops the reads this module has of another family and, when a read of the context says it (`askedAt`: when it was asked),
 * tells the page, where the shell drops the rest. What is only in the cache is not told: it may be from before a change that
 * another module read first, or an answer that is behind. A command of this page tells it by itself.
 */
const noteFamily = (client: QueryClient, familyId: string | null, askedAt?: number): void => {
  if (askedAt !== undefined) tellMyFamily({ familyId, askedAt });
  const before = lastFamily.get(client);
  lastFamily.set(client, familyId);
  if (before && before !== familyId) forgetOtherFamilies(client, familyId);
};

export function useMyContext(enabled = true) {
  const { queries } = useFamilyUseCases();
  const client = useQueryClient();
  const result = useQuery({
    queryKey: familyKeys.context,
    queryFn: async ({ signal }) => {
      const askedAt = performance.now();
      const fresh = await queries.myContext({ signal });
      const familyId = fresh.family?.familyId ?? null;
      const expected = expectedFamily.get(client);
      if (!expected || Date.now() > expected.until || familyId === expected.familyId) {
        expectedFamily.delete(client);
        // Before the answer reaches any screen: no other module draws the family of before for one more moment.
        if (!signal.aborted) noteFamily(client, familyId, askedAt);
        return fresh;
      }
      // The projection is behind the command: what the command guaranteed stays, and the read is tried again soon.
      setTimeout(() => void client.invalidateQueries({ queryKey: familyKeys.context }), EXPECTED_FAMILY_RETRY_MS);
      return client.getQueryData<MyContext>(familyKeys.context) ?? fresh;
    },
    retry: retryThrottled,
    enabled,
    staleTime: FRESH,
  });
  // The family a command of this page wrote in the cache (`forgetFamily`, `enterFamily`).
  const familyId = result.data ? (result.data.family?.familyId ?? null) : undefined;
  useEffect(() => {
    if (familyId !== undefined) noteFamily(client, familyId);
  }, [client, familyId]);
  return result;
}

/**
 * Until when the read models may still be behind a command of this visit. A screen opened in that window can be
 * refused by a read that has not caught up (E2E journey 03 against dev, 2026-12-14: "Você não tem acesso a esta
 * família" on the list opened right after creating the family, with nothing left to read it again). In the window a
 * refused read is tried again with the waits of SETTLE_DELAYS_MS, and the screen stays loading; outside it the
 * error shows at once, as before.
 */
const settlingUntil = new WeakMap<QueryClient, number>();

const whileSettling = (client: QueryClient) => {
  const settling = () => Date.now() < (settlingUntil.get(client) ?? 0);
  // Outside the window the app's own policy stays (web-runtime: a server error or a dropped connection is tried again).
  const defaults = client.getDefaultOptions().queries ?? {};
  return {
    retry: (failures: number, error: Error): boolean => {
      if (settling()) return failures < SETTLE_DELAYS_MS.length;
      const fallback = defaults.retry;
      if (typeof fallback === 'function') return fallback(failures, error);
      if (typeof fallback === 'number') return failures < fallback;
      return fallback ?? false;
    },
    retryDelay: (failures: number, error: Error): number => {
      if (settling()) return SETTLE_DELAYS_MS[Math.min(failures, SETTLE_DELAYS_MS.length) - 1] ?? 1000;
      const fallback = defaults.retryDelay;
      if (typeof fallback === 'function') return fallback(failures, error);
      return typeof fallback === 'number' ? fallback : Math.min(1000 * 2 ** (failures - 1), 30_000);
    },
  };
};

/**
 * A command refused because the viewer is no longer a member (removed by an administrator while the app was open): the
 * context is read again, as every screen does when it opens, and with no family in it the screens go to "Criar sua
 * família", which says which family it was (RF-IDF-FAMILIA-006 C01). Not while the read models catch up with a command
 * of this visit (`whileSettling`).
 */
const lostAccess = (client: QueryClient, error: unknown): void => {
  if (problemCode(error) !== 'not-a-family-member' || Date.now() < (settlingUntil.get(client) ?? 0)) return;
  void client.invalidateQueries({ queryKey: familyKeys.context });
};

export function useFamilySummary(familyId: string | undefined) {
  const { queries } = useFamilyUseCases();
  const client = useQueryClient();
  return useQuery({
    ...whileSettling(client),
    queryKey: familyKeys.family(familyId ?? ''),
    queryFn: ({ signal }) => queries.family(familyId as string, { signal }),
    enabled: !!familyId,
    staleTime: FRESH,
  });
}

export function useMembers(familyId: string | undefined) {
  const { queries } = useFamilyUseCases();
  const client = useQueryClient();
  const result = useQuery({
    queryKey: familyKeys.members(familyId ?? ''),
    queryFn: ({ signal }) => queries.members(familyId as string, { signal }),
    ...whileSettling(client),
    enabled: !!familyId,
    staleTime: heldFresh,
  });
  const { data, dataUpdatedAt } = result;
  useEffect(() => {
    if (familyId && data) for (const member of data) syncViewerRole(client, familyId, member, dataUpdatedAt);
  }, [client, familyId, data, dataUpdatedAt]);
  return result;
}

/** Pending invites: admins only (ListPendingInvites answers 403 to others). */
export function usePendingInvites(familyId: string | undefined, isAdmin: boolean) {
  const { queries } = useFamilyUseCases();
  const client = useQueryClient();
  return useQuery({
    ...whileSettling(client),
    queryKey: familyKeys.invites(familyId ?? ''),
    queryFn: ({ signal }) => queries.pendingInvites(familyId as string, { signal }),
    enabled: !!familyId && isAdmin,
    staleTime: FRESH,
  });
}

/**
 * Reads again the profile open beside the list. On the wide window the refresh button sits on the list, and the
 * profile is another query: without this the list said "linked" while the open profile kept the old state.
 */
export function useRefetchOpenProfiles(familyId: string | undefined) {
  const client = useQueryClient();
  return useCallback(() => {
    if (familyId) void client.invalidateQueries({ queryKey: [...familyKeys.all, familyId, 'profile'] });
  }, [client, familyId]);
}

export function useMemberProfile(familyId: string | undefined, memberId: string) {
  const { queries } = useFamilyUseCases();
  const client = useQueryClient();
  const result = useQuery({
    queryKey: familyKeys.profile(familyId ?? '', memberId),
    queryFn: ({ signal }) => queries.memberProfile(familyId as string, memberId, { signal }),
    enabled: !!familyId,
    // No `retry` here: the profile follows the app's rule for a failed read (twice more, never for a refusal such
    // as 403 or 404), like the other reads.
    staleTime: heldFresh,
  });
  const { data, dataUpdatedAt } = result;
  useEffect(() => {
    if (familyId && data) syncMember(client, familyId, data, dataUpdatedAt);
  }, [client, familyId, data, dataUpdatedAt]);
  return result;
}

/** The training defaults of a member (RF-SAU-TREINO-019), read while a screen shows them. */
export function useTrainingDefaults(familyId: string | undefined, memberId: string | undefined, enabled = true) {
  const { queries } = useFamilyUseCases();
  return useQuery({
    queryKey: familyKeys.training(familyId ?? '', memberId ?? ''),
    queryFn: ({ signal }) => queries.trainingDefaults(familyId as string, memberId as string, { signal }),
    enabled: enabled && !!familyId && !!memberId,
    staleTime: heldFresh,
  });
}

/** What CMD-SetTrainingDefaults just saved, shown at once and kept while the projection is behind (RN-APP-DADOS-008). */
export const writeTrainingDefaults = (client: QueryClient, familyId: string, memberId: string, defaults: TrainingDefaults): void => {
  client.setQueryData<TrainingDefaults>(familyKeys.training(familyId, memberId), defaults);
  holdFresh(client, familyKeys.training(familyId, memberId));
};

/**
 * The family read models refetch whenever a screen opens (the cached data shows meanwhile, RN-APP-DADOS-002): another
 * adult may have changed roles or names since (manual test of 2026-12-13, B9).
 */
const FRESH = 0;

/**
 * Queries an optimistic write just filled, and until when they stay fresh. With `FRESH` (0), a screen mount or a window
 * focus inside the settle window refetched the lagging projection and brought the old name back over the optimistic
 * write (B4 undone by B9); the settle refetch of `useAction` invalidates them, so it still runs.
 */
const held = new WeakMap<object, number>();

const heldFresh = (query: object): number => Math.max((held.get(query) ?? 0) - Date.now(), FRESH);

const holdFresh = (client: QueryClient, queryKey: QueryKey): void => {
  const query = client.getQueryCache().find({ queryKey, exact: true });
  if (query) held.set(query, Date.now() + SETTLE_DELAYS_MS.reduce((sum, ms) => sum + ms, 0));
};

/**
 * A profile just read is newer than the cached member list: the list takes its role, name and status. When it is the
 * viewer, the viewer's own role follows too (B9: promoted, the list said Admin but the admin actions were missing;
 * demoted, the list kept saying Admin while the profile said Member).
 */
const syncMember = (client: QueryClient, familyId: string, fresh: MemberItem, at: number): void => {
  const membersState = client.getQueryState(familyKeys.members(familyId));
  if (!membersState || membersState.dataUpdatedAt <= at) {
    client.setQueryData<ReadonlyArray<MemberItem>>(familyKeys.members(familyId), (old) =>
      old?.some((m) => m.memberId === fresh.memberId && (m.role !== fresh.role || m.displayName !== fresh.displayName || m.status !== fresh.status))
        ? old.map((m) => (m.memberId === fresh.memberId ? { ...m, role: fresh.role, displayName: fresh.displayName, status: fresh.status } : m))
        : old,
    );
  }
  syncViewerRole(client, familyId, fresh, at);
};

/** The viewer's role in the cached context follows a newer read of the viewer's own member. */
const syncViewerRole = (client: QueryClient, familyId: string, fresh: MemberItem, at: number): void => {
  const context = client.getQueryData<MyContext>(familyKeys.context);
  const contextAt = client.getQueryState(familyKeys.context)?.dataUpdatedAt ?? 0;
  const family = context?.family;
  if (!family || family.familyId !== familyId || family.memberId !== fresh.memberId || family.role === fresh.role || contextAt > at) return;
  client.setQueryData<MyContext>(familyKeys.context, { ...context, family: { ...family, role: fresh.role } });
  // The summary (admins) and the invites (admins only) depend on the role.
  void client.invalidateQueries({ queryKey: familyKeys.family(familyId) });
  void client.invalidateQueries({ queryKey: familyKeys.invites(familyId) });
};

export function useInvitePreview(token: string) {
  const { queries } = useFamilyUseCases();
  return useQuery({ queryKey: familyKeys.preview(token), queryFn: ({ signal }) => queries.invitePreview(token, { signal }), staleTime: 0 });
}

export type Outcome<R> = { readonly ok: true; readonly value: R } | { readonly ok: false; readonly error: unknown };

export interface Action<A extends unknown[], R> {
  readonly run: (...args: A) => Promise<Outcome<R>>;
  readonly busy: boolean;
  readonly error: unknown;
  readonly reset: () => void;
}

/** Runs a command; errors stay in `error` (the screen shows them) and in the outcome. */
/** After a command, the waits before each new read while no read has shown the change (DEC-372, as in the app do iOS). */
export const SETTLE_DELAYS_MS: readonly number[] = [1000, 2000, 4000, 8000];

type Shown = Map<string, { readonly key: QueryKey; readonly data: unknown; readonly json: string }>;

/** What the module's queries hold, to tell a read that brought the change from one that is still behind. */
const shownBy = (client: QueryClient): Shown =>
  new Map(
    client
      .getQueriesData({ queryKey: familyKeys.all })
      .filter(([, data]) => data !== undefined)
      .map(([key, data]) => [JSON.stringify(key), { key, data, json: JSON.stringify(data) }]),
  );

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * The queries of this module and the ones of other modules that hold the members (`meta.household`, as the "De quem são"
 * picker of Saúde). Whoever was just added shows there too, even when the person goes there before the projection has it.
 */
const holdsMembers = (query: Query): boolean => query.meta?.['household'] === true;
const readsFamily = (query: Query): boolean => query.queryKey[0] === familyKeys.all[0] || holdsMembers(query);

/**
 * Reads the module again while the projection catches up (review of PR 141 and PR 146: no fixed waits).
 * - Without an optimistic write: one read now; while no read differs from what was on screen before the command,
 *   another after each wait. After the read that shows the change comes one more, a wait later: a command changes
 *   several read models and they do not arrive together (E2E journey 03 against dev, 2026-12-14: the context had the
 *   new family and the reads stopped). A query in error keeps the reads going. With the projection up to date it is
 *   two reads.
 * - The reads stop when no screen that shows the family is open any more (review of PR 147); a screen opened after that,
 *   still inside the window, tries its own refused reads again (`whileSettling`).
 * - With an optimistic write (`written`): the first read comes after the first wait. A read that still brings what
 *   was there before the command is shown with the write applied again, and the next wait follows; the first read
 *   that brings something else is the projection, and it stays. After the last wait the read stays whatever it is.
 * - Away from the module its own queries are not read, so they tell nothing: the reads go on while a screen open in
 *   another module still holds the members of before the command.
 */
const settle = async (client: QueryClient, before: Shown, written: Shown | null, versioned = false): Promise<void> => {
  const read = () => client.invalidateQueries({ predicate: readsFamily });
  // ADR-0078: the command said which versions it wrote, and every read of the family waits for them in the gateway. One
  // read is exact, whatever else changed meanwhile; nothing is guessed by time. Only a screen of another module that
  // holds the members (Saúde) reads another projection and still needs the waits below.
  if (versioned && !client.getQueryCache().findAll({ predicate: holdsMembers }).some((query) => query.getObserversCount() > 0)) {
    void read();
    return;
  }
  const queries = () => client.getQueryCache().findAll({ queryKey: familyKeys.all });
  const failing = () => queries().some((query) => query.state.status === 'error');
  const watched = () => client.getQueryCache().findAll({ predicate: readsFamily }).some((query) => query.getObserversCount() > 0);
  const holders = () => client.getQueryCache().findAll({ predicate: holdsMembers });
  const held = new Map(holders().map((query) => [query.queryHash, JSON.stringify(query.state.data)]));
  const heldBehind = () => holders().some((query) => query.getObserversCount() > 0 && (held.get(query.queryHash) ?? JSON.stringify(query.state.data)) === JSON.stringify(query.state.data));
  settlingUntil.set(client, Date.now() + SETTLE_DELAYS_MS.reduce((sum, delay) => sum + delay, 0));
  if (!written) await read();
  void (async () => {
    let seen = false;
    // Once the family showed the command, the reads that go on are only for who holds the members (Saúde): writing the
    // command's result again would bring back a value the person has since changed or undone.
    let caughtUp = false;
    for (const [index, delay] of SETTLE_DELAYS_MS.entries()) {
      if (index > 0 && !watched()) return;
      if (!written) {
        if (seen && !failing() && !heldBehind()) return;
        const now = shownBy(client);
        seen = seen || [...before].some(([key, was]) => now.has(key) && now.get(key)!.json !== was.json);
      }
      await wait(delay);
      await read();
      if (!written) continue;
      const got = shownBy(client);
      const behind = [...written].filter(([key, mine]) => before.get(key)?.json !== mine.json && got.get(key)?.json === before.get(key)?.json);
      caughtUp ||= behind.length === 0;
      if ((caughtUp && !heldBehind()) || index === SETTLE_DELAYS_MS.length - 1) return;
      if (!caughtUp) for (const [, mine] of behind) client.setQueryData(mine.key, mine.data);
    }
  })();
};

export interface ActionOptions<A extends unknown[], R = unknown> {
  /**
   * Writes the result the command already guarantees into the cache, so the screen shows it at once. The cache is then
   * refetched only after the delays (an immediate refetch would bring back the old projection and undo it).
   */
  readonly optimistic?: (client: QueryClient, ...args: A) => void;
  /**
   * Like `optimistic`, with what the service answered (the id of what it created): the screens that show the item get
   * it at once, and the settle reads keep it until the read model has it (RN-APP-DADOS-008, RF-APP-DADOS-006).
   */
  readonly saved?: (client: QueryClient, result: R, ...args: A) => void;
  /**
   * The command ends the account, so nothing is read again: the reads would be refused, and waiting for them kept the
   * person signed in, on the screens of an account that no longer exists (DIV-553).
   */
  readonly endsAccount?: boolean;
}

export function useAction<A extends unknown[], R>(
  perform: (...args: A) => Promise<R>,
  /** Runs right after success, before the cache is refreshed (e.g. to navigate away from a screen that is about to vanish). */
  onSuccess?: (result: R, client: QueryClient) => void,
  options?: ActionOptions<A, R>,
): Action<A, R> {
  const optimistic = options?.optimistic;
  const saved = options?.saved;
  const endsAccount = options?.endsAccount ?? false;
  const { versionedCommands } = useFamilyUseCases();
  const client = useQueryClient();
  const snackbar = useSnackbar();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const run = useCallback(
    async (...args: A): Promise<Outcome<R>> => {
      // RF-APP-DADOS-004: family actions need the connection; offline they say so and nothing is queued.
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        snackbar({ text: t.data.offlineAction });
        return { ok: false, error: new OfflineError() };
      }
      setBusy(true);
      setError(null);
      try {
        const before = shownBy(client);
        const versionedBefore = versionedCommands();
        const result = await perform(...args);
        onSuccess?.(result, client);
        if (optimistic) optimistic(client, ...args);
        if (saved) saved(client, result, ...args);
        if (!endsAccount) await settle(client, before, optimistic || saved ? shownBy(client) : null, versionedCommands() > versionedBefore);
        return { ok: true, value: result };
      } catch (caught) {
        setError(caught);
        lostAccess(client, caught);
        return { ok: false, error: caught };
      } finally {
        setBusy(false);
      }
    },
    [perform, onSuccess, optimistic, saved, endsAccount, client, snackbar, versionedCommands],
  );
  return { run, busy, error, reset: () => setError(null) };
}

const LEFT_FAMILY = ['family-left'] as const;

/**
 * The reads of this module that name a family other than `current`: the other modules lose theirs with
 * `forgetFamilyStorage`, which does not reach here because the screen that leaves the family is still reading it.
 */
const ofAFamily: ReadonlySet<unknown> = new Set(['summary', 'members', 'invites', 'profile', 'training']);
export const forgetOtherFamilies = (client: QueryClient, current: string | null): void =>
  client.removeQueries({ queryKey: familyKeys.all, predicate: ({ queryKey }) => ofAFamily.has(queryKey[2]) && queryKey[1] !== current });

/** Another family took the place of the one that was left: "Criar sua família" has nothing to say of it any more. */
export const forgetLeftFamilyName = (client: QueryClient): void => client.removeQueries({ queryKey: LEFT_FAMILY });

/**
 * After leaving the family: the context has no family until the projection catches up, and "Criar sua família"
 * shows which family was left (RF-IDF-FAMILIA-008), whichever redirect gets there first.
 */
export const forgetFamily = (client: QueryClient, leftFamilyName: string): void => {
  client.setQueryData(LEFT_FAMILY, leftFamilyName);
  client.setQueryData<MyContext>(familyKeys.context, (old) => (old ? { ...old, family: null, guardianOf: [] } : old));
  expectFamily(client, null);
  // Before the next read of the context says it: this page did it, and "Criar sua família" still names the family.
  tellMyFamily({ familyId: null });
};

/**
 * After creating the family (RF-IDF-FAMILIA-001): the context has the new family at once, with the person as its
 * administrator, whatever the projection still says.
 */
export const enterFamily = (client: QueryClient, created: { readonly familyId: string; readonly memberId: string }, name: string): void => {
  client.removeQueries({ queryKey: LEFT_FAMILY });
  client.setQueryData<MyContext>(familyKeys.context, (old) =>
    old ? { ...old, removedFromFamilyName: undefined, family: { familyId: created.familyId, name, memberId: created.memberId, kind: 'adult', role: 'admin' }, guardianOf: [] } : old,
  );
  expectFamily(client, created.familyId);
  tellMyFamily({ familyId: created.familyId });
};

/** The family the person is no longer in: the one just left here, or the one someone else removed them from. */
export const leftFamilyName = (client: QueryClient, context: MyContext | undefined): string | undefined =>
  client.getQueryData<string>(LEFT_FAMILY) ?? context?.removedFromFamilyName;

/**
 * A member's new display name, written into the profile and the member list right after CMD-UpdateMemberProfile
 * answers (RF-IDF-MEMBRO-009): the projection may still hold the old name for a moment.
 */
export const writeMemberName = (client: QueryClient, familyId: string, memberId: string, displayName: string): void => {
  client.setQueryData<MemberProfile>(familyKeys.profile(familyId, memberId), (old) => (old ? { ...old, displayName } : old));
  client.setQueryData<ReadonlyArray<MemberItem>>(familyKeys.members(familyId), (old) =>
    old ? old.map((m) => (m.memberId === memberId ? { ...m, displayName } : m)) : old,
  );
  holdFresh(client, familyKeys.profile(familyId, memberId));
  holdFresh(client, familyKeys.members(familyId));
};

/**
 * The invite the service just answered (CMD-CreateAccountLinkInvite, CMD-RenewInvite), in the cached invites at once:
 * the profile shows it pending, and the settle reads of `useAction` keep it while the projection still lacks it. A
 * change of another command arriving first no longer ends the wait (E2E journey 03 against dev, 2026-12-16).
 */
export const writeInvite = (client: QueryClient, familyId: string, invitedName: string, link: InviteLink): void => {
  const sent: PendingInvite = { inviteId: link.inviteId, type: link.type, targetMemberId: link.memberId, invitedName, state: 'open', expiresAt: link.expiresAt };
  client.setQueryData<ReadonlyArray<PendingInvite>>(familyKeys.invites(familyId), (old) =>
    old ? [...old.filter((i) => i.targetMemberId !== sent.targetMemberId || i.type !== sent.type), sent] : old,
  );
  holdFresh(client, familyKeys.invites(familyId));
};

/**
 * A member the service just confirmed (CMD-AddDependent, or the pending adult of CMD-CreateInvite), added to the cached
 * member list in the place the read gives new members (the end), so Família shows them on the way back, without the
 * skeleton or a stale list (RF-APP-DADOS-006 C02, RN-APP-DADOS-008). The settle reads of `useAction` keep it while the
 * projection still lacks it. A list never read stays unread: the screen reads it when it opens.
 */
export const writeNewMember = (client: QueryClient, familyId: string, created: MemberItem): void => {
  client.setQueryData<ReadonlyArray<MemberItem>>(familyKeys.members(familyId), (old) =>
    old && !old.some((m) => m.memberId === created.memberId) ? [...old, created] : old,
  );
  holdFresh(client, familyKeys.members(familyId));
};
