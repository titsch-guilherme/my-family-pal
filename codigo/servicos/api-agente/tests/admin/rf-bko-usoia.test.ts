import { describe, expect, it } from 'vitest';
import { makeChat, conversationOf } from '../chat.ts';
import { as, NOW } from '../helpers.ts';
import { ScriptedModel, call, fail, say } from '../scripted-model.ts';
import { adminContractErrors, PREVIEW_COUNTS } from './contract.ts';
import { CAP, LIMITS, makeAdmin, REASON } from './world.ts';

const SETTINGS = 'AdminGetAssistantUsageSettings';
const USAGE = 'AdminGetAssistantUsage';
const CHANGES = 'AdminListAssistantSettingChanges';

/** Families with a cost in the month, in dollars. */
const withUse = async (costs: Readonly<Record<string, number>>, admin = makeAdmin()) => {
  for (const [familyId, usd] of Object.entries(costs)) await admin.usage.addFamilyUse({ familyId, familyName: `Família ${familyId}` }, NOW, { microUsd: usd * 1_000_000 });
  return admin;
};

describe('RF-BKO-USOIA-001 Ver os parâmetros de uso do assistente em vigor', () => {
  it('[RF-BKO-USOIA-001] C01 Tela de parâmetros', async () => {
    const admin = makeAdmin();
    const { status, body } = await admin.query('bia', SETTINGS);
    expect(status).toBe(200);
    expect(adminContractErrors(SETTINGS, body)).toEqual([]);
    expect(body).toMatchObject({
      monthlyCapUsd: 3,
      requestLimits: { toolCalls: 8, modelCalls: 6, durationSeconds: 60, inputTokens: 40_000, transientRetries: 1, corrections: 2 },
      exceptions: [],
      lastChanges: { monthlyCap: null, toolCalls: null },
    });
    await admin.change('rafa', LIMITS, { limits: { toolCalls: 10 } });
    expect((await admin.query('bia', SETTINGS)).body).toMatchObject({ requestLimits: { toolCalls: 10, modelCalls: 6 }, lastChanges: { monthlyCap: null, toolCalls: { at: NOW.toISOString(), by: 'Rafa' }, modelCalls: null } });
  });

  it('[RF-BKO-USOIA-001] C02 Leitura não pode alterar', async () => {
    const admin = makeAdmin();
    for (const [name, body] of [[CAP, { monthlyCapUsd: 4 }], [LIMITS, { limits: { toolCalls: 10 } }]] as const) {
      expect(await admin.preview('bia', name, body)).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
      expect(await admin.command('bia', name, { ...body, confirmationId: 'any-id' })).toMatchObject({ status: 403 });
    }
    // The curator does not even see them (RN-BKO-USOIA-002).
    for (const name of [SETTINGS, USAGE, CHANGES]) expect((await admin.query('caio', name)).status).toBe(403);
    expect((await admin.settings.inForce()).version).toBe(0);
  });
});

describe('RF-BKO-USOIA-002 Alterar o teto mensal padrão por família', () => {
  it('[RF-BKO-USOIA-002] C01 Aumentar o teto', async () => {
    const admin = await withUse({ a: 3.2, b: 3, c: 1, d: 4.5 });
    const { body } = await admin.preview('rafa', CAP, { monthlyCapUsd: 4 });
    expect(body.result).toMatchObject({ counts: { familiesLosing: 0, familiesReturning: 2 }, target: { type: 'setting' }, recentPasskeyRequired: false });
    expect(Object.keys(body.result.counts)).toEqual(PREVIEW_COUNTS[CAP]);
    expect(body.result.effect).toContain('de USD 3,00 para USD 4,00');
    expect((await admin.settings.read()).monthlyCapUsd).toBe(3);

    const changed = await admin.change('rafa', CAP, { monthlyCapUsd: 4 });
    expect(changed).toMatchObject({ status: 200, body: { result: { previous: 3, current: 4, familiesOverCap: 1 } } });
    expect(adminContractErrors(CAP, changed.body.result)).toEqual([]);
    expect((await admin.settings.read()).monthlyCapUsd).toBe(4);
    expect(admin.trail.records.at(-1)).toMatchObject({ operation: CAP, operatorId: 'rafa', channel: 'web', result: 'done', reason: REASON, changes: [{ field: 'monthlyCap', before: 3, after: 4 }] });
  });

  it('[RF-BKO-USOIA-002] C02 Reduzir o teto', async () => {
    const admin = await withUse({ a: 3.2, b: 2, c: 1.9, d: 2.5 });
    const { body } = await admin.preview('rafa', CAP, { monthlyCapUsd: 2 });
    // 8.5 of 31 days went by: each family heads above both caps.
    expect(body.result.counts).toEqual({ familiesLosing: 2, familiesReturning: 0, estimatedCostBeforeUsd: 12, estimatedCostAfterUsd: 10 });
    expect((await admin.settings.read()).monthlyCapUsd).toBe(3);
  });

  it('[RF-BKO-USOIA-002] C03 Fora da faixa', async () => {
    const admin = makeAdmin();
    for (const monthlyCapUsd of [0, 0.49, 20.01]) expect((await admin.preview('rafa', CAP, { monthlyCapUsd })).status).toBe(400);
    expect((await admin.settings.inForce()).version).toBe(0);
  });

  it('[RF-BKO-USOIA-002] C04 A família não vê valor em dinheiro', async () => {
    const admin = makeAdmin();
    const chat = await makeChat(new ScriptedModel({ ...say('Pronto.'), usage: { input: 3_000_000, output: 0 } }, say('De volta.')), admin);
    const start = async () => (await chat.app.inject({ url: '/agent/v1/queries/GetAssistantStart', headers: as('guilherme') })).body;
    await chat.send('oi');
    await admin.change('rafa', CAP, { monthlyCapUsd: 2.5 });
    const shown = [await start(), JSON.stringify((await chat.send('oi')).events)];
    expect(shown[0]).toContain('limit_reached');
    expect(shown[1]).toContain('assistant.limit.title');
    for (const text of shown) expect(text).not.toMatch(/usd|cost|2[.,]5|R\$|\$/i);

    // A higher cap brings the assistant back on the next request (RN-BKO-USOIA-004).
    await admin.change('rafa', CAP, { monthlyCapUsd: 4 });
    expect((await chat.send('oi')).events.at(-1)).toMatchObject({ type: 'message.completed' });
  });

  it('asks for a sign-in of the last minutes and for the preview, and changes nothing without them', async () => {
    const admin = makeAdmin();
    expect(await admin.command('rafa', CAP, { monthlyCapUsd: 4 })).toMatchObject({ body: { code: 'confirmation_required' } });
    expect(await admin.change('rafa', CAP, { monthlyCapUsd: 4 }, { minutesAgo: 6 })).toMatchObject({ status: 401, body: { code: 'reauth_required' } });
    expect(await admin.preview('rafa', CAP, { monthlyCapUsd: 3 })).toMatchObject({ body: { code: 'setting_unchanged' } });
    expect((await admin.settings.inForce()).version).toBe(0);
  });

  it('a command sent again answers the same and changes once', async () => {
    const admin = makeAdmin();
    const { body } = await admin.preview('rafa', CAP, { monthlyCapUsd: 4 });
    const confirmed = { monthlyCapUsd: 4, confirmationId: body.result.confirmationId };
    const first = await admin.command('rafa', CAP, confirmed, { key: 'same-key-1' });
    expect(await admin.command('rafa', CAP, confirmed, { key: 'same-key-1' })).toEqual(first);
    expect((await admin.query('rafa', CHANGES)).body.items).toHaveLength(1);
  });
});

describe('RF-BKO-USOIA-004 Alterar os limites por pedido do agente', () => {
  it('[RF-BKO-USOIA-004] C01 Ajustar um limite', async () => {
    const admin = makeAdmin();
    const recipes = [1, 2, 3].map((n) => call('get_recipe', { recipeId: `r-${n}` }));
    const chat = await makeChat(new ScriptedModel(...recipes, ...recipes, say('Pronto.')), admin);
    await admin.change('rafa', LIMITS, { limits: { modelCalls: 3 } });
    expect((await chat.send('receitas')).events.at(-1)).toMatchObject({ type: 'message.failed' });

    const { body } = await admin.preview('rafa', LIMITS, { limits: { modelCalls: 5, corrections: 3 } });
    expect(body.result.counts).toEqual({ modelCalls: 1 });
    expect(PREVIEW_COUNTS[LIMITS]).toEqual(expect.arrayContaining(Object.keys(body.result.counts)));
    const changed = await admin.change('rafa', LIMITS, { limits: { modelCalls: 5, corrections: 3 } });
    expect(adminContractErrors(LIMITS, changed.body.result)).toEqual([]);
    expect(changed.body.result).toMatchObject({ previous: { modelCalls: 3, corrections: 2, toolCalls: 8 }, current: { modelCalls: 5, corrections: 3, toolCalls: 8 } });
    // The next request already goes by the new value.
    expect((await chat.send('receitas')).events.at(-1)).toMatchObject({ type: 'message.completed' });
  });

  it('[RF-BKO-USOIA-004] C02 Faixa permitida', async () => {
    const admin = makeAdmin();
    for (const limits of [{ toolCalls: 0 }, { toolCalls: 50 }, { durationSeconds: 9 }, { corrections: 4 }, { toolCalls: 2.5 }]) expect((await admin.preview('rafa', LIMITS, { limits })).status).toBe(400);
    expect((await admin.settings.inForce()).version).toBe(0);
  });

  it('[RF-BKO-USOIA-004] C03 Erro de permissão continua sem repetição', async () => {
    const admin = makeAdmin();
    expect((await admin.preview('rafa', LIMITS, { limits: { permissionRetries: 1 } })).status).toBe(400);
    await admin.change('rafa', LIMITS, { limits: { transientRetries: 2 } });
    const refused = await makeChat(new ScriptedModel(call('get_family'), say('Você não pode ver isso.')), { ...admin, service: () => new Response('{}', { status: 403 }) });
    await refused.send('oi');
    expect(refused.calls).toHaveLength(1);
  });

  it('the model that does not answer is tried as many times as the team set', async () => {
    const admin = makeAdmin();
    await admin.change('rafa', LIMITS, { limits: { transientRetries: 0 } });
    const chat = await makeChat(new ScriptedModel(fail(), say('Oi.')), admin);
    expect((await chat.send('oi')).events.at(-1)).toMatchObject({ type: 'message.failed' });
    expect(chat.model.requests).toHaveLength(1);
  });

  it.each([0, 1, 3])('a proposal that does not pass goes back to the model as many times as the team set: %i', async (corrections) => {
    const admin = makeAdmin();
    await admin.change('rafa', LIMITS, { limits: { corrections } });
    const chat = await makeChat(new ScriptedModel(...[1, 2, 3, 4].map(() => call('propose_meal_log', {}))), admin);
    expect((await chat.send('almocei')).events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.attempts.proposal' } });
    expect(chat.model.requests).toHaveLength(corrections + 1);
  });
});

describe('RF-BKO-USOIA-005 Ver o consumo do assistente por família', () => {
  it('[RF-BKO-USOIA-005] C01 Na ficha da família', async () => {
    const admin = await withUse({ a: 2.46, b: 1 });
    await admin.usage.addFamilyUse({ familyId: 'a', familyName: 'Família a' }, NOW, { microUsd: 0, cut: 'toolCalls' });
    expect(await admin.query('bia', USAGE, '?familyId=a')).toMatchObject({ status: 400, body: { code: 'reason_required' } });
    const { body } = await admin.query('bia', USAGE, '?familyId=a', REASON);
    expect(adminContractErrors(USAGE, body)).toEqual([]);
    expect(body.families).toEqual([expect.objectContaining({ familyId: 'a', capUsd: 3, capSource: 'default', available: true, resetsOn: '2027-01-01', limitedRequests: { toolCalls: 1 } })]);
    expect(body.families[0].percentOfCap).toBeCloseTo(82);
    // On record, as opening the page of the family is (RN-BKO-USOIA-008).
    expect(admin.trail.records.at(-1)).toMatchObject({ operation: USAGE, operatorId: 'bia', target: { type: 'family', id: 'a' }, familyId: 'a', reason: REASON });
  });

  it('[RF-BKO-USOIA-005] C02 Famílias perto do teto', async () => {
    const admin = await withUse({ low: 0.9, half: 1.5, near: 2.7, over: 3.3 });
    await admin.usage.addFamilyUse({ familyId: 'refused', familyName: 'Só recusada' }, NOW, { microUsd: 0, cut: 'monthlyCap' });
    const { body } = await admin.query('bia', USAGE);
    expect(adminContractErrors(USAGE, body)).toEqual([]);
    expect(body.families.map((family: { familyId: string }) => family.familyId)).toEqual(['over', 'near', 'half', 'low', 'refused']);
    expect(body.families[0]).toMatchObject({ familyName: 'Família over', available: false });
    expect(body.summary).toEqual({
      costUsd: expect.closeTo(8.4),
      activeFamilies: 4,
      averagePerActiveFamilyUsd: expect.closeTo(2.1),
      targetPerFamilyUsd: 1,
      familiesAtCap: 1,
      usageBands: { upTo50: 2, from50To80: 0, from80To100: 1, atCap: 1 },
      limitedRequests: { monthlyCap: 1 },
    });
    expect((await admin.query('bia', USAGE, '?month=2026-11')).body).toMatchObject({ month: '2026-11', families: [], summary: { costUsd: 0, averagePerActiveFamilyUsd: 0 } });
    expect((await admin.query('bia', USAGE, '?month=2026-13')).status).toBe(400);
  });

  it('gives the ranking in pages, with the totals of the whole month', async () => {
    const admin = await withUse(Object.fromEntries(Array.from({ length: 130 }, (_, n) => [`f${String(n).padStart(3, '0')}`, 2 - n / 100])));
    const first = (await admin.query('bia', USAGE)).body;
    const second = (await admin.query('bia', USAGE, `?cursor=${first.nextCursor}`)).body;
    expect([first.families.length, second.families.length, second.nextCursor]).toEqual([100, 30, null]);
    expect(second.families[0].familyId).toBe('f100');
    expect(second.summary).toEqual(first.summary);
  });

  it('[RF-BKO-USOIA-005] C03 Sem conteúdo de conversa', async () => {
    const admin = makeAdmin();
    const chat = await makeChat(new ScriptedModel(say('resposta secreta'), { stop: 'max_tokens', deltas: ['outra secreta'] }), admin);
    const conversationId = conversationOf((await chat.send('pergunta secreta')).events);
    await chat.send('outra secreta');
    const { body } = await admin.query('bia', USAGE);
    expect(body.families).toMatchObject([{ familyId: 'fam-1', familyName: 'Família de Guilherme', limitedRequests: {} }]);
    expect(body.families[0].costUsd).toBeGreaterThan(0);
    for (const text of [JSON.stringify(body), JSON.stringify(admin.trail.records), admin.logs.join('')]) {
      expect(text).not.toContain('secreta');
      expect(text).not.toContain(conversationId);
    }
  });

  it('counts the requests refused over the cap, and those each limit stopped', async () => {
    const admin = makeAdmin();
    await admin.change('rafa', LIMITS, { limits: { toolCalls: 1 } });
    const chat = await makeChat(new ScriptedModel({ ...call('get_family'), usage: { input: 1_000_000 } }, { ...call('get_recipe', { recipeId: 'r' }), usage: { input: 2_000_000 } }), admin);
    await admin.change('rafa', LIMITS, { limits: { inputTokens: 100_000 } });
    await chat.send('oi');
    await admin.usage.addFamilyUse({ familyId: 'fam-1', familyName: 'Família de Guilherme' }, NOW, { microUsd: 3_000_000 });
    await chat.send('oi');
    expect((await admin.query('bia', USAGE)).body.summary.limitedRequests).toEqual({ inputTokens: 1, monthlyCap: 1 });
  });
});

describe('RF-BKO-USOIA-006 Histórico das mudanças de parâmetro e volta ao valor anterior', () => {
  it('[RF-BKO-USOIA-006] C01 Histórico', async () => {
    const admin = makeAdmin();
    await admin.change('rafa', CAP, { monthlyCapUsd: 4 });
    await admin.change('rafa', LIMITS, { limits: { durationSeconds: 45 }, reason: { category: 'other', text: 'respostas longas' } });
    const { body } = await admin.query('bia', CHANGES);
    expect(adminContractErrors(CHANGES, body)).toEqual([]);
    const by = { at: NOW.toISOString(), by: 'Rafa', channel: 'web', familyId: null };
    expect(body).toEqual({
      items: [
        { ...by, setting: 'requestLimit', field: 'durationSeconds', previous: 60, current: 45, reason: 'respostas longas' },
        { ...by, setting: 'monthlyCap', field: null, previous: 3, current: 4, reason: REASON.text },
      ],
      nextCursor: null,
    });
  });

  it('[RF-BKO-USOIA-006] C02 Voltar ao valor anterior', async () => {
    const admin = makeAdmin();
    await admin.change('rafa', CAP, { monthlyCapUsd: 4 });
    const [{ previous }] = (await admin.query('rafa', CHANGES)).body.items;
    expect((await admin.change('rafa', CAP, { monthlyCapUsd: previous })).body.result).toMatchObject({ previous: 4, current: 3 });
    expect((await admin.query('rafa', CHANGES)).body.items).toMatchObject([{ previous: 4, current: 3 }, { previous: 3, current: 4 }]);
    expect(admin.trail.records.filter(({ result }) => result === 'done' ).map(({ operation, changes }) => [operation, changes?.[0]?.after])).toEqual(
      expect.arrayContaining([[CAP, 4], [CAP, 3]]),
    );
  });
});
