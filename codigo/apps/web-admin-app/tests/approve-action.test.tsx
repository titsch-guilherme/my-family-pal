// @vitest-environment jsdom
// The page where the operator approves one action of an MCP client (RF-BKO-MCP-004): the management API is the only simulated part.
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectAccessible, open, operator, problem } from './support.tsx';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

const EXPIRES = new Date(2026, 11, 13, 11, 19);
const REQUEST = {
  requestId: 'req_1',
  client: 'Claude Code',
  operation: 'AdminRemoveMember',
  target: { label: 'Marina' },
  effect: 'Remover Marina da Família de Guilherme.',
  reason: { category: 'support', text: 'caso 4830' },
  approved: false,
  expiresAt: EXPIRES.toISOString(),
};

/** `approve` answers each attempt to approve, in order; after the last one, it is approved. */
function api({ found = () => Response.json(REQUEST), approve = [] as Response[] } = {}) {
  const approvals: unknown[] = [];
  const answer = (url: string, init?: RequestInit): Response => {
    if (url.includes('AdminGetMyOperator')) return operator(['support']);
    if (url.includes('AdminGetActionRequest')) return url.endsWith('?requestId=req_1') ? found() : problem(404, 'action_request_not_found');
    approvals.push(JSON.parse(String(init?.body)));
    return approve.shift() ?? Response.json({ result: { client: 'Claude Code', expiresAt: REQUEST.expiresAt } });
  };
  return { answer, approvals };
}
const heading = (name: string) => screen.findByRole('heading', { name });
const approveButton = () => screen.findByRole('button', { name: 'Aprovar com passkey' });

describe('approving an action of the MCP (RF-BKO-MCP-004)', () => {
  it('[RF-BKO-MCP-004] C03 Irreversível pede a pessoa: shows who asked, the effect, the target and the reason, and approves', async () => {
    const { answer, approvals } = api();
    await open('/approve/req_1', answer);
    await heading('Aprovar esta ação?');
    const text = document.body.textContent;
    for (const shown of ['Pedido pelo Claude Code', REQUEST.effect, 'Marina', 'caso 4830', 'até 11:19']) expect(text).toContain(shown);
    // An access screen: nothing of the dashboard around it.
    expect(screen.queryByRole('navigation')).toBeNull();
    await expectAccessible();

    await userEvent.click(await approveButton());
    await heading('Ação aprovada');
    expect(document.body.textContent).toContain('Volte ao Claude Code e confirme para concluir.');
    expect(approvals).toEqual([{ requestId: 'req_1' }]);
    await expectAccessible();
  });

  it('[RF-BKO-MCP-004] C03 [RF-BKO-ACESSO-004] C04 Pelo MCP: asks for the passkey and finishes on the way back', async () => {
    const session = createDevSessionProvider();
    const signIn = vi.spyOn(session, 'signIn').mockResolvedValue(undefined as never);
    const { answer, approvals } = api({ approve: [problem(401, 'reauth_required')] });
    await open('/approve/req_1', answer, session);
    await userEvent.click(await approveButton());
    await waitFor(() => expect(signIn).toHaveBeenCalledTimes(1));
    expect(signIn.mock.calls[0]![0]).toMatchObject({ reauthenticate: true, returnTo: '/approve/req_1' });
    cleanup();

    await open('/approve/req_1', answer);
    await heading('Ação aprovada');
    expect(approvals).toHaveLength(2);
  });

  it('[RF-BKO-MCP-004] C03 never approves by itself: neither a link nor the approval of another request does it', async () => {
    sessionStorage.setItem('mfp.admin.pending-approval', 'req_other');
    const { answer, approvals } = api();
    await open('/approve/req_1?confirmed=req_1', answer);
    await approveButton();
    expect(approvals).toEqual([]);
    expect(sessionStorage.getItem('mfp.admin.pending-approval')).toBeNull();
  });

  it('does not go round in circles when the passkey is not enough', async () => {
    sessionStorage.setItem('mfp.admin.pending-approval', 'req_1');
    const session = createDevSessionProvider();
    const signIn = vi.spyOn(session, 'signIn');
    await open('/approve/req_1', api({ approve: [problem(401, 'reauth_required')] }).answer, session);
    expect((await screen.findByRole('alert')).textContent).toBe('Não deu certo. Nada mudou. Tente de novo.');
    expect(signIn).not.toHaveBeenCalled();
    expect((await approveButton()).hasAttribute('disabled')).toBe(false);
  });

  it('[RF-BKO-MCP-004] C05 Aprovação recusada: refusing sends nothing and says so', async () => {
    const { answer, approvals } = api();
    await open('/approve/req_1', answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Recusar' }));
    await heading('Pedido recusado');
    expect(approvals).toEqual([]);
    await expectAccessible();
  });

  it('[RF-BKO-MCP-004] C05 Aprovação vencida ou de outra pessoa: says to ask for the action again', async () => {
    await open('/approve/req_2', api().answer);
    await heading('Este pedido não vale mais');
    expect(document.body.textContent).toContain('Peça a ação de novo no cliente de IA');
    await expectAccessible();
  });

  it('[RF-BKO-MCP-004] C05 Aprovação vencida: the request that expires while it is on the screen is not approved', async () => {
    await open('/approve/req_1', api({ approve: [problem(404, 'action_request_not_found')] }).answer);
    await userEvent.click(await approveButton());
    await heading('Este pedido não vale mais');
  });

  it('shows a request already approved as approved, and offers to try again when the API fails', async () => {
    const answers = [problem(503, 'unavailable'), Response.json({ ...REQUEST, approved: true, reason: null })];
    await open('/approve/req_1', api({ found: () => answers.shift()! }).answer);
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    await heading('Ação aprovada');
  });

  it('says that it did not work when the approval fails', async () => {
    await open('/approve/req_1', api({ approve: [problem(500, 'internal-error'), problem(500, 'internal-error'), problem(500, 'internal-error')] }).answer);
    await userEvent.click(await approveButton());
    expect((await screen.findByRole('alert')).textContent).toBe('Não deu certo. Nada mudou. Tente de novo.');
  });

  it('needs a session of the dashboard first', async () => {
    const { requests } = await open('/approve/req_1', api().answer, createDevSessionProvider({ autoSignIn: false }));
    await heading('Entrar');
    expect(requests).toEqual([]);
  });
});
