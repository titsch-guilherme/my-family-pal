import { Button, EmptyState } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { routes } from '@mfp/web-navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';

/** Exige sessão; anônimo vai para o login com `returnTo`. */
export function RequireSession(props: { readonly children?: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'unknown') return <p role="status">Verificando sua sessão…</p>;
  if (status === 'anonymous') return <Navigate to={routes.auth.signIn(`${location.pathname}${location.search}`)} replace />;
  return props.children;
}

export function SignInPage() {
  const session = useSessionProvider();
  const { status } = useSession();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const [busy, setBusy] = useState(false);

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;
  return (
    <main className="mfp-app mfp-screen">
      <div className="mfp-screen__body mfp-screen__body--form">
        <EmptyState
          title="Entre no My Family Pal"
          body="Use sua conta Google para acessar a família."
          actions={
            <Button
              variant="outline"
              size="lg"
              block
              className="mfp-button--google"
              busy={busy}
              onClick={() => {
                setBusy(true);
                session.signIn({ returnTo }).finally(() => setBusy(false));
              }}
            >
              Entrar com Google
            </Button>
          }
        />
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
      .catch(() => setFailed(true));
  }, [session, navigate]);

  if (!failed) return <p role="status">Concluindo login…</p>;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title="Não foi possível concluir o login"
      actions={<Button onClick={() => navigate(routes.auth.signIn(), { replace: true })}>Tentar de novo</Button>}
    />
  );
}

/** Só caminhos internos (evita open redirect via `returnTo`). */
export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/auth/')) return routes.home.root();
  return value;
}
