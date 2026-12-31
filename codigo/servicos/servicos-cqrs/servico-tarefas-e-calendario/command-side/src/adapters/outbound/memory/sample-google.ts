import { addDays } from '@mfp/servico-tarefas-e-calendario-shared';
import type { AuthorizedAccount, CalendarAccounts, CalendarSource, SourceAnswer, SourceRequest } from '../../../ports/calendar-source.ts';

/** Local environment without a client registered with Google: the person comes back at once, with the account of the prototypes. */
export class SampleGoogle implements CalendarAccounts, CalendarSource {
  readonly #returnUrl: string;

  constructor(returnUrl: string) {
    this.#returnUrl = returnUrl;
  }

  authorizationUrl({ state }: { readonly state: string }): string {
    return `${this.#returnUrl}?${new URLSearchParams({ state, code: 'sample' })}`;
  }

  connect(): Promise<AuthorizedAccount> {
    const label = 'guilherme@exemplo.com';
    return Promise.resolve({ secret: 'sample', label, calendars: [{ providerId: label, name: 'Pessoal' }, { providerId: 'work', name: 'Trabalho' }, { providerId: 'family', name: 'Família' }, { providerId: 'holidays', name: 'Feriados' }] });
  }

  read({ providerId, from }: SourceRequest): Promise<SourceAnswer> {
    const day = addDays(from, 32);
    const event = { key: `${providerId}-1`, title: 'Reunião de planejamento', when: { allDay: false, start: `${day}T13:00:00Z`, end: `${day}T14:00:00Z` } as const, location: 'Sala 3', notes: null, recurring: false };
    return Promise.resolve({ kind: 'all', events: [event], cursor: {} });
  }

  revoke(): Promise<void> {
    return Promise.resolve();
  }
}
