// @vitest-environment jsdom
// Uso do assistente: the management API is the only simulated part.
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OperatorRole } from '../src/modules/operator-access/index.ts';
import { expectAccessible, open, operator, problem } from './support.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

const LIMITS = { toolCalls: 8, modelCalls: 6, durationSeconds: 60, inputTokens: 40_000, transientRetries: 1, corrections: 2 };
const CAP_CHANGE = { at: '2026-12-01T10:00:00-03:00', by: 'Rafa' };
const family = (familyName: string, percentOfCap: number, over: Record<string, unknown> = {}) => ({
  familyId: `fam_${familyName.split(' ').pop()!.toLowerCase()}`,
  familyName,
  costUsd: 2.46,
  capUsd: 3,
  capSource: 'default',
  percentOfCap,
  available: percentOfCap < 100,
  resetsOn: '2027-01-01',
  limitedRequests: {},
  ...over,
});
const usagePage = (families: readonly unknown[], nextCursor: string | null = null, summary: Record<string, unknown> = {}) => ({
  month: '2026-12',
  summary: {
    costUsd: 412.8,
    activeFamilies: 318,
    averagePerActiveFamilyUsd: 1.3,
    targetPerFamilyUsd: 1,
    familiesAtCap: 9,
    usageBands: { upTo50: 241, from50To80: 52, from80To100: 16, atCap: 9 },
    limitedRequests: { toolCalls: 88, duration: 41, modelCalls: 12, inputTokens: 5 },
    ...summary,
  },
  families,
  nextCursor,
});
const FAMILIES = [family('Família Souza', 100), family('Família de Guilherme', 82), family('Família Andrade', 41, { capUsd: 8, capSource: 'exception' })];

const GUILHERME = { familyId: 'fam_guilherme', familyName: 'Família de Guilherme', userId: 'usr_guilherme', userName: 'Guilherme' };
const LIMA = { familyId: 'fam_lima', familyName: 'Família Lima', userId: null, userName: null };
const pause = (about: typeof GUILHERME | typeof LIMA, until: string | null, reasonText: string, setAt: string) => ({
  scope: about.userId ? 'user' : 'family',
  ...about,
  until,
  reasonCategory: 'abuse',
  reasonText,
  setBy: 'Rafa',
  setAt,
});
const thisMorning = () => {
  const at = new Date();
  at.setHours(11, 8, 0, 0);
  return at.toISOString();
};
const controlsPage = (over: Record<string, unknown> = {}) => ({
  pauses: [pause(GUILHERME, null, 'conta em análise (caso 4911)', '2026-12-02T11:20:00-03:00'), pause(LIMA, '2026-12-20', 'uso fora do padrão em análise', '2026-12-11T09:00:00-03:00')],
  alerts: [
    { kind: 'service-refusals', ...GUILHERME, detectedAt: thisMorning(), counts: { serviceRefusals: 7, executorBlocks: 1, limitedRequests: 0 } },
    { kind: 'early-monthly-cap', ...LIMA, detectedAt: '2026-12-08T09:00:00-03:00', counts: { serviceRefusals: 0, executorBlocks: 0, limitedRequests: 0 } },
  ],
  alertRules: [
    { kind: 'service-refusals', threshold: 5, window: 'ten-minutes' },
    { kind: 'executor-blocks', threshold: 3, window: 'ten-minutes' },
    { kind: 'limited-requests', threshold: 3, window: 'day' },
    { kind: 'early-monthly-cap', threshold: 10, window: 'month' },
  ],
  confirmationOverrides: [],
  tools: [],
  nextCursor: null,
  ...over,
});

interface Call {
  readonly name: string;
  readonly body: Record<string, unknown>;
  readonly key: string | null;
}
interface Options {
  readonly roles?: readonly OperatorRole[];
  readonly usage?: (cursor: string | null) => unknown;
  readonly counts?: Record<string, number>;
  readonly passkeyAsked?: boolean;
  /** Answers the second step of a command instead of doing it. */
  readonly refuse?: (name: string) => Response | undefined;
  readonly down?: string;
  readonly controls?: (cursor: string | null) => unknown;
  /** The exceptions come in two pages. */
  readonly manyExceptions?: boolean;
}

/** The API of the environment, with the values and the history it keeps. */
function api(options: Options = {}) {
  const state = {
    monthlyCapUsd: 3,
    requestLimits: { ...LIMITS },
    changes: [
      { at: CAP_CHANGE.at, setting: 'monthlyCap', familyId: null, field: null, previous: 2, current: 3, by: 'Rafa', channel: 'web', reason: 'lançamento do modo treino' },
      { at: '2026-11-20T10:00:00-03:00', setting: 'requestLimit', familyId: null, field: 'durationSeconds', previous: 45, current: 60, by: 'Rafa', channel: 'mcp', reason: null },
      { at: '2026-11-10T10:00:00-03:00', setting: 'familyException', familyId: 'fam_lima', field: null, previous: 0.5, current: null, by: 'sistema', channel: null, reason: null },
    ] as Record<string, unknown>[],
  };
  const calls: Call[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const name = pathname.split('/').pop()!;
    if (name === 'AdminGetMyOperator') return operator(options.roles ?? ['platform-admin'], { name: 'Rafa' });
    if (name === options.down) return problem(500, 'internal');
    if (name === 'AdminGetAssistantUsage') return Response.json(options.usage?.(searchParams.get('cursor')) ?? usagePage(FAMILIES));
    if (name === 'AdminGetAssistantUsageSettings') {
      const { monthlyCapUsd, requestLimits } = state;
      const lastChanges = { monthlyCap: CAP_CHANGE, toolCalls: null, modelCalls: null, durationSeconds: { at: '2026-11-20T10:00:00-03:00', by: 'Rafa' }, inputTokens: null, transientRetries: null, corrections: null };
      const exception = (familyId: string, familyName: string, cap: number, until: string | null) => ({ familyId, familyName, monthlyCapUsd: cap, until, reasonCategory: 'other', reasonText: 'Teste do modo treino', setBy: 'Rafa', setAt: CAP_CHANGE.at });
      const exceptions = [exception('fam_guilherme', 'Família de Guilherme', 6, '2027-01-31'), exception('fam_andrade', 'Família Andrade', 8, null)];
      const page = searchParams.get('cursor') ? { exceptions: exceptions.slice(1), nextCursor: null } : { exceptions: exceptions.slice(0, 1), nextCursor: '1' };
      return Response.json({ monthlyCapUsd, requestLimits, lastChanges, ...(options.manyExceptions ? page : { exceptions, nextCursor: null }) });
    }
    if (name === 'AdminListAssistantControls') return Response.json(options.controls?.(searchParams.get('cursor')) ?? controlsPage());
    if (name === 'AdminListAssistantSettingChanges') return Response.json({ items: state.changes, nextCursor: null });
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    calls.push({ name, body, key: new Headers(init?.headers).get('idempotency-key') });
    if (body['dryRun']) {
      return Response.json({
        result: { effect: '', target: '', counts: options.counts ?? {}, confirmationId: `conf-${name}`, expiresAt: new Date(Date.now() + 300_000).toISOString(), recentPasskeyRequired: options.passkeyAsked ?? false },
      });
    }
    const refusal = options.refuse?.(name);
    if (refusal) return refusal;
    if (name === 'AdminSetAssistantMonthlyCap') {
      state.changes = [{ ...state.changes[0], at: '2026-12-13T12:40:00-03:00', previous: state.monthlyCapUsd, current: body['monthlyCapUsd'], reason: (body['reason'] as { text: string }).text }, ...state.changes];
      state.monthlyCapUsd = body['monthlyCapUsd'] as number;
    } else state.requestLimits = { ...state.requestLimits, ...(body['limits'] as object) };
    return Response.json({ result: {} });
  };
  return { answer, calls };
}

const field = (name: string) => screen.findByRole<HTMLInputElement>('textbox', { name });
const fill = async (name: string, value: string) => {
  const input = await field(name);
  await userEvent.clear(input);
  if (value) await userEvent.type(input, value);
};
const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));
const tableRows = (name: string) => within(screen.getByRole('table', { name })).getAllByRole('row').slice(1).map((row) => row.textContent);
const CAP = 'AdminSetAssistantMonthlyCap';
const REQUEST_LIMITS = 'AdminSetAssistantRequestLimits';
const reason = { category: 'other', text: 'calibração' };

describe('the month', () => {
  it('[RF-BKO-USOIA-005] C02 Famílias perto do teto: the month against the target and the families by use, with the two filters', async () => {
    await open('/assistant-monitoring', api({ roles: ['support'] }).answer);
    expect(await screen.findByText('A média do mês (USD 1,30) está acima da meta de USD 1,00 por família ativa.')).toBeTruthy();
    expect(screen.getByText('Custo e limites do assistente · dezembro de 2026')).toBeTruthy();
    const stats = screen.getByText('Custo no mês (318 famílias)').closest('dl')!;
    expect(stats.textContent).toBe('Custo no mês (318 famílias)USD 412,80Média por família ativaUSD 1,30Chegaram ao teto9Pedidos cortados por limite146');
    expect(screen.getByRole('progressbar', { name: 'De 50% a 80%' }).getAttribute('aria-valuetext')).toBe('52 famílias');
    const all = ['Família Souza100%padrãoIndisponível até 01/01', 'Família de Guilherme82%padrãoDisponível', 'Família Andrade41%exceção USD 8,00Com exceção'];
    expect(tableRows('Famílias mais perto do teto')).toEqual(all);
    expect(screen.getByRole('link', { name: 'Família Souza' }).getAttribute('href')).toBe('/families/fam_souza');
    await press('Acima de 80%');
    expect(tableRows('Famílias mais perto do teto')).toEqual(all.slice(0, 2));
    await press('No limite');
    expect(tableRows('Famílias mais perto do teto')).toEqual(all.slice(0, 1));
    await expectAccessible();
  });

  it('[RF-BKO-USOIA-005] C02 Famílias perto do teto: loads the next page only while it may match the filter', async () => {
    const usage = (cursor: string | null) => (cursor ? usagePage([family('Família Lima', 12)]) : usagePage(FAMILIES, 'next'));
    await open('/assistant-monitoring', api({ usage }).answer);
    await press('Acima de 80%');
    expect(screen.queryByRole('button', { name: 'Mostrar mais' })).toBeNull();
    await press('Todas');
    await press('Mostrar mais');
    expect(await screen.findByRole('link', { name: 'Família Lima' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mostrar mais' })).toBeNull();
  });

  it('[RF-BKO-USOIA-005] C02 Famílias perto do teto: no notice at the target, and says when no family matches', async () => {
    await open('/assistant-monitoring', api({ usage: () => usagePage([family('Família Lima', 12)], null, { averagePerActiveFamilyUsd: 1.004 }) }).answer);
    await press('No limite');
    expect(screen.getByText('Nenhuma família nesta faixa.')).toBeTruthy();
    expect(screen.queryByText(/está acima da meta/)).toBeNull();
  });

  it('[RF-BKO-USOIA-005] C03 Sem conteúdo de conversa: shows only what the report names, even if the API sent more', async () => {
    const usage = () => usagePage([{ ...family('Família Souza', 100), lastMessage: 'quero emagrecer' }], null, { sampleAnswer: 'claro, vamos lá' });
    await open('/assistant-monitoring', api({ usage }).answer);
    await screen.findByRole('link', { name: 'Família Souza' });
    expect(document.body.textContent).not.toMatch(/emagrecer|vamos lá/);
  });

  it('offers to try again when the report does not load', async () => {
    await open('/assistant-monitoring', api({ down: 'AdminGetAssistantUsage' }).answer);
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar. Tente de novo.');
  });
});

describe('the settings in force', () => {
  it('[RF-BKO-USOIA-001] C01 Tela de parâmetros: each value with its range, who changed it and when', async () => {
    await open('/assistant-monitoring/limits', api().answer);
    const shown = async (name: string) => {
      const input = await field(name);
      return [input.value, document.getElementById(input.getAttribute('aria-describedby')!.split(' ')[0]!)!.textContent];
    };
    expect(await shown('Teto')).toEqual(['3,00', 'Entre 0,50 e 20,00. Hoje: USD 3,00 · Rafa, 01/12/2026']);
    expect(await shown('Chamadas de ferramenta')).toEqual(['8', 'Entre 1 e 20 · valor inicial']);
    expect(await shown('Chamadas ao modelo')).toEqual(['6', 'Entre 1 e 12 · valor inicial']);
    expect(await shown('Duração')).toEqual(['60', 'Entre 10 e 120 · Rafa, 20/11/2026']);
    expect(await shown('Tokens de entrada')).toEqual(['40.000', 'Entre 5.000 e 100.000 · valor inicial']);
    expect(await shown('Repetições em erro temporário')).toEqual(['1', 'Entre 0 e 2 · valor inicial']);
    expect(await shown('Correções de proposta')).toEqual(['2', 'Entre 0 e 3 · valor inicial']);
    await expectAccessible();
    await press('Famílias com exceção de teto: 2');
    await screen.findByRole('table', { name: 'Exceções de teto ativas (2)' });
    expect(tableRows('Exceções de teto ativas (2)')).toEqual(['Família de GuilhermeUSD 6,0031/01/2027Teste do modo treinoRafa', 'Família AndradeUSD 8,00sem dataTeste do modo treinoRafa']);
    await userEvent.type(screen.getByRole('searchbox', { name: 'Família' }), 'familia andr');
    expect(tableRows('Exceções de teto ativas (2)')).toHaveLength(1);
    await expectAccessible();
  });

  it.each<OperatorRole>(['support', 'read-only'])('[RF-BKO-USOIA-001] C02 Leitura não pode alterar: %s reads the values, with nothing to change them', async (role) => {
    await open('/assistant-monitoring/limits', api({ roles: [role] }).answer);
    expect((await screen.findByText('USD 3,00')).textContent).toBe('USD 3,00 (entre 0,50 e 20,00 · Rafa, 01/12/2026)');
    expect(screen.getByText('60 s').textContent).toBe('60 s (entre 10 e 120 · Rafa, 20/11/2026)');
    await screen.findByText('lançamento do modo treino');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('button', { name: /Salvar|Voltar a/ })).toBeNull();
    await expectAccessible();
  });

  it('[RF-BKO-USOIA-004] C03 Erro de permissão continua sem repetição: the only retries on screen are of temporary errors', async () => {
    await open('/assistant-monitoring/limits', api().answer);
    await field('Teto');
    expect(screen.getAllByRole('textbox').map((input) => (input as HTMLInputElement).labels![0]!.textContent)).toEqual([
      'Teto',
      'Chamadas de ferramenta',
      'Chamadas ao modelo',
      'Duração',
      'Tokens de entrada',
      'Repetições em erro temporário',
      'Correções de proposta',
      'Motivo',
    ]);
  });
});

describe('changing the settings', () => {
  it('[RF-BKO-USOIA-002] C01 Aumentar o teto: previews who comes back, and only then changes it with the same confirmation', async () => {
    const { answer, calls } = api({ counts: { familiesLosing: 0, familiesReturning: 12, estimatedCostBeforeUsd: 520, estimatedCostAfterUsd: 548 } });
    await open('/assistant-monitoring/limits', answer);
    await fill('Teto', '4,00');
    await fill('Motivo', ' calibração ');
    await press('Salvar');
    expect(await screen.findByText('Com USD 4,00, 12 famílias voltam a ter o assistente agora')).toBeTruthy();
    expect(screen.getByText('A estimativa do custo do mês vai de USD 520 para USD 548.')).toBeTruthy();
    expect(calls).toHaveLength(1);
    await expectAccessible();
    await press('Confirmar');
    expect(await screen.findByText('Mudança salva. Vale em até 1 minuto.')).toBeTruthy();
    expect(calls.map(({ name, body }) => [name, body])).toEqual([
      [CAP, { monthlyCapUsd: 4, reason, dryRun: true }],
      [CAP, { monthlyCapUsd: 4, reason, confirmationId: `conf-${CAP}` }],
    ]);
    expect(calls[1]!.key).toBe(`conf-${CAP}`);
    await waitFor(async () => expect((await field('Teto')).value).toBe('4,00'));
    expect((await field('Motivo')).value).toBe('');
    expect(screen.getAllByRole('row')[1]!.textContent).toContain('Teto padrão 3,00 → 4,00calibraçãoRafaweb');
  });

  it('[RF-BKO-USOIA-002] C02 Reduzir o teto: says how many families lose the assistant, and a new value asks for a new preview', async () => {
    const { answer, calls } = api({ counts: { familiesLosing: 31, familiesReturning: 0, estimatedCostBeforeUsd: 520, estimatedCostAfterUsd: 455 } });
    await open('/assistant-monitoring/limits', answer);
    await fill('Teto', '2,00');
    await fill('Motivo', 'calibração');
    await press('Salvar');
    expect(await screen.findByText('Com USD 2,00, 31 famílias ficam sem o assistente agora')).toBeTruthy();
    await fill('Teto', '1,00');
    expect(screen.queryByText(/ficam sem o assistente/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    await press('Descartar');
    expect((await field('Teto')).value).toBe('3,00');
    expect(calls.map((call) => call.body['dryRun'])).toEqual([true]);
  });

  it.each(['0,00', '20,01', '1.5', '-1', 'dez', ''])('[RF-BKO-USOIA-002] C03 Fora da faixa: "%s" is refused on screen and nothing is asked of the API', async (value) => {
    const { answer, calls } = api();
    await open('/assistant-monitoring/limits', answer);
    await fill('Teto', value);
    await fill('Motivo', 'calibração');
    await press('Salvar');
    expect((await screen.findByRole('alert')).textContent).toBe('O teto precisa ficar entre USD 0,50 e USD 20,00');
    expect(calls).toEqual([]);
  });

  it('[RF-BKO-USOIA-004] C01 Ajustar um limite: previews the requests that stopped at it in 7 days', async () => {
    const { answer, calls } = api({ counts: { toolCalls: 23 } });
    await open('/assistant-monitoring/limits', answer);
    await fill('Chamadas de ferramenta', '10');
    await fill('Motivo', 'calibração');
    await press('Salvar');
    expect(await screen.findByText('Chamadas de ferramenta: de 8 para 10')).toBeTruthy();
    expect(screen.getByText('Pedidos que pararam neste limite nos últimos 7 dias: 23')).toBeTruthy();
    await press('Confirmar');
    await screen.findByText('Mudança salva. Vale em até 1 minuto.');
    expect(calls.at(-1)).toMatchObject({ name: REQUEST_LIMITS, body: { limits: { toolCalls: 10 }, confirmationId: `conf-${REQUEST_LIMITS}` } });
  });

  it.each(['0', '50', '8,5'])('[RF-BKO-USOIA-004] C02 Faixa permitida: "%s" tool calls show the range and change nothing', async (value) => {
    const { answer, calls } = api();
    await open('/assistant-monitoring/limits', answer);
    await fill('Chamadas de ferramenta', value);
    await fill('Motivo', 'calibração');
    await press('Salvar');
    expect((await screen.findByRole('alert')).textContent).toBe('Fora da faixa permitida. Entre 1 e 20');
    expect(calls).toEqual([]);
  });

  it('[RF-BKO-USOIA-002] asks for the reason, and does nothing when no value changed', async () => {
    const { answer, calls } = api();
    await open('/assistant-monitoring/limits', answer);
    await fill('Teto', '4,00');
    await press('Salvar');
    expect((await screen.findByRole('alert')).textContent).toBe('Informe o motivo.');
    await fill('Teto', '3');
    await fill('Motivo', 'calibração');
    await press('Salvar');
    expect(await screen.findByText('Nenhum valor mudou.')).toBeTruthy();
    expect(calls).toEqual([]);
  });

  it('[RF-BKO-USOIA-004] tells apart a change saved in part, and leaves only what is missing to save', async () => {
    const { answer, calls } = api({ refuse: (name) => (name === REQUEST_LIMITS ? problem(409, 'confirmation_mismatch') : undefined) });
    await open('/assistant-monitoring/limits', answer);
    await fill('Teto', '4,00');
    await fill('Chamadas ao modelo', '7');
    await fill('Motivo', 'calibração');
    await press('Salvar');
    await press('Confirmar');
    expect(await screen.findByText('O teto mudou, mas os limites não. Tente de novo.')).toBeTruthy();
    await waitFor(() => expect(screen.getByText(/Hoje: USD 4,00/)).toBeTruthy());
    calls.length = 0;
    await press('Salvar');
    await waitFor(() => expect(calls.map((call) => call.name)).toEqual([REQUEST_LIMITS]));
  });

  it.each([
    [() => problem(403, 'role_not_allowed'), 'Seu papel não permite esta ação.'],
    [() => problem(409, 'confirmation_mismatch'), 'Não deu certo. Nada mudou. Tente de novo.'],
    [() => problem(503, 'unavailable'), 'Não sabemos se a mudança foi feita. Confira os valores antes de tentar de novo.'],
  ])('[RF-BKO-USOIA-002] explains why the change was not made (%#)', async (refuse, text) => {
    await open('/assistant-monitoring/limits', api({ refuse }).answer);
    await fill('Teto', '4,00');
    await fill('Motivo', 'calibração');
    await press('Salvar');
    await press('Confirmar');
    expect(await screen.findByText(text, undefined, { timeout: 5_000 })).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Salvar' })).toBeTruthy();
  });
});

describe('the sign-in a change asks for', () => {
  const leave = async (session: ReturnType<typeof createDevSessionProvider>, options: Options) => {
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue(undefined);
    const { answer, calls } = api(options);
    await open('/assistant-monitoring/limits', answer, session);
    await fill('Teto', '4,00');
    await fill('Chamadas ao modelo', '7');
    await fill('Motivo', 'calibração');
    await press('Salvar');
    await press('Confirmar');
    await waitFor(() => expect(signIn).toHaveBeenCalled());
    cleanup();
    return { returnTo: signIn.mock.calls[0]![0]!.returnTo!, options: signIn.mock.calls[0]![0]!, calls };
  };

  it('[RF-BKO-USOIA-002] C01 Aumentar o teto: leaves for the passkey, and both changes are made on the way back', async () => {
    const session = createDevSessionProvider();
    const { returnTo, options, calls } = await leave(session, { passkeyAsked: true });
    expect(options).toMatchObject({ returnTo: `/assistant-monitoring/limits?confirmed=conf-${CAP}`, reauthenticate: true });
    expect(calls.every((call) => call.body['dryRun'])).toBe(true);
    const back = api();
    await open(returnTo, back.answer, session);
    expect(await screen.findByText('Mudança salva. Vale em até 1 minuto.')).toBeTruthy();
    expect(back.calls.map((call) => [call.name, call.body['confirmationId']])).toEqual([
      [CAP, `conf-${CAP}`],
      [REQUEST_LIMITS, `conf-${REQUEST_LIMITS}`],
    ]);
  });

  it('[RF-BKO-USOIA-004] C01 Ajustar um limite: a sign-in that runs out halfway leaves only the limits for the way back', async () => {
    const session = createDevSessionProvider();
    const { returnTo } = await leave(session, { refuse: (name) => (name === REQUEST_LIMITS ? problem(403, 'reauth_required') : undefined) });
    expect(returnTo).toBe(`/assistant-monitoring/limits?confirmed=conf-${REQUEST_LIMITS}`);
    const back = api({ refuse: () => problem(403, 'reauth_required') });
    await open(returnTo, back.answer, session);
    expect(await screen.findByText('O teto mudou, mas os limites não. Tente de novo.')).toBeTruthy();
    expect(back.calls.map((call) => call.name)).toEqual([REQUEST_LIMITS]);
  });

  it.each([
    [{ passkeyAsked: true }, 'Não deu certo. Nada mudou. Tente de novo.'],
    [{ refuse: (name: string) => (name === REQUEST_LIMITS ? problem(403, 'reauth_required') : undefined) }, 'O teto mudou, mas os limites não. Tente de novo.'],
  ])('[RF-BKO-USOIA-004] a sign-in longer than the confirmation makes nothing more, and says what was already saved (%#)', async (options, text) => {
    const session = createDevSessionProvider();
    const { returnTo } = await leave(session, options);
    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 301_000);
    try {
      const back = api();
      await open(returnTo, back.answer, session);
      expect(await screen.findByText(text)).toBeTruthy();
      expect(back.calls).toEqual([]);
    } finally {
      now.mockRestore();
    }
  });

  it('[RF-BKO-USOIA-002] a change the operator gave up on never runs later', async () => {
    const session = createDevSessionProvider();
    const { returnTo } = await leave(session, { passkeyAsked: true });
    const first = api();
    await open('/assistant-monitoring/limits', first.answer, session);
    await field('Teto');
    cleanup();
    const second = api();
    await open(returnTo, second.answer, session);
    expect(await screen.findByText('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    expect([...first.calls, ...second.calls]).toEqual([]);
  });
});

describe('the history', () => {
  it('[RF-BKO-USOIA-006] C01 Histórico: each change with the values, who, channel, reason, date and time', async () => {
    await open('/assistant-monitoring/limits', api().answer);
    await screen.findByText('lançamento do modo treino');
    const at = (iso: string) => {
      const date = new Date(iso);
      return `${date.toLocaleDateString('pt-BR')}, ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    };
    expect(screen.getAllByRole('row').slice(1).map((row) => row.textContent)).toEqual([
      `${at(CAP_CHANGE.at)}Teto padrão 2,00 → 3,00lançamento do modo treinoRafawebVoltar a 2,00`,
      `${at('2026-11-20T10:00:00-03:00')}Duração 45 → 60—RafaMCPVoltar a 45`,
      `${at('2026-11-10T10:00:00-03:00')}Exceção de teto (fam_lima) 0,50 → ——sistema—`,
    ]);
  });

  it('[RF-BKO-USOIA-006] C02 Voltar ao valor anterior: the previous value goes to the form, with the same preview, passkey and reason', async () => {
    const { answer, calls } = api({ counts: { familiesLosing: 1, familiesReturning: 0, estimatedCostBeforeUsd: 520, estimatedCostAfterUsd: 455 } });
    await open('/assistant-monitoring/limits', answer);
    await press('Voltar a 2,00');
    expect((await field('Teto')).value).toBe('2,00');
    expect(document.activeElement).toBe(await field('Motivo'));
    await userEvent.keyboard('calibração{Enter}');
    expect(await screen.findByText('Com USD 2,00, 1 família fica sem o assistente agora')).toBeTruthy();
    await press('Confirmar');
    await screen.findByText('Mudança salva. Vale em até 1 minuto.');
    expect(calls.at(-1)!.body).toEqual({ monthlyCapUsd: 2, reason, confirmationId: `conf-${CAP}` });
  });
});

it('the tabs follow the arrow keys, and each one is an address', async () => {
  await open('/assistant-monitoring', api().answer);
  (await screen.findByRole('tab', { selected: true })).focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(await field('Teto')).toBeTruthy();
  await userEvent.keyboard('{End}');
  expect(await screen.findByRole('table', { name: 'Alertas de segurança (2)' })).toBeTruthy();
  expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Pausas e alertas');
  expect(document.activeElement).toBe(screen.getByRole('tab', { selected: true }));
});

it('in English, reads and shows the numbers in the format of the language', async () => {
  document.documentElement.lang = 'en-US';
  const { answer, calls } = api();
  await open('/assistant-monitoring/limits', answer);
  expect((await field('Input tokens')).value).toBe('40,000');
  await fill('Input tokens', '50,000');
  await fill('Reason', 'calibração');
  await press('Save');
  await waitFor(() => expect(calls[0]?.body['limits']).toEqual({ inputTokens: 50_000 }));
});

describe('the pauses and the alerts', () => {
  const PAUSES = '/assistant-monitoring/pauses';

  it('[RF-BKO-USOIA-007] C02 Pausar só uma pessoa: a pause without an end is listed apart, for the weekly review', async () => {
    await open(PAUSES, api({ roles: ['support'] }).answer);
    await screen.findByRole('table', { name: 'Pausas sem data (1)' });
    expect(tableRows('Pausas sem data (1)')).toEqual(['GuilhermeFamília de Guilhermeconta em análise (caso 4911)02/12/2026Rafa']);
    expect(tableRows('Pausas com data final (1)')).toEqual(['Família Limatoda a família20/12/2026uso fora do padrão em análise11/12/2026Rafa']);
    expect(tableRows('Alertas de segurança (2)')).toEqual([
      'GuilhermeFamília de GuilhermeRecusas do serviço em sériehoje, 11:08Para rever',
      'Família LimaTeto do mês atingido antes do dia 1008/12/2026Para rever',
    ]);
    expect(screen.getByText('Reveja as pausas sem data toda semana.')).toBeTruthy();
    await expectAccessible();
  });

  it('[RF-BKO-USOIA-007] C05 Vindo de um alerta: shows the counts that raised it, never the conversation, and the way to the pause', async () => {
    await open(PAUSES, api().answer);
    await userEvent.click(within(await screen.findByRole('table', { name: 'Alertas de segurança (2)' })).getByRole('link', { name: 'Guilherme' }));
    expect(await screen.findByRole('heading', { name: 'Recusas do serviço em série' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Pausas e alertas' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Guilherme · Família de Guilherme · hoje, 11:08')).toBeTruthy();
    expect(screen.getByText('Recusas do serviço').closest('dl')!.textContent).toBe(
      'Recusas do serviço7 em 10 minutos (alerta a partir de 5)Bloqueios do assistente1 em 10 minutos (alerta a partir de 3)Pedidos cortados por limite0 hoje (alerta a partir de 3)',
    );
    expect(screen.getByRole('link', { name: 'Pausar esta pessoa' }).getAttribute('href')).toBe('/families/fam_guilherme?pause=usr_guilherme');
    await expectAccessible();
    await press('Voltar à lista');
    expect(await screen.findByRole('table', { name: 'Alertas de segurança (2)' })).toBeTruthy();
  });

  it('[RF-BKO-USOIA-007] C06 Suporte não pausa: the alert has no way to the pause, only to the record of the family', async () => {
    await open(`${PAUSES}/alerts/service-refusals.usr_guilherme`, api({ roles: ['support'] }).answer);
    expect((await screen.findByRole('link', { name: 'Abrir a ficha da família' })).getAttribute('href')).toBe('/families/fam_guilherme');
    expect(screen.queryByRole('link', { name: 'Pausar esta pessoa' })).toBeNull();
  });

  it('[RF-BKO-USOIA-003] reads every page of the exceptions', async () => {
    await open('/assistant-monitoring/exceptions', api({ manyExceptions: true }).answer);
    expect(await screen.findByRole('table', { name: 'Exceções de teto ativas (2)' })).toBeTruthy();
  });

  it('[RF-BKO-USOIA-007] reads every page of the pauses', async () => {
    const controls = (cursor: string | null) => (cursor ? controlsPage({ alerts: [], pauses: [pause(LIMA, null, 'caso 4907', '2026-12-03T09:00:00-03:00')] }) : controlsPage({ nextCursor: 'next' }));
    await open(PAUSES, api({ controls }).answer);
    expect(await screen.findByRole('table', { name: 'Pausas sem data (2)' })).toBeTruthy();
  });

  it('goes back to the list when the alert is no longer in it, and says when there is nothing', async () => {
    await open(`${PAUSES}/alerts/service-refusals.usr_guilherme`, api({ controls: () => controlsPage({ alerts: [], pauses: [] }) }).answer);
    expect(await screen.findByText('Nenhuma pausa nem alerta.')).toBeTruthy();
  });

  it('offers to try again when the list does not load', async () => {
    await open(PAUSES, api({ down: 'AdminListAssistantControls' }).answer);
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar. Tente de novo.');
  });
});
