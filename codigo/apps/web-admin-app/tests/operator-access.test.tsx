// @vitest-environment jsdom
// Access to the dashboard (RF-BKO-ACESSO-001, -005): the operators' API is the only simulated part.
import { createCognitoSessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectAccessible, menu, open, operator, problem } from './support.tsx';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

const later = (ms: number) => {
  const at = Date.now() + ms;
  vi.spyOn(Date, 'now').mockReturnValue(at);
};
const comeBack = () => act(async () => void fireEvent(document, new Event('visibilitychange')));

/** The operators' pool, with the page the browser would open instead of leaving the test. */
function operatorsPool() {
  const visited: string[] = [];
  const session = createCognitoSessionProvider({
    domain: 'https://operators.example.com',
    clientId: 'dashboard',
    redirectUri: 'http://localhost/auth/callback',
    logoutUri: 'http://localhost/',
    scopes: ['openid'],
    navigate: (url) => visited.push(url),
  });
  const page = async () => {
    await waitFor(() => expect(visited).toHaveLength(1));
    return new URL(visited[0]!);
  };
  return { session, page };
}

describe('sign-in', () => {
  it("[RF-BKO-ACESSO-001] C01 Entrar com passkey: the button opens the managed login of the operators' pool", async () => {
    const { session, page } = operatorsPool();
    await open('/catalog', () => operator(['support']), session);
    await userEvent.type(await screen.findByRole('textbox', { name: 'E-mail de trabalho' }), ' bia@my-family-pal.com ');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar com passkey' }));
    const url = await page();
    expect(url.origin).toBe('https://operators.example.com');
    expect(url.searchParams.get('client_id')).toBe('dashboard');
    expect(url.searchParams.get('login_hint')).toBe('bia@my-family-pal.com');
    expect(url.searchParams.has('identity_provider')).toBe(false);
  });

  it('[RF-BKO-ACESSO-002] C01 Configuração obrigatória: who skipped the passkey creates it before any screen, and goes on', async () => {
    const { session, page } = operatorsPool();
    const signedIn = createDevSessionProvider();
    const { requests } = await open('/operators', () => operator(['platform-admin'], { factors: { passkeys: 0, totp: true } }), { ...signedIn, signIn: session.signIn });
    expect(await screen.findByRole('heading', { name: 'Crie sua passkey' })).toBeDefined();
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(requests.every((url) => url.includes('AdminGetMyOperator'))).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Criar passkey' }));
    const url = await page();
    expect(url.pathname).toBe('/passkeys/add');
    expect(url.searchParams.get('client_id')).toBe('dashboard');
    expect(url.searchParams.get('redirect_uri')).toBe('http://localhost/auth/callback');
    expect(url.searchParams.has('code_challenge')).toBe(true);
  });

  it('[RF-BKO-ACESSO-002] C02 Desistir no meio: who gives up can only create the passkey or sign out, and starts again there', async () => {
    const noPasskey = () => operator(['support'], { factors: { passkeys: 0, totp: true } });
    const { session } = await open('/', noPasskey);
    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeDefined();
    await act(() => session.signIn());
    expect(await screen.findByRole('heading', { name: 'Crie sua passkey' })).toBeDefined();
  });

  it('[RF-BKO-ACESSO-002] C03 Convite vencido: the entrance says who gives a new invitation', async () => {
    await open('/', () => operator(['support']), createDevSessionProvider({ autoSignIn: false }));
    await userEvent.click(await screen.findByRole('button', { name: 'Perdi minha passkey' }));
    expect(screen.getByText(/só um administrador da plataforma pode redefinir o seu acesso, o que gera um convite novo/)).toBeDefined();
  });

  it('[RF-BKO-ACESSO-001] C03 Sem passkey no aparelho: the authenticator code opens the same managed login', async () => {
    const { session, page } = operatorsPool();
    await open('/', () => operator(['support']), session);
    await userEvent.click(await screen.findByRole('button', { name: 'Usar código do aplicativo autenticador' }));
    const url = await page();
    expect(url.origin).toBe('https://operators.example.com');
    expect(url.searchParams.has('login_hint')).toBe(false);
  });

  it('[RF-BKO-ACESSO-008] C01 Entrar com o método de reserva e trocar a passkey: who lost the passkey signs in with the authenticator', async () => {
    const { session, page } = operatorsPool();
    await open('/', () => operator(['support']), session);
    await userEvent.click(await screen.findByRole('button', { name: 'Perdi minha passkey' }));
    expect(screen.getByRole('heading', { name: 'Recuperar o acesso' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Voltar para a passkey' }));
    await userEvent.click(screen.getByRole('button', { name: 'Perdi minha passkey' }));
    await userEvent.click(screen.getByRole('button', { name: 'Tenho o autenticador' }));
    expect((await page()).pathname).toBe('/oauth2/authorize');
  });

  it('[RF-BKO-ACESSO-008] C03 Sem autoatendimento: without both methods, only an administrator gives the access back', async () => {
    await open('/', () => operator(['support']), createDevSessionProvider({ autoSignIn: false }));
    expect((await screen.findByRole('heading', { name: 'Entrar' })).ownerDocument.body.textContent).not.toMatch(/senha/i);
    await userEvent.click(screen.getByRole('button', { name: 'Perdi minha passkey' }));
    expect(document.body.textContent).toContain('Não existe recuperação por e-mail nem por senha.');
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Tenho o autenticador', 'Voltar para a passkey']);
  });

  it('[RF-BKO-ACESSO-001] C04 Página de login de outro pool: no family sign-in on the screen', async () => {
    await open('/', () => operator(['support']), createDevSessionProvider({ autoSignIn: false }));
    await screen.findByRole('heading', { name: 'Entrar' });
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Entrar com passkey', 'Usar código do aplicativo autenticador', 'Perdi minha passkey']);
    expect(document.body.textContent).not.toMatch(/google/i);
  });

  it('shows no area of the dashboard to an account without an active operator', async () => {
    const { session } = await open('/', () => problem(403, 'operator_inactive'));
    expect(await screen.findByRole('heading', { name: 'Sem acesso ao backoffice' })).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(session.getSnapshot().status).toBe('anonymous');
  });

  it('goes back to the sign-in when the API no longer takes the session, and a new sign-in works', async () => {
    const answers = [problem(401, 'unauthenticated'), operator(['support'])];
    await open('/', () => answers.shift() ?? operator(['support']));
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar com passkey' }));
    expect(await menu()).toContain('Bia');
  });

  it('offers to try again when the API does not answer', async () => {
    const answers = [problem(503, 'unavailable'), operator(['support'])];
    const { requests } = await open('/', () => answers.shift() ?? operator(['support']));
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await menu()).toContain('Suporte');
    expect(requests[0]).toBe('/api/backoffice/v1/queries/AdminGetMyOperator');
  });
});

describe('accessibility of the access screens', () => {
  it('has no violation in the sign-in and in the recovery', async () => {
    await open('/', () => operator(['support']), createDevSessionProvider({ autoSignIn: false }));
    await screen.findByRole('heading', { name: 'Entrar' });
    await expectAccessible();
    await userEvent.click(screen.getByRole('button', { name: 'Perdi minha passkey' }));
    await expectAccessible();
  });

  it('has no violation in the end of the session', async () => {
    sessionStorage.setItem('mfp.admin.session-notice', 'idle');
    await open('/', () => operator(['support']), createDevSessionProvider({ autoSignIn: false }));
    await screen.findByRole('heading', { name: 'Sua sessão terminou por inatividade' });
    await expectAccessible();
  });

  it('has no violation in the first access without a passkey', async () => {
    await open('/', () => operator(['support'], { factors: { passkeys: 0, totp: true } }));
    await screen.findByRole('heading', { name: 'Crie sua passkey' });
    await expectAccessible();
  });

  it('has no violation in the refusal of an account without access', async () => {
    await open('/', () => problem(403, 'operator_inactive'));
    await screen.findByRole('heading', { name: 'Sem acesso ao backoffice' });
    await expectAccessible();
  });
});

describe('session limits (RN-BKO-ACESSO-004)', () => {
  it('[RF-BKO-ACESSO-005] C01 Ociosidade: signs out after 30 minutes without use and says why', async () => {
    const { session } = await open('/', () => operator(['support']));
    await menu();
    later(30 * MINUTE);
    // The click that comes back too late does not revive the session.
    await act(async () => void fireEvent.pointerDown(document.body));
    expect(await screen.findByRole('heading', { name: 'Sua sessão terminou por inatividade' })).toBeTruthy();
    expect(session.getSnapshot().status).toBe('anonymous');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar de novo' }));
    expect(await menu()).toContain('Bia');
  });

  it('[RF-BKO-ACESSO-005] C01 Ociosidade: the other tabs say why too, even with a new sign-in in the first one', async () => {
    const { session } = await open('/', () => operator(['support']));
    await menu();
    const again = String(Date.now());
    localStorage.setItem('mfp.admin.last-activity', again);
    await act(async () => void globalThis.dispatchEvent(new StorageEvent('storage', { key: 'mfp.admin.last-activity', newValue: 'idle' })));
    expect(await screen.findByRole('heading', { name: 'Sua sessão terminou por inatividade' })).toBeTruthy();
    expect(session.getSnapshot().status).toBe('anonymous');
    expect(localStorage.getItem('mfp.admin.last-activity')).toBe(again);
  });

  it('[RF-BKO-ACESSO-005] C01 Ociosidade: a tab that wakes up late finds out why the session ended', async () => {
    await open('/', () => operator(['support']));
    await menu();
    localStorage.setItem('mfp.admin.last-activity', 'idle');
    await comeBack();
    expect(await screen.findByRole('heading', { name: 'Sua sessão terminou por inatividade' })).toBeTruthy();
  });

  it('[RF-BKO-ACESSO-005] C01 Ociosidade: use in any tab keeps the session', async () => {
    const { session } = await open('/', () => operator(['support']));
    await menu();
    const start = Date.now();
    later(29 * MINUTE);
    await act(async () => void fireEvent.keyDown(document.body, { key: 'a' }));
    vi.spyOn(Date, 'now').mockReturnValue(start + 58 * MINUTE);
    await comeBack();
    expect(session.getSnapshot().status).toBe('authenticated');
  });

  it('[RF-BKO-ACESSO-005] C02 Prazo máximo: asks for a new sign-in at the limit even in use', async () => {
    const { session } = await open('/', () => operator(['support']));
    await menu();
    later(8 * HOUR);
    localStorage.setItem('mfp.admin.last-activity', String(Date.now()));
    await comeBack();
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeTruthy();
    expect(session.getSnapshot().status).toBe('anonymous');
  });

  it('[RF-BKO-ACESSO-005] C03 Sair: ends the session, here and in the other tabs', async () => {
    const { session } = await open('/', () => operator(['support']));
    await menu();
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeTruthy();
    expect(session.getSnapshot().status).toBe('anonymous');
    cleanup();

    const other = await open('/', () => operator(['support']));
    await menu();
    localStorage.removeItem('mfp.admin.last-activity');
    await comeBack();
    expect(other.session.getSnapshot().status).toBe('anonymous');
  });

  it('[RF-BKO-ACESSO-005] C03 Sair: a new sign-in in the other tab does not keep the old session here', async () => {
    const { session } = await open('/', () => operator(['support']));
    await menu();
    // The other tab signed out and in again before this one, hidden, had the time to check.
    const again = String(Date.now());
    localStorage.setItem('mfp.admin.last-activity', again);
    await act(async () => void globalThis.dispatchEvent(new StorageEvent('storage', { key: 'mfp.admin.last-activity', newValue: null })));
    expect(session.getSnapshot().status).toBe('anonymous');
    expect(localStorage.getItem('mfp.admin.last-activity')).toBe(again);
  });
});
