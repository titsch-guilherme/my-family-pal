// Backoffice authentication: SEPARATE User Pool from the customer app (ADR-0015), no open sign-up.
// Session and PKCE come from @mfp/web-auth (Cognito or dev adapter, chosen by config.json).

import { Button, EmptyState, Field } from '@mfp/ui';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useActivityLog } from '../modules/operator-access/index.ts';
import { AccessScreen } from './AccessScreen.tsx';
import { sessionNotice } from './session-notice.ts';
import { t } from './texts.ts';

export const SIGN_IN_PATH = '/auth/sign-in';
export const CALLBACK_PATH = '/auth/callback';
export const ADMIN_FALLBACK_PATH = '/';

export const signInPath = (returnTo?: string) => (returnTo ? `${SIGN_IN_PATH}?returnTo=${encodeURIComponent(returnTo)}` : SIGN_IN_PATH);

/** Internal paths only (avoids open redirect through `returnTo`). */
export function safeReturnTo(value: string | null | undefined): string {
  // A backslash or control character can turn the path into another host once the URL is parsed (`/\evil.com`).
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value) || value.startsWith('/auth/')) {
    return ADMIN_FALLBACK_PATH;
  }
  return value;
}

/** Requires a session; an anonymous visitor goes to login with `returnTo`. */
export function RequireSession(props: { readonly children?: ReactNode }) {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'unknown') return <p role="status">Verificando sua sessão…</p>;
  if (status === 'anonymous') return <Navigate to={signInPath(`${location.pathname}${location.search}`)} replace />;
  return props.children;
}

const PasskeyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="8" cy="15" r="4" />
    <path d="M10.8 12.2 20 3M17 6l3 3" />
  </svg>
);

/**
 * The methods themselves (passkey, authenticator code) and their errors live in the managed login of the operators'
 * pool (ADR-0060): every way in opens it, with the e-mail already filled in.
 */
export function SignInPage() {
  const session = useSessionProvider();
  const activity = useActivityLog();
  const { status } = useSession();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<'signIn' | 'expired' | 'recover'>(() => (sessionNotice.isIdle() ? 'expired' : 'signIn'));

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  const open = () => {
    setBusy(true);
    sessionNotice.clear();
    activity.write(Date.now());
    const loginHint = email.trim();
    session.signIn({ returnTo, ...(loginHint ? { loginHint } : {}) }).finally(() => setBusy(false));
  };

  if (step === 'expired') {
    return (
      <AccessScreen title={t.opsLogin.expiredTitle} body={t.opsLogin.expiredBody}>
        <Button block busy={busy} icon={<PasskeyIcon />} onClick={open}>
          {t.opsLogin.signInAgain}
        </Button>
      </AccessScreen>
    );
  }
  if (step === 'recover') {
    return (
      <AccessScreen title={t.opsLogin.recoverTitle} body={t.opsLogin.recoverBody}>
        <div className="admin-access__actions">
          <Button block busy={busy} onClick={open}>
            {t.opsLogin.haveAuthenticator}
          </Button>
          <Button variant="text" block onClick={() => setStep('signIn')}>
            {t.opsLogin.backToPasskey}
          </Button>
        </div>
      </AccessScreen>
    );
  }
  return (
    <AccessScreen title={t.opsLogin.signIn} body={t.opsLogin.lead}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          open();
        }}
      >
        <Field label={t.opsLogin.workEmail} type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
        <div className="admin-access__actions admin-access__actions--form">
          <Button type="submit" size="lg" block busy={busy} icon={<PasskeyIcon />}>
            {t.opsLogin.withPasskey}
          </Button>
          <Button variant="text" block onClick={open}>
            {t.opsLogin.useAuthenticator}
          </Button>
          <Button variant="text" block onClick={() => setStep('recover')}>
            {t.opsLogin.lostPasskey}
          </Button>
        </div>
      </form>
    </AccessScreen>
  );
}

/** `/auth/callback?code&state`: completes PKCE and goes back to where the operator was. */
export function AuthCallbackPage() {
  const session = useSessionProvider();
  const activity = useActivityLog();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // StrictMode runs effects twice in dev; the code can only be exchanged once.
    if (started.current) return;
    started.current = true;
    session
      .handleRedirectCallback(globalThis.location.href)
      .then(({ returnTo }) => {
        // An old record of use would end the session that has just started.
        activity.write(Date.now());
        navigate(safeReturnTo(returnTo), { replace: true });
      })
      .catch(() => setFailed(true));
  }, [session, activity, navigate]);

  if (!failed) return <p role="status">Concluindo login…</p>;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title="Não foi possível concluir o login"
      actions={<Button onClick={() => navigate(signInPath(), { replace: true })}>Tentar de novo</Button>}
    />
  );
}
