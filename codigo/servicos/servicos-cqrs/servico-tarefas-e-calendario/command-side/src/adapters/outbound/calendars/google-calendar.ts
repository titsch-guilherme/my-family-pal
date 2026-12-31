// Google Calendar, only to read and apart from the sign-in of the app (ADR-0088). Every address here is fixed, so it does
// not need the care of a link written by a person.
//   Authorization: https://developers.google.com/identity/protocols/oauth2/web-server
//   Changes since the last reading: https://developers.google.com/workspace/calendar/api/guides/sync
import { createHash } from 'node:crypto';
import { addDays, daysOf, type EventWhen, type Platform } from '@mfp/servico-tarefas-e-calendario-shared';
import { SourceError, type AuthorizedAccount, type CalendarAccounts, type CalendarSource, type Cursor, type SourceAnswer, type SourceEvent, type SourceRequest } from '../../../ports/calendar-source.ts';

export const SCOPES = ['https://www.googleapis.com/auth/calendar.calendarlist.readonly', 'https://www.googleapis.com/auth/calendar.events.readonly'] as const;

export interface GoogleOptions {
  readonly clientId: string;
  readonly clientSecret: string;
  /** Where Google sends the person back, as registered in the client. */
  readonly redirects: Readonly<Record<Platform, string>>;
  readonly fetch?: typeof globalThis.fetch;
  readonly now?: () => number;
}

const AUTHORIZE = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN = 'https://oauth2.googleapis.com/token';
const REVOKE = 'https://oauth2.googleapis.com/revoke';
const API = 'https://www.googleapis.com/calendar/v3';
/** For everything a call of this adapter does. */
const CONNECT_MS = 10_000;
const READ_MS = 40_000;
const MAX_PAGES = 20;
/** The contract shows up to 250 calendars, which is also the largest page. */
const MAX_CALENDARS = 250;
const MAX_NAME = 100;
/** Only what the copy keeps. Of the guests, only the answer of the account itself. */
const FIELDS = 'nextPageToken,nextSyncToken,items(id,status,eventType,summary,location,description,start,end,recurringEventId,attendees(self,responseStatus))';

interface GoogleTime {
  readonly date?: string;
  readonly dateTime?: string;
}
interface GoogleEvent {
  readonly id: string;
  readonly status?: string;
  readonly eventType?: string;
  readonly summary?: string;
  readonly location?: string;
  readonly description?: string;
  readonly start?: GoogleTime;
  readonly end?: GoogleTime;
  readonly recurringEventId?: string;
  readonly attendees?: ReadonlyArray<{ readonly self?: boolean; readonly responseStatus?: string }>;
}
interface Page<T> {
  readonly items?: ReadonlyArray<T>;
  readonly nextPageToken?: string;
  readonly nextSyncToken?: string;
}
interface GoogleCalendar {
  readonly id: string;
  readonly summary?: string;
  readonly summaryOverride?: string;
  readonly primary?: boolean;
}

const instant = (text: string): string => new Date(text).toISOString().replace('.000Z', 'Z');

const whenOf = ({ start, end }: GoogleEvent): EventWhen | undefined => {
  if (start?.date) {
    // The end of Google is the day after the last one.
    const last = end?.date ? addDays(end.date, -1) : start.date;
    return { allDay: true, startDate: start.date, endDate: last < start.date ? start.date : last };
  }
  if (!start?.dateTime) return undefined;
  const from = instant(start.dateTime);
  const to = end?.dateTime ? instant(end.dateTime) : null;
  return { allDay: false, start: from, end: to && to > from ? to : null };
};

/** `undefined`: not something of the calendar of a family, or no longer. */
const eventOf = (event: GoogleEvent, from: string, to: string): SourceEvent | undefined => {
  if (event.status === 'cancelled' || event.eventType === 'workingLocation') return undefined;
  if (event.attendees?.some(({ self, responseStatus }) => self && responseStatus === 'declined')) return undefined;
  const when = whenOf(event);
  if (!when) return undefined;
  const [first, last] = daysOf(when);
  if (last < from || first > to) return undefined;
  return { key: event.id, title: event.summary ?? null, when, location: event.location ?? null, notes: event.description ?? null, recurring: event.recurringEventId !== undefined };
};

export class GoogleCalendars implements CalendarAccounts, CalendarSource {
  readonly #options: GoogleOptions;
  readonly #fetch: typeof globalThis.fetch;
  readonly #now: () => number;
  /** An access token is good for an hour: one is enough for many readings of the same account. */
  readonly #access = new Map<string, { readonly token: string; readonly until: number }>();

  constructor(options: GoogleOptions) {
    this.#options = options;
    this.#fetch = options.fetch ?? globalThis.fetch;
    this.#now = options.now ?? Date.now;
  }

  authorizationUrl({ platform, state, challenge, account }: Parameters<CalendarAccounts['authorizationUrl']>[0]): string {
    const query = new URLSearchParams({
      client_id: this.#options.clientId,
      redirect_uri: this.#options.redirects[platform],
      response_type: 'code',
      scope: SCOPES.join(' '),
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      // A refresh token, also for who has authorized before.
      access_type: 'offline',
      prompt: account ? 'consent' : 'select_account consent',
      ...(account ? { login_hint: account } : {}),
    });
    return `${AUTHORIZE}?${query}`;
  }

  async connect({ platform, code, verifier }: Parameters<CalendarAccounts['connect']>[0]): Promise<AuthorizedAccount> {
    const signal = AbortSignal.timeout(CONNECT_MS);
    const token = await this.#token({ grant_type: 'authorization_code', code, code_verifier: verifier, redirect_uri: this.#options.redirects[platform] }, signal);
    // The person may leave out any of the permissions.
    const granted = new Set((token.scope ?? '').split(' '));
    if (!SCOPES.every((scope) => granted.has(scope))) throw new SourceError('permission-missing');
    if (!token.refresh_token) throw new SourceError('access-removed');
    const { status, body } = await this.#get<Page<GoogleCalendar>>(`/users/me/calendarList?maxResults=${MAX_CALENDARS}&fields=items(id,summary,summaryOverride,primary)`, token.access_token, signal);
    if (status !== 200) throw new SourceError('unreachable');
    const calendars = [...(body.items ?? [])].sort((a, b) => Number(b.primary ?? false) - Number(a.primary ?? false));
    const primary = calendars[0];
    // The id of the main calendar is the e-mail of the account: knowing it takes no other permission.
    if (!primary?.primary) throw new SourceError('unreachable');
    return { secret: token.refresh_token, label: primary.id, calendars: calendars.map(({ id, summary, summaryOverride }) => ({ providerId: id, name: (summaryOverride || summary || id).trim().slice(0, MAX_NAME) || 'Agenda' })) };
  }

  async read(request: SourceRequest): Promise<SourceAnswer> {
    const signal = AbortSignal.timeout(READ_MS);
    const { syncToken } = request.cursor;
    if (syncToken) {
      const changes = await this.#list(request, { syncToken }, signal);
      if (changes) {
        const { cursor } = changes;
        const events = changes.items.map((item) => [item.id, eventOf(item, request.from, request.to)] as const);
        return { kind: 'changes', changed: events.flatMap(([, event]) => event ?? []), removed: events.flatMap(([id, event]) => (event ? [] : [id])), cursor };
      }
    }
    // The first time, once a day, and when Google no longer knows the token (410).
    const all = await this.#list(request, { timeMin: `${addDays(request.from, -1)}T00:00:00Z`, timeMax: `${addDays(request.to, 2)}T00:00:00Z` }, signal);
    if (!all) throw new SourceError('unreachable');
    return { kind: 'all', events: all.items.flatMap((item) => eventOf(item, request.from, request.to) ?? []), cursor: all.cursor };
  }

  async revoke(secret: string): Promise<void> {
    this.#access.delete(this.#cacheKey(secret));
    const response = await this.#send(REVOKE, { method: 'POST', body: new URLSearchParams({ token: secret }) }, AbortSignal.timeout(CONNECT_MS));
    // 400: the person had already taken the access away.
    if (!response.ok && response.status !== 400) throw new SourceError('unreachable');
  }

  /** Every page of a list; `undefined` when the token of the last reading is no longer accepted. */
  async #list({ secret, providerId }: SourceRequest, since: Readonly<Record<string, string>>, signal: AbortSignal): Promise<{ readonly items: GoogleEvent[]; readonly cursor: Cursor } | undefined> {
    const items: GoogleEvent[] = [];
    let pageToken: string | undefined;
    let renewed = false;
    for (let page = 1; page <= MAX_PAGES; ) {
      const query = new URLSearchParams({ singleEvents: 'true', maxResults: '2500', maxAttendees: '1', fields: FIELDS, ...since, ...(pageToken ? { pageToken } : {}) });
      const access = await this.#accessToken(secret, signal);
      const { status, body, reason } = await this.#get<Page<GoogleEvent>>(`/calendars/${encodeURIComponent(providerId ?? 'primary')}/events?${query}`, access, signal);
      if (status === 410) return undefined;
      if (status === 401 && !renewed) {
        this.#access.delete(this.#cacheKey(secret));
        renewed = true;
        continue;
      }
      if (status === 401 || (status === 403 && reason === 'insufficientPermissions')) throw new SourceError('access-removed');
      if (status !== 200) throw new SourceError('unreachable');
      items.push(...(body.items ?? []));
      // Google may leave the token out of the last page: then the next reading is of everything again.
      if (!body.nextPageToken) return { items, cursor: body.nextSyncToken ? { syncToken: body.nextSyncToken } : {} };
      pageToken = body.nextPageToken;
      page += 1;
    }
    throw new SourceError('too-large');
  }

  #cacheKey(secret: string): string {
    return createHash('sha256').update(secret).digest('base64url');
  }

  async #accessToken(secret: string, signal: AbortSignal): Promise<string> {
    const key = this.#cacheKey(secret);
    const known = this.#access.get(key);
    if (known && known.until > this.#now()) return known.token;
    const { access_token: token, expires_in: seconds } = await this.#token({ grant_type: 'refresh_token', refresh_token: secret }, signal);
    this.#access.set(key, { token, until: this.#now() + (seconds - 120) * 1000 });
    return token;
  }

  async #token(grant: Readonly<Record<string, string>>, signal: AbortSignal): Promise<{ readonly access_token: string; readonly expires_in: number; readonly refresh_token?: string; readonly scope?: string }> {
    const body = new URLSearchParams({ client_id: this.#options.clientId, client_secret: this.#options.clientSecret, ...grant });
    const response = await this.#send(TOKEN, { method: 'POST', body }, signal);
    const answer = (await response.json().catch(() => ({}))) as { access_token: string; expires_in: number; error?: string };
    // The code was used or is too old, or the person took the access away.
    if (answer.error === 'invalid_grant') throw new SourceError('access-removed');
    if (!response.ok || !answer.access_token) throw new SourceError('unreachable');
    return answer;
  }

  async #get<T>(path: string, token: string, signal: AbortSignal): Promise<{ readonly status: number; readonly body: T; readonly reason: string | undefined }> {
    const response = await this.#send(`${API}${path}`, { headers: { authorization: `Bearer ${token}` } }, signal);
    const body = (await response.json().catch(() => {
      // An answer cut in the middle, taken as an empty calendar, would erase the copy.
      if (response.ok) throw new SourceError('unreachable');
      return {};
    })) as T & { error?: { errors?: ReadonlyArray<{ reason?: string }> } };
    return { status: response.status, body, reason: body.error?.errors?.[0]?.reason };
  }

  /** The error of `fetch` could have the address, which may have a token: it stops here. */
  async #send(url: string, init: RequestInit, signal: AbortSignal): Promise<Response> {
    try {
      return await this.#fetch(url, { ...init, signal, redirect: 'error' });
    } catch {
      throw new SourceError('unreachable');
    }
  }
}
