// Pieces shared by the e-mail and password screens, as the approved prototypes draw them (LoginComSenha, CriarConta,
// CodigoEmail, EsqueciSenha).
import { Banner, BannerIcon, Button, EntryScreen, Field, iconButtonClass, PasswordField, type PasswordFieldProps } from '@mfp/ui';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '../texts.ts';
import type { PasswordProblem } from './password-gateway.ts';
import { checkPassword, PASSWORD_MAX, PASSWORD_MIN, passwordLength } from './password-rules.ts';

export const LockIcon = () => <BannerIcon circle={false} path="M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3" />;
export const MailIcon = () => <BannerIcon circle={false} path="M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 7l9 6 9-6" />;

const FORM_ID = 'password-form';

/** Submit button of the frame's form: it sits outside of it, anchored at the bottom of the screen. */
export const submitProps = { type: 'submit', form: FORM_ID, size: 'lg', block: true } as const;

/** Screen with the back button, title and introduction on top, the form below and the actions at the bottom. */
export function PasswordFrame(props: {
  readonly back: string;
  readonly title: string;
  readonly intro: string;
  readonly onSubmit: () => void;
  readonly children: ReactNode;
  readonly actions: ReactNode;
}) {
  return (
    <main className="mfp-app mfp-entry-host" id="conteudo">
      <EntryScreen
        top={
          <>
            <div className="mfp-entry__head">
              <Link className={iconButtonClass('outline')} to={props.back} aria-label={t.common.back}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </Link>
              <div>
                <h1 className="mfp-text-h1">{props.title}</h1>
                <p className="mfp-text-body mfp-text-secondary">{props.intro}</p>
              </div>
            </div>
            <form
              id={FORM_ID}
              className="mfp-stack mfp-entry__form"
              aria-label={props.title}
              noValidate
              onSubmit={(event: FormEvent) => {
                event.preventDefault();
                props.onSubmit();
              }}
            >
              {props.children}
            </form>
          </>
        }
        bottom={props.actions}
      />
    </main>
  );
}

/** "Muitas tentativas" (RF-IDF-SENHA-006 C05), dev only for guests, or `failed` for what the person cannot fix on the form. */
export function ProblemBanner({ problem, failed }: { readonly problem: PasswordProblem; readonly failed: string }) {
  if (problem === 'too-many-attempts') {
    return (
      <Banner tone="warning" role="alert" icon={<LockIcon />}>
        {t.password.tooMany}
      </Banner>
    );
  }
  if (problem === 'not-invited') {
    return (
      <Banner tone="warning" role="alert" icon={<LockIcon />} title={t.intro.restrictedTitle}>
        {t.password.devRestricted}
      </Banner>
    );
  }
  return (
    <Banner tone="danger" role="alert">
      {failed}
    </Banner>
  );
}

const PASSWORD_REFUSAL: Partial<Record<PasswordProblem, () => string>> = {
  'password-length': () => t.password.passwordLength,
  'password-equals-email': () => t.password.passwordEqualsEmail,
  'password-common': () => t.password.passwordCommon,
};
const CODE_REFUSAL: Partial<Record<PasswordProblem, () => string>> = {
  'code-mismatch': () => t.password.codeWrong,
  'code-expired': () => t.password.codeExpired,
};

/** Message beside the password, or beside the code; `undefined` when the problem belongs somewhere else. */
export const passwordMessage = (problem: PasswordProblem | null): string | undefined => (problem ? PASSWORD_REFUSAL[problem]?.() : undefined);
export const codeMessage = (problem: PasswordProblem | null): string | undefined => (problem ? CODE_REFUSAL[problem]?.() : undefined);

/** The rules the app checks before sending (RF-IDF-SENHA-005 C01 and C03), as the service would answer them. */
export function refusedPassword(password: string, email: string): PasswordProblem | null {
  const refusal = checkPassword(password, email);
  return refusal && (refusal === 'length' ? 'password-length' : 'password-equals-email');
}

/** Says whether the size is right while the person types, without a strength meter (RF-IDF-SENHA-005 C05). */
function sizeHint(password: string): string {
  const length = passwordLength(password);
  if (length === 0) return t.password.passwordHelp;
  if (length < PASSWORD_MIN) return t.password.lengthMissing(String(PASSWORD_MIN - length));
  return length > PASSWORD_MAX ? t.password.passwordLength : t.password.lengthOk;
}

const revealLabels = () => ({ show: t.password.showPassword, hide: t.password.hidePassword });

type SecretProps = Omit<PasswordFieldProps, 'revealLabels' | 'help'>;

export const CurrentPasswordField = (props: SecretProps) => <PasswordField autoComplete="current-password" revealLabels={revealLabels()} {...props} />;

export const NewPasswordField = (props: SecretProps & { readonly value: string }) => (
  <PasswordField autoComplete="new-password" revealLabels={revealLabels()} help={sizeHint(props.value)} {...props} />
);

export function CodeField({ value, onValue, error, disabled }: { readonly value: string; readonly onValue: (code: string) => void; readonly error: string | undefined; readonly disabled: boolean }) {
  return (
    <Field
      label={t.password.code}
      name="code"
      autoComplete="one-time-code"
      inputMode="numeric"
      value={value}
      onChange={(event) => onValue(event.target.value.replace(/\D/g, '').slice(0, 6))}
      disabled={disabled}
      help={t.password.codeHelp}
      error={error}
    />
  );
}

export const isCode = (code: string): boolean => /^\d{6}$/.test(code);

/** "Reenviar código" waits 60 s after each one (RN-IDF-SENHA-006). */
const RESEND_AFTER_S = 60;

export function ResendButton({ sentAt, disabled, onResend }: { readonly sentAt: number; readonly disabled: boolean; readonly onResend: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.min(RESEND_AFTER_S, Math.ceil(RESEND_AFTER_S - (now - sentAt) / 1000));
  const waiting = left > 0;
  useEffect(() => {
    setNow(Date.now());
    if (!waiting) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [sentAt, waiting]);
  return (
    <Button variant="text" block disabled={disabled || waiting} onClick={onResend}>
      {waiting ? t.password.resendIn(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`) : t.password.resend}
    </Button>
  );
}
