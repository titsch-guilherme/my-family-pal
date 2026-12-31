// Screen state of the connected calendars over TanStack Query: what is connected, the commands over it and the reading
// that a person asks for.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCalendarDependencies } from '../../../di/calendar-dependencies.tsx';
import { agendasOn, oldestSync, type Connections } from '../../../domain/agendas.ts';
import { AgendaRefusedError, type AgendaRefusal, type AgendasGateway } from '../../../domain/agendas-gateway.ts';
import type { FamilyContext } from '../../../domain/calendar.ts';
import { t } from './texts.ts';
import { keys, REFRESH_EVERY_MS } from './use-calendar.ts';

/** One just turned on is read in a few seconds: until then the screen looks more often. */
const FIRST_READING_MS = 4_000;

/** Only adults see what is connected (QRY-ListCalendarConnections). */
export function useConnections(context: FamilyContext | null | undefined) {
  const { gateway } = useCalendarDependencies();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: keys.agendas(familyId),
    queryFn: ({ signal }) => gateway.listConnections({ familyId }, { signal }),
    enabled: context?.isAdult === true,
    staleTime: 0,
    refetchInterval: ({ state }) => (agendasOn(state.data).some((a) => !a.lastSyncedAt && !a.problem) ? FIRST_READING_MS : REFRESH_EVERY_MS),
  });
}

/** Runs a command and reads the calendar and the connections again. */
export function useAgendaCommand({ familyId }: FamilyContext) {
  const { gateway } = useCalendarDependencies();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (run: (gateway: AgendasGateway, familyId: string) => Promise<void>) => run(gateway, familyId),
    // Also when it failed: a part of it may have been saved.
    onSettled: () => void client.invalidateQueries({ queryKey: keys.family(familyId), predicate: ({ queryKey }) => queryKey[2] !== 'edit' }),
  });
}

const REFUSED: Readonly<Record<AgendaRefusal, () => string>> = {
  notACalendar: () => t.agendas.notACalendar,
  linkNotAllowed: () => t.agendas.linkNotAccepted,
  linkTooLarge: () => t.agendas.linkTooLarge,
  linkUnreachable: () => t.agendas.linkUnreachable,
  limit: () => t.agendas.limit,
  accountLimit: () => t.agendas.accountLimit,
  expired: () => t.agendas.expired,
  permissionMissing: () => t.agendas.missingBody,
  wrongAccount: () => t.agendas.wrongAccount,
  gone: () => t.agendas.gone,
};
export const refusalText = (error: unknown): string => (error instanceof AgendaRefusedError ? REFUSED[error.reason]() : t.common.network);

const POLL_MS = 1_500;
const POLLS = 6;
/** The service reads a calendar at most once a minute. */
const RECENT_MS = 60_000;

/** Asks for a reading of the connected calendars and waits a little for it. @returns the time of the last one, `null` without any (RF-TAR-AGENDA-004 C03). */
export function useRefreshAgendas(context: FamilyContext | null | undefined, connections: Connections | undefined) {
  const { gateway, now } = useCalendarDependencies();
  const client = useQueryClient();
  return async (): Promise<string | null> => {
    const familyId = context?.familyId ?? '';
    const before = oldestSync(agendasOn(connections));
    if (!context?.isAdult || agendasOn(connections).length === 0) return null;
    await gateway.refreshAgendas({ familyId });
    if (before && Math.abs(now().getTime() - Date.parse(before)) < RECENT_MS) return before;
    let last = before;
    for (let i = 0; i < POLLS; i++) {
      const read = await gateway.listConnections({ familyId });
      client.setQueryData(keys.agendas(familyId), read);
      // One that has a problem does not hold the others back.
      last = oldestSync(agendasOn(read).filter((a) => !a.problem)) ?? before;
      if (last !== before) break;
      await new Promise((done) => setTimeout(done, POLL_MS));
    }
    return last;
  };
}
