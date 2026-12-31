import { SourceError, type CalendarLinks, type CalendarSource, type SourceAnswer, type SourceRequest } from '../../../ports/calendar-source.ts';
import { eventsOf } from './ical.ts';
import { fetchPublic, type Fetched, type FetchOptions } from './public-fetch.ts';

/** A published calendar in iCalendar format (iCloud, Outlook, school, team, holidays), read only when it changed. */
export class LinkCalendarSource implements CalendarSource, CalendarLinks {
  readonly #options: FetchOptions;

  constructor(options: FetchOptions = {}) {
    this.#options = options;
  }

  async #get(url: string, headers: Readonly<Record<string, string>>): Promise<Fetched> {
    const answer = await fetchPublic(url, { accept: 'text/calendar, */*;q=0.5', ...headers }, this.#options);
    if (answer.status !== 200 && answer.status !== 304) throw new SourceError('unreachable');
    return answer;
  }

  async check(url: string): Promise<void> {
    const { body } = await this.#get(url, {});
    if (!/^\uFEFF?\s*BEGIN:VCALENDAR\s/i.test(body)) throw new SourceError('not-a-calendar');
  }

  async read({ secret, cursor, from, to }: SourceRequest): Promise<SourceAnswer> {
    const { etag, lastModified } = cursor;
    const { status, headers, body } = await this.#get(secret, { ...(etag ? { 'if-none-match': etag } : {}), ...(lastModified ? { 'if-modified-since': lastModified } : {}) });
    if (status === 304) return { kind: 'same', cursor };
    const next = { ...(headers.etag ? { etag: headers.etag } : {}), ...(headers['last-modified'] ? { lastModified: headers['last-modified'] } : {}) };
    return { kind: 'all', events: eventsOf(body, from, to), cursor: next };
  }

  /** A link is not an access that can be given back. */
  revoke(): Promise<void> {
    return Promise.resolve();
  }
}
