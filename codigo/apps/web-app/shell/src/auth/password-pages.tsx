// "Criar conta", "Confirme seu e-mail", "Esqueci minha senha" and "Criar nova senha" (RF-IDF-SENHA-001, -002 and -004).
import { Banner, Button, Checkbox, Field } from '@mfp/ui';
import { AuthError, isEmail } from '@mfp/web-auth';
import { useSession, useSessionProvider } from '@mfp/web-auth/react';
import { legalHref, routes, uiLocale } from '@mfp/web-navigation';
import { usePasswordSignInEnabled } from '@mfp/web-runtime/react';
import { useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { t } from '../texts.ts';
import { usePasswordFlow, usePasswordGateway } from './password-flow.tsx';
import { passwordProblem, type PasswordProblem } from './password-gateway.ts';
import { CodeField, codeMessage, isCode, LockIcon, MailIcon, NewPasswordField, PasswordFrame, passwordMessage, ProblemBanner, refusedPassword, ResendButton, submitProps } from './password-parts.tsx';
import { safeReturnTo } from './return-to.ts';

const useReturnTo = () => useSearchParams()[0].get('returnTo') ?? undefined;

/** "Esqueci minha senha" of who is signed in and has to confirm the current password (RF-IDF-AUTH-010, FL-IDF-AUTH-05 A5). */
const useRecovering = () => (useLocation().state as { recovering?: boolean } | null)?.recovering === true;

/** Problems shown beside a field; the others go in the banner. */
const onField = (problem: PasswordProblem | null) => Boolean(passwordMessage(problem) ?? codeMessage(problem)) || problem === 'email-invalid';

const authProblem = (error: unknown): PasswordProblem => {
  const code = error instanceof AuthError ? error.code : null;
  return code === 'code-mismatch' || code === 'code-expired' || code === 'too-many-attempts' ? code : 'failed';
};

/**
 * Only with the toggle on (RF-IDF-SENHA-009 C01) and without a session. Once signed in, goes where the entry screen would
 * go; a new account has already accepted the terms, and "/account/start" registers that without asking again.
 */
export function PasswordRoute(props: { readonly children: ReactNode }) {
  const { status } = useSession();
  const recovering = useRecovering();
  const { flow } = usePasswordFlow();
  const enabled = usePasswordSignInEnabled();
  const returnTo = useReturnTo();
  // Kept here: the flow forgets everything as soon as there is a session, maybe before the redirect below takes effect.
  const termsAccepted = useRef(false);
  if (status !== 'authenticated') termsAccepted.current = flow.termsAccepted;
  if (status === 'authenticated' && !recovering) {
    const target = safeReturnTo(returnTo);
    // Outside of an invite, which registers the account by itself, a new account has nothing to go back to.
    if (termsAccepted.current && !target.startsWith('/invite/')) return <Navigate to={routes.account.start()} replace state={{ termsAccepted: true }} />;
    return <Navigate to={target} replace />;
  }
  if (enabled === undefined) return null;
  return enabled ? props.children : <Navigate to={routes.auth.signIn(returnTo)} replace />;
}

export function CreateAccountPage() {
  const { flow, update } = usePasswordFlow();
  const gateway = usePasswordGateway();
  const navigate = useNavigate();
  const returnTo = useReturnTo();
  const [name, setName] = useState(flow.name);
  const [email, setEmail] = useState(flow.email);
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [missingName, setMissingName] = useState(false);
  const [emailError, setEmailError] = useState<string>();
  const [problem, setProblem] = useState<PasswordProblem | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy || !accepted) return;
    const badEmail = !email.trim() ? t.password.emailRequired : isEmail(email) ? undefined : t.password.emailInvalid;
    const refused = refusedPassword(password, email);
    setMissingName(!name.trim());
    setEmailError(badEmail);
    setProblem(refused);
    if (!name.trim() || badEmail || refused) return;
    setBusy(true);
    try {
      await gateway.signUp({ displayName: name, email, password, locale: uiLocale() });
      update({ name, email: email.trim(), password, termsAccepted: true, codeFor: 'sign-up', codeSentAt: Date.now(), codeResent: false, notice: null });
      navigate(routes.auth.confirmEmail(returnTo));
    } catch (error) {
      const refusal = passwordProblem(error);
      if (refusal === 'email-invalid') setEmailError(t.password.emailInvalid);
      setProblem(refusal);
      setBusy(false);
    }
  };

  const legal = { '\u0001': 'terms', '\u0002': 'privacy' } as const;
  return (
    <PasswordFrame
      back={routes.auth.signIn(returnTo)}
      title={t.password.createTitle}
      intro={t.password.createIntro}
      onSubmit={() => void submit()}
      actions={
        <>
          <Button {...submitProps} busy={busy} disabled={!accepted}>
            {busy ? t.password.creating : t.password.createAccount}
          </Button>
          <p className="mfp-text-body-sm mfp-text-secondary mfp-entry__hint">
            {t.password.haveAccount}{' '}
            <Link className="mfp-link" to={routes.auth.signIn(returnTo)} onClick={() => update({ email })}>
              {t.password.signIn}
            </Link>
          </p>
        </>
      }
    >
      {problem && !onField(problem) ? <ProblemBanner problem={problem} failed={t.password.createFailed} /> : null}
      <Field
        label={t.password.name}
        name="name"
        autoComplete="name"
        maxLength={60}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setMissingName(false);
        }}
        error={missingName ? t.password.nameRequired : undefined}
      />
      <Field
        label={t.password.email}
        type="email"
        name="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setEmailError(undefined);
        }}
        error={emailError}
      />
      <NewPasswordField
        label={t.password.password}
        name="new-password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setProblem(null);
        }}
        error={passwordMessage(problem)}
      />
      <Checkbox
        checked={accepted}
        onChange={(event) => setAccepted(event.target.checked)}
        label={t.password
          .acceptTerms('\u0001', '\u0002')
          .split(/([\u0001\u0002])/)
          .map((part) =>
            part === '\u0001' || part === '\u0002' ? (
              <a key={part} className="mfp-link" href={legalHref(legal[part], uiLocale())} target="_blank" rel="noreferrer">
                {t.intro.legalParts[part === '\u0001' ? 1 : 3]}
              </a>
            ) : (
              part
            ),
          )}
      />
    </PasswordFrame>
  );
}

/** Asks for another code of the same kind and restarts the wait; the code before it stops working. */
function useResend(send: (email: string) => Promise<void>, setProblem: (problem: PasswordProblem | null) => void) {
  const { flow, update } = usePasswordFlow();
  const [resending, setResending] = useState(false);
  const [refused, setRefused] = useState(false);
  const resend = async () => {
    setResending(true);
    setProblem(null);
    setRefused(false);
    try {
      await send(flow.email);
      update({ codeSentAt: Date.now(), codeResent: true });
    } catch (error) {
      setRefused(true);
      setProblem(passwordProblem(error));
    } finally {
      setResending(false);
    }
  };
  return { resend, resending, refused };
}

function CodeBanner({ problem, failed }: { readonly problem: PasswordProblem | null; readonly failed: string }) {
  const { flow } = usePasswordFlow();
  if (problem) return onField(problem) ? null : <ProblemBanner problem={problem} failed={failed} />;
  return flow.codeResent ? (
    <Banner tone="success" icon={<MailIcon />}>
      {t.password.resent}
    </Banner>
  ) : null;
}

export function ConfirmEmailPage() {
  const session = useSessionProvider();
  const { flow, update } = usePasswordFlow();
  const gateway = usePasswordGateway();
  const navigate = useNavigate();
  const returnTo = useReturnTo();
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState<PasswordProblem | null>(null);
  const [busy, setBusy] = useState(false);
  // The code works once: after it, trying again only signs in.
  const confirmed = useRef(false);
  const { resend, resending, refused } = useResend(gateway.resendSignUpCode, setProblem);

  // Page opened again: what was typed at sign-up is gone, and the entry screen asks for a new code when needed.
  if (flow.codeFor !== 'sign-up') return <Navigate to={routes.auth.signIn(returnTo)} replace />;

  const submit = async () => {
    if (busy) return;
    if (!isCode(code)) return setProblem('code-mismatch');
    setBusy(true);
    setProblem(null);
    try {
      if (!confirmed.current) {
        if (!session.confirmSignUp) throw new AuthError('sign-in-failed', 'This session cannot confirm an e-mail.');
        await session.confirmSignUp(flow.email, code);
        confirmed.current = true;
      }
      // On success the session changes and the route redirects by itself.
      await session.signInWithPassword?.(flow.email, flow.password);
    } catch (error) {
      if (confirmed.current && error instanceof AuthError && error.code === 'invalid-credentials') {
        // The account was someone else's sign-up with this e-mail: its owner makes a password (RN-IDF-SENHA-005).
        update({ password: '', termsAccepted: false, notice: 'confirmed-no-match' });
        return navigate(routes.auth.forgotPassword(returnTo), { replace: true });
      }
      setProblem(authProblem(error));
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  return (
    <PasswordFrame
      back={flow.termsAccepted ? routes.auth.createAccount(returnTo) : routes.auth.signIn(returnTo)}
      title={t.password.confirmTitle}
      intro={t.password.codeSent(flow.email)}
      onSubmit={() => void submit()}
      actions={
        <>
          <Button {...submitProps} busy={busy}>
            {busy ? t.password.confirming : t.password.confirm}
          </Button>
          <ResendButton sentAt={flow.codeSentAt} disabled={busy || resending} onResend={() => void resend()} />
        </>
      }
    >
      <CodeBanner problem={problem} failed={refused ? t.password.sendFailed : t.intro.failed} />
      <CodeField
        value={code}
        onValue={(value) => {
          setCode(value);
          setProblem(null);
        }}
        error={codeMessage(problem)}
      />
    </PasswordFrame>
  );
}

export function ForgotPasswordPage() {
  const { flow, update } = usePasswordFlow();
  const gateway = usePasswordGateway();
  const navigate = useNavigate();
  const returnTo = useReturnTo();
  const recovering = useRecovering();
  const ownEmail = useSession().session?.user.email;
  const [email, setEmail] = useState(flow.email || (ownEmail ?? ''));
  const [problem, setProblem] = useState<PasswordProblem | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!isEmail(email)) return setProblem('email-invalid');
    setBusy(true);
    setProblem(null);
    try {
      await gateway.requestPasswordCode(email);
      update({ email: email.trim(), password: '', termsAccepted: false, codeFor: 'reset', codeSentAt: Date.now(), codeResent: false, notice: null });
      navigate(routes.auth.newPassword(returnTo), { state: { recovering } });
    } catch (error) {
      setProblem(passwordProblem(error));
      setBusy(false);
    }
    return undefined;
  };

  return (
    <PasswordFrame
      back={routes.auth.signIn(returnTo)}
      title={t.password.forgotTitle}
      intro={t.password.forgotIntro}
      onSubmit={() => void submit()}
      actions={
        <Button {...submitProps} busy={busy}>
          {busy ? t.password.sending : t.password.sendCode}
        </Button>
      }
    >
      {problem && !onField(problem) ? <ProblemBanner problem={problem} failed={t.password.sendFailed} /> : null}
      {!problem && flow.notice === 'confirmed-no-match' ? (
        <Banner tone="info" icon={<LockIcon />}>
          {t.password.confirmedNoMatch}
        </Banner>
      ) : null}
      <Field
        label={t.password.email}
        type="email"
        name="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setProblem(null);
        }}
        error={problem === 'email-invalid' ? t.password.emailInvalid : undefined}
      />
    </PasswordFrame>
  );
}

export function NewPasswordPage() {
  const session = useSessionProvider();
  const { flow, update } = usePasswordFlow();
  const gateway = usePasswordGateway();
  const navigate = useNavigate();
  const returnTo = useReturnTo();
  const recovering = useRecovering();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<PasswordProblem | null>(null);
  const [busy, setBusy] = useState(false);
  const { resend, resending, refused } = useResend(gateway.requestPasswordCode, setProblem);

  if (flow.codeFor !== 'reset') return <Navigate to={routes.auth.forgotPassword(returnTo)} replace state={{ recovering }} />;

  const submit = async () => {
    if (busy) return;
    const refusal = isCode(code) ? refusedPassword(password, flow.email) : 'code-mismatch';
    if (refusal) return setProblem(refusal);
    setBusy(true);
    setProblem(null);
    try {
      await gateway.confirmPasswordReset({ email: flow.email, code, password });
    } catch (error) {
      setBusy(false);
      return setProblem(passwordProblem(error));
    }
    try {
      // On success the session changes and the route redirects by itself.
      await session.signInWithPassword?.(flow.email, password);
      // Who was already signed in has no change of status to redirect them.
      if (recovering) navigate(safeReturnTo(returnTo), { replace: true });
    } catch {
      // The password is already the new one: the entry screen says so and asks for it.
      update({ notice: 'password-created' });
      navigate(routes.auth.signIn(returnTo), { replace: true });
    }
    return undefined;
  };

  return (
    <PasswordFrame
      back={routes.auth.forgotPassword(returnTo)}
      backState={{ recovering }}
      title={t.password.newPasswordTitle}
      intro={t.password.forgotSent}
      onSubmit={() => void submit()}
      actions={
        <>
          <Button {...submitProps} busy={busy}>
            {busy ? t.password.saving : t.password.saveNewPassword}
          </Button>
          <ResendButton sentAt={flow.codeSentAt} disabled={busy || resending} onResend={() => void resend()} />
        </>
      }
    >
      <CodeBanner problem={problem} failed={refused ? t.password.sendFailed : t.intro.failed} />
      <CodeField
        value={code}
        onValue={(value) => {
          setCode(value);
          setProblem(null);
        }}
        error={codeMessage(problem)}
      />
      <NewPasswordField
        label={t.password.newPassword}
        name="new-password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setProblem(null);
        }}
        error={passwordMessage(problem)}
      />
    </PasswordFrame>
  );
}
