import { useQuery } from '@tanstack/react-query';
import { useUsersFamiliesDependencies } from '../../../di/users-families-dependencies.tsx';
import type { Reason } from '../../../domain/reason.ts';
import type { RevealTarget } from '../../../domain/reveal.ts';

/** A reveal reaches each service by an event, a moment later: asks again every second, for a while. */
const RETRY_MS = 1_000;
const MAX_RETRIES = 15;

class StillHiddenError extends Error {}
const revealed = <T>(data: T | null): T => {
  if (data === null) throw new StillHiddenError('still hidden');
  return data;
};

// Every request is a record in the audit trail: beyond the retries, only the operator's own action asks again.
const ONCE = { staleTime: Infinity, refetchOnWindowFocus: false, refetchOnReconnect: false } as const;
const UNTIL_REVEALED = { ...ONCE, retry: (count: number, error: Error) => error instanceof StillHiddenError && count < MAX_RETRIES, retryDelay: RETRY_MS } as const;

/** `until`: of the reveal still open in this tab. Before it nothing sensitive is asked for. */
export function useMemberData(target: RevealTarget, reason: Reason, until: Date | null) {
  const { memberData } = useUsersFamiliesDependencies();
  const enabled = until !== null;
  const key = [target, reason, until?.getTime()] as const;
  return {
    family: useQuery({
      ...ONCE,
      queryKey: ['users-families', 'family-nutrition', target, reason],
      queryFn: async ({ signal }) => (await memberData.nutrition(target, reason, signal)).family,
    }),
    nutrition: useQuery({
      ...UNTIL_REVEALED,
      enabled,
      queryKey: ['users-families', 'nutrition', ...key],
      queryFn: async ({ signal }) => revealed((await memberData.nutrition(target, reason, signal)).health),
    }),
    health: useQuery({
      ...UNTIL_REVEALED,
      enabled,
      queryKey: ['users-families', 'health', ...key],
      queryFn: async ({ signal }) => revealed(await memberData.health(target, reason, signal)),
    }),
  };
}
