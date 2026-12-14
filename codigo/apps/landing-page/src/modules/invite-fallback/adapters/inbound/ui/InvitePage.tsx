import { Avatar, Banner, BrandLogo, Button, EmptyState, ProgressBar, StoreBadge, avatarToneFor } from '@mfp/ui';
import { legalHref, localizePath, type SiteLocale } from '@mfp/web-navigation';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import type { InvitePreviewResult } from '../../../application/get-invite-preview.ts';
import { detectInvitePlatform, planInvite, type InvitePlatform } from '../../../domain/invite-plan.ts';
import { parseInviteToken, type InviteToken } from '../../../domain/invite-token.ts';
import { useInviteFallback } from '../../../di/invite-context.tsx';
import { webAcceptPath } from './store-links.ts';
import { INVITE_TEXTS, type InviteTexts } from './texts.ts';

type ViewState = { readonly state: 'loading' } | InvitePreviewResult;

/**
 * `my-family-pal.com/invite/{token}` opened without the app (ADR-0023, screen ConviteWeb, RF-IDF-CONVITE-004).
 * The pre-rendered HTML is the loading state; the token, the device and the language are read on the client after
 * hydration (the shell is the same for any token). The token never goes to telemetry.
 */
export function InvitePage() {
  const { token: rawToken } = useParams();
  const { getPreview, storeListings, resolveLocale } = useInviteFallback();
  const telemetry = useTelemetry();
  const [view, setView] = useState<ViewState>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [locale, setLocale] = useState<SiteLocale>('en-US');
  const [platform, setPlatform] = useState<InvitePlatform>('other');
  const token = parseInviteToken(rawToken);
  const t = INVITE_TEXTS[locale];

  useEffect(() => {
    const chosen = resolveLocale();
    setLocale(chosen);
    setPlatform(detectInvitePlatform(globalThis.navigator?.userAgent));
    document.documentElement.lang = chosen;
  }, [resolveLocale]);

  useEffect(() => {
    const controller = new AbortController();
    setView({ state: 'loading' });
    getPreview(rawToken, controller.signal)
      .then((result) => {
        setView(result);
        telemetry.event('invite.preview', { state: result.state });
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [rawToken, getPreview, telemetry, attempt]);

  return (
    <section className="lp-invite" aria-live="polite" aria-busy={view.state === 'loading'}>
      <div className="lp-invite__brand">
        <BrandLogo />
      </div>
      {view.state === 'loading' ? (
        <>
          <h1 className="mfp-text-h1">{t.pageTitle}</h1>
          <ProgressBar label={t.loading} caption={`${t.loading}…`} />
        </>
      ) : null}
      {view.state === 'valid' && token ? <ValidInvite preview={view} token={token} t={t} platform={platform} storeListings={storeListings} /> : null}
      {view.state === 'unavailable' || (view.state === 'valid' && !token) ? (
        <EmptyState
          tone="danger"
          illustration={<BrokenLinkIcon />}
          title={t.unavailableTitle}
          body={t.unavailableBody}
          actions={
            <a className="mfp-button mfp-button--outline mfp-button--block" href={localizePath('/', locale)}>
              {t.discover}
            </a>
          }
        />
      ) : null}
      {view.state === 'error' ? (
        <EmptyState
          tone="danger"
          illustration={<OfflineIcon />}
          title={t.errorTitle}
          body={t.errorBody}
          actions={
            <Button variant="outline" block onClick={() => setAttempt((n) => n + 1)}>
              {t.retry}
            </Button>
          }
        />
      ) : null}
      <p className="mfp-text-caption mfp-text-secondary lp-invite__legal">
        <a className="mfp-link" href={legalHref('terms', locale)}>
          {t.terms}
        </a>
        {' · '}
        <a className="mfp-link" href={legalHref('privacy', locale)}>
          {t.privacy}
        </a>
      </p>
    </section>
  );
}

interface ValidInviteProps {
  readonly preview: Extract<InvitePreviewResult, { state: 'valid' }>;
  readonly token: InviteToken;
  readonly t: InviteTexts;
  readonly platform: InvitePlatform;
  readonly storeListings: Parameters<typeof planInvite>[1];
}

function ValidInvite({ preview, token, t, platform, storeListings }: ValidInviteProps) {
  const plan = planInvite(platform, storeListings, token);
  // A link invite always names the dependent's profile; without the name it reads as a join invite.
  const link = preview.type === 'link' && preview.invitedName ? preview.invitedName : null;
  const lead = link ? t.linkLeadNamed(preview.inviterFirstName, link) : preview.invitedName ? t.leadNamed(preview.invitedName) : null;
  return (
    <>
      <div className="lp-invite__hero">
        <span className="mfp-avatar-stack" aria-hidden="true">
          <Avatar name={preview.inviterFirstName} size="xl" tone={avatarToneFor(preview.inviterFirstName)} />
          {link ? <Avatar name={link} size="xl" tone={avatarToneFor(link)} /> : <Avatar name="?" size="xl" placeholder />}
        </span>
        <div>
          <p className="mfp-text-label mfp-text-secondary">{link ? t.linkOverline(preview.inviterFirstName) : t.overline(preview.inviterFirstName)}</p>
          <h1 className="mfp-text-h1">{link ? t.linkTitle(link) : t.title(preview.inviterFirstName)}</h1>
          <p className="mfp-text-body mfp-text-secondary">
            {lead ? (
              <>
                {lead[0]}
                <strong className="lp-strong">{lead[1]}</strong>
                {lead[2]}
              </>
            ) : (
              t.lead
            )}
          </p>
        </div>
      </div>
      <div className="mfp-stack">
        {plan.store ? <StoreBadge store={plan.store.id} href={plan.store.href} small={t.store[plan.store.id].small} ariaLabel={t.store[plan.store.id].ariaLabel} /> : null}
        <a className={`mfp-button mfp-button--${plan.webIsPrimary ? 'primary' : 'outline'} mfp-button--lg mfp-button--block`} href={webAcceptPath(token)}>
          {t.web}
        </a>
      </div>
      <Banner tone="info">{plan.openOnPhoneHint ? t.openOnPhone : t.installedHint}</Banner>
    </>
  );
}

const BrokenLinkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1M4 4l16 16" />
  </svg>
);

const OfflineIcon = () => (
  <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M5 12.5a10 10 0 0 1 3-1.9M19 12.5a10 10 0 0 0-2.6-1.7M8.5 16.1a5 5 0 0 1 7 0M12 20h.01M3 3l18 18" />
  </svg>
);
