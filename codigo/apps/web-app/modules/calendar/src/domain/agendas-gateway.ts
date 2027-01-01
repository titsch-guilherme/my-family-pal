import type { Agenda, AgendaChoices, Connections } from './agendas.ts';
import type { Call } from './calendar-gateway.ts';

/** Why the service refused; the adapters translate their own errors to it. */
export type AgendaRefusal = 'notACalendar' | 'linkNotAllowed' | 'linkTooLarge' | 'linkUnreachable' | 'limit' | 'accountLimit' | 'expired' | 'notOffered' | 'permissionMissing' | 'wrongAccount' | 'gone';
export class AgendaRefusedError extends Error {
  readonly reason: AgendaRefusal;
  constructor(reason: AgendaRefusal, cause?: unknown) {
    super(reason, { cause });
    this.name = 'AgendaRefusedError';
    this.reason = reason;
  }
}

interface InFamily {
  readonly familyId: string;
}
interface OnAgenda extends InFamily {
  readonly calendarId: string;
}

/** Port of the connected calendars: servico-tarefas-e-calendario, or the fake of the local build. */
export interface AgendasGateway {
  /** Only for an adult. */
  listConnections(input: InFamily, call?: Call): Promise<Connections>;
  /** @returns Google's address to open; with `connectionId`, to connect again an account that lost the access. */
  startConnection(input: InFamily & { readonly connectionId?: string }): Promise<string>;
  /** With what Google sent back. The app never sees the tokens (ADR-0088). */
  finishConnection(input: InFamily & { readonly state: string; readonly code: string }): Promise<{ readonly connectionId: string; readonly calendars: ReadonlyArray<Agenda> }>;
  /** With `calendarId`, changes the link of one that stopped. The link never comes back in an answer. */
  subscribeLink(input: InFamily & AgendaChoices & { readonly url: string; readonly calendarId?: string }): Promise<void>;
  updateAgenda(input: OnAgenda & AgendaChoices & { readonly enabled: boolean }): Promise<void>;
  removeLink(input: OnAgenda): Promise<void>;
  disconnectAccount(input: InFamily & { readonly connectionId: string }): Promise<void>;
  /** Asks for a reading of every calendar; it arrives later. */
  refreshAgendas(input: InFamily): Promise<void>;
}
