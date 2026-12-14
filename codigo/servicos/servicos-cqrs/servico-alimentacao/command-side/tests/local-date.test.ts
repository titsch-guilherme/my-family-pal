import { describe, expect, it } from 'vitest';
import { ARROZ, logBody } from './diary-helpers.ts';
import { FAMILY, NOW, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, seedRecipes } from './menu-helpers.ts';
import { seedBaseFoods } from '../src/main/local.ts';

// "Today" is the client's day in the time zone of `X-Time-Zone` (DEC-333), not UTC with a day of slack.
const rice = [{ kind: 'food', foodId: ARROZ }];
const zone = (timeZone: string) => ({ 'x-time-zone': timeZone });

describe('Data local do cliente (DEC-333)', () => {
  it('[RF-ALI-CARDAPIO-008] C02 Semana passada: o domingo à noite em São Paulo ainda é a semana atual', async () => {
    // 2026-12-14T02:00Z is Sunday 13 at 23:00 in São Paulo and already Monday 14 in UTC.
    const h = await makeHarness(seedBaseFoods(), new Date('2026-12-14T02:00:00.000Z'));
    await seedRecipes(h);
    const inUtc = await h.send(PEOPLE.guilherme, 'GenerateWeeklyMenu', { familyId: FAMILY, weekStart: WEEK }, zone('UTC'));
    expect(inUtc.status).toBe(409);
    expect(inUtc.body.code).toBe('past-week');
    const inSaoPaulo = await h.send(PEOPLE.guilherme, 'GenerateWeeklyMenu', { familyId: FAMILY, weekStart: WEEK }, zone('America/Sao_Paulo'));
    expect(inSaoPaulo.status).toBe(200);
  });

  it('[RF-ALI-DIARIO-011] data futura pelo dia do aparelho, sem a folga de um dia em UTC', async () => {
    // NOW (2026-12-08T12:00Z) is already 9 December in Kiritimati (UTC+14) and still 8 December in São Paulo.
    const h = await makeHarness();
    expect(NOW.toISOString()).toBe('2026-12-08T12:00:00.000Z');
    const tomorrow = logBody(rice, { date: '2026-12-09' });
    expect((await h.send(PEOPLE.marina, 'LogFood', tomorrow, zone('America/Sao_Paulo'))).body.code).toBe('future-date');
    expect((await h.send(PEOPLE.marina, 'LogFood', tomorrow)).body.code).toBe('future-date');
    expect((await h.send(PEOPLE.marina, 'LogFood', tomorrow, zone('Pacific/Kiritimati'))).status).toBe(200);
  });

  it('fuso que não é IANA responde 400 invalid-time-zone', async () => {
    const h = await makeHarness();
    const r = await h.send(PEOPLE.marina, 'LogFood', logBody(rice), zone('Mars/Olympus'));
    expect(r.status).toBe(400);
    expect(r.body.code).toBe('invalid-time-zone');
  });
});
