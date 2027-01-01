// @vitest-environment jsdom
// E-mail and password screens (RF-IDF-SENHA-001 to -006 and -009) as the shell mounts them, over a service that answers
// what each test says. The session is the simulated one with the two password operations.
import { AuthError, type AuthErrorCode, type SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider, DEV_USER } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthCallbackPage, SignInPage } from '../src/auth/auth-pages.tsx';
import { PasswordFlowProvider } from '../src/auth/password-flow.tsx';
import { ConfirmEmailPage, CreateAccountPage, ForgotPasswordPage, NewPasswordPage, PasswordRoute } from '../src/auth/password-pages.tsx';

const EMAIL = 'ana.lima@exemplo.com';
const PASSWORD = 'minha frase de senha';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

type Answer = () => Response | Promise<Response>;
const refuse = (status: number, code: string, errors?: unknown): Answer => () => Response.json({ type: 'about:blank', title: 't', status, code, errors }, { status, headers: { 'content-type': 'application/problem+json' } });
const offline: Answer = () => Promise.reject(new TypeError('offline'));

interface Options {
  readonly flag?: boolean;
  /** Answer of each command; 202 when not given. */
  readonly commands?: Record<string, Answer>;
  /** Refusals of the sign-in and of the code, in order; then they work. */
  readonly signIn?: AuthErrorCode[];
  readonly confirm?: AuthErrorCode[];
  readonly state?: unknown;
  readonly signedIn?: boolean;
  /** Refusal of the callback of the managed login. */
  readonly callback?: AuthError;
}

function Where() {
  const { pathname, search, state } = useLocation();
  return <p data-testid="where" data-state={JSON.stringify(state)}>{`${pathname}${search}`}</p>;
}

async function open(path: string, options: Options = {}) {
  const dev = createDevSessionProvider({ autoSignIn: options.signedIn === true });
  await dev.initialize();
  const signInWithPassword = vi.fn(async (_email: string, _password: string) => {
    const code = options.signIn?.shift();
    if (code) throw new AuthError(code, 'refused');
    await dev.signIn();
  });
  const confirmSignUp = vi.fn(async (_email: string, _code: string) => {
    const code = options.confirm?.shift();
    if (code) throw new AuthError(code, 'refused');
  });
  const session: SessionProvider = { ...dev, signInWithPassword, confirmSignUp, ...(options.callback ? { handleRedirectCallback: () => Promise.reject(options.callback) } : {}) };
  const sent: Array<{ command: string; body: unknown }> = [];
  const fetchMock: typeof fetch = async (input, init) => {
    const name = String(input).split('/').at(-1)!;
    if (name === 'GetFeatureFlags') return Response.json({ flags: { 'auth.password-sign-in.enabled': options.flag ?? true } });
    sent.push({ command: name, body: JSON.parse(String(init?.body)) });
    return options.commands?.[name]?.() ?? new Response(null, { status: 202 });
  };
  const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } }), { app: 'web-app', origin: 'http://localhost', session, fetch: fetchMock });
  const url = new URL(path, 'http://localhost');
  render(
    <WebRuntimeProvider runtime={runtime}>
      <MemoryRouter initialEntries={[{ pathname: url.pathname, search: url.search, state: options.state }]}>
        <Where />
        <PasswordFlowProvider>
          <Routes>
            <Route path="auth/sign-in" element={<SignInPage />} />
            <Route path="auth/callback" element={<AuthCallbackPage />} />
            <Route path="auth/create-account" element={<PasswordRoute><CreateAccountPage /></PasswordRoute>} />
            <Route path="auth/confirm-email" element={<PasswordRoute><ConfirmEmailPage /></PasswordRoute>} />
            <Route path="auth/forgot-password" element={<PasswordRoute><ForgotPasswordPage /></PasswordRoute>} />
            <Route path="auth/new-password" element={<PasswordRoute><NewPasswordPage /></PasswordRoute>} />
            <Route path="*" element={null} />
          </Routes>
        </PasswordFlowProvider>
      </MemoryRouter>
    </WebRuntimeProvider>,
  );
  return { signInWithPassword, confirmSignUp, sent };
}

const where = () => screen.getByTestId('where').textContent;
const heading = (name: string) => screen.findByRole('heading', { name });
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;
const press = (name: string) => fireEvent.click(button(name));
const alertText = async () => (await screen.findByRole('alert')).textContent;

async function fillSignIn(email = EMAIL, password = PASSWORD) {
  await screen.findByRole('button', { name: 'Entrar com e-mail' });
  type('E-mail', email);
  type('Senha', password);
  press('Entrar com e-mail');
}

async function fillAccount(values: { name?: string; email?: string; password?: string } = {}) {
  await heading('Criar conta');
  type('Nome', values.name ?? 'Ana Lima');
  type('E-mail', values.email ?? EMAIL);
  type('Senha', values.password ?? PASSWORD);
  fireEvent.click(screen.getByRole('checkbox'));
  press('Criar conta');
}

async function atCode(options: Options = {}, path = '/auth/create-account') {
  const opened = await open(path, options);
  await fillAccount();
  await heading('Confirme seu e-mail');
  return opened;
}

const confirm = (code = '482913') => {
  type('Código', code);
  press('Confirmar');
};

async function atNewPassword(options: Options = {}) {
  const opened = await open('/auth/forgot-password', options);
  await heading('Esqueci minha senha');
  type('E-mail', EMAIL);
  press('Enviar código');
  await heading('Criar nova senha');
  return opened;
}

const savePassword = (code = '482913', password = PASSWORD) => {
  type('Código', code);
  type('Nova senha', password);
  press('Salvar nova senha');
};

describe('[RF-IDF-SENHA-001] criar conta', () => {
  it('[RF-IDF-SENHA-001] C01 Entrada para criar conta', async () => {
    await open('/auth/sign-in');
    fireEvent.click(await screen.findByRole('link', { name: 'Criar conta com e-mail' }));
    expect(await heading('Criar conta')).toBeTruthy();
  });

  it('[RF-IDF-SENHA-001] C02 C03 Criar conta: pede só nome, e-mail e senha, envia e mostra a tela do código', async () => {
    const { sent } = await open('/auth/create-account');
    await heading('Criar conta');
    expect(screen.getAllByRole('textbox')).toHaveLength(2);
    await fillAccount();
    expect(await screen.findByText(`Enviamos um código de 6 dígitos para ${EMAIL}.`)).toBeTruthy();
    expect(sent).toEqual([{ command: 'SignUpWithPassword', body: { displayName: 'Ana Lima', email: EMAIL, password: PASSWORD, locale: 'pt-BR' } }]);
    // ADR-0071: neither of them in the address.
    expect(where()).toBe('/auth/confirm-email');
  });

  it('[RF-IDF-SENHA-001] C04 E-mail já cadastrado: a mesma tela do código, sem dizer que a conta existe', async () => {
    // The service answers the same 202; the code never matches, and the message is the one of a wrong code.
    await atCode({ confirm: ['code-mismatch'] });
    confirm();
    expect(await alertText()).toBe('Código incorreto. Confira o e-mail e tente de novo.');
  });

  it('[RF-IDF-SENHA-001] C06 Termos não aceitos: o botão fica desabilitado, e os documentos abrem pelo aceite', async () => {
    const { sent } = await open('/auth/create-account');
    await heading('Criar conta');
    expect(button('Criar conta').disabled).toBe(true);
    fireEvent.submit(screen.getByRole('form', { name: 'Criar conta' }));
    expect(sent).toEqual([]);
    expect(screen.getByRole('link', { name: 'Termos de Uso' }).getAttribute('href')).toBe('/pt-br/terms/');
    expect(screen.getByRole('link', { name: 'Política de Privacidade' }).getAttribute('href')).toBe('/pt-br/privacy/');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(button('Criar conta').disabled).toBe(false);
  });

  it('[RF-IDF-SENHA-001] C07 Senha fora das regras: diz o que falta junto do campo e não cria a conta', async () => {
    const { sent } = await open('/auth/create-account');
    await fillAccount({ password: 'curta' });
    expect(await alertText()).toBe('Use de 10 a 64 caracteres.');
    expect(screen.getByLabelText('Senha').getAttribute('aria-invalid')).toBe('true');
    type('Senha', EMAIL);
    expect(screen.queryByRole('alert')).toBeNull();
    press('Criar conta');
    expect(await alertText()).toBe('Escolha uma senha diferente do seu e-mail.');
    expect(sent).toEqual([]);
  });

  it('[RF-IDF-SENHA-001] C08 E-mail em formato inválido', async () => {
    const { sent } = await open('/auth/create-account');
    await fillAccount({ email: 'ana.lima@exemplo' });
    expect(await alertText()).toBe('Informe um e-mail válido.');
    expect(sent).toEqual([]);
  });

  it('nome e e-mail vazios são pedidos junto de cada campo', async () => {
    await open('/auth/create-account');
    await fillAccount({ name: ' ', email: '' });
    expect((await screen.findAllByRole('alert')).map((e) => e.textContent)).toEqual(['Informe seu nome.', 'Informe o e-mail.']);
  });

  it('[RF-IDF-SENHA-001] C09 C10 as recusas do servidor: só para convidados e domínio reservado', async () => {
    await open('/auth/create-account', { commands: { SignUpWithPassword: refuse(403, 'dev-not-invited') } });
    await fillAccount();
    expect(await alertText()).toBe('Ambiente restritoEste ambiente é só para convidados.');
    cleanup();
    await open('/auth/create-account', { commands: { SignUpWithPassword: refuse(400, 'validation', [{ pointer: '/email', detail: 'reserved-domain' }]) } });
    await fillAccount({ email: 'x@e2e.my-family-pal.test' });
    expect(await alertText()).toBe('Informe um e-mail válido.');
  });

  it('sem conexão, avisa e mantém o que foi digitado', async () => {
    await open('/auth/create-account', { commands: { SignUpWithPassword: offline } });
    await fillAccount();
    expect(await alertText()).toBe('Não foi possível criar a conta. Tente de novo.');
    expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(EMAIL);
  });
});

describe('[RF-IDF-SENHA-002] confirmar o e-mail', () => {
  it('[RF-IDF-SENHA-002] C01 Confirmar com o código: entra sem pedir a senha de novo, com os termos já aceitos', async () => {
    const { signInWithPassword, confirmSignUp } = await atCode();
    confirm();
    await waitFor(() => expect(where()).toBe('/account/start'));
    expect(confirmSignUp).toHaveBeenCalledWith(EMAIL, '482913');
    expect(signInWithPassword).toHaveBeenCalledWith(EMAIL, PASSWORD);
    await act(async () => undefined);
    expect(screen.getByTestId('where').getAttribute('data-state')).toBe('{"termsAccepted":true}');
  });

  it('[RF-IDF-SENHA-002] C01 quem veio de um convite volta para o aceite', async () => {
    await atCode({}, `/auth/create-account?returnTo=${encodeURIComponent('/invite/tok?accept=1')}`);
    confirm();
    await waitFor(() => expect(where()).toBe('/invite/tok?accept=1'));
  });

  it('[RF-IDF-SENHA-002] C02 C03 Código errado e código vencido', async () => {
    const { confirmSignUp } = await atCode({ confirm: ['code-mismatch', 'code-expired'] });
    confirm('123');
    expect(await alertText()).toBe('Código incorreto. Confira o e-mail e tente de novo.');
    expect(confirmSignUp).not.toHaveBeenCalled();
    confirm();
    await waitFor(() => expect(confirmSignUp).toHaveBeenCalledTimes(1));
    expect(await alertText()).toBe('Código incorreto. Confira o e-mail e tente de novo.');
    confirm('482914');
    await waitFor(() => expect(screen.queryByText('Este código venceu. Peça um novo.')).toBeTruthy());
  });

  it('[RF-IDF-SENHA-002] C04 Reenviar o código: indisponível por 60 segundos depois de cada envio', async () => {
    const { sent } = await atCode();
    expect(button('Reenviar em 1:00').disabled).toBe(true);
    const later = Date.now() + 61_000;
    vi.useFakeTimers({ now: later, toFake: ['Date'] });
    fireEvent.click(await screen.findByRole('button', { name: 'Reenviar código' }, { timeout: 3000 }));
    expect(await screen.findByText('Enviamos um novo código.')).toBeTruthy();
    expect(sent.at(-1)).toEqual({ command: 'ResendSignUpCode', body: { email: EMAIL } });
    expect(button('Reenviar em 1:00').disabled).toBe(true);
  });

  it('[RF-IDF-SENHA-002] C05 Conta não confirmada tenta entrar: um novo código e a tela de confirmação', async () => {
    const { sent, signInWithPassword } = await open('/auth/sign-in', { signIn: ['not-confirmed'] });
    await fillSignIn();
    await heading('Confirme seu e-mail');
    expect(screen.getByText('Enviamos um novo código.')).toBeTruthy();
    expect(sent).toEqual([{ command: 'ResendSignUpCode', body: { email: EMAIL } }]);
    confirm();
    await waitFor(() => expect(where()).toBe('/account/start'));
    expect(signInWithPassword).toHaveBeenLastCalledWith(EMAIL, PASSWORD);
    // The terms were not accepted in this visit: the account start decides.
    expect(screen.getByTestId('where').getAttribute('data-state')).toBe('null');
  });

  it('confirmado, mas a senha não entra: leva a "Esqueci minha senha" com o e-mail preenchido (RN-IDF-SENHA-005)', async () => {
    await atCode({ signIn: ['invalid-credentials'] });
    confirm();
    await heading('Esqueci minha senha');
    expect(screen.getByText(/Seu e-mail está confirmado, mas a senha não confere/)).toBeTruthy();
    expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(EMAIL);
  });

  it('confirmado, mas o login falha por rede: tentar de novo só entra, sem gastar o código outra vez', async () => {
    const { confirmSignUp } = await atCode({ signIn: ['sign-in-failed'] });
    confirm();
    expect(await alertText()).toBe('Não foi possível entrar. Tente de novo.');
    press('Confirmar');
    await waitFor(() => expect(where()).toBe('/account/start'));
    expect(confirmSignUp).toHaveBeenCalledTimes(1);
  });

  it('a página aberta de novo volta para a entrada: o que foi digitado só existia na memória', async () => {
    await open('/auth/confirm-email');
    await waitFor(() => expect(where()).toBe('/auth/sign-in'));
  });
});

describe('[RF-IDF-SENHA-003] entrar', () => {
  it('[RF-IDF-SENHA-003] C01 Entrar: abre a sessão e segue o destino da entrada', async () => {
    const { signInWithPassword } = await open('/auth/sign-in');
    await fillSignIn();
    await waitFor(() => expect(where()).toBe('/account/start'));
    expect(signInWithPassword).toHaveBeenCalledWith(EMAIL, PASSWORD);
  });

  it('[RF-IDF-SENHA-003] C03 C08 E-mail ou senha incorretos e falha de rede: fica na tela, com o e-mail preenchido', async () => {
    await open('/auth/sign-in', { signIn: ['invalid-credentials', 'sign-in-failed'] });
    await fillSignIn();
    expect(await alertText()).toBe('E-mail ou senha incorretos.');
    press('Entrar com e-mail');
    await screen.findByText('Não foi possível entrar. Tente de novo.');
    expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(EMAIL);
  });

  it('[RF-IDF-SENHA-003] C04 Campos vazios: o botão fica desabilitado', async () => {
    await open('/auth/sign-in');
    await screen.findByRole('button', { name: 'Entrar com e-mail' });
    expect(button('Entrar com e-mail').disabled).toBe(true);
    type('E-mail', EMAIL);
    expect(button('Entrar com e-mail').disabled).toBe(true);
    type('Senha', 'x');
    expect(button('Entrar com e-mail').disabled).toBe(false);
  });

  it('[RF-IDF-SENHA-003] C05 Mostrar a senha até tocar de novo', async () => {
    await open('/auth/sign-in');
    fireEvent.click(await screen.findByRole('button', { name: 'Mostrar senha' }));
    expect(screen.getByLabelText('Senha').getAttribute('type')).toBe('text');
    press('Ocultar senha');
    expect(screen.getByLabelText('Senha').getAttribute('type')).toBe('password');
  });

  it('[RF-IDF-SENHA-003] C06 Gerenciador de senhas: os campos se identificam para o navegador', async () => {
    const autoComplete = (label: string) => screen.getByLabelText(label).getAttribute('autocomplete');
    await open('/auth/sign-in');
    await screen.findByRole('button', { name: 'Entrar com e-mail' });
    expect([autoComplete('E-mail'), autoComplete('Senha')]).toEqual(['username', 'current-password']);
    cleanup();
    await open('/auth/create-account');
    await heading('Criar conta');
    expect(autoComplete('Senha')).toBe('new-password');
    cleanup();
    await atNewPassword();
    expect([autoComplete('Código'), autoComplete('Nova senha')]).toEqual(['one-time-code', 'new-password']);
  });

  it('[RF-IDF-SENHA-003] C07 Entrar a partir do convite: diz de quem é e volta para o aceite', async () => {
    await open(`/auth/sign-in?returnTo=${encodeURIComponent('/invite/tok?accept=1')}`, { state: { inviter: 'Guilherme' } });
    expect(await screen.findByText('Entre para aceitar o convite de Guilherme.')).toBeTruthy();
    expect(screen.queryByText('Tem um convite? Abra o link recebido.')).toBeNull();
    await fillSignIn();
    await waitFor(() => expect(where()).toBe('/invite/tok?accept=1'));
  });
});

describe('[RF-IDF-SENHA-004] esqueci minha senha', () => {
  it('[RF-IDF-SENHA-004] C01 C02 Pedir o código: a mesma mensagem e a mesma tela, exista ou não a conta', async () => {
    const { sent } = await atNewPassword();
    expect(screen.getByText('Se houver uma conta com este e-mail, enviamos um código.')).toBeTruthy();
    expect(sent).toEqual([{ command: 'RequestPasswordCode', body: { email: EMAIL } }]);
  });

  it('o e-mail digitado na entrada vai junto, e um inválido não é enviado', async () => {
    const { sent } = await open('/auth/sign-in');
    await screen.findByRole('button', { name: 'Entrar com e-mail' });
    type('E-mail', 'ana.lima@exemplo');
    fireEvent.click(screen.getByRole('link', { name: 'Esqueci minha senha' }));
    await heading('Esqueci minha senha');
    expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe('ana.lima@exemplo');
    press('Enviar código');
    expect(await alertText()).toBe('Informe um e-mail válido.');
    expect(sent).toEqual([]);
  });

  it('[RF-IDF-SENHA-004] C03 Definir a nova senha: troca e entra com ela', async () => {
    const { sent, signInWithPassword } = await atNewPassword();
    savePassword();
    await waitFor(() => expect(where()).toBe('/account/start'));
    expect(sent.at(-1)).toEqual({ command: 'ConfirmPasswordReset', body: { email: EMAIL, code: '482913', password: PASSWORD } });
    expect(signInWithPassword).toHaveBeenCalledWith(EMAIL, PASSWORD);
  });

  it('[RF-IDF-AUTH-010] C05 com sessão, a partir de "Excluir conta": já traz o e-mail e volta ao perfil com a senha nova', async () => {
    const { signInWithPassword } = await open('/auth/forgot-password?returnTo=%2Faccount%2Fprofile', { signedIn: true, state: { recovering: true } });
    await heading('Esqueci minha senha');
    expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(DEV_USER.email);
    press('Enviar código');
    await heading('Criar nova senha');
    savePassword();
    await waitFor(() => expect(where()).toBe('/account/profile'));
    expect(signInWithPassword).toHaveBeenCalledWith(DEV_USER.email, PASSWORD);
  });

  it('[RF-IDF-AUTH-010] C08 a reautenticação recusada volta ao perfil, que diz que a conta não foi excluída', async () => {
    await open('/auth/callback', { signedIn: true, callback: new AuthError('other-account', 'refused', '/account/profile') });
    await waitFor(() => expect(where()).toBe('/account/profile'));
    expect(screen.getByTestId('where').dataset.state).toBe('{"reauthRefused":true}');
  });

  it('[RF-IDF-AUTH-007] C01 quem cancela no Google sem vir de um convite volta à introdução, sem mensagem de erro', async () => {
    await open('/auth/callback?error=access_denied', { callback: new AuthError('cancelled', 'refused', undefined, '/auth/sign-in') });
    await waitFor(() => expect(where()).toBe('/account/start'));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('com sessão, sem vir de "Excluir conta", a tela não abre', async () => {
    await open('/auth/forgot-password?returnTo=%2Faccount%2Fprofile', { signedIn: true });
    await waitFor(() => expect(where()).toBe('/account/profile'));
  });

  it('[RF-IDF-SENHA-004] C03 a senha trocou, mas o login falhou: a entrada avisa e já traz o e-mail', async () => {
    await atNewPassword({ signIn: ['sign-in-failed'] });
    savePassword();
    expect(await screen.findByText('Senha criada. Entre com a nova senha.')).toBeTruthy();
    expect(where()).toBe('/auth/sign-in');
    expect((screen.getByLabelText('E-mail') as HTMLInputElement).value).toBe(EMAIL);
  });

  it.each([
    ['code-mismatch', 'Código incorreto. Confira o e-mail e tente de novo.'],
    ['code-expired', 'Este código venceu. Peça um novo.'],
  ])('[RF-IDF-SENHA-004] C04 Código errado ou vencido: %s', async (code, message) => {
    const { signInWithPassword } = await atNewPassword({ commands: { ConfirmPasswordReset: refuse(400, code) } });
    savePassword();
    expect(await alertText()).toBe(message);
    expect(signInWithPassword).not.toHaveBeenCalled();
  });
});

describe('[RF-IDF-SENHA-005] regras de senha', () => {
  it('[RF-IDF-SENHA-005] C04 Senha comum: recusada pelo servidor, em "Criar conta" e em "Criar nova senha"', async () => {
    const common = refuse(400, 'password-common', [{ pointer: '/password', detail: 'password-common' }]);
    await open('/auth/create-account', { commands: { SignUpWithPassword: common } });
    await fillAccount({ password: 'password123' });
    expect(await alertText()).toBe('Essa senha é muito comum. Escolha outra.');
    cleanup();
    await atNewPassword({ commands: { ConfirmPasswordReset: common } });
    savePassword('482913', 'password123');
    expect(await alertText()).toBe('Essa senha é muito comum. Escolha outra.');
  });

  it('[RF-IDF-SENHA-005] C05 Indicação ao digitar: só o tamanho, sem medidor de força', async () => {
    await open('/auth/create-account');
    await heading('Criar conta');
    const hint = () => document.getElementById(screen.getByLabelText('Senha').getAttribute('aria-describedby')!)?.textContent;
    expect(hint()).toBe('De 10 a 64 caracteres. Uma frase fácil de lembrar funciona bem.');
    type('Senha', 'a'.repeat(7));
    expect(hint()).toBe('De 10 a 64 caracteres · faltam 3');
    type('Senha', 'a'.repeat(10));
    expect(hint()).toBe('De 10 a 64 caracteres · tamanho certo');
    type('Senha', 'a'.repeat(65));
    expect(hint()).toBe('Use de 10 a 64 caracteres.');
  });
});

describe('[RF-IDF-SENHA-006] bloqueio por tentativas', () => {
  it('[RF-IDF-SENHA-006] C01 Bloqueio temporário: diz para esperar ou usar "Esqueci minha senha"', async () => {
    await open('/auth/sign-in', { signIn: ['too-many-attempts'] });
    await fillSignIn();
    expect(await alertText()).toBe('Muitas tentativas. Espere alguns minutos e tente de novo, ou use "Esqueci minha senha".');
  });

  it('[RF-IDF-SENHA-006] C05 Limite de envio de códigos: ao criar conta, pedir nova senha e reenviar', async () => {
    const limit = refuse(429, 'too-many-attempts');
    const message = 'Muitas tentativas. Espere alguns minutos e tente de novo.';
    await open('/auth/create-account', { commands: { SignUpWithPassword: limit } });
    await fillAccount();
    expect(await alertText()).toBe(message);
    cleanup();
    await open('/auth/forgot-password', { commands: { RequestPasswordCode: limit } });
    await heading('Esqueci minha senha');
    type('E-mail', EMAIL);
    press('Enviar código');
    expect(await alertText()).toBe(message);
    cleanup();
    // Not confirmed and over the limit: the last code still works, so its screen opens, ready to ask again.
    await open('/auth/sign-in', { signIn: ['not-confirmed'], commands: { ResendSignUpCode: limit } });
    await fillSignIn();
    await heading('Confirme seu e-mail');
    expect(screen.queryByText('Enviamos um novo código.')).toBeNull();
    press('Reenviar código');
    expect(await alertText()).toBe(message);
  });
});

describe('[RF-IDF-SENHA-009] toggle', () => {
  it('[RF-IDF-SENHA-009] C01 Toggle desligado: só o Google, e nenhuma das telas abre pelo endereço', async () => {
    await open('/auth/create-account', { flag: false });
    await waitFor(() => expect(where()).toBe('/auth/sign-in'));
    expect(await screen.findByRole('button', { name: 'Continuar com Google' })).toBeTruthy();
    expect(screen.queryByLabelText('E-mail')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Criar conta com e-mail' })).toBeNull();
  });
});
