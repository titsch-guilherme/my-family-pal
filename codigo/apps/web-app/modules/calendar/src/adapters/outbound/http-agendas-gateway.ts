// HTTP adapter of the connected calendars: servico-tarefas-e-calendario (slug planner). It waits for what this session
// wrote of the connections (ADR-0078). The link and Google's code only go, and never come back.

import { command, createCreationKeys, isHttpError, query, versionsParam, type HttpClient, type ReadYourWrites } from '@mfp/web-networking';
import type { Agenda, Connections } from '../../domain/agendas.ts';
import { AgendaRefusedError, type AgendaRefusal, type AgendasGateway } from '../../domain/agendas-gateway.ts';

const REFUSALS: Readonly<Record<string, AgendaRefusal>> = {
  'link-not-a-calendar': 'notACalendar',
  'link-not-allowed': 'linkNotAllowed',
  'link-too-large': 'linkTooLarge',
  'link-unreachable': 'linkUnreachable',
  'calendar-limit': 'limit',
  'account-limit': 'accountLimit',
  'connection-expired': 'expired',
  'google-not-offered': 'notOffered',
  'permission-missing': 'permissionMissing',
  'other-account': 'wrongAccount',
  'calendar-not-found': 'gone',
  'connection-not-found': 'gone',
};
/** Adding a link, and the commands that change what it made (DIV-2084). */
const UNDONE_BY = { SubscribeCalendarLink: ['UpdateExternalCalendar', 'RemoveExternalCalendar'] } as const;

const refusalOf = (error: unknown): unknown => {
  const reason = isHttpError(error) && REFUSALS[String(error.problem?.code)];
  return reason ? new AgendaRefusedError(reason, error) : error;
};

export function createHttpAgendasGateway(http: HttpClient, written: ReadYourWrites): AgendasGateway {
  const keys = createCreationKeys(UNDONE_BY);
  const send = async <T = unknown>(name: string, body: object, idempotencyKey?: string): Promise<T> => {
    try {
      const accepted = await command<T>(http, { service: 'planner', name, body, ...(idempotencyKey ? { idempotencyKey } : {}) });
      written.record(accepted.versions);
      keys.answered(name);
      return accepted.result as T;
    } catch (error) {
      throw refusalOf(error);
    }
  };
  const change = async (name: string, body: object, idempotencyKey?: string): Promise<void> => void (await send(name, body, idempotencyKey));

  return {
    listConnections: ({ familyId }, call) =>
      written.readMany(
        (aggregateId) => aggregateId.startsWith('connection/'),
        (pending) =>
          query<Connections>(http, {
            service: 'planner',
            name: 'ListCalendarConnections',
            params: { familyId, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) },
            ...(call?.signal ? { signal: call.signal } : {}),
          }),
        call?.signal,
      ),
    startConnection: async (input) => (await send<{ readonly authorizationUrl: string }>('StartCalendarConnection', { ...input, provider: 'google', platform: 'web' })).authorizationUrl,
    finishConnection: (input) => send<{ readonly connectionId: string; readonly calendars: ReadonlyArray<Agenda> }>('FinishCalendarConnection', input),
    subscribeLink: (input) => keys.creating('SubscribeCalendarLink', input, (key) => change('SubscribeCalendarLink', input, key)),
    updateAgenda: (input) => change('UpdateExternalCalendar', input),
    removeLink: (input) => change('RemoveExternalCalendar', input),
    disconnectAccount: (input) => change('DisconnectCalendarAccount', input),
    refreshAgendas: (input) => change('RefreshExternalCalendar', input),
  };
}
