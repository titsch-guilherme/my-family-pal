import { Banner, Button, EmptyState } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes, tr } from '@mfp/web-navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';

/** Exige sessão; anônimo vai para o login com `returnTo`. */
export function RequireSession(props: { readonly children?: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'unknown') return <p role="status">{tr('Verificando sua sessão…', 'Checking your session…')}</p>;
  if (status === 'anonymous') return <Navigate to={routes.auth.signIn(`${location.pathname}${location.search}`)} replace />;
  return props.children;
}

/** Error states of the Login screen (approved prototype): `?error=` set by the callback. */
const SIGN_IN_ERRORS = {
  get failed() {
    return { title: tr('Não foi possível entrar. Tente de novo.', "Couldn't sign in. Try again.") };
  },
  get expired() {
    return { title: tr('Sua sessão terminou. Entre de novo.', 'Your session ended. Sign in again.') };
  },
  get restricted() {
    return { title: tr('Ambiente restrito', 'Restricted environment'), body: tr('Esta conta não foi convidada para o ambiente de desenvolvimento.', "This account wasn't invited to the development environment.") };
  },
} as const;

/** Login no web-app (RF-IDF-AUTH-009): "Continuar com Google"; the destination comes from `/account/start`. */
export function SignInPage() {
  const session = useSessionProvider();
  const { status } = useSession();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const error = SIGN_IN_ERRORS[params.get('error') as keyof typeof SIGN_IN_ERRORS] ?? null;
  const [busy, setBusy] = useState(false);

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;
  return (
    <main className="mfp-app mfp-screen" id="conteudo">
      <div className="mfp-screen__body mfp-screen__body--form mfp-stack" style={{ justifyContent: 'center', ['--mfp-stack-gap' as string]: 'var(--mfp-space-6)' }}>
        <h1 className="mfp-text-h1">My Family Pal</h1>
        {error ? (
          <Banner tone={'body' in error ? 'warning' : 'danger'} role="alert" title={'body' in error ? error.title : undefined}>
            {'body' in error ? error.body : error.title}
          </Banner>
        ) : null}
        <div className="mfp-stack">
          <Button
            variant="outline"
            size="lg"
            block
            className="mfp-button--google"
            busy={busy}
            disabled={busy}
            onClick={() => {
              setBusy(true);
              session.signIn({ returnTo }).finally(() => setBusy(false));
            }}
          >
            {busy ? tr('Entrando…', 'Signing in…') : tr('Continuar com Google', 'Continue with Google')}
          </Button>
          <p className="mfp-text-body-sm mfp-text-secondary">{tr('Tem um convite? Abra o link recebido.', 'Have an invite? Open the link you received.')}</p>
          <p className="mfp-text-body-sm mfp-text-secondary">
            Ao continuar, você concorda com os{' '}
            <a className="mfp-link" href="/terms" target="_blank" rel="noreferrer">
              Termos de Uso
            </a>{' '}
            e a{' '}
            <a className="mfp-link" href="/privacy" target="_blank" rel="noreferrer">
              Política de Privacidade
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  );
}

/** `/app/auth/callback?code&state`: conclui o PKCE e volta para onde o usuário estava. */
export function AuthCallbackPage() {
  const session = useSessionProvider();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // StrictMode executa efeitos duas vezes em dev; o code só pode ser trocado uma vez.
    if (started.current) return;
    started.current = true;
    session
      .handleRedirectCallback(globalThis.location.href)
      .then(({ returnTo }) => navigate(safeReturnTo(returnTo), { replace: true }))
      .catch(() => {
        // Cognito answers the pre-sign-up rejection of the dev allowlist in the redirect (RF-IDF-AUTH-009 C02).
        const description = new URL(globalThis.location.href).searchParams.get('error_description') ?? '';
        if (/invit|allowlist|not allowed/i.test(description)) navigate(`${routes.auth.signIn()}?error=restricted`, { replace: true });
        else setFailed(true);
      });
  }, [session, navigate]);

  if (!failed) return <p role="status">{tr('Concluindo login…', 'Finishing sign-in…')}</p>;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={tr('Não foi possível concluir o login', "Couldn't finish signing in")}
      actions={<Button onClick={() => navigate(routes.auth.signIn(), { replace: true })}>{tr('Tentar de novo', 'Try again')}</Button>}
    />
  );
}

/** Só caminhos internos (evita open redirect via `returnTo`). */
export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/auth/')) return routes.account.start();
  return value;
}
