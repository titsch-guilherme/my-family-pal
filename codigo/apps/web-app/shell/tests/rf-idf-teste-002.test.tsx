// @vitest-environment jsdom
// RF-IDF-TESTE-002: a conta de teste entra pelo formulário do produto (RF-IDF-SENHA-003), atrás do mesmo toggle.
import { AuthError, type SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SignInPage } from '../src/auth/auth-pages.tsx';
import { PasswordFlowProvider } from '../src/auth/password-flow.tsx';

afterEach(cleanup);
beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});

const EMAIL = 'e2e-01j0000000000000000000abcd@e2e.my-family-pal.test';

interface Options {
  readonly flag?: boolean | 'error';
  readonly environment?: 'local' | 'dev' | 'prod';
  /** `false`: an adapter without the password sign-in. */
  readonly password?: boolean;
  readonly signIn?: (email: string, password: string) => Promise<void>;
}

async function renderSignIn(options: Options = {}) {
  const dev = createDevSessionProvider({ autoSignIn: false });
  await dev.initialize();
  const signInWithPassword = vi.fn(options.signIn ?? (async () => undefined));
  const session: SessionProvider = options.password === false ? dev : { ...dev, signInWithPassword };
  const requests: string[] = [];
  const fetchMock: typeof fetch = async (input) => {
    requests.push(String(input instanceof Request ? input.url : input));
    if (options.flag === 'error') return new Response('{}', { status: 500 });
    return Response.json({ flags: { 'auth.password-sign-in.enabled': options.flag ?? true } });
  };
  const environment = options.environment ?? 'dev';
  // Only local accepts `auth.mode: dev` (ADR-0067); the session is injected, so the Cognito block is only there to pass the schema.
  const auth =
    environment !== 'local'
      ? { mode: 'cognito', domain: 'https://auth.example.test', clientId: 'c', redirectPath: '/app/auth/callback', logoutPath: '/app/', scopes: ['openid'] }
      : { mode: 'dev' };
  const config = parseRuntimeConfig({ environment, auth });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', session, fetch: fetchMock });
  render(
    <WebRuntimeProvider runtime={runtime}>
      <MemoryRouter initialEntries={['/auth/sign-in']}>
        <PasswordFlowProvider>
          <Routes>
            <Route path="auth/sign-in" element={<SignInPage />} />
          </Routes>
        </PasswordFlowProvider>
      </MemoryRouter>
    </WebRuntimeProvider>,
  );
  await screen.findByRole('button', { name: 'Continuar com Google' });
  return { signInWithPassword, requests };
}

const form = () => screen.queryByRole('form', { name: 'Entrar com e-mail' });

describe('[RF-IDF-TESTE-002] Entrar com e-mail e senha de conta de teste', () => {
  it('C01 com o toggle ligado em dev, a tela de entrada mostra o formulário e entra com e-mail e senha', async () => {
    const { signInWithPassword, requests } = await renderSignIn();
    await waitFor(() => expect(form()).toBeTruthy());
    expect(requests.some((url) => url.endsWith('/api/family/v1/queries/GetFeatureFlags'))).toBe(true);
    expect(screen.queryByText(/contas de teste/)).toBeNull();
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: EMAIL } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'uma-senha-sorteada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com e-mail' }));
    await waitFor(() => expect(signInWithPassword).toHaveBeenCalledWith(EMAIL, 'uma-senha-sorteada'));
    // O login com Google continua na mesma tela.
    expect(screen.getByRole('button', { name: 'Continuar com Google' })).toBeTruthy();
  });

  it('C02 e-mail ou senha errados mostram uma única mensagem, sem dizer qual', async () => {
    await renderSignIn({ signIn: async () => Promise.reject(new AuthError('invalid-credentials', 'refused')) });
    await waitFor(() => expect(form()).toBeTruthy());
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: EMAIL } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'errada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com e-mail' }));
    expect((await screen.findByRole('alert')).textContent).toBe('E-mail ou senha incorretos.');
  });

  it('C03 com o toggle desligado, ou sem resposta do servidor, o formulário não aparece', async () => {
    await renderSignIn({ flag: false });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(form()).toBeNull();
    cleanup();
    await renderSignIn({ flag: 'error' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(form()).toBeNull();
  });

  it('[RF-IDF-SENHA-009] C03 Mesma build em dev e prod: em prod, quem decide também é só o toggle', async () => {
    const { requests } = await renderSignIn({ environment: 'prod', flag: true });
    await waitFor(() => expect(form()).toBeTruthy());
    expect(requests.some((url) => url.includes('GetFeatureFlags'))).toBe(true);
    cleanup();
    await renderSignIn({ environment: 'prod', flag: false });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(form()).toBeNull();
  });

  it('sem um adaptador de sessão com login por senha, o formulário não aparece', async () => {
    await renderSignIn({ password: false });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(form()).toBeNull();
  });

  it('o botão só habilita com e-mail e senha preenchidos', async () => {
    await renderSignIn();
    await waitFor(() => expect(form()).toBeTruthy());
    const button = screen.getByRole('button', { name: 'Entrar com e-mail' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: EMAIL } });
    expect(button.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'x' } });
    expect(button.disabled).toBe(false);
  });
});
