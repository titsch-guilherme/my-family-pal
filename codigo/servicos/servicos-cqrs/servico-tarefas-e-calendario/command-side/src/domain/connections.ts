// Calendars from outside the app: what the family connects, chooses and disconnects (RN-TAR-AGENDA). The events
// themselves are not here: the synchronization copies them (`application/calendar-sync.ts`).
import {
  activeMember,
  assertAdult,
  calendarIdOf,
  calendarsOf,
  enabledCalendars,
  MAX_ACCOUNTS,
  MAX_ENABLED_CALENDARS,
  type CalendarConnection,
  type CalendarDetail,
  type CalendarInConnection,
  type PendingConnection,
  type Platform,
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

/** Time to choose an account and read what it asks for. */
const PENDING_SECONDS = 15 * 60;

const findAccount = (connections: Connections, connectionId: string): CalendarConnection => {
  const connection = connections.find((c) => c.id === connectionId && c.provider === 'google');
  if (!connection) throw new NotFoundError('Esta conta não está mais conectada.', 'connection-not-found');
  return connection;
};

const checkRoomForAccount = (connections: Connections): void => {
  if (connections.filter((c) => c.provider === 'google').length >= MAX_ACCOUNTS) throw new DomainError('account-limit', `A família já tem ${MAX_ACCOUNTS} contas conectadas. Desconecte uma para conectar outra.`, 422);
};

export interface StartInput {
  readonly platform: Platform;
  readonly connectionId?: string;
}

/** RF-TAR-AGENDA-001, and -005 with the account to connect again. @returns that account and until when the authorization is worth. */
export const startAccount = (work: Work, connections: Connections, { platform, connectionId }: StartInput, state: string, verifier: string): { readonly account: string | null; readonly expiresAt: string } => {
  assertAdult(work.actor);
  const again = connectionId === undefined ? undefined : findAccount(connections, connectionId);
  if (again) assertConnectedBy(work, again);
  else checkRoomForAccount(connections);
  const expiresAt = Math.floor(work.ctx.now.getTime() / 1000) + PENDING_SECONDS;
  work.put({ kind: 'PENDING', id: state, startedBy: work.actor.memberId, platform, connectionId: connectionId ?? null, verifier, used: false, expiresAt });
  return { account: again?.accountLabel ?? null, expiresAt: new Date(expiresAt * 1000).toISOString() };
};

/** What was started, only for who started it, once and in time. */
export const pendingAccount = (work: Work, state: string): PendingConnection => {
  assertAdult(work.actor);
  const pending = work.get('PENDING', state);
  if (!pending || pending.used || pending.startedBy !== work.actor.memberId || pending.expiresAt * 1000 <= work.ctx.now.getTime()) throw connectionExpired();
  return pending;
};

export const connectionExpired = (): DomainError => new DomainError('connection-expired', 'A autorização venceu. Comece a conexão de novo.', 422);

export interface Account {
  readonly label: string;
  readonly calendars: ReadonlyArray<{ readonly providerId: string; readonly name: string }>;
}

/** The connection the account goes to: the one to connect again, or the one this person already has with it. */
export const connectionOf = (work: Work, connections: Connections, { connectionId }: PendingConnection, { label }: Account): CalendarConnection | undefined => {
  if (connectionId === null) return connections.find((c) => c.provider === 'google' && c.connectedBy === work.actor.memberId && c.accountLabel === label);
  const connection = findAccount(connections, connectionId);
  assertConnectedBy(work, connection);
  if (connection.accountLabel !== label) throw new DomainError('other-account', 'Esta é outra conta do Google. Escolha a mesma conta para reconectar.', 422);
  return connection;
};

/** The choices made before stay; a calendar seen for the first time starts off and, once on, shows only busy times (RN-TAR-AGENDA-003, -006, -011; TAR-P-33). */
export const finishAccount = (work: Work, connections: Connections, state: string, account: Account, connectionId: string, cipher: string): CalendarConnection['calendars'] => {
  const pending = pendingAccount(work, state);
  const before = connectionOf(work, connections, pending, account);
  if (!before) checkRoomForAccount(connections);
  const known = new Map(before?.calendars.map((calendar) => [calendar.providerId, calendar]));
  let position = Math.max(-1, ...(before?.calendars ?? []).map(({ calendarId }) => Number(calendarId.split('-')[1])));
  const calendars = account.calendars.map(
    ({ providerId, name }) => known.get(providerId) ?? { calendarId: calendarIdOf(connectionId, (position += 1)), providerId, name, enabled: false, detail: 'busyOnly' as const, ownerMemberId: work.actor.memberId },
  );
  store(work, { id: connectionId, provider: 'google', connectedBy: work.actor.memberId, accountLabel: account.label, calendars, deleted: false, createdAt: before?.createdAt ?? work.now });
  work.put({ kind: 'CREDENTIAL', id: connectionId, cipher });
  work.put({ ...pending, used: true });
  work.emit('CalendarAccountConnected', { connectionId, provider: 'google' }, connectionId);
  return calendars;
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
  // The account stays until the access is given back, which depends on who else uses it (DEC-1259).
  store(work, { ...connection, deleted: true });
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
  const connection = findAccount(connections, connectionId);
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

