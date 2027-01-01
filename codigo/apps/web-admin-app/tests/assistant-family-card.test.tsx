// @vitest-environment jsdom
// The card of the assistant in the record of a family. The management API is the only simulated part.
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectAccessible, open, operator, problem } from './support.tsx';

/** The days on the screen show the year only when it is not this one: the clock stays in the month of the sample data. */
const NOW = new Date('2026-12-20T15:00:00Z');

beforeEach(() => {
  // Only the date: the timers of the screen and of the test stay real.
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  sessionStorage.clear();
});

const member = (memberId: string, displayName: string, userId: string | null) => ({
  memberId,
  displayName,
  kind: userId ? 'adult' : 'dependent',
  role: userId ? 'member' : 'dependent',
  status: 'active',
  accountStatus: userId && 'active',
  userId,
  email: null,
  guardians: [],
  lastAccessAt: null,
});
const FAMILY = { familyId: 'fam_g', familyName: 'Família de Guilherme' };
const RECORD = {
  familyId: FAMILY.familyId,
  name: FAMILY.familyName,
  createdAt: '2026-12-02T12:00:00Z',
  status: 'active',
  block: null,
  hasActiveAdmin: true,
  members: [member('m1', 'Guilherme', 'usr_g'), member('m2', 'Marina', 'usr_m'), member('m3', 'Lia', null)],
  invites: [],
};

interface Exception {
  readonly monthlyCapUsd: number;
  readonly until: string | null;
}
type Body = Record<string, unknown> & { readonly reason: { readonly category: string; readonly text: string } };
interface Options {
  readonly month?: Record<string, unknown> | null;
  readonly exception?: Exception | null;
  readonly pauses?: readonly { readonly userId: string | null; readonly until: string | null; readonly familyId?: string }[];
  readonly passkeyAsked?: boolean;
  readonly refuse?: () => Response;
  readonly down?: string;
}

const NAMES: Record<string, string> = { usr_g: 'Guilherme', usr_m: 'Marina' };

/** The API of the environment, with the exception and the pauses it keeps. */
function api(options: Options = {}) {
  let exception = options.exception ?? null;
  const pauseOf = (userId: string | null, until: string | null, reasonText = 'caso 4907: pedidos em série') => ({
    scope: userId ? 'user' : 'family',
    familyId: 'fam_g',
    familyName: FAMILY.familyName,
    userId,
    userName: userId && NAMES[userId],
    until,
    reasonCategory: 'abuse',
    reasonText,
    setBy: 'Rafa',
    setAt: '2026-12-02T11:20:00-03:00',
  });
  let pauses = (options.pauses ?? []).map(({ userId, until, familyId }) => ({ ...pauseOf(userId, until), ...(familyId ? { familyId, familyName: familyId } : {}) }));
  const calls: { readonly name: string; readonly body: Body; readonly key: string | null }[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    const name = new URL(url, 'http://localhost').pathname.split('/').pop()!;
    if (name === 'AdminGetFamily') return Response.json(RECORD);
    if (name === options.down) return problem(500, 'internal');
    if (name === 'AdminGetAssistantUsage') {
      const month = { familyId: 'fam_g', familyName: FAMILY.familyName, percentOfCap: 82.4, available: true, resetsOn: '2027-01-01', limitedRequests: { toolCalls: 2, duration: 1 }, ...options.month };
      return Response.json({ month: '2026-12', summary: {}, families: options.month === null ? [] : [month], nextCursor: null });
    }
    if (name === 'AdminGetAssistantUsageSettings') {
      return Response.json({ monthlyCapUsd: 3, requestLimits: {}, lastChanges: {}, exceptions: exception ? [{ familyId: 'fam_g', familyName: FAMILY.familyName, reasonText: 'x', setBy: 'Rafa', ...exception }] : [] });
    }
    if (name === 'AdminListAssistantControls') return Response.json({ pauses, alerts: [], alertRules: [], confirmationOverrides: [], tools: [], nextCursor: null });
    const body = JSON.parse(String(init?.body)) as Body;
    calls.push({ name, body, key: new Headers(init?.headers).get('idempotency-key') });
    if (body['dryRun']) {
      return Response.json({
        result: { effect: '', target: '', counts: {}, confirmationId: 'conf-1', expiresAt: new Date(Date.now() + 300_000).toISOString(), recentPasskeyRequired: options.passkeyAsked ?? false },
      });
    }
    if (options.refuse) return options.refuse();
    const until = (body['until'] as string | undefined) ?? null;
    const userId = (body['userId'] as string | undefined) ?? null;
    if (name === 'AdminSetFamilyAssistantCapException') exception = { monthlyCapUsd: body['monthlyCapUsd'] as number, until };
    if (name === 'AdminRemoveFamilyAssistantCapException') exception = null;
    if (name === 'AdminSuspendAssistant') pauses = [...pauses, pauseOf(userId, until, body.reason.text)];
    if (name === 'AdminResumeAssistant') pauses = pauses.filter((pause) => pause.userId !== userId);
    return Response.json({ result: {} });
  };
  return { answer, calls };
}

const REASON = { category: 'support', text: 'caso 4907' };
/** Opens the record of the family, after the reason, the way an operator does. */
async function openRecord(answer: ReturnType<typeof api>['answer'], { canChange = true, path = '/families/fam_g', session = createDevSessionProvider() } = {}) {
  const roles = [canChange ? 'platform-admin' : 'support'] as const;
  const opened = await open(path, (url, init) => (url.includes('AdminGetMyOperator') ? operator(roles, { name: 'Rafa' }) : answer(url, init)), session);
  const asked = within(await screen.findByRole('dialog', { name: 'Por que abrir esta ficha?' }));
  await userEvent.type(asked.getByRole('textbox', { name: 'Motivo' }), REASON.text);
  await userEvent.click(asked.getByRole('button', { name: 'Abrir ficha' }));
  return opened;
}
const press = async (name: string, within_: { findByRole: typeof screen.findByRole } = screen) => userEvent.click(await within_.findByRole('button', { name }));
const card = async () => (await screen.findByRole('heading', { name: 'Assistente neste mês' })).closest('section')!;
const dialog = () => screen.findByRole('dialog');
const pickDate = async (typed: string) => {
  const inDialog = within(await dialog());
  await userEvent.click(inDialog.getByRole('button', { name: /^Até/ }));
  await press('Digitar');
  await userEvent.type(await screen.findByPlaceholderText('dd/mm/aaaa'), `${typed}{Enter}`);
};

describe('the assistant in the record of the family', () => {
  it('[RF-BKO-USOIA-005] C01 Na ficha da família: the use, the cap that applies, when it goes back to zero and the requests cut', async () => {
    const { requests, adminParams } = await openRecord(api().answer, { canChange: false });
    expect((await card()).textContent).toBe(
      'Assistente neste mêsDisponível82% do tetoteto padrão USD 3,00Volta a zerar01/01/2027Pedidos cortados por limite3 (ferramentas: 2, tempo: 1)',
    );
    expect(screen.getByRole('progressbar', { name: 'Uso do teto do mês' }).getAttribute('aria-valuetext')).toBe('82% do teto');
    // The reason may say something about a person: it never goes in the address.
    expect(requests.filter((url) => url.includes('caso'))).toEqual([]);
    expect(adminParams).toContainEqual({ reason: REASON });
    await expectAccessible();
  });

  it('[RF-BKO-USOIA-005] C01 Na ficha da família: says that the family is at the cap, and counts every limit', async () => {
    await openRecord(api({ month: { percentOfCap: 103, available: false, limitedRequests: { toolCalls: 2, modelCalls: 4 } } }).answer);
    const text = (await card()).textContent;
    expect(text).toContain('Indisponível até 01/01');
    expect(text).toContain('6 (ferramentas: 2, tempo: 0, outros: 4)');
  });

  it('[RF-BKO-USOIA-005] C01 Na ficha da família: a family that has not used it this month is at zero', async () => {
    await openRecord(api({ month: null }).answer);
    expect((await card()).textContent).toContain('0% do teto');
  });

  it('[RF-BKO-USOIA-005] C03 Sem conteúdo de conversa: shows only counts, even if the API sent more', async () => {
    await openRecord(api({ month: { lastMessage: 'quero emagrecer' } }).answer);
    expect((await card()).textContent).not.toContain('emagrecer');
  });

  it('offers to try again when a part does not load', async () => {
    await openRecord(api({ down: 'AdminListAssistantControls' }).answer);
    expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar. Tente de novo.');
  });
});

describe('the cap exception', () => {
  it('[RF-BKO-USOIA-003] C01 Exceção com prazo: sets the cap of the family until a day, with the reason of the record', async () => {
    const { answer, calls } = api();
    await openRecord(answer);
    await press('Definir exceção de teto');
    const cap = within(await dialog()).getByRole('textbox', { name: 'Teto mensal' });
    await userEvent.clear(cap);
    await userEvent.type(cap, '6,00');
    await pickDate('31/01/2027');
    await expectAccessible();
    await press('Salvar exceção');
    expect(await screen.findByText('Exceção salva: USD 6,00 até 31/01/2027.')).toBeTruthy();
    await waitFor(async () => expect((await card()).textContent).toContain('teto USD 6,00 (exceção até 31/01/2027)'));
    expect((await card()).textContent).toContain('Com exceção');
    const body = { familyId: 'fam_g', familyName: FAMILY.familyName, monthlyCapUsd: 6, until: '2027-01-31', reason: REASON };
    expect(calls).toEqual([
      { name: 'AdminSetFamilyAssistantCapException', body: { ...body, dryRun: true }, key: expect.any(String) },
      { name: 'AdminSetFamilyAssistantCapException', body: { ...body, confirmationId: 'conf-1' }, key: 'conf-1' },
    ]);
  });

  it.each(['0,49', '20,01', 'seis', ''])('[RF-BKO-USOIA-003] C01 Exceção com prazo: "%s" is out of the range and nothing is asked of the API', async (typed) => {
    const { answer, calls } = api();
    await openRecord(answer);
    await press('Definir exceção de teto');
    const cap = within(await dialog()).getByRole('textbox', { name: 'Teto mensal' });
    await userEvent.clear(cap);
    if (typed) await userEvent.type(cap, typed);
    await press('Salvar exceção');
    expect((await within(await dialog()).findByRole('alert')).textContent).toBe('O teto precisa ficar entre USD 0,50 e USD 20,00');
    expect(calls).toEqual([]);
  });

  it('[RF-BKO-USOIA-003] C03 Remover antes do prazo: the family goes back to the default cap', async () => {
    const { answer, calls } = api({ exception: { monthlyCapUsd: 6, until: null } });
    await openRecord(answer);
    expect((await card()).textContent).toContain('teto USD 6,00 (exceção sem data final)');
    await press('Remover exceção');
    expect((await dialog()).textContent).toContain('A família volta na hora ao teto padrão, de USD 3,00 por mês.');
    await press('Remover exceção', within(await dialog()));
    expect(await screen.findByText('Exceção removida. Vale o teto padrão.')).toBeTruthy();
    await waitFor(async () => expect((await card()).textContent).toContain('teto padrão USD 3,00'));
    expect(calls.at(-1)).toMatchObject({ name: 'AdminRemoveFamilyAssistantCapException', body: { familyId: 'fam_g', reason: REASON } });
  });

  it('[RF-BKO-USOIA-003] C04 Suporte não define exceção: sees the exception, with nothing to change it', async () => {
    await openRecord(api({ exception: { monthlyCapUsd: 6, until: '2027-01-31' } }).answer, { canChange: false });
    expect((await card()).textContent).toContain('teto USD 6,00 (exceção até 31/01/2027)');
    expect(within(await card()).queryByRole('button')).toBeNull();
  });
});

describe('the pause', () => {
  it('[RF-BKO-USOIA-007] C01 Pausar uma família com prazo: everyone is without the assistant until the day', async () => {
    const { answer, calls } = api();
    await openRecord(answer);
    await press('Pausar');
    const options = within(within(await dialog()).getByRole('radiogroup', { name: 'Quem fica sem o assistente' })).getAllByRole('radio');
    expect(options.map((option) => (option as HTMLInputElement).labels![0]!.textContent)).toEqual(['Toda a famíliaGuilherme, Marina', 'Só Guilherme', 'Só Marina']);
    await pickDate('20/02/2027');
    await userEvent.selectOptions(within(await dialog()).getByRole('combobox', { name: 'Tipo de motivo' }), 'Abuso');
    await expectAccessible();
    await press('Pausar', within(await dialog()));
    expect((await screen.findByText('Assistente pausado até 20/02/2027')).closest('.mfp-banner')!.textContent).toContain('Motivo: caso 4907. Por Rafa, 02/12/2026.');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pausar' })).toBeNull();
    expect(calls.at(-1)!.body).toEqual({ scope: 'family', familyId: 'fam_g', familyName: FAMILY.familyName, until: '2027-02-20', reason: { category: 'abuse', text: 'caso 4907' }, confirmationId: 'conf-1' });
  });

  it('[RF-BKO-USOIA-007] C02 Pausar só uma pessoa: without an end, and the others can still be paused', async () => {
    const { answer, calls } = api();
    await openRecord(answer);
    await press('Pausar');
    await userEvent.click(within(await dialog()).getByRole('radio', { name: 'Só Guilherme' }));
    await press('Pausar', within(await dialog()));
    expect(await screen.findByText('Assistente de Guilherme pausado, sem data final')).toBeTruthy();
    expect(calls.at(-1)!.body).toMatchObject({ scope: 'user', userId: 'usr_g', userName: 'Guilherme' });
    expect(calls.at(-1)!.body).not.toHaveProperty('until');
    await press('Pausar');
    expect(within(await dialog()).queryByRole('radio', { name: 'Só Guilherme' })).toBeNull();
    expect(within(await dialog()).getByRole('radio', { name: 'Só Marina' })).toBeTruthy();
  });

  it('[RF-BKO-USOIA-007] C02 Pausar só uma pessoa: the pause goes with who changed families, and no one else\'s shows', async () => {
    await openRecord(api({ pauses: [{ userId: 'usr_g', until: null, familyId: 'fam_old' }, { userId: 'usr_x', until: null, familyId: 'fam_old' }, { userId: null, until: null, familyId: 'fam_old' }] }).answer);
    expect(await screen.findByText('Assistente de Guilherme pausado, sem data final')).toBeTruthy();
    expect(screen.getAllByText(/pausado, sem data final/)).toHaveLength(1);
  });

  it('[RF-BKO-USOIA-007] C03 Retomar antes do prazo: the assistant is back for the family', async () => {
    const { answer, calls } = api({ pauses: [{ userId: null, until: '2027-02-20' }] });
    await openRecord(answer);
    await press('Retomar');
    expect((await dialog()).textContent).toContain('O assistente volta na hora para toda a família. A pausa iria até 20/02/2027.');
    await press('Retomar', within(await dialog()));
    await waitFor(() => expect(screen.queryByText(/Assistente pausado/)).toBeNull());
    expect((await card()).textContent).toContain('Disponível');
    expect(calls.at(-1)).toMatchObject({ name: 'AdminResumeAssistant', body: { scope: 'family', familyId: 'fam_g', reason: REASON } });
  });

  it('[RF-BKO-USOIA-007] C03 Retomar antes do prazo: with two people paused, asks which one', async () => {
    const { answer, calls } = api({ pauses: [{ userId: 'usr_g', until: null }, { userId: 'usr_m', until: null }] });
    await openRecord(answer);
    await press('Retomar');
    await userEvent.click(within(await dialog()).getByRole('radio', { name: 'Só Marina' }));
    expect((await dialog()).textContent).toContain('O assistente volta na hora para Marina.');
    await press('Retomar', within(await dialog()));
    await waitFor(() => expect(screen.queryByText(/Assistente de Marina/)).toBeNull());
    expect(screen.getByText('Assistente de Guilherme pausado, sem data final')).toBeTruthy();
    expect(calls.at(-1)!.body).toMatchObject({ scope: 'user', userId: 'usr_m' });
  });

  it('[RF-BKO-USOIA-007] C05 Vindo de um alerta: the dialog opens with the person already chosen, and closing it forgets the alert', async () => {
    await openRecord(api().answer, { path: '/families/fam_g?pause=usr_m' });
    expect((within(await dialog()).getByRole('radio', { name: 'Só Marina' }) as HTMLInputElement).checked).toBe(true);
    await press('Cancelar');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('[RF-BKO-USOIA-007] C06 Suporte não pausa: sees the pause and why, with no button, even coming from an alert', async () => {
    await openRecord(api({ pauses: [{ userId: null, until: null }] }).answer, { canChange: false, path: '/families/fam_g?pause=usr_m' });
    expect((await card()).textContent).toContain('Assistente pausado, sem data finalMotivo: caso 4907: pedidos em série. Por Rafa, 02/12/2026.');
    expect(within(await card()).queryByRole('button')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('asks for the reason, and keeps the dialog open to say why it was not done', async () => {
    const { answer, calls } = api({ refuse: () => problem(409, 'control_changed') });
    await openRecord(answer);
    await press('Pausar');
    const reason = within(await dialog()).getByRole('textbox', { name: 'Motivo' });
    await userEvent.clear(reason);
    await press('Pausar', within(await dialog()));
    expect((await within(await dialog()).findByRole('alert')).textContent).toBe('Informe o motivo.');
    expect(calls).toEqual([]);
    await userEvent.type(reason, 'caso 4911');
    await press('Pausar', within(await dialog()));
    expect(await screen.findByText('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
  });
});

describe('the passkey', () => {
  it('[RF-BKO-USOIA-007] C01 Pausar uma família com prazo: signs in again before the pause, which is made on the way back', async () => {
    const { answer, calls } = api({ passkeyAsked: true });
    const session = createDevSessionProvider();
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue(undefined);
    await openRecord(answer, { session });
    await press('Pausar');
    await press('Pausar', within(await dialog()));
    await waitFor(() => expect(signIn).toHaveBeenCalledWith(expect.objectContaining({ returnTo: '/families/fam_g?confirmed=conf-1', reauthenticate: true })));
    expect(calls).toHaveLength(1);
    cleanup();
    // Without the question about the reason: it crossed the sign-in too (RN-BKO-VISAO-002).
    await open('/families/fam_g?confirmed=conf-1', (url, init) => (url.includes('AdminGetMyOperator') ? operator(['platform-admin'], { name: 'Rafa' }) : answer(url, init)), createDevSessionProvider());
    expect(await screen.findByText('Assistente pausado, sem data final')).toBeTruthy();
    expect(calls.at(-1)).toMatchObject({ body: { confirmationId: 'conf-1' }, key: 'conf-1' });
  });

  it('says that nothing changed when the confirmation is not there anymore', async () => {
    const { answer, calls } = api();
    await openRecord(answer, { path: '/families/fam_g?confirmed=conf-9' });
    expect(await screen.findByText('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    expect(calls).toEqual([]);
  });
});
