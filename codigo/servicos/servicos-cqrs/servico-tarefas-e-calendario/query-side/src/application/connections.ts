// Accounts and links connected by the family (QRY-ListCalendarConnections). Never the link nor the token: they are not
// even in this table (RNF-SEG-021).
import { enabledCalendars, MAX_ENABLED_CALENDARS, problemOf, type CalendarConnection, type CalendarProblem, type ConnectedCalendar, type CopyStatus, type DirectoryMember, type ExternalCopyReader } from '@mfp/servico-tarefas-e-calendario-shared';
import type { ReadModelRepository } from '../ports/read-model.ts';

export type CalendarView = Pick<ConnectedCalendar, 'calendarId' | 'name' | 'enabled' | 'detail' | 'ownerMemberId'> & {
  readonly lastSyncedAt: string | null;
  readonly problem: CalendarProblem | null;
};

export interface AccountView {
  readonly connectionId: string;
  readonly provider: 'google';
  readonly connectedBy: string;
  readonly accountLabel: string | null;
  readonly canChange: boolean;
  readonly problem: CalendarProblem | null;
  readonly lastSyncedAt: string | null;
  readonly calendars: ReadonlyArray<CalendarView>;
}

export interface ConnectionList {
  readonly accounts: ReadonlyArray<AccountView>;
  readonly links: ReadonlyArray<CalendarView & { readonly connectedBy: string; readonly canChange: boolean }>;
  readonly enabledCount: number;
  readonly enabledLimit: number;
}

const byName = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

export const listConnections = async (read: ReadModelRepository, copy: ExternalCopyReader, familyId: string, member: DirectoryMember, now: Date): Promise<ConnectionList> => {
  const [stored, statuses] = await Promise.all([read.connections(familyId), copy.statuses(familyId)]);
  const connections = [...stored].sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
  const status = new Map<string, CopyStatus>(statuses.map((s) => [s.calendarId, s]));

  /** Whoever did not connect sees only what is on (RN-TAR-AGENDA-008). */
  const viewsOf = ({ calendars }: CalendarConnection, canChange: boolean): CalendarView[] =>
    calendars
      .filter(({ enabled }) => enabled || canChange)
      .map(({ calendarId, name, enabled, detail, ownerMemberId }) => {
        const synced = enabled ? status.get(calendarId) : undefined;
        return { calendarId, name, enabled, detail, ownerMemberId, lastSyncedAt: synced?.lastSyncedAt ?? null, problem: problemOf(synced, now) };
      })
      .sort((a, b) => byName.compare(a.name, b.name));

  const accounts: AccountView[] = [];
  const links: Array<ConnectionList['links'][number]> = [];
  for (const connection of connections) {
    const { id, connectedBy, provider, accountLabel } = connection;
    const canChange = connectedBy === member.memberId;
    const calendars = viewsOf(connection, canChange);
    if (provider === 'link') {
      links.push(...calendars.map((view) => ({ ...view, connectedBy, canChange })));
      continue;
    }
    const problems = calendars.map(({ problem }) => problem);
    // The account is as up to date as the calendar that has waited the longest.
    const times = calendars.flatMap(({ lastSyncedAt }) => lastSyncedAt ?? []).sort();
    accounts.push({
      connectionId: id,
      provider,
      connectedBy,
      accountLabel: canChange ? accountLabel : null,
      canChange,
      problem: problems.find((p) => p === 'reauthRequired') ?? problems.find((p) => p !== null) ?? null,
      lastSyncedAt: times[0] ?? null,
      calendars,
    });
  }
  return { accounts, links, enabledCount: enabledCalendars(connections).length, enabledLimit: MAX_ENABLED_CALENDARS };
};
