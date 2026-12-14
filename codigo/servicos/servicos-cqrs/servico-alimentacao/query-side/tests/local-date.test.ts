import { describe, expect, it } from 'vitest';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

// "Today" is the client's day in the time zone of `X-Time-Zone` (DEC-333), not UTC with a day of slack.
describe('Data local do cliente (DEC-333)', () => {
  it('[RF-ALI-DIARIO-002] C03 Dia futuro pelo dia do aparelho', async () => {
    // NOW (2026-12-08T12:00Z) is already 9 December in Kiritimati (UTC+14) and still 8 December in São Paulo.
    const h = await makeHarness();
    const diary = (timeZone?: string) =>
      h.get<{ estimated: boolean }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-09' }, timeZone ? { 'x-time-zone': timeZone } : {});
    expect((await diary('America/Sao_Paulo')).body.estimated).toBe(true);
    expect((await diary()).body.estimated).toBe(true);
    expect((await diary('Pacific/Kiritimati')).body.estimated).toBe(false);
  });

  it('fuso que não é IANA responde 400 invalid-time-zone', async () => {
    const h = await makeHarness();
    const r = await h.get(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-08' }, { 'x-time-zone': 'Mars/Olympus' });
    expect(r.status).toBe(400);
    expect(r.body.code).toBe('invalid-time-zone');
  });
});
