import { useInfiniteQuery } from '@tanstack/react-query';
import { useUsersFamiliesDependencies } from '../../../di/users-families-dependencies.tsx';
import type { Reason } from '../../../domain/reason.ts';
import type { EventType, TimelineOwner } from '../../../domain/timeline.ts';

/** `reason`: the one the record was opened with. */
export function useTimeline(owner: TimelineOwner, reason: Reason, type: EventType | null) {
  const { timeline } = useUsersFamiliesDependencies();
  return useInfiniteQuery({
    queryKey: ['users-families', 'timeline', owner, reason, type],
    queryFn: ({ pageParam, signal }) => timeline.read(owner, reason, { type, cursor: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Every request is a record in the audit trail: only the operator's own action asks again.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
