// Calendars from outside that the family connected: accounts, links and what each one shows (RN-TAR-AGENDA).
import type { CalendarItem } from './calendar.ts';

export type Detail = 'full' | 'busyOnly';
/** `reauthRequired`: the access was removed. `notUpdating`: nothing new for more than 24 hours (RN-TAR-AGENDA-011). */
export type AgendaProblem = 'reauthRequired' | 'notUpdating';

export interface AgendaChoices {
  readonly name: string;
  /** `null` is the whole family. */
  readonly ownerMemberId: string | null;
  readonly detail: Detail;
}
export interface Agenda extends AgendaChoices {
  readonly calendarId: string;
  readonly enabled: boolean;
  readonly lastSyncedAt: string | null;
  readonly problem: AgendaProblem | null;
}
interface ConnectedBy {
  readonly connectedBy: string;
  /** Only who connected changes it (RN-TAR-AGENDA-008). */
  readonly canChange: boolean;
}
export interface Account extends ConnectedBy {
  readonly connectionId: string;
  /** Its e-mail, only for who connected it. */
  readonly accountLabel: string | null;
  readonly problem: AgendaProblem | null;
  readonly lastSyncedAt: string | null;
  readonly calendars: ReadonlyArray<Agenda>;
}
export interface AgendaLink extends Agenda, ConnectedBy {}
export interface Connections {
  readonly accounts: ReadonlyArray<Account>;
  readonly links: ReadonlyArray<AgendaLink>;
  /** Of the whole family, for the limit (RN-TAR-AGENDA-001). */
  readonly enabledCount: number;
  readonly enabledLimit: number;
}

export const AGENDA_NAME_MAX = 100;
export const LINK_MAX = 2000;

/** Only a public address over HTTPS (RN-TAR-AGENDA-004); the service checks the rest. */
export const isLink = (text: string): boolean => /^(https|webcal):\/\/\S+$/i.test(text) && text.length <= LINK_MAX;

const all = ({ accounts, links }: Connections): ReadonlyArray<Agenda> => [...accounts.flatMap((a) => a.calendars), ...links];
/** The ones on the family calendar. */
export const agendasOn = (connections: Connections | undefined): ReadonlyArray<Agenda> => (connections ? all(connections).filter((a) => a.enabled) : []);

/** One the person can change, and its account; `account` is `null` for a link. */
export const agendaToChange = ({ accounts, links }: Connections, calendarId: string): { readonly agenda: Agenda; readonly account: Account | null } | null => {
  const link = links.find((l) => l.calendarId === calendarId && l.canChange);
  if (link) return { agenda: link, account: null };
  for (const account of accounts) {
    const agenda = account.canChange && account.calendars.find((c) => c.calendarId === calendarId);
    if (agenda) return { agenda, account };
  }
  return null;
};

/** As up to date as the one that waited the longest; `null` before the first reading. */
export const oldestSync = (agendas: ReadonlyArray<Pick<Agenda, 'lastSyncedAt'>>): string | null => agendas.flatMap((a) => a.lastSyncedAt ?? []).sort()[0] ?? null;

/** The first one with a problem that this person can solve: only who connected is told in the calendar (RN-TAR-AGENDA-011). */
export const problemToSolve = ({ accounts, links }: Connections): Agenda | null =>
  [...accounts.filter((a) => a.canChange).flatMap((a) => a.calendars), ...links.filter((l) => l.canChange)].find((a) => a.enabled && a.problem) ?? null;

/** The lines with the name of the calendar they come from. */
export const withAgenda = (items: ReadonlyArray<CalendarItem>, agendas: ReadonlyArray<Agenda>): ReadonlyArray<CalendarItem> => {
  if (agendas.length === 0) return items;
  const names = new Map(agendas.map((a) => [a.calendarId, a.name]));
  return items.map((item) => {
    const agenda = item.calendarId ? names.get(item.calendarId) : undefined;
    return agenda ? { ...item, agenda } : item;
  });
};
