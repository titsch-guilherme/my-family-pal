import { describe, expect, it } from 'vitest';
import { createCallTool } from '../src/application/call-tool.ts';
import { CallBudget } from '../src/domain/call-budget.ts';
import { isForRoles, type Operation } from '../src/domain/tool.ts';
import type { ManagementApi } from '../src/ports/management-api.ts';
import { REASON, toolNamed } from './helpers.ts';

type Request = Parameters<ManagementApi['send']>[0];

const FAMILY = { familyId: 'fam-1', familyName: 'Família de Guilherme' };
const operator = { id: 'rafa', clientId: 'c', accessToken: 't' };

/** The use case over an API that answers `body`, or refuses with `status`. */
const calling = (body: unknown, status = 200) => {
  const sent: Request[] = [];
  const send: ManagementApi['send'] = (request) => {
    sent.push(request);
    return Promise.resolve({ status, body, retryAfterSeconds: undefined });
  };
  const callTool = createCallTool({ api: { send }, passkeys: { has: () => Promise.resolve(true) }, budget: new CallBudget(20), approvalUrl: (id) => `https://panel.test/approve/${id}` });
  const call = async (name: string, args: Record<string, unknown> = {}) =>
    (await callTool({ tool: toolNamed(name), args, operator, correlationId: 'cor-1', traceparent: 'tp' })).answer;
  return { call, sent };
};

const effect = (text: string) => ({ result: { effect: text, confirmationId: 'conf-1' } });
const operationOf = (name: string) => toolNamed(name).operations[''] as Operation;

/** Asks for the reason, shows the effect without changing anything and only then sends the confirmation, with the same parameters. */
const expectTwoSteps = async (name: string, args: Record<string, unknown>) => {
  const { call, sent } = calling(effect('efeito'));
  await expect(call(name, args)).rejects.toMatchObject({ code: 'reason_required' });
  expect(sent).toEqual([]);
  expect(await call(name, { ...args, reason: REASON })).toMatchObject({ kind: 'preview', data: { effect: 'efeito', confirmationId: 'conf-1' } });
  expect(await call(name, { ...args, reason: REASON, confirmationId: 'conf-1' })).toMatchObject({ kind: 'result' });
  expect(sent).toMatchObject([
    { path: operationOf(name).path, body: { ...args, reason: REASON, dryRun: true } },
    { path: operationOf(name).path, body: { ...args, reason: REASON, confirmationId: 'conf-1' } },
  ]);
  expect(sent[1]).not.toHaveProperty('body.dryRun');
};

/** Only the platform administrator is offered the tool, and an old passkey sends them to the panel. */
const expectAdministratorWithPasskey = async (name: string, args: Record<string, unknown>) => {
  expect(isForRoles(toolNamed(name), ['platform-admin'])).toBe(true);
  expect(isForRoles(toolNamed(name), ['support', 'read-only', 'catalog-curator'])).toBe(false);
  await expect(calling({ code: 'reauth_required' }, 401).call(name, { ...args, reason: REASON, confirmationId: 'conf-1' })).rejects.toMatchObject({
    code: 'reauth_required',
    details: { approvalUrl: 'https://panel.test/approve/conf-1' },
  });
};

describe('usage of the assistant in the MCP', () => {
  it('[RF-BKO-USOIA-001] C01 Tela de parâmetros: reads the cap, the limits and the exceptions as the API gives them', async () => {
    const settings = { monthlyCapUsd: { value: 3, min: 0.5, max: 20 }, requestLimits: [], exceptions: [] };
    const { call, sent } = calling(settings);
    expect(await call('get_assistant_usage_settings')).toMatchObject({ kind: 'result', data: settings });
    expect(sent).toMatchObject([{ method: 'GET', path: '/api/agent/v1/queries/AdminGetAssistantUsageSettings' }]);
  });

  it('[RF-BKO-USOIA-001] C02 Leitura não pode alterar: the support reads and is offered no change', () => {
    for (const name of ['get_assistant_usage_settings', 'get_assistant_usage', 'list_assistant_controls', 'list_assistant_setting_changes']) {
      expect(isForRoles(toolNamed(name), ['support']), name).toBe(true);
      expect(toolNamed(name).annotations.readOnlyHint, name).toBe(true);
    }
    for (const name of ['set_assistant_monthly_cap', 'set_assistant_request_limits', 'set_family_assistant_cap_exception', 'remove_family_assistant_cap_exception', 'suspend_assistant', 'resume_assistant'])
      expect(isForRoles(toolNamed(name), ['support', 'read-only']), name).toBe(false);
  });

  it('[RF-BKO-USOIA-003] C01 Exceção com prazo', async () => {
    const exception = { ...FAMILY, monthlyCapUsd: 6, until: '2027-01-31' };
    await expectTwoSteps('set_family_assistant_cap_exception', exception);
    await expectAdministratorWithPasskey('set_family_assistant_cap_exception', exception);
  });

  it('[RF-BKO-USOIA-003] C02 Fim da exceção: the last day is optional, and the exceptions in force come from the API at each reading', async () => {
    const { properties, required } = toolNamed('set_family_assistant_cap_exception').inputSchema;
    expect(properties).toHaveProperty('until');
    expect(required).not.toContain('until');
    const answers = [{ exceptions: [{ ...FAMILY, monthlyCapUsd: 6, until: '2027-01-31' }] }, { exceptions: [] }];
    for (const answer of answers) expect((await calling(answer).call('get_assistant_usage_settings')).data).toEqual(answer);
  });

  it('[RF-BKO-USOIA-004] C01 Ajustar um limite', async () => {
    await expectTwoSteps('set_assistant_request_limits', { limits: { toolCalls: 10 } });
    await expectAdministratorWithPasskey('set_assistant_request_limits', { limits: { toolCalls: 10 } });
  });

  it('[RF-BKO-USOIA-004] C02 Faixa permitida: passes on the range the API gives', async () => {
    const { call } = calling({ code: 'validation-failed', detail: 'O limite precisa ficar entre 1 e 20.' }, 400);
    await expect(call('set_assistant_request_limits', { limits: { toolCalls: 50 }, reason: REASON })).rejects.toMatchObject({
      code: 'validation-failed',
      message: 'O limite precisa ficar entre 1 e 20.',
      nextStep: 'fix',
    });
  });

  it('[RF-BKO-USOIA-004] C03 Erro de permissão continua sem repetição: one request, and nothing that asks for another', async () => {
    const { call, sent } = calling({ code: 'role_not_allowed', detail: 'Seu papel não permite.' }, 403);
    await expect(call('set_assistant_request_limits', { limits: { toolCalls: 10 }, reason: REASON })).rejects.toMatchObject({ code: 'role_not_allowed', nextStep: 'ask-operator' });
    expect(sent).toHaveLength(1);
  });

  it('[RF-BKO-USOIA-005] C01 Na ficha da família: asks for the usage of one family', async () => {
    const { call, sent } = calling({ families: [{ ...FAMILY, percentOfCap: 82 }] });
    expect(await call('get_assistant_usage', { familyId: 'fam-1' })).toMatchObject({ kind: 'result', data: { families: [{ percentOfCap: 82 }] } });
    expect(sent).toMatchObject([{ method: 'GET', path: '/api/agent/v1/queries/AdminGetAssistantUsage', query: { familyId: 'fam-1' } }]);
  });

  it('[RF-BKO-USOIA-005] C02 Famílias perto do teto: keeps the order of the API and goes on with the cursor', async () => {
    const families = [{ familyId: 'a', percentOfCap: 100 }, { familyId: 'b', percentOfCap: 84 }];
    const { call, sent } = calling({ families, nextCursor: 'page-2' });
    expect((await call('get_assistant_usage', { month: '2026-12' })).data).toEqual({ families, nextCursor: 'page-2' });
    await call('get_assistant_usage', { month: '2026-12', cursor: 'page-2' });
    expect(sent[1]).toMatchObject({ query: { month: '2026-12', cursor: 'page-2' } });
  });

  it('[RF-BKO-USOIA-005] C03 Sem conteúdo de conversa: the answer has no field for a message, a photo or a conversation', () => {
    const fields = JSON.stringify(toolNamed('get_assistant_usage').resultSchema).match(/"(\w+)":\{/g) ?? [];
    expect(fields).toContain('"families":{');
    expect(fields.filter((field) => /message|photo|conversation|text|answer/i.test(field))).toEqual([]);
  });

  it('[RF-BKO-USOIA-006] C02 Voltar ao valor anterior: the history gives the value, and going back is a change like any other', async () => {
    const { call } = calling({ items: [{ previous: '2.00', current: '3.00' }] });
    expect((await call('list_assistant_setting_changes')).data).toEqual({ items: [{ previous: '2.00', current: '3.00' }] });
    await expectTwoSteps('set_assistant_monthly_cap', { monthlyCapUsd: 2 });
  });

  it('[RF-BKO-USOIA-007] C01 Pausar uma família com prazo', async () => {
    const pause = { ...FAMILY, scope: 'family', until: '2026-12-20' };
    await expectTwoSteps('suspend_assistant', pause);
    await expectAdministratorWithPasskey('suspend_assistant', pause);
  });

  it('[RF-BKO-USOIA-007] C02 Pausar só uma pessoa', async () => {
    await expectTwoSteps('suspend_assistant', { ...FAMILY, scope: 'user', userId: 'guilherme', userName: 'Guilherme' });
  });

  it('[RF-BKO-USOIA-007] C03 Retomar antes do prazo', async () => {
    await expectTwoSteps('resume_assistant', { familyId: 'fam-1', scope: 'family' });
    await expectAdministratorWithPasskey('resume_assistant', { familyId: 'fam-1', scope: 'family' });
  });
});
