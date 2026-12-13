// Screen state over TanStack Query: one query per contract, and `useAction` for commands (invalidates the
// module's cache now and once more shortly after, because projections are eventually consistent).

import { useSnackbar } from '@mfp/ui';
import { isHttpError } from '@mfp/web-networking';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { InvalidNameError } from '../../../application/family-use-cases.ts';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import type { MemberItem, MemberProfile, MyContext } from '../../../domain/family.ts';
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
  preview: (token: string) => ['family', 'invite-preview', token] as const,
};

/** `code` of the problem+json (or `network` / `invalid-name`). */
export const problemCode = (error: unknown): string | undefined => {
  if (error instanceof InvalidNameError) return 'invalid-name';
  if (isHttpError(error)) return error.kind === 'http' ? (error.problem?.code ?? String(error.status)) : 'network';
  return undefined;
};

export const httpStatus = (error: unknown): number | undefined => (isHttpError(error) ? error.status : undefined);

export function useMyContext(enabled = true) {
  const { queries } = useFamilyUseCases();
  return useQuery({ queryKey: familyKeys.context, queryFn: ({ signal }) => queries.myContext({ signal }), retry: false, enabled });
}

export function useFamilySummary(familyId: string | undefined) {
  const { queries } = useFamilyUseCases();
  return useQuery({
    queryKey: familyKeys.family(familyId ?? ''),
    queryFn: ({ signal }) => queries.family(familyId as string, { signal }),
    enabled: !!familyId,
  });
}

export function useMembers(familyId: string | undefined) {
  const { queries } = useFamilyUseCases();
  return useQuery({
    queryKey: familyKeys.members(familyId ?? ''),
    queryFn: ({ signal }) => queries.members(familyId as string, { signal }),
    enabled: !!familyId,
  });
}

/** Pending invites: admins only (ListPendingInvites answers 403 to others). */
export function usePendingInvites(familyId: string | undefined, isAdmin: boolean) {
  const { queries } = useFamilyUseCases();
  return useQuery({
    queryKey: familyKeys.invites(familyId ?? ''),
    queryFn: ({ signal }) => queries.pendingInvites(familyId as string, { signal }),
    enabled: !!familyId && isAdmin,
  });
}

export function useMemberProfile(familyId: string | undefined, memberId: string) {
  const { queries } = useFamilyUseCases();
  return useQuery({
    queryKey: familyKeys.profile(familyId ?? '', memberId),
    queryFn: ({ signal }) => queries.memberProfile(familyId as string, memberId, { signal }),
    enabled: !!familyId,
    retry: false,
  });
}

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
/** When the read model is refetched after a command: now, then while the projection catches up. */
export const SETTLE_DELAYS_MS: readonly number[] = [800, 3000];

export interface ActionOptions<A extends unknown[]> {
  /**
   * Writes the result the command already guarantees into the cache, so the screen shows it at once. The cache is then
   * refetched only after the delays (an immediate refetch would bring back the old projection and undo it).
   */
  readonly optimistic?: (client: QueryClient, ...args: A) => void;
}

export function useAction<A extends unknown[], R>(
  perform: (...args: A) => Promise<R>,
  /** Runs right after success, before the cache is refreshed (e.g. to navigate away from a screen that is about to vanish). */
  onSuccess?: (result: R, client: QueryClient) => void,
  options?: ActionOptions<A>,
): Action<A, R> {
  const optimistic = options?.optimistic;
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
        const result = await perform(...args);
        onSuccess?.(result, client);
        if (optimistic) optimistic(client, ...args);
        else await client.invalidateQueries({ queryKey: familyKeys.all });
        // With an optimistic write, only the last refetch: an early one could still bring the old projection back.
        for (const delay of optimistic ? SETTLE_DELAYS_MS.slice(-1) : SETTLE_DELAYS_MS) setTimeout(() => void client.invalidateQueries({ queryKey: familyKeys.all }), delay);
        return { ok: true, value: result };
      } catch (caught) {
        setError(caught);
        return { ok: false, error: caught };
      } finally {
        setBusy(false);
      }
    },
    [perform, onSuccess, optimistic, client, snackbar],
  );
  return { run, busy, error, reset: () => setError(null) };
}

const LEFT_FAMILY = ['family-left'] as const;

/**
 * After leaving the family: the context has no family until the projection catches up, and "Criar sua família"
 * shows which family was left (RF-IDF-FAMILIA-008), whichever redirect gets there first.
 */
export const forgetFamily = (client: QueryClient, leftFamilyName: string): void => {
  client.setQueryData(LEFT_FAMILY, leftFamilyName);
  client.setQueryData<MyContext>(familyKeys.context, (old) => (old ? { ...old, family: null, guardianOf: [] } : old));
};

export const leftFamilyName = (client: QueryClient): string | undefined => client.getQueryData<string>(LEFT_FAMILY);

/**
 * A member's new display name, written into the profile and the member list right after CMD-UpdateMemberProfile
 * answers (RF-IDF-MEMBRO-009): the projection may still hold the old name for a moment.
 */
export const writeMemberName = (client: QueryClient, familyId: string, memberId: string, displayName: string): void => {
  client.setQueryData<MemberProfile>(familyKeys.profile(familyId, memberId), (old) => (old ? { ...old, displayName } : old));
  client.setQueryData<ReadonlyArray<MemberItem>>(familyKeys.members(familyId), (old) =>
    old ? old.map((m) => (m.memberId === memberId ? { ...m, displayName } : m)) : old,
  );
};
