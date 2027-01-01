import { createHash } from 'node:crypto';
import { MemoryExternalCopy } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { createLocalFieldCipher } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { calendarSyncOf } from '../src/adapters/inbound/sqs/calendar-sync-handler.ts';
import { GoogleCalendars, SCOPES } from '../src/adapters/outbound/calendars/google-calendar.ts';
import { connectionFor, IGNORED_KINDS } from '../src/application/data-export.ts';
import { FAMILY, setup as commands, type Person } from './helpers.ts';

const EMAIL = 'outra.conta@example.com';
const RETURN = 'https://app.example/app/calendar/callback';
type Json = Record<string, unknown>;
interface Seen {
  readonly url: URL;
  readonly form: URLSearchParams;
  readonly token: string | null;
}

/** Google as this service sees it: the token, the list of calendars and the events of each one. */
class Google {
  readonly seen: Seen[] = [];
  scope = SCOPES.join(' ');
  account = EMAIL;
  calendars: Json[] = [{ id: 'work', summary: 'Trabalho' }, { id: EMAIL, summary: EMAIL, summaryOverride: 'Pessoal', primary: true }];
  /** The answer to a list of events; `since` is the token of the last reading. */
  events: (query: URLSearchParams) => { status?: number; body: Json | string } = () => ({ body: { items: [], nextSyncToken: 's1' } });
  revoked = false;
  down = false;

  readonly fetch = (async (input: string, init: RequestInit = {}) => {
    const url = new URL(input);
    this.seen.push({ url, form: init.body as URLSearchParams, token: new Headers(init.headers).get('authorization') });
    if (this.down) throw new Error(`connect ETIMEDOUT ${input}`);
    const answer = (body: Json | string, status = 200) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
    if (url.pathname === '/token') {
      if (this.revoked) return answer({ error: 'invalid_grant' }, 400);
      const code = (init.body as URLSearchParams).get('grant_type') === 'authorization_code';
      return answer({ access_token: `access-${this.seen.length}`, expires_in: 3600, scope: this.scope, ...(code ? { refresh_token: 'refresh-secret' } : {}) });
    }
    if (url.pathname === '/revoke') return answer({}, this.revoked ? 400 : 200);
    if (url.pathname.endsWith('/calendarList')) return answer({ items: this.calendars });
    const { status = 200, body } = this.events(url.searchParams);
    return answer(body, status);
  }) as typeof globalThis.fetch;

  at = (part: string) => this.seen.filter(({ url }) => url.pathname.includes(part));
}

const timed = (id: string, summary: string, day = '2026-12-28', more: Json = {}): Json => ({ id, status: 'confirmed', summary, start: { dateTime: `${day}T10:00:00-03:00` }, end: { dateTime: `${day}T11:00:00-03:00` }, ...more });

const setup = async () => {
  const google = new Google();
  const redirects = { web: RETURN, android: `${RETURN}/android`, ios: `${RETURN}/ios` };
  const copy = new MemoryExternalCopy();
  const asked: string[] = [];
  const t = await commands({
    copy,
    accounts: new GoogleCalendars({ clientId: 'client', clientSecret: 'client-secret', redirects, fetch: google.fetch }),
    cipher: createLocalFieldCipher(Buffer.alloc(32, 7).toString('base64')),
    sync: { request: (_family, ids) => Promise.resolve(void asked.push(...ids)) },
  });
  const handle = calendarSyncOf(t.calendars);
  type Started = { authorizationUrl: string; state: string; expiresAt: string };
  type Finished = { connectionId: string; calendars: Array<{ calendarId: string; name: string; enabled: boolean }> };
  const start = (person: Person, body: object = {}) => t.send<Started>(person, 'StartCalendarConnection', { provider: 'google', platform: 'web', ...body });
  const finish = (person: Person, state: string, code = 'code-1') => t.send<Finished>(person, 'FinishCalendarConnection', { state, code });
  const connect = async (person: Person = 'guilherme', body: object = {}) => finish(person, (await start(person, body)).body.result.state);
  const enable = (calendarId: string, body: object = {}) => t.send('guilherme', 'UpdateExternalCalendar', { calendarId, enabled: true, name: 'Trabalho', ownerMemberId: 'guilherme', detail: 'full', ...body });
  return {
    ...t, google, copy, asked, handle, start, finish, connect, enable,
    sync: (calendarId: string) => t.calendars.synchronize({ familyId: FAMILY, calendarId }),
    shown: (calendarId: string) => copy.events(FAMILY, calendarId, '2020-01-01', '2030-01-01'),
    /** Connected, with the calendar "Trabalho" on. */
    working: async () => {
      const { connectionId, calendars } = (await connect()).body.result;
      const work = calendars.find(({ name }) => name === 'Trabalho')?.calendarId as string;
      await enable(work);
      return { connectionId, work };
    },
  };
};

describe('[RF-TAR-AGENDA-001] Conectar uma conta do Google', () => {
  it('[RF-TAR-AGENDA-001] C01 Conectar: a lista das agendas, todas desligadas, e nada no calendário', async () => {
    const t = await setup();
    const reply = await t.connect();
    expect(reply.status).toBe(200);
    const { connectionId, calendars } = reply.body.result;
    expect(calendars).toEqual([
      { calendarId: `${connectionId}-0`, name: 'Pessoal', enabled: false, detail: 'busyOnly', ownerMemberId: 'guilherme', lastSyncedAt: null, problem: null },
      { calendarId: `${connectionId}-1`, name: 'Trabalho', enabled: false, detail: 'busyOnly', ownerMemberId: 'guilherme', lastSyncedAt: null, problem: null },
    ]);
    expect(t.events('CalendarAccountConnected').map((e) => e.data)).toEqual([{ connectionId, provider: 'google' }]);
    expect(await t.sync(`${connectionId}-1`)).toBe('forgotten');
    expect(t.google.at('/events')).toEqual([]);
  });

  it('[RF-TAR-AGENDA-001] C02 Conta diferente da do login: a conta é a que a pessoa escolheu no Google', async () => {
    const t = await setup();
    const url = new URL((await t.start('guilherme')).body.result.authorizationUrl);
    expect(url.searchParams.get('prompt')).toBe('select_account consent');
    expect(url.searchParams.has('login_hint')).toBe(false);
    await t.connect();
    expect(await t.repo.connections(FAMILY)).toMatchObject([{ provider: 'google', connectedBy: 'guilherme', accountLabel: EMAIL }]);
  });

  it('[RF-TAR-AGENDA-001] C03 Autorização recusada: nenhuma conta nova', async () => {
    const t = await setup();
    await t.start('guilherme');
    expect(await t.repo.connections(FAMILY)).toEqual([]);
    expect(t.google.seen).toEqual([]);
    expect(t.repo.outbox).toEqual([]);
  });

  it('[RF-TAR-AGENDA-001] C04 Só leitura: os dois escopos de leitura e mais nenhum', async () => {
    const t = await setup();
    const { authorizationUrl, state, expiresAt } = (await t.start('guilherme')).body.result;
    const { origin, pathname, searchParams } = new URL(authorizationUrl);
    expect(origin + pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(searchParams.get('scope')?.split(' ')).toEqual(['https://www.googleapis.com/auth/calendar.calendarlist.readonly', 'https://www.googleapis.com/auth/calendar.events.readonly']);
    expect(Object.fromEntries(searchParams)).toMatchObject({ client_id: 'client', redirect_uri: RETURN, response_type: 'code', state, code_challenge_method: 'S256', access_type: 'offline' });
    expect(Date.parse(expiresAt) - t.now().getTime()).toBe(15 * 60_000);
    await t.finish('guilherme', state);
    const { form } = t.google.at('/token')[0] as Seen;
    expect(Object.fromEntries(form)).toMatchObject({ code: 'code-1', redirect_uri: RETURN, client_secret: 'client-secret' });
    expect(createHash('sha256').update(form.get('code_verifier') ?? '').digest('base64url')).toBe(searchParams.get('code_challenge'));
  });

  it('each platform comes back to its own address, the same in both steps', async () => {
    const t = await setup();
    const { authorizationUrl, state } = (await t.start('guilherme', { platform: 'android' })).body.result;
    expect(new URL(authorizationUrl).searchParams.get('redirect_uri')).toBe(`${RETURN}/android`);
    await t.finish('guilherme', state);
    expect(t.google.at('/token')[0]?.form.get('redirect_uri')).toBe(`${RETURN}/android`);
  });

  it('what was started works once, in time and only for who started it', async () => {
    const t = await setup();
    const { state } = (await t.start('guilherme')).body.result;
    const expired = { status: 422, body: { code: 'connection-expired' } };
    expect(await t.finish('jessica', state)).toMatchObject(expired);
    expect(await t.finish('guilherme', 'x'.repeat(43))).toMatchObject(expired);
    expect(t.google.seen).toEqual([]);
    expect((await t.finish('guilherme', state)).status).toBe(200);
    expect(await t.finish('guilherme', state)).toMatchObject(expired);
    const late = (await t.start('guilherme')).body.result.state;
    t.after({ minutes: 15 });
    expect(await t.finish('guilherme', late)).toMatchObject(expired);
    expect(t.google.at('/token')).toHaveLength(1);
  });

  it('a permission left out, a code Google refuses and Google down each say what happened, and nothing is saved', async () => {
    const t = await setup();
    t.google.scope = SCOPES[0];
    expect(await t.connect()).toMatchObject({ status: 422, body: { code: 'permission-missing' } });
    t.google.scope = SCOPES.join(' ');
    t.google.revoked = true;
    expect(await t.connect()).toMatchObject({ status: 422, body: { code: 'connection-expired' } });
    t.google.revoked = false;
    t.google.down = true;
    expect(await t.connect()).toMatchObject({ status: 503, body: { code: 'google-unavailable' } });
    expect(await t.repo.connections(FAMILY)).toEqual([]);
  });

  it('only an adult connects, up to 5 accounts in the family', async () => {
    const t = await setup();
    expect(await t.start('theo')).toMatchObject({ status: 403, body: { code: 'adult-required' } });
    for (let i = 0; i < 5; i += 1) {
      t.google.calendars = [{ id: `${i}@example.com`, summary: 'Minha', primary: true }];
      expect((await t.connect()).status).toBe(200);
    }
    expect(await t.start('jessica')).toMatchObject({ status: 422, body: { code: 'account-limit' } });
  });

  it('the token is never in an answer, in an event nor in the open in the table (RNF-SEG-021)', async () => {
    const t = await setup();
    const reply = await t.connect();
    const everything = JSON.stringify([reply.body, t.repo.outbox, [...t.repo.docs.values()]]);
    for (const secret of ['refresh-secret', 'access-', 'client-secret', 'code-1']) expect(everything).not.toContain(secret);
    expect(JSON.stringify(t.repo.outbox)).not.toContain(EMAIL);
    expect(reply.body.versions).toEqual([{ aggregateId: `connection/${reply.body.result.connectionId}`, version: 1 }]);
  });
});

describe('[RF-TAR-AGENDA-004] Manter as agendas atualizadas: Google', () => {
  it('[RF-TAR-AGENDA-004] C01 Mudança na agenda de fora e C02 evento apagado: só o que mudou é pedido', async () => {
    const t = await setup();
    const { work } = await t.working();
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião'), timed('b', 'Almoço'), { ...timed('c_1', 'Aula'), recurringEventId: 'c' }], nextSyncToken: 's1' } });
    expect(await t.sync(work)).toBe('synced');
    expect((await t.shown(work)).find((e) => e.title === 'Reunião')).toMatchObject({ when: { allDay: false, start: '2026-12-28T13:00:00Z', end: '2026-12-28T14:00:00Z' }, recurring: false });
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião', '2026-12-30'), { id: 'b', status: 'cancelled' }], nextSyncToken: 's2' } });
    expect(await t.sync(work)).toBe('synced');
    expect((await t.shown(work)).map((e) => [e.title, e.recurring, e.when.allDay ? '' : e.when.start.slice(0, 10)]).sort()).toEqual([['Aula', true, '2026-12-28'], ['Reunião', false, '2026-12-30']]);
    const [first, second] = t.google.at('/events').map(({ url }) => url);
    expect(first?.pathname).toBe('/calendar/v3/calendars/work/events');
    expect(first?.searchParams.has('timeMin') && first.searchParams.has('timeMax')).toBe(true);
    // Google refuses a period together with the token; everything else has to be the same.
    expect([second?.searchParams.get('syncToken'), second?.searchParams.has('timeMin')]).toEqual(['s1', false]);
    const same = (url: URL | undefined) => ['singleEvents', 'maxAttendees', 'fields', 'maxResults'].map((name) => url?.searchParams.get(name));
    expect(same(second)).toEqual(same(first));
    // One access token is enough for both.
    expect(t.google.at('/token').filter(({ form }) => form.get('grant_type') === 'refresh_token')).toHaveLength(1);
  });

  it('a token Google no longer knows (410) means reading everything again, and what is gone leaves', async () => {
    const t = await setup();
    const { work } = await t.working();
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião'), timed('b', 'Almoço')], nextSyncToken: 's1' } });
    await t.sync(work);
    t.google.events = (query) => (query.has('syncToken') ? { status: 410, body: {} } : { body: { items: [timed('b', 'Almoço')], nextSyncToken: 's9' } });
    expect(await t.sync(work)).toBe('synced');
    expect((await t.shown(work)).map((e) => e.title)).toEqual(['Almoço']);
    expect((await t.copy.state({ familyId: FAMILY, calendarId: work }))?.cursor).toEqual({ syncToken: 's9' });
  });

  it('a last page without a token still brings the events, and everything is read again the next time', async () => {
    const t = await setup();
    const { work } = await t.working();
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião')] } });
    expect(await t.sync(work)).toBe('synced');
    t.google.events = () => ({ body: { items: [timed('b', 'Almoço')] } });
    expect(await t.sync(work)).toBe('synced');
    expect((await t.shown(work)).map((e) => e.title)).toEqual(['Almoço']);
    expect(t.google.at('/events').every(({ url }) => url.searchParams.has('timeMin'))).toBe(true);
  });

  it('an answer cut in the middle, on any page, is a failure and takes nothing out', async () => {
    const t = await setup();
    const { work } = await t.working();
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião')] } });
    await t.sync(work);
    t.google.events = () => ({ body: '{"items":[{"id":"a","sta' });
    expect(await t.sync(work)).toBe('failed');
    t.google.events = (query) => ({ body: query.has('pageToken') ? '<html>' : { items: [], nextPageToken: 'p2' } });
    expect(await t.sync(work)).toBe('failed');
    expect((await t.shown(work)).map((e) => e.title)).toEqual(['Reunião']);
  });

  it('reads every page; leaves out what the person declined, the place of work and what is outside the period', async () => {
    const t = await setup();
    const { work } = await t.working();
    const guests = [{ self: true, responseStatus: 'declined' }];
    const pages: Json[] = [
      { items: [timed('a', 'Reunião'), timed('no', 'Recusada', undefined, { attendees: guests })], nextPageToken: 'p2' },
      { items: [{ id: 'trip', status: 'confirmed', summary: 'Viagem', start: { date: '2026-12-26' }, end: { date: '2026-12-29' } }, timed('home', 'Casa', undefined, { eventType: 'workingLocation' }), timed('far', 'Longe', '2029-01-01')], nextSyncToken: 's1' },
    ];
    t.google.events = (query) => ({ body: pages[query.get('pageToken') === 'p2' ? 1 : 0] as Json });
    await t.sync(work);
    expect((await t.shown(work)).map((e) => [e.title, e.when])).toEqual(
      expect.arrayContaining([['Viagem', { allDay: true, startDate: '2026-12-26', endDate: '2026-12-28' }], ['Reunião', expect.anything()]]),
    );
    expect(await t.shown(work)).toHaveLength(2);
  });

  it('[RF-TAR-AGENDA-004] C04 Agenda de fora indisponível: limite de pedidos ou erro do Google não tira nada nem pede reconexão', async () => {
    const t = await setup();
    const { work } = await t.working();
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião')], nextSyncToken: 's1' } });
    await t.sync(work);
    for (const [status, reason] of [[403, 'rateLimitExceeded'], [429, 'rateLimitExceeded'], [500, 'backendError'], [404, 'notFound']] as const) {
      t.google.events = () => ({ status, body: { error: { errors: [{ reason }] } } });
      expect(await t.sync(work)).toBe('failed');
    }
    expect(await t.shown(work)).toHaveLength(1);
    expect(await t.copy.state({ familyId: FAMILY, calendarId: work })).toMatchObject({ reauthRequired: false, failures: 4 });
  });

  it('each account calendar is read again within the 5 minutes of the goal (RNF-DISP-011)', async () => {
    const t = await setup();
    const { work } = await t.working();
    for (let i = 0; i < 4; i += 1) await t.sync(work);
    const state = await t.copy.state({ familyId: FAMILY, calendarId: work });
    expect((Date.parse(state?.nextAt ?? '') - t.now().getTime()) / 60_000).toBe(4);
  });
});

describe('[RF-TAR-AGENDA-005] Avisar e reconectar quando a conexão cai: Google', () => {
  it('[RF-TAR-AGENDA-005] C01 Acesso retirado no Google: pede para reconectar na hora, uma vez, e os eventos ficam', async () => {
    const t = await setup();
    const { work, connectionId } = await t.working();
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião')], nextSyncToken: 's1' } });
    await t.sync(work);
    t.google.revoked = true;
    t.google.events = () => ({ status: 401, body: {} });
    await t.sync(work);
    await t.sync(work);
    expect(t.events('CalendarConnectionBroken').map((e) => e.data)).toEqual([{ connectionId, reason: 'reauthRequired' }]);
    expect(await t.shown(work)).toHaveLength(1);
  });

  it('[RF-TAR-AGENDA-005] C01 Acesso retirado no Google: uma falha passageira não esconde o aviso nem o repete', async () => {
    const t = await setup();
    const { work, connectionId } = await t.working();
    await t.sync(work);
    t.google.revoked = true;
    t.google.events = () => ({ status: 401, body: {} });
    await t.sync(work);
    t.google.down = true;
    await t.sync(work);
    expect(await t.copy.state({ familyId: FAMILY, calendarId: work })).toMatchObject({ reauthRequired: true, announced: true });
    t.google.down = false;
    await t.sync(work);
    expect(t.events('CalendarConnectionBroken')).toHaveLength(1);
    // With a new access, the same failure is only a failure, and losing it again is said again.
    t.google.revoked = false;
    await t.finish('guilherme', (await t.start('guilherme', { connectionId })).body.result.state);
    t.google.down = true;
    await t.sync(work);
    expect(await t.copy.state({ familyId: FAMILY, calendarId: work })).toMatchObject({ reauthRequired: false, announced: false });
    t.google.down = false;
    t.google.revoked = true;
    await t.sync(work);
    expect(t.events('CalendarConnectionBroken')).toHaveLength(2);
  });

  it('[RF-TAR-AGENDA-005] C01 Acesso retirado no Google: um aviso por conta, mesmo com três agendas ao mesmo tempo', async () => {
    const t = await setup();
    t.google.calendars = [{ id: 'other', summary: 'Outra' }, ...t.google.calendars];
    const { connectionId, calendars } = (await t.connect()).body.result;
    for (const { calendarId, name } of calendars) await t.enable(calendarId, { name });
    t.google.revoked = true;
    await Promise.all(calendars.map(({ calendarId }) => t.sync(calendarId)));
    expect(calendars).toHaveLength(3);
    expect(t.events('CalendarConnectionBroken').map((e) => e.data)).toEqual([{ connectionId, reason: 'reauthRequired' }]);
    for (const { calendarId } of calendars) expect(await t.copy.state({ familyId: FAMILY, calendarId })).toMatchObject({ reauthRequired: true });
  });

  it('[RF-TAR-AGENDA-005] C02 Reconectar: as mesmas escolhas, a mesma conexão e a atualização volta', async () => {
    const t = await setup();
    const { work, connectionId } = await t.working();
    await t.enable(work, { name: 'Firma', detail: 'busyOnly' });
    t.google.revoked = true;
    await t.sync(work);
    t.google.revoked = false;
    t.google.calendars = [{ id: 'new', summary: 'Nova' }, ...t.google.calendars];
    const { authorizationUrl, state } = (await t.start('guilherme', { connectionId })).body.result;
    expect(new URL(authorizationUrl).searchParams.get('login_hint')).toBe(EMAIL);
    const { result } = (await t.finish('guilherme', state)).body;
    expect(result).toMatchObject({ connectionId, calendars: [{ name: 'Pessoal', enabled: false }, { calendarId: `${connectionId}-2`, name: 'Nova', enabled: false }, { calendarId: work, name: 'Firma', enabled: true, detail: 'busyOnly' }] });
    expect(t.asked).toEqual([work]);
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião')], nextSyncToken: 's1' } });
    expect(await t.sync(work)).toBe('synced');
    expect(await t.copy.state({ familyId: FAMILY, calendarId: work })).toMatchObject({ reauthRequired: false, announced: false });
    expect(await t.repo.connections(FAMILY)).toHaveLength(1);
  });

  it('only who connected connects again, and with the same account', async () => {
    const t = await setup();
    const { connectionId } = await t.working();
    expect(await t.start('jessica', { connectionId })).toMatchObject({ status: 403, body: { code: 'only-who-connected' } });
    expect(await t.start('guilherme', { connectionId: 'none' })).toMatchObject({ status: 404, body: { code: 'connection-not-found' } });
    t.google.calendars = [{ id: 'terceira@example.com', summary: 'x', primary: true }];
    expect(await t.connect('guilherme', { connectionId })).toMatchObject({ status: 422, body: { code: 'other-account' } });
  });
});

describe('[RF-TAR-AGENDA-006] Desconectar uma agenda ou conta: Google', () => {
  it('[RF-TAR-AGENDA-006] C01 Desconectar o Google: o acesso é devolvido e os eventos saem', async () => {
    const t = await setup();
    const { work, connectionId } = await t.working();
    t.google.events = () => ({ body: { items: [timed('a', 'Reunião')], nextSyncToken: 's1' } });
    await t.sync(work);
    expect((await t.send('guilherme', 'DisconnectCalendarAccount', { connectionId })).status).toBe(200);
    const [ended] = t.events('CalendarAccountDisconnected');
    expect(ended?.data).toEqual({ connectionId, reason: 'requested' });
    // Google does not answer: the message goes back to the queue and the token stays to be given back.
    t.google.down = true;
    await expect(t.handle(ended as never)).rejects.toThrow('unreachable');
    t.google.down = false;
    await t.handle(ended as never);
    await t.handle(ended as never);
    expect(t.google.at('/revoke').map(({ form }) => form.get('token'))).toEqual(['refresh-secret', 'refresh-secret']);
    expect(await t.shown(work)).toEqual([]);
    expect([...t.repo.docs.values()].find((d) => d.kind === 'CREDENTIAL')).toMatchObject({ cipher: null });
    expect([...t.repo.docs.values()].find((d) => d.kind === 'CONNECTION')).toMatchObject({ accountLabel: null, calendars: [], deleted: true });
  });
});

it('the access is given back only when no other connection of the family uses the account', async () => {
  const t = await setup();
  const [his, hers] = [(await t.connect('guilherme')).body.result.connectionId, (await t.connect('jessica')).body.result.connectionId];
  const disconnect = async (person: Person, connectionId: string) => {
    await t.send(person, 'DisconnectCalendarAccount', { connectionId });
    await t.handle(t.events('CalendarAccountDisconnected').at(-1) as never);
  };
  const stored = (id: string) => [...t.repo.docs.values()].filter((d) => d.id === id);
  await disconnect('guilherme', his);
  expect(t.google.at('/revoke')).toEqual([]);
  expect(stored(his)).toEqual(expect.arrayContaining([expect.objectContaining({ kind: 'CREDENTIAL', cipher: null }), expect.objectContaining({ kind: 'CONNECTION', accountLabel: null, calendars: [] })]));
  await disconnect('jessica', hers);
  expect(t.google.at('/revoke')).toHaveLength(1);
});

it('the secret of the client missing turns off only Google; another failure of the secrets stops the start', async () => {
  const { loadConfig, readSecrets } = await import('../src/main/config.ts');
  const vars = { SERVICE_ENV: 'test', PSEUDONYM_SECRET_ID: 'p', GOOGLE_CALENDAR_CLIENT_ID: 'c', GOOGLE_CALENDAR_CLIENT_SECRET_ID: 'g', GOOGLE_CALENDAR_RETURN_URL: RETURN };
  const reader = (problem?: string) => (id: string) => (id === 'g' && problem ? Promise.reject(Object.assign(new Error('secret'), { name: problem })) : Promise.resolve(`value-${id}`));
  const lines: string[] = [];
  const read = async (problem?: string) => loadConfig(await readSecrets(vars, reader(problem), (line) => void lines.push(line)));
  expect(await read()).toMatchObject({ google: { clientSecret: 'value-g' } });
  expect(lines).toEqual([]);
  expect(await read('ResourceNotFoundException')).toMatchObject({ google: undefined, pseudonymSecret: 'value-p' });
  expect(lines.map((line) => JSON.parse(line))).toMatchObject([{ level: 'error', operation: 'google-calendar-secret', problem: 'ResourceNotFoundException' }]);
  await expect(read('ThrottlingException')).rejects.toThrow();
});

describe('[RF-BKO-ACAO-007] the connected calendars in the copy of the data of a person', () => {
  it('who connected has the whole connection; the others, only the calendars that are on in their name', async () => {
    const t = await setup();
    const { connectionId, calendars } = (await t.connect('jessica')).body.result;
    const work = calendars.find(({ name }) => name === 'Trabalho')?.calendarId as string;
    const [connection] = await t.repo.connections(FAMILY);
    const record = { ...connection } as Json;
    expect(connectionFor(record, 'guilherme')).toBeUndefined();
    await t.send('jessica', 'UpdateExternalCalendar', { calendarId: work, enabled: true, name: 'Trabalho', ownerMemberId: 'guilherme', detail: 'full' });
    const after = { ...(await t.repo.connections(FAMILY))[0] } as Json;
    expect(connectionFor(after, 'jessica')).toBe(after);
    expect(connectionFor(after, 'guilherme')).toEqual({ id: connectionId, provider: 'google', calendars: [{ calendarId: work, name: 'Trabalho', enabled: true, detail: 'full', ownerMemberId: 'guilherme' }] });
    expect(connectionFor(after, 'theo')).toBeUndefined();
  });

  it('what was started and the token are left out', () => {
    expect(IGNORED_KINDS).toEqual(expect.arrayContaining(['PENDING', 'CREDENTIAL']));
  });
});

it('without a client registered with Google, connecting says that it is not available', async () => {
  const { loadConfig } = await import('../src/main/config.ts');
  expect(loadConfig({ SERVICE_ENV: 'test' }).google).toBeUndefined();
  expect(() => loadConfig({ SERVICE_ENV: 'test', GOOGLE_CALENDAR_CLIENT_ID: 'c' })).toThrow('GOOGLE_CALENDAR_CLIENT_SECRET');
  const t = await commands({ accounts: undefined } as never);
  expect(await t.send('guilherme', 'StartCalendarConnection', { provider: 'google', platform: 'web' })).toMatchObject({ status: 503, body: { code: 'google-unavailable' } });
});
