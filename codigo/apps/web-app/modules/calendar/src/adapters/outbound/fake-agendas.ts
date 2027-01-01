// Fake connected calendars for the local build and the tests: the ones of the example data, with a Google that always
// says yes. As in the service, a calendar with a problem only loses it when a reading ends, a little later. The events of a calendar turned off, or disconnected, leave the fake calendar too.
import { agendasOn, isLink, type Account, type Agenda, type AgendaLink, type Connections } from '../../domain/agendas.ts';
import { AgendaRefusedError, type AgendasGateway } from '../../domain/agendas-gateway.ts';
import type { Call } from '../../domain/calendar-gateway.ts';
import { instantOf } from '../../domain/dates.ts';

export type FakeAgendasCase = 'connected' | 'none' | 'reauth' | 'stale' | 'limit';

export interface FakeAgendas {
  accounts: Array<Omit<Account, 'canChange'>>;
  links: Array<Omit<AgendaLink, 'canChange'>>;
  enabledLimit: number;
}

const MORNING = instantOf('2026-12-08', '10:48');
const agenda = (calendarId: string, name: string, more: Partial<Agenda> = {}): Agenda => ({ calendarId, name, enabled: true, detail: 'full', ownerMemberId: null, lastSyncedAt: MORNING, problem: null, ...more });
const READING_MS = 1_000;
const off = { enabled: false, lastSyncedAt: null } as const;

export function createFakeAgendas(which: FakeAgendasCase = 'connected'): FakeAgendas {
  if (which === 'none') return { accounts: [], links: [], enabledLimit: 20 };
  const lost: Partial<Agenda> = which === 'reauth' ? { problem: 'reauthRequired', lastSyncedAt: instantOf('2026-12-07', '14:10') } : {};
  const stopped: Partial<Agenda> = which === 'stale' ? { problem: 'notUpdating', lastSyncedAt: instantOf('2026-12-06', '10:30') } : { lastSyncedAt: instantOf('2026-12-08', '10:30') };
  return {
    accounts: [
      {
        connectionId: 'google-1',
        connectedBy: 'guilherme',
        accountLabel: 'guilherme@exemplo.com',
        problem: lost.problem ?? null,
        lastSyncedAt: lost.lastSyncedAt ?? MORNING,
        calendars: ((mine, personal) => (which === 'limit' ? [...personal, ...mine, agenda('cal-aniversarios', 'Aniversários', off)] : which === 'reauth' ? mine : [...mine, ...personal]))(
          [agenda('cal-trabalho', 'Trabalho', { detail: 'busyOnly', ownerMemberId: 'guilherme', ...lost }), agenda('cal-feriados', 'Feriados', lost)],
          [agenda('cal-pessoal', 'Pessoal', { ownerMemberId: 'guilherme', ...off })],
        ),
      },
    ],
    links: [{ ...agenda('cal-escola', 'Escola da Lia', { ownerMemberId: 'lia', ...stopped }), connectedBy: 'guilherme' }],
    enabledLimit: which === 'limit' ? 3 : 20,
  };
}

/** `me` is who is looking; `now` is the clock of the example. */
export function createFakeAgendasGateway(state: FakeAgendas, me: () => string, now: () => Date, answer: <T>(value: () => T, call?: Call) => Promise<T>): AgendasGateway {
  let created = 0;
  let reconnecting: string | undefined;
  /** Readings asked for after a problem. */
  let readings: Array<{ readonly endsAt: number; readonly end: () => void }> = [];
  const readLater = (end: () => void) => void readings.push({ endsAt: Date.now() + READING_MS, end });
  const view = (): Connections => {
    const ended = readings.filter((r) => r.endsAt <= Date.now());
    readings = readings.filter((r) => !ended.includes(r));
    for (const { end } of ended) end();
    const mine = (connectedBy: string) => connectedBy === me();
    const connections = {
      accounts: state.accounts.map((a) => ({ ...a, canChange: mine(a.connectedBy), accountLabel: mine(a.connectedBy) ? a.accountLabel : null, calendars: a.calendars.filter((c) => c.enabled || mine(a.connectedBy)) })),
      links: state.links.filter((l) => l.enabled || mine(l.connectedBy)).map((l) => ({ ...l, canChange: mine(l.connectedBy) })),
    };
    return { ...connections, enabledCount: agendasOn({ ...connections, enabledCount: 0, enabledLimit: 0 }).length, enabledLimit: state.enabledLimit };
  };
  const checkRoom = () => {
    if (view().enabledCount >= state.enabledLimit) throw new AgendaRefusedError('limit');
  };
  const changeAll = (change: <T extends Agenda>(a: T) => T) => {
    state.accounts = state.accounts.map((a) => ({ ...a, calendars: a.calendars.map(change) }));
    state.links = state.links.map(change);
  };
  const read = <T extends Agenda>(a: T): T => (a.enabled ? { ...a, lastSyncedAt: now().toISOString(), problem: null } : { ...a, ...off });

  return {
    listConnections: (_input, call) => answer(view, call),
    startConnection: ({ connectionId }) =>
      answer(() => {
        reconnecting = connectionId;
        const back = new URL(globalThis.location?.href ?? 'http://localhost/');
        back.pathname = `${back.pathname.split('/calendar')[0]}/calendar/callback`;
        // The page loads again on the way back: who had no account still has none.
        back.search = new URLSearchParams({ state: state.accounts.length > 0 ? 'fake-state-of-the-example' : 'vazia', code: 'fake-code' }).toString();
        return back.href;
      }),
    finishConnection: () =>
      answer(() => {
        const before = state.accounts.find((a) => a.connectionId === reconnecting);
        if (before) {
          readLater(() => {
            state.accounts = state.accounts.map((a) => (a.connectionId === before.connectionId ? { ...a, problem: null, lastSyncedAt: now().toISOString(), calendars: a.calendars.map(read) } : a));
          });
          return { connectionId: before.connectionId, calendars: before.calendars };
        }
        const first = state.accounts.length === 0;
        const connectionId = `google-novo-${++created}`;
        const calendars = ['Pessoal', 'Trabalho', 'Família', 'Feriados'].map((name, i) => agenda(`${connectionId}-${i}`, name, { detail: 'busyOnly', ownerMemberId: me(), ...off }));
        state.accounts = [...state.accounts, { connectionId, connectedBy: me(), accountLabel: first ? 'guilherme@exemplo.com' : 'casa@exemplo.com', problem: null, lastSyncedAt: null, calendars }];
        return { connectionId, calendars };
      }),
    subscribeLink: ({ calendarId, url, name, ownerMemberId, detail }) =>
      answer(() => {
        if (!isLink(url)) throw new AgendaRefusedError('linkNotAllowed');
        if (!/\.ics$/i.test(url)) throw new AgendaRefusedError('notACalendar');
        if (calendarId) {
          state.links = state.links.map((l) => (l.calendarId === calendarId ? { ...l, name, ownerMemberId, detail } : l));
          readLater(() => {
            state.links = state.links.map((l) => (l.calendarId === calendarId ? read(l) : l));
          });
          return;
        }
        checkRoom();
        state.links = [...state.links, { ...read(agenda(`cal-novo-${++created}`, name, { ownerMemberId, detail })), connectedBy: me() }];
      }),
    updateAgenda: ({ familyId: _family, calendarId, ...choices }) =>
      answer(() => {
        const wasOn = agendasOn(view()).some((a) => a.calendarId === calendarId);
        if (choices.enabled && !wasOn) checkRoom();
        changeAll((a) => (a.calendarId === calendarId ? { ...(choices.enabled === wasOn ? a : read({ ...a, enabled: choices.enabled })), ...choices } : a));
      }),
    removeLink: ({ calendarId }) => answer(() => void (state.links = state.links.filter((l) => l.calendarId !== calendarId))),
    disconnectAccount: ({ connectionId }) => answer(() => void (state.accounts = state.accounts.filter((a) => a.connectionId !== connectionId))),
    // One that has a problem goes on with it.
    refreshAgendas: () => answer(() => changeAll((a) => (a.problem ? a : read(a)))),
  };
}
