// Sign-up form (RF-LND-ESPERA-002/-003): only the email; the page language goes with it; the same answer for a
// new or an existing email; the typed email stays in the field on failure; works without cookie consent.

import { Banner } from '@mfp/ui';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useWaitlist } from '../../../di/waitlist-context.tsx';
import { WAITLIST_TEXTS } from '../../../domain/texts.ts';
import type { Locale } from '../../../domain/waitlist.ts';

export interface WaitlistSignupProps {
  readonly locale: Locale;
  /** Privacy Policy `#waitlist` section in the page language. */
  readonly policyHref: string;
  /** Unique per page (hero, final call). */
  readonly idPrefix: string;
  readonly ariaLabel?: string;
  /** Conversion event without the email (RN-LND-ESPERA-009); measured only with consent. */
  readonly onJoined?: () => void;
  /** Submit lives in the page's ActionDock (`<button form>`), as on LandingListaDeEspera: no inline button. */
  readonly submitInDock?: boolean;
}

/** Id of the form, for a submit button outside it (ActionDock). */
export const waitlistFormId = (idPrefix: string) => `${idPrefix}-form`;

type Status = { readonly kind: 'idle' } | { readonly kind: 'sending' } | { readonly kind: 'invalid' } | { readonly kind: 'error' } | { readonly kind: 'sent'; readonly email: string } | { readonly kind: 'closed' };

export function WaitlistSignup({ locale, policyHref, idPrefix, ariaLabel, onJoined, submitInDock = false }: WaitlistSignupProps) {
  const t = WAITLIST_TEXTS[locale];
  const { join } = useWaitlist();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const helpId = useId();
  // The form (and the focused button) is replaced by the answer: focus moves to its title, so keyboard and
  // screen reader users hear "Check your email" instead of losing their place (cr01 LND-009).
  const answer = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (status.kind === 'sent' || status.kind === 'closed') answer.current?.focus();
  }, [status.kind]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === 'sending') return;
    setStatus({ kind: 'sending' });
    const outcome = await join(email, locale);
    setStatus(outcome);
    if (outcome.kind === 'sent') onJoined?.();
  }

  if (status.kind === 'sent') {
    return (
      <Banner tone="success" title={<span ref={answer} tabIndex={-1}>{t.sentTitle}</span>} className="lp-waitlist">
        {t.sentBody.replace('{email}', status.email)}
      </Banner>
    );
  }
  if (status.kind === 'closed') {
    return (
      <Banner tone="info" title={<span ref={answer} tabIndex={-1}>{t.launched.title}</span>} className="lp-waitlist">
        {t.launched.lead}
      </Banner>
    );
  }

  return (
    <form className={submitInDock ? 'lp-wl__form' : 'lp-waitlist'} id={waitlistFormId(idPrefix)} onSubmit={onSubmit} aria-label={ariaLabel ?? t.formLabel} noValidate data-waitlist-form>
      {status.kind === 'error' ? (
        <Banner tone="danger" role="alert" title={t.errorTitle}>
          {t.errorBody}
        </Banner>
      ) : null}
      <div className={`mfp-field${status.kind === 'invalid' ? ' mfp-field--error' : ''}`}>
        <label className="mfp-field__label" htmlFor={`${idPrefix}-email`}>
          {t.label}
        </label>
        <div className={submitInDock ? 'lp-wl__row' : 'lp-waitlist__row'}>
          <input
            className="mfp-field__input"
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            enterKeyHint="send"
            placeholder={t.placeholder}
            value={email}
            onChange={(event) => setEmail(event.currentTarget.value)}
            aria-invalid={status.kind === 'invalid' || undefined}
            aria-describedby={status.kind === 'invalid' ? `${idPrefix}-error` : helpId}
          />
          {submitInDock ? null : (
            <button type="submit" className="mfp-button mfp-button--primary mfp-button--lg" aria-busy={status.kind === 'sending' || undefined}>
              {status.kind === 'sending' ? t.sending : t.submit}
            </button>
          )}
        </div>
        {status.kind === 'invalid' ? (
          <p className="mfp-field__error" id={`${idPrefix}-error`} role="alert">
            {t.invalid}
          </p>
        ) : null}
        <p className="mfp-field__help" id={helpId}>
          {t.help}{' '}
          <a className="mfp-link" href={policyHref}>
            {t.policy}
          </a>
        </p>
      </div>
    </form>
  );
}

