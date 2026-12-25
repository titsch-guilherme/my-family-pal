import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useUsersFamiliesDependencies } from '../../../di/users-families-dependencies.tsx';
import { useUsersFamiliesHost } from '../../../di/users-families-host.tsx';
import type { Reason } from '../../../domain/reason.ts';
import type { FamilyRecord, UserRecord } from '../../../domain/records.ts';

export interface OpenedRecord<T> {
  /** `null` until the operator says why, and again after 30 minutes. */
  readonly reason: Reason | null;
  readonly give: (reason: Reason) => void;
  readonly result: UseQueryResult<T | null>;
}

/** `relatedOf`: the ids of the same family the reason also opens. */
function useRecord<T>(kind: string, id: string, read: (reason: Reason, signal: AbortSignal) => Promise<T | null>, relatedOf: (record: T) => readonly string[]): OpenedRecord<T> {
  const { reasons } = useUsersFamiliesHost();
  const [, redraw] = useState(0);
  const reason = reasons.current(id);
  const result = useQuery({
    // With the reason: a new one is a new opening for the audit trail, never the answer of the previous one.
    queryKey: ['users-families', kind, id, reason],
    queryFn: ({ signal }) => read(reason as Reason, signal),
    enabled: reason !== null,
    // Every request is a record in the audit trail: opening the page asks once, and nothing asks again on its own.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const { data } = result;
  useEffect(() => {
    if (data) reasons.share(id, relatedOf(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `relatedOf` only depends on the record
  }, [data, id, reasons]);
  return {
    reason,
    result,
    give: (given) => {
      reasons.give(id, given);
      redraw((n) => n + 1);
    },
  };
}

export function useUserRecord(id: string): OpenedRecord<UserRecord> {
  const { records } = useUsersFamiliesDependencies();
  return useRecord('user', id, (reason, signal) => records.user(id, reason, { signal }), (user) => (user.family ? [user.family.id] : []));
}

export function useFamilyRecord(id: string): OpenedRecord<FamilyRecord> {
  const { records } = useUsersFamiliesDependencies();
  return useRecord('family', id, (reason, signal) => records.family(id, reason, { signal }), (family) => family.members.flatMap((m) => (m.account ? [m.account.userId] : [])));
}
