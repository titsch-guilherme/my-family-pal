import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { useAuditDependencies } from '../../../di/audit-dependencies.tsx';
import { criteriaOf, isPlatformAdmin, type AuditFilter, type Reason } from '../../../domain/audit-trail.ts';

export function useAuditEvents(filter: AuditFilter) {
  const { trail } = useAuditDependencies();
  return useInfiniteQuery({
    queryKey: ['audit-trail', filter],
    queryFn: ({ pageParam, signal }) => trail.search(criteriaOf(filter, new Date()), { cursor: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // Each search is an event of the trail: only the operator starts one.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

/** Only the platform administrator may list the operators; the others pick among those of the events. */
export function useAuditOperators() {
  const { trail, roles } = useAuditDependencies();
  return useQuery({ queryKey: ['audit-operators'], queryFn: ({ signal }) => trail.operators({ signal }), enabled: isPlatformAdmin(roles), staleTime: Infinity });
}

export function useExportAuditTrail() {
  const { exportTrail } = useAuditDependencies();
  return useMutation({
    mutationFn: ({ filter, reason }: { readonly filter: AuditFilter; readonly reason: Reason }) => exportTrail(filter, reason),
    onSuccess: ({ url, fileName }) => {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.rel = 'noreferrer';
      link.click();
    },
  });
}
