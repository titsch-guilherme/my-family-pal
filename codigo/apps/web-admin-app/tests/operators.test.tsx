// @vitest-environment jsdom
// Operadores: the management API is the only simulated part.
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OperatorRole } from '../src/modules/operator-access/index.ts';
import { expectAccessible, menu, open, operator, problem } from './support.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

type Dto = Record<string, unknown> & { readonly operatorId: string };
const person = (name: string, over: Record<string, unknown> = {}): Dto => ({
  operatorId: `op_${name.toLowerCase()}`,
  name,
  email: `${name.toLowerCase()}@my-family-pal.com`,
  roles: ['support'],
  status: 'active',
  factors: { passkeys: 1, totp: true },
  lastAccessAt: null,
  inviteExpiresAt: null,
  ...over,
});

interface Call {
  readonly name: string;
  readonly body: Record<string, unknown>;
  readonly key: string | null;
}

/** The API of the environment: `refuse` answers the second step of a command instead of doing it. */
function api(over: { readonly people?: Dto[]; readonly passkeyAsked?: boolean; readonly refuse?: () => Response; readonly preview?: () => Response } = {}) {
  const state = { people: over.people ?? [person('Rafa', { roles: ['platform-admin'] }), person('Bia')], roles: ['platform-admin'] as readonly OperatorRole[] };
  const calls: Call[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    const name = url.split('?')[0]!.split('/').pop()!;
    if (name === 'AdminGetMyOperator') return operator(state.roles, { name: 'Rafa' });
    if (name === 'AdminListOperators') return Response.json({ items: state.people, nextCursor: null });
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    calls.push({ name, body, key: new Headers(init?.headers).get('idempotency-key') });
    if (body['dryRun']) {
      return over.preview?.() ?? Response.json({ result: { confirmationId: 'conf-0001', expiresAt: new Date(Date.now() + 300_000).toISOString(), recentPasskeyRequired: over.passkeyAsked ?? false } });
    }
    if (over.refuse) return over.refuse();
    const change = (patch: Record<string, unknown>) => {
      state.people = state.people.map((p) => (p.operatorId === body['operatorId'] ? { ...p, ...patch } : p));
    };
    if (name === 'AdminInviteOperator') state.people = [...state.people, person(String(body['name']), { email: body['email'], roles: body['roles'], status: 'invited', factors: { passkeys: 0, totp: false }, inviteExpiresAt: new Date(Date.now() + 72 * 3_600_000).toISOString() })];
    if (name === 'AdminChangeOperatorRoles') change({ roles: body['roles'] });
    if (name === 'AdminDeactivateOperator') change({ status: 'deactivated' });
    if (name === 'AdminResetOperatorFactors') change({ status: 'invited', factors: { passkeys: 0, totp: false } });
    return Response.json({ result: { operatorId: body['operatorId'] ?? 'op_new' } });
  };
  return { answer, calls, state };
}

const row = async (name: string) => (await screen.findByText(`${name.toLowerCase()}@my-family-pal.com`)).closest('tr')!;
const act = async (label: string, name: string) => {
  await row(name);
  await userEvent.click(screen.getByRole('button', { name: `${label}: ${name}` }));
  return within(screen.getByRole(label === 'Mudar papel' ? 'dialog' : 'alertdialog'));
};
const message = (text: string) => screen.findByText(text);

describe('managing the operators', () => {
  it('[RF-BKO-ACESSO-006] C01 Convidar operador: previews, confirms with the same id and lists the invited person', async () => {
    const { answer, calls } = api({ people: [person('Rafa', { roles: ['platform-admin'] })] });
    await open('/operators', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Convidar operador' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Convidar operador' }));
    await userEvent.type(dialog.getByRole('textbox', { name: 'Nome' }), ' Bia ');
    await userEvent.type(dialog.getByRole('textbox', { name: 'E-mail de trabalho' }), 'Bia@my-family-pal.com');
    await userEvent.click(dialog.getByRole('checkbox', { name: 'Leitura' }));
    await userEvent.click(dialog.getByRole('checkbox', { name: 'Suporte' }));
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Entrou no time');
    await userEvent.click(dialog.getByRole('button', { name: 'Enviar convite' }));

    expect(await message('Convite enviado para bia@my-family-pal.com.')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(async () => expect((await row('Bia')).textContent).toContain('SuportePendente—Convite enviado'));
    const asked = { email: 'bia@my-family-pal.com', name: 'Bia', roles: ['support'], reason: { category: 'other', text: 'Entrou no time' } };
    expect(calls.map((c) => [c.name, c.body])).toEqual([
      ['AdminInviteOperator', { ...asked, dryRun: true }],
      ['AdminInviteOperator', { ...asked, confirmationId: 'conf-0001' }],
    ]);
    expect(calls[1]!.key).toBe('conf-0001');
  });

  it('asks for what is missing before calling the API', async () => {
    const { answer, calls } = api();
    await open('/operators', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Convidar operador' }));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.type(dialog.getByRole('textbox', { name: 'E-mail de trabalho' }), 'dani@example.com');
    await userEvent.click(dialog.getByRole('checkbox', { name: 'Leitura' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Enviar convite' }));
    for (const error of ['Informe o nome.', 'Use um endereço @my-family-pal.com.', 'Escolha ao menos um papel.', 'Informe o motivo.']) expect(dialog.getByText(error)).toBeTruthy();
    await expectAccessible();
    expect(calls).toEqual([]);
  });

  it('explains that the e-mail is already of an operator, and keeps what was typed', async () => {
    const { answer } = api({ preview: () => problem(409, 'operator_already_exists') });
    await open('/operators', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Convidar operador' }));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.type(dialog.getByRole('textbox', { name: 'Nome' }), 'Bia');
    await userEvent.type(dialog.getByRole('textbox', { name: 'E-mail de trabalho' }), 'bia@my-family-pal.com');
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Time');
    await userEvent.click(dialog.getByRole('button', { name: 'Enviar convite' }));
    expect(await dialog.findByText('Este e-mail já é de um operador.')).toBeTruthy();
    expect((dialog.getByRole('textbox', { name: 'Nome' }) as HTMLInputElement).value).toBe('Bia');
  });

  it('[RF-BKO-ACESSO-006] C02 Mudar papel: adds a role to the ones the operator has', async () => {
    const { answer, calls } = api();
    await open('/operators', answer);
    const dialog = await act('Mudar papel', 'Bia');
    expect((dialog.getByRole('checkbox', { name: 'Suporte' }) as HTMLInputElement).checked).toBe(true);
    await userEvent.click(dialog.getByRole('checkbox', { name: 'Curador de catálogo' }));
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Conteúdo');
    await userEvent.click(dialog.getByRole('button', { name: 'Confirmar' }));
    expect(await message('Papéis de Bia: Suporte, Curador de catálogo.')).toBeTruthy();
    await waitFor(async () => expect((await row('Bia')).textContent).toContain('Suporte, Curador de catálogo'));
    expect(calls[1]!.body).toEqual({ operatorId: 'op_bia', roles: ['support', 'catalog-curator'], reason: { category: 'other', text: 'Conteúdo' }, confirmationId: 'conf-0001' });
  });

  it('[RF-BKO-ACESSO-006] C03 Desativar operador: with a reason, and no action is left for the person', async () => {
    const { answer, calls } = api();
    await open('/operators', answer);
    const dialog = await act('Desativar', 'Bia');
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
    expect(dialog.getByText('Informe o motivo.')).toBeTruthy();
    expect(calls).toEqual([]);
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Saiu da empresa');
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
    expect(await message('O acesso de Bia foi desativado e as sessões terminaram.')).toBeTruthy();
    await waitFor(async () => expect((await row('Bia')).textContent).toContain('Desativado'));
    expect(within(await row('Bia')).queryByRole('button')).toBeNull();
    expect(calls.map((c) => c.name)).toEqual(['AdminDeactivateOperator', 'AdminDeactivateOperator']);
  });

  it('[RF-BKO-ACESSO-006] C04 Último administrador: shows the refusal and changes nothing', async () => {
    const { answer } = api({ preview: () => problem(409, 'last_platform_admin') });
    await open('/operators', answer);
    const dialog = await act('Desativar', 'Rafa');
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Teste');
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
    expect((await dialog.findByRole('alert')).textContent).toContain('É preciso manter um administrador da plataforma ativo.');
    await userEvent.click(dialog.getByRole('button', { name: 'Cancelar' }));
    expect((await row('Rafa')).textContent).toContain('Ativo');
  });

  it('[RF-BKO-ACESSO-008] C02 Perdeu os dois métodos: resets them with a reason and the person is invited again', async () => {
    const { answer, calls } = api();
    await open('/operators', answer);
    const dialog = await act('Redefinir métodos', 'Bia');
    await userEvent.selectOptions(dialog.getByRole('combobox', { name: 'Tipo de motivo' }), 'Atendimento');
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Perdeu o celular');
    await userEvent.click(dialog.getByRole('button', { name: 'Redefinir' }));
    expect(await message('Os métodos de Bia foram redefinidos. O convite novo vale 72 horas.')).toBeTruthy();
    await waitFor(async () => expect((await row('Bia')).textContent).toContain('Convite enviado'));
    expect(calls[1]).toMatchObject({ name: 'AdminResetOperatorFactors', body: { operatorId: 'op_bia', reason: { category: 'support', text: 'Perdeu o celular' } } });
  });

  it('says that the outcome is unknown when the answer of the second step does not come', async () => {
    const { answer } = api({ refuse: () => problem(503, 'unavailable') });
    await open('/operators', answer);
    const dialog = await act('Redefinir métodos', 'Bia');
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'x');
    await userEvent.click(dialog.getByRole('button', { name: 'Redefinir' }));
    expect(await dialog.findByText('Não deu para confirmar se a mudança foi feita. Confira a lista antes de tentar de novo.', {}, { timeout: 8000 })).toBeTruthy();
  }, 12_000);

  it('shows the situation of each invite', async () => {
    const invited = { status: 'invited', factors: { passkeys: 0, totp: false } };
    const { answer } = api({ people: [person('Rafa', { lastAccessAt: new Date().toISOString() }), person('Dani', { ...invited, inviteExpiresAt: new Date(Date.now() - 1000).toISOString() }), person('Caio', { factors: { passkeys: 1, totp: false } })] });
    await open('/operators', answer);
    expect((await row('Rafa')).textContent).toContain('agoraAtivo');
    expect((await row('Dani')).textContent).toContain('Pendente—Expirado');
    expect((await row('Caio')).textContent).toContain('Passkey—');
    await expectAccessible();
  });
});

describe('recent passkey (RN-BKO-ACESSO-005)', () => {
  const away = () => {
    const session = createDevSessionProvider();
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue(undefined as never);
    return { session, signIn };
  };
  const deactivateBia = async () => {
    const dialog = await act('Desativar', 'Bia');
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'Saiu');
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
  };

  it('signs in again before executing, then finishes the action by itself', async () => {
    const { answer, calls } = api({ passkeyAsked: true });
    const { session, signIn } = away();
    await open('/operators', answer, session);
    await deactivateBia();
    await waitFor(() => expect(signIn).toHaveBeenCalledTimes(1));
    expect(signIn.mock.calls[0]![0]).toMatchObject({ reauthenticate: true, returnTo: '/operators?confirmed=conf-0001' });
    expect(calls.map((c) => c.body['dryRun'])).toEqual([true]);
    cleanup();

    // Back from the managed login: a new page, with the marker in the address.
    await open('/operators?confirmed=conf-0001', answer);
    expect(await message('O acesso de Bia foi desativado e as sessões terminaram.')).toBeTruthy();
    expect(calls.slice(1).map((c) => c.body)).toEqual([{ operatorId: 'op_bia', reason: { category: 'other', text: 'Saiu' }, confirmationId: 'conf-0001' }]);
  });

  it('says that nothing changed when the sign-in took longer than the confirmation lasts', async () => {
    const { answer, calls } = api({ passkeyAsked: true });
    await open('/operators', answer, away().session);
    await deactivateBia();
    await waitFor(() => expect(sessionStorage.length).toBe(1));
    cleanup();
    const [key] = Object.keys(sessionStorage);
    sessionStorage.setItem(key!, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(key!)!), expiresAt: new Date(Date.now() - 1000).toISOString() }));

    await open('/operators?confirmed=conf-0001', answer);
    expect(await message('Não deu certo. Nada mudou. Tente de novo.')).toBeTruthy();
    expect(calls).toHaveLength(1);
    expect((await row('Bia')).textContent).toContain('Ativo');
  });

  it('the action the operator gave up on does not run later', async () => {
    const { answer, calls } = api({ passkeyAsked: true });
    await open('/operators', answer, away().session);
    await deactivateBia();
    await waitFor(() => expect(sessionStorage.length).toBe(1));
    cleanup();

    await open('/operators', answer);
    await row('Bia');
    expect(sessionStorage.length).toBe(0);
    cleanup();
    await open('/operators?confirmed=conf-0001', answer);
    await row('Bia');
    expect(calls).toHaveLength(1);
  });

  it('with a recent passkey, executes without a new sign-in', async () => {
    const { answer, calls } = api();
    const { session, signIn } = away();
    await open('/operators', answer, session);
    await deactivateBia();
    expect(await message('O acesso de Bia foi desativado e as sessões terminaram.')).toBeTruthy();
    expect(signIn).not.toHaveBeenCalled();
    expect(calls).toHaveLength(2);
  });
});

describe('areas by role', () => {
  const menuOf = async (roles: readonly OperatorRole[]) => {
    await open('/', () => operator(roles));
    await menu();
    const links = within(screen.getByRole('navigation')).getAllByRole('link').filter((a) => a.getAttribute('href') !== '/account').map((a) => a.textContent);
    cleanup();
    return links;
  };

  it('[RF-BKO-ACESSO-007] C01 Frontend esconde o que o papel não permite: the menu follows the matrix of the module', async () => {
    expect(await menuOf(['platform-admin'])).toEqual(['Busca', 'Catálogo', 'Lotes', 'Uso do assistente', 'Trilha', 'Operadores']);
    expect(await menuOf(['support'])).toEqual(['Busca', 'Catálogo', 'Uso do assistente', 'Trilha']);
    expect(await menuOf(['catalog-curator'])).toEqual(['Catálogo', 'Lotes', 'Trilha']);
    expect(await menuOf(['catalog-curator', 'read-only'])).toEqual(['Busca', 'Catálogo', 'Lotes', 'Uso do assistente', 'Trilha']);
  });

  it('[RF-BKO-ACESSO-007] C02 API recusa mesmo sem a tela: a role taken away meanwhile shows the refusal, and nothing changes', async () => {
    const { answer, calls } = api({ preview: () => problem(403, 'role_not_allowed') });
    await open('/operators', answer);
    const dialog = await act('Desativar', 'Bia');
    await userEvent.type(dialog.getByRole('textbox', { name: 'Motivo' }), 'x');
    await userEvent.click(dialog.getByRole('button', { name: 'Desativar' }));
    expect((await dialog.findByRole('alert')).textContent).toContain('Seu papel não permite esta ação.');
    expect(calls).toHaveLength(1);
    expect((await row('Bia')).textContent).toContain('Ativo');
  });

  it('[RF-BKO-ACESSO-006] C05 Sem permissão: the area is not in the menu and its address refuses', async () => {
    const { requests } = await open('/operators', () => operator(['support']));
    expect(await menu()).not.toContain('Operadores');
    expect(screen.getByRole('alert').textContent).toContain('Seu papel não permite esta ação.');
    expect(requests.some((url) => url.includes('AdminListOperators'))).toBe(false);
  });
});
