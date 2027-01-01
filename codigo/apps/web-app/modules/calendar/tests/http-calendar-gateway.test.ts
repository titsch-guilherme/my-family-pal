import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpCalendarGateway } from '../src/adapters/outbound/http-calendar-gateway.ts';
import { EventRefusedError } from '../src/domain/calendar-gateway.ts';

const client = (answers: Readonly<Record<string, unknown>>) => {
  const sent: HttpRequest[] = [];
  const http: HttpClient = {
    request: async <T>(r: HttpRequest) => {
      sent.push(r);
      const answer = answers[r.path.split('/').at(-1)!.split('?')[0]!];
      if (answer instanceof Error) throw answer;
      return answer as T;
    },
  };
  return { http, sent };
};
const refused = (status: number, code: string) => new HttpError({ kind: 'http', correlationId: 'c', status, problem: { type: 'about:blank', title: code, status, code } });
const entry = { kind: 'event', eventId: 'e1', occurrenceDate: null, occurrenceKey: null, title: 'Ioga', when: { allDay: true, startDate: '2026-12-08', endDate: '2026-12-08' }, memberIds: [], location: null, calendarId: null };
const period = { familyId: 'f1', from: '2026-12-01', to: '2026-12-31', today: '2026-12-08' };

describe('HTTP gateway of the calendar', () => {
  it('asks the notifications service for the choices of the reminders, without the devices, and sends only what changed', async () => {
    const { http, sent } = client({ GetReminderPreferences: { data: { chores: true, events: false, hideDetails: false, devices: [{ deviceId: 'aparelho-1', platform: 'ios' }] } }, UpdateReminderPreferences: {} });
    const gateway = createHttpCalendarGateway(http);
    expect(await gateway.getReminders({ familyId: 'f1' })).toEqual({ chores: true, events: false, hideDetails: false });
    await gateway.updateReminders({ familyId: 'f1', hideDetails: true });
    expect(sent.map((r) => r.path.split('?')[0])).toEqual(['/api/notifications/v1/queries/GetReminderPreferences', '/api/notifications/v1/commands/UpdateReminderPreferences']);
    expect(sent[1]?.body).toEqual({ familyId: 'f1', hideDetails: true });
  });

  it('reads the family with who is an adult and who has an account', async () => {
    const { http } = client({
      GetMyContext: { data: { userId: 'u1', family: { familyId: 'f1', name: 'Família', memberId: 'm1', kind: 'adult' } } },
      ListFamilyMembers: { data: { items: [{ memberId: 'm1', displayName: 'Guilherme', kind: 'adult', hasLinkedAccount: true }, { memberId: 'm2', displayName: 'Ana', kind: 'adult', status: 'invited' }, { memberId: 'm3', displayName: 'Lia', kind: 'dependent', hasLinkedAccount: false }] } },
    });
    expect((await createHttpCalendarGateway(http).getContext())?.members).toEqual([
      { memberId: 'm1', displayName: 'Guilherme', isAdult: true, hasAccount: true },
      { memberId: 'm3', displayName: 'Lia', isAdult: false, hasAccount: false },
    ]);
  });

  it('the events wait for what this session wrote; the chores do not wait for the events (ADR-0078)', async () => {
    const { http, sent } = client({
      CreateEvent: { data: { commandId: 'c1', aggregateId: 'e1', versions: [{ aggregateId: 'calevent/e1', version: 1 }] } },
      ListCalendarEntries: { data: { entries: [entry, { ...entry, kind: 'chore', eventId: 's1' }] } },
    });
    const gateway = createHttpCalendarGateway(http);
    await gateway.createEvent({ familyId: 'f1', title: 'Ioga', when: { allDay: true, startDate: '2026-12-08', endDate: '2026-12-08' }, memberIds: [], reminders: [], timeZone: 'America/New_York' });
    await gateway.listEvents(period);
    expect(JSON.stringify(sent.at(-1))).toContain('calevent/e1:1');
    expect((await gateway.listChores(period)).map((i) => i.id)).toEqual(['s1']);
    expect(JSON.stringify(sent.at(-1))).not.toContain('calevent/e1');
  });

  it('creating again after a lost answer goes with the same key, so nothing is made twice (DIV-2084)', async () => {
    const sent: HttpRequest[] = [];
    let lost = true;
    const http: HttpClient = {
      request: async <T>(r: HttpRequest) => {
        sent.push(r);
        if (lost) throw new Error('network');
        return { data: { commandId: 'c', aggregateId: 'x', versions: [], result: {} } } as T;
      },
    };
    const gateway = createHttpCalendarGateway(http);
    const event = { familyId: 'f1', title: 'Ioga', when: { allDay: true, startDate: '2026-12-08', endDate: '2026-12-08' }, memberIds: [], reminders: [], timeZone: 'America/New_York' } as const;
    for (const make of [() => gateway.createEvent(event), () => gateway.subscribeLink({ familyId: 'f1', url: 'https://example.com/a.ics', name: 'Escola' } as never)]) {
      sent.length = 0;
      lost = true;
      await expect(make()).rejects.toThrow('network');
      lost = false;
      await make();
      await make();
      const [first, again, another] = sent.map((r) => r.idempotencyKey);
      expect(first).toBeTruthy();
      expect(again).toBe(first);
      expect(another).not.toBe(first);
    }
  });

  it('says why the service refused', async () => {
    const { http } = client({ GetEvent: refused(404, 'occurrence-not-found'), UpdateEvent: refused(409, 'version-conflict') });
    const gateway = createHttpCalendarGateway(http);
    await expect(gateway.getEvent({ familyId: 'f1', eventId: 'e1' })).rejects.toMatchObject({ name: 'EventRefusedError', reason: 'gone' });
    await expect(gateway.updateEvent({ familyId: 'f1', eventId: 'e1', scope: 'all', changes: {}, expectedVersion: 1 })).rejects.toBeInstanceOf(EventRefusedError);
    for (const [code, reason] of [['event-too-long', 'tooLong'], ['too-many-exceptions', 'tooManyChanges']] as const) {
      await expect(createHttpCalendarGateway(client({ DeleteEvent: refused(422, code) }).http).deleteEvent({ familyId: 'f1', eventId: 'e1', scope: 'all' })).rejects.toMatchObject({ reason });
    }
  });

  it('only an approved menu shows, and a plan of somebody else is nothing instead of an error', async () => {
    const menu = (status: string) => ({ data: { menu: { status, meals: [{ date: '2026-12-08', meal: 'lunch', recipeId: 'r1', recipeName: 'Frango', servings: [{ memberId: 'm1' }] }] } } });
    const week = { familyId: 'f1', weekStart: '2026-12-07' };
    expect(await createHttpCalendarGateway(client({ GetWeeklyMenu: menu('draft') }).http).listMeals(week)).toEqual([]);
    expect(await createHttpCalendarGateway(client({ GetWeeklyMenu: menu('approved') }).http).listMeals(week)).toEqual([{ date: '2026-12-08', meal: 'lunch', name: 'Frango', memberIds: ['m1'] }]);
    const plan = { familyId: 'f1', memberId: 'm2' };
    expect(await createHttpCalendarGateway(client({ GetWorkoutPlan: refused(403, 'forbidden') }).http).getWorkoutPlan(plan)).toBeNull();
    await expect(createHttpCalendarGateway(client({ GetWorkoutPlan: refused(500, 'internal') }).http).getWorkoutPlan(plan)).rejects.toThrow();
  });

  it('a weekly plan takes the name of each workout', async () => {
    const { http } = client({
      GetWorkoutPlan: { data: { active: { model: 'weekly', days: [{ weekday: 'tue', workoutId: 'w1', time: '07:00' }, { weekday: 'wed', workoutId: null }] }, next: null } },
      ListWorkouts: { data: { items: [{ workoutId: 'w1', name: 'Pernas' }] } },
    });
    expect(await createHttpCalendarGateway(http).getWorkoutPlan({ familyId: 'f1', memberId: 'm1' })).toEqual({ model: 'weekly', days: [{ workoutId: 'w1', name: 'Pernas', weekday: 2, time: '07:00' }] });
  });

  it('the connected calendars wait for what this session wrote, and the link never comes back', async () => {
    const { http, sent } = client({
      SubscribeCalendarLink: { data: { commandId: 'c1', result: { calendarId: 'k1-0' }, versions: [{ aggregateId: 'connection/k1', version: 1 }] } },
      ListCalendarConnections: { data: { accounts: [], links: [], enabledCount: 0, enabledLimit: 20 } },
      StartCalendarConnection: { data: { commandId: 'c2', result: { authorizationUrl: 'https://accounts.google.com/x', state: 's', expiresAt: 'z' } } },
    });
    const gateway = createHttpCalendarGateway(http);
    expect(await gateway.subscribeLink({ familyId: 'f1', url: 'https://a.example/a.ics', name: 'Escola', ownerMemberId: null, detail: 'full' })).toBeUndefined();
    await gateway.listConnections({ familyId: 'f1' });
    expect(JSON.stringify(sent.at(-1))).toContain('connection/k1:1');
    expect(await gateway.startConnection({ familyId: 'f1' })).toBe('https://accounts.google.com/x');
    expect(sent.at(-1)?.body).toEqual({ familyId: 'f1', provider: 'google', platform: 'web' });
  });

  it('says why a link or an account was refused', async () => {
    const { http } = client({ StartCalendarConnection: refused(422, 'google-not-offered'), SubscribeCalendarLink: refused(422, 'link-not-a-calendar'), FinishCalendarConnection: refused(422, 'permission-missing'), UpdateExternalCalendar: refused(503, 'google-unavailable') });
    const gateway = createHttpCalendarGateway(http);
    const choices = { name: 'Escola', ownerMemberId: null, detail: 'full' } as const;
    await expect(gateway.subscribeLink({ familyId: 'f1', url: 'https://a.example', ...choices })).rejects.toMatchObject({ name: 'AgendaRefusedError', reason: 'notACalendar' });
    await expect(gateway.startConnection({ familyId: 'f1' })).rejects.toMatchObject({ reason: 'notOffered' });
    await expect(gateway.finishConnection({ familyId: 'f1', state: 's', code: 'c' })).rejects.toMatchObject({ reason: 'permissionMissing' });
    await expect(gateway.updateAgenda({ familyId: 'f1', calendarId: 'k', enabled: true, ...choices })).rejects.toBeInstanceOf(HttpError);
  });
});
