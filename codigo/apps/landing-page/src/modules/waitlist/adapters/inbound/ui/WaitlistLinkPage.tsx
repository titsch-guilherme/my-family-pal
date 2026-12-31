// `/waitlist/confirm#t=…` and `/waitlist/leave#t=…` (RF-LND-ESPERA-004/-005), layout of LandingListaDeEspera.
// The token lives in the fragment: it never reaches a server log, and it is removed from the address bar
// once read. The pre-rendered HTML is the "checking" state.

import { Banner } from '@mfp/ui';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useWaitlist } from '../../../di/waitlist-context.tsx';
import { WAITLIST_TEXTS, type ResultTexts } from '../../../domain/texts.ts';
import { parseLinkToken, type ConfirmOutcome, type Locale } from '../../../domain/waitlist.ts';
import { WaitlistSignup, waitlistFormId } from './WaitlistSignup.tsx';

export interface WaitlistLinkPageProps {
  readonly action: 'confirm' | 'leave';
  readonly locale: Locale;
  readonly mode: 'waitlist' | 'launch';
  readonly homeHref: string;
  readonly featuresHref: string;
  readonly policyHref: string;
  /** Store badges and "Use in your browser" when the landing is in launch mode. */
  readonly getApp: ReactNode;
  readonly onJoined?: () => void;
}

type View = 'checking' | 'confirmed' | 'expired' | 'left' | 'launched' | 'error';

/** What the command answered; the view also depends on the mode, which may arrive after it (cr01 LND-005). */
type Outcome = 'checking' | 'confirmed' | 'unavailable' | 'left' | 'error';

/** Done results kept for this tab, so the page in the other language shows them without a token (cr01 LND-005). */
const RESULT_KEY = 'mfp_wl_result';

function readToken(): string | null {
  return typeof window === 'undefined' ? null : parseLinkToken(window.location.hash);
}

function storedResult(action: 'confirm' | 'leave'): Outcome | null {
  try {
    const value = window.sessionStorage.getItem(RESULT_KEY);
    if (action === 'confirm' && value === 'confirm:confirmed') return 'confirmed';
    if (action === 'leave' && value === 'leave:left') return 'left';
  } catch {
    // Storage blocked: the page just runs without the remembered result.
  }
  return null;
}

function storeResult(action: 'confirm' | 'leave', outcome: Outcome) {
  if (outcome !== 'confirmed' && outcome !== 'left') return;
  try {
    window.sessionStorage.setItem(RESULT_KEY, `${action}:${outcome}`);
  } catch {
    // Storage blocked: switching language shows the page without the result, as before.
  }
}

const viewOf = (outcome: Outcome, mode: 'waitlist' | 'launch'): View => (outcome === 'unavailable' ? (mode === 'launch' ? 'launched' : 'expired') : outcome);

export function WaitlistLinkPage(props: WaitlistLinkPageProps) {
  const t = WAITLIST_TEXTS[props.locale];
  const { confirm, leave } = useWaitlist();
  const { action } = props;
  // Read once, during the first render on the client: no later effect, mode change or retry depends on the
  // fragment, which is removed from the address bar right after (cr01 LND-004/-005).
  const [token] = useState(readToken);
  const [outcome, setOutcome] = useState<Outcome>('checking');
  const [againSent, setAgainSent] = useState(false);

  const run = useCallback(
    async (value: string | null) => {
      setOutcome('checking');
      let next: Outcome;
      if (action === 'leave') {
        const left = await leave(value);
        next = left === 'left' ? 'left' : 'error';
      } else {
        const confirmed: ConfirmOutcome = await confirm(value);
        next = confirmed === 'confirmed' ? 'confirmed' : confirmed === 'error' ? 'error' : 'unavailable';
      }
      storeResult(action, next);
      setOutcome(next);
    },
    [action, confirm, leave],
  );

  useEffect(() => {
    if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    const remembered = token ? null : storedResult(action);
    if (remembered) setOutcome(remembered);
    else void run(token);
  }, [token, action, run]);

  const view = viewOf(outcome, props.mode);

  const links = (primary: 'features' | 'home') => {
    const features = (
      <a key="f" className={`mfp-button mfp-button--${primary === 'features' ? 'primary' : 'outline'} mfp-button--lg`} href={props.featuresHref}>
        {t.features}
      </a>
    );
    const home = (
      <a key="h" className={`mfp-button mfp-button--${primary === 'home' ? 'primary' : 'outline'} mfp-button--lg`} href={props.homeHref}>
        {t.home}
      </a>
    );
    // ActionDock (rule 11), secondary first.
    return <div className="mfp-action-dock lp-action-dock">{primary === 'features' ? [home, features] : [features, home]}</div>;
  };

  const result = (texts: ResultTexts, tone: 'success' | 'warning', body: ReactNode, art = '', dock: ReactNode = null) => (
    <>
      <Result where={t.where} texts={texts} tone={tone} art={art}>
        {body}
      </Result>
      {dock}
    </>
  );

  return (
    <div aria-live="polite">
      {view === 'checking' ? (
        <section className="lp-wrap lp-wl lp-wl--short" aria-busy="true">
          <div className="lp-wl__text">
            <p className="lp-wl__where">{t.where}</p>
            <p className="lp-lead">{t.checking}</p>
          </div>
        </section>
      ) : null}
      {view === 'confirmed' ? result(t.confirmed, 'success', null, '', links('features')) : null}
      {view === 'left' ? result(t.left, 'success', null, 'vazio', links('home')) : null}
      {view === 'launched' ? result(t.launched, 'success', props.getApp) : null}
      {view === 'expired'
        ? result(
            t.expired,
            'warning',
            <WaitlistSignup locale={props.locale} policyHref={props.policyHref} idPrefix="wl-again" ariaLabel={t.againLabel} submitInDock onJoined={() => { setAgainSent(true); props.onJoined?.(); }} />,
            'tracejado',
            againSent ? null : (
              <div className="mfp-action-dock lp-action-dock">
                <button type="submit" form={waitlistFormId('wl-again')} className="mfp-button mfp-button--primary mfp-button--lg">
                  {WAITLIST_TEXTS[props.locale].submit}
                </button>
              </div>
            ),
          )
        : null}
      {view === 'error' ? (
        <section className="lp-wrap lp-wl lp-wl--short">
          <div className="lp-wl__text">
            <p className="lp-wl__where">{t.where}</p>
            <Banner
              tone="danger"
              role="alert"
              title={t.retryTitle}
              actions={
                <button type="button" className="mfp-button mfp-button--secondary mfp-button--sm" onClick={() => void run(token)}>
                  {t.retry}
                </button>
              }
            >
              {t.retryBody}
            </Banner>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Result({ where, texts, tone, art, children }: { readonly where: string; readonly texts: ResultTexts; readonly tone: 'success' | 'warning'; readonly art: string; readonly children: ReactNode }) {
  return (
    <section className="lp-wrap lp-wl" aria-labelledby="wl-t">
      <div className="lp-wl__text">
        <p className="lp-wl__where">{where}</p>
        {texts.badge ? <span className={`mfp-badge mfp-badge--${tone} mfp-badge--lg`}>{texts.badge}</span> : null}
        <h1 className="lp-h1 lp-h1--page" id="wl-t">
          {texts.title}
        </h1>
        <p className="lp-lead">{texts.lead}</p>
        {children}
        {texts.small ? <p className="lp-wl__small">{texts.small}</p> : null}
      </div>
      <div className={`lp-wl__art${art ? ` lp-wl__art--${art}` : ''}`} aria-hidden="true">
        <span />
        <span />
        <span />
        <i />
      </div>
    </section>
  );
}
