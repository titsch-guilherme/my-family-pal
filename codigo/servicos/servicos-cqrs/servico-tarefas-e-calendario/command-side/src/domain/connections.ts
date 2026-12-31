// Calendars from outside the app: what the family connects, chooses and disconnects (RN-TAR-AGENDA). The events
// themselves are not here: the synchronization copies them (`application/calendar-sync.ts`).
import {
  activeMember,
  assertAdult,
  calendarIdOf,
  calendarsOf,
  enabledCalendars,
  MAX_ENABLED_CALENDARS,
  type CalendarConnection,
  type CalendarDetail,
  type CalendarInConnection,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import type { DisconnectReason } from './events.ts';
import type { Work } from './work.ts';

type Connections = ReadonlyArray<CalendarConnection>;

export interface Choices {
  readonly name: string;
  readonly ownerMemberId: string | null;
  readonly detail: CalendarDetail;
}
export interface LinkInput extends Choices {
  readonly calendarId?: string;
}
export interface UpdateCalendarInput extends Choices {
  readonly calendarId: string;
  readonly enabled: boolean;
}

const store = (work: Work, connection: Omit<CalendarConnection, 'version' | 'familyId' | 'kind' | 'updatedAt'>): void => work.put({ ...connection, kind: 'CONNECTION', updatedAt: work.now });

const limitReached = (): DomainError => new DomainError('calendar-limit', `A família já tem ${MAX_ENABLED_CALENDARS} agendas ligadas. Desligue uma para ligar outra.`, 422);

const find = (connections: Connections, calendarId: string): CalendarInConnection => {
  const found = calendarsOf(connections).find(({ calendar }) => calendar.calendarId === calendarId);
  if (!found) throw new NotFoundError('Esta agenda não está mais conectada.', 'calendar-not-found');
  return found;
};

/** Only who connected changes what a calendar shows (RN-TAR-AGENDA-008). */
const assertConnectedBy = (work: Work, connection: CalendarConnection): void => {
  if (connection.connectedBy !== work.actor.memberId) throw new ForbiddenError('Só quem conectou muda o que a agenda mostra.', 'only-who-connected');
};

/** Who connected disconnects, and so does an administrator. */
const assertMayDisconnect = (work: Work, connection: CalendarConnection): void => {
  if (connection.connectedBy !== work.actor.memberId && work.actor.role !== 'admin') throw new ForbiddenError('Só quem conectou ou um administrador desconecta.', 'only-who-connected');
};

const checkOwner = (work: Work, next: string | null, current: string | null | undefined): void => {
  if (next !== null && next !== current) activeMember(work.directory, next);
};

const saveChoices = (work: Work, { connection, calendar }: CalendarInConnection, { enabled, name, ownerMemberId, detail }: Omit<UpdateCalendarInput, 'calendarId'>): void => {
  const next = { ...calendar, enabled, name, ownerMemberId, detail };
  store(work, { ...connection, calendars: connection.calendars.map((c) => (c === calendar ? next : c)) });
  work.emit('ExternalCalendarUpdated', { calendarId: calendar.calendarId, enabled, detail }, calendar.calendarId);
};

/** RF-TAR-AGENDA-002, and -005 when the link of a calendar is changed. `cipher` is the link, already encrypted. */
export const subscribeLink = (work: Work, connections: Connections, { calendarId, name, ownerMemberId, detail }: LinkInput, connectionId: string, cipher: string): string => {
  assertAdult(work.actor);
  if (calendarId !== undefined) {
    const found = find(connections, calendarId);
    if (found.connection.provider !== 'link') throw new NotFoundError('Esta agenda não veio por link.', 'calendar-not-found');
    assertConnectedBy(work, found.connection);
    checkOwner(work, ownerMemberId, found.calendar.ownerMemberId);
    saveChoices(work, found, { enabled: found.calendar.enabled, name, ownerMemberId, detail });
    work.put({ kind: 'CREDENTIAL', id: found.connection.id, cipher });
    return calendarId;
  }
  checkOwner(work, ownerMemberId, undefined);
  // A link that is off still counts: the list has room for as many links as calendars that may be on.
  const links = connections.filter((c) => c.provider === 'link').length;
  if (Math.max(enabledCalendars(connections).length, links) >= MAX_ENABLED_CALENDARS) throw limitReached();
  const id = calendarIdOf(connectionId, 0);
  const calendar = { calendarId: id, providerId: null, name, enabled: true, detail, ownerMemberId };
  store(work, { id: connectionId, provider: 'link', connectedBy: work.actor.memberId, accountLabel: null, calendars: [calendar], deleted: false, createdAt: work.now });
  work.put({ kind: 'CREDENTIAL', id: connectionId, cipher });
  work.emit('ExternalCalendarAdded', { calendarId: id, kind: 'link' }, id);
  return id;
};

/** RF-TAR-AGENDA-003. */
export const updateCalendar = (work: Work, connections: Connections, { calendarId, ...choices }: UpdateCalendarInput): void => {
  assertAdult(work.actor);
  const found = find(connections, calendarId);
  assertConnectedBy(work, found.connection);
  checkOwner(work, choices.ownerMemberId, found.calendar.ownerMemberId);
  if (choices.enabled && !found.calendar.enabled && enabledCalendars(connections).length >= MAX_ENABLED_CALENDARS) throw limitReached();
  saveChoices(work, found, choices);
};

/** The calendars leave the app right away; the synchronization then erases the copy and gives the access back (RN-TAR-AGENDA-012). */
const end = (work: Work, connection: CalendarConnection, reason: DisconnectReason): void => {
  store(work, { ...connection, accountLabel: null, deleted: true });
  if (connection.provider === 'google') work.emit('CalendarAccountDisconnected', { connectionId: connection.id, reason }, connection.id);
  else for (const { calendarId } of connection.calendars) work.emit('ExternalCalendarRemoved', { calendarId }, calendarId);
};

/** RF-TAR-AGENDA-006 C03. */
export const removeLink = (work: Work, connections: Connections, calendarId: string): void => {
  assertAdult(work.actor);
  const { connection } = find(connections, calendarId);
  if (connection.provider !== 'link') throw new NotFoundError('Esta agenda não veio por link.', 'calendar-not-found');
  assertMayDisconnect(work, connection);
  end(work, connection, 'requested');
};

/** RF-TAR-AGENDA-006 C01. */
export const disconnectAccount = (work: Work, connections: Connections, connectionId: string): void => {
  assertAdult(work.actor);
  const connection = connections.find((c) => c.id === connectionId && c.provider === 'google');
  if (!connection) throw new NotFoundError('Esta conta não está mais conectada.', 'connection-not-found');
  assertMayDisconnect(work, connection);
  end(work, connection, 'requested');
};

/** RF-TAR-AGENDA-006 C02: what a member connected goes with them; with the family, everything does (`memberId` absent). */
export const disconnectAllOf = (work: Work, connections: Connections, memberId: string | undefined, reason: DisconnectReason): void => {
  for (const connection of connections) if (memberId === undefined || connection.connectedBy === memberId) end(work, connection, reason);
};

/** RF-TAR-AGENDA-004: the calendars to read again, one or all of them. */
export const calendarsToRefresh = (work: Work, connections: Connections, calendarId: string | undefined): string[] => {
  assertAdult(work.actor);
  if (calendarId !== undefined) return find(connections, calendarId).calendar.enabled ? [calendarId] : [];
  return enabledCalendars(connections).map(({ calendar }) => calendar.calendarId);
};

