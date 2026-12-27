import { describe, expect, it } from 'vitest';
import { makeChat } from '../chat.ts';
import { as, NOW } from '../helpers.ts';
import { ScriptedModel, say } from '../scripted-model.ts';
import { adminContractErrors } from './contract.ts';
import { CAP, EXCEPTION, makeAdmin, NO_EXCEPTION, PAUSE, REASON, RESUME } from './world.ts';

const FAMILY = { familyId: 'fam-1', familyName: 'Família de Guilherme' };
const GUILHERME = { userId: 'guilherme', userName: 'Guilherme' };
const SETTINGS = 'AdminGetAssistantUsageSettings';
const USAGE = 'AdminGetAssistantUsage';

const at = (day: string) => new Date(`${day}T12:00:00.000Z`);

/** The backoffice and the chat over the same stores and the same clock, which the test moves. */
const world = async (spentUsd = 0) => {
  let now = NOW;
  const clock = { now: () => now };
  const admin = makeAdmin(undefined, clock);
  if (spentUsd > 0) await admin.usage.addFamilyUse(FAMILY, NOW, { microUsd: spentUsd * 1_000_000 });
  const chat = await makeChat(new ScriptedModel(...Array.from({ length: 5 }, () => say('Pronto.'))), { ...admin, clock });
  const stateFor = async (user: string) => {
    const { availability, pausedUntil } = (await chat.app.inject({ url: '/agent/v1/queries/GetAssistantStart', headers: as(user) })).json() as { availability: string; pausedUntil?: string };
    return pausedUntil ? `${availability} ${pausedUntil}` : availability;
  };
  return { admin, chat, stateFor, moveTo: (day: string) => void (now = at(day)) };
};

describe('RF-BKO-USOIA-003 Definir uma exceção de teto para uma família', () => {
  it('[RF-BKO-USOIA-003] C01 Exceção com prazo', async () => {
    const { admin, stateFor } = await world(3.5);
    expect(await stateFor('guilherme')).toBe('limit_reached');
    const body = { ...FAMILY, monthlyCapUsd: 6, until: '2027-01-31' };
    expect((await admin.preview('rafa', EXCEPTION, body)).body.result).toMatchObject({ effect: expect.stringContaining('de USD 3,00 para USD 6,00 por mês, até 31/01/2027'), target: { type: 'family', id: 'fam-1', label: 'Família de Guilherme' } });

    const set = await admin.change('rafa', EXCEPTION, body);
    expect(set).toMatchObject({ status: 200, body: { result: { exception: { ...body, reasonText: REASON.text, setBy: 'Rafa', setAt: NOW.toISOString() } } } });
    expect(adminContractErrors(EXCEPTION, set.body.result)).toEqual([]);
    expect(await stateFor('guilherme')).toBe('available');

    const settings = (await admin.query('bia', SETTINGS)).body;
    expect(settings.exceptions).toEqual([set.body.result.exception]);
    expect(adminContractErrors(SETTINGS, settings)).toEqual([]);
    expect((await admin.query('bia', USAGE)).body.families).toMatchObject([{ familyId: 'fam-1', capUsd: 6, capSource: 'exception', available: true }]);
    expect(admin.trail.records.findLast(({ operation }) => operation === EXCEPTION)).toMatchObject({ result: 'done', familyId: 'fam-1', reason: REASON, changes: [{ field: 'monthlyCapUsd', before: null, after: 6 }, { field: 'until', after: '2027-01-31' }] });
  });

  it('[RF-BKO-USOIA-003] C02 Fim da exceção', async () => {
    const { admin, stateFor, moveTo } = await world(3.5);
    await admin.change('rafa', EXCEPTION, { ...FAMILY, monthlyCapUsd: 6, until: '2026-12-20' });
    moveTo('2026-12-20');
    expect(await stateFor('guilherme')).toBe('available');
    moveTo('2026-12-21');
    expect(await stateFor('guilherme')).toBe('limit_reached');
    expect((await admin.query('bia', SETTINGS)).body.exceptions).toEqual([]);
    expect((await admin.query('bia', USAGE)).body.families).toMatchObject([{ capUsd: 3, capSource: 'default' }]);
  });

  it('[RF-BKO-USOIA-003] C03 Remover antes do prazo', async () => {
    const { admin, stateFor } = await world(3.5);
    await admin.change('rafa', EXCEPTION, { ...FAMILY, monthlyCapUsd: 6 });
    expect((await admin.preview('rafa', NO_EXCEPTION, { familyId: 'fam-1' })).body.result.effect).toContain('volta de USD 6,00 para o padrão, USD 3,00');
    expect((await admin.change('rafa', NO_EXCEPTION, { familyId: 'fam-1' })).status).toBe(200);
    expect(await stateFor('guilherme')).toBe('limit_reached');
    expect(await admin.preview('rafa', NO_EXCEPTION, { familyId: 'fam-1' })).toMatchObject({ body: { code: 'no_cap_exception' } });
  });

  it('[RF-BKO-USOIA-006] C01 Histórico: the exceptions are in it too, set and removed (RN-BKO-USOIA-005)', async () => {
    const { admin } = await world();
    await admin.change('rafa', EXCEPTION, { ...FAMILY, monthlyCapUsd: 6 });
    await admin.change('rafa', NO_EXCEPTION, { familyId: 'fam-1' });
    const { body } = await admin.query('bia', 'AdminListAssistantSettingChanges');
    expect(adminContractErrors('AdminListAssistantSettingChanges', body)).toEqual([]);
    const line = { setting: 'familyException', familyId: 'fam-1', field: null, by: 'Rafa', channel: 'web', reason: REASON.text };
    expect(body.items).toMatchObject([{ ...line, previous: 6, current: null }, { ...line, previous: null, current: 6 }]);
  });

  it('an exception that is over is not the previous value of the next one, in the history nor in the trail', async () => {
    const { admin, moveTo } = await world();
    await admin.change('rafa', EXCEPTION, { ...FAMILY, monthlyCapUsd: 6, until: '2026-12-20' });
    moveTo('2026-12-21');
    await admin.change('rafa', EXCEPTION, { ...FAMILY, monthlyCapUsd: 5 });
    expect((await admin.query('bia', 'AdminListAssistantSettingChanges')).body.items[0]).toMatchObject({ previous: null, current: 5 });
    expect(admin.trail.records.findLast(({ operation }) => operation === EXCEPTION)).toMatchObject({ changes: [{ field: 'monthlyCapUsd', before: null, after: 5 }, { field: 'until', before: null, after: null }] });
  });

  it('[RF-BKO-USOIA-003] C04 Suporte não define exceção', async () => {
    const { admin } = await world();
    for (const name of [EXCEPTION, NO_EXCEPTION]) expect(await admin.preview('bia', name, { familyId: 'fam-1', ...(name === EXCEPTION ? { monthlyCapUsd: 6 } : {}) })).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    expect(await admin.controls.exceptions()).toEqual([]);
  });

  it('a new default says nothing about a family with an exception (RN-BKO-USOIA-006)', async () => {
    const { admin } = await world(3.5);
    await admin.change('rafa', EXCEPTION, { ...FAMILY, monthlyCapUsd: 6 });
    expect((await admin.preview('rafa', CAP, { monthlyCapUsd: 4 })).body.result.counts).toMatchObject({ familiesReturning: 0, familiesLosing: 0 });
  });

  it('refuses a date that is over', async () => {
    const { admin } = await world();
    expect((await admin.preview('rafa', EXCEPTION, { ...FAMILY, monthlyCapUsd: 6, until: '2026-12-07' })).status).toBe(400);
    expect((await admin.preview('rafa', PAUSE, { ...FAMILY, scope: 'family', until: '2026-12-08' })).status).toBe(400);
  });
});

describe('RF-BKO-USOIA-007 Pausar e retomar o assistente de uma pessoa ou de uma família', () => {
  it('[RF-BKO-USOIA-007] C01 Pausar uma família com prazo', async () => {
    const { admin, chat, stateFor } = await world();
    const body = { ...FAMILY, scope: 'family', until: '2026-12-20' };
    expect((await admin.preview('rafa', PAUSE, body)).body.result.effect).toContain('Toda a família fica sem o assistente até 20/12/2026');
    const paused = await admin.change('rafa', PAUSE, body);
    expect(paused).toMatchObject({ status: 200, body: { result: { pause: { ...body, userId: null, userName: null, setBy: 'Rafa' } } } });
    expect(adminContractErrors(PAUSE, paused.body.result)).toEqual([]);
    for (const user of ['guilherme', 'ana']) expect(await stateFor(user)).toBe('paused 2026-12-20');
    const { events } = await chat.send('oi');
    expect(events).toMatchObject([{ type: 'message.failed', notice: { messageKey: 'assistant.paused.title', params: { date: '2026-12-20' } } }]);
    // The reason is of the team only (RN-BKO-USOIA-009).
    expect(JSON.stringify(events)).not.toContain(REASON.text);
    // The passkey is asked for again (RN-BKO-USOIA-002).
    expect(await admin.change('rafa', PAUSE, body, { minutesAgo: 10 })).toMatchObject({ status: 401, body: { code: 'reauth_required' } });
  });

  it('[RF-BKO-USOIA-007] C02 Pausar só uma pessoa', async () => {
    const { admin, stateFor } = await world();
    const { body } = await admin.change('rafa', PAUSE, { ...FAMILY, ...GUILHERME, scope: 'user' });
    expect(body.result.pause).toMatchObject({ ...GUILHERME, scope: 'user', until: null });
    expect([await stateFor('guilherme'), await stateFor('ana')]).toEqual(['paused', 'available']);
    expect(admin.trail.records.at(-1)).toMatchObject({ target: { type: 'user', id: 'guilherme', label: 'Guilherme' }, familyId: 'fam-1', recentPasskey: true });
    expect((await admin.preview('rafa', PAUSE, { ...FAMILY, scope: 'user' })).status).toBe(400);
  });

  it('[RF-BKO-USOIA-007] C03 Retomar antes do prazo', async () => {
    const { admin, stateFor } = await world();
    await admin.change('rafa', PAUSE, { ...FAMILY, scope: 'family', until: '2026-12-20' });
    const resume = { familyId: 'fam-1', scope: 'family' };
    expect((await admin.preview('rafa', RESUME, resume)).body.result.effect).toContain('toda a família. A pausa estava até 20/12/2026');
    expect((await admin.change('rafa', RESUME, resume)).status).toBe(200);
    expect(await stateFor('guilherme')).toBe('available');
    expect(await admin.preview('rafa', RESUME, resume)).toMatchObject({ body: { code: 'not_paused' } });
  });

  it('[RF-BKO-USOIA-007] C04 Fim do prazo', async () => {
    const { admin, stateFor, moveTo } = await world();
    await admin.change('rafa', PAUSE, { ...FAMILY, scope: 'family', until: '2026-12-20' });
    moveTo('2026-12-19');
    expect(await stateFor('guilherme')).toBe('paused 2026-12-20');
    // The day the person was told about.
    moveTo('2026-12-20');
    expect(await stateFor('guilherme')).toBe('available');
  });

  it('with the family and the person paused, shows the pause that ends last', async () => {
    const { admin, stateFor } = await world(9);
    await admin.change('rafa', PAUSE, { ...FAMILY, scope: 'family', until: '2026-12-20' });
    await admin.change('rafa', PAUSE, { ...FAMILY, ...GUILHERME, scope: 'user', until: '2026-12-28' });
    expect([await stateFor('guilherme'), await stateFor('ana')]).toEqual(['paused 2026-12-28', 'paused 2026-12-20']);
  });

  it('[RF-BKO-USOIA-007] C06 Suporte não pausa', async () => {
    const { admin } = await world();
    for (const name of [PAUSE, RESUME]) expect(await admin.preview('bia', name, { familyId: 'fam-1', scope: 'family' })).toMatchObject({ status: 403 });
    expect(await admin.controls.pauses()).toEqual([]);
  });
});
